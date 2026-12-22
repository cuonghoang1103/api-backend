/**
 * kubernetes-admin-cka — Chapter 10 — Troubleshooting the cluster / Chương 10 — Gỡ lỗi cụm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T17:48. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 10 — Troubleshooting the cluster|||Chương 10 — Gỡ lỗi cụm",
  description: "Phần nặng nhất của đề thi và của đời quản trị viên.",
  lessons: [
    {
      title: "10.1 — A troubleshooting method for clusters: from symptom to component|||10.1 — Phương pháp gỡ lỗi cụm: từ triệu chứng tới thành phần",
      slug: "cka-10-1-phuong-phap",
      type: "LESSON",
      isFreePreview: true,
      description: "Phương pháp gỡ lỗi cụm: đọc nguyên văn lỗi của kubectl, đi cây quyết định kubectl → node → control plane → mạng, lấy bằng chứng bằng trạng thái/sự kiện/log, hỏi \"cái gì vừa đổi\", ghi giả thuyết trước khi đổi MỘT thứ — kèm demo kubectl thật, cây chạy được, bộ lint nhật ký và tác vụ kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · A method for troubleshooting clusters</span>
<h2>When the cluster breaks, do not type a fix first — ask "what does kubectl say?", walk the tree from the symptom down to exactly one layer, and write the hypothesis on paper before you touch anything</h2>
<p class="lead">The previous nine chapters taught you to build, upgrade, back up and protect a cluster. This chapter teaches the opposite: <strong>what to do when it breaks</strong>. Lesson 10.1 fixes no specific fault yet — it gives you <strong>one method</strong> so that the first five minutes of every incident look the same: read the error verbatim, pick a layer with a small decision tree, collect evidence with read-only commands, write the hypothesis, and only then change <em>one</em> thing. By the end you have a "message → layer" map, a decision tree that runs, a hypothesis-log template with a linter, two "first five minutes" scripts and a CKA-style practice task. Lessons 10.2 → 10.5 go deep into each layer; this lesson is the frame they hang on.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-1-phuong-phap/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-1-phuong-phap/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and what is different here</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debugging methodically — 6.1: Which layer is wrong (DNS, TLS, proxy, application)</a>: a request crosses many layers, each layer fails with its own "signature", and a single line of error is enough to name the layer. The loop "reproduce → narrow down → hypothesis → test → fix" is this lesson's own shorthand; <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">dbg-1-4 Hypotheses and reading the error message first</a> from the same course is worth a look if you want to study the hypothesis part on its own. Reading <code>kubectl logs</code>, <code>describe</code> and events of a Deployment is in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">log-13-2 Kubernetes basics for reading logs</a>.</p></div>
<p>Debugging <em>workloads</em> (Pod <code>Pending</code>, <code>CrashLoopBackOff</code>, <code>ImagePullBackOff</code>) will be taught in depth in the kubernetes course, lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1 — Debugging Pending, CrashLoopBackOff, ImagePullBackOff</a> (still being written). This lesson does <strong>not</strong> re-teach it. It answers the question that comes <em>before</em>: <strong>does this fault belong to the workload, or to the cluster itself?</strong> And if it is the cluster, which layer: your own machine, the network path, the apiserver, etcd, a node, or the pod network?</p>
<p><strong>Everyday picture:</strong> you are the technician of a building. A resident calls: "my flat has no power". Your first move is not to run to the basement with pliers — it is to ask: "only your flat, the whole floor, or the whole building?" If it is one flat, look at that flat's breaker (workload). If it is the whole building, go up to the control room (control plane): the switchboard (apiserver), the ledger (etcd), the floor managers (kubelet). Going the wrong way costs half an hour and yields nothing.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Copy it verbatim</span><span class="lz-d">symptom and time, no paraphrase — section 3</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Pick the layer</span><span class="lz-d">walk the decision tree, one yes/no question per step — section 4</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Collect evidence</span><span class="lz-d">status, events, logs with read-only commands — section 5</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ask "what just changed?"</span><span class="lz-d">including change caused by time passing — section 6</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Write the hypothesis</span><span class="lz-d">with the evidence that would make it wrong — section 7</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Change ONE thing</span><span class="lz-d">with a backup and a way back, then re-check — section 7</span></div>
</div>

<h3>2. Two kinds of "broken": workload and cluster — they differ in the tools you still have</h3>
<p>When an application running on the cluster fails, there is almost always a Kubernetes object you can <em>ask</em>: a Pod, a ReplicaSet, an Event. You ask with <code>kubectl</code> and the apiserver answers. When the <strong>cluster itself</strong> breaks, the one who answers may be broken too: with a dead apiserver, <code>kubectl</code> is a phone with no switchboard. That is the biggest difference, and it decides how many "hands and feet" you need:</p>
<table><thead><tr><th>Question</th><th>Workload is broken</th><th>Cluster is broken</th></tr></thead><tbody>
<tr><td>Main tool</td><td><code>kubectl get/describe/logs</code> from the laptop</td><td><code>kubectl</code> if the apiserver is alive; otherwise <strong>SSH into the node</strong> and use <code>crictl</code>, <code>journalctl</code>, files under <code>/etc/kubernetes</code></td></tr>
<tr><td>Who holds the evidence?</td><td>the apiserver (Events, Pod status)</td><td>kubelet, the container runtime, files on the node's disk — things that <em>do not depend</em> on the apiserver</td></tr>
<tr><td>Risk if you fix it wrong</td><td>usually one application, you can roll out again</td><td>you can lose the whole cluster (wrong etcd data deleted, certificates, manifests)</td></tr>
<tr><td>Who usually handles it?</td><td>the application team</td><td>the cluster admin / platform team</td></tr>
</tbody></table>
<p>You study this after building the three machines <code>cp1</code>, <code>w1</code>, <code>w2</code> in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and learning the control plane paths in chapter 1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">etcd</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">scheduler and controller-manager</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">kubelet and CRI</a>). Everything in the tree below reduces to those components.</p>
<p>A point that is easy to forget: <strong>you always sit in two places</strong>. Place 1 is the laptop with <code>kubectl</code> and a kubeconfig file. Place 2 is inside a node, where you have a shell. When place 1 stops being useful, do not fiddle with <code>kubectl</code> — move to place 2.</p>

<h3>3. The first question: what does kubectl say? — the same command, a different failure per layer</h3>
<p>The error message of <code>kubectl</code> is the cheapest map you have. The same kind of command that asks the apiserver something — <code>kubectl get --raw /readyz</code> ("are you ready?") or <code>kubectl get nodes</code> — prints very different text depending on where the fault is. So that you can <strong>see</strong> it for real, demo 01 builds a "fake apiserver" in Node at <code>127.0.0.1</code> (ports 21001–21003; it only returns <code>Status</code> JSON or <code>/readyz</code>-style text depending on the token) and calls it with the <strong>real <code>kubectl v1.34.1</code></strong>, using certificates made by <code>openssl</code>. The printed text is real kubectl; the "cluster" is <strong>fake</strong> — no etcd, no kubelet. Authoring machine: macOS arm64, Node 26.8.1; your timestamps will differ.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/01-kubectl-that.mjs</code></pre>
<p>The first four situations — you cannot reach the apiserver, or you reach it but the two sides do not trust each other:</p>
<div class="out">MÔ TẢ: kubectl là THẬT (client v1.34.1). Máy chủ ở 127.0.0.1:21001-21003 là GIẢ, viết bằng Node — nó chỉ trả Status JSON theo token.
Không có cụm Kubernetes, không có etcd trong demo này.

--- 1. không có kubeconfig 
$ kubectl get nodes
The connection to the server localhost:8080 was refused - did you specify the right host or port?
[exit 1]

--- 2. không ai nghe ở cổng đó 
$ kubectl get --raw /readyz
The connection to the server 127.0.0.1:21009 was refused - did you specify the right host or port?
[exit 1]

--- 3. chứng chỉ máy chủ đã hết hạn 
$ kubectl get --raw /readyz
Unable to connect to the server: tls: failed to verify certificate: x509: certificate has expired or is not yet valid: current time 2026-12-10T23:10:04+07:00 is after 2024-01-01T00:00:00Z
[exit 1]

--- 4. CA trong kubeconfig không phải CA đã ký 
$ kubectl get --raw /readyz
Unable to connect to the server: tls: failed to verify certificate: x509: certificate signed by unknown authority
[exit 1]</div>
<p>The next five — you can talk to the apiserver (or nearly). Note that case 6 uses <code>kubectl get nodes</code> and case 7 uses <code>/readyz?verbose</code>, because that is where these failures happen on a real cluster (see below):</p>
<div class="out">--- 5. token không được chấp nhận 
$ kubectl get --raw /readyz
error: You must be logged in to the server (Unauthorized)
[exit 1]

--- 6. xác thực được nhưng không có quyền 
$ kubectl get nodes
Error from server (Forbidden): nodes is forbidden: User "an" cannot list resource "nodes" in API group "" at the cluster scope
[exit 1]

--- 7. apiserver báo etcd hỏng trong /readyz 
$ kubectl get --raw /readyz?verbose
Error from server (InternalError): an error on the server ("[+]ping ok&#92;n[+]log ok&#92;n[-]etcd failed: reason withheld&#92;n[+]poststarthook/start-apiserver-admission-initializer ok&#92;n[+]shutdown ok&#92;nreadyz check failed") has prevented the request from succeeding
[exit 1]

--- 8. kết nối được nhưng không ai trả lời 
$ kubectl get --raw /readyz --request-timeout=3s
Unable to connect to the server: net/http: request canceled while waiting for connection (Client.Timeout exceeded while awaiting headers)
[exit 1]

--- 9. mọi tầng đều ổn 
$ kubectl get --raw /readyz
ok
[exit 0]</div>
<p>Read these four easily confused points carefully:</p>
<ul>
<li><strong>"was refused" (case 2) is not "Client.Timeout exceeded" (case 8).</strong> Refused arrives <em>immediately</em> and means the target machine answered "nobody listens on this port" — the apiserver process is dead or you called the wrong port. A timeout is <em>slow</em>: packets go out and nobody answers — a firewall, the network path, or an apiserver that accepts the connection and never replies. Exactly what <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">dbg-6-1</a> taught with curl.</li>
<li><strong>"x509 … expired" (3) is not "signed by unknown authority" (4).</strong> Both are certificates, but one says "expired (or your own clock is off)", the other says "I do not know this CA" — usually a kubeconfig of <em>another cluster</em>, or a cluster that was rebuilt. Line (3) even prints both time marks, so you see "now" next to the expiry date at once.</li>
<li><strong>401 (5) is not 403 (6).</strong> 401 "You must be logged in" = the apiserver does not recognise you (authentication). 403 "Forbidden" = it recognises you but you lack permission (authorisation). The two are fixed in different places (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>). Note that case 6 is <code>get nodes</code>, not <code>/readyz</code>: a real apiserver lets <em>every</em> authenticated user read <code>/readyz</code>, <code>/healthz</code> and <code>/livez</code> (through the <code>system:public-info-viewer</code> ClusterRole), so a 403 on those paths is almost never seen. The typical 403 is on a <em>resource</em> (<code>nodes</code>, <code>pods</code>…), and the sentence "User … cannot list resource … in API group …" tells you which permission is missing.</li>
<li><strong>A broken etcd shows up inside <code>/readyz?verbose</code> (7), not as an "etcdserver: …" sentence.</strong> A real apiserver lists each sub-check: a <code>[+]</code> line passed, a <code>[-]etcd failed: reason withheld</code> line failed, then <code>readyz check failed</code>. The words <code>reason withheld</code> mean the apiserver hides the detailed reason from the caller; the reason is in the apiserver log. Because the HTTP 500 carries a multi-line text block, kubectl prints it all on <em>one</em> error line, each newline shown as <code>&#92;n</code> — look for <code>[-]</code> inside it. (The demo has only five sub-checks; a real apiserver lists a few dozen.) Messages like <code>etcdserver: request timed out</code> are real too, but they appear on read/write requests <em>while</em> etcd is slow, not on <code>/readyz</code>.</li>
</ul>
<p><strong>When the message is too short: add <code>-v=6</code>.</strong> kubectl's message is already abbreviated. Add <code>-v=6</code> (client log level 6) and kubectl prints a line <code>"Response" verb=… url=… status=…</code>: the <em>exact</em> URL it just called and the <em>HTTP status code</em> it got back — the quickest way to tell 401, 403, 404 and 5xx apart, and to see which address kubectl is really talking to. Case 10 re-runs the very 403 of case 6 (the demo keeps only the <code>"Response"</code> line and the final error line; on your machine you also get the kubeconfig path, the error's JSON body…):</p>
<div class="out">--- 10. cùng lỗi 403 như (6), thêm -v=6 để thấy URL và mã HTTP (chỉ giữ dòng "Response" và dòng lỗi cuối; -v=6 còn in cả thân JSON và nhiều dòng khác)
$ kubectl get nodes -v=6
"Response" verb="GET" url="https://127.0.0.1:21002/api/v1/nodes?limit=500" status="403 Forbidden" milliseconds=2
Error from server (Forbidden): nodes is forbidden: User "an" cannot list resource "nodes" in API group "" at the cluster scope
[exit 1]</div>
<p>Now we turn the "text → layer" convention into code you can check: demo 02 reads exactly the REAL messages just printed (file <code>ket-qua-01.json</code>) and adds four <strong>hand-written sample messages, not run for real</strong> (DNS, etcd quota, webhook, and an odd one). This is a <strong>simulation</strong> — the rule set is a convention of this course, not an official Kubernetes table.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/02-phan-loai-thong-bao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ luật chữ→tầng do khoá này viết (quy ước của khoá, không phải bảng chính thức của Kubernetes)
NGUỒN thông báo: mục 1–9 = output THẬT của kubectl v1.34.1 ở demo 01; mục M1–M4 = mẫu viết tay, CHƯA chạy thật.
…
[thật] 1. không có kubeconfig
    "The connection to the server localhost:8080 was refused - did you spec…"
    =&gt; tầng: kubeconfig (kubectl không biết cụm nào)  |  kế: kiểm KUBECONFIG, ~/.kube/config
[thật] 2. không ai nghe ở cổng đó
    "The connection to the server 127.0.0.1:21009 was refused - did you spe…"
    =&gt; tầng: apiserver không nghe ở địa chỉ đó  |  kế: vào control plane: crictl ps -a
[thật] 3. chứng chỉ máy chủ đã hết hạn
    "Unable to connect to the server: tls: failed to verify certificate: x5…"
    =&gt; tầng: chứng chỉ hết hạn / đồng hồ lệch  |  kế: date + kubeadm certs check-expiration
…
[thật] 7. apiserver báo etcd hỏng trong /readyz
    "Error from server (InternalError): an error on the server ("[+]ping ok…"
    =&gt; tầng: etcd hỏng (readyz báo [-]etcd)  |  kế: kubectl get --raw="/readyz?verbose"; crictl ps -a | grep etcd; log etcd
…
[mẫu] M3. webhook admission không trả lời
    "Internal error occurred: failed calling webhook "kiem.labflow.example"…"
    =&gt; tầng: admission webhook (webhook chết hoặc từ chối)  |  kế: xem failurePolicy và pod của webhook
[mẫu] M4. một thông báo lạ
    "something odd happened"
    =&gt; KHÔNG RÕ tầng — đừng đoán; đọc nguyên văn, tìm nguồn của lỗi

tổng 13 thông báo, 1 cái không rõ tầng.</div>
<p>Note the last case: the odd message (M4) is <strong>not forced into any layer</strong>. A good classifier can say "I do not know" instead of guessing. So can a good engineer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — skimming the error, then typing a fix.</strong> "Connection refused" makes many people run <code>systemctl restart kubelet</code> or rebuild the cluster at once. But refused has at least three different causes: no kubeconfig (port 8080 is the default of "not configured"), the apiserver really is dead, or you pointed at the wrong port. How to avoid it: copy the error <em>verbatim</em>, read the address inside it (case 1 says <code>localhost:8080</code>, case 2 says the cluster's address), and only then pick the next step.</p></div>

<h3>4. The decision tree: kubectl → node → control plane → network → workload</h3>
<p>After the first question we need an order to walk in. The principle of the tree: <strong>check what many other things depend on first</strong>. If the apiserver cannot talk, looking at a Pod or Service is meaningless; if a node is not Ready, pods on it say nothing yet about the application; if the pod network is broken, a broken DNS is a consequence, not yet the cause.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What does kubectl say?</div><div class="lz-nsub">No kubeconfig, refused, timeout, x509, 401, 403, etcd error → each text points to a layer (section 3). If it works → go to 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which node is not Ready?</div><div class="lz-nsub"><code>kubectl get nodes</code>. Yes → kubelet, runtime, kubelet certificate, disk/memory (lesson 10.2). No → go to 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Are the system pods in kube-system healthy?</div><div class="lz-nsub"><code>kubectl -n kube-system get pods</code>. Scheduler/controller-manager/etcd/apiserver faulty → lesson 10.3. CNI/kube-proxy/CoreDNS faulty → lesson 10.4. Healthy → go to 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Can a pod reach another pod's IP?</div><div class="lz-nsub">No → pod network/CNI. Yes → go to 5.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Can it reach the Service's ClusterIP?</div><div class="lz-nsub">No → Service, EndpointSlice, kube-proxy. Yes → go to 6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Does the Service name resolve?</div><div class="lz-nsub">No → CoreDNS, the pod's <code>/etc/resolv.conf</code>. Yes → the fault is no longer in the cluster: go back to debugging the workload.</div></div></div>
</div>
<p>The tree lives in the file <code>cay-go-loi.yaml</code> (7 question nodes, 17 conclusion leaves), and the situations live in <code>kich-ban.yaml</code>. Demo 03 reads <em>those very two files</em> with js-yaml and walks node by node. Each node has a <strong>read-only command</strong> that answers its question. Important: if you have no evidence for a node yet, the tree <strong>stops and tells you to go get it</strong> — it does not guess.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/03-cay-quyet-dinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cây gỡ lỗi là phương pháp của khoá này; thứ tự dựa trên quan hệ phụ thuộc giữa thành phần (kubernetes.io/docs/concepts/architecture/ và kubernetes.io/docs/tasks/debug/debug-cluster/)
BỎ QUA: không có cụm, không chạy lệnh; chỉ đọc sự kiện đã quan sát trong kich-ban.yaml. Đây không phải output của kubectl.
…
== A. kubectl báo x509 hết hạn
  thấy: kubectl get pods → Unable to connect to the server: tls: failed to verify certificate: x509 … expired
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = x509-het-han
  =&gt; tầng: chứng chỉ (hết hạn hoặc đồng hồ lệch)
  =&gt; việc kế (chỉ đọc): date; sudo kubeadm certs check-expiration
  =&gt; xem bài: 5.2
…
== B. connection refused, container apiserver đã thoát
  thấy: kubectl → was refused; trên control plane crictl ps -a thấy kube-apiserver Exited
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = refused
  ? Trên node control plane, container kube-apiserver có đang chạy không?  →  apiserver_container = thoat
  =&gt; tầng: control plane: apiserver không lên
  =&gt; việc kế (chỉ đọc): sudo crictl logs &lt;id&gt;; kiểm tra /etc/kubernetes/manifests/kube-apiserver.yaml
  =&gt; xem bài: 10.3
…
== G. "kubectl bị refused" — nhưng CHƯA ai vào node xem
  thấy: mới chỉ có thông báo từ laptop; chưa SSH vào control plane
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = refused
  ? Trên node control plane, container kube-apiserver có đang chạy không?
    CHƯA BIẾT "apiserver_container" — chạy (chỉ đọc): sudo crictl ps -a | grep kube-apiserver
…
cây có 7 nút câu hỏi và 17 lá kết luận.</div>
<p>All eight scenarios are in <code>03-cay-quyet-dinh.txt</code>. Scenario G is the one to remember: <em>"kubectl says refused" — but nobody has looked inside the node yet</em>. The tree answers "STOP" because the two sub-branches (the apiserver is still running and you called the wrong port, or the apiserver has exited) need two opposite fixes.</p>
<p><strong>This is a simulation.</strong> It keeps <em>the course's convention</em> (an order following the dependencies between components — see the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">cluster architecture</a> and <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">Troubleshooting Clusters</a>), and it <strong>skips</strong> the real cluster: it runs no command and cannot reason about several causes at once. The tree can be wrong when two faults overlap — then, after every fix, you return to node 1.</p>

<h3>5. Three sources of evidence: status, events, logs — and which survive a dead apiserver</h3>
<p>Once the tree names a layer, you need <em>evidence</em> for it. There are three sources, each answering a different kind of question:</p>
<table><thead><tr><th>Source</th><th>Answers the question</th><th>Typical command</th><th>Survives a dead apiserver?</th></tr></thead><tbody>
<tr><td><strong>Status</strong> (status, conditions)</td><td>What is its state right now?</td><td><code>kubectl get nodes</code>, <code>describe node</code>, <code>get --raw='/readyz?verbose'</code></td><td>No — read through the apiserver</td></tr>
<tr><td><strong>Events</strong></td><td>What has the cluster recently <em>done</em> to it?</td><td><code>kubectl get events -A --sort-by=.metadata.creationTimestamp</code></td><td>No; and events are kept only for a limited time</td></tr>
<tr><td><strong>Logs</strong></td><td>What does the component itself <em>say</em>?</td><td><code>kubectl logs</code> (via the apiserver); <code>journalctl -u kubelet</code>, <code>crictl logs</code>, <code>/var/log/pods</code> (on the node)</td><td><strong>Yes</strong> — if you can SSH into the node</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Place 1 — the laptop</span><span class="lz-v"><code>kubectl</code> + kubeconfig: everything goes through the apiserver, so use it only while the apiserver answers</span></div>
  <div class="lz-layer"><span class="lz-k">Place 2 — a shell on the node</span><span class="lz-v"><code>systemctl</code>, <code>journalctl -u kubelet</code>, <code>crictl ps -a</code>, <code>crictl logs</code>: talk directly to kubelet and the runtime</span></div>
  <div class="lz-layer"><span class="lz-k">Files on disk</span><span class="lz-v"><code>/etc/kubernetes/manifests</code> (static pod manifests), <code>/etc/kubernetes/pki</code> (certificates), <code>/var/log/pods</code>: the last source of truth when everything else is silent</span></div>
</div>
<p><strong>Events have a short memory.</strong> An event is a record the apiserver keeps for a limited time; by default about one hour (the <code>--event-ttl</code> flag of kube-apiserver — check the reference page of the version you run). So an incident from early morning may already have "disappeared" from <code>get events</code> by the time you start; logs on the node remain. Reading cluster-level logs and events is done properly in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">lesson 10.5</a>; <code>journalctl</code> is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">lnx-10-3</a>, and kubelet is a systemd unit as <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">lnx-11-1</a> taught.</p>
<p><strong>The path of a request gives you "stopping points" to reason from.</strong> The surest way to name a layer when <code>kubectl apply</code> succeeds but "nothing runs" is to ask: at which step of the chain below did it stop?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">apiserver</span><span class="lz-d">authentication → authorisation → admission → write to etcd. "created" means it got this far</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">controller-manager</span><span class="lz-d">the Deployment controller creates a ReplicaSet; the ReplicaSet controller creates Pods</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">scheduler</span><span class="lz-d">picks a node for the Pod (sets <code>nodeName</code>)</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">kubelet + runtime</span><span class="lz-d">pull the image, create containers, report status back to the apiserver</span></div>
</div>
<table><thead><tr><th>You see</th><th>The chain stopped at</th><th>Suspect</th></tr></thead><tbody>
<tr><td><code>kubectl apply</code> errors at once</td><td>step 1</td><td>authentication, authorisation, an admission webhook, or etcd</td></tr>
<tr><td>A Deployment exists, <strong>no ReplicaSet</strong></td><td>step 2</td><td>controller-manager is not running or cannot win its leader election</td></tr>
<tr><td>A Pod exists but is <code>Pending</code> with <strong>no Scheduled event</strong></td><td>step 3</td><td>the scheduler is dead, or no node fits (look for a <code>FailedScheduling</code> event)</td></tr>
<tr><td>The Pod is bound to a node but stuck in <code>ContainerCreating</code></td><td>step 4</td><td>kubelet/runtime/CNI on that exact node</td></tr>
</tbody></table>
<p>The commands for place 1 and place 2 are two files, both <strong>read-only</strong>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The first five minutes of any cluster incident — run from a machine with kubectl. READ-ONLY, changes nothing.
set -u
echo "== 1. which cluster is kubectl pointing at?"
kubectl config current-context
kubectl config view --minify | grep server:
echo "== 2. what does the apiserver say about itself? (prints only [-] = FAILED checks and the verdict; passing [+] lines are filtered out)"
# 2&gt;&amp;1 + awk: when the apiserver reports a failure, kubectl packs the whole list into ONE error line (newlines shown as the characters &#92;n) — awk splits it, grep drops the [+] lines
kubectl get --raw='/readyz?verbose' 2&gt;&amp;1 | awk '{gsub(/&#92;&#92;n/,"&#92;n"); print}' | grep -v '&#92;[+&#92;]'
echo "== 3. the nodes"
kubectl get nodes -o wide
echo "== 4. system pods that are not Running"
kubectl -n kube-system get pods -o wide --field-selector=status.phase!=Running
echo "== 5. the latest warnings in the whole cluster"
kubectl get events -A --field-selector type=Warning --sort-by=.metadata.creationTimestamp | tail -n 15</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# When kubectl no longer works: SSH into the node (control plane first) and run this. READ-ONLY.
echo "== clock (certificates are very sensitive to time)"; date; timedatectl | head -n 3
echo "== disks of the important directories"; df -h /var/lib/etcd /var/lib/kubelet /var/lib/containerd 2&gt;/dev/null
echo "== are kubelet and the runtime running?"; systemctl is-active kubelet containerd
echo "== the last 30 log lines of kubelet"; sudo journalctl -u kubelet --no-pager -n 30
echo "== containers (including exited ones)"; sudo crictl ps -a | head -n 20
echo "== static pod manifests"; ls -l /etc/kubernetes/manifests
echo "== certificate expiry (control plane only)"; sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> for <code>nam-phut-dau.sh</code>: step 1 prints the context name and a <code>server:</code> line pointing at the cluster you intend to work on; step 2 filters out the <code>[+]</code> lines (passed), so a healthy cluster leaves only the verdict <code>readyz check passed</code>; when a check fails you see the <code>[-]… failed</code> line (every <code>[-]</code> line, wherever it sits in the list) plus <code>readyz check failed</code>; step 3 lists <code>cp1</code>, <code>w1</code>, <code>w2</code> with their STATUS column; step 4 lists no pods on a healthy cluster (kubectl prints a <code>No resources found</code> style message) — but <strong>an empty step 4 does not prove health</strong>: a pod in <code>CrashLoopBackOff</code> or not yet Ready usually still has phase <code>Running</code>, so this filter hides it; always look at the READY and RESTARTS columns of <code>kubectl -n kube-system get pods</code> too; step 5 prints a few <code>Warning</code> events or nothing. For <code>tren-node.sh</code> on a healthy node: <code>systemctl is-active</code> prints <code>active</code> twice; <code>crictl ps -a</code> lists containers with a STATE column; the manifests directory holds four files on a control plane node. <strong>Done when:</strong> you can say "this cluster is healthy" with <em>evidence</em> (five parts of output), not with a feeling.</p></div>

<h3>6. Follow the dependency order, and always ask: "what just changed?"</h3>
<p>Most cluster incidents have a <em>change</em> behind them: an upgrade, an OS patch, a certificate, a config someone just edited, or simply <strong>time passing</strong>. Asking "what just changed?" is often faster than asking "what is broken?". Look at two named incidents listed on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, and one "classic" in which nobody changed anything.</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14 March 2023.</strong> Reddit upgraded a cluster from Kubernetes 1.23 to 1.24. In the new version the label <code>node-role.kubernetes.io/master</code> is gone from control plane nodes; a network configuration (Calico) was <em>selecting nodes by that label</em> and selected wrongly. The symptom was in the network; the cause was a label rename after an upgrade. Lesson for the method: <em>before</em> going down to the network layer, ask "what did we just upgrade?" and read the release notes (revisit <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>).</li>
<li><strong>Datadog, 8 March 2023.</strong> A systemd patch affected routes managed by Cilium. The cause sat <em>below</em> the cluster — in the node's operating system — yet the symptom appeared as a cluster network fault. Lesson: your tree has a "machine/OS" layer at the bottom, and "did we just patch the OS?" is a valid question.</li>
<li><strong>Certificates that expire after a year.</strong> Every "leaf" certificate kubeadm generates — serving certificates (apiserver, etcd…) and client certificates (admin.conf, apiserver-kubelet-client…) alike — lasts one year, while the CA defaults to ten (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">lesson 5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a>). A cluster runs quietly for a year and one morning <code>kubectl</code> says x509 — "nobody changed anything". What changed was the <em>date</em>. The tree does not know "what day is it" on its own — you must look at the clock.</li>
</ul>
<p>That last one you can measure on your own machine. Demo 05 reads the expiry of four certificates built by demo 01, with real <code>openssl</code>, and labels them "ok / expiring soon / expired" — the idea of the certificate-expiry alert an operations team should have (it is not <code>kubeadm certs check-expiration</code>; you run that command in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/05-han-chung-chi.mjs</code></pre>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
hôm nay (theo đồng hồ máy): 2026-12-10

tệp                       hết hạn (notAfter)          còn lại   kết luận
kubernetes-ca             Dec  7 16:10:04 2036 GMT    3649 ngày  ổn
apiserver-con-han         Dec 10 16:10:04 2027 GMT     364 ngày  ổn
apiserver-sap-het         Dec 30 16:10:04 2026 GMT      19 ngày  SẮP HẾT HẠN (&lt; 30 ngày)
apiserver-het-han         Jan  1 00:00:00 2024 GMT   -1075 ngày  ĐÃ HẾT HẠN

&#96;openssl verify&#96; cho chứng chỉ đã hết hạn:
CN=kube-apiserver
error 10 at 0 depth lookup: certificate has expired</div>
<p>The last two lines are the words of <code>openssl verify</code> on an expired certificate — the same truth as the x509 line of kubectl in demo 01, from a different tool. A "less than 30 days left" warning (30 is just the demo's optional threshold; pick one for your own team) costs far less than one morning of kubectl saying x509.</p>
<div class="callout ok"><p><strong>Which mechanisms can prevent these, and which cannot?</strong> A certificate-expiry alert prevents the third kind. Release notes plus a trial upgrade in a lab environment (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) can prevent the first kind. The second kind — an OS patch changing network behaviour — is harder to prevent: what helps is patching <em>one node at a time</em> and re-checking the pod network after each node, instead of patching the whole herd at once.</p></div>
<p><strong>The "bad actor" corner.</strong> Not every incident is innocent. If you see waves of 401/403 from unknown addresses, an unknown ServiceAccount that just created pods, or someone else's <code>kubectl</code> using an admin kubeconfig that was "accidentally" copied out, then <em>do not fix it until it runs again</em>. Keep the scene as it is, read the audit log (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), and tell the security channel. Restarting or deleting also deletes the evidence. The incident-response course (being written) will teach this in depth.</p>

<h3>7. Write the hypothesis before fixing — and change only ONE thing</h3>
<p>The last step of the method is the one few people do: <strong>write it down</strong> before you type any command that changes the cluster. The reason is not paperwork. First, a hypothesis on paper can be <em>refuted</em> ("if it is right, command X prints Y; if wrong, it prints Z") — a hypothesis in your head is right about everything. Second, when you change two or three things at once and the cluster comes back, you do not know which one saved it, so you cannot repeat it next time. Third, on a cluster many fixes are <strong>irreversible</strong>: deleting etcd data, renewing all certificates, restarting every node in one go.</p>
<p>A good log entry answers eight questions: when; the symptom <strong>verbatim</strong>; what changed recently; the hypothesis; <strong>which evidence would make it right and which would make it wrong</strong>; the <em>read-only</em> command to check; if you fix, where the backup is and how to roll back; how you know you are done. A sample file (a course example, not the log of a real cluster):</p>
<pre><code class="language-yaml"># Hypothesis log — GOOD SAMPLE (a course example, not the log of a real cluster).
cum: labflow-lab
nguoi-ghi: cuong
muc:
  - luc: "2026-12-10 21:05"
    trieu-chung: 'kubectl get nodes → "The connection to the server 192.168.64.11:6443 was refused - did you specify the right host or port?"'
    thay-doi-gan-day: "21:00 tôi vừa sửa cờ trong /etc/kubernetes/manifests/kube-apiserver.yaml"
    gia-thuyet:
      - noi-dung: "kube-apiserver không lên vì manifest vừa sửa có lỗi"
        bang-chung-neu-dung: "crictl ps -a thấy kube-apiserver ở trạng thái Exited, log nói rõ cờ lỗi"
        bang-chung-neu-sai: "crictl ps thấy kube-apiserver đang Running"
        lenh-chi-doc: "sudo crictl ps -a | grep kube-apiserver; sudo crictl logs &lt;id&gt; | tail -20"
        ket-qua: "Exited; log: lỗi cờ --etcd-servers (giả định của ví dụ)"
    sao-luu: "/root/sao-luu/kube-apiserver.yaml.20261210 (ngoài thư mục manifests)"
    thay-doi:
      - "sửa đúng một dòng --etcd-servers về giá trị cũ"
    hoan-tac: "chép lại tệp từ /root/sao-luu/ vào manifests"
    ket-qua-sau: "kubectl get --raw='/readyz?verbose' trả ok; kubectl get nodes đủ 3 node Ready"</code></pre>
<p>The linter in demo 04 reads that very file and a deliberately bad <code>nhat-ky-yeu.yaml</code> (symptom "cluster broken", hypothesis "probably etcd", a "read-only" command that contains <code>rm -rf</code>, three changes at once). The lint is a <strong>convention of this course</strong>, not a Kubernetes rule; it only reads text and runs no command.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/04-lint-nhat-ky.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ lint và các luật ("lệnh chỉ đọc trước", "mỗi lần một thay đổi") là quy ước của khoá này, KHÔNG phải quy định của Kubernetes
BỎ QUA: không chạy lệnh nào trong nhật ký, chỉ đọc chữ.

== nhat-ky-tot.yaml (cụm labflow-lab, 1 mục)
  ĐẠT: đủ triệu chứng nguyên văn, giả thuyết kiểm được, một thay đổi có sao lưu + hoàn tác + cách kiểm.

== nhat-ky-yeu.yaml (cụm labflow-lab, 1 mục)
  8 lỗi:
   - triệu chứng quá sơ sài — chép NGUYÊN VĂN thông báo lỗi (trieu-chung)
   - giả thuyết 1: thiếu bang-chung-neu-dung
   - giả thuyết 1: thiếu bang-chung-neu-sai
   - giả thuyết 1: lệnh "chỉ đọc" lại có lệnh GHI/PHÁ (rm -rf)
   - định đổi 3 thứ một lúc — mỗi lần chỉ đổi MỘT thứ
   - có thay đổi mà chưa ghi cách hoàn tác (hoan-tac)
   - đụng tới /etc/kubernetes hoặc etcd mà chưa ghi chỗ sao lưu (sao-luu)
   - chưa ghi cách kiểm sau khi sửa (ket-qua-sau)</div>
<p>One practical detail worth copying into your notebook: when you edit a file in <code>/etc/kubernetes/manifests</code>, keep the backup copy <strong>outside</strong> that directory (for example <code>/root/sao-luu/</code>). Kubelet scans the whole directory to create static pods, so a valid YAML copy left there could be read as one more pod.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "fix at random, fix again if it breaks".</strong> For a workload, a wrong fix is rolled out again. On the control plane, one <code>rm -rf /var/lib/etcd</code>, one <code>kubeadm certs renew all</code> done before you know where the fault is, or restarting all three nodes at once can turn "a small fault" into "a lost cluster". Rule: the first command you type is a <em>read</em>; the first <em>write</em> comes only when the hypothesis has at least one piece of supporting evidence and you have written how to go back. If you are about to touch etcd, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> gives you the snapshot command to run first.</p></div>

<h3>8. Step-by-step run (on your 3 virtual machines)</h3>
<p>You need the <code>cp1</code>, <code>w1</code>, <code>w2</code> cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and chapter 2. With kind the "nodes" are Docker containers — enter them with <code>docker exec -it &lt;node-name&gt; bash</code>; if your node names differ, substitute them in the commands below.</p>
<p><strong>Step 1 — take a "photo" while the cluster is healthy.</strong> Run the two files from section 5 and save the output to a file to compare later:</p>
<pre><code class="language-bash">bash chay/cka-10-1-phuong-phap/nam-phut-dau.sh | tee khoe-truoc.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> five parts as described in section 5; every node STATUS is <code>Ready</code>; no system pod outside the Running state. <strong>Done when:</strong> the file <code>khoe-truoc.txt</code> has all five <code>==</code> headings and you can read each part.</p></div>
<p><strong>Step 2 — cause a small incident and look at it with the method.</strong> On <code>w2</code> stop kubelet; on the machine with <code>kubectl</code> watch the nodes:</p>
<pre><code class="language-bash"># on w2
sudo systemctl stop kubelet
# on the machine with kubectl: watch (Ctrl+C to quit)
kubectl get nodes -w
# see the reason, only the Conditions part
kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at first <code>w2</code> is still <code>Ready</code> (the cluster waits a while before concluding); after a short time STATUS changes to <code>NotReady</code>; in <code>Conditions</code>, the <code>Ready</code> line has Status <code>Unknown</code> and a message saying kubelet stopped reporting status. The containers on <code>w2</code> are not necessarily dead — kubelet is stopped but the runtime keeps running. <strong>Done when:</strong> you can write a log entry (the section 7 template) with the hypothesis "kubelet on w2 is not running", the read-only command <code>systemctl is-active kubelet</code> on w2, and the "evidence that would make it wrong": <code>active</code>.</p></div>
<p><strong>Step 3 — test the hypothesis, only then fix, and re-check:</strong></p>
<pre><code class="language-bash"># on w2: read-only commands first
systemctl is-active kubelet
sudo journalctl -u kubelet --no-pager -n 20
# only if the evidence supports it, fix ONE thing
sudo systemctl start kubelet
# on the machine with kubectl
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>is-active</code> prints <code>inactive</code>; the kubelet log ends with a line announcing the stop; after <code>start</code>, <code>w2</code> returns to <code>Ready</code> after a while. <strong>Done when:</strong> the output of <code>kubectl get nodes</code> again shows three <code>Ready</code> nodes and your log entry has a "result after" field. Many other causes of NotReady (runtime, kubelet certificate, disk) are in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">lesson 10.2</a>.</p></div>

<h3>9. An exam-style task (practice — not a real exam question)</h3>
<p>The current CKA exam has a separate <strong>Troubleshooting (30%)</strong> group (cluster and nodes, cluster components, monitoring resources, container output streams, services and networking) — per the Linux Foundation exam page read on 8 December 2026; it is a 2-hour command-line exam. Below is a practice task written in that spirit.</p>
<div class="callout ok"><p><strong>Task (suggested 8 minutes).</strong> <code>kubectl get nodes</code> shows <code>w2</code> as <code>NotReady</code>. (a) Use read-only commands to find the cause. (b) Bring <code>w2</code> back to <code>Ready</code> with just <em>one</em> change. (c) Write three log lines: symptom, hypothesis, result.</p></div>
<p><strong>Solution, command by command</strong> (do it after trying yourself; to create the task, do Step 2 of section 8 first):</p>
<pre><code class="language-bash">kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'   # (a) Ready=Unknown: kubelet stopped reporting
ssh w2                                                                # move to place 2 (or multipass shell w2)
systemctl is-active kubelet containerd                                # kubelet inactive? runtime active?
sudo journalctl -u kubelet --no-pager -n 30                           # what does kubelet say
sudo systemctl enable --now kubelet                                   # (b) ONE change
exit
kubectl get nodes                                                     # w2 is Ready again after a while</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>containerd</code> reports <code>active</code> while <code>kubelet</code> reports <code>inactive</code> (if both are <code>inactive</code>, fix the runtime first — kubelet depends on it); after <code>enable --now</code>, <code>w2</code> goes back to <code>Ready</code>. <strong>Done when:</strong> you finish in about 8 minutes <em>and</em> ran a write command only once.</p></div>

<h3>10. For cuongthai.com: how this is done today, and when you would need it</h3>
<p>cuongthai.com runs on <strong>one VPS</strong> with Docker Compose — no cluster, no control plane. Its debugging tree is much shorter, but it is the <em>same method</em>:</p>
<table><thead><tr><th>Cluster</th><th>cuongthai.com (one VPS + Compose)</th></tr></thead><tbody>
<tr><td><code>kubectl</code> does not answer</td><td>SSH into the VPS fails, or Cloudflare/nginx cannot reach the machine</td></tr>
<tr><td>node NotReady</td><td>the Docker service or the machine is dead, the disk is full</td></tr>
<tr><td>a system pod is broken</td><td><code>docker compose ps</code> shows a container <code>Restarting</code> or <code>Exited</code></td></tr>
<tr><td>events / logs</td><td><code>docker compose logs</code>, <code>journalctl</code>, the nginx log</td></tr>
<tr><td>readiness after deploy</td><td>a smoke test calls the core GET routes; a 404 means the deploy is treated as broken</td></tr>
</tbody></table>
<p>And two real incidents of cuongthai.com illustrate exactly the words "layer" and "change": on <strong>18 August 2026</strong> the backend image was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine) — build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. Users saw nginx's 502 (the proxy layer), but the cause was an application container dying a layer below — the same "read the signature, do not blame the upper layer" of <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">dbg-6-1</a>. On a cluster the equivalent is an Ingress returning 502/503 while the fault is in the Pod behind it: node 6 of the tree gives you "the fault is no longer in the cluster". On the same day a deploy died midway with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB, and earlier a build cache had once ballooned to 7.6 GB on the very disk that holds PostgreSQL. On a self-managed cluster the <strong>etcd disk</strong> carries the same risk (full disk, slow disk); that is why <code>df -h</code> is in <code>tren-node.sh</code>.</p>
<p><strong>When is the whole tree worth it?</strong> When the system has <em>many nodes and many components depending on each other</em>: one symptom can come from six layers, and the person fixing it is not always the person who built it. With one VPS and one Compose file, three questions — "is the machine alive? which container is dying? does <code>df -h</code> show free space?" — are usually enough, and moving to a cluster just to get this tree is not worth it. But the core habits (verbatim error, read-only commands first, change one thing, write it down) apply to both.</p>

<h3>11. How companies do it</h3>
<p>On customer projects that self-host Kubernetes (banks, telecoms — said qualitatively), this way of working becomes a <strong>process</strong>, not a personal habit:</p>
<ul>
<li><strong>Symptom-based runbooks</strong>: each symptom ("kubectl x509", "node NotReady", "pod Pending for long") has a page: the first three read-only commands, the criteria to escalate, and who to call. The tree in section 4 is the skeleton of those pages (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> already taught how to write a runbook from a drill).</li>
<li><strong>An incident log</strong> sits in the ticket/incident channel — one line per hypothesis with a timestamp — so the next on-call can read it and continue.</li>
<li><strong>Change requests</strong> before touching the control plane (editing the apiserver manifest, renewing certificates, upgrading), usually with a second person reading the command before it runs; cluster-admin rights belong to a few people, with a break-glass entrance that is recorded each time it is used.</li>
<li><strong>Proactive alerts</strong>: certificate expiry, etcd size, node status, the state of <code>/readyz</code> — so that "kubectl says x509" is never the first way you find out.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider runs the control plane, so many steps of the <em>control plane</em> branch are no longer yours — but <strong>upgrades, network add-ons, nodes, quotas and scheduling are still the team's job</strong>, and the "kubectl does not answer" branch usually reduces to VPN, IAM permissions or the public/private endpoint.</li>
</ul>
<p><strong>What will a DevOps intern meet in the first week on a project?</strong> Almost certainly you get read-only access. The most valuable thing you can do: run <code>nam-phut-dau.sh</code>-style commands when an alert fires, paste the output <em>verbatim</em> into the ticket, write the hypothesis, and ask your mentor with "I tried X, saw Y, suspect Z" instead of "the cluster is broken".</p>

<h3>12. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "<code>kubectl get pods</code> says <code>connection refused</code>. What do you think and what do you do first?"</strong> Model answer: refused means the target machine was reached but nobody listens on that port; I read the address inside the error (if it says <code>localhost:8080</code> there is no kubeconfig), then go to the control plane and look at the kube-apiserver container with <code>crictl ps -a</code>. Follow-up: <em>"How is that different from <code>i/o timeout</code>?"</em> — a timeout means packets are lost or nobody answers: network, firewall or a hung apiserver. Common mistake: immediately running <code>systemctl restart kubelet</code> or "rebuilding the cluster".</p>
<p><strong>1–2 years — "In what order do you troubleshoot a cluster, and why?"</strong> Model answer: what does kubectl say → are nodes Ready → are the kube-system pods healthy → pod network → Service → DNS → only then the workload; the order follows dependencies, one read-only command per step. Follow-up: <em>"Why check the node before the application pod?"</em> — a pod is only a shadow of its node; if the node is broken the pod status says nothing yet about the application. Common mistake: jumping straight into the pod log.</p>
<p><strong>2–3 years — "<code>kubectl apply</code> of a Deployment says created but there are no Pods. Where does your mind go?"</strong> Model answer: "created" only means the apiserver wrote it into etcd; I run <code>kubectl get deploy,rs,pods</code>: no ReplicaSet → controller-manager; a Pod <code>Pending</code> with no Scheduled event → scheduler; a node assigned but stuck in ContainerCreating → kubelet/runtime/CNI on that node. Follow-up: <em>"Why does apply still succeed when controller-manager is dead?"</em> — the apiserver only stores the <em>desired</em> state; making it real is the controllers' job. Common mistake: treating "created" as "running".</p>
<p><strong>3+ years — "It is 03:00, production cluster looks wrong, you have admin rights. What do you do before typing a fix?"</strong> Model answer: establish the scope and open the incident channel; copy the symptom and the time; ask "what just changed" (deploy, upgrade, certificate, OS patch); collect read-only evidence; if about to touch the control plane, back up what you are about to change (manifest, etcd snapshot) and ask a second person to review; change one thing, then re-check. Follow-up: <em>"When do you take an etcd snapshot first?"</em> — when the next step could write to or destroy etcd data. Common mistake: fixing alone and in a hurry at 3 a.m.; deleting/restarting when there are signs of intrusion. The incident-response course will teach incident coordination in depth.</p>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Next lessons: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a> (the node branch), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Broken control plane</a> (the refused/apiserver branch), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Broken networking</a> (the last three nodes of the tree), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Cluster logs and metrics</a>; then the chapter lab in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">10.6</a>, where you write a debugging notebook from five cluster-breaking sessions (Project milestone 10).</li>
<li>The root of each leaf of the tree: certificates <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>, users <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>, RBAC <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, etcd <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>, DNS <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>, Services and endpoints <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>.</li>
<li>The end-of-course drill day: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>. Proactive observation (alerts before users complain): the <a href="/courses/observability-monitoring">observability-monitoring</a> course. Incident coordination and on-call: the <a href="/courses/incident-response">incident-response</a> course (being written).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-10-1-phuong-phap/01-kubectl-that.mjs</code>, then <code>02-phan-loai-thong-bao.mjs</code>; guess the layer of each message before looking at the <code>=&gt; tầng</code> line.</li>
<li>Open <code>kich-ban.yaml</code> and add two new scenarios: <code>kubectl: 401</code> and <code>kubectl: timeout</code>; rerun <code>03-cay-quyet-dinh.mjs</code> and see which layer the tree returns.</li>
<li>Open <code>nhat-ky-yeu.yaml</code> and fix it until the linter reports ĐẠT (pass): verbatim symptom, a hypothesis with both kinds of evidence, a command that is really read-only, exactly one change with a backup, a rollback and a way to verify.</li>
<li>On the 3 virtual machines: run <code>nam-phut-dau.sh</code> while the cluster is healthy and save the output; do Steps 2–3 of section 8 and write a log entry for the incident "w2 NotReady".</li>
</ol><p><strong>Done when:</strong> (1) <code>03-cay-quyet-dinh.mjs</code> prints <code>=&gt; tầng: xác thực</code> for the 401 scenario and <code>=&gt; tầng: đường mạng tới apiserver, hoặc apiserver treo</code> for the timeout scenario; (2) <code>04-lint-nhat-ky.mjs</code> prints <code>ĐẠT</code> for both files; (3) your <code>khoe-truoc.txt</code> has all five parts.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Symptom</span><span class="v">What you can observe (an error line, a status) — unlike the cause, which must be inferred.</span></div>
<div class="kv"><span class="k">Hypothesis</span><span class="v">An explanation that specific evidence could refute, written down before fixing.</span></div>
<div class="kv"><span class="k">Read-only command</span><span class="v">A command that only looks (get, describe, logs, journalctl, crictl ps) and does not change cluster state.</span></div>
<div class="kv"><span class="k">kubeconfig</span><span class="v">The file that tells kubectl which cluster to talk to, with which certificate or token.</span></div>
<div class="kv"><span class="k">/readyz</span><span class="v">The apiserver's HTTP readiness endpoint that reports each sub-check; add <code>?verbose</code> to see the list.</span></div>
<div class="kv"><span class="k">Event</span><span class="v">A short-lived record of what the cluster just did to an object; not an application log.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">The way to return the system to its state before the change; it must be written down before the change.</span></div>
<div class="kv"><span class="k">Break-glass</span><span class="v">Admin access used during an incident and recorded every time, like the break-the-glass fire alarm box.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The first question is "workload or cluster?", and the cheapest way to answer is to read kubectl's message <em>verbatim</em>: refused, timeout, x509, 401, 403 and a <code>[-]etcd failed</code> line in <code>/readyz</code> are six different signatures.</li>
<li>The decision tree follows dependencies: kubectl → node → system pods → pod network → Service → DNS → workload; when evidence is missing it stops instead of guessing.</li>
<li>There are three sources of evidence (status, events, logs); when the apiserver is dead only the node-side sources remain (journalctl, crictl, files on disk), so you always have two places to sit.</li>
<li>Ask "what just changed?" — an upgrade (Reddit 2023), an OS patch (Datadog 2023), or simply time passing (an expired certificate).</li>
<li>Write the hypothesis with the evidence that would make it wrong, then change only ONE thing, with a backup outside the manifests directory and a rollback.</li>
<li>With one VPS + Compose the tree shrinks to three questions; it is worth using in full when the cluster has many nodes and components, and the habit "read first, change one thing, write it down" applies to both.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">The official page: looking at nodes, reading component logs, and the list of control plane failure modes — compare with this lesson's tree.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">The crictl commands on a node when kubectl is unusable: ps, logs, inspect.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Checking and renewing certificates — the cause of the x509 line in section 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing</span><span class="lc-sub">Audit logs for incidents that show unusual signs (the "bad actor" corner).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (includes the 2023 Reddit Pi-Day and Datadog stories).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: the Troubleshooting group has the largest weight.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Phương pháp gỡ lỗi cụm</span>
<h2>Cụm hỏng thì đừng gõ lệnh sửa trước — hỏi "kubectl nói gì?", đi theo cây từ triệu chứng xuống đúng một tầng, và ghi giả thuyết ra giấy trước khi đụng vào bất cứ thứ gì</h2>
<p class="lead">Chín chương trước dạy bạn dựng, nâng cấp, sao lưu và bảo vệ cụm. Chương này dạy phần ngược lại: <strong>khi nó hỏng</strong>. Bài 10.1 chưa sửa lỗi cụ thể nào — nó cho bạn <strong>một phương pháp</strong> để năm phút đầu của mọi sự cố đều giống nhau: đọc nguyên văn lỗi, chọn tầng bằng một cây quyết định nhỏ, lấy bằng chứng bằng lệnh chỉ đọc, ghi giả thuyết, rồi mới đổi <em>một</em> thứ. Học xong bạn có: bản đồ "thông báo → tầng", cây quyết định chạy được, mẫu nhật ký giả thuyết có bộ lint, hai tệp lệnh "năm phút đầu" và một tác vụ luyện kiểu CKA. Các bài 10.2 → 10.5 sẽ đi sâu từng tầng; bài này là cái khung để chúng bám vào.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-1-phuong-phap/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-1-phuong-phap/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này khác ở đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Gỡ lỗi có phương pháp — 6.1: Tầng nào sai (DNS, TLS, proxy, ứng dụng)</a>: một request đi qua nhiều tầng, mỗi tầng hỏng theo một "chữ ký" riêng, và chỉ cần đọc đúng một dòng lỗi là gọi được tên tầng. Vòng lặp "tái hiện → khoanh vùng → giả thuyết → kiểm → sửa" là cách gọi tắt của bài này; bài <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">dbg-1-4 Giả thuyết, đọc kỹ thông báo lỗi</a> cùng chương trình đáng xem nếu bạn muốn học riêng phần giả thuyết. Đọc <code>kubectl logs</code>, <code>describe</code>, event của một Deployment đã có ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">log-13-2 Kubernetes cơ bản cho việc đọc log</a>.</p></div>
<p>Phần gỡ lỗi <em>workload</em> (Pod <code>Pending</code>, <code>CrashLoopBackOff</code>, <code>ImagePullBackOff</code>) sẽ học kỹ ở khoá kubernetes, bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1 — Gỡ lỗi Pending, CrashLoopBackOff, ImagePullBackOff</a> (hiện đang soạn). Bài này <strong>không dạy lại</strong> những thứ đó. Nó chỉ trả lời câu hỏi nằm <em>trước</em> chúng: <strong>lỗi này thuộc về workload, hay thuộc về chính cái cụm?</strong> Và nếu thuộc về cụm thì tầng nào: máy của bạn, đường mạng, apiserver, etcd, node, hay mạng pod?</p>
<p><strong>Liên tưởng:</strong> bạn là kỹ thuật viên của một toà nhà. Cư dân gọi: "nhà tôi mất điện". Việc đầu tiên không phải là cầm kìm chạy xuống tầng hầm — mà là hỏi: "chỉ nhà anh, hay cả tầng, hay cả toà?" Nếu chỉ một căn thì xem cầu dao nhà đó (workload). Nếu cả toà thì phải đi lên phòng điều hành (control plane), xem tổng đài (apiserver), sổ cái (etcd), các quản lý tầng (kubelet). Đi nhầm hướng thì mất nửa giờ mà không thu được gì.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chép nguyên văn</span><span class="lz-d">triệu chứng và thời điểm, không tóm tắt — mục 3</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chọn tầng</span><span class="lz-d">đi theo cây quyết định, mỗi bước một câu hỏi có/không — mục 4</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lấy bằng chứng</span><span class="lz-d">trạng thái, sự kiện, log bằng lệnh chỉ đọc — mục 5</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hỏi "cái gì vừa đổi?"</span><span class="lz-d">kể cả đổi vì thời gian trôi — mục 6</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Ghi giả thuyết</span><span class="lz-d">kèm bằng chứng nào làm nó sai — mục 7</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">Đổi MỘT thứ</span><span class="lz-d">có sao lưu và cách hoàn tác, rồi kiểm lại — mục 7</span></div>
</div>

<h3>2. Hai loại "hỏng": workload và cụm — khác nhau ở công cụ bạn còn dùng được</h3>
<p>Khi một ứng dụng chạy trên cụm bị lỗi, gần như luôn có một đối tượng Kubernetes để bạn <em>hỏi</em>: Pod, ReplicaSet, Event. Bạn hỏi bằng <code>kubectl</code>, và apiserver đưa câu trả lời. Khi <strong>chính cụm</strong> hỏng thì có thể người trả lời cũng hỏng: apiserver chết thì <code>kubectl</code> là cái điện thoại không có tổng đài. Đó là điểm khác lớn nhất, và nó quyết định bạn cần bao nhiêu "tay chân":</p>
<table><thead><tr><th>Câu hỏi</th><th>Hỏng ở workload</th><th>Hỏng ở cụm</th></tr></thead><tbody>
<tr><td>Công cụ chính</td><td><code>kubectl get/describe/logs</code> từ laptop</td><td><code>kubectl</code> nếu apiserver còn sống; nếu không thì <strong>SSH vào node</strong> rồi <code>crictl</code>, <code>journalctl</code>, đọc tệp trong <code>/etc/kubernetes</code></td></tr>
<tr><td>Ai có bằng chứng?</td><td>apiserver (Event, trạng thái Pod)</td><td>kubelet, container runtime, tệp trên đĩa node — những thứ <em>không phụ thuộc</em> apiserver</td></tr>
<tr><td>Rủi ro khi sửa sai</td><td>thường chỉ một ứng dụng, có thể rollout lại</td><td>có thể mất cả cụm (xoá nhầm dữ liệu etcd, chứng chỉ, manifest)</td></tr>
<tr><td>Ai thường phải xử lý?</td><td>nhóm phát triển ứng dụng</td><td>quản trị viên cụm / đội nền tảng</td></tr>
</tbody></table>
<p>Bạn học bài này sau khi đã dựng cụm ba máy <code>cp1</code>, <code>w1</code>, <code>w2</code> ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và hiểu đường đi trong control plane ở chương 1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">etcd</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">scheduler và controller-manager</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">kubelet và CRI</a>). Mọi thứ trong cây dưới đây đều quy về những thành phần đó.</p>
<p>Một điểm hay bị quên: <strong>bạn luôn ngồi ở hai vị trí</strong>. Vị trí 1 là laptop có <code>kubectl</code> và một tệp kubeconfig. Vị trí 2 là bên trong một node, nơi bạn có shell. Khi vị trí 1 mất tác dụng, đừng loay hoay với <code>kubectl</code> — đổi sang vị trí 2.</p>

<h3>3. Câu hỏi đầu tiên: kubectl nói gì? — cùng một lệnh, mỗi tầng hỏng một kiểu</h3>
<p>Thông báo lỗi của <code>kubectl</code> là tấm bản đồ rẻ nhất bạn có. Cùng một kiểu lệnh hỏi apiserver — <code>kubectl get --raw /readyz</code> ("bạn sẵn sàng chưa?"), hay <code>kubectl get nodes</code> — mà thay đổi điểm hỏng thì chữ in ra khác hẳn. Để bạn <strong>nhìn thấy</strong> điều đó thật, demo 01 dựng bằng Node một "apiserver giả" ở <code>127.0.0.1</code> (cổng 21001–21003; nó chỉ trả JSON <code>Status</code> hoặc văn bản kiểu <code>/readyz</code> theo token) và gọi vào nó bằng <strong><code>kubectl v1.34.1</code> thật</strong>, với chứng chỉ do <code>openssl</code> dựng. Chữ in ra là của kubectl thật; còn "cụm" thì <strong>giả</strong> — không có etcd, không có kubelet. Máy soạn: macOS arm64, Node 26.8.1; máy bạn sẽ in thời điểm khác.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/01-kubectl-that.mjs</code></pre>
<p>Bốn tình huống đầu — chưa tới được apiserver, hoặc tới được mà không tin nhau:</p>
<div class="out">MÔ TẢ: kubectl là THẬT (client v1.34.1). Máy chủ ở 127.0.0.1:21001-21003 là GIẢ, viết bằng Node — nó chỉ trả Status JSON theo token.
Không có cụm Kubernetes, không có etcd trong demo này.

--- 1. không có kubeconfig 
$ kubectl get nodes
The connection to the server localhost:8080 was refused - did you specify the right host or port?
[exit 1]

--- 2. không ai nghe ở cổng đó 
$ kubectl get --raw /readyz
The connection to the server 127.0.0.1:21009 was refused - did you specify the right host or port?
[exit 1]

--- 3. chứng chỉ máy chủ đã hết hạn 
$ kubectl get --raw /readyz
Unable to connect to the server: tls: failed to verify certificate: x509: certificate has expired or is not yet valid: current time 2026-12-10T23:10:04+07:00 is after 2024-01-01T00:00:00Z
[exit 1]

--- 4. CA trong kubeconfig không phải CA đã ký 
$ kubectl get --raw /readyz
Unable to connect to the server: tls: failed to verify certificate: x509: certificate signed by unknown authority
[exit 1]</div>
<p>Năm tình huống sau — đã nói chuyện được với apiserver (hoặc gần như vậy). Lưu ý tình huống 6 dùng <code>kubectl get nodes</code> và tình huống 7 dùng <code>/readyz?verbose</code>, vì đó mới là nơi lỗi này xảy ra ở cụm thật (xem bên dưới):</p>
<div class="out">--- 5. token không được chấp nhận 
$ kubectl get --raw /readyz
error: You must be logged in to the server (Unauthorized)
[exit 1]

--- 6. xác thực được nhưng không có quyền 
$ kubectl get nodes
Error from server (Forbidden): nodes is forbidden: User "an" cannot list resource "nodes" in API group "" at the cluster scope
[exit 1]

--- 7. apiserver báo etcd hỏng trong /readyz 
$ kubectl get --raw /readyz?verbose
Error from server (InternalError): an error on the server ("[+]ping ok&#92;n[+]log ok&#92;n[-]etcd failed: reason withheld&#92;n[+]poststarthook/start-apiserver-admission-initializer ok&#92;n[+]shutdown ok&#92;nreadyz check failed") has prevented the request from succeeding
[exit 1]

--- 8. kết nối được nhưng không ai trả lời 
$ kubectl get --raw /readyz --request-timeout=3s
Unable to connect to the server: net/http: request canceled while waiting for connection (Client.Timeout exceeded while awaiting headers)
[exit 1]

--- 9. mọi tầng đều ổn 
$ kubectl get --raw /readyz
ok
[exit 0]</div>
<p>Đọc kỹ bốn điểm dễ nhầm:</p>
<ul>
<li><strong>"was refused" (tình huống 2) khác "Client.Timeout exceeded" (tình huống 8).</strong> Refused đến <em>ngay</em> và nghĩa là máy đích đã trả lời "không ai nghe cổng này" — tiến trình apiserver chết hoặc bạn gọi nhầm cổng. Timeout thì <em>chậm</em>: gói tin đi mà không ai đáp — tường lửa, đường mạng, hoặc apiserver nhận kết nối mà không trả lời. Y như bài <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">dbg-6-1</a> đã dạy với curl.</li>
<li><strong>"x509 … expired" (3) khác "signed by unknown authority" (4).</strong> Cả hai đều là chứng chỉ, nhưng một cái nói "hết hạn (hoặc đồng hồ của bạn lệch)", cái kia nói "tôi không biết CA này" — thường do kubeconfig của <em>cụm khác</em>, hay cụm đã được dựng lại. Dòng (3) còn in luôn hai mốc thời gian, nên bạn thấy ngay "bây giờ" so với "ngày hết hạn".</li>
<li><strong>401 (5) khác 403 (6).</strong> 401 "You must be logged in" = apiserver không nhận ra bạn (xác thực). 403 "Forbidden" = nhận ra rồi nhưng bạn không có quyền (phân quyền). Sửa hai thứ này ở hai chỗ khác nhau (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>). Chú ý tình huống 6 là <code>get nodes</code>, không phải <code>/readyz</code>: apiserver thật cho <em>mọi</em> user đã xác thực đọc <code>/readyz</code>, <code>/healthz</code>, <code>/livez</code> (nhờ ClusterRole <code>system:public-info-viewer</code>), nên 403 trên các đường này gần như không gặp. 403 điển hình nằm ở <em>tài nguyên</em> (<code>nodes</code>, <code>pods</code>…), với câu "User … cannot list resource … in API group …" cho bạn biết thiếu quyền nào.</li>
<li><strong>Etcd hỏng hiện ra trong <code>/readyz?verbose</code> (7), không phải là một câu "etcdserver: …".</strong> Apiserver thật liệt kê từng kiểm tra con: dòng <code>[+]</code> đạt, dòng <code>[-]etcd failed: reason withheld</code> hỏng, rồi <code>readyz check failed</code>. Chữ <code>reason withheld</code> nghĩa là apiserver giấu lý do chi tiết với người gọi; lý do nằm trong log của apiserver. Vì HTTP 500 mang một khối văn bản nhiều dòng, kubectl in tất cả trong <em>một</em> dòng lỗi, mỗi xuống dòng hiện thành <code>&#92;n</code> — tìm <code>[-]</code> trong đó. (Bản demo chỉ có năm kiểm tra con; apiserver thật liệt kê vài chục.) Thông báo kiểu <code>etcdserver: request timed out</code> cũng có thật nhưng xuất hiện ở request ghi/đọc dữ liệu <em>khi</em> etcd chậm, không phải ở <code>/readyz</code>.</li>
</ul>
<p><strong>Khi thông báo quá ngắn: thêm <code>-v=6</code>.</strong> Thông báo của kubectl đã được rút gọn. Thêm <code>-v=6</code> (mức log 6 của client) thì kubectl in dòng <code>"Response" verb=… url=… status=…</code>: URL <em>chính xác</em> nó vừa gọi và <em>mã HTTP</em> nhận về — cách nhanh nhất để phân biệt 401, 403, 404 và 5xx, và để biết kubectl đang nói chuyện với địa chỉ nào. Tình huống 10 chạy lại đúng lỗi 403 của tình huống 6 (demo chỉ giữ dòng <code>"Response"</code> và dòng lỗi cuối; trên máy bạn còn thêm đường dẫn kubeconfig, thân JSON của lỗi…):</p>
<div class="out">--- 10. cùng lỗi 403 như (6), thêm -v=6 để thấy URL và mã HTTP (chỉ giữ dòng "Response" và dòng lỗi cuối; -v=6 còn in cả thân JSON và nhiều dòng khác)
$ kubectl get nodes -v=6
"Response" verb="GET" url="https://127.0.0.1:21002/api/v1/nodes?limit=500" status="403 Forbidden" milliseconds=2
Error from server (Forbidden): nodes is forbidden: User "an" cannot list resource "nodes" in API group "" at the cluster scope
[exit 1]</div>
<p>Bây giờ ta biến quy ước "chữ → tầng" thành mã để kiểm: demo 02 đọc đúng các thông báo THẬT vừa in (tệp <code>ket-qua-01.json</code>) và thêm bốn thông báo <strong>mẫu viết tay, chưa chạy thật</strong> (DNS, etcd hết hạn mức, webhook, và một câu lạ). Đây là <strong>mô phỏng</strong> — bộ luật là quy ước của khoá, không phải bảng chính thức của Kubernetes.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/02-phan-loai-thong-bao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ luật chữ→tầng do khoá này viết (quy ước của khoá, không phải bảng chính thức của Kubernetes)
NGUỒN thông báo: mục 1–9 = output THẬT của kubectl v1.34.1 ở demo 01; mục M1–M4 = mẫu viết tay, CHƯA chạy thật.
…
[thật] 1. không có kubeconfig
    "The connection to the server localhost:8080 was refused - did you spec…"
    =&gt; tầng: kubeconfig (kubectl không biết cụm nào)  |  kế: kiểm KUBECONFIG, ~/.kube/config
[thật] 2. không ai nghe ở cổng đó
    "The connection to the server 127.0.0.1:21009 was refused - did you spe…"
    =&gt; tầng: apiserver không nghe ở địa chỉ đó  |  kế: vào control plane: crictl ps -a
[thật] 3. chứng chỉ máy chủ đã hết hạn
    "Unable to connect to the server: tls: failed to verify certificate: x5…"
    =&gt; tầng: chứng chỉ hết hạn / đồng hồ lệch  |  kế: date + kubeadm certs check-expiration
…
[thật] 7. apiserver báo etcd hỏng trong /readyz
    "Error from server (InternalError): an error on the server ("[+]ping ok…"
    =&gt; tầng: etcd hỏng (readyz báo [-]etcd)  |  kế: kubectl get --raw="/readyz?verbose"; crictl ps -a | grep etcd; log etcd
…
[mẫu] M3. webhook admission không trả lời
    "Internal error occurred: failed calling webhook "kiem.labflow.example"…"
    =&gt; tầng: admission webhook (webhook chết hoặc từ chối)  |  kế: xem failurePolicy và pod của webhook
[mẫu] M4. một thông báo lạ
    "something odd happened"
    =&gt; KHÔNG RÕ tầng — đừng đoán; đọc nguyên văn, tìm nguồn của lỗi

tổng 13 thông báo, 1 cái không rõ tầng.</div>
<p>Chú ý dòng cuối: thông báo lạ (M4) <strong>không bị ép vào tầng nào</strong>. Một bộ phân loại tốt biết nói "tôi không biết" thay vì đoán. Con người cũng vậy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc lướt rồi gõ lệnh sửa.</strong> "Connection refused" khiến nhiều người chạy ngay <code>systemctl restart kubelet</code> hoặc dựng lại cụm. Nhưng refused có ít nhất ba nguyên nhân khác nhau: kubeconfig không có (cổng 8080 là mặc định của "chưa cấu hình"), apiserver thật sự chết, hay bạn trỏ nhầm cổng. Cách tránh: chép <em>nguyên văn</em> lỗi, đọc địa chỉ trong lỗi (tình huống 1 là <code>localhost:8080</code>, tình huống 2 là địa chỉ của cụm), rồi mới chọn bước tiếp.</p></div>

<h3>4. Cây quyết định: kubectl → node → control plane → mạng → workload</h3>
<p>Sau câu hỏi đầu, ta cần thứ tự để đi. Nguyên tắc của cây: <strong>kiểm thứ mà nhiều thứ khác dựa vào trước</strong>. Nếu apiserver không nói chuyện được thì xem Pod hay Service đều vô nghĩa; nếu node chưa Ready thì pod trên node đó chưa nói lên điều gì về ứng dụng; nếu mạng pod hỏng thì DNS hỏng là hệ quả chứ chưa phải nguyên nhân.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl nói gì?</div><div class="lz-nsub">Không có kubeconfig, refused, timeout, x509, 401, 403, lỗi etcd → mỗi chữ dẫn tới một tầng (mục 3). Nếu chạy được → sang 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Node nào không Ready?</div><div class="lz-nsub"><code>kubectl get nodes</code>. Có → kubelet, runtime, chứng chỉ kubelet, đĩa/bộ nhớ (bài 10.2). Không → sang 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pod hệ thống trong kube-system có khoẻ không?</div><div class="lz-nsub"><code>kubectl -n kube-system get pods</code>. Scheduler/controller-manager/etcd/apiserver lỗi → bài 10.3. CNI/kube-proxy/CoreDNS lỗi → bài 10.4. Khoẻ → sang 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pod gọi được IP pod khác không?</div><div class="lz-nsub">Không → mạng pod/CNI. Có → sang 5.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gọi được ClusterIP của Service không?</div><div class="lz-nsub">Không → Service, EndpointSlice, kube-proxy. Có → sang 6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Phân giải được tên Service không?</div><div class="lz-nsub">Không → CoreDNS, <code>/etc/resolv.conf</code> của pod. Có → lỗi không còn ở cụm: quay về gỡ lỗi workload.</div></div></div>
</div>
<p>Cây này nằm trong tệp <code>cay-go-loi.yaml</code> (7 nút câu hỏi, 17 lá kết luận), còn các tình huống nằm trong <code>kich-ban.yaml</code>. Demo 03 đọc <em>chính hai tệp đó</em> bằng js-yaml và đi từng nút. Mỗi nút có một <strong>lệnh chỉ đọc</strong> để trả lời câu hỏi. Quan trọng: nếu bạn chưa có bằng chứng cho một nút, cây <strong>dừng và bảo bạn đi lấy</strong> — nó không đoán.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/03-cay-quyet-dinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cây gỡ lỗi là phương pháp của khoá này; thứ tự dựa trên quan hệ phụ thuộc giữa thành phần (kubernetes.io/docs/concepts/architecture/ và kubernetes.io/docs/tasks/debug/debug-cluster/)
BỎ QUA: không có cụm, không chạy lệnh; chỉ đọc sự kiện đã quan sát trong kich-ban.yaml. Đây không phải output của kubectl.
…
== A. kubectl báo x509 hết hạn
  thấy: kubectl get pods → Unable to connect to the server: tls: failed to verify certificate: x509 … expired
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = x509-het-han
  =&gt; tầng: chứng chỉ (hết hạn hoặc đồng hồ lệch)
  =&gt; việc kế (chỉ đọc): date; sudo kubeadm certs check-expiration
  =&gt; xem bài: 5.2
…
== B. connection refused, container apiserver đã thoát
  thấy: kubectl → was refused; trên control plane crictl ps -a thấy kube-apiserver Exited
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = refused
  ? Trên node control plane, container kube-apiserver có đang chạy không?  →  apiserver_container = thoat
  =&gt; tầng: control plane: apiserver không lên
  =&gt; việc kế (chỉ đọc): sudo crictl logs &lt;id&gt;; kiểm tra /etc/kubernetes/manifests/kube-apiserver.yaml
  =&gt; xem bài: 10.3
…
== G. "kubectl bị refused" — nhưng CHƯA ai vào node xem
  thấy: mới chỉ có thông báo từ laptop; chưa SSH vào control plane
  ? kubectl nói gì khi gọi vào cụm?  →  kubectl = refused
  ? Trên node control plane, container kube-apiserver có đang chạy không?
    CHƯA BIẾT "apiserver_container" — chạy (chỉ đọc): sudo crictl ps -a | grep kube-apiserver
…
cây có 7 nút câu hỏi và 17 lá kết luận.</div>
<p>Tám kịch bản đầy đủ có trong <code>03-cay-quyet-dinh.txt</code>. Kịch bản G là cái đáng nhớ nhất: <em>"kubectl bị refused" — nhưng chưa ai vào node xem</em>. Cây trả "DỪNG" vì hai nhánh con (apiserver còn chạy mà bạn gọi nhầm cổng, hay apiserver đã thoát) cần hai cách sửa trái ngược.</p>
<p><strong>Đây là mô phỏng.</strong> Nó giữ <em>quy ước của khoá</em> (thứ tự theo quan hệ phụ thuộc giữa các thành phần — xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">kiến trúc cụm</a> và <a href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">Troubleshooting Clusters</a>), và <strong>bỏ qua</strong> cụm thật: không chạy lệnh nào, không biết nhiều nguyên nhân cùng lúc. Cây có thể sai khi hai lỗi chồng nhau — khi đó sau mỗi lần sửa bạn quay lại nút 1.</p>

<h3>5. Ba nguồn bằng chứng: trạng thái, sự kiện, log — và cái nào còn dùng được khi apiserver chết</h3>
<p>Khi cây đã chỉ tầng, bạn cần <em>bằng chứng</em> cho tầng đó. Có ba nguồn, mỗi nguồn trả lời một kiểu câu hỏi:</p>
<table><thead><tr><th>Nguồn</th><th>Trả lời câu hỏi</th><th>Lệnh điển hình</th><th>Sống được khi apiserver chết?</th></tr></thead><tbody>
<tr><td><strong>Trạng thái</strong> (status, conditions)</td><td>Bây giờ nó ra sao?</td><td><code>kubectl get nodes</code>, <code>describe node</code>, <code>get --raw='/readyz?verbose'</code></td><td>Không — đọc qua apiserver</td></tr>
<tr><td><strong>Sự kiện</strong> (event)</td><td>Gần đây cụm đã <em>làm</em> gì với nó?</td><td><code>kubectl get events -A --sort-by=.metadata.creationTimestamp</code></td><td>Không; và sự kiện chỉ lưu có thời hạn</td></tr>
<tr><td><strong>Log</strong></td><td>Chính thành phần đó <em>nói</em> gì?</td><td><code>kubectl logs</code> (qua apiserver); <code>journalctl -u kubelet</code>, <code>crictl logs</code>, <code>/var/log/pods</code> (trên node)</td><td><strong>Có</strong> — nếu bạn SSH được vào node</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vị trí 1 — laptop</span><span class="lz-v"><code>kubectl</code> + kubeconfig: mọi thứ đi qua apiserver, nên chỉ dùng khi apiserver còn trả lời</span></div>
  <div class="lz-layer"><span class="lz-k">Vị trí 2 — shell trên node</span><span class="lz-v"><code>systemctl</code>, <code>journalctl -u kubelet</code>, <code>crictl ps -a</code>, <code>crictl logs</code>: nói chuyện thẳng với kubelet và runtime</span></div>
  <div class="lz-layer"><span class="lz-k">Tệp trên đĩa</span><span class="lz-v"><code>/etc/kubernetes/manifests</code> (manifest static pod), <code>/etc/kubernetes/pki</code> (chứng chỉ), <code>/var/log/pods</code>: sự thật cuối cùng khi mọi thứ khác im lặng</span></div>
</div>
<p><strong>Sự kiện chỉ nhớ ngắn.</strong> Event là bản ghi do apiserver giữ có thời hạn; mặc định khoảng một giờ (cờ <code>--event-ttl</code> của kube-apiserver — kiểm trang tham chiếu của phiên bản bạn dùng). Vì vậy một sự cố từ sáng sớm có thể đã "biến mất" khỏi <code>get events</code> khi bạn vào làm; log trên node thì còn. Cách đọc log và event cấp cụm sẽ làm kỹ ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">bài 10.5</a>; đọc <code>journalctl</code> đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">lnx-10-3</a> và kubelet là một unit systemd như <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">lnx-11-1</a> đã dạy.</p>
<p><strong>Đường đi của một yêu cầu cho bạn "điểm dừng" để suy luận.</strong> Cách chắc nhất để định tầng khi <code>kubectl apply</code> thành công mà "không có gì chạy" là hỏi: nó dừng ở bước nào của chuỗi dưới đây?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">apiserver</span><span class="lz-d">xác thực → phân quyền → admission → ghi vào etcd. "created" nghĩa là tới đây là xong</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">controller-manager</span><span class="lz-d">Deployment controller tạo ReplicaSet; ReplicaSet controller tạo Pod</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">scheduler</span><span class="lz-d">chọn node cho Pod (gắn <code>nodeName</code>)</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">kubelet + runtime</span><span class="lz-d">kéo ảnh, tạo container, báo trạng thái về apiserver</span></div>
</div>
<table><thead><tr><th>Bạn thấy</th><th>Chuỗi dừng ở</th><th>Nghi ngờ</th></tr></thead><tbody>
<tr><td><code>kubectl apply</code> báo lỗi ngay</td><td>bước 1</td><td>xác thực, phân quyền, admission webhook, hoặc etcd</td></tr>
<tr><td>Deployment có, <strong>không có ReplicaSet</strong></td><td>bước 2</td><td>controller-manager không chạy hoặc không bầu được lãnh đạo</td></tr>
<tr><td>Có Pod nhưng <code>Pending</code> và <strong>không có sự kiện Scheduled</strong></td><td>bước 3</td><td>scheduler chết, hoặc không node nào hợp (xem sự kiện <code>FailedScheduling</code>)</td></tr>
<tr><td>Pod đã gắn node nhưng <code>ContainerCreating</code> mãi</td><td>bước 4</td><td>kubelet/runtime/CNI trên đúng node đó</td></tr>
</tbody></table>
<p>Lệnh cho vị trí 1 và vị trí 2 nằm ở hai tệp, đều <strong>chỉ đọc</strong>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Năm phút đầu của mọi sự cố cụm — chạy từ máy có kubectl. CHỈ ĐỌC, không sửa gì.
set -u
echo "== 1. kubectl đang trỏ vào cụm nào?"
kubectl config current-context
kubectl config view --minify | grep server:
echo "== 2. apiserver tự báo gì? (chỉ in dòng [-] = kiểm tra HỎNG và dòng kết luận; dòng [+] đạt đã lọc bỏ)"
# 2&gt;&amp;1 + awk: khi apiserver báo hỏng, kubectl nhét cả danh sách vào MỘT dòng lỗi (xuống dòng hiện thành ký tự &#92;n) — awk tách lại, grep bỏ dòng [+]
kubectl get --raw='/readyz?verbose' 2&gt;&amp;1 | awk '{gsub(/&#92;&#92;n/,"&#92;n"); print}' | grep -v '&#92;[+&#92;]'
echo "== 3. các node"
kubectl get nodes -o wide
echo "== 4. pod của hệ thống không ở trạng thái Running"
kubectl -n kube-system get pods -o wide --field-selector=status.phase!=Running
echo "== 5. cảnh báo gần nhất trong cả cụm"
kubectl get events -A --field-selector type=Warning --sort-by=.metadata.creationTimestamp | tail -n 15</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Khi kubectl không còn dùng được: SSH vào node (control plane trước) và chạy. CHỈ ĐỌC.
echo "== đồng hồ (chứng chỉ rất nhạy với giờ)"; date; timedatectl | head -n 3
echo "== đĩa ở các thư mục quan trọng"; df -h /var/lib/etcd /var/lib/kubelet /var/lib/containerd 2&gt;/dev/null
echo "== kubelet và runtime có đang chạy?"; systemctl is-active kubelet containerd
echo "== 30 dòng log gần nhất của kubelet"; sudo journalctl -u kubelet --no-pager -n 30
echo "== container (kể cả đã thoát)"; sudo crictl ps -a | head -n 20
echo "== manifest static pod"; ls -l /etc/kubernetes/manifests
echo "== hạn chứng chỉ (chỉ trên control plane)"; sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> với <code>nam-phut-dau.sh</code>: bước 1 in tên context và dòng <code>server:</code> trỏ đúng cụm bạn định sửa; bước 2 đã lọc bỏ các dòng <code>[+]</code> (đạt) nên trên cụm khoẻ chỉ còn dòng kết luận <code>readyz check passed</code>; khi có kiểm tra hỏng, bạn thấy dòng <code>[-]… failed</code> (mọi dòng <code>[-]</code>, dù nằm giữa danh sách) cùng <code>readyz check failed</code>; bước 3 liệt kê đủ <code>cp1</code>, <code>w1</code>, <code>w2</code> với cột STATUS; bước 4 trên cụm khoẻ không liệt kê pod nào (kubectl in thông báo kiểu <code>No resources found</code>) — nhưng <strong>bước 4 trống chưa chứng minh cụm khoẻ</strong>: pod đang <code>CrashLoopBackOff</code> hoặc chưa Ready thường vẫn có phase <code>Running</code> nên bộ lọc này giấu nó đi; luôn nhìn thêm cột READY và RESTARTS của <code>kubectl -n kube-system get pods</code>; bước 5 in vài sự kiện <code>Warning</code> hoặc rỗng. Với <code>tren-node.sh</code> trên một node khoẻ: <code>systemctl is-active</code> in <code>active</code> hai dòng; <code>crictl ps -a</code> liệt kê container, kèm cột STATE; thư mục manifests chỉ có bốn tệp trên control plane. <strong>Đạt khi:</strong> bạn trả lời được "cụm này đang khoẻ" bằng <em>bằng chứng</em> (năm phần output), không bằng cảm giác.</p></div>

<h3>6. Đi theo thứ tự phụ thuộc, và luôn hỏi: "cái gì vừa thay đổi?"</h3>
<p>Phần lớn sự cố cụm có một <em>sự thay đổi</em> ở phía sau: một lần nâng cấp, một bản vá hệ điều hành, một chứng chỉ, một cấu hình vừa sửa, hoặc đơn giản là <strong>thời gian trôi</strong>. Hỏi "cái gì vừa thay đổi?" thường nhanh hơn hỏi "cái gì hỏng?". Hãy xem hai sự cố có tên, ghi trên <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, và một sự cố "kinh điển" mà không ai cần đổi gì.</p>
<ul>
<li><strong>Reddit, "Pi-Day", 14/03/2023.</strong> Reddit nâng cụm từ Kubernetes 1.23 lên 1.24. Ở bản mới, nhãn <code>node-role.kubernetes.io/master</code> không còn trên node control plane; một cấu hình mạng (Calico) đang <em>chọn node theo nhãn đó</em> nên chọn nhầm. Triệu chứng nằm ở mạng; nguyên nhân là một đổi tên nhãn sau nâng cấp. Bài học cho phương pháp: <em>trước</em> khi xuống tầng mạng, hỏi "ta vừa nâng cấp gì?" và đọc ghi chú phát hành (xem lại <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>).</li>
<li><strong>Datadog, 08/03/2023.</strong> Một bản vá systemd ảnh hưởng tới các route do Cilium quản lý. Nguyên nhân nằm <em>dưới</em> cụm — ở hệ điều hành của node — nhưng triệu chứng hiện ra như lỗi mạng của cụm. Bài học: cây của bạn có tầng "máy/OS" ở đáy, và "ta vừa vá hệ điều hành chưa?" là câu hỏi hợp lệ.</li>
<li><strong>Chứng chỉ hết hạn sau một năm.</strong> Mọi chứng chỉ "lá" do kubeadm sinh ra — cả chứng chỉ máy chủ (apiserver, etcd…) lẫn chứng chỉ client (admin.conf, apiserver-kubelet-client…) — có hạn một năm, còn CA mặc định mười năm (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">bài 5.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a>). Một cụm chạy yên suốt một năm rồi một sáng <code>kubectl</code> báo x509 — "không ai đổi gì cả". Thứ đã đổi là <em>ngày tháng</em>. Cây không tự biết "hôm nay là ngày nào" — bạn phải nhìn đồng hồ.</li>
</ul>
<p>Thứ cuối này đo được ngay trên máy bạn. Demo 05 đọc hạn bốn chứng chỉ do demo 01 dựng, bằng <code>openssl</code> thật, và gắn nhãn "ổn / sắp hết hạn / đã hết hạn" — đúng ý tưởng của cảnh báo hạn chứng chỉ mà một đội vận hành nên có (không phải <code>kubeadm certs check-expiration</code>; lệnh đó bạn chạy ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/05-han-chung-chi.mjs</code></pre>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)
hôm nay (theo đồng hồ máy): 2026-12-10

tệp                       hết hạn (notAfter)          còn lại   kết luận
kubernetes-ca             Dec  7 16:10:04 2036 GMT    3649 ngày  ổn
apiserver-con-han         Dec 10 16:10:04 2027 GMT     364 ngày  ổn
apiserver-sap-het         Dec 30 16:10:04 2026 GMT      19 ngày  SẮP HẾT HẠN (&lt; 30 ngày)
apiserver-het-han         Jan  1 00:00:00 2024 GMT   -1075 ngày  ĐÃ HẾT HẠN

&#96;openssl verify&#96; cho chứng chỉ đã hết hạn:
CN=kube-apiserver
error 10 at 0 depth lookup: certificate has expired</div>
<p>Hai dòng cuối là chữ của <code>openssl verify</code> khi gặp chứng chỉ quá hạn — cùng một sự thật với dòng x509 của kubectl ở demo 01, nhưng từ công cụ khác. Một cảnh báo "còn dưới 30 ngày" (con số 30 là ngưỡng tuỳ chọn của demo, bạn tự chọn ngưỡng cho đội của mình) rẻ hơn rất nhiều so với một buổi sáng kubectl báo x509.</p>
<div class="callout ok"><p><strong>Cơ chế nào chặn được, cơ chế nào không?</strong> Cảnh báo hạn chứng chỉ chặn được kiểu sự cố thứ ba. Ghi chú phát hành + một lần nâng cấp thử ở môi trường lab (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) có thể chặn kiểu thứ nhất. Kiểu thứ hai — bản vá hệ điều hành đổi hành vi mạng — khó chặn hơn: thứ giúp được là vá <em>từng node một</em> và kiểm lại mạng pod sau mỗi node, thay vì vá cả đàn cùng lúc.</p></div>
<p><strong>Góc "kẻ xấu".</strong> Không phải sự cố nào cũng ngây thơ. Nếu bạn thấy hàng loạt 401/403 từ địa chỉ lạ, một ServiceAccount lạ vừa tạo pod, hay <code>kubectl</code> của người khác dùng một kubeconfig quản trị đã "lỡ" chép ra ngoài, thì <em>đừng sửa cho nó chạy lại</em>. Giữ nguyên hiện trường, xem audit log (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>), báo kênh bảo mật. Khởi động lại hoặc xoá là xoá luôn bằng chứng. Khoá incident-response (đang soạn) sẽ học kỹ phần này.</p>

<h3>7. Ghi giả thuyết trước khi sửa — và chỉ đổi MỘT thứ</h3>
<p>Bước cuối của phương pháp là bước ít người làm: <strong>viết ra</strong> trước khi gõ lệnh làm thay đổi cụm. Lý do không phải thủ tục. Một là, giả thuyết viết ra mới <em>kiểm bác bỏ được</em> ("nếu đúng thì lệnh X in Y; nếu sai thì in Z") — giả thuyết trong đầu thì cái gì cũng đúng. Hai là, khi bạn đổi hai ba thứ cùng lúc và cụm chạy lại, bạn không biết thứ nào đã cứu nó, nên lần sau không lặp lại được. Ba là, ở cụm, nhiều lệnh sửa <strong>không hoàn tác được</strong>: xoá dữ liệu etcd, gia hạn toàn bộ chứng chỉ, khởi động lại mọi node một lượt.</p>
<p>Một mục nhật ký tốt trả lời tám câu: lúc nào; triệu chứng <strong>nguyên văn</strong>; gần đây đã đổi gì; giả thuyết; <strong>bằng chứng nào làm nó đúng, bằng chứng nào làm nó sai</strong>; lệnh <em>chỉ đọc</em> để kiểm; nếu sửa thì sao lưu ở đâu và hoàn tác thế nào; làm sao biết đã xong. Tệp mẫu (ví dụ của khoá, không phải nhật ký của một cụm thật):</p>
<pre><code class="language-yaml"># Nhật ký giả thuyết — MẪU TỐT (ví dụ của khoá, không phải nhật ký của một cụm thật).
cum: labflow-lab
nguoi-ghi: cuong
muc:
  - luc: "2026-12-10 21:05"
    trieu-chung: 'kubectl get nodes → "The connection to the server 192.168.64.11:6443 was refused - did you specify the right host or port?"'
    thay-doi-gan-day: "21:00 tôi vừa sửa cờ trong /etc/kubernetes/manifests/kube-apiserver.yaml"
    gia-thuyet:
      - noi-dung: "kube-apiserver không lên vì manifest vừa sửa có lỗi"
        bang-chung-neu-dung: "crictl ps -a thấy kube-apiserver ở trạng thái Exited, log nói rõ cờ lỗi"
        bang-chung-neu-sai: "crictl ps thấy kube-apiserver đang Running"
        lenh-chi-doc: "sudo crictl ps -a | grep kube-apiserver; sudo crictl logs &lt;id&gt; | tail -20"
        ket-qua: "Exited; log: lỗi cờ --etcd-servers (giả định của ví dụ)"
    sao-luu: "/root/sao-luu/kube-apiserver.yaml.20261210 (ngoài thư mục manifests)"
    thay-doi:
      - "sửa đúng một dòng --etcd-servers về giá trị cũ"
    hoan-tac: "chép lại tệp từ /root/sao-luu/ vào manifests"
    ket-qua-sau: "kubectl get --raw='/readyz?verbose' trả ok; kubectl get nodes đủ 3 node Ready"</code></pre>
<p>Bộ lint ở demo 04 đọc chính tệp đó và một tệp <code>nhat-ky-yeu.yaml</code> cố ý tệ (triệu chứng "cụm hỏng", giả thuyết "chắc là etcd", lệnh "chỉ đọc" lại chứa <code>rm -rf</code>, ba thay đổi một lúc). Lint là <strong>quy ước của khoá</strong>, không phải quy định của Kubernetes; nó chỉ đọc chữ và không chạy lệnh nào.</p>
<pre><code class="language-bash">node chay/cka-10-1-phuong-phap/04-lint-nhat-ky.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ lint và các luật ("lệnh chỉ đọc trước", "mỗi lần một thay đổi") là quy ước của khoá này, KHÔNG phải quy định của Kubernetes
BỎ QUA: không chạy lệnh nào trong nhật ký, chỉ đọc chữ.

== nhat-ky-tot.yaml (cụm labflow-lab, 1 mục)
  ĐẠT: đủ triệu chứng nguyên văn, giả thuyết kiểm được, một thay đổi có sao lưu + hoàn tác + cách kiểm.

== nhat-ky-yeu.yaml (cụm labflow-lab, 1 mục)
  8 lỗi:
   - triệu chứng quá sơ sài — chép NGUYÊN VĂN thông báo lỗi (trieu-chung)
   - giả thuyết 1: thiếu bang-chung-neu-dung
   - giả thuyết 1: thiếu bang-chung-neu-sai
   - giả thuyết 1: lệnh "chỉ đọc" lại có lệnh GHI/PHÁ (rm -rf)
   - định đổi 3 thứ một lúc — mỗi lần chỉ đổi MỘT thứ
   - có thay đổi mà chưa ghi cách hoàn tác (hoan-tac)
   - đụng tới /etc/kubernetes hoặc etcd mà chưa ghi chỗ sao lưu (sao-luu)
   - chưa ghi cách kiểm sau khi sửa (ket-qua-sau)</div>
<p>Có một chi tiết thực tế rất đáng chép vào sổ tay: khi sửa một tệp trong <code>/etc/kubernetes/manifests</code>, hãy cất bản sao <strong>ngoài</strong> thư mục đó (ví dụ <code>/root/sao-luu/</code>). Kubelet quét cả thư mục để tạo static pod, nên một bản sao YAML hợp lệ để lại trong đó có thể bị hiểu là một pod nữa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "sửa đại, hỏng thì sửa tiếp".</strong> Ở workload, sửa sai thì rollout lại. Ở control plane, một lần <code>rm -rf /var/lib/etcd</code>, một lần <code>kubeadm certs renew all</code> làm khi chưa biết lỗi nằm đâu, hay khởi động lại cả ba node cùng lúc có thể biến "một lỗi nhỏ" thành "mất cụm". Quy tắc: lệnh đầu tiên bạn gõ là lệnh <em>đọc</em>; lệnh <em>ghi</em> đầu tiên chỉ sau khi giả thuyết có ít nhất một bằng chứng ủng hộ và bạn đã ghi cách quay lại. Nếu định đụng tới etcd, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> cho bạn lệnh chụp snapshot trước.</p></div>

<h3>8. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm <code>cp1</code>, <code>w1</code>, <code>w2</code> dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và chương 2. Nếu dùng kind, các "node" là container Docker — vào bằng <code>docker exec -it &lt;tên-node&gt; bash</code>; tên node khác thì thay vào các lệnh dưới.</p>
<p><strong>Bước 1 — lấy "ảnh chụp" lúc cụm còn khoẻ.</strong> Chạy hai tệp ở mục 5, lưu output ra tệp để sau này so sánh:</p>
<pre><code class="language-bash">bash chay/cka-10-1-phuong-phap/nam-phut-dau.sh | tee khoe-truoc.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> năm phần như mô tả ở mục 5; mọi node STATUS là <code>Ready</code>; không có pod hệ thống nào ngoài trạng thái Running. <strong>Đạt khi:</strong> tệp <code>khoe-truoc.txt</code> có đủ năm tiêu đề <code>==</code> và bạn đọc được từng phần.</p></div>
<p><strong>Bước 2 — gây ra một sự cố nhỏ và nhìn nó bằng phương pháp.</strong> Trên <code>w2</code> dừng kubelet; trên máy có <code>kubectl</code> theo dõi node:</p>
<pre><code class="language-bash"># trên w2
sudo systemctl stop kubelet
# trên máy có kubectl: theo dõi (Ctrl+C để thoát)
kubectl get nodes -w
# xem lý do, chỉ phần Conditions
kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> ban đầu <code>w2</code> vẫn <code>Ready</code> (cụm chờ một lúc rồi mới kết luận); sau một lúc ngắn STATUS chuyển sang <code>NotReady</code>; trong <code>Conditions</code>, dòng <code>Ready</code> có Status <code>Unknown</code> và thông điệp cho biết kubelet ngừng báo cáo trạng thái. Các container trên <code>w2</code> chưa chắc đã chết — kubelet dừng, runtime thì vẫn chạy. <strong>Đạt khi:</strong> bạn viết được một mục nhật ký (mẫu mục 7) với giả thuyết "kubelet trên w2 không chạy", lệnh chỉ đọc <code>systemctl is-active kubelet</code> trên w2 và "bằng chứng làm sai": <code>active</code>.</p></div>
<p><strong>Bước 3 — kiểm giả thuyết rồi mới sửa, và kiểm lại:</strong></p>
<pre><code class="language-bash"># trên w2: lệnh chỉ đọc trước
systemctl is-active kubelet
sudo journalctl -u kubelet --no-pager -n 20
# bằng chứng ủng hộ (inactive) thì mới sửa MỘT thứ
sudo systemctl start kubelet
# trên máy có kubectl
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>is-active</code> in <code>inactive</code>; log kubelet kết thúc bằng dòng báo dừng; sau <code>start</code>, <code>w2</code> quay lại <code>Ready</code> sau một lúc. <strong>Đạt khi:</strong> output <code>kubectl get nodes</code> lại có đủ ba node <code>Ready</code> và mục nhật ký của bạn có ô "kết quả sau". Chi tiết nhiều nguyên nhân khác khiến node NotReady (runtime, chứng chỉ kubelet, đĩa) ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">bài 10.2</a>.</p></div>

<h3>9. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Đề CKA hiện hành tách riêng nhóm <strong>Troubleshooting (30%)</strong> (cụm và node, thành phần cụm, theo dõi tài nguyên, log container, service và mạng) — theo trang kỳ thi của Linux Foundation đọc ngày 08/12/2026; thi 2 giờ trên dòng lệnh. Dưới đây là bài luyện tự soạn theo tinh thần đó.</p>
<div class="callout ok"><p><strong>Đề (gợi ý 8 phút).</strong> <code>kubectl get nodes</code> cho thấy <code>w2</code> ở trạng thái <code>NotReady</code>. (a) Dùng lệnh chỉ đọc để tìm nguyên nhân. (b) Đưa <code>w2</code> về <code>Ready</code> chỉ bằng <em>một</em> thay đổi. (c) Viết ba dòng nhật ký: triệu chứng, giả thuyết, kết quả.</p></div>
<p><strong>Lời giải từng lệnh</strong> (làm sau khi tự thử; để tạo đề, làm Bước 2 ở mục 8 trước):</p>
<pre><code class="language-bash">kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'   # (a) Ready=Unknown: kubelet ngừng báo cáo
ssh w2                                                                # sang vị trí 2 (hoặc multipass shell w2)
systemctl is-active kubelet containerd                                # kubelet inactive? runtime active?
sudo journalctl -u kubelet --no-pager -n 30                           # kubelet nói gì
sudo systemctl enable --now kubelet                                   # (b) MỘT thay đổi
exit
kubectl get nodes                                                     # w2 quay lại Ready sau một lúc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>containerd</code> báo <code>active</code> còn <code>kubelet</code> báo <code>inactive</code> (nếu cả hai <code>inactive</code>, sửa runtime trước — kubelet phụ thuộc nó); sau <code>enable --now</code>, <code>w2</code> về <code>Ready</code>. <strong>Đạt khi:</strong> bạn làm xong trong khoảng 8 phút <em>và</em> chỉ chạy lệnh ghi một lần.</p></div>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên <strong>một VPS</strong> với Docker Compose — không có cụm, không có control plane. Cây gỡ lỗi của nó ngắn hơn nhiều, nhưng <em>cùng phương pháp</em>:</p>
<table><thead><tr><th>Cụm</th><th>cuongthai.com (một VPS + Compose)</th></tr></thead><tbody>
<tr><td><code>kubectl</code> không trả lời</td><td>SSH vào VPS không được, hoặc Cloudflare/nginx không đến được máy</td></tr>
<tr><td>node NotReady</td><td>dịch vụ Docker hoặc máy chủ chết, đĩa đầy</td></tr>
<tr><td>pod hệ thống hỏng</td><td><code>docker compose ps</code> thấy container <code>Restarting</code> hoặc <code>Exited</code></td></tr>
<tr><td>sự kiện / log</td><td><code>docker compose logs</code>, <code>journalctl</code>, log nginx</td></tr>
<tr><td>readiness sau deploy</td><td>smoke-test gọi các route GET cốt lõi, 404 thì coi deploy hỏng</td></tr>
</tbody></table>
<p>Và cũng chính hai sự cố thật của cuongthai.com minh hoạ đúng hai chữ "tầng" và "thay đổi": <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) — build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Người dùng thấy 502 của nginx (tầng proxy), nhưng nguyên nhân là container ứng dụng chết ở tầng dưới — đúng cái "đọc chữ ký, đừng đổ cho tầng trên" của <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">dbg-6-1</a>. Trên cụm, tương đương là Ingress trả 502/503 trong khi lỗi nằm ở Pod phía sau: nút 6 của cây cho bạn câu trả lời "lỗi không còn ở cụm". Cùng ngày, một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB, và trước đó cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Trên cụm tự quản trị, <strong>đĩa của etcd</strong> mang cùng rủi ro (đĩa đầy, đĩa chậm); vì thế <code>df -h</code> nằm trong <code>tren-node.sh</code>.</p>
<p><strong>Khi nào đáng dùng cả cây này?</strong> Khi hệ thống có <em>nhiều node và nhiều thành phần phụ thuộc nhau</em>: một triệu chứng có thể đến từ sáu tầng, và người sửa không phải lúc nào cũng là người dựng. Với một VPS và một Compose, ba câu — "máy còn sống không? container nào đang chết? <code>df -h</code> còn chỗ không?" — thường đủ, và chuyển sang cụm chỉ để có cây này là không đáng. Nhưng thói quen cốt lõi (nguyên văn lỗi, lệnh chỉ đọc trước, đổi một thứ, ghi lại) thì áp được cho cả hai.</p>

<h3>11. Ở công ty làm thế nào</h3>
<p>Ở các dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông — nói định tính), cách làm này thành <strong>quy trình</strong>, không phải thói quen cá nhân:</p>
<ul>
<li><strong>Runbook theo triệu chứng</strong>: mỗi triệu chứng ("kubectl x509", "node NotReady", "pod Pending lâu") có một trang: ba lệnh chỉ đọc đầu tiên, tiêu chí để leo thang, và ai gọi. Cây ở mục 4 là bộ khung của những trang đó (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> đã dạy cách viết runbook từ lần diễn tập).</li>
<li><strong>Nhật ký sự cố</strong> nằm trong ticket/kênh sự cố — mỗi giả thuyết một dòng có thời gian — để người trực kế tiếp đọc là tiếp tục được.</li>
<li><strong>Change request</strong> trước khi động vào control plane (sửa manifest apiserver, gia hạn chứng chỉ, nâng cấp), thường có người thứ hai xem lệnh trước khi chạy; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp (break-glass) được ghi lại mỗi lần dùng.</li>
<li><strong>Cảnh báo chủ động</strong>: hạn chứng chỉ, dung lượng etcd, trạng thái node, tình trạng <code>/readyz</code> — sao cho "kubectl báo x509" không bao giờ là cách đầu tiên bạn biết.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp lo control plane, nên nhiều bước ở nhánh <em>control plane</em> trong cây không còn là việc của bạn — nhưng <strong>nâng cấp, add-on mạng, node, quota, lập lịch vẫn là việc của đội</strong>, và nhánh "kubectl không trả lời" thường quy về VPN, quyền IAM hoặc endpoint công khai/riêng.</li>
</ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp thế nào?</strong> Gần như chắc chắn bạn có quyền chỉ đọc. Việc đáng giá nhất bạn làm được: chạy <code>nam-phut-dau.sh</code>-kiểu lệnh khi có cảnh báo, dán output <em>nguyên văn</em> vào ticket, ghi giả thuyết, và hỏi mentor bằng câu "em đã thử X, thấy Y, nghi Z" — thay vì "cụm hỏng rồi anh ơi".</p>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "<code>kubectl get pods</code> báo <code>connection refused</code>. Bạn nghĩ gì và làm gì đầu tiên?"</strong> Mẫu: refused nghĩa là tới được máy đích nhưng không ai nghe cổng đó; tôi đọc địa chỉ trong lỗi (nếu là <code>localhost:8080</code> thì chưa có kubeconfig), rồi vào control plane xem container kube-apiserver bằng <code>crictl ps -a</code>. Đào sâu: <em>"Khác gì <code>i/o timeout</code>?"</em> — timeout là gói tin mất hoặc không ai đáp, nghĩa là mạng/tường lửa/apiserver treo. Lỗi hay gặp: chạy ngay <code>systemctl restart kubelet</code> hoặc "dựng lại cụm".</p>
<p><strong>Cấp 1–2 năm — "Anh/chị gỡ lỗi một cụm theo thứ tự nào, và vì sao?"</strong> Mẫu: kubectl nói gì → node có Ready không → pod kube-system có khoẻ không → mạng pod → Service → DNS → mới tới workload; thứ tự theo quan hệ phụ thuộc, mỗi bước một lệnh chỉ đọc. Đào sâu: <em>"Vì sao kiểm node trước pod ứng dụng?"</em> — pod chỉ là bóng của node; node hỏng thì trạng thái pod chưa nói lên điều gì về ứng dụng. Lỗi hay gặp: nhảy thẳng vào log pod.</p>
<p><strong>Cấp 2–3 năm — "<code>kubectl apply</code> Deployment báo created nhưng không có Pod nào. Anh/chị nghĩ đến đâu?"</strong> Mẫu: "created" chỉ nghĩa là apiserver đã ghi vào etcd; tôi chạy <code>kubectl get deploy,rs,pods</code>: không có ReplicaSet → controller-manager; có Pod <code>Pending</code> không có sự kiện Scheduled → scheduler; có node nhưng kẹt ContainerCreating → kubelet/runtime/CNI trên node đó. Đào sâu: <em>"Vì sao apply vẫn thành công khi controller-manager chết?"</em> — apiserver chỉ lưu trạng thái <em>mong muốn</em>; việc biến nó thành thật là của các controller. Lỗi hay gặp: coi "created" là "đã chạy".</p>
<p><strong>Cấp 3+ năm — "03:00 sáng cụm production lạ, anh/chị có quyền admin. Trước khi gõ lệnh sửa, anh/chị làm gì?"</strong> Mẫu: xác định phạm vi và báo kênh sự cố; chép triệu chứng và thời điểm; hỏi "cái gì vừa đổi" (deploy, nâng cấp, chứng chỉ, bản vá OS); lấy bằng chứng chỉ đọc; nếu sắp đụng control plane thì sao lưu thứ sắp sửa (manifest, snapshot etcd) và nhờ người thứ hai xem; đổi một thứ rồi kiểm. Đào sâu: <em>"Khi nào anh/chị chụp snapshot etcd trước?"</em> — khi bước kế có thể ghi vào hoặc huỷ dữ liệu etcd. Lỗi hay gặp: một mình sửa liền tay lúc 3 giờ sáng; xoá/khởi động lại khi có dấu hiệu bị xâm nhập. Phần khoá incident-response sẽ học kỹ điều phối sự cố.</p>

<h3>13. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li>Bài tiếp theo: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a> (nhánh node), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Control plane hỏng</a> (nhánh refused/apiserver), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Mạng hỏng</a> (ba nút cuối của cây), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Log và chỉ số của cụm</a>; rồi lab chương ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">10.6</a>, nơi bạn viết sổ tay gỡ lỗi từ năm lần phá cụm (Mốc dự án 10).</li>
<li>Gốc rễ từng lá của cây: chứng chỉ <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>, người dùng <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>, RBAC <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, etcd <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>, DNS <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>, Service và endpoint <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>.</li>
<li>Ngày diễn tập cuối khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>. Quan sát hệ thống chủ động (cảnh báo trước khi người dùng báo): khoá <a href="/courses/observability-monitoring">observability-monitoring</a>. Điều phối sự cố và trực on-call: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-10-1-phuong-phap/01-kubectl-that.mjs</code>, rồi <code>02-phan-loai-thong-bao.mjs</code>; tự đoán tầng của từng thông báo trước khi nhìn dòng <code>=&gt; tầng</code>.</li>
<li>Mở <code>kich-ban.yaml</code>, thêm hai kịch bản mới: <code>kubectl: 401</code> và <code>kubectl: timeout</code>; chạy lại <code>03-cay-quyet-dinh.mjs</code> và xem cây trả tầng nào.</li>
<li>Mở <code>nhat-ky-yeu.yaml</code>, sửa để bộ lint báo ĐẠT: triệu chứng nguyên văn, giả thuyết có hai loại bằng chứng, lệnh thực sự chỉ đọc, đúng một thay đổi kèm sao lưu, hoàn tác và cách kiểm.</li>
<li>Trên 3 máy ảo: chạy <code>nam-phut-dau.sh</code> lúc cụm khoẻ, lưu output; làm Bước 2–3 ở mục 8 và viết mục nhật ký cho sự cố "w2 NotReady".</li>
</ol><p><strong>Đạt khi:</strong> (1) <code>03-cay-quyet-dinh.mjs</code> in <code>=&gt; tầng: xác thực</code> cho kịch bản 401 và <code>=&gt; tầng: đường mạng tới apiserver, hoặc apiserver treo</code> cho kịch bản timeout; (2) <code>04-lint-nhat-ky.mjs</code> in <code>ĐẠT</code> cho cả hai tệp; (3) tệp <code>khoe-truoc.txt</code> của bạn có đủ năm phần.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Symptom (triệu chứng)</span><span class="v">Điều bạn quan sát được (một dòng lỗi, một trạng thái) — khác với nguyên nhân, vốn phải suy ra.</span></div>
<div class="kv"><span class="k">Hypothesis (giả thuyết)</span><span class="v">Một lời giải thích có thể bị bác bỏ bằng bằng chứng cụ thể, viết ra trước khi sửa.</span></div>
<div class="kv"><span class="k">Read-only command (lệnh chỉ đọc)</span><span class="v">Lệnh chỉ xem (get, describe, logs, journalctl, crictl ps) không làm đổi trạng thái cụm.</span></div>
<div class="kv"><span class="k">kubeconfig (tệp cấu hình kubectl)</span><span class="v">Tệp cho biết kubectl nói chuyện với cụm nào, bằng chứng chỉ hay token nào.</span></div>
<div class="kv"><span class="k">/readyz (điểm kiểm sẵn sàng của apiserver)</span><span class="v">Đường dẫn HTTP của apiserver báo từng kiểm tra con; thêm <code>?verbose</code> để xem danh sách.</span></div>
<div class="kv"><span class="k">Event (sự kiện)</span><span class="v">Bản ghi ngắn hạn về việc cụm vừa làm với một đối tượng; không phải log của ứng dụng.</span></div>
<div class="kv"><span class="k">Rollback (hoàn tác)</span><span class="v">Cách đưa hệ thống về trạng thái trước khi đổi; phải ghi ra trước khi đổi.</span></div>
<div class="kv"><span class="k">Break-glass (lối vào khẩn cấp)</span><span class="v">Quyền quản trị dùng khi có sự cố, được ghi lại mỗi lần dùng, như hộp đập kính báo cháy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Câu hỏi đầu tiên là "lỗi của workload hay của cụm?", và cách trả lời rẻ nhất là đọc <em>nguyên văn</em> thông báo của kubectl: refused, timeout, x509, 401, 403 và dòng <code>[-]etcd failed</code> trong <code>/readyz</code> là sáu chữ ký khác nhau.</li>
<li>Cây quyết định đi theo quan hệ phụ thuộc: kubectl → node → pod hệ thống → mạng pod → Service → DNS → workload; thiếu bằng chứng thì dừng chứ không đoán.</li>
<li>Có ba nguồn bằng chứng (trạng thái, sự kiện, log); khi apiserver chết, chỉ còn nguồn trên node (journalctl, crictl, tệp trên đĩa), nên bạn luôn có hai vị trí ngồi.</li>
<li>Hỏi "cái gì vừa thay đổi?" — nâng cấp (Reddit 2023), bản vá OS (Datadog 2023) hoặc đơn giản là thời gian trôi (chứng chỉ hết hạn).</li>
<li>Ghi giả thuyết kèm bằng chứng làm nó sai, rồi chỉ đổi MỘT thứ, có sao lưu ngoài thư mục manifests và cách hoàn tác.</li>
<li>Với một VPS + Compose, cây rút còn ba câu; nó đáng dùng đầy đủ khi cụm có nhiều node và nhiều thành phần, và thói quen "đọc trước, đổi một thứ, ghi lại" áp được cho cả hai.</li>
</ul>

<h3>📌 Nguồn đọc thêm</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Trang chính thức: xem node, đọc log thành phần, và danh sách các kiểu hỏng của control plane — đối chiếu với cây của bài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">Lệnh crictl trên node khi kubectl không dùng được: ps, logs, inspect.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Kiểm hạn và gia hạn chứng chỉ — nguyên nhân của dòng x509 ở mục 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Auditing</span><span class="lc-sub">Audit log cho lúc sự cố có dấu hiệu bất thường (mục "kẻ xấu").</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại (có vụ Reddit Pi-Day 2023 và vụ Datadog 2023).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang kỳ thi chính thức: nhóm Troubleshooting chiếm tỉ trọng lớn nhất.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Node NotReady: kubelet, container runtime, certificates and disk pressure|||10.2 — Node NotReady: kubelet, container runtime, chứng chỉ và áp lực đĩa",
      slug: "cka-10-2-node-notready",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt Ready True/False/Unknown, đọc systemctl/journalctl của kubelet, xử lý containerd chết, chứng chỉ client kubelet hết hạn và áp lực đĩa/bộ nhớ — kèm mô phỏng, demo openssl thật và tác vụ kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Node NotReady</span>
<h2>Node NotReady: don't ask "is kubelet dead?" — ask "who is talking to the control plane, and what are they saying?"</h2>
<p class="lead">A NotReady node has at least four different causes: the kubelet (the floor manager) stopped, the container runtime (containerd) died, the kubelet's client certificate expired, or disk/memory ran out. This lesson teaches you to read three things first — is Ready True, False or Unknown, what does the journal say first, how much disk is left — so you know which kind you are facing before typing a fix.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-2-node-notready/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-2-node-notready/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">linux-bash 11.1 — systemd units</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3 — journalctl</a>: a service has a state (<code>active/inactive/failed</code>) and <code>journalctl -u name</code> reads its own log. In this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> taught that the kubelet is a systemd service talking to the runtime over CRI; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> taught that certificates expire after a year; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a> taught the <em>order</em> in which the kubelet evicts pods under node pressure; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> taught the troubleshooting tree. This lesson does NOT repeat them: it joins them to answer one operations question — "the node is NotReady, what do I do first?"</p></div>
<p>An everyday picture: the building has a <strong>floor manager</strong> (kubelet) on every floor. The manager must report to the management office (control plane) regularly. When floor 3 goes silent, the manager has not necessarily quit: perhaps he is there but the elevator (runtime) is broken so he reports "I cannot work"; perhaps his access badge expired so security will not let him report; perhaps the floor is full of rubbish. Each case needs a different fix.</p>

<h3>2. What "NotReady" means — and who says it</h3>
<p>A node (a machine in the cluster) has a list of <strong>conditions</strong> in <code>status.conditions</code>. The <code>Ready</code> condition has three values, and per the <a href="https://kubernetes.io/docs/concepts/architecture/nodes/" target="_blank" rel="noopener">Nodes</a> documentation they mean very different things:</p>
<table><thead><tr><th>Ready</th><th>Who says it</th><th>Meaning</th><th>First move</th></tr></thead><tbody>
<tr><td><code>True</code></td><td>kubelet</td><td>The node is healthy and accepts pods</td><td>If something is still wrong, look at the other conditions (DiskPressure…)</td></tr>
<tr><td><code>False</code></td><td>kubelet reporting on itself</td><td>The kubelet is ALIVE but says "I am not healthy" and gives a reason in <code>message</code></td><td>Read the full message: runtime? CNI? PLEG?</td></tr>
<tr><td><code>Unknown</code></td><td>node controller</td><td>The control plane has heard NOTHING from the kubelet for <code>node-monitor-grace-period</code> (default 50 seconds per the kube-controller-manager page)</td><td>Go onto the node: is the kubelet running? Can it reach the apiserver?</td></tr>
</tbody></table>
<p>The <strong>node controller</strong> (it lives inside kube-controller-manager) checks every node every 5 seconds per the Nodes page. The kubelet's "heartbeat" has two forms: updates to the node's <code>status</code>, and a tiny <strong>Lease</strong> object (a time-limited lease), one per node, in the <code>kube-node-lease</code> namespace. According to the Node Status documentation the Lease is renewed about every 10 seconds, while <code>status</code> is only written on change or after a configured interval (default 5 minutes). You can look yourself: <code>kubectl get lease -n kube-node-lease</code>.</p>
<p><strong>One-line picture to memorise — with the real numbers:</strong> the kubelet renews its Lease (~every 10 s) → the node controller checks (every 5 s) → 50 s of silence (grace) and it sets Ready=Unknown and adds the <code>unreachable</code> taint → pods with the default toleration wait another 300 s → evicted. Total: about 50 + 300 = 350 seconds (5 min 50 s) from the kubelet going silent to the pods being evicted.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">~10 s</span><span class="lz-t">Kubelet → Lease</span><span class="lz-d">Renews the "heartbeat" regularly.</span></div>
<div class="lz-step"><span class="lz-k">5 s</span><span class="lz-t">Node controller checks</span><span class="lz-d">Looks every 5 seconds to see whether the Lease is still fresh.</span></div>
<div class="lz-step"><span class="lz-k">50 s</span><span class="lz-t">Grace ends</span><span class="lz-d">Ready=Unknown; the <code>unreachable</code> taint is added.</span></div>
<div class="lz-step"><span class="lz-k">+300 s</span><span class="lz-t">Toleration runs out</span><span class="lz-d">Pods with the default toleration stay five more minutes.</span></div>
<div class="lz-step"><span class="lz-k">≈ 350 s</span><span class="lz-t">Pods evicted</span><span class="lz-d">The controller creates replacements on healthy nodes.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Kubelet stops reporting</span><span class="lz-d">The Lease is no longer renewed (kubelet stopped, network cut, certificate rejected).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Grace period ends</span><span class="lz-d">The node controller sets Ready=Unknown and adds the taint <code>node.kubernetes.io/unreachable</code> (NoExecute).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Toleration wait</span><span class="lz-d">Pods with the default 300-second toleration stay five more minutes, then are evicted.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Recreated elsewhere</span><span class="lz-d">A Deployment/ReplicaSet creates new pods on healthy nodes; bare pods (no controller) are simply gone.</span></div>
</div>
<p><strong>What to read FIRST:</strong> <code>kubectl describe node &lt;name&gt;</code> — look at the <code>Conditions</code>, <code>Taints</code> and <code>Events</code> blocks. The block below is an <em>illustration, not measured from a cluster</em>, of the two common shapes: Ready=False with the message "container runtime is down", and Ready=Unknown with "Kubelet stopped posting node status." Notice that with Unknown all four conditions are Unknown (the control plane knows nothing about the node), while with False only Ready changes and the other conditions are still reported normally by the kubelet.</p>
<div class="out">MINH HOẠ / ILLUSTRATION — dạng đầu ra của "kubectl describe node", KHÔNG đo từ cụm thật; rút gọn cột giờ, chữ chính xác tuỳ phiên bản.
Shape of "kubectl describe node" output, NOT measured from a real cluster; time columns shortened, exact wording varies by version.

── Trường hợp 1 / Case 1: containerd chết trên w2 → Ready=False (kubelet tự khai / kubelet reports itself)
Name:     w2
Taints:   node.kubernetes.io/not-ready:NoExecute
          node.kubernetes.io/not-ready:NoSchedule
Conditions:
  Type            Status  LastHeartbeat  Reason                      Message
  ----            ------  -------------  ------                      -------
  MemoryPressure  False   04:01:11       KubeletHasSufficientMemory  kubelet has sufficient memory available
  DiskPressure    False   04:01:11       KubeletHasNoDiskPressure    kubelet has no disk pressure
  PIDPressure     False   04:01:11       KubeletHasSufficientPID     kubelet has sufficient PID available
  Ready           False   04:01:11       KubeletNotReady             container runtime is down
Events:
  Type    Reason       Age  From     Message
  ----    ------       ---  ----     -------
  Normal  NodeNotReady 40s  kubelet  Node w2 status is now: NodeNotReady

── Trường hợp 2 / Case 2: kubelet dừng trên w1 → Ready=Unknown (node controller kết luận / the node controller concludes)
Name:     w1
Taints:   node.kubernetes.io/unreachable:NoExecute
          node.kubernetes.io/unreachable:NoSchedule
Conditions:
  Type            Status   LastHeartbeat  Reason             Message
  ----            ------   -------------  ------             -------
  MemoryPressure  Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  DiskPressure    Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  PIDPressure     Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  Ready           Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
Events:
  Type    Reason        Age  From             Message
  ----    ------        ---  ----             -------
  Normal  NodeNotReady  2m   node-controller  Node w1 status is now: NodeNotReady</div>
<p><em>In short:</em> case 1 is a node that says "I am not ready: the container runtime is down" (Ready=False, taint <code>not-ready</code>, event from the kubelet); case 2 is a node that said nothing, so the node controller marks every condition Unknown and adds the <code>unreachable</code> taint (event from <code>node-controller</code>).</p>
<p>The simulation below reads the lesson's own file <code>tham-so-node.yaml</code> (in the lesson's <code>chay/</code> folder) and computes timelines for three kinds of failure. Remember: every mark is an <strong>upper bound computed from parameters</strong>, not measured on a real cluster.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/nodes/ và .../taint-and-toleration/
BỎ QUA: giới hạn tốc độ đuổi pod của node controller, độ trễ mạng, jitter của chu kỳ kiểm; mọi mốc là CẬN TRÊN LÝ THUYẾT từ tham số, không đo từ cụm.
tham số: nodeStatusUpdateFrequency=10s, nodeLeaseDurationSeconds=40s, node-monitor-grace-period=50s, toleration mặc định=300s

== kubelet dừng (systemctl stop kubelet) trên w1
  t=0p00s  kubelet ngừng gia hạn Lease (lần gia hạn cuối vừa xong)
  t=0p50s  node controller (trong kube-controller-manager) hết kiên nhẫn: Ready=Unknown, gắn taint node.kubernetes.io/unreachable
    pod web-1 (Deployment, toleration mặc định): bị đuổi lúc t=5p50s
    pod batch-1 (tự đặt tolerationSeconds=30): bị đuổi lúc t=1p20s
    pod ghim-1 (tự đặt tolerate vô hạn): không bao giờ bị đuổi bởi taint này
  ⇒ trong khoảng đầu, kubectl get nodes VẪN có thể hiện Ready — control plane chưa biết gì.

== containerd chết, kubelet vẫn chạy trên w2
  t=0p00s  containerd chết; kubelet còn sống và tự nhận ra runtime không trả lời
  t≤0p10s  kubelet tự báo Ready=False (kèm lý do) ở lần cập nhật trạng thái kế — KHÔNG phải Unknown
  t=5p10s  pod có toleration mặc định bị đuổi khỏi node (taint not-ready:NoExecute gắn bởi control plane)
  ⇒ Lease vẫn được gia hạn (kubelet sống) nên node controller KHÔNG phải chờ grace period: lý do nằm ngay trong Conditions.

== đĩa đầy trên w3 — kubelet vẫn chạy, container vẫn chạy
  t=0   đĩa tụt dưới ngưỡng evictionHard
  t≤0p10s  kubelet báo DiskPressure=True; Ready vẫn True
  ⇒ node KHÔNG NotReady. Control plane gắn taint node.kubernetes.io/disk-pressure để không xếp pod mới vào; kubelet tự thu dọn rồi đuổi pod.</div>
<p><em>In short (the block above is in Vietnamese):</em> a stopped kubelet on w1 is marked Unknown at t=50 s and its pods are evicted at about 5 min 50 s (default toleration; a pod with <code>tolerationSeconds=30</code> goes at 1 min 20 s; a pod that tolerates forever never goes). A dead containerd on w2 gives Ready=False within about 10 s, because the kubelet is alive and says so itself. A full disk on w3 gives DiskPressure=True while Ready stays True. All times are theoretical upper bounds from parameters.</p>
<p>The key point of the block above: <strong>a stopped kubelet</strong> and <strong>a dead containerd</strong> produce two different shapes (Unknown versus False). The third shape — a full disk — does not make the node NotReady at all. That is why the tree in lesson 10.1 asks "what is Ready?" before anything else.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing NotReady and typing <code>systemctl restart kubelet</code> at once.</strong> If the node is <code>False</code> with message "container runtime is down", the kubelet is doing its job correctly; restarting it cannot fix containerd. If it is <code>Unknown</code> because of an expired certificate, a restart changes nothing and you lose the first log line that is still scrolling. Read the state first, change things second.</p></div>

<h3>3. systemctl and journalctl: reading the kubelet like any other service</h3>
<p>The kubelet is an ordinary <code>systemd</code> service (lesson 1.5). Four read-only commands open every node debugging session:</p>
<pre><code class="language-bash">sudo systemctl status kubelet --no-pager
sudo systemctl cat kubelet
sudo systemctl show kubelet -p ActiveState -p SubState -p Result -p NRestarts -p UnitFileState
sudo journalctl -u kubelet --no-pager -n 100</code></pre>
<p><code>systemctl cat kubelet</code> is the standard step that exam tasks often need: it prints the kubelet.service unit <em>and every drop-in</em> (notably <code>10-kubeadm.conf</code>) with the real path of each file, so you see at once where <code>ExecStart</code> points, which file <code>--config</code> names, and whether the <code>EnvironmentFile</code> exists. One wrong path here and the kubelet never comes up.</p>
<p>How to read <code>ActiveState/SubState</code>:</p>
<table><thead><tr><th>You see</th><th>Meaning</th><th>Direction</th></tr></thead><tbody>
<tr><td><code>active (running)</code></td><td>The process is running</td><td>If it runs yet the node is NotReady/Unknown ⇒ the problem is on the path to the apiserver (network, certificate) or in the runtime</td></tr>
<tr><td><code>activating (auto-restart)</code>, Result=exit-code</td><td>Start, exit, wait, start again — a crash loop</td><td>Read the journal for the FIRST error (broken config, swap, missing file…)</td></tr>
<tr><td><code>inactive (dead)</code></td><td>The service is stopped (someone stopped it, or it was never enabled)</td><td><code>systemctl enable --now kubelet</code></td></tr>
<tr><td><code>failed</code></td><td>Exited with an error and is not retried</td><td>Journal, then fix the cause</td></tr>
</tbody></table>
<p>Two details bite newcomers. One: <code>start</code> only runs it now; <code>enable</code> is "run at boot" — <code>UnitFileState</code> tells you which one you did. Two: logs repeat every retry, so the <strong>last line</strong> is usually just a consequence; the cause is the <strong>first error</strong> in time. Simulation 02 classifies six assumed records (it reads the file <code>kich-ban-node.yaml</code>):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/nodes/ và ý nghĩa ActiveState/SubState/Result của systemd
BỎ QUA: chỉ đọc bản ghi giả định trong kich-ban-node.yaml, không chạy lệnh, không đọc cụm; không phải output của kubectl hay systemctl.

== A — kubelet chết, không ai báo gì
  · Ready=Unknown: control plane KHÔNG nghe thấy kubelet (kubelet chết, hoặc nói không tới/không được tin)
  · systemd: inactive (dead) — dịch vụ đang dừng
  ⇒ tầng: kubelet đã dừng
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl status kubelet; systemctl is-enabled kubelet; rồi systemctl enable --now kubelet

== B — kubelet sống nhưng runtime không trả lời
  · Ready=False, reason=KubeletNotReady: kubelet SỐNG và tự khai lý do
  · message nhắc runtime
  ⇒ tầng: container runtime (containerd)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl status containerd; crictl info; journalctl -u containerd -n 50

== C — kubelet sống nhưng thiếu CNI
  · Ready=False, reason=KubeletNotReady: kubelet SỐNG và tự khai lý do
  · message nhắc CNI/network plugin
  ⇒ tầng: mạng pod (CNI chưa cài/chưa khởi tạo)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): ls /etc/cni/net.d; kubectl -n kube-system get pods -o wide (xem bài 10.4)

== D — kubelet rơi vào vòng chết–khởi động lại
  · Ready=Unknown: control plane KHÔNG nghe thấy kubelet (kubelet chết, hoặc nói không tới/không được tin)
  · systemd: activating (auto-restart), Result=exit-code — kubelet khởi động rồi thoát liên tục
  ⇒ tầng: kubelet không giữ nổi tiến trình
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): journalctl -u kubelet --no-pager | head -n 60 (đọc dòng LỖI ĐẦU TIÊN, không phải dòng cuối)

== E — node vẫn Ready nhưng đĩa cạn
  · Ready=True: node KHÔNG NotReady
  ⇒ tầng: áp lực tài nguyên (đĩa)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): df -h &amp;&amp; df -i trên node; crictl images / crictl ps -a; xem bài 7.4 (kubelet đuổi pod)

== F — kubelet bị bật lại bằng tay nhưng chưa enable (khởi động lại máy là mất)
  · Ready=True: node KHÔNG NotReady
  · systemd: UnitFileState=disabled
  ⇒ tầng: bẫy bền vững: chạy được hôm nay, mất sau khi khởi động lại máy
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl enable kubelet (không chỉ start)</div>
<p><em>In short (the block above is in Vietnamese):</em> A — Ready=Unknown with systemd <code>inactive (dead)</code> ⇒ the kubelet is stopped; B — Ready=False and the message mentions the runtime ⇒ containerd; C — Ready=False and the message mentions the CNI plugin ⇒ pod network not installed (lesson 10.4); D — Unknown with <code>activating (auto-restart)</code> ⇒ the kubelet crash-loops, read the FIRST journal error; E — Ready=True with DiskPressure=True ⇒ resource pressure, not NotReady; F — Ready=True but <code>UnitFileState=disabled</code> ⇒ it works today and is lost after a reboot, so use <code>enable</code>, not only <code>start</code>.</p>
<p>Simulation 03 reads three sample journal files (written by this lesson for practice — real log wording varies by version) and shows the FIRST matching line:</p>
<div class="out">MÔ PHỎNG (không phải journalctl thật) — cách đọc theo kubernetes.io/docs/tasks/debug/debug-cluster/ (xem log thành phần); các dòng log trong journal-*.txt do bài tự soạn để luyện, chữ log thật tuỳ phiên bản.

== journal-chung-chi.txt: 9 dòng, trong đó 6 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 4): Dec 10 03:12:04 w1 kubelet[812]: E1210 03:12:04.330122     812 reflector.go:166] "Unhandled Error" err="failed to list *v1.Node: Unauthorize
  ⇒ nguyên nhân: chứng chỉ client của kubelet không còn được apiserver chấp nhận (hết hạn hoặc bị thu hồi)
  ⇒ việc kế: openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -enddate; xem mục 5 của bài
  3 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.

== journal-runtime.txt: 6 dòng, trong đó 5 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 2): Dec 10 04:01:15 w2 kubelet[790]: E1210 04:01:15.114422     790 log.go:32] "Version from runtime service failed" err="rpc error: code = Unava
  ⇒ nguyên nhân: kubelet không nói chuyện được với container runtime qua socket CRI
  ⇒ việc kế: systemctl status containerd; ls -l /run/containerd/containerd.sock; crictl info
  2 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.

== journal-dia.txt: 5 dòng, trong đó 1 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 1): Dec 10 05:20:00 w3 kubelet[801]: I1210 05:20:00.100000     801 eviction_manager.go:366] "Eviction manager: attempting to reclaim" resourceNa
  ⇒ nguyên nhân: áp lực tài nguyên node, kubelet đang thu dọn/đuổi pod
  ⇒ việc kế: df -h; df -i; crictl images; kubectl describe node (Conditions)
  3 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.</div>
<p><em>In short:</em> in the certificate journal the first matching line is an <code>Unauthorized</code> error (the client certificate is no longer accepted); in the runtime journal it is the failed call to the CRI socket; in the disk journal it is the eviction manager trying to reclaim. The lines after the first one repeat the same cause.</p>
<p><strong>The table "first journal line → cause → fix command"</strong> for a kubelet that crash-loops or cannot reach the apiserver (the log wording is typical, exact text varies by version; compare with your own cluster):</p>
<table><thead><tr><th>First journal line / status</th><th>Cause</th><th>Fix command</th></tr></thead><tbody>
<tr><td><code>inactive (dead)</code>, no new errors; <code>is-enabled</code> prints <code>disabled</code></td><td>The kubelet was stopped/disabled (a favourite of exam tasks)</td><td><code>sudo systemctl enable --now kubelet</code></td></tr>
<tr><td><code>failed to run Kubelet: running with swap on is not supported, please disable swap</code></td><td>Swap is on (the kubelet refuses by default)</td><td><code>sudo swapoff -a</code>, delete or comment out the swap line in <code>/etc/fstab</code>, <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td><code>status=203/EXEC</code> or <code>Failed at step EXEC spawning /usr/bin/kubelet: No such file or directory</code></td><td>Wrong kubelet binary path in the unit or the <code>10-kubeadm.conf</code> drop-in</td><td><code>systemctl cat kubelet</code> to see the file and the real path; <code>which kubelet</code>; fix <code>ExecStart</code>; <code>sudo systemctl daemon-reload</code>; <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td><code>failed to load kubelet config file … /var/lib/kubelet/config.yaml</code> (YAML error or missing file)</td><td>Broken <code>config.yaml</code>: bad indentation, duplicate key, or the file is gone</td><td>Fix the file (compare with a healthy node); or <code>sudo kubeadm upgrade node phase kubelet-config</code> (worker) to regenerate it; then restart the kubelet</td></tr>
<tr><td><code>x509: certificate has expired or is not yet valid: current time … is before …</code></td><td>Skewed node clock (running earlier than the certificate's start date) — different from real expiry in section 5</td><td><code>timedatectl</code>; enable sync with <code>sudo timedatectl set-ntp true</code> (or chrony: <code>chronyc makestep</code>); restart the kubelet</td></tr>
<tr><td><code>dial tcp &lt;ip&gt;:6443: connect: connection refused</code> or <code>i/o timeout</code></td><td>The apiserver is unreachable, or <code>kubelet.conf</code> points at the wrong endpoint (<code>server:</code>)</td><td><code>grep server: /etc/kubernetes/kubelet.conf</code>; <code>curl -k https://&lt;ip&gt;:6443/healthz</code>; fix the <code>server:</code> line, check firewall/DNS; restart the kubelet</td></tr>
<tr><td><code>rpc error: code = Unavailable … containerd.sock</code></td><td>containerd is dead (section 4)</td><td><code>sudo systemctl enable --now containerd</code></td></tr>
<tr><td><code>Unauthorized</code> (kubelet) / <code>x509: certificate has expired</code> (apiserver)</td><td>The kubelet's client certificate really expired (section 5)</td><td>Issue a new kubeconfig as in section 5</td></tr>
</tbody></table>
<div class="callout ok"><p>journalctl tips for incident time: <code>journalctl -u kubelet --since "30 min ago" --no-pager</code> to cut a time window, <code>-p err</code> for errors only, <code>-f</code> to follow live while you try a fix. Details were taught in lesson 10.3 of the linux-bash course.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the kubelet is "active (running)" so it must not be the kubelet's fault.</strong> A running kubelet can still be rejected by the apiserver (certificate), or be reporting Ready=False because of the runtime. "The process is alive" and "the node is healthy" are two different sentences.</p></div>

<h3>4. A dead containerd: the kubelet is alive but cannot do its job</h3>
<p>The kubelet does not run containers itself; it asks the container runtime (usually containerd) through the CRI interface, over a Unix socket (lesson 1.5). When the runtime dies the kubelet notices and reports <code>Ready=False</code> with a message about the runtime. Signs in the kubelet journal: errors calling the socket, for example <code>rpc error: code = Unavailable … dial unix /run/containerd/containerd.sock: connect: no such file or directory</code>. A read-only chain of checks, from the outside in:</p>
<pre><code class="language-bash">sudo systemctl status containerd --no-pager
ls -l /run/containerd/containerd.sock
sudo journalctl -u containerd --no-pager -n 50
sudo crictl info | head -n 20
sudo crictl ps -a | head</code></pre>
<p>If containerd is <code>inactive</code>: <code>sudo systemctl enable --now containerd</code>, then watch <code>kubectl get nodes -w</code> from another machine until Ready returns to True. Two look-alikes: a <strong>missing CNI</strong> also gives Ready=False but the message mentions <code>network plugin</code>/<code>cni plugin not initialized</code> — lessons 2.3 and 10.4 cover networking; and <strong>PLEG</strong> (the kubelet's pod lifecycle event generator) reporting "not healthy" is usually a consequence of a slow or stuck runtime. Do not fix consequences.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — you fixed containerd, the node stays NotReady for tens of seconds and you think it is not fixed.</strong> The kubelet updates status on a cycle (default 10 seconds for <code>nodeStatusUpdateFrequency</code>), so give it a few cycles before concluding. Use <code>kubectl get nodes -w</code> instead of retyping the command.</p></div>

<p><strong>When an in-place fix does not work.</strong> If after a few rounds of the journal you still cannot bring the node back (broken disk, system files gone, nobody remembers what changed), do not drag it out: move the workload off the node and replace the node. <code>cordon</code>/<code>drain</code> were taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>:</p>
<pre><code class="language-bash">kubectl cordon w1
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --timeout=120s
# node Unknown/NotReady: the kubelet cannot confirm the pods stopped, so drain may hang
# ⇒ add --skip-wait-for-delete-timeout=30 (stop waiting for pods deleted more than 30 seconds ago), or delete the node object once you are sure: kubectl delete node w1
#   (--force is something else: it also deletes "bare" pods with no controller, and those are gone for good)
# build the replacement node (a new VM, or reset the old one):
sudo kubeadm reset -f                    # run on the old node if you reuse that very machine
kubeadm token create --print-join-command   # run on the control plane, then paste the join command on the new node</code></pre>
<p>Two things to remember. One: in a short exam task "bring the node back to Ready, do not delete the node", the right direction is almost always an <em>in-place fix</em> — the kubelet stopped/disabled, or a wrong path in the unit/drop-in — so the standard steps are <code>systemctl status</code>, <code>systemctl cat kubelet</code>, <code>journalctl -u kubelet</code> (section 3). Two: replacing the node is only the last resort in a real incident, and <code>cordon</code> is separate from <code>drain</code> — <code>cordon</code> only blocks new pods, <code>drain</code> is what moves the existing ones away.</p>

<h3>5. Expired kubelet client certificate: the node goes silent to the control plane</h3>
<p>The kubelet talks to the apiserver with a <strong>client certificate</strong> (an access badge) issued by kubeadm, found at <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code> (the path is in <code>/etc/kubernetes/kubelet.conf</code>). kubeadm certificates last one year (lesson 5.2). Normally the kubelet <strong>rotates</strong> the badge before it expires (the kubelet picks a random moment between 70% and 90% of the certificate's lifetime and rotates then — that is how client-go's certificate manager behaves). Rotation fails when: the machine was off for a very long time (a lab VM switched off for a year), <code>rotateCertificates</code> is off (the kubelet's own default is <code>false</code>; kubeadm-generated config usually turns it on — check your <code>/var/lib/kubelet/config.yaml</code>), or the CSR request is not approved. Once the badge has expired the kubelet cannot authenticate to ask for a new one — the chicken and the egg.</p>
<p>Signs: node <code>Ready=Unknown</code> (the control plane hears nothing); <code>x509: certificate has expired or is not yet valid</code> in the kube-apiserver log. The kubelet side has two shapes. A kubelet that was already running when the badge expired: still active, with <code>Unauthorized</code> in its journal. A kubelet (or a whole machine) restarted AFTER the badge expired, like a lab left off for a year: it cannot start, <code>activating (auto-restart)</code>, and the journal ends with <code>unable to load bootstrap kubeconfig: stat /etc/kubernetes/bootstrap-kubelet.conf: no such file or directory</code>. A missing bootstrap file is normal after joining; the root cause is still the expired badge, so do not go and create that file. Proof with real openssl — simulation 04 builds a CA, issues a <code>system:node:w1</code> certificate that expired 35 days ago and a fresh one, then runs <code>openssl verify</code>:</p>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

== kubelet-client-cu.crt
  subject  : CN=system:node:w1,O=system:nodes
  hạn      : 2025-11-05 → 2026-11-05  (365 ngày)
  đã dùng  : 400.0 / 365 ngày = 110%
  cửa sổ xoay (70%–90% đời chứng chỉ, theo cách client-go chọn thời điểm xoay): 2026-07-19 … 2026-09-30
  openssl verify: THẤT BẠI → error 10 at 0 depth lookup: certificate has expired | error tmp/c102-pki/kubelet-client-cu.crt: verification failed

== kubelet-client-moi.crt
  subject  : CN=system:node:w1,O=system:nodes
  hạn      : 2026-12-10 → 2027-12-10  (365 ngày)
  đã dùng  : 0.0 / 365 ngày = 0%
  cửa sổ xoay (70%–90% đời chứng chỉ, theo cách client-go chọn thời điểm xoay): 2027-08-23 … 2027-11-04
  openssl verify: OK (chuỗi tới CA hợp lệ, còn hạn)

Cả hai chứng chỉ ký bởi CÙNG một CA: hết hạn là chuyện của chứng chỉ lá, CA vẫn khoẻ.
Muốn apiserver nhận lại node w1: đưa chứng chỉ MỚI vào kubelet.conf (xem mục 5 của bài), không phải sửa CA.</div>
<p><em>In short (the block above is in Vietnamese):</em> the old certificate for <code>system:node:w1</code> was valid for 365 days and is 400 days old (110% used), so <code>openssl verify</code> fails with <code>certificate has expired</code>; the new one (0% used) verifies OK. Both are signed by the same CA, so the CA is healthy — only the leaf certificate expired, and the fix is to put the NEW certificate into <code>kubelet.conf</code>, not to touch the CA. The rotation window printed (70%–90% of lifetime) is when a healthy kubelet would have renewed.</p>
<p>The fix, per the "Kubelet client certificate rotation fails" section of the <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">kubeadm troubleshooting page</a> (my paraphrase — compare with the page before doing it on a real cluster):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">On the broken node: back up, then delete</div><div class="lz-nsub"><code>/etc/kubernetes/kubelet.conf</code> and <code>/var/lib/kubelet/pki/kubelet-client*</code></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">On a control plane that holds <code>ca.key</code>: generate a new kubeconfig</div><div class="lz-nsub"><code>kubeadm kubeconfig user --org system:nodes --client-name system:node:$NODE &gt; kubelet.conf</code> ($NODE = the broken node's name; adjust cluster name/endpoint if needed)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Copy it to the broken node, restart the kubelet</div><div class="lz-nsub">place it at <code>/etc/kubernetes/kubelet.conf</code>, <code>systemctl restart kubelet</code>, wait for <code>kubelet-client-current.pem</code> to be recreated</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Point the kubeconfig at the self-rotating certificate</div><div class="lz-nsub">replace <code>client-certificate-data</code>/<code>client-key-data</code> with the path to <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>, restart the kubelet, check the node is Ready</div></div></div>
</div>
<p>Two takeaways. One: this is not "renew the CA" — the CA is fine (in the demo, both certificates are signed by the same CA). Two: <code>kubeadm certs check-expiration</code> is a tool for the control plane's certificates; for a worker's kubelet, check yourself with <code>openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -enddate</code> and feed it into alerting (section 11). The kubelet's <em>serving</em> certificate is a different matter — it does not make the node NotReady.</p>
<div class="callout danger"><p><strong>Bad actors / incidents:</strong> a client certificate is the node's identity. Whoever gets both the <code>.pem</code> and the private key of <code>system:node:w1</code> can talk to the apiserver "as" w1 until it expires. The one-year lifetime is the last fence, so do not handle expiry by "extending to forever".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing the control plane's renewal command with a worker's problem.</strong> <code>kubeadm certs renew all</code> run on the control plane does not put a new certificate into a worker's <code>/etc/kubernetes/kubelet.conf</code>. A worker needs the procedure above (or <code>kubeadm reset</code> + <code>kubeadm join</code> if you accept rebuilding the node).</p></div>

<h3>6. DiskPressure, MemoryPressure, PIDPressure: the node is still Ready but about to fall</h3>
<p>Running out of resources does NOT make a node NotReady. The kubelet watches <strong>eviction signals</strong>: <code>memory.available</code>, <code>nodefs.available</code>, <code>nodefs.inodesFree</code>, <code>imagefs.available</code>, <code>imagefs.inodesFree</code>, <code>pid.available</code>. When a signal crosses its threshold the kubelet sets the matching condition (<code>DiskPressure</code>, <code>MemoryPressure</code>, <code>PIDPressure</code>) to <code>True</code>, and the control plane maps it to a taint <code>node.kubernetes.io/disk-pressure</code> (or memory-pressure, pid-pressure), effect NoSchedule per the labels-annotations-taints page — meaning new pods are not placed on this node while existing pods are untouched. Default hard thresholds on Linux (per the node-pressure-eviction page): <code>memory.available&lt;100Mi</code>, <code>nodefs.available&lt;10%</code>, <code>imagefs.available&lt;15%</code>, <code>nodefs.inodesFree&lt;5%</code>, <code>imagefs.inodesFree&lt;5%</code> — five thresholds. (The docs of older versions list only the first four, so you may meet the number four elsewhere.) The five <code>evictionHard</code> lines in the example file below are exactly those defaults.</p>
<pre><code class="language-yaml"># KubeletConfiguration minh hoạ / illustrative KubeletConfiguration.
# 5 dòng của evictionHard = ngưỡng cứng MẶC ĐỊNH trên Linux theo trang node-pressure-eviction.
# The 5 evictionHard lines = the Linux DEFAULT hard thresholds per the node-pressure-eviction page.
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
imageGCHighThresholdPercent: 85
imageGCLowThresholdPercent: 80
evictionHard:
  memory.available: "100Mi"
  nodefs.available: "10%"
  imagefs.available: "15%"
  nodefs.inodesFree: "5%"
  imagefs.inodesFree: "5%"</code></pre>
<p>Before evicting user pods the kubelet does <strong>node-level reclaim</strong>: it deletes dead containers and unused images. Images: when disk use exceeds <code>imageGCHighThresholdPercent</code> (default 85) the kubelet deletes unused images, oldest first, until usage drops to <code>imageGCLowThresholdPercent</code> (default 80). Only if that is not enough does it <em>evict pods</em> (the ranking: lesson 7.4). Eviction sets the pod phase to <code>Failed</code> and <strong>does not consult PodDisruptionBudget</strong> — unlike <code>drain</code> (lesson 3.3). For how long a pod gets to shut down, distinguish the two kinds of threshold: <strong>hard eviction</strong> (<code>evictionHard</code>) kills at once, with a grace period of 0, ignoring <code>terminationGracePeriodSeconds</code>; <strong>soft eviction</strong> (<code>evictionSoft</code> together with <code>evictionSoftGracePeriod</code>) acts only after the threshold has been exceeded long enough, and still gives the pod a grace period, at most <code>evictionMaxPodGracePeriod</code> (the <code>--eviction-max-pod-grace-period</code> flag). Simulation 05 has two parts: (a) the threshold arithmetic applied to the authoring machine's REAL disk via <code>fs.statfsSync</code>; (b) image cleanup on an assumed node.</p>
<div class="out">đọc KubeletConfiguration (kubelet.config.k8s.io/v1beta1)

(a) Đĩa THẬT của máy soạn (macOS arm64) — KHÔNG phải kubelet, chỉ lặp lại phép tính. Máy bạn sẽ ra số khác.
  dung lượng 926.4 GiB, còn trống 135.6 GiB
  nodefs.available ≈ 14.6% (ngưỡng cứng: &lt; 10%)  → chưa chạm
  nodefs.inodesFree ≈ 99.6% (ngưỡng cứng: &lt; 5%)  → chưa chạm
  thử đặt ngưỡng cao hơn mức trống hiện tại để ép "chạm":
  nodefs.available &lt; 16%  → CHẠM NGƯỠNG (đây chính là mẹo lab ở mục 6: đĩa không cần đầy, chỉ cần ngưỡng cao)

(b) Mô phỏng thu dọn image trên node GIẢ ĐỊNH (anh-tren-node.yaml) — BỎ QUA: tuổi tối thiểu của image, imagefs riêng, container chết.
  đĩa 100 GiB, đã dùng 91 GiB = 91%; ngưỡng cao 85%, ngưỡng thấp 80%
  xoá labflow-web:3.0    (2 GiB, dùng lần cuối 2026-08-20) → còn 89.0%
  xoá labflow-api:1.0    (1.2 GiB, dùng lần cuối 2026-09-01) → còn 87.8%
  xoá labflow-api:1.1    (1.3 GiB, dùng lần cuối 2026-10-05) → còn 86.5%
  xoá labflow-web:3.1    (2 GiB, dùng lần cuối 2026-11-02) → còn 84.5%
  vẫn 84.5% &gt; 80%: hết image không dùng để xoá ⇒ phần còn lại là việc của eviction (bài 7.4).
  image đang dùng (labflow-api:1.2, postgres:17) không bị đụng.</div>
<p><em>In short (the block above is in Vietnamese):</em> part (a) applies the thresholds to the authoring machine's real disk (135.6 GiB free of 926.4 GiB ≈ 14.6% free): the default threshold of 10% is not hit, but raising the threshold to 16% — just above the free space — makes it hit, without filling the disk. Part (b) is an assumed node at 91% disk use: the kubelet deletes unused images oldest first (89.0% → 87.8% → 86.5% → 84.5%), runs out of unused images while still above the 80% low threshold, so the rest is left to pod eviction (lesson 7.4); images in use (<code>labflow-api:1.2</code>, <code>postgres:17</code>) are never touched.</p>
<p>How to see pressure <em>without filling the disk</em> (the trick in part (a)): the kubelet compares "free" to a threshold, so you only need a threshold higher than the current free space. You will use exactly this trick in section 8.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing one <code>evictionHard</code> threshold and assuming the others keep their defaults.</strong> Per the node-pressure-eviction page, if you set any parameter in <code>evictionHard</code> the thresholds you do not list are set to 0 unless the kubelet configuration file has <code>mergeDefaultEvictionSettings: true</code> (a configuration field, not a feature gate; only newer kubelets have it). To keep the defaults, list all five default thresholds again and only then change the one you need (as in the file above).</p></div>
<p>And <strong>logs</strong>: the kubelet rotates container logs (<code>containerLogMaxSize</code> defaults to 10Mi, <code>containerLogMaxFiles</code> to 5 per the KubeletConfiguration page), so pod logs are rarely the culprit; suspect instead accumulated images, <code>emptyDir</code> volumes, files written by hand onto the node, or logs of other components that are never rotated.</p>

<h3>7. A real incident and the lesson</h3>
<p><strong>Datadog, 08/03/2023</strong>: an operating-system patch (systemd) on the nodes broke routes managed by Cilium — the lesson: a change <em>below</em> the kubelet can break a whole fleet of nodes at the same time; read the Datadog entry on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> for details (only this level of detail is claimed here). Prevention: roll OS updates in small batches that can be reversed, not automatically on every node at once. <strong>cuongthai.com, 18/08/2026</strong>: a deploy died halfway with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB during the Next.js build; earlier, the build cache had once swollen to 7.6 GB on the very disk holding PostgreSQL. On a cluster, the kubelet cleans images and evicts pods before the disk dies completely, but it will not clean a stray file on the node's disk for you — same lesson: a shared disk is a shared point of failure.</p>

<h3>8. Step-by-step run (on your 3 virtual machines)</h3>
<p>You need the 1 control plane + 2 workers cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; the lesson's node names are <code>w1</code>, <code>w2</code> — replace them with yours. Do the experiments one at a time and undo each before the next. The commands use <code>sudo systemctl …</code> on the node itself (over <code>ssh</code>). If you are running a kind cluster instead, a node is a container and has no <code>ssh</code>: use <code>docker exec -it &lt;node-name&gt; systemctl …</code> (no <code>sudo</code> needed).</p>
<p><strong>Experiment A — kubelet stopped (w1).</strong> Window 1 (control plane) watches, window 2 (w1) causes the fault:</p>
<pre><code class="language-bash"># window 1 (control plane)
kubectl get nodes -w
kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.renewTime}'
# window 2 (on w1)
sudo systemctl stop kubelet
# ... wait more than a minute, then in window 1:
kubectl get node w1 -o jsonpath='{.status.conditions[?(@.type=="Ready")]}'
kubectl get node w1 -o jsonpath='{.spec.taints}'
kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.renewTime}'
# undo (on w1)
sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> at first w1 is still Ready; after about a minute (default grace period 50 seconds) STATUS becomes NotReady; the Ready condition has status Unknown; the taint list has the key <code>node.kubernetes.io/unreachable</code>; the Lease <code>renewTime</code> stands still (unchanged between the two reads). After starting again the node returns to Ready. <strong>Done when:</strong> you can explain why <code>kubectl</code> still said Ready at the beginning.</p></div>
<p><strong>Experiment B — containerd dead (w2).</strong></p>
<pre><code class="language-bash"># on w2
sudo systemctl stop containerd
sudo systemctl show kubelet -p ActiveState -p SubState
sudo journalctl -u kubelet --no-pager -n 20
# control plane window
kubectl get node w2 -o jsonpath='{.status.conditions[?(@.type=="Ready")].message}'
# undo (on w2)
sudo systemctl start containerd</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> the kubelet still <code>active (running)</code>; Ready with status False (not Unknown) and a message about the runtime; kubelet journal errors calling the containerd socket. <strong>Done when:</strong> you point to the FIRST error line in the journal and say whether it is cause or consequence.</p></div>
<p><strong>Experiment C — disk pressure without a full disk (w2).</strong> The kubelet only compares "free" with a threshold, so we set a threshold <em>slightly above the current free space</em> (not an extreme figure like 95%). But the pressure will NOT clear by itself until you undo it, so the kubelet will keep evicting user pods on w2 (and possibly system pods running there). Therefore: <strong>drain w2 first</strong> so it is almost empty, and run this only when the grep in step 1 prints nothing.</p>
<pre><code class="language-bash"># control plane window: empty the node first (lesson 3.3)
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
# on w2
grep -n evictionHard /var/lib/kubelet/config.yaml     # MUST print nothing; if it prints, STOP (see below)
FREE=$(df -P /var/lib/kubelet | awk 'NR==2{print 100-$5+0}')   # approximate % free
T=$((FREE+3))                                          # threshold 3 points above the free space
echo "free ~$FREE%, setting threshold $T%"
sudo cp /var/lib/kubelet/config.yaml /root/config.yaml.bak
sudo tee -a /var/lib/kubelet/config.yaml &gt;/dev/null &lt;&lt;EOF
evictionHard:
  memory.available: "100Mi"
  nodefs.available: "$T%"
  imagefs.available: "15%"
  nodefs.inodesFree: "5%"
  imagefs.inodesFree: "5%"
EOF
sudo systemctl restart kubelet
sudo systemctl is-active kubelet                       # must print active
# control plane window
kubectl get node w2 -o jsonpath='{.status.conditions[?(@.type=="DiskPressure")].status}'
kubectl get node w2 -o jsonpath='{.spec.taints}'
# undo (on w2), then let the node take pods again (control plane)
sudo cp /root/config.yaml.bak /var/lib/kubelet/config.yaml
sudo systemctl restart kubelet
kubectl uncordon w2</code></pre>
<p>Three notes. (1) The <code>evictionHard</code> block above lists the five default thresholds again and raises only <code>nodefs.available</code>, so the others are not set to 0 (the trap in section 6). (2) If the grep already printed an <code>evictionHard</code> block, <strong>do not append</strong>: a YAML key that appears twice can stop the kubelet from starting; edit the <code>nodefs.available</code> value in the existing block instead (and still back up first). (3) The <code>is-active</code> line is a safety net: if it prints <code>failed</code> or <code>activating</code>, undo at once with the backup.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> the grep prints nothing; after the restart DiskPressure has status True and w2 carries the taint <code>node.kubernetes.io/disk-pressure</code>, yet Ready is STILL True. The user pods on w2 were drained at the start, so you only observe the condition and the taint without losing workload. After undoing, the kubelet holds the pressure state for a while longer (<code>evictionPressureTransitionPeriod</code>, default 5 minutes) so the taint disappears slowly. <strong>Done when:</strong> you prove "Ready=True while DiskPressure=True" with two jsonpath commands.</p></div>

<h3>9. Exam-style task (a self-written practice task — not a real exam question)</h3>
<p><strong>Task (suggested 8 minutes):</strong> "Node <code>w1</code> is NotReady. Bring it back to Ready and make sure the kubelet starts again after a reboot. Do not delete the node from the cluster."</p>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w1 | grep -A8 Conditions
ssh w1
sudo systemctl status kubelet --no-pager
sudo systemctl cat kubelet
sudo journalctl -u kubelet --no-pager -n 50
sudo systemctl enable --now kubelet
sudo systemctl is-enabled kubelet
exit
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> <code>describe</code> shows Ready=Unknown; <code>status</code> shows <code>inactive (dead)</code> (kubelet stopped/disabled); after <code>enable --now</code>, <code>is-enabled</code> prints <code>enabled</code> and <code>get nodes</code> shows w1 Ready. <strong>Done when:</strong> both hold — Ready <em>and</em> enabled. Two common exam-level variants: (1) the kubelet is stopped or disabled — <code>enable --now</code> is enough; (2) the kubelet is <code>activating (auto-restart)</code> or shows <code>status=203/EXEC</code> because the unit/drop-in <code>10-kubeadm.conf</code> points to a missing file (wrong binary path or <code>--config</code>) — run <code>systemctl cat kubelet</code> to see the real path, check <code>which kubelet</code> and <code>ls</code> the file it names, fix the drop-in, <code>sudo systemctl daemon-reload</code>, <code>sudo systemctl restart kubelet</code>. The table in section 3 lists more causes (swap, broken <code>config.yaml</code>, clock skew, wrong apiserver endpoint). The task forbids deleting the node, so the fix must be in place; only if the fix fails and the task allows it do you go to <code>cordon</code>/<code>drain</code> and replace the node (section 4).</p></div>

<h3>10. For cuongthai.com: how is this done today, and when is it worth it</h3>
<div class="note-ct"><p>On the cuongthai.com VPS no node controller reports "NotReady" for you: you learn of trouble when the post-deploy smoke test fails or the API returns 502. The "disk check" is the weekly VPS cleanup job, and the 18/08/2026 lesson (disk down to 1.8 GB) is a small-scale DiskPressure. Services (Docker, nginx) run under systemd, so the <code>systemctl status</code> and <code>journalctl -u</code> you use daily are exactly this lesson's toolkit. A Kubernetes cluster is only worth it when you need self-healing across several machines; one VPS + Compose has no "node lost contact" because there is only one node.</p></div>

<h3>11. How companies do it</h3>
<p>Self-hosted customer clusters (banks, telecoms) usually have a one-page <strong>NotReady runbook</strong>: step 1 read-only (describe, systemctl, journalctl), step 2 branch on Ready True/False/Unknown, step 3 who is allowed to touch the node (usually through a change request). Alerts are prepared in Prometheus: node not Ready for a sustained time (the <code>kube_node_status_condition</code> metric from kube-state-metrics), disk free below a threshold (<code>node_filesystem_avail_bytes</code> from node_exporter), and certificates expiring within 30 days — set alert thresholds <em>before</em> the eviction thresholds so the on-call person acts before the kubelet evicts pods (see the <a href="/courses/observability-monitoring">observability-monitoring</a> course). An intern DevOps in week one is typically asked to read the runbook, run the read-only commands and record the results in the ticket; nobody tells you to restart a production kubelet yet. On managed clusters (EKS/GKE/AKS) the provider runs the control plane, but a NotReady worker is still the team's job — often fixed by replacing the node (delete it and let the node group recreate it) rather than patching by hand.</p>

<h3>12. What interviewers will ask</h3>
<p><strong>Intern/fresher — "A node is NotReady. What do you do first?"</strong> Sample: <code>kubectl describe node</code> to see Conditions: is Ready False or Unknown, read the message; then SSH in and run <code>systemctl status kubelet</code> and <code>journalctl -u kubelet</code>. Follow-up: <em>"How does False differ from Unknown?"</em> — False is the kubelet saying it is unhealthy; Unknown is the control plane hearing nothing from the kubelet. Common mistake: restarting the kubelet at once without reading logs.</p>
<p><strong>1–2 years — "The kubelet is running but the node is Unknown. What do you think of?"</strong> Sample: the kubelet cannot reach the apiserver: network/firewall, or an expired client certificate — <code>Unauthorized</code> in the journal, <code>x509: certificate has expired</code> in the apiserver. Follow-up: <em>"Why can't the kubelet rotate it itself?"</em> — an expired badge cannot authenticate to request a new one; a new kubeconfig must be issued from the control plane. Common mistake: running <code>kubeadm certs renew</code> on the control plane and assuming the worker is done too.</p>
<p><strong>2–3 years — "DiskPressure=True but the node is still Ready. Why worry?"</strong> Sample: the control plane adds the disk-pressure taint so no new pods land; the kubelet reclaims dead containers and unused images, and if that is not enough it evicts pods (phase Failed, PDBs not consulted). Follow-up: <em>"Why does eviction not consult PDBs, and do pods get a graceful shutdown?"</em> — the goal is to save the node, not a planned disruption like drain. Hard eviction kills at once (grace period 0); soft eviction still gives the pod a grace period, at most <code>eviction-max-pod-grace-period</code>. Common mistake: thinking only NotReady is dangerous.</p>
<p><strong>3+ years — "Several nodes go NotReady at once after a night of OS updates. How do you handle it?"</strong> Sample: establish scope and stop the update wave; compare a healthy node with a broken one ("what just changed"); read the kubelet and underlying service journals; fix ONE node first, record it, then scale out; think about limiting the eviction rate so the remaining nodes are not overwhelmed. Follow-up: <em>"How do you prevent a repeat?"</em> — small-batch updates, a canary ring, a rollback plan. Common mistake: fixing many nodes in parallel before knowing the cause. Incident coordination is learned in depth in the incident-response course.</p>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Next lessons: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Broken control plane</a> (when the apiserver itself is gone), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Broken networking</a> (CNI), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Cluster logs and metrics</a>.</li>
<li>Automatic taints and the 300-second toleration: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>. Taking a node out on purpose: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Disks, partitions and inodes at the Linux level: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">linux-bash 14.3</a>; keeping old releases from filling the VPS disk: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">deploy-vps 1.5</a>.</li>
</ul>

<h3>🛠 LabFlow project — attach to milestone 10</h3>
<p>Add a "Node NotReady" page to your troubleshooting handbook (milestone 10) containing: the three experiments A/B/C of section 8 with the Conditions lines you really saw, the first journal line of each, and the undo command. <strong>Done when:</strong> another person reading the page can tell Unknown, False and Ready-but-DiskPressure apart.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run <code>node chay/cka-10-2-node-notready/04-chung-chi-kubelet.mjs</code> after changing the day counts in <code>capClient('kubelet-client-cu', ngay(-400), ngay(-35))</code> so the certificate has 10 days left; watch <code>openssl verify</code>.</li>
<li>Edit <code>kich-ban-node.yaml</code>: add a scenario with Ready=Unknown where <code>systemd</code> is <code>active/running</code>; run <code>02-phan-loai.mjs</code> and see which layer it points to.</li>
<li>Edit <code>anh-tren-node.yaml</code> so the disk is 83% used and run <code>05-dia-va-gc.mjs</code>: does the kubelet delete any image? Why?</li>
<li>Do experiment A of section 8 on your cluster and note when Ready changes to Unknown.</li>
</ol><p><strong>Done when:</strong> you predicted the results of steps 2 and 3 before running them, and can say in one sentence why no image is deleted in step 3.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Node condition</span><span class="v">A type/value pair in status.conditions: Ready, DiskPressure, MemoryPressure, PIDPressure, NetworkUnavailable.</span></div>
<div class="kv"><span class="k">Lease</span><span class="v">A tiny per-node object in kube-node-lease that the kubelet renews like a heartbeat.</span></div>
<div class="kv"><span class="k">Node controller</span><span class="v">The part of kube-controller-manager that sets Ready=Unknown and adds taints when the heartbeat is lost.</span></div>
<div class="kv"><span class="k">Grace period</span><span class="v">node-monitor-grace-period: how long without hearing the kubelet before the node counts as Unknown.</span></div>
<div class="kv"><span class="k">Eviction</span><span class="v">The kubelet stops pods to save the node when resources run out; the pod is set to phase Failed.</span></div>
<div class="kv"><span class="k">Image GC</span><span class="v">The kubelet deletes unused images when disk use passes the high threshold, down to the low threshold.</span></div>
<div class="kv"><span class="k">PLEG (pod lifecycle event generator)</span><span class="v">The kubelet component that watches container events; "not healthy" is usually a consequence of a slow runtime.</span></div>
<div class="kv"><span class="k">Client certificate</span><span class="v">The badge the kubelet shows the apiserver to prove "I am system:node:name".</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Ready has three values: True, False (the kubelet speaking for itself), Unknown (the control plane hears nothing) — each leads to a different debugging direction.</li>
<li>A stopped kubelet gives Unknown after the grace period; a dead containerd gives False with a message; a full disk does not make the node NotReady.</li>
<li>Reading the journal: the cause is the FIRST error line; repeated lines after it are consequences.</li>
<li>Expired kubelet client certificate: the kubelet goes silent to the control plane; the fix is a new kubeconfig from the control plane, not touching the CA.</li>
<li>DiskPressure/MemoryPressure add a NoSchedule taint and trigger cleanup/eviction while Ready stays True; eviction does not consult PDBs (hard: grace 0; soft: grace capped by <code>eviction-max-pod-grace-period</code>).</li>
<li>Alert on node, disk and certificate state before the kubelet's own thresholds fire.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Nodes</span><span class="lc-sub">Official page: conditions, Lease, the node controller and automatic taints when a node goes silent.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Signals, default thresholds, node-level reclaim and eviction behaviour.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm</span><span class="lc-sub">Contains the "Kubelet client certificate rotation fails" section with the repair steps.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Checking and renewing the control plane certificates.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Looking at nodes and reading component logs.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (includes the 2023 Datadog story).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Node NotReady</span>
<h2>Node NotReady: đừng hỏi "kubelet có chết không" — hỏi "ai đang nói với control plane, và nói gì"</h2>
<p class="lead">Một node báo NotReady có ít nhất bốn kiểu hỏng khác nhau: kubelet (người quản lý tầng) dừng, container runtime (containerd) chết, chứng chỉ client của kubelet hết hạn, hoặc đĩa/bộ nhớ cạn. Bài này dạy bạn đọc đúng ba dòng — Ready là True, False hay Unknown, journal nói gì đầu tiên, đĩa còn bao nhiêu — để biết mình đang ở kiểu nào trước khi gõ lệnh sửa.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-2-node-notready/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-2-node-notready/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại trong một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">linux-bash 11.1 — Unit của systemd</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">linux-bash 10.3 — journalctl</a>: một dịch vụ có trạng thái <code>active/inactive/failed</code>, và <code>journalctl -u tên</code> đọc nhật ký của riêng nó. Trong khoá này: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a> dạy kubelet là dịch vụ systemd nói chuyện với runtime qua CRI; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a> dạy chứng chỉ hết hạn một năm; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a> dạy <em>thứ tự</em> kubelet đuổi pod khi node cạn tài nguyên; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> dạy cây gỡ lỗi. Bài này KHÔNG lặp lại những điều đó: nó ghép chúng lại để trả lời một câu hỏi vận hành — "node NotReady, tôi làm gì đầu tiên?"</p></div>
<p>Liên tưởng đời thường: toà nhà có <strong>quản lý tầng</strong> (kubelet) mỗi tầng. Quản lý tầng phải <em>báo cáo</em> với ban điều hành (control plane) đều đặn. Ban điều hành thấy tầng 3 "mất liên lạc" chưa chắc là quản lý tầng 3 đã nghỉ việc: có thể ông ấy vẫn ở đó nhưng thang máy (runtime) hỏng nên báo "tôi không làm được việc"; có thể thẻ ra vào của ông ấy hết hạn nên bảo vệ không cho vào báo cáo; có thể tầng đầy rác. Mỗi chuyện cần cách xử lý khác nhau.</p>

<h3>2. "NotReady" nghĩa là gì — và AI là người nói ra nó</h3>
<p>Node (máy trong cụm) có danh sách <strong>condition</strong> (điều kiện) trong <code>status.conditions</code>. Điều kiện <code>Ready</code> có ba giá trị, và ba giá trị này nghĩa khác hẳn nhau theo trang <a href="https://kubernetes.io/docs/concepts/architecture/nodes/" target="_blank" rel="noopener">Nodes</a> của tài liệu:</p>
<table><thead><tr><th>Ready</th><th>Ai nói</th><th>Nghĩa</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td><code>True</code></td><td>kubelet</td><td>Node khoẻ, nhận pod</td><td>Nếu vẫn có sự cố, nhìn các điều kiện khác (DiskPressure…)</td></tr>
<tr><td><code>False</code></td><td>kubelet tự khai</td><td>Kubelet SỐNG nhưng nói "tôi không khoẻ" và nêu lý do trong <code>message</code></td><td>Đọc nguyên message: runtime? CNI? PLEG?</td></tr>
<tr><td><code>Unknown</code></td><td>node controller</td><td>Control plane KHÔNG nghe thấy gì từ kubelet suốt <code>node-monitor-grace-period</code> (mặc định 50 giây theo trang kube-controller-manager)</td><td>Vào node: kubelet có chạy không? Có nói được tới apiserver không?</td></tr>
</tbody></table>
<p>Chữ <strong>node controller</strong> (bộ điều khiển node, nằm trong kube-controller-manager) kiểm tra từng node mỗi 5 giây theo trang Nodes. "Tiếng tim đập" của kubelet có hai dạng: cập nhật <code>status</code> của node, và một đối tượng nhỏ <strong>Lease</strong> (hợp đồng thuê có hạn) mỗi node một cái trong namespace <code>kube-node-lease</code>. Theo tài liệu Node Status, Lease được gia hạn khoảng mỗi 10 giây, còn <code>status</code> chỉ ghi lên khi có thay đổi hoặc sau một khoảng cấu hình (mặc định 5 phút). Bạn tự xem được: <code>kubectl get lease -n kube-node-lease</code>.</p>
<p><strong>Sơ đồ một dòng để ghi nhớ — kèm con số thật:</strong> kubelet gia hạn Lease (~10 giây một lần) → node controller kiểm (5 giây một lần) → 50 giây không thấy gì (grace) thì đặt Ready=Unknown và gắn taint <code>unreachable</code> → pod có toleration mặc định chờ thêm 300 giây → bị đuổi. Tổng cộng khoảng 50 + 300 = 350 giây (5 phút 50 giây) từ lúc kubelet im lặng tới lúc pod bị đuổi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">~10 giây</span><span class="lz-t">Kubelet → Lease</span><span class="lz-d">Gia hạn "tiếng tim đập" đều đặn.</span></div>
<div class="lz-step"><span class="lz-k">5 giây</span><span class="lz-t">Node controller kiểm</span><span class="lz-d">Cứ 5 giây nhìn một lần xem Lease còn mới không.</span></div>
<div class="lz-step"><span class="lz-k">50 giây</span><span class="lz-t">Hết grace</span><span class="lz-d">Ready=Unknown; gắn taint <code>unreachable</code>.</span></div>
<div class="lz-step"><span class="lz-k">+300 giây</span><span class="lz-t">Toleration hết hạn</span><span class="lz-d">Pod có toleration mặc định ở lại thêm 5 phút.</span></div>
<div class="lz-step"><span class="lz-k">≈ 350 giây</span><span class="lz-t">Đuổi pod</span><span class="lz-d">Controller tạo pod thay ở node khoẻ.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kubelet ngừng báo</span><span class="lz-d">Lease không được gia hạn nữa (kubelet dừng, mạng đứt, chứng chỉ bị từ chối).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hết grace period</span><span class="lz-d">Node controller đặt Ready=Unknown và gắn taint <code>node.kubernetes.io/unreachable</code> (NoExecute).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chờ toleration</span><span class="lz-d">Pod có toleration mặc định 300 giây ở lại thêm 5 phút rồi bị đuổi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tạo lại chỗ khác</span><span class="lz-d">Deployment/ReplicaSet tạo pod mới trên node khoẻ; pod "trần" (không có controller) mất luôn.</span></div>
</div>
<p><strong>Thứ cần đọc ĐẦU TIÊN:</strong> <code>kubectl describe node &lt;tên&gt;</code> — nhìn ba khối <code>Conditions</code>, <code>Taints</code> và <code>Events</code>. Khối dưới là ví dụ <em>minh hoạ, không đo từ cụm</em> cho hai kiểu hay gặp: Ready=False với message "container runtime is down", và Ready=Unknown với "Kubelet stopped posting node status." Để ý: ở Unknown, cả bốn condition đều Unknown (control plane không biết gì về node), còn ở False chỉ Ready đổi và các condition khác vẫn do kubelet báo bình thường.</p>
<div class="out">MINH HOẠ / ILLUSTRATION — dạng đầu ra của "kubectl describe node", KHÔNG đo từ cụm thật; rút gọn cột giờ, chữ chính xác tuỳ phiên bản.
Shape of "kubectl describe node" output, NOT measured from a real cluster; time columns shortened, exact wording varies by version.

── Trường hợp 1 / Case 1: containerd chết trên w2 → Ready=False (kubelet tự khai / kubelet reports itself)
Name:     w2
Taints:   node.kubernetes.io/not-ready:NoExecute
          node.kubernetes.io/not-ready:NoSchedule
Conditions:
  Type            Status  LastHeartbeat  Reason                      Message
  ----            ------  -------------  ------                      -------
  MemoryPressure  False   04:01:11       KubeletHasSufficientMemory  kubelet has sufficient memory available
  DiskPressure    False   04:01:11       KubeletHasNoDiskPressure    kubelet has no disk pressure
  PIDPressure     False   04:01:11       KubeletHasSufficientPID     kubelet has sufficient PID available
  Ready           False   04:01:11       KubeletNotReady             container runtime is down
Events:
  Type    Reason       Age  From     Message
  ----    ------       ---  ----     -------
  Normal  NodeNotReady 40s  kubelet  Node w2 status is now: NodeNotReady

── Trường hợp 2 / Case 2: kubelet dừng trên w1 → Ready=Unknown (node controller kết luận / the node controller concludes)
Name:     w1
Taints:   node.kubernetes.io/unreachable:NoExecute
          node.kubernetes.io/unreachable:NoSchedule
Conditions:
  Type            Status   LastHeartbeat  Reason             Message
  ----            ------   -------------  ------             -------
  MemoryPressure  Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  DiskPressure    Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  PIDPressure     Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
  Ready           Unknown  03:58:02       NodeStatusUnknown  Kubelet stopped posting node status.
Events:
  Type    Reason        Age  From             Message
  ----    ------        ---  ----             -------
  Normal  NodeNotReady  2m   node-controller  Node w1 status is now: NodeNotReady</div>
<p>Mô phỏng sau đọc chính tệp <code>tham-so-node.yaml</code> (có trong thư mục <code>chay/</code> của bài) và tính mốc thời gian cho ba kiểu hỏng. Nhớ: mọi mốc là <strong>cận trên tính từ tham số</strong>, không đo từ cụm thật.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/nodes/ và .../taint-and-toleration/
BỎ QUA: giới hạn tốc độ đuổi pod của node controller, độ trễ mạng, jitter của chu kỳ kiểm; mọi mốc là CẬN TRÊN LÝ THUYẾT từ tham số, không đo từ cụm.
tham số: nodeStatusUpdateFrequency=10s, nodeLeaseDurationSeconds=40s, node-monitor-grace-period=50s, toleration mặc định=300s

== kubelet dừng (systemctl stop kubelet) trên w1
  t=0p00s  kubelet ngừng gia hạn Lease (lần gia hạn cuối vừa xong)
  t=0p50s  node controller (trong kube-controller-manager) hết kiên nhẫn: Ready=Unknown, gắn taint node.kubernetes.io/unreachable
    pod web-1 (Deployment, toleration mặc định): bị đuổi lúc t=5p50s
    pod batch-1 (tự đặt tolerationSeconds=30): bị đuổi lúc t=1p20s
    pod ghim-1 (tự đặt tolerate vô hạn): không bao giờ bị đuổi bởi taint này
  ⇒ trong khoảng đầu, kubectl get nodes VẪN có thể hiện Ready — control plane chưa biết gì.

== containerd chết, kubelet vẫn chạy trên w2
  t=0p00s  containerd chết; kubelet còn sống và tự nhận ra runtime không trả lời
  t≤0p10s  kubelet tự báo Ready=False (kèm lý do) ở lần cập nhật trạng thái kế — KHÔNG phải Unknown
  t=5p10s  pod có toleration mặc định bị đuổi khỏi node (taint not-ready:NoExecute gắn bởi control plane)
  ⇒ Lease vẫn được gia hạn (kubelet sống) nên node controller KHÔNG phải chờ grace period: lý do nằm ngay trong Conditions.

== đĩa đầy trên w3 — kubelet vẫn chạy, container vẫn chạy
  t=0   đĩa tụt dưới ngưỡng evictionHard
  t≤0p10s  kubelet báo DiskPressure=True; Ready vẫn True
  ⇒ node KHÔNG NotReady. Control plane gắn taint node.kubernetes.io/disk-pressure để không xếp pod mới vào; kubelet tự thu dọn rồi đuổi pod.</div>
<p>Điều quan trọng nhất từ khối trên: <strong>kubelet dừng</strong> và <strong>containerd chết</strong> cho ra hai dạng khác nhau (Unknown so với False). Dạng thứ ba — đĩa cạn — không làm node NotReady. Đó là lý do cây gỡ lỗi của bài 10.1 hỏi "Ready là gì?" trước mọi thứ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy NotReady là gõ <code>systemctl restart kubelet</code>.</strong> Nếu node là <code>False</code> với message "container runtime is down" thì kubelet đang làm ĐÚNG việc của nó; khởi động lại kubelet không chữa được containerd. Nếu là <code>Unknown</code> vì chứng chỉ hết hạn, khởi động lại cũng không đổi gì và bạn mất luôn dòng log đầu tiên đang cuộn. Đọc trạng thái trước, đổi sau.</p></div>

<h3>3. systemctl và journalctl: đọc kubelet như đọc một dịch vụ bình thường</h3>
<p>Kubelet là một dịch vụ <code>systemd</code> thường (bài 1.5). Bốn lệnh chỉ-đọc mở đầu mọi buổi gỡ lỗi node:</p>
<pre><code class="language-bash">sudo systemctl status kubelet --no-pager
sudo systemctl cat kubelet
sudo systemctl show kubelet -p ActiveState -p SubState -p Result -p NRestarts -p UnitFileState
sudo journalctl -u kubelet --no-pager -n 100</code></pre>
<p><code>systemctl cat kubelet</code> là bước chuẩn mà bài thi hay cần: nó in tệp unit kubelet.service <em>cùng mọi drop-in</em> (đặc biệt <code>10-kubeadm.conf</code>) kèm đường dẫn thật của từng tệp, nên bạn thấy ngay <code>ExecStart</code> trỏ đâu, <code>--config</code> trỏ tệp nào, <code>EnvironmentFile</code> có tồn tại không. Sai một đường dẫn ở đây là kubelet không bao giờ lên được.</p>
<p>Cách đọc <code>ActiveState/SubState</code>:</p>
<table><thead><tr><th>Bạn thấy</th><th>Nghĩa</th><th>Hướng đi</th></tr></thead><tbody>
<tr><td><code>active (running)</code></td><td>Tiến trình đang chạy</td><td>Nó chạy mà vẫn NotReady/Unknown ⇒ vấn đề nằm ở đường nó nói với apiserver (mạng, chứng chỉ) hoặc ở runtime</td></tr>
<tr><td><code>activating (auto-restart)</code>, Result=exit-code</td><td>Khởi động, thoát, chờ, khởi động lại — vòng lặp chết</td><td>Đọc journal tìm LỖI ĐẦU TIÊN (cấu hình hỏng, swap, tệp thiếu…)</td></tr>
<tr><td><code>inactive (dead)</code></td><td>Dịch vụ đang dừng (có người dừng, hoặc chưa bao giờ bật)</td><td><code>systemctl enable --now kubelet</code></td></tr>
<tr><td><code>failed</code></td><td>Thoát lỗi và không tự thử lại</td><td>Journal, rồi sửa nguyên nhân</td></tr>
</tbody></table>
<p>Hai chi tiết hay cắn người mới. Một: <code>start</code> chỉ chạy bây giờ; <code>enable</code> mới là "tự chạy khi khởi động máy" — <code>UnitFileState</code> cho biết bạn đã làm cái nào. Hai: log lặp lại mỗi chu kỳ thử, nên <strong>dòng cuối</strong> thường chỉ là hậu quả; nguyên nhân nằm ở <strong>dòng lỗi đầu tiên</strong> theo thời gian. Mô phỏng 02 phân loại sáu bản ghi giả định (đọc tệp <code>kich-ban-node.yaml</code>):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/nodes/ và ý nghĩa ActiveState/SubState/Result của systemd
BỎ QUA: chỉ đọc bản ghi giả định trong kich-ban-node.yaml, không chạy lệnh, không đọc cụm; không phải output của kubectl hay systemctl.

== A — kubelet chết, không ai báo gì
  · Ready=Unknown: control plane KHÔNG nghe thấy kubelet (kubelet chết, hoặc nói không tới/không được tin)
  · systemd: inactive (dead) — dịch vụ đang dừng
  ⇒ tầng: kubelet đã dừng
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl status kubelet; systemctl is-enabled kubelet; rồi systemctl enable --now kubelet

== B — kubelet sống nhưng runtime không trả lời
  · Ready=False, reason=KubeletNotReady: kubelet SỐNG và tự khai lý do
  · message nhắc runtime
  ⇒ tầng: container runtime (containerd)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl status containerd; crictl info; journalctl -u containerd -n 50

== C — kubelet sống nhưng thiếu CNI
  · Ready=False, reason=KubeletNotReady: kubelet SỐNG và tự khai lý do
  · message nhắc CNI/network plugin
  ⇒ tầng: mạng pod (CNI chưa cài/chưa khởi tạo)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): ls /etc/cni/net.d; kubectl -n kube-system get pods -o wide (xem bài 10.4)

== D — kubelet rơi vào vòng chết–khởi động lại
  · Ready=Unknown: control plane KHÔNG nghe thấy kubelet (kubelet chết, hoặc nói không tới/không được tin)
  · systemd: activating (auto-restart), Result=exit-code — kubelet khởi động rồi thoát liên tục
  ⇒ tầng: kubelet không giữ nổi tiến trình
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): journalctl -u kubelet --no-pager | head -n 60 (đọc dòng LỖI ĐẦU TIÊN, không phải dòng cuối)

== E — node vẫn Ready nhưng đĩa cạn
  · Ready=True: node KHÔNG NotReady
  ⇒ tầng: áp lực tài nguyên (đĩa)
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): df -h &amp;&amp; df -i trên node; crictl images / crictl ps -a; xem bài 7.4 (kubelet đuổi pod)

== F — kubelet bị bật lại bằng tay nhưng chưa enable (khởi động lại máy là mất)
  · Ready=True: node KHÔNG NotReady
  · systemd: UnitFileState=disabled
  ⇒ tầng: bẫy bền vững: chạy được hôm nay, mất sau khi khởi động lại máy
  ⇒ việc kế (chỉ đọc hoặc rõ ràng): systemctl enable kubelet (không chỉ start)</div>
<p>Còn mô phỏng 03 đọc ba tệp journal mẫu (do bài tự soạn để luyện — log thật tuỳ phiên bản) và chỉ ra dòng khớp ĐẦU TIÊN:</p>
<div class="out">MÔ PHỎNG (không phải journalctl thật) — cách đọc theo kubernetes.io/docs/tasks/debug/debug-cluster/ (xem log thành phần); các dòng log trong journal-*.txt do bài tự soạn để luyện, chữ log thật tuỳ phiên bản.

== journal-chung-chi.txt: 9 dòng, trong đó 6 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 4): Dec 10 03:12:04 w1 kubelet[812]: E1210 03:12:04.330122     812 reflector.go:166] "Unhandled Error" err="failed to list *v1.Node: Unauthorize
  ⇒ nguyên nhân: chứng chỉ client của kubelet không còn được apiserver chấp nhận (hết hạn hoặc bị thu hồi)
  ⇒ việc kế: openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -enddate; xem mục 5 của bài
  3 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.

== journal-runtime.txt: 6 dòng, trong đó 5 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 2): Dec 10 04:01:15 w2 kubelet[790]: E1210 04:01:15.114422     790 log.go:32] "Version from runtime service failed" err="rpc error: code = Unava
  ⇒ nguyên nhân: kubelet không nói chuyện được với container runtime qua socket CRI
  ⇒ việc kế: systemctl status containerd; ls -l /run/containerd/containerd.sock; crictl info
  2 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.

== journal-dia.txt: 5 dòng, trong đó 1 dòng mức E (error)
  dòng khớp ĐẦU TIÊN (dòng 1): Dec 10 05:20:00 w3 kubelet[801]: I1210 05:20:00.100000     801 eviction_manager.go:366] "Eviction manager: attempting to reclaim" resourceNa
  ⇒ nguyên nhân: áp lực tài nguyên node, kubelet đang thu dọn/đuổi pod
  ⇒ việc kế: df -h; df -i; crictl images; kubectl describe node (Conditions)
  3 dòng SAU đó, cùng mẫu: thường là cùng một nguyên nhân lặp lại hoặc diễn biến kế tiếp, không phải nguyên nhân mới.</div>
<p><strong>Bảng "dòng journal đầu tiên → nguyên nhân → lệnh sửa"</strong> cho kubelet rơi vào vòng chết–khởi động lại hoặc không nói được với apiserver (chữ log là dạng thường gặp, chữ chính xác tuỳ phiên bản; đối chiếu trên cụm của bạn):</p>
<table><thead><tr><th>Dòng đầu tiên trong journal / status</th><th>Nguyên nhân</th><th>Lệnh sửa</th></tr></thead><tbody>
<tr><td><code>inactive (dead)</code>, không có lỗi mới; <code>is-enabled</code> in <code>disabled</code></td><td>Kubelet bị dừng/disable (đề thi hay cho kiểu này)</td><td><code>sudo systemctl enable --now kubelet</code></td></tr>
<tr><td><code>failed to run Kubelet: running with swap on is not supported, please disable swap</code></td><td>Swap đang bật (mặc định kubelet từ chối)</td><td><code>sudo swapoff -a</code>, xoá hoặc comment dòng swap trong <code>/etc/fstab</code>, <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td><code>status=203/EXEC</code> hoặc <code>Failed at step EXEC spawning /usr/bin/kubelet: No such file or directory</code></td><td>Đường dẫn binary kubelet sai trong unit hoặc drop-in <code>10-kubeadm.conf</code></td><td><code>systemctl cat kubelet</code> để thấy tệp và đường dẫn đúng; <code>which kubelet</code>; sửa <code>ExecStart</code>; <code>sudo systemctl daemon-reload</code>; <code>sudo systemctl restart kubelet</code></td></tr>
<tr><td><code>failed to load kubelet config file … /var/lib/kubelet/config.yaml</code> (lỗi YAML hoặc tệp thiếu)</td><td><code>config.yaml</code> hỏng, thụt lề sai, khoá trùng hoặc tệp bị xoá</td><td>Sửa tệp (so với node khoẻ); hoặc <code>sudo kubeadm upgrade node phase kubelet-config</code> (worker) để sinh lại; rồi restart kubelet</td></tr>
<tr><td><code>x509: certificate has expired or is not yet valid: current time … is before …</code></td><td>Đồng hồ node lệch (chạy sớm hơn ngày cấp chứng chỉ) — khác với hết hạn thật ở mục 5</td><td><code>timedatectl</code>; bật đồng bộ <code>sudo timedatectl set-ntp true</code> (hoặc chrony: <code>chronyc makestep</code>); restart kubelet</td></tr>
<tr><td><code>dial tcp &lt;ip&gt;:6443: connect: connection refused</code> hoặc <code>i/o timeout</code></td><td>Apiserver không tới được, hoặc <code>kubelet.conf</code> trỏ sai endpoint (<code>server:</code>)</td><td><code>grep server: /etc/kubernetes/kubelet.conf</code>; <code>curl -k https://&lt;ip&gt;:6443/healthz</code>; sửa dòng <code>server:</code>, kiểm tường lửa/DNS; restart kubelet</td></tr>
<tr><td><code>rpc error: code = Unavailable … containerd.sock</code></td><td>containerd chết (mục 4)</td><td><code>sudo systemctl enable --now containerd</code></td></tr>
<tr><td><code>Unauthorized</code> (kubelet) / <code>x509: certificate has expired</code> (apiserver)</td><td>Chứng chỉ client của kubelet hết hạn thật (mục 5)</td><td>Cấp kubeconfig mới như ở mục 5</td></tr>
</tbody></table>
<div class="callout ok"><p>Mẹo journalctl cho đúng lúc sự cố: <code>journalctl -u kubelet --since "30 min ago" --no-pager</code> để cắt khung giờ, <code>-p err</code> để chỉ lấy mức lỗi, <code>-f</code> để theo dõi trực tiếp lúc bạn thử sửa. Chi tiết đã học ở bài 10.3 của khoá linux-bash.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kubelet "active (running)" nên tưởng không phải lỗi của kubelet.</strong> Một kubelet đang chạy vẫn có thể bị apiserver từ chối (chứng chỉ), hoặc đang tự khai Ready=False vì runtime. "Tiến trình sống" và "node khoẻ" là hai câu khác nhau.</p></div>

<h3>4. containerd chết: kubelet sống mà không làm được việc</h3>
<p>Kubelet không tự chạy container; nó nhờ container runtime (thường là containerd) qua giao diện CRI, qua một socket Unix (bài 1.5). Runtime chết thì kubelet tự nhận ra và khai <code>Ready=False</code>, message nhắc runtime. Dấu hiệu trong journal của kubelet: lỗi gọi tới socket, ví dụ <code>rpc error: code = Unavailable … dial unix /run/containerd/containerd.sock: connect: no such file or directory</code>. Chuỗi kiểm chỉ-đọc, đi từ ngoài vào trong:</p>
<pre><code class="language-bash">sudo systemctl status containerd --no-pager
ls -l /run/containerd/containerd.sock
sudo journalctl -u containerd --no-pager -n 50
sudo crictl info | head -n 20
sudo crictl ps -a | head</code></pre>
<p>Nếu containerd <code>inactive</code>: <code>sudo systemctl enable --now containerd</code>, rồi quan sát <code>kubectl get nodes -w</code> từ máy khác cho tới khi Ready quay về True. Hai kiểu "runtime" nhầm lẫn: <strong>CNI chưa cài</strong> cũng cho Ready=False nhưng message nhắc <code>network plugin</code>/<code>cni plugin not initialized</code> — bài 2.3 và 10.4 lo phần mạng; và <strong>PLEG</strong> (bộ theo dõi vòng đời pod của kubelet) báo "not healthy" thường là hệ quả runtime chậm hoặc nghẽn. Đừng sửa theo hệ quả.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa containerd xong, node vẫn NotReady vài chục giây và bạn tưởng chưa xong.</strong> Kubelet chỉ cập nhật trạng thái theo chu kỳ (mặc định 10 giây cho <code>nodeStatusUpdateFrequency</code>), nên cho nó vài chu kỳ trước khi kết luận. Dùng <code>kubectl get nodes -w</code> thay vì gõ lại lệnh liên tục.</p></div>

<p><strong>Khi sửa tại chỗ không xong.</strong> Nếu sau vài vòng journal bạn vẫn không dựng lại được node (đĩa hỏng, tệp hệ thống mất, không ai nhớ đã đổi gì), đừng cố kéo dài: đưa tải ra khỏi node rồi thay node. Lệnh <code>cordon</code>/<code>drain</code> đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>:</p>
<pre><code class="language-bash">kubectl cordon w1
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --timeout=120s
# node Unknown/NotReady: kubelet không xác nhận được việc tắt pod nên drain có thể treo
# ⇒ thêm --skip-wait-for-delete-timeout=30 (thôi chờ pod đã bị xoá quá 30 giây), hoặc xoá hẳn node khi đã chắc: kubectl delete node w1
#   (--force là chuyện khác: cho phép xoá cả pod "trần" không có controller, và pod đó mất luôn)
# dựng node thay thế (VM mới, hoặc reset node cũ):
sudo kubeadm reset -f                    # chạy trên node cũ nếu dùng lại chính máy đó
kubeadm token create --print-join-command   # chạy trên control plane, rồi dán lệnh join vào node mới</code></pre>
<p>Hai điều cần nhớ. Một: trong đề thi ngắn "đưa node về Ready, không xoá node" thì hướng đúng gần như luôn là <em>sửa tại chỗ</em> — kubelet bị dừng/disable, hoặc sai đường dẫn trong unit/drop-in — nên bước chuẩn là <code>systemctl status</code>, <code>systemctl cat kubelet</code>, <code>journalctl -u kubelet</code> (mục 3). Hai: thay node chỉ là phương án cuối trong sự cố thật, và <code>cordon</code> tách bạch với <code>drain</code> — <code>cordon</code> chỉ chặn pod mới, <code>drain</code> mới đưa pod cũ đi.</p>

<h3>5. Chứng chỉ client của kubelet hết hạn: node im lặng với control plane</h3>
<p>Kubelet nói chuyện với apiserver bằng một <strong>chứng chỉ client</strong> (thẻ ra vào) do kubeadm cấp, nằm ở <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code> (đường dẫn trong <code>/etc/kubernetes/kubelet.conf</code>). Chứng chỉ do kubeadm cấp hạn một năm (bài 5.2). Bình thường kubelet <strong>tự xoay</strong> thẻ trước khi hết hạn (kubelet chọn ngẫu nhiên một thời điểm trong khoảng 70–90% đời chứng chỉ để xoay — đây là cách bộ quản lý chứng chỉ của client-go hoạt động). Tự xoay hỏng khi: máy tắt rất lâu (lab VM bị tắt cả năm), <code>rotateCertificates</code> bị tắt (mặc định của kubelet là <code>false</code>; cấu hình do kubeadm sinh thường bật — kiểm <code>/var/lib/kubelet/config.yaml</code> của bạn), hoặc yêu cầu CSR không được duyệt. Khi thẻ đã hết hạn, kubelet không thể xác thực để xin thẻ mới — con gà và quả trứng.</p>
<p>Dấu hiệu: node <code>Ready=Unknown</code> (control plane không nghe gì); log của kube-apiserver có <code>x509: certificate has expired or is not yet valid</code>. Phía kubelet có hai dạng. Kubelet đang chạy sẵn lúc thẻ hết hạn: vẫn active, journal có <code>Unauthorized</code>. Kubelet (hay cả máy) được khởi động lại SAU khi thẻ hết hạn, như lab tắt cả năm: nó không lên nổi, <code>activating (auto-restart)</code>, journal kết thúc bằng <code>unable to load bootstrap kubeconfig: stat /etc/kubernetes/bootstrap-kubelet.conf: no such file or directory</code>. Tệp bootstrap thiếu là bình thường sau khi join; nguyên nhân gốc vẫn là thẻ hết hạn, nên đừng đi tạo tệp đó. Chứng minh bằng openssl thật — mô phỏng 04 dựng một CA, cấp chứng chỉ <code>system:node:w1</code> hết hạn 35 ngày và một cái mới, rồi <code>openssl verify</code>:</p>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

== kubelet-client-cu.crt
  subject  : CN=system:node:w1,O=system:nodes
  hạn      : 2025-11-05 → 2026-11-05  (365 ngày)
  đã dùng  : 400.0 / 365 ngày = 110%
  cửa sổ xoay (70%–90% đời chứng chỉ, theo cách client-go chọn thời điểm xoay): 2026-07-19 … 2026-09-30
  openssl verify: THẤT BẠI → error 10 at 0 depth lookup: certificate has expired | error tmp/c102-pki/kubelet-client-cu.crt: verification failed

== kubelet-client-moi.crt
  subject  : CN=system:node:w1,O=system:nodes
  hạn      : 2026-12-10 → 2027-12-10  (365 ngày)
  đã dùng  : 0.0 / 365 ngày = 0%
  cửa sổ xoay (70%–90% đời chứng chỉ, theo cách client-go chọn thời điểm xoay): 2027-08-23 … 2027-11-04
  openssl verify: OK (chuỗi tới CA hợp lệ, còn hạn)

Cả hai chứng chỉ ký bởi CÙNG một CA: hết hạn là chuyện của chứng chỉ lá, CA vẫn khoẻ.
Muốn apiserver nhận lại node w1: đưa chứng chỉ MỚI vào kubelet.conf (xem mục 5 của bài), không phải sửa CA.</div>
<p>Cách sửa theo mục "Kubelet client certificate rotation fails" của <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">trang troubleshooting kubeadm</a> (tôi diễn giải, bạn đối chiếu trang trước khi làm trên cụm thật):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trên node lỗi: sao lưu rồi xoá</div><div class="lz-nsub"><code>/etc/kubernetes/kubelet.conf</code> và <code>/var/lib/kubelet/pki/kubelet-client*</code></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trên control plane có <code>ca.key</code>: sinh kubeconfig mới</div><div class="lz-nsub"><code>kubeadm kubeconfig user --org system:nodes --client-name system:node:$NODE &gt; kubelet.conf</code> ($NODE = tên node lỗi; sửa tên cụm/endpoint nếu cần)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chép về node lỗi, khởi động lại kubelet</div><div class="lz-nsub">đặt vào <code>/etc/kubernetes/kubelet.conf</code>, <code>systemctl restart kubelet</code>, đợi <code>kubelet-client-current.pem</code> được tạo lại</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trỏ kubeconfig về chứng chỉ tự xoay</div><div class="lz-nsub">thay <code>client-certificate-data</code>/<code>client-key-data</code> bằng đường dẫn tới <code>/var/lib/kubelet/pki/kubelet-client-current.pem</code>, khởi động lại kubelet, kiểm node Ready</div></div></div>
</div>
<p>Hai điều rút ra. Một: không phải "gia hạn CA" — CA vẫn khoẻ (demo trên: hai chứng chỉ cùng ký bởi một CA). Hai: <code>kubeadm certs check-expiration</code> là công cụ cho chứng chỉ của control plane; với kubelet của worker hãy tự kiểm bằng <code>openssl x509 -in /var/lib/kubelet/pki/kubelet-client-current.pem -noout -enddate</code> và đưa vào cảnh báo (mục 11). <em>Chứng chỉ phục vụ</em> (serving) của kubelet là chuyện khác — không làm node NotReady.</p>
<div class="callout danger"><p><strong>Kẻ xấu / sự cố:</strong> chứng chỉ client chính là danh tính của node. Ai lấy được cả tệp <code>.pem</code> lẫn khoá riêng của <code>system:node:w1</code> có thể nói chuyện với apiserver "như" w1 cho tới khi nó hết hạn. Hạn dùng một năm là hàng rào cuối, nên đừng xử lý hết hạn bằng cách "kéo dài vô hạn".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm lệnh gia hạn của control plane với lỗi của worker.</strong> <code>kubeadm certs renew all</code> chạy trên control plane không đưa chứng chỉ mới vào <code>/etc/kubernetes/kubelet.conf</code> của worker. Worker cần quy trình ở trên (hoặc <code>kubeadm reset</code> + <code>kubeadm join</code> nếu chấp nhận dựng lại node).</p></div>

<h3>6. DiskPressure, MemoryPressure, PIDPressure: node vẫn Ready mà sắp gục</h3>
<p>Cạn tài nguyên KHÔNG làm node NotReady. Kubelet theo dõi các <strong>eviction signal</strong> (tín hiệu đuổi): <code>memory.available</code>, <code>nodefs.available</code>, <code>nodefs.inodesFree</code>, <code>imagefs.available</code>, <code>imagefs.inodesFree</code>, <code>pid.available</code>. Khi một tín hiệu chạm ngưỡng, kubelet đặt condition tương ứng (<code>DiskPressure</code>, <code>MemoryPressure</code>, <code>PIDPressure</code>) thành <code>True</code>, và control plane ánh xạ ra taint <code>node.kubernetes.io/disk-pressure</code> (hoặc memory-pressure, pid-pressure), effect NoSchedule theo trang labels-annotations-taints — nghĩa là pod mới không xếp vào node này, pod cũ chưa bị đụng. Ngưỡng cứng mặc định trên Linux (theo trang node-pressure-eviction): <code>memory.available&lt;100Mi</code>, <code>nodefs.available&lt;10%</code>, <code>imagefs.available&lt;15%</code>, <code>nodefs.inodesFree&lt;5%</code>, <code>imagefs.inodesFree&lt;5%</code> — năm ngưỡng. (Tài liệu các bản cũ chỉ liệt kê bốn ngưỡng đầu, nên bạn có thể gặp con số bốn ở nơi khác.) Năm dòng <code>evictionHard</code> trong tệp ví dụ dưới chính là các mặc định đó.</p>
<pre><code class="language-yaml"># KubeletConfiguration minh hoạ / illustrative KubeletConfiguration.
# 5 dòng của evictionHard = ngưỡng cứng MẶC ĐỊNH trên Linux theo trang node-pressure-eviction.
# The 5 evictionHard lines = the Linux DEFAULT hard thresholds per the node-pressure-eviction page.
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
imageGCHighThresholdPercent: 85
imageGCLowThresholdPercent: 80
evictionHard:
  memory.available: "100Mi"
  nodefs.available: "10%"
  imagefs.available: "15%"
  nodefs.inodesFree: "5%"
  imagefs.inodesFree: "5%"</code></pre>
<p>Trước khi đuổi pod người dùng, kubelet <strong>thu dọn cấp node</strong>: xoá container chết và image không dùng. Image: khi mức đĩa vượt <code>imageGCHighThresholdPercent</code> (mặc định 85), kubelet xoá image không dùng, cũ nhất trước, cho tới khi xuống <code>imageGCLowThresholdPercent</code> (mặc định 80). Chỉ khi vẫn chưa đủ mới tới <em>đuổi pod</em> (thứ tự đuổi: bài 7.4). Đuổi pod đặt phase <code>Failed</code> và <strong>không xét PodDisruptionBudget</strong> — khác hẳn <code>drain</code> (bài 3.3). Về thời gian tắt pod phải phân biệt hai loại ngưỡng: <strong>eviction cứng</strong> (<code>evictionHard</code>) đuổi ngay, grace period bằng 0, không chờ <code>terminationGracePeriodSeconds</code>; <strong>eviction mềm</strong> (<code>evictionSoft</code> cùng <code>evictionSoftGracePeriod</code>) chỉ ra tay khi vượt ngưỡng đủ lâu, và vẫn cho pod một grace period, tối đa bằng <code>evictionMaxPodGracePeriod</code> (cờ <code>--eviction-max-pod-grace-period</code>). Mô phỏng 05 gồm hai phần: (a) phép tính ngưỡng áp lên đĩa THẬT của máy soạn bằng <code>fs.statfsSync</code>; (b) thu dọn image trên một node giả định.</p>
<div class="out">đọc KubeletConfiguration (kubelet.config.k8s.io/v1beta1)

(a) Đĩa THẬT của máy soạn (macOS arm64) — KHÔNG phải kubelet, chỉ lặp lại phép tính. Máy bạn sẽ ra số khác.
  dung lượng 926.4 GiB, còn trống 135.6 GiB
  nodefs.available ≈ 14.6% (ngưỡng cứng: &lt; 10%)  → chưa chạm
  nodefs.inodesFree ≈ 99.6% (ngưỡng cứng: &lt; 5%)  → chưa chạm
  thử đặt ngưỡng cao hơn mức trống hiện tại để ép "chạm":
  nodefs.available &lt; 16%  → CHẠM NGƯỠNG (đây chính là mẹo lab ở mục 6: đĩa không cần đầy, chỉ cần ngưỡng cao)

(b) Mô phỏng thu dọn image trên node GIẢ ĐỊNH (anh-tren-node.yaml) — BỎ QUA: tuổi tối thiểu của image, imagefs riêng, container chết.
  đĩa 100 GiB, đã dùng 91 GiB = 91%; ngưỡng cao 85%, ngưỡng thấp 80%
  xoá labflow-web:3.0    (2 GiB, dùng lần cuối 2026-08-20) → còn 89.0%
  xoá labflow-api:1.0    (1.2 GiB, dùng lần cuối 2026-09-01) → còn 87.8%
  xoá labflow-api:1.1    (1.3 GiB, dùng lần cuối 2026-10-05) → còn 86.5%
  xoá labflow-web:3.1    (2 GiB, dùng lần cuối 2026-11-02) → còn 84.5%
  vẫn 84.5% &gt; 80%: hết image không dùng để xoá ⇒ phần còn lại là việc của eviction (bài 7.4).
  image đang dùng (labflow-api:1.2, postgres:17) không bị đụng.</div>
<p>Cách thấy áp lực <em>mà không phải làm đầy đĩa</em> (mẹo ở phần (a)): kubelet so sánh "còn trống" với ngưỡng, nên chỉ cần đặt ngưỡng cao hơn mức còn trống. Bạn sẽ dùng đúng mẹo này ở mục 8.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi một ngưỡng <code>evictionHard</code> rồi tưởng các ngưỡng còn lại giữ mặc định.</strong> Theo trang node-pressure-eviction, nếu bạn đặt bất kỳ tham số nào trong <code>evictionHard</code> thì các ngưỡng bạn không khai bị đặt về 0, trừ khi tệp cấu hình kubelet có <code>mergeDefaultEvictionSettings: true</code> (một trường cấu hình, không phải feature gate; chỉ có ở các bản kubelet mới). Muốn giữ mặc định thì khai lại đủ năm ngưỡng mặc định rồi mới sửa cái bạn cần (như tệp trên).</p></div>
<p>Còn <strong>log</strong>: kubelet có cấu hình xoay log container (<code>containerLogMaxSize</code> mặc định 10Mi, <code>containerLogMaxFiles</code> mặc định 5 theo trang KubeletConfiguration) nên log pod ít khi là thủ phạm; hãy nghi ngờ nhiều hơn: image tích tụ, <code>emptyDir</code>, tệp ghi tay vào node, hoặc log của thành phần khác không được xoay vòng.</p>

<h3>7. Sự cố thật và bài học</h3>
<p><strong>Datadog, 08/03/2023</strong>: một bản vá hệ điều hành (systemd) trên các node làm hỏng route do Cilium quản lý — bài học: một thay đổi ở tầng <em>dưới</em> kubelet có thể làm cả đội node hỏng cùng lúc; chi tiết đọc ở mục Datadog trên <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (chỉ dùng đúng mức này). Cách phòng: cập nhật hệ điều hành node theo lô nhỏ, có thể quay lui, không để tự cập nhật đồng loạt. <strong>cuongthai.com, 18/08/2026</strong>: một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB lúc build Next.js; trước đó cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Trên cụm, kubelet thu dọn image và đuổi pod trước khi đĩa chết hẳn, nhưng nó không dọn hộ bạn một tệp lạ nằm trên đĩa của node — cùng bài học: đĩa dùng chung là điểm hỏng chung.</p>

<h3>8. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm 1 control plane + 2 worker dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; tên node trong bài là <code>w1</code>, <code>w2</code> — thay bằng tên của bạn. Làm lần lượt, mỗi thí nghiệm hoàn tác xong mới sang thí nghiệm kế. Lệnh dùng <code>sudo systemctl …</code> trên chính node (qua <code>ssh</code>). Nếu bạn đang chạy cụm kind thì node là container, không có <code>ssh</code>: thay bằng <code>docker exec -it &lt;tên-node&gt; systemctl …</code> (không cần <code>sudo</code>).</p>
<p><strong>Thí nghiệm A — kubelet dừng (w1).</strong> Cửa sổ 1 (control plane) xem, cửa sổ 2 (w1) gây lỗi:</p>
<pre><code class="language-bash"># cửa sổ 1 (control plane)
kubectl get nodes -w
kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.renewTime}'
# cửa sổ 2 (trên w1)
sudo systemctl stop kubelet
# ... chờ hơn 1 phút, rồi cửa sổ 1:
kubectl get node w1 -o jsonpath='{.status.conditions[?(@.type=="Ready")]}'
kubectl get node w1 -o jsonpath='{.spec.taints}'
kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.renewTime}'
# hoàn tác (trên w1)
sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> lúc đầu w1 vẫn Ready; sau khoảng một phút (grace period mặc định 50 giây) STATUS chuyển NotReady; điều kiện Ready có status Unknown; danh sách taint có khoá <code>node.kubernetes.io/unreachable</code>; <code>renewTime</code> của Lease đứng yên (không đổi giữa hai lần đọc). Sau khi start lại, node về Ready. <strong>Đạt khi:</strong> bạn giải thích được vì sao ở bước đầu <code>kubectl</code> vẫn nói Ready.</p></div>
<p><strong>Thí nghiệm B — containerd chết (w2).</strong></p>
<pre><code class="language-bash"># trên w2
sudo systemctl stop containerd
sudo systemctl show kubelet -p ActiveState -p SubState
sudo journalctl -u kubelet --no-pager -n 20
# cửa sổ control plane
kubectl get node w2 -o jsonpath='{.status.conditions[?(@.type=="Ready")].message}'
# hoàn tác (trên w2)
sudo systemctl start containerd</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> kubelet vẫn <code>active (running)</code>; Ready có status False (không phải Unknown) và message nhắc runtime; journal kubelet có lỗi gọi socket containerd. <strong>Đạt khi:</strong> bạn chỉ ra được dòng lỗi ĐẦU TIÊN trong journal và nói đó là hậu quả hay nguyên nhân.</p></div>
<p><strong>Thí nghiệm C — áp lực đĩa mà không đầy đĩa (w2).</strong> Kubelet chỉ so "còn trống" với ngưỡng, nên ta đặt ngưỡng <em>cao hơn mức trống hiện tại một chút</em> (không dùng con số cực đoan như 95%). Nhưng áp lực sẽ KHÔNG tự hết cho tới khi bạn hoàn tác, nên kubelet sẽ liên tục đuổi pod người dùng trên w2 (và có thể cả pod hệ thống chạy trên đó). Vì vậy: <strong>drain w2 trước</strong> để nó gần như trống, và chỉ làm khi lệnh grep ở bước 1 không in gì.</p>
<pre><code class="language-bash"># cửa sổ control plane: dọn node trước (bài 3.3)
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
# trên w2
grep -n evictionHard /var/lib/kubelet/config.yaml     # PHẢI không in gì; nếu in ra thì DỪNG (xem bên dưới)
FREE=$(df -P /var/lib/kubelet | awk 'NR==2{print 100-$5+0}')   # % còn trống xấp xỉ
T=$((FREE+3))                                          # ngưỡng cao hơn mức trống 3 điểm %
echo "trống ~$FREE%, đặt ngưỡng $T%"
sudo cp /var/lib/kubelet/config.yaml /root/config.yaml.bak
sudo tee -a /var/lib/kubelet/config.yaml &gt;/dev/null &lt;&lt;EOF
evictionHard:
  memory.available: "100Mi"
  nodefs.available: "$T%"
  imagefs.available: "15%"
  nodefs.inodesFree: "5%"
  imagefs.inodesFree: "5%"
EOF
sudo systemctl restart kubelet
sudo systemctl is-active kubelet                       # phải in active
# cửa sổ control plane
kubectl get node w2 -o jsonpath='{.status.conditions[?(@.type=="DiskPressure")].status}'
kubectl get node w2 -o jsonpath='{.spec.taints}'
# hoàn tác (trên w2), rồi cho node nhận pod lại (control plane)
sudo cp /root/config.yaml.bak /var/lib/kubelet/config.yaml
sudo systemctl restart kubelet
kubectl uncordon w2</code></pre>
<p>Ba lưu ý. (1) Khối <code>evictionHard</code> ở trên khai lại năm ngưỡng mặc định và chỉ nâng <code>nodefs.available</code>, để các ngưỡng khác không bị về 0 (bẫy ở mục 6). (2) Nếu grep đã in ra một khối <code>evictionHard</code>, <strong>đừng nối thêm</strong>: một khoá YAML xuất hiện hai lần có thể làm kubelet không khởi động; hãy sửa trực tiếp giá trị <code>nodefs.available</code> trong khối cũ (và vẫn sao lưu trước). (3) Dòng <code>is-active</code> là lưới an toàn: nếu in ra <code>failed</code> hoặc <code>activating</code>, hoàn tác ngay bằng bản sao lưu.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> lệnh grep không in gì; sau khi restart, DiskPressure có status True và w2 có taint <code>node.kubernetes.io/disk-pressure</code>, nhưng Ready VẪN True. Pod người dùng trên w2 đã được drain từ đầu, nên bạn chỉ quan sát condition và taint, không mất tải. Sau khi hoàn tác, kubelet giữ trạng thái áp lực thêm một khoảng (<code>evictionPressureTransitionPeriod</code>, mặc định 5 phút) nên taint biến mất chậm. <strong>Đạt khi:</strong> bạn chứng minh được "Ready=True mà DiskPressure=True" bằng hai lệnh jsonpath.</p></div>

<h3>9. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p><strong>Đề (gợi ý 8 phút):</strong> "Node <code>w1</code> đang NotReady. Đưa nó về Ready, và bảo đảm kubelet tự chạy lại sau khi khởi động máy. Không được xoá node khỏi cụm."</p>
<pre><code class="language-bash">kubectl get nodes
kubectl describe node w1 | grep -A8 Conditions
ssh w1
sudo systemctl status kubelet --no-pager
sudo systemctl cat kubelet
sudo journalctl -u kubelet --no-pager -n 50
sudo systemctl enable --now kubelet
sudo systemctl is-enabled kubelet
exit
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> <code>describe</code> cho Ready=Unknown; <code>status</code> cho <code>inactive (dead)</code> (kubelet bị dừng/disable); sau <code>enable --now</code>, <code>is-enabled</code> in <code>enabled</code> và <code>get nodes</code> cho w1 Ready. <strong>Đạt khi:</strong> cả hai điều kiện đúng — Ready <em>và</em> enabled. Hai biến thể hay gặp ở mức đề thi: (1) kubelet bị dừng hoặc disable — chỉ cần <code>enable --now</code>; (2) kubelet <code>activating (auto-restart)</code> hoặc <code>status=203/EXEC</code> vì unit/drop-in <code>10-kubeadm.conf</code> trỏ tệp không tồn tại (sai đường dẫn binary hoặc <code>--config</code>) — chạy <code>systemctl cat kubelet</code> để thấy đường dẫn thật, kiểm <code>which kubelet</code> và <code>ls</code> tệp được trỏ, sửa drop-in, <code>sudo systemctl daemon-reload</code>, <code>sudo systemctl restart kubelet</code>. Bảng ở mục 3 liệt kê thêm các nguyên nhân khác (swap, <code>config.yaml</code> hỏng, đồng hồ lệch, sai endpoint apiserver). Đề cấm xoá node nên phải sửa tại chỗ; chỉ khi sửa không xong và đề cho phép mới tới <code>cordon</code>/<code>drain</code> rồi thay node (mục 4).</p></div>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<div class="note-ct"><p>Trên VPS của cuongthai.com không có node controller nào báo "NotReady" thay bạn: bạn biết có sự cố khi smoke-test sau deploy báo lỗi hay khi API trả 502. Việc "kiểm đĩa" là job dọn đĩa VPS chạy hằng tuần, và bài học 18/08/2026 (đĩa còn 1,8 GB) là bản thu nhỏ của DiskPressure. Dịch vụ (Docker, nginx) chạy dưới systemd nên <code>systemctl status</code> và <code>journalctl -u</code> bạn dùng hằng ngày chính là bộ công cụ của bài này. Cụm Kubernetes chỉ đáng khi bạn cần tự lành giữa nhiều máy; một VPS + Compose không có chuyện "node mất liên lạc" vì chỉ có một node.</p></div>

<h3>11. Ở công ty làm thế nào</h3>
<p>Cụm tự host của khách (ngân hàng, viễn thông) thường có <strong>runbook NotReady</strong> một trang: bước 1 chỉ-đọc (describe, systemctl, journalctl), bước 2 phân nhánh theo Ready True/False/Unknown, bước 3 chỉ ai được phép động tới node (thường qua change request). Cảnh báo dựng sẵn trên Prometheus: node không Ready kéo dài (số liệu <code>kube_node_status_condition</code> từ kube-state-metrics), đĩa còn dưới ngưỡng (<code>node_filesystem_avail_bytes</code> từ node_exporter), và chứng chỉ sắp hết hạn trước 30 ngày — đặt ngưỡng cảnh báo <em>trước</em> ngưỡng eviction để người trực xử lý trước khi kubelet đuổi pod (khoá <a href="/courses/observability-monitoring">observability-monitoring</a>). Intern DevOps tuần đầu thường được giao: đọc runbook, chạy các lệnh chỉ-đọc, ghi lại kết quả vào ticket; chưa ai bảo bạn khởi động lại kubelet production. Với cụm managed (EKS/GKE/AKS), nhà cung cấp lo control plane, còn node worker NotReady vẫn là việc của đội — thường sửa bằng thay node (xoá, để nhóm node tạo lại) hơn là vá tay.</p>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Node NotReady, bạn làm gì đầu tiên?"</strong> Mẫu: <code>kubectl describe node</code> xem Conditions: Ready là False hay Unknown, đọc message; rồi SSH vào node chạy <code>systemctl status kubelet</code> và <code>journalctl -u kubelet</code>. Đào sâu: <em>"False khác Unknown thế nào?"</em> — False là kubelet tự khai không khoẻ; Unknown là control plane không nghe được kubelet. Lỗi hay gặp: restart kubelet ngay, không đọc log.</p>
<p><strong>Cấp 1–2 năm — "Kubelet chạy mà node vẫn Unknown, nghĩ tới gì?"</strong> Mẫu: kubelet không nói được tới apiserver: mạng/tường lửa, hoặc chứng chỉ client hết hạn — journal có <code>Unauthorized</code>, apiserver có <code>x509: certificate has expired</code>. Đào sâu: <em>"Vì sao kubelet không tự xoay được?"</em> — thẻ đã hết hạn thì không xác thực để xin thẻ mới; phải cấp kubeconfig mới từ control plane. Lỗi hay gặp: chạy <code>kubeadm certs renew</code> trên control plane và tưởng worker cũng xong.</p>
<p><strong>Cấp 2–3 năm — "DiskPressure=True nhưng node vẫn Ready, vì sao đáng lo?"</strong> Mẫu: control plane gắn taint disk-pressure nên không xếp pod mới; kubelet thu dọn container chết và image không dùng, nếu chưa đủ thì đuổi pod (phase Failed, không xét PDB). Đào sâu: <em>"Vì sao đuổi pod không xét PDB, và pod có được tắt êm không?"</em> — mục tiêu là cứu node, không phải gián đoạn có kế hoạch như drain. Eviction cứng đuổi ngay (grace period 0); eviction mềm vẫn cho pod một grace period, tối đa <code>eviction-max-pod-grace-period</code>. Lỗi hay gặp: nghĩ chỉ NotReady mới nguy hiểm.</p>
<p><strong>Cấp 3+ năm — "Một lô node NotReady cùng lúc sau đêm cập nhật hệ điều hành. Xử lý thế nào?"</strong> Mẫu: xác định phạm vi và dừng lô cập nhật; so sánh node khoẻ với node hỏng ("cái gì vừa đổi"); đọc journal kubelet và dịch vụ nền; sửa trên MỘT node trước, ghi lại, rồi nhân rộng; nghĩ tới hạn chế tốc độ đuổi pod để không bão hoà các node còn lại. Đào sâu: <em>"Làm sao tránh lần sau?"</em> — cập nhật theo lô nhỏ, kênh canary, có kế hoạch quay lui. Lỗi hay gặp: sửa song song nhiều node khi chưa biết nguyên nhân. Phần điều phối sự cố sẽ học kỹ ở khoá incident-response.</p>

<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài tiếp: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 — Control plane hỏng</a> (khi chính apiserver mất), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Mạng hỏng</a> (CNI), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Log và chỉ số của cụm</a>.</li>
<li>Taint tự động và toleration 300 giây: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>. Đưa node ra có kế hoạch: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Đĩa, phân vùng, inode ở tầng Linux: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">linux-bash 14.3</a>; dọn bản phát hành cũ không làm đầy đĩa ở VPS: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">deploy-vps 1.5</a>.</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 10</h3>
<p>Thêm vào sổ tay gỡ lỗi (mốc 10) một trang "Node NotReady" gồm: ba thí nghiệm A/B/C ở mục 8 với dòng Conditions bạn thấy thật, dòng journal đầu tiên của mỗi lần, và lệnh hoàn tác. <strong>Đạt khi:</strong> người khác đọc trang đó phân biệt được Unknown/False/Ready-nhưng-DiskPressure.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại <code>node chay/cka-10-2-node-notready/04-chung-chi-kubelet.mjs</code> và đổi số ngày trong <code>capClient('kubelet-client-cu', ngay(-400), ngay(-35))</code> để chứng chỉ còn 10 ngày; quan sát <code>openssl verify</code>.</li>
<li>Sửa <code>kich-ban-node.yaml</code>: thêm một kịch bản Ready=Unknown mà <code>systemd</code> là <code>active/running</code>; chạy <code>02-phan-loai.mjs</code> xem nó trỏ tới tầng nào.</li>
<li>Sửa <code>anh-tren-node.yaml</code> sao cho đĩa dùng 83% và chạy <code>05-dia-va-gc.mjs</code>: kubelet có xoá image nào không? Vì sao?</li>
<li>Làm thí nghiệm A của mục 8 trên cụm của bạn và chép lại thời điểm Ready đổi sang Unknown.</li>
</ol><p><strong>Đạt khi:</strong> bạn dự đoán đúng kết quả bước 2 và 3 trước khi chạy, và giải thích được trong một câu vì sao ở bước 3 không có image nào bị xoá.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Node condition (điều kiện của node)</span><span class="v">Cặp loại/giá trị trong status.conditions: Ready, DiskPressure, MemoryPressure, PIDPressure, NetworkUnavailable.</span></div>
<div class="kv"><span class="k">Lease (hợp đồng thuê có hạn)</span><span class="v">Đối tượng nhỏ mỗi node trong kube-node-lease, được kubelet gia hạn như tiếng tim đập.</span></div>
<div class="kv"><span class="k">Node controller (bộ điều khiển node)</span><span class="v">Phần của kube-controller-manager đặt Ready=Unknown và gắn taint khi mất tiếng tim.</span></div>
<div class="kv"><span class="k">Grace period (thời gian chờ)</span><span class="v">node-monitor-grace-period: bao lâu không nghe kubelet thì coi là Unknown.</span></div>
<div class="kv"><span class="k">Eviction (đuổi pod)</span><span class="v">Kubelet tắt pod để cứu node khi tài nguyên cạn; pod bị đặt phase Failed.</span></div>
<div class="kv"><span class="k">Image GC (dọn image)</span><span class="v">Kubelet xoá image không dùng khi đĩa vượt ngưỡng cao, cho tới ngưỡng thấp.</span></div>
<div class="kv"><span class="k">PLEG (bộ theo dõi vòng đời pod)</span><span class="v">Phần kubelet theo dõi sự kiện container; "not healthy" thường là hệ quả runtime chậm.</span></div>
<div class="kv"><span class="k">Client certificate (chứng chỉ client)</span><span class="v">Thẻ kubelet đưa cho apiserver để chứng minh "tôi là system:node:tên".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ready có ba giá trị: True, False (kubelet tự khai), Unknown (control plane không nghe thấy) — mỗi giá trị dẫn tới một hướng gỡ lỗi khác.</li>
<li>Kubelet dừng cho Unknown sau grace period; containerd chết cho False kèm message; đĩa cạn không làm node NotReady.</li>
<li>Đọc journal: nguyên nhân là dòng lỗi ĐẦU TIÊN, dòng lặp lại phía sau là hậu quả.</li>
<li>Chứng chỉ client của kubelet hết hạn: kubelet im lặng với control plane; sửa bằng kubeconfig mới từ control plane, không đụng tới CA.</li>
<li>DiskPressure/MemoryPressure làm node gắn taint NoSchedule và bị thu dọn/đuổi pod, nhưng Ready vẫn True; đuổi pod không xét PDB (cứng: grace 0; mềm: grace tối đa <code>eviction-max-pod-grace-period</code>).</li>
<li>Đặt cảnh báo node, đĩa và chứng chỉ trước ngưỡng kubelet ra tay.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Nodes</span><span class="lc-sub">Trang chính thức: condition, Lease, node controller và taint tự động khi node mất liên lạc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Tín hiệu, ngưỡng mặc định, thu dọn cấp node và hành vi đuổi pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm</span><span class="lc-sub">Có mục "Kubelet client certificate rotation fails" với các bước sửa.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Kiểm hạn và gia hạn chứng chỉ của control plane.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Xem node, đọc log thành phần.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại (có vụ Datadog 2023).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Broken control plane: a typo in a static pod manifest, a dead apiserver, crictl to the rescue|||10.3 — Control plane hỏng: gõ sai manifest static pod, apiserver chết, crictl ra tay",
      slug: "cka-10-3-control-plane-hong",
      type: "LESSON",
      isFreePreview: true,
      description: "Cứu control plane khi kubectl câm: đi từ dưới lên (kubelet, etcd, apiserver), đọc container đã chết bằng crictl, sửa manifest static pod an toàn, nhận ra scheduler/controller-manager chết qua triệu chứng im lặng — kèm mô phỏng 5 chặng, demo openssl thật và tác vụ kiểu CKA.",
      // tiêu đề Gemini đề xuất (chưa dùng): 10.3 — Broken control plane: a manifest typo, a dead apiserver, crictl to the rescue|||10.3 — Control plane hỏng: gõ sai manifest, apiserver chết, crictl ra tay
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Broken control plane</span>
<h2>A broken control plane: one mistyped word in a manifest kills the apiserver, kubectl goes silent — and you rescue the cluster with crictl, not kubectl</h2>
<p class="lead">When kube-apiserver dies, every <code>kubectl</code> command is useless — exactly when you need it most. This lesson teaches you to go straight onto the control plane node: find which component is broken, read the log of a dead container with <code>crictl</code>, fix the static pod manifest, wait for the kubelet to rebuild it, and verify. It also teaches you to recognise a dead scheduler or controller-manager from their silent symptoms.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-3-control-plane-hong/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-3-control-plane-hong/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet, CRI and static pods</a>: the control plane of a kubeadm cluster is four YAML files in <code>/etc/kubernetes/manifests</code> (etcd, kube-apiserver, kube-controller-manager, kube-scheduler) that the kubelet reads and runs; <code>crictl</code> is the "docker command" of a node. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> gave the debugging tree (kubectl → node → control plane → network) and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> handled NotReady nodes. This lesson is the "control plane" branch of that tree, turned into a complete rescue session.</p></div>
<p>Everyday analogy: the building's management office has four <strong>job sheets</strong> pinned on a board (four manifests). The floor manager (the kubelet) reads each sheet and hires someone to do the job: the front desk (apiserver), the safe with the master ledger (etcd), the room allocator (scheduler), the patrolling supervisors (controller-manager). If someone mistypes one word on the front desk's job sheet, the floor manager cannot hire a receptionist — and because the front desk is closed you <em>cannot phone anyone to ask what happened</em> (kubectl is silent). You have to walk up to the floor, read the sheet and read the manager's logbook (journalctl, crictl). That is this whole lesson.</p>
<p>The lesson goes deeper on four things: (1) what to look at, and in what order, when kubectl does not answer; (2) <code>crictl ps -a</code> and <code>crictl logs</code> to read even dead containers; (3) fixing a manifest safely and waiting for the kubelet to recreate the pod; (4) what a dead scheduler or controller-manager <em>looks like</em> — because they die very quietly.</p>

<h3>2. The dependency ladder: kubelet → etcd → apiserver → scheduler and controller-manager</h3>
<p>The first thing to learn is "who needs whom". A failure on a lower rung makes every rung above it <em>look</em> broken, so you always check from the bottom up:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + containerd (bottom)</div><div class="lz-nsub">Two systemd services on the node. Without them no container runs, including the four control plane components. Lesson 10.2 handles this level.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">The master ledger. The apiserver is the only one reading and writing it; if etcd is dead the apiserver has nowhere to store anything. How to test this rung yourself: section 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver</div><div class="lz-nsub">The single front desk. If it is dead, kubectl, the scheduler, the controller-manager and the reporting half of the kubelet all lose their road.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler and kube-controller-manager</div><div class="lz-nsub">Two components that use the apiserver to do their work. When they die kubectl still works fine — which is what makes them dangerous: nobody reports an error.</div></div></div>
</div>
<p>Why does the order matter? If the apiserver will not start, you can spend half an hour reading its log while the real cause is that etcd will not start (the apiserver is only a victim). Rule: <strong>check bottom-up, stop at the first broken rung, fix that rung, then go on</strong>. The order also matches the boot order drawn in lesson 1.5.</p>

<h3>3. kubectl does not answer: walk up to the floor and look</h3>
<p>Four steps, in order. You know the first from lesson 10.1; the next ones are this lesson's job.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the error verbatim</span><span class="lz-d">"connection refused" to port 6443 = nobody is listening (the process is dead) ≠ "timeout" = something blocks the road. Copy the exact sentence; do not translate it in your head. If the error is <code>x509: certificate has expired</code> or <code>Unauthorized</code>, the apiserver is still ALIVE (it is answering you, just refusing): that is a certificate/kubeconfig problem, not a dead control plane — do not open a manifest, go to <code>kubeadm certs check-expiration</code> (lesson 5.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">SSH to the control plane node</span><span class="lz-d">kubectl from your laptop only goes through the apiserver. From now on all evidence is on the node: services, files, containers, logs.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run in order: services → files → containers → ports → logs</span><span class="lz-d">One read-only script shows all seven layers in a single run (below).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick ONE suspect, write the hypothesis</span><span class="lz-d">For example "apiserver exits because of an unknown flag". Only with a hypothesis do you open a manifest.</span></div>
</div>
<p>The script <code>chan-doan-cp.sh</code> (in the lesson folder) collects those read-only commands. It <strong>changes nothing</strong>, so it is safe to run any number of times:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run ON THE CONTROL PLANE NODE when kubectl does not answer. READ-ONLY — changes nothing.
echo "== 1. are kubelet and containerd running?"; systemctl is-active kubelet containerd
echo "== 2. static pod manifests (all 4 files? when last modified?)"; ls -l --time-style=full-iso /etc/kubernetes/manifests
echo "== 3. control plane containers, including exited ones"
sudo crictl ps -a | grep -E 'NAME|etcd|kube-(apiserver|scheduler|controller-manager)'
echo "== 4. who is listening? (etcd 2379/2380, apiserver 6443, controller-manager 10257, scheduler 10259)"
sudo ss -ltnp | grep -E ':(2379|2380|6443|10257|10259) '
echo "== 5. what the kubelet said about static pods in the last 10 minutes"
sudo journalctl -u kubelet --no-pager --since "10 min ago" | grep -iE 'manifest|static|pull|apiserver|scheduler|etcd' | tail -n 30
echo "== 6. what the apiserver says about itself (if still listening)"
curl -sk "https://127.0.0.1:6443/livez?verbose" | head -n 40
echo "== 7. clock and certificate expiry"; date; sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control plane node you should see:</strong> section 1 prints <code>active</code> for both kubelet and containerd (anything else means go back to lesson 10.2); section 2 lists all four files <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code> — a file with a recent modification time is the first suspect; section 3 shows each component as <code>Running</code> or <code>Exited</code>; section 4 shows which ports have a listener. <strong>Done when:</strong> you can write one sentence "component X on rung Y is broken, the evidence is Z" before opening any manifest.</p></div>
<p><strong>Testing rung 2 (etcd) yourself when the apiserver is dead.</strong> The script above only tells you whether the etcd container is <code>Running</code> or <code>Exited</code>; it never asks etcd "are you healthy?". Three extra read-only commands (change the paths if your cluster keeps its certificates elsewhere):</p>
<pre><code class="language-bash">sudo crictl ps -a --name etcd                                                  <span class="tok-comment"># Running or Exited? is ATTEMPT growing?</span>
sudo crictl logs --tail=30 $(sudo crictl ps -a --name etcd -q | head -n 1)     <span class="tok-comment"># certificate and bind errors are read here</span>
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<p>How to read it: the etcd <code>crictl logs</code> is where etcd says plainly why it will not start. A line with <code>no such file or directory</code> plus a <code>.crt</code>/<code>.key</code> path = a wrong certificate path (the <code>--cert-file</code>, <code>--key-file</code>, <code>--trusted-ca-file</code> flags or the hostPath in <code>etcd.yaml</code>). A line with <code>address already in use</code> or <code>cannot assign requested address</code> = a wrong <code>--listen-client-urls</code> (port taken, or an IP that does not belong to the node). If <code>endpoint health</code> prints <code>is healthy</code>, etcd is not the culprit — go up to rung 3. If it prints <code>connection refused</code>, nothing listens at that address (not running, or a different port); a TLS error or <code>context deadline exceeded</code> means something listens but the certificate or the cluster has a problem. Exact wording depends on the version — read it verbatim. If the machine has no <code>etcdctl</code> and the etcd container is Running, you can usually run the same command inside the container with <code>sudo crictl exec</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your healthy control plane node you should see:</strong> <code>crictl ps -a --name etcd</code> has one row in <code>Running</code>; <code>endpoint health</code> prints one line like <code>https://127.0.0.1:2379 is healthy: successfully committed proposal: took = …</code>. <strong>Done when:</strong> you can answer "is etcd healthy?" with one command, not by inference from the apiserver being dead.</p></div>
<p>One tip that is easy to forget: a kubeadm control plane node has <code>/etc/kubernetes/admin.conf</code> (the admin kubeconfig). Once the apiserver is back you can check right there with <code>sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code>, without copying a kubeconfig to your laptop. Because that file is a master key to the cluster, keep it readable by root only (lesson 5.4 covers cluster-admin access).</p>

<h3>4. A static pod passes five stages — and each stage leaves evidence somewhere different</h3>
<p>What confuses beginners most is that the same outcome ("the apiserver will not come up") leaves evidence in different places depending on <em>which stage failed</em>. Understand these five stages and you know which tool to open:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Read the file</span><span class="lz-d">The kubelet reads the YAML. Bad syntax (tabs, indentation) means the file never becomes a Pod. Evidence: only in <code>journalctl -u kubelet</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Validate the Pod</span><span class="lz-d">The YAML reads fine but is not a valid Pod (<code>kind: Pods</code> with an extra s, or no <code>spec.containers</code>). Evidence: <code>crictl pods</code> is empty, no container; only in <code>journalctl -u kubelet</code>.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Pull the image</span><span class="lz-d">The sandbox may exist but the image cannot be pulled. Evidence: <code>crictl pods</code> sees it, <code>crictl ps -a</code> shows no container.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Start the process</span><span class="lz-d">The container is created, then exits at once because of an unknown flag or a missing file. Evidence: <code>crictl ps -a</code> shows Exited, <code>crictl logs</code> has the error sentence.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Healthy</span><span class="lz-d">The process runs but the probe fails or it cannot reach the component below it. The kubelet kills it and rebuilds it.</span></div>
</div>
<p>Now see it for real. The lesson folder has <code>tot/</code> (four trimmed manifests following the structure kubeadm typically generates — not real kubeadm output) and <code>hong/</code> (eight broken copies, each with <em>one</em> typo produced from the good file by <code>sed</code>). Program 01 reads those very files with js-yaml, runs each through the five stages and says where it stops. <strong>This is a simulation</strong>: rules follow the pages <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">Create static Pods</a> and <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">Pod lifecycle</a>; it <em>ignores</em> real image pulls, the real kubelet and waiting times; its "valid flags" list contains only flags present in the good file (not every Kubernetes flag). The <code>-</code>/<code>+</code> lines are the real difference between the good and broken files.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/static-pod/ và kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Bỏ qua: kéo ảnh thật, kubelet thật, chu kỳ quét tệp, thời gian chờ giữa các lần khởi động lại. Danh sách "cờ hợp lệ" chỉ gồm cờ có mặt trong tệp tốt cùng thành phần (KHÔNG phải toàn bộ cờ của Kubernetes).

tot/etcd.yaml: kind=Pod name=etcd cờ=15
tot/kube-apiserver.yaml: kind=Pod name=kube-apiserver cờ=17
tot/kube-controller-manager.yaml: kind=Pod name=kube-controller-manager cờ=12
tot/kube-scheduler.yaml: kind=Pod name=kube-scheduler cờ=5

== hong/apiserver-anh-sai.yaml (kube-apiserver)
   dừng ở chặng 3/5: kéo ảnh
   lỗi: ảnh registry.k8s.io/kube-apiserver:v1.37.O không có trong kho/ở node
   - image: registry.k8s.io/kube-apiserver:v1.37.0
   + image: registry.k8s.io/kube-apiserver:v1.37.O
   bạn sẽ thấy: sandbox (Pod) có thể đã tạo nhưng KHÔNG có container; trạng thái ErrImagePull rồi ImagePullBackOff
   lệnh đầu tiên: sudo crictl pods --name kube-apiserver   rồi   sudo journalctl -u kubelet | grep -i pull

== hong/apiserver-co-la.yaml (kube-apiserver)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: cờ --etcd-server lạ (bản tốt có cờ giống: --etcd-servers)
   - - --etcd-servers=https://127.0.0.1:2379
   + - --etcd-server=https://127.0.0.1:2379
   bạn sẽ thấy: container Exited ngay, cột ATTEMPT tăng dần; log nói unknown flag
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=20 &lt;ID đầu bảng&gt;

== hong/apiserver-etcd-cong.yaml (kube-apiserver)
   dừng ở chặng 5/5: khoẻ (probe/kết nối)
   lỗi: --etcd-servers trỏ 127.0.0.1:2397 nhưng etcd chỉ nghe ở 127.0.0.1:2379, 192.168.64.10:2379
   - - --etcd-servers=https://127.0.0.1:2379
   + - --etcd-servers=https://127.0.0.1:2397
   bạn sẽ thấy: tiến trình CHẠY được nhưng không nói chuyện được với etcd; probe /livez hoặc /readyz thất bại, kubelet giết rồi dựng lại; ATTEMPT tăng chậm hơn
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=30 &lt;ID&gt;  (tìm "connection refused" tới cổng etcd)

== hong/apiserver-hostpath.yaml (kube-apiserver)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: --client-ca-file=/etc/kubernetes/pki/ca.crt: hostPath /etc/kubernetes/pkii không có trên node; type DirectoryOrCreate khiến kubelet TẠO thư mục RỖNG → /etc/kubernetes/pki/ca.crt không tồn tại
   - hostPath: { path: /etc/kubernetes/pki, type: DirectoryOrCreate }
   + hostPath: { path: /etc/kubernetes/pkii, type: DirectoryOrCreate }
   bạn sẽ thấy: container Exited, ATTEMPT tăng; log nói không mở được tệp (no such file or directory)
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=20 &lt;ID&gt;

== hong/apiserver-thut-le.yaml
   dừng ở chặng 1/5: đọc tệp
   lỗi: YAML không đọc được: tab characters must not be used in indentation (dòng 19, cột 1)
   bạn sẽ thấy: chưa có container nào được tạo từ tệp này; bằng chứng chỉ nằm trong nhật ký của kubelet
   lệnh đầu tiên: sudo journalctl -u kubelet --no-pager -n 50   (tìm dòng nhắc tới tên tệp)

== hong/etcd-data-dir.yaml (etcd)
   KHÔNG dừng ở chặng nào — chạy xanh nhưng SAI ("lặng lẽ sai")
   lỗi: --data-dir=/var/lib/etcd2 không nằm dưới volumeMount nào
   - - --data-dir=/var/lib/etcd
   + - --data-dir=/var/lib/etcd2
   bạn sẽ thấy: KHÔNG có lỗi: etcd lên xanh, nhưng ghi vào lớp ghi của container và bắt đầu một cụm etcd TRỐNG — apiserver thấy cụm "sạch trơn"
   lệnh đầu tiên: so --data-dir với mountPath và hostPath trong CÙNG tệp; sudo ls -la /var/lib/etcd/member   (dữ liệu cũ còn đó, chưa ai đọc)

== hong/scheduler-kind-sai.yaml (kube-scheduler)
   dừng ở chặng 2/5: kiểm Pod
   lỗi: không phải Pod hợp lệ (kind=Pods, số container=1)
   - kind: Pod
   + kind: Pods
   bạn sẽ thấy: kubelet không dựng nổi Pod từ tệp: KHÔNG có sandbox (crictl pods trống), KHÔNG có container; bằng chứng chỉ nằm trong nhật ký kubelet
   lệnh đầu tiên: sudo crictl pods --name kube-scheduler   (trống)   rồi   sudo journalctl -u kubelet --no-pager -n 50   (tìm dòng nhắc tới tên tệp)

== hong/scheduler-kubeconfig.yaml (kube-scheduler)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: --kubeconfig=/etc/kubernetes/schedular.conf: không nằm dưới volumeMount nào → chỉ là hệ tệp của container
   - - --kubeconfig=/etc/kubernetes/scheduler.conf
   + - --kubeconfig=/etc/kubernetes/schedular.conf
   bạn sẽ thấy: container Exited, ATTEMPT tăng; log nói không mở được tệp (no such file or directory)
   lệnh đầu tiên: sudo crictl ps -a --name kube-scheduler   rồi   sudo crictl logs --tail=20 &lt;ID&gt;

Kiểm chứng: bản tốt đi qua cả 5 chặng không lỗi?
  tot/etcd.yaml: qua cả 5 chặng
  tot/kube-apiserver.yaml: qua cả 5 chặng
  tot/kube-controller-manager.yaml: qua cả 5 chặng
  tot/kube-scheduler.yaml: qua cả 5 chặng</div>
<p><em>English key to the output (the program prints Vietnamese): "dừng ở chặng N/5" = stops at stage N of 5; "lỗi" = error; "bạn sẽ thấy" = what you will see; "lệnh đầu tiên" = first command to run; "không phải Pod hợp lệ" = not a valid Pod; "số container" = number of containers; "trống" = empty; "KHÔNG dừng ở chặng nào — chạy xanh nhưng SAI" = it passes every stage yet is wrong; the last block confirms the four good files pass all five stages.</em></p>
<p>Read each case — each teaches one thing:</p>
<ul>
<li><strong>Tab indentation (stage 1).</strong> YAML forbids tab characters for indentation; js-yaml reports exactly line 19. With a real kubelet this file does not become a new Pod. What happens to the container <em>already running</em> from the previous version of the file depends on the kubelet version — write down what you see when you try it (section 10). One thing is certain: the evidence is in the kubelet journal, not in <code>crictl logs</code>.</li>
<li><strong><code>kind: Pods</code> with an extra s (stage 2).</strong> Unlike stage 1, the file <em>reads</em> (valid YAML syntax, js-yaml does not complain) but its content is not a Pod — the kubelet reads the file and then refuses to build a Pod (<code>kind</code> not recognised, or no <code>spec.containers</code>). Unlike stage 3 there is not even a sandbox — <code>crictl pods --name kube-scheduler</code> is empty and <code>crictl ps -a</code> has no row, so <code>crictl logs</code> is useless. The only evidence is in <code>journalctl -u kubelet</code>, on the line naming the manifest file. Tip: stages 1 and 2 leave the same "trace" (the kubelet journal only); tell them apart by reading the message — "cannot parse the YAML" differs from "not a valid Pod".</li>
<li><strong>Image <code>v1.37.O</code> (letter O instead of digit 0, stage 3).</strong> Human eyes barely tell them apart. The container is never created so <code>crictl logs</code> has nothing to read — that is why you must look at <code>crictl pods</code> and the kubelet journal.</li>
<li><strong>Flag <code>--etcd-server</code> missing the s (stage 4).</strong> The process prints an "unknown flag" error and exits. This is the case where <code>crictl logs</code> shines: the error is on the first line.</li>
<li><strong>hostPath <code>/etc/kubernetes/pkii</code> with an extra i (stage 4).</strong> The subtlest case: kubeadm manifests use <code>type: DirectoryOrCreate</code>, so when the directory does not exist the kubelet <em>creates an empty directory</em> instead of failing. The container is created normally, then exits because it cannot find <code>ca.crt</code>. If you only read the log you see "no such file" and go check the file on the node — it is still there, because it lives in <code>pki</code>, not <code>pkii</code>. You must compare the manifest to the real path.</li>
<li><strong>etcd port 2397 instead of 2379 (stage 5).</strong> The process lives but cannot talk to etcd. The probe fails, the kubelet kills it and rebuilds it, a slower loop than the unknown-flag case. The log says "connection refused" to a port — now remember to compare the port in the log with the port etcd really listens on.</li>
<li><strong>Scheduler kubeconfig <code>schedular.conf</code> (stage 4).</strong> Same family as the hostPath case: the path points at something that does not exist.</li>
<li><strong><code>--data-dir=/var/lib/etcd2</code> (silently wrong).</strong> No error at all. etcd starts green, writes data into the container's writable layer (no volume backs that directory) and begins an <em>empty</em> etcd cluster. The apiserver connects and sees a "blank" cluster: your Deployments and Secrets seem to have vanished. The real data still sits untouched in <code>/var/lib/etcd</code> on the node's disk — nobody is reading it. The fix is to set <code>--data-dir</code> back, and delete nothing. (Changing <code>--data-dir</code> <em>on purpose</em> is a step of the restore lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> — there the flag and the hostPath are changed together.)</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "etcd is up and green" and relaxing.</strong> The <code>--data-dir</code> case shows that a component can <em>run perfectly normally while doing the most dangerous wrong thing</em>. After any change to the etcd manifest, do not just look for "Running": check that <code>--data-dir</code>, <code>mountPath</code> and <code>hostPath.path</code> point at the same place, and recount objects you know must exist (for example <code>kubectl get ns</code>).</p></div>

<h3>5. crictl ps -a and crictl logs: reading even dead containers</h3>
<p>The <code>crictl</code> ↔ <code>docker</code> table is already in lesson 1.5; here we use it as an <strong>evidence-reading routine</strong>. Four commands for an "apiserver will not start" case:</p>
<pre><code class="language-bash">sudo crictl ps -a --name kube-apiserver           <span class="tok-comment"># -a: include exited containers</span>
sudo crictl logs --tail=30 &lt;ID&gt;                    <span class="tok-comment"># the ID comes from the first column above</span>
sudo crictl pods --name kube-apiserver            <span class="tok-comment"># did the sandbox (Pod) get created?</span>
sudo crictl inspect &lt;ID&gt; | grep -i exitcode        <span class="tok-comment"># exit code of the dead container</span></code></pre>
<p><strong>Before typing <code>crictl</code>:</strong> it needs root (<code>sudo</code>) and it must know the runtime endpoint. Check <code>cat /etc/crictl.yaml</code> — it should contain <code>runtime-endpoint: unix:///run/containerd/containerd.sock</code>; if not, type it once as <code>sudo crictl --runtime-endpoint unix:///run/containerd/containerd.sock ps -a</code>. A warning such as "runtime connect using default endpoints … deprecated" only means crictl guessed the endpoint because the config file is missing — it is <strong>not a cluster fault</strong> and the command carries on. A <code>permission denied</code> is usually a forgotten <code>sudo</code>; only an inability to reach the socket (<code>no such file or directory</code>, <code>connection refused</code>) makes containerd a suspect — then go back to lesson 10.2, and do not jump to "containerd is dead".</p>
<p>How to read <code>crictl ps -a</code>, using the three columns you need:</p>
<table><thead><tr><th>You see</th><th>Meaning</th><th>Next step</th></tr></thead><tbody>
<tr><td>No row at all for that component</td><td>The container was never created: stages 1–3 (file unreadable, not a valid Pod, image not pullable)</td><td><code>crictl pods</code>, then <code>journalctl -u kubelet</code></td></tr>
<tr><td>STATE <code>Exited</code>, the ATTEMPT column grows over time</td><td>The process exits, the kubelet rebuilds it, it exits again: stage 4</td><td><code>crictl logs</code> with the ID of the newest row (see CREATED); the error is usually in the first or last lines</td></tr>
<tr><td>STATE <code>Running</code> but ATTEMPT still slowly grows, apiserver still silent</td><td>Stage 5: alive but unhealthy, periodically killed by a probe</td><td><code>crictl logs</code>, look for "connection refused", "timeout", "x509"</td></tr>
<tr><td>STATE <code>Running</code>, ATTEMPT stable, port has a listener</td><td>This component is not the culprit</td><td>Go to the next rung of the dependency ladder</td></tr>
</tbody></table>
<p>Two important details. One: <strong>the container ID changes on every rebuild</strong>, so each time you fix something and the kubelet rebuilds, run <code>crictl ps -a</code> again to get the new ID. Two: the log of an exited container is still readable through <code>crictl logs</code> (the runtime keeps it), and the kubelet also writes it to files at <code>/var/log/pods/&lt;namespace&gt;_&lt;pod-name&gt;_&lt;uid&gt;/&lt;container-name&gt;/&lt;attempt&gt;.log</code>. When <code>crictl</code> is unusable you can still read those files with <code>tail</code>; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> covers log locations in depth.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no crictl) — on your control plane node you should see:</strong> after you break the cluster in section 10, <code>crictl ps -a --name kube-scheduler</code> has at least one row with STATE <code>Exited</code> and a growing ATTEMPT; <code>crictl logs</code> prints one error sentence saying a flag is not recognised. The exact columns and error wording depend on the crictl and Kubernetes versions — read the text verbatim instead of searching for one exact string. <strong>Done when:</strong> you can copy that error sentence and point to the line of the manifest it matches.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>kubectl logs</code> or <code>kubectl describe</code> on a dead apiserver.</strong> Both go <em>through</em> the apiserver, so at the very moment you need them they do not exist. With a dead apiserver your tools are <code>crictl</code>, <code>journalctl</code> and <code>ls /etc/kubernetes/manifests</code>. (Exception: if kubectl still works, the scheduler/controller-manager can be read with <code>kubectl -n kube-system logs</code>, see section 7.)</p></div>

<h3>6. Fix the manifest, wait for the kubelet to recreate it — and verify</h3>
<p>The kubelet watches the manifest directory: when a file changes it stops the old container and rebuilds it from the new content (lesson 1.5). The kubelet notices changes two ways: a periodic scan (<code>fileCheckFrequency</code>, default 20 seconds, in the <a href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">KubeletConfiguration</a>) and watching the file for changes (inotify), so the delay is at most about 20 seconds and often shorter — seeing the container change almost at once is normal. After saving you <em>watch</em> rather than type a restart command, and you do not wait blindly: in a second window run <code>watch sudo crictl ps -a --name kube-apiserver</code>. A six-step routine, each step with a reason:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Back up OUTSIDE the directory</span><span class="lz-d"><code>cp</code> the file to <code>/root/cp-backup/</code>. A copy left inside the manifest directory invites the kubelet to read it as one more Pod.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Change only ONE thing</span><span class="lz-d">Whatever the hypothesis, fix exactly that. If it still fails you know it was this step, not three simultaneous changes.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Save, then watch (up to ~20 seconds, possibly sooner)</span><span class="lz-d">The kubelet sees the file differ, stops the old container, builds a new one. Look with <code>watch sudo crictl ps -a --name …</code> instead of counting seconds.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Look at the NEW container</span><span class="lz-d"><code>crictl ps -a --name …</code> to get the new ID, read <code>crictl logs</code>. Repeat every few dozen seconds.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check real health</span><span class="lz-d"><code>curl -sk https://127.0.0.1:6443/readyz</code> then <code>kubectl get nodes</code>. "Container Running" is not "apiserver ready".</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Worse? Roll back</span><span class="lz-d">Copy the backup back and wait again. Write down what you tried.</span></div>
</div>
<pre><code class="language-bash">sudo mkdir -p /root/cp-backup
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/   <span class="tok-comment"># step 1</span>
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml                     <span class="tok-comment"># steps 2–3: change one thing, save</span>
sudo crictl ps -a --name kube-apiserver                                   <span class="tok-comment"># step 4: new ID, new STATE</span>
curl -sk https://127.0.0.1:6443/readyz; echo                              <span class="tok-comment"># step 5: expect: ok</span>
sudo diff /root/cp-backup/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml   <span class="tok-comment"># record exactly what changed</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your control plane node you should see:</strong> after the fix and the wait, <code>crictl ps -a --name kube-apiserver</code> shows a container with a different ID in STATE <code>Running</code>; the <code>curl</code> prints <code>ok</code>; <code>kubectl get nodes</code> returns the node list. If the new container is still Exited, the error in <code>crictl logs</code> has changed since last time — that is information: you fixed one error and met the next. <strong>Done when:</strong> <code>readyz</code> prints <code>ok</code> and <code>diff</code> shows only the change you meant to make.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving a backup <code>kube-apiserver.yaml.bak</code> inside <code>/etc/kubernetes/manifests</code>.</strong> According to the "static Pods" documentation the kubelet scans the whole directory; an extra file there may be read as another manifest, producing a duplicate Pod or confusing errors. Always keep backups outside the directory. And do not <code>kubectl delete pod</code> a control plane "mirror Pod" hoping to fix it (lesson 1.5): the kubelet recreates the mirror and the real container did not change.</p></div>
<p>Two things need patience. <strong>Back-off:</strong> when a container dies many times in a row the kubelet waits longer between rebuilds (Pod lifecycle docs: growing up to a maximum of 5 minutes), so if a fix does not come up immediately, watch <code>crictl ps -a</code> every 10–20 seconds before deciding the fix was wrong. <strong>The last-resort exit</strong> when you no longer remember what the original manifest looked like: <code>kubeadm init phase control-plane apiserver</code> (and <code>controller-manager</code>, <code>scheduler</code>, <code>all</code>) regenerates the manifest from kubeadm's configuration; remember to pass <code>--config</code> with the right cluster configuration file (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) and <code>diff</code> against your backup, since your hand-made customisations will be lost. Read <code>kubeadm init phase control-plane --help</code> on your machine for the exact flags of your version.</p>

<h3>7. A dead scheduler or controller-manager: the symptom is silence</h3>
<p>These two die far more <em>quietly</em> than the apiserver. When the apiserver dies kubectl errors at once; when the scheduler dies <code>kubectl</code> works perfectly and old pods keep serving users — until you deploy something new. Program 02 builds a table "which component is dead → what seven everyday actions do". <strong>This is a simulation</strong> — component roles follow <a href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">Cluster Architecture</a> and the <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a> reference; it ignores time, the apiserver cache, leader election and individual controllers. It keeps only three relations: who writes to etcd, who creates child objects, who writes <code>nodeName</code>.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — vai trò từng thành phần theo kubernetes.io/docs/concepts/architecture/ và trang tham chiếu kube-scheduler / kube-controller-manager.
Bỏ qua: thời gian, cache của apiserver, bầu leader nhiều bản, các controller riêng lẻ. Chỉ giữ ba quan hệ: ai ghi vào etcd, ai tạo đối tượng con, ai ghi nodeName.

### khoe — cả bốn thành phần control plane chạy
  A1 kubectl get nodes
      → chạy được; cột STATUS phản ánh đúng
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → ReplicaSet + 2 Pod được tạo → scheduler ghi nodeName → kubelet chạy container
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → ReplicaSet tạo pod thay → scheduler xếp → kubelet chạy
  A4 một worker mất mạng (kubelet im lặng)
      → sau thời gian chờ node controller đặt Ready=Unknown, gắn taint, pod bị đuổi và tạo lại chỗ khác
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu → scheduler xếp → kubelet chạy
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### scheduler-chet — kube-scheduler không chạy (manifest hỏng), apiserver và controller-manager bình thường
  A1 kubectl get nodes
      → chạy được; cột STATUS phản ánh đúng
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → ReplicaSet + 2 Pod được tạo → DỪNG: Pod Pending, spec.nodeName trống, KHÔNG có sự kiện FailedScheduling (chẳng ai thử xếp)
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → pod thay thế được TẠO nhưng Pending (không ai xếp chỗ)
  A4 một worker mất mạng (kubelet im lặng)
      → sau thời gian chờ node controller đặt Ready=Unknown, gắn taint, pod bị đuổi và tạo lại chỗ khác
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu và Pending mãi: không ai ghi nodeName
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### controller-manager-chet — kube-controller-manager không chạy, scheduler bình thường
  A1 kubectl get nodes
      → chạy được; nhưng STATUS node có thể CŨ — người cập nhật Ready/Unknown là node controller (nằm trong controller-manager)
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → DỪNG: không ai tạo ReplicaSet (Deployment controller nằm trong controller-manager); kubectl get deploy hiện 0/2 mãi
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → pod bị xoá rồi KHÔNG mọc lại (ReplicaSet controller không chạy); số bản chạy thấp hơn mong muốn mà không ai sửa
  A4 một worker mất mạng (kubelet im lặng)
      → node vẫn hiện Ready theo trạng thái cũ, không gắn taint, pod không bị đuổi (không có node controller)
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu → scheduler xếp → kubelet chạy
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### etcd-chet — etcd không chạy (cụm một control plane, không có thành viên etcd nào khác)
  A1 kubectl get nodes
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → cụm đứng yên: không ai ghi nhận được việc pod biến mất (mọi thay đổi đi qua apiserver → etcd); kubelet tự khởi động lại container theo restartPolicy nhưng chẳng ai tạo pod thay
  A4 một worker mất mạng (kubelet im lặng)
      → cụm đứng yên: không ai ghi nhận được node im lặng, và kubectl không xem được gì
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A7 tạo pod có sẵn spec.nodeName=worker1
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ

### apiserver-chet — kube-apiserver không chạy (cả lệnh kubectl lẫn mọi thành phần đều mất đường nói chuyện)
  A1 kubectl get nodes
      → LỖI: connection refused (không ai nghe cổng 6443)
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → LỖI: connection refused (không ai nghe cổng 6443)
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → cụm đứng yên: không ai ghi nhận được việc pod biến mất (mọi thay đổi đi qua apiserver → etcd); kubelet tự khởi động lại container theo restartPolicy nhưng chẳng ai tạo pod thay
  A4 một worker mất mạng (kubelet im lặng)
      → cụm đứng yên: không ai ghi nhận được node im lặng, và kubectl không xem được gì
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → LỖI: connection refused (không ai nghe cổng 6443)
  A7 tạo pod có sẵn spec.nodeName=worker1
      → LỖI: connection refused (không ai nghe cổng 6443)
</div>
<p><em>English key to the output: each "###" block is one scenario (khoe = healthy, scheduler-chet = scheduler dead, controller-manager-chet = controller-manager dead, etcd-chet = etcd dead, apiserver-chet = apiserver dead); A1–A7 are the seven actions; "→" gives the simulated result; "cụm đứng yên" = the cluster stands still.</em></p>
<p>Distilled into a recognition table — what you pin on the runbook:</p>
<table><thead><tr><th>Symptom you see</th><th>Suspect</th><th>What distinguishes it</th></tr></thead><tbody>
<tr><td>New Pods Pending forever, <code>kubectl describe pod</code> shows an <strong>empty</strong> Events section</td><td>kube-scheduler</td><td>If the scheduler is alive but cannot place the pod, Events has a <code>FailedScheduling</code> line giving the reason (not enough CPU, taint…). No event at all = nobody tried.</td></tr>
<tr><td>Create a Deployment: <code>READY 0/2</code> and <strong>no ReplicaSet</strong></td><td>kube-controller-manager</td><td>The Deployment controller lives there. If the ReplicaSet exists but Pods do not, the same suspect.</td></tr>
<tr><td>Delete a pod of a Deployment, it does not come back</td><td>kube-controller-manager</td><td>The ReplicaSet reconcile loop is not running.</td></tr>
<tr><td>A worker lost its network but STATUS stays <code>Ready</code> unusually long, pods are not evicted</td><td>kube-controller-manager</td><td>The node controller (sets Unknown, adds taints — lesson 10.2) lives there.</td></tr>
<tr><td>A "bare" Pod with a hand-set <code>spec.nodeName</code> runs, while ordinary Pods stay Pending</td><td>An ELIMINATION test: apiserver, etcd and kubelet are fine ⇒ suspicion narrows to kube-scheduler</td><td>Setting <code>nodeName</code> by hand bypasses the scheduler, so it running only shows the rest of the path is alive — it does <strong>not</strong> prove the scheduler is broken. Conclude only after combining it with empty Events, the <code>kube-scheduler</code> mirror Pod not <code>Running</code>, and a Lease that is no longer renewed.</td></tr>
<tr><td>Every kubectl command fails, "refused"</td><td>kube-apiserver</td><td>Sections 3–6.</td></tr>
<tr><td>Every kubectl command fails with 5xx/timeout, <code>readyz?verbose</code> shows <code>[-]etcd failed</code></td><td>etcd (or the path to etcd)</td><td>The apiserver is alive, saying "I have no ledger".</td></tr>
<tr><td>kubectl "refused"; <code>crictl ps -a --name etcd</code> shows etcd <code>Exited</code> (or no row), the apiserver is not ready or is rebuilt periodically</td><td>etcd cannot start (wrong certificate path, wrong <code>--listen-client-urls</code>…)</td><td>The <em>etcd</em> <code>crictl logs</code> states the certificate or bind error; <code>etcdctl endpoint health</code> fails (section 3). Fix etcd first; the apiserver is the victim and will come up on its own.</td></tr>
</tbody></table>
<p>When kubectl still works, you check these two components with four commands:</p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l tier=control-plane -o wide    <span class="tok-comment"># mirror Pods of the 4 components</span>
kubectl -n kube-system get lease                                  <span class="tok-comment"># has kube-scheduler and kube-controller-manager</span>
kubectl -n kube-system get lease kube-scheduler -o jsonpath='{.spec.holderIdentity}{"&#92;n"}'
kubectl -n kube-system logs kube-scheduler-&lt;node-name&gt; --tail=30   <span class="tok-comment"># log via the apiserver (works while it is alive)</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> four mirror Pods named like <code>kube-scheduler-&lt;node name&gt;</code>… with STATUS <code>Running</code> when the cluster is healthy; two Leases <code>kube-scheduler</code> and <code>kube-controller-manager</code> in <code>kube-system</code>, the HOLDER column showing a node name plus an identifier string; the Lease is still being renewed so <code>renewTime</code> (see it with <code>kubectl get lease … -o yaml</code>) is close to the current time. When the scheduler is really dead its Lease is <em>no longer renewed</em> — a signal well worth putting in an alert. <strong>Done when:</strong> you can name the node that holds the scheduler's Lease.</p></div>
<p><strong>Leader election</strong> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>): in an HA cluster there are several schedulers, but only one holds the Lease and works while the others stand by. So one dead copy in a three-control-plane cluster gives users <em>no symptom at all</em> — only "no standby left". That is why alerts should watch each component's state instead of waiting for user complaints.</p>
<p>The command <code>kubectl get componentstatuses</code> (<code>cs</code>) used to be the way to "see control plane health" but has been marked deprecated since Kubernetes 1.19 — do not rely on it; use <code>get --raw='/readyz?verbose'</code> for the apiserver and mirror Pods/Leases as above for the other two.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Pod is Pending so the cluster must be full".</strong> Pending has two completely different families. Family A: the scheduler is alive but finds no node — Events has <code>FailedScheduling</code> with a reason. Family B: the scheduler is dead — Events is empty. Someone who cannot tell them apart will add nodes (costing money) when one word in <code>kube-scheduler.yaml</code> needed fixing. The first question is always: "What do the pod's Events say?"</p></div>

<h3>8. Certificates and etcd: two more silent causes on the lower rungs</h3>
<p>Chapter 5 taught certificates (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>) and renewal (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>); here we only view them as <em>causes of a control plane container refusing to start</em>. Program 03 uses <strong>real openssl 4.1.0</strong> to build a small CA and an apiserver certificate with a full SAN (Subject Alternative Name — the list of names/IPs a certificate may stand for), then reproduces three common failures. This is not any cluster's certificate; the program creates it in <code>tmp/</code> at run time:</p>
<div class="out">THẬT (openssl OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)) — CA và chứng chỉ do chương trình dựng ngay bây giờ trong tmp/, KHÔNG phải chứng chỉ của cụm nào.

--- Lỗi 1: khoá và chứng chỉ không cùng một cặp ---
Bình thường (sau khi cấp):
  dấu vân tay khoá công khai trong CHỨNG CHỈ : 33becbb4ef701248
  dấu vân tay khoá công khai suy từ TỆP KHOÁ : 33becbb4ef701248   → KHỚP
Sau khi ai đó chạy lại genrsa đè lên apiserver.key mà quên cấp lại chứng chỉ:
  dấu vân tay trong CHỨNG CHỈ : 33becbb4ef701248
  dấu vân tay suy từ TỆP KHOÁ : ca8e30a65edb071f   → LỆCH ⇒ máy chủ TLS dùng cặp này sẽ không khởi động được

--- Lỗi 2: IP của máy không có trong SAN ---
$ openssl x509 -in apiserver.crt -noout -ext subjectAltName
X509v3 Subject Alternative Name: 
    DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:cp1, IP Address:10.96.0.1, IP Address:192.168.64.10
[exit 0]
$ openssl verify -CAfile ca.crt -verify_ip 192.168.64.10 apiserver.crt
apiserver.crt: OK
[exit 0]
$ openssl verify -CAfile ca.crt -verify_ip 192.168.64.11 apiserver.crt   # máy đổi sang IP mới
CN=kube-apiserver
error 64 at 0 depth lookup: IP address mismatch
error apiserver.crt: verification failed
[exit 2]

--- Lỗi 3: sắp hết hạn (chứng chỉ này cấp 365 ngày, giống mặc định chứng chỉ client của kubeadm) ---
$ openssl x509 -in apiserver.crt -noout -enddate
notAfter=Dec 10 16:31:57 2027 GMT   (phụ thuộc ngày chạy — một lần chạy)
$ openssl x509 -in apiserver.crt -noout -checkend 2592000   # còn hạn tối thiểu 30 ngày?
Certificate will not expire
[exit 0]
$ openssl x509 -in apiserver.crt -noout -checkend 34560000   # còn hạn tối thiểu 400 ngày?
Certificate will expire
[exit 1]</div>
<p><em>English key to the output: "KHỚP" = match, "LỆCH" = mismatch; error 1 compares public-key fingerprints of certificate and key; error 2 verifies the IP against the SAN (<code>IP address mismatch</code> is openssl's own message); error 3 shows <code>-checkend</code> (exit 0 = still valid for that long, exit 1 = will expire). The end date depends on the day it was run — one run.</em></p>
<ul>
<li><strong>Key and certificate are not a pair.</strong> The two public-key "fingerprints" must be equal; after someone re-runs <code>genrsa</code> over <code>apiserver.key</code> (often during a "manual renewal") they differ. A TLS server written in Go (like the Kubernetes components) refuses to load such a pair — the apiserver exits at startup and its log mentions the key mismatch. Use <code>kubeadm certs renew</code> (lesson 5.2) instead of swapping files by hand.</li>
<li><strong>IP missing from the SAN.</strong> The machine moves to a new IP (DHCP changed, node re-addressed) while the certificate only lists the old IP: <code>openssl verify -verify_ip</code> reports <code>IP address mismatch</code>, and kubectl reports x509 "valid for … not …". That is why lesson 2.5 stresses setting <code>--control-plane-endpoint</code> and SANs correctly from day one.</li>
<li><strong>About to expire.</strong> <code>-checkend N</code> exits 0 if the certificate stays valid for at least N more seconds, 1 if not. A cron running this daily and pushing the result to monitoring is the cheapest alert you can build. In a kubeadm cluster, <code>kubeadm certs check-expiration</code> does that for the control plane certificates.</li>
</ul>
<p>Honest note: program 03 proves the <em>detection mechanism</em> with openssl; the exact apiserver log wording for each error depends on the version, so read it verbatim on your cluster.</p>

<h3>9. Two real stories — and what no mechanism can stop</h3>
<div class="callout ok"><p><strong>Reddit "Pi-Day", 14/03/2023.</strong> According to the k8s.af catalogue, Reddit's team upgraded a cluster from 1.23 to 1.24, and that version dropped the label <code>node-role.kubernetes.io/master</code>; their Calico configuration relied on that label and so selected the wrong things. Read the original article for details and consequences; the lesson at a safely stated level: <strong>a seemingly small change in the control plane (a label name, a flag, a path) can break things very far from it</strong>, and the question that saves you while debugging is "what just changed?" (lesson 10.1, section 6).</p></div>
<div class="callout ok"><p><strong>cuongthai.com itself, 18/08/2026.</strong> The backend image was built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine): build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. The lesson drawn: "a green build does not mean the image runs", so a check was added before pushing. On the control plane it is the same disease: <strong>"the file saved successfully" does not mean the apiserver came up</strong> — which is why step 5 of section 6 (check <code>readyz</code>) is your check.</p></div>
<p>Ask the direct question: <strong>on a self-managed cluster, which mechanisms stop a typo in a control plane manifest, and which do not?</strong></p>
<table><thead><tr><th>Mechanism</th><th>Stops it (or only softens it)?</th><th>Why</th></tr></thead><tbody>
<tr><td>Admission webhooks, ValidatingAdmissionPolicy</td><td><strong>No</strong></td><td>They check objects passing through the apiserver. A static pod is read by the kubelet straight from disk — by the time the container runs, the apiserver (if any) only sees the mirror. And if the apiserver is the broken piece, there is no gate left to check anything.</td></tr>
<tr><td>RBAC</td><td><strong>No</strong></td><td>RBAC authorises API calls; permission to edit a file on the node is operating-system root.</td></tr>
<tr><td>kubeadm configuration in Git + changes through a process</td><td><strong>Reduces it</strong></td><td>Someone else reads the diff before it is applied; history allows rollback (lesson 2.4).</td></tr>
<tr><td>Automated checks like program 01 (read the YAML, compare with the good file, check paths)</td><td><strong>Reduces it</strong></td><td>Catches typos, hostPaths and unknown flags <em>before</em> the file reaches the node.</td></tr>
<tr><td>HA control plane, change one node at a time</td><td><strong>Limits damage</strong></td><td>A typo on one node kills one apiserver; the others serve through the load balancer (lesson 2.5). Change the second node only after the first is verified.</td></tr>
<tr><td>Regular etcd backups (lesson 4.2)</td><td><strong>Rescues the aftermath</strong></td><td>Does not prevent the error, but makes the "silently wrong <code>--data-dir</code>" case less frightening.</td></tr>
</tbody></table>
<p>How to read the middle column: "No" means the mechanism <em>stands in the wrong place</em> and never gets a chance to intervene; "Reduces it", "Limits damage" and "Rescues the aftermath" are three different degrees of softening, not stopping. Take RBAC: RBAC only decides who may <em>call the API</em> (like <code>kubectl delete …</code>), while <code>sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml</code> is the <em>operating-system</em> root user editing a file on disk — that command never passes through the apiserver, so RBAC is not present to refuse it.</p>
<p>The attacker's corner, in one sentence: because the kubelet runs every file in the manifest directory without going through the apiserver's gates, <strong>write access to that directory equals the ability to run arbitrary code on the node</strong> — so root on a control plane node must be very narrow, as lesson 1.5 stated.</p>

<h3>10. Step-by-step run (on your 3 virtual machines)</h3>
<p>You need the 3-VM cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>. <strong>Only on your own lab cluster</strong> — these experiments deliberately kill components. Each experiment has <em>three beats</em>: predict first (write it down), do it, compare.</p>
<p><strong>Experiment A — break the scheduler (low risk, kubectl stays alive).</strong> Before you start, write your prediction: "What state will a new Pod be in? What is in Events? Do old Pods keep running?"</p>
<pre><code class="language-bash"># On the control plane node of your 3 VMs (NEVER on anyone's real cluster). Syntax checked, not run on a cluster.
sudo mkdir -p /root/cp-backup
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml   # backup OUTSIDE the manifests directory
sudo sed -i 's#--bind-address=127.0.0.1#--bind-adress=127.0.0.1#' /etc/kubernetes/manifests/kube-scheduler.yaml
grep -n 'bind-ad' /etc/kubernetes/manifests/kube-scheduler.yaml                              # you see the mistyped line</code></pre>
<pre><code class="language-bash"># then, on your laptop (kubectl is alive because the apiserver was not touched):
kubectl create deployment thu --image=nginx:1.27 --replicas=2
kubectl get pods -l app=thu -o wide
kubectl describe pod -l app=thu | sed -n '/^Events/,$p'
kubectl -n kube-system get pods -l component=kube-scheduler</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> the two pods of Deployment <code>thu</code> in STATUS <code>Pending</code>, the NODE column <code>&lt;none&gt;</code>; the <code>Events</code> section empty (or without any <code>Scheduled</code>/<code>FailedScheduling</code> line); pods of older Deployments still <code>Running</code>. On the node, <code>crictl ps -a --name kube-scheduler</code> shows Exited with a growing ATTEMPT, and <code>crictl logs</code> says the flag <code>--bind-adress</code> is not recognised. <strong>Done when:</strong> you can say why the old pods are unaffected and why Events is empty.</p></div>
<pre><code class="language-bash"># fix: copy the backup back, wait for the kubelet to rebuild (usually under 20 seconds; longer if it is in back-off)
sudo cp /root/cp-backup/kube-scheduler.yaml /etc/kubernetes/manifests/kube-scheduler.yaml
watch sudo crictl ps -a --name kube-scheduler  # Ctrl-C once a new container is Running
kubectl get pods -l app=thu -o wide            # the Pending pods should get placed
kubectl delete deployment thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> after the fix, the new scheduler container in STATE <code>Running</code>; the two <code>thu</code> pods move from <code>Pending</code> to <code>Running</code> on the workers without being recreated; a <code>Scheduled</code> event appears. <strong>Done when:</strong> both pods are Running and you can explain why they were placed right after the scheduler came back (it sees pods without a nodeName and processes them).</p></div>
<p><strong>Experiment B — break the apiserver with a wrong etcd port (kubectl dies, you only have the node).</strong> Predict first: "What does kubectl say? What does crictl ps -a show? Does ATTEMPT grow fast or slowly compared with the unknown-flag case?"</p>
<pre><code class="language-bash">sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml        # confirm exactly one line
sudo sed -i 's#127.0.0.1:2379#127.0.0.1:2397#' /etc/kubernetes/manifests/kube-apiserver.yaml
watch sudo crictl ps -a --name kube-apiserver                                    # see the real rhythm; Ctrl-C to leave
sudo crictl logs --tail=20 $(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo bash chan-doan-cp.sh                                                        # the read-only script of section 3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> on the laptop <code>kubectl get nodes</code> reports a connection error (refused, or timeout/5xx at some moments — depending on what state the apiserver is in); on the node, kube-apiserver has several containers, the newest Exited or Running but periodically rebuilt; <code>crictl logs</code> has a connection error line to <code>127.0.0.1:2397</code>; etcd (<code>crictl ps -a --name etcd</code>) is still <code>Running</code> — proving the culprit is not etcd. <strong>Done when:</strong> you point to the wrong port in the log and compare it with the port etcd really listens on (<code>ss -ltnp | grep etcd</code> or the <code>--listen-client-urls</code> flag in <code>etcd.yaml</code>).</p></div>
<pre><code class="language-bash"># fix: copy the original back
sudo cp /root/cp-backup/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml
watch sudo crictl ps -a --name kube-apiserver  # Ctrl-C once the new container is Running
curl -sk https://127.0.0.1:6443/readyz; echo    # expect: ok
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3-VM cluster you should see:</strong> the new apiserver container Running, <code>readyz</code> printing <code>ok</code>, <code>kubectl get nodes</code> listing three Ready nodes. If the fix does not come up immediately, remember the back-off in section 6. <strong>Done when:</strong> <code>kubectl get nodes</code> answers from the laptop and <code>diff</code> between the backup and the current file is empty.</p></div>
<p><strong>Experiment C (optional, for your own discovery) — tab indentation.</strong> Do it with <code>kube-scheduler.yaml</code>, replacing one leading space of a flag line with a tab character. Before you start, guess: "Is the running scheduler container stopped? Does <code>crictl ps -a</code> show a new container? What does the kubelet journal say?" Record exactly what you see together with your Kubernetes version — the kubelet's behaviour for a running pod whose file becomes syntactically invalid depends on the version, and your notes are better data than any guess. Restore from the backup as above.</p>

<h3>11. Exam-style tasks (self-written practice tasks — not real exam questions)</h3>
<p>The CKA v1.37 curriculum gives 30% to troubleshooting, and "cluster components" are part of it (note: the curriculum does not list each scenario below individually). Two practice tasks:</p>
<p><strong>Task 1 (about 6 minutes).</strong> A colleague just edited a file in <code>/etc/kubernetes/manifests</code> on the control plane node. Since then every new Pod is <code>Pending</code>, kubectl still answers, and old Pods keep running. Find and fix the cause.</p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l tier=control-plane                 # which mirror Pod looks odd?
kubectl describe pod &lt;pending-pod&gt; | sed -n '/^Events/,$p'          # Events empty → suspect the scheduler
# SSH to the control plane node:
ls -l --time-style=full-iso /etc/kubernetes/manifests                  # which file was modified recently?
sudo crictl ps -a --name kube-scheduler
sudo crictl logs --tail=20 &lt;ID&gt;                                      # what does the error say?
sudo diff /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml   # if you have a backup
# fix exactly one thing, save, wait, then:
kubectl get pods -o wide                                               # Pending → Running</code></pre>
<p><strong>Task 2 (about 8 minutes).</strong> <code>kubectl get nodes</code> reports connection refused on port 6443. You only have a shell on the control plane node. Bring the apiserver to a ready state and prove it with one command.</p>
<pre><code class="language-bash">systemctl is-active kubelet containerd                                 # is rung 1 fine?
sudo crictl ps -a | grep -E 'NAME|etcd|kube-apiserver'                 # etcd Running? apiserver Exited?
sudo crictl logs --tail=30 $(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo journalctl -u kubelet --no-pager --since "10 min ago" | grep -i apiserver | tail -n 20   # if there is no container
# fix ONE thing in /etc/kubernetes/manifests/kube-apiserver.yaml, wait, then:
curl -sk https://127.0.0.1:6443/readyz; echo
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> task 1 ends when the Pending pods turn Running; task 2 ends when <code>readyz</code> prints <code>ok</code> and <code>get nodes</code> lists the nodes. <strong>Done when:</strong> each task finishes within the suggested time <em>and</em> you can cross out one line "hypothesis → evidence → single change".</p></div>

<h3>12. For cuongthai.com: how is this done today, and when is it worth it</h3>
<p>cuongthai.com runs on one VPS with Docker Compose — no control plane, no static pods. The equivalent lives in two places. When a backend container keeps "Restarting" (like the 18/08/2026 incident) you do not have <code>crictl</code>; you use <code>docker compose ps</code> and <code>docker compose logs</code>: the same idea, "read the log of the dead container". And "validate a config file before applying it" has ready tools: <code>docker compose config</code> checks the syntax of a Compose file, and <code>nginx -t</code> checks the nginx configuration before reloading — that is the habit behind program 01, only the tool differs.</p>
<p>One difference worth stating: at cuongthai.com a typo kills one container while everything else keeps running; on a single-control-plane cluster, <em>one file</em> can leave the whole cluster unable to change. When is it worth learning this rescue? When you operate a cluster with many nodes and several teams depending on it. With one VPS and one Compose file, the habit "keep a backup of the config outside the live location, change one thing, check health again" is enough, and moving to a cluster just to get this problem is not worth it.</p>

<h3>13. How companies do it</h3>
<p>On customer projects that self-host Kubernetes (banks, telecoms — stated qualitatively), touching a control plane manifest is a ritual:</p>
<ul>
<li><strong>kubeadm configuration lives in Git</strong> (lesson 2.4); changing an apiserver flag goes through a pull request and a <em>change request</em> with a reviewer, not SSH-and-edit at peak hours.</li>
<li><strong>One control plane at a time</strong> in an HA cluster; confirm the first node is healthy (<code>readyz</code>, mirror Pods, Leases) before the next. A fresh etcd backup exists beforehand (lesson 4.2).</li>
<li><strong>Alerts catch the signals of section 7</strong>: control plane mirror Pods not Running, Leases not renewed, <code>readyz</code> failing, certificates about to expire. The on-call person knows the scheduler died before anyone complains "deploys never come up".</li>
<li><strong>Runbooks per symptom</strong> (kubectl refused / Pending Pod without events / Deployment without ReplicaSet), each page being the first three read-only commands like <code>chan-doan-cp.sh</code>, escalation criteria, and an emergency entrance (cluster-admin for a few people, node access recorded).</li>
<li><strong>Regular drills</strong> ("game days"): deliberately break one component in a test environment and measure recovery time — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and you cannot SSH into those nodes, so this lesson is not daily work — but you still must understand it to read incident notices, to configure admission webhooks that do not paralyse the cluster, and to debug worker nodes and add-ons.</li>
</ul>
<p><strong>What will a DevOps intern meet in the first week?</strong> Almost nobody gives an intern permission to edit control plane manifests. You will be asked to <em>read</em>: run the read-only script, paste the error sentence into the ticket, report "component X, evidence Z" to whoever has the access. Doing that cleanly is already a strong plus.</p>

<h3>14. What the interviewer will ask</h3>
<p><strong>Intern/fresher — "kubectl says connection refused on 6443, what do you do first?"</strong> Model answer: read the error and the address verbatim; check with the right kubeconfig; SSH to the control plane node, look at <code>systemctl is-active kubelet containerd</code>, then <code>crictl ps -a</code> to see whether kube-apiserver still runs, and read <code>crictl logs</code>. Follow-up: <em>"Why not kubectl logs?"</em> — because kubectl goes through the very apiserver that is dead. Common mistake: typing <code>systemctl restart kubelet</code> at once without reading logs, or rebuilding the cluster.</p>
<p><strong>1–2 years — "kubectl works but new Pods stay Pending and <code>describe</code> shows no events. What do you suspect?"</strong> Model answer: the scheduler is not running — if it were alive but unable to place the pod there would be <code>FailedScheduling</code>; check the <code>kube-scheduler</code> mirror Pod, the Lease, then <code>crictl logs</code> on the node. Follow-up: <em>"Why do running pods keep serving users?"</em> — the kubelet keeps running containers and does not need the control plane; you lose the ability to change, not the ability to serve. Common mistake: adding nodes because you think the cluster is full.</p>
<p><strong>2–3 years — "You edit the apiserver manifest, save, five minutes later it is still down and kubectl is dead. How do you find the error?"</strong> Model answer: <code>crictl ps -a</code> to see whether the container exists (none = file or image problem → <code>journalctl -u kubelet</code>; Exited = <code>crictl logs</code>); <code>diff</code> against the backup; fix exactly one thing. Follow-up: <em>"A hostPath typo may not say 'wrong path' but 'no such file' — why?"</em> — <code>DirectoryOrCreate</code> creates an empty directory. Common mistake: changing several things at once, or leaving a <code>.bak</code> in the manifest directory.</p>
<p><strong>3+ years — "HA cluster with three control planes, you must change one apiserver flag during working hours. Your procedure?"</strong> Model answer: change request; etcd backup; change the configuration in Git; apply to ONE node, check <code>readyz</code> and the log, the load balancer still has two healthy nodes; only then the next node; predefined rollback conditions. Follow-up: <em>"Why can't an admission webhook protect static pod manifests?"</em> — the kubelet reads the file directly, not through the apiserver. Common mistake: changing all three nodes at once "to be fast".</p>

<h3>15. Related knowledge — where to go next</h3>
<ul>
<li>Neighbouring lessons: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1 — A troubleshooting method</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Broken networking</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Logs and metrics</a>.</li>
<li>The components: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 etcd</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5 static pods and DaemonSets</a>; backup and restore: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>.</li>
<li>Incident coordination and on-call: the course <a href="/courses/incident-response">incident-response</a> (being written — you will study it in depth there). Alerting for clusters: the course <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
</ul>

<h3>🛠 LabFlow project — attach to milestone 10</h3>
<p>In the debugging notebook of milestone 10 add two pages: "kubectl refused — apiserver" (experiment B: the real <code>crictl logs</code> line you saw, the file path, the fix command) and "Pending Pod without events — scheduler" (experiment A). Each page holds: the symptom, the first three read-only commands, the real evidence, the single change and how to roll back. <strong>Done when:</strong> another learner with only those two pages can rescue a lab cluster broken like your experiments.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-10-3-control-plane-hong/01-chuoi-chang.mjs</code>. Add a file <code>hong/scheduler-leader-elect.yaml</code> that you generate yourself (run <code>sed 's#--leader-elect=true#--leader-elect=ture#' chay/cka-10-3-control-plane-hong/tot/kube-scheduler.yaml &gt; chay/cka-10-3-control-plane-hong/hong/scheduler-leader-elect.yaml</code>); before running, guess which stage it stops at and why the program may <em>fail to catch</em> this error (hint: it only checks flag names, not values).</li>
<li>In <code>kich-ban-cp.yaml</code> add a scenario "scheduler and controller-manager dead together" and run <code>02-trieu-chung.mjs</code>: where does A2 stop?</li>
<li>Run <code>03-khop-chung-chi.mjs</code> and change <code>-days 365</code> to <code>-days 20</code>: what does the 30-day <code>-checkend</code> return?</li>
<li>On the 3-VM cluster do experiment A (section 10), and copy the error sentence from <code>crictl logs</code> plus the fix command.</li>
</ol><p><strong>Done when:</strong> you predicted steps 1–3 correctly before running them, and you have a real log line from step 4 to paste into the notebook.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Static pod</span><span class="v">A Pod the kubelet runs directly from a YAML file on the node, bypassing the scheduler; the kubeadm control plane runs this way.</span></div>
<div class="kv"><span class="k">Mirror Pod</span><span class="v">A read-only copy the kubelet creates in the apiserver so kubectl can see a static pod; deleting it does not stop the real container.</span></div>
<div class="kv"><span class="k">crictl</span><span class="v">A command-line tool speaking CRI to the container runtime; used instead of docker on a Kubernetes node.</span></div>
<div class="kv"><span class="k">Sandbox</span><span class="v">The network/namespace frame the runtime creates for a Pod before running containers; <code>crictl pods</code> lists them.</span></div>
<div class="kv"><span class="k">Lease</span><span class="v">A small object renewed periodically; the scheduler and controller-manager use it to know who is the leader.</span></div>
<div class="kv"><span class="k">Leader election</span><span class="v">The mechanism letting several scheduler/controller-manager copies have only one doing work.</span></div>
<div class="kv"><span class="k">DirectoryOrCreate</span><span class="v">A hostPath type: if the directory is missing the kubelet creates an empty one — the source of many "no such file" errors.</span></div>
<div class="kv"><span class="k">SAN (Subject Alternative Name)</span><span class="v">The list of DNS names/IPs a certificate may stand for; a missing IP means the server is rejected.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Check the control plane bottom-up: kubelet/containerd → etcd → apiserver → scheduler and controller-manager; stop at the first broken rung.</li>
<li>When the apiserver is dead kubectl is useless: your tools are <code>crictl ps -a</code>, <code>crictl logs</code>, <code>journalctl -u kubelet</code> and the manifest files themselves.</li>
<li>A static pod passes five stages (read file, validate Pod, pull image, start, healthy); the evidence lives in a different place depending on the failed stage.</li>
<li>Fixing a manifest: back up OUTSIDE the directory, change ONE thing, wait for the kubelet, look at the new container, check <code>readyz</code>; worse means roll back.</li>
<li>Dead scheduler: new Pods Pending and Events empty; dead controller-manager: no ReplicaSet or replacement Pods, nodes never marked Unknown; old pods keep serving.</li>
<li>Admission cannot protect static pod manifests; what protects them is Git, automated checks, one node at a time and alerting.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Official page: the kubelet reading the manifest directory, mirror Pods and the limits of static pods.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">How to use crictl to inspect Pods, containers and logs directly on a node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">The general approach when a cluster is broken: look at nodes, read component logs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm</span><span class="lc-sub">Common kubeadm failures and how to handle them.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Checking and renewing the control plane certificates.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (includes the 2023 Reddit story).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Control plane hỏng</span>
<h2>Control plane hỏng: gõ sai một chữ trong manifest là apiserver chết, kubectl câm — và bạn phải cứu bằng crictl, không phải bằng kubectl</h2>
<p class="lead">Khi kube-apiserver chết, mọi lệnh <code>kubectl</code> đều vô dụng — đúng lúc bạn cần nó nhất. Bài này dạy cách đi thẳng vào node control plane: tìm ra thành phần nào hỏng, đọc log của container đã chết bằng <code>crictl</code>, sửa manifest static pod, chờ kubelet dựng lại, rồi kiểm chứng. Và dạy bạn nhận ra scheduler hoặc controller-manager chết qua triệu chứng im lặng của chúng.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-3-control-plane-hong/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-3-control-plane-hong/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5 — kubelet, CRI và static pod</a>: control plane của cụm kubeadm là bốn tệp YAML trong <code>/etc/kubernetes/manifests</code> (etcd, kube-apiserver, kube-controller-manager, kube-scheduler) do kubelet đọc và chạy; <code>crictl</code> là "lệnh docker" của node. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> cho cây gỡ lỗi (kubectl → node → control plane → mạng) và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> xử lý node NotReady. Bài này là nhánh "control plane" của cây đó, làm thành một buổi cứu hộ hoàn chỉnh.</p></div>
<p>Liên tưởng đời thường: ban điều hành toà nhà có bốn <strong>tờ giao việc</strong> dán trên bảng (bốn manifest). Quản lý tầng (kubelet) đọc từng tờ rồi thuê người làm việc: quầy lễ tân (apiserver), két sổ cái (etcd), người xếp phòng (scheduler), các tổ trưởng đi tuần (controller-manager). Nếu ai đó viết sai một chữ trên tờ giao việc của quầy lễ tân, quản lý tầng không thuê được lễ tân — và vì lễ tân đóng cửa nên bạn <em>không thể gọi điện hỏi</em> chuyện gì xảy ra (kubectl câm). Bạn phải đi bộ lên tầng, đọc tờ giấy và đọc sổ nhật ký của quản lý (journalctl, crictl). Đó là cả bài này.</p>
<p>Bài này đi sâu vào bốn việc: (1) khi kubectl không trả lời thì xem gì và theo thứ tự nào; (2) <code>crictl ps -a</code> và <code>crictl logs</code> để đọc cả container đã chết; (3) sửa manifest an toàn và chờ kubelet tạo lại; (4) scheduler hoặc controller-manager chết thì <em>trông như thế nào</em> — vì chúng chết rất lặng lẽ.</p>

<h3>2. Thang phụ thuộc: kubelet → etcd → apiserver → scheduler và controller-manager</h3>
<p>Điều đầu tiên cần thuộc là thứ tự "ai cần ai". Hỏng ở nấc dưới thì mọi nấc trên <em>trông</em> như hỏng, nên bạn luôn kiểm từ dưới lên:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubelet + containerd (dưới cùng)</div><div class="lz-nsub">Hai dịch vụ systemd chạy trên node. Không có chúng thì không có container nào, kể cả bốn thành phần control plane. Bài 10.2 xử lý ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">etcd</div><div class="lz-nsub">Sổ cái gốc. Apiserver là người duy nhất đọc và ghi vào đó; etcd chết thì apiserver không còn nơi để lưu. Cách tự kiểm nấc này: mục 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver</div><div class="lz-nsub">Quầy lễ tân duy nhất. Chết thì kubectl, scheduler, controller-manager, kubelet (phần báo cáo) đều mất đường nói chuyện.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler và kube-controller-manager</div><div class="lz-nsub">Hai thành phần dùng apiserver để làm việc. Chết thì kubectl vẫn chạy tốt — đó là điều khiến chúng nguy hiểm: không ai báo lỗi.</div></div></div>
</div>
<p>Vì sao thứ tự này quan trọng? Nếu apiserver không lên, bạn có thể mất nửa giờ đọc log apiserver trong khi nguyên nhân là etcd không lên (apiserver chỉ là nạn nhân). Quy tắc: <strong>kiểm từ dưới lên, dừng ở nấc đầu tiên hỏng, sửa nấc đó rồi mới đi tiếp</strong>. Thứ tự này cũng khớp thứ tự khởi động mà bài 1.5 đã vẽ.</p>

<h3>3. kubectl không trả lời: đi bộ lên tầng và xem gì</h3>
<p>Bốn bước, đúng thứ tự. Bước đầu bạn đã quen từ bài 10.1; hai bước sau là việc của bài này.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc nguyên văn lỗi</span><span class="lz-d">"connection refused" tới cổng 6443 = không ai nghe (tiến trình chết) ≠ "timeout" = có thứ gì chặn đường. Chép nguyên câu, đừng dịch trong đầu. Nếu lỗi là <code>x509: certificate has expired</code> hoặc <code>Unauthorized</code> thì apiserver vẫn SỐNG (nó đang trả lời bạn, chỉ là từ chối): đây là chuyện chứng chỉ/kubeconfig, không phải control plane chết — đừng mở manifest, đi sang <code>kubeadm certs check-expiration</code> (bài 5.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">SSH vào node control plane</span><span class="lz-d">kubectl từ laptop chỉ đi qua apiserver. Từ giờ mọi bằng chứng nằm trên node: dịch vụ, tệp, container, log.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy đúng thứ tự: dịch vụ → tệp → container → cổng → log</span><span class="lz-d">Một kịch bản chỉ đọc, chạy 1 lần thấy cả bảy lớp (bên dưới).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn MỘT nghi phạm, ghi giả thuyết</span><span class="lz-d">Ví dụ "apiserver thoát vì cờ lạ". Chỉ khi có giả thuyết mới mở manifest.</span></div>
</div>
<p>Kịch bản <code>chan-doan-cp.sh</code> (tệp có trong thư mục bài) gom các lệnh chỉ-đọc đó. Nó <strong>không sửa gì</strong>, nên chạy bao nhiêu lần cũng an toàn:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy TRÊN NODE CONTROL PLANE khi kubectl không trả lời. CHỈ ĐỌC — không sửa gì.
echo "== 1. kubelet và containerd có đang chạy?"; systemctl is-active kubelet containerd
echo "== 2. tệp manifest static pod (đủ 4 tệp? giờ sửa gần nhất?)"; ls -l --time-style=full-iso /etc/kubernetes/manifests
echo "== 3. container control plane, kể cả đã thoát"
sudo crictl ps -a | grep -E 'NAME|etcd|kube-(apiserver|scheduler|controller-manager)'
echo "== 4. cổng nào đang có người nghe? (etcd 2379/2380, apiserver 6443, controller-manager 10257, scheduler 10259)"
sudo ss -ltnp | grep -E ':(2379|2380|6443|10257|10259) '
echo "== 5. kubelet nói gì về static pod trong 10 phút qua"
sudo journalctl -u kubelet --no-pager --since "10 min ago" | grep -iE 'manifest|static|pull|apiserver|scheduler|etcd' | tail -n 30
echo "== 6. apiserver tự báo gì (nếu còn nghe)"
curl -sk "https://127.0.0.1:6443/livez?verbose" | head -n 40
echo "== 7. đồng hồ và hạn chứng chỉ"; date; sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên node control plane của bạn, cần thấy:</strong> mục 1 in <code>active</code> cho cả kubelet và containerd (nếu có chữ khác thì quay về bài 10.2); mục 2 liệt kê đủ bốn tệp <code>etcd.yaml</code>, <code>kube-apiserver.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code> — tệp nào có giờ sửa gần đây chính là nghi phạm đầu tiên; mục 3 cho thấy mỗi thành phần ở trạng thái <code>Running</code> hay <code>Exited</code>; mục 4 cho biết cổng nào đang có người nghe. <strong>Đạt khi:</strong> bạn viết được một câu "thành phần X ở nấc Y đang hỏng, bằng chứng là Z" trước khi mở bất kỳ manifest nào.</p></div>
<p><strong>Tự kiểm nấc 2 (etcd) khi apiserver chết.</strong> Kịch bản trên chỉ cho biết container etcd đang <code>Running</code> hay <code>Exited</code>; nó chưa hỏi etcd "bạn có khoẻ không". Ba lệnh chỉ-đọc bổ sung (thay đường dẫn nếu cụm bạn đặt chứng chỉ chỗ khác):</p>
<pre><code class="language-bash">sudo crictl ps -a --name etcd                                                  <span class="tok-comment"># Running hay Exited? ATTEMPT có tăng không?</span>
sudo crictl logs --tail=30 $(sudo crictl ps -a --name etcd -q | head -n 1)     <span class="tok-comment"># lỗi cert, lỗi bind đọc ở đây</span>
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key endpoint health</code></pre>
<p>Cách đọc: <code>crictl logs</code> của etcd là nơi etcd nói thẳng vì sao nó không lên. Dòng có <code>no such file or directory</code> kèm đường dẫn <code>.crt</code>/<code>.key</code> = sai đường dẫn chứng chỉ (cờ <code>--cert-file</code>, <code>--key-file</code>, <code>--trusted-ca-file</code> hoặc hostPath trong <code>etcd.yaml</code>). Dòng có <code>address already in use</code> hoặc <code>cannot assign requested address</code> = sai <code>--listen-client-urls</code> (cổng bị chiếm, hoặc IP không thuộc node). Còn <code>endpoint health</code> in <code>is healthy</code> thì etcd không phải thủ phạm — đi lên nấc 3. Nếu in <code>connection refused</code> thì etcd không nghe ở địa chỉ đó (chưa chạy hoặc cổng khác); lỗi TLS hoặc <code>context deadline exceeded</code> thì etcd nghe nhưng chứng chỉ/cụm có vấn đề. Chữ chính xác tuỳ phiên bản — hãy đọc nguyên văn. Nếu máy không cài <code>etcdctl</code> mà container etcd đang Running, thường chạy được cùng lệnh bên trong container bằng <code>sudo crictl exec</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên node control plane khoẻ của bạn, cần thấy:</strong> <code>crictl ps -a --name etcd</code> có một dòng <code>Running</code>; <code>endpoint health</code> in một dòng dạng <code>https://127.0.0.1:2379 is healthy: successfully committed proposal: took = …</code>. <strong>Đạt khi:</strong> bạn trả lời được "etcd khoẻ hay không?" bằng một lệnh, không phải bằng suy luận từ việc apiserver chết.</p></div>
<p>Một mẹo hay bị quên: trên node control plane do kubeadm dựng có sẵn tệp <code>/etc/kubernetes/admin.conf</code> (kubeconfig quản trị). Khi apiserver đã sống lại, bạn có thể kiểm ngay tại chỗ bằng <code>sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code> mà không cần chép kubeconfig về laptop. Vì tệp này là chìa khoá vạn năng của cụm, hãy giữ quyền đọc chỉ cho root (bài 5.4 sẽ nói về quyền cluster-admin).</p>

<h3>4. Một static pod đi qua năm chặng — và mỗi chặng để lại dấu vết ở một chỗ khác</h3>
<p>Điều khiến người mới bối rối nhất là cùng một hậu quả ("apiserver không lên") nhưng bằng chứng nằm ở những nơi khác nhau tuỳ <em>chặng nào bị hỏng</em>. Hiểu năm chặng này, bạn biết ngay phải mở công cụ nào:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Đọc tệp</span><span class="lz-d">Kubelet đọc tệp YAML. Cú pháp sai (tab, thụt lề) thì tệp không thành Pod nào. Dấu vết: chỉ trong <code>journalctl -u kubelet</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Kiểm Pod</span><span class="lz-d">YAML đọc được nhưng không phải Pod hợp lệ (<code>kind: Pods</code> thừa chữ s, hoặc thiếu <code>spec.containers</code>). Dấu vết: <code>crictl pods</code> trống, không có container; chỉ có trong <code>journalctl -u kubelet</code>.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Kéo ảnh</span><span class="lz-d">Sandbox có thể đã tạo, nhưng ảnh không kéo được. Dấu vết: <code>crictl pods</code> thấy, <code>crictl ps -a</code> không có container.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Chạy tiến trình</span><span class="lz-d">Container được tạo rồi thoát ngay vì cờ lạ hoặc thiếu tệp. Dấu vết: <code>crictl ps -a</code> thấy Exited, <code>crictl logs</code> có câu lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Khoẻ</span><span class="lz-d">Tiến trình chạy nhưng probe thất bại hoặc không nói chuyện được với thành phần dưới nó. Kubelet giết rồi dựng lại.</span></div>
</div>
<p>Giờ nhìn thật. Thư mục bài có thư mục <code>tot/</code> (bốn manifest rút gọn theo cấu trúc kubeadm hay sinh — không phải output thật của kubeadm) và <code>hong/</code> (tám bản hỏng, mỗi bản <em>một</em> lỗi gõ sinh bằng <code>sed</code> từ bản tốt). Chương trình 01 đọc chính các tệp đó bằng js-yaml, cho từng tệp đi qua năm chặng và nói nó dừng ở đâu. <strong>Đây là mô phỏng</strong>: quy tắc theo trang <a href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">Create static Pods</a> và <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">Pod lifecycle</a>; nó <em>bỏ qua</em> kéo ảnh thật, kubelet thật và thời gian chờ; danh sách "cờ hợp lệ" chỉ gồm cờ có trong bản tốt (không phải mọi cờ của Kubernetes). Lưu ý các dòng <code>-</code>/<code>+</code> là chênh lệch thật giữa tệp tốt và tệp hỏng.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/configure-pod-container/static-pod/ và kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Bỏ qua: kéo ảnh thật, kubelet thật, chu kỳ quét tệp, thời gian chờ giữa các lần khởi động lại. Danh sách "cờ hợp lệ" chỉ gồm cờ có mặt trong tệp tốt cùng thành phần (KHÔNG phải toàn bộ cờ của Kubernetes).

tot/etcd.yaml: kind=Pod name=etcd cờ=15
tot/kube-apiserver.yaml: kind=Pod name=kube-apiserver cờ=17
tot/kube-controller-manager.yaml: kind=Pod name=kube-controller-manager cờ=12
tot/kube-scheduler.yaml: kind=Pod name=kube-scheduler cờ=5

== hong/apiserver-anh-sai.yaml (kube-apiserver)
   dừng ở chặng 3/5: kéo ảnh
   lỗi: ảnh registry.k8s.io/kube-apiserver:v1.37.O không có trong kho/ở node
   - image: registry.k8s.io/kube-apiserver:v1.37.0
   + image: registry.k8s.io/kube-apiserver:v1.37.O
   bạn sẽ thấy: sandbox (Pod) có thể đã tạo nhưng KHÔNG có container; trạng thái ErrImagePull rồi ImagePullBackOff
   lệnh đầu tiên: sudo crictl pods --name kube-apiserver   rồi   sudo journalctl -u kubelet | grep -i pull

== hong/apiserver-co-la.yaml (kube-apiserver)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: cờ --etcd-server lạ (bản tốt có cờ giống: --etcd-servers)
   - - --etcd-servers=https://127.0.0.1:2379
   + - --etcd-server=https://127.0.0.1:2379
   bạn sẽ thấy: container Exited ngay, cột ATTEMPT tăng dần; log nói unknown flag
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=20 &lt;ID đầu bảng&gt;

== hong/apiserver-etcd-cong.yaml (kube-apiserver)
   dừng ở chặng 5/5: khoẻ (probe/kết nối)
   lỗi: --etcd-servers trỏ 127.0.0.1:2397 nhưng etcd chỉ nghe ở 127.0.0.1:2379, 192.168.64.10:2379
   - - --etcd-servers=https://127.0.0.1:2379
   + - --etcd-servers=https://127.0.0.1:2397
   bạn sẽ thấy: tiến trình CHẠY được nhưng không nói chuyện được với etcd; probe /livez hoặc /readyz thất bại, kubelet giết rồi dựng lại; ATTEMPT tăng chậm hơn
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=30 &lt;ID&gt;  (tìm "connection refused" tới cổng etcd)

== hong/apiserver-hostpath.yaml (kube-apiserver)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: --client-ca-file=/etc/kubernetes/pki/ca.crt: hostPath /etc/kubernetes/pkii không có trên node; type DirectoryOrCreate khiến kubelet TẠO thư mục RỖNG → /etc/kubernetes/pki/ca.crt không tồn tại
   - hostPath: { path: /etc/kubernetes/pki, type: DirectoryOrCreate }
   + hostPath: { path: /etc/kubernetes/pkii, type: DirectoryOrCreate }
   bạn sẽ thấy: container Exited, ATTEMPT tăng; log nói không mở được tệp (no such file or directory)
   lệnh đầu tiên: sudo crictl ps -a --name kube-apiserver   rồi   sudo crictl logs --tail=20 &lt;ID&gt;

== hong/apiserver-thut-le.yaml
   dừng ở chặng 1/5: đọc tệp
   lỗi: YAML không đọc được: tab characters must not be used in indentation (dòng 19, cột 1)
   bạn sẽ thấy: chưa có container nào được tạo từ tệp này; bằng chứng chỉ nằm trong nhật ký của kubelet
   lệnh đầu tiên: sudo journalctl -u kubelet --no-pager -n 50   (tìm dòng nhắc tới tên tệp)

== hong/etcd-data-dir.yaml (etcd)
   KHÔNG dừng ở chặng nào — chạy xanh nhưng SAI ("lặng lẽ sai")
   lỗi: --data-dir=/var/lib/etcd2 không nằm dưới volumeMount nào
   - - --data-dir=/var/lib/etcd
   + - --data-dir=/var/lib/etcd2
   bạn sẽ thấy: KHÔNG có lỗi: etcd lên xanh, nhưng ghi vào lớp ghi của container và bắt đầu một cụm etcd TRỐNG — apiserver thấy cụm "sạch trơn"
   lệnh đầu tiên: so --data-dir với mountPath và hostPath trong CÙNG tệp; sudo ls -la /var/lib/etcd/member   (dữ liệu cũ còn đó, chưa ai đọc)

== hong/scheduler-kind-sai.yaml (kube-scheduler)
   dừng ở chặng 2/5: kiểm Pod
   lỗi: không phải Pod hợp lệ (kind=Pods, số container=1)
   - kind: Pod
   + kind: Pods
   bạn sẽ thấy: kubelet không dựng nổi Pod từ tệp: KHÔNG có sandbox (crictl pods trống), KHÔNG có container; bằng chứng chỉ nằm trong nhật ký kubelet
   lệnh đầu tiên: sudo crictl pods --name kube-scheduler   (trống)   rồi   sudo journalctl -u kubelet --no-pager -n 50   (tìm dòng nhắc tới tên tệp)

== hong/scheduler-kubeconfig.yaml (kube-scheduler)
   dừng ở chặng 4/5: chạy tiến trình
   lỗi: --kubeconfig=/etc/kubernetes/schedular.conf: không nằm dưới volumeMount nào → chỉ là hệ tệp của container
   - - --kubeconfig=/etc/kubernetes/scheduler.conf
   + - --kubeconfig=/etc/kubernetes/schedular.conf
   bạn sẽ thấy: container Exited, ATTEMPT tăng; log nói không mở được tệp (no such file or directory)
   lệnh đầu tiên: sudo crictl ps -a --name kube-scheduler   rồi   sudo crictl logs --tail=20 &lt;ID&gt;

Kiểm chứng: bản tốt đi qua cả 5 chặng không lỗi?
  tot/etcd.yaml: qua cả 5 chặng
  tot/kube-apiserver.yaml: qua cả 5 chặng
  tot/kube-controller-manager.yaml: qua cả 5 chặng
  tot/kube-scheduler.yaml: qua cả 5 chặng</div>
<p>Đọc kết quả từng ca — mỗi ca dạy một điều:</p>
<ul>
<li><strong>Thụt lề bằng TAB (chặng 1).</strong> YAML cấm ký tự tab để thụt lề; js-yaml báo đúng dòng 19. Với kubelet thật, tệp này không thành Pod mới. Hậu quả đối với container <em>đang chạy</em> từ phiên bản cũ của tệp tuỳ phiên bản kubelet — hãy ghi lại những gì bạn thấy khi làm thử (mục 10). Chắc chắn một điều: bằng chứng nằm trong nhật ký kubelet, không phải trong <code>crictl logs</code>.</li>
<li><strong><code>kind: Pods</code> thừa chữ s (chặng 2).</strong> Khác chặng 1: tệp <em>đọc được</em> (YAML đúng cú pháp, js-yaml không phàn nàn) nhưng nội dung không phải một Pod — kubelet đọc tệp xong thì từ chối dựng Pod (<code>kind</code> không nhận ra, hoặc thiếu <code>spec.containers</code>). Khác chặng 3: không có cả sandbox — <code>crictl pods --name kube-scheduler</code> trống và <code>crictl ps -a</code> không có dòng nào, nên <code>crictl logs</code> vô dụng. Bằng chứng duy nhất nằm trong <code>journalctl -u kubelet</code>, ở dòng nhắc tên tệp manifest. Mẹo: chặng 1 và chặng 2 có cùng "dấu vết" (chỉ có nhật ký kubelet), phân biệt bằng cách đọc câu lỗi — "không parse được YAML" khác "không phải Pod hợp lệ".</li>
<li><strong>Ảnh <code>v1.37.O</code> (chữ O thay cho số 0, chặng 3).</strong> Mắt người hầu như không phân biệt được. Container không bao giờ được tạo nên <code>crictl logs</code> không có gì để đọc — đó là lý do bạn phải xem <code>crictl pods</code> và nhật ký kubelet.</li>
<li><strong>Cờ <code>--etcd-server</code> thiếu chữ s (chặng 4).</strong> Tiến trình in lỗi "cờ lạ" rồi thoát. Đây là ca <code>crictl logs</code> tỏa sáng: câu lỗi nằm ở dòng đầu.</li>
<li><strong>hostPath <code>/etc/kubernetes/pkii</code> thừa một chữ i (chặng 4).</strong> Ca tinh vi nhất: manifest kubeadm dùng <code>type: DirectoryOrCreate</code>, nên khi thư mục không có, kubelet <em>tạo một thư mục rỗng</em> thay vì báo lỗi. Container được tạo bình thường, rồi thoát vì không tìm thấy <code>ca.crt</code>. Nếu bạn chỉ đọc log, bạn thấy "không có tệp" và chạy đi kiểm tệp trên node — tệp vẫn nằm đó, vì nó nằm ở <code>pki</code> chứ không phải <code>pkii</code>. Phải so manifest với đường dẫn thật.</li>
<li><strong>Cổng etcd 2397 thay vì 2379 (chặng 5).</strong> Tiến trình sống, nhưng không nói được với etcd. Probe thất bại, kubelet giết, dựng lại, vòng lặp chậm hơn ca "cờ lạ". Log nói "connection refused" tới cổng — lúc này phải nhớ đối chiếu cổng trong log với cổng etcd thật nghe.</li>
<li><strong>Kubeconfig của scheduler <code>schedular.conf</code> (chặng 4).</strong> Cùng nhóm với ca hostPath: đường dẫn trỏ vào chỗ không tồn tại.</li>
<li><strong><code>--data-dir=/var/lib/etcd2</code> (lặng lẽ sai).</strong> Không báo lỗi nào. Etcd khởi động xanh, ghi dữ liệu vào lớp ghi của container (không có volume nào đỡ thư mục đó), và bắt đầu một cụm etcd <em>trống</em>. Apiserver nối vào và thấy một cụm "sạch trơn": các Deployment, Secret của bạn như biến mất. Dữ liệu thật vẫn nằm nguyên ở <code>/var/lib/etcd</code> trên đĩa node — chưa ai đọc. Cách sửa là đổi <code>--data-dir</code> về chỗ cũ, <em>không</em> xoá gì. (Đổi <code>--data-dir</code> <em>có chủ đích</em> là bước của bài khôi phục <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> — ở đó cờ và hostPath được đổi cùng nhau.)</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "etcd lên xanh" là yên tâm.</strong> Ca <code>--data-dir</code> cho thấy một thành phần có thể <em>chạy hoàn toàn bình thường mà làm sai điều nguy hiểm nhất</em>. Sau mỗi lần động vào manifest etcd, đừng chỉ nhìn "Running": kiểm rằng <code>--data-dir</code>, <code>mountPath</code> và <code>hostPath.path</code> trỏ cùng một chỗ, và đếm lại số đối tượng bạn biết chắc có (ví dụ <code>kubectl get ns</code>).</p></div>

<h3>5. crictl ps -a và crictl logs: đọc cả container đã chết</h3>
<p>Bảng lệnh <code>crictl</code> ↔ <code>docker</code> đã có ở bài 1.5; ở đây ta chỉ dùng nó như một <strong>quy trình đọc bằng chứng</strong>. Bốn lệnh cho một ca "apiserver không lên":</p>
<pre><code class="language-bash">sudo crictl ps -a --name kube-apiserver           <span class="tok-comment"># -a: kể cả container đã thoát</span>
sudo crictl logs --tail=30 &lt;ID&gt;                    <span class="tok-comment"># ID lấy từ cột đầu của lệnh trên</span>
sudo crictl pods --name kube-apiserver            <span class="tok-comment"># sandbox (Pod) có tạo được không?</span>
sudo crictl inspect &lt;ID&gt; | grep -i exitcode        <span class="tok-comment"># mã thoát của container đã chết</span></code></pre>
<p><strong>Trước khi gõ <code>crictl</code>:</strong> nó cần quyền root (<code>sudo</code>) và phải biết runtime endpoint. Kiểm <code>cat /etc/crictl.yaml</code> — cần có dòng <code>runtime-endpoint: unix:///run/containerd/containerd.sock</code>; chưa có thì gõ tạm <code>sudo crictl --runtime-endpoint unix:///run/containerd/containerd.sock ps -a</code>. Cảnh báo kiểu "runtime connect using default endpoints … deprecated" chỉ là crictl tự dò endpoint vì thiếu tệp cấu hình — <strong>không phải lỗi của cụm</strong>, lệnh vẫn chạy tiếp. Lỗi <code>permission denied</code> thường là quên <code>sudo</code>; chỉ khi báo không kết nối được tới socket (<code>no such file or directory</code>, <code>connection refused</code>) mới nghi containerd chưa chạy — khi đó quay về bài 10.2, đừng vội kết luận containerd chết.</p>
<p>Cách đọc <code>crictl ps -a</code>, theo ba cột bạn cần:</p>
<table><thead><tr><th>Bạn thấy</th><th>Nghĩa</th><th>Việc tiếp theo</th></tr></thead><tbody>
<tr><td>Không có dòng nào cho thành phần đó</td><td>Container chưa bao giờ được tạo: chặng 1–3 (tệp không đọc được, không phải Pod hợp lệ, ảnh không kéo được)</td><td><code>crictl pods</code> rồi <code>journalctl -u kubelet</code></td></tr>
<tr><td>STATE <code>Exited</code>, cột ATTEMPT tăng theo thời gian</td><td>Tiến trình thoát, kubelet dựng lại, thoát nữa: chặng 4</td><td><code>crictl logs</code> lấy ID của dòng mới nhất (xem CREATED); câu lỗi thường ở những dòng đầu hoặc cuối</td></tr>
<tr><td>STATE <code>Running</code> nhưng ATTEMPT vẫn tăng chậm, apiserver vẫn câm</td><td>Chặng 5: sống nhưng không khoẻ, bị probe giết định kỳ</td><td><code>crictl logs</code> tìm "connection refused", "timeout", "x509"</td></tr>
<tr><td>STATE <code>Running</code>, ATTEMPT ổn định, cổng có người nghe</td><td>Thành phần này không phải thủ phạm</td><td>Xuống nấc kế tiếp trong thang phụ thuộc</td></tr>
</tbody></table>
<p>Hai chi tiết quan trọng. Một: <strong>ID container đổi mỗi lần dựng lại</strong>, nên mỗi lần bạn sửa xong và kubelet dựng lại, phải chạy lại <code>crictl ps -a</code> để lấy ID mới. Hai: log của container đã thoát vẫn đọc được qua <code>crictl logs</code> (runtime còn giữ), và kubelet còn ghi thành tệp ở <code>/var/log/pods/&lt;namespace&gt;_&lt;tên-pod&gt;_&lt;uid&gt;/&lt;tên-container&gt;/&lt;lần&gt;.log</code>. Khi <code>crictl</code> không dùng được, bạn vẫn đọc được tệp đó bằng <code>tail</code>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> dạy kỹ về vị trí log.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm, không có crictl) — trên node control plane của bạn, cần thấy:</strong> sau khi phá cụm ở mục 10, <code>crictl ps -a --name kube-scheduler</code> có ít nhất một dòng STATE <code>Exited</code> với ATTEMPT lớn dần; <code>crictl logs</code> in một câu lỗi nói cờ không nhận ra. Cột chính xác và chữ trong câu lỗi tuỳ phiên bản crictl và Kubernetes — hãy đọc nguyên văn thay vì tìm đúng một chuỗi. <strong>Đạt khi:</strong> bạn chép được câu lỗi đó và chỉ ra nó khớp dòng nào trong manifest.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>kubectl logs</code> hoặc <code>kubectl describe</code> cho apiserver đã chết.</strong> Cả hai đi <em>qua</em> apiserver, nên chính lúc bạn cần chúng nhất thì chúng không tồn tại. Với apiserver chết, công cụ của bạn là <code>crictl</code>, <code>journalctl</code> và <code>ls /etc/kubernetes/manifests</code>. (Ngoại lệ: nếu kubectl vẫn chạy thì scheduler/controller-manager đọc được bằng <code>kubectl -n kube-system logs</code>, xem mục 7.)</p></div>

<h3>6. Sửa manifest rồi chờ kubelet tạo lại — và kiểm chứng</h3>
<p>Kubelet theo dõi thư mục manifest: tệp đổi thì nó dừng container cũ và dựng lại theo nội dung mới (bài 1.5). Kubelet phát hiện thay đổi bằng hai đường: quét định kỳ (<code>fileCheckFrequency</code>, mặc định 20 giây, trong <a href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">KubeletConfiguration</a>) và theo dõi thay đổi tệp (inotify), nên độ trễ tối đa khoảng 20 giây và thường ngắn hơn — thấy container đổi gần như ngay là bình thường. Sau khi lưu bạn <em>theo dõi</em>, không gõ lệnh khởi động lại, và đừng chờ mù: mở một cửa sổ khác chạy <code>watch sudo crictl ps -a --name kube-apiserver</code>. Quy trình sáu bước, mỗi bước có lý do:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sao lưu NGOÀI thư mục</span><span class="lz-d"><code>cp</code> tệp sang <code>/root/cp-backup/</code>. Để bản sao trong thư mục manifest là mời kubelet đọc nó như một Pod nữa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chỉ đổi MỘT chỗ</span><span class="lz-d">Giả thuyết nào, sửa đúng điều đó. Nếu không lên, bạn biết lỗi là do bước này, không phải do ba thay đổi cùng lúc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lưu rồi theo dõi (tối đa khoảng 20 giây, có thể sớm hơn)</span><span class="lz-d">Kubelet thấy tệp khác, dừng container cũ, dựng mới. Nhìn bằng <code>watch sudo crictl ps -a --name …</code> thay vì đếm giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xem container MỚI</span><span class="lz-d"><code>crictl ps -a --name …</code> lấy ID mới, đọc <code>crictl logs</code>. Mỗi vài chục giây chạy lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm sức khoẻ thật</span><span class="lz-d"><code>curl -sk https://127.0.0.1:6443/readyz</code> rồi <code>kubectl get nodes</code>. "Container Running" chưa phải "apiserver sẵn sàng".</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Tệ hơn thì quay lui</span><span class="lz-d">Chép bản sao về và chờ lần nữa. Ghi lại điều đã thử.</span></div>
</div>
<pre><code class="language-bash">sudo mkdir -p /root/cp-backup
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/   <span class="tok-comment"># bước 1</span>
sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml                     <span class="tok-comment"># bước 2–3: sửa một chỗ, lưu</span>
sudo crictl ps -a --name kube-apiserver                                   <span class="tok-comment"># bước 4: ID mới, STATE mới</span>
curl -sk https://127.0.0.1:6443/readyz; echo                              <span class="tok-comment"># bước 5: mong thấy: ok</span>
sudo diff /root/cp-backup/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml   <span class="tok-comment"># ghi lại đúng thay đổi</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên node control plane của bạn, cần thấy:</strong> sau khi sửa xong và chờ, <code>crictl ps -a --name kube-apiserver</code> xuất hiện một container có ID khác, STATE <code>Running</code>; lệnh <code>curl</code> in <code>ok</code>; <code>kubectl get nodes</code> trả danh sách node. Nếu container mới vẫn Exited thì câu lỗi trong <code>crictl logs</code> đã đổi so với lần trước — đó là thông tin: bạn vừa sửa đúng một lỗi và gặp lỗi kế tiếp. <strong>Đạt khi:</strong> <code>readyz</code> in <code>ok</code> và <code>diff</code> chỉ cho thấy đúng thay đổi bạn định làm.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để bản sao <code>kube-apiserver.yaml.bak</code> ngay trong <code>/etc/kubernetes/manifests</code>.</strong> Kubelet quét cả thư mục theo tài liệu "static Pods"; tệp thừa trong đó có thể bị đọc như một manifest nữa, sinh ra Pod trùng hoặc lỗi khó hiểu. Luôn đặt bản sao ngoài thư mục. Cũng đừng <code>kubectl delete pod</code> lên "mirror Pod" của control plane hòng sửa nó (bài 1.5): kubelet dựng lại bản phản chiếu và container thật không hề đổi.</p></div>
<p>Hai điều cần kiên nhẫn. <strong>Back-off:</strong> container chết nhiều lần liên tiếp thì kubelet đợi lâu dần giữa các lần dựng lại (tài liệu Pod lifecycle: tăng dần tới tối đa 5 phút), nên nếu sửa xong mà chưa thấy lên ngay, hãy nhìn <code>crictl ps -a</code> mỗi 10–20 giây trước khi nghĩ rằng sửa sai. <strong>Lối thoát cuối</strong> khi bạn không còn nhớ manifest gốc ra sao: <code>kubeadm init phase control-plane apiserver</code> (và <code>controller-manager</code>, <code>scheduler</code>, <code>all</code>) sinh lại manifest từ cấu hình của kubeadm; nhớ truyền <code>--config</code> đúng tệp cấu hình cụm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) và <code>diff</code> với bản sao, vì tuỳ chỉnh tay của bạn sẽ mất. Đọc <code>kubeadm init phase control-plane --help</code> trên máy bạn để biết cờ chính xác của phiên bản đang dùng.</p>

<h3>7. Scheduler hoặc controller-manager chết: triệu chứng là sự im lặng</h3>
<p>Hai thành phần này chết <em>êm</em> hơn apiserver rất nhiều. Apiserver chết thì kubectl lập tức báo lỗi; scheduler chết thì <code>kubectl</code> vẫn chạy ngon, các pod cũ vẫn phục vụ khách — cho tới khi bạn triển khai gì đó mới. Chương trình 02 dựng bảng "thành phần nào chết → bảy hành động đời thường cho kết quả gì". <strong>Đây là mô phỏng</strong> — vai trò từng thành phần theo <a href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">Cluster Architecture</a> và trang tham chiếu <a href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a>; nó bỏ qua thời gian, cache của apiserver, bầu leader và từng controller riêng lẻ. Chỉ giữ ba quan hệ: ai ghi vào etcd, ai tạo đối tượng con, ai ghi <code>nodeName</code>.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — vai trò từng thành phần theo kubernetes.io/docs/concepts/architecture/ và trang tham chiếu kube-scheduler / kube-controller-manager.
Bỏ qua: thời gian, cache của apiserver, bầu leader nhiều bản, các controller riêng lẻ. Chỉ giữ ba quan hệ: ai ghi vào etcd, ai tạo đối tượng con, ai ghi nodeName.

### khoe — cả bốn thành phần control plane chạy
  A1 kubectl get nodes
      → chạy được; cột STATUS phản ánh đúng
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → ReplicaSet + 2 Pod được tạo → scheduler ghi nodeName → kubelet chạy container
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → ReplicaSet tạo pod thay → scheduler xếp → kubelet chạy
  A4 một worker mất mạng (kubelet im lặng)
      → sau thời gian chờ node controller đặt Ready=Unknown, gắn taint, pod bị đuổi và tạo lại chỗ khác
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu → scheduler xếp → kubelet chạy
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### scheduler-chet — kube-scheduler không chạy (manifest hỏng), apiserver và controller-manager bình thường
  A1 kubectl get nodes
      → chạy được; cột STATUS phản ánh đúng
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → ReplicaSet + 2 Pod được tạo → DỪNG: Pod Pending, spec.nodeName trống, KHÔNG có sự kiện FailedScheduling (chẳng ai thử xếp)
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → pod thay thế được TẠO nhưng Pending (không ai xếp chỗ)
  A4 một worker mất mạng (kubelet im lặng)
      → sau thời gian chờ node controller đặt Ready=Unknown, gắn taint, pod bị đuổi và tạo lại chỗ khác
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu và Pending mãi: không ai ghi nodeName
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### controller-manager-chet — kube-controller-manager không chạy, scheduler bình thường
  A1 kubectl get nodes
      → chạy được; nhưng STATUS node có thể CŨ — người cập nhật Ready/Unknown là node controller (nằm trong controller-manager)
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → Deployment được lưu → DỪNG: không ai tạo ReplicaSet (Deployment controller nằm trong controller-manager); kubectl get deploy hiện 0/2 mãi
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → pod bị xoá rồi KHÔNG mọc lại (ReplicaSet controller không chạy); số bản chạy thấp hơn mong muốn mà không ai sửa
  A4 một worker mất mạng (kubelet im lặng)
      → node vẫn hiện Ready theo trạng thái cũ, không gắn taint, pod không bị đuổi (không có node controller)
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → pod được lưu → scheduler xếp → kubelet chạy
  A7 tạo pod có sẵn spec.nodeName=worker1
      → pod được lưu và kubelet trên worker1 chạy luôn — bỏ qua scheduler (đặt nodeName tay là tự xếp chỗ)

### etcd-chet — etcd không chạy (cụm một control plane, không có thành viên etcd nào khác)
  A1 kubectl get nodes
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → cụm đứng yên: không ai ghi nhận được việc pod biến mất (mọi thay đổi đi qua apiserver → etcd); kubelet tự khởi động lại container theo restartPolicy nhưng chẳng ai tạo pod thay
  A4 một worker mất mạng (kubelet im lặng)
      → cụm đứng yên: không ai ghi nhận được node im lặng, và kubectl không xem được gì
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ
  A7 tạo pod có sẵn spec.nodeName=worker1
      → LỖI: apiserver sống nhưng /readyz báo etcd hỏng; kubectl nhận lỗi 5xx hoặc quá giờ

### apiserver-chet — kube-apiserver không chạy (cả lệnh kubectl lẫn mọi thành phần đều mất đường nói chuyện)
  A1 kubectl get nodes
      → LỖI: connection refused (không ai nghe cổng 6443)
  A2 kubectl create deployment web --replicas=2 (tạo mới)
      → LỖI: connection refused (không ai nghe cổng 6443)
  A3 một pod của deployment cũ biến mất (bị xoá tay hoặc chết)
      → cụm đứng yên: không ai ghi nhận được việc pod biến mất (mọi thay đổi đi qua apiserver → etcd); kubelet tự khởi động lại container theo restartPolicy nhưng chẳng ai tạo pod thay
  A4 một worker mất mạng (kubelet im lặng)
      → cụm đứng yên: không ai ghi nhận được node im lặng, và kubectl không xem được gì
  A5 pod thường đang chạy (đã có từ trước) — còn phục vụ khách không?
      → có — kubelet giữ container đang chạy và không cần control plane để tiếp tục; (chỉ mất khả năng THAY ĐỔI cụm: xếp pod mới, tự sửa, cập nhật Service/Endpoints)
  A6 kubectl run x --image=nginx:1.27 (pod trần, chưa có nodeName)
      → LỖI: connection refused (không ai nghe cổng 6443)
  A7 tạo pod có sẵn spec.nodeName=worker1
      → LỖI: connection refused (không ai nghe cổng 6443)
</div>
<p>Rút ra thành bảng nhận diện — thứ bạn dán lên runbook:</p>
<table><thead><tr><th>Triệu chứng bạn thấy</th><th>Thành phần nghi ngờ</th><th>Điều phân biệt</th></tr></thead><tbody>
<tr><td>Pod mới Pending mãi, <code>kubectl describe pod</code> có phần Events <strong>trống</strong></td><td>kube-scheduler</td><td>Nếu scheduler còn sống mà không xếp được, Events có dòng <code>FailedScheduling</code> nêu lý do (thiếu CPU, taint…). Không có sự kiện nào = chẳng ai thử xếp.</td></tr>
<tr><td>Tạo Deployment: <code>READY 0/2</code> và <strong>không có ReplicaSet</strong></td><td>kube-controller-manager</td><td>Deployment controller nằm trong đó. Nếu ReplicaSet có mà Pod không có, cũng cùng nghi phạm.</td></tr>
<tr><td>Xoá một pod của Deployment, nó không mọc lại</td><td>kube-controller-manager</td><td>Vòng điều hoà của ReplicaSet không chạy.</td></tr>
<tr><td>Worker mất mạng nhưng STATUS vẫn <code>Ready</code> lâu bất thường, pod không bị đuổi</td><td>kube-controller-manager</td><td>Node controller (đặt Unknown, gắn taint — bài 10.2) nằm trong đó.</td></tr>
<tr><td>Pod "trần" có <code>spec.nodeName</code> đặt tay vẫn chạy, còn Pod thường thì Pending</td><td>Phép thử LOẠI TRỪ: apiserver, etcd và kubelet ổn ⇒ nghi vấn thu về kube-scheduler</td><td>Đặt tay <code>nodeName</code> là bỏ qua scheduler, nên việc nó chạy chỉ cho thấy phần còn lại của đường đi vẫn sống — <strong>chưa</strong> chứng minh scheduler hỏng. Kết hợp thêm Events rỗng, mirror Pod <code>kube-scheduler</code> không <code>Running</code> và Lease không còn được gia hạn mới kết luận.</td></tr>
<tr><td>Mọi lệnh kubectl lỗi, "refused"</td><td>kube-apiserver</td><td>Mục 3–6.</td></tr>
<tr><td>Mọi lệnh kubectl lỗi 5xx/quá giờ, <code>readyz?verbose</code> báo <code>[-]etcd failed</code></td><td>etcd (hoặc đường tới etcd)</td><td>Apiserver còn sống, đang nói "tôi không có sổ cái".</td></tr>
<tr><td>kubectl "refused"; <code>crictl ps -a --name etcd</code> cho thấy etcd <code>Exited</code> (hoặc không có dòng), apiserver không sẵn sàng hoặc bị dựng lại định kỳ</td><td>etcd không khởi động được (sai đường dẫn chứng chỉ, sai <code>--listen-client-urls</code>…)</td><td><code>crictl logs</code> của <em>etcd</em> nói thẳng lỗi cert hay bind; <code>etcdctl endpoint health</code> thất bại (mục 3). Sửa etcd trước; apiserver là nạn nhân, sẽ tự lên sau.</td></tr>
</tbody></table>
<p>Khi kubectl còn chạy, bạn kiểm hai thành phần này bằng bốn lệnh:</p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l tier=control-plane -o wide    <span class="tok-comment"># mirror Pod của 4 thành phần</span>
kubectl -n kube-system get lease                                  <span class="tok-comment"># có kube-scheduler và kube-controller-manager</span>
kubectl -n kube-system get lease kube-scheduler -o jsonpath='{.spec.holderIdentity}{"&#92;n"}'
kubectl -n kube-system logs kube-scheduler-&lt;tên-node&gt; --tail=30   <span class="tok-comment"># log qua apiserver (còn sống thì dùng được)</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> bốn mirror Pod tên dạng <code>kube-scheduler-&lt;tên node&gt;</code>… ở STATUS <code>Running</code> khi cụm khoẻ; hai Lease <code>kube-scheduler</code> và <code>kube-controller-manager</code> trong <code>kube-system</code>, cột HOLDER ghi tên node kèm một chuỗi định danh; Lease còn được gia hạn nên <code>renewTime</code> (xem bằng <code>kubectl get lease … -o yaml</code>) gần giờ hiện tại. Khi scheduler chết hẳn, Lease của nó <em>không còn được gia hạn</em> — dấu hiệu rất đáng đưa vào cảnh báo. <strong>Đạt khi:</strong> bạn chỉ ra được tên node đang giữ Lease của scheduler.</p></div>
<p><strong>Leader election</strong> (bầu người cầm quyền, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>): trong cụm HA có nhiều bản scheduler, chỉ một bản đang giữ Lease và làm việc, các bản kia dự phòng. Vì vậy một bản chết trong cụm ba control plane <em>không có triệu chứng nào</em> với người dùng — chỉ còn "không còn dự phòng". Đó là lý do cảnh báo nên bắt trên trạng thái từng thành phần chứ không chờ người dùng than phiền.</p>
<p>Lệnh <code>kubectl get componentstatuses</code> (<code>cs</code>) từng là cách "xem sức khoẻ control plane" nhưng đã bị đánh dấu deprecated từ Kubernetes 1.19 — đừng dựa vào nó; dùng <code>get --raw='/readyz?verbose'</code> cho apiserver và mirror Pod/Lease như trên cho hai thành phần còn lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Pod Pending thì chắc cụm hết chỗ".</strong> Pending có hai họ hoàn toàn khác nhau. Họ A: scheduler sống nhưng không tìm được node — Events có <code>FailedScheduling</code> ghi lý do. Họ B: scheduler chết — Events trống. Người không phân biệt sẽ đi thêm node (tốn tiền) trong khi chỉ cần sửa một chữ trong <code>kube-scheduler.yaml</code>. Câu hỏi đầu tiên luôn là: "Events của pod có gì?"</p></div>

<h3>8. Chứng chỉ và etcd: hai nguyên nhân âm thầm nữa ở nấc dưới</h3>
<p>Chương 5 đã dạy chứng chỉ (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a>) và gia hạn (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>); ở đây chỉ nhìn chúng như <em>nguyên nhân khiến một container control plane không lên</em>. Chương trình 03 dùng <strong>openssl 4.1.0 thật</strong> dựng một CA nhỏ cùng chứng chỉ apiserver có đầy đủ SAN (Subject Alternative Name — danh sách tên/IP chứng chỉ được phép đại diện), rồi tái hiện ba lỗi thường gặp. Đây không phải chứng chỉ của cụm nào; chương trình tạo trong <code>tmp/</code> ngay lúc chạy:</p>
<div class="out">THẬT (openssl OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)) — CA và chứng chỉ do chương trình dựng ngay bây giờ trong tmp/, KHÔNG phải chứng chỉ của cụm nào.

--- Lỗi 1: khoá và chứng chỉ không cùng một cặp ---
Bình thường (sau khi cấp):
  dấu vân tay khoá công khai trong CHỨNG CHỈ : 33becbb4ef701248
  dấu vân tay khoá công khai suy từ TỆP KHOÁ : 33becbb4ef701248   → KHỚP
Sau khi ai đó chạy lại genrsa đè lên apiserver.key mà quên cấp lại chứng chỉ:
  dấu vân tay trong CHỨNG CHỈ : 33becbb4ef701248
  dấu vân tay suy từ TỆP KHOÁ : ca8e30a65edb071f   → LỆCH ⇒ máy chủ TLS dùng cặp này sẽ không khởi động được

--- Lỗi 2: IP của máy không có trong SAN ---
$ openssl x509 -in apiserver.crt -noout -ext subjectAltName
X509v3 Subject Alternative Name: 
    DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:cp1, IP Address:10.96.0.1, IP Address:192.168.64.10
[exit 0]
$ openssl verify -CAfile ca.crt -verify_ip 192.168.64.10 apiserver.crt
apiserver.crt: OK
[exit 0]
$ openssl verify -CAfile ca.crt -verify_ip 192.168.64.11 apiserver.crt   # máy đổi sang IP mới
CN=kube-apiserver
error 64 at 0 depth lookup: IP address mismatch
error apiserver.crt: verification failed
[exit 2]

--- Lỗi 3: sắp hết hạn (chứng chỉ này cấp 365 ngày, giống mặc định chứng chỉ client của kubeadm) ---
$ openssl x509 -in apiserver.crt -noout -enddate
notAfter=Dec 10 16:31:57 2027 GMT   (phụ thuộc ngày chạy — một lần chạy)
$ openssl x509 -in apiserver.crt -noout -checkend 2592000   # còn hạn tối thiểu 30 ngày?
Certificate will not expire
[exit 0]
$ openssl x509 -in apiserver.crt -noout -checkend 34560000   # còn hạn tối thiểu 400 ngày?
Certificate will expire
[exit 1]</div>
<ul>
<li><strong>Khoá và chứng chỉ không cùng một cặp.</strong> Hai "dấu vân tay" của khoá công khai phải bằng nhau; sau khi ai đó chạy lại <code>genrsa</code> đè lên <code>apiserver.key</code> (thường trong lúc "gia hạn thủ công"), chúng lệch. Máy chủ TLS viết bằng Go (như các thành phần Kubernetes) từ chối nạp cặp này — apiserver thoát ngay khi khởi động, log nhắc khoá không khớp. Dùng <code>kubeadm certs renew</code> (bài 5.2) thay vì tự tay đổi từng tệp.</li>
<li><strong>IP không có trong SAN.</strong> Máy đổi sang IP mới (DHCP đổi, node đổi địa chỉ) mà chứng chỉ chỉ ghi IP cũ: <code>openssl verify -verify_ip</code> báo <code>IP address mismatch</code>, và kubectl báo x509 "valid for … not …". Đây là lý do bài 2.5 nhấn mạnh đặt <code>--control-plane-endpoint</code> và SAN đúng từ đầu.</li>
<li><strong>Sắp hết hạn.</strong> <code>-checkend N</code> thoát mã 0 nếu chứng chỉ còn sống thêm ít nhất N giây, mã 1 nếu không. Một cron chạy lệnh này mỗi ngày rồi đẩy kết quả vào hệ giám sát là cảnh báo rẻ nhất bạn có thể dựng. Trong cụm kubeadm, <code>kubeadm certs check-expiration</code> làm việc đó cho các chứng chỉ control plane.</li>
</ul>
<p>Ghi chú trung thực: chương trình 03 chứng minh <em>cơ chế phát hiện</em> bằng openssl; chữ log chính xác của apiserver khi gặp từng lỗi thì phụ thuộc phiên bản, hãy đọc nguyên văn trên cụm của bạn.</p>

<h3>9. Hai chuyện có thật — và điều mà không cơ chế nào chặn được</h3>
<div class="callout ok"><p><strong>Reddit "Pi-Day", 14/03/2023.</strong> Theo danh mục k8s.af, đội của Reddit nâng cụm từ 1.23 lên 1.24 và bản này bỏ nhãn <code>node-role.kubernetes.io/master</code>; cấu hình Calico của họ dựa vào nhãn đó nên chọn nhầm. Đọc bài gốc để biết chi tiết và hệ quả; điều rút ra ở mức đủ chắc cho bài này: <strong>một thay đổi tưởng nhỏ ở control plane (tên nhãn, một cờ, một đường dẫn) có thể phá những thứ nằm rất xa nó</strong>, và câu hỏi cứu bạn khi gỡ lỗi là "cái gì vừa thay đổi?" (bài 10.1, mục 6).</p></div>
<div class="callout ok"><p><strong>Chính cuongthai.com, 18/08/2026.</strong> Dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Bài học đã rút: "build xanh không có nghĩa là ảnh chạy được" nên thêm chốt kiểm trước khi đẩy. Trên control plane là cùng bệnh: <strong>"lưu tệp thành công" không có nghĩa là apiserver đã lên</strong> — vì thế bước 5 của mục 6 (kiểm <code>readyz</code>) là chốt kiểm của bạn.</p></div>
<p>Nên hỏi thẳng: <strong>trên cụm tự quản trị, cơ chế nào chặn được lỗi gõ sai manifest control plane, cơ chế nào không?</strong></p>
<table><thead><tr><th>Cơ chế</th><th>Chặn được (hay chỉ giảm)?</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Admission webhook, ValidatingAdmissionPolicy</td><td><strong>Không</strong></td><td>Chúng kiểm đối tượng đi qua apiserver. Static pod được kubelet đọc thẳng từ đĩa — lúc container chạy, apiserver (nếu có) chỉ thấy bản phản chiếu. Và nếu apiserver chính là thứ hỏng thì không còn cổng nào để kiểm.</td></tr>
<tr><td>RBAC</td><td><strong>Không</strong></td><td>RBAC phân quyền lời gọi API; quyền sửa tệp trên node là quyền root của hệ điều hành.</td></tr>
<tr><td>Cấu hình kubeadm nằm trong Git + thay đổi qua quy trình</td><td><strong>Giảm được</strong></td><td>Người khác đọc diff trước khi áp; có lịch sử để quay lui (bài 2.4).</td></tr>
<tr><td>Kiểm tự động như chương trình 01 (đọc YAML, so với bản tốt, kiểm đường dẫn)</td><td><strong>Giảm được</strong></td><td>Bắt lỗi chính tả, hostPath, cờ lạ <em>trước</em> khi chép lên node.</td></tr>
<tr><td>Control plane HA, đổi từng node một</td><td><strong>Giảm thiệt hại</strong></td><td>Gõ sai ở một node chỉ làm chết một bản apiserver; bản còn lại phục vụ qua load balancer (bài 2.5). Đổi node thứ hai chỉ khi node đầu đã kiểm xong.</td></tr>
<tr><td>Sao lưu etcd thường xuyên (bài 4.2)</td><td><strong>Cứu hậu quả</strong></td><td>Không ngăn lỗi, nhưng làm "ca <code>--data-dir</code> lặng lẽ sai" bớt đáng sợ.</td></tr>
</tbody></table>
<p>Cách đọc cột giữa: "Không" nghĩa là cơ chế đó <em>đứng sai chỗ</em> nên không có cơ hội can thiệp; "Giảm được", "Giảm thiệt hại", "Cứu hậu quả" là ba mức hạn chế khác nhau, không phải chặn. Ví dụ RBAC: RBAC chỉ quyết định ai được <em>gọi API</em> (như <code>kubectl delete …</code>), còn <code>sudo vi /etc/kubernetes/manifests/kube-apiserver.yaml</code> là người dùng root của <em>hệ điều hành</em> sửa một tệp trên đĩa — lệnh đó không bao giờ đi qua apiserver, nên RBAC không có mặt để từ chối.</p>
<p>Góc kẻ xấu, một câu: vì kubelet chạy mọi tệp trong thư mục manifest mà không qua cổng kiểm của apiserver, <strong>quyền ghi vào thư mục đó tương đương quyền chạy mã tuỳ ý trên node</strong> — nên quyền root trên node control plane phải rất hẹp, như bài 1.5 đã nêu.</p>

<h3>10. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm 3 VM dựng theo <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>. <strong>Chỉ làm trên cụm lab của chính bạn</strong> — các thí nghiệm này cố ý làm chết thành phần. Mỗi thí nghiệm có <em>ba nhịp</em>: tự dự đoán trước (ghi ra giấy), làm, đối chiếu.</p>
<p><strong>Thí nghiệm A — phá scheduler (thấp rủi ro, kubectl vẫn sống).</strong> Trước khi làm, ghi dự đoán: "Pod mới sẽ ở trạng thái gì? Events có gì? Pod cũ còn chạy không?"</p>
<pre><code class="language-bash"># Trên node control plane của 3 máy ảo (KHÔNG làm trên cụm thật của ai). Mọi lệnh đã kiểm cú pháp, chưa chạy trên cụm.
sudo mkdir -p /root/cp-backup
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml   # bản sao NGOÀI thư mục manifests
sudo sed -i 's#--bind-address=127.0.0.1#--bind-adress=127.0.0.1#' /etc/kubernetes/manifests/kube-scheduler.yaml
grep -n 'bind-ad' /etc/kubernetes/manifests/kube-scheduler.yaml                              # thấy dòng gõ sai</code></pre>
<pre><code class="language-bash"># rồi, trên laptop (kubectl còn sống vì apiserver không bị đụng tới):
kubectl create deployment thu --image=nginx:1.27 --replicas=2
kubectl get pods -l app=thu -o wide
kubectl describe pod -l app=thu | sed -n '/^Events/,$p'
kubectl -n kube-system get pods -l component=kube-scheduler</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> hai pod của Deployment <code>thu</code> ở STATUS <code>Pending</code>, cột NODE là <code>&lt;none&gt;</code>; phần <code>Events</code> trống (hoặc không có dòng <code>Scheduled</code>/<code>FailedScheduling</code>); pod của các Deployment cũ vẫn <code>Running</code>. Trên node, <code>crictl ps -a --name kube-scheduler</code> cho thấy Exited và ATTEMPT tăng, <code>crictl logs</code> nói cờ <code>--bind-adress</code> không nhận ra. <strong>Đạt khi:</strong> bạn nói được vì sao pod cũ không bị ảnh hưởng và vì sao Events trống.</p></div>
<pre><code class="language-bash"># sửa: chép bản sao về, chờ kubelet dựng lại (thường dưới 20 giây; lâu hơn nếu đang back-off)
sudo cp /root/cp-backup/kube-scheduler.yaml /etc/kubernetes/manifests/kube-scheduler.yaml
watch sudo crictl ps -a --name kube-scheduler  # Ctrl-C khi thấy container mới Running
kubectl get pods -l app=thu -o wide            # các pod Pending nên được xếp chỗ
kubectl delete deployment thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> sau khi sửa, container scheduler mới ở STATE <code>Running</code>; hai pod <code>thu</code> chuyển từ <code>Pending</code> sang <code>Running</code> trên các worker mà không cần tạo lại; sự kiện <code>Scheduled</code> xuất hiện. <strong>Đạt khi:</strong> hai pod Running và bạn giải thích được vì sao chúng được xếp ngay sau khi scheduler sống lại (nó thấy pod chưa có nodeName và xử lý).</p></div>
<p><strong>Thí nghiệm B — phá apiserver bằng cổng etcd sai (kubectl chết, bạn chỉ còn node).</strong> Dự đoán trước: "kubectl báo gì? crictl ps -a cho thấy gì? ATTEMPT tăng nhanh hay chậm so với ca cờ lạ?"</p>
<pre><code class="language-bash">sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml        # kiểm đúng một dòng
sudo sed -i 's#127.0.0.1:2379#127.0.0.1:2397#' /etc/kubernetes/manifests/kube-apiserver.yaml
watch sudo crictl ps -a --name kube-apiserver                                    # xem nhịp thật; Ctrl-C để thoát
sudo crictl logs --tail=20 $(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo bash chan-doan-cp.sh                                                        # kịch bản chỉ-đọc ở mục 3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> trên laptop <code>kubectl get nodes</code> báo lỗi kết nối (refused, hoặc quá giờ/5xx trong một số thời điểm — tuỳ lúc apiserver đang ở trạng thái nào); trên node, kube-apiserver có nhiều container, cái mới nhất Exited hoặc Running nhưng bị dựng lại định kỳ; <code>crictl logs</code> có dòng lỗi kết nối tới <code>127.0.0.1:2397</code>; etcd (<code>crictl ps -a --name etcd</code>) vẫn <code>Running</code> — chứng minh thủ phạm không phải etcd. <strong>Đạt khi:</strong> bạn chỉ ra cổng sai trong log và so nó với cổng etcd thật nghe (<code>ss -ltnp | grep etcd</code> hoặc cờ <code>--listen-client-urls</code> trong <code>etcd.yaml</code>).</p></div>
<pre><code class="language-bash"># sửa: chép bản gốc về
sudo cp /root/cp-backup/kube-apiserver.yaml /etc/kubernetes/manifests/kube-apiserver.yaml
watch sudo crictl ps -a --name kube-apiserver  # Ctrl-C khi container mới Running
curl -sk https://127.0.0.1:6443/readyz; echo    # mong: ok
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 VM của bạn, cần thấy:</strong> container apiserver mới Running, <code>readyz</code> in <code>ok</code>, <code>kubectl get nodes</code> liệt kê ba node Ready. Nếu sửa xong mà chưa thấy lên ngay, nhớ back-off ở mục 6. <strong>Đạt khi:</strong> <code>kubectl get nodes</code> trả kết quả từ laptop và <code>diff</code> giữa bản sao với tệp hiện tại rỗng.</p></div>
<p><strong>Thí nghiệm C (tuỳ chọn, để tự khám phá) — thụt lề bằng tab.</strong> Làm với <code>kube-scheduler.yaml</code>, thay một khoảng trắng đầu dòng cờ bằng ký tự tab. Trước khi làm, đoán: "container scheduler đang chạy có bị dừng không? <code>crictl ps -a</code> có container mới không? journal kubelet nói gì?" Ghi đúng điều bạn thấy cùng phiên bản Kubernetes — hành vi của kubelet với tệp đang chạy mà bị hỏng cú pháp tuỳ phiên bản, và ghi chép của bạn là dữ liệu thật hơn mọi đoán mò. Khôi phục bằng bản sao như trên.</p>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Đề cương CKA v1.37 dành 30% cho troubleshooting, và "thành phần cụm" nằm trong đó (ghi chú: đề cương không liệt kê riêng từng tình huống bên dưới). Hai tác vụ luyện:</p>
<p><strong>Tác vụ 1 (khoảng 6 phút).</strong> Một đồng nghiệp vừa sửa một tệp trong <code>/etc/kubernetes/manifests</code> trên node control plane. Từ đó mọi Pod mới đều <code>Pending</code>, kubectl vẫn trả lời, Pod cũ vẫn chạy. Tìm và sửa nguyên nhân.</p>
<pre><code class="language-bash">kubectl -n kube-system get pods -l tier=control-plane                 # mirror Pod nào lạ?
kubectl describe pod &lt;pod-pending&gt; | sed -n '/^Events/,$p'          # Events trống → nghi scheduler
# SSH vào node control plane:
ls -l --time-style=full-iso /etc/kubernetes/manifests                  # tệp nào mới sửa?
sudo crictl ps -a --name kube-scheduler
sudo crictl logs --tail=20 &lt;ID&gt;                                      # câu lỗi nói gì?
sudo diff /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml   # nếu có bản sao
# sửa đúng một chỗ, lưu, chờ, rồi:
kubectl get pods -o wide                                               # Pending → Running</code></pre>
<p><strong>Tác vụ 2 (khoảng 8 phút).</strong> <code>kubectl get nodes</code> báo connection refused ở cổng 6443. Bạn chỉ có shell trên node control plane. Đưa apiserver về trạng thái sẵn sàng và chứng minh bằng một lệnh.</p>
<pre><code class="language-bash">systemctl is-active kubelet containerd                                 # nấc 1 ổn không?
sudo crictl ps -a | grep -E 'NAME|etcd|kube-apiserver'                 # etcd Running? apiserver Exited?
sudo crictl logs --tail=30 $(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo journalctl -u kubelet --no-pager --since "10 min ago" | grep -i apiserver | tail -n 20   # nếu không có container
# sửa MỘT chỗ trong /etc/kubernetes/manifests/kube-apiserver.yaml, chờ, rồi:
curl -sk https://127.0.0.1:6443/readyz; echo
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> tác vụ 1 kết thúc khi các pod Pending chuyển sang Running; tác vụ 2 kết thúc khi <code>readyz</code> in <code>ok</code> và <code>get nodes</code> liệt kê node. <strong>Đạt khi:</strong> mỗi tác vụ xong dưới thời gian gợi ý <em>và</em> bạn gạch được một dòng "giả thuyết → bằng chứng → thay đổi duy nhất".</p></div>

<h3>12. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới cần</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose — không có control plane, không có static pod. Việc tương đương nằm ở hai chỗ. Khi một container backend cứ "Restarting" (như vụ 18/08/2026), bạn không có <code>crictl</code> mà dùng <code>docker compose ps</code> và <code>docker compose logs</code>: cùng một ý "đọc log của container đã chết". Còn chuyện "kiểm tra tệp cấu hình trước khi áp" thì có công cụ sẵn: <code>docker compose config</code> kiểm cú pháp tệp Compose, và <code>nginx -t</code> kiểm cấu hình nginx trước khi nạp lại — đó là thói quen của chương trình 01, chỉ khác công cụ.</p>
<p>Một khác biệt đáng nói: ở cuongthai.com, một lỗi gõ sai làm một container chết, còn mọi thứ khác vẫn chạy; với cụm một control plane, <em>một tệp</em> sai có thể làm cả cụm mất khả năng thay đổi. Khi nào mới đáng bỏ công học cách cứu này? Khi bạn tự vận hành cụm có nhiều node và nhiều đội phụ thuộc vào nó. Với một VPS và một Compose, thói quen "sao lưu tệp cấu hình ngoài chỗ đang dùng, đổi một thứ, kiểm lại sức khoẻ" là đủ, và chuyển sang cụm chỉ vì muốn có bài toán này là không đáng.</p>

<h3>13. Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông — nói định tính), động vào manifest control plane là việc có nghi thức:</p>
<ul>
<li><strong>Cấu hình kubeadm nằm trong Git</strong> (bài 2.4); thay đổi cờ apiserver đi qua pull request và <em>change request</em> có người duyệt, không SSH sửa tay vào giờ cao điểm.</li>
<li><strong>Đổi từng control plane một</strong> trong cụm HA; xác nhận node đầu khoẻ (<code>readyz</code>, mirror Pod, Lease) rồi mới sang node kế. Trước đó có bản sao lưu etcd mới (bài 4.2).</li>
<li><strong>Cảnh báo bắt đúng các tín hiệu của mục 7</strong>: số mirror Pod control plane không Running, Lease không được gia hạn, <code>readyz</code> thất bại, chứng chỉ sắp hết hạn. Người trực biết scheduler chết trước khi có người than "deploy mãi không lên".</li>
<li><strong>Runbook theo triệu chứng</strong> (kubectl refused / Pod Pending không sự kiện / Deployment không có ReplicaSet), mỗi trang là ba lệnh chỉ-đọc đầu tiên như <code>chan-doan-cp.sh</code>, tiêu chí leo thang, và lối vào khẩn cấp (quyền cluster-admin chỉ vài người, truy cập node ghi lại phiên).</li>
<li><strong>Diễn tập định kỳ</strong> ("game day"): cố ý phá một thành phần ở môi trường thử rồi đo thời gian khôi phục — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và bạn không SSH vào được node đó, nên bài này không phải việc hằng ngày — nhưng bạn vẫn phải hiểu để đọc thông báo sự cố, để cấu hình webhook admission không làm cụm tê liệt, và để gỡ lỗi worker node và add-on.</li>
</ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào?</strong> Hầu như không ai giao cho intern quyền sửa manifest control plane. Bạn sẽ được giao <em>đọc</em>: chạy kịch bản chỉ-đọc, chép câu lỗi vào ticket, báo "thành phần X, bằng chứng Z" cho người có quyền. Làm được việc đó gọn gàng đã là điểm cộng lớn.</p>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "kubectl báo connection refused ở 6443, bạn làm gì đầu tiên?"</strong> Mẫu: đọc nguyên văn lỗi và địa chỉ; kiểm bằng đúng kubeconfig; SSH vào node control plane, xem <code>systemctl is-active kubelet containerd</code>, rồi <code>crictl ps -a</code> xem kube-apiserver còn chạy không, và đọc <code>crictl logs</code>. Đào sâu: <em>"Vì sao không dùng kubectl logs?"</em> — vì kubectl đi qua chính apiserver đã chết. Lỗi hay gặp: gõ <code>systemctl restart kubelet</code> ngay mà không đọc log, hoặc dựng lại cụm.</p>
<p><strong>Cấp 1–2 năm — "kubectl chạy nhưng Pod mới Pending mãi và <code>describe</code> không có sự kiện nào. Nghĩ tới gì?"</strong> Mẫu: scheduler không chạy — nếu scheduler còn sống mà không xếp được thì có <code>FailedScheduling</code>; kiểm mirror Pod <code>kube-scheduler</code>, Lease, rồi <code>crictl logs</code> trên node. Đào sâu: <em>"Vì sao pod đang chạy vẫn phục vụ khách?"</em> — kubelet giữ container đang chạy và không cần control plane; mất khả năng thay đổi, không mất khả năng phục vụ. Lỗi hay gặp: thêm node vì tưởng cụm hết chỗ.</p>
<p><strong>Cấp 2–3 năm — "Bạn sửa manifest apiserver, lưu, năm phút sau vẫn không lên và kubectl chết. Làm sao biết lỗi?"</strong> Mẫu: <code>crictl ps -a</code> xem container tồn tại không (không có = tệp hoặc ảnh có vấn đề → <code>journalctl -u kubelet</code>; Exited = <code>crictl logs</code>); <code>diff</code> với bản sao; sửa đúng một chỗ. Đào sâu: <em>"Một lỗi gõ sai hostPath có thể không báo 'sai đường dẫn' mà báo 'không có tệp' — vì sao?"</em> — <code>DirectoryOrCreate</code> tạo thư mục rỗng. Lỗi hay gặp: sửa nhiều chỗ cùng lúc, hoặc để bản <code>.bak</code> trong thư mục manifest.</p>
<p><strong>Cấp 3+ năm — "Cụm HA ba control plane, cần đổi một cờ apiserver trong giờ làm việc. Quy trình của bạn?"</strong> Mẫu: change request; sao lưu etcd; đổi cấu hình trong Git; áp lên MỘT node, kiểm <code>readyz</code> và log, load balancer vẫn còn hai node khoẻ; rồi mới sang node tiếp; có điều kiện quay lui định sẵn. Đào sâu: <em>"Vì sao admission webhook không bảo vệ được manifest static pod?"</em> — kubelet đọc tệp trực tiếp, không qua apiserver. Lỗi hay gặp: đổi cả ba node cùng lúc "cho nhanh".</p>

<h3>15. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài kề: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1 — Phương pháp gỡ lỗi cụm</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 — Node NotReady</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 — Mạng hỏng</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Log và chỉ số</a>.</li>
<li>Các thành phần: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 etcd</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5 static pod và DaemonSet</a>; sao lưu và khôi phục: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>.</li>
<li>Điều phối sự cố, trực ca: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn — sẽ học kỹ ở đó). Cảnh báo cho cụm: khoá <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 10</h3>
<p>Trong sổ tay gỡ lỗi của mốc 10 thêm hai trang: "kubectl refused — apiserver" (thí nghiệm B: dòng <code>crictl logs</code> thật bạn thấy, đường dẫn tệp, lệnh sửa) và "Pod Pending không sự kiện — scheduler" (thí nghiệm A). Mỗi trang gồm: triệu chứng, ba lệnh chỉ-đọc đầu tiên, bằng chứng thật, thay đổi duy nhất và cách quay lui. <strong>Đạt khi:</strong> một bạn khác chỉ có hai trang đó mà tự cứu được cụm lab bị phá giống thí nghiệm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-10-3-control-plane-hong/01-chuoi-chang.mjs</code>. Thêm tệp <code>hong/scheduler-leader-elect.yaml</code> do bạn tự sinh (chạy <code>sed 's#--leader-elect=true#--leader-elect=ture#' chay/cka-10-3-control-plane-hong/tot/kube-scheduler.yaml &gt; chay/cka-10-3-control-plane-hong/hong/scheduler-leader-elect.yaml</code>); trước khi chạy, đoán nó dừng ở chặng nào và vì sao chương trình có thể <em>không</em> bắt được lỗi này (gợi ý: nó chỉ kiểm tên cờ, không kiểm giá trị).</li>
<li>Trong <code>kich-ban-cp.yaml</code>, thêm kịch bản "scheduler và controller-manager cùng chết" rồi chạy <code>02-trieu-chung.mjs</code>: A2 dừng ở đâu?</li>
<li>Chạy <code>03-khop-chung-chi.mjs</code> và đổi <code>-days 365</code> thành <code>-days 20</code>: lệnh <code>-checkend</code> 30 ngày cho kết quả gì?</li>
<li>Trên cụm 3 VM, làm thí nghiệm A (mục 10), chép lại câu lỗi trong <code>crictl logs</code> và lệnh sửa.</li>
</ol><p><strong>Đạt khi:</strong> bạn đoán đúng kết quả bước 1–3 trước khi chạy, và có dòng log thật từ bước 4 để dán vào sổ tay.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy trực tiếp từ tệp YAML trên node, không qua scheduler; control plane kubeadm chạy theo cách này.</span></div>
<div class="kv"><span class="k">Mirror Pod (pod phản chiếu)</span><span class="v">Bản chỉ-đọc kubelet tạo trong apiserver để kubectl nhìn thấy static pod; xoá nó không dừng container thật.</span></div>
<div class="kv"><span class="k">crictl</span><span class="v">Công cụ dòng lệnh nói chuyện CRI với container runtime; dùng thay docker trên node Kubernetes.</span></div>
<div class="kv"><span class="k">Sandbox</span><span class="v">Khung mạng/namespace mà runtime tạo cho một Pod trước khi chạy container; <code>crictl pods</code> liệt kê chúng.</span></div>
<div class="kv"><span class="k">Lease (hợp đồng thuê có hạn)</span><span class="v">Đối tượng nhỏ được gia hạn định kỳ; scheduler và controller-manager dùng để biết ai đang cầm quyền (leader).</span></div>
<div class="kv"><span class="k">Leader election (bầu người cầm quyền)</span><span class="v">Cơ chế để nhiều bản scheduler/controller-manager chỉ có một bản làm việc.</span></div>
<div class="kv"><span class="k">DirectoryOrCreate</span><span class="v">Kiểu hostPath: nếu thư mục không có thì kubelet tạo thư mục rỗng — nguồn của nhiều lỗi "không có tệp".</span></div>
<div class="kv"><span class="k">SAN (Subject Alternative Name — tên thay thế của chủ thể)</span><span class="v">Danh sách tên DNS/IP mà chứng chỉ được phép đại diện; thiếu IP là máy chủ bị từ chối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm control plane từ dưới lên: kubelet/containerd → etcd → apiserver → scheduler và controller-manager; dừng ở nấc hỏng đầu tiên.</li>
<li>Khi apiserver chết, kubectl vô dụng: công cụ của bạn là <code>crictl ps -a</code>, <code>crictl logs</code>, <code>journalctl -u kubelet</code> và chính tệp manifest.</li>
<li>Một static pod đi qua năm chặng (đọc tệp, kiểm Pod, kéo ảnh, chạy, khoẻ); chặng nào hỏng thì bằng chứng nằm ở chỗ khác nhau.</li>
<li>Sửa manifest: sao lưu NGOÀI thư mục, đổi MỘT chỗ, chờ kubelet, xem container mới, kiểm <code>readyz</code>; tệ hơn thì quay lui.</li>
<li>Scheduler chết: Pod mới Pending và Events trống; controller-manager chết: không có ReplicaSet/Pod thay thế, node không bị đánh dấu Unknown; pod cũ vẫn phục vụ.</li>
<li>Admission không bảo vệ được manifest static pod; thứ bảo vệ là Git, kiểm tự động, đổi từng node một và cảnh báo.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Trang chính thức: kubelet đọc thư mục manifest, mirror Pod và các giới hạn của static pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">Cách dùng crictl để xem Pod, container và log ngay trên node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Cách tiếp cận chung khi cụm hỏng: xem node, đọc log thành phần.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/troubleshooting-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting kubeadm</span><span class="lc-sub">Các lỗi kubeadm hay gặp và cách xử lý.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Kiểm hạn và gia hạn chứng chỉ control plane.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại (có vụ Reddit 2023).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Broken networking: CNI failures, DNS failures and kube-proxy|||10.4 — Mạng hỏng: CNI lỗi, DNS lỗi và kube-proxy",
      slug: "cka-10-4-mang-hong",
      type: "LESSON",
      isFreePreview: true,
      description: "Gỡ lỗi mạng cụm bằng thang năm nấc (sandbox CNI → pod cùng node → pod khác node → ClusterIP → tên DNS): phân biệt NXDOMAIN, SERVFAIL, bị từ chối và treo, đọc log CoreDNS/CNI/kube-proxy, kèm demo DNS thật, mô phỏng và ba thí nghiệm phá-rồi-chữa trên 3 máy ảo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · Broken networking</span>
<h2>When cluster networking breaks: Pods stuck in ContainerCreating, Service names that will not resolve, a ClusterIP that hangs — test layer by layer from the Pod IP up to the DNS name, and read the KIND of failure</h2>
<p class="lead">When cluster networking breaks, a beginner usually sees one sentence: "it cannot connect". This lesson splits that sentence into five rungs — sandbox creation (CNI), Pod to Pod on the same node, Pod to Pod across nodes, ClusterIP, DNS name — and teaches you to read four different failure signals (NXDOMAIN, SERVFAIL, refused, timed out), each pointing at a different culprit. By the end you can go from symptom to broken component in a few commands, and you know where to read the CoreDNS, CNI and kube-proxy logs.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-4-mang-hong/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-4-mang-hong/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in chapter 6: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> (every Pod has its own IP, CNI is called when the sandbox is created, kube-proxy writes the rules for Services), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> (Calico/Cilium/Flannel, encapsulation or direct routing), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> (the Corefile, the dnsutils Pod, ndots) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> (EndpointSlices, why a Service has no endpoints). Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> gave the general decision tree "kubectl → node → control plane → network". This lesson is the LAST branch of that tree: the control plane is healthy, yet Pods cannot talk to each other.</p></div>
<p>Chapter 6 taught the mechanism <em>when it works</em>. This lesson goes the other way: you are on call, someone says "web cannot reach api", and you must find which rung is broken in a short time. Three things are new compared with chapter 6: (1) the <strong>five-rung ladder</strong> and the double test for DNS; (2) the <strong>four failure signals</strong> — because "hangs" and "refused at once" point at two different culprits; (3) a <strong>map of logs</strong>: which failure to read in which log, and where.</p>
<p>An analogy for the whole lesson — a building with three systems. <strong>CNI is the plumbing</strong> between rooms (a room that was just built is unusable without pipes: a Pod stuck in ContainerCreating). <strong>Service + kube-proxy is the internal switchboard</strong> (extension 8001 is a virtual number; the switchboard looks up a table and connects you to whoever is on duty). <strong>CoreDNS is the phone book</strong>: you dial the name "accounting" and the book returns an extension. A call can fail in four ways: <em>the book says "no such name"</em> (NXDOMAIN), <em>the book itself breaks mid-lookup</em> (SERVFAIL), <em>the switchboard says "nobody is on duty at that number"</em> (refused), or <em>it rings and rings with no answer</em> (timed out). Each points at a different place — that is the backbone of this lesson.</p>

<h3>2. Four failure signals: the same "cannot connect", four different culprits</h3>
<p>Before touching the cluster, LOOK at these four signals using a real program. The program below starts three tiny "DNS servers" in Node (<code>node:dgram</code>) on <code>127.0.0.1</code>, adds one port nobody listens on and one that listens but never answers, then asks each of them with Node's real resolver. It is <strong>not CoreDNS and there is no Kubernetes</strong> — it only shows that each kind of failure leaves a different mark. This is one run on the authoring machine; the milliseconds on your machine will differ.</p>
<div class="out">CHẠY THẬT trên máy soạn (macOS arm64, Node v26.8.1): một lần chạy, mili-giây sẽ khác trên máy bạn.
Không phải Kubernetes: bốn "máy chủ DNS" tự viết + một cổng không ai nghe, chỉ để so các dấu hiệu lỗi.

-- DNS qua UDP (resolver thật của Node, mỗi lần hỏi 1 lượt, chờ tối đa 700 ms) --
A. máy chủ sống, có tên                                → có câu trả lời: 10.96.10.10    sau    2 ms
B. máy chủ sống, tên KHÔNG tồn tại                     → LỖI ENOTFOUND                  sau    1 ms
C. máy chủ sống nhưng tự báo lỗi nội bộ                → LỖI ESERVFAIL                  sau    0 ms
D. không có ai nghe ở cổng (như Service 0 endpoint)    → LỖI ECONNREFUSED               sau    0 ms
E. gói tới nơi nhưng không ai trả lời (như bị thả)     → LỖI ETIMEOUT                   sau  704 ms

-- Cùng ý với TCP (kết nối HTTP) --
F. cổng đóng                                           → LỖI ECONNREFUSED               sau   24 ms
G. cổng mở nhưng ứng dụng không trả lời                → HẾT THỜI GIAN (bên kia im lặng) sau  711 ms</div>
<p>Reading the result. <strong>NXDOMAIN</strong> (Node calls it <code>ENOTFOUND</code>): the DNS server is alive, answers at once, and says "that name does not exist". <strong>SERVFAIL</strong> (<code>ESERVFAIL</code>): the server is alive but hit an error while looking for the answer. <strong>Refused</strong> (<code>ECONNREFUSED</code>): a machine exists at that address but nothing listens on the port — the reply arrives almost instantly. <strong>Timed out</strong> (<code>ETIMEOUT</code>): the packet was lost, or the other side received it and stayed silent; you wait the full timeout (700 ms here; <code>nslookup</code> inside a Pod usually waits much longer). Lines F/G show the same idea over TCP: a closed port is refused at once, an open port whose application never answers waits until the deadline.</p>
<p>Now put it in the cluster. This table is worth memorising — every later section uses it. The "usually" column rests on how kube-proxy in iptables mode works (lesson 6.4: when a Service has no ready endpoint, kube-proxy writes a <code>REJECT</code> rule, so packets are refused at once instead of hanging); other modes may differ, so treat it as a <em>hypothesis to confirm</em>, not as proof.</p>
<table>
<thead><tr><th>Signal you see</th><th>Literal meaning</th><th>In a cluster it is usually</th><th>Ask next</th></tr></thead>
<tbody>
<tr><td><code>NXDOMAIN</code> ("can't find … NXDOMAIN")</td><td>The book is alive and says the name does not exist</td><td>Mistyped name, wrong namespace, Service not created or already deleted</td><td>Does <code>kubectl get svc -A</code> show that name?</td></tr>
<tr><td><code>SERVFAIL</code></td><td>The book is alive but fails during the lookup</td><td>CoreDNS cannot reach its upstream, a loop, or the kubernetes plugin cannot talk to the apiserver</td><td>CoreDNS <code>logs</code>, the Corefile (lesson 6.3)</td></tr>
<tr><td>Refused at once ("connection refused")</td><td>A path exists, nobody listens on the port</td><td>The Service has no ready endpoint (CoreDNS scaled to 0, or Pods not Ready)</td><td><code>kubectl get endpointslices</code> for that Service</td></tr>
<tr><td>Timed out ("timed out", "no servers could be reached")</td><td>The packet is lost, or received and ignored</td><td>A NetworkPolicy drops it, CNI between nodes is broken, kube-proxy rules are missing</td><td>The five-rung ladder (section 3) to narrow it down</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating every "cannot resolve" as a DNS problem and tweaking CoreDNS.</strong> A DNS "timed out" usually only means packets cannot reach CoreDNS — the culprit may be a NetworkPolicy, the CNI or kube-proxy while CoreDNS is perfectly healthy. Conversely "NXDOMAIN" proves CoreDNS is working: editing the Corefile then is the wrong place. The first job is always to <em>read the kind of failure</em>, and only then choose the component to open.</p></div>

<h3>3. The five-rung ladder: go from the bottom up, stop at the first broken rung</h3>
<p>Cluster networking is a stack of dependencies: a DNS name depends on a ClusterIP, a ClusterIP depends on kube-proxy rules and Pod IPs, Pod IPs depend on the CNI. When one rung breaks, every rung above it breaks too — so if you start at the top (testing the DNS name) you will not know where the fault is. In lesson 10.1 you learned to "follow the dependency order"; this is that idea applied to networking.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Rung 0</span><span class="lz-t">The Pod's sandbox</span><span class="lz-d">Can the Pod be created and get an IP? If not ⇒ ContainerCreating (the CNI on that node).</span></div>
<div class="lz-step"><span class="lz-k">Rung 1</span><span class="lz-t">Pod ↔ Pod, same node</span><span class="lz-d">Call a Pod IP on the same node directly. Fails ⇒ in-node networking, the node firewall, NetworkPolicy.</span></div>
<div class="lz-step"><span class="lz-k">Rung 2</span><span class="lz-t">Pod ↔ Pod, other node</span><span class="lz-d">Call a Pod IP on another node directly. Fails ⇒ the path between nodes (routes, encapsulation, firewall).</span></div>
<div class="lz-step"><span class="lz-k">Rung 3</span><span class="lz-t">The Service ClusterIP</span><span class="lz-d">Call the virtual address by number. Fails ⇒ kube-proxy, or the Service has no endpoints.</span></div>
<div class="lz-step"><span class="lz-k">Rung 4</span><span class="lz-t">The DNS name</span><span class="lz-d">Call by name. Fails while the rungs below are fine ⇒ CoreDNS or the path to CoreDNS.</span></div>
</div>
<p><strong>The double test for rung 4.</strong> A Pod asks DNS through the ClusterIP of the <code>kube-dns</code> Service (the address in the Pod's <code>/etc/resolv.conf</code>). So when a name does not resolve, ask <em>twice</em>: once with the default configuration, once straight at the IP of a CoreDNS Pod (<code>nslookup name CoreDNS-pod-IP</code>). Direct works but default hangs ⇒ CoreDNS is healthy and the path through the kube-dns ClusterIP is broken (kube-proxy). Both hang ⇒ packets cannot reach CoreDNS (NetworkPolicy, CNI). One extra test, one branch eliminated.</p>
<p>Here is a small simulation that reads <code>kich-ban.yaml</code> (the results of six tests an on-call engineer ran — hand-written data) and applies exactly the logic "go from low to high, stop at the first broken rung". It has no real packets; the point is to practise reading the <em>combination</em> of results. Below are 6 of the 10 scenarios (a <code>…</code> line marks something cut out).</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: "Cluster Networking" và "Network Plugins" (mô hình mạng, CNI), "Virtual IPs and Service Proxies" (kube-proxy, Service không endpoint bị từ chối), "Debugging DNS Resolution".
BỎ QUA: không có gói tin, không có node; chương trình chỉ ĐỌC kết quả phép thử trong kich-ban.yaml rồi suy ra nấc đáng nghi. Kết luận là GIẢ THUYẾT cần xác nhận bằng lệnh nêu kèm, không phải bằng chứng.
…
S1 — Pod mới trên w2 kẹt ContainerCreating
   phép thử: sandbox=khong-tao-duoc · cùng node=khong-thu · khác node=khong-thu · ClusterIP=khong-thu · DNS(IP CoreDNS)=khong-thu · DNS(mặc định)=khong-thu
   nấc đáng nghi: 0 · tạo sandbox/gắn mạng cho Pod (CNI trên node đó)
   lệnh xác nhận đầu tiên: kubectl describe pod &lt;pod&gt;  → mục Events; rồi trên node: ls /etc/cni/net.d /opt/cni/bin; journalctl -u containerd
…
S3 — Service cũ chạy, Service mới tạo hôm nay thì treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=timeout · DNS(IP CoreDNS)=ok · DNS(mặc định)=ok
   nấc đáng nghi: 3 · Service: treo = gói đi mất. Luật kube-proxy thiếu/cũ trên node, hoặc NetworkPolicy thả
   lệnh xác nhận đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide; kubectl -n kube-system logs &lt;pod kube-proxy của node&gt;; trên node: curl -s localhost:10249/proxyMode
…
S4 — Gọi ClusterIP bị từ chối ngay, IP pod thì thông
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=refused · DNS(IP CoreDNS)=ok · DNS(mặc định)=ok
   nấc đáng nghi: 3 · Service: bị từ chối ngay = KHÔNG có endpoint sẵn sàng (kube-proxy REJECT)
   lệnh xác nhận đầu tiên: kubectl get endpointslices -l kubernetes.io/service-name=&lt;svc&gt;   (selector? readiness?) — bài 6.4
…
S6 — Hỏi thẳng IP pod CoreDNS thì được, hỏi qua ClusterIP kube-dns thì treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=ok · DNS(mặc định)=timeout
   nấc đáng nghi: 4 · DNS: CoreDNS khoẻ nhưng đường qua ClusterIP của kube-dns hỏng (kube-proxy trên node đó)
   lệnh xác nhận đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide; so luật của Service kube-dns trên node
…
S7 — Mọi tên đều bị từ chối ngay (CoreDNS vừa bị scale về 0)
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=khong-thu · DNS(mặc định)=refused
   nấc đáng nghi: 4 · DNS: Service kube-dns không có endpoint sẵn sàng ⇒ CoreDNS không chạy hoặc chưa Ready
   lệnh xác nhận đầu tiên: kubectl -n kube-system get deploy coredns; kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns
…
S8 — Hỏi IP pod CoreDNS cũng treo, qua ClusterIP cũng treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=timeout · DNS(mặc định)=timeout
   nấc đáng nghi: 4 · DNS: gói không tới được CoreDNS (NetworkPolicy chặn cổng 53, hoặc CNI giữa node)
   lệnh xác nhận đầu tiên: kubectl get netpol -A; thử hỏi IP pod CoreDNS từ pod cùng node với CoreDNS rồi từ node khác
…</div>
<p>Look at S3 and S4: both are "cannot reach the ClusterIP" but with different signals — <em>hanging</em> points at kube-proxy rules or dropped packets, while <em>refused at once</em> points at empty endpoints. And S6 differs from S8 only thanks to the double test: in both, the default name lookup hangs, but in S6 asking the CoreDNS Pod IP directly still works (the fault is on the kube-dns ClusterIP path, i.e. kube-proxy), while in S8 even the direct question hangs (packets cannot reach CoreDNS). These distinctions save dozens of minutes.</p>
<p><strong>One rule for every "hang".</strong> A hang means packets are lost, and the number one culprit is a <strong>NetworkPolicy</strong> (most often at rungs 1 and 4), so the first command is <code>kubectl get netpol -A</code> (the script below has it in section 2). A hang with <em>no</em> NetworkPolicy touching that Pod ⇒ suspect the CNI (the path between nodes) or kube-proxy (the Service rules).</p>
<p>To run this ladder on your cluster without remembering each command, here is the script <code>thang-mang.sh</code> — read-only, except for one <code>dnsutils</code> Pod used to ask DNS and throw-away busybox Pods (<code>--rm</code>). Run it from a machine with <code>kubectl</code>; read every command before running it.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cluster network debugging ladder — read-only, except one test Pod (dnsutils) and throw-away busybox Pods.
# Usage:  ./thang-mang.sh &lt;service-name&gt; &lt;namespace&gt;      example: ./thang-mang.sh web default
SVC="&#36;{1:-web}"; NS="&#36;{2:-default}"
KIEM_IMG=registry.k8s.io/e2e-test-images/agnhost:2.39

echo "== 0. nodes and the system networking Pods"
kubectl get nodes -o wide
kubectl -n kube-system get pods -o wide | grep -E 'NAME|coredns|kube-proxy|calico|cilium|flannel|weave'

echo "== 1. which Pods are stuck? (ContainerCreating = rung 0: CNI/sandbox)"
kubectl get pods -A -o wide | grep -E 'NAME|ContainerCreating|CrashLoop|Pending'

echo "== 2. does Service $NS/$SVC have ready endpoints?"
kubectl -n "$NS" get svc "$SVC" -o wide
kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC"
# a NetworkPolicy that drops packets leaves the Service with endpoints but calls hang
kubectl get netpol -A

echo "== 3. CoreDNS and the kube-dns Service"
kubectl -n kube-system get deploy coredns
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns

echo "== 4. test each layer from a Pod in namespace $NS"
kubectl -n "$NS" get pod dnsutils &gt;/dev/null 2&gt;&amp;1 || kubectl -n "$NS" run dnsutils --image="$KIEM_IMG" --command -- sleep 3600
kubectl -n "$NS" wait --for=condition=Ready pod/dnsutils --timeout=90s
POD_IP=$(kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC" -o jsonpath='{.items[0].endpoints[0].addresses[0]}')
POD_PORT=$(kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC" -o jsonpath='{.items[0].ports[0].port}')
CLUSTER_IP=$(kubectl -n "$NS" get svc "$SVC" -o jsonpath='{.spec.clusterIP}')
SVC_PORT=$(kubectl -n "$NS" get svc "$SVC" -o jsonpath='{.spec.ports[0].port}')
DNS_POD_IP=$(kubectl -n kube-system get pods -l k8s-app=kube-dns -o jsonpath='{.items[0].status.podIP}')
echo "   target pod IP=$POD_IP:$POD_PORT  ClusterIP=$CLUSTER_IP:$SVC_PORT  CoreDNS pod IP=$DNS_POD_IP"

echo "-- 4a. call the pod IP directly"
kubectl -n "$NS" run thu-ip --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 "http://$POD_IP:$POD_PORT" &gt;/dev/null &amp;&amp; echo "   OK" || echo "   NO ANSWER"
echo "-- 4b. call the ClusterIP"
kubectl -n "$NS" run thu-cip --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 "http://$CLUSTER_IP:$SVC_PORT" &gt;/dev/null &amp;&amp; echo "   OK" || echo "   NO ANSWER"
echo "-- 4c. ask the CoreDNS pod IP directly"
kubectl -n "$NS" exec dnsutils -- nslookup "$SVC.$NS.svc.cluster.local" "$DNS_POD_IP"
echo "-- 4d. ask with the Pod's default configuration (through the kube-dns ClusterIP)"
kubectl -n "$NS" exec dnsutils -- nslookup "$SVC.$NS.svc.cluster.local"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your 3 VMs you should see:</strong> section 0 lists Ready nodes and the <code>coredns</code>, <code>kube-proxy</code> and your CNI's Pods (names depend on the CNI you installed) in <code>Running</code>. Section 1 prints only the header line if no Pod is stuck. Section 2 shows the Service with at least one EndpointSlice line. Section 4 prints the target Pod IP, the ClusterIP and the CoreDNS Pod IP; the four tests 4a–4d all print <code>OK</code> or an <code>Address:</code> answer (the exact words of <code>nslookup</code> depend on the version). <strong>Done when:</strong> running it against a healthy Service <code>web</code> passes all four tests, and you can say which line belongs to which rung.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — testing DNS from the node itself or from your own laptop.</strong> A node does not use CoreDNS as its DNS server (by default it uses the operating system's DNS), so <code>nslookup web.default.svc.cluster.local</code> typed on a node always says the name does not exist — that is not a cluster fault. Every cluster-network test must run <strong>from inside a Pod</strong>, in the right namespace and with the same kind of networking as the failing application. Likewise do not <code>ping</code> a ClusterIP: it is a virtual address and the rules only match TCP/UDP on the Service's port (lesson 6.4).</p></div>

<h3>4. A Pod stuck in ContainerCreating because of the CNI</h3>
<p>Symptom: the Pod has been placed on a node but stays <code>ContainerCreating</code>, with no container running. This happens <em>before</em> your application starts — so there is no <code>kubectl logs</code> to read. The evidence is in the Pod's Events and on the node.</p>
<p>Before the five steps, three terms. <strong>CNI</strong> is the standard by which the runtime calls small programs that wire up a Pod's network. A <strong>conflist</strong> is a JSON file in <code>/etc/cni/net.d</code> listing the CNI plugins that run <em>one after another</em>, the upper plugin finishing before the next (like a chain of middleware in Express). The <strong>sandbox</strong> is the Pod's "shell" that the runtime builds first to hold the network namespace; your containers then plug into it. A minimal conflist:</p>
<pre><code class="language-json">{ "cniVersion": "1.0.0", "name": "mang-pod",
  "plugins": [
    { "type": "bridge", "bridge": "cni0", "ipam": { "type": "host-local", "subnet": "10.244.1.0/24" } },
    { "type": "portmap", "capabilities": { "portMappings": true } }
  ] }</code></pre>
<p>Reading it: the <code>bridge</code> plugin (a program of the same name in <code>/opt/cni/bin</code>) attaches the Pod to the <code>cni0</code> bridge and, through the <code>ipam</code> block (IPAM = the part that hands out IP addresses), asks for an IP in <code>10.244.1.0/24</code>; then <code>portmap</code> runs. <strong>ADD</strong> is the name of the command the runtime sends to each plugin: "wire up the network for this sandbox". A missing program, or IPAM out of addresses ⇒ ADD fails.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubelet asks for a sandbox</span><span class="lz-d">The kubelet takes the Pod and calls the runtime over CRI: "create a sandbox for this Pod".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">the runtime looks for CNI config</span><span class="lz-d">containerd reads <code>/etc/cni/net.d</code>: no valid file ⇒ "network not ready".</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">plugins are called (ADD)</span><span class="lz-d">Each program in <code>/opt/cni/bin</code> named in the conflist runs; one missing or failing ⇒ failure.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">an IP is allocated (IPAM)</span><span class="lz-d">A plugin asks for an address in the node's block; no addresses left ⇒ failure.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">kubelet records an event and retries</span><span class="lz-d">The failure shows as a Warning <code>FailedCreatePodSandBox</code>; the kubelet retries with growing delays.</span></div>
</div>
<p>Two failure kinds differ in <em>node state</em>, and beginners often confuse them. If there is <strong>no CNI configuration at all</strong> (an empty directory, or only wrongly-named files), the runtime reports <code>NetworkReady=false</code> (the wording you often see: "cni plugin not initialized") and the kubelet marks the <strong>node NotReady</strong> — lesson 2.3 showed you that on a freshly built cluster. If the <strong>config file is present but a plugin program is missing, or IPAM is out of addresses</strong>, the runtime still considers the network ready, the node stays <strong>Ready</strong>, but every new Pod fails at ADD. A Ready node does not guarantee that new Pods can be created.</p>
<p>The simulation below reads <code>node-cni.yaml</code> (the assumed state of six nodes, hand-written) and runs steps 2–4 above. It keeps the rule "by default one file is loaded, in name order; only the extensions <code>.conf</code>, <code>.conflist</code>, <code>.json</code> count" and ignores everything else (it runs no real plugin; the IPAM part only compares the block's address count with the Pod count, reserving 3 addresses as a safety margin). Here are the four most commonly broken nodes.</p>
<div class="out">MÔ PHỎNG (không phải containerd/CNI thật) — quy tắc theo kubernetes.io "Network Plugins" + bài 2.3/6.1 của khoá: runtime nạp cấu hình CNI từ /etc/cni/net.d (mặc định một tệp, theo thứ tự tên), chỉ tệp đuôi .conf/.conflist/.json được tính; lúc ADD mới chạy từng chương trình trong /opt/cni/bin.
BỎ QUA: không chạy plugin thật, không có veth/route. Phần IPAM chỉ so SỐ ĐỊA CHỈ của khối với số Pod đang chạy, dùng cận an toàn: coi 3 địa chỉ (mạng, broadcast, gateway) là không dùng được; CNI khác nhau chia địa chỉ khác nhau.
…
node w2 — ai đó đổi tên tệp cấu hình để 'tạm thử' rồi quên
   /etc/cni/net.d: 10-calico.conflist.bak   · /opt/cni/bin: bandwidth, calico, calico-ipam, host-local, loopback, portmap
   bỏ qua (đuôi không được nạp): 10-calico.conflist.bak
   KẾT QUẢ: không có cấu hình nào ⇒ NetworkReady=false (cni plugin not initialized); node báo NotReady, Pod mới kẹt ContainerCreating
   nhìn ở đâu: kubectl describe node (Conditions) · journalctl -u containerd · ls /etc/cni/net.d
…
node w4 — tệp cấu hình còn, chương trình plugin trong conflist thì không có
   /etc/cni/net.d: 10-calico.conflist   · /opt/cni/bin: host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 10-calico.conflist
   KẾT QUẢ: Pod mới LỖI lúc ADD: không tìm thấy plugin "calico" trong /opt/cni/bin ⇒ ContainerCreating, Events có FailedCreatePodSandBox
   (lưu ý: node vẫn có thể báo Ready vì tệp cấu hình hợp lệ — chương trình mới là cái thiếu)
   nhìn ở đâu: kubectl describe pod → Events · ls /opt/cni/bin · pod cài CNI của node đó (init container)
…
node w5 — đổi CNI cũ → mới nhưng tệp của CNI cũ nằm trước theo thứ tự tên
   /etc/cni/net.d: 05-flannel.conflist, 10-calico.conflist   · /opt/cni/bin: bandwidth, calico, calico-ipam, host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 05-flannel.conflist  — còn 1 tệp khác bị lờ đi
   KẾT QUẢ: Pod mới LỖI lúc ADD: không tìm thấy plugin "flannel" trong /opt/cni/bin ⇒ ContainerCreating, Events có FailedCreatePodSandBox
   (lưu ý: node vẫn có thể báo Ready vì tệp cấu hình hợp lệ — chương trình mới là cái thiếu)
   nhìn ở đâu: kubectl describe pod → Events · ls /opt/cni/bin · pod cài CNI của node đó (init container)
…
node w6 — CNI dùng khối podCIDR của node (kiểu bridge + host-local); khối chỉ /26 (64 địa chỉ) trong khi kubelet cho phép tới 110 pod
   /etc/cni/net.d: 10-bridge.conflist   · /opt/cni/bin: bridge, host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 10-bridge.conflist
   KẾT QUẢ: khối 10.244.6.0/26 có 64 địa chỉ, đã có 61 Pod ⇒ hết địa chỉ cấp phát (IPAM báo không còn IP trong dải) ⇒ Pod mới kẹt ContainerCreating
   nhìn ở đâu: kubectl get node &lt;tên&gt; -o jsonpath="{.spec.podCIDR}" · cờ --node-cidr-mask-size của controller-manager · maxPods của kubelet
…</div>
<p>Four cases, four familiar causes. <strong>w2</strong>: someone "temporarily" renamed the file to <code>.bak</code> — the runtime does not load that extension, so the node behaves as if no CNI were installed. <strong>w4</strong>: the file exists but the program is missing — new Pods fail, the node stays Ready. <strong>w5</strong>: the cluster switched from one CNI to another, but the old CNI's file remains in the directory and sorts <em>first</em> by name (<code>05-</code> before <code>10-</code>) — the runtime picks the old file; this is one reason lesson 6.2 advises almost never changing the CNI on a running cluster. <strong>w6</strong>: the node's Pod block is smaller than the number of Pods the kubelet allows (the kubelet's default <code>maxPods</code> is 110; the per-node block size is set by the controller-manager's <code>--node-cidr-mask-size</code>, default /24 for IPv4) — out of addresses, new Pods stick.</p>
<p><strong>Why are the CNI's own Pods not stuck by... the CNI itself?</strong> A good question. Pods such as <code>calico-node</code>, <code>cilium</code>, <code>kube-flannel-ds</code> — and also <code>kube-proxy</code> — run with <code>hostNetwork: true</code>: they use the node's network directly and need no IP from the CNI. That lets them start on a node with no Pod network and then drop the config file into <code>/etc/cni/net.d</code> themselves (usually via an init container). Diagnostic consequence: "every Pod is stuck in ContainerCreating except the networking system Pods" is a very characteristic sign.</p>
<p><strong>The classic case of a freshly built cluster: <code>kubeadm init</code> is done but no CNI is installed.</strong> The node reports <code>NotReady</code>, and the <code>coredns</code> Pods sit in <code>Pending</code> (a NotReady node carries a taint, so nothing is placed) or <code>ContainerCreating</code> (placed, but there is no network to build the sandbox). CoreDNS cannot run before a CNI exists, so "DNS is broken" here is really <strong>rung 0</strong>, not rung 4. The fix: install the CNI (lesson 2.3; changing CNI is lesson 6.2) and <em>do not touch CoreDNS</em>; once the network exists it starts by itself.</p>
<p>The reading order — do it as soon as you see ContainerCreating:</p>
<pre><code class="language-bash">kubectl describe pod &lt;stuck-pod&gt; | sed -n '/^Events/,$p'     # look for a Warning FailedCreatePodSandBox
kubectl get pod &lt;stuck-pod&gt; -o wide                          # the NODE column: which node is the fault on?
kubectl get pods -A -o wide --field-selector spec.nodeName=&lt;node&gt; | grep -E 'NAME|kube-system'   # is that node's CNI Pod running?
# then on that node itself:
ls -l /etc/cni/net.d /opt/cni/bin
sudo crictl info | grep -B2 -A6 NetworkReady               # the runtime says for itself whether the network is ready
sudo journalctl -u containerd --since "10 min ago" --no-pager | grep -i cni | tail -n 20</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> in the Events a Warning of the form <code>FailedCreatePodSandBox</code> with a description — the phrases worth searching for are <code>cni plugin not initialized</code>, <code>failed to find plugin</code> (with the plugin name and <code>/opt/cni/bin</code>), or a sentence about running out of IP addresses in a range; the exact words depend on the containerd and CNI versions, so search for the key phrase instead of matching word for word. <code>crictl info</code> prints an object that includes a <code>NetworkReady</code> condition. <code>ls</code> shows the config file (extension <code>.conflist</code> or <code>.conf</code>) and the plugin programs. <strong>Done when:</strong> you can name one of the three cause groups (no config / missing plugin / out of IPs) from those very lines.</p></div>
<table>
<thead><tr><th>You see</th><th>Likely cause</th><th>Direction of the fix (after confirming)</th></tr></thead>
<tbody>
<tr><td>Just after <code>kubeadm init</code>, node NotReady, <code>coredns</code> Pending/ContainerCreating</td><td>No CNI installed yet (rung 0); CoreDNS waits for the network</td><td>Install a CNI per lesson 2.3/6.2; do not edit or scale CoreDNS</td></tr>
<tr><td><code>/etc/cni/net.d</code> empty, node NotReady</td><td>CNI not installed, or the node's CNI Pod cannot run</td><td>Inspect the node's CNI Pod (<code>describe</code>, <code>logs</code>, init containers too); fix why it cannot run (image, permissions, wrong network range)</td></tr>
<tr><td>A <code>.bak</code>, <code>.orig</code> or oddly named file</td><td>The file was renamed or moved</td><td>Restore the right name; the runtime usually notices directory changes — if not, read <code>journalctl -u containerd</code> before thinking of a restart</td></tr>
<tr><td>Two conflist files side by side</td><td>Left over from an old CNI</td><td>Remove the old CNI's file only when sure nothing uses it anymore; note the file name before deleting</td></tr>
<tr><td><code>failed to find plugin</code></td><td>A plugin program is missing from <code>/opt/cni/bin</code></td><td>Let the node's CNI Pod reinstall (delete the CNI Pod on that node; the DaemonSet recreates it)</td></tr>
<tr><td>An out-of-addresses error</td><td>The Pod block is too small for the Pod count, or addresses are not released</td><td>Read the node's <code>spec.podCIDR</code> and compare with <code>maxPods</code>; redesign the block size (a build-time job — lessons 2.2/2.4)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting the stuck Pod or running <code>rollout restart</code> and celebrating when it "fixes itself".</strong> The Pod is recreated; if the scheduler puts it on a healthy node it runs and you think you fixed it — while the broken node is untouched, and the next Pod to land there will stick. ContainerCreating caused by the CNI is a problem of the <em>node</em>, not of the Pod: always look at the NODE column, then go to that node.</p></div>

<h3>5. Service names that do not resolve</h3>
<p>This is rung 4. Remember that rungs 0–3 should already be fine (if not, go back to the ladder). Four groups of causes, by the signals in the table of section 2:</p>
<p><strong>5.1 NXDOMAIN — the name is wrong; DNS is not broken.</strong> The most common cause, and CoreDNS is doing its job. A Service's full name is <code>&lt;service&gt;.&lt;namespace&gt;.svc.cluster.local</code>. A Pod in namespace <code>thu</code> that types <code>web</code> gets it completed to <code>web.thu.svc.cluster.local</code> thanks to the search list in <code>resolv.conf</code> (lesson 6.3 explained it, along with <code>ndots</code>) — meaning it only finds Services <em>in the Pod's own namespace</em>. To reach a Service in another namespace type <code>web.kho</code> or the full name. Check: <code>kubectl get svc -A | grep web</code>. A quieter cause: the Service was created in a namespace other than the one you assumed, or someone deleted it while cleaning up.</p>
<p><strong>5.2 Refused at once — CoreDNS has no ready Pod.</strong> Concretely: the <code>coredns</code> Deployment was scaled to 0 (by hand or by a cleanup tool), or both Pods are not <code>Ready</code>. The <code>kube-dns</code> Service has no endpoints, kube-proxy switches to a reject rule, so every DNS query is refused instantly and <em>every</em> name (including external ones) fails at the same moment. Two checks: <code>kubectl -n kube-system get deploy coredns</code> (the READY column) and <code>kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns</code>.</p>
<p><strong>5.3 SERVFAIL — CoreDNS is alive but failing.</strong> Two families. Family one: <em>in-cluster names</em> still resolve but <em>external names</em> SERVFAIL ⇒ the upstream (<code>forward . /etc/resolv.conf</code>) is broken or looping, like the "CoreDNS forwards to itself" case in lesson 6.3. Family two: <em>in-cluster names</em> fail too ⇒ the <code>kubernetes</code> plugin cannot talk to the apiserver (permissions, ServiceAccount, network to the apiserver). An extra sign: the CoreDNS Pod is not <code>Ready</code> and its log has a line of the form <code>Still waiting on: "kubernetes"</code> (the <code>ready</code> plugin waiting for the kubernetes plugin to sync). The first question: what does the CoreDNS log say (section 7).</p>
<p><strong>5.4 Timed out — packets do not reach CoreDNS.</strong> Use the double test (section 3). Broken only on the path through the ClusterIP ⇒ kube-proxy (section 6). Broken even for the direct path to a CoreDNS Pod IP ⇒ either a NetworkPolicy blocks port 53 (especially when a team has just applied a default-deny egress policy and forgot to allow DNS — lesson 6.3 has an example by simulation), or the path between nodes (rung 2) if the CoreDNS Pod is on a different node from the asking Pod.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the Corefile "just to be safe".</strong> Many DNS failures have nothing to do with the Corefile. Editing it before knowing the kind of failure wastes time and adds one more change to the scene (breaking the "change ONE thing" rule of lesson 10.1). Open the Corefile only when the signal is SERVFAIL or the CoreDNS log points at it.</p></div>

<h3>6. Pod IP works, ClusterIP hangs: kube-proxy stopped working — "old works, new breaks"</h3>
<p>When rungs 1–2 are fine and rung 3 hangs (not refused), suspect kube-proxy. Remember one misleading property: kube-proxy in iptables mode <strong>writes rules into the kernel and then is done</strong>; when it stops, the old rules stay and keep forwarding correctly. The result is a failure that is "slow and far from where you worked": stopping kube-proxy does not kill old Services at once, but (a) a <em>newly created</em> Service has no rules, and (b) an old Service whose endpoints <em>change</em> (a Pod is replaced) points at a dead IP. The simulation below runs exactly that timeline on one node, reading <code>dong-thoi-gian-kp.yaml</code> (hand-written events).</p>
<div class="out">MÔ PHỎNG (không phải kube-proxy thật) — quy tắc theo kubernetes.io "Virtual IPs and Service Proxies": ở chế độ iptables, kube-proxy ghi luật vào nhân; luật vẫn nằm đó khi kube-proxy dừng, và chỉ được cập nhật khi kube-proxy chạy và thấy thay đổi.
BỎ QUA: độ trễ đồng bộ (vài giây), conntrack (kết nối đang mở), chế độ IPVS/nftables. "Một nửa số kết nối" suy ra từ 2 endpoint chia đều ngẫu nhiên — chỉ là phép tính, không phải đo.

node w1
  phút  0 · kube-proxy đang chạy, luật đã nạp cho web   [kube-proxy chạy]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
  phút 10 · ai đó dừng kube-proxy trên node w1 (vd nodeSelector sai)   [kube-proxy DỪNG]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
  phút 12 · tạo Service mới api (ClusterIP 10.96.20.20) trỏ vào pod 10.244.1.8   [kube-proxy DỪNG]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
     api  10.96.20.20 KHÔNG có luật cho 10.96.20.20 ⇒ gói tới ClusterIP không được dịch ⇒ thường là kết nối treo (timeout)
  phút 15 · pod web 10.244.2.7 bị thay bằng 10.244.2.9 (rollout)   [kube-proxy DỪNG]
     web  10.96.10.10 luật còn trỏ tới IP đã chết 10.244.2.7 ⇒ khoảng 1/2 số kết nối mới rơi vào IP chết (chia đều ngẫu nhiên) ⇒ lỗi chập chờn
     api  10.96.20.20 KHÔNG có luật cho 10.96.20.20 ⇒ gói tới ClusterIP không được dịch ⇒ thường là kết nối treo (timeout)
  phút 30 · khôi phục kube-proxy   [kube-proxy chạy]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
     api  10.96.20.20 luật khớp endpoint thật ⇒ chạy tốt</div>
<p>Read minutes 10 → 15 → 30 closely. After kube-proxy stops, everything stays "green" until something changes: at minute 12 the new Service <code>api</code> has no rules so it hangs; at minute 15 a rollout makes <code>web</code>'s rules point at a dead IP, and with two endpoints split evenly about half of the new connections land on the dead IP (this is arithmetic from an even random split; the simulation measures nothing). At minute 30 kube-proxy is restored — it resyncs and everything is right again. The simulation ignores the few-second sync delay, already-open connections (conntrack) and the IPVS/nftables modes.</p>
<p>How to check on your cluster (the kind of commands you met in lessons 6.1 and 6.4):</p>
<pre><code class="language-bash">kubectl -n kube-system get ds kube-proxy                          # DESIRED = CURRENT = READY = number of nodes?
kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide     # which node is missing a Pod?
kubectl -n kube-system logs &lt;kube-proxy-pod-of-the-node&gt; --tail=30   # rule sync errors? a "Using ... Proxier" line?
# on the suspect node:
curl -s localhost:10249/proxyMode; echo                           # the running mode (iptables, ipvs, nftables)
curl -s localhost:10249/metrics | grep -E '^kubeproxy_sync_proxy_rules_last_timestamp_seconds'
date +%s                                                          # compare with the value above: how long ago was the last sync?
sudo iptables-save | grep -c KUBE-SVC                             # are there Service rules (iptables mode)?</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the DaemonSet has one Running Pod per node. Port 10249 listens on localhost only, so the <code>curl</code> commands must run on the node itself; if there is no output, read <code>mode:</code> in the <code>kube-proxy</code> ConfigMap or the "Using … Proxier" line in the log (lesson 6.1). The value of <code>kubeproxy_sync_proxy_rules_last_timestamp_seconds</code> is a Unix timestamp; if you do not see this metric, run <code>curl … | grep sync_proxy</code> to see the metric names in your version. <code>iptables-save | grep -c KUBE-SVC</code> prints a number greater than 0 when Services exist (nftables/IPVS modes use other commands — see 6.1). <strong>Done when:</strong> you can say whether kube-proxy is running on each node and how long ago its last rule sync was.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing an old Service still work and concluding kube-proxy is healthy.</strong> The right evidence is a Service <em>just created</em> or a Service <em>whose endpoints just changed</em>. When you suspect kube-proxy, test with a brand-new Service (or scale a Deployment up and down), not with something that has run since yesterday. Also, kube-proxy needs the kernel prepared in lesson 2.1 (<code>ip_forward</code>, and for CNIs that use a Linux bridge, <code>net.bridge.bridge-nf-call-iptables</code> with the <code>br_netfilter</code> module); without them failures appear in hard-to-guess ways.</p></div>

<h3>7. CoreDNS and CNI logs — where to read</h3>
<p>Five different places, and in the wrong one you see nothing. The map below says "which kind of failure → which log".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pod Events (<code>kubectl describe pod</code>)</div><div class="lz-nsub">The first place for ContainerCreating: the runtime/CNI error sentence is copied here by the kubelet. Kept only a short time (lesson 10.5).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">containerd and kubelet logs on the node (<code>journalctl -u containerd</code>, <code>-u kubelet</code>)</div><div class="lz-nsub">Where the CNI plugin reports the most detail when creating/destroying a sandbox. You already have the skill from lesson 10.2 and Linux 10.3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The CNI's Pod logs (<code>kubectl -n kube-system logs …</code>)</div><div class="lz-nsub">Calico: <code>calico-node</code>; Cilium: <code>cilium</code>; Flannel: <code>kube-flannel-ds</code>. They tell about the path between nodes, IP allocation, encapsulation. Depending on the CNI there is also a log file on the node (Calico has <code>/var/log/calico/cni/cni.log</code> — check your CNI's documentation).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS logs (<code>kubectl -n kube-system logs -l k8s-app=kube-dns</code>)</div><div class="lz-nsub">By default only errors (the <code>errors</code> plugin); to see each query you must enable the <code>log</code> plugin.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy logs (<code>kubectl -n kube-system logs &lt;pod&gt;</code>)</div><div class="lz-nsub">Rule sync errors, the mode in use; plus the metrics on port 10249 (section 6).</div></div></div>
</div>
<p><strong>Turn on per-query CoreDNS logging — temporarily.</strong> The default Corefile (see lesson 6.3) has <code>errors</code> but no <code>log</code>, so you see only errors, not "who asked for which name". To see queries, add one line <code>log</code> to the <code>.:53</code> block with <code>kubectl -n kube-system edit configmap coredns</code>. The <code>reload</code> plugin (present in the default Corefile) reloads after a short while, so no Pod restart is needed. The program below compares a sample default Corefile with the version that has <code>log</code>, showing exactly ONE differing line (pure computation, not read from a cluster).</p>
<div class="out">Corefile.mac-dinh: 18 dòng · Corefile.bat-log: 19 dòng
plugin cấp 1 trong khối .:53 (mặc định):  errors health ready kubernetes prometheus forward cache loop reload loadbalance
plugin cấp 1 trong khối .:53 (bật log):   errors log health ready kubernetes prometheus forward cache loop reload loadbalance
dòng THÊM so với mặc định: ["    log"]
dòng BỚT so với mặc định:  []
plugin reload có mặt: true</div>
<pre><code class="language-bash">kubectl -n kube-system get configmap coredns -o yaml &gt; coredns-truoc.yaml   # back up before editing
kubectl -n kube-system edit configmap coredns                              # add the line "log" right below "errors"
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20 -f              # wait a few dozen seconds, then ask DNS from the dnsutils Pod
# WHEN DONE remove the log line (same way) — logging every query costs resources and records who called what.</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> after editing the ConfigMap and waiting (the <code>reload</code> plugin's reload time is on the order of a few dozen seconds; seeing a reload line in the CoreDNS log is the sure sign), each <code>nslookup</code> you run from <code>dnsutils</code> adds lines to the CoreDNS log recording the name asked, the record type and the result code (<code>NOERROR</code> or <code>NXDOMAIN</code>). If only one CoreDNS Pod prints lines, the query landed on the other Pod — add <code>--prefix</code> or look at all Pods. <strong>Done when:</strong> you saw a correct name return <code>NOERROR</code> and a wrong name return <code>NXDOMAIN</code>, and you then removed the <code>log</code> line.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving the <code>log</code> plugin on after debugging.</strong> Every query from every Pod in the cluster becomes a log line: log volume rises sharply, node disks and the log pipeline carry more, and the log reveals which internal services are being called. A good habit: write in the ticket "enabled at, removed at", and change CoreDNS configuration through Git (lesson 11.1) rather than <code>edit</code> on the live cluster.</p></div>

<h3>8. Two real stories — and what cluster networking does NOT protect against</h3>
<p>Both stories have been told publicly in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue; this lesson states only that much and places them on the five-rung ladder. <strong>Reddit, Pi-Day 14/03/2023:</strong> while upgrading a cluster from 1.23 to 1.24, the node label <code>node-role.kubernetes.io/master</code> no longer existed; a Calico configuration that relied on that label chose wrongly and the cluster network collapsed. On the ladder: when the Pod network configuration is chosen wrongly the fault is in the Pod-network layer (rungs 1–2), not in the application — and the question "what just changed?" (10.1) points straight at the upgrade. (Mapping it to a rung is this lesson's own reasoning so you can practise reading; it is not the original write-up's account.) <strong>Datadog, 08/03/2023:</strong> a systemd patch broke networking on some nodes because it interfered with routes managed by Cilium. On the ladder: when Pod-network routes are removed, the fault sits at rungs 1–2 on those nodes. Lesson: an operating-system patch must come with a Pod-network test (one Pod calling a Pod on another node), not just "the machine is still up". Full details are in lesson 6.1 and in the original write-ups on k8s.af.</p>
<p><strong>One story from cuongthai.com, set in this context.</strong> Cloudflare cuts requests longer than about 100–125 seconds and returns a 524 (a real recorded situation) — long AI jobs must go another route. What is worth remembering here is that <em>the error code tells you the layer</em>: 524 means "the origin answered too slowly", quite different from 502 "could not talk to the origin". It is the same thinking as the four signals of section 2: "hangs" and "refused" tell two different stories. The lesson <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debug co phuong phap 6.1 — Which layer is wrong</a> teaches this in depth for web applications.</p>
<div class="callout danger"><p><strong>The attacker's corner (reasoning from how the components work — not a specific incident).</strong> The right to edit the <code>coredns</code> ConfigMap in <code>kube-system</code> is the right to "change the phone book of the whole cluster": a single <code>rewrite</code> or <code>hosts</code> line can send an internal name to a different address, and the victim only sees "everything still works". Likewise the CNI DaemonSet runs on the node's network with high privileges. How to defend: narrow RBAC for <code>kube-system</code> (lesson 5.4), turn on audit logging to know who changed what (lesson 5.5), and keep add-on configuration in Git so every change is reviewed (lesson 11.1). <strong>Which mechanism can stop it and which cannot:</strong> readiness probes and rolling updates protect you from a broken <em>application</em>, not from a wrong <em>network configuration</em> — no "probe" checks "can this Pod reach that Pod on another node"; you must write that as a test yourself (section 12).</p></div>

<h3>9. Step-by-step practice (on your 3 VMs)</h3>
<p>You need the 3-VM kubeadm cluster built in lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> (<code>cp1</code>, <code>w1</code>, <code>w2</code>). Three experiments, each deliberately breaking one rung and then fixing it. The rule: <strong>record the initial state, change ONE thing, note what you see, then restore</strong>. Those notes are exactly the runbook of the "LabFlow project" section.</p>
<p><strong>Experiment A — CNI: hide the config file on one worker (rung 0).</strong> Do this on a worker only, not on <code>cp1</code>.</p>
<pre><code class="language-bash"># on a machine with kubectl:
NODE=w2
kubectl run thu-cni --image=busybox:1.36 --restart=Never --overrides='{"spec":{"nodeName":"'"$NODE"'"}}' -- sleep 3600
kubectl get pod thu-cni -o wide                  # Running? (control, before breaking anything)
kubectl delete pod thu-cni

# on w2: HIDE the config file (move it, do not delete)
sudo mkdir -p /root/cni-backup
sudo mv /etc/cni/net.d/*.conflist /root/cni-backup/ ; ls /etc/cni/net.d

# on a machine with kubectl: recreate the test Pod and observe
kubectl run thu-cni --image=busybox:1.36 --restart=Never --overrides='{"spec":{"nodeName":"'"$NODE"'"}}' -- sleep 3600
kubectl get pod thu-cni -o wide
kubectl describe pod thu-cni | sed -n '/^Events/,$p'
kubectl get node $NODE                           # Ready or NotReady?
# on w2:
sudo crictl info | grep -B2 -A6 NetworkReady
sudo journalctl -u containerd --since "5 min ago" --no-pager | grep -i cni | tail -n 10

# RESTORE within a few minutes (Pods tolerate a not-ready node for about 300 seconds by default before being evicted)
sudo mv /root/cni-backup/*.conflist /etc/cni/net.d/
kubectl get pod thu-cni -o wide -w               # Ctrl-C when Running
kubectl delete pod thu-cni</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the control Pod is <code>Running</code> before you break anything. After moving the file, the new Pod sits in <code>ContainerCreating</code> and the Events show a Warning of the form <code>FailedCreatePodSandBox</code>; node <code>w2</code> turns <code>NotReady</code> after a while (usually a few dozen seconds), and <code>crictl info</code> shows the <code>NetworkReady</code> condition as false with a reason about the network plugin not being ready. After putting the file back, the node returns to <code>Ready</code> and the Pod becomes <code>Running</code> (it may take one more retry round of the kubelet). If the file reappears on its own, that is also a result — note it, because your CNI repairs itself. <strong>Done when:</strong> you copied one real Events line and one real containerd log line into your notes, and <code>w2</code> is Ready again.</p></div>
<div class="callout danger"><p>Do this experiment on the lab cluster only. Do not leave the node NotReady for more than a few minutes: after the default toleration time the Pods on it may be evicted. If you forget to restore the file, the way back is always the reverse <code>mv</code> from <code>/root/cni-backup</code>.</p></div>
<p><strong>Experiment B — DNS: scale CoreDNS to 0 (rung 4).</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get deploy coredns -o jsonpath='{.spec.replicas}{"&#92;n"}'   # WRITE THIS NUMBER DOWN (usually 2)
kubectl create deployment web --image=nginx:1.27 --replicas=2 --port=80
kubectl expose deployment web --port=80
kubectl rollout status deploy/web
kubectl run dnsutils --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --command -- sleep 3600
kubectl wait --for=condition=Ready pod/dnsutils --timeout=90s
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local            # control: an Address appears
kubectl exec dnsutils -- nslookup web-sai.default.svc.cluster.local        # WRONG name: read the word NXDOMAIN

kubectl -n kube-system scale deploy coredns --replicas=0
time kubectl exec dnsutils -- nslookup web.default.svc.cluster.local       # this time it fails: fast or slow?
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns

kubectl -n kube-system scale deploy coredns --replicas=2                   # restore the number you wrote down
kubectl -n kube-system rollout status deploy/coredns
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the right name returns the ClusterIP of <code>web</code>; the wrong name returns a message containing <code>NXDOMAIN</code>. With CoreDNS at 0: <code>nslookup</code> fails and (given how kube-proxy in iptables mode works) the failure usually arrives <em>quickly</em> with the word "refused", not a long hang — if your cluster hangs for long, your kube-proxy runs another mode or has other policy; write it down, that is better data than theory. The <code>kube-dns</code> EndpointSlice has no endpoint lines. After restoring 2 replicas, <code>nslookup</code> returns an address again. <strong>Done when:</strong> you can tell by eye the NXDOMAIN wording from the failure wording when CoreDNS is absent, and you have the number of seconds measured.</p></div>
<p><strong>Experiment C — kube-proxy: stop it, then create a new Service (rung 3).</strong> This proves the "old works, new breaks" of section 6. It affects the whole lab cluster for a few minutes.</p>
<pre><code class="language-bash">kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'   # WRITE IT DOWN (usually kubernetes.io/os: linux)
kubectl -n kube-system patch ds kube-proxy --type merge -p '{"spec":{"template":{"spec":{"nodeSelector":{"khong-co":"nhan-nay"}}}}}'
kubectl -n kube-system get pods -l k8s-app=kube-proxy                      # Terminating, then gone

kubectl create deployment api --image=nginx:1.27 --port=80
kubectl expose deployment api --port=80
kubectl rollout status deploy/api
kubectl run thu-cu  --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "web (old): OK"
kubectl run thu-moi --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (new): OK" || echo "api (new): NO ANSWER"

# RESTORE: remove exactly the key you added
kubectl -n kube-system patch ds kube-proxy --type json -p '[{"op":"remove","path":"/spec/template/spec/nodeSelector/khong-co"}]'
kubectl -n kube-system rollout status ds/kube-proxy
kubectl run thu-moi2 --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (new): OK"

# clean up
kubectl delete deploy web api ; kubectl delete svc web api ; kubectl delete pod dnsutils</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the <code>kube-proxy</code> Pods are removed from every node after the patch. With no kube-proxy, <code>web</code> (the old Service) still answers, while <code>api</code> (the new Service) usually hangs until the 3 seconds of <code>wget -T 3</code> run out and then reports no answer — the name <code>api</code> still resolves (CoreDNS is still running), so the fault is at rung 3, not rung 4. After removing the added nodeSelector key, the kube-proxy Pods return to every node and <code>api</code> answers. If <code>wget</code> hangs longer than a few seconds, press Ctrl-C and record it as "hangs". <strong>Done when:</strong> you saw the pair "old web OK / new api no answer" yourself, and afterwards both OK.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to restore the state after an experiment.</strong> These three experiments leave behind: the CNI file in <code>/root/cni-backup</code>, the <code>coredns</code> Deployment at 0 replicas, the <code>kube-proxy</code> DaemonSet with a strange <code>nodeSelector</code>. Each makes the cluster <em>silently</em> broken for later lessons. Before you finish, rerun <code>thang-mang.sh</code> (section 3) against a healthy Service: all four tests must pass.</p></div>

<h3>10. An exam-style task (a self-written practice task — not a real exam question)</h3>
<p>The CKA v1.37 curriculum gives 30% to troubleshooting, which includes services and networking; note that the curriculum does not list the individual situations below. The authoring machine has no cluster, so these two tasks print commands for you to type.</p>
<p><strong>Task 1 (about 6 minutes).</strong> In namespace <code>thu</code> there is a Service <code>web</code> and a Pod <code>dnsutils</code>. The command <code>kubectl -n thu exec dnsutils -- nslookup web.thu</code> fails, and every other name fails too. Do not edit the Corefile. Bring DNS back and prove it with one command. (To set up the task on your lab: create the namespace and the Service, then <code>scale</code> CoreDNS to 0.)</p>
<pre><code class="language-bash">kubectl -n thu exec dnsutils -- nslookup web.thu                          # read the KIND of failure: fast/slow? which words?
kubectl -n kube-system get deploy coredns                                 # READY 0/0?
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns   # empty?
kubectl -n kube-system scale deploy coredns --replicas=2                  # the original number (check first if you can)
kubectl -n kube-system rollout status deploy/coredns
kubectl -n thu exec dnsutils -- nslookup web.thu                          # an Address appears</code></pre>
<p><strong>Task 2 (about 10 minutes).</strong> A newly created Pod on <code>w2</code> is stuck in <code>ContainerCreating</code>; Pods on <code>w1</code> run fine. Find the cause on <code>w2</code> and bring the Pod to <code>Running</code> without rebuilding the cluster.</p>
<pre><code class="language-bash">kubectl describe pod &lt;pod&gt; | sed -n '/^Events/,$p'                         # FailedCreatePodSandBox + a description
kubectl get node w2                                                       # Ready or NotReady?
# on w2:
ls -l /etc/cni/net.d /opt/cni/bin                                         # a file with an odd extension? a missing plugin?
sudo journalctl -u containerd --since "10 min ago" --no-pager | grep -i cni | tail -n 20
# if the config file was moved/renamed: put it back under the right name and location
kubectl get pod &lt;pod&gt; -o wide -w                                          # ContainerCreating → Running</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> task 1 is done when <code>nslookup</code> prints the address of <code>web</code>; task 2 is done when the Pod is <code>Running</code> on <code>w2</code>. <strong>Done when:</strong> each task finishes within the suggested time <em>and</em> you can write one line "signal → rung → evidence → single change" for it.</p></div>

<h3>11. For cuongthai.com: how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com runs Docker Compose on one VPS — no cluster, no CNI, no kube-proxy. The containers sit on a Docker network; Docker has built-in DNS so containers call each other by service name — a close relative of CoreDNS, but with one machine and one table there is no "path between nodes" and no "stale rules on another node". The failure signals are still familiar: a wrong name says not found; a port nobody listens on is refused; and the nginx in front, in the usual setup, resolves the upstream host name once when it loads its configuration — so "right name but stale IP" is a failure unique to that kind of setup. The Docker lesson <a href="/courses/docker/learn?lessonSlug=dk-8-5-chan-doan-mang">8.5 — Diagnosing container networking</a> teaches exactly this skill at one-machine scale; the nginx lesson <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">3.1 — proxy_pass</a> explains the upstream part.</p>
<p>When is it worth learning this cluster-network debugging? When you run a cluster yourself with many nodes, many teams and frequent changes (upgrades, NetworkPolicy, add-ons). With one VPS and Compose, "go into the container, try the name, then the IP" is enough — and that is the five-rung ladder shrunk down to two rungs.</p>

<h3>12. How companies do it</h3>
<p>On customer projects that self-host Kubernetes (banks, telecoms — said qualitatively), the cluster network is the first thing everyone blames, so mature teams have habits:</p>
<ul>
<li><strong>Runbooks by signal, not by tool</strong>: "name is NXDOMAIN", "refused at once", "hangs", "ContainerCreating". Each page has the first three read-only commands (like <code>thang-mang.sh</code>) and escalation criteria.</li>
<li><strong>Automatic network tests after every big change</strong> (cluster upgrade, OS patch, NetworkPolicy change): a Job runs a test Pod, calls a Pod on another node, calls a newly created Service, and asks one in-cluster and one external name. That is exactly what a readiness probe does not do for you (section 8).</li>
<li><strong>Alerts</strong>: the number of Ready CoreDNS Pods, CoreDNS's error response rate (CoreDNS's <code>prometheus</code> plugin exports metrics including a count of responses by result code — check the metric name in your version), the CNI and kube-proxy Pods on every node, and the time since kube-proxy's last rule sync. The <a href="/courses/observability-monitoring">observability-monitoring</a> course teaches how to build alerts.</li>
<li><strong>Network add-on configuration lives in Git</strong> (CoreDNS, kube-proxy, CNI), changed through pull requests and change requests; the CNI is almost never changed on a running cluster (lesson 6.2).</li>
<li><strong>NetworkPolicy review has one fixed question:</strong> "have you allowed DNS egress?" — because a default-deny policy that forgets it is the familiar source of "every name hangs".</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but the CNI, CoreDNS and kube-proxy are still the team's concern (on many providers they are add-ons you must upgrade along with the cluster version — check the provider's page). You still read their logs with <code>kubectl</code>; SSH to the node is usually unavailable.</li>
</ul>
<p><strong>How will a DevOps intern meet this in the first week on a project?</strong> You are rarely asked to fix the CNI or CoreDNS. The real job: someone messages "service A cannot reach service B", and you run the five-rung ladder and paste the output into the ticket with one sentence — "which rung is broken, what evidence, what I have not changed". Doing that neatly saves the people with access many minutes.</p>

<h3>13. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "A new Pod stays in ContainerCreating. What do you do first?"</strong> Model answer: <code>kubectl describe pod</code> to read the Events, look for <code>FailedCreatePodSandBox</code> and its description; see which node the Pod is on; go to the node and check <code>/etc/cni/net.d</code>, <code>/opt/cni/bin</code> and the containerd log; see whether that node's CNI Pod is running. Follow-up: <em>"Why does deleting the Pod not help?"</em> — the fault is on the node; the new Pod lands there again (or on another node, where it works for now while the root cause remains). Common mistake: looking for <code>kubectl logs</code> of a Pod that has no container yet.</p>
<p><strong>1–2 years — "A Pod can reach a Service by IP but not by name. How do you find out why?"</strong> Model answer: read the kind of failure: NXDOMAIN means a wrong name/namespace; refused at once means check the endpoints of the <code>kube-dns</code> Service (is CoreDNS Ready?); hanging means the double test — ask the CoreDNS Pod IP directly and through the ClusterIP; SERVFAIL means read the CoreDNS log and the Corefile. Follow-up: <em>"Why does CoreDNS scaled to 0 give 'refused' instead of hanging?"</em> — the Service has no endpoints left so kube-proxy (iptables) writes a reject rule. Common mistake: restarting CoreDNS at once or editing the Corefile before reading the failure kind.</p>
<p><strong>2–3 years — "The old Service works, the Service created today hangs, all Pod IPs reachable. What do you think of?"</strong> Model answer: kube-proxy is not syncing on that node — check the DaemonSet/Pod, the log, the last-sync metric, the rules on the node; test with a new Service, not an old one. Follow-up: <em>"Why does stopping kube-proxy not kill old Services at once?"</em> — the loaded rules stay in the kernel; they just stop being updated. Common mistake: blaming a "NetworkPolicy" or "CoreDNS" because the old things still work.</p>
<p><strong>3+ years — "After a cluster upgrade, Pods on different nodes cannot reach each other although every node is Ready. Investigate and prevent."</strong> Model answer: narrow to rung 2; ask "what just changed" — release notes, labels/config the CNI depends on, an OS patch touching routes (two stories on k8s.af); read the CNI Pod logs and the routes on two nodes; prevent with a test on an equivalent environment, an automatic network test after the upgrade, and a predefined rollback. Follow-up: <em>"Why does a Ready node not guarantee Pod networking?"</em> — Ready only says the kubelet and runtime are fine; it does not check the path between nodes. Common mistake: treating "Ready" as proof of network health.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>The mechanism (when it works): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>; the general decision tree: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>; NotReady nodes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>; next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Cluster logs and metrics</a>.</li>
<li>Foundations: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-1-phan-giai">Networking for developers 3.1 — DNS resolution</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Linux 9.1 — interfaces, ports and DNS</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — firewalls</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>.</li>
<li>Incident drills against the clock: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 — Game day</a>. Incident coordination and on-call: the <a href="/courses/incident-response">incident-response</a> course (being written — you will study it in depth there).</li>
</ul>

<h3>🛠 LabFlow project — tied to milestone 10</h3>
<p>The debugging runbook of milestone 10 (built from five cluster-breaking drills) gets <strong>three pages</strong> from this lesson: "Pod stuck in ContainerCreating — CNI" (experiment A), "Name does not resolve — CoreDNS" (experiment B) and "ClusterIP hangs — kube-proxy" (experiment C). Each page has: the signal you saw, the suspect rung, the first three read-only commands, <strong>the real log line or output you copied</strong>, the single change and how to undo it. <strong>Done when:</strong> a classmate holding only those three pages and your <code>thang-mang.sh</code> can find the broken rung of a lab cluster broken the same way as in the experiments.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-10-4-mang-hong/01-bon-tin-hieu.mjs</code> and <code>02-thang-chan-doan.mjs</code> on your machine. Before running step 2, guess the suspect rung for S8 and S9.</li>
<li>In <code>kich-ban.yaml</code>, add a scenario "ClusterIP ok, DNS via the CoreDNS Pod IP ok, default DNS refused" and rerun: which rung does the program give, and is it the conclusion you would also reach?</li>
<li>In <code>node-cni.yaml</code>, add a node <code>w7</code> that has <code>05-flannel.conflist</code> <em>and</em> a <code>flannel</code> program in <code>bin_dir</code>, with the Calico conflist sorting after it — what is the result, and why is it still a bad configuration even though Pods can be created?</li>
<li>On the 3-VM cluster, do experiment B (section 9) and copy two lines: one <code>NXDOMAIN</code>, one failure with CoreDNS at 0, plus the seconds from <code>time</code>.</li>
</ol><p><strong>Done when:</strong> you guessed the results of steps 1 and 3 correctly before running them, and you have two real lines from step 4 to paste into your notes.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CNI (Container Network Interface)</span><span class="v">The specification and the programs a runtime calls to allocate an IP and attach a Pod to the network; config in <code>/etc/cni/net.d</code>, programs in <code>/opt/cni/bin</code>.</span></div>
<div class="kv"><span class="k">Sandbox</span><span class="v">The environment the runtime builds for a Pod before running containers; the CNI attaches networking to it.</span></div>
<div class="kv"><span class="k">NetworkReady</span><span class="v">A condition the runtime reports to the kubelet; false when there is no valid CNI config ⇒ node NotReady.</span></div>
<div class="kv"><span class="k">NXDOMAIN</span><span class="v">A DNS reply "no such name" — the DNS server is healthy and answering.</span></div>
<div class="kv"><span class="k">SERVFAIL</span><span class="v">A DNS reply saying the server could not find the answer because of an internal or upstream error.</span></div>
<div class="kv"><span class="k">Connection refused</span><span class="v">A path exists but nobody listens on the port (or a reject rule applies); the reply is almost instant.</span></div>
<div class="kv"><span class="k">Timeout</span><span class="v">The packet is lost or the other side stays silent; you only learn by waiting for the deadline.</span></div>
<div class="kv"><span class="k">hostNetwork</span><span class="v">A Pod uses the node's network directly and needs no CNI-allocated IP — how CNI Pods and kube-proxy can start before the Pod network is ready.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Read the KIND of failure first: NXDOMAIN (wrong name), SERVFAIL (DNS fails inside), refused at once (empty endpoints), hangs (packets lost) — each points at a different culprit.</li>
<li>The five-rung ladder, from the bottom up: sandbox → Pod on the same node → Pod on another node → ClusterIP → DNS name; stop at the first broken rung.</li>
<li>ContainerCreating caused by the CNI is a node problem: check Events, <code>/etc/cni/net.d</code> (extension, name order), <code>/opt/cni/bin</code>, IPAM and the containerd log; a Ready node can still fail to create Pods.</li>
<li>When DNS hangs, ask twice (through the ClusterIP and straight at a CoreDNS Pod IP) to separate kube-proxy from CoreDNS/NetworkPolicy.</li>
<li>When kube-proxy stops, old rules keep working: test with a NEW Service or a just-changed endpoint, not with something that has run since yesterday.</li>
<li>Logs live in four places (Events, containerd/kubelet, CNI Pods, CoreDNS) — enable CoreDNS's <code>log</code> only temporarily, and change configuration through Git.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">Official page: the dnsutils Pod, nslookup, reading CoreDNS logs and known DNS issues.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Debug Services</span><span class="lc-sub">Step by step when a Service cannot reach its Pods: name, endpoints, kube-proxy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">What kube-proxy does with a ClusterIP, and the iptables/IPVS/nftables modes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking</span><span class="lc-sub">The Kubernetes network model: how Pods talk and who is responsible for what.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/log/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — plugin log</span><span class="lc-sub">CoreDNS's own page for the log plugin (turning on per-query logging).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (includes the 2023 Reddit and Datadog stories).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Mạng hỏng</span>
<h2>Mạng cụm hỏng: Pod kẹt ContainerCreating, tên Service không phân giải, ClusterIP treo — thử từng tầng từ IP pod lên tên DNS, và đọc cho đúng LOẠI lỗi</h2>
<p class="lead">Khi mạng cụm hỏng, người mới thường chỉ thấy một câu: "không gọi được". Bài này dạy bạn tách câu đó thành năm nấc — tạo sandbox (CNI), pod gọi pod cùng node, pod gọi pod khác node, ClusterIP, tên DNS — và dạy đọc bốn dấu hiệu lỗi khác nhau (NXDOMAIN, SERVFAIL, bị từ chối, hết thời gian), mỗi dấu chỉ về một thủ phạm. Học xong bạn đi từ triệu chứng tới thành phần hỏng bằng vài lệnh, và biết đọc log của CoreDNS, CNI và kube-proxy ở đúng chỗ.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-4-mang-hong/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-4-mang-hong/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở chương 6: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> (mọi Pod có IP riêng, CNI được gọi lúc tạo sandbox, kube-proxy viết luật cho Service), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a> (Calico/Cilium/Flannel, đóng gói hay định tuyến thẳng), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> (Corefile, pod dnsutils, ndots) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a> (EndpointSlice, vì sao Service không có endpoint). Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> cho cây quyết định chung "kubectl → node → control plane → mạng". Bài này là nhánh CUỐI của cây ấy: khi control plane khoẻ mà Pod vẫn không nói chuyện được.</p></div>
<p>Chương 6 dạy bạn cơ chế <em>khi nó chạy đúng</em>. Bài này dạy chiều ngược lại: bạn đang ngồi ở ghế trực, có một câu than ("web gọi api không được"), và phải tìm ra nấc nào hỏng trong thời gian ngắn. Ba thứ mới so với chương 6: (1) <strong>thang năm nấc</strong> và phép thử đôi cho DNS; (2) <strong>bốn dấu hiệu lỗi</strong> — vì "treo" và "bị từ chối ngay" chỉ về hai thủ phạm khác nhau; (3) <strong>bản đồ log</strong>: lỗi nào thì đọc log nào, ở đâu.</p>
<p>Liên tưởng xuyên bài — toà nhà có ba hệ thống. <strong>CNI là hệ ống dẫn</strong> giữa các phòng (không có ống thì phòng mới xây xong cũng chưa dùng được: Pod kẹt ContainerCreating). <strong>Service + kube-proxy là tổng đài nội bộ</strong> (số máy lẻ 8001 là địa chỉ ảo; tổng đài tra bảng để nối tới người đang trực). <strong>CoreDNS là danh bạ</strong>: bạn bấm tên "kế toán", danh bạ trả về số máy. Gọi điện mà không được thì có bốn kiểu: <em>danh bạ nói "không có tên này"</em> (NXDOMAIN), <em>danh bạ tự hỏng giữa chừng</em> (SERVFAIL), <em>tổng đài báo "số này hiện không có ai trực"</em> (bị từ chối), hoặc <em>đổ chuông mãi không ai nhấc</em> (hết thời gian). Mỗi kiểu chỉ về một chỗ khác nhau — đó là xương sống của bài.</p>

<h3>2. Bốn dấu hiệu lỗi: cùng một câu "không gọi được", bốn thủ phạm khác nhau</h3>
<p>Trước khi đụng tới cụm, hãy NHÌN bốn dấu hiệu này bằng chương trình thật. Chương trình dưới dựng ba "máy chủ DNS" bé bằng Node (<code>node:dgram</code>) trên <code>127.0.0.1</code>, thêm một cổng không ai nghe và một cổng nghe mà không bao giờ trả lời, rồi dùng resolver thật của Node hỏi từng cái. Nó <strong>không phải CoreDNS và không có Kubernetes</strong> — chỉ để bạn thấy mỗi kiểu hỏng để lại một dấu khác. Đây là một lần chạy trên máy soạn; mili-giây trên máy bạn sẽ khác.</p>
<div class="out">CHẠY THẬT trên máy soạn (macOS arm64, Node v26.8.1): một lần chạy, mili-giây sẽ khác trên máy bạn.
Không phải Kubernetes: bốn "máy chủ DNS" tự viết + một cổng không ai nghe, chỉ để so các dấu hiệu lỗi.

-- DNS qua UDP (resolver thật của Node, mỗi lần hỏi 1 lượt, chờ tối đa 700 ms) --
A. máy chủ sống, có tên                                → có câu trả lời: 10.96.10.10    sau    2 ms
B. máy chủ sống, tên KHÔNG tồn tại                     → LỖI ENOTFOUND                  sau    1 ms
C. máy chủ sống nhưng tự báo lỗi nội bộ                → LỖI ESERVFAIL                  sau    0 ms
D. không có ai nghe ở cổng (như Service 0 endpoint)    → LỖI ECONNREFUSED               sau    0 ms
E. gói tới nơi nhưng không ai trả lời (như bị thả)     → LỖI ETIMEOUT                   sau  704 ms

-- Cùng ý với TCP (kết nối HTTP) --
F. cổng đóng                                           → LỖI ECONNREFUSED               sau   24 ms
G. cổng mở nhưng ứng dụng không trả lời                → HẾT THỜI GIAN (bên kia im lặng) sau  711 ms</div>
<p>Đọc kết quả. <strong>NXDOMAIN</strong> (Node gọi là <code>ENOTFOUND</code>): máy chủ DNS còn sống, trả lời ngay, và nói "tên này không tồn tại". <strong>SERVFAIL</strong> (<code>ESERVFAIL</code>): máy chủ sống nhưng tự gặp lỗi khi tìm đáp án. <strong>Bị từ chối</strong> (<code>ECONNREFUSED</code>): có máy ở địa chỉ đó nhưng không ai nghe ở cổng — trả lời tới gần như tức thì. <strong>Hết thời gian</strong> (<code>ETIMEOUT</code>): gói đi mất hoặc bên kia nhận mà im lặng; bạn chờ trọn thời gian chờ (ở đây 700 ms; <code>nslookup</code> trong pod thường chờ lâu hơn nhiều). Dòng F/G cho thấy cùng ý ở TCP: cổng đóng thì bị từ chối ngay, cổng mở nhưng ứng dụng không trả lời thì chờ hết hạn.</p>
<p>Giờ đặt vào cụm. Bảng này là thứ bạn nên thuộc — nó dùng ở mọi mục sau. Cột "thường là" dựa trên cách kube-proxy chế độ iptables hoạt động (ở bài 6.4: Service không có endpoint sẵn sàng thì kube-proxy viết luật <code>REJECT</code>, nên gói bị từ chối ngay thay vì treo); chế độ khác có thể khác, nên coi đó là <em>giả thuyết cần xác nhận</em>, không phải bằng chứng.</p>
<table>
<thead><tr><th>Dấu hiệu bạn thấy</th><th>Nghĩa đen</th><th>Trong cụm thường là</th><th>Hỏi tiếp</th></tr></thead>
<tbody>
<tr><td><code>NXDOMAIN</code> ("can't find … NXDOMAIN")</td><td>Danh bạ sống, nói tên không có</td><td>Gõ sai tên, sai namespace, Service chưa tạo/đã xoá</td><td><code>kubectl get svc -A</code> có tên đó không?</td></tr>
<tr><td><code>SERVFAIL</code></td><td>Danh bạ sống nhưng lỗi khi tra</td><td>CoreDNS không hỏi được thượng nguồn, vòng lặp, plugin kubernetes không nói chuyện được với apiserver</td><td><code>logs</code> của CoreDNS, Corefile (bài 6.3)</td></tr>
<tr><td>Bị từ chối ngay ("connection refused")</td><td>Có đường tới, không ai nghe cổng</td><td>Service chưa có endpoint sẵn sàng (CoreDNS scale về 0, hoặc Pod chưa Ready)</td><td><code>kubectl get endpointslices</code> của Service đó</td></tr>
<tr><td>Hết thời gian ("timed out", "no servers could be reached")</td><td>Gói đi mất, hoặc nhận mà im</td><td>NetworkPolicy thả gói, CNI giữa node hỏng, luật kube-proxy thiếu</td><td>Thang năm nấc (mục 3) để khoanh vùng</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi mọi "không phân giải được" là lỗi DNS rồi chỉnh CoreDNS.</strong> "Hết thời gian" khi hỏi DNS thường chỉ có nghĩa gói không tới được CoreDNS — thủ phạm có thể là NetworkPolicy, CNI hay kube-proxy, còn CoreDNS vẫn khoẻ. Ngược lại "NXDOMAIN" chứng tỏ CoreDNS đang hoạt động: sửa Corefile lúc này là sai chỗ. Việc đầu tiên luôn là <em>đọc loại lỗi</em>, rồi mới chọn thành phần để mở ra.</p></div>

<h3>3. Thang năm nấc: đi từ dưới lên, dừng ở nấc hỏng đầu tiên</h3>
<p>Mạng trong cụm là một chồng phụ thuộc: tên DNS dựa vào ClusterIP, ClusterIP dựa vào luật kube-proxy và IP pod, IP pod dựa vào CNI. Hỏng một nấc thì mọi nấc trên nó hỏng theo — nên nếu bắt đầu từ trên (thử tên DNS) bạn sẽ không biết lỗi nằm ở đâu. Ở bài 10.1 bạn học "đi theo thứ tự phụ thuộc"; đây là bản áp dụng cho mạng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nấc 0</span><span class="lz-t">Sandbox của Pod</span><span class="lz-d">Pod có tạo được và nhận IP không? Hỏng ⇒ ContainerCreating (CNI trên node đó).</span></div>
<div class="lz-step"><span class="lz-k">Nấc 1</span><span class="lz-t">Pod ↔ Pod, cùng node</span><span class="lz-d">Gọi thẳng IP pod ở cùng node. Hỏng ⇒ mạng trong node, tường lửa node, NetworkPolicy.</span></div>
<div class="lz-step"><span class="lz-k">Nấc 2</span><span class="lz-t">Pod ↔ Pod, khác node</span><span class="lz-d">Gọi thẳng IP pod ở node khác. Hỏng ⇒ đường giữa các node (route, đóng gói, tường lửa).</span></div>
<div class="lz-step"><span class="lz-k">Nấc 3</span><span class="lz-t">ClusterIP của Service</span><span class="lz-d">Gọi địa chỉ ảo bằng số. Hỏng ⇒ kube-proxy hoặc Service không có endpoint.</span></div>
<div class="lz-step"><span class="lz-k">Nấc 4</span><span class="lz-t">Tên DNS</span><span class="lz-d">Gọi bằng tên. Hỏng khi các nấc dưới ổn ⇒ CoreDNS hoặc đường tới CoreDNS.</span></div>
</div>
<p><strong>Phép thử đôi cho nấc 4.</strong> Pod hỏi DNS qua ClusterIP của Service <code>kube-dns</code> (địa chỉ nằm trong <code>/etc/resolv.conf</code> của Pod). Nên khi tên không phân giải, hãy hỏi <em>hai lần</em>: một lần theo cấu hình mặc định, một lần hỏi thẳng IP của Pod CoreDNS (<code>nslookup tên IP-pod-coredns</code>). Hỏi thẳng được mà hỏi mặc định treo ⇒ CoreDNS khoẻ, đường qua ClusterIP của kube-dns hỏng (kube-proxy). Cả hai cùng treo ⇒ gói không tới được CoreDNS (NetworkPolicy, CNI). Một phép thử thêm, một nhánh loại trừ.</p>
<p>Đây là một mô phỏng nhỏ đọc tệp <code>kich-ban.yaml</code> (kết quả sáu phép thử người trực đã làm — dữ liệu soạn tay) và chạy đúng logic "đi từ thấp lên, dừng ở nấc hỏng đầu tiên". Nó không có gói tin thật; mục đích là bạn tập đọc <em>tổ hợp</em> kết quả. Dưới đây là 6 trong 10 kịch bản (dòng <code>…</code> là chỗ cắt bớt).</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: "Cluster Networking" và "Network Plugins" (mô hình mạng, CNI), "Virtual IPs and Service Proxies" (kube-proxy, Service không endpoint bị từ chối), "Debugging DNS Resolution".
BỎ QUA: không có gói tin, không có node; chương trình chỉ ĐỌC kết quả phép thử trong kich-ban.yaml rồi suy ra nấc đáng nghi. Kết luận là GIẢ THUYẾT cần xác nhận bằng lệnh nêu kèm, không phải bằng chứng.
…
S1 — Pod mới trên w2 kẹt ContainerCreating
   phép thử: sandbox=khong-tao-duoc · cùng node=khong-thu · khác node=khong-thu · ClusterIP=khong-thu · DNS(IP CoreDNS)=khong-thu · DNS(mặc định)=khong-thu
   nấc đáng nghi: 0 · tạo sandbox/gắn mạng cho Pod (CNI trên node đó)
   lệnh xác nhận đầu tiên: kubectl describe pod &lt;pod&gt;  → mục Events; rồi trên node: ls /etc/cni/net.d /opt/cni/bin; journalctl -u containerd
…
S3 — Service cũ chạy, Service mới tạo hôm nay thì treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=timeout · DNS(IP CoreDNS)=ok · DNS(mặc định)=ok
   nấc đáng nghi: 3 · Service: treo = gói đi mất. Luật kube-proxy thiếu/cũ trên node, hoặc NetworkPolicy thả
   lệnh xác nhận đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide; kubectl -n kube-system logs &lt;pod kube-proxy của node&gt;; trên node: curl -s localhost:10249/proxyMode
…
S4 — Gọi ClusterIP bị từ chối ngay, IP pod thì thông
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=refused · DNS(IP CoreDNS)=ok · DNS(mặc định)=ok
   nấc đáng nghi: 3 · Service: bị từ chối ngay = KHÔNG có endpoint sẵn sàng (kube-proxy REJECT)
   lệnh xác nhận đầu tiên: kubectl get endpointslices -l kubernetes.io/service-name=&lt;svc&gt;   (selector? readiness?) — bài 6.4
…
S6 — Hỏi thẳng IP pod CoreDNS thì được, hỏi qua ClusterIP kube-dns thì treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=ok · DNS(mặc định)=timeout
   nấc đáng nghi: 4 · DNS: CoreDNS khoẻ nhưng đường qua ClusterIP của kube-dns hỏng (kube-proxy trên node đó)
   lệnh xác nhận đầu tiên: kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide; so luật của Service kube-dns trên node
…
S7 — Mọi tên đều bị từ chối ngay (CoreDNS vừa bị scale về 0)
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=khong-thu · DNS(mặc định)=refused
   nấc đáng nghi: 4 · DNS: Service kube-dns không có endpoint sẵn sàng ⇒ CoreDNS không chạy hoặc chưa Ready
   lệnh xác nhận đầu tiên: kubectl -n kube-system get deploy coredns; kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns
…
S8 — Hỏi IP pod CoreDNS cũng treo, qua ClusterIP cũng treo
   phép thử: sandbox=tao-duoc · cùng node=ok · khác node=ok · ClusterIP=ok · DNS(IP CoreDNS)=timeout · DNS(mặc định)=timeout
   nấc đáng nghi: 4 · DNS: gói không tới được CoreDNS (NetworkPolicy chặn cổng 53, hoặc CNI giữa node)
   lệnh xác nhận đầu tiên: kubectl get netpol -A; thử hỏi IP pod CoreDNS từ pod cùng node với CoreDNS rồi từ node khác
…</div>
<p>Quan sát S3 và S4: cả hai đều "gọi ClusterIP không được" nhưng khác dấu hiệu — <em>treo</em> chỉ về luật kube-proxy hoặc gói bị thả, còn <em>bị từ chối ngay</em> chỉ về endpoint rỗng. Và S6 ≠ S8 chỉ nhờ phép thử đôi: ở cả hai, tên mặc định đều treo, nhưng S6 hỏi thẳng IP pod CoreDNS vẫn được (lỗi ở đường ClusterIP của kube-dns, tức kube-proxy), còn S8 hỏi thẳng cũng treo (gói không tới được CoreDNS). Những phân biệt này tiết kiệm hàng chục phút.</p>
<p><strong>Một quy tắc cho mọi ca "treo".</strong> Treo nghĩa là gói đi mất, và thủ phạm số một là <strong>NetworkPolicy</strong> (nấc 1 và nấc 4 hay gặp nhất), nên lệnh đầu tiên là <code>kubectl get netpol -A</code> (kịch bản bên dưới có sẵn ở mục 2). Treo mà <em>không có</em> NetworkPolicy nào chạm tới Pod đó ⇒ nghi CNI (đường giữa các node) hoặc kube-proxy (luật Service).</p>
<p>Để chạy thang này trên cụm của bạn mà không phải nhớ từng lệnh, đây là kịch bản <code>thang-mang.sh</code> — chỉ đọc, ngoại trừ một Pod <code>dnsutils</code> để hỏi DNS và các Pod busybox dùng một lần (<code>--rm</code>). Chạy từ máy có <code>kubectl</code>; hãy đọc từng lệnh trước khi chạy.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Thang gỡ lỗi mạng cụm — chỉ ĐỌC, trừ một Pod thử (dnsutils) và các Pod busybox dùng một lần.
# Dùng:  ./thang-mang.sh &lt;tên-service&gt; &lt;namespace&gt;      ví dụ: ./thang-mang.sh web default
SVC="&#36;{1:-web}"; NS="&#36;{2:-default}"
KIEM_IMG=registry.k8s.io/e2e-test-images/agnhost:2.39

echo "== 0. node và các Pod mạng của hệ thống"
kubectl get nodes -o wide
kubectl -n kube-system get pods -o wide | grep -E 'NAME|coredns|kube-proxy|calico|cilium|flannel|weave'

echo "== 1. Pod nào đang kẹt? (ContainerCreating = nấc 0: CNI/sandbox)"
kubectl get pods -A -o wide | grep -E 'NAME|ContainerCreating|CrashLoop|Pending'

echo "== 2. Service $NS/$SVC có endpoint sẵn sàng không?"
kubectl -n "$NS" get svc "$SVC" -o wide
kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC"
# NetworkPolicy chặn gói thì Service vẫn có endpoint nhưng gọi sẽ treo
kubectl get netpol -A

echo "== 3. CoreDNS và Service kube-dns"
kubectl -n kube-system get deploy coredns
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns

echo "== 4. thử từng tầng từ một Pod trong namespace $NS"
kubectl -n "$NS" get pod dnsutils &gt;/dev/null 2&gt;&amp;1 || kubectl -n "$NS" run dnsutils --image="$KIEM_IMG" --command -- sleep 3600
kubectl -n "$NS" wait --for=condition=Ready pod/dnsutils --timeout=90s
POD_IP=$(kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC" -o jsonpath='{.items[0].endpoints[0].addresses[0]}')
POD_PORT=$(kubectl -n "$NS" get endpointslices -l kubernetes.io/service-name="$SVC" -o jsonpath='{.items[0].ports[0].port}')
CLUSTER_IP=$(kubectl -n "$NS" get svc "$SVC" -o jsonpath='{.spec.clusterIP}')
SVC_PORT=$(kubectl -n "$NS" get svc "$SVC" -o jsonpath='{.spec.ports[0].port}')
DNS_POD_IP=$(kubectl -n kube-system get pods -l k8s-app=kube-dns -o jsonpath='{.items[0].status.podIP}')
echo "   IP pod đích=$POD_IP:$POD_PORT  ClusterIP=$CLUSTER_IP:$SVC_PORT  IP pod CoreDNS=$DNS_POD_IP"

echo "-- 4a. gọi thẳng IP pod"
kubectl -n "$NS" run thu-ip --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 "http://$POD_IP:$POD_PORT" &gt;/dev/null &amp;&amp; echo "   OK" || echo "   KHÔNG THÔNG"
echo "-- 4b. gọi ClusterIP"
kubectl -n "$NS" run thu-cip --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 "http://$CLUSTER_IP:$SVC_PORT" &gt;/dev/null &amp;&amp; echo "   OK" || echo "   KHÔNG THÔNG"
echo "-- 4c. hỏi thẳng IP pod CoreDNS"
kubectl -n "$NS" exec dnsutils -- nslookup "$SVC.$NS.svc.cluster.local" "$DNS_POD_IP"
echo "-- 4d. hỏi bằng cấu hình mặc định của Pod (qua ClusterIP của kube-dns)"
kubectl -n "$NS" exec dnsutils -- nslookup "$SVC.$NS.svc.cluster.local"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm 3 máy ảo của bạn, cần thấy:</strong> mục 0 liệt kê node Ready và các Pod <code>coredns</code>, <code>kube-proxy</code>, Pod của CNI bạn đã cài (tên tuỳ CNI) ở trạng thái <code>Running</code>. Mục 1 chỉ in dòng tiêu đề nếu không Pod nào kẹt. Mục 2 cho thấy Service có ít nhất một dòng EndpointSlice. Mục 4 in IP pod đích, ClusterIP và IP Pod CoreDNS; bốn phép thử 4a–4d đều ra <code>OK</code> hoặc có câu trả lời <code>Address:</code> (chữ chính xác của <code>nslookup</code> tuỳ phiên bản). <strong>Đạt khi:</strong> chạy với Service <code>web</code> khoẻ thì cả bốn phép thử qua, và bạn tự đọc được dòng nào thuộc nấc nào.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử DNS từ chính node hoặc từ máy của bạn.</strong> Node không dùng CoreDNS làm máy chủ DNS của nó (theo mặc định node dùng DNS của chính hệ điều hành), nên <code>nslookup web.default.svc.cluster.local</code> gõ trên node luôn báo không có — đó không phải lỗi cụm. Mọi phép thử mạng cụm phải chạy <strong>từ trong một Pod</strong>, đúng namespace và đúng loại mạng mà ứng dụng bị lỗi đang dùng. Tương tự, đừng <code>ping</code> ClusterIP: đó là địa chỉ ảo, luật chỉ khớp TCP/UDP trên cổng của Service (bài 6.4).</p></div>

<h3>4. Pod kẹt ContainerCreating vì CNI</h3>
<p>Triệu chứng: Pod đã được xếp lên node, nhưng cứ <code>ContainerCreating</code>, không có container nào chạy. Điều này xảy ra <em>trước</em> khi ứng dụng của bạn khởi động — nên không có <code>kubectl logs</code> nào để đọc. Chứng cứ nằm ở Events của Pod và ở node.</p>
<p>Trước khi đọc năm bước, ba từ cần định nghĩa. <strong>CNI</strong> là chuẩn để runtime gọi các chương trình nhỏ nối mạng cho Pod. <strong>conflist</strong> là một tệp JSON trong <code>/etc/cni/net.d</code> liệt kê các plugin CNI sẽ chạy <em>nối nhau</em>, plugin trên làm xong thì đến plugin dưới (giống chuỗi middleware trong Express). <strong>Sandbox</strong> là "vỏ" của Pod mà runtime dựng trước tiên để giữ không gian mạng; container của bạn sau đó cắm vào vỏ này. Ví dụ một conflist tối giản:</p>
<pre><code class="language-json">{ "cniVersion": "1.0.0", "name": "mang-pod",
  "plugins": [
    { "type": "bridge", "bridge": "cni0", "ipam": { "type": "host-local", "subnet": "10.244.1.0/24" } },
    { "type": "portmap", "capabilities": { "portMappings": true } }
  ] }</code></pre>
<p>Đọc: plugin <code>bridge</code> (chương trình cùng tên trong <code>/opt/cni/bin</code>) nối Pod vào cầu <code>cni0</code>, và nhờ khối <code>ipam</code> (IPAM = phần cấp địa chỉ IP) nó xin một IP trong <code>10.244.1.0/24</code>; sau đó <code>portmap</code> chạy tiếp. <strong>ADD</strong> là tên lệnh runtime gửi cho từng plugin: "hãy nối mạng cho sandbox này". Thiếu một chương trình, hoặc IPAM hết địa chỉ ⇒ ADD thất bại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubelet xin sandbox</span><span class="lz-d">Kubelet nhận Pod, gọi runtime qua CRI: "tạo sandbox cho Pod này".</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">runtime tìm cấu hình CNI</span><span class="lz-d">containerd đọc <code>/etc/cni/net.d</code>: không có tệp hợp lệ ⇒ "mạng chưa sẵn sàng".</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">gọi plugin (lệnh ADD)</span><span class="lz-d">Chạy từng chương trình trong <code>/opt/cni/bin</code> nêu trong conflist; một cái thiếu/lỗi ⇒ thất bại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">cấp IP (IPAM)</span><span class="lz-d">Plugin xin một địa chỉ trong khối của node; hết địa chỉ ⇒ thất bại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">kubelet ghi sự kiện, thử lại</span><span class="lz-d">Thất bại hiện thành Warning <code>FailedCreatePodSandBox</code>; kubelet thử lại theo thời gian giãn dần.</span></div>
</div>
<p>Hai kiểu hỏng khác nhau về <em>trạng thái node</em>, đây là điểm mà người mới hay lẫn. Nếu <strong>không có cấu hình CNI nào</strong> (thư mục trống hoặc chỉ có tệp sai đuôi), runtime báo <code>NetworkReady=false</code> (câu chữ thường thấy: "cni plugin not initialized"), và kubelet đánh dấu <strong>node NotReady</strong> — bài 2.3 đã cho bạn thấy ở cụm mới dựng. Nếu <strong>tệp cấu hình còn nhưng chương trình plugin thiếu, hoặc IPAM hết địa chỉ</strong>, runtime vẫn coi mạng sẵn sàng, node vẫn <strong>Ready</strong>, nhưng mỗi Pod mới thất bại lúc ADD. Node Ready không bảo đảm Pod mới tạo được.</p>
<p>Mô phỏng sau đọc <code>node-cni.yaml</code> (trạng thái giả định của sáu node, soạn tay) và chạy các bước 2–4 ở trên. Nó giữ quy tắc "mặc định nạp một tệp theo thứ tự tên; chỉ đuôi <code>.conf</code>, <code>.conflist</code>, <code>.json</code>", và bỏ qua mọi thứ khác (không chạy plugin thật; phần IPAM chỉ so số địa chỉ của khối với số Pod, trừ dự phòng 3 địa chỉ). Dưới đây là bốn node hay hỏng nhất.</p>
<div class="out">MÔ PHỎNG (không phải containerd/CNI thật) — quy tắc theo kubernetes.io "Network Plugins" + bài 2.3/6.1 của khoá: runtime nạp cấu hình CNI từ /etc/cni/net.d (mặc định một tệp, theo thứ tự tên), chỉ tệp đuôi .conf/.conflist/.json được tính; lúc ADD mới chạy từng chương trình trong /opt/cni/bin.
BỎ QUA: không chạy plugin thật, không có veth/route. Phần IPAM chỉ so SỐ ĐỊA CHỈ của khối với số Pod đang chạy, dùng cận an toàn: coi 3 địa chỉ (mạng, broadcast, gateway) là không dùng được; CNI khác nhau chia địa chỉ khác nhau.
…
node w2 — ai đó đổi tên tệp cấu hình để 'tạm thử' rồi quên
   /etc/cni/net.d: 10-calico.conflist.bak   · /opt/cni/bin: bandwidth, calico, calico-ipam, host-local, loopback, portmap
   bỏ qua (đuôi không được nạp): 10-calico.conflist.bak
   KẾT QUẢ: không có cấu hình nào ⇒ NetworkReady=false (cni plugin not initialized); node báo NotReady, Pod mới kẹt ContainerCreating
   nhìn ở đâu: kubectl describe node (Conditions) · journalctl -u containerd · ls /etc/cni/net.d
…
node w4 — tệp cấu hình còn, chương trình plugin trong conflist thì không có
   /etc/cni/net.d: 10-calico.conflist   · /opt/cni/bin: host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 10-calico.conflist
   KẾT QUẢ: Pod mới LỖI lúc ADD: không tìm thấy plugin "calico" trong /opt/cni/bin ⇒ ContainerCreating, Events có FailedCreatePodSandBox
   (lưu ý: node vẫn có thể báo Ready vì tệp cấu hình hợp lệ — chương trình mới là cái thiếu)
   nhìn ở đâu: kubectl describe pod → Events · ls /opt/cni/bin · pod cài CNI của node đó (init container)
…
node w5 — đổi CNI cũ → mới nhưng tệp của CNI cũ nằm trước theo thứ tự tên
   /etc/cni/net.d: 05-flannel.conflist, 10-calico.conflist   · /opt/cni/bin: bandwidth, calico, calico-ipam, host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 05-flannel.conflist  — còn 1 tệp khác bị lờ đi
   KẾT QUẢ: Pod mới LỖI lúc ADD: không tìm thấy plugin "flannel" trong /opt/cni/bin ⇒ ContainerCreating, Events có FailedCreatePodSandBox
   (lưu ý: node vẫn có thể báo Ready vì tệp cấu hình hợp lệ — chương trình mới là cái thiếu)
   nhìn ở đâu: kubectl describe pod → Events · ls /opt/cni/bin · pod cài CNI của node đó (init container)
…
node w6 — CNI dùng khối podCIDR của node (kiểu bridge + host-local); khối chỉ /26 (64 địa chỉ) trong khi kubelet cho phép tới 110 pod
   /etc/cni/net.d: 10-bridge.conflist   · /opt/cni/bin: bridge, host-local, loopback, portmap
   tệp được chọn (đầu tiên theo tên): 10-bridge.conflist
   KẾT QUẢ: khối 10.244.6.0/26 có 64 địa chỉ, đã có 61 Pod ⇒ hết địa chỉ cấp phát (IPAM báo không còn IP trong dải) ⇒ Pod mới kẹt ContainerCreating
   nhìn ở đâu: kubectl get node &lt;tên&gt; -o jsonpath="{.spec.podCIDR}" · cờ --node-cidr-mask-size của controller-manager · maxPods của kubelet
…</div>
<p>Bốn ca, bốn nguyên nhân quen thuộc. <strong>w2</strong>: ai đó "tạm" đổi tên tệp thành <code>.bak</code> — runtime không nạp tệp đuôi đó, nên node như chưa cài CNI. <strong>w4</strong>: tệp có mà chương trình thiếu — Pod mới lỗi, node vẫn Ready. <strong>w5</strong>: cụm đã đổi từ CNI này sang CNI khác nhưng tệp của CNI cũ còn ở thư mục và đứng <em>trước</em> theo thứ tự tên (<code>05-</code> trước <code>10-</code>) — runtime chọn nhầm tệp cũ; đây là một lý do bài 6.2 khuyên gần như không đổi CNI trên cụm đang chạy. <strong>w6</strong>: khối pod của node nhỏ hơn số Pod kubelet cho phép (kubelet mặc định <code>maxPods</code> là 110; kích thước khối pod mỗi node do <code>--node-cidr-mask-size</code> của controller-manager quyết định, mặc định /24 cho IPv4) — hết địa chỉ, Pod mới kẹt.</p>
<p><strong>Vì sao chính Pod của CNI không bị kẹt bởi... chính CNI?</strong> Câu hỏi hay. Các Pod như <code>calico-node</code>, <code>cilium</code>, <code>kube-flannel-ds</code>, và cả <code>kube-proxy</code> chạy với <code>hostNetwork: true</code> — dùng thẳng mạng của node, không cần CNI cấp IP. Nhờ vậy chúng khởi động được trên node chưa có mạng pod rồi tự đặt tệp cấu hình vào <code>/etc/cni/net.d</code> (thường bằng một init container). Hệ quả khi chẩn đoán: "mọi Pod kẹt ContainerCreating trừ Pod hệ thống mạng" là dấu hiệu rất đặc trưng.</p>
<p><strong>Ca kinh điển của cụm vừa dựng: <code>kubeadm init</code> xong mà chưa cài CNI.</strong> Node báo <code>NotReady</code>, còn các Pod <code>coredns</code> nằm ở <code>Pending</code> (node NotReady mang taint nên chưa xếp được) hoặc <code>ContainerCreating</code> (đã xếp nhưng không có mạng để dựng sandbox). CoreDNS không thể chạy khi chưa có CNI, nên "DNS hỏng" lúc này thật ra là <strong>nấc 0</strong>, không phải nấc 4. Cách chữa: cài CNI (bài 2.3, đổi CNI thì bài 6.2) và <em>không đụng tới CoreDNS</em>; có mạng rồi nó tự chạy.</p>
<p>Cách đọc theo thứ tự — hãy làm ngay khi thấy ContainerCreating:</p>
<pre><code class="language-bash">kubectl describe pod &lt;pod-kẹt&gt; | sed -n '/^Events/,$p'     # tìm Warning FailedCreatePodSandBox
kubectl get pod &lt;pod-kẹt&gt; -o wide                          # cột NODE: lỗi nằm ở node nào?
kubectl get pods -A -o wide --field-selector spec.nodeName=&lt;node&gt; | grep -E 'NAME|kube-system'   # Pod CNI của node đó có chạy không?
# rồi trên chính node đó:
ls -l /etc/cni/net.d /opt/cni/bin
sudo crictl info | grep -B2 -A6 NetworkReady               # runtime tự nói mạng sẵn sàng chưa
sudo journalctl -u containerd --since "10 min ago" --no-pager | grep -i cni | tail -n 20</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trong Events có một dòng Warning dạng <code>FailedCreatePodSandBox</code> kèm câu mô tả — các cụm từ đáng tìm là <code>cni plugin not initialized</code>, <code>failed to find plugin</code> (kèm tên plugin và <code>/opt/cni/bin</code>), hoặc một câu về việc hết địa chỉ IP trong dải; chữ chính xác tuỳ phiên bản containerd và CNI nên hãy tìm cụm chính chứ đừng so từng chữ. <code>crictl info</code> in một đối tượng có điều kiện <code>NetworkReady</code>. <code>ls</code> cho thấy tệp cấu hình (đuôi <code>.conflist</code> hoặc <code>.conf</code>) và các chương trình plugin. <strong>Đạt khi:</strong> bạn gọi tên được một trong ba nhóm nguyên nhân (không có cấu hình / thiếu plugin / hết IP) từ chính các dòng đó.</p></div>
<table>
<thead><tr><th>Bạn thấy</th><th>Nguyên nhân khả dĩ</th><th>Hướng chữa (sau khi xác nhận)</th></tr></thead>
<tbody>
<tr><td>Vừa <code>kubeadm init</code>, node NotReady, <code>coredns</code> ở Pending/ContainerCreating</td><td>Chưa cài CNI (nấc 0); CoreDNS chờ mạng</td><td>Cài CNI theo bài 2.3/6.2; không sửa, không scale CoreDNS</td></tr>
<tr><td><code>/etc/cni/net.d</code> trống, node NotReady</td><td>CNI chưa cài, hoặc Pod CNI của node chưa chạy được</td><td>Xem Pod CNI của node (<code>describe</code>, <code>logs</code>, cả init container); sửa nguyên nhân Pod CNI không chạy (ảnh, quyền, dải mạng sai)</td></tr>
<tr><td>Có tệp <code>.bak</code>, <code>.orig</code> hoặc tệp tên lạ</td><td>Tệp đã bị đổi tên/dời đi</td><td>Trả lại tên đúng; runtime thường tự nhận thay đổi trong thư mục — nếu không, đọc <code>journalctl -u containerd</code> rồi mới tính khởi động lại</td></tr>
<tr><td>Hai tệp conflist cùng tồn tại</td><td>CNI cũ để lại</td><td>Chỉ gỡ tệp CNI cũ khi chắc chắn không còn dùng nó; ghi lại tên tệp trước khi xoá</td></tr>
<tr><td><code>failed to find plugin</code></td><td>Chương trình plugin thiếu trong <code>/opt/cni/bin</code></td><td>Để Pod CNI của node cài lại (xoá Pod CNI trên node đó; DaemonSet tạo lại)</td></tr>
<tr><td>Lỗi hết địa chỉ trong dải</td><td>Khối pod quá nhỏ so với số Pod, hoặc địa chỉ không được trả lại</td><td>Đọc <code>spec.podCIDR</code> của node, so với <code>maxPods</code>; thiết kế lại kích thước khối (việc lúc dựng cụm — bài 2.2/2.4)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xoá Pod kẹt hoặc <code>rollout restart</code> rồi mừng khi nó "tự hết".</strong> Pod bị tạo lại; nếu bộ lập lịch đưa nó sang node khác lành thì nó chạy được và bạn tưởng đã sửa — trong khi node hỏng vẫn còn nguyên, và Pod tiếp theo rơi vào đó sẽ kẹt. ContainerCreating do CNI là vấn đề của <em>node</em>, không phải của Pod: luôn nhìn cột NODE rồi vào node đó.</p></div>

<h3>5. Không phân giải được tên Service</h3>
<p>Từ nấc 4. Nhớ rằng nấc 0–3 đã ổn (nếu chưa, quay lại thang). Bốn nhóm nguyên nhân, theo dấu hiệu ở bảng mục 2:</p>
<p><strong>5.1 NXDOMAIN — tên sai chứ không phải DNS hỏng.</strong> Nguyên nhân hay gặp nhất, và CoreDNS đang làm đúng việc của nó. Tên Service đầy đủ là <code>&lt;service&gt;.&lt;namespace&gt;.svc.cluster.local</code>. Pod ở namespace <code>thu</code> gõ <code>web</code> thì được tự nối thành <code>web.thu.svc.cluster.local</code> nhờ danh sách tìm kiếm trong <code>resolv.conf</code> (bài 6.3 đã giải thích, cùng chuyện <code>ndots</code>) — tức là chỉ tìm Service <em>trong chính namespace của Pod</em>. Gọi Service ở namespace khác phải gõ <code>web.kho</code> hoặc tên đầy đủ. Kiểm: <code>kubectl get svc -A | grep web</code>. Một nguyên nhân âm thầm khác: Service được tạo trong namespace khác với chỗ bạn nghĩ, hoặc đã bị xoá khi ai đó dọn dẹp.</p>
<p><strong>5.2 Bị từ chối ngay — CoreDNS không có Pod sẵn sàng.</strong> Cụ thể: Deployment <code>coredns</code> được scale về 0 (tay hoặc do một công cụ dọn dẹp), hoặc cả hai Pod đều chưa <code>Ready</code>. Service <code>kube-dns</code> không còn endpoint, kube-proxy chuyển sang luật từ chối, nên mọi truy vấn DNS bị từ chối tức thì và <em>mọi</em> tên (kể cả tên ngoài cụm) đều hỏng cùng lúc. Kiểm hai lệnh: <code>kubectl -n kube-system get deploy coredns</code> (cột READY) và <code>kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns</code>.</p>
<p><strong>5.3 SERVFAIL — CoreDNS sống nhưng lỗi.</strong> Hai họ. Họ một: <em>tên trong cụm</em> vẫn phân giải mà <em>tên ngoài cụm</em> SERVFAIL ⇒ thượng nguồn (<code>forward . /etc/resolv.conf</code>) hỏng hoặc vòng lặp, như ca "CoreDNS tự chuyển tiếp về chính nó" ở bài 6.3. Họ hai: <em>tên trong cụm</em> cũng lỗi ⇒ plugin <code>kubernetes</code> không nói chuyện được với apiserver (quyền, ServiceAccount, mạng tới apiserver). Dấu hiệu bổ sung: Pod CoreDNS không <code>Ready</code> và log có dòng dạng <code>Still waiting on: "kubernetes"</code> (plugin <code>ready</code> đợi plugin kubernetes đồng bộ xong). Câu hỏi đầu tiên: log CoreDNS nói gì (mục 7).</p>
<p><strong>5.4 Hết thời gian — gói không tới được CoreDNS.</strong> Dùng phép thử đôi (mục 3). Hỏng chỉ ở đường qua ClusterIP ⇒ kube-proxy (mục 6). Hỏng cả đường thẳng tới IP Pod CoreDNS ⇒ hoặc NetworkPolicy chặn cổng 53 (nhất là khi một đội vừa áp chính sách chặn mặc định ra ngoài mà quên cho phép DNS — bài 6.3 có ví dụ bằng mô phỏng), hoặc đường giữa các node (nấc 2) nếu Pod CoreDNS ở node khác với Pod hỏi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa Corefile để "cho chắc".</strong> Nhiều ca DNS hỏng không liên quan tới Corefile. Sửa Corefile khi chưa biết loại lỗi vừa mất thời gian, vừa thêm một thay đổi vào hiện trường (vi phạm nguyên tắc "đổi MỘT thứ" của bài 10.1). Chỉ mở Corefile khi dấu hiệu là SERVFAIL hoặc log CoreDNS chỉ về nó.</p></div>

<h3>6. IP pod thông, ClusterIP treo: kube-proxy ngừng việc — "cũ chạy, mới hỏng"</h3>
<p>Khi nấc 1–2 ổn mà nấc 3 treo (không phải bị từ chối), nghi kube-proxy. Cần nhớ một đặc điểm gây hiểu lầm: kube-proxy chế độ iptables <strong>viết luật vào nhân rồi thôi</strong>; khi nó dừng, luật cũ vẫn nằm đó và vẫn chuyển gói đúng. Hệ quả là một kiểu hỏng "chậm và xa chỗ bạn làm": dừng kube-proxy không làm Service cũ chết ngay, mà làm (a) Service <em>mới tạo</em> không có luật, (b) Service cũ có endpoint <em>đổi</em> (Pod bị thay) trỏ vào IP đã chết. Mô phỏng sau chạy đúng dòng thời gian đó trên một node, đọc <code>dong-thoi-gian-kp.yaml</code> (sự kiện soạn tay).</p>
<div class="out">MÔ PHỎNG (không phải kube-proxy thật) — quy tắc theo kubernetes.io "Virtual IPs and Service Proxies": ở chế độ iptables, kube-proxy ghi luật vào nhân; luật vẫn nằm đó khi kube-proxy dừng, và chỉ được cập nhật khi kube-proxy chạy và thấy thay đổi.
BỎ QUA: độ trễ đồng bộ (vài giây), conntrack (kết nối đang mở), chế độ IPVS/nftables. "Một nửa số kết nối" suy ra từ 2 endpoint chia đều ngẫu nhiên — chỉ là phép tính, không phải đo.

node w1
  phút  0 · kube-proxy đang chạy, luật đã nạp cho web   [kube-proxy chạy]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
  phút 10 · ai đó dừng kube-proxy trên node w1 (vd nodeSelector sai)   [kube-proxy DỪNG]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
  phút 12 · tạo Service mới api (ClusterIP 10.96.20.20) trỏ vào pod 10.244.1.8   [kube-proxy DỪNG]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
     api  10.96.20.20 KHÔNG có luật cho 10.96.20.20 ⇒ gói tới ClusterIP không được dịch ⇒ thường là kết nối treo (timeout)
  phút 15 · pod web 10.244.2.7 bị thay bằng 10.244.2.9 (rollout)   [kube-proxy DỪNG]
     web  10.96.10.10 luật còn trỏ tới IP đã chết 10.244.2.7 ⇒ khoảng 1/2 số kết nối mới rơi vào IP chết (chia đều ngẫu nhiên) ⇒ lỗi chập chờn
     api  10.96.20.20 KHÔNG có luật cho 10.96.20.20 ⇒ gói tới ClusterIP không được dịch ⇒ thường là kết nối treo (timeout)
  phút 30 · khôi phục kube-proxy   [kube-proxy chạy]
     web  10.96.10.10 luật khớp endpoint thật ⇒ chạy tốt
     api  10.96.20.20 luật khớp endpoint thật ⇒ chạy tốt</div>
<p>Đọc kỹ phút 10 → 15 → 30. Sau khi kube-proxy dừng, mọi thứ vẫn "xanh" cho tới khi có thay đổi: phút 12 Service <code>api</code> mới không có luật nên treo; phút 15 một lần rollout làm luật của <code>web</code> trỏ vào IP chết, với hai endpoint chia đều thì khoảng một nửa kết nối mới rơi vào IP chết (đây là phép tính từ cách chia ngẫu nhiên đều, mô phỏng này không đo). Phút 30 khôi phục — kube-proxy đồng bộ lại và mọi thứ về đúng. Mô phỏng bỏ qua độ trễ đồng bộ vài giây, các kết nối đang mở (conntrack) và chế độ IPVS/nftables.</p>
<p>Cách kiểm trên cụm của bạn (loại lệnh bạn đã gặp ở bài 6.1 và 6.4):</p>
<pre><code class="language-bash">kubectl -n kube-system get ds kube-proxy                          # DESIRED = CURRENT = READY = số node?
kubectl -n kube-system get pods -l k8s-app=kube-proxy -o wide     # node nào thiếu Pod?
kubectl -n kube-system logs &lt;pod-kube-proxy-của-node&gt; --tail=30   # lỗi đồng bộ luật? dòng Using ... Proxier?
# trên node nghi vấn:
curl -s localhost:10249/proxyMode; echo                           # chế độ đang chạy (iptables, ipvs, nftables)
curl -s localhost:10249/metrics | grep -E '^kubeproxy_sync_proxy_rules_last_timestamp_seconds'
date +%s                                                          # so với giá trị ở dòng trên: lần đồng bộ gần nhất cách đây bao lâu?
sudo iptables-save | grep -c KUBE-SVC                             # có luật Service không (chế độ iptables)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> DaemonSet có đủ Pod mỗi node ở trạng thái Running. Cổng 10249 chỉ nghe trên localhost nên lệnh <code>curl</code> phải chạy ngay trên node; nếu không có đầu ra, đọc <code>mode:</code> trong ConfigMap <code>kube-proxy</code> hoặc dòng "Using … Proxier" trong log (bài 6.1). Giá trị <code>kubeproxy_sync_proxy_rules_last_timestamp_seconds</code> là một mốc thời gian Unix; nếu không thấy chỉ số này, chạy <code>curl … | grep sync_proxy</code> để xem tên chỉ số ở phiên bản của bạn. <code>iptables-save | grep -c KUBE-SVC</code> in một số lớn hơn 0 khi có Service (chế độ nftables/IPVS dùng lệnh khác — xem 6.1). <strong>Đạt khi:</strong> bạn nói được kube-proxy trên mỗi node có chạy không và lần đồng bộ luật gần nhất cách đây bao lâu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy Service cũ vẫn chạy nên kết luận kube-proxy khoẻ.</strong> Bằng chứng đúng là Service <em>vừa tạo</em> hoặc Service <em>vừa đổi endpoint</em>. Khi nghi kube-proxy, hãy thử bằng một Service mới tinh (hoặc scale một Deployment lên rồi xuống), đừng thử bằng thứ đã chạy từ hôm qua. Ngoài ra kube-proxy cần điều kiện nhân đã chuẩn bị ở bài 2.1 (<code>ip_forward</code>, và với CNI dùng cầu nối Linux thì <code>net.bridge.bridge-nf-call-iptables</code> với module <code>br_netfilter</code>); thiếu thì lỗi hiện ra rất khó đoán.</p></div>

<h3>7. Log của CoreDNS và của CNI — đọc ở đâu</h3>
<p>Năm nơi khác nhau, và sai nơi thì không thấy gì. Sơ đồ dưới cho biết "lỗi kiểu nào thì mở log nào".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Events của Pod (<code>kubectl describe pod</code>)</div><div class="lz-nsub">Nơi đầu tiên cho ContainerCreating: câu lỗi của runtime/CNI được kubelet chép vào đây. Chỉ giữ một thời gian ngắn (bài 10.5).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Log containerd và kubelet trên node (<code>journalctl -u containerd</code>, <code>-u kubelet</code>)</div><div class="lz-nsub">Chỗ plugin CNI báo lỗi chi tiết nhất khi tạo/huỷ sandbox. Đã có kỹ năng từ bài 10.2 và Linux 10.3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Log Pod của CNI (<code>kubectl -n kube-system logs …</code>)</div><div class="lz-nsub">Calico: <code>calico-node</code>; Cilium: <code>cilium</code>; Flannel: <code>kube-flannel-ds</code>. Nói về đường giữa các node, cấp IP, đóng gói. Tuỳ CNI còn có tệp log trên node (Calico có <code>/var/log/calico/cni/cni.log</code> — kiểm tài liệu CNI của bạn).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Log CoreDNS (<code>kubectl -n kube-system logs -l k8s-app=kube-dns</code>)</div><div class="lz-nsub">Mặc định chỉ có lỗi (plugin <code>errors</code>); muốn thấy từng truy vấn phải bật plugin <code>log</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Log kube-proxy (<code>kubectl -n kube-system logs &lt;pod&gt;</code>)</div><div class="lz-nsub">Lỗi đồng bộ luật, chế độ đang dùng; cộng thêm chỉ số cổng 10249 (mục 6).</div></div></div>
</div>
<p><strong>Bật log từng truy vấn của CoreDNS — tạm thời.</strong> Corefile mặc định (xem bài 6.3) có <code>errors</code> nhưng không có <code>log</code>, nên bạn chỉ thấy lỗi, không thấy "ai hỏi tên gì". Để thấy, thêm một dòng <code>log</code> vào khối <code>.:53</code> bằng <code>kubectl -n kube-system edit configmap coredns</code>. Plugin <code>reload</code> (có sẵn trong Corefile mặc định) tự nạp lại sau một khoảng ngắn nên không phải khởi động lại Pod. Chương trình dưới so Corefile mặc định mẫu với bản bật <code>log</code> để cho thấy đúng MỘT dòng khác nhau (tính toán thuần, không phải đọc từ cụm).</p>
<div class="out">Corefile.mac-dinh: 18 dòng · Corefile.bat-log: 19 dòng
plugin cấp 1 trong khối .:53 (mặc định):  errors health ready kubernetes prometheus forward cache loop reload loadbalance
plugin cấp 1 trong khối .:53 (bật log):   errors log health ready kubernetes prometheus forward cache loop reload loadbalance
dòng THÊM so với mặc định: ["    log"]
dòng BỚT so với mặc định:  []
plugin reload có mặt: true</div>
<pre><code class="language-bash">kubectl -n kube-system get configmap coredns -o yaml &gt; coredns-truoc.yaml   # sao lưu trước khi sửa
kubectl -n kube-system edit configmap coredns                              # thêm dòng "log" ngay dưới "errors"
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20 -f              # chờ vài chục giây rồi hỏi DNS từ pod dnsutils
# XONG VIỆC thì gỡ dòng log (cùng cách) — log mỗi truy vấn tốn tài nguyên và ghi lại ai gọi gì.</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau khi sửa ConfigMap và chờ (thời gian nạp lại của plugin <code>reload</code> cỡ vài chục giây; thấy dòng báo nạp lại trong log CoreDNS là chắc chắn), mỗi lần bạn chạy <code>nslookup</code> từ <code>dnsutils</code> xuất hiện thêm các dòng trong log CoreDNS ghi tên được hỏi, loại bản ghi và mã kết quả (<code>NOERROR</code> hoặc <code>NXDOMAIN</code>). Nếu chỉ một Pod CoreDNS in dòng thì truy vấn đã rơi vào Pod kia — thêm <code>--prefix</code> hoặc xem hết Pod. <strong>Đạt khi:</strong> bạn thấy một truy vấn tên đúng ra <code>NOERROR</code> và một truy vấn tên sai ra <code>NXDOMAIN</code>, rồi đã gỡ dòng <code>log</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để plugin <code>log</code> bật sau khi gỡ lỗi xong.</strong> Mỗi truy vấn của mọi Pod trong cụm thành một dòng log: lượng log tăng mạnh, đĩa node và hệ thống thu log chịu thêm, và log chứa tên dịch vụ nội bộ ai đang gọi. Quy ước tốt: ghi trong ticket "bật lúc nào, gỡ lúc nào", và sửa cấu hình CoreDNS qua Git (bài 11.1) thay vì <code>edit</code> trực tiếp trên cụm thật.</p></div>

<h3>8. Hai chuyện có thật — và điều mạng cụm KHÔNG tự bảo vệ được</h3>
<p>Hai vụ sau đã được kể lại công khai trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; bài này chỉ nêu đúng mức đó và đặt chúng lên thang năm nấc. <strong>Reddit, Pi-Day 14/03/2023:</strong> khi nâng cụm 1.23 → 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nữa; cấu hình Calico dựa vào nhãn ấy chọn nhầm và mạng cụm gãy theo. Đặt lên thang: cấu hình mạng pod bị chọn sai thì lỗi nằm ở tầng mạng pod (nấc 1–2), không ở ứng dụng — và câu hỏi "cái gì vừa thay đổi?" (10.1) dẫn thẳng tới đợt nâng cấp. (Việc xếp vào nấc là suy luận của bài này để bạn tập đọc, không phải lời kể của bài gốc.) <strong>Datadog, 08/03/2023:</strong> một bản vá systemd làm mạng của một phần node hỏng vì nó đụng vào các route do Cilium quản lý. Đặt lên thang: route của mạng pod bị xoá thì lỗi nằm ở nấc 1–2 trên những node đó. Bài học: bản vá hệ điều hành phải đi kèm phép thử mạng pod (một Pod gọi Pod khác node), không chỉ "máy còn lên". Chi tiết đầy đủ ở bài 6.1 và ở các bài gốc trên k8s.af.</p>

<p><strong>Một chuyện ở cuongthai.com, đặt vào bối cảnh này.</strong> Cloudflare cắt request quá khoảng 100–125 giây và trả lỗi 524 (tình huống thật đã ghi) — việc AI chạy lâu phải đi đường khác. Cái đáng nhớ ở đây là <em>mã lỗi cho biết tầng</em>: 524 nghĩa là "origin trả lời quá chậm", khác hẳn 502 "không nói chuyện được với origin". Đó là cùng một tư duy với bốn dấu hiệu ở mục 2: "treo" và "bị từ chối" kể hai câu chuyện khác nhau. Bài <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">Debug có phương pháp 6.1 — Tầng nào sai</a> dạy kỹ phần này cho ứng dụng web.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu (suy luận từ cách các thành phần hoạt động — không phải một vụ cụ thể).</strong> Quyền sửa ConfigMap <code>coredns</code> trong <code>kube-system</code> là quyền "đổi danh bạ của cả cụm": một dòng <code>rewrite</code> hay <code>hosts</code> đủ để đưa tên nội bộ tới một địa chỉ khác, và nạn nhân chỉ thấy "mọi thứ vẫn chạy". Tương tự, DaemonSet CNI chạy trên mạng của node với quyền cao. Cách phòng: RBAC hẹp cho <code>kube-system</code> (bài 5.4), bật audit log để biết ai đã sửa gì (bài 5.5), và đưa cấu hình add-on vào Git để mọi thay đổi có người duyệt (bài 11.1). <strong>Cơ chế nào chặn được, cơ chế nào không:</strong> readiness probe và rolling update bảo vệ bạn khỏi một <em>ứng dụng</em> hỏng, không bảo vệ khỏi một <em>cấu hình mạng</em> sai — không có "probe" nào kiểm "Pod này gọi được Pod kia ở node khác"; thứ đó phải do bạn viết thành phép thử (mục 12).</p></div>

<h3>9. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm kubeadm 3 máy ảo dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> (<code>cp1</code>, <code>w1</code>, <code>w2</code>). Ba thí nghiệm, mỗi cái cố ý phá một nấc rồi chữa. Quy tắc: <strong>ghi trạng thái ban đầu trước, đổi MỘT thứ, ghi lại điều bạn thấy, rồi trả lại</strong>. Ghi chép đó chính là sổ tay ở mục "Dự án LabFlow".</p>
<p><strong>Thí nghiệm A — CNI: giấu tệp cấu hình trên một worker (nấc 0).</strong> Chỉ làm trên worker, không làm trên <code>cp1</code>.</p>
<pre><code class="language-bash"># trên máy có kubectl:
NODE=w2
kubectl run thu-cni --image=busybox:1.36 --restart=Never --overrides='{"spec":{"nodeName":"'"$NODE"'"}}' -- sleep 3600
kubectl get pod thu-cni -o wide                  # Running? (đối chứng, trước khi phá)
kubectl delete pod thu-cni

# trên w2: GIẤU tệp cấu hình (dời, không xoá)
sudo mkdir -p /root/cni-backup
sudo mv /etc/cni/net.d/*.conflist /root/cni-backup/ ; ls /etc/cni/net.d

# trên máy có kubectl: tạo lại Pod thử và quan sát
kubectl run thu-cni --image=busybox:1.36 --restart=Never --overrides='{"spec":{"nodeName":"'"$NODE"'"}}' -- sleep 3600
kubectl get pod thu-cni -o wide
kubectl describe pod thu-cni | sed -n '/^Events/,$p'
kubectl get node $NODE                           # Ready hay NotReady?
# trên w2:
sudo crictl info | grep -B2 -A6 NetworkReady
sudo journalctl -u containerd --since "5 min ago" --no-pager | grep -i cni | tail -n 10

# TRẢ LẠI trong vòng vài phút (Pod mặc định chịu được node not-ready khoảng 300 giây trước khi bị đuổi)
sudo mv /root/cni-backup/*.conflist /etc/cni/net.d/
kubectl get pod thu-cni -o wide -w               # Ctrl-C khi Running
kubectl delete pod thu-cni</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> Pod đối chứng chạy <code>Running</code> trước khi phá. Sau khi dời tệp, Pod mới ở trạng thái <code>ContainerCreating</code> và Events có Warning dạng <code>FailedCreatePodSandBox</code>; node <code>w2</code> chuyển <code>NotReady</code> sau một lúc (thường vài chục giây), và <code>crictl info</code> cho điều kiện <code>NetworkReady</code> là false kèm lý do liên quan plugin mạng chưa sẵn sàng. Sau khi trả tệp lại, node trở lại <code>Ready</code> và Pod chuyển <code>Running</code> (có thể mất đến một đợt thử lại của kubelet). Nếu tệp tự hiện lại trên node, đó cũng là một kết quả — ghi lại, vì CNI của bạn tự sửa. <strong>Đạt khi:</strong> bạn chép được một dòng Events thật và một dòng log containerd thật vào sổ tay, và <code>w2</code> về lại Ready.</p></div>
<div class="callout danger"><p>Chỉ làm thí nghiệm này trên cụm lab. Đừng để node NotReady quá vài phút: sau thời gian dung thứ mặc định, các Pod trên node có thể bị đuổi đi. Nếu quên trả tệp, thao tác trả lại luôn là <code>mv</code> ngược từ <code>/root/cni-backup</code>.</p></div>
<p><strong>Thí nghiệm B — DNS: scale CoreDNS về 0 (nấc 4).</strong></p>
<pre><code class="language-bash">kubectl -n kube-system get deploy coredns -o jsonpath='{.spec.replicas}{"&#92;n"}'   # GHI LẠI số này (thường 2)
kubectl create deployment web --image=nginx:1.27 --replicas=2 --port=80
kubectl expose deployment web --port=80
kubectl rollout status deploy/web
kubectl run dnsutils --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --command -- sleep 3600
kubectl wait --for=condition=Ready pod/dnsutils --timeout=90s
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local            # đối chứng: có Address
kubectl exec dnsutils -- nslookup web-sai.default.svc.cluster.local        # tên SAI: đọc chữ NXDOMAIN

kubectl -n kube-system scale deploy coredns --replicas=0
time kubectl exec dnsutils -- nslookup web.default.svc.cluster.local       # lần này lỗi: nhanh hay chậm?
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns

kubectl -n kube-system scale deploy coredns --replicas=2                   # trả đúng số đã ghi
kubectl -n kube-system rollout status deploy/coredns
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> tên đúng ra địa chỉ ClusterIP của <code>web</code>; tên sai ra thông báo chứa <code>NXDOMAIN</code>. Khi CoreDNS về 0: <code>nslookup</code> lỗi và (theo cách kube-proxy iptables hoạt động) lỗi này thường ra <em>nhanh</em> kèm chữ "refused", không phải treo lâu — nếu cụm của bạn treo lâu thì kube-proxy của bạn chạy chế độ khác hoặc có chính sách khác; hãy ghi lại, đó là dữ liệu thật hơn lý thuyết. EndpointSlice của <code>kube-dns</code> không còn dòng endpoint nào. Sau khi trả lại 2 bản, <code>nslookup</code> lại có địa chỉ. <strong>Đạt khi:</strong> bạn phân biệt được bằng mắt chữ NXDOMAIN với chữ lỗi khi CoreDNS vắng, và có số giây đã đo.</p></div>
<p><strong>Thí nghiệm C — kube-proxy: dừng nó rồi tạo Service mới (nấc 3).</strong> Thí nghiệm này chứng minh "cũ chạy, mới hỏng" của mục 6. Nó tác động toàn cụm lab trong vài phút.</p>
<pre><code class="language-bash">kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'   # GHI LẠI (thường có kubernetes.io/os: linux)
kubectl -n kube-system patch ds kube-proxy --type merge -p '{"spec":{"template":{"spec":{"nodeSelector":{"khong-co":"nhan-nay"}}}}}'
kubectl -n kube-system get pods -l k8s-app=kube-proxy                      # Terminating rồi biến mất

kubectl create deployment api --image=nginx:1.27 --port=80
kubectl expose deployment api --port=80
kubectl rollout status deploy/api
kubectl run thu-cu  --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "web (cũ): OK"
kubectl run thu-moi --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (mới): OK" || echo "api (mới): KHÔNG THÔNG"

# TRẢ LẠI: gỡ đúng khoá đã thêm
kubectl -n kube-system patch ds kube-proxy --type json -p '[{"op":"remove","path":"/spec/template/spec/nodeSelector/khong-co"}]'
kubectl -n kube-system rollout status ds/kube-proxy
kubectl run thu-moi2 --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (mới): OK"

# dọn
kubectl delete deploy web api ; kubectl delete svc web api ; kubectl delete pod dnsutils</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> các Pod <code>kube-proxy</code> bị gỡ khỏi mọi node sau khi patch. Khi chưa có kube-proxy, <code>web</code> (Service cũ) vẫn trả lời, còn <code>api</code> (Service mới tạo) thường treo tới hết 3 giây của <code>wget -T 3</code> rồi báo không thông — tên <code>api</code> vẫn phân giải được (CoreDNS còn chạy), nên lỗi nằm ở nấc 3 chứ không phải nấc 4. Sau khi gỡ nodeSelector thêm vào, Pod kube-proxy trở lại mọi node và <code>api</code> trả lời. Nếu <code>wget</code> treo lâu hơn vài giây, bấm Ctrl-C và ghi nhận là "treo". <strong>Đạt khi:</strong> bạn tự thấy được cặp kết quả "web cũ OK / api mới không thông" và sau đó cả hai OK.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên trả lại trạng thái sau thí nghiệm.</strong> Ba thí nghiệm này để lại: tệp CNI nằm trong <code>/root/cni-backup</code>, Deployment <code>coredns</code> ở 0 bản, DaemonSet <code>kube-proxy</code> có <code>nodeSelector</code> lạ. Mỗi cái làm cụm hỏng <em>âm thầm</em> cho bài sau. Trước khi kết thúc, chạy lại <code>thang-mang.sh</code> (mục 3) trên một Service khoẻ: bốn phép thử phải qua.</p></div>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Đề cương CKA v1.37 dành 30% cho troubleshooting, trong đó có service và mạng; ghi chú: đề cương không liệt kê riêng từng tình huống dưới đây. Máy soạn không có cụm nên hai tác vụ này in lệnh cho bạn gõ.</p>
<p><strong>Tác vụ 1 (khoảng 6 phút).</strong> Trong namespace <code>thu</code> có Service <code>web</code> và Pod <code>dnsutils</code>. Lệnh <code>kubectl -n thu exec dnsutils -- nslookup web.thu</code> lỗi, và mọi tên khác cũng lỗi. Đừng sửa Corefile. Đưa DNS về hoạt động và chứng minh bằng một lệnh. (Cách dựng đề trên lab: tạo namespace và Service, rồi <code>scale</code> CoreDNS về 0.)</p>
<pre><code class="language-bash">kubectl -n thu exec dnsutils -- nslookup web.thu                          # đọc LOẠI lỗi: nhanh/chậm? chữ gì?
kubectl -n kube-system get deploy coredns                                 # READY 0/0?
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns   # rỗng?
kubectl -n kube-system scale deploy coredns --replicas=2                  # đúng số ban đầu (kiểm trước nếu có thể)
kubectl -n kube-system rollout status deploy/coredns
kubectl -n thu exec dnsutils -- nslookup web.thu                          # có Address</code></pre>
<p><strong>Tác vụ 2 (khoảng 10 phút).</strong> Một Pod mới tạo trên <code>w2</code> kẹt <code>ContainerCreating</code>; Pod trên <code>w1</code> chạy bình thường. Tìm nguyên nhân trên <code>w2</code> và đưa Pod về <code>Running</code> mà không tạo lại cụm.</p>
<pre><code class="language-bash">kubectl describe pod &lt;pod&gt; | sed -n '/^Events/,$p'                         # FailedCreatePodSandBox + câu mô tả
kubectl get node w2                                                       # Ready hay NotReady?
# trên w2:
ls -l /etc/cni/net.d /opt/cni/bin                                         # tệp đuôi lạ? plugin thiếu?
sudo journalctl -u containerd --since "10 min ago" --no-pager | grep -i cni | tail -n 20
# nếu tệp cấu hình đã bị dời/đổi tên: trả lại đúng tên và vị trí
kubectl get pod &lt;pod&gt; -o wide -w                                          # ContainerCreating → Running</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> tác vụ 1 xong khi <code>nslookup</code> in địa chỉ của <code>web</code>; tác vụ 2 xong khi Pod <code>Running</code> trên <code>w2</code>. <strong>Đạt khi:</strong> mỗi tác vụ xong trong thời gian gợi ý <em>và</em> bạn viết được một dòng "dấu hiệu → nấc → bằng chứng → thay đổi duy nhất" cho nó.</p></div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, không có cụm, không có CNI hay kube-proxy. Các container nằm trên một mạng Docker; Docker có DNS nhúng sẵn nên container gọi nhau bằng tên dịch vụ — họ hàng gần của CoreDNS, nhưng một máy một sổ nên không có chuyện "đường giữa các node" hay "luật cũ trên node khác". Dấu hiệu lỗi vẫn quen thuộc: tên sai thì báo không tìm thấy; cổng không ai nghe thì bị từ chối; còn nginx đứng trước, ở cấu hình thường gặp, phân giải tên máy chủ upstream một lần lúc nạp cấu hình — nên "tên đúng nhưng IP cũ" là một kiểu hỏng của riêng loại thiết lập đó. Bài Docker <a href="/courses/docker/learn?lessonSlug=dk-8-5-chan-doan-mang">8.5 — Chẩn đoán mạng container</a> dạy đúng kỹ năng này ở quy mô một máy; bài nginx <a href="/courses/nginx/learn?lessonSlug=nginx-3-1-proxy-pass">3.1 — proxy_pass</a> giải thích phần upstream.</p>
<p>Khi nào mới cần học cách gỡ lỗi mạng cụm này? Khi bạn tự vận hành một cụm có nhiều node, nhiều đội, và có thay đổi thường xuyên (nâng cấp, NetworkPolicy, add-on). Với một VPS và Compose, "vào container, thử gọi bằng tên rồi bằng IP" là đủ — và đó chính là thang năm nấc thu nhỏ còn hai nấc.</p>

<h3>12. Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông — nói định tính), mạng cụm là phần ai cũng đổ lỗi cho đầu tiên, nên đội trưởng thành có thói quen:</p>
<ul>
<li><strong>Runbook theo dấu hiệu, không theo công cụ</strong>: "tên NXDOMAIN", "bị từ chối ngay", "treo", "ContainerCreating". Mỗi trang có ba lệnh chỉ-đọc đầu tiên (như <code>thang-mang.sh</code>) và tiêu chí leo thang.</li>
<li><strong>Phép thử mạng tự động sau mỗi thay đổi lớn</strong> (nâng cấp cụm, bản vá hệ điều hành, đổi NetworkPolicy): một Job chạy Pod thử, gọi Pod khác node, gọi một Service mới tạo, và hỏi một tên trong cụm lẫn ngoài cụm. Chính là thứ mà readiness probe không làm giúp (mục 8).</li>
<li><strong>Cảnh báo</strong>: số Pod CoreDNS Ready, tỉ lệ phản hồi lỗi của CoreDNS (plugin <code>prometheus</code> của CoreDNS xuất chỉ số, trong đó có đếm phản hồi theo mã kết quả — kiểm tên chỉ số ở phiên bản của bạn), Pod CNI và kube-proxy của mỗi node, thời gian từ lần đồng bộ luật gần nhất của kube-proxy. Khoá <a href="/courses/observability-monitoring">observability-monitoring</a> dạy cách dựng cảnh báo.</li>
<li><strong>Cấu hình add-on mạng nằm trong Git</strong> (CoreDNS, kube-proxy, CNI), đổi qua pull request và change request; CNI gần như không đổi trên cụm đang chạy (bài 6.2).</li>
<li><strong>Duyệt NetworkPolicy có một câu hỏi cố định:</strong> "đã cho phép DNS ra chưa?" — vì chính sách chặn mặc định mà quên mục này là nguồn lỗi "treo mọi tên" quen thuộc.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng CNI, CoreDNS và kube-proxy vẫn là việc của đội (trên nhiều nhà cung cấp chúng là add-on bạn phải nâng cấp theo phiên bản cụm — kiểm trang của nhà cung cấp). Đọc log của chúng vẫn bằng <code>kubectl</code>; SSH vào node thường không có.</li>
</ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào?</strong> Ít khi bạn được giao sửa CNI hay CoreDNS. Việc thật là: ai đó nhắn "service A không gọi được service B", và bạn là người chạy thang năm nấc, dán output vào ticket kèm một câu "nấc nào hỏng, bằng chứng gì, chưa đổi gì". Làm gọn việc đó đã giúp đội tiết kiệm nhiều phút của người có quyền.</p>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Pod mới cứ ContainerCreating. Bạn làm gì đầu tiên?"</strong> Mẫu: <code>kubectl describe pod</code> đọc Events, tìm <code>FailedCreatePodSandBox</code> và câu mô tả; xem Pod nằm ở node nào; vào node kiểm <code>/etc/cni/net.d</code>, <code>/opt/cni/bin</code> và log containerd; xem Pod CNI của node đó có chạy không. Đào sâu: <em>"Vì sao xoá Pod không giúp?"</em> — vì lỗi ở node, Pod mới vẫn rơi vào đó (hoặc sang node khác thì tạm ổn mà gốc vẫn còn). Lỗi hay gặp: tìm <code>kubectl logs</code> của một Pod chưa có container.</p>
<p><strong>Cấp 1–2 năm — "Pod gọi được Service bằng IP nhưng không bằng tên. Bạn tìm thế nào?"</strong> Mẫu: đọc loại lỗi: NXDOMAIN thì tên/namespace sai; bị từ chối ngay thì kiểm endpoint của Service <code>kube-dns</code> (CoreDNS có Ready không); treo thì phép thử đôi — hỏi thẳng IP Pod CoreDNS và qua ClusterIP; SERVFAIL thì đọc log CoreDNS và Corefile. Đào sâu: <em>"Vì sao CoreDNS scale về 0 lại cho 'bị từ chối' thay vì treo?"</em> — Service không còn endpoint nên kube-proxy (iptables) viết luật từ chối. Lỗi hay gặp: khởi động lại CoreDNS ngay hoặc sửa Corefile mà chưa đọc loại lỗi.</p>
<p><strong>Cấp 2–3 năm — "Service cũ chạy, Service tạo hôm nay thì treo, IP pod đều thông. Nghĩ tới gì?"</strong> Mẫu: kube-proxy không đồng bộ trên node đó — kiểm DaemonSet/Pod, log, chỉ số lần đồng bộ cuối, luật trên node; thử bằng Service mới chứ không bằng Service cũ. Đào sâu: <em>"Vì sao dừng kube-proxy không làm Service cũ chết ngay?"</em> — luật đã nạp vẫn nằm trong nhân, chỉ không được cập nhật. Lỗi hay gặp: kết luận "NetworkPolicy" hoặc "CoreDNS" vì thấy cái cũ vẫn chạy.</p>
<p><strong>Cấp 3+ năm — "Sau nâng cấp cụm, Pod khác node không gọi nhau được dù mọi node Ready. Điều tra và phòng ngừa?"</strong> Mẫu: khoanh nấc 2; hỏi "cái gì vừa đổi" — ghi chú phát hành, nhãn/cấu hình mà CNI dựa vào, bản vá hệ điều hành đụng route (hai vụ trên k8s.af); đọc log Pod CNI và route trên hai node; phòng ngừa bằng thử trên môi trường tương đương, phép thử mạng tự động sau nâng cấp, và quay lui định sẵn. Đào sâu: <em>"Vì sao node Ready không bảo đảm mạng pod?"</em> — Ready chỉ nói kubelet và runtime ổn; không kiểm đường giữa node. Lỗi hay gặp: coi "Ready" là bằng chứng sức khoẻ mạng.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Cơ chế (khi chạy đúng): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-4-service-endpoint">6.4</a>; cây quyết định chung: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a>; node NotReady: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>; bài kề sau: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5 — Log và chỉ số của cụm</a>.</li>
<li>Nền tảng: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-1-phan-giai">Mạng cho lập trình viên 3.1 — Phân giải DNS</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Linux 9.1 — giao diện, cổng và DNS</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — tường lửa</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>.</li>
<li>Diễn tập sự cố trên đồng hồ: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 — Ngày diễn tập</a>. Điều phối sự cố, trực ca: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn — sẽ học kỹ ở đó).</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 10</h3>
<p>Sổ tay gỡ lỗi của mốc 10 (từ năm lần phá cụm) thêm <strong>ba trang</strong> từ bài này: "Pod kẹt ContainerCreating — CNI" (thí nghiệm A), "Tên không phân giải — CoreDNS" (thí nghiệm B) và "ClusterIP treo — kube-proxy" (thí nghiệm C). Mỗi trang gồm: dấu hiệu bạn thấy, nấc nghi ngờ, ba lệnh chỉ-đọc đầu tiên, <strong>dòng log hoặc output thật bạn đã chép</strong>, thay đổi duy nhất và cách trả lại. <strong>Đạt khi:</strong> một bạn khác chỉ có ba trang đó và bản <code>thang-mang.sh</code> mà tự khoanh đúng nấc hỏng của một cụm lab bị phá giống thí nghiệm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-10-4-mang-hong/01-bon-tin-hieu.mjs</code> và <code>02-thang-chan-doan.mjs</code> trên máy bạn. Trước khi chạy bước 2, đoán nấc nghi ngờ của S8 và S9.</li>
<li>Trong <code>kich-ban.yaml</code>, thêm kịch bản "ClusterIP ok, DNS qua IP pod CoreDNS ok, DNS mặc định refused" rồi chạy lại: chương trình đưa ra nấc nào, và đó có phải kết luận bạn cũng sẽ đưa ra?</li>
<li>Trong <code>node-cni.yaml</code>, thêm node <code>w7</code> có <code>05-flannel.conflist</code> <em>và</em> chương trình <code>flannel</code> có trong <code>bin_dir</code> nhưng conflist của Calico nằm sau — kết quả là gì, và vì sao đây vẫn là một cấu hình xấu dù Pod tạo được?</li>
<li>Trên cụm 3 máy ảo, làm thí nghiệm B (mục 9) và chép lại hai dòng: một <code>NXDOMAIN</code>, một lỗi khi CoreDNS về 0, kèm số giây từ <code>time</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn đoán đúng kết quả bước 1 và 3 trước khi chạy, và có hai dòng thật từ bước 4 để dán vào sổ tay.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CNI (Container Network Interface — giao diện mạng của container)</span><span class="v">Đặc tả và các chương trình runtime gọi để cấp IP và nối Pod vào mạng; cấu hình ở <code>/etc/cni/net.d</code>, chương trình ở <code>/opt/cni/bin</code>.</span></div>
<div class="kv"><span class="k">Sandbox (khung mạng của Pod)</span><span class="v">Môi trường runtime dựng cho Pod trước khi chạy container; CNI gắn mạng vào đây.</span></div>
<div class="kv"><span class="k">NetworkReady (mạng sẵn sàng)</span><span class="v">Điều kiện runtime báo cho kubelet; false khi không có cấu hình CNI hợp lệ ⇒ node NotReady.</span></div>
<div class="kv"><span class="k">NXDOMAIN (tên không tồn tại)</span><span class="v">Phản hồi DNS "không có tên này" — máy chủ DNS đang khoẻ và trả lời.</span></div>
<div class="kv"><span class="k">SERVFAIL (máy chủ DNS gặp lỗi)</span><span class="v">Phản hồi DNS cho biết máy chủ không tra được đáp án vì lỗi nội bộ hoặc thượng nguồn.</span></div>
<div class="kv"><span class="k">Connection refused (bị từ chối)</span><span class="v">Có đường tới nhưng không có ai nghe ở cổng (hoặc luật từ chối); trả lời gần như tức thì.</span></div>
<div class="kv"><span class="k">Timeout (hết thời gian chờ)</span><span class="v">Gói đi mất hoặc bên kia im lặng; bạn chờ hết hạn mới biết.</span></div>
<div class="kv"><span class="k">hostNetwork (dùng mạng của node)</span><span class="v">Pod dùng thẳng mạng node, không cần CNI cấp IP — cách Pod CNI và kube-proxy khởi động được trước khi mạng pod sẵn sàng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đọc LOẠI lỗi trước: NXDOMAIN (tên sai), SERVFAIL (DNS lỗi bên trong), bị từ chối ngay (endpoint rỗng), treo (gói đi mất) — mỗi loại chỉ về một thủ phạm khác nhau.</li>
<li>Thang năm nấc, đi từ dưới lên: sandbox → Pod cùng node → Pod khác node → ClusterIP → tên DNS; dừng ở nấc hỏng đầu tiên.</li>
<li>ContainerCreating do CNI là vấn đề của node: kiểm Events, <code>/etc/cni/net.d</code> (đuôi, thứ tự tên), <code>/opt/cni/bin</code>, IPAM và log containerd; node Ready vẫn có thể tạo Pod thất bại.</li>
<li>DNS treo thì hỏi hai lần (qua ClusterIP và thẳng IP Pod CoreDNS) để tách kube-proxy khỏi CoreDNS/NetworkPolicy.</li>
<li>kube-proxy dừng thì luật cũ vẫn chạy: thử bằng Service MỚI hoặc endpoint vừa đổi, đừng thử bằng thứ chạy từ hôm qua.</li>
<li>Log nằm ở bốn chỗ (Events, containerd/kubelet, Pod CNI, CoreDNS) — bật <code>log</code> của CoreDNS chỉ tạm thời, và sửa cấu hình qua Git.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">Trang chính thức: pod dnsutils, nslookup, đọc log CoreDNS và các lỗi DNS đã biết.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Debug Services</span><span class="lc-sub">Từng bước khi Service không tới được Pod: tên, endpoint, kube-proxy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Virtual IPs and Service Proxies</span><span class="lc-sub">kube-proxy làm gì với ClusterIP, các chế độ iptables/IPVS/nftables.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Cluster Networking</span><span class="lc-sub">Mô hình mạng Kubernetes: Pod nói chuyện thế nào, ai chịu trách nhiệm phần nào.</span></span>
</a>
<a class="link-card" href="https://coredns.io/plugins/log/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">CoreDNS — plugin log</span><span class="lc-sub">Trang của chính CoreDNS về plugin log (bật log từng truy vấn).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại (có vụ Reddit và Datadog 2023).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Cluster logs and metrics: component logs, events, kubectl top and where logs live on a node|||10.5 — Log và chỉ số của cụm: log thành phần, sự kiện, kubectl top và log nằm đâu trên node",
      slug: "cka-10-5-log-chi-so-cum",
      type: "LESSON",
      isFreePreview: true,
      description: "Bốn nguồn bằng chứng của cụm và tuổi thọ của chúng: sự kiện chỉ giữ khoảng một giờ, log container là tệp trong /var/log/pods có xoay vòng, log thành phần trong journald, kubectl top cần metrics-server và khác với requests — kèm mô phỏng, demo chạy thật và bước thực hành trên 3 máy ảo.",
      // tiêu đề Gemini đề xuất (chưa dùng): 10.5 — Cluster logs and metrics: events, kubectl top and where logs live on a node|||10.5 — Log và chỉ số của cụm: sự kiện, kubectl top và log nằm đâu trên node
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Cluster logs and metrics</span>
<h2>Cluster logs and metrics: events remember about an hour, container logs live in files on the node, and <code>kubectl top</code> only works with metrics-server — know which evidence is still alive when your shift starts</h2>
<p class="lead">When a cluster misbehaves, the first thing you need is evidence: what happened, where, and when. This lesson teaches the four sources of evidence in a cluster (events, container logs, component logs, metrics), where each one lives and <em>how long it survives</em>. By the end you can capture evidence in the right order before it disappears, read logs directly on the node when <code>kubectl</code> is unusable, and understand why a low <code>kubectl top</code> does not mean more Pods will fit.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-5-log-chi-so-cum/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-5-log-chi-so-cum/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A to Z 13.2</a>: reading logs at the user level — <code>kubectl logs -p/-c/-l</code>, <code>get events</code>, <code>describe</code>, and the fact that a "never ran" failure only shows up in events. In this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (the decision tree, "events remember only briefly"), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (<code>journalctl -u kubelet</code>, disk pressure) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (<code>crictl logs</code> when the apiserver is dead). On the Docker side: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">Observability 2.1</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">2.2</a> (Docker writes logs, rotation — otherwise the disk fills).</p></div>
<p>Earlier lessons promised "we will do this properly in 10.5", and here are the three new things. <strong>One: lifetime.</strong> Each source of evidence lives for a different time; you must know which one disappears first so you capture it first. <strong>Two: the map on the node.</strong> Which file does <code>kubectl logs</code> really read, why does it only see the newest part, and how do you read that file when <code>kubectl</code> is broken. <strong>Three: actual usage is not the same as reserved capacity.</strong> <code>kubectl top</code> (needs metrics-server) shows usage; the scheduler only looks at <code>requests</code>.</p>
<p>A running analogy — the <strong>building</strong> you are on duty for. <em>The front desk logbook</em> is events: a quick note like "10:05 room 4 reported broken", but roughly every hour the desk tears out the old pages. <em>The camera in each room</em> is the container log: it records continuously but overwrites in a loop, and when a room is demolished its camera goes with it. <em>The management's journal</em> is the component log (kubelet, containerd, the control plane Pods). <em>The electricity and water meters</em> are metrics: they tell you what is being used <em>right now</em>, not yesterday. If you arrive late, the first thing to vanish is the logbook page — so you capture it first.</p>

<h3>2. Four sources of evidence: who writes, where it lives, how long it lasts</h3>
<table>
<thead><tr><th>Source</th><th>Who writes it</th><th>Where it lives</th><th>How long it lasts</th><th>How to read it</th></tr></thead>
<tbody>
<tr><td>Events (a record of "what just happened" to an object)</td><td>scheduler, kubelet, the controllers, sent through the apiserver</td><td>in etcd, via the apiserver</td><td>by default the kube-apiserver flag <code>--event-ttl</code> = 1h0m0s</td><td><code>kubectl get events</code>, <code>kubectl events</code>, <code>describe</code></td></tr>
<tr><td>Container logs</td><td>the app writes to stdout/stderr; the runtime writes files; the kubelet manages rotation</td><td>files under <code>/var/log/pods</code> on the node</td><td>until rotation pushes them out, or the Pod is deleted/evicted</td><td><code>kubectl logs</code>, <code>crictl logs</code>, <code>tail</code> on the node</td></tr>
<tr><td>Component logs</td><td>kubelet, containerd (outside containers); apiserver, scheduler, controller-manager, etcd (static Pods)</td><td>journald or <code>/var/log</code> (the first two); <code>/var/log/pods</code> (the static Pods)</td><td>per journald configuration; per kubelet rotation</td><td><code>journalctl -u …</code>, <code>crictl logs</code>, files</td></tr>
<tr><td>Metrics (numbers measured over time)</td><td>kubelet (resource figures); every component has a <code>/metrics</code> endpoint</td><td>metrics-server keeps them in memory; Prometheus (if present) stores time series</td><td>metrics-server: only "now"; Prometheus: the retention you configure</td><td><code>kubectl top</code>, Prometheus/Grafana</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Capture events NOW (they vanish fastest)</div><div class="lz-nsub"><code>kubectl get events -A --sort-by=.lastTimestamp</code> into a file. An hour from now that page is torn out.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Container logs of the failing Pod</div><div class="lz-nsub"><code>kubectl logs</code> and <code>-p</code> (the previous run). If the Pod is deleted or evicted, its logs go with it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Component logs on the node</div><div class="lz-nsub"><code>journalctl -u kubelet</code>, <code>journalctl -u containerd</code>; control plane Pods via <code>crictl logs</code> or files.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Current metrics</div><div class="lz-nsub"><code>kubectl top</code> — a snapshot of "now". To see the past you must have had Prometheus running beforehand.</div></div></div>
</div>
<p>The order above runs <strong>from easiest-to-lose to hardest-to-lose</strong>, and it is also the order to capture when you arrive late. It does not replace the decision tree of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (symptom to component); it only says <em>which evidence to rescue before you start reasoning</em>.</p>

<h3>3. Events remember briefly — and the price of remembering longer</h3>
<p>An event is an ordinary API object (like a Pod or a Service) written by components: the scheduler writes <code>Scheduled</code> or <code>FailedScheduling</code>, the kubelet writes <code>Pulled</code>, <code>BackOff</code>, <code>Unhealthy</code>, the node controller writes node-related events. When something repeats, events are <strong>merged</strong> into one object with a counter (<code>x140</code>), not 140 lines. Each event object has a lifetime: the kube-apiserver flag <code>--event-ttl</code>, default <code>1h0m0s</code> (per the kube-apiserver reference page, read 11 Dec 2026). When it expires the apiserver deletes it from etcd, and there is no way to read it again.</p>
<p>The simulation below reads <code>su-kien.yaml</code> (7 hand-written event objects) on <strong>one timeline</strong>: the Pod <code>labflow-api-0</code> crash-loops from 02:00 to 08:25; at 03:10 a rollout leaves <code>labflow-web-1</code> with a broken image, and it heals itself at 03:40. You start your shift at 04:30, then look again at 08:30. The simulation counts only events <em>that had already happened by the time you type the command</em>: at 04:30 nothing from 08:25 exists yet, and for a problem still in progress the counter is only an estimate (marked <code>x≈</code>). The lifetime rule it uses — "each object lives <code>event-ttl</code> from its most recent write" — is <strong>the lesson's simplifying assumption, not a specification</strong> (see the verification note right below the table); it <strong>ignores</strong> etcd leases, event rate limiting, and a separate etcd for events. This is a simulation, not real <code>kubectl</code>.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/ (--event-ttl, mặc định 1h0m0s)
Tình huống: LabFlow sáng sớm — 7 đối tượng sự kiện trong tệp su-kien.yaml

event-ttl=1h, bạn chạy "kubectl get events" lúc 04:30: thấy 3/7
  Warning pod/labflow-api-0  BackOff    x≈53 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-api-0  Unhealthy  x≈37 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-web-1  BackOff    x14 (ghi cuối 03:40, hết hạn 04:40)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 03:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 04:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 04:12)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 04:15)

event-ttl=1h, bạn chạy "kubectl get events" lúc 08:30: thấy 2/7
  Warning pod/labflow-api-0  BackOff    x140 (ghi cuối 08:25, hết hạn 09:25)
  Warning pod/labflow-api-0  Unhealthy  x96 (ghi cuối 08:25, hết hạn 09:25)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 03:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 04:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 04:12)
  --- ĐÃ MẤT: pod/labflow-web-1 BackOff (hết hạn lúc 04:40)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 04:15)

event-ttl=2h, bạn chạy "kubectl get events" lúc 04:30: thấy 6/7
  Warning pod/labflow-api-0  BackOff    x≈53 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-api-0  Unhealthy  x≈37 (đang tiếp diễn, ghi cuối ≈04:30)
  Normal  pod/labflow-web-1  Scheduled  x1 (ghi cuối 03:10, hết hạn 05:10)
  Warning pod/labflow-web-1  Failed     x3 (ghi cuối 03:12, hết hạn 05:12)
  Warning pod/labflow-web-1  BackOff    x14 (ghi cuối 03:40, hết hạn 05:40)
  Warning node/w1            EvictionThresholdMet x1 (ghi cuối 03:15, hết hạn 05:15)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 04:00)

event-ttl=2h, bạn chạy "kubectl get events" lúc 08:30: thấy 2/7
  Warning pod/labflow-api-0  BackOff    x140 (ghi cuối 08:25, hết hạn 10:25)
  Warning pod/labflow-api-0  Unhealthy  x96 (ghi cuối 08:25, hết hạn 10:25)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 04:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 05:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 05:12)
  --- ĐÃ MẤT: pod/labflow-web-1 BackOff (hết hạn lúc 05:40)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 05:15)

Ghi nhớ: theo mô hình đơn giản này, sự cố còn tiếp diễn thì các sự kiện lặp được ghi lại nên còn thấy; sự cố đã tự hết thì dấu vết hết sau event-ttl. Cụm thật: kiểm lastTimestamp và count của một Pod đang CrashLoop để xem sự kiện có "sống tiếp" thật không.</div>
<p>Three lessons from the output. <strong>(1)</strong> A problem that resolved itself leaves no trace: <code>labflow-web-1</code> broke at 03:10, and by 08:30 none of its events is left (with an <code>event-ttl</code> of either 1 or 2 hours) — the person reading the ticket the next morning thinks "nothing happened". <strong>(2)</strong> For a problem still in progress the <em>repeating</em> events (<code>BackOff</code>, <code>Unhealthy</code>) are still visible because they keep being written, but the <em>opening</em> event disappears first: for <code>labflow-api-0</code>, the <code>Scheduled</code> line from 02:00 expires at 03:00 (1-hour TTL) or 04:00 (2-hour TTL) — so at 04:30 you still see <code>BackOff x≈53</code> but can no longer see which node the Pod was placed on, or when. <strong>(3)</strong> Raising <code>event-ttl</code> to 2 hours (like the <code>extraArgs</code> file in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) lets 04:30 see 6/7 instead of 3/7, but 08:30 still shows only 2/7. Remembering longer means etcd must hold more continuously written objects (see size and quota in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>); large clusters even move events to a separate etcd (the kube-apiserver flag <code>--etcd-servers-overrides</code> has an <code>/events#…</code> example on its reference page). The right path is <strong>capture, then ship outside</strong>, not stretching the lifetime.</p>
<p><strong>About "repeating events live on":</strong> in practice people commonly observe that a Pod in <code>CrashLoopBackOff</code> has a <code>BackOff</code> event whose <code>count</code> keeps growing and whose <code>lastTimestamp</code> keeps moving forward, so it does not vanish while the problem is ongoing. But this lesson does not claim the <em>mechanism</em>: an event's TTL is in fact an etcd lease, and whether the lease is renewed each time the event is merged with one more occurrence is something the lesson has not verified (the apiserver code was not read). Do not copy "counted from the last write" as a general fact — check it on your lab cluster:</p>
<pre><code class="language-bash"># on a lab cluster, while a Pod is crash-looping: does count grow and lastTimestamp move forward?
kubectl get events -n labflow -o custom-columns=REASON:.reason,OBJECT:.involvedObject.name,COUNT:.count,FIRST:.firstTimestamp,LAST:.lastTimestamp
sleep 120
kubectl get events -n labflow -o custom-columns=REASON:.reason,OBJECT:.involvedObject.name,COUNT:.count,FIRST:.firstTimestamp,LAST:.lastTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> both tables list the <code>BackOff</code> rows; in the second, <code>COUNT</code> is larger and <code>LAST</code> is newer than in the first (if the Pod is still failing). Done when: you can write down how much <code>COUNT</code> grew in 2 minutes — evidence from your own cluster, better than the lesson's simple model.</p></div>
<pre><code class="language-bash"># capture evidence at the start of a shift: whole cluster, by time, into a file with the time in its name
kubectl get events -A --sort-by=.lastTimestamp &gt; su-kien-$(date +%Y%m%d-%H%M).txt
# only warnings, with the "events" command (built into kubectl 1.34)
kubectl events -A --types=Warning
# one specific object
kubectl events --for pod/&lt;pod-name&gt; -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command creates a text file with a header row (columns <code>NAMESPACE</code>, <code>LAST SEEN</code>, <code>TYPE</code>, <code>REASON</code>, <code>OBJECT</code>, <code>MESSAGE</code>) and rows ordered by time; the second shows only <code>Warning</code> rows. Done when: the file exists and, opened, shows at least events of system Pods (on a young cluster) or of a failing Pod you created yourself; if there are <em>no</em> rows, think about events having already expired.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>kubectl get events</code> without <code>-A</code> (or <code>-n</code>).</strong> By default the command reads only the namespace of the current context (usually <code>default</code>), so you see "No resources found" while the events sit in <code>labflow</code> or <code>kube-system</code>. How to avoid it: at the start of a shift always run the <code>-A</code> version first, then narrow with <code>-n</code>. And do not conclude "there were no events" before you have considered the one-hour lifetime.</p></div>

<h3>4. Where container logs live on the node</h3>
<p>Recall: the app writes to stdout/stderr; the <em>runtime</em> (containerd) receives that stream and writes it to a file; the <em>kubelet</em> tells the runtime where to write and handles rotation. According to the Logging Architecture page, the kubelet by default tells the runtime to write into subdirectories of <code>/var/log/pods</code>. When you type <code>kubectl logs</code>, this is the path:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubectl → apiserver</span><span class="lz-d">The <code>pods/log</code> request goes through authentication and authorization like any other request (RBAC has its own <code>pods/log</code> subresource).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">apiserver → kubelet</span><span class="lz-d">The apiserver calls the kubelet API on the node that holds the Pod (port 10250).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kubelet reads the file</span><span class="lz-d">The kubelet opens the container's log file and returns its content — per the docs, <strong>only the latest log file</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Back to the terminal</span><span class="lz-d">The data flows back along the same path. If any link breaks (apiserver dead, kubelet unreachable), <code>kubectl logs</code> fails even though the file is still sitting there.</span></div>
</div>
<p>An important consequence: <strong>when <code>kubectl</code> is broken, the log file is still on the node</strong>, and you read it directly with <code>tail</code>. That is why lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> mentions this directory. The directory layout (from the docs and lesson 10.3; verify with <code>ls</code> on your own node):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/var/log/pods/</span><span class="lz-v">root: every container log of every Pod on this node</span></div>
<div class="lz-layer"><span class="lz-k">&lt;namespace&gt;_&lt;pod-name&gt;_&lt;uid&gt;/</span><span class="lz-v">one directory per Pod; the UID changes when the Pod is recreated</span></div>
<div class="lz-layer"><span class="lz-k">&lt;container-name&gt;/</span><span class="lz-v">one directory per container in the Pod</span></div>
<div class="lz-layer"><span class="lz-k">0.log, 1.log, …</span><span class="lz-v">one file per run (the restart count); rotated files are renamed with a time suffix (exact names: check with <code>ls</code> on the node)</span></div>
</div>
<p>In addition, a typical cluster also has <code>/var/log/containers</code>, holding <em>symbolic links</em> (symlinks) named like <code>&lt;pod&gt;_&lt;namespace&gt;_&lt;container&gt;-&lt;id&gt;.log</code> that point back to the files in <code>/var/log/pods</code>; log collectors often read this directory. The Kubernetes docs only commit to <code>/var/log/pods</code>, so do not build tools that depend hard on the other directory without checking your node.</p>
<p>The program below builds a <strong>fake node</strong> under <code>tmp/</code> — real files and symlinks on the authoring machine's filesystem, but with hand-written UIDs, container IDs and log content — then reads it back. It shows three things: the directory structure, the format of one log line, and why <code>-p</code> reads a different file.</p>
<div class="out">CHẠY THẬT trên hệ tệp, NỘI DUNG GIẢ — dựng node giả tại tmp/node-gia-10-5 (không phải node Kubernetes thật)

--- 1. Cây /var/log/pods trên node giả (tệp thật)
/var/log/pods/kube-system_kube-apiserver-cp1_u-0001/kube-apiserver/0.log  (103 byte)
/var/log/pods/labflow_labflow-api-0_u-0002/api/0.log  (151 byte)
/var/log/pods/labflow_labflow-api-0_u-0002/api/1.log  (212 byte)

--- 2. /var/log/containers: symlink trỏ về /var/log/pods (trình thu log hay đọc ở đây)
kube-apiserver-cp1_kube-system_kube-apiserver-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.log
    -&gt; /var/log/pods/kube-system_kube-apiserver-cp1_u-0001/kube-apiserver/0.log
labflow-api-0_labflow_api-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.log
    -&gt; /var/log/pods/labflow_labflow-api-0_u-0002/api/1.log
…
--- 4. "kubectl logs" và "kubectl logs -p" là hai tệp khác nhau (lần chạy hiện tại = số lớn nhất, lần trước = số nhỏ hơn)
restart count hiện có: 1 -&gt; logs đọc 1.log, logs -p đọc 0.log
…</div>
<p>Each line in the file follows the <strong>CRI logging format</strong> (the standard every runtime must write so the kubelet can read it): <code>&lt;time&gt; &lt;stdout|stderr&gt; &lt;F|P&gt; &lt;content&gt;</code>. <code>F</code> means a full line, <code>P</code> a fragment of an over-long line that was cut (join the <code>P</code> pieces with the final <code>F</code>). The program joins that example:</p>
<div class="out">…
--- 3. Đọc một tệp theo định dạng CRI: tách thời gian / luồng / cờ F-P, ghép dòng bị cắt (P rồi F)
# /var/log/pods/labflow_labflow-api-0_u-0002/api/0.log
  03:20:01.000 stdout {"level":"info","msg":"listening"}
  03:20:02.500 stderr Error: connect ECONNREFUSED db:5432
# /var/log/pods/labflow_labflow-api-0_u-0002/api/1.log
  03:21:11.000 stdout {"level":"info","msg":"listening"}
  03:21:12.000 stdout {"level":"warn","msg":"dong dai bi cat thanh hai manh"}
…</div>
<p>Two facts about lifetime, both from the Logging Architecture page. When a container restarts, the kubelet by default keeps <strong>one</strong> terminated container with its logs — so <code>kubectl logs -p</code> shows only the run just before, not ten runs ago. And if a Pod is evicted from the node, all its containers and their logs go with it; a deleted Pod is the same. That is why <em>a deleted Pod has no log left to read</em> — to have history you must ship logs out of the cluster (section 7 and the "How it is done at a company" part).</p>
<p><strong>Log rotation.</strong> A log file cannot grow forever. The kubelet rotates them using two <code>KubeletConfiguration</code> fields: <code>containerLogMaxSize</code> (default <code>10Mi</code>) and <code>containerLogMaxFiles</code> (default <code>5</code>), a stable feature since Kubernetes 1.21; there are also <code>containerLogMaxWorkers</code> and <code>containerLogMonitorInterval</code> to tune the rotation speed on clusters with very heavy logging (check the kubelet configuration reference). The simulation below shrinks the parameters (1024 bytes, 3 files) so you can see the effect, and <strong>ignores</strong> the kubelet's check interval (on a real node a file can exceed the size for a while), compression of old files, and parallel rotation:</p>
<div class="out">…
--- 5. Xoay vòng (MÔ PHỎNG, thu nhỏ để nhìn thấy): containerLogMaxSize=1024 byte, containerLogMaxFiles=3
  0.log                    957 byte,  11 dòng
  0.log.20261211-040008   1032 byte,  12 dòng
  0.log.20261211-040009   1042 byte,  12 dòng
ứng dụng đã ghi 120 dòng; còn trên đĩa 35 dòng; "kubectl logs" chỉ thấy tệp hiện tại: 11 dòng; đã mất vĩnh viễn: 85 dòng

--- 6. Ước lượng đĩa tối đa cho log container (phép tính, KHÔNG phải đo): cỡ tệp × số tệp × số container
  mặc định 10Mi × 5 tệp = 50Mi mỗi container;  10 container trên một node =&gt; tối đa 500Mi (~0.49Gi)
  mặc định 10Mi × 5 tệp = 50Mi mỗi container;  30 container trên một node =&gt; tối đa 1500Mi (~1.46Gi)
  mặc định 10Mi × 5 tệp = 50Mi mỗi container; 110 container trên một node =&gt; tối đa 5500Mi (~5.37Gi)
  (giả định: mọi container ghi đầy cả 5 tệp; 110 = số pod tối đa mặc định mỗi node (kubelet maxPods), mỗi pod một container — tự thay số của bạn vào)</div>
<p><strong>About rotated file names:</strong> a suffix like <code>0.log.20261211-040008</code> in the output above was <em>invented by the simulation</em>; it is not a format you are promised. See the real names with <code>ls -l</code> on your node; old files may also have been compressed and end in <code>.gz</code> (this lesson has not verified whether the kubelet compresses them — do not assume, and use <code>zcat</code>/<code>zgrep</code> if you see <code>.gz</code>).</p>
<p>The key point of that output: the app wrote 120 lines, <code>kubectl logs</code> sees only <strong>11 lines</strong> (the current file), the disk still holds 35, and 85 are gone for good. The docs say the same thing with real numbers: a Pod writes 40 MiB, the kubelet rotates at 10 MiB, <code>kubectl logs</code> returns at most 10 MiB. Older rotated files stay on the node until pushed out — you read them directly with <code>ls</code>/<code>cat</code> on the node. The last calculation is an <strong>estimate</strong>: the upper bound of container logs = file size × number of files × number of containers; with the defaults that is 50Mi per container. Put your own node's container count into the formula. When a node's disk fills, the kubelet evicts Pods (<code>DiskPressure</code>, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>), so logs are one of several things sharing the disk.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing <code>kubectl logs</code> is the full history.</strong> It reads only the latest log file of the current run (or the previous run with <code>-p</code>). An incident from a few hours ago on a noisy Pod may have been rotated out of that file yet still sit in a rotated file on the node. How to avoid it: when in doubt, <code>ls -l</code> the directory <code>/var/log/pods/…/&lt;container&gt;/</code> on the node to see whether older files exist — and treat shipping logs to an external store as mandatory, not optional.</p></div>
<p><strong>Who ships logs out?</strong> Kubernetes has no log store of its own (the Logging Architecture page says so clearly: you need a separate backend to store, analyze and query logs). The most common pattern is a <em>log-collecting agent on every node</em> — run as a DaemonSet (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>) — which mounts the node's log directory, reads the files and pushes them to a central store. How such an agent (a background collector process) works was taught in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">Observability 2.3</a>; as a cluster admin you need to know two things: which directory the agent reads, and that it must keep up with the rotation speed (faster than files get pushed out).</p>

<h3>5. Component logs of the cluster</h3>
<p>According to the System Logs/Logging Architecture pages, there are two kinds of components: those that <strong>do not run in a container</strong> (the kubelet and the container runtime) and those that <strong>run in a container</strong> (scheduler, controller-manager, apiserver — usually static Pods, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>; etcd is also usually a static Pod; kube-proxy is usually a DaemonSet; CoreDNS is a Deployment). On Linux with systemd, the kubelet and runtime write to <strong>journald</strong> (the systemd journal; read with <code>journalctl -u kubelet</code> — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>); without systemd they write <code>.log</code> files in <code>/var/log</code>. Components running in containers use the path of section 4 — their logs are in <code>/var/log/pods/kube-system_…</code>, readable with <code>kubectl logs -n kube-system</code> when the apiserver is alive, and with <code>crictl logs</code> or the files when it is not.</p>
<table>
<thead><tr><th>Component</th><th>Kind</th><th>Where to read its log</th></tr></thead>
<tbody>
<tr><td>kubelet, containerd</td><td>outside containers</td><td><code>journalctl -u kubelet</code>, <code>journalctl -u containerd</code> (or <code>/var/log</code> without systemd)</td></tr>
<tr><td>kube-apiserver, kube-scheduler, kube-controller-manager, etcd</td><td>static Pods</td><td><code>kubectl logs -n kube-system &lt;name&gt;-&lt;node-name&gt;</code>; or <code>crictl logs</code>; or files in <code>/var/log/pods/kube-system_…</code></td></tr>
<tr><td>kube-proxy, CoreDNS, CNI Pods</td><td>DaemonSet / Deployment</td><td><code>kubectl logs -n kube-system -l k8s-app=…</code> (label depends on the install) or files on the node</td></tr>
<tr><td>The apiserver audit log</td><td>a file written by the apiserver</td><td>the path set with <code>--audit-log-path</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) — it answers "who did what", which events do not</td></tr>
</tbody>
</table>
<p>These components write with the <strong>klog</strong> library in a familiar text format. One line: <code>E1211 03:10:22.481516       1 mau.go:123] "message" key="value"</code> — the first letter is the level (<code>I</code> info, <code>W</code> warning, <code>E</code> error, <code>F</code> fatal, the process exits), then month-day, time, thread id, <code>file:line</code> in the source code, the <code>]</code> sign and the message. The System Logs page gives an example of this form and also describes a JSON format (fields such as <code>ts</code>, <code>v</code>, <code>err</code>, <code>msg</code>). The next program reads two hand-written sample files (the line content is NOT from a real component):</p>
<div class="out">--- 1. Giải phẫu dòng klog: &lt;mức&gt;&lt;tháng&gt;&lt;ngày&gt; &lt;giờ&gt; &lt;id luồng&gt; &lt;tệp:dòng&gt;] &lt;thông điệp&gt;
Info    ngày 11/12 03:00:01 luồng=1 nguồn=mau.go:10 | "Khoi dong thanh phan mau" version="v0.0.0-mau"
Info    ngày 11/12 03:00:02 luồng=1 nguồn=mau.go:21 | "Da nap cau hinh" tep="/etc/mau/cfg.yaml"
Warning ngày 11/12 03:10:05 luồng=1 nguồn=mau.go:57 | "Phan hoi cham" thoiGian="2.4s" duongDan="/mau/a"
Error   ngày 11/12 03:10:22 luồng=1 nguồn=mau.go:123 | "Khong xep duoc pod" err="0/3 node dap ung" pod="labflow/labflow-api-0"
Error   ngày 11/12 03:10:52 luồng=1 nguồn=mau.go:123 | "Khong xep duoc pod" err="0/3 node dap ung" pod="labflow/labflow-api-0"
Info    ngày 11/12 03:11:00 luồng=1 nguồn=mau.go:77 | "Pod duoc xep" pod="labflow/labflow-web-1" node="w1"
Fatal   ngày 11/12 03:15:00 luồng=1 nguồn=mau.go:900 | "Mat ket noi kho du lieu, thoat"
…
--- 3. Chỉ lấy E và F, và gom các dòng lỗi giống nhau
x2  "Khong xep duoc pod" err="N/N node dap ung" pod="labflow/labflow-api-N"
x1  "Mat ket noi kho du lieu, thoat"
…
--- 4. Cùng loại thông tin ở định dạng JSON (mỗi dòng một đối tượng; trường: ts, caller, msg, v, ... )
ts=2026-12-11T03:10:22.481Z v=0 msg=Khong xep duoc pod pod=labflow/labflow-api-0 err=0/3 node dap ung
ts=2026-12-11T03:10:22.490Z v=2 msg=Pod duoc xep pod=labflow/labflow-web-1
…</div>
<p>The docs warn about two things worth remembering: <strong>the content and format of log lines are not under the API stability guarantee</strong> — they may change between releases; and not every line matches the pattern (during startup, multi-line messages, older lines not yet converted to the structured style). The practical consequence: logs are good for <em>investigating</em>, but do not build an <em>alert</em> on a regular expression that matches wording; alert on metrics (section 7). The <code>-v</code> flag controls verbosity: <code>0</code> logs only critical events, a larger number adds less important lines. For a static Pod you add the flag to <code>command</code> in the manifest (the kubelet recreates the Pod, as in 10.3); for the kubelet there is a <code>logging.verbosity</code> field in its configuration. Remember to put the old level back: verbose logs balloon quickly and may contain request content.</p>
<p>A tip for <code>kubectl</code> itself: add <code>-v=6</code> and kubectl prints each HTTP call to the apiserver (<code>-v=8</code> also prints request content) — useful to see <em>which URL kubectl is asking</em> when it "hangs".</p>
<p><strong>Reading node logs through the apiserver (no SSH).</strong> When <code>kubectl</code> still works but you cannot get onto the node, the apiserver can forward the request to the kubelet through the <code>nodes/proxy</code> subresource: <code>kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/logs/</code> lists the node's <code>/var/log</code> directory, and appending a file name (for example <code>/proxy/logs/pods/…</code>) reads one file. You need permission on <code>nodes/proxy</code> (admin has it; narrow accounts usually do not). Note: on a node with systemd, the kubelet log is in journald, not a file under <code>/var/log</code>, so this path does <em>not</em> replace <code>journalctl -u kubelet</code>; newer kubelets also have a "log query" feature (off by default, must be enabled — see the Log query section of the System Logs page) to query journald through the same path. CKA tasks often ask you to "save the log to a file", so remember three forms: <code>kubectl logs … &gt; file</code>, <code>crictl logs … &gt; file</code>, and the <code>--raw</code> path above.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading <code>journalctl -u kubelet</code> for a control plane error.</strong> The kubelet only logs its own business (including the times it recreates static Pods). Errors inside the apiserver or etcd are in the logs of their <em>containers</em>, not in the kubelet's journald. How to avoid it: remember the two groups in the table — "outside containers → journald", "inside containers → files/crictl".</p></div>

<h3>6. <code>kubectl top</code> and metrics-server: actual usage, not reserved capacity</h3>
<p>A freshly built kubeadm cluster has <strong>no</strong> working <code>kubectl top</code>: the command needs an add-on called <strong>metrics-server</strong> (a metrics server: it gathers instantaneous CPU/memory figures). The path of the data:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubelet</span><span class="lz-d">Every node has resource figures for each container (the kubelet gets them from the runtime/cAdvisor) and exposes them at one of its endpoints.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">metrics-server</span><span class="lz-d">A Deployment in <code>kube-system</code>, by default scraping every kubelet about every 15 seconds and keeping the result in memory — no history.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Aggregation layer</span><span class="lz-d">The APIService <code>v1beta1.metrics.k8s.io</code> tells the apiserver to forward <code>metrics.k8s.io</code> requests to metrics-server.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The user</span><span class="lz-d"><code>kubectl top node/pod</code> and the HPA read that API (the HPA was covered in the kubernetes course).</span></div>
</div>
<p>According to the metrics-server README (read 11 Dec 2026), it needs: the apiserver with the aggregation layer enabled (kubeadm enables it by default; the front-proxy certificate in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> serves this); nodes with Webhook authentication/authorization; <strong>the kubelet serving certificate signed by the cluster CA</strong> — or certificate verification turned off with the flag <code>--kubelet-insecure-tls</code>; a runtime that exposes container metrics; and a network that works both ways (apiserver to the metrics-server Pod, metrics-server to port 10250 of every kubelet). Install it from a manifest or a Helm chart (how to pin add-on versions: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>). The README also states it is <em>not</em> an accurate source for resource usage and does not replace a full monitoring solution.</p>
<p>Why does the kubelet certificate requirement so often break lab installs? Kubeadm sets up the kubelet with a self-generated serving certificate, not signed by the cluster CA — so metrics-server refuses to connect and <code>kubectl top</code> fails even though the metrics-server Pod is <code>Running</code>. The fix for a <strong>lab</strong> is adding <code>--kubelet-insecure-tls</code> to <code>args</code>; in a real environment you configure the kubelet to have a certificate signed by the cluster CA (related to requesting certificates via CSR in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>). The file <code>va-metrics-server.json</code> is that fix as a JSON Patch (read back with <code>JSON.parse</code>, not applied to any cluster — the last lines of the output below).</p>
<pre><code class="language-bash"># install metrics-server from the official manifest (project README; outbound network, on your lab cluster)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl -n kube-system rollout status deploy/metrics-server
# the APIService must report Available=True before kubectl top works
kubectl get apiservice v1beta1.metrics.k8s.io
# LAB ONLY (kubelet uses a self-signed certificate): add the flag that skips kubelet certificate verification
kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl -n kube-system rollout status deploy/metrics-server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after installing, the <code>metrics-server</code> Deployment in <code>kube-system</code> has a <code>Running</code> Pod; <code>kubectl get apiservice v1beta1.metrics.k8s.io</code> shows <code>True</code> in the <code>AVAILABLE</code> column (you may need to wait a few 15-second scrapes). If <code>AVAILABLE</code> is <code>False</code> or <code>kubectl top</code> says something like "Metrics API not available" (the wording may differ by version), read <code>kubectl -n kube-system logs deploy/metrics-server --tail 20</code> — an x509 error about the kubelet certificate means apply the lab fix. Done when: <code>kubectl top node</code> prints a table with CPU and memory columns for all three nodes.</p></div>
<p>Now the part that causes the most misunderstanding. <code>kubectl top</code> shows <strong>usage</strong> (CPU in <em>millicores</em> — <code>250m</code> is a quarter of a core; memory close to the "working set", the part actually in use). The scheduler (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>) looks only at <strong><code>requests</code></strong> — what the Pod asked to reserve — against the node's <em>allocatable</em> (the part of the node's resources it allows Pods to reserve). The two numbers can be far apart. The simulation reads <code>so-lieu-top.yaml</code> (hand-written numbers), converts units the way the <code>metrics.k8s.io</code> API returns them (nanocores to millicores, Ki to Mi), then lets a new Pod ask for 400m. It keeps the rule of filtering by requests and the control-plane taint, and <strong>ignores</strong> every other filter:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kubectl top = mức dùng thực tế (metrics.k8s.io); bộ lập lịch = requests. Dữ liệu soạn tay.

--- 1. Dạng "kubectl top pod -A": đổi nanocore -&gt; millicore, Ki -&gt; Mi
NAMESPACE    NAME                  CPU(cores)  MEMORY(bytes)
labflow      labflow-web-0         130m        225Mi
labflow      labflow-api-0         60m         176Mi
kube-system  kube-apiserver-cp1    52m         402Mi
labflow      labflow-api-1         45m         171Mi
kube-system  etcd-cp1              18m         94Mi
…
--- 2. Cùng node, hai con số khác nhau: DÙNG THỰC TẾ (top) và ĐÃ ĐẶT CHỖ (requests, thứ mà describe node gọi là Allocated resources)
NODE  CPU-dung  CPU-requests  CPU-allocatable  | requests/allocatable | dung/allocatable
cp1        70m          350m            2000m  |                  18% | 4%
w1        105m         1800m            2000m  |                  90% | 5%
w2        130m          200m            2000m  |                  10% | 7%

--- 3. Pod mới xin 400m CPU: bộ lập lịch chỉ nhìn requests
cp1   còn trống theo requests: 1650m -&gt; bị loại: taint control-plane (Pod không có toleration)
w1    còn trống theo requests:  200m -&gt; Insufficient cpu (bị loại)
w2    còn trống theo requests: 1800m -&gt; ĐỦ chỗ
=&gt; có thể xếp vào: w2
Ghi nhớ: node w1 dùng thực tế rất ít CPU nhưng đã đặt chỗ gần hết; "kubectl top" thấp KHÔNG có nghĩa là xếp thêm được.
…
--- 4. Tệp va-metrics-server.json (JSON patch cho LAB — thêm cờ vào args của container đầu tiên)
op=add path=/spec/template/spec/containers/0/args/- value=--kubelet-insecure-tls</div>
<p>Node <code>w1</code> uses only <strong>5%</strong> of its CPU but has <strong>90%</strong> reserved — the scheduler rejects it with <code>Insufficient cpu</code>. Seeing a low <code>kubectl top</code> and guessing "there is plenty of room" is wrong; the right question is <em>"allocatable minus the sum of requests — how much is left"</em>, and <code>kubectl describe node</code> has an <em>Allocated resources</em> section answering exactly that. Conversely, a Pod that requests little but uses a lot shows high in <code>top</code> while the scheduler does not know — which is why honest <code>requests</code> (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a>) matter.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>kubectl top</code> to answer "does the node have room?" or to alert.</strong> <code>top</code> is an instantaneous snapshot, has no history, and says nothing about reservations. Those two jobs need <code>describe node</code> (reservations) and Prometheus (history, alerts). How to avoid it: write two paired commands in your notebook — <code>kubectl top node</code> and <code>kubectl describe node | grep -A8 "Allocated resources"</code> — and read both.</p></div>

<h3>7. Each component's <code>/metrics</code>, Prometheus and Grafana (a reminder)</h3>
<p>Besides metrics-server, every cluster component also exposes a <code>/metrics</code> endpoint in Prometheus's text format (see the System Metrics page): kube-apiserver (port 6443), kube-scheduler (10259), kube-controller-manager (10257), kubelet (10250), etcd (its own metrics port) — the ports per the Ports and Protocols page. <strong>Two things beginners trip over:</strong> (a) kubeadm by default makes the scheduler and controller-manager listen on <code>127.0.0.1</code> (the <code>--bind-address=127.0.0.1</code> flag in the static Pod manifest), so a Prometheus running outside the Pod/node cannot reach them until you change that flag (and weigh the risk of opening the port on the node network); (b) these ports require authentication — a call without a token gets 401 or 403; the scraper needs a ServiceAccount with a ClusterRole that has <code>nonResourceURLs: ["/metrics"]</code> and <code>verbs: ["get"]</code>. Try it on <code>cp1</code>: <code>curl -k https://127.0.0.1:10259/metrics</code> (no token) typically returns 401/403 (not run in this lesson — check on your cluster); while <code>kubectl get --raw /metrics</code> with admin rights reads the apiserver metrics. One read is only a <em>snapshot</em>; the meaning lies in the <em>change</em>. The next program reads two sample "scrapes" (hand-written numbers, real metric names) 15 seconds apart, computes the rate of a <strong>counter</strong> (only increases) and reads a <strong>gauge</strong> (goes up and down):</p>
<div class="out">--- Hai lần cạo cách nhau 15 giây (dữ liệu mẫu). Counter -&gt; tốc độ = (sau - trước) / 15; gauge -&gt; đọc thẳng giá trị mới
counter apiserver_request_total{verb="GET",resource="pods",code="200"} +300 =&gt; 20.00/s
counter apiserver_request_total{verb="GET",resource="pods",code="500"} + 30 =&gt; 2.00/s
counter apiserver_request_total{verb="POST",resource="pods",code="201"} + 30 =&gt; 2.00/s
counter apiserver_request_total{verb="POST",resource="pods",code="500"} + 15 =&gt; 1.00/s
gauge   workqueue_depth{name="deployment"}                             2 -&gt; 7
gauge   process_resident_memory_bytes                                  428000000 -&gt; 431000000

tỉ lệ lỗi 5xx trong 15 giây đó = 45/375 = 12.0%  (một lần cạo duy nhất không cho bạn con số này)
…</div>
<p>Repeating this scrape on a schedule, storing the time series and drawing charts is exactly the job of <strong>Prometheus</strong> (storage and queries) and <strong>Grafana</strong> (charts, dashboards). Deploying them on a cluster will be covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">kubernetes 9.2 — Logs and metrics: Prometheus and Grafana</a> (still being written). The concept of the four metric types and labels is already in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>. For an <em>admin</em>, the things worth watching (check exact names on the Kubernetes Metrics Reference page of your version): the apiserver 5xx rate, controller queue depth, etcd database size and leader changes (lesson 4.4), node disk pressure, and <strong>certificate expiry</strong> — the apiserver has its own metric for client certificate expiry, helping you alert before the one-year cluster certificates run out (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</p>

<h3>8. Two real stories — and the attacker's corner</h3>
<p><strong>A full disk on cuongthai.com itself (18 Aug 2026).</strong> One deploy died halfway with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB during the Next.js build; and the build cache once ballooned to 7.6 GB on the very disk that holds PostgreSQL (both facts exactly as recorded in cuongthai.com's operations notes). On a cluster, a node also has just <em>one</em> shared disk for images, container logs, <code>emptyDir</code> volumes and system logs. Container logs have an upper bound (file size × file count), but logs of components without rotation (or an unbounded journald) do not. The lesson: know <em>who</em> eats the disk before it fills, and have a node disk alert running beforehand (section 7).</p>
<p><strong>The attacker's corner: evidence that disappears by itself.</strong> An attacker does not need to delete anything — only to wait. Events expire after about an hour; a deleted Pod takes its logs with it; rotation pushes old lines out. Whoever has root on the node can even delete files under <code>/var/log</code> directly. On the other side, <strong>logs contain secrets</strong>: tokens, paths, personal data inside error messages. So the right to read logs is a sensitive right: <code>pods/log</code> is its own RBAC subresource (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>), granted per namespace rather than broadly; the kubelet API also has a separate <code>/logs/</code> path for reading system logs on the node.</p>
<table>
<thead><tr><th>Threat</th><th>Mechanism that stops it</th><th>Mechanism that does NOT stop it</th></tr></thead>
<tbody>
<tr><td>Someone not allowed reads Pod logs</td><td>RBAC without <code>pods/log</code>; namespace separation</td><td>A person who is already root on the node reads the file directly</td></tr>
<tr><td>Evidence lost to expiry/rotation</td><td>Ship logs + events outside the cluster in real time</td><td>The cluster deleting things itself — you can only mitigate</td></tr>
<tr><td>Someone changes configuration then erases the trail</td><td>Audit log shipped outside (5.5), few admins</td><td>Audit exists only if you turned it on beforehand</td></tr>
</tbody>
</table>
<p>A catalogue of incidents told by the teams themselves is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — read a few and notice: many of them could only be told because the team <em>had</em> logs and metrics at the time.</p>

<h3>9. Step-by-step run (on your 3 virtual machines)</h3>
<p>You need the cluster built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (machines <code>cp1</code>, <code>w1</code>, <code>w2</code>, with kubeadm). The Node part is in <code>chay/cka-10-5-log-chi-so-cum/</code> (00–05): <code>02</code>, <code>03</code> and <code>05</code> need no package; <code>01</code> and <code>04</code> need <code>js-yaml</code> (<code>npm install js-yaml@4</code> in the directory you run from); <code>00</code> needs <code>kubectl</code>. To run one program: <code>node chay/cka-10-5-log-chi-so-cum/02-cay-log-node.mjs</code>.</p>
<p><strong>Step A — events and their lifetime.</strong></p>
<pre><code class="language-bash"># create a deliberately broken Pod (an image that does not exist)
kubectl create namespace log105
kubectl -n log105 run hong --image=registry.invalid/khong-co:1.0
sleep 20
kubectl events -n log105 --for pod/hong
kubectl -n log105 get events --sort-by=.lastTimestamp
# on cp1: was --event-ttl set by hand? (no line = the default is in use)
sudo grep -e '--event-ttl' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> within a few tens of seconds, <code>kubectl events</code> lists the events of Pod <code>hong</code> in time order — type <code>Normal</code> (<code>Scheduled</code>, <code>Pulling</code>) then <code>Warning</code> (<code>Failed</code> about pulling the image, then <code>BackOff</code>), with <code>REASON</code> and <code>MESSAGE</code> saying the image cannot be pulled. The <code>grep</code> on <code>cp1</code> prints nothing if kubeadm did not set <code>event-ttl</code> (meaning the 1-hour default), or prints one line if you set it as in lesson 2.4. Done when: you can read the reason the Pod is broken from its events and know which lifetime your cluster uses.</p></div>
<p><strong>Step B — where container logs live on the node.</strong> Find the node holding a system Pod, then go onto that node.</p>
<pre><code class="language-bash"># on the machine with kubectl: which kube-system Pods, on which node
kubectl -n kube-system get pods -o wide | head -n 8
kubectl -n kube-system logs kube-apiserver-cp1 --tail 3
# on cp1:
sudo ls /var/log/pods
sudo ls /var/log/pods/kube-system_kube-apiserver-cp1_*/kube-apiserver/
sudo ls -l /var/log/containers | head -n 5
F=$(sudo sh -c 'ls -t /var/log/pods/kube-system_kube-apiserver-cp1_*/kube-apiserver/*.log | head -n 1')
sudo tail -n 3 "$F"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl logs</code> prints a few apiserver log lines; on <code>cp1</code>, <code>ls /var/log/pods</code> lists directories of the form <code>&lt;namespace&gt;_&lt;pod&gt;_&lt;uid&gt;</code>, including <code>kube-system_kube-apiserver-cp1_…</code> with a <code>kube-apiserver</code> subdirectory holding <code>0.log</code>… files (the file count equals the number of container restarts plus one). <code>tail</code> prints lines that start with a time, then <code>stderr</code> or <code>stdout</code>, then <code>F</code> — exactly the CRI format of section 4; the content after that matches <code>kubectl logs</code>. If <code>/var/log/containers</code> has symlinks, note that directory (if it does not, record that — it is worth knowing about your install). Done when: you can point to the log file of one Pod and see that it matches <code>kubectl logs</code>.</p></div>
<p><strong>Step C — component logs and rotation settings.</strong></p>
<pre><code class="language-bash"># on cp1 or a worker
sudo journalctl -u kubelet --since "10 min ago" -p warning --no-pager | tail -n 10
sudo journalctl -u containerd --since "10 min ago" --no-pager | tail -n 5
# rotation settings: no line = the defaults 10Mi and 5 files are in use
sudo grep -E 'containerLog' /var/lib/kubelet/config.yaml
# try kubectl with -v=6 to see the HTTP calls
kubectl get nodes -v=6 2&gt;&amp;1 | head -n 6</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>journalctl</code> may print few or no lines if the cluster is healthy (that is good news, not an error); any lines start with a date, host name, then <code>kubelet[…]</code> or <code>containerd[…]</code>. A <code>grep</code> that prints nothing means kubeadm did not set <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code>, so the kubelet uses the defaults 10Mi and 5 (or it prints the values you set in lesson 2.4). The last command prints lines starting with the letter <code>I</code> and a time, containing a <code>GET</code> call to the apiserver URL and a status code. Done when: you have written down the rotation pair actually in force.</p></div>
<p><strong>Step D — metrics: metrics-server, <code>top</code> and raw <code>/metrics</code>.</strong> Install metrics-server as in section 6, then:</p>
<pre><code class="language-bash">kubectl top node
kubectl top pod -A --sort-by=memory | head -n 6
kubectl describe node w1 | grep -A8 "Allocated resources"
# health endpoint and raw metrics of the apiserver (needs cluster-admin)
kubectl get --raw '/readyz?verbose' | tail -n 4
kubectl get --raw /metrics | grep '^apiserver_request_total' | head -n 3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl top node</code> prints a table with <code>CPU(cores)</code>, <code>CPU(%)</code> (or similar) and <code>MEMORY(bytes)</code> columns for every node; <code>top pod</code> lists Pods by descending memory. <code>describe node</code> shows an <em>Allocated resources</em> section with total <code>requests</code> and <code>limits</code> — a figure that <em>differs</em> from <code>top</code>. <code>/readyz?verbose</code> prints the list of checks, the last line saying <code>readyz check passed</code> when the apiserver is ready; <code>/metrics</code> prints lines of the form <code>apiserver_request_total{…} &lt;number&gt;</code>. Done when: you can compare the two numbers (reserved vs used) for the same node and explain why they differ.</p></div>

<h3>10. Exam-style tasks (self-written practice tasks — not real exam questions)</h3>
<p><strong>Task 1 (about 5 minutes).</strong> In namespace <code>labflow</code> a Pod is broken. Save the <code>Warning</code> events of that namespace, ordered by time, into <code>/tmp/warn-labflow.txt</code>; save the <em>reason</em> of the newest event into <code>/tmp/ly-do.txt</code>.</p>
<pre><code class="language-bash">kubectl get events -n labflow --field-selector type=Warning --sort-by=.lastTimestamp &gt; /tmp/warn-labflow.txt
kubectl get events -n labflow --field-selector type=Warning --sort-by=.lastTimestamp -o jsonpath='{.items[-1:].reason}' &gt; /tmp/ly-do.txt
cat /tmp/ly-do.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first file has a header row and <code>Warning</code> rows in time order; the second file contains exactly one word (such as <code>BackOff</code> or <code>FailedScheduling</code>) matching the last row of the first file. Done when: both files have the right content and no <code>Normal</code> row appears.</p></div>
<p><strong>Task 2 (about 8 minutes).</strong> You are on <code>cp1</code> over SSH; <code>kubectl</code> does not respond. Get the last 20 log lines of the <code>kube-apiserver</code> container <strong>without kubectl</strong>, saved to <code>/tmp/apiserver-20.txt</code>.</p>
<pre><code class="language-bash"># way 1: through the runtime
ID=$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo crictl logs --tail 20 "$ID" &gt; /tmp/apiserver-20.txt 2&gt;&amp;1
# way 2: read the file the kubelet manages
F=$(sudo sh -c 'ls -t /var/log/pods/kube-system_kube-apiserver-*/kube-apiserver/*.log | head -n 1')
sudo tail -n 20 "$F" &gt; /tmp/apiserver-20.txt
wc -l /tmp/apiserver-20.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>crictl ps -a --name kube-apiserver -q</code> prints one or more container IDs (the newest container first); <code>wc -l</code> reports 20 lines. The two ways give equivalent content; way 2 keeps the extra time/stream/flag prefix of the CRI format. Done when: the file has 20 apiserver log lines, not an error message.</p></div>
<p><strong>Task 3 (about 6 minutes).</strong> You just installed metrics-server on a lab cluster, and <code>kubectl top node</code> says the Metrics API is not ready. Find the cause, fix it (lab cluster, the kubelet uses a self-signed certificate), then write the name of the node using the most memory into <code>/tmp/top.txt</code>.</p>
<pre><code class="language-bash">kubectl get apiservice v1beta1.metrics.k8s.io
kubectl -n kube-system logs deploy/metrics-server --tail 20
kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl -n kube-system rollout status deploy/metrics-server
kubectl top node --sort-by=memory --no-headers | head -n 1 | awk '{print $1}' &gt; /tmp/top.txt
cat /tmp/top.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before the patch, <code>AVAILABLE</code> is <code>False</code> and the metrics-server log shows an x509-style error about the kubelet certificate; after the patch, once the Deployment has rolled out, <code>kubectl top node</code> prints a table (wait a few tens of seconds if the table has no numbers yet). Done when: <code>/tmp/top.txt</code> contains exactly one node name. Note that in a real environment you do not use <code>--kubelet-insecure-tls</code>.</p></div>

<p><strong>Task 4 (about 6 minutes).</strong> The Pod <code>labflow-api-0</code> (container <code>api</code>, label <code>app=labflow-api</code>) in namespace <code>labflow</code> has restarted a few times. Save (a) the log of the <em>previous</em> run of the container to <code>/tmp/prev.log</code>, (b) the list of log files on node <code>w1</code> to <code>/tmp/node-logs.txt</code> without SSH, (c) CPU/memory usage <em>per container</em> of the Pods with that label to <code>/tmp/top-ct.txt</code>.</p>
<pre><code class="language-bash">kubectl logs labflow-api-0 -n labflow -c api --previous &gt; /tmp/prev.log
kubectl get --raw /api/v1/nodes/w1/proxy/logs/ &gt; /tmp/node-logs.txt
kubectl top pod -n labflow --containers -l app=labflow-api &gt; /tmp/top-ct.txt
wc -l /tmp/prev.log /tmp/node-logs.txt /tmp/top-ct.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>--previous</code> works only if the container has restarted (otherwise kubectl says there is no previous terminated container); the second file is a raw directory listing (usually HTML, with <code>pods/</code>, <code>containers/</code>); the third has the columns <code>POD</code>, <code>NAME</code> (container name), <code>CPU(cores)</code>, <code>MEMORY(bytes)</code> and needs metrics-server (task 3). Done when: all three files are non-empty and contain no error message.</p></div>

<h3>11. For cuongthai.com: how this is done today, and when it is worth it</h3>
<p>cuongthai.com runs Compose on a single VPS, so each part of this lesson has a smaller version: <code>docker logs</code> reads container logs (with the default <code>json-file</code> driver, plus the <code>max-size</code>/<code>max-file</code> options for rotation — <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>); when a deploy <em>swaps the container</em>, the old container's log goes with that container — just like a deleted Pod. <code>docker stats</code> is the "instantaneous" cousin of <code>kubectl top</code>. There are no Events there (a cluster is what you lose them from), no need for metrics-server, and with a single disk "who ate the disk" is easy to trace. When the machinery of this lesson becomes worth it: when there are <em>many nodes</em>, Pods move between them, and one service's logs are scattered across places — then central log shipping, watching events and running Prometheus are what make investigation possible. A VPS plus <code>docker logs</code> with rotation plus a disk alert is enough until then.</p>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters (banks, enterprise clients):</strong> a log agent runs as a DaemonSet and ships container logs, system logs and the <em>audit log</em> to a central store; retention follows the client's rules (qualitatively — the contract says how long). An event exporter pushes Events to the store, because one hour is not enough for an incident report. <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code> live in the kubeadm configuration file kept in Git (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>).</li>
<li><strong>Metrics:</strong> metrics-server is a version-pinned add-on, upgraded in step with the cluster (11.1); Prometheus + Grafana provide history and alerts: node disk, etcd, apiserver, certificate expiry, Pods that cannot be scheduled. Alerts are based on metrics, not on log wording.</li>
<li><strong>Process:</strong> a runbook "arriving late: capture events first, then logs, then fix", paste output into the ticket immediately; log-reading rights per namespace; a change request before changing the verbosity of the control plane.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, so you do <em>not</em> read the apiserver's <code>/var/log/pods</code>; you usually have to turn on an option that exports control plane logs to the provider's logging service (check each provider's docs). Container logs, events, metrics-server and Prometheus are still your team's job.</li>
<li><strong>DevOps intern, first week:</strong> you are usually asked to read logs and events, run <code>kubectl top</code>, and <em>put the evidence into the ticket</em>; you are rarely allowed to change control plane configuration. Knowing this lesson spares you from saying "by the time I looked there was nothing left".</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "A Pod died yesterday, and today <code>get events</code> shows nothing. Why, and where are the logs?"</strong> Model answer: events are kept about an hour by default (<code>--event-ttl</code>); container logs are files on the node (<code>/var/log/pods</code>), read with <code>kubectl logs</code> (and <code>-p</code> for the previous run); if the Pod was deleted its logs went with it — you need to ship logs out. Follow-up: <em>"Why does Kubernetes not keep events longer?"</em> — they live in etcd and are written continuously; keeping them long makes etcd grow. Common mistake: saying "events are stored forever".</p>
<p><strong>1–2 years — "<code>kubectl top node</code> says Metrics API not available. How do you investigate?"</strong> Model answer: is metrics-server running; is the APIService <code>v1beta1.metrics.k8s.io</code> Available; the metrics-server log (x509 from the kubelet certificate?); network to port 10250; in a lab add <code>--kubelet-insecure-tls</code>. Follow-up: <em>"If <code>top</code> is low, can I schedule more Pods?"</em> — not necessarily, the scheduler looks at <code>requests</code>. Common mistake: reinstalling again and again without reading the log.</p>
<p><strong>2–3 years — "The container is running but <code>kubectl logs</code> fails. What other way is there to see logs, and why does <code>kubectl logs</code> fail?"</strong> Model answer: <code>kubectl logs</code> goes apiserver → kubelet (10250) → reads the file; whichever link broke (network, kubelet certificate, kubelet down), the file is still there; go onto the node and read <code>crictl logs</code> or the file in <code>/var/log/pods</code>. Follow-up: <em>"Who writes that file?"</em> — the runtime in CRI format, with the kubelet handling rotation. Common mistake: thinking logs are stored "inside the apiserver".</p>
<p><strong>3+ years — "Design logging and monitoring for a self-hosted 200-node cluster. What breaks easily?"</strong> Model answer: a DaemonSet log agent reading <code>/var/log/pods</code> and shipping it out; bound node disk with the rotation parameters; an event exporter; Prometheus for components (etcd, apiserver, scheduler, kubelet) with alerts on certificate expiry and disk; a separate audit log; metrics-server for HPA/<code>top</code> but not replacing Prometheus; control the number of label combinations (cardinality — the "variety" of labels) so Prometheus does not collapse. Follow-up: <em>"What if the log agent is slower than the rotation?"</em> — lines are pushed out before they are read, so logs are lost without an error. Common mistake: no alert when the agent itself goes silent.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Same chapter: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (the decision tree), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>; next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">10.6 — Chapter 10 lab</a>; the rehearsal day: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li>Foundations: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A to Z 13.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">Observability 2.3 — log collectors</a>.</li>
<li>Prometheus/Grafana on a cluster: to be covered in depth in the <a href="/courses/kubernetes">Kubernetes course</a> (lesson 9.2, still being written). Incident coordination, on-call: the <a href="/courses/incident-response">incident-response</a> course (still being written — to be covered in depth there).</li>
</ul>

<h3>🛠 LabFlow project — attach to milestone 10</h3>
<p>The troubleshooting notebook of milestone 10 gains <strong>one page</strong> from this lesson: "Where the evidence is and how long it lives". The page has a table of the four sources (events, container logs, component logs, metrics) with <strong>the real values of your cluster</strong>: the effective <code>event-ttl</code>, the effective <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code>, the real path of one Pod's log file, and the state of metrics-server (installed or not, does <code>kubectl top</code> work). Add an item "Start-of-shift capture commands" holding the commands of steps A–D. <strong>Done when:</strong> you cause a small incident on the lab cluster yourself (a Pod with a bad image), then within 5 minutes capture the events, the log and <code>top</code> into one directory, and someone else reading that directory can say what happened.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-10-5-log-chi-so-cum/02-cay-log-node.mjs</code>. Open <code>02-cay-log-node.mjs</code>, change <code>MAX_FILES</code> from 3 to 5 and run it again: note the lines still on disk and the lines lost for good in both runs.</li>
<li>Open <code>su-kien.yaml</code>, add an event with <code>luc: "07:40"</code> and <code>cuoi: "07:50"</code>, then run <code>01-su-kien-ttl.mjs</code> (needs <code>js-yaml</code>): is that event still visible at 08:30 with an <code>event-ttl</code> of 1 hour? With 2 hours?</li>
<li>On the 3-VM cluster: do steps A and C of section 9; write down the effective <code>event-ttl</code> and the rotation pair.</li>
<li>Do step B: write down the real path of the apiserver log file on <code>cp1</code>; then install metrics-server and do step D to compare one node by <code>top</code> and by <em>Allocated resources</em>.</li>
</ol><p><strong>Done when:</strong> you can fill four values into your notebook (the effective <code>event-ttl</code>, <code>containerLogMaxSize</code>, <code>containerLogMaxFiles</code>, the apiserver log file path) and explain in one sentence why a node's <code>kubectl top</code> can be low while a new Pod is still stuck <code>Pending</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Event</span><span class="v">An API object recording "what just happened"; by default deleted after about an hour (<code>--event-ttl</code>).</span></div>
<div class="kv"><span class="k">Log rotation</span><span class="v">The kubelet renames a full log file and keeps at most <code>containerLogMaxFiles</code> files; older ones are pushed out.</span></div>
<div class="kv"><span class="k">CRI log format</span><span class="v">Each line: time, stream (stdout/stderr), flag F/P, content — the standard that lets the kubelet read any runtime's logs.</span></div>
<div class="kv"><span class="k">journald</span><span class="v">The systemd journal; where the kubelet and containerd write; read with <code>journalctl -u</code>.</span></div>
<div class="kv"><span class="k">klog</span><span class="v">Kubernetes's logging library; lines carry a level I/W/E/F and <code>file:line</code>; the <code>-v</code> flag sets verbosity.</span></div>
<div class="kv"><span class="k">metrics-server</span><span class="v">The add-on that gathers instantaneous node and Pod CPU/memory, serving <code>kubectl top</code> and the HPA; it has no history.</span></div>
<div class="kv"><span class="k">Aggregation layer</span><span class="v">The mechanism letting the apiserver forward a group of APIs (like <code>metrics.k8s.io</code>) to another service.</span></div>
<div class="kv"><span class="k">Counter / gauge</span><span class="v">Two Prometheus metric types: a counter only goes up (read its increase), a gauge goes up and down (read its value).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A cluster has four sources of evidence with different lifetimes; capture in order of fragility: events → container logs → component logs → metrics.</li>
<li>Events live only about an hour by default (<code>--event-ttl</code>); a resolved problem leaves no trace — capture at once or ship them out, do not just stretch the lifetime.</li>
<li>Container logs are files under <code>/var/log/pods/&lt;ns&gt;_&lt;pod&gt;_&lt;uid&gt;/&lt;container&gt;/</code>; <code>kubectl logs</code> goes through the apiserver and kubelet and reads only the newest file; when <code>kubectl</code> is broken, read the file or <code>crictl logs</code>.</li>
<li>The kubelet rotates logs with the defaults <code>containerLogMaxSize</code> (10Mi) and <code>containerLogMaxFiles</code> (5); a deleted or evicted Pod takes its logs with it, so logs must be shipped to a store outside the cluster.</li>
<li>The kubelet and containerd write to journald; the control plane's static Pods write like containers; log line formats are not guaranteed stable, so put alerts on metrics.</li>
<li><code>kubectl top</code> needs metrics-server and shows usage; the scheduler looks at <code>requests</code> — two different numbers; history and alerting are the job of Prometheus/Grafana.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/logging/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Logging Architecture</span><span class="lc-sub">Official page: where container logs live, rotation, component logs, cluster-level logging architectures.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/system-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">System Logs</span><span class="lc-sub">The klog and JSON formats, the -v flag, and where each component writes its log.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Resource metrics pipeline</span><span class="lc-sub">The path of resource metrics: kubelet → metrics-server → the metrics.k8s.io API → kubectl top / HPA.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">kube-apiserver reference</span><span class="lc-sub">The apiserver flag reference, including --event-ttl and --etcd-servers-overrides.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">The fields containerLogMaxSize, containerLogMaxFiles, maxPods and logging.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">The official README: requirements, installation, version compatibility table, the --kubelet-insecure-tls flag.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/system-metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Metrics For Kubernetes System Components</span><span class="lc-sub">Each component's /metrics endpoint and the Prometheus format.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Log và chỉ số của cụm</span>
<h2>Log và chỉ số của cụm: sự kiện chỉ nhớ khoảng một giờ, log container nằm trong tệp trên node, và <code>kubectl top</code> chỉ chạy khi có metrics-server — biết bằng chứng nào còn sống lúc bạn vào ca</h2>
<p class="lead">Khi cụm có sự cố, thứ đầu tiên bạn cần là bằng chứng: chuyện gì đã xảy ra, ở đâu, lúc mấy giờ. Bài này dạy bạn bốn nguồn bằng chứng của một cụm (sự kiện, log container, log thành phần, chỉ số), mỗi nguồn nằm ở đâu và <em>sống được bao lâu</em>. Học xong bạn chụp bằng chứng đúng thứ tự trước khi nó biến mất, đọc log ngay trên node khi <code>kubectl</code> không dùng được, và hiểu vì sao <code>kubectl top</code> thấp không có nghĩa là xếp thêm Pod được.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-5-log-chi-so-cum/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-5-log-chi-so-cum/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A đến Z 13.2</a>: đọc log ở mức người dùng — <code>kubectl logs -p/-c/-l</code>, <code>get events</code>, <code>describe</code>, và việc lỗi "chưa từng chạy" chỉ có trong sự kiện. Ở khoá này: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (cây quyết định, "sự kiện chỉ nhớ ngắn"), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (<code>journalctl -u kubelet</code>, áp lực đĩa) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (<code>crictl logs</code> khi apiserver chết). Phía Docker: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-1-docker-bat-log">Observability 2.1</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">2.2</a> (Docker ghi log, xoay vòng — nếu không thì đĩa đầy).</p></div>
<p>Những bài trước đã hứa "làm kỹ ở 10.5", và đây là ba điều mới so với chúng. <strong>Một: vòng đời.</strong> Mỗi nguồn bằng chứng sống một thời gian khác nhau; bạn phải biết nguồn nào mất trước để chụp trước. <strong>Hai: bản đồ trên node.</strong> <code>kubectl logs</code> thật ra đọc một tệp ở đâu, vì sao nó chỉ thấy phần mới nhất, và khi <code>kubectl</code> hỏng thì đọc tệp đó thế nào. <strong>Ba: mức dùng thực tế khác mức đặt chỗ.</strong> <code>kubectl top</code> (cần metrics-server) cho mức dùng; bộ lập lịch lại chỉ nhìn <code>requests</code>.</p>
<p>Liên tưởng xuyên bài — <strong>toà nhà</strong> bạn trực. <em>Sổ trực của lễ tân</em> là sự kiện: ghi nhanh "10:05 phòng 4 báo hỏng", nhưng cứ sau khoảng một giờ lễ tân xé trang cũ. <em>Camera trong từng phòng</em> là log container: ghi liên tục nhưng ghi đè vòng, và phòng dỡ đi thì camera đi theo. <em>Nhật ký của ban điều hành</em> là log thành phần (kubelet, containerd, các Pod control plane). <em>Đồng hồ điện nước</em> là chỉ số: cho biết đang dùng bao nhiêu <em>ngay lúc này</em>, không phải hôm qua. Vào ca muộn thì thứ biến mất trước là trang sổ trực — nên bạn chụp nó đầu tiên.</p>

<h3>2. Bốn nguồn bằng chứng: ai ghi, nằm đâu, sống bao lâu</h3>
<table>
<thead><tr><th>Nguồn</th><th>Ai ghi</th><th>Nằm đâu</th><th>Sống bao lâu</th><th>Đọc bằng</th></tr></thead>
<tbody>
<tr><td>Sự kiện (Event — bản ghi "chuyện vừa xảy ra" của đối tượng)</td><td>scheduler, kubelet, các controller, gửi qua apiserver</td><td>trong etcd, qua apiserver</td><td>mặc định <code>--event-ttl</code> = 1h0m0s của kube-apiserver</td><td><code>kubectl get events</code>, <code>kubectl events</code>, <code>describe</code></td></tr>
<tr><td>Log container</td><td>ứng dụng ghi ra stdout/stderr; runtime ghi thành tệp; kubelet quản lý xoay vòng</td><td>tệp dưới <code>/var/log/pods</code> trên node</td><td>tới khi xoay vòng đẩy ra, hoặc Pod bị xoá/đuổi</td><td><code>kubectl logs</code>, <code>crictl logs</code>, <code>tail</code> trên node</td></tr>
<tr><td>Log thành phần</td><td>kubelet, containerd (ngoài container); apiserver, scheduler, controller-manager, etcd (Pod tĩnh)</td><td>journald hoặc <code>/var/log</code> (hai cái đầu); <code>/var/log/pods</code> (các Pod tĩnh)</td><td>theo cấu hình journald; theo xoay vòng của kubelet</td><td><code>journalctl -u …</code>, <code>crictl logs</code>, tệp</td></tr>
<tr><td>Chỉ số (metrics — con số đo theo thời gian)</td><td>kubelet (số liệu tài nguyên), mỗi thành phần có điểm cuối <code>/metrics</code></td><td>metrics-server giữ trong bộ nhớ; Prometheus (nếu có) lưu chuỗi thời gian</td><td>metrics-server: chỉ "bây giờ"; Prometheus: theo thời gian lưu bạn cấu hình</td><td><code>kubectl top</code>, Prometheus/Grafana</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chụp sự kiện NGAY (mất nhanh nhất)</div><div class="lz-nsub"><code>kubectl get events -A --sort-by=.lastTimestamp</code> ra tệp. Một giờ nữa trang này đã bị xé.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Log container của Pod đang lỗi</div><div class="lz-nsub"><code>kubectl logs</code> và <code>-p</code> (lần chạy trước). Pod bị xoá hoặc bị đuổi thì log đi theo.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Log thành phần trên node</div><div class="lz-nsub"><code>journalctl -u kubelet</code>, <code>journalctl -u containerd</code>; Pod control plane qua <code>crictl logs</code> hoặc tệp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ số hiện tại</div><div class="lz-nsub"><code>kubectl top</code> — ảnh chụp "lúc này". Muốn xem quá khứ phải có Prometheus từ trước.</div></div></div>
</div>
<p>Thứ tự trên là thứ tự <strong>từ dễ mất tới khó mất</strong>, và cũng là thứ tự nên chụp khi vào ca muộn. Nó không thay cây quyết định của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (đi từ triệu chứng tới thành phần); nó chỉ nói <em>bằng chứng nào cần cứu trước khi bạn bắt đầu suy luận</em>.</p>

<h3>3. Sự kiện chỉ nhớ ngắn — và cái giá của việc nhớ lâu</h3>
<p>Sự kiện là một đối tượng API bình thường (như Pod hay Service) do các thành phần ghi: scheduler ghi <code>Scheduled</code> hoặc <code>FailedScheduling</code>, kubelet ghi <code>Pulled</code>, <code>BackOff</code>, <code>Unhealthy</code>, node controller ghi các sự kiện về node. Lặp lại nhiều lần thì được <strong>gộp</strong> thành một đối tượng có số đếm (<code>x140</code>), chứ không phải 140 dòng. Mỗi đối tượng sự kiện có hạn sống: cờ <code>--event-ttl</code> của kube-apiserver, mặc định <code>1h0m0s</code> (theo trang tham chiếu kube-apiserver, đọc 11/12/2026). Hết hạn thì apiserver xoá khỏi etcd, và không còn cách đọc lại.</p>
<p>Mô phỏng sau đọc <code>su-kien.yaml</code> (7 đối tượng sự kiện soạn tay) theo <strong>một dòng thời gian</strong>: Pod <code>labflow-api-0</code> sập lặp từ 02:00 tới 08:25; lúc 03:10 một bản triển khai khiến <code>labflow-web-1</code> hỏng ảnh rồi tự hết lúc 03:40. Bạn vào ca lúc 04:30, rồi xem lại lúc 08:30. Mô phỏng chỉ tính sự kiện <em>đã xảy ra tính tới giờ bạn gõ lệnh</em>: lúc 04:30 chưa có gì của 08:25, và với sự cố còn đang tiếp diễn thì số đếm chỉ là ước lượng (ký hiệu <code>x≈</code>). Quy tắc hạn sống nó dùng — "mỗi đối tượng sống <code>event-ttl</code> kể từ lần ghi gần nhất" — là <strong>giả định đơn giản của bài, chưa phải đặc tả</strong> (xem ghi chú kiểm ngay dưới bảng); nó <strong>bỏ qua</strong> lease của etcd, giới hạn tốc độ ghi sự kiện, việc tách etcd riêng cho sự kiện. Đây là mô phỏng, không phải <code>kubectl</code> thật.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/ (--event-ttl, mặc định 1h0m0s)
Tình huống: LabFlow sáng sớm — 7 đối tượng sự kiện trong tệp su-kien.yaml

event-ttl=1h, bạn chạy "kubectl get events" lúc 04:30: thấy 3/7
  Warning pod/labflow-api-0  BackOff    x≈53 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-api-0  Unhealthy  x≈37 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-web-1  BackOff    x14 (ghi cuối 03:40, hết hạn 04:40)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 03:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 04:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 04:12)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 04:15)

event-ttl=1h, bạn chạy "kubectl get events" lúc 08:30: thấy 2/7
  Warning pod/labflow-api-0  BackOff    x140 (ghi cuối 08:25, hết hạn 09:25)
  Warning pod/labflow-api-0  Unhealthy  x96 (ghi cuối 08:25, hết hạn 09:25)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 03:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 04:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 04:12)
  --- ĐÃ MẤT: pod/labflow-web-1 BackOff (hết hạn lúc 04:40)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 04:15)

event-ttl=2h, bạn chạy "kubectl get events" lúc 04:30: thấy 6/7
  Warning pod/labflow-api-0  BackOff    x≈53 (đang tiếp diễn, ghi cuối ≈04:30)
  Warning pod/labflow-api-0  Unhealthy  x≈37 (đang tiếp diễn, ghi cuối ≈04:30)
  Normal  pod/labflow-web-1  Scheduled  x1 (ghi cuối 03:10, hết hạn 05:10)
  Warning pod/labflow-web-1  Failed     x3 (ghi cuối 03:12, hết hạn 05:12)
  Warning pod/labflow-web-1  BackOff    x14 (ghi cuối 03:40, hết hạn 05:40)
  Warning node/w1            EvictionThresholdMet x1 (ghi cuối 03:15, hết hạn 05:15)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 04:00)

event-ttl=2h, bạn chạy "kubectl get events" lúc 08:30: thấy 2/7
  Warning pod/labflow-api-0  BackOff    x140 (ghi cuối 08:25, hết hạn 10:25)
  Warning pod/labflow-api-0  Unhealthy  x96 (ghi cuối 08:25, hết hạn 10:25)
  --- ĐÃ MẤT: pod/labflow-api-0 Scheduled (hết hạn lúc 04:00)
  --- ĐÃ MẤT: pod/labflow-web-1 Scheduled (hết hạn lúc 05:10)
  --- ĐÃ MẤT: pod/labflow-web-1 Failed (hết hạn lúc 05:12)
  --- ĐÃ MẤT: pod/labflow-web-1 BackOff (hết hạn lúc 05:40)
  --- ĐÃ MẤT: node/w1 EvictionThresholdMet (hết hạn lúc 05:15)

Ghi nhớ: theo mô hình đơn giản này, sự cố còn tiếp diễn thì các sự kiện lặp được ghi lại nên còn thấy; sự cố đã tự hết thì dấu vết hết sau event-ttl. Cụm thật: kiểm lastTimestamp và count của một Pod đang CrashLoop để xem sự kiện có "sống tiếp" thật không.</div>
<p>Ba bài học từ bảng trên. <strong>(1)</strong> Sự cố đã tự hết thì dấu vết cũng hết: <code>labflow-web-1</code> hỏng lúc 03:10, tới 08:30 không còn sự kiện nào của nó (cả với <code>event-ttl</code> 1 giờ lẫn 2 giờ) — người đọc ticket sáng hôm sau tưởng "không có gì xảy ra". <strong>(2)</strong> Sự cố còn đang xảy ra thì các sự kiện <em>lặp</em> (<code>BackOff</code>, <code>Unhealthy</code>) còn thấy vì vẫn được ghi, nhưng sự kiện <em>mở đầu</em> mất trước: với <code>labflow-api-0</code>, dòng <code>Scheduled</code> lúc 02:00 hết hạn lúc 03:00 (TTL 1 giờ) hoặc 04:00 (TTL 2 giờ) — nên lúc 04:30 bạn còn <code>BackOff x≈53</code> mà không còn thấy Pod được xếp lên node nào, lúc nào. <strong>(3)</strong> Tăng <code>event-ttl</code> lên 2 giờ (như tệp <code>extraArgs</code> ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) giúp 04:30 thấy 6/7 thay vì 3/7, nhưng 08:30 vẫn chỉ còn 2/7. Nhớ lâu hơn nghĩa là etcd phải giữ nhiều đối tượng ghi liên tục hơn (xem dung lượng và quota ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>); cụm lớn thậm chí tách sự kiện sang một etcd riêng (cờ <code>--etcd-servers-overrides</code> của kube-apiserver có ví dụ <code>/events#…</code> trong trang tham chiếu). Con đường đúng là <strong>chụp rồi thu ra ngoài</strong>, không phải kéo dài hạn.</p>
<p><strong>Về chuyện "sự kiện lặp thì sống tiếp":</strong> ngoài đời người ta thường quan sát thấy một Pod đang <code>CrashLoopBackOff</code> có sự kiện <code>BackOff</code> mà <code>count</code> tăng dần và <code>lastTimestamp</code> luôn mới, nên nó không biến mất trong lúc sự cố còn diễn ra. Nhưng <em>cơ chế</em> thì bài này không khẳng định: TTL của sự kiện thực chất là một lease trong etcd, và việc lease có được làm mới mỗi khi sự kiện được gộp thêm một lần hay không là chuyện bài chưa kiểm (chưa đọc mã apiserver). Đừng chép quy tắc "tính từ lần ghi cuối" như một sự thật chung — hãy tự kiểm trên cụm lab:</p>
<pre><code class="language-bash"># trên cụm lab, khi có một Pod đang CrashLoop: count có tăng và lastTimestamp có mới dần không?
kubectl get events -n labflow -o custom-columns=LY-DO:.reason,DOI-TUONG:.involvedObject.name,COUNT:.count,LAN-DAU:.firstTimestamp,LAN-CUOI:.lastTimestamp
sleep 120
kubectl get events -n labflow -o custom-columns=LY-DO:.reason,DOI-TUONG:.involvedObject.name,COUNT:.count,LAN-DAU:.firstTimestamp,LAN-CUOI:.lastTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai bảng cùng liệt kê các dòng <code>BackOff</code>; ở lần hai cột <code>COUNT</code> lớn hơn và <code>LAN-CUOI</code> mới hơn lần một (nếu Pod còn sập). Đạt khi: bạn ghi được con số <code>COUNT</code> tăng bao nhiêu trong 2 phút — đó là bằng chứng của riêng cụm bạn, tốt hơn mô hình đơn giản của bài.</p></div>
<pre><code class="language-bash"># chụp bằng chứng đầu ca: toàn cụm, theo thời gian, ra tệp có giờ trong tên
kubectl get events -A --sort-by=.lastTimestamp &gt; su-kien-$(date +%Y%m%d-%H%M).txt
# chỉ cảnh báo, bằng lệnh "events" (kubectl 1.34 có sẵn)
kubectl events -A --types=Warning
# một đối tượng cụ thể
kubectl events --for pod/&lt;tên-pod&gt; -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/3 máy ảo của bạn, cần thấy:</strong> lệnh đầu tạo một tệp văn bản có tiêu đề cột (cột <code>NAMESPACE</code>, <code>LAST SEEN</code>, <code>TYPE</code>, <code>REASON</code>, <code>OBJECT</code>, <code>MESSAGE</code>) và các dòng sắp theo thời gian; lệnh thứ hai chỉ còn các dòng <code>Warning</code>. Đạt khi: tệp tồn tại, mở ra thấy ít nhất các sự kiện của Pod hệ thống (nếu cụm còn mới) hoặc của Pod lỗi mà bạn tự tạo; nếu <em>không</em> có dòng nào, hãy nghĩ tới việc sự kiện đã quá hạn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>kubectl get events</code> không có <code>-A</code> (hoặc <code>-n</code>).</strong> Lệnh mặc định chỉ đọc namespace của ngữ cảnh hiện tại (thường là <code>default</code>), nên bạn thấy "No resources found" trong khi sự kiện nằm ở <code>labflow</code> hay <code>kube-system</code>. Cách tránh: đầu ca luôn chạy bản <code>-A</code> trước, rồi mới thu hẹp bằng <code>-n</code>. Và đừng kết luận "không có sự kiện" khi chưa nghĩ tới hạn sống một giờ.</p></div>

<h3>4. Log container nằm đâu trên node</h3>
<p>Nhớ lại: ứng dụng ghi ra stdout/stderr; <em>runtime</em> (containerd) nhận luồng đó và ghi thành tệp; <em>kubelet</em> bảo runtime ghi vào đâu và lo xoay vòng. Theo trang Logging Architecture, mặc định kubelet bảo runtime ghi vào thư mục con của <code>/var/log/pods</code>. Khi bạn gõ <code>kubectl logs</code>, đường đi như sau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubectl → apiserver</span><span class="lz-d">Yêu cầu <code>pods/log</code> đi qua xác thực, phân quyền như mọi yêu cầu khác (RBAC có tài nguyên con <code>pods/log</code> riêng).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">apiserver → kubelet</span><span class="lz-d">apiserver gọi API của kubelet trên node chứa Pod (cổng 10250).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kubelet đọc tệp</span><span class="lz-d">kubelet mở tệp log của container và trả nội dung — theo tài liệu, <strong>chỉ tệp log mới nhất</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Về terminal</span><span class="lz-d">Dòng chạy ngược lại theo cùng đường. Đứt một mắt (apiserver chết, kubelet không với tới) thì <code>kubectl logs</code> lỗi dù tệp vẫn nằm đó.</span></div>
</div>
<p>Hệ quả quan trọng: <strong>khi <code>kubectl</code> hỏng, tệp log vẫn còn trên node</strong>, và bạn đọc thẳng bằng <code>tail</code>. Đó là lý do bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> nhắc tới thư mục này. Cấu trúc thư mục (theo tài liệu và bài 10.3; kiểm bằng <code>ls</code> trên node của bạn):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/var/log/pods/</span><span class="lz-v">gốc: mọi log container của mọi Pod trên node này</span></div>
<div class="lz-layer"><span class="lz-k">&lt;namespace&gt;_&lt;tên-pod&gt;_&lt;uid&gt;/</span><span class="lz-v">một thư mục cho mỗi Pod; UID đổi khi Pod được tạo lại</span></div>
<div class="lz-layer"><span class="lz-k">&lt;tên-container&gt;/</span><span class="lz-v">một thư mục cho mỗi container trong Pod</span></div>
<div class="lz-layer"><span class="lz-k">0.log, 1.log, …</span><span class="lz-v">một tệp cho mỗi lần chạy (số lần khởi động lại); tệp xoay vòng được đổi tên kèm hậu tố thời gian (tên chính xác: xem <code>ls</code> trên node)</span></div>
</div>
<p>Ngoài ra, trên cụm thông thường còn có <code>/var/log/containers</code> chứa các <em>liên kết mềm</em> (symlink) tên dạng <code>&lt;pod&gt;_&lt;namespace&gt;_&lt;container&gt;-&lt;id&gt;.log</code> trỏ về tệp ở <code>/var/log/pods</code>; các trình thu log hay đọc thư mục này. Tài liệu Kubernetes chỉ cam kết <code>/var/log/pods</code>, nên đừng viết công cụ phụ thuộc cứng vào thư mục kia mà chưa kiểm trên node của bạn.</p>
<p>Chương trình dưới đây dựng một <strong>node giả</strong> trong <code>tmp/</code> — tệp và symlink thật trên hệ tệp của máy soạn, nhưng UID, ID container và nội dung dòng log là soạn tay — rồi đọc lại. Nó cho bạn thấy ba điều: cấu trúc thư mục, định dạng một dòng log, và vì sao <code>-p</code> đọc tệp khác.</p>
<div class="out">CHẠY THẬT trên hệ tệp, NỘI DUNG GIẢ — dựng node giả tại tmp/node-gia-10-5 (không phải node Kubernetes thật)

--- 1. Cây /var/log/pods trên node giả (tệp thật)
/var/log/pods/kube-system_kube-apiserver-cp1_u-0001/kube-apiserver/0.log  (103 byte)
/var/log/pods/labflow_labflow-api-0_u-0002/api/0.log  (151 byte)
/var/log/pods/labflow_labflow-api-0_u-0002/api/1.log  (212 byte)

--- 2. /var/log/containers: symlink trỏ về /var/log/pods (trình thu log hay đọc ở đây)
kube-apiserver-cp1_kube-system_kube-apiserver-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.log
    -&gt; /var/log/pods/kube-system_kube-apiserver-cp1_u-0001/kube-apiserver/0.log
labflow-api-0_labflow_api-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.log
    -&gt; /var/log/pods/labflow_labflow-api-0_u-0002/api/1.log
…
--- 4. "kubectl logs" và "kubectl logs -p" là hai tệp khác nhau (lần chạy hiện tại = số lớn nhất, lần trước = số nhỏ hơn)
restart count hiện có: 1 -&gt; logs đọc 1.log, logs -p đọc 0.log
…</div>
<p>Mỗi dòng trong tệp theo <strong>định dạng log CRI</strong> (CRI logging format — chuẩn mà runtime nào cũng phải ghi để kubelet đọc được): <code>&lt;thời gian&gt; &lt;stdout|stderr&gt; &lt;F|P&gt; &lt;nội dung&gt;</code>. Chữ <code>F</code> là dòng đầy đủ, <code>P</code> là một mảnh của dòng quá dài bị cắt (phải ghép các <code>P</code> với <code>F</code> cuối). Chương trình ghép lại ví dụ đó:</p>
<div class="out">…
--- 3. Đọc một tệp theo định dạng CRI: tách thời gian / luồng / cờ F-P, ghép dòng bị cắt (P rồi F)
# /var/log/pods/labflow_labflow-api-0_u-0002/api/0.log
  03:20:01.000 stdout {"level":"info","msg":"listening"}
  03:20:02.500 stderr Error: connect ECONNREFUSED db:5432
# /var/log/pods/labflow_labflow-api-0_u-0002/api/1.log
  03:21:11.000 stdout {"level":"info","msg":"listening"}
  03:21:12.000 stdout {"level":"warn","msg":"dong dai bi cat thanh hai manh"}
…</div>
<p>Hai điều về vòng đời, đều từ trang Logging Architecture. Khi container khởi động lại, kubelet mặc định giữ lại <strong>một</strong> container đã dừng cùng log của nó — nên <code>kubectl logs -p</code> chỉ cho bạn lần chạy ngay trước, không phải mười lần trước. Còn nếu Pod bị đuổi khỏi node (evict) thì mọi container của nó cùng log đi theo; Pod bị xoá cũng vậy. Đó là lý do <em>một Pod đã bị xoá không còn log để đọc</em> — muốn có lịch sử thì phải thu log ra ngoài cụm (mục 7 và phần "Ở công ty").</p>
<p><strong>Xoay vòng log (log rotation).</strong> Tệp log không thể lớn vô hạn. kubelet xoay chúng theo hai tham số của <code>KubeletConfiguration</code>: <code>containerLogMaxSize</code> (mặc định <code>10Mi</code>) và <code>containerLogMaxFiles</code> (mặc định <code>5</code>), tính năng ổn định từ Kubernetes 1.21; còn có <code>containerLogMaxWorkers</code> và <code>containerLogMonitorInterval</code> để chỉnh tốc độ xoay ở cụm có log rất nhiều (kiểm trang tham chiếu cấu hình kubelet). Mô phỏng dưới đây thu nhỏ tham số (1024 byte, 3 tệp) để bạn thấy được tác động, và <strong>bỏ qua</strong> chu kỳ kiểm tra của kubelet (trên thật, tệp có thể vượt cỡ một lúc), việc nén tệp cũ và xoay song song:</p>
<div class="out">…
--- 5. Xoay vòng (MÔ PHỎNG, thu nhỏ để nhìn thấy): containerLogMaxSize=1024 byte, containerLogMaxFiles=3
  0.log                    957 byte,  11 dòng
  0.log.20261211-040008   1032 byte,  12 dòng
  0.log.20261211-040009   1042 byte,  12 dòng
ứng dụng đã ghi 120 dòng; còn trên đĩa 35 dòng; "kubectl logs" chỉ thấy tệp hiện tại: 11 dòng; đã mất vĩnh viễn: 85 dòng

--- 6. Ước lượng đĩa tối đa cho log container (phép tính, KHÔNG phải đo): cỡ tệp × số tệp × số container
  mặc định 10Mi × 5 tệp = 50Mi mỗi container;  10 container trên một node =&gt; tối đa 500Mi (~0.49Gi)
  mặc định 10Mi × 5 tệp = 50Mi mỗi container;  30 container trên một node =&gt; tối đa 1500Mi (~1.46Gi)
  mặc định 10Mi × 5 tệp = 50Mi mỗi container; 110 container trên một node =&gt; tối đa 5500Mi (~5.37Gi)
  (giả định: mọi container ghi đầy cả 5 tệp; 110 = số pod tối đa mặc định mỗi node (kubelet maxPods), mỗi pod một container — tự thay số của bạn vào)</div>
<p><strong>Về tên tệp xoay vòng:</strong> hậu tố như <code>0.log.20261211-040008</code> trong output trên là do <em>mô phỏng tự đặt</em>, không phải định dạng bạn được hứa. Tên thật xem bằng <code>ls -l</code> trên node của bạn; tệp cũ cũng có thể đã bị nén và có đuôi <code>.gz</code> (bài chưa kiểm việc kubelet có nén hay không — đừng giả định, và dùng <code>zcat</code>/<code>zgrep</code> nếu thấy <code>.gz</code>).</p>
<p>Điều quan trọng nhất của bảng trên: ứng dụng ghi 120 dòng, <code>kubectl logs</code> chỉ thấy <strong>11 dòng</strong> (tệp hiện tại), đĩa còn 35 dòng, 85 dòng mất hẳn. Trang tài liệu nói đúng điều này bằng số thật: Pod ghi 40 MiB, kubelet xoay ở 10 MiB thì <code>kubectl logs</code> trả tối đa 10 MiB. Các tệp xoay cũ hơn vẫn nằm trên node cho tới khi bị đẩy ra — bạn đọc chúng trực tiếp bằng <code>ls</code>/<code>cat</code> trên node. Phép tính cuối là <strong>ước lượng</strong>: chặn trên của log container = cỡ tệp × số tệp × số container; với mặc định đó là 50Mi mỗi container. Bạn tự thay số container của node mình vào. Khi đĩa node đầy, kubelet đuổi Pod (<code>DiskPressure</code>, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>), nên log là một trong nhiều thứ dùng chung đĩa.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>kubectl logs</code> là toàn bộ lịch sử.</strong> Nó chỉ đọc tệp log mới nhất của lần chạy hiện tại (hoặc lần trước với <code>-p</code>). Một sự cố cách đây vài giờ trên Pod ồn ào có thể đã bị xoay ra khỏi tệp đó nhưng vẫn nằm ở tệp xoay trên node. Cách tránh: khi nghi ngờ, <code>ls -l</code> thư mục <code>/var/log/pods/…/&lt;container&gt;/</code> trên node để xem có tệp cũ không — và coi việc thu log ra kho ngoài là bắt buộc, không phải tuỳ chọn.</p></div>
<p><strong>Ai thu log ra ngoài?</strong> Kubernetes không có kho log của riêng nó (trang Logging Architecture nói rõ: cần một backend riêng để lưu, phân tích, truy vấn). Kiểu phổ biến nhất là một <em>agent thu log trên mỗi node</em> — chạy bằng DaemonSet (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>) — mount thư mục log của node, đọc tệp rồi đẩy tới kho trung tâm. Cách một agent (tiến trình thu thập chạy nền) như vậy làm việc đã dạy ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">Observability 2.3</a>; phía quản trị cụm bạn cần biết hai điều: agent đọc đúng thư mục nào, và nó phải theo kịp tốc độ xoay vòng (nhanh hơn tốc độ tệp bị đẩy ra).</p>

<h3>5. Log thành phần của cụm</h3>
<p>Theo trang System Logs/Logging Architecture, có hai loại thành phần: <strong>không chạy trong container</strong> (kubelet và container runtime) và <strong>chạy trong container</strong> (scheduler, controller-manager, apiserver — thường là Pod tĩnh, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>; etcd thường cũng là Pod tĩnh; kube-proxy thường là DaemonSet; CoreDNS là Deployment). Trên Linux có systemd, kubelet và runtime ghi vào <strong>journald</strong> (nhật ký của systemd; đọc bằng <code>journalctl -u kubelet</code> — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>); không có systemd thì ghi tệp <code>.log</code> trong <code>/var/log</code>. Các thành phần chạy trong container thì dùng đường của mục 4 — log của chúng nằm ở <code>/var/log/pods/kube-system_…</code>, và đọc được bằng <code>kubectl logs -n kube-system</code> khi apiserver sống, bằng <code>crictl logs</code> hoặc tệp khi không.</p>
<table>
<thead><tr><th>Thành phần</th><th>Loại</th><th>Đọc log ở đâu</th></tr></thead>
<tbody>
<tr><td>kubelet, containerd</td><td>ngoài container</td><td><code>journalctl -u kubelet</code>, <code>journalctl -u containerd</code> (hoặc <code>/var/log</code> nếu không systemd)</td></tr>
<tr><td>kube-apiserver, kube-scheduler, kube-controller-manager, etcd</td><td>Pod tĩnh</td><td><code>kubectl logs -n kube-system &lt;tên&gt;-&lt;tên-node&gt;</code>; hoặc <code>crictl logs</code>; hoặc tệp trong <code>/var/log/pods/kube-system_…</code></td></tr>
<tr><td>kube-proxy, CoreDNS, Pod CNI</td><td>DaemonSet / Deployment</td><td><code>kubectl logs -n kube-system -l k8s-app=…</code> (nhãn tuỳ cài đặt) hoặc tệp trên node</td></tr>
<tr><td>Nhật ký kiểm toán của apiserver</td><td>tệp do apiserver ghi</td><td>đường dẫn đặt bằng <code>--audit-log-path</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) — trả lời "ai làm gì", điều sự kiện không trả lời</td></tr>
</tbody>
</table>
<p>Các thành phần này ghi bằng thư viện <strong>klog</strong> theo định dạng văn bản quen thuộc. Một dòng: <code>E1211 03:10:22.481516       1 mau.go:123] "thông điệp" khoá="giá trị"</code> — chữ cái đầu là mức (<code>I</code> thông tin, <code>W</code> cảnh báo, <code>E</code> lỗi, <code>F</code> nghiêm trọng, thoát), rồi tháng-ngày, giờ, id luồng, <code>tệp:dòng</code> trong mã nguồn, dấu <code>]</code> và thông điệp. Trang System Logs cho ví dụ dạng này và còn mô tả một định dạng JSON (các trường như <code>ts</code>, <code>v</code>, <code>err</code>, <code>msg</code>). Chương trình sau đọc hai tệp mẫu soạn tay (nội dung dòng KHÔNG phải của thành phần thật):</p>
<div class="out">--- 1. Giải phẫu dòng klog: &lt;mức&gt;&lt;tháng&gt;&lt;ngày&gt; &lt;giờ&gt; &lt;id luồng&gt; &lt;tệp:dòng&gt;] &lt;thông điệp&gt;
Info    ngày 11/12 03:00:01 luồng=1 nguồn=mau.go:10 | "Khoi dong thanh phan mau" version="v0.0.0-mau"
Info    ngày 11/12 03:00:02 luồng=1 nguồn=mau.go:21 | "Da nap cau hinh" tep="/etc/mau/cfg.yaml"
Warning ngày 11/12 03:10:05 luồng=1 nguồn=mau.go:57 | "Phan hoi cham" thoiGian="2.4s" duongDan="/mau/a"
Error   ngày 11/12 03:10:22 luồng=1 nguồn=mau.go:123 | "Khong xep duoc pod" err="0/3 node dap ung" pod="labflow/labflow-api-0"
Error   ngày 11/12 03:10:52 luồng=1 nguồn=mau.go:123 | "Khong xep duoc pod" err="0/3 node dap ung" pod="labflow/labflow-api-0"
Info    ngày 11/12 03:11:00 luồng=1 nguồn=mau.go:77 | "Pod duoc xep" pod="labflow/labflow-web-1" node="w1"
Fatal   ngày 11/12 03:15:00 luồng=1 nguồn=mau.go:900 | "Mat ket noi kho du lieu, thoat"
…
--- 3. Chỉ lấy E và F, và gom các dòng lỗi giống nhau
x2  "Khong xep duoc pod" err="N/N node dap ung" pod="labflow/labflow-api-N"
x1  "Mat ket noi kho du lieu, thoat"
…
--- 4. Cùng loại thông tin ở định dạng JSON (mỗi dòng một đối tượng; trường: ts, caller, msg, v, ... )
ts=2026-12-11T03:10:22.481Z v=0 msg=Khong xep duoc pod pod=labflow/labflow-api-0 err=0/3 node dap ung
ts=2026-12-11T03:10:22.490Z v=2 msg=Pod duoc xep pod=labflow/labflow-web-1
…</div>
<p>Trang tài liệu cảnh báo hai điều đáng nhớ: <strong>nội dung và định dạng dòng log không nằm trong cam kết ổn định API</strong> — có thể đổi giữa các bản; và không phải dòng nào cũng đúng mẫu (lúc khởi động, thông điệp nhiều dòng, dòng cũ chưa chuyển sang kiểu có cấu trúc). Hệ quả thực tế: dùng log để <em>điều tra</em> thì tốt, nhưng đừng dựng <em>cảnh báo</em> trên một biểu thức chính quy khớp câu chữ; hãy cảnh báo trên chỉ số (mục 7). Cờ <code>-v</code> điều khiển mức chi tiết: <code>0</code> chỉ sự kiện nghiêm trọng, số lớn hơn cho thêm dòng ít quan trọng hơn. Với Pod tĩnh bạn thêm cờ vào <code>command</code> trong manifest (kubelet dựng lại Pod, như 10.3); với kubelet có trường <code>logging.verbosity</code> trong cấu hình. Nhớ trả lại mức cũ: log chi tiết phình rất nhanh và có thể chứa nội dung request.</p>
<p>Một mẹo cho chính <code>kubectl</code>: thêm <code>-v=6</code> thì kubectl in ra từng lời gọi HTTP tới apiserver (<code>-v=8</code> in cả nội dung request) — hữu ích để thấy <em>kubectl đang hỏi URL nào</em> khi nó "treo".</p>
<p><strong>Đọc log của node qua apiserver (không cần SSH).</strong> Khi <code>kubectl</code> còn dùng được nhưng bạn không vào được node, apiserver có thể chuyển yêu cầu tới kubelet qua tài nguyên con <code>nodes/proxy</code>: <code>kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/logs/</code> liệt kê thư mục <code>/var/log</code> của node, và nối thêm tên tệp (ví dụ <code>/proxy/logs/pods/…</code>) để đọc một tệp. Cần quyền trên <code>nodes/proxy</code> (admin có; tài khoản hẹp thì thường không). Lưu ý: trên node có systemd, log kubelet nằm ở journald chứ không phải tệp trong <code>/var/log</code>, nên đường này <em>không</em> thay <code>journalctl -u kubelet</code>; bản kubelet mới còn có tính năng "log query" (mặc định tắt, cần bật — xem mục Log query ở trang System Logs) để hỏi journald qua cùng đường. Đề CKA hay yêu cầu "lưu log ra tệp", nên nhớ ba dạng: <code>kubectl logs … &gt; tệp</code>, <code>crictl logs … &gt; tệp</code>, và đường <code>--raw</code> trên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc <code>journalctl -u kubelet</code> cho lỗi của control plane.</strong> kubelet chỉ ghi chuyện của chính nó (và cả những lần nó dựng lại Pod tĩnh). Lỗi bên trong apiserver hay etcd nằm ở log của <em>container</em> của chúng, không phải journald của kubelet. Cách tránh: nhớ hai nhóm ở bảng — "ngoài container → journald", "trong container → tệp/crictl".</p></div>

<h3>6. <code>kubectl top</code> và metrics-server: mức dùng thực tế, không phải mức đặt chỗ</h3>
<p>Cụm kubeadm mới dựng <strong>không có</strong> <code>kubectl top</code> chạy được: lệnh cần một add-on tên <strong>metrics-server</strong> (máy chủ chỉ số: gom số liệu CPU/bộ nhớ tức thời). Đường đi của số liệu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubelet</span><span class="lz-d">Mỗi node có số liệu tài nguyên của từng container (kubelet lấy từ runtime/cAdvisor) và phát ở một điểm cuối của nó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">metrics-server</span><span class="lz-d">Một Deployment trong <code>kube-system</code>, mặc định thu từ mọi kubelet khoảng mỗi 15 giây, giữ trong bộ nhớ — không có lịch sử.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lớp gộp API (aggregation layer)</span><span class="lz-d">APIService <code>v1beta1.metrics.k8s.io</code> bảo apiserver chuyển các yêu cầu <code>metrics.k8s.io</code> sang metrics-server.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Người dùng</span><span class="lz-d"><code>kubectl top node/pod</code> và HPA đọc API đó (HPA đã học ở kubernetes).</span></div>
</div>
<p>Theo README của metrics-server (đọc 11/12/2026), nó cần: apiserver bật lớp gộp API (kubeadm mặc định bật; chứng chỉ front-proxy ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> phục vụ việc này); node bật xác thực/phân quyền Webhook; <strong>chứng chỉ phục vụ của kubelet phải được CA của cụm ký</strong> — hoặc tắt kiểm chứng chỉ bằng cờ <code>--kubelet-insecure-tls</code>; runtime có số liệu container; và mạng thông cả hai chiều (apiserver tới Pod metrics-server, metrics-server tới cổng 10250 của mọi kubelet). Cài bằng một manifest hoặc Helm chart (cách ghim phiên bản add-on: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>). Ngay README cũng ghi: nó <em>không</em> phải nguồn chính xác cho mức dùng tài nguyên, và không thay một hệ thống giám sát đầy đủ.</p>
<p>Vì sao điều kiện chứng chỉ kubelet hay làm hỏng cài đặt trên lab? Kubeadm dựng kubelet với chứng chỉ phục vụ tự sinh, không do CA cụm ký — nên metrics-server từ chối kết nối, <code>kubectl top</code> lỗi, dù Pod metrics-server vẫn <code>Running</code>. Bản vá cho <strong>lab</strong> là thêm <code>--kubelet-insecure-tls</code> vào <code>args</code>; ở môi trường thật bạn cấu hình để kubelet có chứng chỉ do CA cụm ký (liên quan tới xin chứng chỉ qua CSR ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>). Tệp <code>va-metrics-server.json</code> là bản vá dạng JSON Patch đó (đọc lại bằng <code>JSON.parse</code>, chưa áp vào cụm nào — dòng cuối của output dưới).</p>
<pre><code class="language-bash"># cài metrics-server từ manifest chính thức (README của dự án; mạng ra ngoài, trên cụm lab của bạn)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl -n kube-system rollout status deploy/metrics-server
# APIService phải báo Available=True thì kubectl top mới chạy
kubectl get apiservice v1beta1.metrics.k8s.io
# CHỈ CHO LAB (kubelet dùng chứng chỉ tự ký): thêm cờ bỏ kiểm chứng chỉ kubelet
kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl -n kube-system rollout status deploy/metrics-server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau khi cài, Deployment <code>metrics-server</code> trong <code>kube-system</code> có Pod <code>Running</code>; <code>kubectl get apiservice v1beta1.metrics.k8s.io</code> cho cột <code>AVAILABLE</code> là <code>True</code> (có thể phải chờ vài lần thu thập 15 giây). Nếu <code>AVAILABLE</code> là <code>False</code> hoặc <code>kubectl top</code> báo kiểu "Metrics API not available" (chữ có thể khác theo phiên bản), đọc <code>kubectl -n kube-system logs deploy/metrics-server --tail 20</code> — lỗi x509 liên quan chứng chỉ kubelet thì áp bản vá lab. Đạt khi: <code>kubectl top node</code> in một bảng có cột CPU và bộ nhớ cho cả ba node.</p></div>
<p>Giờ tới phần dễ gây hiểu lầm nhất. <code>kubectl top</code> cho <strong>mức dùng</strong> (CPU tính bằng <em>millicore</em> — <code>250m</code> là một phần tư lõi; bộ nhớ gần với "working set", tức phần đang dùng thật). Còn bộ lập lịch (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>) chỉ nhìn <strong><code>requests</code></strong> — phần Pod xin đặt chỗ — so với <em>allocatable</em> của node (phần tài nguyên node cho phép Pod đặt chỗ). Hai con số này có thể cách xa nhau. Mô phỏng đọc <code>so-lieu-top.yaml</code> (số soạn tay), đổi đơn vị như API <code>metrics.k8s.io</code> trả (nanocore → millicore, Ki → Mi), rồi cho một Pod mới xin 400m. Nó giữ quy tắc lọc theo requests và taint control-plane, <strong>bỏ qua</strong> mọi tiêu chí lọc khác:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kubectl top = mức dùng thực tế (metrics.k8s.io); bộ lập lịch = requests. Dữ liệu soạn tay.

--- 1. Dạng "kubectl top pod -A": đổi nanocore -&gt; millicore, Ki -&gt; Mi
NAMESPACE    NAME                  CPU(cores)  MEMORY(bytes)
labflow      labflow-web-0         130m        225Mi
labflow      labflow-api-0         60m         176Mi
kube-system  kube-apiserver-cp1    52m         402Mi
labflow      labflow-api-1         45m         171Mi
kube-system  etcd-cp1              18m         94Mi
…
--- 2. Cùng node, hai con số khác nhau: DÙNG THỰC TẾ (top) và ĐÃ ĐẶT CHỖ (requests, thứ mà describe node gọi là Allocated resources)
NODE  CPU-dung  CPU-requests  CPU-allocatable  | requests/allocatable | dung/allocatable
cp1        70m          350m            2000m  |                  18% | 4%
w1        105m         1800m            2000m  |                  90% | 5%
w2        130m          200m            2000m  |                  10% | 7%

--- 3. Pod mới xin 400m CPU: bộ lập lịch chỉ nhìn requests
cp1   còn trống theo requests: 1650m -&gt; bị loại: taint control-plane (Pod không có toleration)
w1    còn trống theo requests:  200m -&gt; Insufficient cpu (bị loại)
w2    còn trống theo requests: 1800m -&gt; ĐỦ chỗ
=&gt; có thể xếp vào: w2
Ghi nhớ: node w1 dùng thực tế rất ít CPU nhưng đã đặt chỗ gần hết; "kubectl top" thấp KHÔNG có nghĩa là xếp thêm được.
…
--- 4. Tệp va-metrics-server.json (JSON patch cho LAB — thêm cờ vào args của container đầu tiên)
op=add path=/spec/template/spec/containers/0/args/- value=--kubelet-insecure-tls</div>
<p>Node <code>w1</code> chỉ dùng <strong>5%</strong> CPU thật nhưng đã đặt chỗ <strong>90%</strong> — bộ lập lịch loại nó với lý do <code>Insufficient cpu</code>. Nhìn <code>kubectl top</code> thấp rồi đoán "còn nhiều chỗ" là sai; câu hỏi đúng là <em>"allocatable trừ tổng requests còn bao nhiêu"</em>, và <code>kubectl describe node</code> có mục <em>Allocated resources</em> trả lời đúng câu đó. Ngược lại một Pod xin ít nhưng dùng nhiều thì <code>top</code> cao mà bộ lập lịch không biết — vì vậy <code>requests</code> trung thực (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a>) quan trọng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>kubectl top</code> để trả lời "node còn chỗ không?" hoặc để cảnh báo.</strong> <code>top</code> là ảnh chụp tức thời, không lịch sử, và không nói gì về đặt chỗ. Hai việc đó cần <code>describe node</code> (đặt chỗ) và Prometheus (lịch sử, cảnh báo). Cách tránh: ghi vào sổ tay của bạn hai lệnh đi cặp — <code>kubectl top node</code> và <code>kubectl describe node | grep -A8 "Allocated resources"</code> — và đọc cả hai.</p></div>

<h3>7. <code>/metrics</code> của từng thành phần, Prometheus và Grafana (nhắc)</h3>
<p>Ngoài metrics-server, mỗi thành phần của cụm còn phát một điểm cuối <code>/metrics</code> theo định dạng văn bản của Prometheus (xem trang System Metrics): kube-apiserver (cổng 6443), kube-scheduler (10259), kube-controller-manager (10257), kubelet (10250), etcd (cổng metrics riêng của nó) — các cổng theo trang Ports and Protocols. <strong>Hai điều người mới hay vấp:</strong> (a) kubeadm mặc định để scheduler và controller-manager nghe ở <code>127.0.0.1</code> (cờ <code>--bind-address=127.0.0.1</code> trong manifest Pod tĩnh), nên Prometheus chạy ngoài Pod/ngoài node không với tới được cho tới khi bạn đổi cờ đó (và cân nhắc rủi ro mở cổng ra mạng node); (b) các cổng này đòi xác thực — gọi không kèm token sẽ nhận 401 hoặc 403; nơi cạo cần một ServiceAccount có ClusterRole với <code>nonResourceURLs: ["/metrics"]</code> và <code>verbs: ["get"]</code>. Tự thử trên <code>cp1</code>: <code>curl -k https://127.0.0.1:10259/metrics</code> (không token) thường trả 401/403 (chưa chạy trong bài — kiểm trên cụm của bạn); còn <code>kubectl get --raw /metrics</code> với quyền admin đọc được chỉ số apiserver. Một lần đọc chỉ là <em>ảnh chụp</em>; ý nghĩa nằm ở <em>độ thay đổi</em>. Chương trình sau đọc hai lần "cạo" mẫu (số soạn tay, tên chỉ số có thật) cách nhau 15 giây, tính tốc độ của <strong>counter</strong> (chỉ tăng) và đọc <strong>gauge</strong> (lên xuống):</p>
<div class="out">--- Hai lần cạo cách nhau 15 giây (dữ liệu mẫu). Counter -&gt; tốc độ = (sau - trước) / 15; gauge -&gt; đọc thẳng giá trị mới
counter apiserver_request_total{verb="GET",resource="pods",code="200"} +300 =&gt; 20.00/s
counter apiserver_request_total{verb="GET",resource="pods",code="500"} + 30 =&gt; 2.00/s
counter apiserver_request_total{verb="POST",resource="pods",code="201"} + 30 =&gt; 2.00/s
counter apiserver_request_total{verb="POST",resource="pods",code="500"} + 15 =&gt; 1.00/s
gauge   workqueue_depth{name="deployment"}                             2 -&gt; 7
gauge   process_resident_memory_bytes                                  428000000 -&gt; 431000000

tỉ lệ lỗi 5xx trong 15 giây đó = 45/375 = 12.0%  (một lần cạo duy nhất không cho bạn con số này)
…</div>
<p>Việc lặp lại phép cạo này theo lịch, lưu chuỗi thời gian và vẽ biểu đồ chính là việc của <strong>Prometheus</strong> (lưu và truy vấn) và <strong>Grafana</strong> (vẽ biểu đồ, bảng điều khiển). Triển khai chúng trên cụm sẽ học kỹ ở bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">kubernetes 9.2 — Log và chỉ số: Prometheus và Grafana</a> (đang soạn). Khái niệm bốn loại chỉ số và nhãn đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-1-bon-loai-chi-so">Observability 4.1</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>. Với <em>quản trị viên</em>, những thứ đáng canh (kiểm tên chính xác ở trang Kubernetes Metrics Reference của phiên bản bạn): tốc độ lỗi 5xx của apiserver, độ sâu hàng đợi của controller, kích thước CSDL và đổi leader của etcd (bài 4.4), áp lực đĩa của node, và <strong>thời hạn chứng chỉ</strong> — apiserver có chỉ số riêng về hạn chứng chỉ client, giúp cảnh báo trước khi chứng chỉ cụm hết hạn một năm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</p>

<h3>8. Hai chuyện có thật — và góc kẻ xấu</h3>
<p><strong>Đĩa đầy trên chính cuongthai.com (18/08/2026).</strong> Một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB lúc build Next.js; và cache build từng phình 7,6 GB ngay trên đĩa chứa PostgreSQL (hai chuyện đúng như ghi trong tài liệu vận hành của cuongthai.com). Trên cụm, node cũng chỉ có <em>một</em> đĩa dùng chung cho ảnh, log container, <code>emptyDir</code>, log hệ thống. Log container có chặn trên (cỡ tệp × số tệp), nhưng log của thành phần không xoay vòng (hoặc journald không giới hạn) thì không. Bài học: biết <em>ai</em> ăn đĩa trước khi đĩa đầy, và để cảnh báo đĩa của node chạy từ trước (mục 7).</p>
<p><strong>Góc kẻ xấu: bằng chứng tự biến mất.</strong> Kẻ xấu không cần xoá gì — chỉ cần chờ. Sự kiện hết hạn sau khoảng một giờ; Pod bị xoá thì log đi theo; log xoay vòng đẩy dòng cũ ra. Ai có quyền trên node (root) còn xoá thẳng được tệp ở <code>/var/log</code>. Mặt khác, <strong>log chứa bí mật</strong>: token, đường dẫn, dữ liệu cá nhân trong thông điệp lỗi. Vì thế quyền đọc log là quyền nhạy cảm: <code>pods/log</code> là tài nguyên con RBAC riêng (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>), cấp theo namespace chứ không cấp rộng; kubelet API còn có đường <code>/logs/</code> riêng để đọc log hệ thống trên node.</p>
<table>
<thead><tr><th>Mối đe doạ</th><th>Cơ chế chặn được</th><th>Cơ chế KHÔNG chặn được</th></tr></thead>
<tbody>
<tr><td>Người không được phép đọc log Pod</td><td>RBAC không cấp <code>pods/log</code>; tách namespace</td><td>Người đã là root trên node đọc tệp thẳng</td></tr>
<tr><td>Bằng chứng mất do hết hạn/xoay vòng</td><td>Thu log + sự kiện ra kho ngoài cụm, theo thời gian thực</td><td>Việc cụm tự xoá — chỉ giảm thiểu, không ngăn</td></tr>
<tr><td>Ai đó đổi cấu hình rồi xoá dấu vết</td><td>Audit log gửi ra ngoài (5.5), quyền admin hạn chế</td><td>Audit chỉ có nếu bạn đã bật từ trước</td></tr>
</tbody>
</table>
<p>Danh mục sự cố do chính các đội kể lại có ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — đọc vài vụ và để ý: nhiều vụ chỉ kể lại được vì đội đó <em>có</em> log và chỉ số lúc đó.</p>

<h3>9. Chạy thử từng bước (trên 3 máy ảo của bạn)</h3>
<p>Cần cụm dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (máy <code>cp1</code>, <code>w1</code>, <code>w2</code>, đã có kubeadm). Phần Node nằm trong <code>chay/cka-10-5-log-chi-so-cum/</code> (00–05): <code>02</code>, <code>03</code>, <code>05</code> không cần gói nào; <code>01</code> và <code>04</code> cần <code>js-yaml</code> (<code>npm install js-yaml@4</code> trong thư mục chạy); <code>00</code> cần <code>kubectl</code>. Chạy một chương trình: <code>node chay/cka-10-5-log-chi-so-cum/02-cay-log-node.mjs</code>.</p>
<p><strong>Bước A — sự kiện và hạn sống.</strong></p>
<pre><code class="language-bash"># tạo một Pod hỏng có chủ đích (ảnh không tồn tại)
kubectl create namespace log105
kubectl -n log105 run hong --image=registry.invalid/khong-co:1.0
sleep 20
kubectl events -n log105 --for pod/hong
kubectl -n log105 get events --sort-by=.lastTimestamp
# trên cp1: --event-ttl có đặt tay không? (không có dòng nào = đang dùng mặc định)
sudo grep -e '--event-ttl' /etc/kubernetes/manifests/kube-apiserver.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trong vài chục giây, <code>kubectl events</code> liệt kê các sự kiện của Pod <code>hong</code> theo thời gian — loại <code>Normal</code> (<code>Scheduled</code>, <code>Pulling</code>) rồi <code>Warning</code> (<code>Failed</code> về việc kéo ảnh, rồi <code>BackOff</code>), cột <code>REASON</code> và <code>MESSAGE</code> nói không kéo được ảnh. Lệnh <code>grep</code> trên <code>cp1</code> không in gì nếu kubeadm không đặt <code>event-ttl</code> (tức là mặc định 1 giờ), hoặc in một dòng nếu bạn đã đặt như bài 2.4. Đạt khi: bạn đọc được lý do Pod hỏng từ sự kiện và biết cụm của bạn đang dùng hạn sống nào.</p></div>
<p><strong>Bước B — log container nằm đâu trên node.</strong> Tìm node chứa một Pod hệ thống, rồi vào node đó.</p>
<pre><code class="language-bash"># trên máy có kubectl: Pod nào của kube-system, ở node nào
kubectl -n kube-system get pods -o wide | head -n 8
kubectl -n kube-system logs kube-apiserver-cp1 --tail 3
# trên cp1:
sudo ls /var/log/pods
sudo ls /var/log/pods/kube-system_kube-apiserver-cp1_*/kube-apiserver/
sudo ls -l /var/log/containers | head -n 5
F=$(sudo sh -c 'ls -t /var/log/pods/kube-system_kube-apiserver-cp1_*/kube-apiserver/*.log | head -n 1')
sudo tail -n 3 "$F"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl logs</code> in vài dòng log của apiserver; trên <code>cp1</code>, <code>ls /var/log/pods</code> liệt kê các thư mục dạng <code>&lt;namespace&gt;_&lt;pod&gt;_&lt;uid&gt;</code>, trong đó có thư mục <code>kube-system_kube-apiserver-cp1_…</code> với thư mục con <code>kube-apiserver</code> chứa các tệp <code>0.log</code>… (số tệp bằng số lần container đã khởi động lại cộng một). <code>tail</code> in các dòng bắt đầu bằng thời gian, rồi <code>stderr</code> hoặc <code>stdout</code>, rồi <code>F</code> — đúng định dạng CRI ở mục 4; nội dung sau đó trùng với <code>kubectl logs</code>. Nếu <code>/var/log/containers</code> có các liên kết mềm, ghi nhận thư mục đó (nếu không có, ghi lại — đó là điều đáng biết về bản cài của bạn). Đạt khi: bạn chỉ ra được tệp log của một Pod và thấy nó khớp với <code>kubectl logs</code>.</p></div>
<p><strong>Bước C — log thành phần và cấu hình xoay vòng.</strong></p>
<pre><code class="language-bash"># trên cp1 hoặc một worker
sudo journalctl -u kubelet --since "10 min ago" -p warning --no-pager | tail -n 10
sudo journalctl -u containerd --since "10 min ago" --no-pager | tail -n 5
# cấu hình xoay vòng: không có dòng nào = đang dùng mặc định 10Mi và 5 tệp
sudo grep -E 'containerLog' /var/lib/kubelet/config.yaml
# thử kubectl với -v=6 để thấy các lời gọi HTTP
kubectl get nodes -v=6 2&gt;&amp;1 | head -n 6</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>journalctl</code> có thể in ít hoặc không dòng nào nếu cụm khoẻ (đó là tin tốt, không phải lỗi); các dòng nếu có bắt đầu bằng ngày giờ, tên máy, <code>kubelet[…]</code> hoặc <code>containerd[…]</code>. <code>grep</code> không in gì nghĩa là kubeadm chưa đặt <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code> nên kubelet dùng mặc định 10Mi và 5 (hoặc in giá trị bạn đã đặt ở bài 2.4). Lệnh cuối in các dòng bắt đầu bằng chữ <code>I</code> và một thời gian, chứa lời gọi <code>GET</code> tới URL của apiserver và mã trạng thái. Đạt khi: bạn ghi được cặp giá trị xoay vòng đang hiệu lực.</p></div>
<p><strong>Bước D — chỉ số: metrics-server, <code>top</code> và <code>/metrics</code> thô.</strong> Cài metrics-server như ở mục 6, rồi:</p>
<pre><code class="language-bash">kubectl top node
kubectl top pod -A --sort-by=memory | head -n 6
kubectl describe node w1 | grep -A8 "Allocated resources"
# điểm cuối sức khoẻ và chỉ số thô của apiserver (cần quyền cluster-admin)
kubectl get --raw '/readyz?verbose' | tail -n 4
kubectl get --raw /metrics | grep '^apiserver_request_total' | head -n 3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl top node</code> in bảng có cột <code>CPU(cores)</code>, <code>CPU(%)</code> (hoặc tương đương), <code>MEMORY(bytes)</code> cho từng node; <code>top pod</code> liệt kê Pod theo mức bộ nhớ giảm dần. <code>describe node</code> cho mục <em>Allocated resources</em> với tổng <code>requests</code> và <code>limits</code> — con số này <em>khác</em> với <code>top</code>. <code>/readyz?verbose</code> in danh sách kiểm tra, dòng cuối nói <code>readyz check passed</code> khi apiserver sẵn sàng; <code>/metrics</code> in các dòng dạng <code>apiserver_request_total{…} &lt;số&gt;</code>. Đạt khi: bạn so được hai con số (đặt chỗ vs mức dùng) của cùng một node và giải thích vì sao khác.</p></div>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p><strong>Tác vụ 1 (khoảng 5 phút).</strong> Trong namespace <code>labflow</code> có Pod hỏng. Lưu các sự kiện loại <code>Warning</code> của namespace đó, xếp theo thời gian, vào <code>/tmp/warn-labflow.txt</code>; lưu <em>lý do</em> (reason) của sự kiện mới nhất vào <code>/tmp/ly-do.txt</code>.</p>
<pre><code class="language-bash">kubectl get events -n labflow --field-selector type=Warning --sort-by=.lastTimestamp &gt; /tmp/warn-labflow.txt
kubectl get events -n labflow --field-selector type=Warning --sort-by=.lastTimestamp -o jsonpath='{.items[-1:].reason}' &gt; /tmp/ly-do.txt
cat /tmp/ly-do.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> tệp đầu có tiêu đề cột và các dòng <code>Warning</code> theo thời gian; tệp thứ hai chứa đúng một từ (như <code>BackOff</code> hay <code>FailedScheduling</code>) trùng với dòng cuối của tệp đầu. Đạt khi: hai tệp đúng nội dung và không có dòng <code>Normal</code> nào.</p></div>
<p><strong>Tác vụ 2 (khoảng 8 phút).</strong> Bạn đang ở trên <code>cp1</code> qua SSH; <code>kubectl</code> không trả lời. Lấy 20 dòng cuối log của container <code>kube-apiserver</code> mà <strong>không dùng kubectl</strong>, lưu vào <code>/tmp/apiserver-20.txt</code>.</p>
<pre><code class="language-bash"># cách 1: qua runtime
ID=$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)
sudo crictl logs --tail 20 "$ID" &gt; /tmp/apiserver-20.txt 2&gt;&amp;1
# cách 2: đọc tệp mà kubelet quản lý
F=$(sudo sh -c 'ls -t /var/log/pods/kube-system_kube-apiserver-*/kube-apiserver/*.log | head -n 1')
sudo tail -n 20 "$F" &gt; /tmp/apiserver-20.txt
wc -l /tmp/apiserver-20.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>crictl ps -a --name kube-apiserver -q</code> in một hay nhiều ID container (container mới nhất ở đầu); <code>wc -l</code> báo 20 dòng. Hai cách cho nội dung tương đương; cách 2 giữ thêm tiền tố thời gian/luồng/cờ của định dạng CRI. Đạt khi: tệp có 20 dòng log của apiserver, không phải thông báo lỗi.</p></div>
<p><strong>Tác vụ 3 (khoảng 6 phút).</strong> Vừa cài metrics-server trên cụm lab, <code>kubectl top node</code> báo Metrics API chưa sẵn sàng. Tìm nguyên nhân, sửa (cụm lab, kubelet dùng chứng chỉ tự ký), rồi ghi tên node dùng nhiều bộ nhớ nhất vào <code>/tmp/top.txt</code>.</p>
<pre><code class="language-bash">kubectl get apiservice v1beta1.metrics.k8s.io
kubectl -n kube-system logs deploy/metrics-server --tail 20
kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl -n kube-system rollout status deploy/metrics-server
kubectl top node --sort-by=memory --no-headers | head -n 1 | awk '{print $1}' &gt; /tmp/top.txt
cat /tmp/top.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trước bản vá, <code>AVAILABLE</code> là <code>False</code> và log của metrics-server có lỗi kiểu x509 về chứng chỉ của kubelet; sau bản vá và khi Deployment chạy xong, <code>kubectl top node</code> in được bảng (chờ vài chục giây nếu bảng chưa có số). Đạt khi: <code>/tmp/top.txt</code> chứa đúng một tên node. Lưu ý ở môi trường thật không dùng <code>--kubelet-insecure-tls</code>.</p></div>

<p><strong>Tác vụ 4 (khoảng 6 phút).</strong> Cho Pod <code>labflow-api-0</code> (container <code>api</code>, nhãn <code>app=labflow-api</code>) trong namespace <code>labflow</code> đã khởi động lại vài lần. Lưu (a) log lần chạy <em>trước</em> của container vào <code>/tmp/prev.log</code>, (b) danh sách tệp log trên node <code>w1</code> vào <code>/tmp/node-logs.txt</code> mà không SSH, (c) mức dùng CPU/bộ nhớ <em>theo từng container</em> của các Pod có nhãn đó vào <code>/tmp/top-ct.txt</code>.</p>
<pre><code class="language-bash">kubectl logs labflow-api-0 -n labflow -c api --previous &gt; /tmp/prev.log
kubectl get --raw /api/v1/nodes/w1/proxy/logs/ &gt; /tmp/node-logs.txt
kubectl top pod -n labflow --containers -l app=labflow-api &gt; /tmp/top-ct.txt
wc -l /tmp/prev.log /tmp/node-logs.txt /tmp/top-ct.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>--previous</code> chỉ chạy được nếu container đã khởi động lại (chưa thì kubectl báo không có container đã dừng trước đó); tệp thứ hai là danh sách thư mục thô (thường dạng HTML, có <code>pods/</code>, <code>containers/</code>); tệp thứ ba có các cột <code>POD</code>, <code>NAME</code> (tên container), <code>CPU(cores)</code>, <code>MEMORY(bytes)</code> và cần metrics-server (tác vụ 3). Đạt khi: cả ba tệp không rỗng và không chứa thông báo lỗi.</p></div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Compose trên một VPS, nên mỗi mục của bài có một phiên bản nhỏ hơn: <code>docker logs</code> đọc log container (với driver mặc định <code>json-file</code>, kèm tuỳ chọn <code>max-size</code>/<code>max-file</code> để xoay vòng — <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>); khi deploy <em>tráo container</em>, log của container cũ đi theo container đó — giống Pod bị xoá. <code>docker stats</code> là bản "tức thời" của <code>kubectl top</code>. Ở đó không có Event (cụm không có để mất), không cần metrics-server, và chỉ một đĩa nên "ai ăn đĩa" dễ tra. Khi nào mới cần bộ máy của bài này: khi có <em>nhiều node</em>, Pod di chuyển giữa chúng, và log của một dịch vụ rải ở nhiều nơi — lúc đó thu log tập trung, canh sự kiện, chạy Prometheus là điều kiện để điều tra được. Một VPS + <code>docker logs</code> có xoay vòng + một cảnh báo đĩa vẫn đủ cho đến lúc đó.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host (ngân hàng, khách doanh nghiệp):</strong> agent thu log chạy bằng DaemonSet đẩy log container, log hệ thống và <em>audit log</em> ra kho trung tâm; thời gian giữ theo quy định của khách (định tính — hợp đồng nói bao lâu). Có bộ thu sự kiện đẩy Event ra kho, vì chỉ một giờ không đủ cho báo cáo sự cố. <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code> nằm trong tệp cấu hình kubeadm đưa vào Git (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>).</li>
<li><strong>Chỉ số:</strong> metrics-server là add-on ghim phiên bản, nâng cấp cùng nhịp với cụm (11.1); Prometheus + Grafana làm phần lịch sử và cảnh báo: đĩa node, etcd, apiserver, thời hạn chứng chỉ, Pod không xếp được. Cảnh báo dựa trên chỉ số, không dựa trên câu chữ của log.</li>
<li><strong>Quy trình:</strong> runbook "vào ca muộn: chụp sự kiện trước, rồi log, rồi mới sửa", dán output vào ticket ngay; quyền đọc log theo namespace; change request trước khi đổi mức chi tiết của control plane.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> control plane do nhà cung cấp lo nên bạn <em>không</em> đọc <code>/var/log/pods</code> của apiserver; thường phải bật tuỳ chọn xuất log control plane sang dịch vụ log của nhà cung cấp (kiểm tài liệu của từng nhà). Log container, sự kiện, metrics-server, Prometheus vẫn là việc của đội bạn.</li>
<li><strong>Intern DevOps tuần đầu:</strong> thường được giao đọc log và sự kiện, chạy <code>kubectl top</code>, và <em>chụp bằng chứng vào ticket</em>; hiếm khi được sửa cấu hình control plane. Biết bài này giúp bạn khỏi nói câu "lúc tôi vào thì chẳng còn gì".</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Pod chết từ hôm qua, hôm nay <code>get events</code> không có gì. Vì sao, và log ở đâu?"</strong> Mẫu: sự kiện chỉ giữ khoảng một giờ theo mặc định (<code>--event-ttl</code>); log container nằm trong tệp trên node (<code>/var/log/pods</code>), đọc bằng <code>kubectl logs</code> (và <code>-p</code> cho lần trước); nếu Pod đã bị xoá thì log đi theo — cần thu log ra ngoài. Đào sâu: <em>"Vì sao Kubernetes không giữ sự kiện lâu hơn?"</em> — vì chúng nằm trong etcd, ghi liên tục; giữ lâu làm etcd phình. Lỗi hay gặp: nói "sự kiện lưu vĩnh viễn".</p>
<p><strong>Cấp 1–2 năm — "<code>kubectl top node</code> báo Metrics API not available. Bạn điều tra thế nào?"</strong> Mẫu: metrics-server có chạy không; APIService <code>v1beta1.metrics.k8s.io</code> có Available không; log metrics-server (x509 từ chứng chỉ kubelet?); mạng tới cổng 10250; ở lab thêm <code>--kubelet-insecure-tls</code>. Đào sâu: <em>"<code>top</code> thấp thì xếp thêm Pod được chưa?"</em> — chưa chắc, bộ lập lịch nhìn <code>requests</code>. Lỗi hay gặp: cài đi cài lại mà không đọc log.</p>
<p><strong>Cấp 2–3 năm — "Container vẫn chạy nhưng <code>kubectl logs</code> lỗi. Còn cách nào xem log, và vì sao <code>kubectl logs</code> hỏng?"</strong> Mẫu: <code>kubectl logs</code> đi apiserver → kubelet (10250) → đọc tệp; hỏng ở mắt nào (mạng, chứng chỉ kubelet, kubelet chết) thì tệp vẫn còn; xuống node đọc <code>crictl logs</code> hoặc tệp trong <code>/var/log/pods</code>. Đào sâu: <em>"Ai ghi tệp đó?"</em> — runtime theo định dạng CRI, kubelet lo xoay vòng. Lỗi hay gặp: nghĩ log nằm "trong apiserver".</p>
<p><strong>Cấp 3+ năm — "Thiết kế log và giám sát cho cụm tự host 200 node. Cái gì dễ vỡ?"</strong> Mẫu: agent log DaemonSet đọc <code>/var/log/pods</code> đẩy ra ngoài; chặn trên đĩa node bằng tham số xoay vòng; bộ thu sự kiện; Prometheus cho thành phần (etcd, apiserver, scheduler, kubelet) và cảnh báo hạn chứng chỉ, đĩa; audit log riêng; metrics-server cho HPA/<code>top</code> chứ không thay Prometheus; kiểm soát số tổ hợp nhãn (cardinality — độ "đa dạng" của nhãn) để Prometheus không sập. Đào sâu: <em>"Agent log chậm hơn tốc độ xoay thì sao?"</em> — dòng bị đẩy ra trước khi đọc, mất log không báo lỗi. Lỗi hay gặp: không cảnh báo khi chính agent im lặng.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Cùng chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (cây quyết định), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>; bài kề sau: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">10.6 — Lab chương 10</a>; ngày diễn tập: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>.</li>
<li>Nền tảng: <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A đến Z 13.2</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">Observability 2.3 — trình thu log</a>.</li>
<li>Prometheus/Grafana trên cụm: sẽ học kỹ ở <a href="/courses/kubernetes">khoá Kubernetes</a> (bài 9.2, đang soạn). Điều phối sự cố, trực ca: khoá <a href="/courses/incident-response">incident-response</a> (đang soạn — sẽ học kỹ ở đó).</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 10</h3>
<p>Sổ tay gỡ lỗi của mốc 10 thêm <strong>một trang</strong> từ bài này: "Bằng chứng ở đâu và sống bao lâu". Trang có bảng bốn nguồn (sự kiện, log container, log thành phần, chỉ số) với <strong>giá trị thật của cụm bạn</strong>: <code>event-ttl</code> hiệu lực, <code>containerLogMaxSize</code>/<code>containerLogMaxFiles</code> hiệu lực, đường dẫn thật của một tệp log Pod, và trạng thái metrics-server (đã cài chưa, <code>kubectl top</code> chạy chưa). Thêm một mục "Lệnh chụp bằng chứng đầu ca" gồm các lệnh của bước A–D. <strong>Đạt khi:</strong> bạn tự gây một sự cố nhỏ trên cụm lab (Pod hỏng ảnh), rồi trong vòng 5 phút chụp được sự kiện, log và <code>top</code> vào một thư mục, và người khác đọc thư mục đó nói được chuyện gì đã xảy ra.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-10-5-log-chi-so-cum/02-cay-log-node.mjs</code>. Mở <code>02-cay-log-node.mjs</code>, đổi <code>MAX_FILES</code> từ 3 lên 5 rồi chạy lại: ghi số dòng còn trên đĩa và số dòng mất vĩnh viễn của hai lần.</li>
<li>Mở <code>su-kien.yaml</code>, thêm một sự kiện có <code>luc: "07:40"</code> và <code>cuoi: "07:50"</code>, rồi chạy <code>01-su-kien-ttl.mjs</code> (cần <code>js-yaml</code>): sự kiện đó có còn thấy lúc 08:30 với <code>event-ttl</code> 1 giờ không? Với 2 giờ?</li>
<li>Trên cụm 3 máy ảo: làm bước A và C ở mục 9; ghi <code>event-ttl</code> và cặp giá trị xoay vòng đang hiệu lực.</li>
<li>Làm bước B: ghi đường dẫn thật của tệp log apiserver trên <code>cp1</code>; sau đó cài metrics-server và làm bước D để so một node theo <code>top</code> và theo <em>Allocated resources</em>.</li>
</ol><p><strong>Đạt khi:</strong> bạn điền được bốn con số vào sổ tay (<code>event-ttl</code> hiệu lực, <code>containerLogMaxSize</code>, <code>containerLogMaxFiles</code>, đường dẫn tệp log apiserver) và giải thích được bằng một câu vì sao <code>kubectl top</code> của một node có thể thấp trong khi Pod mới vẫn kẹt <code>Pending</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Event (sự kiện)</span><span class="v">Đối tượng API ghi "chuyện vừa xảy ra"; mặc định bị xoá sau khoảng một giờ (<code>--event-ttl</code>).</span></div>
<div class="kv"><span class="k">Log rotation (xoay vòng log)</span><span class="v">kubelet đổi tên tệp log đầy và giữ tối đa <code>containerLogMaxFiles</code> tệp; tệp cũ bị đẩy ra.</span></div>
<div class="kv"><span class="k">CRI log format (định dạng log CRI)</span><span class="v">Mỗi dòng: thời gian, luồng (stdout/stderr), cờ F/P, nội dung — chuẩn để kubelet đọc log của mọi runtime.</span></div>
<div class="kv"><span class="k">journald</span><span class="v">Nhật ký của systemd; nơi kubelet và containerd ghi log; đọc bằng <code>journalctl -u</code>.</span></div>
<div class="kv"><span class="k">klog</span><span class="v">Thư viện log của Kubernetes; dòng có mức I/W/E/F và <code>tệp:dòng</code>; cờ <code>-v</code> chỉnh mức chi tiết.</span></div>
<div class="kv"><span class="k">metrics-server</span><span class="v">Add-on gom CPU/bộ nhớ tức thời của node và Pod, phục vụ <code>kubectl top</code> và HPA; không có lịch sử.</span></div>
<div class="kv"><span class="k">Aggregation layer (lớp gộp API)</span><span class="v">Cơ chế để apiserver chuyển một nhóm API (như <code>metrics.k8s.io</code>) sang dịch vụ khác.</span></div>
<div class="kv"><span class="k">Counter / gauge</span><span class="v">Hai loại chỉ số Prometheus: counter chỉ tăng (đọc độ tăng), gauge lên xuống (đọc giá trị).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cụm có bốn nguồn bằng chứng với tuổi thọ khác nhau; chụp theo thứ tự dễ mất: sự kiện → log container → log thành phần → chỉ số.</li>
<li>Sự kiện mặc định chỉ sống khoảng một giờ (<code>--event-ttl</code>); sự cố đã hết thì dấu vết cũng hết — chụp ngay hoặc thu ra ngoài, đừng chỉ kéo dài hạn.</li>
<li>Log container là tệp dưới <code>/var/log/pods/&lt;ns&gt;_&lt;pod&gt;_&lt;uid&gt;/&lt;container&gt;/</code>; <code>kubectl logs</code> đi qua apiserver và kubelet, chỉ đọc tệp mới nhất; khi <code>kubectl</code> hỏng, đọc tệp hoặc <code>crictl logs</code>.</li>
<li>kubelet xoay log theo <code>containerLogMaxSize</code> (10Mi) và <code>containerLogMaxFiles</code> (5) mặc định; Pod bị xoá hoặc bị đuổi thì log đi theo, nên phải thu log ra kho ngoài cụm.</li>
<li>kubelet và containerd ghi vào journald; Pod tĩnh của control plane ghi như container; định dạng dòng log không được cam kết ổn định nên cảnh báo hãy đặt trên chỉ số.</li>
<li><code>kubectl top</code> cần metrics-server và cho mức dùng; bộ lập lịch nhìn <code>requests</code> — hai con số khác nhau; lịch sử và cảnh báo là việc của Prometheus/Grafana.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/logging/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Logging Architecture</span><span class="lc-sub">Trang chính thức: log container nằm đâu, xoay vòng, log thành phần, kiến trúc log cấp cụm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/system-logs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">System Logs</span><span class="lc-sub">Định dạng klog và JSON, cờ -v, nơi ghi log của từng thành phần.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Resource metrics pipeline</span><span class="lc-sub">Đường đi của chỉ số tài nguyên: kubelet → metrics-server → API metrics.k8s.io → kubectl top / HPA.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">kube-apiserver reference</span><span class="lc-sub">Tham chiếu cờ của apiserver, gồm --event-ttl và --etcd-servers-overrides.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubelet Configuration (v1beta1)</span><span class="lc-sub">Các trường containerLogMaxSize, containerLogMaxFiles, maxPods và logging.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">README chính thức: yêu cầu, cài đặt, bảng tương thích phiên bản, cờ --kubelet-insecure-tls.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/system-metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Metrics For Kubernetes System Components</span><span class="lc-sub">Điểm cuối /metrics của từng thành phần và định dạng Prometheus.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — 🧪 Lab 10: The LabFlow cluster runbook + 🛠 Project milestone 10|||10.6 — 🧪 Lab 10: Sổ tay gỡ lỗi của cụm LabFlow + 🛠 Mốc dự án 10",
      slug: "cka-10-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 10: kiểm 13 phép trên sổ tay gỡ lỗi năm trang, chấm nhật ký năm lần phá cụm, đối chiếu vai on-call chỉ-đọc với lệnh trong sổ tay, quét bí mật khỏi thư mục bằng chứng, làm hai tác vụ kiểu CKA, rồi làm Mốc dự án 10 trên cụm của bạn với năm ca phá–chữa đo giờ thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Lab + Project milestone 10</span>
<h2>The LabFlow runbook: cross-check 13 rules on five pages, score the log of five cluster-breaking drills, check that the read-only on-call role covers every command in the runbook, then break and repair five cases yourself on your own cluster — Project milestone 10</h2>
<p class="lead">The five lessons of chapter 10 taught the pieces: a debugging method (10.1), NotReady nodes (10.2), a broken control plane (10.3), broken networking (10.4), cluster logs and metrics (10.5). This lesson joins them into ONE acceptance session: you run a checker over a five-page runbook, find the 14 mistakes in the broken copy, score the log of five drills, check whether the read-only on-call role has enough permissions for every command in the runbook, then run five real cases on your 3-VM cluster. The result is Project milestone 10 of the LabFlow cluster: a runbook that someone who has never seen your cluster can still use at 2 a.m.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-10-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-10-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (the first question "what does kubectl say?", the debugging tree, write the hypothesis first, change only ONE thing), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (who says NotReady: a silent kubelet gives Ready=Unknown, a dead runtime gives Ready=False), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (static pods, <code>crictl</code>, a dead scheduler leaves new Pods Pending with empty Events, a dead apiserver silences kubectl), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> (the five-rung networking ladder; CoreDNS scaled to 0; a stopped kube-proxy keeps old Services working and breaks new ones) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> (four evidence sources: events, container logs, component logs, metrics — and how long each lives). This lesson does NOT reteach them: it makes you use them together and measures whether you use them correctly. The on-cluster part needs the cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; kind works, but the two cases that edit control-plane manifests (C2, C3) need <code>docker exec</code> into the node container instead of <code>ssh</code>.</p></div>

<h3>1. The brief: a ticket for LabFlow's on-call team</h3>
<p>Ticket <code>LABFLOW-OPS-10</code>: the LabFlow dev team is about to get a rotating on-call duty. The runbook today is a few lines saying "try a restart". Requirement: a person who has never seen the cluster, holding only the <em>runbook page</em> and <em>read-only access</em>, must be able to find the right layer and rescue five common incidents you learned in chapter 10. The runbook must be checkable like code: no destructive command in the "read-only" step, no leaked keys, a backup and a way to undo, a check after the fix.</p>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-so-tay.mjs</code> on <code>so-tay-tot/</code> (0 failed rules) and on <code>so-tay-hong/</code>; find and fix the 14 mistakes (section 4)</li><li>Run <code>02-cham-ca.mjs</code> on the two sample logs; explain the three rules V1–V3 and why they exist (section 5)</li><li>Run <code>03-kubectl-sinh.sh</code> (real kubectl) and <code>04-rbac-doc.mjs</code>; fix the "thin" on-call role until 04 reports enough permissions (section 6)</li><li>Scan the two evidence folders with <code>05-quet-bang-chung.mjs</code>; understand why <code>chup-bang-chung.sh</code> has no <code>kubectl config view --raw</code> (section 7)</li><li>Do two CKA-style tasks through <code>06-cham-de.mjs</code> (section 10)</li><li>On your cluster: break and repair the five cases C1–C5, write real times into the log, write five runbook pages with real log lines (section 8)</li></ol>

<h3>2. What a runbook is, and why you check it like code</h3>
<p>Analogy: a runbook is the evacuation sheet taped next to the lift. The person reading it is panicking, and is not the person who wrote it, so every line must work without understanding the whole building. A <strong>runbook</strong> (a step-by-step document for one kind of incident) has bugs just like code: a wrong flag name, a forgotten backup step, a "look-only" command that actually writes, or the cluster's private key pasted into the page "for easy lookup". The difference is that a runbook bug shows up at the worst possible moment.</p>
<p>Every page of the lab has the same frame — you have seen its pieces in chapter 10; now they are gathered into a YAML file:</p>
<pre><code class="language-yaml"># Trang sổ tay MẪU của bài (mô tả điều bài 10.3 nói sẽ thấy — KHÔNG phải log thật). Bạn thay bằng dòng THẬT từ cụm của bạn.
ca: C2
tieu-de: "Pod mới Pending, Events trống: scheduler không chạy"
moi-truong: "kubeadm v1.37, containerd, cp1 + w1 + w2 (điền kubeadm version -o short của cụm bạn)"
trieu-chung: "kubectl get pods -o wide: STATUS Pending, cột NODE là &lt;none&gt;; kubectl describe pod: phần Events không có dòng Scheduled hay FailedScheduling"
tang: "control plane (scheduler/controller-manager/…)"
bai-goc: cka-10-3-control-plane-hong
lenh-chi-doc:
  - "kubectl -n kube-system get pods -l component=kube-scheduler"
  - "ssh cp1 'sudo crictl ps -a --name kube-scheduler'"
  - "ssh cp1 'sudo crictl logs --tail=20 $(sudo crictl ps -a --name kube-scheduler -q | head -n 1)'"
  - "ssh cp1 'sudo grep -n bind-ad /etc/kubernetes/manifests/kube-scheduler.yaml'"
nguon-bang-chung: mau-cua-bai
bang-chung-that: "crictl ps -a: container kube-scheduler mới nhất ở STATE Exited, ATTEMPT tăng dần; crictl logs báo cờ không nhận ra (theo bài 10.3)"
thay-doi:
  - "sửa đúng một dòng trong /etc/kubernetes/manifests/kube-scheduler.yaml: --bind-adress thành --bind-address"
sao-luu: "/root/cp-backup/kube-scheduler.yaml.truoc (bản đang có, chép TRƯỚC khi sửa, nằm ngoài thư mục manifests)"
hoan-tac: "chép /root/cp-backup/kube-scheduler.yaml.truoc về /etc/kubernetes/manifests/kube-scheduler.yaml"
kiem-chung:
  lenh: "kubectl get pods -o wide"
  mong: "các pod Pending chuyển Running trên worker; sự kiện Scheduled xuất hiện"</code></pre>
<p>Two details deserve a careful read. First, <code>tang</code> (the layer) must be a <em>leaf</em> of the debugging tree from lesson 10.1 — so the runbook and the tree cannot speak two different languages. Second, <code>nguon-bang-chung: mau-cua-bai</code> (evidence source: lesson sample): the lesson's sample page only DESCRIBES what lesson 10.3 says you will see; your page must say <code>cum-that</code> (real cluster) and contain log lines you copied from your own cluster. The milestone grader removes points if you leave <code>mau-cua-bai</code> — so nobody submits "evidence" they guessed.</p>
<p>A drill runs in six steps, and each step leaves a trace in the log that checker 02 reads:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Break on purpose</span><span class="lz-d">Record the starting state and the time of the break; copy the file you will edit to a place outside the manifests directory.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Capture evidence</span><span class="lz-d">Read-only commands only: what kubectl says, which node, which system Pod, which event.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hypothesis</span><span class="lz-d">One sentence plus "if true I will see X, if false I will see Y".</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">ONE change</span><span class="lz-d">Exactly one command or one edited line, with an undo already prepared.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Verify</span><span class="lz-d">Run the command in the kiem-chung field; if it fails go back to step 2 — do not stack another change.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write it down</span><span class="lz-d">Copy the REAL log lines into the page and set nguon-bang-chung: cum-that.</span></div>
</div>
<p>The five cases come from chapter 10 and cover five layers of the debugging tree — each case becomes one runbook page:</p>
<table><thead><tr><th>Case</th><th>How to break it (on your lab cluster)</th><th>First symptom</th><th>Layer in the 10.1 tree</th><th>Learn in depth</th></tr></thead><tbody>
<tr><td>C1</td><td>stop the kubelet on one worker</td><td>node turns NotReady, condition Ready = Unknown</td><td>node</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
<tr><td>C2</td><td>mistype one flag of kube-scheduler</td><td>new Pods Pending, NODE column empty, Events empty</td><td>control plane (scheduler)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a></td></tr>
<tr><td>C3</td><td>change the etcd port in kube-apiserver.yaml</td><td>kubectl says connection refused</td><td>control plane (apiserver)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a></td></tr>
<tr><td>C4</td><td>scale CoreDNS to 0 replicas</td><td>Service names do not resolve, even correct ones</td><td>cluster DNS</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a></td></tr>
<tr><td>C5</td><td>add a strange nodeSelector to the kube-proxy DaemonSet</td><td>old Service works, new Service hangs</td><td>Service/kube-proxy</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a></td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does kubectl answer?</div><div class="lz-nsub">If "refused" → C3 (apiserver). If it answers normally → go down to rung 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is any node not Ready?</div><div class="lz-nsub">Yes → C1 (kubelet, runtime, kubelet certificate, disk). No → rung 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Are system Pods and new Pods normal?</div><div class="lz-nsub">New Pod Pending with empty Events → C2 (scheduler). A broken network add-on → rung 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Network: Pod IP → ClusterIP → DNS name</div><div class="lz-nsub">ClusterIP of a new Service hangs → C5 (kube-proxy). Name does not resolve → C4 (CoreDNS).</div></div></div>
</div>

<h3>3. Starter code 1 — 01-kiem-so-tay.mjs: thirteen rules on the good runbook</h3>
<p>Checker 01 reads every <code>trang-*.yaml</code> (page-*.yaml) in a directory and applies 13 rules R01–R13. It only reads text: it cannot know whether a command works. But it catches exactly the kinds of bugs that make a runbook hurt its users:</p>
<table><thead><tr><th>Rule</th><th>Catches</th><th>Why the rule exists</th></tr></thead><tbody>
<tr><td>R01</td><td>a missing required field</td><td>a page without an undo field leaves the reader with no way back</td></tr>
<tr><td>R02</td><td>a symptom that is too short (< 40 characters)</td><td>"node broken" cannot be searched; the error message VERBATIM can</td></tr>
<tr><td>R03</td><td>fewer than 3 read-only commands</td><td>one command cannot tell two hypotheses apart</td></tr>
<tr><td>R04</td><td>a write/destroy command inside the read-only list</td><td>a "look first" step must not change state (lesson 10.1)</td></tr>
<tr><td>R05</td><td>a layer that is not a leaf of the 10.1 tree</td><td>the runbook and the debugging tree must agree</td></tr>
<tr><td>R06</td><td>a source lesson that is not in chapter 10</td><td>the reader needs to know where to read more</td></tr>
<tr><td>R07</td><td>a number of changes other than 1</td><td>"change only ONE thing at a time" (lesson 10.1)</td></tr>
<tr><td>R08</td><td>touching /etc/kubernetes, etcd or the kubelet config without a backup; or a backup placed INSIDE the manifests directory</td><td>a copy inside the static-pod directory is something the kubelet reads — the course convention is to keep copies outside (lesson 10.3)</td></tr>
<tr><td>R09</td><td>the undo does not mention the backup path</td><td>a backup nobody can find is no backup</td></tr>
<tr><td>R10</td><td>the verification lacks a command or an expected result</td><td>"fixed" must be checkable with one command</td></tr>
<tr><td>R11</td><td>evidence containing secrets (private key, client-key-data, kubeadm token, JWT, AWS key id)</td><td>runbooks and tickets are shared more widely than the cluster</td></tr>
<tr><td>R12</td><td>the environment has no version v1.NN</td><td>the same symptom speaks a different word in each version</td></tr>
<tr><td>R13</td><td>evidence source not in {cum-that, mau-cua-bai}</td><td>blocks guessed "evidence"</td></tr>
</tbody></table>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>Run it on both directories (one line, from the root of the lesson repo). This is the first part — the good copy:</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/01-kiem-so-tay.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/so-tay-hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — 13 phép R01–R13 là quy ước của khoá này; cây gỡ lỗi lấy từ bài 10.1
BỎ QUA: không chạy lệnh nào trong sổ tay, không biết lệnh có đúng cú pháp hay cụm có như trang mô tả — chỉ đọc chữ.

== chay/cka-10-6-lab/so-tay-tot (5 trang)
  trang-c1.yaml (C1): ✓
  trang-c2.yaml (C2): ✓
  trang-c3.yaml (C3): ✓
  trang-c4.yaml (C4): ✓
  trang-c5.yaml (C5): ✓
  Tổng: 0 phép ✗</div>
<p>The good copy passes all 13 rules on all five pages. The output for <code>so-tay-hong/</code> is deliberately not shown here — you run it and hunt first (section 4); the answer is at the end of the lesson.</p>

<h3>4. A read-the-errors exercise: the fourteen mistakes of so-tay-hong/</h3>
<p>The <code>so-tay-hong/</code> directory (broken runbook) holds the same five cases but is broken on purpose in fourteen places — covering all thirteen rules R01–R13 (one rule fires twice). Follow this order, do not swap it:</p>
<ol><li><strong>Read by hand first.</strong> Open each page, compare it with the R01–R13 table in section 3, and write your predictions on paper (which page, which rule). This is the skill of reading someone else's runbook at 2 a.m.</li><li><strong>Run 01</strong> on <code>so-tay-hong/</code> and compare: how many did you catch before the machine did?</li><li><strong>Fix page by page</strong> until 01 prints <code>Tổng: 0 phép ✗</code> (Total: 0 failed rules). For each mistake write one line: which page, which rule, what danger if left unfixed.</li></ol>
<pre><code class="language-bash">node chay/cka-10-6-lab/01-kiem-so-tay.mjs chay/cka-10-6-lab/so-tay-hong</code></pre>
<p>The full output and the fixes are in the model-solution section at the end. One important note: <code>0 failed rules</code> does not mean the runbook is correct — the checker cannot know whether the <code>crictl</code> command you wrote runs on your cluster. It only guarantees the page has ALL its parts and does NOT contain the known careless mistakes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing until the checker is green without understanding.</strong> For R08 the quickest "fix" is to type some backup path into the <code>sao-luu</code> (backup) field. The checker turns green, but if that copy was never made, when you need to undo you copy from an empty folder. How to avoid it: every path in the runbook must be a path you really created and saw with <code>ls</code> during the drill (section 8).</p></div>

<h3>5. Starter code 2 — 02-cham-ca.mjs: score the log of five cluster-breaking drills</h3>
<p>A beautiful runbook still fails if its user works with the wrong method. Checker 02 reads the <em>timeline</em> of each case (each line: time, kind of action, text) and computes two numbers plus three violation rules. The kind of action is one of: <code>pha</code> (break), <code>quan-sat</code> (read evidence), <code>gia-thuyet</code> (hypothesis), <code>thay-doi</code> (one change), <code>kiem-chung</code> (verify after the fix, with <code>ok: true/false</code>).</p>
<table><thead><tr><th>Rule</th><th>Meaning</th><th>Why</th></tr></thead><tbody>
<tr><td>V1</td><td>a change happens BEFORE there is a hypothesis</td><td>changing before you know what you believe teaches nothing even if it works (lesson 10.1)</td></tr>
<tr><td>V2</td><td>two changes in a row with no verification between them</td><td>after two changes you cannot tell which one cured it — or which one made it worse</td></tr>
<tr><td>V3</td><td>no successful verification after the last change</td><td>unverified is not recovered</td></tr>
</tbody></table>
<p>The two numbers: <em>to-evidence</em> (from the break to the first observation) and <em>to-recovery</em> (from the break to the successful verification after the last change). The "15 minutes per case" target is a number this lab SET ITSELF so you have a yardstick — it is not an industry or exam standard. <strong>The times in the two sample files are made-up numbers</strong> chosen by the lesson to show the file shape; during a drill you write real times (type <code>date +%T</code> at each step).</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-10-6-lab/02-cham-ca.mjs chay/cka-10-6-lab/nhat-ky-ca-mau.yaml chay/cka-10-6-lab/nhat-ky-ca-voi.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chấm dòng thời gian theo phương pháp bài 10.1 (giả thuyết trước, MỘT thay đổi mỗi lần, kiểm chứng sau); ba luật V1–V3 và mục tiêu 15 phút là quy ước của lab này
BỎ QUA: không biết giờ giấc có thật không — tệp mẫu của bài dùng số giả; chỉ tính chênh lệch giữa các dòng.

== nhat-ky-ca-mau.yaml (cụm labflow-lab, 5 ca)
  ca   tới-bằng-chứng  tới-khôi-phục  số-đổi  kết luận
  C1   01:40           03:50          1       ĐẠT
  C2   00:45           04:50          1       ĐẠT
  C3   00:50           05:40          1       ĐẠT
  C4   00:50           03:30          1       ĐẠT
  C5   01:10           04:30          1       ĐẠT
  Tổng: 5/5 ca đã khôi phục, 0 vi phạm phương pháp

== nhat-ky-ca-voi.yaml (cụm labflow-lab, 3 ca)
  ca   tới-bằng-chứng  tới-khôi-phục  số-đổi  kết luận
  C1   00:40           02:40          2       CÓ VI PHẠM
       ✗ V1: đổi trước khi có giả thuyết
       ✗ V2: 2 thay đổi liền nhau không kiểm chứng ở giữa
  C3   00:30           04:30          3       CÓ VI PHẠM
       ✗ V2: 2 thay đổi liền nhau không kiểm chứng ở giữa
  C5   00:50           —              1       CÓ VI PHẠM
       ✗ V3: chưa có kiểm chứng ok sau thay đổi cuối — ca chưa khôi phục
  Tổng: 2/3 ca đã khôi phục, 4 vi phạm phương pháp</div>
<p>Three questions to answer by reading <code>nhat-ky-ca-voi.yaml</code>: (1) in the hasty C1 case, which step is the change "with no reason"? (2) in case C3, which rule do the three changes in a row (two restarts, and only then the port fix) break, and if the cluster finally recovers, what have you learned about the cause? (3) where does case C5 stop, and why is its last line not evidence of recovery?</p>

<h3>6. Starter code 3 — real kubectl generates the binding, and does the read-only on-call role have enough permissions?</h3>
<p>The runbook says "read only", but who guarantees the on-call account can really <em>read</em> the things the runbook asks for? Two things must agree: <strong>the list of commands in the runbook</strong> and the <strong>ClusterRole</strong> (cluster-wide role) bound to the on-call group. If the role lacks <code>pods/log</code>, the person on call who types <code>kubectl logs</code> gets Forbidden exactly when it matters. If the role has too much (say it can read Secrets), you have handed every on-call person the keys to the whole cluster. RBAC only adds permissions, there is no "deny" (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>) — so the way to keep a role read-only is to bind no other role to that group.</p>
<p>First, <strong>real</strong> kubectl (client only, no cluster needed) generates the ClusterRoleBinding that gives the role <code>labflow-oncall-doc</code> to the group <code>labflow-oncall</code>. The ClusterRole itself is hand-written: the authoring machine tried <code>kubectl create clusterrole … --resource=… --dry-run=client</code> and it tried to reach a cluster to look up the resource list and failed with a connection error — on your cluster that command works, but here we need a file we can check offline.</p>
<pre><code class="language-bash">bash chay/cka-10-6-lab/03-kubectl-sinh.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl create clusterrolebinding labflow-oncall-doc --clusterrole=labflow-oncall-doc --group=labflow-oncall --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-oncall-doc
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-oncall-doc
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-oncall</div>
<p>The hand-written ClusterRole — each line matches a read-only command in the runbook (nodes/pods/events…, <code>pods/log</code>, Leases for C1, EndpointSlices for C4–C5, metrics-server data for 10.5, and a few non-resource URLs such as <code>/metrics</code>):</p>
<pre><code class="language-yaml"># Vai ON-CALL CHỈ ĐỌC cho cụm LabFlow (bài tự đặt tên và phạm vi; viết tay vì kubectl create clusterrole cần cụm để tra tài nguyên).
# Mỗi dòng ứng với một lệnh chỉ-đọc trong sổ tay: nodes/pods/events…, pods/log, leases, metrics, đường không-phải-tài-nguyên.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-oncall-doc
rules:
  - apiGroups: [""]
    resources: [nodes, pods, events, namespaces, services]
    verbs: [get, list, watch]
  - apiGroups: [""]
    resources: [pods/log]
    verbs: [get]
  - apiGroups: [apps]
    resources: [deployments, daemonsets]
    verbs: [get, list, watch]
  - apiGroups: [discovery.k8s.io]
    resources: [endpointslices]
    verbs: [get, list, watch]
  - apiGroups: [coordination.k8s.io]
    resources: [leases]
    verbs: [get, list, watch]
  - apiGroups: [metrics.k8s.io]
    resources: [nodes, pods]
    verbs: [get, list]
  - nonResourceURLs: [/readyz, /livez, /healthz, /metrics]
    verbs: [get]</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>Checker 04 reads the <code>kubectl</code> commands in the five pages, derives the triple (API group, resource, verb) and compares it with the role. The command → permission mapping is only <em>approximate</em> for common commands (<code>get</code>, <code>describe</code>, <code>logs</code>, <code>top</code>, <code>get --raw</code>); commands run through <code>ssh</code> are skipped because they do not go through RBAC but through SSH access to the node. Run 1: the sufficient role plus the binding; run 2: the deliberately thin role:</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/04-rbac-doc.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/oncall/clusterrole-doc.yaml chay/cka-10-6-lab/oncall/binding-doc.yaml
node chay/cka-10-6-lab/04-rbac-doc.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/oncall/clusterrole-doc-thieu.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — ánh xạ lệnh→quyền xấp xỉ theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; chỉ so khớp chữ trong YAML
BỎ QUA: không có cụm, không có &#96;kubectl auth can-i&#96;, không xét ClusterRole khác đang gộp vào nhóm, không xét quyền mặc định của system:public-info-viewer / system:basic-user.

Vai: labflow-oncall-doc (clusterrole-doc.yaml) — sổ tay: chay/cka-10-6-lab/so-tay-tot
  lệnh kubectl: 11; lệnh chạy qua SSH (bỏ qua): 9
  Đủ quyền cho mọi lệnh kubectl có ánh xạ.
  Cần quyền riêng (không tính là thiếu):
   • C4: kubectl exec dnsutils -- cat /etc/resolv.conf → kubectl exec cần quyền RIÊNG (pods/exec hoặc tạo pod) — không nằm trong vai chỉ-đọc
  Binding labflow-oncall-doc: roleRef ClusterRole/labflow-oncall-doc ✓ trỏ đúng vai; chủ thể: Group/labflow-oncall</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — ánh xạ lệnh→quyền xấp xỉ theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; chỉ so khớp chữ trong YAML
BỎ QUA: không có cụm, không có &#96;kubectl auth can-i&#96;, không xét ClusterRole khác đang gộp vào nhóm, không xét quyền mặc định của system:public-info-viewer / system:basic-user.

Vai: labflow-oncall-doc (clusterrole-doc-thieu.yaml) — sổ tay: chay/cka-10-6-lab/so-tay-tot
  lệnh kubectl: 11; lệnh chạy qua SSH (bỏ qua): 9
  THIẾU quyền (4):
   ✗ coordination.k8s.io/leases [get,list]  ← C1: kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.
   ✗ core/pods/log [get]  ← C4: kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20
   ✗ discovery.k8s.io/endpointslices [get,list]  ← C4: kubectl -n kube-system get endpointslices -l kubernetes.io/s
   ✗ discovery.k8s.io/endpointslices [get,list]  ← C5: kubectl get endpointslices -l kubernetes.io/service-name=api
  Cần quyền riêng (không tính là thiếu):
   • C4: kubectl exec dnsutils -- cat /etc/resolv.conf → kubectl exec cần quyền RIÊNG (pods/exec hoặc tạo pod) — không nằm trong vai chỉ-đọc</div>
<p>Three takeaways. (1) The thin role gets four ✗ lines from 04, belonging to three items: <code>pods/log</code>, <code>leases</code> and <code>endpointslices</code> (<code>endpointslices</code> is counted twice because both C4 and C5 use it). <code>endpointslices</code> is not forgotten but put in the wrong API group: <code>endpointslices</code> belongs to <code>discovery.k8s.io</code>; placed in the empty (core) group the permission has no effect. (2) <code>kubectl exec</code> in case C4 needs its own permission on <code>pods/exec</code> — it is not "reading", so checker 04 files it under "needs its own permission", and your team must decide whether to grant it (section 14). (3) A real cluster also has default permissions; for example the paths <code>/healthz</code>, <code>/livez</code>, <code>/readyz</code> are usually already open to authenticated users through the ClusterRole <code>system:public-info-viewer</code> — check with <code>kubectl get clusterrole system:public-info-viewer -o yaml</code> on your cluster. Checker 04 ignores default permissions, so listing them in the role does no harm.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "read-only" that can still read Secrets.</strong> Adding <code>secrets</code> to the on-call role "to make config inspection easy" lets the person on call read the passwords and tokens of the whole cluster; recording the <code>get secrets</code> call in the audit log (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) only tells you AFTER the fact. How to avoid it: the on-call role has no <code>secrets</code>; whoever needs them uses the break-glass access that is logged and expires.</p></div>

<h3>7. Starter code 4 — capture evidence at the start of a case and scan for secrets before sending</h3>
<p>Step 2 of a drill is capturing evidence — and evidence usually gets pasted into a ticket, a chat channel or an email for other people. That is where secrets leak most: one <code>kubectl config view --raw</code> prints the <code>client-key-data</code> (the user's private key inside the kubeconfig), one pasted <code>kubeadm join</code> line carries a token. The script <code>chup-bang-chung.sh</code> (capture-evidence) gathers six <em>read-only</em> commands into a timestamped folder and deliberately has no <code>config view --raw</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chụp bằng chứng ĐẦU CA — chạy từ máy có kubectl. CHỈ ĐỌC: không có lệnh nào sửa cụm. Dùng: ./chup-bang-chung.sh C2
# Không có "kubectl config view --raw" ở đây vì lệnh đó in cả khoá và chứng chỉ của bạn.
set -u
CA="&#36;{1:?cần mã ca, ví dụ C2}"
DIR="bang-chung-&#36;{CA}-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"
{ date -u; kubectl config current-context; } &gt; "$DIR/00-moi-truong.txt" 2&gt;&amp;1
kubectl get --raw='/readyz?verbose' &gt; "$DIR/01-readyz.txt" 2&gt;&amp;1
kubectl get nodes -o wide &gt; "$DIR/02-nodes.txt" 2&gt;&amp;1
kubectl -n kube-system get pods -o wide &gt; "$DIR/03-kube-system.txt" 2&gt;&amp;1
kubectl get events -A --sort-by=.metadata.creationTimestamp &gt; "$DIR/04-events.txt" 2&gt;&amp;1
kubectl get pods -A --field-selector=status.phase!=Running -o wide &gt; "$DIR/05-pod-khong-chay.txt" 2&gt;&amp;1
echo "đã chụp vào $DIR — QUÉT bí mật trước khi gửi: node chay/cka-10-6-lab/05-quet-bang-chung.mjs $DIR"</code></pre>
<p>One very cheap check you can run right now on the authoring machine: <code>bash -n</code> parses the script and reports syntax errors without running it.</p>
<pre><code class="language-bash">bash -n chay/cka-10-6-lab/chup-bang-chung.sh &amp;&amp; echo "bash -n chup-bang-chung.sh: cú pháp OK"
bash -n chay/cka-10-6-lab/03-kubectl-sinh.sh &amp;&amp; echo "bash -n 03-kubectl-sinh.sh: cú pháp OK"</code></pre>
<div class="out">bash -n chup-bang-chung.sh: cú pháp OK
bash -n 03-kubectl-sinh.sh: cú pháp OK</div>
<p>Running the script needs a real cluster, so the lesson only prints the command. On your cluster, right after you break a case:</p>
<pre><code class="language-bash"># trên máy có kubectl, ngay sau khi triệu chứng xuất hiện
bash chay/cka-10-6-lab/chup-bang-chung.sh C2
ls bang-chung-C2-*/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the folder <code>bang-chung-C2-…</code> (evidence-C2) holds six numbered files 00–05; <code>02-nodes.txt</code> is the node table, <code>04-events.txt</code> is the cluster-wide event list. If the apiserver is dead (case C3) the files from 01 onward contain connection-error lines instead of tables — that is evidence too. <strong>Done when</strong> you have that folder and can say which case leaves which file empty or full of errors.</p></div>
<p>Before sending the folder anywhere, scan it. Checker 05 looks for five patterns: a PEM private key, <code>client-key-data</code>, a kubeadm bootstrap token (6 characters, a dot, 16 characters), a JWT-like string and an AWS access key id. It is the lesson's text scanner, <strong>not</strong> a replacement for a dedicated secret-scanning tool; the two test folders are sample files the lesson wrote itself (fake values):</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-10-6-lab/05-quet-bang-chung.mjs chay/cka-10-6-lab/bang-chung-mau chay/cka-10-6-lab/bang-chung-lo</code></pre>
<div class="out">BỘ QUÉT CHỮ (không phải công cụ quét bí mật chuyên dụng) — 5 mẫu của bài; chỉ đọc tệp trong thư mục, không gửi đi đâu

== chay/cka-10-6-lab/bang-chung-mau: 3 tệp
  sạch: 0 lần khớp mẫu
  Tổng: 0 lần khớp

== chay/cka-10-6-lab/bang-chung-lo: 3 tệp
  ✗ 00-kubeconfig-dump.txt:6 — client-key-data trong kubeconfig
  ✗ 05-lenh-join.txt:2 — token bootstrap của kubeadm (định dạng 6 ký tự . 16 ký tự)
  ✗ 06-sa-token.txt:2 — chuỗi giống JWT (token tài khoản dịch vụ)
  Tổng: 3 lần khớp</div>
<div class="callout danger"><p><strong>The attacker's corner.</strong> To an attacker your evidence folder is a gold mine: <code>client-key-data</code> plus the client certificate is an identity into the cluster; a <code>kubeadm join</code> token lets a stranger machine ask to join the cluster while the token is still valid (see <code>kubeadm token list</code> on your cluster, and the <a href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">bootstrap tokens</a> page). Defence: capture with commands that print no secrets, scan before sending, limit who can read the ticket, and rotate or revoke anything that already leaked — deleting the message is not enough because it may already be stored.</p></div>

<h3>8. On your cluster: a drill session of five cases (commands for the learner — not run on the authoring machine)</h3>
<p>You need the 3-VM cluster from lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> + <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> + <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> (node names in this lesson: <code>cp1</code>, <code>w1</code>, <code>w2</code> — replace with yours). <strong>Only do this on your own lab cluster</strong>: every case breaks something on purpose. With kind, turn <code>ssh w1 '…'</code> into <code>docker exec -it &lt;node-name&gt; …</code> (no sudo); some details (how long a node takes to turn NotReady, file locations) may differ — record what you see.</p>
<p>Each case follows the six steps of section 2. Every case already has a detailed experiment and "you should see" callout in its source lesson; here is a <em>shortened</em> version so you can run all five in one session and time them. Open the source lesson whenever you need the expected behaviour in detail.</p>
<pre><code class="language-bash"># ── chuẩn bị chung (trên máy có kubectl) ──
kubectl get nodes -o wide
kubectl -n kube-system get deploy coredns -o jsonpath='{.spec.replicas}{"&#92;n"}'                       # GHI LẠI số này (thường 2)
kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'      # GHI LẠI (kubeadm: {"kubernetes.io/os":"linux"}) — đối chiếu lại cuối ca C5
kubectl create deployment web --image=nginx:1.27 --replicas=2 --port=80
kubectl expose deployment web --port=80
kubectl run dnsutils --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --command -- sleep 3600
kubectl wait --for=condition=Ready pod/dnsutils --timeout=90s
sudo mkdir -p /root/cp-backup                                                                          # trên cp1</code></pre>
<pre><code class="language-bash"># ── C1: kubelet dừng (w1) — bài 10.2, thí nghiệm A ──
date +%T                                  # giờ PHÁ
ssh w1 'sudo systemctl stop kubelet'
# ... chờ hơn một phút; theo sổ tay: quan sát → giả thuyết → MỘT thay đổi → kiểm chứng
ssh w1 'sudo systemctl start kubelet'     # thay đổi duy nhất của trang C1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> for roughly the first minute w1 stays Ready; then STATUS becomes NotReady, the Ready condition has status <strong>Unknown</strong>, the Lease renewTime stands still between two reads; after the restart the node returns to Ready (lesson 10.2). <strong>Done when</strong> you can explain why kubectl still said Ready at the start.</p></div>
<pre><code class="language-bash"># ── C2: scheduler gõ sai cờ (cp1) — bài 10.3, thí nghiệm A ──
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml.truoc   # sao lưu TRƯỚC
date +%T
sudo sed -i 's#--bind-address=127.0.0.1#--bind-adress=127.0.0.1#' /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl create deployment thu --image=nginx:1.27 --replicas=2
# ... theo sổ tay (crictl ps -a --name kube-scheduler, crictl logs ...)
sudo cp /root/cp-backup/kube-scheduler.yaml.truoc /etc/kubernetes/manifests/kube-scheduler.yaml   # thay đổi duy nhất
kubectl get pods -l app=thu -o wide ; kubectl delete deployment thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the two <code>thu</code> pods are Pending, the NODE column is &lt;none&gt;, the Events section has no Scheduled/FailedScheduling line; on cp1 the kube-scheduler container is Exited with a rising ATTEMPT count, its log says the flag is not recognized; after you copy the backup back, a new container is Running and both pods move to Running (lesson 10.3). <strong>Done when</strong> you can say why old pods are unaffected and why Events is empty.</p></div>
<pre><code class="language-bash"># ── C3: apiserver sai cổng etcd (cp1) — bài 10.3, thí nghiệm B ── (kubectl sẽ chết: chỉ còn crictl trên cp1)
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/kube-apiserver.yaml.truoc
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml    # kiểm có đúng MỘT dòng
date +%T
sudo sed -i 's#127.0.0.1:2379#127.0.0.1:2397#' /etc/kubernetes/manifests/kube-apiserver.yaml
# ... theo sổ tay: crictl ps -a --name kube-apiserver ; crictl logs ... ; crictl ps -a --name etcd
sudo cp /root/cp-backup/kube-apiserver.yaml.truoc /etc/kubernetes/manifests/kube-apiserver.yaml   # thay đổi duy nhất
curl -sk https://127.0.0.1:6443/readyz ; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> on the laptop kubectl reports a connection error (usually "refused", sometimes a timeout depending on the apiserver state); on cp1 kube-apiserver has several containers, the newest one Exited or being recreated periodically (the apiserver often stays Running but not Ready, then the startup/liveness probe makes the kubelet kill and recreate it — so <code>crictl ps -a</code> may show SEVERAL kube-apiserver containers; read <code>crictl logs</code> of the NEWEST one and do not conclude from the STATE column in a single look; the same applies after you copy the backup back: wait for the new container to become Ready before reading); <code>crictl logs</code> shows a connection error to 127.0.0.1:2397; the etcd container stays Running; after you copy the backup back, <code>readyz</code> prints <code>ok</code> and <code>kubectl get nodes</code> lists every node (lesson 10.3). If it does not come up at once, remember the kubelet back-off. <strong>Done when</strong> you point out the wrong port in the log and compare it with the port etcd really listens on.</p></div>
<pre><code class="language-bash"># ── C4: CoreDNS về 0 bản — bài 10.4, thí nghiệm B ──
date +%T
kubectl -n kube-system scale deploy coredns --replicas=0
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local
# ... theo sổ tay (get deploy coredns, get endpointslices -l kubernetes.io/service-name=kube-dns)
kubectl -n kube-system scale deploy coredns --replicas=2        # trả đúng số bản đã ghi — thay đổi duy nhất</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> even the correct name does not resolve (the error is fast or it hangs, depending on your kube-proxy mode — record the seconds), the kube-dns EndpointSlice has no endpoints left; after you restore 2 replicas, <code>nslookup</code> shows an Address line again (lesson 10.4). <strong>Done when</strong> you can tell by eye the NXDOMAIN text (a wrong name) from the error when CoreDNS is absent.</p></div>
<pre><code class="language-bash"># ── C5: kube-proxy bị nodeSelector lạ — bài 10.4, thí nghiệm C ──
date +%T
kubectl -n kube-system patch ds kube-proxy --type merge -p '{"spec":{"template":{"spec":{"nodeSelector":{"khong-co":"nhan-nay"}}}}}'
kubectl create deployment api --image=nginx:1.27 --port=80 ; kubectl expose deployment api --port=80
kubectl run thu-cu  --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "web (cũ): OK"
kubectl run thu-moi --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (mới): OK" || echo "api (mới): KHÔNG THÔNG"
kubectl -n kube-system patch ds kube-proxy --type json -p '[{"op":"remove","path":"/spec/template/spec/nodeSelector/khong-co"}]'   # thay đổi duy nhất
kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'      # phải ĐÚNG giá trị đã ghi lúc chuẩn bị (kubeadm đặt sẵn {"kubernetes.io/os":"linux"}); bài chỉ gỡ khoá khong-co</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the kube-proxy Pods disappear from the nodes; <code>web</code> (the old Service) still answers, <code>api</code> (the new Service) hangs until the wget 3-second timeout then reports no connection; the api name still resolves; after you remove the nodeSelector key kube-proxy returns and api answers (lesson 10.4). <strong>Done when</strong> you see the pair "old web OK / new api unreachable" yourself and then both OK; and the final <code>get ds kube-proxy -o jsonpath</code> prints exactly the nodeSelector value you recorded during preparation (normally <code>{"kubernetes.io/os":"linux"}</code>).</p></div>
<pre><code class="language-bash"># ── dọn khi xong cả năm ca ──
kubectl delete deploy web api ; kubectl delete svc web api ; kubectl delete pod dnsutils
kubectl -n kube-system get deploy coredns ; kubectl -n kube-system get ds kube-proxy    # so với số đã ghi lúc đầu</code></pre>
<p>After each case: copy the symptom VERBATIM and the first one or two log lines into the matching runbook page, change <code>nguon-bang-chung</code> to <code>cum-that</code>, write real times into the case log following <code>nhat-ky-ca-mau.yaml</code>, then rerun 01 and 02.</p>
<div class="callout warn"><p><strong>Cleaning up is part of the lesson.</strong> The five cases leave traces that can break later lessons: the coredns Deployment at 0 replicas, the kube-proxy DaemonSet with a strange nodeSelector, the <code>.truoc</code> files in <code>/root/cp-backup</code>, the Deployments <code>web</code> and <code>api</code>. Run the "clean up" block above and compare with the numbers you recorded at the start.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 3 — the real cluster</span><span class="lz-v">five cases on the 3-VM cluster: only it gives real log lines and real times</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 — simulation</span><span class="lz-v">02, 04, 06: run the method and permission rules over your own files</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 — static check</span><span class="lz-v">01 and 05: read the runbook and the evidence folder text in a few milliseconds, runnable in a CI pipeline</span></div>
</div>

<h3>9. 💡 Hints — three levels, open one at a time</h3>
<ul><li><strong>Level 1 (direction):</strong> for the read-the-errors exercise, read each page in field order (symptom → layer → read-only commands → evidence → change → backup → undo → verification) and ask: <em>who reads this line at 2 a.m., what will they do, and what harm follows?</em> For 04, count: what permissions does each kubectl command need?</li><li><strong>Level 2 (narrowing down):</strong> page C1 has three mistakes, C2 two, C3 three, C4 three, C5 three. Four mistakes are "missing or too little text" (an absent field, a short symptom, too few read commands, a verification with no expected result), four are "wrong text" (layer, source lesson, evidence source, version), three concern backup and undo, and three stand alone: a write command mixed into the read list, a secret in the evidence, the number of changes. For the thin on-call role: the four missing lines belong to three items (pods/log, leases, endpointslices), and one of those is a wrongly placed API group.</li><li><strong>Level 3 (near the solution):</strong> C1: a short symptom, evidence containing <code>client-key-data</code>, an environment with no version number. C2: only two read commands, a manifest edit with no backup recorded. C3: a <code>systemctl restart</code> inside the read list, the backup placed inside the manifests directory itself, an undo pointing to a different path. C4: the layer "mạng hỏng" is not in the tree, the source lesson 10.9 does not exist, an empty expected-result field. C5: two changes, evidence source "doan-mo", a missing undo field. For 02: V2 means two changes in a row with no verification between them.</li></ul>

<h3>10. CKA-style tasks (practice made up by this lesson — not real exam questions)</h3>
<p>Two tasks have a grader that reads the submitted file, and one pair-drill task has no grader. The real exam is different and not published; this is speed practice for the Troubleshooting domain (the CKA v1.37 curriculum lists it at 30%, covering cluster and node debugging, cluster components, networking and Services) and for the RBAC part of Cluster Architecture — check the curriculum on the CNCF/Linux Foundation pages, and read the current rules on consulting documentation during the exam.</p>
<div class="callout ok"><p><strong>Task A (8 minutes, on a cluster; the grader checks the file).</strong> The file <code>de-thi/kube-scheduler-hong.yaml</code> is a shortened static-pod manifest of the scheduler with one mistake. Find it by comparing with <code>tot/kube-scheduler.yaml</code> or by reading the flags, fix EXACTLY that spot (do not change the image, do not drop a flag), and save it as <code>de-thi/nop-a-….yaml</code>. On a real cluster you do the same with the file in <code>/etc/kubernetes/manifests</code> after backing it up outside that directory.</p></div>
<div class="callout ok"><p><strong>Task B (7 minutes).</strong> Create a read-only ClusterRole <code>mang-doc</code> for cluster networking: <code>get/list/watch</code> on <code>services</code>, <code>pods</code> (core group) and <code>endpointslices</code> (group <code>discovery.k8s.io</code>), plus <code>get</code> on <code>pods/log</code>; and a ClusterRoleBinding of the same name granting it to the group <code>labflow-mang</code>. No <code>*</code>, no <code>secrets</code>. Save both objects in <code>de-thi/nop-b-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Task C (12 minutes, pair drill, no grader).</strong> Ask a friend to break ONE of the three cases C1, C2 or C4 at random while you look away (they record the time of the break). You use only your own runbook, keep a timed log, and must recover within 12 minutes. Your friend scores it with 02 (V1–V3). Done when: the right layer after the first read-only command, and no V1–V3 violation.</p></div>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>Grader <code>06-cham-de.mjs</code> only READS files: it does not know whether the kubelet recreates the Pod or the apiserver accepts the RBAC. Run it on three sample submissions for task A (one correct, three with common mistakes — another typo, deleting the flag, changing the image too) plus the original broken file, and three submissions for task B (one correct; one "lazy" with stars; one placing <code>endpointslices</code> in the wrong API group and binding the wrong user group):</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/06-cham-de.mjs A chay/cka-10-6-lab/de-thi/kube-scheduler-hong.yaml A chay/cka-10-6-lab/de-thi/nop-a-dung.yaml A chay/cka-10-6-lab/de-thi/nop-a-van-sai.yaml A chay/cka-10-6-lab/de-thi/nop-a-xoa-co.yaml A chay/cka-10-6-lab/de-thi/nop-a-doi-them.yaml B chay/cka-10-6-lab/de-thi/nop-b-dung.yaml B chay/cka-10-6-lab/de-thi/nop-b-sao-verb.yaml B chay/cka-10-6-lab/de-thi/nop-b-sai-nhom-api.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự soạn; quy tắc theo kubernetes.io: static pod (tác vụ A) và RBAC (tác vụ B)
BỎ QUA: không kiểm kubelet có dựng lại Pod không, không kiểm apiserver có nhận RBAC không — chỉ đọc tệp nộp.
Tác vụ A — kube-scheduler-hong.yaml: CHƯA ĐẠT
  ✗ cờ lạ: --bind-adress
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-van-sai.yaml: CHƯA ĐẠT
  ✗ cờ lạ: --bind-addres
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-xoa-co.yaml: CHƯA ĐẠT
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-doi-them.yaml: CHƯA ĐẠT
  ✗ đổi thêm ảnh: registry.k8s.io/kube-scheduler:v1.37.1 (đề chỉ cho sửa MỘT dòng hỏng)
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-sao-verb.yaml: CHƯA ĐẠT
  ✗ có động từ ngoài get/list/watch (kể cả dấu *) — vai phải chỉ-đọc
  ✗ có dấu * ở apiGroups/resources — liệt kê rõ
Tác vụ B — nop-b-sai-nhom-api.yaml: CHƯA ĐẠT
  ✗ thiếu quyền get discovery.k8s.io/endpointslices
  ✗ thiếu quyền list discovery.k8s.io/endpointslices
  ✗ thiếu quyền watch discovery.k8s.io/endpointslices
  ✗ binding phải gán cho Group labflow-mang</div>
<p>Model solutions (step-by-step commands and checks) are at the end of the lesson. Do the work first, then open them.</p>

<h3>11. Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Run 01 on tot/ and hong/</td><td>1</td><td>tot/ 0 failed rules; hong/ 14 failed rules; you can explain why the two results differ</td></tr>
<tr><td>Read the errors in so-tay-hong/</td><td>3</td><td>12–14 mistakes with the right page, rule and fix = 3; 8–11 = 2; 4–7 = 1; fewer = 0</td></tr>
<tr><td>The three questions of section 5 (V1–V3)</td><td>1</td><td>each answer names the right rule and reason; all three = 1</td></tr>
<tr><td>On-call role: fix the thin version through 04</td><td>1</td><td>04 prints "Đủ quyền" (enough permissions) and you can explain why endpointslices must sit in the discovery.k8s.io group</td></tr>
<tr><td>Evidence scan (05) and the reason config view --raw is left out</td><td>1</td><td>05 runs on both folders; you name two kinds of secret that leak into evidence</td></tr>
<tr><td>Tasks A and B through 06</td><td>2</td><td>each task PASSED = 1 point</td></tr>
<tr><td>Five cases on the cluster</td><td>1</td><td>all five cases with commands + real log lines = 1; four cases = 0.5; fewer = 0</td></tr>
</tbody></table>
<p>Grade yourself honestly: this score is a tool to know where you stand, not something to hand in. The project milestone below has its own grader (<code>07-cham-moc10.mjs</code>) for the submitted dossier.</p>

<h3>12. What static checks and simulations catch, what they miss — and a real story</h3>
<table><thead><tr><th>The checkers CATCH</th><th>The checkers MISS</th></tr></thead><tbody>
<tr><td>a write/destroy command in a "read-only" step (R04); a backup in the wrong place (R08); an undo that does not mention the copy (R09)</td><td>whether the command runs on your cluster: a wrong <code>crictl</code> flag, a wrong file path, a wrong version — only a drill tells you</td></tr>
<tr><td>secrets that slip into evidence in five familiar patterns (R11, 05)</td><td>secrets in a shape the five patterns do not know; a screenshot with a key inside</td></tr>
<tr><td>an on-call role missing permissions for commands written in the runbook (04)</td><td>extra permissions merged in by another role bound to the group; the default permissions of the cluster; commands not mapped</td></tr>
<tr><td>a drill operator who changes two things in a row, changes before a hypothesis, or never verifies (02)</td><td>whether the times in the log are real — the grader trusts what you write</td></tr>
<tr><td>a layer written on a page that is not in the debugging tree (R05)</td><td>a NEW incident the tree has no branch for; an old runbook after the cluster was upgraded</td></tr>
</tbody></table>
<p>A real story from cuongthai.com itself shows why rule V2 ("one change at a time") must grow into "one person changing at a time". On 03/07/2026 two deploy workflows that run automatically on a push to <code>main</code> raced each other and the feed returned 500 errors because the database schema arrived after the new image. On 06/07/2026 they raced again while recreating the backend container: the container died with <code>Exited (137)</code> and left an orphan container. cuongthai.com's fix was to drop deploy-on-push and deploy only through one manually-run script with a fixed order. Each workflow looked "correct" alone, but two changing the same thing at once meant nobody knew which caused the error. On a cluster the equivalent is two on-call people editing <code>kube-apiserver.yaml</code> together, or one scaling CoreDNS while the other patches kube-proxy. So a good runbook has one more line at the top: <em>who holds the keyboard</em> — one person changes things per incident, the others read evidence and keep the log.</p>
<p>It is also worth reading <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (Kubernetes incidents told by the teams themselves) as a list of "missing runbook pages": for each story ask which page would have stopped it, and which R-rule of ours is still missing. The story already met in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (an upgrade renamed a label; after an upgrade ask "what just changed") is also a runbook lesson: R12 forces the author to record the version for exactly that reason.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "0 failed rules" as "the cluster can be rescued".</strong> The checker reads text, not the cluster. A runbook that is perfect on paper still fails if it lives on the very machine that broke, if the person on call has no SSH to the nodes at midnight, or if it was written for v1.37 while the cluster was upgraded. How to avoid it: keep the runbook in Git outside the cluster, schedule recurring drills (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> builds this for LabFlow) and fix a page every time a drill exposes a mistake.</p></div>

<h3>13. For cuongthai.com: one VPS, one Compose file, one script — and when this mechanism is worth it</h3>
<p>cuongthai.com has no cluster, so none of the five cases above exists there — but it does have real runbooks, written in blood: a post-deploy smoke test that blocks routes returning 404 (after the incident of 02/07/2026); a check before pushing an image (after 18/08/2026, "a green build does not mean the image runs"); a weekly scheduled disk-cleanup job (after a deploy died from <code>no space left on device</code> on 18/08/2026); a script that pins the SHA at the start (after 23/09/2026). Each mechanism is a "runbook page" already automated into code (↪ already learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">deploy-vps 15.4</a>: a one-page runbook for a VPS — this lesson is the cluster version, with machine checks). Mapping to a cluster: a node NotReady from a full disk ↔ the VPS disk dropping to 1.8 GB; "the backend restarts forever" ↔ a Pod in CrashLoopBackOff; first-minute evidence ↔ <code>docker ps -a</code>, <code>docker logs</code> and <code>journalctl</code> (see <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">docker 11.3</a>); secrets in the <code>.env</code> on the VPS ↔ exactly the thing that must NEVER enter an evidence folder.</p>
<p>One difference worth remembering: a VPS usually has one SSH path, whoever gets in gets everything; there is no "read-only role" for the person on call — and for one person running one VPS that is not a problem. When a checkable runbook + on-call role + case log like this lesson's become worth it: when <em>more than one person</em> has to handle incidents, when an incident changes hands between shifts, or when a customer asks who changed what and when. For a one-person web like cuongthai.com, writing a short "symptom — cause — how to stop it next time" note after every incident (as the team already does) is enough; building a cluster just to have something to debug adds on-call cases without adding value.</p>

<h3>14. How it is done at a company</h3>
<ul><li><strong>The runbook lives in Git, outside the cluster, reviewed like code.</strong> Each page has an owner, the cluster version it applies to and the date of its last drill; pages change through pull requests; automatic checks (exactly the kind of 01 and 05) run in CI.</li><li><strong>A read-only on-call role per group, high privileges for only a few people.</strong> <code>cluster-admin</code> is not used day to day; there is a break-glass access that is logged and expires. Allowing <code>kubectl exec</code> or reading Secrets is a decision of the cluster owner, not a default.</li><li><strong>Touching the control plane goes through a change request.</strong> Editing a static-pod manifest, changing an apiserver flag, touching etcd: there is a ticket, a reviewer, a time window, a backup and a pre-written undo — exactly the fields R07–R10 of the lab.</li><li><strong>Scheduled game days.</strong> The team deliberately breaks one thing in a test environment, times it, scores it with the same rules as V1–V3, then fixes the pages. Recovery time per case is tracked to see the trend, not to blame people.</li><li><strong>Preventing secret leaks is a process, not memory.</strong> A secret scanner runs over files and logs before they are attached to a ticket; bootstrap tokens and kubeconfigs count as cluster-level secrets.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> depending on the provider you usually cannot reach the control-plane machines, so C2/C3-style cases are the provider's job; but nodes (C1), the CoreDNS/CNI/kube-proxy add-ons (C4, C5), quotas, scheduling and the on-call role remain your team's work — read each provider's documentation to see how far it goes.</li></ul>
<p><strong>How an intern DevOps will meet this in the first week on a project:</strong> you are unlikely to be asked to edit a control plane. More often you are asked to read the existing runbook, shadow the person on call, capture first-minute evidence from a checklist, update an old page when the cluster version changed, or rerun a drill. Three habits make you look professional at once: ask "who holds the keyboard?", type only read-only commands until you have a hypothesis, and never paste a kubeconfig into chat.</p>

<h3>15. What the interviewer will ask</h3>
<ul><li><strong>(Intern/fresher) A node shows NotReady. What do you do first?</strong> Sample: <code>kubectl describe node</code> to read the Ready condition (Unknown or False) and Events; Unknown usually means the control plane is not receiving news from the kubelet, False means the kubelet itself reports not ready (for example a dead runtime); then SSH to the node, <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>; write it down before fixing. Follow-up: "why does the node stay Ready for a while right after the kubelet stops?" — because the control plane only marks it after the heartbeat grace period (lesson 10.2). Common mistake: rebooting or draining the node at once without knowing the cause.</li><li><strong>(Intern/fresher) What makes a good runbook different from a poor one?</strong> Sample: the symptom copied verbatim; a few read-only commands that tell hypotheses apart; ONE change, with a backup and an undo; a way to verify after the fix; no secrets. Follow-up: "why must the first step be read-only?" — because changing state before you understand destroys evidence and may make things worse. Common mistake: writing "restart it and see".</li><li><strong>(1–2 years) <code>kubectl</code> says connection refused. What do you do?</strong> Sample: tell a dead apiserver from a wrong kubeconfig: SSH to the control plane, <code>crictl ps -a | grep kube-apiserver</code>; if Exited, <code>crictl logs</code> then fix the manifest (backed up); if Running, check the server/port in the kubeconfig. Follow-up: "is etcd the culprit?" — check the etcd container and what the apiserver log says about the connection. Common mistake: editing the manifest without a backup, or changing two places at once.</li><li><strong>(3+ years) Design on-call permissions for a production cluster.</strong> Sample: a read-only role per group (list resources, no stars, no Secrets), verified by comparing the runbook commands against the permissions; <code>exec</code> and port-forward granted separately with an expiry; an audited break-glass access; control-plane changes through a change request; recurring drills. Follow-up: "is reading a Secret 'read-only'?" — by verb yes, by risk it hands out keys. Common mistake: granting <code>cluster-admin</code> to the whole group to avoid friction.</li></ul>

<h3>16. 🚀 Extra challenge</h3>
<ul><li>Add rule <strong>R14</strong> to <code>01-kiem-so-tay.mjs</code> (copy it into <code>tmp/</code> so the original stays untouched): every page must have a <code>nguoi-duyet</code> (reviewer) field and a <code>ngay-dien-tap</code> (drill date) field in YYYY-MM-DD form. Write two test folders — one passing, one failing — and print the result.</li><li>Write three more pages for the remaining cases of chapter 10: a dead containerd (10.2, experiment B), disk pressure (10.2, experiment C), and a hidden CNI config file (10.4, experiment A). For each page 01 must print 0 failed rules and 02 must be able to score your log.</li><li>Make 04 read one more Role in <code>kube-system</code> that allows reading the <code>coredns</code> ConfigMap (the Corefile) WITHOUT opening ConfigMaps cluster-wide. Write in the README why a namespaced Role is safer than a ClusterRole for this.</li></ul>

<h3>🛠 Project milestone 10 — the LabFlow cluster runbook, written from five cluster-breaking drills</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used for milestones 0–9). Milestone 9 proved you can <em>hand out disks for real data</em>; milestone 10 proves you can <em>rescue the cluster when it breaks</em> — with a runbook other people can use, checked by machine and measured by five real breakages. So the grader can be shared, every topic keeps the five cases C1–C5 and their codes; your topic decides the <em>explanation</em> in the README (table at the end).</p>
<h3>✅ Required for the milestone</h3>
<ol><li>A folder <code>labflow-cluster/moc10/</code> in Git containing: <code>so-tay/</code> (five pages <code>trang-c1.yaml</code>…<code>trang-c5.yaml</code> OF YOUR CLUSTER, copied from <code>so-tay-tot/</code> and then replaced with real log lines), <code>so-tay/bang-chung-o-dau.md</code> (the page "where the evidence is and how long it lives" from the 🛠 section of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>, with your cluster's real values), <code>nhat-ky-ca.yaml</code> (REAL times of the five cases), <code>oncall/</code> (your ClusterRole and ClusterRoleBinding), <code>bang-chung/</code> (a folder captured with <code>chup-bang-chung.sh</code> for at least one case), <code>de-thi/nop-a.yaml</code>, <code>de-thi/nop-b.yaml</code>, <code>ho-so-moc10.yaml</code>, <code>docs/</code> (output of 01, 02, 04, 05, 06, 07) and <code>README.md</code>.</li><li>All five pages say <code>nguon-bang-chung: cum-that</code> and <code>bang-chung-that</code> holds log lines you copied from your own cluster; <code>node 01-kiem-so-tay.mjs so-tay --cum-that</code> prints <code>Tổng: 0 phép ✗</code>.</li><li>Case log: all five cases have a successful verification, 0 V1–V3 violations according to 02, and the README says which case was slower than the 15-minute target and why.</li><li>On-call role: 04 prints "Đủ quyền" for your runbook; the README lists which commands need their own permission (like <code>exec</code>) and your decision (grant or not, who approves).</li><li>The <code>bang-chung/</code> folder passes 05 with 0 matches.</li><li>The two CKA-style tasks of section 10 pass <code>06-cham-de.mjs</code>.</li><li><code>node 07-cham-moc10.mjs ho-so-moc10.yaml</code> prints <code>Điểm: 10/10</code>. The score is measured — if an item cannot be done, write the reason in the README instead of filling it in to look good. The repo has a <code>moc-10</code> tag pinning exactly what was graded (remember the incident of 23/09/2026: the script pushed <code>HEAD</code> at push time instead of the commit that was deployed, and 26 undeployed commits reached GitHub).</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Add the three pages of the section 16 challenge (containerd, disk pressure, CNI) and reach 0 failed rules for all eight pages.</li><li>Ask a friend to play the first-time on-call person, with only <code>so-tay/</code> and the read-only role, and rescue a case you pick at random (task C). Write in the README which line they stumbled on and how you changed the page.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 project</td><td>Who in the five-person team is on call which week, who is in the <code>labflow-oncall</code> group, and who you ask — and where you record it — when someone needs higher privileges</td></tr>
<tr><td>(b) A "mock bank" cluster</td><td>Add two fields to every page, <code>nguoi-duyet</code> and <code>ngay-dien-tap</code> (the R14 challenge), and a change-request process before editing a control-plane manifest with a logged break-glass access</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>A sixth page "Pods cannot reach each other": walk the 10.4 networking ladder and record which rung is NOT broken; describe how to tell a NetworkPolicy block from a broken CNI (which evidence differs?) — write only what you measured on your own cluster</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI work</td><td>A sixth page "Pending Pod with Events": separate it from case C2 (Pending with EMPTY Events). Record the real event line when a Pod is Pending because of the GPU node's taint and the Pod has no toleration, and say how it differs from a dead scheduler</td></tr>
<tr><td>(e) Self-chosen</td><td>2–3 sentences: the scariest incident for your topic, which runbook page rescues it, and what you measured to prove someone else can use that page</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-so-tay.mjs … --cum-that</code> on your <code>so-tay/</code> prints 0 failed rules, and every evidence line is one you really saw.</li><li>The five cases have a log with real times and 02 prints 0 violations; the cleanup has run (or the README says exactly what you kept).</li><li><code>07-cham-moc10.mjs</code> prints <code>Điểm: 10/10</code>, the README lists the command for each field; the repo has the tag <code>moc-10</code>.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + the <code>moc-10</code> tag</li><li>the <code>so-tay/</code> folder and the last line of <code>docs/cham-moc10.txt</code></li></ul>
<p>Sample dossier: this is a SAMPLE the lesson made up (not real measurements) so you see the file shape to fill in; paths are those of the lesson repo — in your repo change them to <code>so-tay</code>, <code>nhat-ky-ca.yaml</code>…</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN. Đường dẫn là của kho bài; ở repo của bạn đổi lại.
deTai: c                      # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
soTay: chay/cka-10-6-lab/so-tay-tot          # ở repo bạn: so-tay/
nhatKyCa: chay/cka-10-6-lab/nhat-ky-ca-mau.yaml
vaiOnCall: chay/cka-10-6-lab/oncall/clusterrole-doc.yaml
bangChung: chay/cka-10-6-lab/bang-chung-mau
deThi:
  A: chay/cka-10-6-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-10-6-lab/de-thi/nop-b-dung.yaml
cum:                          # năm ca đã phá và chữa trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "ssh w1 sudo systemctl stop kubelet ; kubectl get nodes ; ssh w1 sudo systemctl start kubelet", ketQua: true }
  - { ma: C2, lenh: "sửa cờ kube-scheduler.yaml ; kubectl get pods -o wide ; chép bản sao về", ketQua: true }
  - { ma: C3, lenh: "sửa cổng etcd trong kube-apiserver.yaml ; crictl ps -a ; chép bản sao về", ketQua: true }
  - { ma: C4, lenh: "kubectl -n kube-system scale deploy coredns --replicas=0 ; nslookup ; scale về số cũ", ketQua: true }
  - { ma: C5, lenh: "patch nodeSelector kube-proxy ; wget Service mới ; gỡ nodeSelector", ketQua: true }</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>Two gradings: the sample dossier, and a deliberately "thin" one (broken runbook, hasty log, thin role, leaked evidence, two wrong submissions, two cases not recorded). The sample dossier only gets <strong>9/10</strong> — not because of a mistake, but because the lesson's sample runbook pages carry the label <code>mau-cua-bai</code>: the grader refuses to give the "evidence from a real cluster" point for something that never ran on your cluster. The final point can only be earned by you, on your cluster.</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/07-cham-moc10.mjs chay/cka-10-6-lab/ho-so-moc10-mau.yaml
node chay/cka-10-6-lab/07-cham-moc10.mjs chay/cka-10-6-lab/ho-so-moc10-thieu.yaml</code></pre>
<div class="out">Chấm ho-so-moc10-mau.yaml — đề tài: c
  ✓ sổ tay qua 01 với 0 phép ✗ (hiện 0) (+2/2)
  ✗ đủ 5 trang C1–C5 có nguon-bang-chung: cum-that (bằng chứng chép từ cụm của bạn) (+0/1)
  ✓ nhật ký ca qua 02: 5/5 ca khôi phục, 0 vi phạm (+2/2)
  ✓ vai on-call đủ quyền cho mọi lệnh kubectl trong sổ tay (04) (+1/1)
  ✓ thư mục bằng chứng sạch bí mật (05) (+1/1)
  ✓ tác vụ A qua 06 (+1/1)
  ✓ tác vụ B qua 06 (+1/1)
  ✓ bằng chứng đo trên cụm: 5/5 ca có lệnh và ketQua: true (+1/1)
Điểm: 9/10</div>
<div class="out">Chấm ho-so-moc10-thieu.yaml — đề tài: c
  ✗ sổ tay qua 01 với 0 phép ✗ (hiện 14) (+0/2)
  ✗ đủ 5 trang C1–C5 có nguon-bang-chung: cum-that (bằng chứng chép từ cụm của bạn) (+0/1)
  ✗ nhật ký ca qua 02: 2/5 ca khôi phục, 4 vi phạm (+0/2)
  ✗ vai on-call đủ quyền cho mọi lệnh kubectl trong sổ tay (04) (+0/1)
  ✗ thư mục bằng chứng sạch bí mật (05) (+0/1)
  ✗ tác vụ A qua 06 (+0/1)
  ✗ tác vụ B qua 06 (+0/1)
  ~ bằng chứng đo trên cụm: 3/5 ca có lệnh và ketQua: true (+0.6/1)
Điểm: 0.6/10</div>

<h3>✅ Model solution (read only after doing the work)</h3>
<p><strong>Section 4 — full output of 01 on so-tay-hong/:</strong></p>
<div class="out">== chay/cka-10-6-lab/so-tay-hong (5 trang)
  trang-c1.yaml (C1): 3 ✗
     ✗ R02: triệu chứng quá ngắn (9 ký tự &lt; 40) — chép NGUYÊN VĂN thông báo lỗi
     ✗ R11: bằng chứng chứa bí mật: client-key-data trong kubeconfig
     ✗ R12: moi-truong chưa ghi phiên bản (dạng v1.NN)
  trang-c2.yaml (C2): 2 ✗
     ✗ R03: chỉ có 2 lệnh chỉ-đọc (&lt; 3)
     ✗ R08: đụng vùng nhạy (/etc/kubernetes, etcd, kubelet config) mà chưa ghi sao-luu
  trang-c3.yaml (C3): 3 ✗
     ✗ R04: lệnh "chỉ đọc" lại có lệnh GHI/PHÁ: systemctl restart
     ✗ R08: bản sao lưu nằm TRONG /etc/kubernetes/manifests — phải để ngoài thư mục đó
     ✗ R09: hoan-tac không nhắc đường dẫn sao lưu "/etc/kubernetes/manifests/kube-apiserver.yaml.bak"
  trang-c4.yaml (C4): 3 ✗
     ✗ R05: tầng "mạng hỏng" không phải lá nào của cây gỡ lỗi (bài 10.1)
     ✗ R06: bài gốc "cka-10-9-khong-co" không phải bài chương 10
     ✗ R10: kiem-chung phải có cả lenh và mong (điều kiểm được)
  trang-c5.yaml (C5): 3 ✗
     ✗ R01: thiếu trường bắt buộc "hoan-tac"
     ✗ R07: có 2 thay đổi — mỗi lần chỉ đổi MỘT thứ
     ✗ R13: nguon-bang-chung "doan-mo" phải là cum-that hoặc mau-cua-bai
  Tổng: 14 phép ✗</div>
<table><thead><tr><th>Page</th><th>Rule</th><th>Fix</th></tr></thead><tbody>
<tr><td>C1</td><td>R02</td><td>copy the message verbatim: "kubectl get nodes: STATUS of w1 changes from Ready to NotReady …"</td></tr>
<tr><td>C1</td><td>R11</td><td>delete the <code>client-key-data</code> line; never run <code>kubectl config view --raw</code> to collect evidence; if it was already pasted somewhere, rotate the certificate/key of that user</td></tr>
<tr><td>C1</td><td>R12</td><td>write <code>kubeadm v1.37</code> (or the version of your cluster) into the environment field</td></tr>
<tr><td>C2</td><td>R03</td><td>add two read-only commands: <code>crictl logs --tail=20 …</code> and <code>grep -n bind-ad …</code> (or another command that tells hypotheses apart)</td></tr>
<tr><td>C2</td><td>R08</td><td>add <code>sao-luu: /root/cp-backup/kube-scheduler.yaml.truoc</code> (outside the manifests directory) and remember to really create the copy</td></tr>
<tr><td>C3</td><td>R04</td><td>remove <code>systemctl restart kubelet</code> from the read-only list (if you want to keep it, move it into the change field — but then R07 fails; it is not a needed change anyway)</td></tr>
<tr><td>C3</td><td>R08</td><td>change <code>sao-luu</code> to <code>/root/cp-backup/kube-apiserver.yaml.truoc</code></td></tr>
<tr><td>C3</td><td>R09</td><td>fix the undo so it mentions the new backup path</td></tr>
<tr><td>C4</td><td>R05</td><td>restore a real tree layer: the cluster DNS leaf of the 10.1 tree</td></tr>
<tr><td>C4</td><td>R06</td><td>the source lesson is <code>cka-10-4-mang-hong</code></td></tr>
<tr><td>C4</td><td>R10</td><td>fill the expected result: an Address line with the ClusterIP of the web Service</td></tr>
<tr><td>C5</td><td>R01</td><td>add the undo field</td></tr>
<tr><td>C5</td><td>R07</td><td>keep only ONE change: the patch that removes the nodeSelector; <code>rollout restart</code> is the second change — drop it</td></tr>
<tr><td>C5</td><td>R13</td><td>set the evidence source to <code>cum-that</code> (once real logs are copied) or <code>mau-cua-bai</code></td></tr>
</tbody></table>
<p><strong>Section 5 — the three questions of 02.</strong> (1) In the hasty C1, the <code>thay-doi</code> restarting containerd at 21:01:00 comes BEFORE the <code>gia-thuyet</code> at 21:01:30: violation V1; moreover containerd is unrelated (the kubelet is what stopped), so this change is both useless and noisy for the evidence. (2) In C3, three changes in a row (restart kubelet, restart containerd, then fix the port) with no verification between them: violation V2; if the cluster finally recovers you only know "one of three things" cured it — in fact only the last change (fixing the port) relates to the cause, the other two were guesses and added risk. (3) C5 stops at a <code>thay-doi</code> with no <code>kiem-chung</code> at all: violation V3; removing the nodeSelector has not proven that the new Service works.</p>
<p><strong>Section 6 — fixing the thin role.</strong> Copy <code>clusterrole-doc.yaml</code> as the base, or add to the thin one: a rule for <code>pods/log</code> (verb get), one for <code>leases</code> in the <code>coordination.k8s.io</code> group, <strong>move</strong> <code>endpointslices</code> out of the core group into <code>discovery.k8s.io</code>, and the extras (<code>metrics.k8s.io</code>, <code>/metrics</code>) if your runbook uses <code>kubectl top</code> or <code>get --raw /metrics</code>. 04 prints "Đủ quyền" once all three missing items (four ✗ lines) are patched.</p>
<p><strong>Task A — solution.</strong> Offline (graded by 06): fix the typo and submit.</p>
<pre><code class="language-bash">sed 's/--bind-adress=/--bind-address=/' chay/cka-10-6-lab/de-thi/kube-scheduler-hong.yaml &gt; chay/cka-10-6-lab/de-thi/nop-a-cua-ban.yaml
node chay/cka-10-6-lab/06-cham-de.mjs A chay/cka-10-6-lab/de-thi/nop-a-cua-ban.yaml</code></pre>
<p>On a cluster, with the real file: back it up outside the manifests directory, find the odd line by reading the flags, fix exactly one line, then wait for the kubelet to recreate the static pod and verify with crictl:</p>
<pre><code class="language-bash">sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml.truoc
sudo grep -n -e '- --' /etc/kubernetes/manifests/kube-scheduler.yaml     # đọc từng cờ, tìm chữ gõ sai
sudo sed -i 's/--bind-adress=/--bind-address=/' /etc/kubernetes/manifests/kube-scheduler.yaml
watch sudo crictl ps -a --name kube-scheduler     # Ctrl-C khi thấy container mới Running</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the two copies differ in exactly one line (<code>diff</code> between the backup and the new file shows the flag line); a new kube-scheduler container is in STATE Running after a few tens of seconds (longer if the kubelet is backing off). <strong>Done when</strong> any Pod that was Pending gets placed.</p></div>
<p><strong>Task B — solution.</strong> The quickest way is to generate the frame with an imperative command and add the rule for <code>pods/log</code> by hand (its verb differs from the other three so it cannot share a rule); or write it by hand like <code>de-thi/nop-b-dung.yaml</code>.</p>
<pre><code class="language-bash">kubectl create clusterrole mang-doc --verb=get,list,watch --resource=services,pods,endpointslices.discovery.k8s.io --dry-run=client -o yaml &gt; nop-b-cua-ban.yaml
# thêm tay vào cuối mục rules:  - apiGroups: [""]  resources: [pods/log]  verbs: [get]
echo '---' &gt;&gt; nop-b-cua-ban.yaml
kubectl create clusterrolebinding mang-doc --clusterrole=mang-doc --group=labflow-mang --dry-run=client -o yaml &gt;&gt; nop-b-cua-ban.yaml
node chay/cka-10-6-lab/06-cham-de.mjs B nop-b-cua-ban.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the command <code>kubectl create clusterrole … --dry-run=client</code> needs kubectl to reach the cluster (to look up resources) and prints the ClusterRole YAML with the three resources; after you add the <code>pods/log</code> rule and append the binding, 06 prints <code>Tác vụ B — nop-b-cua-ban.yaml: ĐẠT</code>. <strong>Done when</strong> that line appears and you can explain why <code>pods/log</code> must be a separate rule.</p></div>
<p><strong>Task C — how it is graded.</strong> The grader reads the log you kept: "right layer after the first read-only command" means the first <code>gia-thuyet</code> line names the right layer; "no violation" means 02 prints 0 violations for that case; recovery within 12 minutes is counted from the break time your friend recorded.</p>

<h3>17. Related knowledge — where to go next</h3>
<ul><li><strong>Reread the source lessons of the five cases:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>; then take the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-7-quiz">chapter 10 quiz</a>.</li><li><strong>Link to other chapters:</strong> the RBAC role in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, audit logs in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>, draining when you repair a node in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>, the etcd restore drill in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> — a runbook for etcd is just one more page with the same frame.</li><li><strong>Used again:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">lesson 13.3</a> (a timed game day) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">lesson 13.4</a> (runbook hand-over).</li><li><strong>Learned in another course:</strong> the hypothesis–verification loop in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">debug-co-phuong-phap 1.4</a> and layering in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1</a>; <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">journalctl (linux-bash 10.3)</a> for evidence on the node.</li><li><strong>To be learned in depth in:</strong> the <a href="/courses/incident-response">incident-response</a> course (handling incidents, postmortems, a full on-call process) and <a href="/courses/observability-monitoring">observability-monitoring</a> (alerts that fire before the person on call has to open a runbook). Roadmaps: <a href="/roadmap/devops">DevOps</a> and <a href="/roadmap/kubernetes">Kubernetes</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-kiem-so-tay.mjs</code> on <code>so-tay-tot/</code>, then on <code>so-tay-hong/</code>; without looking at the solution, write on paper the first three mistakes you find by eye.</li><li>Copy <code>so-tay-tot/trang-c4.yaml</code> to <code>tmp/</code>; change <code>thay-doi</code> to two commands; run 01 and confirm which rule fails.</li><li>Run <code>02-cham-ca.mjs</code> on <code>nhat-ky-ca-voi.yaml</code>; edit a copy in <code>tmp/</code> until C1 has no violation by adding exactly one <code>gia-thuyet</code> line at a sensible place.</li><li>Run <code>04-rbac-doc.mjs</code> with <code>clusterrole-doc-thieu.yaml</code>; fix a copy so it reports "Đủ quyền" (enough permissions).</li><li>If you have a cluster: break and repair exactly ONE case (C4 is the safest), stamp the times with <code>date +%T</code>, and fill one runbook page with real log lines.</li></ol><p><strong>Done when:</strong> (a) you can name which R rule catches each mistake you found; (b) the three programs 01, 02, 04 print clean results on your fixed copies; (c) if you did step 5, your page says <code>nguon-bang-chung: cum-that</code> and passes 01.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Runbook</span><span class="v">a step-by-step document for one kind of incident that someone who has never seen the cluster can follow</span></div>
  <div class="kv"><span class="k">On-call</span><span class="v">the person who receives alerts and handles incidents outside office hours on a rotation</span></div>
  <div class="kv"><span class="k">Break-glass</span><span class="v">a way to obtain elevated rights temporarily during an incident, logged and self-expiring</span></div>
  <div class="kv"><span class="k">Game day</span><span class="v">a session where the team breaks something on purpose in a test environment, times it and scores the response</span></div>
  <div class="kv"><span class="k">ClusterRole</span><span class="v">a set of permissions not tied to one namespace; needs a ClusterRoleBinding to be granted to a user or group</span></div>
  <div class="kv"><span class="k">Static pod</span><span class="v">a pod the kubelet builds from a file in the node's manifests directory, without the scheduler</span></div>
  <div class="kv"><span class="k">Evidence</span><span class="v">real output of read-only commands, copied verbatim, captured before any fix</span></div>
  <div class="kv"><span class="k">MTTR (mean time to recovery)</span><span class="v">the average from the start of an incident until service is back; in this lab we measure each case separately</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>A runbook is code for a reader who is panicking: check it by machine (all fields, read steps that do not write, a backup, no leaked secret) and by a real drill.</li><li>Every page: verbatim symptom → a leaf of the 10.1 tree → a few read-only commands → ONE change with a backup and an undo → a verification command.</li><li>The method can be scored too: changing before a hypothesis (V1), changing two things in a row (V2) and never verifying (V3) are the three classic violations.</li><li>The on-call role must MATCH the commands in the runbook: too little and the person on call is blocked exactly when needed, too much (especially Secrets) hands over the keys of the whole cluster.</li><li>Evidence that leaves the team must be scanned for secrets; kubeconfigs, keys and kubeadm tokens never go into a ticket.</li><li>Static checks do not replace the drill: only a real cluster gives real log lines and real times.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters (kubernetes.io)</span><span class="lc-sub">The official page on debugging clusters: checking nodes, component logs, failure kinds — compare it against each page of your runbook.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization (kubernetes.io)</span><span class="lc-sub">ClusterRole, ClusterRoleBinding, nonResourceURLs and default permissions — to self-check your on-call role.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Create static Pods (kubernetes.io)</span><span class="lc-sub">How the kubelet reads the manifests directory — the basis of cases C2 and C3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">The crictl ps -a and crictl logs commands to use when kubectl is silent.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Kubernetes incidents told by the teams themselves; read each story as a "missing runbook page".</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: Troubleshooting carries the largest weight in the curriculum.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">debug-co-phuong-phap 6.1 — Which layer is wrong</span><span class="lc-sub">The method behind chapter 10, already learned in the debugging course.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">13.3 — Incident game day</span><span class="lc-sub">Where you will rerun these cases against the clock on the LabFlow cluster.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Lab + Mốc dự án 10</span>
<h2>Sổ tay gỡ lỗi của cụm LabFlow: kiểm 13 phép trên năm trang, chấm nhật ký năm lần phá cụm, kiểm vai on-call chỉ-đọc, rồi tự phá và tự chữa trên cụm của bạn — Mốc dự án 10</h2>
<p class="lead">Năm bài của chương 10 dạy từng mảnh: phương pháp gỡ lỗi (10.1), node NotReady (10.2), control plane hỏng (10.3), mạng hỏng (10.4), log và chỉ số (10.5). Bài này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm trên một "sổ tay gỡ lỗi" năm trang, tìm 14 lỗi trong bản hỏng, chấm nhật ký của năm lần phá cụm, kiểm xem vai on-call chỉ-đọc có đủ quyền cho mọi lệnh trong sổ tay không, rồi làm thật năm ca trên cụm 3 máy ảo của bạn. Kết quả là Mốc dự án 10 của cụm LabFlow: một sổ tay mà người chưa từng thấy cụm của bạn vẫn dùng được lúc 2 giờ sáng.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-10-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-10-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (câu hỏi đầu tiên "kubectl nói gì?", cây gỡ lỗi, ghi giả thuyết trước khi sửa, chỉ đổi MỘT thứ), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> (NotReady do ai nói: kubelet im lặng thì Ready=Unknown, runtime chết thì Ready=False), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> (static pod, <code>crictl</code>, scheduler chết thì Pod mới Pending mà Events trống, apiserver chết thì kubectl câm), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> (thang năm nấc của mạng; CoreDNS về 0 bản; kube-proxy dừng thì Service cũ chạy còn Service mới hỏng) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a> (bốn nguồn bằng chứng: sự kiện, log container, log thành phần, chỉ số — mỗi nguồn sống bao lâu). Bài này KHÔNG dạy lại những điều đó: nó bắt bạn dùng chúng cùng lúc và đo xem bạn dùng có đúng không. Phần chạy trên cụm cần cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; có thể dùng cụm kind nhưng hai ca sửa manifest control plane (C2, C3) cần vào container node bằng <code>docker exec</code> thay cho <code>ssh</code>.</p></div>

<h3>1. Đề bài: ticket cho đội on-call của LabFlow</h3>
<p>Ticket <code>LABFLOW-OPS-10</code>: đội dev của LabFlow sắp có người trực (on-call) luân phiên. Sổ tay (runbook) hiện chỉ là vài dòng "restart thử xem". Yêu cầu: một người chưa từng thấy cụm, chỉ có <em>trang sổ tay</em> và <em>quyền chỉ-đọc</em>, phải khoanh đúng tầng và cứu được năm sự cố thường gặp mà bạn đã học ở chương 10. Sổ tay phải kiểm được như kiểm mã: không lệnh phá hoại trong bước "chỉ đọc", không lộ khoá, có bản sao lưu và cách hoàn tác, có cách kiểm sau khi sửa.</p>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-so-tay.mjs</code> trên <code>so-tay-tot/</code> (0 phép ✗) và trên <code>so-tay-hong/</code>; tìm và sửa 14 lỗi (mục 4)</li><li>Chạy <code>02-cham-ca.mjs</code> trên hai nhật ký mẫu; giải thích ba luật V1–V3 và vì sao chúng có mặt (mục 5)</li><li>Chạy <code>03-kubectl-sinh.sh</code> (kubectl thật) và <code>04-rbac-doc.mjs</code>; sửa vai on-call "thiếu" cho tới khi 04 báo đủ quyền (mục 6)</li><li>Quét hai thư mục bằng chứng bằng <code>05-quet-bang-chung.mjs</code>; hiểu vì sao <code>chup-bang-chung.sh</code> không có <code>kubectl config view --raw</code> (mục 7)</li><li>Làm hai tác vụ kiểu CKA qua <code>06-cham-de.mjs</code> (mục 10)</li><li>Trên cụm của bạn: phá và chữa năm ca C1–C5, ghi giờ thật vào nhật ký, viết năm trang sổ tay bằng dòng log thật (mục 8)</li></ol>

<h3>2. Sổ tay gỡ lỗi là gì, và vì sao phải kiểm nó như kiểm mã</h3>
<p>Liên tưởng: sổ tay giống tờ hướng dẫn thoát hiểm dán ở cửa thang máy. Người đọc nó là người đang hoảng, không phải người viết ra nó. Vì vậy mỗi dòng phải làm được mà không cần hiểu cả toà nhà. Sổ tay (<strong>runbook</strong> — tài liệu từng bước cho một loại sự cố) cũng có lỗi như mã: sai tên cờ, quên bước sao lưu, lệnh "xem thử" thực ra lại ghi, hoặc dán nguyên khoá riêng của cụm vào trang cho "dễ tra". Chỉ khác là lỗi trong sổ tay lộ ra đúng lúc tệ nhất.</p>
<p>Mỗi trang của lab có cùng một khung — bạn đã thấy các mảnh của nó ở chương 10, bây giờ gom lại thành tệp YAML:</p>
<pre><code class="language-yaml"># Trang sổ tay MẪU của bài (mô tả điều bài 10.3 nói sẽ thấy — KHÔNG phải log thật). Bạn thay bằng dòng THẬT từ cụm của bạn.
ca: C2
tieu-de: "Pod mới Pending, Events trống: scheduler không chạy"
moi-truong: "kubeadm v1.37, containerd, cp1 + w1 + w2 (điền kubeadm version -o short của cụm bạn)"
trieu-chung: "kubectl get pods -o wide: STATUS Pending, cột NODE là &lt;none&gt;; kubectl describe pod: phần Events không có dòng Scheduled hay FailedScheduling"
tang: "control plane (scheduler/controller-manager/…)"
bai-goc: cka-10-3-control-plane-hong
lenh-chi-doc:
  - "kubectl -n kube-system get pods -l component=kube-scheduler"
  - "ssh cp1 'sudo crictl ps -a --name kube-scheduler'"
  - "ssh cp1 'sudo crictl logs --tail=20 $(sudo crictl ps -a --name kube-scheduler -q | head -n 1)'"
  - "ssh cp1 'sudo grep -n bind-ad /etc/kubernetes/manifests/kube-scheduler.yaml'"
nguon-bang-chung: mau-cua-bai
bang-chung-that: "crictl ps -a: container kube-scheduler mới nhất ở STATE Exited, ATTEMPT tăng dần; crictl logs báo cờ không nhận ra (theo bài 10.3)"
thay-doi:
  - "sửa đúng một dòng trong /etc/kubernetes/manifests/kube-scheduler.yaml: --bind-adress thành --bind-address"
sao-luu: "/root/cp-backup/kube-scheduler.yaml.truoc (bản đang có, chép TRƯỚC khi sửa, nằm ngoài thư mục manifests)"
hoan-tac: "chép /root/cp-backup/kube-scheduler.yaml.truoc về /etc/kubernetes/manifests/kube-scheduler.yaml"
kiem-chung:
  lenh: "kubectl get pods -o wide"
  mong: "các pod Pending chuyển Running trên worker; sự kiện Scheduled xuất hiện"</code></pre>
<p>Hai chi tiết cần đọc kỹ. Thứ nhất, <code>tang</code> phải là một <em>lá</em> của cây gỡ lỗi ở bài 10.1 — nên sổ tay và cây không thể nói hai ngôn ngữ khác nhau. Thứ hai, <code>nguon-bang-chung: mau-cua-bai</code>: trang mẫu của bài chỉ MÔ TẢ điều mà bài 10.3 nói bạn sẽ thấy; trang của bạn phải ghi <code>cum-that</code> và chứa dòng log bạn chép từ cụm của bạn. Bộ chấm ở mốc cuối trừ điểm nếu bạn để nguyên <code>mau-cua-bai</code> — để không ai nộp "bằng chứng" do mình đoán.</p>
<p>Một buổi diễn tập đi theo sáu bước, và bước nào cũng để lại dấu vết trong nhật ký để bộ chấm 02 đọc:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phá có kế hoạch</span><span class="lz-d">Ghi trạng thái ban đầu và giờ phá; sao lưu tệp sẽ sửa ra ngoài thư mục manifests.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chụp bằng chứng</span><span class="lz-d">Chỉ lệnh chỉ-đọc: kubectl nói gì, node nào, Pod hệ thống nào, sự kiện nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giả thuyết</span><span class="lz-d">Một câu kèm "nếu đúng thì thấy gì, nếu sai thì thấy gì".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">MỘT thay đổi</span><span class="lz-d">Đúng một lệnh hoặc một dòng sửa, đã có cách hoàn tác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm chứng</span><span class="lz-d">Chạy lệnh trong trường kiem-chung; chưa đạt thì quay lại bước 2, không chồng thêm thay đổi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi sổ tay</span><span class="lz-d">Chép dòng log THẬT vào trang, đặt nguon-bang-chung: cum-that.</span></div>
</div>
<p>Năm ca của lab lấy từ chương 10 và phủ năm tầng của cây gỡ lỗi — mỗi ca là một trang sổ tay:</p>
<table><thead><tr><th>Ca</th><th>Cách phá (bạn làm trên cụm lab)</th><th>Triệu chứng đầu tiên</th><th>Tầng trong cây 10.1</th><th>Học kỹ ở</th></tr></thead><tbody>
<tr><td>C1</td><td>dừng kubelet trên một worker</td><td>node chuyển NotReady, điều kiện Ready = Unknown</td><td>node</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a></td></tr>
<tr><td>C2</td><td>sửa sai một cờ của kube-scheduler</td><td>Pod mới Pending, cột NODE trống, Events trống</td><td>control plane (scheduler)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a></td></tr>
<tr><td>C3</td><td>đổi cổng etcd trong kube-apiserver.yaml</td><td>kubectl báo connection refused</td><td>control plane (apiserver)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a></td></tr>
<tr><td>C4</td><td>đưa CoreDNS về 0 bản</td><td>tên Service không phân giải, tên đúng cũng lỗi</td><td>DNS cụm</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a></td></tr>
<tr><td>C5</td><td>thêm nodeSelector lạ cho DaemonSet kube-proxy</td><td>Service cũ thông, Service mới treo</td><td>Service/kube-proxy</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a></td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl có trả lời không?</div><div class="lz-nsub">Nếu "refused" → C3 (apiserver). Nếu trả lời bình thường → xuống nấc 2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Node nào không Ready?</div><div class="lz-nsub">Có → C1 (kubelet, runtime, chứng chỉ kubelet, đĩa). Không → xuống nấc 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pod hệ thống và Pod mới có bình thường không?</div><div class="lz-nsub">Pod mới Pending mà Events trống → C2 (scheduler). Add-on mạng hỏng → nấc 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mạng: IP Pod → ClusterIP → tên DNS</div><div class="lz-nsub">ClusterIP của Service mới treo → C5 (kube-proxy). Tên không phân giải → C4 (CoreDNS).</div></div></div>
</div>

<h3>3. Mã khởi đầu 1 — 01-kiem-so-tay.mjs: mười ba phép trên sổ tay tốt</h3>
<p>Bộ kiểm 01 đọc mọi <code>trang-*.yaml</code> trong một thư mục và áp 13 phép R01–R13. Nó chỉ đọc chữ: không biết lệnh có chạy được không. Nhưng nó bắt được đúng loại lỗi hay làm sổ tay hại người dùng nó:</p>
<table><thead><tr><th>Phép</th><th>Bắt cái gì</th><th>Vì sao có phép này</th></tr></thead><tbody>
<tr><td>R01</td><td>thiếu trường bắt buộc</td><td>trang thiếu hoan-tac thì người đọc không có đường lui</td></tr>
<tr><td>R02</td><td>triệu chứng quá ngắn (< 40 ký tự)</td><td>"node hỏng" không tìm kiếm được; thông báo lỗi NGUYÊN VĂN thì tìm được</td></tr>
<tr><td>R03</td><td>ít hơn 3 lệnh chỉ-đọc</td><td>một lệnh không đủ để phân biệt hai giả thuyết</td></tr>
<tr><td>R04</td><td>lệnh ghi/phá nằm trong danh sách chỉ-đọc</td><td>bước "xem thử" không được làm đổi trạng thái (bài 10.1)</td></tr>
<tr><td>R05</td><td>tầng không phải lá của cây 10.1</td><td>sổ tay và cây gỡ lỗi phải khớp nhau</td></tr>
<tr><td>R06</td><td>bài gốc không phải bài chương 10</td><td>người đọc cần biết đọc thêm ở đâu</td></tr>
<tr><td>R07</td><td>số thay đổi khác 1</td><td>"mỗi lần chỉ đổi MỘT thứ" (bài 10.1)</td></tr>
<tr><td>R08</td><td>đụng /etc/kubernetes, etcd, cấu hình kubelet mà không có sao-luu; hoặc sao lưu nằm TRONG thư mục manifests</td><td>bản sao nằm ngay trong thư mục static pod là thứ kubelet đọc — quy ước của khoá là để ngoài (bài 10.3)</td></tr>
<tr><td>R09</td><td>hoan-tac không nhắc đường dẫn sao lưu</td><td>bản sao lưu không ai tìm thấy thì như không có</td></tr>
<tr><td>R10</td><td>kiem-chung thiếu lệnh hoặc thiếu điều "mong"</td><td>"đã sửa" phải kiểm được bằng một lệnh</td></tr>
<tr><td>R11</td><td>bằng chứng chứa bí mật (khoá riêng, client-key-data, token kubeadm, JWT, mã khoá AWS)</td><td>sổ tay và ticket được chia sẻ rộng hơn cụm</td></tr>
<tr><td>R12</td><td>moi-truong không ghi phiên bản v1.NN</td><td>cùng một triệu chứng, mỗi phiên bản nói một chữ khác</td></tr>
<tr><td>R13</td><td>nguon-bang-chung không thuộc {cum-that, mau-cua-bai}</td><td>chặn "bằng chứng" đoán mò</td></tr>
</tbody></table>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Chạy trên cả hai thư mục (lệnh một dòng, chạy từ thư mục gốc của repo bài). Đây là phần đầu — bản tốt:</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/01-kiem-so-tay.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/so-tay-hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — 13 phép R01–R13 là quy ước của khoá này; cây gỡ lỗi lấy từ bài 10.1
BỎ QUA: không chạy lệnh nào trong sổ tay, không biết lệnh có đúng cú pháp hay cụm có như trang mô tả — chỉ đọc chữ.

== chay/cka-10-6-lab/so-tay-tot (5 trang)
  trang-c1.yaml (C1): ✓
  trang-c2.yaml (C2): ✓
  trang-c3.yaml (C3): ✓
  trang-c4.yaml (C4): ✓
  trang-c5.yaml (C5): ✓
  Tổng: 0 phép ✗</div>
<p>Bản tốt qua cả 13 phép trên cả năm trang. Phần output của <code>so-tay-hong/</code> cố ý chưa cho xem ở đây — bạn tự chạy và tự tìm trước (mục 4), lời giải ở cuối bài.</p>

<h3>4. Bài tập đọc lỗi: mười bốn chỗ sai của so-tay-hong/</h3>
<p>Thư mục <code>so-tay-hong/</code> có cùng năm ca nhưng đã bị cố ý làm hỏng ở mười bốn chỗ — đủ cả mười ba phép R01–R13 (một phép bắt hai lần). Làm theo thứ tự này, đừng đảo:</p>
<ol><li><strong>Đọc tay trước.</strong> Mở từng trang, đối chiếu với bảng R01–R13 ở mục 3, ghi dự đoán của bạn (trang nào, phép nào) ra giấy. Đây chính là kỹ năng đọc sổ tay của người khác lúc 2 giờ sáng.</li><li><strong>Chạy 01</strong> trên <code>so-tay-hong/</code> và đối chiếu: bạn bắt được bao nhiêu trước khi máy bắt?</li><li><strong>Sửa từng trang</strong> cho tới khi 01 in <code>Tổng: 0 phép ✗</code>. Với mỗi lỗi, ghi vào một dòng: trang nào, phép nào, nguy hiểm gì nếu không sửa.</li></ol>
<pre><code class="language-bash">node chay/cka-10-6-lab/01-kiem-so-tay.mjs chay/cka-10-6-lab/so-tay-hong</code></pre>
<p>Output đầy đủ và chỗ sửa nằm ở phần lời giải cuối bài. Có một lưu ý quan trọng: <code>0 phép ✗</code> chưa có nghĩa là sổ tay đúng — bộ kiểm không biết lệnh <code>crictl</code> bạn viết có chạy được trên cụm của bạn không. Nó chỉ chắc chắn rằng trang có ĐỦ các phần và KHÔNG có những lỗi cẩu thả đã biết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa cho bộ kiểm xanh mà không hiểu.</strong> Với R08, cách "sửa" nhanh nhất là gõ một đường dẫn sao lưu vào trường <code>sao-luu</code> cho có. Bộ kiểm sẽ xanh, nhưng nếu bản sao ấy chưa từng được tạo thì khi cần hoàn tác bạn chép từ một thư mục trống. Cách tránh: mỗi đường dẫn trong sổ tay phải là đường dẫn bạn đã thật sự tạo và đã <code>ls</code> thấy trong buổi diễn tập (mục 8).</p></div>

<h3>5. Mã khởi đầu 2 — 02-cham-ca.mjs: chấm nhật ký năm lần phá cụm</h3>
<p>Sổ tay đẹp mà người dùng nó làm sai phương pháp thì vẫn hỏng việc. Bộ 02 đọc <em>dòng thời gian</em> của từng ca (mỗi dòng: giờ, loại việc, nội dung) và tính hai con số cùng ba luật vi phạm. Loại việc là một trong: <code>pha</code> (phá), <code>quan-sat</code> (đọc bằng chứng), <code>gia-thuyet</code> (giả thuyết), <code>thay-doi</code> (một thay đổi), <code>kiem-chung</code> (kiểm sau sửa, có <code>ok: true/false</code>).</p>
<table><thead><tr><th>Luật</th><th>Nội dung</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>V1</td><td>có thay đổi TRƯỚC khi có giả thuyết</td><td>đổi khi chưa biết mình tin điều gì thì có sửa được cũng không học được gì (bài 10.1)</td></tr>
<tr><td>V2</td><td>hai thay đổi liền nhau mà không có kiểm chứng ở giữa</td><td>khi đã đổi hai thứ, không còn biết thứ nào chữa được — hoặc thứ nào làm tệ hơn</td></tr>
<tr><td>V3</td><td>sau thay đổi cuối chưa có kiểm chứng ok</td><td>chưa kiểm chứng thì chưa gọi là khôi phục</td></tr>
</tbody></table>
<p>Hai con số: <em>tới-bằng-chứng</em> (từ lúc phá tới lần quan sát đầu) và <em>tới-khôi-phục</em> (từ lúc phá tới kiểm chứng ok sau thay đổi cuối). Mục tiêu "15 phút mỗi ca" là con số TỰ ĐẶT của lab để bạn có mốc so sánh — không phải chuẩn của ngành hay của kỳ thi. <strong>Giờ trong hai tệp mẫu là số giả</strong> do bài đặt để minh hoạ dạng tệp; khi diễn tập bạn ghi giờ thật (gõ <code>date +%T</code> ở mỗi bước).</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-10-6-lab/02-cham-ca.mjs chay/cka-10-6-lab/nhat-ky-ca-mau.yaml chay/cka-10-6-lab/nhat-ky-ca-voi.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chấm dòng thời gian theo phương pháp bài 10.1 (giả thuyết trước, MỘT thay đổi mỗi lần, kiểm chứng sau); ba luật V1–V3 và mục tiêu 15 phút là quy ước của lab này
BỎ QUA: không biết giờ giấc có thật không — tệp mẫu của bài dùng số giả; chỉ tính chênh lệch giữa các dòng.

== nhat-ky-ca-mau.yaml (cụm labflow-lab, 5 ca)
  ca   tới-bằng-chứng  tới-khôi-phục  số-đổi  kết luận
  C1   01:40           03:50          1       ĐẠT
  C2   00:45           04:50          1       ĐẠT
  C3   00:50           05:40          1       ĐẠT
  C4   00:50           03:30          1       ĐẠT
  C5   01:10           04:30          1       ĐẠT
  Tổng: 5/5 ca đã khôi phục, 0 vi phạm phương pháp

== nhat-ky-ca-voi.yaml (cụm labflow-lab, 3 ca)
  ca   tới-bằng-chứng  tới-khôi-phục  số-đổi  kết luận
  C1   00:40           02:40          2       CÓ VI PHẠM
       ✗ V1: đổi trước khi có giả thuyết
       ✗ V2: 2 thay đổi liền nhau không kiểm chứng ở giữa
  C3   00:30           04:30          3       CÓ VI PHẠM
       ✗ V2: 2 thay đổi liền nhau không kiểm chứng ở giữa
  C5   00:50           —              1       CÓ VI PHẠM
       ✗ V3: chưa có kiểm chứng ok sau thay đổi cuối — ca chưa khôi phục
  Tổng: 2/3 ca đã khôi phục, 4 vi phạm phương pháp</div>
<p>Ba câu tự hỏi, trả lời bằng cách đọc tệp <code>nhat-ky-ca-voi.yaml</code>: (1) ở ca C1 vội, bước nào là bước đổi "chưa có lý do"? (2) ở ca C3, ba thay đổi liền nhau (hai lần khởi động lại rồi mới sửa cổng) vi phạm luật nào, và nếu cuối cùng cụm sống lại thì bạn học được gì về nguyên nhân? (3) ca C5 dừng ở đâu, và vì sao dòng cuối không phải là bằng chứng khôi phục?</p>

<h3>6. Mã khởi đầu 3 — kubectl thật sinh binding, và vai on-call chỉ-đọc có đủ quyền không</h3>
<p>Sổ tay nói "chỉ đọc", nhưng ai bảo tài khoản của người trực thật sự <em>chỉ đọc được</em> những thứ sổ tay yêu cầu? Hai việc phải khớp nhau: <strong>danh sách lệnh trong sổ tay</strong> và <strong>ClusterRole</strong> (vai cấp cụm) gán cho nhóm on-call. Nếu vai thiếu <code>pods/log</code>, người trực gõ <code>kubectl logs</code> sẽ nhận Forbidden đúng lúc cần. Nếu vai thừa (ví dụ đọc được Secret), bạn đã trao cho mọi người trực chìa khoá của cả cụm. RBAC chỉ cộng dồn quyền, không có "cấm" (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>) — nên cách giữ vai chỉ-đọc là đừng gán thêm vai nào khác cho nhóm đó.</p>
<p>Đầu tiên, kubectl <strong>thật</strong> (chỉ phần client, không cần cụm) sinh ClusterRoleBinding gán vai <code>labflow-oncall-doc</code> cho nhóm <code>labflow-oncall</code>. Còn ClusterRole thì viết tay: máy soạn đã thử <code>kubectl create clusterrole … --resource=… --dry-run=client</code> và nó cố kết nối cụm để tra danh sách tài nguyên rồi báo lỗi kết nối — trên cụm của bạn lệnh đó chạy được, nhưng ở đây ta cần tệp có thể kiểm offline.</p>
<pre><code class="language-bash">bash chay/cka-10-6-lab/03-kubectl-sinh.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl create clusterrolebinding labflow-oncall-doc --clusterrole=labflow-oncall-doc --group=labflow-oncall --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-oncall-doc
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-oncall-doc
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-oncall</div>
<p>ClusterRole viết tay — mỗi dòng tương ứng với một lệnh chỉ-đọc trong sổ tay (nodes/pods/events…, <code>pods/log</code>, Lease cho C1, EndpointSlice cho C4–C5, số đo của metrics-server cho 10.5, và vài đường không phải tài nguyên như <code>/metrics</code>):</p>
<pre><code class="language-yaml"># Vai ON-CALL CHỈ ĐỌC cho cụm LabFlow (bài tự đặt tên và phạm vi; viết tay vì kubectl create clusterrole cần cụm để tra tài nguyên).
# Mỗi dòng ứng với một lệnh chỉ-đọc trong sổ tay: nodes/pods/events…, pods/log, leases, metrics, đường không-phải-tài-nguyên.
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-oncall-doc
rules:
  - apiGroups: [""]
    resources: [nodes, pods, events, namespaces, services]
    verbs: [get, list, watch]
  - apiGroups: [""]
    resources: [pods/log]
    verbs: [get]
  - apiGroups: [apps]
    resources: [deployments, daemonsets]
    verbs: [get, list, watch]
  - apiGroups: [discovery.k8s.io]
    resources: [endpointslices]
    verbs: [get, list, watch]
  - apiGroups: [coordination.k8s.io]
    resources: [leases]
    verbs: [get, list, watch]
  - apiGroups: [metrics.k8s.io]
    resources: [nodes, pods]
    verbs: [get, list]
  - nonResourceURLs: [/readyz, /livez, /healthz, /metrics]
    verbs: [get]</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Bộ 04 đọc các lệnh <code>kubectl</code> trong năm trang, suy ra bộ ba (nhóm API, tài nguyên, động từ) rồi so với vai. Ánh xạ lệnh → quyền chỉ <em>xấp xỉ</em> cho các lệnh thường gặp (<code>get</code>, <code>describe</code>, <code>logs</code>, <code>top</code>, <code>get --raw</code>); lệnh chạy qua <code>ssh</code> bị bỏ qua vì chúng không đi qua RBAC mà đi qua quyền SSH vào node. Lần 1: vai đủ + binding; lần 2: vai "thiếu" cố ý:</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/04-rbac-doc.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/oncall/clusterrole-doc.yaml chay/cka-10-6-lab/oncall/binding-doc.yaml
node chay/cka-10-6-lab/04-rbac-doc.mjs chay/cka-10-6-lab/so-tay-tot chay/cka-10-6-lab/oncall/clusterrole-doc-thieu.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — ánh xạ lệnh→quyền xấp xỉ theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; chỉ so khớp chữ trong YAML
BỎ QUA: không có cụm, không có &#96;kubectl auth can-i&#96;, không xét ClusterRole khác đang gộp vào nhóm, không xét quyền mặc định của system:public-info-viewer / system:basic-user.

Vai: labflow-oncall-doc (clusterrole-doc.yaml) — sổ tay: chay/cka-10-6-lab/so-tay-tot
  lệnh kubectl: 11; lệnh chạy qua SSH (bỏ qua): 9
  Đủ quyền cho mọi lệnh kubectl có ánh xạ.
  Cần quyền riêng (không tính là thiếu):
   • C4: kubectl exec dnsutils -- cat /etc/resolv.conf → kubectl exec cần quyền RIÊNG (pods/exec hoặc tạo pod) — không nằm trong vai chỉ-đọc
  Binding labflow-oncall-doc: roleRef ClusterRole/labflow-oncall-doc ✓ trỏ đúng vai; chủ thể: Group/labflow-oncall</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — ánh xạ lệnh→quyền xấp xỉ theo kubernetes.io/docs/reference/access-authn-authz/rbac/ ; chỉ so khớp chữ trong YAML
BỎ QUA: không có cụm, không có &#96;kubectl auth can-i&#96;, không xét ClusterRole khác đang gộp vào nhóm, không xét quyền mặc định của system:public-info-viewer / system:basic-user.

Vai: labflow-oncall-doc (clusterrole-doc-thieu.yaml) — sổ tay: chay/cka-10-6-lab/so-tay-tot
  lệnh kubectl: 11; lệnh chạy qua SSH (bỏ qua): 9
  THIẾU quyền (4):
   ✗ coordination.k8s.io/leases [get,list]  ← C1: kubectl get lease -n kube-node-lease w1 -o jsonpath='{.spec.
   ✗ core/pods/log [get]  ← C4: kubectl -n kube-system logs -l k8s-app=kube-dns --tail=20
   ✗ discovery.k8s.io/endpointslices [get,list]  ← C4: kubectl -n kube-system get endpointslices -l kubernetes.io/s
   ✗ discovery.k8s.io/endpointslices [get,list]  ← C5: kubectl get endpointslices -l kubernetes.io/service-name=api
  Cần quyền riêng (không tính là thiếu):
   • C4: kubectl exec dnsutils -- cat /etc/resolv.conf → kubectl exec cần quyền RIÊNG (pods/exec hoặc tạo pod) — không nằm trong vai chỉ-đọc</div>
<p>Ba điều rút ra. (1) Bản thiếu bị 04 báo bốn dòng ✗, thuộc ba mục: <code>pods/log</code>, <code>leases</code> và <code>endpointslices</code> (<code>endpointslices</code> bị đếm hai lần vì cả C4 lẫn C5 đều dùng). Riêng <code>endpointslices</code> KHÔNG phải quên mà là đặt sai nhóm API: <code>endpointslices</code> thuộc nhóm <code>discovery.k8s.io</code>, để trong nhóm rỗng thì quyền không có tác dụng. (2) <code>kubectl exec</code> ở ca C4 cần quyền riêng trên <code>pods/exec</code> — nó không phải "đọc", nên bộ 04 xếp nó vào mục "cần quyền riêng", và đội của bạn phải quyết định có cấp không (mục 14). (3) Cụm thật còn có quyền mặc định; chẳng hạn các đường <code>/healthz</code>, <code>/livez</code>, <code>/readyz</code> thường đã mở cho người đã xác thực qua ClusterRole <code>system:public-info-viewer</code> — kiểm bằng <code>kubectl get clusterrole system:public-info-viewer -o yaml</code> trên cụm của bạn. Bộ 04 không tính quyền mặc định, nên khai rõ trong vai cũng không hại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chỉ đọc" mà vẫn đọc được Secret.</strong> Thêm <code>secrets</code> vào vai on-call "cho tiện soi cấu hình" là cho người trực đọc được mật khẩu và token của cả cụm; ghi lại cuộc gọi <code>get secrets</code> trong audit log (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) chỉ giúp bạn biết SAU. Cách tránh: vai on-call không có <code>secrets</code>; ai cần thì dùng lối vào khẩn cấp có ghi lại và hết hạn.</p></div>

<h3>7. Mã khởi đầu 4 — chụp bằng chứng đầu ca và quét bí mật trước khi gửi</h3>
<p>Bước 2 của buổi diễn tập là chụp bằng chứng — và bằng chứng thường được dán vào ticket, kênh chat hay email cho người khác xem. Đó là chỗ bí mật hay lọt ra nhất: một lệnh <code>kubectl config view --raw</code> in cả <code>client-key-data</code> (khoá riêng của người dùng trong kubeconfig), một lệnh <code>kubeadm join</code> dán lại mang theo token. Script <code>chup-bang-chung.sh</code> gom sáu lệnh <em>chỉ đọc</em> vào một thư mục có dấu thời gian và cố ý không có <code>config view --raw</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chụp bằng chứng ĐẦU CA — chạy từ máy có kubectl. CHỈ ĐỌC: không có lệnh nào sửa cụm. Dùng: ./chup-bang-chung.sh C2
# Không có "kubectl config view --raw" ở đây vì lệnh đó in cả khoá và chứng chỉ của bạn.
set -u
CA="&#36;{1:?cần mã ca, ví dụ C2}"
DIR="bang-chung-&#36;{CA}-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"
{ date -u; kubectl config current-context; } &gt; "$DIR/00-moi-truong.txt" 2&gt;&amp;1
kubectl get --raw='/readyz?verbose' &gt; "$DIR/01-readyz.txt" 2&gt;&amp;1
kubectl get nodes -o wide &gt; "$DIR/02-nodes.txt" 2&gt;&amp;1
kubectl -n kube-system get pods -o wide &gt; "$DIR/03-kube-system.txt" 2&gt;&amp;1
kubectl get events -A --sort-by=.metadata.creationTimestamp &gt; "$DIR/04-events.txt" 2&gt;&amp;1
kubectl get pods -A --field-selector=status.phase!=Running -o wide &gt; "$DIR/05-pod-khong-chay.txt" 2&gt;&amp;1
echo "đã chụp vào $DIR — QUÉT bí mật trước khi gửi: node chay/cka-10-6-lab/05-quet-bang-chung.mjs $DIR"</code></pre>
<p>Một kiểm tra thật rẻ và chạy được ngay trên máy soạn: <code>bash -n</code> đọc script và báo lỗi cú pháp mà không chạy nó.</p>
<pre><code class="language-bash">bash -n chay/cka-10-6-lab/chup-bang-chung.sh &amp;&amp; echo "bash -n chup-bang-chung.sh: cú pháp OK"
bash -n chay/cka-10-6-lab/03-kubectl-sinh.sh &amp;&amp; echo "bash -n 03-kubectl-sinh.sh: cú pháp OK"</code></pre>
<div class="out">bash -n chup-bang-chung.sh: cú pháp OK
bash -n 03-kubectl-sinh.sh: cú pháp OK</div>
<p>Chạy script trên cụm cần cụm thật nên bài chỉ in lệnh. Trên cụm của bạn, sau khi phá một ca:</p>
<pre><code class="language-bash"># trên máy có kubectl, ngay sau khi triệu chứng xuất hiện
bash chay/cka-10-6-lab/chup-bang-chung.sh C2
ls bang-chung-C2-*/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> thư mục <code>bang-chung-C2-…</code> có sáu tệp đánh số 00–05; tệp <code>02-nodes.txt</code> là bảng node, <code>04-events.txt</code> là danh sách sự kiện toàn cụm. Nếu apiserver đang chết (ca C3) các tệp từ 01 trở đi chứa dòng lỗi kết nối thay vì bảng — đó cũng là bằng chứng. <strong>Đạt khi</strong> bạn có thư mục đó và ghi được ca nào làm tệp nào rỗng hoặc đầy lỗi.</p></div>
<p>Trước khi gửi thư mục đi đâu đó, quét nó. Bộ 05 tìm năm mẫu: khoá riêng PEM, <code>client-key-data</code>, token bootstrap của kubeadm (định dạng 6 ký tự, dấu chấm, 16 ký tự), chuỗi giống JWT và mã khoá truy cập AWS. Nó là bộ quét bằng chữ của bài, <strong>không</strong> thay cho công cụ quét bí mật chuyên dụng; hai thư mục thử là tệp mẫu do bài tự viết (số giả):</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-10-6-lab/05-quet-bang-chung.mjs chay/cka-10-6-lab/bang-chung-mau chay/cka-10-6-lab/bang-chung-lo</code></pre>
<div class="out">BỘ QUÉT CHỮ (không phải công cụ quét bí mật chuyên dụng) — 5 mẫu của bài; chỉ đọc tệp trong thư mục, không gửi đi đâu

== chay/cka-10-6-lab/bang-chung-mau: 3 tệp
  sạch: 0 lần khớp mẫu
  Tổng: 0 lần khớp

== chay/cka-10-6-lab/bang-chung-lo: 3 tệp
  ✗ 00-kubeconfig-dump.txt:6 — client-key-data trong kubeconfig
  ✗ 05-lenh-join.txt:2 — token bootstrap của kubeadm (định dạng 6 ký tự . 16 ký tự)
  ✗ 06-sa-token.txt:2 — chuỗi giống JWT (token tài khoản dịch vụ)
  Tổng: 3 lần khớp</div>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Với kẻ tấn công, thư mục bằng chứng của bạn là mỏ vàng: <code>client-key-data</code> kèm chứng chỉ client là một danh tính vào cụm; token <code>kubeadm join</code> cho phép một máy lạ xin tham gia cụm nếu token còn hạn (xem <code>kubeadm token list</code> trên cụm của bạn, và trang <a href="https://kubernetes.io/docs/reference/access-authn-authz/bootstrap-tokens/" target="_blank" rel="noopener">bootstrap tokens</a>). Phòng: chụp bằng lệnh không in bí mật, quét trước khi gửi, hạn chế người đọc ticket, và đổi/thu hồi mọi thứ đã lỡ lộ — gỡ tin nhắn đi không đủ vì tin có thể đã được lưu.</p></div>

<h3>8. Trên cụm của bạn: buổi diễn tập năm ca (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Cần cụm 3 máy ảo từ bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> + <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a> + <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a> (tên node trong bài: <code>cp1</code>, <code>w1</code>, <code>w2</code> — thay bằng tên của bạn). <strong>Chỉ làm trên cụm lab của chính bạn</strong>: mọi ca cố ý làm hỏng một thứ. Với kind, đổi <code>ssh w1 '…'</code> thành <code>docker exec -it &lt;tên-node&gt; …</code> (không cần sudo); hành vi của một vài chi tiết (thời gian node NotReady, vị trí tệp) có thể khác — ghi lại điều bạn thấy.</p>
<p>Mỗi ca theo đúng sáu bước ở mục 2. Mỗi ca đã có thí nghiệm chi tiết và callout "cần thấy" ở bài gốc; ở đây là bản <em>rút gọn</em> để bạn chạy cả năm ca liền một buổi và đo thời gian. Mở bài gốc khi cần xem kỹ điều mong đợi.</p>
<pre><code class="language-bash"># ── chuẩn bị chung (trên máy có kubectl) ──
kubectl get nodes -o wide
kubectl -n kube-system get deploy coredns -o jsonpath='{.spec.replicas}{"&#92;n"}'                       # GHI LẠI số này (thường 2)
kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'      # GHI LẠI (kubeadm: {"kubernetes.io/os":"linux"}) — đối chiếu lại cuối ca C5
kubectl create deployment web --image=nginx:1.27 --replicas=2 --port=80
kubectl expose deployment web --port=80
kubectl run dnsutils --image=registry.k8s.io/e2e-test-images/agnhost:2.39 --command -- sleep 3600
kubectl wait --for=condition=Ready pod/dnsutils --timeout=90s
sudo mkdir -p /root/cp-backup                                                                          # trên cp1</code></pre>
<pre><code class="language-bash"># ── C1: kubelet dừng (w1) — bài 10.2, thí nghiệm A ──
date +%T                                  # giờ PHÁ
ssh w1 'sudo systemctl stop kubelet'
# ... chờ hơn một phút; theo sổ tay: quan sát → giả thuyết → MỘT thay đổi → kiểm chứng
ssh w1 'sudo systemctl start kubelet'     # thay đổi duy nhất của trang C1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trong khoảng một phút đầu w1 vẫn Ready; sau đó STATUS thành NotReady, điều kiện Ready có status <strong>Unknown</strong>, renewTime của Lease đứng yên giữa hai lần đọc; sau khi start lại, node về Ready (bài 10.2). <strong>Đạt khi</strong> bạn giải thích được vì sao ngay đầu kubectl vẫn báo Ready.</p></div>
<pre><code class="language-bash"># ── C2: scheduler gõ sai cờ (cp1) — bài 10.3, thí nghiệm A ──
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml.truoc   # sao lưu TRƯỚC
date +%T
sudo sed -i 's#--bind-address=127.0.0.1#--bind-adress=127.0.0.1#' /etc/kubernetes/manifests/kube-scheduler.yaml
kubectl create deployment thu --image=nginx:1.27 --replicas=2
# ... theo sổ tay (crictl ps -a --name kube-scheduler, crictl logs ...)
sudo cp /root/cp-backup/kube-scheduler.yaml.truoc /etc/kubernetes/manifests/kube-scheduler.yaml   # thay đổi duy nhất
kubectl get pods -l app=thu -o wide ; kubectl delete deployment thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai pod của <code>thu</code> ở Pending, cột NODE là &lt;none&gt;, phần Events không có dòng Scheduled/FailedScheduling; trên cp1 container kube-scheduler ở Exited và ATTEMPT tăng, log nói cờ không nhận ra; sau khi chép bản sao về, container mới Running và hai pod chuyển Running (bài 10.3). <strong>Đạt khi</strong> bạn nói được vì sao pod cũ không bị ảnh hưởng và vì sao Events trống.</p></div>
<pre><code class="language-bash"># ── C3: apiserver sai cổng etcd (cp1) — bài 10.3, thí nghiệm B ── (kubectl sẽ chết: chỉ còn crictl trên cp1)
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/cp-backup/kube-apiserver.yaml.truoc
sudo grep -n 'etcd-servers' /etc/kubernetes/manifests/kube-apiserver.yaml    # kiểm có đúng MỘT dòng
date +%T
sudo sed -i 's#127.0.0.1:2379#127.0.0.1:2397#' /etc/kubernetes/manifests/kube-apiserver.yaml
# ... theo sổ tay: crictl ps -a --name kube-apiserver ; crictl logs ... ; crictl ps -a --name etcd
sudo cp /root/cp-backup/kube-apiserver.yaml.truoc /etc/kubernetes/manifests/kube-apiserver.yaml   # thay đổi duy nhất
curl -sk https://127.0.0.1:6443/readyz ; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trên laptop kubectl báo lỗi kết nối (thường "refused", đôi lúc quá giờ tuỳ trạng thái apiserver); trên cp1 kube-apiserver có nhiều container, cái mới nhất Exited hoặc bị dựng lại định kỳ (apiserver thường vẫn Running nhưng chưa Ready, rồi probe khởi động/liveness làm kubelet giết nó và dựng lại — nên <code>crictl ps -a</code> có thể cho thấy NHIỀU container kube-apiserver; hãy đọc <code>crictl logs</code> của container MỚI NHẤT, đừng kết luận từ cột STATE sau một lần nhìn; sau khi chép bản sao về cũng vậy, đợi container mới Ready rồi mới đọc); <code>crictl logs</code> có lỗi kết nối tới 127.0.0.1:2397; container etcd vẫn Running; sau khi chép bản sao về, <code>readyz</code> in <code>ok</code> và <code>kubectl get nodes</code> liệt kê đủ node (bài 10.3). Nếu sửa xong mà chưa lên ngay, nhớ cơ chế back-off của kubelet. <strong>Đạt khi</strong> bạn chỉ ra cổng sai trong log và so nó với cổng etcd thật nghe.</p></div>
<pre><code class="language-bash"># ── C4: CoreDNS về 0 bản — bài 10.4, thí nghiệm B ──
date +%T
kubectl -n kube-system scale deploy coredns --replicas=0
kubectl exec dnsutils -- nslookup web.default.svc.cluster.local
# ... theo sổ tay (get deploy coredns, get endpointslices -l kubernetes.io/service-name=kube-dns)
kubectl -n kube-system scale deploy coredns --replicas=2        # trả đúng số bản đã ghi — thay đổi duy nhất</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> tên đúng cũng không phân giải được (lỗi nhanh hoặc treo, tuỳ chế độ kube-proxy của bạn — ghi lại số giây), EndpointSlice của kube-dns không còn endpoint; sau khi trả 2 bản, <code>nslookup</code> lại có dòng Address (bài 10.4). <strong>Đạt khi</strong> bạn phân biệt bằng mắt chữ NXDOMAIN (tên sai) với lỗi khi CoreDNS vắng.</p></div>
<pre><code class="language-bash"># ── C5: kube-proxy bị nodeSelector lạ — bài 10.4, thí nghiệm C ──
date +%T
kubectl -n kube-system patch ds kube-proxy --type merge -p '{"spec":{"template":{"spec":{"nodeSelector":{"khong-co":"nhan-nay"}}}}}'
kubectl create deployment api --image=nginx:1.27 --port=80 ; kubectl expose deployment api --port=80
kubectl run thu-cu  --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://web.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "web (cũ): OK"
kubectl run thu-moi --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://api.default.svc.cluster.local &gt;/dev/null &amp;&amp; echo "api (mới): OK" || echo "api (mới): KHÔNG THÔNG"
kubectl -n kube-system patch ds kube-proxy --type json -p '[{"op":"remove","path":"/spec/template/spec/nodeSelector/khong-co"}]'   # thay đổi duy nhất
kubectl -n kube-system get ds kube-proxy -o jsonpath='{.spec.template.spec.nodeSelector}{"&#92;n"}'      # phải ĐÚNG giá trị đã ghi lúc chuẩn bị (kubeadm đặt sẵn {"kubernetes.io/os":"linux"}); bài chỉ gỡ khoá khong-co</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> Pod kube-proxy biến mất khỏi các node; <code>web</code> (Service cũ) vẫn trả lời, <code>api</code> (Service mới) treo hết 3 giây của wget rồi báo không thông; tên api vẫn phân giải; sau khi gỡ khoá nodeSelector, kube-proxy trở lại và api trả lời (bài 10.4). <strong>Đạt khi</strong> bạn tự thấy cặp "web cũ OK / api mới không thông" rồi cả hai OK; lệnh <code>get ds kube-proxy -o jsonpath</code> cuối ca trả đúng giá trị nodeSelector đã ghi lúc chuẩn bị (thường <code>{"kubernetes.io/os":"linux"}</code>).</p></div>
<pre><code class="language-bash"># ── dọn khi xong cả năm ca ──
kubectl delete deploy web api ; kubectl delete svc web api ; kubectl delete pod dnsutils
kubectl -n kube-system get deploy coredns ; kubectl -n kube-system get ds kube-proxy    # so với số đã ghi lúc đầu</code></pre>
<p>Sau mỗi ca: chép NGUYÊN VĂN triệu chứng và một–hai dòng log đầu tiên vào trang tương ứng của sổ tay, đổi <code>nguon-bang-chung</code> thành <code>cum-that</code>, điền giờ thật vào nhật ký ca theo mẫu <code>nhat-ky-ca-mau.yaml</code>, rồi chạy lại 01 và 02.</p>
<div class="callout warn"><p><strong>Dọn dẹp là một phần của bài.</strong> Năm ca để lại những dấu vết có thể làm hỏng bài sau: Deployment coredns ở 0 bản, DaemonSet kube-proxy có nodeSelector lạ, tệp <code>.truoc</code> trong <code>/root/cp-backup</code>, các Deployment <code>web</code>, <code>api</code>. Chạy khối "dọn" ở trên và so với số bạn đã ghi lúc đầu.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 — cụm thật</span><span class="lz-v">năm ca trên cụm 3 VM: chỉ nó cho dòng log thật và giờ thật</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — mô phỏng</span><span class="lz-v">02, 04, 06: chạy quy tắc phương pháp và quyền trên chính tệp của bạn</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — kiểm tĩnh</span><span class="lz-v">01 và 05: đọc chữ của sổ tay và thư mục bằng chứng trong vài mili giây, chạy được trong pipeline CI</span></div>
</div>

<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul><li><strong>Bậc 1 (hướng nghĩ):</strong> với bài tập đọc lỗi, đọc từng trang theo thứ tự các trường (triệu chứng → tầng → lệnh chỉ-đọc → bằng chứng → thay đổi → sao lưu → hoàn tác → kiểm chứng) và tự hỏi: <em>ai đọc dòng này lúc 2 giờ sáng, họ sẽ làm gì, rồi có hại gì?</em> Với 04, hãy đếm: mỗi lệnh kubectl cần những quyền nào?</li><li><strong>Bậc 2 (khoanh vùng):</strong> trang C1 có ba lỗi, C2 hai, C3 ba, C4 ba, C5 ba. Bốn lỗi là "thiếu hoặc quá ít chữ" (trường thiếu, triệu chứng ngắn, ít lệnh đọc, kiểm chứng không có điều mong), bốn lỗi "chữ sai" (tầng, bài gốc, nguồn bằng chứng, phiên bản), ba lỗi liên quan sao lưu và hoàn tác, và ba lỗi lẻ: lệnh ghi lẫn trong lệnh đọc, bí mật trong bằng chứng, số thay đổi. Với vai on-call thiếu: bốn dòng báo thiếu thuộc ba mục (pods/log, leases, endpointslices), trong đó một mục là nhóm API đặt sai.</li><li><strong>Bậc 3 (gần lời giải):</strong> C1: triệu chứng ngắn, bằng chứng có <code>client-key-data</code>, môi trường không có số phiên bản. C2: chỉ hai lệnh đọc, sửa manifest mà không ghi sao lưu. C3: một lệnh <code>systemctl restart</code> trong danh sách đọc, bản sao lưu nằm trong chính thư mục manifests, hoàn tác trỏ đường dẫn khác. C4: tầng "mạng hỏng" không có trong cây, bài gốc số 10.9 không tồn tại, trường mong trống. C5: hai thay đổi, nguồn bằng chứng "doan-mo", thiếu hoan-tac. Với 02: V2 là hai thay đổi liền nhau không có kiểm chứng ở giữa.</li></ul>

<h3>10. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Hai tác vụ có bộ chấm đọc tệp nộp, và một tác vụ đấu tập đôi không có bộ chấm. Đề thi thật khác và không được công bố; đây là bài luyện tốc độ cho mảng Troubleshooting (đề cương CKA v1.37 ghi mảng này chiếm 30%, gồm gỡ lỗi cụm và node, thành phần cụm, mạng và Service) và mảng RBAC của Cluster Architecture — kiểm đề cương tại trang CNCF/Linux Foundation, và xem quy định hiện hành về việc tra tài liệu trong lúc thi.</p>
<div class="callout ok"><p><strong>Tác vụ A (8 phút, trên cụm; bộ chấm chấm tệp).</strong> Tệp <code>de-thi/kube-scheduler-hong.yaml</code> là bản rút gọn của manifest static pod của scheduler, đang hỏng một chỗ. Tìm chỗ hỏng bằng cách so với <code>tot/kube-scheduler.yaml</code> hoặc đọc cờ, sửa ĐÚNG chỗ đó (không đổi ảnh, không bỏ cờ), lưu thành <code>de-thi/nop-a-…yaml</code>. Trên cụm thật, bạn làm tương tự với tệp trong <code>/etc/kubernetes/manifests</code> sau khi sao lưu ra ngoài thư mục đó.</p></div>
<div class="callout ok"><p><strong>Tác vụ B (7 phút).</strong> Tạo ClusterRole <code>mang-doc</code> chỉ-đọc cho mạng cụm: <code>get/list/watch</code> trên <code>services</code>, <code>pods</code> (nhóm lõi) và <code>endpointslices</code> (nhóm <code>discovery.k8s.io</code>), cộng <code>get</code> trên <code>pods/log</code>; và ClusterRoleBinding cùng tên gán cho nhóm <code>labflow-mang</code>. Không dấu <code>*</code>, không <code>secrets</code>. Lưu cả hai đối tượng vào <code>de-thi/nop-b-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ C (12 phút, đấu tập đôi, không có bộ chấm).</strong> Nhờ một bạn phá NGẪU NHIÊN một trong ba ca C1, C2 hoặc C4 khi bạn quay mặt đi (bạn kia ghi giờ phá). Bạn dùng đúng sổ tay của mình, ghi nhật ký có giờ, và phải khôi phục trong 12 phút. Bạn kia chấm bằng 02 (V1–V3). Tiêu chí Đạt: đúng tầng sau lệnh đọc đầu tiên, không vi phạm V1–V3.</p></div>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Bộ chấm <code>06-cham-de.mjs</code> chỉ ĐỌC tệp: nó không biết kubelet có dựng lại Pod hay apiserver có nhận RBAC không. Chạy trên ba bài nộp mẫu cho tác vụ A (một đúng, ba sai kiểu hay gặp — gõ nhầm tiếp, xoá luôn cờ, đổi thêm cả ảnh) cộng bản hỏng ban đầu, và ba bài nộp cho tác vụ B (một đúng; một "lười" với dấu sao; một đặt <code>endpointslices</code> sai nhóm API và gán nhầm nhóm người dùng):</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/06-cham-de.mjs A chay/cka-10-6-lab/de-thi/kube-scheduler-hong.yaml A chay/cka-10-6-lab/de-thi/nop-a-dung.yaml A chay/cka-10-6-lab/de-thi/nop-a-van-sai.yaml A chay/cka-10-6-lab/de-thi/nop-a-xoa-co.yaml A chay/cka-10-6-lab/de-thi/nop-a-doi-them.yaml B chay/cka-10-6-lab/de-thi/nop-b-dung.yaml B chay/cka-10-6-lab/de-thi/nop-b-sao-verb.yaml B chay/cka-10-6-lab/de-thi/nop-b-sai-nhom-api.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự soạn; quy tắc theo kubernetes.io: static pod (tác vụ A) và RBAC (tác vụ B)
BỎ QUA: không kiểm kubelet có dựng lại Pod không, không kiểm apiserver có nhận RBAC không — chỉ đọc tệp nộp.
Tác vụ A — kube-scheduler-hong.yaml: CHƯA ĐẠT
  ✗ cờ lạ: --bind-adress
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-van-sai.yaml: CHƯA ĐẠT
  ✗ cờ lạ: --bind-addres
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-xoa-co.yaml: CHƯA ĐẠT
  ✗ thiếu cờ: --bind-address
Tác vụ A — nop-a-doi-them.yaml: CHƯA ĐẠT
  ✗ đổi thêm ảnh: registry.k8s.io/kube-scheduler:v1.37.1 (đề chỉ cho sửa MỘT dòng hỏng)
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-sao-verb.yaml: CHƯA ĐẠT
  ✗ có động từ ngoài get/list/watch (kể cả dấu *) — vai phải chỉ-đọc
  ✗ có dấu * ở apiGroups/resources — liệt kê rõ
Tác vụ B — nop-b-sai-nhom-api.yaml: CHƯA ĐẠT
  ✗ thiếu quyền get discovery.k8s.io/endpointslices
  ✗ thiếu quyền list discovery.k8s.io/endpointslices
  ✗ thiếu quyền watch discovery.k8s.io/endpointslices
  ✗ binding phải gán cho Group labflow-mang</div>
<p>Lời giải mẫu (lệnh từng bước và kiểm tra) ở phần cuối bài. Hãy làm xong rồi mới mở.</p>

<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Chạy 01 trên tot/ và hong/</td><td>1</td><td>tot/ 0 phép ✗; hong/ 14 phép ✗; bạn giải thích được vì sao hai kết quả khác nhau</td></tr>
<tr><td>Đọc lỗi trong so-tay-hong/</td><td>3</td><td>12–14 lỗi có cả trang, phép và chỗ sửa đúng = 3; 8–11 = 2; 4–7 = 1; ít hơn = 0</td></tr>
<tr><td>Ba câu của mục 5 (V1–V3)</td><td>1</td><td>mỗi câu nêu đúng luật và lý do; đủ ba câu = 1</td></tr>
<tr><td>Vai on-call: sửa bản thiếu qua 04</td><td>1</td><td>04 in "Đủ quyền" và bạn giải thích được vì sao endpointslices phải ở nhóm discovery.k8s.io</td></tr>
<tr><td>Quét bằng chứng (05) và lý do bỏ config view --raw</td><td>1</td><td>chạy được 05 trên hai thư mục; nêu được hai loại bí mật lọt vào bằng chứng</td></tr>
<tr><td>Tác vụ A và B qua 06</td><td>2</td><td>mỗi tác vụ ĐẠT = 1 điểm</td></tr>
<tr><td>Năm ca trên cụm</td><td>1</td><td>đủ năm ca có lệnh + dòng log thật = 1; bốn ca = 0,5; ít hơn = 0</td></tr>
</tbody></table>
<p>Tự chấm trung thực: điểm này là công cụ để bạn biết mình đứng đâu, không phải để nộp cho ai. Mốc dự án bên dưới có bộ chấm riêng (<code>07-cham-moc10.mjs</code>) cho hồ sơ nộp.</p>

<h3>12. Kiểm tĩnh và mô phỏng bắt được gì, không bắt được gì — và một chuyện có thật</h3>
<table><thead><tr><th>Bộ kiểm BẮT được</th><th>Bộ kiểm BỎ SÓT</th></tr></thead><tbody>
<tr><td>lệnh ghi/phá nằm trong bước "chỉ đọc" (R04); chỗ sao lưu nằm sai chỗ (R08); hoàn tác không nhắc bản sao (R09)</td><td>lệnh có chạy được trên cụm của bạn không: sai tên cờ <code>crictl</code>, sai đường dẫn tệp, sai phiên bản — chỉ buổi diễn tập mới biết</td></tr>
<tr><td>bí mật lọt vào bằng chứng theo năm mẫu quen thuộc (R11, 05)</td><td>bí mật có dạng lạ mà năm mẫu không biết; ảnh chụp màn hình có khoá trong đó</td></tr>
<tr><td>vai on-call thiếu quyền cho lệnh đã ghi trong sổ tay (04)</td><td>quyền thừa do một vai khác gộp vào nhóm; quyền mặc định của cụm; lệnh chưa ánh xạ</td></tr>
<tr><td>người diễn tập đổi hai thứ liền nhau, đổi trước giả thuyết, chưa kiểm chứng (02)</td><td>giờ trong nhật ký có thật không — bộ chấm tin vào chữ bạn ghi</td></tr>
<tr><td>tầng ghi trong trang không có trong cây gỡ lỗi (R05)</td><td>sự cố MỚI mà cây chưa có nhánh; sổ tay cũ khi cụm đã nâng cấp phiên bản</td></tr>
</tbody></table>
<p>Chuyện có thật của chính cuongthai.com cho thấy vì sao luật V2 ("một thay đổi mỗi lần") cần mở rộng ra thành "một người thay đổi mỗi lần". Ngày 03/07/2026, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, feed trả lỗi 500 vì schema cơ sở dữ liệu đi sau ảnh mới. Ngày 06/07/2026, lại đua khi tạo lại container backend: container chết <code>Exited (137)</code> và để lại container mồ côi. Cách sửa của cuongthai.com là bỏ deploy-khi-push và chỉ deploy bằng một script chạy tay, trình tự cố định. Hai quy trình nhìn từng cái thì đều "đúng", nhưng cùng đổi một thứ cùng lúc thì không ai biết thứ nào gây ra lỗi. Trên cụm, tương đương là hai người trực cùng sửa <code>kube-apiserver.yaml</code>, hoặc một người scale CoreDNS trong khi người kia vá kube-proxy. Vì vậy sổ tay tốt có thêm một dòng ở đầu trang: <em>ai đang cầm bàn phím</em> — mỗi sự cố chỉ một người thay đổi, người khác đọc bằng chứng và ghi nhật ký.</p>
<p>Cũng nên đọc kho <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (sự cố Kubernetes do chính các đội kể lại) như một danh sách "trang sổ tay còn thiếu": với mỗi chuyện, hỏi trang nào sẽ ngăn được nó, và phép R-nào của chúng ta còn thiếu. Hai chuyện đã gặp ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (nâng cấp làm đổi tên nhãn; sau nâng cấp hãy hỏi "cái gì vừa đổi") cũng là bài học cho sổ tay: R12 bắt người viết ghi phiên bản chính vì lý do đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "0 phép ✗" là "cụm cứu được".</strong> Bộ kiểm đọc chữ, không đọc cụm. Một sổ tay hoàn hảo trên giấy vẫn thất bại nếu nó nằm trên chính máy đang hỏng, nếu người trực không có SSH vào node lúc nửa đêm, hoặc nếu nó viết cho cụm v1.37 trong khi cụm đã nâng cấp. Cách tránh: để sổ tay trong Git ngoài cụm, đặt lịch diễn tập định kỳ (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> dựng việc này cho LabFlow) và sửa trang mỗi lần diễn tập lộ ra chỗ sai.</p></div>

<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com không có cụm, nên không có "ca" nào trong năm ca ở trên — nhưng nó có sổ tay thật, viết bằng máu: smoke-test sau deploy chặn route trả 404 (sau sự cố 02/07/2026); chốt kiểm trước khi đẩy ảnh (sau 18/08/2026, "build xanh không có nghĩa là ảnh chạy được"); job dọn đĩa theo lịch hằng tuần (sau lần deploy chết vì <code>no space left on device</code> ngày 18/08/2026); script chốt SHA ngay lúc bắt đầu (sau 23/09/2026). Mỗi cơ chế là một "trang sổ tay" đã được tự động hoá thành mã (↪ đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-4-ra-mat-tuan-dau">deploy-vps 15.4</a>: runbook một trang cho một VPS — bài này là phiên bản cho cụm, với phần kiểm bằng máy). Đối chiếu sang cụm: node NotReady vì đĩa đầy ↔ đĩa VPS tụt còn 1,8 GB; "backend khởi động lại vô tận" ↔ Pod CrashLoopBackOff; bằng chứng đầu ca ↔ <code>docker ps -a</code>, <code>docker logs</code> và <code>journalctl</code> (xem <a href="/courses/docker/learn?lessonSlug=dk-11-3-log">docker 11.3</a>); bí mật nằm trong <code>.env</code> trên VPS ↔ chính là thứ KHÔNG bao giờ được vào thư mục bằng chứng.</p>
<p>Một điểm khác biệt đáng nhớ: một VPS thường có một đường SSH, ai vào được là vào được tất cả; không có "vai chỉ-đọc" cho người trực — nên với một người giữ một VPS thì chuyện đó không phải vấn đề. Khi nào mới đáng có sổ tay kiểm được + vai on-call + nhật ký ca như bài này: khi có <em>nhiều hơn một người</em> phải xử lý sự cố, khi một lỗi đổi tay giữa các ca trực, hoặc khi khách hàng đòi biết ai đã đổi gì và lúc nào. Với một web một người như cuongthai.com, ghi lại sau mỗi sự cố một đoạn "triệu chứng — nguyên nhân — cách chặn lần sau" (như đội đã làm) là đủ; việc dựng một cụm chỉ để có thứ để gỡ lỗi sẽ tạo thêm ca trực mà không thêm giá trị.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul><li><strong>Sổ tay nằm trong Git, ngoài cụm, được review như mã.</strong> Mỗi trang có người sở hữu, phiên bản cụm áp dụng và ngày diễn tập gần nhất; đổi trang qua pull request; kiểm tự động (đúng loại như 01 và 05) chạy trong CI.</li><li><strong>Vai on-call chỉ-đọc theo nhóm, quyền cao chỉ vài người.</strong> Quyền <code>cluster-admin</code> không dùng hằng ngày; có lối vào khẩn cấp (break-glass) được ghi lại và hết hạn. Việc cho phép <code>kubectl exec</code> hay đọc Secret là quyết định của chủ cụm, không phải mặc định.</li><li><strong>Động vào control plane qua change request.</strong> Sửa manifest static pod, đổi cờ apiserver, đụng etcd: có phiếu, có người duyệt, có cửa sổ thời gian, có bản sao lưu và cách hoàn tác ghi sẵn — đúng các trường R07–R10 của lab.</li><li><strong>Ngày diễn tập (game day) theo lịch.</strong> Đội chủ động phá một thứ trên môi trường thử, bấm giờ, chấm bằng đúng các luật như V1–V3, rồi sửa trang. Thời gian khôi phục từng ca được theo dõi để thấy xu hướng, không để trách người.</li><li><strong>Ngăn chặn lộ bí mật là quy trình, không phải trí nhớ.</strong> Công cụ quét bí mật chạy trên tệp và log trước khi gắn vào ticket; token bootstrap và kubeconfig được coi là bí mật cấp cụm.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> tuỳ nhà cung cấp, bạn thường không vào được máy control plane, nên ca kiểu C2/C3 là việc của nhà cung cấp; nhưng node (C1), add-on CoreDNS/CNI/kube-proxy (C4, C5), quota, lập lịch và vai on-call vẫn là việc của đội bạn — đọc tài liệu từng nhà để biết nhà cung cấp lo đến đâu.</li></ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào:</strong> khó có chuyện bạn được giao sửa control plane. Thường hơn: bạn được giao đọc runbook có sẵn, đi theo người trực (shadow), chụp bằng chứng đầu ca theo checklist, cập nhật một trang cũ khi cụm đã đổi phiên bản, hoặc chạy lại một buổi diễn tập. Ba điều giúp bạn trông chuyên nghiệp ngay: hỏi "ai đang cầm bàn phím?", chỉ gõ lệnh chỉ-đọc cho tới khi có giả thuyết, và không bao giờ dán kubeconfig vào chat.</p>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>(Intern/fresher) Một node báo NotReady. Bạn làm gì đầu tiên?</strong> Mẫu: <code>kubectl describe node</code> đọc điều kiện Ready (Unknown hay False) và Events; Unknown thường là control plane không nhận được tin từ kubelet, False là kubelet tự báo chưa sẵn sàng (ví dụ runtime chết); rồi SSH vào node, <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>; ghi lại trước khi sửa. Đào sâu: "vì sao ngay sau khi kubelet dừng, node vẫn Ready một lúc?" — vì control plane chỉ đánh dấu sau khi hết thời gian chờ nhịp tim (bài 10.2). Lỗi hay gặp: khởi động lại cả node hoặc drain ngay mà chưa biết nguyên nhân.</li><li><strong>(Intern/fresher) Runbook tốt khác runbook dở ở đâu?</strong> Mẫu: triệu chứng chép nguyên văn; vài lệnh chỉ-đọc để phân biệt giả thuyết; MỘT thay đổi, có sao lưu và cách hoàn tác; cách kiểm sau khi sửa; không có bí mật. Đào sâu: "vì sao bước đầu phải chỉ đọc?" — vì đổi trạng thái khi chưa hiểu làm mất bằng chứng và có thể làm tệ hơn. Lỗi hay gặp: viết "restart rồi xem".</li><li><strong>(1–2 năm) <code>kubectl</code> báo connection refused. Bạn làm gì?</strong> Mẫu: phân biệt apiserver chết hay kubeconfig trỏ nhầm: SSH control plane, <code>crictl ps -a | grep kube-apiserver</code>; Exited thì <code>crictl logs</code> rồi sửa manifest (đã sao lưu); Running thì kiểm server/cổng trong kubeconfig. Đào sâu: "etcd có phải thủ phạm không?" — kiểm container etcd và log của apiserver nói gì về kết nối. Lỗi hay gặp: sửa manifest không sao lưu, hoặc sửa hai chỗ một lúc.</li><li><strong>(3+ năm) Thiết kế quyền on-call cho cụm production.</strong> Mẫu: vai chỉ-đọc theo nhóm (liệt kê tài nguyên, không dấu sao, không Secret), kiểm bằng cách đối chiếu lệnh trong runbook với quyền; <code>exec</code> và port-forward cấp riêng có thời hạn; lối vào khẩn cấp có audit; đổi control plane qua change request; diễn tập định kỳ. Đào sâu: "đọc Secret có phải 'chỉ đọc' không?" — về động từ thì là đọc, về rủi ro thì là cấp chìa khoá. Lỗi hay gặp: cấp <code>cluster-admin</code> cho cả nhóm vì "đỡ phiền".</li></ul>

<h3>16. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép <strong>R14</strong> vào <code>01-kiem-so-tay.mjs</code> (chép ra <code>tmp/</code> để không đụng bản gốc): mỗi trang phải có trường <code>nguoi-duyet</code> và <code>ngay-dien-tap</code> dạng YYYY-MM-DD. Viết hai thư mục thử — một qua, một trượt — và in kết quả.</li><li>Viết thêm ba trang cho ba ca còn lại của chương 10: containerd chết (10.2, thí nghiệm B), áp lực đĩa (10.2, thí nghiệm C), CNI bị giấu tệp cấu hình (10.4, thí nghiệm A). Với mỗi trang, 01 phải in 0 ✗ và 02 phải chấm được nhật ký của bạn.</li><li>Cho 04 đọc thêm một Role riêng trong <code>kube-system</code> cho phép đọc ConfigMap <code>coredns</code> (Corefile) mà KHÔNG mở ConfigMap toàn cụm. Ghi README: vì sao Role theo namespace an toàn hơn ClusterRole cho việc này.</li></ul>

<h3>🛠 Mốc dự án 10 — sổ tay gỡ lỗi của cụm LabFlow, viết từ năm lần phá cụm</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–9). Mốc 9 chứng minh bạn <em>cấp được ổ đĩa cho dữ liệu thật</em>; mốc 10 chứng minh bạn <em>cứu được cụm khi nó hỏng</em> — bằng một sổ tay mà người khác dùng được, kiểm bằng máy và đo bằng năm lần phá thật. Để bộ chấm dùng chung, mọi đề tài giữ năm ca C1–C5 và mã của chúng; đề tài của bạn quyết định <em>phần giải thích</em> trong README (bảng cuối mục).</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc10/</code> trong Git gồm: <code>so-tay/</code> (năm trang <code>trang-c1.yaml</code>…<code>trang-c5.yaml</code> CỦA CỤM BẠN, chép từ <code>so-tay-tot/</code> rồi thay bằng dòng log thật), <code>so-tay/bang-chung-o-dau.md</code> (trang "Bằng chứng ở đâu và sống bao lâu" theo mục 🛠 của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>, với giá trị thật của cụm bạn), <code>nhat-ky-ca.yaml</code> (giờ THẬT của năm ca), <code>oncall/</code> (ClusterRole và ClusterRoleBinding của bạn), <code>bang-chung/</code> (một thư mục chụp bằng <code>chup-bang-chung.sh</code> cho ít nhất một ca), <code>de-thi/nop-a.yaml</code>, <code>de-thi/nop-b.yaml</code>, <code>ho-so-moc10.yaml</code>, <code>docs/</code> (output của 01, 02, 04, 05, 06, 07) và <code>README.md</code>.</li><li>Năm trang đều ghi <code>nguon-bang-chung: cum-that</code> và <code>bang-chung-that</code> là dòng log bạn chép từ cụm của bạn; <code>node 01-kiem-so-tay.mjs so-tay --cum-that</code> in <code>Tổng: 0 phép ✗</code>.</li><li>Nhật ký ca: cả năm ca có kiểm chứng ok, 0 vi phạm V1–V3 theo 02, và README ghi ca nào chậm hơn mục tiêu 15 phút cùng lý do.</li><li>Vai on-call: 04 in "Đủ quyền" cho sổ tay của bạn; README ghi lệnh nào cần quyền riêng (như <code>exec</code>) và quyết định của bạn (cấp hay không, ai duyệt).</li><li>Thư mục <code>bang-chung/</code> qua 05 với 0 lần khớp.</li><li>Hai tác vụ kiểu CKA của mục 10 qua <code>06-cham-de.mjs</code>.</li><li><code>node 07-cham-moc10.mjs ho-so-moc10.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — nếu một mục không làm được, ghi lý do trong README thay vì điền cho đẹp. Repo có tag <code>moc-10</code> chốt đúng thứ đã chấm (nhớ sự cố 23/09/2026: script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub).</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Thêm ba trang của thử thách mục 16 (containerd, áp lực đĩa, CNI) và đạt 0 ✗ cho cả tám trang.</li><li>Nhờ một bạn đóng vai người trực lần đầu, chỉ có <code>so-tay/</code> và vai chỉ-đọc, và cứu một ca bạn chọn ngẫu nhiên (tác vụ C). Ghi README: bạn đó vấp ở dòng nào, và bạn sửa trang ra sao.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Ai trong nhóm năm người là on-call tuần nào, nhóm <code>labflow-oncall</code> gồm những ai, và khi ai đó cần quyền cao hơn thì xin ai, ghi ở đâu</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm vào mỗi trang hai trường <code>nguoi-duyet</code> và <code>ngay-dien-tap</code> (thử thách R14), và quy trình change request trước khi sửa manifest control plane kèm lối vào khẩn cấp có ghi lại</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Một trang thứ sáu "Pod không gọi được nhau": đi thang mạng 10.4 và ghi nấc nào KHÔNG hỏng; nêu cách phân biệt chặn do NetworkPolicy với hỏng CNI (bằng chứng nào khác nhau?) — chỉ ghi điều bạn đã đo trên cụm của mình</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Trang thứ sáu "Pod Pending có Events": phân biệt với ca C2 (Pending mà Events TRỐNG). Ghi dòng sự kiện thật khi Pod Pending vì taint của node GPU mà Pod không có toleration, và nó khác ca scheduler chết ở điểm nào</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: sự cố đáng sợ nhất của đề tài là gì, trang sổ tay nào cứu nó, và bạn đo cái gì để chứng minh người khác dùng được trang đó</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-so-tay.mjs … --cum-that</code> trên <code>so-tay/</code> của bạn in 0 phép ✗, và mọi dòng bằng chứng là dòng bạn thật sự thấy.</li><li>Năm ca có nhật ký giờ thật, 02 in 0 vi phạm; phần dọn dẹp đã chạy (hoặc README ghi rõ bạn giữ lại cái gì).</li><li><code>07-cham-moc10.mjs</code> in <code>Điểm: 10/10</code>, README ghi lệnh cho từng trường; repo có tag <code>moc-10</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-10</code></li><li>thư mục <code>so-tay/</code> và dòng cuối của <code>docs/cham-moc10.txt</code></li></ul>
<p>Mẫu hồ sơ: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn là của kho bài — ở repo của bạn đổi thành <code>so-tay</code>, <code>nhat-ky-ca.yaml</code>…</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN. Đường dẫn là của kho bài; ở repo của bạn đổi lại.
deTai: c                      # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
soTay: chay/cka-10-6-lab/so-tay-tot          # ở repo bạn: so-tay/
nhatKyCa: chay/cka-10-6-lab/nhat-ky-ca-mau.yaml
vaiOnCall: chay/cka-10-6-lab/oncall/clusterrole-doc.yaml
bangChung: chay/cka-10-6-lab/bang-chung-mau
deThi:
  A: chay/cka-10-6-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-10-6-lab/de-thi/nop-b-dung.yaml
cum:                          # năm ca đã phá và chữa trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "ssh w1 sudo systemctl stop kubelet ; kubectl get nodes ; ssh w1 sudo systemctl start kubelet", ketQua: true }
  - { ma: C2, lenh: "sửa cờ kube-scheduler.yaml ; kubectl get pods -o wide ; chép bản sao về", ketQua: true }
  - { ma: C3, lenh: "sửa cổng etcd trong kube-apiserver.yaml ; crictl ps -a ; chép bản sao về", ketQua: true }
  - { ma: C4, lenh: "kubectl -n kube-system scale deploy coredns --replicas=0 ; nslookup ; scale về số cũ", ketQua: true }
  - { ma: C5, lenh: "patch nodeSelector kube-proxy ; wget Service mới ; gỡ nodeSelector", ketQua: true }</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Hai lần chấm: hồ sơ mẫu, và hồ sơ "thiếu" cố ý (sổ tay hỏng, nhật ký vội, vai thiếu, bằng chứng lộ, hai bài nộp sai, hai ca chưa ghi). Hồ sơ mẫu chỉ được <strong>9/10</strong> — không phải vì lỗi, mà vì trang sổ tay mẫu của bài mang nhãn <code>mau-cua-bai</code>: bộ chấm không cho điểm "bằng chứng từ cụm thật" cho thứ chưa từng chạy trên cụm của bạn. Điểm cuối cùng chỉ bạn mới đạt được, trên cụm của bạn.</p>
<pre><code class="language-bash">node chay/cka-10-6-lab/07-cham-moc10.mjs chay/cka-10-6-lab/ho-so-moc10-mau.yaml
node chay/cka-10-6-lab/07-cham-moc10.mjs chay/cka-10-6-lab/ho-so-moc10-thieu.yaml</code></pre>
<div class="out">Chấm ho-so-moc10-mau.yaml — đề tài: c
  ✓ sổ tay qua 01 với 0 phép ✗ (hiện 0) (+2/2)
  ✗ đủ 5 trang C1–C5 có nguon-bang-chung: cum-that (bằng chứng chép từ cụm của bạn) (+0/1)
  ✓ nhật ký ca qua 02: 5/5 ca khôi phục, 0 vi phạm (+2/2)
  ✓ vai on-call đủ quyền cho mọi lệnh kubectl trong sổ tay (04) (+1/1)
  ✓ thư mục bằng chứng sạch bí mật (05) (+1/1)
  ✓ tác vụ A qua 06 (+1/1)
  ✓ tác vụ B qua 06 (+1/1)
  ✓ bằng chứng đo trên cụm: 5/5 ca có lệnh và ketQua: true (+1/1)
Điểm: 9/10</div>
<div class="out">Chấm ho-so-moc10-thieu.yaml — đề tài: c
  ✗ sổ tay qua 01 với 0 phép ✗ (hiện 14) (+0/2)
  ✗ đủ 5 trang C1–C5 có nguon-bang-chung: cum-that (bằng chứng chép từ cụm của bạn) (+0/1)
  ✗ nhật ký ca qua 02: 2/5 ca khôi phục, 4 vi phạm (+0/2)
  ✗ vai on-call đủ quyền cho mọi lệnh kubectl trong sổ tay (04) (+0/1)
  ✗ thư mục bằng chứng sạch bí mật (05) (+0/1)
  ✗ tác vụ A qua 06 (+0/1)
  ✗ tác vụ B qua 06 (+0/1)
  ~ bằng chứng đo trên cụm: 3/5 ca có lệnh và ketQua: true (+0.6/1)
Điểm: 0.6/10</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Mục 4 — output đầy đủ của 01 trên so-tay-hong/:</strong></p>
<div class="out">== chay/cka-10-6-lab/so-tay-hong (5 trang)
  trang-c1.yaml (C1): 3 ✗
     ✗ R02: triệu chứng quá ngắn (9 ký tự &lt; 40) — chép NGUYÊN VĂN thông báo lỗi
     ✗ R11: bằng chứng chứa bí mật: client-key-data trong kubeconfig
     ✗ R12: moi-truong chưa ghi phiên bản (dạng v1.NN)
  trang-c2.yaml (C2): 2 ✗
     ✗ R03: chỉ có 2 lệnh chỉ-đọc (&lt; 3)
     ✗ R08: đụng vùng nhạy (/etc/kubernetes, etcd, kubelet config) mà chưa ghi sao-luu
  trang-c3.yaml (C3): 3 ✗
     ✗ R04: lệnh "chỉ đọc" lại có lệnh GHI/PHÁ: systemctl restart
     ✗ R08: bản sao lưu nằm TRONG /etc/kubernetes/manifests — phải để ngoài thư mục đó
     ✗ R09: hoan-tac không nhắc đường dẫn sao lưu "/etc/kubernetes/manifests/kube-apiserver.yaml.bak"
  trang-c4.yaml (C4): 3 ✗
     ✗ R05: tầng "mạng hỏng" không phải lá nào của cây gỡ lỗi (bài 10.1)
     ✗ R06: bài gốc "cka-10-9-khong-co" không phải bài chương 10
     ✗ R10: kiem-chung phải có cả lenh và mong (điều kiểm được)
  trang-c5.yaml (C5): 3 ✗
     ✗ R01: thiếu trường bắt buộc "hoan-tac"
     ✗ R07: có 2 thay đổi — mỗi lần chỉ đổi MỘT thứ
     ✗ R13: nguon-bang-chung "doan-mo" phải là cum-that hoặc mau-cua-bai
  Tổng: 14 phép ✗</div>
<table><thead><tr><th>Trang</th><th>Phép</th><th>Chỗ sửa</th></tr></thead><tbody>
<tr><td>C1</td><td>R02</td><td>chép nguyên văn thông báo: "kubectl get nodes: STATUS của w1 đổi từ Ready sang NotReady …"</td></tr>
<tr><td>C1</td><td>R11</td><td>xoá dòng <code>client-key-data</code>; đừng bao giờ chạy <code>kubectl config view --raw</code> để lấy bằng chứng; nếu đã dán đâu đó, đổi chứng chỉ/khoá của người dùng đó</td></tr>
<tr><td>C1</td><td>R12</td><td>ghi <code>kubeadm v1.37</code> (hoặc phiên bản của cụm bạn) vào moi-truong</td></tr>
<tr><td>C2</td><td>R03</td><td>thêm hai lệnh chỉ-đọc: <code>crictl logs --tail=20 …</code> và <code>grep -n bind-ad …</code> (hoặc lệnh khác phân biệt được giả thuyết)</td></tr>
<tr><td>C2</td><td>R08</td><td>thêm <code>sao-luu: /root/cp-backup/kube-scheduler.yaml.truoc</code> (ngoài thư mục manifests) và nhớ tạo thật bản sao</td></tr>
<tr><td>C3</td><td>R04</td><td>bỏ <code>systemctl restart kubelet</code> khỏi danh sách chỉ-đọc (nếu muốn giữ, đưa vào thay-doi — nhưng khi đó vi phạm R07; đây không phải thay đổi cần thiết)</td></tr>
<tr><td>C3</td><td>R08</td><td>đổi <code>sao-luu</code> thành <code>/root/cp-backup/kube-apiserver.yaml.truoc</code></td></tr>
<tr><td>C3</td><td>R09</td><td>sửa hoan-tac cho nhắc đúng đường dẫn sao lưu mới</td></tr>
<tr><td>C4</td><td>R05</td><td>đặt lại thành tầng đúng của cây: "DNS cụm (CoreDNS, /etc/resolv.conf của pod)"</td></tr>
<tr><td>C4</td><td>R06</td><td>bài gốc là <code>cka-10-4-mang-hong</code></td></tr>
<tr><td>C4</td><td>R10</td><td>điền mong: có dòng Address là ClusterIP của Service web</td></tr>
<tr><td>C5</td><td>R01</td><td>thêm trường hoan-tac</td></tr>
<tr><td>C5</td><td>R07</td><td>chỉ giữ MỘT thay đổi: lệnh patch gỡ nodeSelector; <code>rollout restart</code> là thay đổi thứ hai — bỏ</td></tr>
<tr><td>C5</td><td>R13</td><td>đổi nguon-bang-chung thành <code>cum-that</code> (khi đã chép log thật) hoặc <code>mau-cua-bai</code></td></tr>
</tbody></table>
<p><strong>Mục 5 — ba câu của 02.</strong> (1) Ở C1 vội, <code>thay-doi</code> khởi động lại containerd lúc 21:01:00 đứng TRƯỚC <code>gia-thuyet</code> lúc 21:01:30: vi phạm V1; hơn nữa containerd không liên quan (kubelet mới là cái dừng), nên bước đổi này vừa vô ích vừa làm nhiễu bằng chứng. (2) Ở C3, ba thay đổi liền nhau (khởi động lại kubelet, containerd, rồi sửa cổng) không có kiểm chứng ở giữa: vi phạm V2; nếu cuối cùng cụm sống lại bạn vẫn chỉ biết "một trong ba thứ" chữa được — thực ra chỉ thay đổi cuối (sửa cổng) có liên quan tới nguyên nhân, hai lần kia là đoán mò và còn có rủi ro thêm. (3) C5 dừng ở <code>thay-doi</code> mà không có <code>kiem-chung</code> nào: vi phạm V3; việc gỡ nodeSelector chưa chứng minh Service mới đã thông.</p>
<p><strong>Mục 6 — sửa vai thiếu.</strong> Chép <code>clusterrole-doc.yaml</code> làm gốc, hoặc thêm vào bản thiếu: một luật cho <code>pods/log</code> (động từ get), một cho <code>leases</code> trong nhóm <code>coordination.k8s.io</code>, <strong>chuyển</strong> <code>endpointslices</code> khỏi nhóm lõi sang nhóm <code>discovery.k8s.io</code>, và các mục phụ (<code>metrics.k8s.io</code>, <code>/metrics</code>) nếu sổ tay của bạn dùng <code>kubectl top</code> hoặc <code>get --raw /metrics</code>. 04 in "Đủ quyền" khi cả ba mục thiếu (bốn dòng ✗) đã được vá.</p>
<p><strong>Tác vụ A — lời giải.</strong> Offline (chấm bằng 06): sửa chữ sai rồi nộp.</p>
<pre><code class="language-bash">sed 's/--bind-adress=/--bind-address=/' chay/cka-10-6-lab/de-thi/kube-scheduler-hong.yaml &gt; chay/cka-10-6-lab/de-thi/nop-a-cua-ban.yaml
node chay/cka-10-6-lab/06-cham-de.mjs A chay/cka-10-6-lab/de-thi/nop-a-cua-ban.yaml</code></pre>
<p>Trên cụm, với tệp thật: sao lưu ra ngoài thư mục manifests, tìm dòng lạ bằng cách đọc các cờ, sửa đúng một dòng, rồi chờ kubelet dựng lại static pod và kiểm bằng crictl:</p>
<pre><code class="language-bash">sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/cp-backup/kube-scheduler.yaml.truoc
sudo grep -n -e '- --' /etc/kubernetes/manifests/kube-scheduler.yaml     # đọc từng cờ, tìm chữ gõ sai
sudo sed -i 's/--bind-adress=/--bind-address=/' /etc/kubernetes/manifests/kube-scheduler.yaml
watch sudo crictl ps -a --name kube-scheduler     # Ctrl-C khi thấy container mới Running</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai bản sao khác nhau đúng một dòng (<code>diff</code> giữa bản sao lưu và tệp mới chỉ ra dòng cờ); container kube-scheduler mới ở STATE Running sau vài chục giây (có thể lâu hơn nếu kubelet đang back-off). <strong>Đạt khi</strong> pod Pending trước đó (nếu có) được xếp chỗ.</p></div>
<p><strong>Tác vụ B — lời giải.</strong> Cách nhanh nhất là sinh khung bằng lệnh imperative rồi thêm tay luật cho <code>pods/log</code> (động từ khác với ba cái kia nên không nhập chung được); hoặc viết tay như <code>de-thi/nop-b-dung.yaml</code>.</p>
<pre><code class="language-bash">kubectl create clusterrole mang-doc --verb=get,list,watch --resource=services,pods,endpointslices.discovery.k8s.io --dry-run=client -o yaml &gt; nop-b-cua-ban.yaml
# thêm tay vào cuối mục rules:  - apiGroups: [""]  resources: [pods/log]  verbs: [get]
echo '---' &gt;&gt; nop-b-cua-ban.yaml
kubectl create clusterrolebinding mang-doc --clusterrole=mang-doc --group=labflow-mang --dry-run=client -o yaml &gt;&gt; nop-b-cua-ban.yaml
node chay/cka-10-6-lab/06-cham-de.mjs B nop-b-cua-ban.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh <code>kubectl create clusterrole … --dry-run=client</code> cần kubectl kết nối được tới cụm (để tra tài nguyên) và in ra YAML của ClusterRole với ba tài nguyên; sau khi thêm luật <code>pods/log</code> và ghép binding, 06 in <code>Tác vụ B — nop-b-cua-ban.yaml: ĐẠT</code>. <strong>Đạt khi</strong> dòng đó xuất hiện và bạn giải thích được vì sao <code>pods/log</code> phải là luật riêng.</p></div>
<p><strong>Tác vụ C — cách chấm.</strong> Người chấm đọc nhật ký bạn ghi: tầng đúng sau lệnh đọc đầu tiên nghĩa là dòng <code>gia-thuyet</code> đầu tiên nêu đúng tầng; không vi phạm nghĩa là 02 in 0 vi phạm cho ca đó; khôi phục trong 12 phút tính từ giờ phá do bạn kia ghi.</p>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li><strong>Đọc lại các bài gốc của năm ca:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a> → <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>; rồi làm <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-7-quiz">bài kiểm tra chương 10</a>.</li><li><strong>Nối với chương khác:</strong> vai RBAC ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, audit log ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>, drain khi sửa node ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>, diễn tập khôi phục etcd ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a> — một sổ tay cho etcd cũng là một trang cùng khung.</li><li><strong>Sẽ dùng lại:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">bài 13.3</a> (ngày diễn tập có bấm giờ) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">bài 13.4</a> (bàn giao runbook).</li><li><strong>Đã học ở khoá khác:</strong> vòng lặp giả thuyết–kiểm chứng ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">debug-co-phuong-phap 1.4</a> và phân tầng ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1</a>; <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">journalctl (linux-bash 10.3)</a> cho bằng chứng trên node.</li><li><strong>Sẽ học kỹ ở:</strong> khoá <a href="/courses/incident-response">incident-response</a> (trực sự cố, postmortem, quy trình on-call đầy đủ) và <a href="/courses/observability-monitoring">observability-monitoring</a> (cảnh báo trước khi người trực phải mở sổ tay). Lộ trình: <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/kubernetes">Kubernetes</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-kiem-so-tay.mjs</code> trên <code>so-tay-tot/</code>, rồi trên <code>so-tay-hong/</code>; không nhìn lời giải, ghi ra giấy ba lỗi đầu tiên bạn tìm được bằng mắt.</li><li>Chép <code>so-tay-tot/trang-c4.yaml</code> sang <code>tmp/</code>; đổi <code>thay-doi</code> thành hai lệnh; chạy 01 và xác nhận phép nào báo lỗi.</li><li>Chạy <code>02-cham-ca.mjs</code> trên <code>nhat-ky-ca-voi.yaml</code>; sửa tệp (chép ra <code>tmp/</code>) cho tới khi C1 hết vi phạm bằng cách thêm đúng một dòng <code>gia-thuyet</code> ở chỗ hợp lý.</li><li>Chạy <code>04-rbac-doc.mjs</code> với <code>clusterrole-doc-thieu.yaml</code>; sửa bản chép để báo "Đủ quyền".</li><li>Nếu có cụm: phá và chữa đúng MỘT ca (C4 an toàn nhất), ghi giờ bằng <code>date +%T</code>, rồi điền một trang sổ tay bằng dòng log thật.</li></ol><p><strong>Đạt khi:</strong> (a) bạn nêu được tên phép R nào bắt từng lỗi bạn tìm thấy; (b) ba chương trình 01, 02, 04 in kết quả sạch trên bản chép đã sửa; (c) nếu làm bước 5, trang của bạn có <code>nguon-bang-chung: cum-that</code> và qua 01.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Runbook (sổ tay gỡ lỗi)</span><span class="v">tài liệu từng bước cho một loại sự cố, người chưa từng thấy cụm cũng làm theo được</span></div>
  <div class="kv"><span class="k">On-call (người trực)</span><span class="v">người nhận cảnh báo và xử lý sự cố ngoài giờ theo lịch luân phiên</span></div>
  <div class="kv"><span class="k">Break-glass (lối vào khẩn cấp)</span><span class="v">đường lấy quyền cao tạm thời trong sự cố, được ghi lại và tự hết hạn</span></div>
  <div class="kv"><span class="k">Game day (ngày diễn tập)</span><span class="v">buổi cố ý phá một thứ trên môi trường thử, bấm giờ và chấm cách đội xử lý</span></div>
  <div class="kv"><span class="k">ClusterRole (vai cấp cụm)</span><span class="v">tập quyền không gắn với một namespace; cần ClusterRoleBinding để gán cho người hay nhóm</span></div>
  <div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">pod do kubelet dựng từ tệp trong thư mục manifests của node, không qua scheduler</span></div>
  <div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">output thật của lệnh chỉ-đọc, chép nguyên văn, chụp trước khi sửa</span></div>
  <div class="kv"><span class="k">MTTR (thời gian khôi phục trung bình)</span><span class="v">trung bình từ lúc sự cố bắt đầu tới lúc dịch vụ trở lại; ở lab này ta đo riêng từng ca</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Sổ tay là mã cho người đọc lúc hoảng: kiểm nó bằng máy (đủ trường, lệnh đọc không ghi, có sao lưu, không lộ bí mật) và bằng buổi diễn tập thật.</li><li>Mỗi trang: triệu chứng nguyên văn → tầng của cây 10.1 → vài lệnh chỉ-đọc → MỘT thay đổi có sao lưu và hoàn tác → lệnh kiểm chứng.</li><li>Phương pháp cũng chấm được: đổi trước giả thuyết (V1), đổi hai thứ liền nhau (V2) và chưa kiểm chứng (V3) là ba vi phạm kinh điển.</li><li>Vai on-call phải KHỚP với lệnh trong sổ tay: thiếu quyền thì người trực bị chặn đúng lúc cần, thừa (đặc biệt Secret) thì trao chìa khoá của cả cụm.</li><li>Bằng chứng gửi đi phải được quét bí mật; kubeconfig, khoá và token kubeadm không bao giờ vào ticket.</li><li>Kiểm tĩnh không thay buổi diễn tập: chỉ cụm thật cho dòng log thật và giờ thật.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters (kubernetes.io)</span><span class="lc-sub">Trang chính thức về gỡ lỗi cụm: kiểm node, log thành phần, các kiểu lỗi — đối chiếu với từng trang sổ tay của bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization (kubernetes.io)</span><span class="lc-sub">ClusterRole, ClusterRoleBinding, nonResourceURLs và quyền mặc định — để tự kiểm vai on-call của bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Create static Pods (kubernetes.io)</span><span class="lc-sub">Cách kubelet đọc thư mục manifests — nền của ca C2 và C3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Debugging Kubernetes nodes with crictl</span><span class="lc-sub">Lệnh crictl ps -a và crictl logs dùng khi kubectl câm.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Sự cố Kubernetes do chính các đội kể lại; đọc mỗi chuyện như một "trang sổ tay còn thiếu".</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang kỳ thi chính thức: Troubleshooting chiếm tỉ trọng lớn nhất trong đề cương.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">debug-co-phuong-phap 6.1 — Tầng nào sai</span><span class="lc-sub">Nền phương pháp của chương 10 đã học ở khoá gỡ lỗi.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">13.3 — Ngày diễn tập sự cố</span><span class="lc-sub">Nơi bạn sẽ chạy lại các ca này có bấm giờ trên cụm LabFlow.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "10.7 — Chapter 10 quiz (8 questions)|||10.7 — Kiểm tra Chương 10 (8 câu)",
      slug: "cka-10-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 10: lỗi localhost:8080 của kubectl, kubelet hết hạn chứng chỉ, taint áp lực đĩa, static pod gõ sai tag ảnh, scheduler im lặng, DNS và kube-proxy, sự kiện hết hạn sau một giờ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.7 · Quiz</span>
<h2>Check what stuck: eight questions on troubleshooting a cluster</h2>
<p class="lead">Eight scenario questions that follow chapter 10 in order: reading what kubectl says (10.1), a node that is NotReady or under pressure (10.2), a broken control plane (10.3), broken networking (10.4) and where the evidence lives (10.5). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 4 (a one-character typo in a static pod manifest, and the tools that still work when the apiserver is down) and question 8 (evidence that disappears on its own). The questions need no cluster; only the practice at the bottom does (the three machines of lab 2.6 and the runbook of lab 10.6).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can read a kubectl error and say which layer it points to: no kubeconfig, refused, timeout, x509, 401, 403.</li>
<li>I can tell Ready=False (kubelet speaks, with a message) from Ready=Unknown (the control plane hears nothing) and say who sets each.</li>
<li>I can say what a disk-pressure taint does and does not do, and why eviction is not the same as drain.</li>
<li>I can use crictl ps -a, crictl logs and journalctl -u kubelet when kubectl is dead, and I keep manifest backups outside the manifests directory.</li>
<li>I can tell the two families of Pending apart: FailedScheduling events (scheduler alive) versus empty Events (scheduler silent).</li>
<li>I can walk the network ladder from the pod sandbox up to the DNS name and explain why an old Service can work while a new one hangs.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "type the fix before reading the evidence".</strong> Four of the eight questions have a tempting answer that is a write command typed too early: restart kubelet, renew all certificates, delete the mirror pod, edit the Corefile. Each one skips the reading step of lesson 10.1: the first command you type is a read command, and the first write command comes only when one piece of evidence supports your hypothesis. Re-read sections 3 and 7 of lesson 10.1 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Method</span><span class="lz-d">Read the kubectl message first, follow the dependency order, ask "what just changed?", write the hypothesis, change ONE thing.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Node</span><span class="lz-d">False versus Unknown, kubelet and containerd logs, an expired kubelet client certificate, and pressure that taints but does not turn NotReady.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Control plane</span><span class="lz-d">Five stages of a static pod, crictl when the apiserver is dead, a silent scheduler or controller-manager.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Network</span><span class="lz-d">Four error signs, a five-rung ladder from pod to DNS name, CNI, CoreDNS and kube-proxy.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Evidence</span><span class="lz-d">Events live about one hour, logs on the node, kubectl top needs metrics-server.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">The lab</span><span class="lz-d">A runbook written from five broken clusters, checked like code, then rehearsed on your own cluster.</span></div>
</div>
<h3>With cuongthai.com: a different kind of "cluster down"</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, so there is no control plane to lose, no kubelet certificate to expire and no network ladder: when something breaks you read docker compose logs and the nginx log on one machine. The 18/08/2026 incident is the useful comparison. A wrong Dockerfile gave a green build, a green push and a green swap, then the backend restarted forever and the API returned 502 for about seven minutes; the lesson that was drawn was "a green build does not mean the image runs", so a check was added before the push. On a cluster you manage yourself the same disease appears one level down: "the file saved" does not mean the apiserver came up (question 4). After this quiz you can say what would change the picture: many teams, many services, or a customer who hosts its own cluster. Write three lines in your own words on the day you would change your mind.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"kubectl says the connection to localhost:8080 was refused. What do you do?" (question 1) Read the address: that is the default when no kubeconfig is found, so check KUBECONFIG and the current context before touching any node. Typical wrong answer: restart kubelet.</li>
<li>"The apiserver is down and kubectl is useless. How do you find out why?" (question 4) SSH to the control plane, run crictl ps -a and crictl logs, read journalctl -u kubelet and look at the manifests directory. Follow-up: why not kubectl logs? Because it goes through the apiserver.</li>
<li>"Pods are Pending and Events are empty. What is wrong?" (question 5) The scheduler is probably not running; with FailedScheduling events it would be alive. Typical wrong answer: add more nodes.</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Keep the runbook in Git outside the cluster, with the first commands all read-only, and rehearse it on a schedule so every page has been typed at least once.</li>
<li>Ship logs and events to a store outside the cluster in real time; events expire after about an hour and pods take their logs with them.</li>
<li>Change a control-plane manifest on one node at a time under a change request, with a backup outside the manifests directory and a readyz check before the next node.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the error-sign comparison of lesson 10.4 or the static-pod stages of lesson 10.3).</li>
<li>On the three machines of lab 2.6, run kubectl get --raw=/readyz?verbose, sudo crictl ps -a on the control plane and systemctl is-active kubelet containerd on a worker, and say what each output proves.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 4 and 6 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ready=Unknown</span><span class="v">The node controller has heard nothing from kubelet for the grace period; different from Ready=False, which kubelet reports itself.</span></div>
<div class="kv"><span class="k">Static pod</span><span class="v">A pod that kubelet starts from a file on disk, without the apiserver; control-plane components are static pods in a kubeadm cluster.</span></div>
<div class="kv"><span class="k">crictl</span><span class="v">The command-line client that talks straight to the container runtime; works when the apiserver is dead.</span></div>
<div class="kv"><span class="k">FailedScheduling</span><span class="v">The event the scheduler writes when it finds no node; its absence on a Pending pod points at a silent scheduler.</span></div>
<div class="kv"><span class="k">Event TTL</span><span class="v">How long an event object lives (about one hour by default) before the apiserver deletes it.</span></div>
<div class="kv"><span class="k">kube-proxy</span><span class="v">Writes the rules that turn a Service ClusterIP into pod IPs; old rules keep working after it stops.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Read the kubectl error and its address before typing any write command.</li>
<li>Unknown means the control plane hears nothing; an expired kubelet client certificate is fixed by a new kubelet.conf, not by renewing on the control plane.</li>
<li>Pressure taints stop new pods; kubelet frees space first and only then evicts, and eviction ignores PodDisruptionBudget.</li>
<li>With a dead apiserver use crictl, journalctl and the manifests on disk, and keep backups outside the manifests directory.</li>
<li>Pending with empty Events means a silent scheduler; Pending with FailedScheduling means a living scheduler without a fitting node.</li>
<li>Test the network from the bottom up inside a pod, and test kube-proxy with a new Service; events vanish in about an hour, so ship evidence out.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">The official page behind questions 2 to 5: node status, control-plane logs and common failure causes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">The official page behind question 6: test from a pod, then read the CoreDNS logs.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 10.3 Broken control plane</span><span class="lc-sub">Static pod stages, crictl and a silent scheduler, behind questions 4 and 5.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về gỡ lỗi cụm</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 10: đọc điều kubectl nói (10.1), node NotReady hay bị áp lực (10.2), control plane hỏng (10.3), mạng hỏng (10.4) và bằng chứng nằm đâu (10.5). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 4 (gõ sai một ký tự trong manifest static pod, và những công cụ còn dùng được khi apiserver chết) và câu 8 (bằng chứng tự biến mất). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (ba máy của lab 2.6 và sổ tay của lab 10.6).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được một lỗi kubectl và nói nó chỉ về tầng nào: không có kubeconfig, refused, hết thời gian, x509, 401, 403.</li>
<li>Tôi phân biệt được Ready=False (kubelet tự nói, kèm message) với Ready=Unknown (control plane không nghe thấy gì) và nói được ai đặt giá trị nào.</li>
<li>Tôi nói được taint áp lực đĩa làm gì và không làm gì, và vì sao đuổi pod (eviction) không giống drain.</li>
<li>Tôi dùng được crictl ps -a, crictl logs và journalctl -u kubelet khi kubectl chết, và luôn để bản sao lưu manifest ngoài thư mục manifests.</li>
<li>Tôi phân biệt được hai họ Pending: có sự kiện FailedScheduling (scheduler còn sống) và Events trống (scheduler im lặng).</li>
<li>Tôi đi được thang mạng từ sandbox của pod lên tên DNS và giải thích được vì sao Service cũ vẫn chạy trong khi Service mới treo.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "gõ lệnh sửa trước khi đọc bằng chứng".</strong> Bốn trong tám câu có một đáp án hấp dẫn là lệnh ghi gõ quá sớm: khởi động lại kubelet, gia hạn mọi chứng chỉ, xoá mirror pod, sửa Corefile. Mỗi cái bỏ qua bước đọc của bài 10.1: lệnh đầu tiên bạn gõ là lệnh đọc, lệnh ghi đầu tiên chỉ sau khi có ít nhất một bằng chứng ủng hộ giả thuyết. Nếu bất ngờ, đọc lại mục 3 và 7 của bài 10.1.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Phương pháp</span><span class="lz-d">Đọc thông báo kubectl trước, đi theo thứ tự phụ thuộc, hỏi "cái gì vừa đổi?", ghi giả thuyết, chỉ đổi MỘT thứ.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Node</span><span class="lz-d">False hay Unknown, log kubelet và containerd, chứng chỉ client của kubelet hết hạn, và áp lực gắn taint mà không làm node NotReady.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Control plane</span><span class="lz-d">Năm chặng của static pod, crictl khi apiserver chết, scheduler hay controller-manager im lặng.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Mạng</span><span class="lz-d">Bốn dấu hiệu lỗi, thang năm nấc từ pod tới tên DNS, CNI, CoreDNS và kube-proxy.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Bằng chứng</span><span class="lz-d">Sự kiện sống khoảng một giờ, log nằm trên node, kubectl top cần metrics-server.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Lab</span><span class="lz-d">Sổ tay viết từ năm lần phá cụm, kiểm như kiểm mã, rồi diễn tập trên cụm của bạn.</span></div>
</div>
<h3>Với cuongthai.com: một kiểu "cụm chết" khác</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, nên không có control plane nào để mất, không có chứng chỉ kubelet nào để hết hạn và không có thang mạng: khi hỏng bạn đọc docker compose logs và log nginx trên một máy. Sự cố 18/08/2026 là phép so sánh hữu ích. Dựng nhầm Dockerfile cho build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút; bài học rút ra là "build xanh không có nghĩa là ảnh chạy được" nên thêm một chốt kiểm trước khi đẩy. Trên cụm tự quản trị, cùng căn bệnh đó xuất hiện ở tầng dưới: "đã lưu tệp" không có nghĩa là apiserver đã lên (câu 4). Sau bài kiểm tra này bạn nói được điều gì sẽ làm tình hình đổi khác: nhiều đội, nhiều dịch vụ, hoặc một khách hàng tự host cụm. Hãy viết ba dòng bằng lời của bạn về ngày bạn sẽ đổi ý.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"kubectl báo kết nối tới localhost:8080 bị từ chối. Bạn làm gì?" (câu 1) Đọc địa chỉ: đó là mặc định khi không tìm thấy kubeconfig, nên kiểm KUBECONFIG và ngữ cảnh hiện tại trước khi đụng tới node nào. Lỗi trả lời hay gặp: khởi động lại kubelet.</li>
<li>"Apiserver chết, kubectl vô dụng. Bạn tìm nguyên nhân thế nào?" (câu 4) SSH vào control plane, chạy crictl ps -a và crictl logs, đọc journalctl -u kubelet và xem thư mục manifests. Câu đào sâu: vì sao không dùng kubectl logs? Vì nó đi qua apiserver.</li>
<li>"Pod kẹt Pending và Events trống. Sai ở đâu?" (câu 5) Nhiều khả năng scheduler không chạy; nếu có sự kiện FailedScheduling thì nó còn sống. Lỗi trả lời hay gặp: thêm node.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Giữ sổ tay trong Git ngoài cụm, với các lệnh đầu tiên đều chỉ đọc, và diễn tập theo lịch để mỗi trang đã được gõ ít nhất một lần.</li>
<li>Đưa log và sự kiện ra kho ngoài cụm theo thời gian thực; sự kiện hết hạn sau khoảng một giờ và pod mang log của nó đi cùng.</li>
<li>Đổi manifest control plane từng node một dưới một change request, có bản sao lưu ngoài thư mục manifests và kiểm readyz trước khi sang node kế.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ phép so sánh dấu hiệu lỗi của bài 10.4 hay các chặng static pod của bài 10.3).</li>
<li>Trên ba máy của lab 2.6, chạy kubectl get --raw=/readyz?verbose, sudo crictl ps -a trên control plane và systemctl is-active kubelet containerd trên một worker, rồi nói mỗi kết quả chứng minh điều gì.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 4 và 6 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ready=Unknown (trạng thái chưa rõ)</span><span class="v">Node controller không nghe thấy gì từ kubelet suốt thời gian grace; khác Ready=False do chính kubelet báo.</span></div>
<div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">Pod do kubelet khởi động từ một tệp trên đĩa, không qua apiserver; thành phần control plane của cụm kubeadm là static pod.</span></div>
<div class="kv"><span class="k">crictl (công cụ dòng lệnh cho runtime)</span><span class="v">Client nói thẳng với container runtime; dùng được khi apiserver chết.</span></div>
<div class="kv"><span class="k">FailedScheduling (xếp pod thất bại)</span><span class="v">Sự kiện scheduler ghi khi không tìm được node; vắng mặt trên pod Pending là dấu của scheduler im lặng.</span></div>
<div class="kv"><span class="k">Event TTL (hạn sống của sự kiện)</span><span class="v">Thời gian một đối tượng sự kiện sống (mặc định khoảng một giờ) trước khi apiserver xoá.</span></div>
<div class="kv"><span class="k">kube-proxy (bộ chuyển tiếp Service)</span><span class="v">Ghi luật biến ClusterIP của Service thành IP pod; luật cũ vẫn chạy sau khi nó dừng.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Đọc lỗi kubectl và địa chỉ trong đó trước khi gõ bất kỳ lệnh ghi nào.</li>
<li>Unknown nghĩa là control plane không nghe thấy gì; chứng chỉ client kubelet hết hạn được sửa bằng kubelet.conf mới, không phải bằng gia hạn trên control plane.</li>
<li>Taint áp lực chặn pod mới; kubelet dọn chỗ trước rồi mới đuổi, và việc đuổi không xét PodDisruptionBudget.</li>
<li>Apiserver chết thì dùng crictl, journalctl và manifest trên đĩa, và để bản sao lưu ngoài thư mục manifests.</li>
<li>Pending với Events trống là scheduler im lặng; Pending với FailedScheduling là scheduler còn sống mà không có node vừa.</li>
<li>Thử mạng từ dưới lên bên trong một pod, thử kube-proxy bằng một Service mới; sự kiện biến mất sau khoảng một giờ nên phải đưa bằng chứng ra ngoài.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Trang chính thức đằng sau câu 2 đến 5: trạng thái node, log control plane và các nguyên nhân hay gặp.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debugging DNS Resolution</span><span class="lc-sub">Trang chính thức đằng sau câu 6: thử từ một pod, rồi đọc log CoreDNS.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 10.3 Control plane hỏng</span><span class="lc-sub">Các chặng static pod, crictl và scheduler im lặng, đứng sau câu 4 và 5.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You SSH into a fresh jump host, run kubectl get nodes and see: \"The connection to the server localhost:8080 was refused - did you specify the right host or port?\" What is the right first move?|||Bạn SSH vào một máy nhảy mới, gõ kubectl get nodes và thấy: \"The connection to the server localhost:8080 was refused - did you specify the right host or port?\" Nước đi đầu tiên đúng là gì?",
            "options": [
              "Run systemctl restart kubelet on every control-plane node, because \"refused\" means that the kubelet there has died|||Chạy systemctl restart kubelet trên mọi node control plane, vì \"refused\" nghĩa là tiến trình kubelet ở đó đã chết",
              "Run kubeadm reset and init again, because the apiserver port changed|||Chạy kubeadm reset rồi init lại, vì cổng apiserver đã đổi",
              "localhost:8080 is the fallback when kubectl finds no kubeconfig: check KUBECONFIG, ~/.kube/config and the context|||localhost:8080 là nơi kubectl quay về khi không thấy kubeconfig: kiểm KUBECONFIG, ~/.kube/config và context",
              "Renew all certificates with kubeadm certs renew all, because refused is a TLS error|||Gia hạn mọi chứng chỉ bằng kubeadm certs renew all, vì refused là lỗi TLS"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. \"Refused\" arrives at once and only says nobody listens at that address; the address tells you which story it is. localhost:8080 is the default when kubectl has no kubeconfig, so the cluster may be perfectly healthy and you simply are not pointed at it. A is the tempting one: it is a write command typed before any evidence, and it cannot help because kubelet is not even involved. B destroys a possibly healthy cluster. D mixes two families: a certificate problem prints an x509 message, not \"refused\". See lesson 10.1.|||VI: C đúng. \"Refused\" đến ngay và chỉ nói rằng không ai nghe ở địa chỉ đó; chính địa chỉ cho biết đây là chuyện nào. localhost:8080 là mặc định khi kubectl không có kubeconfig, nên cụm có thể hoàn toàn khoẻ và bạn chỉ là chưa trỏ vào nó. A hấp dẫn nhất: đó là lệnh ghi gõ trước khi có bằng chứng, và vô ích vì kubelet chẳng liên quan. B phá một cụm có thể đang khoẻ. D lẫn hai họ lỗi: vấn đề chứng chỉ in thông báo x509, không phải \"refused\". Xem bài 10.1."
          },
          {
            "question": "Node w1 shows Ready=Unknown. systemctl says kubelet and containerd are active, the kubelet journal repeats Unauthorized, and the apiserver log has \"x509: certificate has expired or is not yet valid\" for system:node:w1. The VM was powered off for over a year. What fixes it?|||Node w1 hiện Ready=Unknown. systemctl báo kubelet và containerd đều active, journal của kubelet lặp lại Unauthorized, và log apiserver có \"x509: certificate has expired or is not yet valid\" cho system:node:w1. Máy ảo đã tắt hơn một năm. Cách sửa là gì?",
            "options": [
              "Make a new kubelet.conf for system:node:w1 on a control plane, replace the old one on w1, then restart kubelet|||Tạo kubelet.conf mới cho system:node:w1 trên control plane, thay tệp cũ trên w1, rồi khởi động lại kubelet",
              "Run systemctl restart kubelet on w1 and wait one node-status interval|||Chạy systemctl restart kubelet trên w1 và chờ một chu kỳ cập nhật trạng thái",
              "Run kubeadm certs renew all on the control plane; it also pushes a new certificate into the kubelet.conf of each worker|||Chạy kubeadm certs renew all trên control plane; lệnh này cũng đẩy chứng chỉ mới vào kubelet.conf của từng worker",
              "Reinstall containerd, because Unknown means the runtime lost its sandbox|||Cài lại containerd, vì Unknown nghĩa là runtime mất sandbox"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The kubelet client certificate (thẻ ra vào, one year) expired while the node was off, so kubelet cannot authenticate even to ask for a new one: a chicken-and-egg case. The fix follows the kubeadm troubleshooting page: back up and remove the old kubelet.conf and kubelet-client files on the node, make a new kubeconfig on a control plane that holds ca.key (kubeadm kubeconfig user --org system:nodes --client-name system:node:w1), copy it back, restart kubelet. C is the tempting one: renew all runs on the control plane and never writes into a worker kubelet.conf. B only loses the first log lines; Unknown is said by the node controller, not by kubelet, and a restart cannot make an expired certificate valid. D is unrelated: a dead runtime gives Ready=False with a message, not Unknown. See lesson 10.2.|||VI: A đúng. Chứng chỉ client của kubelet (thẻ ra vào, hạn một năm) hết hạn lúc node tắt, nên kubelet không xác thực nổi ngay cả để xin thẻ mới: ca con gà và quả trứng. Cách sửa theo trang troubleshooting của kubeadm: sao lưu rồi xoá kubelet.conf và các tệp kubelet-client cũ trên node, tạo kubeconfig mới trên control plane có ca.key (kubeadm kubeconfig user --org system:nodes --client-name system:node:w1), chép về, khởi động lại kubelet. C hấp dẫn nhất: renew all chạy trên control plane và không ghi gì vào kubelet.conf của worker. B chỉ làm mất những dòng log đầu; Unknown do node controller nói chứ không phải kubelet, và khởi động lại không làm chứng chỉ hết hạn thành hợp lệ. D không liên quan: runtime chết cho Ready=False kèm message, không phải Unknown. Xem bài 10.2."
          },
          {
            "question": "A worker reports DiskPressure=True but still shows Ready, and the taint node.kubernetes.io/disk-pressure with effect NoSchedule appears on it. What does that taint do?|||Một worker báo DiskPressure=True nhưng vẫn Ready, và taint node.kubernetes.io/disk-pressure với effect NoSchedule xuất hiện trên nó. Taint đó làm gì?",
            "options": [
              "It evicts every pod on the node at once, because NoSchedule also removes running pods|||Nó đuổi mọi pod trên node ngay lập tức, vì NoSchedule cũng gỡ cả pod đang chạy",
              "It turns the node NotReady, so the node controller moves its pods to other nodes after about 350 seconds|||Nó làm node thành NotReady, nên node controller chuyển pod sang node khác sau khoảng 350 giây",
              "It deletes the node object so a new machine can replace it|||Nó xoá đối tượng node để một máy mới thay thế",
              "It only keeps NEW pods away; pods already running stay, although kubelet itself may evict some later|||Nó chỉ giữ pod MỚI tránh xa; pod đang chạy ở yên, dù chính kubelet có thể đuổi bớt về sau"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. Resource pressure does not make a node NotReady; kubelet sets the condition, the control plane turns it into a NoSchedule taint, so new pods are not placed there and old ones stay. Kubelet then reclaims node-level space (dead containers, unused images once disk use passes imageGCHighThresholdPercent) before evicting pods, and eviction does not consult PodDisruptionBudget (unlike drain). A is the tempting one: NoExecute evicts, NoSchedule does not. B confuses pressure with the silent-kubelet timeline (50 s grace plus 300 s toleration). C is not something a taint does. See lesson 10.2.|||VI: D đúng. Cạn tài nguyên không làm node NotReady; kubelet đặt condition, control plane đổi thành taint NoSchedule, nên pod mới không được xếp vào đó còn pod cũ ở yên. Kubelet sau đó thu dọn cấp node (container chết, ảnh không dùng khi mức đĩa vượt imageGCHighThresholdPercent) trước khi đuổi pod, và việc đuổi không xét PodDisruptionBudget (khác drain). A hấp dẫn nhất: NoExecute mới đuổi, NoSchedule thì không. B lẫn áp lực tài nguyên với dòng thời gian kubelet im lặng (50 giây grace cộng 300 giây toleration). C không phải việc của taint. Xem bài 10.2."
          },
          {
            "question": "On cp1 kubectl is refused. crictl pods lists the sandbox kube-apiserver-cp1, but crictl ps -a shows no kube-apiserver container, and journalctl -u kubelet repeats ErrImagePull for registry.k8s.io/kube-apiserver:v1.37.O (a letter O instead of a zero). What do you do?|||Trên cp1 kubectl bị refused. crictl pods thấy sandbox kube-apiserver-cp1, nhưng crictl ps -a không có container kube-apiserver, và journalctl -u kubelet lặp lại ErrImagePull cho registry.k8s.io/kube-apiserver:v1.37.O (chữ O thay cho số không). Bạn làm gì?",
            "options": [
              "Run kubectl -n kube-system logs kube-apiserver-cp1 to read the error|||Chạy kubectl -n kube-system logs kube-apiserver-cp1 để đọc lỗi",
              "Back up the manifest outside the manifests directory, fix the image tag, wait for the pod, then check readyz|||Sao lưu manifest ra ngoài thư mục manifests, sửa tag ảnh, chờ pod được dựng lại, rồi kiểm readyz",
              "Run kubectl delete pod kube-apiserver-cp1 -n kube-system so that kubelet recreates it with the right image tag|||Chạy kubectl delete pod kube-apiserver-cp1 -n kube-system để kubelet tự tạo lại nó với đúng tag của ảnh",
              "Run kubeadm reset and kubeadm init again to regenerate every manifest|||Chạy kubeadm reset rồi kubeadm init lại để sinh lại mọi manifest"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The static pod stopped at the image-pull stage: the sandbox exists, no container was ever created. The cause is in the manifest on disk, and kubelet watches that directory and rebuilds the pod when the file changes. Keep the backup outside the directory (a stray copy inside can be read as one more manifest), and prove success with readyz, not with \"the file saved\". A is the tempting one: kubectl logs goes through the apiserver, the very thing that is down. C does nothing for the real container: it only touches the mirror pod. D wipes the cluster to fix one character. See lesson 10.3.|||VI: B đúng. Static pod dừng ở chặng kéo ảnh: sandbox có rồi, container chưa từng được tạo. Nguyên nhân nằm ở manifest trên đĩa, và kubelet theo dõi thư mục đó rồi dựng lại pod khi tệp đổi. Bản sao lưu để ngoài thư mục (một bản thừa bên trong có thể bị đọc như thêm một manifest), và chứng minh thành công bằng readyz chứ không phải bằng \"đã lưu tệp\". A hấp dẫn nhất: kubectl logs đi qua apiserver, chính thứ đang chết. C không giúp gì cho container thật: nó chỉ chạm vào mirror pod. D xoá cả cụm để sửa một ký tự. Xem bài 10.3."
          },
          {
            "question": "You create a Deployment web with 2 replicas. Both pods stay Pending, kubectl describe pod shows an EMPTY Events section, the nodes are Ready and have plenty of free CPU and memory. What is the most likely cause, and where do you look?|||Bạn tạo Deployment web với 2 replica. Cả hai pod kẹt Pending, kubectl describe pod cho mục Events TRỐNG, các node đều Ready và còn nhiều CPU, bộ nhớ trống. Nguyên nhân nhiều khả năng nhất là gì, và bạn xem ở đâu?",
            "options": [
              "The cluster is full and no node can take the pods; add a worker node, because Pending always means no capacity is left|||Cụm đã đầy và không node nào nhận được pod; thêm một worker, vì Pending luôn nghĩa là cụm không còn chỗ trống",
              "The container image is missing; read kubectl logs on the pod|||Thiếu ảnh container; đọc kubectl logs của pod",
              "kube-scheduler is not running, so nobody tried to place them; check crictl ps -a and its manifest on the control plane|||kube-scheduler không chạy nên chưa ai thử xếp pod; kiểm crictl ps -a và manifest của nó trên control plane",
              "kube-proxy stopped on the nodes; restart its DaemonSet|||kube-proxy đã dừng trên các node; khởi động lại DaemonSet của nó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Pending has two families. If the scheduler is alive but finds no node, Events contain FailedScheduling with the reason. Empty Events with nodeName unset means nobody even tried: the scheduler is down, and the Deployment and ReplicaSet were still created because the apiserver and controller-manager work. A is the tempting one and costs money: adding nodes cannot help when the scheduler is dead. B describes a later stage (kubelet pulling an image on a node the pod was already placed on). D belongs to Service traffic, not to placing pods. See lesson 10.3.|||VI: C đúng. Pending có hai họ. Nếu scheduler sống mà không tìm được node thì Events có FailedScheduling kèm lý do. Events trống và nodeName chưa gắn nghĩa là chẳng ai thử xếp: scheduler chết, còn Deployment và ReplicaSet vẫn được tạo vì apiserver và controller-manager chạy. A hấp dẫn nhất và tốn tiền: thêm node không giúp gì khi scheduler chết. B là chặng sau (kubelet kéo ảnh trên node mà pod đã được xếp tới). D thuộc về lưu lượng Service, không phải việc xếp pod. Xem bài 10.3."
          },
          {
            "question": "Inside a pod, nslookup web.default.svc.cluster.local hangs. But nslookup web.default.svc.cluster.local 10.244.1.5 (the IP of a CoreDNS pod) answers at once. What does this pair of results suggest, and what should you NOT do?|||Trong một pod, nslookup web.default.svc.cluster.local bị treo. Nhưng nslookup web.default.svc.cluster.local 10.244.1.5 (IP của một pod CoreDNS) trả lời ngay. Cặp kết quả này gợi ý điều gì, và bạn KHÔNG nên làm gì?",
            "options": [
              "CoreDNS is healthy; the path through the kube-dns ClusterIP is broken. Do NOT edit the Corefile first|||CoreDNS khoẻ; đường qua ClusterIP của kube-dns bị hỏng. KHÔNG sửa Corefile trước",
              "CoreDNS is broken and answers only some queries. Do NOT wait: edit the Corefile and restart the coredns Deployment|||CoreDNS hỏng và chỉ trả lời một phần truy vấn. KHÔNG chờ: sửa Corefile rồi khởi động lại Deployment coredns",
              "The pod CNI is down on every node, because a pod could not reach any address|||CNI của pod hỏng trên mọi node, vì pod không với tới địa chỉ nào",
              "The name does not exist: this is NXDOMAIN, so create the Service web|||Tên không tồn tại: đây là NXDOMAIN, nên hãy tạo Service web"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Asking the CoreDNS pod directly proves pod networking works and CoreDNS answers; the default query goes to the kube-dns ClusterIP found in /etc/resolv.conf, so only that hop is suspect (the lesson treats this as a hypothesis to confirm, for example with a fresh Service). B is the tempting one: many DNS failures have nothing to do with the Corefile, and editing it adds a second change to the scene (lesson 10.1: change ONE thing). C contradicts the direct answer, which travelled over the pod network. D confuses a hang with NXDOMAIN, which is an immediate answer saying the name is absent. See lesson 10.4.|||VI: A đúng. Hỏi thẳng pod CoreDNS chứng minh mạng pod chạy và CoreDNS trả lời; truy vấn mặc định đi tới ClusterIP của kube-dns ghi trong /etc/resolv.conf, nên chỉ chặng đó đáng nghi (bài coi đây là giả thuyết cần xác nhận, ví dụ bằng một Service mới). B hấp dẫn nhất: nhiều ca DNS hỏng chẳng liên quan tới Corefile, và sửa nó thêm một thay đổi thứ hai vào hiện trường (bài 10.1: đổi MỘT thứ). C mâu thuẫn với câu trả lời trực tiếp vừa đi qua mạng pod. D lẫn treo với NXDOMAIN, vốn là câu trả lời tức thì nói tên không có. Xem bài 10.4."
          },
          {
            "question": "Yesterday someone stopped kube-proxy on node w1 (a wrong nodeSelector). Existing Services still work on w1, a Service created today hangs from pods on w1, and some requests to an older Service fail after a rollout replaced its pods. Why, and what is the right test?|||Hôm qua có người dừng kube-proxy trên node w1 (nodeSelector sai). Các Service cũ vẫn chạy trên w1, một Service tạo hôm nay thì treo khi gọi từ pod trên w1, và một số request tới Service cũ lỗi sau khi một đợt rollout thay pod của nó. Vì sao, và phép thử đúng là gì?",
            "options": [
              "The CNI lost its routes to the other nodes; test with a pod-to-pod ping between nodes and leave Services out of the test|||CNI mất route tới các node khác; hãy thử bằng ping từ pod tới pod giữa các node và bỏ Service ra ngoài phép thử",
              "CoreDNS cached the old answers; restart the coredns Deployment|||CoreDNS lưu đệm câu trả lời cũ; khởi động lại Deployment coredns",
              "The ClusterIP range is exhausted; enlarge the service CIDR|||Dải ClusterIP đã cạn; mở rộng service CIDR",
              "The old iptables rules stay in the kernel; only NEW Services and CHANGED endpoints break. Test with a brand-new Service|||Luật iptables cũ còn trong nhân; chỉ Service MỚI và endpoint ĐÃ ĐỔI mới hỏng. Hãy thử bằng một Service mới tinh"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. This is the \"old works, new breaks\" signature: the kernel keeps the last rules, so the stop is invisible until something changes. The new Service has no rule, and a replaced pod leaves a rule pointing at a dead IP. A is the tempting one, because both symptoms look like networking; but the pod-to-pod step is fine here (the ladder of lesson 10.4: levels 1-2 pass, level 3, the ClusterIP, fails). B and C do not match: DNS would show NXDOMAIN or timeouts on names, and an exhausted range would stop creation of Services, not hang a created one. The lesson simulation is a model, not a measurement. See lesson 10.4.|||VI: D đúng. Đây là dấu hiệu \"cũ chạy, mới hỏng\": nhân giữ luật cuối cùng, nên việc dừng không lộ ra cho tới khi có gì đó đổi. Service mới không có luật, và một pod bị thay để lại luật trỏ vào IP đã chết. A hấp dẫn nhất, vì cả hai triệu chứng đều trông như lỗi mạng; nhưng bước pod tới pod vẫn ổn ở đây (thang của bài 10.4: nấc 1-2 qua, nấc 3, ClusterIP, hỏng). B và C không khớp: DNS sẽ cho NXDOMAIN hoặc hết thời gian ở tên, còn dải cạn thì chặn việc tạo Service chứ không làm Service đã tạo bị treo. Mô phỏng của bài là mô hình, không phải số đo. Xem bài 10.4."
          },
          {
            "question": "At 08:30 you take over an on-call shift. An incident hit labflow-api at about 03:10. In your context kubectl get events prints \"No resources found in default namespace.\" What is the best reading and next step?|||Lúc 08:30 bạn nhận ca trực. Một sự cố đã xảy ra với labflow-api khoảng 03:10. Trong ngữ cảnh của bạn kubectl get events in ra \"No resources found in default namespace.\" Cách đọc tốt nhất và bước kế tiếp là gì?",
            "options": [
              "No events means there was no incident; close the ticket|||Không có sự kiện nghĩa là không có sự cố; đóng ticket",
              "Use -A first; events also expire after about an hour by default, so read /var/log/pods and journald on the node|||Dùng -A trước; sự kiện còn tự hết hạn sau khoảng một giờ, nên đọc /var/log/pods và journald trên node",
              "Restart kube-apiserver so that it reloads the events from etcd|||Khởi động lại kube-apiserver để nó nạp lại sự kiện từ etcd",
              "Run kubectl logs -p, because that command always returns the whole history of the pod for the last week|||Chạy kubectl logs -p, vì lệnh này luôn trả về toàn bộ lịch sử log của pod trong suốt cả tuần qua"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Events are ordinary API objects with a time to live (default 1h0m0s per the kube-apiserver reference page); once expired they are deleted from etcd and cannot be read again, whereas log files stay on the node until rotation. The namespace trap is separate: without -A the command shows only the context namespace. A is the tempting one: absence of evidence is not evidence of absence. C cannot restore deleted objects. D is false: kubectl logs reads the newest file of the current run (or the previous run with -p), not a week of history. See lesson 10.5.|||VI: B đúng. Sự kiện là đối tượng API bình thường có hạn sống (mặc định 1h0m0s theo trang tham chiếu kube-apiserver); hết hạn thì bị xoá khỏi etcd và không đọc lại được, trong khi tệp log vẫn nằm trên node cho tới khi xoay vòng. Cái bẫy namespace là chuyện riêng: không có -A thì lệnh chỉ cho namespace của ngữ cảnh. A hấp dẫn nhất: không thấy bằng chứng không phải là bằng chứng của sự vắng mặt. C không khôi phục được đối tượng đã xoá. D sai: kubectl logs đọc tệp mới nhất của lần chạy hiện tại (hoặc lần trước với -p), không phải lịch sử một tuần. Xem bài 10.5."
          }
        ]
      },
    },
  ],
};
