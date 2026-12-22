/**
 * kubernetes-admin-cka — Chapter 1 — The control plane from the inside / Chương 1 — Control plane nhìn từ bên trong
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T16:28. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — The control plane from the inside|||Chương 1 — Control plane nhìn từ bên trong",
  description: "Một lệnh kubectl đi qua những đâu trước khi thành container.",
  lessons: [
    {
      title: "1.1 — If you took Kubernetes: the architecture picture, recapped|||1.1 — Nếu đã học Kubernetes: bức tranh kiến trúc, nhắc lại",
      slug: "cka-1-1-neu-da-hoc-k8s",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở từng hộp của bản đồ kiến trúc: thành phần nào chạy bằng static pod hay systemd, cấu hình ở tệp nào, cổng nào, log ở đâu, hỏng thì thấy gì — kèm đối chiếu manifest, mô hình phụ thuộc và bài tập static pod.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · The control-plane map</span>
<h2>You already know the cluster map — now open each box: where it runs, where its config lives, how it fails</h2>
<p class="lead">In the Kubernetes course you asked "where is my Pod?". An administrator asks differently: <strong>which component is holding that request, how does it run, which file does it read its settings from, which port does it talk on, and what is the first symptom when it dies?</strong> By the end you will have a "five-question card" for every component, you can cross-check a control-plane manifest yourself, and you know whom to suspect first when kubectl goes silent.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-1-neu-da-hoc-k8s/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-1-neu-da-hoc-k8s/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and how this lesson differs from the architecture lesson</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: the cluster has two halves. The <strong>control plane</strong> (the "management office") is kube-apiserver, etcd, kube-scheduler and kube-controller-manager. A <strong>worker node</strong> runs the kubelet, a container runtime and kube-proxy. Components only talk through kube-apiserver, only the apiserver writes to etcd, and if the control plane is lost the applications already running on the workers keep running for a while. That lesson also walked through the six steps of <code>kubectl apply</code> — this one does not repeat them.</p></div>
<p>Keep the <strong>building</strong> picture. In the Kubernetes course you were a <em>resident</em>: you filed a request at the front desk and waited for the room to be prepared. In this course you are the <em>technical management team</em>: you know where the front desk sits, which room holds the safe, which schedule the floor wardens patrol on, and which electrical cabinet to open first when the lights go out. Lesson 1.1 is the <strong>basement floor plan</strong>: nothing gets repaired yet, we only see where everything is. The next four lessons (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) open each box in depth.</p>
<p>For every component we ask exactly <strong>five questions</strong> — the "five-question card" — and we will reuse it in every debugging lesson of the course:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Where and how does it run?</div><div class="lz-nsub">a systemd service, a static pod or an ordinary Pod — this decides which command restarts it</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which file holds its configuration?</div><div class="lz-nsub">flags in a manifest, a KubeletConfiguration file, a ConfigMap… editing the wrong place does nothing</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Which port does it listen on / call?</div><div class="lz-nsub">so a firewall does not block it by mistake, and so you know what to probe directly</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Where is its log when kubectl is unusable?</div><div class="lz-nsub">crictl, journalctl, /var/log/pods — tools that live outside Kubernetes</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What is the first symptom when it breaks?</div><div class="lz-nsub">an interview question — and the question at 2 a.m.</div></div></div>
</div>

<h3>2. Three kinds of "housing": how components run</h3>
<p>Someone will ask: <em>the control plane is made of Pods, so who runs the very first Pod?</em> That is Kubernetes' chicken-and-egg problem, and the answer is three kinds of housing. The picture below goes from the ground up:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ordinary Pods (managed by the control plane)</span><span class="lz-v">kube-proxy (DaemonSet), CoreDNS (Deployment), the CNI agent (usually a DaemonSet) — in the kube-system namespace, edited with kubectl like any other Pod</span></div>
  <div class="lz-layer"><span class="lz-k">Static pods (the floor manager hires directly, not through the front desk)</span><span class="lz-v">etcd, kube-apiserver, kube-scheduler, kube-controller-manager when built with kubeadm — YAML files in /etc/kubernetes/manifests that the kubelet reads and runs by itself</span></div>
  <div class="lz-layer"><span class="lz-k">systemd services on the node</span><span class="lz-v">the kubelet and the container runtime (usually containerd) — they run outside Kubernetes, because you cannot use Kubernetes to run the very thing that runs Kubernetes</span></div>
  <div class="lz-layer"><span class="lz-k">Operating system + Linux kernel</span><span class="lz-v">systemd, networking, disks, cgroups — the ground everything above stands on</span></div>
</div>
<p>This is the <strong>static pod</strong>: a Pod that <em>the kubelet of that exact node</em> reads from a directory on disk — the directory named by the <code>staticPodPath</code> field of the kubelet configuration — and creates or deletes as files appear or disappear. Analogy: <em>the floor manager hires a security guard directly, without going through the front desk</em>. That is why the kubelet can start the apiserver even when no apiserver exists yet. So that residents (kubectl) can still see it, the kubelet also creates a <strong>mirror Pod</strong> on the API server, named <code>&lt;Pod name&gt;-&lt;node name&gt;</code>, for example <code>kube-scheduler-cp1</code>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">11.1 — systemd units</a>: a systemd service has a unit and a state shown by <code>systemctl status</code> (logs are read with <code>journalctl -u &lt;name&gt;</code> — Linux lesson 10.3 of that course). The kubelet and containerd are exactly two such units on every node — lesson 1.5 opens them in detail.</p></div>
<table><thead><tr><th>Component</th><th>Runs as</th><th>Who starts it</th><th>Where to look at it</th></tr></thead><tbody>
<tr><td>kube-apiserver, etcd, kube-scheduler, kube-controller-manager</td><td>static pod (kubeadm cluster)</td><td>the kubelet of the control-plane node</td><td>/etc/kubernetes/manifests/*.yaml; <code>kubectl -n kube-system get pods</code> (mirror Pods)</td></tr>
<tr><td>kubelet</td><td>systemd service</td><td>systemd</td><td><code>systemctl status kubelet</code>; <code>journalctl -u kubelet</code></td></tr>
<tr><td>containerd (container runtime)</td><td>systemd service</td><td>systemd</td><td><code>systemctl status containerd</code>; <code>crictl ps</code></td></tr>
<tr><td>kube-proxy</td><td>ordinary Pod (DaemonSet)</td><td>control plane + kubelet</td><td><code>kubectl -n kube-system get ds</code></td></tr>
<tr><td>CoreDNS</td><td>ordinary Pod (Deployment)</td><td>control plane + kubelet</td><td><code>kubectl -n kube-system get deploy</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Scope of this map:</strong> the layout above belongs to a cluster built with <strong>kubeadm</strong> — the way this course (and the CKA exam) builds clusters. A "from scratch" cluster, a k3s cluster or a managed cluster (EKS/GKE/AKS) may run the control plane differently — on a managed service you will not even see a manifest file, because the control plane lives on the provider's side.</p></div>

<h3>3. The picture: who talks to whom</h3>
<p>Kubernetes' architecture is <strong>hub-and-spoke</strong>: the apiserver is the hub, every other component is a spoke. As a chain of numbered nodes:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl / CI → kube-apiserver (port 6443, HTTPS)</div><div class="lz-nsub">people and machines use the same door; a client certificate or token proves who you are</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler, kube-controller-manager → kube-apiserver</div><div class="lz-nsub">each uses its own kubeconfig file (scheduler.conf, controller-manager.conf) to "watch" for changes and write results back</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver → etcd (port 2379)</div><div class="lz-nsub">this is the ONLY connection to etcd; no other component may touch the ledger</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (every node) → kube-apiserver</div><div class="lz-nsub">the kubelet reports node/Pod state and receives the list of its own Pods; it uses kubelet.conf</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver → kubelet (port 10250)</div><div class="lz-nsub">a real exception: when you run kubectl logs, exec or port-forward, the apiserver CALLS BACK into the kubelet of that node</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kubelet → container runtime (via CRI)</div><div class="lz-nsub">the kubelet does not run containers itself; it asks containerd through a local Unix socket — lesson 1.5</div></div></div>
</div>
<p>Two consequences you will use forever: (1) <strong>every "odd" symptom has to go through the apiserver</strong>, so the apiserver is the first place to suspect; (2) the infrastructure firewall must open exactly the flows above — a missing flow produces its own symptom. The official documentation lists the default ports (read on 09 Dec 2026; the page shows v1.37):</p>
<table><thead><tr><th>Port (TCP)</th><th>Who listens</th><th>Who calls in</th><th>Note</th></tr></thead><tbody>
<tr><td>6443</td><td>kube-apiserver</td><td>everyone</td><td>the main cluster port</td></tr>
<tr><td>2379–2380</td><td>etcd</td><td>2379: apiserver and etcd; 2380: etcd members among themselves (needed only with ≥2 control planes/etcd members)</td><td>the page lists etcd under the control plane, but etcd may be hosted outside the cluster or on custom ports</td></tr>
<tr><td>10250</td><td>kubelet</td><td>itself and the control plane</td><td>the apiserver → kubelet path for logs/exec</td></tr>
<tr><td>10259</td><td>kube-scheduler</td><td>itself</td><td>the scheduler secure port</td></tr>
<tr><td>10257</td><td>kube-controller-manager</td><td>itself</td><td>the controller-manager secure port</td></tr>
<tr><td>10256</td><td>kube-proxy</td><td>itself and load balancers</td><td>health check</td></tr>
<tr><td>30000–32767</td><td>NodePort Services</td><td>everyone</td><td>TCP and UDP; the default range</td></tr>
</tbody></table>
<p>Every number above is a <em>default</em>; the documentation stresses they can be changed (for example moving the apiserver to 443 or putting it behind a load balancer). Let us cross-check a draft firewall plan against the port table — the file <code>cong.yaml</code> holds the flows:</p>
<pre><code class="language-yaml">links:
  - { port: 6443,  to: control-plane, from: [worker, control-plane, admin-laptop], purpose: "kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)", breaks: "máy gọi không nói chuyện được với cụm: kubectl timeout; kubelet không báo node Ready" }
  - { port: 2379,  to: control-plane, from: [control-plane], purpose: "etcd client API (chỉ kube-apiserver và etcd cần)", breaks: "apiserver không đọc/ghi được etcd" }
  - { port: 2380,  to: control-plane, from: [control-plane], multi_cp: true, purpose: "etcd peer (các thành viên etcd nói chuyện nhau; chỉ cần khi cụm có ≥2 control plane)", breaks: "với cụm ≥2 etcd: các thành viên không thấy nhau, có thể mất quorum" }
  - { port: 10250, to: worker,        from: [control-plane], purpose: "kubelet API (apiserver gọi để lấy logs, exec, port-forward)", breaks: "kubectl logs/exec/port-forward lỗi dù node vẫn Ready" }</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/04-cong.mjs</code></pre>
<p>The result (a real run on the authoring machine — this is a <em>static cross-check</em> of two YAML files, not real Kubernetes; it knows nothing about NodePorts, CNI ports or packet return paths):</p>
<div class="out">ĐỐI CHIẾU TĨNH (không phải Kubernetes thật) — kế hoạch tường lửa so với bảng cổng
có    worker         → control-plane 6443  kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)
có    admin-laptop   → control-plane 6443  kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)
có    control-plane  → control-plane 2379  etcd client API (chỉ kube-apiserver và etcd cần)
bỏ qua  control-plane  → control-plane 2380  etcd peer (các thành viên etcd nói chuyện nhau; chỉ cần khi cụm có ≥2 control plane)
THIẾU  control-plane  → worker        10250 kubelet API (apiserver gọi để lấy logs, exec, port-forward)
        hậu quả: kubectl logs/exec/port-forward lỗi dù node vẫn Ready

kế hoạch có 1 control plane; bỏ qua 1 luồng chỉ cần khi ≥2 control plane
tổng: 1 luồng cần mở mà kế hoạch chưa có</div>
<p>Two things to read carefully in the result. One: this plan has only <strong>one</strong> control plane (it declares <code>control_planes: 1</code>), so port <strong>2380</strong> (etcd peer — etcd members talking to each other) is <em>skipped</em> and not counted in the total; it is needed only in an HA cluster with two or more etcd members, where missing it leaves members unable to see each other and can lose quorum (a majority vote — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>). Two: without the <strong>control-plane → worker:10250</strong> flow the node stays <code>Ready</code> (the kubelet calls up to the apiserver, not the other way round) but <code>kubectl logs</code>/<code>exec</code> fail — a baffling symptom if you do not know about this call-back path. It is described in <a href="https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" target="_blank" rel="noopener">Communication between Nodes and the Control Plane</a> (apiserver → kubelet is used for fetching logs, attach/exec and port-forward). You met the operating-system firewall in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">9.5 — Firewalls, and where a packet really stops</a>.</p>

<h3>4. The five-question card for every component</h3>
<p>This is a table to copy into your notebook (you will fill it in as Chapters 1–6 go by). The "what breaks" column describes <em>qualitative</em> symptoms that follow from how components depend on each other; measurable details live in each component's own lesson.</p>
<table><thead><tr><th>Component</th><th>Where its config is</th><th>Port</th><th>Where its log is</th><th>First symptom when it breaks</th></tr></thead><tbody>
<tr><td>kube-apiserver</td><td>flags in the <code>command</code> of /etc/kubernetes/manifests/kube-apiserver.yaml</td><td>6443</td><td><code>kubectl -n kube-system logs</code> if it still answers; otherwise <code>crictl logs</code> on the control-plane node</td><td><code>kubectl</code> says "connection … refused" or hangs; no cluster command works</td></tr>
<tr><td>etcd</td><td>flags in etcd.yaml; data in /var/lib/etcd (the path in the <code>--data-dir</code> flag)</td><td>2379, 2380</td><td><code>crictl logs</code></td><td>the apiserver still listens but reads/writes fail or are slow; kubectl times out</td></tr>
<tr><td>kube-scheduler</td><td>flags in kube-scheduler.yaml; kubeconfig scheduler.conf</td><td>10259</td><td><code>kubectl -n kube-system logs</code> or <code>crictl logs</code></td><td>new Pods sit in <code>Pending</code> with <em>no</em> scheduling event at all (nobody is placing them)</td></tr>
<tr><td>kube-controller-manager</td><td>flags in kube-controller-manager.yaml; kubeconfig controller-manager.conf</td><td>10257</td><td><code>kubectl -n kube-system logs</code> or <code>crictl logs</code></td><td>you change the replica count but no new Pods appear; a dead node is never marked</td></tr>
<tr><td>kubelet</td><td>KubeletConfiguration in /var/lib/kubelet/config.yaml; kubeconfig /etc/kubernetes/kubelet.conf</td><td>10250</td><td><code>journalctl -u kubelet</code></td><td>the node turns <code>NotReady</code> after a while; <code>kubectl logs</code> on that node fails</td></tr>
<tr><td>containerd</td><td>/etc/containerd/config.toml</td><td>a local Unix socket (not a network port)</td><td><code>journalctl -u containerd</code></td><td>the kubelet reports it cannot reach the runtime; new Pods get stuck creating containers</td></tr>
<tr><td>kube-proxy</td><td>ConfigMap <code>kube-proxy</code> in kube-system (kubeadm clusters)</td><td>10256</td><td><code>kubectl -n kube-system logs</code> on that node’s kube-proxy Pod</td><td>new or changed Services get no forwarding rules; a ClusterIP does not reach the Pods</td></tr>
<tr><td>CNI (network plugin)</td><td>usually /etc/cni/net.d; programs in /opt/cni/bin</td><td>depends on the plugin</td><td>logs of the CNI agent Pod + <code>journalctl -u kubelet</code></td><td>the node is <code>NotReady</code>, or Pods stick in <code>ContainerCreating</code> because there is no network yet</td></tr>
<tr><td>CoreDNS</td><td>ConfigMap <code>coredns</code> (its content is the Corefile)</td><td>53</td><td><code>kubectl -n kube-system logs</code> on the coredns Pod</td><td>calling a Service by name from a Pod fails, but calling the IP directly still works</td></tr>
</tbody></table>
<p>The paths in column 2 (/etc/containerd, /etc/cni/net.d…) are <strong>common defaults</strong>; a provider or cluster builder may change them. The first move on an unfamiliar cluster is always to <em>read the real flags</em>, not to trust memory.</p>

<h3>5. The file map of a control-plane node</h3>
<p>When the cluster breaks you will ssh into a node. Most keys are in these five places — memorise them once, use them all course:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests</span><span class="lz-v">the four static pods: etcd.yaml, kube-apiserver.yaml, kube-controller-manager.yaml, kube-scheduler.yaml. Editing a file = editing that component’s config; the kubelet sees the change and recreates the Pod</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki</span><span class="lz-v">the cluster’s certificates and private keys: ca.crt/ca.key, apiserver.*, the etcd/ directory, front-proxy-*, sa.key/sa.pub… — the "access cards": leaf certificates (apiserver, kubelet-client…) default to 1 year, while the CAs (ca.crt, etcd/ca.crt, front-proxy-ca.crt) last 10 years (lessons 5.1, 5.2)</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v">kubeconfig files: admin.conf (for administrators), kubelet.conf, controller-manager.conf, scheduler.conf — each component carries its own "card" into the apiserver. Since kubeadm v1.29 there is also <code>super-admin.conf</code>: the highest privilege (group system:masters), for rescue use only when RBAC is locked; admin.conf sits in the kubeadm:cluster-admins group</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet</span><span class="lz-v">config.yaml (the KubeletConfiguration, which holds staticPodPath) and the kubelet’s own certificates</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/etcd</span><span class="lz-v">etcd’s data — "the ledger in the safe". Lesson 1.3 and Chapter 4: backup and restore</span></div>
</div>
<p>How do you read a static-pod manifest? This is the <em>trimmed</em> <code>kube-scheduler.yaml</code> from the lesson folder (the real kubeadm file is longer, with annotations, a securityContext, a startupProbe…). Notice three things: the <code>--kubeconfig</code> flag points to <code>scheduler.conf</code>; <code>hostNetwork: true</code> (control-plane Pods use the node's own network); and the <code>livenessProbe</code> calls port 10259 — the kubelet uses this probe to restart the container when it "hangs".</p>
<pre><code class="language-yaml"># Bản RÚT GỌN để học.
apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
  labels:
    component: kube-scheduler
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --bind-address=127.0.0.1
        - --kubeconfig=/etc/kubernetes/scheduler.conf
        - --leader-elect=true
      livenessProbe:
        httpGet:
          host: 127.0.0.1
          path: /livez
          port: 10259
          scheme: HTTPS
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate</code></pre>
<p>And here is the flag section of the apiserver from the same folder. Those seventeen flags hold <em>the whole</em> relationship of the apiserver with everything else: <code>--etcd-*</code> (connect to etcd), <code>--client-ca-file</code> (whom to trust when authenticating by certificate), <code>--authorization-mode</code> (how to authorise), <code>--service-cluster-ip-range</code> (the Service IP range). Lesson 1.2 explains each flag:</p>
<pre><code class="language-yaml">      command:
        - kube-apiserver
        - --advertise-address=192.168.64.10
        - --secure-port=6443
        - --authorization-mode=Node,RBAC
        - --enable-admission-plugins=NodeRestriction
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key
        - --kubelet-client-certificate=/etc/kubernetes/pki/apiserver-kubelet-client.crt
        - --kubelet-client-key=/etc/kubernetes/pki/apiserver-kubelet-client.key
        - --service-cluster-ip-range=10.96.0.0/12
        - --service-account-key-file=/etc/kubernetes/pki/sa.pub
        - --service-account-signing-key-file=/etc/kubernetes/pki/sa.key
        - --service-account-issuer=https://kubernetes.default.svc.cluster.local</code></pre>

<h3>6. Step-by-step run (real runs on the authoring machine — Node 22+, Mac/Windows/Linux)</h3>
<p>This part runs on your machine right now, no cluster needed. The files are in <code>chay/cka-1-1-neu-da-hoc-k8s/</code>. Everything here is a <strong>static cross-check / simulation</strong> that reads the YAML files themselves — it is not real Kubernetes; each step says which rule it keeps and what it skips. Measured on the authoring machine (macOS arm64, Node 26.8.1) — your timings will differ, but these text lines do not depend on the machine.</p>
<h4>Step 1 — Read the four manifests and build the "map" automatically</h4>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/01-ban-do.mjs</code></pre>
<div class="out">ĐỐI CHIẾU TĨNH (không phải Kubernetes thật) — đọc chay/cka-1-1-neu-da-hoc-k8s/manifests

thành phần                 tệp                         số cờ  cổng probe   hostNetwork
etcd                       etcd.yaml                      13  2381/HTTP    true
kube-apiserver             kube-apiserver.yaml            17  6443/HTTPS   true
kube-controller-manager    kube-controller-manager.yaml    10  10257/HTTPS  true
kube-scheduler             kube-scheduler.yaml             3  10259/HTTPS  true

kết quả đối chiếu: KHÔNG thấy lỗi</div>
<p>The program reads the four files with js-yaml, counts flags, takes the probe port, then <strong>cross-checks</strong>: every <code>/etc/kubernetes/…</code> path in a flag must appear in kubeadm's file list (<code>kubeadm-layout.yaml</code>) and be covered by a <code>volumeMount</code>; the apiserver's <code>--etcd-servers</code> must match an address etcd is listening on. It does <em>not</em> check certificate contents or whether the files really exist on disk.</p>
<h4>Step 2 — Catch a typo in a manifest</h4>
<p>The folder <code>manifests-hong/</code> is a copy with two deliberate typos in kube-apiserver.yaml: the etcd port <code>2397</code> instead of <code>2379</code>, and <code>apiserve.crt</code> missing its "r".</p>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/01-ban-do.mjs chay/cka-1-1-neu-da-hoc-k8s/manifests-hong</code></pre>
<div class="out">kết quả đối chiếu: 2 vấn đề
  ✗ kube-apiserver.yaml: --tls-cert-file=/etc/kubernetes/pki/apiserve.crt — tệp này không có trong danh mục kubeadm (gõ sai tên?)
  ✗ kube-apiserver.yaml: --etcd-servers=https://127.0.0.1:2397 — etcd chỉ lắng nghe ở https://127.0.0.1:2379 , https://192.168.64.10:2379</div>
<p>On a real cluster a mistake like this prints no friendly message: the kubelet still "runs" the manifest, the apiserver container exits or keeps restarting, and <code>kubectl</code> reports a refused connection. The administrator has to read the flags by eye or use <code>crictl logs</code> — exactly the skill of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">CKA lesson 10.3 — Broken control plane</a> (not to be confused with Linux 10.3 on journalctl). Here we practise the <em>thinking</em>: which flag points to which component, and check both ends.</p>
<h4>Step 3 — "Who dies, what stops": the dependency model</h4>
<p>The file <code>phu-thuoc.yaml</code> declares seven cluster capabilities and which components each one needs. This is a <strong>simplified way of seeing, for learning</strong>, not a Kubernetes table — based on the component descriptions in <a href="https://kubernetes.io/docs/concepts/overview/components/" target="_blank" rel="noopener">Kubernetes Components</a>. The start of the file:</p>
<pre><code class="language-yaml">  - kube-scheduler
  - kube-controller-manager
  - kubelet
  - container-runtime
  - kube-proxy
capabilities:
  - name: "kubectl đọc/ghi trạng thái cụm"
    needs: [kube-apiserver, etcd]
  - name: "Pod MỚI được gán vào một node"
    needs: [kube-apiserver, etcd, kube-scheduler]
  - name: "Tự sửa lệch (ReplicaSet tạo Pod thay, node mất tin bị đánh dấu)"
    needs: [kube-apiserver, etcd, kube-controller-manager]
  - name: "Node khởi chạy container cho Pod đã được gán"
    needs: [kube-apiserver, etcd, kubelet, container-runtime]
  - name: "kubectl logs / exec / port-forward"
    needs: [kube-apiserver, etcd, kubelet]
  - name: "Luật Service được cập nhật khi Pod đổi"</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/03-phu-thuoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — mô hình phụ thuộc từ phu-thuoc.yaml; bỏ qua HA, cache, độ trễ
…
== chết: kube-scheduler
   còn chạy 6/7 năng lực
   ✗ Pod MỚI được gán vào một node

== chết: kube-controller-manager
   còn chạy 5/7 năng lực
   ✗ Tự sửa lệch (ReplicaSet tạo Pod thay, node mất tin bị đánh dấu)
   ✗ Luật Service được cập nhật khi Pod đổi
…
== chết: kubelet
   còn chạy 5/7 năng lực
   ✗ Node khởi chạy container cho Pod đã được gán
   ✗ kubectl logs / exec / port-forward</div>
<div class="out">== đếm số năng lực phụ thuộc từng thành phần (thành phần nào càng nhiều thì càng "nặng ký")
kube-apiserver           6
etcd                     6
kube-scheduler           1
kube-controller-manager  2
kubelet                  2
container-runtime        2
kube-proxy               1</div>
<p>Two takeaways. One: <strong>the apiserver and etcd carry the most weight</strong> — each carries six of the seven capabilities — which is why we back up etcd and run several apiservers. Two: <strong>a dead scheduler blocks exactly one thing</strong> (<em>new</em> Pods get no node) — running Pods and reading state remain fine, so "6/7 still working" is no disaster, yet it is the classic cause of "Pod stays Pending with no events". The model skips multi-replica HA, caches, latency and half-finished kubelet/Pod work; for real behaviour when the control plane is lost, revisit <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">lesson 0.2</a> and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>.</p>
<h4>Step 4 — A static pod: drop a file, get a Pod</h4>
<p>This is the file <code>static-web.yaml</code> — an ordinary Pod, nothing special (running nginx pinned to tag 1.27):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: static-web
  labels:
    role: demo
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
          protocol: TCP</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/05-static-pod.mjs</code></pre>
<p>The simulation follows the page <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">Create static Pods</a>: each kubelet scans only the directory of <em>its own node</em>, a file appearing creates a Pod, a file disappearing removes the Pod, and the mirror Pod is named <code>&lt;Pod name&gt;-&lt;node name&gt;</code>. It skips the real scan interval, image pulls and probes:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — mỗi kubelet quét /etc/kubernetes/manifests của CHÍNH node mình
đọc lại tệp bằng js-yaml: kind=Pod name=static-web image=nginx:1.27

[t0: cụm kubeadm, chỉ cp1 có manifest] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: (thư mục trống)
   w2: (thư mục trống)

[t1: bạn thả static-web.yaml vào thư mục của w1] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: static-web-w1
   w2: (thư mục trống)

[t2: bạn xoá static-web.yaml trên w1 (kubectl delete pod KHÔNG làm được việc này)] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: (thư mục trống)
   w2: (thư mục trống)</div>
<p>The key point for CKA: the documentation states that if you <code>kubectl delete</code> the mirror Pod the kubelet does <strong>not</strong> remove the static pod — it keeps running and the mirror Pod reappears. To remove it you remove the <em>file</em>.</p>

<h3>7. On your kind cluster (commands for the learner — type 2, not run on the authoring machine)</h3>
<p>The last step is to look with real eyes. You need the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (cluster named <code>labflow</code>, so the node containers are <code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>).</p>
<pre><code class="language-bash"># 1. is this the kind cluster from lesson 0.1?
kubectl config use-context kind-labflow
kubectl get nodes -o wide
# 2. where is the control plane? (Pod name = component name + node name)
kubectl -n kube-system get pods -o wide
# 3. look inside the control-plane node (a kind node is a Docker container)
docker exec labflow-control-plane ls -l /etc/kubernetes /etc/kubernetes/manifests
docker exec labflow-control-plane cat /etc/kubernetes/manifests/kube-scheduler.yaml
docker exec labflow-control-plane grep staticPodPath /var/lib/kubelet/config.yaml
# 4. the tools for when kubectl is unusable: crictl and journalctl
docker exec labflow-control-plane crictl ps
docker exec labflow-control-plane journalctl -u kubelet --no-pager -n 20</code></pre>
<p>A note on <code>crictl</code>: it talks straight to the container runtime, so it needs root and must know the runtime's socket. Inside a kind node you are already root, so it works at once; on a kubeadm VM type <code>sudo crictl</code>, and if it warns about a default endpoint or reports a connection error, set <code>runtime-endpoint: unix:///run/containerd/containerd.sock</code> in <code>/etc/crictl.yaml</code> (or add the <code>--runtime-endpoint</code> flag). That is a tool-configuration problem, not a broken cluster.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get nodes -o wide</code> lists three nodes in <code>Ready</code> state, with a CONTAINER-RUNTIME column starting with <code>containerd://</code>. In <code>kube-system</code> there are four control-plane Pods named <code>etcd-labflow-control-plane</code>, <code>kube-apiserver-labflow-control-plane</code>, <code>kube-controller-manager-labflow-control-plane</code>, <code>kube-scheduler-labflow-control-plane</code> (exactly the name + node-name pattern), plus <code>kube-proxy-…</code> Pods (one per node, random suffix) and <code>coredns-…</code>. The manifests directory holds exactly four YAML files with those names; <code>staticPodPath</code> in the kubelet config is <code>/etc/kubernetes/manifests</code>. <code>crictl ps</code> lists the containers of those very components. <strong>Done when:</strong> for each control-plane Pod you can point to its YAML file on disk and its probe port.</p></div>
<p>When Chapter 2 gives you three real kubeadm VMs, use the same commands but drop the <code>docker exec &lt;node&gt;</code> part and enter by ssh:</p>
<pre><code class="language-bash"># After chapter 2, with the three kubeadm VMs cp1/w1/w2: same commands, drop "docker exec &lt;name&gt;"
ssh cp1
sudo ls -l /etc/kubernetes /etc/kubernetes/manifests
sudo crictl ps
sudo journalctl -u kubelet --no-pager -n 20
curl -k https://127.0.0.1:6443/livez</code></pre>
<p>Reminder: on the VM use <code>sudo crictl</code>; for an endpoint warning/error see the note at the start of this section (<code>/etc/crictl.yaml</code>).</p>
<p>The <code>curl -k …/livez</code> command asks the apiserver for its health without kubectl — by default kubeadm allows unauthenticated queries to the health paths (it is also how the kubelet's probe calls it). Use it when <code>kubectl</code> does not answer, to learn "is the apiserver alive?" before suspecting certificates or the network. What you should see on a VM: the command returns the word <code>ok</code> when the apiserver is healthy.</p>

<h3>8. Four ways to break — and two real incidents</h3>
<p>Every control-plane incident falls into one of four groups. Knowing the group tells you where to look first:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Group 1</span><span class="lz-t">Wrong configuration</span><span class="lz-d">a typo in a flag, a path or a port (like Step 2). Sign: it broke right after editing a manifest or config.</span></div>
  <div class="lz-step"><span class="lz-k">Group 2</span><span class="lz-t">Certificates</span><span class="lz-d">expired or no longer trusted. Sign: an x509 error (certificate has expired…), often on the one-year anniversary of a leaf certificate (CAs last 10 years, so they are rarely the culprit). x509 is the standard format of digital certificates; "x509: certificate has expired" means the certificate is past its validity. Lessons 5.1–5.2.</span></div>
  <div class="lz-step"><span class="lz-k">Group 3</span><span class="lz-t">Resources</span><span class="lz-d">full disk, exhausted RAM, slow disk (etcd is very sensitive to disk latency). Sign: slowing down, then collapsing.</span></div>
  <div class="lz-step"><span class="lz-k">Group 4</span><span class="lz-t">The surroundings</span><span class="lz-d">a version upgrade, an OS patch, a network change. Sign: it broke right after a change that is NOT inside Kubernetes.</span></div>
</div>
<p>Group 4 is the one people forget, and there are two publicly documented examples. <strong>Reddit, 14 March 2023 ("Pi-Day")</strong>: when upgrading the cluster from 1.23 to 1.24, the label <code>node-role.kubernetes.io/master</code> no longer existed, and a Calico network configuration that selected nodes by that label selected the wrong ones — the post-mortem is in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue (entry "You Broke Reddit: The Pi-Day Outage"). <strong>Datadog, 8 March 2023</strong>: an automatically applied system (systemd) update removed the routes managed by Cilium; Datadog published its own post-mortem (link at the end of the lesson). The shared lesson, kept to what the two records allow: <em>a cluster is not only Kubernetes</em> — labels, versions and patches of the layer underneath are part of the architecture. The safe upgrade procedure is in Chapter 3.</p>
<p>The "symptom → suspect first" table below is the draft of the Chapter 10 debugging handbook (always <em>read the log before you fix</em>):</p>
<table><thead><tr><th>Symptom you see</th><th>Suspect first</th><th>First move</th></tr></thead><tbody>
<tr><td>kubectl: connection refused / timeout</td><td>kube-apiserver, the network to port 6443, a kubeconfig for the wrong machine</td><td>on the control-plane node: <code>crictl ps</code> to see whether the apiserver container runs; <code>curl -k https://127.0.0.1:6443/livez</code></td></tr>
<tr><td>kubectl: x509 certificate has expired</td><td>certificates (group 2)</td><td><code>kubeadm certs check-expiration</code> — lesson 5.2</td></tr>
<tr><td>kubectl works but is slow / errors from etcd</td><td>etcd: disk, quorum, space</td><td><code>crictl logs</code> of etcd — lessons 1.3, 4.4</td></tr>
<tr><td>New Pod Pending, no events</td><td>kube-scheduler (dead or not holding the lease)</td><td>check whether the scheduler Pod is still Running — lesson 1.4</td></tr>
<tr><td>Scaling a Deployment yields no Pods</td><td>kube-controller-manager</td><td>controller-manager log — lesson 1.4</td></tr>
<tr><td>Node NotReady</td><td>kubelet, container runtime, CNI, disk</td><td><code>journalctl -u kubelet</code> — lesson 10.2</td></tr>
</tbody></table>

<h3>9. Three classic traps</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Treating a control-plane Pod like an ordinary Pod — running <code>kubectl delete pod kube-apiserver-cp1</code> or <code>kubectl edit</code> to "fix" it.</strong> That Pod is only a <strong>mirror Pod</strong>. According to the static-pod documentation, deleting it with kubectl does not make the kubelet remove the static pod; and editing the mirror Pod does not change the real configuration. The real configuration is the file in /etc/kubernetes/manifests on the node — edit that (and read the log with crictl if the apiserver will not start).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Seeing kubectl fail and concluding "I cannot see control-plane logs".</strong> When the apiserver dies, <code>kubectl logs</code> dies with it — exactly when you need logs most. The right tools live <em>outside</em> Kubernetes: <code>crictl logs</code> and <code>journalctl -u kubelet</code> on the node itself (lessons 1.5, 10.5). Practise them while the cluster is healthy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting the "trimmed" manifests in this lesson, or your memory of ports and paths, absolutely.</strong> The versions in the lesson are for study; a real cluster has more flags, and newer versions may change details. The professional rule: <em>read the real flags on the cluster you administer</em> (<code>cat /etc/kubernetes/manifests/…</code>, <code>kubeadm config images list</code>) before concluding.</p></div>

<h3>10. For cuongthai.com: how it is done today, and when you would need a cluster</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on <em>one</em> VPS; there is no cluster, hence no separate "control plane". But each component in this lesson has a "relative":</p>
<table><thead><tr><th>In a Kubernetes cluster</th><th>At cuongthai.com today</th><th>What differs</th></tr></thead><tbody>
<tr><td>kubelet + containerd keep containers alive</td><td>the Docker daemon (plus a restart policy, if you declare one in Compose)</td><td>same idea — "a dead container is rebuilt" — but on a single machine</td></tr>
<tr><td>apiserver + controllers reconcile continuously</td><td>the script <code>deploy-nha.sh</code>, run by hand once per deploy</td><td>the script ends and that is it; nobody "patrols" afterwards comparing desired with actual</td></tr>
<tr><td>Secrets live in etcd</td><td>the <code>.env</code> file on the VPS</td><td>etcd stores Secrets unencrypted by default (lesson 5.5) — the cluster’s secret store is etcd, so protect it the way you protect the .env file</td></tr>
<tr><td>a full or slow etcd disk kills the whole cluster</td><td>the VPS disk filled up (18 Aug 2026, 1.8 GB left) and a deploy died midway</td><td>the same lesson, "the disk is resource number one"; in a cluster the disk of the control-plane node matters even more</td></tr>
</tbody></table>
<p>The incident of 18 Aug 2026 (a wrongly built backend image, API returning 502 for about seven minutes, "a green build does not mean the image runs") shows a limit: <strong>the control plane cannot save you from a wrong image</strong> — it only does what you declare. What can reduce the damage is a rolling update combined with a Deployment's readiness probe (covered in depth in the kubernetes course), and that is also a mechanism the floor wardens inside the control plane carry out.</p>
<div class="callout ok"><p><strong>When is one VPS + Compose + a script enough?</strong> When you have a few services, one operator, and you accept a few minutes of interruption on a deploy or a server failure. <strong>When is a self-run cluster worth carrying?</strong> When several nodes/teams share it, you need self-healing and zero-downtime updates, or the customer requires on-premises operation (banks, telecoms — data regulation). Without an on-premises requirement many teams choose managed (EKS/GKE/AKS) so the provider runs the control plane — but upgrades, add-ons, quotas and scheduling remain your team's job.</p></div>

<h3>11. How it is done at a company</h3>
<ul>
<li><strong>Configuration in Git:</strong> the kubeadm configuration files (ClusterConfiguration…) and hand-edited manifests live in a Git repository; nobody "hot-fixes" a node without leaving a trace.</li>
<li><strong>A change request before touching the control plane:</strong> editing one flag in kube-apiserver.yaml restarts the apiserver — done on a schedule, with a reviewer and a rollback plan.</li>
<li><strong>Runbooks:</strong> every symptom in the table of section 8 has a page that says "what to check, in what order, when to call someone".</li>
<li><strong>Access:</strong> cluster-admin for a few people; others get read access; there is a recorded break-glass entry.</li>
<li><strong>Managed clusters:</strong> you have no SSH to the control plane, but you still need this map to read the logs the provider exposes and to know which duties <em>remain yours</em>.</li>
<li><strong>A DevOps intern at FPT Software — the first week usually looks like:</strong> read-only access to the project's cluster, a team diagram/runbook, and the task of answering "which node is this Pod on, which component is raising an alert". The map in this lesson is what you build in advance so you do not get lost. (Companies organise differently per project; this is a qualitative description.)</li>
</ul>

<h3>12. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task A — gather information (4 minutes).</strong> On your cluster, write to <code>/tmp/ban-do.txt</code>: (1) the kubelet's static-pod directory, (2) the apiserver's Service IP range, (3) etcd's data directory. A solution, command by command:</p>
<pre><code class="language-bash"># Task A: write 3 facts to /tmp/ban-do.txt (your kind cluster)
docker exec labflow-control-plane grep staticPodPath /var/lib/kubelet/config.yaml  &gt; /tmp/ban-do.txt
docker exec labflow-control-plane grep -h -e service-cluster-ip-range /etc/kubernetes/manifests/kube-apiserver.yaml &gt;&gt; /tmp/ban-do.txt
docker exec labflow-control-plane grep -h -e data-dir /etc/kubernetes/manifests/etcd.yaml &gt;&gt; /tmp/ban-do.txt
cat /tmp/ban-do.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the file <code>/tmp/ban-do.txt</code> has three lines: <code>staticPodPath: /etc/kubernetes/manifests</code>, a line containing <code>--service-cluster-ip-range=…</code>, and a line containing <code>--data-dir=…</code> (exact values depend on your kind cluster — copy them from your own machine). <strong>Done when:</strong> every line has a non-empty value and you can say why the Service range must not overlap the Pod range.</p></div>
<p><strong>Task B — a static pod on a worker (6 minutes).</strong> Create a static pod <code>static-web</code> (image <code>nginx:1.27</code>) on the worker <code>labflow-worker</code>, prove that <code>kubectl delete</code> cannot remove it, then remove it the right way:</p>
<pre><code class="language-bash"># Task B: a static pod on a worker. Generate the YAML with an imperative command (on your cluster):
kubectl run static-web --image=nginx:1.27 --dry-run=client -o yaml &gt; static-web.yaml
# drop the file into the worker's static-pod directory (kind node: docker cp; VM: scp then mv)
docker exec labflow-worker mkdir -p /etc/kubernetes/manifests
docker cp static-web.yaml labflow-worker:/etc/kubernetes/manifests/static-web.yaml
# check: mirror Pod name = static-web + - + node name
kubectl get pod static-web-labflow-worker -o wide
# try deleting with kubectl, then delete the right way (remove the file)
kubectl delete pod static-web-labflow-worker
kubectl get pod static-web-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/static-web.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after <code>docker cp</code>, a moment later the mirror Pod <code>static-web-labflow-worker</code> appears with STATUS <code>Running</code> and READY <code>1/1</code>; after <code>kubectl delete pod</code> the Pod reappears (the kubelet recreates the mirror) instead of vanishing; after you remove the file, the Pod disappears. <strong>Done when:</strong> you saw all three states on your own machine. Exam tip: the Pod name always ends with the node name — do not type <code>kubectl get pod static-web</code> and conclude it failed.</p></div>

<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "Name the control-plane components and what each does."</strong><br>Model answer: kube-apiserver is the single door — it authenticates, authorises, runs admission control and then writes to etcd; etcd stores the whole cluster state; kube-scheduler picks a node for new Pods that have none; kube-controller-manager runs the loops that bring actual state toward desired state.<br><em>Follow-up:</em> "If the scheduler dies, what happens to running Pods? To new Pods?" — running Pods are unaffected; new Pods sit in Pending.<br><em>Common mistake:</em> saying etcd receives the kubectl command, or that the scheduler creates containers (the scheduler only records the node name; the kubelet runs the containers).</p>
<p><strong>Question 2 (1–2 years): "What is a static pod, and why does a kubeadm control plane run as static pods?"</strong><br>Model: a Pod the kubelet reads from a manifest directory on the node, without going through the API server; that lets the kubelet start the apiserver even when no apiserver exists yet. The API server only holds mirror Pods.<br><em>Follow-up:</em> "What does <code>kubectl delete pod kube-apiserver-cp1</code> do?" — the kubelet does not remove the static pod; to get rid of it you delete the file.<br><em>Common mistake:</em> confusing static pods with DaemonSets (a DaemonSet is managed by a control-plane controller and needs a live apiserver).</p>
<p><strong>Question 3 (2–3 years): "kubectl says connection refused. In what order do you check?"</strong><br>Model: check that the kubeconfig points to the right cluster/address; try port 6443 from your machine; ssh into the control-plane node, <code>sudo crictl ps</code> to see the apiserver container (if it complains about the endpoint, set <code>runtime-endpoint</code> in /etc/crictl.yaml); read <code>sudo crictl logs</code>; <code>journalctl -u kubelet</code> to see whether the kubelet can start the static pod; review the latest change (manifest, certificate, patch).<br><em>Follow-up:</em> "Why not use kubectl logs?" — because the apiserver is the very thing that is down.<br><em>Common mistake:</em> restarting things at random before reading logs; forgetting that a manifest error can also keep the apiserver from starting.</p>
<p><strong>Question 4 (3+ years): "Why do the scheduler and controller-manager use leader election while the apiserver can run in parallel?"</strong><br>Model: the apiserver keeps no state of its own (everything is in etcd), so several replicas can run behind a load balancer. The scheduler/controller-manager <em>make decisions</em>: two replicas deciding at once could place the same Pod twice or create duplicate objects, so only the replica holding the lease (a mechanism that uses a Lease object in kube-system) works while the others wait. <em>(Leader election and Lease are taught properly in lesson 1.4; for now just read "lease" as a time-limited rental slip: whoever holds the slip does the work.)</em><br><em>Follow-up:</em> "Is the etcd leader related to the scheduler leader?" — no, they are independent mechanisms.<br><em>Common mistake:</em> merging the two meanings of "leader" into one.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>The path of a request through the apiserver (authentication → authorisation → admission → etcd): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>.</li>
<li>etcd, Raft and quorum: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>; the algorithm in depth belongs to the distributed-systems course (still being written — "to be studied there").</li>
<li>Scheduler, controllers and the kubelet/CRI/static pods: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>.</li>
<li>Cluster certificates: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Building a cluster with kubeadm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>.</li>
<li>Reading system logs: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — Logs: journalctl</a>; cgroups and namespaces beneath containers: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1 — Inside the kernel</a>.</li>
<li>Layer-by-layer debugging method: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Which layer is wrong</a>; Kubernetes logs for cluster users: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">13.2 — Kubernetes basics for reading logs</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ban-do.mjs</code> and <code>02</code> (Steps 1–2); then add a third mistake of your own to <code>manifests-hong/kube-scheduler.yaml</code> (for example change <code>scheduler.conf</code> to <code>schedular.conf</code>) and rerun — the program must name the exact file and flag.</li>
<li>Open <code>phu-thuoc.yaml</code>, add a capability "kubectl top node (needs metrics-server)" with a <code>needs</code> list you are confident about, run <code>03</code> and read the final counting lines.</li>
<li>On the kind cluster: run the command block of section 7 and create a draft file <code>ban-do-control-plane.md</code> with the "five-question card" table for the four control-plane components — fill it from your cluster's <em>real</em> flags. This is the draft of <strong>Project milestone 1</strong> (finished in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">Lab 1.6</a>).</li>
<li>Do Tasks A and B of section 12 against the clock.</li>
</ol><p><strong>Done when:</strong> the program in step 1 names exactly the file and flag you just broke; <code>ban-do-control-plane.md</code> has all four rows with real file paths; Task B shows all three states (Running, reappears after delete, gone after removing the file).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">control plane</span><span class="v">the group of decision-making components of the cluster: apiserver, etcd, scheduler, controller-manager</span></div>
  <div class="kv"><span class="k">static pod</span><span class="v">a Pod the kubelet reads from a YAML file in a directory on the node, not through the API server</span></div>
  <div class="kv"><span class="k">mirror Pod</span><span class="v">a view-only copy of a static pod on the API server; named Pod-name–node-name</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">the kubelet configuration field naming the static-pod directory (usually /etc/kubernetes/manifests)</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">a file holding a cluster address + certificate/token so a component or user can log in to the apiserver</span></div>
  <div class="kv"><span class="k">probe</span><span class="v">a periodic call the kubelet makes to a container’s path/port to learn whether it is alive; control-plane manifests declare this port</span></div>
  <div class="kv"><span class="k">CRI (Container Runtime Interface)</span><span class="v">the standard the kubelet uses to tell containerd to run containers — lesson 1.5</span></div>
  <div class="kv"><span class="k">crictl</span><span class="v">a command-line tool that talks to the container runtime through CRI, for viewing containers when kubectl is unusable</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A kubeadm cluster runs the four control-plane components as <strong>static pods</strong>; the kubelet and containerd are systemd services; kube-proxy and CoreDNS are ordinary Pods.</li>
<li>Every component has a "five-question card": how it runs, where its config is, which port, where its log is, what it looks like when it breaks.</li>
<li>Communication is hub-and-spoke around the apiserver; the real exception is the apiserver calling back into the kubelet on port 10250 for logs/exec/port-forward.</li>
<li>When the apiserver dies, kubectl dies with it: use <code>crictl</code>, <code>journalctl</code> and read the manifests on the node.</li>
<li>Incidents fall into four groups: configuration, certificates, resources, surroundings; Reddit and Datadog in 2023 belong to the last one.</li>
<li>For cuongthai.com, one VPS + Compose + a script is enough until you need several nodes, several teams, or are required to run on-premises.</li>
</ul>

<p>📌 Keep reading:</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/components/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Components</span><span class="lc-sub">The official page listing every control-plane and node component — compare it with the "five-question card".</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/ports-and-protocols/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Ports and Protocols</span><span class="lc-sub">The default port table that section 3 uses for firewall planning.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">How static pods and mirror Pods work; the basis of Task B.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" target="_blank" rel="noopener">
  <span class="lc-ico">↔️</span>
  <span class="lc-body"><span class="lc-title">Communication between Nodes and the Control Plane</span><span class="lc-sub">Both directions, including the apiserver calling back into the kubelet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents; look for the entry "You Broke Reddit: The Pi-Day Outage" (Reddit 2023).</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Datadog's own post-mortem: a system update removed the routes managed by Cilium.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The architecture map this lesson opens up.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 10.3 — Logs: journalctl</span><span class="lc-sub">The tool for reading kubelet logs when kubectl is unusable.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Bản đồ control plane</span>
<h2>Bạn đã biết bản đồ cụm — giờ mở nắp từng hộp: nó chạy ở đâu, đọc cấu hình ở đâu, hỏng thì kêu thế nào</h2>
<p class="lead">Ở khoá Kubernetes bạn hỏi "Pod của tôi đâu?". Ở khoá này người quản trị hỏi khác: <strong>thành phần nào đang giữ lệnh đó, nó chạy bằng cách nào, đọc cấu hình từ tệp nào, nói chuyện với ai qua cổng nào, và khi nó chết thì triệu chứng đầu tiên là gì?</strong> Học xong bài này bạn có một "thẻ 5 câu" cho mỗi thành phần, tự đối chiếu được một manifest control plane, và biết khi kubectl im lặng thì nên nghi ai trước.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-1-neu-da-hoc-k8s/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-1-neu-da-hoc-k8s/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này khác bài kiến trúc ở chỗ nào</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: cụm chia hai nửa. <strong>Control plane</strong> (mặt phẳng điều khiển — "ban điều hành") gồm kube-apiserver, etcd, kube-scheduler, kube-controller-manager. <strong>Worker node</strong> (nút làm việc) chạy kubelet, container runtime và kube-proxy. Mọi thành phần chỉ nói chuyện qua kube-apiserver, chỉ apiserver được ghi vào etcd, và mất control plane thì ứng dụng đang chạy trên worker vẫn chạy tiếp một lúc. Bài đó cũng đã giảng hành trình sáu bước của <code>kubectl apply</code> — bài này không lặp lại.</p></div>
<p>Hãy giữ hình ảnh <strong>toà nhà</strong>. Khoá Kubernetes bạn là <em>cư dân</em>: gõ yêu cầu ở quầy lễ tân và chờ phòng được dọn. Khoá này bạn là <em>ban quản lý kỹ thuật</em>: biết lễ tân ngồi ở đâu, két sắt đặt trong phòng nào, tổ trưởng đi tuần theo lịch gì, và khi đèn tắt thì mở tủ điện nào trước. Bài 1.1 là <strong>tấm bản đồ tầng hầm</strong>: chưa sửa gì, chỉ xem mỗi thứ nằm đâu. Bốn bài sau (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>) mở sâu từng hộp.</p>
<p>Với mỗi thành phần ta hỏi đúng <strong>năm câu</strong> — gọi là "thẻ 5 câu" — và sẽ dùng lại ở mọi bài gỡ lỗi của khoá:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nó chạy ở đâu và bằng cách nào?</div><div class="lz-nsub">dịch vụ systemd, static pod hay Pod thường — quyết định bạn khởi động lại nó bằng lệnh nào</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình nằm ở tệp nào?</div><div class="lz-nsub">cờ trong manifest, tệp KubeletConfiguration, ConfigMap… sửa sai chỗ là sửa vô ích</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nó nghe/gọi qua cổng nào?</div><div class="lz-nsub">để tường lửa không chặn nhầm và để biết gọi thẳng vào kiểm sức khoẻ</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Log đọc ở đâu khi kubectl không dùng được?</div><div class="lz-nsub">crictl, journalctl, /var/log/pods — các công cụ "ngoài Kubernetes"</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng thì triệu chứng đầu tiên là gì?</div><div class="lz-nsub">đây là câu hỏi phỏng vấn và cũng là câu hỏi lúc 2 giờ sáng</div></div></div>
</div>

<h3>2. Ba "kiểu nhà ở": thành phần chạy bằng cách nào</h3>
<p>Sẽ có người hỏi: <em>control plane là các Pod, vậy ai chạy Pod đầu tiên?</em> Đó là câu "con gà – quả trứng" của Kubernetes, và lời đáp nằm ở ba kiểu nhà ở. Hình dưới cho thấy từ nền lên:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pod thường (do control plane quản)</span><span class="lz-v">kube-proxy (DaemonSet), CoreDNS (Deployment), agent của CNI (thường là DaemonSet) — nằm ở namespace kube-system, sửa bằng kubectl như mọi Pod</span></div>
  <div class="lz-layer"><span class="lz-k">Static pod (kubelet tự thuê, không qua lễ tân)</span><span class="lz-v">etcd, kube-apiserver, kube-scheduler, kube-controller-manager khi dựng bằng kubeadm — là tệp YAML trong /etc/kubernetes/manifests, kubelet đọc và tự chạy</span></div>
  <div class="lz-layer"><span class="lz-k">Dịch vụ systemd trên node</span><span class="lz-v">kubelet và container runtime (thường là containerd) — chạy ngoài Kubernetes, vì không thể dùng Kubernetes để chạy chính thứ chạy Kubernetes</span></div>
  <div class="lz-layer"><span class="lz-k">Hệ điều hành + nhân Linux</span><span class="lz-v">systemd, mạng, đĩa, cgroups — nền mà mọi thứ ở trên đứng lên</span></div>
</div>
<p>Đây chính là <strong>static pod</strong> (Pod tĩnh): một Pod mà <em>kubelet của đúng node đó</em> đọc từ một thư mục trên đĩa — thư mục này khai báo bằng trường <code>staticPodPath</code> trong cấu hình kubelet — và tự tạo/xoá khi tệp xuất hiện/biến mất. Liên tưởng: <em>quản lý tầng tự thuê nhân viên bảo vệ mà không phải đi qua lễ tân</em>. Nhờ vậy khi apiserver chưa tồn tại, kubelet vẫn dựng được apiserver. Để cư dân (kubectl) vẫn nhìn thấy, kubelet tạo thêm một <strong>mirror Pod</strong> (Pod bóng) trên API server, tên theo mẫu <code>&lt;tên Pod&gt;-&lt;tên node&gt;</code>, ví dụ <code>kube-scheduler-cp1</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">11.1 — Unit của systemd</a>: một dịch vụ systemd có unit và có trạng thái xem bằng <code>systemctl status</code> (log đọc bằng <code>journalctl -u &lt;tên&gt;</code> — bài Linux 10.3 của khoá đó). kubelet và containerd chính là hai unit như vậy trên mỗi node — bài 1.5 sẽ mở kỹ.</p></div>
<table><thead><tr><th>Thành phần</th><th>Chạy bằng</th><th>Ai khởi động nó</th><th>Nhìn nó ở đâu</th></tr></thead><tbody>
<tr><td>kube-apiserver, etcd, kube-scheduler, kube-controller-manager</td><td>static pod (cụm kubeadm)</td><td>kubelet của node control plane</td><td>/etc/kubernetes/manifests/*.yaml; <code>kubectl -n kube-system get pods</code> (mirror Pod)</td></tr>
<tr><td>kubelet</td><td>dịch vụ systemd</td><td>systemd</td><td><code>systemctl status kubelet</code>; <code>journalctl -u kubelet</code></td></tr>
<tr><td>containerd (container runtime)</td><td>dịch vụ systemd</td><td>systemd</td><td><code>systemctl status containerd</code>; <code>crictl ps</code></td></tr>
<tr><td>kube-proxy</td><td>Pod thường (DaemonSet)</td><td>control plane + kubelet</td><td><code>kubectl -n kube-system get ds</code></td></tr>
<tr><td>CoreDNS</td><td>Pod thường (Deployment)</td><td>control plane + kubelet</td><td><code>kubectl -n kube-system get deploy</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Phạm vi của bản đồ này:</strong> cách bố trí ở trên là của cụm dựng bằng <strong>kubeadm</strong> — cách khoá này (và kỳ thi CKA) dùng. Cụm dựng "tay không", cụm k3s, hay cụm managed (EKS/GKE/AKS) có thể chạy control plane theo cách khác — ở managed bạn thậm chí không thấy tệp manifest nào, vì control plane nằm ở phía nhà cung cấp.</p></div>

<h3>3. Hình: ai nói chuyện với ai</h3>
<p>Kiến trúc của Kubernetes là <strong>hình nan hoa</strong> (hub-and-spoke): apiserver ở giữa, mọi thành phần khác là nan hoa. Nhìn bằng sơ đồ từng nút:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl / CI → kube-apiserver (cổng 6443, HTTPS)</div><div class="lz-nsub">cả người lẫn máy đều đi cùng một cửa; chứng chỉ client hoặc token chứng minh bạn là ai</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler, kube-controller-manager → kube-apiserver</div><div class="lz-nsub">cả hai dùng một tệp kubeconfig riêng (scheduler.conf, controller-manager.conf) để "watch" (theo dõi) thay đổi và ghi kết quả về</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver → etcd (cổng 2379)</div><div class="lz-nsub">đây là mối nối DUY NHẤT tới etcd; không thành phần nào khác được đụng vào sổ cái</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (mỗi node) → kube-apiserver</div><div class="lz-nsub">kubelet báo trạng thái node/Pod về và nhận danh sách Pod của mình; dùng kubelet.conf</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver → kubelet (cổng 10250)</div><div class="lz-nsub">ngoại lệ có thật: khi bạn gõ kubectl logs, exec hoặc port-forward, apiserver GỌI NGƯỢC vào kubelet của node đó</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">kubelet → container runtime (qua CRI)</div><div class="lz-nsub">kubelet không tự chạy container; nó nhờ containerd qua ổ cắm Unix cục bộ — bài 1.5</div></div></div>
</div>
<p>Hai hệ quả bạn sẽ dùng mãi: (1) <strong>mọi triệu chứng "lạ" đều phải đi qua apiserver</strong>, nên apiserver là nơi đầu tiên để nghi; (2) tường lửa của hạ tầng phải mở đúng các luồng ở trên — thiếu một luồng cho ra triệu chứng riêng. Trang tài liệu chính thức liệt kê cổng mặc định (đọc ngày 09/12/2026, trang ghi bản v1.37):</p>
<table><thead><tr><th>Cổng (TCP)</th><th>Ai nghe</th><th>Ai gọi vào</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>6443</td><td>kube-apiserver</td><td>tất cả</td><td>cổng chính của cụm</td></tr>
<tr><td>2379–2380</td><td>etcd</td><td>2379: apiserver và etcd; 2380: các thành viên etcd với nhau (chỉ cần khi cụm có ≥2 control plane/etcd)</td><td>trang tài liệu ghi cổng etcd trong mục control plane, nhưng etcd có thể đặt ngoài cụm hoặc cổng khác</td></tr>
<tr><td>10250</td><td>kubelet</td><td>chính nó và control plane</td><td>đường apiserver → kubelet cho logs/exec</td></tr>
<tr><td>10259</td><td>kube-scheduler</td><td>chính nó</td><td>cổng bảo mật của scheduler</td></tr>
<tr><td>10257</td><td>kube-controller-manager</td><td>chính nó</td><td>cổng bảo mật của controller-manager</td></tr>
<tr><td>10256</td><td>kube-proxy</td><td>chính nó và bộ cân bằng tải</td><td>kiểm sức khoẻ</td></tr>
<tr><td>30000–32767</td><td>Service kiểu NodePort</td><td>tất cả</td><td>TCP và UDP; dải mặc định</td></tr>
</tbody></table>
<p>Mọi số cổng trên là <em>mặc định</em>; tài liệu nhấn mạnh có thể đổi (ví dụ đưa apiserver về 443 hoặc đặt sau bộ cân bằng tải). Thử đối chiếu một bản kế hoạch tường lửa nháp với bảng cổng — file <code>cong.yaml</code> chứa các luồng:</p>
<pre><code class="language-yaml">links:
  - { port: 6443,  to: control-plane, from: [worker, control-plane, admin-laptop], purpose: "kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)", breaks: "máy gọi không nói chuyện được với cụm: kubectl timeout; kubelet không báo node Ready" }
  - { port: 2379,  to: control-plane, from: [control-plane], purpose: "etcd client API (chỉ kube-apiserver và etcd cần)", breaks: "apiserver không đọc/ghi được etcd" }
  - { port: 2380,  to: control-plane, from: [control-plane], multi_cp: true, purpose: "etcd peer (các thành viên etcd nói chuyện nhau; chỉ cần khi cụm có ≥2 control plane)", breaks: "với cụm ≥2 etcd: các thành viên không thấy nhau, có thể mất quorum" }
  - { port: 10250, to: worker,        from: [control-plane], purpose: "kubelet API (apiserver gọi để lấy logs, exec, port-forward)", breaks: "kubectl logs/exec/port-forward lỗi dù node vẫn Ready" }</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/04-cong.mjs</code></pre>
<p>Kết quả (chạy thật trên máy soạn — đây là bước <em>đối chiếu tĩnh</em> hai tệp YAML, không phải Kubernetes thật; nó không biết NodePort, cổng CNI hay hướng trả lời của gói tin):</p>
<div class="out">ĐỐI CHIẾU TĨNH (không phải Kubernetes thật) — kế hoạch tường lửa so với bảng cổng
có    worker         → control-plane 6443  kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)
có    admin-laptop   → control-plane 6443  kube-apiserver (kubectl, kubelet, scheduler, controller-manager đều gọi vào đây)
có    control-plane  → control-plane 2379  etcd client API (chỉ kube-apiserver và etcd cần)
bỏ qua  control-plane  → control-plane 2380  etcd peer (các thành viên etcd nói chuyện nhau; chỉ cần khi cụm có ≥2 control plane)
THIẾU  control-plane  → worker        10250 kubelet API (apiserver gọi để lấy logs, exec, port-forward)
        hậu quả: kubectl logs/exec/port-forward lỗi dù node vẫn Ready

kế hoạch có 1 control plane; bỏ qua 1 luồng chỉ cần khi ≥2 control plane
tổng: 1 luồng cần mở mà kế hoạch chưa có</div>
<p>Hai điều cần đọc kỹ ở kết quả. Một: bản kế hoạch này chỉ có <strong>một</strong> control plane (khai báo <code>control_planes: 1</code>), nên cổng <strong>2380</strong> (etcd peer — các thành viên etcd nói chuyện nhau) được <em>bỏ qua</em> và không tính vào tổng; nó chỉ cần với cụm HA có từ hai etcd trở lên, nơi thiếu nó làm các thành viên không thấy nhau và có thể mất quorum (đa số phiếu — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>). Hai: thiếu luồng <strong>control-plane → worker:10250</strong> thì node vẫn <code>Ready</code> (vì kubelet gọi lên apiserver, không phải ngược lại) nhưng <code>kubectl logs</code>/<code>exec</code> lỗi — một triệu chứng khó hiểu nếu bạn chưa biết đường gọi ngược này. Đường gọi ngược này được tài liệu <a href="https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" target="_blank" rel="noopener">Communication between Nodes and the Control Plane</a> mô tả (apiserver → kubelet dùng cho lấy log, attach/exec và port-forward). Phần tường lửa của hệ điều hành bạn đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">9.5 — Tường lửa, và gói tin thật ra dừng ở đâu</a>.</p>

<h3>4. Thẻ 5 câu cho từng thành phần</h3>
<p>Đây là bảng bạn nên chép vào sổ tay (và sẽ dần điền đầy khi học tới Chương 1–6). Cột "hỏng thì thấy gì" mô tả triệu chứng <em>định tính</em> theo cách các thành phần phụ thuộc nhau; chi tiết đo được nằm ở bài riêng của từng thành phần.</p>
<table><thead><tr><th>Thành phần</th><th>Cấu hình ở đâu</th><th>Cổng</th><th>Đọc log ở đâu</th><th>Hỏng thì thấy gì đầu tiên</th></tr></thead><tbody>
<tr><td>kube-apiserver</td><td>cờ trong <code>command</code> của /etc/kubernetes/manifests/kube-apiserver.yaml</td><td>6443</td><td><code>kubectl -n kube-system logs</code> nếu còn trả lời; không thì <code>crictl logs</code> trên node control plane</td><td><code>kubectl</code> báo "connection … refused" hoặc treo; không lệnh nào của cụm chạy được</td></tr>
<tr><td>etcd</td><td>cờ trong etcd.yaml; dữ liệu ở /var/lib/etcd (đường dẫn trong cờ <code>--data-dir</code>)</td><td>2379, 2380</td><td><code>crictl logs</code></td><td>apiserver còn nghe nhưng đọc/ghi lỗi hoặc chậm; kubectl timeout</td></tr>
<tr><td>kube-scheduler</td><td>cờ trong kube-scheduler.yaml; kubeconfig scheduler.conf</td><td>10259</td><td><code>kubectl -n kube-system logs</code> hoặc <code>crictl logs</code></td><td>Pod mới đứng ở <code>Pending</code> mà <em>không có</em> sự kiện lập lịch nào (vì chẳng ai đang xếp chỗ)</td></tr>
<tr><td>kube-controller-manager</td><td>cờ trong kube-controller-manager.yaml; kubeconfig controller-manager.conf</td><td>10257</td><td><code>kubectl -n kube-system logs</code> hoặc <code>crictl logs</code></td><td>đổi số replica nhưng không có Pod mới; node chết mà không ai đánh dấu</td></tr>
<tr><td>kubelet</td><td>KubeletConfiguration ở /var/lib/kubelet/config.yaml; kubeconfig /etc/kubernetes/kubelet.conf</td><td>10250</td><td><code>journalctl -u kubelet</code></td><td>node chuyển <code>NotReady</code> sau một lúc; <code>kubectl logs</code> trên node đó lỗi</td></tr>
<tr><td>containerd</td><td>/etc/containerd/config.toml</td><td>ổ cắm Unix cục bộ (không phải cổng mạng)</td><td><code>journalctl -u containerd</code></td><td>kubelet báo không nối được runtime; Pod mới kẹt khi tạo container</td></tr>
<tr><td>kube-proxy</td><td>ConfigMap <code>kube-proxy</code> trong kube-system (cụm kubeadm)</td><td>10256</td><td><code>kubectl -n kube-system logs</code> trên Pod kube-proxy của node</td><td>Service mới/đổi không có luật chuyển tiếp; ClusterIP không tới được Pod</td></tr>
<tr><td>CNI (plugin mạng)</td><td>thường ở /etc/cni/net.d; chương trình ở /opt/cni/bin</td><td>tuỳ plugin</td><td>log của Pod agent CNI + <code>journalctl -u kubelet</code></td><td>node <code>NotReady</code>, hoặc Pod kẹt ở <code>ContainerCreating</code> vì chưa có mạng</td></tr>
<tr><td>CoreDNS</td><td>ConfigMap <code>coredns</code> (nội dung là Corefile)</td><td>53</td><td><code>kubectl -n kube-system logs</code> trên Pod coredns</td><td>trong Pod gọi theo tên Service thì lỗi, nhưng gọi thẳng IP vẫn được</td></tr>
</tbody></table>
<p>Các đường dẫn ở cột 2 (/etc/containerd, /etc/cni/net.d…) là <strong>mặc định phổ biến</strong>; nhà cung cấp hoặc người dựng cụm có thể đổi. Bước đầu tiên trên cụm lạ luôn là <em>đọc cờ thật</em>, đừng tin trí nhớ.</p>

<h3>5. Bản đồ tệp trên một node control plane</h3>
<p>Khi cụm hỏng, bạn sẽ ssh vào node. Phần lớn chìa khoá nằm ở năm chỗ sau — thuộc lòng một lần, dùng suốt khoá:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/manifests</span><span class="lz-v">bốn static pod: etcd.yaml, kube-apiserver.yaml, kube-controller-manager.yaml, kube-scheduler.yaml. Sửa tệp = sửa cấu hình thành phần; kubelet thấy tệp đổi và dựng lại Pod</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/pki</span><span class="lz-v">chứng chỉ và khoá riêng của cụm: ca.crt/ca.key, apiserver.*, thư mục etcd/, front-proxy-*, sa.key/sa.pub… — các "thẻ ra vào": chứng chỉ lá (apiserver, kubelet-client…) mặc định hạn 1 năm, còn các CA (ca.crt, etcd/ca.crt, front-proxy-ca.crt) hạn 10 năm (bài 5.1, 5.2)</span></div>
  <div class="lz-layer"><span class="lz-k">/etc/kubernetes/*.conf</span><span class="lz-v">các tệp kubeconfig: admin.conf (cho quản trị viên), kubelet.conf, controller-manager.conf, scheduler.conf — mỗi thành phần cầm "thẻ" riêng để vào apiserver. Từ kubeadm v1.29 còn có <code>super-admin.conf</code>: quyền cao nhất (nhóm system:masters), chỉ dùng cứu hộ khi RBAC bị khoá; còn admin.conf nằm nhóm kubeadm:cluster-admins</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/kubelet</span><span class="lz-v">config.yaml (KubeletConfiguration, có staticPodPath) và chứng chỉ riêng của kubelet</span></div>
  <div class="lz-layer"><span class="lz-k">/var/lib/etcd</span><span class="lz-v">dữ liệu của etcd — "sổ cái trong két sắt". Bài 1.3 và Chương 4: sao lưu, khôi phục</span></div>
</div>
<p>Một manifest static pod đọc ra sao? Đây là <code>kube-scheduler.yaml</code> <em>rút gọn</em> trong thư mục bài (bản kubeadm sinh thật dài hơn, có thêm annotation, securityContext, startupProbe…). Chú ý ba điều: cờ <code>--kubeconfig</code> trỏ tệp <code>scheduler.conf</code>; <code>hostNetwork: true</code> (control plane dùng mạng của chính node); và <code>livenessProbe</code> gọi cổng 10259 — kubelet dùng probe này để khởi động lại container khi nó "đơ".</p>
<pre><code class="language-yaml"># Bản RÚT GỌN để học.
apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
  labels:
    component: kube-scheduler
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --bind-address=127.0.0.1
        - --kubeconfig=/etc/kubernetes/scheduler.conf
        - --leader-elect=true
      livenessProbe:
        httpGet:
          host: 127.0.0.1
          path: /livez
          port: 10259
          scheme: HTTPS
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate</code></pre>
<p>Còn đây là phần cờ của apiserver trong cùng thư mục. Mười bảy cờ ấy gói gọn <em>toàn bộ</em> mối quan hệ của apiserver với phần còn lại: <code>--etcd-*</code> (nối etcd), <code>--client-ca-file</code> (tin ai khi xác thực bằng chứng chỉ), <code>--authorization-mode</code> (phân quyền thế nào), <code>--service-cluster-ip-range</code> (dải IP của Service). Bài 1.2 sẽ giảng từng cờ:</p>
<pre><code class="language-yaml">      command:
        - kube-apiserver
        - --advertise-address=192.168.64.10
        - --secure-port=6443
        - --authorization-mode=Node,RBAC
        - --enable-admission-plugins=NodeRestriction
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key
        - --kubelet-client-certificate=/etc/kubernetes/pki/apiserver-kubelet-client.crt
        - --kubelet-client-key=/etc/kubernetes/pki/apiserver-kubelet-client.key
        - --service-cluster-ip-range=10.96.0.0/12
        - --service-account-key-file=/etc/kubernetes/pki/sa.pub
        - --service-account-signing-key-file=/etc/kubernetes/pki/sa.key
        - --service-account-issuer=https://kubernetes.default.svc.cluster.local</code></pre>

<h3>6. Chạy thử từng bước (chạy thật ở máy soạn — Node 22+, Mac/Windows/Linux)</h3>
<p>Phần này chạy được ngay trên máy bạn, không cần cụm. Các tệp nằm trong <code>chay/cka-1-1-neu-da-hoc-k8s/</code>. Tất cả là <strong>đối chiếu tĩnh / mô phỏng</strong> đọc chính các tệp YAML — không phải Kubernetes thật; mỗi bước nói rõ nó giữ quy tắc nào và bỏ qua gì. Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về thời gian, nhưng các dòng chữ này không phụ thuộc máy.</p>
<h4>Bước 1 — Đọc bốn manifest và lập "bản đồ" tự động</h4>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/01-ban-do.mjs</code></pre>
<div class="out">ĐỐI CHIẾU TĨNH (không phải Kubernetes thật) — đọc chay/cka-1-1-neu-da-hoc-k8s/manifests

thành phần                 tệp                         số cờ  cổng probe   hostNetwork
etcd                       etcd.yaml                      13  2381/HTTP    true
kube-apiserver             kube-apiserver.yaml            17  6443/HTTPS   true
kube-controller-manager    kube-controller-manager.yaml    10  10257/HTTPS  true
kube-scheduler             kube-scheduler.yaml             3  10259/HTTPS  true

kết quả đối chiếu: KHÔNG thấy lỗi</div>
<p>Chương trình đọc bốn tệp bằng js-yaml, đếm cờ, lấy cổng probe, rồi <strong>đối chiếu chéo</strong>: mọi đường dẫn <code>/etc/kubernetes/…</code> trong cờ phải có trong danh mục tệp của kubeadm (<code>kubeadm-layout.yaml</code>) và được <code>volumeMount</code> phủ tới; <code>--etcd-servers</code> của apiserver phải trùng địa chỉ etcd đang nghe. Nó <em>không</em> kiểm nội dung chứng chỉ hay tệp có thật trên đĩa.</p>
<h4>Bước 2 — Bắt một manifest gõ sai</h4>
<p>Thư mục <code>manifests-hong/</code> là bản sao có hai lỗi gõ sai cố ý trong kube-apiserver.yaml: cổng etcd <code>2397</code> thay vì <code>2379</code>, và <code>apiserve.crt</code> thiếu chữ "r".</p>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/01-ban-do.mjs chay/cka-1-1-neu-da-hoc-k8s/manifests-hong</code></pre>
<div class="out">kết quả đối chiếu: 2 vấn đề
  ✗ kube-apiserver.yaml: --tls-cert-file=/etc/kubernetes/pki/apiserve.crt — tệp này không có trong danh mục kubeadm (gõ sai tên?)
  ✗ kube-apiserver.yaml: --etcd-servers=https://127.0.0.1:2397 — etcd chỉ lắng nghe ở https://127.0.0.1:2379 , https://192.168.64.10:2379</div>
<p>Trên cụm thật, một lỗi như vậy không in ra thông báo thân thiện: kubelet vẫn "chạy" manifest, container apiserver thoát hoặc tự khởi động lại, và <code>kubectl</code> báo từ chối kết nối. Người quản trị phải đọc cờ bằng mắt hoặc dùng <code>crictl logs</code> — chính là kỹ năng của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">CKA 10.3 — Control plane hỏng</a> (đừng lẫn với Linux 10.3 về journalctl). Ở đây ta học cách <em>nghĩ</em>: cờ nào trỏ sang thành phần nào, và đối chiếu hai đầu.</p>
<h4>Bước 3 — "Ai chết thì cái gì dừng": mô hình phụ thuộc</h4>
<p>Tệp <code>phu-thuoc.yaml</code> khai báo bảy năng lực của cụm và thành phần nào mỗi năng lực cần. Đây là <strong>cách nhìn đơn giản hoá để học</strong>, không phải bảng của Kubernetes — dựa trên mô tả thành phần ở tài liệu <a href="https://kubernetes.io/docs/concepts/overview/components/" target="_blank" rel="noopener">Kubernetes Components</a>. Phần đầu tệp:</p>
<pre><code class="language-yaml">  - kube-scheduler
  - kube-controller-manager
  - kubelet
  - container-runtime
  - kube-proxy
capabilities:
  - name: "kubectl đọc/ghi trạng thái cụm"
    needs: [kube-apiserver, etcd]
  - name: "Pod MỚI được gán vào một node"
    needs: [kube-apiserver, etcd, kube-scheduler]
  - name: "Tự sửa lệch (ReplicaSet tạo Pod thay, node mất tin bị đánh dấu)"
    needs: [kube-apiserver, etcd, kube-controller-manager]
  - name: "Node khởi chạy container cho Pod đã được gán"
    needs: [kube-apiserver, etcd, kubelet, container-runtime]
  - name: "kubectl logs / exec / port-forward"
    needs: [kube-apiserver, etcd, kubelet]
  - name: "Luật Service được cập nhật khi Pod đổi"</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/03-phu-thuoc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — mô hình phụ thuộc từ phu-thuoc.yaml; bỏ qua HA, cache, độ trễ
…
== chết: kube-scheduler
   còn chạy 6/7 năng lực
   ✗ Pod MỚI được gán vào một node

== chết: kube-controller-manager
   còn chạy 5/7 năng lực
   ✗ Tự sửa lệch (ReplicaSet tạo Pod thay, node mất tin bị đánh dấu)
   ✗ Luật Service được cập nhật khi Pod đổi
…
== chết: kubelet
   còn chạy 5/7 năng lực
   ✗ Node khởi chạy container cho Pod đã được gán
   ✗ kubectl logs / exec / port-forward</div>
<div class="out">== đếm số năng lực phụ thuộc từng thành phần (thành phần nào càng nhiều thì càng "nặng ký")
kube-apiserver           6
etcd                     6
kube-scheduler           1
kube-controller-manager  2
kubelet                  2
container-runtime        2
kube-proxy               1</div>
<p>Hai điều rút ra. Một: <strong>apiserver và etcd "nặng ký" nhất</strong> — mỗi cái mang sáu trên bảy năng lực — nên mới có chuyện sao lưu etcd và chạy nhiều apiserver. Hai: <strong>scheduler chết chỉ chặn đúng một việc</strong> (Pod <em>mới</em> chưa có node) — Pod đang chạy và việc đọc trạng thái vẫn ổn, nên dòng "còn chạy 6/7" không phải thảm hoạ nhưng lại là nguyên nhân kinh điển của "Pod cứ Pending mà không có sự kiện nào". Mô hình bỏ qua HA nhiều bản, bộ nhớ đệm, độ trễ và việc kubelet/Pod đang chạy dở; hành vi thật khi mất control plane xem lại <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">bài 0.2</a> và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>.</p>
<h4>Bước 4 — Static pod: thả một tệp, có một Pod</h4>
<p>Đây là tệp <code>static-web.yaml</code> — một Pod bình thường, không có gì đặc biệt (chạy ảnh nginx ghim tag 1.27):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: static-web
  labels:
    role: demo
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
          protocol: TCP</code></pre>
<pre><code class="language-bash">node chay/cka-1-1-neu-da-hoc-k8s/05-static-pod.mjs</code></pre>
<p>Mô phỏng theo trang <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">Create static Pods</a>: mỗi kubelet chỉ quét thư mục của <em>chính node mình</em>, tệp xuất hiện thì có Pod, tệp biến mất thì Pod mất, và mirror Pod tên <code>&lt;tên Pod&gt;-&lt;tên node&gt;</code>. Nó bỏ qua chu kỳ quét thật, kéo ảnh, probe:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — mỗi kubelet quét /etc/kubernetes/manifests của CHÍNH node mình
đọc lại tệp bằng js-yaml: kind=Pod name=static-web image=nginx:1.27

[t0: cụm kubeadm, chỉ cp1 có manifest] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: (thư mục trống)
   w2: (thư mục trống)

[t1: bạn thả static-web.yaml vào thư mục của w1] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: static-web-w1
   w2: (thư mục trống)

[t2: bạn xoá static-web.yaml trên w1 (kubectl delete pod KHÔNG làm được việc này)] mirror Pod trên API server (&lt;tên Pod&gt;-&lt;tên node&gt;):
   cp1: etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1
   w1: (thư mục trống)
   w2: (thư mục trống)</div>
<p>Điểm mấu chốt cho CKA: tài liệu ghi rõ nếu bạn <code>kubectl delete</code> mirror Pod thì kubelet <strong>không</strong> xoá static pod — Pod vẫn chạy và mirror Pod hiện lại. Muốn xoá phải xoá <em>tệp</em>.</p>

<h3>7. Trên cụm kind của bạn (lệnh cho người học — loại 2, không chạy ở máy soạn)</h3>
<p>Bước cuối là nhìn bằng mắt thật. Cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (cụm tên <code>labflow</code>, nên container của node tên <code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>).</p>
<pre><code class="language-bash"># 1. đúng cụm kind của bài 0.1 chưa?
kubectl config use-context kind-labflow
kubectl get nodes -o wide
# 2. control plane ở đâu? (tên Pod = tên thành phần + tên node)
kubectl -n kube-system get pods -o wide
# 3. nhìn vào bên trong node control plane (node kind là một container Docker)
docker exec labflow-control-plane ls -l /etc/kubernetes /etc/kubernetes/manifests
docker exec labflow-control-plane cat /etc/kubernetes/manifests/kube-scheduler.yaml
docker exec labflow-control-plane grep staticPodPath /var/lib/kubelet/config.yaml
# 4. công cụ khi kubectl không dùng được: crictl và journalctl
docker exec labflow-control-plane crictl ps
docker exec labflow-control-plane journalctl -u kubelet --no-pager -n 20</code></pre>
<p>Lưu ý về <code>crictl</code>: nó nói chuyện thẳng với container runtime nên cần quyền root và biết đường tới ổ cắm của runtime. Trong node kind bạn đã là root nên chạy được ngay; trên VM kubeadm hãy gõ <code>sudo crictl</code>, và nếu nó cảnh báo endpoint mặc định hoặc báo lỗi kết nối thì đặt <code>runtime-endpoint: unix:///run/containerd/containerd.sock</code> trong <code>/etc/crictl.yaml</code> (hoặc thêm cờ <code>--runtime-endpoint</code>). Đó là lỗi cấu hình công cụ, không phải cụm hỏng.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl get nodes -o wide</code> liệt kê ba node ở trạng thái <code>Ready</code>, cột CONTAINER-RUNTIME bắt đầu bằng <code>containerd://</code>. Trong <code>kube-system</code> có bốn Pod control plane mang tên <code>etcd-labflow-control-plane</code>, <code>kube-apiserver-labflow-control-plane</code>, <code>kube-controller-manager-labflow-control-plane</code>, <code>kube-scheduler-labflow-control-plane</code> (đúng mẫu tên + tên node), cùng các Pod <code>kube-proxy-…</code> (mỗi node một cái, hậu tố ngẫu nhiên) và <code>coredns-…</code>. Thư mục manifests có đúng bốn tệp YAML tên như trên; <code>staticPodPath</code> trong cấu hình kubelet là <code>/etc/kubernetes/manifests</code>. <code>crictl ps</code> liệt kê các container của chính các thành phần đó. <strong>Đạt khi:</strong> bạn chỉ ra được cho từng Pod control plane tệp YAML tương ứng trên đĩa và cổng probe của nó.</p></div>
<p>Khi ở Chương 2 bạn có ba máy ảo chạy kubeadm thật, cùng các lệnh đó nhưng bỏ phần <code>docker exec &lt;node&gt;</code> và vào bằng ssh:</p>
<pre><code class="language-bash"># Sau chương 2, khi đã có ba máy ảo cp1/w1/w2 chạy kubeadm: cùng các lệnh, bỏ "docker exec &lt;tên&gt;"
ssh cp1
sudo ls -l /etc/kubernetes /etc/kubernetes/manifests
sudo crictl ps
sudo journalctl -u kubelet --no-pager -n 20
curl -k https://127.0.0.1:6443/livez</code></pre>
<p>Nhắc lại: trên VM dùng <code>sudo crictl</code>; nếu gặp cảnh báo/lỗi endpoint thì xem lưu ý ở đầu mục này (<code>/etc/crictl.yaml</code>).</p>
<p>Lệnh <code>curl -k …/livez</code> hỏi thẳng sức khoẻ apiserver mà không cần kubectl — mặc định kubeadm cho phép truy vấn không xác thực vào các đường sức khoẻ (đó cũng là cách probe của kubelet gọi). Dùng khi <code>kubectl</code> không trả lời để biết "apiserver có sống không" trước khi nghi tới chứng chỉ hay mạng. Mục tiêu <em>cần thấy</em> trên VM: lệnh trả về chữ <code>ok</code> khi apiserver khoẻ.</p>

<h3>8. Hỏng theo bốn cách — và hai sự cố thật</h3>
<p>Mọi sự cố control plane rơi vào một trong bốn nhóm. Biết nhóm là biết tìm ở đâu trước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhóm 1</span><span class="lz-t">Cấu hình sai</span><span class="lz-d">gõ sai cờ, sai đường dẫn, sai cổng (như Bước 2). Dấu hiệu: vừa sửa manifest/config xong thì hỏng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm 2</span><span class="lz-t">Chứng chỉ</span><span class="lz-d">hết hạn hoặc không tin nhau. Dấu hiệu: lỗi x509 (certificate has expired…), thường vào đúng ngày kỷ niệm một năm của chứng chỉ lá (CA hạn 10 năm nên hiếm khi là thủ phạm). x509 là chuẩn định dạng chứng chỉ số; "x509: certificate has expired" nghĩa là chứng chỉ quá hạn. Bài 5.1–5.2.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm 3</span><span class="lz-t">Tài nguyên</span><span class="lz-d">đĩa đầy, RAM cạn, đĩa chậm (etcd rất nhạy với độ trễ đĩa). Dấu hiệu: chậm dần rồi sập.</span></div>
  <div class="lz-step"><span class="lz-k">Nhóm 4</span><span class="lz-t">Môi trường xung quanh</span><span class="lz-d">nâng cấp phiên bản, bản vá hệ điều hành, đổi mạng. Dấu hiệu: hỏng ngay sau một thay đổi KHÔNG nằm trong Kubernetes.</span></div>
</div>
<p>Nhóm 4 là nhóm hay bị quên, và có hai ví dụ có hồ sơ công khai. <strong>Reddit, 14/03/2023 ("Pi-Day")</strong>: khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nữa, và một cấu hình mạng Calico chọn node theo nhãn đó đã chọn nhầm — bản hậu kiểm có trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (mục "You Broke Reddit: The Pi-Day Outage"). <strong>Datadog, 08/03/2023</strong>: một bản cập nhật hệ thống (systemd) tự áp dụng làm mất các route do Cilium quản lý; Datadog đã công bố bài hậu kiểm riêng (link ở cuối bài). Bài học chung, đúng mức hai hồ sơ cho phép: <em>cụm không chỉ là Kubernetes</em> — nhãn, phiên bản và bản vá của tầng bên dưới cũng là một phần kiến trúc. Chi tiết quy trình nâng cấp an toàn ở Chương 3.</p>
<p>Bảng "triệu chứng → nghi ai trước" dưới đây là bản nháp của sổ tay gỡ lỗi ở Chương 10 (luôn <em>đọc log trước khi sửa</em>):</p>
<table><thead><tr><th>Triệu chứng bạn thấy</th><th>Nghi ai trước</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td>kubectl: connection refused / timeout</td><td>kube-apiserver, mạng tới cổng 6443, kubeconfig sai máy</td><td>trên node control plane: <code>crictl ps</code> xem container apiserver có chạy; <code>curl -k https://127.0.0.1:6443/livez</code></td></tr>
<tr><td>kubectl: x509 certificate has expired</td><td>chứng chỉ (nhóm 2)</td><td><code>kubeadm certs check-expiration</code> — bài 5.2</td></tr>
<tr><td>kubectl chạy nhưng chậm/lỗi từ etcd</td><td>etcd: đĩa, quorum, dung lượng</td><td><code>crictl logs</code> của etcd — bài 1.3, 4.4</td></tr>
<tr><td>Pod mới Pending, không có sự kiện</td><td>kube-scheduler (chết hoặc không giữ lease)</td><td>xem Pod scheduler còn Running không — bài 1.4</td></tr>
<tr><td>Scale Deployment không ra Pod</td><td>kube-controller-manager</td><td>log controller-manager — bài 1.4</td></tr>
<tr><td>Node NotReady</td><td>kubelet, container runtime, CNI, đĩa</td><td><code>journalctl -u kubelet</code> — bài 10.2</td></tr>
</tbody></table>

<h3>9. Ba cái bẫy kinh điển</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Pod control plane là Pod thường — gõ <code>kubectl delete pod kube-apiserver-cp1</code> hay <code>kubectl edit</code> để "sửa".</strong> Pod đó chỉ là <strong>mirror Pod</strong> (bản bóng). Theo tài liệu static pod, xoá nó bằng kubectl không làm kubelet xoá static pod; và sửa mirror Pod không đổi cấu hình thật. Cấu hình thật là tệp trong /etc/kubernetes/manifests trên node — sửa tệp ấy (và đọc log bằng crictl nếu apiserver không dậy).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy kubectl không dùng được thì tưởng là "không xem được log control plane".</strong> Khi apiserver chết, <code>kubectl logs</code> chết theo — đúng lúc bạn cần log nhất. Công cụ đúng là những thứ <em>ngoài</em> Kubernetes: <code>crictl logs</code> và <code>journalctl -u kubelet</code> trên chính node (bài 1.5, 10.5). Hãy tập dùng chúng khi cụm còn khoẻ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin tuyệt đối manifest "rút gọn" trong bài, hoặc trí nhớ về cổng/đường dẫn.</strong> Bản trong bài là bản học tập; cụm thật có nhiều cờ hơn, và phiên bản mới có thể đổi chi tiết. Quy tắc nghề: <em>đọc cờ thật trên cụm bạn đang quản trị</em> (<code>cat /etc/kubernetes/manifests/…</code>, <code>kubeadm config images list</code>) rồi mới kết luận.</p></div>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần cụm</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên <em>một</em> VPS; không có cụm, nên không có "control plane" tách biệt. Nhưng mỗi thành phần ở bài này có một "người họ hàng":</p>
<table><thead><tr><th>Trong cụm Kubernetes</th><th>Ở cuongthai.com hiện nay</th><th>Khác ở điểm nào</th></tr></thead><tbody>
<tr><td>kubelet + containerd giữ container sống</td><td>Docker daemon (cộng chính sách khởi động lại, nếu bạn khai báo trong Compose)</td><td>cùng ý "container chết thì dựng lại" nhưng chỉ trên một máy</td></tr>
<tr><td>apiserver + controller sửa lệch liên tục</td><td>script <code>deploy-nha.sh</code> chạy tay một lần mỗi lần deploy</td><td>script xong là hết; không ai "đi tuần" so khớp mong muốn với thực tế sau đó</td></tr>
<tr><td>Secret nằm trong etcd</td><td>tệp <code>.env</code> trên VPS</td><td>etcd lưu Secret mặc định không mã hoá (bài 5.5) — chỗ chứa bí mật của cụm là etcd, nên bảo vệ nó như bảo vệ tệp .env</td></tr>
<tr><td>etcd đầy/chậm đĩa giết cả cụm</td><td>đĩa VPS đầy (18/08/2026, còn 1,8 GB) làm deploy chết giữa chừng</td><td>cùng bài học "đĩa là tài nguyên số một"; ở cụm, đĩa của node control plane còn quan trọng hơn</td></tr>
</tbody></table>
<p>Sự cố 18/08/2026 (ảnh backend dựng nhầm, API 502 khoảng bảy phút, "build xanh không có nghĩa là ảnh chạy được") cho thấy một giới hạn: <strong>control plane không cứu được một ảnh sai</strong> — nó chỉ làm đúng cái bạn khai báo. Thứ có thể giảm thiệt hại là cách cập nhật cuốn chiếu kết hợp readiness probe của Deployment (sẽ học kỹ ở khoá kubernetes), và đó cũng là cơ chế mà các tổ trưởng trong control plane thực thi.</p>
<div class="callout ok"><p><strong>Khi nào một VPS + Compose + script là đủ?</strong> Khi bạn có một vài dịch vụ, một người vận hành, chấp nhận vài phút gián đoạn khi deploy hoặc khi máy chủ hỏng. <strong>Khi nào đáng gánh một cụm tự quản trị?</strong> Khi nhiều node/nhiều đội cùng dùng, cần tự sửa lệch và cập nhật không gián đoạn, hoặc khi khách hàng bắt buộc chạy tại chỗ (ngân hàng, viễn thông — quy định dữ liệu). Nếu không bị bắt buộc tại chỗ, nhiều đội chọn managed (EKS/GKE/AKS) để nhà cung cấp lo control plane — nhưng nâng cấp, add-on, quota và lập lịch vẫn là việc của đội bạn.</p></div>

<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cấu hình trong Git:</strong> tệp cấu hình kubeadm (ClusterConfiguration…) và các manifest chỉnh tay nằm trong kho Git; không ai "sửa nóng" trên node mà không để lại dấu.</li>
<li><strong>Change request trước khi động vào control plane:</strong> sửa một cờ trong kube-apiserver.yaml là khởi động lại apiserver — làm theo lịch, có người duyệt, có kế hoạch quay lui.</li>
<li><strong>Runbook:</strong> mỗi triệu chứng ở bảng mục 8 có một trang hướng dẫn "kiểm gì, theo thứ tự nào, khi nào gọi người".</li>
<li><strong>Quyền:</strong> cluster-admin chỉ vài người; người khác có quyền đọc; có lối vào khẩn cấp (break-glass) được ghi lại.</li>
<li><strong>Cụm managed:</strong> bạn không có SSH vào control plane, nhưng vẫn phải hiểu bản đồ này để đọc log do nhà cung cấp đưa ra và để biết việc nào <em>còn là của mình</em>.</li>
<li><strong>Intern DevOps ở FPT Software — tuần đầu thường gặp:</strong> được cấp quyền đọc (read-only) vào cụm của dự án, được đưa một sơ đồ/runbook của đội, và nhiệm vụ là trả lời "pod này nằm node nào, thành phần nào đang cảnh báo". Bản đồ trong bài này chính là thứ bạn tự dựng sẵn để không bị lạc. (Cách công ty tổ chức khác nhau theo dự án; đây là mô tả định tính.)</li>
</ul>

<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ A — thu thập thông tin (4 phút).</strong> Trên cụm của bạn, ghi vào <code>/tmp/ban-do.txt</code>: (1) thư mục static pod của kubelet, (2) dải IP Service của apiserver, (3) thư mục dữ liệu của etcd. Lời giải từng lệnh:</p>
<pre><code class="language-bash"># Tác vụ A: ghi 3 thông tin vào /tmp/ban-do.txt (cụm kind của bạn)
docker exec labflow-control-plane grep staticPodPath /var/lib/kubelet/config.yaml  &gt; /tmp/ban-do.txt
docker exec labflow-control-plane grep -h -e service-cluster-ip-range /etc/kubernetes/manifests/kube-apiserver.yaml &gt;&gt; /tmp/ban-do.txt
docker exec labflow-control-plane grep -h -e data-dir /etc/kubernetes/manifests/etcd.yaml &gt;&gt; /tmp/ban-do.txt
cat /tmp/ban-do.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> tệp <code>/tmp/ban-do.txt</code> có ba dòng: <code>staticPodPath: /etc/kubernetes/manifests</code>, một dòng chứa <code>--service-cluster-ip-range=…</code>, một dòng chứa <code>--data-dir=…</code> (giá trị cụ thể tuỳ cụm kind của bạn — hãy chép đúng từ máy mình). <strong>Đạt khi:</strong> mỗi dòng đều có giá trị khác rỗng và bạn nói được vì sao dải Service không được trùng với dải Pod.</p></div>
<p><strong>Tác vụ B — static pod trên worker (6 phút).</strong> Tạo static pod <code>static-web</code> (ảnh <code>nginx:1.27</code>) trên worker <code>labflow-worker</code>, chứng minh <code>kubectl delete</code> không xoá được nó, rồi xoá đúng cách:</p>
<pre><code class="language-bash"># Tác vụ B: static pod trên worker. Sinh YAML bằng lệnh imperative (trên cụm của bạn):
kubectl run static-web --image=nginx:1.27 --dry-run=client -o yaml &gt; static-web.yaml
# thả tệp vào thư mục static pod của worker (node kind: docker cp; máy ảo: scp rồi mv)
docker exec labflow-worker mkdir -p /etc/kubernetes/manifests
docker cp static-web.yaml labflow-worker:/etc/kubernetes/manifests/static-web.yaml
# kiểm: tên mirror Pod = static-web + - + tên node
kubectl get pod static-web-labflow-worker -o wide
# thử xoá bằng kubectl, rồi xoá đúng cách (xoá tệp)
kubectl delete pod static-web-labflow-worker
kubectl get pod static-web-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/static-web.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau <code>docker cp</code>, một lúc sau mirror Pod <code>static-web-labflow-worker</code> xuất hiện với STATUS <code>Running</code> và READY <code>1/1</code>; sau <code>kubectl delete pod</code> Pod hiện lại (kubelet tạo lại mirror) thay vì biến mất; sau khi xoá tệp, Pod biến mất. <strong>Đạt khi:</strong> bạn thấy cả ba trạng thái đó trên máy mình. Mẹo thi: tên Pod luôn có đuôi là tên node — đừng gõ <code>kubectl get pod static-web</code> rồi tưởng nó thất bại.</p></div>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Kể các thành phần của control plane và vai trò mỗi cái."</strong><br>Mẫu trả lời: kube-apiserver là cổng duy nhất — xác thực, phân quyền, kiểm soát admission rồi ghi vào etcd; etcd lưu toàn bộ trạng thái cụm; kube-scheduler chọn node cho Pod mới chưa có node; kube-controller-manager chạy các vòng lặp đưa trạng thái thực tế về trạng thái mong muốn.<br><em>Đào sâu:</em> "Scheduler chết thì Pod đang chạy có sao không? Pod mới thì sao?" — Pod đang chạy không bị ảnh hưởng; Pod mới đứng ở Pending.<br><em>Lỗi hay gặp:</em> nói etcd là nơi nhận lệnh kubectl, hoặc nói scheduler tạo container (scheduler chỉ ghi tên node, kubelet mới chạy container).</p>
<p><strong>Câu 2 (1–2 năm): "Static pod là gì, vì sao control plane kubeadm chạy bằng static pod?"</strong><br>Mẫu: là Pod do kubelet đọc từ thư mục manifest trên node, không qua API server; nhờ vậy kubelet dựng được apiserver ngay cả khi apiserver chưa tồn tại. Trên API server chỉ có mirror Pod.<br><em>Đào sâu:</em> "<code>kubectl delete pod kube-apiserver-cp1</code> thì sao?" — kubelet không xoá static pod; muốn bỏ phải xoá tệp.<br><em>Lỗi hay gặp:</em> nhầm static pod với DaemonSet (DaemonSet do controller của control plane quản và cần apiserver sống).</p>
<p><strong>Câu 3 (2–3 năm): "kubectl báo connection refused. Bạn kiểm theo thứ tự nào?"</strong><br>Mẫu: kiểm kubeconfig đang trỏ đúng cụm/địa chỉ không; từ máy gọi thử cổng 6443; ssh vào node control plane, <code>sudo crictl ps</code> xem container apiserver (nếu báo lỗi endpoint, đặt <code>runtime-endpoint</code> trong /etc/crictl.yaml); đọc <code>sudo crictl logs</code>; <code>journalctl -u kubelet</code> xem kubelet có dựng nổi static pod không; xem lại thay đổi gần nhất (manifest, chứng chỉ, bản vá).<br><em>Đào sâu:</em> "Vì sao không dùng kubectl logs?" — vì apiserver chính là thứ đã chết.<br><em>Lỗi hay gặp:</em> khởi động lại lung tung trước khi đọc log; quên rằng lỗi manifest cũng làm apiserver không dậy.</p>
<p><strong>Câu 4 (3+ năm): "Vì sao scheduler và controller-manager có leader election, còn apiserver thì chạy song song được?"</strong><br>Mẫu: apiserver không giữ trạng thái riêng (mọi thứ ở etcd) nên nhiều bản cùng chạy sau bộ cân bằng tải. Scheduler/controller-manager <em>ra quyết định</em>: hai bản cùng quyết sẽ xếp trùng Pod hay tạo trùng đối tượng, nên chỉ bản giữ khoá lease (cơ chế dùng đối tượng Lease trong kube-system) mới làm việc, bản kia chờ. <em>(Leader election và Lease sẽ học kỹ ở bài 1.4; ở đây chỉ cần hiểu: "lease" = tờ phiếu thuê có hạn, ai đang giữ phiếu thì được làm việc.)</em><br><em>Đào sâu:</em> "Leader của etcd và leader của scheduler có liên quan không?" — không, hai cơ chế độc lập.<br><em>Lỗi hay gặp:</em> gộp hai khái niệm leader làm một.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Đường đi của một request qua apiserver (xác thực → phân quyền → admission → etcd): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>.</li>
<li>etcd, Raft và quorum: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>; chuyên sâu thuật toán ở khoá distributed-systems (đang soạn, sẽ học kỹ ở đó).</li>
<li>Scheduler, controller và kubelet/CRI/static pod: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>.</li>
<li>Chứng chỉ cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>. Dựng cụm bằng kubeadm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>.</li>
<li>Đọc log hệ thống: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — Log: journalctl</a>; cgroups và namespaces dưới container: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1 — Bên trong nhân</a>.</li>
<li>Phương pháp gỡ lỗi theo tầng: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Tầng nào sai</a>; log Kubernetes cho người dùng cụm: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">13.2 — Kubernetes cơ bản cho việc đọc log</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ban-do.mjs</code> và <code>02</code> (Bước 1–2); rồi tự thêm một lỗi thứ ba vào <code>manifests-hong/kube-scheduler.yaml</code> (ví dụ đổi <code>scheduler.conf</code> thành <code>schedular.conf</code>) và chạy lại — chương trình phải chỉ đúng tên tệp và cờ.</li>
<li>Mở <code>phu-thuoc.yaml</code>, thêm một năng lực "kubectl top node (cần metrics-server)" với danh sách <code>needs</code> mà bạn tự tin, chạy <code>03</code> và đọc dòng đếm cuối.</li>
<li>Trên cụm kind: chạy khối lệnh mục 7 và tạo tệp nháp <code>ban-do-control-plane.md</code> với bảng "thẻ 5 câu" cho bốn thành phần control plane — điền từ cờ <em>thật</em> của cụm bạn. Đây là bản nháp của <strong>Mốc dự án 1</strong> (hoàn thiện ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">Lab 1.6</a>).</li>
<li>Làm Tác vụ A và B ở mục 12 và bấm đồng hồ.</li>
</ol><p><strong>Đạt khi:</strong> chương trình ở bước 1 chỉ đúng tệp và cờ bạn vừa làm hỏng; <code>ban-do-control-plane.md</code> có đủ bốn dòng với đường dẫn tệp thật; Tác vụ B cho thấy cả ba trạng thái (Running, hiện lại sau delete, biến mất sau khi xoá tệp).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">control plane (mặt phẳng điều khiển)</span><span class="v">nhóm thành phần ra quyết định của cụm: apiserver, etcd, scheduler, controller-manager</span></div>
  <div class="kv"><span class="k">static pod (Pod tĩnh)</span><span class="v">Pod do kubelet đọc từ tệp YAML trong thư mục trên node, không qua API server</span></div>
  <div class="kv"><span class="k">mirror Pod (Pod bóng)</span><span class="v">bản sao chỉ để xem của static pod trên API server; tên dạng tên-Pod–tên-node</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">trường trong cấu hình kubelet chỉ ra thư mục static pod (thường /etc/kubernetes/manifests)</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">tệp chứa địa chỉ cụm + chứng chỉ/token để một thành phần hoặc người dùng đăng nhập apiserver</span></div>
  <div class="kv"><span class="k">probe (dò sức khoẻ)</span><span class="v">kubelet gọi một đường/cổng của container định kỳ để biết nó còn sống; manifest control plane khai báo cổng này</span></div>
  <div class="kv"><span class="k">CRI (giao diện container runtime)</span><span class="v">chuẩn để kubelet ra lệnh cho containerd chạy container — bài 1.5</span></div>
  <div class="kv"><span class="k">crictl</span><span class="v">công cụ dòng lệnh nói chuyện với container runtime qua CRI để xem container khi kubectl không dùng được</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cụm kubeadm chạy bốn thành phần control plane bằng <strong>static pod</strong>; kubelet và containerd là dịch vụ systemd; kube-proxy và CoreDNS là Pod thường.</li>
<li>Mỗi thành phần có một "thẻ 5 câu": chạy bằng gì, cấu hình ở đâu, cổng nào, log ở đâu, hỏng thì thấy gì.</li>
<li>Giao tiếp hình nan hoa quanh apiserver; ngoại lệ có thật là apiserver gọi ngược kubelet ở cổng 10250 cho logs/exec/port-forward.</li>
<li>Khi apiserver chết, kubectl chết theo: dùng <code>crictl</code>, <code>journalctl</code> và đọc manifest trên node.</li>
<li>Sự cố rơi vào bốn nhóm: cấu hình, chứng chỉ, tài nguyên, môi trường xung quanh; Reddit và Datadog 2023 thuộc nhóm cuối.</li>
<li>Với cuongthai.com, một VPS + Compose + script đủ cho tới khi cần nhiều node, nhiều đội hoặc bị bắt buộc chạy tại chỗ.</li>
</ul>

<p>📌 Đọc tiếp:</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/components/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Components</span><span class="lc-sub">Trang chính thức liệt kê từng thành phần control plane và node — đối chiếu với bảng "thẻ 5 câu".</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/ports-and-protocols/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Ports and Protocols</span><span class="lc-sub">Bảng cổng mặc định mà mục 3 dùng để lập kế hoạch tường lửa.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Cách hoạt động của static pod và mirror Pod; nền của Tác vụ B.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/" target="_blank" rel="noopener">
  <span class="lc-ico">↔️</span>
  <span class="lc-body"><span class="lc-title">Communication between Nodes and the Control Plane</span><span class="lc-sub">Hai chiều giao tiếp, kể cả đường apiserver gọi ngược kubelet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật; tìm mục "You Broke Reddit: The Pi-Day Outage" (Reddit 2023).</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Bài hậu kiểm của chính Datadog: bản cập nhật hệ thống làm mất route do Cilium quản lý.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bản đồ kiến trúc mà bài này mở nắp.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 10.3 — Log: journalctl</span><span class="lc-sub">Công cụ đọc log kubelet khi kubectl không dùng được.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "1.2 — kube-apiserver: authentication, authorization, admission, then etcd|||1.2 — kube-apiserver: xác thực, phân quyền, admission, rồi mới tới etcd",
      slug: "cka-1-2-apiserver",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở hộp kube-apiserver: sáu chặng của một request, mã 401/403/404/422 cho biết cửa nào đóng, cờ trong manifest static pod, watch và 410 Gone, đọc log klog — kèm mô phỏng chạy thật và lệnh cho máy ảo kubeadm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · kube-apiserver</span>
<h2>Every command goes through one door: kube-apiserver checks your badge, your permissions and the house rules — and only then writes to the etcd ledger</h2>
<p class="lead">Lesson 1.1 drew the map: the apiserver in the middle, every other component a spoke. This lesson opens the <strong>apiserver box</strong> itself: which <em>gates</em> a request passes and in what order, how the status code tells you which gate stopped it, which flags in the static pod manifest control each gate, why the scheduler, the kubelet and the controllers only <em>watch</em> the apiserver instead of polling it, and how to read the apiserver log when something breaks. By the end, when you see a 401, 403, 422 or "failed calling webhook" you can say at once <strong>which gate closed</strong>.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-2-apiserver/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-2-apiserver/</code>. The program text is in Vietnamese.</p></div>

<h3>1. One-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: kube-apiserver is the cluster's <strong>only door</strong>; before writing anything it runs the request through <strong>four checkpoints</strong> (authentication, authorization, admission plus schema validation, then store and notify); only it may write to etcd; and because it keeps no state of its own, several copies can run behind a load balancer. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a> showed that it runs as a static pod and listens on port 6443.</p></div>
<p>We keep the old picture: the control plane is the <strong>building's management office</strong> and the kube-apiserver is the <strong>single front desk</strong>. Lesson 0.2 said "there are four checkpoints" at the cluster-user level. This lesson asks like a <em>building manager</em>: who decides how the desk checks badges, where the rulebook lives, what trace a refusal leaves, and what residents still have if the desk is unstaffed. Four things we will do:</p>
<ul>
<li><strong>Follow one request</strong> — six stages, and which status code belongs to which stage;</li>
<li><strong>Read the important flags</strong> in <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> — one wrong character and the apiserver will not start;</li>
<li><strong>Watch</strong> — why every component talks only to the apiserver and never keeps asking "anything new?";</li>
<li><strong>Read the log</strong> — what one klog line says, and the first action for each kind of line.</li>
</ul>

<h3>2. One request, six stages</h3>
<p>Everything you do with the cluster — <code>kubectl apply</code>, an Argo CD sync, a kubelet reporting Pod status — is <strong>one HTTPS request</strong> to port 6443 (REST style, JSON or YAML body). The apiserver handles it like an assembly line:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Authentication</span><span class="lz-d">WHO are you? It reads a client certificate, a token, or treats you as anonymous. Fails → 401.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Authorization</span><span class="lz-d">WHAT may you do? It asks each mode in turn (Node, RBAC…). Nobody allows it → 403.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Admission — mutating</span><span class="lz-d">Plugins may CHANGE the object: add defaults, attach a ServiceAccount, run mutating webhooks.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Schema validation</span><span class="lz-d">Does the changed object still match the API schema? No → 422.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Admission — validating</span><span class="lz-d">Plugins may only APPROVE or REJECT: quota, validating webhooks, CEL policies.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">Write to etcd</span><span class="lz-d">Only after every gate does it write the ledger and answer 201/200. Watchers are notified.</span></div>
</div>
<p>Analogy: you arrive at the building to register a new room. <strong>Stage 1</strong> the front desk looks at your badge (a fake or expired badge: please leave). <strong>Stage 2</strong> it checks the list: may this badge book rooms? <strong>Stage 3</strong> it fills in the boxes you left blank, using the building's template. <strong>Stage 4</strong> it checks the form has every mandatory box. <strong>Stage 5</strong> it checks the house rules (utility quota, no pets…) — the only stage where <em>your own team writes the rejection rules</em> (quota, webhook, CEL). (A fully authorised caller can still be refused at stage 3 with 404 when the namespace does not exist, or at stage 4 with 422 when the schema is wrong — but those are Kubernetes's built-in rules, not rules you wrote.) <strong>Stage 6</strong> it writes the ledger. Two easy mistakes:</p>
<ul>
<li><strong>Admission runs for writes</strong> (create, update, delete — and a few special verbs such as <code>exec</code>). <code>kubectl get</code>/list/watch pass stages 1–2 and read directly; the docs state plainly that admission cannot block reads.</li>
<li><strong>Order matters</strong>: authorization runs <em>before</em> admission, so someone without permission gets 403 and never reaches a webhook. And mutating runs <em>before</em> validating so validators see the final object. The official documentation describes these two phases (mutating, then validating; a rejection from any plugin rejects the whole request immediately).</li>
</ul>
<p>The status code is the <strong>fastest clue</strong> to which gate closed — this table is worth memorising:</p>
<table><thead><tr><th>You see</th><th>Meaning</th><th>Which gate</th><th>First action</th></tr></thead><tbody>
<tr><td><code>401 Unauthorized</code> (kubectl: <em>You must be logged in to the server</em>)</td><td>the apiserver does not recognise you</td><td>Stage 1</td><td>Is the certificate/token in your kubeconfig expired, signed by the wrong CA, revoked?</td></tr>
<tr><td><code>403 Forbidden</code>: <em>User "x" cannot …</em></td><td>recognised, but not permitted</td><td>Stage 2</td><td>Missing Role/RoleBinding? Wrong namespace? (lessons 5.3, 5.4)</td></tr>
<tr><td><code>403 Forbidden</code>: <em>admission webhook … denied the request</em> or <em>exceeded quota</em></td><td>permitted, but breaks a house rule</td><td>Stage 5</td><td>Read the message: which webhook, which quota (lessons 8.1, 11.3). A webhook chooses its own code: many send 403, but one that sets no code shows up as 400, so trust the message, not the number</td></tr>
<tr><td><code>404</code>: <em>namespaces "x" not found</em></td><td>no such namespace (typo)</td><td>Stage 3 (the NamespaceLifecycle plugin)</td><td>Fix the name — but you only see this once you are authorized</td></tr>
<tr><td><code>422 Unprocessable</code>/<em>is invalid</em></td><td>manifest has the wrong shape</td><td>Stage 4</td><td>Read the exact field named (e.g. <code>spec.containers[0].image</code>)</td></tr>
<tr><td><code>500</code>: <em>failed calling webhook</em></td><td>a webhook did not answer and is configured fail-closed</td><td>Stage 5</td><td>Is the webhook Pod alive? (section 10)</td></tr>
<tr><td><code>connection refused</code> / timeout</td><td>you never reached the apiserver</td><td>before stage 1</td><td>Section 8: crictl and journalctl, not kubectl</td></tr>
</tbody></table>
<p>Under heavy traffic the apiserver also protects itself (the docs call it <em>API Priority and Fairness</em>) and may answer <code>429 Too Many Requests</code>; we mention it only so you do not confuse a 429 with a permissions error.</p>
<h4>For people who know Express: the same assembly line</h4>
<p>If you write Node.js backends, this line feels familiar. The cuongthai.com backend is a chain of middleware; the apiserver is the middleware chain of the whole cluster:</p>
<table><thead><tr><th>Express/Prisma (cuongthai.com)</th><th>kube-apiserver</th><th>What differs</th></tr></thead><tbody>
<tr><td>middleware that reads a JWT and sets <code>req.user</code></td><td>stage 1: authentication (client certificates, ServiceAccount tokens…)</td><td>identity is the CN/O in a certificate; the cluster has no user table</td></tr>
<tr><td>a guard/RolesGuard that allows or denies</td><td>stage 2: authorization (RBAC)</td><td>RBAC has only "allow" rules; the default is deny</td></tr>
<tr><td>middleware adding defaults (e.g. <code>req.body.role ??= "user"</code>)</td><td>stage 3: mutating admission</td><td>built-in plugins plus your webhooks; applies to every client and cannot be bypassed</td></tr>
<tr><td>schema check with a validation library</td><td>stage 4: API schema validation</td><td>the schema lives in the apiserver itself</td></tr>
<tr><td>a business rule such as "no overlapping bookings"</td><td>stage 5: validating admission</td><td>runs only on writes</td></tr>
<tr><td><code>prisma.create()</code> into PostgreSQL</td><td>stage 6: write to etcd</td><td>only the apiserver may talk to etcd</td></tr>
</tbody></table>

<h3>3. Stage 1 — Authentication: how the apiserver recognises you</h3>
<p>The apiserver enables <strong>several authenticators at once</strong> and tries them in turn; the first that recognises you wins. The three you meet most:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Client certificate (x509)</span><span class="v">A person or component presents a certificate signed by the cluster CA (flag <code>--client-ca-file</code>). The <strong>CN</strong> (Common Name) becomes the user name and each <strong>O</strong> (Organization) becomes a group. This is how kubelets, the scheduler and the kubeadm-generated <code>admin.conf</code> log in.</span></div>
  <div class="kv"><span class="k">Bearer token</span><span class="v">A string in the <code>Authorization: Bearer …</code> header. Pods use ServiceAccount tokens; the user name looks like <code>system:serviceaccount:&lt;namespace&gt;:&lt;name&gt;</code>.</span></div>
  <div class="kv"><span class="k">Anonymous</span><span class="v">When enabled, a request that no authenticator <em>rejects</em> is treated as <code>system:anonymous</code> in group <code>system:unauthenticated</code>. Note: presenting something WRONG (a bad token, an unknown certificate) gives 401; presenting NOTHING is what becomes anonymous.</span></div>
</div>
<p>Every successfully authenticated user also gets the group <code>system:authenticated</code>. One anonymous exception worth knowing: a default kubeadm cluster lets the group <code>system:unauthenticated</code> read four paths — <code>/healthz</code>, <code>/livez</code>, <code>/readyz</code>, <code>/version</code> — through the ClusterRole <code>system:public-info-viewer</code>, so <code>curl -k https://&lt;ip&gt;:6443/livez</code> returns <code>ok</code> with no certificate at all; every other path still gives 403. Granting this group any extra permission opens the door to the whole Internet if port 6443 is exposed: a hole of the same kind as <code>AlwaysAllow</code> in section 10. Expiry is just another kind of "wrong badge": client certificates generated by kubeadm live for <strong>one year</strong> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> covers checking and renewing them); once your client certificate expires, the apiserver answers 401 at stage 1 and no RBAC rule can rescue you. Conversely, if the <em>apiserver's own serving certificate</em> expires, kubectl complains about x509 during the TLS handshake — two directions, two symptoms (a qualitative description; exact messages vary with your kubectl version).</p>

<h3>4. Stage 2 — Authorization: the Node,RBAC modes</h3>
<p>Once the apiserver knows who you are, it asks <em>"may this person do this verb on this resource in this namespace?"</em>. The <code>--authorization-mode</code> flag lists the authorizers in order; a kubeadm cluster sets <code>Node,RBAC</code>. Just <strong>one</strong> authorizer saying "allow" is enough; if none does, 403:</p>
<ul>
<li><strong>Node</strong> — an authorizer made for kubelets: it gives each kubelet exactly what its node needs (read the Secrets used by Pods on that node, update its own Node status…).</li>
<li><strong>RBAC</strong> — rules you write with Role/ClusterRole plus RoleBinding/ClusterRoleBinding. RBAC has <em>only allow rules</em>; there is no "deny" rule; the default is deny.</li>
</ul>
<p>RBAC basics (writing a Role, granting a ServiceAccount) are covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Kubernetes 8.1</a> (that course is still being written); the admin side — aggregated ClusterRoles, ServiceAccount tokens, break-glass access — is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>. For now remember: <strong>RBAC does not look at the object's contents</strong>. "May create Pods" means any Pod — to block "Pods that use an :latest image" you need stage 5.</p>
<div class="callout danger"><p><strong>The <code>AlwaysAllow</code> mode</strong> is a real value of <code>--authorization-mode</code> — it lets every authenticated request through. Fine for a local experiment; on a real cluster it makes anyone holding any token an administrator. The checker in section 9 warns about exactly this.</p></div>

<h3>5. Stages 3–5 — Admission: change it, then check the house rules</h3>
<p>An <strong>admission controller</strong> is code that runs <em>after</em> you are permitted but <em>before</em> the object is stored. There are two kinds of work: <strong>mutating</strong> (change the object) runs first, <strong>validating</strong> (only approve or reject) runs after; many plugins do both. Some built-in plugins — the full list is on the admission-controllers page:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">NamespaceLifecycle</span><span class="v">Refuses to create objects in a namespace that does not exist (a typo gives 404) or is being deleted.</span></div>
  <div class="kv"><span class="k">ServiceAccount</span><span class="v">Attaches the default ServiceAccount to a Pod if you did not specify one.</span></div>
  <div class="kv"><span class="k">LimitRanger</span><span class="v">Fills in default requests/limits from the namespace LimitRange (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>).</span></div>
  <div class="kv"><span class="k">ResourceQuota</span><span class="v">Rejects the request if it exceeds the namespace quota (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>).</span></div>
  <div class="kv"><span class="k">NodeRestriction</span><span class="v">Lets each kubelet modify only its own Node and the Pods of that node (kubeadm turns it on with <code>--enable-admission-plugins=NodeRestriction</code>).</span></div>
  <div class="kv"><span class="k">MutatingAdmissionWebhook / ValidatingAdmissionWebhook</span><span class="v">The bridge that makes the apiserver CALL OUT to an HTTPS service of yours (a webhook) asking "may this pass?".</span></div>
</div>
<p>Tell two flags apart: <code>--enable-admission-plugins</code> <strong>adds</strong> plugins beyond the default group; <code>--disable-admission-plugins</code> removes default ones. Do not assume the flag's list is the <em>complete</em> list — kubeadm only adds <code>NodeRestriction</code>, while LimitRanger, ResourceQuota, ServiceAccount… still run because they belong to the enabled-by-default group (check the default list for your exact version on the docs page).</p>
<h4>Webhooks: the apiserver calls out — and that is the weak spot</h4>
<p>A <code>ValidatingWebhookConfiguration</code> tells the apiserver: "for this operation, POST an <em>AdmissionReview</em> to that service and obey the answer". The lesson's sample file (<code>webhook.yaml</code> — the same file the simulation in section 9 reads):</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: policy-labflow
webhooks:
  - name: no-latest.policy.labflow.dev
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service:
        namespace: policy
        name: policy-webhook
        path: /validate-pods
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["pods"]
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy"]</code></pre>
<p>Three fields decide whether you sleep well: <code>failurePolicy</code> (when the webhook <em>does not answer</em>: <code>Fail</code> = reject the request — "fail-closed", and this is the <strong>default</strong> per the docs; <code>Ignore</code> = let it through — "fail-open"), <code>timeoutSeconds</code> (how long to wait), and <code>namespaceSelector</code> (exclude the namespaces the webhook itself runs in, like <code>kube-system</code> and <code>policy</code> above). Why exclude them? Because <strong>the webhook is also a Pod</strong>: if it dies, recreating its Pod needs... to pass the webhook — the apiserver refuses because "the webhook is not answering" — and you lock yourself out in a loop. This is a genuine design hazard that the documentation warns about; section 10 shows it.</p>
<p>Besides webhooks, current releases have <strong>ValidatingAdmissionPolicy</strong>: policies written as CEL expressions that run <em>inside the apiserver</em>, with no call-out, so there is no "dead webhook" failure point — covered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</p>

<h3>6. The important flags in the static pod manifest</h3>
<p>Lesson 1.1 taught that the apiserver is a static pod whose YAML sits in the kubelet's manifest directory. Below is a <strong>trimmed</strong> version written by me following the familiar kubeadm layout (the real kubeadm manifest has a few more flags, labels and annotations; this is not real kubeadm output). It lives at <code>chay/cka-1-2-apiserver/manifest-tot.yaml</code>:</p>
<pre><code class="language-yaml"># Bản RÚT GỌN theo cấu trúc kubeadm hay sinh (không phải output thật của kubeadm).
apiVersion: v1
kind: Pod
metadata:
  name: kube-apiserver
  namespace: kube-system
  labels:
    component: kube-apiserver
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-apiserver
      image: registry.k8s.io/kube-apiserver:v1.37.0
      command:
        - kube-apiserver
        - --advertise-address=192.168.64.10
        - --secure-port=6443
        - --authorization-mode=Node,RBAC
        - --enable-admission-plugins=NodeRestriction
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key
        - --kubelet-client-certificate=/etc/kubernetes/pki/apiserver-kubelet-client.crt
        - --kubelet-client-key=/etc/kubernetes/pki/apiserver-kubelet-client.key
        - --service-account-issuer=https://kubernetes.default.svc.cluster.local
        - --service-account-key-file=/etc/kubernetes/pki/sa.pub
        - --service-account-signing-key-file=/etc/kubernetes/pki/sa.key
        - --service-cluster-ip-range=10.96.0.0/12
        - --requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt
        - --proxy-client-cert-file=/etc/kubernetes/pki/front-proxy-client.crt
        - --proxy-client-key-file=/etc/kubernetes/pki/front-proxy-client.key
      startupProbe:
        httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
      livenessProbe:
        httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
      readinessProbe:
        httpGet: { host: 192.168.64.10, path: /readyz, port: 6443, scheme: HTTPS }
      volumeMounts:
        - { name: k8s-certs, mountPath: /etc/kubernetes/pki, readOnly: true }
        - { name: ca-certs, mountPath: /etc/ssl/certs, readOnly: true }
  volumes:
    - name: k8s-certs
      hostPath: { path: /etc/kubernetes/pki, type: DirectoryOrCreate }
    - name: ca-certs
      hostPath: { path: /etc/ssl/certs, type: DirectoryOrCreate }</code></pre>
<p>The twenty flags in the trimmed manifest fall into eight groups; the first seven are below, the eighth right after, and a ninth group (security/audit) comes in the last paragraph because it is <em>not</em> in the trimmed manifest. A wrong group jams a gate:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Identity & port</span><span class="lz-v"><code>--advertise-address</code>, <code>--secure-port=6443</code>: the address other components use to find the apiserver; change the port but forget the probe and the apiserver is killed in a loop.</span></div>
  <div class="lz-layer"><span class="lz-k">Authentication (stage 1)</span><span class="lz-v"><code>--client-ca-file</code>: the CA trusted to verify client certificates. Wrong file → every client certificate gets 401.</span></div>
  <div class="lz-layer"><span class="lz-k">TLS serving certificate</span><span class="lz-v"><code>--tls-cert-file</code>, <code>--tls-private-key-file</code>: the pair the apiserver uses to introduce itself to kubectl.</span></div>
  <div class="lz-layer"><span class="lz-k">Authorization & admission (stages 2–5)</span><span class="lz-v"><code>--authorization-mode=Node,RBAC</code>, <code>--enable-admission-plugins=NodeRestriction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Link to etcd (stage 6)</span><span class="lz-v"><code>--etcd-servers</code> (https; kubeadm sets <code>https://127.0.0.1:2379</code> when etcd is on the same machine), <code>--etcd-cafile/certfile/keyfile</code>: the apiserver authenticates to etcd with its own client certificate.</span></div>
  <div class="lz-layer"><span class="lz-k">Link to the kubelet (for logs/exec)</span><span class="lz-v"><code>--kubelet-client-certificate/key</code>: the certificate the apiserver uses when it CALLS BACK into the kubelet on port 10250 (lesson 1.1, section 3).</span></div>
  <div class="lz-layer"><span class="lz-k">ServiceAccount & Service range</span><span class="lz-v"><code>--service-account-issuer/key-file/signing-key-file</code>: sign and verify ServiceAccount tokens; <code>--service-cluster-ip-range</code>: the ClusterIP range, which <strong>must not overlap</strong> the Pod range or the node network.</span></div>
</div>
<p>The eighth group (<code>--requestheader-client-ca-file</code>, <code>--proxy-client-*</code>) serves <em>API aggregation</em> — letting the apiserver forward requests to extension APIs such as metrics-server; you only need to know it exists (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> draws the certificate tree). The real flag list runs to hundreds; the full list is on the kube-apiserver reference page — do not memorise it, learn the <em>groups</em>.</p>
<p><strong>The ninth group — security and auditing</strong> (the flags people edit most on real clusters): <code>--anonymous-auth</code> (turns the anonymous mode of section 3 on or off), <code>--audit-policy-file</code> together with <code>--audit-log-path</code> (record who did what, at what level) and <code>--encryption-provider-config</code> (encrypt Secrets when they are stored in etcd). These three usually pull extra <em>volumes</em> into the manifest (the policy file, the log directory), so editing the flag and forgetting the volume means the apiserver will not start. Study them properly in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</p>
<h4>Editing flags safely</h4>
<p>Editing this file edits the apiserver: the kubelet notices the change and <strong>recreates the container</strong>; meanwhile kubectl is briefly unusable. Safe routine: (1) <code>cp</code> the original OUT of the manifests directory (e.g. into <code>/root/</code>); (2) make exactly one change; (3) wait for the kubelet to recreate it and check <code>kubectl get nodes</code>; (4) on failure, copy the original back.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving the backup inside the manifests directory.</strong> The static pod documentation warns: the kubelet processes <em>every file not starting with a dot</em> in that directory, with no filtering by extension — so <code>cp kube-apiserver.yaml kube-apiserver.yaml.backup</code> makes the kubelet read both files and try to create two Pods. Two files defining the same Pod conflict. Keep backups in a different directory.</p></div>
<p>The five errors planted in <code>manifest-hong.yaml</code> (<code>--authorisation-mode</code> instead of <code>--authorization-mode</code>; <code>ca.cert</code> instead of <code>ca.crt</code>; a private key pointing at <code>/opt/pki</code>, which is in no volume; <code>--etcd-servers</code> over http; a probe on port 6444 while the serving port is 6443) will be caught one by one by the checker in section 9 — each is a "one typo takes down the control plane" mistake.</p>

<h3>7. Watch: why every component talks only to the apiserver</h3>
<p>The scheduler needs to know when a new Pod has no node. The kubelet needs to know which Pods its node was given. A controller needs to know a Deployment just changed. How do they find out <em>without</em> asking "anything new?" every second? The answer is <strong>watch</strong>: instead of polling, a component opens <strong>one long-lived HTTP connection</strong> to the apiserver and the apiserver <em>pushes</em> each change, one JSON line per change, like <code>{"type":"ADDED","object":{…}}</code> (types <code>ADDED</code>, <code>MODIFIED</code>, <code>DELETED</code>). Analogy: instead of asking the front desk every minute "any mail?", you let the desk phone you when mail arrives.</p>
<p>How a component uses it (people call this an <strong>informer</strong>): <strong>LIST</strong> once to get a first snapshot plus a <code>resourceVersion</code> (the ledger's version number at that moment), then <strong>WATCH from that number</strong> to receive every later change, keeping a copy in memory. Two details worth remembering, both on the API concepts page:</p>
<ul>
<li><strong>Filtering at the apiserver</strong> (<code>fieldSelector</code>): the kubelet of node worker1 only asks for events of Pods with <code>spec.nodeName=worker1</code>; the scheduler asks for Pods that have not finished (<code>status.phase!=Succeeded,status.phase!=Failed</code>) — including Pods already placed, because it must know how much of each node is used — and queues the ones without a node. Everyone receives only the slice they need.</li>
<li><strong>410 Gone — history is finite.</strong> If you reconnect with a <code>resourceVersion</code> that is too old, the history has been compacted, the apiserver answers 410 and the client must <strong>drop its copy, LIST again, then WATCH again</strong>. The docs say that clusters using etcd 3 keep the changes of roughly the <strong>last 5 minutes</strong> by default.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl apply → POST Pod → the apiserver writes to etcd</div><div class="lz-nsub">The ONLY step a human performs. The apiserver updates the ledger, raises the resourceVersion and emits an ADDED event to everyone watching Pods.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler (watching Pods with no node) receives ADDED</div><div class="lz-nsub">It picks a node, then sends a "binding" back to the apiserver — the scheduler only writes a node name, it never touches containers (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">the kubelet of the chosen node (watching its own node's Pods) receives ADDED</div><div class="lz-nsub">The kubelet asks the container runtime to start the containers, then reports Pod status to the apiserver (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">the apiserver emits MODIFIED to every watcher of that Pod</div><div class="lz-nsub">kubectl get -w, the controller manager, monitoring tools: all see the Pod become Running without anybody calling anybody.</div></div></div>
</div>
<p>Why is "everything through the apiserver" a good design? <strong>(1)</strong> One place to check permissions and write the audit log — no side door to quietly change state. <strong>(2)</strong> One place touches etcd — etcd does not have to carry every component's connection (the apiserver also keeps a watch cache so many watchers do not become many etcd reads). <strong>(3)</strong> Each component is replaceable: a scheduler you write yourself only has to speak the same watch protocol. <strong>(4)</strong> Failure tolerance: if the scheduler dies, running Pods keep running; new Pods wait in Pending until it returns and LISTs + WATCHes again. Just like the services of cuongthai.com do not read each other's database but call each other through an API.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> in kubectl, <code>-w</code> is watch; adding <code>-v=6</code> prints each request kubectl sends, including a GET containing <code>watch=true</code>. Create a Pod in another window and new status lines appear without you pressing anything. <strong>Done when:</strong> you see a Pod go Pending → ContainerCreating → Running in the <code>-w</code> window without rerunning the command.</p></div>

<h3>8. Reading the apiserver log</h3>
<p>There are three ways to read it, depending on whether the apiserver is alive:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Way 1</span><span class="lz-t">kubectl still works</span><span class="lz-d"><code>kubectl -n kube-system logs kube-apiserver-&lt;node name&gt;</code> — the mirror Pod name is the Pod name plus the node name (lesson 1.1).</span></div>
  <div class="lz-step"><span class="lz-k">Way 2</span><span class="lz-t">kubectl is dead, node reachable by SSH</span><span class="lz-d"><code>sudo crictl ps -a --name kube-apiserver</code> then <code>sudo crictl logs &lt;id&gt;</code>; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> teaches crictl.</span></div>
  <div class="lz-step"><span class="lz-k">Way 3</span><span class="lz-t">the container cannot even be created</span><span class="lz-d"><code>sudo journalctl -u kubelet</code> — the kubelet records why it cannot run the static pod (YAML error, missing file…). Linux lesson 10.3 teaches journalctl.</span></div>
</div>
<p>The apiserver logs in <strong>klog</strong> format. Reading one line (this line comes from the sample log file in section 9):</p>
<pre><code class="language-text">E1209 03:12:44.511203       1 authentication.go:73] "Unable to authenticate the request" err="[x509: certificate has expired …]"</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">E</span><span class="v">Level: I (info), W (warning), E (error), F (fatal).</span></div>
  <div class="kv"><span class="k">1209</span><span class="v">Month + day written together (12/09: the 9th of December).</span></div>
  <div class="kv"><span class="k">03:12:44.511203</span><span class="v">Hours:minutes:seconds.microseconds in the machine's time zone.</span></div>
  <div class="kv"><span class="k">1</span><span class="v">The thread/process id that wrote the line.</span></div>
  <div class="kv"><span class="k">authentication.go:73</span><span class="v">The file:line in the Kubernetes source where the line is written — use it to look up the code when needed.</span></div>
  <div class="kv"><span class="k">"Unable to authenticate…" err=…</span><span class="v">The message; the err part usually holds the real reason (here: an expired certificate).</span></div>
</div>
<p>Fast reading: <strong>filter by levels E and W first</strong>, then group by message. Verbosity is set with the <code>--v=N</code> flag (higher is noisier — raise it only temporarily while diagnosing, because changing the flag restarts the apiserver). From the client side, <code>kubectl … -v=6</code> shows each request URL, <code>-v=8</code> shows contents, <code>-v=9</code> does not truncate contents (kubectl quick reference).</p>
<p>The apiserver also reports its own health at <code>/livez</code> (is it alive?) and <code>/readyz</code> (is it ready for work?); add <code>?verbose</code> to see each check (<code>kubectl get --raw='/readyz?verbose'</code>) — the same path the kubelet probes in the manifest above. The <em>audit log</em> — who did what, and at which gate — is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</p>
<p><strong>A common client-side error: the serving certificate has the wrong SAN.</strong> Symptom: <code>x509: certificate is valid for 10.96.0.1, not 192.168.56.10</code> (or <em>not cp1.lab</em>) — the apiserver is up, but its certificate does not list the address/name you are calling. It usually happens when <code>--advertise-address</code> or the machine's IP changed after the certificate was issued. Check with:</p>
<pre><code class="language-bash">sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></pre>
<p>The <em>Subject Alternative Name</em> (SAN) list must contain the exact IP/name in your kubeconfig. If it does not, the certificate has to be reissued — see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (renewing/reissuing) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> (the certificate tree). Do not confuse it with 401: here TLS fails during the handshake, before the request reaches stage 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Searching the apiserver log for "why did I get 403".</strong> The ordinary log does not record every failed authorization; the 403 message is right there in the response kubectl prints, and the complete "who did what, allowed or denied" history belongs to the audit log (lesson 5.5). The default-level log mostly records infrastructure trouble of the apiserver itself: cannot reach etcd, a webhook not answering, certificate errors.</p></div>

<h3>9. Step-by-step run</h3>
<p>Part A runs <strong>for real on the authoring machine</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0, kubectl client v1.34.1 — yours will differ; learners use Node 22+). Note: the authoring machine has <strong>no Kubernetes cluster</strong>, so these programs are <em>simulations</em> or <em>static checks</em>, and the first line of each output says so — they keep the rules from the kubernetes.io docs and <strong>skip</strong> real TLS, real etcd and most plugins. Part B is a set of commands for <strong>your kubeadm VMs</strong> (built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</p>
<h4>A1. Build the "characters" with openssl and the kubectl client</h4>
<p>The script <code>00-sinh.mjs</code> uses <code>openssl</code> to create a CA, then signs client certificates for <code>cuong</code> (group <code>labflow-dev</code>), <code>ops-lead</code> (group <code>labflow-ops</code>), a <code>mallory</code> certificate signed by a <em>foreign CA</em> (with the SAME CN/O as cuong — an impostor), and an expired certificate for cuong (expired 02/2024); then it uses <code>kubectl create … --dry-run=client -o yaml</code> to generate a RoleBinding, a ClusterRoleBinding and a ResourceQuota:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/00-sinh.mjs</code></pre>
<div class="out">THẬT: openssl + kubectl client; thư mục tạm tmp/pki-1-2 (không phải PKI của cụm thật)
cuong          subject=O=labflow-dev,CN=cuong   notAfter=Dec  9 14:58:50 2027 GMT
ops-lead       subject=O=labflow-ops,CN=ops-lead   notAfter=Dec  9 14:58:50 2027 GMT
mallory        subject=O=labflow-dev,CN=cuong   notAfter=Dec  9 14:58:50 2027 GMT
cuong-het-han  subject=O=labflow-dev,CN=cuong   notAfter=Feb  1 00:00:00 2024 GMT</div>
<p>Everything lives in <code>tmp/pki-1-2</code> (not the PKI of a real cluster). The three generated YAML files (rolebinding, clusterrolebinding, quota) sit beside the lesson; <code>role.yaml</code> is hand-written because <code>kubectl create role</code> must ask a cluster about resources (the authoring machine has no cluster). The Role lets group <code>labflow-dev</code> do <code>get, list, watch, create</code> on <code>pods</code> in namespace <code>labflow</code> — no <code>delete</code>:</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: labflow-dev-pods
  namespace: labflow
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch", "create"]</code></pre>
<h4>Before A2: four objects that fill the output</h4>
<p>The A2 output mentions <code>Role</code>, <code>RoleBinding</code>, <code>ClusterRoleBinding</code>, <code>LimitRange</code> and <code>ResourceQuota</code>. You do not need them in depth yet (RBAC is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>; quota/LimitRange are lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>) — only these four ideas:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Role / ClusterRole</span><span class="v">A list of <em>verbs</em> (get, list, create, delete…) allowed on <em>resource types</em> (pods, secrets…). A Role works in one namespace; a ClusterRole cluster-wide. On its own it grants nobody anything.</span></div>
  <div class="kv"><span class="k">RoleBinding / ClusterRoleBinding</span><span class="v">"Attaches" a Role to a person or a <em>group</em> (for example the group <code>labflow-dev</code>). A Role without a Binding is unusable.</span></div>
  <div class="kv"><span class="k">LimitRange</span><span class="v">The <em>default</em> (and bounds) for container requests/limits in a namespace — a Pod that declares nothing gets them filled in (this is stage 3).</span></div>
  <div class="kv"><span class="k">ResourceQuota</span><span class="v">A <em>total ceiling</em> for the whole namespace (total CPU, number of Pods…) — exceed it and the request is rejected (this is stage 5).</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Permission</span><span class="lz-t">Role + Binding</span><span class="lz-d">The Role lists verbs on resources; the RoleBinding attaches it to a person/group → decides stage 2 (403 if missing).</span></div>
  <div class="lz-step"><span class="lz-k">Defaults</span><span class="lz-t">LimitRange</span><span class="lz-d">Fills in blank requests/limits → stage 3 (mutating).</span></div>
  <div class="lz-step"><span class="lz-k">Ceiling</span><span class="lz-t">ResourceQuota</span><span class="lz-d">Adds up the whole namespace and rejects on overflow → stage 5 (validating).</span></div>
</div>
<h4>A2. Send 13 requests through six stages</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/02-duong-di.mjs</code></pre>
<p>The program reads <code>manifest-tot.yaml</code> for the authorization mode, reads the RBAC/LimitRange/quota/webhook files, and <strong>calls the real <code>openssl verify</code></strong> for every certificate. First the group "stopped at stage 1–2" (requests 1–6):</p>
<div class="out">Yêu cầu 1: cuong (nhóm labflow-dev) — LIST pods (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3-6 admission] BỎ QUA — admission chỉ chạy với ghi (create/update/delete), không chạy với đọc
  → 200 đọc 0 Pod ở labflow

Yêu cầu 2: cuong (nhóm labflow-dev) — DELETE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho cuong delete pods ở labflow
  → 403 Forbidden: User "cuong" cannot delete resource "pods" in namespace "labflow"

Yêu cầu 3: không xuất trình gì — LIST pods (ns labflow)
  [1 xác thực] OK — user=system:anonymous nhóm=system:unauthenticated (ẩn danh (--anonymous-auth không tắt))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho system:anonymous list pods ở labflow
  → 403 Forbidden: User "system:anonymous" cannot list resource "pods" in namespace "labflow"

Yêu cầu 4: chứng chỉ do CA lạ ký — LIST pods (ns labflow)
  [1 xác thực] TỪ CHỐI — x509: unable to get local issuer certificate
  → 401 Unauthorized (dừng ở bước 1; phân quyền chưa được gọi)

Yêu cầu 5: chứng chỉ của cuong nhưng đã hết hạn — LIST pods (ns labflow)
  [1 xác thực] TỪ CHỐI — x509: certificate has expired
  → 401 Unauthorized (dừng ở bước 1; phân quyền chưa được gọi)

Yêu cầu 6: token của ci-bot — CREATE pods/ci-job (ns labflow)
  [1 xác thực] OK — user=system:serviceaccount:labflow:ci-bot nhóm=system:serviceaccounts,system:serviceaccounts:labflow,system:authenticated (bearer token)
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho system:serviceaccount:labflow:ci-bot create pods ở labflow
  → 403 Forbidden: User "system:serviceaccount:labflow:ci-bot" cannot create resource "pods" in namespace "labflow"</div>
<p>Read four things carefully: <strong>(a)</strong> requests 2 and 3 are both <code>403</code> for different reasons — cuong is fully authenticated but RBAC has no <code>delete</code>; <code>system:anonymous</code> gets through gate 1 (anonymous is on by default) and is stopped by RBAC. <strong>(b)</strong> requests 4 and 5 are <code>401</code> with "authorization was not even called" — a forged certificate (foreign CA) with the SAME name cuong is useless, because identity comes from the CA's signature, not from the name. <strong>(c)</strong> an expired certificate is stopped at stage 1 even though cuong has every RBAC permission. <strong>(d)</strong> request 6: the ServiceAccount token is valid so it passes stage 1, but a fresh ServiceAccount has almost no permissions — 403 at stage 2. Now the group that reaches admission:</p>
<div class="out">Yêu cầu 7: cuong — CREATE pods/web-1 (ns labflw)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho cuong create pods ở labflw
  → 403 Forbidden: User "cuong" cannot create resource "pods" in namespace "labflw"

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] OK — pods 1/2, requests.cpu 100m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41721 (số của mô phỏng)
  → 201 Created pod/web-1

Yêu cầu 9: cuong — CREATE pods/web-2 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → TỪ CHỐI: ảnh "nginx:latest" dùng tag latest/không tag
  → 403 Forbidden: admission webhook "no-latest.policy.labflow.dev" denied the request

Yêu cầu 10: cuong — CREATE pods/web-3 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] OK — pods 2/2, requests.cpu 200m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41722 (số của mô phỏng)
  → 201 Created pod/web-3

Yêu cầu 11: cuong — CREATE pods/web-4 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] TỪ CHỐI — pods: đã dùng 2, yêu cầu thêm 1, giới hạn 2
  → 403 Forbidden: exceeded quota: labflow-quota, requested: pods=1, used: pods=2, limited: pods=2

Yêu cầu 12: cuong — CREATE pods/web-5 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] TỪ CHỐI — spec.containers[0].image: Required value
  → 422 Pod "web-5" is invalid: spec.containers[0].image: Required value

Yêu cầu 13: ops-lead (nhóm labflow-ops = cluster-admin) — CREATE pods/web-9 (ns labflw)
  [1 xác thực] OK — user=ops-lead nhóm=labflow-ops,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: ClusterRoleBinding labflow-ops-admin → cluster-admin
  [3 admission] NamespaceLifecycle: namespace "labflw" không tồn tại
  → 404 namespaces "labflw" not found</div>
<p>The "aha" point: requests 7 and 13 both mistype the namespace (<code>labflw</code>) but the results <em>differ</em>. cuong gets <code>403</code> because he has no permission in <code>labflw</code> — authorization runs before NamespaceLifecycle. ops-lead (cluster-admin) clears stage 2 and gets <code>404 not found</code>. Practical consequence: <strong>a 404 is only shown to people who are already authorized</strong>, and if you are an admin who forgot to switch namespace, suspect a typo. Requests 8 and 10 show LimitRanger filling in <code>requests.cpu=100m</code>, which lets the Pod pass a <code>requests.cpu</code> quota — if a namespace has a CPU quota but no LimitRange, a Pod with no request is rejected. Request 9 is refused by the webhook at stage 5, request 11 is blocked by the quota (2/2 Pods already used), and request 12 stops at stage 4 before reaching the webhook/quota — the order matches the table in section 2. (In the simulation I put the quota last so a request rejected earlier is not counted against the quota; the error messages were composed by the simulation in the common shape, and the exact words of a real apiserver may differ.)</p>
<h4>A3. A dead webhook: Fail versus Ignore</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/03-webhook-chet.mjs</code></pre>
<div class="out">$ node chay/cka-1-2-apiserver/02-duong-di.mjs webhook.yaml chet 8
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
đọc từ manifest-tot.yaml: --authorization-mode=Node,RBAC ; ẩn danh BẬT (mặc định) ; webhook=webhook.yaml failurePolicy=Fail ; webhook ĐÃ CHẾT

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev KHÔNG TRẢ LỜI, failurePolicy=Fail → từ chối
  → 500 Internal Server Error: failed calling webhook "no-latest.policy.labflow.dev": connection refused

$ node chay/cka-1-2-apiserver/02-duong-di.mjs webhook-ignore.yaml chet 8
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
đọc từ manifest-tot.yaml: --authorization-mode=Node,RBAC ; ẩn danh BẬT (mặc định) ; webhook=webhook-ignore.yaml failurePolicy=Ignore ; webhook ĐÃ CHẾT

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev KHÔNG TRẢ LỜI, failurePolicy=Ignore → bỏ qua, cho qua
  [5 quota (cuối)] OK — pods 1/2, requests.cpu 100m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41721 (số của mô phỏng)
  → 201 Created pod/web-1
</div>
<p>The same valid request (web-1, <code>nginx:1.27</code>); only <code>failurePolicy</code> differs. <code>Fail</code> turns the outage of ONE side service into "the whole namespace cannot create Pods"; <code>Ignore</code> keeps the cluster alive but <em>the policy is not enforced</em> while the webhook is dead. There is no free option: it is a risk decision for your team. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> goes deeper.</p>
<h4>A4. Watch against a real HTTP server</h4>
<p>Port 21000, a "toy apiserver" built on <code>node:http</code> (it imitates only the watch format and rules; it skips authentication, etcd and the watch cache). Four watch connections are open; a single POST creates the Pod; the components react by themselves through HTTP calls:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/05-watch.mjs</code></pre>
<div class="out">SERVER THẬT trên 127.0.0.1:21000 nhưng chỉ là apiserver ĐỒ CHƠI (bắt chước định dạng watch), không phải kube-apiserver

Bước 1: 4 kết nối watch đang mở (scheduler, kubelet worker1, kubelet worker2, kubectl get -w)
Bước 2: "kubectl" gửi POST tạo Pod web-1 — việc duy nhất do người làm; mọi thứ sau đó do các thành phần tự phản ứng

Mỗi thành phần đã nhận gì (theo thứ tự nhận):
  scheduler (spec.nodeName=): 2 sự kiện
      ADDED web-1 rv=101 node="" phase=Pending
      DELETED web-1 rv=102 node=worker1 phase=Pending
  kubelet worker1 (spec.nodeName=worker1): 2 sự kiện
      ADDED web-1 rv=102 node=worker1 phase=Pending
      MODIFIED web-1 rv=103 node=worker1 phase=Running
  kubelet worker2 (spec.nodeName=worker2): 0 sự kiện
  kubectl get -w (mọi Pod): 3 sự kiện
      ADDED web-1 rv=101 node="" phase=Pending
      MODIFIED web-1 rv=102 node=worker1 phase=Pending
      MODIFIED web-1 rv=103 node=worker1 phase=Running

Số lệnh HTTP: 4 mở watch, 3 ghi (POST/PATCH), 0 đọc danh sách — không thành phần nào hỏi lại "có gì mới không?"

Bước 3: mất kết nối rồi nối lại với resourceVersion cũ (kubectl get -w ngắt ở rv=103)
  (đồ chơi) "etcd" nén lịch sử: chỉ còn giữ các thay đổi sau rv=110; rv hiện tại = 112
  watch với resourceVersion=103 → ERROR 410 Expired: lịch sử đã bị nén, phải LIST lại
  LIST lại: 4 Pod, resourceVersion=112 → watch tiếp từ đó
  sự kiện đầu tiên sau khi nối lại: ADDED web-5 rv=113 node="" phase=Pending</div>
<p>Look at the "what each component received" table: the scheduler receives <code>ADDED</code> (a Pod with no node) and then <code>DELETED</code> — the Pod left the <code>spec.nodeName=</code> filter, so for <em>that watcher</em> it "disappears" (this is how fieldSelector behaves; the Pod still exists). The toy filters its scheduler by <code>spec.nodeName=</code> to show this effect; the real kube-scheduler also watches Pods that already have a node. The kubelet of worker1 receives <code>ADDED</code> exactly when the Pod is assigned to it and <code>MODIFIED</code> when it reports Running; the kubelet of worker2 receives nothing. Three writes, four watch connections, not one list read. Finally the <code>410</code>: reconnect with an old version number and you are told "you must LIST again". (The numbers 103, 110, 112… are only the toy program's counter, not real etcd numbers; running it again gives the same sequence because the program fixes the order of steps.)</p>
<h4>A5. Check the apiserver manifest</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/04-manifest-kiem.mjs</code></pre>
<div class="out">ĐỐI CHIẾU TĨNH (không phải kube-apiserver thật) — đọc YAML rồi kiểm 6 loại lỗi; danh sách cờ chỉ gồm cờ bài này dạy

manifest-tot.yaml: 20 cờ → không thấy vấn đề nào trong 6 loại lỗi đã kiểm

manifest-hong.yaml: 20 cờ → 5 vấn đề
  ✗ 1. cờ --authorisation-mode không có trong danh sách; giống --authorization-mode (khoảng cách 1) → nghi gõ sai (apiserver sẽ không khởi động vì cờ lạ)
  ✗ 2. --client-ca-file=/etc/kubernetes/pki/ca.cert: tên tệp không có trong danh sách PKI của kubeadm (có phải ca.crt?)
  ✗ 3. --tls-private-key-file=/opt/pki/apiserver.key: đường dẫn không nằm dưới volumeMount nào (/etc/kubernetes/pki, /etc/ssl/certs) → trong container tệp không tồn tại
  ✗ 4. --etcd-servers=http://127.0.0.1:2379: dùng http nhưng đã đưa chứng chỉ client → etcd của kubeadm yêu cầu https
  ✗ 5. startupProbe gọi cổng 6444 nhưng --secure-port=6443 → probe luôn thất bại, kubelet giết container lặp đi lặp lại</div>
<p>The checker knows only the 26 flags of this lesson; an unknown flag that "looks like" a known one (typing distance ≤ 3) is reported as a probable typo, while a flag that is completely different just gets "check with <code>kube-apiserver --help</code>" — it is not the validator of a real apiserver. It also catches errors that are "valid YAML but wrong in practice": a path not under any container volume, a probe on the wrong port.</p>
<h4>A6. Classify a sample log file</h4>
<p>The file <code>apiserver-mau.log</code> was <strong>written by me</strong> in the shape of commonly seen messages (it is not copied from a real cluster; exact wording changes with versions) for practice; the program counts by level and groups by incident type, with a "first action" proposed by the lesson:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/06-log.mjs</code></pre>
<div class="out">PHÂN LOẠI LOG (chương trình thật chạy trên tệp log MẪU tự soạn, không phải log của cụm thật)
12 dòng, từ 03:00:01 tới 03:31:04; mức I=3 W=5 E=4 F=0; dòng không đọc được: 0
- admission webhook không trả lời (failurePolicy=Fail): 3 dòng (03:20:11 → 03:20:20)
    việc đầu tiên: kubectl get validatingwebhookconfigurations; Pod của webhook còn sống không; cân nhắc failurePolicy/namespaceSelector
- không nói chuyện được với etcd: 3 dòng (03:31:02 → 03:31:04)
    việc đầu tiên: crictl ps -a | grep etcd; log của etcd; đĩa và chứng chỉ etcd (bài 1.3)
- xác thực (401): chứng chỉ client hết hạn: 2 dòng (03:12:44 → 03:12:49)
    việc đầu tiên: kubeadm certs check-expiration; xem tệp kubeconfig nào đang dùng chứng chỉ cũ
- xác thực (401): token sai hoặc đã bị thu hồi: 1 dòng (03:13:01 → 03:13:01)
    việc đầu tiên: kiểm Secret/token của ServiceAccount hoặc kubeconfig của máy gọi</div>

<h4>B. On your kubeadm VMs (type 2: no output in the lesson)</h4>
<p><strong>B1 — Look at the real manifest.</strong> SSH into the control plane machine (call it <code>cp1</code>):</p>
<pre><code class="language-bash"># on cp1: the four control-plane static pods
sudo ls /etc/kubernetes/manifests
# show the main apiserver flags
sudo grep -E -e '--(authorization-mode|enable-admission-plugins|client-ca-file|etcd-servers|service-cluster-ip-range|secure-port)' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>ls</code> lists four files <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>; <code>grep</code> prints the flag lines, including <code>--authorization-mode=Node,RBAC</code>. <strong>Done when:</strong> you can say which of the 9 groups from section 6 each flag belongs to and compare with the lesson's <code>manifest-tot.yaml</code> (your cluster will have a few more flags).</p></div>
<p><strong>B2 — Health and identity.</strong></p>
<pre><code class="language-bash">kubectl get --raw='/livez?verbose'
kubectl get --raw='/readyz?verbose'
kubectl auth whoami</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first two commands print one line per check prefixed with <code>[+]</code> (passed) and a last line <code>livez check passed</code> / <code>readyz check passed</code>; the third prints the user name and groups of the current kubeconfig (with the admin kubeconfig generated by kubeadm you will see an administrator name and group — the exact group depends on your kubeadm version). <strong>Done when:</strong> both end with "check passed".</p></div>
<p><strong>B3 — See each kubectl request, and watch.</strong></p>
<pre><code class="language-bash">kubectl create namespace labflow
# window 1: watch Pods, print each request
kubectl get pods -n labflow -w -v=6
# window 2: create a Pod, then delete it
kubectl run web-1 --image=nginx:1.27 -n labflow
kubectl delete pod web-1 -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> in window 1 you see a line <code>GET https://…:6443/api/v1/namespaces/labflow/pods…</code> with <code>200 OK</code>, then another GET containing <code>watch=true</code>; when the Pod is created, new status lines appear by themselves (Pending → ContainerCreating → Running) without you pressing anything, and on deletion you see Terminating and then it disappears. <strong>Done when:</strong> you can point at which line is the LIST and which is the WATCH.</p></div>
<p><strong>B4 — Grant a permission, then ask "on someone else's behalf".</strong></p>
<pre><code class="language-bash">kubectl create role labflow-dev-pods --verb=get,list,watch,create --resource=pods -n labflow
kubectl create rolebinding labflow-dev-pods --role=labflow-dev-pods --group=labflow-dev -n labflow
kubectl auth can-i create pods -n labflow --as=cuong --as-group=labflow-dev
kubectl auth can-i delete pods -n labflow --as=cuong --as-group=labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the two <code>can-i</code> commands print <code>yes</code> then <code>no</code> (matching the Role from step A1: it has <code>create</code> but not <code>delete</code>). <strong>Done when:</strong> you guessed right before running and can explain that <code>no</code> comes from stage 2.</p></div>
<p><strong>B5 — Read the apiserver log both ways.</strong></p>
<pre><code class="language-bash">kubectl -n kube-system logs kube-apiserver-cp1 --tail=30
# when kubectl is unusable (run on cp1):
sudo crictl ps --name kube-apiserver
sudo crictl logs --tail=30 $(sudo crictl ps -q --name kube-apiserver)
sudo ls /var/log/pods | grep kube-apiserver</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each log line is in klog shape (an I/W/E letter at the start, then date, time, thread id, file:line); both ways give the same content; the directory under <code>/var/log/pods</code> starts with <code>kube-system_kube-apiserver-cp1_</code> followed by the Pod uid. If <code>crictl</code> complains about a missing endpoint, set <code>runtime-endpoint</code> in <code>/etc/crictl.yaml</code> (lesson 1.1). <strong>Done when:</strong> you find at least one W or E line and say which group in the section 8 table it belongs to.</p></div>
<p><strong>B6 — Kill a webhook and cure it (optional, on a throwaway cluster).</strong> Create a webhook configuration pointing to a service that does not exist, try to create a Pod, then remove it:</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-1-2-apiserver/webhook.yaml
kubectl run web-2 --image=nginx:1.27 -n labflow
kubectl delete validatingwebhookconfiguration policy-labflow
kubectl run web-2 --image=nginx:1.27 -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first <code>kubectl run</code> fails with a message containing <code>failed calling webhook "no-latest.policy.labflow.dev"</code> (the exact reason depends on your cluster: service not found or connection failure); after deleting the configuration, the second run creates the Pod. <strong>Done when:</strong> you see both the failure and the success and can explain why the <code>namespaceSelector</code> in <code>webhook.yaml</code> excludes <code>kube-system</code>. Do this on a throwaway cluster, never on one other people use.</p></div>

<h3>10. How it breaks — incidents and the attacker's view</h3>
<table><thead><tr><th>Failure</th><th>Symptom</th><th>Gate</th><th>Which mechanism can stop it, which cannot</th></tr></thead><tbody>
<tr><td>Client certificate expired</td><td>kubectl: 401/<em>You must be logged in</em>; apiserver log: <em>Unable to authenticate</em></td><td>1</td><td>Early warnings (lesson 5.2) can stop it; RBAC cannot rescue you.</td></tr>
<tr><td>Dead webhook + failurePolicy: Fail</td><td>Pods cannot be created; <em>failed calling webhook</em></td><td>5</td><td>namespaceSelector excluding system namespaces + short timeout + several webhook replicas; choosing Ignore swaps the risk for "policy skipped".</td></tr>
<tr><td>Serving certificate missing a SAN (IP/name changed)</td><td>kubectl: <em>x509: certificate is valid for 10.96.0.1, not &lt;IP/name&gt;</em> during the TLS handshake</td><td>before 1</td><td>Check with <code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code>; reissue the certificate with the right SAN (lesson 5.2).</td></tr>
<tr><td>One mistyped flag in the manifest</td><td>kubectl connection refused after saving the file</td><td>before 1</td><td>Backup + check before saving; after saving only crictl/journalctl can save you.</td></tr>
<tr><td><code>--authorization-mode=AlwaysAllow</code> or extra permissions granted to <code>system:unauthenticated</code> (beyond the default <code>system:public-info-viewer</code>, which only allows /livez, /readyz, /healthz, /version)</td><td>No symptom — that is what makes it dangerous</td><td>2</td><td>Regular RBAC review; this belongs to chapter 5 and to the cluster-security course (to be covered in depth in cloud-container-security).</td></tr>
<tr><td>etcd slow/full/dead</td><td>the apiserver reports connection errors or timeouts to etcd; every write is slow or fails</td><td>6</td><td>Monitor etcd disk and back it up (chapter 4). Admission cannot see this failure.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking admission is "insurance" against every mistake.</strong> Admission blocks what it was programmed to block — it does not know whether your image can run. A real cuongthai.com example: on 18/08/2026 the backend image was built from the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine) — build green, push green, swap green, then the backend restarted forever and the API answered 502 for about seven minutes. A "no :latest" webhook would have been useless here: the image tag was valid and the structure correct. What stops this class of error is a pre-push check, and later a readiness probe plus rolling update (the kubernetes course) — the control plane only carries out exactly what you declare.</p></div>
<p><strong>The self-locking webhook</strong> is a direct consequence of the design (the apiserver calls out); the admission webhook documentation describes it and urges care: do not let a webhook block the very thing it needs to stay alive. The <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue collects real Kubernetes incidents told by the teams themselves — read a few to see why "a small change to the control plane" deserves a change process.</p>

<h3>11. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com has no apiserver — but it has <em>exactly this assembly line</em>, only smaller. Nginx and Express handle "who is it" (JWT) and "what may they do" (a guard); Prisma checks the schema; the business layer is "admission". As for <strong>who may deploy</strong>, it is far simpler: whoever can SSH into the VPS and run <code>deploy-nha.sh</code> can deploy — one person, one door, no RBAC, no "who did what" audit beyond shell history and Git. The 23/09/2026 incident (the script pushed HEAD at push time rather than the commit it had deployed, so 26 undeployed commits reached GitHub) was fixed by pinning the SHA at the start — in other words, installing a small "validating stage" into the script by hand.</p>
<div class="callout ok"><p><strong>When is a VPS plus a script enough?</strong> When the operators are one or two people who trust each other and "who did what" fits in their heads. <strong>When do you need a door like the apiserver?</strong> When several teams share infrastructure and each should touch only its own part (RBAC), when you need proof of "who created/deleted this at what time" (audit), and when you want to <em>block policy violations before the write</em> instead of cleaning up after (admission). That is why everything goes through one door — not because Kubernetes likes complexity.</p></div>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Two ways to change a flag — know both:</strong> (1) <em>Hand-edit</em> <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on the node: fast, used in emergencies and in the CKA exam (lesson 13 Task A does exactly this). (2) <em>Source of truth in Git</em>: flags declared in <code>extraArgs</code> of the ClusterConfiguration (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), reviewed by a person. But <strong>editing <code>extraArgs</code> in Git does not change the manifest that is running</strong>: you must regenerate it with <code>kubeadm init phase control-plane apiserver --config &lt;file&gt;</code> on each control-plane node, <strong>and</strong> put the same change into the <code>kubeadm-config</code> ConfigMap in <code>kube-system</code>. <code>kubeadm upgrade</code> generates manifests from that ConfigMap, not from your Git file: <strong>a flag that is missing from the ConfigMap is lost at upgrade time</strong>, whether you typed it by hand or it only lives in Git. After a hand edit, write it back to both Git and the ConfigMap.</li>
<li><strong>Change requests:</strong> editing the apiserver manifest restarts the apiserver; do it on a schedule, one control-plane node at a time (in a multi-control-plane cluster the other apiservers keep serving), with a rollback plan.</li>
<li><strong>Alerts:</strong> certificate expiry, abnormal 401/403 rates, a webhook not answering, apiserver-to-etcd latency — in the monitoring system, not waiting for users to complain.</li>
<li><strong>Platform-team webhooks:</strong> always a <code>namespaceSelector</code> excluding system namespaces, several replicas, and a runbook for "the webhook is dead — how to remove the configuration" with a recorded emergency access.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> you cannot edit apiserver flags or read its manifest; the provider runs and upgrades it. You still own RBAC, your own webhooks/policies, and reading the logs the provider exposes — so you need to know which gate stopped a request.</li>
<li><strong>DevOps intern at FPT Software — the first week:</strong> you are often given read access to the project's cluster; "why do I get 403" or "why is my pod not created" will be asked of you first, and the status-code table in section 2 is the fastest way to know whom to ask (the team that grants access or the team that writes policies). Organisation varies by project; this is a qualitative description.</li>
</ul>

<h3>13. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task A — the apiserver will not start (8–10 minutes).</strong> A colleague edited <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on <code>cp1</code> and since then <code>kubectl</code> says <em>connection refused</em>. Find the fault and fix it so <code>kubectl get nodes</code> works again. To create the exercise on a lab VM, change <code>--authorization-mode</code> to <code>--authorisation-mode</code> (back it up first!). Solution, command by command:</p>
<pre><code class="language-bash"># 1) is there any apiserver container? (-a: including exited ones)
sudo crictl ps -a --name kube-apiserver
# 2) read why the latest container exited
sudo crictl logs $(sudo crictl ps -a -q --name kube-apiserver | head -1)
# 3) if there is no container: what did the kubelet say when creating the static pod?
sudo journalctl -u kubelet --since "15 min ago" | grep -i apiserver | tail -20
# 4) back up OUTSIDE the manifests directory, then fix
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml
# 5) wait for the kubelet to recreate it, then check
sudo crictl ps --name kube-apiserver
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> step 2 prints an error naming an unknown flag (an <em>unknown flag</em> style message) or a file that cannot be opened; after step 5 the <code>kube-apiserver</code> container is Running and <code>kubectl get nodes</code> lists the nodes. <strong>Done when:</strong> finished in about 10 minutes and the backup is not inside the manifests directory.</p></div>
<p><strong>Task B — "why do I get 403?" (5 minutes).</strong> User <code>cuong</code> (group <code>labflow-dev</code>) says he cannot delete a Pod in namespace <code>labflow</code>. Decide whether a permission is missing and grant <em>only</em> read + create on Pods, not delete. Hint: see step B4 in section 9 — use <code>kubectl auth can-i … --as=cuong --as-group=labflow-dev</code> before and after; <code>kubectl create role … --verb=get,list,watch,create</code> then <code>create rolebinding</code>. <strong>Done when:</strong> <code>can-i create pods</code> says <code>yes</code> and <code>can-i delete pods</code> says <code>no</code>.</p>

<h3>14. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "Describe the path of a <code>kubectl apply</code> until it sits in etcd."</strong><br>Model answer: kubectl sends an HTTPS request to kube-apiserver; the apiserver authenticates (who), authorizes (may they — RBAC), runs admission (mutating, then validating), validates the schema, then writes to etcd; afterwards it emits events to everything watching.<br><em>Follow-up:</em> "Does <code>kubectl get</code> go through admission?" — No; admission runs only on writes.<br><em>Common mistake:</em> saying kubectl writes straight into etcd, or forgetting admission.</p>
<p><strong>Question 2 (fresher/1 year): "How do 401 and 403 differ? What do you check for each?"</strong><br>Model answer: 401 means you are not recognised — check the certificate/token/kubeconfig and expiry; 403 means recognised but not permitted — check Role/RoleBinding, or read the message to see whether a webhook/quota refused.<br><em>Follow-up:</em> "What if the request carries nothing?" — If anonymous is enabled it becomes <code>system:anonymous</code> and usually gets 403; a WRONG token gets 401.<br><em>Common mistake:</em> editing RBAC when the certificate has simply expired.</p>
<p><strong>Question 3 (1–2 years): "What happens when an admission webhook dies, and how do you design so you do not lock the cluster?"</strong><br>Model answer: it depends on <code>failurePolicy</code> — the default <code>Fail</code> rejects matching requests; the design: exclude system namespaces and the webhook's own namespace with a namespaceSelector, set a short timeout, run several replicas, and have a ready way to remove the webhook configuration in an emergency.<br><em>Follow-up:</em> "Why not just use <code>Ignore</code> to be safe?" — because while the webhook is dead the policy is skipped and an attacker could exploit that; choose by how important the policy is.<br><em>Common mistake:</em> not knowing at which stage webhooks run, or forgetting that the webhook is itself a Pod subject to the same admission.</p>
<p><strong>Question 4 (3+ years): "Why do the scheduler, kubelet and controllers all talk to the apiserver only by watch? What about running several apiservers? What happens when a watcher misses history?"</strong><br>Model answer: watch gives push notifications instead of polling; there is one place for permission checks/audit and one place that touches etcd; the apiserver holds no state, so several copies run behind a load balancer and a client may connect to any. If history is missed (an old resourceVersion was compacted) the client gets 410 and must LIST again, then WATCH again.<br><em>Follow-up:</em> "What is the danger of thousands of clients LISTing everything at once?" — a sudden load on the apiserver/etcd; that is why the apiserver has overload protection (API Priority and Fairness) and a watch cache.<br><em>Common mistake:</em> thinking the kubelet "asks the apiserver every second".</p>

<h3>15. Related knowledge — where to go next</h3>
<ul>
<li>Backing up and caring for etcd — where stage 6 writes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a>.</li>
<li>The scheduler picking nodes, controllers repairing drift, the kubelet and static pods: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>.</li>
<li>Certificates, kubeconfig for users, admin RBAC, audit and Secret encryption: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>–<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>Admission in detail, webhooks and ValidatingAdmissionPolicy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; quota and LimitRange: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>.</li>
<li>Debugging when the apiserver will not start: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li>Reading logs in Kubernetes the way you already learned: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A–Z · 13.2</a>; reading <code>journalctl</code>: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash · 10.3</a>.</li>
<li>Deep cluster security (RBAC auditing, extended admission policy) will be covered in depth in <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (that course is still being written).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-1-2-apiserver/00-sinh.mjs</code> and then <code>02-duong-di.mjs</code>. In <code>cases.yaml</code> add a new request (id 14): cuong <code>create</code>s pod <code>web-6</code> with <code>image: "nginx:1.27"</code> in namespace <code>labflow</code>; before running, <strong>predict</strong> which stage stops it and with which code (hint: remember the quota <code>pods: "2"</code>).</li>
<li>Open <code>quota.yaml</code>, change <code>pods: "2"</code> to <code>"4"</code>, rerun <code>02-duong-di.mjs</code> and see how requests 11 and 14 change (rerunning <code>00-sinh.mjs</code> overwrites <code>quota.yaml</code>).</li>
<li>Run <code>04-manifest-kiem.mjs</code>; fix <code>manifest-hong.yaml</code> one error at a time until the checker reports no problems.</li>
<li>(Your VMs) do B1–B3: write down in words which line of the <code>-v=6</code> output is the LIST and which is the WATCH.</li>
</ol><p><strong>Done when:</strong> you named the correct stage and status code of the new request <em>before</em> running it, and <code>04-manifest-kiem.mjs</code> prints "no problem found" for both files.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kube-apiserver (API server)</span><span class="v">The cluster's only door: authentication, authorization, admission, then a write to etcd.</span></div>
  <div class="kv"><span class="k">Authentication</span><span class="v">Stage 1: who you are (x509 certificate, token, anonymous). Wrong → 401.</span></div>
  <div class="kv"><span class="k">Authorization</span><span class="v">Stage 2: what you may do (Node, RBAC). Nobody allows → 403.</span></div>
  <div class="kv"><span class="k">Admission controller</span><span class="v">Code that runs after authorization and before the write: mutating changes, validating approves or rejects.</span></div>
  <div class="kv"><span class="k">Webhook</span><span class="v">Your HTTPS service that the apiserver calls to ask for an opinion; <code>failurePolicy</code> decides what happens when it does not answer.</span></div>
  <div class="kv"><span class="k">Watch</span><span class="v">A long HTTP connection where the apiserver pushes each change (ADDED/MODIFIED/DELETED) to whoever is watching.</span></div>
  <div class="kv"><span class="k">resourceVersion</span><span class="v">A marker in the ledger; LIST returns the current one, WATCH starts from it; too old and you get 410 Gone.</span></div>
  <div class="kv"><span class="k">klog</span><span class="v">The log format of Kubernetes components: level I/W/E/F, date, time, file:line, message.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every request goes through six stages: authentication → authorization → mutating admission → schema validation → validating admission → write to etcd; admission runs only for writes.</li>
<li>The status code tells you which gate closed: 401 = not recognised, 403 = not permitted or refused by admission, 404 for a namespace shows only after authorization passes, 422 = wrong schema.</li>
<li>The flags in the static pod manifest control each gate; one mistyped character or wrong path and the apiserver will not start — back up the original outside the manifests directory before editing.</li>
<li>Webhooks are fail-closed by default: exclude system namespaces with namespaceSelector, set a timeout, run several replicas; <code>Ignore</code> swaps the risk for "policy skipped".</li>
<li>Components talk to the apiserver only through LIST + WATCH; history is finite, and a too-old version gets 410 and a fresh LIST.</li>
<li>When kubectl is dead: crictl logs, then journalctl -u kubelet; read klog lines at level E/W first.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/controlling-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Controlling Access to the Kubernetes API</span><span class="lc-sub">The official page describing authentication → authorization → admission — the basis of section 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">x509 certificates, tokens, anonymous access and the meaning of 401 — the basis of section 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Admission Controllers Reference</span><span class="lc-sub">The plugin list, the two mutating/validating phases, plugins enabled by default — the basis of section 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control (webhooks)</span><span class="lc-sub">failurePolicy, timeouts, namespaceSelector and the warning about self-locking webhooks — sections 5 and 10.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">watch, resourceVersion, fieldSelector and "410 Gone" — the basis of section 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" target="_blank" rel="noopener">
  <span class="lc-ico">🏳️</span>
  <span class="lc-body"><span class="lc-title">kube-apiserver (reference)</span><span class="lc-sub">The full list of apiserver flags — look up any unfamiliar flag in a manifest.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">The warning about backup files in the manifests directory and how the kubelet scans it.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/quick-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">kubectl Quick Reference — output verbosity</span><span class="lc-sub">The kubectl -v levels (6 shows URLs, 8 shows contents, 9 does not truncate).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The apiserver's four checkpoints at the cluster-user level — this lesson opens each gate.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · kube-apiserver</span>
<h2>Mọi lệnh đi qua một cửa: kube-apiserver kiểm thẻ, kiểm quyền, kiểm nội quy — rồi mới ghi vào sổ cái etcd</h2>
<p class="lead">Bài 1.1 vẽ bản đồ: apiserver ở giữa, mọi thành phần khác là nan hoa. Bài này mở riêng <strong>hộp apiserver</strong>: một request đi qua những <em>cửa</em> nào theo thứ tự nào, mã lỗi cho bạn biết nó bị chặn ở cửa nào, cờ nào trong manifest static pod điều khiển từng cửa, vì sao scheduler, kubelet và các tổ trưởng chỉ <em>theo dõi (watch)</em> apiserver mà không bao giờ hỏi dồn, và đọc log apiserver thế nào khi có chuyện. Học xong, nhìn một lỗi 401, 403, 422 hay "failed calling webhook" bạn nói được ngay <strong>cửa nào đã đóng</strong>.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-2-apiserver/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-2-apiserver/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: kube-apiserver là <strong>cổng duy nhất</strong> vào cụm; trước khi ghi gì nó cho yêu cầu qua <strong>bốn cửa kiểm</strong> (xác thực, phân quyền, admission và kiểm schema, rồi lưu và phát tin); chỉ nó được ghi vào etcd; và vì nó không tự giữ trạng thái nên có thể chạy nhiều bản sau một bộ cân bằng tải. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a> đã chỉ nó chạy bằng static pod và nghe ở cổng 6443.</p></div>
<p>Hình ảnh cũ vẫn dùng: control plane là <strong>ban điều hành toà nhà</strong>, kube-apiserver là <strong>quầy lễ tân duy nhất</strong>. Bài 0.2 nói "có bốn cửa kiểm" ở mức người dùng cụm. Bài này hỏi như người <em>quản lý toà nhà</em>: ai quyết định lễ tân kiểm thẻ kiểu nào, quyển nội quy nằm ở đâu, lễ tân từ chối thì để lại dấu vết gì, và nếu lễ tân đi vắng thì cư dân còn gì? Bốn việc ta sẽ làm:</p>
<ul>
<li><strong>Đường đi một request</strong> — sáu chặng, và mã trạng thái nào ứng với chặng nào;</li>
<li><strong>Cờ quan trọng trong manifest</strong> — nằm ở <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code>, sửa sai là apiserver không dậy;</li>
<li><strong>Watch</strong> — vì sao mọi thành phần chỉ nói chuyện với apiserver và không bao giờ hỏi "có gì mới không?" liên tục;</li>
<li><strong>Đọc log</strong> — một dòng log klog nói gì, và việc đầu tiên cần làm cho từng loại dòng.</li>
</ul>

<h3>2. Đường đi một request: sáu chặng</h3>
<p>Mọi thứ bạn làm với cụm — <code>kubectl apply</code>, Argo CD đồng bộ, kubelet báo trạng thái Pod — đều là <strong>một request HTTPS</strong> tới cổng 6443 (kiểu REST, nội dung JSON hoặc YAML). apiserver xử lý nó như một dây chuyền:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Xác thực (authentication)</span><span class="lz-d">Bạn LÀ AI? Đọc chứng chỉ client, token hoặc coi là ẩn danh. Không qua → 401.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Phân quyền (authorization)</span><span class="lz-d">Bạn ĐƯỢC LÀM GÌ? Hỏi lần lượt các chế độ (Node, RBAC…). Không ai cho phép → 403.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Admission — mutating</span><span class="lz-d">Plugin được SỬA đối tượng: thêm giá trị mặc định, gắn ServiceAccount, webhook mutating.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Kiểm schema</span><span class="lz-d">Đối tượng sau khi sửa có đúng cấu trúc API không? Sai → 422.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Admission — validating</span><span class="lz-d">Plugin chỉ được ĐỒNG Ý hoặc TỪ CHỐI: quota, webhook validating, chính sách CEL.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 6</span><span class="lz-t">Ghi vào etcd</span><span class="lz-d">Chỉ sau khi qua hết mới ghi sổ cái, rồi trả 201/200. Watcher được báo.</span></div>
</div>
<p>Liên tưởng: bạn đến toà nhà đăng ký phòng mới. <strong>Chặng 1</strong> lễ tân nhìn thẻ (thẻ giả hoặc hết hạn thì mời ra). <strong>Chặng 2</strong> tra danh sách xem thẻ này có quyền đặt phòng không. <strong>Chặng 3</strong> lễ tân điền sẵn những ô bạn bỏ trống theo mẫu của toà nhà. <strong>Chặng 4</strong> kiểm phiếu có đủ ô bắt buộc không. <strong>Chặng 5</strong> đối chiếu nội quy (hạn mức điện nước, cấm vật nuôi…) — đây là chặng duy nhất cho <em>đội bạn tự viết luật từ chối</em> (quota, webhook, CEL). (Đủ quyền vẫn có thể bị từ chối ở chặng 3 với mã 404 khi namespace không tồn tại, hay ở chặng 4 với mã 422 khi schema sai — nhưng đó là luật có sẵn của Kubernetes, không phải luật bạn viết.) <strong>Chặng 6</strong> ghi vào sổ cái. Hai điều dễ nhầm:</p>
<ul>
<li><strong>Admission chạy với thao tác ghi</strong> (tạo, sửa, xoá — và vài động từ đặc biệt như <code>exec</code>). <code>kubectl get</code>/list/watch đi qua chặng 1–2 rồi đọc thẳng; tài liệu ghi rõ admission không chặn được việc đọc.</li>
<li><strong>Thứ tự rất quan trọng</strong>: phân quyền chạy <em>trước</em> admission, nên người không có quyền sẽ nhận 403 chứ không bao giờ chạm tới webhook. Và mutating chạy <em>trước</em> validating để validating nhìn thấy đối tượng ở dạng cuối cùng. Tài liệu chính thức mô tả hai pha này (mutating rồi validating; từ chối ở bất kỳ plugin nào thì cả request bị từ chối ngay).</li>
</ul>
<p>Mã trạng thái là <strong>manh mối nhanh nhất</strong> cho biết cửa nào đã đóng — bảng này nên thuộc lòng:</p>
<table><thead><tr><th>Bạn thấy</th><th>Nghĩa</th><th>Cửa nào</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td><code>401 Unauthorized</code> (kubectl: <em>You must be logged in to the server</em>)</td><td>apiserver không nhận ra bạn</td><td>Chặng 1</td><td>Chứng chỉ/token trong kubeconfig hết hạn, sai CA, bị thu hồi?</td></tr>
<tr><td><code>403 Forbidden</code>: <em>User "x" cannot …</em></td><td>nhận ra bạn rồi nhưng bạn không có quyền</td><td>Chặng 2</td><td>Thiếu Role/RoleBinding? Sai namespace? (bài 5.3, 5.4)</td></tr>
<tr><td><code>403 Forbidden</code>: <em>admission webhook … denied the request</em> hoặc <em>exceeded quota</em></td><td>có quyền nhưng vi phạm nội quy</td><td>Chặng 5</td><td>Đọc thông điệp: webhook nào, quota nào (bài 8.1, 11.3). Webhook tự chọn mã: nhiều cái gửi 403, cái không đặt mã thì hiện là 400, nên hãy tin thông điệp chứ đừng tin con số</td></tr>
<tr><td><code>404</code>: <em>namespaces "x" not found</em></td><td>namespace không có (gõ sai tên)</td><td>Chặng 3 (plugin NamespaceLifecycle)</td><td>Gõ lại tên namespace — nhưng chỉ khi bạn đã được phân quyền</td></tr>
<tr><td><code>422 Unprocessable</code>/<em>is invalid</em></td><td>manifest sai cấu trúc</td><td>Chặng 4</td><td>Đọc đúng trường được nêu (vd <code>spec.containers[0].image</code>)</td></tr>
<tr><td><code>500</code>: <em>failed calling webhook</em></td><td>webhook không trả lời và đặt fail-closed</td><td>Chặng 5</td><td>Pod của webhook còn sống không? (mục 10)</td></tr>
<tr><td><code>connection refused</code> / timeout</td><td>chưa tới được apiserver</td><td>trước chặng 1</td><td>Mục 8: crictl và journalctl, không dùng kubectl</td></tr>
</tbody></table>
<p>Khi lưu lượng quá lớn, apiserver còn có cơ chế tự bảo vệ khi quá tải (tài liệu gọi là <em>API Priority and Fairness</em>) và có thể trả <code>429 Too Many Requests</code>; ta chỉ nhắc để bạn không nhầm 429 với lỗi quyền.</p>
<h4>Cho người đã quen Express: cùng một dây chuyền</h4>
<p>Nếu bạn viết backend Node.js, dây chuyền này quen đến lạ. Backend của cuongthai.com là chuỗi middleware; apiserver là chuỗi middleware của cả cụm:</p>
<table><thead><tr><th>Express/Prisma (cuongthai.com)</th><th>kube-apiserver</th><th>Khác ở điểm nào</th></tr></thead><tbody>
<tr><td>middleware đọc JWT, gắn <code>req.user</code></td><td>chặng 1: xác thực (chứng chỉ client, token ServiceAccount…)</td><td>danh tính chính là CN/O trong chứng chỉ, không có bảng người dùng trong cụm</td></tr>
<tr><td>guard/RolesGuard cho phép hay không</td><td>chặng 2: phân quyền (RBAC)</td><td>RBAC chỉ có luật "cho phép", mặc định từ chối</td></tr>
<tr><td>middleware thêm giá trị mặc định (vd <code>req.body.role ??= "user"</code>)</td><td>chặng 3: admission mutating</td><td>plugin có sẵn và webhook của bạn; chạy trên mọi client, không né được</td></tr>
<tr><td>kiểm schema bằng thư viện validate</td><td>chặng 4: kiểm schema API</td><td>schema nằm ở chính apiserver</td></tr>
<tr><td>luật nghiệp vụ "không cho đặt phòng trùng giờ"</td><td>chặng 5: admission validating</td><td>chỉ chạy khi ghi</td></tr>
<tr><td><code>prisma.create()</code> xuống PostgreSQL</td><td>chặng 6: ghi vào etcd</td><td>chỉ apiserver được nói chuyện với etcd</td></tr>
</tbody></table>

<h3>3. Chặng 1 — Xác thực: apiserver nhận ra bạn bằng gì</h3>
<p>apiserver bật <strong>nhiều bộ xác thực cùng lúc</strong> và thử lần lượt; bộ nào nhận ra bạn thì dừng. Ba loại bạn gặp nhiều nhất:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Chứng chỉ client x509 (client certificate)</span><span class="v">Người hoặc thành phần xuất trình chứng chỉ do CA của cụm ký (cờ <code>--client-ca-file</code>). <strong>CN</strong> (Common Name) thành tên người dùng, mỗi <strong>O</strong> (Organization) thành một nhóm. Đây là cách kubelet, scheduler và <code>admin.conf</code> do kubeadm sinh ra đăng nhập.</span></div>
  <div class="kv"><span class="k">Token mang danh (bearer token)</span><span class="v">Chuỗi trong tiêu đề <code>Authorization: Bearer …</code>. Pod dùng token của ServiceAccount; tên người dùng có dạng <code>system:serviceaccount:&lt;namespace&gt;:&lt;tên&gt;</code>.</span></div>
  <div class="kv"><span class="k">Ẩn danh (anonymous)</span><span class="v">Khi bật, yêu cầu mà không bộ xác thực nào <em>từ chối</em> được coi là <code>system:anonymous</code>, nhóm <code>system:unauthenticated</code>. Chú ý: xuất trình thứ SAI (token hỏng, chứng chỉ lạ) ra 401, còn KHÔNG xuất trình gì mới thành ẩn danh.</span></div>
</div>
<p>Mọi người dùng xác thực thành công còn được tự động gắn nhóm <code>system:authenticated</code>. Ngoại lệ đáng biết về ẩn danh: cụm kubeadm mặc định cho nhóm <code>system:unauthenticated</code> đọc bốn đường <code>/healthz</code>, <code>/livez</code>, <code>/readyz</code>, <code>/version</code> qua ClusterRole <code>system:public-info-viewer</code>, nên <code>curl -k https://&lt;ip&gt;:6443/livez</code> trả <code>ok</code> mà không cần chứng chỉ — còn mọi đường khác vẫn 403. Gán thêm quyền cho nhóm này là mở cửa cho cả Internet nếu cổng 6443 lộ ra ngoài: một lỗ hổng cùng loại với <code>AlwaysAllow</code> ở mục 10. Hết hạn cũng là một kiểu "sai thẻ": chứng chỉ client do kubeadm sinh sống <strong>một năm</strong> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> sẽ học cách kiểm và gia hạn); khi chứng chỉ client của bạn hết hạn, apiserver trả 401 ngay chặng 1 và mọi quyền RBAC trong cụm không cứu được bạn. Ngược lại, nếu chính <em>chứng chỉ phục vụ của apiserver</em> hết hạn thì kubectl phàn nàn về x509 ngay lúc bắt tay TLS — hai hướng, hai triệu chứng; (đây là mô tả định tính, thông điệp chính xác thay đổi theo bản kubectl).</p>

<h3>4. Chặng 2 — Phân quyền: chế độ Node,RBAC</h3>
<p>Sau khi biết bạn là ai, apiserver hỏi <em>"người này có được phép làm động từ này trên tài nguyên này, ở namespace này không?"</em>. Cờ <code>--authorization-mode</code> liệt kê các bộ phân quyền theo thứ tự; cụm kubeadm đặt <code>Node,RBAC</code>. Chỉ cần <strong>một</strong> bộ nói "cho phép" là qua; không bộ nào cho phép thì 403:</p>
<ul>
<li><strong>Node</strong> — bộ phân quyền chuyên cho kubelet: cho mỗi kubelet đúng những gì node của nó cần (đọc Secret mà Pod trên node đó dùng, cập nhật trạng thái node của chính nó…).</li>
<li><strong>RBAC</strong> — luật bạn viết bằng Role/ClusterRole + RoleBinding/ClusterRoleBinding. RBAC <em>chỉ có luật cho phép</em>; không có luật "cấm"; mặc định là từ chối.</li>
</ul>
<p>Cơ bản về RBAC (viết Role, gắn quyền cho ServiceAccount) sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Kubernetes 8.1</a> (khoá đó đang soạn); phía quản trị — ClusterRole gộp, token ServiceAccount, lối vào khẩn cấp — ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>. Ở đây chỉ cần nhớ: <strong>RBAC không nhìn nội dung đối tượng</strong>. "Cho tạo Pod" là cho tạo Pod nào cũng được — muốn chặn "Pod dùng ảnh :latest" phải sang chặng 5.</p>
<div class="callout danger"><p><strong>Chế độ <code>AlwaysAllow</code></strong> là một giá trị có thật của <code>--authorization-mode</code> — nó cho qua mọi request đã xác thực. Dùng cho thử nghiệm cục bộ thì được, đặt trên cụm thật thì ai có token nào cũng là quản trị viên. Bộ đối chiếu ở mục 9 cảnh báo đúng chỗ này.</p></div>

<h3>5. Chặng 3–5 — Admission: sửa rồi kiểm nội quy</h3>
<p><strong>Admission controller</strong> (bộ kiểm soát tiếp nhận) là đoạn mã chạy <em>sau</em> khi bạn đã được phép nhưng <em>trước</em> khi đối tượng được ghi. Có hai loại việc: <strong>mutating</strong> (sửa đối tượng) chạy trước, <strong>validating</strong> (chỉ đồng ý hoặc từ chối) chạy sau; nhiều plugin làm cả hai. Một số plugin có sẵn — danh sách đầy đủ ở trang admission-controllers:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">NamespaceLifecycle</span><span class="v">Không cho tạo đối tượng trong namespace không tồn tại (gõ sai tên → 404) hoặc đang bị xoá.</span></div>
  <div class="kv"><span class="k">ServiceAccount</span><span class="v">Gán ServiceAccount mặc định cho Pod nếu bạn không khai.</span></div>
  <div class="kv"><span class="k">LimitRanger</span><span class="v">Điền request/limit mặc định theo LimitRange của namespace (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>).</span></div>
  <div class="kv"><span class="k">ResourceQuota</span><span class="v">Từ chối nếu vượt hạn mức của namespace (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>).</span></div>
  <div class="kv"><span class="k">NodeRestriction</span><span class="v">Chỉ cho mỗi kubelet sửa Node và Pod của chính node đó (kubeadm bật bằng cờ <code>--enable-admission-plugins=NodeRestriction</code>).</span></div>
  <div class="kv"><span class="k">MutatingAdmissionWebhook / ValidatingAdmissionWebhook</span><span class="v">Cầu nối để apiserver GỌI RA một dịch vụ HTTPS của bạn (webhook) hỏi "cho qua không?".</span></div>
</div>
<p>Hai cờ cần phân biệt: <code>--enable-admission-plugins</code> <strong>bật thêm</strong> plugin ngoài nhóm mặc định; <code>--disable-admission-plugins</code> tắt bớt plugin mặc định. Đừng tưởng danh sách trong cờ là danh sách <em>đầy đủ</em> — kubeadm chỉ ghi thêm <code>NodeRestriction</code> còn LimitRanger, ResourceQuota, ServiceAccount… vẫn chạy vì nằm trong nhóm bật sẵn (kiểm danh sách bật sẵn của đúng bản bạn dùng ở trang tài liệu).</p>
<h4>Webhook: apiserver gọi ra ngoài — và đó là điểm yếu</h4>
<p>Một <code>ValidatingWebhookConfiguration</code> nói với apiserver: "với thao tác này, hãy POST một <em>AdmissionReview</em> tới dịch vụ kia và nghe trả lời". Tệp mẫu của bài (<code>webhook.yaml</code> — chính tệp mô phỏng ở mục 9 đọc):</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: policy-labflow
webhooks:
  - name: no-latest.policy.labflow.dev
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service:
        namespace: policy
        name: policy-webhook
        path: /validate-pods
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["pods"]
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy"]</code></pre>
<p>Ba trường quyết định bạn có ngủ yên không: <code>failurePolicy</code> (khi webhook <em>không trả lời</em>: <code>Fail</code> = từ chối request — "fail-closed", và đây là <strong>giá trị mặc định</strong> theo tài liệu; <code>Ignore</code> = cho qua — "fail-open"), <code>timeoutSeconds</code> (chờ bao lâu), và <code>namespaceSelector</code> (bỏ những namespace mà webhook tự chạy trong đó, như <code>kube-system</code> và <code>policy</code> ở tệp trên). Vì sao phải bỏ? Vì <strong>webhook cũng là một Pod</strong>: nếu nó chết, để tạo lại Pod của nó cần... qua webhook — apiserver từ chối vì "webhook không trả lời" — và vòng lặp tự khoá. Đây là sự cố có thật trong thiết kế, được tài liệu cảnh báo; mục 10 chạy thử.</p>
<p>Ngoài webhook, bản hiện hành còn có <strong>ValidatingAdmissionPolicy</strong>: chính sách viết bằng biểu thức CEL chạy <em>ngay trong apiserver</em>, không gọi ra ngoài nên không có điểm "webhook chết" — sẽ học ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</p>

<h3>6. Cờ quan trọng trong manifest static pod</h3>
<p>Bài 1.1 đã dạy: apiserver là static pod, tệp YAML của nó nằm trong thư mục manifest của kubelet. Dưới đây là bản <strong>rút gọn</strong> do tôi viết theo cấu trúc kubeadm quen thuộc (manifest thật do kubeadm sinh có thêm vài cờ, nhãn, chú thích; không phải output thật của kubeadm). Nó nằm ở <code>chay/cka-1-2-apiserver/manifest-tot.yaml</code>:</p>
<pre><code class="language-yaml"># Bản RÚT GỌN theo cấu trúc kubeadm hay sinh (không phải output thật của kubeadm).
apiVersion: v1
kind: Pod
metadata:
  name: kube-apiserver
  namespace: kube-system
  labels:
    component: kube-apiserver
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-apiserver
      image: registry.k8s.io/kube-apiserver:v1.37.0
      command:
        - kube-apiserver
        - --advertise-address=192.168.64.10
        - --secure-port=6443
        - --authorization-mode=Node,RBAC
        - --enable-admission-plugins=NodeRestriction
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key
        - --kubelet-client-certificate=/etc/kubernetes/pki/apiserver-kubelet-client.crt
        - --kubelet-client-key=/etc/kubernetes/pki/apiserver-kubelet-client.key
        - --service-account-issuer=https://kubernetes.default.svc.cluster.local
        - --service-account-key-file=/etc/kubernetes/pki/sa.pub
        - --service-account-signing-key-file=/etc/kubernetes/pki/sa.key
        - --service-cluster-ip-range=10.96.0.0/12
        - --requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt
        - --proxy-client-cert-file=/etc/kubernetes/pki/front-proxy-client.crt
        - --proxy-client-key-file=/etc/kubernetes/pki/front-proxy-client.key
      startupProbe:
        httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
      livenessProbe:
        httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
      readinessProbe:
        httpGet: { host: 192.168.64.10, path: /readyz, port: 6443, scheme: HTTPS }
      volumeMounts:
        - { name: k8s-certs, mountPath: /etc/kubernetes/pki, readOnly: true }
        - { name: ca-certs, mountPath: /etc/ssl/certs, readOnly: true }
  volumes:
    - name: k8s-certs
      hostPath: { path: /etc/kubernetes/pki, type: DirectoryOrCreate }
    - name: ca-certs
      hostPath: { path: /etc/ssl/certs, type: DirectoryOrCreate }</code></pre>
<p>Hai mươi cờ trong manifest rút gọn chia thành tám nhóm; bảy nhóm đầu ở dưới, nhóm thứ tám nói ngay sau đó, và nhóm thứ chín (bảo mật/kiểm toán) nằm ở đoạn cuối vì nó <em>không</em> có trong manifest rút gọn. Nhóm nào sai thì cửa nào kẹt:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Danh tính & cổng</span><span class="lz-v"><code>--advertise-address</code>, <code>--secure-port=6443</code>: địa chỉ các thành phần khác dùng để tìm apiserver; đổi cổng mà quên đổi probe → apiserver bị giết liên tục.</span></div>
  <div class="lz-layer"><span class="lz-k">Xác thực (chặng 1)</span><span class="lz-v"><code>--client-ca-file</code>: CA tin cậy để xác minh chứng chỉ client. Sai tệp → mọi chứng chỉ client bị 401.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng chỉ phục vụ TLS</span><span class="lz-v"><code>--tls-cert-file</code>, <code>--tls-private-key-file</code>: apiserver tự giới thiệu mình với kubectl bằng cặp này.</span></div>
  <div class="lz-layer"><span class="lz-k">Phân quyền & admission (chặng 2–5)</span><span class="lz-v"><code>--authorization-mode=Node,RBAC</code>, <code>--enable-admission-plugins=NodeRestriction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Nối tới etcd (chặng 6)</span><span class="lz-v"><code>--etcd-servers</code> (https, kubeadm đặt <code>https://127.0.0.1:2379</code> khi etcd cùng máy), <code>--etcd-cafile/certfile/keyfile</code>: apiserver xác thực với etcd bằng chứng chỉ client riêng.</span></div>
  <div class="lz-layer"><span class="lz-k">Nối tới kubelet (cho logs/exec)</span><span class="lz-v"><code>--kubelet-client-certificate/key</code>: chứng chỉ apiserver dùng khi GỌI NGƯỢC vào kubelet cổng 10250 (bài 1.1 mục 3).</span></div>
  <div class="lz-layer"><span class="lz-k">ServiceAccount & dải Service</span><span class="lz-v"><code>--service-account-issuer/key-file/signing-key-file</code>: ký và kiểm token ServiceAccount; <code>--service-cluster-ip-range</code>: dải ClusterIP, <strong>không được trùng</strong> dải Pod hay mạng node.</span></div>
</div>
<p>Nhóm thứ tám (<code>--requestheader-client-ca-file</code>, <code>--proxy-client-*</code>) phục vụ <em>API aggregation</em> — cho apiserver chuyển tiếp request tới các API mở rộng như metrics-server; bạn chỉ cần biết chúng tồn tại (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> vẽ cây chứng chỉ). Cờ thật có hàng trăm cái; danh sách đầy đủ ở trang tham chiếu kube-apiserver — đừng học thuộc, hãy học <em>nhóm</em>.</p>
<p><strong>Nhóm thứ chín — bảo mật và kiểm toán</strong> (đây là các cờ người ta sửa nhiều nhất trên cụm thật): <code>--anonymous-auth</code> (bật/tắt chế độ ẩn danh ở mục 3), <code>--audit-policy-file</code> cùng <code>--audit-log-path</code> (ghi lại ai làm gì, ở mức nào) và <code>--encryption-provider-config</code> (mã hoá Secret khi lưu vào etcd). Ba cờ này thường kéo theo thêm <em>volume</em> trong manifest (tệp chính sách, thư mục log), nên sửa cờ mà quên volume là apiserver không dậy. Học kỹ ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</p>
<h4>Sửa cờ an toàn</h4>
<p>Sửa tệp này là sửa apiserver: kubelet phát hiện tệp đổi và <strong>dựng lại container</strong>; trong lúc đó kubectl tạm không dùng được. Quy trình an toàn: (1) <code>cp</code> bản gốc RA NGOÀI thư mục manifests (vd <code>/root/</code>); (2) sửa đúng một thay đổi; (3) chờ kubelet dựng lại rồi kiểm <code>kubectl get nodes</code>; (4) lỗi thì chép bản gốc về.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để bản sao lưu ngay trong thư mục manifests.</strong> Tài liệu static pod cảnh báo: kubelet xử lý <em>mọi tệp không bắt đầu bằng dấu chấm</em> trong thư mục, không lọc theo đuôi — nên <code>cp kube-apiserver.yaml kube-apiserver.yaml.backup</code> làm kubelet đọc cả hai tệp và cố tạo hai Pod. Hai tệp cùng định nghĩa một Pod sẽ gây xung đột. Cất bản sao lưu ở thư mục khác.</p></div>
<p>Năm lỗi gieo sẵn trong <code>manifest-hong.yaml</code> (gõ <code>--authorisation-mode</code> thay vì <code>--authorization-mode</code>; <code>ca.cert</code> thay vì <code>ca.crt</code>; khoá riêng trỏ ra <code>/opt/pki</code> không có trong volume; <code>--etcd-servers</code> dùng http; probe gọi cổng 6444 trong khi cổng phục vụ là 6443) sẽ được bộ đối chiếu ở mục 9 bắt từng cái — mỗi lỗi đều là kiểu "gõ nhầm một ký tự làm sập control plane".</p>

<h3>7. Watch: vì sao mọi thành phần chỉ nói chuyện với apiserver</h3>
<p>Scheduler cần biết có Pod mới chưa có node. Kubelet cần biết node mình được giao Pod nào. Controller cần biết Deployment vừa đổi. Làm sao biết mà <em>không</em> phải hỏi "có gì mới không?" mỗi giây? Câu trả lời là <strong>watch</strong> (theo dõi): thay vì hỏi liên tục, thành phần mở <strong>một kết nối HTTP dài</strong> tới apiserver và apiserver <em>đẩy</em> từng thay đổi về, mỗi thay đổi là một dòng JSON như <code>{"type":"ADDED","object":{…}}</code> (các loại <code>ADDED</code>, <code>MODIFIED</code>, <code>DELETED</code>). Liên tưởng: không phải hỏi lễ tân mỗi phút "có thư không?", mà để lễ tân gọi điện khi có thư.</p>
<p>Cách một thành phần dùng (người ta gọi là <strong>informer</strong> — bộ thông báo): <strong>LIST</strong> một lần để có ảnh chụp đầu tiên + số <code>resourceVersion</code> (số phiên bản của sổ cái tại lúc đó), rồi <strong>WATCH từ số đó</strong> để nhận mọi thay đổi sau đó, giữ một bản sao trong bộ nhớ. Hai chi tiết đáng nhớ, đều có trong trang API concepts:</p>
<ul>
<li><strong>Chọn lọc ngay ở apiserver</strong> (<code>fieldSelector</code>): kubelet của node worker1 chỉ xin sự kiện của Pod có <code>spec.nodeName=worker1</code>; scheduler xin mọi Pod chưa kết thúc (<code>status.phase!=Succeeded,status.phase!=Failed</code>) — kể cả Pod đã có node, vì nó phải biết mỗi node đã dùng bao nhiêu — rồi đưa Pod chưa có node vào hàng đợi. Ai cũng chỉ nhận phần mình cần.</li>
<li><strong>410 Gone — lịch sử có hạn.</strong> Nếu bạn nối lại với <code>resourceVersion</code> quá cũ, lịch sử đã bị nén (compaction), apiserver trả 410 và client phải <strong>xoá bản sao, LIST lại, WATCH tiếp</strong>. Tài liệu ghi: cụm dùng etcd 3 giữ thay đổi của khoảng <strong>5 phút gần nhất</strong> theo mặc định.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl apply → POST Pod → apiserver ghi vào etcd</div><div class="lz-nsub">Bước DUY NHẤT do người làm. apiserver cập nhật sổ cái, tăng resourceVersion và phát sự kiện ADDED cho ai đang theo dõi Pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler (đang watch Pod chưa có node) nhận ADDED</div><div class="lz-nsub">Chọn node, rồi gửi "binding" ngược lên apiserver — scheduler chỉ ghi tên node, không chạm container (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubelet của node được chọn (đang watch Pod của node mình) nhận ADDED</div><div class="lz-nsub">Kubelet nhờ container runtime chạy container, rồi báo trạng thái Pod lên apiserver (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">apiserver phát MODIFIED cho mọi watcher của Pod đó</div><div class="lz-nsub">kubectl get -w, controller-manager, công cụ giám sát: tất cả thấy Pod chuyển sang Running mà không ai gọi ai.</div></div></div>
</div>
<p>Vì sao thiết kế "mọi thứ qua apiserver" tốt? <strong>(1)</strong> Chỉ một nơi kiểm quyền và ghi audit — không có đường tắt nào để ai đó âm thầm sửa trạng thái. <strong>(2)</strong> Chỉ một nơi đụng etcd — etcd không phải chịu từng thành phần kết nối trực tiếp (apiserver còn có bộ nhớ đệm cho watch để nhiều watcher không biến thành nhiều lượt đọc etcd). <strong>(3)</strong> Thay thế được từng thành phần: scheduler của bạn tự viết cũng chỉ cần nói chuyện đúng giao thức watch. <strong>(4)</strong> Chịu lỗi: scheduler chết thì các Pod đang chạy vẫn chạy; Pod mới ở Pending cho tới khi nó sống lại và LIST + WATCH tiếp. Cũng như các dịch vụ của cuongthai.com không đọc thẳng cơ sở dữ liệu của nhau mà gọi qua API.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> trong kubectl, <code>-w</code> chính là watch; thêm <code>-v=6</code> sẽ in từng request mà kubectl gửi, trong đó có một dòng GET chứa <code>watch=true</code>. Tạo Pod ở cửa sổ khác thì dòng trạng thái mới hiện ra không cần bạn bấm gì. <strong>Đạt khi:</strong> bạn thấy Pod đi qua Pending → ContainerCreating → Running trong cửa sổ <code>-w</code> mà không chạy lại lệnh.</p></div>

<h3>8. Đọc log apiserver</h3>
<p>Có ba cách đọc, tuỳ apiserver còn sống hay không:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cách 1</span><span class="lz-t">kubectl còn dùng được</span><span class="lz-d"><code>kubectl -n kube-system logs kube-apiserver-&lt;tên node&gt;</code> — tên Pod bóng là tên Pod + tên node (bài 1.1).</span></div>
  <div class="lz-step"><span class="lz-k">Cách 2</span><span class="lz-t">kubectl chết, node còn SSH</span><span class="lz-d"><code>sudo crictl ps -a --name kube-apiserver</code> rồi <code>sudo crictl logs &lt;id&gt;</code>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> dạy crictl.</span></div>
  <div class="lz-step"><span class="lz-k">Cách 3</span><span class="lz-t">container còn không dựng được</span><span class="lz-d"><code>sudo journalctl -u kubelet</code> — kubelet ghi lý do nó không chạy nổi static pod (lỗi YAML, thiếu tệp…). Bài Linux 10.3 dạy journalctl.</span></div>
</div>
<p>Log của apiserver theo định dạng <strong>klog</strong>. Đọc một dòng (dòng này lấy từ tệp log mẫu ở mục 9):</p>
<pre><code class="language-text">E1209 03:12:44.511203       1 authentication.go:73] "Unable to authenticate the request" err="[x509: certificate has expired …]"</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">E</span><span class="v">Mức: I (info — thông tin), W (warning — cảnh báo), E (error — lỗi), F (fatal — chết).</span></div>
  <div class="kv"><span class="k">1209</span><span class="v">Tháng + ngày (12/09 viết liền: ngày 09 tháng 12).</span></div>
  <div class="kv"><span class="k">03:12:44.511203</span><span class="v">Giờ:phút:giây.micro-giây theo múi giờ của máy.</span></div>
  <div class="kv"><span class="k">1</span><span class="v">Số hiệu luồng/tiến trình ghi dòng log.</span></div>
  <div class="kv"><span class="k">authentication.go:73</span><span class="v">Tệp:dòng trong mã nguồn Kubernetes nơi dòng log được ghi — dùng để tra mã khi cần.</span></div>
  <div class="kv"><span class="k">"Unable to authenticate…" err=…</span><span class="v">Thông điệp; phần err thường chứa lý do thật (ở đây: chứng chỉ hết hạn).</span></div>
</div>
<p>Cách đọc nhanh: <strong>lọc theo mức E và W trước</strong>, rồi nhóm theo thông điệp. Mức độ chi tiết chỉnh bằng cờ <code>--v=N</code> (số càng cao càng ồn — chỉ tăng tạm thời khi chẩn đoán, vì sửa cờ là khởi động lại apiserver). Từ phía client, <code>kubectl … -v=6</code> hiện URL từng request, <code>-v=8</code> hiện nội dung, <code>-v=9</code> không cắt nội dung (trang kubectl quick reference).</p>
<p>Để apiserver tự báo sức khoẻ có endpoint <code>/livez</code> (còn sống không) và <code>/readyz</code> (sẵn sàng nhận việc không), thêm <code>?verbose</code> để thấy từng kiểm tra (<code>kubectl get --raw='/readyz?verbose'</code>) — chính là đường kubelet gọi trong probe ở manifest trên. Còn <em>audit log</em> — ai đã làm gì, ở cửa nào — là bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</p>
<p><strong>Một lỗi hay gặp ở phía kubectl: chứng chỉ phục vụ sai SAN.</strong> Triệu chứng: <code>x509: certificate is valid for 10.96.0.1, not 192.168.56.10</code> (hoặc <em>not cp1.lab</em>) — apiserver đã dậy, nhưng chứng chỉ của nó không liệt kê địa chỉ/tên mà bạn đang gọi. Thường xảy ra khi <code>--advertise-address</code> hoặc IP máy đổi sau khi chứng chỉ đã được cấp. Kiểm bằng:</p>
<pre><code class="language-bash">sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></pre>
<p>Danh sách <em>Subject Alternative Name</em> (SAN) phải chứa đúng IP/tên trong kubeconfig. Thiếu thì phải cấp lại chứng chỉ — xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> (gia hạn/cấp lại) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> (cây chứng chỉ). Đừng nhầm với 401: ở đây TLS hỏng ngay lúc bắt tay, yêu cầu chưa tới chặng 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc log apiserver mà tìm "tại sao tôi bị 403".</strong> Nhật ký thông thường không ghi mọi lần phân quyền thất bại; thông điệp 403 nằm ngay trong phản hồi mà kubectl in ra, và lịch sử đầy đủ "ai làm gì, được hay bị từ chối" thuộc về audit log (bài 5.5). Log chạy ở mức mặc định chủ yếu ghi lỗi hạ tầng của chính apiserver: không nói chuyện được với etcd, webhook không trả lời, lỗi chứng chỉ.</p></div>

<h3>9. Chạy thử từng bước</h3>
<p>Phần A chạy <strong>thật trên máy soạn</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0, kubectl client v1.34.1 — máy bạn sẽ khác; người học dùng Node 22+). Lưu ý: máy soạn <strong>không có cụm Kubernetes</strong>, nên các chương trình là <em>mô phỏng</em> hoặc <em>đối chiếu tĩnh</em>, dòng đầu mỗi output ghi rõ — chúng giữ quy tắc trong tài liệu kubernetes.io và <strong>bỏ qua</strong> TLS thật, etcd thật, và hầu hết plugin. Phần B là lệnh cho <strong>máy ảo kubeadm</strong> của bạn (dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</p>
<h4>A1. Dựng "nhân vật" bằng openssl và kubectl client</h4>
<p>Script <code>00-sinh.mjs</code> dùng <code>openssl</code> tạo một CA, rồi ký chứng chỉ client cho <code>cuong</code> (nhóm <code>labflow-dev</code>), <code>ops-lead</code> (nhóm <code>labflow-ops</code>), một chứng chỉ <code>mallory</code> do <em>CA lạ</em> ký (có CÙNG CN/O với cuong — kẻ giả mạo), và một chứng chỉ của cuong đã hết hạn từ 02/2024; rồi dùng <code>kubectl create … --dry-run=client -o yaml</code> sinh RoleBinding, ClusterRoleBinding và ResourceQuota:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/00-sinh.mjs</code></pre>
<div class="out">THẬT: openssl + kubectl client; thư mục tạm tmp/pki-1-2 (không phải PKI của cụm thật)
cuong          subject=O=labflow-dev,CN=cuong   notAfter=Dec  9 14:58:50 2027 GMT
ops-lead       subject=O=labflow-ops,CN=ops-lead   notAfter=Dec  9 14:58:50 2027 GMT
mallory        subject=O=labflow-dev,CN=cuong   notAfter=Dec  9 14:58:50 2027 GMT
cuong-het-han  subject=O=labflow-dev,CN=cuong   notAfter=Feb  1 00:00:00 2024 GMT</div>
<p>Mọi thứ nằm ở <code>tmp/pki-1-2</code> (không phải PKI của cụm thật). Ba tệp YAML sinh ra (rolebinding, clusterrolebinding, quota) nằm cạnh bài; <code>role.yaml</code> viết tay vì <code>kubectl create role</code> cần hỏi cụm để biết tài nguyên (không có cụm ở máy soạn). Role chỉ cho nhóm <code>labflow-dev</code> <code>get, list, watch, create</code> trên <code>pods</code> trong namespace <code>labflow</code> — không có <code>delete</code>:</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: labflow-dev-pods
  namespace: labflow
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch", "create"]</code></pre>
<h4>Trước A2: bốn đối tượng sẽ xuất hiện dày đặc trong output</h4>
<p>Output A2 nhắc <code>Role</code>, <code>RoleBinding</code>, <code>ClusterRoleBinding</code>, <code>LimitRange</code>, <code>ResourceQuota</code>. Bạn chưa cần học kỹ (RBAC ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>; quota/LimitRange ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>) — chỉ cần bốn ý này:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Role / ClusterRole</span><span class="v">Danh sách <em>động từ</em> (get, list, create, delete…) được làm trên <em>loại tài nguyên</em> (pods, secrets…). Role chỉ có hiệu lực trong một namespace; ClusterRole cho cả cụm. Tự nó chưa cho ai quyền gì.</span></div>
  <div class="kv"><span class="k">RoleBinding / ClusterRoleBinding</span><span class="v">"Gắn" Role cho một người hoặc một <em>nhóm</em> (ví dụ nhóm <code>labflow-dev</code>). Có Role mà thiếu Binding thì không ai dùng được.</span></div>
  <div class="kv"><span class="k">LimitRange</span><span class="v">Giá trị <em>mặc định</em> (và biên) cho request/limit của container trong namespace — Pod không khai thì được điền sẵn (đây là chặng 3).</span></div>
  <div class="kv"><span class="k">ResourceQuota</span><span class="v"><em>Trần tổng</em> của cả namespace (tổng CPU, số Pod…) — vượt thì request bị từ chối (đây là chặng 5).</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Quyền</span><span class="lz-t">Role + Binding</span><span class="lz-d">Role liệt kê động từ trên tài nguyên; RoleBinding gắn nó cho người/nhóm → quyết định chặng 2 (403 nếu thiếu).</span></div>
  <div class="lz-step"><span class="lz-k">Mặc định</span><span class="lz-t">LimitRange</span><span class="lz-d">Điền request/limit còn trống → chặng 3 (mutating).</span></div>
  <div class="lz-step"><span class="lz-k">Trần</span><span class="lz-t">ResourceQuota</span><span class="lz-d">Cộng dồn cả namespace, vượt thì từ chối → chặng 5 (validating).</span></div>
</div>
<h4>A2. Cho 13 request đi qua sáu chặng</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/02-duong-di.mjs</code></pre>
<p>Chương trình đọc <code>manifest-tot.yaml</code> để lấy chế độ phân quyền, đọc các tệp RBAC/LimitRange/quota/webhook, và <strong>gọi <code>openssl verify</code> thật</strong> cho từng chứng chỉ. Trước hết nhóm "bị chặn ở chặng 1–2" (yêu cầu 1–6):</p>
<div class="out">Yêu cầu 1: cuong (nhóm labflow-dev) — LIST pods (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3-6 admission] BỎ QUA — admission chỉ chạy với ghi (create/update/delete), không chạy với đọc
  → 200 đọc 0 Pod ở labflow

Yêu cầu 2: cuong (nhóm labflow-dev) — DELETE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho cuong delete pods ở labflow
  → 403 Forbidden: User "cuong" cannot delete resource "pods" in namespace "labflow"

Yêu cầu 3: không xuất trình gì — LIST pods (ns labflow)
  [1 xác thực] OK — user=system:anonymous nhóm=system:unauthenticated (ẩn danh (--anonymous-auth không tắt))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho system:anonymous list pods ở labflow
  → 403 Forbidden: User "system:anonymous" cannot list resource "pods" in namespace "labflow"

Yêu cầu 4: chứng chỉ do CA lạ ký — LIST pods (ns labflow)
  [1 xác thực] TỪ CHỐI — x509: unable to get local issuer certificate
  → 401 Unauthorized (dừng ở bước 1; phân quyền chưa được gọi)

Yêu cầu 5: chứng chỉ của cuong nhưng đã hết hạn — LIST pods (ns labflow)
  [1 xác thực] TỪ CHỐI — x509: certificate has expired
  → 401 Unauthorized (dừng ở bước 1; phân quyền chưa được gọi)

Yêu cầu 6: token của ci-bot — CREATE pods/ci-job (ns labflow)
  [1 xác thực] OK — user=system:serviceaccount:labflow:ci-bot nhóm=system:serviceaccounts,system:serviceaccounts:labflow,system:authenticated (bearer token)
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho system:serviceaccount:labflow:ci-bot create pods ở labflow
  → 403 Forbidden: User "system:serviceaccount:labflow:ci-bot" cannot create resource "pods" in namespace "labflow"</div>
<p>Đọc kỹ bốn điều: <strong>(a)</strong> yêu cầu 2 và 3 là <code>403</code> nhưng khác lý do — cuong được xác thực đầy đủ nhưng RBAC không có <code>delete</code>; còn <code>system:anonymous</code> vào được cửa 1 (ẩn danh bật mặc định) rồi bị RBAC chặn. <strong>(b)</strong> yêu cầu 4 và 5 là <code>401</code> và "phân quyền chưa được gọi" — chứng chỉ giả (CA lạ) có CÙNG tên cuong cũng vô dụng, vì danh tính đến từ chữ ký của CA, không từ tên. <strong>(c)</strong> chứng chỉ hết hạn chặn ở chặng 1 dù cuong có đủ quyền RBAC. <strong>(d)</strong> yêu cầu 6: token ServiceAccount hợp lệ nên qua chặng 1, nhưng ServiceAccount mới tạo hầu như không có quyền nào — 403 ở chặng 2. Giờ nhóm tới được admission:</p>
<div class="out">Yêu cầu 7: cuong — CREATE pods/web-1 (ns labflw)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] TỪ CHỐI — chế độ Node,RBAC: không luật nào cho cuong create pods ở labflw
  → 403 Forbidden: User "cuong" cannot create resource "pods" in namespace "labflw"

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] OK — pods 1/2, requests.cpu 100m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41721 (số của mô phỏng)
  → 201 Created pod/web-1

Yêu cầu 9: cuong — CREATE pods/web-2 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → TỪ CHỐI: ảnh "nginx:latest" dùng tag latest/không tag
  → 403 Forbidden: admission webhook "no-latest.policy.labflow.dev" denied the request

Yêu cầu 10: cuong — CREATE pods/web-3 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] OK — pods 2/2, requests.cpu 200m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41722 (số của mô phỏng)
  → 201 Created pod/web-3

Yêu cầu 11: cuong — CREATE pods/web-4 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev → cho qua
  [5 quota (cuối)] TỪ CHỐI — pods: đã dùng 2, yêu cầu thêm 1, giới hạn 2
  → 403 Forbidden: exceeded quota: labflow-quota, requested: pods=1, used: pods=2, limited: pods=2

Yêu cầu 12: cuong — CREATE pods/web-5 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] TỪ CHỐI — spec.containers[0].image: Required value
  → 422 Pod "web-5" is invalid: spec.containers[0].image: Required value

Yêu cầu 13: ops-lead (nhóm labflow-ops = cluster-admin) — CREATE pods/web-9 (ns labflw)
  [1 xác thực] OK — user=ops-lead nhóm=labflow-ops,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: ClusterRoleBinding labflow-ops-admin → cluster-admin
  [3 admission] NamespaceLifecycle: namespace "labflw" không tồn tại
  → 404 namespaces "labflw" not found</div>
<p>Điểm cần "à": yêu cầu 7 và 13 cùng gõ sai tên namespace (<code>labflw</code>) nhưng kết quả <em>khác nhau</em>. cuong nhận <code>403</code> vì anh ta không có quyền ở <code>labflw</code> — phân quyền chạy trước NamespaceLifecycle. ops-lead (cluster-admin) vượt chặng 2 và nhận <code>404 not found</code>. Hệ quả thực tế: <strong>lỗi 404 chỉ cho người đã đủ quyền thấy</strong>, và nếu bạn là admin mà quên đổi namespace, hãy nghi tên gõ sai. Yêu cầu 8 và 10 cho thấy LimitRanger điền <code>requests.cpu=100m</code> giúp pod qua quota <code>requests.cpu</code> — nếu namespace có quota CPU mà không có LimitRange, Pod không khai request sẽ bị từ chối. Yêu cầu 9 bị webhook từ chối ở chặng 5, yêu cầu 11 bị quota chặn (lúc này đã dùng 2/2 Pod), và yêu cầu 12 bị chặn ở chặng 4 trước khi tới webhook/quota — thứ tự đúng như bảng ở mục 2. (Trong mô phỏng tôi đặt quota ở cuối để một request bị từ chối ở bước trước không bị tính vào hạn mức; thông điệp lỗi do mô phỏng tự soạn theo dạng thường thấy, chữ chính xác của apiserver thật có thể khác.)</p>
<h4>A3. Webhook chết: Fail so với Ignore</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/03-webhook-chet.mjs</code></pre>
<div class="out">$ node chay/cka-1-2-apiserver/02-duong-di.mjs webhook.yaml chet 8
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
đọc từ manifest-tot.yaml: --authorization-mode=Node,RBAC ; ẩn danh BẬT (mặc định) ; webhook=webhook.yaml failurePolicy=Fail ; webhook ĐÃ CHẾT

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev KHÔNG TRẢ LỜI, failurePolicy=Fail → từ chối
  → 500 Internal Server Error: failed calling webhook "no-latest.policy.labflow.dev": connection refused

$ node chay/cka-1-2-apiserver/02-duong-di.mjs webhook-ignore.yaml chet 8
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/security/controlling-access/
đọc từ manifest-tot.yaml: --authorization-mode=Node,RBAC ; ẩn danh BẬT (mặc định) ; webhook=webhook-ignore.yaml failurePolicy=Ignore ; webhook ĐÃ CHẾT

Yêu cầu 8: cuong — CREATE pods/web-1 (ns labflow)
  [1 xác thực] OK — user=cuong nhóm=labflow-dev,system:authenticated (x509 (CN→user, O→nhóm))
  [2 phân quyền] OK — RBAC: RoleBinding labflow-dev-pods → Role labflow-dev-pods
  [3 mutating] ServiceAccount: serviceAccountName=default · LimitRanger: thêm requests.cpu=100m, limits.cpu=200m
  [4 schema] OK — đúng cấu trúc Pod
  [5 validating] webhook no-latest.policy.labflow.dev KHÔNG TRẢ LỜI, failurePolicy=Ignore → bỏ qua, cho qua
  [5 quota (cuối)] OK — pods 1/2, requests.cpu 100m/500m
  [6 ghi sổ] ghi vào etcd, revision → 41721 (số của mô phỏng)
  → 201 Created pod/web-1
</div>
<p>Cùng một yêu cầu hợp lệ (web-1, <code>nginx:1.27</code>); chỉ khác <code>failurePolicy</code>. <code>Fail</code> biến sự cố của MỘT dịch vụ phụ thành "cả namespace không tạo nổi Pod"; <code>Ignore</code> giữ cụm sống nhưng <em>chính sách không được thi hành</em> trong lúc webhook chết. Không có lựa chọn miễn phí: đó là quyết định rủi ro của đội bạn. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> đi sâu hơn.</p>
<h4>A4. Watch bằng server HTTP thật</h4>
<p>Cổng 21000, một "apiserver đồ chơi" bằng <code>node:http</code> (chỉ bắt chước định dạng và luật watch; bỏ qua xác thực, etcd, watch cache). Bốn kết nối watch mở sẵn; một lệnh POST duy nhất tạo Pod; các thành phần tự phản ứng bằng cách gọi HTTP:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/05-watch.mjs</code></pre>
<div class="out">SERVER THẬT trên 127.0.0.1:21000 nhưng chỉ là apiserver ĐỒ CHƠI (bắt chước định dạng watch), không phải kube-apiserver

Bước 1: 4 kết nối watch đang mở (scheduler, kubelet worker1, kubelet worker2, kubectl get -w)
Bước 2: "kubectl" gửi POST tạo Pod web-1 — việc duy nhất do người làm; mọi thứ sau đó do các thành phần tự phản ứng

Mỗi thành phần đã nhận gì (theo thứ tự nhận):
  scheduler (spec.nodeName=): 2 sự kiện
      ADDED web-1 rv=101 node="" phase=Pending
      DELETED web-1 rv=102 node=worker1 phase=Pending
  kubelet worker1 (spec.nodeName=worker1): 2 sự kiện
      ADDED web-1 rv=102 node=worker1 phase=Pending
      MODIFIED web-1 rv=103 node=worker1 phase=Running
  kubelet worker2 (spec.nodeName=worker2): 0 sự kiện
  kubectl get -w (mọi Pod): 3 sự kiện
      ADDED web-1 rv=101 node="" phase=Pending
      MODIFIED web-1 rv=102 node=worker1 phase=Pending
      MODIFIED web-1 rv=103 node=worker1 phase=Running

Số lệnh HTTP: 4 mở watch, 3 ghi (POST/PATCH), 0 đọc danh sách — không thành phần nào hỏi lại "có gì mới không?"

Bước 3: mất kết nối rồi nối lại với resourceVersion cũ (kubectl get -w ngắt ở rv=103)
  (đồ chơi) "etcd" nén lịch sử: chỉ còn giữ các thay đổi sau rv=110; rv hiện tại = 112
  watch với resourceVersion=103 → ERROR 410 Expired: lịch sử đã bị nén, phải LIST lại
  LIST lại: 4 Pod, resourceVersion=112 → watch tiếp từ đó
  sự kiện đầu tiên sau khi nối lại: ADDED web-5 rv=113 node="" phase=Pending</div>
<p>Nhìn bảng "mỗi thành phần nhận gì": scheduler nhận <code>ADDED</code> (Pod chưa có node) rồi <code>DELETED</code> — Pod rời khỏi bộ lọc <code>spec.nodeName=</code> nên với <em>watcher đó</em> nó "biến mất" (đây là hành vi của fieldSelector; Pod vẫn tồn tại). Đồ chơi lọc scheduler bằng <code>spec.nodeName=</code> để cho thấy hiệu ứng này; kube-scheduler thật theo dõi cả Pod đã có node. kubelet worker1 nhận <code>ADDED</code> đúng lúc Pod được gắn cho nó và <code>MODIFIED</code> khi nó báo Running; kubelet worker2 không nhận gì. Ba lệnh ghi, bốn kết nối watch, không một lần đọc danh sách. Cuối cùng là cú <code>410</code>: nối lại với số phiên bản cũ thì bị bảo "phải LIST lại". (Con số 103, 110, 112… chỉ là bộ đếm của chương trình đồ chơi, không phải số của etcd thật; chạy lại sẽ ra đúng chuỗi này vì trình tự được chương trình khoá chặt.)</p>
<h4>A5. Đối chiếu manifest apiserver</h4>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/04-manifest-kiem.mjs</code></pre>
<div class="out">ĐỐI CHIẾU TĨNH (không phải kube-apiserver thật) — đọc YAML rồi kiểm 6 loại lỗi; danh sách cờ chỉ gồm cờ bài này dạy

manifest-tot.yaml: 20 cờ → không thấy vấn đề nào trong 6 loại lỗi đã kiểm

manifest-hong.yaml: 20 cờ → 5 vấn đề
  ✗ 1. cờ --authorisation-mode không có trong danh sách; giống --authorization-mode (khoảng cách 1) → nghi gõ sai (apiserver sẽ không khởi động vì cờ lạ)
  ✗ 2. --client-ca-file=/etc/kubernetes/pki/ca.cert: tên tệp không có trong danh sách PKI của kubeadm (có phải ca.crt?)
  ✗ 3. --tls-private-key-file=/opt/pki/apiserver.key: đường dẫn không nằm dưới volumeMount nào (/etc/kubernetes/pki, /etc/ssl/certs) → trong container tệp không tồn tại
  ✗ 4. --etcd-servers=http://127.0.0.1:2379: dùng http nhưng đã đưa chứng chỉ client → etcd của kubeadm yêu cầu https
  ✗ 5. startupProbe gọi cổng 6444 nhưng --secure-port=6443 → probe luôn thất bại, kubelet giết container lặp đi lặp lại</div>
<p>Bộ đối chiếu chỉ biết 26 cờ của bài này; cờ lạ "giống" một cờ biết (khoảng cách gõ ≤ 3) thì báo nghi gõ sai, còn cờ khác hẳn chỉ nói "kiểm bằng <code>kube-apiserver --help</code>" — nó không phải trình kiểm hợp lệ của apiserver thật. Nó bắt được cả loại lỗi "đúng cú pháp YAML nhưng sai thực tế": đường dẫn không nằm dưới volume nào của container, probe gọi nhầm cổng.</p>
<h4>A6. Phân loại một tệp log mẫu</h4>
<p>Tệp <code>apiserver-mau.log</code> do <strong>tôi tự soạn</strong> theo dạng thông điệp thường thấy (không phải log chép từ cụm thật; chữ chính xác đổi theo phiên bản) để tập đọc; chương trình đếm theo mức và nhóm theo loại sự cố, kèm "việc đầu tiên" do bài đề xuất:</p>
<pre><code class="language-bash">node chay/cka-1-2-apiserver/06-log.mjs</code></pre>
<div class="out">PHÂN LOẠI LOG (chương trình thật chạy trên tệp log MẪU tự soạn, không phải log của cụm thật)
12 dòng, từ 03:00:01 tới 03:31:04; mức I=3 W=5 E=4 F=0; dòng không đọc được: 0
- admission webhook không trả lời (failurePolicy=Fail): 3 dòng (03:20:11 → 03:20:20)
    việc đầu tiên: kubectl get validatingwebhookconfigurations; Pod của webhook còn sống không; cân nhắc failurePolicy/namespaceSelector
- không nói chuyện được với etcd: 3 dòng (03:31:02 → 03:31:04)
    việc đầu tiên: crictl ps -a | grep etcd; log của etcd; đĩa và chứng chỉ etcd (bài 1.3)
- xác thực (401): chứng chỉ client hết hạn: 2 dòng (03:12:44 → 03:12:49)
    việc đầu tiên: kubeadm certs check-expiration; xem tệp kubeconfig nào đang dùng chứng chỉ cũ
- xác thực (401): token sai hoặc đã bị thu hồi: 1 dòng (03:13:01 → 03:13:01)
    việc đầu tiên: kiểm Secret/token của ServiceAccount hoặc kubeconfig của máy gọi</div>

<h4>B. Trên máy ảo kubeadm của bạn (loại 2: không có output trong bài)</h4>
<p><strong>B1 — Nhìn manifest thật.</strong> SSH vào máy control plane (tạm gọi <code>cp1</code>):</p>
<pre><code class="language-bash"># trên cp1: bốn static pod của control plane
sudo ls /etc/kubernetes/manifests
# xem các cờ chính của apiserver
sudo grep -E -e '--(authorization-mode|enable-admission-plugins|client-ca-file|etcd-servers|service-cluster-ip-range|secure-port)' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> lệnh <code>ls</code> liệt kê bốn tệp <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>; lệnh <code>grep</code> in ra các dòng cờ, trong đó <code>--authorization-mode=Node,RBAC</code>. <strong>Đạt khi:</strong> bạn tự chỉ ra mỗi cờ thuộc nhóm nào trong 9 nhóm ở mục 6 và đối chiếu với tệp <code>manifest-tot.yaml</code> của bài (cụm của bạn sẽ có thêm vài cờ).</p></div>
<p><strong>B2 — Sức khoẻ và danh tính.</strong></p>
<pre><code class="language-bash">kubectl get --raw='/livez?verbose'
kubectl get --raw='/readyz?verbose'
kubectl auth whoami</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> hai lệnh đầu in từng dòng kiểm tra có tiền tố <code>[+]</code> (đạt) và dòng cuối <code>livez check passed</code> / <code>readyz check passed</code>; lệnh thứ ba in tên người dùng và nhóm của kubeconfig hiện tại (với kubeconfig quản trị do kubeadm sinh sẽ thấy một tên và nhóm quản trị — nhóm cụ thể tuỳ bản kubeadm của bạn). <strong>Đạt khi:</strong> bạn thấy dòng "check passed" ở cả hai.</p></div>
<p><strong>B3 — Xem từng request của kubectl, và watch.</strong></p>
<pre><code class="language-bash">kubectl create namespace labflow
# cửa sổ 1: theo dõi Pod, in từng request
kubectl get pods -n labflow -w -v=6
# cửa sổ 2: tạo Pod rồi xoá
kubectl run web-1 --image=nginx:1.27 -n labflow
kubectl delete pod web-1 -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> ở cửa sổ 1 thấy dòng <code>GET https://…:6443/api/v1/namespaces/labflow/pods…</code> kèm mã <code>200 OK</code>, rồi một dòng GET khác có <code>watch=true</code>; khi Pod được tạo, các dòng trạng thái mới tự hiện ra (Pending → ContainerCreating → Running) mà bạn không bấm gì, và khi xoá thì thấy Terminating rồi biến mất. <strong>Đạt khi:</strong> bạn chỉ ra được dòng nào là LIST, dòng nào là WATCH.</p></div>
<p><strong>B4 — Tạo quyền rồi hỏi "tôi hỏi thay người khác".</strong></p>
<pre><code class="language-bash">kubectl create role labflow-dev-pods --verb=get,list,watch,create --resource=pods -n labflow
kubectl create rolebinding labflow-dev-pods --role=labflow-dev-pods --group=labflow-dev -n labflow
kubectl auth can-i create pods -n labflow --as=cuong --as-group=labflow-dev
kubectl auth can-i delete pods -n labflow --as=cuong --as-group=labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> hai lệnh <code>can-i</code> in lần lượt <code>yes</code> rồi <code>no</code> (đúng như Role ở bước A1: có <code>create</code>, không có <code>delete</code>). <strong>Đạt khi:</strong> bạn đoán đúng trước khi chạy và giải thích được <code>no</code> đến từ chặng 2.</p></div>
<p><strong>B5 — Đọc log apiserver theo cả hai cách.</strong></p>
<pre><code class="language-bash">kubectl -n kube-system logs kube-apiserver-cp1 --tail=30
# khi kubectl không dùng được (chạy trên cp1):
sudo crictl ps --name kube-apiserver
sudo crictl logs --tail=30 $(sudo crictl ps -q --name kube-apiserver)
sudo ls /var/log/pods | grep kube-apiserver</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> mỗi dòng log có dạng klog (chữ I/W/E đầu dòng, rồi ngày giờ, số luồng, tệp:dòng); hai cách cho nội dung giống nhau; thư mục dưới <code>/var/log/pods</code> có tên bắt đầu bằng <code>kube-system_kube-apiserver-cp1_</code> kèm mã Pod. Nếu <code>crictl</code> báo thiếu endpoint, đặt <code>runtime-endpoint</code> trong <code>/etc/crictl.yaml</code> (bài 1.1). <strong>Đạt khi:</strong> bạn tìm được ít nhất một dòng mức W hoặc E và nói nó thuộc nhóm nào trong bảng mục 8.</p></div>
<p><strong>B6 — Gây webhook chết và chữa (tuỳ chọn, trên cụm thử).</strong> Tạo cấu hình webhook trỏ tới dịch vụ không tồn tại, thử tạo Pod, rồi gỡ:</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-1-2-apiserver/webhook.yaml
kubectl run web-2 --image=nginx:1.27 -n labflow
kubectl delete validatingwebhookconfiguration policy-labflow
kubectl run web-2 --image=nginx:1.27 -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> lần <code>kubectl run</code> đầu thất bại với thông điệp chứa <code>failed calling webhook "no-latest.policy.labflow.dev"</code> (lý do cụ thể phụ thuộc cụm: không tìm thấy Service hay không kết nối được); sau khi xoá cấu hình, lần chạy thứ hai tạo Pod thành công. <strong>Đạt khi:</strong> bạn thấy cả thất bại lẫn thành công và giải thích được vì sao <code>namespaceSelector</code> trong <code>webhook.yaml</code> loại <code>kube-system</code> ra. Làm trên cụm thử, không làm trên cụm có người khác dùng.</p></div>

<h3>10. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<table><thead><tr><th>Hỏng</th><th>Triệu chứng</th><th>Cửa nào</th><th>Cơ chế nào chặn được, cơ chế nào không</th></tr></thead><tbody>
<tr><td>Chứng chỉ client hết hạn</td><td>kubectl: 401/<em>You must be logged in</em>, log apiserver: <em>Unable to authenticate</em></td><td>1</td><td>Cảnh báo sớm (bài 5.2) chặn được; RBAC không cứu được.</td></tr>
<tr><td>Webhook chết + failurePolicy: Fail</td><td>Không tạo nổi Pod; lỗi <em>failed calling webhook</em></td><td>5</td><td>namespaceSelector loại namespace hệ thống + timeout ngắn + chạy nhiều bản webhook; chọn Ignore là đổi rủi ro sang "chính sách bị bỏ".</td></tr>
<tr><td>Chứng chỉ phục vụ thiếu SAN (IP/tên đổi)</td><td>kubectl: <em>x509: certificate is valid for 10.96.0.1, not &lt;IP/tên&gt;</em> ngay lúc bắt tay TLS</td><td>trước 1</td><td>Kiểm bằng <code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code>; cấp lại chứng chỉ với SAN đúng (bài 5.2).</td></tr>
<tr><td>Gõ sai một cờ trong manifest</td><td>kubectl connection refused sau khi sửa tệp</td><td>trước 1</td><td>Sao lưu + đối chiếu trước khi lưu; sau khi lưu chỉ crictl/journalctl cứu được.</td></tr>
<tr><td><code>--authorization-mode=AlwaysAllow</code> hoặc cấp thêm quyền cho <code>system:unauthenticated</code> (ngoài <code>system:public-info-viewer</code> mặc định chỉ cho đọc /livez, /readyz, /healthz, /version)</td><td>Không có triệu chứng — đó mới nguy hiểm</td><td>2</td><td>Rà RBAC định kỳ; đây là việc của chương 5 và của khoá bảo mật cụm (sẽ học kỹ ở cloud-container-security).</td></tr>
<tr><td>etcd chậm/đầy/chết</td><td>apiserver báo lỗi kết nối hoặc timeout tới etcd; mọi ghi chậm hoặc lỗi</td><td>6</td><td>Giám sát đĩa etcd và sao lưu (chương 4). Admission không thấy được lỗi này.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng admission là "bảo hiểm" cho mọi sai sót.</strong> Admission chặn cái nó được lập trình để chặn — nó không biết ảnh của bạn chạy được hay không. Ví dụ thật của cuongthai.com: ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) — build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Webhook "không dùng :latest" hoàn toàn vô tác dụng ở đây: tag ảnh hợp lệ, cấu trúc đúng. Thứ chặn được loại lỗi này là chốt kiểm trước khi đẩy ảnh, và về sau là readiness probe cùng cập nhật cuốn chiếu (khoá kubernetes) — control plane chỉ thi hành đúng cái bạn khai.</p></div>
<p><strong>Chuyện webhook tự khoá</strong> là hệ quả trực tiếp của thiết kế (apiserver gọi ra ngoài), được tài liệu admission webhook mô tả và dặn cẩn trọng: đừng để webhook chặn chính thứ nó cần để sống. Danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> tập hợp các sự cố Kubernetes có thật do chính các đội kể lại — nên đọc vài chuyện để thấy vì sao "một thay đổi nhỏ ở control plane" cần quy trình thay đổi.</p>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com không có apiserver — nhưng có <em>đúng dây chuyền đó</em>, chỉ nhỏ hơn. Nginx và Express lo "ai là ai" (JWT) và "được làm gì" (guard); Prisma kiểm schema; tầng nghiệp vụ là "admission". Còn <strong>ai được phép deploy</strong> thì đơn giản hơn nhiều: ai SSH được vào VPS và chạy <code>deploy-nha.sh</code> là deploy được — một người, một cửa, không RBAC, không audit "ai làm gì" ngoài lịch sử shell và Git. Sự cố 23/09/2026 (script đẩy HEAD lúc đẩy chứ không phải đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub) được sửa bằng cách chốt SHA ngay từ đầu — tức là tự cài một "chặng validating" nhỏ vào script.</p>
<div class="callout ok"><p><strong>Khi nào một VPS + script là đủ?</strong> Khi người vận hành là một hai người tin nhau, và "ai làm gì" nằm gọn trong đầu họ. <strong>Khi nào cần một cửa như apiserver?</strong> Khi nhiều đội dùng chung hạ tầng và mỗi đội chỉ nên đụng phần của mình (RBAC), khi cần bằng chứng "ai đã tạo/xoá cái này lúc mấy giờ" (audit), và khi muốn <em>chặn chính sách trước lúc ghi</em> thay vì dọn sau (admission). Đó là lý do mọi thứ đi qua một cửa, không phải do Kubernetes thích phức tạp.</p></div>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Hai đường sửa cờ — biết cả hai:</strong> (1) <em>Sửa tay</em> <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên node: nhanh, dùng khi khẩn cấp và trong phòng thi CKA (bài 13 Tác vụ A làm đúng đường này). (2) <em>Nguồn gốc trong Git</em>: cờ khai trong <code>extraArgs</code> của ClusterConfiguration (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), có người duyệt. Nhưng <strong>sửa <code>extraArgs</code> trong Git không tự đổi manifest đang chạy</strong>: phải sinh lại manifest bằng <code>kubeadm init phase control-plane apiserver --config &lt;tệp&gt;</code> trên từng control plane, <strong>và</strong> đưa cùng thay đổi đó vào ConfigMap <code>kubeadm-config</code> trong <code>kube-system</code>. <code>kubeadm upgrade</code> (chương 3) sinh manifest từ ConfigMap này, không phải từ tệp Git: <strong>cờ nào không có trong ConfigMap sẽ mất khi nâng cấp</strong>, dù bạn sửa tay hay chỉ ghi trong Git. Sửa tay xong phải ghi lại vào cả Git lẫn ConfigMap.</li>
<li><strong>Change request:</strong> sửa manifest apiserver là khởi động lại apiserver; làm theo lịch, từng control plane một (cụm có nhiều control plane thì apiserver còn lại vẫn phục vụ), có kế hoạch quay lui.</li>
<li><strong>Cảnh báo:</strong> hạn chứng chỉ, tỉ lệ 401/403 bất thường, webhook không trả lời, độ trễ của apiserver tới etcd — vào hệ thống giám sát chứ không chờ người dùng báo.</li>
<li><strong>Webhook của đội nền tảng:</strong> luôn <code>namespaceSelector</code> loại namespace hệ thống, chạy nhiều bản, có runbook "webhook chết thì gỡ cấu hình thế nào" kèm quyền khẩn cấp ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> bạn không sửa được cờ của apiserver hay đọc manifest; nhà cung cấp lo chạy và nâng cấp nó. Bạn vẫn lo RBAC, webhook/chính sách của mình, và đọc log do nhà cung cấp trả ra — nên cần hiểu chặng nào đã chặn.</li>
<li><strong>Intern DevOps ở FPT Software — tuần đầu:</strong> thường được cấp quyền đọc vào cụm của dự án; câu "vì sao tôi bị 403" hoặc "vì sao pod của tôi không được tạo" sẽ hỏi bạn đầu tiên, và bảng mã trạng thái ở mục 2 là cách nhanh nhất để biết hỏi ai (đội cấp quyền hay đội viết chính sách). Cách tổ chức khác nhau theo dự án; đây là mô tả định tính.</li>
</ul>

<h3>13. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ A — apiserver không dậy (8–10 phút).</strong> Một đồng nghiệp sửa <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên <code>cp1</code> và từ đó <code>kubectl</code> báo <em>connection refused</em>. Tìm lỗi và sửa để <code>kubectl get nodes</code> chạy lại. Để tự tạo đề trên VM lab, đổi <code>--authorization-mode</code> thành <code>--authorisation-mode</code> (sao lưu trước!). Lời giải từng lệnh:</p>
<pre><code class="language-bash"># 1) apiserver có container nào không? (-a: cả container đã thoát)
sudo crictl ps -a --name kube-apiserver
# 2) đọc lý do thoát của container gần nhất
sudo crictl logs $(sudo crictl ps -a -q --name kube-apiserver | head -1)
# 3) nếu không có container: kubelet đã báo gì khi dựng static pod?
sudo journalctl -u kubelet --since "15 min ago" | grep -i apiserver | tail -20
# 4) sao lưu RA NGOÀI thư mục manifests rồi sửa
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/kube-apiserver.yaml.bak
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml
# 5) chờ kubelet dựng lại, kiểm
sudo crictl ps --name kube-apiserver
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> bước 2 in một thông điệp lỗi nêu cờ lạ (dạng <em>unknown flag</em>) hoặc tệp không mở được; sau bước 5 container <code>kube-apiserver</code> ở trạng thái Running và <code>kubectl get nodes</code> liệt kê các node. <strong>Đạt khi:</strong> làm xong trong ~10 phút và bản sao lưu không nằm trong thư mục manifests.</p></div>
<p><strong>Tác vụ B — "tại sao tôi bị 403?" (5 phút).</strong> Người dùng <code>cuong</code> (nhóm <code>labflow-dev</code>) báo không xoá được Pod ở namespace <code>labflow</code>. Xác định có phải thiếu quyền và cho phép <em>chỉ</em> đọc + tạo Pod, không cho xoá. Gợi ý: nhìn bước B4 ở mục 9 — dùng <code>kubectl auth can-i … --as=cuong --as-group=labflow-dev</code> để kiểm trước và sau; <code>kubectl create role … --verb=get,list,watch,create</code> rồi <code>create rolebinding</code>. <strong>Đạt khi:</strong> <code>can-i create pods</code> ra <code>yes</code> và <code>can-i delete pods</code> ra <code>no</code>.</p>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Kể đường đi của một lệnh <code>kubectl apply</code> tới khi nó nằm trong etcd."</strong><br>Mẫu: kubectl gửi một request HTTPS tới kube-apiserver; apiserver xác thực (ai), phân quyền (được làm không — RBAC), chạy admission (mutating rồi validating), kiểm schema, rồi ghi vào etcd; sau đó phát sự kiện cho ai đang watch.<br><em>Đào sâu:</em> "Lệnh <code>kubectl get</code> có đi qua admission không?" — Không; admission chỉ chạy khi ghi.<br><em>Lỗi hay gặp:</em> nói kubectl ghi thẳng vào etcd, hoặc quên mất admission.</p>
<p><strong>Câu 2 (fresher/1 năm): "401 và 403 khác nhau thế nào? Gặp mỗi cái thì kiểm gì?"</strong><br>Mẫu: 401 là chưa nhận ra bạn — kiểm chứng chỉ/token/kubeconfig và hạn; 403 là nhận ra rồi nhưng không đủ quyền — kiểm Role/RoleBinding, hoặc đọc thông điệp xem có phải webhook/quota từ chối.<br><em>Đào sâu:</em> "Request không kèm thông tin gì thì sao?" — Nếu bật ẩn danh thì thành <code>system:anonymous</code> và thường nhận 403; token SAI thì 401.<br><em>Lỗi hay gặp:</em> sửa RBAC khi thật ra chứng chỉ đã hết hạn.</p>
<p><strong>Câu 3 (1–2 năm): "Webhook admission chết thì chuyện gì xảy ra, và bạn thiết kế thế nào để không tự khoá cụm?"</strong><br>Mẫu: tuỳ <code>failurePolicy</code> — mặc định <code>Fail</code> thì request khớp bị từ chối; thiết kế: loại namespace hệ thống và namespace của chính webhook bằng namespaceSelector, đặt timeout ngắn, chạy nhiều bản, và có sẵn cách gỡ cấu hình webhook khi khẩn cấp.<br><em>Đào sâu:</em> "Vì sao không để <code>Ignore</code> cho chắc?" — vì khi webhook chết chính sách bị bỏ qua, một kẻ xấu có thể lợi dụng; chọn theo mức quan trọng của chính sách.<br><em>Lỗi hay gặp:</em> không biết webhook chạy ở chặng nào, hoặc quên rằng webhook cũng là một Pod chịu cùng admission.</p>
<p><strong>Câu 4 (3+ năm): "Vì sao scheduler, kubelet, controller đều chỉ nói chuyện với apiserver bằng watch? apiserver chạy nhiều bản thì sao? Điều gì xảy ra khi một watcher bị lỡ lịch sử?"</strong><br>Mẫu: watch cho thông báo đẩy thay vì hỏi liên tục; một điểm kiểm quyền/audit và một điểm duy nhất đụng etcd; apiserver không giữ trạng thái nên chạy nhiều bản sau bộ cân bằng tải, client có thể nối vào bản nào cũng được. Lỡ lịch sử (resourceVersion cũ bị nén) thì nhận 410 và client phải LIST lại rồi WATCH tiếp.<br><em>Đào sâu:</em> "LIST lại hàng vạn đối tượng đồng loạt có hại gì?" — tải đột biến lên apiserver/etcd; vì vậy có cơ chế bảo vệ quá tải của apiserver (API Priority and Fairness) và bộ nhớ đệm watch.<br><em>Lỗi hay gặp:</em> nghĩ kubelet "hỏi thăm apiserver mỗi giây".</p>

<h3>15. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Sao lưu và chăm sóc etcd — nơi chặng 6 ghi vào: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a>.</li>
<li>Scheduler chọn node, controller sửa lệch, kubelet và static pod: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>.</li>
<li>Chứng chỉ, kubeconfig cho người dùng, RBAC quản trị, audit và mã hoá Secret: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>–<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>.</li>
<li>Admission chi tiết, webhook và ValidatingAdmissionPolicy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; quota và LimitRange: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>.</li>
<li>Gỡ lỗi khi apiserver không dậy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li>Đọc log trong Kubernetes theo cách đã học: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A đến Z · 13.2</a>; đọc <code>journalctl</code>: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux &amp; Bash · 10.3</a>.</li>
<li>Bảo mật cụm sâu (RBAC kiểm toán, chính sách admission mở rộng) sẽ học kỹ ở <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (khoá đang soạn).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-1-2-apiserver/00-sinh.mjs</code> rồi <code>02-duong-di.mjs</code>. Trong <code>cases.yaml</code> thêm một request mới (id 14): cuong <code>create</code> pod <code>web-6</code> với <code>image: "nginx:1.27"</code> ở namespace <code>labflow</code>; trước khi chạy, <strong>đoán</strong> nó dừng ở chặng nào và mã gì (gợi ý: nhớ quota <code>pods: "2"</code>).</li>
<li>Mở <code>quota.yaml</code>, đổi <code>pods: "2"</code> thành <code>"4"</code>, chạy lại <code>02-duong-di.mjs</code> và xem yêu cầu 11 và 14 đổi kết quả thế nào (chạy lại <code>00-sinh.mjs</code> sẽ ghi đè <code>quota.yaml</code>).</li>
<li>Chạy <code>04-manifest-kiem.mjs</code>; tự sửa <code>manifest-hong.yaml</code> từng lỗi một cho tới khi bộ đối chiếu báo "không thấy vấn đề nào".</li>
<li>(Máy ảo của bạn) làm B1–B3: ghi lại bằng lời dòng nào trong output của <code>-v=6</code> là LIST và dòng nào là WATCH.</li>
</ol><p><strong>Đạt khi:</strong> bạn nói đúng chặng và mã trạng thái của request mới <em>trước</em> khi chạy, và <code>04-manifest-kiem.mjs</code> in "không thấy vấn đề nào" cho cả hai tệp.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kube-apiserver (máy chủ API)</span><span class="v">Cổng duy nhất vào cụm: xác thực, phân quyền, admission, rồi ghi etcd.</span></div>
  <div class="kv"><span class="k">Authentication / xác thực</span><span class="v">Chặng 1: bạn là ai (chứng chỉ x509, token, ẩn danh). Sai → 401.</span></div>
  <div class="kv"><span class="k">Authorization / phân quyền</span><span class="v">Chặng 2: bạn được làm gì (Node, RBAC). Không ai cho phép → 403.</span></div>
  <div class="kv"><span class="k">Admission controller (bộ kiểm soát tiếp nhận)</span><span class="v">Mã chạy sau phân quyền, trước khi ghi: mutating sửa, validating đồng ý hoặc từ chối.</span></div>
  <div class="kv"><span class="k">Webhook</span><span class="v">Dịch vụ HTTPS của bạn mà apiserver gọi ra để hỏi ý kiến; <code>failurePolicy</code> quyết định xử lý khi nó không trả lời.</span></div>
  <div class="kv"><span class="k">Watch (theo dõi)</span><span class="v">Kết nối HTTP dài, apiserver đẩy từng thay đổi (ADDED/MODIFIED/DELETED) về cho thành phần đang theo dõi.</span></div>
  <div class="kv"><span class="k">resourceVersion (số phiên bản tài nguyên)</span><span class="v">Mốc trong sổ cái; LIST trả mốc hiện tại, WATCH bắt đầu từ mốc đó; quá cũ thì nhận 410 Gone.</span></div>
  <div class="kv"><span class="k">klog</span><span class="v">Định dạng log của các thành phần Kubernetes: mức I/W/E/F, ngày giờ, tệp:dòng, thông điệp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi request đi sáu chặng: xác thực → phân quyền → admission mutating → kiểm schema → admission validating → ghi etcd; admission chỉ chạy với thao tác ghi.</li>
<li>Mã trạng thái cho biết cửa nào đóng: 401 = chưa nhận ra bạn, 403 = không có quyền hoặc bị admission từ chối, 404 do namespace chỉ hiện khi đã qua phân quyền, 422 = sai schema.</li>
<li>Cờ trong manifest static pod điều khiển từng cửa; gõ sai một ký tự hoặc trỏ sai đường dẫn là apiserver không dậy — sao lưu bản gốc ra ngoài thư mục manifests trước khi sửa.</li>
<li>Webhook mặc định fail-closed: loại namespace hệ thống bằng namespaceSelector, đặt timeout, chạy nhiều bản; <code>Ignore</code> đổi rủi ro sang "chính sách bị bỏ qua".</li>
<li>Thành phần chỉ nói chuyện với apiserver bằng LIST + WATCH; lịch sử có hạn, quá cũ thì 410 và phải LIST lại.</li>
<li>Khi kubectl chết: crictl logs rồi journalctl -u kubelet; đọc log klog theo mức E/W trước.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/controlling-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Controlling Access to the Kubernetes API</span><span class="lc-sub">Trang chính thức mô tả các chặng xác thực → phân quyền → admission — nền của mục 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Authentication</span><span class="lc-sub">Chứng chỉ x509, token, ẩn danh và ý nghĩa của 401 — nền của mục 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Admission Controllers Reference</span><span class="lc-sub">Danh sách plugin, hai pha mutating/validating, plugin bật sẵn — nền của mục 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control (webhooks)</span><span class="lc-sub">failurePolicy, timeout, namespaceSelector và cảnh báo về webhook tự khoá — mục 5 và 10.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">watch, resourceVersion, fieldSelector và "410 Gone" — nền của mục 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" target="_blank" rel="noopener">
  <span class="lc-ico">🏳️</span>
  <span class="lc-body"><span class="lc-title">kube-apiserver (reference)</span><span class="lc-sub">Danh sách đầy đủ các cờ của apiserver — tra khi gặp cờ lạ trong manifest.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Cảnh báo về tệp sao lưu trong thư mục manifests và cách kubelet quét thư mục.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/quick-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">kubectl Quick Reference — output verbosity</span><span class="lc-sub">Các mức -v của kubectl (6 hiện URL, 8 hiện nội dung, 9 không cắt).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes có thật do các đội kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bốn cửa kiểm của apiserver ở mức người dùng cụm — bài này mở sâu từng cửa.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "1.3 — etcd: the cluster's only source of truth, Raft and quorum|||1.3 — etcd: nguồn sự thật duy nhất của cụm, Raft và quorum",
      slug: "cka-1-3-etcd",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở cuốn sổ cái của cụm: etcd lưu khoá–giá trị có revision, Raft bầu leader và nhân bản log, vì sao quorum là 3 hoặc 5 chứ không phải 4, mất quorum thì cụm ra sao — kèm mô phỏng chạy thật, PKI openssl và lệnh etcdctl cho máy ảo kubeadm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · etcd</span>
<h2>etcd is the cluster's single ledger: versioned writes, a Raft-elected leader, and work only while a majority is alive</h2>
<p class="lead">Lesson 1.2 showed that every request passes through kube-apiserver before anything is "written in the book". This lesson opens the <strong>book</strong>: how etcd stores data (a key-value store with <em>versions</em>), how its members agree with each other (the <strong>Raft</strong> algorithm and its <em>leader</em> election), why the member count must be <strong>3 or 5, not 4</strong>, and what happens when the cluster <strong>loses quorum</strong> — with real simulations and commands to inspect etcd on your own virtual machines.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-3-etcd/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-3-etcd/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: etcd is the distributed key-value store holding <strong>all cluster state</strong> (Nodes, Pods, Deployments, Secrets, RBAC rules…); only kube-apiserver writes to etcd; quorum is the majority <code>floor(N/2)+1</code>, so 3 members survive losing 1, 5 survive losing 2, and an even number is no better than the odd number below it; Secrets in etcd are <strong>not encrypted by default</strong> — base64 is just a way of writing text.</p></div>
<p>We keep the old picture: the control plane is the <strong>building's management office</strong>, kube-apiserver is the single front desk, and <strong>etcd is the master ledger in the safe</strong>. Lose the ledger and you lose the building, so the ledger needs several copies and a backup stored elsewhere. Lesson 0.2 gave you the <em>rule</em> ("choose 3 or 5"). This lesson explains <em>why</em>, so you do not have to memorise it, and what to do when the rule is broken:</p>
<ul>
<li><strong>A versioned key-value store</strong> — every write bumps a global counter called the <em>revision</em>; that very number powers the watch, safe transactions and history from lesson 1.2 (<code>resourceVersion</code>, <code>410 Gone</code>);</li>
<li><strong>Raft elects a leader</strong> — at any moment exactly ONE member accepts writes; if it dies the group elects another;</li>
<li><strong>Quorum</strong> — why 3 or 5, not 2, 4 or 6;</li>
<li><strong>Losing quorum</strong> — what stops, what keeps running, and the way out.</li>
</ul>
<p>The main analogy of the lesson: etcd is a <strong>council voting by majority</strong>. The chair (the leader) reads a resolution and enters it in the book only once <em>more than half</em> of the members have copied it. A council of 3 can meet with 1 absent; with 2 absent it is paralysed — but <strong>the book is not lost</strong>, nobody can simply add new entries for now.</p>
<p>About depth: this lesson teaches enough to operate and debug. Proofs of why Raft is correct, and its relatives (Paxos…), come in the course <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems — Raft: electing a leader, replicating the log, safety</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">etcd, ZooKeeper and consensus in the wild</a> (both still being written).</p>

<h3>2. What etcd is: a key-value store with versions</h3>
<p>etcd is a <strong>key-value store</strong>: you give it a <em>key</em> (a string of bytes) and a <em>value</em>, and later ask for it back by key. There are no tables, no SQL, no relations between keys. What looks like a "directory" (<code>/registry/pods/default/web</code>) is only a <strong>naming convention</strong>: etcd sees a flat sequence of bytes and lets you read by <em>prefix</em> (every key starting with <code>/registry/pods/</code>).</p>
<p>What separates etcd from a <code>Map</code> in Node.js is <strong>versions</strong> (this storage style is called MVCC — multi-version concurrency control). etcd v3 keeps one global counter called the <strong>revision</strong>, increased by 1 after every successful write (create, update, delete, transaction) — to any key. Each key also remembers three numbers:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">create_revision</span><span class="v">The revision at which this key was CREATED (or re-created after a delete).</span></div>
  <div class="kv"><span class="k">mod_revision</span><span class="v">The revision of the most recent MODIFICATION of this key. This is the number used to detect "someone just changed it before me".</span></div>
  <div class="kv"><span class="k">version</span><span class="v">How many times this key has been modified since it was created (1 on the first write). Unrelated to the global revision.</span></div>
</div>
<p>The program <code>03-mvcc.mjs</code> below <strong>simulates</strong> exactly those three numbers (rules from the etcd <em>data model</em> page; it skips Raft, disk and leases). Notice that the global revision rises even when you write to ANOTHER key — the key <code>web</code> changed only at revisions 1, 3 and 5, so <code>version=3</code> although the store is at revision 5:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/03-mvcc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/learning/data_model/ ; bỏ qua Raft, đĩa, lease

--- 1. Mỗi lần ghi (của BẤT KỲ khoá nào) tăng revision toàn cục ---
put /registry/pods/default/web (tạo)        ⇒ revision 1
put /registry/configmaps/default/cfg ⇒ revision 2
put /registry/pods/default/web (đổi ảnh lần 1) ⇒ revision 3
put /registry/secrets/default/db ⇒ revision 4
put /registry/pods/default/web (đổi ảnh lần 2) ⇒ revision 5
get /registry/pods/default/web
    giá trị=image=nginx:1.29  create_revision=1  mod_revision=5  version=3
  (revision toàn cục của kho bây giờ: 5; khoá web chỉ bị đổi ở revision 1, 3, 5 ⇒ version=3)

--- 2. Đọc quá khứ: get --rev ---
get /registry/pods/default/web --rev=1
    giá trị=image=nginx:1.27  create_revision=1  mod_revision=1  version=1
get /registry/pods/default/web --rev=3
    giá trị=image=nginx:1.28  create_revision=1  mod_revision=3  version=2
get /registry/pods/default/web --rev=4
    giá trị=image=nginx:1.28  create_revision=1  mod_revision=3  version=2</div>
<p>Keeping history has three uses — and Kubernetes uses all three every day:</p>
<ul>
<li><strong>Reading the past</strong>: <code>get --rev=3</code> returns the value at revision 3. Note that <code>--rev=4</code> returns the revision-3 version, because the key had not changed since.</li>
<li><strong>Watch</strong>: "give me every change under this prefix since revision N". This is exactly how the scheduler, kubelet and the controllers follow the apiserver in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a>: the apiserver turns their <code>watch</code> into an etcd watch.</li>
<li><strong>Safe transactions (optimistic concurrency)</strong>: "write only if the key's <code>mod_revision</code> is still the number I read". This is what stops two people editing at once:</li>
</ul>
<div class="out">--- 6. Tranh chấp ghi đồng thời: giao dịch "chỉ ghi nếu mod_revision còn đúng" ---
Hai client cùng đọc /registry/pods/default/web: cả hai thấy mod_revision=5 (apiserver gọi đó là resourceVersion)
Client A ghi trước: THÀNH CÔNG — revision toàn cục = 7
Client B ghi sau với bản đọc cũ: THẤT BẠI (mod_revision đã đổi) ⇒ apiserver trả cho B lỗi 409 Conflict
giá trị cuối cùng
    giá trị=image=nginx:1.30 (client A)  create_revision=1  mod_revision=7  version=4</div>
<p>In Kubernetes, the number you see in <code>metadata.resourceVersion</code> is currently taken from the etcd revision. Two people read the same Deployment, the second writes with the stale <code>resourceVersion</code>, and the apiserver returns <strong>409 Conflict</strong> ("the object has been modified; please apply your changes to the latest version and try again"). This mechanism is why two colleagues' <code>kubectl apply</code> do not silently overwrite each other.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating resourceVersion as a number you can compute with.</strong> The current docs (API Concepts) allow exactly one thing beyond equality: <em>ordering</em> two <code>resourceVersion</code> values <strong>of the same resource type</strong> (two Deployments, not a Pod and a Deployment), compared as decimal integers; Kubernetes 1.35+ guarantees this for built-in types and CRDs. Older docs called the string <em>opaque</em> (equality only), and that is still the rule for an extension API server whose value is not a decimal number. Everything else is off limits: do not add or subtract, do not build a value yourself, do not count changes from the gap between two numbers, do not compare across resource types — send the string back unmodified.</p></div>
<h4>History is not free: compaction and defragmentation</h4>
<p>Keeping every version forever fills the disk. So there is <strong>compaction</strong>: "drop every version older than revision N". Afterwards, reading an older revision fails with <em>required revision has been compacted</em>, and a watch starting at a dropped revision is cancelled — at the Kubernetes level you meet it as the <code>410 Gone</code> explained in lesson 1.2 (the client LISTs again, then watches on). In the example, after <code>compact 5</code>:</p>
<div class="out">--- 5. Compaction: bỏ lịch sử cũ để đĩa không phình; sau đó đọc rev cũ báo lỗi ---
compact 5
get /registry/pods/default/web --rev=3 ⇒ LỖI: required revision has been compacted (đã dọn tới revision 5)
get /registry/pods/default/web --rev=5 (còn đọc được)
    giá trị=image=nginx:1.29  create_revision=1  mod_revision=5  version=3
watch từ rev 2 ⇒ watch bị huỷ: compact_revision=5 &gt; revision yêu cầu 2
get /registry/pods/default/web --rev=99 ⇒ LỖI: required revision is a future revision</div>
<p>kube-apiserver calls compaction periodically (the API Concepts page says etcd keeps about 5 minutes of history by default). But compaction only <em>marks</em> free space inside the data file; the file does not shrink. To return disk space you must <strong>defragment</strong> each member. There is also a hard ceiling: etcd's <strong>space quota</strong> defaults to <strong>2 GiB</strong> (the <code>--quota-backend-bytes</code> flag; checked against the etcd "System limits" page, read on 09/12/2026, which suggests 8 GiB as a maximum) and kubeadm does not change it — open the etcd manifest in section 6; if the flag is absent, the cluster runs on the default. Once the data reaches the quota the cluster raises a <code>NOSPACE</code> alarm and is <strong>read- and delete-only</strong> (an error like <em>mvcc: database space exceeded</em>) until you compact, defragment and clear the alarm. This is the most common etcd incident. Real maintenance is taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">lesson 4.4</a>.</p>

<h4>How Kubernetes data sits in etcd</h4>
<p>kube-apiserver stores each object as one key following the convention <code>/registry/&lt;resource&gt;/&lt;namespace&gt;/&lt;name&gt;</code> (the <code>/registry</code> prefix is the default of the <code>--etcd-prefix</code> flag). The value of the built-in kinds is by default stored in a binary form (protobuf), not JSON — to the naked eye it looks like garbage, and the first bytes are <code>k8s</code> (you will check this yourself in step B4). The program <code>04-registry-secret.mjs</code> does two things: part (a) asks the <strong>real kubectl</strong> (client only, <code>--dry-run=client</code>) to generate a Secret and then decodes the base64; part (b) <strong>simulates</strong> the key naming convention:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/04-registry-secret.mjs</code></pre>
<div class="out">=== (a) Secret thật từ kubectl client — loại 1 (chạy thật) ===
$ kubectl create secret generic db-labflow --from-literal=password=mat-khau-gia-dinh-123 --namespace=labflow-dev --dry-run=client -o yaml
apiVersion: v1
data:
  password: bWF0LWtoYXUtZ2lhLWRpbmgtMTIz
kind: Secret
metadata:
  name: db-labflow
  namespace: labflow-dev

$ echo "bWF0LWtoYXUtZ2lhLWRpbmgtMTIz" | base64 -d
mat-khau-gia-dinh-123
⇒ ai đọc được giá trị này trong etcd (hoặc trong bản snapshot) là đọc được mật khẩu; base64 chỉ là cách viết, không có khoá nào.
…
=== (b) MÔ PHỎNG đường khoá trong etcd (quy ước, không đọc etcd thật) ===
Loại           Namespace    Tên             ⇒ khoá trong etcd
Pod            labflow-dev  web-7d9f        ⇒ /registry/pods/labflow-dev/web-7d9f
Secret         labflow-dev  db-labflow      ⇒ /registry/secrets/labflow-dev/db-labflow
ConfigMap      labflow-dev  app-config      ⇒ /registry/configmaps/labflow-dev/app-config
Deployment     labflow-dev  web             ⇒ /registry/deployments/labflow-dev/web
Namespace      (toàn cụm)   labflow-dev     ⇒ /registry/namespaces/labflow-dev
Node           (toàn cụm)   w1              ⇒ /registry/minions/w1
ClusterRole    (toàn cụm)   cluster-admin   ⇒ /registry/clusterroles/cluster-admin
Lease          kube-system  kube-scheduler  ⇒ /registry/leases/kube-system/kube-scheduler</div>
<p>Two things to remember from the output: (1) Nodes live under <code>minions</code> — a historical name that stuck around; (2) <strong>the password decodes with one <code>base64 -d</code> command</strong>. Anyone who can read etcd (or a snapshot) can read every Secret. Section 8 returns to this as a security problem.</p>

<h4>Inside one member: the WAL and the data file</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kube-apiserver (client)</span><span class="lz-v">Talks to etcd over gRPC on port 2379 using a client certificate (<code>apiserver-etcd-client</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">etcd API</span><span class="lz-v">Command groups: KV (put/get/delete/transactions), Watch, Lease (keys with a time limit).</span></div>
  <div class="lz-layer"><span class="lz-k">Raft</span><span class="lz-v">Hands writes to the leader, replicates them to the members, decides which entries are "committed" (section 3).</span></div>
  <div class="lz-layer"><span class="lz-k">WAL (write-ahead log)</span><span class="lz-v">Every Raft entry is written and <code>fsync</code>ed (forced onto the physical disk) BEFORE the member answers "received". Lives in <code>member/wal</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">MVCC store + data file</span><span class="lz-v">Committed entries are applied to the versioned store, kept in the file <code>member/snap/db</code> (a B+tree).</span></div>
</div>
<p>In a kubeadm cluster etcd's data directory is <code>/var/lib/etcd</code>, containing <code>member/wal</code> and <code>member/snap</code>. The flag <code>--snapshot-count</code> (10000 in the kubeadm manifest below) sets after how many committed transactions etcd takes an internal "Raft snapshot" (a point-in-time image of its state) to trim old WAL. <strong>Do not confuse</strong> it with <code>etcdctl snapshot save</code> in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a>: the former is etcd's own housekeeping, the latter is the backup you deliberately take and store elsewhere. Because every write waits for <code>fsync</code>, <strong>a slow disk = a slow etcd = a slow cluster</strong> (section 7).</p>
<p>If you have studied PostgreSQL this will feel familiar: PostgreSQL's WAL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2 — WAL and point-in-time recovery</a>) is also "write the journal to disk, then accept". The big difference: PostgreSQL has one node writing on one machine; etcd replicates that journal across several machines with Raft.</p>

<h3>3. Raft: members agree by electing a leader</h3>
<p>With several copies there must be a way for the group to agree on <strong>one order</strong> of writes, even when machines die or the network breaks. The algorithm etcd uses is <strong>Raft</strong> (Ongaro and Ousterhout, 2014 — "In Search of an Understandable Consensus Algorithm"; the title states the goal: understandability). The core idea: <strong>elect a leader, the leader decides the order, the others copy</strong>.</p>
<p>Each member is in one of three roles: <strong>follower</strong> — the default, only listens; <strong>candidate</strong> — asking for votes; <strong>leader</strong> — accepts writes and replicates. Time is divided into numbered <strong>terms</strong>; each term has at most one leader. A term is like the number of a meeting session: anyone who sees a higher number knows they are out of date.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A follower hears heartbeats</span><span class="lz-d">The leader sends "I am alive" messages regularly (heartbeat). A follower that receives them relaxes and resets its waiting clock.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Timeout → candidate</span><span class="lz-d">The election timeout passes with no word from a leader: increase the term by 1, vote for yourself, ask everyone for votes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Granting votes</span><span class="lz-d">Each member grants only ONE vote per term, and only to a candidate whose log is at least as up to date as its own.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Majority → leader</span><span class="lz-d">A candidate with more than half the votes becomes leader and sends a heartbeat immediately to stop any other election.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">A write: replicate the log</span><span class="lz-d">A client sends a write; the leader appends it to its own log, sends it to the followers, and waits for replies.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">More than half have it → commit</span><span class="lz-d">An entry present on a majority is "committed": it will never be lost from now on. The leader answers the client; followers learn of the commit at the next heartbeat.</span></div>
</div>
<p>The election timeout is chosen <strong>at random</strong> within a range, so that not everyone times out at once and splits the votes forever. etcd's defaults are a 100 ms heartbeat and a 1000 ms election timeout (flags <code>--heartbeat-interval</code>, <code>--election-timeout</code>; etcd's tuning page advises an election timeout many times the network round trip). The simulation <code>02-raft.mjs</code> uses ticks instead of milliseconds, keeping the same 1 : 10 ratio. <strong>It is a simulation</strong> of the rules in the Raft paper: it skips disk, snapshots, PreVote, membership changes and the real network. Here is the core of the vote rule and the commit rule, three excerpts quoted from the program (content unchanged, only line-broken and indented for readability):</p>
<pre><code class="language-javascript">upToDate(c, n) {
  const ln = n.log[this.last(n)];
  return c.lastTerm &gt; ln.term ||
    (c.lastTerm === ln.term &amp;&amp; c.lastIdx &gt;= this.last(n));
}

const ok = x.term === n.term &amp;&amp; (n.votedFor === null || n.votedFor === m.from) &amp;&amp; this.upToDate(x, n);

advance(n) {
  for (let i = this.last(n); i &gt; n.commit; i--) {
    if (n.log[i].term !== n.term) break;
    if (n.match.filter((m) =&gt; m &gt;= i).length &gt;= this.q) {
      this.say(&#96;&#36;{n.name} (leader) thấy mục #&#36;{i} "&#36;{n.log[i].cmd}" đã nằm trên &#36;{n.match.filter((m) =&gt; m &gt;= i).length}/&#36;{this.n} thành viên ≥ quorum &#36;{this.q} ⇒ COMMIT tới #&#36;{i}&#96;);
      n.commit = i; break;
    }
  }
}</code></pre>
<p>Names you have not met yet: <code>n</code> is the member under consideration; <code>c</code> is the candidate's vote request (<code>c.lastTerm</code>, <code>c.lastIdx</code> = the term and position of the last entry in the candidate's log); <code>this.last(n)</code> is the position of the last entry in <code>n</code>'s log; <code>this.q</code> is the quorum. <code>n.match</code> is an array kept by the <strong>leader</strong>: <code>n.match[i]</code> is the last log position the leader knows for sure that member <code>i</code> holds (the leader fills in its own slot when it appends an entry). So <code>n.match.filter((m) =&gt; m &gt;= i).length</code> counts how many members have received everything up to entry <code>i</code> — once that reaches <code>this.q</code>, entry <code>i</code> is committed.</p>
<p>Read those three excerpts: a candidate gets a vote only if its log is <strong>not older</strong> than the voter's; a member votes for one candidate per term; the leader commits an entry from <em>its own term</em> only once it is on ≥ quorum members. Now run it:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/02-raft.mjs</code></pre>
<p><strong>Scenario A</strong> — a 3-member cluster starts, elects a leader, writes one entry. Notice three things: the leader wins only with "2/3, need 2"; the first entry is an <em>empty entry</em> a new leader appends to settle older entries; and <strong>followers learn the commit later than the leader</strong> (commit=1 while the leader already has commit=2 — they catch up on the next heartbeat):</p>
<div class="out">=== A. Cụm 3 thành viên khởi động, bầu leader, ghi một mục ===
t=0101 m1 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=0103 m1 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 1
t=0105 m1 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #1
t=0133 client gửi "put /registry/pods/default/web" tới m1 (leader): ghi vào log của leader ở vị trí #2 — CHƯA commit
t=0135 m1 (leader) thấy mục #2 "put /registry/pods/default/web" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #2
  [trạng thái sau khi ghi]
    m1  leader    nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  follower  nhiệm kỳ 1  commit=1  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m3  follower  nhiệm kỳ 1  commit=1  log=[1:(mục rỗng) 1:put /registry/pods/default/web]</div>
<p><strong>Scenario B</strong> — the leader dies. The two remaining members are ≥ quorum 2, so after one timeout one of them becomes a candidate, moves to term 2, wins, and the cluster <strong>can still write</strong>. Old data is not lost because every committed entry already sits on a majority, and a majority always shares at least one member with the surviving majority:</p>
<div class="out">=== B. Leader chết: còn 2/3 ≥ quorum 2 ⇒ bầu leader mới, vẫn ghi được ===
t=0138 &gt;&gt;&gt; m1 CHẾT (giữ nguyên nhiệm kỳ + log đã ghi đĩa)
t=0263 m2 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=0265 m2 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 2
t=0267 m2 (leader) thấy mục #3 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #3
t=0295 client gửi "put /registry/pods/default/api" tới m2 (leader): ghi vào log của leader ở vị trí #4 — CHƯA commit
t=0297 m2 (leader) thấy mục #4 "put /registry/pods/default/api" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #4
  [còn 2 thành viên sống]
    m1  chết      nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]</div>
<div class="callout ok"><p><strong>The key idea — two majorities always touch.</strong> Among 5 members, any two groups of 3 share at least 1 member. So an entry that sits on a majority is present on at least one member of <em>every</em> later majority, and the rule "vote only for a candidate whose log is at least as new as mine" makes sure that member wins the election rather than being overlooked. All of Raft stands on that one sentence. It is also why <strong>two leaders cannot commit in two different network partitions</strong>: only one side has a majority.</p></div>
<p><strong>Scenario D</strong> proves it. A 5-member cluster is partitioned and the old leader is stuck on the minority side (2 members). A client can still write to the old leader — into its log — but that entry <strong>never commits</strong>, because it cannot reach 3 members. The majority side (3 members) elects a new leader in term 2 and commits a different entry at the very same position. When the network heals, the old leader sees the higher term, steps down to follower and <strong>deletes its uncommitted entry</strong> to follow the new leader's log. The simulation also enables <em>CheckQuorum</em>: a leader that cannot hear a majority steps down by itself (the line at t=0353):</p>
<div class="out">=== D. 5 thành viên, leader bị chia mạng ở phía thiểu số 2|3 ===
t=0151 m1 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0153 m1 đủ phiếu (3/5, cần 3) ⇒ LEADER của nhiệm kỳ 1
t=0155 m1 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #1
t=0183 client gửi "put /registry/secrets/default/db" tới m1 (leader): ghi vào log của leader ở vị trí #2 — CHƯA commit
t=0185 m1 (leader) thấy mục #2 "put /registry/secrets/default/db" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #2
t=0188 &gt;&gt;&gt; MẠNG BỊ CHIA: {m1,m2} | {m3,m4,m5}
t=0188 client gửi "put /registry/pods/default/ghost" tới m1 (leader): ghi vào log của leader ở vị trí #3 — CHƯA commit
t=0289 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0291 m3 đủ phiếu (3/5, cần 3) ⇒ LEADER của nhiệm kỳ 2
t=0293 m3 (leader) thấy mục #3 "(mục rỗng)" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #3
t=0353 m1 (leader) chỉ nghe được 2/5 thành viên &lt; quorum 3 ⇒ tự hạ xuống follower (CheckQuorum)
t=0465 m2 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0513 client gửi "put /registry/pods/default/real" tới m3 (leader): ghi vào log của leader ở vị trí #4 — CHƯA commit
t=0515 m3 (leader) thấy mục #4 "put /registry/pods/default/real" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #4
  [trước khi nối mạng]
    m1  follower  nhiệm kỳ 2  commit=2  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 1:put /registry/pods/default/ghost]
    m2  candidate nhiệm kỳ 2  commit=2  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 1:put /registry/pods/default/ghost]
    m3  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m4  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m5  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
t=0518 &gt;&gt;&gt; MẠNG NỐI LẠI
t=0522 m1 xoá mục xung đột #3 "put /registry/pods/default/ghost" (nhiệm kỳ 1) và các mục sau nó — theo log của leader
t=0522 m2 xoá mục xung đột #3 "put /registry/pods/default/ghost" (nhiệm kỳ 1) và các mục sau nó — theo log của leader
  [sau khi nối mạng]
    m1  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m2  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m3  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m4  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m5  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]</div>
<p>Operational lesson: <strong>"write succeeded" only means something when the leader reports a commit</strong>. etcd does not return "OK" for an entry that exists only on the leader. So a client never sees that "ghost" entry as real.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding members to make etcd faster.</strong> Only ONE leader accepts writes, and each write waits for a majority to answer. More members <em>increase fault tolerance</em> (up to a point) but <em>do not speed up writes</em>; they usually slow them down because more machines must answer. If the cluster is slow because of disk or network, fix the disk or network — do not add machines.</p></div>
<h4>Can a read be stale?</h4>
<p>By default etcd answers reads in the <strong>linearizable</strong> way (you always see the latest committed value): the member receiving the read must ask the leader once to be sure it is not out of date. The <code>etcdctl get</code> command has a <code>--consistency=s</code> flag for a <strong>serializable</strong> read: answered straight from the local copy, faster but possibly stale. Kubernetes has two similar read styles (served from the apiserver cache with <code>resourceVersion=0</code>, or a "most recent" read that must ask etcd) — enough for you to see why <code>kubectl get</code> sometimes shows data a few seconds late but usually only a few seconds late. Note that a read served from a cache <em>can go backwards</em>: with several kube-apiservers (HA), each keeps its own cache, so two consecutive <code>resourceVersion=0</code> reads may land on two different apiservers and the second may show an <em>older</em> version than the first. To be sure you see the latest data, do not set <code>resourceVersion=0</code> (the apiserver will then ask etcd). The full theory of consistency comes in the Distributed Systems course (<a href="/courses/distributed-systems/learn?lessonSlug=dist-5-3-mo-hinh">Linearizable, sequential, causal and eventual consistency</a> — being written).</p>

<h3>4. Quorum: why 3 or 5, not 4</h3>
<p>Quorum is the minimum number of members that must agree: <code>floor(n/2) + 1</code> — more than half. The number of dead members the cluster survives is <code>n − quorum</code>. Instead of trusting the formula, <strong>brute-force it</strong>: the program tries every set of dead members and counts. This is the exact excerpt from <code>01-quorum.mjs</code>:</p>
<pre><code class="language-javascript">const quorum = (n) =&gt; Math.floor(n / 2) + 1;

for (let n = 1; n &lt;= 7; n++) {
  const q = quorum(n);
  let maxOk = -1;
  for (let k = 0; k &lt;= n; k++) {
    let allOk = true;
    for (let mask = 0; mask &lt; 1 &lt;&lt; n; mask++) {
      let dead = 0; for (let i = 0; i &lt; n; i++) if (mask &gt;&gt; i &amp; 1) dead++;
      if (dead !== k) continue;
      if (n - dead &lt; q) { allOk = false; break; }
    }
    if (allOk) maxOk = k; else break;
  }</code></pre>
<pre><code class="language-bash">node chay/cka-1-3-etcd/01-quorum.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc: đa số = floor(n/2)+1 thành viên (etcd.io/docs/v3.5/faq/)

n  quorum  chịu_mất  vét_cạn(chịu được mọi tập chết ≤ k?)
1  1       0         chịu được tới 0 thành viên chết ✓ khớp công thức
2  2       0         chịu được tới 0 thành viên chết ✓ khớp công thức
3  2       1         chịu được tới 1 thành viên chết ✓ khớp công thức
4  3       1         chịu được tới 1 thành viên chết ✓ khớp công thức
5  3       2         chịu được tới 2 thành viên chết ✓ khớp công thức
6  4       2         chịu được tới 2 thành viên chết ✓ khớp công thức
7  4       3         chịu được tới 3 thành viên chết ✓ khớp công thức

Xác suất MẤT quorum trong cùng khoảng thời gian, giả định mỗi thành viên hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  n=1: 1.000e-2
  n=2: 1.990e-2
  n=3: 2.980e-4
  n=4: 5.920e-4
  n=5: 9.851e-6
  n=6: 1.955e-5
  n=7: 3.417e-7</div>
<p>Look at the "chịu_mất" (survives losing) column: 3 members survive losing <strong>1</strong>; 4 members <em>also</em> survive only 1; 5 survive 2; 6 again only 2. The 4th member raises the quorum from 2 to 3 — more machines must be alive for the cluster to work — but adds no room for dying. So you <strong>add a machine without adding fault tolerance</strong>. Worse: every machine you add is one more thing that can fail. The calculation below (ASSUMPTION: each machine fails independently with probability 1% in the same period — a number for computing, not a measurement) shows that a 4-member cluster <em>loses quorum more easily</em> than a 3-member one, by nearly a factor of two:</p>
<div class="out">Xác suất MẤT quorum trong cùng khoảng thời gian, giả định mỗi thành viên hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  n=1: 1.000e-2
  n=2: 1.990e-2
  n=3: 2.980e-4
  n=4: 5.920e-4
  n=5: 9.851e-6
  n=6: 1.955e-5
  n=7: 3.417e-7</div>
<p>You can recompute it yourself: for n=3, quorum is lost when ≥ 2 machines fail: <code>3·p²·(1−p) + p³ ≈ 2.98×10⁻⁴</code>; for n=4 (quorum 3) quorum is also lost at ≥ 2 failures: <code>6·p²·(1−p)² + 4·p³·(1−p) + p⁴ ≈ 5.92×10⁻⁴</code> — 6 ways to pick exactly 2 failed machines, 4 ways for exactly 3, 1 way for all 4. With p = 0.01: 5.88×10⁻⁴ + 3.96×10⁻⁶ + 1×10⁻⁸ ≈ 5.92×10⁻⁴, nearly double the 2.98×10⁻⁴ of n=3 (matching the n=3 and n=4 rows of the output above) because there are more ways to pick 2 failing machines out of 4. An odd number is always better value than the even number right after it.</p>
<p>Network partitions are even worse for even numbers. Scenario E: a 4-member cluster is split 2|2 — <strong>no side has 3 votes</strong>, the whole cluster is paralysed even though everybody is alive. Meanwhile a 3-member cluster split 2|1 lets the 2-member side keep quorum 2 and carry on. (Notice the candidates' terms keep climbing because everyone times out and asks for votes without success. <strong>Note:</strong> etcd ≥ 3.5 has PreVote, so the term does not shoot up; this is plain-Raft behaviour that the simulation (which dropped PreVote) exposes — do not hunt for a skyrocketing term on a real cluster in B7.)</p>
<div class="out">=== E. 4 thành viên bị chia đôi 2|2: không mảnh nào có 3 phiếu ===
t=0121 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 3 thành viên khác
t=0123 m3 đủ phiếu (3/4, cần 3) ⇒ LEADER của nhiệm kỳ 1
t=0125 m3 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 3/4 thành viên ≥ quorum 3 ⇒ COMMIT tới #1
t=0153 &gt;&gt;&gt; MẠNG BỊ CHIA: {m1,m2} | {m3,m4}
t=1653 (đã chạy 1500 tick im lặng) số leader hiện có: 0
  [cụm 4 thành viên chia 2|2]
    m1  follower  nhiệm kỳ 13  commit=1  log=[1:(mục rỗng)]
    m2  candidate nhiệm kỳ 13  commit=1  log=[1:(mục rỗng)]
    m3  follower  nhiệm kỳ 10  commit=1  log=[1:(mục rỗng)]
    m4  candidate nhiệm kỳ 10  commit=1  log=[1:(mục rỗng)]
  So sánh: cụm 3 thành viên chia 2|1 ⇒ số leader sau 600 tick: 1 (mảnh 2 thành viên có đủ quorum 2)</div>
<p>Also read the scenario table loaded from <code>ket-cum.yaml</code> (a file you can edit to add your own scenarios):</p>
<div class="out">Đọc ket-cum.yaml:
  - kind trên laptop (1 thành viên): còn 1/1 ≥ quorum 1 ⇒ bầu và ghi được
  - 3 thành viên, khoẻ: còn 3/3 ≥ quorum 2 ⇒ bầu và ghi được
  - 3 thành viên, chết 1: còn 2/3 ≥ quorum 2 ⇒ bầu và ghi được
  - 3 thành viên, chết 2: còn 1/3 &lt; quorum 2 ⇒ không bầu được leader, không ghi được
  - 4 thành viên, chết 1: còn 3/4 ≥ quorum 3 ⇒ bầu và ghi được
  - 4 thành viên, chết 2: còn 2/4 &lt; quorum 3 ⇒ không bầu được leader, không ghi được
  - 5 thành viên, chết 2: còn 3/5 ≥ quorum 3 ⇒ bầu và ghi được
  - 5 thành viên, chết 3: còn 2/5 &lt; quorum 3 ⇒ không bầu được leader, không ghi được
  - 4 thành viên, mạng chia đôi 2|2: mảnh 2|2: không mảnh nào đạt quorum 3 ⇒ KHÔNG ai ghi được
  - 5 thành viên, mạng chia 3|2: mảnh 3|2: mảnh 3 thành viên đủ quorum 3 ⇒ mảnh này vẫn bầu và ghi được; mảnh còn lại không ghi được</div>
<table><thead><tr><th>Members</th><th>Quorum</th><th>Survives losing</th><th>When to use</th></tr></thead><tbody>
<tr><td>1</td><td>1</td><td>0</td><td>Learning, kind on a laptop, test clusters. Lose the machine and you lose the cluster.</td></tr>
<tr><td>2</td><td>2</td><td>0</td><td><strong>Don't.</strong> Survives no failure, and adds one more machine that can break.</td></tr>
<tr><td>3</td><td>2</td><td>1</td><td>The most common in production: enough for most clusters.</td></tr>
<tr><td>4</td><td>3</td><td>1</td><td><strong>Don't.</strong> Same fault tolerance as 3 but more expensive and prone to a 2|2 split.</td></tr>
<tr><td>5</td><td>3</td><td>2</td><td>For clusters that must stay alive while one machine is in maintenance and still survive one more incident.</td></tr>
<tr><td>6, 7…</td><td>4…</td><td>2, 3…</td><td>Rare. Writes get slower; etcd's documentation suggests clusters are normally 3 or 5.</td></tr>
</tbody></table>
<h4>"What if…" when designing</h4>
<ul>
<li><strong>A 3-member cluster, one machine out for patching, and a second machine fails?</strong> Only 1/3 left — quorum lost. That is why you maintain machines <em>one at a time</em>, wait for the previous one to be healthy before touching the next, and why important clusters pick 5.</li>
<li><strong>3 members spread over 2 zones?</strong> Whichever zone holds 2 members takes quorum down with it. To survive losing a whole zone you need at least 3 zones, 1 member each (or 5 members split 2-2-1).</li>
<li><strong>A "stacked" kubeadm cluster (etcd on the same machine as the control plane)?</strong> Losing one control-plane machine loses a kube-apiserver <em>and</em> an etcd member at once. That belongs to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">lesson 2.5</a>.</li>
</ul>

<h3>5. Losing quorum: what happens to the cluster</h3>
<p>Scenario C continues from B: 3 members, one more dies, only 1/3 &lt; quorum 2 remains. The survivor keeps running as a candidate — its term keeps rising — but gathers no votes, and <strong>every write is refused</strong>. (Note: etcd ≥ 3.5 has PreVote, so the term does not shoot up; this is plain-Raft behaviour that the simulation exposes — on a real cluster in B7 do not wait for the term to skyrocket.) Then one member comes back, 2/3 is enough, the cluster elects a new leader, accepts writes again, and <strong>no committed entry is lost</strong>:</p>
<div class="out">=== C. Chết thêm một thành viên: còn 1/3 &lt; quorum 2 ⇒ không ai thắng được cuộc bầu ===
t=0300 &gt;&gt;&gt; m2 CHẾT (giữ nguyên nhiệm kỳ + log đã ghi đĩa)
t=1001 (đã chạy 700 tick im lặng) m3 vẫn là "candidate", nhiệm kỳ đã vọt lên 6 mà không có leader nào
t=1001 client gửi "put /registry/pods/default/db" tới m3: TỪ CHỐI — không phải leader
  [một mình còn sống]
    m1  chết      nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  chết      nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  candidate nhiệm kỳ 6  commit=3  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
--- Sống lại 1 thành viên đã chết (đủ 2/3 ≥ quorum) ---
t=1001 &gt;&gt;&gt; m1 SỐNG LẠI, bắt đầu là follower (nhiệm kỳ 1)
t=1053 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 7, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=1055 m3 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 7
t=1061 m3 (leader) thấy mục #5 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #5
t=1095 client gửi "put /registry/pods/default/db" tới m3 (leader): ghi vào log của leader ở vị trí #6 — CHƯA commit
t=1097 m3 (leader) thấy mục #6 "put /registry/pods/default/db" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #6
  [sau khi lấy lại quorum]
    m1  follower  nhiệm kỳ 7  commit=5  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api 7:(mục rỗng) 7:put /registry/pods/default/db]
    m2  chết      nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  leader    nhiệm kỳ 7  commit=6  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api 7:(mục rỗng) 7:put /registry/pods/default/db]</div>
<p>Losing quorum means <strong>writes pause</strong>, not that data is lost. This is the point newcomers confuse most. On a Kubernetes cluster, "writes pause" means the following (deduced from how Kubernetes is designed; you check it yourself in step B7):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl and every apiserver client</div><div class="lz-nsub">Reads/writes fail or hang until a timeout. The apiserver still runs but can no longer talk to etcd; its health check (<code>/readyz</code>) has an etcd line that fails.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pods ALREADY running on workers</div><div class="lz-nsub">Keep running. Containers do not need etcd to stay alive; the kubelet holds the pod descriptions it already received. That is why a stalled cluster often still serves applications.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Anything that NEEDS a write</div><div class="lz-nsub">Does not happen: no new Pods, no scaling, no rolling update, the ReplicaSet does not replace dead Pods, the HPA does not change replica counts, a failed node is not marked so its Pods get evicted.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">scheduler and controller-manager</div><div class="lz-nsub">They cannot write — not even to renew their "leader contract" (leader election uses a Lease object stored in etcd) — so they usually exit and are restarted by the kubelet. Details in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">When quorum returns</div><div class="lz-nsub">The cluster heals itself: reconcile loops run again and pull actual state toward desired state. Committed data is intact.</div></div></div>
</div>
<p>Picture it in the building: the council cannot meet ⇒ nobody signs new paperwork. But <strong>guests are still in their rooms and the lights are on</strong> — if someone spills a drink, nobody is there yet to clean it.</p>
<h4>A decision tree for etcd trouble</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">How many members are ALIVE?</span><span class="lz-d">Count with member list / endpoint status in step B2. If ≥ quorum remain the cluster can still write — move on to replacing the broken member.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Can the dead members come back?</span><span class="lz-d">Machine only switched off, network cut, process killed: restart it / reconnect it. By far the most common case, and it needs NO restore at all.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Is their disk intact?</span><span class="lz-d">Yes: bring the member back with its old data. No: the member is gone for good — if the cluster still has quorum, remove it and add a new member (<code>member remove</code>, <code>member add</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Quorum lost FOR GOOD?</span><span class="lz-d">Restore from the latest snapshot into a fresh data directory (lesson 4.3). Everything after the snapshot is LOST — which is why you need snapshots on a schedule.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">No snapshot at all?</span><span class="lz-d">The <code>--force-new-cluster</code> flag rebuilds a 1-member cluster from one surviving member's data. It is the last resort and may miss entries that member had not yet received. Read the etcd documentation carefully before using it.</span></div>
</div>
<div class="callout danger"><p><strong>Danger — a hasty restore loses data.</strong> When the cluster "hangs", the wrong reflex is to run <code>snapshot restore</code> immediately. But if all you needed was to switch one machine back on, restoring an old snapshot <em>overwrites newer state with older state</em>. Rule: <strong>diagnose first (how many members are alive, why did they die), restore last</strong>. The full restore is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a>, the drill in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "losing quorum means losing data".</strong> It does not. Committed data still sits on the disks of the remaining members, including members that are merely switched off. Data is truly lost only when a member's <em>disk</em> is gone and no other copy or backup exists. "Writes paused for now" and "data lost" have opposite remedies.</p></div>

<h3>6. Looking at etcd in a kubeadm cluster: manifest, ports, certificates</h3>
<p>On a kubeadm cluster etcd is a <strong>static pod</strong> (the kubelet runs it straight from a file, bypassing the front desk — explained in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">lesson 1.5</a>). The file is <code>/etc/kubernetes/manifests/etcd.yaml</code>. Below is a <strong>trimmed version following the kubeadm structure</strong> (written for this lesson, not real kubeadm output — your machine will have a few more flags and a concrete image tag):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  annotations:
    kubeadm.kubernetes.io/etcd.advertise-client-urls: https://192.168.64.10:2379
  labels:
    component: etcd
    tier: control-plane
  name: etcd
  namespace: kube-system
spec:
  containers:
    - name: etcd
      image: "registry.k8s.io/etcd:&lt;tag-do-kubeadm-chon&gt;"
      command:
        - etcd
        - --advertise-client-urls=https://192.168.64.10:2379
        - --cert-file=/etc/kubernetes/pki/etcd/server.crt
        - --client-cert-auth=true
        - --data-dir=/var/lib/etcd
        - --initial-advertise-peer-urls=https://192.168.64.10:2380
        - --initial-cluster=cp1=https://192.168.64.10:2380
        - --key-file=/etc/kubernetes/pki/etcd/server.key
        - --listen-client-urls=https://127.0.0.1:2379,https://192.168.64.10:2379
        - --listen-metrics-urls=http://127.0.0.1:2381
        - --listen-peer-urls=https://192.168.64.10:2380
        - --name=cp1
        - --peer-cert-file=/etc/kubernetes/pki/etcd/peer.crt
        - --peer-client-cert-auth=true
        - --peer-key-file=/etc/kubernetes/pki/etcd/peer.key
        - --peer-trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt
        - --snapshot-count=10000
        - --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt
      volumeMounts:
        - mountPath: /var/lib/etcd
          name: etcd-data
        - mountPath: /etc/kubernetes/pki/etcd
          name: etcd-certs
  hostNetwork: true
  priorityClassName: system-node-critical
  volumes:
    - hostPath:
        path: /etc/kubernetes/pki/etcd
        type: DirectoryOrCreate
      name: etcd-certs
    - hostPath:
        path: /var/lib/etcd
        type: DirectoryOrCreate
      name: etcd-data</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">--data-dir=/var/lib/etcd</span><span class="v">Where etcd puts <code>member/wal</code> and <code>member/snap</code>. It must match a <code>hostPath</code> volume, otherwise the data lives in the container's writable layer and vanishes when the pod is recreated.</span></div>
  <div class="kv"><span class="k">--listen-client-urls</span><span class="v">Where etcd LISTENS for clients (the apiserver). kubeadm default: <code>127.0.0.1</code> and the node IP, port 2379. Never <code>0.0.0.0</code>.</span></div>
  <div class="kv"><span class="k">--listen-peer-urls</span><span class="v">Where etcd LISTENS for other members, port 2380. It only needs to be open between control-plane nodes.</span></div>
  <div class="kv"><span class="k">--initial-cluster</span><span class="v">The member list at cluster creation (<code>name=peer-address</code>). The number of entries is the member count — keep it odd.</span></div>
  <div class="kv"><span class="k">--client-cert-auth, --trusted-ca-file</span><span class="v">Forces clients to present a certificate signed by <em>etcd's own</em> CA. Without it anyone who can reach port 2379 reads everything.</span></div>
  <div class="kv"><span class="k">--peer-client-cert-auth</span><span class="v">The same, for connections between members.</span></div>
  <div class="kv"><span class="k">--listen-metrics-urls</span><span class="v">Port 2381, on 127.0.0.1 only: for metrics and health probes.</span></div>
  <div class="kv"><span class="k">--snapshot-count</span><span class="v">After how many committed transactions etcd takes an internal Raft snapshot to trim the WAL.</span></div>
</div>
<p>The program <code>05-manifest-etcd.mjs</code> reads two YAML files (<code>etcd-manifest-tot.yaml</code> and <code>etcd-manifest-hong.yaml</code>) with js-yaml and does a <strong>static check</strong> against the eight rules the program applies (read them in the output below). It does not run etcd; the rules are this lesson's own, based on the etcd security documentation and Kubernetes' PKI page:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/05-manifest-etcd.mjs</code></pre>
<div class="out">== etcd-manifest-tot.yaml: kind=Pod metadata.name=etcd namespace=kube-system — 17 cờ
✓ client-cert-auth=true (ai nối cổng 2379 cũng phải có chứng chỉ)
✓ peer-client-cert-auth=true (thành viên nói chuyện với nhau bằng chứng chỉ)
✓ listen-client-urls không nghe trên 0.0.0.0
✓ trusted-ca-file là CA RIÊNG của etcd (pki/etcd/ca.crt)
✓ data-dir=/var/lib/etcd nằm trong một volumeMount
✓ hostPath của volume "etcd-data" khớp data-dir
✓ initial-cluster có số thành viên LẺ (đang 1)
✓ priorityClassName=system-node-critical (không bị đuổi khi node thiếu tài nguyên)
…
== etcd-manifest-hong.yaml: kind=Pod metadata.name=etcd namespace=kube-system — 14 cờ
✗ client-cert-auth=true (ai nối cổng 2379 cũng phải có chứng chỉ) — đang là "false" ⇒ ai tới được cổng 2379 đọc được cả cụm
✗ peer-client-cert-auth=true (thành viên nói chuyện với nhau bằng chứng chỉ) — thiếu cờ ⇒ thành viên giả mạo có thể xin vào cụm
✗ listen-client-urls không nghe trên 0.0.0.0 — đang nghe https://0.0.0.0:2379 ⇒ mọi giao diện mạng
✗ trusted-ca-file là CA RIÊNG của etcd (pki/etcd/ca.crt) — đang là /etc/kubernetes/pki/ca.crt ⇒ chứng chỉ do CA cụm ký sẽ được etcd tin
✗ data-dir=/var/lib/etcd-moi nằm trong một volumeMount — không volume nào gắn vào /var/lib/etcd-moi ⇒ dữ liệu ghi vào lớp ghi của container, mất khi pod tạo lại
✗ hostPath của etcd-data khớp data-dir — data-dir=/var/lib/etcd-moi nhưng hostPath=/var/lib/etcd ⇒ sau khôi phục vào thư mục mới, nhớ sửa CẢ hai chỗ
✗ initial-cluster có số thành viên LẺ (đang 2) — 2 thành viên: quorum 2, chỉ chịu mất 0 — không hơn cụm 1
✗ priorityClassName=system-node-critical (không bị đuổi khi node thiếu tài nguyên) — thiếu ⇒ etcd có thể bị đuổi trước các pod thường

Tổng kết: bản tốt 0 lỗi, bản hỏng 8 lỗi</div>
<p>A common mistake during a restore: you restore a snapshot into a new directory (say <code>/var/lib/etcd-moi</code>), change <code>--data-dir</code> but forget the <code>hostPath</code> — the fifth and sixth ✗ lines above describe exactly that.</p>
<h4>etcd's PKI: a CA of its own</h4>
<p>kubeadm uses a <strong>separate CA for etcd</strong> (<code>/etc/kubernetes/pki/etcd/ca.crt</code>), distinct from the cluster CA. The benefit: a certificate signed by the cluster CA — say a user's certificate — is <em>not</em> trusted by etcd. Only kube-apiserver, carrying the <code>apiserver-etcd-client</code> certificate signed by the etcd CA, can talk to it. In the apiserver manifest (lesson 1.2) you see the flags <code>--etcd-servers</code>, <code>--etcd-cafile</code>, <code>--etcd-certfile</code>, <code>--etcd-keyfile</code> pointing there. The script <code>00-pki.sh</code> rebuilds that structure with <strong>real openssl</strong> inside <code>tmp/</code> (not a real cluster's PKI), then checks the chain of trust — including trying to verify an etcd certificate against the cluster CA to see it fail:</p>
<pre><code class="language-bash">bash chay/cka-1-3-etcd/00-pki.sh</code></pre>
<div class="out">== etcd/ca.crt
subject=CN=etcd-ca
issuer=CN=etcd-ca
notAfter=Dec  6 15:20:42 2036 GMT
== etcd/server.crt
subject=CN=cp1
issuer=CN=etcd-ca
notAfter=Dec  9 15:20:42 2027 GMT
…
== SAN của etcd/server.crt
X509v3 Subject Alternative Name: 
    DNS:cp1, DNS:localhost, IP Address:192.168.64.10, IP Address:127.0.0.1, IP Address:0:0:0:0:0:0:0:1

== Công dụng (extendedKeyUsage)
etcd/server.crt:
    TLS Web Server Authentication, TLS Web Client Authentication
etcd/healthcheck-client.crt:
    TLS Web Client Authentication

== Chuỗi tin cậy
etcd/server.crt: OK
etcd/peer.crt: OK
apiserver-etcd-client.crt: OK
-- thử kiểm apiserver-etcd-client.crt bằng CA CỤM (không phải CA etcd):
O=system:masters, CN=kube-apiserver-etcd-client
error 20 at 0 depth lookup: unable to get local issuer certificate
error apiserver-etcd-client.crt: verification failed

== Còn hạn ít nhất 30 ngày? (-checkend 2592000)
Certificate will not expire
== Còn hạn ít nhất 400 ngày? (-checkend 34560000)
Certificate will expire</div>
<p>Three things to read: the etcd client and server certificates live 1 year (<code>notAfter</code> is exactly a year away — the date will differ on your machine) while the CA lives 10 years; the server certificate has SANs for the node name, <code>localhost</code>, the node IP and 127.0.0.1; and <code>openssl verify</code> against the cluster CA reports <em>unable to get local issuer certificate</em>. <strong>Why does the <code>ec</code> alias in B2 use <code>server.crt</code>/<code>server.key</code> as the <em>client</em> certificate?</strong> It works because etcd's server certificate has an <em>extendedKeyUsage</em> of both <code>serverAuth</code> and <code>clientAuth</code> (the two "usage" lines in the output above), and it is signed by the etcd CA — so etcd trusts it. It is a convenient shortcut on a control-plane machine; the <em>proper</em> client certificates are <code>healthcheck-client</code> or <code>apiserver-etcd-client</code>, which carry only <code>clientAuth</code>.</p>
<p><strong>Stacked vs external.</strong> By default kubeadm builds <em>stacked</em> etcd: etcd is a static pod running on each control-plane node (the layout you are studying). In <em>external etcd</em> mode etcd runs on its own machines that you manage and issue certificates for; kubeadm only takes the endpoints plus the CA/cert/key files for the apiserver, and the control plane has no etcd manifest. See the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">kubeadm HA guide</a>; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> goes deeper.</p>
<p>Lesson 5.1 walks the whole PKI tree; lesson 5.2 teaches how to check and renew before expiry — an expired etcd certificate is one of the reasons clusters "suddenly die".</p>

<h3>7. Step-by-step run</h3>
<p><strong>Part A — runs on the authoring machine (1 real step; the rest are simulations / static checks)</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0, kubectl client v1.34.1 — your machine will differ; learners use Node 22+). The authoring machine has <strong>no cluster and no etcd</strong>, so the programs are <em>simulations</em> or <em>static checks</em>, and the first line of each output says so. Run them again from the project root; the <code>.yaml</code> files are read with js-yaml (already in <code>node_modules</code>):</p>
<table><thead><tr><th>Step</th><th>Command</th><th>What you see</th><th>Kind</th></tr></thead><tbody>
<tr><td>A1</td><td><code>bash chay/cka-1-3-etcd/00-pki.sh</code></td><td>etcd PKI: its own CA, 5 certificates, expiry dates, chain-of-trust check</td><td>real openssl</td></tr>
<tr><td>A2</td><td><code>node chay/cka-1-3-etcd/03-mvcc.mjs</code></td><td>revision, create/mod/version, get --rev, compaction, transaction</td><td>simulation</td></tr>
<tr><td>A3</td><td><code>node chay/cka-1-3-etcd/02-raft.mjs</code></td><td>five Raft scenarios: election, dead leader, lost quorum, partition, 4 members split 2|2</td><td>simulation</td></tr>
<tr><td>A4</td><td><code>node chay/cka-1-3-etcd/01-quorum.mjs</code></td><td>quorum table, brute force, probabilities, reading ket-cum.yaml</td><td>simulation + calculation</td></tr>
<tr><td>A5</td><td><code>node chay/cka-1-3-etcd/05-manifest-etcd.mjs</code></td><td>checking a good and a broken manifest</td><td>static check</td></tr>
<tr><td>A6</td><td><code>node chay/cka-1-3-etcd/04-registry-secret.mjs</code></td><td>a Secret from the kubectl client and base64 -d; the /registry key convention</td><td>real kubectl + simulation</td></tr>
</tbody></table>
<p><strong>Part B — commands for your kubeadm virtual machines</strong> (the 3 machines <code>cp1</code>, <code>w1</code>, <code>w2</code> built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; on a kind cluster the etcd pod is named <code>etcd-labflow-control-plane</code>, so adjust the alias). The commands below are <strong>not run in this lesson</strong>; each block has "you should see" and "Done when". First: the etcd image already ships <code>etcdctl</code>, so we call it through <code>kubectl exec</code> and bundle the three certificate flags into an alias — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> teaches each flag properly; here you just use it:</p>
<h4>B1. Does the apiserver see etcd?</h4>
<pre><code class="language-bash">kubectl get --raw='/readyz?verbose' | grep -i etcd</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at least one line containing the word <code>etcd</code> that starts with <code>[+]</code> and ends with <code>ok</code> (a <code>[-]</code> means the apiserver does not see a healthy etcd). <strong>Done when</strong> every etcd line is <code>[+]</code>.</p></div>
<h4>B2. Who are the members, who is the leader, how big is it?</h4>
<pre><code class="language-bash">alias ec='kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key'
ec member list -w table
ec endpoint status -w table
ec endpoint health -w table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>member list</code> table has columns ID, STATUS (<code>started</code>), NAME (<code>cp1</code>), PEER ADDRS, CLIENT ADDRS; the <code>endpoint status</code> table has columns including VERSION, DB SIZE, IS LEADER, RAFT TERM, RAFT INDEX; <code>endpoint health</code> reports healthy. A 1-control-plane cluster has <strong>exactly 1 member and it is the leader</strong> (IS LEADER = true). <strong>Done when</strong> you have written down the member name, the etcd version and RAFT TERM.</p></div>
<h4>B3. Look at Kubernetes' keys</h4>
<pre><code class="language-bash">ec get /registry --prefix --keys-only | head -30
ec get /registry/namespaces --prefix --keys-only
ec get /registry/minions --prefix --keys-only</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each line is a key starting with <code>/registry/</code>, many under <code>/registry/apiregistration.k8s.io/</code> or <code>/registry/ranges/</code> (parts of the cluster itself); the namespace keys include <code>default</code>, <code>kube-system</code>…; the <code>minions</code> keys carry your three node names. <strong>Done when</strong> you see <code>/registry/minions/cp1</code> (Nodes live under <code>minions</code>, as in the table in section 2).</p></div>
<h4>B4. The value is binary, not JSON — and the revision rises</h4>
<pre><code class="language-bash">ec get /registry/namespaces/default --print-value-only | head -c 3; echo
ec get /registry/namespaces/default -w json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints the three characters <code>k8s</code> (the start of the protobuf format; a non-printable 0 byte follows). The second prints one JSON line with a <code>header</code> containing <code>revision</code> and a <code>kvs</code> array with <code>create_revision</code>, <code>mod_revision</code>, <code>version</code> (key and value shown as base64). <strong>Done when</strong> <code>header.revision</code> ≥ the key's <code>mod_revision</code> — because the global revision is always the latest write of the WHOLE store.</p></div>
<h4>B5. Look straight at the static pod and the data directory (run on cp1)</h4>
<pre><code class="language-bash">sudo grep -E 'data-dir|listen|client-cert-auth|trusted-ca|initial-cluster' /etc/kubernetes/manifests/etcd.yaml
sudo ls -l /var/lib/etcd/member
sudo ss -ltnp | grep -E ':(2379|2380|2381)'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> grep prints flags as in the trimmed manifest of section 6 (your cluster may have more flags); <code>ls</code> shows two directories <code>snap</code> and <code>wal</code>; <code>ss</code> shows etcd listening on port 2379 (on 127.0.0.1 and the node IP), port 2380 (on the node IP) and port 2381 on 127.0.0.1 only. <strong>Done when</strong> every claim in section 6 about ports and <code>--data-dir</code> matches your machine.</p></div>
<h4>B6. Create and change a key yourself — watch the revision run</h4>
<pre><code class="language-bash">ec put /lab/demo v1
ec put /lab/demo v2
ec get /lab/demo -w json
N=$(ec get /lab/demo -w json | grep -o '"create_revision":[0-9]*' | cut -d: -f2)
ec get /lab/demo --rev=$N
ec del /lab/demo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each <code>put</code> prints <code>OK</code>; <code>get -w json</code> prints one JSON line with <code>version</code> equal to 2 and a <code>mod_revision</code> greater than <code>create_revision</code>; the command <code>get --rev=$N</code> (N is the <code>create_revision</code> just extracted) prints the key <code>/lab/demo</code> and then the value <code>v1</code> — reading the past. <strong>Done when</strong> you see both <code>version</code> = 2 and the line <code>v1</code>. Do this on your lab cluster only; never write arbitrary keys into a real cluster's etcd.</p></div>
<h4>B7. Break quorum yourself — on a 3-member etcd running on your own machine</h4>
<p>The lab cluster from 0.1 has one control plane, so its etcd has only 1 member; to see 3 members you build an etcd cluster <em>independent of Kubernetes</em> on your laptop (all you need is the <code>etcd</code> and <code>etcdctl</code> binaries in your PATH, from etcd's releases page or your package manager). The script <code>local-cluster.sh</code> (syntax-checked, written to work even on macOS's bash 3.2) starts 3 processes with client ports 2379/2479/2579 and peer ports 2380/2480/2580:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cụm etcd 3 thành viên trên MỘT máy của bạn (client 2379/2479/2579, peer 2380/2480/2580). Dùng: ./local-cluster.sh start | stop &lt;m1|m2|m3&gt; | restart &lt;m1|m2|m3&gt; | down
# Cần tệp chạy etcd và etcdctl trong PATH (tải ở github.com/etcd-io/etcd/releases hoặc gói của hệ điều hành).
set -euo pipefail
mkdir -p etcd-lab &amp;&amp; cd etcd-lab
CLUSTER='m1=http://127.0.0.1:2380,m2=http://127.0.0.1:2480,m3=http://127.0.0.1:2580'
cport() { case $1 in m1) echo 2379;; m2) echo 2479;; m3) echo 2579;; esac; }
pport() { case $1 in m1) echo 2380;; m2) echo 2480;; m3) echo 2580;; esac; }

run_member() { # run_member &lt;tên&gt; &lt;trạng-thái-cụm: new|existing&gt; (viết cho bash 3.2 của macOS: không dùng mảng kết hợp)
  local n=$1
  etcd --name "$n" --data-dir "data-$n" &#92;
    --listen-client-urls "http://127.0.0.1:$(cport "$n")" --advertise-client-urls "http://127.0.0.1:$(cport "$n")" &#92;
    --listen-peer-urls "http://127.0.0.1:$(pport "$n")" --initial-advertise-peer-urls "http://127.0.0.1:$(pport "$n")" &#92;
    --initial-cluster-token lab-1-3 --initial-cluster "$CLUSTER" --initial-cluster-state "$2" &#92;
    &gt;&gt; "log-$n.txt" 2&gt;&amp;1 &amp;
  echo $! &gt; "pid-$n"
  echo "đã chạy $n (pid $(cat "pid-$n"))"
}

case "&#36;{1:-}" in
  start)   for n in m1 m2 m3; do run_member "$n" new; done ;;
  stop)    kill "$(cat "pid-$2")" &amp;&amp; echo "đã dừng $2" ;;
  restart) run_member "$2" existing ;;
  down)    for n in m1 m2 m3; do [ -f "pid-$n" ] &amp;&amp; kill "$(cat "pid-$n")" 2&gt;/dev/null || true; done; echo "đã tắt hết" ;;
  *)       echo "dùng: $0 start | stop &lt;tên&gt; | restart &lt;tên&gt; | down"; exit 1 ;;
esac</code></pre>
<p>Before starting, check that both binaries exist:</p>
<pre><code class="language-bash">etcd --version
etcdctl version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each command prints a version line (for example <code>etcd Version: 3.5.x</code>). If you get <em>command not found</em>, install etcd first and only then continue.</p></div>
<div class="callout warn"><p><strong>Do not delete the <code>etcd-lab/data-*</code> directories between steps.</strong> <code>restart</code> starts the member with <code>--initial-cluster-state existing</code> and re-reads its old data in <code>data-m1</code>; delete it and the member no longer knows which cluster it belongs to, with hard-to-guess errors. Remove <code>etcd-lab/</code> only after <code>./local-cluster.sh down</code>, when you want to start over.</p></div>
<p>Then play "kill them one by one":</p>
<pre><code class="language-bash">./local-cluster.sh start
EP=127.0.0.1:2379,127.0.0.1:2479,127.0.0.1:2579
etcdctl --endpoints=$EP endpoint status -w table
etcdctl --endpoints=$EP put hoi-dong "3 nguoi"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>endpoint status</code> table has 3 rows, <strong>exactly one with IS LEADER = true</strong>, all with the same RAFT TERM; <code>put</code> prints <code>OK</code>. Note which member is the leader.</p></div>
<pre><code class="language-bash">./local-cluster.sh stop m1     # if m1 is the leader: this is "the leader dies"
etcdctl --endpoints=127.0.0.1:2479,127.0.0.1:2579 endpoint status -w table
etcdctl --endpoints=127.0.0.1:2479,127.0.0.1:2579 put hoi-dong "con 2 nguoi"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a few seconds there is a new leader and RAFT TERM has <strong>increased</strong> compared with before; <code>put</code> still prints <code>OK</code> (2/3 ≥ quorum remain). If you stop a follower instead of the leader the term does not change — no new election is needed.</p></div>
<pre><code class="language-bash">./local-cluster.sh stop m2
etcdctl --endpoints=127.0.0.1:2579 --command-timeout=5s put hoi-dong "con 1 nguoi"
etcdctl --endpoints=127.0.0.1:2579 --command-timeout=5s get hoi-dong --consistency=s
./local-cluster.sh restart m1
etcdctl --endpoints=$EP --command-timeout=10s put hoi-dong "tro lai du quorum"
etcdctl --endpoints=$EP get hoi-dong
./local-cluster.sh down</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>put</code> with only 1/3 left <strong>does not print OK</strong>: after waiting up to the timeout it reports an error (of the kind <em>no leader</em>, <em>request timed out</em> or <em>context deadline exceeded</em> — the exact wording depends on the version). The <code>get --consistency=s</code> may still return the old value, because a serializable read comes from the local copy — try it and see. After <code>restart m1</code> brings 2/3 back, <code>put</code> prints <code>OK</code> again and <code>get</code> returns <code>tro lai du quorum</code>. <strong>Done when</strong> you can explain: at which step writes failed, why, and why the old data was not lost.</p></div>

<h3>8. How it breaks — incidents and the attacker's view</h3>
<p>A "symptom → first suspect" table for etcd (see also lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> for broken control planes):</p>
<table><thead><tr><th>You see</th><th>First suspect</th><th>First thing to do</th></tr></thead><tbody>
<tr><td><code>kubectl</code> hangs or times out; <code>/readyz</code> has <code>[-]etcd</code></td><td>etcd lost quorum, or the apiserver cannot reach etcd (wrong certificate, wrong address)</td><td>Run B2 from the control-plane machine itself; count live members; read the etcd container log with <code>crictl</code> (lesson 1.5)</td></tr>
<tr><td>Warnings like <em>took too long</em> in the etcd log, leader changing constantly</td><td>A slow disk or a flaky network between members: heartbeats do not arrive within the election timeout</td><td>Measure disk write latency; look for other processes sharing the disk; lesson 4.4</td></tr>
<tr><td>All writes refused but reads still work; a <code>NOSPACE</code> alarm</td><td>etcd data hit its space quota — etcd switches to a restricted mode: read and delete only. Default 2 GiB (<code>--quota-backend-bytes</code>), not changed by kubeadm</td><td>Compaction then defragmentation, then clear the alarm (<code>alarm disarm</code>); details in lesson 4.4</td></tr>
<tr><td><code>x509: certificate has expired</code> between apiserver and etcd</td><td>The <code>apiserver-etcd-client</code> or etcd certificate expired (1 year)</td><td>Check with <code>kubeadm certs check-expiration</code> (lesson 5.2)</td></tr>
<tr><td>The etcd pod restarts in a loop after you edited the manifest</td><td>A mistyped flag, a wrong <code>--data-dir</code> / <code>hostPath</code></td><td>Compare as in step A5; read the log with crictl</td></tr>
</tbody></table>
<h4>The attacker's view: etcd is the back door behind every front door</h4>
<p>Every protection from lesson 1.2 — authentication, RBAC, admission, audit — lives <strong>inside kube-apiserver</strong>. etcd does not know what RBAC is. Whoever holds an etcd client certificate (or can reach port 2379 when etcd does not demand certificates, or can read the <code>/var/lib/etcd</code> directory, or has a snapshot) <strong>can read every Secret</strong> — database passwords, ServiceAccount tokens, TLS keys — and <strong>leaves no line in the apiserver's audit log</strong>, because they never went through the apiserver. Program 04 just showed you that a Secret is only base64. Prevention, from cheapest to dearest:</p>
<ul>
<li><strong>Let only the apiserver reach etcd</strong>: <code>--client-cert-auth=true</code>, listen on the control-plane IPs (not <code>0.0.0.0</code>), firewall ports 2379/2380 open only between control-plane nodes (the firewall principle from <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">linux-bash 14.4</a>).</li>
<li><strong>Treat snapshots as secret data</strong>: a snapshot file contains exactly what etcd contains. Encrypt it when stored, restrict who can read it (lesson 4.2).</li>
<li><strong>Encrypt Secrets at rest</strong> with <code>EncryptionConfiguration</code> so a leaked disk or snapshot shows only ciphertext — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>; the deeper security side comes in the course <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-5-etcd-secret">Cloud, Container and Kubernetes Security — Secrets stored in etcd</a> (being written).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Kubernetes Secrets are safe because they are base64."</strong> base64 is a way of WRITING, there is no key anywhere. To be safe, control <em>who can read etcd</em> and turn on encryption at rest. The one-line <code>base64 -d</code> above is the proof.</p></div>
<h4>A real incident you have lived: a full disk</h4>
<p>On cuongthai.com itself: on 18/08/2026 a deploy died midway with <code>no space left on device</code> (the VPS disk was down to 1.8 GB while building Next.js), and earlier the build cache had once ballooned to 7.6 GB <strong>on the very disk that holds PostgreSQL</strong>. The etcd version of that story: if <code>/var/lib/etcd</code> shares a disk with logs and container images, something else filling the disk means etcd cannot write its WAL — and the whole cluster stalls with it. Which mechanisms stop it and which do not:</p>
<table><thead><tr><th>Mechanism</th><th>What it stops</th><th>What it does not stop</th></tr></thead><tbody>
<tr><td>etcd space quota</td><td>etcd's OWN data growing too large (usually no compaction, or something writing too many objects/events)</td><td>A disk filled by something else (logs, images, build cache)</td></tr>
<tr><td>Scheduled compaction + defragmentation</td><td>Old history taking up room</td><td>A loop that keeps creating objects</td></tr>
<tr><td>A DEDICATED disk for etcd data</td><td>Anything else filling etcd's disk</td><td>etcd's own data growing (needs the quota)</td></tr>
<tr><td>Alerts on disk usage and fsync latency</td><td>Knowing early, before the stall</td><td>Fixing it by itself — a human must look</td></tr>
</tbody></table>
<p>A catalogue of real Kubernetes incidents told by the teams themselves is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — read a few to see that a "stalled control plane" is rarely one big bug, more often one small forgotten thing (a disk, a certificate, a network). This lesson does not quote any particular story from there.</p>

<h3>9. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com is one VPS running Docker Compose — <strong>no cluster, no etcd</strong>. The web's "ledger" is <strong>PostgreSQL</strong> (and Redis for a few temporary things). The comparison:</p>
<table><thead><tr><th>Idea</th><th>etcd in a Kubernetes cluster</th><th>cuongthai.com today</th></tr></thead><tbody>
<tr><td>Single source of truth</td><td>etcd</td><td>PostgreSQL on one VPS</td></tr>
<tr><td>Live copies</td><td>3 or 5 members, self-electing leader</td><td>1 copy. Quorum = 1: lose the VPS and you lose the ledger unless backed up elsewhere</td></tr>
<tr><td>Backup</td><td><code>etcdctl snapshot save</code> on a schedule, stored outside the cluster (lesson 4.2)</td><td>PostgreSQL backup (pg_dump/WAL) — see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">15.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2</a></td></tr>
<tr><td>The test you need</td><td>Restore a snapshot into a throwaway cluster (lessons 4.3, 4.5)</td><td>Restore-test the backup — <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">deploy-vps 10.3: the broken backup and the restore that lies</a></td></tr>
<tr><td>Full disk</td><td>A dedicated disk for etcd, quota, alerts</td><td>A weekly disk-cleanup job (GitHub Actions cron) after the full-disk incident</td></tr>
</tbody></table>
<p><strong>When is one VPS plus scripts still enough?</strong> When you have one application, one operator, and can accept a few minutes of interruption at deploy time — exactly cuongthai.com today. Standing up a control plane just to "have Kubernetes" on a 6 GB VPS means adding a ledger that needs three machines, certificates, backups and quorum-watching, and buying nothing. <strong>When do you need to understand etcd at this level?</strong> When your company or client self-hosts clusters (banks, telecoms, internal platforms), or when you sit the CKA. With a <strong>managed</strong> cluster (EKS, GKE, AKS) the provider runs etcd and usually does not give you direct access; but you still need to understand it to read their documentation, to explain why a "control plane upgrade or overload" affects applications, and to design how to back up your <em>manifests and application data</em> (which the provider does not back up for you).</p>

<h3>10. How it is done at a company</h3>
<p>On a project with a <strong>self-hosted</strong> cluster (for example a bank or telecom client that requires infrastructure inside its own data centre), etcd is usually treated like this:</p>
<ul>
<li><strong>Configuration in Git</strong>: the kubeadm configuration files (including the etcd part) live in the repository; nobody types flags by hand on a machine.</li>
<li><strong>Automatic backups outside the cluster</strong> on a schedule matching the acceptable data loss (RPO), encrypted — and <strong>regular restore drills</strong>; a backup that has never been restored is not yet a backup.</li>
<li><strong>Monitoring and alerts</strong>: is there a leader, how often the leader changes, DB size against the quota, disk fsync latency, and the days left on certificates (alert 30 days ahead). Tooling: Prometheus — the course <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
<li><strong>Changes through a change request</strong>: nobody adds/removes an etcd member, upgrades, or edits the etcd manifest without a ticket, a reviewer and a rollback plan.</li>
<li><strong>Maintain one machine at a time</strong> and wait for the member to be healthy again (the reason is in section 4); <code>cluster-admin</code> and SSH to control planes are held by a few people, with a recorded emergency path.</li>
<li><strong>Managed clusters</strong>: the provider runs etcd; your team still owns worker-side upgrades, add-ons, quotas, the maintenance calendar and backups of its own resources.</li>
</ul>
<h4>How an intern DevOps meets this in the first week on a project</h4>
<p>You will almost certainly <strong>not be allowed to touch etcd</strong> in week one — and that is right. You will: (1) read the runbook "etcd / control plane trouble"; (2) be given read access to run commands like B1 and B2 to check health; (3) open the dashboard showing leader changes and DB size; (4) sit in a restore drill and keep the time log. An intern who can explain "why a 3-member cluster survives losing 1" and "does losing quorum lose data" in week one is trusted with work sooner.</p>

<h3>11. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p>An honest note: the current CKA v1.37 curriculum no longer lists "etcd backup/restore" as its own item, so these are practice exercises for administration skills — not a claim that they are certainly in the exam.</p>
<p><strong>Task A (6 minutes).</strong> Without kubectl get, only reading files on <code>cp1</code>: find (1) etcd's data directory, (2) the client address etcd listens on, (3) the path of etcd's CA certificate; write three lines to <code>/tmp/etcd-info.txt</code>.</p>
<pre><code class="language-bash">sudo grep -E -- '--data-dir|--listen-client-urls|--trusted-ca-file' /etc/kubernetes/manifests/etcd.yaml | sed 's/^ *- //' | tee /tmp/etcd-info.txt
cat /tmp/etcd-info.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three lines, each starting with <code>--data-dir=</code>, <code>--listen-client-urls=</code>, <code>--trusted-ca-file=</code>. <strong>Done when</strong> the file has exactly three lines and the values match the manifest.</p></div>
<p><strong>Task B (8 minutes).</strong> On the lab cluster: create the key <code>/lab/exam</code> with value <code>a</code>, change it to <code>b</code>, then write the key's <code>mod_revision</code> and <code>version</code> to <code>/tmp/rev.txt</code> (format <code>mod=&lt;number&gt; version=&lt;number&gt;</code>), and finally delete the key.</p>
<pre><code class="language-bash">alias ec='kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key'
ec put /lab/exam a
ec put /lab/exam b
ec get /lab/exam -w json | grep -o '"mod_revision":[0-9]*,"version":[0-9]*' | sed 's/"mod_revision":/mod=/; s/,"version":/ version=/' | tee /tmp/rev.txt
ec del /lab/exam</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>/tmp/rev.txt</code> has exactly one line like <code>mod=N version=2</code> (N is a cluster-dependent revision number). If <code>grep</code> finds nothing because the JSON field order differs on your machine, print the whole JSON and read it by eye — understanding the structure matters more than memorising the command. <strong>Done when</strong> <code>version=2</code>.</p></div>

<h3>12. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern) "What is etcd and why does Kubernetes need it?"</strong><br>Model answer: a distributed, consistent key-value store holding all cluster state (Pods, Deployments, Secrets, RBAC…); every other component reads/writes through the apiserver and only the apiserver talks to etcd; losing etcd without a backup means losing the cluster.<br><em>Follow-up:</em> "Why may only the apiserver talk to etcd?" — so every request passes authentication, authorization, admission and audit; etcd does not know RBAC.<br><em>Common mistake:</em> saying etcd stores application data or Pod logs.</li>
<li><strong>(Intern/fresher) "Why should etcd have 3 or 5 members, not 4?"</strong><br>Model answer: quorum is more than half, <code>floor(n/2)+1</code>. 3 → quorum 2, survives losing 1. 4 → quorum 3, still survives losing only 1, adds one more machine that can fail, and a 2|2 split leaves neither side with quorum. 5 survives losing 2.<br><em>Follow-up:</em> "In a 3-member cluster that loses 2 machines, do running Pods suffer?" — no, containers keep running; only new state cannot be written.<br><em>Common mistake:</em> "4 is better than 3 because there are more copies".</li>
<li><strong>(1–2 years) "What happens when etcd loses quorum and how do you handle it?"</strong><br>Model answer: writes are refused, kubectl errors or hangs; the scheduler, controllers and HPA can do nothing; running Pods keep running. Handling: diagnose first — which members are alive, why the others died; bring machines/network back if possible; replace a broken member if quorum remains; restore a snapshot only when quorum is lost permanently.<br><em>Follow-up:</em> "What is the difference between losing quorum and losing data?" — losing quorum pauses writes; committed data is still on disk.<br><em>Common mistake:</em> running <code>snapshot restore</code> at once and overwriting newer state with older.</li>
<li><strong>(3+ years) "How does Raft elect a leader, and why can two leaders not both commit when the network is partitioned?"</strong><br>Model answer: a follower whose randomised election timeout expires increments the term, becomes a candidate and asks for votes; each member gives one vote per term and only to a candidate whose log is not older; a majority makes it leader. An entry commits when it is on a majority; two majorities always intersect, so only one side of a partition can commit; a leader on the minority side cannot commit and steps down when it sees a higher term.<br><em>Follow-up:</em> "How does a slow disk affect it?" — slow WAL fsync delays heartbeats, and when they miss the election timeout the leader changes constantly; the whole cluster slows down.<br><em>Common mistake:</em> believing an isolated leader can still "write" for clients — that entry never commits.</li>
</ol>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Same course: previous lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a> (watch, 410 Gone); next lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler and controller-manager</a>; chapter 4 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1 etcdctl</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 snapshots</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 restore</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 maintenance</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 drill</a>) teaches all the hands-on work.</li>
<li>etcd certificates: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 the cluster PKI</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 renewal</a>; multi-node control planes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>Other courses: <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems — Raft</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">failover and split-brain</a> (both being written); <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL — WAL</a>; <a href="/courses/incident-response">incident-response</a> (handling an incident while it is happening).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-1-3-etcd/01-quorum.mjs</code> and read the quorum table. Open <code>chay/cka-1-3-etcd/ket-cum.yaml</code>, add a scenario with <code>members: 6</code>, <code>down: 2</code> and another with <code>members: 6</code>, <code>down: 3</code>; run again. Predict before you run.</li>
<li>Run <code>node chay/cka-1-3-etcd/02-raft.mjs</code>. In scenario B find the line "LEADER của nhiệm kỳ 2" and answer: why is the term 2, not 1?</li>
<li>Open <code>02-raft.mjs</code>, change the number <code>7</code> in <code>new Sim(3, 7)</code> (scenario A) to another number and run again: does the leader change? Does the number of committed entries change? Why?</li>
<li>On your machine run <code>./local-cluster.sh</code> following step B7: break quorum, observe the error, then recover.</li>
<li>(If you have the 0.1 cluster) do B2 and B4: write down the member, the term and <code>header.revision</code>.</li>
</ol>
<p><strong>Done when:</strong> (1) a 6-member cluster with 2 dead still "elects and writes" while with 3 dead it does not (quorum 4); (2) you can explain that term 2 is there because the old leader died and a candidate raised the term; (3) you see that changing the seed only changes <em>who</em> wins, not the rules; (4) the <code>put</code> with 1/3 left fails and after <code>restart</code> succeeds, with the old data intact.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">etcd (distributed key-value store)</span><span class="v">A small, strongly consistent database that holds all Kubernetes cluster state.</span></div>
  <div class="kv"><span class="k">Raft (consensus algorithm)</span><span class="v">How members agree on one write order by electing a leader.</span></div>
  <div class="kv"><span class="k">Term</span><span class="v">An increasing number for election rounds; seeing a higher one means you are out of date.</span></div>
  <div class="kv"><span class="k">Leader / Follower / Candidate</span><span class="v">The three roles of a Raft member; at most one leader per term.</span></div>
  <div class="kv"><span class="k">Quorum (majority)</span><span class="v">floor(n/2)+1 members; needed to elect a leader and to commit.</span></div>
  <div class="kv"><span class="k">Revision (global version number)</span><span class="v">A counter increased by every write; the basis of watch and safe transactions.</span></div>
  <div class="kv"><span class="k">Compaction / Defragment</span><span class="v">Drop old versions; then give the freed space back to the disk.</span></div>
  <div class="kv"><span class="k">WAL (write-ahead log)</span><span class="v">A journal written to disk before replying "received" — which is why a slow disk slows the cluster.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>etcd is a versioned key-value store: every write raises a global revision; each key remembers create_revision, mod_revision and version.</li>
<li>Raft: one leader accepts writes and replicates to followers; an entry is only "done" when it is on a majority; if the leader dies, a new one is elected in a new term.</li>
<li>Quorum = more than half; a 3-cluster survives losing 1, a 5-cluster survives losing 2, a 4-cluster survives losing only 1 — costlier and no better, and prone to a 2|2 split.</li>
<li>Losing quorum pauses writes rather than losing data: running Pods keep running, but nothing can change; diagnose first, restore a snapshot last.</li>
<li>etcd does not know RBAC: whoever reaches etcd or a snapshot reads every Secret without the apiserver noticing — lock the ports, require certificates, encrypt Secrets.</li>
<li>A fast dedicated disk, quota, compaction, monitoring and restore drills are the everyday work of whoever runs etcd.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://raft.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">The Raft Consensus Algorithm (raft.github.io)</span><span class="lc-sub">The Raft authors' own page: the RaftScope animation lets you kill a leader and split the network yourself — replay scenarios B–E by eye — plus the original paper.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/learning/data_model/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">etcd — Data model</span><span class="lc-sub">The official page on revisions, create/mod/version, MVCC and watch — the basis of section 2.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">etcd — FAQ</span><span class="lc-sub">The official answer on cluster size and why it should be odd — the basis of section 4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">etcd — Tuning</span><span class="lc-sub">Heartbeat, election timeout and how disk/network affect stability — the basis of sections 3 and 8.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defragmentation, space quota and the NOSPACE alarm — read before lesson 4.4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Restoring from a snapshot and multi-member clusters — read before lesson 4.3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The Kubernetes page: checking health, backing up and restoring etcd with etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The file list under /etc/kubernetes/pki, including etcd's own CA — the basis of section 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available clusters with kubeadm</span><span class="lc-sub">Stacked etcd and external etcd — read before lesson 2.5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">what clients may do with resourceVersion, watch and 410 Gone — the basis of section 2.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that stated the "3 or 5" rule at the cluster-user level — this one explains why.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · etcd</span>
<h2>etcd là cuốn sổ cái duy nhất của cụm: ghi có số phiên bản, bầu leader bằng Raft, và chỉ làm việc khi còn đủ đa số</h2>
<p class="lead">Bài 1.2 cho thấy mọi request đi qua kube-apiserver rồi mới "ghi sổ". Bài này mở <strong>cuốn sổ</strong> đó: etcd lưu dữ liệu thế nào (khoá–giá trị có <em>phiên bản</em>), các thành viên đồng ý với nhau ra sao (thuật toán <strong>Raft</strong>, bầu <em>leader</em>), vì sao số thành viên phải là <strong>3 hoặc 5 chứ không phải 4</strong>, và chuyện gì xảy ra khi cụm <strong>mất quorum</strong> — kèm mô phỏng chạy thật và lệnh để bạn tự soi etcd trên máy ảo của mình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-3-etcd/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-3-etcd/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: etcd là kho khoá–giá trị phân tán chứa <strong>toàn bộ trạng thái cụm</strong> (Node, Pod, Deployment, Secret, luật RBAC…); chỉ kube-apiserver được ghi vào etcd; quorum là đa số <code>floor(N/2)+1</code> nên 3 thành viên chịu mất 1, 5 thành viên chịu mất 2, và số chẵn không tốt hơn số lẻ liền trước; Secret nằm trong etcd <strong>không mã hoá theo mặc định</strong> — base64 chỉ là cách viết.</p></div>
<p>Hình ảnh cũ vẫn dùng: control plane là <strong>ban điều hành toà nhà</strong>, kube-apiserver là quầy lễ tân duy nhất, còn <strong>etcd là sổ cái gốc trong két sắt</strong>. Mất sổ là mất toà nhà, nên sổ phải có nhiều bản và phải có bản sao cất nơi khác. Bài 0.2 cho bạn <em>quy tắc</em> ("chọn 3 hoặc 5"). Bài này trả lời <em>vì sao</em>, để bạn không phải thuộc lòng, và để bạn biết phải làm gì khi quy tắc bị phá:</p>
<ul>
<li><strong>Khoá–giá trị có phiên bản</strong> — mỗi lần ghi tăng một con số toàn cục gọi là <em>revision</em>; chính con số đó làm nên watch, giao dịch an toàn và lịch sử ở bài 1.2 (<code>resourceVersion</code>, <code>410 Gone</code>);</li>
<li><strong>Raft bầu leader</strong> — mỗi lúc chỉ MỘT thành viên được nhận ghi; leader chết thì cả nhóm bầu lại;</li>
<li><strong>Quorum</strong> — vì sao 3 hoặc 5, không phải 2, 4, 6;</li>
<li><strong>Mất quorum</strong> — cái gì dừng, cái gì vẫn chạy, và đường cứu.</li>
</ul>
<p>Liên tưởng chính của bài: etcd là <strong>hội đồng biểu quyết quá bán</strong>. Chủ toạ (leader) đọc nghị quyết, ghi vào sổ chỉ khi <em>quá nửa</em> thành viên đã chép lại. Hội đồng 3 người vắng 1 vẫn họp được; vắng 2 thì tê liệt — nhưng <strong>sổ không mất</strong>, chỉ là chưa ai được ghi thêm.</p>
<p>Về chiều sâu của thuật toán: bài này dạy đủ để vận hành và gỡ lỗi. Chứng minh vì sao Raft đúng, các biến thể (Paxos…) sẽ học kỹ ở khoá <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Hệ thống phân tán — Raft: bầu leader, nhân bản log, tính an toàn</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">etcd, ZooKeeper và đồng thuận ngoài đời</a> (hai bài này đang soạn).</p>

<h3>2. etcd là gì: kho khoá–giá trị có phiên bản</h3>
<p>etcd là một <strong>kho khoá–giá trị (key-value store)</strong>: bạn đưa một <em>khoá</em> (một chuỗi byte) và một <em>giá trị</em>, sau đó hỏi lại bằng khoá. Không có bảng, không có SQL, không có quan hệ giữa các khoá. Những gì trông như "thư mục" (<code>/registry/pods/default/web</code>) chỉ là <strong>quy ước đặt tên</strong>: etcd hiểu khoá là một dãy byte phẳng, và cho phép đọc theo <em>tiền tố</em> (mọi khoá bắt đầu bằng <code>/registry/pods/</code>).</p>
<p>Điểm làm etcd khác một <code>Map</code> trong Node.js là <strong>phiên bản</strong> (kiểu lưu này gọi là MVCC — kiểm soát đồng thời đa phiên bản). etcd v3 giữ một bộ đếm toàn cục tên <strong>revision</strong>, tăng thêm 1 sau mỗi thao tác ghi thành công (tạo, sửa, xoá, giao dịch) — bất kể ghi vào khoá nào. Mỗi khoá còn nhớ ba con số:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">create_revision</span><span class="v">Revision của lần khoá này được TẠO (hoặc tạo lại sau khi xoá).</span></div>
  <div class="kv"><span class="k">mod_revision</span><span class="v">Revision của lần SỬA gần nhất của khoá này. Đây là con số dùng để phát hiện "ai đó vừa sửa trước tôi".</span></div>
  <div class="kv"><span class="k">version</span><span class="v">Số lần khoá này đã bị sửa kể từ lúc tạo (1 ở lần đầu). Không liên quan tới revision toàn cục.</span></div>
</div>
<p>Chương trình <code>03-mvcc.mjs</code> dưới đây <strong>mô phỏng</strong> đúng ba con số đó (quy tắc theo trang <em>data model</em> của etcd; nó bỏ qua Raft, đĩa và lease). Chú ý revision toàn cục tăng cả khi bạn ghi vào khoá KHÁC — khoá <code>web</code> chỉ đổi ở revision 1, 3, 5 nên <code>version=3</code> dù kho đã ở revision 5:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/03-mvcc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc theo etcd.io/docs/v3.5/learning/data_model/ ; bỏ qua Raft, đĩa, lease

--- 1. Mỗi lần ghi (của BẤT KỲ khoá nào) tăng revision toàn cục ---
put /registry/pods/default/web (tạo)        ⇒ revision 1
put /registry/configmaps/default/cfg ⇒ revision 2
put /registry/pods/default/web (đổi ảnh lần 1) ⇒ revision 3
put /registry/secrets/default/db ⇒ revision 4
put /registry/pods/default/web (đổi ảnh lần 2) ⇒ revision 5
get /registry/pods/default/web
    giá trị=image=nginx:1.29  create_revision=1  mod_revision=5  version=3
  (revision toàn cục của kho bây giờ: 5; khoá web chỉ bị đổi ở revision 1, 3, 5 ⇒ version=3)

--- 2. Đọc quá khứ: get --rev ---
get /registry/pods/default/web --rev=1
    giá trị=image=nginx:1.27  create_revision=1  mod_revision=1  version=1
get /registry/pods/default/web --rev=3
    giá trị=image=nginx:1.28  create_revision=1  mod_revision=3  version=2
get /registry/pods/default/web --rev=4
    giá trị=image=nginx:1.28  create_revision=1  mod_revision=3  version=2</div>
<p>Giữ lịch sử có ba công dụng — và cả ba đều là thứ Kubernetes dùng hằng ngày:</p>
<ul>
<li><strong>Đọc quá khứ</strong>: <code>get --rev=3</code> trả giá trị tại revision 3. Để ý <code>--rev=4</code> trả đúng bản của revision 3, vì khoá chưa đổi từ đó.</li>
<li><strong>Watch (theo dõi thay đổi)</strong>: "cho tôi mọi thay đổi dưới tiền tố này kể từ revision N". Đó chính là cách scheduler, kubelet và các tổ trưởng theo dõi apiserver ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a>: apiserver chuyển <code>watch</code> của họ thành watch của etcd.</li>
<li><strong>Giao dịch an toàn (optimistic concurrency — khoá lạc quan)</strong>: "chỉ ghi nếu <code>mod_revision</code> của khoá còn đúng bằng số tôi đã đọc". Đây là cách chống hai người sửa cùng lúc:</li>
</ul>
<div class="out">--- 6. Tranh chấp ghi đồng thời: giao dịch "chỉ ghi nếu mod_revision còn đúng" ---
Hai client cùng đọc /registry/pods/default/web: cả hai thấy mod_revision=5 (apiserver gọi đó là resourceVersion)
Client A ghi trước: THÀNH CÔNG — revision toàn cục = 7
Client B ghi sau với bản đọc cũ: THẤT BẠI (mod_revision đã đổi) ⇒ apiserver trả cho B lỗi 409 Conflict
giá trị cuối cùng
    giá trị=image=nginx:1.30 (client A)  create_revision=1  mod_revision=7  version=4</div>
<p>Trong Kubernetes, số bạn thấy ở <code>metadata.resourceVersion</code> hiện đang lấy từ revision của etcd. Hai người cùng đọc một Deployment, người thứ hai ghi với <code>resourceVersion</code> cũ thì apiserver trả <strong>409 Conflict</strong> ("the object has been modified; please apply your changes to the latest version and try again"). Cơ chế này là lý do <code>kubectl apply</code> của hai đồng nghiệp không âm thầm đè nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi resourceVersion là số bạn được tính toán.</strong> Tài liệu hiện hành (API Concepts) chỉ cho phép thêm đúng một việc ngoài so sánh bằng nhau: <em>so thứ tự</em> hai <code>resourceVersion</code> <strong>của cùng một loại tài nguyên</strong> (hai Deployment, không phải một Pod với một Deployment), so như số nguyên thập phân; Kubernetes từ 1.35 bảo đảm điều này cho loại có sẵn và CRD. Tài liệu cũ gọi chuỗi này là <em>mờ (opaque)</em>, chỉ so bằng nhau; quy tắc đó vẫn áp cho apiserver mở rộng trả giá trị không phải số thập phân. Còn lại đều không được: không cộng trừ, không tự chế giá trị, không lấy hiệu hai số để đếm số lần đổi, không so giữa hai loại tài nguyên — gửi trả chuỗi nguyên vẹn.</p></div>
<h4>Lịch sử không miễn phí: compaction và defragment</h4>
<p>Giữ mọi phiên bản mãi mãi thì đĩa đầy. Nên có <strong>compaction (nén lịch sử)</strong>: "bỏ mọi phiên bản cũ hơn revision N". Sau đó đọc revision cũ báo lỗi dạng <em>required revision has been compacted</em>, và watch bắt đầu từ revision đã bị dọn bị huỷ — ở tầng Kubernetes bạn gặp nó dưới dạng <code>410 Gone</code> mà bài 1.2 đã giải thích (client LIST lại rồi watch tiếp). Trong ví dụ, sau <code>compact 5</code>:</p>
<div class="out">--- 5. Compaction: bỏ lịch sử cũ để đĩa không phình; sau đó đọc rev cũ báo lỗi ---
compact 5
get /registry/pods/default/web --rev=3 ⇒ LỖI: required revision has been compacted (đã dọn tới revision 5)
get /registry/pods/default/web --rev=5 (còn đọc được)
    giá trị=image=nginx:1.29  create_revision=1  mod_revision=5  version=3
watch từ rev 2 ⇒ watch bị huỷ: compact_revision=5 &gt; revision yêu cầu 2
get /registry/pods/default/web --rev=99 ⇒ LỖI: required revision is a future revision</div>
<p>kube-apiserver tự gọi compaction định kỳ (tài liệu API Concepts nói etcd giữ lịch sử khoảng 5 phút theo mặc định). Nhưng compaction chỉ <em>đánh dấu</em> chỗ trống trong tệp dữ liệu; tệp không tự nhỏ lại. Muốn trả đĩa phải <strong>defragment (chống phân mảnh)</strong> từng thành viên. Còn một giới hạn cứng: <strong>hạn mức dung lượng</strong> của etcd mặc định <strong>2 GiB</strong> (cờ <code>--quota-backend-bytes</code>; đã đối chiếu trang etcd "System limits", đọc ngày 09/12/2026; trang đó đề xuất tối đa 8 GiB) và kubeadm không đổi giá trị này — mở manifest etcd ở mục 6, không thấy cờ đó nghĩa là cụm đang chạy mặc định. Dữ liệu chạm hạn mức là cụm báo <code>NOSPACE</code> và <strong>chỉ còn đọc và xoá</strong> (lỗi dạng <em>mvcc: database space exceeded</em>) cho tới khi compaction + defragment + gỡ cảnh báo. Đây là sự cố etcd phổ biến nhất. Bảo trì thật học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">bài 4.4</a>.</p>

<h4>Dữ liệu của Kubernetes nằm trong etcd thế nào</h4>
<p>kube-apiserver lưu mỗi đối tượng thành một khoá theo quy ước <code>/registry/&lt;tài nguyên&gt;/&lt;namespace&gt;/&lt;tên&gt;</code> (tiền tố <code>/registry</code> là mặc định của cờ <code>--etcd-prefix</code>). Giá trị của các loại có sẵn mặc định được lưu dạng nhị phân (protobuf), không phải JSON — mở bằng mắt thường sẽ thấy rác, và byte đầu là <code>k8s</code> (bạn sẽ tự kiểm ở bước B4). Chương trình <code>04-registry-secret.mjs</code> làm hai việc: phần (a) nhờ <strong>kubectl thật</strong> (chỉ phần client, <code>--dry-run=client</code>) sinh một Secret rồi giải base64; phần (b) <strong>mô phỏng</strong> quy ước đặt khoá:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/04-registry-secret.mjs</code></pre>
<div class="out">=== (a) Secret thật từ kubectl client — loại 1 (chạy thật) ===
$ kubectl create secret generic db-labflow --from-literal=password=mat-khau-gia-dinh-123 --namespace=labflow-dev --dry-run=client -o yaml
apiVersion: v1
data:
  password: bWF0LWtoYXUtZ2lhLWRpbmgtMTIz
kind: Secret
metadata:
  name: db-labflow
  namespace: labflow-dev

$ echo "bWF0LWtoYXUtZ2lhLWRpbmgtMTIz" | base64 -d
mat-khau-gia-dinh-123
⇒ ai đọc được giá trị này trong etcd (hoặc trong bản snapshot) là đọc được mật khẩu; base64 chỉ là cách viết, không có khoá nào.
…
=== (b) MÔ PHỎNG đường khoá trong etcd (quy ước, không đọc etcd thật) ===
Loại           Namespace    Tên             ⇒ khoá trong etcd
Pod            labflow-dev  web-7d9f        ⇒ /registry/pods/labflow-dev/web-7d9f
Secret         labflow-dev  db-labflow      ⇒ /registry/secrets/labflow-dev/db-labflow
ConfigMap      labflow-dev  app-config      ⇒ /registry/configmaps/labflow-dev/app-config
Deployment     labflow-dev  web             ⇒ /registry/deployments/labflow-dev/web
Namespace      (toàn cụm)   labflow-dev     ⇒ /registry/namespaces/labflow-dev
Node           (toàn cụm)   w1              ⇒ /registry/minions/w1
ClusterRole    (toàn cụm)   cluster-admin   ⇒ /registry/clusterroles/cluster-admin
Lease          kube-system  kube-scheduler  ⇒ /registry/leases/kube-system/kube-scheduler</div>
<p>Hai điều cần nhớ từ output: (1) Node nằm dưới <code>minions</code> — tên lịch sử còn sót; (2) <strong>mật khẩu giải ra được bằng một lệnh <code>base64 -d</code></strong>. Ai đọc được etcd (hoặc một bản snapshot) là đọc được mọi Secret. Mục 8 quay lại chuyện này như một vấn đề bảo mật.</p>

<h4>Bên trong một thành viên: WAL và tệp dữ liệu</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kube-apiserver (client)</span><span class="lz-v">Nói chuyện với etcd qua gRPC trên cổng 2379 bằng chứng chỉ client (<code>apiserver-etcd-client</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">API của etcd</span><span class="lz-v">Các nhóm lệnh: KV (put/get/delete/giao dịch), Watch, Lease (khoá có hạn dùng).</span></div>
  <div class="lz-layer"><span class="lz-k">Raft</span><span class="lz-v">Đưa lệnh ghi cho leader, nhân bản tới các thành viên, quyết định lệnh nào đã "commit" (mục 3).</span></div>
  <div class="lz-layer"><span class="lz-k">WAL (write-ahead log — nhật ký ghi trước)</span><span class="lz-v">Mỗi mục Raft được ghi và <code>fsync</code> (ép dữ liệu xuống đĩa thật) TRƯỚC khi thành viên trả lời "đã nhận". Nằm ở <code>member/wal</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Kho MVCC + tệp dữ liệu</span><span class="lz-v">Các mục đã commit được áp vào kho có phiên bản, lưu trong tệp <code>member/snap/db</code> (cấu trúc B+tree).</span></div>
</div>
<p>Thư mục dữ liệu của etcd trong cụm kubeadm là <code>/var/lib/etcd</code>, bên trong có <code>member/wal</code> và <code>member/snap</code>. Cờ <code>--snapshot-count</code> (10000 trong manifest kubeadm bên dưới) quyết định sau bao nhiêu giao dịch đã commit thì etcd chụp một "snapshot Raft" (ảnh chụp trạng thái nội bộ) để cắt bớt WAL cũ. <strong>Đừng nhầm</strong> với <code>etcdctl snapshot save</code> ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: cái trước là việc nội bộ của etcd, cái sau là bản sao lưu bạn chủ động chụp và cất đi. Vì mọi lần ghi đều chờ <code>fsync</code>, <strong>đĩa chậm = etcd chậm = cả cụm chậm</strong> (mục 7).</p>
<p>Nếu bạn đã học PostgreSQL thì điều này quen: WAL của PostgreSQL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2 — WAL và khôi phục theo thời điểm</a>) cũng là "ghi nhật ký xuống đĩa rồi mới nhận lời". Khác biệt lớn: PostgreSQL một nút ghi cho một máy; etcd nhân bản nhật ký đó qua nhiều máy bằng Raft.</p>

<h3>3. Raft: các thành viên đồng ý với nhau bằng cách bầu một leader</h3>
<p>Nhiều bản sao thì phải có một cách để cả nhóm đồng ý <strong>cùng một thứ tự</strong> các lần ghi, kể cả khi vài máy chết hoặc mạng đứt. Thuật toán etcd dùng là <strong>Raft</strong> (Ongaro và Ousterhout, 2014 — "In Search of an Understandable Consensus Algorithm", tên thuật toán đã nói lên mục đích: dễ hiểu). Ý tưởng cốt lõi: <strong>bầu một leader, leader quyết thứ tự, các thành viên còn lại sao chép</strong>.</p>
<p>Mỗi thành viên ở một trong ba vai: <strong>follower (người theo)</strong> — mặc định, chỉ nghe; <strong>candidate (ứng viên)</strong> — đang xin phiếu; <strong>leader (chủ toạ)</strong> — nhận ghi và sao chép. Thời gian chia thành các <strong>term (nhiệm kỳ)</strong> đánh số tăng dần; mỗi nhiệm kỳ có tối đa một leader. Nhiệm kỳ giống số khoá của một cuộc họp: ai thấy số lớn hơn thì biết mình đã lỗi thời.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Follower nghe nhịp tim</span><span class="lz-d">Leader gửi tin "tôi còn sống" đều đặn (heartbeat). Follower nhận được thì yên tâm, đặt lại đồng hồ chờ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hết hạn chờ → ứng viên</span><span class="lz-d">Quá hạn bầu cử (election timeout) mà không nghe leader: tăng nhiệm kỳ lên 1, tự bỏ phiếu cho mình, xin phiếu của mọi người.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cho phiếu</span><span class="lz-d">Mỗi thành viên chỉ cho MỘT phiếu mỗi nhiệm kỳ, và chỉ cho ứng viên có log ít nhất cũng mới bằng log của mình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đủ đa số → leader</span><span class="lz-d">Ứng viên có quá nửa phiếu thì thành leader, gửi nhịp tim ngay để dẹp cuộc bầu khác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi: sao chép log</span><span class="lz-d">Client gửi lệnh ghi; leader thêm vào log của mình, gửi cho follower, chờ trả lời.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Quá nửa có rồi → commit</span><span class="lz-d">Mục nằm trên đa số thành viên thì "commit": từ lúc này không bao giờ bị mất. Leader trả lời client; follower biết commit ở lần nhịp tim sau.</span></div>
</div>
<p>Thời gian chờ bầu cử được chọn <strong>ngẫu nhiên</strong> trong một khoảng, để không phải ai cũng hết hạn cùng lúc rồi chia phiếu hoà nhau mãi. Mặc định của etcd là nhịp tim 100 ms và hạn bầu cử 1000 ms (cờ <code>--heartbeat-interval</code>, <code>--election-timeout</code>; trang tuning của etcd khuyên hạn bầu cử gấp nhiều lần thời gian khứ hồi của mạng). Mô phỏng <code>02-raft.mjs</code> dùng tick thay mili-giây, giữ cùng tỉ lệ 1 : 10. <strong>Đó là mô phỏng</strong> của quy tắc trong bài báo Raft: nó bỏ qua đĩa, snapshot, PreVote, đổi thành viên và mạng thật. Đây là phần cốt lõi của luật phiếu và luật commit, đúng ba đoạn trích từ chương trình (nội dung giữ nguyên, chỉ xuống dòng và thụt lề cho dễ đọc):</p>
<pre><code class="language-javascript">upToDate(c, n) {
  const ln = n.log[this.last(n)];
  return c.lastTerm &gt; ln.term ||
    (c.lastTerm === ln.term &amp;&amp; c.lastIdx &gt;= this.last(n));
}

const ok = x.term === n.term &amp;&amp; (n.votedFor === null || n.votedFor === m.from) &amp;&amp; this.upToDate(x, n);

advance(n) {
  for (let i = this.last(n); i &gt; n.commit; i--) {
    if (n.log[i].term !== n.term) break;
    if (n.match.filter((m) =&gt; m &gt;= i).length &gt;= this.q) {
      this.say(&#96;&#36;{n.name} (leader) thấy mục #&#36;{i} "&#36;{n.log[i].cmd}" đã nằm trên &#36;{n.match.filter((m) =&gt; m &gt;= i).length}/&#36;{this.n} thành viên ≥ quorum &#36;{this.q} ⇒ COMMIT tới #&#36;{i}&#96;);
      n.commit = i; break;
    }
  }
}</code></pre>
<p>Chú thích các tên chưa gặp: <code>n</code> là thành viên đang xét; <code>c</code> là yêu cầu xin phiếu của ứng viên (<code>c.lastTerm</code>, <code>c.lastIdx</code> = nhiệm kỳ và vị trí mục cuối trong log của ứng viên); <code>this.last(n)</code> là vị trí mục cuối trong log của <code>n</code>; <code>this.q</code> là quorum. Riêng <code>n.match</code> là một mảng do <strong>leader</strong> giữ: <code>n.match[i]</code> là vị trí mục cuối cùng mà leader biết chắc thành viên <code>i</code> đã có (leader tự điền cho chính mình khi thêm mục). Vậy <code>n.match.filter((m) => m &gt;= i).length</code> đếm xem có bao nhiêu thành viên đã nhận tới mục <code>i</code> — đủ <code>this.q</code> người thì mục <code>i</code> được commit.</p>
<p>Đọc ba đoạn đó: ứng viên chỉ được phiếu nếu log của nó <strong>không cũ hơn</strong> log của người cho phiếu; một thành viên chỉ cho một ứng viên mỗi nhiệm kỳ; leader chỉ commit mục thuộc <em>nhiệm kỳ của mình</em> khi đã nằm trên ≥ quorum thành viên. Bây giờ chạy:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/02-raft.mjs</code></pre>
<p><strong>Kịch bản A</strong> — cụm 3 thành viên khởi động, bầu leader, ghi một mục. Để ý ba điều: leader chỉ thắng khi có "2/3, cần 2"; mục đầu tiên là một <em>mục rỗng</em> leader mới tự thêm để chốt các mục cũ; và <strong>follower biết commit chậm hơn leader</strong> (commit=1 trong khi leader đã commit=2 — chúng sẽ cập nhật ở nhịp tim kế):</p>
<div class="out">=== A. Cụm 3 thành viên khởi động, bầu leader, ghi một mục ===
t=0101 m1 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=0103 m1 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 1
t=0105 m1 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #1
t=0133 client gửi "put /registry/pods/default/web" tới m1 (leader): ghi vào log của leader ở vị trí #2 — CHƯA commit
t=0135 m1 (leader) thấy mục #2 "put /registry/pods/default/web" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #2
  [trạng thái sau khi ghi]
    m1  leader    nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  follower  nhiệm kỳ 1  commit=1  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m3  follower  nhiệm kỳ 1  commit=1  log=[1:(mục rỗng) 1:put /registry/pods/default/web]</div>
<p><strong>Kịch bản B</strong> — leader chết. Hai thành viên còn lại ≥ quorum 2, nên sau một hạn chờ một trong hai thành ứng viên, lên nhiệm kỳ 2, thắng, và cụm <strong>vẫn ghi được</strong>. Dữ liệu cũ không mất vì mọi mục đã commit nằm sẵn trên đa số, mà đa số luôn chung ít nhất một người với đa số đang sống:</p>
<div class="out">=== B. Leader chết: còn 2/3 ≥ quorum 2 ⇒ bầu leader mới, vẫn ghi được ===
t=0138 &gt;&gt;&gt; m1 CHẾT (giữ nguyên nhiệm kỳ + log đã ghi đĩa)
t=0263 m2 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=0265 m2 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 2
t=0267 m2 (leader) thấy mục #3 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #3
t=0295 client gửi "put /registry/pods/default/api" tới m2 (leader): ghi vào log của leader ở vị trí #4 — CHƯA commit
t=0297 m2 (leader) thấy mục #4 "put /registry/pods/default/api" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #4
  [còn 2 thành viên sống]
    m1  chết      nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]</div>
<div class="callout ok"><p><strong>Ý then chốt — hai đa số luôn chạm nhau.</strong> Trong 5 người, bất kỳ hai nhóm 3 người nào cũng có ít nhất 1 người chung. Vì vậy một mục đã nằm trên đa số sẽ có mặt ở ít nhất một người trong <em>mọi</em> đa số tiếp theo, và luật "chỉ bầu ứng viên có log mới ít nhất bằng mình" đảm bảo người đó thắng cuộc bầu chứ không bị bỏ qua. Cả Raft đứng trên một câu đó. Cũng vì thế <strong>hai leader không thể cùng commit trong hai mảnh mạng khác nhau</strong>: chỉ một mảnh có đa số.</p></div>
<p><strong>Kịch bản D</strong> chứng minh điều đó. Cụm 5 thành viên bị chia mạng và leader cũ bị kẹt ở mảnh thiểu số (2 người). Client vẫn ghi được vào leader cũ — vào log của nó — nhưng mục ấy <strong>không bao giờ commit</strong>, vì không tới được 3 thành viên. Mảnh đa số (3 người) bầu leader mới ở nhiệm kỳ 2 và commit mục khác ở đúng vị trí đó. Khi mạng nối lại, leader cũ thấy nhiệm kỳ cao hơn, hạ xuống follower và <strong>xoá mục chưa commit</strong> để theo log của leader mới. Mô phỏng cũng bật <em>CheckQuorum</em>: leader không nghe được đa số thì tự hạ xuống (dòng ở t=0353):</p>
<div class="out">=== D. 5 thành viên, leader bị chia mạng ở phía thiểu số 2|3 ===
t=0151 m1 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0153 m1 đủ phiếu (3/5, cần 3) ⇒ LEADER của nhiệm kỳ 1
t=0155 m1 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #1
t=0183 client gửi "put /registry/secrets/default/db" tới m1 (leader): ghi vào log của leader ở vị trí #2 — CHƯA commit
t=0185 m1 (leader) thấy mục #2 "put /registry/secrets/default/db" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #2
t=0188 &gt;&gt;&gt; MẠNG BỊ CHIA: {m1,m2} | {m3,m4,m5}
t=0188 client gửi "put /registry/pods/default/ghost" tới m1 (leader): ghi vào log của leader ở vị trí #3 — CHƯA commit
t=0289 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0291 m3 đủ phiếu (3/5, cần 3) ⇒ LEADER của nhiệm kỳ 2
t=0293 m3 (leader) thấy mục #3 "(mục rỗng)" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #3
t=0353 m1 (leader) chỉ nghe được 2/5 thành viên &lt; quorum 3 ⇒ tự hạ xuống follower (CheckQuorum)
t=0465 m2 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 2, tự bỏ phiếu cho mình, xin phiếu của 4 thành viên khác
t=0513 client gửi "put /registry/pods/default/real" tới m3 (leader): ghi vào log của leader ở vị trí #4 — CHƯA commit
t=0515 m3 (leader) thấy mục #4 "put /registry/pods/default/real" đã nằm trên 3/5 thành viên ≥ quorum 3 ⇒ COMMIT tới #4
  [trước khi nối mạng]
    m1  follower  nhiệm kỳ 2  commit=2  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 1:put /registry/pods/default/ghost]
    m2  candidate nhiệm kỳ 2  commit=2  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 1:put /registry/pods/default/ghost]
    m3  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m4  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m5  follower  nhiệm kỳ 2  commit=3  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
t=0518 &gt;&gt;&gt; MẠNG NỐI LẠI
t=0522 m1 xoá mục xung đột #3 "put /registry/pods/default/ghost" (nhiệm kỳ 1) và các mục sau nó — theo log của leader
t=0522 m2 xoá mục xung đột #3 "put /registry/pods/default/ghost" (nhiệm kỳ 1) và các mục sau nó — theo log của leader
  [sau khi nối mạng]
    m1  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m2  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m3  leader    nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m4  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]
    m5  follower  nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/secrets/default/db 2:(mục rỗng) 2:put /registry/pods/default/real]</div>
<p>Bài học vận hành: <strong>"ghi thành công" chỉ có nghĩa khi leader báo commit</strong>. etcd không trả "OK" cho mục chỉ nằm trên leader. Vì thế một client không bao giờ thấy mục "ma" kia là thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm thành viên để etcd chạy nhanh hơn.</strong> Chỉ MỘT leader nhận ghi, và mỗi lần ghi phải chờ đa số trả lời. Thêm thành viên thì <em>tăng khả năng chịu lỗi</em> (tới một mức) nhưng <em>không tăng tốc ghi</em>; thường còn chậm hơn vì phải đợi nhiều máy hơn. Cụm chậm vì đĩa hay mạng thì sửa đĩa, mạng — đừng thêm máy.</p></div>
<h4>Đọc có cũ không?</h4>
<p>Mặc định etcd trả lời đọc kiểu <strong>linearizable (tuyến tính hoá — luôn thấy bản mới nhất đã commit)</strong>: thành viên nhận đọc phải hỏi leader một vòng để chắc mình chưa lỗi thời. Công cụ <code>etcdctl get</code> có cờ <code>--consistency=s</code> cho đọc <strong>serializable</strong>: trả thẳng từ bản sao cục bộ, nhanh hơn nhưng có thể cũ. Kubernetes cũng có hai kiểu đọc tương tự (đọc từ cache của apiserver khi <code>resourceVersion=0</code>, hoặc đọc "mới nhất" phải hỏi etcd) — đủ để bạn hiểu vì sao <code>kubectl get</code> thường chỉ trễ vài giây. Lưu ý: đọc từ cache <em>có thể đi lùi</em> — khi có nhiều kube-apiserver (HA), mỗi cái giữ một cache riêng, nên hai lần đọc <code>resourceVersion=0</code> liên tiếp có thể rơi vào hai apiserver khác nhau và lần sau thấy bản <em>cũ hơn</em> lần trước. Muốn chắc chắn thấy bản mới nhất thì đừng đặt <code>resourceVersion=0</code> (apiserver sẽ hỏi etcd). Khái niệm nhất quán đầy đủ sẽ học ở khoá Hệ thống phân tán (<a href="/courses/distributed-systems/learn?lessonSlug=dist-5-3-mo-hinh">Linearizable, tuần tự, nhân quả và nhất quán cuối cùng</a> — đang soạn).</p>

<h3>4. Quorum: vì sao 3 hoặc 5, không phải 4</h3>
<p>Quorum là số thành viên tối thiểu phải đồng ý: <code>floor(n/2) + 1</code> — quá nửa. Số thành viên chết mà cụm vẫn chịu được là <code>n − quorum</code>. Thay vì tin công thức, hãy <strong>vét cạn</strong>: chương trình thử mọi tập thành viên chết và đếm. Đây là đoạn trích đúng từ <code>01-quorum.mjs</code>:</p>
<pre><code class="language-javascript">const quorum = (n) =&gt; Math.floor(n / 2) + 1;

for (let n = 1; n &lt;= 7; n++) {
  const q = quorum(n);
  let maxOk = -1;
  for (let k = 0; k &lt;= n; k++) {
    let allOk = true;
    for (let mask = 0; mask &lt; 1 &lt;&lt; n; mask++) {
      let dead = 0; for (let i = 0; i &lt; n; i++) if (mask &gt;&gt; i &amp; 1) dead++;
      if (dead !== k) continue;
      if (n - dead &lt; q) { allOk = false; break; }
    }
    if (allOk) maxOk = k; else break;
  }</code></pre>
<pre><code class="language-bash">node chay/cka-1-3-etcd/01-quorum.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải etcd thật) — quy tắc: đa số = floor(n/2)+1 thành viên (etcd.io/docs/v3.5/faq/)

n  quorum  chịu_mất  vét_cạn(chịu được mọi tập chết ≤ k?)
1  1       0         chịu được tới 0 thành viên chết ✓ khớp công thức
2  2       0         chịu được tới 0 thành viên chết ✓ khớp công thức
3  2       1         chịu được tới 1 thành viên chết ✓ khớp công thức
4  3       1         chịu được tới 1 thành viên chết ✓ khớp công thức
5  3       2         chịu được tới 2 thành viên chết ✓ khớp công thức
6  4       2         chịu được tới 2 thành viên chết ✓ khớp công thức
7  4       3         chịu được tới 3 thành viên chết ✓ khớp công thức

Xác suất MẤT quorum trong cùng khoảng thời gian, giả định mỗi thành viên hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  n=1: 1.000e-2
  n=2: 1.990e-2
  n=3: 2.980e-4
  n=4: 5.920e-4
  n=5: 9.851e-6
  n=6: 1.955e-5
  n=7: 3.417e-7</div>
<p>Nhìn cột "chịu_mất": 3 thành viên chịu mất <strong>1</strong>; 4 thành viên <em>cũng chỉ</em> chịu mất 1; 5 chịu mất 2; 6 cũng chỉ 2. Thành viên thứ 4 làm quorum tăng từ 2 lên 3 — cụm phải có nhiều máy sống hơn mới làm việc — nhưng không cho thêm chỗ chết nào. Vậy <strong>thêm máy mà không thêm khả năng chịu lỗi</strong>. Còn tệ hơn: thêm một máy là thêm một chỗ có thể hỏng. Phép tính dưới đây (GIẢ ĐỊNH: mỗi máy hỏng độc lập với xác suất 1% trong cùng một khoảng thời gian — số để tính, không phải số đo thật) cho thấy cụm 4 <em>dễ mất quorum hơn</em> cụm 3, gần gấp đôi:</p>
<div class="out">Xác suất MẤT quorum trong cùng khoảng thời gian, giả định mỗi thành viên hỏng độc lập với p = 0.01 (giả định để tính, không phải số đo):
  n=1: 1.000e-2
  n=2: 1.990e-2
  n=3: 2.980e-4
  n=4: 5.920e-4
  n=5: 9.851e-6
  n=6: 1.955e-5
  n=7: 3.417e-7</div>
<p>Bạn tự tính lại được: với n=3, mất quorum khi ≥ 2 máy hỏng: <code>3·p²·(1−p) + p³ ≈ 2,98×10⁻⁴</code>; với n=4 (quorum 3) cũng mất khi ≥ 2 máy hỏng: <code>6·p²·(1−p)² + 4·p³·(1−p) + p⁴ ≈ 5,92×10⁻⁴</code> — 6 cách chọn đúng 2 máy hỏng, 4 cách chọn đúng 3, 1 cách hỏng cả 4. Thay p = 0,01: 5,88×10⁻⁴ + 3,96×10⁻⁶ + 1×10⁻⁸ ≈ 5,92×10⁻⁴, gần gấp đôi 2,98×10⁻⁴ của n=3 (đúng cột n=3 và n=4 trong output trên) vì có nhiều cách chọn 2 máy hỏng trong 4 máy. Số lẻ luôn "đáng tiền" hơn số chẵn liền sau nó.</p>
<p>Chia mạng còn nguy hiểm hơn cho số chẵn. Kịch bản E: cụm 4 bị chia đôi 2|2 — <strong>không mảnh nào có 3 phiếu</strong>, cả cụm tê liệt dù ai cũng còn sống. Cùng lúc, cụm 3 bị chia 2|1 thì mảnh 2 người vẫn đủ quorum 2 và làm việc tiếp. (Chú ý nhiệm kỳ của các ứng viên cứ vọt lên vì ai cũng hết hạn rồi xin phiếu không thành. <strong>Chú thích:</strong> etcd ≥ 3.5 có PreVote nên term không vọt; đây là hành vi của Raft thuần mà mô phỏng (đã bỏ PreVote) làm lộ ra — đừng đi tìm term tăng vọt trên cụm thật ở B7.)</p>
<div class="out">=== E. 4 thành viên bị chia đôi 2|2: không mảnh nào có 3 phiếu ===
t=0121 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 1, tự bỏ phiếu cho mình, xin phiếu của 3 thành viên khác
t=0123 m3 đủ phiếu (3/4, cần 3) ⇒ LEADER của nhiệm kỳ 1
t=0125 m3 (leader) thấy mục #1 "(mục rỗng)" đã nằm trên 3/4 thành viên ≥ quorum 3 ⇒ COMMIT tới #1
t=0153 &gt;&gt;&gt; MẠNG BỊ CHIA: {m1,m2} | {m3,m4}
t=1653 (đã chạy 1500 tick im lặng) số leader hiện có: 0
  [cụm 4 thành viên chia 2|2]
    m1  follower  nhiệm kỳ 13  commit=1  log=[1:(mục rỗng)]
    m2  candidate nhiệm kỳ 13  commit=1  log=[1:(mục rỗng)]
    m3  follower  nhiệm kỳ 10  commit=1  log=[1:(mục rỗng)]
    m4  candidate nhiệm kỳ 10  commit=1  log=[1:(mục rỗng)]
  So sánh: cụm 3 thành viên chia 2|1 ⇒ số leader sau 600 tick: 1 (mảnh 2 thành viên có đủ quorum 2)</div>
<p>Đọc luôn bảng tình huống đọc từ <code>ket-cum.yaml</code> (tệp bạn có thể sửa để thêm tình huống của riêng mình):</p>
<div class="out">Đọc ket-cum.yaml:
  - kind trên laptop (1 thành viên): còn 1/1 ≥ quorum 1 ⇒ bầu và ghi được
  - 3 thành viên, khoẻ: còn 3/3 ≥ quorum 2 ⇒ bầu và ghi được
  - 3 thành viên, chết 1: còn 2/3 ≥ quorum 2 ⇒ bầu và ghi được
  - 3 thành viên, chết 2: còn 1/3 &lt; quorum 2 ⇒ không bầu được leader, không ghi được
  - 4 thành viên, chết 1: còn 3/4 ≥ quorum 3 ⇒ bầu và ghi được
  - 4 thành viên, chết 2: còn 2/4 &lt; quorum 3 ⇒ không bầu được leader, không ghi được
  - 5 thành viên, chết 2: còn 3/5 ≥ quorum 3 ⇒ bầu và ghi được
  - 5 thành viên, chết 3: còn 2/5 &lt; quorum 3 ⇒ không bầu được leader, không ghi được
  - 4 thành viên, mạng chia đôi 2|2: mảnh 2|2: không mảnh nào đạt quorum 3 ⇒ KHÔNG ai ghi được
  - 5 thành viên, mạng chia 3|2: mảnh 3|2: mảnh 3 thành viên đủ quorum 3 ⇒ mảnh này vẫn bầu và ghi được; mảnh còn lại không ghi được</div>
<table><thead><tr><th>Số thành viên</th><th>Quorum</th><th>Chịu mất</th><th>Khi nào dùng</th></tr></thead><tbody>
<tr><td>1</td><td>1</td><td>0</td><td>Học tập, kind trên laptop, cụm thử nghiệm. Mất máy là mất cụm.</td></tr>
<tr><td>2</td><td>2</td><td>0</td><td><strong>Đừng.</strong> Không chịu được lỗi nào, lại có thêm một máy để hỏng.</td></tr>
<tr><td>3</td><td>2</td><td>1</td><td>Phổ biến nhất ở production: đủ cho phần lớn cụm.</td></tr>
<tr><td>4</td><td>3</td><td>1</td><td><strong>Đừng.</strong> Giống 3 về chịu lỗi nhưng đắt hơn và dễ chia 2|2.</td></tr>
<tr><td>5</td><td>3</td><td>2</td><td>Cụm cần sống qua lúc đang bảo trì một máy mà vẫn chịu thêm một sự cố.</td></tr>
<tr><td>6, 7…</td><td>4…</td><td>2, 3…</td><td>Hiếm. Ghi chậm dần; tài liệu etcd khuyên cụm thường 3 hoặc 5.</td></tr>
</tbody></table>
<h4>"Nếu… thì sao" khi thiết kế</h4>
<ul>
<li><strong>Cụm 3, đang bảo trì một máy (kéo ra vá hệ điều hành) thì máy thứ hai hỏng?</strong> Còn 1/3, mất quorum. Đó là lý do bảo trì <em>từng máy một</em>, chờ máy trước khoẻ lại rồi mới đụng máy sau, và là lý do cụm quan trọng chọn 5.</li>
<li><strong>Rải 3 thành viên qua 2 vùng (zone)?</strong> Vùng nào có 2 thành viên mà mất thì mất luôn quorum. Muốn chịu mất cả một vùng cần ít nhất 3 vùng, mỗi vùng 1 thành viên (hoặc 5 thành viên chia 2-2-1).</li>
<li><strong>Cụm kubeadm "stacked" (etcd chạy chung máy với control plane)?</strong> Mất một máy control plane = mất đồng thời một kube-apiserver <em>và</em> một thành viên etcd. Chuyện này thuộc bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
</ul>

<h3>5. Mất quorum thì cụm ra sao</h3>
<p>Kịch bản C đi tiếp từ B: 3 thành viên, chết thêm một, chỉ còn 1/3 &lt; quorum 2. Người sống sót cứ làm ứng viên mãi — nhiệm kỳ tăng — nhưng không thu được phiếu nào, và <strong>mọi lệnh ghi bị từ chối</strong>. (Chú thích: etcd ≥ 3.5 có PreVote nên term không vọt; đây là hành vi của Raft thuần mà mô phỏng làm lộ ra — trên cụm thật ở B7 đừng chờ term tăng vọt.) Rồi một thành viên sống lại, đủ 2/3, cụm tự bầu leader mới, ghi tiếp, <strong>không mất mục nào đã commit</strong>:</p>
<div class="out">=== C. Chết thêm một thành viên: còn 1/3 &lt; quorum 2 ⇒ không ai thắng được cuộc bầu ===
t=0300 &gt;&gt;&gt; m2 CHẾT (giữ nguyên nhiệm kỳ + log đã ghi đĩa)
t=1001 (đã chạy 700 tick im lặng) m3 vẫn là "candidate", nhiệm kỳ đã vọt lên 6 mà không có leader nào
t=1001 client gửi "put /registry/pods/default/db" tới m3: TỪ CHỐI — không phải leader
  [một mình còn sống]
    m1  chết      nhiệm kỳ 1  commit=2  log=[1:(mục rỗng) 1:put /registry/pods/default/web]
    m2  chết      nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  candidate nhiệm kỳ 6  commit=3  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
--- Sống lại 1 thành viên đã chết (đủ 2/3 ≥ quorum) ---
t=1001 &gt;&gt;&gt; m1 SỐNG LẠI, bắt đầu là follower (nhiệm kỳ 1)
t=1053 m3 hết hạn chờ tin leader ⇒ ứng viên, nhiệm kỳ 7, tự bỏ phiếu cho mình, xin phiếu của 2 thành viên khác
t=1055 m3 đủ phiếu (2/3, cần 2) ⇒ LEADER của nhiệm kỳ 7
t=1061 m3 (leader) thấy mục #5 "(mục rỗng)" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #5
t=1095 client gửi "put /registry/pods/default/db" tới m3 (leader): ghi vào log của leader ở vị trí #6 — CHƯA commit
t=1097 m3 (leader) thấy mục #6 "put /registry/pods/default/db" đã nằm trên 2/3 thành viên ≥ quorum 2 ⇒ COMMIT tới #6
  [sau khi lấy lại quorum]
    m1  follower  nhiệm kỳ 7  commit=5  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api 7:(mục rỗng) 7:put /registry/pods/default/db]
    m2  chết      nhiệm kỳ 2  commit=4  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api]
    m3  leader    nhiệm kỳ 7  commit=6  log=[1:(mục rỗng) 1:put /registry/pods/default/web 2:(mục rỗng) 2:put /registry/pods/default/api 7:(mục rỗng) 7:put /registry/pods/default/db]</div>
<p>Mất quorum là <strong>tạm dừng ghi</strong>, không phải mất dữ liệu. Đây là điểm người mới hay nhầm nhất. Trên cụm Kubernetes, tạm dừng ghi nghĩa là gì? Theo cách Kubernetes thiết kế, ta có thể suy ra (và bạn tự kiểm ở bước B7):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl và mọi client của apiserver</div><div class="lz-nsub">Đọc/ghi báo lỗi hoặc treo tới khi hết hạn chờ. apiserver vẫn chạy nhưng không còn nói chuyện được với etcd; kiểm tra sức khoẻ của nó (<code>/readyz</code>) có dòng etcd không đạt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod ĐANG chạy trên worker</div><div class="lz-nsub">Vẫn chạy. Container không cần etcd để sống; kubelet giữ được bản mô tả pod đã nhận. Đây là lý do cụm "đứng" nhưng ứng dụng thường vẫn phục vụ được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mọi việc CẦN ghi</div><div class="lz-nsub">Không xảy ra: không tạo Pod mới, không scale, không rolling update, ReplicaSet không thay Pod chết, HPA không đổi số bản sao, node hỏng không được đánh dấu để đuổi Pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">scheduler và controller-manager</div><div class="lz-nsub">Không ghi được kể cả việc gia hạn "hợp đồng làm leader" của chúng (leader election dùng đối tượng Lease nằm trong etcd), nên thường tự thoát rồi được kubelet dựng lại. Chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Khi quorum trở lại</div><div class="lz-nsub">Cụm tự hồi phục: các vòng đối soát chạy lại và kéo trạng thái thực tế về trạng thái mong muốn. Dữ liệu đã commit còn nguyên.</div></div></div>
</div>
<p>Hình dung bằng toà nhà: hội đồng không họp được ⇒ không ai ký thêm giấy tờ mới. Nhưng <strong>khách vẫn ở trong phòng, đèn vẫn sáng</strong> — chỉ là nếu có ai làm đổ đồ thì chưa có người dọn.</p>
<h4>Cây quyết định khi etcd có vấn đề</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Còn bao nhiêu thành viên SỐNG?</span><span class="lz-d">Đếm bằng member list / endpoint status ở bước B2. Còn ≥ quorum thì cụm vẫn ghi được — chuyển sang việc thay thành viên hỏng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thành viên chết có sống lại được không?</span><span class="lz-d">Máy chỉ tắt, mạng đứt, tiến trình bị kill: khởi động lại / nối mạng. Đây là trường hợp hay gặp nhất và KHÔNG cần khôi phục gì cả.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đĩa của chúng còn nguyên?</span><span class="lz-d">Còn: đưa thành viên về với dữ liệu cũ. Mất: thành viên mất vĩnh viễn — nếu cụm còn quorum thì gỡ nó và thêm thành viên mới (<code>member remove</code>, <code>member add</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mất quorum VĨNH VIỄN?</span><span class="lz-d">Khôi phục từ snapshot gần nhất vào thư mục dữ liệu mới (bài 4.3). Mọi thay đổi sau snapshot sẽ MẤT — vì thế cần snapshot theo lịch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chưa có snapshot nào?</span><span class="lz-d">Cờ <code>--force-new-cluster</code> dựng lại cụm 1 thành viên từ dữ liệu của một thành viên còn sống. Là phương án cuối cùng và có thể thiếu những mục thành viên đó chưa kịp nhận. Đọc kỹ tài liệu etcd trước khi dùng.</span></div>
</div>
<div class="callout danger"><p><strong>Nguy hiểm — khôi phục vội thì mất dữ liệu.</strong> Khi cụm "đơ", phản xạ sai phổ biến là chạy ngay <code>snapshot restore</code>. Nhưng nếu chỉ cần bật lại một máy tắt, khôi phục từ snapshot cũ sẽ <em>ghi đè trạng thái mới hơn bằng trạng thái cũ</em>. Quy tắc: <strong>chẩn đoán trước (còn bao nhiêu thành viên sống, vì sao chết), khôi phục sau cùng</strong>. Thao tác khôi phục đầy đủ ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>, diễn tập ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mất quorum nghĩa là mất dữ liệu".</strong> Không. Dữ liệu đã commit vẫn nằm trên đĩa của các thành viên còn lại, kể cả những thành viên đang tắt. Chỉ khi mất <em>đĩa</em> của thành viên mà không có bản sao lưu nào nữa thì mới mất thật. Hai chuyện — "tạm không ghi được" và "mất dữ liệu" — có cách xử lý trái ngược nhau.</p></div>

<h3>6. Soi etcd trên cụm kubeadm: manifest, cổng, chứng chỉ</h3>
<p>Trên cụm kubeadm, etcd là một <strong>static pod</strong> (kubelet tự chạy từ tệp, không qua lễ tân — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> giải thích kỹ). Tệp ở <code>/etc/kubernetes/manifests/etcd.yaml</code>. Dưới đây là bản <strong>rút gọn theo cấu trúc kubeadm</strong> (do bài soạn, không phải output thật của kubeadm — máy bạn sẽ có thêm vài cờ và một tag ảnh cụ thể):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  annotations:
    kubeadm.kubernetes.io/etcd.advertise-client-urls: https://192.168.64.10:2379
  labels:
    component: etcd
    tier: control-plane
  name: etcd
  namespace: kube-system
spec:
  containers:
    - name: etcd
      image: "registry.k8s.io/etcd:&lt;tag-do-kubeadm-chon&gt;"
      command:
        - etcd
        - --advertise-client-urls=https://192.168.64.10:2379
        - --cert-file=/etc/kubernetes/pki/etcd/server.crt
        - --client-cert-auth=true
        - --data-dir=/var/lib/etcd
        - --initial-advertise-peer-urls=https://192.168.64.10:2380
        - --initial-cluster=cp1=https://192.168.64.10:2380
        - --key-file=/etc/kubernetes/pki/etcd/server.key
        - --listen-client-urls=https://127.0.0.1:2379,https://192.168.64.10:2379
        - --listen-metrics-urls=http://127.0.0.1:2381
        - --listen-peer-urls=https://192.168.64.10:2380
        - --name=cp1
        - --peer-cert-file=/etc/kubernetes/pki/etcd/peer.crt
        - --peer-client-cert-auth=true
        - --peer-key-file=/etc/kubernetes/pki/etcd/peer.key
        - --peer-trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt
        - --snapshot-count=10000
        - --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt
      volumeMounts:
        - mountPath: /var/lib/etcd
          name: etcd-data
        - mountPath: /etc/kubernetes/pki/etcd
          name: etcd-certs
  hostNetwork: true
  priorityClassName: system-node-critical
  volumes:
    - hostPath:
        path: /etc/kubernetes/pki/etcd
        type: DirectoryOrCreate
      name: etcd-certs
    - hostPath:
        path: /var/lib/etcd
        type: DirectoryOrCreate
      name: etcd-data</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">--data-dir=/var/lib/etcd</span><span class="v">Nơi etcd đặt <code>member/wal</code> và <code>member/snap</code>. Phải khớp một volume <code>hostPath</code>, nếu không dữ liệu nằm trong lớp ghi của container và mất khi pod tạo lại.</span></div>
  <div class="kv"><span class="k">--listen-client-urls</span><span class="v">Nơi etcd NGHE client (apiserver). Mặc định kubeadm: <code>127.0.0.1</code> và IP của node, cổng 2379. Không bao giờ để <code>0.0.0.0</code>.</span></div>
  <div class="kv"><span class="k">--listen-peer-urls</span><span class="v">Nơi etcd NGHE các thành viên khác, cổng 2380. Chỉ cần mở giữa các node control plane.</span></div>
  <div class="kv"><span class="k">--initial-cluster</span><span class="v">Danh sách thành viên lúc dựng cụm (<code>tên=địa chỉ peer</code>). Số phần tử là số thành viên — nên lẻ.</span></div>
  <div class="kv"><span class="k">--client-cert-auth, --trusted-ca-file</span><span class="v">Bắt client xuất trình chứng chỉ do CA <em>của etcd</em> ký. Thiếu là ai nối được cổng 2379 cũng đọc được mọi thứ.</span></div>
  <div class="kv"><span class="k">--peer-client-cert-auth</span><span class="v">Như trên nhưng cho kết nối giữa các thành viên.</span></div>
  <div class="kv"><span class="k">--listen-metrics-urls</span><span class="v">Cổng 2381, chỉ ở 127.0.0.1: để xem chỉ số và kiểm sức khoẻ (probe).</span></div>
  <div class="kv"><span class="k">--snapshot-count</span><span class="v">Sau bao nhiêu giao dịch commit thì etcd chụp snapshot Raft nội bộ để cắt WAL.</span></div>
</div>
<p>Chương trình <code>05-manifest-etcd.mjs</code> đọc hai tệp YAML (<code>etcd-manifest-tot.yaml</code> và <code>etcd-manifest-hong.yaml</code>) bằng js-yaml và <strong>đối chiếu tĩnh</strong> với tám luật mà chương trình áp dụng (đọc ở output bên dưới). Nó không chạy etcd; luật là của bài, dựa trên tài liệu etcd về bảo mật và trang PKI của Kubernetes:</p>
<pre><code class="language-bash">node chay/cka-1-3-etcd/05-manifest-etcd.mjs</code></pre>
<div class="out">== etcd-manifest-tot.yaml: kind=Pod metadata.name=etcd namespace=kube-system — 17 cờ
✓ client-cert-auth=true (ai nối cổng 2379 cũng phải có chứng chỉ)
✓ peer-client-cert-auth=true (thành viên nói chuyện với nhau bằng chứng chỉ)
✓ listen-client-urls không nghe trên 0.0.0.0
✓ trusted-ca-file là CA RIÊNG của etcd (pki/etcd/ca.crt)
✓ data-dir=/var/lib/etcd nằm trong một volumeMount
✓ hostPath của volume "etcd-data" khớp data-dir
✓ initial-cluster có số thành viên LẺ (đang 1)
✓ priorityClassName=system-node-critical (không bị đuổi khi node thiếu tài nguyên)
…
== etcd-manifest-hong.yaml: kind=Pod metadata.name=etcd namespace=kube-system — 14 cờ
✗ client-cert-auth=true (ai nối cổng 2379 cũng phải có chứng chỉ) — đang là "false" ⇒ ai tới được cổng 2379 đọc được cả cụm
✗ peer-client-cert-auth=true (thành viên nói chuyện với nhau bằng chứng chỉ) — thiếu cờ ⇒ thành viên giả mạo có thể xin vào cụm
✗ listen-client-urls không nghe trên 0.0.0.0 — đang nghe https://0.0.0.0:2379 ⇒ mọi giao diện mạng
✗ trusted-ca-file là CA RIÊNG của etcd (pki/etcd/ca.crt) — đang là /etc/kubernetes/pki/ca.crt ⇒ chứng chỉ do CA cụm ký sẽ được etcd tin
✗ data-dir=/var/lib/etcd-moi nằm trong một volumeMount — không volume nào gắn vào /var/lib/etcd-moi ⇒ dữ liệu ghi vào lớp ghi của container, mất khi pod tạo lại
✗ hostPath của etcd-data khớp data-dir — data-dir=/var/lib/etcd-moi nhưng hostPath=/var/lib/etcd ⇒ sau khôi phục vào thư mục mới, nhớ sửa CẢ hai chỗ
✗ initial-cluster có số thành viên LẺ (đang 2) — 2 thành viên: quorum 2, chỉ chịu mất 0 — không hơn cụm 1
✗ priorityClassName=system-node-critical (không bị đuổi khi node thiếu tài nguyên) — thiếu ⇒ etcd có thể bị đuổi trước các pod thường

Tổng kết: bản tốt 0 lỗi, bản hỏng 8 lỗi</div>
<p>Một lỗi hay gặp lúc khôi phục: bạn khôi phục snapshot vào thư mục mới (ví dụ <code>/var/lib/etcd-moi</code>), sửa <code>--data-dir</code> mà quên sửa <code>hostPath</code> — dòng ✗ thứ năm và sáu ở trên mô tả đúng chuyện đó.</p>
<h4>PKI của etcd: một CA riêng</h4>
<p>kubeadm dùng <strong>CA riêng cho etcd</strong> (<code>/etc/kubernetes/pki/etcd/ca.crt</code>), tách khỏi CA của cụm. Lợi ích: chứng chỉ do CA cụm ký — ví dụ chứng chỉ của một người dùng — <em>không</em> được etcd tin. Chỉ kube-apiserver, mang chứng chỉ <code>apiserver-etcd-client</code> do CA etcd ký, mới nói chuyện được. Trong manifest apiserver (bài 1.2) bạn thấy các cờ <code>--etcd-servers</code>, <code>--etcd-cafile</code>, <code>--etcd-certfile</code>, <code>--etcd-keyfile</code> trỏ tới đó. Script <code>00-pki.sh</code> dựng lại cấu trúc ấy bằng <strong>openssl thật</strong> trong <code>tmp/</code> (không phải PKI của cụm thật), rồi kiểm chuỗi tin cậy — kể cả thử kiểm một chứng chỉ etcd bằng CA cụm để thấy nó thất bại:</p>
<pre><code class="language-bash">bash chay/cka-1-3-etcd/00-pki.sh</code></pre>
<div class="out">== etcd/ca.crt
subject=CN=etcd-ca
issuer=CN=etcd-ca
notAfter=Dec  6 15:20:42 2036 GMT
== etcd/server.crt
subject=CN=cp1
issuer=CN=etcd-ca
notAfter=Dec  9 15:20:42 2027 GMT
…
== SAN của etcd/server.crt
X509v3 Subject Alternative Name: 
    DNS:cp1, DNS:localhost, IP Address:192.168.64.10, IP Address:127.0.0.1, IP Address:0:0:0:0:0:0:0:1

== Công dụng (extendedKeyUsage)
etcd/server.crt:
    TLS Web Server Authentication, TLS Web Client Authentication
etcd/healthcheck-client.crt:
    TLS Web Client Authentication

== Chuỗi tin cậy
etcd/server.crt: OK
etcd/peer.crt: OK
apiserver-etcd-client.crt: OK
-- thử kiểm apiserver-etcd-client.crt bằng CA CỤM (không phải CA etcd):
O=system:masters, CN=kube-apiserver-etcd-client
error 20 at 0 depth lookup: unable to get local issuer certificate
error apiserver-etcd-client.crt: verification failed

== Còn hạn ít nhất 30 ngày? (-checkend 2592000)
Certificate will not expire
== Còn hạn ít nhất 400 ngày? (-checkend 34560000)
Certificate will expire</div>
<p>Ba điều đọc ra: chứng chỉ client và server của etcd sống 1 năm (<code>notAfter</code> cách đúng một năm — ở máy bạn ngày sẽ khác) còn CA 10 năm; chứng chỉ server có SAN gồm tên node, <code>localhost</code>, IP node và 127.0.0.1; và <code>openssl verify</code> bằng CA cụm báo <em>unable to get local issuer certificate</em>. <strong>Vì sao alias <code>ec</code> ở B2 dùng <code>server.crt</code>/<code>server.key</code> làm chứng chỉ <em>client</em>?</strong> Chạy được vì chứng chỉ server của etcd có <em>extendedKeyUsage</em> gồm cả <code>serverAuth</code> lẫn <code>clientAuth</code> (hai dòng "Công dụng" trong output trên), và nó do CA etcd ký — tức etcd tin nó. Đây là đường tắt tiện trên máy control plane; chứng chỉ client <em>đúng nghĩa</em> là <code>healthcheck-client</code> hoặc <code>apiserver-etcd-client</code>, chỉ có <code>clientAuth</code>.</p>
<p><strong>Stacked vs external.</strong> Mặc định kubeadm dựng etcd kiểu <em>stacked</em>: etcd là static pod chạy ngay trên mỗi node control plane (cấu trúc bạn đang học). Chế độ <em>external etcd</em> thì etcd chạy trên cụm máy riêng do bạn quản lý và cấp chứng chỉ; kubeadm chỉ nhận địa chỉ cùng ba tệp CA/cert/key cho apiserver, và control plane không có manifest etcd. Xem <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">hướng dẫn HA của kubeadm</a>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> đi sâu.</p>
<p>Bài 5.1 đi hết cây PKI; bài 5.2 dạy kiểm và gia hạn trước khi hết hạn — chứng chỉ etcd hết hạn là một trong những lý do cụm "tự nhiên chết".</p>

<h3>7. Chạy thử từng bước</h3>
<p><strong>Phần A — chạy trên máy soạn (1 bước thật, còn lại mô phỏng/đối chiếu tĩnh)</strong> (macOS arm64, Node 26.8.1, openssl 4.1.0, kubectl client v1.34.1 — máy bạn sẽ khác; người học dùng Node 22+). Máy soạn <strong>không có cụm và không có etcd</strong>, nên các chương trình là <em>mô phỏng</em> hoặc <em>đối chiếu tĩnh</em>, dòng đầu output ghi rõ. Bạn chạy lại từ thư mục gốc của dự án; riêng tệp <code>.yaml</code> đọc bằng js-yaml (đã có trong <code>node_modules</code>):</p>
<table><thead><tr><th>Bước</th><th>Lệnh</th><th>Thấy gì</th><th>Loại</th></tr></thead><tbody>
<tr><td>A1</td><td><code>bash chay/cka-1-3-etcd/00-pki.sh</code></td><td>PKI etcd: CA riêng, 5 chứng chỉ, hạn dùng, kiểm chuỗi tin cậy</td><td>openssl thật</td></tr>
<tr><td>A2</td><td><code>node chay/cka-1-3-etcd/03-mvcc.mjs</code></td><td>revision, create/mod/version, get --rev, compaction, giao dịch</td><td>mô phỏng</td></tr>
<tr><td>A3</td><td><code>node chay/cka-1-3-etcd/02-raft.mjs</code></td><td>năm kịch bản Raft: bầu, chết leader, mất quorum, chia mạng, 4 thành viên 2|2</td><td>mô phỏng</td></tr>
<tr><td>A4</td><td><code>node chay/cka-1-3-etcd/01-quorum.mjs</code></td><td>bảng quorum, vét cạn, xác suất, đọc ket-cum.yaml</td><td>mô phỏng + tính toán</td></tr>
<tr><td>A5</td><td><code>node chay/cka-1-3-etcd/05-manifest-etcd.mjs</code></td><td>đối chiếu manifest tốt/hỏng</td><td>đối chiếu tĩnh</td></tr>
<tr><td>A6</td><td><code>node chay/cka-1-3-etcd/04-registry-secret.mjs</code></td><td>Secret từ kubectl client và base64 -d; quy ước khoá /registry</td><td>kubectl thật + mô phỏng</td></tr>
</tbody></table>
<p><strong>Phần B — lệnh cho máy ảo kubeadm của bạn</strong> (3 máy <code>cp1</code>, <code>w1</code>, <code>w2</code> dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; nếu dùng cụm kind thì pod etcd tên <code>etcd-labflow-control-plane</code>, thay vào alias). Các lệnh dưới <strong>chưa chạy trong bài</strong>; mỗi khối có "cần thấy" và "Đạt khi". Trước hết, etcd trong image đã có sẵn <code>etcdctl</code>, nên ta gọi nó bằng <code>kubectl exec</code> và gói ba cờ chứng chỉ vào một alias — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1</a> sẽ dạy kỹ từng cờ; ở đây bạn chỉ cần dùng:</p>
<h4>B1. apiserver có thấy etcd không?</h4>
<pre><code class="language-bash">kubectl get --raw='/readyz?verbose' | grep -i etcd</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> ít nhất một dòng chứa chữ <code>etcd</code> bắt đầu bằng <code>[+]</code> và kết thúc <code>ok</code> (dấu <code>[-]</code> nghĩa là apiserver không thấy etcd khoẻ). <strong>Đạt khi</strong> mọi dòng etcd là <code>[+]</code>.</p></div>
<h4>B2. Ai là thành viên, ai là leader, to cỡ nào?</h4>
<pre><code class="language-bash">alias ec='kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key'
ec member list -w table
ec endpoint status -w table
ec endpoint health -w table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> bảng <code>member list</code> có cột ID, STATUS (<code>started</code>), NAME (<code>cp1</code>), PEER ADDRS, CLIENT ADDRS; bảng <code>endpoint status</code> có các cột gồm VERSION, DB SIZE, IS LEADER, RAFT TERM, RAFT INDEX; <code>endpoint health</code> báo healthy. Cụm 1 control plane có <strong>đúng 1 thành viên và nó là leader</strong> (IS LEADER = true). <strong>Đạt khi</strong> ghi lại được tên thành viên, phiên bản etcd và RAFT TERM.</p></div>
<h4>B3. Nhìn các khoá của Kubernetes</h4>
<pre><code class="language-bash">ec get /registry --prefix --keys-only | head -30
ec get /registry/namespaces --prefix --keys-only
ec get /registry/minions --prefix --keys-only</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> mỗi dòng là một khoá bắt đầu bằng <code>/registry/</code>, nhiều dòng thuộc <code>/registry/apiregistration.k8s.io/</code> hay <code>/registry/ranges/</code> (phần của cụm); các khoá namespace có <code>default</code>, <code>kube-system</code>…; khoá <code>minions</code> có tên ba node của bạn. <strong>Đạt khi</strong> thấy <code>/registry/minions/cp1</code> (Node nằm dưới <code>minions</code>, như bảng ở mục 2).</p></div>
<h4>B4. Giá trị là nhị phân, không phải JSON — và revision tăng</h4>
<pre><code class="language-bash">ec get /registry/namespaces/default --print-value-only | head -c 3; echo
ec get /registry/namespaces/default -w json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> lệnh đầu in ra ba chữ <code>k8s</code> (đầu của định dạng protobuf, sau đó là byte 0 không in được). Lệnh thứ hai in một dòng JSON có <code>header</code> chứa <code>revision</code> và mảng <code>kvs</code> có <code>create_revision</code>, <code>mod_revision</code>, <code>version</code> (khoá và giá trị hiện dạng base64). <strong>Đạt khi</strong> <code>header.revision</code> ≥ <code>mod_revision</code> của khoá — vì revision toàn cục luôn là lần ghi mới nhất của CẢ kho.</p></div>
<h4>B5. Nhìn thẳng vào static pod và thư mục dữ liệu (chạy trên cp1)</h4>
<pre><code class="language-bash">sudo grep -E 'data-dir|listen|client-cert-auth|trusted-ca|initial-cluster' /etc/kubernetes/manifests/etcd.yaml
sudo ls -l /var/lib/etcd/member
sudo ss -ltnp | grep -E ':(2379|2380|2381)'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> grep in các cờ như trong manifest rút gọn ở mục 6 (số cờ trong cụm của bạn có thể nhiều hơn); <code>ls</code> thấy hai thư mục <code>snap</code> và <code>wal</code>; <code>ss</code> thấy etcd nghe cổng 2379 (trên 127.0.0.1 và IP của node), cổng 2380 (trên IP của node) và cổng 2381 chỉ trên 127.0.0.1. <strong>Đạt khi</strong> mọi khẳng định ở mục 6 về cổng và <code>--data-dir</code> đều khớp máy bạn.</p></div>
<h4>B6. Tự tay tạo và sửa một khoá — thấy revision chạy</h4>
<pre><code class="language-bash">ec put /lab/demo v1
ec put /lab/demo v2
ec get /lab/demo -w json
N=$(ec get /lab/demo -w json | grep -o '"create_revision":[0-9]*' | cut -d: -f2)
ec get /lab/demo --rev=$N
ec del /lab/demo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> mỗi <code>put</code> in <code>OK</code>; <code>get -w json</code> in một dòng JSON có <code>version</code> bằng 2 và <code>mod_revision</code> lớn hơn <code>create_revision</code>; lệnh <code>get --rev=$N</code> (N là <code>create_revision</code> vừa lấy) in khoá <code>/lab/demo</code> rồi giá trị <code>v1</code> — tức đọc được quá khứ. <strong>Đạt khi</strong> thấy cả <code>version</code> = 2 và dòng <code>v1</code>. Chỉ làm trên cụm lab của bạn; không bao giờ ghi khoá tuỳ ý vào etcd của cụm thật.</p></div>
<h4>B7. Tự làm mất quorum — trên một cụm etcd 3 thành viên chạy ngay trên máy bạn</h4>
<p>Cụm lab 0.1 chỉ có một control plane nên etcd chỉ có 1 thành viên; muốn thấy 3 thành viên bạn tự dựng một cụm etcd <em>độc lập với Kubernetes</em> ngay trên laptop (chỉ cần tệp chạy <code>etcd</code> và <code>etcdctl</code> trong PATH, tải ở trang phát hành etcd hoặc cài bằng trình quản lý gói). Script <code>local-cluster.sh</code> (đã kiểm cú pháp, viết cho cả bash 3.2 của macOS) chạy 3 tiến trình ở cổng client 2379/2479/2579 và cổng peer 2380/2480/2580:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cụm etcd 3 thành viên trên MỘT máy của bạn (client 2379/2479/2579, peer 2380/2480/2580). Dùng: ./local-cluster.sh start | stop &lt;m1|m2|m3&gt; | restart &lt;m1|m2|m3&gt; | down
# Cần tệp chạy etcd và etcdctl trong PATH (tải ở github.com/etcd-io/etcd/releases hoặc gói của hệ điều hành).
set -euo pipefail
mkdir -p etcd-lab &amp;&amp; cd etcd-lab
CLUSTER='m1=http://127.0.0.1:2380,m2=http://127.0.0.1:2480,m3=http://127.0.0.1:2580'
cport() { case $1 in m1) echo 2379;; m2) echo 2479;; m3) echo 2579;; esac; }
pport() { case $1 in m1) echo 2380;; m2) echo 2480;; m3) echo 2580;; esac; }

run_member() { # run_member &lt;tên&gt; &lt;trạng-thái-cụm: new|existing&gt; (viết cho bash 3.2 của macOS: không dùng mảng kết hợp)
  local n=$1
  etcd --name "$n" --data-dir "data-$n" &#92;
    --listen-client-urls "http://127.0.0.1:$(cport "$n")" --advertise-client-urls "http://127.0.0.1:$(cport "$n")" &#92;
    --listen-peer-urls "http://127.0.0.1:$(pport "$n")" --initial-advertise-peer-urls "http://127.0.0.1:$(pport "$n")" &#92;
    --initial-cluster-token lab-1-3 --initial-cluster "$CLUSTER" --initial-cluster-state "$2" &#92;
    &gt;&gt; "log-$n.txt" 2&gt;&amp;1 &amp;
  echo $! &gt; "pid-$n"
  echo "đã chạy $n (pid $(cat "pid-$n"))"
}

case "&#36;{1:-}" in
  start)   for n in m1 m2 m3; do run_member "$n" new; done ;;
  stop)    kill "$(cat "pid-$2")" &amp;&amp; echo "đã dừng $2" ;;
  restart) run_member "$2" existing ;;
  down)    for n in m1 m2 m3; do [ -f "pid-$n" ] &amp;&amp; kill "$(cat "pid-$n")" 2&gt;/dev/null || true; done; echo "đã tắt hết" ;;
  *)       echo "dùng: $0 start | stop &lt;tên&gt; | restart &lt;tên&gt; | down"; exit 1 ;;
esac</code></pre>
<p>Trước khi bắt đầu, kiểm xem hai tệp chạy có sẵn không:</p>
<pre><code class="language-bash">etcd --version
etcdctl version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> mỗi lệnh in một dòng phiên bản (ví dụ <code>etcd Version: 3.5.x</code>). Nếu báo <em>command not found</em>, cài etcd trước rồi mới tiếp tục.</p></div>
<div class="callout warn"><p><strong>Đừng xoá thư mục <code>etcd-lab/data-*</code> giữa các bước.</strong> Lệnh <code>restart</code> chạy thành viên với <code>--initial-cluster-state existing</code> và đọc lại dữ liệu cũ trong <code>data-m1</code>; xoá thư mục đó thì thành viên không còn biết mình thuộc cụm nào và lỗi sẽ khó đoán. Chỉ xoá <code>etcd-lab/</code> sau khi <code>./local-cluster.sh down</code>, khi muốn làm lại từ đầu.</p></div>
<p>Rồi chơi trò "chết từng người":</p>
<pre><code class="language-bash">./local-cluster.sh start
EP=127.0.0.1:2379,127.0.0.1:2479,127.0.0.1:2579
etcdctl --endpoints=$EP endpoint status -w table
etcdctl --endpoints=$EP put hoi-dong "3 nguoi"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> bảng <code>endpoint status</code> có 3 dòng, <strong>đúng một dòng IS LEADER = true</strong>, cả ba cùng RAFT TERM; <code>put</code> in <code>OK</code>. Ghi lại thành viên là leader.</p></div>
<pre><code class="language-bash">./local-cluster.sh stop m1     # nếu m1 là leader: đây là "leader chết"
etcdctl --endpoints=127.0.0.1:2479,127.0.0.1:2579 endpoint status -w table
etcdctl --endpoints=127.0.0.1:2479,127.0.0.1:2579 put hoi-dong "con 2 nguoi"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> sau vài giây có leader mới và RAFT TERM <strong>tăng</strong> so với trước; <code>put</code> vẫn in <code>OK</code> (còn 2/3 ≥ quorum). Nếu bạn dừng một follower thay vì leader thì term không đổi — vì không cần bầu lại.</p></div>
<pre><code class="language-bash">./local-cluster.sh stop m2
etcdctl --endpoints=127.0.0.1:2579 --command-timeout=5s put hoi-dong "con 1 nguoi"
etcdctl --endpoints=127.0.0.1:2579 --command-timeout=5s get hoi-dong --consistency=s
./local-cluster.sh restart m1
etcdctl --endpoints=$EP --command-timeout=10s put hoi-dong "tro lai du quorum"
etcdctl --endpoints=$EP get hoi-dong
./local-cluster.sh down</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> lệnh <code>put</code> khi chỉ còn 1/3 <strong>không in OK</strong>: nó báo lỗi (dạng <em>no leader</em>, <em>request timed out</em> hoặc <em>context deadline exceeded</em> — chữ chính xác tuỳ phiên bản) sau khi chờ tới hạn. Lệnh <code>get --consistency=s</code> có thể vẫn trả giá trị cũ, vì đọc serializable lấy từ bản sao cục bộ — hãy thử và xem. Sau <code>restart m1</code> đủ 2/3, <code>put</code> lại in <code>OK</code> và <code>get</code> trả <code>tro lai du quorum</code>. <strong>Đạt khi</strong> bạn tự mô tả được: ở bước nào ghi thất bại, vì sao, và vì sao dữ liệu cũ không mất.</p></div>

<h3>8. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<p>Bảng "triệu chứng → nghi ngờ đầu tiên" của etcd (đọc thêm bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> khi control plane hỏng):</p>
<table><thead><tr><th>Bạn thấy</th><th>Nghi ngờ đầu tiên</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td><code>kubectl</code> treo hoặc báo timeout; <code>/readyz</code> có <code>[-]etcd</code></td><td>etcd mất quorum, hoặc apiserver không nối được etcd (sai chứng chỉ, sai địa chỉ)</td><td>Chạy B2 từ chính máy control plane; đếm thành viên sống; xem log container etcd bằng <code>crictl</code> (bài 1.5)</td></tr>
<tr><td>Cảnh báo kiểu <em>took too long</em> trong log etcd, leader đổi liên tục</td><td>Đĩa chậm hoặc mạng giữa thành viên chập chờn: nhịp tim không tới kịp trong hạn bầu cử</td><td>Đo độ trễ ghi của đĩa; xem có tiến trình khác chung đĩa; bài 4.4</td></tr>
<tr><td>Mọi ghi bị từ chối nhưng đọc vẫn được; có cảnh báo <code>NOSPACE</code></td><td>Dữ liệu etcd chạm hạn mức dung lượng (quota) — etcd chuyển sang chế độ hạn chế, chỉ còn đọc và xoá. Mặc định 2 GiB (<code>--quota-backend-bytes</code>), kubeadm không đổi</td><td>Compaction rồi defragment, sau đó gỡ cảnh báo (<code>alarm disarm</code>); chi tiết bài 4.4</td></tr>
<tr><td><code>x509: certificate has expired</code> giữa apiserver và etcd</td><td>Chứng chỉ <code>apiserver-etcd-client</code> hoặc của etcd hết hạn (1 năm)</td><td>Kiểm bằng <code>kubeadm certs check-expiration</code> (bài 5.2)</td></tr>
<tr><td>Pod etcd khởi động lại liên tục sau khi sửa manifest</td><td>Gõ sai cờ, sai <code>--data-dir</code> / <code>hostPath</code></td><td>Đối chiếu như bước A5; xem log bằng crictl</td></tr>
</tbody></table>
<h4>Góc kẻ xấu: etcd là cửa sau của mọi cửa trước</h4>
<p>Mọi lớp bảo vệ của bài 1.2 — xác thực, RBAC, admission, audit — nằm <strong>trong kube-apiserver</strong>. etcd không biết RBAC là gì. Ai có chứng chỉ client của etcd (hoặc tới được cổng 2379 khi etcd không đòi chứng chỉ, hoặc đọc được thư mục <code>/var/lib/etcd</code>, hoặc có bản snapshot) thì <strong>đọc được toàn bộ Secret</strong> — mật khẩu CSDL, token của ServiceAccount, khoá TLS — và <strong>không để lại một dòng nào trong audit log của apiserver</strong>, vì họ không đi qua apiserver. Chương trình 04 vừa cho bạn thấy chuyện Secret chỉ là base64. Cách phòng, theo thứ tự rẻ tới đắt:</p>
<ul>
<li><strong>Chỉ để apiserver tới được etcd</strong>: <code>--client-cert-auth=true</code>, nghe ở IP của control plane (không <code>0.0.0.0</code>), tường lửa cổng 2379/2380 chỉ mở giữa các node control plane (nguyên tắc tường lửa đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">linux-bash 14.4</a>).</li>
<li><strong>Coi snapshot như dữ liệu mật</strong>: một tệp snapshot chứa đúng những gì etcd chứa. Mã hoá khi cất, hạn chế ai đọc (bài 4.2).</li>
<li><strong>Mã hoá Secret khi lưu</strong> bằng <code>EncryptionConfiguration</code> để đĩa/snapshot bị lộ cũng chỉ thấy bản mã — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>; phía bảo mật sâu sẽ học ở khoá <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-5-etcd-secret">Bảo mật Cloud, Container và Kubernetes — Secret lưu trong etcd</a> (đang soạn).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Secret của Kubernetes đã an toàn vì có base64."</strong> base64 là cách VIẾT, không có khoá nào. Muốn an toàn thì kiểm soát <em>ai đọc được etcd</em> và bật mã hoá khi lưu. Chứng minh bằng một dòng <code>base64 -d</code> ở trên.</p></div>
<h4>Sự cố thật mà bạn đã gặp: đĩa đầy</h4>
<p>Với chính cuongthai.com: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS còn 1,8 GB khi build Next.js), và trước đó cache build từng phình tới 7,6 GB <strong>trên chính đĩa chứa PostgreSQL</strong>. Phiên bản etcd của chuyện này: nếu <code>/var/lib/etcd</code> chung đĩa với log và ảnh container, một thứ khác làm đầy đĩa là etcd không ghi được WAL — cả cụm đơ theo. Cơ chế nào chặn được, cơ chế nào không:</p>
<table><thead><tr><th>Cơ chế</th><th>Chặn được gì</th><th>Không chặn được gì</th></tr></thead><tbody>
<tr><td>Hạn mức dung lượng etcd (space quota)</td><td>Dữ liệu CỦA etcd phình quá mức (thường do không compaction, hoặc có thứ ghi quá nhiều đối tượng/sự kiện)</td><td>Đĩa đầy vì thứ khác (log, ảnh, cache build)</td></tr>
<tr><td>Compaction + defragment theo lịch</td><td>Lịch sử cũ chiếm chỗ</td><td>Một vòng lặp tạo đối tượng liên tục</td></tr>
<tr><td>Đĩa RIÊNG cho dữ liệu etcd</td><td>Mọi thứ khác làm đầy đĩa của etcd</td><td>Chính dữ liệu etcd phình (cần quota)</td></tr>
<tr><td>Cảnh báo dung lượng đĩa và độ trễ fsync</td><td>Biết sớm trước khi đơ</td><td>Không tự sửa — cần người xem</td></tr>
</tbody></table>
<p>Danh mục sự cố Kubernetes có thật do các đội tự kể ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — đọc vài chuyện để thấy "control plane đơ" hiếm khi do một lỗi lớn, mà thường do một thứ nhỏ (đĩa, chứng chỉ, mạng) bị bỏ quên. Bài này không trích câu chuyện cụ thể nào từ đó.</p>

<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com là một VPS chạy Docker Compose — <strong>không có cụm, không có etcd</strong>. "Cuốn sổ cái" của web là <strong>PostgreSQL</strong> (và Redis cho vài thứ tạm). Đối chiếu:</p>
<table><thead><tr><th>Ý tưởng</th><th>etcd trong cụm Kubernetes</th><th>cuongthai.com hôm nay</th></tr></thead><tbody>
<tr><td>Nguồn sự thật duy nhất</td><td>etcd</td><td>PostgreSQL trên một VPS</td></tr>
<tr><td>Số bản sao sống</td><td>3 hoặc 5 thành viên, tự bầu leader</td><td>1 bản. Quorum = 1: mất VPS là mất sổ nếu chưa sao lưu ra ngoài</td></tr>
<tr><td>Sao lưu</td><td><code>etcdctl snapshot save</code> theo lịch, cất ngoài cụm (bài 4.2)</td><td>Sao lưu PostgreSQL (pg_dump/WAL) — xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">15.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2</a></td></tr>
<tr><td>Phép thử cần có</td><td>Khôi phục thử snapshot vào cụm tạm (bài 4.3, 4.5)</td><td>Khôi phục thử bản sao lưu — <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">deploy-vps 10.3: bản sao lưu hỏng và cú phục hồi nói dối</a></td></tr>
<tr><td>Đĩa đầy</td><td>Đĩa riêng cho etcd, quota, cảnh báo</td><td>Job dọn đĩa hằng tuần (GitHub Actions cron) sau lần đĩa đầy</td></tr>
</tbody></table>
<p><strong>Khi nào một VPS + script vẫn đủ?</strong> Khi bạn có một ứng dụng, một người vận hành, chấp nhận vài phút gián đoạn lúc deploy — đúng cuongthai.com hôm nay. Riêng việc dựng một control plane chỉ để "có Kubernetes" trên VPS 6 GB là tự thêm một sổ cái cần ba máy, chứng chỉ, sao lưu và canh quorum, mà không mua được gì. <strong>Khi nào mới cần hiểu etcd ở mức này?</strong> Khi công ty/khách hàng tự host cụm (ngân hàng, viễn thông, hạ tầng nội bộ), hoặc khi bạn thi CKA. Với cụm <strong>managed</strong> (EKS, GKE, AKS) nhà cung cấp lo etcd và thường không cho bạn truy cập trực tiếp; nhưng bạn vẫn cần hiểu để đọc được tài liệu của họ, để lý giải vì sao "control plane nâng cấp/quá tải" ảnh hưởng ứng dụng, và để thiết kế cách sao lưu <em>manifest và dữ liệu ứng dụng</em> (thứ nhà cung cấp không sao lưu hộ bạn).</p>

<h3>10. Ở công ty làm thế nào</h3>
<p>Ở một dự án có cụm <strong>tự host</strong> (ví dụ khách hàng ngân hàng, viễn thông yêu cầu hạ tầng nằm trong trung tâm dữ liệu của họ), etcd thường được đối xử như sau:</p>
<ul>
<li><strong>Cấu hình trong Git</strong>: tệp cấu hình kubeadm (kể cả phần etcd) nằm trong kho mã, không ai gõ cờ bằng tay trên máy.</li>
<li><strong>Sao lưu tự động ra ngoài cụm</strong> theo lịch phù hợp với mức mất dữ liệu chấp nhận được (RPO), có mã hoá — và <strong>diễn tập khôi phục định kỳ</strong>; bản sao lưu chưa từng khôi phục thử thì chưa phải bản sao lưu.</li>
<li><strong>Giám sát và cảnh báo</strong>: có leader không, số lần đổi leader, kích thước DB so với hạn mức, độ trễ fsync của đĩa, và số ngày còn lại của chứng chỉ (cảnh báo trước 30 ngày). Công cụ: Prometheus — khoá <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
<li><strong>Thay đổi qua change request</strong>: không ai thêm/gỡ thành viên etcd, nâng cấp, hay sửa manifest etcd mà không có phiếu, người duyệt và kế hoạch lui.</li>
<li><strong>Bảo trì từng máy một</strong> và chờ thành viên khoẻ lại (đã thấy lý do ở mục 4); quyền <code>cluster-admin</code> và quyền SSH vào control plane chỉ vài người, có lối vào khẩn cấp được ghi lại.</li>
<li><strong>Cụm managed</strong>: nhà cung cấp lo etcd; đội bạn vẫn lo nâng cấp phía worker, add-on, quota, lịch bảo trì và sao lưu tài nguyên của mình.</li>
</ul>
<h4>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào</h4>
<p>Gần như chắc chắn bạn <strong>không được chạm vào etcd</strong> ở tuần đầu — và đó là đúng. Bạn sẽ: (1) đọc runbook "etcd/control plane có vấn đề"; (2) được cấp quyền đọc để chạy lệnh kiểu B1 và B2 xem sức khoẻ; (3) mở dashboard xem đồ thị đổi leader và kích thước DB; (4) ngồi ghi chép thời gian trong một buổi diễn tập khôi phục. Người biết giải thích "vì sao cụm 3 chịu mất 1" và "mất quorum có mất dữ liệu không" ngay từ tuần đầu được tin giao việc nhanh hơn.</p>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Ghi chú trung thực: đề cương CKA v1.37 hiện hành không còn ghi riêng "sao lưu/khôi phục etcd", nên đây là bài tập luyện kỹ năng quản trị — không khẳng định chắc chắn có trong đề.</p>
<p><strong>Tác vụ A (6 phút).</strong> Không dùng kubectl get, chỉ đọc tệp trên <code>cp1</code>: tìm (1) thư mục dữ liệu của etcd, (2) địa chỉ client mà etcd nghe, (3) đường dẫn chứng chỉ CA của etcd; ghi ba dòng vào <code>/tmp/etcd-info.txt</code>.</p>
<pre><code class="language-bash">sudo grep -E -- '--data-dir|--listen-client-urls|--trusted-ca-file' /etc/kubernetes/manifests/etcd.yaml | sed 's/^ *- //' | tee /tmp/etcd-info.txt
cat /tmp/etcd-info.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> ba dòng, mỗi dòng bắt đầu bằng <code>--data-dir=</code>, <code>--listen-client-urls=</code>, <code>--trusted-ca-file=</code>. <strong>Đạt khi</strong> tệp có đúng ba dòng và giá trị khớp manifest.</p></div>
<p><strong>Tác vụ B (8 phút).</strong> Trên cụm lab: tạo khoá <code>/lab/exam</code> giá trị <code>a</code>, sửa thành <code>b</code>, rồi ghi <code>mod_revision</code> và <code>version</code> của khoá vào <code>/tmp/rev.txt</code> (dạng <code>mod=&lt;số&gt; version=&lt;số&gt;</code>), cuối cùng xoá khoá.</p>
<pre><code class="language-bash">alias ec='kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key'
ec put /lab/exam a
ec put /lab/exam b
ec get /lab/exam -w json | grep -o '"mod_revision":[0-9]*,"version":[0-9]*' | sed 's/"mod_revision":/mod=/; s/,"version":/ version=/' | tee /tmp/rev.txt
ec del /lab/exam</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo/cụm kind của bạn, cần thấy:</strong> <code>/tmp/rev.txt</code> có đúng một dòng dạng <code>mod=N version=2</code> (N là số revision tuỳ cụm). Nếu <code>grep</code> không ra gì vì thứ tự trường JSON khác trên máy bạn, hãy in cả JSON và đọc bằng mắt — hiểu cấu trúc quan trọng hơn thuộc lệnh. <strong>Đạt khi</strong> <code>version=2</code>.</p></div>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern) "etcd là gì, vì sao Kubernetes cần nó?"</strong><br>Trả lời mẫu: kho khoá–giá trị phân tán, nhất quán, lưu toàn bộ trạng thái cụm (Pod, Deployment, Secret, RBAC…); mọi thành phần khác đọc/ghi qua apiserver, chỉ apiserver nói chuyện với etcd; mất etcd mà không sao lưu là mất cụm.<br><em>Đào sâu:</em> "Vì sao chỉ apiserver được nói chuyện với etcd?" — để mọi yêu cầu qua xác thực, phân quyền, admission và audit; etcd không biết RBAC.<br><em>Lỗi hay gặp:</em> nói etcd là nơi lưu dữ liệu ứng dụng hoặc log của Pod.</li>
<li><strong>(Intern/fresher) "Vì sao etcd nên có 3 hoặc 5 thành viên, không phải 4?"</strong><br>Trả lời mẫu: quorum là quá nửa, <code>floor(n/2)+1</code>. 3 → quorum 2, chịu mất 1. 4 → quorum 3, vẫn chỉ chịu mất 1, thêm một máy có thể hỏng và còn dễ chia đôi 2|2 thì không bên nào đủ quorum. 5 chịu mất 2.<br><em>Đào sâu:</em> "Cụm 3 mất 2 máy thì Pod đang chạy có sao không?" — không, container vẫn chạy; chỉ không ghi được trạng thái mới.<br><em>Lỗi hay gặp:</em> "4 tốt hơn 3 vì nhiều bản sao hơn".</li>
<li><strong>(1–2 năm) "etcd mất quorum thì cụm ra sao và bạn xử lý thế nào?"</strong><br>Trả lời mẫu: ghi bị từ chối, kubectl lỗi/treo; scheduler, controller và HPA không làm được gì; Pod đang chạy vẫn chạy. Xử lý: chẩn đoán trước — thành viên nào sống, vì sao chết; bật lại máy/mạng nếu được; thay thành viên hỏng nếu còn quorum; chỉ khôi phục snapshot khi mất quorum vĩnh viễn.<br><em>Đào sâu:</em> "Khác nhau giữa mất quorum và mất dữ liệu?" — mất quorum là tạm dừng ghi; dữ liệu đã commit vẫn nằm trên đĩa.<br><em>Lỗi hay gặp:</em> chạy <code>snapshot restore</code> ngay và ghi đè trạng thái mới bằng cũ.</li>
<li><strong>(3+ năm) "Raft bầu leader thế nào, và vì sao hai leader không cùng commit khi mạng bị chia?"</strong><br>Trả lời mẫu: follower hết hạn bầu cử ngẫu nhiên thì tăng nhiệm kỳ, thành ứng viên, xin phiếu; mỗi thành viên một phiếu mỗi nhiệm kỳ và chỉ cho ứng viên có log không cũ hơn; đủ đa số thì thành leader. Commit khi mục nằm trên đa số; hai đa số luôn giao nhau nên chỉ một mảnh mạng commit được; leader ở mảnh thiểu số không commit được và hạ xuống khi thấy nhiệm kỳ cao hơn.<br><em>Đào sâu:</em> "Đĩa chậm ảnh hưởng thế nào?" — fsync WAL chậm làm nhịp tim trễ, quá hạn bầu cử thì leader đổi liên tục; cả cụm chậm.<br><em>Lỗi hay gặp:</em> tưởng leader bị cô lập vẫn "ghi được" cho client — mục đó không bao giờ commit.</li>
</ol>

<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Cùng khoá: bài trước <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a> (watch, 410 Gone); bài sau <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler và controller-manager</a>; chương 4 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-1-etcdctl">4.1 etcdctl</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 snapshot</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 khôi phục</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4 bảo trì</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 diễn tập</a>) dạy toàn bộ phần thao tác.</li>
<li>Chứng chỉ etcd: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1 PKI của cụm</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 gia hạn</a>; control plane nhiều node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>.</li>
<li>Khoá khác: <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Hệ thống phân tán — Raft</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-3-2-failover">chuyển đổi dự phòng và split-brain</a> (đều đang soạn); <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL — WAL</a>; <a href="/courses/incident-response">incident-response</a> (xử lý sự cố khi đang diễn ra).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-1-3-etcd/01-quorum.mjs</code> và đọc bảng quorum. Mở tệp <code>chay/cka-1-3-etcd/ket-cum.yaml</code>, thêm một tình huống <code>members: 6</code>, <code>down: 2</code> và một tình huống khác <code>members: 6</code>, <code>down: 3</code>; chạy lại. Dự đoán trước khi chạy.</li>
<li>Chạy <code>node chay/cka-1-3-etcd/02-raft.mjs</code>. Trong kịch bản B tìm dòng "LEADER của nhiệm kỳ 2" và trả lời: vì sao nhiệm kỳ là 2, không phải 1?</li>
<li>Mở <code>02-raft.mjs</code>, đổi số <code>7</code> trong <code>new Sim(3, 7)</code> (kịch bản A) thành số khác, chạy lại: ai thành leader có đổi không? Số mục commit có đổi không? Vì sao?</li>
<li>Trên máy bạn, chạy <code>./local-cluster.sh</code> theo bước B7: làm mất quorum, quan sát lỗi, rồi khôi phục.</li>
<li>(Nếu có cụm 0.1) làm B2 và B4: ghi lại thành viên, term, và <code>header.revision</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> (1) cụm 6 thành viên chết 2 vẫn "bầu và ghi được" còn chết 3 thì "không" (quorum 4); (2) bạn giải thích được nhiệm kỳ 2 là vì leader cũ chết và một ứng viên tăng nhiệm kỳ; (3) bạn thấy đổi hạt giống chỉ đổi <em>ai</em> thắng chứ không đổi quy tắc; (4) bước <code>put</code> khi còn 1/3 thất bại và sau <code>restart</code> thì thành công, dữ liệu cũ còn nguyên.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">etcd (kho khoá–giá trị phân tán)</span><span class="v">Cơ sở dữ liệu nhỏ, nhất quán mạnh, lưu toàn bộ trạng thái cụm Kubernetes.</span></div>
  <div class="kv"><span class="k">Raft (thuật toán đồng thuận)</span><span class="v">Cách các thành viên đồng ý một thứ tự ghi chung bằng cách bầu leader.</span></div>
  <div class="kv"><span class="k">Term (nhiệm kỳ)</span><span class="v">Số đánh tăng dần của các lượt bầu; thấy số lớn hơn thì biết mình lỗi thời.</span></div>
  <div class="kv"><span class="k">Leader / Follower / Candidate (chủ toạ / người theo / ứng viên)</span><span class="v">Ba vai của một thành viên Raft; mỗi nhiệm kỳ tối đa một leader.</span></div>
  <div class="kv"><span class="k">Quorum (đa số quá bán)</span><span class="v">floor(n/2)+1 thành viên; cần đủ số này để bầu và để commit.</span></div>
  <div class="kv"><span class="k">Revision (số phiên bản toàn cục)</span><span class="v">Bộ đếm tăng sau mỗi lần ghi; nền của watch và giao dịch an toàn.</span></div>
  <div class="kv"><span class="k">Compaction / Defragment (nén lịch sử / chống phân mảnh)</span><span class="v">Bỏ phiên bản cũ; rồi trả chỗ trống về cho đĩa.</span></div>
  <div class="kv"><span class="k">WAL (nhật ký ghi trước)</span><span class="v">Tệp nhật ký ghi xuống đĩa trước khi trả lời "đã nhận" — vì thế đĩa chậm làm cụm chậm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>etcd là kho khoá–giá trị có phiên bản: mỗi lần ghi tăng revision toàn cục; khoá nhớ create_revision, mod_revision và version.</li>
<li>Raft: một leader nhận ghi, sao chép cho follower; mục chỉ "xong" khi nằm trên đa số; leader chết thì bầu lại ở nhiệm kỳ mới.</li>
<li>Quorum = quá nửa; cụm 3 chịu mất 1, cụm 5 chịu mất 2, cụm 4 chỉ chịu mất 1 nên đắt hơn mà không tốt hơn — và còn dễ bị chia 2|2.</li>
<li>Mất quorum là tạm dừng ghi chứ không phải mất dữ liệu: Pod đang chạy vẫn chạy, nhưng không có gì thay đổi được; chẩn đoán trước, khôi phục snapshot sau cùng.</li>
<li>etcd không biết RBAC: ai tới được etcd hoặc snapshot là đọc được mọi Secret mà apiserver không hề thấy — khoá cổng, bật xác thực chứng chỉ, mã hoá Secret.</li>
<li>Đĩa nhanh và riêng, quota, compaction, giám sát và diễn tập khôi phục là phần việc thường ngày của người quản trị etcd.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://raft.github.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🔴</span>
  <span class="lc-body"><span class="lc-title">The Raft Consensus Algorithm (raft.github.io)</span><span class="lc-sub">Trang của chính tác giả Raft: bản hoạt hình RaftScope để bạn tự bấm chết leader, chia mạng — xem lại kịch bản B–E bằng mắt — kèm bài báo gốc.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/learning/data_model/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">etcd — Data model</span><span class="lc-sub">Trang chính thức về revision, create/mod/version, MVCC và watch — nền của mục 2.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/faq/" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">etcd — FAQ</span><span class="lc-sub">Câu trả lời chính thức về số thành viên của cụm và vì sao nên lẻ — nền của mục 4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">etcd — Tuning</span><span class="lc-sub">Nhịp tim, hạn bầu cử và ảnh hưởng của đĩa/mạng tới độ ổn định — nền của mục 3 và 8.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/maintenance/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">etcd — Maintenance</span><span class="lc-sub">Compaction, defragment, hạn mức dung lượng và cảnh báo NOSPACE — đọc trước bài 4.4.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Khôi phục từ snapshot và cụm nhiều thành viên — đọc trước bài 4.3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang của Kubernetes: kiểm sức khoẻ, sao lưu và khôi phục etcd bằng etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách tệp trong /etc/kubernetes/pki, kể cả CA riêng của etcd — nền của mục 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating Highly Available clusters with kubeadm</span><span class="lc-sub">etcd chung node (stacked) và etcd tách riêng — đọc trước bài 2.5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">client được làm gì với resourceVersion, watch và 410 Gone — nền của mục 2.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes có thật do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã nói quy tắc "3 hoặc 5" ở mức người dùng cụm — bài này giải thích vì sao.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "1.4 — kube-scheduler and kube-controller-manager: the decision makers and the reconcile loops|||1.4 — kube-scheduler và kube-controller-manager: nơi ra quyết định và các vòng lặp đối soát",
      slug: "cka-1-4-scheduler-controller",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở hai hộp đen của control plane: scheduler lọc, chấm điểm rồi chỉ ghi nodeName; controller-manager so trạng thái mong muốn với thực tế; leader election bằng Lease khi chạy nhiều bản; cloud-controller-manager — kèm mô phỏng chạy thật và lệnh cho cụm kubeadm của bạn.",
      // tiêu đề Gemini đề xuất (chưa dùng): 1.4 — kube-scheduler and kube-controller-manager: decision makers and reconcile loops|||1.4 — kube-scheduler và kube-controller-manager: nơi ra quyết định, vòng lặp đối soát
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Scheduler and controller-manager</span>
<h2>The scheduler only writes one line, "nodeName"; the controller-manager only compares "desired" with "actual" — that is all</h2>
<p class="lead">These two components sound magical, but each does one small job over and over. After this lesson you can explain: how a new pod is placed on a node, why a pod you delete by hand comes back, why several copies of the control plane do not fight (leader election), and what the cloud-controller-manager does when the cluster runs in a cloud.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-4-scheduler-controller/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-4-scheduler-controller/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: the scheduler picks a node for a new pod, the controller-manager runs the reconcile loops (Deployment, ReplicaSet, Node…), and every component talks only to kube-apiserver through watch (subscribing to changes). This lesson opens those two black boxes.</p></div>
<p>In this course's building picture: the apiserver is the front desk, etcd is the ledger. <strong>The scheduler is the person who assigns rooms</strong>: it looks at the list of guests without a room, picks a room, writes the room number on the slip, and stops — it does not carry luggage. <strong>The controller-manager is the floor supervisors on patrol</strong>: each holds a sheet saying "it should look like this", looks at reality, and fixes any difference. Previous lessons: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — apiserver</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 — etcd</a>; next: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet and CRI</a>, where the staff who really carry the luggage work.</p>
<h3>2. kube-scheduler: filter, score, then just write nodeName</h3>
<p>A pod created with kubectl has <code>spec.nodeName</code> <strong>empty</strong>. The scheduler watches the apiserver and takes every pod without a nodeName. Each pod goes through two stages, per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a> docs:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Queue</span><span class="lz-t">Sees a pod with no nodeName</span><span class="lz-d">The scheduler watches the apiserver; the new pod waits in a queue for its turn.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Filter</span><span class="lz-t">Filter: which nodes CAN run it?</span><span class="lz-d">Drop nodes that lack CPU/RAM by <em>request</em> (not limit), fail nodeSelector, carry a taint the pod does not tolerate…</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Score</span><span class="lz-t">Score: which node is BEST?</span><span class="lz-d">Each remaining node gets points from several criteria; by default nodes with more free room win (LeastAllocated). Ties are broken randomly.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Bind</span><span class="lz-t">Write the decision</span><span class="lz-d">It calls the API to create a Binding object; the apiserver writes <code>spec.nodeName</code> into the pod. The scheduler is done.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · kubelet</span><span class="lz-t">Someone else continues</span><span class="lz-d">The kubelet on that node watches, sees a pod with its own node name → tells the container runtime to pull the image and run it.</span></div>
</div>
<p>A quick gloss of the words in that list: the <strong>queue</strong> is the list of pods waiting to be placed. <strong>nodeSelector</strong> is a line in the pod saying "run only on nodes with this label" (for example <code>disk: ssd</code>). <strong>Taint and toleration</strong> are a "no-entry sign" and a "permit": a node carries a taint (the sign, for example "control plane only"); only a pod with a matching toleration (the permit) may enter, and for a pod without one the scheduler drops that node. <strong>LeastAllocated</strong> is a scoring style meaning "the emptier the node, the higher the score". <strong>Binding</strong> is the slip saying "pod X belongs to node Y" — the scheduler hands that slip to the apiserver. Section 4 returns to taints with the dead-node example.</p>
<p><strong>The key point:</strong> the scheduler does <em>not</em> SSH into nodes, does <em>not</em> run containers, does <em>not</em> set up networking. Its only product is a value for the <code>nodeName</code> field. So if the scheduler dies, pods that are <em>already running</em> keep running; only <em>new</em> pods get stuck in <code>Pending</code> and — the telltale sign — such a pod has <strong>no scheduling event at all</strong> (nobody has tried to place it). If the scheduler is alive but finds no node, a <code>FailedScheduling</code> event says exactly why. (Reading those events in detail: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>.)</p>
<p>A commonly misunderstood consequence: if you fill in <code>nodeName</code> yourself in the manifest, that pod <strong>no longer goes through the scheduler</strong> — the kubelet of that node takes it directly. The scheduler's filtering and scoring (a <code>NoSchedule</code> taint, affinity, nodeSelector…) are therefore skipped. But the <strong>kubelet still runs its own admission check</strong>: if the node lacks CPU/RAM the pod is rejected with status <code>OutOfcpu</code>/<code>OutOfmemory</code>, and a <code>NoExecute</code> taint still evicts it. Remember: <em>placing by hand = bypassing the room assigner, not the doorman on the node</em>.</p>
<p>Run the simulation below. It reads the lesson's own <code>nodes.yaml</code> (3 nodes: one tainted control-plane, two workers) and <code>pods.yaml</code> (6 pods) and filters + scores by the rules above. <strong>This is a simulation, not the real scheduler</strong>: it skips affinity, topology spread, preemption and the queue.</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/01-scheduler.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: lọc theo nodeSelector, taint NoSchedule/toleration, request (không phải limit); chấm điểm LeastAllocated; ghi nodeName.
Bỏ qua: affinity, topology spread, preemption, hàng đợi, bind song song, ngẫu nhiên khi hoà điểm (ở đây chọn tên node nhỏ nhất).

api-1: qua lọc [w1,w2]; điểm w2=91 w1=81 → Binding: spec.nodeName=w2
api-2: qua lọc [w1,w2]; điểm w1=81 w2=81 → Binding: spec.nodeName=w1
db-ssd: qua lọc [w1]; điểm w1=44 → Binding: spec.nodeName=w1
agent-cp: qua lọc [cp1]; điểm cp1=92 → Binding: spec.nodeName=cp1
big-job: Pending — 0/3 node phù hợp. 1 node (cp1): taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ; 2 node (w1,w2): thiếu cpu
hand-placed: spec.nodeName=cp1 đã có sẵn → scheduler KHÔNG xử lý pod này (kubelet của cp1 nhận thẳng)

cp1: đã đặt chỗ cpu 250m/2000m, memory 128Mi/4096Mi
w1: đã đặt chỗ cpu 1500m/2000m, memory 1536Mi/4096Mi
w2: đã đặt chỗ cpu 500m/4000m, memory 512Mi/8192Mi</div>
<p>Reading the result: <code>api-1</code> goes to <code>w2</code> because w2 has more room (score 91 vs 81); <code>api-2</code> is a tie so the simulation takes the smallest name — the real scheduler picks randomly among tied nodes. <code>db-ssd</code> has one choice because of <code>nodeSelector: disk=ssd</code>. <code>agent-cp</code> may enter the control-plane thanks to its toleration. <code>big-job</code> asks for 8 CPUs so it stays <code>Pending</code>. <code>hand-placed</code> already has a nodeName so the scheduler ignores it. The scores come from the simulation's simplified formula — real numbers on a cluster will differ.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Pending means the scheduler is broken".</strong> Not necessarily. Pending has two completely different causes: (a) the scheduler is alive but no node fits → a <code>FailedScheduling</code> event gives the reason; (b) the scheduler is not running or has no leader → there is <em>no</em> event at all. Always run <code>kubectl describe pod</code> and read Events before guessing.</p></div>
<h3>3. kube-controller-manager: "desired" versus "actual"</h3>
<p>A <strong>controller</strong> is a very simple infinite loop, described by the <a href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">Controllers</a> docs in thermostat style: you set 25°C (<em>desired state</em>, in <code>spec</code>), the sensor reads 29°C (<em>actual state</em>, in <code>status</code> or by counting real objects), the air conditioner runs until the difference is gone. The loop is always:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Observe</span><span class="lz-t">Watch sees a change</span><span class="lz-d">Receive an event from the apiserver (or re-read periodically).</span></div>
  <div class="lz-step"><span class="lz-k">2 · Compare</span><span class="lz-t">Desired ≠ actual?</span><span class="lz-d">For example replicas=3 but only 2 pods are alive.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Act</span><span class="lz-t">Call the API to fix the gap</span><span class="lz-d">Create 1 pod. A controller only calls the apiserver; it never touches nodes directly.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Repeat</span><span class="lz-t">Go back to step 1</span><span class="lz-d">It does not remember "who did what"; it just looks at both sides again.</span></div>
</div>
<p>Because it compares two states rather than remembering a chain of events, the loop survives <strong>missed messages</strong>, <strong>restarts mid-way</strong> and <strong>duplicate work</strong>: the next round repairs it. That is why Kubernetes "self-heals". Run the simulation — it reads <code>deployment.yaml</code> (replicas: 3) and replays five incidents:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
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
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/02-doi-soat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — khái niệm controller theo https://kubernetes.io/docs/concepts/architecture/controller/
Đọc Deployment/labflow-api từ deployment.yaml: mong muốn replicas=3
Bỏ qua: ReplicaSet trung gian, hàng đợi có giới hạn tốc độ, informer/cache, ownerReferences, resourceVersion. Khi thừa pod, ReplicaSet thật ưu tiên xoá pod mới/chưa Ready; mô phỏng xoá số lớn nhất trước.

t=1 khởi động: chưa có pod nào
  [đối soát] mong muốn=3 thực tế=0 → tạo 3 pod → còn lại: pod-1,pod-2,pod-3
t=2 SỰ KIỆN: ai đó xoá tay pod-2
  [đối soát] mong muốn=3 thực tế=2 → tạo 1 pod → còn lại: pod-1,pod-3,pod-4
t=3 SỰ KIỆN: kubectl scale --replicas=5
  [đối soát] mong muốn=5 thực tế=3 → tạo 2 pod → còn lại: pod-1,pod-3,pod-4,pod-5,pod-6
t=4 SỰ KIỆN: node chứa pod-1 và pod-3 mất điện
  [đối soát] mong muốn=5 thực tế=3 → tạo 2 pod → còn lại: pod-4,pod-5,pod-6,pod-7,pod-8
t=5 SỰ KIỆN: kubectl scale --replicas=2
  [đối soát] mong muốn=2 thực tế=5 → xoá 3 pod (pod-6,pod-7,pod-8)
t=6 không có gì thay đổi
  [đối soát] mong muốn=2 thực tế=2 → không làm gì

Điểm cần nhớ: controller KHÔNG nhớ "ai vừa làm gì"; mỗi lần chỉ so mong muốn với thực tế rồi sửa phần lệch.</div>
<p>Look at line <code>t=4</code>: two pods vanish together, the controller does not need to know "why" — it sees 3 ≠ 5 and creates 2 pods. At <code>t=5</code>, when you lower replicas, it <em>deletes</em> extras. This is still a simplified single loop; in reality a Deployment hands work to a ReplicaSet (another controller), and there are queues, caches and rate limits.</p>
<p><strong>kube-controller-manager</strong> is <em>one process</em> bundling many controllers (logically separate, compiled into one binary). Some you will meet while administering:</p>
<table><thead><tr><th>Controller</th><th>What it reconciles</th><th>When it is not running…</th></tr></thead><tbody>
<tr><td>Deployment / ReplicaSet</td><td>Pod replica count, rolling updates</td><td>you change replicas but no pod is added or removed</td></tr>
<tr><td>Node lifecycle (nodelifecycle)</td><td>Watches node health, adds taints when a node goes silent</td><td>a dead node still looks "Ready", its pods are not moved</td></tr>
<tr><td>EndpointSlice</td><td>The list of pods behind each Service</td><td>a Service has the wrong backends</td></tr>
<tr><td>Job / CronJob</td><td>Runs work until enough successes</td><td>a Job produces no pod</td></tr>
<tr><td>ServiceAccount, Namespace, Garbage collector</td><td>Default accounts, cleanup when a namespace is deleted, deleting "orphan" objects</td><td>a deleted namespace sticks in Terminating</td></tr>
<tr><td>CSR signing (certificate signing)</td><td>Signs a certificate once a CSR is approved, using the <code>--cluster-signing-*-file</code> flags that point at the cluster CA</td><td>a CSR is approved but no certificate appears</td></tr>
</tbody></table>
<p>The complete list and the exact names for enabling/disabling are on the <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">kube-controller-manager</a> reference page (the <code>--controllers</code> flag). With kubeadm the default manifest uses <code>--controllers=*,bootstrapsigner,tokencleaner</code> — the <code>*</code> means "all default controllers", the next two are extra controllers for node joining. You will see the full manifest in section 7.</p>
<h3>4. What does one <code>kubectl apply</code> pass through? And when a node dies</h3>
<p>Put it all together. Nobody commands anybody directly — each party only <em>watches</em> its own kind of object and writes the result back to the apiserver:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl → apiserver → etcd</div><div class="lz-nsub">You send a Deployment; after authentication, authorization and admission (lesson 1.2) it is stored: replicas=3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deployment controller</div><div class="lz-nsub">Sees the new Deployment → creates a ReplicaSet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ReplicaSet controller</div><div class="lz-nsub">Sees a ReplicaSet wanting 3 pods, 0 actual → creates 3 Pod objects (no nodeName yet).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler</div><div class="lz-nsub">Sees 3 pods with no nodeName → filter, score, Bind each one.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet on the node</div><div class="lz-nsub">Sees a pod carrying its own node name → runs the containers and reports status back to the apiserver (lesson 1.5).</div></div></div>
</div>
<p>Now a <strong>node dies</strong>. Each node's kubelet sends a periodic "still alive" signal as a <strong>Lease</strong> object (the same object kind used for leader election in section 5; docs: <a href="https://kubernetes.io/docs/concepts/architecture/leases/" target="_blank" rel="noopener">Leases</a>). When the signal stays silent past <code>node-monitor-grace-period</code> (a kube-controller-manager flag, default <strong>50 seconds</strong>), the <em>nodelifecycle</em> controller sets the node's Ready condition to <code>Unknown</code> (or <code>False</code> if the kubelet itself reports a fault) and adds a <code>NoExecute</code> taint (a "room closed" sign): <code>node.kubernetes.io/unreachable:NoExecute</code> when the node is silent, <code>node.kubernetes.io/not-ready:NoExecute</code> when it reports not ready. You will meet exactly these two names in <code>kubectl describe node</code> (the Taints and Conditions sections). Per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taints and tolerations</a> docs, pods normally get an automatic toleration for that taint of <strong>300 seconds</strong> before eviction. Add it up: about 50 seconds waiting for the threshold + 300 seconds of tolerance ≈ 6 minutes from the node's death to the pod's eviction (not counting the time to create the new pod). After that → the pod is deleted from the node → the ReplicaSet controller sees a shortfall → creates a new pod → the scheduler places it on a healthy node. So the time from node death to a replacement pod is <em>measured in minutes, not seconds</em> — do not promise customers "instant self-recovery". (Tuning <code>tolerationSeconds</code>: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>.)</p>
<p>Three components, three responsibilities, nobody doing another's job: <strong>controllers decide "how many"</strong>, <strong>the scheduler decides "where"</strong>, <strong>the kubelet decides "how to run"</strong>. When debugging, asking "which step in this chain did not happen?" beats guessing.</p>
<h3>5. Leader election: many copies, one in charge</h3>
<p>A production control plane runs 3 machines (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> explained why 3). Each has a scheduler and a controller-manager. If all three decided <em>at once</em>, two schedulers could put two pods in the last free slot; three controllers could each create an extra pod. The fix: <strong>elect a leader</strong> — all three run, but only <strong>one</strong> works while the other two wait ("active-passive"). Unlike kube-apiserver: apiservers are all active at the same time (active-active) because they make no decisions, they only serve requests; and etcd elects its own leader with Raft (lesson 1.3).</p>
<p>The election here is much simpler than Raft: a <strong>Lease</strong> object in the <code>kube-system</code> namespace (named <code>kube-scheduler</code> and <code>kube-controller-manager</code>). The Lease holds the holder's name (<code>holderIdentity</code>) and the last renewal time (<code>renewTime</code>). The leader must <em>renew</em> steadily; whoever sees an expired Lease with no renewal grabs it. The reference docs list three parameters for each component, defaulting to 15 seconds, 10 seconds and 2 seconds respectively (re-check with <code>--help</code> on your version). The <code>--leader-elect</code> flag is on by default. The three numbers mean:</p>
<ul>
<li><code>--leader-elect-lease-duration</code> (15s) = <em>how long the others must wait</em>: a standby copy only dares to grab the seat once the Lease has gone 15 seconds without renewal.</li>
<li><code>--leader-elect-renew-deadline</code> (10s) = <em>how long the leader keeps trying to renew</em> before giving up its own seat: if it cannot renew for 10 seconds in a row (for example the apiserver does not answer), the leader steps down by itself. It is smaller than lease-duration so the leader withdraws <em>before</em> others take over, avoiding two leaders at once.</li>
<li><code>--leader-elect-retry-period</code> (2s) = <em>the retry rhythm</em>: every 2 seconds the leader tries to renew and the standby copies try to acquire.</li>
</ul>
<p>The timeline of one leader death (numbers match the simulation below):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t=0s</span><span class="lz-t">cp1 acquires the Lease</span><span class="lz-d">cp1 writes <code>holderIdentity=cp1</code>, <code>renewTime=0s</code>. Every 2 seconds (retry-period) it renews again.</span></div>
  <div class="lz-step"><span class="lz-k">t=8s</span><span class="lz-t">The last renewal</span><span class="lz-d">cp1 renews for the last time at 8s, then loses power at 10s. <code>renewTime</code> stays at 8s and the name cp1 remains in the Lease.</span></div>
  <div class="lz-step"><span class="lz-k">t=8s → 23s</span><span class="lz-t">The others must wait</span><span class="lz-d">cp2 tries every 2 seconds but sees the Lease is not yet 15 seconds (lease-duration) past the last renewal → it does not dare to grab it. Nobody in the cluster schedules.</span></div>
  <div class="lz-step"><span class="lz-k">t=24s</span><span class="lz-t">cp2 takes the seat</span><span class="lz-d">The first attempt after 8s + 15s = 23s is at 24s: cp2 writes its own name and <code>renewTime=24s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Note</span><span class="lz-t">Where is renew-deadline?</span><span class="lz-d">It only matters when the leader is <em>alive but cannot renew</em> (lost contact with the apiserver): after 10 seconds it steps down, before the others' 15-second mark. The simulation kills the leader outright, so it uses only lease-duration and retry-period.</span></div>
</div>
<p> The simulation below replays it: cp1 holds the lease, loses power at 10 seconds — who takes over? (Virtual clock — no real waiting.)</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/03-bau-leader.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cơ chế theo https://kubernetes.io/docs/concepts/architecture/leases/ và tham số leader-elect của kube-scheduler
Giữ: ai đang giữ Lease thì làm việc; hết hạn mà không gia hạn thì bản khác giành. Bỏ qua: ghi etcd, xung đột resourceVersion, lệch đồng hồ.
Tham số mô phỏng: leaseDuration=15s, retryPeriod=2s (mặc định tài liệu kube-scheduler; kiểm lại trên cụm của bạn)

t=0s  cp1 giành được Lease (renewTime=0s)
t=10s  &gt;&gt;&gt; cp1 (đang là leader) bị tắt nguồn
t=24s  cp2 giành được Lease (renewTime=24s)

Tên ghi trong Lease theo thời gian (cp1 chết từ 10s nhưng tên vẫn nằm đó tới khi Lease hết hạn):
0s:cp1  4s:cp1  8s:cp1  12s:cp1  16s:cp1  20s:cp1  24s:cp2  28s:cp2  32s:cp2  36s:cp2  40s:cp2

Trong khoảng cp1 chết → cp2 giành, bộ lập lịch của cả cụm đứng yên; pod đang chạy KHÔNG bị ảnh hưởng, chỉ pod MỚI chờ.
Mô phỏng: cp1 gia hạn lần cuối lúc t=8s; cp2 giành lúc 24s (≥ 8s + 15s). Ví dụ đo trên đồng hồ ảo, không phải đo thật.</div>
<p>Two takeaways. <strong>One:</strong> after the leader dies, its name stays in the Lease until it expires — in that window <em>nobody</em> schedules, new pods wait. Even with a neat 15 seconds, the real gap adds the retry rhythm. <strong>Two:</strong> running pods are untouched — the kubelets still manage them; consistent with "control plane down ≠ application down" (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a>). To see who the leader is on a real cluster, ask the Lease itself (commands in section 7).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kube-apiserver</span><span class="lz-v">active-active: several copies serve behind a load balancer, no election needed</span></div>
  <div class="lz-layer"><span class="lz-k">kube-scheduler / kube-controller-manager</span><span class="lz-v">active-passive: several copies, one leader holds a Lease in kube-system</span></div>
  <div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">elects its own leader with Raft; needs a majority quorum of members (lesson 1.3); the algorithm in depth: the <a href="/courses/distributed-systems">distributed-systems</a> course (to be learned there)</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning <code>--leader-elect</code> off "to get rid of errors" when running several copies.</strong> The flag is on by default; if someone sees a log line like "attempting to acquire leader lease" and switches it off, every copy decides at once. Turn it off only when you are sure there is exactly <em>one</em> copy (for example an experiment). Conversely, if a multi-control-plane cluster shows <em>no</em> Lease with a holder, nobody is scheduling — pods sit in Pending with no events.</p></div>
<h3>6. cloud-controller-manager: the part of the cluster that knows about the cloud</h3>
<p>Some jobs cannot be done by knowing only Kubernetes: "create a cloud load balancer when a Service of type LoadBalancer appears", "which virtual machine is this Node really, is it still alive", "add a route to the VPC". These need the AWS/GCP/Azure API. Kubernetes split that part out into the <strong>cloud-controller-manager</strong> (CCM); the <a href="https://kubernetes.io/docs/concepts/architecture/cloud-controller/" target="_blank" rel="noopener">Cloud Controller Manager</a> docs list three main controllers in it: <em>node</em> (asks the cloud whether the virtual machine still exists, deletes the Node when the VM is gone), <em>route</em> (sets up routes in the cloud network) and <em>service</em> (creates/updates/deletes the cloud provider's load balancer). The reason for the split: the Kubernetes core need not carry every vendor's code, and vendors can release on their own schedule. The external model is switched on with <code>--cloud-provider=external</code> on the <strong>kubelet</strong> and the <strong>kube-controller-manager</strong>; the cloud-controller-manager itself runs separately as its own component. kube-apiserver does not need this flag in recent versions because the in-tree cloud provider code has been removed. This is a spot that changes between releases, so check the docs for your exact version (for example v1.37) before trusting it.</p>
<p>For this course: the kubeadm cluster on your 3 virtual machines <strong>has no CCM</strong> (no cloud to ask), so a Service of type LoadBalancer will stay <code>&lt;pending&gt;</code> unless you add something like MetalLB (covered in a later chapter). On managed clusters (EKS/GKE/AKS) the provider runs and manages the CCM — you do not see it as a pod on your side. cuongthai.com has none of this: Cloudflare + nginx is a "load balancer" you configure by hand.</p>
<h3>7. Looking inside a kubeadm cluster: manifest, logs, Lease</h3>
<p>Both run as <strong>static pods</strong> (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a> will explain in depth): YAML files in <code>/etc/kubernetes/manifests</code> on the control-plane machine; the kubelet reads that directory and runs them itself. Here is the lesson's trimmed <code>kube-scheduler.yaml</code> (the real kubeadm file is longer: probes, annotations, securityContext…):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
  labels:
    component: kube-scheduler
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --authentication-kubeconfig=/etc/kubernetes/scheduler.conf
        - --authorization-kubeconfig=/etc/kubernetes/scheduler.conf
        - --bind-address=127.0.0.1
        - --kubeconfig=/etc/kubernetes/scheduler.conf
        - --leader-elect=true
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate</code></pre>
<p>Read three spots: <code>--kubeconfig</code> points to <code>scheduler.conf</code> — the scheduler's own "access card" to the apiserver; <code>--leader-elect=true</code>; and the <code>hostPath</code> that mounts the card into the container. <code>--bind-address=127.0.0.1</code> means the secure port (10259 for the scheduler, 10257 for the controller-manager — port table in lesson 1.1) listens only locally. And the kube-controller-manager? Here is the lesson's trimmed <code>kube-controller-manager.yaml</code> (the container part; the real kubeadm file also has probes, certificate volumes…):</p>
<pre><code class="language-yaml">    - name: kube-controller-manager
      image: registry.k8s.io/kube-controller-manager:v1.37.0
      command:
        - kube-controller-manager
        - --authentication-kubeconfig=/etc/kubernetes/controller-manager.conf
        - --authorization-kubeconfig=/etc/kubernetes/controller-manager.conf
        - --bind-address=127.0.0.1
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --cluster-signing-cert-file=/etc/kubernetes/pki/ca.crt
        - --cluster-signing-key-file=/etc/kubernetes/pki/ca.key
        - --controllers=*,bootstrapsigner,tokencleaner
        - --kubeconfig=/etc/kubernetes/controller-manager.conf
        - --leader-elect=true
        - --root-ca-file=/etc/kubernetes/pki/ca.crt
        - --service-account-private-key-file=/etc/kubernetes/pki/sa.key
        - --use-service-account-credentials=true</code></pre>
<p>Read four spots: <code>--controllers=*,bootstrapsigner,tokencleaner</code> — every default controller plus two for node joining; <code>--leader-elect=true</code> — with several copies only one works (section 5); <code>--cluster-signing-cert-file</code> and <code>--cluster-signing-key-file</code> — the CA used to sign certificates when a CSR is approved (which is why <code>ca.key</code> is sensitive, see section 9); <code>--kubeconfig=/etc/kubernetes/controller-manager.conf</code> — the controller-manager's own "access card". The broken <code>kube-controller-manager-hong.yaml</code> changes the first flag to <code>--controllers=*,-nodelifecycle</code> (the <code>-</code> prefix disables that controller). Run the static checker on four files (two good, two deliberately broken — this is a simulation that reads YAML, it does <strong>not</strong> run the real components):</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/04-manifest.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra tĩnh các tệp YAML trong thư mục bài; không chạy kube-scheduler thật

== kube-scheduler.yaml: Pod/kube-scheduler (ns kube-system), ảnh registry.k8s.io/kube-scheduler:v1.37.0
  ✓ không thấy trường đáng ngờ (leader-elect=true, kubeconfig đúng tên, controllers mặc định)

== kube-scheduler-hong.yaml: Pod/kube-scheduler (ns kube-system), ảnh registry.k8s.io/kube-scheduler:v1.37.0
  ⚠ --leader-elect không phải true: chạy nhiều bản mà không bầu leader thì nhiều bản cùng ra quyết định một lúc — không an toàn
  ⚠ --kubeconfig=/etc/kubernetes/schedulr.conf: tên tệp nghi gõ sai (kubeadm sinh scheduler.conf) → nhật ký sẽ báo không đọc được tệp

== kube-controller-manager.yaml: Pod/kube-controller-manager (ns kube-system), ảnh registry.k8s.io/kube-controller-manager:v1.37.0
  ✓ không thấy trường đáng ngờ (leader-elect=true, kubeconfig đúng tên, controllers mặc định)

== kube-controller-manager-hong.yaml: Pod/kube-controller-manager (ns kube-system), ảnh registry.k8s.io/kube-controller-manager:v1.37.0
  ⚠ --controllers=*,-nodelifecycle: tắt vòng nodelifecycle → node chết không bao giờ bị đánh dấu, pod trên đó không bị dời</div>
<table><thead><tr><th>Symptom</th><th>Suspect</th><th>Where to look</th></tr></thead><tbody>
<tr><td>New pod Pending, <code>describe</code> shows no events</td><td>scheduler not running / no leader</td><td>manifest, <code>crictl ps -a</code>, log, the <code>kube-scheduler</code> Lease</td></tr>
<tr><td>You change replicas but no pod changes</td><td>controller-manager not running / no leader</td><td><code>kube-controller-manager</code> log, the Lease of the same name</td></tr>
<tr><td>A dead node stays Ready for very long</td><td>nodelifecycle controller disabled or controller-manager dead</td><td><code>--controllers</code> flag, log</td></tr>
<tr><td>A static pod keeps restarting</td><td>bad flag, unreadable kubeconfig/certificate file</td><td>container log, paths in the manifest</td></tr>
</tbody></table>
<p>Read logs with <code>kubectl -n kube-system logs</code> while the apiserver is alive, or <code>crictl logs</code> on the control-plane machine when it is dead (lessons 1.5, 10.3). Reading system logs in general was covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3</a>.</p>
<h3>8. Step-by-step run</h3>
<p><strong>Part A — real runs on your machine (Node 22+, no cluster needed).</strong> Run the files in the lesson folder in turn (seen above): <code>01-scheduler.mjs</code>, <code>02-doi-soat.mjs</code>, <code>03-bau-leader.mjs</code>, <code>04-manifest.mjs</code>. Each prints a first line <code>MÔ PHỎNG (không phải Kubernetes thật)</code> ("simulation, not real Kubernetes") — do not mistake it for kubectl. The kubectl <em>client</em> (no cluster needed) generates real manifests; every line below is real output of <code>05-kubectl.sh</code> on the authoring machine (kubectl client v1.34.1 — your version may differ):</p>
<pre><code class="language-bash">bash chay/cka-1-4-scheduler-controller/05-kubectl.sh</code></pre>
<div class="out"># kubectl client:
Client Version: v1.34.1
# Deployment sinh bằng kubectl — chú ý: KHÔNG có spec.nodeName ở bất kỳ đâu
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
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}
# đếm nodeName trong manifest sinh ra:
0
# Job: một loại việc khác, do job controller đối soát (chỉ in vài dòng chính)
kind: Job
  name: nang-cap
        image: busybox:1.36
        name: nang-cap</div>
<div class="callout warn"><p><strong>Version-skew warning:</strong> this v1.34 client is three minor versions away from the v1.37 cluster of the manifests and images in this lesson. kubectl's skew rule allows only ±1 minor version from kube-apiserver, so this build is <em>not</em> usable against an exam or real cluster. The output here only illustrates generating YAML; on a real cluster use a matching kubectl (check with <code>kubectl version</code>).</p></div>
<p>Note: the manifest kubectl generated contains <strong>0</strong> occurrences of <code>nodeName</code> — as in section 2: choosing a node happens <em>after</em> storing.</p>
<p><strong>Part B — commands on your cluster (the three kubeadm virtual machines from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; a kind cluster also handles most of it).</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get lease
kubectl -n kube-system get lease kube-scheduler -o jsonpath='{.spec.holderIdentity}{"&#92;n"}'
kubectl create deployment labflow-api --image=busybox:1.36 --replicas=3 -- sleep 3600
kubectl get pods -o wide
kubectl get pod &lt;pod-name&gt; -o jsonpath='{.spec.nodeName}{"&#92;n"}'
kubectl describe pod &lt;pod-name&gt;
kubectl delete pod &lt;pod-name&gt;
kubectl get pods
kubectl scale deployment labflow-api --replicas=5
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first command lists Leases in kube-system, including lines <code>kube-scheduler</code> and <code>kube-controller-manager</code> with a HOLDER column (a control-plane node name plus an identifier string); the second prints the holder of the kube-scheduler Lease. After creating the Deployment, <code>get pods -o wide</code> shows 3 pods with the NODE column filled with worker names (the control plane is tainted so it normally holds none of your pods); <code>describe pod</code> has a <code>Scheduled</code> event from <code>default-scheduler</code> saying which node the pod was assigned to; after <code>delete pod</code>, the list still shows 3 pods (one with a new name); after <code>scale</code>, 5 pods. <strong>Done when:</strong> the node name from jsonpath equals the NODE column and the pod count always returns to the replica count.</p></div>
<p><strong>Part C — the "switch off the room assigner" experiment (lab clusters only, never a real cluster).</strong> On the kubeadm control-plane machine:</p>
<pre><code class="language-bash">sudo mv /etc/kubernetes/manifests/kube-scheduler.yaml /tmp/
kubectl run test --image=nginx:1.27
kubectl get pod test
kubectl describe pod test
sudo mv /tmp/kube-scheduler.yaml /etc/kubernetes/manifests/
kubectl get pod test -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> after moving the file the kubelet stops the scheduler pod (it may take a few seconds); pod <code>test</code> is Pending and the Events section of <code>describe</code> is empty or has no scheduling event; after you put the file back, the scheduler restarts, wins the lease again and <code>test</code> moves to Running. <strong>Done when:</strong> you saw a Pending pod <em>without</em> a FailedScheduling event while the scheduler was away, and it ran right after the scheduler returned.</p></div>
<h3>9. How it breaks — incidents and the attacker's view</h3>
<p><strong>A named incident: Reddit "Pi-Day", 14/03/2023.</strong> Reddit upgraded a cluster from 1.23 to 1.24 and had a major outage; one cause the team described was that the label <code>node-role.kubernetes.io/master</code> was gone in the new version, so a Calico network configuration relying on that label selected the wrong things. Lesson for this topic: <strong>the scheduler and network/taint configuration choose nodes by labels and taints</strong> — quietly renaming a label quietly changes behaviour. Before each upgrade, find every manifest/config that mentions the old label name. (The full story and others: the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue; upgrades with a procedure in chapter 3.)</p>
<p><strong>A controller does not know "good or bad", only "enough or short".</strong> It will happily try to create all 3 copies of a broken image — and watch them start and die, forever. Compare cuongthai.com's real incident (<strong>18/08/2026</strong>): the backend image was built with the wrong Dockerfile (Alpine base but a glibc Prisma engine) → build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. On Kubernetes the reconcile loop <em>would not have saved you</em> — it only guarantees "3 pods are trying to run". What can block it is a <em>readiness probe</em> plus a rolling update (the kubernetes course) and a check before pushing the image — the same lesson, "a green build does not mean the image runs". What it <em>cannot</em> block: a flaw in the image that a shallow probe does not detect.</p>
<p><strong>"Two people deciding at once"</strong> also happened at cuongthai.com: on <strong>03/07/2026</strong> two deploy runs triggered by pushes to <code>main</code> raced, the feed returned 500 because the database schema lagged behind the new image; on <strong>06/07/2026</strong> they raced again while recreating the backend container. The fix: drop deploy-on-push, use a single manually run script with a fixed order. That is <em>leader election done by hand</em>: "only one decider at a time".</p>
<p><strong>The attacker's view.</strong> Whoever can write to static pod manifests on a control-plane machine (<code>/etc/kubernetes/manifests</code>) or read <code>controller-manager.conf</code> / <code>/etc/kubernetes/pki/ca.key</code> (the controller-manager needs the CA key to sign CSRs) practically owns the cluster: they can sign certificates for themselves or change flags to disable controllers. Defence: only a few people may SSH into control planes, tight file permissions, log every access, watch manifests for changes (chapter 5 on control-plane security). It also shows why <code>--bind-address=127.0.0.1</code> is a sensible default.</p>
<h3>10. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs on <strong>one</strong> VPS with Docker Compose. Both jobs of this lesson still exist, in a tiny form: the "scheduler" is <em>you</em> — you decide every container lives on that single machine, nothing to filter or score; the "controller" is Docker's <code>restart</code> policy (see <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">docker 11.1</a>): when a container dies Docker starts it again. It reconciles "is the container alive" but not "are there 3 copies", and does not move containers to another machine when the machine dies — there is no other machine. As long as one VPS carries the load and short downtime when it fails is acceptable, you <strong>do not need</strong> a scheduler and controller-manager. When you do: <em>several machines</em>, pods that move to a healthy machine on their own, adding or removing replicas with one command, and people with enough hours to run a control plane (or money to have a provider do it).</p>
<h3>11. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, enterprise customers — common in outsourcing projects): kubeadm configuration and control-plane manifests live in Git; changing scheduler/controller-manager flags goes through a change request because editing the manifest restarts that component. After a change, check that the Lease has a holder and new pods are scheduled.</li>
<li><strong>Monitoring:</strong> alert on pods Pending for too long <em>without</em> events, on a Lease whose <code>renewTime</code> stops changing, on a growing controller work queue (each component exposes these metrics on its secure port; details in the observability-monitoring course).</li>
<li>A short <strong>runbook</strong> for "pod Pending": read Events → if empty, check the scheduler (manifest, container, Lease) → if FailedScheduling, read the reason (resources, taint, affinity).</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the scheduler, controller-manager and cloud-controller-manager run on the provider's side — you do not edit their flags. Still your team's job: setting <em>requests</em> correctly so placement works, taints/affinity, quotas, and reading events when a pod is Pending.</li>
<li>A <strong>DevOps intern in the first week</strong> meets this lesson as: someone reports "the pod will not start", you must read <code>describe</code> and say "Pending because unscheduled or because of resources".</li>
</ul>
<h3>12. Exam-style tasks (practice exercises — not real exam questions)</h3>
<p><strong>Task 1 — suggested 8 minutes.</strong> On a kubeadm cluster: create pod <code>web</code> with image <code>nginx:1.27</code>. The pod stays <code>Pending</code> and <code>describe</code> shows no events. Find the cause and fix it so the pod runs. (The fault is pre-built: the scheduler manifest has a mistyped <code>--kubeconfig</code> file name — like <code>kube-scheduler-hong.yaml</code> in the lesson folder.)</p>
<pre><code class="language-bash">kubectl describe pod web
sudo crictl ps -a | grep scheduler
sudo crictl logs &lt;scheduler-container-id&gt;
sudo grep kubeconfig /etc/kubernetes/manifests/kube-scheduler.yaml
sudo ls /etc/kubernetes/*.conf
sudo vi /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl -n kube-system get pods
kubectl get pod web -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>describe</code> has no scheduling event; <code>crictl ps -a</code> shows the scheduler container exited or restarting; the log says the misnamed kubeconfig file cannot be read; after fixing it to <code>scheduler.conf</code> the kubelet restarts the scheduler, the <code>kube-scheduler-…</code> pod returns to Running and pod <code>web</code> gets a node. <strong>Done when:</strong> <code>get pod web -o wide</code> shows Running with a node name.</p></div>
<p><strong>Task 2 — suggested 5 minutes.</strong> Place a <code>busybox:1.36</code> pod running <code>sleep 3600</code> exactly on node <code>w1</code> (on kind use <code>labflow-worker</code>; take the name from <code>kubectl get nodes</code>) <em>without</em> a nodeSelector. Hint: <code>nodeName</code>. Then give one reason not to do this in production (it bypasses the scheduler's filtering and scoring — <code>NoSchedule</code> taints, affinity — so nobody checks that the node suits the pod; if the node lacks room the kubelet can still reject the pod with <code>OutOfcpu</code>/<code>OutOfmemory</code>, and a <code>NoExecute</code> taint still evicts it). "A taint cannot stop it" holds only for <code>NoSchedule</code>, because that is a scheduler rule.</p>
<pre><code class="language-bash">kubectl run pin --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 &gt; pin.yaml
sed -i '/^spec:/a&#92;  nodeName: w1' pin.yaml
kubectl apply -f pin.yaml
kubectl get pod pin -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> pod <code>pin</code> runs on <code>w1</code>; <code>describe</code> shows <em>no</em> <code>Scheduled</code> event from <code>default-scheduler</code> (nobody scheduled it). <strong>Done when:</strong> the NODE column says w1 and you can explain why there is no Scheduled event. The <code>sed -i</code> line is written for Linux (GNU sed) on the virtual machine; editing by hand in an editor works too.</p></div>
<p><strong>Task 3 — suggested 6 minutes.</strong> On a kubeadm cluster: (a) find which kube-controller-manager copy is the leader and confirm it in the logs; (b) a colleague edited the controller-manager manifest to <code>--controllers=*,-nodelifecycle</code> (like <code>kube-controller-manager-hong.yaml</code>) so dead nodes are never marked — fix it.</p>
<pre><code class="language-bash">kubectl -n kube-system get lease kube-controller-manager -o jsonpath='{.spec.holderIdentity}'
sudo crictl ps -a | grep controller-manager
sudo crictl logs &lt;controller-manager-container-id&gt; 2&gt;&amp;1 | grep -i lease
sudo grep controllers /etc/kubernetes/manifests/kube-controller-manager.yaml
sudo vi /etc/kubernetes/manifests/kube-controller-manager.yaml
kubectl -n kube-system get pods -l component=kube-controller-manager</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first command prints a string like <code>&lt;control-plane-machine-name&gt;_&lt;identifier&gt;</code> — the first part is the machine holding the seat. On that machine <code>crictl logs</code> has a line saying it acquired the lease <code>kube-system/kube-controller-manager</code> (exact wording may differ by version); on a standby machine the log only has "attempting to acquire lease" lines. After removing <code>-nodelifecycle</code> from <code>--controllers</code> (or restoring <code>*,bootstrapsigner,tokencleaner</code>) the kubelet restarts the controller-manager pod by itself. <strong>Done when:</strong> you can name the machine holding the lease, that machine's log confirms it, and the manifest no longer contains <code>-nodelifecycle</code>.</p></div>
<h3>13. What the interviewer will ask</h3>
<p><strong>(Intern/fresher) "When I create a pod, who picks the node for it?"</strong> Sample: kube-scheduler. It sees a pod with no <code>nodeName</code>, filters out nodes without room or with taints, scores the rest, then writes <code>nodeName</code> via the apiserver; only then does that node's kubelet run the container. <em>Follow-up:</em> "If the scheduler dies, what about running pods?" — they keep running; only new pods go Pending. <em>Common mistake:</em> saying "the scheduler starts the container".</p>
<p><strong>(Intern/fresher) "If I delete one pod of a Deployment by hand, what happens?"</strong> Sample: the ReplicaSet controller (inside the controller-manager) sees fewer pods than replicas and creates a new one; the scheduler places it. <em>Follow-up:</em> "Why does it not need to know you just deleted it?" — it only compares desired with actual. <em>Common mistake:</em> thinking Kubernetes "remembers" the delete command.</p>
<p><strong>(1–2 years) "With 3 control planes, are 3 schedulers active at once?"</strong> Sample: No; leader election is on, only the copy holding the <code>kube-scheduler</code> Lease in <code>kube-system</code> schedules, the others wait. If the leader dies another takes over after the Lease expires. <em>Follow-up:</em> "How is that different from the apiserver?" — apiservers are active-active because they make no decisions. "How do you see who the leader is?" — read the Lease's <code>holderIdentity</code>. <em>Common mistake:</em> confusing it with etcd's Raft leader election.</p>
<p><strong>(3+ years) "A node dies — how long until pods run elsewhere, and how do you tune it?"</strong> Sample: the kubelet stops sending Lease signals → the nodelifecycle controller adds a NoExecute taint → pods have a default 300-second toleration → after that they are evicted → the ReplicaSet creates new pods → the scheduler places them. Total is measured in minutes. Tune with <code>tolerationSeconds</code> in the pod or controller flags, trading off false alarms when the network blips. <em>Follow-up:</em> "Is it safe for a StatefulSet?" (risk of two copies writing — discussed in the kubernetes course). <em>Common mistake:</em> saying "instantly".</p>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet, CRI and static pods</a>: the one who really runs containers after the scheduler writes nodeName.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>: filtering/scoring in depth, taints, preemption.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — a broken control plane</a>: the debugging tree when the scheduler/controller-manager is not running.</li>
<li>The <a href="/courses/distributed-systems">distributed-systems</a> course (to be learned there): leases, leader election and why distributed locks are dangerous.</li>
<li>The <a href="/courses/observability-monitoring">observability-monitoring</a> course: metrics and alerts for the control plane.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-1-4-scheduler-controller/01-scheduler.mjs</code>. In <code>pods.yaml</code> change pod <code>big-job</code> from <code>cpu: "8"</code> to <code>cpu: "1"</code>. Run again: where is it placed and why?</li>
<li>In <code>pods.yaml</code> add to <code>api-1</code> a <code>nodeSelector</code> <code>disk: hdd</code>. Run again: where does <code>api-1</code> go?</li>
<li>Change <code>replicas: 3</code> to <code>replicas: 4</code> in <code>deployment.yaml</code>, run <code>02-doi-soat.mjs</code>: which lines change?</li>
<li>Run <code>04-manifest.mjs</code>; open <code>kube-scheduler-hong.yaml</code> and point out the two mistakes yourself before reading the warnings.</li>
<li>(With a cluster) Do Parts B and C of section 8; write down the Lease holder's name.</li>
</ol><p><strong>Done when:</strong> step 1 prints a Binding line (big-job is no longer Pending); step 2 prints <code>spec.nodeName=w2</code> for api-1; in step 3 the line "Đọc Deployment…" says <code>replicas=4</code> and <code>t=1</code> creates 4 pods.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kube-scheduler</span><span class="v">picks a node for a pod with no nodeName and writes nodeName</span></div>
  <div class="kv"><span class="k">Filter / Score</span><span class="v">the two stages of scheduling: drop unsuitable nodes, then rank the rest</span></div>
  <div class="kv"><span class="k">Binding</span><span class="v">the API object saying pod X belongs to node Y; the result is spec.nodeName</span></div>
  <div class="kv"><span class="k">Controller</span><span class="v">a loop that compares desired state with actual state and fixes the gap</span></div>
  <div class="kv"><span class="k">kube-controller-manager</span><span class="v">one process bundling many Kubernetes controllers</span></div>
  <div class="kv"><span class="k">Leader election</span><span class="v">several copies run but only one holds the right to decide</span></div>
  <div class="kv"><span class="k">Lease</span><span class="v">an object holding a holder name and renewal time; used for leader election and node liveness</span></div>
  <div class="kv"><span class="k">cloud-controller-manager</span><span class="v">the control-plane part that talks to the cloud provider API</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The scheduler does not run containers: it filters, scores and only writes <code>nodeName</code>; the kubelet does the rest.</li>
<li>A Pending pod with a <code>FailedScheduling</code> event = no suitable node; Pending with no event = nobody has scheduled it.</li>
<li>A controller is a "desired vs actual" loop; it keeps no history so it survives errors and restarts.</li>
<li>Node dies → pods move after about minutes (default 300 seconds), not instantly.</li>
<li>The scheduler and controller-manager run as several copies, active-passive, electing a leader with a Lease in kube-system.</li>
<li>The cloud-controller-manager handles the cloud's nodes, routes and load balancers; a self-built kubeadm cluster has none.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">kube-scheduler</span><span class="lc-sub">The official page: filtering, scoring, binding — the basis of section 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Scheduling Framework</span><span class="lc-sub">The scheduler extension points (Filter, Score, Bind…).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Controllers</span><span class="lc-sub">The thermostat model and the reconcile loop — the basis of section 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/leases/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Leases</span><span class="lc-sub">Leases for node heartbeats and leader election — the basis of sections 4–5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/cloud-controller/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloud Controller Manager</span><span class="lc-sub">The cloud node/route/service controllers — the basis of section 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">kube-controller-manager (reference)</span><span class="lc-sub">The flag list, including --controllers and --leader-elect.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Node-lifecycle taints and the default tolerationSeconds.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced the scheduler and controller-manager at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Scheduler và controller-manager</span>
<h2>Scheduler chỉ ghi một dòng "nodeName"; controller-manager chỉ so "mong muốn" với "thực tế" — hết</h2>
<p class="lead">Hai thành phần này nghe có vẻ phép thuật, nhưng mỗi cái làm đúng một việc nhỏ lặp đi lặp lại. Học xong bài này bạn giải thích được: pod mới được xếp lên node thế nào, vì sao xoá tay một pod thì nó mọc lại, vì sao chạy nhiều bản control plane mà không cãi nhau (leader election — bầu người cầm quyền), và cloud-controller-manager làm gì khi cụm chạy trên đám mây.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-4-scheduler-controller/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-4-scheduler-controller/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: scheduler chọn node cho pod mới, controller-manager chạy các vòng điều hoà (Deployment, ReplicaSet, Node…), và mọi thành phần chỉ nói chuyện với kube-apiserver qua cơ chế watch (lắng nghe thay đổi). Bài này mở hai "hộp đen" đó ra.</p></div>
<p>Trong ví dụ toà nhà của khoá này: apiserver là quầy lễ tân, etcd là sổ cái. <strong>Scheduler (bộ lập lịch) là người xếp phòng</strong>: nhìn danh sách khách chưa có phòng, chọn phòng, ghi số phòng lên phiếu rồi thôi — không khuân hành lý. <strong>Controller-manager là các tổ trưởng đi tuần</strong>: mỗi tổ trưởng cầm một tờ "đáng lẽ phải thế này", nhìn thực tế, thấy lệch thì sửa. Bài trước: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — apiserver</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 — etcd</a>; bài sau: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet và CRI</a>, nơi nhân viên "khuân hành lý" thật sự làm việc.</p>
<h3>2. kube-scheduler: lọc, chấm điểm, rồi chỉ ghi nodeName</h3>
<p>Pod mới tạo qua kubectl có trường <code>spec.nodeName</code> <strong>để trống</strong>. Scheduler watch apiserver, thấy pod nào chưa có nodeName thì xử lý. Mỗi pod đi hai chặng, theo tài liệu <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Hàng đợi</span><span class="lz-t">Thấy pod chưa có nodeName</span><span class="lz-d">Scheduler watch apiserver; pod mới vào hàng đợi (queue) chờ tới lượt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Filter</span><span class="lz-t">Lọc: node nào CÓ THỂ chạy?</span><span class="lz-d">Loại node thiếu CPU/RAM theo <em>request</em> (không phải limit), sai nodeSelector, dính taint mà pod không có toleration…</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Score</span><span class="lz-t">Chấm điểm: node nào TỐT NHẤT?</span><span class="lz-d">Mỗi node còn lại được cộng điểm từ nhiều tiêu chí; mặc định ưu tiên node còn nhiều chỗ trống (LeastAllocated). Hoà điểm thì chọn ngẫu nhiên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Bind</span><span class="lz-t">Ghi quyết định</span><span class="lz-d">Gọi API tạo đối tượng Binding; apiserver ghi <code>spec.nodeName</code> vào pod. Xong việc của scheduler.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · kubelet</span><span class="lz-t">Người khác làm tiếp</span><span class="lz-d">kubelet trên node đó watch thấy pod có nodeName của mình → bảo container runtime kéo ảnh và chạy.</span></div>
</div>
<p>Giải nghĩa nhanh các từ trong bảng vừa rồi: <strong>queue</strong> (hàng đợi) là danh sách pod đang chờ được xếp chỗ. <strong>nodeSelector</strong> là dòng pod viết "chỉ chạy trên node có nhãn này" (ví dụ <code>disk: ssd</code>). <strong>Taint và toleration</strong> là cặp "biển cấm" và "giấy phép": node gắn một taint (biển cấm, ví dụ "chỉ dành cho control plane"); pod nào có toleration khớp (giấy phép) thì mới được vào, pod không có thì scheduler loại node đó. <strong>LeastAllocated</strong> là cách chấm điểm "node còn trống nhiều thì điểm cao". <strong>Binding</strong> là phiếu ghi "pod X thuộc node Y" — scheduler nộp phiếu này cho apiserver. Mục 4 sẽ quay lại taint với ví dụ node chết.</p>
<p><strong>Điểm mấu chốt:</strong> scheduler <em>không</em> SSH vào node, <em>không</em> chạy container, <em>không</em> mở mạng. Sản phẩm duy nhất của nó là một giá trị cho trường <code>nodeName</code>. Vì thế scheduler chết thì pod <em>đang chạy</em> vẫn chạy bình thường; chỉ pod <em>mới</em> kẹt ở <code>Pending</code> và — dấu hiệu nhận ra — pod đó <strong>không có sự kiện lập lịch nào</strong> (chưa ai thử đặt nó). Còn nếu scheduler sống mà không tìm được node, sự kiện <code>FailedScheduling</code> sẽ nói rõ vì sao. (Chi tiết đọc sự kiện: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>.)</p>
<p>Hệ quả hay bị hiểu nhầm: nếu bạn tự điền <code>nodeName</code> vào manifest, pod đó <strong>không còn qua scheduler</strong> — kubelet của node đó nhận thẳng. Bộ lọc và chấm điểm của scheduler (taint <code>NoSchedule</code>, affinity, nodeSelector…) vì thế bị bỏ qua. Nhưng <strong>kubelet vẫn kiểm tra tiếp nhận</strong> (admission): nếu node không đủ CPU/RAM thì pod bị từ chối với trạng thái <code>OutOfcpu</code>/<code>OutOfmemory</code>; và taint <code>NoExecute</code> vẫn đuổi pod đi. Nhớ: <em>đặt tay = bỏ qua người xếp phòng, chứ không bỏ qua người gác cổng ở node</em>.</p>
<p>Chạy thử mô phỏng dưới đây. Nó đọc chính hai tệp <code>nodes.yaml</code> (3 node: một control-plane có taint, hai worker) và <code>pods.yaml</code> (6 pod) rồi lọc + chấm điểm theo quy tắc nói trên. <strong>Đây là mô phỏng, không phải scheduler thật</strong>: nó bỏ qua affinity, topology spread, preemption, hàng đợi.</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/01-scheduler.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: lọc theo nodeSelector, taint NoSchedule/toleration, request (không phải limit); chấm điểm LeastAllocated; ghi nodeName.
Bỏ qua: affinity, topology spread, preemption, hàng đợi, bind song song, ngẫu nhiên khi hoà điểm (ở đây chọn tên node nhỏ nhất).

api-1: qua lọc [w1,w2]; điểm w2=91 w1=81 → Binding: spec.nodeName=w2
api-2: qua lọc [w1,w2]; điểm w1=81 w2=81 → Binding: spec.nodeName=w1
db-ssd: qua lọc [w1]; điểm w1=44 → Binding: spec.nodeName=w1
agent-cp: qua lọc [cp1]; điểm cp1=92 → Binding: spec.nodeName=cp1
big-job: Pending — 0/3 node phù hợp. 1 node (cp1): taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ; 2 node (w1,w2): thiếu cpu
hand-placed: spec.nodeName=cp1 đã có sẵn → scheduler KHÔNG xử lý pod này (kubelet của cp1 nhận thẳng)

cp1: đã đặt chỗ cpu 250m/2000m, memory 128Mi/4096Mi
w1: đã đặt chỗ cpu 1500m/2000m, memory 1536Mi/4096Mi
w2: đã đặt chỗ cpu 500m/4000m, memory 512Mi/8192Mi</div>
<p>Đọc kết quả: <code>api-1</code> đi <code>w2</code> vì w2 còn nhiều chỗ hơn (điểm 91 so với 81); <code>api-2</code> hoà điểm nên mô phỏng lấy tên nhỏ nhất — scheduler thật chọn ngẫu nhiên giữa các node hoà. <code>db-ssd</code> chỉ còn một lựa chọn vì <code>nodeSelector: disk=ssd</code>. <code>agent-cp</code> vào được control-plane nhờ toleration. <code>big-job</code> đòi 8 CPU nên <code>Pending</code>. <code>hand-placed</code> có nodeName sẵn nên scheduler bỏ qua. Điểm số là theo công thức đơn giản hoá của mô phỏng — số thật trên cụm sẽ khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pending nghĩa là scheduler hỏng".</strong> Không hẳn. Pending có hai nguyên nhân hoàn toàn khác nhau: (a) scheduler sống nhưng không có node phù hợp → có sự kiện <code>FailedScheduling</code> ghi lý do; (b) scheduler không chạy hoặc không bầu được leader → <em>không có</em> sự kiện nào. Luôn chạy <code>kubectl describe pod</code> và nhìn phần Events trước khi đoán.</p></div>
<h3>3. kube-controller-manager: "mong muốn" so với "thực tế"</h3>
<p>Một <strong>controller (bộ điều khiển)</strong> là một vòng lặp vô hạn rất đơn giản, đúng như tài liệu <a href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">Controllers</a> mô tả theo kiểu bộ điều nhiệt trong phòng: bạn đặt 25°C (<em>trạng thái mong muốn</em> — desired state, nằm trong <code>spec</code>), cảm biến đo 29°C (<em>trạng thái thực tế</em> — actual state, nằm trong <code>status</code> hoặc đếm đối tượng thật), máy lạnh bật cho tới khi hết lệch. Vòng lặp luôn là:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Quan sát</span><span class="lz-t">Watch thấy thay đổi</span><span class="lz-d">Nhận sự kiện từ apiserver (hoặc tự đọc lại định kỳ).</span></div>
  <div class="lz-step"><span class="lz-k">2 · So sánh</span><span class="lz-t">Mong muốn ≠ thực tế?</span><span class="lz-d">Ví dụ replicas=3 nhưng chỉ có 2 pod đang sống.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Hành động</span><span class="lz-t">Gọi API sửa lệch</span><span class="lz-d">Tạo 1 pod. Controller chỉ gọi apiserver, không đụng thẳng vào node.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Lặp lại</span><span class="lz-t">Quay lại bước 1</span><span class="lz-d">Không nhớ "ai vừa làm gì"; chỉ cần nhìn lại hai bên.</span></div>
</div>
<p>Vì chỉ so hai trạng thái chứ không nhớ chuỗi sự kiện, vòng lặp chịu được việc <strong>bỏ lỡ tin nhắn</strong>, <strong>khởi động lại giữa chừng</strong> hay <strong>bị làm trùng</strong>: lần lặp sau sẽ tự sửa. Đó là lý do Kubernetes "tự lành". Chạy mô phỏng — nó đọc <code>deployment.yaml</code> (replicas: 3) rồi diễn lại năm sự cố:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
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
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/02-doi-soat.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — khái niệm controller theo https://kubernetes.io/docs/concepts/architecture/controller/
Đọc Deployment/labflow-api từ deployment.yaml: mong muốn replicas=3
Bỏ qua: ReplicaSet trung gian, hàng đợi có giới hạn tốc độ, informer/cache, ownerReferences, resourceVersion. Khi thừa pod, ReplicaSet thật ưu tiên xoá pod mới/chưa Ready; mô phỏng xoá số lớn nhất trước.

t=1 khởi động: chưa có pod nào
  [đối soát] mong muốn=3 thực tế=0 → tạo 3 pod → còn lại: pod-1,pod-2,pod-3
t=2 SỰ KIỆN: ai đó xoá tay pod-2
  [đối soát] mong muốn=3 thực tế=2 → tạo 1 pod → còn lại: pod-1,pod-3,pod-4
t=3 SỰ KIỆN: kubectl scale --replicas=5
  [đối soát] mong muốn=5 thực tế=3 → tạo 2 pod → còn lại: pod-1,pod-3,pod-4,pod-5,pod-6
t=4 SỰ KIỆN: node chứa pod-1 và pod-3 mất điện
  [đối soát] mong muốn=5 thực tế=3 → tạo 2 pod → còn lại: pod-4,pod-5,pod-6,pod-7,pod-8
t=5 SỰ KIỆN: kubectl scale --replicas=2
  [đối soát] mong muốn=2 thực tế=5 → xoá 3 pod (pod-6,pod-7,pod-8)
t=6 không có gì thay đổi
  [đối soát] mong muốn=2 thực tế=2 → không làm gì

Điểm cần nhớ: controller KHÔNG nhớ "ai vừa làm gì"; mỗi lần chỉ so mong muốn với thực tế rồi sửa phần lệch.</div>
<p>Nhìn dòng <code>t=4</code>: hai pod mất cùng lúc, controller không cần biết "vì sao" — chỉ thấy 3 ≠ 5 nên tạo 2 pod. Ở <code>t=5</code> khi bạn hạ replicas, nó <em>xoá bớt</em>. Đây vẫn là mô phỏng một vòng đơn giản; thật ra Deployment giao việc cho ReplicaSet (một controller khác), và có hàng đợi, bộ nhớ đệm, giới hạn tốc độ.</p>
<p><strong>kube-controller-manager</strong> là <em>một tiến trình</em> gói nhiều controller (về logic vẫn tách rời, biên dịch chung một tệp nhị phân). Một số controller bạn sẽ gặp trong quản trị:</p>
<table><thead><tr><th>Controller</th><th>Nó đối soát cái gì</th><th>Khi nó không chạy thì…</th></tr></thead><tbody>
<tr><td>Deployment / ReplicaSet</td><td>Số bản sao pod, cập nhật cuốn chiếu</td><td>đổi replicas nhưng không có pod mới/cũ nào đổi</td></tr>
<tr><td>Node lifecycle (nodelifecycle)</td><td>Theo dõi sức khoẻ node, gắn taint khi node mất tín hiệu</td><td>node chết mà vẫn "Ready", pod trên đó không bị dời</td></tr>
<tr><td>EndpointSlice</td><td>Danh sách pod đứng sau mỗi Service</td><td>Service không có backend đúng</td></tr>
<tr><td>Job / CronJob</td><td>Chạy việc tới khi đủ lần thành công</td><td>Job không sinh pod</td></tr>
<tr><td>ServiceAccount, Namespace, Garbage collector</td><td>Tạo tài khoản mặc định, dọn dẹp khi xoá namespace, xoá đối tượng "mồ côi"</td><td>xoá namespace kẹt ở Terminating</td></tr>
<tr><td>Ký CSR (certificate signing)</td><td>Ký chứng chỉ khi CSR được duyệt, dùng các cờ <code>--cluster-signing-*-file</code> trỏ tới CA của cụm</td><td>CSR duyệt rồi nhưng không ra chứng chỉ</td></tr>
</tbody></table>
<p>Danh sách đầy đủ và tên chính xác để bật/tắt nằm ở trang <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">kube-controller-manager</a> (cờ <code>--controllers</code>). Với kubeadm, manifest mặc định dùng <code>--controllers=*,bootstrapsigner,tokencleaner</code> — dấu <code>*</code> là "tất cả controller mặc định", hai tên sau là hai controller bật thêm cho việc join node. Bạn sẽ thấy bản đầy đủ ở mục 7.</p>
<h3>4. Một lệnh <code>kubectl apply</code> đi qua những ai? Và khi node chết</h3>
<p>Ghép mọi thứ lại. Không ai ra lệnh trực tiếp cho ai — mỗi bên chỉ <em>watch</em> loại đối tượng của mình và ghi kết quả lại apiserver:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl → apiserver → etcd</div><div class="lz-nsub">Bạn gửi Deployment; sau xác thực, phân quyền, admission (bài 1.2) nó được lưu: replicas=3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deployment controller</div><div class="lz-nsub">Thấy Deployment mới → tạo một ReplicaSet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ReplicaSet controller</div><div class="lz-nsub">Thấy ReplicaSet cần 3 pod, thực tế 0 → tạo 3 đối tượng Pod (chưa có nodeName).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler</div><div class="lz-nsub">Thấy 3 pod chưa có nodeName → lọc, chấm điểm, Bind từng pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet trên node</div><div class="lz-nsub">Thấy pod mang tên node mình → chạy container, báo trạng thái ngược lên apiserver (bài 1.5).</div></div></div>
</div>
<p>Giờ <strong>node chết</strong>. kubelet mỗi node gửi tín hiệu "còn sống" định kỳ bằng một đối tượng <strong>Lease</strong> (cùng loại đối tượng dùng để bầu leader ở mục 5, tài liệu <a href="https://kubernetes.io/docs/concepts/architecture/leases/" target="_blank" rel="noopener">Leases</a>). Khi tín hiệu im quá <code>node-monitor-grace-period</code> (cờ của kube-controller-manager, mặc định <strong>50 giây</strong>), controller <em>nodelifecycle</em> đặt điều kiện Ready của node thành <code>Unknown</code> (hoặc <code>False</code> nếu kubelet tự báo lỗi) và gắn taint (biển "phòng cấm") loại <code>NoExecute</code>: <code>node.kubernetes.io/unreachable:NoExecute</code> khi node im lặng, <code>node.kubernetes.io/not-ready:NoExecute</code> khi node báo chưa sẵn sàng. Bạn sẽ thấy đúng hai tên này trong <code>kubectl describe node</code> (mục Taints và Conditions). Theo tài liệu <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taint và toleration</a>, pod thường được tự thêm toleration chịu taint đó <strong>300 giây</strong> trước khi bị đuổi. Cộng lại: khoảng 50 giây chờ ngưỡng + 300 giây dung thứ ≈ 6 phút từ lúc node chết tới lúc pod bị đuổi (chưa kể thời gian tạo pod mới). Hết hạn → pod bị xoá khỏi node → ReplicaSet controller thấy thiếu → tạo pod mới → scheduler đặt sang node khỏe. Tổng thời gian từ lúc node chết tới lúc có pod thay thế vì vậy <em>tính bằng phút, không phải giây</em> — đừng hứa "tự phục hồi tức thì" với khách. (Điều chỉnh <code>tolerationSeconds</code>: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>.)</p>
<p>Ba thành phần, ba trách nhiệm, không ai làm việc của ai: <strong>controller quyết định "cần bao nhiêu"</strong>, <strong>scheduler quyết định "đặt ở đâu"</strong>, <strong>kubelet quyết định "chạy thế nào"</strong>. Khi gỡ lỗi, hỏi "bước nào trong chuỗi này không xảy ra?" sẽ nhanh hơn nhiều so với đoán mò.</p>
<h3>5. Leader election: nhiều bản, một người cầm quyền</h3>
<p>Control plane production chạy 3 máy (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> đã nói vì sao 3). Mỗi máy có một scheduler và một controller-manager. Nếu cả ba <em>cùng</em> quyết định, hai scheduler có thể xếp hai pod vào cùng một chỗ trống cuối cùng; ba controller có thể cùng tạo pod thừa. Cách giải: <strong>bầu leader (người cầm quyền)</strong> — cả ba chạy, nhưng chỉ <strong>một</strong> bản làm việc, hai bản kia đứng chờ ("active-passive"). Khác với kube-apiserver: các apiserver đều hoạt động cùng lúc (active-active) vì chúng không tự ra quyết định, chỉ phục vụ request; còn etcd tự bầu leader bằng Raft (bài 1.3).</p>
<p>Cách bầu ở đây đơn giản hơn Raft rất nhiều: một đối tượng <strong>Lease</strong> trong namespace <code>kube-system</code> (tên <code>kube-scheduler</code> và <code>kube-controller-manager</code>). Trong Lease có tên người giữ (<code>holderIdentity</code>) và thời điểm gia hạn gần nhất (<code>renewTime</code>). Leader phải <em>gia hạn</em> đều đặn; ai thấy Lease hết hạn mà chưa ai gia hạn thì giành lấy. Tài liệu tham chiếu liệt kê ba tham số cho mỗi thành phần, mặc định lần lượt 15 giây, 10 giây, 2 giây (kiểm lại bằng <code>--help</code> ở bản của bạn). Cờ <code>--leader-elect</code> mặc định bật. Ba con số nghĩa là:</p>
<ul>
<li><code>--leader-elect-lease-duration</code> (15s) = <em>người khác phải chờ bao lâu</em>: bản dự phòng chỉ dám giành ghế khi Lease đã quá 15 giây không được gia hạn.</li>
<li><code>--leader-elect-renew-deadline</code> (10s) = <em>leader cố gia hạn tối đa bao lâu</em> trước khi tự bỏ ghế: nếu 10 giây liền không gia hạn được (ví dụ apiserver không trả lời), leader tự thôi làm leader. Số này nhỏ hơn lease-duration để leader rút lui <em>trước</em> khi người khác giành, tránh hai leader cùng lúc.</li>
<li><code>--leader-elect-retry-period</code> (2s) = <em>nhịp thử</em>: cứ 2 giây leader thử gia hạn, còn các bản dự phòng thử giành ghế.</li>
</ul>
<p>Đường thời gian của một lần leader chết (số liệu khớp với mô phỏng bên dưới):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t=0s</span><span class="lz-t">cp1 giành Lease</span><span class="lz-d">cp1 ghi <code>holderIdentity=cp1</code>, <code>renewTime=0s</code>. Mỗi 2 giây (retry-period) nó gia hạn lại.</span></div>
  <div class="lz-step"><span class="lz-k">t=8s</span><span class="lz-t">Lần gia hạn cuối</span><span class="lz-d">cp1 gia hạn lần cuối lúc 8s, rồi bị tắt nguồn lúc 10s. <code>renewTime</code> đứng yên ở 8s, tên cp1 vẫn nằm trong Lease.</span></div>
  <div class="lz-step"><span class="lz-k">t=8s → 23s</span><span class="lz-t">Người khác phải chờ</span><span class="lz-d">cp2 thử mỗi 2 giây nhưng thấy Lease chưa quá 15 giây (lease-duration) kể từ lần gia hạn cuối → chưa dám giành. Cả cụm không ai lập lịch.</span></div>
  <div class="lz-step"><span class="lz-k">t=24s</span><span class="lz-t">cp2 giành ghế</span><span class="lz-d">Lần thử đầu tiên sau mốc 8s + 15s = 23s là 24s: cp2 ghi tên mình và <code>renewTime=24s</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi chú</span><span class="lz-t">renew-deadline ở đâu?</span><span class="lz-d">Chỉ có tác dụng khi leader <em>còn sống nhưng không gia hạn được</em> (mất liên lạc apiserver): sau 10 giây nó tự bỏ ghế, trước mốc 15 giây của người khác. Mô phỏng leader chết hẳn nên chỉ dùng lease-duration và retry-period.</span></div>
</div>
<p> Mô phỏng dưới đây diễn lại: cp1 đang giữ, bị tắt nguồn lúc 10 giây, ai giành tiếp? (Đồng hồ ảo — không chờ thật.)</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/03-bau-leader.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cơ chế theo https://kubernetes.io/docs/concepts/architecture/leases/ và tham số leader-elect của kube-scheduler
Giữ: ai đang giữ Lease thì làm việc; hết hạn mà không gia hạn thì bản khác giành. Bỏ qua: ghi etcd, xung đột resourceVersion, lệch đồng hồ.
Tham số mô phỏng: leaseDuration=15s, retryPeriod=2s (mặc định tài liệu kube-scheduler; kiểm lại trên cụm của bạn)

t=0s  cp1 giành được Lease (renewTime=0s)
t=10s  &gt;&gt;&gt; cp1 (đang là leader) bị tắt nguồn
t=24s  cp2 giành được Lease (renewTime=24s)

Tên ghi trong Lease theo thời gian (cp1 chết từ 10s nhưng tên vẫn nằm đó tới khi Lease hết hạn):
0s:cp1  4s:cp1  8s:cp1  12s:cp1  16s:cp1  20s:cp1  24s:cp2  28s:cp2  32s:cp2  36s:cp2  40s:cp2

Trong khoảng cp1 chết → cp2 giành, bộ lập lịch của cả cụm đứng yên; pod đang chạy KHÔNG bị ảnh hưởng, chỉ pod MỚI chờ.
Mô phỏng: cp1 gia hạn lần cuối lúc t=8s; cp2 giành lúc 24s (≥ 8s + 15s). Ví dụ đo trên đồng hồ ảo, không phải đo thật.</div>
<p>Hai điều rút ra. <strong>Một:</strong> sau khi leader chết, tên cũ vẫn nằm trong Lease cho tới khi hết hạn — trong khoảng đó <em>không ai</em> lập lịch, pod mới chờ. Kể cả với con số đẹp 15 giây, khoảng trống thực tế cộng thêm nhịp thử lại. <strong>Hai:</strong> pod đang chạy không bị đụng tới — kubelet vẫn quản lý chúng; đúng với nguyên tắc "control plane chết ≠ ứng dụng chết" (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a>). Muốn biết ai đang là leader trên cụm thật, hỏi chính Lease (lệnh ở mục 7).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">kube-apiserver</span><span class="lz-v">active-active: nhiều bản cùng phục vụ sau bộ cân bằng tải, không cần bầu</span></div>
  <div class="lz-layer"><span class="lz-k">kube-scheduler / kube-controller-manager</span><span class="lz-v">active-passive: nhiều bản, một leader giữ Lease trong kube-system</span></div>
  <div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">tự bầu leader bằng Raft; cần quorum đa số thành viên (bài 1.3); chi tiết thuật toán: khoá <a href="/courses/distributed-systems">distributed-systems</a> (sẽ học kỹ ở đó)</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tắt <code>--leader-elect</code> "cho đỡ lỗi" khi chạy nhiều bản.</strong> Cờ này mặc định bật; ai đó thấy log nhắc "attempting to acquire leader lease" rồi tắt đi thì cả hai bản cùng ra quyết định. Chỉ tắt khi bạn chắc chỉ có <em>một</em> bản (ví dụ thử nghiệm). Ngược lại, nếu cụm chạy nhiều control plane mà <em>không</em> thấy Lease nào có holder, scheduler không ai lập lịch — pod Pending không có sự kiện.</p></div>
<h3>6. cloud-controller-manager: phần của cụm biết về đám mây</h3>
<p>Có việc không thể làm nếu chỉ biết Kubernetes: "tạo một bộ cân bằng tải của nhà cung cấp mây khi có Service loại LoadBalancer", "node này thật ra là máy ảo nào, còn sống không", "thêm tuyến mạng vào VPC". Những việc này cần gọi API riêng của AWS/GCP/Azure. Kubernetes tách phần đó thành <strong>cloud-controller-manager</strong> (CCM), tài liệu <a href="https://kubernetes.io/docs/concepts/architecture/cloud-controller/" target="_blank" rel="noopener">Cloud Controller Manager</a> liệt kê ba controller chính trong đó: <em>node</em> (hỏi mây xem máy ảo còn tồn tại không, xoá Node khi máy ảo đã bị xoá), <em>route</em> (cấu hình tuyến mạng trên mây) và <em>service</em> (tạo/cập nhật/xoá bộ cân bằng tải của nhà cung cấp mây). Lý do tách: để lõi Kubernetes không phải chứa mã của mọi nhà cung cấp, và để nhà cung cấp tự phát hành theo nhịp riêng. Mô hình dùng bên ngoài ("external") được bật bằng cờ <code>--cloud-provider=external</code> ở <strong>kubelet</strong> và <strong>kube-controller-manager</strong>; còn cloud-controller-manager chạy riêng như một thành phần độc lập. kube-apiserver ở các bản mới không cần cờ này vì mã cloud provider nằm trong cây mã nguồn đã bị gỡ. Đây là chỗ thay đổi theo bản, nên hãy kiểm tài liệu đúng bản của bạn (ví dụ v1.37) trước khi tin.</p>
<p>Với khoá này: cụm kubeadm trên 3 máy ảo của bạn <strong>không có CCM</strong> (không có mây để hỏi), nên Service loại LoadBalancer sẽ kẹt <code>&lt;pending&gt;</code> trừ khi bạn cài thêm thứ như MetalLB (nói ở chương sau). Cụm managed (EKS/GKE/AKS) thì CCM do nhà cung cấp chạy và quản — bạn không thấy nó như pod ở máy mình. Ở cuongthai.com không có chuyện này: Cloudflare + nginx là "bộ cân bằng tải" do bạn tự cấu hình bằng tay.</p>
<h3>7. Soi trên cụm kubeadm: manifest, nhật ký, Lease</h3>
<p>Cả hai chạy dưới dạng <strong>static pod</strong> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a> sẽ giải thích kỹ): tệp YAML trong <code>/etc/kubernetes/manifests</code> trên máy control plane; kubelet đọc thư mục đó và tự chạy. Đây là <code>kube-scheduler.yaml</code> rút gọn của bài (tệp kubeadm thật dài hơn: có probe, annotation, securityContext…):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
  labels:
    component: kube-scheduler
    tier: control-plane
spec:
  hostNetwork: true
  priorityClassName: system-node-critical
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --authentication-kubeconfig=/etc/kubernetes/scheduler.conf
        - --authorization-kubeconfig=/etc/kubernetes/scheduler.conf
        - --bind-address=127.0.0.1
        - --kubeconfig=/etc/kubernetes/scheduler.conf
        - --leader-elect=true
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate</code></pre>
<p>Đọc ba chỗ: <code>--kubeconfig</code> trỏ tới <code>scheduler.conf</code> — "thẻ ra vào" riêng của scheduler tới apiserver; <code>--leader-elect=true</code>; và <code>hostPath</code> gắn tệp thẻ vào container. Cờ <code>--bind-address=127.0.0.1</code> nghĩa là cổng bảo mật (10259 cho scheduler, 10257 cho controller-manager — bảng cổng ở bài 1.1) chỉ nghe nội bộ máy. Còn kube-controller-manager? Đây là <code>kube-controller-manager.yaml</code> rút gọn của bài (phần container; tệp kubeadm thật còn có probe, volume chứng chỉ…):</p>
<pre><code class="language-yaml">    - name: kube-controller-manager
      image: registry.k8s.io/kube-controller-manager:v1.37.0
      command:
        - kube-controller-manager
        - --authentication-kubeconfig=/etc/kubernetes/controller-manager.conf
        - --authorization-kubeconfig=/etc/kubernetes/controller-manager.conf
        - --bind-address=127.0.0.1
        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --cluster-signing-cert-file=/etc/kubernetes/pki/ca.crt
        - --cluster-signing-key-file=/etc/kubernetes/pki/ca.key
        - --controllers=*,bootstrapsigner,tokencleaner
        - --kubeconfig=/etc/kubernetes/controller-manager.conf
        - --leader-elect=true
        - --root-ca-file=/etc/kubernetes/pki/ca.crt
        - --service-account-private-key-file=/etc/kubernetes/pki/sa.key
        - --use-service-account-credentials=true</code></pre>
<p>Đọc bốn chỗ: <code>--controllers=*,bootstrapsigner,tokencleaner</code> — mọi controller mặc định cộng hai controller cho việc join node; <code>--leader-elect=true</code> — chạy nhiều bản thì chỉ một bản làm việc (mục 5); <code>--cluster-signing-cert-file</code> và <code>--cluster-signing-key-file</code> — CA dùng để ký chứng chỉ khi duyệt CSR (vì vậy tệp <code>ca.key</code> nhạy cảm, xem mục 9); <code>--kubeconfig=/etc/kubernetes/controller-manager.conf</code> — "thẻ ra vào" riêng của controller-manager. Bản hỏng <code>kube-controller-manager-hong.yaml</code> đổi dòng đầu thành <code>--controllers=*,-nodelifecycle</code> (dấu <code>-</code> nghĩa là tắt controller đó). Chạy bộ kiểm tĩnh trên bốn tệp (hai đúng, hai cố tình hỏng — đây là mô phỏng đọc YAML, <strong>không</strong> chạy thành phần thật):</p>
<pre><code class="language-bash">node chay/cka-1-4-scheduler-controller/04-manifest.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra tĩnh các tệp YAML trong thư mục bài; không chạy kube-scheduler thật

== kube-scheduler.yaml: Pod/kube-scheduler (ns kube-system), ảnh registry.k8s.io/kube-scheduler:v1.37.0
  ✓ không thấy trường đáng ngờ (leader-elect=true, kubeconfig đúng tên, controllers mặc định)

== kube-scheduler-hong.yaml: Pod/kube-scheduler (ns kube-system), ảnh registry.k8s.io/kube-scheduler:v1.37.0
  ⚠ --leader-elect không phải true: chạy nhiều bản mà không bầu leader thì nhiều bản cùng ra quyết định một lúc — không an toàn
  ⚠ --kubeconfig=/etc/kubernetes/schedulr.conf: tên tệp nghi gõ sai (kubeadm sinh scheduler.conf) → nhật ký sẽ báo không đọc được tệp

== kube-controller-manager.yaml: Pod/kube-controller-manager (ns kube-system), ảnh registry.k8s.io/kube-controller-manager:v1.37.0
  ✓ không thấy trường đáng ngờ (leader-elect=true, kubeconfig đúng tên, controllers mặc định)

== kube-controller-manager-hong.yaml: Pod/kube-controller-manager (ns kube-system), ảnh registry.k8s.io/kube-controller-manager:v1.37.0
  ⚠ --controllers=*,-nodelifecycle: tắt vòng nodelifecycle → node chết không bao giờ bị đánh dấu, pod trên đó không bị dời</div>
<table><thead><tr><th>Triệu chứng</th><th>Thành phần nghi</th><th>Nhìn ở đâu</th></tr></thead><tbody>
<tr><td>Pod mới Pending, <code>describe</code> không có sự kiện nào</td><td>scheduler không chạy / không có leader</td><td>manifest, <code>crictl ps -a</code>, log, Lease <code>kube-scheduler</code></td></tr>
<tr><td>Đổi replicas mà không có pod nào đổi</td><td>controller-manager không chạy / không có leader</td><td>log <code>kube-controller-manager</code>, Lease cùng tên</td></tr>
<tr><td>Node chết nhưng vẫn Ready rất lâu</td><td>controller nodelifecycle bị tắt hoặc controller-manager chết</td><td>cờ <code>--controllers</code>, log</td></tr>
<tr><td>Static pod cứ khởi động lại</td><td>cờ sai, tệp kubeconfig/chứng chỉ không đọc được</td><td>log container, đường dẫn trong manifest</td></tr>
</tbody></table>
<p>Nhật ký đọc bằng <code>kubectl -n kube-system logs</code> khi apiserver còn sống, hoặc <code>crictl logs</code> trên máy control plane khi apiserver đã chết (bài 1.5, 10.3). Việc đọc log hệ thống nói chung đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3</a>.</p>
<h3>8. Chạy thử từng bước</h3>
<p><strong>Phần A — chạy thật trên máy bạn (Node 22+, không cần cụm).</strong> Chạy lần lượt các tệp trong thư mục bài (đã thấy ở trên): <code>01-scheduler.mjs</code>, <code>02-doi-soat.mjs</code>, <code>03-bau-leader.mjs</code>, <code>04-manifest.mjs</code>. Mỗi tệp in dòng đầu <code>MÔ PHỎNG (không phải Kubernetes thật)</code> — đừng nhầm với kubectl. Phần kubectl <em>client</em> (không cần cụm) sinh manifest thật; mọi dòng dưới đây là output thật của <code>05-kubectl.sh</code> trên máy soạn (kubectl client v1.34.1 — máy bạn có thể khác phiên bản):</p>
<pre><code class="language-bash">bash chay/cka-1-4-scheduler-controller/05-kubectl.sh</code></pre>
<div class="out"># kubectl client:
Client Version: v1.34.1
# Deployment sinh bằng kubectl — chú ý: KHÔNG có spec.nodeName ở bất kỳ đâu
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
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}
# đếm nodeName trong manifest sinh ra:
0
# Job: một loại việc khác, do job controller đối soát (chỉ in vài dòng chính)
kind: Job
  name: nang-cap
        image: busybox:1.36
        name: nang-cap</div>
<div class="callout warn"><p><strong>Cảnh báo lệch phiên bản:</strong> client v1.34 này lệch ba bản minor so với cụm v1.37 của manifest và ảnh trong bài. Quy tắc skew của kubectl là chỉ lệch tối đa ±1 minor so với kube-apiserver, nên bản này <em>không</em> dùng được với cụm đề thi/cụm thật. Output ở đây chỉ để minh hoạ việc sinh YAML; trên cụm thật hãy dùng kubectl đúng bản (kiểm bằng <code>kubectl version</code>).</p></div>
<p>Chú ý: manifest do kubectl sinh ra có <strong>0</strong> lần xuất hiện của <code>nodeName</code> — đúng như mục 2: chuyện chọn node là việc <em>sau</em> khi lưu.</p>
<p><strong>Phần B — lệnh trên cụm của bạn (ba máy ảo kubeadm ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; cụm kind cũng làm được phần lớn).</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get lease
kubectl -n kube-system get lease kube-scheduler -o jsonpath='{.spec.holderIdentity}{"&#92;n"}'
kubectl create deployment labflow-api --image=busybox:1.36 --replicas=3 -- sleep 3600
kubectl get pods -o wide
kubectl get pod &lt;tên-pod&gt; -o jsonpath='{.spec.nodeName}{"&#92;n"}'
kubectl describe pod &lt;tên-pod&gt;
kubectl delete pod &lt;tên-pod&gt;
kubectl get pods
kubectl scale deployment labflow-api --replicas=5
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh đầu liệt kê Lease trong kube-system, trong đó có dòng <code>kube-scheduler</code> và <code>kube-controller-manager</code> với cột HOLDER (tên node control plane và một chuỗi định danh); lệnh thứ hai in tên người giữ Lease kube-scheduler. Sau khi tạo Deployment, <code>get pods -o wide</code> cho 3 pod có cột NODE điền tên worker (control plane có taint nên thường không có pod của bạn); <code>describe pod</code> có dòng sự kiện <code>Scheduled</code> với nguồn <code>default-scheduler</code> nói pod đã được gán cho node nào; sau <code>delete pod</code>, danh sách pod vẫn đủ 3 (một pod tên mới); sau <code>scale</code>, có 5 pod. <strong>Đạt khi:</strong> tên node từ jsonpath trùng cột NODE, và số pod luôn quay lại đúng số replicas.</p></div>
<p><strong>Phần C — thí nghiệm "tắt người xếp phòng" (chỉ trên cụm lab, đừng làm trên cụm thật).</strong> Trên máy control plane của cụm kubeadm:</p>
<pre><code class="language-bash">sudo mv /etc/kubernetes/manifests/kube-scheduler.yaml /tmp/
kubectl run test --image=nginx:1.27
kubectl get pod test
kubectl describe pod test
sudo mv /tmp/kube-scheduler.yaml /etc/kubernetes/manifests/
kubectl get pod test -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> sau khi di chuyển tệp, kubelet dừng pod scheduler (có thể mất vài giây); pod <code>test</code> ở trạng thái Pending và phần Events của <code>describe</code> trống hoặc không có sự kiện lập lịch; sau khi trả tệp về, scheduler tự chạy lại, bầu lại leader và pod <code>test</code> chuyển sang Running. <strong>Đạt khi:</strong> bạn thấy pod Pending <em>không có</em> sự kiện FailedScheduling khi scheduler vắng, và nó chạy được ngay sau khi scheduler về.</p></div>
<h3>9. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<p><strong>Sự cố có tên: Reddit "Pi-Day", 14/03/2023.</strong> Reddit nâng cụm từ 1.23 lên 1.24 và gặp sự cố lớn; một nguyên nhân được đội kể lại là nhãn <code>node-role.kubernetes.io/master</code> không còn ở bản mới nên cấu hình mạng Calico dùng nhãn đó chọn nhầm. Bài học cho bài này: <strong>scheduler và các cấu hình mạng/taint chọn node bằng nhãn và taint</strong> — đổi tên nhãn lặng lẽ là đổi hành vi. Trước mỗi lần nâng cấp, tìm mọi chỗ trong manifest/cấu hình đang nhắc tên nhãn cũ. (Bài kể đầy đủ và các vụ khác: danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; nâng cấp có quy trình ở chương 3.)</p>
<p><strong>Controller không biết "tốt hay xấu", chỉ biết "đủ hay thiếu".</strong> Nó sẽ cố gắng tạo ra đủ 3 bản sao của một ảnh lỗi — và nhìn chúng khởi động rồi chết, mãi mãi. Liên hệ vụ thật của cuongthai.com (<strong>18/08/2026</strong>): ảnh backend dựng nhầm Dockerfile (nền Alpine nhưng engine Prisma bản glibc) → build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút. Trên Kubernetes, vòng đối soát <em>sẽ không cứu</em> bạn khỏi chuyện đó — nó chỉ đảm bảo "có 3 pod đang cố chạy". Thứ chặn được là <em>readiness probe</em> cộng cập nhật cuốn chiếu (khoá kubernetes), và chốt kiểm trước khi đẩy ảnh — đúng bài học "build xanh không có nghĩa là ảnh chạy được". Cơ chế <em>không</em> chặn được: lỗi nằm ở ảnh mà probe nông không phát hiện.</p>
<p><strong>"Hai người cùng quyết định"</strong> cũng đã xảy ra ở cuongthai.com: <strong>03/07/2026</strong> hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, feed trả lỗi 500 vì schema CSDL đi sau ảnh mới; <strong>06/07/2026</strong> lại đua khi tạo lại container backend. Cách sửa: bỏ deploy-khi-push, chỉ một script chạy tay theo trình tự cố định. Đó <em>chính là leader election làm bằng tay</em>: "chỉ một người được quyết định tại một thời điểm".</p>
<p><strong>Góc kẻ xấu.</strong> Ai có quyền ghi vào manifest static pod trên máy control plane (<code>/etc/kubernetes/manifests</code>) hoặc đọc <code>controller-manager.conf</code> / <code>/etc/kubernetes/pki/ca.key</code> (controller-manager cần khoá CA để ký CSR) thì gần như nắm cụm: ký chứng chỉ cho chính mình, đổi cờ để tắt controller. Phòng: chỉ vài người có SSH vào control plane, quyền tệp chặt, ghi log mọi lần truy cập, theo dõi thay đổi các manifest (bài 5.x về bảo mật control plane). Điều này cũng cho thấy vì sao <code>--bind-address=127.0.0.1</code> là mặc định hợp lý.</p>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên <strong>một</strong> VPS với Docker Compose. Hai việc của bài này vẫn có, chỉ ở dạng nhỏ: "scheduler" là <em>bạn</em> — bạn quyết định mọi container nằm ở máy duy nhất đó, không có gì để lọc hay chấm điểm; "controller" là chính sách <code>restart</code> của Docker (xem <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">docker 11.1</a>): container chết thì Docker dựng lại. Nó đối soát được "container còn sống không" nhưng không đối soát "đủ 3 bản", không dời container sang máy khác khi máy chết — vì không có máy khác. Chừng nào một VPS đủ tải và chấp nhận downtime ngắn khi máy hỏng, bạn <strong>chưa cần</strong> bộ lập lịch và controller-manager. Khi nào cần: có <em>nhiều máy</em>, muốn pod tự dời sang máy khoẻ, muốn thêm bớt bản sao bằng một lệnh, và có người đủ giờ vận hành control plane (hoặc trả tiền để nhà cung cấp lo).</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, khách hàng doanh nghiệp — thường gặp ở dự án outsourcing): cấu hình kubeadm và manifest control plane lưu trong Git; sửa cờ của scheduler/controller-manager đi qua change request, vì sửa manifest là khởi động lại thành phần đó. Sau thay đổi, kiểm Lease có holder và pod mới được lập lịch.</li>
<li><strong>Giám sát:</strong> cảnh báo khi pod Pending quá lâu <em>không</em> có sự kiện, khi Lease không đổi <code>renewTime</code>, khi hàng đợi chờ của controller tăng (các chỉ số này mỗi thành phần phát ra ở cổng bảo mật của nó; chi tiết ở khoá observability-monitoring).</li>
<li><strong>Runbook</strong> ngắn cho "pod Pending": đọc Events → nếu trống, kiểm scheduler (manifest, container, Lease) → nếu có FailedScheduling, đọc lý do (thiếu tài nguyên, taint, affinity).</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> scheduler, controller-manager và cloud-controller-manager chạy ở phía nhà cung cấp — bạn không sửa cờ của chúng. Vẫn là việc của đội bạn: đặt <em>request</em> đúng để scheduler đặt tốt, taint/affinity, quota, và đọc sự kiện khi pod Pending.</li>
<li><strong>Intern DevOps tuần đầu</strong> sẽ gặp bài này dưới dạng: ai đó báo "pod không lên", bạn phải biết nhìn <code>describe</code> và nói được "Pending do chưa lập lịch hay do thiếu tài nguyên".</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ 1 — gợi ý 8 phút.</strong> Trên cụm kubeadm: tạo pod <code>web</code> ảnh <code>nginx:1.27</code>. Pod cứ <code>Pending</code> và <code>describe</code> không có sự kiện nào. Tìm nguyên nhân và sửa cho pod chạy được. (Đã dựng sẵn lỗi: tệp manifest scheduler có <code>--kubeconfig</code> gõ sai tên — giống <code>kube-scheduler-hong.yaml</code> trong thư mục bài.)</p>
<pre><code class="language-bash">kubectl describe pod web
sudo crictl ps -a | grep scheduler
sudo crictl logs &lt;id-container-scheduler&gt;
sudo grep kubeconfig /etc/kubernetes/manifests/kube-scheduler.yaml
sudo ls /etc/kubernetes/*.conf
sudo vi /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl -n kube-system get pods
kubectl get pod web -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>describe</code> không có sự kiện lập lịch; <code>crictl ps -a</code> cho thấy container scheduler ở trạng thái thoát hoặc cứ khởi động lại; log báo không đọc được tệp kubeconfig sai tên; sau khi sửa đúng thành <code>scheduler.conf</code>, kubelet tự chạy lại scheduler, pod <code>kube-scheduler-…</code> về Running và pod <code>web</code> có node. <strong>Đạt khi:</strong> <code>get pod web -o wide</code> hiện Running kèm tên node.</p></div>
<p><strong>Tác vụ 2 — gợi ý 5 phút.</strong> Đặt một pod <code>busybox:1.36</code> chạy <code>sleep 3600</code> đúng lên node <code>w1</code> (trên kind là <code>labflow-worker</code>; lấy tên từ <code>kubectl get nodes</code>) mà <em>không</em> dùng nodeSelector. Gợi ý: <code>nodeName</code>. Sau đó nêu một lý do không nên làm cách này trong production (nó bỏ qua bộ lọc/chấm điểm của scheduler — taint <code>NoSchedule</code>, affinity — nên không ai kiểm xem node có hợp không; nếu node không đủ chỗ, kubelet vẫn có thể từ chối pod với <code>OutOfcpu</code>/<code>OutOfmemory</code>, và taint <code>NoExecute</code> vẫn đuổi nó đi). Câu "taint không chặn được" chỉ đúng với <code>NoSchedule</code>, vì đó là luật của scheduler.</p>
<pre><code class="language-bash">kubectl run pin --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 &gt; pin.yaml
sed -i '/^spec:/a&#92;  nodeName: w1' pin.yaml
kubectl apply -f pin.yaml
kubectl get pod pin -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> pod <code>pin</code> chạy trên <code>w1</code>; <code>describe</code> <em>không</em> có sự kiện <code>Scheduled</code> từ <code>default-scheduler</code> (vì không ai lập lịch cho nó). <strong>Đạt khi:</strong> cột NODE là w1 và bạn giải thích được vì sao không có sự kiện Scheduled. Lệnh <code>sed -i</code> viết cho Linux (GNU sed) trên máy ảo; chỉnh tay bằng editor cũng được.</p></div>
<p><strong>Tác vụ 3 — gợi ý 6 phút.</strong> Trên cụm kubeadm: (a) tìm ra bản kube-controller-manager nào đang là leader và xác nhận bằng nhật ký; (b) một đồng nghiệp đã sửa manifest controller-manager thành <code>--controllers=*,-nodelifecycle</code> (như <code>kube-controller-manager-hong.yaml</code>) nên node chết không bị đánh dấu — sửa lại.</p>
<pre><code class="language-bash">kubectl -n kube-system get lease kube-controller-manager -o jsonpath='{.spec.holderIdentity}'
sudo crictl ps -a | grep controller-manager
sudo crictl logs &lt;id-container-controller-manager&gt; 2&gt;&amp;1 | grep -i lease
sudo grep controllers /etc/kubernetes/manifests/kube-controller-manager.yaml
sudo vi /etc/kubernetes/manifests/kube-controller-manager.yaml
kubectl -n kube-system get pods -l component=kube-controller-manager</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh đầu in một chuỗi dạng <code>&lt;tên-máy-control-plane&gt;_&lt;mã-định-danh&gt;</code> — phần đầu là máy đang giữ ghế. Trên máy đó, <code>crictl logs</code> có dòng báo đã giành được lease <code>kube-system/kube-controller-manager</code> (tên dòng có thể khác theo bản); trên máy dự phòng, log chỉ có các dòng "đang thử giành lease". Sau khi xoá <code>-nodelifecycle</code> khỏi <code>--controllers</code> (hoặc sửa về <code>*,bootstrapsigner,tokencleaner</code>), kubelet tự chạy lại pod controller-manager. <strong>Đạt khi:</strong> bạn nêu được tên máy giữ lease, log của đúng máy đó xác nhận, và manifest không còn <code>-nodelifecycle</code>.</p></div>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Khi tôi tạo một pod, ai chọn node cho nó?"</strong> Mẫu: kube-scheduler. Nó thấy pod chưa có <code>nodeName</code>, lọc node không đủ chỗ hay bị taint, chấm điểm các node còn lại, rồi ghi <code>nodeName</code> qua apiserver; kubelet của node đó mới chạy container. <em>Đào sâu:</em> "Scheduler chết thì pod đang chạy sao?" — vẫn chạy; chỉ pod mới Pending. <em>Lỗi hay gặp:</em> nói "scheduler khởi động container".</p>
<p><strong>(Intern/fresher) "Xoá tay một pod của Deployment thì chuyện gì xảy ra?"</strong> Mẫu: ReplicaSet controller (trong controller-manager) thấy số pod thực tế nhỏ hơn replicas nên tạo pod mới; scheduler đặt nó. <em>Đào sâu:</em> "Vì sao nó không cần biết bạn vừa xoá?" — vì chỉ so mong muốn với thực tế. <em>Lỗi hay gặp:</em> tưởng Kubernetes "nhớ" lệnh xoá.</p>
<p><strong>(1–2 năm) "Chạy 3 control plane thì có 3 scheduler hoạt động cùng lúc không?"</strong> Mẫu: Không; bật leader election, bản nào giữ Lease <code>kube-scheduler</code> trong <code>kube-system</code> mới lập lịch, bản khác chờ. Leader chết thì sau khi Lease hết hạn bản khác giành. <em>Đào sâu:</em> "Khác gì apiserver?" — apiserver active-active vì không ra quyết định. "Làm sao biết ai là leader?" — đọc <code>holderIdentity</code> của Lease. <em>Lỗi hay gặp:</em> nhầm với bầu leader Raft của etcd.</p>
<p><strong>(3+ năm) "Node chết, bao lâu sau pod chạy lại ở node khác, và tuỳ chỉnh thế nào?"</strong> Mẫu: kubelet ngừng gửi tín hiệu Lease → nodelifecycle controller gắn taint NoExecute → pod có toleration mặc định 300 giây → hết thời gian thì bị đuổi → ReplicaSet tạo pod mới → scheduler đặt. Tổng cộng tính bằng phút. Chỉnh bằng <code>tolerationSeconds</code> trong pod hoặc cờ của controller, đánh đổi với báo động giả khi mạng chớp. <em>Đào sâu:</em> "Với StatefulSet có an toàn không?" (nguy cơ hai bản cùng ghi — bàn ở khoá kubernetes). <em>Lỗi hay gặp:</em> nói "ngay lập tức".</p>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet, CRI và static pod</a>: người thực sự chạy container sau khi scheduler ghi nodeName.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>: lọc/chấm điểm sâu, taint, preemption.</li>
<li><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — control plane hỏng</a>: cây gỡ lỗi khi scheduler/controller-manager không chạy.</li>
<li>Khoá <a href="/courses/distributed-systems">distributed-systems</a> (sẽ học kỹ ở đó): lease, bầu leader và khoá phân tán nguy hiểm thế nào.</li>
<li>Khoá <a href="/courses/observability-monitoring">observability-monitoring</a>: chỉ số và cảnh báo cho control plane.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-1-4-scheduler-controller/01-scheduler.mjs</code>. Sửa trong <code>pods.yaml</code> pod <code>big-job</code>: đổi <code>cpu: "8"</code> thành <code>cpu: "1"</code>. Chạy lại: nó được đặt ở đâu và vì sao?</li>
<li>Trong <code>pods.yaml</code> thêm vào <code>api-1</code> một <code>nodeSelector</code> <code>disk: hdd</code>. Chạy lại: <code>api-1</code> đi đâu?</li>
<li>Sửa <code>replicas: 3</code> thành <code>replicas: 4</code> trong <code>deployment.yaml</code>, chạy <code>02-doi-soat.mjs</code>: dòng nào đổi?</li>
<li>Chạy <code>04-manifest.mjs</code>; mở <code>kube-scheduler-hong.yaml</code> và tự chỉ ra hai chỗ sai trước khi đọc cảnh báo.</li>
<li>(Có cụm) Chạy Phần B và Phần C của mục 8; ghi lại tên holder của Lease.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in một dòng Binding (không còn Pending cho big-job); bước 2 in <code>spec.nodeName=w2</code> cho api-1; bước 3 dòng "Đọc Deployment…" ghi <code>replicas=4</code> và <code>t=1</code> tạo 4 pod.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kube-scheduler (bộ lập lịch)</span><span class="v">chọn node cho pod chưa có nodeName rồi ghi nodeName</span></div>
  <div class="kv"><span class="k">Filter / Score (lọc / chấm điểm)</span><span class="v">hai chặng của lập lịch: loại node không hợp, rồi xếp hạng node còn lại</span></div>
  <div class="kv"><span class="k">Binding (gán)</span><span class="v">đối tượng API ghi pod X thuộc node Y; kết quả là trường spec.nodeName</span></div>
  <div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">vòng lặp so trạng thái mong muốn với thực tế và sửa lệch</span></div>
  <div class="kv"><span class="k">kube-controller-manager</span><span class="v">một tiến trình gói nhiều controller của Kubernetes</span></div>
  <div class="kv"><span class="k">Leader election (bầu leader)</span><span class="v">nhiều bản chạy nhưng chỉ một bản giữ quyền quyết định</span></div>
  <div class="kv"><span class="k">Lease (hợp đồng thuê có hạn)</span><span class="v">đối tượng chứa tên người giữ và thời điểm gia hạn; dùng để bầu leader và báo node còn sống</span></div>
  <div class="kv"><span class="k">cloud-controller-manager</span><span class="v">phần của control plane nói chuyện với API của nhà cung cấp đám mây</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Scheduler không chạy container: nó lọc, chấm điểm rồi chỉ ghi <code>nodeName</code>; kubelet làm phần còn lại.</li>
<li>Pod Pending có sự kiện <code>FailedScheduling</code> = không có node hợp; Pending không có sự kiện = chưa ai lập lịch.</li>
<li>Controller là vòng lặp "mong muốn vs thực tế"; không nhớ lịch sử nên chịu được lỗi và khởi động lại.</li>
<li>Node chết → pod được dời sau khoảng phút (mặc định 300 giây), không phải ngay lập tức.</li>
<li>Scheduler và controller-manager chạy nhiều bản theo kiểu active-passive, bầu leader bằng Lease trong kube-system.</li>
<li>cloud-controller-manager lo node, route, load balancer của đám mây; cụm kubeadm tự dựng không có nó.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">kube-scheduler</span><span class="lc-sub">Trang chính thức: lọc, chấm điểm, binding — nền của mục 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Scheduling Framework</span><span class="lc-sub">Các điểm mở rộng của scheduler (Filter, Score, Bind…).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/controller/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Controllers</span><span class="lc-sub">Mô hình bộ điều nhiệt và vòng điều hoà — nền của mục 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/leases/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Leases</span><span class="lc-sub">Lease cho node heartbeat và bầu leader — nền của mục 4–5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/cloud-controller/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloud Controller Manager</span><span class="lc-sub">Các controller node/route/service của đám mây — nền của mục 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-controller-manager/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">kube-controller-manager (reference)</span><span class="lc-sub">Danh sách cờ, gồm --controllers và --leader-elect.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Taint theo node lifecycle và tolerationSeconds mặc định.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes có thật do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã giới thiệu scheduler và controller-manager ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "1.5 — kubelet, the container runtime (CRI) and static pods|||1.5 — kubelet, container runtime (CRI) và static pod",
      slug: "cka-1-5-kubelet-cri",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở tầng node của cụm: kubelet là dịch vụ systemd (không phải Pod), nói chuyện với containerd qua CRI (dockershim đã bị gỡ, crictl thay docker), và static pod — cách control plane tự chạy chính nó từ tệp YAML — kèm mô phỏng chạy thật, demo openssl và lệnh cho cụm kind của bạn.",
      // tiêu đề Gemini đề xuất (chưa dùng): 1.5 — kubelet, container runtime (CRI) and static pods|||1.5 — kubelet, container runtime (CRI) và static pod
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · kubelet, CRI and static pods</span>
<h2>The kubelet is a systemd service that runs everything else — control plane included — through containerd and one folder of YAML files</h2>
<p class="lead">The last four lessons opened the apiserver, etcd, the scheduler and the controller-manager. This one opens the bottom layer, on the node itself: the <strong>kubelet</strong> (the floor manager), the <strong>container runtime</strong> (the thing that actually runs containers, spoken to through the CRI interface) and <strong>static pods</strong> (a way for the control plane to start itself without a control plane). After it you can answer: why the kubelet is not a Pod, why a node has <code>crictl</code> instead of <code>docker</code>, who runs the apiserver when no apiserver exists yet, and how to fix or stop a control-plane component with one YAML file.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-5-kubelet-cri/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-5-kubelet-cri/</code>. The program text is in Vietnamese.</p></div>
<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — systemd units</a>: a systemd service has a unit file and a state you read with <code>systemctl status</code>, and its log is read with <code>journalctl -u &lt;name&gt;</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>). And in <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker 1.5 — Who really runs the container</a>: <code>docker</code> is only a thin layer; underneath are containerd, then runc, and the kernel's cgroups and namespaces (<a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>). This lesson plugs both ideas into Kubernetes: the kubelet is a systemd unit, containerd is a systemd unit, and the kubelet calls containerd.</p></div>
<p>In this course's building picture: the apiserver is the front desk, etcd is the ledger, the scheduler assigns rooms, the controller-manager are the supervisors on patrol. <strong>The kubelet is the floor manager</strong> — each floor (node) has exactly one. The room-assigner only writes "guest A goes to room 302" on a slip (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>); the manager of floor 3 reads the slip, opens the door, cleans the room, switches on the power — and reports back to the front desk. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a> already drew the map of the three "kinds of housing" (static pod, regular Pod, systemd service) and simulated the kubelet scanning the manifest folder; this lesson does <em>not</em> repeat that map. It goes inside: which files make up a kubelet, what it says to the runtime, and the rules of static pods.</p>
<h3>2. The kubelet is a systemd service — and that is why it can NOT be a Pod</h3>
<p>The chicken-and-egg question: Pods are run by the kubelet; if the kubelet were a Pod too, <strong>who would run the kubelet</strong>? Nobody. So the kubelet is an ordinary Linux program (the file <code>/usr/bin/kubelet</code>, installed from the <code>kubelet</code> apt/yum package) running under systemd, just like nginx or PostgreSQL on your VPS. Containerd is the same. These two services are the "foundation" outside Kubernetes; everything else on the node — the apiserver included — stands on them.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Application Pods</span><span class="lz-v">labflow-api, CoreDNS, kube-proxy… — regular Pods created through the apiserver</span></div>
  <div class="lz-layer"><span class="lz-k">Control-plane Pods (static pods)</span><span class="lz-v">etcd, kube-apiserver, kube-scheduler, kube-controller-manager — YAML files in /etc/kubernetes/manifests</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet (systemd unit)</span><span class="lz-v">reads the list of Pods to run from 3 sources, commands the runtime, reports to the apiserver</span></div>
  <div class="lz-layer"><span class="lz-k">containerd (systemd unit)</span><span class="lz-v">the container runtime: pulls images, creates sandboxes and containers, calls runc</span></div>
  <div class="lz-layer"><span class="lz-k">runc + the Linux kernel</span><span class="lz-v">namespaces, cgroups, network, filesystem — what really isolates a process</span></div>
  <div class="lz-layer"><span class="lz-k">systemd + the operating system</span><span class="lz-v">starts the kubelet and containerd at every boot; restarts them when they die</span></div>
</div>
<p>One practical consequence worth remembering as a sentence: <strong>when the kubelet dies, running containers do not die with it</strong> (containers are children of the runtime, not of the kubelet), but the node loses its manager: no new Pods, no repair of failed Pods, no reports — so after a while the apiserver marks the node <code>NotReady</code> (see lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a> for the minutes involved). And the commands to operate it are the systemd commands you already know:</p>
<pre><code class="language-bash">systemctl status kubelet          # running? last error?
systemctl restart kubelet         # restart the service
journalctl -u kubelet -n 50 --no-pager   # last 50 log lines
journalctl -u kubelet -f          # follow the log live
systemctl status containerd       # the runtime is a service too</code></pre>
<p>With a kubeadm install, before you run <code>kubeadm init</code> or <code>kubeadm join</code>, the kubelet <em>restarts every few seconds</em> because it has no configuration yet — the kubeadm install page says exactly this ("the kubelet is waiting in a crash loop until kubeadm tells it what to do"). Do not panic at <code>activating (auto-restart)</code> before the init step: it is normal, not a bug.</p>
<div class="callout ok"><p><strong>Compared with cuongthai.com:</strong> on the VPS you have <code>docker.service</code> under systemd and containers with <code>restart: unless-stopped</code>; after the VPS reboots, systemd starts Docker and Docker restarts the containers (<a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1</a>). On a Kubernetes node: systemd starts containerd and the kubelet, and the kubelet re-reads the Pod list and restarts everything. The same pattern — "the OS starts a supervisor, the supervisor starts the rest" — except the kubelet supervises a <em>desired list taken from the cluster</em>, not a single compose file.</p></div>
<h3>3. The kubelet does exactly three jobs — and Pods come from three sources</h3>
<p>Open the kubelet and you only see three jobs repeated forever:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Register the node and say "I am alive"</span><span class="lz-d">At startup the kubelet creates the Node object on the apiserver (declaring CPU, RAM, OS) and then updates its status regularly, plus a tiny Lease object in the kube-node-lease namespace as a "heartbeat" (see lesson 1.4).</span></div>
  <div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Bring the node to the right list of Pods</span><span class="lz-d">It receives the list of Pods that should run on its node, compares it with reality through the runtime, and creates/removes containers to match — the same "desired vs actual" thinking as every controller.</span></div>
  <div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">Report, check health, clean up</span><span class="lz-d">It runs probes (liveness/readiness), reports Pod status to the apiserver, evicts Pods when the node runs out of memory/disk, and deletes spare images and containers.</span></div>
  <div class="lz-step"><span class="lz-k">Side door</span><span class="lz-t">Port 10250 for the apiserver to call back</span><span class="lz-d">kubectl logs/exec/port-forward go through here (seen in lesson 1.1); the local health port 10248 is only for the machine itself.</span></div>
</div>
<p>Job 2 is the important one, and here is the neat part: the kubelet's Pod list <strong>does not come only from the apiserver</strong>. According to the documentation the kubelet receives Pods from three sources:</p>
<table><thead><tr><th>Source</th><th>How a Pod gets in</th><th>When it is used</th></tr></thead><tbody>
<tr><td>apiserver (watch)</td><td>A Pod whose <code>spec.nodeName</code> equals the node name (written by the scheduler, or by a DaemonSet…)</td><td>Almost every application Pod — the road you know from <code>kubectl apply</code></td></tr>
<tr><td>A file on disk (static pod)</td><td>A YAML file in the kubelet's <code>staticPodPath</code> folder</td><td>Components that must run <em>before</em> an apiserver exists — the kubeadm control plane</td></tr>
<tr><td>An HTTP address</td><td>The kubelet downloads a URL holding a manifest (the <code>staticPodURL</code> setting)</td><td>Rare; just know it exists — this course does not use it</td></tr>
</tbody></table>
<p>From those three sources the kubelet merges <em>one</em> list and reconciles it against the runtime. This explains the whole lesson: a static pod is not a "special Pod" — it is simply a Pod that arrives from the second source.</p>
<h3>4. The files that make up a kubelet (kubeadm)</h3>
<p>When upgrading, debugging, or asking "why is this kubelet different from that one", you need to know where the configuration lives. On a kubeadm-built node, per the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">kubelet integration</a> and <a href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">KubeletConfiguration</a> pages:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">systemd unit + drop-in <code>10-kubeadm.conf</code></div><div class="lz-nsub">The <code>kubelet.service</code> file just says "run /usr/bin/kubelet"; kubeadm's drop-in adds flags and loads two environment files. See the real one on your machine with <code>systemctl cat kubelet</code> (the deb/rpm package path is usually <code>/usr/lib/systemd/system/kubelet.service.d/</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>/var/lib/kubelet/config.yaml</code></div><div class="lz-nsub">The KubeletConfiguration file (<code>kubelet.config.k8s.io/v1beta1</code>): <code>staticPodPath</code>, <code>cgroupDriver</code>, <code>clusterDNS</code>, authentication/authorization of port 10250, eviction thresholds… generated by kubeadm at init/join.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>/var/lib/kubelet/kubeadm-flags.env</code></div><div class="lz-nsub">Command-line flags kubeadm generates at run time (for example the runtime socket, <code>--node-ip</code>). Do not hand-edit: the next <code>kubeadm upgrade</code>/<code>join</code> may overwrite it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/default/kubelet</code> (or <code>/etc/sysconfig/kubelet</code>)</div><div class="lz-nsub">The "last resort" place for your own extra flags (<code>KUBELET_EXTRA_ARGS</code>); the file usually does not exist until you create it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/kubernetes/kubelet.conf</code></div><div class="lz-nsub">The kubelet's kubeconfig: the apiserver address and the client certificate of <em>this node</em>, pointing to <code>/var/lib/kubelet/pki/</code> (where the kubelet rotates its certificate itself).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/kubernetes/manifests/</code></div><div class="lz-nsub">The static pod folder (kubeadm's default <code>staticPodPath</code>) — the kubelet watches this folder.</div></div></div>
</div>
<p>What to understand: the kubelet takes configuration in <em>two styles</em> — command-line flags (old; many are marked deprecated) and a config file (new; preferred). When one setting appears in both, <strong>do not guess which wins</strong>: read the <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/" target="_blank" rel="noopener">kubelet reference</a> of your exact version. The program below does exactly what systemd does — load <code>Environment=</code> and <code>EnvironmentFile=</code>, substitute into <code>ExecStart=</code> — and then checks two config files (one good, one deliberately broken). This is a <strong>simulation</strong>: the files are samples rewritten from the documentation, not files kubeadm generated on your machine; it has no systemd, no kubelet, and does not know the precedence between flags and file.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc các tệp mẫu trong chay/cka-1-5-kubelet-cri/, không có systemd, không có kubelet
EnvironmentFile /var/lib/kubelet/kubeadm-flags.env: nạp 1 biến
EnvironmentFile /etc/default/kubelet: không có tệp (dấu "-" ⇒ systemd bỏ qua, không lỗi)

Dòng lệnh systemd chạy (mỗi cờ một dòng):
  /usr/bin/kubelet
  --bootstrap-kubeconfig=/etc/kubernetes/bootstrap-kubelet.conf
  --kubeconfig=/etc/kubernetes/kubelet.conf
  --config=/var/lib/kubelet/config.yaml
  --container-runtime-endpoint=unix:///var/run/containerd/containerd.sock
  --node-ip=192.168.64.11

== kubelet-config.yaml: kubelet.config.k8s.io/v1beta1 / KubeletConfiguration
  staticPodPath=/etc/kubernetes/manifests  cgroupDriver=systemd  failSwapOn=true  rotateCertificates=true
  authentication.anonymous=false  authorization.mode=Webhook
  ✓ không thấy thiết lập đáng ngờ

== kubelet-config-hong.yaml: kubelet.config.k8s.io/v1beta1 / KubeletConfiguration
  staticPodPath=/etc/kubernetes/manifest  cgroupDriver=cgroupfs  failSwapOn=false  rotateCertificates=false
  authentication.anonymous=true  authorization.mode=AlwaysAllow
  ⚠ staticPodPath=/etc/kubernetes/manifest: kubeadm đặt control plane ở /etc/kubernetes/manifests — kubelet sẽ không thấy manifest nào ở đó, control plane không khởi động
  ⚠ authentication.anonymous.enabled=true: ai cũng gọi được API của kubelet (cổng 10250) mà không cần danh tính
  ⚠ authorization.mode=AlwaysAllow: kubelet không hỏi apiserver "người này có quyền không?" — ai vào được thì làm được mọi thứ
  ⚠ cgroupDriver=cgroupfs lệch với containerd (SystemdCgroup=true): hai bên phải dùng CÙNG một cgroup driver
  ⚠ failSwapOn=false: kubelet vẫn khởi động khi swap bật — mặc định nó từ chối, và tài liệu khuyên tắt swap (bài 2.1)
  ⚠ rotateCertificates=false: chứng chỉ client của kubelet không tự gia hạn</div>
<p>Reading the output: the kubelet's final command line is the <em>sum of four pieces</em> — the kubeconfig, the config file, the kubeadm-generated flags, and the extra flags (empty here). In the broken file the first warning is the hardest kind to see: <code>staticPodPath</code> typed without the final <code>s</code> makes the kubelet look in the wrong folder — the control plane has no manifests to run, and the kubelet does <em>not</em> shout. The <code>cgroupDriver</code> mismatch with containerd is something lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> handles when preparing nodes.</p>
<p><strong>What is a cgroup driver, and why must both sides match?</strong> Cgroups are the Linux kernel mechanism that limits and measures CPU/RAM per group of processes (every Pod/container lives in a cgroup). There are two ways to "own" the cgroup tree: <code>systemd</code> — systemd is the single manager of the tree and the kubelet and runtime ask it to create/remove groups — or <code>cgroupfs</code> — the kubelet/runtime write directly into the cgroup filesystem. If the kubelet uses one style and containerd the other, two managers rule one tree by two sets of rules: resource accounting drifts, Pods restart unexpectedly or the node becomes unstable under load. For containerd the <code>systemd</code> style is switched on by one line:</p>
<pre><code class="language-text"># /etc/containerd/config.toml
      SystemdCgroup = true</code></pre>
<p>and <code>cgroupDriver: systemd</code> in the kubelet's <code>config.yaml</code> must match that line (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> covers the full setup).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the kubelet config "in place" on one node and forgetting.</strong> Hand-editing <code>/var/lib/kubelet/config.yaml</code> is the fastest way to get a node that differs from the rest of the cluster: the next <code>kubeadm upgrade node</code> may overwrite it (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>), or the next on-call person does not know that node is "special". To change it for real: put it in the kubeadm config file kept in Git (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), apply it to every node, and record it in a change request.</p></div>
<h3>5. CRI: the kubelet does not know Docker or containerd — only one interface</h3>
<p><strong>CRI</strong> (Container Runtime Interface) is a "contract": a set of gRPC calls the kubelet sends over a Unix socket (a special file two processes on the same machine use to talk). Any runtime that implements the contract works with the kubelet; the kubelet does not care what is inside. Think of it this way: the floor manager has only one "clean this room" slip — any cleaning company that accepts that slip will do.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubelet</span><span class="lz-d">Decides "this Pod must run" and sends a CRI call over the Unix socket.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">CRI (gRPC)</span><span class="lz-d">Two services: RuntimeService (sandboxes and containers) and ImageService (images).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">containerd (or CRI-O)</span><span class="lz-d">The high-level runtime: pulls images, manages sandboxes, calls CNI to attach the network to the Pod.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">runc</span><span class="lz-d">The low-level runtime: creates the process with namespaces and cgroups (Docker 1.5, Linux 14.1).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The container process</span><span class="lz-d">Runs inside the Pod's cgroup; the kubelet watches it through the runtime.</span></div>
</div>
<p><strong>A short history you need to read old docs:</strong> originally the kubelet talked straight to Docker through code that lived <em>inside the kubelet itself</em> called <strong>dockershim</strong> (a "translator" from Kubernetes requests to the Docker API). Over time the community split out CRI so every runtime plugs in the same way; dockershim was announced as deprecated from Kubernetes 1.20 and <strong>removed in Kubernetes 1.24</strong> (matching the course's verified facts). Since then nodes run containerd or CRI-O; anyone who still wants Docker Engine must install the extra <code>cri-dockerd</code> adapter (maintained by Mirantis). Two common misunderstandings: (1) <strong>images you <code>docker build</code> on your home machine still run fine</strong> — they follow the OCI standard and containerd reads them; (2) what was removed is only the <em>pipe from the kubelet to Docker</em>, not the ability to run containers.</p>
<p>Default sockets per the <a href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">container runtimes</a> page:</p>
<table><thead><tr><th>Runtime</th><th>Default Unix socket</th><th>Note</th></tr></thead><tbody>
<tr><td>containerd</td><td><code>unix:///var/run/containerd/containerd.sock</code></td><td>This course's default choice; also what sits under Docker Engine</td></tr>
<tr><td>CRI-O</td><td><code>unix:///var/run/crio/crio.sock</code></td><td>A runtime written just for Kubernetes (common in the OpenShift family)</td></tr>
<tr><td>Docker Engine + cri-dockerd</td><td><code>unix:///var/run/cri-dockerd.sock</code></td><td>Only if you deliberately keep Docker; no longer "natural" as before 1.24</td></tr>
</tbody></table>
<p>The socket is declared to the kubelet in one of two places: the <code>--container-runtime-endpoint</code> flag (kubeadm usually writes it into <code>kubeadm-flags.env</code>) or the <code>containerRuntimeEndpoint</code> field of the config file — depending on version, so when debugging <code>grep</code> both. The simulation below shows the <strong>chain of CRI calls</strong> the kubelet sends to run <em>one</em> Pod (it reads <code>pod-labflow.yaml</code>: one init container, two main containers). It keeps the order from the init-container documentation and the RPC names of the CRI; it skips real gRPC, image pulls over the network, CNI, probes and every error.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/02-cri-trinh-tu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kubelet nói chuyện với runtime qua CRI; đọc pod-labflow.yaml bằng js-yaml
đọc: Pod/labflow-api (ns labflow-dev), restartPolicy=Always
 1. RuntimeService.RunPodSandbox       tạo "sandbox" của Pod labflow-api (container pause giữ namespace mạng/IPC)
 2. ImageService.PullImage             init wait-db: kéo busybox:1.36 nếu node chưa có
 3. RuntimeService.CreateContainer     init wait-db: tạo container trong sandbox
 4. RuntimeService.StartContainer      init wait-db: chạy
 5. RuntimeService.ContainerStatus     đợi init wait-db thoát với mã 0 rồi mới sang bước sau
 6. ImageService.PullImage             app api: kéo ghcr.io/labflow/api:1.4.2 nếu node chưa có
 7. RuntimeService.CreateContainer     app api: tạo container trong sandbox
 8. RuntimeService.StartContainer      app api: chạy
 9. ImageService.PullImage             app log-shipper: kéo busybox:1.36 nếu node chưa có
10. RuntimeService.CreateContainer     app log-shipper: tạo container trong sandbox
11. RuntimeService.StartContainer      app log-shipper: chạy

Sau khi xong, theo quy tắc trên, trên node sẽ có: 1 sandbox + 2 container app (+ 1 container init đã thoát)
  → crictl pods đếm SANDBOX = 1 ; crictl ps đếm CONTAINER đang chạy = 2 ; crictl ps -a thêm 1 container init đã thoát

Container "api" thoát lỗi liên tục, restartPolicy=Always — kubelet đợi lâu dần giữa các lần khởi động lại (trần 5 phút):
lần 1: đợi 10s (tính từ lúc container chết; cộng dồn 10s)
lần 2: đợi 20s (tính từ lúc container chết; cộng dồn 30s)
lần 3: đợi 40s (tính từ lúc container chết; cộng dồn 70s)
lần 4: đợi 80s (tính từ lúc container chết; cộng dồn 150s)
lần 5: đợi 160s (tính từ lúc container chết; cộng dồn 310s)
lần 6: đợi 300s (tính từ lúc container chết; cộng dồn 610s)
lần 7: đợi 300s (tính từ lúc container chết; cộng dồn 910s)
lần 8: đợi 300s (tính từ lúc container chết; cộng dồn 1210s)
Ghi chú: chỉ container được tạo lại trong CÙNG sandbox; Pod không đổi IP. Bỏ qua: thời gian chạy của container, cơ chế reset sau 10 phút chạy ổn.</div>
<p>Three things to read from the output. <strong>One:</strong> the first job is not running your container but <code>RunPodSandbox</code> — creating the "sandbox", a tiny <code>pause</code> container that holds the network/IPC namespaces shared by the whole Pod; that is why containers in one Pod reach each other over <code>localhost</code>. <strong>Two:</strong> init containers run one after another, and only then do the main containers start. <strong>Three:</strong> when a main container dies, the kubelet re-creates the <em>container</em> inside the same sandbox (the Pod keeps its IP) and waits longer each time — 10, 20, 40 seconds… capped at 5 minutes — that is the <code>CrashLoopBackOff</code> you met in the kubernetes course, seen from the kubelet's side. Run <code>crictl</code> in the next section and you will see exactly this "1 sandbox + n containers" on the node.</p>
<div class="callout warn"><p><strong>Until CNI is installed, the node is not Ready:</strong> it is the runtime (not the kubelet) that calls the CNI plugin when creating a sandbox. A freshly <code>init</code>-ed kubeadm cluster with no CNI shows the node as <code>NotReady</code> and the runtime reports the network as not ready (CNI config usually lives in <code>/etc/cni/net.d</code>, binaries in <code>/opt/cni/bin</code>). That is the job of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> — but now you know <em>why</em> the symptom is on the node and not on a Pod.</p></div>
<h3>6. crictl: the docker command of a Kubernetes node</h3>
<p>A node has no <code>docker</code> (or it has one but shows nothing — Docker and containerd use separate "namespaces"; the kubelet's containers live in containerd's <code>k8s.io</code> namespace). The right tool is <strong><code>crictl</code></strong> (from the cri-tools project; installed separately, kind and many node images ship it): it speaks CRI straight to the runtime, so it sees exactly what the kubelet sees. Official guide: <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">Debugging Kubernetes nodes with crictl</a>. The socket is configured once in <code>/etc/crictl.yaml</code> (sample <code>crictl.yaml</code> in the lesson folder):</p>
<pre><code class="language-yaml">runtime-endpoint: unix:///run/containerd/containerd.sock
image-endpoint: unix:///run/containerd/containerd.sock
timeout: 10
debug: false</code></pre>
<table><thead><tr><th>Task</th><th>Docker (home machine / VPS)</th><th>crictl (Kubernetes node)</th></tr></thead><tbody>
<tr><td>List running containers</td><td><code>docker ps</code></td><td><code>crictl ps</code> (add <code>-a</code> to include exited containers)</td></tr>
<tr><td>List <em>Pods</em> (sandboxes)</td><td>(no such concept)</td><td><code>crictl pods</code></td></tr>
<tr><td>See images on the node</td><td><code>docker images</code></td><td><code>crictl images</code></td></tr>
<tr><td>Read a log</td><td><code>docker logs &lt;id&gt;</code></td><td><code>crictl logs &lt;id&gt;</code> (<code>--tail=20</code>, <code>-f</code>)</td></tr>
<tr><td>Get inside a container</td><td><code>docker exec -it &lt;id&gt; sh</code></td><td><code>crictl exec -it &lt;id&gt; sh</code></td></tr>
<tr><td>See details</td><td><code>docker inspect</code></td><td><code>crictl inspect &lt;id&gt;</code> (container), <code>crictl inspectp</code> (Pod)</td></tr>
<tr><td>Stop / remove</td><td><code>docker stop / rm</code></td><td><code>crictl stop / rm</code> — but the kubelet will <em>re-create</em> it if the Pod is still wanted</td></tr>
<tr><td>Runtime health</td><td><code>docker info</code></td><td><code>crictl info</code> (has RuntimeReady and NetworkReady conditions)</td></tr>
<tr><td>Build images, compose</td><td><code>docker build</code>, <code>docker compose</code></td><td><strong>none</strong> — build on the home machine/CI; nodes only pull and run</td></tr>
</tbody></table>
<p>Two everyday tips. <strong>Filter by name:</strong> <code>crictl ps --name kube-apiserver</code>. <strong>When kubectl is dead:</strong> if the apiserver is down, <code>kubectl logs</code> is useless (the apiserver is the relay); then <code>crictl ps -a</code> followed by <code>crictl logs &lt;id&gt;</code> on the control-plane node is the only way to read a log — even of a container that just died. And remember that <code>crictl stop</code> on a static pod's container is the classic "restart": the kubelet sees the container vanish and rebuilds it at once.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>crictl</code> with no socket configured, or without sudo.</strong> With no <code>/etc/crictl.yaml</code> crictl has to probe for a socket and may print a connection error or a warning; as a non-root user it cannot open the socket file (<code>permission denied</code>). Both look like "the runtime is broken" but are really missing configuration or permission — type <code>sudo crictl --runtime-endpoint unix:///run/containerd/containerd.sock ps</code> to prove it before concluding anything.</p></div>
<div class="callout ok"><p><strong>Same person, two more tools:</strong> <code>ctr -n k8s.io containers ls</code> (containerd's native tool) and <code>nerdctl</code> (a docker-like CLI for containerd) can also see the runtime, but for node debugging <code>crictl</code> is the usual choice because it understands the Pod concept and is the tool the Kubernetes docs use. It is a basic administrator skill and common in practice and troubleshooting; the v1.37 curriculum does not list it separately, so do not treat it as guaranteed to appear in the exam.</p></div>
<h3>7. Static pods: how the control plane runs itself</h3>
<p>Now we have enough pieces for the big puzzle: <strong>who runs kube-apiserver when there is no kube-apiserver?</strong> Answer: <em>the kubelet, from a file</em>. A kubeadm cluster does not create a Deployment for the apiserver (a Deployment needs an apiserver to exist!). Instead <code>kubeadm init</code> <strong>writes four YAML files</strong> — <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code> — into <code>/etc/kubernetes/manifests/</code>, and the kubelet (already running under systemd) runs whatever file it sees. That is a <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">static pod</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The machine boots, systemd starts services</span><span class="lz-d">systemd starts containerd and the kubelet (both <code>enable</code>d). There is no apiserver yet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The kubelet reads its config</span><span class="lz-d">It reads <code>config.yaml</code>: learns <code>staticPodPath</code> and the runtime socket. It does not need an apiserver for this.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The kubelet sees 4 YAML files</span><span class="lz-d">Each file is a Pod (<code>kind: Pod</code>) — the kubelet sends CRI calls: sandbox, image pull, create and start the etcd, apiserver, scheduler and controller-manager containers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">etcd is up, apiserver is up</span><span class="lz-d">These Pods use <code>hostNetwork: true</code> (the node's own network), so they need no CNI — which itself needs the apiserver to be installed.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The kubelet can now talk to the apiserver</span><span class="lz-d">Using <code>/etc/kubernetes/kubelet.conf</code>: it registers the Node, and creates a <strong>mirror Pod</strong> for each static pod so <code>kubectl get pods -n kube-system</code> can see them.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">The cluster is usable</span><span class="lz-d">The scheduler and controller-manager (running since step 3) connect to the apiserver; from here every regular Pod takes the road apiserver → scheduler → kubelet.</span></div>
</div>
<p><strong>Step 5 up close — where does the kubelet get its certificate?</strong> On the control-plane node built by <code>kubeadm init</code>, <code>kubelet.conf</code> already exists. On a worker it is different: at <code>kubeadm join</code> the kubelet has no identity yet, so it uses a short-lived <em>bootstrap token</em> from <code>/etc/kubernetes/bootstrap-kubelet.conf</code> to call the apiserver and submit a certificate signing request (CSR). The cluster auto-approves the kubelet's CSR, the apiserver returns a client certificate <code>CN=system:node:&lt;node name&gt;</code>, the kubelet stores it in <code>/var/lib/kubelet/pki</code> and writes <code>/etc/kubernetes/kubelet.conf</code> pointing to it; from then on the kubelet uses <code>kubelet.conf</code>, not the token. Later <code>rotateCertificates: true</code> makes the kubelet request a fresh certificate before the old one expires. This is exactly the certificate you check in demo 05 (section 8, Part A). When a node reports a certificate error (expired, wrong CA, <code>rotateCertificates=false</code>), walk this chain again: token expired before the join, CSR not approved, or the file in <code>pki</code> damaged.</p>
<p>Why this design is worth it: <strong>the cluster restarts itself after a power cut</strong>, no human needed. Rebooting the (single) control-plane node just replays the six steps — a few minutes later the cluster is back and application Pods on the workers carried on as if nothing happened. The model "the OS starts the kubelet, the kubelet reads files, the files describe the whole control plane" is also why <em>backing up <code>/etc/kubernetes</code></em> matters almost as much as backing up etcd (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>).</p>
<h4>The rules of static pods (per the documentation)</h4>
<ul>
<li><strong>Tied to one node.</strong> The file on a node's disk runs on that node; no scheduler, no moving. To run elsewhere, copy the file to another node.</li>
<li><strong>The mirror Pod is only for looking.</strong> Its name is <code>&lt;Pod name&gt;-&lt;node name&gt;</code> (for example <code>kube-apiserver-cp1</code>). <code>kubectl delete pod</code> on a mirror Pod does <strong>not</strong> stop the real Pod: the kubelet rebuilds the mirror. To stop it you must delete/move the <em>file</em>.</li>
<li><strong>It cannot reference other API objects</strong> — ServiceAccount, ConfigMap, Secret… The reason is logical: it must run when the apiserver (where those objects live) does not exist yet. That is why control-plane manifests use <code>hostPath</code> volumes into <code>/etc/kubernetes/pki</code> instead of Secrets.</li>
<li><strong>No ephemeral containers</strong> (the <code>kubectl debug</code> style of attaching an extra container does not work on static pods) and no controller repairs it for you: if the kubelet is the only holder of the Pod, the kubelet is also the only one that restarts it when it dies.</li>
<li><strong>Editing the file = re-creating the Pod.</strong> When the kubelet sees the content change it stops the old container and rebuilds from the new content. That is how you add a flag to the apiserver; it is also how a typo stops the apiserver from coming up.</li>
</ul>
<div class="callout ok"><p><strong>Try before you trust:</strong> the two programs below are simulations — they read the actual YAML files in the lesson folder (<code>manifests/</code> and <code>hong/</code>). Program 03 checks the rules "kind must be Pod, no reference to ConfigMap/Secret/ServiceAccount"; program 04 replays the life cycle (create, delete the mirror Pod, edit the image, move the file). Neither is a <strong>real kubelet</strong>: they skip image pulls, probes, the time containers take to stop, and file-watching by operating-system events (a real kubelet may react sooner than the model's 20-second scan).</p></div>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/03-static-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ kiểm tĩnh cho thư mục static pod; chỉ đọc YAML bằng js-yaml

== manifests/static-web.yaml: Pod/web-check
  ✓ hợp lệ theo các quy tắc trên

== hong/configmap.yaml: Pod/web-conf
  ✗ volume "conf" dùng configMap: tham chiếu ConfigMap — không được (dùng hostPath hoặc ghi cấu hình vào ảnh)

== hong/deployment.yaml: Deployment/web-dep
  ✗ kind=Deployment: kubelet chỉ chạy được Pod từ thư mục này; Deployment/ReplicaSet cần controller-manager mà static pod không đi qua đó

== hong/khong-ten-latest.yaml: Pod/(không tên)
  ✗ thiếu metadata.name
  ⚠ ảnh "nginx" không ghim tag: ngầm là :latest — hôm nay và tuần sau có thể là hai ảnh khác nhau

== hong/serviceaccount-secret.yaml: Pod/web-sa
  ✗ serviceAccountName=labflow-sa: static pod không tham chiếu được ServiceAccount
  ✗ imagePullSecrets=ghcr-pull: tham chiếu Secret — không được
  ✗ env DB_PASSWORD lấy từ Secret "db": không được

tổng: 6 lỗi chặn</div>
<p>The first three broken files are traps people really fall into: pasting a Deployment into the manifest folder (the kubelet only understands Pods), using a ConfigMap for configuration (no apiserver means no ConfigMap), and reflexively attaching a ServiceAccount/Secret as for a regular Pod. The fourth (no name, untagged image) shows a soft warning: an image without a pinned version is a seed of trouble for every kind of Pod.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/04-static-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — staticPodPath=/etc/kubernetes/manifests, fileCheckFrequency=20s (đọc từ kubelet-config.yaml)
tên mirror Pod = &lt;tên Pod&gt;-&lt;tên node&gt; = web-check-w1

t=  5s  [bạn] bạn chép static-web.yaml (nginx:1.27) vào thư mục
t= 20s  [kubelet] quét: tệp mới → tạo Pod web-check, ảnh nginx:1.27; tạo mirror Pod
t= 50s  [bạn] bạn gõ: kubectl delete pod web-check-w1
t= 50s  mirror Pod biến mất khỏi kubectl get pods…
t= 60s  [kubelet] Pod thật vẫn chạy → dựng lại mirror Pod (xoá bằng kubectl không giết được static pod)
t= 70s  [bạn] bạn sửa tệp: ảnh nginx:1.27 → nginx:1.28
t= 80s  [kubelet] quét: nội dung đổi (nginx:1.27 → nginx:1.28) → dừng container cũ, tạo lại với ảnh mới
t=130s  [bạn] bạn chuyển tệp ra khỏi thư mục (mv)
t=140s  [kubelet] quét: tệp biến mất → dừng Pod web-check, xoá mirror Pod

cuối: Pod chạy=không, mirror Pod=không
độ trễ tối đa từ lúc bạn đổi tệp tới lúc kubelet phản ứng (theo mô hình quét định kỳ): 20s</div>
<p>Note the lines <code>t= 50s</code>–<code>t= 60s</code>: you delete the mirror Pod, it disappears from <code>kubectl get pods</code>, then the kubelet rebuilds the mirror because the real Pod never stopped (the 60s figure belongs to the model, not a promise of the kubelet). And the line <code>t=130s</code>: <code>mv</code>-ing the file out of the folder is the <em>official</em> way to stop a control-plane component — familiar when you need to switch the scheduler off for an experiment (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>) or stop etcd before a restore (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</p>
<h4>Static pod or DaemonSet?</h4>
<table><thead><tr><th>Criterion</th><th>Static pod</th><th>DaemonSet</th></tr></thead><tbody>
<tr><td>Who creates it</td><td>the kubelet, from a file on the node</td><td>the daemonset controller (in the controller-manager), through the apiserver</td></tr>
<tr><td>Needs a live apiserver</td><td><strong>No</strong> — runs before any cluster exists</td><td>Yes</td></tr>
<tr><td>Seen with kubectl as</td><td>a mirror Pod (read-only)</td><td>a real DaemonSet object + real Pods</td></tr>
<tr><td>Edit / delete</td><td>edit or delete the file <em>on each node</em></td><td><code>kubectl edit / delete</code> once for all nodes</td></tr>
<tr><td>Rolling update</td><td>none — you orchestrate it (or kubeadm does)</td><td>yes (<code>rollingUpdate</code>)</td></tr>
<tr><td>ConfigMap / Secret / ServiceAccount</td><td>not allowed</td><td>used normally</td></tr>
<tr><td>Used for</td><td>the cluster's own <em>foundation</em>: etcd, apiserver, scheduler, controller-manager</td><td>per-node agents <em>on top of</em> the cluster: kube-proxy, CNI, log/monitoring agents</td></tr>
</tbody></table>
<p>Rule of thumb: <strong>whatever must run before the apiserver exists is a static pod; everything else is a DaemonSet/Deployment.</strong> You <em>almost never</em> write a static pod for an application; you read, edit and sometimes temporarily move the control plane's static pods — and writing a simple static pod is a good exercise to prove you understand the mechanism. It is a basic administrator operation and common when practising or debugging; the v1.37 curriculum does not list it separately, so do not treat it as guaranteed to appear in the exam.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing <code>kube-apiserver.yaml</code> directly in the manifest folder without keeping a copy.</strong> Mistype one flag, the kubelet rebuilds the apiserver with the wrong flag, the apiserver does not come up, and <code>kubectl</code> dies exactly when you need it to fix things. Do this instead: (1) <code>cp</code> the file <em>outside</em> the manifest folder (a copy inside the manifest folder is also read by the kubelet!); (2) edit; (3) if the apiserver is not back after a few dozen seconds, use <code>crictl ps -a</code> + <code>crictl logs</code> to read the error and copy the backup back. <code>kubeadm upgrade</code> also keeps a copy of the old manifests in a folder under <code>/etc/kubernetes/tmp</code> (the name carries a timestamp) — check on your machine after the upgrade in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>.</p></div>
<h3>8. Run it step by step</h3>
<p>You already ran programs 01, 02, 03 and 04 in the sections above (real runs on your machine: Node 22+, Mac/Windows/Linux, from the course root: <code>node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code> … <code>04-static-vong-doi.mjs</code>). Two parts remain: one <strong>real openssl</strong> demo, and the commands <strong>on your kind cluster</strong> (built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; kind nodes are Docker containers with real systemd, containerd and kubelet, so everything below works — the commands are identical on the 3 kubeadm VMs of Chapter 2).</p>
<h4>Part A — The kubelet's client certificate (real, with openssl)</h4>
<p>Each kubelet proves its identity to the apiserver with a client certificate carrying <code>CN=system:node:&lt;node name&gt;</code> and <code>O=system:nodes</code> — the identity the <em>Node authorizer</em> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>) uses to limit a kubelet to objects of <em>its own node</em>. Program 05 builds a small CA, issues exactly that kind of certificate and checks the chain of trust. <strong>This is real openssl but a self-made CA</strong> — not any cluster's CA; real kubeadm paths and lifetimes are quoted from the documentation only.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/05-chung-chi-kubelet.mjs</code></pre>
<div class="out">CHẠY THẬT bằng openssl OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026) — chứng chỉ client của kubelet trên node w1 (CA do script này tự dựng, không phải CA của cụm nào)
subject=O=system:nodes, CN=system:node:w1
issuer=CN=kubernetes-ca
notBefore=Dec  9 15:52:49 2026 GMT
notAfter=Dec  9 15:52:49 2027 GMT
extendedKeyUsage: X509v3 Extended Key Usage: | TLS Web Client Authentication
còn khoảng 365 ngày kể từ lúc chạy (một lần chạy; hạn cấp ở trên là 365 ngày — cùng cỡ với chứng chỉ do kubeadm sinh)

kiểm với đúng CA của cụm : tmp/pki-1-5/kubelet-client.crt: OK
kiểm với một CA khác      : LỖI: O=system:nodes, CN=system:node:w1 / error 20 at 0 depth lookup: unable to get local issuer certificate</div>
<p>Measured on the authoring machine (macOS arm64, OpenSSL 4.1.0, one run — dates and times on your machine will differ). Three things: (1) the <code>subject</code> carries the node name — so the certificate of <code>w1</code> cannot play <code>w2</code>; (2) <code>TLS Web Client Authentication</code> means this certificate is only for <em>being the client</em>, not a server; (3) the last line: the same certificate fails against a foreign CA — this is the root of <code>x509: certificate signed by unknown authority</code> when a node joins the wrong cluster or <code>ca.crt</code> is replaced. The kubelet rotates its client certificate in <code>/var/lib/kubelet/pki</code> before expiry when <code>rotateCertificates</code> is on — the 1-year lifetime and <code>kubeadm certs</code> are in Chapter 5.</p>
<h4>Part B — On your kind cluster (commands for the learner — not run on the authoring machine)</h4>
<p><strong>B1. Look inside a control-plane node</strong></p>
<pre><code class="language-bash">docker exec -it labflow-control-plane bash
# --- from here you are INSIDE the control-plane node (a Docker container running systemd) ---
systemctl status kubelet --no-pager | head -n 5
systemctl cat kubelet --no-pager | head -n 20
grep -E 'staticPodPath|cgroupDriver|rotateCertificates' /var/lib/kubelet/config.yaml
ls -l /etc/kubernetes/manifests
crictl pods | head
crictl ps | grep -E 'kube-apiserver|etcd'
crictl info | grep -E -A2 'RuntimeReady|NetworkReady'
exit</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>systemctl status</code> for the kubelet says <code>active (running)</code>; <code>systemctl cat</code> shows the unit plus the drop-in whose <code>ExecStart</code> has <code>--config=/var/lib/kubelet/config.yaml</code> and <code>--kubeconfig</code>; <code>config.yaml</code> has <code>staticPodPath: /etc/kubernetes/manifests</code> (and a <code>cgroupDriver</code> value — write it down); the manifests folder has four files <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>; <code>crictl pods</code> lists sandboxes named like <code>kube-apiserver-&lt;node name&gt;</code>; <code>crictl info</code> shows <code>RuntimeReady</code> and <code>NetworkReady</code> both <code>true</code>. <strong>Done when:</strong> you can point with your own hand at all five things — the unit, <code>config.yaml</code>, the manifests folder, the apiserver sandbox, and the two runtime conditions — on that very node. If <code>crictl</code> complains about a missing endpoint, add <code>--runtime-endpoint unix:///run/containerd/containerd.sock</code>.</p></div>
<p><strong>B2. Create a static pod on a worker, delete the mirror Pod, then delete the file</strong> (using the lesson's <code>manifests/static-web.yaml</code>; the mirror Pod name is <code>web-check-</code> plus the node name, <code>labflow-worker</code> in kind):</p>
<pre><code class="language-bash">docker exec -it labflow-worker bash
grep staticPodPath /var/lib/kubelet/config.yaml
cat &gt; /etc/kubernetes/manifests/web-check.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: web-check
  namespace: default
  labels:
    role: static-demo
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
EOF
exit

kubectl get pod web-check-labflow-worker -o wide
kubectl get pod web-check-labflow-worker -o yaml | grep -E 'config.(source|mirror)'
kubectl delete pod web-check-labflow-worker
kubectl get pod web-check-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/web-check.yaml
kubectl get pod web-check-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a few dozen seconds (nginx image pull) <code>kubectl get pod web-check-labflow-worker -o wide</code> shows <code>READY 1/1</code>, <code>STATUS Running</code>, NODE <code>labflow-worker</code>; the <code>grep</code> shows two annotations <code>kubernetes.io/config.source</code> (value <code>file</code>) and <code>kubernetes.io/config.mirror</code>; after <code>kubectl delete pod</code> the command says deleted but the next <code>get pod</code> still finds the Pod (it may vanish for a moment and reappear — the kubelet rebuilds the mirror Pod); only after the <code>rm</code> of the file does the Pod disappear for good, within about a minute, and <code>get pod</code> says <code>NotFound</code>. <strong>Done when:</strong> you have seen the Pod survive <code>kubectl delete</code> and die only when the file is gone.</p></div>
<p><strong>B3. Kill a worker's runtime and read the symptom</strong></p>
<pre><code class="language-bash">docker exec labflow-worker systemctl stop containerd
kubectl get nodes -w            # Ctrl+C when the status changes
docker exec labflow-worker journalctl -u kubelet -n 20 --no-pager
docker exec labflow-worker systemctl start containerd
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after stopping containerd, <code>labflow-worker</code> goes from <code>Ready</code> to <code>NotReady</code> (it may take from a few dozen seconds to a few minutes); the kubelet log has a line complaining it cannot reach the runtime — usually mentioning <code>containerd.sock</code> (wording differs by version); after <code>systemctl start containerd</code> the node returns to <code>Ready</code>. <strong>Done when:</strong> you can say "the kubelet is still running, but the runtime is dead ⇒ NotReady" and point at the log line as evidence.</p></div>
<p><strong>B4. "Restart" the apiserver with crictl</strong></p>
<pre><code class="language-bash">docker exec labflow-control-plane crictl ps --name kube-apiserver
docker exec labflow-control-plane sh -c 'crictl stop $(crictl ps -q --name kube-apiserver)'
kubectl get pods -n kube-system | grep apiserver</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints one <code>kube-apiserver</code> container line in state <code>Running</code>; after <code>crictl stop</code>, <code>kubectl</code> may report a connection error for a few seconds and then work again; the mirror Pod <code>kube-apiserver-&lt;node name&gt;</code> is <code>Running</code> again and its <code>RESTARTS</code> column grows by 1 — the kubelet rebuilt the container. <strong>Done when:</strong> you ran no "start" command yet the apiserver came back by itself.</p></div>
<h3>9. Four ways it breaks — and things that really happened</h3>
<p>Four groups of symptoms you will meet on a node. Log wording changes by version, so the table gives only a <em>direction</em>; lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> go deep on each case.</p>
<table><thead><tr><th>Symptom</th><th>Layer to suspect</th><th>First command</th><th>Frequent causes</th></tr></thead><tbody>
<tr><td>Node <code>NotReady</code>; <code>systemctl status kubelet</code> is failed or auto-restarting</td><td>the kubelet (config, permissions, dependencies)</td><td><code>journalctl -u kubelet -n 50 --no-pager</code></td><td>swap is on (by default the kubelet refuses to run), a <code>config.yaml</code> with bad syntax or a bad path, a wrong runtime socket, an expired client certificate</td></tr>
<tr><td>Node <code>NotReady</code> but the kubelet is <code>active (running)</code></td><td>the runtime or the Pod network</td><td><code>systemctl status containerd</code>; <code>crictl info</code></td><td>containerd dead/hung; <code>NetworkReady=false</code> because no CNI yet or a broken CNI; congestion making the kubelet report "PLEG is not healthy" (PLEG, the Pod Lifecycle Event Generator, is the part of the kubelet that tracks container state through the runtime; "not healthy" means the runtime or node is congested and the kubelet cannot read state in time)</td></tr>
<tr><td><code>kubectl</code> says connection refused on port 6443</td><td>the apiserver static pod</td><td><code>ls /etc/kubernetes/manifests</code>; <code>crictl ps -a</code>; <code>crictl logs &lt;id&gt;</code></td><td>a manifest edited with a wrong flag/certificate path; etcd not up (a living apiserver depends on etcd); expired certificates</td></tr>
<tr><td>Pod stuck in <code>ContainerCreating</code> or <code>ImagePullBackOff</code></td><td>the runtime pulling images / the CNI giving a network</td><td><code>kubectl describe pod</code>; <code>crictl images</code>; <code>journalctl -u containerd</code></td><td>wrong image name/tag, a private registry without credentials (<code>imagePullSecrets</code>), CNI not ready, full disk</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran <code>swapoff -a</code> but after a reboot the node is NotReady again".</strong> <code>swapoff -a</code> turns swap off only <em>until the next boot</em>; a swap line in <code>/etc/fstab</code> (or a swap unit) turns it back on, the kubelet refuses to run when it sees swap, and the node vanishes from the cluster after every reboot. Turn it off permanently by editing <code>/etc/fstab</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3</a>), then verify with one test reboot — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> does this properly.</p></div>
<h4>Two things that really happened, and what can be learned</h4>
<ul>
<li><strong>Dockershim was removed in Kubernetes 1.24.</strong> That release broke anything that silently relied on Docker on the node: DaemonSets mounting <code>/var/run/docker.sock</code> to read containers (log agents, monitoring, build tools), maintenance scripts calling <code>docker ps</code> on the node, or runbooks full of docker commands. The official page <em>Check whether dockershim removal affects you</em> shows how to find such workloads before upgrading. Lesson: <strong>the list of "who depends on what is about to be removed" must be made before the upgrade, not after</strong> — one more reason to read the release notes of every minor version (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>). (The same 1.24 is the release Reddit upgraded to from 1.23 on 14/03/2023, paying for the disappearance of the <code>node-role.kubernetes.io/master</code> label — the story told in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a>.)</li>
<li><strong>Datadog, 08/03/2023:</strong> a <code>systemd</code> patch on nodes affected routes managed by Cilium — told in <a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">Datadog's own post-mortem</a>. Please read the original for details; the lesson at a level we can state safely: <strong>the kubelet and containerd do not stand alone — they sit on an operating system that has its own package updates.</strong> Automatic updates (<code>unattended-upgrades</code>) on nodes can change the behaviour of whatever lies under Kubernetes; that is why the kubeadm install documentation tells you to <code>apt-mark hold kubelet kubeadm kubectl</code> so these three packages do not upgrade themselves outside your plan.</li>
</ul>
<h4>The attacker's corner: three doors around the kubelet</h4>
<ul>
<li><strong>The manifests folder is a back door for anyone with root on the node.</strong> Whoever can write one file into <code>/etc/kubernetes/manifests</code> makes the kubelet run a Pod at once — even a privileged Pod mounting the node's whole disk — <em>without passing the apiserver's Pod-creation gate</em>: the container is already running, and the apiserver only sees the mirror. Defence: root on nodes only for those who need it (a bastion, SSH sessions recorded), tight file permissions (the CIS Kubernetes Benchmark requires control-plane manifest files owned by root with mode 600 or stricter), file-change monitoring, and comparing the expected list of static pods against reality.</li>
<li><strong>The kubelet API (port 10250).</strong> If the configuration allows <code>anonymous</code> and <code>authorization.mode: AlwaysAllow</code> (exactly the two settings program 01 warns about), anyone who can reach that port can read logs and <em>run commands inside containers</em>. The kubeadm defaults are safe (anonymous off, Webhook authorization) — your job is not to lower them "for convenience", and to keep port 10250 open to the apiserver only (the port table in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a>).</li>
<li><strong>Mounting <code>docker.sock</code> into a container</strong> (on clusters still using Docker/cri-dockerd): whoever controls that socket controls the whole node. A containerd cluster has an equivalent socket; the principle is the same — never mount a runtime socket into an application Pod. To be studied properly in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (lessons still being written).</li>
</ul>
<h3>10. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com runs on <strong>one</strong> VPS with Docker Compose. Side by side, everything in this lesson has a "sibling" you already operate yourself:</p>
<table><thead><tr><th>On a Kubernetes node</th><th>On the cuongthai.com VPS</th><th>Difference worth noting</th></tr></thead><tbody>
<tr><td>systemd starts the kubelet + containerd</td><td>systemd starts <code>docker.service</code></td><td>The same "OS starts a supervisor" pattern. The kubelet reads a desired list from the cluster; Docker reads container state + <code>restart:</code> from compose.</td></tr>
<tr><td>The kubelet restarts a failing container (10s, 20s, 40s… capped at 5 minutes)</td><td>The <code>restart: unless-stopped</code> policy</td><td>Both back off so they do not hammer a failure; the kubelet also runs probes and reports status to the cluster.</td></tr>
<tr><td>The kubelet tells containerd to pull an image (<code>PullImage</code>)</td><td>The <code>deploy-nha.sh</code> script: the VPS pulls the image from GHCR and swaps containers</td><td>Both are "build elsewhere, the runner only pulls". A node has no <code>docker build</code> — exactly that design.</td></tr>
<tr><td><code>crictl ps</code>, <code>crictl logs</code></td><td><code>docker ps</code>, <code>docker logs</code></td><td>The same actions; crictl adds the <em>Pod</em> (sandbox) concept.</td></tr>
<tr><td>Cleaning spare images/containers: the kubelet does it itself when the disk passes a threshold (default 85% then down to 80%, via <code>imageGCHighThresholdPercent</code>/<code>imageGCLowThresholdPercent</code>)</td><td>A weekly disk-cleanup job via a GitHub Actions cron</td><td>The kubelet cleans <em>continuously</em> but only images/containers it manages; it does not clean build caches or the logs of other things on the disk.</td></tr>
</tbody></table>
<p>Remember the <strong>18/08/2026</strong> incident: a deploy died of <code>no space left on device</code> when the VPS disk dropped to 1.8 GB. On a Kubernetes node the kubelet has two lines of defence: cleaning images when the disk is full (as in the table) and <em>evicting Pods</em> when a threshold such as <code>nodefs.available</code> is breached (defaults per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">node-pressure eviction</a> page; the node reports the <code>DiskPressure</code> condition). But the real lesson lies elsewhere: what hurt you that day was <em>building on the VPS itself</em>, and the kubelet cannot stop anyone from building on a node. cuongthai.com's way — build on the home machine, the VPS only pulls — is exactly what every serious cluster does: nodes run, they do not build.</p>
<p>And the second <strong>18/08/2026</strong> incident — an image built with the wrong Dockerfile, green build, green swap, then the API dead with 502 for about seven minutes. The Kubernetes equivalent at the <em>application</em> layer: a readiness probe + rolling update keeps the old Pods until the new ones are ready (learned in the kubernetes course). But at the control plane's <em>static pod</em> layer there is <strong>no rolling update</strong>: a wrong edit to the apiserver manifest takes effect at once. That is why section 7 says "keep a copy outside the manifest folder" and why kubeadm upgrades the control plane node by node with a backup.</p>
<div class="note-ct"><p><strong>When is this machinery worth it?</strong> With one VPS, four containers and one operator, <code>systemd + Docker + restart policy + a deploy script</code> is enough — and much simpler: no kubelet, containerd, CNI or cluster certificates to feed. The kubelet + CRI earn their keep when you have <em>many machines</em> to treat as one block: scheduling Pods automatically onto machines with room, moving Pods when a node dies, upgrading machine by machine without downtime. Then a company either uses a managed cluster (the provider runs the control plane, you still run the nodes) or self-administers with kubeadm — with enough people and enough runbooks (see the kubernetes course, lesson 0.9 "when you do not need it").</p></div>
<h3>11. How companies do this</h3>
<p>On client projects that self-host Kubernetes (banks, telecoms — stated qualitatively, because data and infrastructure sit inside their network), the node layer is usually handled like this; a first-week DevOps intern may not be allowed to touch it, but will read the runbook and run read-only commands:</p>
<ul>
<li><strong>Nodes are built from a "golden image" or with a configuration tool</strong> (Packer/cloud-init/Ansible — see the <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course, lessons still being written): the kubelet, containerd and <code>crictl</code> versions are pinned; the three packages kubelet/kubeadm/kubectl are "held" so they do not upgrade themselves. Nobody SSHes in, edits by hand and forgets.</li>
<li><strong>The kubelet configuration lives in Git</strong> (the <code>KubeletConfiguration</code> part of the kubeadm file — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>); every change goes through a merge request and a change request. A change touching <code>/etc/kubernetes/manifests</code> on a control plane counts as a big change: it has a window, a second pair of eyes, and a rollback plan.</li>
<li><strong>A "node NotReady" runbook</strong> in exactly the order of the table in section 9: <code>kubectl describe node</code> (conditions + events) → <code>systemctl status kubelet containerd</code> → <code>journalctl -u kubelet</code> → <code>crictl info/ps</code> → disk/memory/swap/certificates. The on-call person runs read-only commands first; write actions need confirmation.</li>
<li><strong>Node hardening:</strong> anonymous off and Webhook authorization for the kubelet, port 10250 open to the control plane only, manifest file permissions per the CIS Kubernetes Benchmark, SSH/root through a bastion with recorded sessions; <code>rotateCertificates</code> on and an alert before certificates expire (Chapter 5).</li>
<li><strong>Monitoring:</strong> the kubelet exposes metrics on port 10250; the team collects them with Prometheus (the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course) and alerts on <code>NotReady</code> nodes, <code>DiskPressure</code>, or an abnormal rise in kubelet restarts.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the control plane — including how it runs itself — is the provider's job; you do not see the apiserver's static pod. But <em>worker nodes still run the kubelet + containerd</em>, and the team still handles: choosing/upgrading the node image, draining during upgrades, the kubelet settings allowed on a node group, node disk capacity. Knowing this lesson lets you read a node group's error message instead of just "clicking upgrade" (EKS will be studied in the AWS DevOps Pro course, still being written).</li>
</ul>
<h3>12. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p>The two tasks below were written by this course to train reflexes; they are not real exam questions and do not imply the exam looks like this. Do them on the three VMs of Chapter 2 (or read now and try them in lesson 2.2 once you have a kubeadm cluster). Each task has a suggested time; time yourself.</p>
<p><strong>Task 1 (suggested 6 minutes).</strong> On the worker node <code>w1</code>, create a static pod named <code>web-check</code>, image <code>nginx:1.27</code>, namespace <code>default</code>, label <code>role=static-demo</code>. Confirm the mirror Pod <code>web-check-w1</code> is Running on node <code>w1</code>. Then delete the <em>static pod</em> (not just the mirror Pod).</p>
<pre><code class="language-bash"># On a machine with kubectl + kubeconfig (e.g. cp1): generate the Pod skeleton
kubectl run web-check --image=nginx:1.27 --labels=role=static-demo --dry-run=client -o yaml &gt; web-check.yaml

# Go to w1, find the static pod folder, write the file there
ssh w1
sudo grep staticPodPath /var/lib/kubelet/config.yaml
sudo tee /etc/kubernetes/manifests/web-check.yaml    # paste the content of web-check.yaml, then Ctrl+D
exit

# Check
kubectl get pod web-check-w1 -o wide

# Delete the REAL static pod: delete the file
ssh w1 sudo rm /etc/kubernetes/manifests/web-check.yaml
kubectl get pod web-check-w1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on the 3 kubeadm VMs of Chapter 2 (read ahead if you do not have them yet), you should see:</strong> <code>kubectl run … --dry-run=client -o yaml</code> prints a Pod without creating anything; <code>grep</code> prints the line <code>staticPodPath: /etc/kubernetes/manifests</code>; once the file is written, within about a minute <code>kubectl get pod web-check-w1 -o wide</code> shows <code>STATUS Running</code> and NODE <code>w1</code>; after the file is deleted, <code>get pod</code> says <code>NotFound</code>. Note: <code>kubectl run</code> needs to reach a cluster to finish, so run it on a machine with a kubeconfig, not on the authoring machine. <strong>Done when:</strong> the mirror Pod ends in <code>-w1</code>, is Running, then disappears after the file is deleted; no Pod named <code>web-check</code> (without the suffix) exists in namespace <code>default</code>.</p></div>
<p><strong>Task 2 (suggested 8 minutes).</strong> <code>kubectl get nodes</code> shows <code>w2</code> as <code>NotReady</code>. Find the cause on <code>w2</code> itself and bring the node back to <code>Ready</code>. (To practise, break it first with <code>sudo systemctl stop containerd</code> or by turning swap on — no peeking.)</p>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w2 | grep -A8 Conditions

ssh w2
systemctl status kubelet --no-pager | head -n 15
sudo journalctl -u kubelet -n 30 --no-pager
systemctl status containerd --no-pager | head -n 5
swapon --show
sudo grep -E 'staticPodPath|cgroupDriver' /var/lib/kubelet/config.yaml

# Example fixes, depending on the cause you find:
sudo systemctl start containerd        # if the runtime is stopped
sudo swapoff -a                         # if swap is on (also fix /etc/fstab to make it stick)
sudo systemctl restart kubelet
exit
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on the 3 kubeadm VMs of Chapter 2 (read ahead if you do not have them yet), you should see:</strong> <code>describe node</code> shows the Conditions with <code>Ready</code> as <code>False</code> or <code>Unknown</code> and a message; <code>systemctl status</code> tells you the kubelet or containerd is stopped/failed; <code>journalctl</code> gives the reason (for example swap or being unable to reach the runtime); after the fix, <code>kubectl get nodes</code> shows <code>w2</code> back to <code>Ready</code> (you may wait up to a few dozen seconds). <strong>Done when:</strong> you can state the root cause in <em>one sentence</em> ("the kubelet runs but containerd is stopped", or "the kubelet refuses to run because of swap") and <code>w2</code> is <code>Ready</code> after the fix.</p></div>
<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "What is the kubelet and where does it run?"</strong></p>
<ul>
<li><em>Model answer:</em> The kubelet is the agent that runs on <strong>every node</strong>: it registers the node with the apiserver, receives the list of Pods that should run, tells the container runtime to create/remove containers to match, and reports status back. It is a <strong>systemd service</strong>, not a Pod, because it is the very thing that runs Pods — if it were a Pod, nobody would run it.</li>
<li><em>Follow-up:</em> "If the kubelet dies, do containers die?" — No, containers are processes under the runtime; but the node is no longer managed and after a while is marked NotReady.</li>
<li><em>Common mistake:</em> saying the kubelet "runs in a container/Pod"; or confusing the kubelet with kube-proxy.</li>
</ul>
<p><strong>Question 2 (fresher) — "Kubernetes dropped Docker — do my Docker images still run? What do you use on a node to see containers?"</strong></p>
<ul>
<li><em>Model answer:</em> They still run: images follow the OCI standard so containerd runs them. What was removed in 1.24 is <strong>dockershim</strong> — code in the kubelet that talked to Docker. The kubelet now speaks <strong>CRI</strong> to containerd (or CRI-O). On a node use <code>crictl ps/pods/logs/inspect</code> instead of <code>docker</code>.</li>
<li><em>Follow-up:</em> "What is CRI and why was it split out?" — a gRPC interface over a Unix socket so the kubelet does not depend on a specific runtime; any runtime that implements it can plug in.</li>
<li><em>Common mistake:</em> "Kubernetes no longer runs Docker images"; or thinking images must be rebuilt.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "What is a static pod? How does it differ from a DaemonSet? What happens if you delete the mirror Pod?"</strong></p>
<ul>
<li><em>Model answer:</em> A Pod the kubelet runs by itself from a file in <code>staticPodPath</code> on the node, with no scheduler or controller; the apiserver only sees a read-only mirror Pod. Deleting the mirror Pod does not stop the real Pod — you must delete the file. Versus a DaemonSet: a static pod runs without an apiserver so it is used for the control plane; it cannot reference ConfigMap/Secret/ServiceAccount; a DaemonSet is managed through the API and updates in a rolling fashion.</li>
<li><em>Follow-up:</em> "Why can a static pod not use ConfigMap/Secret?" — because they are apiserver objects, while a static pod must run before an apiserver exists; so the control plane uses <code>hostPath</code>.</li>
<li><em>Common mistake:</em> answering "use <code>kubectl delete pod</code>"; or confusing a static pod with a Pod that has a hand-set <code>nodeName</code> (that Pod still goes through the apiserver).</li>
</ul>
<p><strong>Question 4 (3+ years) — "After kubeadm init, how does the control plane start when no apiserver exists? What happens when the (single) control-plane node reboots? How do you change a kube-apiserver flag, and what is the risk?"</strong></p>
<ul>
<li><em>Model answer:</em> kubeadm writes 4 manifests into <code>/etc/kubernetes/manifests</code>; the kubelet (enabled in systemd) reads them and runs etcd, apiserver, scheduler and controller-manager through containerd; they use <code>hostNetwork</code> so need no CNI; once the apiserver is up the kubelet registers the node and creates mirror Pods. A reboot replays the same chain — the cluster returns by itself. Changing a flag = editing <code>kube-apiserver.yaml</code>; the kubelet re-creates the container; the risk is a typo that keeps the apiserver down and kills kubectl ⇒ keep a copy outside the folder, read the error with <code>crictl logs</code>, copy it back. On HA, do one control plane at a time.</li>
<li><em>Follow-up:</em> "If etcd does not come up, what does the apiserver do? How do you know?" — the apiserver reports etcd connection errors and kubectl times out; <code>crictl ps -a</code> shows etcd exited, read the etcd log.</li>
<li><em>Common mistake:</em> thinking the control plane is a Deployment; forgetting that worker nodes hold no control-plane files; editing the manifest with no copy at hand.</li>
</ul>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Next in this course: the chapter 1 lab (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">1.6</a>) — you build the "control-plane map" of your own cluster using exactly this lesson's commands; then <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1 — preparing nodes</a> (swap, <code>br_netfilter</code>, containerd's <code>SystemdCgroup</code> — the things that make the kubelet/runtime healthy or sick).</li>
<li>Node-side debugging: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Broken control plane</a>.</li>
<li>Upgrading kubelets in order, and version skew: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, then <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3 — drain, cordon</a>.</li>
<li>cgroups/namespaces on the Linux side: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>; the runtime stack on the Docker side: <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker 1.5</a>; full disks on the Docker side: <a href="/courses/docker/learn?lessonSlug=dk-11-5-dia-giam-sat">Docker 11.5</a>.</li>
<li>Reading Kubernetes logs from the user's side: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs from A to Z — 13.2</a>. A general debugging method: <a href="/courses/debug-co-phuong-phap">Methodical debugging</a>.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code>. Open <code>kubelet-config.yaml</code> and change <code>cgroupDriver: systemd</code> to <code>cgroupfs</code>; run again.</li>
<li>Restore <code>cgroupDriver</code>; open <code>containerd-config.toml</code> and change <code>SystemdCgroup = true</code> to <code>false</code>; run again. What happens to the "good" config file?</li>
<li>Open <code>pod-labflow.yaml</code>, add a second init container (copy the <code>wait-db</code> block, rename it <code>wait-redis</code>); run <code>02-cri-trinh-tu.mjs</code> and count the CRI calls.</li>
<li>Open <code>manifests/static-web.yaml</code>, add the line <code>serviceAccountName: default</code> under <code>spec:</code>; run <code>03-static-kiem.mjs</code>. Then change <code>fileCheckFrequency: 20s</code> to <code>5s</code> in <code>kubelet-config.yaml</code> and run <code>04-static-vong-doi.mjs</code>.</li>
<li>(With a kind cluster) Do B1 and B2 of section 8 and write down the mirror Pod name you see.</li>
</ol><p><strong>Done when:</strong> step 1 prints the warning <code>cgroupDriver=cgroupfs lệch với containerd (SystemdCgroup=true)</code> under the good file; step 2 prints a mismatch warning in the opposite direction (<code>SystemdCgroup=false</code>); step 3 prints four extra lines for the new init container (15 calls in total); step 4 reports <code>✗ serviceAccountName=default</code> for <code>static-web.yaml</code> and the last line of program 04 shows a maximum delay of <code>5s</code>; step 5 lets <code>kubectl get pod</code> show a Pod ending in <code>-labflow-worker</code>. When done, put the files back as they were.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubelet (the floor manager)</span><span class="v">the agent on each node that brings the node to the right list of Pods and reports to the apiserver</span></div>
  <div class="kv"><span class="k">Container runtime</span><span class="v">the software that really creates and runs containers — containerd or CRI-O</span></div>
  <div class="kv"><span class="k">CRI (Container Runtime Interface)</span><span class="v">a gRPC contract over a Unix socket between the kubelet and the runtime</span></div>
  <div class="kv"><span class="k">dockershim</span><span class="v">code inside the kubelet that used to translate requests to the Docker API; removed in Kubernetes 1.24</span></div>
  <div class="kv"><span class="k">crictl</span><span class="v">a command-line tool that speaks CRI to the runtime — the "docker command" of a Kubernetes node</span></div>
  <div class="kv"><span class="k">Sandbox (Pod sandbox)</span><span class="v">the pause container that holds the network/IPC namespaces shared by every container in one Pod</span></div>
  <div class="kv"><span class="k">Static pod</span><span class="v">a Pod the kubelet runs from a YAML file on the node, with no scheduler or controller</span></div>
  <div class="kv"><span class="k">Mirror Pod</span><span class="v">the read-only copy of a static pod on the apiserver, named &lt;Pod name&gt;-&lt;node name&gt;</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">the folder the kubelet watches for static pod manifests — kubeadm default is /etc/kubernetes/manifests</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The kubelet and containerd are systemd services, not Pods — because they are what runs every Pod; operate them with <code>systemctl</code> and <code>journalctl -u</code>.</li>
<li>The kubelet receives Pods from three sources (apiserver, a file on disk, HTTP) and reconciles them with the runtime over CRI; when it dies, containers keep running but the node loses its manager and becomes NotReady.</li>
<li>CRI is the interface between the kubelet and the runtime; dockershim was removed in 1.24, Docker (OCI) images still run on containerd; on a node use <code>crictl</code> instead of <code>docker</code>.</li>
<li>Static pods are how the control plane starts itself: kubeadm writes 4 manifests and the kubelet runs them before any apiserver exists; only editing/deleting the <em>file</em> changes the real Pod, the mirror Pod is only for looking.</li>
<li>A static pod cannot reference ConfigMap/Secret/ServiceAccount and has no rolling update — editing a control-plane manifest means keeping a copy outside the folder.</li>
<li>The manifests folder, port 10250 and the runtime socket are three doors to protect; for one VPS + Compose, <code>systemd + Docker + restart policy</code> is enough — the kubelet + CRI pay off only with many machines.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">The official page: staticPodPath, mirror Pods, limits — the basis of section 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Configuring each kubelet in your cluster using kubeadm</span><span class="lc-sub">The 10-kubeadm.conf drop-in, kubeadm-flags.env, KubeletConfiguration — the basis of section 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">Field-by-field reference of the kubelet config file.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/cri/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Container Runtime Interface (CRI)</span><span class="lc-sub">What CRI is and why the kubelet uses it — the basis of section 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">Container Runtimes</span><span class="lc-sub">How to install containerd/CRI-O, the default sockets and the cgroup driver.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">The official crictl guide — the basis of section 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">The kubelet's eviction thresholds and the DiskPressure/MemoryPressure conditions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Docker · 1.5 — Who really runs the container</span><span class="lc-sub">The containerd → runc stack — the foundation of section 5.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux & Bash · 11.1 — systemd units</span><span class="lc-sub">The basis for understanding why the kubelet is a systemd unit.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · kubelet, CRI và static pod</span>
<h2>kubelet là dịch vụ systemd chạy mọi thứ khác — kể cả control plane — nhờ containerd và một thư mục chứa tệp YAML</h2>
<p class="lead">Bốn bài trước mở apiserver, etcd, scheduler và controller-manager. Bài này mở tầng cuối cùng, nằm trên chính node: <strong>kubelet</strong> (người quản lý tầng), <strong>container runtime</strong> (bộ chạy container, nói chuyện qua giao diện CRI) và <strong>static pod</strong> (Pod tĩnh — cách control plane tự khởi động mà không cần control plane). Học xong bạn trả lời được: vì sao kubelet không phải là Pod, vì sao trên node không có lệnh <code>docker</code> mà có <code>crictl</code>, ai chạy apiserver khi apiserver chưa tồn tại, và làm sao sửa hay dừng một thành phần control plane bằng một tệp YAML.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-5-kubelet-cri/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-5-kubelet-cri/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — Unit của systemd</a>: một dịch vụ systemd có tệp unit, có trạng thái xem bằng <code>systemctl status</code>, log đọc bằng <code>journalctl -u &lt;tên&gt;</code> (bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>). Và ở <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker 1.5 — Ai thật sự chạy cái container</a>: <code>docker</code> chỉ là một lớp mỏng, bên dưới là containerd rồi runc, và cgroups/namespace của nhân (<a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>). Bài này nối hai điều đó vào Kubernetes: kubelet là một unit systemd, containerd là một unit systemd, và kubelet gọi containerd.</p></div>
<p>Trong ví dụ toà nhà của khoá này: apiserver là quầy lễ tân, etcd là sổ cái, scheduler là người xếp phòng, controller-manager là các tổ trưởng đi tuần. <strong>kubelet là quản lý tầng</strong> — mỗi tầng (node) có đúng một người. Người xếp phòng chỉ ghi "khách A vào phòng 302" lên phiếu (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>); chính quản lý tầng 3 đọc phiếu, mở cửa, dọn phòng, bật điện — và báo lại cho lễ tân. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a> đã vẽ bản đồ ba "kiểu nhà ở" (static pod, Pod thường, dịch vụ systemd) và đã mô phỏng việc kubelet quét thư mục manifest; bài này <em>không lặp lại</em> bản đồ đó mà đi vào bên trong: kubelet gồm những tệp nào, nói gì với runtime, và static pod có những luật nào.</p>
<h3>2. kubelet là dịch vụ systemd — và đó là lý do nó KHÔNG thể là Pod</h3>
<p>Câu hỏi "con gà – quả trứng": Pod do kubelet chạy; nếu kubelet cũng là Pod thì <strong>ai chạy kubelet</strong>? Không ai. Vì vậy kubelet là một chương trình Linux thường (tệp <code>/usr/bin/kubelet</code>, cài bằng gói <code>kubelet</code> của apt/yum) chạy dưới systemd, y như nginx hay PostgreSQL trên VPS của bạn. Containerd cũng vậy. Hai dịch vụ này là phần "nền" nằm ngoài Kubernetes; mọi thứ khác trên node — kể cả apiserver — đứng trên chúng.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pod ứng dụng</span><span class="lz-v">labflow-api, CoreDNS, kube-proxy… — Pod thường, tạo qua apiserver</span></div>
  <div class="lz-layer"><span class="lz-k">Pod control plane (static pod)</span><span class="lz-v">etcd, kube-apiserver, kube-scheduler, kube-controller-manager — tệp YAML trong /etc/kubernetes/manifests</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet (unit systemd)</span><span class="lz-v">đọc danh sách Pod cần chạy từ 3 nguồn, ra lệnh cho runtime, báo cáo về apiserver</span></div>
  <div class="lz-layer"><span class="lz-k">containerd (unit systemd)</span><span class="lz-v">container runtime: kéo ảnh, tạo sandbox và container, gọi runc</span></div>
  <div class="lz-layer"><span class="lz-k">runc + nhân Linux</span><span class="lz-v">namespace, cgroups, mạng, hệ thống file — những thứ thật sự cô lập tiến trình</span></div>
  <div class="lz-layer"><span class="lz-k">systemd + hệ điều hành</span><span class="lz-v">khởi động kubelet và containerd mỗi khi máy bật; khởi động lại khi chúng chết</span></div>
</div>
<p>Hệ quả thực tế, đáng nhớ như một câu: <strong>kubelet chết không làm container đang chạy chết theo</strong> (container là tiến trình con của runtime, không phải của kubelet), nhưng node mất người quản lý: không Pod mới, không sửa Pod lỗi, không báo cáo — nên sau một lúc apiserver đánh dấu node <code>NotReady</code> (số phút cụ thể xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>). Còn lệnh để thao tác thì chính là lệnh systemd bạn đã biết:</p>
<pre><code class="language-bash">systemctl status kubelet          # đang chạy không? lỗi lần gần nhất?
systemctl restart kubelet         # khởi động lại dịch vụ
journalctl -u kubelet -n 50 --no-pager   # 50 dòng log cuối
journalctl -u kubelet -f          # theo dõi log trực tiếp
systemctl status containerd       # runtime cũng là một dịch vụ</code></pre>
<p>Khi cài bằng kubeadm, trước lúc bạn chạy <code>kubeadm init</code> hoặc <code>kubeadm join</code>, kubelet <em>khởi động lại liên tục mỗi vài giây</em> vì chưa có cấu hình — trang cài kubeadm ghi đúng điều này ("kubelet đang chờ trong vòng lặp lỗi cho tới khi kubeadm bảo nó làm gì"). Đừng hoảng khi thấy <code>activating (auto-restart)</code> trước bước init: đó là bình thường, không phải lỗi.</p>
<div class="callout ok"><p><strong>Đối chiếu với cuongthai.com:</strong> trên VPS, bạn có <code>docker.service</code> chạy dưới systemd và container với <code>restart: unless-stopped</code>; sau khi VPS khởi động lại, systemd bật Docker, Docker bật lại các container (<a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker 11.1</a>). Trên node Kubernetes: systemd bật containerd và kubelet, kubelet đọc lại danh sách Pod và bật lại mọi thứ. Cùng một mẫu "hệ điều hành bật người giám sát, người giám sát bật phần còn lại" — chỉ khác kubelet giám sát theo <em>danh sách mong muốn lấy từ cụm</em> chứ không theo một tệp compose duy nhất.</p></div>
<h3>3. kubelet làm đúng ba việc — và Pod đến từ ba nguồn</h3>
<p>Mở kubelet ra, bạn chỉ thấy ba việc lặp đi lặp lại:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Đăng ký node và báo "tôi còn sống"</span><span class="lz-d">Khi khởi động, kubelet tự tạo đối tượng Node trên apiserver (khai CPU, RAM, hệ điều hành) và sau đó cập nhật trạng thái đều đặn, kèm một đối tượng Lease nhỏ trong namespace kube-node-lease làm "nhịp tim" (xem bài 1.4).</span></div>
  <div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Đưa node về đúng danh sách Pod</span><span class="lz-d">Nhận danh sách Pod cần chạy trên node mình, so với thực tế qua runtime, rồi tạo/xoá container cho khớp — cùng tư duy "mong muốn vs thực tế" của mọi controller.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Báo cáo, kiểm tra sức khoẻ, dọn dẹp</span><span class="lz-d">Chạy probe (liveness/readiness), báo trạng thái Pod về apiserver, đuổi Pod khi node cạn bộ nhớ/đĩa, xoá ảnh và container thừa.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa phụ</span><span class="lz-t">Cổng 10250 cho apiserver gọi ngược</span><span class="lz-d">kubectl logs/exec/port-forward đi qua đây (đã thấy ở bài 1.1); cổng sức khoẻ cục bộ 10248 chỉ để máy tự kiểm.</span></div>
</div>
<p>Việc 2 là việc quan trọng nhất, và điểm hay: danh sách Pod của kubelet <strong>không chỉ đến từ apiserver</strong>. Theo tài liệu, kubelet nhận Pod từ ba nguồn:</p>
<table><thead><tr><th>Nguồn</th><th>Cách đưa Pod vào</th><th>Dùng khi nào</th></tr></thead><tbody>
<tr><td>apiserver (watch)</td><td>Pod có <code>spec.nodeName</code> bằng tên node (do scheduler ghi, hoặc DaemonSet…)</td><td>Gần như mọi Pod ứng dụng — con đường bạn đã quen từ <code>kubectl apply</code></td></tr>
<tr><td>Tệp trên đĩa (static pod)</td><td>Tệp YAML trong thư mục <code>staticPodPath</code> của kubelet</td><td>Thành phần phải chạy <em>trước</em> khi apiserver tồn tại — control plane của kubeadm</td></tr>
<tr><td>Địa chỉ HTTP</td><td>kubelet tải một URL chứa manifest (cờ <code>staticPodURL</code> trong cấu hình)</td><td>Hiếm; chỉ cần biết là có — khoá này không dùng</td></tr>
</tbody></table>
<p>Từ ba nguồn đó kubelet gộp thành <em>một</em> danh sách duy nhất rồi đối soát với runtime. Điều này giải thích cả bài: static pod không phải "Pod đặc biệt" — nó chỉ là Pod đến từ nguồn thứ hai.</p>
<h3>4. Các tệp tạo nên một kubelet (kubeadm)</h3>
<p>Khi nâng cấp, gỡ lỗi hay hỏi "vì sao kubelet này khác kubelet kia", bạn cần biết cấu hình nằm ở đâu. Trên node dựng bằng kubeadm, theo trang <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">kubelet integration</a> và <a href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">KubeletConfiguration</a>:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Unit systemd + drop-in <code>10-kubeadm.conf</code></div><div class="lz-nsub">Tệp <code>kubelet.service</code> chỉ nói "chạy /usr/bin/kubelet"; tệp drop-in kubeadm thêm cờ và nạp hai tệp môi trường. Xem bản thật trên máy: <code>systemctl cat kubelet</code> (đường dẫn gói deb/rpm thường là <code>/usr/lib/systemd/system/kubelet.service.d/</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>/var/lib/kubelet/config.yaml</code></div><div class="lz-nsub">Tệp KubeletConfiguration (<code>kubelet.config.k8s.io/v1beta1</code>): <code>staticPodPath</code>, <code>cgroupDriver</code>, <code>clusterDNS</code>, xác thực/phân quyền cổng 10250, ngưỡng đuổi Pod… kubeadm sinh khi init/join.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>/var/lib/kubelet/kubeadm-flags.env</code></div><div class="lz-nsub">Cờ dòng lệnh do kubeadm sinh lúc chạy (ví dụ socket của runtime, <code>--node-ip</code>). Đừng sửa tay: lần <code>kubeadm upgrade</code>/<code>join</code> sau có thể ghi đè.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/default/kubelet</code> (hoặc <code>/etc/sysconfig/kubelet</code>)</div><div class="lz-nsub">Chỗ "cuối cùng" cho cờ bổ sung của bạn (<code>KUBELET_EXTRA_ARGS</code>); tệp này thường không tồn tại cho tới khi bạn tạo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/kubernetes/kubelet.conf</code></div><div class="lz-nsub">kubeconfig của kubelet: địa chỉ apiserver và chứng chỉ client của <em>node này</em>, trỏ tới <code>/var/lib/kubelet/pki/</code> (nơi kubelet tự xoay chứng chỉ).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle"><code>/etc/kubernetes/manifests/</code></div><div class="lz-nsub">Thư mục static pod (giá trị <code>staticPodPath</code> mặc định của kubeadm) — kubelet ngó thư mục này.</div></div></div>
</div>
<p>Điều cần hiểu: kubelet nhận cấu hình từ <em>hai kiểu</em> — cờ dòng lệnh (cũ, nhiều cờ đã bị đánh dấu deprecated) và tệp cấu hình (mới, nên dùng). Khi một thiết lập xuất hiện ở cả hai nơi, <strong>đừng đoán bên nào thắng</strong>: đọc trang <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kubelet/" target="_blank" rel="noopener">kubelet reference</a> của đúng phiên bản. Chương trình dưới đây làm đúng việc systemd làm — nạp <code>Environment=</code> và <code>EnvironmentFile=</code> rồi thay vào <code>ExecStart=</code> — sau đó kiểm hai tệp cấu hình (một tốt, một hỏng có chủ ý). Đây là <strong>mô phỏng</strong>: các tệp là mẫu viết lại theo tài liệu, không phải tệp kubeadm sinh trên máy bạn; nó không có systemd, không có kubelet, và không biết thứ tự ưu tiên giữa cờ và tệp.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc các tệp mẫu trong chay/cka-1-5-kubelet-cri/, không có systemd, không có kubelet
EnvironmentFile /var/lib/kubelet/kubeadm-flags.env: nạp 1 biến
EnvironmentFile /etc/default/kubelet: không có tệp (dấu "-" ⇒ systemd bỏ qua, không lỗi)

Dòng lệnh systemd chạy (mỗi cờ một dòng):
  /usr/bin/kubelet
  --bootstrap-kubeconfig=/etc/kubernetes/bootstrap-kubelet.conf
  --kubeconfig=/etc/kubernetes/kubelet.conf
  --config=/var/lib/kubelet/config.yaml
  --container-runtime-endpoint=unix:///var/run/containerd/containerd.sock
  --node-ip=192.168.64.11

== kubelet-config.yaml: kubelet.config.k8s.io/v1beta1 / KubeletConfiguration
  staticPodPath=/etc/kubernetes/manifests  cgroupDriver=systemd  failSwapOn=true  rotateCertificates=true
  authentication.anonymous=false  authorization.mode=Webhook
  ✓ không thấy thiết lập đáng ngờ

== kubelet-config-hong.yaml: kubelet.config.k8s.io/v1beta1 / KubeletConfiguration
  staticPodPath=/etc/kubernetes/manifest  cgroupDriver=cgroupfs  failSwapOn=false  rotateCertificates=false
  authentication.anonymous=true  authorization.mode=AlwaysAllow
  ⚠ staticPodPath=/etc/kubernetes/manifest: kubeadm đặt control plane ở /etc/kubernetes/manifests — kubelet sẽ không thấy manifest nào ở đó, control plane không khởi động
  ⚠ authentication.anonymous.enabled=true: ai cũng gọi được API của kubelet (cổng 10250) mà không cần danh tính
  ⚠ authorization.mode=AlwaysAllow: kubelet không hỏi apiserver "người này có quyền không?" — ai vào được thì làm được mọi thứ
  ⚠ cgroupDriver=cgroupfs lệch với containerd (SystemdCgroup=true): hai bên phải dùng CÙNG một cgroup driver
  ⚠ failSwapOn=false: kubelet vẫn khởi động khi swap bật — mặc định nó từ chối, và tài liệu khuyên tắt swap (bài 2.1)
  ⚠ rotateCertificates=false: chứng chỉ client của kubelet không tự gia hạn</div>
<p>Đọc output: dòng lệnh cuối cùng của kubelet là <em>tổng của bốn mảnh</em> — kubeconfig, tệp cấu hình, cờ do kubeadm sinh, và cờ bổ sung (ở đây trống). Với tệp hỏng, cảnh báo đầu tiên là loại lỗi khó thấy nhất: <code>staticPodPath</code> gõ thiếu một chữ <code>s</code> khiến kubelet tìm sai thư mục — control plane không có manifest để chạy, và kubelet <em>không</em> kêu to. Dòng <code>cgroupDriver</code> lệch với containerd là điều bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> sẽ xử lý khi chuẩn bị node.</p>
<p><strong>Cgroup driver là gì, vì sao phải cùng loại?</strong> Cgroups là cơ chế nhân Linux dùng để giới hạn và đo CPU/RAM của từng nhóm tiến trình (mỗi Pod/container nằm trong một cgroup). Có hai cách "nhận" cây cgroups: <code>systemd</code> — systemd là người duy nhất quản lý cây này, kubelet và runtime chỉ nhờ systemd tạo/xoá — hoặc <code>cgroupfs</code> — kubelet/runtime tự ghi thẳng vào hệ thống tệp cgroup. Nếu kubelet dùng một kiểu còn containerd dùng kiểu kia, hai bên cùng quản một cây theo hai bộ quy tắc: số liệu tài nguyên lệch, Pod bị khởi động lại bất thường hoặc node mất ổn định dưới tải. Với containerd, kiểu <code>systemd</code> được bật bằng một dòng:</p>
<pre><code class="language-text"># /etc/containerd/config.toml
      SystemdCgroup = true</code></pre>
<p>và <code>cgroupDriver: systemd</code> trong <code>config.yaml</code> của kubelet phải khớp với dòng đó (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> hướng dẫn cài đặt đầy đủ).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa cấu hình kubelet "tại chỗ" trên một node rồi quên.</strong> Sửa <code>/var/lib/kubelet/config.yaml</code> bằng tay là cách nhanh nhất để có một node khác cả cụm: lần <code>kubeadm upgrade node</code> sau có thể ghi đè (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>), hoặc người trực kế tiếp không biết node đó "đặc biệt". Muốn đổi thật: đặt trong tệp cấu hình kubeadm đưa vào Git (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), áp dụng cho mọi node, rồi ghi vào change request.</p></div>
<h3>5. CRI: kubelet không biết Docker hay containerd — chỉ biết một giao diện</h3>
<p><strong>CRI</strong> (Container Runtime Interface — giao diện bộ chạy container) là một bản "hợp đồng": một tập lời gọi gRPC mà kubelet gửi qua một ổ cắm Unix (Unix socket, một tệp đặc biệt dùng để hai tiến trình trên cùng máy nói chuyện). Runtime nào thực hiện đúng hợp đồng đó thì kubelet dùng được; kubelet không cần biết bên trong là gì. Liên tưởng: quản lý tầng chỉ có một mẫu phiếu "yêu cầu dọn phòng" — công ty vệ sinh nào nhận mẫu phiếu đó cũng được.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubelet</span><span class="lz-d">Quyết định "Pod này cần chạy" và gửi lời gọi CRI qua ổ cắm Unix.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CRI (gRPC)</span><span class="lz-d">Hai dịch vụ: RuntimeService (sandbox và container) và ImageService (ảnh).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">containerd (hoặc CRI-O)</span><span class="lz-d">Runtime cấp cao: kéo ảnh, quản lý sandbox, gọi CNI để gắn mạng cho Pod.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">runc</span><span class="lz-d">Runtime cấp thấp: tạo tiến trình với namespace và cgroups (bài Docker 1.5, Linux 14.1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tiến trình container</span><span class="lz-d">Chạy trong cgroup của Pod; kubelet theo dõi nó qua runtime.</span></div>
</div>
<p><strong>Lịch sử ngắn, cần để đọc tài liệu cũ:</strong> thuở đầu kubelet nói chuyện thẳng với Docker bằng một đoạn mã nằm <em>trong chính kubelet</em> gọi là <strong>dockershim</strong> (lớp "phiên dịch" từ yêu cầu của Kubernetes sang API Docker). Dần dần cộng đồng tách ra CRI để mọi runtime cắm vào như nhau; dockershim được thông báo ngừng dùng từ Kubernetes 1.20 và <strong>bị gỡ ở Kubernetes 1.24</strong> (khớp sự thật điều phối của khoá). Từ đó node chạy containerd hoặc CRI-O; ai vẫn muốn Docker Engine phải cài thêm bộ chuyển <code>cri-dockerd</code> (do Mirantis duy trì). Hai điều thường bị hiểu nhầm: (1) <strong>ảnh bạn <code>docker build</code> ở máy nhà vẫn chạy bình thường</strong> — ảnh theo chuẩn OCI, containerd đọc được; (2) cái bị gỡ chỉ là <em>ống dẫn từ kubelet tới Docker</em>, không phải khả năng chạy container.</p>
<p>Socket mặc định theo tài liệu <a href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">container runtimes</a>:</p>
<table><thead><tr><th>Runtime</th><th>Ổ cắm Unix mặc định</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>containerd</td><td><code>unix:///var/run/containerd/containerd.sock</code></td><td>Lựa chọn mặc định của khoá này; cũng là thứ nằm dưới Docker Engine</td></tr>
<tr><td>CRI-O</td><td><code>unix:///var/run/crio/crio.sock</code></td><td>Runtime viết riêng cho Kubernetes (hay gặp ở hệ OpenShift)</td></tr>
<tr><td>Docker Engine + cri-dockerd</td><td><code>unix:///var/run/cri-dockerd.sock</code></td><td>Chỉ khi bạn cố ý giữ Docker; không còn "tự nhiên" như trước 1.24</td></tr>
</tbody></table>
<p>Socket được khai cho kubelet qua một trong hai chỗ: cờ <code>--container-runtime-endpoint</code> (kubeadm hay ghi vào <code>kubeadm-flags.env</code>) hoặc trường <code>containerRuntimeEndpoint</code> trong tệp cấu hình — tuỳ phiên bản, nên khi gỡ lỗi hãy <code>grep</code> cả hai. Mô phỏng dưới đây cho thấy <strong>chuỗi lời gọi CRI</strong> mà kubelet gửi để chạy <em>một</em> Pod (đọc <code>pod-labflow.yaml</code>: một init container, hai container chính). Nó giữ thứ tự theo tài liệu init container và tên RPC của CRI; bỏ qua gRPC thật, kéo ảnh qua mạng, CNI, probe và mọi lỗi.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/02-cri-trinh-tu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kubelet nói chuyện với runtime qua CRI; đọc pod-labflow.yaml bằng js-yaml
đọc: Pod/labflow-api (ns labflow-dev), restartPolicy=Always
 1. RuntimeService.RunPodSandbox       tạo "sandbox" của Pod labflow-api (container pause giữ namespace mạng/IPC)
 2. ImageService.PullImage             init wait-db: kéo busybox:1.36 nếu node chưa có
 3. RuntimeService.CreateContainer     init wait-db: tạo container trong sandbox
 4. RuntimeService.StartContainer      init wait-db: chạy
 5. RuntimeService.ContainerStatus     đợi init wait-db thoát với mã 0 rồi mới sang bước sau
 6. ImageService.PullImage             app api: kéo ghcr.io/labflow/api:1.4.2 nếu node chưa có
 7. RuntimeService.CreateContainer     app api: tạo container trong sandbox
 8. RuntimeService.StartContainer      app api: chạy
 9. ImageService.PullImage             app log-shipper: kéo busybox:1.36 nếu node chưa có
10. RuntimeService.CreateContainer     app log-shipper: tạo container trong sandbox
11. RuntimeService.StartContainer      app log-shipper: chạy

Sau khi xong, theo quy tắc trên, trên node sẽ có: 1 sandbox + 2 container app (+ 1 container init đã thoát)
  → crictl pods đếm SANDBOX = 1 ; crictl ps đếm CONTAINER đang chạy = 2 ; crictl ps -a thêm 1 container init đã thoát

Container "api" thoát lỗi liên tục, restartPolicy=Always — kubelet đợi lâu dần giữa các lần khởi động lại (trần 5 phút):
lần 1: đợi 10s (tính từ lúc container chết; cộng dồn 10s)
lần 2: đợi 20s (tính từ lúc container chết; cộng dồn 30s)
lần 3: đợi 40s (tính từ lúc container chết; cộng dồn 70s)
lần 4: đợi 80s (tính từ lúc container chết; cộng dồn 150s)
lần 5: đợi 160s (tính từ lúc container chết; cộng dồn 310s)
lần 6: đợi 300s (tính từ lúc container chết; cộng dồn 610s)
lần 7: đợi 300s (tính từ lúc container chết; cộng dồn 910s)
lần 8: đợi 300s (tính từ lúc container chết; cộng dồn 1210s)
Ghi chú: chỉ container được tạo lại trong CÙNG sandbox; Pod không đổi IP. Bỏ qua: thời gian chạy của container, cơ chế reset sau 10 phút chạy ổn.</div>
<p>Ba điều đọc ra từ output. <strong>Một:</strong> việc đầu tiên không phải là chạy container của bạn mà là <code>RunPodSandbox</code> — tạo "sandbox", tức một container <code>pause</code> rất nhỏ giữ các namespace mạng/IPC chung cho cả Pod; đó là lý do các container cùng Pod gọi nhau bằng <code>localhost</code>. <strong>Hai:</strong> init container chạy tuần tự, xong mới tới container chính. <strong>Ba:</strong> khi container chính chết, kubelet tạo lại <em>container</em> trong cùng sandbox (Pod giữ nguyên IP) và chờ lâu dần — 10, 20, 40 giây… trần 5 phút — đó là <code>CrashLoopBackOff</code> bạn đã gặp ở khoá kubernetes, nhìn từ phía kubelet. Chạy <code>crictl</code> ở mục sau, bạn sẽ thấy đúng "1 sandbox + n container" này trên node.</p>
<div class="callout warn"><p><strong>Cho tới khi CNI cài xong, node chưa Ready:</strong> chính runtime (không phải kubelet) gọi plugin CNI khi tạo sandbox. Cụm kubeadm mới <code>init</code> xong mà chưa cài CNI thì node ở <code>NotReady</code> và runtime báo mạng chưa sẵn sàng (cấu hình CNI thường nằm ở <code>/etc/cni/net.d</code>, nhị phân ở <code>/opt/cni/bin</code>). Đó là việc của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> — nhưng giờ bạn đã biết <em>vì sao</em> triệu chứng nằm ở node chứ không phải ở Pod.</p></div>
<h3>6. crictl: lệnh docker của node Kubernetes</h3>
<p>Trên node không có <code>docker</code> (hoặc có mà không thấy gì — Docker và containerd dùng "không gian tên" riêng, container của kubelet nằm ở namespace <code>k8s.io</code> của containerd). Công cụ đúng là <strong><code>crictl</code></strong> (từ dự án cri-tools; cài riêng, kind và nhiều ảnh node có sẵn): nó nói CRI thẳng với runtime, nên thấy đúng cái kubelet thấy. Hướng dẫn chính thức: <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">Debugging Kubernetes nodes with crictl</a>. Cấu hình ổ cắm đặt một lần trong <code>/etc/crictl.yaml</code> (tệp mẫu <code>crictl.yaml</code> trong thư mục bài):</p>
<pre><code class="language-yaml">runtime-endpoint: unix:///run/containerd/containerd.sock
image-endpoint: unix:///run/containerd/containerd.sock
timeout: 10
debug: false</code></pre>
<table><thead><tr><th>Việc cần làm</th><th>Docker (máy nhà / VPS)</th><th>crictl (node Kubernetes)</th></tr></thead><tbody>
<tr><td>Liệt kê container đang chạy</td><td><code>docker ps</code></td><td><code>crictl ps</code> (thêm <code>-a</code> để thấy cả container đã thoát)</td></tr>
<tr><td>Liệt kê <em>Pod</em> (sandbox)</td><td>(không có khái niệm)</td><td><code>crictl pods</code></td></tr>
<tr><td>Xem ảnh trên node</td><td><code>docker images</code></td><td><code>crictl images</code></td></tr>
<tr><td>Đọc log</td><td><code>docker logs &lt;id&gt;</code></td><td><code>crictl logs &lt;id&gt;</code> (<code>--tail=20</code>, <code>-f</code>)</td></tr>
<tr><td>Chui vào container</td><td><code>docker exec -it &lt;id&gt; sh</code></td><td><code>crictl exec -it &lt;id&gt; sh</code></td></tr>
<tr><td>Xem chi tiết</td><td><code>docker inspect</code></td><td><code>crictl inspect &lt;id&gt;</code> (container), <code>crictl inspectp</code> (Pod)</td></tr>
<tr><td>Dừng / xoá</td><td><code>docker stop / rm</code></td><td><code>crictl stop / rm</code> — nhưng kubelet sẽ <em>tạo lại</em> nếu Pod vẫn cần</td></tr>
<tr><td>Tình trạng runtime</td><td><code>docker info</code></td><td><code>crictl info</code> (có điều kiện RuntimeReady, NetworkReady)</td></tr>
<tr><td>Build ảnh, compose</td><td><code>docker build</code>, <code>docker compose</code></td><td><strong>không có</strong> — build ở máy nhà/CI, node chỉ kéo và chạy</td></tr>
</tbody></table>
<p>Hai mẹo dùng hằng ngày. <strong>Lọc theo tên:</strong> <code>crictl ps --name kube-apiserver</code>. <strong>Khi kubectl chết:</strong> apiserver sập thì <code>kubectl logs</code> vô dụng (apiserver là kẻ chuyển lời); lúc đó <code>crictl ps -a</code> rồi <code>crictl logs &lt;id&gt;</code> trên node control plane là cách duy nhất đọc log — kể cả của container vừa chết. Và nhớ rằng <code>crictl stop</code> lên một container của static pod là cách "khởi động lại" kinh điển: kubelet thấy container mất và dựng lại ngay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy <code>crictl</code> không đặt ổ cắm, hoặc không dùng sudo.</strong> Không có <code>/etc/crictl.yaml</code> thì crictl phải dò ổ cắm và có thể báo lỗi kết nối hay cảnh báo; không phải root thì không mở được tệp socket (<code>permission denied</code>). Hai lỗi này trông như "runtime hỏng" nhưng thật ra là thiếu cấu hình hoặc thiếu quyền — gõ <code>sudo crictl --runtime-endpoint unix:///run/containerd/containerd.sock ps</code> để kiểm chứng trước khi kết luận.</p></div>
<div class="callout ok"><p><strong>Cùng một con người, hai công cụ:</strong> <code>ctr -n k8s.io containers ls</code> (công cụ gốc của containerd) và <code>nerdctl</code> (giao diện giống docker cho containerd) cũng nhìn được runtime, nhưng khi gỡ lỗi node thì <code>crictl</code> là lựa chọn quen thuộc vì nó hiểu khái niệm Pod và là công cụ mà tài liệu Kubernetes dùng. Đây là thao tác nền của quản trị viên, hay gặp khi luyện thi và gỡ lỗi; đề cương v1.37 không ghi riêng, nên đừng coi là chắc chắn có trong đề.</p></div>
<h3>7. Static pod: control plane tự chạy chính nó thế nào</h3>
<p>Bây giờ đủ mảnh để giải câu đố lớn: <strong>ai chạy kube-apiserver khi chưa có kube-apiserver?</strong> Trả lời: <em>kubelet, từ một tệp</em>. Cụm kubeadm không tạo Deployment cho apiserver (Deployment cần apiserver để tồn tại!). Thay vào đó <code>kubeadm init</code> <strong>ghi bốn tệp YAML</strong> — <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code> — vào <code>/etc/kubernetes/manifests/</code>, và kubelet (đã chạy sẵn dưới systemd) thấy tệp là chạy. Đó là <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">static pod</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Máy bật, systemd khởi động</span><span class="lz-d">systemd bật containerd và kubelet (cả hai đã <code>enable</code>). Chưa có apiserver nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubelet đọc cấu hình</span><span class="lz-d">Đọc <code>config.yaml</code>: biết <code>staticPodPath</code>, biết socket runtime. Nó không cần apiserver cho việc này.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kubelet thấy 4 tệp YAML</span><span class="lz-d">Mỗi tệp là một Pod (<code>kind: Pod</code>) — kubelet gửi CRI: sandbox, kéo ảnh, tạo và chạy container etcd, apiserver, scheduler, controller-manager.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">etcd lên, apiserver lên</span><span class="lz-d">Các Pod này dùng <code>hostNetwork: true</code> (mạng của chính node) nên không cần CNI — thứ chính nó cũng cần apiserver để cài.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">kubelet nói chuyện được với apiserver</span><span class="lz-d">Dùng <code>/etc/kubernetes/kubelet.conf</code>: đăng ký Node, và tạo <strong>mirror Pod</strong> (Pod phản chiếu) cho từng static pod để <code>kubectl get pods -n kube-system</code> nhìn thấy chúng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Cụm dùng được</span><span class="lz-d">Scheduler và controller-manager (đã chạy từ bước 3) kết nối apiserver; từ đây mọi Pod thường mới đi đường apiserver → scheduler → kubelet.</span></div>
</div>
<p><strong>Bước 5 nhìn kỹ hơn — kubelet lấy chứng chỉ ở đâu?</strong> Trên node control plane do <code>kubeadm init</code> dựng, <code>kubelet.conf</code> có sẵn. Trên worker thì khác: lúc <code>kubeadm join</code>, kubelet chưa có danh tính nào, nên nó dùng <em>bootstrap token</em> (ngắn hạn) trong <code>/etc/kubernetes/bootstrap-kubelet.conf</code> để gọi apiserver và gửi một yêu cầu ký chứng chỉ (CSR). CSR của kubelet được cụm tự duyệt, apiserver trả về chứng chỉ client <code>CN=system:node:&lt;tên node&gt;</code>, kubelet lưu trong <code>/var/lib/kubelet/pki</code> và ghi <code>/etc/kubernetes/kubelet.conf</code> trỏ vào đó; từ đây kubelet dùng <code>kubelet.conf</code>, không dùng token nữa. Về sau <code>rotateCertificates: true</code> khiến kubelet tự xin chứng chỉ mới trước khi cái cũ hết hạn. Đây chính là chứng chỉ bạn kiểm ở demo 05 (mục 8, Phần A). Khi node báo lỗi chứng chỉ (hết hạn, sai CA, <code>rotateCertificates=false</code>), hãy nhìn lại chuỗi này: token hết hạn trước khi join, CSR không được duyệt, hoặc tệp trong <code>pki</code> đã hỏng.</p>
<p>Tại sao thiết kế này đáng giá: <strong>cụm tự khởi động lại sau khi mất điện</strong>, không cần người. Khởi động lại node control plane (duy nhất) là chạy lại đúng sáu bước trên — vài phút sau cụm trở lại, các Pod ứng dụng trên worker tiếp tục như chưa có chuyện. Mô hình "hệ điều hành bật kubelet, kubelet đọc tệp, tệp mô tả cả control plane" cũng chính là lý do <em>sao lưu <code>/etc/kubernetes</code></em> quan trọng gần ngang sao lưu etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>).</p>
<h4>Luật của static pod (theo tài liệu)</h4>
<ul>
<li><strong>Gắn chặt một node.</strong> Tệp nằm trên đĩa node nào thì Pod chạy trên node đó; không scheduler, không di chuyển. Muốn chạy trên node khác, chép tệp sang node khác.</li>
<li><strong>Mirror Pod chỉ để nhìn.</strong> Tên là <code>&lt;tên Pod&gt;-&lt;tên node&gt;</code> (ví dụ <code>kube-apiserver-cp1</code>). <code>kubectl delete pod</code> lên mirror Pod <strong>không</strong> dừng được Pod thật: kubelet dựng lại bản phản chiếu. Muốn dừng, phải xoá/di chuyển <em>tệp</em>.</li>
<li><strong>Không tham chiếu được đối tượng API khác</strong> — ServiceAccount, ConfigMap, Secret… Lý do rất logic: nó phải chạy được khi apiserver (nơi chứa các đối tượng đó) chưa có. Vì vậy manifest của control plane dùng volume <code>hostPath</code> trỏ vào <code>/etc/kubernetes/pki</code> thay vì Secret.</li>
<li><strong>Không có ephemeral container</strong> (<code>kubectl debug</code> kiểu gắn thêm container không dùng được với static pod) và không có controller nào sửa giúp: nếu kubelet là người duy nhất giữ Pod, thì kubelet cũng là người duy nhất khởi động lại nó khi nó chết.</li>
<li><strong>Sửa tệp = tạo lại Pod.</strong> Kubelet thấy nội dung đổi thì dừng container cũ, dựng lại theo nội dung mới. Đó là cách bạn thêm một cờ cho apiserver; cũng là cách một lỗi gõ nhầm làm apiserver không lên nổi.</li>
</ul>
<div class="callout ok"><p><strong>Tự thử trước khi tin:</strong> hai chương trình dưới đây là mô phỏng — chúng đọc chính các tệp YAML trong thư mục bài (<code>manifests/</code> và <code>hong/</code>). Chương trình 03 kiểm các luật "kind phải là Pod, không tham chiếu ConfigMap/Secret/ServiceAccount"; chương trình 04 diễn lại vòng đời (tạo, xoá mirror Pod, sửa ảnh, di chuyển tệp). Cả hai <strong>không phải kubelet thật</strong>: bỏ qua kéo ảnh, probe, thời gian dừng container và cơ chế theo dõi tệp bằng sự kiện hệ điều hành (kubelet thật có thể phản ứng sớm hơn chu kỳ quét 20 giây trong mô hình).</p></div>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/03-static-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ kiểm tĩnh cho thư mục static pod; chỉ đọc YAML bằng js-yaml

== manifests/static-web.yaml: Pod/web-check
  ✓ hợp lệ theo các quy tắc trên

== hong/configmap.yaml: Pod/web-conf
  ✗ volume "conf" dùng configMap: tham chiếu ConfigMap — không được (dùng hostPath hoặc ghi cấu hình vào ảnh)

== hong/deployment.yaml: Deployment/web-dep
  ✗ kind=Deployment: kubelet chỉ chạy được Pod từ thư mục này; Deployment/ReplicaSet cần controller-manager mà static pod không đi qua đó

== hong/khong-ten-latest.yaml: Pod/(không tên)
  ✗ thiếu metadata.name
  ⚠ ảnh "nginx" không ghim tag: ngầm là :latest — hôm nay và tuần sau có thể là hai ảnh khác nhau

== hong/serviceaccount-secret.yaml: Pod/web-sa
  ✗ serviceAccountName=labflow-sa: static pod không tham chiếu được ServiceAccount
  ✗ imagePullSecrets=ghcr-pull: tham chiếu Secret — không được
  ✗ env DB_PASSWORD lấy từ Secret "db": không được

tổng: 6 lỗi chặn</div>
<p>Ba tệp lỗi đầu là những cái bẫy người ta thật sự dính: dán một Deployment vào thư mục manifest (kubelet chỉ hiểu Pod), dùng ConfigMap cho cấu hình (không có apiserver thì không có ConfigMap), và quen tay gắn ServiceAccount/Secret của Pod thường. Tệp thứ tư (không tên, ảnh không tag) cho thấy một cảnh báo mềm: ảnh không ghim phiên bản là mầm bệnh cho mọi loại Pod.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/04-static-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — staticPodPath=/etc/kubernetes/manifests, fileCheckFrequency=20s (đọc từ kubelet-config.yaml)
tên mirror Pod = &lt;tên Pod&gt;-&lt;tên node&gt; = web-check-w1

t=  5s  [bạn] bạn chép static-web.yaml (nginx:1.27) vào thư mục
t= 20s  [kubelet] quét: tệp mới → tạo Pod web-check, ảnh nginx:1.27; tạo mirror Pod
t= 50s  [bạn] bạn gõ: kubectl delete pod web-check-w1
t= 50s  mirror Pod biến mất khỏi kubectl get pods…
t= 60s  [kubelet] Pod thật vẫn chạy → dựng lại mirror Pod (xoá bằng kubectl không giết được static pod)
t= 70s  [bạn] bạn sửa tệp: ảnh nginx:1.27 → nginx:1.28
t= 80s  [kubelet] quét: nội dung đổi (nginx:1.27 → nginx:1.28) → dừng container cũ, tạo lại với ảnh mới
t=130s  [bạn] bạn chuyển tệp ra khỏi thư mục (mv)
t=140s  [kubelet] quét: tệp biến mất → dừng Pod web-check, xoá mirror Pod

cuối: Pod chạy=không, mirror Pod=không
độ trễ tối đa từ lúc bạn đổi tệp tới lúc kubelet phản ứng (theo mô hình quét định kỳ): 20s</div>
<p>Chú ý dòng <code>t= 50s</code>–<code>t= 60s</code>: bạn xoá mirror Pod, nó biến mất khỏi <code>kubectl get pods</code>, rồi kubelet dựng lại bản phản chiếu vì Pod thật không hề dừng (con số 60s là của mô hình, không phải cam kết của kubelet). Và dòng <code>t=130s</code>: <code>mv</code> tệp ra khỏi thư mục là cách <em>chính thức</em> để dừng một thành phần control plane — quen thuộc khi bạn cần tạm tắt scheduler để thử nghiệm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>), hay dừng etcd trước khi khôi phục (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</p>
<h4>Static pod hay DaemonSet?</h4>
<table><thead><tr><th>Tiêu chí</th><th>Static pod</th><th>DaemonSet</th></tr></thead><tbody>
<tr><td>Ai tạo</td><td>kubelet, từ tệp trên node</td><td>daemonset controller (trong controller-manager), qua apiserver</td></tr>
<tr><td>Cần apiserver sống</td><td><strong>Không</strong> — chạy được khi chưa có cụm</td><td>Có</td></tr>
<tr><td>Nhìn bằng kubectl</td><td>Mirror Pod (chỉ đọc)</td><td>Đối tượng DaemonSet thật + Pod thật</td></tr>
<tr><td>Sửa / xoá</td><td>Sửa hoặc xoá tệp <em>trên từng node</em></td><td><code>kubectl edit / delete</code> một lần cho mọi node</td></tr>
<tr><td>Cập nhật cuốn chiếu</td><td>Không có — bạn tự điều phối (hoặc kubeadm làm)</td><td>Có (<code>rollingUpdate</code>)</td></tr>
<tr><td>ConfigMap / Secret / ServiceAccount</td><td>Không dùng được</td><td>Dùng bình thường</td></tr>
<tr><td>Dùng cho</td><td>Thành phần <em>nền</em> của chính cụm: etcd, apiserver, scheduler, controller-manager</td><td>Tác nhân mỗi node <em>trên</em> cụm: kube-proxy, CNI, agent log/giám sát</td></tr>
</tbody></table>
<p>Quy tắc ngón tay cái: <strong>thứ gì phải chạy trước khi apiserver tồn tại thì là static pod; mọi thứ còn lại là DaemonSet/Deployment.</strong> Bạn <em>hầu như không bao giờ</em> tự viết static pod cho ứng dụng; bạn đọc, sửa và đôi khi tạm di chuyển những static pod của control plane — và tự tạo một static pod đơn giản là bài tập tốt để chứng minh bạn hiểu cơ chế. Đây là thao tác nền của quản trị viên và hay gặp khi luyện thi/gỡ lỗi; đề cương v1.37 không ghi riêng, nên đừng coi là chắc chắn có trong đề.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa <code>kube-apiserver.yaml</code> trực tiếp trong thư mục manifest mà không giữ bản sao.</strong> Gõ nhầm một cờ, kubelet dựng lại apiserver với cờ sai, apiserver không lên, và <code>kubectl</code> chết đúng lúc bạn cần nó để sửa. Làm như sau: (1) <code>cp</code> tệp ra <em>ngoài</em> thư mục manifest (một bản sao nằm trong thư mục manifest cũng bị kubelet đọc!); (2) sửa; (3) nếu sau vài chục giây apiserver không lên, dùng <code>crictl ps -a</code> + <code>crictl logs</code> đọc lỗi và chép bản sao quay lại. <code>kubeadm upgrade</code> cũng tự giữ bản sao manifest cũ trong một thư mục dưới <code>/etc/kubernetes/tmp</code> (tên kèm mốc giờ) — kiểm trên máy bạn sau lần nâng cấp ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>.</p></div>
<h3>8. Chạy thử từng bước</h3>
<p>Bốn chương trình 01, 02, 03, 04 bạn đã chạy ở các mục trên (chạy thật trên máy bạn: Node 22+, Mac/Windows/Linux, từ thư mục gốc của khoá: <code>node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code> … <code>04-static-vong-doi.mjs</code>). Còn lại hai phần: một demo <strong>openssl chạy thật</strong>, và các lệnh <strong>trên cụm kind của bạn</strong> (dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; node của kind là container Docker có systemd, containerd và kubelet thật nên làm được mọi thứ dưới đây — các lệnh giống hệt trên 3 máy ảo kubeadm ở Chương 2).</p>
<h4>Phần A — Chứng chỉ client của kubelet (chạy thật bằng openssl)</h4>
<p>Mỗi kubelet chứng minh danh tính với apiserver bằng một chứng chỉ client có <code>CN=system:node:&lt;tên node&gt;</code> và <code>O=system:nodes</code> — định danh mà <em>Node authorizer</em> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>) dùng để giới hạn kubelet chỉ đụng được vào đối tượng của <em>node mình</em>. Chương trình 05 dựng một CA nhỏ, cấp đúng loại chứng chỉ đó và kiểm chuỗi tin cậy. <strong>Đây là openssl thật nhưng CA tự dựng</strong> — không phải CA của một cụm nào; đường dẫn và hạn của chứng chỉ kubeadm thật chỉ ghi theo tài liệu.</p>
<pre><code class="language-bash">node chay/cka-1-5-kubelet-cri/05-chung-chi-kubelet.mjs</code></pre>
<div class="out">CHẠY THẬT bằng openssl OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026) — chứng chỉ client của kubelet trên node w1 (CA do script này tự dựng, không phải CA của cụm nào)
subject=O=system:nodes, CN=system:node:w1
issuer=CN=kubernetes-ca
notBefore=Dec  9 15:52:49 2026 GMT
notAfter=Dec  9 15:52:49 2027 GMT
extendedKeyUsage: X509v3 Extended Key Usage: | TLS Web Client Authentication
còn khoảng 365 ngày kể từ lúc chạy (một lần chạy; hạn cấp ở trên là 365 ngày — cùng cỡ với chứng chỉ do kubeadm sinh)

kiểm với đúng CA của cụm : tmp/pki-1-5/kubelet-client.crt: OK
kiểm với một CA khác      : LỖI: O=system:nodes, CN=system:node:w1 / error 20 at 0 depth lookup: unable to get local issuer certificate</div>
<p>Đo trên máy soạn (macOS arm64, OpenSSL 4.1.0, một lần chạy — ngày giờ trên máy bạn sẽ khác). Ba điều: (1) <code>subject</code> mang đúng tên node — nên chứng chỉ của <code>w1</code> không dùng được để đóng vai <code>w2</code>; (2) <code>TLS Web Client Authentication</code> nghĩa là chứng chỉ này chỉ dùng để <em>là khách</em>, không để làm máy chủ; (3) dòng cuối: cùng một chứng chỉ, kiểm với CA lạ thì thất bại — đây chính là gốc của lỗi <code>x509: certificate signed by unknown authority</code> khi một node join nhầm cụm hoặc <code>ca.crt</code> bị thay. Kubelet tự xoay (rotate) chứng chỉ client trong <code>/var/lib/kubelet/pki</code> trước khi hết hạn khi <code>rotateCertificates</code> bật — chi tiết hạn 1 năm và <code>kubeadm certs</code> ở Chương 5.</p>
<h4>Phần B — Trên cụm kind của bạn (lệnh cho người học — không chạy ở máy soạn)</h4>
<p><strong>B1. Nhìn vào bên trong một node control plane</strong></p>
<pre><code class="language-bash">docker exec -it labflow-control-plane bash
# --- từ đây là BÊN TRONG node control plane (một container Docker chạy systemd) ---
systemctl status kubelet --no-pager | head -n 5
systemctl cat kubelet --no-pager | head -n 20
grep -E 'staticPodPath|cgroupDriver|rotateCertificates' /var/lib/kubelet/config.yaml
ls -l /etc/kubernetes/manifests
crictl pods | head
crictl ps | grep -E 'kube-apiserver|etcd'
crictl info | grep -E -A2 'RuntimeReady|NetworkReady'
exit</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>systemctl status</code> cho kubelet ghi <code>active (running)</code>; <code>systemctl cat</code> hiện tệp unit cùng drop-in có <code>ExecStart</code> với <code>--config=/var/lib/kubelet/config.yaml</code> và <code>--kubeconfig</code>; <code>config.yaml</code> có dòng <code>staticPodPath: /etc/kubernetes/manifests</code> (và một giá trị <code>cgroupDriver</code> — ghi lại); thư mục manifests có bốn tệp <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>; <code>crictl pods</code> liệt kê các sandbox với tên dạng <code>kube-apiserver-&lt;tên node&gt;</code>; <code>crictl info</code> có <code>RuntimeReady</code> và <code>NetworkReady</code> đều <code>true</code>. <strong>Đạt khi:</strong> bạn chỉ ra được đủ năm thứ — unit, <code>config.yaml</code>, thư mục manifests, sandbox của apiserver, và hai điều kiện runtime — trên chính node đó. Nếu <code>crictl</code> than thiếu endpoint, thêm <code>--runtime-endpoint unix:///run/containerd/containerd.sock</code>.</p></div>
<p><strong>B2. Tạo static pod trên worker, xoá mirror Pod, rồi xoá tệp</strong> (dùng tệp <code>manifests/static-web.yaml</code> của bài; tên mirror Pod là <code>web-check-</code> cộng tên node, ở kind là <code>labflow-worker</code>):</p>
<pre><code class="language-bash">docker exec -it labflow-worker bash
grep staticPodPath /var/lib/kubelet/config.yaml
cat &gt; /etc/kubernetes/manifests/web-check.yaml &lt;&lt;'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: web-check
  namespace: default
  labels:
    role: static-demo
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
EOF
exit

kubectl get pod web-check-labflow-worker -o wide
kubectl get pod web-check-labflow-worker -o yaml | grep -E 'config.(source|mirror)'
kubectl delete pod web-check-labflow-worker
kubectl get pod web-check-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/web-check.yaml
kubectl get pod web-check-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau vài chục giây (kéo ảnh nginx) <code>kubectl get pod web-check-labflow-worker -o wide</code> cho <code>READY 1/1</code>, <code>STATUS Running</code>, cột NODE là <code>labflow-worker</code>; <code>grep</code> hiện hai chú thích (annotation) <code>kubernetes.io/config.source</code> (giá trị <code>file</code>) và <code>kubernetes.io/config.mirror</code>; sau <code>kubectl delete pod</code> lệnh báo đã xoá nhưng <code>get pod</code> ngay sau đó vẫn thấy Pod (có thể thoáng biến mất rồi hiện lại — kubelet dựng lại mirror Pod); chỉ sau khi <code>rm</code> tệp, trong chừng một phút Pod mới biến hẳn và <code>get pod</code> báo <code>NotFound</code>. <strong>Đạt khi:</strong> bạn tự chứng kiến Pod sống sót sau <code>kubectl delete</code> và chỉ chết khi tệp biến mất.</p></div>
<p><strong>B3. Làm chết runtime của một worker và đọc triệu chứng</strong></p>
<pre><code class="language-bash">docker exec labflow-worker systemctl stop containerd
kubectl get nodes -w            # Ctrl+C khi thấy trạng thái đổi
docker exec labflow-worker journalctl -u kubelet -n 20 --no-pager
docker exec labflow-worker systemctl start containerd
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi dừng containerd, <code>labflow-worker</code> chuyển từ <code>Ready</code> sang <code>NotReady</code> (có thể mất từ vài chục giây tới vài phút); log của kubelet có dòng than không kết nối được tới runtime — thường nhắc tới <code>containerd.sock</code> (câu chữ khác nhau theo phiên bản); sau <code>systemctl start containerd</code> node quay về <code>Ready</code>. <strong>Đạt khi:</strong> bạn nói được "kubelet vẫn chạy, nhưng runtime chết ⇒ node NotReady" và chỉ ra dòng log làm bằng chứng.</p></div>
<p><strong>B4. "Khởi động lại" apiserver bằng crictl</strong></p>
<pre><code class="language-bash">docker exec labflow-control-plane crictl ps --name kube-apiserver
docker exec labflow-control-plane sh -c 'crictl stop $(crictl ps -q --name kube-apiserver)'
kubectl get pods -n kube-system | grep apiserver</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in một dòng container <code>kube-apiserver</code> ở trạng thái <code>Running</code>; sau lệnh <code>crictl stop</code>, <code>kubectl</code> có thể báo lỗi kết nối trong ít giây rồi hoạt động lại; mirror Pod <code>kube-apiserver-&lt;tên node&gt;</code> trở lại <code>Running</code> và cột <code>RESTARTS</code> tăng thêm 1 — kubelet đã dựng lại container. <strong>Đạt khi:</strong> bạn không phải chạy lệnh "start" nào mà apiserver vẫn tự sống lại.</p></div>
<h3>9. Hỏng theo bốn cách — và những chuyện có thật</h3>
<p>Bốn nhóm triệu chứng bạn sẽ gặp trên node. Câu chữ của log đổi theo phiên bản, nên bảng dưới chỉ cho <em>hướng</em>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> đi sâu vào từng ca.</p>
<table><thead><tr><th>Triệu chứng</th><th>Tầng nghi ngờ</th><th>Lệnh đầu tiên</th><th>Nguyên nhân hay gặp</th></tr></thead><tbody>
<tr><td>Node <code>NotReady</code>; <code>systemctl status kubelet</code> là failed hoặc auto-restart liên tục</td><td>kubelet (cấu hình, quyền, phụ thuộc)</td><td><code>journalctl -u kubelet -n 50 --no-pager</code></td><td>swap đang bật (mặc định kubelet từ chối chạy), tệp <code>config.yaml</code> sai cú pháp hoặc sai đường dẫn, sai socket runtime, chứng chỉ client hết hạn</td></tr>
<tr><td>Node <code>NotReady</code> nhưng kubelet đang <code>active (running)</code></td><td>runtime hoặc mạng Pod</td><td><code>systemctl status containerd</code>; <code>crictl info</code></td><td>containerd chết/treo; <code>NetworkReady=false</code> do chưa có CNI hoặc CNI hỏng; nghẽn khiến kubelet báo "PLEG is not healthy" (PLEG — Pod Lifecycle Event Generator: bộ phận của kubelet theo dõi trạng thái container qua runtime; báo không khoẻ nghĩa là runtime hoặc node đang nghẽn, kubelet không đọc kịp)</td></tr>
<tr><td><code>kubectl</code> báo connection refused tới cổng 6443</td><td>static pod apiserver</td><td><code>ls /etc/kubernetes/manifests</code>; <code>crictl ps -a</code>; <code>crictl logs &lt;id&gt;</code></td><td>sửa manifest sai cờ/đường dẫn chứng chỉ; etcd không lên (apiserver sống phụ thuộc etcd); chứng chỉ hết hạn</td></tr>
<tr><td>Pod kẹt <code>ContainerCreating</code> hoặc <code>ImagePullBackOff</code></td><td>runtime kéo ảnh / CNI cấp mạng</td><td><code>kubectl describe pod</code>; <code>crictl images</code>; <code>journalctl -u containerd</code></td><td>sai tên/tag ảnh, kho ảnh riêng thiếu thông tin đăng nhập (<code>imagePullSecrets</code>), CNI chưa sẵn sàng, đĩa đầy</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đã <code>swapoff -a</code> rồi mà khởi động lại thì node lại NotReady".</strong> <code>swapoff -a</code> chỉ tắt swap <em>đến lần khởi động sau</em>; dòng swap trong <code>/etc/fstab</code> (hoặc một unit swap) bật nó lại, kubelet từ chối chạy khi thấy swap, và node biến mất khỏi cụm sau mỗi lần reboot. Tắt vĩnh viễn bằng cách sửa <code>/etc/fstab</code> (bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3</a>), rồi kiểm sau một lần reboot thử — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> làm kỹ chuyện này.</p></div>
<h4>Hai chuyện có thật, và những gì rút ra được</h4>
<ul>
<li><strong>Dockershim bị gỡ ở Kubernetes 1.24.</strong> Bản này làm vỡ những thứ "ngầm" dựa vào Docker trên node: DaemonSet gắn <code>/var/run/docker.sock</code> để đọc container (agent log, giám sát, công cụ build), script bảo trì gọi <code>docker ps</code> trên node, hoặc runbook ghi toàn lệnh docker. Trang chính thức <em>Check whether dockershim removal affects you</em> hướng dẫn tìm các workload như vậy trước khi nâng cấp. Bài học: <strong>danh sách "ai đang phụ thuộc vào thứ sắp bị gỡ" phải làm trước khi nâng cấp, không phải sau</strong> — thêm một lý do để đọc release notes mỗi bản minor (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>). (Cũng bản 1.24 đó là bản Reddit nâng từ 1.23 ngày 14/03/2023 và trả giá vì nhãn <code>node-role.kubernetes.io/master</code> không còn — chuyện đã kể ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">bài 1.4</a>.)</li>
<li><strong>Datadog, 08/03/2023:</strong> một bản vá của <code>systemd</code> trên node ảnh hưởng tới các route do Cilium quản lý — kể lại trong <a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">bài hậu kiểm của chính Datadog</a>. Chi tiết xin đọc bài gốc; điều rút ra cho bài này ở mức đủ chắc: <strong>kubelet và containerd không đứng một mình — chúng nằm trên một hệ điều hành có gói cập nhật riêng.</strong> Cập nhật tự động (<code>unattended-upgrades</code>) trên node có thể đổi hành vi của thứ nằm dưới Kubernetes; vì vậy tài liệu cài kubeadm hướng dẫn <code>apt-mark hold kubelet kubeadm kubectl</code> để ba gói này không tự nâng phiên bản ngoài kế hoạch.</li>
</ul>
<h4>Góc kẻ xấu: ba cửa vào quanh kubelet</h4>
<ul>
<li><strong>Thư mục manifests là cửa hậu nếu có quyền root trên node.</strong> Ai ghi được một tệp vào <code>/etc/kubernetes/manifests</code> thì kubelet chạy ngay một Pod — kể cả Pod có đặc quyền gắn cả ổ đĩa của node — <em>mà không đi qua cổng tạo Pod của apiserver</em>: container đã chạy rồi, apiserver chỉ thấy bản phản chiếu. Phòng: quyền root trên node chỉ cho người cần (bastion, ghi lại phiên SSH), quyền tệp chặt (bộ tiêu chuẩn CIS Kubernetes Benchmark yêu cầu tệp manifest control plane thuộc root với quyền 600 hoặc chặt hơn), giám sát thay đổi tệp, và so danh sách static pod mong đợi với thực tế.</li>
<li><strong>API của kubelet (cổng 10250).</strong> Nếu cấu hình cho phép <code>anonymous</code> và <code>authorization.mode: AlwaysAllow</code> (đúng hai thiết lập mà chương trình 01 cảnh báo), ai chạm được cổng đó có thể đọc log và <em>chạy lệnh trong container</em>. Mặc định của kubeadm an toàn (anonymous tắt, phân quyền Webhook) — việc của bạn là không hạ chúng xuống "cho tiện", và giữ cổng 10250 chỉ mở cho apiserver (bảng cổng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">1.1</a>).</li>
<li><strong>Gắn <code>docker.sock</code> vào container</strong> (trên cụm còn dùng Docker/cri-dockerd): ai điều khiển được socket đó điều khiển được cả node. Cụm containerd có socket tương tự; nguyên tắc như nhau — không gắn socket runtime vào Pod ứng dụng. Sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (các bài đang soạn).</li>
</ul>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy trên <strong>một</strong> VPS, bằng Docker Compose. Nếu đặt cạnh nhau, mỗi thứ ở bài này đều có "người anh em" mà bạn đã tự vận hành:</p>
<table><thead><tr><th>Trên node Kubernetes</th><th>Trên VPS của cuongthai.com</th><th>Khác biệt đáng chú ý</th></tr></thead><tbody>
<tr><td>systemd bật kubelet + containerd</td><td>systemd bật <code>docker.service</code></td><td>Cùng mẫu "OS bật người giám sát". Kubelet đọc danh sách mong muốn từ cụm; Docker đọc từ trạng thái container + <code>restart:</code> trong compose.</td></tr>
<tr><td>kubelet khởi động lại container hỏng (10s, 20s, 40s… trần 5 phút)</td><td>Chính sách <code>restart: unless-stopped</code></td><td>Cả hai lùi dần để khỏi "đập" vào lỗi; kubelet còn chạy probe và báo trạng thái về cụm.</td></tr>
<tr><td>kubelet ra lệnh containerd kéo ảnh (<code>PullImage</code>)</td><td>Script <code>deploy-nha.sh</code>: VPS kéo ảnh từ GHCR rồi tráo container</td><td>Cả hai đều "build ở nơi khác, nơi chạy chỉ kéo". Trên node không có <code>docker build</code> — đúng thiết kế đó.</td></tr>
<tr><td><code>crictl ps</code>, <code>crictl logs</code></td><td><code>docker ps</code>, <code>docker logs</code></td><td>Cùng thao tác; crictl thêm khái niệm <em>Pod</em> (sandbox).</td></tr>
<tr><td>Dọn ảnh/container thừa: kubelet tự làm khi đĩa vượt ngưỡng (mặc định 85% rồi dọn xuống 80%, theo cấu hình <code>imageGCHighThresholdPercent</code>/<code>imageGCLowThresholdPercent</code>)</td><td>Job dọn đĩa hằng tuần bằng GitHub Actions cron</td><td>Kubelet dọn <em>liên tục</em> nhưng chỉ ảnh/container do nó quản; không dọn cache build hay log của thứ khác trên đĩa.</td></tr>
</tbody></table>
<p>Nhớ lại sự cố <strong>18/08/2026</strong>: một lần deploy chết vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB. Trên node Kubernetes, kubelet có hai lớp chống: dọn ảnh khi đĩa đầy (như bảng) và <em>đuổi Pod</em> khi một ngưỡng như <code>nodefs.available</code> bị vi phạm (mặc định theo trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">node-pressure eviction</a>; node báo điều kiện <code>DiskPressure</code>). Nhưng bài học thật nằm chỗ khác: thứ giết bạn hôm đó là <em>build trên chính VPS</em>, và kubelet không ngăn được ai build trên node. Cách của cuongthai.com — build ở máy nhà, VPS chỉ kéo — chính là cách mọi cụm nghiêm túc làm: node chỉ chạy, không build.</p>
<p>Và sự cố <strong>18/08/2026</strong> thứ hai — ảnh dựng nhầm Dockerfile, build xanh, tráo xanh, rồi API chết 502 khoảng bảy phút. Tương đương trên Kubernetes ở tầng <em>ứng dụng</em>: readiness probe + rolling update giữ Pod cũ cho tới khi Pod mới sẵn sàng (bài kubernetes đã học). Nhưng ở tầng <em>static pod</em> của control plane <strong>không có rolling update</strong>: sửa nhầm manifest apiserver là thay ngay. Đó là lý do mục 7 dặn "giữ bản sao ngoài thư mục manifest" và lý do kubeadm nâng cấp control plane từng nút một có sao lưu.</p>
<div class="note-ct"><p><strong>Khi nào mới đáng dùng cơ chế này?</strong> Với một VPS, bốn container, một người vận hành, <code>systemd + Docker + restart policy + script deploy</code> là đủ — và đơn giản hơn nhiều: không phải nuôi kubelet, containerd, CNI, chứng chỉ cụm. Kubelet + CRI đáng giá khi bạn có <em>nhiều máy</em> cần được coi như một khối: lập lịch Pod tự động sang máy còn chỗ, node chết thì Pod được dời, nâng cấp từng máy mà dịch vụ không dừng. Khi đó một công ty hoặc dùng cụm managed (nhà cung cấp lo control plane, bạn vẫn lo node) hoặc tự quản trị bằng kubeadm — với đủ người, đủ runbook (xem khoá kubernetes, bài 0.9 "khi nào không cần").</p></div>
<h3>11. Ở công ty làm thế nào</h3>
<p>Trong dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông — nói ở mức định tính, vì dữ liệu và hạ tầng nằm trong mạng của họ), phần node thường được làm như sau; intern DevOps tuần đầu có thể chưa được đụng, nhưng sẽ được đọc runbook và chạy lệnh chỉ-đọc:</p>
<ul>
<li><strong>Node dựng từ một "ảnh vàng" hoặc bằng công cụ cấu hình</strong> (Packer/cloud-init/Ansible — xem khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>, bài đang soạn): phiên bản kubelet, containerd, <code>crictl</code> được ghim; ba gói kubelet/kubeadm/kubectl bị "hold" để không tự nâng. Không ai SSH vào sửa tay rồi quên.</li>
<li><strong>Cấu hình kubelet nằm trong Git</strong> (phần <code>KubeletConfiguration</code> của tệp kubeadm — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), mọi thay đổi qua merge request và change request. Thay đổi đụng <code>/etc/kubernetes/manifests</code> trên control plane được coi là thay đổi lớn: có giờ làm việc, có người thứ hai xem, có kế hoạch quay lui.</li>
<li><strong>Runbook "node NotReady"</strong> theo đúng thứ tự bảng ở mục 9: <code>kubectl describe node</code> (điều kiện + sự kiện) → <code>systemctl status kubelet containerd</code> → <code>journalctl -u kubelet</code> → <code>crictl info/ps</code> → đĩa/bộ nhớ/swap/chứng chỉ. Người trực chạy lệnh chỉ-đọc trước; thao tác ghi cần xác nhận.</li>
<li><strong>Hardening node:</strong> anonymous tắt và phân quyền Webhook cho kubelet, cổng 10250 chỉ mở cho control plane, quyền tệp manifest theo CIS Kubernetes Benchmark, quyền SSH/root qua bastion có ghi phiên; <code>rotateCertificates</code> bật và có cảnh báo trước khi chứng chỉ hết hạn (Chương 5).</li>
<li><strong>Giám sát:</strong> kubelet xuất số liệu (metrics) ở cổng 10250; đội thu bằng Prometheus (khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>) và cảnh báo khi node <code>NotReady</code>, <code>DiskPressure</code>, hoặc số lần khởi động lại kubelet tăng bất thường.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> control plane — kể cả cách nó tự chạy — do nhà cung cấp lo, bạn không thấy static pod của apiserver. Nhưng <em>worker node vẫn chạy kubelet + containerd</em>, và đội vẫn lo: chọn/nâng cấp ảnh node, drain khi nâng cấp, cấu hình kubelet cho phép ở nhóm node, dung lượng đĩa node. Biết bài này giúp bạn đọc được lời nhắn lỗi của nhóm node thay vì chỉ "bấm nâng cấp" (EKS sẽ học ở khoá AWS DevOps Pro, đang soạn).</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ dưới đây do khoá tự soạn để luyện phản xạ; chúng không phải đề thật và không ngụ ý đề thi có dạng này. Làm trên ba máy ảo ở Chương 2 (hoặc đọc trước và thử ở bài 2.2 khi đã có cụm kubeadm). Mỗi tác vụ có giờ gợi ý; hãy tự bấm giờ.</p>
<p><strong>Tác vụ 1 (gợi ý 6 phút).</strong> Trên node worker <code>w1</code>, tạo một static pod tên <code>web-check</code>, ảnh <code>nginx:1.27</code>, namespace <code>default</code>, nhãn <code>role=static-demo</code>. Xác nhận mirror Pod <code>web-check-w1</code> ở trạng thái Running trên đúng node <code>w1</code>. Sau đó xoá <em>static pod</em> (không chỉ mirror Pod).</p>
<pre><code class="language-bash"># Trên máy có kubectl + kubeconfig (ví dụ cp1): sinh khung Pod
kubectl run web-check --image=nginx:1.27 --labels=role=static-demo --dry-run=client -o yaml &gt; web-check.yaml

# Vào w1, tìm thư mục static pod, ghi tệp vào đó
ssh w1
sudo grep staticPodPath /var/lib/kubelet/config.yaml
sudo tee /etc/kubernetes/manifests/web-check.yaml    # dán nội dung web-check.yaml, Ctrl+D
exit

# Kiểm tra
kubectl get pod web-check-w1 -o wide

# Xoá static pod THẬT: xoá tệp
ssh w1 sudo rm /etc/kubernetes/manifests/web-check.yaml
kubectl get pod web-check-w1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên 3 máy ảo kubeadm ở Chương 2 (chưa có thì đọc trước), cần thấy:</strong> <code>kubectl run … --dry-run=client -o yaml</code> in ra một Pod mà không tạo gì; <code>grep</code> in dòng <code>staticPodPath: /etc/kubernetes/manifests</code>; sau khi tệp được ghi, trong chừng một phút <code>kubectl get pod web-check-w1 -o wide</code> cho <code>STATUS Running</code> và NODE là <code>w1</code>; sau khi xoá tệp, <code>get pod</code> báo <code>NotFound</code>. Lưu ý: <code>kubectl run</code> cần kết nối được tới cụm để hoàn tất, nên chạy nó ở máy có kubeconfig, không phải trên máy soạn. <strong>Đạt khi:</strong> mirror Pod có đuôi <code>-w1</code>, Running, rồi biến mất sau khi xoá tệp; không có Pod nào tên <code>web-check</code> (không đuôi) trong namespace <code>default</code>.</p></div>
<p><strong>Tác vụ 2 (gợi ý 8 phút).</strong> <code>kubectl get nodes</code> cho thấy <code>w2</code> ở trạng thái <code>NotReady</code>. Tìm nguyên nhân trên chính <code>w2</code> và đưa node về <code>Ready</code>. (Để tập, bạn tự gây lỗi trước bằng <code>sudo systemctl stop containerd</code> hoặc bật swap — đừng nhìn trước.)</p>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w2 | grep -A8 Conditions

ssh w2
systemctl status kubelet --no-pager | head -n 15
sudo journalctl -u kubelet -n 30 --no-pager
systemctl status containerd --no-pager | head -n 5
swapon --show
sudo grep -E 'staticPodPath|cgroupDriver' /var/lib/kubelet/config.yaml

# Ví dụ cách sửa, tuỳ nguyên nhân tìm thấy:
sudo systemctl start containerd        # nếu runtime đang dừng
sudo swapoff -a                         # nếu swap bật (nhớ sửa /etc/fstab để bền)
sudo systemctl restart kubelet
exit
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên 3 máy ảo kubeadm ở Chương 2 (chưa có thì đọc trước), cần thấy:</strong> <code>describe node</code> hiện các điều kiện (Conditions) với <code>Ready</code> là <code>False</code> hoặc <code>Unknown</code> kèm một thông điệp; <code>systemctl status</code> cho biết kubelet hoặc containerd đang dừng/lỗi; <code>journalctl</code> nêu lý do (ví dụ swap hoặc không nối được runtime); sau khi sửa, <code>kubectl get nodes</code> cho <code>w2</code> trở lại <code>Ready</code> (có thể cần chờ tới vài chục giây). <strong>Đạt khi:</strong> bạn nói được <em>một câu</em> nguyên nhân gốc ("kubelet chạy nhưng containerd dừng", hoặc "kubelet từ chối chạy vì swap") và <code>w2</code> là <code>Ready</code> sau khi sửa.</p></div>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "kubelet là gì và nó chạy ở đâu?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> kubelet là tác nhân chạy trên <strong>mỗi node</strong>, đăng ký node với apiserver, nhận danh sách Pod cần chạy và bảo container runtime tạo/xoá container cho khớp, rồi báo trạng thái về. Nó là <strong>dịch vụ systemd</strong>, không phải Pod, vì chính nó là thứ chạy Pod — nếu nó là Pod thì không ai chạy nó.</li>
<li><em>Đào sâu:</em> "kubelet chết thì container có chết không?" — Không, container là tiến trình dưới runtime; nhưng node không được quản lý nữa và sau một lúc bị đánh dấu NotReady.</li>
<li><em>Lỗi hay gặp:</em> nói kubelet "chạy trong container/Pod"; hoặc nhầm kubelet với kube-proxy.</li>
</ul>
<p><strong>Câu 2 (fresher) — "Kubernetes bỏ Docker rồi, vậy ảnh Docker của tôi còn chạy không? Trên node xem container bằng gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Còn chạy: ảnh theo chuẩn OCI nên containerd chạy được. Cái bị gỡ ở 1.24 là <strong>dockershim</strong> — đoạn mã trong kubelet nói chuyện với Docker. Kubelet giờ nói <strong>CRI</strong> với containerd (hoặc CRI-O). Trên node dùng <code>crictl ps/pods/logs/inspect</code> thay <code>docker</code>.</li>
<li><em>Đào sâu:</em> "CRI là gì, vì sao tách ra?" — một giao diện gRPC qua ổ cắm Unix để kubelet không phụ thuộc runtime cụ thể; runtime nào thực hiện đủ thì cắm vào được.</li>
<li><em>Lỗi hay gặp:</em> "Kubernetes không còn chạy Docker image"; hoặc cho rằng phải build lại ảnh.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "Static pod là gì? Khác DaemonSet thế nào? Xoá mirror Pod thì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Là Pod do kubelet tự chạy từ tệp trong <code>staticPodPath</code> trên node, không qua scheduler hay controller; apiserver chỉ thấy một mirror Pod chỉ-đọc. Xoá mirror Pod không dừng được Pod thật — phải xoá tệp. Khác DaemonSet: static pod chạy được khi chưa có apiserver nên dùng cho control plane; không tham chiếu được ConfigMap/Secret/ServiceAccount; DaemonSet quản qua API và cập nhật cuốn chiếu.</li>
<li><em>Đào sâu:</em> "Vì sao static pod không dùng được ConfigMap/Secret?" — vì chúng là đối tượng của apiserver, mà static pod phải chạy được trước khi apiserver có; nên control plane dùng <code>hostPath</code>.</li>
<li><em>Lỗi hay gặp:</em> trả lời "dùng <code>kubectl delete pod</code> để xoá"; hoặc nhầm static pod với Pod có <code>nodeName</code> đặt tay (Pod đó vẫn qua apiserver).</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "kubeadm init xong, control plane khởi động thế nào khi apiserver chưa tồn tại? Node control plane (duy nhất) khởi động lại thì chuyện gì xảy ra? Bạn sửa cờ của kube-apiserver bằng cách nào và rủi ro gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> kubeadm ghi 4 manifest vào <code>/etc/kubernetes/manifests</code>; kubelet (systemd bật sẵn) đọc và chạy etcd, apiserver, scheduler, controller-manager qua containerd; chúng dùng <code>hostNetwork</code> nên không cần CNI; apiserver lên thì kubelet đăng ký node và tạo mirror Pod. Reboot thì lặp lại đúng chuỗi — cụm tự về. Sửa cờ = sửa <code>kube-apiserver.yaml</code>, kubelet tạo lại container; rủi ro là gõ nhầm làm apiserver không lên và kubectl chết ⇒ giữ bản sao ngoài thư mục, đọc lỗi bằng <code>crictl logs</code>, chép ngược. Trên HA thì làm lần lượt từng control plane.</li>
<li><em>Đào sâu:</em> "Nếu etcd không lên thì apiserver thế nào? Làm sao biết?" — apiserver báo lỗi kết nối etcd, kubectl timeout; xem <code>crictl ps -a</code> thấy etcd thoát, đọc log etcd.</li>
<li><em>Lỗi hay gặp:</em> tưởng control plane là Deployment; quên rằng node worker không có dòng nào của control plane; sửa manifest đúng lúc không có bản sao.</li>
</ul>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài sau trong khoá: lab chương 1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">1.6</a>) — bạn dựng "bản đồ control plane" của chính cụm, dùng đúng những lệnh của bài này; rồi <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1 — chuẩn bị node</a> (swap, <code>br_netfilter</code>, <code>SystemdCgroup</code> của containerd — những thứ khiến kubelet/runtime khoẻ hay ốm).</li>
<li>Gỡ lỗi phía node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Control plane hỏng</a>.</li>
<li>Nâng cấp kubelet theo thứ tự và lệch phiên bản: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, rồi <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3 — drain, cordon</a>.</li>
<li>Đào sâu cgroups/namespace phía Linux: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>; ngăn xếp runtime phía Docker: <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker 1.5</a>; đĩa đầy phía Docker: <a href="/courses/docker/learn?lessonSlug=dk-11-5-dia-giam-sat">Docker 11.5</a>.</li>
<li>Đọc log Kubernetes từ phía người dùng: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A đến Z — 13.2</a>. Quy trình gỡ lỗi chung: <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-1-5-kubelet-cri/01-lap-ghep.mjs</code>. Mở <code>kubelet-config.yaml</code> và đổi <code>cgroupDriver: systemd</code> thành <code>cgroupfs</code>; chạy lại.</li>
<li>Khôi phục <code>cgroupDriver</code>; mở <code>containerd-config.toml</code> và đổi <code>SystemdCgroup = true</code> thành <code>false</code>; chạy lại. Điều gì xảy ra với tệp cấu hình "tốt"?</li>
<li>Mở <code>pod-labflow.yaml</code>, thêm một init container thứ hai (sao chép khối <code>wait-db</code>, đổi tên thành <code>wait-redis</code>); chạy <code>02-cri-trinh-tu.mjs</code> và đếm số lời gọi CRI.</li>
<li>Mở <code>manifests/static-web.yaml</code>, thêm dòng <code>serviceAccountName: default</code> dưới <code>spec:</code>; chạy <code>03-static-kiem.mjs</code>. Rồi đổi <code>fileCheckFrequency: 20s</code> thành <code>5s</code> trong <code>kubelet-config.yaml</code> và chạy <code>04-static-vong-doi.mjs</code>.</li>
<li>(Có cụm kind) Làm B1 và B2 ở mục 8 và ghi lại tên mirror Pod bạn thấy.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in cảnh báo <code>cgroupDriver=cgroupfs lệch với containerd (SystemdCgroup=true)</code> dưới tệp tốt; bước 2 in cảnh báo lệch ở chiều ngược lại (<code>SystemdCgroup=false</code>); bước 3 in thêm bốn dòng cho init container mới (tổng 15 lời gọi); bước 4 báo <code>✗ serviceAccountName=default</code> cho <code>static-web.yaml</code> và dòng cuối của chương trình 04 ghi độ trễ tối đa <code>5s</code>; bước 5 cho <code>kubectl get pod</code> thấy Pod đuôi <code>-labflow-worker</code>. Sau khi thử xong, đưa các tệp về như cũ.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubelet (quản lý tầng)</span><span class="v">tác nhân chạy trên mỗi node, đưa node về đúng danh sách Pod và báo cáo về apiserver</span></div>
  <div class="kv"><span class="k">Container runtime (bộ chạy container)</span><span class="v">phần mềm tạo và chạy container thật — containerd hoặc CRI-O</span></div>
  <div class="kv"><span class="k">CRI (giao diện bộ chạy container)</span><span class="v">hợp đồng gRPC qua ổ cắm Unix giữa kubelet và runtime</span></div>
  <div class="kv"><span class="k">dockershim</span><span class="v">đoạn mã trong kubelet từng dịch yêu cầu sang API Docker; bị gỡ ở Kubernetes 1.24</span></div>
  <div class="kv"><span class="k">crictl</span><span class="v">công cụ dòng lệnh nói CRI với runtime — "lệnh docker" của node Kubernetes</span></div>
  <div class="kv"><span class="k">Sandbox (Pod sandbox)</span><span class="v">container pause giữ namespace mạng/IPC dùng chung cho mọi container trong một Pod</span></div>
  <div class="kv"><span class="k">Static pod (Pod tĩnh)</span><span class="v">Pod do kubelet chạy từ tệp YAML trên node, không qua scheduler hay controller</span></div>
  <div class="kv"><span class="k">Mirror Pod (Pod phản chiếu)</span><span class="v">bản chỉ-đọc của static pod trên apiserver, tên &lt;tên Pod&gt;-&lt;tên node&gt;</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">thư mục kubelet ngó để tìm manifest static pod — mặc định kubeadm là /etc/kubernetes/manifests</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>kubelet và containerd là dịch vụ systemd, không phải Pod — vì chúng là thứ chạy mọi Pod; dùng <code>systemctl</code> và <code>journalctl -u</code> để vận hành.</li>
<li>kubelet nhận Pod từ ba nguồn (apiserver, tệp trên đĩa, HTTP) và đối soát với runtime qua CRI; kubelet chết thì container vẫn chạy nhưng node mất quản lý và thành NotReady.</li>
<li>CRI là giao diện giữa kubelet và runtime; dockershim đã bị gỡ ở 1.24, ảnh Docker (OCI) vẫn chạy bằng containerd; trên node dùng <code>crictl</code> thay <code>docker</code>.</li>
<li>Static pod là cách control plane tự khởi động: kubeadm ghi 4 manifest, kubelet chạy chúng khi chưa có apiserver; chỉ sửa/xoá <em>tệp</em> mới đổi được Pod thật, mirror Pod chỉ để nhìn.</li>
<li>Static pod không tham chiếu được ConfigMap/Secret/ServiceAccount và không có cập nhật cuốn chiếu — sửa manifest control plane phải giữ bản sao ngoài thư mục.</li>
<li>Thư mục manifests, cổng 10250 và socket runtime là ba cửa cần bảo vệ; với một VPS + Compose thì <code>systemd + Docker + restart policy</code> là đủ — kubelet + CRI chỉ đáng khi có nhiều máy.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Trang chính thức: staticPodPath, mirror Pod, giới hạn — nền của mục 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/kubelet-integration/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Configuring each kubelet in your cluster using kubeadm</span><span class="lc-sub">Drop-in 10-kubeadm.conf, kubeadm-flags.env, KubeletConfiguration — nền của mục 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">Tham chiếu từng trường của tệp cấu hình kubelet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/cri/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Container Runtime Interface (CRI)</span><span class="lc-sub">CRI là gì và vì sao kubelet dùng nó — nền của mục 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/container-runtimes/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">Container Runtimes</span><span class="lc-sub">Cách cài containerd/CRI-O, ổ cắm mặc định và cgroup driver.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">Hướng dẫn chính thức về crictl — nền của mục 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Ngưỡng đuổi Pod và điều kiện DiskPressure/MemoryPressure của kubelet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes có thật do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Docker · 1.5 — Ai thật sự chạy cái container</span><span class="lc-sub">Ngăn xếp containerd → runc — phần nền của mục 5.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux & Bash · 11.1 — Unit của systemd</span><span class="lc-sub">Nền để hiểu vì sao kubelet là một unit systemd.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "1.6 — 🧪 Lab 1: Cross-check the control-plane joints + 🛠 Project milestone 1|||1.6 — 🧪 Lab 1: Kiểm chéo các mối nối của control plane + 🛠 Mốc dự án 1",
      slug: "cka-1-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 1: chạy bộ kiểm chéo giữa apiserver, etcd, scheduler, controller-manager và kubelet, đọc 10 lỗi 'hợp lệ YAML mà cụm vẫn hỏng', dùng openssl xem CA nào kiểm chứng chỉ nào, theo dõi chuỗi ai ghi gì sau kubectl, rồi vẽ bản đồ control plane của chính cụm kind của bạn — Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Lab + project milestone 1</span>
<h2>The control-plane map: cross-checking the joints between apiserver, etcd, scheduler, controller-manager and kubelet</h2>
<p class="lead">The five lessons of chapter 1 opened each component one by one. This lab does the harder job: it looks at the <strong>joints</strong> between them — the place where every config file is "valid" on its own and the cluster still does not come up. You will run a cross-checker over control-plane manifests, run real openssl to see "which CA verifies which certificate", watch the chain of "who writes what into etcd" after one kubectl command, and then draw the control-plane map of YOUR OWN kind cluster — project milestone 1 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-1-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-1-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in chapter 1: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">lesson 1.1</a> (the three "kinds of housing" and the file map under /etc/kubernetes), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2</a> (the path of a request, apiserver flags), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a> (Raft, quorum, etcd's own CA), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a> (the scheduler only writes nodeName, reconcile loops, version skew) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">lesson 1.5</a> (the kubelet is a systemd service, CRI, static pods). This lab does NOT re-teach them: it uses all five at once. Every check below says which lesson it belongs to — when you stumble, go back to exactly that lesson.</p></div>
<h3>1. The brief: first week of the internship, one ticket</h3>
<p class="note-ct">Illustrative scenario (not a real event): the mentor on a client project that self-hosts Kubernetes gives the DevOps intern a ticket — "Before I let you change anything on the control plane, draw me the map of the lab cluster: what runs how, which port it listens on, who it talks to, which CA it trusts. Then prove the map has no mismatched joint." That is a real first-week job: you may read, not yet change — and a readable report is worth more than "I understand it now".</p>
<p>You will do six things. Each one revises a part of chapter 1:</p>
<table><thead><tr><th>Lesson</th><th>Idea already learned</th><th>Check in this lab</th></tr></thead><tbody>
<tr><td>1.1</td><td>The four components are static pods, kubelet and containerd are systemd services; the file map</td><td><code>01</code> (the map), <code>05</code> groups M1–M2</td></tr>
<tr><td>1.2</td><td>apiserver flags, ports, client certificates; probes</td><td><code>01</code> K1–K4, K10; <code>03</code> P1, P5, P6</td></tr>
<tr><td>1.3</td><td>etcd has its own CA; quorum; one member is a single point of failure</td><td><code>01</code> K2, K11; <code>03</code> P2–P4; <code>05</code> M5</td></tr>
<tr><td>1.4</td><td>The scheduler only writes nodeName; reconcile loops; Lease; version skew</td><td><code>01</code> K5–K7; <code>04</code>; <code>05</code> M4, M6</td></tr>
<tr><td>1.5</td><td>staticPodPath; cgroup driver; mirror Pods; crictl</td><td><code>01</code> K8–K9; <code>05</code> M2; the CKA-style tasks</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the good sample</span><span class="lz-d">01 on cp-tot: map + 0 errors</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read the broken sample</span><span class="lz-d">01 on cp-hong: find all 10 errors</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Who verifies whom</span><span class="lz-d">02 builds a PKI, 03 runs openssl verify by flag</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The write chain</span><span class="lz-d">04: real kubectl + simulation of who writes what</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Your cluster</span><span class="lz-d">copy manifests from kind, run 01 and 05</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Submit</span><span class="lz-d">repo + tag moc-1</span></div>
</div>
<div class="callout ok"><p><strong>What you need to run the code:</strong> Node 22 or newer, <code>openssl</code> and <code>kubectl</code> on your PATH (only the client part of kubectl — the <code>--dry-run=client</code> commands do not talk to a cluster), and the <code>js-yaml</code> package. Create a working folder <code>labflow-cluster/moc1</code>, run <code>npm init -y &amp;&amp; npm install js-yaml@4</code>, then save the code files of this lesson in it. The output printed here was produced on the authoring machine (macOS arm64, Node 26.8.1, kubectl v1.34.1, openssl 4.1.0, 09/12/2026) — yours will show other dates and a few other details, but the same shape.</p></div>
<h3>✅ Required</h3>
<ol><li>Save <code>01-ban-do.mjs</code> and write 3–4 lines in the README: what each check K1–K11 protects, and which lesson of chapter 1 it belongs to.</li>
<li>Run the checker on the broken sample (output in section 3) and, for EVERY ✗ line, write one sentence "the symptom I would see on the cluster" and one sentence "where I would fix it". Compare with the solution at the end only after you wrote yours.</li>
<li>Run <code>02-pki.sh</code> and <code>03-pki-doi-chieu.mjs</code>; explain in your own words why <code>etcd/server.crt</code> cannot be verified by the cluster CA instead of etcd's CA.</li>
<li>Run <code>04-chuoi-ghi.mjs</code>; BEFORE looking at the output, predict on paper what you see for each component that dies, then compare.</li>
<li>Copy the manifests from your kind cluster (section 7), run <code>01</code> on the copy: save the output as <code>docs/ban-do.txt</code>. Every ✗ or ! line needs one explanatory sentence in the README.</li>
<li>Fill in <code>ban-do-moc1.yaml</code> from real measurements and run <code>05-cham-moc1.mjs</code> until it shows 0 errors.</li>
<li>Do the three CKA-style tasks in section 9 within the suggested time.</li></ol>
<h3>2. Starter code 1 — the map and the cross-check: 01-ban-do.mjs</h3>
<p>A <strong>cross-check</strong> puts two papers written by two people side by side and asks: do the places where they promised to meet agree? A daily-life example: you tell a friend "meet at gate 2379" while the friend waits at gate 2380 — both spelled correctly, yet you never meet. Lessons 1.2–1.5 each gave you a checker for a single component (security flags, etcd flags, the scheduler manifest…). This checker is different: it only looks at the <em>joints</em>. It reads the four static-pod manifests, <code>kubelet-config.yaml</code> and <code>containerd-config.toml</code> in one folder with js-yaml, prints the map, then runs 11 checks.</p>
<p>The sample input is the folder <code>cp-tot</code> (an ABRIDGED shape of what kubeadm writes; authored for this lesson, not real kubeadm output). The two excerpts below are what checks K1 and K2 compare — notice both sides name port 2379 and the same CA <code>etcd/ca.crt</code>:</p>
<pre><code class="language-yaml">        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key</code></pre>
<pre><code class="language-yaml">        - --listen-client-urls=https://127.0.0.1:2379,https://192.168.64.10:2379
        - --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt</code></pre>
<p>Here is the whole of <code>01-ban-do.mjs</code> (comment lines removed). Read it top to bottom: the "read files" part collects the <code>--key=value</code> flags of each manifest into a table; the "MAP" part prints the table; each <code>K…</code> block is one check.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = process.argv[2];
const mp = process.argv.includes('--manifests-path') ? process.argv[process.argv.indexOf('--manifests-path') + 1] : '/etc/kubernetes/manifests';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm chéo TĨNH giữa các thành phần; quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ và kubernetes.io/releases/version-skew-policy/.');
console.log('Bỏ qua: không chạy thành phần nào, không đọc nội dung chứng chỉ (việc của 03), không biết cờ nào ngoài những cờ nêu trong từng phép kiểm.');
console.log('Thư mục: ' + dir);

const doc = (f) =&gt; yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'));
const TEN = ['kube-apiserver', 'etcd', 'kube-scheduler', 'kube-controller-manager'];
const pod = {};
for (const t of TEN) {
  const p = path.join(dir, t + '.yaml');
  if (!fs.existsSync(p)) { console.log('THIẾU tệp ' + t + '.yaml'); continue; }
  const d = doc(t + '.yaml');
  const c = d.spec.containers[0];
  const flags = {};
  for (const a of [...(c.command ?? []), ...(c.args ?? [])]) {
    const m = String(a).match(/^--([^=]+)=(.*)$/);
    if (m) flags[m[1]] = m[2];
  }
  pod[t] = { d, c, flags, spec: d.spec };
}
const kc = fs.existsSync(path.join(dir, 'kubelet-config.yaml')) ? doc('kubelet-config.yaml') : null;
const ct = fs.existsSync(path.join(dir, 'containerd-config.toml')) ? fs.readFileSync(path.join(dir, 'containerd-config.toml'), 'utf8') : null;

const tag = (img) =&gt; String(img).split(':').slice(1).join(':');
const minor = (img) =&gt; { const m = tag(img).match(/^v?&#92;d+&#92;.(&#92;d+)&#92;./); return m ? Number(m[1]) : null; };
const aton = (ip) =&gt; ip.split('.').reduce((a, b) =&gt; a * 256 + Number(b), 0);
const cidr = (s) =&gt; { const [ip, b] = s.split('/'); const n = 2 ** (32 - Number(b)); const st = Math.floor(aton(ip) / n) * n; return { start: st, end: st + n - 1 }; };
const chong = (a, b) =&gt; a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
const trong = (ip, r) =&gt; aton(ip) &gt;= r.start &amp;&amp; aton(ip) &lt;= r.end;
const hostport = (u) =&gt; u.replace(/^https?:&#92;/&#92;//, '');

const api = pod['kube-apiserver'], etcd = pod.etcd, sch = pod['kube-scheduler'], cm = pod['kube-controller-manager'];
console.log('&#92;n== BẢN ĐỒ (đọc từ manifest)');
const hang = [['thành phần', 'ảnh (tag)', 'cổng', 'nói chuyện với']];
if (api) hang.push(['kube-apiserver', tag(api.c.image), (api.flags['secure-port'] ?? '6443') + ' (cờ --secure-port, mặc định 6443)', 'etcd qua ' + (api.flags['etcd-servers'] ?? '?')]);
if (etcd) hang.push(['etcd', tag(etcd.c.image), '2379 client, 2380 peer (theo cờ listen-*-urls)', 'thành viên: ' + (etcd.flags['initial-cluster'] ?? '?')]);
if (sch) hang.push(['kube-scheduler', tag(sch.c.image), '10259 (mặc định), bind ' + (sch.flags['bind-address'] ?? '?'), 'apiserver qua ' + (sch.flags.kubeconfig ?? '?')]);
if (cm) hang.push(['kube-controller-manager', tag(cm.c.image), '10257 (mặc định), bind ' + (cm.flags['bind-address'] ?? '?'), 'apiserver qua ' + (cm.flags.kubeconfig ?? '?')]);
if (kc) hang.push(['kubelet (unit systemd)', '(không phải Pod)', '10250 (mặc định)', 'đọc static pod ở ' + kc.staticPodPath]);
const w = hang[0].map((_, i) =&gt; Math.max(...hang.map((r) =&gt; [...r[i]].length)));
for (const r of hang) console.log(r.map((c, i) =&gt; c + ' '.repeat(w[i] - [...c].length)).join('  ').trimEnd());

let loi = 0, canh = 0;
const ok = (m) =&gt; console.log('✓ ' + m);
const sai = (m) =&gt; { loi++; console.log('✗ ' + m); };
const luuy = (m) =&gt; { canh++; console.log('! ' + m); };
console.log('&#92;n== KIỂM CHÉO');

if (api &amp;&amp; etcd) {
  const dich = hostport(api.flags['etcd-servers'] ?? '');
  const nghe = (etcd.flags['listen-client-urls'] ?? '').split(',').map(hostport);
  if (nghe.includes(dich)) ok('K1 apiserver --etcd-servers (' + dich + ') nằm trong etcd --listen-client-urls');
  else sai('K1 apiserver --etcd-servers trỏ ' + dich + ' nhưng etcd chỉ nghe client ở ' + nghe.join(', ') + ' ⇒ apiserver không nối được etcd');
  const a = api.flags['etcd-cafile'], e = etcd.flags['trusted-ca-file'];
  if (a === e) ok('K2 apiserver --etcd-cafile trùng etcd --trusted-ca-file (' + a + ')');
  else sai('K2 apiserver --etcd-cafile=' + a + ' khác etcd --trusted-ca-file=' + e + ' ⇒ hai bên tin hai CA khác nhau, bắt tay TLS hỏng');
}

for (const t of TEN) {
  const p = pod[t]; if (!p) continue;
  const mounts = (p.c.volumeMounts ?? []).map((m) =&gt; m.mountPath);
  const vols = new Set((p.spec.volumes ?? []).map((v) =&gt; v.name));
  const treo = (p.c.volumeMounts ?? []).filter((m) =&gt; !vols.has(m.name)).map((m) =&gt; m.name);
  const ngoai = [];
  for (const [k, v] of Object.entries(p.flags)) for (const x of v.split(',')) if (x.startsWith('/') &amp;&amp; !mounts.some((m) =&gt; x === m || x.startsWith(m + '/'))) ngoai.push('--' + k + '=' + x);
  if (!ngoai.length &amp;&amp; !treo.length) ok('K3 ' + t + ': mọi đường dẫn trong cờ nằm dưới một volumeMount');
  for (const n of ngoai) sai('K3 ' + t + ': ' + n + ' không nằm dưới volumeMount nào (' + mounts.join(', ') + ') ⇒ trong container không có tệp/thư mục đó');
  for (const n of treo) sai('K3 ' + t + ': volumeMount "' + n + '" không có volume cùng tên');
}

if (api) {
  const cong = Number(api.flags['secure-port'] ?? 6443);
  const so = (p) =&gt; api.c.ports?.find((x) =&gt; x.name === p)?.containerPort ?? p;
  const lp = so(api.c.livenessProbe?.httpGet?.port), rp = so(api.c.readinessProbe?.httpGet?.port);
  const lech = [['livenessProbe', lp], ['readinessProbe', rp]].filter(([, p]) =&gt; p !== undefined &amp;&amp; Number(p) !== cong);
  if (!lech.length) ok('K4 probe của apiserver trỏ đúng cổng ' + cong);
  for (const [n, p] of lech) sai('K4 ' + n + ' của apiserver trỏ cổng ' + p + ' nhưng apiserver nghe ' + cong + ' ⇒ kubelet thấy "không sống" và khởi động lại apiserver liên tục');
}

if (api &amp;&amp; cm) {
  const a = api.flags['service-cluster-ip-range'], c = cm.flags['service-cluster-ip-range'];
  if (a === c) ok('K5 service-cluster-ip-range của apiserver và controller-manager cùng ' + a);
  else sai('K5 service-cluster-ip-range lệch: apiserver ' + a + ' / controller-manager ' + c + ' ⇒ apiserver cấp ClusterIP theo dải của nó, còn controller-manager dùng dải của mình để node-ipam tránh dải Service khi cắt PodCIDR; hai giá trị lệch thì PodCIDR có thể chồng dải Service (lỗi chỉ lộ khi thêm node)');
  const pod_ = cm.flags['cluster-cidr'];
  if (pod_ &amp;&amp; a) {
    const rs = cidr(a), rp = cidr(pod_);
    const nodeIp = api.flags['advertise-address'];
    const loiMang = [];
    if (chong(rs, rp)) loiMang.push('cluster-cidr ' + pod_ + ' chồng service-cluster-ip-range ' + a);
    if (nodeIp &amp;&amp; trong(nodeIp, rp)) loiMang.push('IP node ' + nodeIp + ' nằm trong cluster-cidr ' + pod_);
    if (nodeIp &amp;&amp; trong(nodeIp, rs)) loiMang.push('IP node ' + nodeIp + ' nằm trong dải Service ' + a);
    if (!loiMang.length) ok('K6 dải Pod ' + pod_ + ', dải Service ' + a + ' và IP node ' + nodeIp + ' không chồng nhau');
    for (const m of loiMang) sai('K6 ' + m + ' ⇒ hai dải chồng nhau thì một địa chỉ có hai nghĩa, định tuyến sẽ nhầm');
  }
}

if (api) {
  const A = minor(api.c.image);
  for (const [t, p] of [['kube-scheduler', sch], ['kube-controller-manager', cm]]) {
    if (!p) continue;
    const m = minor(p.c.image);
    if (m === null || A === null) continue;
    if (m &gt; A) sai('K7 ' + t + ' 1.' + m + ' MỚI hơn kube-apiserver 1.' + A + ' ⇒ không được phép (chỉ được bằng hoặc cũ hơn 1 bản minor)');
    else if (A - m &gt; 1) sai('K7 ' + t + ' 1.' + m + ' cũ hơn kube-apiserver 1.' + A + ' tới ' + (A - m) + ' bản minor ⇒ vượt mức cho phép (tối đa 1)');
    else ok('K7 ' + t + ' 1.' + m + ' so với kube-apiserver 1.' + A + ': trong giới hạn lệch');
  }
}

if (kc) {
  if (kc.staticPodPath === mp) ok('K8 staticPodPath của kubelet = ' + mp + ' (chỗ kubeadm đặt manifest)');
  else sai('K8 staticPodPath=' + kc.staticPodPath + ' nhưng manifest nằm ở ' + mp + ' ⇒ kubelet không bao giờ thấy 4 tệp control plane');
  if (ct) {
    const m = ct.match(/SystemdCgroup&#92;s*=&#92;s*(true|false)/);
    const cd = m ? (m[1] === 'true' ? 'systemd' : 'cgroupfs') : null;
    if (cd === null) luuy('K9 containerd-config.toml không có dòng SystemdCgroup (mặc định của containerd tuỳ phiên bản — kiểm trên máy bạn)');
    else if (cd === kc.cgroupDriver) ok('K9 kubelet cgroupDriver=' + kc.cgroupDriver + ' khớp containerd SystemdCgroup=' + m[1]);
    else sai('K9 kubelet cgroupDriver=' + kc.cgroupDriver + ' nhưng containerd SystemdCgroup=' + m[1] + ' (= ' + cd + ') ⇒ tài liệu container runtime yêu cầu hai bên PHẢI cùng cgroup driver, lệch thì Pod (kể cả static pod control plane) hay bị khởi động lại, node mất ổn định');
  }
}

for (const t of TEN) if (pod[t] &amp;&amp; pod[t].spec.hostNetwork !== true) sai('K10 ' + t + ' thiếu hostNetwork: true ⇒ 127.0.0.1 trong Pod không phải 127.0.0.1 của node');
if (api) {
  const am = (api.flags['authorization-mode'] ?? '').split(',');
  if (am.includes('Node') &amp;&amp; am.includes('RBAC') &amp;&amp; !am.includes('AlwaysAllow')) ok('K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow');
  else sai('K10 apiserver --authorization-mode=' + am.join(','));
}

if (etcd) {
  const n = (etcd.flags['initial-cluster'] ?? '').split(',').filter(Boolean).length;
  if (n === 1) luuy('K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật');
  else if (n % 2 === 0) luuy('K11 etcd có ' + n + ' thành viên (số chẵn) — không chịu lỗi tốt hơn ' + (n - 1));
  else ok('K11 etcd có ' + n + ' thành viên (số lẻ)');
}
console.log('&#92;nTổng kết: ' + loi + ' lỗi, ' + canh + ' cảnh báo');</code></pre>
<p>Run it on the good sample (<code>node 01-ban-do.mjs cp-tot</code>). This is the REAL output of the program on the authoring machine; the program is a static simulation — it only reads files and runs nothing:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm chéo TĨNH giữa các thành phần; quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ và kubernetes.io/releases/version-skew-policy/.
Bỏ qua: không chạy thành phần nào, không đọc nội dung chứng chỉ (việc của 03), không biết cờ nào ngoài những cờ nêu trong từng phép kiểm.
Thư mục: cp-tot

== BẢN ĐỒ (đọc từ manifest)
thành phần               ảnh (tag)              cổng                                            nói chuyện với
kube-apiserver           v1.37.0                6443 (cờ --secure-port, mặc định 6443)          etcd qua https://127.0.0.1:2379
etcd                     &lt;tag-do-kubeadm-chon&gt;  2379 client, 2380 peer (theo cờ listen-*-urls)  thành viên: cp1=https://192.168.64.10:2380
kube-scheduler           v1.37.0                10259 (mặc định), bind 127.0.0.1                apiserver qua /etc/kubernetes/scheduler.conf
kube-controller-manager  v1.37.0                10257 (mặc định), bind 127.0.0.1                apiserver qua /etc/kubernetes/controller-manager.conf
kubelet (unit systemd)   (không phải Pod)       10250 (mặc định)                                đọc static pod ở /etc/kubernetes/manifests

== KIỂM CHÉO
✓ K1 apiserver --etcd-servers (127.0.0.1:2379) nằm trong etcd --listen-client-urls
✓ K2 apiserver --etcd-cafile trùng etcd --trusted-ca-file (/etc/kubernetes/pki/etcd/ca.crt)
✓ K3 kube-apiserver: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 etcd: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 kube-scheduler: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 kube-controller-manager: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K4 probe của apiserver trỏ đúng cổng 6443
✓ K5 service-cluster-ip-range của apiserver và controller-manager cùng 10.96.0.0/12
✓ K6 dải Pod 10.244.0.0/16, dải Service 10.96.0.0/12 và IP node 192.168.64.10 không chồng nhau
✓ K7 kube-scheduler 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✓ K7 kube-controller-manager 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✓ K8 staticPodPath của kubelet = /etc/kubernetes/manifests (chỗ kubeadm đặt manifest)
✓ K9 kubelet cgroupDriver=systemd khớp containerd SystemdCgroup=true
✓ K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow
! K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật

Tổng kết: 0 lỗi, 1 cảnh báo</div>
<p>One <code>!</code> line (a warning) remains: etcd has a single member. Fine for a lab, not for a real environment — you computed quorum in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a> and will back it up in Chapter 4.</p>
<p>Eleven checks, each guarding one "appointment":</p>
<table><thead><tr><th>Check</th><th>The two sides that must agree</th><th>If they differ…</th><th>Lesson</th></tr></thead><tbody>
<tr><td>K1</td><td>apiserver <code>--etcd-servers</code> ↔ etcd <code>--listen-client-urls</code></td><td>the apiserver knocks on the wrong port and cannot write anything</td><td>1.2, 1.3</td></tr>
<tr><td>K2</td><td>apiserver <code>--etcd-cafile</code> ↔ etcd <code>--trusted-ca-file</code></td><td>the two sides trust different CAs, the TLS handshake fails</td><td>1.3</td></tr>
<tr><td>K3</td><td>every path in a flag ↔ the <code>volumeMounts</code> of the same Pod</td><td>the file does not exist inside the container, the component exits at once</td><td>1.5</td></tr>
<tr><td>K4</td><td>apiserver probes ↔ <code>--secure-port</code></td><td>the kubelet thinks the apiserver is dead and kills it again and again</td><td>1.2, 1.5</td></tr>
<tr><td>K5</td><td><code>--service-cluster-ip-range</code> of apiserver ↔ controller-manager</td><td>only the apiserver allocates ClusterIPs; the controller-manager uses the Service range so that node-ipam does not carve a <code>PodCIDR</code> that overlaps the Service range (it only matters when <code>--allocate-node-cidrs=true</code>) — if the two values differ, the Pod and Service ranges may overlap</td><td>1.4</td></tr>
<tr><td>K6</td><td>Pod range ↔ Service range ↔ node IP: no overlap</td><td>one address means two things, routing goes wrong</td><td>0.2, 1.4</td></tr>
<tr><td>K7</td><td>scheduler / controller-manager version ↔ apiserver</td><td>violates the version skew policy (never newer; at most one minor older)</td><td>1.4</td></tr>
<tr><td>K8</td><td>the kubelet <code>staticPodPath</code> ↔ the folder holding the manifests</td><td>the kubelet never sees the four files, the control plane never starts</td><td>1.5</td></tr>
<tr><td>K9</td><td>kubelet <code>cgroupDriver</code> ↔ containerd <code>SystemdCgroup</code></td><td>both sides MUST use the same cgroup driver; if they differ, Pods (static control-plane Pods included) tend to restart repeatedly and the node becomes unstable</td><td>1.5, 2.1</td></tr>
<tr><td>K10</td><td><code>hostNetwork: true</code> on all four; <code>--authorization-mode</code> has Node and RBAC</td><td>127.0.0.1 inside the Pod is no longer the node's 127.0.0.1; or components lose permissions</td><td>1.2</td></tr>
<tr><td>K11</td><td>number of etcd members</td><td>1 member: switching it off loses writes; an even number: no better than the odd number below it</td><td>1.3</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Joint</span><span class="lz-t">apiserver ↔ etcd</span><span class="lz-d">K1 port, K2 CA, K4 probe — and in section 4: P2, P3</span></div>
  <div class="lz-step"><span class="lz-k">Joint</span><span class="lz-t">apiserver ↔ controller-manager</span><span class="lz-d">K5 Service range, K6 Pod range, K7 version</span></div>
  <div class="lz-step"><span class="lz-k">Joint</span><span class="lz-t">kubelet ↔ manifest</span><span class="lz-d">K8 staticPodPath, K3 paths have a volumeMount</span></div>
  <div class="lz-step"><span class="lz-k">Joint</span><span class="lz-t">kubelet ↔ containerd</span><span class="lz-d">K9 cgroup driver</span></div>
  <div class="lz-step"><span class="lz-k">Joint</span><span class="lz-t">everything ↔ the node network</span><span class="lz-d">K10 hostNetwork, K6 node IP, ports in the kubernetes.io table</span></div>
</div>
<div class="callout warn"><p><strong>Scope of the checker — it does NOT cover everything.</strong> It knows exactly the flags named in each check; another wrong flag passes in silence. It does not open certificates (that is section 4), does not know the running state of the cluster, and if a real cluster's manifest has a shape it did not expect it may print ✗ on a perfectly healthy cluster. So: a ✓ line means "this appointment matches", NOT "the cluster is healthy"; a ✗ on a cluster that runs fine means the checker needs fixing — write it down and compare with the docs, do not "fix" the cluster.</p></div>
<h3>3. Error-reading exercise: the ten errors of cp-hong</h3>
<p><code>cp-hong</code> is a copy of <code>cp-tot</code> altered in ten places — each one a mistake real people make when they hand-edit control-plane manifests. Every file is still valid YAML that js-yaml reads; only the <em>joints</em> are broken. Run <code>node 01-ban-do.mjs cp-hong</code> (real output, with the three opening lines and the map table left out):</p>
<div class="out">
== KIỂM CHÉO
✗ K1 apiserver --etcd-servers trỏ 127.0.0.1:2380 nhưng etcd chỉ nghe client ở 127.0.0.1:2379, 192.168.64.10:2379 ⇒ apiserver không nối được etcd
✗ K2 apiserver --etcd-cafile=/etc/kubernetes/pki/ca.crt khác etcd --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt ⇒ hai bên tin hai CA khác nhau, bắt tay TLS hỏng
✓ K3 kube-apiserver: mọi đường dẫn trong cờ nằm dưới một volumeMount
✗ K3 etcd: --data-dir=/var/lib/etcd-moi không nằm dưới volumeMount nào (/var/lib/etcd, /etc/kubernetes/pki/etcd) ⇒ trong container không có tệp/thư mục đó
✗ K3 kube-scheduler: --kubeconfig=/etc/kubernetes/schduler.conf không nằm dưới volumeMount nào (/etc/kubernetes/scheduler.conf) ⇒ trong container không có tệp/thư mục đó
✓ K3 kube-controller-manager: mọi đường dẫn trong cờ nằm dưới một volumeMount
✗ K4 livenessProbe của apiserver trỏ cổng 6444 nhưng apiserver nghe 6443 ⇒ kubelet thấy "không sống" và khởi động lại apiserver liên tục
✗ K5 service-cluster-ip-range lệch: apiserver 10.96.0.0/12 / controller-manager 10.96.0.0/16 ⇒ apiserver cấp ClusterIP theo dải của nó, còn controller-manager dùng dải của mình để node-ipam tránh dải Service khi cắt PodCIDR; hai giá trị lệch thì PodCIDR có thể chồng dải Service (lỗi chỉ lộ khi thêm node)
✗ K6 cluster-cidr 10.100.0.0/16 chồng service-cluster-ip-range 10.96.0.0/12 ⇒ hai dải chồng nhau thì một địa chỉ có hai nghĩa, định tuyến sẽ nhầm
✗ K7 kube-scheduler 1.34 cũ hơn kube-apiserver 1.37 tới 3 bản minor ⇒ vượt mức cho phép (tối đa 1)
✓ K7 kube-controller-manager 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✗ K8 staticPodPath=/etc/kubernetes/manifest nhưng manifest nằm ở /etc/kubernetes/manifests ⇒ kubelet không bao giờ thấy 4 tệp control plane
✗ K9 kubelet cgroupDriver=cgroupfs nhưng containerd SystemdCgroup=true (= systemd) ⇒ tài liệu container runtime yêu cầu hai bên PHẢI cùng cgroup driver, lệch thì Pod (kể cả static pod control plane) hay bị khởi động lại, node mất ổn định
✓ K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow
! K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật

Tổng kết: 10 lỗi, 1 cảnh báo</div>
<p>The exercise: <strong>do not look at the solution at the end.</strong> For each ✗ line write two sentences — the symptom you would see when typing <code>kubectl</code> or <code>crictl</code> on a real cluster, and where you would fix it. A way to think: is the broken component the one that exits, or is it the component on the other side that cannot connect?</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "valid YAML" does not mean "the cluster runs".</strong> All ten errors above pass a YAML reader; no tool catches them before the kubelet starts the containers. Same lesson as cuongthai.com on 18/08/2026: "a green build does not mean the image runs" — an image built from the wrong Dockerfile still built, still pushed, still swapped in green, and then the API was down with 502 for about seven minutes. To catch such things early you must check <em>behaviour</em> or <em>joints</em> (a smoke test, a cross-checker), not just syntax. And do not trust your own checker too much either: see the warning box above.</p></div>
<p>A real story of the same kind: on 14/03/2023 Reddit had an incident when upgrading a cluster from 1.23 to 1.24 — the label <code>node-role.kubernetes.io/master</code> no longer existed, so the Calico configuration selected the wrong thing (told only at that level; read the original write-up through the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue). Each piece — the label, the network configuration — was "valid" alone; the joint between them broke. That is exactly the kind of error this lab trains you to catch.</p>
<h3>4. Starter code 2 — who verifies whose certificate: 02-pki.sh and 03-pki-doi-chieu.mjs</h3>
<p>In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">lesson 1.3</a> you saw that etcd has its own CA. A real kubeadm cluster has <strong>three CAs</strong> (certificate authorities — "the office that issues the badges"): the cluster CA for the apiserver's certificate and its clients, the etcd CA, and the front-proxy CA for extension APIs. A badge is only worth something to a guard who trusts the office that issued it. The program <code>02-pki.sh</code> builds a toy PKI with the same split (REAL openssl, written only into <code>tmp/cka16-pki</code>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cluster CA (ca.crt, 10 years)</span><span class="lz-v">signs: apiserver.crt, apiserver-kubelet-client.crt (and the kubeconfigs of admin, scheduler, controller-manager, kubelet)</span></div>
  <div class="lz-layer"><span class="lz-k">etcd CA (etcd/ca.crt, 10 years)</span><span class="lz-v">signs: etcd/server.crt, etcd/peer.crt, apiserver-etcd-client.crt</span></div>
  <div class="lz-layer"><span class="lz-k">Front-proxy CA (front-proxy-ca.crt, 10 years)</span><span class="lz-v">signs: front-proxy-client.crt — used by the apiserver when it forwards requests to extension APIs</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
D=tmp/cka16-pki
rm -rf "$D" &amp;&amp; mkdir -p "$D/etcd" &amp;&amp; cd "$D"

ca() {
  openssl req -x509 -newkey rsa:2048 -nodes -keyout "$1.key" -out "$1.crt" -subj "/CN=$2" -days 3650 2&gt;/dev/null
}
ky() {
  openssl req -newkey rsa:2048 -nodes -keyout "$1.key" -out "$1.csr" -subj "$2" 2&gt;/dev/null
  openssl x509 -req -in "$1.csr" -CA "$4.crt" -CAkey "$4.key" -CAcreateserial -out "$1.crt" -days 365 -extfile "$3" 2&gt;/dev/null
  rm -f "$1.csr"
}
printf 'extendedKeyUsage=serverAuth&#92;nsubjectAltName=DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,DNS:cp1,IP:10.96.0.1,IP:192.168.64.10&#92;n' &gt; ext-apiserver.cnf
printf 'extendedKeyUsage=serverAuth,clientAuth&#92;nsubjectAltName=DNS:cp1,DNS:localhost,IP:192.168.64.10,IP:127.0.0.1&#92;n' &gt; ext-etcd.cnf
printf 'extendedKeyUsage=clientAuth&#92;n' &gt; ext-client.cnf

ca ca kubernetes
ca etcd/ca etcd-ca
ca front-proxy-ca front-proxy-ca
ky apiserver "/CN=kube-apiserver" ext-apiserver.cnf ca
ky apiserver-kubelet-client "/CN=kube-apiserver-kubelet-client" ext-client.cnf ca
ky apiserver-etcd-client "/CN=kube-apiserver-etcd-client" ext-client.cnf etcd/ca
ky etcd/server "/CN=cp1" ext-etcd.cnf etcd/ca
ky etcd/peer "/CN=cp1" ext-etcd.cnf etcd/ca
ky front-proxy-client "/CN=front-proxy-client" ext-client.cnf front-proxy-ca
openssl genrsa -out sa.key 2048 2&gt;/dev/null &amp;&amp; openssl rsa -in sa.key -pubout -out sa.pub 2&gt;/dev/null
rm -f *.srl etcd/*.srl ext-*.cnf

echo '$ ls -R (chỉ .crt, .key, .pub)'
ls *.crt *.key sa.pub etcd/*.crt etcd/*.key | sort
echo
printf '%-34s %-34s %-18s %s&#92;n' file subject issuer notAfter
for c in ca.crt etcd/ca.crt front-proxy-ca.crt apiserver.crt apiserver-kubelet-client.crt apiserver-etcd-client.crt etcd/server.crt etcd/peer.crt front-proxy-client.crt; do
  s=$(openssl x509 -in "$c" -noout -subject | sed 's/^subject=//; s/^CN *= *//')
  i=$(openssl x509 -in "$c" -noout -issuer  | sed 's/^issuer=//;  s/^CN *= *//')
  e=$(openssl x509 -in "$c" -noout -enddate | sed 's/^notAfter=//')
  printf '%-34s %-34s %-18s %s&#92;n' "$c" "$s" "$i" "$e"
done
echo
echo '== SAN của apiserver.crt'
openssl x509 -in apiserver.crt -noout -ext subjectAltName | tail -n +2 | sed 's/^ *//'
echo
echo '== dấu hiệu "đây là CA": basicConstraints CA:TRUE'
for c in ca.crt etcd/ca.crt front-proxy-ca.crt apiserver.crt etcd/server.crt; do
  if openssl x509 -in "$c" -noout -text | grep -q 'CA:TRUE'; then echo "$c: CA:TRUE"; else echo "$c: không phải CA (không có CA:TRUE)"; fi
done</code></pre>
<p>REAL output (run on 09/12/2026 — notice leaf certificates expire after 1 year and CAs after 10 years, matching the kubeadm defaults that <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">lesson 0.2</a> mentioned):</p>
<div class="out">file                               subject                            issuer             notAfter
ca.crt                             kubernetes                         kubernetes         Dec  6 16:24:26 2036 GMT
etcd/ca.crt                        etcd-ca                            etcd-ca            Dec  6 16:24:26 2036 GMT
front-proxy-ca.crt                 front-proxy-ca                     front-proxy-ca     Dec  6 16:24:26 2036 GMT
apiserver.crt                      kube-apiserver                     kubernetes         Dec  9 16:24:26 2027 GMT
apiserver-kubelet-client.crt       kube-apiserver-kubelet-client      kubernetes         Dec  9 16:24:26 2027 GMT
apiserver-etcd-client.crt          kube-apiserver-etcd-client         etcd-ca            Dec  9 16:24:26 2027 GMT
etcd/server.crt                    cp1                                etcd-ca            Dec  9 16:24:26 2027 GMT
etcd/peer.crt                      cp1                                etcd-ca            Dec  9 16:24:26 2027 GMT
front-proxy-client.crt             front-proxy-client                 front-proxy-ca     Dec  9 16:24:26 2027 GMT

== SAN của apiserver.crt
DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:cp1, IP Address:10.96.0.1, IP Address:192.168.64.10

== dấu hiệu "đây là CA": basicConstraints CA:TRUE
ca.crt: CA:TRUE
etcd/ca.crt: CA:TRUE
front-proxy-ca.crt: CA:TRUE
apiserver.crt: không phải CA (không có CA:TRUE)
etcd/server.crt: không phải CA (không có CA:TRUE)</div>
<p>Now <code>03-pki-doi-chieu.mjs</code> picks "which CA must verify which certificate" <em>from the flags in the manifest</em>, then calls the real <code>openssl verify</code>. If a manifest points at the wrong CA, openssl refuses. A note on row P1: the CA that verifies <code>apiserver.crt</code> is the CA inside the <em>client's</em> kubeconfig (<code>certificate-authority-data</code>; kubeadm uses <code>/etc/kubernetes/pki/ca.crt</code>) — the client verifies the apiserver's serving certificate. The apiserver's <code>--client-ca-file</code> checks the opposite direction: the apiserver verifies the <em>client's</em> certificate. The two only coincide because kubeadm uses one shared <code>ca.crt</code>, so P1 in the code uses that fixed path. The whole code:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2];
const PKI = process.argv[3] ?? 'tmp/cka16-pki';
console.log('Đối chiếu theo từng cờ: chứng chỉ nào PHẢI được CA nào kiểm. openssl verify chạy THẬT; việc ánh xạ đường dẫn /etc/kubernetes/pki/… sang ' + PKI + '/… là của bài.');
console.log('Thư mục manifest: ' + dir + '&#92;n');

const flags = (t) =&gt; {
  const c = yaml.load(fs.readFileSync(path.join(dir, t + '.yaml'), 'utf8')).spec.containers[0];
  const f = {};
  for (const a of c.command) { const m = a.match(/^--([^=]+)=(.*)$/); if (m) f[m[1]] = m[2]; }
  return f;
};
const A = flags('kube-apiserver'), E = flags('etcd');
const kc = yaml.load(fs.readFileSync(path.join(dir, 'kubelet-config.yaml'), 'utf8'));
const local = (p) =&gt; path.join(PKI, p.replace(/^&#92;/etc&#92;/kubernetes&#92;/pki&#92;//, ''));

const pheps = [
  ['P1', 'apiserver.crt (--tls-cert-file)', A['tls-cert-file'], 'CA trong kubeconfig của client (certificate-authority-data; kubeadm: /etc/kubernetes/pki/ca.crt)', '/etc/kubernetes/pki/ca.crt'],
  ['P2', 'apiserver-etcd-client.crt (--etcd-certfile)', A['etcd-certfile'], 'etcd --trusted-ca-file (etcd kiểm khách)', E['trusted-ca-file']],
  ['P3', 'etcd/server.crt (etcd --cert-file)', E['cert-file'], 'apiserver --etcd-cafile (apiserver kiểm etcd)', A['etcd-cafile']],
  ['P4', 'etcd/peer.crt (etcd --peer-cert-file)', E['peer-cert-file'], 'etcd --peer-trusted-ca-file (thành viên kiểm nhau)', E['peer-trusted-ca-file']],
  ['P5', 'apiserver-kubelet-client.crt (--kubelet-client-certificate)', A['kubelet-client-certificate'], 'kubelet x509.clientCAFile (kubelet kiểm khách là apiserver)', kc.authentication.x509.clientCAFile],
  ['P6', 'front-proxy-client.crt (--proxy-client-cert-file)', A['proxy-client-cert-file'], 'apiserver --requestheader-client-ca-file', A['requestheader-client-ca-file']],
];
let loi = 0;
for (const [id, ten, cert, vai, ca] of pheps) {
  let kq;
  try {
    const o = execFileSync('openssl', ['verify', '-CAfile', local(ca), local(cert)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    kq = { ok: true, dong: o.trim().split('&#92;n').pop() };
  } catch (e) {
    const t = ((e.stdout ?? '') + (e.stderr ?? '')).trim().split('&#92;n');
    kq = { ok: false, dong: t.find((x) =&gt; /^error /.test(x)) ?? t[0] };
  }
  if (!kq.ok) loi++;
  console.log((kq.ok ? '✓ ' : '✗ ') + id + ' ' + ten + '&#92;n    kiểm bởi: ' + vai + ' = ' + ca + '&#92;n    openssl: ' + kq.dong);
}
console.log('&#92;nTổng kết: ' + loi + ' chứng chỉ không được CA tương ứng tin');</code></pre>
<p>Run on <code>cp-tot</code> (<code>node 03-pki-doi-chieu.mjs cp-tot</code>): all six certificates are trusted by the right CA.</p>
<div class="out">✓ P1 apiserver.crt (--tls-cert-file)
    kiểm bởi: CA trong kubeconfig của client (certificate-authority-data; kubeadm: /etc/kubernetes/pki/ca.crt) = /etc/kubernetes/pki/ca.crt
    openssl: tmp/cka16-pki/apiserver.crt: OK
✓ P2 apiserver-etcd-client.crt (--etcd-certfile)
    kiểm bởi: etcd --trusted-ca-file (etcd kiểm khách) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/apiserver-etcd-client.crt: OK
✓ P3 etcd/server.crt (etcd --cert-file)
    kiểm bởi: apiserver --etcd-cafile (apiserver kiểm etcd) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/etcd/server.crt: OK
✓ P4 etcd/peer.crt (etcd --peer-cert-file)
    kiểm bởi: etcd --peer-trusted-ca-file (thành viên kiểm nhau) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/etcd/peer.crt: OK
✓ P5 apiserver-kubelet-client.crt (--kubelet-client-certificate)
    kiểm bởi: kubelet x509.clientCAFile (kubelet kiểm khách là apiserver) = /etc/kubernetes/pki/ca.crt
    openssl: tmp/cka16-pki/apiserver-kubelet-client.crt: OK
✓ P6 front-proxy-client.crt (--proxy-client-cert-file)
    kiểm bởi: apiserver --requestheader-client-ca-file = /etc/kubernetes/pki/front-proxy-ca.crt
    openssl: tmp/cka16-pki/front-proxy-client.crt: OK

Tổng kết: 0 chứng chỉ không được CA tương ứng tin</div>
<p>Run on <code>cp-hong</code> — where the apiserver has <code>--etcd-cafile</code> pointing at the cluster CA instead of the etcd CA (error K2 in section 3). This time it is not reasoning from words: the real openssl refuses.</p>
<div class="out">✗ P3 etcd/server.crt (etcd --cert-file)
    kiểm bởi: apiserver --etcd-cafile (apiserver kiểm etcd) = /etc/kubernetes/pki/ca.crt
    openssl: error 20 at 0 depth lookup: unable to get local issuer certificate
…
Tổng kết: 1 chứng chỉ không được CA tương ứng tin</div>
<p>The line <code>unable to get local issuer certificate</code> means: openssl found no issuer in the given CA file that matches the certificate — "this guard does not know that issuing office". On a real cluster the same fault shows up in the apiserver log as an <code>x509</code> error when it connects to etcd (you will read that log in lesson 10.3). For your real cluster: copy <code>/etc/kubernetes/pki</code> to your machine (<code>docker cp labflow-control-plane:/etc/kubernetes/pki ./pki-cua-toi</code>) and run <code>node 03-pki-doi-chieu.mjs cp-cua-toi pki-cua-toi</code>.</p>
<div class="callout warn"><p><strong>Scope:</strong> this PKI is a toy — self-generated 2048-bit keys, without the full attributes kubeadm sets (<code>O=</code> groups, per-type lifetimes, the full SAN lists…). It proves the <em>sign–verify relationships</em>, it is not a copy of the kubeadm PKI. The official file list is on the "PKI certificates and requirements" page; lesson 5.1 goes deep and later lessons teach renewal.</p></div>
<h3>5. Starter code 3 — who writes what after one kubectl command: 04-chuoi-ghi.mjs</h3>
<p>The previous part checked files statically. This part checks <em>dynamically</em> with a model: when you type <code>kubectl create deployment</code>, which component writes what into etcd in turn, and if one component dies, at which step does the chain stop? The program calls the REAL <code>kubectl</code> (client part only, <code>--dry-run=client -o yaml</code>, no cluster needed) to generate the Deployment manifest, reads it back with js-yaml, then runs the simulation. The whole code:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const D = import.meta.dirname;
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const lenh = ['create', 'deployment', 'labflow-api', '--image=nginx:1.27', '--replicas=2', '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
console.log('$ kubectl ' + lenh.join(' ') + '   (kubectl THẬT, chỉ phần client — không cần cụm)');
const txt = execFileSync('kubectl', lenh, { env, encoding: 'utf8' });
fs.writeFileSync(D + '/deployment-labflow.yaml', txt);
const dep = yaml.load(txt);
console.log('đọc lại bằng js-yaml: kind=' + dep.kind + ' name=' + dep.metadata.name + ' namespace=' + dep.metadata.namespace + ' replicas=' + dep.spec.replicas + ' image=' + dep.spec.template.spec.containers[0].image);

const etcd = yaml.load(fs.readFileSync(D + '/cp-tot/etcd.yaml', 'utf8')).spec.containers[0].command.find((a) =&gt; a.startsWith('--initial-cluster=')).split('=').slice(1).join('=');
const n = etcd.split(',').length, q = Math.floor(n / 2) + 1;
const R = dep.spec.replicas;

console.log('&#92;nMÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ , kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/ và kubernetes.io/docs/concepts/architecture/cri/ .');
console.log('Bỏ qua: Event, cập nhật status lặp lại, ReplicaSet hash, hàng đợi, thử lại, mạng, kết quả chọn node thật. Chỉ đếm các lần ghi CHÍNH; cụm thật ghi nhiều hơn.');
console.log('etcd đọc từ cp-tot/etcd.yaml: ' + n + ' thành viên ⇒ mỗi lần ghi cần ' + q + '/' + n + ' xác nhận (Raft)&#92;n');

const steps = [
  { ai: 'kubectl', lam: 'gửi POST Deployment labflow-api (kèm chứng chỉ client)', ghi: false, can: [] },
  { ai: 'kube-apiserver', lam: 'xác thực → phân quyền → admission → ghi Deployment', ghi: true, can: ['kube-apiserver', 'etcd'] },
  { ai: 'kube-controller-manager', lam: 'vòng Deployment thấy mong muốn ≠ thực tế → tạo ReplicaSet', ghi: true, can: ['kube-apiserver', 'etcd', 'kube-controller-manager'] },
  { ai: 'kube-controller-manager', lam: 'vòng ReplicaSet → tạo ' + R + ' Pod (chưa có nodeName)', ghi: R, can: ['kube-apiserver', 'etcd', 'kube-controller-manager'] },
  { ai: 'kube-scheduler', lam: 'lọc + chấm điểm node, chỉ ghi spec.nodeName cho từng Pod', ghi: R, can: ['kube-apiserver', 'etcd', 'kube-scheduler'] },
  { ai: 'kubelet (node được chọn)', lam: 'thấy Pod có nodeName của mình → gọi runtime qua CRI, kéo ảnh, chạy container', ghi: false, can: ['kubelet', 'containerd'] },
  { ai: 'kubelet (node được chọn)', lam: 'báo trạng thái Running về apiserver', ghi: R, can: ['kubelet', 'kube-apiserver', 'etcd'] },
];
const chay = (chet) =&gt; {
  const xong = [];
  for (const s of steps) { if (s.can.some((c) =&gt; chet.has(c))) return { xong, dung: s }; xong.push(s); }
  return { xong, dung: null };
};
let rv = 100;
console.log('== Khi mọi thứ sống');
steps.forEach((s, i) =&gt; {
  const w = s.ghi === false ? 0 : s.ghi === true ? 1 : s.ghi;
  const tag = w ? ' [ghi etcd ×' + w + ', resourceVersion ' + (rv + 1) + (w &gt; 1 ? '–' + (rv + w) : '') + ']' : '';
  rv += w;
  console.log((i + 1) + '. ' + s.ai + ': ' + s.lam + tag);
});
console.log('&#92;n== Khi MỘT thành phần chết — chuỗi dừng ở đâu, bạn thấy gì');
const tuc = {
  'kube-apiserver': 'kubectl báo không nối được (connection refused / timeout); Pod đang chạy trên node vẫn chạy tiếp',
  'etcd': 'apiserver còn sống nhưng ghi thất bại ⇒ kubectl create/apply báo lỗi',
  'kube-controller-manager': 'Deployment có trong cụm nhưng KHÔNG có ReplicaSet/Pod nào được tạo',
  'kube-scheduler': 'Pod được tạo nhưng nằm Pending, spec.nodeName rỗng',
  'kubelet': 'Pod đã có nodeName nhưng container không được chạy trên node đó; một lúc sau node chuyển NotReady',
  'containerd': 'kubelet sống nhưng không tạo được container (lỗi runtime trong sự kiện/log của kubelet)',
};
for (const c of ['kube-apiserver', 'etcd', 'kube-controller-manager', 'kube-scheduler', 'kubelet', 'containerd']) {
  const { xong, dung } = chay(new Set([c]));
  console.log('tắt ' + c + ' → làm xong ' + xong.length + '/' + steps.length + ' bước, dừng ở bước ' + (dung ? steps.indexOf(dung) + 1 + ' (' + dung.ai + ', cần ' + c + ')' : '—') + '. Triệu chứng: ' + tuc[c]);
}</code></pre>
<p>Output (the kubectl and js-yaml parts are REAL; everything from the "MÔ PHỎNG" line is a model that keeps the rules of the three documentation pages it cites and ignores what that line lists — the <code>resourceVersion</code> numbers are the model's own counter, not those of a real cluster):</p>
<div class="out">$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 -n labflow --dry-run=client -o yaml   (kubectl THẬT, chỉ phần client — không cần cụm)
đọc lại bằng js-yaml: kind=Deployment name=labflow-api namespace=labflow replicas=2 image=nginx:1.27

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ , kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/ và kubernetes.io/docs/concepts/architecture/cri/ .
Bỏ qua: Event, cập nhật status lặp lại, ReplicaSet hash, hàng đợi, thử lại, mạng, kết quả chọn node thật. Chỉ đếm các lần ghi CHÍNH; cụm thật ghi nhiều hơn.
etcd đọc từ cp-tot/etcd.yaml: 1 thành viên ⇒ mỗi lần ghi cần 1/1 xác nhận (Raft)

== Khi mọi thứ sống
1. kubectl: gửi POST Deployment labflow-api (kèm chứng chỉ client)
2. kube-apiserver: xác thực → phân quyền → admission → ghi Deployment [ghi etcd ×1, resourceVersion 101]
3. kube-controller-manager: vòng Deployment thấy mong muốn ≠ thực tế → tạo ReplicaSet [ghi etcd ×1, resourceVersion 102]
4. kube-controller-manager: vòng ReplicaSet → tạo 2 Pod (chưa có nodeName) [ghi etcd ×2, resourceVersion 103–104]
5. kube-scheduler: lọc + chấm điểm node, chỉ ghi spec.nodeName cho từng Pod [ghi etcd ×2, resourceVersion 105–106]
6. kubelet (node được chọn): thấy Pod có nodeName của mình → gọi runtime qua CRI, kéo ảnh, chạy container
7. kubelet (node được chọn): báo trạng thái Running về apiserver [ghi etcd ×2, resourceVersion 107–108]

== Khi MỘT thành phần chết — chuỗi dừng ở đâu, bạn thấy gì
tắt kube-apiserver → làm xong 1/7 bước, dừng ở bước 2 (kube-apiserver, cần kube-apiserver). Triệu chứng: kubectl báo không nối được (connection refused / timeout); Pod đang chạy trên node vẫn chạy tiếp
tắt etcd → làm xong 1/7 bước, dừng ở bước 2 (kube-apiserver, cần etcd). Triệu chứng: apiserver còn sống nhưng ghi thất bại ⇒ kubectl create/apply báo lỗi
tắt kube-controller-manager → làm xong 2/7 bước, dừng ở bước 3 (kube-controller-manager, cần kube-controller-manager). Triệu chứng: Deployment có trong cụm nhưng KHÔNG có ReplicaSet/Pod nào được tạo
tắt kube-scheduler → làm xong 4/7 bước, dừng ở bước 5 (kube-scheduler, cần kube-scheduler). Triệu chứng: Pod được tạo nhưng nằm Pending, spec.nodeName rỗng
tắt kubelet → làm xong 5/7 bước, dừng ở bước 6 (kubelet (node được chọn), cần kubelet). Triệu chứng: Pod đã có nodeName nhưng container không được chạy trên node đó; một lúc sau node chuyển NotReady
tắt containerd → làm xong 5/7 bước, dừng ở bước 6 (kubelet (node được chọn), cần containerd). Triệu chứng: kubelet sống nhưng không tạo được container (lỗi runtime trong sự kiện/log của kubelet)</div>
<p>Read the "symptom" column: that is the seed of the chapter-10 debugging tree. <em>kubectl cannot connect</em> ⇒ look at the apiserver; <em>a Deployment but no Pods</em> ⇒ look at the controller-manager; <em>Pods Pending, empty nodeName</em> ⇒ look at the scheduler; <em>Pods with a nodeName that do not run</em> ⇒ look at the kubelet and containerd on that node. The model leaves out a lot (see the "Bỏ qua" line), but the cause-and-effect chain is what you must know by heart.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "if the apiserver is off, every Pod dies".</strong> The first row of the symptom table says the opposite: when the apiserver is gone <code>kubectl</code> breaks but running Pods keep running, because containers are processes under the runtime on the node (lesson 1.5). What is lost is the ability to CHANGE things: no creating, editing or moving Pods. That difference sets the urgency of an incident: "we cannot change anything" and "the service is down" are two different things — ask which one before you panic.</p></div>
<h3>6. Starter code 4 — the milestone-1 dossier and the checker 05-cham-moc1.mjs</h3>
<p>The manifests tell you how the cluster is <em>configured</em>; they do not say how it is <em>running</em>. The milestone-1 dossier holds what you measure from the live cluster: which services run under systemd, which Pods are static pods, which ports are really listening, who holds the scheduler's and controller-manager's Lease (lesson 1.4), the mirror Pod names (lesson 1.5), the number of etcd members, the versions. The checker compares the dossier with the manifests — two independent sources that must tell the same story. Below is the SAMPLE dossier (numbers set by the lesson, <em>not</em> measured from a real machine; the UUIDs are obviously fake on purpose):</p>
<pre><code class="language-yaml">cum: labflow
node: cp1
phienBan:
  kubeApiserver: v1.37.0
  kubelet: v1.37.0
dangChay:                 # từ: systemctl is-active … và crictl ps / kubectl -n kube-system get pods
  systemd: [kubelet, containerd]
  staticPod: [etcd, kube-apiserver, kube-controller-manager, kube-scheduler]
congNghe:                 # từ: sudo ss -ltnp  (chỉ các cổng của control plane)
  - { cong: 6443, tienTrinh: kube-apiserver }
  - { cong: 2379, tienTrinh: etcd }
  - { cong: 2380, tienTrinh: etcd }
  - { cong: 10250, tienTrinh: kubelet }
  - { cong: 10257, tienTrinh: kube-controller-manager }
  - { cong: 10259, tienTrinh: kube-scheduler }
lease:                    # từ: kubectl -n kube-system get lease  (cột HOLDER)
  kube-scheduler: cp1_00000000-0000-4000-8000-000000000001
  kube-controller-manager: cp1_00000000-0000-4000-8000-000000000002
mirrorPod: [etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1]
etcdThanhVien: 1</code></pre>
<p>The whole of <code>05-cham-moc1.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const [hs, dir] = process.argv.slice(2);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ , kubernetes.io/docs/tasks/configure-pod-container/static-pod/ (tên mirror Pod), kubernetes.io/releases/version-skew-policy/ .');
console.log('Bỏ qua: không đo máy thật; chỉ kiểm hồ sơ có NHẤT QUÁN với manifest và với các quy tắc đã học ở bài 1.1–1.5.');
console.log('Hồ sơ: ' + hs + '   manifest: ' + dir + '&#92;n');

const h = yaml.load(fs.readFileSync(hs, 'utf8'));
const fl = (t) =&gt; {
  const c = yaml.load(fs.readFileSync(path.join(dir, t + '.yaml'), 'utf8')).spec.containers[0];
  const f = {}; for (const a of c.command) { const m = a.match(/^--([^=]+)=(.*)$/); if (m) f[m[1]] = m[2]; }
  return { f, image: c.image };
};
const api = fl('kube-apiserver'), etcd = fl('etcd');
const cuoi = (u) =&gt; Number(u.replace(/^https?:&#92;/&#92;//, '').split(':').pop());
const minor = (v) =&gt; Number(String(v).replace(/^v/, '').split('.')[1]);
let loi = 0;
const ok = (m) =&gt; console.log('✓ ' + m);
const sai = (m) =&gt; { loi++; console.log('✗ ' + m); };

const TINH = ['etcd', 'kube-apiserver', 'kube-controller-manager', 'kube-scheduler'];
const sd = [...h.dangChay.systemd].sort().join(','), st = [...h.dangChay.staticPod].sort().join(',');
if (sd === 'containerd,kubelet') ok('M1 systemd = kubelet + containerd (hai thứ phải sống TRƯỚC control plane)');
else sai('M1 dịch vụ systemd phải đúng là kubelet và containerd, hồ sơ ghi: [' + h.dangChay.systemd.join(', ') + ']');
if (st === TINH.join(',')) ok('M1 static pod = ' + TINH.length + ' thành phần, khớp 4 tệp manifest');
else sai('M1 static pod phải đúng 4 thành phần (' + TINH.join(', ') + '), hồ sơ ghi: [' + h.dangChay.staticPod.join(', ') + '] — kubelet KHÔNG phải Pod (bài 1.5)');

const mong = TINH.map((t) =&gt; t + '-' + h.node).sort();
const co = [...h.mirrorPod].sort();
const thieu = mong.filter((x) =&gt; !co.includes(x)), thua = co.filter((x) =&gt; !mong.includes(x));
if (!thieu.length &amp;&amp; !thua.length) ok('M2 mirror Pod đúng dạng &lt;tên&gt;-' + h.node);
else sai('M2 mirror Pod phải là &lt;tên Pod&gt;-&lt;tên node&gt;; thiếu: [' + thieu.join(', ') + '] thừa: [' + thua.join(', ') + ']');

const cho = [[cuoi(api.f['secure-port'] ? 'x:' + api.f['secure-port'] : 'x:6443'), 'kube-apiserver'],
  ...etcd.f['listen-client-urls'].split(',').map((u) =&gt; [cuoi(u), 'etcd']).filter(([p], i, a) =&gt; a.findIndex(([q]) =&gt; q === p) === i),
  [cuoi(etcd.f['listen-peer-urls'].split(',')[0]), 'etcd'], [10250, 'kubelet'], [10257, 'kube-controller-manager'], [10259, 'kube-scheduler']];
const dem = Object.fromEntries(h.congNghe.map((x) =&gt; [x.cong, x.tienTrinh]));
const m3 = [];
for (const [p, t] of cho) if (dem[p] !== t) m3.push('cổng ' + p + ' phải của ' + t + ', hồ sơ ghi ' + (dem[p] ?? 'không có'));
for (const x of h.congNghe) if (!cho.some(([p]) =&gt; p === x.cong)) m3.push('cổng ' + x.cong + ' (' + x.tienTrinh + ') không có trong bảng cổng của manifest');
if (!m3.length) ok('M3 sáu cổng khớp manifest và bảng cổng của kubernetes.io');
for (const m of m3) sai('M3 ' + m);

for (const t of ['kube-scheduler', 'kube-controller-manager']) {
  const g = h.lease[t] ?? '';
  if (g.startsWith(h.node + '_')) ok('M4 Lease ' + t + ': holder thuộc node control plane ' + h.node);
  else sai('M4 Lease ' + t + ': holder "' + g + '" không bắt đầu bằng "' + h.node + '_" — ' + t + ' chỉ chạy trên node control plane');
}

const n = etcd.f['initial-cluster'].split(',').length;
if (h.etcdThanhVien === n) ok('M5 etcdThanhVien = ' + n + ' khớp --initial-cluster');
else sai('M5 etcdThanhVien=' + h.etcdThanhVien + ' nhưng --initial-cluster của manifest có ' + n + ' thành viên');

const A = minor(h.phienBan.kubeApiserver), K = minor(h.phienBan.kubelet);
const tagApi = api.image.split(':').pop();
if (tagApi === h.phienBan.kubeApiserver) ok('M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (' + tagApi + ')');
else sai('M6 hồ sơ ghi apiserver ' + h.phienBan.kubeApiserver + ' nhưng ảnh trong manifest là ' + tagApi);
if (K &gt; A) sai('M6 kubelet 1.' + K + ' MỚI hơn apiserver 1.' + A + ' ⇒ không được phép');
else if (A - K &gt; 3) sai('M6 kubelet 1.' + K + ' cũ hơn apiserver 1.' + A + ' quá 3 bản minor');
else ok('M6 kubelet 1.' + K + ' so với apiserver 1.' + A + ': trong giới hạn (không mới hơn, cũ tối đa 3 minor)');
console.log('&#92;nTổng kết: ' + loi + ' lỗi');</code></pre>
<p>Run on the sample dossier (<code>node 05-cham-moc1.mjs ban-do-moc1-mau.yaml cp-tot</code>):</p>
<div class="out">✓ M1 systemd = kubelet + containerd (hai thứ phải sống TRƯỚC control plane)
✓ M1 static pod = 4 thành phần, khớp 4 tệp manifest
✓ M2 mirror Pod đúng dạng &lt;tên&gt;-cp1
✓ M3 sáu cổng khớp manifest và bảng cổng của kubernetes.io
✓ M4 Lease kube-scheduler: holder thuộc node control plane cp1
✓ M4 Lease kube-controller-manager: holder thuộc node control plane cp1
✓ M5 etcdThanhVien = 1 khớp --initial-cluster
✓ M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (v1.37.0)
✓ M6 kubelet 1.37 so với apiserver 1.37: trong giới hạn (không mới hơn, cũ tối đa 3 minor)

Tổng kết: 0 lỗi</div>
<p>And on <code>ban-do-moc1-loi.yaml</code> — a faulty dossier written ahead (the kubelet listed as a static pod, a port mistaken, a Lease sitting on a worker, a kubelet newer than the apiserver…). Read each ✗ line and guess why the dossier is wrong:</p>
<div class="out">✗ M1 dịch vụ systemd phải đúng là kubelet và containerd, hồ sơ ghi: [kubelet]
✗ M1 static pod phải đúng 4 thành phần (etcd, kube-apiserver, kube-controller-manager, kube-scheduler), hồ sơ ghi: [etcd, kube-apiserver, kube-controller-manager, kube-scheduler, kubelet] — kubelet KHÔNG phải Pod (bài 1.5)
✗ M2 mirror Pod phải là &lt;tên Pod&gt;-&lt;tên node&gt;; thiếu: [kube-apiserver-cp1] thừa: [kube-apiserver]
✗ M3 cổng 6443 phải của kube-apiserver, hồ sơ ghi không có
✗ M3 cổng 2380 phải của etcd, hồ sơ ghi không có
✗ M3 cổng 10257 phải của kube-controller-manager, hồ sơ ghi kube-scheduler
✗ M3 cổng 10259 phải của kube-scheduler, hồ sơ ghi kube-controller-manager
✗ M3 cổng 8443 (kube-apiserver) không có trong bảng cổng của manifest
✗ M4 Lease kube-scheduler: holder "w1_00000000-0000-4000-8000-000000000009" không bắt đầu bằng "cp1_" — kube-scheduler chỉ chạy trên node control plane
✓ M4 Lease kube-controller-manager: holder thuộc node control plane cp1
✗ M5 etcdThanhVien=3 nhưng --initial-cluster của manifest có 1 thành viên
✓ M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (v1.37.0)
✗ M6 kubelet 1.38 MỚI hơn apiserver 1.37 ⇒ không được phép

Tổng kết: 11 lỗi</div>
<div class="callout warn"><p><strong>Scope:</strong> the checker verifies the dossier is <em>consistent</em> with the manifests; it cannot prove the dossier was measured honestly — if you invent numbers to match, it will not know. That is why the README must name the command that produced each field (section 7). One detail to watch: M3 treats any port outside the six in the table as an error; a real machine listens on many other ports (for example etcd's metrics port), so when you fill in <code>congNghe</code> list only the six control-plane ports — that is "choosing what to record", not hiding anything.</p></div>
<h3>7. On your kind cluster: copy the manifests and measure the dossier (commands for the learner — kind 2)</h3>
<p>You need the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (file <code>kind-labflow.yaml</code>, cluster name <code>labflow</code> ⇒ the control-plane node is the Docker container <code>labflow-control-plane</code>). Remember: kind builds the cluster WITH kubeadm, so inside the node container you see exactly the layout of lesson 1.1 — static-pod manifests, the kubelet as a systemd service. On the 3 VMs of chapter 2 the commands are the same, only drop <code>docker exec labflow-control-plane</code> and add <code>sudo</code>.</p>
<p><strong>A. Copy the configuration files to your machine and run the map:</strong></p>
<pre><code class="language-bash">mkdir -p cp-cua-toi
for t in kube-apiserver etcd kube-scheduler kube-controller-manager; do
  docker exec labflow-control-plane cat /etc/kubernetes/manifests/$t.yaml &gt; cp-cua-toi/$t.yaml
done
docker exec labflow-control-plane cat /var/lib/kubelet/config.yaml &gt; cp-cua-toi/kubelet-config.yaml
docker exec labflow-control-plane cat /etc/containerd/config.toml &gt; cp-cua-toi/containerd-config.toml
node 01-ban-do.mjs cp-cua-toi | tee docs-ban-do.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the MAP table has exactly five rows (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet) and the CROSS-CHECK part prints lines starting with ✓, ! or ✗. I do NOT pre-write each line because the words inside your cluster's manifests (versions, the node container's IP address) differ from this lesson. A reasonable expectation by the docs: K1, K2, K4, K5, K7, K8, K10 are ✓; K11 is ! because kind has one control plane. (From kubeadm 1.34 the probes use a <em>named</em> port, <code>probe-port</code>, instead of a number; K4 looks that name up in the container's <code>ports</code>.) If a ✗ appears on a cluster that runs well, do not change the cluster — see the "Scope of the checker" box in section 2, record the ✗ line in the README and compare it with the kubeadm docs. <strong>Done when:</strong> <code>docs-ban-do.txt</code> has all five map rows and you can explain each ✗ or ! line (if any).</p></div>
<p><strong>B. Measure the dossier — one command per field (write the commands in the README):</strong></p>
<pre><code class="language-bash"># dangChay.systemd — are kubelet and containerd running systemd services?
docker exec labflow-control-plane systemctl is-active kubelet containerd
# dangChay.staticPod — the control-plane containers sit under the runtime
docker exec labflow-control-plane crictl ps
# mirrorPod — the static Pod names as the apiserver sees them
kubectl -n kube-system get pods -o name
# lease — who holds the lock (HOLDER column)
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
# congNghe — listening ports
docker exec labflow-control-plane ss -ltnp
# phienBan
kubectl version
docker exec labflow-control-plane kubelet --version
# etcdThanhVien — count the members in --initial-cluster of the etcd manifest
docker exec labflow-control-plane grep initial-cluster= /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>systemctl is-active</code> prints two lines <code>active</code>; <code>crictl ps</code> lists containers named <code>etcd</code>, <code>kube-apiserver</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code> in a running state (plus other containers such as kube-proxy, CoreDNS, the CNI); <code>get pods -o name</code> shows four Pods of the form <code>pod/&lt;name&gt;-labflow-control-plane</code>; <code>get lease</code> has two rows, the HOLDER column starting with the node name, an underscore, then a long UUID; <code>ss</code> shows ports 6443, 2379, 2380, 10250, 10257, 10259 (the six you record in the dossier); <code>kubectl version</code> prints Client Version and Server Version. If the kind node has no <code>ss</code> command, write in the README "ports taken from the flags in the manifests and the kubernetes.io port table" instead of inventing a measurement. For <code>node</code> in the dossier, use the real control-plane node name (<code>labflow-control-plane</code>) and adjust the mirror Pod names to match. <strong>Done when:</strong> <code>node 05-cham-moc1.mjs ban-do-moc1.yaml cp-cua-toi</code> prints <code>Tổng kết: 0 lỗi</code>.</p></div>
<div class="callout ok"><p><strong>Reading the <code>ss -ltnp</code> result:</strong> look at the <em>Local Address</em> column. <code>127.0.0.1:10257</code> and <code>127.0.0.1:10259</code> (controller-manager, scheduler) are usually bound to loopback only — the process listens, but other machines CANNOT connect; only <code>0.0.0.0</code> or <code>*</code> means listening on every address. Compare with the <code>--bind-address</code> flag in the map (section 2). The <code>congNghe</code> dossier field and the grader compare port NUMBERS only, so "listens on a port" does not mean "open to the outside". The kubernetes.io port table lists the ports components <em>listen</em> on, not a list of ports to open in the firewall for every source — which port is opened to whom is a decision you make yourself.</p></div>
<h3>8. 💡 Hints — three levels, read in order</h3>
<p>Try first. Read level 1 only when stuck, then 2, then 3.</p>
<div class="callout ok"><p><strong>Level 1 — a way to think.</strong> For a ✗ line of the cross-checker ask: "who are the two sides of this joint, and which side <em>exits or cannot connect</em>?" Then compare with the symptom table in section 5: kubectl cannot connect, or a Deployment without Pods, or Pods Pending? For a ✗ line of <code>03</code> ask: which CA signed this certificate (the issuer column in section 4), and which CA does the manifest tell the verifier to use?</p></div>
<div class="callout ok"><p><strong>Level 2 — closer.</strong> Errors K3 and K8 stop the control plane <em>at once</em> (the container exits, or the kubelet never sees the file) — the tools to see that are <code>crictl ps -a</code> and <code>crictl logs</code> on the node (lesson 1.5), not <code>kubectl</code>, since the apiserver may not be up. Errors K1 and K2 look the same from outside: the apiserver cannot reach etcd, so its container keeps exiting and <code>kubectl</code> is refused. K9 breaks things <em>midway</em>: Pods start but do not stay stable. K5, K6, K7 are "silent" errors: the cluster may look fine until a Service is created or an upgrade is attempted.</p></div>
<div class="callout ok"><p><strong>Level 3 — near the solution.</strong> Each error is fixed by bringing ONE side to the value of the other: edit the flag in the static-pod manifest (the kubelet recreates the Pod when the file changes — lesson 1.5), or edit the kubelet / containerd configuration and restart that systemd service. K7 alone is not fixed by a "flag" but by the image version, following the upgrade order (Chapter 3). The full solution table is at the end of the lesson.</p></div>
<h3>9. CKA-style tasks (practice — not a leaked real exam)</h3>
<p>The current CKA curriculum (v1.37) stresses real command-line work and cluster troubleshooting; the tasks below are practice tasks written for chapter 1, not exam questions and not a guess at the exam. They assume you are on a machine whose <code>kubectl</code> points at the kind cluster <code>labflow</code> of lesson 0.1.</p>
<p><strong>Task 1 (6 minutes):</strong> without <code>kubectl</code>, write three lines into <code>/tmp/t1.txt</code>: the port <code>kube-apiserver</code> listens on, the path of the CA file it uses to verify client certificates, and the <code>--etcd-servers</code> address.</p>
<p><strong>Task 2 (8 minutes):</strong> break the scheduler the way error K3 does (mistype the kubeconfig path), confirm a new Pod stays Pending, find the cause with <code>crictl</code> on the node, then repair it and confirm the Pod is placed on a node.</p>
<p><strong>Task 3 (6 minutes):</strong> with <code>kubectl create</code>, generate the manifest of a Deployment <code>labflow-api</code> (2 replicas, image <code>nginx:1.27</code>, namespace <code>labflow</code>) WITHOUT creating anything on the cluster, then edit it so the Pods run on a specific node <em>without the scheduler</em>.</p>
<p>Solutions as commands (read after trying). Task 1:</p>
<pre><code class="language-bash">docker exec labflow-control-plane grep -E -e '--secure-port|--client-ca-file|--etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml
# the same three values, one per line, into /tmp/t1.txt
for k in secure-port client-ca-file etcd-servers; do
  docker exec labflow-control-plane grep -o -e "--$k=[^ ]*" /etc/kubernetes/manifests/kube-apiserver.yaml
done &gt; /tmp/t1.txt
cat /tmp/t1.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> only two lines if your manifest has no <code>--secure-port</code> (then the apiserver uses its default 6443 — write 6443 and say "default"); the two other lines are a path to <code>ca.crt</code> under <code>/etc/kubernetes/pki</code> and an address like <code>https://127.0.0.1:2379</code>. <strong>Done when:</strong> <code>cat /tmp/t1.txt</code> has all three values (including the default port you add by hand) and you can point to each in the output of <code>01-ban-do.mjs</code>.</p></div>
<p>Task 2 (keep a backup so you can restore — you are editing a real control-plane component of the lab cluster):</p>
<pre><code class="language-bash"># 1) a backup to restore from
docker exec labflow-control-plane cp /etc/kubernetes/manifests/kube-scheduler.yaml /tmp/kube-scheduler.yaml.bak
# 2) mistype the kubeconfig path (a missing letter e)
docker exec labflow-control-plane sed -i 's#--kubeconfig=/etc/kubernetes/scheduler.conf#--kubeconfig=/etc/kubernetes/schduler.conf#' /etc/kubernetes/manifests/kube-scheduler.yaml
# 3) create a new Pod and see whether it gets placed
kubectl create namespace labflow
kubectl -n labflow run thu --image=nginx:1.27
kubectl -n labflow get pod thu
# 4) find the cause on the node
docker exec labflow-control-plane crictl ps -a --name kube-scheduler
docker exec labflow-control-plane crictl logs $(docker exec labflow-control-plane crictl ps -a --name kube-scheduler -q | head -n 1)
# 5) restore
docker exec labflow-control-plane cp /tmp/kube-scheduler.yaml.bak /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl -n labflow get pod thu -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after step 2, within a short while (the kubelet scans the manifest folder periodically — tens of seconds) the <code>kube-scheduler</code> container exits and is recreated repeatedly; <code>get pod thu</code> shows STATUS <code>Pending</code> and no node in the NODE column with <code>-o wide</code>; <code>crictl ps -a</code> lists several <code>kube-scheduler</code> containers in the Exited state; <code>crictl logs</code> of the most recent one has a line saying the kubeconfig file cannot be read (exact wording depends on the version — do not compare word for word). After step 5, within a minute or two the Pod turns <code>Running</code> and the NODE column shows a worker's name. Note: the apiserver does NOT die in this exercise, so <code>kubectl</code> still answers — the difference from a broken apiserver manifest. <strong>Done when:</strong> you saw the Pod Pending then Running, and can point to the log line that names the cause.</p></div>
<p>Task 3. The first two commands were already run for real in program 04 (kubectl v1.34.1); program 06 does the nodeName edit and reads it back with js-yaml:</p>
<pre><code class="language-bash">kubectl create namespace labflow   # skip if it exists from task 2
kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 -n labflow --dry-run=client -o yaml &gt; dep.yaml
# add one line under spec.template.spec (same level as containers): nodeName: &lt;your node name&gt;
# with kind: kubectl get nodes  -&gt;  for example labflow-worker2
kubectl apply -f dep.yaml
kubectl -n labflow get pods -o wide</code></pre>
<div class="out">đọc lại: kind=Deployment name=labflow-api replicas=2 template.spec.nodeName=w2
Quy tắc (kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/): Pod đã có spec.nodeName thì kube-scheduler bỏ qua; kubelet của node đó nhận thẳng.
Cái giá: không còn lọc taint/request ⇒ nếu w2 hết chỗ hay có taint, Pod vẫn bị ép vào đó và kubelet của node đó vẫn có thể từ chối nếu không đủ tài nguyên.</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> both <code>labflow-api</code> Pods show in the NODE column exactly the node you wrote in <code>nodeName</code>, and their status reaches <code>Running</code>. If you do task 3 while the scheduler is broken (between steps 2 and 5 of task 2), the Pods still run — because the scheduler is bypassed entirely. Note: program 06 uses <code>w2</code> as the sample node name for the 3 VMs of chapter 2; on kind use the real node name. <strong>Done when:</strong> <code>kubectl -n labflow get pods -o wide</code> shows both Pods on the chosen node.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing a control-plane manifest on a live cluster without a backup.</strong> Task 2 starts with <code>cp … .bak</code> because one wrong letter in the <em>apiserver</em> manifest kills <code>kubectl</code> and you lose the tool you would use to repair it. An administrator's standard reflex: (1) copy the file OUTSIDE the manifest folder (like <code>/tmp</code> in task 2) — the kubelet reads that folder, so a copy left inside could be taken as a second static pod; do not rely on whether a file suffix is safe; (2) change one thing; (3) check; (4) roll back if wrong. Lesson 10.3 teaches how to rescue when the apiserver is already dead.</p></div>
<h3>10. Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Pts</th><th>Pass when</th></tr></thead><tbody>
<tr><td>The map of your cluster</td><td>2</td><td><code>docs-ban-do.txt</code> from your kind cluster has all five rows; every ✗/! has one explanatory sentence in the README</td></tr>
<tr><td>Reading the errors of cp-hong</td><td>2</td><td>All 10 errors, each with a symptom + a fix written BEFORE reading the solution; at least 8/10 right</td></tr>
<tr><td>Who verifies whom (PKI)</td><td>1</td><td>Explains correctly why the cluster CA cannot stand in for the etcd CA, quoting the openssl error line</td></tr>
<tr><td>The write chain</td><td>1</td><td>A handwritten prediction before running 04; at least 5/6 symptoms match</td></tr>
<tr><td>Milestone-1 dossier</td><td>2</td><td><code>05-cham-moc1.mjs</code> prints <code>Tổng kết: 0 lỗi</code> on a dossier you measured yourself; the README names the command for each field</td></tr>
<tr><td>Three CKA-style tasks</td><td>1</td><td>All three meet their check within the suggested time (or you state why not)</td></tr>
<tr><td>Git and README</td><td>1</td><td>The repo has the tag <code>moc-1</code>, the README lists the files and how to rerun</td></tr>
</tbody></table>
<h3>11. For cuongthai.com: one VPS, no cluster — where does this "map" live?</h3>
<p>cuongthai.com has no control plane: Cloudflare → nginx → Docker Compose on one VPS, deployed by the script <code>deploy-nha.sh</code>. But it has every kind of "joint" — they just live in the Compose file, the nginx config and <code>.env</code>, and are checked by a smoke test rather than a cross-checker: nginx must forward requests to the port the backend listens on; the backend must point at the right PostgreSQL and Redis; the image must match its base (Alpine/musl versus glibc — exactly the 18/08/2026 error, API down with 502 for about seven minutes). The post-deploy smoke test (call the core GET routes, treat a 404 as broken) does what the cross-checker of this lesson does: it checks the BEHAVIOUR of the joint, since the syntax is already green. For one VPS that is enough and cheap. A cross-checker dedicated to manifests only pays off when MANY components are edited by MANY people, or when one wrong joint takes down the whole platform — which is exactly the situation of a self-managed cluster for a customer.</p>
<h3>12. How it is done at a company</h3>
<ul><li><strong>A self-hosted cluster at a customer (bank, telecom — said qualitatively):</strong> the port map is the firewall-opening request — each port in the official kubernetes.io table (6443, 2379–2380, 10250, 10257, 10259…) needs an approved source–destination. The customer's network team wants to see "which port, who connects to whom", and you hand them the very map this lesson produces.</li>
<li><strong>Configuration in Git, no hand edits on machines:</strong> kubeadm generates the manifests from a config file; if you edit directly on a node, the next upgrade may overwrite it (kubeadm regenerates manifests from the stored configuration — details in Chapter 3, check the kubeadm upgrade docs). The cross-check runs as a CI step on the config before it is applied.</li>
<li><strong>A change request before touching the control plane:</strong> attach the checker's output (before/after) to the ticket; apply node by node; a second person reviews.</li>
<li><strong>The first-week intern:</strong> usually allowed to read, not yet to change. A map like <code>docs-ban-do.txt</code> with "the things I am unsure of" is what a mentor wants — it shows you know what runs where, and the edge of your own knowledge.</li>
<li><strong>Expiring certificates — the first thing a real administrator checks:</strong> the PKI map in section 4 only prints the lifetimes of toy certificates. On a real kubeadm cluster run <code>sudo kubeadm certs check-expiration</code> and compare its expiry column with section 4. Leaf certificates issued by kubeadm expire after 1 year; once expired, the cluster "spontaneously" rejects <code>kubectl</code> although nobody changed anything. <code>kubeadm upgrade</code> renews these certificates automatically (see lesson 5.1).</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider owns the manifests of the apiserver, etcd, scheduler and controller-manager — you have no control-plane <code>/etc/kubernetes/manifests</code> to edit or copy. What stays with the team: versions (skew against nodes), add-ons, address ranges, permissions; the map here is drawn for self-hosted clusters, for managed ones you read the provider's documentation.</li></ul>
<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher):</strong> "In a kubeadm cluster, what runs under systemd and what is a Pod?" <em>Model answer:</em> the kubelet and the container runtime (containerd) are systemd services on the node; the apiserver, etcd, scheduler and controller-manager are static pods — the kubelet reads YAML in <code>staticPodPath</code> (usually <code>/etc/kubernetes/manifests</code>) and runs them itself, then creates mirror Pods so <code>kubectl</code> can see them. <em>Follow-up:</em> "Why can't the kubelet be a Pod?" — the kubelet is what runs Pods, so it must be alive first. <em>Common mistake:</em> saying "everything is a Pod" or "everything is a systemd service".</p>
<p><strong>Question 2 (intern/fresher):</strong> "Walk me through what happens after <code>kubectl create deployment</code>." <em>Model answer:</em> kubectl sends the request to the apiserver → authentication, authorization, admission → written to etcd → the controller-manager sees the Deployment, creates a ReplicaSet, then Pods → the scheduler picks a node and only writes <code>nodeName</code> → the kubelet on that node sees the Pod and calls the runtime over CRI to run the containers → reports status back. <em>Follow-up:</em> "Does the scheduler run containers?" — no, it only writes nodeName. <em>Common mistake:</em> believing the scheduler or controller-manager runs containers.</p>
<p><strong>Question 3 (1–2 years):</strong> "<code>kubectl get pods</code> says connection refused. What do you do first?" <em>Model answer:</em> check that the kubeconfig points at the right server/context; then go onto the control-plane node and use tools that do not depend on the apiserver: <code>systemctl status kubelet</code>, <code>crictl ps -a</code> to see whether the <code>kube-apiserver</code> container is running or exiting repeatedly, <code>crictl logs</code> to read the error; if it exits, suspect the manifest (typo, flag, certificate) or etcd. <em>Follow-up:</em> "Why not <code>kubectl logs</code>?" — kubectl needs the apiserver itself. <em>Common mistake:</em> saying "rebuild the cluster" at once, or forgetting that application Pods may still be running.</p>
<p><strong>Question 4 (3+ years):</strong> "The control-plane manifests are valid YAML yet the cluster does not start — name three kinds of 'joint mismatch' and how you stop them before applying." <em>Model answer:</em> the apiserver points at etcd with the wrong port or the wrong CA; a path in a flag has no matching volumeMount, or a probe uses the wrong port; versions or address ranges differ between components; the kubelet's cgroup driver differs from the runtime's. Stop them with configuration in Git plus a cross-check/CI step, apply node by node, keep a copy outside the manifest folder, and have a rollback runbook. <em>Follow-up:</em> "Can you use <code>kubectl apply --dry-run</code> on a static-pod manifest?" — partly: a static-pod manifest is still a valid Pod object, so <code>kubectl apply --dry-run=server -f</code> (or <code>kubectl create --dry-run=server</code>) against an existing cluster checks schema, syntax and admission. But a static Pod does not go through the apiserver when it runs, so that cannot check the relations between components (ports, CAs, <code>volumeMount</code>s, <code>staticPodPath</code>) — which is why you still need the cross-checker, CI and node-by-node rollout. <em>Common mistake:</em> listing only syntax errors, never mentioning the relations between components.</p>
<h3>14. 🚀 Stretch challenges</h3>
<ul><li>Add a K12 check to <code>01-ban-do.mjs</code>: if etcd's <code>--initial-cluster</code> has three members, the apiserver's <code>--etcd-servers</code> should list all three client addresses or one local address — decide the rule yourself and cite your source (the kubeadm high-availability page).</li>
<li>Write a <code>cp-ha/</code> with three manifest folders for three control planes and change <code>05-cham-moc1.mjs</code> so that the Lease has exactly ONE holder, located on one of the three nodes.</li>
<li>Extend <code>03-pki-doi-chieu.mjs</code> to also report the days left on each certificate (<code>openssl x509 -enddate</code>) and warn below a threshold you choose; state clearly that it is your threshold, not kubeadm's.</li>
<li>Break the kind cluster with error K8 (wrong <code>staticPodPath</code>) on one worker, drop a sample static pod into the RIGHT and the WRONG folder, and explain with the map why only one of them runs.</li></ul>
<h3>🛠 Project milestone 1 — the control-plane map of the LabFlow cluster itself</h3>
<p>This milestone applies to the topic you registered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (and already used in milestone 0, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">0.2</a>). Milestone 0 proved three machines are fit; milestone 1 proves you <em>understand what the cluster is running</em> — on the kind cluster <code>labflow</code> of lesson 0.1 (kind is built with kubeadm, so its structure matches the chapter-2 cluster; in Chapter 2 you repeat exactly this map on the 3 VMs to see the differences). A self-chosen topic follows the same requirements plus 2–3 sentences: whom this map helps.</p>
<h4>✅ Required for the milestone</h4>
<ol><li>The folder <code>labflow-cluster/moc1/</code> in Git contains: <code>01-ban-do.mjs</code>, <code>03-pki-doi-chieu.mjs</code>, <code>05-cham-moc1.mjs</code>, <code>cp-cua-toi/</code> (manifests copied from the cluster), <code>ban-do-moc1.yaml</code> (real measurements), <code>docs/ban-do.txt</code> (the output of 01 on your cluster), <code>README.md</code>.</li>
<li>The README lists the <em>commands</em> that produced each field of <code>ban-do-moc1.yaml</code>, plus one sentence explaining each ✗ or ! line of <code>docs/ban-do.txt</code> (K11 is ! because kind has one control plane — say what you would do differently on a real cluster).</li>
<li><code>node 05-cham-moc1.mjs ban-do-moc1.yaml cp-cua-toi</code> prints <code>Tổng kết: 0 lỗi</code>.</li>
<li>A page <code>docs/ai-ghi-gi.md</code> (8–12 lines, in your words): the path from <code>kubectl create deployment</code> to a running container, and for each of the six components "if it dies, what you see".</li>
<li>The <code>deTai</code> field in the README holds the topic code (a–e) and one line from the table below.</li></ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Run the same map on a kind worker node (<code>labflow-worker</code>): it has no control-plane manifests — record what you see in <code>/etc/kubernetes/manifests</code> and why.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for the team's SWP391 project</td><td>A one-page cheat sheet for the team: when a teammate's <code>kubectl</code> cannot connect, which component to look at first (taken from the symptom table in section 5)</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>Run <code>ls -l</code> on the control-plane node's <code>/etc/kubernetes/pki</code> and record who can read the <code>.key</code> files; list the simulated sensitive data that will sit in Secrets (encryption in Chapter 5)</td></tr>
<tr><td>(c) A two-team cluster with quotas and a default-deny NetworkPolicy</td><td>List what the two teams share on the map: ONE apiserver, ONE etcd, ONE scheduler — and a sentence on where one team could slow the other (quotas in Chapter 8)</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI jobs</td><td>Pick one worker as the "simulated GPU machine" and record which services run on it (<code>systemctl is-active kubelet containerd</code>); taints/affinity in Chapter 7</td></tr>
<tr><td>(e) Self-chosen</td><td>2–3 sentences: whom this map helps, and what you will prove at each later stage of the project</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>docs/ban-do.txt</code>, produced by your own cluster, has all five map rows.</li><li><code>05-cham-moc1.mjs</code> prints <code>Tổng kết: 0 lỗi</code> on the dossier you measured, and the README names the command for each field.</li><li><code>docs/ai-ghi-gi.md</code> states the right order: apiserver → etcd → controller-manager → scheduler (only writes nodeName) → kubelet → runtime.</li><li>The repo has the tag <code>moc-1</code>.</li></ul></div>
<h4>📤 Submit</h4><ul><li>repository link + tag <code>moc-1</code></li><li>a screenshot or the file <code>docs/ban-do.txt</code> and the last line of <code>05-cham-moc1.mjs</code></li></ul><p>Paste the repository link (and the tag) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>
<h3>✅ Reference solution (read only after you finished)</h3>
<p>The real <code>diff</code> between <code>cp-tot</code> and <code>cp-hong</code> (a <code>&lt;</code> line is the good version, a <code>&gt;</code> line the broken one):</p>
<div class="out">== etcd.yaml
&lt;         - --data-dir=/var/lib/etcd
&gt;         - --data-dir=/var/lib/etcd-moi
== kube-apiserver.yaml
&lt;         - --etcd-servers=https://127.0.0.1:2379
&lt;         - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
&gt;         - --etcd-servers=https://127.0.0.1:2380
&gt;         - --etcd-cafile=/etc/kubernetes/pki/ca.crt
&lt;         httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
&gt;         httpGet: { host: 192.168.64.10, path: /livez, port: 6444, scheme: HTTPS }
== kube-controller-manager.yaml
&lt;         - --cluster-cidr=10.244.0.0/16
&gt;         - --cluster-cidr=10.100.0.0/16
&lt;         - --service-cluster-ip-range=10.96.0.0/12
&gt;         - --service-cluster-ip-range=10.96.0.0/16
== kube-scheduler.yaml
&lt;       image: registry.k8s.io/kube-scheduler:v1.37.0
&gt;       image: registry.k8s.io/kube-scheduler:v1.34.0
&lt;         - --kubeconfig=/etc/kubernetes/scheduler.conf
&gt;         - --kubeconfig=/etc/kubernetes/schduler.conf
== kubelet-config.yaml
&lt; cgroupDriver: systemd
&gt; cgroupDriver: cgroupfs
&lt; staticPodPath: /etc/kubernetes/manifests
&gt; staticPodPath: /etc/kubernetes/manifest</div>
<p>The ten errors, their symptoms and fixes:</p>
<table><thead><tr><th>Check</th><th>Error</th><th>Symptom you would see</th><th>Where to fix</th></tr></thead><tbody>
<tr><td>K1</td><td>the apiserver points at etcd port 2380 (the peer port)</td><td>the apiserver cannot finish starting: its container exits and is recreated over and over (<code>crictl ps -a</code>), <code>kubectl</code> says connection refused; <code>crictl logs</code> reports an etcd connection error</td><td><code>--etcd-servers</code> back to port 2379 in the apiserver manifest</td></tr>
<tr><td>K2</td><td><code>--etcd-cafile</code> points at the cluster CA</td><td>the TLS handshake to etcd fails (<code>03</code> shows P3 ✗; on a real cluster an x509 error in the apiserver log)</td><td><code>--etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt</code></td></tr>
<tr><td>K3</td><td>etcd <code>--data-dir=/var/lib/etcd-moi</code> has no volumeMount</td><td>etcd starts but writes into the container's own layer: data lost when the Pod is recreated — a dangerous error because the cluster "looks" normal</td><td>put <code>--data-dir</code> back to <code>/var/lib/etcd</code>, or change the volume TOO if the move is intentional</td></tr>
<tr><td>K3</td><td>scheduler <code>--kubeconfig=…/schduler.conf</code> (a missing letter e)</td><td>the scheduler container exits repeatedly; new Pods Pending, nodeName empty (the symptom table in section 5)</td><td>fix the spelling in the scheduler manifest</td></tr>
<tr><td>K4</td><td>apiserver livenessProbe on port 6444</td><td>the kubelet sees the probe fail and restarts the apiserver in a loop; <code>kubectl</code> works on and off</td><td>probe back to port 6443 (same as <code>--secure-port</code>)</td></tr>
<tr><td>K5</td><td>controller-manager Service range /16, apiserver /12</td><td>silent: the apiserver keeps allocating ClusterIPs normally; the overlap of the Pod range with the Service range only shows when a node is added or a <code>PodCIDR</code> is allocated</td><td>both the same value — kubeadm sets both from one configuration</td></tr>
<tr><td>K6</td><td><code>--cluster-cidr</code> 10.100.0.0/16 overlaps the Service range 10.96.0.0/12</td><td>silent: Pods and Services may receive overlapping addresses, flaky connections</td><td>pick a Pod range that overlaps neither the Service range nor the node network (in chapter 2 it is kubeadm's <code>podSubnet</code>)</td></tr>
<tr><td>K7</td><td>scheduler 1.34 versus apiserver 1.37</td><td>beyond the version skew policy (at most one minor older); behaviour is not guaranteed</td><td>bring the scheduler to the same version or one minor older — through the upgrade procedure (Chapter 3), not by editing the tag by hand</td></tr>
<tr><td>K8</td><td>kubelet <code>staticPodPath=/etc/kubernetes/manifest</code> (missing s)</td><td>after the kubelet restarts: no control-plane static pod is run any more</td><td>fix <code>staticPodPath</code> in <code>/var/lib/kubelet/config.yaml</code> then <code>systemctl restart kubelet</code></td></tr>
<tr><td>K9</td><td>kubelet cgroupfs, containerd SystemdCgroup=true</td><td>per the docs: both must use the same driver; if they differ, Pods (static Pods too) restart repeatedly, the sandbox may fail to be created, and the node becomes unstable</td><td>set <code>cgroupDriver: systemd</code> in the kubelet configuration (matching containerd) then restart the kubelet — see lesson 2.1</td></tr>
</tbody></table>
<p>As for <code>ban-do-moc1-loi.yaml</code>, it has 11 ✗ lines (output in section 6): the kubelet wrongly listed as a static pod and containerd missing from systemd (M1, two lines); the apiserver mirror Pod missing the node-name suffix (M2); a port table missing 6443 and 2380 and containing a non-existent 8443 (M3, three lines) plus ports 10257/10259 swapped (M3, two lines); the scheduler's Lease sitting on a worker (M4); etcd declared with three members while the manifest has one (M5); kubelet 1.38 newer than apiserver 1.37 (M6). A sample README layout for the milestone:</p>
<pre><code class="language-text">labflow-cluster/moc1/
  01-ban-do.mjs  03-pki-doi-chieu.mjs  05-cham-moc1.mjs
  cp-cua-toi/            # kube-apiserver.yaml etcd.yaml kube-scheduler.yaml kube-controller-manager.yaml kubelet-config.yaml containerd-config.toml
  ban-do-moc1.yaml       # numbers measured from YOUR cluster
  docs/ban-do.txt        # output of: node 01-ban-do.mjs cp-cua-toi
  docs/ai-ghi-gi.md      # kubectl create deployment -&gt; running container; what you see when each component dies
  README.md              # the command for each field + one sentence per x or ! line</code></pre>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>In <code>labflow-cluster/moc1</code> save <code>01-ban-do.mjs</code>, <code>02-pki.sh</code>, <code>03-pki-doi-chieu.mjs</code>, <code>04-chuoi-ghi.mjs</code>; copy the manifests from your kind cluster (section 7A) and run <code>node 01-ban-do.mjs cp-cua-toi</code>.</li><li>Copy the real PKI: <code>docker cp labflow-control-plane:/etc/kubernetes/pki ./pki-cua-toi</code> (it holds the CA's private keys: add <code>pki-cua-toi/</code> to <code>.gitignore</code> first, never commit it, delete it when done), then run <code>node 03-pki-doi-chieu.mjs cp-cua-toi pki-cua-toi</code>.</li><li>Run <code>bash 02-pki.sh</code> and compare the toy certificate table (CAs 10 years, leaf certificates 1 year) with <code>openssl x509 -noout -subject -issuer -enddate -in pki-cua-toi/apiserver.crt</code>.</li><li>Write down on paper "if the scheduler is off, I will see…", then run <code>node 04-chuoi-ghi.mjs</code> and compare with the line "tắt kube-scheduler".</li></ol><p><strong>Done when:</strong> step 1 prints a five-row map and you can read the kube-apiserver port in the "cổng" column; step 2 prints <code>Tổng kết: 0 chứng chỉ không được CA tương ứng tin</code> (if different, record the differing line — do not change the cluster); in step 3 you can point out that the issuer column of <code>apiserver.crt</code> is the cluster CA; your step-4 prediction matches the output.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cross-check</span><span class="v">Comparing two independent sources of the same appointment (a port, a CA, an address range) to catch errors neither shows alone.</span></div>
  <div class="kv"><span class="k">Static pod / mirror Pod</span><span class="v">A Pod the kubelet runs from a YAML file in staticPodPath; the mirror Pod is its reflection on the apiserver, named <Pod>-<node>.</span></div>
  <div class="kv"><span class="k">Lease</span><span class="v">The API object the scheduler and controller-manager use to elect one active instance; the HOLDER column shows who holds it.</span></div>
  <div class="kv"><span class="k">CA (Certificate Authority)</span><span class="v">The party that signs certificates; a certificate only counts for a verifier that trusts the CA that signed it. A kubeadm cluster has three CAs: cluster, etcd, front-proxy.</span></div>
  <div class="kv"><span class="k">Version skew</span><span class="v">The allowed version gap between components; scheduler/controller-manager are never newer than the apiserver and at most one minor older.</span></div>
  <div class="kv"><span class="k">cgroup driver</span><span class="v">How the kubelet and the container runtime manage Pod resources together; both must use the same driver (usually systemd).</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">The kubelet configuration field naming the folder the kubelet scans for manifests; kubeadm uses /etc/kubernetes/manifests.</span></div>
  <div class="kv"><span class="k">nodeName</span><span class="v">The Pod spec field the scheduler writes; set it by hand and the scheduler skips that Pod.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>The most dangerous control-plane errors usually sit at the JOINT between two components — each file alone is still valid YAML.</li><li>The cross-checker (<code>01</code>) catches static joints; <code>openssl verify</code> by flag (<code>03</code>) catches certificate joints; both only prove "matches", not "healthy".</li><li>The cause-and-effect chain apiserver → etcd → controller-manager → scheduler → kubelet → runtime gives you the seed of a debugging tree: which symptom points at which component.</li><li>With a dead apiserver you cannot change anything, but running Pods keep running; with a dead scheduler new Pods stay Pending.</li><li>Editing a control-plane manifest: keep a backup OUTSIDE the manifest folder, change one thing, check, roll back if wrong; the tool when the apiserver is dead is <code>crictl</code>, not <code>kubectl</code>.</li><li>Project milestone 1 is the control-plane map produced by YOUR OWN cluster, with the command for each field.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/ports-and-protocols/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Ports and Protocols</span><span class="lc-sub">The official port table for control plane and workers — the source of ports 6443, 2379–2380, 10250, 10257, 10259 in the map.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of certificates and CAs in /etc/kubernetes/pki — compare with programs 02 and 03.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">The official page on staticPodPath and mirror Pods — the base of checks K3 and K8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The version-skew rules that K7 and M6 apply — read the official table before choosing versions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents, including the Reddit 2023 and Datadog 2023 write-ups — read them to see joints break in real life.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Lab + Mốc dự án 1</span>
<h2>Bản đồ control plane: kiểm chéo các mối nối giữa apiserver, etcd, scheduler, controller-manager và kubelet</h2>
<p class="lead">Năm bài của chương 1 mở từng thành phần ra xem. Bài lab này làm việc khó hơn: nhìn vào <strong>chỗ nối</strong> giữa chúng — nơi mỗi tệp cấu hình riêng lẻ đều "hợp lệ" mà cả cụm vẫn không lên. Bạn sẽ chạy một bộ kiểm chéo trên manifest của control plane, chạy openssl thật để xem "CA nào kiểm chứng chỉ nào", xem chuỗi "ai ghi gì vào etcd" sau một lệnh kubectl, rồi vẽ bản đồ control plane của CHÍNH cụm kind của bạn — Mốc dự án 1 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-1-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-1-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 1: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s">bài 1.1</a> (ba "kiểu nhà ở" và bản đồ tệp trong /etc/kubernetes), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2</a> (đường đi một request, cờ của apiserver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3</a> (Raft, quorum, CA riêng của etcd), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">bài 1.4</a> (scheduler chỉ ghi nodeName, vòng đối soát, lệch phiên bản) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">bài 1.5</a> (kubelet là dịch vụ systemd, CRI, static pod). Bài này KHÔNG giảng lại: nó dùng cả năm cùng lúc. Mỗi phép kiểm bên dưới ghi rõ nó thuộc bài nào — chỗ nào bạn lúng túng thì quay lại đúng bài đó.</p></div>
<h3>1. Đề bài: tuần đầu thực tập, một ticket</h3>
<p class="note-ct">Tình huống minh hoạ (không phải sự việc có thật): mentor ở dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps — "Trước khi anh cho em sửa bất cứ thứ gì trên control plane, em vẽ cho anh bản đồ của cụm lab: cái gì chạy bằng cách nào, nghe cổng nào, nói chuyện với ai, tin CA nào. Rồi em chứng minh bản đồ đó không có chỗ nối nào lệch." Đây là kiểu việc thật của tuần đầu: được đọc, chưa được sửa; và báo cáo đọc-được quý hơn lời hứa "em hiểu rồi".</p>
<p>Bạn sẽ làm sáu việc. Mỗi việc ôn một phần của chương 1:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm trong lab này</th></tr></thead><tbody>
<tr><td>1.1</td><td>Bốn thành phần là static pod, kubelet và containerd là dịch vụ systemd; bản đồ tệp</td><td><code>01</code> (bản đồ), <code>05</code> nhóm M1–M2</td></tr>
<tr><td>1.2</td><td>Cờ của apiserver, cổng, chứng chỉ client; probe</td><td><code>01</code> K1–K4, K10; <code>03</code> P1, P5, P6</td></tr>
<tr><td>1.3</td><td>etcd có CA riêng; quorum; một thành viên là một điểm chết</td><td><code>01</code> K2, K11; <code>03</code> P2–P4; <code>05</code> M5</td></tr>
<tr><td>1.4</td><td>Scheduler chỉ ghi nodeName; vòng đối soát; Lease; lệch phiên bản</td><td><code>01</code> K5–K7; <code>04</code>; <code>05</code> M4, M6</td></tr>
<tr><td>1.5</td><td>staticPodPath; cgroup driver; mirror Pod; crictl</td><td><code>01</code> K8–K9; <code>05</code> M2; tác vụ kiểu CKA</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc bản mẫu tốt</span><span class="lz-d">01 chạy trên cp-tot: bản đồ + 0 lỗi</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đọc bản mẫu hỏng</span><span class="lz-d">01 chạy trên cp-hong: tìm đủ 10 lỗi</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ai kiểm ai</span><span class="lz-d">02 dựng PKI, 03 chạy openssl verify theo cờ</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuỗi ghi</span><span class="lz-d">04: kubectl thật + mô phỏng ai ghi gì</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cụm của bạn</span><span class="lz-d">chép manifest từ kind, chạy 01 và 05</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nộp</span><span class="lz-d">repo + tag moc-1</span></div>
</div>
<div class="callout ok"><p><strong>Điều kiện để chạy mã trong bài:</strong> Node 22 trở lên, <code>openssl</code> và <code>kubectl</code> có trong PATH (kubectl chỉ cần phần client — các lệnh <code>--dry-run=client</code> của bài không nói chuyện với cụm), và gói <code>js-yaml</code>. Tạo thư mục làm việc <code>labflow-cluster/moc1</code>, chạy <code>npm init -y &amp;&amp; npm install js-yaml@4</code>, rồi lưu các tệp mã của bài vào đó. Output in trong bài chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl v1.34.1, openssl 4.1.0, ngày 09/12/2026) — máy bạn sẽ ra ngày giờ và đôi chỗ khác, nhưng cùng dạng.</p></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Lưu <code>01-ban-do.mjs</code> và tự viết (3–4 dòng) vào README: mỗi phép kiểm K1–K11 bảo vệ điều gì, thuộc bài nào của chương 1.</li>
<li>Chạy bộ kiểm trên bản mẫu hỏng (output ở mục 3) và, với MỖI dòng ✗, viết một câu "triệu chứng tôi sẽ thấy trên cụm" và một câu "tôi sửa ở đâu". Đối chiếu với lời giải ở cuối bài sau khi đã viết.</li>
<li>Chạy <code>02-pki.sh</code> và <code>03-pki-doi-chieu.mjs</code>; giải thích bằng lời của bạn vì sao <code>etcd/server.crt</code> không được CA cụm kiểm thay CA của etcd.</li>
<li>Chạy <code>04-chuoi-ghi.mjs</code>; TRƯỚC khi nhìn output, dự đoán trên giấy mỗi thành phần chết thì bạn thấy gì, rồi so.</li>
<li>Chép manifest từ cụm kind của bạn (mục 7), chạy <code>01</code> trên bản chép: lưu output vào <code>docs/ban-do.txt</code>. Mọi dòng ✗ hoặc ! phải có một câu giải thích trong README.</li>
<li>Điền <code>ban-do-moc1.yaml</code> từ số đo thật, chạy <code>05-cham-moc1.mjs</code> cho tới khi 0 lỗi.</li>
<li>Làm ba tác vụ kiểu CKA ở mục 9 trong thời gian gợi ý.</li></ol>
<h3>2. Mã khởi đầu 1 — bản đồ và kiểm chéo: 01-ban-do.mjs</h3>
<p><strong>Kiểm chéo</strong> (cross-check) là việc đặt hai tờ giấy của hai người cạnh nhau và hỏi: chỗ họ hẹn nhau có khớp không? Ví dụ thường ngày: bạn hẹn bạn "gặp ở cổng 2379", mà bạn kia đứng ở cổng 2380 — cả hai đều "đúng chính tả", nhưng không bao giờ gặp nhau. Mỗi bài 1.2–1.5 đã có bộ kiểm riêng cho từng thành phần (cờ bảo mật, cờ etcd, manifest scheduler…). Bộ kiểm dưới đây khác: nó chỉ nhìn các <em>mối nối</em>. Nó đọc bốn manifest static pod, <code>kubelet-config.yaml</code> và <code>containerd-config.toml</code> trong một thư mục bằng js-yaml, in bản đồ, rồi chạy 11 phép kiểm.</p>
<p>Đầu vào mẫu là thư mục <code>cp-tot</code> (bản RÚT GỌN theo cấu trúc kubeadm sinh ra; do bài viết, không phải output thật của kubeadm). Hai đoạn dưới đây là chỗ các phép kiểm K1, K2 sẽ so sánh — để ý hai bên ghi cùng cổng 2379 và cùng CA <code>etcd/ca.crt</code>:</p>
<pre><code class="language-yaml">        - --client-ca-file=/etc/kubernetes/pki/ca.crt
        - --tls-cert-file=/etc/kubernetes/pki/apiserver.crt
        - --tls-private-key-file=/etc/kubernetes/pki/apiserver.key
        - --etcd-servers=https://127.0.0.1:2379
        - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
        - --etcd-keyfile=/etc/kubernetes/pki/apiserver-etcd-client.key</code></pre>
<pre><code class="language-yaml">        - --listen-client-urls=https://127.0.0.1:2379,https://192.168.64.10:2379
        - --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt</code></pre>
<p>Dưới đây là toàn bộ <code>01-ban-do.mjs</code> (bỏ các dòng chú thích). Đọc từ trên xuống: phần "đọc tệp" gom cờ <code>--khoá=giá-trị</code> của từng manifest thành một bảng; phần "BẢN ĐỒ" in bảng; mỗi khối <code>K…</code> là một phép kiểm.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = process.argv[2];
const mp = process.argv.includes('--manifests-path') ? process.argv[process.argv.indexOf('--manifests-path') + 1] : '/etc/kubernetes/manifests';
console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm chéo TĨNH giữa các thành phần; quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ và kubernetes.io/releases/version-skew-policy/.');
console.log('Bỏ qua: không chạy thành phần nào, không đọc nội dung chứng chỉ (việc của 03), không biết cờ nào ngoài những cờ nêu trong từng phép kiểm.');
console.log('Thư mục: ' + dir);

const doc = (f) =&gt; yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'));
const TEN = ['kube-apiserver', 'etcd', 'kube-scheduler', 'kube-controller-manager'];
const pod = {};
for (const t of TEN) {
  const p = path.join(dir, t + '.yaml');
  if (!fs.existsSync(p)) { console.log('THIẾU tệp ' + t + '.yaml'); continue; }
  const d = doc(t + '.yaml');
  const c = d.spec.containers[0];
  const flags = {};
  for (const a of [...(c.command ?? []), ...(c.args ?? [])]) {
    const m = String(a).match(/^--([^=]+)=(.*)$/);
    if (m) flags[m[1]] = m[2];
  }
  pod[t] = { d, c, flags, spec: d.spec };
}
const kc = fs.existsSync(path.join(dir, 'kubelet-config.yaml')) ? doc('kubelet-config.yaml') : null;
const ct = fs.existsSync(path.join(dir, 'containerd-config.toml')) ? fs.readFileSync(path.join(dir, 'containerd-config.toml'), 'utf8') : null;

const tag = (img) =&gt; String(img).split(':').slice(1).join(':');
const minor = (img) =&gt; { const m = tag(img).match(/^v?&#92;d+&#92;.(&#92;d+)&#92;./); return m ? Number(m[1]) : null; };
const aton = (ip) =&gt; ip.split('.').reduce((a, b) =&gt; a * 256 + Number(b), 0);
const cidr = (s) =&gt; { const [ip, b] = s.split('/'); const n = 2 ** (32 - Number(b)); const st = Math.floor(aton(ip) / n) * n; return { start: st, end: st + n - 1 }; };
const chong = (a, b) =&gt; a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
const trong = (ip, r) =&gt; aton(ip) &gt;= r.start &amp;&amp; aton(ip) &lt;= r.end;
const hostport = (u) =&gt; u.replace(/^https?:&#92;/&#92;//, '');

const api = pod['kube-apiserver'], etcd = pod.etcd, sch = pod['kube-scheduler'], cm = pod['kube-controller-manager'];
console.log('&#92;n== BẢN ĐỒ (đọc từ manifest)');
const hang = [['thành phần', 'ảnh (tag)', 'cổng', 'nói chuyện với']];
if (api) hang.push(['kube-apiserver', tag(api.c.image), (api.flags['secure-port'] ?? '6443') + ' (cờ --secure-port, mặc định 6443)', 'etcd qua ' + (api.flags['etcd-servers'] ?? '?')]);
if (etcd) hang.push(['etcd', tag(etcd.c.image), '2379 client, 2380 peer (theo cờ listen-*-urls)', 'thành viên: ' + (etcd.flags['initial-cluster'] ?? '?')]);
if (sch) hang.push(['kube-scheduler', tag(sch.c.image), '10259 (mặc định), bind ' + (sch.flags['bind-address'] ?? '?'), 'apiserver qua ' + (sch.flags.kubeconfig ?? '?')]);
if (cm) hang.push(['kube-controller-manager', tag(cm.c.image), '10257 (mặc định), bind ' + (cm.flags['bind-address'] ?? '?'), 'apiserver qua ' + (cm.flags.kubeconfig ?? '?')]);
if (kc) hang.push(['kubelet (unit systemd)', '(không phải Pod)', '10250 (mặc định)', 'đọc static pod ở ' + kc.staticPodPath]);
const w = hang[0].map((_, i) =&gt; Math.max(...hang.map((r) =&gt; [...r[i]].length)));
for (const r of hang) console.log(r.map((c, i) =&gt; c + ' '.repeat(w[i] - [...c].length)).join('  ').trimEnd());

let loi = 0, canh = 0;
const ok = (m) =&gt; console.log('✓ ' + m);
const sai = (m) =&gt; { loi++; console.log('✗ ' + m); };
const luuy = (m) =&gt; { canh++; console.log('! ' + m); };
console.log('&#92;n== KIỂM CHÉO');

if (api &amp;&amp; etcd) {
  const dich = hostport(api.flags['etcd-servers'] ?? '');
  const nghe = (etcd.flags['listen-client-urls'] ?? '').split(',').map(hostport);
  if (nghe.includes(dich)) ok('K1 apiserver --etcd-servers (' + dich + ') nằm trong etcd --listen-client-urls');
  else sai('K1 apiserver --etcd-servers trỏ ' + dich + ' nhưng etcd chỉ nghe client ở ' + nghe.join(', ') + ' ⇒ apiserver không nối được etcd');
  const a = api.flags['etcd-cafile'], e = etcd.flags['trusted-ca-file'];
  if (a === e) ok('K2 apiserver --etcd-cafile trùng etcd --trusted-ca-file (' + a + ')');
  else sai('K2 apiserver --etcd-cafile=' + a + ' khác etcd --trusted-ca-file=' + e + ' ⇒ hai bên tin hai CA khác nhau, bắt tay TLS hỏng');
}

for (const t of TEN) {
  const p = pod[t]; if (!p) continue;
  const mounts = (p.c.volumeMounts ?? []).map((m) =&gt; m.mountPath);
  const vols = new Set((p.spec.volumes ?? []).map((v) =&gt; v.name));
  const treo = (p.c.volumeMounts ?? []).filter((m) =&gt; !vols.has(m.name)).map((m) =&gt; m.name);
  const ngoai = [];
  for (const [k, v] of Object.entries(p.flags)) for (const x of v.split(',')) if (x.startsWith('/') &amp;&amp; !mounts.some((m) =&gt; x === m || x.startsWith(m + '/'))) ngoai.push('--' + k + '=' + x);
  if (!ngoai.length &amp;&amp; !treo.length) ok('K3 ' + t + ': mọi đường dẫn trong cờ nằm dưới một volumeMount');
  for (const n of ngoai) sai('K3 ' + t + ': ' + n + ' không nằm dưới volumeMount nào (' + mounts.join(', ') + ') ⇒ trong container không có tệp/thư mục đó');
  for (const n of treo) sai('K3 ' + t + ': volumeMount "' + n + '" không có volume cùng tên');
}

if (api) {
  const cong = Number(api.flags['secure-port'] ?? 6443);
  const so = (p) =&gt; api.c.ports?.find((x) =&gt; x.name === p)?.containerPort ?? p;
  const lp = so(api.c.livenessProbe?.httpGet?.port), rp = so(api.c.readinessProbe?.httpGet?.port);
  const lech = [['livenessProbe', lp], ['readinessProbe', rp]].filter(([, p]) =&gt; p !== undefined &amp;&amp; Number(p) !== cong);
  if (!lech.length) ok('K4 probe của apiserver trỏ đúng cổng ' + cong);
  for (const [n, p] of lech) sai('K4 ' + n + ' của apiserver trỏ cổng ' + p + ' nhưng apiserver nghe ' + cong + ' ⇒ kubelet thấy "không sống" và khởi động lại apiserver liên tục');
}

if (api &amp;&amp; cm) {
  const a = api.flags['service-cluster-ip-range'], c = cm.flags['service-cluster-ip-range'];
  if (a === c) ok('K5 service-cluster-ip-range của apiserver và controller-manager cùng ' + a);
  else sai('K5 service-cluster-ip-range lệch: apiserver ' + a + ' / controller-manager ' + c + ' ⇒ apiserver cấp ClusterIP theo dải của nó, còn controller-manager dùng dải của mình để node-ipam tránh dải Service khi cắt PodCIDR; hai giá trị lệch thì PodCIDR có thể chồng dải Service (lỗi chỉ lộ khi thêm node)');
  const pod_ = cm.flags['cluster-cidr'];
  if (pod_ &amp;&amp; a) {
    const rs = cidr(a), rp = cidr(pod_);
    const nodeIp = api.flags['advertise-address'];
    const loiMang = [];
    if (chong(rs, rp)) loiMang.push('cluster-cidr ' + pod_ + ' chồng service-cluster-ip-range ' + a);
    if (nodeIp &amp;&amp; trong(nodeIp, rp)) loiMang.push('IP node ' + nodeIp + ' nằm trong cluster-cidr ' + pod_);
    if (nodeIp &amp;&amp; trong(nodeIp, rs)) loiMang.push('IP node ' + nodeIp + ' nằm trong dải Service ' + a);
    if (!loiMang.length) ok('K6 dải Pod ' + pod_ + ', dải Service ' + a + ' và IP node ' + nodeIp + ' không chồng nhau');
    for (const m of loiMang) sai('K6 ' + m + ' ⇒ hai dải chồng nhau thì một địa chỉ có hai nghĩa, định tuyến sẽ nhầm');
  }
}

if (api) {
  const A = minor(api.c.image);
  for (const [t, p] of [['kube-scheduler', sch], ['kube-controller-manager', cm]]) {
    if (!p) continue;
    const m = minor(p.c.image);
    if (m === null || A === null) continue;
    if (m &gt; A) sai('K7 ' + t + ' 1.' + m + ' MỚI hơn kube-apiserver 1.' + A + ' ⇒ không được phép (chỉ được bằng hoặc cũ hơn 1 bản minor)');
    else if (A - m &gt; 1) sai('K7 ' + t + ' 1.' + m + ' cũ hơn kube-apiserver 1.' + A + ' tới ' + (A - m) + ' bản minor ⇒ vượt mức cho phép (tối đa 1)');
    else ok('K7 ' + t + ' 1.' + m + ' so với kube-apiserver 1.' + A + ': trong giới hạn lệch');
  }
}

if (kc) {
  if (kc.staticPodPath === mp) ok('K8 staticPodPath của kubelet = ' + mp + ' (chỗ kubeadm đặt manifest)');
  else sai('K8 staticPodPath=' + kc.staticPodPath + ' nhưng manifest nằm ở ' + mp + ' ⇒ kubelet không bao giờ thấy 4 tệp control plane');
  if (ct) {
    const m = ct.match(/SystemdCgroup&#92;s*=&#92;s*(true|false)/);
    const cd = m ? (m[1] === 'true' ? 'systemd' : 'cgroupfs') : null;
    if (cd === null) luuy('K9 containerd-config.toml không có dòng SystemdCgroup (mặc định của containerd tuỳ phiên bản — kiểm trên máy bạn)');
    else if (cd === kc.cgroupDriver) ok('K9 kubelet cgroupDriver=' + kc.cgroupDriver + ' khớp containerd SystemdCgroup=' + m[1]);
    else sai('K9 kubelet cgroupDriver=' + kc.cgroupDriver + ' nhưng containerd SystemdCgroup=' + m[1] + ' (= ' + cd + ') ⇒ tài liệu container runtime yêu cầu hai bên PHẢI cùng cgroup driver, lệch thì Pod (kể cả static pod control plane) hay bị khởi động lại, node mất ổn định');
  }
}

for (const t of TEN) if (pod[t] &amp;&amp; pod[t].spec.hostNetwork !== true) sai('K10 ' + t + ' thiếu hostNetwork: true ⇒ 127.0.0.1 trong Pod không phải 127.0.0.1 của node');
if (api) {
  const am = (api.flags['authorization-mode'] ?? '').split(',');
  if (am.includes('Node') &amp;&amp; am.includes('RBAC') &amp;&amp; !am.includes('AlwaysAllow')) ok('K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow');
  else sai('K10 apiserver --authorization-mode=' + am.join(','));
}

if (etcd) {
  const n = (etcd.flags['initial-cluster'] ?? '').split(',').filter(Boolean).length;
  if (n === 1) luuy('K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật');
  else if (n % 2 === 0) luuy('K11 etcd có ' + n + ' thành viên (số chẵn) — không chịu lỗi tốt hơn ' + (n - 1));
  else ok('K11 etcd có ' + n + ' thành viên (số lẻ)');
}
console.log('&#92;nTổng kết: ' + loi + ' lỗi, ' + canh + ' cảnh báo');</code></pre>
<p>Chạy trên bản mẫu tốt (<code>node 01-ban-do.mjs cp-tot</code>). Đây là output THẬT của chương trình trên máy soạn; chương trình là mô phỏng tĩnh — nó chỉ đọc tệp, không chạy gì:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm chéo TĨNH giữa các thành phần; quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ và kubernetes.io/releases/version-skew-policy/.
Bỏ qua: không chạy thành phần nào, không đọc nội dung chứng chỉ (việc của 03), không biết cờ nào ngoài những cờ nêu trong từng phép kiểm.
Thư mục: cp-tot

== BẢN ĐỒ (đọc từ manifest)
thành phần               ảnh (tag)              cổng                                            nói chuyện với
kube-apiserver           v1.37.0                6443 (cờ --secure-port, mặc định 6443)          etcd qua https://127.0.0.1:2379
etcd                     &lt;tag-do-kubeadm-chon&gt;  2379 client, 2380 peer (theo cờ listen-*-urls)  thành viên: cp1=https://192.168.64.10:2380
kube-scheduler           v1.37.0                10259 (mặc định), bind 127.0.0.1                apiserver qua /etc/kubernetes/scheduler.conf
kube-controller-manager  v1.37.0                10257 (mặc định), bind 127.0.0.1                apiserver qua /etc/kubernetes/controller-manager.conf
kubelet (unit systemd)   (không phải Pod)       10250 (mặc định)                                đọc static pod ở /etc/kubernetes/manifests

== KIỂM CHÉO
✓ K1 apiserver --etcd-servers (127.0.0.1:2379) nằm trong etcd --listen-client-urls
✓ K2 apiserver --etcd-cafile trùng etcd --trusted-ca-file (/etc/kubernetes/pki/etcd/ca.crt)
✓ K3 kube-apiserver: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 etcd: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 kube-scheduler: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K3 kube-controller-manager: mọi đường dẫn trong cờ nằm dưới một volumeMount
✓ K4 probe của apiserver trỏ đúng cổng 6443
✓ K5 service-cluster-ip-range của apiserver và controller-manager cùng 10.96.0.0/12
✓ K6 dải Pod 10.244.0.0/16, dải Service 10.96.0.0/12 và IP node 192.168.64.10 không chồng nhau
✓ K7 kube-scheduler 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✓ K7 kube-controller-manager 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✓ K8 staticPodPath của kubelet = /etc/kubernetes/manifests (chỗ kubeadm đặt manifest)
✓ K9 kubelet cgroupDriver=systemd khớp containerd SystemdCgroup=true
✓ K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow
! K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật

Tổng kết: 0 lỗi, 1 cảnh báo</div>
<p>Một dòng <code>!</code> (cảnh báo) vẫn còn: etcd chỉ có một thành viên. Với lab thì chấp nhận; với môi trường thật thì không — bạn đã tính quorum ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">bài 1.3</a> và sẽ sao lưu nó ở Chương 4.</p>
<p>Mười một phép kiểm, mỗi phép bảo vệ một "mối hẹn":</p>
<table><thead><tr><th>Phép</th><th>Hai bên phải khớp</th><th>Nếu lệch thì…</th><th>Bài</th></tr></thead><tbody>
<tr><td>K1</td><td>apiserver <code>--etcd-servers</code> ↔ etcd <code>--listen-client-urls</code></td><td>apiserver gõ cửa sai cổng, không ghi được gì</td><td>1.2, 1.3</td></tr>
<tr><td>K2</td><td>apiserver <code>--etcd-cafile</code> ↔ etcd <code>--trusted-ca-file</code></td><td>hai bên tin hai CA khác nhau, bắt tay TLS hỏng</td><td>1.3</td></tr>
<tr><td>K3</td><td>mọi đường dẫn trong cờ ↔ <code>volumeMounts</code> của chính Pod đó</td><td>trong container không có tệp đó, thành phần thoát ngay</td><td>1.5</td></tr>
<tr><td>K4</td><td>probe của apiserver ↔ <code>--secure-port</code></td><td>kubelet tưởng apiserver chết và giết nó liên tục</td><td>1.2, 1.5</td></tr>
<tr><td>K5</td><td><code>--service-cluster-ip-range</code> của apiserver ↔ controller-manager</td><td>chỉ apiserver cấp ClusterIP; controller-manager dùng dải Service để node-ipam không cắt <code>PodCIDR</code> chồng dải Service (chỉ có tác dụng khi <code>--allocate-node-cidrs=true</code>) — hai giá trị lệch thì dải Pod và dải Service có thể chồng nhau</td><td>1.4</td></tr>
<tr><td>K6</td><td>dải Pod ↔ dải Service ↔ IP node: không chồng nhau</td><td>một địa chỉ có hai nghĩa, định tuyến nhầm</td><td>0.2, 1.4</td></tr>
<tr><td>K7</td><td>phiên bản scheduler / controller-manager ↔ apiserver</td><td>vi phạm chính sách lệch phiên bản (không mới hơn; cũ tối đa 1 minor)</td><td>1.4</td></tr>
<tr><td>K8</td><td><code>staticPodPath</code> của kubelet ↔ thư mục chứa manifest</td><td>kubelet không thấy bốn tệp, control plane không bao giờ lên</td><td>1.5</td></tr>
<tr><td>K9</td><td><code>cgroupDriver</code> của kubelet ↔ <code>SystemdCgroup</code> của containerd</td><td>hai bên PHẢI cùng cgroup driver; lệch thì Pod (kể cả static pod control plane) hay bị khởi động lại, node mất ổn định</td><td>1.5, 2.1</td></tr>
<tr><td>K10</td><td><code>hostNetwork: true</code> của cả bốn; <code>--authorization-mode</code> có Node và RBAC</td><td>127.0.0.1 trong Pod không còn là 127.0.0.1 của node; hoặc kubelet/thành phần mất quyền</td><td>1.2</td></tr>
<tr><td>K11</td><td>số thành viên etcd</td><td>1 thành viên: tắt máy là mất ghi; số chẵn: không hơn số lẻ liền trước</td><td>1.3</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mối nối</span><span class="lz-t">apiserver ↔ etcd</span><span class="lz-d">K1 cổng, K2 CA, K4 probe — và ở mục 4: P2, P3</span></div>
  <div class="lz-step"><span class="lz-k">Mối nối</span><span class="lz-t">apiserver ↔ controller-manager</span><span class="lz-d">K5 dải Service, K6 dải Pod, K7 phiên bản</span></div>
  <div class="lz-step"><span class="lz-k">Mối nối</span><span class="lz-t">kubelet ↔ manifest</span><span class="lz-d">K8 staticPodPath, K3 đường dẫn có volumeMount</span></div>
  <div class="lz-step"><span class="lz-k">Mối nối</span><span class="lz-t">kubelet ↔ containerd</span><span class="lz-d">K9 cgroup driver</span></div>
  <div class="lz-step"><span class="lz-k">Mối nối</span><span class="lz-t">mọi thứ ↔ mạng của node</span><span class="lz-d">K10 hostNetwork, K6 IP node, cổng ở bảng của kubernetes.io</span></div>
</div>
<div class="callout warn"><p><strong>Phạm vi của bộ kiểm — nó KHÔNG phủ hết.</strong> Nó chỉ biết đúng những cờ được nêu trong từng phép kiểm; một cờ khác sai thì nó im lặng. Nó không mở chứng chỉ (việc của mục 4), không biết trạng thái chạy của cụm, và nếu manifest của cụm thật có dạng nó chưa lường tới thì có thể báo ✗ trên một cụm hoàn toàn khoẻ. Vì vậy: một dòng ✓ nghĩa là "mối hẹn này khớp", KHÔNG phải "cụm khoẻ"; một dòng ✗ trên cụm đang chạy tốt nghĩa là bộ kiểm cần sửa — ghi lại và đối chiếu với tài liệu, đừng sửa cụm.</p></div>
<h3>3. Bài tập đọc lỗi: mười lỗi của cp-hong</h3>
<p><code>cp-hong</code> là bản sao của <code>cp-tot</code> bị sửa ở mười chỗ — mỗi chỗ là một lỗi mà người thật hay gặp khi sửa tay manifest control plane. Mỗi tệp vẫn là YAML hợp lệ và js-yaml đọc được; chỉ có <em>mối nối</em> là hỏng. Chạy <code>node 01-ban-do.mjs cp-hong</code> (đây là output thật, bỏ ba dòng mở đầu và bảng bản đồ):</p>
<div class="out">
== KIỂM CHÉO
✗ K1 apiserver --etcd-servers trỏ 127.0.0.1:2380 nhưng etcd chỉ nghe client ở 127.0.0.1:2379, 192.168.64.10:2379 ⇒ apiserver không nối được etcd
✗ K2 apiserver --etcd-cafile=/etc/kubernetes/pki/ca.crt khác etcd --trusted-ca-file=/etc/kubernetes/pki/etcd/ca.crt ⇒ hai bên tin hai CA khác nhau, bắt tay TLS hỏng
✓ K3 kube-apiserver: mọi đường dẫn trong cờ nằm dưới một volumeMount
✗ K3 etcd: --data-dir=/var/lib/etcd-moi không nằm dưới volumeMount nào (/var/lib/etcd, /etc/kubernetes/pki/etcd) ⇒ trong container không có tệp/thư mục đó
✗ K3 kube-scheduler: --kubeconfig=/etc/kubernetes/schduler.conf không nằm dưới volumeMount nào (/etc/kubernetes/scheduler.conf) ⇒ trong container không có tệp/thư mục đó
✓ K3 kube-controller-manager: mọi đường dẫn trong cờ nằm dưới một volumeMount
✗ K4 livenessProbe của apiserver trỏ cổng 6444 nhưng apiserver nghe 6443 ⇒ kubelet thấy "không sống" và khởi động lại apiserver liên tục
✗ K5 service-cluster-ip-range lệch: apiserver 10.96.0.0/12 / controller-manager 10.96.0.0/16 ⇒ apiserver cấp ClusterIP theo dải của nó, còn controller-manager dùng dải của mình để node-ipam tránh dải Service khi cắt PodCIDR; hai giá trị lệch thì PodCIDR có thể chồng dải Service (lỗi chỉ lộ khi thêm node)
✗ K6 cluster-cidr 10.100.0.0/16 chồng service-cluster-ip-range 10.96.0.0/12 ⇒ hai dải chồng nhau thì một địa chỉ có hai nghĩa, định tuyến sẽ nhầm
✗ K7 kube-scheduler 1.34 cũ hơn kube-apiserver 1.37 tới 3 bản minor ⇒ vượt mức cho phép (tối đa 1)
✓ K7 kube-controller-manager 1.37 so với kube-apiserver 1.37: trong giới hạn lệch
✗ K8 staticPodPath=/etc/kubernetes/manifest nhưng manifest nằm ở /etc/kubernetes/manifests ⇒ kubelet không bao giờ thấy 4 tệp control plane
✗ K9 kubelet cgroupDriver=cgroupfs nhưng containerd SystemdCgroup=true (= systemd) ⇒ tài liệu container runtime yêu cầu hai bên PHẢI cùng cgroup driver, lệch thì Pod (kể cả static pod control plane) hay bị khởi động lại, node mất ổn định
✓ K10 apiserver --authorization-mode có Node và RBAC, không có AlwaysAllow
! K11 etcd chỉ có 1 thành viên (quorum = 1, chịu mất 0) ⇒ tắt node này là cụm mất khả năng ghi; chấp nhận được cho lab, KHÔNG cho môi trường thật

Tổng kết: 10 lỗi, 1 cảnh báo</div>
<p>Bài tập: <strong>đừng nhìn lời giải ở cuối bài.</strong> Với mỗi dòng ✗, viết ra hai câu — triệu chứng bạn sẽ thấy khi gõ <code>kubectl</code> hoặc <code>crictl</code> trên cụm thật, và nơi bạn sửa. Gợi ý cách nghĩ: lỗi nằm ở thành phần nào thì <em>nó</em> thoát, hay <em>thành phần bên kia</em> không nối được?</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "YAML hợp lệ" không có nghĩa là "cụm chạy được".</strong> Cả mười lỗi trên đều qua được bộ đọc YAML; không công cụ nào bắt các lỗi này trước khi kubelet tạo container. Cùng bài học với cuongthai.com ngày 18/08/2026: "build xanh không có nghĩa ảnh chạy được" — ảnh dựng nhầm Dockerfile vẫn build, vẫn đẩy, vẫn tráo xanh rồi API chết 502 khoảng bảy phút. Muốn bắt sớm phải kiểm <em>hành vi</em> hoặc <em>mối nối</em> (smoke-test, bộ kiểm chéo), không chỉ cú pháp. Và cũng đừng tin quá bộ kiểm của mình: xem khung cảnh báo phía trên.</p></div>
<p>Chuyện thật cùng loại: ngày 14/03/2023 Reddit gặp sự cố khi nâng cụm từ 1.23 lên 1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình Calico chọn nhầm (kể đúng mức đó; xem bài viết gốc qua danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>). Mỗi thứ — nhãn, cấu hình mạng — đều "hợp lệ" riêng lẻ; chỗ nối giữa chúng mới hỏng. Đó đúng là loại lỗi mà bài lab này tập bắt.</p>
<h3>4. Mã khởi đầu 2 — ai kiểm chứng chỉ của ai: 02-pki.sh và 03-pki-doi-chieu.mjs</h3>
<p>Ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3</a> bạn đã thấy etcd có CA riêng. Cụm kubeadm thật có <strong>ba CA</strong> (nhà phát hành chứng chỉ — "phòng cấp thẻ ra vào"): CA cụm cho chứng chỉ của apiserver và các client của nó, CA của etcd, và CA front-proxy cho API mở rộng. Mỗi thẻ ra vào chỉ có giá trị với phòng bảo vệ tin đúng phòng cấp thẻ đó. Chương trình <code>02-pki.sh</code> dựng một PKI đồ chơi cùng cách chia (openssl THẬT, chỉ ghi trong <code>tmp/cka16-pki</code>):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">CA cụm (ca.crt, 10 năm)</span><span class="lz-v">ký: apiserver.crt, apiserver-kubelet-client.crt (và các kubeconfig của admin, scheduler, controller-manager, kubelet)</span></div>
  <div class="lz-layer"><span class="lz-k">CA etcd (etcd/ca.crt, 10 năm)</span><span class="lz-v">ký: etcd/server.crt, etcd/peer.crt, apiserver-etcd-client.crt</span></div>
  <div class="lz-layer"><span class="lz-k">CA front-proxy (front-proxy-ca.crt, 10 năm)</span><span class="lz-v">ký: front-proxy-client.crt — apiserver dùng khi chuyển request sang API mở rộng</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
D=tmp/cka16-pki
rm -rf "$D" &amp;&amp; mkdir -p "$D/etcd" &amp;&amp; cd "$D"

ca() {
  openssl req -x509 -newkey rsa:2048 -nodes -keyout "$1.key" -out "$1.crt" -subj "/CN=$2" -days 3650 2&gt;/dev/null
}
ky() {
  openssl req -newkey rsa:2048 -nodes -keyout "$1.key" -out "$1.csr" -subj "$2" 2&gt;/dev/null
  openssl x509 -req -in "$1.csr" -CA "$4.crt" -CAkey "$4.key" -CAcreateserial -out "$1.crt" -days 365 -extfile "$3" 2&gt;/dev/null
  rm -f "$1.csr"
}
printf 'extendedKeyUsage=serverAuth&#92;nsubjectAltName=DNS:kubernetes,DNS:kubernetes.default,DNS:kubernetes.default.svc,DNS:cp1,IP:10.96.0.1,IP:192.168.64.10&#92;n' &gt; ext-apiserver.cnf
printf 'extendedKeyUsage=serverAuth,clientAuth&#92;nsubjectAltName=DNS:cp1,DNS:localhost,IP:192.168.64.10,IP:127.0.0.1&#92;n' &gt; ext-etcd.cnf
printf 'extendedKeyUsage=clientAuth&#92;n' &gt; ext-client.cnf

ca ca kubernetes
ca etcd/ca etcd-ca
ca front-proxy-ca front-proxy-ca
ky apiserver "/CN=kube-apiserver" ext-apiserver.cnf ca
ky apiserver-kubelet-client "/CN=kube-apiserver-kubelet-client" ext-client.cnf ca
ky apiserver-etcd-client "/CN=kube-apiserver-etcd-client" ext-client.cnf etcd/ca
ky etcd/server "/CN=cp1" ext-etcd.cnf etcd/ca
ky etcd/peer "/CN=cp1" ext-etcd.cnf etcd/ca
ky front-proxy-client "/CN=front-proxy-client" ext-client.cnf front-proxy-ca
openssl genrsa -out sa.key 2048 2&gt;/dev/null &amp;&amp; openssl rsa -in sa.key -pubout -out sa.pub 2&gt;/dev/null
rm -f *.srl etcd/*.srl ext-*.cnf

echo '$ ls -R (chỉ .crt, .key, .pub)'
ls *.crt *.key sa.pub etcd/*.crt etcd/*.key | sort
echo
printf '%-34s %-34s %-18s %s&#92;n' file subject issuer notAfter
for c in ca.crt etcd/ca.crt front-proxy-ca.crt apiserver.crt apiserver-kubelet-client.crt apiserver-etcd-client.crt etcd/server.crt etcd/peer.crt front-proxy-client.crt; do
  s=$(openssl x509 -in "$c" -noout -subject | sed 's/^subject=//; s/^CN *= *//')
  i=$(openssl x509 -in "$c" -noout -issuer  | sed 's/^issuer=//;  s/^CN *= *//')
  e=$(openssl x509 -in "$c" -noout -enddate | sed 's/^notAfter=//')
  printf '%-34s %-34s %-18s %s&#92;n' "$c" "$s" "$i" "$e"
done
echo
echo '== SAN của apiserver.crt'
openssl x509 -in apiserver.crt -noout -ext subjectAltName | tail -n +2 | sed 's/^ *//'
echo
echo '== dấu hiệu "đây là CA": basicConstraints CA:TRUE'
for c in ca.crt etcd/ca.crt front-proxy-ca.crt apiserver.crt etcd/server.crt; do
  if openssl x509 -in "$c" -noout -text | grep -q 'CA:TRUE'; then echo "$c: CA:TRUE"; else echo "$c: không phải CA (không có CA:TRUE)"; fi
done</code></pre>
<p>Output THẬT (chạy ngày 09/12/2026 — để ý chứng chỉ lá hết hạn sau 1 năm, CA sau 10 năm, đúng mặc định của kubeadm mà bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">0.2</a> đã nhắc):</p>
<div class="out">file                               subject                            issuer             notAfter
ca.crt                             kubernetes                         kubernetes         Dec  6 16:24:26 2036 GMT
etcd/ca.crt                        etcd-ca                            etcd-ca            Dec  6 16:24:26 2036 GMT
front-proxy-ca.crt                 front-proxy-ca                     front-proxy-ca     Dec  6 16:24:26 2036 GMT
apiserver.crt                      kube-apiserver                     kubernetes         Dec  9 16:24:26 2027 GMT
apiserver-kubelet-client.crt       kube-apiserver-kubelet-client      kubernetes         Dec  9 16:24:26 2027 GMT
apiserver-etcd-client.crt          kube-apiserver-etcd-client         etcd-ca            Dec  9 16:24:26 2027 GMT
etcd/server.crt                    cp1                                etcd-ca            Dec  9 16:24:26 2027 GMT
etcd/peer.crt                      cp1                                etcd-ca            Dec  9 16:24:26 2027 GMT
front-proxy-client.crt             front-proxy-client                 front-proxy-ca     Dec  9 16:24:26 2027 GMT

== SAN của apiserver.crt
DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:cp1, IP Address:10.96.0.1, IP Address:192.168.64.10

== dấu hiệu "đây là CA": basicConstraints CA:TRUE
ca.crt: CA:TRUE
etcd/ca.crt: CA:TRUE
front-proxy-ca.crt: CA:TRUE
apiserver.crt: không phải CA (không có CA:TRUE)
etcd/server.crt: không phải CA (không có CA:TRUE)</div>
<p>Bây giờ <code>03-pki-doi-chieu.mjs</code> chọn "CA nào phải kiểm chứng chỉ nào" <em>theo cờ trong manifest</em>, rồi gọi <code>openssl verify</code> thật. Nếu manifest trỏ nhầm CA, openssl sẽ từ chối. Một lưu ý về hàng P1: CA dùng để kiểm <code>apiserver.crt</code> là CA nằm trong kubeconfig của <em>client</em> (<code>certificate-authority-data</code>; kubeadm dùng <code>/etc/kubernetes/pki/ca.crt</code>) — client kiểm chứng chỉ phục vụ của apiserver. Còn <code>--client-ca-file</code> của apiserver kiểm chiều ngược lại: apiserver kiểm chứng chỉ của <em>client</em>. Hai thứ chỉ trùng nhau vì kubeadm dùng chung một <code>ca.crt</code>, nên P1 trong mã dùng đường dẫn cố định này. Toàn bộ mã:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2];
const PKI = process.argv[3] ?? 'tmp/cka16-pki';
console.log('Đối chiếu theo từng cờ: chứng chỉ nào PHẢI được CA nào kiểm. openssl verify chạy THẬT; việc ánh xạ đường dẫn /etc/kubernetes/pki/… sang ' + PKI + '/… là của bài.');
console.log('Thư mục manifest: ' + dir + '&#92;n');

const flags = (t) =&gt; {
  const c = yaml.load(fs.readFileSync(path.join(dir, t + '.yaml'), 'utf8')).spec.containers[0];
  const f = {};
  for (const a of c.command) { const m = a.match(/^--([^=]+)=(.*)$/); if (m) f[m[1]] = m[2]; }
  return f;
};
const A = flags('kube-apiserver'), E = flags('etcd');
const kc = yaml.load(fs.readFileSync(path.join(dir, 'kubelet-config.yaml'), 'utf8'));
const local = (p) =&gt; path.join(PKI, p.replace(/^&#92;/etc&#92;/kubernetes&#92;/pki&#92;//, ''));

const pheps = [
  ['P1', 'apiserver.crt (--tls-cert-file)', A['tls-cert-file'], 'CA trong kubeconfig của client (certificate-authority-data; kubeadm: /etc/kubernetes/pki/ca.crt)', '/etc/kubernetes/pki/ca.crt'],
  ['P2', 'apiserver-etcd-client.crt (--etcd-certfile)', A['etcd-certfile'], 'etcd --trusted-ca-file (etcd kiểm khách)', E['trusted-ca-file']],
  ['P3', 'etcd/server.crt (etcd --cert-file)', E['cert-file'], 'apiserver --etcd-cafile (apiserver kiểm etcd)', A['etcd-cafile']],
  ['P4', 'etcd/peer.crt (etcd --peer-cert-file)', E['peer-cert-file'], 'etcd --peer-trusted-ca-file (thành viên kiểm nhau)', E['peer-trusted-ca-file']],
  ['P5', 'apiserver-kubelet-client.crt (--kubelet-client-certificate)', A['kubelet-client-certificate'], 'kubelet x509.clientCAFile (kubelet kiểm khách là apiserver)', kc.authentication.x509.clientCAFile],
  ['P6', 'front-proxy-client.crt (--proxy-client-cert-file)', A['proxy-client-cert-file'], 'apiserver --requestheader-client-ca-file', A['requestheader-client-ca-file']],
];
let loi = 0;
for (const [id, ten, cert, vai, ca] of pheps) {
  let kq;
  try {
    const o = execFileSync('openssl', ['verify', '-CAfile', local(ca), local(cert)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    kq = { ok: true, dong: o.trim().split('&#92;n').pop() };
  } catch (e) {
    const t = ((e.stdout ?? '') + (e.stderr ?? '')).trim().split('&#92;n');
    kq = { ok: false, dong: t.find((x) =&gt; /^error /.test(x)) ?? t[0] };
  }
  if (!kq.ok) loi++;
  console.log((kq.ok ? '✓ ' : '✗ ') + id + ' ' + ten + '&#92;n    kiểm bởi: ' + vai + ' = ' + ca + '&#92;n    openssl: ' + kq.dong);
}
console.log('&#92;nTổng kết: ' + loi + ' chứng chỉ không được CA tương ứng tin');</code></pre>
<p>Chạy trên <code>cp-tot</code> (<code>node 03-pki-doi-chieu.mjs cp-tot</code>): sáu chứng chỉ đều được CA đúng tin.</p>
<div class="out">✓ P1 apiserver.crt (--tls-cert-file)
    kiểm bởi: CA trong kubeconfig của client (certificate-authority-data; kubeadm: /etc/kubernetes/pki/ca.crt) = /etc/kubernetes/pki/ca.crt
    openssl: tmp/cka16-pki/apiserver.crt: OK
✓ P2 apiserver-etcd-client.crt (--etcd-certfile)
    kiểm bởi: etcd --trusted-ca-file (etcd kiểm khách) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/apiserver-etcd-client.crt: OK
✓ P3 etcd/server.crt (etcd --cert-file)
    kiểm bởi: apiserver --etcd-cafile (apiserver kiểm etcd) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/etcd/server.crt: OK
✓ P4 etcd/peer.crt (etcd --peer-cert-file)
    kiểm bởi: etcd --peer-trusted-ca-file (thành viên kiểm nhau) = /etc/kubernetes/pki/etcd/ca.crt
    openssl: tmp/cka16-pki/etcd/peer.crt: OK
✓ P5 apiserver-kubelet-client.crt (--kubelet-client-certificate)
    kiểm bởi: kubelet x509.clientCAFile (kubelet kiểm khách là apiserver) = /etc/kubernetes/pki/ca.crt
    openssl: tmp/cka16-pki/apiserver-kubelet-client.crt: OK
✓ P6 front-proxy-client.crt (--proxy-client-cert-file)
    kiểm bởi: apiserver --requestheader-client-ca-file = /etc/kubernetes/pki/front-proxy-ca.crt
    openssl: tmp/cka16-pki/front-proxy-client.crt: OK

Tổng kết: 0 chứng chỉ không được CA tương ứng tin</div>
<p>Chạy trên <code>cp-hong</code> — nơi apiserver có <code>--etcd-cafile</code> trỏ CA cụm thay vì CA etcd (lỗi K2 ở mục 3). Lần này không phải suy luận từ chữ: openssl thật từ chối.</p>
<div class="out">✗ P3 etcd/server.crt (etcd --cert-file)
    kiểm bởi: apiserver --etcd-cafile (apiserver kiểm etcd) = /etc/kubernetes/pki/ca.crt
    openssl: error 20 at 0 depth lookup: unable to get local issuer certificate
…
Tổng kết: 1 chứng chỉ không được CA tương ứng tin</div>
<p>Dòng <code>unable to get local issuer certificate</code> nghĩa là: openssl không tìm thấy trong tệp CA đã cho một nhà phát hành khớp với chứng chỉ — tức "phòng bảo vệ này không biết phòng cấp thẻ đó". Trên cụm thật, cùng lỗi hiện ra trong log của apiserver dưới dạng lỗi <code>x509</code> khi nối etcd (bạn sẽ đọc log này ở bài 10.3). Dùng cho cụm thật của bạn: chép <code>/etc/kubernetes/pki</code> ra máy (<code>docker cp labflow-control-plane:/etc/kubernetes/pki ./pki-cua-toi</code>) và chạy <code>node 03-pki-doi-chieu.mjs cp-cua-toi pki-cua-toi</code>.</p>
<div class="callout warn"><p><strong>Phạm vi:</strong> PKI này là đồ chơi — khoá 2048 bit tự sinh, không có các thuộc tính đầy đủ mà kubeadm đặt (nhóm <code>O=</code>, thời hạn từng loại, các SAN đầy đủ…). Nó chứng minh <em>quan hệ ký–kiểm</em>, không phải bản sao của PKI kubeadm. Danh sách tệp chính thức nằm ở trang "PKI certificates and requirements"; bài 5.1 sẽ đi sâu và bài 5.x dạy gia hạn.</p></div>
<h3>5. Mã khởi đầu 3 — ai ghi gì sau một lệnh kubectl: 04-chuoi-ghi.mjs</h3>
<p>Phần trước kiểm tĩnh các tệp. Phần này kiểm <em>động</em> bằng một mô hình: bạn gõ <code>kubectl create deployment</code> thì lần lượt thành phần nào ghi gì vào etcd, và nếu một thành phần chết thì chuỗi dừng ở bước nào? Chương trình gọi <code>kubectl</code> THẬT (chỉ phần client, <code>--dry-run=client -o yaml</code>, không cần cụm) để sinh manifest Deployment, đọc lại bằng js-yaml, rồi chạy mô phỏng. Toàn bộ mã:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const D = import.meta.dirname;
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const lenh = ['create', 'deployment', 'labflow-api', '--image=nginx:1.27', '--replicas=2', '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
console.log('$ kubectl ' + lenh.join(' ') + '   (kubectl THẬT, chỉ phần client — không cần cụm)');
const txt = execFileSync('kubectl', lenh, { env, encoding: 'utf8' });
fs.writeFileSync(D + '/deployment-labflow.yaml', txt);
const dep = yaml.load(txt);
console.log('đọc lại bằng js-yaml: kind=' + dep.kind + ' name=' + dep.metadata.name + ' namespace=' + dep.metadata.namespace + ' replicas=' + dep.spec.replicas + ' image=' + dep.spec.template.spec.containers[0].image);

const etcd = yaml.load(fs.readFileSync(D + '/cp-tot/etcd.yaml', 'utf8')).spec.containers[0].command.find((a) =&gt; a.startsWith('--initial-cluster=')).split('=').slice(1).join('=');
const n = etcd.split(',').length, q = Math.floor(n / 2) + 1;
const R = dep.spec.replicas;

console.log('&#92;nMÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ , kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/ và kubernetes.io/docs/concepts/architecture/cri/ .');
console.log('Bỏ qua: Event, cập nhật status lặp lại, ReplicaSet hash, hàng đợi, thử lại, mạng, kết quả chọn node thật. Chỉ đếm các lần ghi CHÍNH; cụm thật ghi nhiều hơn.');
console.log('etcd đọc từ cp-tot/etcd.yaml: ' + n + ' thành viên ⇒ mỗi lần ghi cần ' + q + '/' + n + ' xác nhận (Raft)&#92;n');

const steps = [
  { ai: 'kubectl', lam: 'gửi POST Deployment labflow-api (kèm chứng chỉ client)', ghi: false, can: [] },
  { ai: 'kube-apiserver', lam: 'xác thực → phân quyền → admission → ghi Deployment', ghi: true, can: ['kube-apiserver', 'etcd'] },
  { ai: 'kube-controller-manager', lam: 'vòng Deployment thấy mong muốn ≠ thực tế → tạo ReplicaSet', ghi: true, can: ['kube-apiserver', 'etcd', 'kube-controller-manager'] },
  { ai: 'kube-controller-manager', lam: 'vòng ReplicaSet → tạo ' + R + ' Pod (chưa có nodeName)', ghi: R, can: ['kube-apiserver', 'etcd', 'kube-controller-manager'] },
  { ai: 'kube-scheduler', lam: 'lọc + chấm điểm node, chỉ ghi spec.nodeName cho từng Pod', ghi: R, can: ['kube-apiserver', 'etcd', 'kube-scheduler'] },
  { ai: 'kubelet (node được chọn)', lam: 'thấy Pod có nodeName của mình → gọi runtime qua CRI, kéo ảnh, chạy container', ghi: false, can: ['kubelet', 'containerd'] },
  { ai: 'kubelet (node được chọn)', lam: 'báo trạng thái Running về apiserver', ghi: R, can: ['kubelet', 'kube-apiserver', 'etcd'] },
];
const chay = (chet) =&gt; {
  const xong = [];
  for (const s of steps) { if (s.can.some((c) =&gt; chet.has(c))) return { xong, dung: s }; xong.push(s); }
  return { xong, dung: null };
};
let rv = 100;
console.log('== Khi mọi thứ sống');
steps.forEach((s, i) =&gt; {
  const w = s.ghi === false ? 0 : s.ghi === true ? 1 : s.ghi;
  const tag = w ? ' [ghi etcd ×' + w + ', resourceVersion ' + (rv + 1) + (w &gt; 1 ? '–' + (rv + w) : '') + ']' : '';
  rv += w;
  console.log((i + 1) + '. ' + s.ai + ': ' + s.lam + tag);
});
console.log('&#92;n== Khi MỘT thành phần chết — chuỗi dừng ở đâu, bạn thấy gì');
const tuc = {
  'kube-apiserver': 'kubectl báo không nối được (connection refused / timeout); Pod đang chạy trên node vẫn chạy tiếp',
  'etcd': 'apiserver còn sống nhưng ghi thất bại ⇒ kubectl create/apply báo lỗi',
  'kube-controller-manager': 'Deployment có trong cụm nhưng KHÔNG có ReplicaSet/Pod nào được tạo',
  'kube-scheduler': 'Pod được tạo nhưng nằm Pending, spec.nodeName rỗng',
  'kubelet': 'Pod đã có nodeName nhưng container không được chạy trên node đó; một lúc sau node chuyển NotReady',
  'containerd': 'kubelet sống nhưng không tạo được container (lỗi runtime trong sự kiện/log của kubelet)',
};
for (const c of ['kube-apiserver', 'etcd', 'kube-controller-manager', 'kube-scheduler', 'kubelet', 'containerd']) {
  const { xong, dung } = chay(new Set([c]));
  console.log('tắt ' + c + ' → làm xong ' + xong.length + '/' + steps.length + ' bước, dừng ở bước ' + (dung ? steps.indexOf(dung) + 1 + ' (' + dung.ai + ', cần ' + c + ')' : '—') + '. Triệu chứng: ' + tuc[c]);
}</code></pre>
<p>Output (phần kubectl và js-yaml là THẬT; phần từ dòng "MÔ PHỎNG" là mô hình, giữ quy tắc trong ba trang tài liệu được dẫn và bỏ qua những gì dòng đó liệt kê — các con số <code>resourceVersion</code> là số đếm của mô hình, không phải số của cụm thật):</p>
<div class="out">$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 -n labflow --dry-run=client -o yaml   (kubectl THẬT, chỉ phần client — không cần cụm)
đọc lại bằng js-yaml: kind=Deployment name=labflow-api namespace=labflow replicas=2 image=nginx:1.27

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/ , kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/ và kubernetes.io/docs/concepts/architecture/cri/ .
Bỏ qua: Event, cập nhật status lặp lại, ReplicaSet hash, hàng đợi, thử lại, mạng, kết quả chọn node thật. Chỉ đếm các lần ghi CHÍNH; cụm thật ghi nhiều hơn.
etcd đọc từ cp-tot/etcd.yaml: 1 thành viên ⇒ mỗi lần ghi cần 1/1 xác nhận (Raft)

== Khi mọi thứ sống
1. kubectl: gửi POST Deployment labflow-api (kèm chứng chỉ client)
2. kube-apiserver: xác thực → phân quyền → admission → ghi Deployment [ghi etcd ×1, resourceVersion 101]
3. kube-controller-manager: vòng Deployment thấy mong muốn ≠ thực tế → tạo ReplicaSet [ghi etcd ×1, resourceVersion 102]
4. kube-controller-manager: vòng ReplicaSet → tạo 2 Pod (chưa có nodeName) [ghi etcd ×2, resourceVersion 103–104]
5. kube-scheduler: lọc + chấm điểm node, chỉ ghi spec.nodeName cho từng Pod [ghi etcd ×2, resourceVersion 105–106]
6. kubelet (node được chọn): thấy Pod có nodeName của mình → gọi runtime qua CRI, kéo ảnh, chạy container
7. kubelet (node được chọn): báo trạng thái Running về apiserver [ghi etcd ×2, resourceVersion 107–108]

== Khi MỘT thành phần chết — chuỗi dừng ở đâu, bạn thấy gì
tắt kube-apiserver → làm xong 1/7 bước, dừng ở bước 2 (kube-apiserver, cần kube-apiserver). Triệu chứng: kubectl báo không nối được (connection refused / timeout); Pod đang chạy trên node vẫn chạy tiếp
tắt etcd → làm xong 1/7 bước, dừng ở bước 2 (kube-apiserver, cần etcd). Triệu chứng: apiserver còn sống nhưng ghi thất bại ⇒ kubectl create/apply báo lỗi
tắt kube-controller-manager → làm xong 2/7 bước, dừng ở bước 3 (kube-controller-manager, cần kube-controller-manager). Triệu chứng: Deployment có trong cụm nhưng KHÔNG có ReplicaSet/Pod nào được tạo
tắt kube-scheduler → làm xong 4/7 bước, dừng ở bước 5 (kube-scheduler, cần kube-scheduler). Triệu chứng: Pod được tạo nhưng nằm Pending, spec.nodeName rỗng
tắt kubelet → làm xong 5/7 bước, dừng ở bước 6 (kubelet (node được chọn), cần kubelet). Triệu chứng: Pod đã có nodeName nhưng container không được chạy trên node đó; một lúc sau node chuyển NotReady
tắt containerd → làm xong 5/7 bước, dừng ở bước 6 (kubelet (node được chọn), cần containerd). Triệu chứng: kubelet sống nhưng không tạo được container (lỗi runtime trong sự kiện/log của kubelet)</div>
<p>Hãy đọc cột "triệu chứng": đó chính là cây gỡ lỗi sơ khai của chương 10. <em>Kubectl báo lỗi nối</em> ⇒ nhìn apiserver; <em>có Deployment nhưng không có Pod</em> ⇒ nhìn controller-manager; <em>Pod Pending, nodeName rỗng</em> ⇒ nhìn scheduler; <em>Pod có nodeName mà không chạy</em> ⇒ nhìn kubelet và containerd trên node đó. Mô hình bỏ qua rất nhiều thứ (xem dòng "Bỏ qua"), nhưng chuỗi nguyên nhân–hệ quả là điều bạn cần thuộc.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tắt apiserver là Pod chết hết".</strong> Dòng đầu của bảng triệu chứng nói điều ngược lại: khi apiserver mất, <code>kubectl</code> hỏng nhưng Pod đang chạy vẫn chạy tiếp, vì container là tiến trình dưới runtime trên node (bài 1.5). Điều mất là khả năng THAY ĐỔI: không tạo, không sửa, không dời Pod. Sự khác biệt này quyết định mức khẩn cấp của sự cố: "không đổi được gì" và "dịch vụ đang chết" là hai chuyện khác nhau — hỏi rõ trước khi hoảng.</p></div>
<h3>6. Mã khởi đầu 4 — hồ sơ Mốc 1 và bộ chấm 05-cham-moc1.mjs</h3>
<p>Manifest cho bạn biết cụm <em>được cấu hình</em> thế nào; chưa nói cụm <em>đang chạy</em> thế nào. Hồ sơ Mốc 1 là phần đo từ cụm sống: dịch vụ nào chạy bằng systemd, Pod nào là static pod, cổng nào thật sự đang nghe, ai đang giữ Lease của scheduler và controller-manager (bài 1.4), tên mirror Pod (bài 1.5), số thành viên etcd, phiên bản. Bộ chấm đối chiếu hồ sơ với manifest — hai nguồn độc lập phải kể cùng một câu chuyện. Dưới đây là hồ sơ MẪU (số liệu do bài đặt, <em>không</em> đo từ máy thật; các UUID là chuỗi giả để dễ nhận ra):</p>
<pre><code class="language-yaml">cum: labflow
node: cp1
phienBan:
  kubeApiserver: v1.37.0
  kubelet: v1.37.0
dangChay:                 # từ: systemctl is-active … và crictl ps / kubectl -n kube-system get pods
  systemd: [kubelet, containerd]
  staticPod: [etcd, kube-apiserver, kube-controller-manager, kube-scheduler]
congNghe:                 # từ: sudo ss -ltnp  (chỉ các cổng của control plane)
  - { cong: 6443, tienTrinh: kube-apiserver }
  - { cong: 2379, tienTrinh: etcd }
  - { cong: 2380, tienTrinh: etcd }
  - { cong: 10250, tienTrinh: kubelet }
  - { cong: 10257, tienTrinh: kube-controller-manager }
  - { cong: 10259, tienTrinh: kube-scheduler }
lease:                    # từ: kubectl -n kube-system get lease  (cột HOLDER)
  kube-scheduler: cp1_00000000-0000-4000-8000-000000000001
  kube-controller-manager: cp1_00000000-0000-4000-8000-000000000002
mirrorPod: [etcd-cp1, kube-apiserver-cp1, kube-controller-manager-cp1, kube-scheduler-cp1]
etcdThanhVien: 1</code></pre>
<p>Toàn bộ <code>05-cham-moc1.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const [hs, dir] = process.argv.slice(2);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/networking/ports-and-protocols/ , kubernetes.io/docs/tasks/configure-pod-container/static-pod/ (tên mirror Pod), kubernetes.io/releases/version-skew-policy/ .');
console.log('Bỏ qua: không đo máy thật; chỉ kiểm hồ sơ có NHẤT QUÁN với manifest và với các quy tắc đã học ở bài 1.1–1.5.');
console.log('Hồ sơ: ' + hs + '   manifest: ' + dir + '&#92;n');

const h = yaml.load(fs.readFileSync(hs, 'utf8'));
const fl = (t) =&gt; {
  const c = yaml.load(fs.readFileSync(path.join(dir, t + '.yaml'), 'utf8')).spec.containers[0];
  const f = {}; for (const a of c.command) { const m = a.match(/^--([^=]+)=(.*)$/); if (m) f[m[1]] = m[2]; }
  return { f, image: c.image };
};
const api = fl('kube-apiserver'), etcd = fl('etcd');
const cuoi = (u) =&gt; Number(u.replace(/^https?:&#92;/&#92;//, '').split(':').pop());
const minor = (v) =&gt; Number(String(v).replace(/^v/, '').split('.')[1]);
let loi = 0;
const ok = (m) =&gt; console.log('✓ ' + m);
const sai = (m) =&gt; { loi++; console.log('✗ ' + m); };

const TINH = ['etcd', 'kube-apiserver', 'kube-controller-manager', 'kube-scheduler'];
const sd = [...h.dangChay.systemd].sort().join(','), st = [...h.dangChay.staticPod].sort().join(',');
if (sd === 'containerd,kubelet') ok('M1 systemd = kubelet + containerd (hai thứ phải sống TRƯỚC control plane)');
else sai('M1 dịch vụ systemd phải đúng là kubelet và containerd, hồ sơ ghi: [' + h.dangChay.systemd.join(', ') + ']');
if (st === TINH.join(',')) ok('M1 static pod = ' + TINH.length + ' thành phần, khớp 4 tệp manifest');
else sai('M1 static pod phải đúng 4 thành phần (' + TINH.join(', ') + '), hồ sơ ghi: [' + h.dangChay.staticPod.join(', ') + '] — kubelet KHÔNG phải Pod (bài 1.5)');

const mong = TINH.map((t) =&gt; t + '-' + h.node).sort();
const co = [...h.mirrorPod].sort();
const thieu = mong.filter((x) =&gt; !co.includes(x)), thua = co.filter((x) =&gt; !mong.includes(x));
if (!thieu.length &amp;&amp; !thua.length) ok('M2 mirror Pod đúng dạng &lt;tên&gt;-' + h.node);
else sai('M2 mirror Pod phải là &lt;tên Pod&gt;-&lt;tên node&gt;; thiếu: [' + thieu.join(', ') + '] thừa: [' + thua.join(', ') + ']');

const cho = [[cuoi(api.f['secure-port'] ? 'x:' + api.f['secure-port'] : 'x:6443'), 'kube-apiserver'],
  ...etcd.f['listen-client-urls'].split(',').map((u) =&gt; [cuoi(u), 'etcd']).filter(([p], i, a) =&gt; a.findIndex(([q]) =&gt; q === p) === i),
  [cuoi(etcd.f['listen-peer-urls'].split(',')[0]), 'etcd'], [10250, 'kubelet'], [10257, 'kube-controller-manager'], [10259, 'kube-scheduler']];
const dem = Object.fromEntries(h.congNghe.map((x) =&gt; [x.cong, x.tienTrinh]));
const m3 = [];
for (const [p, t] of cho) if (dem[p] !== t) m3.push('cổng ' + p + ' phải của ' + t + ', hồ sơ ghi ' + (dem[p] ?? 'không có'));
for (const x of h.congNghe) if (!cho.some(([p]) =&gt; p === x.cong)) m3.push('cổng ' + x.cong + ' (' + x.tienTrinh + ') không có trong bảng cổng của manifest');
if (!m3.length) ok('M3 sáu cổng khớp manifest và bảng cổng của kubernetes.io');
for (const m of m3) sai('M3 ' + m);

for (const t of ['kube-scheduler', 'kube-controller-manager']) {
  const g = h.lease[t] ?? '';
  if (g.startsWith(h.node + '_')) ok('M4 Lease ' + t + ': holder thuộc node control plane ' + h.node);
  else sai('M4 Lease ' + t + ': holder "' + g + '" không bắt đầu bằng "' + h.node + '_" — ' + t + ' chỉ chạy trên node control plane');
}

const n = etcd.f['initial-cluster'].split(',').length;
if (h.etcdThanhVien === n) ok('M5 etcdThanhVien = ' + n + ' khớp --initial-cluster');
else sai('M5 etcdThanhVien=' + h.etcdThanhVien + ' nhưng --initial-cluster của manifest có ' + n + ' thành viên');

const A = minor(h.phienBan.kubeApiserver), K = minor(h.phienBan.kubelet);
const tagApi = api.image.split(':').pop();
if (tagApi === h.phienBan.kubeApiserver) ok('M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (' + tagApi + ')');
else sai('M6 hồ sơ ghi apiserver ' + h.phienBan.kubeApiserver + ' nhưng ảnh trong manifest là ' + tagApi);
if (K &gt; A) sai('M6 kubelet 1.' + K + ' MỚI hơn apiserver 1.' + A + ' ⇒ không được phép');
else if (A - K &gt; 3) sai('M6 kubelet 1.' + K + ' cũ hơn apiserver 1.' + A + ' quá 3 bản minor');
else ok('M6 kubelet 1.' + K + ' so với apiserver 1.' + A + ': trong giới hạn (không mới hơn, cũ tối đa 3 minor)');
console.log('&#92;nTổng kết: ' + loi + ' lỗi');</code></pre>
<p>Chạy trên hồ sơ mẫu (<code>node 05-cham-moc1.mjs ban-do-moc1-mau.yaml cp-tot</code>):</p>
<div class="out">✓ M1 systemd = kubelet + containerd (hai thứ phải sống TRƯỚC control plane)
✓ M1 static pod = 4 thành phần, khớp 4 tệp manifest
✓ M2 mirror Pod đúng dạng &lt;tên&gt;-cp1
✓ M3 sáu cổng khớp manifest và bảng cổng của kubernetes.io
✓ M4 Lease kube-scheduler: holder thuộc node control plane cp1
✓ M4 Lease kube-controller-manager: holder thuộc node control plane cp1
✓ M5 etcdThanhVien = 1 khớp --initial-cluster
✓ M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (v1.37.0)
✓ M6 kubelet 1.37 so với apiserver 1.37: trong giới hạn (không mới hơn, cũ tối đa 3 minor)

Tổng kết: 0 lỗi</div>
<p>Và trên <code>ban-do-moc1-loi.yaml</code> — một hồ sơ lỗi viết sẵn (kubelet bị ghi là static pod, cổng ghi nhầm, Lease nằm trên worker, kubelet mới hơn apiserver…). Đọc từng dòng ✗ và đoán vì sao hồ sơ sai:</p>
<div class="out">✗ M1 dịch vụ systemd phải đúng là kubelet và containerd, hồ sơ ghi: [kubelet]
✗ M1 static pod phải đúng 4 thành phần (etcd, kube-apiserver, kube-controller-manager, kube-scheduler), hồ sơ ghi: [etcd, kube-apiserver, kube-controller-manager, kube-scheduler, kubelet] — kubelet KHÔNG phải Pod (bài 1.5)
✗ M2 mirror Pod phải là &lt;tên Pod&gt;-&lt;tên node&gt;; thiếu: [kube-apiserver-cp1] thừa: [kube-apiserver]
✗ M3 cổng 6443 phải của kube-apiserver, hồ sơ ghi không có
✗ M3 cổng 2380 phải của etcd, hồ sơ ghi không có
✗ M3 cổng 10257 phải của kube-controller-manager, hồ sơ ghi kube-scheduler
✗ M3 cổng 10259 phải của kube-scheduler, hồ sơ ghi kube-controller-manager
✗ M3 cổng 8443 (kube-apiserver) không có trong bảng cổng của manifest
✗ M4 Lease kube-scheduler: holder "w1_00000000-0000-4000-8000-000000000009" không bắt đầu bằng "cp1_" — kube-scheduler chỉ chạy trên node control plane
✓ M4 Lease kube-controller-manager: holder thuộc node control plane cp1
✗ M5 etcdThanhVien=3 nhưng --initial-cluster của manifest có 1 thành viên
✓ M6 phiên bản apiserver trong hồ sơ = tag ảnh trong manifest (v1.37.0)
✗ M6 kubelet 1.38 MỚI hơn apiserver 1.37 ⇒ không được phép

Tổng kết: 11 lỗi</div>
<div class="callout warn"><p><strong>Phạm vi:</strong> bộ chấm kiểm hồ sơ <em>nhất quán</em> với manifest; nó không chứng minh hồ sơ được đo đúng — nếu bạn bịa số cho khớp, nó không biết. Vì vậy README phải ghi lệnh nào cho ra từng trường (mục 7). Một chi tiết cần chú ý: M3 coi mọi cổng ngoài sáu cổng trong bảng là lỗi; trên máy thật còn nhiều cổng khác đang nghe (ví dụ cổng metrics của etcd), nên khi điền <code>congNghe</code> chỉ ghi sáu cổng của control plane — đó là việc "chọn cái cần ghi", không phải giấu.</p></div>
<h3>7. Trên cụm kind của bạn: chép manifest và đo hồ sơ (lệnh cho người học — loại 2)</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (tệp <code>kind-labflow.yaml</code>, tên cụm <code>labflow</code> ⇒ node control plane là container Docker <code>labflow-control-plane</code>). Nhớ: kind dựng cụm BẰNG kubeadm, nên bên trong container node bạn thấy đúng cấu trúc của bài 1.1 — manifest static pod, kubelet là dịch vụ systemd. Trên 3 máy ảo của chương 2, các lệnh giống hệt, chỉ bỏ <code>docker exec labflow-control-plane</code> và thêm <code>sudo</code>.</p>
<p><strong>A. Chép tệp cấu hình ra máy bạn rồi chạy bản đồ:</strong></p>
<pre><code class="language-bash">mkdir -p cp-cua-toi
for t in kube-apiserver etcd kube-scheduler kube-controller-manager; do
  docker exec labflow-control-plane cat /etc/kubernetes/manifests/$t.yaml &gt; cp-cua-toi/$t.yaml
done
docker exec labflow-control-plane cat /var/lib/kubelet/config.yaml &gt; cp-cua-toi/kubelet-config.yaml
docker exec labflow-control-plane cat /etc/containerd/config.toml &gt; cp-cua-toi/containerd-config.toml
node 01-ban-do.mjs cp-cua-toi | tee docs-ban-do.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bảng BẢN ĐỒ có đúng năm hàng (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet) và phần KIỂM CHÉO in các dòng bắt đầu bằng ✓, !, hoặc ✗. Tôi KHÔNG ghi sẵn từng dòng vì chữ trong manifest của cụm bạn (phiên bản, địa chỉ IP của container node) khác bài. Kỳ vọng hợp lý theo tài liệu: K1, K2, K4, K5, K7, K8, K10 là ✓; K11 là ! vì kind chỉ có một control plane. (Từ kubeadm 1.34, probe dùng cổng <em>đặt tên</em> <code>probe-port</code> thay cho con số; K4 tra tên đó trong mục <code>ports</code> của container.) Nếu có ✗ trên cụm đang chạy tốt, đừng sửa cụm — xem khung "Phạm vi của bộ kiểm" ở mục 2, ghi lại dòng ✗ vào README và đối chiếu với tài liệu kubeadm. <strong>Đạt khi:</strong> tệp <code>docs-ban-do.txt</code> có đủ năm hàng bản đồ và bạn giải thích được từng dòng ✗ hoặc ! (nếu có).</p></div>
<p><strong>B. Đo hồ sơ — mỗi trường một lệnh (ghi lệnh vào README):</strong></p>
<pre><code class="language-bash"># dangChay.systemd — kubelet và containerd có là dịch vụ systemd đang chạy không?
docker exec labflow-control-plane systemctl is-active kubelet containerd
# dangChay.staticPod — container của control plane nằm dưới runtime
docker exec labflow-control-plane crictl ps
# mirrorPod — tên Pod tĩnh nhìn từ apiserver
kubectl -n kube-system get pods -o name
# lease — ai đang giữ quyền (cột HOLDER)
kubectl -n kube-system get lease kube-scheduler kube-controller-manager
# congNghe — cổng đang nghe
docker exec labflow-control-plane ss -ltnp
# phienBan
kubectl version
docker exec labflow-control-plane kubelet --version
# etcdThanhVien — đếm trong --initial-cluster của manifest etcd
docker exec labflow-control-plane grep initial-cluster= /etc/kubernetes/manifests/etcd.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>systemctl is-active</code> in hai dòng <code>active</code>; <code>crictl ps</code> liệt kê các container tên <code>etcd</code>, <code>kube-apiserver</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code> ở trạng thái đang chạy (cùng nhiều container khác như kube-proxy, CoreDNS, CNI); <code>get pods -o name</code> có bốn Pod dạng <code>pod/&lt;tên&gt;-labflow-control-plane</code>; <code>get lease</code> có hai hàng, cột HOLDER bắt đầu bằng tên node rồi dấu gạch dưới rồi một UUID dài; <code>ss</code> thấy các cổng 6443, 2379, 2380, 10250, 10257, 10259 (sáu cổng bạn ghi vào hồ sơ); <code>kubectl version</code> in Client Version và Server Version. Nếu node kind không có lệnh <code>ss</code>, ghi trong README "cổng lấy từ cờ trong manifest và bảng cổng của kubernetes.io" thay vì tự bịa số đo. Với <code>node</code> trong hồ sơ, điền tên node control plane thật (<code>labflow-control-plane</code>) rồi sửa tên mirror Pod cho khớp. <strong>Đạt khi:</strong> <code>node 05-cham-moc1.mjs ban-do-moc1.yaml cp-cua-toi</code> in <code>Tổng kết: 0 lỗi</code>.</p></div>
<div class="callout ok"><p><strong>Đọc kết quả <code>ss -ltnp</code>:</strong> nhìn cột <em>Local Address</em>. <code>127.0.0.1:10257</code> và <code>127.0.0.1:10259</code> (controller-manager, scheduler) thường chỉ bind loopback — tiến trình nghe cổng, nhưng máy khác KHÔNG nối vào được; <code>0.0.0.0</code> hoặc <code>*</code> mới là nghe mọi địa chỉ. Hãy đối chiếu với cờ <code>--bind-address</code> trong bản đồ (mục 2). Hồ sơ <code>congNghe</code> và bộ chấm chỉ so SỐ cổng, nên "có nghe cổng" chưa có nghĩa là "mở ra ngoài". Bảng cổng của kubernetes.io liệt kê cổng mà thành phần <em>nghe</em>, không phải danh sách cổng cần mở tường lửa cho mọi nguồn — cổng nào mở cho ai là quyết định bạn tự đưa ra.</p></div>
<h3>8. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3.</p>
<div class="callout ok"><p><strong>Bậc 1 — hướng nghĩ.</strong> Với một dòng ✗ của bộ kiểm chéo, hỏi: "hai bên của mối nối này là ai, và bên nào <em>thoát hoặc không nối được</em>?" Rồi đối chiếu với bảng triệu chứng ở mục 5: kubectl lỗi nối, hay có Deployment mà thiếu Pod, hay Pod Pending? Với dòng ✗ của <code>03</code>, hỏi: chứng chỉ này do CA nào ký (cột issuer ở mục 4), còn manifest bảo bên kiểm dùng CA nào?</p></div>
<div class="callout ok"><p><strong>Bậc 2 — gần hơn.</strong> Lỗi K3 và K8 làm control plane không lên <em>ngay lập tức</em> (container thoát, hoặc kubelet không thấy tệp) — công cụ để thấy là <code>crictl ps -a</code> và <code>crictl logs</code> trên node (bài 1.5), không phải <code>kubectl</code>, vì apiserver có thể chưa lên. Lỗi K1 và K2 nhìn từ ngoài cũng vậy: apiserver không tới được etcd nên container cứ thoát, <code>kubectl</code> bị từ chối kết nối. K9 làm hỏng <em>giữa chừng</em>: Pod chạy được nhưng không ổn định. K5, K6, K7 là lỗi "lặng lẽ": cụm có thể trông chạy tốt cho tới khi có Service hoặc có nâng cấp.</p></div>
<div class="callout ok"><p><strong>Bậc 3 — gần lời giải.</strong> Mỗi lỗi sửa bằng cách đưa MỘT bên về đúng giá trị của bên kia: sửa cờ trong manifest static pod (kubelet tự tạo lại Pod khi tệp đổi — bài 1.5), hoặc sửa cấu hình kubelet / containerd rồi khởi động lại dịch vụ systemd đó. Riêng K7 không sửa "cờ" mà sửa phiên bản ảnh theo thứ tự nâng cấp (Chương 3). Bảng lời giải đầy đủ ở cuối bài.</p></div>
<h3>9. Tác vụ kiểu CKA (bài tập luyện — không phải đề thi thật)</h3>
<p>Đề cương CKA hiện hành (v1.37) nhấn mạnh thao tác thật trên dòng lệnh và gỡ lỗi cụm; các tác vụ dưới đây là bài luyện tự viết cho chương 1, không phải đề thi và không đoán đề. Giả định bạn đang ở máy có <code>kubectl</code> trỏ vào cụm kind <code>labflow</code> của bài 0.1.</p>
<p><strong>Tác vụ 1 (6 phút):</strong> không dùng <code>kubectl</code>, ghi vào <code>/tmp/t1.txt</code> ba dòng: cổng mà <code>kube-apiserver</code> nghe, đường dẫn tệp CA mà nó dùng để kiểm chứng chỉ client, và địa chỉ <code>--etcd-servers</code>.</p>
<p><strong>Tác vụ 2 (8 phút):</strong> làm hỏng scheduler theo cách của lỗi K3 (gõ sai đường dẫn kubeconfig), xác nhận Pod mới nằm Pending, tìm nguyên nhân bằng <code>crictl</code> trên node, rồi sửa lại và xác nhận Pod được xếp vào node.</p>
<p><strong>Tác vụ 3 (6 phút):</strong> sinh bằng <code>kubectl create</code> manifest Deployment <code>labflow-api</code> (2 bản sao, ảnh <code>nginx:1.27</code>, namespace <code>labflow</code>) mà KHÔNG tạo gì lên cụm, rồi sửa để Pod chạy trên một node cụ thể <em>không cần scheduler</em>.</p>
<p>Lời giải bằng lệnh (đọc sau khi đã thử). Tác vụ 1:</p>
<pre><code class="language-bash">docker exec labflow-control-plane grep -E -e '--secure-port|--client-ca-file|--etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml
# the same three values, one per line, into /tmp/t1.txt
for k in secure-port client-ca-file etcd-servers; do
  docker exec labflow-control-plane grep -o -e "--$k=[^ ]*" /etc/kubernetes/manifests/kube-apiserver.yaml
done &gt; /tmp/t1.txt
cat /tmp/t1.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> chỉ có hai dòng nếu manifest của bạn không ghi <code>--secure-port</code> (khi đó apiserver dùng giá trị mặc định 6443 — ghi 6443 và nói rõ "mặc định"); hai dòng kia là một đường dẫn tới <code>ca.crt</code> trong <code>/etc/kubernetes/pki</code> và một địa chỉ <code>https://127.0.0.1:2379</code> (hoặc địa chỉ tương tự). <strong>Đạt khi:</strong> <code>cat /tmp/t1.txt</code> có đủ ba giá trị (kể cả cổng mặc định bạn tự ghi thêm) và bạn chỉ ra được mỗi giá trị trong output của <code>01-ban-do.mjs</code>.</p></div>
<p>Tác vụ 2 (nhớ giữ bản sao để khôi phục — bạn đang sửa một thành phần control plane thật của cụm lab):</p>
<pre><code class="language-bash"># 1) bản sao để khôi phục
docker exec labflow-control-plane cp /etc/kubernetes/manifests/kube-scheduler.yaml /tmp/kube-scheduler.yaml.bak
# 2) gõ sai đường dẫn kubeconfig (thiếu chữ e)
docker exec labflow-control-plane sed -i 's#--kubeconfig=/etc/kubernetes/scheduler.conf#--kubeconfig=/etc/kubernetes/schduler.conf#' /etc/kubernetes/manifests/kube-scheduler.yaml
# 3) tạo một Pod mới và xem nó có được xếp không
kubectl create namespace labflow
kubectl -n labflow run thu --image=nginx:1.27
kubectl -n labflow get pod thu
# 4) tìm nguyên nhân trên node
docker exec labflow-control-plane crictl ps -a --name kube-scheduler
docker exec labflow-control-plane crictl logs $(docker exec labflow-control-plane crictl ps -a --name kube-scheduler -q | head -n 1)
# 5) khôi phục
docker exec labflow-control-plane cp /tmp/kube-scheduler.yaml.bak /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl -n labflow get pod thu -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau bước 2, một lúc sau (kubelet quét thư mục manifest định kỳ — vài chục giây) container <code>kube-scheduler</code> thoát và bị tạo lại nhiều lần; <code>get pod thu</code> hiện STATUS <code>Pending</code> và không có node nào trong cột NODE khi dùng <code>-o wide</code>; <code>crictl ps -a</code> liệt kê nhiều container <code>kube-scheduler</code> ở trạng thái Exited; <code>crictl logs</code> của container gần nhất có một dòng lỗi nói không đọc được tệp kubeconfig (câu chữ chính xác tuỳ phiên bản — đừng so từng chữ). Sau bước 5, trong vòng một hai phút Pod chuyển sang <code>Running</code> và cột NODE điền tên một worker. Lưu ý: apiserver KHÔNG chết trong bài tập này, nên <code>kubectl</code> vẫn trả lời — đó là điểm khác với lỗi manifest apiserver. <strong>Đạt khi:</strong> bạn thấy Pod Pending rồi Running, và chỉ ra được dòng log nêu nguyên nhân.</p></div>
<p>Tác vụ 3. Hai lệnh đầu đã chạy thật ở chương trình 04 (kubectl v1.34.1); chương trình 06 làm bước sửa nodeName và đọc lại bằng js-yaml:</p>
<pre><code class="language-bash">kubectl create namespace labflow   # bỏ qua nếu đã có từ tác vụ 2
kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 -n labflow --dry-run=client -o yaml &gt; dep.yaml
# thêm một dòng dưới spec.template.spec (cùng cấp với containers): nodeName: &lt;tên node của bạn&gt;
# với kind: kubectl get nodes  -&gt;  ví dụ labflow-worker2
kubectl apply -f dep.yaml
kubectl -n labflow get pods -o wide</code></pre>
<div class="out">đọc lại: kind=Deployment name=labflow-api replicas=2 template.spec.nodeName=w2
Quy tắc (kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/): Pod đã có spec.nodeName thì kube-scheduler bỏ qua; kubelet của node đó nhận thẳng.
Cái giá: không còn lọc taint/request ⇒ nếu w2 hết chỗ hay có taint, Pod vẫn bị ép vào đó và kubelet của node đó vẫn có thể từ chối nếu không đủ tài nguyên.</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cả hai Pod của <code>labflow-api</code> có cột NODE là đúng node bạn ghi trong <code>nodeName</code>, và trạng thái đi tới <code>Running</code>. Nếu làm tác vụ 3 khi scheduler đang hỏng (giữa bước 2 và 5 của tác vụ 2), Pod vẫn chạy — vì scheduler bị bỏ qua hoàn toàn. Lưu ý: bài 06 dùng <code>w2</code> làm tên node mẫu cho 3 máy ảo của chương 2; trên kind hãy dùng tên node thật. <strong>Đạt khi:</strong> <code>kubectl -n labflow get pods -o wide</code> cho thấy cả hai Pod ở đúng node đã chọn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa manifest control plane ngay trên cụm sống mà không có bản sao.</strong> Tác vụ 2 bắt đầu bằng <code>cp … .bak</code> vì một chữ sai trong manifest <em>apiserver</em> làm <code>kubectl</code> chết và bạn mất công cụ để sửa. Phản xạ chuẩn của quản trị viên: (1) sao chép tệp ra NGOÀI thư mục manifest (như <code>/tmp</code> ở tác vụ 2) — kubelet đọc thư mục đó, nên một bản sao nằm lại trong thư mục có thể bị hiểu là một static pod thứ hai; đừng dựa vào chuyện đuôi tệp có an toàn hay không; (2) sửa một chỗ; (3) kiểm; (4) lùi nếu sai. Bài 10.3 dạy cách cứu khi apiserver đã chết.</p></div>
<h3>10. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Bản đồ của cụm bạn</td><td>2</td><td><code>docs-ban-do.txt</code> từ cụm kind của bạn có đủ năm hàng; mọi ✗/! có một câu giải thích trong README</td></tr>
<tr><td>Đọc lỗi cp-hong</td><td>2</td><td>Đủ 10 lỗi, mỗi lỗi có triệu chứng + chỗ sửa viết TRƯỚC khi đọc lời giải; đúng ít nhất 8/10</td></tr>
<tr><td>Ai kiểm ai (PKI)</td><td>1</td><td>Giải thích đúng vì sao CA cụm không thay được CA etcd, kèm dòng lỗi openssl</td></tr>
<tr><td>Chuỗi ghi</td><td>1</td><td>Dự đoán viết tay trước khi chạy 04; so khớp ≥ 5/6 triệu chứng</td></tr>
<tr><td>Hồ sơ Mốc 1</td><td>2</td><td><code>05-cham-moc1.mjs</code> in <code>Tổng kết: 0 lỗi</code> trên hồ sơ do chính bạn đo; README ghi lệnh cho từng trường</td></tr>
<tr><td>Ba tác vụ kiểu CKA</td><td>1</td><td>Cả ba đạt tiêu chí kiểm trong thời gian gợi ý (hoặc ghi rõ vì sao không kịp)</td></tr>
<tr><td>Git và README</td><td>1</td><td>Repo có tag <code>moc-1</code>, README liệt kê tệp và cách chạy lại</td></tr>
</tbody></table>
<h3>11. Với cuongthai.com: một VPS, không có cụm — "bản đồ" này nằm ở đâu?</h3>
<p>cuongthai.com không có control plane: Cloudflare → nginx → Docker Compose trên một VPS, deploy bằng script <code>deploy-nha.sh</code>. Nhưng "mối nối" thì có đủ — chỉ là chúng nằm trong tệp Compose, cấu hình nginx và <code>.env</code>, và được kiểm bằng smoke-test chứ không bằng một bộ kiểm chéo: nginx phải chuyển request tới đúng cổng mà backend nghe; backend phải trỏ đúng PostgreSQL và Redis; ảnh phải khớp nền (Alpine/musl với glibc — đúng lỗi ngày 18/08/2026, API 502 khoảng bảy phút). Smoke-test sau deploy (gọi các route GET cốt lõi, 404 thì coi là hỏng) làm đúng việc của bộ kiểm chéo ở bài này: kiểm HÀNH VI của chỗ nối, vì cú pháp đã xanh. Với một VPS thì cách đó là đủ và rẻ. Một bộ kiểm chéo chuyên cho manifest chỉ đáng khi có NHIỀU thành phần do NHIỀU người sửa, hay khi một chỗ nối sai làm sập cả nền tảng — tức đúng tình huống của cụm tự quản trị cho khách hàng.</p>
<h3>12. Ở công ty làm thế nào</h3>
<ul><li><strong>Cụm tự host ở khách hàng (ngân hàng, viễn thông — nói định tính):</strong> bản đồ cổng chính là hồ sơ yêu cầu mở tường lửa — mỗi cổng trong bảng chính thức của kubernetes.io (6443, 2379–2380, 10250, 10257, 10259…) phải có nguồn–đích được duyệt. Đội mạng của khách muốn thấy "cổng nào, ai nối ai", bạn đưa đúng bản đồ bài này sinh ra.</li>
<li><strong>Cấu hình trong Git, không sửa tay trên máy:</strong> kubeadm sinh manifest từ tệp cấu hình; nếu sửa tay thẳng trên node, lần nâng cấp sau có thể ghi đè (kubeadm sinh lại manifest từ cấu hình đã lưu — chi tiết ở Chương 3, kiểm tài liệu kubeadm upgrade). Kiểm chéo chạy như một bước CI trên tệp cấu hình trước khi áp dụng.</li>
<li><strong>Change request trước khi động vào control plane:</strong> đính output của bộ kiểm (trước/sau) vào ticket; áp từng node một; có người thứ hai xem.</li>
<li><strong>Intern tuần đầu:</strong> thường được đọc, chưa được sửa. Một bản đồ như <code>docs-ban-do.txt</code> kèm "những chỗ tôi chưa chắc" là sản phẩm mentor muốn nhận — nó cho thấy bạn biết cái gì đang chạy ở đâu, và ranh giới của hiểu biết của mình.</li>
<li><strong>Chứng chỉ hết hạn — việc quản trị viên làm đầu tiên:</strong> bản đồ PKI ở mục 4 chỉ in hạn của chứng chỉ đồ chơi. Trên cụm kubeadm thật, chạy <code>sudo kubeadm certs check-expiration</code> và đối chiếu cột hạn với mục 4. Chứng chỉ lá do kubeadm cấp hết hạn sau 1 năm; quá hạn thì cụm "tự nhiên" từ chối <code>kubectl</code> dù không ai sửa gì. <code>kubeadm upgrade</code> tự gia hạn các chứng chỉ này (xem bài 5.1).</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo manifest của apiserver, etcd, scheduler, controller-manager — bạn không có thư mục <code>/etc/kubernetes/manifests</code> của control plane để sửa hay chép. Phần của đội vẫn còn: phiên bản (lệch với node), add-on, dải địa chỉ, quyền; bản đồ ở đây vẽ cho cụm tự host, còn với managed bạn đọc tài liệu của nhà cung cấp.</li></ul>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher):</strong> "Trong cụm kubeadm, cái gì chạy bằng systemd và cái gì là Pod?" <em>Mẫu:</em> kubelet và container runtime (containerd) là dịch vụ systemd trên node; apiserver, etcd, scheduler, controller-manager là static pod — kubelet đọc YAML ở <code>staticPodPath</code> (thường <code>/etc/kubernetes/manifests</code>) và tự chạy chúng, rồi tạo mirror Pod để <code>kubectl</code> thấy được. <em>Đào sâu:</em> "Vì sao kubelet không thể là Pod?" — Pod do chính kubelet chạy, nên nó phải sống trước. <em>Lỗi hay gặp:</em> nói "tất cả đều là Pod" hoặc "tất cả đều là dịch vụ systemd".</p>
<p><strong>Câu 2 (intern/fresher):</strong> "Kể đường đi sau <code>kubectl create deployment</code>." <em>Mẫu:</em> kubectl gửi request tới apiserver → xác thực, phân quyền, admission → ghi vào etcd → controller-manager thấy Deployment, tạo ReplicaSet rồi Pod → scheduler chọn node và chỉ ghi <code>nodeName</code> → kubelet của node đó thấy Pod, gọi runtime qua CRI chạy container → báo trạng thái về. <em>Đào sâu:</em> "Scheduler có chạy container không?" — không, nó chỉ ghi nodeName. <em>Lỗi hay gặp:</em> cho rằng scheduler hoặc controller-manager chạy container.</p>
<p><strong>Câu 3 (1–2 năm):</strong> "<code>kubectl get pods</code> báo connection refused. Bạn làm gì đầu tiên?" <em>Mẫu:</em> kiểm kubeconfig trỏ đúng server/context; rồi vào control plane node và dùng công cụ không phụ thuộc apiserver: <code>systemctl status kubelet</code>, <code>crictl ps -a</code> xem container <code>kube-apiserver</code> có đang chạy hay thoát liên tục, <code>crictl logs</code> đọc lỗi; nếu thoát thì nghi manifest (typo, cờ, chứng chỉ) hoặc etcd. <em>Đào sâu:</em> "Vì sao không dùng <code>kubectl logs</code>?" — kubectl cần chính apiserver. <em>Lỗi hay gặp:</em> nói "cài lại cụm" ngay, hoặc quên rằng Pod ứng dụng có thể vẫn đang chạy.</p>
<p><strong>Câu 4 (3+ năm):</strong> "Manifest control plane đều YAML hợp lệ mà cụm vẫn không lên — kể ba kiểu 'lệch mối nối' và cách bạn chặn chúng trước khi áp dụng." <em>Mẫu:</em> apiserver trỏ etcd sai cổng hoặc sai CA; đường dẫn trong cờ không có volumeMount tương ứng hoặc probe sai cổng; phiên bản hoặc dải địa chỉ giữa thành phần lệch nhau; cgroup driver kubelet khác runtime. Chặn bằng cấu hình trong Git + bước kiểm chéo/CI, áp từng node, giữ bản sao ngoài thư mục manifest, có runbook rút lui. <em>Đào sâu:</em> "Có áp dụng <code>kubectl apply --dry-run</code> cho manifest static pod được không?" — một phần: manifest static pod vẫn là một object Pod hợp lệ, nên <code>kubectl apply --dry-run=server -f</code> (hoặc <code>kubectl create --dry-run=server</code>) trên một cụm có sẵn kiểm được schema, cú pháp và admission. Nhưng static pod không đi qua apiserver khi chạy, nên không kiểm được quan hệ giữa các thành phần (cổng, CA, <code>volumeMount</code>, <code>staticPodPath</code>) — vì thế vẫn cần bộ kiểm chéo, CI và thử từng node. <em>Lỗi hay gặp:</em> chỉ kể lỗi cú pháp, không nhắc quan hệ giữa các thành phần.</p>
<h3>14. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép kiểm K12 vào <code>01-ban-do.mjs</code>: nếu <code>--initial-cluster</code> của etcd có ba thành viên thì <code>--etcd-servers</code> của apiserver nên liệt kê cả ba địa chỉ client hoặc một địa chỉ cục bộ — tự quyết quy tắc và ghi nguồn (trang kubeadm high-availability).</li>
<li>Viết thêm <code>cp-ha/</code>: ba thư mục manifest cho ba control plane và sửa <code>05-cham-moc1.mjs</code> để Lease chỉ có MỘT holder nhưng nằm trên một trong ba node.</li>
<li>Mở rộng <code>03-pki-doi-chieu.mjs</code> để báo thêm số ngày còn lại của từng chứng chỉ (<code>openssl x509 -enddate</code>) và cảnh báo khi dưới ngưỡng bạn chọn; ghi rõ đó là ngưỡng của bạn, không phải của kubeadm.</li>
<li>Phá cụm kind theo lỗi K8 (sai <code>staticPodPath</code>) trên một worker, thả một static pod mẫu vào thư mục ĐÚNG và thư mục SAI, và giải thích bằng bản đồ vì sao chỉ một trong hai chạy.</li></ul>
<h3>🛠 Mốc dự án 1 — bản đồ control plane của chính cụm LabFlow</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (và đã dùng ở mốc 0, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">0.2</a>). Mốc 0 chứng minh ba máy đủ điều kiện; mốc 1 chứng minh bạn <em>hiểu cụm đang chạy cái gì</em> — trên cụm kind <code>labflow</code> của bài 0.1 (kind dựng bằng kubeadm nên cấu trúc giống cụm ở Chương 2; sang Chương 2 bạn lặp lại đúng bản đồ này trên 3 máy ảo để thấy khác biệt). Đề tài tự chọn làm theo đúng các yêu cầu chung và thêm 2–3 câu: bản đồ này giúp ai.</p>
<h4>✅ Yêu cầu bắt buộc của mốc</h4>
<ol><li>Thư mục <code>labflow-cluster/moc1/</code> trong Git gồm: <code>01-ban-do.mjs</code>, <code>03-pki-doi-chieu.mjs</code>, <code>05-cham-moc1.mjs</code>, <code>cp-cua-toi/</code> (manifest chép từ cụm), <code>ban-do-moc1.yaml</code> (số đo thật), <code>docs/ban-do.txt</code> (output của 01 trên cụm của bạn), <code>README.md</code>.</li>
<li>README liệt kê <em>lệnh</em> đã cho ra từng trường của <code>ban-do-moc1.yaml</code>, kèm một câu giải thích cho mỗi dòng ✗ hoặc ! của <code>docs/ban-do.txt</code> (K11 là ! vì kind có một control plane — hãy nói bạn sẽ làm gì khác ở cụm thật).</li>
<li><code>node 05-cham-moc1.mjs ban-do-moc1.yaml cp-cua-toi</code> in <code>Tổng kết: 0 lỗi</code>.</li>
<li>Một trang <code>docs/ai-ghi-gi.md</code> (8–12 dòng, lời của bạn): đường đi từ <code>kubectl create deployment</code> tới container chạy, và với mỗi trong sáu thành phần "nếu nó chết thì bạn thấy gì".</li>
<li>Trường <code>deTai</code> trong README ghi mã đề tài (a–e) và một dòng theo bảng dưới.</li></ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Chạy cùng bản đồ trên node worker của kind (<code>labflow-worker</code>): ở đó không có manifest control plane — ghi lại điều bạn thấy trong <code>/etc/kubernetes/manifests</code> và vì sao.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Một "tờ A4 cho nhóm": khi <code>kubectl</code> của đồng đội báo lỗi nối thì nhìn thành phần nào trước (rút từ bảng triệu chứng mục 5)</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Chạy <code>ls -l</code> trên thư mục <code>/etc/kubernetes/pki</code> của node control plane và ghi ai đọc được các tệp <code>.key</code>; liệt kê dữ liệu nhạy cảm giả lập sẽ nằm trong Secret (mã hoá ở Chương 5)</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Liệt kê phần chung của hai đội trên bản đồ: MỘT apiserver, MỘT etcd, MỘT scheduler — và một câu về việc đội này có thể làm chậm đội kia ở đâu (quota ở Chương 8)</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Chọn một worker làm "máy GPU giả lập" và ghi dịch vụ nào chạy trên nó (<code>systemctl is-active kubelet containerd</code>); taint/affinity ở Chương 7</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: bản đồ này giúp ai, và mỗi giai đoạn tiếp của dự án bạn sẽ chứng minh được gì</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>docs/ban-do.txt</code> do chính cụm của bạn sinh ra có đủ năm hàng bản đồ.</li><li><code>05-cham-moc1.mjs</code> in <code>Tổng kết: 0 lỗi</code> trên hồ sơ bạn đo, và README ghi lệnh cho từng trường.</li><li><code>docs/ai-ghi-gi.md</code> nêu đúng thứ tự: apiserver → etcd → controller-manager → scheduler (chỉ ghi nodeName) → kubelet → runtime.</li><li>Repo có tag <code>moc-1</code>.</li></ul></div>
<h4>📤 Nộp bài</h4><ul><li>link repo + tag <code>moc-1</code></li><li>ảnh chụp hoặc tệp <code>docs/ban-do.txt</code> và dòng cuối của <code>05-cham-moc1.mjs</code></li></ul><p>Dán link repo (và tag) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bản sao <code>diff</code> thật giữa <code>cp-tot</code> và <code>cp-hong</code> (dòng <code>&lt;</code> là bản tốt, dòng <code>&gt;</code> là bản hỏng):</p>
<div class="out">== etcd.yaml
&lt;         - --data-dir=/var/lib/etcd
&gt;         - --data-dir=/var/lib/etcd-moi
== kube-apiserver.yaml
&lt;         - --etcd-servers=https://127.0.0.1:2379
&lt;         - --etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt
&gt;         - --etcd-servers=https://127.0.0.1:2380
&gt;         - --etcd-cafile=/etc/kubernetes/pki/ca.crt
&lt;         httpGet: { host: 192.168.64.10, path: /livez, port: 6443, scheme: HTTPS }
&gt;         httpGet: { host: 192.168.64.10, path: /livez, port: 6444, scheme: HTTPS }
== kube-controller-manager.yaml
&lt;         - --cluster-cidr=10.244.0.0/16
&gt;         - --cluster-cidr=10.100.0.0/16
&lt;         - --service-cluster-ip-range=10.96.0.0/12
&gt;         - --service-cluster-ip-range=10.96.0.0/16
== kube-scheduler.yaml
&lt;       image: registry.k8s.io/kube-scheduler:v1.37.0
&gt;       image: registry.k8s.io/kube-scheduler:v1.34.0
&lt;         - --kubeconfig=/etc/kubernetes/scheduler.conf
&gt;         - --kubeconfig=/etc/kubernetes/schduler.conf
== kubelet-config.yaml
&lt; cgroupDriver: systemd
&gt; cgroupDriver: cgroupfs
&lt; staticPodPath: /etc/kubernetes/manifests
&gt; staticPodPath: /etc/kubernetes/manifest</div>
<p>Mười lỗi, triệu chứng và cách sửa:</p>
<table><thead><tr><th>Phép</th><th>Lỗi</th><th>Triệu chứng bạn sẽ thấy</th><th>Sửa ở đâu</th></tr></thead><tbody>
<tr><td>K1</td><td>apiserver trỏ etcd cổng 2380 (cổng peer)</td><td>apiserver không khởi động xong: container thoát rồi bị tạo lại liên tục (<code>crictl ps -a</code>), <code>kubectl</code> báo connection refused; <code>crictl logs</code> báo lỗi nối etcd</td><td><code>--etcd-servers</code> về cổng 2379 trong manifest apiserver</td></tr>
<tr><td>K2</td><td><code>--etcd-cafile</code> trỏ CA cụm</td><td>bắt tay TLS tới etcd thất bại (<code>03</code> cho P3 ✗, trên cụm thật là lỗi x509 trong log apiserver)</td><td><code>--etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt</code></td></tr>
<tr><td>K3</td><td>etcd <code>--data-dir=/var/lib/etcd-moi</code> không có volumeMount</td><td>etcd lên nhưng ghi vào lớp ghi của container: dữ liệu mất khi Pod tạo lại — lỗi nguy hiểm vì cụm "trông" bình thường</td><td>đưa <code>--data-dir</code> về <code>/var/lib/etcd</code>, hoặc sửa CẢ volume nếu cố ý đổi thư mục</td></tr>
<tr><td>K3</td><td>scheduler <code>--kubeconfig=…/schduler.conf</code> (thiếu chữ e)</td><td>container scheduler thoát liên tục; Pod mới Pending, nodeName rỗng (bảng triệu chứng mục 5)</td><td>sửa chính tả trong manifest scheduler</td></tr>
<tr><td>K4</td><td>livenessProbe apiserver cổng 6444</td><td>kubelet thấy probe thất bại và khởi động lại apiserver theo vòng; <code>kubectl</code> lúc được lúc không</td><td>probe về cổng 6443 (cùng <code>--secure-port</code>)</td></tr>
<tr><td>K5</td><td>controller-manager dải Service /16, apiserver /12</td><td>lặng lẽ: apiserver vẫn cấp ClusterIP bình thường; chỉ khi thêm node hoặc cấp <code>PodCIDR</code> mới lộ ra việc dải Pod chồng dải Service</td><td>hai bên cùng giá trị — kubeadm đặt cả hai từ cùng một cấu hình</td></tr>
<tr><td>K6</td><td><code>--cluster-cidr</code> 10.100.0.0/16 chồng dải Service 10.96.0.0/12</td><td>lặng lẽ: Pod và Service có thể nhận địa chỉ trùng nhau, kết nối chập chờn</td><td>chọn dải Pod không chồng dải Service và mạng node (ở chương 2 là <code>podSubnet</code> của kubeadm)</td></tr>
<tr><td>K7</td><td>scheduler 1.34 so với apiserver 1.37</td><td>vượt chính sách lệch phiên bản (cũ hơn tối đa 1 minor); hành vi không được bảo đảm</td><td>đưa scheduler cùng bản hoặc cũ 1 minor — qua quy trình nâng cấp (Chương 3), không đổi tag bằng tay</td></tr>
<tr><td>K8</td><td>kubelet <code>staticPodPath=/etc/kubernetes/manifest</code> (thiếu s)</td><td>sau khi kubelet khởi động lại: không còn static pod nào của control plane được chạy</td><td>sửa <code>staticPodPath</code> trong <code>/var/lib/kubelet/config.yaml</code> rồi <code>systemctl restart kubelet</code></td></tr>
<tr><td>K9</td><td>kubelet cgroupfs, containerd SystemdCgroup=true</td><td>tài liệu: hai bên phải cùng driver; lệch thì Pod (kể cả static pod) hay khởi động lại, sandbox có thể không tạo được, node mất ổn định</td><td>đặt <code>cgroupDriver: systemd</code> trong cấu hình kubelet (khớp containerd) rồi khởi động lại kubelet — xem bài 2.1</td></tr>
</tbody></table>
<p>Còn <code>ban-do-moc1-loi.yaml</code> có 11 dòng ✗ (output ở mục 6): kubelet bị ghi nhầm là static pod và thiếu containerd trong systemd (M1, hai dòng); mirror Pod của apiserver thiếu hậu tố tên node (M2); bảng cổng thiếu 6443 và 2380 và có cổng 8443 không tồn tại (M3, ba dòng) cùng hai cổng 10257/10259 đổi chỗ (M3, hai dòng); Lease của scheduler nằm trên một worker (M4); etcd khai ba thành viên trong khi manifest có một (M5); kubelet 1.38 mới hơn apiserver 1.37 (M6). Mẫu README của mốc:</p>
<pre><code class="language-text">labflow-cluster/moc1/
  01-ban-do.mjs  03-pki-doi-chieu.mjs  05-cham-moc1.mjs
  cp-cua-toi/            # kube-apiserver.yaml etcd.yaml kube-scheduler.yaml kube-controller-manager.yaml kubelet-config.yaml containerd-config.toml
  ban-do-moc1.yaml       # numbers measured from YOUR cluster
  docs/ban-do.txt        # output of: node 01-ban-do.mjs cp-cua-toi
  docs/ai-ghi-gi.md      # kubectl create deployment -&gt; running container; what you see when each component dies
  README.md              # the command for each field + one sentence per x or ! line</code></pre>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Trong <code>labflow-cluster/moc1</code> lưu <code>01-ban-do.mjs</code>, <code>02-pki.sh</code>, <code>03-pki-doi-chieu.mjs</code>, <code>04-chuoi-ghi.mjs</code>; chép manifest từ cụm kind của bạn (mục 7A) và chạy <code>node 01-ban-do.mjs cp-cua-toi</code>.</li><li>Chép PKI thật: <code>docker cp labflow-control-plane:/etc/kubernetes/pki ./pki-cua-toi</code> (trong đó có khoá riêng của CA: thêm <code>pki-cua-toi/</code> vào <code>.gitignore</code> trước, không commit, xong thì xoá), rồi chạy <code>node 03-pki-doi-chieu.mjs cp-cua-toi pki-cua-toi</code>.</li><li>Chạy <code>bash 02-pki.sh</code> và so bảng chứng chỉ đồ chơi (CA 10 năm, chứng chỉ lá 1 năm) với <code>openssl x509 -noout -subject -issuer -enddate -in pki-cua-toi/apiserver.crt</code>.</li><li>Viết trên giấy dự đoán "tắt scheduler thì tôi thấy gì", rồi chạy <code>node 04-chuoi-ghi.mjs</code> và so với dòng "tắt kube-scheduler".</li></ol><p><strong>Đạt khi:</strong> bước 1 in bản đồ năm hàng và bạn đọc ra cổng của kube-apiserver trong cột "cổng"; bước 2 in <code>Tổng kết: 0 chứng chỉ không được CA tương ứng tin</code> (nếu khác, ghi lại dòng lệch — đừng sửa cụm); bước 3 bạn chỉ ra được cột issuer của <code>apiserver.crt</code> là CA cụm; dự đoán ở bước 4 khớp output.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kiểm chéo (cross-check)</span><span class="v">So hai nguồn độc lập về cùng một mối hẹn (cổng, CA, dải địa chỉ) để bắt lỗi mà từng nguồn riêng lẻ không có.</span></div>
  <div class="kv"><span class="k">Static pod / mirror Pod (Pod tĩnh / Pod gương)</span><span class="v">Pod do kubelet chạy từ tệp YAML trong staticPodPath; mirror Pod là bản "gương" trên apiserver, tên dạng <Pod>-<node>.</span></div>
  <div class="kv"><span class="k">Lease (hợp đồng thuê quyền)</span><span class="v">Đối tượng API mà scheduler và controller-manager dùng để bầu một người cầm quyền; cột HOLDER cho biết ai đang giữ.</span></div>
  <div class="kv"><span class="k">CA (Certificate Authority — nhà phát hành chứng chỉ)</span><span class="v">Bên ký chứng chỉ; một chứng chỉ chỉ có giá trị với bên tin đúng CA đã ký nó. Cụm kubeadm có ba CA: cụm, etcd, front-proxy.</span></div>
  <div class="kv"><span class="k">Lệch phiên bản (version skew)</span><span class="v">Mức chênh phiên bản được phép giữa các thành phần; scheduler/controller-manager không mới hơn apiserver, cũ tối đa 1 minor.</span></div>
  <div class="kv"><span class="k">cgroup driver (bộ quản lý cgroup)</span><span class="v">Cách kubelet và container runtime cùng quản tài nguyên Pod; hai bên phải dùng cùng một driver (thường là systemd).</span></div>
  <div class="kv"><span class="k">staticPodPath (thư mục static pod)</span><span class="v">Trường trong cấu hình kubelet chỉ thư mục kubelet quét để tìm manifest; kubeadm dùng /etc/kubernetes/manifests.</span></div>
  <div class="kv"><span class="k">nodeName (tên node đã chọn)</span><span class="v">Trường spec của Pod mà scheduler ghi; đặt tay trường này thì scheduler bỏ qua Pod đó.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Lỗi nguy hiểm nhất của control plane thường nằm ở chỗ NỐI giữa hai thành phần — từng tệp riêng lẻ vẫn là YAML hợp lệ.</li><li>Bộ kiểm chéo (<code>01</code>) bắt mối nối tĩnh; <code>openssl verify</code> theo cờ (<code>03</code>) bắt mối nối chứng chỉ; cả hai chỉ chứng minh "khớp", không chứng minh "khoẻ".</li><li>Chuỗi nguyên nhân–hệ quả apiserver → etcd → controller-manager → scheduler → kubelet → runtime cho bạn cây gỡ lỗi sơ khai: triệu chứng nào trỏ thành phần nào.</li><li>apiserver chết thì không thay đổi được gì, nhưng Pod đang chạy vẫn chạy; scheduler chết thì Pod mới Pending.</li><li>Sửa manifest control plane: giữ bản sao NGOÀI thư mục manifest, sửa một chỗ, kiểm, lùi nếu sai; công cụ khi apiserver chết là <code>crictl</code> chứ không phải <code>kubectl</code>.</li><li>Mốc dự án 1 là bản đồ control plane do CHÍNH cụm của bạn sinh ra, kèm lệnh đo từng trường.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/ports-and-protocols/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Ports and Protocols</span><span class="lc-sub">Bảng cổng chính thức của control plane và worker — nguồn của các cổng 6443, 2379–2380, 10250, 10257, 10259 trong bản đồ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ và CA trong /etc/kubernetes/pki — đối chiếu với chương trình 02 và 03.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Trang chính thức về staticPodPath và mirror Pod — nền của phép kiểm K3 và K8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Quy tắc lệch phiên bản mà K7 và M6 áp dụng — đọc bảng chính thức trước khi chọn phiên bản.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật, gồm các bài về Reddit 2023 và Datadog 2023 — đọc để thấy các "mối nối" hỏng ngoài đời.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.7 — Chapter 1 quiz (8 questions)|||1.7 — Kiểm tra Chương 1 (8 câu)",
      slug: "cka-1-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 1: static pod và mirror Pod, watch và 410 Gone, quorum và CA của etcd, scheduler với nodeName, kubelet dừng, độ lệch phiên bản.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.7 · Quiz</span>
<h2>Check what stuck: eight questions on the inside of the control plane</h2>
<p class="lead">Eight scenario questions that follow chapter 1 in order: static Pods and the manifests directory (1.1), the apiserver and its watch (1.2), etcd quorum and certificates (1.3), the scheduler and node failure (1.4), kubelet and the runtime (1.5) and version skew (1.4 and the lab 1.6). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 2 (a harmless-looking backup file inside the manifests directory starts a second apiserver) and question 7 (stopping kubelet does not stop the containers, but the node still goes NotReady). The questions need no cluster; only the practice at the bottom does.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why deleting a mirror Pod with kubectl does not stop a static Pod, and where the real definition lives.</li>
<li>I can explain what a client does after <code>410 Gone</code> on a watch, and why only the apiserver talks to etcd.</li>
<li>I can compute which side of a split etcd cluster keeps the quorum, and name the CA that signs etcd certificates in a kubeadm cluster.</li>
<li>I can say what the scheduler does and does not do for a Pod that already has <code>spec.nodeName</code>.</li>
<li>I can predict what happens to containers and to the node status when kubelet stops but the runtime keeps running.</li>
<li>I can read a list of component versions and spot the one that breaks the version skew policy.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a copy in the same directory is a backup" and "the API owns every Pod".</strong> kubelet reads every file in the manifests directory that does not start with a dot, so a <code>.backup</code> copy is a second Pod definition; and a static Pod belongs to the file, not to the API, so the Pod you see with kubectl is only a mirror. Re-read sections 6 of lesson 1.2 and 7 of lesson 1.5 if either surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Three kinds of homes</span><span class="lz-d">systemd service, static Pod, ordinary Pod: who runs what, and the files in /etc/kubernetes.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">The one door</span><span class="lz-d">Six stops of a request, flags of the apiserver, list+watch and 410 Gone.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">The ledger</span><span class="lz-d">Raft, quorum, the etcd CA and the three certificate flags.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">The decision makers</span><span class="lz-d">Filter then score then write nodeName; reconcile loops; Leases; version skew.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">The node agent</span><span class="lz-d">kubelet as a systemd service, CRI, crictl, static Pod life cycle.</span></div>
<div class="lz-step"><span class="lz-k">1.6</span><span class="lz-t">The lab</span><span class="lz-d">Cross-check the manifests of your own cluster against each other.</span></div>
</div>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, and a mistake there is a stopped container or a bad script, not a lost control plane. After this quiz you can say why: there is no apiserver to hold a quorum and no manifest directory to poison. Write three lines in your own words on the day you would change your mind (many teams, many services, a customer who hosts its own cluster).</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the scheduler simulation of lesson 1.4 or the quorum simulation of lesson 1.3).</li>
<li>On your kind cluster from lesson 0.1, run <code>kubectl -n kube-system get pods</code> and name, without looking, which of them are static Pods.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 5 and 6 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Mirror Pod</span><span class="v">A read-only copy in the API of a static Pod that kubelet runs from a file.</span></div>
<div class="kv"><span class="k">Quorum</span><span class="v">The majority of etcd members, floor(n/2)+1, needed to write.</span></div>
<div class="kv"><span class="k">410 Gone</span><span class="v">The watch answer meaning the requested resourceVersion is too old: list again.</span></div>
<div class="kv"><span class="k">spec.nodeName</span><span class="v">The field the scheduler writes; if set by hand, the scheduler skips the Pod.</span></div>
<div class="kv"><span class="k">Version skew</span><span class="v">The allowed version gap between components of one cluster.</span></div>
<div class="kv"><span class="k">etcd CA</span><span class="v">The separate certificate authority kubeadm creates for etcd (pki/etcd/ca.crt).</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A static Pod belongs to a file; deleting the mirror in the API does not stop it.</li>
<li>Keep backups of manifests outside the manifests directory.</li>
<li>On 410 Gone a client lists again and watches from the new resourceVersion.</li>
<li>Only a side holding a majority of all members can write; etcd has its own CA in kubeadm.</li>
<li>The scheduler skips Pods that already have a node; kubelet stopping does not stop containers but the node turns NotReady.</li>
<li>Nothing may be newer than the apiserver; kubelet may be up to three minors older.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The official rules behind question 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">The official page on etcd that goes with questions 4 and 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 1.1 The architecture picture recapped</span><span class="lc-sub">Static Pods, mirror Pods and the three kinds of homes behind question 1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về bên trong control plane</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 1: static pod và thư mục manifests (1.1), apiserver và cơ chế watch (1.2), quorum và chứng chỉ của etcd (1.3), scheduler và chuyện node chết (1.4), kubelet và runtime (1.5), độ lệch phiên bản (1.4 và lab 1.6). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 2 (một tệp sao lưu trông vô hại nằm trong thư mục manifests lại dựng thêm một apiserver thứ hai) và câu 7 (dừng kubelet không dừng container, nhưng node vẫn thành NotReady). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao xoá mirror Pod bằng kubectl không dừng được static pod, và định nghĩa thật nằm ở đâu.</li>
<li>Tôi giải thích được client làm gì sau <code>410 Gone</code> của một watch, và vì sao chỉ apiserver nói chuyện với etcd.</li>
<li>Tôi tính được phía nào của cụm etcd bị chia đôi còn giữ quorum, và gọi tên CA ký chứng chỉ etcd trong cụm kubeadm.</li>
<li>Tôi nói được scheduler làm và không làm gì với một Pod đã có sẵn <code>spec.nodeName</code>.</li>
<li>Tôi dự đoán được container và trạng thái node ra sao khi kubelet dừng nhưng runtime vẫn chạy.</li>
<li>Tôi đọc một danh sách phiên bản thành phần và chỉ ra được phiên bản vi phạm chính sách lệch phiên bản.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bản sao cùng thư mục là sao lưu" và "API sở hữu mọi Pod".</strong> kubelet đọc mọi tệp trong thư mục manifests không bắt đầu bằng dấu chấm, nên bản <code>.backup</code> là định nghĩa Pod thứ hai; và static pod thuộc về tệp chứ không thuộc về API, nên Pod bạn thấy bằng kubectl chỉ là bản mirror. Nếu một trong hai làm bạn bất ngờ, đọc lại mục 6 của bài 1.2 và mục 7 của bài 1.5.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Ba kiểu nhà ở</span><span class="lz-d">Dịch vụ systemd, static pod, Pod thường: ai chạy cái gì, và các tệp trong /etc/kubernetes.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Một cửa duy nhất</span><span class="lz-d">Sáu chặng của request, cờ của apiserver, list+watch và 410 Gone.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Sổ cái</span><span class="lz-d">Raft, quorum, CA riêng của etcd và ba cờ chứng chỉ.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Nơi ra quyết định</span><span class="lz-d">Lọc rồi chấm điểm rồi ghi nodeName; vòng đối soát; Lease; lệch phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Người của node</span><span class="lz-d">kubelet là dịch vụ systemd, CRI, crictl, vòng đời static pod.</span></div>
<div class="lz-step"><span class="lz-k">1.6</span><span class="lz-t">Lab</span><span class="lz-d">Kiểm chéo các manifest của chính cụm bạn với nhau.</span></div>
</div>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose; sai ở đó là một container dừng hoặc một script hỏng, không phải mất cả control plane. Sau bài kiểm tra này bạn nói được vì sao: không có apiserver nào cần quorum và không có thư mục manifest nào để bị làm hỏng. Hãy viết ba dòng bằng lời của bạn về ngày bạn sẽ đổi ý (nhiều đội, nhiều dịch vụ, khách hàng tự host cụm).</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ mô phỏng scheduler của bài 1.4 hay mô phỏng quorum của bài 1.3).</li>
<li>Trên cụm kind dựng ở bài 0.1, chạy <code>kubectl -n kube-system get pods</code> và nói, không nhìn bài, Pod nào là static pod.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 5 và 6 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Mirror Pod (Pod bản sao)</span><span class="v">Bản sao chỉ-đọc trên API của một static pod mà kubelet chạy từ tệp.</span></div>
<div class="kv"><span class="k">Quorum (số đại biểu tối thiểu)</span><span class="v">Đa số thành viên etcd, ⌊n/2⌋+1, cần có để ghi được.</span></div>
<div class="kv"><span class="k">410 Gone (đã quá cũ)</span><span class="v">Câu trả lời của watch: resourceVersion xin tiếp tục đã quá cũ, hãy list lại.</span></div>
<div class="kv"><span class="k">spec.nodeName (node đã chọn)</span><span class="v">Trường scheduler ghi; nếu bạn đặt tay thì scheduler bỏ qua Pod.</span></div>
<div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Khoảng chênh phiên bản được phép giữa các thành phần của một cụm.</span></div>
<div class="kv"><span class="k">etcd CA (CA riêng của etcd)</span><span class="v">Cơ quan cấp chứng chỉ riêng kubeadm tạo cho etcd (pki/etcd/ca.crt).</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Static pod thuộc về một tệp; xoá mirror trên API không dừng được nó.</li>
<li>Cất bản sao lưu manifest ngoài thư mục manifests.</li>
<li>Gặp 410 Gone thì client list lại rồi watch từ resourceVersion mới.</li>
<li>Chỉ phía giữ đa số của TẤT CẢ thành viên mới ghi được; etcd có CA riêng trong kubeadm.</li>
<li>Scheduler bỏ qua Pod đã có node; kubelet dừng không dừng container nhưng node thành NotReady.</li>
<li>Không gì được mới hơn apiserver; kubelet được cũ hơn tối đa ba minor.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Quy tắc chính thức đằng sau câu 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Trang chính thức về etcd đi cùng câu 4 và 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-1-neu-da-hoc-k8s" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 1.1 Bức tranh kiến trúc, nhắc lại</span><span class="lc-sub">Static pod, mirror Pod và ba kiểu nhà ở đứng sau câu 1.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On node cp1 of a kubeadm cluster you run: kubectl -n kube-system delete pod kube-apiserver-cp1. The file /etc/kubernetes/manifests/kube-apiserver.yaml is untouched. What happens?|||Trên node cp1 của cụm kubeadm bạn chạy: kubectl -n kube-system delete pod kube-apiserver-cp1. Tệp /etc/kubernetes/manifests/kube-apiserver.yaml không bị đụng tới. Chuyện gì xảy ra?",
            "options": [
              "The apiserver is removed for good: deleting a Pod through the API stops it on the node and drops its manifest file|||apiserver bị xoá hẳn: xoá Pod qua API là dừng nó trên node và gỡ luôn tệp manifest của nó",
              "The container keeps running and kubelet recreates the mirror Pod, because the file is the source of truth|||Container vẫn chạy và kubelet tạo lại mirror Pod, vì tệp trên đĩa mới là nguồn sự thật",
              "A Deployment controller recreates it, because every Pod is owned by a ReplicaSet|||Một Deployment controller tạo lại nó, vì mọi Pod đều thuộc một ReplicaSet",
              "The scheduler places a replacement on another node, because the Pod became Pending|||Scheduler xếp bản thay thế sang node khác, vì Pod đã chuyển sang Pending"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. A static Pod is run by kubelet from a file; what kubectl shows is only a read-only mirror Pod. Deleting the mirror does not stop the real one, and kubelet recreates the mirror. To really remove it you delete the file. A is the tempting one because for ordinary Pods deleting through the API is final; here the API is not the owner. C and D are wrong: a static Pod has no ReplicaSet and is never scheduled (its node is fixed by whose directory holds the file).|||VI: B đúng. Static pod do kubelet chạy từ một tệp; thứ kubectl hiện chỉ là mirror Pod chỉ-đọc. Xoá mirror không dừng Pod thật, và kubelet tạo lại mirror. Muốn xoá thật thì xoá tệp. A hấp dẫn vì với Pod thường, xoá qua API là xong; ở đây API không phải chủ sở hữu. C và D sai: static pod không có ReplicaSet và không được scheduler xếp (node do thư mục chứa tệp quyết định). Xem bài 1.1 và 1.5."
          },
          {
            "question": "Before editing kube-apiserver.yaml on a control-plane node, an engineer runs: cp /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml.backup. A few minutes later the node behaves strangely. Which is the best explanation and fix?|||Trước khi sửa kube-apiserver.yaml trên node control plane, một kỹ sư chạy: cp /etc/kubernetes/manifests/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml.backup. Vài phút sau node chạy lạ. Giải thích và cách sửa nào là tốt nhất?",
            "options": [
              "kubelet ignores files that do not end in .yaml, so the backup is harmless; the cause is elsewhere, so check containerd|||kubelet bỏ qua tệp không có đuôi .yaml nên bản sao vô hại; nguyên nhân ở chỗ khác, hãy kiểm containerd",
              "Only the apiserver reads that directory; moving the backup to /etc/kubernetes/pki fixes it|||Chỉ apiserver đọc thư mục đó; chuyển bản sao sang /etc/kubernetes/pki là xong",
              "The scheduler sees two apiserver Pods and refuses to bind both; delete one with kubectl|||Scheduler thấy hai Pod apiserver và từ chối bind cả hai; xoá một Pod bằng kubectl",
              "kubelet runs every file there whose name has no leading dot, backup included; move the copy out, e.g. to /tmp|||kubelet chạy mọi tệp ở đó không bắt đầu bằng dấu chấm, kể cả bản sao; chuyển nó ra ngoài, ví dụ /tmp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The static Pod documentation warns that kubelet ignores only files starting with a dot and does not filter by extension, so a .backup copy becomes a second Pod definition and the two fight over ports and flags. Keep backups outside the manifests directory. A is the tempting one: many tools filter by extension, kubelet does not. B is wrong because kubelet, not the apiserver, reads the directory. C is wrong because static Pods are never bound by the scheduler, and deleting mirrors does not touch the file.|||VI: D đúng. Tài liệu static pod cảnh báo kubelet chỉ bỏ qua tệp bắt đầu bằng dấu chấm và không lọc theo đuôi, nên bản .backup thành định nghĩa Pod thứ hai và hai bản tranh nhau cổng và cờ. Hãy cất bản sao lưu ngoài thư mục manifests. A hấp dẫn vì nhiều công cụ lọc theo đuôi, kubelet thì không. B sai vì kubelet, không phải apiserver, đọc thư mục này. C sai vì static pod không bao giờ do scheduler bind, và xoá mirror không đụng tới tệp. Xem bài 1.2 mục 6 và bài 1.5."
          },
          {
            "question": "A controller's watch on the apiserver ends with the error 410 Gone (the resourceVersion it asked to resume from is too old). What should a correct client do?|||Watch của một controller tới apiserver kết thúc bằng lỗi 410 Gone (resourceVersion nó xin tiếp tục đã quá cũ). Client đúng phải làm gì?",
            "options": [
              "Drop its local cache, LIST again for a fresh resourceVersion, then WATCH from there|||Bỏ cache cục bộ, LIST lại để lấy resourceVersion mới, rồi WATCH từ đó",
              "Retry the same WATCH with the same resourceVersion, with longer waits, until it succeeds|||Thử lại đúng WATCH đó với cùng resourceVersion, giãn dần thời gian chờ, cho tới khi được",
              "Connect to etcd directly, because the apiserver has lost the history|||Nối thẳng vào etcd, vì apiserver đã mất lịch sử",
              "Treat it as a certificate problem and renew the client certificate|||Coi đó là lỗi chứng chỉ và gia hạn chứng chỉ client"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. List+watch is how every component follows the cluster. The apiserver keeps only a short history of changes; asking to resume from older than that gives 410 Gone, and the documented recovery is to clear the cache, list again and watch from the new resourceVersion. B loops forever on the same stale number. C breaks the rule that only the apiserver talks to etcd (and clients lack etcd credentials). D confuses a 410 (history too old) with 401/x509 (identity problems).|||VI: A đúng. List+watch là cách mọi thành phần theo dõi cụm. Apiserver chỉ giữ lịch sử thay đổi ngắn; xin tiếp tục từ mốc cũ hơn đó thì nhận 410 Gone, và cách khôi phục theo tài liệu là xoá cache, LIST lại rồi WATCH từ resourceVersion mới. B lặp mãi trên con số đã cũ. C phá nguyên tắc chỉ apiserver nói chuyện với etcd (client cũng không có chứng chỉ etcd). D lẫn 410 (lịch sử quá cũ) với 401/x509 (lỗi danh tính). Xem bài 1.2 mục 7."
          },
          {
            "question": "A five-member etcd cluster is split by a network fault into a group of 3 members and a group of 2 members that cannot see each other. What is true?|||Cụm etcd năm thành viên bị lỗi mạng chia thành nhóm 3 thành viên và nhóm 2 thành viên không thấy nhau. Điều nào đúng?",
            "options": [
              "Both groups keep accepting writes, and etcd merges the two histories when the network heals|||Cả hai nhóm vẫn nhận ghi, và etcd tự gộp hai lịch sử lại với nhau khi mạng hồi phục",
              "Neither group can write, because a split always loses quorum|||Không nhóm nào ghi được, vì chia đôi luôn làm mất quorum",
              "The group of 3 holds quorum and keeps writing; the group of 2 cannot commit anything|||Nhóm 3 giữ quorum nên vẫn ghi được; nhóm 2 không commit được thao tác nào",
              "The group with the older leader wins, regardless of how many members it has|||Nhóm có leader cũ hơn thắng, bất kể có bao nhiêu thành viên"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Quorum is floor(5/2)+1 = 3, counted against the full membership, not against whoever is reachable. Only one side of a split can hold a majority, which is exactly why Raft cannot produce two diverging histories. A describes a design that would lose data. B would be right for a 2|2 split of four members, not here. D invents a rule: leadership follows votes, not age.|||VI: C đúng. Quorum là floor(5/2)+1 = 3, tính trên toàn bộ thành viên chứ không phải số còn liên lạc được. Chỉ một phía của vụ chia đôi có thể giữ đa số, nên Raft không thể sinh hai lịch sử khác nhau. A mô tả thiết kế sẽ mất dữ liệu. B chỉ đúng với vụ chia 2|2 của bốn thành viên, không phải ở đây. D bịa ra luật: quyền leader theo phiếu bầu chứ không theo độ cũ. Xem bài 1.3 mục 4–5."
          },
          {
            "question": "On a control-plane node you run etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health and get a TLS error (unknown authority). What is the most likely fix?|||Trên node control plane bạn chạy etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key endpoint health và gặp lỗi TLS (unknown authority). Cách sửa khả dĩ nhất là gì?",
            "options": [
              "Add --insecure-skip-tls-verify, because etcd uses self-signed certificates that no CA can verify|||Thêm --insecure-skip-tls-verify, vì etcd dùng chứng chỉ tự ký mà không CA nào kiểm được",
              "Pass the CA that signed etcd's certificates: --cacert=/etc/kubernetes/pki/etcd/ca.crt|||Dùng đúng CA đã ký chứng chỉ etcd: --cacert=/etc/kubernetes/pki/etcd/ca.crt",
              "Replace the port 2379 with 6443, because etcdctl must go through the apiserver|||Đổi cổng 2379 thành 6443, vì etcdctl phải đi qua apiserver",
              "Copy admin.conf into ~/.kube/config, because etcdctl reads kubeconfig|||Chép admin.conf vào ~/.kube/config, vì etcdctl đọc kubeconfig"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. In a kubeadm cluster, etcd's certificates are signed by a dedicated CA (pki/etcd/ca.crt); the cluster CA pki/ca.crt did not sign them, so verification reports an unknown authority. etcdctl needs three flags: --cacert, --cert, --key. A is the tempting shortcut; skipping verification hides the real mistake instead of fixing it. C is wrong: 6443 is the apiserver's port and etcdctl speaks the etcd API. D is wrong: etcdctl does not read kubeconfig.|||VI: B đúng. Trong cụm kubeadm, chứng chỉ của etcd do một CA riêng ký (pki/etcd/ca.crt); CA của cụm pki/ca.crt không ký chúng nên bước kiểm tra báo unknown authority. etcdctl cần ba cờ: --cacert, --cert, --key. A là đường tắt hấp dẫn nhưng không phải cách sửa (bỏ kiểm tra chứng chỉ là sai hướng). C sai: 6443 là cổng apiserver còn etcdctl nói API của etcd. D sai: etcdctl không đọc kubeconfig. Xem bài 1.3 mục 6."
          },
          {
            "question": "A Pod has spec.nodeName: cp1 written by hand. Node cp1 carries the taint node-role.kubernetes.io/control-plane:NoSchedule and the Pod has no toleration. What happens?|||Một Pod có spec.nodeName: cp1 viết tay. Node cp1 mang taint node-role.kubernetes.io/control-plane:NoSchedule và Pod không có toleration. Chuyện gì xảy ra?",
            "options": [
              "The scheduler filters cp1 out because of the taint, so the Pod stays Pending until the taint is removed|||Scheduler loại cp1 khi lọc vì taint, nên Pod Pending mãi cho tới khi taint được gỡ khỏi node",
              "The apiserver rejects the Pod at admission because of the taint|||apiserver từ chối Pod ở bước admission vì taint",
              "The controller-manager moves the Pod to a worker to respect the taint|||controller-manager chuyển Pod sang worker để tôn trọng taint",
              "The scheduler skips the Pod, so NoSchedule is not applied; kubelet on cp1 takes it directly|||Scheduler bỏ qua Pod nên NoSchedule không được áp dụng; kubelet của cp1 nhận thẳng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Filtering and scoring are done by the scheduler only for Pods without nodeName; setting it by hand skips both, and NoSchedule is enforced by the scheduler's filter. Kubelet can still refuse a Pod it cannot fit, and NoExecute is enforced separately. A is the tempting answer if you forget that the scheduler never sees this Pod. B is wrong: admission does not know taints. C is wrong: controller-manager does not relocate Pods.|||VI: D đúng. Lọc và chấm điểm chỉ do scheduler làm với Pod chưa có nodeName; đặt tay là bỏ qua cả hai, và NoSchedule do bước lọc của scheduler thực thi. Kubelet vẫn có thể từ chối Pod nó không chứa nổi, còn NoExecute được thực thi riêng. A hấp dẫn nếu quên rằng scheduler không bao giờ thấy Pod này. B sai: admission không biết taint. C sai: controller-manager không dời Pod. Xem bài 1.4 mục 2 (mô phỏng 01)."
          },
          {
            "question": "On worker w1 an engineer runs systemctl stop kubelet (containerd keeps running) and walks away. What do you expect over the next minutes?|||Trên worker w1 một kỹ sư chạy systemctl stop kubelet (containerd vẫn chạy) rồi đi chỗ khác. Bạn dự đoán gì trong vài phút tới?",
            "options": [
              "All containers on w1 are killed at once, because they are child processes of kubelet and die with it|||Mọi container trên w1 bị giết ngay, vì chúng là tiến trình con của kubelet và chết theo nó",
              "Nothing changes, because the control plane does not track kubelet|||Không có gì đổi, vì control plane không theo dõi kubelet",
              "Containers keep running, but w1 stops reporting and is marked NotReady after the grace period|||Container vẫn chạy, nhưng w1 ngừng báo cáo và bị đánh dấu NotReady sau thời gian ân hạn",
              "The apiserver restarts kubelet over SSH|||apiserver khởi động lại kubelet qua SSH"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Containers are processes owned by the runtime (containerd), not by kubelet, so stopping kubelet does not kill them; but kubelet is also what renews the node's heartbeat, so the node controller marks the node NotReady after the grace period and later taints it. A is the tempting one; it is only true if the runtime stops too. B ignores the heartbeat. D is wrong: the apiserver never logs in to nodes.|||VI: C đúng. Container là tiến trình thuộc runtime (containerd) chứ không thuộc kubelet, nên dừng kubelet không giết chúng; nhưng kubelet cũng là bên gia hạn nhịp tim của node, nên node controller đánh dấu NotReady sau thời gian ân hạn rồi gắn taint. A hấp dẫn nhưng chỉ đúng khi runtime cũng dừng. B bỏ qua nhịp tim. D sai: apiserver không bao giờ đăng nhập vào node. Xem bài 1.4 mục 4 và bài 1.5."
          },
          {
            "question": "Your cluster's kube-apiserver is v1.36. Which of these combinations breaks the version skew policy?|||kube-apiserver của cụm bạn là v1.36. Tổ hợp nào vi phạm chính sách lệch phiên bản?",
            "options": [
              "kube-scheduler v1.37, kube-controller-manager v1.36, kubelet v1.33|||kube-scheduler v1.37, kube-controller-manager v1.36, kubelet v1.33",
              "kube-scheduler v1.36, kube-controller-manager v1.35, kubelet v1.34|||kube-scheduler v1.36, kube-controller-manager v1.35, kubelet v1.34",
              "kube-scheduler v1.35, kube-controller-manager v1.36, kubelet v1.33|||kube-scheduler v1.35, kube-controller-manager v1.36, kubelet v1.33",
              "kube-scheduler v1.36, kube-controller-manager v1.36, kubelet v1.36|||kube-scheduler v1.36, kube-controller-manager v1.36, kubelet v1.36"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right: the scheduler v1.37 is newer than the apiserver v1.36, and no component of the control plane (or kubelet) may be newer than the apiserver. B, C and D are all legal: scheduler and controller-manager may be up to one minor older, and kubelet may be up to three minors older (1.33 is exactly three behind 1.36). C looks risky because of the 1.33, but it is within the limit. This is why kubeadm upgrades the apiserver first and one minor at a time.|||VI: A đúng: scheduler v1.37 mới hơn apiserver v1.36, mà không thành phần control plane nào (và kubelet) được mới hơn apiserver. B, C, D đều hợp lệ: scheduler và controller-manager được cũ hơn tối đa một minor, kubelet cũ hơn tối đa ba minor (1.33 cách 1.36 đúng ba). C trông rủi ro vì có 1.33 nhưng vẫn trong giới hạn. Vì thế kubeadm nâng apiserver trước và từng minor một. Xem bài 1.4 và 1.6."
          }
        ]
      },
    },
  ],
};
