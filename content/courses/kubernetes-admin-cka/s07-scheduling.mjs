/**
 * kubernetes-admin-cka — Chapter 7 — Scheduling / Chương 7 — Lập lịch
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T13:09. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Scheduling|||Chương 7 — Lập lịch",
  description: "Pod chạy ở node nào, và vì sao không chạy ở node bạn muốn.",
  lessons: [
    {
      title: "7.1 — How the scheduler decides: filtering, scoring and why a pod stays Pending|||7.1 — Scheduler quyết định thế nào: lọc, chấm điểm và vì sao pod cứ Pending",
      slug: "cka-7-1-scheduler-hoat-dong",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở dây chuyền lọc–chấm điểm của kube-scheduler, đọc sự kiện FailedScheduling, hiểu vì sao request (không phải limit) quyết định chỗ, đổi cách chấm điểm và biết nodeName đặt tay bỏ qua gì — kèm mô phỏng chạy thật và lệnh cho cụm của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Scheduling</span>
<h2>A pod stays Pending only when the scheduler's books say it does not fit — and those books count requests, not what is running</h2>
<p class="lead">The scheduler does not measure real CPU and does not read limits. It does bookkeeping on <strong>requests</strong>, filters nodes, then scores them. After this lesson you can read a <code>FailedScheduling</code> line, tell which of three kinds of Pending you have, change how nodes are scored (spread out or pack tight), and see why a hand-written <code>nodeName</code> is a double-edged knife.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-1-scheduler-hoat-dong/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-1-scheduler-hoat-dong/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler and controller-manager</a>: the scheduler only writes <code>spec.nodeName</code> after two stages, Filter and Score; a Pending pod with no event at all means the scheduler has not even tried. "Request, limit and OOMKilled" at the cluster-user level will be covered in depth in lesson 6.2 of the <a href="/courses/kubernetes">kubernetes</a> course (still being written).</p></div>
<p>Lesson 1.4 gave you the picture: the scheduler is the <em>person who assigns rooms</em>. This lesson asks four follow-ups that administrators get every week: (1) what is inside "filter" and "score", and can you change it? (2) why is a pod Pending while the node is 95% idle? (3) how do you read <code>0/4 nodes are available: …</code>? (4) when may you, and may you not, write <code>nodeName</code> by hand? The CKA exam has a Workloads &amp; Scheduling domain (15%) and a Troubleshooting domain (30%) where a Pending pod is a classic case (curriculum as read on the official page on 08/12/2026).</p>
<h3>2. Inside the two stages: the extension points and the default plugins</h3>
<p>The scheduler is not one giant function. Per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">Scheduling Framework</a> page it is an assembly line: each station is an <strong>extension point</strong>, and each feature (taints, affinity, volumes…) is a <strong>plugin</strong> plugged into a station. Placing one pod has two halves: the <em>scheduling cycle</em> (choose a node) and the <em>binding cycle</em> (write the nodeName decision to the apiserver). Per that page, scheduling cycles handle one pod at a time, while binding cycles may run concurrently with placing the next pod.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate</span><span class="lz-t">PreEnqueue</span><span class="lz-d">Runs BEFORE a pod enters the queue: the SchedulingGates plugin keeps a pod that still has <code>schedulingGates</code> outside — see section 6.</span></div>
  <div class="lz-step"><span class="lz-k">Queue</span><span class="lz-t">QueueSort</span><span class="lz-d">Orders the waiting pods (by default higher-priority pods go first — lesson 7.4).</span></div>
  <div class="lz-step"><span class="lz-k">Filter</span><span class="lz-t">PreFilter → Filter</span><span class="lz-d">Each plugin removes nodes that do not satisfy it. What remains are the "feasible" nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Rescue</span><span class="lz-t">PostFilter</span><span class="lz-d">PostFilter (the rescue step) runs only when NO node is feasible — this is where preemption (evicting lower-priority pods to make room) happens, lesson 7.4.</span></div>
  <div class="lz-step"><span class="lz-k">Score</span><span class="lz-t">PreScore → Score → NormalizeScore</span><span class="lz-d">Each plugin scores the feasible nodes on a 0–100 scale, scores are added by weight; the top node wins.</span></div>
  <div class="lz-step"><span class="lz-k">Reserve</span><span class="lz-t">Reserve → Permit</span><span class="lz-d">The scheduler holds the spot in its own memory before filing the slip, so the next pod does not double-book.</span></div>
  <div class="lz-step"><span class="lz-k">Write</span><span class="lz-t">PreBind → Bind → PostBind</span><span class="lz-d">Bind writes nodeName through the apiserver (with VolumeBinding, PreBind handles attaching the volume).</span></div>
</div>
<p><strong>Who gets to work? — the lease.</strong> A cluster with several control-plane nodes often runs several kube-scheduler copies, but only ONE may place pods, so two copies never place the same pod. That copy holds a <strong>lease</strong> (an object recording which copy is working and when it last renewed — <em>leader election</em>); the others wait. If the holder dies and no other copy takes the lease, nobody places pods. Look: <code>kubectl -n kube-system get lease kube-scheduler</code> (the HOLDER column is the working copy).</p>
<p>The extension points and their order follow the Scheduling Framework page (read on 10/12/2026). Terms: a <strong>feasible node</strong> is a node left after filtering; a <strong>plugin</strong> is a piece of logic plugged into an extension point; <strong>preemption</strong> means evicting lower-priority pods to make room — lesson 7.4. Some default plugins you will meet in error messages (the <a href="https://kubernetes.io/docs/reference/scheduling/config/" target="_blank" rel="noopener">Scheduler Configuration</a> page lists them all):</p>
<table><thead><tr><th>Default plugin</th><th>Takes part in</th><th>What it does</th></tr></thead><tbody>
<tr><td>SchedulingGates</td><td>PreEnqueue</td><td>Keeps a pod that has <code>spec.schedulingGates</code> outside the queue until the gates are removed — section 6.</td></tr>
<tr><td>NodeUnschedulable</td><td>Filter</td><td>Drops cordoned nodes (<code>spec.unschedulable</code>) — lesson 3.3.</td></tr>
<tr><td>NodeName</td><td>Filter</td><td>If the pod has <code>spec.nodeName</code>, only the node with that name is valid.</td></tr>
<tr><td>TaintToleration</td><td>Filter, Score</td><td>Drops nodes with a taint the pod does not tolerate; prefers nodes with fewer "soft" taints — lesson 7.2.</td></tr>
<tr><td>NodeAffinity</td><td>Filter, Score</td><td>Reads nodeSelector and node affinity — lesson 7.3.</td></tr>
<tr><td>NodeResourcesFit</td><td>Filter, Score</td><td><strong>Adds requests against allocatable</strong> (filter; may report both Insufficient cpu and Insufficient memory for the same node) and scores by how full the node gets (default LeastAllocated).</td></tr>
<tr><td>NodeResourcesBalancedAllocation</td><td>Score</td><td>Prefers a node where CPU and memory are used in balance.</td></tr>
<tr><td>PodTopologySpread, InterPodAffinity</td><td>Filter, Score</td><td>Spread pods across zones; pull or push other pods — lesson 7.3.</td></tr>
<tr><td>VolumeBinding and the Volume* group</td><td>Filter (and Reserve, PreBind)</td><td>Can the PVC be bound to a PV on that node — lessons 9.1, 9.2.</td></tr>
<tr><td>ImageLocality</td><td>Score</td><td>Prefers nodes that already hold the container image.</td></tr>
<tr><td>DefaultPreemption</td><td>PostFilter</td><td>Preempts when no node is feasible — lesson 7.4.</td></tr>
<tr><td>DefaultBinder</td><td>Bind</td><td>Writes nodeName.</td></tr>
</tbody></table>
<p>The table lists the filter plugins in the default order (abridged): NodeUnschedulable → NodeName → TaintToleration → NodeAffinity → … → NodeResourcesFit. A node is dropped by the first plugin it fails — so a node that is both tainted and missing a label reports the <em>taint</em>, not the label. Two things to notice. <strong>One:</strong> the weight of each scoring plugin is a default of the version you run; the docs page gives no numbers, so do not memorise any — look at the effective configuration or that version's source. <strong>Two:</strong> in large clusters the scheduler does not filter every node: the <code>percentageOfNodesToScore</code> parameter lets it stop early once enough feasible nodes are found. The <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduler-perf-tuning/" target="_blank" rel="noopener">Scheduler Performance Tuning</a> page says that when unset, Kubernetes uses a linear formula giving 50% for a 100-node cluster and 10% for a 5000-node cluster, with a lower bound of 5% and a hard minimum of 100 nodes. Your LabFlow cluster has a handful of nodes, so every node is always examined — this detail only matters for clusters of hundreds of nodes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the scheduler balances by real usage".</strong> It does not. The default scores come from the <em>sum of reserved requests</em>, not from a CPU chart. A node that is 75% "reserved" but 5% really used still counts as fairly full. Re-placing pods by real load needs another tool (such as a descheduler or an autoscaler — lesson 8.4), not the scheduler.</p></div>
<h3>3. Requests decide placement — the number in the books, not on the gauge</h3>
<p>Every node reports two numbers to the apiserver: <strong>capacity</strong> (the raw size of the machine) and <strong>allocatable</strong> (the part available to pods). Per the <a href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener">Reserve Compute Resources</a> page, the kubelet takes capacity minus the share kept for the system (<code>systemReserved</code>), the share kept for Kubernetes itself (<code>kubeReserved</code>) and the eviction threshold to get allocatable. The scheduler only ever compares against allocatable.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">capacity</span><span class="lz-v">How much CPU/RAM the machine has (for example the 6 GB VPS of cuongthai.com).</span></div>
  <div class="lz-layer"><span class="lz-k">− systemReserved, kubeReserved</span><span class="lz-v">The share kept for the OS, the kubelet and the container runtime.</span></div>
  <div class="lz-layer"><span class="lz-k">− eviction threshold</span><span class="lz-v">A cushion so the kubelet can evict pods before the machine runs out of memory.</span></div>
  <div class="lz-layer"><span class="lz-k">= allocatable</span><span class="lz-v">The warehouse the scheduler may divide among pods.</span></div>
  <div class="lz-layer"><span class="lz-k">− Σ requests of placed pods</span><span class="lz-v">What is left ON PAPER. A new pod needs a request ≤ this.</span></div>
</div>
<p>A <strong>request</strong> is the amount a pod asks for up front ("I need at least this much"); a <strong>limit</strong> is the ceiling the kubelet and the Linux kernel enforce at run time (cgroups — touched on in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1 — Inside the kernel</a>). The scheduler uses requests to decide placement (the <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">Resource Management for Pods and Containers</a> page: kube-scheduler uses this information to choose a node); a limit only matters after the pod is running. A pod that declares <em>no</em> request is booked at 0 in the filter step — so it passes the filter on every node. Scoring is different: the real scheduler counts a default minimum for such a pod (about 100m CPU and 200Mi memory according to the source code; the docs page gives no numbers), so pods with no request are still spread out rather than piled onto one place. <em>The simulation below skips this scoring detail.</em> The simulation below reads <code>nodes.yaml</code> and <code>pods-dang-chay.yaml</code> (two running pods: <code>cache</code> on w1, <code>batch</code> on w2) and tries three new pods:</p>
<pre><code class="language-yaml"># Pod ĐÃ có chỗ (spec.nodeName). Annotation demo/actual-cpu là mức CPU đang dùng THẬT (chỉ để minh hoạ; scheduler không đọc nó).
apiVersion: v1
kind: Pod
metadata:
  name: cache
  annotations:
    demo/actual-cpu: 100m
spec:
  nodeName: w1
  containers:
    - name: redis
      image: redis:7.4
      resources:
        requests: { cpu: 1500m, memory: 1Gi }
---
apiVersion: v1
kind: Pod
metadata:
  name: batch
  annotations:
    demo/actual-cpu: 200m
spec:
  nodeName: w2
  containers:
    - name: worker
      image: busybox:1.36
      resources:
        requests: { cpu: "3", memory: 2Gi }</code></pre>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/02-request-khong-phai-limit.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: scheduler chỉ cộng REQUEST của pod đã đặt vào allocatable; không đọc mức dùng thật, không đọc limit.
Bỏ qua: mọi thứ khác, kể cả mức tối thiểu mặc định (non-zero) mà scheduler thật tính khi CHẤM ĐIỂM pod không khai request. Mức dùng thật ở đây lấy từ annotation demo/actual-cpu — scheduler thật KHÔNG đọc nó.

w1: đặt chỗ 1500m / 2000m (75%) — dùng thật 100m (5%)
w2: đặt chỗ 3000m / 4000m (75%) — dùng thật 200m (5%)

Mỗi pod thử RIÊNG trên node w2 (còn trống 1000m cpu theo request), cụm dựng lại từ đầu cho từng pod:
request-1500m          Pending: 0/1 nodes are available: 1 Insufficient cpu.
request-100m-limit-8   Scheduled → w2
khong-khai             Scheduled → w2

co-init: init 800m; app 200m + sidecar-log 300m = 500m → request hiệu dụng = max(800m, 500m) = 800m
(tên và cách cộng theo https://kubernetes.io/docs/concepts/workloads/pods/init-containers/ — init container chạy xong rồi mới tới container chính)</div>
<p>Reading it. Both nodes are 75% reserved yet only 5% really used — still, the pod asking 1500m stays <code>Pending</code> on w2 because the books show just 1000m free. The pod with a 100m request but an 8-CPU limit gets in, because limits are not added to the books (and a 64 GiB memory limit stops nothing either — that is why LimitRange and quota exist, lessons 8.1 and 8.2). The pod declaring nothing gets in without "using" any room in the filter books (when scoring, the real scheduler counts the default minimum mentioned above — the simulation does not). The last line is the effective-request rule with init containers: per the <a href="https://kubernetes.io/docs/concepts/workloads/pods/init-containers/" target="_blank" rel="noopener">Init Containers</a> page, init containers run one by one and finish, so the pod only needs enough for the largest init container; the simulation therefore takes the larger of 800m (init) and 500m (sum of the main containers). <em>This is a simulation</em>: it skips pod overhead, sidecar-style init containers (which have their own summing rule — see that page) and every other plugin.</p>
<div class="callout warn"><p><strong>Consequence for cuongthai.com:</strong> on the 6 GB VPS, parallel builds were once killed by the operating system (exit 137) — nobody adds up "what everyone asked for" before letting things run. On a cluster that is the job of the request books: a pod that does not fit waits in Pending instead of being killed mid-run. But the books only record claims: claim low and use a lot and the node still runs out of RAM and the kubelet must evict pods. The pairing "declare honestly + measure honestly" is the craft of lessons 8.1–8.4.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the node is idle so why is the pod Pending, is the scheduler broken?".</strong> It is not: the node is idle on the gauge but full <em>on paper</em>. Conversely a node can be truly out of RAM while the books show room, and a new pod is still placed there. When debugging always put the two numbers side by side: <code>kubectl describe node</code>, section "Allocated resources" (the books), and <code>kubectl top node</code> (the gauge; needs metrics-server — lesson 8.4).</p></div>
<h3>4. Reading the FailedScheduling event: three kinds of Pending and a question tree</h3>
<p>A pod in phase <code>Pending</code> can have three very different causes. The first question is always: <strong>what does the NODE column of <code>kubectl get pod -o wide</code> say?</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">NODE = &lt;none&gt;?</span><span class="lz-d">No nodeName yet: nobody finished placing it. Go to ask 2.</span></div>
  <div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">describe pod → Events show FailedScheduling?</span><span class="lz-d">Yes: the scheduler is ALIVE but no node is feasible. Read the per-node reasons (table below).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">No event at all?</span><span class="lz-d">The scheduler has not tried: it is not running, or no copy holds the lease (section 2), or <code>schedulerName</code> points to a scheduler that does not exist, or the pod is still <code>SchedulingGated</code>. Read its log: <code>kubectl -n kube-system logs -l component=kube-scheduler</code>; if the apiserver is down, <code>sudo crictl logs</code> (lesson 1.5).</span></div>
  <div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">NODE already has a name?</span><span class="lz-d">The scheduler is done. Staying Pending now is the kubelet's business: pulling images, mounting volumes (STATUS often ContainerCreating) — chapter 10.</span></div>
</div>
<p>Remember the third kind well: a pod may carry <code>spec.schedulingGates</code> (scheduling gates, stable since Kubernetes 1.30 per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-scheduling-readiness/" target="_blank" rel="noopener">Pod Scheduling Readiness</a> page); while a gate is present the STATUS column shows <code>SchedulingGated</code> and the scheduler deliberately does not consider the pod (SchedulingGates plugin, PreEnqueue point — section 2) — another controller removes the gate, it is not something you fix on a node.</p>
<p>For the second kind, the event looks like <code>0/N nodes are available:</code> followed by groups of "count of nodes + reason". The simulation below runs seven pods through the four nodes in <code>nodes.yaml</code> (a tainted control-plane, two workers, one cordoned worker) and prints event lines in that style:</p>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/01-loc-cham.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: lọc theo thứ tự plugin thật: unschedulable → taint → nodeSelector → request so với allocatable còn lại; chấm LeastAllocated; hoà điểm lấy tên nhỏ nhất (thật: ngẫu nhiên).
Bỏ qua: affinity, topology spread, preemption, volume, hàng đợi thử lại, các plugin chấm điểm khác.

Trước khi xếp (đã đặt chỗ theo request của pod đang chạy):
  cp1: cpu 0m/2000m  memory 0Mi/4096Mi
  w1: cpu 1500m/2000m  memory 1024Mi/4096Mi
  w2: cpu 3000m/4000m  memory 2048Mi/8192Mi
  w3: cpu 0m/2000m  memory 0Mi/4096Mi  [unschedulable]

web-1        Scheduled → w2   (qua lọc: w1,w2; điểm w2=42 w1=34)
web-2        Scheduled → w1   (qua lọc: w1,w2; điểm w1=34 w2=34)
report-ssd   Pending   FailedScheduling: 0/4 nodes are available: 1 node(s) had untolerated taint(s), 1 Insufficient cpu, 1 node(s) didn't match Pod's node affinity/selector, 1 node(s) were unschedulable.
gpu-job      Pending   FailedScheduling: 0/4 nodes are available: 1 node(s) had untolerated taint(s), 2 Insufficient cpu, 2 Insufficient memory, 1 node(s) were unschedulable.
no-request   Scheduled → w2   (qua lọc: w1,w2; điểm w2=42 w1=34)
hand-placed  nodeName=w3 có sẵn → scheduler KHÔNG lọc/chấm; kubelet của w3 nhận thẳng
ghost        schedulerName=my-scheduler → default-scheduler bỏ qua; không có sự kiện nào; Pending mãi nếu không có scheduler đó

Sau khi xếp:
  cp1: cpu 0m/2000m  memory 0Mi/4096Mi  pod: -
  w1: cpu 2000m/2000m  memory 1280Mi/4096Mi  pod: cache,web-2
  w2: cpu 3500m/4000m  memory 2304Mi/8192Mi  pod: batch,web-1,no-request
  w3: cpu 100m/2000m  memory 64Mi/4096Mi  pod: -</div>
<p>Read <code>report-ssd</code>: the simulation filters in the real default plugin order (NodeUnschedulable → TaintToleration → NodeAffinity → NodeResourcesFit) and stops at the first plugin that drops a node. cp1 is dropped on its <em>taint</em> — taints come BEFORE labels, so on a real cluster cp1 reports "untolerated taint", not "didn't match node affinity/selector", even though it also lacks the ssd label; w2 carries <code>disk=hdd</code> so it is dropped on labels; w3 has the ssd label but is cordoned; w1 has the label but <code>web-2</code> has just filled its last 500m (it was submitted first, so placed first), so it is short of cpu. Four nodes, one group each. Now <code>gpu-job</code>, asking 8 CPU and 16Gi: w1 and w2 are short of <em>both</em> cpu <em>and</em> memory, so the same node sits in two groups (<code>2 Insufficient cpu, 2 Insufficient memory</code>) and the counts add up to 6, more than the 4 nodes — because <code>NodeResourcesFit</code> reports every resource a node is short of. Rule: usually each node is counted under the first filter reason that fails it; only resources may give several Insufficient lines. (The real wording may also add details such as the taint name, and order the groups differently.) In the placement lines: <code>web-1</code> goes to w2 (score 42 vs 34), <code>web-2</code> is a tie so the simulation takes the smallest name — the real scheduler picks randomly on a tie (<a href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a> page). Notice <code>hand-placed</code> slipped into w3 although w3 is cordoned, and <code>ghost</code> stays silent: those are the two topics of section 6.</p>
<p><strong>Real wording may differ word for word.</strong> The simulation uses commonly seen phrases; your cluster prints the phrases of the Kubernetes version it runs. Below is a lookup table: each phrase fragment → cause → next command. Run <code>04-doc-su-kien.mjs</code> to see the table applied to seven sample lines (<code>su-kien.txt</code> — <em>hand-written samples, not cluster output</em>):</p>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/04-doc-su-kien.mjs</code></pre>
<div class="out">Bảng tra: mảnh câu trong sự kiện FailedScheduling → nguyên nhân → lệnh kiểm tiếp. (Câu mẫu trong su-kien.txt viết tay theo kiểu thường gặp — KHÔNG phải output của cụm; câu thật có thể khác từng chữ theo bản.)

0/4 nodes are available: 1 node(s) had untolerated taint(s), 1 node(s) were unschedulable, 2 Insufficient cpu.
  1 node: node có taint mà pod không có toleration  → kubectl describe node &lt;node&gt; | grep Taints
  1 node: node đang cordon (spec.unschedulable)  → kubectl get nodes (SchedulingDisabled); kubectl uncordon &lt;node&gt;
  2 node: request cpu lớn hơn phần còn lại của allocatable trên các node này  → kubectl describe node &lt;node&gt; → mục "Allocated resources"

0/3 nodes are available: 3 Insufficient memory.
  3 node: request memory lớn hơn phần còn lại của allocatable trên các node này  → kubectl describe node &lt;node&gt; → mục "Allocated resources"

0/3 nodes are available: 3 node(s) didn't match Pod's node affinity/selector.
  3 node: nodeSelector/nodeAffinity không khớp nhãn node nào  → kubectl get nodes --show-labels</div>
<p>Quick-read tip: the numbers in front of the groups usually add up to the total node count — except when a node is short of both cpu and memory (counted in two groups), where the sum can exceed N. If <em>every</em> node shares one reason (like <code>3 Insufficient memory</code>) the problem is in the pod; if the reasons are mixed it is usually the combination of pod and cluster (a missing label, a forgotten taint, a cordon never lifted).</p>
<p>What to type on your cluster (in the order of the question tree):</p>
<pre><code class="language-bash">kubectl get pod -o wide                       # NODE column: &lt;none&gt; or a name?
kubectl describe pod &lt;pod-name&gt;               # scroll to Events
kubectl get events -A --field-selector reason=FailedScheduling
kubectl describe node &lt;node&gt; | grep -A8 "Allocated resources"
kubectl get nodes --show-labels
kubectl describe node &lt;node&gt; | grep Taints
kubectl -n kube-system get pod -l component=kube-scheduler
kubectl -n kube-system get lease kube-scheduler        # HOLDER column: the scheduler copy that is working
kubectl -n kube-system logs -l component=kube-scheduler # no event at all? read the scheduler log
sudo crictl ps -a | grep kube-scheduler                 # apiserver down, kubectl unusable: get the ID, then crictl logs &lt;ID&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>describe pod</code> has an Events line with <code>Warning</code>, reason <code>FailedScheduling</code>, source <code>default-scheduler</code> and a message starting <code>0/N nodes are available</code>; <code>describe node</code> shows the Requests/Limits table summed per node; the scheduler pod (label <code>component=kube-scheduler</code>, set by kubeadm) is Running; <code>get lease</code> shows one HOLDER. <strong>Done when</strong> you can say why each node was rejected.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — re-running <code>kubectl apply</code> or deleting the pod "to make it retry".</strong> The scheduler retries by itself when the cluster changes (a node joins, another pod is deleted, labels change); you need not knock. A pod Pending for lack of resources stays Pending until the books have room — delete-and-recreate only loses the old events. Fix the cause (lower the request, add a node, lift the cordon), then watch.</p></div>
<h3>5. Scoring can be changed: spread out or pack tight</h3>
<p>By default <code>NodeResourcesFit</code> scores in <strong>LeastAllocated</strong> style: the emptier the node, the higher the score, so pods spread across nodes — good for fault tolerance. The opposite, <strong>MostAllocated</strong>, packs pods onto already-full nodes so other nodes stay empty and can be switched off (a cluster with an autoscaler wants this — lesson 8.4). Per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/resource-bin-packing/" target="_blank" rel="noopener">Resource Bin Packing</a> page you choose it in a <code>KubeSchedulerConfiguration</code>, field <code>scoringStrategy.type</code> of the <code>NodeResourcesFit</code> plugin. The simulation runs the same four 500m pods onto two empty workers, first with the default, then reading the file below (the simulation reads only <code>scoringStrategy</code>; the keys <code>clientConnection</code> and <code>leaderElection</code> are for the real scheduler, explained just below):</p>
<pre><code class="language-yaml">apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
clientConnection:
  kubeconfig: /etc/kubernetes/scheduler.conf
leaderElection:
  leaderElect: true
profiles:
  - schedulerName: default-scheduler
    pluginConfig:
      - name: NodeResourcesFit
        args:
          scoringStrategy:
            type: MostAllocated
            resources:
              - name: cpu
                weight: 1
              - name: memory
                weight: 1</code></pre>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/03-spread-vs-binpack.mjs
node chay/cka-7-1-scheduler-hoat-dong/03-spread-vs-binpack.mjs scheduler-config-binpack.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: NodeResourcesFit.scoringStrategy.type (LeastAllocated mặc định | MostAllocated qua KubeSchedulerConfiguration).
Bỏ qua: các plugin chấm điểm khác. Cấu hình đọc từ: (không có — mặc định)

scoringStrategy.type = LeastAllocated
gon-1 → w2   (điểm w2=91 w1=81)
gon-2 → w1   (điểm w1=81 w2=81)
gon-3 → w2   (điểm w2=81 w1=63)
gon-4 → w2   (điểm w2=72 w1=63)

w1: 500m/2000m cpu
w2: 1500m/4000m cpu</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: NodeResourcesFit.scoringStrategy.type (LeastAllocated mặc định | MostAllocated qua KubeSchedulerConfiguration).
Bỏ qua: các plugin chấm điểm khác. Cấu hình đọc từ: scheduler-config-binpack.yaml

scoringStrategy.type = MostAllocated
gon-1 → w1   (điểm w1=19 w2=9)
gon-2 → w1   (điểm w1=38 w2=9)
gon-3 → w1   (điểm w1=56 w2=9)
gon-4 → w1   (điểm w1=75 w2=9)

w1: 2000m/2000m cpu
w2: 0m/4000m cpu</div>
<p>Same four pods: the default splits them over w1 and w2 (w2 is bigger so it takes more), MostAllocated packs all four onto w1 until it hits 2000m. The formula in the simulation is a <em>simplified</em> version (the mean of CPU and memory percentages after placement); the real scheduler also has resource weights (<code>resources[].weight</code>) and many other plugins — but the direction is right. The core of the simulation's filter and score functions, for you to read:</p>
<pre><code class="language-javascript">export function filter(p, n, r) {
  if (n.unsched) return ['node(s) were unschedulable'];
  if (n.taints.some((t) =&gt; t.effect === 'NoSchedule' &amp;&amp; !tolerates(p, t))) return ['node(s) had untolerated taint(s)'];
  if (Object.entries(p.spec.nodeSelector ?? {}).some(([k, v]) =&gt; n.labels[k] !== v)) return ["node(s) didn't match Pod's node affinity/selector"];
  const why = [];
  if (n.usedCpu + r.cpu &gt; n.cpu) why.push('Insufficient cpu');
  if (n.usedMem + r.mem &gt; n.mem) why.push('Insufficient memory');
  return why.length ? why : null;
}
export function score(n, r, type = 'LeastAllocated') {
  const c = (n.usedCpu + r.cpu) / n.cpu * 100, m = (n.usedMem + r.mem) / n.mem * 100; // % ĐÃ ĐẶT CHỖ sau khi đặt
  return Math.round(type === 'MostAllocated' ? (c + m) / 2 : 100 - (c + m) / 2);
}</code></pre>
<p>To apply a real configuration on a kubeadm cluster: the scheduler is a static pod, so you add <code>--config</code> to its command and mount the config file into the pod. <strong>Two musts.</strong> (1) Once <code>--config</code> is present, the configuration flags such as <code>--kubeconfig</code> and <code>--leader-elect</code> no longer take effect — their values must live INSIDE the file: <code>clientConnection.kubeconfig</code> and <code>leaderElection.leaderElect</code> (see the file above). Without <code>clientConnection.kubeconfig</code> the scheduler has no credentials to reach the apiserver and reads no pods — exactly the trap just below (Pending with no event). The file <code>/etc/kubernetes/scheduler.conf</code> is already mounted into the pod by kubeadm in the manifest (volume <code>kubeconfig</code>), so you only point to it. (2) The excerpt below is <em>abridged</em>: <code># ...</code> stands for the other flags and entries kubeadm already set (probes, resources…) — do NOT delete them; only add <code>--config</code> and a volume for the config file. Flags that are not in the config file (such as <code>--authentication-kubeconfig</code>, <code>--authorization-kubeconfig</code>, <code>--bind-address</code>) stay as they are. The file below was re-read with js-yaml in demo <code>06</code>:</p>
<pre><code class="language-yaml"># ...
apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
spec:
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --authentication-kubeconfig=/etc/kubernetes/scheduler.conf
        - --authorization-kubeconfig=/etc/kubernetes/scheduler.conf
        - --bind-address=127.0.0.1
        - --config=/etc/kubernetes/scheduler-config.yaml
        # ...
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
        - name: scheduler-config
          mountPath: /etc/kubernetes/scheduler-config.yaml
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate
    - name: scheduler-config
      hostPath:
        path: /etc/kubernetes/scheduler-config.yaml
        type: File</code></pre>
<pre><code class="language-bash"># on the control-plane node — MAKE A COPY OUTSIDE the manifests directory before editing
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/kube-scheduler.yaml.bak
sudo cp chay/cka-7-1-scheduler-hoat-dong/scheduler-config-binpack.yaml /etc/kubernetes/scheduler-config.yaml
sudoedit /etc/kubernetes/manifests/kube-scheduler.yaml     # add --config and the volume as above
kubectl -n kube-system get pod -l component=kube-scheduler -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the kubelet notices the changed manifest and recreates the kube-scheduler pod; it moves from <code>Pending</code>/<code>ContainerCreating</code> to <code>Running</code> within minutes. If STATUS loops <code>CrashLoopBackOff</code>, read the container logs with <code>sudo crictl logs</code> (lesson 1.5) — a syntax error, a wrong volume path or a missing <code>clientConnection.kubeconfig</code> (the log says it cannot reach the apiserver / cannot read the kubeconfig) are the usual causes. <strong>Done when</strong> the pod is Running and its <code>kubectl logs</code> shows no config-read error.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — breaking the scheduler manifest and losing the ability to place pods.</strong> The scheduler is a static pod; if it cannot start, every <em>new</em> pod gets stuck Pending <strong>with no event</strong> (kind three in section 4), while running pods stay alive, so it is hard to notice at first. Always keep a copy outside the <code>manifests/</code> directory (the kubelet reads every file in it and would try to run a <code>.bak</code> left there), and change one thing at a time.</p></div>
<h3>6. A hand-written nodeName, a strange schedulerName and gates: three ways around the scheduler</h3>
<p>The <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">Assigning Pods to Nodes</a> page notes that you can assign a pod to one specific node with <code>spec.nodeName</code>. Because the scheduler only takes pods that do <em>not</em> yet have a <code>nodeName</code> (said in lesson 1.4), a pod with this field set skips filtering and scoring — that node's kubelet takes it directly. The simulation in section 4 showed the consequence: <code>hand-placed</code> went into w3 although w3 is cordoned, and w3's books now show 100m taken (the "after placement" lines of the output in section 4).</p>
<table><thead><tr><th>Method</th><th>When to use</th><th>The price</th></tr></thead><tbody>
<tr><td><code>spec.nodeName</code></td><td>Quick debugging of one node, or self-managed system pods (static pods do exactly this — lesson 7.5).</td><td>Skips all scheduler filtering/scoring: <code>NoSchedule</code> taints, cordon, the request books. Does <strong>not</strong> skip <code>NoExecute</code> taints: a hand-placed pod without a toleration is still evicted (lesson 7.2). The kubelet also runs its own admission checks (enough resources, nodeSelector…): if the node lacks room the kubelet rejects the pod; with a wrong node name the pod never runs and gets <em>no FailedScheduling event</em>; after a short while the control plane's pod garbage collector may <strong>delete it</strong> (it is bound to a node that does not exist).</td></tr>
<tr><td><code>nodeSelector</code> / affinity</td><td>Almost every "run on the right kind of node" need (lesson 7.3).</td><td>Still goes through the scheduler: a wrong label gives a clear FailedScheduling — easier to debug.</td></tr>
<tr><td>A different <code>schedulerName</code></td><td>Running a second scheduler for a special workload.</td><td>A pod pointing at a name with no scheduler running is Pending and <em>silent</em> (like <code>ghost</code> above).</td></tr>
<tr><td><code>schedulingGates</code></td><td>Another controller (quota, reservations…) wants to hold the pod until it is ready.</td><td>STATUS <code>SchedulingGated</code> (SchedulingGates plugin at the PreEnqueue point, section 2); do not go fix nodes.</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Operating rule:</strong> in application manifests (Deployments, Helm charts) <em>never</em> write <code>nodeName</code>. If someone puts a node name into a chart and the node is later replaced (upgrade, lesson 3.2; adding or removing nodes, lesson 3.4), a whole herd of pods never runs: they are created for a node that no longer exists, garbage-collected, then created again. Need "run in the right place"? Use labels.</p></div>
<p><strong>Want to place by hand a pod that already exists?</strong> <code>spec.nodeName</code> can only be written when the pod is <em>created</em>; changing it on an existing pod is rejected by the apiserver. There are two routes the CKA likes to ask about: (a) delete and recreate at once from a manifest that has <code>nodeName</code> — <code>kubectl replace --force -f pod.yaml</code> (for a Deployment pod, edit the Deployment instead of placing by hand); (b) create a <code>Binding</code> object and send it to <code>/api/v1/namespaces/&lt;ns&gt;/pods/&lt;pod&gt;/binding</code> — exactly what the scheduler does in the Bind step, usable only while the pod has <em>no</em> nodeName yet (it is Pending).</p>
<pre><code class="language-json">{
  "apiVersion": "v1",
  "kind": "Binding",
  "metadata": { "name": "web-1" },
  "target": { "apiVersion": "v1", "kind": "Node", "name": "w1" }
}</code></pre>
<pre><code class="language-bash">kubectl create --raw /api/v1/namespaces/default/pods/web-1/binding -f chay/cka-7-1-scheduler-hoat-dong/binding.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the command returns the Binding object (or a successful <code>Status</code>); <code>kubectl get pod web-1 -o wide</code> shows NODE as <code>w1</code> without any scheduler involved. If the pod already has a nodeName the apiserver rejects it. <strong>Done when</strong> you can say when to use <code>replace --force</code> (the pod already exists and runs) and when to use a Binding (a Pending pod with no nodeName).</p></div>
<p>With kubectl: <code>kubectl create deployment …</code> generates a manifest with no <code>nodeName</code> and no <code>resources</code> (below is real output from the kubectl client on the authoring machine: the first line counts occurrences of <code>nodeName</code>, the next shows <code>resources: {}</code> — meaning the generated pod declares no request or limit. Such a pod belongs to the quality-of-service class called <em>BestEffort</em> (QoS): the lowest rank, the first one the kubelet evicts when the node runs short of RAM — covered in depth in lesson 6.2 of the kubernetes course (still being written) and in chapter 8):</p>
<pre><code class="language-bash">bash chay/cka-7-1-scheduler-hoat-dong/05-kubectl.sh</code></pre>
<div class="out"># Deployment do kubectl sinh: không có nodeName, không có resources
0
21:        resources: {}
# Job: cũng không có nodeName
0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "set nodeName to be safe".</strong> Placing by hand is not "safer", it is <em>blinder</em>: nobody checks the spot. The pod lands on a cordoned node, a node with a <code>NoSchedule</code> taint (a <code>NoExecute</code> taint still evicts a hand-placed pod that has no toleration — lesson 7.2), a node with no room (then the kubelet rejects it and the pod fails instead of waiting). To force a pod onto a kind of node, use a label + <code>nodeSelector</code> so the scheduler still checks the books for you.</p></div>
<h3>7. Run it step by step</h3>
<p><strong>Three kinds of content in this lesson — do not mix them:</strong> (a) <em>really run on the authoring machine</em>: demo <code>05</code> (kubectl client) and <code>06</code> (re-reading every YAML file with js-yaml); (b) <em>Node simulations</em> reading the lesson's own YAML: demos <code>01</code>–<code>04</code> — they print the line "MÔ PHỎNG (không phải Kubernetes thật)" (a simulation, not real Kubernetes) and say which rules are kept; (c) <em>commands for your cluster</em>, each in a "Not run in this lesson" frame. Measured on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ, but these demos measure no timings so results match.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Get the demo folder</div><div class="lz-nsub">Needs Node 22+. The folder <code>chay/cka-7-1-scheduler-hoat-dong/</code> holds <code>sched.mjs</code> and the YAML files; <code>js-yaml</code> is already in the course project's <code>node_modules</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run the four simulations</div><div class="lz-nsub"><code>01-loc-cham</code> (filter + FailedScheduling), <code>02-request-khong-phai-limit</code>, <code>03-spread-vs-binpack</code> (with and without the config argument), <code>04-doc-su-kien</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Edit a file, run again</div><div class="lz-nsub">Delete the <code>web-2</code> block from <code>pods-moi.yaml</code> and change <code>requests.cpu</code> of <code>report-ssd</code> from <code>"1"</code> to <code>500m</code>, then run <code>01</code> again: w1 has exactly 500m left so the pod fits.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Re-read the YAML</div><div class="lz-nsub"><code>node chay/cka-7-1-scheduler-hoat-dong/06-doc-yaml.mjs</code>: prints <code>kind/name</code> of every YAML file and reads <code>binding.json</code> — proof there is no indentation or syntax error.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">On your cluster</div><div class="lz-nsub">Sections 4 (reading events) and 5 (changing scoring) — each block has "what you should see" and "Done when".</div></div></div>
</div>
<div class="out">nodes.yaml: Node/cp1
nodes.yaml: Node/w1
nodes.yaml: Node/w2
nodes.yaml: Node/w3
pods-dang-chay.yaml: Pod/cache
pods-dang-chay.yaml: Pod/batch
pods-moi.yaml: Pod/web-1
pods-moi.yaml: Pod/web-2
pods-moi.yaml: Pod/report-ssd
pods-moi.yaml: Pod/gpu-job
pods-moi.yaml: Pod/no-request
pods-moi.yaml: Pod/hand-placed
pods-moi.yaml: Pod/ghost
pods-gon.yaml: Pod/gon-1
pods-gon.yaml: Pod/gon-2
pods-gon.yaml: Pod/gon-3
pods-gon.yaml: Pod/gon-4
pod-init.yaml: Pod/co-init
scheduler-config-binpack.yaml: KubeSchedulerConfiguration
kube-scheduler-config-mount.yaml: Pod/kube-scheduler
binding.json: Binding/web-1 → Node/w1</div>
<h3>8. How it breaks — incidents and the attacker's corner</h3>
<ul>
<li><strong>One namespace claims the whole book.</strong> Without a ResourceQuota, one team (or one buggy loop that creates pods) can declare huge requests; the scheduler's books run dry and the pods of <em>every other team</em> go Pending with <code>Insufficient cpu</code>, though nothing real is running. An attacker with permission to create pods in one namespace can use the same trick as a denial of service. Defence: per-namespace quota and LimitRange (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>), plus RBAC limiting who may create pods (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>).</li>
<li><strong>The cluster is full and a system pod needs room.</strong> When the books run out, low-priority pods may be preempted, or an important pod itself sits Pending — priority design is lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>.</li>
<li><strong>A renamed label stops a selector from matching — same mechanism, different place that broke.</strong> The Reddit incident of 14/03/2023 (upgrading a cluster 1.23→1.24, as the k8s.af catalogue records): the label <code>node-role.kubernetes.io/master</code> was gone, and <em>a Calico configuration (a route reflector) selected nodes by that very label</em>, so it selected the wrong ones. The fault was in Calico's selector, <strong>not</strong> in the scheduler, and no pod was Pending because of it; it is mentioned here only for the shared mechanism: when a node label is renamed, every selector built on the old label stops matching. For your pods the same mechanism would show up as "didn't match Pod's node affinity/selector". Lesson: before upgrading, search for every <code>nodeSelector</code>/affinity (and add-on configuration) that uses system labels.</li>
<li><strong>A bad edit of the scheduler manifest.</strong> See the trap in section 5.</li>
</ul>
<p>A catalogue of real incidents told by the teams themselves is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>. This lesson states only that much; no figures about Reddit beyond the above.</p>
<h3>9. For cuongthai.com: how it is done today, and when this is worth it</h3>
<p>cuongthai.com runs on one 6 GB VPS with Docker Compose: no scheduler, because there is only one place to put things. The "room bookkeeping" lives in your head and habits: build on the home machine rather than the VPS (a build was once killed with exit 137 for lack of RAM), a weekly disk-cleanup job. With a single machine this is enough and cheap.</p>
<p>The filter-and-score mechanism starts to pay off when you have <em>many machines</em> and <em>many teams</em> asking for room: then you need shared books, a shared rule ("if it does not fit, wait — do not kill") and a machine-readable answer to "why is it not running" — which is exactly the FailedScheduling event. If cuongthai.com only ever needs one VPS, a cluster only adds work; a managed service (EKS/GKE/AKS) runs the control plane but the request books, quotas and node labels remain the team's job.</p>
<h3>10. How it is done at work</h3>
<ul>
<li><strong>DevOps intern, first week:</strong> you are often handed "pod X of the project is Pending, please look". Bring the question tree of section 4: NODE column → Events → <code>Allocated resources</code>. Report in specifics ("0/5 nodes: 3 short of cpu, 2 tainted") and <em>propose</em> rather than change cluster configuration without approval.</li>
<li><strong>Self-hosted clusters</strong> (banks, enterprise customers): any scheduler configuration lives in Git next to the kubeadm configuration; changes to control-plane manifests go through a change request; there is a "Pending pod" runbook with the steps of section 4. A convention that every workload sets requests, enforced by LimitRange and quota.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and usually does not let you edit the default scheduler directly; you steer through requests, labels, taints, affinity, priority and the autoscaler. Debugging Pending is the same as section 4.</li>
<li><strong>Alerting:</strong> a count of long-Pending pods is an alarming signal (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>).</li>
</ul>
<h3>11. An exam-style task (a practice exercise — not a leaked real exam)</h3>
<p><strong>Suggested time: 8 minutes.</strong> Build the scenario (once):</p>
<pre><code class="language-bash">kubectl create namespace lab
kubectl -n lab create deployment report --image=nginx:1.27 --replicas=0
kubectl -n lab set resources deployment report --requests=cpu=64,memory=1Gi
kubectl -n lab patch deployment report -p '{"spec":{"template":{"spec":{"nodeSelector":{"disk":"ssd"}}}}}'
kubectl -n lab scale deployment report --replicas=2</code></pre>
<p><strong>Task:</strong> both pods of Deployment <code>report</code> in namespace <code>lab</code> are Pending. Find <em>every</em> cause and make both pods run, without deleting the Deployment and without setting <code>nodeName</code>.</p>
<pre><code class="language-bash">kubectl -n lab get pod -o wide
kubectl -n lab describe pod -l app=report | grep -A6 Events
# you see: Insufficient cpu and/or node(s) didn't match Pod's node affinity/selector
kubectl -n lab set resources deployment report --requests=cpu=100m,memory=64Mi
kubectl -n lab patch deployment report --type=json -p='[{"op":"remove","path":"/spec/template/spec/nodeSelector"}]'
kubectl -n lab get pod -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before the fix the event mentions both missing cpu and a label/selector mismatch (usually each node prints only its first filter reason, only resources may print several lines, so you may have to fix them in turn). After the fix, STATUS becomes <code>Running</code> and the NODE column has a node name. <strong>Done when</strong> both pods are Running and you can say why a <code>cpu=64</code> request fits on no node.</p></div>
<p>Variation 1: instead of removing the <code>nodeSelector</code>, label a node (<code>kubectl label node &lt;node&gt; disk=ssd</code>) — which is better depends on whether the task allows changing the pod or the node.</p>
<p>Variation 2: the task says a running single pod must sit on node B through <code>nodeName</code>. Rebuild the pod manifest (from the original file or <code>kubectl run … --dry-run=client -o yaml</code>), add <code>nodeName: B</code>, then <code>kubectl replace --force -f pod.yaml</code>; if the pod is Pending with no nodeName yet, use a <code>Binding</code> (section 6). A Pending pod whose <code>describe</code> shows no event: read <code>kubectl -n kube-system logs -l component=kube-scheduler</code> (section 4).</p>
<h3>12. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "A pod is Pending — what do you do first?"</strong> Model answer: run <code>kubectl describe pod</code> and read Events; if FailedScheduling is there, read the reason per node (short of CPU/RAM, taint, labels); if there is no event, check whether the scheduler is running (pod, lease) and read its log. <em>Follow-up:</em> "What does no event mean?" — the scheduler has not tried (not running, odd schedulerName, SchedulingGated). <em>Common mistake:</em> deleting and recreating the pod, or concluding at once "the cluster is broken".</li>
<li><strong>(Fresher) "Does the scheduler look at requests or limits?"</strong> Model answer: requests; limits only matter at run time. <em>Follow-up:</em> "Why is a pod Pending when the node uses 5%?" — the books add requests of placed pods against allocatable, not real usage. <em>Common mistake:</em> saying the scheduler reads real usage.</li>
<li><strong>(1–2 years) "Explain filtering and scoring; how do you pack pods instead of spreading them?"</strong> Model answer: filtering drops nodes that do not qualify, scoring ranks the rest, ties are broken randomly; switch NodeResourcesFit's <code>scoringStrategy.type</code> to MostAllocated through a <code>KubeSchedulerConfiguration</code> (loaded with <code>--config</code>). <em>Follow-up:</em> "What if the scheduler will not start after the edit?" — new pods stay Pending with no event; restore the manifest from the copy. <em>Common mistake:</em> leaving a <code>.bak</code> file inside the manifests directory.</li>
<li><strong>(3+ years) "When is a hand-written <code>nodeName</code> acceptable, and what does it bypass?"</strong> Model answer: almost never in applications; the scheduler does not process a pod that already has nodeName, so NoSchedule taints and cordon are skipped; the kubelet still runs its own admission (resources, nodeSelector) and a NoExecute taint still evicts a pod without a toleration. <em>Follow-up:</em> "Why do static pods do the same and stay fine?" — the kubelet manages them and knows its own node (lesson 7.5). <em>Common mistake:</em> thinking nodeName is "surer" than nodeSelector.</li>
</ol>
<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Taints and tolerations: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; affinity and zone spreading: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>; priority and preemption: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>; static pods and DaemonSets: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>.</li>
<li>Quotas so one team cannot eat the whole book: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>; adding nodes when pods are Pending: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a>.</li>
<li>Pods Pending because of a PVC: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>. The general debugging tree: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Which layer is wrong</a>.</li>
<li>Next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — Taints and tolerations</a>.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-loc-cham.mjs</code> and <code>02-request-khong-phai-limit.mjs</code>; write down why <code>report-ssd</code> is Pending (the reason per node) and why the groups of <code>gpu-job</code> add up to more than 4 nodes.</li>
<li>Edit <code>pods-moi.yaml</code> as in section 7 (delete <code>web-2</code>, change the request of <code>report-ssd</code>) and run again; compare with your prediction.</li>
<li>Run <code>03-spread-vs-binpack.mjs</code> twice (with and without the argument) and copy the two "w1/w2" tables.</li>
<li>On your cluster: create a pod asking <code>cpu=64</code>, read the FailedScheduling event and look up each fragment with the table in section 4. <strong>Project milestone 7 (part 1):</strong> write a file <code>so-tay-pending.md</code> for your LabFlow cluster containing the question tree of section 4.</li>
</ol><p><strong>Done when:</strong> you state the cause of every Pending pod in output 01 without peeking at the answer, and you have one real FailedScheduling event from your cluster explained node by node.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scheduler and lease</span><span class="v">the component that picks a node for a pod with no nodeName; when several copies run, only the one holding the lease works.</span></div>
  <div class="kv"><span class="k">Feasible node</span><span class="v">a node left after the filter stage.</span></div>
  <div class="kv"><span class="k">Plugin / extension point</span><span class="v">a piece of logic plugged into one station of the scheduling assembly line.</span></div>
  <div class="kv"><span class="k">Allocatable</span><span class="v">the share of a node's resources available to pods after the system share is subtracted.</span></div>
  <div class="kv"><span class="k">Request / limit</span><span class="v">the request is used for placement; the limit is enforced at run time.</span></div>
  <div class="kv"><span class="k">FailedScheduling</span><span class="v">the event saying the scheduler found no feasible node, with a reason per node.</span></div>
  <div class="kv"><span class="k">LeastAllocated / MostAllocated</span><span class="v">two scoring styles: spread out / pack tight.</span></div>
  <div class="kv"><span class="k">SchedulingGated / PreEnqueue</span><span class="v">the pod still has schedulingGates and is held outside the queue at the PreEnqueue point, so the scheduler does not consider it yet.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The scheduler filters then scores nodes, then only writes <code>nodeName</code> — everything else is the kubelet's job.</li>
<li>It adds <strong>requests</strong> against allocatable; limits and real usage are not read (a pod with no request is only "free" in the filter step).</li>
<li>Pending comes in three kinds: FailedScheduling (with reasons), no event (the scheduler has not tried), and a node already assigned (the kubelet's business).</li>
<li>Usually each node is counted under its first failing filter (taints come before labels); only resources may report several Insufficient lines; the real wording depends on the version.</li>
<li>Scoring can be changed with a <code>KubeSchedulerConfiguration</code> (remember <code>clientConnection.kubeconfig</code> when using <code>--config</code>); if it breaks, new pods sit Pending with no event.</li>
<li>A hand-written <code>nodeName</code> bypasses the scheduler's filter and score — use it deliberately, never in application manifests.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">kube-scheduler</span><span class="lc-sub">The official page: feasible nodes, scoring, random choice on ties.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Scheduling Framework</span><span class="lc-sub">The list and order of extension points of the scheduling assembly line.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/scheduling/config/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Scheduler Configuration</span><span class="lc-sub">The default plugins and the extension points each takes part in.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/resource-bin-packing/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Resource Bin Packing</span><span class="lc-sub">MostAllocated, RequestedToCapacityRatio and the scoringStrategy configuration.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduler-perf-tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Scheduler Performance Tuning</span><span class="lc-sub">percentageOfNodesToScore for large clusters.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Requests, limits and how the scheduler uses requests.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-scheduling-readiness/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Pod Scheduling Readiness</span><span class="lc-sub">schedulingGates and the SchedulingGated status.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced the scheduler at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Lập lịch</span>
<h2>Pod chỉ ở lại Pending khi con số trên sổ của scheduler không vừa — và con số đó là request, không phải thứ đang chạy</h2>
<p class="lead">Scheduler không đo CPU thật, không đọc limit. Nó làm kế toán trên <strong>request</strong>, lọc node rồi chấm điểm. Học xong bài này bạn đọc được dòng <code>FailedScheduling</code>, biết pod Pending vì lý do nào trong ba loại, đổi được cách chấm điểm (dàn đều hay dồn chặt) và hiểu vì sao <code>nodeName</code> đặt tay là con dao hai lưỡi.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-1-scheduler-hoat-dong/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-1-scheduler-hoat-dong/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler và controller-manager</a>: scheduler chỉ ghi <code>spec.nodeName</code> sau hai chặng lọc (Filter) và chấm điểm (Score); pod Pending không có sự kiện nào là dấu hiệu scheduler chưa chạy. Việc "request, limit và OOMKilled" ở mức người dùng cụm sẽ học kỹ ở bài 6.2 của khoá <a href="/courses/kubernetes">kubernetes</a> (đang soạn).</p></div>
<p>Bài 1.4 cho bạn bức tranh: scheduler là <em>người xếp phòng</em>. Bài này hỏi tiếp bốn câu mà quản trị viên bị hỏi hằng tuần: (1) bên trong "lọc" và "chấm điểm" gồm những gì, đổi được không? (2) vì sao node đang rảnh 95% mà pod vẫn Pending? (3) dòng <code>0/4 nodes are available: …</code> đọc thế nào? (4) khi nào được và không được đặt <code>nodeName</code> bằng tay? Đề thi CKA có mảng Workloads &amp; Scheduling (15%) và mảng Troubleshooting (30%), nơi pod Pending là tình huống kinh điển (đề cương ghi theo trang chính thức đọc ngày 08/12/2026).</p>
<h3>2. Bên trong hai chặng: chuỗi điểm mở rộng và các plugin mặc định</h3>
<p>Scheduler không phải một hàm khổng lồ. Theo trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">Scheduling Framework</a>, nó là một dây chuyền, mỗi trạm là một <strong>điểm mở rộng (extension point)</strong>, và mỗi tính năng (taint, affinity, volume…) là một <strong>plugin</strong> cắm vào trạm. Một lần xếp một pod gồm hai nửa: <em>chu kỳ lập lịch</em> (chọn node) rồi <em>chu kỳ ràng buộc</em> (binding cycle: ghi quyết định nodeName lên apiserver). Theo trang đó, chu kỳ lập lịch xử lý lần lượt từng pod, còn chu kỳ ràng buộc có thể chạy song song với việc xếp pod kế tiếp.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng vào</span><span class="lz-t">PreEnqueue</span><span class="lz-d">Chạy TRƯỚC khi pod vào hàng đợi: plugin SchedulingGates giữ pod còn <code>schedulingGates</code> ở ngoài — xem mục 6.</span></div>
  <div class="lz-step"><span class="lz-k">Hàng đợi</span><span class="lz-t">QueueSort</span><span class="lz-d">Sắp thứ tự pod chờ (mặc định: pod ưu tiên cao đứng trước — bài 7.4).</span></div>
  <div class="lz-step"><span class="lz-k">Lọc</span><span class="lz-t">PreFilter → Filter</span><span class="lz-d">Mỗi plugin loại những node không đáp ứng. Còn lại: các node "khả thi" (feasible).</span></div>
  <div class="lz-step"><span class="lz-k">Cứu</span><span class="lz-t">PostFilter</span><span class="lz-d">PostFilter (bước cứu) chỉ chạy khi KHÔNG node nào khả thi — đây là chỗ preemption (chiếm chỗ: đuổi pod ưu tiên thấp để nhường chỗ) xảy ra, bài 7.4.</span></div>
  <div class="lz-step"><span class="lz-k">Chấm</span><span class="lz-t">PreScore → Score → NormalizeScore</span><span class="lz-d">Mỗi plugin cho điểm node khả thi, đưa về thang 0–100, cộng theo trọng số; node cao nhất thắng.</span></div>
  <div class="lz-step"><span class="lz-k">Giữ chỗ</span><span class="lz-t">Reserve → Permit</span><span class="lz-d">Scheduler giữ chỗ trong bộ nhớ của nó trước khi nộp phiếu, để pod kế tiếp không đặt trùng.</span></div>
  <div class="lz-step"><span class="lz-k">Ghi</span><span class="lz-t">PreBind → Bind → PostBind</span><span class="lz-d">Bind ghi nodeName qua apiserver (với VolumeBinding thì PreBind lo phần gắn volume).</span></div>
</div>
<p><strong>Ai được làm việc? — lease (quyền lãnh đạo).</strong> Cụm nhiều control-plane thường chạy nhiều bản kube-scheduler, nhưng chỉ MỘT bản được xếp pod để hai bản không cùng xếp một pod. Bản đó giữ một <strong>lease</strong> (một đối tượng ghi tên bản đang làm việc và lần gia hạn gần nhất — cơ chế <em>leader election</em>, bầu người đứng đầu); các bản còn lại chờ. Mất lease mà không bản nào giành được thì không ai xếp pod. Xem: <code>kubectl -n kube-system get lease kube-scheduler</code> (cột HOLDER là bản đang làm việc).</p>
<p>Danh sách điểm mở rộng và thứ tự trên đúng theo trang Scheduling Framework (đọc ngày 10/12/2026). Hiểu thuật ngữ: <strong>feasible node</strong> (node khả thi) là node còn lại sau lọc; <strong>plugin</strong> là một mảnh logic cắm vào điểm mở rộng; <strong>preemption</strong> (chiếm chỗ) là đuổi pod ưu tiên thấp để nhường chỗ — bài 7.4. Một số plugin mặc định bạn sẽ gặp trong thông báo lỗi (trang <a href="https://kubernetes.io/docs/reference/scheduling/config/" target="_blank" rel="noopener">Scheduler Configuration</a> liệt kê đầy đủ):</p>
<table><thead><tr><th>Plugin mặc định</th><th>Tham gia</th><th>Làm gì</th></tr></thead><tbody>
<tr><td>SchedulingGates</td><td>PreEnqueue</td><td>Giữ pod còn <code>spec.schedulingGates</code> ngoài hàng đợi cho tới khi cổng được gỡ — mục 6.</td></tr>
<tr><td>NodeUnschedulable</td><td>Filter</td><td>Loại node đã cordon (<code>spec.unschedulable</code>) — bài 3.3.</td></tr>
<tr><td>NodeName</td><td>Filter</td><td>Nếu pod có <code>spec.nodeName</code>, chỉ node tên đó hợp lệ.</td></tr>
<tr><td>TaintToleration</td><td>Filter, Score</td><td>Loại node có taint mà pod không dung thứ; ưu tiên node ít taint "mềm" — bài 7.2.</td></tr>
<tr><td>NodeAffinity</td><td>Filter, Score</td><td>Đọc nodeSelector và node affinity — bài 7.3.</td></tr>
<tr><td>NodeResourcesFit</td><td>Filter, Score</td><td><strong>Cộng request so với allocatable</strong> (lọc; có thể báo cả Insufficient cpu lẫn Insufficient memory cho cùng một node) và chấm theo mức đã đặt chỗ (mặc định LeastAllocated).</td></tr>
<tr><td>NodeResourcesBalancedAllocation</td><td>Score</td><td>Thích node mà CPU và bộ nhớ được dùng cân đối.</td></tr>
<tr><td>PodTopologySpread, InterPodAffinity</td><td>Filter, Score</td><td>Trải pod theo vùng; kéo gần/đẩy xa pod khác — bài 7.3.</td></tr>
<tr><td>VolumeBinding và nhóm Volume*</td><td>Filter (và Reserve, PreBind)</td><td>PVC có gắn được PV ở node đó không — bài 9.1, 9.2.</td></tr>
<tr><td>ImageLocality</td><td>Score</td><td>Thích node đã có sẵn ảnh container.</td></tr>
<tr><td>DefaultPreemption</td><td>PostFilter</td><td>Chiếm chỗ khi không node nào khả thi — bài 7.4.</td></tr>
<tr><td>DefaultBinder</td><td>Bind</td><td>Ghi nodeName.</td></tr>
</tbody></table>
<p>Bảng trên đã xếp các plugin lọc theo thứ tự mặc định (rút gọn): NodeUnschedulable → NodeName → TaintToleration → NodeAffinity → … → NodeResourcesFit. Node bị loại ở plugin đầu tiên không qua — nên node vừa có taint vừa thiếu nhãn sẽ báo <em>taint</em>, không báo nhãn. Có hai điều cần để ý. <strong>Một:</strong> trọng số của từng plugin chấm điểm là mặc định của bản bạn đang chạy; trang tài liệu không ghi con số nên đừng học thuộc — muốn biết thì xem cấu hình hiệu lực hoặc mã nguồn bản đó. <strong>Hai:</strong> với cụm lớn, scheduler không lọc hết mọi node: tham số <code>percentageOfNodesToScore</code> cho phép dừng sớm khi đã tìm đủ node khả thi. Trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduler-perf-tuning/" target="_blank" rel="noopener">Scheduler Performance Tuning</a> nói: nếu không đặt, Kubernetes dùng công thức tuyến tính cho ra 50% với cụm 100 node và 10% với cụm 5000 node, cận dưới 5%, và có mức tối thiểu cứng 100 node. Cụm LabFlow của bạn chỉ vài node nên luôn được xét hết — chi tiết này chỉ quan trọng khi bạn quản trị cụm hàng trăm node.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "scheduler cân bằng tải theo mức dùng thật".</strong> Không. Điểm số mặc định đến từ <em>tổng request đã đặt chỗ</em>, không từ biểu đồ CPU. Một node đã "đặt chỗ" 75% nhưng đang dùng thật 5% vẫn bị coi là khá đầy. Muốn xếp lại theo tải thật phải dùng công cụ khác (như descheduler hoặc autoscaler — bài 8.4), không phải scheduler.</p></div>
<h3>3. Request quyết định chỗ — con số trên sổ, không phải thứ trên đồng hồ</h3>
<p>Mỗi node báo lên apiserver hai con số: <strong>capacity</strong> (công suất thô của máy) và <strong>allocatable</strong> (phần dành cho pod). Theo trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener">Reserve Compute Resources</a>, kubelet lấy capacity trừ phần dành cho hệ thống (<code>systemReserved</code>), phần dành cho chính Kubernetes (<code>kubeReserved</code>) và ngưỡng đuổi pod (eviction threshold) để ra allocatable. Scheduler chỉ bao giờ so với allocatable.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">capacity</span><span class="lz-v">Máy có bao nhiêu CPU/RAM (ví dụ VPS 6 GB RAM của cuongthai.com).</span></div>
  <div class="lz-layer"><span class="lz-k">− systemReserved, kubeReserved</span><span class="lz-v">Phần giữ cho hệ điều hành, kubelet, container runtime.</span></div>
  <div class="lz-layer"><span class="lz-k">− eviction threshold</span><span class="lz-v">Phần đệm để kubelet kịp đuổi pod trước khi máy cạn bộ nhớ.</span></div>
  <div class="lz-layer"><span class="lz-k">= allocatable</span><span class="lz-v">Kho mà scheduler được phép chia cho pod.</span></div>
  <div class="lz-layer"><span class="lz-k">− Σ request của pod đã đặt</span><span class="lz-v">Phần còn trống TRÊN SỔ. Pod mới phải có request ≤ phần này.</span></div>
</div>
<p><strong>Request</strong> là con số pod xin trước ("tôi cần ít nhất chừng này"); <strong>limit</strong> là trần kubelet và nhân Linux ép lúc chạy (cgroups — đã nhắc ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1 — Bên trong nhân</a>). Scheduler dùng request để quyết định chỗ (trang <a href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">Resource Management for Pods and Containers</a>: kube-scheduler dùng thông tin này để chọn node); limit chỉ có tác dụng sau khi pod đã chạy. Còn pod <em>không khai</em> request thì ở bước lọc sổ ghi 0 — nên qua lọc ở mọi node. Bước chấm điểm thì khác: scheduler thật tính cho pod đó một mức tối thiểu mặc định (khoảng 100m CPU và 200Mi bộ nhớ theo mã nguồn; trang tài liệu không ghi con số) nên các pod không khai request vẫn được dàn ra chứ không bị dồn vào một chỗ. <em>Mô phỏng dưới đây bỏ qua chi tiết chấm điểm này.</em> Mô phỏng dưới đây đọc <code>nodes.yaml</code> và <code>pods-dang-chay.yaml</code> (hai pod đã chạy: <code>cache</code> trên w1, <code>batch</code> trên w2) và thử ba pod mới:</p>
<pre><code class="language-yaml"># Pod ĐÃ có chỗ (spec.nodeName). Annotation demo/actual-cpu là mức CPU đang dùng THẬT (chỉ để minh hoạ; scheduler không đọc nó).
apiVersion: v1
kind: Pod
metadata:
  name: cache
  annotations:
    demo/actual-cpu: 100m
spec:
  nodeName: w1
  containers:
    - name: redis
      image: redis:7.4
      resources:
        requests: { cpu: 1500m, memory: 1Gi }
---
apiVersion: v1
kind: Pod
metadata:
  name: batch
  annotations:
    demo/actual-cpu: 200m
spec:
  nodeName: w2
  containers:
    - name: worker
      image: busybox:1.36
      resources:
        requests: { cpu: "3", memory: 2Gi }</code></pre>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/02-request-khong-phai-limit.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: scheduler chỉ cộng REQUEST của pod đã đặt vào allocatable; không đọc mức dùng thật, không đọc limit.
Bỏ qua: mọi thứ khác, kể cả mức tối thiểu mặc định (non-zero) mà scheduler thật tính khi CHẤM ĐIỂM pod không khai request. Mức dùng thật ở đây lấy từ annotation demo/actual-cpu — scheduler thật KHÔNG đọc nó.

w1: đặt chỗ 1500m / 2000m (75%) — dùng thật 100m (5%)
w2: đặt chỗ 3000m / 4000m (75%) — dùng thật 200m (5%)

Mỗi pod thử RIÊNG trên node w2 (còn trống 1000m cpu theo request), cụm dựng lại từ đầu cho từng pod:
request-1500m          Pending: 0/1 nodes are available: 1 Insufficient cpu.
request-100m-limit-8   Scheduled → w2
khong-khai             Scheduled → w2

co-init: init 800m; app 200m + sidecar-log 300m = 500m → request hiệu dụng = max(800m, 500m) = 800m
(tên và cách cộng theo https://kubernetes.io/docs/concepts/workloads/pods/init-containers/ — init container chạy xong rồi mới tới container chính)</div>
<p>Đọc kết quả. Cả hai node đã đặt chỗ 75% mà dùng thật chỉ 5% — nhưng pod xin 1500m vẫn <code>Pending</code> trên w2 vì sổ chỉ còn 1000m. Pod xin request 100m nhưng limit tới 8 CPU thì vào được, vì limit không được cộng vào sổ (và 64 GiB limit bộ nhớ cũng không ngăn được gì — đó là lý do cần LimitRange và quota ở bài 8.1, 8.2). Pod không khai gì vào được và không "tốn" chỗ nào trên sổ lọc (còn khi chấm điểm, scheduler thật tính mức tối thiểu mặc định nói trên — mô phỏng không làm vậy). Dòng cuối là quy tắc request hiệu dụng khi có container init: theo trang <a href="https://kubernetes.io/docs/concepts/workloads/pods/init-containers/" target="_blank" rel="noopener">Init Containers</a>, init container chạy lần lượt rồi kết thúc nên pod chỉ cần đủ cho init container lớn nhất; vì vậy mô phỏng lấy lớn hơn giữa 800m (init) và 500m (tổng container chính). <em>Đây là mô phỏng</em>: nó bỏ qua pod overhead, container init kiểu sidecar (có quy tắc cộng riêng — xem trang đó) và mọi plugin khác.</p>
<div class="callout warn"><p><strong>Hệ quả cho cuongthai.com:</strong> trên VPS 6 GB RAM, build song song từng bị hệ điều hành giết (exit 137) — chẳng có ai cộng "tổng phần xin" trước khi cho chạy. Trên cụm, đó là việc của sổ request: pod chưa vừa thì ở Pending thay vì bị giết lúc chạy. Nhưng sổ chỉ ghi lời khai: khai thấp mà dùng nhiều thì node vẫn cạn RAM và kubelet phải đuổi pod. Cặp "khai thật + đo thật" là nghề của bài 8.1–8.4.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "node rảnh sao pod vẫn Pending, scheduler hỏng à?".</strong> Không hỏng: node rảnh trên đồng hồ nhưng đã hết chỗ <em>trên sổ</em>. Ngược lại, node cạn RAM thật mà sổ còn trống thì pod mới vẫn được xếp vào. Khi gỡ lỗi luôn đặt hai số cạnh nhau: <code>kubectl describe node</code> mục "Allocated resources" (sổ) và <code>kubectl top node</code> (đồng hồ; cần metrics-server — bài 8.4).</p></div>
<h3>4. Đọc sự kiện FailedScheduling: ba loại Pending và cây hỏi</h3>
<p>Pod ở pha <code>Pending</code> có ba lý do rất khác nhau. Câu hỏi đầu tiên luôn là: <strong>cột NODE của <code>kubectl get pod -o wide</code> đang là gì?</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">NODE = &lt;none&gt;?</span><span class="lz-d">Chưa có nodeName: chưa ai xếp xong. Sang hỏi 2.</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">describe pod → Events có FailedScheduling?</span><span class="lz-d">Có: scheduler SỐNG nhưng không có node khả thi. Đọc lý do từng node (bảng dưới).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Không có sự kiện nào?</span><span class="lz-d">Scheduler chưa thử: nó không chạy, hoặc không bản nào giữ lease (mục 2), hoặc <code>schedulerName</code> trỏ scheduler không tồn tại, hoặc pod còn <code>SchedulingGated</code>. Đọc log: <code>kubectl -n kube-system logs -l component=kube-scheduler</code>; apiserver chết thì <code>sudo crictl logs</code> (bài 1.5).</span></div>
  <div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">NODE đã có tên?</span><span class="lz-d">Scheduler xong việc. Pending tiếp là chuyện kubelet: kéo ảnh, mount volume (STATUS thường ContainerCreating) — bài 10.x.</span></div>
</div>
<p>Loại thứ ba cần nhớ kỹ: pod có thể mang <code>spec.schedulingGates</code> (cổng chặn lập lịch, ổn định từ Kubernetes 1.30 theo trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-scheduling-readiness/" target="_blank" rel="noopener">Pod Scheduling Readiness</a>); khi còn cổng, cột STATUS ghi <code>SchedulingGated</code> và scheduler cố tình chưa xét pod (plugin SchedulingGates, điểm PreEnqueue — mục 2) — do một controller khác gỡ cổng, không phải bạn sửa node.</p>
<p>Với loại thứ hai, sự kiện có dạng <code>0/N nodes are available:</code> theo sau bởi các nhóm "số node + lý do". Mô phỏng bên dưới chạy bảy pod qua cụm bốn node trong <code>nodes.yaml</code> (một control-plane có taint, hai worker, một worker đã cordon) rồi in dòng sự kiện theo kiểu đó:</p>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/01-loc-cham.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: lọc theo thứ tự plugin thật: unschedulable → taint → nodeSelector → request so với allocatable còn lại; chấm LeastAllocated; hoà điểm lấy tên nhỏ nhất (thật: ngẫu nhiên).
Bỏ qua: affinity, topology spread, preemption, volume, hàng đợi thử lại, các plugin chấm điểm khác.

Trước khi xếp (đã đặt chỗ theo request của pod đang chạy):
  cp1: cpu 0m/2000m  memory 0Mi/4096Mi
  w1: cpu 1500m/2000m  memory 1024Mi/4096Mi
  w2: cpu 3000m/4000m  memory 2048Mi/8192Mi
  w3: cpu 0m/2000m  memory 0Mi/4096Mi  [unschedulable]

web-1        Scheduled → w2   (qua lọc: w1,w2; điểm w2=42 w1=34)
web-2        Scheduled → w1   (qua lọc: w1,w2; điểm w1=34 w2=34)
report-ssd   Pending   FailedScheduling: 0/4 nodes are available: 1 node(s) had untolerated taint(s), 1 Insufficient cpu, 1 node(s) didn't match Pod's node affinity/selector, 1 node(s) were unschedulable.
gpu-job      Pending   FailedScheduling: 0/4 nodes are available: 1 node(s) had untolerated taint(s), 2 Insufficient cpu, 2 Insufficient memory, 1 node(s) were unschedulable.
no-request   Scheduled → w2   (qua lọc: w1,w2; điểm w2=42 w1=34)
hand-placed  nodeName=w3 có sẵn → scheduler KHÔNG lọc/chấm; kubelet của w3 nhận thẳng
ghost        schedulerName=my-scheduler → default-scheduler bỏ qua; không có sự kiện nào; Pending mãi nếu không có scheduler đó

Sau khi xếp:
  cp1: cpu 0m/2000m  memory 0Mi/4096Mi  pod: -
  w1: cpu 2000m/2000m  memory 1280Mi/4096Mi  pod: cache,web-2
  w2: cpu 3500m/4000m  memory 2304Mi/8192Mi  pod: batch,web-1,no-request
  w3: cpu 100m/2000m  memory 64Mi/4096Mi  pod: -</div>
<p>Đọc <code>report-ssd</code>: mô phỏng lọc theo thứ tự plugin mặc định thật (NodeUnschedulable → TaintToleration → NodeAffinity → NodeResourcesFit) và dừng ở plugin đầu tiên loại node. cp1 bị loại vì <em>taint</em> — taint đứng TRƯỚC nhãn, nên trên cụm thật cp1 báo "untolerated taint" chứ không phải "didn't match node affinity/selector", dù nó cũng thiếu nhãn ssd; w2 mang nhãn <code>disk=hdd</code> nên loại vì nhãn; w3 có nhãn ssd nhưng đã cordon; w1 có nhãn nhưng <code>web-2</code> vừa lấp hết 500m cuối cùng của nó (gửi trước nên được xếp trước) nên thiếu cpu. Bốn node, mỗi node một nhóm. Còn <code>gpu-job</code> xin 8 CPU và 16Gi: w1 và w2 đều thiếu <em>cả</em> cpu <em>lẫn</em> bộ nhớ, nên cùng một node nằm ở hai nhóm (<code>2 Insufficient cpu, 2 Insufficient memory</code>) và các số cộng lại thành 6, lớn hơn 4 node — vì <code>NodeResourcesFit</code> báo mọi tài nguyên thiếu của một node. Quy tắc: thường mỗi node được tính ở lý do lọc đầu tiên; riêng tài nguyên có thể cho nhiều dòng Insufficient. (Câu thật còn có thể ghi thêm chi tiết như tên taint, và sắp thứ tự nhóm khác.) Hai dòng đầu của phần xếp: <code>web-1</code> vào w2 (điểm 42 so với 34), <code>web-2</code> hoà điểm nên mô phỏng chọn tên nhỏ nhất — scheduler thật chọn ngẫu nhiên khi hoà (trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">kube-scheduler</a>). Và để ý <code>hand-placed</code> chui vào w3 dù w3 đã cordon, còn <code>ghost</code> im lặng: đó là hai chủ đề của mục 6.</p>
<p><strong>Câu chữ thật có thể khác từng chữ.</strong> Mô phỏng dùng các câu thường gặp; cụm của bạn sẽ in câu của bản Kubernetes bạn đang chạy. Dưới đây là bảng tra: mỗi mảnh câu → nguyên nhân → lệnh kiểm tiếp. Chạy <code>04-doc-su-kien.mjs</code> để thấy bảng tra áp lên bảy câu mẫu (<code>su-kien.txt</code> — <em>câu mẫu viết tay, không phải output cụm</em>):</p>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/04-doc-su-kien.mjs</code></pre>
<div class="out">Bảng tra: mảnh câu trong sự kiện FailedScheduling → nguyên nhân → lệnh kiểm tiếp. (Câu mẫu trong su-kien.txt viết tay theo kiểu thường gặp — KHÔNG phải output của cụm; câu thật có thể khác từng chữ theo bản.)

0/4 nodes are available: 1 node(s) had untolerated taint(s), 1 node(s) were unschedulable, 2 Insufficient cpu.
  1 node: node có taint mà pod không có toleration  → kubectl describe node &lt;node&gt; | grep Taints
  1 node: node đang cordon (spec.unschedulable)  → kubectl get nodes (SchedulingDisabled); kubectl uncordon &lt;node&gt;
  2 node: request cpu lớn hơn phần còn lại của allocatable trên các node này  → kubectl describe node &lt;node&gt; → mục "Allocated resources"

0/3 nodes are available: 3 Insufficient memory.
  3 node: request memory lớn hơn phần còn lại của allocatable trên các node này  → kubectl describe node &lt;node&gt; → mục "Allocated resources"

0/3 nodes are available: 3 node(s) didn't match Pod's node affinity/selector.
  3 node: nodeSelector/nodeAffinity không khớp nhãn node nào  → kubectl get nodes --show-labels</div>
<p>Mẹo đọc nhanh: số đứng trước mỗi nhóm thường cộng lại bằng tổng node — trừ khi một node thiếu cả cpu lẫn bộ nhớ (được tính ở hai nhóm), khi đó tổng có thể lớn hơn N. Nếu <em>mọi</em> node cùng một lý do (như <code>3 Insufficient memory</code>) thì lỗi nằm ở pod; nếu chia nhiều lý do thì lỗi thường nằm ở sự kết hợp giữa pod và cụm (nhãn thiếu, taint quên, node cordon quên mở).</p>
<p>Cách làm trên cụm của bạn (gõ theo thứ tự hỏi ở sơ đồ):</p>
<pre><code class="language-bash">kubectl get pod -o wide                       # cột NODE: &lt;none&gt; hay đã có tên?
kubectl describe pod &lt;tên-pod&gt;                # kéo xuống mục Events
kubectl get events -A --field-selector reason=FailedScheduling
kubectl describe node &lt;node&gt; | grep -A8 "Allocated resources"
kubectl get nodes --show-labels
kubectl describe node &lt;node&gt; | grep Taints
kubectl -n kube-system get pod -l component=kube-scheduler
kubectl -n kube-system get lease kube-scheduler        # cột HOLDER: bản scheduler đang làm việc
kubectl -n kube-system logs -l component=kube-scheduler # không có sự kiện nào? đọc log scheduler
sudo crictl ps -a | grep kube-scheduler                 # apiserver chết, kubectl không dùng được: lấy ID rồi crictl logs &lt;ID&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>describe pod</code> có dòng Events với <code>Warning</code>, reason <code>FailedScheduling</code>, nguồn <code>default-scheduler</code> và câu bắt đầu bằng <code>0/N nodes are available</code>; <code>describe node</code> cho thấy bảng Requests/Limits cộng dồn theo node; pod scheduler (nhãn <code>component=kube-scheduler</code> do kubeadm đặt) ở trạng thái Running; <code>get lease</code> hiện một HOLDER. <strong>Đạt khi</strong> bạn chỉ ra được từng node bị loại vì lý do gì.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ lại <code>kubectl apply</code> hay xoá pod "cho nó thử lại".</strong> Scheduler tự thử lại khi cụm đổi (node mới vào, pod khác bị xoá, nhãn đổi), không cần bạn đập cửa. Pod Pending vì thiếu tài nguyên sẽ vẫn Pending cho tới khi sổ có chỗ — xoá-tạo lại chỉ làm bạn mất sự kiện cũ. Hãy sửa nguyên nhân (giảm request, thêm node, mở cordon) rồi quan sát.</p></div>
<h3>5. Chấm điểm đổi được: dàn đều hay dồn chặt</h3>
<p>Mặc định, <code>NodeResourcesFit</code> chấm kiểu <strong>LeastAllocated</strong>: node còn nhiều chỗ trống điểm cao, nên pod bị dàn đều ra các node — tốt cho độ chịu lỗi. Kiểu ngược lại, <strong>MostAllocated</strong>, dồn pod vào node đã đầy để các node khác trống mà tắt đi (cụm có autoscaler muốn vậy — bài 8.4). Theo trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/resource-bin-packing/" target="_blank" rel="noopener">Resource Bin Packing</a>, bạn chọn qua <code>KubeSchedulerConfiguration</code>, trường <code>scoringStrategy.type</code> của plugin <code>NodeResourcesFit</code>. Mô phỏng chạy cùng bốn pod 500m trên hai worker trống, lần một với cấu hình mặc định, lần hai đọc tệp bên dưới (mô phỏng chỉ đọc <code>scoringStrategy</code>; hai khoá <code>clientConnection</code> và <code>leaderElection</code> dành cho scheduler thật, giải thích ngay dưới):</p>
<pre><code class="language-yaml">apiVersion: kubescheduler.config.k8s.io/v1
kind: KubeSchedulerConfiguration
clientConnection:
  kubeconfig: /etc/kubernetes/scheduler.conf
leaderElection:
  leaderElect: true
profiles:
  - schedulerName: default-scheduler
    pluginConfig:
      - name: NodeResourcesFit
        args:
          scoringStrategy:
            type: MostAllocated
            resources:
              - name: cpu
                weight: 1
              - name: memory
                weight: 1</code></pre>
<pre><code class="language-bash">node chay/cka-7-1-scheduler-hoat-dong/03-spread-vs-binpack.mjs
node chay/cka-7-1-scheduler-hoat-dong/03-spread-vs-binpack.mjs scheduler-config-binpack.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: NodeResourcesFit.scoringStrategy.type (LeastAllocated mặc định | MostAllocated qua KubeSchedulerConfiguration).
Bỏ qua: các plugin chấm điểm khác. Cấu hình đọc từ: (không có — mặc định)

scoringStrategy.type = LeastAllocated
gon-1 → w2   (điểm w2=91 w1=81)
gon-2 → w1   (điểm w1=81 w2=81)
gon-3 → w2   (điểm w2=81 w1=63)
gon-4 → w2   (điểm w2=72 w1=63)

w1: 500m/2000m cpu
w2: 1500m/4000m cpu</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Giữ: NodeResourcesFit.scoringStrategy.type (LeastAllocated mặc định | MostAllocated qua KubeSchedulerConfiguration).
Bỏ qua: các plugin chấm điểm khác. Cấu hình đọc từ: scheduler-config-binpack.yaml

scoringStrategy.type = MostAllocated
gon-1 → w1   (điểm w1=19 w2=9)
gon-2 → w1   (điểm w1=38 w2=9)
gon-3 → w1   (điểm w1=56 w2=9)
gon-4 → w1   (điểm w1=75 w2=9)

w1: 2000m/2000m cpu
w2: 0m/4000m cpu</div>
<p>Cùng bốn pod: kiểu mặc định chia w1 và w2 (w2 lớn hơn nên nhận nhiều hơn), kiểu MostAllocated dồn cả bốn vào w1 cho tới khi đầy 2000m. Công thức trong mô phỏng là phiên bản <em>đơn giản hoá</em> (trung bình phần trăm CPU và bộ nhớ sau khi đặt); scheduler thật còn có trọng số tài nguyên (<code>resources[].weight</code>) và nhiều plugin khác — nhưng chiều hướng đúng. Phần lõi của hàm lọc và chấm trong mô phỏng, cho bạn đọc:</p>
<pre><code class="language-javascript">export function filter(p, n, r) {
  if (n.unsched) return ['node(s) were unschedulable'];
  if (n.taints.some((t) =&gt; t.effect === 'NoSchedule' &amp;&amp; !tolerates(p, t))) return ['node(s) had untolerated taint(s)'];
  if (Object.entries(p.spec.nodeSelector ?? {}).some(([k, v]) =&gt; n.labels[k] !== v)) return ["node(s) didn't match Pod's node affinity/selector"];
  const why = [];
  if (n.usedCpu + r.cpu &gt; n.cpu) why.push('Insufficient cpu');
  if (n.usedMem + r.mem &gt; n.mem) why.push('Insufficient memory');
  return why.length ? why : null;
}
export function score(n, r, type = 'LeastAllocated') {
  const c = (n.usedCpu + r.cpu) / n.cpu * 100, m = (n.usedMem + r.mem) / n.mem * 100; // % ĐÃ ĐẶT CHỖ sau khi đặt
  return Math.round(type === 'MostAllocated' ? (c + m) / 2 : 100 - (c + m) / 2);
}</code></pre>
<p>Để áp cấu hình thật trên cụm kubeadm, scheduler là static pod: bạn thêm <code>--config</code> vào lệnh và gắn tệp cấu hình vào pod. <strong>Hai điều bắt buộc.</strong> (1) Khi có <code>--config</code>, các cờ cấu hình như <code>--kubeconfig</code> và <code>--leader-elect</code> không còn tác dụng — giá trị của chúng phải nằm TRONG tệp: <code>clientConnection.kubeconfig</code> và <code>leaderElection.leaderElect</code> (xem tệp ở trên). Thiếu <code>clientConnection.kubeconfig</code> thì scheduler không có thẻ để nối apiserver và không đọc được pod nào — rơi đúng vào bẫy ngay dưới (Pending không sự kiện). Tệp <code>/etc/kubernetes/scheduler.conf</code> đã được kubeadm gắn sẵn vào pod trong manifest (volume <code>kubeconfig</code>), nên bạn chỉ cần trỏ tới nó. (2) Đoạn dưới đây là bản <em>rút gọn</em>: <code># ...</code> thay cho các cờ và mục khác kubeadm đã đặt sẵn (probe, resources…) — KHÔNG được xoá chúng; chỉ thêm <code>--config</code> và volume cho tệp cấu hình. Các cờ không có trong tệp cấu hình (như <code>--authentication-kubeconfig</code>, <code>--authorization-kubeconfig</code>, <code>--bind-address</code>) giữ nguyên. Tệp dưới đây đã được đọc lại bằng js-yaml ở demo <code>06</code>:</p>
<pre><code class="language-yaml"># ...
apiVersion: v1
kind: Pod
metadata:
  name: kube-scheduler
  namespace: kube-system
spec:
  containers:
    - name: kube-scheduler
      image: registry.k8s.io/kube-scheduler:v1.37.0
      command:
        - kube-scheduler
        - --authentication-kubeconfig=/etc/kubernetes/scheduler.conf
        - --authorization-kubeconfig=/etc/kubernetes/scheduler.conf
        - --bind-address=127.0.0.1
        - --config=/etc/kubernetes/scheduler-config.yaml
        # ...
      volumeMounts:
        - name: kubeconfig
          mountPath: /etc/kubernetes/scheduler.conf
          readOnly: true
        - name: scheduler-config
          mountPath: /etc/kubernetes/scheduler-config.yaml
          readOnly: true
  volumes:
    - name: kubeconfig
      hostPath:
        path: /etc/kubernetes/scheduler.conf
        type: FileOrCreate
    - name: scheduler-config
      hostPath:
        path: /etc/kubernetes/scheduler-config.yaml
        type: File</code></pre>
<pre><code class="language-bash"># trên node control-plane — LÀM BẢN SAO NGOÀI thư mục manifests trước khi sửa
sudo cp /etc/kubernetes/manifests/kube-scheduler.yaml /root/kube-scheduler.yaml.bak
sudo cp chay/cka-7-1-scheduler-hoat-dong/scheduler-config-binpack.yaml /etc/kubernetes/scheduler-config.yaml
sudoedit /etc/kubernetes/manifests/kube-scheduler.yaml     # thêm --config và volume như trên
kubectl -n kube-system get pod -l component=kube-scheduler -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> kubelet thấy tệp manifest đổi và tự tạo lại pod kube-scheduler; nó chuyển từ <code>Pending</code>/<code>ContainerCreating</code> sang <code>Running</code> trong ít phút. Nếu STATUS lặp <code>CrashLoopBackOff</code>, xem <code>sudo crictl logs</code> của container (bài 1.5) — lỗi cú pháp, đường dẫn volume sai hay thiếu <code>clientConnection.kubeconfig</code> (log báo không nối được apiserver / không đọc được kubeconfig) là các nguyên nhân thường gặp. <strong>Đạt khi</strong> pod Running và <code>kubectl logs</code> của nó không báo lỗi đọc cấu hình.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa manifest scheduler sai rồi mất luôn khả năng xếp pod.</strong> Scheduler là static pod; nếu nó không dậy được, mọi pod <em>mới</em> kẹt Pending <strong>không có sự kiện nào</strong> (loại ba ở mục 4), trong khi pod đang chạy vẫn sống nên khó nhận ra ngay. Luôn giữ bản sao ngoài thư mục <code>manifests/</code> (kubelet đọc mọi tệp trong thư mục đó và sẽ cố chạy cả tệp <code>.bak</code> nằm trong đó), và đổi từng thay đổi một.</p></div>
<h3>6. nodeName đặt tay, schedulerName lạ và cổng chặn: ba cách "qua mặt" scheduler</h3>
<p>Trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">Assigning Pods to Nodes</a> nhắc rằng bạn có thể gán pod vào một node cụ thể bằng <code>spec.nodeName</code>. Vì scheduler chỉ lấy những pod <em>chưa</em> có <code>nodeName</code> (đã nói ở bài 1.4), pod có sẵn trường này không qua lọc và chấm điểm — kubelet của node đó nhận thẳng. Mô phỏng ở mục 4 đã cho thấy hậu quả: <code>hand-placed</code> vào w3 dù w3 cordon, và sổ của w3 hiện 100m đã bị chiếm (dòng "Sau khi xếp" trong output ở mục 4).</p>
<table><thead><tr><th>Cách</th><th>Dùng khi nào</th><th>Cái giá</th></tr></thead><tbody>
<tr><td><code>spec.nodeName</code></td><td>Gỡ lỗi nhanh một node, hoặc pod của hệ thống tự quản (static pod đã làm đúng việc này — bài 7.5).</td><td>Bỏ qua mọi lọc/chấm của scheduler: taint <code>NoSchedule</code>, cordon, sổ request. <strong>Không</strong> bỏ qua taint <code>NoExecute</code>: pod đặt tay mà không có toleration vẫn bị đuổi (bài 7.2). Kubelet còn tự kiểm lúc tiếp nhận (đủ tài nguyên, nodeSelector…): node không đủ chỗ thì kubelet từ chối pod; tên node sai thì pod không bao giờ chạy và <em>không có sự kiện FailedScheduling</em>; sau một lúc ngắn bộ dọn pod (pod garbage collector) của control plane có thể <strong>xoá luôn pod</strong> vì nó gắn với một node không tồn tại.</td></tr>
<tr><td><code>nodeSelector</code> / affinity</td><td>Gần như mọi nhu cầu "chạy ở đúng loại node" (bài 7.3).</td><td>Vẫn qua scheduler: sai nhãn thì FailedScheduling nói rõ — dễ gỡ lỗi hơn.</td></tr>
<tr><td><code>schedulerName</code> khác</td><td>Chạy scheduler thứ hai cho một loại tải riêng.</td><td>Pod trỏ vào tên không có scheduler nào chạy thì Pending và <em>im lặng</em> (như <code>ghost</code> ở trên).</td></tr>
<tr><td><code>schedulingGates</code></td><td>Một controller (hạn mức, đặt chỗ…) muốn cầm pod lại tới khi sẵn sàng.</td><td>STATUS <code>SchedulingGated</code> (plugin SchedulingGates ở điểm PreEnqueue, mục 2); đừng đi sửa node.</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Quy tắc vận hành:</strong> trong manifest của ứng dụng (Deployment, Helm chart) <em>không bao giờ</em> ghi <code>nodeName</code>. Một người đặt tên node vào chart rồi node được thay (nâng cấp, bài 3.2; thêm bớt node, bài 3.4) là có cả đàn pod không bao giờ chạy: được tạo cho một node không còn tồn tại, bị dọn, rồi lại được tạo. Cần "chạy ở đúng chỗ" thì dùng nhãn.</p></div>
<p><strong>Muốn đặt tay cho pod đã tồn tại?</strong> <code>spec.nodeName</code> chỉ ghi được lúc <em>tạo</em> pod; sửa trường này trên pod đang có sẽ bị apiserver từ chối. Có hai đường mà đề CKA hay hỏi: (a) xoá và tạo lại ngay bằng manifest đã có <code>nodeName</code> — <code>kubectl replace --force -f pod.yaml</code> (pod của Deployment thì sửa Deployment, đừng đặt tay); (b) tạo một đối tượng <code>Binding</code> gửi tới <code>/api/v1/namespaces/&lt;ns&gt;/pods/&lt;pod&gt;/binding</code> — đúng việc scheduler làm ở bước Bind, chỉ dùng được khi pod <em>chưa</em> có nodeName (đang Pending).</p>
<pre><code class="language-json">{
  "apiVersion": "v1",
  "kind": "Binding",
  "metadata": { "name": "web-1" },
  "target": { "apiVersion": "v1", "kind": "Node", "name": "w1" }
}</code></pre>
<pre><code class="language-bash">kubectl create --raw /api/v1/namespaces/default/pods/web-1/binding -f chay/cka-7-1-scheduler-hoat-dong/binding.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh trả về đối tượng Binding (hoặc <code>Status</code> thành công); <code>kubectl get pod web-1 -o wide</code> cho thấy cột NODE là <code>w1</code> mà không cần scheduler. Nếu pod đã có nodeName, apiserver từ chối. <strong>Đạt khi</strong> bạn phân biệt được khi nào dùng <code>replace --force</code> (pod đã chạy) và khi nào dùng Binding (pod Pending chưa có nodeName).</p></div>
<p>Với kubectl: <code>kubectl create deployment …</code> sinh manifest không có <code>nodeName</code> và không có <code>resources</code> (dưới đây là output thật của kubectl client trên máy soạn: dòng đầu là số lần thấy <code>nodeName</code>, dòng sau là chỗ <code>resources: {}</code> — nghĩa là pod sinh ra không khai request hay limit nào. Pod như vậy thuộc nhóm chất lượng dịch vụ <em>BestEffort</em> (QoS, "cố gắng hết sức"): hạng thấp nhất, bị kubelet đuổi đầu tiên khi node thiếu RAM — học kỹ ở bài 6.2 của khoá kubernetes (đang soạn) và chương 8):</p>
<pre><code class="language-bash">bash chay/cka-7-1-scheduler-hoat-dong/05-kubectl.sh</code></pre>
<div class="out"># Deployment do kubectl sinh: không có nodeName, không có resources
0
21:        resources: {}
# Job: cũng không có nodeName
0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đặt nodeName cho chắc ăn".</strong> Đặt tay không "chắc" hơn mà là <em>mù</em> hơn: không ai kiểm chỗ. Pod vào node cordon, node có taint <code>NoSchedule</code> (taint <code>NoExecute</code> thì vẫn đuổi pod đặt tay nếu pod không có toleration — bài 7.2), node đã hết tài nguyên (lúc đó kubelet từ chối, pod hỏng thay vì chờ). Muốn ép pod vào đúng loại node, dùng nhãn + <code>nodeSelector</code> để scheduler còn kiểm sổ giúp bạn.</p></div>
<h3>7. Chạy thử từng bước</h3>
<p><strong>Ba loại nội dung trong bài này, đừng lẫn:</strong> (a) <em>chạy thật ở máy soạn</em>: demo <code>05</code> (kubectl client) và <code>06</code> (đọc lại mọi tệp YAML bằng js-yaml); (b) <em>mô phỏng Node</em> đọc chính tệp YAML của bài: demo <code>01</code>–<code>04</code> — in dòng "MÔ PHỎNG (không phải Kubernetes thật)" và nói rõ quy tắc nào được giữ; (c) <em>lệnh cho cụm của bạn</em>, có khung "Chưa chạy trong bài". Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác, nhưng các demo này không đo thời gian nên kết quả giống nhau.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tải thư mục chạy thử</div><div class="lz-nsub">Cần Node 22+. Thư mục <code>chay/cka-7-1-scheduler-hoat-dong/</code> chứa <code>sched.mjs</code> cùng các tệp YAML; <code>js-yaml</code> có sẵn trong <code>node_modules</code> của dự án khoá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy bốn mô phỏng</div><div class="lz-nsub"><code>01-loc-cham</code> (lọc + FailedScheduling), <code>02-request-khong-phai-limit</code>, <code>03-spread-vs-binpack</code> (có và không đối số cấu hình), <code>04-doc-su-kien</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa tệp, chạy lại</div><div class="lz-nsub">Xoá khối <code>web-2</code> khỏi <code>pods-moi.yaml</code> và đổi <code>requests.cpu</code> của <code>report-ssd</code> từ <code>"1"</code> xuống <code>500m</code>, chạy lại <code>01</code>: w1 còn đúng 500m nên pod vào được.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc lại YAML</div><div class="lz-nsub"><code>node chay/cka-7-1-scheduler-hoat-dong/06-doc-yaml.mjs</code>: in <code>kind/name</code> của mọi tệp YAML và đọc <code>binding.json</code> — chứng tỏ không lỗi thụt lề hay cú pháp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Qua cụm của bạn</div><div class="lz-nsub">Mục 4 (đọc sự kiện) và 5 (đổi chấm điểm) — mỗi khối có "cần thấy" và "Đạt khi".</div></div></div>
</div>
<div class="out">nodes.yaml: Node/cp1
nodes.yaml: Node/w1
nodes.yaml: Node/w2
nodes.yaml: Node/w3
pods-dang-chay.yaml: Pod/cache
pods-dang-chay.yaml: Pod/batch
pods-moi.yaml: Pod/web-1
pods-moi.yaml: Pod/web-2
pods-moi.yaml: Pod/report-ssd
pods-moi.yaml: Pod/gpu-job
pods-moi.yaml: Pod/no-request
pods-moi.yaml: Pod/hand-placed
pods-moi.yaml: Pod/ghost
pods-gon.yaml: Pod/gon-1
pods-gon.yaml: Pod/gon-2
pods-gon.yaml: Pod/gon-3
pods-gon.yaml: Pod/gon-4
pod-init.yaml: Pod/co-init
scheduler-config-binpack.yaml: KubeSchedulerConfiguration
kube-scheduler-config-mount.yaml: Pod/kube-scheduler
binding.json: Binding/web-1 → Node/w1</div>
<h3>8. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<ul>
<li><strong>Một namespace đòi hết sổ.</strong> Nếu không có ResourceQuota, một đội (hoặc một vòng lặp tạo pod bị lỗi) có thể khai request khổng lồ; sổ của scheduler cạn và pod của <em>mọi đội khác</em> chuyển sang Pending với <code>Insufficient cpu</code>, dù chẳng có gì chạy thật. Kẻ xấu có quyền tạo pod trong một namespace cũng dùng được chiêu này như một kiểu từ chối dịch vụ. Cách phòng: quota theo namespace và LimitRange (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>), cộng RBAC hạn chế ai được tạo pod (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>).</li>
<li><strong>Cụm đang đầy mà pod hệ thống cần chỗ.</strong> Khi sổ cạn, pod ưu tiên thấp có thể bị chiếm chỗ (preemption) hoặc chính pod quan trọng nằm Pending — thiết kế ưu tiên là bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>.</li>
<li><strong>Nhãn bị đổi tên làm bộ chọn không khớp nữa — cùng cơ chế, khác chỗ hỏng.</strong> Sự cố Reddit ngày 14/03/2023 (nâng cụm 1.23→1.24, theo danh mục k8s.af): nhãn <code>node-role.kubernetes.io/master</code> không còn, và <em>cấu hình Calico (route reflector) chọn node bằng đúng nhãn đó</em> nên chọn nhầm. Lỗi nằm ở selector của Calico, <strong>không phải</strong> ở scheduler và không có pod nào Pending vì nó; bài này nhắc đến chỉ vì cùng cơ chế: nhãn node bị đổi tên thì mọi selector dựa vào nhãn cũ ngừng khớp. Với pod của bạn, cùng cơ chế ấy sẽ hiện thành "didn't match Pod's node affinity/selector". Bài học: trước khi nâng cấp, tìm mọi <code>nodeSelector</code>/affinity (và cấu hình add-on) dùng nhãn hệ thống.</li>
<li><strong>Sai thứ tự "sửa manifest scheduler".</strong> Xem bẫy ở mục 5.</li>
</ul>
<p>Danh mục các sự cố có thật do chính các đội kể lại nằm ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>. Bài này chỉ nêu đúng mức đó; không có số liệu nào về Reddit ngoài điều kể trên.</p>
<h3>9. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy một VPS 6 GB RAM với Docker Compose: không có scheduler, vì chỉ có một chỗ để đặt. "Kế toán chỗ" nằm trong đầu bạn và trong thói quen: build ở máy nhà thay vì trên VPS (build từng bị giết exit 137 vì hết RAM), job dọn đĩa hằng tuần. Khi chỉ có một máy, cách đó đủ và rẻ.</p>
<p>Cơ chế lọc–chấm điểm bắt đầu đáng giá khi bạn có <em>nhiều máy</em> và <em>nhiều đội</em> cùng xin chỗ: lúc đó cần một sổ chung, một luật chung ("không đủ thì chờ, đừng giết") và một câu trả lời máy đọc được cho "vì sao chưa chạy" — chính là sự kiện FailedScheduling. Nếu cuongthai.com vẫn chỉ cần một VPS, thêm cụm chỉ thêm việc; dịch vụ managed (EKS/GKE/AKS) lo control plane nhưng sổ request, quota và nhãn node vẫn là việc của đội.</p>
<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Intern DevOps tuần đầu:</strong> thường được giao việc "pod X của dự án đang Pending, xem giúp". Bạn mang theo cây hỏi ở mục 4: cột NODE → Events → <code>Allocated resources</code>. Báo lại bằng câu cụ thể ("0/5 node: 3 thiếu cpu, 2 taint") và <em>đề xuất</em> chứ không tự sửa cấu hình cụm khi chưa có người duyệt.</li>
<li><strong>Cụm tự host</strong> (ngân hàng, khách hàng doanh nghiệp): cấu hình scheduler (nếu có đổi) nằm trong Git cùng cấu hình kubeadm; thay đổi manifest control plane đi qua change request; có runbook "pod Pending" với các bước ở mục 4. Quy ước đặt request cho mọi workload, kiểm bằng LimitRange và quota.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và thường không cho sửa trực tiếp scheduler mặc định; bạn điều khiển qua request, nhãn, taint, affinity, priority và autoscaler. Gỡ lỗi Pending vẫn y như mục 4.</li>
<li><strong>Cảnh báo:</strong> số pod Pending kéo dài là chỉ số đáng báo động (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>).</li>
</ul>
<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Thời gian gợi ý: 8 phút.</strong> Dựng đề (một lần):</p>
<pre><code class="language-bash">kubectl create namespace lab
kubectl -n lab create deployment report --image=nginx:1.27 --replicas=0
kubectl -n lab set resources deployment report --requests=cpu=64,memory=1Gi
kubectl -n lab patch deployment report -p '{"spec":{"template":{"spec":{"nodeSelector":{"disk":"ssd"}}}}}'
kubectl -n lab scale deployment report --replicas=2</code></pre>
<p><strong>Đề:</strong> hai pod của Deployment <code>report</code> trong namespace <code>lab</code> đang Pending. Tìm <em>mọi</em> nguyên nhân và làm cho cả hai pod chạy, không xoá Deployment và không đặt <code>nodeName</code>.</p>
<pre><code class="language-bash">kubectl -n lab get pod -o wide
kubectl -n lab describe pod -l app=report | grep -A6 Events
# thấy: Insufficient cpu và/hoặc node(s) didn't match Pod's node affinity/selector
kubectl -n lab set resources deployment report --requests=cpu=100m,memory=64Mi
kubectl -n lab patch deployment report --type=json -p='[{"op":"remove","path":"/spec/template/spec/nodeSelector"}]'
kubectl -n lab get pod -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trước khi sửa, sự kiện nhắc cả thiếu cpu lẫn nhãn/selector (thường mỗi node chỉ in lý do lọc đầu tiên, riêng tài nguyên có thể in nhiều dòng, nên bạn có thể phải sửa lần lượt). Sau khi sửa, cột STATUS chuyển <code>Running</code>, cột NODE có tên node. <strong>Đạt khi</strong> cả hai pod Running và bạn kể được vì sao request <code>cpu=64</code> khiến pod không vừa ở node nào.</p></div>
<p>Biến thể 1: thay vì xoá <code>nodeSelector</code>, gắn nhãn cho một node (<code>kubectl label node &lt;node&gt; disk=ssd</code>) — cách nào đúng hơn tuỳ đề bài nói được đổi pod hay đổi node.</p>
<p>Biến thể 2: đề bắt một pod đơn đã chạy phải nằm ở node B bằng <code>nodeName</code>. Dựng lại manifest của pod (từ tệp gốc hoặc <code>kubectl run … --dry-run=client -o yaml</code>), thêm <code>nodeName: B</code>, rồi <code>kubectl replace --force -f pod.yaml</code>; nếu pod đang Pending và chưa có nodeName thì dùng <code>Binding</code> (mục 6). Pod Pending mà <code>describe</code> không có sự kiện nào: đọc <code>kubectl -n kube-system logs -l component=kube-scheduler</code> (mục 4).</p>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Pod Pending, bạn làm gì đầu tiên?"</strong> Mẫu: xem <code>kubectl describe pod</code> mục Events; nếu có FailedScheduling thì đọc lý do từng node (thiếu CPU/RAM, taint, nhãn); nếu không có sự kiện thì kiểm scheduler có chạy không (pod, lease) và đọc log của nó. <em>Đào sâu:</em> "Không có sự kiện nào nghĩa là gì?" — scheduler chưa thử xếp (không chạy, schedulerName lạ, SchedulingGated). <em>Lỗi hay gặp:</em> xoá pod rồi tạo lại, hoặc kết luận ngay "cụm hỏng".</li>
<li><strong>(Fresher) "Scheduler dựa vào request hay limit?"</strong> Mẫu: request; limit chỉ có tác dụng lúc chạy. <em>Đào sâu:</em> "Vì sao node đang dùng 5% mà pod vẫn Pending?" — vì sổ cộng request đã đặt vào allocatable, không đọc mức dùng thật. <em>Lỗi hay gặp:</em> nói scheduler đọc mức dùng thật.</li>
<li><strong>(1–2 năm) "Giải thích lọc và chấm điểm; làm sao dồn pod thay vì dàn đều?"</strong> Mẫu: lọc loại node không đáp ứng, chấm điểm xếp node còn lại, hoà điểm thì chọn ngẫu nhiên; đổi <code>scoringStrategy.type</code> của NodeResourcesFit sang MostAllocated qua <code>KubeSchedulerConfiguration</code> (nạp bằng <code>--config</code>). <em>Đào sâu:</em> "Sửa xong, scheduler không lên thì sao?" — pod mới Pending không có sự kiện; khôi phục manifest từ bản sao. <em>Lỗi hay gặp:</em> để tệp <code>.bak</code> trong thư mục manifests.</li>
<li><strong>(3+ năm) "Khi nào chấp nhận <code>nodeName</code> đặt tay, và nó bỏ qua những gì?"</strong> Mẫu: gần như không trong ứng dụng; scheduler không xử lý pod đã có nodeName nên bỏ qua taint NoSchedule và cordon; kubelet vẫn kiểm lúc tiếp nhận (tài nguyên, nodeSelector) và taint NoExecute vẫn đuổi pod không có toleration. <em>Đào sâu:</em> "Vì sao static pod làm điều tương tự mà vẫn ổn?" — kubelet tự quản và biết node của mình (bài 7.5). <em>Lỗi hay gặp:</em> tưởng đặt nodeName là cách "chắc chắn" hơn nodeSelector.</li>
</ol>
<h3>13. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Taint và toleration: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; affinity và trải pod theo vùng: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>; ưu tiên và chiếm chỗ: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>; static pod và DaemonSet: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>.</li>
<li>Hạn mức để một đội không ăn hết sổ: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>; thêm node khi pod Pending: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a>.</li>
<li>Pod Pending vì PVC: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>. Cây gỡ lỗi chung: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Tầng nào sai</a>.</li>
<li>Bài kế: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — Taint và toleration</a>.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-loc-cham.mjs</code> và <code>02-request-khong-phai-limit.mjs</code>; viết ra giấy vì sao <code>report-ssd</code> Pending (lý do từng node) và vì sao các nhóm của <code>gpu-job</code> cộng lại lớn hơn 4 node.</li>
<li>Sửa <code>pods-moi.yaml</code> theo mục 7 (xoá <code>web-2</code>, đổi request của <code>report-ssd</code>) rồi chạy lại; đối chiếu với dự đoán của bạn.</li>
<li>Chạy <code>03-spread-vs-binpack.mjs</code> hai lần (có và không đối số) và chép hai bảng "w1/w2".</li>
<li>Trên cụm của bạn: tạo pod xin <code>cpu=64</code>, đọc sự kiện FailedScheduling và tra từng mảnh câu bằng bảng ở mục 4. <strong>Mốc dự án 7 (phần 1):</strong> ghi một tệp <code>so-tay-pending.md</code> cho cụm LabFlow của bạn với cây hỏi mục 4.</li>
</ol><p><strong>Đạt khi:</strong> bạn nói đúng nguyên nhân của từng pod Pending trong output 01 mà không nhìn đáp án, và có một sự kiện FailedScheduling thật từ cụm của bạn đã được giải thích từng node.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scheduler (bộ lập lịch) và lease (quyền lãnh đạo)</span><span class="v">thành phần chọn node cho pod chưa có nodeName; khi chạy nhiều bản, chỉ bản giữ lease được làm việc.</span></div>
  <div class="kv"><span class="k">Feasible node (node khả thi)</span><span class="v">node còn lại sau bước lọc.</span></div>
  <div class="kv"><span class="k">Plugin / extension point (điểm mở rộng)</span><span class="v">mảnh logic cắm vào một trạm của dây chuyền lập lịch.</span></div>
  <div class="kv"><span class="k">Allocatable (phần cấp phát được)</span><span class="v">phần tài nguyên node dành cho pod sau khi trừ phần giữ cho hệ thống.</span></div>
  <div class="kv"><span class="k">Request (xin trước) / limit (trần)</span><span class="v">request dùng để xếp chỗ; limit ép lúc chạy.</span></div>
  <div class="kv"><span class="k">FailedScheduling</span><span class="v">sự kiện báo scheduler không tìm được node khả thi, kèm lý do từng node.</span></div>
  <div class="kv"><span class="k">LeastAllocated / MostAllocated</span><span class="v">hai kiểu chấm điểm: dàn đều / dồn chặt.</span></div>
  <div class="kv"><span class="k">SchedulingGated (bị chặn lập lịch) / PreEnqueue</span><span class="v">pod còn schedulingGates bị giữ ngoài hàng đợi ở điểm PreEnqueue nên scheduler chưa xét.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Scheduler lọc rồi chấm điểm node, rồi chỉ ghi <code>nodeName</code> — mọi việc còn lại là của kubelet.</li>
<li>Nó cộng <strong>request</strong> vào allocatable; limit và mức dùng thật không được đọc (pod không khai request chỉ "miễn phí" ở bước lọc).</li>
<li>Pending có ba loại: FailedScheduling (có lý do), không sự kiện (scheduler chưa thử), và đã có node (việc của kubelet).</li>
<li>Thường mỗi node được tính ở lý do lọc đầu tiên (taint đứng trước nhãn); riêng tài nguyên có thể báo nhiều dòng Insufficient; câu chữ thật phụ thuộc phiên bản.</li>
<li>Cách chấm điểm đổi được bằng <code>KubeSchedulerConfiguration</code> (nhớ <code>clientConnection.kubeconfig</code> khi dùng <code>--config</code>); sai thì pod mới Pending không sự kiện.</li>
<li><code>nodeName</code> đặt tay bỏ qua lọc/chấm của scheduler — chỉ dùng có chủ đích, không đặt trong manifest ứng dụng.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">kube-scheduler</span><span class="lc-sub">Trang chính thức: feasible node, chấm điểm, hoà điểm chọn ngẫu nhiên.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Scheduling Framework</span><span class="lc-sub">Danh sách điểm mở rộng và thứ tự của dây chuyền lập lịch.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/scheduling/config/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Scheduler Configuration</span><span class="lc-sub">Các plugin mặc định và điểm mở rộng của từng plugin.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/resource-bin-packing/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Resource Bin Packing</span><span class="lc-sub">MostAllocated, RequestedToCapacityRatio và cấu hình scoringStrategy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/scheduler-perf-tuning/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Scheduler Performance Tuning</span><span class="lc-sub">percentageOfNodesToScore cho cụm lớn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Management for Pods and Containers</span><span class="lc-sub">Request, limit và cách scheduler dùng request.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-scheduling-readiness/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Pod Scheduling Readiness</span><span class="lc-sub">schedulingGates và trạng thái SchedulingGated.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã giới thiệu scheduler ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Taints and tolerations: keeping workloads off nodes|||7.2 — Taint và toleration: đẩy workload ra khỏi node",
      slug: "cka-7-2-taint-toleration",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba hiệu ứng NoSchedule/PreferNoSchedule/NoExecute, taint của control plane, node GPU dành riêng và taint tự động khi node gặp sự cố, kèm mô phỏng chạy thật và tác vụ kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Scheduling</span>
<h2>A taint pushes pods away from a node, a toleration is the permit to come back — and neither one pulls a pod to the right node</h2>
<p class="lead">A taint (a "reserved room" sign) goes on a node; a toleration (a permit) goes on a pod. After this lesson you can tell the three effects apart, explain why the control plane runs no ordinary pods, build a GPU-only node that stray pods cannot enter, and read what happens to pods when a node dies — including how to change the default 300 seconds.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-2-taint-toleration/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-2-taint-toleration/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler and controller-manager</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3 — cordon, drain and uncordon</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — how the scheduler decides</a>: a taint is a "keep out" sign on a node, a toleration is a permit on a pod; the TaintToleration plugin sits in the filter stage; cordon really adds the taint <code>node.kubernetes.io/unschedulable:NoSchedule</code>; a silent node gets a NoExecute taint and pods are tolerated for 300 seconds before eviction. Lesson 1.4 also promised: "tuning tolerationSeconds: lesson 7.2".</p></div>
<p>The earlier lessons only <em>named</em> taints. This one opens them up: the syntax piece by piece, how the three effects differ for pods that are <em>already running</em>, the rule when a node has several taints, why a taint only <em>pushes</em> and never <em>pulls</em>, the taints the cluster adds by itself when a node has trouble, and how system pods (DaemonSets) still get into nodes that are off limits. The CKA curriculum has Workloads &amp; Scheduling (15%) and Troubleshooting (30%) — taints are one of the common causes of "Pending pod" and "evicted pod" (curriculum as read on the official page on 08/12/2026).</p>
<h3>2. One taint, one toleration: three parts and two operators</h3>
<p>Picture the building: any room (node) may carry a "reserved for the ML team" sign. An ordinary guest (pod) who sees it stays out. Only a guest holding a <em>permit</em> that matches the sign may enter. The sign is a <strong>taint</strong>; the permit is a <strong>toleration</strong>. Note that a permit only says "you may enter", never "you must enter".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Taint on the node</span><span class="lz-t">key=value:effect</span><span class="lz-d">Three parts: <code>key</code> (the sign name, for example <code>dedicated</code>), <code>value</code> (may be empty) and <code>effect</code> (NoSchedule, PreferNoSchedule or NoExecute).</span></div>
  <div class="lz-step"><span class="lz-k">Toleration on the pod</span><span class="lz-t">spec.tolerations[]</span><span class="lz-d">Each entry has <code>key</code>, <code>operator</code>, <code>value</code>, <code>effect</code> and (NoExecute only) <code>tolerationSeconds</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Matching</span><span class="lz-t">operator Equal or Exists</span><span class="lz-d">Equal (the default): key and value must be equal. Exists: only the key must be present, write NO value.</span></div>
  <div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">taint ignored or still in force</span><span class="lz-d">A taint with a matching toleration no longer affects this pod; the remaining taints apply their effect.</span></div>
</div>
<p>Three special rules read from the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a> page (read on 10/12/2026 through a web-reading tool — a summary, so compare with the original page): (1) an empty <code>operator</code> means <code>Equal</code>; (2) an empty <code>key</code> requires <code>operator: Exists</code> and matches every key and value — "tolerate everything"; (3) an empty <code>effect</code> matches every effect of that key. (The page also mentions numeric comparison operators Gt/Lt, described as an experimental feature, off by default, when it was read — this lesson does not use them; read the release page of the version you run.)</p>
<p>The program <code>01-khop.mjs</code> below reads the file <code>khop-toleration.yaml</code> itself (one taint, nine differently written tolerations) and asks each one "does it match?". It is a <em>simulation</em>: it keeps the three rules above and ignores Gt/Lt and <code>tolerationSeconds</code>:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/01-khop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: so key / operator (Equal, Exists) / value / effect. Bỏ qua: Gt/Lt (thử nghiệm), tolerationSeconds.

taint trên node: dedicated=gpu:NoSchedule

KHỚP    khớp đủ ba phần (Equal)  {"key":"dedicated","operator":"Equal","value":"gpu","effect":"NoSchedule"}
KHỚP    Exists, chỉ ghi key và effect  {"key":"dedicated","operator":"Exists","effect":"NoSchedule"}
KHỚP    Exists, không ghi effect  {"key":"dedicated","operator":"Exists"}
KHỚP    bỏ operator (mặc định Equal) + value + effect  {"key":"dedicated","value":"gpu","effect":"NoSchedule"}
KHỚP    Exists không ghi gì cả (dung thứ MỌI taint)  {"operator":"Exists"}
KHÔNG    sai value (GPU in hoa)  {"key":"dedicated","operator":"Equal","value":"GPU","effect":"NoSchedule"}
KHÔNG    sai effect (NoExecute thay NoSchedule)  {"key":"dedicated","operator":"Equal","value":"gpu","effect":"NoExecute"}
KHÔNG    sai key (dedicate, thiếu d)  {"key":"dedicate","operator":"Equal","value":"gpu","effect":"NoSchedule"}
KHÔNG    Equal nhưng quên value  {"key":"dedicated","operator":"Equal","effect":"NoSchedule"}</div>
<p>Read the last four NO lines carefully: wrong case in the value, wrong effect, one missing letter in the key — and "Equal but forgot the value" (the taint has value <code>gpu</code>; an Equal toleration with no value means an empty value ≠ <code>gpu</code>, no match). These are the most common typos: the pod stays Pending while both sides look "almost the same" to the eye.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one wrong character in a toleration.</strong> The cluster never warns "no node uses this key". A wrong toleration is simply filtered like a missing permit, and you get <code>untolerated taint</code> in the FailedScheduling event (lesson 7.1). How to avoid it: copy the exact string from <code>kubectl describe node &lt;name&gt; | grep Taints</code> instead of retyping; use <code>operator: Exists</code> when you only need "any node with this sign", whatever the value.</p></div>
<h3>3. Three effects — and what happens to pods that are ALREADY running</h3>
<p>The most common mix-up: the effects differ in whether they act on <em>new</em> pods or on <em>running</em> pods.</p>
<table><thead><tr><th>Effect</th><th>New pod without a toleration</th><th>RUNNING pod without a toleration</th><th>Picture</th></tr></thead><tbody>
<tr><td><code>NoSchedule</code></td><td>Cannot be placed on the node</td><td><strong>Left alone</strong> — keeps running</td><td>A "no entry" sign at the door; whoever already sits in the room stays</td></tr>
<tr><td><code>PreferNoSchedule</code></td><td>The scheduler <em>tries</em> to avoid the node but still places the pod if nothing else is free</td><td>Left alone</td><td>A "please do not enter if another room is free" sign — soft, no guarantee</td></tr>
<tr><td><code>NoExecute</code></td><td>Cannot be placed on the node</td><td><strong>Evicted</strong> immediately (or after <code>tolerationSeconds</code> if a toleration carries a deadline)</td><td>A "room closed" sign: guests inside must leave unless they hold a permit — and a permit can carry an expiry time</td></tr>
</tbody></table>
<p>According to the docs page: a pod with a NoExecute toleration and <em>no</em> <code>tolerationSeconds</code> stays forever; with one it stays that many seconds and is then evicted; if the taint is removed before the deadline the pod is not evicted. Who evicts: the page says that since Kubernetes 1.29 this implementation was moved into a separate component, the <code>taint-eviction-controller</code> (another sentence on the same page still says "node lifecycle controller" — two names for the same eviction work, so when debugging search the logs for both).</p>
<p>The program <code>04-noexecute.mjs</code> reads <code>pods-dang-chay.yaml</code> (five pods running on node <code>w2</code>) and tries three scenarios. A and B are about effects; C is kept for section 6. <strong>This is a simulation using "simulated seconds"</strong>, not a real clock and no real kube-controller-manager:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/04-noexecute.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: NoExecute đuổi pod đang chạy; tolerationSeconds; thiếu tolerationSeconds = ở lại mãi; nhiều taint → lấy hạn nhỏ nhất.
Bỏ qua: đồng hồ thật, node controller thật, hàng đợi đuổi. Mọi con số giây là GIÂY MÔ PHỎNG theo tệp pods-dang-chay.yaml.
Pod chưa có toleration cho not-ready/unreachable được thêm sẵn 300 giây (theo trang) — kịch bản C in (+300s mặc định).

A. Thêm taint NoSchedule vào w2 (pod đang chạy KHÔNG bị đuổi)
  web-1                ở lại (NoSchedule chỉ chặn pod MỚI)
  api-failover-nhanh   ở lại (NoSchedule chỉ chặn pod MỚI)
  batch-bao-tri-60s    ở lại (NoSchedule chỉ chặn pod MỚI)
  giu-lai-mai          ở lại (NoSchedule chỉ chặn pod MỚI)
  tay-dat-w2           ở lại (NoSchedule chỉ chặn pod MỚI)

B. Thêm taint maintenance=dec:NoExecute vào w2
  web-1                bị đuổi NGAY
  api-failover-nhanh   bị đuổi NGAY
  batch-bao-tri-60s    bị đuổi sau 60 giây
  giu-lai-mai          ở lại mãi
  tay-dat-w2           bị đuổi NGAY

C. Node w2 mất liên lạc: taint node.kubernetes.io/unreachable:NoExecute
  web-1                bị đuổi sau 300 giây (+300s mặc định)
  api-failover-nhanh   bị đuổi sau 30 giây
  batch-bao-tri-60s    bị đuổi sau 300 giây (+300s mặc định)
  giu-lai-mai          ở lại mãi
  tay-dat-w2           bị đuổi sau 300 giây (+300s mặc định)
</div>
<p>Compare with the YAML: in scenario A (NoSchedule) no pod moves. In scenario B (NoExecute, key <code>maintenance</code>): <code>web-1</code> has no permit and goes at once; <code>api-failover-nhanh</code> only holds permits for <em>node failure</em> (other keys), so it also goes at once; <code>batch-bao-tri-60s</code> holds a permit for the right key with <code>tolerationSeconds: 60</code>, so it gets 60 seconds to wrap up; <code>giu-lai-mai</code> carries a key-less <code>operator: Exists</code> toleration (tolerate everything, no deadline) so it stays forever. And <code>tay-dat-w2</code> — a pod with <code>nodeName: w2</code> written by hand, bypassing the scheduler as lesson 7.1 explained — is still evicted: <strong>NoExecute is not a scheduler filter but a rule applied to pods already on the node</strong>, so <code>nodeName</code> cannot save it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "NoSchedule is set, yet the old pods are still there".</strong> You put <code>dedicated=gpu:NoSchedule</code> on a node that already runs web pods and assume the node is now "clean". It is not: NoSchedule blocks only <em>new</em> pods. To clear a node, either add NoExecute (ordinary pods are evicted — and you must understand the consequences) or use <code>drain</code> (lesson 3.3) — the standard way for maintenance, because drain goes through the Eviction path that the drain docs describe as honouring PodDisruptionBudget. The taint page does not say that NoExecute honours PodDisruptionBudget — do not assume it; test on a kind cluster before doing it on a real one.</p></div>
<h3>4. A node with several taints: drop the matched ones, the rest decide</h3>
<p>A node can carry many taints and a pod many tolerations. According to the docs page, the filter works like this: <em>start with all the node's taints, drop the ones for which the pod has a matching toleration; apply the effect of the remaining ones</em>. The page's own example: a node has three taints <code>key1=value1:NoSchedule</code>, <code>key1=value1:NoExecute</code>, <code>key2=value2:NoSchedule</code>; the pod has two tolerations matching the first two. The third taint has no permit, so the pod <strong>cannot be placed</strong> on that node — yet if the pod was <em>already running</em> there before the third taint appeared, it keeps running (the third taint is only NoSchedule).</p>
<table><thead><tr><th>Remaining untolerated taint</th><th>Consequence for the pod</th></tr></thead><tbody>
<tr><td>At least one NoSchedule</td><td>New pods are filtered out of the node (event: <code>untolerated taint(s)</code>)</td></tr>
<tr><td>At least one NoExecute</td><td>Running pods are evicted; new pods are filtered out</td></tr>
<tr><td>Only PreferNoSchedule left</td><td>The node still passes the filter but loses points when scoring (the TaintToleration plugin has both Filter and Score — lesson 7.1)</td></tr>
<tr><td>No taint left</td><td>Taints have no effect</td></tr>
</tbody></table>
<p>For NoExecute with several taints the timing rule is: a pod with a NoExecute toleration carrying <code>tolerationSeconds</code> stays that many more seconds. The lesson's simulation takes the <em>smallest deadline</em> among matching tolerations when several NoExecute taints apply at once, and treats "no <code>tolerationSeconds</code>" as infinite — I took this rule from how the source code is usually described; the docs page does not spell out several simultaneous NoExecute taints (see "Not sure" in the lesson notes). Do not rely on it for a real cluster without testing.</p>
<h3>5. The control plane taint: why your pods do not run there</h3>
<p>When <code>kubeadm init</code> runs, the <code>mark-control-plane</code> phase (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) puts a label and a taint with the same key <code>node-role.kubernetes.io/control-plane</code> on the control plane node, effect <code>NoSchedule</code>. That is why lesson 1.4 saw "the control plane usually has no application pods": the scheduler filters it out because ordinary pods hold no permit. In the lesson's simulation, node <code>cp1</code> in <code>nodes.yaml</code> carries exactly this taint (a similar example appeared in lesson 7.1; here we reuse it in section 6).</p>
<p>Who still gets in? System pods that must be on every node (the CNI network agent, kube-proxy) carry suitable tolerations — that is why <code>kubectl get pods -A -o wide</code> shows them on the control plane too. The control plane's own static pods (apiserver, etcd…) are run by the kubelet from the manifest directory and never go through the scheduler (lesson 7.5).</p>
<p>A single-node cluster (a learning box, a throwaway CI)? The kubeadm docs have a "Control plane node isolation" section showing how to remove the taint so ordinary pods can run on the control plane: <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code> (the trailing <code>-</code> means <em>remove</em>). Do this only on test machines. On a real cluster, mixing application pods into the control plane means one memory-hungry pod can slow etcd or the apiserver — a whole-cluster incident, not just an application one.</p>
<p><strong>The renamed label and taint link.</strong> According to the k8s.af catalogue, Reddit's "Pi-Day" incident (14/03/2023) happened when they upgraded a cluster 1.23 → 1.24: the label <code>node-role.kubernetes.io/master</code> was gone, so network configuration relying on that label picked the wrong nodes — as lesson 2.2 told, the bug was not in the scheduler. The lesson for this topic is an inference, not part of the incident story: taints and tolerations also select nodes <em>by key name</em>, so renaming a key silently changes behaviour as well. Before each upgrade (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>), search every toleration and nodeSelector in your manifests and Helm charts that mentions the <code>master</code> key or any other old key, and compare against the release notes.</p>
<h3>6. A GPU-only node: a taint only PUSHES, to PULL you also need a label</h3>
<p>Scenario: the company has one expensive node with a GPU. You want (a) ordinary pods <em>not</em> to take its room and (b) the model-training pod to run <em>only</em> there. Many people think one taint is enough. It is not: a taint delivers (a), but (b) needs the other half. The docs say so directly: to force pods onto dedicated nodes, <em>label</em> those nodes and use node affinity/nodeSelector (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>). The page also notes that for special hardware you should use an extended resource (like <code>nvidia.com/gpu</code>, declared by the vendor's device plugin) together with the <code>ExtendedResourceToleration</code> admission controller, which automatically adds the right toleration to pods that request that resource. This lesson imitates a GPU node with a label + taint because a kind cluster has no real GPU.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Label</span><span class="lz-t">hardware=gpu</span><span class="lz-d">The label is a "signpost": pods use nodeSelector to <em>choose</em> this node.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Taint</span><span class="lz-t">dedicated=gpu:NoSchedule</span><span class="lz-d">The taint is a "keep out" sign: ordinary pods are <em>pushed</em> away.</span></div>
  <div class="lz-step"><span class="lz-k">3 · GPU pod</span><span class="lz-t">nodeSelector + toleration</span><span class="lz-d">It holds a permit (to pass the sign) and a signpost (to pick the right room).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Stray pod</span><span class="lz-t">no permit, no label</span><span class="lz-d">Cannot enter the GPU node; runs on an ordinary node.</span></div>
</div>
<p>The training pod's manifest — the file <code>gpu-trainer.yaml</code> (the skeleton was generated by <code>kubectl create deployment … --dry-run=client -o yaml</code> in demo 05 below; I added <code>nodeSelector</code>, <code>tolerations</code> and <code>command</code>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: gpu-trainer
  name: gpu-trainer
spec:
  replicas: 1
  selector:
    matchLabels:
      app: gpu-trainer
  template:
    metadata:
      labels:
        app: gpu-trainer
    spec:
      nodeSelector:
        hardware: gpu
      tolerations:
        - key: dedicated
          operator: Equal
          value: gpu
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p>Commands to label, taint and untaint, for the learner (the syntax is in <code>kubectl taint --help</code>, printed for real in demo 05):</p>
<pre><code class="language-bash">kubectl get nodes                                         # pick a worker name, for example labflow-worker
kubectl label nodes labflow-worker hardware=gpu
kubectl taint nodes labflow-worker dedicated=gpu:NoSchedule
kubectl describe node labflow-worker | grep -A1 Taints
kubectl apply -f gpu-trainer.yaml
kubectl create deployment web --image=nginx:1.27 --replicas=4
kubectl get pods -o wide                                  # look at the NODE column
kubectl taint nodes labflow-worker dedicated=gpu:NoSchedule-   # remove when done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>describe node</code> prints the line <code>Taints: dedicated=gpu:NoSchedule</code>; the pod <code>gpu-trainer-…</code> has NODE <code>labflow-worker</code>; the four <code>web-…</code> pods are all on another node (the control plane has its own taint, so they sit on the other worker). After the untaint command (with the <code>-</code>), the Taints line for that node becomes <code>&lt;none&gt;</code>. <strong>Done when:</strong> no <code>web-…</code> pod is on the GPU node and the GPU pod is in the right place.</p></div>
<p>Now watch <em>push without pull</em> in a simulation. <code>02-xep-cho.mjs</code> reads <code>nodes.yaml</code> (five nodes: <code>cp1</code> with the control plane taint, <code>g1</code> GPU, <code>s1</code> a "cheap" node with the soft taint <code>PreferNoSchedule</code>, ordinary <code>w1</code> and <code>w2</code>) and <code>pods-moi.yaml</code> (nine pods), then filters and scores by the rules of sections 3–4. <strong>Simulation</strong>: score = 3 × taint score + LeastAllocated score; the factor 3 is only illustrative, not the real scheduler's weight; ties go to the smaller name; every other scoring plugin is ignored:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/02-xep-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: lọc taint NoSchedule/NoExecute; PreferNoSchedule chỉ trừ điểm; nodeSelector; request cpu so với allocatable.
Bỏ qua: affinity, topology spread, các plugin chấm điểm khác; hoà điểm chọn theo tên (scheduler thật chọn ngẫu nhiên).
Điểm = 3 × điểm taint (0..100) + điểm LeastAllocated (0..100); trọng số 3 chỉ để minh hoạ, không phải số của scheduler thật.

node cp1: cpu=2 taints=[node-role.kubernetes.io/control-plane:NoSchedule] labels={"node-role.kubernetes.io/control-plane":""}
node g1: cpu=4 taints=[dedicated=gpu:NoSchedule] labels={"hardware":"gpu"}
node s1: cpu=2 taints=[cost=spot:PreferNoSchedule] labels={"cost":"spot"}
node w1: cpu=2 taints=[] labels={}
node w2: cpu=2 taints=[] labels={}

web-1                      → w1   (qua lọc: s1,w1,w2; điểm: w1=350 w2=350 s1=50)
trainer-du-bo-doi          → g1   (qua lọc: g1; điểm: g1=325)
trainer-chi-co-toleration  → w2   (qua lọc: g1,s1,w1,w2; điểm: w2=350 g1=300 w1=300 s1=50)
batch-spot                 → s1   (qua lọc: s1,w1,w2; điểm: s1=350 w1=300 w2=300)
web-2                      → w1   (qua lọc: s1,w1,w2; điểm: w1=300 w2=300 s1=0)
web-3                      → w2   (qua lọc: s1,w2; điểm: w2=300 s1=0)
web-4                      → s1   (qua lọc: s1; điểm: s1=0)
web-5                      Pending — 0/5 nodes are available: 2 node(s) had untolerated taint(s), 3 Insufficient cpu.
tim-gpu-khong-giay-phep    Pending — 0/5 nodes are available: 2 node(s) had untolerated taint(s), 3 node(s) didn't match Pod's node affinity/selector.

cpu đã đặt: cp1=0 g1=3 s1=2 w1=2 w2=2</div>
<p>Line by line:</p>
<ul>
<li><code>trainer-du-bo-doi</code> (label + toleration): only <code>g1</code> passes — as intended.</li>
<li><code>trainer-chi-co-toleration</code> (toleration only, no nodeSelector): <strong>passes the filter on all four nodes</strong> and wins at <code>w2</code> — a training pod on an ordinary node, because by then <code>g1</code> had used 3 of its 4 CPUs. A permit only <em>allows</em>, it does not <em>pull</em>.</li>
<li><code>batch-spot</code> carries a toleration for the soft taint <code>cost=spot:PreferNoSchedule</code>: it passes at <code>s1</code> without losing points. For the <code>web-</code> pods, <code>s1</code> always has the lower taint score (<code>s1=50</code>, <code>s1=0</code> in the score list): the scheduler avoids it <em>as long as other nodes exist</em>. By <code>web-4</code>, <code>w1</code> and <code>w2</code> are full, so the pod is still placed on <code>s1</code> — which is what "soft" means.</li>
<li><code>web-5</code>: Pending because, after the two tainted nodes are filtered (<code>2 node(s) had untolerated taint(s)</code>), the remaining three are out of CPU. A taint is not the only culprit; read every group as lesson 7.1 taught.</li>
<li><code>tim-gpu-khong-giay-phep</code> has the label that points at the GPU node but no permit: two groups of reasons — <code>cp1</code> and <code>g1</code> fail on taints (taints come before labels in the filter order, as 7.1 said), the other three fail on the label.</li>
</ul>
<p>What about system pods? A DaemonSet that wants a pod on every node must be tolerated through the taints. According to the docs page, the DaemonSet controller automatically adds to all its pods NoSchedule tolerations for <code>node.kubernetes.io/memory-pressure</code>, <code>disk-pressure</code>, <code>pid-pressure</code>, <code>unschedulable</code> (and <code>network-unavailable</code> when the pod uses the node's network), plus two NoExecute tolerations for <code>not-ready</code> and <code>unreachable</code> with no deadline — so DaemonSet pods are not evicted because of node trouble. But it does <strong>not</strong> add tolerations for taints you set, like <code>dedicated</code> or the control plane taint. <code>03-daemonset.mjs</code> reads <code>daemonset-node-exporter.yaml</code> (two DaemonSets: one declares no tolerations, the other declares two, for the control plane and <code>dedicated</code>):</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/03-daemonset.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: toleration DaemonSet tự thêm + toleration tự khai; node có taint chưa dung thứ thì KHÔNG có pod.
Bỏ qua: nodeSelector/affinity của DaemonSet, toleration network-unavailable (chỉ cho hostNetwork).

node-exporter: có pod trên [s1, w1, w2]
               không có pod trên [cp1 (taint node-role.kubernetes.io/control-plane), g1 (taint dedicated)]
log-agent: có pod trên [cp1, g1, s1, w1, w2]
           không có pod trên []</div>
<p>Meaning: <code>node-exporter</code> (CPU and RAM metrics) will <em>not run</em> on the control plane and the GPU node — a silent monitoring gap; to see them, add tolerations as <code>log-agent</code> does (or <code>operator: Exists</code> when you really want "everywhere"). DaemonSet details are in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a GPU node nobody monitors or logs.</strong> The taint locks the node; a DaemonSet without tolerations means the log and monitoring agents do not run on the GPU node, so the incident hits the most expensive node and nobody can see it. When you add a new taint to a group of nodes, list every DaemonSet (<code>kubectl get ds -A</code>) and decide for each one whether it needs a toleration.</p></div>
<h3>7. Automatic taints when a node has trouble — and how to change the 300 seconds</h3>
<p>You do not have to add every taint yourself. According to the docs page, the node controller adds taints automatically when a node has an abnormal condition, and <em>the scheduler checks taints, not node conditions</em> — so every "do not place pods on a sick node" mechanism goes through taints:</p>
<table><thead><tr><th>Taint (key)</th><th>When it appears</th><th>Effect (as the docs describe)</th></tr></thead><tbody>
<tr><td><code>node.kubernetes.io/not-ready</code></td><td>The node condition Ready is False</td><td>NoExecute</td></tr>
<tr><td><code>node.kubernetes.io/unreachable</code></td><td>Ready is Unknown: the control plane hears nothing from the kubelet</td><td>NoExecute</td></tr>
<tr><td><code>node.kubernetes.io/memory-pressure</code>, <code>disk-pressure</code>, <code>pid-pressure</code></td><td>The kubelet detects low memory, disk or PIDs</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/network-unavailable</code></td><td>The node has not finished network setup (cloud-provider dependent)</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/unschedulable</code></td><td>The node is cordoned (lesson 3.3)</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/out-of-service</code></td><td>The administrator adds it BY HAND to say "this node is truly shut down" (the reference page describes pods without a matching toleration being force-deleted)</td><td>NoExecute (per the example on the reference page)</td></tr>
<tr><td><code>node.cloudprovider.kubernetes.io/uninitialized</code></td><td>A newly created node that the cloud provider has not finished initialising</td><td>NoSchedule (per the example on the reference page)</td></tr>
</tbody></table>
<p>An honest note: the docs page says plainly that the NoExecute effect is added by default for <code>not-ready</code> and <code>unreachable</code>, and that condition taints use NoSchedule; the effect of the other rows comes from the examples on the reference page <code>labels-annotations-taints</code> (read on 10/12/2026, a summary). Run <code>describe node</code> on your cluster in the practice to see the real taints (one node may carry several taints with the same key and different effects). To list the taints of the <em>whole cluster</em> in one command instead of running <code>describe node</code> node by node: <code>kubectl get nodes -o custom-columns='NAME:.metadata.name,TAINTS:.spec.taints[*].key'</code> (the TAINTS column shows keys only, and a node without taints shows <code>&lt;none&gt;</code>; use <code>describe node</code> when you need the value and effect).</p>
<p><strong>Important:</strong> the <code>memory-pressure</code> taint only stops <em>new</em> pods. <em>Evicting</em> pods when a node is short of memory or disk is done by the kubelet itself against thresholds — "node-pressure eviction" — the subject of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>, not of the NoExecute taint.</p>
<p>Lesson 1.4 already did the sum: about 50 seconds of waiting (the default that lesson states) plus 300 seconds of tolerance ≈ 6 minutes from the node dying to the pod being evicted. Where does 300 come from? According to the docs page, Kubernetes automatically adds to pods tolerations for <code>node.kubernetes.io/not-ready</code> and <code>unreachable</code> with <code>tolerationSeconds=300</code>, <em>unless you or a controller set those two tolerations explicitly</em>. The mechanism: an admission controller does this (usually named <code>DefaultTolerationSeconds</code> — check the Admission Controllers Reference page), writing straight into <code>spec.tolerations</code> when the pod is created; that is why <code>kubectl get pod -o yaml</code> shows two tolerations you never declared. So you change it the same way: declare them in the pod. An excerpt from <code>pods-dang-chay.yaml</code> (the pod <code>api-failover-nhanh</code>):</p>
<pre><code class="language-yaml">  tolerations:
    - key: node.kubernetes.io/unreachable
      operator: Exists
      effect: NoExecute
      tolerationSeconds: 30
    - key: node.kubernetes.io/not-ready
      operator: Exists
      effect: NoExecute
      tolerationSeconds: 30</code></pre>
<p>Put it into the Deployment's <code>spec.template.spec.tolerations</code> and the whole team of pods gets 30 seconds instead of 300. Scenario C of demo 04 (printed in section 3) shows: <code>web-1</code> (declares nothing) leaves after 300 simulated seconds, <code>api-failover-nhanh</code> after 30, and <code>giu-lai-mai</code> (a key-less Exists toleration, no deadline) stays forever — such a pod on a dead node stays stuck as a false "Running" until you step in.</p>
<p><strong>Choosing the number of seconds</strong> is a trade-off with no universal answer: too short and a brief network blip (the node is still alive) evicts pods and restarts them elsewhere — a "storm" of pod moves; too long and the service is down for minutes. Stateful applications (a database on a locally attached disk) should not move hastily at all: two copies running over the same data is worse than a few minutes of waiting — the topic of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> on NotReady nodes and of the <a href="/courses/distributed-systems">distributed-systems</a> course (to be learned in depth there).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">The node stops reporting</span><span class="lz-d">The kubelet dies, the network breaks or the machine powers off — the control plane does not know yet.</span></div>
  <div class="lz-step"><span class="lz-k">after the wait threshold</span><span class="lz-t">Ready condition = Unknown</span><span class="lz-d">Lesson 1.4 gave a default of about 50 seconds.</span></div>
  <div class="lz-step"><span class="lz-k">right after</span><span class="lz-t">The unreachable taint is added</span><span class="lz-d">Pods without their own permit already carry the extra 300-second toleration.</span></div>
  <div class="lz-step"><span class="lz-k">pod deadline passes</span><span class="lz-t">Pods are evicted</span><span class="lz-d">The pod is removed from the books; the ReplicaSet creates a replacement; the scheduler places it on another node.</span></div>
</div>
<h3>8. Run it step by step</h3>
<p><strong>Three kinds of content in this lesson, do not mix them up:</strong> (a) <em>really run on the authoring machine</em>: demo <code>05</code> (the kubectl client: version, the examples of <code>kubectl taint --help</code>, generating a Deployment skeleton) and <code>07</code> (js-yaml re-reading every YAML file); (b) <em>Node simulations</em> reading the lesson's own YAML files: <code>01</code>, <code>02</code>, <code>03</code>, <code>04</code>, <code>06</code> — each prints the line "MÔ PHỎNG (không phải Kubernetes thật)" ("SIMULATION (not real Kubernetes)") and says what it keeps and ignores; (c) <em>commands for your cluster</em>, with a "Not run in this lesson" box. The demos do not measure time, so your machine gives the same results (measured on the authoring machine: macOS arm64, Node 26.8.1).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Get the demo folder</div><div class="lz-nsub">Needs Node 22+. The folder <code>chay/cka-7-2-taint-toleration/</code> holds <code>lib.mjs</code> (the simulation rules) and the YAML files; <code>js-yaml</code> is already in the course project's <code>node_modules</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Run six simulations and one kubectl demo</div><div class="lz-nsub"><code>01-khop</code>, <code>02-xep-cho</code>, <code>03-daemonset</code>, <code>04-noexecute</code>, <code>05-kubectl.sh</code> (bash), <code>06-bai-tap</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Edit a file, run again</div><div class="lz-nsub">In <code>pods-dang-chay.yaml</code>, change <code>tolerationSeconds</code> of <code>api-failover-nhanh</code> from 30 to 120 and run <code>04</code> again: in scenario C that pod now leaves after 120 seconds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Re-read the YAML</div><div class="lz-nsub"><code>node chay/cka-7-2-taint-toleration/07-doc-yaml.mjs</code> — proof that every YAML file in the lesson parses (no indentation errors).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">On your cluster</div><div class="lz-nsub">Section 6 (label + taint + GPU pod) and the practice at the end, each with "should see" and "Done when".</div></div></div>
</div>
<div class="out">bai-tap-nodes.yaml: Node/cp1, Node/w1, Node/w2
daemonset-node-exporter.yaml: DaemonSet/node-exporter, DaemonSet/log-agent
gpu-trainer.yaml: Deployment/gpu-trainer
khop-toleration.yaml: dữ liệu (không phải đối tượng Kubernetes)
loi-giai-pod.yaml: Pod/ml-job
nodes.yaml: Node/cp1, Node/g1, Node/s1, Node/w1, Node/w2
pod-chi-selector.yaml: Pod/ml-job-chi-selector
pod-chi-toleration.yaml: Pod/ml-job-chi-toleration
pod-thuong.yaml: Pod/web-thuong
pods-dang-chay.yaml: Pod/web-1, Pod/api-failover-nhanh, Pod/batch-bao-tri-60s, Pod/giu-lai-mai, Pod/tay-dat-w2
pods-moi.yaml: Pod/web-1, Pod/trainer-du-bo-doi, Pod/trainer-chi-co-toleration, Pod/batch-spot, Pod/web-2, Pod/web-3, Pod/web-4, Pod/web-5, Pod/tim-gpu-khong-giay-phep</div>
<p>Demo 05 is the <strong>real kubectl client</strong> (no cluster needed; <code>KUBECONFIG</code> points to a file that does not exist so your own configuration is not touched). It prints the client version, the examples of <code>kubectl taint --help</code> and a Deployment skeleton — the very skeleton to which section 6 adds <code>nodeSelector</code> and <code>tolerations</code>:</p>
<pre><code class="language-bash">bash chay/cka-7-2-taint-toleration/05-kubectl.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl taint --help   (chỉ các dòng ví dụ)
Examples:
  # Update node 'foo' with a taint with key 'dedicated' and value 'special-user' and effect 'NoSchedule'
  # If a taint with that key and effect already exists, its value is replaced as specified
  kubectl taint nodes foo dedicated=special-user:NoSchedule
  
  # Remove from node 'foo' the taint with key 'dedicated' and effect 'NoSchedule' if one exists
  kubectl taint nodes foo dedicated:NoSchedule-
  
  # Remove from node 'foo' all the taints with key 'dedicated'
  kubectl taint nodes foo dedicated-
  
  # Add a taint with key 'dedicated' on nodes having label myLabel=X
  kubectl taint node -l myLabel=X  dedicated=foo:PreferNoSchedule
  
  # Add to node 'foo' a taint with key 'bar' and no value
  kubectl taint nodes foo bar:NoSchedule


$ kubectl create deployment gpu-trainer --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: gpu-trainer
  name: gpu-trainer
spec:
  replicas: 1
  selector:
    matchLabels:
      app: gpu-trainer
  strategy: {}
  template:
    metadata:
      labels:
        app: gpu-trainer
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}</div>
<p>A "dead node" experiment on a kind cluster, for the learner (stopping the Docker container that plays the node — a convenient way to imitate a network or machine failure; kind container names are <code>&lt;cluster name&gt;-worker</code>, and the lesson-0.1 cluster is named <code>labflow</code>):</p>
<pre><code class="language-bash">kubectl create deployment web --image=nginx:1.27 --replicas=4
kubectl get pods -o wide                         # note which pods are on labflow-worker
docker stop labflow-worker                       # "kill" the node
kubectl get nodes -w                             # wait for STATUS to become NotReady (Ctrl+C to leave)
kubectl get nodes -o custom-columns='NAME:.metadata.name,TAINTS:.spec.taints[*].key'   # taints of the whole cluster
kubectl describe node labflow-worker | grep -A3 Taints
kubectl get pods -o wide -w                      # watch the replacement pods appear
docker start labflow-worker                      # bring the node back</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a while the node STATUS becomes <code>NotReady</code>; <code>describe node</code> has a <code>Taints:</code> line containing the key <code>node.kubernetes.io/unreachable</code> (or <code>not-ready</code>, depending on how the node died — per the docs with a NoExecute effect). The pods on that node are not evicted at once: only after the tolerance period (300 seconds by default per the docs) do replacement pods appear on the other node. After <code>docker start</code> the node returns to Ready and the taint disappears. <strong>Done when:</strong> you saw the automatic taint in <code>describe node</code> and measured with your own clock the time from NotReady to the replacement pod being created (the result of one run — it depends on your cluster).</p></div>
<div class="callout danger"><p>Only <code>docker stop</code> the node container of the <em>lab</em> kind cluster — do not touch real application containers. On a machine that also hosts something real, check <code>docker ps</code> before typing any stop command.</p></div>
<h3>9. How it breaks — incidents and the attacker's corner</h3>
<ul>
<li><strong>The "tolerate everything" permit abused.</strong> A pod with <code>tolerations: [{operator: Exists}]</code> (like <code>giu-lai-mai</code> in section 3) can enter <em>every</em> node: the control plane, expensive GPU nodes, nodes reserved for databases. An attacker — or a colleague who copied YAML from the internet — with the right to create pods in a namespace can use it to seize expensive nodes (paying for GPU time) or to put a harmful pod next to control plane components. Prevention: RBAC limiting who may create pods (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>); an admission policy that forbids a key-less <code>Exists</code> toleration in ordinary namespaces (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> — ValidatingAdmissionPolicy); and Kubernetes also has a dedicated admission controller for this, <code>PodTolerationRestriction</code> — check the Admission Controllers Reference page for your version before using it.</li>
<li><strong>Removing the control plane taint by mistake.</strong> The command <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code> is fine for a single-node cluster, but typed on a real cluster it can let every application pod flood the control plane. Prevention: lock your kubectl context (lesson 0.1), read <code>kubectl config current-context</code> before any modifying command, and keep taint configuration in files (section 11) instead of typing it by hand.</li>
<li><strong>A NoExecute taint put on by mistake.</strong> <code>kubectl taint nodes -l …</code> selects by label; if the label is too broad, NoExecute evicts pods from many nodes at once (section 3: no permit means leaving at once). Prevention: run the label selection first as <code>kubectl get nodes -l …</code> to see the list; for maintenance use drain (lesson 3.3), not NoExecute.</li>
<li><strong>A maintenance taint left behind.</strong> Lesson 3.3 warned already: a node returned with a stray taint leaves pods unplaceable or misplaced. Prevention: the after-maintenance checklist has a line "describe node → Taints", and an alert for nodes carrying custom taints for too long.</li>
<li><strong>A key renamed between versions</strong> — see Reddit in section 5: configuration that selects nodes by the old key name silently stops matching.</li>
</ul>
<div class="callout danger"><p>Taints and tolerations are <strong>not a security boundary</strong>. They are only instructions for the scheduler. If an attacker's pod already runs with high privileges (for example a hand-written <code>nodeName</code>, or the right to edit a Deployment), a NoSchedule taint does not stop it; the real boundaries are RBAC, admission and node isolation (the <code>cloud-container-security</code> course, to be learned in depth there).</p></div>
<h3>10. For cuongthai.com: how it is done today, and when this is worth it</h3>
<p>cuongthai.com runs on <strong>one</strong> VPS with Docker Compose: there is just one "node", so there is no "this node is for that job". Taints and tolerations have no place there — and that is correct.</p>
<p>But the <em>idea</em> is already there, done by discipline rather than by a mechanism. According to the site's own operations notes: building images on the VPS was once killed by the operating system for lack of RAM (exit 137) when builds ran in parallel, and the build cache once swelled to 7.6 GB on the very disk that holds PostgreSQL. The fix was to build at the home machine and have the VPS only pull the image and swap containers. That is a "taint in words": the VPS is a node <em>reserved for serving users</em>, and builds are a kind of pod that is "kept out" of it. What is missing: nothing <em>enforces</em> it — one day anyone running a build on the VPS meets nothing but habit and the <code>deploy-nha.sh</code> script. On Kubernetes you put on <code>NoSchedule</code> and the system enforces it.</p>
<p><strong>When is a taint worth it?</strong> When the cluster has at least two kinds of nodes that differ in function or price (GPU nodes, cheap spot nodes that can be reclaimed, nodes with fast disks for databases, a team's own nodes), or several teams share it and some nodes need protecting. Three identical nodes for one application do not need it — kubeadm's default (the control plane taint) is enough.</p>
<h3>11. How it is done at work</h3>
<ul>
<li><strong>Taints from the moment a node is born.</strong> Adding a taint by hand after a node has joined leaves a gap: pods can rush in before the sign is hung. So self-hosted clusters use <code>nodeRegistration.taints</code> in the kubeadm configuration file for <code>InitConfiguration</code>/<code>JoinConfiguration</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) or the kubelet flag <code>--register-with-taints</code>, so the node registers with the taint immediately; that file lives in Git with the cluster configuration. Managed clusters (EKS/GKE/AKS) usually let you declare labels and taints at the node group/node pool level, so every new node added by the autoscaler has them from the start — check your provider's documentation.</li>
<li><strong>A key naming convention</strong> written into internal docs: for example <code>dedicated=&lt;team&gt;</code> for a team's own nodes, <code>hardware=gpu</code> for the label, so each team does not invent its own style.</li>
<li><strong>Every taint change is a cluster change</strong>: it goes through a change request; for maintenance use drain (lesson 3.3), with a notice and a checklist confirming no temporary taint remains.</li>
<li><strong>The "Pending pod / evicted pod" runbook</strong>: <code>describe pod</code> → read FailedScheduling (lesson 7.1) → if <code>untolerated taint</code>, <code>describe node | grep Taints</code>; for an evicted pod, <code>get events</code> for the reason and compare with the node's <code>NotReady</code> (lesson 10.2). Alerts: a node NotReady for more than a few minutes, a node carrying a custom taint for too long.</li>
<li><strong>The DevOps intern's first week on a project</strong> meets this like so: assigned to read, not yet to change. What you can do at once: <code>kubectl get nodes -o wide</code>, <code>kubectl describe node &lt;name&gt; | grep -A3 Taints</code>, explain to your mentor why a pod is Pending (thanks to section 6) — and <em>not</em> remove someone else's taint "to make the pod run".</li>
</ul>
<h3>12. An exam-style task (a practice exercise — not a leaked real exam)</h3>
<p><strong>Suggested time: 8 minutes.</strong> Task: <em>A cluster has three nodes: cp1, w1, w2. Reserve node w2 for the ML team: (1) put the label <code>team=ml</code> and the taint <code>team=ml:NoSchedule</code> on w2; (2) create a pod <code>ml-job</code> (image <code>busybox:1.36</code>, command <code>sleep 3600</code>) that can run only on w2; (3) prove that an ordinary pod cannot enter w2.</em></p>
<p>The solution command by command (an imperative command generates the skeleton, then two entries are added to the YAML):</p>
<pre><code class="language-bash">kubectl label node w2 team=ml
kubectl taint node w2 team=ml:NoSchedule
kubectl run ml-job --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 &gt; ml-job.yaml
# edit ml-job.yaml: add spec.nodeSelector {team: ml} and spec.tolerations (key team, Equal, value ml, effect NoSchedule)
kubectl apply -f ml-job.yaml
kubectl get pod ml-job -o wide
kubectl run web-thuong --image=nginx:1.27
kubectl get pod web-thuong -o wide
kubectl describe node w2 | grep -A1 Taints</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> pod <code>ml-job</code> has NODE <code>w2</code> and STATUS Running; <code>web-thuong</code> sits on <code>w1</code> (never on w2, and not on cp1 because of the control plane taint); the Taints line of w2 has <code>team=ml:NoSchedule</code>. <strong>Done when:</strong> all three hold. (The node names in the task are assumptions — use the real names on your cluster.)</p></div>
<p>The "marking" part by simulation — <code>06-bai-tap.mjs</code> applies the first two commands to <code>bai-tap-nodes.yaml</code> and then asks about each pod (<code>loi-giai-pod.yaml</code> is the correct solution; <code>pod-chi-toleration.yaml</code> and <code>pod-chi-selector.yaml</code> are two half answers; <code>pod-thuong.yaml</code> is the ordinary pod):</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/06-bai-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Chấm bài tập: mô phỏng đúng hai lệnh của lời giải (label + taint trên w2) rồi hỏi từng pod "được xếp vào node nào?".
Bỏ qua: tài nguyên, chấm điểm. "Được phép" = qua lọc taint + nodeSelector.

node cp1: taints=[node-role.kubernetes.io/control-plane:NoSchedule] labels={"node-role.kubernetes.io/control-plane":""}
node w1: taints=[] labels={}
node w2: taints=[team=ml:NoSchedule] labels={"team":"ml"}

ml-job                 được phép vào: w2
ml-job-chi-toleration  được phép vào: w1, w2
ml-job-chi-selector    được phép vào: (không node nào → Pending)
web-thuong             được phép vào: w1</div>
<p>Only <code>ml-job</code> is right: the answer without the label leaks onto <code>w1</code> too (push without pull — section 6); the answer without the toleration stays Pending because it cannot pass the sign. The ordinary pod is kept out of <code>w2</code>. The full solution file:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: ml-job
spec:
  nodeSelector:
    team: ml
  tolerations:
    - key: team
      operator: Equal
      value: ml
      effect: NoSchedule
  containers:
    - name: job
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<h3>13. What the interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "What are taints and tolerations? How does NoSchedule differ from NoExecute?"</strong> Sample: a taint is a mark on a node that pushes pods away; a toleration is on a pod and lets it into nodes with a matching taint. NoSchedule only blocks new pods; NoExecute also evicts running pods that lack a toleration. Follow-up: "Does a toleration guarantee the pod is placed on that node?" — No, it only permits; to choose a node you add nodeSelector/affinity. Common mistake: thinking a taint "attracts" pods.</li>
<li><strong>Intern/fresher — "Why does my pod not run on the control plane?"</strong> Sample: kubeadm puts the taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code> on that node; ordinary pods have no toleration. Follow-up: "What about a single-node cluster?" — remove the taint with <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code>. Common mistake: forgetting the trailing <code>-</code>, so the command adds a taint or errors.</li>
<li><strong>1–2 years — "When a node dies, how long until the pod runs elsewhere, and how do you tune it?"</strong> Sample: the kubelet stops reporting → the node gets the <code>unreachable</code> NoExecute taint → pods hold a 300-second toleration the cluster added → at expiry they are evicted → the ReplicaSet creates new pods → the scheduler places them. Tune by giving <code>tolerationSeconds</code> tolerations for <code>not-ready</code>/<code>unreachable</code> in the pod. Follow-up: "Is 5 seconds a problem?" — a flaky network makes pods move constantly; stateful apps risk two copies running at once. Common mistake: saying "instantly", or forgetting that DaemonSet pods are not evicted.</li>
<li><strong>3+ years — "Design a GPU node pool shared by several teams, resistant to abuse."</strong> Sample: label + taint set at node registration (kubeadm <code>nodeRegistration.taints</code> or the provider's node-pool configuration); GPU pods declare nodeSelector/affinity and the extended resource; <code>ExtendedResourceToleration</code> or an admission policy adds the right toleration and forbids broad <code>Exists</code> tolerations in ordinary namespaces; a GPU quota per namespace (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>); monitoring DaemonSets carry tolerations. Follow-up: "Is a taint a security boundary?" — no, it only guides scheduling; the boundaries are RBAC, admission and isolation. Common mistake: adding only a taint and trusting GPU pods to find the node alone.</li>
</ul>
<h3>14. Related knowledge — where to go next</h3>
<p>Labels, nodeSelector and affinity (the missing "pull" half): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>. PriorityClass, preemption and eviction under resource pressure: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>. Static pods and DaemonSets: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>. Chapter lab: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a> (project milestone 7: a simulated GPU node). Quotas so one team cannot eat the cluster: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>. Debugging a NotReady node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>. Safe maintenance with drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. An admission policy that forbids broad tolerations: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>. Outside this course: Pods, Deployments and PodDisruptionBudgets from the application author's side in the <a href="/courses/kubernetes">kubernetes</a> course (the PDB lesson 6.4 is still being written — to be learned in depth there); node risks and isolation in the <code>cloud-container-security</code> course (to be learned in depth there).</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-khop.mjs</code>. In <code>khop-toleration.yaml</code> add a tenth toleration: <code>{key: dedicated, operator: Exists, effect: NoExecute}</code>, predict MATCH or NO, then run again to check.</li>
<li>Run <code>04-noexecute.mjs</code>. In <code>pods-dang-chay.yaml</code> change <code>tolerationSeconds</code> of <code>api-failover-nhanh</code> from 30 to 120, run again and write down which line changes in scenario C.</li>
<li>On your kind cluster do section 6 (label + taint + <code>gpu-trainer.yaml</code>), then also try <code>kubectl taint nodes labflow-worker maintenance=dec:NoExecute</code> while the Deployment <code>web</code> is running; watch the pods move, then remove the taint with the <code>-</code> suffix.</li>
<li><strong>Project milestone 7 (part 2):</strong> write a file <code>node-gpu-gia-lap.md</code> for the LabFlow cluster: node name, label, taint, a GPU pod, a monitoring DaemonSet with a toleration, and one line "why we do not use NoExecute for maintenance".</li>
</ol><p><strong>Done when:</strong> you predicted the result of steps 1 and 2 before running, and in step 3 <code>kubectl get pods -o wide</code> shows the <code>web-…</code> pods are no longer on the node you just tainted with NoExecute.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Taint</span><span class="v">a key=value:effect mark on a node that pushes away pods without a permit.</span></div>
  <div class="kv"><span class="k">Toleration</span><span class="v">declared on a pod, lets it onto nodes with a matching taint; does not force it onto them.</span></div>
  <div class="kv"><span class="k">Effect</span><span class="v">NoSchedule blocks new pods; PreferNoSchedule only "tries to avoid"; NoExecute blocks new pods and evicts running ones.</span></div>
  <div class="kv"><span class="k">tolerationSeconds</span><span class="v">how long a pod may stay after a NoExecute taint appears.</span></div>
  <div class="kv"><span class="k">Operator Equal / Exists</span><span class="v">Equal compares key and value; Exists only needs the key.</span></div>
  <div class="kv"><span class="k">DaemonSet</span><span class="v">gets tolerations automatically for node-trouble taints, not for taints you set.</span></div>
  <div class="kv"><span class="k">Extended resource</span><span class="v">a resource beyond CPU/RAM, like a GPU, declared by a device plugin.</span></div>
  <div class="kv"><span class="k">Eviction</span><span class="v">forcing a pod off a node; by a NoExecute taint or by the kubelet when the node lacks resources.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A taint on a node pushes pods away, a toleration on a pod lets it back; a toleration only <em>permits</em>, to <em>choose</em> a node you also need a label and nodeSelector/affinity.</li>
<li>NoSchedule blocks new pods, PreferNoSchedule only subtracts points, NoExecute evicts running pods too — even hand-written nodeName pods.</li>
<li>A toleration match needs the right key, operator, value and effect; one wrong character and the pod is filtered as if it had no permit.</li>
<li>The control plane has the taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code>; DaemonSets automatically tolerate node-trouble taints but not your own.</li>
<li>A sick node is tainted automatically; by default pods stay another 300 seconds before eviction, changed with a <code>tolerationSeconds</code> toleration in the pod.</li>
<li>A taint is not a security boundary; set taints at node registration, keep the configuration in Git, use drain for maintenance.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">The official page: three effects, operators, tolerationSeconds, automatic taints, DaemonSet tolerations.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/labels-annotations-taints/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Well-Known Labels, Annotations and Taints</span><span class="lc-sub">The catalogue of standard labels and taints like node.kubernetes.io/not-ready, unreachable, out-of-service.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">nodeSelector and affinity — the "pull" half a taint does not have.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The standard way to do node maintenance, honouring PodDisruptionBudget.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">The cluster-building page, including the control plane node isolation section.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves (including Reddit 2023).</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced taints and the scheduler at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Lập lịch</span>
<h2>Taint đẩy pod ra khỏi node, toleration cấp giấy phép quay lại — và không cái nào tự kéo pod về đúng node</h2>
<p class="lead">Taint (vết ố: biển "phòng dành riêng") gắn lên node, toleration (sự dung thứ: giấy phép) gắn lên pod. Học xong bài này bạn phân biệt được ba hiệu ứng, hiểu vì sao control plane không chạy pod thường, dựng được node dành riêng cho GPU mà pod lạ không chui vào được, và đọc ra được chuyện gì xảy ra với pod khi node chết — kể cả cách đổi 300 giây mặc định.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-2-taint-toleration/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-2-taint-toleration/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4 — scheduler và controller-manager</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3 — cordon, drain và uncordon</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — scheduler quyết định thế nào</a>: taint là "biển cấm" ở node, toleration là "giấy phép" ở pod; plugin TaintToleration nằm ở chặng lọc; cordon thật ra gắn taint <code>node.kubernetes.io/unschedulable:NoSchedule</code>; node im lặng thì bị gắn taint NoExecute và pod được dung thứ 300 giây trước khi bị đuổi. Bài 1.4 còn hẹn: "điều chỉnh tolerationSeconds: bài 7.2".</p></div>
<p>Các bài trước chỉ <em>nhắc tên</em> taint. Bài này mở nó ra: cú pháp từng mảnh, ba hiệu ứng khác nhau thế nào với pod <em>đang chạy</em>, quy tắc khi một node có nhiều taint, vì sao taint chỉ <em>đẩy</em> chứ không <em>hút</em>, các taint do cụm tự gắn khi node gặp sự cố, và cách các pod hệ thống (DaemonSet) vẫn vào được những node bị cấm. Đề cương CKA có mảng Workloads &amp; Scheduling (15%) và Troubleshooting (30%) — taint là một trong những nguyên nhân thường gặp của "pod Pending" và "pod bị đuổi" (đề cương theo trang chính thức đọc ngày 08/12/2026).</p>
<h3>2. Một taint, một toleration: ba mảnh và hai toán tử</h3>
<p>Hình dung toà nhà: mỗi phòng (node) có thể treo biển "phòng dành riêng cho đội ML". Khách bình thường (pod) thấy biển thì không vào. Khách nào cầm <em>giấy phép</em> khớp với biển mới được vào. Biển là <strong>taint</strong>, giấy phép là <strong>toleration</strong>. Chú ý: giấy phép chỉ nói "được phép vào", không nói "phải vào".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Taint ở node</span><span class="lz-t">key=value:effect</span><span class="lz-d">Ba mảnh: <code>key</code> (tên biển, ví dụ <code>dedicated</code>), <code>value</code> (giá trị, có thể bỏ trống) và <code>effect</code> (hiệu ứng: NoSchedule, PreferNoSchedule hoặc NoExecute).</span></div>
  <div class="lz-step"><span class="lz-k">Toleration ở pod</span><span class="lz-t">spec.tolerations[]</span><span class="lz-d">Mỗi mục có <code>key</code>, <code>operator</code>, <code>value</code>, <code>effect</code>, và (chỉ với NoExecute) <code>tolerationSeconds</code>.</span></div>
  <div class="lz-step"><span class="lz-k">So khớp</span><span class="lz-t">toán tử Equal hoặc Exists</span><span class="lz-d">Equal (mặc định): key và value phải bằng nhau. Exists: chỉ cần có key, KHÔNG ghi value.</span></div>
  <div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">taint bị "bỏ qua" hay còn hiệu lực</span><span class="lz-d">Taint nào có toleration khớp thì không còn tác dụng với pod này; taint còn lại áp hiệu ứng của nó.</span></div>
</div>
<p>Ba quy tắc ngoại lệ đọc từ trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a> (đọc ngày 10/12/2026, qua công cụ đọc web — bản tóm tắt, nên bạn hãy đối chiếu trang gốc): (1) <code>operator</code> bỏ trống thì mặc định là <code>Equal</code>; (2) <code>key</code> bỏ trống thì <code>operator</code> phải là <code>Exists</code> và nó khớp mọi key, mọi value — tức "dung thứ tất cả"; (3) <code>effect</code> bỏ trống thì khớp mọi hiệu ứng của key đó. (Trang còn nhắc các toán tử so sánh số Gt/Lt, ghi là tính năng thử nghiệm ở thời điểm đọc, mặc định tắt — bài này không dùng; hãy đọc trang phát hành của bản bạn chạy.)</p>
<p>Chương trình <code>01-khop.mjs</code> dưới đây đọc chính tệp <code>khop-toleration.yaml</code> (một taint, chín toleration viết khác nhau) và hỏi từng cái "khớp không?". Đây là <em>mô phỏng</em>, giữ đúng ba quy tắc trên, bỏ qua Gt/Lt và <code>tolerationSeconds</code>:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/01-khop.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: so key / operator (Equal, Exists) / value / effect. Bỏ qua: Gt/Lt (thử nghiệm), tolerationSeconds.

taint trên node: dedicated=gpu:NoSchedule

KHỚP    khớp đủ ba phần (Equal)  {"key":"dedicated","operator":"Equal","value":"gpu","effect":"NoSchedule"}
KHỚP    Exists, chỉ ghi key và effect  {"key":"dedicated","operator":"Exists","effect":"NoSchedule"}
KHỚP    Exists, không ghi effect  {"key":"dedicated","operator":"Exists"}
KHỚP    bỏ operator (mặc định Equal) + value + effect  {"key":"dedicated","value":"gpu","effect":"NoSchedule"}
KHỚP    Exists không ghi gì cả (dung thứ MỌI taint)  {"operator":"Exists"}
KHÔNG    sai value (GPU in hoa)  {"key":"dedicated","operator":"Equal","value":"GPU","effect":"NoSchedule"}
KHÔNG    sai effect (NoExecute thay NoSchedule)  {"key":"dedicated","operator":"Equal","value":"gpu","effect":"NoExecute"}
KHÔNG    sai key (dedicate, thiếu d)  {"key":"dedicate","operator":"Equal","value":"gpu","effect":"NoSchedule"}
KHÔNG    Equal nhưng quên value  {"key":"dedicated","operator":"Equal","effect":"NoSchedule"}</div>
<p>Đọc kỹ ba dòng KHÔNG cuối: sai chữ hoa/thường ở value, sai effect, sai một chữ ở key — và dòng "Equal nhưng quên value" (taint có value <code>gpu</code>, toleration kiểu Equal không ghi value thì value rỗng ≠ <code>gpu</code>, không khớp). Đây là lỗi gõ phổ biến nhất: pod Pending mà mắt thường nhìn hai bên đều "na ná nhau".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ nhầm một chữ trong toleration.</strong> Cụm không cảnh báo "key này không có node nào dùng". Toleration sai chỉ làm pod bị lọc như không có giấy phép, và bạn nhận <code>untolerated taint</code> trong sự kiện FailedScheduling (bài 7.1). Cách tránh: sao chép đúng chuỗi từ <code>kubectl describe node &lt;tên&gt; | grep Taints</code> thay vì gõ lại; dùng <code>operator: Exists</code> khi bạn chỉ cần "node có biển này là được vào", không quan tâm value.</p></div>
<h3>3. Ba hiệu ứng — và chuyện gì xảy ra với pod ĐANG chạy</h3>
<p>Điểm hay nhầm nhất là: hiệu ứng khác nhau ở chỗ nó tác động lên pod <em>mới</em> hay pod <em>đang chạy</em>.</p>
<table><thead><tr><th>Hiệu ứng</th><th>Pod mới không có toleration</th><th>Pod ĐANG chạy không có toleration</th><th>Hình dung</th></tr></thead><tbody>
<tr><td><code>NoSchedule</code></td><td>Không được xếp vào node</td><td><strong>Không bị đụng tới</strong> — tiếp tục chạy</td><td>Treo biển "cấm vào" ở cửa; ai đã ngồi trong phòng thì thôi</td></tr>
<tr><td><code>PreferNoSchedule</code></td><td>Scheduler <em>cố</em> tránh node này nhưng vẫn xếp nếu hết chỗ khác</td><td>Không bị đụng tới</td><td>Biển "xin đừng vào nếu còn phòng khác" — mềm, không bảo đảm</td></tr>
<tr><td><code>NoExecute</code></td><td>Không được xếp vào node</td><td><strong>Bị đuổi</strong> ngay (hoặc sau <code>tolerationSeconds</code> nếu có toleration kèm thời hạn)</td><td>Biển "đóng phòng": khách trong phòng phải ra, trừ ai có giấy phép — và giấy có thể ghi giờ hết hạn</td></tr>
</tbody></table>
<p>Theo trang tài liệu: pod có toleration NoExecute <em>không</em> ghi <code>tolerationSeconds</code> thì ở lại vô thời hạn; có ghi thì ở lại đúng chừng đó giây rồi bị đuổi; nếu taint được gỡ trước hạn thì pod không bị đuổi. Việc đuổi pod do NoExecute: trang tài liệu ghi từ Kubernetes 1.29 phần cài đặt đó đã tách thành một thành phần riêng là <code>taint-eviction-controller</code> (một câu khác trên cùng trang vẫn gọi là "node lifecycle controller" — hai cách gọi cho cùng việc đuổi pod, nên khi gỡ lỗi hãy tìm cả hai trong log).</p>
<p>Chương trình <code>04-noexecute.mjs</code> đọc <code>pods-dang-chay.yaml</code> (năm pod đang chạy ở node <code>w2</code>) và thử ba kịch bản. Kịch bản A và B nói về hiệu ứng; kịch bản C để mục 6. <strong>Đây là mô phỏng với "giây mô phỏng"</strong>, không phải đồng hồ thật và không có kube-controller-manager thật:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/04-noexecute.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: NoExecute đuổi pod đang chạy; tolerationSeconds; thiếu tolerationSeconds = ở lại mãi; nhiều taint → lấy hạn nhỏ nhất.
Bỏ qua: đồng hồ thật, node controller thật, hàng đợi đuổi. Mọi con số giây là GIÂY MÔ PHỎNG theo tệp pods-dang-chay.yaml.
Pod chưa có toleration cho not-ready/unreachable được thêm sẵn 300 giây (theo trang) — kịch bản C in (+300s mặc định).

A. Thêm taint NoSchedule vào w2 (pod đang chạy KHÔNG bị đuổi)
  web-1                ở lại (NoSchedule chỉ chặn pod MỚI)
  api-failover-nhanh   ở lại (NoSchedule chỉ chặn pod MỚI)
  batch-bao-tri-60s    ở lại (NoSchedule chỉ chặn pod MỚI)
  giu-lai-mai          ở lại (NoSchedule chỉ chặn pod MỚI)
  tay-dat-w2           ở lại (NoSchedule chỉ chặn pod MỚI)

B. Thêm taint maintenance=dec:NoExecute vào w2
  web-1                bị đuổi NGAY
  api-failover-nhanh   bị đuổi NGAY
  batch-bao-tri-60s    bị đuổi sau 60 giây
  giu-lai-mai          ở lại mãi
  tay-dat-w2           bị đuổi NGAY

C. Node w2 mất liên lạc: taint node.kubernetes.io/unreachable:NoExecute
  web-1                bị đuổi sau 300 giây (+300s mặc định)
  api-failover-nhanh   bị đuổi sau 30 giây
  batch-bao-tri-60s    bị đuổi sau 300 giây (+300s mặc định)
  giu-lai-mai          ở lại mãi
  tay-dat-w2           bị đuổi sau 300 giây (+300s mặc định)
</div>
<p>Đối chiếu với tệp YAML: ở kịch bản A (NoSchedule) không pod nào động đậy. Ở kịch bản B (NoExecute, khoá <code>maintenance</code>): <code>web-1</code> không có giấy phép nên đi ngay; <code>api-failover-nhanh</code> chỉ có giấy cho <em>sự cố node</em> (khoá khác) nên cũng đi ngay; <code>batch-bao-tri-60s</code> có giấy đúng khoá với <code>tolerationSeconds: 60</code> nên có 60 giây dọn dẹp; <code>giu-lai-mai</code> mang toleration <code>operator: Exists</code> không khoá (dung thứ tất cả, không hạn) nên ở lại mãi. Và <code>tay-dat-w2</code> — pod đặt <code>nodeName: w2</code> bằng tay, qua mặt scheduler như bài 7.1 đã nói — vẫn bị đuổi: <strong>NoExecute không phải bộ lọc của scheduler mà là luật áp lên pod đang ở trên node</strong>, nên <code>nodeName</code> không cứu được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "NoSchedule rồi mà pod cũ vẫn còn đó".</strong> Bạn gắn <code>dedicated=gpu:NoSchedule</code> lên một node đang chạy sẵn pod web và tưởng node đã "sạch". Không: NoSchedule chỉ chặn pod <em>mới</em>. Muốn dọn node, hoặc gắn NoExecute (pod thường bị đuổi — mà bạn phải tự hiểu hậu quả), hoặc dùng <code>drain</code> (bài 3.3) — cách chuẩn khi bảo trì, vì drain đi qua đường Eviction (đuổi có kiểm soát) mà tài liệu drain mô tả là tôn trọng PodDisruptionBudget. Trang taint không nói taint NoExecute tôn trọng PodDisruptionBudget — đừng giả định, hãy thử trên cụm kind trước khi dùng ở cụm thật.</p></div>
<h3>4. Node có nhiều taint: bỏ cái nào khớp, cái còn lại quyết định</h3>
<p>Một node có thể mang nhiều taint, pod có thể mang nhiều toleration. Theo trang tài liệu, bộ lọc làm như sau: <em>bắt đầu từ tất cả taint của node, bỏ đi những taint mà pod có toleration khớp; các taint còn lại thì áp hiệu ứng của chúng</em>. Ví dụ trong chính trang đó: node có ba taint <code>key1=value1:NoSchedule</code>, <code>key1=value1:NoExecute</code>, <code>key2=value2:NoSchedule</code>; pod có hai toleration khớp hai taint đầu. Taint thứ ba không có giấy phép, nên pod <strong>không được xếp vào</strong> node đó — nhưng nếu pod <em>đã đang chạy</em> ở đó trước khi taint thứ ba xuất hiện thì vẫn chạy tiếp (vì taint thứ ba chỉ NoSchedule).</p>
<table><thead><tr><th>Taint chưa được dung thứ còn lại</th><th>Hậu quả với pod</th></tr></thead><tbody>
<tr><td>Có ít nhất một NoSchedule</td><td>Pod mới bị lọc khỏi node (sự kiện: <code>untolerated taint(s)</code>)</td></tr>
<tr><td>Có ít nhất một NoExecute</td><td>Pod đang chạy bị đuổi; pod mới bị lọc</td></tr>
<tr><td>Chỉ còn PreferNoSchedule</td><td>Node vẫn qua lọc, nhưng bị trừ điểm khi chấm (plugin TaintToleration có cả Filter lẫn Score — bài 7.1)</td></tr>
<tr><td>Không còn taint nào</td><td>Taint không ảnh hưởng gì</td></tr>
</tbody></table>
<p>Với NoExecute và nhiều taint, quy tắc thời gian là: pod có toleration NoExecute kèm <code>tolerationSeconds</code> thì ở lại thêm chừng đó giây. Mô phỏng của bài lấy <em>hạn nhỏ nhất</em> trong các toleration khớp khi có nhiều taint NoExecute cùng lúc, và coi "không ghi <code>tolerationSeconds</code>" là vô hạn — quy tắc này tôi lấy theo cách mã nguồn thường được mô tả, trang tài liệu không nói rõ trường hợp nhiều taint NoExecute đồng thời (xem "Chưa chắc" trong ghi chú bài); đừng dựa vào nó cho cụm thật mà không thử.</p>
<h3>5. Taint của control plane: vì sao pod của bạn không chạy ở đó</h3>
<p>Khi <code>kubeadm init</code> chạy, phase <code>mark-control-plane</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>) gắn cho node control plane một nhãn và một taint cùng khoá <code>node-role.kubernetes.io/control-plane</code>, hiệu ứng <code>NoSchedule</code>. Đó là lý do bài 1.4 thấy "control plane thường không có pod ứng dụng": scheduler lọc nó đi vì pod thường không có giấy phép. Trong mô phỏng của bài, node <code>cp1</code> trong <code>nodes.yaml</code> mang đúng taint này (một ví dụ giống ở bài 7.1; ở đây ta dùng nó để chạy tiếp ở mục 6).</p>
<p>Ai vẫn vào được control plane? Các pod hệ thống cần có mặt ở mọi node (agent mạng của CNI, kube-proxy) đều có toleration phù hợp — đó là lý do <code>kubectl get pods -A -o wide</code> cho thấy chúng ở cả control plane. Static pod của chính control plane (apiserver, etcd…) do kubelet chạy từ thư mục manifest nên không đi qua scheduler (bài 7.5).</p>
<p>Cụm chỉ có một node (máy học, CI tạm)? Tài liệu kubeadm có mục "Control plane node isolation" hướng dẫn gỡ taint để pod thường chạy được trên control plane: <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code> (dấu <code>-</code> ở cuối nghĩa là <em>gỡ</em>). Chỉ làm ở máy thử. Trên cụm thật, control plane chạy lẫn pod ứng dụng nghĩa là một pod ngốn RAM có thể làm etcd hay apiserver chậm — sự cố cả cụm chứ không riêng ứng dụng.</p>
<p><strong>Liên hệ nhãn và taint đổi tên.</strong> Theo danh mục k8s.af, sự cố "Pi-Day" của Reddit (14/03/2023) xảy ra khi nâng cụm 1.23 → 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn nữa nên cấu hình mạng dựa vào nhãn ấy chọn nhầm node — như bài 2.2 đã kể, lỗi không nằm ở scheduler. Bài học cho bài này là suy luận, không phải lời kể của sự cố: taint và toleration cũng chọn node <em>bằng tên khoá</em>, nên đổi tên khoá cũng âm thầm đổi hành vi. Trước mỗi lần nâng cấp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>), tìm mọi toleration và nodeSelector trong manifest và Helm chart của bạn có nhắc tên khoá <code>master</code> hay khoá cũ nào khác và đối chiếu với ghi chú phát hành.</p>
<h3>6. Node dành riêng cho GPU: taint chỉ ĐẨY, muốn HÚT phải thêm nhãn</h3>
<p>Tình huống: công ty có một node đắt tiền gắn GPU. Bạn muốn (a) pod thường <em>không</em> được chiếm chỗ của nó và (b) pod huấn luyện mô hình <em>chỉ</em> chạy ở đó. Nhiều người nghĩ một taint là đủ. Không: taint làm được (a), nhưng (b) cần thêm một nửa. Tài liệu nói thẳng: để ép pod chỉ lên node dành riêng, hãy gắn <em>nhãn</em> cho các node đó và dùng node affinity/nodeSelector (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>). Chính trang cũng nhắc, với phần cứng đặc biệt, nên dùng extended resource (tài nguyên mở rộng, kiểu <code>nvidia.com/gpu</code> do device plugin của hãng khai báo) cùng admission controller <code>ExtendedResourceToleration</code> để tự thêm toleration đúng cho pod xin loại tài nguyên đó. Bài này mô phỏng node GPU bằng nhãn + taint, vì cụm kind không có GPU thật.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Gắn nhãn</span><span class="lz-t">hardware=gpu</span><span class="lz-d">Nhãn là "kim chỉ đường": pod dùng nodeSelector để <em>chọn</em> đúng node này.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Gắn taint</span><span class="lz-t">dedicated=gpu:NoSchedule</span><span class="lz-d">Taint là "biển cấm": pod thường bị <em>đẩy</em> ra khỏi node.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Pod GPU</span><span class="lz-t">nodeSelector + toleration</span><span class="lz-d">Có giấy phép (qua biển cấm) và kim chỉ đường (chọn đúng phòng).</span></div>
  <div class="lz-step"><span class="lz-k">4 · Pod lạ</span><span class="lz-t">không giấy, không nhãn</span><span class="lz-d">Không vào được node GPU; chạy ở node thường.</span></div>
</div>
<p>Manifest của pod huấn luyện — tệp <code>gpu-trainer.yaml</code> (phần khung do <code>kubectl create deployment … --dry-run=client -o yaml</code> sinh ra ở demo 05 phía dưới, tôi thêm <code>nodeSelector</code>, <code>tolerations</code> và <code>command</code>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: gpu-trainer
  name: gpu-trainer
spec:
  replicas: 1
  selector:
    matchLabels:
      app: gpu-trainer
  template:
    metadata:
      labels:
        app: gpu-trainer
    spec:
      nodeSelector:
        hardware: gpu
      tolerations:
        - key: dedicated
          operator: Equal
          value: gpu
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<p>Lệnh gắn nhãn, gắn taint và gỡ taint cho người học (cú pháp có trong <code>kubectl taint --help</code>, in thật ở demo 05):</p>
<pre><code class="language-bash">kubectl get nodes                                         # chọn tên một worker, ví dụ labflow-worker
kubectl label nodes labflow-worker hardware=gpu
kubectl taint nodes labflow-worker dedicated=gpu:NoSchedule
kubectl describe node labflow-worker | grep -A1 Taints
kubectl apply -f gpu-trainer.yaml
kubectl create deployment web --image=nginx:1.27 --replicas=4
kubectl get pods -o wide                                  # nhìn cột NODE
kubectl taint nodes labflow-worker dedicated=gpu:NoSchedule-   # gỡ khi xong</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>describe node</code> in dòng <code>Taints: dedicated=gpu:NoSchedule</code>; pod <code>gpu-trainer-…</code> có cột NODE là <code>labflow-worker</code>; bốn pod <code>web-…</code> đều nằm ở node khác (control plane có taint riêng của nó, nên chúng nằm ở worker còn lại). Sau lệnh gỡ taint (có dấu <code>-</code>), dòng Taints đổi thành <code>&lt;none&gt;</code> cho node đó. <strong>Đạt khi:</strong> không pod <code>web-…</code> nào ở node GPU, và pod GPU đúng chỗ.</p></div>
<p>Giờ xem cơ chế <em>đẩy mà không hút</em> bằng mô phỏng. <code>02-xep-cho.mjs</code> đọc <code>nodes.yaml</code> (năm node: <code>cp1</code> có taint control plane, <code>g1</code> GPU, <code>s1</code> node "rẻ" có taint mềm <code>PreferNoSchedule</code>, <code>w1</code>, <code>w2</code> thường) và <code>pods-moi.yaml</code> (chín pod), lọc và chấm điểm theo quy tắc mục 3–4. <strong>Mô phỏng</strong>: điểm = 3 × điểm taint + điểm LeastAllocated; hệ số 3 chỉ để minh hoạ, không phải trọng số của scheduler thật; hoà điểm chọn theo tên; bỏ qua mọi plugin chấm điểm khác:</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/02-xep-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: lọc taint NoSchedule/NoExecute; PreferNoSchedule chỉ trừ điểm; nodeSelector; request cpu so với allocatable.
Bỏ qua: affinity, topology spread, các plugin chấm điểm khác; hoà điểm chọn theo tên (scheduler thật chọn ngẫu nhiên).
Điểm = 3 × điểm taint (0..100) + điểm LeastAllocated (0..100); trọng số 3 chỉ để minh hoạ, không phải số của scheduler thật.

node cp1: cpu=2 taints=[node-role.kubernetes.io/control-plane:NoSchedule] labels={"node-role.kubernetes.io/control-plane":""}
node g1: cpu=4 taints=[dedicated=gpu:NoSchedule] labels={"hardware":"gpu"}
node s1: cpu=2 taints=[cost=spot:PreferNoSchedule] labels={"cost":"spot"}
node w1: cpu=2 taints=[] labels={}
node w2: cpu=2 taints=[] labels={}

web-1                      → w1   (qua lọc: s1,w1,w2; điểm: w1=350 w2=350 s1=50)
trainer-du-bo-doi          → g1   (qua lọc: g1; điểm: g1=325)
trainer-chi-co-toleration  → w2   (qua lọc: g1,s1,w1,w2; điểm: w2=350 g1=300 w1=300 s1=50)
batch-spot                 → s1   (qua lọc: s1,w1,w2; điểm: s1=350 w1=300 w2=300)
web-2                      → w1   (qua lọc: s1,w1,w2; điểm: w1=300 w2=300 s1=0)
web-3                      → w2   (qua lọc: s1,w2; điểm: w2=300 s1=0)
web-4                      → s1   (qua lọc: s1; điểm: s1=0)
web-5                      Pending — 0/5 nodes are available: 2 node(s) had untolerated taint(s), 3 Insufficient cpu.
tim-gpu-khong-giay-phep    Pending — 0/5 nodes are available: 2 node(s) had untolerated taint(s), 3 node(s) didn't match Pod's node affinity/selector.

cpu đã đặt: cp1=0 g1=3 s1=2 w1=2 w2=2</div>
<p>Đọc từng dòng:</p>
<ul>
<li><code>trainer-du-bo-doi</code> (nhãn + toleration): chỉ <code>g1</code> qua lọc — đúng ý.</li>
<li><code>trainer-chi-co-toleration</code> (chỉ toleration, không nodeSelector): <strong>qua lọc ở cả bốn node</strong> và thắng ở <code>w2</code> — một pod huấn luyện nằm ở node thường, vì lúc đó <code>g1</code> đã dùng 3 trên 4 CPU. Giấy phép chỉ <em>cho phép</em>, không <em>kéo</em>.</li>
<li><code>batch-spot</code> mang toleration cho taint mềm <code>cost=spot:PreferNoSchedule</code>: nó qua lọc ở <code>s1</code> mà không bị trừ điểm. Còn các pod <code>web-</code> thì <code>s1</code> luôn có điểm taint thấp hơn (<code>s1=50</code>, <code>s1=0</code> trong dòng điểm): scheduler tránh nó <em>chừng nào còn node khác</em>. Đến <code>web-4</code>, <code>w1</code> và <code>w2</code> đã đầy, nên pod vẫn được xếp vào <code>s1</code> — đúng ý nghĩa "mềm".</li>
<li><code>web-5</code>: Pending vì hết chỗ sau khi hai node taint bị lọc (<code>2 node(s) had untolerated taint(s)</code>) và ba node còn lại hết CPU. Taint không phải thủ phạm duy nhất; đọc đủ từng nhóm như bài 7.1 dạy.</li>
<li><code>tim-gpu-khong-giay-phep</code> có nhãn muốn đến node GPU nhưng không giấy phép: chia hai nhóm lý do — <code>cp1</code> và <code>g1</code> bị taint (taint đứng trước nhãn trong thứ tự lọc như 7.1 đã nói), ba node còn lại sai nhãn.</li>
</ul>
<p>Còn pod hệ thống thì sao? Một DaemonSet muốn có mặt ở mọi node phải được dung thứ qua các taint. Theo trang tài liệu, bộ điều khiển DaemonSet tự thêm vào mọi pod của nó các toleration NoSchedule cho <code>node.kubernetes.io/memory-pressure</code>, <code>disk-pressure</code>, <code>pid-pressure</code>, <code>unschedulable</code> (và <code>network-unavailable</code> khi pod dùng mạng của node), cùng hai toleration NoExecute cho <code>not-ready</code> và <code>unreachable</code> không ghi thời hạn — nên pod DaemonSet không bị đuổi vì node trục trặc. Nhưng nó <strong>không</strong> tự thêm toleration cho taint do bạn đặt như <code>dedicated</code> hay taint control plane. <code>03-daemonset.mjs</code> đọc <code>daemonset-node-exporter.yaml</code> (hai DaemonSet: một cái không khai toleration, một cái khai hai toleration cho control plane và <code>dedicated</code>):</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/03-daemonset.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Giữ: toleration DaemonSet tự thêm + toleration tự khai; node có taint chưa dung thứ thì KHÔNG có pod.
Bỏ qua: nodeSelector/affinity của DaemonSet, toleration network-unavailable (chỉ cho hostNetwork).

node-exporter: có pod trên [s1, w1, w2]
               không có pod trên [cp1 (taint node-role.kubernetes.io/control-plane), g1 (taint dedicated)]
log-agent: có pod trên [cp1, g1, s1, w1, w2]
           không có pod trên []</div>
<p>Nghĩa là: <code>node-exporter</code> (đo CPU, RAM) sẽ <em>không có mặt</em> ở control plane và node GPU — một lỗ hổng giám sát im lặng; muốn thấy chúng, thêm toleration như <code>log-agent</code> (hoặc <code>operator: Exists</code> khi bạn thật sự muốn "mọi nơi"). Chi tiết DaemonSet ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — node GPU mà quên giám sát và log.</strong> Taint đã khoá node, DaemonSet không có toleration thì agent log và agent giám sát không chạy ở node GPU; sự cố ở node đắt nhất lại là node không ai nhìn thấy. Khi gắn taint mới cho một nhóm node, liệt kê mọi DaemonSet (<code>kubectl get ds -A</code>) và quyết định từng cái có cần toleration không.</p></div>
<h3>7. Taint tự động khi node gặp sự cố — và cách đổi 300 giây</h3>
<p>Bạn không phải tự gắn mọi taint. Theo trang tài liệu, bộ điều khiển node tự gắn taint khi node có điều kiện bất thường, và <em>bộ lập lịch kiểm taint chứ không kiểm điều kiện node</em> — nên mọi cơ chế "đừng xếp pod vào node ốm" đi qua taint:</p>
<table><thead><tr><th>Taint (khoá)</th><th>Khi nào xuất hiện</th><th>Hiệu ứng (theo trang tài liệu)</th></tr></thead><tbody>
<tr><td><code>node.kubernetes.io/not-ready</code></td><td>Điều kiện Ready của node là False</td><td>NoExecute</td></tr>
<tr><td><code>node.kubernetes.io/unreachable</code></td><td>Điều kiện Ready là Unknown: control plane không nghe tín hiệu từ kubelet</td><td>NoExecute</td></tr>
<tr><td><code>node.kubernetes.io/memory-pressure</code>, <code>disk-pressure</code>, <code>pid-pressure</code></td><td>kubelet phát hiện thiếu bộ nhớ, đĩa hoặc PID</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/network-unavailable</code></td><td>Node chưa cấu hình xong mạng (tuỳ nhà cung cấp cloud)</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/unschedulable</code></td><td>Node đã cordon (bài 3.3)</td><td>NoSchedule</td></tr>
<tr><td><code>node.kubernetes.io/out-of-service</code></td><td>Người quản trị TỰ gắn để báo "node này đã tắt hẳn" (trang tham chiếu mô tả pod không có toleration tương ứng sẽ bị xoá cưỡng bức)</td><td>NoExecute (theo ví dụ trên trang tham chiếu)</td></tr>
<tr><td><code>node.cloudprovider.kubernetes.io/uninitialized</code></td><td>Node mới sinh, nhà cung cấp cloud chưa khởi tạo xong</td><td>NoSchedule (theo ví dụ trên trang tham chiếu)</td></tr>
</tbody></table>
<p>Ghi chú trung thực: trang tài liệu nói rõ hiệu ứng NoExecute được thêm mặc định cho <code>not-ready</code> và <code>unreachable</code>, còn các taint theo điều kiện dùng NoSchedule; hiệu ứng từng dòng khác trong bảng lấy từ ví dụ của trang tham chiếu <code>labels-annotations-taints</code> (đọc ngày 10/12/2026, bản tóm tắt). Hãy tự <code>describe node</code> trên cụm của bạn ở bài thực hành để thấy các taint thật (một node có thể mang nhiều taint cùng khoá khác hiệu ứng). Để xem taint của <em>cả cụm</em> trong một lệnh thay vì <code>describe node</code> từng node: <code>kubectl get nodes -o custom-columns='NAME:.metadata.name,TAINTS:.spec.taints[*].key'</code> (cột TAINTS chỉ liệt kê khoá, node không có taint hiện <code>&lt;none&gt;</code>; cần value và effect thì dùng <code>describe node</code>).</p>
<p><strong>Quan trọng:</strong> taint <code>memory-pressure</code> chỉ ngăn pod <em>mới</em>. Việc <em>đuổi</em> pod khi node thiếu bộ nhớ hay đĩa do kubelet tự làm theo ngưỡng — "đuổi do áp lực tài nguyên" — chuyện của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>, không phải của taint NoExecute.</p>
<p>Bài 1.4 đã tính: khoảng 50 giây chờ (theo giá trị mặc định mà bài đó nêu) cộng 300 giây dung thứ ≈ 6 phút từ lúc node chết tới lúc pod bị đuổi. Con số 300 đến từ đâu? Theo trang tài liệu, Kubernetes tự thêm vào pod toleration cho <code>node.kubernetes.io/not-ready</code> và <code>unreachable</code> với <code>tolerationSeconds=300</code>, <em>trừ khi bạn hoặc một controller đã tự đặt hai toleration đó</em>. Cơ chế: việc này do một admission controller làm (tên thường gặp là <code>DefaultTolerationSeconds</code> — hãy kiểm lại trên trang Admission Controllers Reference), nó ghi thẳng vào <code>spec.tolerations</code> lúc pod được tạo; vì vậy khi <code>kubectl get pod -o yaml</code> bạn thấy sẵn hai toleration mà mình chưa hề khai. Vậy đổi được bằng chính cách đó: tự khai trong pod. Trích từ <code>pods-dang-chay.yaml</code> (pod <code>api-failover-nhanh</code>):</p>
<pre><code class="language-yaml">  tolerations:
    - key: node.kubernetes.io/unreachable
      operator: Exists
      effect: NoExecute
      tolerationSeconds: 30
    - key: node.kubernetes.io/not-ready
      operator: Exists
      effect: NoExecute
      tolerationSeconds: 30</code></pre>
<p>Đưa vào <code>spec.template.spec.tolerations</code> của Deployment là cả đội pod được 30 giây thay vì 300. Kịch bản C của demo 04 (đã in ở mục 3) cho thấy: <code>web-1</code> (không khai gì) đi sau 300 giây mô phỏng, <code>api-failover-nhanh</code> sau 30, và <code>giu-lai-mai</code> (toleration Exists không khoá, không hạn) ở lại mãi — một pod như vậy trên node chết sẽ bị kẹt "Terminating/Running" giả cho tới khi bạn can thiệp.</p>
<p><strong>Chọn số giây thế nào</strong> là bài toán cân bằng, không có đáp án chung: ngắn quá thì một lần đứt mạng thoáng qua (node vẫn sống) làm pod bị đuổi và khởi động lại ở nơi khác — gây "bão" chuyển pod; dài quá thì dịch vụ ngắt nhiều phút. Ứng dụng có trạng thái (cơ sở dữ liệu dùng đĩa gắn cục bộ) càng không nên chuyển vội: hai bản chạy chồng lên cùng dữ liệu còn tệ hơn vài phút chờ — chuyện của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> về node NotReady và của khoá <a href="/courses/distributed-systems">distributed-systems</a> (sẽ học kỹ ở đó).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">Node ngừng báo tín hiệu</span><span class="lz-d">kubelet chết, mạng đứt hoặc máy tắt — control plane chưa biết.</span></div>
  <div class="lz-step"><span class="lz-k">sau ngưỡng chờ</span><span class="lz-t">Điều kiện Ready = Unknown</span><span class="lz-d">Bài 1.4 nêu mặc định khoảng 50 giây.</span></div>
  <div class="lz-step"><span class="lz-k">ngay sau đó</span><span class="lz-t">Gắn taint unreachable</span><span class="lz-d">Pod không giấy phép riêng sẽ có toleration 300 giây thêm sẵn.</span></div>
  <div class="lz-step"><span class="lz-k">hết thời hạn pod</span><span class="lz-t">Đuổi pod</span><span class="lz-d">Pod bị xoá khỏi sổ; ReplicaSet tạo pod thay thế; scheduler đặt sang node khác.</span></div>
</div>
<h3>8. Chạy thử từng bước</h3>
<p><strong>Ba loại nội dung trong bài này, đừng lẫn:</strong> (a) <em>chạy thật ở máy soạn</em>: demo <code>05</code> (kubectl client: phiên bản, ví dụ của <code>kubectl taint --help</code>, sinh khung Deployment) và <code>07</code> (js-yaml đọc lại mọi tệp YAML); (b) <em>mô phỏng Node</em> đọc chính tệp YAML của bài: <code>01</code>, <code>02</code>, <code>03</code>, <code>04</code>, <code>06</code> — mỗi cái in dòng "MÔ PHỎNG (không phải Kubernetes thật)" và nói giữ/bỏ gì; (c) <em>lệnh cho cụm của bạn</em>, có khung "Chưa chạy trong bài". Các demo không đo thời gian nên máy bạn ra cùng kết quả (đo trên máy soạn: macOS arm64, Node 26.8.1).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tải thư mục chạy thử</div><div class="lz-nsub">Cần Node 22+. Thư mục <code>chay/cka-7-2-taint-toleration/</code> chứa <code>lib.mjs</code> (quy tắc mô phỏng) cùng các tệp YAML; <code>js-yaml</code> có sẵn trong <code>node_modules</code> của dự án khoá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chạy sáu mô phỏng và một demo kubectl</div><div class="lz-nsub"><code>01-khop</code>, <code>02-xep-cho</code>, <code>03-daemonset</code>, <code>04-noexecute</code>, <code>05-kubectl.sh</code> (bash), <code>06-bai-tap</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa tệp, chạy lại</div><div class="lz-nsub">Trong <code>pods-dang-chay.yaml</code>, đổi <code>tolerationSeconds</code> của <code>api-failover-nhanh</code> từ 30 sang 120 rồi chạy lại <code>04</code>: ở kịch bản C, pod đó đi sau 120 giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc lại YAML</div><div class="lz-nsub"><code>node chay/cka-7-2-taint-toleration/07-doc-yaml.mjs</code> — chứng tỏ mọi tệp YAML của bài đọc được (không lỗi thụt lề).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Qua cụm của bạn</div><div class="lz-nsub">Mục 6 (nhãn + taint + pod GPU) và bài thực hành cuối bài, có "cần thấy" và "Đạt khi".</div></div></div>
</div>
<div class="out">bai-tap-nodes.yaml: Node/cp1, Node/w1, Node/w2
daemonset-node-exporter.yaml: DaemonSet/node-exporter, DaemonSet/log-agent
gpu-trainer.yaml: Deployment/gpu-trainer
khop-toleration.yaml: dữ liệu (không phải đối tượng Kubernetes)
loi-giai-pod.yaml: Pod/ml-job
nodes.yaml: Node/cp1, Node/g1, Node/s1, Node/w1, Node/w2
pod-chi-selector.yaml: Pod/ml-job-chi-selector
pod-chi-toleration.yaml: Pod/ml-job-chi-toleration
pod-thuong.yaml: Pod/web-thuong
pods-dang-chay.yaml: Pod/web-1, Pod/api-failover-nhanh, Pod/batch-bao-tri-60s, Pod/giu-lai-mai, Pod/tay-dat-w2
pods-moi.yaml: Pod/web-1, Pod/trainer-du-bo-doi, Pod/trainer-chi-co-toleration, Pod/batch-spot, Pod/web-2, Pod/web-3, Pod/web-4, Pod/web-5, Pod/tim-gpu-khong-giay-phep</div>
<p>Demo 05 là <strong>kubectl client thật</strong> (không cần cụm; <code>KUBECONFIG</code> trỏ tệp không tồn tại để không đụng cấu hình máy). Nó in số phiên bản client, các ví dụ của <code>kubectl taint --help</code> và khung Deployment — chính khung mà mục 6 thêm <code>nodeSelector</code> và <code>tolerations</code> vào:</p>
<pre><code class="language-bash">bash chay/cka-7-2-taint-toleration/05-kubectl.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl taint --help   (chỉ các dòng ví dụ)
Examples:
  # Update node 'foo' with a taint with key 'dedicated' and value 'special-user' and effect 'NoSchedule'
  # If a taint with that key and effect already exists, its value is replaced as specified
  kubectl taint nodes foo dedicated=special-user:NoSchedule
  
  # Remove from node 'foo' the taint with key 'dedicated' and effect 'NoSchedule' if one exists
  kubectl taint nodes foo dedicated:NoSchedule-
  
  # Remove from node 'foo' all the taints with key 'dedicated'
  kubectl taint nodes foo dedicated-
  
  # Add a taint with key 'dedicated' on nodes having label myLabel=X
  kubectl taint node -l myLabel=X  dedicated=foo:PreferNoSchedule
  
  # Add to node 'foo' a taint with key 'bar' and no value
  kubectl taint nodes foo bar:NoSchedule


$ kubectl create deployment gpu-trainer --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: gpu-trainer
  name: gpu-trainer
spec:
  replicas: 1
  selector:
    matchLabels:
      app: gpu-trainer
  strategy: {}
  template:
    metadata:
      labels:
        app: gpu-trainer
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}</div>
<p>Một thí nghiệm "node chết" trên cụm kind, cho người học (tắt container Docker đóng vai node — một cách mô phỏng sự cố mạng/máy rất tiện; tên container của kind là <code>&lt;tên cụm&gt;-worker</code>, cụm của bài 0.1 tên <code>labflow</code>):</p>
<pre><code class="language-bash">kubectl create deployment web --image=nginx:1.27 --replicas=4
kubectl get pods -o wide                         # ghi lại pod nào nằm ở labflow-worker
docker stop labflow-worker                       # "giết" node
kubectl get nodes -w                             # chờ STATUS đổi sang NotReady (Ctrl+C để thoát)
kubectl get nodes -o custom-columns='NAME:.metadata.name,TAINTS:.spec.taints[*].key'   # taint của cả cụm
kubectl describe node labflow-worker | grep -A3 Taints
kubectl get pods -o wide -w                      # theo dõi pod thay thế xuất hiện
docker start labflow-worker                      # đưa node trở lại</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau một lúc, STATUS của node đổi sang <code>NotReady</code>; <code>describe node</code> có dòng <code>Taints:</code> chứa khoá <code>node.kubernetes.io/unreachable</code> (hoặc <code>not-ready</code>, tuỳ cách node chết — theo tài liệu, kèm hiệu ứng NoExecute). Pod ở node đó chưa bị đuổi ngay: chỉ sau khoảng thời gian dung thứ (mặc định 300 giây theo tài liệu) mới xuất hiện pod thay thế ở node còn lại. Khi <code>docker start</code>, node quay về Ready và taint tự biến mất. <strong>Đạt khi:</strong> bạn thấy được taint tự gắn trong <code>describe node</code>, và đo bằng đồng hồ của bạn khoảng thời gian từ lúc node NotReady đến lúc pod thay thế được tạo (kết quả của một lần chạy — nó phụ thuộc cụm của bạn).</p></div>
<div class="callout danger"><p>Chỉ <code>docker stop</code> đúng container node của cụm kind <em>bài lab</em> — đừng chạm container ứng dụng thật. Trên máy có cả cuongthai.com thật hay container khác, kiểm <code>docker ps</code> trước khi gõ lệnh dừng.</p></div>
<h3>9. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<ul>
<li><strong>Giấy phép "dung thứ tất cả" bị lạm dụng.</strong> Một pod có <code>tolerations: [{operator: Exists}]</code> (như <code>giu-lai-mai</code> ở mục 3) vào được <em>mọi</em> node: control plane, node GPU đắt tiền, node dành riêng cho cơ sở dữ liệu. Kẻ xấu — hoặc một đồng nghiệp copy YAML từ mạng về — có quyền tạo pod trong một namespace có thể dùng nó để chiếm node đắt tiền (tốn tiền thuê GPU) hoặc để một pod có hại nằm cạnh các thành phần control plane. Cách phòng: RBAC hạn chế ai tạo pod (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>); chính sách admission cấm toleration <code>Exists</code> không khoá ở namespace thường (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> — ValidatingAdmissionPolicy); và tài liệu Kubernetes còn có admission controller riêng cho việc này, <code>PodTolerationRestriction</code> — tra trang Admission Controllers Reference của phiên bản bạn chạy trước khi dùng.</li>
<li><strong>Gỡ nhầm taint control plane.</strong> Lệnh <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code> hợp lệ cho cụm một node, nhưng gõ nhầm trên cụm thật thì mọi pod ứng dụng có thể đổ vào control plane. Cách phòng: khoá ngữ cảnh kubectl (bài 0.1), đọc <code>kubectl config current-context</code> trước mọi lệnh sửa, và để cấu hình taint nằm trong tệp (mục 11), không gõ tay.</li>
<li><strong>Taint NoExecute gắn nhầm.</strong> <code>kubectl taint nodes -l …</code> chọn bằng nhãn; nhãn rộng quá thì NoExecute đuổi pod khỏi nhiều node cùng lúc (mục 3: không giấy phép là đi ngay). Cách phòng: chạy lệnh chọn nhãn dưới dạng <code>kubectl get nodes -l …</code> trước để xem danh sách; bảo trì thì dùng drain (bài 3.3), không dùng NoExecute.</li>
<li><strong>Taint bảo trì quên gỡ.</strong> Bài 3.3 đã cảnh báo: node trả về mà còn taint lạ thì pod không xếp được hoặc xếp sai. Cách phòng: danh sách kiểm sau bảo trì có dòng "describe node → Taints", và cảnh báo khi node có taint tuỳ biến quá lâu.</li>
<li><strong>Khoá bị đổi tên giữa các phiên bản</strong> — xem Reddit ở mục 5: cấu hình chọn node bằng tên khoá cũ sẽ lặng lẽ không khớp nữa.</li>
</ul>
<div class="callout danger"><p>Taint và toleration <strong>không phải ranh giới bảo mật</strong>. Chúng chỉ là chỉ dẫn cho scheduler. Nếu pod của kẻ xấu đã chạy với quyền cao (ví dụ <code>nodeName</code> đặt tay, hoặc quyền sửa Deployment), taint NoSchedule không cản được; ranh giới thật là RBAC, admission và cách ly node (khoá <code>cloud-container-security</code>, sẽ học kỹ ở đó).</p></div>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy trên <strong>một</strong> VPS với Docker Compose: chỉ có một "node", nên không có chuyện "node này dành cho việc kia". Taint và toleration không có chỗ dùng — và đó là đúng.</p>
<p>Nhưng <em>ý tưởng</em> thì cuongthai.com đã làm, bằng kỷ luật thay vì bằng cơ chế. Theo tài liệu vận hành của chính trang: build ảnh trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) khi build song song, và cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Cách sửa là build ở máy nhà rồi VPS chỉ kéo ảnh về và tráo. Đó chính là một "taint bằng lời": VPS là node <em>dành riêng cho phục vụ người dùng</em>, việc build là loại pod bị "cấm vào" node đó. Điều thiếu là: không có gì <em>bắt buộc</em> điều này — một ngày nào đó ai chạy build trên VPS thì không gì chặn, ngoài thói quen và script <code>deploy-nha.sh</code>. Trên Kubernetes, bạn gắn <code>NoSchedule</code> và hệ thống tự thi hành.</p>
<p><strong>Khi nào đáng dùng taint?</strong> Khi cụm có ít nhất hai loại node khác nhau về chức năng hoặc giá (node GPU, node spot rẻ nhưng có thể bị thu hồi, node có đĩa nhanh cho cơ sở dữ liệu, node của đội riêng), hoặc nhiều đội dùng chung và cần bảo vệ node nào đó. Một cụm ba node giống hệt nhau cho một ứng dụng thì không cần — mặc định của kubeadm (taint control plane) là đủ.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Taint có sẵn từ lúc node ra đời.</strong> Gắn taint bằng tay sau khi node đã tham gia cụm tạo ra một khoảng hở: pod kịp đổ vào trước khi biển được treo. Vì vậy cụm tự host dùng <code>nodeRegistration.taints</code> trong tệp cấu hình kubeadm cho <code>InitConfiguration</code>/<code>JoinConfiguration</code> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) hoặc cờ <code>--register-with-taints</code> của kubelet, để node đăng ký cùng taint ngay lập tức; tệp này nằm trong Git cùng cấu hình cụm. Cụm managed (EKS/GKE/AKS) thì thường cho khai nhãn và taint ở cấp nhóm node (node group/node pool), để mọi node mới do bộ tự mở rộng thêm đều có sẵn — kiểm tài liệu của nhà cung cấp bạn dùng.</li>
<li><strong>Quy ước đặt tên khoá</strong> ghi vào tài liệu nội bộ: ví dụ <code>dedicated=&lt;đội&gt;</code> cho node riêng của đội, <code>hardware=gpu</code> cho nhãn, tránh mỗi đội tự nghĩ ra một kiểu.</li>
<li><strong>Mọi thay đổi taint là thay đổi cụm</strong>: đi qua change request; bảo trì thì dùng drain (bài 3.3), có thông báo, và danh sách kiểm xác nhận không còn taint tạm.</li>
<li><strong>Runbook "pod Pending / pod bị đuổi"</strong>: <code>describe pod</code> → đọc FailedScheduling (bài 7.1) → nếu <code>untolerated taint</code> thì <code>describe node | grep Taints</code>; với pod bị đuổi, <code>get events</code> tìm lý do và đối chiếu với <code>NotReady</code> của node (bài 10.2). Cảnh báo: node NotReady quá vài phút, node có taint tuỳ biến quá lâu.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> sẽ gặp cái này thế này: được giao đọc, chưa được sửa. Việc làm được ngay: <code>kubectl get nodes -o wide</code>, <code>kubectl describe node &lt;tên&gt; | grep -A3 Taints</code>, giải thích với mentor vì sao một pod Pending (nhờ mục 6) — và <em>không</em> tự gỡ taint của người khác để "cho pod chạy".</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Thời gian gợi ý: 8 phút.</strong> Đề: <em>Cụm có ba node: cp1, w1, w2. Hãy dành node w2 cho đội ML: (1) gắn nhãn <code>team=ml</code> và taint <code>team=ml:NoSchedule</code> lên w2; (2) tạo pod <code>ml-job</code> (ảnh <code>busybox:1.36</code>, lệnh <code>sleep 3600</code>) chỉ chạy được trên w2; (3) chứng minh một pod thường không vào w2.</em></p>
<p>Lời giải từng lệnh (lệnh imperative sinh khung, rồi thêm hai mục vào YAML):</p>
<pre><code class="language-bash">kubectl label node w2 team=ml
kubectl taint node w2 team=ml:NoSchedule
kubectl run ml-job --image=busybox:1.36 --dry-run=client -o yaml -- sleep 3600 &gt; ml-job.yaml
# sửa ml-job.yaml: thêm spec.nodeSelector {team: ml} và spec.tolerations (key team, Equal, value ml, effect NoSchedule)
kubectl apply -f ml-job.yaml
kubectl get pod ml-job -o wide
kubectl run web-thuong --image=nginx:1.27
kubectl get pod web-thuong -o wide
kubectl describe node w2 | grep -A1 Taints</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> pod <code>ml-job</code> có cột NODE là <code>w2</code> và STATUS Running; <code>web-thuong</code> nằm ở <code>w1</code> (không bao giờ ở w2, không ở cp1 vì taint control plane); dòng Taints của w2 có <code>team=ml:NoSchedule</code>. <strong>Đạt khi:</strong> cả ba điều đó đúng. (Tên node trong đề là giả định — dùng tên thật trên cụm của bạn.)</p></div>
<p>Phần "chấm" bằng mô phỏng — <code>06-bai-tap.mjs</code> áp đúng hai lệnh đầu lên <code>bai-tap-nodes.yaml</code> rồi hỏi từng pod (<code>loi-giai-pod.yaml</code> là lời giải đúng; <code>pod-chi-toleration.yaml</code> và <code>pod-chi-selector.yaml</code> là hai đáp án thiếu một nửa; <code>pod-thuong.yaml</code> là pod thường):</p>
<pre><code class="language-bash">node chay/cka-7-2-taint-toleration/06-bai-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Chấm bài tập: mô phỏng đúng hai lệnh của lời giải (label + taint trên w2) rồi hỏi từng pod "được xếp vào node nào?".
Bỏ qua: tài nguyên, chấm điểm. "Được phép" = qua lọc taint + nodeSelector.

node cp1: taints=[node-role.kubernetes.io/control-plane:NoSchedule] labels={"node-role.kubernetes.io/control-plane":""}
node w1: taints=[] labels={}
node w2: taints=[team=ml:NoSchedule] labels={"team":"ml"}

ml-job                 được phép vào: w2
ml-job-chi-toleration  được phép vào: w1, w2
ml-job-chi-selector    được phép vào: (không node nào → Pending)
web-thuong             được phép vào: w1</div>
<p>Chỉ có <code>ml-job</code> đúng: đáp án thiếu nhãn để lọt cả <code>w1</code> (đẩy nhưng không hút — mục 6); đáp án thiếu toleration Pending vì không qua nổi biển. Pod thường bị giữ ngoài <code>w2</code>. Tệp lời giải đầy đủ:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: ml-job
spec:
  nodeSelector:
    team: ml
  tolerations:
    - key: team
      operator: Equal
      value: ml
      effect: NoSchedule
  containers:
    - name: job
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Taint và toleration là gì? NoSchedule khác NoExecute thế nào?"</strong> Mẫu: taint là dấu hiệu gắn lên node để đẩy pod ra; toleration gắn lên pod để được phép vào node có taint khớp. NoSchedule chỉ chặn pod mới; NoExecute còn đuổi pod đang chạy không có toleration. Đào sâu: "Pod có toleration thì chắc chắn được xếp vào node đó?" — Không, toleration chỉ cho phép; muốn chọn node phải thêm nodeSelector/affinity. Lỗi hay gặp: nghĩ taint "hút" pod về.</li>
<li><strong>Intern/fresher — "Vì sao pod của tôi không chạy ở control plane?"</strong> Mẫu: kubeadm gắn taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code> cho node đó; pod thường không có toleration. Đào sâu: "Cụm một node thì làm sao?" — gỡ taint bằng <code>kubectl taint nodes --all node-role.kubernetes.io/control-plane-</code>. Lỗi hay gặp: quên dấu <code>-</code> ở cuối nên lệnh lại thêm taint hoặc báo lỗi.</li>
<li><strong>1–2 năm — "Node chết thì sau bao lâu pod chạy lại ở nơi khác, và chỉnh thế nào?"</strong> Mẫu: kubelet ngừng báo → node gắn taint <code>unreachable</code> NoExecute → pod có toleration 300 giây do cụm thêm sẵn → hết hạn bị đuổi → ReplicaSet tạo pod mới → scheduler đặt. Chỉnh bằng toleration <code>tolerationSeconds</code> cho <code>not-ready</code>/<code>unreachable</code> trong pod. Đào sâu: "Đặt 5 giây có sao không?" — mạng chập chờn làm pod chuyển liên tục; ứng dụng có trạng thái còn có nguy cơ hai bản cùng chạy. Lỗi hay gặp: nói "tức thì", hoặc quên rằng pod DaemonSet không bị đuổi.</li>
<li><strong>3+ năm — "Thiết kế node pool cho GPU dùng chung nhiều đội, tránh bị lạm dụng."</strong> Mẫu: nhãn + taint đặt ngay lúc node đăng ký (kubeadm <code>nodeRegistration.taints</code> hoặc cấu hình node pool của nhà cung cấp); pod GPU khai nodeSelector/affinity và extended resource; <code>ExtendedResourceToleration</code> hoặc chính sách admission thêm toleration đúng và cấm toleration <code>Exists</code> rộng ở namespace thường; quota GPU theo namespace (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>); DaemonSet giám sát có toleration. Đào sâu: "Taint có phải ranh giới bảo mật?" — không, chỉ là chỉ dẫn lập lịch; ranh giới là RBAC, admission, cách ly. Lỗi hay gặp: chỉ gắn taint rồi tin rằng pod GPU sẽ tự đến đúng node.</li>
</ul>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<p>Nhãn, nodeSelector và affinity (nửa "hút" còn thiếu): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>. PriorityClass, chiếm chỗ và đuổi do áp lực tài nguyên: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>. Static pod và DaemonSet: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>. Lab chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a> (mốc dự án 7: node GPU giả lập). Hạn mức để một đội không ăn hết cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>. Node NotReady gỡ lỗi: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>. Bảo trì an toàn bằng drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. Chính sách admission cấm toleration rộng: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>. Ngoài khoá này: Pod, Deployment, PodDisruptionBudget từ phía người viết ứng dụng ở khoá <a href="/courses/kubernetes">kubernetes</a> (bài PDB 6.4 đang soạn — sẽ học kỹ ở đó); rủi ro và cách ly node ở khoá <code>cloud-container-security</code> (sẽ học kỹ ở đó).</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-khop.mjs</code>. Trong <code>khop-toleration.yaml</code> thêm một toleration thứ mười: <code>{key: dedicated, operator: Exists, effect: NoExecute}</code>, đoán trước KHỚP hay KHÔNG rồi chạy lại để kiểm.</li>
<li>Chạy <code>04-noexecute.mjs</code>. Trong <code>pods-dang-chay.yaml</code> đổi <code>tolerationSeconds</code> của <code>api-failover-nhanh</code> từ 30 sang 120, chạy lại và viết ra giấy dòng nào đổi ở kịch bản C.</li>
<li>Trên cụm kind của bạn, làm mục 6 (nhãn + taint + <code>gpu-trainer.yaml</code>), rồi thử thêm <code>kubectl taint nodes labflow-worker maintenance=dec:NoExecute</code> khi có Deployment <code>web</code> đang chạy; quan sát pod di chuyển rồi gỡ taint bằng dấu <code>-</code>.</li>
<li><strong>Mốc dự án 7 (phần 2):</strong> ghi tệp <code>node-gpu-gia-lap.md</code> cho cụm LabFlow: tên node, nhãn, taint, một pod GPU, một DaemonSet giám sát có toleration, và một dòng "vì sao không dùng NoExecute để bảo trì".</li>
</ol><p><strong>Đạt khi:</strong> bạn đoán đúng kết quả bước 1 và 2 trước khi chạy, và trong bước 3 <code>kubectl get pods -o wide</code> cho thấy pod <code>web-…</code> không còn ở node vừa gắn NoExecute.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Taint (vết ố — biển "phòng dành riêng")</span><span class="v">dấu key=value:effect gắn lên node để đẩy pod không có giấy phép.</span></div>
  <div class="kv"><span class="k">Toleration (sự dung thứ — giấy phép)</span><span class="v">khai ở pod, cho phép pod vào node có taint khớp; không ép pod vào node đó.</span></div>
  <div class="kv"><span class="k">Effect (hiệu ứng)</span><span class="v">NoSchedule chặn pod mới; PreferNoSchedule chỉ "cố tránh"; NoExecute chặn pod mới và đuổi pod đang chạy.</span></div>
  <div class="kv"><span class="k">tolerationSeconds (số giây dung thứ)</span><span class="v">thời hạn pod được ở lại sau khi taint NoExecute xuất hiện.</span></div>
  <div class="kv"><span class="k">Operator Equal / Exists (toán tử bằng / có tồn tại)</span><span class="v">Equal so key và value; Exists chỉ cần có key.</span></div>
  <div class="kv"><span class="k">DaemonSet (bộ điều khiển "mỗi node một pod")</span><span class="v">tự được thêm toleration cho các taint sự cố của node, không cho taint do bạn đặt.</span></div>
  <div class="kv"><span class="k">Extended resource (tài nguyên mở rộng)</span><span class="v">loại tài nguyên ngoài CPU/RAM, như GPU, do device plugin khai báo.</span></div>
  <div class="kv"><span class="k">Eviction (đuổi pod)</span><span class="v">buộc pod rời node; do taint NoExecute hoặc do kubelet khi node thiếu tài nguyên.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Taint ở node đẩy pod ra, toleration ở pod cho phép quay lại; toleration chỉ <em>cho phép</em>, muốn <em>chọn</em> node phải thêm nhãn và nodeSelector/affinity.</li>
<li>NoSchedule chặn pod mới, PreferNoSchedule chỉ trừ điểm, NoExecute đuổi cả pod đang chạy — kể cả pod đặt nodeName tay.</li>
<li>Khớp toleration cần đúng key, operator, value, effect; sai một chữ là pod bị lọc như không có giấy phép.</li>
<li>Control plane có taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code>; DaemonSet tự có toleration cho taint sự cố nhưng không cho taint của bạn.</li>
<li>Node ốm được gắn taint tự động; pod mặc định ở lại thêm 300 giây trước khi bị đuổi, đổi bằng toleration <code>tolerationSeconds</code> trong pod.</li>
<li>Taint không phải ranh giới bảo mật; gắn taint lúc node đăng ký, giữ cấu hình trong Git, bảo trì bằng drain.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Trang chính thức: ba hiệu ứng, toán tử, tolerationSeconds, taint tự động, toleration của DaemonSet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/labels-annotations-taints/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Well-Known Labels, Annotations and Taints</span><span class="lc-sub">Danh mục nhãn và taint chuẩn như node.kubernetes.io/not-ready, unreachable, out-of-service.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">nodeSelector và affinity — nửa "hút" mà taint không có.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Cách bảo trì node chuẩn, tôn trọng PodDisruptionBudget.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Trang dựng cụm, gồm mục cô lập node control plane.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do các đội tự kể lại (gồm vụ Reddit 2023).</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã giới thiệu taint và scheduler ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Node affinity, pod affinity and anti-affinity, topology spread constraints|||7.3 — Node affinity, pod affinity và anti-affinity, topology spread constraints",
      slug: "cka-7-3-affinity",
      type: "LESSON",
      isFreePreview: true,
      description: "nodeSelector và node affinity, bắt buộc và ưu tiên, pod affinity/anti-affinity, topology spread qua các zone và các kiểu ràng buộc quá chặt làm pod Pending mãi, kèm mô phỏng chạy thật và tác vụ kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Scheduling</span>
<h2>Labels are the "signposts": node affinity picks the room, pod affinity picks the neighbours, topology spread evens things out — and a rule written too tight leaves a pod Pending forever</h2>
<p class="lead">Lesson 7.2 left half of the story open: a taint only <em>pushes</em> pods away, and to <em>pull</em> a pod to the right place you need labels and affinity. After this lesson you can write nodeSelector and node affinity, tell "required" from "preferred", spread replicas across zones with topology spread constraints, use pod affinity/anti-affinity when a pod must sit next to — or away from — another pod, and read why a rule written too tight keeps a pod Pending for good.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-3-affinity/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-3-affinity/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — how the scheduler decides</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — taints and tolerations</a>: the scheduler runs two stages, <em>filter</em> (drop unsuitable nodes) then <em>score</em> (pick the best of the rest); the NodeAffinity, PodTopologySpread and InterPodAffinity plugins sit in both. Lesson 7.2 ended with: a toleration only <em>allows</em>, to <em>choose</em> a node you must add labels plus nodeSelector/affinity — and promised this lesson.</p></div>
<p>Labels and nodeSelector are cluster-user knowledge from the <a href="/courses/kubernetes">kubernetes</a> course (its labels/selectors lesson is still being written — you will learn it in depth there; here I explain just enough). This lesson goes into the <em>admin side</em>: writing placement rules correctly, reading the events when they go wrong, and understanding what each rule costs (some slow the scheduler down, some jam a rollout). The CKA curriculum has Workloads &amp; Scheduling (15%), which includes node affinity, and Troubleshooting (30%) — "Pending pod" is the most common ailment of that area (curriculum as read on the official page on 08/12/2026).</p>
<p>One picture for the whole lesson: the building (cluster) has floors (zones) and rooms (nodes). <strong>nodeSelector / node affinity</strong> is the room application: "I only live in a room with an <em>ssd</em> sign". <strong>Pod affinity</strong> is "put me next to the sales team". <strong>Pod anti-affinity</strong> is "do not put me in the same room as another copy of myself". <strong>Topology spread</strong> is the building manager's rule: "every floor must hold about the same number of copies".</p>
<h3>2. nodeSelector and node affinity: one job, two levels of expression</h3>
<p>A <strong>label</strong> is a <code>key=value</code> pair attached to an object. Every node already has a few: <code>kubernetes.io/hostname</code> (the machine name) and, on cloud clusters, usually <code>topology.kubernetes.io/zone</code> (the zone — set by the provider; the official page says most clusters fill in "well-known" labels such as <code>kubernetes.io/hostname</code> automatically). On kubeadm or kind clusters the zone label does <em>not</em> exist by itself — you add it with <code>kubectl label node</code> (section 8).</p>
<p><strong>nodeSelector</strong> is the shortest form: a <code>key: value</code> map; the pod may only go to a node that has <em>every</em> listed label. <strong>Node affinity</strong> does the same job but says more: operators (<code>In</code>, <code>NotIn</code>, <code>Exists</code>, <code>DoesNotExist</code>, <code>Gt</code>, <code>Lt</code>), several alternatives, and above all a <em>soft</em> version ("preferred") next to the <em>hard</em> one ("required"). If a pod declares both, the docs say <em>both</em> must be satisfied.</p>
<table><thead><tr><th>Operator</th><th>Meaning</th><th>Example in this lesson</th></tr></thead><tbody>
<tr><td><code>In</code></td><td>the label value is in the list</td><td><code>disk In [ssd]</code></td></tr>
<tr><td><code>NotIn</code></td><td>the value is not in the list (a node without the label also passes)</td><td><code>disk NotIn [hdd]</code></td></tr>
<tr><td><code>Exists</code> / <code>DoesNotExist</code></td><td>the label key just has to exist / not exist, value ignored</td><td>—</td></tr>
<tr><td><code>Gt</code> / <code>Lt</code></td><td>greater / less than; the label value and the compared value must be integers</td><td><code>example.com/cpu-gen Gt 2</code></td></tr>
</tbody></table>
<p>With <code>Gt</code>/<code>Lt</code>, <code>values</code> must hold <em>exactly one</em> element — an integer written as a string; with two elements the API rejects the pod at <code>kubectl apply</code>. The <code>gt-cpu-gen</code> pod in <code>pods-node.yaml</code> uses exactly this shape; here is the piece to remember:</p>
<pre><code class="language-yaml">- key: example.com/cpu-gen
  operator: Gt
  values: ["2"]   # one element, an integer written as a string; a node labelled cpu-gen=3 passes, =2 does not</code></pre>
<p>The two pods below do the same thing: run only on nodes with <code>disk=ssd</code>. The lesson's <code>pods-node.yaml</code> holds all nine test pods:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: chi-selector
spec:
  nodeSelector:
    disk: ssd
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: affinity-in
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p>Note the long field name <code>requiredDuringSchedulingIgnoredDuringExecution</code>. Read it in pieces: <em>required</em> = mandatory; <em>DuringScheduling</em> = at the moment the scheduler places the pod; <em>IgnoredDuringExecution</em> = if the node's labels change after the pod is already running, <em>ignore</em> it and keep the pod. The docs put it this way: "if the node labels change after Kubernetes schedules the Pod, the Pod continues to run". So affinity is not continuous protection: removing a label from a node does not evict anything. To evict, drain (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) or use a NoExecute taint (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">nodeSelector</span><span class="lz-d">Every label in the map must match (AND). No operators, no "preferred".</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">required node affinity</span><span class="lz-d">Hard like nodeSelector, but with operators and several alternative terms.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">preferred node affinity</span><span class="lz-d">Soft: matching nodes earn points; non-matching ones are still used if nothing else is left.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">pod (anti)affinity, spread</span><span class="lz-d">They do not look at node labels but at <em>where other pods already are</em> (sections 5–6).</span></div>
</div>
<p>One detail people get wrong: <strong>AND or OR?</strong> Inside <code>nodeSelectorTerms</code>, separate <em>terms</em> (each <code>-</code> at that level) are <strong>ORed</strong>; the <code>matchExpressions</code> inside <em>one</em> term are <strong>ANDed</strong> (the docs: terms are ORed, expressions are ANDed). One dash of difference, a completely different meaning. Here are "ssd" and "zone-b" side by side:</p>
<pre><code class="language-yaml"># AND: one term, two expressions — the node must be ssd AND zone-b
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<pre><code class="language-yaml"># OR: two terms — the node needs ssd OR zone-b
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
          - matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<p>Now run the simulation on all nine pods. <code>01-node-affinity.mjs</code> reads <code>nodes.yaml</code> (six nodes: <code>cp1</code> carries the control-plane taint; <code>w1</code>…<code>w5</code> sit in three zones) and <code>pods-node.yaml</code>, then prints which node each pod may enter. <strong>Simulation</strong>: it keeps the AND/OR rule, the six operators and "taints filter before labels"; it ignores resources and scoring (a hand-written model of the docs, not the real scheduler).</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/01-node-affinity.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: nodeSelector (AND mọi nhãn); required node affinity (OR giữa các term, AND giữa các biểu thức trong một term); toán tử In/NotIn/Exists/DoesNotExist/Gt/Lt; taint lọc TRƯỚC nhãn.
Bỏ qua: tài nguyên, chấm điểm, matchFields, các plugin khác.

node → nhãn disk / zone / cpu-gen:
  cp1: disk=- zone=zone-a cpu-gen=-  (có taint control-plane)
  w1: disk=ssd zone=zone-a cpu-gen=3
  w2: disk=hdd zone=zone-a cpu-gen=2
  w3: disk=ssd zone=zone-b cpu-gen=3
  w4: disk=hdd zone=zone-b cpu-gen=2
  w5: disk=ssd zone=zone-c cpu-gen=3

chi-selector           → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
affinity-in            → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
zone-in                → w1,w2,w3,w4   [loại: cp1:taint w5:nhãn]
notin-hdd              → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
and-hai-bieu-thuc      → w3   [loại: cp1:taint w1:nhãn w2:nhãn w4:nhãn w5:nhãn]
or-hai-term            → w1,w3,w4,w5   [loại: cp1:taint w2:nhãn]
selector-va-affinity   → w3   [loại: cp1:taint w1:nhãn w2:nhãn w4:nhãn w5:nhãn]
gt-cpu-gen             → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
doi-nvme               → Pending (0/6 nodes are available: node(s) didn't match Pod's node affinity/selector)   [loại: cp1:taint w1:nhãn w2:nhãn w3:nhãn w4:nhãn w5:nhãn]</div>
<p>Reading it: <code>chi-selector</code>, <code>affinity-in</code> and <code>notin-hdd</code> give the same set (<code>w1,w3,w5</code>) — three spellings, one meaning. <code>and-hai-bieu-thuc</code> leaves only <code>w3</code> (ssd <em>and</em> zone-b), while <code>or-hai-term</code> opens up four nodes. <code>selector-va-affinity</code> shows that nodeSelector plus affinity must <em>both</em> hold (only <code>w3</code>). <code>doi-nvme</code> has no matching node, so it is Pending. Also note <code>cp1</code> always sits in the "excluded" column because of its <em>taint</em> — the scheduler filters taints before labels (lesson 7.1), so on a real cluster the reason you read for <code>cp1</code> is "untolerated taint", not "didn't match … affinity".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one misplaced dash turns "AND" into "OR".</strong> You want "ssd and zone-b" but split it into two <code>-</code> items under <code>nodeSelectorTerms</code>: the pod may now enter ssd nodes in other zones and hdd nodes in zone-b — wider than you meant, and no error is raised. Avoid it: put every "and" condition inside <em>one</em> term; after writing, ask "which nodes match?" and check with <code>kubectl get nodes -l …</code> or the simulation.</p></div>
<h3>3. Required and preferred: the two levels of "must" and "should"</h3>
<p>Every kind of affinity comes in two versions. <strong>required…</strong> is a hard gate in the <em>filter</em> stage: a non-matching node is dropped, and when no node matches the pod stays Pending. <strong>preferred…</strong> is bonus points in the <em>score</em> stage: each preference has a <code>weight</code> (1 to 100); for each node the scheduler adds up the weights of the preferences it matches, and that sum is added to the node's score together with the scores of the other plugins (per the official page). A node matching nothing can still win if other factors give it a high score — and it is still used when no other node is left.</p>
<p>The first pod in <code>pods-uu-tien.yaml</code> combines both: <em>required</em> zone-a or zone-b, <em>preferring</em> ssd nodes (weight 80) and zone-b (weight 30):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: uu-tien-ssd-va-zone-b
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-a", "zone-b"]
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 80
          preference:
            matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
        - weight: 30
          preference:
            matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<p>Run <code>02-uu-tien.mjs</code> to see each node's weight sum. <strong>Simulation</strong>: it keeps "required filters, preferred adds weights" and ignores every other scoring plugin. The ranking here is only a priority order (largest weight sum wins, ties go to the node with less cpu already placed) — the real scheduler adds the scores of many plugins and the docs page publishes no weights, so do not memorise any number:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/02-uu-tien.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: required lọc; preferred cộng weight của các preference khớp (theo tài liệu: "adds the value of the weight ... to a sum").
Bỏ qua: các plugin chấm điểm khác. Xếp hạng ở đây là THỨ TỰ ƯU TIÊN (tổng weight lớn nhất, hoà thì node ít cpu đã đặt hơn, hoà nữa theo tên), KHÔNG phải điểm có trọng số của scheduler thật.

pod uu-tien-ssd-va-zone-b
  tổng weight preferred theo node: cp1=loại w1=80 w2=0 w3=110 w4=30 w5=loại
  → w3
pod uu-tien-nvme-khong-ai-co
  tổng weight preferred theo node: cp1=loại w1=0 w2=0 w3=0 w4=0 w5=0
  → w1
pod bat-buoc-nvme-khong-ai-co
  tổng weight preferred theo node: cp1=loại w1=loại w2=loại w3=loại w4=loại w5=loại
  → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 5 node(s) didn't match Pod's node affinity/selector.</div>
<p>Reading it: for the first pod <code>w3</code> is both ssd and zone-b, so it earns 80 + 30 = 110, well ahead of <code>w1</code> (ssd only, 80) and <code>w4</code> (zone-b only, 30); <code>w5</code> is dropped because zone-c is outside the required part. The second pod only prefers "nvme", which no node has: every node scores 0 and the pod is <em>still placed</em> (on <code>w1</code>). The third pod swaps "preferred" for "required" with the same nvme condition: no node passes the gate, Pending. One word — two completely different behaviours.</p>
<p>The "soft" syntax of <em>pod</em> affinity/anti-affinity differs slightly (<code>podAffinityTerm</code> instead of <code>preference</code>) — YAML sample in section 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using "preferred" and trusting it as a promise.</strong> You prefer ssd nodes for the database and relax; one night the ssd nodes fill up and the pod lands on a slow hdd node with no warning. The opposite mistake — "required" for something that is only a taste — leaves the pod Pending when ssd nodes are full. Avoid it: ask "if no place meets this condition, is running somewhere else better or worse than not running?" — better: preferred; worse: required.</p></div>
<h3>4. Pod affinity and anti-affinity: look at other pods, not at node labels</h3>
<p>Sometimes the placement condition is not on the node but on <em>other pods running there</em>: "the cache must share a node with web so they talk over the machine's internal network" (affinity — likes to be close), or "two copies of web must not share a node, or one dead node takes both" (anti-affinity — keeps away). A rule has three parts:</p>
<table><thead><tr><th>Field</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>labelSelector</code></td><td>picks the "target" pods by the labels of the <em>pods</em> (not node labels)</td></tr>
<tr><td><code>topologyKey</code></td><td>the <em>node</em> label key that defines a "domain": <code>kubernetes.io/hostname</code> = each node is its own domain; <code>topology.kubernetes.io/zone</code> = each zone is a domain</td></tr>
<tr><td><code>namespaces</code> / <code>namespaceSelector</code></td><td>which namespaces the rule looks at; empty means only the pod's own namespace (<code>namespaceSelector</code> has been stable since Kubernetes 1.24 per the official page)</td></tr>
<tr><td>required… / preferred…</td><td>hard or soft, as in section 3 (the soft version adds <code>weight</code>)</td></tr>
</tbody></table>
<p>Read a rule as a sentence: "this pod <em>must be in the same domain as</em> (affinity) / <em>must not be in the same domain as</em> (anti-affinity) any pod with label …, where the domain is defined by node label …". With <code>topologyKey: kubernetes.io/hostname</code> "same domain" means "same node". With <code>topology.kubernetes.io/zone</code> it means "same zone" — two pods on different nodes still count as "same domain" if they share a zone.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cluster</span><span class="lz-v">the building — holds every domain</span></div>
  <div class="lz-layer"><span class="lz-k">Zone domain (<code>topology.kubernetes.io/zone</code>)</span><span class="lz-v">a floor: zone-a holds w1, w2; zone-b holds w3, w4; zone-c holds w5</span></div>
  <div class="lz-layer"><span class="lz-k">Node domain (<code>kubernetes.io/hostname</code>)</span><span class="lz-v">each room: w1, w2, w3, w4, w5 — one domain per room</span></div>
  <div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">the residents: an affinity rule asks "does this domain already hold a pod with label X?"</span></div>
</div>
<p><code>web-anti-ssd.yaml</code> is a three-replica Deployment <code>web</code> that runs only on ssd nodes, at most one copy per node:</p>
<pre><code class="language-yaml">    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: disk
                    operator: In
                    values: ["ssd"]
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            - labelSelector:
                matchLabels:
                  app: web
              topologyKey: kubernetes.io/hostname</code></pre>
<p>The <strong>soft</strong> (preferred) form of pod anti-affinity — file <code>web-anti-mem.yaml</code> — has a different syntax from node affinity, and beginners often type it wrong. Soft node affinity is <code>weight</code> + <code>preference</code>; soft pod affinity/anti-affinity is <code>weight</code> + <code>podAffinityTerm</code>, and only <em>inside</em> <code>podAffinityTerm</code> do <code>labelSelector</code> and <code>topologyKey</code> live:</p>
<pre><code class="language-yaml">        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchLabels:
                    app: web
                topologyKey: kubernetes.io/hostname</code></pre>
<p>Meaning: "try to avoid a node that already has an <code>app=web</code> pod, strength 100 on a 1–100 scale, but if no other node is left, place it anyway". This is the way out of the stuck rolling update in section 6: the fourth copy is not forbidden, only scored lower.</p>
<p>Run <code>03-anti-affinity.mjs</code>. <strong>Simulation</strong>: it keeps the required affinity/anti-affinity rule by <code>topologyKey</code>, including the symmetric direction (a <em>running</em> pod whose anti-affinity targets the new pod also blocks it) and the rule "the first pod that matches its own selector may be placed" (per the official page); it ignores namespaces and every condition besides cpu. Part A — three replicas land on the three ssd nodes, then we scale to four:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/03-anti-affinity.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: required pod (anti)affinity theo topologyKey (kể cả chiều đối xứng: anti-affinity của pod ĐANG CHẠY nhắm vào pod mới); pod đầu tiên tự khớp nhãn của chính nó được xếp; topology spread DoNotSchedule.
Bỏ qua: namespace (mọi pod ở một namespace), tài nguyên ngoài cpu, chấm điểm có trọng số, preemption.
…
A. web: 3 bản, chỉ node ssd (w1,w3,w5), required anti-affinity theo hostname
  web-1            → w1
  web-2            → w3
  web-3            → w5
  — scale lên 4 bản —
  web-4            → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod anti-affinity rules, 2 node(s) didn't match Pod's node affinity/selector.</div>
<p>The fourth replica is Pending: each of the three ssd nodes already holds one <code>web</code>, the two hdd nodes are dropped by nodeAffinity, <code>cp1</code> by its taint. Read the combined message: <em>"3 node(s) didn't match pod anti-affinity rules"</em> is the InterPodAffinity plugin's sentence (this string comes from the scheduler source); the other groups come from the taint and nodeAffinity. The right way to read it: add up the numbers in the <code>FailedScheduling</code> event until they equal the node count, then ask "which plugin dropped this group?". Note the braces <code>{…}</code> on the taint line (here <code>{node-role.kubernetes.io/control-plane: }</code>) depend on the scheduler version — older ones print only <code>taint(s)</code> — so the string on your kind cluster may differ a little; the simulated strings only illustrate how the node counts add up.</p>
<p>The remaining two scenarios — part C: <code>cache</code> <em>must</em> share a node with a <code>web</code> pod (affinity), plus a "lonely" pod that wants to sit next to a pod labelled <code>app=khong-ton-tai</code>; part D: the running pod <code>db-1</code> on <code>w5</code> forbids <code>role=batch</code> pods on its node, then a batch pod pinned to <code>w5</code> by a hostname nodeSelector:</p>
<div class="out">C. cache BẮT BUỘC cùng node với một pod web (pod affinity)
  cache            → w1
  tim-ban-dong-hanh → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 5 node(s) didn't match pod affinity rules.

D. db-1 (đang chạy ở w5) cấm pod role=batch cùng node; batch-bao-cao bị ghim vào w5 bằng nodeSelector hostname
  batch-bao-cao    → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 4 node(s) didn't match Pod's node affinity/selector, 1 node(s) didn't satisfy existing pods anti-affinity rules.</div>
<p>Part C: <code>cache</code> lands on <code>w1</code> — a node that already has <code>web-1</code>. The lonely pod is Pending: no pod carries the label it needs and it does not match its own selector (if it <em>did</em> match itself, then per the docs the first pod is still placed when it passes all other checks — that is how clusters of replicas that "like each other" ever start). Part D shows the symmetric direction: the batch pod declares no anti-affinity at all, but the running <code>db-1</code> does, so <code>w5</code> is dropped with <em>"didn't satisfy existing pods anti-affinity rules"</em> — remember this message: the cause sits in <em>another</em> pod, not the one you are looking at.</p>
<div class="callout warn"><p><strong>The price.</strong> According to the official page, affinity/anti-affinity between pods "require substantial amounts of processing which can slow down scheduling in large clusters significantly", and the docs advise <em>against</em> using it in clusters larger than several hundred nodes. Topology spread (section 5) is the lighter choice for "spreading". Anti-affinity also needs every node to carry the <code>topologyKey</code> label — if some nodes lack it, the docs warn of unintended behaviour.</p></div>
<h3>5. Topology spread constraints: spreading replicas evenly by domain</h3>
<p>Anti-affinity can only say "at most one copy per domain". It cannot say "about the same number per zone": eight replicas over three zones is 3-3-2, not "one per zone". That is the job of <strong>topologySpreadConstraints</strong>. The idea: count the pods (matching <code>labelSelector</code>) in every domain; for a candidate node ask "if I put the pod in this node's domain, how much will that domain exceed the emptiest one?". That number is the <strong>skew</strong>. The lesson's simulation computes <code>skew = (pods already in the candidate domain) + 1 − (pods in the emptiest domain)</code>, where "+1" is the pod being placed. The docs page describes skew as the difference from the global minimum; the plus-one arithmetic is my reading of the source and of the page's examples, so check it yourself on the numeric example below. A skew above <code>maxSkew</code> drops the node (with <code>DoNotSchedule</code>).</p>
<table><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>maxSkew</code></td><td>the largest allowed imbalance (required, greater than 0); skew is the pod-count gap between the candidate domain and the emptiest domain</td></tr>
<tr><td><code>topologyKey</code></td><td>the node label that defines a "domain", as in section 4</td></tr>
<tr><td><code>whenUnsatisfiable</code></td><td><code>DoNotSchedule</code> (default) = hard gate, Pending if maxSkew would be exceeded; <code>ScheduleAnyway</code> = still place, only prefer nodes that reduce the skew</td></tr>
<tr><td><code>labelSelector</code></td><td>which pods are counted (usually the workload's own labels)</td></tr>
<tr><td><code>minDomains</code></td><td>optional; if omitted it behaves as 1; the official page says the field is available from v1.30</td></tr>
<tr><td><code>nodeAffinityPolicy</code> / <code>nodeTaintsPolicy</code></td><td>whether nodes failing affinity/taints count when counting domains; defaults are Honor (respect affinity) and Ignore (ignore taints); the page lists both as GA since v1.33</td></tr>
<tr><td><code>matchLabelKeys</code></td><td>adds label keys taken from the pod itself (typically <code>pod-template-hash</code>) so only the same revision is counted</td></tr>
</tbody></table>
<p>A rule spreading 6 <code>web</code> replicas over zones with at most 1 difference (file <code>web-spread-zone.yaml</code>; the excerpt is the <code>topologySpreadConstraints</code> part of the template):</p>
<pre><code class="language-yaml">    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: web</code></pre>
<p>A numeric example, with zone-a = 1 pod, zone-b = 1 pod, zone-c = 0 pods: adding to zone-a gives skew 1 + 1 − 0 = 2 &gt; 1 (dropped); adding to zone-c gives 0 + 1 − 0 = 1 (allowed). Both happen in the simulation <code>04-topology-spread.mjs</code>, which reads <code>nodes.yaml</code> and three variants: <strong>A</strong> the cluster has room, <strong>B</strong> a db pod has taken all 2 cpu of <code>w5</code> (zone-c), <strong>C</strong> like B but <code>ScheduleAnyway</code>. <strong>Simulation</strong>: it keeps the skew formula, eligible domains from nodeSelector/affinity, the Honor/Ignore defaults; it ignores <code>minDomains</code>, <code>matchLabelKeys</code>, namespaces and weighted scoring:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/04-topology-spread.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: skew = (số pod khớp trong miền ứng viên) + 1 − (số pod ít nhất trong MỌI miền hợp lệ); DoNotSchedule loại node nếu skew &gt; maxSkew; ScheduleAnyway chỉ ưu tiên miền ít pod hơn; miền hợp lệ = miền của node qua nodeSelector/affinity, kể cả khi hết chỗ (nodeAffinityPolicy Honor, nodeTaintsPolicy Ignore — mặc định).
Bỏ qua: minDomains, matchLabelKeys, pod khác namespace, chấm điểm có trọng số.

A. 6 bản, DoNotSchedule, maxSkew 1, w5 (zone-c) còn trống 2 cpu
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → w5       zone: a=1 b=1 c=1
  web-4  → w2       zone: a=2 b=1 c=1
  web-5  → w4       zone: a=2 b=2 c=1
  web-6  → w5       zone: a=2 b=2 c=2

B. như A nhưng một pod db đã ăn hết 2 cpu của w5 — zone-c vẫn là miền hợp lệ nhưng không xếp thêm được
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → Pending  zone: a=1 b=1 c=0
  web-4  → Pending  zone: a=1 b=1 c=0
  web-5  → Pending  zone: a=1 b=1 c=0
  web-6  → Pending  zone: a=1 b=1 c=0
  4 pod Pending. Ví dụ: 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 4 node(s) didn't match pod topology spread constraints, 1 Insufficient cpu.

C. như B nhưng whenUnsatisfiable: ScheduleAnyway
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → w2       zone: a=2 b=1 c=0
  web-4  → w4       zone: a=2 b=2 c=0
  web-5  → w1       zone: a=3 b=2 c=0
  web-6  → w3       zone: a=3 b=3 c=0
</div>
<p>Reading <strong>A</strong>: the six replicas go a, b, c, a, b, c — each time into the emptiest domain, ending 2-2-2 (zone-c holds only <code>w5</code> with 2 cpu, so exactly two). Reading <strong>B</strong> — the part that stuns beginners: only two pods are placed and four stay Pending although zone-a and zone-b have plenty of free cpu. Zone-c is still an <em>eligible domain</em> (<code>w5</code> passes nodeSelector/affinity) holding 0 pods, so the global minimum is 0; once zone-a and zone-b hold 1 pod each, a third pod anywhere gives skew 2 &gt; 1. "Out of room" does not remove a domain from the count. Reading <strong>C</strong>: switch to <code>ScheduleAnyway</code> and all six pods are placed (3-3-0) — the scheduler tries to keep balance but does not block.</p>
<p>Scenario <strong>B</strong> redrawn after web-1 went to zone-a and web-2 to zone-b (web-3…web-6 are waiting):</p>
<table><thead><tr><th></th><th>zone-a (w1, w2)</th><th>zone-b (w3, w4)</th><th>zone-c (w5)</th></tr></thead><tbody>
<tr><td>web pods now</td><td><strong>1</strong></td><td><strong>1</strong></td><td><strong>0</strong></td></tr>
<tr><td>Room left</td><td>plenty of cpu ✓</td><td>plenty of cpu ✓</td><td>✗ out of cpu (db took 2/2)</td></tr>
<tr><td>Putting the third pod here gives skew =</td><td>1 + 1 − 0 = 2 &gt; 1 ✗</td><td>1 + 1 − 0 = 2 &gt; 1 ✗</td><td>cannot be placed (Insufficient cpu) ✗</td></tr>
</tbody></table>
<p><code>min = 0</code> (zone-c is still an eligible domain, so it is still counted) ⇒ placing in a or b gives <code>skew = 2 &gt; 1</code> ⇒ all four remaining pods stay Pending. Zone-c cannot take a pod yet still pins the minimum at 0, which jams both zones that have room. To release it: <code>ScheduleAnyway</code> (scenario C), a larger <code>maxSkew</code>, or free cpu on w5.</p>
<div class="callout ok"><p><strong>Three things from the docs to remember.</strong> (1) If a pod declares <em>no</em> constraint, the cluster applies cluster-level defaults: maxSkew 3 on <code>kubernetes.io/hostname</code> and maxSkew 5 on <code>topology.kubernetes.io/zone</code>, both <code>ScheduleAnyway</code> — a "soft spread" you already have; it can be changed in the scheduler configuration (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>). (2) Nodes missing the <code>topologyKey</code> label are bypassed: the pod cannot be placed there. (3) "There's no guarantee that the constraints remain satisfied when Pods are removed" — scaling down can unbalance things again; topology spread is checked only at <em>placement</em> time and never rebalances running pods.</p></div>
<p>One more detail about taints: by default <code>nodeTaintsPolicy</code> is Ignore, so tainted nodes still count toward domains. A zone made only of tainted nodes the pod cannot tolerate becomes a 0-pod domain forever — the same disease as scenario B. If your cluster has such a zone, consider <code>nodeTaintsPolicy: Honor</code> (as described on the official page).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a <code>topologyKey</code> that no node carries.</strong> For instance <code>topology.kubernetes.io/zones</code> with an extra s: no node has that label, every node is bypassed, and with <code>DoNotSchedule</code> the pod stays Pending forever (simulation result in section 12). Avoid it: copy the key from <code>kubectl get nodes --show-labels</code> or <code>-L</code> instead of typing it; on a self-built cluster remember that the zone label must be set by <em>you</em>.</p></div>
<h3>6. Which tool: anti-affinity or topology spread — and the rolling update story</h3>
<table><thead><tr><th>Need</th><th>Use</th><th>Why</th></tr></thead><tbody>
<tr><td>Run only on nodes with some hardware/label</td><td>nodeSelector or required node affinity</td><td>the condition lives on the node</td></tr>
<tr><td>Prefer good nodes, otherwise anywhere</td><td>preferred node affinity</td><td>soft, never causes Pending</td></tr>
<tr><td>Two parts must be close (cache next to web)</td><td>pod affinity</td><td>the condition lives on another pod</td></tr>
<tr><td>No more than one copy per domain</td><td>required pod anti-affinity</td><td>hard; watch that replicas ≤ domains</td></tr>
<tr><td>About the same number per zone, small imbalance tolerated</td><td>topology spread (maxSkew)</td><td>counts by number, lighter than anti-affinity</td></tr>
<tr><td>Spread but never go Pending</td><td>ScheduleAnyway or preferred</td><td>accept imbalance so the pod can still run</td></tr>
</tbody></table>
<p>The price of "hard" shows during a <em>rolling update</em> (replacing old copies with new ones step by step). A Deployment's defaults are <code>maxSurge</code> 25% and <code>maxUnavailable</code> 25%; as whole numbers, surge rounds <em>up</em> and unavailable rounds <em>down</em> (per the Deployment page): with 3 replicas, surge = 1 and unavailable = 0. So the Deployment must create a <em>fourth copy</em> before it may stop any old one. If the fourth copy cannot be placed, the rollout stops — and because the new pod still carries <code>app=web</code>, hostname anti-affinity sees every node with an old copy as "already has web". Part B of the simulation (same <code>03-anti-affinity.mjs</code>) tries three spellings of the same wish, "three copies on three ssd nodes":</p>
<div class="out">B. Cập nhật cuốn chiếu: bản thứ 4 (surge) của bản mới, trong lúc 3 bản cũ vẫn chạy
  mặc định maxSurge 25% = ceil(3×0.25) = 1; maxUnavailable 25% = floor(3×0.25) = 0
  required anti-affinity                   → bản thứ 4: Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod anti-affinity rules, 2 node(s) didn't match Pod's node affinity/selector.
  topology spread (hostname, maxSkew 1)    → bản thứ 4: w1
  preferred anti-affinity (mềm)            → bản thứ 4: w1</div>
<p>Hard anti-affinity: the fourth copy is Pending (all three ssd nodes already hold a <code>web</code>). Topology spread with <code>maxSkew: 1</code> on hostname: any node's skew = 1 + 1 − 1 = 1, allowed, so the fourth copy goes in at once. Soft anti-affinity also lets it in. In practice the Deployment reports a failed <code>Progressing</code> condition after <code>progressDeadlineSeconds</code> (default 600 seconds) but does <em>not</em> roll back by itself; <code>kubectl rollout status</code> waits and then reports an error (exceeded its progress deadline) while the new pod stays Pending until you fix the rule. Two ways out: loosen the rule (spread/preferred) or set <code>maxUnavailable: 1</code> so one old copy may stop first. The first way out is the <em>preferred</em> form from section 4.</p>
<p>A rolling update has one more source of surprises: pods of <em>two</em> ReplicaSets (old and new) carry the same <code>app=web</code> label, so the topology spread <code>labelSelector</code> counts both together, and the skew figure is inflated by old pods about to be stopped. A Deployment labels each ReplicaSet's pods with a different <code>pod-template-hash</code>; add <code>matchLabelKeys</code> so each revision counts only its own pods:</p>
<pre><code class="language-yaml">topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: web
    matchLabelKeys: ["pod-template-hash"]</code></pre>
<p>Here the scheduler takes the <code>pod-template-hash</code> value of the pod being placed and adds it to the <code>labelSelector</code>; pods of the other ReplicaSet drop out of the count. (The lesson's simulation ignores <code>matchLabelKeys</code>.)</p>
<div class="callout warn"><p>The "stuck rollout" above is reasoning from the Deployment surge/unavailable rule plus the simulation's filter result; the simulation does <em>not</em> run the Deployment controller. On your kind cluster (section 8) you can see it with your own eyes: create a hard anti-affinity rule with as many replicas as nodes, then change the image.</p></div>
<h3>7. Rules that are too tight: the kinds of forever-Pending and how to read them</h3>
<p>Every "hard" rule has a way to keep a pod from ever running. The catalogue below collects the kinds met in this lesson and the messages you will read in <code>kubectl describe pod</code> (the <code>FailedScheduling</code> line). The InterPodAffinity and NodeAffinity strings come from the kube-scheduler source; I could <em>not</em> verify the PodTopologySpread string verbatim — the simulation uses the form I remember, the real one may differ a little between versions, so always read the real event on your cluster. The same holds for the taint line, whose <code>{key: }</code> part depends on the version; the node-count rule (the numbers add up to the node total) does not change.</p>
<table><thead><tr><th>Message (shortened)</th><th>Meaning</th><th>Fix</th></tr></thead><tbody>
<tr><td><code>didn't match Pod's node affinity/selector</code></td><td>no node has labels matching nodeSelector / required node affinity (or a label is misspelled)</td><td><code>kubectl get nodes --show-labels</code>; fix the label or the rule; check AND/OR</td></tr>
<tr><td><code>didn't match pod anti-affinity rules</code></td><td>every node already holds a pod forbidden in the same domain</td><td>fewer replicas, loosen topologyKey, or switch to preferred/spread</td></tr>
<tr><td><code>didn't satisfy existing pods anti-affinity rules</code></td><td>a <em>different</em> running pod forbids yours</td><td><code>kubectl get pods -A -o yaml</code> and look for anti-affinity aimed at your labels</td></tr>
<tr><td><code>didn't match pod affinity rules</code></td><td>no target pod in any domain (or a wrong label)</td><td>create the target pod first, fix the labelSelector</td></tr>
<tr><td><code>didn't match pod topology spread constraints</code></td><td>placing here would make skew &gt; maxSkew (or the node lacks the topologyKey label)</td><td>loosen maxSkew, switch to ScheduleAnyway, add nodes in the empty domain, fix topologyKey</td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open the event</div><div class="lz-nsub"><code>kubectl describe pod &lt;name&gt;</code> → the last <code>FailedScheduling</code> line.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Add up the numbers</div><div class="lz-nsub">Each "N node(s) …" group must sum to the total node count; the biggest group is usually the culprit.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Name the plugin</div><div class="lz-nsub">Which phrase: node labels, anti-affinity, spread, taint, cpu? Remember the order: taint → labels → resources → …</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check the real labels</div><div class="lz-nsub"><code>kubectl get nodes -L topology.kubernetes.io/zone,disk</code> — does the label exist and is it spelled right?</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ask "who else takes part?"</div><div class="lz-nsub">Another pod's anti-affinity, an empty domain with no room, a stuck rollout, quota.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Loosen in the right place</div><div class="lz-nsub">required → preferred; DoNotSchedule → ScheduleAnyway; raise maxSkew; add nodes — then re-apply and read the event again.</div></div></div>
</div>
<p>One design rule wraps the section up: <strong>a hard rule needs a capacity escape hatch</strong>. Required anti-affinity on hostname needs nodes ≥ replicas <em>plus one</em> so rolling updates have room; zone spread with <code>DoNotSchedule</code> needs every zone to have room when needed; a required special label needs nodes that always carry it. If you cannot guarantee that, use the soft version.</p>
<h3>8. Run it step by step</h3>
<p>You need the kind cluster built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (1 control plane + 2 workers, cluster name <code>labflow</code> as in lesson 7.2). Run the commands from the folder that contains the lesson's <code>chay/</code> (or fix the paths). kind's node names are <code>&lt;cluster&gt;-worker</code>, <code>&lt;cluster&gt;-worker2</code> — check with <code>kubectl get nodes</code> first.</p>
<p><strong>Step 1 — add zone and disk labels.</strong> On a cloud cluster the zone label already exists; on kind you set it yourself to fake two zones.</p>
<pre><code class="language-bash">kubectl get nodes                                  # cụm bài 0.1: 1 control plane + 2 worker
kubectl label node labflow-worker topology.kubernetes.io/zone=zone-a disk=ssd --overwrite
kubectl label node labflow-worker2 topology.kubernetes.io/zone=zone-b disk=hdd --overwrite
kubectl get nodes -L topology.kubernetes.io/zone,disk</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> four columns: node name, STATUS, and two label columns <code>ZONE</code>, <code>DISK</code> (from <code>-L</code>); <code>labflow-worker</code> shows <code>zone-a</code> and <code>ssd</code>, <code>labflow-worker2</code> shows <code>zone-b</code> and <code>hdd</code>, the control plane leaves both columns empty. Each label command prints <code>node/… labeled</code>. <strong>Done when:</strong> the two workers carry different labels as above.</p></div>
<p><strong>Step 2 — spread by zone.</strong> Four <code>web</code> replicas with <code>maxSkew: 1</code> on zone, then one more.</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-spread.yaml
kubectl get pods -l app=web -o wide                # nhìn cột NODE
kubectl scale deployment web --replicas=5
kubectl get pods -l app=web -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> four <code>web-…</code> pods Running, two on each worker (the control plane has its own taint so it takes none); after scaling to 5 one worker has 3 and the other 2 — still within maxSkew 1. <strong>Done when:</strong> the pod-count gap between the two workers is at most 1 in both views. (Pod names carry random suffixes — yours.)</p></div>
<p><strong>Step 3 — a rule too tight.</strong> Three replicas, at most one per node, but there are only two workers (the control plane is tainted).</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-anti.yaml
kubectl get pods -l app=web-anti -o wide
kubectl describe pod -l app=web-anti | grep -B1 -A4 FailedScheduling</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> two <code>web-anti-…</code> pods Running on two different workers, the third <code>Pending</code>; Events show a <code>FailedScheduling</code> line mentioning anti-affinity (the phrase "pod anti-affinity rules") and the control plane taint; the numbers add up to 3 nodes. <strong>Done when:</strong> you can explain each group in the message (section 7).</p></div>
<p><strong>Step 4 — a mistyped topologyKey.</strong> The same zone-spread Deployment, but the key has an extra s.</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-sai-key.yaml
kubectl get pods -l app=web-sai-key
kubectl describe pod -l app=web-sai-key | grep -A3 FailedScheduling
kubectl get nodes --show-labels | grep -c zones        # kỳ vọng: 0 — không node nào có nhãn đó
kubectl delete -f chay/cka-7-3-affinity/kind-web-sai-key.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> all four <code>web-sai-key-…</code> pods Pending; Events mention the topology spread constraint (possibly with "missing required label" — the string depends on the version, read the real one on your machine); <code>grep -c</code> prints <code>0</code>. <strong>Done when:</strong> you can point at the wrong letter in the key, fix it in the file, re-apply, and the pods run.</p></div>
<p><strong>Clean up.</strong> Remove the workloads and the test labels:</p>
<pre><code class="language-bash">kubectl delete -f chay/cka-7-3-affinity/kind-web-spread.yaml -f chay/cka-7-3-affinity/kind-web-anti.yaml
kubectl label node labflow-worker topology.kubernetes.io/zone- disk-
kubectl label node labflow-worker2 topology.kubernetes.io/zone- disk-</code></pre>
<p>The two blocks below are REAL output from the authoring machine (no cluster needed). First the <strong>kubectl client</strong> (<code>KUBECONFIG</code> pointing at an empty file) printing its version, label command examples, the label-related flags of <code>kubectl get</code>, and the six-replica Deployment skeleton you would add <code>affinity</code>/<code>topologySpreadConstraints</code> to:</p>
<pre><code class="language-bash">bash chay/cka-7-3-affinity/05-kubectl.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl label --help   (chỉ các dòng ví dụ)
Examples:
  # Update pod 'foo' with the label 'unhealthy' and the value 'true'
  kubectl label pods foo unhealthy=true
  
  # Update pod 'foo' with the label 'status' and the value 'unhealthy', overwriting any existing value
  kubectl label --overwrite pods foo status=unhealthy
  
  # Update all pods in the namespace
  kubectl label pods --all status=unhealthy
  
  # Update a pod identified by the type and name in "pod.json"
  kubectl label -f pod.json status=unhealthy
  
  # Update pod 'foo' only if the resource is unchanged from version 1
  kubectl label pods foo status=unhealthy --resource-version=1
  
  # Update pod 'foo' by removing a label named 'bar' if it exists
  # Does not require the --overwrite flag
  kubectl label pods foo bar-

$ kubectl get --help   (các cờ liên quan tới nhãn)
 Prints a table of the most important information about the specified resources. You can filter the list using a label selector and the --selector flag. If the desired resource type is namespaced you will only see results in the current namespace if you don't specify any namespace.
    -L, --label-columns=[]:
    -l, --selector='':
    --show-labels=false:

$ kubectl create deployment web --image=nginx:1.27 --replicas=6 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
spec:
  replicas: 6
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
status: {}</div>
<p>The second: <code>07-doc-yaml.mjs</code> uses js-yaml to re-read <em>every</em> <code>.yaml</code> file of the lesson and prints <code>kind/name</code> — no file has an indentation error:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/07-doc-yaml.mjs</code></pre>
<div class="out">cache-gan-web.yaml: Pod/cache
chi-preferred.yaml: Deployment/api-chi-preferred
db-dong-w5.yaml: Pod/db-chiem-w5
db-va-batch.yaml: Pod/db-1, Pod/batch-bao-cao
kind-web-anti.yaml: Deployment/web-anti
kind-web-sai-key.yaml: Deployment/web-sai-key
kind-web-spread.yaml: Deployment/web
loi-giai-api.yaml: Deployment/api
nodes.yaml: Node/cp1, Node/w1, Node/w2, Node/w3, Node/w4, Node/w5
pod-cho-ban-dong-hanh.yaml: Pod/tim-ban-dong-hanh
pods-node.yaml: Pod/chi-selector, Pod/affinity-in, Pod/zone-in, Pod/notin-hdd, Pod/and-hai-bieu-thuc, Pod/or-hai-term, Pod/selector-va-affinity, Pod/gt-cpu-gen, Pod/doi-nvme
pods-uu-tien.yaml: Pod/uu-tien-ssd-va-zone-b, Pod/uu-tien-nvme-khong-ai-co, Pod/bat-buoc-nvme-khong-ai-co
sai-key-spread.yaml: Deployment/api-sai-key
web-anti-mem.yaml: Deployment/web
web-anti-ssd.yaml: Deployment/web
web-spread-ssd.yaml: Deployment/web
web-spread-zone-mem.yaml: Deployment/web
web-spread-zone.yaml: Deployment/web</div>
<h3>9. How it breaks — incidents and the attacker's corner</h3>
<ul>
<li><strong>A rolling update stuck by a hard rule</strong> (section 6): replicas equal to nodes + hard anti-affinity ⇒ the new copy has nowhere to go. A self-inflicted bug, common when someone "adds anti-affinity to be safe" without counting nodes. Prevention: check domains ≥ replicas + surge before applying; prefer topology spread; test an image change on a throwaway cluster.</li>
<li><strong>A "ghost" domain blocks the whole team</strong> (section 5, scenario B): a zone with no room, or made only of tainted nodes, still counts as a 0-pod domain. A scale-up at peak time piles up Pending pods although the cluster "has room". Prevention: alert on Pending pods, watch capacity <em>per zone</em>, choose <code>ScheduleAnyway</code> for services that do not need perfect evenness, or <code>nodeTaintsPolicy: Honor</code> when a zone is tainted.</li>
<li><strong>Labels renamed between versions.</strong> According to the k8s.af catalogue, Reddit's "Pi-Day" incident (14/03/2023) happened while upgrading a cluster 1.23 → 1.24: the label <code>node-role.kubernetes.io/master</code> was gone, so configuration selecting nodes by it chose wrongly. That story is not about affinity, but the inference for this lesson is mine: nodeSelector and affinity also pick nodes <em>by label key name</em>, so a renamed label — or one not re-applied after replacing a node — quietly makes a rule stop matching. Before every upgrade (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>), search for rules that name an old label key.</li>
<li><strong>A new node without labels.</strong> Replacing a node (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>) and forgetting <code>disk=ssd</code>/zone: "required" pods go Pending, or zones become uneven. Prevention: labels set from the node's birth (node config, node pool), not by hand.</li>
<li><strong>The attacker's corner — using placement rules to block others.</strong> Someone allowed to create pods in one namespace can declare required anti-affinity aimed at another team's labels with a wide <code>topologyKey</code> (a whole zone): their pod claims the domain and the other team's pods are dropped from it. The official docs have an admission controller <code>LimitPodHardAntiAffinityTopology</code> — disabled by default — that rejects required anti-affinity whose topologyKey is anything other than <code>kubernetes.io/hostname</code> (read from a summary of the page; check the Admission Controllers page of your version). More prevention: tight RBAC (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>), quotas (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>), a ValidatingAdmissionPolicy forbidding wide anti-affinity in ordinary namespaces (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li>
</ul>
<div class="callout danger"><p>Like taints in lesson 7.2: <strong>nodeSelector and affinity are not a security boundary</strong>. They are scheduling hints written by whoever writes the pod. A malicious pod can simply declare nothing, or fake labels. The docs have a dedicated part on node isolation (the NodeRestriction admission plugin, labels with the <code>node-restriction.kubernetes.io/</code> prefix) — read it on the Assigning Pods to Nodes page; deeper security is in the <code>cloud-container-security</code> course (you will learn it in depth there).</p></div>
<p>To read how other teams ran into trouble, the k8s.af catalogue (link-card at the end) collects many stories; read each story in full rather than trusting this lesson's summary.</p>
<h3>10. For cuongthai.com: how it is done today, and when this is worth it</h3>
<p>cuongthai.com runs on <strong>one</strong> VPS with Docker Compose: a single "node", no zone to spread over. Affinity, anti-affinity and topology spread therefore have <em>no place</em> — but that also names what is missing: if the VPS dies, the web, API, PostgreSQL and Redis die together. That is the "all eggs in one basket" risk topology spread exists to solve.</p>
<p>Two real connections. <strong>First</strong>, per the site's own operations notes, building images on the VPS was once killed by the operating system for lack of RAM (exit 137) and the build cache once swelled to 7.6 GB on the very disk that holds PostgreSQL; the fix was to build on the home machine. On Kubernetes, "heavy work must not share a node with the database" is exactly one rule: pod anti-affinity by hostname from the db pod to the label <code>role=batch</code> (like part D of demo 03) — or a taint as in lesson 7.2. On the VPS that rule is the discipline of whoever runs <code>deploy-nha.sh</code>; nothing <em>enforces</em> it. <strong>Second</strong>, the 18/08/2026 incident: the backend image was built with the wrong Dockerfile, so the container restarted endlessly and the API returned 502 for about seven minutes. With a Deployment on a cluster, a rolling update keeps the old copies serving until the new ones are ready (the kubernetes course will teach probes; still being written) — but this lesson shows the flip side: if a hard anti-affinity rule leaves the new copy unplaceable, the rollout stalls and the old copies keep serving; the incident is then "cannot deploy", not "down". So which mechanism blocks what: <em>an outage from a dead node</em> (spread blocks it), <em>a broken image</em> (not the scheduler's job — probes block it), <em>a full disk</em> (nothing in this lesson blocks it; that is quota and monitoring).</p>
<p><strong>When is it worth it?</strong> When you have at least two nodes (better: two zones) <em>and</em> a service whose loss hurts — then topology spread by hostname and zone is a habit worth having. One VPS does not need it yet; before buying more machines, a second machine usually costs less than the effort of learning to self-manage a cluster — and wanting zones without self-managing the control plane is exactly why people pick EKS/GKE/AKS.</p>
<h3>11. How it is done at work</h3>
<ul>
<li><strong>Node labels exist from the node's birth.</strong> Managed clusters (EKS/GKE/AKS) set zone labels automatically and let you declare labels at the node group/pool level; self-hosted clusters set labels when the node registers (the kubelet <code>--node-labels</code> flag, configured in the kubeadm file — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) or through an automated step after join, and the config file lives in Git. Hand-typed <code>kubectl label</code> is for experiments only.</li>
<li><strong>A default spread template in the team's chart/kustomize:</strong> every Deployment with two or more replicas carries topology spread by hostname and zone — soft (<code>ScheduleAnyway</code>) for ordinary services, hard only after per-zone capacity is planned. App authors then do not have to remember.</li>
<li><strong>Manifest review has a checklist:</strong> no required anti-affinity when replicas ≥ domains; no hand-typed <code>topologyKey</code>; every node label a rule names exists (<code>kubectl get nodes -L …</code>); every hard rule has a note saying why. Changes to the real cluster go through a change request.</li>
<li><strong>Rehearse:</strong> drain a node (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) and shut down a whole zone in a test environment to see whether pods move correctly; add a PodDisruptionBudget (a disruption budget the app author declares; you will learn it in depth in the kubernetes course, its PDB lesson is still being written).</li>
<li><strong>"Pending pod" runbook:</strong> the flow in section 7; monitor the Pending-pod count and per-zone capacity; alert when one zone's pod count drifts far from the others.</li>
<li><strong>A DevOps intern in the first project week</strong> meets this like so: you are given read-only work first. What you can do at once: <code>kubectl get pods -o wide</code> together with <code>kubectl get nodes -L topology.kubernetes.io/zone</code> to see which nodes/zones a service sits on, and read <code>FailedScheduling</code> to explain to your mentor why a pod is Pending — and <em>not</em> loosen anti-affinity on a real environment by yourself.</li>
</ul>
<h3>12. An exam-style task (a practice exercise — not a leaked real exam)</h3>
<p><strong>Suggested time: 10 minutes.</strong> The task: <em>Three nodes <code>w1</code>, <code>w3</code>, <code>w5</code> carry the label <code>disk=ssd</code>, each in a different zone (<code>topology.kubernetes.io/zone</code> = zone-a, zone-b, zone-c). Create a Deployment <code>api</code> (image <code>nginx:1.27</code>, 4 replicas, cpu request 500m) such that: (1) it runs <strong>only</strong> on <code>disk=ssd</code> nodes; (2) it <em>prefers</em> zone-b (weight 50); (3) it spreads evenly over zones, at most 1 apart, with no exceptions allowed.</em></p>
<p>The solution command by command — an imperative command generates the skeleton, then two blocks go into the YAML:</p>
<pre><code class="language-bash">kubectl create deployment api --image=nginx:1.27 --replicas=4 --dry-run=client -o yaml &gt; api.yaml
# edit api.yaml: add under spec.template.spec  → affinity.nodeAffinity (required disk In [ssd] + preferred zone-b weight 50)
#                                              → topologySpreadConstraints (maxSkew 1, topology.kubernetes.io/zone, DoNotSchedule, labelSelector app=api)
# add resources.requests.cpu: 500m to the container
kubectl apply -f api.yaml
kubectl get pods -l app=api -o wide
kubectl describe pod -l app=api | grep -A4 -i "events"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> 4 <code>api-…</code> pods Running, only on <code>w1</code>, <code>w3</code>, <code>w5</code> (none on an hdd node); every zone has at least 1 pod and no zone has more than 1 above another; with the zone-b preference, zone-b usually has 2 pods. <strong>Done when:</strong> all three conditions hold. (The node names in the task are assumptions — use the real names and labels of your cluster; kind has only 2 workers so adjust replicas and labels yourself.)</p></div>
<p>The "grading" is a simulation — <code>06-bai-tap.mjs</code> applies three files to the fake cluster <code>nodes.yaml</code>: <code>loi-giai-api.yaml</code> (the correct answer), <code>chi-preferred.yaml</code> (ssd written as <em>preferred</em>) and <code>sai-key-spread.yaml</code> (a <code>topologyKey</code> with an extra s). Each time it prints the nodes allowed for the first pod and where the four pods landed:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/06-bai-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Chấm bài tập: Deployment api 4 bản — (1) CHỈ chạy ở node disk=ssd, (2) ưu tiên zone-b (weight 50), (3) rải theo zone, maxSkew 1, DoNotSchedule.
Bỏ qua: chấm điểm có trọng số; hoà thì node ít cpu đã đặt hơn rồi theo tên.

loi-giai-api.yaml  (đúng)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): w1,w3,w5
  api-1   → w3
  api-2   → w1
  api-3   → w5
  api-4   → w3
  node: w3=2 w1=1 w5=1   zone: zone-a=1 zone-b=2 zone-c=1

chi-preferred.yaml  (ssd chỉ là preferred)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): w1,w2,w3,w4,w5
  api-chi-preferred-1 → w1
  api-chi-preferred-2 → w3
  api-chi-preferred-3 → w5
  api-chi-preferred-4 → w1
  node: w1=2 w3=1 w5=1   zone: zone-a=2 zone-b=1 zone-c=1

sai-key-spread.yaml  (topologyKey gõ sai: .../zones)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): (không node nào)
  api-sai-key-1 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-2 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-3 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-4 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  node: (không pod nào)   zone: zone-a=0 zone-b=0 zone-c=0
</div>
<p>Only <code>loi-giai-api.yaml</code> is right: the allowed nodes are just the three ssd nodes, and the four pods spread 1-2-1 over zones (zone-b gets two because of the preference). The "preferred" answer allows hdd nodes too — today it happened to pick ssd, but that is no promise (the section 3 trap). The wrong-key answer lets no node through: all four are Pending. The solution file:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: disk
                    operator: In
                    values: ["ssd"]
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 50
              preference:
                matchExpressions:
                  - key: topology.kubernetes.io/zone
                    operator: In
                    values: ["zone-b"]
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: api
      containers:
        - name: nginx
          image: nginx:1.27
          resources:
            requests:
              cpu: 500m</code></pre>
<h3>13. What the interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "How do nodeSelector and node affinity differ? Required versus preferred?"</strong> Sample: nodeSelector is a label map, the node must carry every label; node affinity does the same job but has operators (In, NotIn, Exists…) and two levels — required is a hard gate in the filter stage, preferred adds points in the score stage. Follow-up: "What does <code>IgnoredDuringExecution</code> mean?" — once the pod runs, changing the node's labels does not evict it. Common mistakes: thinking preferred is a promise; thinking removing a node label evicts pods.</li>
<li><strong>Intern/fresher — "A pod is Pending; the event says 'didn't match pod anti-affinity rules'. What do you do?"</strong> Sample: read each group in the message; hard anti-affinity means every node already holds a pod forbidden in the same domain; compare replicas to nodes, loosen to preferred or topology spread, or add nodes. Follow-up: "And 'didn't satisfy existing pods anti-affinity rules'?" — a <em>different</em> running pod forbids yours. Common mistake: editing your own pod without hunting for the other one.</li>
<li><strong>1–2 years — "Spreading replicas over zones: anti-affinity or topology spread?"</strong> Sample: topology spread — it counts by number with <code>maxSkew</code>, is lighter, and has <code>ScheduleAnyway</code>; anti-affinity can only say "at most one per domain" and costs more on big clusters. Follow-up: "Why is the pod still Pending although another zone is empty?" — a zone with no room is still a 0-pod domain, so skew exceeds maxSkew (<code>DoNotSchedule</code>). Common mistake: believing topology spread rebalances on scale down — the docs say there is no guarantee.</li>
<li><strong>3+ years — "Design so losing one zone is survivable and rolling updates never jam."</strong> Sample: zone spread (maxSkew 1) plus soft hostname spread; spare capacity per zone for surge; <code>matchLabelKeys: ["pod-template-hash"]</code> so each revision counts itself and old-revision pods do not inflate the skew during a rollout (YAML in section 6); a PodDisruptionBudget; zone labels set from the node's birth; avoid required anti-affinity on large clusters because of its performance cost; watch Pending pods per zone. Follow-up: "Why not required hostname anti-affinity for everything?" — replicas ≥ nodes jams rollouts, and it slows the scheduler on large clusters. Common mistake: a hard rule with no capacity plan.</li>
</ul>
<h3>14. Related knowledge — where to go next</h3>
<p>Taints and tolerations — the "push" half of placement: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>. The filter and score stages, reading FailedScheduling: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>. PriorityClass and preemption when the cluster is full: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>. Static pods and DaemonSets ("one per node" by another route): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>. Chapter lab and project milestone 7 (the simulated GPU node, now with affinity): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a>. Per-namespace quotas: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>. Drain and maintenance: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. NotReady nodes: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>. Admission policies: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>. Outside this course: labels, selectors, Deployments and PDBs from the app author's side are in the <a href="/courses/kubernetes">kubernetes</a> course (those lessons are still being written — you will learn them in depth there); node isolation and security are in the <code>cloud-container-security</code> course (you will learn it in depth there).</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-node-affinity.mjs</code>. In <code>pods-node.yaml</code>, in the pod <code>or-hai-term</code>, merge the two terms into <em>one</em> term with two expressions (move the <code>zone</code> expression right under the <code>disk</code> expression and delete the second term); predict the node set, then re-run to check.</li>
<li>Run <code>04-topology-spread.mjs</code>. In <code>web-spread-zone.yaml</code> change <code>maxSkew</code> from 1 to 2, re-run and write down how many pods scenario B places instead of 2.</li>
<li>On your kind cluster do section 8 steps 1 to 4; in step 3 change <code>replicas</code> in <code>kind-web-anti.yaml</code> from 3 to 2 and re-apply, then watch the third pod disappear from the Pending list.</li>
<li><strong>Project milestone 7 (part 3):</strong> add to your <code>node-gpu-gia-lap.md</code>: replace the GPU pod's <code>nodeSelector</code> with required node affinity, add a two-replica API Deployment spread by hostname (soft), and one line "why I do not use required anti-affinity here".</li>
</ol><p><strong>Done when:</strong> you predicted the results of steps 1 and 2 before running, and in step 3 <code>kubectl get pods -l app=web-anti</code> shows no Pending pod.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Label</span><span class="v">a key=value pair on a node or pod; the base of every placement rule in this lesson.</span></div>
  <div class="kv"><span class="k">nodeSelector</span><span class="v">a simple label map; the node must carry every label.</span></div>
  <div class="kv"><span class="k">Node affinity</span><span class="v">a placement rule on node labels, with operators, hard (required) and soft (preferred) versions.</span></div>
  <div class="kv"><span class="k">Pod affinity / anti-affinity</span><span class="v">a rule on where other pods sit within a domain: stay close or keep away.</span></div>
  <div class="kv"><span class="k">topologyKey</span><span class="v">the node label that defines a "domain": hostname = each node, zone = each zone.</span></div>
  <div class="kv"><span class="k">Topology spread constraint</span><span class="v">counts pods per domain and keeps the imbalance within maxSkew.</span></div>
  <div class="kv"><span class="k">Skew</span><span class="v">pods in the candidate domain plus the new pod, minus pods in the emptiest domain.</span></div>
  <div class="kv"><span class="k">IgnoredDuringExecution</span><span class="v">changing labels after the pod runs does not evict the pod.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>nodeSelector is an ANDed label map; node affinity says more: operators, ORed terms, ANDed expressions, a hard required and a soft preferred (weight 1–100) version.</li>
<li>Affinity acts only at placement time (<code>IgnoredDuringExecution</code>): changing node labels does not evict running pods.</li>
<li>Pod affinity/anti-affinity looks at other pods within a domain defined by <code>topologyKey</code>; it is costly on large clusters, and a <em>different</em> pod can be the culprit behind your Pending pod.</li>
<li>Topology spread keeps the gap between domains ≤ maxSkew; <code>DoNotSchedule</code> is hard, <code>ScheduleAnyway</code> soft; a domain with no room is still counted and can block the whole team.</li>
<li>A hard rule needs a capacity escape hatch: domains ≥ replicas + surge, or rolling updates jam and pods stay Pending forever.</li>
<li>Read <code>FailedScheduling</code>: add the groups up to the node count, name the plugin, check the real labels; affinity is not a security boundary.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">The official page: nodeSelector, node affinity, pod affinity/anti-affinity, what IgnoredDuringExecution means, and node isolation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Pod Topology Spread Constraints</span><span class="lc-sub">The official page: maxSkew, whenUnsatisfiable, minDomains, node policies and the cluster-level default constraints.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/labels-annotations-taints/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Well-Known Labels, Annotations and Taints</span><span class="lc-sub">The catalogue of standard labels such as kubernetes.io/hostname and topology.kubernetes.io/zone.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Deployments</span><span class="lc-sub">The official page on maxSurge/maxUnavailable and progressDeadlineSeconds — the mechanics behind a rollout jammed by a tight rule.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Scheduler</span><span class="lc-sub">The official page on kube-scheduler's two stages, filtering and scoring.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced the scheduler and nodes at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Lập lịch</span>
<h2>Nhãn là "kim chỉ đường": node affinity chọn phòng, pod affinity chọn hàng xóm, topology spread rải đều — và ràng buộc quá chặt biến pod thành Pending vĩnh viễn</h2>
<p class="lead">Bài 7.2 để lại một nửa câu chuyện: taint chỉ <em>đẩy</em> pod ra, còn muốn <em>hút</em> pod về đúng chỗ thì cần nhãn (label) và affinity (độ ưa thích, "ưa ở gần"). Học xong bài này bạn viết được nodeSelector và node affinity, phân biệt "bắt buộc" với "ưu tiên", rải bản sao qua các vùng (zone) bằng topology spread constraints (ràng buộc rải đều theo miền), dùng pod affinity/anti-affinity khi cần "ở cạnh" hay "tránh xa" pod khác — và đọc ra vì sao một ràng buộc viết quá chặt làm pod Pending mãi mãi.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-3-affinity/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-3-affinity/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — scheduler quyết định thế nào</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — taint và toleration</a>: scheduler chạy hai chặng, <em>lọc</em> (loại node không hợp) rồi <em>chấm điểm</em> (chọn node tốt nhất trong số còn lại); các plugin NodeAffinity, PodTopologySpread và InterPodAffinity nằm ở cả hai chặng. Bài 7.2 kết luận: toleration chỉ <em>cho phép</em>, muốn <em>chọn</em> node phải thêm nhãn + nodeSelector/affinity — và hứa bài này.</p></div>
<p>Nhãn, nodeSelector là kiến thức người dùng cụm của khoá <a href="/courses/kubernetes">kubernetes</a> (bài nhãn/selector ở đó còn đang soạn — sẽ học kỹ ở đó; ở đây tôi giải thích lại đủ dùng). Bài này đi vào <em>phía quản trị</em>: viết quy tắc đặt chỗ đúng, đọc sự kiện khi nó sai, và hiểu cái giá của mỗi quy tắc (một số làm scheduler chậm đi, một số làm rollout kẹt). Đề cương CKA có mảng Workloads &amp; Scheduling (15%), trong đó có node affinity, và Troubleshooting (30%) — "pod Pending" là bệnh thường gặp nhất của mảng này (đề cương theo trang chính thức đọc ngày 08/12/2026).</p>
<p>Liên tưởng xuyên bài: toà nhà (cụm) có nhiều tầng (vùng/zone) và nhiều phòng (node). <strong>nodeSelector / node affinity</strong> là đơn xin phòng: "tôi chỉ ở phòng có biển <em>ssd</em>". <strong>Pod affinity</strong> là "xếp tôi cạnh phòng của nhóm bán hàng". <strong>Pod anti-affinity</strong> là "đừng xếp tôi cùng phòng với bản sao của chính tôi". <strong>Topology spread</strong> là quy định của quản lý toà nhà: "mỗi tầng phải có số bản sao gần bằng nhau".</p>
<h3>2. nodeSelector và node affinity: cùng một việc, hai mức diễn đạt</h3>
<p><strong>Nhãn (label)</strong> là cặp <code>khoá=giá trị</code> gắn lên đối tượng. Node nào cũng có sẵn vài nhãn: <code>kubernetes.io/hostname</code> (tên máy), và trên cụm cloud thường có <code>topology.kubernetes.io/zone</code> (vùng/zone — cụm nhà cung cấp tự gắn; theo trang chính thức, phần lớn cụm tự điền nhãn "nổi tiếng" như <code>kubernetes.io/hostname</code>). Trên cụm kubeadm hay kind, nhãn zone <em>không tự có</em> — bạn tự gắn bằng <code>kubectl label node</code> (mục 8).</p>
<p><strong>nodeSelector</strong> là cách ngắn nhất: một bảng <code>khoá: giá trị</code>; pod chỉ được xếp vào node có <em>đủ mọi</em> nhãn ghi ở đó. <strong>Node affinity</strong> làm được cùng việc đó nhưng diễn đạt phong phú hơn: toán tử (<code>In</code>, <code>NotIn</code>, <code>Exists</code>, <code>DoesNotExist</code>, <code>Gt</code>, <code>Lt</code>), nhiều phương án thay thế, và quan trọng nhất là có phiên bản <em>mềm</em> ("ưu tiên") bên cạnh phiên bản <em>cứng</em> ("bắt buộc"). Nếu pod khai cả hai, theo tài liệu <em>cả hai</em> đều phải thoả.</p>
<table><thead><tr><th>Toán tử</th><th>Nghĩa</th><th>Ví dụ trong bài</th></tr></thead><tbody>
<tr><td><code>In</code></td><td>giá trị nhãn nằm trong danh sách</td><td><code>disk In [ssd]</code></td></tr>
<tr><td><code>NotIn</code></td><td>giá trị không nằm trong danh sách (node không có nhãn cũng qua)</td><td><code>disk NotIn [hdd]</code></td></tr>
<tr><td><code>Exists</code> / <code>DoesNotExist</code></td><td>chỉ cần có / không có khoá nhãn, bỏ qua giá trị</td><td>—</td></tr>
<tr><td><code>Gt</code> / <code>Lt</code></td><td>lớn hơn / nhỏ hơn; giá trị nhãn và giá trị so sánh phải là số nguyên</td><td><code>example.com/cpu-gen Gt 2</code></td></tr>
</tbody></table>
<p>Với <code>Gt</code>/<code>Lt</code>, <code>values</code> phải có <em>đúng một</em> phần tử — một số nguyên viết dạng chuỗi; để hai phần tử thì API từ chối pod ngay lúc <code>kubectl apply</code>. Pod <code>gt-cpu-gen</code> trong <code>pods-node.yaml</code> dùng đúng kiểu này; đây là mảnh cần nhớ:</p>
<pre><code class="language-yaml">- key: example.com/cpu-gen
  operator: Gt
  values: ["2"]   # một phần tử, là số nguyên viết dạng chuỗi; nhãn node cpu-gen=3 thì qua, =2 thì không</code></pre>
<p>Hai pod dưới đây làm cùng một việc: chỉ chạy ở node có <code>disk=ssd</code>. Tệp <code>pods-node.yaml</code> của bài có cả chín pod thử:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: chi-selector
spec:
  nodeSelector:
    disk: ssd
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: affinity-in
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p>Chú ý tên trường dài: <code>requiredDuringSchedulingIgnoredDuringExecution</code>. Đọc từng mảnh: <em>required</em> = bắt buộc; <em>DuringScheduling</em> = vào lúc scheduler xếp chỗ; <em>IgnoredDuringExecution</em> = khi pod đã chạy rồi mà nhãn của node đổi thì <em>bỏ qua</em>, pod vẫn chạy. Theo tài liệu: "if the node labels change after Kubernetes schedules the Pod, the Pod continues to run". Tức là affinity không phải là bảo vệ liên tục: gỡ nhãn khỏi node không đuổi pod đi. Muốn đuổi phải drain (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) hay taint NoExecute (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">nodeSelector</span><span class="lz-d">Mọi nhãn trong bảng phải khớp (AND). Không có toán tử, không có "ưu tiên".</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">required node affinity</span><span class="lz-d">Cứng như nodeSelector, nhưng có toán tử và nhiều phương án (term) thay thế nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">preferred node affinity</span><span class="lz-d">Mềm: node khớp được cộng điểm, không khớp vẫn được xếp nếu không còn chỗ nào khác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">pod (anti)affinity, spread</span><span class="lz-d">Không nhìn nhãn của node mà nhìn <em>các pod khác</em> đang nằm ở đâu (mục 5–6).</span></div>
</div>
<p>Một chi tiết hay bị sai: <strong>AND hay OR?</strong> Trong <code>nodeSelectorTerms</code>, các <em>term</em> (mỗi dấu <code>-</code> ở cấp đó) là <strong>OR</strong>; các <code>matchExpressions</code> trong <em>một</em> term là <strong>AND</strong> (theo tài liệu: terms are ORed, expressions are ANDed). Chỉ khác nhau một dấu gạch đầu dòng, nghĩa đã đổi hoàn toàn. Đặt hai biểu thức "ssd" và "zone-b" cạnh nhau:</p>
<pre><code class="language-yaml"># AND: một term, hai biểu thức — node phải vừa ssd VỪA zone-b
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<pre><code class="language-yaml"># OR: hai term — node chỉ cần ssd HOẶC zone-b
        nodeSelectorTerms:
          - matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
          - matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<p>Giờ chạy mô phỏng cho cả chín pod. <code>01-node-affinity.mjs</code> đọc <code>nodes.yaml</code> (sáu node: <code>cp1</code> có taint control plane; <code>w1</code>…<code>w5</code> ở ba zone) và <code>pods-node.yaml</code>, rồi in ra pod nào được vào node nào. <strong>Mô phỏng</strong>: giữ quy tắc AND/OR, sáu toán tử và việc taint lọc trước nhãn; bỏ qua tài nguyên và chấm điểm (đây là bản tự viết theo trang tài liệu, không phải scheduler thật).</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/01-node-affinity.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: nodeSelector (AND mọi nhãn); required node affinity (OR giữa các term, AND giữa các biểu thức trong một term); toán tử In/NotIn/Exists/DoesNotExist/Gt/Lt; taint lọc TRƯỚC nhãn.
Bỏ qua: tài nguyên, chấm điểm, matchFields, các plugin khác.

node → nhãn disk / zone / cpu-gen:
  cp1: disk=- zone=zone-a cpu-gen=-  (có taint control-plane)
  w1: disk=ssd zone=zone-a cpu-gen=3
  w2: disk=hdd zone=zone-a cpu-gen=2
  w3: disk=ssd zone=zone-b cpu-gen=3
  w4: disk=hdd zone=zone-b cpu-gen=2
  w5: disk=ssd zone=zone-c cpu-gen=3

chi-selector           → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
affinity-in            → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
zone-in                → w1,w2,w3,w4   [loại: cp1:taint w5:nhãn]
notin-hdd              → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
and-hai-bieu-thuc      → w3   [loại: cp1:taint w1:nhãn w2:nhãn w4:nhãn w5:nhãn]
or-hai-term            → w1,w3,w4,w5   [loại: cp1:taint w2:nhãn]
selector-va-affinity   → w3   [loại: cp1:taint w1:nhãn w2:nhãn w4:nhãn w5:nhãn]
gt-cpu-gen             → w1,w3,w5   [loại: cp1:taint w2:nhãn w4:nhãn]
doi-nvme               → Pending (0/6 nodes are available: node(s) didn't match Pod's node affinity/selector)   [loại: cp1:taint w1:nhãn w2:nhãn w3:nhãn w4:nhãn w5:nhãn]</div>
<p>Đọc kết quả: <code>chi-selector</code>, <code>affinity-in</code> và <code>notin-hdd</code> cho cùng tập node (<code>w1,w3,w5</code>) — ba cách viết, một nghĩa. <code>and-hai-bieu-thuc</code> chỉ còn <code>w3</code> (ssd <em>và</em> zone-b), còn <code>or-hai-term</code> mở ra tới bốn node. <code>selector-va-affinity</code> cho thấy nodeSelector + affinity cùng có mặt thì phải thoả cả hai (chỉ <code>w3</code>). <code>doi-nvme</code> không node nào có nhãn nên Pending. Nhớ cả <code>cp1</code>: nó luôn nằm trong cột "loại" vì <em>taint</em> — scheduler lọc taint trước nhãn (bài 7.1), nên trên cụm thật lý do bạn đọc được cho <code>cp1</code> là "untolerated taint" chứ không phải "didn't match … affinity".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thụt dòng sai một dấu gạch làm "AND" thành "OR".</strong> Bạn muốn "ssd và zone-b" nhưng tách thành hai phần tử <code>-</code> trong <code>nodeSelectorTerms</code>: pod được vào cả node ssd ở zone khác lẫn node hdd ở zone-b — rộng hơn bạn nghĩ, và không có lỗi nào báo. Cách tránh: đặt mọi điều kiện "và" vào <em>một</em> term; sau khi viết, tự hỏi "node nào khớp?" rồi kiểm bằng <code>kubectl get nodes -l …</code> hoặc cho mô phỏng chạy.</p></div>
<h3>3. Bắt buộc và ưu tiên: hai mức "phải" và "nên"</h3>
<p>Mỗi loại affinity có hai phiên bản. <strong>required…</strong> là cổng cứng ở chặng <em>lọc</em>: node không khớp bị loại; hết node khớp thì pod Pending. <strong>preferred…</strong> là điểm cộng ở chặng <em>chấm điểm</em>: mỗi mục ưu tiên có một <code>weight</code> (trọng số, từ 1 đến 100); với mỗi node, scheduler cộng weight của các mục node đó khớp, và tổng ấy được cộng vào điểm của node cùng điểm của các plugin khác (theo trang chính thức). Node không khớp mục nào vẫn có thể thắng nếu những yếu tố khác cho nó điểm cao — và vẫn được xếp nếu không còn node nào khác.</p>
<p>Pod đầu tiên trong tệp <code>pods-uu-tien.yaml</code> kết hợp cả hai: <em>bắt buộc</em> ở zone-a hoặc zone-b, <em>ưu tiên</em> node ssd (weight 80) và zone-b (weight 30):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: uu-tien-ssd-va-zone-b
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-a", "zone-b"]
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 80
          preference:
            matchExpressions:
              - key: disk
                operator: In
                values: ["ssd"]
        - weight: 30
          preference:
            matchExpressions:
              - key: topology.kubernetes.io/zone
                operator: In
                values: ["zone-b"]</code></pre>
<p>Chạy <code>02-uu-tien.mjs</code> để xem tổng weight từng node. <strong>Mô phỏng</strong>: giữ quy tắc "required lọc, preferred cộng weight"; bỏ qua mọi plugin chấm điểm khác. Phần xếp hạng ở đây chỉ là thứ tự ưu tiên (tổng weight lớn nhất thắng, hoà thì node ít cpu đã đặt hơn) — scheduler thật cộng điểm của nhiều plugin, mà trang tài liệu không công bố trọng số, nên đừng học thuộc con số nào:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/02-uu-tien.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: required lọc; preferred cộng weight của các preference khớp (theo tài liệu: "adds the value of the weight ... to a sum").
Bỏ qua: các plugin chấm điểm khác. Xếp hạng ở đây là THỨ TỰ ƯU TIÊN (tổng weight lớn nhất, hoà thì node ít cpu đã đặt hơn, hoà nữa theo tên), KHÔNG phải điểm có trọng số của scheduler thật.

pod uu-tien-ssd-va-zone-b
  tổng weight preferred theo node: cp1=loại w1=80 w2=0 w3=110 w4=30 w5=loại
  → w3
pod uu-tien-nvme-khong-ai-co
  tổng weight preferred theo node: cp1=loại w1=0 w2=0 w3=0 w4=0 w5=0
  → w1
pod bat-buoc-nvme-khong-ai-co
  tổng weight preferred theo node: cp1=loại w1=loại w2=loại w3=loại w4=loại w5=loại
  → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 5 node(s) didn't match Pod's node affinity/selector.</div>
<p>Đọc kết quả: pod thứ nhất — <code>w3</code> vừa ssd vừa zone-b nên được 80 + 30 = 110, hơn hẳn <code>w1</code> (chỉ ssd, 80) và <code>w4</code> (chỉ zone-b, 30); <code>w5</code> bị loại vì zone-c không nằm trong phần bắt buộc. Pod thứ hai chỉ có ưu tiên "nvme" mà không node nào có: mọi node được 0 điểm, pod <em>vẫn được xếp</em> (ở <code>w1</code>). Pod thứ ba đổi chữ "preferred" thành "required" với cùng điều kiện nvme: không node nào qua cổng, Pending. Một chữ — hai hành vi hoàn toàn khác.</p>
<p>Cú pháp "mềm" của <em>pod</em> affinity/anti-affinity khác một chút (<code>podAffinityTerm</code> thay vì <code>preference</code>) — mẫu YAML ở mục 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng "preferred" rồi tin nó là cam kết.</strong> Bạn viết ưu tiên node ssd cho cơ sở dữ liệu và yên tâm; một đêm node ssd đầy, pod được xếp lên node hdd chậm mà không có cảnh báo nào. Ngược lại, dùng "required" cho thứ chỉ là sở thích thì pod Pending khi node ssd đầy. Cách tránh: tự hỏi "nếu không có chỗ thoả điều kiện này thì chạy tạm chỗ khác tốt hơn hay không chạy tốt hơn?" — chạy tạm chỗ khác thì preferred; thà không chạy thì required.</p></div>
<h3>4. Pod affinity và anti-affinity: nhìn pod khác, không nhìn nhãn node</h3>
<p>Đôi khi điều kiện đặt chỗ không nằm ở node mà ở <em>pod khác đang chạy ở đó</em>: "cache phải cùng node với web để nói chuyện qua mạng nội bộ máy" (affinity — ưa ở gần), hoặc "hai bản sao của web không được cùng một node, kẻo node chết là mất cả hai" (anti-affinity — tránh xa). Cấu trúc của một luật gồm ba mảnh:</p>
<table><thead><tr><th>Trường</th><th>Làm gì</th></tr></thead><tbody>
<tr><td><code>labelSelector</code></td><td>chọn các pod "đối tượng" bằng nhãn của <em>pod</em> (không phải nhãn node)</td></tr>
<tr><td><code>topologyKey</code></td><td>khoá nhãn <em>của node</em> định nghĩa "miền" (domain): <code>kubernetes.io/hostname</code> = mỗi node là một miền; <code>topology.kubernetes.io/zone</code> = mỗi zone là một miền</td></tr>
<tr><td><code>namespaces</code> / <code>namespaceSelector</code></td><td>luật nhìn pod ở namespace nào; bỏ trống thì chỉ nhìn namespace của chính pod (<code>namespaceSelector</code> ổn định từ Kubernetes 1.24 theo trang chính thức)</td></tr>
<tr><td>required… / preferred…</td><td>cứng hay mềm, như mục 3 (bản mềm có thêm <code>weight</code>)</td></tr>
</tbody></table>
<p>Đọc luật bằng câu: "pod này <em>phải cùng miền với</em> (affinity) / <em>không được cùng miền với</em> (anti-affinity) bất kỳ pod nào có nhãn … , trong đó miền được định nghĩa bởi nhãn node …". Với <code>topologyKey: kubernetes.io/hostname</code>, "cùng miền" nghĩa là "cùng node". Với <code>topology.kubernetes.io/zone</code>, nghĩa là "cùng zone" — hai pod khác node vẫn bị coi là "cùng miền" nếu chung zone.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cụm</span><span class="lz-v">toà nhà — chứa mọi miền</span></div>
  <div class="lz-layer"><span class="lz-k">Miền zone (<code>topology.kubernetes.io/zone</code>)</span><span class="lz-v">tầng nhà: zone-a có w1, w2; zone-b có w3, w4; zone-c có w5</span></div>
  <div class="lz-layer"><span class="lz-k">Miền node (<code>kubernetes.io/hostname</code>)</span><span class="lz-v">từng phòng: w1, w2, w3, w4, w5 — mỗi phòng một miền</span></div>
  <div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">người ở: luật affinity hỏi "trong miền này đã có pod mang nhãn X chưa?"</span></div>
</div>
<p>Tệp <code>web-anti-ssd.yaml</code> là Deployment <code>web</code> ba bản, chỉ chạy ở node ssd và mỗi node tối đa một bản:</p>
<pre><code class="language-yaml">    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: disk
                    operator: In
                    values: ["ssd"]
        podAntiAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            - labelSelector:
                matchLabels:
                  app: web
              topologyKey: kubernetes.io/hostname</code></pre>
<p>Bản <strong>mềm</strong> (preferred) của pod anti-affinity — tệp <code>web-anti-mem.yaml</code> — có cú pháp khác node affinity, người mới rất hay gõ nhầm. Node affinity mềm là <code>weight</code> + <code>preference</code>; pod affinity/anti-affinity mềm là <code>weight</code> + <code>podAffinityTerm</code>, và chỉ <em>bên trong</em> <code>podAffinityTerm</code> mới có <code>labelSelector</code> và <code>topologyKey</code>:</p>
<pre><code class="language-yaml">        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 100
              podAffinityTerm:
                labelSelector:
                  matchLabels:
                    app: web
                topologyKey: kubernetes.io/hostname</code></pre>
<p>Ý nghĩa: "cố tránh node đã có pod <code>app=web</code>, độ mạnh 100 trên thang 1–100, nhưng nếu không còn node nào khác thì vẫn xếp". Đây là lối thoát khỏi cuốn chiếu kẹt ở mục 6: bản thứ tư không bị cấm, chỉ bị chấm điểm thấp hơn.</p>
<p>Chạy <code>03-anti-affinity.mjs</code>. <strong>Mô phỏng</strong>: giữ luật required affinity/anti-affinity theo <code>topologyKey</code>, cả chiều đối xứng (pod <em>đang chạy</em> có anti-affinity nhắm vào pod mới cũng chặn), và quy tắc "pod đầu tiên tự khớp nhãn của chính nó thì được xếp" (theo trang chính thức); bỏ qua namespace và mọi điều kiện ngoài cpu. Đoạn A — ba bản vào ba node ssd, rồi scale lên bốn:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/03-anti-affinity.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: required pod (anti)affinity theo topologyKey (kể cả chiều đối xứng: anti-affinity của pod ĐANG CHẠY nhắm vào pod mới); pod đầu tiên tự khớp nhãn của chính nó được xếp; topology spread DoNotSchedule.
Bỏ qua: namespace (mọi pod ở một namespace), tài nguyên ngoài cpu, chấm điểm có trọng số, preemption.
…
A. web: 3 bản, chỉ node ssd (w1,w3,w5), required anti-affinity theo hostname
  web-1            → w1
  web-2            → w3
  web-3            → w5
  — scale lên 4 bản —
  web-4            → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod anti-affinity rules, 2 node(s) didn't match Pod's node affinity/selector.</div>
<p>Bản thứ tư Pending: ba node ssd đã có đủ một bản <code>web</code> mỗi node, hai node hdd bị nodeAffinity loại, <code>cp1</code> bị taint loại. Đọc thông điệp ghép lại: <em>"3 node(s) didn't match pod anti-affinity rules"</em> là câu của plugin InterPodAffinity (chuỗi này lấy từ mã nguồn scheduler); các cụm khác do taint và nodeAffinity. Cách đọc đúng: lấy từng con số trong sự kiện <code>FailedScheduling</code> cộng lại bằng tổng số node, rồi hỏi "plugin nào đã loại nhóm này?". Lưu ý phần ngoặc <code>{…}</code> của dòng taint (ở đây <code>{node-role.kubernetes.io/control-plane: }</code>) tuỳ phiên bản scheduler — bản cũ chỉ in <code>taint(s)</code> — nên chuỗi trên cụm kind của bạn có thể khác chút; các chuỗi mô phỏng chỉ để minh hoạ cách cộng số node.</p>
<p>Hai kịch bản còn lại — đoạn C: <code>cache</code> <em>bắt buộc</em> cùng node với một pod <code>web</code> (affinity), và một pod "lẻ loi" đòi ở cạnh pod <code>app=khong-ton-tai</code>; đoạn D: pod <code>db-1</code> đang chạy ở <code>w5</code> cấm pod <code>role=batch</code> cùng node, rồi một pod batch bị ghim vào <code>w5</code> bằng nodeSelector tên host:</p>
<div class="out">C. cache BẮT BUỘC cùng node với một pod web (pod affinity)
  cache            → w1
  tim-ban-dong-hanh → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 5 node(s) didn't match pod affinity rules.

D. db-1 (đang chạy ở w5) cấm pod role=batch cùng node; batch-bao-cao bị ghim vào w5 bằng nodeSelector hostname
  batch-bao-cao    → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 4 node(s) didn't match Pod's node affinity/selector, 1 node(s) didn't satisfy existing pods anti-affinity rules.</div>
<p>Đoạn C: <code>cache</code> chui vào <code>w1</code> — một node đã có <code>web-1</code>. Pod lẻ loi Pending vì không có pod nào mang nhãn nó cần và nó cũng không tự khớp nhãn của chính nó (nếu nó <em>tự</em> khớp thì, theo tài liệu, pod đầu tiên vẫn được xếp nếu qua mọi kiểm tra khác — đó là cách các cụm bản sao "ưa nhau" khởi động được). Đoạn D cho thấy chiều đối xứng: pod batch không hề khai anti-affinity, nhưng <code>db-1</code> đang chạy đã khai, nên <code>w5</code> bị loại với lý do <em>"didn't satisfy existing pods anti-affinity rules"</em> — ghi nhớ thông điệp này: lỗi nằm ở pod <em>khác</em>, không ở pod bạn đang xem.</p>
<div class="callout warn"><p><strong>Giá phải trả.</strong> Theo trang chính thức, affinity/anti-affinity giữa các pod "require substantial amounts of processing which can slow down scheduling in large clusters significantly" và tài liệu khuyên <em>không</em> dùng trong cụm lớn hơn vài trăm node. Topology spread (mục 5) là lựa chọn nhẹ hơn cho việc "rải". Anti-affinity cũng đòi mọi node phải có nhãn của <code>topologyKey</code> — nếu một số node thiếu nhãn, tài liệu cảnh báo có thể dẫn tới hành vi ngoài ý muốn.</p></div>
<h3>5. Topology spread constraints: rải đều bản sao theo miền</h3>
<p>Anti-affinity chỉ nói được "tối đa một bản mỗi miền". Còn "mỗi zone gần bằng nhau" thì nó không diễn đạt nổi: tám bản qua ba zone là 3-3-2 chứ không thể "một bản mỗi zone". Đó là việc của <strong>topologySpreadConstraints</strong>. Ý tưởng: đếm số pod (khớp <code>labelSelector</code>) trong từng miền; với node ứng viên, hỏi "nếu đặt pod vào miền của node này, miền đó sẽ hơn miền ít nhất bao nhiêu?". Con số đó là <strong>skew</strong> (độ lệch). Mô phỏng của bài tính <code>skew = (số pod đã có ở miền ứng viên) + 1 − (số pod ở miền ít nhất)</code>, trong đó "+1" là chính pod sắp đặt. Trang tài liệu mô tả skew là chênh lệch so với giá trị nhỏ nhất toàn cục (global minimum); công thức cộng một là cách tôi đọc mã nguồn và ví dụ của trang, bạn tự kiểm lại ở ví dụ số dưới. Skew lớn hơn <code>maxSkew</code> thì node bị loại (với <code>DoNotSchedule</code>).</p>
<table><thead><tr><th>Trường</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>maxSkew</code></td><td>độ lệch tối đa cho phép (bắt buộc, lớn hơn 0); skew là chênh lệch số pod giữa miền ứng viên và miền ít pod nhất</td></tr>
<tr><td><code>topologyKey</code></td><td>nhãn node định nghĩa "miền", như ở mục 4</td></tr>
<tr><td><code>whenUnsatisfiable</code></td><td><code>DoNotSchedule</code> (mặc định) = cổng cứng, Pending nếu vượt maxSkew; <code>ScheduleAnyway</code> = vẫn xếp, chỉ ưu tiên node làm giảm lệch</td></tr>
<tr><td><code>labelSelector</code></td><td>đếm những pod nào (thường trùng nhãn của chính workload)</td></tr>
<tr><td><code>minDomains</code></td><td>tuỳ chọn; không khai thì coi như 1; trang chính thức ghi trường này có từ v1.30</td></tr>
<tr><td><code>nodeAffinityPolicy</code> / <code>nodeTaintsPolicy</code></td><td>có tính node không khớp affinity/taint khi đếm miền không; mặc định Honor (tôn trọng affinity) và Ignore (bỏ qua taint); trang ghi cả hai GA từ v1.33</td></tr>
<tr><td><code>matchLabelKeys</code></td><td>thêm khoá nhãn của chính pod (thường <code>pod-template-hash</code>) để chỉ đếm cùng bản triển khai</td></tr>
</tbody></table>
<p>Một luật rải 6 bản <code>web</code> theo zone, lệch tối đa 1 (tệp <code>web-spread-zone.yaml</code>; đoạn dưới là phần <code>topologySpreadConstraints</code> trong template):</p>
<pre><code class="language-yaml">    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: web</code></pre>
<p>Ví dụ số, với zone-a = 1 pod, zone-b = 1 pod, zone-c = 0 pod: đặt thêm vào zone-a cho skew = 1 + 1 − 0 = 2 &gt; 1 (loại); đặt vào zone-c cho skew = 0 + 1 − 0 = 1 (được). Cả hai điều xảy ra ở mô phỏng <code>04-topology-spread.mjs</code>, đọc <code>nodes.yaml</code> và ba biến thể: <strong>A</strong> cụm còn chỗ, <strong>B</strong> một pod db đã chiếm hết 2 cpu của <code>w5</code> (zone-c), <strong>C</strong> như B nhưng <code>ScheduleAnyway</code>. <strong>Mô phỏng</strong>: giữ công thức skew, miền hợp lệ theo nodeSelector/affinity, mặc định Honor/Ignore; bỏ qua <code>minDomains</code>, <code>matchLabelKeys</code>, namespace và điểm có trọng số:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/04-topology-spread.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Giữ: skew = (số pod khớp trong miền ứng viên) + 1 − (số pod ít nhất trong MỌI miền hợp lệ); DoNotSchedule loại node nếu skew &gt; maxSkew; ScheduleAnyway chỉ ưu tiên miền ít pod hơn; miền hợp lệ = miền của node qua nodeSelector/affinity, kể cả khi hết chỗ (nodeAffinityPolicy Honor, nodeTaintsPolicy Ignore — mặc định).
Bỏ qua: minDomains, matchLabelKeys, pod khác namespace, chấm điểm có trọng số.

A. 6 bản, DoNotSchedule, maxSkew 1, w5 (zone-c) còn trống 2 cpu
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → w5       zone: a=1 b=1 c=1
  web-4  → w2       zone: a=2 b=1 c=1
  web-5  → w4       zone: a=2 b=2 c=1
  web-6  → w5       zone: a=2 b=2 c=2

B. như A nhưng một pod db đã ăn hết 2 cpu của w5 — zone-c vẫn là miền hợp lệ nhưng không xếp thêm được
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → Pending  zone: a=1 b=1 c=0
  web-4  → Pending  zone: a=1 b=1 c=0
  web-5  → Pending  zone: a=1 b=1 c=0
  web-6  → Pending  zone: a=1 b=1 c=0
  4 pod Pending. Ví dụ: 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 4 node(s) didn't match pod topology spread constraints, 1 Insufficient cpu.

C. như B nhưng whenUnsatisfiable: ScheduleAnyway
  web-1  → w1       zone: a=1 b=0 c=0
  web-2  → w3       zone: a=1 b=1 c=0
  web-3  → w2       zone: a=2 b=1 c=0
  web-4  → w4       zone: a=2 b=2 c=0
  web-5  → w1       zone: a=3 b=2 c=0
  web-6  → w3       zone: a=3 b=3 c=0
</div>
<p>Đọc <strong>A</strong>: sáu bản đi lần lượt a, b, c, a, b, c — mỗi lượt vào miền ít pod nhất, kết thúc 2-2-2 (zone-c chỉ có <code>w5</code> với 2 cpu nên đúng hai bản). Đọc <strong>B</strong> — đây là điều làm người mới sửng sốt: chỉ hai pod được xếp, bốn pod Pending dù zone-a và zone-b còn nhiều cpu trống. Vì zone-c vẫn là một <em>miền hợp lệ</em> (<code>w5</code> qua nodeSelector/affinity) với 0 pod, mức tối thiểu toàn cục là 0; sau khi mỗi zone-a và zone-b có 1 pod, đặt pod thứ ba vào bất kỳ zone nào cũng cho skew 2 &gt; 1. "Hết chỗ" không loại miền ra khỏi phép đếm. Đọc <strong>C</strong>: đổi sang <code>ScheduleAnyway</code>, cả sáu pod được xếp (3-3-0) — scheduler cố giữ cân bằng nhưng không chặn.</p>
<p>Vẽ lại kịch bản <strong>B</strong> sau khi web-1 vào zone-a, web-2 vào zone-b (còn lại web-3…web-6 chờ):</p>
<table><thead><tr><th></th><th>zone-a (w1, w2)</th><th>zone-b (w3, w4)</th><th>zone-c (w5)</th></tr></thead><tbody>
<tr><td>Số pod web đang có</td><td><strong>1</strong></td><td><strong>1</strong></td><td><strong>0</strong></td></tr>
<tr><td>Chỗ trống</td><td>còn nhiều cpu ✓</td><td>còn nhiều cpu ✓</td><td>✗ hết cpu (db đã ăn 2/2)</td></tr>
<tr><td>Đặt pod thứ ba vào đây thì skew =</td><td>1 + 1 − 0 = 2 &gt; 1 ✗</td><td>1 + 1 − 0 = 2 &gt; 1 ✗</td><td>không đặt được (Insufficient cpu) ✗</td></tr>
</tbody></table>
<p><code>min = 0</code> (zone-c vẫn là miền hợp lệ nên vẫn được đếm) ⇒ đặt vào a hoặc b đều có <code>skew = 2 &gt; 1</code> ⇒ cả bốn pod còn lại Pending. Zone-c không nhận được pod nhưng vẫn "kéo" mức tối thiểu về 0, nên làm kẹt cả hai zone còn chỗ. Muốn nhả: <code>ScheduleAnyway</code> (kịch bản C), tăng <code>maxSkew</code>, hoặc giải phóng cpu ở w5.</p>
<div class="callout ok"><p><strong>Ba điều của tài liệu nên nhớ.</strong> (1) Nếu pod <em>không</em> khai ràng buộc nào, cụm áp ràng buộc mặc định cấp cụm: maxSkew 3 theo <code>kubernetes.io/hostname</code> và maxSkew 5 theo <code>topology.kubernetes.io/zone</code>, cả hai <code>ScheduleAnyway</code> — tức "rải mềm" có sẵn; đổi được trong cấu hình scheduler (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>). (2) Node thiếu nhãn <code>topologyKey</code> bị bỏ qua: pod không xếp được vào đó. (3) "There's no guarantee that the constraints remain satisfied when Pods are removed" — scale down có thể làm lệch lại; topology spread chỉ kiểm tại lúc <em>xếp chỗ</em>, không tự cân bằng lại pod đang chạy.</p></div>
<p>Còn một chi tiết về taint: mặc định <code>nodeTaintsPolicy</code> là Ignore, tức node có taint vẫn được tính vào miền. Một zone chỉ gồm node bị taint mà pod không dung thứ được sẽ là miền 0 pod mãi mãi — cùng bệnh với kịch bản B. Nếu cụm của bạn có zone như vậy, cân nhắc <code>nodeTaintsPolicy: Honor</code> (theo mô tả của trang chính thức).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ sai <code>topologyKey</code> thành khoá không tồn tại trên node.</strong> Ví dụ <code>topology.kubernetes.io/zones</code> thừa chữ s: không node nào có nhãn đó, mọi node bị bỏ qua, và với <code>DoNotSchedule</code> pod Pending mãi (kết quả mô phỏng ở mục 12). Cách tránh: copy khoá từ <code>kubectl get nodes --show-labels</code> hoặc <code>-L</code>, không gõ tay; trên cụm tự dựng, nhớ là nhãn zone phải do <em>bạn</em> gắn.</p></div>
<h3>6. Chọn công cụ nào: anti-affinity hay topology spread — và chuyện cập nhật cuốn chiếu</h3>
<table><thead><tr><th>Nhu cầu</th><th>Dùng</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Chỉ chạy ở node có phần cứng/nhãn nào đó</td><td>nodeSelector hoặc required node affinity</td><td>điều kiện nằm ở node</td></tr>
<tr><td>Ưu tiên node tốt, không có thì chạy chỗ khác</td><td>preferred node affinity</td><td>mềm, không gây Pending</td></tr>
<tr><td>Hai thành phần phải gần nhau (cache cạnh web)</td><td>pod affinity</td><td>điều kiện nằm ở pod khác</td></tr>
<tr><td>Mỗi miền không quá một bản</td><td>required pod anti-affinity</td><td>cứng; chú ý số bản ≤ số miền</td></tr>
<tr><td>Mỗi zone gần bằng nhau, chịu được lệch nhỏ</td><td>topology spread (maxSkew)</td><td>đếm theo số lượng, nhẹ hơn anti-affinity</td></tr>
<tr><td>Rải mà không muốn bao giờ Pending</td><td>ScheduleAnyway hoặc preferred</td><td>chấp nhận lệch để còn chạy</td></tr>
</tbody></table>
<p>Cái giá của "cứng" lộ ra khi <em>cập nhật cuốn chiếu</em> (rolling update — thay dần bản cũ bằng bản mới). Mặc định của Deployment là <code>maxSurge</code> 25% và <code>maxUnavailable</code> 25%; với số nguyên, surge làm tròn <em>lên</em>, unavailable làm tròn <em>xuống</em> (theo trang Deployment): với 3 bản, surge = 1 và unavailable = 0. Nghĩa là Deployment phải tạo <em>bản thứ tư</em> trước khi được phép tắt bản cũ nào. Nếu bản thứ tư không xếp được, cuốn chiếu đứng — và vì pod mới vẫn mang nhãn <code>app=web</code>, anti-affinity theo hostname coi mọi node có bản cũ là "đã có web". Mô phỏng đoạn B (cùng <code>03-anti-affinity.mjs</code>) thử ba cách viết cho cùng một yêu cầu "ba bản ở ba node ssd":</p>
<div class="out">B. Cập nhật cuốn chiếu: bản thứ 4 (surge) của bản mới, trong lúc 3 bản cũ vẫn chạy
  mặc định maxSurge 25% = ceil(3×0.25) = 1; maxUnavailable 25% = floor(3×0.25) = 0
  required anti-affinity                   → bản thứ 4: Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod anti-affinity rules, 2 node(s) didn't match Pod's node affinity/selector.
  topology spread (hostname, maxSkew 1)    → bản thứ 4: w1
  preferred anti-affinity (mềm)            → bản thứ 4: w1</div>
<p>Anti-affinity cứng: bản thứ tư Pending (cả ba node ssd đều đã có <code>web</code>). Topology spread với <code>maxSkew: 1</code> theo hostname: skew của node bất kỳ = 1 + 1 − 1 = 1, được phép, bản thứ tư vào ngay. Anti-affinity mềm cũng cho vào. Trong thực tế, Deployment báo điều kiện <code>Progressing</code> thất bại sau thời hạn <code>progressDeadlineSeconds</code> (mặc định 600 giây) nhưng <em>không tự quay lui</em>; <code>kubectl rollout status</code> chờ rồi báo lỗi vượt hạn (exceeded its progress deadline), còn pod mới vẫn Pending cho tới khi bạn sửa luật. Hai cách thoát: nới luật (spread/preferred) hoặc để <code>maxUnavailable: 1</code> cho phép tắt một bản cũ trước. Cách thoát thứ nhất chính là bản <em>preferred</em> ở mục 4.</p>
<p>Còn một nguồn bất ngờ nữa khi cuốn chiếu: pod của <em>hai</em> ReplicaSet (bản cũ và bản mới) mang cùng nhãn <code>app=web</code>, nên <code>labelSelector</code> của topology spread đếm chung cả hai, và con số skew bị phình lên bởi pod bản cũ sắp bị tắt. Deployment tự gắn nhãn <code>pod-template-hash</code> khác nhau cho mỗi ReplicaSet; thêm <code>matchLabelKeys</code> để mỗi bản triển khai chỉ đếm pod của chính nó:</p>
<pre><code class="language-yaml">topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels:
        app: web
    matchLabelKeys: ["pod-template-hash"]</code></pre>
<p>Ở đây scheduler lấy giá trị <code>pod-template-hash</code> của pod đang được xếp, ghép thêm vào <code>labelSelector</code>; pod của ReplicaSet khác bị loại khỏi phép đếm. (Mô phỏng của bài bỏ qua <code>matchLabelKeys</code>.)</p>
<div class="callout warn"><p>Phần "cuốn chiếu kẹt" ở trên là suy luận từ quy tắc surge/unavailable của Deployment cộng với kết quả lọc của mô phỏng; mô phỏng <em>không</em> chạy Deployment controller. Trên cụm kind của bạn (mục 8) có thể thấy bằng mắt: tạo luật anti-affinity cứng với số bản bằng số node rồi đổi ảnh.</p></div>
<h3>7. Ràng buộc quá chặt: các kiểu Pending vĩnh viễn và cách đọc</h3>
<p>Mọi quy tắc "cứng" đều có một cách làm pod không bao giờ chạy. Danh mục dưới đây gom các kiểu đã gặp trong bài và thông điệp bạn sẽ đọc trong <code>kubectl describe pod</code> (dòng <code>FailedScheduling</code>). Các chuỗi của InterPodAffinity và NodeAffinity lấy từ mã nguồn kube-scheduler; chuỗi của PodTopologySpread tôi <em>không</em> xác minh được nguyên văn — mô phỏng dùng dạng tôi nhớ, thật có thể khác một chút giữa các phiên bản, nên luôn đọc sự kiện thật trên cụm của bạn. Dòng taint cũng vậy: phần <code>{khoá: }</code> tuỳ phiên bản; quy tắc cộng số node (các con số cộng lại bằng tổng số node) thì không đổi.</p>
<table><thead><tr><th>Thông điệp (rút gọn)</th><th>Nghĩa</th><th>Sửa</th></tr></thead><tbody>
<tr><td><code>didn't match Pod's node affinity/selector</code></td><td>không node nào có nhãn khớp nodeSelector / required node affinity (hoặc nhãn viết sai)</td><td><code>kubectl get nodes --show-labels</code>; sửa nhãn hoặc luật; kiểm AND/OR</td></tr>
<tr><td><code>didn't match pod anti-affinity rules</code></td><td>mọi node đã có pod bị cấm cùng miền</td><td>giảm số bản, nới topologyKey, hoặc chuyển sang preferred/spread</td></tr>
<tr><td><code>didn't satisfy existing pods anti-affinity rules</code></td><td>một pod <em>khác</em> đang chạy cấm pod của bạn</td><td><code>kubectl get pods -A -o yaml</code> tìm anti-affinity nhắm vào nhãn của bạn</td></tr>
<tr><td><code>didn't match pod affinity rules</code></td><td>không có pod đối tượng ở miền nào (hoặc nhãn sai)</td><td>tạo pod đối tượng trước, sửa labelSelector</td></tr>
<tr><td><code>didn't match pod topology spread constraints</code></td><td>đặt vào node này làm skew &gt; maxSkew (hoặc node thiếu nhãn topologyKey)</td><td>nới maxSkew, đổi ScheduleAnyway, thêm node ở miền còn trống, sửa topologyKey</td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mở sự kiện</div><div class="lz-nsub"><code>kubectl describe pod &lt;tên&gt;</code> → dòng <code>FailedScheduling</code> cuối cùng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cộng các con số</div><div class="lz-nsub">Mỗi nhóm "N node(s) …" cộng lại phải bằng tổng số node; nhóm lớn nhất thường là thủ phạm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xác định plugin</div><div class="lz-nsub">Cụm từ nào: nhãn node, anti-affinity, spread, taint, cpu? Nhớ thứ tự: taint → nhãn → tài nguyên → …</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm nhãn thật</div><div class="lz-nsub"><code>kubectl get nodes -L topology.kubernetes.io/zone,disk</code> — nhãn có tồn tại và đúng chính tả?</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "ai khác tham gia?"</div><div class="lz-nsub">Anti-affinity của pod khác, miền 0 pod còn trống, rollout đang kẹt, quota.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Nới đúng chỗ</div><div class="lz-nsub">required → preferred; DoNotSchedule → ScheduleAnyway; tăng maxSkew; thêm node — rồi áp lại và đọc sự kiện lần nữa.</div></div></div>
</div>
<p>Một nguyên tắc thiết kế gói lại cả mục: <strong>luật cứng cần "lối thoát" về năng lực</strong>. Required anti-affinity theo hostname đòi số node ≥ số bản <em>cộng một</em> để còn chỗ cho cập nhật cuốn chiếu; spread theo zone với <code>DoNotSchedule</code> đòi mỗi zone đều có chỗ trống khi cần; required theo nhãn đặc biệt đòi luôn có node mang nhãn ấy. Nếu bạn không thể bảo đảm điều đó, dùng bản mềm.</p>
<h3>8. Chạy thử từng bước</h3>
<p>Cần cụm kind dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (1 control plane + 2 worker, tên cụm <code>labflow</code> như bài 7.2). Chạy lệnh từ thư mục chứa <code>chay/</code> của bài (hoặc sửa đường dẫn). Tên node của kind là <code>&lt;tên cụm&gt;-worker</code>, <code>&lt;tên cụm&gt;-worker2</code> — kiểm bằng <code>kubectl get nodes</code> trước.</p>
<p><strong>Bước 1 — gắn nhãn zone và đĩa.</strong> Trên cụm cloud nhãn zone có sẵn; trên kind bạn tự gắn để giả lập hai zone.</p>
<pre><code class="language-bash">kubectl get nodes                                  # cụm bài 0.1: 1 control plane + 2 worker
kubectl label node labflow-worker topology.kubernetes.io/zone=zone-a disk=ssd --overwrite
kubectl label node labflow-worker2 topology.kubernetes.io/zone=zone-b disk=hdd --overwrite
kubectl get nodes -L topology.kubernetes.io/zone,disk</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bốn cột: tên node, STATUS, và hai cột nhãn <code>ZONE</code>, <code>DISK</code> (do <code>-L</code>); <code>labflow-worker</code> ghi <code>zone-a</code> và <code>ssd</code>, <code>labflow-worker2</code> ghi <code>zone-b</code> và <code>hdd</code>, control plane để trống hai cột. Mỗi lệnh label in <code>node/… labeled</code>. <strong>Đạt khi:</strong> hai worker có nhãn khác nhau như trên.</p></div>
<p><strong>Bước 2 — rải theo zone.</strong> Bốn bản <code>web</code> với <code>maxSkew: 1</code> theo zone, rồi thêm một bản.</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-spread.yaml
kubectl get pods -l app=web -o wide                # nhìn cột NODE
kubectl scale deployment web --replicas=5
kubectl get pods -l app=web -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bốn pod <code>web-…</code> Running, hai pod ở mỗi worker (control plane có taint riêng nên không nhận); sau khi scale lên 5 thì một worker có 3 và worker kia có 2 — vẫn đúng maxSkew 1. <strong>Đạt khi:</strong> chênh lệch số pod giữa hai worker không quá 1 ở cả hai lần xem. (Tên pod có hậu tố ngẫu nhiên — của máy bạn.)</p></div>
<p><strong>Bước 3 — luật quá chặt.</strong> Ba bản, mỗi node tối đa một bản, nhưng chỉ có hai worker (control plane bị taint).</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-anti.yaml
kubectl get pods -l app=web-anti -o wide
kubectl describe pod -l app=web-anti | grep -B1 -A4 FailedScheduling</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai pod <code>web-anti-…</code> Running ở hai worker khác nhau, pod thứ ba <code>Pending</code>; trong Events có dòng <code>FailedScheduling</code> nhắc tới anti-affinity (cụm từ "pod anti-affinity rules") và taint của control plane; các con số cộng lại bằng 3 node. <strong>Đạt khi:</strong> bạn giải thích được từng nhóm trong thông điệp (mục 7).</p></div>
<p><strong>Bước 4 — gõ sai topologyKey.</strong> Cùng Deployment rải zone, nhưng khoá thừa chữ s.</p>
<pre><code class="language-bash">kubectl apply -f chay/cka-7-3-affinity/kind-web-sai-key.yaml
kubectl get pods -l app=web-sai-key
kubectl describe pod -l app=web-sai-key | grep -A3 FailedScheduling
kubectl get nodes --show-labels | grep -c zones        # kỳ vọng: 0 — không node nào có nhãn đó
kubectl delete -f chay/cka-7-3-affinity/kind-web-sai-key.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cả bốn pod <code>web-sai-key-…</code> Pending; Events nhắc tới ràng buộc topology spread (có thể kèm cụm "missing required label" — chuỗi này tuỳ phiên bản, hãy đọc thật trên máy bạn); lệnh <code>grep -c</code> in <code>0</code>. <strong>Đạt khi:</strong> bạn chỉ ra được chữ sai trong khoá và sửa trong tệp rồi áp lại thì pod chạy.</p></div>
<p><strong>Dọn dẹp.</strong> Gỡ workload và nhãn thử:</p>
<pre><code class="language-bash">kubectl delete -f chay/cka-7-3-affinity/kind-web-spread.yaml -f chay/cka-7-3-affinity/kind-web-anti.yaml
kubectl label node labflow-worker topology.kubernetes.io/zone- disk-
kubectl label node labflow-worker2 topology.kubernetes.io/zone- disk-</code></pre>
<p>Hai khối dưới đây là output THẬT chạy trên máy soạn (không cần cụm). Khối đầu: <strong>kubectl client</strong> (<code>KUBECONFIG</code> trỏ tệp trống) in phiên bản, ví dụ lệnh gắn nhãn, các cờ liên quan tới nhãn của <code>kubectl get</code>, và khung Deployment sáu bản mà bạn sẽ thêm <code>affinity</code>/<code>topologySpreadConstraints</code> vào:</p>
<pre><code class="language-bash">bash chay/cka-7-3-affinity/05-kubectl.sh</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl label --help   (chỉ các dòng ví dụ)
Examples:
  # Update pod 'foo' with the label 'unhealthy' and the value 'true'
  kubectl label pods foo unhealthy=true
  
  # Update pod 'foo' with the label 'status' and the value 'unhealthy', overwriting any existing value
  kubectl label --overwrite pods foo status=unhealthy
  
  # Update all pods in the namespace
  kubectl label pods --all status=unhealthy
  
  # Update a pod identified by the type and name in "pod.json"
  kubectl label -f pod.json status=unhealthy
  
  # Update pod 'foo' only if the resource is unchanged from version 1
  kubectl label pods foo status=unhealthy --resource-version=1
  
  # Update pod 'foo' by removing a label named 'bar' if it exists
  # Does not require the --overwrite flag
  kubectl label pods foo bar-

$ kubectl get --help   (các cờ liên quan tới nhãn)
 Prints a table of the most important information about the specified resources. You can filter the list using a label selector and the --selector flag. If the desired resource type is namespaced you will only see results in the current namespace if you don't specify any namespace.
    -L, --label-columns=[]:
    -l, --selector='':
    --show-labels=false:

$ kubectl create deployment web --image=nginx:1.27 --replicas=6 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
spec:
  replicas: 6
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
status: {}</div>
<p>Khối thứ hai: <code>07-doc-yaml.mjs</code> dùng js-yaml đọc lại <em>mọi</em> tệp <code>.yaml</code> của bài và in <code>kind/tên</code> — không tệp nào lỗi thụt dòng:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/07-doc-yaml.mjs</code></pre>
<div class="out">cache-gan-web.yaml: Pod/cache
chi-preferred.yaml: Deployment/api-chi-preferred
db-dong-w5.yaml: Pod/db-chiem-w5
db-va-batch.yaml: Pod/db-1, Pod/batch-bao-cao
kind-web-anti.yaml: Deployment/web-anti
kind-web-sai-key.yaml: Deployment/web-sai-key
kind-web-spread.yaml: Deployment/web
loi-giai-api.yaml: Deployment/api
nodes.yaml: Node/cp1, Node/w1, Node/w2, Node/w3, Node/w4, Node/w5
pod-cho-ban-dong-hanh.yaml: Pod/tim-ban-dong-hanh
pods-node.yaml: Pod/chi-selector, Pod/affinity-in, Pod/zone-in, Pod/notin-hdd, Pod/and-hai-bieu-thuc, Pod/or-hai-term, Pod/selector-va-affinity, Pod/gt-cpu-gen, Pod/doi-nvme
pods-uu-tien.yaml: Pod/uu-tien-ssd-va-zone-b, Pod/uu-tien-nvme-khong-ai-co, Pod/bat-buoc-nvme-khong-ai-co
sai-key-spread.yaml: Deployment/api-sai-key
web-anti-mem.yaml: Deployment/web
web-anti-ssd.yaml: Deployment/web
web-spread-ssd.yaml: Deployment/web
web-spread-zone-mem.yaml: Deployment/web
web-spread-zone.yaml: Deployment/web</div>
<h3>9. Hỏng thế nào — sự cố và góc kẻ xấu</h3>
<ul>
<li><strong>Cuốn chiếu kẹt vì luật cứng</strong> (mục 6): số bản bằng số node + anti-affinity cứng ⇒ bản mới không có chỗ. Đây là lỗi tự gây, hay gặp khi ai đó "thêm anti-affinity cho an toàn" mà không đếm node. Cách phòng: kiểm số miền ≥ số bản + surge trước khi áp; ưu tiên topology spread; thử đổi ảnh trên cụm thử.</li>
<li><strong>Một miền "ma" chặn cả đội</strong> (mục 5, kịch bản B): zone hết chỗ hoặc chỉ có node bị taint vẫn được đếm là miền 0 pod. Scale up lúc cao điểm dồn pod Pending dù cụm "còn trống". Cách phòng: giám sát pod Pending, theo dõi dung lượng <em>theo zone</em>, chọn <code>ScheduleAnyway</code> cho dịch vụ không cần đều tuyệt đối, hoặc <code>nodeTaintsPolicy: Honor</code> khi có zone taint.</li>
<li><strong>Nhãn đổi tên giữa các phiên bản.</strong> Theo danh mục k8s.af, sự cố "Pi-Day" của Reddit (14/03/2023) xảy ra khi nâng cụm 1.23 → 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình chọn node bằng nhãn ấy chọn nhầm. Chuyện đó không phải về affinity, nhưng suy luận cho bài này là của tôi: nodeSelector và affinity cũng chọn node <em>bằng tên khoá nhãn</em>, nên một nhãn bị đổi tên hay không được gắn lại sau khi thay node cũng lặng lẽ làm luật không khớp. Trước mỗi lần nâng cấp (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>), tìm các luật nhắc tên khoá nhãn cũ.</li>
<li><strong>Node mới thiếu nhãn.</strong> Thay node (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>) mà quên gắn <code>disk=ssd</code>/zone: pod "required" Pending, hoặc zone lệch. Cách phòng: nhãn gắn từ lúc node ra đời (cấu hình node, node pool), không gắn tay.</li>
<li><strong>Góc kẻ xấu — dùng luật đặt chỗ để chặn người khác.</strong> Một người có quyền tạo pod trong một namespace có thể khai required anti-affinity nhắm vào nhãn của đội khác với <code>topologyKey</code> rộng (cả zone): pod của họ chiếm cả miền, pod của đội kia bị loại khỏi miền đó. Trang chính thức có admission controller <code>LimitPodHardAntiAffinityTopology</code> — tắt mặc định — chặn mọi required anti-affinity có topologyKey khác <code>kubernetes.io/hostname</code> (đọc từ bản tóm tắt trang; kiểm trang Admission Controllers của phiên bản bạn). Cách phòng thêm: RBAC chặt (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>), hạn mức (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>), chính sách ValidatingAdmissionPolicy cấm anti-affinity rộng ở namespace thường (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li>
</ul>
<div class="callout danger"><p>Như taint ở bài 7.2: <strong>nodeSelector và affinity không phải ranh giới bảo mật</strong>. Chúng chỉ là chỉ dẫn lập lịch của người viết pod. Một pod độc hại hoàn toàn có thể không khai gì hay khai nhãn giả. Tài liệu có mục riêng về cách cô lập node (admission NodeRestriction, nhãn có tiền tố <code>node-restriction.kubernetes.io/</code>) — đọc ở trang Assigning Pods to Nodes; phần bảo mật sâu hơn sẽ học kỹ ở khoá <code>cloud-container-security</code>.</p></div>
<p>Muốn đọc thêm cách các đội khác gặp trục trặc, danh mục k8s.af (link-card cuối bài) gom nhiều chuyện kể; hãy đọc nguyên văn từng chuyện chứ đừng tin lời tóm tắt của bài này.</p>
<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy trên <strong>một</strong> VPS với Docker Compose: chỉ một "node", không có zone nào để rải. Affinity, anti-affinity và topology spread vì thế <em>không có chỗ dùng</em> — nhưng nó cũng nói rõ điều gì đang thiếu: nếu VPS chết thì web, API, PostgreSQL và Redis chết cùng nhau. Đó là rủi ro "mọi quả trứng một giỏ" mà topology spread sinh ra để giải.</p>
<p>Có hai liên hệ thật. <strong>Thứ nhất</strong>, theo tài liệu vận hành của chính trang, build ảnh ngay trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) và cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL; cách sửa là build ở máy nhà. Ở Kubernetes, "công việc nặng không được nằm chung node với cơ sở dữ liệu" có đúng một câu luật: pod anti-affinity theo hostname từ pod db tới nhãn <code>role=batch</code> (như đoạn D của demo 03) — hoặc taint như bài 7.2. Trên VPS, quy tắc ấy là kỷ luật của người gõ <code>deploy-nha.sh</code>; không gì <em>bắt buộc</em>. <strong>Thứ hai</strong>, vụ 18/08/2026: ảnh backend dựng nhầm Dockerfile nên container khởi động lại vô tận và API trả 502 khoảng bảy phút. Với Deployment trên cụm, cuốn chiếu giữ bản cũ chạy cho tới khi bản mới sẵn sàng (khoá kubernetes sẽ dạy phần probe; đang soạn) — nhưng bài này cho thấy mặt trái: nếu luật anti-affinity cứng làm bản mới không xếp được, cuốn chiếu đứng và bản cũ vẫn phục vụ; sự cố khi đó là "không triển khai được" chứ không phải "sập". Tức là cơ chế nào chặn được: <em>sập vì node chết</em> (spread chặn được), <em>ảnh hỏng</em> (không phải việc của scheduler — probe chặn), <em>đĩa đầy</em> (không ai trong bài này chặn; đó là quota và giám sát).</p>
<p><strong>Khi nào đáng dùng?</strong> Khi có ít nhất hai node (tốt hơn: hai zone) <em>và</em> một dịch vụ mà mất nó là đau — thì topology spread theo hostname và zone là thói quen đáng có. Một VPS thì chưa cần; trước khi mua thêm máy, chi phí một máy thứ hai thường rẻ hơn công sức học cụm tự quản trị — và nếu muốn zone mà không muốn tự quản trị control plane thì đó là lý do người ta chọn EKS/GKE/AKS.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Nhãn node có từ lúc node ra đời.</strong> Cụm managed (EKS/GKE/AKS) tự gắn nhãn zone và cho khai nhãn ở cấp nhóm node (node group/pool); cụm tự host gắn nhãn khi node đăng ký (cờ <code>--node-labels</code> của kubelet, cấu hình trong tệp kubeadm — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) hoặc bằng bước tự động sau khi join, và tệp cấu hình nằm trong Git. Gắn tay bằng <code>kubectl label</code> chỉ cho thử nghiệm.</li>
<li><strong>Khuôn mẫu rải mặc định trong chart/kustomize của đội:</strong> mọi Deployment có từ hai bản trở lên mang sẵn topology spread theo hostname và zone, dạng mềm (<code>ScheduleAnyway</code>) cho dịch vụ thường, dạng cứng chỉ khi đã tính dung lượng từng zone. Nhờ vậy người viết ứng dụng không phải nhớ.</li>
<li><strong>Review manifest có danh sách kiểm:</strong> không required anti-affinity khi số bản ≥ số miền; không <code>topologyKey</code> gõ tay; mọi nhãn node mà luật nhắc đều tồn tại (<code>kubectl get nodes -L …</code>); luật cứng kèm ghi chú vì sao. Thay đổi lên cụm thật qua change request.</li>
<li><strong>Diễn tập:</strong> drain một node (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) và tắt cả một zone ở môi trường thử để xem pod có dời đúng không; kèm PodDisruptionBudget (ngân sách gián đoạn — người viết ứng dụng khai; sẽ học kỹ ở khoá kubernetes, bài PDB đang soạn).</li>
<li><strong>Runbook "pod Pending":</strong> sơ đồ ở mục 7; giám sát số pod Pending và dung lượng theo zone; cảnh báo khi một zone có số pod lệch xa các zone còn lại.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> sẽ gặp cái này thế này: được giao đọc, chưa được sửa. Việc làm được ngay: <code>kubectl get pods -o wide</code> kèm <code>kubectl get nodes -L topology.kubernetes.io/zone</code> để xem một dịch vụ đang nằm ở những node/zone nào, và đọc <code>FailedScheduling</code> để giải thích cho mentor vì sao một pod Pending — <em>không</em> tự nới anti-affinity trên môi trường thật.</li>
</ul>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Thời gian gợi ý: 10 phút.</strong> Đề: <em>Ba node <code>w1</code>, <code>w3</code>, <code>w5</code> mang nhãn <code>disk=ssd</code>, mỗi node thuộc một zone khác nhau (<code>topology.kubernetes.io/zone</code> = zone-a, zone-b, zone-c). Tạo Deployment <code>api</code> (ảnh <code>nginx:1.27</code>, 4 bản, request cpu 500m) sao cho: (1) <strong>chỉ</strong> chạy ở node <code>disk=ssd</code>; (2) <em>ưu tiên</em> zone-b (weight 50); (3) rải đều theo zone, lệch tối đa 1, không cho phép vượt.</em></p>
<p>Lời giải từng lệnh — lệnh imperative sinh khung rồi thêm hai khối vào YAML:</p>
<pre><code class="language-bash">kubectl create deployment api --image=nginx:1.27 --replicas=4 --dry-run=client -o yaml &gt; api.yaml
# sửa api.yaml: thêm vào spec.template.spec  → affinity.nodeAffinity (required disk In [ssd] + preferred zone-b weight 50)
#                                            → topologySpreadConstraints (maxSkew 1, topology.kubernetes.io/zone, DoNotSchedule, labelSelector app=api)
# thêm resources.requests.cpu: 500m cho container
kubectl apply -f api.yaml
kubectl get pods -l app=api -o wide
kubectl describe pod -l app=api | grep -A4 -i "events"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> 4 pod <code>api-…</code> Running, chỉ ở <code>w1</code>, <code>w3</code>, <code>w5</code> (không pod nào ở node hdd); mỗi zone có ít nhất 1 pod và không zone nào hơn zone khác quá 1; với ưu tiên zone-b, zone-b thường có 2 pod. <strong>Đạt khi:</strong> cả ba điều kiện đúng. (Tên node trong đề là giả định — dùng tên và nhãn thật trên cụm của bạn; kind chỉ có 2 worker nên hãy tự điều chỉnh số bản và nhãn.)</p></div>
<p>Phần "chấm" bằng mô phỏng — <code>06-bai-tap.mjs</code> áp ba tệp lên cụm giả <code>nodes.yaml</code>: <code>loi-giai-api.yaml</code> (lời giải đúng), <code>chi-preferred.yaml</code> (viết ssd thành <em>preferred</em>) và <code>sai-key-spread.yaml</code> (<code>topologyKey</code> thừa chữ s). Mỗi lần in node được phép với pod đầu tiên và vị trí của bốn pod:</p>
<pre><code class="language-bash">node chay/cka-7-3-affinity/06-bai-tap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/ và .../topology-spread-constraints/
Chấm bài tập: Deployment api 4 bản — (1) CHỈ chạy ở node disk=ssd, (2) ưu tiên zone-b (weight 50), (3) rải theo zone, maxSkew 1, DoNotSchedule.
Bỏ qua: chấm điểm có trọng số; hoà thì node ít cpu đã đặt hơn rồi theo tên.

loi-giai-api.yaml  (đúng)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): w1,w3,w5
  api-1   → w3
  api-2   → w1
  api-3   → w5
  api-4   → w3
  node: w3=2 w1=1 w5=1   zone: zone-a=1 zone-b=2 zone-c=1

chi-preferred.yaml  (ssd chỉ là preferred)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): w1,w2,w3,w4,w5
  api-chi-preferred-1 → w1
  api-chi-preferred-2 → w3
  api-chi-preferred-3 → w5
  api-chi-preferred-4 → w1
  node: w1=2 w3=1 w5=1   zone: zone-a=2 zone-b=1 zone-c=1

sai-key-spread.yaml  (topologyKey gõ sai: .../zones)
  node được phép với pod đầu tiên (qua mọi bộ lọc cứng): (không node nào)
  api-sai-key-1 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-2 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-3 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  api-sai-key-4 → Pending — 0/6 nodes are available: 1 node(s) had untolerated taint {node-role.kubernetes.io/control-plane: }, 3 node(s) didn't match pod topology spread constraints (missing required label), 2 node(s) didn't match Pod's node affinity/selector.
  node: (không pod nào)   zone: zone-a=0 zone-b=0 zone-c=0
</div>
<p>Chỉ <code>loi-giai-api.yaml</code> đúng: node được phép chỉ gồm ba node ssd, và bốn pod rải 1-2-1 qua zone (zone-b có hai vì ưu tiên). Đáp án "preferred" cho phép cả node hdd — hôm nay may mắn vẫn chọn ssd, nhưng không phải cam kết (bẫy mục 3). Đáp án sai khoá làm không node nào qua cổng: Pending cả bốn. Tệp lời giải:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      affinity:
        nodeAffinity:
          requiredDuringSchedulingIgnoredDuringExecution:
            nodeSelectorTerms:
              - matchExpressions:
                  - key: disk
                    operator: In
                    values: ["ssd"]
          preferredDuringSchedulingIgnoredDuringExecution:
            - weight: 50
              preference:
                matchExpressions:
                  - key: topology.kubernetes.io/zone
                    operator: In
                    values: ["zone-b"]
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: api
      containers:
        - name: nginx
          image: nginx:1.27
          resources:
            requests:
              cpu: 500m</code></pre>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "nodeSelector và node affinity khác nhau thế nào? required với preferred?"</strong> Mẫu: nodeSelector là bảng nhãn, node phải có đủ mọi nhãn; node affinity làm được cùng việc nhưng có toán tử (In, NotIn, Exists…) và hai mức — required là cổng cứng ở chặng lọc, preferred là cộng điểm ở chặng chấm. Đào sâu: "<code>IgnoredDuringExecution</code> nghĩa là gì?" — pod đã chạy thì đổi nhãn node cũng không bị đuổi. Lỗi hay gặp: nghĩ preferred là cam kết; nghĩ gỡ nhãn node sẽ đuổi pod.</li>
<li><strong>Intern/fresher — "Pod Pending, sự kiện ghi 'didn't match pod anti-affinity rules'. Làm gì?"</strong> Mẫu: đọc từng nhóm trong thông điệp; anti-affinity cứng nghĩa là mọi node đã có pod bị cấm cùng miền; kiểm số bản so với số node, nới sang preferred hoặc topology spread, hoặc thêm node. Đào sâu: "Còn 'didn't satisfy existing pods anti-affinity rules'?" — một pod <em>khác</em> đang chạy cấm pod của bạn. Lỗi hay gặp: sửa pod mình mà không tìm pod kia.</li>
<li><strong>1–2 năm — "Rải bản sao qua zone: dùng anti-affinity hay topology spread?"</strong> Mẫu: topology spread — nó đếm theo số lượng với <code>maxSkew</code>, nhẹ hơn, và có <code>ScheduleAnyway</code>; anti-affinity chỉ nói được "tối đa một bản mỗi miền" và đắt hơn khi cụm lớn. Đào sâu: "Vì sao pod vẫn Pending dù zone khác còn trống?" — zone hết chỗ vẫn là miền 0 pod nên skew vượt maxSkew (<code>DoNotSchedule</code>). Lỗi hay gặp: tin topology spread tự cân bằng lại khi scale down — tài liệu nói không đảm bảo.</li>
<li><strong>3+ năm — "Thiết kế để mất một zone vẫn sống, mà cập nhật cuốn chiếu không kẹt."</strong> Mẫu: spread theo zone (maxSkew 1) cộng spread mềm theo hostname; dư năng lực mỗi zone cho surge; <code>matchLabelKeys: ["pod-template-hash"]</code> để mỗi bản triển khai tự đếm, khỏi bị pod bản cũ làm phình skew khi cuốn chiếu (YAML ở mục 6); PodDisruptionBudget; nhãn zone gắn từ lúc node ra đời; tránh required anti-affinity ở cụm lớn vì cái giá hiệu năng; theo dõi pod Pending theo zone. Đào sâu: "Vì sao không dùng required anti-affinity theo hostname cho mọi thứ?" — số bản ≥ số node là kẹt cuốn chiếu, và nó chậm scheduler ở cụm lớn. Lỗi hay gặp: luật cứng mà không tính dung lượng.</li>
</ul>
<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<p>Taint, toleration — nửa "đẩy" của việc đặt chỗ: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>. Hai chặng lọc và chấm điểm, đọc FailedScheduling: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>. PriorityClass và chiếm chỗ khi cụm đầy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>. Static pod và DaemonSet (pod "mỗi node một bản" đi đường khác): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>. Lab chương, mốc dự án 7 (node GPU giả lập, thêm affinity vào): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a>. Hạn mức theo namespace: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>. Drain và bảo trì: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. Node NotReady: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>. Chính sách admission: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>. Ngoài khoá này: nhãn, selector, Deployment và PDB từ phía người viết ứng dụng ở khoá <a href="/courses/kubernetes">kubernetes</a> (các bài đó đang soạn — sẽ học kỹ ở đó); cách ly node và bảo mật ở khoá <code>cloud-container-security</code> (sẽ học kỹ ở đó).</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-node-affinity.mjs</code>. Trong <code>pods-node.yaml</code>, tại pod <code>or-hai-term</code>, gộp hai term thành <em>một</em> term có hai biểu thức (chuyển biểu thức <code>zone</code> xuống ngay dưới biểu thức <code>disk</code>, xoá term thứ hai); đoán trước tập node rồi chạy lại để kiểm.</li>
<li>Chạy <code>04-topology-spread.mjs</code>. Trong <code>web-spread-zone.yaml</code> đổi <code>maxSkew</code> từ 1 sang 2, chạy lại và ghi ra giấy kịch bản B có bao nhiêu pod được xếp thay vì 2.</li>
<li>Trên cụm kind của bạn làm mục 8 từ bước 1 đến bước 4; ở bước 3 sửa <code>replicas</code> trong <code>kind-web-anti.yaml</code> từ 3 xuống 2 rồi áp lại, quan sát pod thứ ba biến mất khỏi danh sách Pending.</li>
<li><strong>Mốc dự án 7 (phần 3):</strong> thêm vào tệp <code>node-gpu-gia-lap.md</code> của bạn: đổi <code>nodeSelector</code> của pod GPU thành required node affinity, thêm một Deployment API hai bản rải theo hostname (mềm), và một dòng "vì sao không dùng required anti-affinity ở đây".</li>
</ol><p><strong>Đạt khi:</strong> bạn đoán đúng kết quả bước 1 và 2 trước khi chạy, và ở bước 3 <code>kubectl get pods -l app=web-anti</code> không còn pod Pending.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Label (nhãn)</span><span class="v">cặp khoá=giá trị gắn lên node hoặc pod; nền tảng cho mọi luật đặt chỗ trong bài.</span></div>
  <div class="kv"><span class="k">nodeSelector (bộ chọn node)</span><span class="v">bảng nhãn đơn giản; node phải có đủ mọi nhãn.</span></div>
  <div class="kv"><span class="k">Node affinity (ưa node)</span><span class="v">luật đặt chỗ theo nhãn node, có toán tử, bản cứng (required) và mềm (preferred).</span></div>
  <div class="kv"><span class="k">Pod affinity / anti-affinity (ưa / tránh pod khác)</span><span class="v">luật theo vị trí của pod khác trong một miền: ở gần hoặc tránh xa.</span></div>
  <div class="kv"><span class="k">topologyKey (khoá miền)</span><span class="v">nhãn node định nghĩa "miền": hostname = mỗi node, zone = mỗi vùng.</span></div>
  <div class="kv"><span class="k">Topology spread constraint (ràng buộc rải theo miền)</span><span class="v">đếm pod mỗi miền và giữ độ lệch không quá maxSkew.</span></div>
  <div class="kv"><span class="k">Skew (độ lệch)</span><span class="v">số pod ở miền ứng viên cộng pod mới, trừ số pod ở miền ít nhất.</span></div>
  <div class="kv"><span class="k">IgnoredDuringExecution (bỏ qua khi đang chạy)</span><span class="v">đổi nhãn sau khi pod đã chạy không làm pod bị đuổi.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>nodeSelector là bảng nhãn AND; node affinity diễn đạt hơn: toán tử, term OR, expression AND, bản cứng required và bản mềm preferred (weight 1–100).</li>
<li>Affinity chỉ tác dụng lúc xếp chỗ (<code>IgnoredDuringExecution</code>): đổi nhãn node không đuổi pod đang chạy.</li>
<li>Pod affinity/anti-affinity nhìn pod khác trong một miền định nghĩa bởi <code>topologyKey</code>; đắt ở cụm lớn, và pod <em>khác</em> có thể là thủ phạm làm pod bạn Pending.</li>
<li>Topology spread giữ độ lệch giữa các miền ≤ maxSkew; <code>DoNotSchedule</code> cứng, <code>ScheduleAnyway</code> mềm; miền hết chỗ vẫn được đếm nên có thể chặn cả đội.</li>
<li>Luật cứng cần lối thoát về năng lực: số miền ≥ số bản + surge, nếu không cập nhật cuốn chiếu kẹt hoặc pod Pending mãi.</li>
<li>Đọc <code>FailedScheduling</code>: cộng các nhóm bằng tổng số node, gọi tên plugin, kiểm nhãn thật; affinity không phải ranh giới bảo mật.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">Trang chính thức: nodeSelector, node affinity, pod affinity/anti-affinity, ý nghĩa IgnoredDuringExecution và cô lập node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Pod Topology Spread Constraints</span><span class="lc-sub">Trang chính thức: maxSkew, whenUnsatisfiable, minDomains, các chính sách node và ràng buộc mặc định cấp cụm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/labels-annotations-taints/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Well-Known Labels, Annotations and Taints</span><span class="lc-sub">Danh mục nhãn chuẩn như kubernetes.io/hostname và topology.kubernetes.io/zone.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Deployments</span><span class="lc-sub">Trang chính thức về maxSurge/maxUnavailable và progressDeadlineSeconds — cơ chế làm cuốn chiếu kẹt khi luật quá chặt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Scheduler</span><span class="lc-sub">Trang chính thức về hai chặng lọc và chấm điểm của kube-scheduler.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã giới thiệu scheduler và node ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "7.4 — PriorityClass and preemption: who gets evicted when the cluster is full|||7.4 — PriorityClass và chiếm chỗ: ai bị đuổi khi cụm đầy",
      slug: "cka-7-4-priority",
      type: "LESSON",
      isFreePreview: true,
      description: "PriorityClass, preemption và preemptionPolicy: Never, rủi ro đặt ưu tiên cao bừa bãi (ResourceQuota theo PriorityClass), và luật đuổi do áp lực tài nguyên node của kubelet — mô phỏng chạy thật, lệnh cho cụm kind và đề luyện kiểu CKA.",
      // tiêu đề Gemini đề xuất (chưa dùng): 7.4 — PriorityClass and preemption: who yields when the cluster is full|||7.4 — PriorityClass và chiếm chỗ: ai phải nhường khi cụm đầy
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Scheduling</span>
<h2>Priority is a pod's VIP card: a PriorityClass decides who is placed first and who is asked to leave when the cluster is full — and the kubelet has its own eviction rules when a node runs short of RAM or disk</h2>
<p class="lead">The last three lessons taught the scheduler to pick <em>which node</em>. This lesson answers the next question: <em>when every node is full, who makes room for whom?</em> After it you can write a PriorityClass, read why an important pod can push out a background pod (preemption), why another "high-priority" pod stays Pending anyway, know the risk when everybody sets a high priority, and tell <em>preemption</em> (the scheduler) apart from <em>node-pressure eviction</em> (the kubelet) — two mechanisms that are often confused.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-4-priority/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-4-priority/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap, and four ways a pod is forced off a node</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — how the scheduler decides</a>: the scheduler filters then scores; the <em>PostFilter</em> step runs only when NO node is feasible — that is exactly where preemption happens, and the default queue puts higher-priority pods first. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> taught the <em>NoExecute</em> taint that evicts pods when a node misbehaves; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> taught why over-tight rules leave pods Pending. All three promised this lesson.</p></div>
<p>One picture for the whole lesson: the building is out of rooms. Every guest holds a <strong>card</strong> — VIP, regular, "temporary stay". The receptionist (scheduler) has two jobs: in the queue, a higher card goes first; and when <em>no room is left</em>, if a VIP arrives, the receptionist may ask a lower-card guest to leave one room. The <strong>floor manager</strong> (kubelet) is a different person: when that floor is short of power or water, the floor manager asks guests to leave on their own rules, without asking the receptionist. Two very different jobs.</p>
<p>A pod can be forced off a node by four routes (plus one "killed by the kernel"). This table is the map of the whole lesson — each row is decided by a different component:</p>
<table><thead><tr><th>Route</th><th>Who decides</th><th>Why</th><th>Where</th></tr></thead><tbody>
<tr><td><strong>Preemption</strong></td><td>kube-scheduler</td><td>a high-priority pod is Pending and no node has room ⇒ evict lower-priority pods to take their place</td><td>this lesson, section 3</td></tr>
<tr><td><strong>Node-pressure eviction</strong></td><td>the kubelet on the node</td><td>the node is about to run out of RAM/disk/PIDs ⇒ the kubelet proactively stops pods to reclaim resources</td><td>this lesson, section 5</td></tr>
<tr><td><strong>NoExecute taint</strong></td><td>node controller (control plane)</td><td>the node carries a taint the pod does not tolerate</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a></td></tr>
<tr><td><strong>Drain / API eviction</strong></td><td>the administrator (kubectl drain)</td><td>taking a node out for maintenance, respecting PodDisruptionBudget</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td><strong>OOM kill</strong></td><td>the Linux kernel</td><td>memory runs out before the kubelet reacts ⇒ the kernel kills a container</td><td>this lesson, section 5</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>About wording — do not use one word for two mechanisms.</strong> With <em>preemption</em>, the scheduler deletes the victim pod through the API; you see an event with reason <code>Preempted</code> (exact name: check on your cluster) and that pod simply disappears — it is not a <code>Failed</code> pod. The word <strong>Evicted</strong> belongs to the <em>kubelet</em> (node-pressure eviction): the pod stays in the API with phase <code>Failed</code> and reason <code>Evicted</code>. In this lesson "evict" is used loosely in a few places; where precision matters I say "victim deleted" for preemption and "Evicted" for the kubelet.</p></div>
<p>The <a href="/courses/kubernetes">kubernetes</a> course teaches you to set <em>requests</em> and <em>limits</em> on pods (its request/limit/OOMKilled lesson is still being written — you will learn it in depth there). Here I only recall enough: a <strong>request</strong> is the share a pod "reserves" so the scheduler can count; a <strong>limit</strong> is the ceiling. This lesson stands on the admin side: <em>who must give way when total requests exceed capacity</em>.</p>
<h3>2. PriorityClass: a lookup table from a name to a number</h3>
<p>A <strong>PriorityClass</strong> is an object that belongs to <em>no namespace</em>; it maps a name to an integer. A pod sets <code>priorityClassName: name</code>; when the pod is created, the "Priority" <em>admission</em> step (the reception rule check from lesson 1.2) looks the name up and writes the number into the pod. From then on the scheduler and the kubelet only look at the number — a bigger number means higher priority.</p>
<p>The fields, per the official page: <code>value</code> (required, 32-bit integer, user-defined classes up to <strong>1,000,000,000</strong>; larger numbers are reserved for built-in classes), <code>globalDefault</code> (this class applies to pods that name no class — only <em>one</em> class may set it), <code>description</code>, and <code>preemptionPolicy</code> (default <code>PreemptLowerPriority</code>; or <code>Never</code>). A class name may not start with <code>system-</code>. Per the page, for Kubernetes v1.37 the two built-in classes are <code>system-cluster-critical</code> = 2000000000 and <code>system-node-critical</code> = 2000001000.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">2000001000 · system-node-critical</span><span class="lz-v">built in — for node-critical pods</span></div>
  <div class="lz-layer"><span class="lz-k">2000000000 · system-cluster-critical</span><span class="lz-v">built in — for cluster-critical components</span></div>
  <div class="lz-layer"><span class="lz-k">≤ 1,000,000,000 · classes you define</span><span class="lz-v">labflow-critical 100000 · labflow-report-wait 50000 (Never) · labflow-default 10000 · labflow-batch 1000</span></div>
  <div class="lz-layer"><span class="lz-k">0 · no name given, no globalDefault</span><span class="lz-v">every pod that "forgot" falls here</span></div>
  <div class="lz-layer"><span class="lz-k">negative (valid)</span><span class="lz-v">e.g. filler work that should yield to everything — the page allows any 32-bit integer up to 1 billion</span></div>
</div>
<p>I give the two system values as the page states them; which pods in <em>your</em> cluster carry which class you check with the command below (I do not claim it on the page's behalf). The LabFlow ladder has four classes, file <code>priority-classes.yaml</code>:</p>
<pre><code class="language-yaml"># Thang ưu tiên của cụm LabFlow (4 lớp tự đặt; hai lớp system-* do Kubernetes cài sẵn)
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-critical
value: 100000
globalDefault: false
description: "Cơ sở dữ liệu và API của LabFlow."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-default
value: 10000
globalDefault: true
description: "Mặc định cho pod không khai priorityClassName (web, worker)."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-report-wait
value: 50000
preemptionPolicy: Never
globalDefault: false
description: "Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-batch
value: 1000
globalDefault: false
description: "Việc nền, chịu được bị đuổi."</code></pre>
<p>A Node simulation reads this exact file, builds the table and runs the admission step:</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1) — the result is a deterministic computation over the lesson's YAML, your machine will print the same; the memory usage numbers are ASSUMPTIONS of the lesson, not measured from a real machine.</em></p>
<div class="out">Bảng thang ưu tiên (cao → thấp):
  2000001000  system-node-critical       PreemptLowerPriority  (dựng sẵn)
  2000000000  system-cluster-critical    PreemptLowerPriority  (dựng sẵn)
      100000  labflow-critical           PreemptLowerPriority
       50000  labflow-report-wait        Never
       10000  labflow-default            PreemptLowerPriority  ← globalDefault
        1000  labflow-batch              PreemptLowerPriority</div>
<div class="out">Admission điền priority cho pod:
  web  priorityClassName=(bỏ trống)         → priority=10000
  db   priorityClassName=labflow-critical   → priority=100000
  job  priorityClassName=labflow-batch      → priority=1000
  pod lạ: priorityClass "khong-co" không tồn tại ⇒ bị từ chối

Bỏ lớp globalDefault ⇒ pod bỏ trống priorityClassName có priority = 0</div>
<p>Three things to read from the output: (1) a pod that names nothing gets <strong>10000</strong> because of <code>globalDefault</code>; drop that class and it becomes <strong>0</strong>; (2) an unknown class name makes the pod <em>rejected</em> at creation (per the page: "the Pod is rejected"); (3) <code>labflow-report-wait</code> has <code>preemptionPolicy: Never</code> — 50000 is still above web, but it may not evict anyone (section 3).</p>
<p>The final check of the simulation catches three mistakes people make when writing a PriorityClass:</p>
<div class="out">Bộ kiểm tệp sai (priority-classes-sai.yaml):
  system-my-app            ✗ tên bắt đầu bằng system- (bị cấm)
  tat-ca-deu-quan-trong    ✗ value 2000000000 &gt; 1.000.000.000 (chỉ dành cho lớp dựng sẵn)
  mac-dinh-thu-hai         ✗ globalDefault thứ hai (chỉ một lớp được đặt)

Luyện đề: lớp tự đặt cao nhất = 100000 ⇒ "thấp hơn cao nhất đúng 1" là 99999</div>
<p>The last line of the output (the exam drill) mimics a task type common in exam practice (I do not claim it appears in the real exam): <em>"create a PriorityClass whose value is exactly one less than the highest user-defined class"</em> — you must <code>kubectl get priorityclass</code> first, skip the two <code>system-*</code> classes, take the largest number and subtract 1 (section 9).</p>
<p>The kubectl client can generate the manifest (kubectl v1.34.1 really ran on the authoring machine, no cluster needed — <code>--dry-run=client -o yaml</code>):</p>
<pre><code class="language-bash">kubectl create priorityclass labflow-critical --value=100000 --description="DB va API" --dry-run=client -o yaml
kubectl create priorityclass labflow-report-wait --value=50000 --preemption-policy=Never --dry-run=client -o yaml</code></pre>
<div class="out">--- PriorityClass chiếm chỗ được
apiVersion: scheduling.k8s.io/v1
description: DB va API
kind: PriorityClass
metadata:
  name: labflow-critical
preemptionPolicy: PreemptLowerPriority
value: 100000
--- PriorityClass không đuổi ai
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-report-wait
preemptionPolicy: Never
value: 50000</div>
<p><strong>Two things are immutable.</strong> The <code>value</code> of a PriorityClass cannot be edited after creation (the API rejects the change) — to change the number, delete the class and create it again. Pods are the same: once created, you cannot edit a pod's <code>priorityClassName</code> or <code>priority</code>. The common consequence: deleting or recreating a class with a new number does <em>not</em> change the priority of pods already running — they keep the number admission wrote at creation. To give pods the new number, edit the pod template so the Deployment rolls out fresh pods (<code>kubectl rollout restart deployment/name</code>); and if the class was deleted while new pods still name it, those pods are rejected. Try it on your cluster: <code>kubectl patch priorityclass labflow-batch --type=merge -p '{"value":2000}'</code> should fail (not run in this lesson — check on the cluster).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a new <code>globalDefault</code> does not "raise" old pods.</strong> Per the page: adding a globalDefault class <em>does not change the priority of existing pods</em>. Pods that were already running still carry 0 while new pods get 10000 — so the old pods become "lowest priority" and the first victims of preemption (simulation G in section 3). To give old pods the new class, edit the pod template so the Deployment rolls out fresh pods.</p></div>
<h3>3. How preemption works</h3>
<p>Preemption is the scheduler's <em>last resort</em>. The sequence per the documentation:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pod P is created</span><span class="lz-d">admission fills in the priority; P joins the queue, ahead of lower-priority pods</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Filter: no node fits</span><span class="lz-d">P is Pending, a FailedScheduling event appears (lesson 7.1)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">PostFilter: look for a node to clear</span><span class="lz-d">only pods with LOWER priority than P are considered, and only within ONE node (no cross-node eviction)</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick node + victims</span><span class="lz-d">prefers the node whose set of victims has the lowest priority; PDB respected on a best-effort basis</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Nominate</span><span class="lz-d">P's status.nominatedNodeName records that node; victims get their graceful termination period</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">P is placed again</span><span class="lz-d">on a later scheduling cycle, if the room is free P goes in — not guaranteed to be the nominated node</span></div>
</div>
<p>Six scenarios follow; the Node simulation reads <code>nodes.yaml</code>, <code>pods-dang-chay.yaml</code>, <code>pods-cho.yaml</code>, <code>pdb-batch.yaml</code> (a cluster with 2 workers, 4 CPUs each, both full). It keeps: only strictly lower priority is preempted, inside one node, <code>Never</code> evicts nobody, PDB on a best-effort basis; it skips: graceful termination, several waiting pods at once, affinity. The simulation's <em>choice</em> rule for node/victims is the lesson's own (the page only says to prefer the node whose victims have the lowest priority) — the real scheduler may differ on ties.</p>
<p><strong>A — no PDB.</strong> <code>db-new</code> (critical, needs 2 CPUs) arrives when both nodes are full:</p>
<div class="out">=== A. db-new (critical, 2 cpu) — không có PDB
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-new lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=2
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=0
  phương án w2: đuổi [batch-3, web-b] — victim cao nhất p=10000, vi phạm PDB=0
  → chọn w1; db-new được "đề cử" (nominatedNodeName: w1), victim: batch-1, batch-2</div>
<p>The simulation picks w1 because the highest victim there is only 1000 (two batch pods), while w2 would evict a 10000 web pod too. <code>db-new</code> is "nominated" to w1 — but it does <em>not run at once</em>: the two victims must finish terminating first.</p>
<p><strong>B — with PodDisruptionBudgets.</strong> Same scene, but batch has a PDB <code>minAvailable: 2</code>, and so has web:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: batch-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: batch
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: web</code></pre>
<div class="out">=== B. db-new — có PDB (batch ≥2, web ≥2)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-new lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=2
  phương án w2: đuổi [batch-3, web-b] — victim cao nhất p=10000, vi phạm PDB=1
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=2
  → chọn w2; db-new được "đề cử" (nominatedNodeName: w2), victim: batch-3, web-b</div>
<p>Evicting the two batch pods on w1 drops batch below 2 ⇒ 2 violations; evicting on w2 violates once ⇒ the simulation picks w2 even though its victim has higher priority. But remember: the page says respecting PDB in preemption is <em>best effort</em> — if every option violates, the scheduler evicts anyway. A PDB is not a lock.</p>
<p><strong>C — preemptionPolicy: Never.</strong></p>
<div class="out">=== C. report-job (50000, Never, 2 cpu)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: report-job lớp=labflow-report-wait priority=50000 policy=Never cpu=2
  → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemptionPolicy: Never ⇒ không đuổi ai]</div>
<p><code>report-job</code> has 50000, above web and batch, but its class is <code>Never</code>: it goes ahead of lower-priority pods in the queue, <em>waits until room appears naturally</em>, evicts nobody. The page gives exactly this kind of example: a user wants a job prioritised above other work but does not want to discard running work. Note: <code>Never</code> only says this pod does not evict others; it <em>can still be evicted by a higher-priority pod</em>.</p>
<p><strong>D, E, F — three ways preemption "cannot help".</strong></p>
<div class="out">=== D. web-c (mặc định 10000, 2 cpu) — chỉ đuổi được pod THẤP hơn
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: web-c lớp=labflow-default priority=10000 policy=PreemptLowerPriority cpu=2
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=0
  → chọn w1; web-c được "đề cử" (nominatedNodeName: w1), victim: batch-1, batch-2</div>
<div class="out">=== E. db-khong-lo (critical, 5 cpu &gt; 4 cpu của mọi node)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-khong-lo lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=5
  → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemption không giúp được: đuổi mọi pod ưu tiên thấp hơn trên từng node vẫn không đủ chỗ]</div>
<div class="out">=== F. Thang phẳng: mọi pod đang chạy đều đã đặt labflow-critical
  w1: web-a(p=100000,2cpu) batch-1(p=100000,1cpu) batch-2(p=100000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=100000,1cpu) batch-3(p=100000,1cpu)  → đã đặt 4/4 cpu
  db-new (critical) → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemption không giúp được: đuổi mọi pod ưu tiên thấp hơn trên từng node vẫn không đủ chỗ]</div>
<p><strong>About the Pending line in the output.</strong> The part <code>[lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật]</code> ("the simulation's own wording, NOT a real FailedScheduling string") was written by the simulation just to count nodes; it is <em>not</em> a scheduler message. On a real cluster the FailedScheduling event looks like <code>0/N nodes are available: …</code> with a specific reason per group of nodes (which taint, <code>Insufficient cpu</code>…); when preemption was tried and found no suitable victim, the tail adds a part starting with <code>preemption:</code> (like <code>preemption: 0/3 nodes are available: … No preemption victims found …</code>). When debugging, run <code>kubectl describe pod</code> and <strong>look for the sentence containing <code>preemption:</code></strong> — it tells you whether the scheduler tried to evict anyone and why it could not. The exact string changes between versions: read it on your cluster.</p>
<p>D: <code>web-c</code> is equal to web so it can only evict batch (lower); equals never evict each other. E: the pod needs 5 CPUs and a node has 4 — evicting everything still is not enough; preemption is not magic. F: when every pod already set the same high priority there is <em>no "lower" pod</em> left to evict (section 4).</p>
<p><strong>G — the globalDefault trap from section 2:</strong></p>
<div class="out">=== G. Tạo globalDefault SAU khi web-a, web-b đã chạy: hai pod cũ vẫn priority 0
  w1: web-a(p=0,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=0,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  web-c (mặc định → priority 10000, 2 cpu) → đuổi [web-a] ở w1</div>
<h4>Three easy misreadings</h4>
<ul>
<li><strong>nominatedNodeName is not a promise.</strong> Per the page, pod P is "not necessarily scheduled to the nominated node": while victims are still terminating, the room may be used by another pod, or another node may free up first.</li>
<li><strong>Graceful termination.</strong> Victims get their grace period (30 seconds by default per the page; <code>terminationGracePeriodSeconds</code>) before being killed — so preemption is not instant.</li>
<li><strong>Affinity to lower-priority pods.</strong> If P has inter-pod affinity to a lower-priority pod on that node, the page says the scheduler does not preempt on that node; the advice is to set affinity only towards pods of equal or higher priority (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>).</li>
</ul>
<p>When a pod stays Pending, ask in this order (a debugging tree that extends lesson 7.1):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe pod</code> — read the last event</div><div class="lz-nsub">What does FailedScheduling say? taint, label, or Insufficient cpu/memory?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What priority does this pod have?</div><div class="lz-nsub"><code>kubectl get pod -o custom-columns=NAME:.metadata.name,PRIORITY:.spec.priority</code>; 0 means no class was set</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does its class have preemptionPolicy: Never?</div><div class="lz-nsub">If so the pod waits for room naturally — by design</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is there a STRICTLY LOWER pod on one node to evict?</div><div class="lz-nsub">Equal or higher cannot be evicted; cross-node eviction does not exist</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is clearing enough?</div><div class="lz-nsub">A request bigger than every node's allocatable ⇒ preemption is useless; shrink the request or add a node (lesson 3.4)</div></div></div>
</div>
<p><strong>Compute the replica count, do not guess.</strong> kind workers are containers that share the host's CPU, so "40 replicas" may not fill the cluster (a 16-core machine) or may fill it far too early (Docker given 2 cores). Each batch-fill pod asks for <code>cpu=1</code>, so: <code>N = (sum of Allocatable cpu over the workers) − (sum of CPU already requested, from the Allocated resources block of the workers) + 2</code>. Example: 2 workers, each with Allocatable <code>cpu: 4</code> and 0.3 already requested by system pods ⇒ about 7.4 CPU free ⇒ N = 8 + 2 = 10 leaves about 4 batch-fill pods Pending (3.7 free CPU on a worker fits only 3 of them, so 6 run). batch-fill pods have no toleration, so the tainted control-plane does not count. The cluster must be short of room, otherwise <code>critical-web</code> (1 CPU request) has nothing to preempt.</p>
<p>The commands below run on your kind cluster (the one built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>). The YAML files <code>pod-critical-lab.yaml</code> and <code>pod-report-lab.yaml</code> live in <code>chay/cka-7-4-priority/</code>; content:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: critical-web
  namespace: prio-lab
spec:
  priorityClassName: labflow-critical
  containers:
    - name: web
      image: nginx:1.27
      resources:
        requests:
          cpu: "1"</code></pre>
<pre><code class="language-bash">kubectl apply -f priority-classes.yaml
kubectl get priorityclass
kubectl create namespace prio-lab
kubectl -n prio-lab create deployment batch-fill --image=busybox:1.36 --replicas=1 -- sleep 3600
kubectl -n prio-lab set resources deployment batch-fill --requests=cpu=1
kubectl -n prio-lab patch deployment batch-fill -p '{"spec":{"template":{"spec":{"priorityClassName":"labflow-batch"}}}}'
kubectl describe node | grep -A6 Allocatable              # allocatable cpu of EACH worker
kubectl describe node | grep -A8 'Allocated resources'    # CPU already requested
kubectl -n prio-lab scale deployment batch-fill --replicas=&lt;N&gt;   # N from the formula above
kubectl -n prio-lab get pods --field-selector=status.phase=Pending
kubectl apply -f pod-critical-lab.yaml
kubectl -n prio-lab get pod critical-web -o jsonpath='{.status.nominatedNodeName}{"&#92;n"}'
kubectl -n prio-lab get events --sort-by=.lastTimestamp
kubectl -n prio-lab describe pod critical-web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get priorityclass</code> lists the two <code>system-*</code> classes plus the four <code>labflow-*</code> classes (the VALUE column holds the numbers you declared). With N from the formula, your kind cluster has a few batch-fill pods Pending (if not, raise N by 1–2). After applying <code>critical-web</code>: it starts Pending, nominatedNodeName shows a worker node name, the events show the scheduler deleting some batch-fill pods as victims (look for reason <code>Preempted</code>; exact name — check on your cluster), then <code>critical-web</code> turns Running — while the Deployment recreates batch pods in their place and those new pods sit Pending. <strong>Done when:</strong> you can point at one batch-fill pod deleted as a victim in the events (not a kubelet-<code>Evicted</code> pod) and <code>critical-web</code> is Running. (batch-fill pod names carry random suffixes — yours.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "high priority" does not mean "runs".</strong> A 50000 pod with <code>Never</code> stays Pending when the cluster is full; a 100000 pod asking for 5 CPUs on 4-CPU nodes stays Pending; a high-priority pod with a non-matching nodeSelector stays Pending too. Priority only decides <em>queue order</em> and the <em>right to evict</em>; it cannot repair the filter rules (taints, labels, oversized requests).</p></div>
<h3>4. The risk of setting high priorities carelessly</h3>
<p>Priority is a <em>shared</em> resource, like a quota: if everybody asks for the VIP card the card loses its value. Three common failures:</p>
<ol>
<li><strong>A flat ladder.</strong> Simulation F in section 3: when every pod is already critical, a new critical pod has nobody lower to evict ⇒ Pending, and the admin loses the steering tool exactly during a crisis. Priority only means something when the classes <em>really differ</em>.</li>
<li><strong>Untrusted users.</strong> The documentation warns (verbatim quote): <em>"In a cluster where not all users are trusted, a malicious user could create Pods at the highest possible priorities, causing other Pods to be evicted/not get scheduled. An administrator can use ResourceQuota to prevent users from creating pods at high priorities."</em> No malice is needed: one team putting <code>labflow-critical</code> on a test job is enough to evict another team's pods.</li>
<li><strong>Setting priority and forgetting to yield.</strong> Background (batch) pods can be evicted at any moment — they must survive that (rerun, checkpoint). If background work is set above web, every time web runs short of room users see errors.</li>
</ol>
<p>The blocking tool is <strong>ResourceQuota per PriorityClass</strong>: a quota with a <code>scopeSelector</code> using <code>scopeName: PriorityClass</code> only counts pods of the named classes. The example below forbids namespace <code>team-demo</code> from creating <code>labflow-critical</code> pods and gives the batch class at most 20 pods (syntax per the resource-quotas page — I checked the file with js-yaml, I did not try it on a cluster; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> goes deeper):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: cam-uu-tien-cao
  namespace: team-demo
spec:
  hard:
    pods: "0"
  scopeSelector:
    matchExpressions:
      - operator: In
        scopeName: PriorityClass
        values: ["labflow-critical"]
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: cho-batch
  namespace: team-demo
spec:
  hard:
    pods: "20"
    requests.cpu: "8"
  scopeSelector:
    matchExpressions:
      - operator: In
        scopeName: PriorityClass
        values: ["labflow-batch"]</code></pre>
<p>Another way (not taught in depth here): a ValidatingAdmissionPolicy or custom admission controller that allows only certain classes in certain namespaces — extended in chapter 11. The <code>system-*</code> classes hold the largest values: the page states no namespace restriction for them, so do not let ordinary users set <code>priorityClassName: system-cluster-critical</code> — enforce that with quota/admission policy on your own cluster.</p>
<div class="callout danger"><p><strong>Operating rule:</strong> 3–4 classes, each with an <em>owner</em> and a <em>meaning</em> written in <code>description</code>; high classes only for services whose death costs the cluster/customers money; background work always in the lowest class; quotas block the high classes in ordinary users' namespaces.</p></div>
<h3>5. Node-pressure eviction — the kubelet's job</h3>
<p>Preemption happens at <em>placement</em> time. <strong>Node-pressure eviction</strong> happens while pods are <em>already running</em>, by the <strong>kubelet</strong>: per the page, it is "the process by which the kubelet proactively terminates pods to reclaim resource on nodes". The kubelet watches signals such as <code>memory.available</code>, <code>nodefs.available</code> and <code>imagefs.available</code> (free disk), <code>nodefs.inodesFree</code>, <code>pid.available</code>, and compares them with <strong>thresholds</strong> — hitting one starts eviction.</p>
<p>A <strong>hard</strong> threshold: once hit, the kubelet kills pods at once, with <em>no</em> graceful termination. A <strong>soft</strong> threshold must come with a grace period you declare; the kubelet errors at startup if a soft threshold has no grace period. Default hard thresholds on Linux, per the page: <code>memory.available&lt;100Mi</code>, <code>nodefs.available&lt;10%</code>, <code>imagefs.available&lt;15%</code>, <code>nodefs.inodesFree&lt;5%</code>. An illustrative KubeletConfiguration fragment (numbers in the style of the page's example, not a recommendation). <strong>Careful:</strong> as soon as you set any key of <code>evictionHard</code>, the ones you leave out are <em>not</em> filled with their defaults but set to 0 — the fragment below therefore switches off <code>imagefs.available</code> and <code>nodefs.inodesFree</code>. On a real node list all the thresholds, or set <code>mergeDefaultEvictionSettings: true</code>:</p>
<pre><code class="language-yaml"># Đoạn KubeletConfiguration minh hoạ (ví dụ lấy theo trang node-pressure-eviction)
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
evictionHard:
  memory.available: "500Mi"
  nodefs.available: "10%"
evictionSoft:
  memory.available: "1Gi"
evictionSoftGracePeriod:
  memory.available: "1m30s"
evictionMaxPodGracePeriod: 30
evictionMinimumReclaim:
  memory.available: "200Mi"</code></pre>
<p><strong>Why is a node whose requests are "full" still evicted or OOM-killed?</strong> The scheduler only adds up <em>requests</em> and compares them with the node's <strong>allocatable</strong> — what remains after subtracting <code>kube-reserved</code> (for the kubelet and runtime), <code>system-reserved</code> (for the OS) and the eviction threshold. The kubelet, however, looks at the <em>actual</em> memory used on the whole node (<code>memory.available</code>). Pods may use more than their request (Burstable, BestEffort), and system processes eat RAM too; if you reserve nothing for the system, requests that exactly fill allocatable can still push <code>memory.available</code> below the threshold. Example: an 8192Mi node with requests fully booked, but pods actually using 1.5 GB above their requests and the system taking 3 GB ⇒ the threshold is hit although the scheduler saw "it fits".</p>
<p>Once a threshold is hit, the kubelet must choose <em>whom</em> to evict. Per the page it uses three parameters, in order: (1) whether the pod's usage of the starved resource <em>exceeds its request</em>, (2) the pod's <em>priority</em>, (3) usage relative to the request. Result: pods over their requests go first (lowest priority first), pods not over their requests stand last. The page says plainly that the kubelet does <strong>not</strong> use the QoS class to order evictions.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Threshold hit</span><span class="lz-d">e.g. memory.available < 500Mi ⇒ the node gets a MemoryPressure condition</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">"Over request" group</span><span class="lz-d">ordered by priority ascending, then by how far over, descending</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">"Not over request" group</span><span class="lz-d">stands last, by priority ascending</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Evict one by one</span><span class="lz-d">stop when the signal passes the threshold; the pod phase becomes Failed</span></div>
</div>
<p>The ranking function in the simulation (it re-reads exactly the three steps):</p>
<pre><code class="language-javascript">// ---- kubelet: xếp hạng đuổi theo node-pressure-eviction ----
export function evictionOrder(pods) {
  const over = pods.filter((p) =&gt; p.usageMi &gt; p.requestMi).sort((a, b) =&gt; a.priority - b.priority || (b.usageMi - b.requestMi) - (a.usageMi - a.requestMi));
  const under = pods.filter((p) =&gt; p.usageMi &lt;= p.requestMi).sort((a, b) =&gt; a.priority - b.priority);
  return { over, under, order: [...over, ...under] };
}</code></pre>
<p><strong>How to read the function.</strong> <code>sort</code> compares two pods by <code>a.priority - b.priority</code> <em>first</em>: the smaller priority goes earlier (0 &lt; 1000 &lt; 10000). Only when the two pods have <em>equal</em> priority does the subtraction give 0 and the <code>||</code> fall through to the second criterion: the overage above request, bigger overage first. That is why <code>cache-besteffort</code> (only 300Mi over, but priority 0) stands before <code>web-b</code> (388Mi over, but priority 10000); and <code>web-b</code> stands before <code>web-a</code> because both are 10000 and web-b is further over (388Mi vs 188Mi). A small example: three pods over their requests with priority 0, 1000, 1000 and overage 10, 50, 200Mi ⇒ eviction order: the 0 pod → the 1000 pod over by 200 → the 1000 pod over by 50. (The "over" and "not over" groups are split first, by the two <code>filter</code> lines.)</p>
<p>Run on an 8192Mi node with six pods (file <code>eviction-pods.yaml</code>; the usage numbers are the lesson's assumptions):</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1) — the result is a deterministic computation over the lesson's YAML, your machine will print the same; the memory usage numbers are ASSUMPTIONS of the lesson, not measured from a real machine.</em></p>
<div class="out">node w1: capacity=8192Mi, hệ thống+kubelet=3088Mi (phần dành riêng cho hệ thống — GIẢ ĐỊNH của bài, kiểu kube-reserved/system-reserved/OS), tổng usage của pod=4936Mi
ngưỡng cứng (kubelet-eviction.yaml): memory.available &lt; 500Mi
memory.available = 8192 − 8024 = 168Mi ⇒ CHẠM ngưỡng ⇒ node MemoryPressure

Cách xếp: so PRIORITY tăng dần TRƯỚC (0 &lt; 1000 &lt; 10000); "mức vượt request" chỉ phân xử khi priority BẰNG nhau (web-b vượt 388Mi đứng trước web-a vượt 188Mi vì cùng 10000).
Nhóm 1 — vượt request (xếp theo priority tăng dần, rồi mức vượt giảm dần):
  cache-besteffort   priority=     0 request=   0Mi usage= 300Mi vượt=300Mi
  report-job         priority=  1000 request= 256Mi usage=1500Mi vượt=1244Mi
  web-b              priority= 10000 request= 512Mi usage= 900Mi vượt=388Mi
  web-a              priority= 10000 request= 512Mi usage= 700Mi vượt=188Mi
Nhóm 2 — chưa vượt request (đứng cuối, theo priority tăng dần):
  batch-guaranteed   priority=  1000 request= 512Mi usage= 512Mi
  api-a              priority=100000 request=1024Mi usage=1024Mi

Kubelet đuổi lần lượt cho tới khi memory.available ≥ ngưỡng:
  đuổi cache-besteffort   (+300Mi) → memory.available=468Mi &lt; ngưỡng, tiếp
  đuổi report-job         (+1500Mi) → memory.available=1968Mi ≥ ngưỡng, dừng

Ghi nhớ: batch-guaranteed (priority thấp hơn web) vẫn sống vì chưa vượt request; QoS không phải thước xếp hạng.</div>
<p><strong>About the 3088Mi figure.</strong> The line "hệ thống+kubelet=3088Mi" ("system+kubelet") is the memory taken by the operating system, kubelet and runtime — an <em>assumption</em> of the lesson (on a real cluster you set this aside with <code>kube-reserved</code>/<code>system-reserved</code> and read allocatable with <code>kubectl describe node</code>). Added to the 4936Mi the pods use ⇒ 8024Mi used, 168Mi left, below the 500Mi threshold, so the kubelet starts evicting.</p>
<p>Two things to remember: (a) <code>cache-besteffort</code> (no request, priority 0) goes first; <code>report-job</code> is far over its request with low priority so it is second; (b) <code>batch-guaranteed</code> with priority 1000 — below web — <em>survives</em>, because it is not over its request. That is why "set requests properly" is both a scheduling matter and a shield when the node chokes.</p>
<h4>Points per the documentation</h4>
<ul>
<li><strong>PDB and terminationGracePeriodSeconds are not respected</strong> — the page: the kubelet "does not respect your configured PodDisruptionBudget or the pod's terminationGracePeriodSeconds". Soft thresholds use <code>evictionMaxPodGracePeriod</code>; hard thresholds use 0 seconds.</li>
<li>A selected pod: the kubelet sets its phase to <strong>Failed</strong> and terminates it. If the pod belongs to a Deployment/StatefulSet the controller creates a replacement (the page says so). On your cluster you will see the pod shown as Evicted (kubectl's display name; I did not re-read it on the page, so treat it as "check on the cluster").</li>
<li><strong>Node conditions</strong> <code>MemoryPressure</code>, <code>DiskPressure</code>, <code>PIDPressure</code>; the control plane "maps these node conditions to taints" (the exact taint names: see the labels-annotations-taints page, I do not copy them).</li>
<li><strong>evictionMinimumReclaim</strong> defaults to 0: if each eviction reclaims little, the kubelet may hit the threshold again and again; set a minimum so each eviction brings back a big enough batch.</li>
<li><strong>Static pods</strong> that get evicted are rebuilt by the kubelet; to make DaemonSet/static pods less likely to be evicted give them a high priority (static pods do not support <code>priorityClassName</code> — use the <code>priority</code> field, per the page; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>).</li>
<li><strong>Known issue</strong> (the page): <code>active_file</code> memory is treated by the kubelet as not reclaimable, so I/O-heavy workloads may look like heavy users and trigger MemoryPressure; the page suggests setting the memory limit equal to the memory request for such containers.</li>
</ul>
<h4>QoS and the OOM killer — related but different</h4>
<p>The <strong>QoS class</strong> is derived by Kubernetes from requests/limits: <em>Guaranteed</em> (every container has request = limit for CPU and memory), <em>Burstable</em> (has some request/limit but not enough to be Guaranteed), <em>BestEffort</em> (declares nothing). It does <em>not</em> order the kubelet's evictions, but it <strong>does</strong> decide the <code>oom_score_adj</code> the kubelet gives to containers — the number the Linux kernel uses to choose a victim when the OOM killer steps in. The formula from the page's table, computed by the simulation:</p>
<div class="out">Máy có 8192Mi bộ nhớ:
  Guaranteed                                           oom_score_adj = -997
  BestEffort                                           oom_score_adj = 1000
  Burstable (request 1024Mi)                           oom_score_adj = 875
  Burstable (request 2048Mi)                           oom_score_adj = 750
  Burstable (request 4096Mi)                           oom_score_adj = 500
  Burstable (chỉ có request CPU, memory request = 0)   oom_score_adj = 999

Số càng cao càng dễ bị nhân giết; Guaranteed −997 gần như được bảo vệ (system-node-critical cũng nhận −997 theo ghi chú của trang).</div>
<p>The kernel kills a container, instead of the kubelet evicting a pod, when memory runs out faster than the kubelet can notice (the page says the kubelet "may not observe MemoryPressure fast enough"). The difference: an OOM-killed container <em>may be restarted</em> by the kubelet per <code>restartPolicy</code>; an evicted pod is not. ↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1 — cgroups and the kernel</a> about cgroups/memory at the kernel level.</p>
<pre><code class="language-bash">kubectl describe node NODE | grep -A8 Conditions
kubectl get --raw "/api/v1/nodes/NODE/proxy/configz" | head -c 1500
kubectl get pods -A --field-selector=status.phase=Failed
kubectl get pod POD -o jsonpath='{.status.qosClass}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Conditions block has three lines MemoryPressure, DiskPressure, PIDPressure (normally Status = False). The <code>configz</code> command prints the running kubelet configuration as JSON — look for <code>evictionHard</code>; if you see no customisation the kubelet uses the defaults. The Failed pod list is usually empty on a healthy cluster; if a pod was evicted you will see it here. The last command prints Guaranteed, Burstable or BestEffort. Replace NODE/POD with real names on your machine. <strong>Done when:</strong> you can say whether your node is under any pressure and the QoS name of any pod.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing QoS with priority.</strong> A Guaranteed pod is not "never evicted by preemption": when the scheduler preempts it <em>does not consider QoS</em>, only priority. Conversely, a high priority does not rescue a pod that exceeds its request from the kubelet's "evicted first" group. Two scales, two machines, one number each — set both correctly.</p></div>
<h3>6. Incidents and the attacker's corner: when the "who yields" order is abused or set wrong</h3>
<ul>
<li><strong>A bad actor (or a careless teammate) takes the top of the ladder.</strong> Exactly the warning on the documentation page quoted in section 4: a user creating pods at the highest possible priority can get other people's pods preempted (victims deleted by the scheduler) or left unscheduled. Defence: ResourceQuota per PriorityClass, admission policy, and RBAC-controlled pod creation in shared namespaces.</li>
<li><strong>There is no famous incident for this topic that I dare to name.</strong> I have no verifiable authoritative source for one specific priority/eviction incident, so I do not tell one. The teams' own stories are catalogued at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — search it for "evict", "OOM", "priority" to get real, sourced stories.</li>
<li><strong>What I do know for sure from running cuongthai.com</strong> (recorded as in the internal notes): on 18/08/2026 a deploy died midway with <code>no space left on device</code> (the VPS disk fell to 1.8 GB during a Next.js build); earlier, builds on the VPS were killed by the operating system for lack of RAM (exit 137) and the build cache once swelled to 7.6 GB on the very disk that holds PostgreSQL. On Kubernetes these two things have names: out of RAM ⇒ OOM kill or <em>MemoryPressure</em>; full disk ⇒ <em>DiskPressure</em> — and this lesson's question is "what is evicted first, and who declared a priority for PostgreSQL?".</li>
</ul>
<h3>7. For cuongthai.com: one VPS + Compose — how this is done today, and when it is worth it</h3>
<p>cuongthai.com runs Docker Compose on ONE 6 GB VPS, with no scheduler and no PriorityClass. When RAM runs out the <em>Linux kernel</em> picks the victim itself by its <code>oom_score</code> mechanism — you declare no order. How cuongthai.com actually solved it is by <strong>moving the load away</strong>: build images on the home machine, the VPS only pulls images and swaps containers; plus a weekly disk-cleanup job. For a single machine that is exactly the cheapest answer.</p>
<p>This lesson's mechanism is worth using only when all of these hold: <strong>several nodes sharing many workloads</strong>, among them work that "costs money if it dies" (database, API) mixed with work that "can survive eviction" (reports, builds, background jobs), and several teams asking for room. A VPS + scripts, once the heavy work has moved away, does not need PriorityClass; but if one day you bring builds back into the cluster itself, then <code>labflow-batch</code> for builds and <code>labflow-critical</code> for PostgreSQL is precisely the "a build must not kill the database" shield that cuongthai.com had to build by moving the load.</p>
<h3>8. How it is done at a company</h3>
<ul>
<li><strong>The priority ladder lives in Git</strong> beside the kubeadm/add-on files: 3–4 classes, each with a <code>description</code> naming an owner; a change to a class goes through a change request like any change that touches the cluster.</li>
<li><strong>Per-class quotas</strong> in the teams' namespaces (only the platform team may use high classes) and, on multi-team clusters, an admission policy checking <code>priorityClassName</code>.</li>
<li><strong>System add-ons</strong> (CNI, CoreDNS, log/monitoring agents run as DaemonSets) need <strong>correct requests and a high priority</strong>. The kubelet ranks pods <em>over their request</em> first: a low-priority add-on that uses more than its request is evicted early, while an add-on using less than its request sits in the last group whatever its priority. A high priority adds protection only when the pod exceeds its request (within the same group the higher priority stands later) — and it is the best defence against preemption and eviction. kubeadm already attaches <code>system-*-critical</code> to core add-ons such as CoreDNS and kube-proxy (see them with <code>kubectl -n kube-system get pod -o custom-columns=NAME:.metadata.name,PC:.spec.priorityClassName</code>); add-ons you add yourself (log/monitoring agents) need a suitable class set by you.</li>
<li><strong>Alerts</strong> on node conditions (MemoryPressure/DiskPressure), the number of Evicted pods and long-Pending pods — the "node choking" runbook starts with <code>kubectl describe node</code>. ↪ Monitoring basics were learned in <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
<li><strong>Self-hosted at banks/enterprise customers</strong>: scheduled upgrades, drain respecting PDBs (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) — and since drain does not use preemption, the "who yields" order there is the PDB, not priority.</li>
<li><strong>Managed clusters (EKS/GKE/AKS)</strong>: the provider runs the control plane, but PriorityClass, quotas and workload requests/limits are still your team's job. A first-week DevOps intern often meets: "why is the web pod Pending/Evicted?" — you open <code>kubectl describe</code>, read priority, QoS and node conditions.</li>
</ul>
<h3>9. Exam-style task (practice, not a leaked real exam)</h3>
<p><strong>Task (suggested 6 minutes).</strong> The cluster has the PriorityClasses of section 2. Namespace <code>exam-prio</code> has a Deployment <code>busybox-logger</code>. (1) Create a PriorityClass <code>exam-high</code> whose <code>value</code> is <em>exactly 1</em> below the highest user-defined class, not a globalDefault. (2) Make the Deployment use it, so its pods are recreated. (3) Verify: the new pods' <code>spec.priority</code>.</p>
<pre><code class="language-bash">kubectl get priorityclass                      # skip the two system-* classes, take the largest user class value
kubectl create priorityclass exam-high --value=99999 --description="exam"
kubectl -n exam-prio patch deployment busybox-logger -p '{"spec":{"template":{"spec":{"priorityClassName":"exam-high"}}}}'
kubectl -n exam-prio rollout status deployment busybox-logger
kubectl -n exam-prio get pods -o custom-columns=NAME:.metadata.name,CLASS:.spec.priorityClassName,PRIORITY:.spec.priority</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get priorityclass</code> shows the highest user-defined class (with this lesson's ladder it is 100000 ⇒ answer 99999; on an exam cluster the number differs — read the real cluster). <code>rollout status</code> reports successfully rolled out. The CLASS column is <code>exam-high</code> and PRIORITY is the number you set. <strong>Done when:</strong> every pod of the deployment carries the new class and number — old pods do not change by themselves, they need a rollout (reason: the priority of an existing pod does not follow the class).</p></div>
<p>The simulation in section 2 already printed the exam-drill line: 100000 − 1 = 99999 — use it to check your arithmetic, not as a substitute for reading the real cluster.</p>
<h3>10. The interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) What is a PriorityClass? What priority does a pod get if it names none?</strong><br>Model answer: a cluster-level object mapping a name to an integer; a pod sets <code>priorityClassName</code>, admission fills in the number. With no name and no globalDefault class it is 0.<br><em>Deeper:</em> does creating a globalDefault later change running pods? (No.)<br><em>Common mistake:</em> saying higher priority gets more CPU — wrong; priority only affects the queue, the right to preempt and the eviction order.</li>
<li><strong>(1–2 years) A high-priority pod stays Pending while the cluster is full — why does it not evict background pods?</strong><br>Model answer: check whether preemptionPolicy is Never; there is no strictly lower pod on a single node; clearing everything still would not fit the request; taint/label rules filtered the nodes out; preemption does not evict across nodes.<br><em>Deeper:</em> what does nominatedNodeName mean? (A suggested node, not a promise.)<br><em>Common mistake:</em> believing a PDB blocks preemption — it is only best effort.</li>
<li><strong>(2–3 years) What is the difference between preemption and node-pressure eviction? Who picks the victim, by which criteria?</strong><br>Model answer: preemption is the scheduler's, at placement time, evicting lower priority to make room for a waiting pod; eviction is the kubelet's, when the node runs short, ordered by: over request or not → priority → how far over; QoS is not used to order; PDB is not respected.<br><em>Deeper:</em> what does QoS do then? (It sets <code>oom_score_adj</code> when the OOM killer steps in.)<br><em>Common mistake:</em> "BestEffort always dies first" — usually true because its request is 0 so it is always over, but the decision is priority and the excess, not the QoS label.</li>
<li><strong>(3+ years) Design a priority ladder for a cluster shared by five teams.</strong><br>Model answer: 3–4 meaningful classes; the high class only for core services; background work lowest; ResourceQuota per PriorityClass and/or admission policy blocking the high classes in user namespaces; non-preempting for important jobs that should not evict anyone; system add-ons in a high class; PDBs for services that must always keep replicas; measure Evicted/Pending counts.<br><em>Deeper:</em> what if a team sets system-cluster-critical? (The largest class; it must be blocked with quota/policy.)<br><em>Common mistake:</em> adding a new class per service — a long ladder loses meaning.</li>
</ol>
<h3>11. Related knowledge</h3>
<ul>
<li>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>: static pods and DaemonSets — why they need a high priority, and how a static pod declares <code>priority</code>.</li>
<li>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>: ResourceQuota — including quota per PriorityClass; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>: drain and PDB.</li>
<li>Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>: who the kubelet is, where it is configured — the place for <code>evictionHard</code>.</li>
<li>The <a href="/courses/kubernetes">kubernetes</a> course: request/limit/OOMKilled (being written — you will learn it in depth there); the <a href="/courses/incident-response">incident-response</a> course (being written): the runbook for a choking node.</li>
</ul>
<h3>🛠 LabFlow project — attached to milestone 7</h3>
<p>The course's milestone 7 is the simulated GPU node via taint/affinity. Add this lesson's <code>priority-classes.yaml</code> (four classes) to it, give LabFlow's PostgreSQL <code>labflow-critical</code>, the report job <code>labflow-report-wait</code> (<code>Never</code>) and background work <code>labflow-batch</code>, then rerun the "full node" scenario to show that batch pods are preempted, the report job merely waits (evicts nobody) and PostgreSQL is untouched. Record in your notebook: which class, why, and which quota blocks the high classes.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Bring up the kind cluster (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>), apply <code>priority-classes.yaml</code>, run <code>kubectl get priorityclass</code> and note the 6 lines.</li>
<li>Do the commands of section 3 until <code>critical-web</code> is Running; find the <code>Preempted</code> event of a batch-fill victim pod.</li>
<li>Apply <code>pod-report-lab.yaml</code> (class <code>labflow-report-wait</code>, <code>Never</code>) while the cluster is still full; watch it stay Pending and <em>not</em> cause another batch-fill eviction.</li>
<li>Run the section 5 commands on one node and note the QoS of two pods.</li>
<li>Clean up: <code>kubectl delete namespace prio-lab</code> and <code>kubectl delete priorityclass labflow-critical labflow-default labflow-report-wait labflow-batch</code> — because <code>labflow-default</code> is the globalDefault, it changes the priority of EVERY new pod in the cluster until you delete it.</li>
</ol><p><strong>Done when:</strong> you can explain aloud, with real events from your own cluster: which pod was preempted, why report-wait evicted nobody, and the QoS of two pods.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PriorityClass</span><span class="v">a cluster-level object mapping a name to a priority integer</span></div>
  <div class="kv"><span class="k">Preemption</span><span class="v">the scheduler evicts lower-priority pods to place a waiting higher-priority pod</span></div>
  <div class="kv"><span class="k">preemptionPolicy: Never</span><span class="v">the pod goes ahead in the queue but may not evict anyone</span></div>
  <div class="kv"><span class="k">nominatedNodeName</span><span class="v">the node the scheduler intends for the pod after evicting victims — not a promise</span></div>
  <div class="kv"><span class="k">Node-pressure eviction</span><span class="v">the kubelet stops pods when a RAM/disk/PID signal hits a threshold</span></div>
  <div class="kv"><span class="k">Eviction threshold</span><span class="v">the signal level where eviction starts; hard = at once, soft = with a grace period</span></div>
  <div class="kv"><span class="k">QoS class</span><span class="v">Guaranteed/Burstable/BestEffort derived from requests/limits; decides oom_score_adj</span></div>
  <div class="kv"><span class="k">PodDisruptionBudget</span><span class="v">the minimum number of pods that must remain; preemption respects it on a best-effort basis, kubelet eviction does not</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A PriorityClass turns a name into a number; with no name and no globalDefault it is 0; a globalDefault created later does not change old pods.</li>
<li>Preemption only evicts strictly lower pods, within one node, and PDB is respected only on a best-effort basis.</li>
<li><code>preemptionPolicy: Never</code> means "first in the queue but evicts nobody"; high priority cannot fix the filter rules.</li>
<li>Careless high priorities flatten the ladder and let users take over — block them with ResourceQuota per PriorityClass.</li>
<li>The kubelet evicts by: over request → priority → how far over; it ignores QoS and does not respect PDB.</li>
<li>One VPS + Compose does not need this; with many nodes, many teams and background work mixed with core work, a priority ladder is the shield.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pod Priority and Preemption</span><span class="lc-sub">The official page: PriorityClass, preemptionPolicy, nominatedNodeName, PDB and the limits of preemption.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🌡️</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">The official page: signals, hard/soft thresholds, the kubelet's eviction order, oom_score_adj by QoS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">The official page: the conditions for Guaranteed, Burstable and BestEffort.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">The official page: ResourceQuota and the PriorityClass scope for blocking high priorities.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The official page: drain respects PodDisruptionBudget — a different mechanism from preemption.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves; search "evict", "OOM".</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced the scheduler, kubelet and nodes at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Lập lịch</span>
<h2>Ưu tiên là thẻ VIP của pod: PriorityClass quyết định ai được xếp trước, ai bị mời ra khi cụm đầy — và kubelet còn có một luật đuổi riêng khi node thiếu RAM, đĩa</h2>
<p class="lead">Ba bài trước dạy scheduler chọn <em>node nào</em>. Bài này dạy câu hỏi kế tiếp: <em>khi node nào cũng đầy thì ai nhường chỗ cho ai?</em> Học xong bạn viết được PriorityClass, đọc ra vì sao một pod quan trọng đuổi được pod nền (preemption — chiếm chỗ), vì sao một pod khác cứ Pending dù "ưu tiên cao", biết rủi ro khi ai cũng đặt ưu tiên cao, và phân biệt <em>chiếm chỗ</em> (scheduler) với <em>đuổi do áp lực tài nguyên node</em> (kubelet) — hai cơ chế hay bị nhầm.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-4-priority/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-4-priority/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại, và bốn cách một pod bị buộc rời node</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — scheduler quyết định thế nào</a>: scheduler lọc rồi chấm điểm; bước <em>PostFilter</em> chỉ chạy khi KHÔNG node nào khả thi — đó chính là chỗ preemption hoạt động, và hàng chờ mặc định xếp pod ưu tiên cao lên trước. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> dạy taint <em>NoExecute</em> đuổi pod khi node gặp sự cố; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> dạy vì sao ràng buộc quá chặt làm pod Pending. Cả ba đều hẹn bài này.</p></div>
<p>Liên tưởng xuyên bài: toà nhà đã hết phòng. Mỗi khách có một <strong>thẻ</strong> — thẻ VIP, thẻ thường, thẻ "ở tạm". Lễ tân (scheduler) có hai việc: khi xếp hàng, người có thẻ cao đứng trước; khi <em>không còn phòng nào</em>, nếu khách VIP đến, lễ tân được phép mời một khách thẻ thấp ra khỏi một phòng để nhường chỗ. Còn <strong>quản lý tầng</strong> (kubelet) là người khác: khi tầng đó quá tải điện hay nước, quản lý tầng tự mời khách ra, theo luật riêng của mình, không hỏi lễ tân. Đó là hai việc khác hẳn nhau.</p>
<p>Một pod có thể bị buộc rời node bằng bốn đường (cộng với một đường "bị nhân giết"). Bảng này là bản đồ của cả bài — mỗi hàng do một thành phần khác nhau quyết:</p>
<table><thead><tr><th>Đường</th><th>Ai quyết</th><th>Vì sao</th><th>Học ở</th></tr></thead><tbody>
<tr><td><strong>Preemption (chiếm chỗ)</strong></td><td>kube-scheduler</td><td>pod ưu tiên cao đang Pending, không node nào đủ chỗ ⇒ đuổi pod ưu tiên thấp hơn để lấy chỗ</td><td>bài này, mục 3</td></tr>
<tr><td><strong>Node-pressure eviction (đuổi do áp lực node)</strong></td><td>kubelet trên node</td><td>node sắp hết RAM/đĩa/PID ⇒ kubelet chủ động tắt bớt pod để lấy lại tài nguyên</td><td>bài này, mục 5</td></tr>
<tr><td><strong>Taint NoExecute</strong></td><td>kiểm soát node (control plane)</td><td>node gắn taint mà pod không dung thứ</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a></td></tr>
<tr><td><strong>Drain / API eviction</strong></td><td>quản trị viên (kubectl drain)</td><td>tháo node ra bảo trì, tôn trọng PodDisruptionBudget</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td><strong>OOM kill</strong></td><td>nhân Linux</td><td>bộ nhớ cạn trước khi kubelet kịp phản ứng ⇒ nhân giết container</td><td>bài này, mục 5</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Về từ ngữ — đừng gọi hai cơ chế bằng một chữ.</strong> Với <em>preemption</em>, scheduler xoá pod nạn nhân (victim) qua API; bạn thấy sự kiện lý do <code>Preempted</code> (tên chính xác: kiểm trên cụm của bạn) và pod đó biến mất, không phải một pod <code>Failed</code>. Chữ <strong>Evicted</strong> dành cho <em>kubelet</em> (node-pressure eviction): pod ở lại trong API với phase <code>Failed</code> và lý do <code>Evicted</code>. Trong bài, "đuổi" là cách nói chung; khi cần chính xác tôi dùng "victim bị xoá" cho preemption và "Evicted" cho kubelet.</p></div>
<p>Khoá <a href="/courses/kubernetes">kubernetes</a> dạy bạn đặt <em>request</em> và <em>limit</em> cho pod (bài request/limit/OOMKilled ở đó còn đang soạn — sẽ học kỹ ở đó). Ở đây tôi chỉ nhắc đủ dùng: <strong>request</strong> là phần tài nguyên pod "đặt chỗ" để scheduler tính; <strong>limit</strong> là mức trần. Bài này đứng ở phía quản trị: <em>ai phải nhường khi tổng request vượt sức chứa</em>.</p>
<h3>2. PriorityClass: bảng quy đổi từ tên sang một con số</h3>
<p><strong>PriorityClass</strong> (lớp ưu tiên) là một đối tượng <em>không thuộc namespace nào</em>, ánh xạ một cái tên sang một số nguyên. Pod khai <code>priorityClassName: tên</code>; khi pod được tạo, bộ <em>admission</em> "Priority" (lễ tân kiểm nội quy ở bài 1.2) tra tên đó và điền con số vào pod. Từ đó scheduler và kubelet chỉ nhìn con số — số lớn hơn là ưu tiên hơn.</p>
<p>Các trường theo trang chính thức: <code>value</code> (bắt buộc, số nguyên 32 bit, lớp tự đặt tối đa <strong>1.000.000.000</strong>; số lớn hơn dành cho lớp dựng sẵn), <code>globalDefault</code> (lớp này áp cho pod không khai tên — chỉ <em>một</em> lớp được đặt), <code>description</code>, và <code>preemptionPolicy</code> (mặc định <code>PreemptLowerPriority</code>; hoặc <code>Never</code>). Tên lớp không được bắt đầu bằng <code>system-</code>. Theo trang với Kubernetes v1.37, hai lớp dựng sẵn: <code>system-cluster-critical</code> = 2000000000 và <code>system-node-critical</code> = 2000001000.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">2000001000 · system-node-critical</span><span class="lz-v">dựng sẵn — dành cho pod thiết yếu của node</span></div>
  <div class="lz-layer"><span class="lz-k">2000000000 · system-cluster-critical</span><span class="lz-v">dựng sẵn — dành cho thành phần thiết yếu của cụm</span></div>
  <div class="lz-layer"><span class="lz-k">≤ 1.000.000.000 · lớp bạn tự đặt</span><span class="lz-v">labflow-critical 100000 · labflow-report-wait 50000 (Never) · labflow-default 10000 · labflow-batch 1000</span></div>
  <div class="lz-layer"><span class="lz-k">0 · không khai, không có globalDefault</span><span class="lz-v">mọi pod "quên" khai rơi xuống đây</span></div>
  <div class="lz-layer"><span class="lz-k">số âm (hợp lệ)</span><span class="lz-v">ví dụ việc "lấp chỗ trống" nên nhường mọi thứ — trang cho phép mọi số nguyên 32 bit ≤ 1 tỉ</span></div>
</div>
<p>Ví dụ mức hai lớp hệ thống: tôi ghi theo trang, còn việc <em>pod nào</em> trong cụm của bạn mang lớp nào thì xem bằng lệnh ở khối dưới (tôi không khẳng định thay trang). Thang của dự án LabFlow gồm bốn lớp, tệp <code>priority-classes.yaml</code>:</p>
<pre><code class="language-yaml"># Thang ưu tiên của cụm LabFlow (4 lớp tự đặt; hai lớp system-* do Kubernetes cài sẵn)
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-critical
value: 100000
globalDefault: false
description: "Cơ sở dữ liệu và API của LabFlow."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-default
value: 10000
globalDefault: true
description: "Mặc định cho pod không khai priorityClassName (web, worker)."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-report-wait
value: 50000
preemptionPolicy: Never
globalDefault: false
description: "Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai."
---
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-batch
value: 1000
globalDefault: false
description: "Việc nền, chịu được bị đuổi."</code></pre>
<p>Mô phỏng Node đọc chính tệp này, dựng bảng và chạy bộ admission:</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1) — kết quả là tính toán xác định theo tệp YAML của bài, máy bạn sẽ ra đúng như vậy; còn con số usage bộ nhớ là GIẢ ĐỊNH của bài, không đo từ máy thật.</em></p>
<div class="out">Bảng thang ưu tiên (cao → thấp):
  2000001000  system-node-critical       PreemptLowerPriority  (dựng sẵn)
  2000000000  system-cluster-critical    PreemptLowerPriority  (dựng sẵn)
      100000  labflow-critical           PreemptLowerPriority
       50000  labflow-report-wait        Never
       10000  labflow-default            PreemptLowerPriority  ← globalDefault
        1000  labflow-batch              PreemptLowerPriority</div>
<div class="out">Admission điền priority cho pod:
  web  priorityClassName=(bỏ trống)         → priority=10000
  db   priorityClassName=labflow-critical   → priority=100000
  job  priorityClassName=labflow-batch      → priority=1000
  pod lạ: priorityClass "khong-co" không tồn tại ⇒ bị từ chối

Bỏ lớp globalDefault ⇒ pod bỏ trống priorityClassName có priority = 0</div>
<p>Ba điều đọc ra từ output: (1) pod không khai gì nhận <strong>10000</strong> vì có <code>globalDefault</code>; bỏ lớp đó đi thì thành <strong>0</strong>; (2) tên lớp không tồn tại thì pod <em>bị từ chối</em> ngay lúc tạo (theo trang: "the Pod is rejected"); (3) lớp <code>labflow-report-wait</code> có <code>preemptionPolicy: Never</code> — số 50000 vẫn cao hơn web, nhưng nó không được đuổi ai (mục 3).</p>
<p>Bộ kiểm cuối của mô phỏng bắt ba lỗi hay mắc khi viết PriorityClass:</p>
<div class="out">Bộ kiểm tệp sai (priority-classes-sai.yaml):
  system-my-app            ✗ tên bắt đầu bằng system- (bị cấm)
  tat-ca-deu-quan-trong    ✗ value 2000000000 &gt; 1.000.000.000 (chỉ dành cho lớp dựng sẵn)
  mac-dinh-thu-hai         ✗ globalDefault thứ hai (chỉ một lớp được đặt)

Luyện đề: lớp tự đặt cao nhất = 100000 ⇒ "thấp hơn cao nhất đúng 1" là 99999</div>
<p>Phần "Luyện đề" ở cuối mô phỏng một dạng bài hay gặp trong luyện thi (tôi không khẳng định nó có trong đề thật): <em>"tạo PriorityClass có giá trị thấp hơn lớp tự đặt cao nhất đúng 1"</em> — bạn phải <code>kubectl get priorityclass</code> trước, bỏ hai lớp <code>system-*</code>, lấy số lớn nhất rồi trừ 1 (mục 9).</p>
<p>kubectl client sinh được manifest (kubectl v1.34.1 chạy thật trên máy soạn, không cần cụm — <code>--dry-run=client -o yaml</code>):</p>
<pre><code class="language-bash">kubectl create priorityclass labflow-critical --value=100000 --description="DB va API" --dry-run=client -o yaml
kubectl create priorityclass labflow-report-wait --value=50000 --preemption-policy=Never --dry-run=client -o yaml</code></pre>
<div class="out">--- PriorityClass chiếm chỗ được
apiVersion: scheduling.k8s.io/v1
description: DB va API
kind: PriorityClass
metadata:
  name: labflow-critical
preemptionPolicy: PreemptLowerPriority
value: 100000
--- PriorityClass không đuổi ai
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: labflow-report-wait
preemptionPolicy: Never
value: 50000</div>
<p><strong>Hai thứ bất biến.</strong> <code>value</code> của một PriorityClass không sửa được sau khi tạo (API từ chối đổi) — muốn đổi số thì xoá lớp rồi tạo lại. Pod cũng vậy: sau khi tạo, bạn không sửa được <code>priorityClassName</code> hay <code>priority</code> của nó. Hệ quả hay gặp: xoá hoặc tạo lại lớp với số mới <em>không</em> đổi priority của pod đã chạy — pod giữ nguyên con số admission đã điền lúc tạo. Muốn pod nhận số mới, sửa pod template để Deployment rollout pod mới (<code>kubectl rollout restart deployment/tên</code>); và nếu lớp bị xoá mà pod mới vẫn gọi tên đó thì pod bị từ chối. Hãy tự thử trên cụm: <code>kubectl patch priorityclass labflow-batch --type=merge -p '{"value":2000}'</code> sẽ báo lỗi (chưa chạy trong bài — kiểm trên cụm).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tạo <code>globalDefault</code> sau không "nâng" pod cũ.</strong> Theo trang: thêm lớp globalDefault <em>không đổi priority của pod đang tồn tại</em>. Pod chạy từ trước vẫn mang 0, còn pod mới mang 10000 — nên pod cũ lại thành "ưu tiên thấp nhất" và là nạn nhân đầu tiên khi có chiếm chỗ (mô phỏng G ở mục 3). Muốn pod cũ nhận lớp mới thì sửa pod template để Deployment cuốn chiếu tạo lại pod.</p></div>
<h3>3. Preemption (chiếm chỗ) hoạt động thế nào</h3>
<p>Preemption là <em>phương án cuối</em> của scheduler. Chuỗi sự kiện theo trang tài liệu:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod P được tạo</span><span class="lz-d">admission điền priority; P vào hàng chờ, đứng trước pod ưu tiên thấp hơn</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc: không node nào vừa</span><span class="lz-d">P Pending, sự kiện FailedScheduling (bài 7.1)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">PostFilter: tìm node để đuổi</span><span class="lz-d">chỉ xét pod có priority THẤP HƠN P, và chỉ trong MỘT node (không đuổi xuyên node)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn node + victim</span><span class="lz-d">ưu tiên node có tập pod ưu tiên thấp nhất; PDB được tôn trọng kiểu cố gắng</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đề cử</span><span class="lz-d">status.nominatedNodeName của P ghi node đó; victim được tắt êm theo thời gian grace</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">P được xếp lại</span><span class="lz-d">chu kỳ lập lịch sau: nếu chỗ đã trống thì P vào — nhưng không bảo đảm đúng node đề cử</span></div>
</div>
<p>Có sáu kịch bản, mô phỏng Node đọc <code>nodes.yaml</code>, <code>pods-dang-chay.yaml</code>, <code>pods-cho.yaml</code>, <code>pdb-batch.yaml</code> (cụm có 2 worker, mỗi node 4 CPU, đều đầy). Mô phỏng giữ: chỉ đuổi pod thấp hơn hẳn, trong một node, <code>Never</code> không đuổi ai, PDB kiểu cố gắng; bỏ qua: tắt êm, nhiều pod chờ cùng lúc, affinity. Luật <em>chọn</em> node/victim của mô phỏng là của bài (trang chỉ nói ưu tiên node có tập pod ưu tiên thấp nhất) — thật có thể khác ở trường hợp hoà.</p>
<p><strong>A — không có PDB.</strong> <code>db-new</code> (critical, cần 2 CPU) tới lúc cả hai node đều đầy:</p>
<div class="out">=== A. db-new (critical, 2 cpu) — không có PDB
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-new lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=2
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=0
  phương án w2: đuổi [batch-3, web-b] — victim cao nhất p=10000, vi phạm PDB=0
  → chọn w1; db-new được "đề cử" (nominatedNodeName: w1), victim: batch-1, batch-2</div>
<p>Mô phỏng chọn w1 vì victim cao nhất ở đó chỉ là 1000 (hai pod batch), còn w2 phải đuổi cả pod web 10000. Pod <code>db-new</code> được "đề cử" w1 — nhưng <em>chưa chạy ngay</em>: hai victim phải tắt xong đã.</p>
<p><strong>B — có PodDisruptionBudget.</strong> Cùng cảnh đó, nhưng batch có PDB <code>minAvailable: 2</code> và web cũng có:</p>
<pre><code class="language-yaml">apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: batch-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: batch
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: web-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: web</code></pre>
<div class="out">=== B. db-new — có PDB (batch ≥2, web ≥2)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-new lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=2
  phương án w2: đuổi [batch-3, web-b] — victim cao nhất p=10000, vi phạm PDB=1
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=2
  → chọn w2; db-new được "đề cử" (nominatedNodeName: w2), victim: batch-3, web-b</div>
<p>Đuổi hai batch ở w1 làm batch tụt dưới 2 ⇒ vi phạm 2 lần; đuổi ở w2 chỉ vi phạm 1 lần ⇒ mô phỏng chọn w2 dù victim ưu tiên cao hơn. Nhưng nhớ: trang nói tôn trọng PDB trong preemption là <em>best effort</em> — nếu mọi phương án đều vi phạm, scheduler vẫn đuổi. PDB không phải ổ khoá.</p>
<p><strong>C — preemptionPolicy: Never.</strong></p>
<div class="out">=== C. report-job (50000, Never, 2 cpu)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: report-job lớp=labflow-report-wait priority=50000 policy=Never cpu=2
  → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemptionPolicy: Never ⇒ không đuổi ai]</div>
<p>Pod <code>report-job</code> có 50000, cao hơn web và batch, nhưng lớp của nó <code>Never</code>: nó đứng trước pod ưu tiên thấp hơn trong hàng chờ, <em>chờ đến khi có chỗ tự nhiên</em>, không đuổi ai. Trang nêu ví dụ đúng loại này: người dùng muốn job được ưu tiên hơn việc khác nhưng không muốn vứt công việc đang chạy. Lưu ý: <code>Never</code> chỉ nói pod này không đuổi người khác; pod này <em>vẫn có thể bị pod ưu tiên cao hơn đuổi</em>.</p>
<p><strong>D, E, F — ba cách preemption "không giúp được".</strong></p>
<div class="out">=== D. web-c (mặc định 10000, 2 cpu) — chỉ đuổi được pod THẤP hơn
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: web-c lớp=labflow-default priority=10000 policy=PreemptLowerPriority cpu=2
  phương án w1: đuổi [batch-1, batch-2] — victim cao nhất p=1000, vi phạm PDB=0
  → chọn w1; web-c được "đề cử" (nominatedNodeName: w1), victim: batch-1, batch-2</div>
<div class="out">=== E. db-khong-lo (critical, 5 cpu &gt; 4 cpu của mọi node)
  w1: web-a(p=10000,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=10000,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  pod chờ: db-khong-lo lớp=labflow-critical priority=100000 policy=PreemptLowerPriority cpu=5
  → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemption không giúp được: đuổi mọi pod ưu tiên thấp hơn trên từng node vẫn không đủ chỗ]</div>
<div class="out">=== F. Thang phẳng: mọi pod đang chạy đều đã đặt labflow-critical
  w1: web-a(p=100000,2cpu) batch-1(p=100000,1cpu) batch-2(p=100000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=100000,1cpu) batch-3(p=100000,1cpu)  → đã đặt 4/4 cpu
  db-new (critical) → Pending: [lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật] 1/3 node bị taint chặn, 2/3 node thiếu CPU. [preemption không giúp được: đuổi mọi pod ưu tiên thấp hơn trên từng node vẫn không đủ chỗ]</div>
<p><strong>Về dòng Pending trong output.</strong> Đoạn <code>[lời tự diễn đạt của mô phỏng, KHÔNG phải chuỗi FailedScheduling thật]</code> do mô phỏng tự viết để đếm node, <em>không phải</em> thông điệp của scheduler. Trên cụm thật, sự kiện FailedScheduling có dạng <code>0/N nodes are available: …</code> kèm lý do cụ thể cho từng nhóm node (taint nào, <code>Insufficient cpu</code>…); khi preemption đã thử mà không có victim phù hợp thì phần đuôi thêm một đoạn bắt đầu bằng <code>preemption:</code> (kiểu <code>preemption: 0/3 nodes are available: … No preemption victims found …</code>). Khi gỡ lỗi, hãy chạy <code>kubectl describe pod</code> và <strong>tìm câu có chữ <code>preemption:</code></strong> — nó cho biết scheduler đã thử đuổi chưa và vì sao không được. Chuỗi chính xác đổi theo phiên bản: đọc trên cụm của bạn.</p>
<p>D: <code>web-c</code> ngang hàng với web nên chỉ đuổi được batch (thấp hơn); ngang hàng thì không ai đuổi ai. E: pod cần 5 CPU, node chỉ có 4 — đuổi sạch cũng không đủ; preemption không phép màu. F: khi mọi pod đã tự đặt ưu tiên cao như nhau thì <em>không còn pod "thấp hơn"</em> để đuổi (mục 4).</p>
<p><strong>G — cái bẫy globalDefault ở mục 2:</strong></p>
<div class="out">=== G. Tạo globalDefault SAU khi web-a, web-b đã chạy: hai pod cũ vẫn priority 0
  w1: web-a(p=0,2cpu) batch-1(p=1000,1cpu) batch-2(p=1000,1cpu)  → đã đặt 4/4 cpu
  w2: api-a(p=100000,2cpu) web-b(p=0,1cpu) batch-3(p=1000,1cpu)  → đã đặt 4/4 cpu
  web-c (mặc định → priority 10000, 2 cpu) → đuổi [web-a] ở w1</div>
<h4>Ba điều dễ hiểu sai</h4>
<ul>
<li><strong>nominatedNodeName không phải lời hứa.</strong> Theo trang, pod P "không nhất thiết được xếp vào node đề cử": trong lúc victim còn đang tắt êm, node có thể được dùng cho pod khác hoặc một node khác trống trước.</li>
<li><strong>Tắt êm.</strong> Victim được hưởng thời gian grace (mặc định 30 giây theo trang; <code>terminationGracePeriodSeconds</code>) rồi mới bị giết — nên preemption không tức thì.</li>
<li><strong>Affinity với pod ưu tiên thấp hơn.</strong> Nếu P có inter-pod affinity với pod ưu tiên thấp hơn trên node đó, theo trang scheduler không chiếm chỗ trên node đó; khuyến nghị chỉ đặt affinity tới pod ngang hoặc cao hơn (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a>).</li>
</ul>
<p>Khi một pod cứ Pending, hãy hỏi lần lượt (cây gỡ lỗi bổ sung cho bài 7.1):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe pod</code> — đọc sự kiện cuối</div><div class="lz-nsub">FailedScheduling nói gì? taint, nhãn, hay Insufficient cpu/memory?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod này có priority bao nhiêu?</div><div class="lz-nsub"><code>kubectl get pod -o custom-columns=NAME:.metadata.name,PRIORITY:.spec.priority</code>; 0 nghĩa là chưa khai lớp</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lớp có preemptionPolicy: Never không?</div><div class="lz-nsub">Nếu có, pod chờ chỗ tự nhiên — đúng thiết kế</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có pod THẤP HƠN hẳn trên một node để đuổi không?</div><div class="lz-nsub">Ngang hàng hay cao hơn thì không đuổi được; đuổi xuyên node cũng không</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đuổi hết rồi có đủ không?</div><div class="lz-nsub">Request lớn hơn allocatable của mọi node ⇒ preemption vô ích, phải giảm request hoặc thêm node (bài 3.4)</div></div></div>
</div>
<p><strong>Tính số bản sao, đừng đoán.</strong> Các worker của kind là container chia sẻ CPU của máy chủ nên "40 bản sao" có thể chưa đầy (máy 16 nhân) hoặc đầy quá sớm (Docker chỉ cấp 2 nhân). Mỗi pod batch-fill xin <code>cpu=1</code>, nên: <code>N = (tổng cpu Allocatable của các worker) − (tổng CPU đã request ở mục Allocated resources của các worker) + 2</code>. Ví dụ: 2 worker, mỗi worker Allocatable <code>cpu: 4</code> và đã bị pod hệ thống request 0,3 ⇒ còn trống khoảng 7,4 CPU ⇒ N = 8 + 2 = 10 thì khoảng 4 pod batch-fill nằm Pending (mỗi worker trống 3,7 CPU chỉ nhét vừa 3 pod, tức 6 pod chạy). Pod batch-fill không có toleration nên control-plane (taint) không tính. Phải còn thiếu chỗ thì <code>critical-web</code> (request 1 CPU) mới phải chiếm chỗ.</p>
<p>Các lệnh dưới đây chạy trên cụm kind của bạn (cần cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>). Tệp YAML <code>pod-critical-lab.yaml</code> và <code>pod-report-lab.yaml</code> nằm trong <code>chay/cka-7-4-priority/</code>; nội dung:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: critical-web
  namespace: prio-lab
spec:
  priorityClassName: labflow-critical
  containers:
    - name: web
      image: nginx:1.27
      resources:
        requests:
          cpu: "1"</code></pre>
<pre><code class="language-bash">kubectl apply -f priority-classes.yaml
kubectl get priorityclass
kubectl create namespace prio-lab
kubectl -n prio-lab create deployment batch-fill --image=busybox:1.36 --replicas=1 -- sleep 3600
kubectl -n prio-lab set resources deployment batch-fill --requests=cpu=1
kubectl -n prio-lab patch deployment batch-fill -p '{"spec":{"template":{"spec":{"priorityClassName":"labflow-batch"}}}}'
kubectl describe node | grep -A6 Allocatable              # cpu allocatable của TỪNG worker
kubectl describe node | grep -A8 'Allocated resources'    # CPU đã bị request sẵn
kubectl -n prio-lab scale deployment batch-fill --replicas=&lt;N&gt;   # N tính theo công thức ở trên
kubectl -n prio-lab get pods --field-selector=status.phase=Pending
kubectl apply -f pod-critical-lab.yaml
kubectl -n prio-lab get pod critical-web -o jsonpath='{.status.nominatedNodeName}{"&#92;n"}'
kubectl -n prio-lab get events --sort-by=.lastTimestamp
kubectl -n prio-lab describe pod critical-web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get priorityclass</code> liệt kê hai lớp <code>system-*</code> cùng bốn lớp <code>labflow-*</code> (cột VALUE là các số bạn đã khai). Với N tính theo công thức, cụm kind của bạn có một vài pod batch-fill ở trạng thái Pending (nếu không, tăng N thêm 1–2). Sau khi áp <code>critical-web</code>: pod này lúc đầu Pending, trường nominatedNodeName hiện tên một node worker, sự kiện cho thấy scheduler xoá một số pod batch-fill làm victim (tìm lý do <code>Preempted</code>; tên chính xác — kiểm trên cụm của bạn), rồi <code>critical-web</code> chuyển sang Running — còn Deployment tạo lại pod batch thay chỗ, và các pod mới này nằm Pending. <strong>Đạt khi:</strong> bạn chỉ ra được ít nhất một pod batch-fill bị xoá làm victim trong sự kiện (không phải pod <code>Evicted</code> của kubelet), và <code>critical-web</code> Running. (Tên pod batch-fill có hậu tố ngẫu nhiên — của máy bạn.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ưu tiên cao" không có nghĩa là "chạy được".</strong> Pod 50000 với <code>Never</code> vẫn Pending khi cụm đầy; pod 100000 xin 5 CPU trên node 4 CPU cũng Pending; pod ưu tiên cao có nodeSelector không khớp thì cũng Pending. Ưu tiên chỉ quyết <em>thứ tự hàng chờ</em> và <em>quyền đuổi</em>, không sửa được luật lọc (taint, nhãn, request quá lớn).</p></div>
<h3>4. Rủi ro khi đặt ưu tiên cao bừa bãi</h3>
<p>Ưu tiên là tài nguyên <em>dùng chung</em>, như hạn mức: ai cũng xin thẻ VIP thì thẻ VIP hết giá trị. Ba kiểu hỏng thường gặp:</p>
<ol>
<li><strong>Thang phẳng.</strong> Mô phỏng F ở mục 3: khi mọi pod đều đã critical, pod critical mới không còn ai thấp hơn để đuổi ⇒ Pending, và quản trị mất công cụ điều phối trong lúc khủng hoảng. Cụm chỉ có ý nghĩa ưu tiên khi các lớp <em>thực sự khác nhau</em>.</li>
<li><strong>Người dùng không tin cậy.</strong> Trang tài liệu cảnh báo (trích nguyên văn): <em>"In a cluster where not all users are trusted, a malicious user could create Pods at the highest possible priorities, causing other Pods to be evicted/not get scheduled. An administrator can use ResourceQuota to prevent users from creating pods at high priorities."</em> Không cần ác ý: một đội đặt <code>labflow-critical</code> cho job thử nghiệm cũng đủ làm pod đội khác bị đuổi.</li>
<li><strong>Đặt ưu tiên mà quên nhường.</strong> Pod nền (batch) có thể bị đuổi bất kỳ lúc nào — nó phải chịu được (chạy lại, ghi checkpoint). Nếu việc nền đặt cao hơn web thì mỗi lần web thiếu chỗ, người dùng thấy lỗi.</li>
</ol>
<p>Công cụ chặn là <strong>ResourceQuota theo PriorityClass</strong>: một quota có <code>scopeSelector</code> với <code>scopeName: PriorityClass</code> chỉ đếm pod thuộc lớp nêu. Ví dụ dưới cấm hẳn namespace <code>team-demo</code> tạo pod lớp <code>labflow-critical</code> và cho lớp batch tối đa 20 pod (cú pháp theo trang resource-quotas — tôi kiểm tệp bằng js-yaml, chưa thử trên cụm; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> đi sâu):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: cam-uu-tien-cao
  namespace: team-demo
spec:
  hard:
    pods: "0"
  scopeSelector:
    matchExpressions:
      - operator: In
        scopeName: PriorityClass
        values: ["labflow-critical"]
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: cho-batch
  namespace: team-demo
spec:
  hard:
    pods: "20"
    requests.cpu: "8"
  scopeSelector:
    matchExpressions:
      - operator: In
        scopeName: PriorityClass
        values: ["labflow-batch"]</code></pre>
<p>Một cách khác (không dạy kỹ ở đây): ValidatingAdmissionPolicy hoặc admission controller riêng chỉ cho phép lớp nào ở namespace nào — bài mở rộng ở chương 11. Lớp <code>system-*</code> có giá trị lớn nhất: trang không nói ràng buộc namespace riêng cho chúng, nên đừng cho người dùng thường đặt <code>priorityClassName: system-cluster-critical</code> — kiểm bằng quota/chính sách admission trên cụm của bạn.</p>
<div class="callout danger"><p><strong>Quy tắc vận hành:</strong> 3–4 lớp, mỗi lớp có <em>chủ</em> và <em>ý nghĩa</em> ghi ở <code>description</code>; lớp cao chỉ cấp cho dịch vụ làm cụm/khách hàng "chết là mất tiền"; việc nền luôn ở lớp thấp nhất; quota chặn lớp cao ở namespace của người dùng thường.</p></div>
<h3>5. Đuổi do áp lực tài nguyên node — việc của kubelet</h3>
<p>Preemption xảy ra lúc <em>xếp chỗ</em>. Còn <strong>node-pressure eviction</strong> (đuổi do áp lực tài nguyên node) xảy ra lúc pod <em>đang chạy</em>, do <strong>kubelet</strong>: theo trang, đó là "quá trình kubelet chủ động tắt pod để lấy lại tài nguyên trên node". Kubelet theo dõi các tín hiệu như <code>memory.available</code> (bộ nhớ trống), <code>nodefs.available</code> và <code>imagefs.available</code> (chỗ trống đĩa), <code>nodefs.inodesFree</code>, <code>pid.available</code>; so với <strong>ngưỡng</strong> (threshold) — chạm ngưỡng là bắt đầu đuổi.</p>
<p><strong>Ngưỡng cứng</strong> (hard): chạm là kubelet giết pod ngay, <em>không</em> chờ tắt êm. <strong>Ngưỡng mềm</strong> (soft): phải kèm thời gian ân hạn do bạn khai; kubelet báo lỗi khi khởi động nếu có ngưỡng mềm mà không có thời gian ân hạn. Mặc định hard trên Linux theo trang: <code>memory.available&lt;100Mi</code>, <code>nodefs.available&lt;10%</code>, <code>imagefs.available&lt;15%</code>, <code>nodefs.inodesFree&lt;5%</code>. Đoạn KubeletConfiguration minh hoạ (số lấy theo kiểu ví dụ của trang, không phải khuyến nghị). <strong>Cẩn thận:</strong> chỉ cần bạn khai một khoá trong <code>evictionHard</code> thì các khoá bỏ trống <em>không</em> lấy mặc định mà về 0 — nên đoạn dưới đây vô tình tắt <code>imagefs.available</code> và <code>nodefs.inodesFree</code>. Trên node thật hãy khai đủ mọi ngưỡng, hoặc đặt <code>mergeDefaultEvictionSettings: true</code>:</p>
<pre><code class="language-yaml"># Đoạn KubeletConfiguration minh hoạ (ví dụ lấy theo trang node-pressure-eviction)
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
evictionHard:
  memory.available: "500Mi"
  nodefs.available: "10%"
evictionSoft:
  memory.available: "1Gi"
evictionSoftGracePeriod:
  memory.available: "1m30s"
evictionMaxPodGracePeriod: 30
evictionMinimumReclaim:
  memory.available: "200Mi"</code></pre>
<p><strong>Vì sao node "đã đầy request" vẫn bị đuổi hoặc OOM?</strong> Scheduler chỉ cộng <em>request</em> và so với <strong>allocatable</strong> của node — phần còn lại sau khi trừ <code>kube-reserved</code> (dành cho kubelet, runtime), <code>system-reserved</code> (dành cho hệ điều hành) và ngưỡng đuổi. Còn kubelet nhìn bộ nhớ <em>thực dùng</em> của cả node (<code>memory.available</code>). Pod được phép dùng vượt request (Burstable, BestEffort), tiến trình hệ thống cũng ăn RAM; nếu bạn không dành riêng phần cho hệ thống thì tổng request vừa khít allocatable vẫn có thể làm <code>memory.available</code> chạm ngưỡng. Ví dụ node 8192Mi, request đặt đầy nhưng pod thực dùng vượt request 1,5 GB và hệ thống ăn 3 GB ⇒ chạm ngưỡng dù scheduler thấy "vừa".</p>
<p>Khi chạm ngưỡng, kubelet phải chọn <em>ai</em> đuổi. Theo trang, nó dùng ba tham số, theo thứ tự: (1) tài nguyên đang thiếu của pod có <em>vượt request</em> không, (2) <em>priority</em> của pod, (3) mức dùng so với request. Kết quả: pod vượt request đi trước (priority thấp đi trước), pod chưa vượt request đứng cuối. Trang nói rõ: kubelet <strong>không</strong> dùng lớp QoS để xếp thứ tự đuổi.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạm ngưỡng</span><span class="lz-d">vd memory.available < 500Mi ⇒ node có điều kiện MemoryPressure</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhóm "vượt request"</span><span class="lz-d">xếp theo priority tăng dần, rồi theo mức vượt giảm dần</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nhóm "chưa vượt request"</span><span class="lz-d">đứng cuối, theo priority tăng dần</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đuổi từng pod</span><span class="lz-d">dừng khi tín hiệu qua ngưỡng; pod chuyển phase Failed</span></div>
</div>
<p>Hàm xếp hạng trong mô phỏng (đọc lại đúng ba bước trên):</p>
<pre><code class="language-javascript">// ---- kubelet: xếp hạng đuổi theo node-pressure-eviction ----
export function evictionOrder(pods) {
  const over = pods.filter((p) =&gt; p.usageMi &gt; p.requestMi).sort((a, b) =&gt; a.priority - b.priority || (b.usageMi - b.requestMi) - (a.usageMi - a.requestMi));
  const under = pods.filter((p) =&gt; p.usageMi &lt;= p.requestMi).sort((a, b) =&gt; a.priority - b.priority);
  return { over, under, order: [...over, ...under] };
}</code></pre>
<p><strong>Cách đọc hàm.</strong> <code>sort</code> so hai pod bằng <code>a.priority - b.priority</code> <em>trước</em>: priority nhỏ hơn đứng trước (0 &lt; 1000 &lt; 10000). Chỉ khi hai pod có priority <em>bằng nhau</em> thì phép trừ cho 0 và <code>||</code> mới chuyển sang tiêu chí thứ hai: mức vượt request, vượt nhiều hơn đứng trước. Vì thế <code>cache-besteffort</code> (vượt chỉ 300Mi nhưng priority 0) đứng trước <code>web-b</code> (vượt 388Mi nhưng priority 10000); còn <code>web-b</code> đứng trước <code>web-a</code> vì cả hai cùng 10000 và web-b vượt nhiều hơn (388Mi so với 188Mi). Ví dụ nhỏ: ba pod vượt request, priority 0, 1000, 1000, mức vượt 10, 50, 200Mi ⇒ thứ tự đuổi: pod 0 → pod 1000/vượt 200 → pod 1000/vượt 50. (Hai nhóm "vượt" và "chưa vượt" được tách trước, ở hai dòng <code>filter</code>.)</p>
<p>Chạy trên node 8192Mi với sáu pod (tệp <code>eviction-pods.yaml</code>, số usage là giả định của bài):</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1) — kết quả là tính toán xác định theo tệp YAML của bài, máy bạn sẽ ra đúng như vậy; còn con số usage bộ nhớ là GIẢ ĐỊNH của bài, không đo từ máy thật.</em></p>
<div class="out">node w1: capacity=8192Mi, hệ thống+kubelet=3088Mi (phần dành riêng cho hệ thống — GIẢ ĐỊNH của bài, kiểu kube-reserved/system-reserved/OS), tổng usage của pod=4936Mi
ngưỡng cứng (kubelet-eviction.yaml): memory.available &lt; 500Mi
memory.available = 8192 − 8024 = 168Mi ⇒ CHẠM ngưỡng ⇒ node MemoryPressure

Cách xếp: so PRIORITY tăng dần TRƯỚC (0 &lt; 1000 &lt; 10000); "mức vượt request" chỉ phân xử khi priority BẰNG nhau (web-b vượt 388Mi đứng trước web-a vượt 188Mi vì cùng 10000).
Nhóm 1 — vượt request (xếp theo priority tăng dần, rồi mức vượt giảm dần):
  cache-besteffort   priority=     0 request=   0Mi usage= 300Mi vượt=300Mi
  report-job         priority=  1000 request= 256Mi usage=1500Mi vượt=1244Mi
  web-b              priority= 10000 request= 512Mi usage= 900Mi vượt=388Mi
  web-a              priority= 10000 request= 512Mi usage= 700Mi vượt=188Mi
Nhóm 2 — chưa vượt request (đứng cuối, theo priority tăng dần):
  batch-guaranteed   priority=  1000 request= 512Mi usage= 512Mi
  api-a              priority=100000 request=1024Mi usage=1024Mi

Kubelet đuổi lần lượt cho tới khi memory.available ≥ ngưỡng:
  đuổi cache-besteffort   (+300Mi) → memory.available=468Mi &lt; ngưỡng, tiếp
  đuổi report-job         (+1500Mi) → memory.available=1968Mi ≥ ngưỡng, dừng

Ghi nhớ: batch-guaranteed (priority thấp hơn web) vẫn sống vì chưa vượt request; QoS không phải thước xếp hạng.</div>
<p><strong>Về con số 3088Mi.</strong> Dòng "hệ thống+kubelet=3088Mi" là phần bộ nhớ hệ điều hành, kubelet và runtime chiếm — một <em>giả định</em> của bài (trên cụm thật, bạn dành phần này bằng <code>kube-reserved</code>/<code>system-reserved</code> và đọc allocatable bằng <code>kubectl describe node</code>). Cộng với 4936Mi pod dùng ⇒ 8024Mi đã dùng, còn 168Mi, thấp hơn ngưỡng 500Mi nên kubelet bắt đầu đuổi.</p>
<p>Hai điều đáng nhớ: (a) <code>cache-besteffort</code> (không có request, priority 0) đi đầu tiên; <code>report-job</code> vượt request nhiều và priority thấp nên đi thứ hai; (b) <code>batch-guaranteed</code> priority 1000 — thấp hơn web — <em>vẫn sống</em>, vì nó chưa vượt request. Đó là lý do "đặt request đúng" vừa là chuyện lập lịch vừa là tấm khiên khi node nghẹt.</p>
<h4>Các điểm theo trang tài liệu</h4>
<ul>
<li><strong>Không tôn trọng PDB và terminationGracePeriodSeconds</strong> — trang: kubelet "does not respect your configured PodDisruptionBudget or the pod's terminationGracePeriodSeconds". Ngưỡng mềm dùng <code>evictionMaxPodGracePeriod</code>; ngưỡng cứng là 0 giây.</li>
<li>Pod bị chọn: kubelet đặt phase <strong>Failed</strong> rồi tắt. Nếu pod thuộc Deployment/StatefulSet thì controller tạo pod mới thay (trang nói rõ). Trên cụm bạn sẽ thấy pod ở trạng thái Evicted (tên hiển thị của kubectl; tôi chưa đọc lại trên trang nên coi là "kiểm trên cụm").</li>
<li><strong>Điều kiện node</strong> <code>MemoryPressure</code>, <code>DiskPressure</code>, <code>PIDPressure</code>; control plane "ánh xạ các điều kiện này sang taint" (tên taint cụ thể: xem trang labels-annotations-taints, tôi không chép lại).</li>
<li><strong>evictionMinimumReclaim</strong> mặc định 0: nếu mỗi lần đuổi chỉ lấy lại ít, kubelet có thể chạm ngưỡng lặp đi lặp lại; đặt giá trị tối thiểu để mỗi lần đuổi lấy về một mẻ đủ lớn.</li>
<li><strong>Static pod</strong> bị đuổi vẫn được kubelet tự dựng lại; muốn DaemonSet/static pod ít bị đuổi thì đặt priority cao (static pod không hỗ trợ <code>priorityClassName</code> — dùng trường <code>priority</code>, theo trang; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>).</li>
<li><strong>Known issue</strong> (trang): bộ nhớ <code>active_file</code> bị kubelet coi là không thu hồi được, nên workload nặng I/O có thể bị tính là "dùng nhiều" và gây MemoryPressure; trang gợi ý đặt memory limit bằng memory request cho container đó.</li>
</ul>
<h4>QoS và OOM killer — liên quan nhưng khác</h4>
<p><strong>QoS class</strong> do Kubernetes suy ra từ request/limit: <em>Guaranteed</em> (mọi container có request = limit cho CPU và bộ nhớ), <em>Burstable</em> (có request/limit nhưng không đủ để là Guaranteed), <em>BestEffort</em> (không khai gì). Nó <em>không</em> xếp thứ tự đuổi của kubelet, nhưng <strong>có</strong> quyết định <code>oom_score_adj</code> mà kubelet đặt cho container — con số nhân Linux dùng để chọn nạn nhân khi OOM killer vào cuộc. Công thức theo bảng của trang, tính bằng mô phỏng:</p>
<div class="out">Máy có 8192Mi bộ nhớ:
  Guaranteed                                           oom_score_adj = -997
  BestEffort                                           oom_score_adj = 1000
  Burstable (request 1024Mi)                           oom_score_adj = 875
  Burstable (request 2048Mi)                           oom_score_adj = 750
  Burstable (request 4096Mi)                           oom_score_adj = 500
  Burstable (chỉ có request CPU, memory request = 0)   oom_score_adj = 999

Số càng cao càng dễ bị nhân giết; Guaranteed −997 gần như được bảo vệ (system-node-critical cũng nhận −997 theo ghi chú của trang).</div>
<p>Nhân giết container thay vì kubelet đuổi pod xảy ra khi bộ nhớ cạn nhanh hơn kubelet kịp thấy (trang ghi rõ kubelet "may not observe MemoryPressure fast enough"). Khác biệt: container bị OOM kill thì kubelet <em>có thể khởi động lại</em> theo <code>restartPolicy</code>; pod bị đuổi thì không. ↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1 — cgroups và nhân</a> về cgroup/bộ nhớ ở tầng nhân.</p>
<pre><code class="language-bash">kubectl describe node NODE | grep -A8 Conditions
kubectl get --raw "/api/v1/nodes/NODE/proxy/configz" | head -c 1500
kubectl get pods -A --field-selector=status.phase=Failed
kubectl get pod POD -o jsonpath='{.status.qosClass}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> khối Conditions có ba dòng MemoryPressure, DiskPressure, PIDPressure (bình thường Status = False). Lệnh <code>configz</code> in cấu hình kubelet đang chạy dạng JSON — tìm <code>evictionHard</code>; nếu bạn không thấy tuỳ chỉnh nào thì kubelet đang dùng mặc định. Danh sách pod Failed thường rỗng trên cụm khoẻ; nếu có pod bị đuổi bạn sẽ thấy nó ở đây. Lệnh cuối in Guaranteed, Burstable hoặc BestEffort. Thay NODE/POD bằng tên thật trên máy bạn. <strong>Đạt khi:</strong> bạn nói được node của bạn có đang chịu áp lực nào không và tên QoS của một pod bất kỳ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm QoS với priority.</strong> Pod Guaranteed không có nghĩa "không bao giờ bị đuổi do preemption": scheduler khi chiếm chỗ <em>không xét QoS</em>, chỉ xét priority. Ngược lại, priority cao cũng không cứu pod vượt request khỏi nhóm "đuổi trước" của kubelet. Hai thang đo, hai bộ máy, một con số cho mỗi thứ — hãy đặt cả hai cho đúng.</p></div>
<h3>6. Sự cố và góc kẻ xấu: khi "thứ tự nhường" bị lợi dụng hoặc đặt sai</h3>
<ul>
<li><strong>Kẻ xấu (hoặc đồng đội cẩu thả) chiếm thang cao nhất.</strong> Đúng cảnh báo trong trang tài liệu ở mục 4: người dùng tạo pod ở mức ưu tiên cao nhất có thể khiến pod của người khác bị preempt (victim bị scheduler xoá) hoặc không xếp được. Phòng: ResourceQuota theo PriorityClass, chính sách admission, và quyền tạo pod ở namespace dùng chung được kiểm soát bằng RBAC.</li>
<li><strong>Không có "sự cố nổi tiếng" riêng cho chủ đề này mà tôi dám dẫn tên.</strong> Tôi không có nguồn chính thống kiểm được cho một vụ cụ thể về ưu tiên/đuổi pod, nên không kể. Danh mục tự kể của các đội thật nằm ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — đọc bằng từ khoá "evict", "OOM", "priority" để có chuyện thật có nguồn.</li>
<li><strong>Điều tôi biết chắc từ vận hành thật của cuongthai.com</strong> (ghi đúng như tài liệu nội bộ): ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB khi build Next.js); trước đó build trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) và cache build từng phình 7,6 GB trên đúng đĩa chứa PostgreSQL. Trên Kubernetes, hai chuyện này có tên: hết RAM ⇒ OOM kill hoặc <em>MemoryPressure</em>; đĩa đầy ⇒ <em>DiskPressure</em> — và câu hỏi của bài là "cái gì bị đuổi trước, và ai đã khai ưu tiên cho PostgreSQL?".</li>
</ul>
<h3>7. Với cuongthai.com: một VPS + Compose thì việc này làm thế nào, và khi nào đáng dùng</h3>
<p>cuongthai.com chạy Docker Compose trên MỘT VPS 6 GB RAM, không có scheduler, không có PriorityClass. Khi RAM cạn, <em>nhân Linux</em> tự chọn nạn nhân bằng cơ chế <code>oom_score</code> — bạn không khai thứ tự. Cách cuongthai.com giải quyết thực tế là <strong>dời tải đi</strong>: build ảnh ở máy nhà, VPS chỉ kéo ảnh về và tráo; thêm job dọn đĩa hằng tuần. Với một máy, đó đúng là lời giải rẻ nhất.</p>
<p>Cơ chế của bài này chỉ đáng dùng khi hội đủ: <strong>nhiều node chung nhiều khối lượng việc</strong>, trong đó có việc "mất tiền nếu chết" (database, API) lẫn việc "chịu được bị đuổi" (báo cáo, build, xử lý nền), và nhiều đội cùng xin chỗ. Một VPS + script, nếu việc nặng đã dời đi, thì chưa cần PriorityClass; nhưng nếu một ngày bạn gom build lại vào chính cụm, thì đặt <code>labflow-batch</code> cho build và <code>labflow-critical</code> cho PostgreSQL chính là lá chắn "build không giết cơ sở dữ liệu" mà cuongthai.com đã phải dựng bằng việc dời tải.</p>
<h3>8. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thang ưu tiên nằm trong Git</strong> cùng tệp kubeadm/addon: 3–4 lớp, mỗi lớp có <code>description</code> ghi chủ sở hữu; thay đổi lớp đi qua change request như mọi thay đổi chạm cụm.</li>
<li><strong>Quota theo lớp</strong> ở namespace của các đội (chỉ đội nền tảng được dùng lớp cao) và, ở cụm nhiều đội, thêm chính sách admission kiểm <code>priorityClassName</code>.</li>
<li><strong>Add-on hệ thống</strong> (CNI, CoreDNS, agent log/giám sát chạy bằng DaemonSet) cần <strong>đặt request đúng và priority cao</strong>. Kubelet xếp pod <em>vượt request</em> đi trước: add-on có priority thấp mà dùng quá request sẽ bị đuổi sớm, còn add-on dùng dưới request nằm ở nhóm cuối bất kể priority. Priority cao chỉ cứu thêm khi pod vượt request (cùng nhóm thì priority cao đứng sau) — và là cách tốt nhất chống preemption lẫn đuổi. kubeadm đã gắn sẵn <code>system-*-critical</code> cho các add-on cốt lõi như CoreDNS, kube-proxy (xem bằng <code>kubectl -n kube-system get pod -o custom-columns=NAME:.metadata.name,PC:.spec.priorityClassName</code>); add-on bạn tự thêm (agent log/giám sát) thì tự gắn lớp phù hợp.</li>
<li><strong>Cảnh báo</strong> trên điều kiện node (MemoryPressure/DiskPressure), số pod Evicted và số pod Pending lâu — runbook "node nghẹt" bắt đầu bằng <code>kubectl describe node</code>. ↪ Đã học nền tảng giám sát ở <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
<li><strong>Ngân hàng/khách doanh nghiệp tự host</strong>: nâng cấp theo lịch, drain tôn trọng PDB (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>) — và vì drain không dùng preemption, thứ tự nhường ở đó là PDB chứ không phải priority.</li>
<li><strong>Cụm managed (EKS/GKE/AKS)</strong>: nhà cung cấp lo control plane, nhưng PriorityClass, quota, request/limit của workload vẫn là việc của đội bạn. Intern DevOps tuần đầu thường gặp: "vì sao pod web Pending/Evicted?" — bạn mở <code>kubectl describe</code>, đọc priority, QoS, và điều kiện node.</li>
</ul>
<h3>9. Tác vụ kiểu đề thi (bài tập luyện, không phải đề thật)</h3>
<p><strong>Đề (gợi ý 6 phút).</strong> Trong cụm đã có các PriorityClass của mục 2. Namespace <code>exam-prio</code> có Deployment <code>busybox-logger</code>. (1) Tạo PriorityClass <code>exam-high</code> có <code>value</code> thấp hơn lớp tự đặt cao nhất <em>đúng 1</em>, không phải globalDefault. (2) Cho Deployment dùng lớp đó, để các pod được tạo lại. (3) Kiểm: <code>spec.priority</code> của pod mới.</p>
<pre><code class="language-bash">kubectl get priorityclass                      # bỏ hai lớp system-*, lấy số lớn nhất của lớp tự đặt
kubectl create priorityclass exam-high --value=99999 --description="exam"
kubectl -n exam-prio patch deployment busybox-logger -p '{"spec":{"template":{"spec":{"priorityClassName":"exam-high"}}}}'
kubectl -n exam-prio rollout status deployment busybox-logger
kubectl -n exam-prio get pods -o custom-columns=NAME:.metadata.name,CLASS:.spec.priorityClassName,PRIORITY:.spec.priority</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get priorityclass</code> cho thấy lớp tự đặt cao nhất (với thang của bài là 100000 ⇒ đáp 99999; trên cụm thi, con số khác — đọc đúng cụm). <code>rollout status</code> báo successfully rolled out. Cột CLASS là <code>exam-high</code>, PRIORITY là con số bạn đã đặt. <strong>Đạt khi:</strong> mọi pod của deployment mang đúng lớp và số mới — pod cũ không tự đổi, phải qua rollout (lý do: priority của pod đã tồn tại không đổi theo lớp).</p></div>
<p>Mô phỏng ở mục 2 đã in dòng "Luyện đề": 100000 − 1 = 99999 — dùng để tự kiểm phép tính, không thay cho việc đọc cụm thật.</p>
<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) PriorityClass là gì? Pod không khai thì priority bao nhiêu?</strong><br>Mẫu: PriorityClass là đối tượng cấp cụm ánh xạ tên sang số nguyên; pod khai <code>priorityClassName</code>, admission điền số. Không khai và không có lớp globalDefault thì bằng 0.<br><em>Đào sâu:</em> tạo globalDefault sau có đổi pod đang chạy không? (Không.)<br><em>Lỗi hay gặp:</em> nói priority cao thì pod được nhiều CPU hơn — sai; priority chỉ ảnh hưởng hàng chờ, quyền chiếm chỗ và thứ tự đuổi.</li>
<li><strong>(1–2 năm) Pod ưu tiên cao cứ Pending trong khi cụm đầy — vì sao không đuổi pod nền?</strong><br>Mẫu: kiểm preemptionPolicy là Never; không có pod thấp hơn hẳn trên một node; đuổi hết vẫn không đủ request; ràng buộc taint/nhãn lọc mất node; preemption không đuổi xuyên node.<br><em>Đào sâu:</em> nominatedNodeName nghĩa là gì? (Node đề cử, không hứa.)<br><em>Lỗi hay gặp:</em> tưởng PDB chặn được preemption — chỉ là best effort.</li>
<li><strong>(2–3 năm) Khác nhau giữa preemption và node-pressure eviction? Ai chọn nạn nhân, theo tiêu chí nào?</strong><br>Mẫu: preemption do scheduler, lúc xếp chỗ, theo priority thấp hơn để nhường chỗ cho pod chờ; eviction do kubelet, lúc node thiếu tài nguyên, theo: vượt request không → priority → mức vượt; không dùng QoS để xếp; không tôn trọng PDB.<br><em>Đào sâu:</em> QoS có tác dụng gì? (<code>oom_score_adj</code> khi OOM killer vào cuộc.)<br><em>Lỗi hay gặp:</em> "BestEffort luôn chết trước" — thường đúng vì request = 0 nên luôn vượt, nhưng quyết định là priority và mức vượt, không phải nhãn QoS.</li>
<li><strong>(3+ năm) Thiết kế thang ưu tiên cho cụm dùng chung năm đội.</strong><br>Mẫu: 3–4 lớp có ý nghĩa; lớp cao chỉ cho dịch vụ lõi; việc nền thấp nhất; ResourceQuota theo PriorityClass và/hoặc chính sách admission chặn lớp cao ở namespace người dùng; non-preempting cho job quan trọng không muốn đuổi ai; add-on hệ thống ở lớp cao; PDB cho dịch vụ cần luôn có bản sao; đo số lần Evicted/Pending.<br><em>Đào sâu:</em> chuyện gì xảy ra nếu một đội đặt system-cluster-critical? (Lớp lớn nhất; phải chặn bằng quota/policy.)<br><em>Lỗi hay gặp:</em> thêm lớp mới cho mỗi dịch vụ — thang dài thì mất ý nghĩa.</li>
</ol>
<h3>11. Kiến thức liên quan</h3>
<ul>
<li>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a>: static pod và DaemonSet — chúng cần priority cao vì sao, và static pod khai <code>priority</code> thế nào.</li>
<li>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>: ResourceQuota — cả quota theo PriorityClass; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>: drain và PDB.</li>
<li>Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>: kubelet là ai, cấu hình ở đâu — nơi đặt <code>evictionHard</code>.</li>
<li>Khoá <a href="/courses/kubernetes">kubernetes</a>: request/limit/OOMKilled (đang soạn — sẽ học kỹ ở đó); khoá <a href="/courses/incident-response">incident-response</a> (đang soạn): runbook khi node nghẹt.</li>
</ul>
<h3>🛠 Dự án LabFlow — gắn vào mốc 7</h3>
<p>Mốc dự án 7 của khoá: node GPU giả lập bằng taint/affinity. Thêm vào đó <code>priority-classes.yaml</code> của bài này (bốn lớp), gán <code>labflow-critical</code> cho PostgreSQL của LabFlow, <code>labflow-report-wait</code> (<code>Never</code>) cho job báo cáo và <code>labflow-batch</code> cho việc nền, rồi chạy lại kịch bản "node đầy" để chứng minh pod batch bị preempt, job báo cáo chỉ chờ (không đuổi ai) còn PostgreSQL thì không bị đụng. Ghi lại trong sổ tay: lớp nào, vì sao, quota nào chặn lớp cao.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng cụm kind (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>), áp <code>priority-classes.yaml</code>, chạy <code>kubectl get priorityclass</code> và ghi lại 6 dòng.</li>
<li>Làm các lệnh ở mục 3 tới khi <code>critical-web</code> Running; tìm sự kiện <code>Preempted</code> của pod batch-fill làm victim.</li>
<li>Áp <code>pod-report-lab.yaml</code> (lớp <code>labflow-report-wait</code>, <code>Never</code>) khi cụm còn đầy; quan sát nó Pending và <em>không</em> làm batch-fill nào bị đuổi thêm.</li>
<li>Chạy lệnh ở mục 5 trên một node, ghi QoS của hai pod.</li>
<li>Dọn: <code>kubectl delete namespace prio-lab</code> và <code>kubectl delete priorityclass labflow-critical labflow-default labflow-report-wait labflow-batch</code> — vì <code>labflow-default</code> là globalDefault, nó đổi priority của MỌI pod mới trong cụm cho tới khi bạn xoá.</li>
</ol><p><strong>Đạt khi:</strong> bạn trình bày được bằng lời, kèm sự kiện thật từ cụm của bạn: pod nào bị chiếm chỗ, vì sao report-wait không đuổi ai, và QoS của hai pod.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PriorityClass (lớp ưu tiên)</span><span class="v">đối tượng cấp cụm ánh xạ tên sang số nguyên ưu tiên</span></div>
  <div class="kv"><span class="k">Preemption (chiếm chỗ)</span><span class="v">scheduler đuổi pod ưu tiên thấp hơn để xếp pod ưu tiên cao đang chờ</span></div>
  <div class="kv"><span class="k">preemptionPolicy: Never (không chiếm chỗ)</span><span class="v">pod đứng trước hàng chờ nhưng không được đuổi ai</span></div>
  <div class="kv"><span class="k">nominatedNodeName (node đề cử)</span><span class="v">node scheduler dự định cho pod sau khi đuổi victim — không phải lời hứa</span></div>
  <div class="kv"><span class="k">Node-pressure eviction (đuổi do áp lực node)</span><span class="v">kubelet tắt pod khi tín hiệu RAM/đĩa/PID chạm ngưỡng</span></div>
  <div class="kv"><span class="k">Eviction threshold (ngưỡng đuổi)</span><span class="v">mức tín hiệu bắt đầu đuổi; cứng = ngay, mềm = có thời gian ân hạn</span></div>
  <div class="kv"><span class="k">QoS class (hạng chất lượng dịch vụ)</span><span class="v">Guaranteed/Burstable/BestEffort suy ra từ request/limit; quyết oom_score_adj</span></div>
  <div class="kv"><span class="k">PodDisruptionBudget (ngân sách gián đoạn)</span><span class="v">số pod tối thiểu phải còn; preemption tôn trọng kiểu cố gắng, kubelet eviction không</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>PriorityClass đổi tên thành số; không khai và không có globalDefault thì là 0; globalDefault tạo sau không đổi pod cũ.</li>
<li>Preemption chỉ đuổi pod thấp hơn hẳn, trong một node, và PDB chỉ được tôn trọng kiểu cố gắng.</li>
<li><code>preemptionPolicy: Never</code> là "xếp hàng trước nhưng không đuổi ai"; ưu tiên cao không sửa được luật lọc.</li>
<li>Ưu tiên cao bừa bãi làm thang phẳng và mở đường cho người dùng chiếm chỗ — chặn bằng ResourceQuota theo PriorityClass.</li>
<li>Kubelet đuổi theo: vượt request → priority → mức vượt; không dùng QoS, không tôn trọng PDB.</li>
<li>Với một VPS + Compose chưa cần; khi nhiều node, nhiều đội, việc nền lẫn việc cốt lõi thì thang ưu tiên là lá chắn.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pod Priority and Preemption</span><span class="lc-sub">Trang chính thức: PriorityClass, preemptionPolicy, nominatedNodeName, PDB và các hạn chế của preemption.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">🌡️</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Trang chính thức: tín hiệu, ngưỡng cứng/mềm, thứ tự đuổi của kubelet, oom_score_adj theo QoS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">Trang chính thức: điều kiện Guaranteed, Burstable, BestEffort.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Trang chính thức: ResourceQuota và phạm vi theo PriorityClass để chặn ưu tiên cao.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Trang chính thức: drain tôn trọng PodDisruptionBudget — khác cơ chế preemption.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do các đội tự kể lại; tìm "evict", "OOM".</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài đã giới thiệu scheduler, kubelet và node ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Static pods and DaemonSets: one pod per node, by two different routes|||7.5 — Static pod và DaemonSet: mỗi node một pod, bằng hai đường khác nhau",
      slug: "cka-7-5-static-daemonset",
      type: "LESSON",
      isFreePreview: true,
      description: "Static pod (staticPodPath, mirror Pod) và DaemonSet (toleration tự thêm, nodeSelector, cập nhật cuốn chiếu maxUnavailable/maxSurge/minReadySeconds): mô phỏng chạy thật, lệnh cho cụm kind và hai tác vụ kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Scheduling</span>
<h2>To get exactly one pod per node there are two routes: drop a file for the kubelet (a static pod) or ask the cluster's controller (a DaemonSet) — and picking the wrong route is how a log agent vanishes exactly when you need it</h2>
<p class="lead">The previous three lessons taught the scheduler to choose <em>one</em> node for <em>one</em> pod. This lesson flips the question: <em>how do you get exactly one pod on EVERY node (or a group of nodes)?</em> After it you can tell a pod the kubelet builds from a file (a static pod) from a pod the DaemonSet controller creates, read why an agent does not run on the control plane or a GPU node, tune how fast and how safely a DaemonSet rolls out (a rolling update — replacing one copy at a time), and do two CKA-style tasks.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-5-static-daemonset/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-5-static-daemonset/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap, and the two routes pictured as a building</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: the control plane decides, the kubelet on each node runs pods. And in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>: the kubelet reads the <code>staticPodPath</code> directory, each file is a static pod, and the apiserver only sees a mirror Pod. This lesson does not teach those two again; it puts the static pod beside the DaemonSet so you know when to use which.</p></div>
<p>Picture the cluster as a building and each node as a floor. You want <strong>one security guard per floor</strong> (a log agent, a monitoring agent, a network plugin). There are two ways:</p>
<ul>
<li><strong>DaemonSet</strong> — you file a request at the front desk (the apiserver): "every floor must have a guard called X". The floor supervisor (the DaemonSet controller) walks the floors; any eligible floor without one asks the room planner (the scheduler) for a guard. A new floor gets a guard automatically. Everything lives in the ledger (etcd) and anyone with permission can read it with <code>kubectl</code>.</li>
<li><strong>Static pod</strong> — the floor manager (the kubelet) hires a guard from a sheet of paper pinned in that floor's drawer. No front desk, no supervisor. The front desk is only told "floor 3 has a guard" for its records (the mirror Pod); the real sheet stays on floor 3.</li>
</ul>
<table><thead><tr><th></th><th>Static pod</th><th>DaemonSet</th></tr></thead><tbody>
<tr><td>Who creates the pod</td><td>the kubelet, from a file on the node's disk</td><td>the DaemonSet controller (inside kube-controller-manager), then the scheduler assigns the node</td></tr>
<tr><td>Needs the apiserver to start</td><td><strong>No</strong> — the kubelet reads the file and runs it</td><td><strong>Yes</strong> — controller and scheduler both talk through the apiserver</td></tr>
<tr><td>How many pods</td><td>one per node you <em>copy the file to</em></td><td>derived from the number of eligible nodes (there is no <code>replicas</code> field)</td></tr>
<tr><td>Add a new node</td><td>you must copy the file to it</td><td>it gets a pod automatically</td></tr>
<tr><td>Managed with kubectl</td><td>only viewable (mirror Pod); cannot really edit/delete</td><td>fully: apply, rollout, rollback, delete</td></tr>
<tr><td>Update</td><td>edit the file on each node (or a tool such as kubeadm does it for you)</td><td>rolling update or OnDelete, with progress tracking</td></tr>
<tr><td>Used for</td><td>the control plane itself (apiserver, etcd, scheduler, controller-manager)</td><td>agents on every node: kube-proxy, CNI plugin, logging, monitoring</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Route 1</span><span class="lz-t">Static pod</span><span class="lz-d">You write a file into staticPodPath → the kubelet sees it → runs the container → (once an apiserver exists) creates a mirror Pod so kubectl can see it.</span></div>
  <div class="lz-step"><span class="lz-k">Route 2</span><span class="lz-t">DaemonSet</span><span class="lz-d">You submit a DaemonSet → the controller creates one pod per eligible node → the scheduler assigns the node → the kubelet runs the container.</span></div>
</div>
<h3>2. Static pods: the kubelet scans a directory, and the small rules that bite</h3>
<p>The kubelet gets the directory from the <code>staticPodPath</code> field of its config file (the old flag <code>--pod-manifest-path</code> is marked deprecated — use the config file). It scans the directory periodically and creates or deletes pods as files appear or disappear. The Kubernetes docs add that the kubelet ignores files starting with a dot. Reading the kubelet source (<code>pkg/kubelet/config/file.go</code>, read on 10 Dec 2026) shows three more things: <strong>no filtering by file extension</strong> (every regular file not starting with a dot is tried), <strong>no recursion into subdirectories</strong>, and a broken file is dropped on its own while the other files still run.</p>
<p><strong>Finding the static pod directory on a real node</strong> (a favourite CKA question). Kubeadm sets <code>staticPodPath</code> to <code>/etc/kubernetes/manifests</code> and has the kubelet read its configuration from <code>/var/lib/kubelet/config.yaml</code>. On the node you <code>ssh</code> in and ask the configuration directly:</p>
<pre><code class="language-bash">grep staticPodPath /var/lib/kubelet/config.yaml
# if unsure which file the kubelet reads: look at the --config flag of the process
ps aux | grep kubelet</code></pre>
<p>On a kubeadm-built cluster the first line prints <code>staticPodPath: /etc/kubernetes/manifests</code> (kubeadm's default; a cluster built with another tool may differ, so always read it from the file). The <code>ps</code> command shows the path after <code>--config=</code>; if you see the old <code>--pod-manifest-path</code> flag instead, the directory is right in that flag. The <code>kubelet-config.yaml</code> in this lesson is only a sample with <code>staticPodPath: manifests</code> (a relative path so the simulation runs on your machine) — do not copy that value onto a real node. Once you have the directory, <code>ls</code> it and you will see <code>kube-apiserver.yaml</code>, <code>etcd.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>.</p>
<p>Program 03 below is a simulation: it reads <code>kubelet-config.yaml</code> for <code>staticPodPath</code>, then scans the lesson's own <code>manifests/</code> directory — which holds one good file, a <code>.yaml.bak</code> backup, a vim swap file starting with a dot, a subdirectory, a mistyped Deployment, a badly indented file and two pods claiming the node's port 8443.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/03-static-quet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/ và mã nguồn kubelet file.go
staticPodPath=manifests fileCheckFrequency=20s (node cp1)

.labflow-heartbeat.yaml.swp    BỎ QUA  tên bắt đầu bằng dấu chấm
cu                             BỎ QUA  là thư mục — kubelet không đi vào thư mục con
deployment-nham.yaml           LOẠI    kind=Deployment: kubelet chỉ chạy Pod từ thư mục này
labflow-heartbeat.yaml         NHẬN    Pod labflow-heartbeat (không lọc theo đuôi tệp)
labflow-heartbeat.yaml.bak     NHẬN    Pod labflow-heartbeat (không lọc theo đuôi tệp)
lb-mau-a.yaml                  NHẬN    Pod lb-mau-a (không lọc theo đuôi tệp)
lb-mau-b.yaml                  NHẬN    Pod lb-mau-b (không lọc theo đuôi tệp)
thut-le-hong.yaml              LỖI    không đọc được, chỉ bỏ tệp này: bad indentation of a mapping entry (dòng 8)

Pod kubelet sẽ chạy:
  labflow-heartbeat.yaml         → mirror Pod "labflow-heartbeat-cp1"
  labflow-heartbeat.yaml.bak     → mirror Pod "labflow-heartbeat-cp1"
    ⚠ trùng tên Pod "labflow-heartbeat" với labflow-heartbeat.yaml — hai tệp cùng khai một Pod
  lb-mau-a.yaml                  → mirror Pod "lb-mau-a-cp1"
  lb-mau-b.yaml                  → mirror Pod "lb-mau-b-cp1"
    ⚠ hostNetwork: cổng 8443 đã dùng bởi lb-mau-a.yaml — container sau sẽ lỗi bind</div>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>The simulation keeps the rules above and <strong>skips</strong>: pulling images, running real containers, file watching through operating-system events (a real kubelet may react faster than the scan period), and what exactly happens when two files declare the same pod name — the lesson does not claim how the real kubelet resolves it, it only warns that it is certain trouble.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving a backup file inside the manifests directory.</strong> You edit <code>kube-apiserver.yaml</code> and copy the old one to <code>kube-apiserver.yaml.bak</code> right beside it "to be safe". The kubelet does not filter by extension, so the <code>.bak</code> file is also tried as a pod. Always keep backups <strong>outside</strong> the directory (for example <code>/root/backup/</code>). This is this lesson's own recommendation, drawn from the fact that the kubelet does not filter by extension — it is not advice stated on the static pod docs page (which only says the kubelet ignores files starting with a dot).</p></div>
<h3>3. The mirror Pod: for looking, not for steering</h3>
<p>Once an apiserver exists, the kubelet creates a <strong>mirror Pod</strong> for each static pod so <code>kubectl get pods</code> can see it. The name is the pod name joined with the node name: pod <code>labflow-heartbeat</code> on node <code>labflow-worker</code> shows up as <code>labflow-heartbeat-labflow-worker</code>. The static pod's labels are copied to the mirror Pod. Most important: <code>kubectl delete pod</code> on a mirror Pod <strong>cannot stop</strong> the real static pod — the docs say the kubelet does not remove the static pod when you delete its mirror. To stop it, delete or move the file out of <code>staticPodPath</code>.</p>
<p>In practice the fastest way to know where a pod came from is its <code>ownerReferences</code>. Program 04 reads four <strong>sample</strong> Pods the lesson wrote itself (<code>pods-mau.yaml</code> — not exported from a real cluster) and classifies them. The annotations <code>kubernetes.io/config.source</code> and <code>kubernetes.io/config.mirror</code> and an owner of kind Node are things the lesson asks you to verify on your own kind cluster in section 8; they are not quoted from the docs.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/04-nguon-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc 4 Pod MẪU trong pods-mau.yaml, không phải output của kubectl
kube-system/kube-apiserver-cp1       node=cp1 ownerReferences[0].kind=Node        → static pod (mirror Pod do kubelet dựng)
    kubectl delete chỉ xoá bản phản chiếu; muốn dừng thật phải xoá/dời tệp trong staticPodPath của node
kube-system/logtail-x7k2p            node=w1  ownerReferences[0].kind=DaemonSet   → pod của DaemonSet logtail
    xoá pod → controller tạo lại; muốn bỏ hẳn phải sửa/xoá DaemonSet
default/web-6d5f7c9b8-abcde      node=w3  ownerReferences[0].kind=ReplicaSet  → pod của ReplicaSet (thường qua Deployment)
    xoá pod → ReplicaSet tạo lại, có thể ở node khác
default/debug-tay                node=w1  ownerReferences[0].kind=(không có)  → pod trần (không ai giữ)
    xoá là mất hẳn</div>
<p><em>A simulation over sample data — not kubectl output.</em> The real command to see owners on your cluster:</p>
<pre><code class="language-bash">kubectl -n kube-system get pod -o custom-columns='NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].kind'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one line per pod with the pod name and an OWNER column. DaemonSet pods (such as kube-proxy) show <code>DaemonSet</code>; control-plane mirror Pods (such as kube-apiserver-labflow-control-plane) show <code>Node</code>; CoreDNS pods show <code>ReplicaSet</code>. If the Node column differs on your version, trust your cluster, not this lesson. <strong>Done when:</strong> you can point to at least one pod of each kind.</p></div>
<h3>4. DaemonSet: the controller visits each node, and three ways a node gets NO pod</h3>
<p>A DaemonSet has no <code>replicas</code>. According to the docs page, the controller creates one pod per eligible node and <strong>writes into the pod</strong> a required <code>nodeAffinity</code> of type <code>matchFields</code> on <code>metadata.name</code> equal to the node name; the default scheduler then typically binds it by setting <code>nodeName</code>. Because the pod still goes through the scheduler, it obeys every filter: taints, resources, ports. A node is "not eligible" for one of three reasons:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">nodeSelector / affinity does not match</div><div class="lz-nsub">A template with <code>nodeSelector: {hardware: gpu}</code> gives pods only to nodes with that label. The standard way to run an agent on a <em>group</em> of nodes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A taint is not tolerated</div><div class="lz-nsub">The control plane and GPU nodes carry taints. A DaemonSet does <strong>not</strong> add a control-plane toleration for you — you must declare it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Not enough resources / port clash</div><div class="lz-nsub">The pod is still created but sits Pending; the DaemonSet counts that node as "desired" but not Ready. Give agents sensible requests.</div></div></div>
</div>
<p>Conversely, the controller adds these tolerations itself (per the DaemonSet page): <code>not-ready</code> and <code>unreachable</code> (NoExecute), <code>disk-pressure</code>, <code>memory-pressure</code>, <code>pid-pressure</code>, <code>unschedulable</code> (NoSchedule), and <code>network-unavailable</code> only when the pod uses <code>hostNetwork</code>. A consequence that surprises people: <strong>a cordoned node still receives DaemonSet pods</strong> (thanks to the unschedulable toleration), and when you drain you must add <code>--ignore-daemonsets</code> — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. Taints and tolerations are covered in detail in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; here we just use them.</p>
<p>The three DaemonSets in <code>daemonsets.yaml</code>: <code>logtail</code> (declares no tolerations), <code>nodemon</code> (declares the control-plane toleration, uses <code>hostNetwork</code>) and <code>gpuprobe</code> (<code>nodeSelector</code> + a toleration for the <code>dedicated=gpu</code> taint). Here are the first two documents:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
  namespace: kube-system
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
        - name: logtail
          image: busybox:1.36
          command: ["sh", "-c", "tail -F /var/log/containers/*.log"]
          volumeMounts:
            - name: varlog
              mountPath: /var/log
              readOnly: true
      volumes:
        - name: varlog
          hostPath:
            path: /var/log</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: nodemon
  namespace: kube-system
spec:
  selector:
    matchLabels:
      app: nodemon
  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
  template:
    metadata:
      labels:
        app: nodemon
    spec:
      hostNetwork: true
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
      containers:
        - name: nodemon
          image: prom/node-exporter:v1.8.2
          ports:
            - containerPort: 9100
              hostPort: 9100</code></pre>
<p>Program 01 reads <code>nodes.yaml</code> (five nodes: a tainted control plane, a cordoned node, two ordinary workers, a tainted GPU node) and asks each DaemonSet "which nodes get a pod, and why":</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/01-ds-dat-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/
Giữ: nodeSelector, taint NoSchedule/NoExecute, toleration tự thêm của DaemonSet, nodeAffinity matchFields metadata.name.
Bỏ qua: tài nguyên còn trống (pod có thể Pending), nodeAffinity do người dùng khai, kéo ảnh, mạng.

== DaemonSet logtail  (nodeSelector: không; toleration tự khai: 0)
  cp1  KHÔNG taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ
  w1   CÓ    
  w2   CÓ    node đã cordon: taint unschedulable được toleration tự thêm cho qua
  w3   CÓ    
  g1   KHÔNG taint dedicated=gpu:NoSchedule chưa được dung thứ
  status mô phỏng: desiredNumberScheduled=3, tổng node=5

== DaemonSet nodemon  (nodeSelector: không; toleration tự khai: 1)
  cp1  CÓ    
  w1   CÓ    
  w2   CÓ    node đã cordon: taint unschedulable được toleration tự thêm cho qua
  w3   CÓ    
  g1   KHÔNG taint dedicated=gpu:NoSchedule chưa được dung thứ
  status mô phỏng: desiredNumberScheduled=4, tổng node=5

== DaemonSet gpuprobe  (nodeSelector: {"hardware":"gpu"}; toleration tự khai: 1)
  cp1  KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w1   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w2   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w3   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  g1   CÓ    
  status mô phỏng: desiredNumberScheduled=1, tổng node=5</div>
<div class="out">== Pod mà controller tạo cho node w1: nodeAffinity được GHI VÀO pod (scheduler mặc định rồi gán nodeName)
{
  "spec": {
    "affinity": {
      "nodeAffinity": {
        "requiredDuringSchedulingIgnoredDuringExecution": {
          "nodeSelectorTerms": [
            {
              "matchFields": [
                {
                  "key": "metadata.name",
                  "operator": "In",
                  "values": [
                    "w1"
                  ]
                }
              ]
            }
          ]
        }
      }
    }
  }
}</div>
<div class="out">== Pod ĐANG chạy trên w1, rồi node w1 bị thêm taint dedicated=batch (DaemonSet logtail không dung thứ)
  NoSchedule → pod đang chạy GIỮ NGUYÊN (NoSchedule chỉ chặn pod MỚI)
  NoExecute  → pod bị đuổi khỏi node (NoExecute đuổi pod không dung thứ)</div>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p>Reading the result: <code>logtail</code> exists on only 3 nodes (cp1 and g1 are blocked by taints) — meaning <strong>logs from the control plane and the GPU node are not collected</strong>, exactly where you most need them during an incident. <code>nodemon</code> covers the control plane thanks to one toleration line. <code>gpuprobe</code> runs only on g1. The last lines hold an often-forgotten detail: adding a <em>NoSchedule</em> taint to a node that already runs the pod leaves the old pod there; only <em>NoExecute</em> evicts it. The simulation <strong>skips</strong> free resources, user-declared nodeAffinity and networking.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a DaemonSet "one pod per node" that lacks a pod on the most important node.</strong> A log agent without a toleration does not run on the control plane or the GPU node, yet <code>kubectl get ds</code> still reports DESIRED = CURRENT = READY (because "desired" counts only eligible nodes). Do not compare DESIRED with a feeling that it "must equal the node count": compare it with <code>kubectl get nodes</code> and with the <em>taints</em>.</p></div>
<h3>5. DaemonSet rolling updates: three knobs and one double-edged blade</h3>
<p>The <code>spec.updateStrategy.type</code> field has two values (per the docs): <code>RollingUpdate</code> (the default) and <code>OnDelete</code>. With RollingUpdate the controller replaces old pods with new ones in waves, limited by:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">maxUnavailable (default 1)</span><span class="v">how many nodes may lack a ready pod at the same time; an integer or a percentage</span></div>
  <div class="kv"><span class="k">maxSurge (default 0)</span><span class="v">how many nodes may run two pods (old + new) at once during replacement</span></div>
  <div class="kv"><span class="k">minReadySeconds (default 0)</span><span class="v">a new pod must stay Ready this many seconds before it counts as available and the next node is touched</span></div>
  <div class="kv"><span class="k">OnDelete</span><span class="v">editing the template does NOTHING; a node gets the new version only when its old pod is deleted (by you, or by a node failure)</span></div>
</div>
<p>Program 02 is a simulation on a virtual clock (1 step = 1 second) with 6 nodes. It keeps the maxUnavailable/maxSurge/minReadySeconds limits, the new pod's start time (assumed 10 seconds) and a bad image that never becomes Ready; it <strong>skips</strong> the real node-picking order (here by node name), image pulls, real probes, and the case where both maxSurge and maxUnavailable are non-zero. Symbols: <code>v2…</code> starting, <code>v2✓</code> available, <code>v2✗</code> bad image never comes up.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/02-cuon-chieu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/manage-daemon/update-daemon-set/ và https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/

== A. Mặc định (maxUnavailable=1), ảnh tốt
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 11s  w1:v2✓ w2:v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 21s  w1:v2✓ w2:v2✓ w3:v2… w4:v1 w5:v1 w6:v1
   t= 31s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2… w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2… w6:v1
   t= 51s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2…
   t= 61s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 61s</div>
<div class="out">== B. Như A nhưng minReadySeconds=30
   maxUnavailable=1 maxSurge=0 minReadySeconds=30 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 81s  w1:v2✓ w2:v2✓ w3:v2… w4:v1 w5:v1 w6:v1
   t=121s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2… w5:v1 w6:v1
   t=161s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2… w6:v1
   t=201s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2…
   t=241s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 241s</div>
<p>The first two scenarios show <strong>time = number of waves × (start time + minReadySeconds)</strong>: adding 30 seconds of <code>minReadySeconds</code> stretches 61 seconds into 241. That is the price of safety: a new pod must stay healthy for 30 seconds before the next node is touched. Now see what happens when the new image is bad:</p>
<div class="out">== C. Ảnh hỏng, maxUnavailable=1
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2✗ w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=1, node vẫn chạy bản cũ=5

== D. Ảnh hỏng, maxUnavailable="100%"
   maxUnavailable=100% maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2✗ w2:v2✗ w3:v2✗ w4:v2✗ w5:v2✗ w6:v2✗
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=6, node vẫn chạy bản cũ=0

== E. Ảnh hỏng, maxUnavailable=0 + maxSurge=1
   maxUnavailable=0 maxSurge=1 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v1+v2✗ w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=0, node vẫn chạy bản cũ=6</div>
<p>Scenario C: with the default <code>maxUnavailable=1</code> the rollout <strong>stops at the very first node</strong> — 5 nodes still run the old version, only 1 node lost its agent. Scenario D (<code>"100%"</code>): all 6 nodes change at once and all 6 lose the agent. Scenario E (<code>maxUnavailable=0, maxSurge=1</code>): the bad new pod runs <em>beside</em> the old one so <strong>no node loses its agent</strong> — paid for by briefly running two pods on one node (be careful with agents that use a <code>hostPort</code> or take exclusive use of something on the node; the lesson does not claim the exact rule — read the update-daemon-set page before enabling maxSurge).</p>
<div class="out">== F. Ảnh tốt, maxUnavailable=0 + maxSurge=1
   maxUnavailable=0 maxSurge=1 minReadySeconds=0 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v1+v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 11s  w1:v2✓ w2:v1+v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 21s  w1:v2✓ w2:v2✓ w3:v1+v2… w4:v1 w5:v1 w6:v1
   t= 31s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v1+v2… w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v1+v2… w6:v1
   t= 51s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v1+v2…
   t= 61s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 61s</div>
<div class="out">== G. OnDelete: sửa template xong KHÔNG có gì xảy ra; chỉ node có pod bị xoá tay (w3) mới lên bản mới
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới tốt strategy=OnDelete
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  5s  w1:v1 w2:v1 w3:v2… w4:v1 w5:v1 w6:v1
   t= 15s  w1:v1 w2:v1 w3:v2✓ w4:v1 w5:v1 w6:v1
   → DỪNG (OnDelete không tự cập nhật) sau 400s ảo: cập nhật xong 1/6 node, node KHÔNG phục vụ=0, node vẫn chạy bản cũ=5

== Tự tính lại (giả định của bài, không phải đo): thời gian ≈ (số node ÷ maxUnavailable) × (khởi động + minReadySeconds)
     6 node, maxUnavailable= 1, khởi động 10s + minReady 30s → 240s ≈ 4 phút
   200 node, maxUnavailable= 1, khởi động 10s + minReady 30s → 8000s ≈ 133 phút
   200 node, maxUnavailable=10, khởi động 10s + minReady 30s → 800s ≈ 13 phút</div>
<p>Two last points: (1) scenario G — <code>OnDelete</code> does nothing by itself, only a node whose pod was deleted moves to the new version (useful to try a <em>canary node</em> first, dangerous when you forget and the cluster runs two versions forever). (2) The final calculation is an <strong>estimate under the lesson's assumptions</strong> (10 s start, 30 s minReady, waves = nodes ÷ maxUnavailable): on 200 nodes with the defaults, 8000 s ≈ 133 minutes; raising <code>maxUnavailable</code> to 10 gives about 13 minutes. Plug your own numbers into the formula.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the image is bad but the rollout keeps going".</strong> The simulation treats a bad image as "never Ready" so the rollout stops. But if your pod has <strong>no readiness probe</strong>, Kubernetes considers it Ready as soon as the container runs — the application inside is broken, yet the rolling update walks on through all 200 nodes. The safety net of a rolling update is the readiness probe plus <code>minReadySeconds</code>; without them <code>maxUnavailable</code> limits only the <em>speed</em>, not the damage.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Edit the template</span><span class="lz-d">Change the image/config: the controller records a new revision.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick a wave</span><span class="lz-d">How much room is left in maxUnavailable (or maxSurge)? Pick that many nodes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Replace pods</span><span class="lz-d">Delete the old pod (or run beside it with surge), create the new pod on the same node.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wait for availability</span><span class="lz-d">The new pod counts only after readiness + minReadySeconds.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Repeat or stall</span><span class="lz-d">Room left → next wave; the new pod never comes up → the rollout stands still — that is the safety brake.</span></div>
</div>
<h3>6. Which route: a decision table, and why kubeadm uses both</h3>
<p>A kubeadm cluster is a living example of both routes. According to lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>, the four control-plane components (etcd, kube-apiserver, kube-controller-manager, kube-scheduler) are <strong>static pods</strong> because they must start before an apiserver exists. <strong>kube-proxy</strong> and a <strong>CNI plugin</strong> such as Calico (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) are <strong>DaemonSets</strong> — they must run on every node and need convenient updates. When you upgrade, kubeadm rewrites the control-plane static pod manifests on each control-plane node, while add-ons such as kube-proxy are updated as API objects (see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Must it run BEFORE an apiserver exists?</span><span class="lz-v">Yes → static pod (the only workable choice). No → go down.</span></div>
  <div class="lz-layer"><span class="lz-k">Must it run on every node and follow new nodes?</span><span class="lz-v">Yes → DaemonSet. One fixed node → static pod, or a Deployment + nodeSelector.</span></div>
  <div class="lz-layer"><span class="lz-k">Need rollout with progress, rollback, kubectl/GitOps management?</span><span class="lz-v">Yes → DaemonSet. You want a machine-configuration tool (Ansible…) to own it → static pod.</span></div>
  <div class="lz-layer"><span class="lz-k">Scale and operations</span><span class="lz-v">Many nodes, many teams → a DaemonSet kept in Git. A few nodes whose machines you control → a static pod is acceptable.</span></div>
</div>
<p>The DaemonSet page also notes that static pods cannot be managed with kubectl or other API clients and do not depend on the apiserver — handy for cluster bootstrapping — and says static pods "may be deprecated in the future"; so for everyday agents default to a DaemonSet.</p>
<h3>7. Incidents and the attacker's corner: when "one pod per node" is misunderstood</h3>
<ul>
<li><strong>Selecting nodes by a renamed label.</strong> Reddit "Pi-Day", 14 March 2023: during an upgrade from 1.23 to 1.24 the label <code>node-role.kubernetes.io/master</code> was gone and a Calico configuration that selected nodes by that label selected the wrong ones — at the level of detail in the course's verified facts; see k8s.af. The lesson for DaemonSets: a <code>nodeSelector</code>/toleration based on a control-plane label or taint depends on <em>the label name of a version</em>; after every upgrade compare each DaemonSet's DESIRED with the node count you expect. (Told briefly; the fuller story is in lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>.)</li>
<li><strong>A bad image goes everywhere — a real cuongthai.com incident, similar but not identical.</strong> On 18 Aug 2026 the backend image was built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine): build green, push green, swap green, then the backend restarted forever and the API returned 502 for about seven minutes. On one VPS + Compose, "swap" replaces everything at once. A DaemonSet gives you what a swap script lacks: <strong>the rollout stops at the first node</strong> when the new pod is not Ready (scenario C), provided you have a readiness probe. On a self-managed cluster: the mechanism blocks a bad image <em>that has a probe</em>; it does not block a bad image with <em>a wrong probe</em> or a <code>maxUnavailable</code> that is too large.</li>
<li><strong>Attacker's corner: a DaemonSet is the cheapest way to run code on EVERY node.</strong> Whoever can create a DaemonSet (or write a file into a node's static pod directory) with <code>hostPath</code>, <code>privileged</code> or <code>hostNetwork</code> can read the data of every pod on the node, even the control plane if they declare the toleration. Defence: RBAC lets only the platform team create DaemonSets in system namespaces; Pod Security Standards block host namespaces, privileged and hostPath at the standard levels (read the table on the official page); write access to <code>/etc/kubernetes/manifests</code> belongs to root only — writing there means running code on the control plane.</li>
</ul>
<p>A catalogue of incidents told by the teams themselves: <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — search "daemonset", "upgrade".</p>
<h3>8. Run it step by step</h3>
<h4>Part A — on the authoring machine (real run / simulation, output above)</h4>
<p>You have seen 01–04. The remaining two: 05 runs the <strong>real kubectl client</strong> (v1.34.1, no cluster needed) to generate a Deployment and turn it into a DaemonSet — a trick you need when typing an exam answer because <code>kubectl create</code> has <strong>no</strong> <code>daemonset</code> subcommand (the output below proves the subcommand list on the authoring machine); 06 re-reads every YAML file of the lesson with js-yaml.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/05-kubectl.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl create --help | các lệnh con (có daemonset không?)
clusterrole clusterrolebinding configmap cronjob deployment ingress job namespace poddisruptionbudget priorityclass quota role rolebinding secret service serviceaccount token
có "daemonset" trong danh sách? false</div>
<p>The YAML generated by <code>kubectl create deployment</code> and the result after converting it to a DaemonSet (the conversion was done by the program and written to <code>ds-tu-deployment.yaml</code>):</p>
<div class="out">$ kubectl create deployment logtail --image=busybox:1.36 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: logtail
  name: logtail
spec:
  replicas: 1
  selector:
    matchLabels:
      app: logtail
  strategy: {}
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
      - image: busybox:1.36
        name: busybox
        resources: {}
status: {}</div>
<div class="out"># Sau khi: đổi kind, bỏ replicas/strategy/status, thêm toleration + command  (ghi ra ds-tu-deployment.yaml)
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
  namespace: kube-system
  labels:
    app: logtail
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
        - image: busybox:1.36
          name: busybox
          resources: {}
          command:
            - sh
            - '-c'
            - tail -F /var/log/containers/*.log
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule

Đọc lại bằng js-yaml: DaemonSet/logtail namespace=kube-system</div>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/06-doc-yaml.mjs</code></pre>
<div class="out">nodes.yaml: Node/cp1, Node/w1, Node/w2, Node/w3, Node/g1
daemonsets.yaml: DaemonSet/logtail, DaemonSet/nodemon, DaemonSet/gpuprobe
ds-tu-deployment.yaml: DaemonSet/logtail
exam-ds.yaml: DaemonSet/exam-agent
kubelet-config.yaml: KubeletConfiguration/-
pods-mau.yaml: Pod/kube-apiserver-cp1, Pod/logtail-x7k2p, Pod/web-6d5f7c9b8-abcde, Pod/debug-tay
manifests/labflow-heartbeat.yaml: Pod/labflow-heartbeat
manifests/lb-mau-a.yaml: Pod/lb-mau-a
manifests/lb-mau-b.yaml: Pod/lb-mau-b
manifests/deployment-nham.yaml: Deployment/web-nham</div>
<h4>Part B — on your kind cluster <code>labflow</code> (built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; 1 control plane + 2 workers)</h4>
<p><strong>B1. The DaemonSets.</strong> Save the three documents of <code>daemonsets.yaml</code> (copy from the lesson folder), then:</p>
<pre><code class="language-bash">kubectl apply -f daemonsets.yaml
kubectl -n kube-system get ds logtail nodemon gpuprobe
kubectl -n kube-system get pods -l app=nodemon -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>get ds</code> table has the columns DESIRED, CURRENT, READY, UP-TO-DATE, AVAILABLE and NODE SELECTOR. Per the simulation (kind has a control plane with the default taint and two workers): <code>logtail</code> DESIRED = 2 (the two workers), <code>nodemon</code> DESIRED = 3 (the control plane too, thanks to the toleration), <code>gpuprobe</code> DESIRED = 0 because no node has the label <code>hardware=gpu</code> yet (the NODE SELECTOR column shows <code>hardware=gpu</code>). The NODE column of <code>-o wide</code> shows exactly one nodemon pod per node. If <code>logtail</code> goes into CrashLoopBackOff, read that pod's <code>kubectl -n kube-system logs</code>. <strong>Done when:</strong> you can explain each DESIRED number by a taint or a nodeSelector.</p></div>
<p><strong>B2. Make gpuprobe run.</strong> Label a worker, then remove the label:</p>
<pre><code class="language-bash">kubectl label node labflow-worker hardware=gpu
kubectl -n kube-system get pods -l app=gpuprobe -o wide
kubectl label node labflow-worker hardware-</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> right after labelling, the controller creates a <code>gpuprobe</code> pod on <code>labflow-worker</code> (DESIRED goes from 0 to 1). Removing the label deletes that pod — a DaemonSet follows node labels by itself, you edit nothing. <strong>Done when:</strong> you see the pod appear and disappear with the label.</p></div>
<p><strong>B3. Rolling update and a stall.</strong> Change the image to a tag that does not exist to see the safety brake, then roll back:</p>
<pre><code class="language-bash">kubectl -n kube-system set image ds/nodemon nodemon=prom/node-exporter:v0.0.0-khong-co
kubectl -n kube-system rollout status ds/nodemon --timeout=60s
kubectl -n kube-system get pods -l app=nodemon
kubectl -n kube-system rollout undo ds/nodemon
kubectl -n kube-system rollout status ds/nodemon</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first <code>rollout status</code> waits and then times out (60 seconds) because not enough new pods come up; <code>get pods</code> shows one pod in an image-pull error state (ErrImagePull or ImagePullBackOff) while the rest keep running the old version — exactly scenario C. <code>rollout undo</code> followed by <code>rollout status</code> reports the rollout as complete. More than one failing pod means you changed <code>maxUnavailable</code>. <strong>Done when:</strong> only one node is affected and the rollback returns it to a good state.</p></div>
<p><strong>B4. A static pod on a worker.</strong> Copy <code>manifests/labflow-heartbeat.yaml</code> into the node's static pod directory (a kind node is a Docker container, so use <code>docker exec</code>):</p>
<pre><code class="language-bash">docker exec -i labflow-worker sh -c 'cat &gt; /etc/kubernetes/manifests/labflow-heartbeat.yaml' &lt; labflow-heartbeat.yaml
kubectl get pod -o custom-columns='NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].kind,NODE:.spec.nodeName'
kubectl delete pod labflow-heartbeat-labflow-worker
kubectl get pod labflow-heartbeat-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> within the kubelet's scan period (a few tens of seconds) the pod <code>labflow-heartbeat-labflow-worker</code> appears (namespace default because the file declares none), with OWNER <code>Node</code> as the lesson expects (verify on your cluster). After <code>kubectl delete</code> the command reports it deleted but shortly afterwards the pod <strong>comes back</strong> — the kubelet does not stop a static pod merely because its mirror was deleted. <strong>Done when:</strong> you see the pod return after deleting it.</p></div>
<p><strong>B5. The dot and the extension.</strong> Test the two kubelet rules read in section 2:</p>
<pre><code class="language-bash">docker exec labflow-worker sh -c "sed 's/^  name: labflow-heartbeat$/  name: labflow-heartbeat-bak/' /etc/kubernetes/manifests/labflow-heartbeat.yaml &gt; /etc/kubernetes/manifests/labflow-heartbeat.yaml.bak"
docker exec labflow-worker sh -c "sed 's/^  name: labflow-heartbeat$/  name: labflow-heartbeat-dot/' /etc/kubernetes/manifests/labflow-heartbeat.yaml &gt; /etc/kubernetes/manifests/.hidden.yaml"
kubectl get pod | grep heartbeat
docker exec labflow-worker sh -c "rm /etc/kubernetes/manifests/.hidden.yaml /etc/kubernetes/manifests/labflow-heartbeat.yaml.bak /etc/kubernetes/manifests/labflow-heartbeat.yaml"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a scan period there is an extra pod <code>labflow-heartbeat-bak-labflow-worker</code> (the <code>.bak</code> file is still read), but NO pod named <code>…-dot-…</code> (the file starting with a dot is ignored). The final <code>rm</code> cleans all three files; after a while the mirror Pods disappear. <strong>Done when:</strong> you witnessed both rules with your own eyes.</p></div>
<h3>9. For cuongthai.com: one VPS + Compose — how this is done today, and when it is worth it</h3>
<p>cuongthai.com has <strong>one</strong> node, so "one pod per node" means one pod. An agent such as node-exporter or a Docker log collector is just an extra container in Compose (or a systemd service) with a <code>restart</code> policy: you add it to the Compose file, deploy with <code>deploy-nha.sh</code>, done. There is no DaemonSet because there is no "every node"; there is no static pod because systemd/Docker already do "run when the machine boots".</p>
<p>The mechanism becomes worth it when you have <strong>many nodes</strong> and do not want to remember copying the agent to each machine: the second node that joins already has the agent. A static pod only matters when you build the control plane yourself with kubeadm — and then kubeadm writes the files for you.</p>
<h3>10. How it is done at a company</h3>
<ul>
<li><strong>Infrastructure agents live in Git</strong>: the DaemonSets for logging, monitoring, CNI and CSI sit in the cluster-config repo (beside the kubeadm file), changed through merge requests and change requests; a high <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">priority</a> and correct requests keep agents from being evicted before applications.</li>
<li><strong>Updates in waves</strong>: <code>maxUnavailable</code> as a percentage for large clusters, <code>minReadySeconds</code> long enough to catch slow failures, a real readiness probe; try a canary node first (its own label or <code>OnDelete</code>) then widen. Alert when DESIRED differs from the expected node count or when UP-TO-DATE stands still.</li>
<li><strong>Control-plane manifests are sensitive assets</strong>: only root can write <code>/etc/kubernetes/manifests</code>; back up <code>/etc/kubernetes</code> together with etcd (lesson 4.2); never leave a <code>.bak</code> file in the directory. Editing a control-plane manifest goes through a change request because one wrong line loses the apiserver.</li>
<li><strong>Self-hosted clusters at banks/enterprise customers</strong>: the "node NotReady" runbook includes checking the DaemonSet agents; permission to create DaemonSets in system namespaces belongs to a few people, with a logged emergency path.</li>
<li><strong>Managed clusters (EKS/GKE/AKS)</strong>: the provider runs the control plane (no static pods left for you to edit), but agents you add are still your team's DaemonSets; on EKS the VPC CNI network plugin and kube-proxy are also DaemonSets you can see in <code>kube-system</code>. A first-week DevOps intern often meets: "the log agent is missing on the new node" or "why did the agent rollout take all afternoon".</li>
</ul>
<h3>11. Exam-style tasks (practice tasks — not real exam questions)</h3>
<p><strong>Task 1 (suggested 8 minutes).</strong> Create the namespace <code>exam-ds</code>. In it create a DaemonSet <code>exam-agent</code> using <code>busybox:1.36</code>, command <code>sleep 3600</code>, requests <code>cpu: 10m</code> and <code>memory: 16Mi</code>, able to run on the control plane too, with a rolling update of <code>maxUnavailable: 2</code>. Verify: the pod count equals the node count.</p>
<pre><code class="language-bash">kubectl create namespace exam-ds
kubectl -n exam-ds create deployment exam-agent --image=busybox:1.36 --dry-run=client -o yaml &gt; ds.yaml
# edit ds.yaml: kind: DaemonSet; delete replicas, strategy, status; add tolerations, command, resources, updateStrategy
kubectl apply -f ds.yaml
kubectl -n exam-ds get ds exam-agent
kubectl -n exam-ds get pods -o wide</code></pre>
<p>The complete solution is the file <code>exam-ds.yaml</code> (re-read by js-yaml in program 06):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: exam-agent
  namespace: exam-ds
spec:
  selector:
    matchLabels:
      app: exam-agent
  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 2
  template:
    metadata:
      labels:
        app: exam-agent
    spec:
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
      containers:
        - name: agent
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests:
              cpu: 10m
              memory: 16Mi</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get ds</code> shows DESIRED = CURRENT = READY = the number of nodes in the cluster (3 for the kind labflow cluster, because of the control-plane toleration); the NODE column of <code>-o wide</code> includes all three nodes. <strong>Done when:</strong> the pod count equals the node count and <code>kubectl -n exam-ds get ds exam-agent -o yaml</code> shows <code>maxUnavailable: 2</code>.</p></div>
<p><strong>Task 2 (suggested 6 minutes).</strong> On node <code>labflow-worker</code> create a static pod <code>exam-static</code> (<code>busybox:1.36</code>, <code>sleep 3600</code>), confirm the mirror Pod name, then remove it <em>the right way</em>.</p>
<pre><code class="language-bash">kubectl run exam-static --image=busybox:1.36 --dry-run=client -o yaml --command -- sleep 3600 &gt; exam-static.yaml
docker cp exam-static.yaml labflow-worker:/etc/kubernetes/manifests/exam-static.yaml
kubectl get pod exam-static-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/exam-static.yaml
kubectl get pod exam-static-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> in a real exam you <code>ssh</code> to the node instead of <code>docker cp</code>. After step 3 the pod <code>exam-static-labflow-worker</code> is Running; after deleting the file and waiting a scan period the last command says NotFound. Using <code>kubectl delete</code> instead of <code>rm</code> will NOT remove the pod — that is the trap of the task. <strong>Done when:</strong> the pod is gone and does not return.</p></div>
<h3>12. The interviewer will ask</h3>
<ul>
<li><strong>(Intern/fresher) How does a DaemonSet differ from a Deployment? Give an example.</strong> Model answer: a Deployment keeps a <em>number of replicas</em>, a DaemonSet keeps <em>one pod per eligible node</em> — for log agents, monitoring, kube-proxy, CNI. Follow-up: "why is there no <code>replicas</code>?" — the pod count is derived from the node count. Common mistake: saying "like a Deployment but with many replicas".</li>
<li><strong>(Intern/fresher) My DaemonSet pod does not run on the control plane — why?</strong> Model answer: the node has the taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code> and the DaemonSet does not tolerate it by itself; add a toleration. Follow-up: "if I cordon a node, are its DaemonSet pods cleaned up?" — no, because the unschedulable toleration is added automatically; drain needs <code>--ignore-daemonsets</code>. Common mistake: thinking cordon/drain removes DaemonSet pods.</li>
<li><strong>(1–2 years) What is a static pod, and how does kube-apiserver run when no apiserver exists yet?</strong> Model answer: the kubelet reads files in <code>staticPodPath</code> and runs them directly; the apiserver only sees a mirror Pod; deleting the mirror does not stop the real pod, you delete/move the file. Follow-up: "what if a <code>.bak</code> file sits beside it?" — the kubelet does not filter by extension, so that file is read too. Common mistake: believing <code>kubectl delete</code> stops a static pod.</li>
<li><strong>(3+ years) How do you roll a log agent out to 300 nodes safely without it taking a week?</strong> Model answer: a real readiness probe + <code>minReadySeconds</code>; <code>maxUnavailable</code> as a percentage to balance speed and risk; canary a group of nodes first (its own label or OnDelete); alert when UP-TO-DATE stands still; keep <code>rollout undo</code> ready. Follow-up: "what if there is no readiness probe?" — the rollout walks through the whole cluster even though the application is broken. Common mistake: only raising <code>maxUnavailable</code> for speed and dropping the probe.</li>
</ul>
<h3>13. Related knowledge</h3>
<ul>
<li>Static pods, the kubelet and CRI are in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>; taints/tolerations in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; agent priority in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>; drain and DaemonSets in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Deployment rolling updates, probes and PodDisruptionBudget from the application side will be taught in depth in the <a href="/courses/kubernetes">kubernetes</a> course (those lessons are still being written). Monitoring agents with Prometheus: the <a href="/courses/observability-monitoring">observability-monitoring</a> course. The node's systemd: <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">11.1 — systemd units</a>.</li>
</ul>
<h3>🛠 LabFlow project — attached to milestone 7</h3>
<p>Milestone 7 of the "self-managed LabFlow cluster" project is a simulated GPU node using taints/affinity. This lesson's part: add a DaemonSet agent that runs <em>only</em> on the simulated GPU node (nodeSelector + toleration, like <code>gpuprobe</code>) and a log-agent DaemonSet that runs on <em>every</em> node including the control plane. Hand in: the two YAML files and a screenshot of <code>get ds</code>. Grading details are in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run 01, 02, 03, 04 in turn on your machine and compare line by line with the output in the lesson.</li>
<li>Edit <code>nodes.yaml</code>: add the taint <code>dedicated=batch:NoSchedule</code> to <code>w3</code>, rerun 01 — predict first which DaemonSets lose a node (there are 2: <code>logtail</code> and <code>nodemon</code>).</li>
<li>Edit <code>02-cuon-chieu.mjs</code>: change <code>maxUnavailable</code> to <code>"50%"</code> in scenario C, rerun and explain why the failure is worse.</li>
<li>On your kind cluster do B1–B5 (section 8) and Tasks 1–2 (section 11).</li>
</ol><p><strong>Done when:</strong> you can say, with numbers from your own machine: which taint makes <code>logtail</code>'s DESIRED lower than the node count, and which mechanism makes the rollout stall at the first node. For step 2: <code>logtail</code> and <code>nodemon</code> both lose <code>w3</code> (DESIRED of <code>logtail</code> 3 → 2, of <code>nodemon</code> 4 → 3) because no DaemonSet tolerates the <code>dedicated=batch</code> taint; <code>gpuprobe</code> stays at 1 because it never ran on <code>w3</code> (nodeSelector <code>hardware: gpu</code>).</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Static pod</span><span class="v">a pod the kubelet runs directly from a file in staticPodPath, without the scheduler</span></div>
  <div class="kv"><span class="k">Mirror Pod</span><span class="v">the reflection of a static pod on the apiserver so kubectl can see it; deleting it does not stop the real pod</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">the kubelet config field naming the directory of static pod manifests</span></div>
  <div class="kv"><span class="k">DaemonSet</span><span class="v">an API object that keeps exactly one pod on each eligible node</span></div>
  <div class="kv"><span class="k">RollingUpdate</span><span class="v">replacing old pods with new ones in waves, limited by maxUnavailable/maxSurge</span></div>
  <div class="kv"><span class="k">OnDelete</span><span class="v">an update strategy that replaces a pod only when the old one is deleted</span></div>
  <div class="kv"><span class="k">minReadySeconds</span><span class="v">how many seconds a new pod must stay Ready before it counts as available</span></div>
  <div class="kv"><span class="k">Canary node</span><span class="v">a small group of nodes updated first to catch problems before widening</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Two routes to "one pod per node": a static pod (the kubelet reads a file, no apiserver needed) and a DaemonSet (controller + scheduler, managed through kubectl).</li>
<li>The kubelet ignores files starting with a dot, does not filter by extension and does not recurse into subdirectories; a <code>.bak</code> file in the manifests directory is a trap.</li>
<li>Deleting a mirror Pod does not stop a static pod; you must delete or move the file.</li>
<li>A DaemonSet does not tolerate control-plane or GPU taints by itself; a cordoned node still gets its pods; drain needs <code>--ignore-daemonsets</code>.</li>
<li>Rollout time ≈ waves × (start time + minReadySeconds); the readiness probe is the real brake, <code>maxUnavailable</code> only limits speed.</li>
<li>Agents on a multi-node cluster → a DaemonSet kept in Git; static pods are for the control plane and for when no apiserver exists; one VPS + Compose needs neither.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" target="_blank" rel="noopener">
  <span class="lc-ico">👹</span>
  <span class="lc-body"><span class="lc-title">DaemonSet</span><span class="lc-sub">The official page: how the controller creates pods, automatic tolerations, nodeSelector, updates and alternatives.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-daemon/update-daemon-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Perform a Rolling Update on a DaemonSet</span><span class="lc-sub">The official page: updateStrategy, maxUnavailable, maxSurge, minReadySeconds, rollout status.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">The official page: staticPodPath, the mirror Pod, adding/removing a static pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">The official page: why a pod cannot land on a tainted node and how to tolerate it.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The official page: drain, PodDisruptionBudget and --ignore-daemonsets.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards</span><span class="lc-sub">The official page: what the baseline/restricted levels block (hostPath, hostNetwork, privileged).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">The lesson that introduced the control plane, kubelet and nodes at the cluster-user level.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lập lịch</span>
<h2>Muốn mỗi node có đúng một pod thì có hai đường: tự đặt tệp cho kubelet (static pod) hoặc nhờ controller của cụm (DaemonSet) — và chọn sai đường là cách agent log biến mất đúng lúc cần</h2>
<p class="lead">Ba bài trước dạy scheduler chọn <em>một</em> node cho <em>một</em> pod. Bài này đảo câu hỏi: <em>làm sao có đúng một pod trên MỌI node (hoặc một nhóm node)?</em> Học xong bạn phân biệt được pod do kubelet tự dựng từ tệp (static pod) với pod do DaemonSet controller tạo, đọc ra vì sao một agent không chạy trên control plane hay node GPU, chỉnh được tốc độ và độ an toàn khi cập nhật cuốn chiếu (rolling update — thay từng cái một) một DaemonSet, và làm được hai tác vụ kiểu đề thi CKA.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-5-static-daemonset/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-5-static-daemonset/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại, và hai đường nhìn bằng hình ảnh toà nhà</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: control plane ra quyết định, kubelet trên mỗi node chạy pod. Và ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>: kubelet đọc thư mục <code>staticPodPath</code>, mỗi tệp là một static pod, apiserver chỉ thấy bản phản chiếu (mirror Pod). Bài này không giảng lại hai ý đó mà đặt static pod cạnh DaemonSet để bạn biết khi nào dùng cái nào.</p></div>
<p>Hình dung cụm là một toà nhà, mỗi node là một tầng. Bạn muốn <strong>mỗi tầng có một bảo vệ</strong> (agent log, agent giám sát, plugin mạng). Có hai cách:</p>
<ul>
<li><strong>DaemonSet</strong> — bạn nộp đơn ở quầy lễ tân (apiserver): "mỗi tầng phải có một bảo vệ tên X". Tổ trưởng (DaemonSet controller) đi từng tầng, tầng nào đủ điều kiện mà chưa có thì xin người xếp phòng (scheduler) cho một bảo vệ. Thêm tầng mới ⇒ tự có bảo vệ mới. Mọi thứ nằm trong sổ cái (etcd), ai có quyền đều xem được bằng <code>kubectl</code>.</li>
<li><strong>Static pod</strong> — quản lý tầng (kubelet) tự thuê bảo vệ theo tờ giấy dán trong ngăn kéo của tầng đó. Không qua lễ tân, không qua tổ trưởng. Lễ tân chỉ được báo "tầng 3 có một bảo vệ" để ghi sổ (mirror Pod), còn tờ giấy thật vẫn nằm ở tầng 3.</li>
</ul>
<table><thead><tr><th></th><th>Static pod</th><th>DaemonSet</th></tr></thead><tbody>
<tr><td>Ai tạo pod</td><td>kubelet, từ tệp trên đĩa của node</td><td>DaemonSet controller (trong kube-controller-manager) rồi scheduler gán node</td></tr>
<tr><td>Cần apiserver để lên</td><td><strong>Không</strong> — kubelet đọc tệp là chạy</td><td><strong>Có</strong> — controller và scheduler đều nói chuyện qua apiserver</td></tr>
<tr><td>Số pod</td><td>Một pod cho mỗi node mà bạn <em>chép tệp tới</em></td><td>Tự suy ra từ số node đủ điều kiện (không có trường <code>replicas</code>)</td></tr>
<tr><td>Thêm node mới</td><td>Bạn phải chép tệp tới node đó</td><td>Tự có pod</td></tr>
<tr><td>Quản lý bằng kubectl</td><td>Chỉ nhìn được (mirror Pod); không sửa/xoá thật</td><td>Đầy đủ: apply, rollout, rollback, delete</td></tr>
<tr><td>Cập nhật</td><td>Sửa tệp trên từng node (hoặc công cụ như kubeadm làm hộ)</td><td>Cập nhật cuốn chiếu hoặc OnDelete, có theo dõi tiến độ</td></tr>
<tr><td>Dùng cho</td><td>Chính control plane (apiserver, etcd, scheduler, controller-manager)</td><td>Agent trên mọi node: kube-proxy, plugin CNI, log, giám sát</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đường 1</span><span class="lz-t">Static pod</span><span class="lz-d">Bạn ghi tệp vào staticPodPath → kubelet thấy tệp → chạy container → (khi có apiserver) dựng mirror Pod để kubectl nhìn thấy.</span></div>
  <div class="lz-step"><span class="lz-k">Đường 2</span><span class="lz-t">DaemonSet</span><span class="lz-d">Bạn nộp DaemonSet → controller tạo một pod cho mỗi node đủ điều kiện → scheduler gán node → kubelet chạy container.</span></div>
</div>
<h3>2. Static pod: kubelet quét thư mục, và những luật nhỏ hay cắn</h3>
<p>Kubelet nhận thư mục từ trường <code>staticPodPath</code> trong tệp cấu hình của nó (cờ cũ <code>--pod-manifest-path</code> đã bị đánh dấu deprecated — dùng tệp cấu hình). Nó quét thư mục định kỳ rồi tạo hoặc xoá pod khi tệp xuất hiện hoặc biến mất. Trang tài liệu của Kubernetes nói thêm: kubelet bỏ qua tệp bắt đầu bằng dấu chấm. Đọc mã nguồn kubelet (<code>pkg/kubelet/config/file.go</code>, đọc ngày 10/12/2026) cho thấy thêm ba điều: <strong>không lọc theo đuôi tệp</strong> (mọi tệp thường không bắt đầu bằng dấu chấm đều bị thử đọc), <strong>không đi vào thư mục con</strong>, và một tệp lỗi chỉ bị bỏ riêng nó, các tệp khác vẫn chạy.</p>
<p><strong>Tìm thư mục static pod trên một node thật</strong> (câu đề CKA hay hỏi). Kubeadm đặt <code>staticPodPath</code> là <code>/etc/kubernetes/manifests</code> và để kubelet đọc cấu hình ở <code>/var/lib/kubelet/config.yaml</code>. Trên node, bạn <code>ssh</code> vào rồi hỏi thẳng cấu hình:</p>
<pre><code class="language-bash">grep staticPodPath /var/lib/kubelet/config.yaml
# nếu không chắc kubelet đọc tệp nào: xem cờ --config trong tiến trình
ps aux | grep kubelet</code></pre>
<p>Trên cụm dựng bằng kubeadm, dòng đầu in <code>staticPodPath: /etc/kubernetes/manifests</code> (giá trị mặc định của kubeadm; cụm dựng bằng công cụ khác có thể khác, nên luôn đọc từ tệp). Lệnh <code>ps</code> cho thấy đường dẫn sau <code>--config=</code>; nếu thấy cờ cũ <code>--pod-manifest-path</code> thì thư mục nằm ngay trong cờ đó. Còn <code>kubelet-config.yaml</code> trong bài chỉ là tệp mẫu với <code>staticPodPath: manifests</code> (đường dẫn tương đối, để mô phỏng chạy được trên máy bạn) — đừng chép giá trị đó lên node thật. Tìm ra thư mục rồi, <code>ls</code> nó là thấy ngay <code>kube-apiserver.yaml</code>, <code>etcd.yaml</code>, <code>kube-controller-manager.yaml</code>, <code>kube-scheduler.yaml</code>.</p>
<p>Chương trình 03 dưới đây là mô phỏng: nó đọc <code>kubelet-config.yaml</code> để lấy <code>staticPodPath</code>, rồi quét chính thư mục <code>manifests/</code> trong bài — có sẵn một tệp tốt, một tệp sao lưu <code>.yaml.bak</code>, một tệp hoán đổi của vim bắt đầu bằng dấu chấm, một thư mục con, một Deployment gõ nhầm, một tệp thụt lề sai và hai pod cùng chiếm cổng 8443 của node.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/03-static-quet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/ và mã nguồn kubelet file.go
staticPodPath=manifests fileCheckFrequency=20s (node cp1)

.labflow-heartbeat.yaml.swp    BỎ QUA  tên bắt đầu bằng dấu chấm
cu                             BỎ QUA  là thư mục — kubelet không đi vào thư mục con
deployment-nham.yaml           LOẠI    kind=Deployment: kubelet chỉ chạy Pod từ thư mục này
labflow-heartbeat.yaml         NHẬN    Pod labflow-heartbeat (không lọc theo đuôi tệp)
labflow-heartbeat.yaml.bak     NHẬN    Pod labflow-heartbeat (không lọc theo đuôi tệp)
lb-mau-a.yaml                  NHẬN    Pod lb-mau-a (không lọc theo đuôi tệp)
lb-mau-b.yaml                  NHẬN    Pod lb-mau-b (không lọc theo đuôi tệp)
thut-le-hong.yaml              LỖI    không đọc được, chỉ bỏ tệp này: bad indentation of a mapping entry (dòng 8)

Pod kubelet sẽ chạy:
  labflow-heartbeat.yaml         → mirror Pod "labflow-heartbeat-cp1"
  labflow-heartbeat.yaml.bak     → mirror Pod "labflow-heartbeat-cp1"
    ⚠ trùng tên Pod "labflow-heartbeat" với labflow-heartbeat.yaml — hai tệp cùng khai một Pod
  lb-mau-a.yaml                  → mirror Pod "lb-mau-a-cp1"
  lb-mau-b.yaml                  → mirror Pod "lb-mau-b-cp1"
    ⚠ hostNetwork: cổng 8443 đã dùng bởi lb-mau-a.yaml — container sau sẽ lỗi bind</div>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Mô phỏng giữ đúng các luật trên và <strong>bỏ qua</strong>: kéo ảnh, chạy container thật, việc theo dõi tệp bằng sự kiện hệ điều hành (kubelet thật có thể phản ứng nhanh hơn chu kỳ quét), và hậu quả cụ thể khi hai tệp khai trùng tên pod — bài không khẳng định kubelet thật xử lý thế nào, chỉ cảnh báo rằng đó là lỗi chắc chắn rắc rối.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để tệp sao lưu trong thư mục manifests.</strong> Bạn sửa <code>kube-apiserver.yaml</code> và chép bản cũ thành <code>kube-apiserver.yaml.bak</code> ngay cạnh "cho chắc". Kubelet không lọc theo đuôi, nên tệp <code>.bak</code> cũng bị thử đọc như một pod. Luôn cất bản sao lưu <strong>ra ngoài</strong> thư mục (ví dụ <code>/root/backup/</code>). Đây là khuyến nghị của bài này, rút ra từ việc kubelet không lọc đuôi tệp — không phải lời dặn có trong trang tài liệu static pod (trang đó chỉ nói kubelet bỏ qua tệp bắt đầu bằng dấu chấm).</p></div>
<h3>3. Pod gương (mirror Pod): để nhìn, không phải để điều khiển</h3>
<p>Khi apiserver đã có, kubelet tạo cho mỗi static pod một <strong>mirror Pod</strong> để <code>kubectl get pods</code> thấy được. Tên là tên pod nối với tên node: pod <code>labflow-heartbeat</code> trên node <code>labflow-worker</code> hiện ra là <code>labflow-heartbeat-labflow-worker</code>. Nhãn của static pod được chép sang mirror Pod. Và quan trọng nhất: <code>kubectl delete pod</code> lên mirror Pod <strong>không dừng được</strong> static pod thật — tài liệu nói rõ kubelet không xoá static pod khi bạn xoá bản phản chiếu. Muốn dừng, bạn xoá hoặc dời tệp khỏi <code>staticPodPath</code>.</p>
<p>Trong thực tế, cách nhanh nhất để biết một pod đến từ đâu là nhìn <code>ownerReferences</code> của nó. Chương trình 04 đọc bốn Pod <strong>mẫu</strong> do bài tự viết (<code>pods-mau.yaml</code> — không phải xuất từ cụm thật) và phân loại. Annotation <code>kubernetes.io/config.source</code> và <code>kubernetes.io/config.mirror</code> cùng chủ sở hữu kiểu Node là điều bài tự kiểm lại trên cụm kind ở mục 8 chứ không trích từ tài liệu.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/04-nguon-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc 4 Pod MẪU trong pods-mau.yaml, không phải output của kubectl
kube-system/kube-apiserver-cp1       node=cp1 ownerReferences[0].kind=Node        → static pod (mirror Pod do kubelet dựng)
    kubectl delete chỉ xoá bản phản chiếu; muốn dừng thật phải xoá/dời tệp trong staticPodPath của node
kube-system/logtail-x7k2p            node=w1  ownerReferences[0].kind=DaemonSet   → pod của DaemonSet logtail
    xoá pod → controller tạo lại; muốn bỏ hẳn phải sửa/xoá DaemonSet
default/web-6d5f7c9b8-abcde      node=w3  ownerReferences[0].kind=ReplicaSet  → pod của ReplicaSet (thường qua Deployment)
    xoá pod → ReplicaSet tạo lại, có thể ở node khác
default/debug-tay                node=w1  ownerReferences[0].kind=(không có)  → pod trần (không ai giữ)
    xoá là mất hẳn</div>
<p><em>Mô phỏng đọc dữ liệu mẫu — không phải output của kubectl.</em> Lệnh thật để xem chủ sở hữu trên cụm của bạn:</p>
<pre><code class="language-bash">kubectl -n kube-system get pod -o custom-columns='NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].kind'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi dòng có tên pod và cột OWNER. Pod của DaemonSet (như kube-proxy) hiện <code>DaemonSet</code>; mirror Pod của control plane (như kube-apiserver-labflow-control-plane) hiện <code>Node</code>; pod của CoreDNS hiện <code>ReplicaSet</code>. Nếu cột Node không hiện đúng như vậy trên phiên bản của bạn, tin vào cụm của bạn, đừng tin bài. <strong>Đạt khi:</strong> bạn chỉ ra được ít nhất một pod thuộc mỗi kiểu.</p></div>
<h3>4. DaemonSet: controller đi từng node, và ba cách để một node KHÔNG có pod</h3>
<p>DaemonSet không có <code>replicas</code>. Theo trang tài liệu, controller tạo một pod cho mỗi node đủ điều kiện và <strong>ghi vào pod</strong> một <code>nodeAffinity</code> bắt buộc kiểu <code>matchFields</code> trên <code>metadata.name</code> bằng đúng tên node; sau đó scheduler mặc định thường là bên gán <code>nodeName</code>. Vì pod vẫn đi qua scheduler nên nó chịu mọi luật lọc: taint, tài nguyên, port. Một node "không đủ điều kiện" vì một trong ba lý do:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">nodeSelector / affinity không khớp</div><div class="lz-nsub">Template khai <code>nodeSelector: {hardware: gpu}</code> thì chỉ node có nhãn đó có pod. Cách chuẩn để chạy agent trên một <em>nhóm</em> node.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Taint chưa được dung thứ</div><div class="lz-nsub">Control plane và node GPU có taint. DaemonSet <strong>không</strong> tự thêm toleration cho control plane — bạn phải khai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không đủ tài nguyên / trùng cổng</div><div class="lz-nsub">Pod vẫn được tạo nhưng nằm Pending; DaemonSet đếm node đó vào "mong muốn" nhưng không Ready. Đặt request hợp lý cho agent.</div></div></div>
</div>
<p>Ngược lại, controller tự thêm các toleration sau (theo trang DaemonSet): <code>not-ready</code> và <code>unreachable</code> (NoExecute), <code>disk-pressure</code>, <code>memory-pressure</code>, <code>pid-pressure</code>, <code>unschedulable</code> (NoSchedule), và <code>network-unavailable</code> chỉ khi pod dùng <code>hostNetwork</code>. Hệ quả hay làm người ta bất ngờ: <strong>node đã cordon vẫn nhận pod DaemonSet</strong> (nhờ toleration unschedulable), và khi drain bạn phải thêm <code>--ignore-daemonsets</code> — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>. Phần taint/toleration nói chi tiết ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; ở đây chỉ dùng.</p>
<p>Ba DaemonSet trong <code>daemonsets.yaml</code>: <code>logtail</code> (không khai toleration), <code>nodemon</code> (khai toleration control-plane, dùng <code>hostNetwork</code>) và <code>gpuprobe</code> (<code>nodeSelector</code> + toleration cho taint <code>dedicated=gpu</code>). Đây là hai tài liệu đầu:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
  namespace: kube-system
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
        - name: logtail
          image: busybox:1.36
          command: ["sh", "-c", "tail -F /var/log/containers/*.log"]
          volumeMounts:
            - name: varlog
              mountPath: /var/log
              readOnly: true
      volumes:
        - name: varlog
          hostPath:
            path: /var/log</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: nodemon
  namespace: kube-system
spec:
  selector:
    matchLabels:
      app: nodemon
  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
  template:
    metadata:
      labels:
        app: nodemon
    spec:
      hostNetwork: true
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
      containers:
        - name: nodemon
          image: prom/node-exporter:v1.8.2
          ports:
            - containerPort: 9100
              hostPort: 9100</code></pre>
<p>Chương trình 01 đọc <code>nodes.yaml</code> (năm node: một control plane có taint, một node đã cordon, hai worker thường, một node GPU có taint) và hỏi từng DaemonSet "node nào có pod, vì sao":</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/01-ds-dat-pod.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/
Giữ: nodeSelector, taint NoSchedule/NoExecute, toleration tự thêm của DaemonSet, nodeAffinity matchFields metadata.name.
Bỏ qua: tài nguyên còn trống (pod có thể Pending), nodeAffinity do người dùng khai, kéo ảnh, mạng.

== DaemonSet logtail  (nodeSelector: không; toleration tự khai: 0)
  cp1  KHÔNG taint node-role.kubernetes.io/control-plane:NoSchedule chưa được dung thứ
  w1   CÓ    
  w2   CÓ    node đã cordon: taint unschedulable được toleration tự thêm cho qua
  w3   CÓ    
  g1   KHÔNG taint dedicated=gpu:NoSchedule chưa được dung thứ
  status mô phỏng: desiredNumberScheduled=3, tổng node=5

== DaemonSet nodemon  (nodeSelector: không; toleration tự khai: 1)
  cp1  CÓ    
  w1   CÓ    
  w2   CÓ    node đã cordon: taint unschedulable được toleration tự thêm cho qua
  w3   CÓ    
  g1   KHÔNG taint dedicated=gpu:NoSchedule chưa được dung thứ
  status mô phỏng: desiredNumberScheduled=4, tổng node=5

== DaemonSet gpuprobe  (nodeSelector: {"hardware":"gpu"}; toleration tự khai: 1)
  cp1  KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w1   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w2   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  w3   KHÔNG nodeSelector {"hardware":"gpu"} không khớp nhãn node
  g1   CÓ    
  status mô phỏng: desiredNumberScheduled=1, tổng node=5</div>
<div class="out">== Pod mà controller tạo cho node w1: nodeAffinity được GHI VÀO pod (scheduler mặc định rồi gán nodeName)
{
  "spec": {
    "affinity": {
      "nodeAffinity": {
        "requiredDuringSchedulingIgnoredDuringExecution": {
          "nodeSelectorTerms": [
            {
              "matchFields": [
                {
                  "key": "metadata.name",
                  "operator": "In",
                  "values": [
                    "w1"
                  ]
                }
              ]
            }
          ]
        }
      }
    }
  }
}</div>
<div class="out">== Pod ĐANG chạy trên w1, rồi node w1 bị thêm taint dedicated=batch (DaemonSet logtail không dung thứ)
  NoSchedule → pod đang chạy GIỮ NGUYÊN (NoSchedule chỉ chặn pod MỚI)
  NoExecute  → pod bị đuổi khỏi node (NoExecute đuổi pod không dung thứ)</div>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p>Đọc kết quả: <code>logtail</code> chỉ có trên 3 node (cp1 và g1 bị taint chặn) — nghĩa là <strong>log của control plane và node GPU không được thu</strong>, đúng ở chỗ bạn hay cần nhất khi có sự cố. <code>nodemon</code> phủ cả control plane nhờ một dòng toleration. <code>gpuprobe</code> chỉ chạy ở g1. Dòng cuối là chi tiết hay bị quên: thêm taint <em>NoSchedule</em> lên node đang có pod thì pod cũ ở lại; chỉ <em>NoExecute</em> mới đuổi. Mô phỏng này <strong>bỏ qua</strong> tài nguyên còn trống, nodeAffinity do người dùng tự khai và mạng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — DaemonSet "mỗi node một pod" nhưng thiếu pod ở node quan trọng nhất.</strong> Agent log không có toleration thì không chạy ở control plane và node GPU, <code>kubectl get ds</code> vẫn báo DESIRED = CURRENT = READY (vì "mong muốn" chỉ tính node đủ điều kiện). Đừng đối chiếu DESIRED với cảm giác "phải bằng số node": đối chiếu với <code>kubectl get nodes</code> và với <em>taint</em>.</p></div>
<h3>5. Cập nhật cuốn chiếu DaemonSet: ba núm vặn và một lưỡi dao hai lưỡi</h3>
<p>Trường <code>spec.updateStrategy.type</code> có hai giá trị (theo tài liệu): <code>RollingUpdate</code> (mặc định) và <code>OnDelete</code>. Với RollingUpdate, controller thay pod cũ bằng pod mới theo từng đợt, bị giới hạn bởi:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">maxUnavailable (mặc định 1)</span><span class="v">tối đa bao nhiêu node được phép KHÔNG có pod sẵn sàng cùng lúc; số nguyên hoặc phần trăm</span></div>
  <div class="kv"><span class="k">maxSurge (mặc định 0)</span><span class="v">tối đa bao nhiêu node được chạy hai pod (cũ + mới) cùng lúc khi thay</span></div>
  <div class="kv"><span class="k">minReadySeconds (mặc định 0)</span><span class="v">pod mới phải Ready liên tục từng ấy giây mới được tính là sẵn sàng và mới tới lượt node kế</span></div>
  <div class="kv"><span class="k">OnDelete</span><span class="v">sửa template KHÔNG làm gì; node chỉ lên bản mới khi pod cũ bị xoá (bạn xoá, hoặc node có sự cố)</span></div>
</div>
<p>Chương trình 02 là mô phỏng trên đồng hồ ảo (1 bước = 1 giây) với 6 node. Nó giữ giới hạn maxUnavailable/maxSurge/minReadySeconds, thời gian khởi động của pod mới (giả định 10 giây) và ảnh hỏng không bao giờ Ready; nó <strong>bỏ qua</strong> thứ tự chọn node thật (ở đây theo tên node), kéo ảnh, probe thật, và trường hợp cả maxSurge lẫn maxUnavailable cùng khác 0. Ký hiệu: <code>v2…</code> đang khởi động, <code>v2✓</code> sẵn sàng, <code>v2✗</code> ảnh hỏng không lên.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/02-cuon-chieu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/manage-daemon/update-daemon-set/ và https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/

== A. Mặc định (maxUnavailable=1), ảnh tốt
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 11s  w1:v2✓ w2:v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 21s  w1:v2✓ w2:v2✓ w3:v2… w4:v1 w5:v1 w6:v1
   t= 31s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2… w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2… w6:v1
   t= 51s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2…
   t= 61s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 61s</div>
<div class="out">== B. Như A nhưng minReadySeconds=30
   maxUnavailable=1 maxSurge=0 minReadySeconds=30 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 81s  w1:v2✓ w2:v2✓ w3:v2… w4:v1 w5:v1 w6:v1
   t=121s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2… w5:v1 w6:v1
   t=161s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2… w6:v1
   t=201s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2…
   t=241s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 241s</div>
<p>Hai kịch bản đầu cho thấy <strong>thời gian = số đợt × (khởi động + minReadySeconds)</strong>: thêm 30 giây <code>minReadySeconds</code> kéo 61 giây thành 241 giây. Đó là cái giá của sự an toàn: pod mới phải sống ổn 30 giây trước khi đụng node kế. Giờ xem điều gì xảy ra khi ảnh mới hỏng:</p>
<div class="out">== C. Ảnh hỏng, maxUnavailable=1
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2✗ w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=1, node vẫn chạy bản cũ=5

== D. Ảnh hỏng, maxUnavailable="100%"
   maxUnavailable=100% maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v2✗ w2:v2✗ w3:v2✗ w4:v2✗ w5:v2✗ w6:v2✗
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=6, node vẫn chạy bản cũ=0

== E. Ảnh hỏng, maxUnavailable=0 + maxSurge=1
   maxUnavailable=0 maxSurge=1 minReadySeconds=0 khởi động=10s ảnh mới HỎNG (không bao giờ Ready)
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v1+v2✗ w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   → KẸT sau 400s ảo: cập nhật xong 0/6 node, node KHÔNG phục vụ=0, node vẫn chạy bản cũ=6</div>
<p>Kịch bản C: với mặc định <code>maxUnavailable=1</code>, rollout <strong>dừng ngay ở node đầu tiên</strong> — 5 node vẫn chạy bản cũ, chỉ 1 node mất agent. Kịch bản D (<code>"100%"</code>): cả 6 node đổi cùng lúc và cả 6 mất agent. Kịch bản E (<code>maxUnavailable=0, maxSurge=1</code>): pod mới hỏng chạy <em>cạnh</em> pod cũ nên <strong>không node nào mất agent</strong> — phải trả giá bằng việc tạm chạy hai pod trên một node (cẩn thận với agent dùng <code>hostPort</code> hay độc chiếm một tài nguyên của node; bài không khẳng định luật cụ thể — đọc trang update-daemon-set trước khi bật maxSurge).</p>
<div class="out">== F. Ảnh tốt, maxUnavailable=0 + maxSurge=1
   maxUnavailable=0 maxSurge=1 minReadySeconds=0 khởi động=10s ảnh mới tốt
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  1s  w1:v1+v2… w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t= 11s  w1:v2✓ w2:v1+v2… w3:v1 w4:v1 w5:v1 w6:v1
   t= 21s  w1:v2✓ w2:v2✓ w3:v1+v2… w4:v1 w5:v1 w6:v1
   t= 31s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v1+v2… w5:v1 w6:v1
   t= 41s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v1+v2… w6:v1
   t= 51s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v1+v2…
   t= 61s  w1:v2✓ w2:v2✓ w3:v2✓ w4:v2✓ w5:v2✓ w6:v2✓
   → xong sau 61s</div>
<div class="out">== G. OnDelete: sửa template xong KHÔNG có gì xảy ra; chỉ node có pod bị xoá tay (w3) mới lên bản mới
   maxUnavailable=1 maxSurge=0 minReadySeconds=0 khởi động=10s ảnh mới tốt strategy=OnDelete
   t=  0s  w1:v1 w2:v1 w3:v1 w4:v1 w5:v1 w6:v1
   t=  5s  w1:v1 w2:v1 w3:v2… w4:v1 w5:v1 w6:v1
   t= 15s  w1:v1 w2:v1 w3:v2✓ w4:v1 w5:v1 w6:v1
   → DỪNG (OnDelete không tự cập nhật) sau 400s ảo: cập nhật xong 1/6 node, node KHÔNG phục vụ=0, node vẫn chạy bản cũ=5

== Tự tính lại (giả định của bài, không phải đo): thời gian ≈ (số node ÷ maxUnavailable) × (khởi động + minReadySeconds)
     6 node, maxUnavailable= 1, khởi động 10s + minReady 30s → 240s ≈ 4 phút
   200 node, maxUnavailable= 1, khởi động 10s + minReady 30s → 8000s ≈ 133 phút
   200 node, maxUnavailable=10, khởi động 10s + minReady 30s → 800s ≈ 13 phút</div>
<p>Hai điểm cuối: (1) kịch bản G — <code>OnDelete</code> không tự làm gì, chỉ node có pod bị xoá mới lên bản mới (hữu ích để thử một <em>node canary</em> trước, nguy hiểm khi bạn quên và cụm chạy lẫn hai phiên bản mãi). (2) Phép tính cuối là <strong>ước lượng với giả định của bài</strong> (10 giây khởi động, 30 giây minReady, số đợt = số node ÷ maxUnavailable): trên 200 node với mặc định, 8000 giây ≈ 133 phút; nâng <code>maxUnavailable</code> lên 10 còn khoảng 13 phút. Bạn tự thay số của mình vào công thức.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ảnh hỏng nhưng rollout vẫn chạy tiếp".</strong> Mô phỏng coi ảnh hỏng là "không bao giờ Ready" nên rollout dừng. Nhưng nếu pod của bạn <strong>không có readiness probe</strong>, Kubernetes coi nó Ready ngay khi container chạy — ứng dụng bên trong hỏng nhưng cuốn chiếu vẫn đi tiếp qua cả 200 node. Hàng rào an toàn của cuốn chiếu chính là readiness probe cộng <code>minReadySeconds</code>; thiếu chúng thì <code>maxUnavailable</code> chỉ giới hạn <em>tốc độ</em> chứ không chặn được cái hỏng.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa template</span><span class="lz-d">Đổi ảnh/cấu hình: controller tạo bản sửa (revision) mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn đợt</span><span class="lz-d">Còn bao nhiêu chỗ trong maxUnavailable (hoặc maxSurge)? Chọn từng ấy node.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thay pod</span><span class="lz-d">Xoá pod cũ (hoặc chạy cạnh nếu surge), tạo pod mới ở đúng node.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chờ sẵn sàng</span><span class="lz-d">Pod mới qua readiness + minReadySeconds thì mới tính là sẵn sàng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lặp hoặc kẹt</span><span class="lz-d">Còn chỗ thì tới đợt kế; pod mới không lên thì rollout đứng yên — đó là phanh an toàn.</span></div>
</div>
<h3>6. Chọn đường nào: bảng quyết định, và vì sao kubeadm dùng cả hai</h3>
<p>Một cụm kubeadm là ví dụ sống cho cả hai đường. Theo bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>, bốn thành phần control plane (etcd, kube-apiserver, kube-controller-manager, kube-scheduler) là <strong>static pod</strong> vì chúng phải lên được khi chưa có apiserver. Còn <strong>kube-proxy</strong> và <strong>plugin CNI</strong> như Calico (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>) là <strong>DaemonSet</strong> — chúng cần chạy ở mọi node và cần cập nhật tiện lợi. Khi bạn nâng cấp, kubeadm ghi lại manifest static pod của control plane trên từng node control plane, còn add-on như kube-proxy được cập nhật như các đối tượng API (xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cần chạy khi CHƯA có apiserver?</span><span class="lz-v">Có → static pod (chỉ lựa chọn khả thi). Không → xuống dưới.</span></div>
  <div class="lz-layer"><span class="lz-k">Cần chạy trên mọi node và tự theo node mới?</span><span class="lz-v">Có → DaemonSet. Một node duy nhất cố định → static pod hoặc Deployment + nodeSelector.</span></div>
  <div class="lz-layer"><span class="lz-k">Cần rollout có tiến độ, quay lui, quản bằng kubectl/GitOps?</span><span class="lz-v">Có → DaemonSet. Bạn muốn công cụ cấu hình máy (Ansible…) lo → static pod.</span></div>
  <div class="lz-layer"><span class="lz-k">Quy mô và vận hành</span><span class="lz-v">Nhiều node, nhiều đội → DaemonSet trong Git. Vài node, bạn kiểm soát từng máy → static pod chấp nhận được.</span></div>
</div>
<p>Trang DaemonSet còn nhắc: static pod không quản lý được bằng kubectl hay client API khác và không phụ thuộc apiserver — hợp cho bước khởi tạo cụm — và nói rằng static pod "có thể bị loại bỏ trong tương lai"; vì vậy với agent thường ngày, hãy mặc định chọn DaemonSet.</p>
<h3>7. Sự cố và góc kẻ xấu: khi "mỗi node một pod" bị hiểu sai</h3>
<ul>
<li><strong>Chọn node theo nhãn đã đổi tên.</strong> Reddit "Pi-Day" 14/03/2023: khi nâng cụm 1.23 → 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn và một cấu hình Calico chọn node theo nhãn đó đã chọn nhầm — theo mức SU-THAT của khoá, chi tiết xem k8s.af. Bài học cho DaemonSet: <code>nodeSelector</code>/toleration theo nhãn hoặc taint của control plane là phụ thuộc vào <em>tên nhãn của phiên bản</em>; sau mỗi lần nâng cấp, so lại DESIRED của từng DaemonSet với số node bạn kỳ vọng. (Kể lại ngắn; câu chuyện đầy đủ ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>.)</li>
<li><strong>Ảnh hỏng đi khắp nơi — sự cố thật của cuongthai.com, tương đồng không trùng.</strong> 18/08/2026, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút. Trên một VPS + Compose, "tráo" là thay ngay tất cả. DaemonSet cho bạn cơ chế mà script tráo không có: <strong>rollout dừng ở node đầu</strong> khi pod mới không Ready (kịch bản C), với điều kiện bạn có readiness probe. Trên cụm tự quản trị: cơ chế chặn được ảnh hỏng <em>có probe</em>; cơ chế không chặn được ảnh hỏng <em>có probe sai</em> hoặc <code>maxUnavailable</code> quá lớn.</li>
<li><strong>Góc kẻ xấu: DaemonSet là cách rẻ nhất để chạy mã trên MỌI node.</strong> Ai có quyền tạo DaemonSet (hoặc ghi tệp vào thư mục static pod của một node) với <code>hostPath</code>, <code>privileged</code> hay <code>hostNetwork</code> có thể đọc dữ liệu của mọi pod trên node, thậm chí cả control plane nếu khai toleration. Phòng: RBAC chỉ cho đội nền tảng tạo DaemonSet ở namespace hệ thống; Pod Security Standards chặn host namespace, privileged và hostPath ở các mức chuẩn (đọc bảng trang chính thức); quyền ghi <code>/etc/kubernetes/manifests</code> chỉ thuộc root — ghi vào đó là quyền chạy mã trên control plane.</li>
</ul>
<p>Danh mục sự cố do chính các đội kể lại: <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — tìm "daemonset", "upgrade".</p>
<h3>8. Chạy thử từng bước</h3>
<h4>Phần A — trên máy soạn (chạy thật / mô phỏng, có output ở trên)</h4>
<p>Bạn đã thấy 01–04. Hai chương trình còn lại: 05 chạy <strong>kubectl client thật</strong> (v1.34.1, không cần cụm) để sinh Deployment rồi đổi thành DaemonSet — mẹo cần khi gõ đề thi vì <code>kubectl create</code> <strong>không có</strong> lệnh con <code>daemonset</code> (output dưới đây chứng minh danh sách lệnh con của máy soạn); 06 đọc lại mọi tệp YAML của bài bằng js-yaml.</p>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/05-kubectl.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl create --help | các lệnh con (có daemonset không?)
clusterrole clusterrolebinding configmap cronjob deployment ingress job namespace poddisruptionbudget priorityclass quota role rolebinding secret service serviceaccount token
có "daemonset" trong danh sách? false</div>
<p>Phần sinh YAML của <code>kubectl create deployment</code> và kết quả sau khi đổi thành DaemonSet (đoạn bài tự biến đổi bằng chương trình, ghi ra <code>ds-tu-deployment.yaml</code>):</p>
<div class="out">$ kubectl create deployment logtail --image=busybox:1.36 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: logtail
  name: logtail
spec:
  replicas: 1
  selector:
    matchLabels:
      app: logtail
  strategy: {}
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
      - image: busybox:1.36
        name: busybox
        resources: {}
status: {}</div>
<div class="out"># Sau khi: đổi kind, bỏ replicas/strategy/status, thêm toleration + command  (ghi ra ds-tu-deployment.yaml)
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
  namespace: kube-system
  labels:
    app: logtail
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      containers:
        - image: busybox:1.36
          name: busybox
          resources: {}
          command:
            - sh
            - '-c'
            - tail -F /var/log/containers/*.log
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule

Đọc lại bằng js-yaml: DaemonSet/logtail namespace=kube-system</div>
<pre><code class="language-bash">node chay/cka-7-5-static-daemonset/06-doc-yaml.mjs</code></pre>
<div class="out">nodes.yaml: Node/cp1, Node/w1, Node/w2, Node/w3, Node/g1
daemonsets.yaml: DaemonSet/logtail, DaemonSet/nodemon, DaemonSet/gpuprobe
ds-tu-deployment.yaml: DaemonSet/logtail
exam-ds.yaml: DaemonSet/exam-agent
kubelet-config.yaml: KubeletConfiguration/-
pods-mau.yaml: Pod/kube-apiserver-cp1, Pod/logtail-x7k2p, Pod/web-6d5f7c9b8-abcde, Pod/debug-tay
manifests/labflow-heartbeat.yaml: Pod/labflow-heartbeat
manifests/lb-mau-a.yaml: Pod/lb-mau-a
manifests/lb-mau-b.yaml: Pod/lb-mau-b
manifests/deployment-nham.yaml: Deployment/web-nham</div>
<h4>Phần B — trên cụm kind <code>labflow</code> của bạn (dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>; 1 control plane + 2 worker)</h4>
<p><strong>B1. DaemonSet.</strong> Lưu ba tài liệu của <code>daemonsets.yaml</code> (chép từ thư mục bài) rồi:</p>
<pre><code class="language-bash">kubectl apply -f daemonsets.yaml
kubectl -n kube-system get ds logtail nodemon gpuprobe
kubectl -n kube-system get pods -l app=nodemon -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bảng <code>get ds</code> có các cột DESIRED, CURRENT, READY, UP-TO-DATE, AVAILABLE và NODE SELECTOR. Theo mô phỏng (kind có control plane mang taint mặc định và hai worker): <code>logtail</code> DESIRED = 2 (hai worker), <code>nodemon</code> DESIRED = 3 (có cả control plane nhờ toleration), <code>gpuprobe</code> DESIRED = 0 vì chưa node nào có nhãn <code>hardware=gpu</code> (cột NODE SELECTOR hiện <code>hardware=gpu</code>). Cột NODE của <code>-o wide</code> cho thấy mỗi node đúng một pod nodemon. Nếu <code>logtail</code> bị CrashLoopBackOff, xem <code>kubectl -n kube-system logs</code> của pod đó. <strong>Đạt khi:</strong> bạn giải thích được từng con số DESIRED bằng taint hoặc nodeSelector.</p></div>
<p><strong>B2. Ép gpuprobe chạy.</strong> Gắn nhãn cho một worker, rồi gỡ nhãn:</p>
<pre><code class="language-bash">kubectl label node labflow-worker hardware=gpu
kubectl -n kube-system get pods -l app=gpuprobe -o wide
kubectl label node labflow-worker hardware-</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngay sau khi gắn nhãn, controller tạo một pod <code>gpuprobe</code> trên <code>labflow-worker</code> (DESIRED chuyển từ 0 lên 1). Gỡ nhãn thì pod đó bị xoá — DaemonSet tự theo nhãn của node, bạn không cần sửa gì. <strong>Đạt khi:</strong> bạn thấy pod xuất hiện rồi biến mất theo nhãn.</p></div>
<p><strong>B3. Cuốn chiếu và kẹt.</strong> Đổi ảnh sang một tag không tồn tại để thấy phanh an toàn, rồi quay lui:</p>
<pre><code class="language-bash">kubectl -n kube-system set image ds/nodemon nodemon=prom/node-exporter:v0.0.0-khong-co
kubectl -n kube-system rollout status ds/nodemon --timeout=60s
kubectl -n kube-system get pods -l app=nodemon
kubectl -n kube-system rollout undo ds/nodemon
kubectl -n kube-system rollout status ds/nodemon</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>rollout status</code> đầu chờ rồi hết thời gian (60 giây) vì không đủ pod mới lên; <code>get pods</code> cho thấy một pod ở trạng thái lỗi kéo ảnh (ErrImagePull hoặc ImagePullBackOff) và các pod còn lại vẫn Running bản cũ — đúng kịch bản C. <code>rollout undo</code> rồi <code>rollout status</code> báo đã rollout xong. Số pod lỗi nhiều hơn một là dấu hiệu bạn đã đổi <code>maxUnavailable</code>. <strong>Đạt khi:</strong> chỉ một node bị ảnh hưởng và quay lui đưa nó về trạng thái tốt.</p></div>
<p><strong>B4. Static pod trên worker.</strong> Chép <code>manifests/labflow-heartbeat.yaml</code> vào thư mục static pod của node kind (node kind là container Docker nên dùng <code>docker exec</code>):</p>
<pre><code class="language-bash">docker exec -i labflow-worker sh -c 'cat &gt; /etc/kubernetes/manifests/labflow-heartbeat.yaml' &lt; labflow-heartbeat.yaml
kubectl get pod -o custom-columns='NAME:.metadata.name,OWNER:.metadata.ownerReferences[0].kind,NODE:.spec.nodeName'
kubectl delete pod labflow-heartbeat-labflow-worker
kubectl get pod labflow-heartbeat-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong vòng chu kỳ quét của kubelet (vài chục giây) xuất hiện pod <code>labflow-heartbeat-labflow-worker</code> (namespace default vì tệp không khai namespace), cột OWNER là <code>Node</code> theo nhận xét của bài (kiểm trên cụm của bạn). Sau <code>kubectl delete</code>, lệnh báo đã xoá nhưng một lúc sau pod <strong>xuất hiện lại</strong> — kubelet không dừng static pod chỉ vì bản phản chiếu bị xoá. <strong>Đạt khi:</strong> bạn thấy pod quay lại sau khi xoá.</p></div>
<p><strong>B5. Dấu chấm và đuôi tệp.</strong> Thử hai luật của kubelet đã đọc ở mục 2:</p>
<pre><code class="language-bash">docker exec labflow-worker sh -c "sed 's/^  name: labflow-heartbeat$/  name: labflow-heartbeat-bak/' /etc/kubernetes/manifests/labflow-heartbeat.yaml &gt; /etc/kubernetes/manifests/labflow-heartbeat.yaml.bak"
docker exec labflow-worker sh -c "sed 's/^  name: labflow-heartbeat$/  name: labflow-heartbeat-dot/' /etc/kubernetes/manifests/labflow-heartbeat.yaml &gt; /etc/kubernetes/manifests/.hidden.yaml"
kubectl get pod | grep heartbeat
docker exec labflow-worker sh -c "rm /etc/kubernetes/manifests/.hidden.yaml /etc/kubernetes/manifests/labflow-heartbeat.yaml.bak /etc/kubernetes/manifests/labflow-heartbeat.yaml"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau chu kỳ quét có thêm pod <code>labflow-heartbeat-bak-labflow-worker</code> (tệp <code>.bak</code> vẫn bị đọc), nhưng KHÔNG có pod nào tên <code>…-dot-…</code> (tệp bắt đầu bằng dấu chấm bị bỏ qua). Lệnh <code>rm</code> cuối dọn cả ba tệp; sau một lúc các mirror Pod biến mất. <strong>Đạt khi:</strong> bạn chứng kiến cả hai luật bằng mắt mình.</p></div>
<h3>9. Với cuongthai.com: một VPS + Compose thì việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com có <strong>một</strong> node, nên "mỗi node một pod" chỉ có một pod. Agent như node-exporter hay thu log của Docker ở đó là một container thêm trong Compose (hoặc một dịch vụ systemd) với <code>restart</code> đặt sẵn: bạn thêm vào tệp Compose, deploy bằng <code>deploy-nha.sh</code>, xong. Không có DaemonSet vì không có "mọi node"; không có static pod vì systemd/Docker đã làm đúng việc "chạy khi máy bật".</p>
<p>Cơ chế này bắt đầu đáng dùng khi bạn có <strong>nhiều node</strong> và không muốn nhớ chép agent tới từng máy: node thứ hai vào cụm là có agent ngay. Còn static pod chỉ đáng bận tâm khi bạn tự dựng control plane bằng kubeadm — và khi đó kubeadm tự ghi tệp cho bạn.</p>
<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Agent hạ tầng ở trong Git</strong>: DaemonSet của log, giám sát, CNI, CSI nằm trong repo cấu hình cụm (cùng tệp kubeadm), thay đổi qua merge request và change request; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">priority</a> cao và request đặt đúng để agent không bị đuổi trước ứng dụng.</li>
<li><strong>Cập nhật theo đợt</strong>: đặt <code>maxUnavailable</code> theo phần trăm cho cụm lớn, <code>minReadySeconds</code> đủ để bắt lỗi chậm, readiness probe thật; thử trước ở một node canary (nhãn riêng hoặc <code>OnDelete</code>) rồi mới mở rộng. Cảnh báo khi DESIRED khác số node kỳ vọng hoặc khi UP-TO-DATE đứng yên.</li>
<li><strong>Manifest control plane là tài sản nhạy cảm</strong>: chỉ root ghi được <code>/etc/kubernetes/manifests</code>; sao lưu <code>/etc/kubernetes</code> cùng etcd (bài 4.2); không bao giờ để tệp <code>.bak</code> trong thư mục. Sửa manifest control plane đi qua change request vì sai một dòng là mất apiserver.</li>
<li><strong>Cụm tự host ở ngân hàng/khách doanh nghiệp</strong>: runbook "node NotReady" gồm kiểm agent DaemonSet; quyền tạo DaemonSet ở namespace hệ thống chỉ vài người, lối vào khẩn cấp có ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS)</strong>: nhà cung cấp lo control plane (không còn static pod để bạn sửa), nhưng agent bạn tự thêm vẫn là DaemonSet của đội bạn; trên EKS, plugin mạng VPC CNI và kube-proxy cũng là DaemonSet bạn nhìn thấy trong <code>kube-system</code>. Intern DevOps tuần đầu thường gặp: "agent log không có trên node mới" hoặc "vì sao rollout agent mất cả buổi".</li>
</ul>
<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ 1 (gợi ý 8 phút).</strong> Tạo namespace <code>exam-ds</code>. Trong đó tạo DaemonSet <code>exam-agent</code> dùng <code>busybox:1.36</code>, lệnh <code>sleep 3600</code>, request <code>cpu: 10m</code> và <code>memory: 16Mi</code>, chạy được cả trên control plane, cập nhật cuốn chiếu với <code>maxUnavailable: 2</code>. Kiểm: số pod bằng số node.</p>
<pre><code class="language-bash">kubectl create namespace exam-ds
kubectl -n exam-ds create deployment exam-agent --image=busybox:1.36 --dry-run=client -o yaml &gt; ds.yaml
# sửa ds.yaml: kind: DaemonSet; xoá replicas, strategy, status; thêm tolerations, command, resources, updateStrategy
kubectl apply -f ds.yaml
kubectl -n exam-ds get ds exam-agent
kubectl -n exam-ds get pods -o wide</code></pre>
<p>Lời giải hoàn chỉnh là tệp <code>exam-ds.yaml</code> (đã được js-yaml đọc lại ở chương trình 06):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: exam-agent
  namespace: exam-ds
spec:
  selector:
    matchLabels:
      app: exam-agent
  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 2
  template:
    metadata:
      labels:
        app: exam-agent
    spec:
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
      containers:
        - name: agent
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests:
              cpu: 10m
              memory: 16Mi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get ds</code> cho DESIRED = CURRENT = READY = số node của cụm (với kind labflow là 3, vì có toleration control-plane); cột NODE của <code>-o wide</code> có mặt cả ba node. <strong>Đạt khi:</strong> số pod bằng số node và <code>kubectl -n exam-ds get ds exam-agent -o yaml</code> hiện <code>maxUnavailable: 2</code>.</p></div>
<p><strong>Tác vụ 2 (gợi ý 6 phút).</strong> Trên node <code>labflow-worker</code> tạo static pod <code>exam-static</code> (<code>busybox:1.36</code>, <code>sleep 3600</code>), xác nhận tên mirror Pod, rồi gỡ nó <em>đúng cách</em>.</p>
<pre><code class="language-bash">kubectl run exam-static --image=busybox:1.36 --dry-run=client -o yaml --command -- sleep 3600 &gt; exam-static.yaml
docker cp exam-static.yaml labflow-worker:/etc/kubernetes/manifests/exam-static.yaml
kubectl get pod exam-static-labflow-worker
docker exec labflow-worker rm /etc/kubernetes/manifests/exam-static.yaml
kubectl get pod exam-static-labflow-worker</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trên kỳ thi thật bạn <code>ssh</code> vào node thay cho <code>docker cp</code>. Sau bước 3 thấy pod tên <code>exam-static-labflow-worker</code> Running; sau khi xoá tệp và chờ một chu kỳ quét, lệnh cuối báo NotFound. Dùng <code>kubectl delete</code> thay cho <code>rm</code> sẽ KHÔNG gỡ được pod — đó là cái bẫy của đề. <strong>Đạt khi:</strong> pod biến mất và không quay lại.</p></div>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/fresher) DaemonSet khác Deployment ở đâu, cho ví dụ?</strong> Mẫu: Deployment giữ <em>số bản sao</em>, DaemonSet giữ <em>một pod mỗi node đủ điều kiện</em> — dùng cho agent log, giám sát, kube-proxy, CNI. Đào sâu: "vì sao không có <code>replicas</code>?" — số pod suy ra từ số node. Lỗi hay gặp: nói "giống Deployment nhưng nhiều replica".</li>
<li><strong>(Intern/fresher) Pod DaemonSet của em không chạy trên control plane, vì sao?</strong> Mẫu: node có taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code> và DaemonSet không tự dung thứ; thêm toleration. Đào sâu: "cordon một node thì pod DaemonSet có bị dọn không?" — không, vì toleration unschedulable tự thêm; drain cần <code>--ignore-daemonsets</code>. Lỗi hay gặp: nghĩ cordon/drain xoá được pod DaemonSet.</li>
<li><strong>(1–2 năm) Static pod là gì, và kube-apiserver chạy thế nào khi chưa có apiserver?</strong> Mẫu: kubelet đọc tệp trong <code>staticPodPath</code> và chạy trực tiếp; apiserver chỉ thấy mirror Pod; xoá mirror không dừng pod thật, phải xoá/dời tệp. Đào sâu: "tệp <code>.bak</code> để cạnh thì sao?" — kubelet không lọc theo đuôi, tệp đó cũng bị đọc. Lỗi hay gặp: tưởng <code>kubectl delete</code> dừng được static pod.</li>
<li><strong>(3+ năm) Rollout agent log lên 300 node thế nào cho an toàn mà không mất cả tuần?</strong> Mẫu: readiness probe thật + <code>minReadySeconds</code>; <code>maxUnavailable</code> theo phần trăm cân giữa tốc độ và rủi ro; canary một nhóm node trước (nhãn riêng hoặc OnDelete); cảnh báo khi UP-TO-DATE đứng yên; sẵn lệnh <code>rollout undo</code>. Đào sâu: "nếu không có readiness probe?" — rollout sẽ đi qua cả cụm dù ứng dụng hỏng. Lỗi hay gặp: chỉ tăng <code>maxUnavailable</code> cho nhanh mà bỏ probe.</li>
</ul>
<h3>13. Kiến thức liên quan</h3>
<ul>
<li>Static pod, kubelet và CRI ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">1.5</a>; taint/toleration ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; priority của agent ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>; drain và DaemonSet ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>.</li>
<li>Cập nhật cuốn chiếu của Deployment, probe và PodDisruptionBudget bên phía ứng dụng sẽ học kỹ ở khoá <a href="/courses/kubernetes">kubernetes</a> (các bài đó đang soạn). Giám sát agent bằng Prometheus: khoá <a href="/courses/observability-monitoring">observability-monitoring</a>. Systemd của node: <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">11.1 — Unit của systemd</a>.</li>
</ul>
<h3>🛠 Dự án LabFlow — gắn vào mốc 7</h3>
<p>Mốc 7 của dự án "Cụm LabFlow tự quản trị" là node GPU giả lập bằng taint/affinity. Phần của bài này: thêm một DaemonSet agent chạy <em>chỉ</em> trên node GPU giả lập (nodeSelector + toleration, như <code>gpuprobe</code>) và một DaemonSet agent log chạy trên <em>mọi</em> node kể cả control plane. Nộp: hai tệp YAML và ảnh chụp <code>get ds</code>. Chi tiết chấm điểm ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">7.6</a>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lần lượt 01, 02, 03, 04 trên máy bạn và đối chiếu từng dòng với phần output trong bài.</li>
<li>Sửa <code>nodes.yaml</code>: thêm taint <code>dedicated=batch:NoSchedule</code> lên <code>w3</code>, chạy lại 01 — dự đoán trước những DaemonSet nào mất node (có 2: <code>logtail</code> và <code>nodemon</code>).</li>
<li>Sửa <code>02-cuon-chieu.mjs</code>: đổi <code>maxUnavailable</code> thành <code>"50%"</code> trong kịch bản C, chạy lại và giải thích vì sao kịch bản hỏng nặng hơn.</li>
<li>Trên cụm kind của bạn làm B1–B5 (mục 8) và Tác vụ 1–2 (mục 11).</li>
</ol><p><strong>Đạt khi:</strong> bạn nói được, kèm số liệu từ chính máy bạn: DESIRED của <code>logtail</code> thấp hơn số node vì taint nào, và rollout kẹt ở node đầu vì cơ chế nào. Với bước 2: <code>logtail</code> và <code>nodemon</code> đều mất <code>w3</code> (DESIRED của <code>logtail</code> 3 → 2, của <code>nodemon</code> 4 → 3) vì không DaemonSet nào dung thứ taint <code>dedicated=batch</code>; <code>gpuprobe</code> giữ nguyên 1 vì vốn không chạy ở <code>w3</code> (nodeSelector <code>hardware: gpu</code>).</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">pod do kubelet chạy trực tiếp từ tệp trong staticPodPath, không qua scheduler</span></div>
  <div class="kv"><span class="k">Mirror Pod (pod gương)</span><span class="v">bản phản chiếu static pod trên apiserver để kubectl nhìn thấy; xoá nó không dừng pod thật</span></div>
  <div class="kv"><span class="k">staticPodPath</span><span class="v">trường trong cấu hình kubelet chỉ thư mục chứa manifest static pod</span></div>
  <div class="kv"><span class="k">DaemonSet (bộ điều khiển một pod mỗi node)</span><span class="v">đối tượng API giữ đúng một pod trên mỗi node đủ điều kiện</span></div>
  <div class="kv"><span class="k">RollingUpdate (cập nhật cuốn chiếu)</span><span class="v">thay pod cũ bằng pod mới theo từng đợt, giới hạn bởi maxUnavailable/maxSurge</span></div>
  <div class="kv"><span class="k">OnDelete</span><span class="v">chiến lược cập nhật chỉ thay pod khi pod cũ bị xoá</span></div>
  <div class="kv"><span class="k">minReadySeconds</span><span class="v">số giây pod mới phải Ready liên tục trước khi được tính là sẵn sàng</span></div>
  <div class="kv"><span class="k">Canary node (node thử nghiệm)</span><span class="v">một nhóm nhỏ node được cập nhật trước để bắt lỗi trước khi mở rộng</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Hai đường cho "mỗi node một pod": static pod (kubelet đọc tệp, không cần apiserver) và DaemonSet (controller + scheduler, quản qua kubectl).</li>
<li>Kubelet bỏ qua tệp bắt đầu bằng dấu chấm, không lọc theo đuôi, không đi vào thư mục con; tệp <code>.bak</code> trong thư mục manifests là bẫy.</li>
<li>Xoá mirror Pod không dừng static pod; muốn dừng phải xoá/dời tệp.</li>
<li>DaemonSet không tự dung thứ taint của control plane hay node GPU; node đã cordon vẫn nhận pod; khi drain cần <code>--ignore-daemonsets</code>.</li>
<li>Thời gian cuốn chiếu ≈ số đợt × (khởi động + minReadySeconds); readiness probe là phanh thật, <code>maxUnavailable</code> chỉ giới hạn tốc độ.</li>
<li>Agent trên cụm nhiều node → DaemonSet trong Git; static pod dành cho control plane và khi chưa có apiserver; một VPS + Compose chưa cần cả hai.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" target="_blank" rel="noopener">
  <span class="lc-ico">👹</span>
  <span class="lc-body"><span class="lc-title">DaemonSet</span><span class="lc-sub">Trang chính thức: cách controller tạo pod, toleration tự thêm, nodeSelector, cập nhật và các lựa chọn thay thế.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-daemon/update-daemon-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Perform a Rolling Update on a DaemonSet</span><span class="lc-sub">Trang chính thức: updateStrategy, maxUnavailable, maxSurge, minReadySeconds, rollout status.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Create static Pods</span><span class="lc-sub">Trang chính thức: staticPodPath, mirror Pod, cách thêm/gỡ static pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Trang chính thức: vì sao pod không lên node có taint và cách dung thứ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Trang chính thức: drain, PodDisruptionBudget và --ignore-daemonsets.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Pod Security Standards</span><span class="lc-sub">Trang chính thức: những gì mức baseline/restricted chặn (hostPath, hostNetwork, privileged).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do các đội tự kể lại.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Bài giới thiệu control plane, kubelet và node ở mức người dùng cụm.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7: The scheduling dossier of the LabFlow cluster + 🛠 Project milestone 7|||7.6 — 🧪 Lab 7: Hồ sơ lập lịch của cụm LabFlow + 🛠 Mốc dự án 7",
      slug: "cka-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 7: chạy bộ kiểm chéo 14 phép trên hồ sơ lập lịch của cụm LabFlow (nhãn, taint, toleration, thang ưu tiên, request, DaemonSet, static pod), tìm 13 lỗi trong bản hỏng, xem scheduler xếp chỗ và chiếm chỗ, rồi làm Mốc dự án 7 trên ba máy ảo: node GPU giả lập bằng taint + nhãn, một lần chiếm chỗ thật và DaemonSet trên mọi node.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Lab + Project milestone 7</span>
<h2>The scheduling dossier of the LabFlow cluster: fourteen cross-checks, watching the scheduler place and preempt, building a "fake GPU" node from a taint + a label, then proving it on three virtual machines — Project milestone 7</h2>
<p class="lead">The five lessons of chapter 7 taught the pieces: the scheduler filters and then scores (7.1), taints and tolerations (7.2), affinity and topology spread (7.3), PriorityClass and preemption (7.4), static pods and DaemonSets (7.5). This lesson joins them into ONE acceptance session: you run a fourteen-check cross-checker over the LabFlow cluster's "scheduling dossier" kept in Git, find the thirteen faults in the broken copy, watch a nearly full cluster preempt, then work for real on three virtual machines — put a label + a taint on a "fake GPU" node, prove an ordinary pod cannot get in, and let an important pod evict a background-job pod. That is Project milestone 7 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-7-6-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-7-6-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 7: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a> (the scheduler filters, then scores; the <em>request</em>, not real usage, decides placement; reading FailedScheduling events), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> (a taint pushes away, a toleration only permits — it does not pull a pod in; to "attract" you add a label), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> (node affinity, pod anti-affinity, topology spread; over-tight constraints cause a permanent Pending), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a> (a PriorityClass is a table that turns a name into a number; preemption evicts lower-priority pods; <code>preemptionPolicy: Never</code>), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a> (a static pod is built by the kubelet from a file; a DaemonSet needs a toleration to enter a tainted node). This lesson does NOT teach them again; it makes you run them together and check.</p></div>

<h3>1. The brief: a scheduling hand-over ticket</h3>
<p>A scenario invented by this lesson (not a real incident). You are on call for the LabFlow cluster — the three virtual machines <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> you built in chapter 2. The team writes a ticket:</p>
<blockquote><p><strong>LAB-7 — Scheduling hand-over.</strong> (1) We need a "fake GPU" node that accepts only training pods — no real GPU yet, but the procedure must be the one we will use with a real one. (2) PostgreSQL and the API must be protected when the cluster is tight; the weekend report job goes ahead of background work but must NOT evict anyone. (3) The monitoring agent must run on EVERY node, including the control plane and the GPU node. (4) There is one "heartbeat" static pod on one node. Before you apply anything to the cluster, show me the scheduling dossier in Git passing the checker.</p></blockquote>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-cheo.mjs</code> on <code>tot/</code> (must be 14/14 ✓) and on <code>hong/</code>; for each of the 13 faults of <code>hong/</code> write the <em>symptom if you trusted the dossier</em> and the <em>fix</em> (section 4).</li><li>Run <code>02-xep-cho.mjs</code>; explain in words why <code>api-burst-1</code> evicts <code>batch-fill-1</code>, why <code>report-late</code> only waits without evicting anyone, and what happens to the victim afterwards (section 5).</li><li>Run <code>03-gpu-hai-nua.mjs</code>; fill in the table "four pod kinds × nodes allowed" from memory BEFORE reading the output (section 6).</li><li>Run <code>04-kubectl-sinh.mjs</code>; compare the manifest kubectl generates with the file in the dossier (section 7).</li><li>On the three virtual machines do G1–G5 (section 8): label + taint, the two halves of the GPU node, a real preemption, a DaemonSet on every node, clean-up.</li><li>Do the two CKA-style tasks (section 10) and pass them through <code>06-cham-de.mjs</code>.</li><li>Do Project milestone 7 (the 🛠 part below) and make <code>05-cham-moc7.mjs</code> report a final score of 10/10.</li></ol>

<h3>2. What the scheduling dossier is, and why cross-check it</h3>
<p>"Scheduling dossier" is the name this lesson gives to <strong>every file that decides where a pod goes</strong>: node labels and taints, the priority ladder, workloads, DaemonSets, static pods. In chapter 0's building it is the <em>room-assignment book</em>: a node is a room, a taint is a "reserved room" sign, a toleration is a permit for that room, a label is the room number/feature, a PriorityClass is the priority table when the rooms run out. Each file is syntactically right on its own; the faults live <strong>where two files disagree</strong> — a taint set in <code>nodes.yaml</code> while no workload has a toleration; a workload naming a PriorityClass nobody created. <code>kubectl apply</code> reports syntax; "they disagree" is accepted cheerfully by the cluster and then shows up as quiet Pending pods.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Write the dossier</div><div class="lz-nsub">Six groups of files in Git (table below) — the source of truth, not what you typed by hand into the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cross-check (01)</div><div class="lz-nsub">Fourteen checks that find where two files disagree; runs on a laptop, before touching the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trial placement (02, 03)</div><div class="lz-nsub">A scheduler simulation: which pod stays Pending, who is preempted — still not touching the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Apply to the cluster</div><div class="lz-nsub"><code>kubectl apply</code> and the label/taint commands — the only step that changes the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Measure on the cluster</div><div class="lz-nsub"><code>get pods -o wide</code>, <code>describe pod</code>, <code>get events</code> — check what a simulation cannot know.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Record the evidence</div><div class="lz-nsub">Command + result into <code>docs/</code>; the evidence lives in Git beside the dossier.</div></div></div>
</div>
<table><thead><tr><th>File in tot/</th><th>Holds</th><th>Taught in</th></tr></thead><tbody>
<tr><td><code>nodes.yaml</code></td><td>four nodes (cp1, w1, w2, g1): labels, taints, allocatable CPU</td><td>7.1, 7.2</td></tr>
<tr><td><code>priority-classes.yaml</code></td><td>four self-made classes; <code>labflow-default</code> is the globalDefault</td><td>7.4</td></tr>
<tr><td><code>workloads.yaml</code></td><td>seven workloads: postgres, api, web, gpu-trainer, gpu-notebook, batch-fill, report-weekly</td><td>7.1–7.4</td></tr>
<tr><td><code>daemonsets.yaml</code></td><td>node-exporter (every node), gpu-probe (GPU node only)</td><td>7.5</td></tr>
<tr><td><code>kubelet-config.yaml</code> + <code>static-pods/</code></td><td>the static-pod path and one heartbeat Pod file</td><td>7.5</td></tr>
<tr><td><code>pods-den-them.yaml</code></td><td>two "late-arriving" pods to try a nearly full cluster</td><td>7.4</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>What this simulation keeps and drops.</strong> Kept: filtering by taint/toleration, nodeSelector, required node affinity, <code>DoNotSchedule</code> topology spread, the sum of <code>requests.cpu</code> against <code>allocatable</code>; queueing by priority; preemption. Dropped: memory, disk, ports, volumes, PodDisruptionBudget, network between nodes, a real kubelet, a real etcd, and the real scheduler's weighted scoring formula (the simulation picks the less-full node, ties by name). A note on PodDisruptionBudget: a PDB is <em>not</em> a hard constraint for preemption — the scheduler only tries to respect PDBs when choosing victims and may still violate one if there is no other way, so do not count on a PDB to block preemption (a PDB reliably blocks only voluntary evictions such as <code>kubectl drain</code>). Rules come from the pages <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taint-and-toleration</a>, <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">assign-pod-node</a>, <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">pod-priority-preemption</a>.</p></div>

<h3>3. Starter code 1 — 01-kiem-cheo.mjs: fourteen cross-checks</h3>
<p>From the root of the lesson repository, run it on the correct dossier. Each ✓/✗ line is one check; a ✗ line has an arrow <code>←</code> pointing at the fault.</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Hồ sơ: chay/cka-7-6-lab/tot
✓ K01 apiVersion và kind khớp bảng hiện hành
✓ K02 đúng một PriorityClass globalDefault
✓ K03 giá trị lớp người dùng ≤ 1 000 000 000
✓ K04 mọi priorityClassName được nhắc đều tồn tại
✓ K05 mọi nodeSelector/required affinity khớp ít nhất một node
✓ K06 taint tự đặt ⇄ toleration: không taint bỏ hoang, không toleration mồ côi
✓ K07 workload dung thứ taint riêng thì phải chọn đúng node đó (đẩy + hút)
✓ K08 workload thường không dung thứ "mọi taint" hay control-plane
✓ K09 mọi container có requests.cpu
✓ K10 labelSelector của topologySpread khớp nhãn của chính workload
✓ K11 topologyKey có trên mọi node ứng viên
✓ K12 DaemonSet phủ đúng tập node nó định phủ
✓ K13 bộ lập lịch mô phỏng xếp được mọi pod
✓ K14 static pod: kubelet-config có staticPodPath, mọi tệp là một Pod
Kết quả: 14/14 phép ✓, 0 phép ✗</div>
<p>Each of those fourteen checks catches one kind of fault chapter 7 taught — and says what happens if you skip it:</p>
<table><thead><tr><th>Check</th><th>Catches</th><th>If skipped, on a real cluster</th></tr></thead><tbody>
<tr><td>K01</td><td>kind and apiVersion off the current table (e.g. PriorityClass must be <code>scheduling.k8s.io/v1</code>)</td><td><code>kubectl apply</code> refuses, or you must re-read the API migration guide during an upgrade</td></tr>
<tr><td>K02</td><td>not exactly one PriorityClass <code>globalDefault</code></td><td>two: the apiserver rejects the second; none: a pod without a class gets priority 0</td></tr>
<tr><td>K03</td><td>a self-made class value above one billion</td><td>the range above one billion is for system classes; the apiserver rejects such a value</td></tr>
<tr><td>K04</td><td>a pod names a <code>priorityClassName</code> that does not exist</td><td>the pod is rejected at creation — a Deployment only shows the error on the ReplicaSet</td></tr>
<tr><td>K05</td><td>no node matches the nodeSelector/affinity (e.g. <code>disk: sdd</code>)</td><td>permanent Pending, no error appears at apply time</td></tr>
<tr><td>K06</td><td>a taint nobody tolerates; a toleration matching no taint</td><td>the reserved node sits empty; or a pod meant for the GPU node cannot enter it</td></tr>
<tr><td>K07</td><td>a toleration for a private taint but no "attracting" label</td><td>a GPU pod runs on an ordinary node — silently, no Pending, no alarm</td></tr>
<tr><td>K08</td><td>an ordinary workload tolerating "every taint" or the control plane</td><td>application pods climb onto the control plane and the GPU node</td></tr>
<tr><td>K09</td><td>a container without <code>requests.cpu</code></td><td>when filtering the scheduler counts the request as 0; when scoring it uses a small non-zero default (about 100m CPU / 200Mi) for a pod with no request, so it still gets stuffed onto one node until it is overloaded</td></tr>
<tr><td>K10</td><td>a topology-spread <code>labelSelector</code> that does not match the pod labels</td><td>it always counts 0 pods ⇒ the spread constraint does nothing</td></tr>
<tr><td>K11</td><td>a <code>topologyKey</code> missing on candidate nodes</td><td>with <code>DoNotSchedule</code>: no valid node ⇒ Pending</td></tr>
<tr><td>K12</td><td>a DaemonSet that does not cover the nodes it means to cover</td><td>the monitoring agent is missing on exactly the node you are not looking at</td></tr>
<tr><td>K13</td><td>the simulation cannot place some pods</td><td>sums up the faults above as a concrete Pending list</td></tr>
<tr><td>K14</td><td>a static pod that is not one <code>kind: Pod</code> document; no <code>staticPodPath</code></td><td>the kubelet cannot build a pod from that file</td></tr>
</tbody></table>
<p>K13 differs from the others: it does not read each file but <em>runs</em> the dossier through the simulated scheduler. So it is the "total" check: many faults of K04–K11 fall out as Pending here.</p>

<h3>4. Fault-reading exercise: the thirteen faults of hong/</h3>
<p><code>hong/</code> is built from <code>tot/</code> by <code>00-dung-hong.mjs</code> — each edit must match exactly one place or the program stops. Run 01 on it:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Hồ sơ: chay/cka-7-6-lab/hong
✗ K01 apiVersion và kind khớp bảng hiện hành
    ← PriorityClass labflow-critical: apiVersion scheduling.k8s.io/v1beta1 ≠ scheduling.k8s.io/v1
✗ K02 đúng một PriorityClass globalDefault
    ← có 2 lớp globalDefault (cần đúng 1)
✗ K03 giá trị lớp người dùng ≤ 1 000 000 000
    ← labflow-critical value=2000000000 (&gt; 1e9, dải này dành cho lớp hệ thống)
✗ K04 mọi priorityClassName được nhắc đều tồn tại
    ← Deployment api: priorityClassName "labflow-crit" không có ⇒ pod bị từ chối khi tạo
✗ K05 mọi nodeSelector/required affinity khớp ít nhất một node
    ← Deployment postgres: không node nào khớp nodeSelector/affinity ⇒ Pending vĩnh viễn
✗ K06 taint tự đặt ⇄ toleration: không taint bỏ hoang, không toleration mồ côi
    ← Deployment gpu-notebook: toleration labflow.io/accelerators=gpu-fake:NoSchedule không khớp taint nào (sai khoá/giá trị/effect?)
✗ K07 workload dung thứ taint riêng thì phải chọn đúng node đó (đẩy + hút)
    ← Deployment gpu-trainer: dung thứ labflow.io/accelerator nhưng có thể rơi vào w1, w2 (thiếu nhãn "hút")
✗ K08 workload thường không dung thứ "mọi taint" hay control-plane
    ← Deployment web: toleration quá rộng ⇒ có thể vào control plane / node dành riêng
✗ K09 mọi container có requests.cpu
    ← Deployment api/api: thiếu requests.cpu ⇒ scheduler tính 0, node bị nhồi quá tải
✗ K10 labelSelector của topologySpread khớp nhãn của chính workload
    ← Deployment api: selector {"app":"apii"} không khớp nhãn pod {"app":"api"} ⇒ đếm luôn 0, không rải gì cả
✗ K11 topologyKey có trên mọi node ứng viên
    ← Deployment web: 4 node (cp1, w1, w2, g1) thiếu nhãn topology.kubernetes.io/zones
✗ K12 DaemonSet phủ đúng tập node nó định phủ
    ← DaemonSet node-exporter: thiếu pod ở cp1 (muốn 4 node, có 3)
✗ K13 bộ lập lịch mô phỏng xếp được mọi pod
    ← api-1: bị từ chối — priorityClassName "labflow-crit" không tồn tại
    ← api-2: bị từ chối — priorityClassName "labflow-crit" không tồn tại
    ← postgres-1: Pending — 0/4 node khả thi — 2 bị taint chặn, 2 sai nhãn/affinity
    ← web-1: Pending — 0/4 node khả thi — 4 thiếu nhãn miền
    ← web-2: Pending — 0/4 node khả thi — 4 thiếu nhãn miền
    ← gpu-notebook-1: Pending — 0/4 node khả thi — 2 bị taint chặn, 2 sai nhãn/affinity
✗ K14 static pod: kubelet-config có staticPodPath, mọi tệp là một Pod
    ← static-pods/labflow-heartbeat.yaml: phải là đúng một tài liệu kind Pod có containers (đang là Deployment)
Kết quả: 0/14 phép ✓, 14 phép ✗</div>
<p><strong>Your job:</strong> the thirteen faults (B01–B13) make all fourteen checks ✗ (K13 is a consequence). For each, write two things — <em>what symptom you would see if you trusted this dossier and applied it</em>, and <em>where to fix it</em>. The answers are in the reference solution; do not open it first.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a silent fault is more dangerous than a loud one.</strong> Look at the K13 list: <code>gpu-trainer</code> is NOT in it. It is placed cheerfully — on <code>w1</code> or <code>w2</code>, not on the GPU node, because only the toleration is left without the "attracting" label (only K07 catches it). A Pending pod gets noticed; a pod running in the wrong place is noticed by nobody until the GPU bill or the training speed tells the story. So a dossier where "every pod is Running" proves nothing about <em>where</em> they run.</p></div>

<h3>5. Starter code 2 — 02-xep-cho.mjs: placement and preemption</h3>
<p>Stage 1 places the whole <code>tot/</code> dossier. Stage 2 lets two pods arrive when each worker has about 0.9 CPU free: <code>api-burst</code> (class <code>labflow-critical</code>, asks 1.5 CPU) and <code>report-late</code> (class <code>labflow-report-wait</code> with <code>preemptionPolicy: Never</code>, also asks 1.5 CPU).</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/02-xep-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Bỏ qua: bộ nhớ, đĩa, cổng, PDB, mạng; chỉ tính requests.cpu. Hàng đợi sắp theo priority giảm dần.

== Giai đoạn 1: xếp mọi workload của chay/cka-7-6-lab/tot ==
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.1/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 batch-fill-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
Pending: 0, bị từ chối: 0

== Giai đoạn 2: api-burst (labflow-critical, 1,5 CPU) và report-late (labflow-report-wait, 1,5 CPU) đến sau ==
-- trước khi hai pod đến --
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.1/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 batch-fill-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
Preempted: batch-fill-1 (priority 1000) bị đuổi khỏi w1 để nhường api-burst-1 (priority 100000)
-- sau khi hai pod đến --
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.6/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 api-burst-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
PENDING  report-late: 0/4 node khả thi — 2 bị taint chặn, 2 thiếu CPU [preemptionPolicy: Never ⇒ không đuổi ai]
PENDING  batch-fill-1: 0/4 node khả thi — 2 bị taint chặn, 2 thiếu CPU</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Queue by priority</span><span class="lz-d">a higher-priority pod is considered first; equal priority keeps arrival order.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Filter</span><span class="lz-d">drop nodes with an untolerated taint, wrong label, spread violation, or not enough CPU.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Nodes left → choose</span><span class="lz-d">score the remaining nodes (simulation: the less-full node; ties by name).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">No node left for lack of CPU</span><span class="lz-d">preempt if allowed (evict lower pods); <code>Never</code> or not enough victims ⇒ Pending.</span></div>
</div>
<p>Read the output through three lenses:</p>
<ul><li><strong>Stage 1.</strong> <code>postgres-1</code> can only reach <code>w1</code> because of <code>nodeSelector: disk: ssd</code>; the two <code>web</code> pods land in two different zones (<code>DoNotSchedule</code> topology spread); every DaemonSet pod is present, including <code>node-exporter-cp1</code> (thanks to the control-plane toleration) and the two pods on <code>g1</code>. <code>cp1</code> holds only the agent — as intended.</li><li><strong>Preemption.</strong> No worker has 1.5 CPU left. <code>api-burst-1</code> has priority 100000, above <code>batch-fill</code> (1000), so the simulation looks for a node where evicting lower pods makes room. Two nodes tie (each evicts exactly one priority-1000 pod), and the simulation breaks the tie by node name — so the victim is <code>batch-fill-1</code> on <code>w1</code>. On a real cluster the tie-break criteria are on the pod-priority-preemption page; <strong>do not rely on which pod becomes the victim</strong>. The simulation puts the preempting pod on the node instantly, but a real cluster does not: the scheduler evicts the victims, records the chosen node in the incoming pod's <code>status.nominatedNodeName</code>, and that pod stays <code>Pending</code> until the victims finish their grace period (30 seconds by default) — only then is it bound and <code>Running</code>.</li><li><strong>Never.</strong> <code>report-late</code> at 50000 is still above <code>batch-fill</code>, but <code>preemptionPolicy: Never</code> makes it only wait for free room: the PENDING line says "evicts no one". The victim <code>batch-fill-1</code> is Pending too — on a real cluster the Deployment creates a replacement pod and that one also waits.</li></ul>

<h3>6. Starter code 3 — 03-gpu-hai-nua.mjs: a taint pushes, a label pulls</h3>
<p>This is the core of milestone 7. Four pod kinds across the four nodes of <code>tot/</code> (only <code>g1</code> has the taint <code>labflow.io/accelerator=gpu-fake:NoSchedule</code> and the label <code>labflow.io/accelerator=gpu-fake</code>). <strong>Before running it</strong>, fill in the table yourself: which nodes may each pod kind reach?</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/03-gpu-hai-nua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
A  không toleration, không nhãn
   được phép tới: w1, w2
   bị loại: cp1:bị taint chặn; g1:bị taint chặn
B  chỉ toleration (có giấy phép, không có lý do tới)
   được phép tới: w1, w2, g1
   bị loại: cp1:bị taint chặn
C  chỉ nodeSelector (có lý do tới, không có giấy phép)
   được phép tới: (không node nào ⇒ Pending)
   bị loại: cp1:bị taint chặn; w1:sai nhãn/affinity; w2:sai nhãn/affinity; g1:bị taint chặn
D  nodeSelector + toleration
   được phép tới: g1
   bị loại: cp1:bị taint chặn; w1:sai nhãn/affinity; w2:sai nhãn/affinity</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Taint on g1</span><span class="lz-v">PUSHES: any pod without a permit is filtered out at the Filter step.</span></div>
  <div class="lz-layer"><span class="lz-k">Toleration on a pod</span><span class="lz-v">A PERMIT: allowed into g1 — but also into every untainted node, so it does NOT force the pod to g1.</span></div>
  <div class="lz-layer"><span class="lz-k">Label on g1 + nodeSelector/affinity on the pod</span><span class="lz-v">PULLS: only g1 matches — but alone it cannot pass the taint.</span></div>
  <div class="lz-layer"><span class="lz-k">Both halves</span><span class="lz-v">The pod has exactly one feasible node left: g1. The dossier needs BOTH, and K06/K07 check exactly that.</span></div>
</div>
<p>Kind B (toleration only) is the kind of <code>gpu-trainer</code> in <code>hong/</code>; kind C (selector only) goes Pending at once — easy to see; kind D is the correct dossier. A taint with <code>PreferNoSchedule</code> instead of <code>NoSchedule</code> is only "try to avoid" (lesson 7.2) and is not a fence: the milestone grader checks for that.</p>

<h3>7. Starter code 4 — real kubectl generating a PriorityClass and a Deployment</h3>
<p>Without a cluster, <code>kubectl</code> (the client) generates manifests with <code>--dry-run=client -o yaml</code>. That is how it is done in the exam room: generate the skeleton by command, then edit in what is missing by hand. Program 04 calls the real kubectl, reads the result back with js-yaml and compares it with <code>tot/priority-classes.yaml</code>:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/04-kubectl-sinh.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1

$ kubectl create priorityclass labflow-report-wait --value=50000 --preemption-policy=Never "--description=Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai." --dry-run=client -o yaml
apiVersion: scheduling.k8s.io/v1
description: 'Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai.'
kind: PriorityClass
metadata:
  name: labflow-report-wait
preemptionPolicy: Never
value: 50000

$ kubectl create deployment nightly-etl --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: nightly-etl
  name: nightly-etl
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nightly-etl
  strategy: {}
  template:
    metadata:
      labels:
        app: nightly-etl
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}

== So kubectl sinh ra với tot/priority-classes.yaml (lớp labflow-report-wait) ==
apiVersion        kubectl=scheduling.k8s.io/v1  tệp=scheduling.k8s.io/v1  ✓ khớp
kind              kubectl=PriorityClass  tệp=PriorityClass  ✓ khớp
value             kubectl=50000  tệp=50000  ✓ khớp
preemptionPolicy  kubectl=Never  tệp=Never  ✓ khớp
globalDefault     kubectl=(không in)  tệp=false  (kubectl bỏ trường mang giá trị mặc định false)</div>
<p>Two things to notice. One: <code>kubectl create priorityclass</code> has the flags <code>--value</code>, <code>--preemption-policy</code>, <code>--description</code> (and <code>--global-default</code>), so a priority class is something you <em>do not need to write as YAML by hand</em>. Two: <code>kubectl create deployment</code> generates a skeleton with NO <code>nodeSelector</code>, <code>tolerations</code> or <code>priorityClassName</code> — everything from chapter 7 you must add by hand into <code>spec.template.spec</code>. That is exactly the shape of task A in section 10.</p>

<h3>8. On your three virtual machines: the fake GPU node, a real preemption, a DaemonSet (commands for the learner — not run on the authoring machine)</h3>
<p>You need the three-machine cluster built in chapter 2 (<code>cp1</code>, <code>w1</code>, <code>w2</code>; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> explains how to build the machines). If you use a multi-node kind cluster, replace the node names with yours (<code>kubectl get nodes</code> tells you). The YAML files are in <code>chay/cka-7-6-lab/m7/</code>; set the variable <code>M</code> to point there. We use <code>w2</code> as the GPU node — no real GPU, only a label and a taint, exactly the procedure you would follow with a GPU.</p>
<p><strong>G0 — check the cluster is alive and create a private namespace.</strong></p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl create namespace moc7</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the three nodes cp1, w1, w2 all have STATUS = <code>Ready</code>, cp1 has ROLES <code>control-plane</code>; the create command prints a line saying <code>moc7</code> was created. <strong>Done when:</strong> three nodes Ready — if one is NotReady, stop and fix it (chapter 10) before going on.</p></div>
<p><strong>G1 — build the fake GPU node: an "attracting" label and a "pushing" taint.</strong></p>
<pre><code class="language-bash">kubectl label node w2 labflow.io/accelerator=gpu-fake
kubectl taint node w2 labflow.io/accelerator=gpu-fake:NoSchedule
kubectl get node w2 --show-labels
kubectl describe node w2 | grep -A1 Taints</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first two commands each print one line saying the label / taint was applied to node <code>w2</code>; the LABELS column of <code>w2</code> includes <code>labflow.io/accelerator=gpu-fake</code>; the Taints part of <code>describe</code> shows exactly <code>labflow.io/accelerator=gpu-fake:NoSchedule</code>. <strong>Done when:</strong> you see both the label and the taint on <code>w2</code>, and none of your application pods was evicted (a NoSchedule taint blocks only NEW pods — lesson 7.2).</p></div>
<p><strong>G2 — two halves: an ordinary pod, a selector-only pod, a pod with both halves.</strong> Evidence C1 and C2 of milestone 7.</p>
<pre><code class="language-bash">M=chay/cka-7-6-lab/m7        # path to your m7 directory
kubectl -n moc7 apply -f $M/pod-thuong.yaml -f $M/pod-chi-selector.yaml -f $M/pod-hai-nua.yaml
kubectl -n moc7 get pods -o wide
kubectl -n moc7 describe pod pod-chi-selector | sed -n '/Events:/,$p'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>pod-thuong</code> is Running on <code>w1</code> (not on <code>w2</code>, not on cp1); <code>pod-hai-nua</code> is Running on <code>w2</code>; <code>pod-chi-selector</code> has STATUS <code>Pending</code> with an empty NODE column. Its Events section has a <code>FailedScheduling</code> event whose explanation mentions: nodes with an untolerated taint (cp1 and w2), and a node that does not match the selector (w1) — read it piece by piece as in lesson 7.1. <strong>Done when:</strong> you name which node was rejected for which reason, matching kind C of <code>03-gpu-hai-nua.mjs</code>.</p></div>
<p><strong>G3 — a real preemption.</strong> Evidence C3. We delete the two spare pods of G2 (they were born before the priority classes existed so they carry priority 0 and would be picked as victims first), fill the worker that still accepts ordinary pods (<code>w1</code>) with low-priority pods, then let an important pod arrive.</p>
<pre><code class="language-bash">kubectl -n moc7 delete pod pod-thuong pod-chi-selector
kubectl apply -f chay/cka-7-6-lab/tot/priority-classes.yaml
kubectl -n moc7 apply -f $M/filler.yaml
kubectl -n moc7 scale deployment filler --replicas=30
kubectl -n moc7 get pods -l app=filler | grep -c Pending
kubectl describe node w1 | grep -A8 "Allocated resources"   # request vs allocatable: is w1 already full by requests?
kubectl -n moc7 apply -f $M/pod-critical.yaml
kubectl -n moc7 get pod pod-critical -o yaml | grep nominatedNodeName   # first seconds: Pending, with the nominated node name
kubectl -n moc7 get pod pod-critical -o wide
kubectl -n moc7 get events --sort-by=.lastTimestamp | grep -i preempt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the count command prints a number above 0 (part of the <code>filler</code> replicas have no room and are Pending; if your machine has many CPUs fewer are Pending — raise <code>--replicas</code> until some are). The <code>describe node w1</code> command shows an <code>Allocated resources</code> section: the <code>cpu</code> row has the summed requests at (or near) the <code>Allocatable</code> level — w1 is full by <em>requests</em>, not by real usage (this is also the first step of the Pending runbook: compare requests with allocatable; <code>kubectl top</code> cannot answer it because it measures usage, not requests). Right after you create <code>pod-critical</code>, for the first few seconds it is <code>Pending</code> and <code>nominatedNodeName</code> shows <code>w1</code>: the scheduler has evicted the victims but has not bound the pod yet; it must wait for the victims to finish their grace period (30 seconds by default). After a few seconds or tens of seconds <code>pod-critical</code> becomes <code>Running</code> on <code>w1</code>. The event list has a line containing <code>Preempted</code> (the event belongs to the evicted pod; if you do not see it yet, wait a few seconds and run it again). <strong>Done when:</strong> there is at least one Preempted event and <code>pod-critical</code> is Running; you can explain why that pod is not on <code>w2</code> or cp1. Remember: <code>labflow-default</code> is the globalDefault, so EVERY new pod without a class carries priority 10000 until you delete the class in G5 — do not skip G5.</p></div>
<p><strong>G4 — a DaemonSet agent on EVERY node.</strong> Evidence C4. Clear the G3 pods first so the DaemonSet does not compete with <code>filler</code>.</p>
<pre><code class="language-bash">kubectl -n moc7 delete deployment filler
kubectl -n moc7 delete pod pod-critical
kubectl -n moc7 apply -f $M/ds-agent.yaml
kubectl -n moc7 get pods -l app=agent -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> exactly three <code>agent-…</code> pods, one per node: cp1, w1, w2 — thanks to the two tolerations (control-plane and <code>labflow.io/accelerator</code>); pod names have a random suffix, do not copy names. <strong>Done when:</strong> the NODE column has three different names. Try K12: remove the second toleration from <code>ds-agent.yaml</code>, then run <code>kubectl -n moc7 delete -f $M/ds-agent.yaml</code> and <code>apply</code> the version without it — this time <code>w2</code> has no agent pod (only cp1 and w1 remain). Re-applying without deleting first ends the same way: removing a toleration changes the pod template, so the default <code>RollingUpdate</code> strategy deletes the old agent pods one by one, and the one on <code>w2</code> is not re-created. That is different from adding a <code>NoSchedule</code> taint to a node that already runs an agent pod: the DaemonSet does not change, so the running pod stays; only a <code>NoExecute</code> taint would evict it. That is K12 in real life.</p></div>
<p><strong>G5 — clean up, return the cluster to how it was.</strong></p>
<pre><code class="language-bash">kubectl delete namespace moc7
kubectl delete priorityclass labflow-critical labflow-default labflow-report-wait labflow-batch
kubectl taint node w2 labflow.io/accelerator=gpu-fake:NoSchedule-
kubectl label node w2 labflow.io/accelerator-
kubectl describe node w2 | grep Taints</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the last line shows <code>Taints: &lt;none&gt;</code>; <code>kubectl get priorityclass</code> lists only the two system classes (<code>system-cluster-critical</code>, <code>system-node-critical</code>). <strong>Done when:</strong> no taint, label, namespace <code>moc7</code> or <code>labflow-*</code> class remains.</p></div>

<h3>9. 💡 Hints — three levels, open them one at a time</h3>
<ul><li><strong>Level 1 (way of thinking):</strong> do not read all thirteen faults at once. Group them by <em>edited file</em>: B01–B03 in <code>priority-classes.yaml</code>, B04–B11 in <code>workloads.yaml</code>, B12 in <code>daemonsets.yaml</code>, B13 in <code>static-pods/</code>. Each ✗ line has text after the arrow: that is "data", not an answer. For each fault ask yourself: <em>which pod is affected, and does it go Pending, get rejected, or run in the wrong place?</em></li><li><strong>Level 2 (narrow it down):</strong> the really "Pending" faults (look at K13): <code>postgres</code> (a label), <code>gpu-notebook</code> (a toleration), <code>web</code> (a zone label). A "rejected" fault: <code>api</code> (a class name). "Runs in the wrong place and nobody knows": <code>gpu-trainer</code> (K07) and <code>web</code> (K08 — a toleration too broad). "Not in K13 yet still dangerous": K09 (no request) and K10 (a wrong spread selector).</li><li><strong>Level 3 (near the solution):</strong> B05 is one mistyped word (<code>sdd</code>), B06 has exactly one extra letter <code>s</code>, B08 is one line <code>- operator: Exists</code> with no key, B10 has one extra letter <code>i</code>, B11 has one extra <code>s</code> at the end of the key. The exact fixes are in the reference solution. For programs 02 and 03: read the "rejected" line of each node before the "allowed" line.</li></ul>

<h3>10. CKA-style tasks (self-written practice — not real exam questions)</h3>
<p>Two short tasks. The real exam is different and is not published; these practise attaching labels/taints and writing tolerations fast. The task cluster has five nodes: <code>cp1</code>, <code>w1</code>, <code>w2</code>, <code>g1</code> (the dossier's fake GPU node) and a new <code>w3</code>. On your three-machine cluster, use <code>w1</code> as <code>w3</code> and undo it afterwards.</p>
<div class="callout ok"><p><strong>Task A (7 minutes).</strong> Node <code>w3</code> is reserved for nightly background work. Put the label <code>workload=batch</code> and the taint <code>labflow.io/batch=true:NoSchedule</code> on <code>w3</code>. Then create a Deployment <code>nightly-etl</code> (1 replica, <code>busybox:1.36</code>, running <code>sleep 3600</code>) so that it can run only on <code>w3</code>, while ordinary pods stay out of <code>w3</code>. Save the Deployment as <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Task B (6 minutes).</strong> Write a DaemonSet <code>logtail</code> (<code>busybox:1.36</code>, <code>sleep 3600</code>) that runs on every node that CAN run work — <code>cp1</code>, <code>w1</code>, <code>w2</code>, <code>w3</code> — but NOT on the GPU node <code>g1</code>. Save it as <code>de-thi/nop-b-….yaml</code>.</p></div>
<p>Grader 06 runs on eight sample submissions (four per task; one right, three wrong). It computes "which nodes are allowed" from taints, tolerations, nodeSelector and affinity — like the Filter step:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết cho bài tập luyện, không phải bộ chấm của Linux Foundation) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Cụm đề: cp1, w1, w2, g1, w3 (w3 có nhãn workload=batch và taint labflow.io/batch=true:NoSchedule)
Tác vụ A — nightly-etl chỉ chạy trên w3:
  ✓ nop-a-dung.yaml
  ✗ nop-a-sai-effect.yaml ← node được phép tới = [không node nào ⇒ Pending], cần [w3]
  ✗ nop-a-thieu-nhan.yaml ← node được phép tới = [w1, w2, w3], cần [w3]
  ✗ nop-a-thieu-toleration.yaml ← node được phép tới = [không node nào ⇒ Pending], cần [w3]
Tác vụ B — logtail trên mọi node trừ g1:
  ✗ nop-b-dung-het.yaml ← node được phép tới = [cp1, w1, w2, g1, w3], cần [cp1, w1, w2, w3]
  ✓ nop-b-dung.yaml
  ✗ nop-b-quen-batch.yaml ← node được phép tới = [cp1, w1, w2], cần [cp1, w1, w2, w3]
  ✗ nop-b-quen-cp.yaml ← node được phép tới = [w1, w2, w3], cần [cp1, w1, w2, w3]</div>
<p><strong>Solution of task A</strong> (label/taint commands, generate the skeleton, then add two blocks to <code>spec.template.spec</code>):</p>
<pre><code class="language-bash">kubectl label node w3 workload=batch
kubectl taint node w3 labflow.io/batch=true:NoSchedule
kubectl create deployment nightly-etl --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600 &gt; a.yaml
# edit a.yaml: add nodeSelector and tolerations (see the sample file below)
kubectl apply -f a.yaml
kubectl get pods -l app=nightly-etl -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> one <code>nightly-etl-…</code> pod with STATUS <code>Running</code> and NODE column <code>w3</code> (the pod name has a random suffix). If Pending: read <code>describe pod</code> — a missing toleration (untolerated taint) or a wrong label (selector mismatch). <strong>Done when:</strong> NODE = w3, and an extra ordinary pod does NOT enter w3.</p></div>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: nightly-etl
  labels:
    app: nightly-etl
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nightly-etl
  template:
    metadata:
      labels:
        app: nightly-etl
    spec:
      nodeSelector:
        workload: batch
      tolerations:
        - key: labflow.io/batch
          operator: Equal
          value: "true"
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — an unquoted <code>value: true</code>.</strong> The taint in task A is <code>labflow.io/batch=true</code>: the value is the STRING "true". In YAML an unquoted <code>true</code> is a boolean, while a toleration's <code>value</code> field is a string — the API will not accept a boolean where a string is required. Always write <code>value: "true"</code>. A second trap is in the submission <code>nop-a-sai-effect</code>: a toleration must match the <code>effect</code> too; a <code>NoExecute</code> toleration does not tolerate a <code>NoSchedule</code> taint.</p></div>
<p><strong>Solution of task B.</strong> The DaemonSet must tolerate two taints (control-plane and <code>labflow.io/batch</code>) and must NOT tolerate the GPU taint — so <code>g1</code> drops out by itself, no nodeAffinity needed. The trap is the shortcut <code>tolerations: [{operator: Exists}]</code> ("tolerate everything") to avoid remembering keys: correct for cp1 and w3 but it also lets the pod into <code>g1</code> (submission <code>nop-b-dung-het</code>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
        - key: labflow.io/batch
          operator: Exists
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl -n &lt;namespace&gt; get pods -l app=logtail -o wide</code> shows exactly four pods on four nodes cp1, w1, w2, w3 and NO pod on g1. <strong>Done when:</strong> you count all four nodes and g1 is absent.</p></div>

<h3>11. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Passes when</th></tr></thead><tbody>
<tr><td>Fault-reading of <code>hong/</code></td><td>3</td><td>all 13 faults have the right "symptom" and "fix"; you sort them into Pending / rejected / silently in the wrong place (trap in section 4)</td></tr>
<tr><td>Preemption and <code>Never</code></td><td>1.5</td><td>you explain correctly why api-burst evicts and report-late only waits; you say what happens to the victim</td></tr>
<tr><td>Four pod kinds of the GPU node</td><td>1.5</td><td>the table you filled BEFORE running 03 matches the output; you say why a toleration alone is not enough</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>submissions A and B both pass 06</td></tr>
<tr><td>Evidence on a real cluster</td><td>3</td><td>G1–G4 output with the commands; G2 has all three pods; G3 has a Preempted event; G5 was cleaned</td></tr>
</tbody></table>

<h3>12. What static checking catches and misses — and what has really happened</h3>
<table><thead><tr><th>A static checker CATCHES</th><th>A static checker MISSES</th></tr></thead><tbody>
<tr><td>two files disagreeing (a taint nobody tolerates, an unknown class name, an orphan label)</td><td>whether the real node has the labels/taints in the file — someone may have run <code>kubectl taint</code> by hand</td></tr>
<tr><td>a pod without a request, a wrong spread selector</td><td>memory, disk, ports: a node out of memory still passes the CPU check</td></tr>
<tr><td>a too-broad toleration, a missing "attracting" label</td><td>other controllers/webhooks adding tolerations or selectors to the pod at creation time</td></tr>
<tr><td>a DaemonSet not covering enough nodes</td><td>a PodDisruptionBudget blocking a drain; the real eviction order when several preemption plans tie</td></tr>
</tbody></table>
<p>Two real stories show that gap. One: according to the k8s.af summary, Reddit's "Pi-Day" incident of 14/03/2023 happened when they upgraded a cluster from 1.23 to 1.24: the label <code>node-role.kubernetes.io/master</code> was gone, and network configuration relying on that label picked the wrong nodes. Every file was syntactically fine; only the <em>key name</em> changed. The lesson for scheduling is this lesson's own inference (not part of the original story): taints, tolerations, nodeSelector and affinity all pick nodes <em>by key name</em>, so before every upgrade you must find every place that mentions the control-plane label (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). Two, cuongthai.com's own incident of 18/08/2026: green build, green push, green swap, yet the API was dead with 502 for about seven minutes because of the wrong Dockerfile — "a green build does not mean the image runs". The scheduling version of that sentence: <em>a green dossier does not mean the pod runs in the right place</em>. That is why the milestone demands both: a dossier passing the cross-check AND four pieces of evidence measured on the cluster.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents told by the teams themselves; read it to see that cluster faults are rarely in exactly one file.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting "14/14" more than a measurement.</strong> The checker is green only when the dossier <em>agrees with itself</em>. If someone removes the taint from the real node by hand, the dossier in Git stays green while the fence is gone. The dossier and the on-cluster measurement complement each other; the lasting way to keep them in step is one single route for changing taints/labels (through Git, not by hand) — you will meet that again in the final project.</p></div>
<p><strong>The bad-actor corner / the clumsy user.</strong> Anyone who can create pods in a namespace can declare a high <code>priorityClassName</code> and a "tolerate every taint" toleration to squeeze into a reserved node and evict another team's pods. The fence is an administration policy, not the scheduler: resource quotas tied to priority classes and the right to create workloads per namespace — covered in chapter 8 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>).</p>

<h3>13. With cuongthai.com: one VPS, one Compose, one script — and when this mechanism becomes worth it</h3>
<p>cuongthai.com runs on ONE 6 GB VPS, so the problem "where does the pod go" does not exist: there is one place. But the <em>deeper</em> scheduling problem is still there — two jobs fighting over one resource with nobody deciding who yields. cuongthai.com's own real story: building images on the VPS itself was once killed by the operating system for running out of RAM (exit 137), and the build cache once swelled to 7.6 GB on the disk that holds PostgreSQL. The cure was a hand-made "scheduling" decision: <em>heavy builds moved to the home machine</em>, the VPS only pulls images. That is exactly this lesson's "reserved node", written as a habit instead of a taint: the production node (the VPS) accepts only serving work, the build node (the home machine) takes the heavy work. As for "who gets killed when RAM runs out", the VPS hands that to the Linux kernel's out-of-memory killer (OOM killer — lesson <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1</a>); cuongthai.com has no priority ladder.</p>
<p>When is chapter 7's machinery worth it? When there are <strong>many machines with different traits</strong> (GPU or not, SSD/HDD, several zones), <strong>several teams</strong> sharing them and nobody wants to remember "which job runs on which machine", and you need <strong>automatic yielding by priority</strong> when the cluster is full. With one VPS and one script, the "scheduling dossier" shrinks to a Compose file and a habit; do not build a cluster just to have a taint.</p>

<h3>14. How it works at a company</h3>
<ul><li><strong>The scheduling dossier in Git, checked in CI:</strong> node-pool labels/taints, PriorityClasses, add-on DaemonSets live in the same infrastructure repo; a merge request runs checks like 01 (many teams use existing manifest and policy checkers plus a few self-written checks). Changing the taint of a node that already runs workloads is a change request — especially <code>NoExecute</code>, because it evicts running pods (lesson 7.2).</li><li><strong>The priority ladder is owned by the platform team:</strong> developers do not invent PriorityClasses; there are few classes (a handful, named by role), each with a responsible owner and a matching quota (chapter 8). Careless high classes are the fastest way to make everything "important" so nothing is protected.</li><li><strong>A reserved node = a label + a taint at the same time:</strong> for GPU/expensive nodes both halves are created in the same place (node-pool configuration or the machine-building tool) so no node has only one half. You check both by simulation first and by <code>get pods -o wide</code> afterwards.</li><li><strong>The "Pending pod" runbook:</strong> everyone on call follows one sequence — <code>describe pod</code>, read each FailedScheduling piece, compare with the node's taints/labels/requests — and writes it down. Lesson 7.1 gives the question tree; chapter 10 extends it.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the scheduler sits in the control plane run by the provider, but taints, labels, PriorityClasses, add-on DaemonSets, quotas and upgrades are still your team's job. A reserved node pool is usually declared in the provider's pool configuration — read their documentation to see where taints/labels go.</li><li><strong>Intern DevOps in week one:</strong> usually asked to read, run checks, write runbooks and build lab clusters; nobody hands a newcomer the right to taint a production node. Bringing the habit "cross-check first, measure after, record the evidence" is how you earn points.</li></ul>

<h3>15. The interviewer will ask</h3>
<ul><li><strong>Intern/fresher — "A pod sits in Pending. What do you do first?"</strong> Model answer: <code>kubectl describe pod</code>, scroll to Events, read the <code>FailedScheduling</code> sentence piece by piece (untolerated taint, selector mismatch, not enough CPU) and compare with the nodes; if it is CPU, compare requests with allocatable using <code>kubectl describe node w1 | grep -A8 "Allocated resources"</code> (are the summed requests near allocatable — <code>kubectl top</code> is no substitute because it measures usage). Follow-up: "why does the scheduler count by <em>request</em>, not real usage?" — because the request is the number on the books that the scheduler knows when it places the pod. Common mistake: delete and re-create the pod, or blame the application.</li><li><strong>Fresher — "How do you make a GPU node accept only training pods?"</strong> Model answer: put a <em>taint</em> on the node (pushes ordinary pods away) <em>and</em> a label on the node + nodeSelector/affinity on the pod (attracts), plus a toleration on the pod (the permit). Follow-up: "does a toleration force the pod onto that node?" — no, it only permits. Common mistake: mentioning only the taint, or thinking a toleration forces.</li><li><strong>1–2 years — "The cluster is full and the PostgreSQL pod is Pending. How do you handle it and prevent it?"</strong> Model answer: check whether it is Pending from real CPU or from a constraint; a stop-gap is a high PriorityClass for PostgreSQL so it preempts background work, long-term is more nodes or per-team quotas. Follow-up: "why not give every pod a high priority?" — careless high classes make preemption evict constantly and nothing is protected any more; and a victim is re-created and then Pending. Common mistake: not mentioning <code>preemptionPolicy: Never</code> for a job that must not evict anyone.</li><li><strong>3+ years — "Design scheduling for a multi-team cluster with a GPU node."</strong> Model answer: reserved node pools (label + taint created together), a priority ladder with few classes owned by the platform team, quotas tied to priority classes, topology spread for multi-replica services, a dossier in Git with cross-checks in CI, a Pending runbook, and monitoring for long-Pending pods. Follow-up: "how do you measure that the dossier and the cluster still agree?" — a cross-check of files plus measurements on the live cluster. Common mistake: listing features without saying how to check them.</li></ul>

<h3>16. 🚀 Stretch challenges</h3>
<ul><li>Add check K15 to <code>checks.mjs</code>: "every Deployment with 2 or more replicas must have topologySpreadConstraints or podAntiAffinity" — then write a new fault in <code>00-dung-hong.mjs</code> for K15 to catch (remember to raise "14" to "15" wherever the lesson copies it).</li><li>In a copy of <code>tot/</code>, change <code>g1</code>'s taint to <code>PreferNoSchedule</code> and run 03: does kind A enter <code>g1</code>? Write down why a "soft" fence is not enough for a GPU node.</li><li>Extend the simulated scheduler to count memory too (<code>requests.memory</code>); add a pod with enough CPU but not enough memory and see how K13 catches it.</li></ul>

<h3>🛠 Project milestone 7 — a fake GPU node + a priority ladder + scheduling evidence</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–6). Milestone 6 proved you can <em>measure</em> the network layer by layer; milestone 7 proves you can <em>control</em> where pods land — and prove it with both files and measurements. You have written small pieces of it along the chapter: <code>so-tay-pending.md</code> (7.1), <code>node-gpu-gia-lap.md</code> (7.2, 7.3) and <code>priority-classes.yaml</code> (7.4) — this milestone gathers them into one submittable dossier.</p>
<h3>✅ Required for the milestone</h3>
<ol><li>The directory <code>labflow-cluster/moc7/</code> in Git contains: <code>hoso/tot/</code> (the scheduling dossier of YOUR CLUSTER, made from <code>tot/</code> and edited to match your real node and workload names), <code>ho-so-moc7.yaml</code>, <code>docs/kiem-cheo.txt</code> (output of 01 on your dossier, 0 checks ✗), <code>docs/hai-nua.txt</code> (G2), <code>docs/chiem-cho.txt</code> (G3), <code>docs/ds.txt</code> (G4), <code>docs/cham-moc7.txt</code>, <code>so-tay-pending.md</code>, <code>node-gpu-gia-lap.md</code> and <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> prints 0 checks ✗ BEFORE you apply anything to the cluster (you may add checks of your own, as long as the README explains them).</li><li>The fake GPU node has BOTH a <code>NoSchedule</code> (or <code>NoExecute</code>) taint AND a label of its own; your GPU pod has a toleration AND a nodeSelector or required affinity; the grader computes by itself that this pod can reach exactly that node and an ordinary pod cannot.</li><li>The priority ladder protects PostgreSQL with the highest class, has a report class with <code>preemptionPolicy: Never</code> and the lowest class for background work; <code>node-gpu-gia-lap.md</code> or the README says why each class sits where it does.</li><li>Four pieces of evidence C1–C4 measured on your cluster, each with the COMMAND you typed: C1 the FailedScheduling event of the selector-only pod; C2 the pod with both halves running on the GPU node; C3 a Preempted event; C4 the DaemonSet present on every node.</li><li>The two CKA-style tasks of section 10 pass <code>06-cham-de.mjs</code>.</li><li><code>node 05-cham-moc7.mjs ho-so-moc7.yaml</code> reports a final score of 10/10. The score is measured — if an item cannot be done, write the reason in the README instead of filling it in to look good. The README lists the command that produced each field, a paragraph "what happened outside the plan", and the <code>deTai</code> field with a line from the table below. The repo has the tag <code>moc-7</code>.</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Add an "API" Deployment with two replicas spread by hostname (soft) and write one line "why not required anti-affinity here" (lesson 7.3).</li><li>Run a second scenario for C1: change the G1 taint to <code>NoExecute</code> while an ordinary pod is running on the GPU node, watch the pod get evicted, then record why maintenance usually does not use <code>NoExecute</code> (lesson 7.2).</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 coursework</td><td>A three-row table: which coursework service must be protected (the database), which yields (background jobs, reports), and a paragraph on why a team without a GPU node should still have a priority ladder</td></tr>
<tr><td>(b) A "toy bank" cluster</td><td>Add a priority class for the payment service above every other class and a check K15 of your own (e.g. the payment service must have two replicas spread over different nodes)</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>One priority class and one node label per team; write the line "team A may not tolerate team B's taint" and why quotas per class (chapter 8) are the missing fence</td></tr>
<tr><td>(d) A cluster with a fake GPU node for AI jobs</td><td>This is the heaviest milestone of this topic: record both halves, the four pieces of evidence, and a paragraph "when a real GPU arrives, which lines you change" (label/taint from the node-building tool, a device plugin declaring an extended resource — lesson 7.2)</td></tr>
<tr><td>(e) Free choice</td><td>2–3 sentences: which workload of your topic must be protected when the cluster is full, which yields, and which command you measure it with</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-cheo.mjs</code> on your dossier prints 0 checks ✗ before you apply it to the cluster.</li><li>The GPU node has both a taint and a label; the GPU pod has both a toleration and a selector/affinity; an ordinary pod cannot enter the GPU node — proven by G2.</li><li>C1–C4 all have a command and a result; G5 is cleaned up (or the README says exactly what you kept and why).</li><li><code>05-cham-moc7.mjs</code> reports a final score of 10/10, the README gives the command for every field; the repo has the tag <code>moc-7</code>.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + tag <code>moc-7</code></li><li>the file <code>docs/kiem-cheo.txt</code> and the last line of <code>docs/cham-moc7.txt</code></li></ul>
<p>A completed-milestone sample: this is a SAMPLE dossier invented by the lesson (not real measurements) so you can see the shape of the file you must fill; the paths in the sample are the lesson repository's — in your repository change them to <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: d            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-7-6-lab/tot     # thư mục hồ sơ lập lịch của BẠN (ở repo bạn: hoso/tot)
gpu:
  nodeFile: chay/cka-7-6-lab/tot/nodes.yaml
  node: g1
  podFile: chay/cka-7-6-lab/tot/workloads.yaml
  deployment: gpu-trainer
  chungMinh:
    podThuongKhongVaoGpu: true      # đo bằng kubectl get pods -o wide
    podChiTolerationRoiNodeThuong: true
    podDuHaiNuaVaoGpu: true
uuTien:
  file: chay/cka-7-6-lab/tot/priority-classes.yaml
  postgres: labflow-critical
  baoCao: labflow-report-wait
  nen: labflow-batch
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl describe pod pod-thuong-gpu | grep -A3 Events", ketQua: true }
  - { ma: C2, lenh: "kubectl get pods -o wide -l app=gpu-trainer", ketQua: true }
  - { ma: C3, lenh: "kubectl get events --field-selector reason=Preempted", ketQua: true }
  - { ma: C4, lenh: "kubectl get pods -A -o wide | grep node-exporter", ketQua: true }
deThi:
  A: chay/cka-7-6-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-7-6-lab/de-thi/nop-b-dung.yaml
readme: { lenhChoTungTruong: true }</code></pre>
<p>Grader 05 is a SIMULATION: it reads the submitted dossier and applies the lesson's rubric (five groups × 2 points; it recomputes the cross-check, the allowed nodes and the priority ladder itself instead of trusting a self-declared score) — it is not Kubernetes' or the Linux Foundation's rubric. Run on the sample dossier and on a sample faulty dossier (the dossier directory switched to <code>hong/</code>, the postgres class set to the lowest class, the C3 command removed, submission A missing its label, the README missing its commands); then run it on your own:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc7-mau.yaml
✓ 1 Hồ sơ lập lịch trong Git qua 14 phép kiểm chéo: 2/2
✓ 2 Node GPU giả lập: taint đẩy + nhãn hút: 2/2
✓ 3 Thang ưu tiên: ai được bảo vệ, ai chịu nhường: 2/2
✓ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh: 2/2
✓ 5 Hai tác vụ đề thi qua bộ chấm 06 + README ghi lệnh: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc7-loi.yaml
✗ 1 Hồ sơ lập lịch trong Git qua 14 phép kiểm chéo: 0/2 ← 14 phép còn ✗ (K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14; cần 0)
✓ 2 Node GPU giả lập: taint đẩy + nhãn hút: 2/2
✗ 3 Thang ưu tiên: ai được bảo vệ, ai chịu nhường: 1,5/2 ← labflow-batch không phải lớp cao nhất của bạn (postgres phải được bảo vệ nhất)
✗ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh: 1,5/2 ← C3 chưa ghi lệnh
✗ 5 Hai tác vụ đề thi qua bộ chấm 06 + README ghi lệnh: 0,75/2 ← tác vụ A: node được phép tới = [w1, w2, w3], cần [w3]; README chưa ghi lệnh cho từng trường
Điểm: 5,75/10</div>
<p>The submission bundle (run inside <code>labflow-cluster/moc7</code>; replace <code>&lt;path&gt;</code> with where you keep the lesson):</p>
<pre><code class="language-bash"># the checkers look for chay/… in the current folder: link it once, keep it out of Git
ln -s &lt;path&gt;/chay chay &amp;&amp; echo chay &gt;&gt; .gitignore
mkdir -p docs
node chay/cka-7-6-lab/01-kiem-cheo.mjs hoso/tot | tee docs/kiem-cheo.txt
node chay/cka-7-6-lab/05-cham-moc7.mjs ho-so-moc7.yaml | tee docs/cham-moc7.txt
git tag moc-7</code></pre>

<h3>✅ Reference solution (read only after you have tried)</h3>
<p><strong>(1) The thirteen faults of <code>hong/</code></strong> — each row: file, symptom if you trusted the dossier, fix:</p>
<table><thead><tr><th>Fault</th><th>The break and its symptom</th><th>Fix</th></tr></thead><tbody>
<tr><td>B01 (K01)</td><td><code>priority-classes.yaml</code>: <code>labflow-critical</code> uses <code>scheduling.k8s.io/v1beta1</code> — not the current version; <code>kubectl apply</code> may not accept it, or you get stuck on an upgrade</td><td>back to <code>scheduling.k8s.io/v1</code></td></tr>
<tr><td>B02 (K02)</td><td><code>labflow-batch</code> is also <code>globalDefault: true</code> — two default classes; the apiserver allows only one. If the batch class wins, every pod without a class gets the lowest priority and is evicted first</td><td>only <code>labflow-default</code> keeps <code>globalDefault: true</code></td></tr>
<tr><td>B03 (K03)</td><td><code>labflow-critical</code> has <code>value: 2000000000</code> — above one billion, in the range for system classes; rejected</td><td><code>100000</code></td></tr>
<tr><td>B04 (K04)</td><td><code>api</code> says <code>labflow-crit</code>: the pod is rejected at creation, the Deployment sits at 0/2, the error is on the ReplicaSet and not on the Deployment</td><td>fix the class name; look at <code>kubectl describe rs</code></td></tr>
<tr><td>B05 (K05)</td><td><code>postgres</code>: <code>disk: sdd</code> — no node has that label; the database is Pending forever</td><td><code>disk: ssd</code></td></tr>
<tr><td>B06 (K06)</td><td><code>gpu-notebook</code>: toleration key <code>labflow.io/accelerators</code> (extra s) — matches no taint; the notebook is Pending, the GPU node misses a guest</td><td>key <code>labflow.io/accelerator</code></td></tr>
<tr><td>B07 (K07)</td><td><code>gpu-trainer</code> lost its <code>nodeAffinity</code>: only the toleration is left — Running on <code>w1</code>/<code>w2</code>, taking 2 CPU of an ordinary worker while the GPU node idles; no Pending, no warning</td><td>restore a required nodeAffinity (or nodeSelector) to <code>labflow.io/accelerator=gpu-fake</code></td></tr>
<tr><td>B08 (K08)</td><td><code>web</code> has <code>tolerations: [{operator: Exists}]</code>: it may enter the control plane and the GPU node, breaking the fence</td><td>delete the toleration block</td></tr>
<tr><td>B09 (K09)</td><td><code>api</code> dropped <code>resources.requests</code>: when filtering the scheduler counts 0 CPU and when scoring it uses a small default, so the pod still gets stuffed onto one node; a pod without requests also falls in the lowest QoS class (BestEffort — lesson 7.4) so it is evicted first under node pressure</td><td>add <code>requests.cpu: 500m</code></td></tr>
<tr><td>B10 (K10)</td><td><code>api</code>: the spread selector <code>app: apii</code> does not match the pod label — it always counts 0, two replicas may share one node</td><td><code>app: api</code></td></tr>
<tr><td>B11 (K11)</td><td><code>web</code>: <code>topologyKey: topology.kubernetes.io/zones</code> — no node has that label, <code>DoNotSchedule</code> rejects every node, web is Pending</td><td><code>topology.kubernetes.io/zone</code></td></tr>
<tr><td>B12 (K12)</td><td><code>node-exporter</code> lost its control-plane toleration: <code>cp1</code> has no monitoring agent — exactly the most important node</td><td>restore the toleration <code>node-role.kubernetes.io/control-plane</code> (Exists, NoSchedule)</td></tr>
<tr><td>B13 (K14)</td><td><code>static-pods/labflow-heartbeat.yaml</code> was written as <code>kind: Deployment</code>: not a Pod; the kubelet cannot build a pod from that file</td><td><code>apiVersion: v1</code>, <code>kind: Pod</code></td></tr>
</tbody></table>
<p><strong>(2) Section 5.</strong> <code>api-burst-1</code> needs 1.5 CPU while each worker has only 0.9 left; priority 100000 is above <code>batch-fill</code> (1000) so it can preempt. Each worker has exactly one priority-1000 pod to evict, the two plans tie, and the simulation picks by node name ⇒ <code>w1</code>. <code>report-late</code> (50000) is also above <code>batch-fill</code> but <code>Never</code> forbids evicting, so it just waits. Remove <code>Never</code> from the class (try it in a copy, see the Practice part) and it evicts <code>batch-fill-2</code> on <code>w2</code>. The victim: the Deployment creates a replacement pod and that pod is Pending because no room is left.</p>
<p><strong>(3) Section 6.</strong> A → w1, w2; B → w1, w2, g1; C → no node (Pending); D → g1. A toleration alone (B) is not enough because it also admits every ordinary node; a selector alone (C) is not enough because the taint still blocks.</p>
<p><strong>(4) Section 8, the self-check questions.</strong> G2: the selector-only pod is Pending because each node is rejected for a different reason — cp1 and w2 for an untolerated taint, w1 for not matching the selector. G3: pod-critical is not on w2 because w2 has a taint pod-critical does not tolerate; not on cp1 because of the control-plane taint.</p>

<h3>17. Related knowledge — where to go next</h3>
<ul><li>Next lesson in this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-7-quiz">7.7 — chapter 7 quiz (8 scenario questions)</a>.</li><li>To be learned in depth in chapter 8: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">lesson 8.1</a> (ResourceQuota — limits that can be tied to priority classes) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">lesson 8.3</a> (one namespace per team combining quota, RBAC and NetworkPolicy); in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">lesson 10.1</a>: the debugging tree from symptom to component; in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">lesson 13.3</a>: the game day of breaking the cluster and fixing it against the clock.</li><li>Draining and cordoning for node maintenance — automatic taints and evicted pods: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>.</li><li>Splitting a problem by layer when debugging: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">the debugging-with-method course, lesson 6.1</a>; the OOM killer and cgroups: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux course, lesson 14.1</a>.</li><li>The <a href="/courses/kubernetes">Kubernetes</a> course (the application foundation — request/limit, PodDisruptionBudget, HPA; mostly still being written, to be learned in depth there) and <a href="/courses/incident-response">Incident Response</a> (being written): runbooks for a choked node.</li><li>Career path: <a href="/roadmap/devops">DevOps roadmap</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>From the root of the lesson repository, run <code>node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/tot</code> and <code>… /hong</code>; copy the three ✗ lines you find scariest into the README and classify each: Pending, rejected, or silently in the wrong place.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code>, change <code>disk: ssd</code> to <code>disk: sdd</code> in <code>workloads.yaml</code>, run 01 on the copy again — confirm K05 and K13 both report; then delete the copy.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code> again, delete the line <code>preemptionPolicy: Never</code> from <code>priority-classes.yaml</code>, run <code>node chay/cka-7-6-lab/02-xep-cho.mjs tmp/tot-thu</code>: whom does <code>report-late</code> evict now, and why that victim?</li><li>Fill in the table four pod kinds × nodes allowed FIRST, then run <code>03-gpu-hai-nua.mjs</code> and strike out the cells you guessed wrong.</li><li>(With a cluster) do G1 and G2 on your cluster, copy the FailedScheduling line of <code>pod-chi-selector</code> into the README, then clean up with G5.</li></ol><p><strong>Done when:</strong> 01 on <code>tot/</code> ends with a summary line of 14 checks ✓ and 0 ✗, and on <code>hong/</code> with 0 ✓ and 14 ✗; in step 3 you name the victim pod and the reason; the table of step 4 matches the output.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scheduler</span><span class="v">the component that picks a node for a pod that has none: filters out invalid nodes, then scores the rest</span></div>
  <div class="kv"><span class="k">Taint ("reserved room" sign)</span><span class="v">a <code>key=value:effect</code> mark on a node that pushes away pods without a permit</span></div>
  <div class="kv"><span class="k">Toleration (the permit)</span><span class="v">declared on a pod, allows entry to a node with a matching taint; does not force the pod there</span></div>
  <div class="kv"><span class="k">nodeSelector / node affinity</span><span class="v">rules by node label; the "attracting" half of a reserved node</span></div>
  <div class="kv"><span class="k">PriorityClass</span><span class="v">a table turning a name into a number; a higher number is placed first and may take the place of a lower one</span></div>
  <div class="kv"><span class="k">Preemption</span><span class="v">evicting lower-priority pods from a node so a higher-priority pod has room; <code>preemptionPolicy: Never</code> turns the eviction off</span></div>
  <div class="kv"><span class="k">DaemonSet / static pod (one pod per node)</span><span class="v">two routes to exactly one pod on each node: through the cluster's controller, or through a file the kubelet reads</span></div>
  <div class="kv"><span class="k">Scheduling dossier (a name this lesson invents)</span><span class="v">the set of files that decide where pods go; cross-checking means checking the files agree with each other</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Scheduling breaks where files disagree rather than inside a single file; a cross-check catches mismatches between labels, taints, tolerations, priority class names, requests and DaemonSets before touching the cluster.</li><li>A reserved node needs TWO halves: a taint that pushes ordinary pods away and a label + selector/affinity that attracts the right ones; a toleration is only a permit, not a force.</li><li>The most dangerous fault is the silent one: a pod in the wrong place is not Pending and raises no alarm — a green dossier does not prove where things run.</li><li>A higher-priority pod preempts lower ones; <code>preemptionPolicy: Never</code> lets a job queue ahead without evicting anyone; the victim is re-created and may be Pending.</li><li>The simulation keeps the filtering, priority and preemption rules but drops memory, PDB, network and real scoring: always complement it with measurements on the cluster (<code>describe pod</code>, <code>get pods -o wide</code>, <code>get events</code>).</li><li>With one VPS + Compose, "scheduling" is the operator's decision (build on the home machine); chapter 7's machinery is only worth it with many machines of different traits, several teams and a need for automatic yielding.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Taints and Tolerations</span><span class="lc-sub">The three effects, how a toleration matches, automatic taints from node conditions — the source of checks K06–K08.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Assigning Pods to Nodes</span><span class="lc-sub">nodeSelector, node affinity, pod affinity/anti-affinity; the "attracting" half of a reserved node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Priority and Preemption</span><span class="lc-sub">PriorityClass, the one-billion limit, globalDefault, preemptionPolicy — the source of K02–K04 and section 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Create static Pods</span><span class="lc-sub">staticPodPath and the rules for static pod files; the source of check K14.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents told by the teams themselves, including an upgrade that renamed a node label.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Lab + Mốc dự án 7</span>
<h2>Hồ sơ lập lịch của cụm LabFlow: kiểm chéo 14 phép, xem scheduler xếp chỗ và chiếm chỗ, dựng node GPU giả lập bằng taint + nhãn, rồi chứng minh trên ba máy ảo — Mốc dự án 7</h2>
<p class="lead">Năm bài của chương 7 dạy từng mảnh: scheduler lọc rồi chấm điểm (7.1), taint và toleration (7.2), affinity và topology spread (7.3), PriorityClass và chiếm chỗ (7.4), static pod và DaemonSet (7.5). Bài này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm chéo 14 phép trên "hồ sơ lập lịch" của cụm LabFlow nằm trong Git, tìm 13 chỗ sai trong bản hỏng, xem một cụm gần đầy chiếm chỗ ra sao, rồi làm thật trên ba máy ảo — gắn nhãn + taint cho một node "GPU giả lập", chứng minh pod thường không vào được, và cho một pod quan trọng đuổi pod việc nền. Đó là Mốc dự án 7 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-7-6-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-7-6-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 7: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a> (scheduler lọc rồi chấm điểm; <em>request</em> chứ không phải mức dùng thật quyết định chỗ; đọc sự kiện FailedScheduling), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> (taint đẩy, toleration chỉ cho phép — không ép pod tới; muốn "hút" phải thêm nhãn), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> (node affinity, pod anti-affinity, topology spread; ràng buộc quá chặt gây Pending vĩnh viễn), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a> (PriorityClass là bảng đổi tên ra số; preemption đuổi pod ưu tiên thấp hơn; <code>preemptionPolicy: Never</code>), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-5-static-daemonset">7.5</a> (static pod do kubelet dựng từ tệp; DaemonSet cần toleration mới vào được node có taint). Bài này KHÔNG giảng lại; nó cho bạn chạy chúng cùng lúc và kiểm.</p></div>

<h3>1. Đề bài: ticket bàn giao lập lịch</h3>
<p>Tình huống do bài tự đặt (không phải sự cố thật). Bạn là người trực cụm LabFlow — ba máy ảo <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> bạn dựng từ chương 2. Đội viết ticket:</p>
<blockquote><p><strong>LAB-7 — Bàn giao lập lịch.</strong> (1) Cần một node "GPU giả lập" chỉ nhận pod huấn luyện — chưa có GPU thật, nhưng quy trình phải đúng như khi có. (2) PostgreSQL và API phải được bảo vệ khi cụm chật; job báo cáo cuối tuần được xếp trước việc nền nhưng KHÔNG được đuổi ai. (3) Agent giám sát phải chạy trên MỌI node, kể cả control plane và node GPU. (4) Có một static pod "heartbeat" trên một node. Trước khi áp bất cứ thứ gì lên cụm, cho tôi xem hồ sơ lập lịch trong Git qua được bộ kiểm.</p></blockquote>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-cheo.mjs</code> trên <code>tot/</code> (phải 14/14 ✓) và trên <code>hong/</code>; với mỗi trong 13 chỗ sai của <code>hong/</code> ghi <em>triệu chứng nếu tin hồ sơ</em> và <em>chỗ sửa</em> (mục 4).</li><li>Chạy <code>02-xep-cho.mjs</code>; giải thích bằng lời vì sao <code>api-burst-1</code> đuổi <code>batch-fill-1</code>, vì sao <code>report-late</code> chỉ chờ mà không đuổi ai, và chuyện gì xảy ra với nạn nhân sau đó (mục 5).</li><li>Chạy <code>03-gpu-hai-nua.mjs</code>; điền bảng "bốn kiểu pod × node được phép tới" từ trí nhớ TRƯỚC khi xem output (mục 6).</li><li>Chạy <code>04-kubectl-sinh.mjs</code>; đối chiếu manifest kubectl sinh ra với tệp trong hồ sơ (mục 7).</li><li>Trên ba máy ảo làm G1–G5 (mục 8): nhãn + taint, hai nửa của node GPU, một lần chiếm chỗ thật, DaemonSet trên mọi node, dọn dẹp.</li><li>Làm hai tác vụ kiểu CKA (mục 10) và cho chúng qua <code>06-cham-de.mjs</code>.</li><li>Làm Mốc dự án 7 (phần 🛠 bên dưới) và cho <code>05-cham-moc7.mjs</code> in <code>Điểm: 10/10</code>.</li></ol>

<h3>2. Hồ sơ lập lịch là gì, và vì sao phải kiểm chéo</h3>
<p>"Hồ sơ lập lịch" là tên bài tự đặt cho <strong>mọi tệp quyết định pod ở đâu</strong>: nhãn và taint của node, thang ưu tiên, workload, DaemonSet, static pod. Trong toà nhà của chương 0 đó là <em>sổ xếp phòng</em>: node là phòng, taint là biển "phòng dành riêng", toleration là giấy phép vào phòng đó, nhãn là số phòng/tính chất phòng, PriorityClass là bảng ưu tiên khi hết phòng. Mỗi tệp tự nó đúng cú pháp; lỗi nằm ở <strong>chỗ hai tệp nói không khớp nhau</strong> — taint đặt ở <code>nodes.yaml</code> mà không workload nào có toleration; workload nhắc một PriorityClass chưa ai tạo. Cú pháp thì <code>kubectl apply</code> báo; "không khớp nhau" thì cụm vui vẻ nhận rồi để pod Pending lặng lẽ.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Viết hồ sơ</div><div class="lz-nsub">Sáu nhóm tệp trong Git (bảng dưới) — nguồn sự thật, không phải những gì bạn gõ tay lên cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chéo (01)</div><div class="lz-nsub">Mười bốn phép tìm chỗ hai tệp lệch nhau; chạy được trên laptop, trước khi chạm cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xếp thử (02, 03)</div><div class="lz-nsub">Mô phỏng scheduler: pod nào Pending, ai bị chiếm chỗ — vẫn chưa chạm cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Áp lên cụm</div><div class="lz-nsub"><code>kubectl apply</code> và các lệnh gắn nhãn/taint — việc duy nhất làm thay đổi cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đo trên cụm</div><div class="lz-nsub"><code>get pods -o wide</code>, <code>describe pod</code>, <code>get events</code> — kiểm điều mô phỏng không biết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ghi bằng chứng</div><div class="lz-nsub">Lệnh + kết quả vào <code>docs/</code>; bằng chứng nằm trong Git cùng hồ sơ.</div></div></div>
</div>
<table><thead><tr><th>Tệp trong tot/</th><th>Chứa gì</th><th>Bài dạy</th></tr></thead><tbody>
<tr><td><code>nodes.yaml</code></td><td>bốn node (cp1, w1, w2, g1): nhãn, taint, CPU cấp phát được</td><td>7.1, 7.2</td></tr>
<tr><td><code>priority-classes.yaml</code></td><td>bốn lớp tự đặt; <code>labflow-default</code> là globalDefault</td><td>7.4</td></tr>
<tr><td><code>workloads.yaml</code></td><td>bảy workload: postgres, api, web, gpu-trainer, gpu-notebook, batch-fill, report-weekly</td><td>7.1–7.4</td></tr>
<tr><td><code>daemonsets.yaml</code></td><td>node-exporter (mọi node), gpu-probe (chỉ node GPU)</td><td>7.5</td></tr>
<tr><td><code>kubelet-config.yaml</code> + <code>static-pods/</code></td><td>đường dẫn static pod và một tệp Pod heartbeat</td><td>7.5</td></tr>
<tr><td><code>pods-den-them.yaml</code></td><td>hai pod "đến sau" để thử cụm gần đầy</td><td>7.4</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Mô phỏng này giữ gì, bỏ gì.</strong> Giữ: lọc theo taint/toleration, nodeSelector, required node affinity, topology spread <code>DoNotSchedule</code>, tổng <code>requests.cpu</code> so với <code>allocatable</code>; xếp hàng theo priority; chiếm chỗ. Bỏ: bộ nhớ, đĩa, cổng, volume, PodDisruptionBudget, mạng giữa node, kubelet thật, etcd thật, và công thức chấm điểm trọng số của scheduler thật (mô phỏng chọn node ít đầy hơn, hoà thì theo tên). Lưu ý về PodDisruptionBudget: PDB <em>không</em> phải ràng buộc cứng của chiếm chỗ — scheduler chỉ cố gắng tôn trọng PDB khi chọn nạn nhân và vẫn có thể vi phạm nếu không còn cách nào khác, nên đừng tin PDB sẽ chặn được preemption (PDB chỉ chặn chắc chắn việc đuổi tự nguyện như <code>kubectl drain</code>). Quy tắc lấy từ các trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taint-and-toleration</a>, <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">assign-pod-node</a>, <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">pod-priority-preemption</a>.</p></div>

<h3>3. Mã khởi đầu 1 — 01-kiem-cheo.mjs: mười bốn phép kiểm chéo</h3>
<p>Từ thư mục gốc của kho bài, chạy trên hồ sơ đúng. Mỗi dòng ✓/✗ là một phép; dòng ✗ có mũi tên <code>←</code> chỉ chỗ sai.</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/tot</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Hồ sơ: chay/cka-7-6-lab/tot
✓ K01 apiVersion và kind khớp bảng hiện hành
✓ K02 đúng một PriorityClass globalDefault
✓ K03 giá trị lớp người dùng ≤ 1 000 000 000
✓ K04 mọi priorityClassName được nhắc đều tồn tại
✓ K05 mọi nodeSelector/required affinity khớp ít nhất một node
✓ K06 taint tự đặt ⇄ toleration: không taint bỏ hoang, không toleration mồ côi
✓ K07 workload dung thứ taint riêng thì phải chọn đúng node đó (đẩy + hút)
✓ K08 workload thường không dung thứ "mọi taint" hay control-plane
✓ K09 mọi container có requests.cpu
✓ K10 labelSelector của topologySpread khớp nhãn của chính workload
✓ K11 topologyKey có trên mọi node ứng viên
✓ K12 DaemonSet phủ đúng tập node nó định phủ
✓ K13 bộ lập lịch mô phỏng xếp được mọi pod
✓ K14 static pod: kubelet-config có staticPodPath, mọi tệp là một Pod
Kết quả: 14/14 phép ✓, 0 phép ✗</div>
<p>Mười bốn phép đó, mỗi phép bắt một kiểu lỗi mà chương 7 đã dạy — và nói rõ chuyện gì xảy ra nếu bỏ qua:</p>
<table><thead><tr><th>Phép</th><th>Bắt lỗi gì</th><th>Nếu bỏ qua, trên cụm thật</th></tr></thead><tbody>
<tr><td>K01</td><td>kind và apiVersion lệch bảng hiện hành (vd PriorityClass phải là <code>scheduling.k8s.io/v1</code>)</td><td><code>kubectl apply</code> từ chối, hoặc phải đọc lại hướng dẫn di cư API khi nâng cấp</td></tr>
<tr><td>K02</td><td>không đúng một PriorityClass <code>globalDefault</code></td><td>hai lớp: apiserver không nhận lớp thứ hai; không lớp nào: pod không khai lớp có priority 0</td></tr>
<tr><td>K03</td><td>giá trị lớp tự đặt vượt một tỉ</td><td>dải trên một tỉ dành cho lớp hệ thống; apiserver từ chối giá trị đó</td></tr>
<tr><td>K04</td><td>pod nhắc <code>priorityClassName</code> chưa tồn tại</td><td>pod bị từ chối khi tạo — Deployment chỉ báo lỗi ở ReplicaSet</td></tr>
<tr><td>K05</td><td>nodeSelector/affinity không node nào khớp (vd <code>disk: sdd</code>)</td><td>Pending vĩnh viễn, không lỗi nào hiện ra lúc apply</td></tr>
<tr><td>K06</td><td>taint không ai dung thứ; toleration không khớp taint nào</td><td>node dành riêng nằm trống; hoặc pod mong vào node GPU mà không vào được</td></tr>
<tr><td>K07</td><td>có toleration cho taint riêng mà thiếu nhãn "hút"</td><td>pod GPU chạy ở node thường — im lặng, không Pending, không báo động</td></tr>
<tr><td>K08</td><td>workload thường dung thứ "mọi taint" hoặc control-plane</td><td>pod ứng dụng leo lên control plane và node GPU</td></tr>
<tr><td>K09</td><td>container thiếu <code>requests.cpu</code></td><td>khi lọc scheduler tính request 0; khi chấm điểm nó dùng mức mặc định nhỏ (khoảng 100m CPU / 200Mi) cho pod thiếu request nên vẫn bị nhồi vào một node tới quá tải</td></tr>
<tr><td>K10</td><td><code>labelSelector</code> của topology spread không khớp nhãn pod</td><td>luôn đếm 0 pod ⇒ ràng buộc rải đều vô tác dụng</td></tr>
<tr><td>K11</td><td><code>topologyKey</code> không có trên node ứng viên</td><td>với <code>DoNotSchedule</code>: không node nào hợp lệ ⇒ Pending</td></tr>
<tr><td>K12</td><td>DaemonSet không phủ đủ tập node nó định phủ</td><td>agent giám sát vắng đúng ở node bạn không nhìn</td></tr>
<tr><td>K13</td><td>mô phỏng không xếp được một số pod</td><td>tổng hợp các lỗi trên thành danh sách Pending cụ thể</td></tr>
<tr><td>K14</td><td>static pod không phải một tài liệu <code>kind: Pod</code>; thiếu <code>staticPodPath</code></td><td>kubelet không dựng được pod từ tệp đó</td></tr>
</tbody></table>
<p>K13 khác các phép còn lại: nó không đọc từng tệp mà <em>chạy</em> hồ sơ qua scheduler mô phỏng. Vì thế nó là phép "tổng": nhiều lỗi của K04–K11 rơi ra thành Pending ở đây.</p>

<h3>4. Bài tập đọc lỗi: mười ba chỗ sai của hong/</h3>
<p><code>hong/</code> được dựng từ <code>tot/</code> bằng <code>00-dung-hong.mjs</code> — mỗi sửa phải khớp đúng một chỗ, nếu không chương trình dừng. Chạy 01 trên nó:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Hồ sơ: chay/cka-7-6-lab/hong
✗ K01 apiVersion và kind khớp bảng hiện hành
    ← PriorityClass labflow-critical: apiVersion scheduling.k8s.io/v1beta1 ≠ scheduling.k8s.io/v1
✗ K02 đúng một PriorityClass globalDefault
    ← có 2 lớp globalDefault (cần đúng 1)
✗ K03 giá trị lớp người dùng ≤ 1 000 000 000
    ← labflow-critical value=2000000000 (&gt; 1e9, dải này dành cho lớp hệ thống)
✗ K04 mọi priorityClassName được nhắc đều tồn tại
    ← Deployment api: priorityClassName "labflow-crit" không có ⇒ pod bị từ chối khi tạo
✗ K05 mọi nodeSelector/required affinity khớp ít nhất một node
    ← Deployment postgres: không node nào khớp nodeSelector/affinity ⇒ Pending vĩnh viễn
✗ K06 taint tự đặt ⇄ toleration: không taint bỏ hoang, không toleration mồ côi
    ← Deployment gpu-notebook: toleration labflow.io/accelerators=gpu-fake:NoSchedule không khớp taint nào (sai khoá/giá trị/effect?)
✗ K07 workload dung thứ taint riêng thì phải chọn đúng node đó (đẩy + hút)
    ← Deployment gpu-trainer: dung thứ labflow.io/accelerator nhưng có thể rơi vào w1, w2 (thiếu nhãn "hút")
✗ K08 workload thường không dung thứ "mọi taint" hay control-plane
    ← Deployment web: toleration quá rộng ⇒ có thể vào control plane / node dành riêng
✗ K09 mọi container có requests.cpu
    ← Deployment api/api: thiếu requests.cpu ⇒ scheduler tính 0, node bị nhồi quá tải
✗ K10 labelSelector của topologySpread khớp nhãn của chính workload
    ← Deployment api: selector {"app":"apii"} không khớp nhãn pod {"app":"api"} ⇒ đếm luôn 0, không rải gì cả
✗ K11 topologyKey có trên mọi node ứng viên
    ← Deployment web: 4 node (cp1, w1, w2, g1) thiếu nhãn topology.kubernetes.io/zones
✗ K12 DaemonSet phủ đúng tập node nó định phủ
    ← DaemonSet node-exporter: thiếu pod ở cp1 (muốn 4 node, có 3)
✗ K13 bộ lập lịch mô phỏng xếp được mọi pod
    ← api-1: bị từ chối — priorityClassName "labflow-crit" không tồn tại
    ← api-2: bị từ chối — priorityClassName "labflow-crit" không tồn tại
    ← postgres-1: Pending — 0/4 node khả thi — 2 bị taint chặn, 2 sai nhãn/affinity
    ← web-1: Pending — 0/4 node khả thi — 4 thiếu nhãn miền
    ← web-2: Pending — 0/4 node khả thi — 4 thiếu nhãn miền
    ← gpu-notebook-1: Pending — 0/4 node khả thi — 2 bị taint chặn, 2 sai nhãn/affinity
✗ K14 static pod: kubelet-config có staticPodPath, mọi tệp là một Pod
    ← static-pods/labflow-heartbeat.yaml: phải là đúng một tài liệu kind Pod có containers (đang là Deployment)
Kết quả: 0/14 phép ✓, 14 phép ✗</div>
<p><strong>Việc của bạn:</strong> mười ba chỗ sai (B01–B13) làm cả mười bốn phép ✗ (K13 là hệ quả). Với mỗi chỗ, ghi hai thứ — <em>nếu tin hồ sơ này và áp lên cụm thì thấy triệu chứng gì</em>, và <em>sửa ở đâu</em>. Đáp án ở phần lời giải; đừng mở trước.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lỗi lặng lẽ nguy hiểm hơn lỗi ồn ào.</strong> Nhìn danh sách K13: <code>gpu-trainer</code> KHÔNG có mặt trong đó. Nó được xếp vui vẻ — vào <code>w1</code> hoặc <code>w2</code> chứ không vào node GPU, vì chỉ còn toleration mà thiếu nhãn "hút" (K07 mới bắt). Pod Pending thì có người thấy; pod chạy sai chỗ thì không ai thấy cho tới khi hoá đơn GPU hoặc hiệu năng huấn luyện kể lại. Vì vậy một hồ sơ "mọi pod đã Running" chưa chứng minh gì về <em>chỗ</em> chúng chạy.</p></div>

<h3>5. Mã khởi đầu 2 — 02-xep-cho.mjs: xếp chỗ và chiếm chỗ</h3>
<p>Giai đoạn 1 xếp toàn bộ hồ sơ <code>tot/</code>. Giai đoạn 2 cho hai pod đến sau khi cụm còn trống chừng 0,9 CPU mỗi worker: <code>api-burst</code> (lớp <code>labflow-critical</code>, xin 1,5 CPU) và <code>report-late</code> (lớp <code>labflow-report-wait</code> có <code>preemptionPolicy: Never</code>, cũng xin 1,5 CPU).</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/02-xep-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Bỏ qua: bộ nhớ, đĩa, cổng, PDB, mạng; chỉ tính requests.cpu. Hàng đợi sắp theo priority giảm dần.

== Giai đoạn 1: xếp mọi workload của chay/cka-7-6-lab/tot ==
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.1/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 batch-fill-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
Pending: 0, bị từ chối: 0

== Giai đoạn 2: api-burst (labflow-critical, 1,5 CPU) và report-late (labflow-report-wait, 1,5 CPU) đến sau ==
-- trước khi hai pod đến --
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.1/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 batch-fill-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
Preempted: batch-fill-1 (priority 1000) bị đuổi khỏi w1 để nhường api-burst-1 (priority 100000)
-- sau khi hai pod đến --
cp1  0.1/2 CPU  node-exporter-cp1
w1   3.6/4 CPU  node-exporter-w1 postgres-1 api-2 web-1 api-burst-1
w2   3.1/4 CPU  node-exporter-w2 api-1 report-weekly web-2 batch-fill-2
g1   3.2/4 CPU  node-exporter-g1 gpu-probe-g1 gpu-trainer-1 gpu-notebook-1
PENDING  report-late: 0/4 node khả thi — 2 bị taint chặn, 2 thiếu CPU [preemptionPolicy: Never ⇒ không đuổi ai]
PENDING  batch-fill-1: 0/4 node khả thi — 2 bị taint chặn, 2 thiếu CPU</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Hàng đợi theo priority</span><span class="lz-d">pod ưu tiên cao được xét trước; cùng mức thì theo thứ tự đến.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọc</span><span class="lz-d">bỏ node có taint chưa dung thứ, sai nhãn, vi phạm spread, thiếu CPU.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Còn node → chọn</span><span class="lz-d">chấm điểm node còn lại (mô phỏng: node ít đầy hơn; hoà thì theo tên).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hết node vì thiếu CPU</span><span class="lz-d">chiếm chỗ nếu cho phép (đuổi pod thấp hơn); <code>Never</code> hoặc không đuổi đủ ⇒ Pending.</span></div>
</div>
<p>Đọc output theo ba điều:</p>
<ul><li><strong>Giai đoạn 1.</strong> <code>postgres-1</code> chỉ tới được <code>w1</code> vì <code>nodeSelector: disk: ssd</code>; hai <code>web</code> rơi vào hai zone khác nhau (topology spread <code>DoNotSchedule</code>); mọi DaemonSet pod có mặt, kể cả <code>node-exporter-cp1</code> (nhờ toleration control-plane) và hai pod trên <code>g1</code>. <code>cp1</code> chỉ chứa agent — đúng ý đồ.</li><li><strong>Chiếm chỗ.</strong> Không worker nào còn 1,5 CPU. <code>api-burst-1</code> có priority 100000 cao hơn <code>batch-fill</code> (1000) nên mô phỏng tìm node mà đuổi bớt pod thấp hơn thì đủ chỗ. Hai node ngang nhau (đều đuổi đúng một pod ưu tiên 1000), mô phỏng phá hoà bằng tên node — nên nạn nhân là <code>batch-fill-1</code> trên <code>w1</code>. Ở cụm thật tiêu chí phá hoà đọc ở trang pod-priority-preemption; <strong>đừng dựa vào việc nạn nhân là pod nào</strong>. Mô phỏng cho pod chiếm chỗ vào node ngay lập tức, nhưng ở cụm thật thì không: scheduler đuổi nạn nhân, ghi <code>status.nominatedNodeName</code> của pod đến vào node đã chọn, và pod đó tạm ở <code>Pending</code> cho tới khi nạn nhân kết thúc xong grace period (mặc định 30 giây) rồi mới được bind và chạy <code>Running</code>.</li><li><strong>Never.</strong> <code>report-late</code> ưu tiên 50000 vẫn cao hơn <code>batch-fill</code>, nhưng <code>preemptionPolicy: Never</code> khiến nó chỉ chờ chỗ trống: dòng PENDING ghi rõ "không đuổi ai". Nạn nhân <code>batch-fill-1</code> cũng thành Pending — trên cụm thật Deployment sẽ tạo pod thay thế và pod đó cũng chờ.</li></ul>

<h3>6. Mã khởi đầu 3 — 03-gpu-hai-nua.mjs: taint đẩy, nhãn hút</h3>
<p>Đây là lõi của Mốc 7. Bốn kiểu pod trên bốn node của <code>tot/</code> (chỉ <code>g1</code> có taint <code>labflow.io/accelerator=gpu-fake:NoSchedule</code> và nhãn <code>labflow.io/accelerator=gpu-fake</code>). <strong>Trước khi chạy</strong>, tự điền bảng: mỗi kiểu pod được phép tới những node nào?</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-7-6-lab/03-gpu-hai-nua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
A  không toleration, không nhãn
   được phép tới: w1, w2
   bị loại: cp1:bị taint chặn; g1:bị taint chặn
B  chỉ toleration (có giấy phép, không có lý do tới)
   được phép tới: w1, w2, g1
   bị loại: cp1:bị taint chặn
C  chỉ nodeSelector (có lý do tới, không có giấy phép)
   được phép tới: (không node nào ⇒ Pending)
   bị loại: cp1:bị taint chặn; w1:sai nhãn/affinity; w2:sai nhãn/affinity; g1:bị taint chặn
D  nodeSelector + toleration
   được phép tới: g1
   bị loại: cp1:bị taint chặn; w1:sai nhãn/affinity; w2:sai nhãn/affinity</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Taint trên g1</span><span class="lz-v">ĐẨY: pod nào không có giấy phép thì bị lọc ra ở bước Filter.</span></div>
  <div class="lz-layer"><span class="lz-k">Toleration trên pod</span><span class="lz-v">GIẤY PHÉP: được phép vào g1 — nhưng cũng được phép vào mọi node không taint, nên KHÔNG ép pod tới g1.</span></div>
  <div class="lz-layer"><span class="lz-k">Nhãn trên g1 + nodeSelector/affinity trên pod</span><span class="lz-v">HÚT: chỉ còn g1 khớp — nhưng một mình nó không vượt qua taint.</span></div>
  <div class="lz-layer"><span class="lz-k">Cả hai nửa</span><span class="lz-v">Pod chỉ còn đúng một node khả thi: g1. Hồ sơ phải có CẢ HAI, và K06/K07 kiểm đúng điều này.</span></div>
</div>
<p>Kiểu B (chỉ toleration) là kiểu của <code>gpu-trainer</code> trong <code>hong/</code>; kiểu C (chỉ selector) cho Pending ngay — còn dễ thấy; kiểu D là hồ sơ đúng. Taint dùng <code>PreferNoSchedule</code> thay <code>NoSchedule</code> sẽ chỉ là "cố tránh" (bài 7.2) và không đủ làm hàng rào: bộ chấm Mốc 7 kiểm điều đó.</p>

<h3>7. Mã khởi đầu 4 — kubectl thật sinh PriorityClass và Deployment</h3>
<p>Không cần cụm, <code>kubectl</code> (client) sinh manifest bằng <code>--dry-run=client -o yaml</code>. Đây là cách làm trong phòng thi: sinh khung bằng lệnh, rồi sửa tay phần còn thiếu. Chương trình 04 gọi kubectl thật, rồi đọc lại bằng js-yaml và so với <code>tot/priority-classes.yaml</code>:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/04-kubectl-sinh.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1

$ kubectl create priorityclass labflow-report-wait --value=50000 --preemption-policy=Never "--description=Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai." --dry-run=client -o yaml
apiVersion: scheduling.k8s.io/v1
description: 'Job báo cáo: đứng trước hàng chờ nhưng không đuổi ai.'
kind: PriorityClass
metadata:
  name: labflow-report-wait
preemptionPolicy: Never
value: 50000

$ kubectl create deployment nightly-etl --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: nightly-etl
  name: nightly-etl
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nightly-etl
  strategy: {}
  template:
    metadata:
      labels:
        app: nightly-etl
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}

== So kubectl sinh ra với tot/priority-classes.yaml (lớp labflow-report-wait) ==
apiVersion        kubectl=scheduling.k8s.io/v1  tệp=scheduling.k8s.io/v1  ✓ khớp
kind              kubectl=PriorityClass  tệp=PriorityClass  ✓ khớp
value             kubectl=50000  tệp=50000  ✓ khớp
preemptionPolicy  kubectl=Never  tệp=Never  ✓ khớp
globalDefault     kubectl=(không in)  tệp=false  (kubectl bỏ trường mang giá trị mặc định false)</div>
<p>Hai điều đáng nhìn. Một: <code>kubectl create priorityclass</code> có đủ cờ <code>--value</code>, <code>--preemption-policy</code>, <code>--description</code> (và <code>--global-default</code>), nên lớp ưu tiên là thứ <em>không cần viết YAML tay</em>. Hai: <code>kubectl create deployment</code> sinh khung KHÔNG có <code>nodeSelector</code>, <code>tolerations</code> hay <code>priorityClassName</code> — mọi thứ của chương 7 bạn phải thêm tay vào <code>spec.template.spec</code>. Đó chính là hình dạng của tác vụ A ở mục 10.</p>

<h3>8. Trên ba máy ảo của bạn: node GPU giả lập, chiếm chỗ thật, DaemonSet (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Cần cụm ba máy dựng ở chương 2 (<code>cp1</code>, <code>w1</code>, <code>w2</code>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> hướng dẫn dựng máy). Nếu bạn dùng kind nhiều node, thay tên node bằng tên của bạn (<code>kubectl get nodes</code> cho biết). Các tệp YAML ở thư mục <code>chay/cka-7-6-lab/m7/</code>; đặt biến <code>M</code> trỏ tới đó. Ta dùng <code>w2</code> đóng vai node GPU — chưa có GPU thật, chỉ có nhãn và taint, đúng quy trình khi có GPU.</p>
<p><strong>G0 — kiểm cụm sống và tạo vùng tên riêng.</strong></p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl create namespace moc7</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> ba node cp1, w1, w2 đều ở cột STATUS = <code>Ready</code>, cp1 có ROLES là <code>control-plane</code>; lệnh tạo vùng tên in dòng báo đã tạo <code>moc7</code>. <strong>Đạt khi:</strong> ba node Ready — nếu một node NotReady, dừng lại và sửa (chương 10) trước khi làm tiếp.</p></div>
<p><strong>G1 — dựng node GPU giả lập: một nhãn "hút" và một taint "đẩy".</strong></p>
<pre><code class="language-bash">kubectl label node w2 labflow.io/accelerator=gpu-fake
kubectl taint node w2 labflow.io/accelerator=gpu-fake:NoSchedule
kubectl get node w2 --show-labels
kubectl describe node w2 | grep -A1 Taints</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai lệnh đầu mỗi lệnh in một dòng báo đã gắn nhãn / đã gắn taint cho node <code>w2</code>; cột LABELS của <code>w2</code> có <code>labflow.io/accelerator=gpu-fake</code>; phần Taints của <code>describe</code> có đúng <code>labflow.io/accelerator=gpu-fake:NoSchedule</code>. <strong>Đạt khi:</strong> thấy cả nhãn lẫn taint trên <code>w2</code>, và chưa pod ứng dụng nào của bạn bị đuổi (taint NoSchedule chỉ chặn pod MỚI — bài 7.2).</p></div>
<p><strong>G2 — hai nửa: pod thường, pod chỉ có selector, pod đủ hai nửa.</strong> Bằng chứng C1 và C2 của Mốc 7.</p>
<pre><code class="language-bash">M=chay/cka-7-6-lab/m7        # đường dẫn tới thư mục m7 của bạn
kubectl -n moc7 apply -f $M/pod-thuong.yaml -f $M/pod-chi-selector.yaml -f $M/pod-hai-nua.yaml
kubectl -n moc7 get pods -o wide
kubectl -n moc7 describe pod pod-chi-selector | sed -n '/Events:/,$p'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>pod-thuong</code> Running ở <code>w1</code> (không ở <code>w2</code>, không ở cp1); <code>pod-hai-nua</code> Running ở <code>w2</code>; <code>pod-chi-selector</code> ở STATUS <code>Pending</code> với cột NODE trống. Phần Events của nó có sự kiện <code>FailedScheduling</code> mà câu giải thích nhắc: node có taint chưa được dung thứ (cp1 và w2), và node không khớp selector (w1) — đọc từng mảnh như bài 7.1. <strong>Đạt khi:</strong> bạn chỉ ra đúng node nào bị loại vì lý do nào, khớp với kết quả của <code>03-gpu-hai-nua.mjs</code> kiểu C.</p></div>
<p><strong>G3 — chiếm chỗ thật.</strong> Bằng chứng C3. Ta xoá hai pod thừa của G2 (chúng sinh ra trước khi có lớp ưu tiên nên mang priority 0, sẽ bị chọn làm nạn nhân trước), lấp đầy worker còn nhận pod thường (<code>w1</code>) bằng pod ưu tiên thấp, rồi cho một pod quan trọng đến.</p>
<pre><code class="language-bash">kubectl -n moc7 delete pod pod-thuong pod-chi-selector
kubectl apply -f chay/cka-7-6-lab/tot/priority-classes.yaml
kubectl -n moc7 apply -f $M/filler.yaml
kubectl -n moc7 scale deployment filler --replicas=30
kubectl -n moc7 get pods -l app=filler | grep -c Pending
kubectl describe node w1 | grep -A8 "Allocated resources"   # request so với allocatable: w1 đã đầy theo request chưa?
kubectl -n moc7 apply -f $M/pod-critical.yaml
kubectl -n moc7 get pod pod-critical -o yaml | grep nominatedNodeName   # vài giây đầu: Pending kèm tên node được đề cử
kubectl -n moc7 get pod pod-critical -o wide
kubectl -n moc7 get events --sort-by=.lastTimestamp | grep -i preempt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh đếm trả về một số lớn hơn 0 (một phần replica của <code>filler</code> không còn chỗ nên Pending; máy bạn nhiều CPU thì số Pending ít hơn — tăng <code>--replicas</code> cho tới khi có Pending). Lệnh <code>describe node w1</code> cho thấy phần <code>Allocated resources</code>: dòng <code>cpu</code> có tổng request đã sát (hoặc đạt) mức <code>Allocatable</code> — w1 đầy theo <em>request</em>, không phải theo mức dùng thật (đây cũng là bước đầu của runbook Pending: so request với allocatable; <code>kubectl top</code> không trả lời được vì nó đo mức dùng, không phải request). Sau khi tạo <code>pod-critical</code>, vài giây đầu nó <code>Pending</code> và <code>nominatedNodeName</code> hiện <code>w1</code>: scheduler đã đuổi nạn nhân nhưng chưa bind, phải đợi nạn nhân kết thúc grace period (mặc định 30 giây). Sau vài giây hoặc vài chục giây <code>pod-critical</code> chuyển sang <code>Running</code> ở <code>w1</code>. Trong danh sách sự kiện có dòng với chữ <code>Preempted</code> (sự kiện thuộc về pod bị đuổi; chưa thấy thì đợi vài giây rồi chạy lại). <strong>Đạt khi:</strong> có ít nhất một sự kiện Preempted và <code>pod-critical</code> Running; bạn giải thích được vì sao pod đó không nằm ở <code>w2</code> hay cp1. Nhớ: <code>labflow-default</code> là globalDefault nên MỌI pod mới không khai lớp sẽ mang priority 10000 cho tới khi bạn xoá lớp ở G5 — đừng bỏ qua G5.</p></div>
<p><strong>G4 — DaemonSet agent trên MỌI node.</strong> Bằng chứng C4. Dọn bớt pod của G3 trước để DaemonSet không tranh chỗ với <code>filler</code>.</p>
<pre><code class="language-bash">kubectl -n moc7 delete deployment filler
kubectl -n moc7 delete pod pod-critical
kubectl -n moc7 apply -f $M/ds-agent.yaml
kubectl -n moc7 get pods -l app=agent -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> đúng ba pod <code>agent-…</code>, mỗi node một pod: cp1, w1, w2 — nhờ hai toleration (control-plane và <code>labflow.io/accelerator</code>); tên pod có hậu tố ngẫu nhiên, đừng chép tên. <strong>Đạt khi:</strong> cột NODE có đủ ba tên khác nhau. Thử K12: xoá toleration thứ hai trong <code>ds-agent.yaml</code>, rồi <code>kubectl -n moc7 delete -f $M/ds-agent.yaml</code> và <code>apply</code> lại bản thiếu toleration — lần này <code>w2</code> không có pod agent (chỉ còn cp1 và w1). Áp lại mà không xoá trước cũng cho kết quả đó: bỏ một toleration là đổi template của pod, nên chiến lược mặc định <code>RollingUpdate</code> xoá lần lượt các pod agent cũ, và pod ở <code>w2</code> không được tạo lại. Chuyện này khác với việc gắn thêm taint <code>NoSchedule</code> vào node đang có pod agent: khi đó DaemonSet không đổi nên pod đang chạy ở yên; chỉ taint <code>NoExecute</code> mới đuổi nó. Đó là K12 ngoài đời.</p></div>
<p><strong>G5 — dọn dẹp, trả cụm về như cũ.</strong></p>
<pre><code class="language-bash">kubectl delete namespace moc7
kubectl delete priorityclass labflow-critical labflow-default labflow-report-wait labflow-batch
kubectl taint node w2 labflow.io/accelerator=gpu-fake:NoSchedule-
kubectl label node w2 labflow.io/accelerator-
kubectl describe node w2 | grep Taints</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> dòng cuối ra <code>Taints: &lt;none&gt;</code>; <code>kubectl get priorityclass</code> chỉ còn hai lớp hệ thống (<code>system-cluster-critical</code>, <code>system-node-critical</code>). <strong>Đạt khi:</strong> không còn taint, nhãn, vùng tên <code>moc7</code> hay lớp <code>labflow-*</code>.</p></div>

<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul><li><strong>Bậc 1 (hướng nghĩ):</strong> đừng đọc cả mười ba lỗi một lúc. Nhóm theo <em>tệp bị sửa</em>: B01–B03 ở <code>priority-classes.yaml</code>, B04–B11 ở <code>workloads.yaml</code>, B12 ở <code>daemonsets.yaml</code>, B13 ở <code>static-pods/</code>. Mỗi dòng ✗ có chữ sau mũi tên: đó là "dữ kiện", không phải đáp án. Với mỗi lỗi hãy tự hỏi: <em>pod nào bị ảnh hưởng, và nó Pending, bị từ chối hay chạy sai chỗ?</em></li><li><strong>Bậc 2 (khoanh vùng):</strong> lỗi "Pending" thật sự (nhìn K13): <code>postgres</code> (nhãn), <code>gpu-notebook</code> (toleration), <code>web</code> (nhãn miền). Lỗi "bị từ chối": <code>api</code> (tên lớp). Lỗi "chạy sai chỗ không ai biết": <code>gpu-trainer</code> (K07) và <code>web</code> (K08 — toleration quá rộng). Lỗi "không thấy trong K13 mà vẫn nguy hiểm": K09 (thiếu request) và K10 (selector spread sai).</li><li><strong>Bậc 3 (gần lời giải):</strong> B05 là một chữ gõ nhầm (<code>sdd</code>), B06 thừa đúng một chữ <code>s</code>, B08 là một dòng <code>- operator: Exists</code> không có key, B10 thừa một chữ <code>i</code>, B11 thừa một chữ <code>s</code> ở cuối khoá. Chỗ sửa chính xác ở phần lời giải. Với bài 02 và 03: đọc dòng "bị loại" của từng node trước khi nhìn dòng "được phép tới".</li></ul>

<h3>10. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Hai tác vụ ngắn. Đề thi thật khác và không được công bố; đây là bài luyện kỹ năng gắn nhãn/taint và viết toleration nhanh. Cụm của đề có năm node: <code>cp1</code>, <code>w1</code>, <code>w2</code>, <code>g1</code> (node GPU giả lập của hồ sơ) và <code>w3</code> mới. Trên cụm ba máy của bạn, dùng <code>w1</code> đóng vai <code>w3</code> rồi gỡ lại.</p>
<div class="callout ok"><p><strong>Tác vụ A (7 phút).</strong> Node <code>w3</code> dành riêng cho việc nền ban đêm. Gắn nhãn <code>workload=batch</code> và taint <code>labflow.io/batch=true:NoSchedule</code> lên <code>w3</code>. Rồi tạo Deployment <code>nightly-etl</code> (1 bản, <code>busybox:1.36</code>, chạy <code>sleep 3600</code>) sao cho nó chỉ chạy được trên <code>w3</code>, trong khi pod thường không vào <code>w3</code>. Lưu Deployment vào <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ B (6 phút).</strong> Viết DaemonSet <code>logtail</code> (<code>busybox:1.36</code>, <code>sleep 3600</code>) chạy trên mọi node CÓ THỂ chạy việc — <code>cp1</code>, <code>w1</code>, <code>w2</code>, <code>w3</code> — nhưng KHÔNG trên node GPU <code>g1</code>. Lưu vào <code>de-thi/nop-b-….yaml</code>.</p></div>
<p>Bộ chấm 06 chạy trên tám bài nộp mẫu (bốn mỗi tác vụ; một đúng, ba sai). Nó tính "node nào được phép tới" từ taint, toleration, nodeSelector và affinity — giống bước Filter:</p>
<pre><code class="language-bash">node chay/cka-7-6-lab/06-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết cho bài tập luyện, không phải bộ chấm của Linux Foundation) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/ (taint-and-toleration, assign-pod-node, topology-spread-constraints, pod-priority-preemption)
Cụm đề: cp1, w1, w2, g1, w3 (w3 có nhãn workload=batch và taint labflow.io/batch=true:NoSchedule)
Tác vụ A — nightly-etl chỉ chạy trên w3:
  ✓ nop-a-dung.yaml
  ✗ nop-a-sai-effect.yaml ← node được phép tới = [không node nào ⇒ Pending], cần [w3]
  ✗ nop-a-thieu-nhan.yaml ← node được phép tới = [w1, w2, w3], cần [w3]
  ✗ nop-a-thieu-toleration.yaml ← node được phép tới = [không node nào ⇒ Pending], cần [w3]
Tác vụ B — logtail trên mọi node trừ g1:
  ✗ nop-b-dung-het.yaml ← node được phép tới = [cp1, w1, w2, g1, w3], cần [cp1, w1, w2, w3]
  ✓ nop-b-dung.yaml
  ✗ nop-b-quen-batch.yaml ← node được phép tới = [cp1, w1, w2], cần [cp1, w1, w2, w3]
  ✗ nop-b-quen-cp.yaml ← node được phép tới = [w1, w2, w3], cần [cp1, w1, w2, w3]</div>
<p><strong>Lời giải tác vụ A</strong> (lệnh gắn nhãn/taint, sinh khung, rồi thêm hai khối vào <code>spec.template.spec</code>):</p>
<pre><code class="language-bash">kubectl label node w3 workload=batch
kubectl taint node w3 labflow.io/batch=true:NoSchedule
kubectl create deployment nightly-etl --image=busybox:1.36 --replicas=1 --dry-run=client -o yaml -- sleep 3600 &gt; a.yaml
# sửa a.yaml: thêm nodeSelector và tolerations (xem tệp mẫu bên dưới)
kubectl apply -f a.yaml
kubectl get pods -l app=nightly-etl -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> một pod <code>nightly-etl-…</code> ở STATUS <code>Running</code> và cột NODE là <code>w3</code> (tên pod có hậu tố ngẫu nhiên). Nếu Pending: đọc <code>describe pod</code> — thiếu toleration (taint chưa dung thứ) hay sai nhãn (không khớp selector). <strong>Đạt khi:</strong> NODE = w3, và một pod thường tạo thêm KHÔNG vào w3.</p></div>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: nightly-etl
  labels:
    app: nightly-etl
spec:
  replicas: 1
  selector:
    matchLabels:
      app: nightly-etl
  template:
    metadata:
      labels:
        app: nightly-etl
    spec:
      nodeSelector:
        workload: batch
      tolerations:
        - key: labflow.io/batch
          operator: Equal
          value: "true"
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>value: true</code> không nháy.</strong> Taint ở tác vụ A là <code>labflow.io/batch=true</code>: giá trị là CHUỖI "true". Trong YAML, <code>true</code> không có nháy là kiểu boolean, còn trường <code>value</code> của toleration là chuỗi — API sẽ không nhận một boolean ở chỗ cần chuỗi. Luôn viết <code>value: "true"</code>. Bẫy thứ hai ở bài nộp <code>nop-a-sai-effect</code>: toleration phải khớp cả <code>effect</code>; toleration <code>NoExecute</code> không dung thứ taint <code>NoSchedule</code>.</p></div>
<p><strong>Lời giải tác vụ B.</strong> DaemonSet cần dung thứ hai taint (control-plane và <code>labflow.io/batch</code>) và KHÔNG dung thứ taint GPU — nên <code>g1</code> tự bị loại, không cần nodeAffinity nào. Cạm bẫy là viết tắt <code>tolerations: [{operator: Exists}]</code> ("dung thứ tất cả") cho khỏi nhớ: đúng cho cp1 và w3 nhưng cũng cho vào <code>g1</code> (bài nộp <code>nop-b-dung-het</code>):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: logtail
spec:
  selector:
    matchLabels:
      app: logtail
  template:
    metadata:
      labels:
        app: logtail
    spec:
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
        - key: labflow.io/batch
          operator: Exists
          effect: NoSchedule
      containers:
        - name: busybox
          image: busybox:1.36
          command: ["sleep", "3600"]</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl -n &lt;vùng tên&gt; get pods -l app=logtail -o wide</code> cho đúng bốn pod ở bốn node cp1, w1, w2, w3 và KHÔNG có pod ở g1. <strong>Đạt khi:</strong> đếm đủ bốn node và vắng g1.</p></div>

<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Đọc lỗi <code>hong/</code></td><td>3</td><td>13 chỗ sai đều có "triệu chứng" và "chỗ sửa" đúng; có phân loại Pending / bị từ chối / chạy sai chỗ im lặng (bẫy mục 4)</td></tr>
<tr><td>Chiếm chỗ và <code>Never</code></td><td>1,5</td><td>giải thích đúng vì sao api-burst đuổi và report-late chỉ chờ; nói được nạn nhân rồi ra sao</td></tr>
<tr><td>Bốn kiểu pod của node GPU</td><td>1,5</td><td>bảng điền TRƯỚC khi chạy 03 khớp output; nói được vì sao toleration một mình không đủ</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>bài nộp A và B đều qua 06</td></tr>
<tr><td>Bằng chứng trên cụm thật</td><td>3</td><td>output G1–G4 kèm lệnh; G2 có đủ ba pod; G3 có sự kiện Preempted; G5 đã dọn</td></tr>
</tbody></table>

<h3>12. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<table><thead><tr><th>Bộ kiểm tĩnh BẮT được</th><th>Bộ kiểm tĩnh BỎ SÓT</th></tr></thead><tbody>
<tr><td>hai tệp nói không khớp (taint không ai dung thứ, tên lớp lạ, nhãn mồ côi)</td><td>node thật có đúng nhãn/taint như tệp không — người khác có thể đã <code>kubectl taint</code> tay</td></tr>
<tr><td>pod thiếu request, selector spread sai</td><td>bộ nhớ, đĩa, cổng: một node hết bộ nhớ vẫn qua phép kiểm CPU</td></tr>
<tr><td>toleration quá rộng, thiếu nhãn "hút"</td><td>các controller/webhook khác tự thêm toleration hay selector vào pod lúc tạo</td></tr>
<tr><td>DaemonSet không phủ đủ node</td><td>PodDisruptionBudget chặn drain; thứ tự đuổi thật khi nhiều kế hoạch chiếm chỗ hoà nhau</td></tr>
</tbody></table>
<p>Hai chuyện có thật cho thấy khoảng cách đó. Một: theo bản tổng hợp trên k8s.af, vụ Reddit "Pi-Day" ngày 14/03/2023 xảy ra khi nâng cụm từ 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn, cấu hình mạng dựa vào nhãn đó chọn nhầm node. Mọi tệp đều đúng cú pháp; chỉ cái <em>tên khoá</em> đổi. Bài học cho lập lịch là suy luận của bài (không nằm trong câu chuyện gốc): taint, toleration, nodeSelector và affinity đều chọn node <em>theo tên khoá</em>, nên trước mỗi lần nâng cấp phải tìm mọi chỗ nhắc nhãn control-plane (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>). Hai, sự cố của chính cuongthai.com ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh mà API chết 502 khoảng bảy phút vì nhầm Dockerfile — "build xanh không có nghĩa là ảnh chạy được". Phiên bản lập lịch của câu đó: <em>hồ sơ xanh không có nghĩa là pod chạy đúng chỗ</em>. Vì vậy mốc dự án đòi cả hai: hồ sơ qua kiểm chéo VÀ bốn bằng chứng đo trên cụm.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Kho các bản tổng hợp sự cố thật do chính các đội kể; đọc để thấy lỗi cụm hiếm khi nằm ở đúng một tệp.</span></span>
</a>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin "14/14" hơn tin phép đo.</strong> Bộ kiểm chỉ xanh khi hồ sơ <em>khớp nhau</em>. Nếu node thật bị ai đó gỡ taint bằng tay thì hồ sơ vẫn xanh trong Git mà hàng rào đã mất. Hồ sơ và phép đo trên cụm bổ sung chứ không thay nhau; cách giữ chúng khớp lâu dài là một đường duy nhất để đổi taint/nhãn (qua Git, không qua lệnh tay) — sẽ thấy lại ở dự án cuối khoá.</p></div>
<p><strong>Góc kẻ xấu / người dùng lỡ tay.</strong> Ai tạo được pod trong một vùng tên có thể tự khai <code>priorityClassName</code> cao và toleration "mọi taint" để chen vào node dành riêng và đuổi pod của đội khác. Hàng rào là chính sách quản trị, không phải scheduler: hạn mức tài nguyên gắn với từng lớp ưu tiên và quyền tạo workload theo vùng tên — sẽ học ở chương 8 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>).</p>

<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com chạy trên MỘT VPS 6 GB RAM, nên bài toán "pod đi đâu" không tồn tại: chỉ có một chỗ. Nhưng bài toán <em>sâu hơn</em> của lập lịch vẫn có — hai việc tranh một tài nguyên mà không ai quyết ai nhường. Chuyện thật của chính cuongthai.com: build ảnh ngay trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) và cache build từng phình 7,6 GB trên đĩa chứa PostgreSQL. Cách chữa là một quyết định "lập lịch" làm tay: <em>việc build nặng chuyển sang máy nhà</em>, VPS chỉ kéo ảnh về. Đó chính là "node dành riêng" của bài này, viết bằng thói quen thay vì bằng taint: node sản xuất (VPS) chỉ nhận việc phục vụ, node build (máy nhà) nhận việc nặng. Còn "ai bị đuổi khi hết RAM" thì VPS giao cho bộ giết-vì-hết-bộ-nhớ của nhân Linux (OOM killer — bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">14.1</a>), chứ cuongthai.com không có thang ưu tiên nào.</p>
<p>Khi nào đáng dùng cơ chế của chương 7? Khi có <strong>nhiều máy với tính chất khác nhau</strong> (có/không GPU, SSD/HDD, nhiều zone), <strong>nhiều đội</strong> dùng chung và không ai muốn nhớ trong đầu "việc nào chạy máy nào", và cần <strong>nhường chỗ theo mức ưu tiên tự động</strong> khi cụm đầy. Với một VPS và một script, "hồ sơ lập lịch" thu lại thành một tệp Compose và một thói quen; đừng dựng cụm chỉ để có taint.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ lập lịch trong Git, kiểm trong CI:</strong> nhãn/taint node pool, PriorityClass, DaemonSet add-on nằm cùng repo hạ tầng; merge request chạy các phép giống 01 (nhiều đội dùng công cụ kiểm manifest và chính sách có sẵn cộng vài phép tự viết). Sửa taint của node đang chạy workload là việc có change request — đặc biệt <code>NoExecute</code>, vì nó đuổi pod đang chạy (bài 7.2).</li><li><strong>Thang ưu tiên do đội nền tảng sở hữu:</strong> dev không tự đặt PriorityClass; số lớp ít (vài lớp, có tên theo vai trò), mỗi lớp có người chịu trách nhiệm và hạn mức đi kèm (chương 8). Lớp cao bừa bãi là cách nhanh nhất để mọi thứ đều "quan trọng" và không gì được bảo vệ.</li><li><strong>Node dành riêng = nhãn + taint cùng lúc:</strong> với GPU/node đắt tiền, cả hai nửa được tạo ở cùng chỗ (cấu hình node pool hoặc công cụ dựng máy) để không có node nào chỉ có một nửa. Bạn kiểm cả hai bằng mô phỏng trước, bằng <code>get pods -o wide</code> sau.</li><li><strong>Runbook "pod Pending":</strong> mọi người trực đi cùng một trình tự — <code>describe pod</code>, đọc từng mảnh FailedScheduling, so với taint/nhãn/request của node — và ghi lại. Bài 7.1 cho cây hỏi; chương 10 mở rộng.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> scheduler nằm trong control plane do nhà cung cấp lo, nhưng taint, nhãn, PriorityClass, DaemonSet add-on, quota và nâng cấp vẫn là việc của đội bạn. Node pool dành riêng thường được khai ở cấu hình pool của nhà cung cấp — đọc tài liệu của họ để biết khai taint/nhãn ở đâu.</li><li><strong>Intern DevOps tuần đầu:</strong> thường được giao đọc, chạy kiểm, ghi runbook và dựng cụm lab; không ai trao quyền gắn taint cho node sản xuất cho người mới. Mang theo thói quen "kiểm chéo trước, đo sau, ghi bằng chứng" là cách ghi điểm.</li></ul>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>Intern/fresher — "Pod đứng ở Pending, bạn làm gì đầu tiên?"</strong> Mẫu: <code>kubectl describe pod</code>, kéo xuống Events, đọc câu <code>FailedScheduling</code> từng mảnh (taint chưa dung thứ, không khớp selector, thiếu CPU) và so với node; nếu là thiếu CPU thì đối chiếu request với allocatable bằng <code>kubectl describe node w1 | grep -A8 "Allocated resources"</code> (tổng request đã sát allocatable chưa — <code>kubectl top</code> không thay được vì nó đo mức dùng). Đào sâu: "vì sao scheduler tính theo <em>request</em> chứ không phải mức dùng thật?" — vì request là con số trên sổ mà scheduler biết lúc xếp. Lỗi hay gặp: xoá pod chạy lại, hoặc đổ cho ứng dụng.</li><li><strong>Fresher — "Làm node GPU chỉ nhận pod huấn luyện thế nào?"</strong> Mẫu: gắn <em>taint</em> lên node (đẩy pod thường) <em>và</em> nhãn lên node + nodeSelector/affinity ở pod (hút), cộng toleration ở pod (giấy phép). Đào sâu: "toleration có ép pod tới node đó không?" — không, nó chỉ cho phép. Lỗi hay gặp: chỉ nói taint, hoặc nghĩ toleration là ép.</li><li><strong>1–2 năm — "Cụm đầy, pod PostgreSQL Pending. Bạn xử lý và phòng thế nào?"</strong> Mẫu: kiểm Pending vì CPU thật hay vì ràng buộc; giải quyết tạm bằng PriorityClass cao cho PostgreSQL để chiếm chỗ việc nền, lâu dài là thêm node hoặc quota theo đội. Đào sâu: "sao không đặt mọi pod priority cao?" — lớp cao bừa bãi làm preemption đuổi liên tục và không còn thứ gì được bảo vệ; và nạn nhân bị đuổi sẽ được tạo lại rồi Pending. Lỗi hay gặp: không nhắc <code>preemptionPolicy: Never</code> cho job không được phép đuổi ai.</li><li><strong>3+ năm — "Thiết kế lập lịch cho cụm nhiều đội, có node GPU."</strong> Mẫu: node pool dành riêng (nhãn + taint tạo cùng nhau), thang ưu tiên ít lớp do đội nền tảng giữ, quota gắn với lớp ưu tiên, topology spread cho dịch vụ nhiều bản, hồ sơ trong Git với kiểm chéo ở CI, runbook Pending, và theo dõi pod Pending lâu. Đào sâu: "đo thế nào rằng hồ sơ và cụm vẫn khớp?" — kiểm chéo tệp và phép đo trên cụm sống. Lỗi hay gặp: liệt kê tính năng mà không nói cách kiểm chúng.</li></ul>

<h3>16. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép K15 vào <code>checks.mjs</code>: "mọi Deployment có từ 2 bản trở lên phải có topologySpreadConstraints hoặc podAntiAffinity" — rồi viết một chỗ phá mới trong <code>00-dung-hong.mjs</code> để K15 bắt (nhớ tăng "14" thành "15" ở nơi bài chép).</li><li>Trong một bản sao <code>tot/</code>, đổi taint của <code>g1</code> thành <code>PreferNoSchedule</code> rồi chạy 03: kiểu A có vào <code>g1</code> không? Ghi lại vì sao hàng rào "mềm" không đủ cho node GPU.</li><li>Mở rộng bộ lập lịch mô phỏng để tính cả bộ nhớ (<code>requests.memory</code>); thêm một pod đủ CPU nhưng thiếu bộ nhớ và xem K13 bắt nó thế nào.</li></ul>

<h3>🛠 Mốc dự án 7 — node GPU giả lập + thang ưu tiên + bằng chứng lập lịch</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–6). Mốc 6 chứng minh bạn <em>đo</em> được mạng từng tầng; mốc 7 chứng minh bạn <em>điều khiển</em> được pod nằm ở đâu — và chứng minh bằng cả tệp lẫn phép đo. Các mảnh nhỏ của mốc này bạn đã ghi dọc chương: <code>so-tay-pending.md</code> (7.1), <code>node-gpu-gia-lap.md</code> (7.2, 7.3) và <code>priority-classes.yaml</code> (7.4) — mốc này gom chúng thành một hồ sơ nộp được.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc7/</code> trong Git gồm: <code>hoso/tot/</code> (hồ sơ lập lịch của CỤM CỦA BẠN, tạo từ <code>tot/</code> rồi sửa cho khớp tên node và workload thật của bạn), <code>ho-so-moc7.yaml</code>, <code>docs/kiem-cheo.txt</code> (output 01 trên hồ sơ của bạn, 0 phép ✗), <code>docs/hai-nua.txt</code> (G2), <code>docs/chiem-cho.txt</code> (G3), <code>docs/ds.txt</code> (G4), <code>docs/cham-moc7.txt</code>, <code>so-tay-pending.md</code>, <code>node-gpu-gia-lap.md</code> và <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> in 0 phép ✗ TRƯỚC khi bạn áp lên cụm (bạn có thể thêm phép của riêng mình, miễn README giải thích).</li><li>Node GPU giả lập có CẢ taint <code>NoSchedule</code> (hoặc <code>NoExecute</code>) LẪN nhãn riêng; pod GPU của bạn có toleration VÀ nodeSelector hoặc required affinity; bộ chấm tự tính rằng pod đó chỉ tới được đúng node ấy còn pod thường thì không.</li><li>Thang ưu tiên có lớp bảo vệ PostgreSQL ở mức cao nhất, lớp báo cáo với <code>preemptionPolicy: Never</code>, lớp việc nền thấp nhất; <code>node-gpu-gia-lap.md</code> hoặc README ghi vì sao lớp nào ở đâu.</li><li>Bốn bằng chứng C1–C4 đo trên cụm của bạn, mỗi cái ghi LỆNH đã gõ: C1 sự kiện FailedScheduling của pod chỉ-selector; C2 pod đủ hai nửa chạy trên node GPU; C3 sự kiện Preempted; C4 DaemonSet có mặt ở mọi node.</li><li>Hai tác vụ kiểu CKA của mục 10 qua <code>06-cham-de.mjs</code>.</li><li><code>node 05-cham-moc7.mjs ho-so-moc7.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — nếu một mục không làm được, ghi lý do trong README thay vì điền cho đẹp. README liệt kê lệnh đã cho ra từng trường, một đoạn "điều gì ngoài kế hoạch đã xảy ra", và trường <code>deTai</code> kèm một dòng theo bảng dưới. Repo có tag <code>moc-7</code>.</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Thêm một Deployment "API" hai bản rải theo hostname (mềm) và viết một dòng "vì sao không dùng required anti-affinity ở đây" (bài 7.3).</li><li>Làm kịch bản thứ hai cho C1: đổi taint G1 sang <code>NoExecute</code> khi một pod thường đang chạy trên node GPU, quan sát pod bị đuổi, rồi ghi vì sao bảo trì thường không dùng <code>NoExecute</code> (bài 7.2).</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Bảng ba dòng: dịch vụ nào của đồ án cần được bảo vệ (cơ sở dữ liệu), dịch vụ nào chịu nhường (việc nền, báo cáo), và một đoạn vì sao nhóm không cần node GPU thì vẫn nên có thang ưu tiên</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm một lớp ưu tiên cho dịch vụ thanh toán cao hơn mọi lớp khác và một phép kiểm K15 của riêng bạn (vd: dịch vụ thanh toán phải có hai bản rải khác node)</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Mỗi đội một lớp ưu tiên và nhãn node riêng; ghi dòng "đội A không được dung thứ taint của đội B" và vì sao quota theo lớp (chương 8) là hàng rào còn thiếu</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Đây là mốc nặng nhất của đề tài này: ghi đủ hai nửa, bốn bằng chứng và một đoạn "khi GPU thật tới, bạn đổi những dòng nào" (nhãn/taint từ công cụ dựng node, device plugin khai tài nguyên mở rộng — bài 7.2)</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: workload nào trong đề tài của bạn phải được bảo vệ khi cụm đầy, workload nào chịu nhường, và bạn đo điều đó bằng lệnh nào</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-cheo.mjs</code> trên hồ sơ của bạn in 0 phép ✗ trước khi áp lên cụm.</li><li>Node GPU có cả taint lẫn nhãn; pod GPU có cả toleration lẫn selector/affinity; pod thường không vào được node GPU — chứng minh bằng G2.</li><li>C1–C4 đều có lệnh và kết quả; G5 đã dọn (hoặc README ghi rõ bạn giữ lại cái gì và vì sao).</li><li><code>05-cham-moc7.mjs</code> in <code>Điểm: 10/10</code>, README ghi lệnh cho từng trường; repo có tag <code>moc-7</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-7</code></li><li>tệp <code>docs/kiem-cheo.txt</code> và dòng cuối của <code>docs/cham-moc7.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn trong mẫu là đường dẫn của kho bài — ở repo của bạn đổi thành <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: d            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-7-6-lab/tot     # thư mục hồ sơ lập lịch của BẠN (ở repo bạn: hoso/tot)
gpu:
  nodeFile: chay/cka-7-6-lab/tot/nodes.yaml
  node: g1
  podFile: chay/cka-7-6-lab/tot/workloads.yaml
  deployment: gpu-trainer
  chungMinh:
    podThuongKhongVaoGpu: true      # đo bằng kubectl get pods -o wide
    podChiTolerationRoiNodeThuong: true
    podDuHaiNuaVaoGpu: true
uuTien:
  file: chay/cka-7-6-lab/tot/priority-classes.yaml
  postgres: labflow-critical
  baoCao: labflow-report-wait
  nen: labflow-batch
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl describe pod pod-thuong-gpu | grep -A3 Events", ketQua: true }
  - { ma: C2, lenh: "kubectl get pods -o wide -l app=gpu-trainer", ketQua: true }
  - { ma: C3, lenh: "kubectl get events --field-selector reason=Preempted", ketQua: true }
  - { ma: C4, lenh: "kubectl get pods -A -o wide | grep node-exporter", ketQua: true }
deThi:
  A: chay/cka-7-6-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-7-6-lab/de-thi/nop-b-dung.yaml
readme: { lenhChoTungTruong: true }</code></pre>
<p>Bộ chấm 05 là MÔ PHỎNG: nó đọc hồ sơ nộp và áp rubric của bài (năm nhóm × 2 điểm; nó tự tính lại kiểm chéo, node được phép tới và thang ưu tiên chứ không tin điểm tự khai) — không phải rubric của Kubernetes hay của Linux Foundation. Chạy trên hồ sơ mẫu và trên hồ sơ lỗi mẫu (đổi thư mục hồ sơ sang <code>hong/</code>, đổi lớp postgres thành lớp thấp nhất, bỏ lệnh C3, nộp bài A thiếu nhãn, README thiếu lệnh); sau đó chạy trên hồ sơ của bạn:</p>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc7-mau.yaml
✓ 1 Hồ sơ lập lịch trong Git qua 14 phép kiểm chéo: 2/2
✓ 2 Node GPU giả lập: taint đẩy + nhãn hút: 2/2
✓ 3 Thang ưu tiên: ai được bảo vệ, ai chịu nhường: 2/2
✓ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh: 2/2
✓ 5 Hai tác vụ đề thi qua bộ chấm 06 + README ghi lệnh: 2/2
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc7-loi.yaml
✗ 1 Hồ sơ lập lịch trong Git qua 14 phép kiểm chéo: 0/2 ← 14 phép còn ✗ (K01, K02, K03, K04, K05, K06, K07, K08, K09, K10, K11, K12, K13, K14; cần 0)
✓ 2 Node GPU giả lập: taint đẩy + nhãn hút: 2/2
✗ 3 Thang ưu tiên: ai được bảo vệ, ai chịu nhường: 1,5/2 ← labflow-batch không phải lớp cao nhất của bạn (postgres phải được bảo vệ nhất)
✗ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh: 1,5/2 ← C3 chưa ghi lệnh
✗ 5 Hai tác vụ đề thi qua bộ chấm 06 + README ghi lệnh: 0,75/2 ← tác vụ A: node được phép tới = [w1, w2, w3], cần [w3]; README chưa ghi lệnh cho từng trường
Điểm: 5,75/10</div>
<p>Gói nộp (chạy trong <code>labflow-cluster/moc7</code>; thay <code>&lt;đường dẫn&gt;</code> bằng nơi bạn lưu bài):</p>
<pre><code class="language-bash"># các bộ kiểm tìm chay/… ở thư mục đang đứng: liên kết một lần, không đưa vào Git
ln -s &lt;đường dẫn&gt;/chay chay &amp;&amp; echo chay &gt;&gt; .gitignore
mkdir -p docs
node chay/cka-7-6-lab/01-kiem-cheo.mjs hoso/tot | tee docs/kiem-cheo.txt
node chay/cka-7-6-lab/05-cham-moc7.mjs ho-so-moc7.yaml | tee docs/cham-moc7.txt
git tag moc-7</code></pre>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>(1) Mười ba lỗi của <code>hong/</code></strong> — mỗi dòng: tệp, triệu chứng nếu tin hồ sơ, chỗ sửa:</p>
<table><thead><tr><th>Lỗi</th><th>Chỗ phá và triệu chứng</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>B01 (K01)</td><td><code>priority-classes.yaml</code>: <code>labflow-critical</code> dùng <code>scheduling.k8s.io/v1beta1</code> — không phải phiên bản hiện hành; <code>kubectl apply</code> có thể không nhận, hoặc bị vướng khi nâng cấp</td><td>đổi về <code>scheduling.k8s.io/v1</code></td></tr>
<tr><td>B02 (K02)</td><td><code>labflow-batch</code> cũng <code>globalDefault: true</code> — hai lớp mặc định; apiserver chỉ cho một. Nếu lớp batch thắng, mọi pod không khai lớp thành ưu tiên thấp nhất và bị đuổi đầu tiên</td><td>chỉ <code>labflow-default</code> giữ <code>globalDefault: true</code></td></tr>
<tr><td>B03 (K03)</td><td><code>labflow-critical</code> có <code>value: 2000000000</code> — vượt một tỉ, vào dải dành cho lớp hệ thống; bị từ chối</td><td><code>100000</code></td></tr>
<tr><td>B04 (K04)</td><td><code>api</code> gõ <code>labflow-crit</code>: pod bị từ chối khi tạo, Deployment ở 0/2, lỗi nằm ở ReplicaSet chứ không ở Deployment</td><td>sửa tên lớp; xem <code>kubectl describe rs</code></td></tr>
<tr><td>B05 (K05)</td><td><code>postgres</code>: <code>disk: sdd</code> — không node nào có nhãn đó; cơ sở dữ liệu Pending vĩnh viễn</td><td><code>disk: ssd</code></td></tr>
<tr><td>B06 (K06)</td><td><code>gpu-notebook</code>: toleration key <code>labflow.io/accelerators</code> (thừa chữ s) — không khớp taint; notebook Pending, node GPU thiếu một khách</td><td>key <code>labflow.io/accelerator</code></td></tr>
<tr><td>B07 (K07)</td><td><code>gpu-trainer</code> mất <code>nodeAffinity</code>: chỉ còn toleration — Running ở <code>w1</code>/<code>w2</code>, chiếm 2 CPU của worker thường, node GPU nhàn rỗi; không Pending, không cảnh báo</td><td>thêm lại required nodeAffinity (hoặc nodeSelector) tới <code>labflow.io/accelerator=gpu-fake</code></td></tr>
<tr><td>B08 (K08)</td><td><code>web</code> có <code>tolerations: [{operator: Exists}]</code>: có thể vào cả control plane lẫn node GPU, phá hàng rào</td><td>xoá khối toleration</td></tr>
<tr><td>B09 (K09)</td><td><code>api</code> bỏ <code>resources.requests</code>: khi lọc scheduler tính 0 CPU, khi chấm điểm dùng mặc định nhỏ nên vẫn bị nhồi vào một node; pod không request còn thuộc lớp QoS thấp nhất (BestEffort — bài 7.4) nên bị đuổi đầu tiên khi node áp lực</td><td>thêm <code>requests.cpu: 500m</code></td></tr>
<tr><td>B10 (K10)</td><td><code>api</code>: selector spread <code>app: apii</code> không khớp nhãn pod — luôn đếm 0, hai bản có thể cùng một node</td><td><code>app: api</code></td></tr>
<tr><td>B11 (K11)</td><td><code>web</code>: <code>topologyKey: topology.kubernetes.io/zones</code> — không node nào có nhãn đó, <code>DoNotSchedule</code> loại hết, web Pending</td><td><code>topology.kubernetes.io/zone</code></td></tr>
<tr><td>B12 (K12)</td><td><code>node-exporter</code> mất toleration control-plane: <code>cp1</code> không có agent giám sát — đúng node quan trọng nhất</td><td>thêm lại toleration <code>node-role.kubernetes.io/control-plane</code> (Exists, NoSchedule)</td></tr>
<tr><td>B13 (K14)</td><td><code>static-pods/labflow-heartbeat.yaml</code> viết thành <code>kind: Deployment</code>: không phải Pod; kubelet không dựng được pod từ tệp đó</td><td><code>apiVersion: v1</code>, <code>kind: Pod</code></td></tr>
</tbody></table>
<p><strong>(2) Mục 5.</strong> <code>api-burst-1</code> cần 1,5 CPU mà mỗi worker chỉ còn 0,9; ưu tiên 100000 cao hơn <code>batch-fill</code> (1000) nên chiếm chỗ được. Mỗi worker có đúng một pod 1000 để đuổi, hai kế hoạch ngang nhau, mô phỏng chọn theo tên node ⇒ <code>w1</code>. <code>report-late</code> (50000) cũng cao hơn <code>batch-fill</code> nhưng <code>Never</code> cấm đuổi, nên chỉ chờ. Bỏ <code>Never</code> khỏi lớp (thử trong bản sao, thấy ở phần Thực hành) thì nó đuổi <code>batch-fill-2</code> trên <code>w2</code>. Nạn nhân: Deployment tạo pod thay thế, pod đó Pending vì không còn chỗ.</p>
<p><strong>(3) Mục 6.</strong> A → w1, w2; B → w1, w2, g1; C → không node nào (Pending); D → g1. Toleration (B) một mình không đủ vì nó cũng cho vào mọi node thường; selector (C) một mình không đủ vì taint vẫn chặn.</p>
<p><strong>(4) Mục 8, các câu hỏi tự kiểm.</strong> G2: pod chỉ-selector Pending vì mỗi node bị loại một lý do khác nhau — cp1 và w2 vì taint chưa dung thứ, w1 vì không khớp selector. G3: pod-critical không ở w2 vì w2 có taint mà pod-critical không dung thứ; không ở cp1 vì taint control-plane.</p>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Bài kế tiếp trong khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-7-quiz">7.7 — kiểm tra chương 7 (8 câu tình huống)</a>.</li><li>Sẽ học kỹ ở chương 8: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">bài 8.1</a> (ResourceQuota — hạn mức, có thể gắn với lớp ưu tiên) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">bài 8.3</a> (mỗi đội một vùng tên ghép quota, RBAC, NetworkPolicy); ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">bài 10.1</a>: cây gỡ lỗi từ triệu chứng tới thành phần; ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">bài 13.3</a>: ngày diễn tập phá cụm và chữa trong giờ.</li><li>Drain và cordon khi bảo trì node — taint tự động và pod bị đuổi: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>.</li><li>Cách chia đôi theo tầng khi gỡ lỗi: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">khoá gỡ lỗi có phương pháp, bài 6.1</a>; OOM killer và cgroups: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">khoá Linux, bài 14.1</a>.</li><li>Khoá <a href="/courses/kubernetes">Kubernetes</a> (nền ứng dụng — request/limit, PodDisruptionBudget, HPA; phần lớn đang soạn, sẽ học kỹ ở đó) và <a href="/courses/incident-response">Incident Response</a> (đang soạn): runbook khi node nghẹt.</li><li>Lộ trình nghề: <a href="/roadmap/devops">lộ trình DevOps</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Từ thư mục gốc kho bài, chạy <code>node chay/cka-7-6-lab/01-kiem-cheo.mjs chay/cka-7-6-lab/tot</code> và <code>… /hong</code>; chép ba dòng ✗ bạn thấy đáng sợ nhất vào README và phân loại mỗi dòng: Pending, bị từ chối, hay chạy sai chỗ im lặng.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code>, đổi <code>disk: ssd</code> thành <code>disk: sdd</code> trong <code>workloads.yaml</code>, chạy lại 01 trên bản sao — xác nhận K05 và K13 cùng báo; rồi xoá bản sao.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code> lần nữa, xoá dòng <code>preemptionPolicy: Never</code> khỏi <code>priority-classes.yaml</code>, chạy <code>node chay/cka-7-6-lab/02-xep-cho.mjs tmp/tot-thu</code>: <code>report-late</code> bây giờ đuổi ai, và vì sao nạn nhân đó?</li><li>Điền bảng bốn kiểu pod × node được phép tới TRƯỚC, rồi chạy <code>03-gpu-hai-nua.mjs</code> và gạch những ô bạn đoán sai.</li><li>(Có cụm) làm G1 và G2 trên cụm của bạn, chép dòng FailedScheduling của <code>pod-chi-selector</code> vào README rồi dọn bằng G5.</li></ol><p><strong>Đạt khi:</strong> 01 trên <code>tot/</code> in <code>Kết quả: 14/14 phép ✓, 0 phép ✗</code>, trên <code>hong/</code> in <code>Kết quả: 0/14 phép ✓, 14 phép ✗</code>; bước 3 bạn nêu đúng tên pod nạn nhân và lý do; bảng ở bước 4 khớp output.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Scheduler (bộ lập lịch)</span><span class="v">thành phần chọn node cho pod chưa có node: lọc node không hợp lệ rồi chấm điểm phần còn lại</span></div>
  <div class="kv"><span class="k">Taint (vết ố — biển "phòng dành riêng")</span><span class="v">dấu <code>key=value:effect</code> gắn lên node để đẩy pod không có giấy phép</span></div>
  <div class="kv"><span class="k">Toleration (sự dung thứ — giấy phép)</span><span class="v">khai ở pod, cho phép vào node có taint khớp; không ép pod tới node đó</span></div>
  <div class="kv"><span class="k">nodeSelector / node affinity (bộ chọn / ưa node)</span><span class="v">luật theo nhãn node; là nửa "hút" của node dành riêng</span></div>
  <div class="kv"><span class="k">PriorityClass (lớp ưu tiên)</span><span class="v">bảng đổi tên ra số; số cao hơn được xếp trước và có thể chiếm chỗ của số thấp hơn</span></div>
  <div class="kv"><span class="k">Preemption (chiếm chỗ)</span><span class="v">đuổi pod ưu tiên thấp hơn khỏi node để pod ưu tiên cao có chỗ; <code>preemptionPolicy: Never</code> tắt việc đuổi</span></div>
  <div class="kv"><span class="k">DaemonSet / static pod (mỗi node một pod)</span><span class="v">hai đường để có đúng một pod trên mỗi node: qua controller của cụm, hoặc qua tệp kubelet đọc</span></div>
  <div class="kv"><span class="k">Hồ sơ lập lịch (tên do bài tự đặt)</span><span class="v">tập tệp quyết định pod ở đâu; kiểm chéo là kiểm các tệp khớp nhau</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Lập lịch hỏng ở chỗ các tệp lệch nhau chứ ít khi ở từng tệp; kiểm chéo bắt được lệch giữa nhãn, taint, toleration, tên lớp ưu tiên, request và DaemonSet trước khi chạm cụm.</li><li>Node dành riêng cần HAI nửa: taint đẩy pod thường, nhãn + selector/affinity hút pod đúng; toleration chỉ là giấy phép, không ép.</li><li>Lỗi nguy hiểm nhất là lỗi im lặng: pod chạy sai chỗ không Pending và không báo động — hồ sơ xanh không chứng minh được chỗ chạy.</li><li>Pod ưu tiên cao chiếm chỗ pod thấp hơn; <code>preemptionPolicy: Never</code> cho job đứng trước hàng chờ mà không đuổi ai; nạn nhân được tạo lại và có thể Pending.</li><li>Mô phỏng giữ quy tắc lọc, ưu tiên và chiếm chỗ nhưng bỏ bộ nhớ, PDB, mạng và chấm điểm thật: luôn bổ sung bằng phép đo trên cụm (<code>describe pod</code>, <code>get pods -o wide</code>, <code>get events</code>).</li><li>Với một VPS + Compose, "lập lịch" là quyết định của người vận hành (build ra máy nhà); cơ chế chương 7 chỉ đáng khi có nhiều máy khác tính chất, nhiều đội và cần nhường chỗ tự động.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Taints and Tolerations</span><span class="lc-sub">Ba hiệu ứng, cách khớp toleration, taint tự động theo tình trạng node — nguồn của phép K06–K08.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Assigning Pods to Nodes</span><span class="lc-sub">nodeSelector, node affinity, pod affinity/anti-affinity; nửa "hút" của node dành riêng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Priority and Preemption</span><span class="lc-sub">PriorityClass, giới hạn một tỉ, globalDefault, preemptionPolicy — nguồn của K02–K04 và mục 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Create static Pods</span><span class="lc-sub">staticPodPath và quy tắc tệp static pod; nguồn của phép K14.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Kho sự cố thật do chính các đội kể, gồm vụ nâng cấp đổi tên nhãn node.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz (8 questions)|||7.7 — Kiểm tra Chương 7 (8 câu)",
      slug: "cka-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 7: sổ request của scheduler, pod Pending không sự kiện, taint NoSchedule, nodeSelectorTerms OR/AND, topology spread, preemptionPolicy Never, DaemonSet bỏ qua control plane, node GPU chỉ có toleration.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.7 · Quiz</span>
<h2>Check what stuck: eight questions on scheduling and placement</h2>
<p class="lead">Eight scenario questions that follow chapter 7 in order: the scheduler ledger and a Pending pod with no events (7.1), what a new taint does to running pods (7.2), OR and AND in node affinity and the skew of a topology spread (7.3), a high priority that evicts nobody (7.4), a DaemonSet that quietly skips the control plane (7.5) and a GPU node that nobody is attracted to (7.6). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The questions that cost the most in real work are 2 (no event means nobody tried) and 8 (an error that raises no error). The questions need no cluster; only the practice at the bottom does (the three machines of lab 0.1 or the kind cluster).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why the scheduler says "Insufficient cpu" on a node that is almost idle on kubectl top.</li>
<li>I can tell a Pending pod with a FailedScheduling event from one with no event at all, and say what to look at in each case.</li>
<li>I can say what NoSchedule does to pods already running on the node, and what NoExecute does.</li>
<li>I can read two terms in nodeSelectorTerms and say which nodes qualify (OR between terms, AND inside one).</li>
<li>I can compute the skew of a placement for a topology spread and name the zone that is allowed.</li>
<li>I can say why a toleration alone does not send a pod to a dedicated node, and why a DaemonSet can show 3/3/3 and still miss a node.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "nothing complained, so it is placed as I meant".</strong> Three of the eight questions share one root: a pod can be Running in the wrong place, or Pending with no clue, or a DaemonSet can look complete, without any error. Scheduling rules say what is allowed, not what you wanted. After every change look at where the pods really are (kubectl get pods -o wide), at the events, and at DESIRED against kubectl get nodes. Re-read section 4 of lesson 7.1 and section 4 of lesson 7.5 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">The ledger</span><span class="lz-d">Filter, then score; requests against allocatable; three kinds of Pending.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Push away</span><span class="lz-d">Taints with three effects, tolerations as permits, automatic taints with 300 seconds.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Pull and spread</span><span class="lz-d">Node affinity, pod anti-affinity, topology spread with maxSkew.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Who yields</span><span class="lz-d">PriorityClass, preemption, preemptionPolicy, kubelet eviction.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">One per node</span><span class="lz-d">Static pods read by the kubelet, DaemonSets driven by a controller.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">The lab</span><span class="lz-d">Cross-check taints, labels and priorities, and the GPU node of milestone 7.</span></div>
</div>
<h3>Check four questions yourself</h3>
<p>Questions 1, 4, 5 and 7 can be checked with a small program instead of trusting the explanation. It reads the same YAML files as the questions (nodes.yaml, pods and a DaemonSet in chay/cka-7-7-quiz/) and applies the rules of the official pages. This is a simulation: it has no etcd, no network and no scoring; it only decides fit or no fit. It was run on the authoring machine (macOS arm64, Node 26.8.1); the verdicts come from the rules, so your machine prints the same.</p>
<pre><code class="language-bash">node chay/cka-7-7-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: scheduler (request vs allocatable), assign-pod-node (terms OR, expression AND), topology-spread-constraints (skew), daemonset + taint-and-toleration. Không có etcd, không có mạng, không chấm điểm.

[Câu 1] sổ request so với đồng hồ (allocatable mỗi worker 4 CPU)
  w1: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~300m => export-job xin 1: Insufficient cpu
  w2: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~250m => export-job xin 1: Insufficient cpu
  w3: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~400m => export-job xin 1: Insufficient cpu
  => 0/3 worker còn chỗ trên sổ; cp1 bị taint nên bị loại trước đó

[Câu 4] nodeSelectorTerms: OR giữa term, AND trong term
  cache-hai-term: node hợp lệ = w1, w2
  cache-mot-term: node hợp lệ = (không có)

[Câu 5] topology spread: skew = số pod khớp ở miền đích sau khi đặt − số pod khớp ít nhất ở mọi miền
  đang có: zone-a=2 zone-b=1 zone-c=0  maxSkew=1 DoNotSchedule
  đặt vào w1 (zone-a): skew = 3 − 0 = 3 => bị loại
  đặt vào w2 (zone-b): skew = 2 − 0 = 2 => bị loại
  đặt vào w3 (zone-c): skew = 1 − 0 = 1 => ĐƯỢC

[Câu 7] DaemonSet: node nào được tính vào DESIRED (chỉ xét taint NoSchedule/NoExecute và toleration của template)
  ds-log-agent.yaml: DESIRED 3/4 (w1, w2, w3)
  ds-log-agent-sua.yaml: DESIRED 4/4 (cp1, w1, w2, w3)</div>
<p>Read it against the questions: all three workers are "Insufficient cpu" although the gauge is low (question 1); the two-term affinity admits w1 and w2, while the same two conditions inside one term admit nobody (question 4); only zone-c keeps the skew at 1 (question 5); adding one toleration moves DESIRED from 3 to 4 (question 7).</p>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs Next.js, Express, PostgreSQL and Redis with Docker Compose on one VPS with 6 GB of RAM. There is no scheduler there: you are the scheduler. The one placement decision that mattered was made by a person after builds on the VPS were killed by the system for lack of memory (exit 137): heavy builds now run on the home machine (12 cores, 31 GB) and the VPS only pulls the image. That is a nodeSelector decided by hand. On a cluster you would write the same decision as a label, a taint and a request, and the cluster would keep it true while you sleep. The day to change your mind: several machines of different kinds, several teams sharing them, and jobs that must yield to others. Write three lines in your own words about that day.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"A pod is Pending. How do you investigate?" (questions 1 and 2) Read the events first: FailedScheduling names the filter that rejected each node; no event means the scheduler did not try, so check the scheduler itself. Common wrong answer: delete and recreate the pod.</li>
<li>"What is the difference between a taint and node affinity?" (questions 3 and 8) A taint repels from the node side and a toleration only permits; affinity attracts from the pod side. A dedicated node needs both. Follow-up: why a toleration alone is dangerous. Common wrong answer: saying a toleration forces the pod onto the node.</li>
<li>"How do you spread replicas across zones?" (questions 4 and 5) Topology spread constraints with maxSkew and DoNotSchedule or ScheduleAnyway; follow-up: what happens when a zone has no free capacity. Common wrong answer: relying on preferred affinity as a guarantee.</li>
<li>"Why does a DaemonSet not run on the control plane?" (question 7) The control plane taint is not tolerated; add a toleration if the agent must be there. Common wrong answer: "DaemonSets only run on workers".</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Taints, labels, PriorityClasses and DaemonSet tolerations live in Git and change only through review; a hand-removed taint is invisible to a green pipeline, so a periodic check compares the cluster with the file.</li>
<li>Every Pending pod ticket starts with the event text, copied into the ticket, before anyone touches a node; the runbook has the three kinds of Pending as three lines.</li>
<li>Before a new taint goes on a node pool, someone lists every DaemonSet (kubectl get ds -A) and decides which ones need a toleration, so log and monitoring agents do not vanish from the most expensive nodes.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program.</li>
<li>On your cluster (lab 0.1), run kubectl get nodes -o wide, kubectl describe node on one worker and read the Taints and Allocated resources lines, then kubectl -n kube-system get ds and say, without looking at the lessons, what each output proves.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 4 and 8 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allocatable</span><span class="v">What a node offers to pods after reserving for the system; the scheduler compares requests with it.</span></div>
<div class="kv"><span class="k">Taint</span><span class="v">A mark on a node that repels pods without a matching toleration; effects NoSchedule, PreferNoSchedule, NoExecute.</span></div>
<div class="kv"><span class="k">Toleration</span><span class="v">A permit in the pod to enter a tainted node; it does not attract.</span></div>
<div class="kv"><span class="k">nodeSelectorTerms</span><span class="v">The list of node affinity terms: OR between terms, AND between expressions of one term.</span></div>
<div class="kv"><span class="k">maxSkew</span><span class="v">The largest allowed gap between the fullest zone and the emptiest one in a topology spread.</span></div>
<div class="kv"><span class="k">preemptionPolicy</span><span class="v">Whether a pod may evict lower-priority pods; PreemptLowerPriority by default, Never to only queue ahead.</span></div>
<div class="kv"><span class="k">DESIRED</span><span class="v">The number of nodes eligible for a DaemonSet pod, after taints and selectors.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>The scheduler compares the sum of requests with allocatable; real use does not enter the sum.</li>
<li>A Pending pod with no event at all means nobody tried: look at the scheduler.</li>
<li>NoSchedule only keeps new pods away; NoExecute also evicts running ones that do not tolerate it.</li>
<li>In node affinity terms are ORed and expressions inside one term are ANDed; a misplaced dash changes the meaning.</li>
<li>Topology spread allows a placement only if the target zone count after placing minus the smallest zone count is within maxSkew.</li>
<li>preemptionPolicy Never queues ahead without evicting; a toleration permits but does not attract; DESIRED counts only eligible nodes.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">The official page behind questions 3 and 8: effects, matching rules and automatic taints.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">The official page behind questions 4 and 5: nodeSelectorTerms, affinity and topology spread.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pod Priority and Preemption</span><span class="lc-sub">The official page behind question 6: PriorityClass and preemptionPolicy.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 7.1 How the scheduler decides</span><span class="lc-sub">The ledger and the three kinds of Pending behind questions 1 and 2.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về lập lịch và chỗ đặt pod</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 7: cuốn sổ của scheduler và pod Pending không có sự kiện (7.1), taint mới làm gì với pod đang chạy (7.2), OR và AND trong node affinity cùng độ lệch skew của topology spread (7.3), một mức ưu tiên cao mà không đuổi ai (7.4), một DaemonSet lặng lẽ bỏ qua control plane (7.5) và một node GPU không ai bị hút tới (7.6). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật là câu 2 (không có sự kiện nghĩa là chưa ai thử) và câu 8 (một lỗi mà không báo lỗi nào). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (ba máy ảo của lab 0.1 hoặc cụm kind).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao scheduler báo "Insufficient cpu" trên một node gần như rảnh theo kubectl top.</li>
<li>Tôi phân biệt được pod Pending có sự kiện FailedScheduling với pod không có sự kiện nào, và nói được mỗi trường hợp phải nhìn vào đâu.</li>
<li>Tôi nói được NoSchedule làm gì với pod đang chạy trên node, và NoExecute làm gì.</li>
<li>Tôi đọc được hai term trong nodeSelectorTerms và nói node nào đủ điều kiện (OR giữa các term, AND trong một term).</li>
<li>Tôi tính được skew của một cách đặt cho topology spread và gọi tên zone được phép.</li>
<li>Tôi nói được vì sao chỉ có toleration thì pod không tới node dành riêng, và vì sao DaemonSet có thể hiện 3/3/3 mà vẫn thiếu một node.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "không ai kêu nghĩa là đã đặt đúng ý tôi".</strong> Ba trong tám câu cùng một gốc: pod có thể Running ở sai chỗ, hoặc Pending mà không có manh mối, hoặc DaemonSet trông đủ, mà không có lỗi nào. Luật lập lịch nói điều gì được phép, không nói điều bạn muốn. Sau mỗi thay đổi hãy nhìn pod thật sự đang ở đâu (kubectl get pods -o wide), nhìn sự kiện, và so DESIRED với kubectl get nodes. Nếu bất ngờ, đọc lại mục 4 của bài 7.1 và mục 4 của bài 7.5.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Cuốn sổ</span><span class="lz-d">Lọc rồi chấm điểm; request so với allocatable; ba loại Pending.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Đẩy ra</span><span class="lz-d">Taint với ba hiệu ứng, toleration là giấy phép, taint tự động với 300 giây.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Hút và rải</span><span class="lz-d">Node affinity, pod anti-affinity, topology spread với maxSkew.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Ai nhường</span><span class="lz-d">PriorityClass, chiếm chỗ, preemptionPolicy, kubelet đuổi pod.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Mỗi node một</span><span class="lz-d">Static pod do kubelet đọc, DaemonSet do controller điều khiển.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">Lab</span><span class="lz-d">Kiểm chéo taint, nhãn, mức ưu tiên và node GPU của Mốc dự án 7.</span></div>
</div>
<h3>Tự kiểm bốn câu bằng chương trình</h3>
<p>Câu 1, 4, 5 và 7 kiểm được bằng một chương trình nhỏ thay vì tin lời giải thích. Nó đọc chính các tệp YAML của đề (nodes.yaml, các pod và một DaemonSet trong chay/cka-7-7-quiz/) rồi áp quy tắc của các trang tài liệu chính thức. Đây là mô phỏng: không có etcd, không có mạng và không chấm điểm; nó chỉ quyết định vừa hay không vừa. Chạy trên máy soạn (macOS arm64, Node 26.8.1); các kết luận là kết quả của quy tắc nên máy bạn in giống hệt.</p>
<pre><code class="language-bash">node chay/cka-7-7-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: scheduler (request vs allocatable), assign-pod-node (terms OR, expression AND), topology-spread-constraints (skew), daemonset + taint-and-toleration. Không có etcd, không có mạng, không chấm điểm.

[Câu 1] sổ request so với đồng hồ (allocatable mỗi worker 4 CPU)
  w1: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~300m => export-job xin 1: Insufficient cpu
  w2: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~250m => export-job xin 1: Insufficient cpu
  w3: sổ đã đặt 3.5 CPU, còn 0.5, đồng hồ top ~400m => export-job xin 1: Insufficient cpu
  => 0/3 worker còn chỗ trên sổ; cp1 bị taint nên bị loại trước đó

[Câu 4] nodeSelectorTerms: OR giữa term, AND trong term
  cache-hai-term: node hợp lệ = w1, w2
  cache-mot-term: node hợp lệ = (không có)

[Câu 5] topology spread: skew = số pod khớp ở miền đích sau khi đặt − số pod khớp ít nhất ở mọi miền
  đang có: zone-a=2 zone-b=1 zone-c=0  maxSkew=1 DoNotSchedule
  đặt vào w1 (zone-a): skew = 3 − 0 = 3 => bị loại
  đặt vào w2 (zone-b): skew = 2 − 0 = 2 => bị loại
  đặt vào w3 (zone-c): skew = 1 − 0 = 1 => ĐƯỢC

[Câu 7] DaemonSet: node nào được tính vào DESIRED (chỉ xét taint NoSchedule/NoExecute và toleration của template)
  ds-log-agent.yaml: DESIRED 3/4 (w1, w2, w3)
  ds-log-agent-sua.yaml: DESIRED 4/4 (cp1, w1, w2, w3)</div>
<p>Đối chiếu với đề: cả ba worker đều "Insufficient cpu" dù đồng hồ thấp (câu 1); affinity hai term nhận w1 và w2, còn cùng hai điều kiện trong một term thì không nhận node nào (câu 4); chỉ zone-c giữ skew ở 1 (câu 5); thêm một toleration đưa DESIRED từ 3 lên 4 (câu 7).</p>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy Next.js, Express, PostgreSQL và Redis bằng Docker Compose trên một VPS 6 GB RAM. Ở đó không có scheduler: bạn chính là scheduler. Quyết định đặt chỗ có ý nghĩa duy nhất là do một người đưa ra sau khi các lần build trên VPS bị hệ điều hành giết vì thiếu bộ nhớ (exit 137): build nặng nay chạy ở máy nhà (12 nhân, 31 GB) và VPS chỉ kéo ảnh về. Đó là một nodeSelector được quyết định bằng tay. Trên cụm, bạn viết đúng quyết định đó thành một nhãn, một taint và một request, và cụm giữ nó đúng khi bạn đang ngủ. Ngày bạn đổi ý: nhiều máy khác loại, nhiều đội dùng chung, và có việc phải nhường chỗ cho việc khác. Hãy viết ba dòng bằng lời của bạn về ngày đó.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Một pod bị Pending. Bạn điều tra thế nào?" (câu 1 và 2) Đọc sự kiện trước: FailedScheduling gọi tên bộ lọc đã loại từng node; không có sự kiện nghĩa là scheduler chưa thử, nên kiểm chính scheduler. Lỗi hay gặp: xoá rồi tạo lại pod.</li>
<li>"Taint khác node affinity thế nào?" (câu 3 và 8) Taint đẩy từ phía node còn toleration chỉ là giấy phép; affinity hút từ phía pod. Node dành riêng cần cả hai. Câu đào sâu: vì sao chỉ có toleration là nguy hiểm. Lỗi hay gặp: nói toleration ép pod vào node.</li>
<li>"Rải bản sao qua các zone thế nào?" (câu 4 và 5) Topology spread constraints với maxSkew và DoNotSchedule hoặc ScheduleAnyway; câu đào sâu: zone hết chỗ thì sao. Lỗi hay gặp: coi preferred affinity là bảo đảm.</li>
<li>"Vì sao DaemonSet không chạy trên control plane?" (câu 7) Taint của control plane không được dung thứ; thêm toleration nếu agent phải có ở đó. Lỗi hay gặp: "DaemonSet chỉ chạy trên worker".</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Taint, nhãn, PriorityClass và toleration của DaemonSet nằm trong Git và chỉ đổi qua review; taint bị gỡ bằng tay thì pipeline xanh không thấy, nên một phép kiểm định kỳ so cụm với tệp.</li>
<li>Mọi ticket pod Pending bắt đầu bằng nội dung sự kiện được chép vào ticket, trước khi ai đụng vào node; runbook có ba loại Pending thành ba dòng.</li>
<li>Trước khi gắn taint mới lên một nhóm node, có người liệt kê mọi DaemonSet (kubectl get ds -A) và quyết định cái nào cần toleration, để agent log và giám sát không biến mất khỏi những node đắt nhất.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó.</li>
<li>Trên cụm của bạn (lab 0.1), chạy kubectl get nodes -o wide, kubectl describe node ở một worker rồi đọc dòng Taints và bảng Allocated resources, rồi kubectl -n kube-system get ds, và nói, không nhìn bài, mỗi kết quả chứng minh điều gì.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 4 và 8 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allocatable (phần node cấp cho pod)</span><span class="v">Phần node có thể cấp cho pod sau khi trừ phần dành cho hệ thống; scheduler so request với nó.</span></div>
<div class="kv"><span class="k">Taint (vết bẩn / biển cấm trên node)</span><span class="v">Dấu trên node đẩy pod không có toleration khớp; các hiệu ứng NoSchedule, PreferNoSchedule, NoExecute.</span></div>
<div class="kv"><span class="k">Toleration (giấy phép dung thứ)</span><span class="v">Giấy phép trong pod để vào node có taint; nó không hút pod tới.</span></div>
<div class="kv"><span class="k">nodeSelectorTerms (danh sách điều kiện chọn node)</span><span class="v">Danh sách term của node affinity: OR giữa các term, AND giữa các expression trong một term.</span></div>
<div class="kv"><span class="k">maxSkew (độ lệch tối đa)</span><span class="v">Chênh lệch lớn nhất được phép giữa miền nhiều pod nhất và miền ít nhất trong topology spread.</span></div>
<div class="kv"><span class="k">preemptionPolicy (chính sách chiếm chỗ)</span><span class="v">Pod có được đuổi pod ưu tiên thấp hơn hay không; mặc định PreemptLowerPriority, Never chỉ đứng trước hàng chờ.</span></div>
<div class="kv"><span class="k">DESIRED (số pod mong muốn của DaemonSet)</span><span class="v">Số node đủ điều kiện nhận pod của DaemonSet, sau khi xét taint và selector.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Scheduler so tổng request với allocatable; mức dùng thật không nằm trong tổng.</li>
<li>Pod Pending không có sự kiện nào nghĩa là chưa ai thử: nhìn vào scheduler.</li>
<li>NoSchedule chỉ giữ pod mới ở ngoài; NoExecute còn đuổi pod đang chạy không dung thứ.</li>
<li>Trong node affinity các term là OR và các expression trong một term là AND; đặt sai một dấu gạch là đổi nghĩa.</li>
<li>Topology spread chỉ cho đặt khi số pod ở miền đích sau khi đặt trừ số pod ở miền ít nhất không vượt maxSkew.</li>
<li>preemptionPolicy Never đứng trước hàng chờ mà không đuổi ai; toleration cho phép chứ không hút; DESIRED chỉ đếm node đủ điều kiện.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Trang chính thức đằng sau câu 3 và 8: hiệu ứng, cách khớp và taint tự động.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📍</span>
  <span class="lc-body"><span class="lc-title">Assigning Pods to Nodes</span><span class="lc-sub">Trang chính thức đằng sau câu 4 và 5: nodeSelectorTerms, affinity và topology spread.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">🎟️</span>
  <span class="lc-body"><span class="lc-title">Pod Priority and Preemption</span><span class="lc-sub">Trang chính thức đằng sau câu 6: PriorityClass và preemptionPolicy.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 7.1 Scheduler quyết định thế nào</span><span class="lc-sub">Cuốn sổ và ba loại Pending đứng sau câu 1 và 2.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A new pod export-job requests 1 CPU and stays Pending. Events show \"0/4 nodes are available: 1 node(s) had untolerated taint, 3 Insufficient cpu\". Each worker has 4 CPU allocatable, the pods already placed on each worker request 3.5 CPU in total, and kubectl top node shows each worker using under 0.5 CPU. Why does the scheduler say \"Insufficient cpu\"?|||Một pod mới export-job xin 1 CPU và cứ Pending. Sự kiện ghi \"0/4 nodes are available: 1 node(s) had untolerated taint, 3 Insufficient cpu\". Mỗi worker có 4 CPU allocatable, các pod đã đặt trên mỗi worker request tổng cộng 3,5 CPU, còn kubectl top node cho thấy mỗi worker dùng dưới 0,5 CPU. Vì sao scheduler nói \"Insufficient cpu\"?",
            "options": [
              "The metrics shown by kubectl top are stale, and the scheduler is waiting for fresh numbers|||Số của kubectl top đã cũ và scheduler đang chờ số mới",
              "It adds up the requests of pods already placed (3.5 + 1 exceeds 4), not their real use|||Nó cộng request của các pod đã đặt (3,5 + 1 lớn hơn 4), không nhìn mức dùng thật",
              "It compares the limit of the new pod with the free CPU, and a pod that declares no limit is rejected|||Nó so limit của pod mới với CPU còn trống của node, và pod nào không khai limit thì bị từ chối",
              "It only reads node capacity at start-up, so the scheduler pod must be restarted|||Nó chỉ đọc dung lượng node lúc khởi động nên phải khởi động lại pod scheduler"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The scheduler keeps a ledger: for each node it adds the requests of the pods placed there and compares the sum with allocatable. 3.5 already booked plus 1 requested is 4.5, which does not fit in 4, however idle the CPU is. A is the tempting one: kubectl top is a gauge of real use that the scheduler never reads. C is wrong because the limit is not read at this step, and a pod without a limit is accepted. D is wrong because the scheduler watches nodes and pods all the time and retries by itself when the cluster changes. The fix is on the ledger side: lower the request, add a node, or free a booking (lesson 7.1, section 3).|||VI: B đúng. Scheduler giữ một cuốn sổ: với mỗi node nó cộng request của các pod đã đặt ở đó rồi so tổng với allocatable. 3,5 đã đặt cộng 1 đang xin là 4,5, không vừa trong 4, dù CPU thật rảnh đến đâu. A là phương án hấp dẫn nhất: kubectl top là đồng hồ đo mức dùng thật mà scheduler không bao giờ đọc. C sai vì limit không được đọc ở bước này và pod không khai limit vẫn được nhận. D sai vì scheduler theo dõi node và pod liên tục và tự thử lại khi cụm đổi. Cách sửa nằm ở phía sổ: giảm request, thêm node hoặc giải phóng một chỗ đã đặt (bài 7.1, mục 3)."
          },
          {
            "question": "After someone edited the kube-scheduler manifest, every NEW pod stays Pending and kubectl describe pod shows Events: none (no FailedScheduling at all), while the pods that were already running are fine. What do you check first?|||Sau khi có người sửa manifest của kube-scheduler, MỌI pod MỚI đều Pending và kubectl describe pod ghi Events: none (không có FailedScheduling nào), trong khi các pod đang chạy từ trước vẫn khoẻ. Bạn kiểm gì trước?",
            "options": [
              "kubectl describe node on each worker, to compare the Allocated resources table with the pod request|||kubectl describe node ở từng worker, để so bảng Allocated resources với request của pod đang Pending",
              "Add one more worker node, because a Pending pod without events means the cluster is full|||Thêm một worker nữa, vì pod Pending không có sự kiện nghĩa là cụm đã đầy",
              "Restart kube-proxy on every node, because it forwards the scheduling decisions|||Khởi động lại kube-proxy trên mọi node, vì nó chuyển tiếp các quyết định lập lịch",
              "The kube-scheduler static pod in kube-system and its manifest on the control plane node|||Pod static kube-scheduler trong kube-system và manifest của nó trên node control plane"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. A scheduler that tried and failed writes a FailedScheduling event; no event at all means nobody tried, and the usual cause after a manifest edit is a scheduler that does not start (it is a static pod, so the kubelet reads the file in /etc/kubernetes/manifests and a typo there silently stops it). Look at the pod in kube-system, then crictl ps -a and the kubelet log on the control plane node. A is the tempting one: comparing allocatable is the right move when there IS a FailedScheduling event with Insufficient. B and C treat a missing decision as a full cluster or a network problem; kube-proxy has nothing to do with scheduling. See lesson 7.1, section 4 (the three kinds of Pending) and lesson 7.5 on static pods.|||VI: D đúng. Scheduler đã thử mà thất bại thì ghi sự kiện FailedScheduling; không có sự kiện nào nghĩa là chưa ai thử, và nguyên nhân thường gặp sau khi sửa manifest là scheduler không dậy được (nó là static pod nên kubelet đọc tệp trong /etc/kubernetes/manifests và một lỗi gõ ở đó làm nó dừng trong im lặng). Hãy nhìn pod trong kube-system, rồi crictl ps -a và log kubelet trên node control plane. A là phương án hấp dẫn nhất: so allocatable là đúng khi CÓ sự kiện FailedScheduling kèm Insufficient. B và C coi việc thiếu quyết định là cụm đầy hay lỗi mạng; kube-proxy không liên quan tới lập lịch. Xem bài 7.1, mục 4 (ba loại Pending) và bài 7.5 về static pod."
          },
          {
            "question": "Node w2 already runs three web pods that have no tolerations. You run: kubectl taint nodes w2 dedicated=gpu:NoSchedule. What happens to those three pods?|||Node w2 đang chạy ba pod web không có toleration nào. Bạn chạy: kubectl taint nodes w2 dedicated=gpu:NoSchedule. Ba pod đó sẽ ra sao?",
            "options": [
              "They keep running; only new pods without a matching toleration are kept off w2|||Chúng vẫn chạy; chỉ pod mới không có toleration khớp bị chặn khỏi w2",
              "They are evicted at once and the Deployment recreates them on other nodes|||Chúng bị đuổi ngay và Deployment tạo lại trên các node khác",
              "They are evicted after 300 seconds, the same delay as for a node that is not ready|||Chúng bị đuổi sau 300 giây, cùng độ trễ như khi một node chuyển sang không sẵn sàng",
              "The taint is refused by the API, because a node with running pods cannot be tainted|||API từ chối taint, vì node đang có pod chạy thì không gắn taint được"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. NoSchedule only affects scheduling of new pods; pods already running stay. B describes NoExecute, the effect that also evicts running pods that do not tolerate the taint, and it is the tempting wrong answer because people read \"taint\" as \"clean the node\". C mixes up two things: the 300 seconds is the default tolerationSeconds that the control plane adds for the automatic not-ready and unreachable taints, not for a taint you add. D is wrong because a node can be tainted at any time. To empty a node on purpose use drain (lesson 3.3), which goes through the eviction API (lesson 7.2, section 3).|||VI: A đúng. NoSchedule chỉ ảnh hưởng việc xếp pod MỚI; pod đang chạy vẫn ở lại. B mô tả NoExecute, hiệu ứng đuổi cả pod đang chạy không dung thứ taint, và là đáp án sai hấp dẫn vì người ta đọc \"taint\" thành \"dọn sạch node\". C lẫn hai việc: 300 giây là tolerationSeconds mặc định mà control plane thêm cho taint tự động not-ready và unreachable, không phải cho taint bạn tự gắn. D sai vì node gắn taint lúc nào cũng được. Muốn dọn node có chủ ý thì dùng drain (bài 3.3), đi qua API eviction (bài 7.2, mục 3)."
          },
          {
            "question": "Nodes: w1 has disk=ssd in zone-a, w2 has disk=hdd in zone-b, w3 has disk=hdd in zone-c. The pod has required node affinity with TWO entries under nodeSelectorTerms: the first is matchExpressions disk In [ssd], the second is matchExpressions topology.kubernetes.io/zone In [zone-b]. Which nodes can the pod be placed on?|||Các node: w1 có disk=ssd ở zone-a, w2 có disk=hdd ở zone-b, w3 có disk=hdd ở zone-c. Pod có node affinity bắt buộc với HAI phần tử dưới nodeSelectorTerms: phần tử đầu là matchExpressions disk In [ssd], phần tử hai là matchExpressions topology.kubernetes.io/zone In [zone-b]. Pod được xếp lên node nào?",
            "options": [
              "Only w1, because both conditions must hold and w1 satisfies the first|||Chỉ w1, vì cả hai điều kiện phải đúng và w1 thoả điều kiện đầu",
              "None, because the API rejects a pod with two terms|||Không node nào, vì API từ chối pod có hai term",
              "w1 and w2, because the terms are alternatives and a node needs to satisfy only one|||w1 và w2, vì các term là lựa chọn thay thế, mỗi node chỉ cần thoả một",
              "All three, because required affinity falls back to any node when no node satisfies every term|||Cả ba, vì affinity bắt buộc sẽ rơi về mọi node khi không có node nào thoả đủ mọi term"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. Entries of nodeSelectorTerms are ORed, and the expressions inside one term are ANDed. w1 satisfies term one (ssd), w2 satisfies term two (zone-b), w3 satisfies neither. A is the tempting one, because it reads the two entries as one \"and\"; to get an AND, put both expressions in a single term (the demo below shows that version matches no node here, since no node is both ssd and in zone-b). B is wrong: several terms are valid. D is wrong: required affinity never falls back; a pod that fits no node stays Pending. The dash that starts a new term is the whole difference (lesson 7.3, sections 2 and 3).|||VI: C đúng. Các phần tử của nodeSelectorTerms là OR, còn các expression trong cùng một term là AND. w1 thoả term một (ssd), w2 thoả term hai (zone-b), w3 không thoả term nào. A là phương án hấp dẫn nhất vì đọc hai phần tử thành một \"và\"; muốn AND thì đặt cả hai expression vào một term duy nhất (phần chạy bên dưới cho thấy bản đó không khớp node nào ở đây, vì không node nào vừa ssd vừa ở zone-b). B sai: nhiều term là hợp lệ. D sai: affinity bắt buộc không bao giờ rơi về node khác; pod không vừa node nào thì Pending. Dấu gạch mở một term mới là toàn bộ khác biệt (bài 7.3, mục 2 và 3)."
          },
          {
            "question": "Deployment web uses topologySpreadConstraints with maxSkew 1, topologyKey topology.kubernetes.io/zone and whenUnsatisfiable DoNotSchedule. Three web pods run: two in zone-a (on w1), one in zone-b (on w2), none in zone-c (on w3). All three workers have free CPU. Where can the fourth pod go?|||Deployment web dùng topologySpreadConstraints với maxSkew 1, topologyKey topology.kubernetes.io/zone và whenUnsatisfiable DoNotSchedule. Đang chạy ba pod web: hai ở zone-a (trên w1), một ở zone-b (trên w2), không pod nào ở zone-c (trên w3). Cả ba worker còn CPU trống. Pod thứ tư đi được đâu?",
            "options": [
              "Any of the three workers, because skew is only a preference that adds points when nodes are scored|||Bất kỳ worker nào trong ba, vì skew chỉ là ưu tiên dùng để cộng điểm khi xếp hạng các node",
              "Only w3 in zone-c, because only there the gap between the fullest and emptiest zone stays at 1|||Chỉ w3 ở zone-c, vì chỉ ở đó chênh lệch giữa miền nhiều nhất và ít nhất còn là 1",
              "Only w2, because it holds fewer pods than w1|||Chỉ w2, vì nó có ít pod hơn w1",
              "No node, because four replicas cannot be spread evenly over three zones|||Không node nào, vì bốn bản sao không rải đều được qua ba miền"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. The skew of a placement is the number of matching pods in the target zone after placing, minus the smallest count over all zones (here zone-c has 0). w1 gives 3 - 0 = 3, w2 gives 2 - 0 = 2, w3 gives 1 - 0 = 1; only 1 is within maxSkew 1. A is wrong because DoNotSchedule is the hard mode (ScheduleAnyway is the soft one). C picks \"fewer pods than w1\" but ignores the emptiest zone. D confuses even with allowed: maxSkew 1 allows a gap of one, so 2-1-1 is fine. The program below prints the three skews (lesson 7.3, section 5).|||VI: B đúng. Skew của một cách đặt là số pod khớp ở miền đích sau khi đặt, trừ số pod ít nhất ở mọi miền (ở đây zone-c có 0). w1 cho 3 - 0 = 3, w2 cho 2 - 0 = 2, w3 cho 1 - 0 = 1; chỉ 1 nằm trong maxSkew 1. A sai vì DoNotSchedule là chế độ cứng (ScheduleAnyway mới là mềm). C chọn \"ít pod hơn w1\" mà quên miền trống nhất. D lẫn \"đều\" với \"được phép\": maxSkew 1 cho phép lệch một, nên 2-1-1 vẫn ổn. Chương trình bên dưới in ba giá trị skew (bài 7.3, mục 5)."
          },
          {
            "question": "A nightly report Job uses a PriorityClass with value 100000 and preemptionPolicy: Never. The cluster is full of pods that have no priorityClassName (priority 0). The Job pod needs 2 CPU and no node has 2 CPU free. What happens?|||Một Job báo cáo ban đêm dùng PriorityClass có value 100000 và preemptionPolicy: Never. Cụm đầy các pod không có priorityClassName (priority 0). Pod của Job cần 2 CPU và không node nào còn trống 2 CPU. Chuyện gì xảy ra?",
            "options": [
              "It queues ahead of lower-priority pods but evicts no one, so it stays Pending until space appears|||Nó đứng trước các pod thấp hơn trong hàng chờ nhưng không đuổi ai, nên Pending tới khi có chỗ",
              "It evicts pods of priority 0 on one node until 2 CPU are free, exactly as the default policy does|||Nó đuổi các pod priority 0 trên một node cho tới khi trống đủ 2 CPU, y như chính sách mặc định",
              "The API rejects the Job, because Never is only allowed for the class set as globalDefault|||API từ chối Job, vì Never chỉ được phép ở lớp đặt làm globalDefault",
              "It is placed on a full node anyway, because priority 100000 overrides the CPU filter|||Nó vẫn được đặt lên node đầy, vì priority 100000 vượt qua bộ lọc CPU"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. preemptionPolicy: Never keeps the pod ahead in the scheduling queue but forbids it from evicting lower-priority pods; with no free CPU it waits. B describes the default PreemptLowerPriority, the tempting answer because the value is high. C is invented: Never can be set on any PriorityClass. D is wrong: priority decides queue order and who may be evicted; it never bypasses the resource filter, a high priority pod that fits nowhere and cannot preempt is simply Pending (lesson 7.4, sections 2 and 3).|||VI: A đúng. preemptionPolicy: Never giữ pod đứng trước trong hàng chờ lập lịch nhưng cấm nó đuổi pod thấp hơn; không còn CPU trống thì nó chờ. B mô tả chính sách mặc định PreemptLowerPriority, đáp án hấp dẫn vì giá trị cao. C bịa: Never đặt được ở mọi PriorityClass. D sai: priority quyết thứ tự hàng chờ và ai bị đuổi, không bao giờ vượt bộ lọc tài nguyên; pod ưu tiên cao không vừa đâu và không được chiếm chỗ thì chỉ Pending (bài 7.4, mục 2 và 3)."
          },
          {
            "question": "kubectl get nodes lists four nodes (cp1 plus w1, w2, w3). The log-agent DaemonSet has no tolerations, and kubectl get ds shows DESIRED 3, CURRENT 3, READY 3. The team expected an agent on every node. What explains the 3?|||kubectl get nodes liệt kê bốn node (cp1 cùng w1, w2, w3). DaemonSet log-agent không có toleration nào và kubectl get ds cho DESIRED 3, CURRENT 3, READY 3. Đội kỳ vọng agent chạy trên mọi node. Điều gì giải thích con số 3?",
            "options": [
              "A DaemonSet counts only worker nodes by design; a control plane node needs a separate DaemonSet|||DaemonSet theo thiết kế chỉ tính các node worker; node control plane cần một DaemonSet riêng cho nó",
              "The fourth pod is still pulling its image, and DESIRED will rise to 4 when it is Ready|||Pod thứ tư còn đang kéo ảnh và DESIRED sẽ lên 4 khi nó Ready",
              "maxUnavailable limits the rollout speed to three pods, and the rest follow later|||maxUnavailable giới hạn tốc độ cuốn chiếu ở ba pod và phần còn lại sẽ đến sau",
              "The control plane taint NoSchedule is not tolerated, so cp1 is not counted in DESIRED|||Taint NoSchedule của control plane không được dung thứ nên cp1 không được tính vào DESIRED"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The control plane node carries the taint node-role.kubernetes.io/control-plane:NoSchedule, and the DaemonSet template has no matching toleration, so that node is not eligible; DESIRED counts only eligible nodes, which is why 3 = 3 = 3 looks healthy while a node is missing. The fix is a toleration for that key with effect NoSchedule (the demo below shows DESIRED going from 3 to 4). A is the tempting one but there is no such rule: a DaemonSet follows taints, not a \"worker only\" setting. B is wrong because a pod still pulling would raise CURRENT above READY, not leave DESIRED at 3. C is wrong because maxUnavailable only paces updates. Compare DESIRED with kubectl get nodes and with the taints, not with your expectation (lesson 7.5, section 4).|||VI: D đúng. Node control plane mang taint node-role.kubernetes.io/control-plane:NoSchedule và template của DaemonSet không có toleration khớp, nên node đó không đủ điều kiện; DESIRED chỉ đếm node đủ điều kiện, vì vậy 3 = 3 = 3 trông khoẻ trong khi thiếu một node. Cách sửa là thêm toleration cho khoá đó với effect NoSchedule (phần chạy bên dưới cho DESIRED từ 3 lên 4). A là phương án hấp dẫn nhưng không có quy tắc nào như vậy: DaemonSet đi theo taint chứ không theo cài đặt \"chỉ worker\". B sai vì pod còn kéo ảnh làm CURRENT lớn hơn READY chứ không giữ DESIRED ở 3. C sai vì maxUnavailable chỉ điều tốc độ cập nhật. Hãy so DESIRED với kubectl get nodes và với taint, đừng so với kỳ vọng của bạn (bài 7.5, mục 4)."
          },
          {
            "question": "Node w3 has the label gpu=true and the taint dedicated=gpu:NoSchedule. The trainer pod has a toleration for that taint and no nodeSelector or affinity. It is Running, no error anywhere, but on w1. Why, and what is the fix?|||Node w3 có nhãn gpu=true và taint dedicated=gpu:NoSchedule. Pod trainer có toleration cho taint đó và không có nodeSelector hay affinity. Nó đang Running, không lỗi nào, nhưng nằm trên w1. Vì sao, và sửa thế nào?",
            "options": [
              "The scheduler ignores the taint for a pod that tolerates it, so the scheduler must be restarted with a new config|||Scheduler bỏ qua taint với pod đã dung thứ nó, nên phải khởi động lại scheduler với một cấu hình mới",
              "The toleration must use effect NoExecute to take effect, so change the effect in the pod|||Toleration phải dùng effect NoExecute mới có tác dụng, nên đổi effect trong pod",
              "A toleration only permits entering w3, it does not attract; add a nodeSelector or affinity on gpu=true|||Toleration chỉ cho phép vào w3 chứ không hút; thêm nodeSelector hoặc affinity theo gpu=true",
              "Pods are always spread evenly, so label every node gpu=true and the pod will pick w3|||Pod luôn được rải đều, nên gắn nhãn gpu=true cho mọi node và pod sẽ chọn w3"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. A taint pushes pods away and a toleration is only a permit; nothing in the pod says \"I want the GPU node\", so the scheduler may pick w1 or w2 or w3. The hook for pulling is a label plus nodeSelector or node affinity. A is wrong: the scheduler is fine. B is the tempting one but effects must match the taint (NoSchedule), and NoExecute would not tolerate it. D is wrong twice: placement is by score, not an even rota, and labelling every node removes the selector from the equation. The dangerous part is that this error is silent: the pod is Running, so nobody looks (lesson 7.6, section 4 and the trap about silent errors).|||VI: C đúng. Taint đẩy pod ra còn toleration chỉ là giấy phép; trong pod không có gì nói \"tôi muốn node GPU\", nên scheduler có thể chọn w1, w2 hoặc w3. Cái móc để hút là nhãn cộng nodeSelector hoặc node affinity. A sai: scheduler không hỏng. B là phương án hấp dẫn nhưng effect phải khớp taint (NoSchedule), và NoExecute không dung thứ được taint đó. D sai hai lần: chỗ đặt dựa trên điểm chứ không phải lịch luân phiên đều, và gắn nhãn cho mọi node làm selector mất tác dụng. Điều nguy hiểm là lỗi này im lặng: pod Running nên không ai nhìn (bài 7.6, mục 4 và bẫy về lỗi im lặng)."
          }
        ]
      },
    },
  ],
};
