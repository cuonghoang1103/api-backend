/**
 * kubernetes-admin-cka — Chapter 8 — Resources, quotas and multi-tenancy / Chương 8 — Tài nguyên, hạn mức và nhiều đội dùng chung cụm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T14:45. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 8 — Resources, quotas and multi-tenancy|||Chương 8 — Tài nguyên, hạn mức và nhiều đội dùng chung cụm",
  description: "Một đội không được ăn hết cụm của mọi đội.",
  lessons: [
    {
      title: "8.1 — ResourceQuota: capping CPU, memory and object counts per namespace|||8.1 — ResourceQuota: giới hạn CPU, bộ nhớ và số đối tượng theo namespace",
      slug: "cka-8-1-resource-quota",
      type: "LESSON",
      isFreePreview: true,
      description: "ResourceQuota theo namespace: trần CPU/bộ nhớ/lưu trữ và số đối tượng, hai kiểu từ chối (thiếu request, vượt trần), đọc Used/Hard, vì sao Deployment xanh mà không có pod, quota không phải đặt chỗ — mô phỏng chạy thật, lệnh cho cụm kind và đề luyện kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Resources and quotas</span>
<h2>A ResourceQuota is the electricity-and-water allowance of each household: one team cannot eat the cluster of every team — and a pod is stopped at the front desk, before the scheduler even knows it exists</h2>
<p class="lead">Two teams share one cluster, and when one team slips and creates hundreds of pods the other has no room left. This lesson teaches how an administrator puts a <em>ceiling</em> on each namespace: a ceiling on CPU and memory, and on the number of objects (ConfigMaps, Jobs, PVCs…). After it you can write a ResourceQuota, predict which pod is blocked and why (missing request or over the ceiling), read the usage with <code>kubectl describe quota</code>, and tell "the pod does not exist" (quota) apart from "the pod is Pending" (scheduler).</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-8-1-resource-quota/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-8-1-resource-quota/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap: request and limit — just enough for this lesson</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a>: every request passes authentication → authorization → admission before reaching etcd; ResourceQuota is <em>one admission station</em> in that chain. Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">linux-bash 14.1 — cgroups</a>: a container's memory/CPU limit is enforced by the Linux kernel's cgroups. Request/limit/OOMKilled from the developer side: the <a href="/courses/kubernetes">kubernetes</a> course will teach it in depth in lesson 6.2 (still being written) — below is the part you need here.</p></div>
<p>Each container declares two numbers for CPU and memory:</p>
<table><thead><tr><th>Number</th><th>Meaning</th><th>Who reads it</th></tr></thead><tbody>
<tr><td><strong>request</strong> (reservation)</td><td>the minimum the container needs — "I ask for this much"</td><td>the scheduler (picks a node with room, lesson 7.1) and the <strong>quota</strong></td></tr>
<tr><td><strong>limit</strong> (ceiling)</td><td>the most the container may use — beyond it CPU is throttled or the container is killed for memory</td><td>the kubelet + the kernel cgroup, and the <strong>quota</strong></td></tr>
</tbody></table>
<p>Units: <strong>1 CPU = 1000m</strong> (milli-CPU), so <code>500m</code> is half a core. Memory is in bytes, usually written <code>Mi</code>/<code>Gi</code> (powers of 2). Two unit traps are in section 9.</p>
<p>One small rule will save you in section 5: if a container declares a <em>limit</em> but no <em>request</em>, Kubernetes copies the limit into the request (page <em>Resource Management for Pods and Containers</em>, when no admission mechanism applies a default request).</p>
<p>A through-line picture: a building with many households. <strong>Request</strong> is the electricity and water a household registers, <strong>limit</strong> is the breaker that trips when it is exceeded, and <strong>ResourceQuota</strong> is the <em>total</em> allowance management grants the whole household: even if every appliance is valid on its own, when the sum goes over the allowance the front desk refuses to install one more.</p>
<h3>2. What a ResourceQuota is, and where it sits on the request path</h3>
<p>A <strong>ResourceQuota</strong> is an object that lives <em>in one namespace</em>. It declares a <code>spec.hard</code> table: "the total in this namespace may not exceed…". The allowance is checked <em>in the admission phase</em> when you create or update an object: a violation makes the apiserver answer <strong>HTTP 403 Forbidden</strong> with an explanation (page <em>Resource Quotas</em>). A quota only applies in a namespace that contains a ResourceQuota object, and the <code>ResourceQuota</code> admission plugin must be on (many distributions enable it by default).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">Who are you? (certificate, token)</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authorization</span><span class="lz-d">RBAC: may you create pods in this namespace?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Admission — mutating</span><span class="lz-d">LimitRanger fills defaults (lesson 8.2), webhooks edit the object</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Admission — validating</span><span class="lz-d">policies and webhooks validate</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">ResourceQuota</span><span class="lz-d">adds the new usage to Used; over Hard means 403</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write to etcd</span><span class="lz-d">reached only when every earlier station says yes</span></div>
</div>
<p>The quota station position is deliberate: in the Kubernetes source, the admission plugin list carries a note that webhook, ResourceQuota and the deny plugins "must go at the end" (file <code>pkg/kubeapiserver/options/plugins.go</code>, master branch, read on 10/12/2026). A sensible reason — this lesson's inference, not a quotation — is that quota should count the object <em>after</em> every other station has finished editing and agreed, so it does not add a request and then see a later station reject it.</p>
<div class="callout warn"><p><strong>Quota is not retroactive.</strong> The page states it plainly: neither resource contention nor changes to a quota affect <em>resources that already exist</em>. Lower a quota below current usage and the running pods keep running; only <em>new</em> requests are blocked.</p></div>
<h3>3. Quota by resource: CPU, memory, storage, GPU</h3>
<p>This is the web team's quota in the LabFlow project — file <code>quota-team-web.yaml</code>, the <code>compute-resources</code> entry (valid for <code>kubectl apply -f</code>; on the authoring machine I only re-read it with js-yaml, see demo 07):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-resources
  namespace: team-web
spec:
  hard:
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
    limits.cpu: "4"
    limits.memory: 6Gi</code></pre>
<p>The keys you will use most (page <em>Resource Quotas</em>, version 1.37):</p>
<table><thead><tr><th>Key in <code>hard</code></th><th>What it counts</th></tr></thead><tbody>
<tr><td><code>requests.cpu</code>, <code>requests.memory</code></td><td>the sum of requests of pods <em>not in a terminal state</em> in the namespace. Plain <code>cpu</code> and <code>memory</code> are aliases of these two</td></tr>
<tr><td><code>limits.cpu</code>, <code>limits.memory</code></td><td>the sum of limits of non-terminal pods</td></tr>
<tr><td><code>pods</code></td><td>the number of non-terminal pods (phase other than Failed/Succeeded)</td></tr>
<tr><td><code>requests.storage</code>, <code>persistentvolumeclaims</code></td><td>the total storage requested across PVCs, and the number of PVCs</td></tr>
<tr><td><code>&lt;tên-storageclass&gt;.storageclass.storage.k8s.io/requests.storage</code></td><td>the same but for one StorageClass (lesson 9.1)</td></tr>
<tr><td><code>requests.nvidia.com/gpu</code></td><td>an extended resource: only the <code>requests.</code> prefix is allowed, because such resources cannot be overcommitted</td></tr>
</tbody></table>
<p>Link to chapter 7: lesson 7.2 built a "fake GPU node" with a taint; in real life a team's GPU count is capped by exactly the key <code>requests.nvidia.com/gpu: 4</code> shown in the docs page. Lesson 7.4 already showed a quota <em>per PriorityClass</em> (using <code>scopeSelector</code>) to forbid ordinary teams from high priority classes — that is one "scope" of a quota; the other scopes (<code>BestEffort</code>, <code>Terminating</code>, <code>NotTerminating</code>…) are in the docs page and this lesson does not go deep on them.</p>
<p>Read more: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4 — PriorityClass and preemption</a> (quota per priority class), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — taints and tolerations</a> (the fake GPU node).</p>
<div class="callout ok"><p><strong>The fast way, in an exam or at work:</strong> <code>kubectl create quota</code> generates the manifest so you type less YAML. This is the <em>real</em> command of kubectl client v1.34.1, run on the authoring machine with no cluster:</p></div>
<pre><code class="language-bash">kubectl create quota compute-resources -n team-web &#92;
  --hard=pods=8,requests.cpu=2,requests.memory=3Gi,limits.cpu=4,limits.memory=6Gi &#92;
  --dry-run=client -o yaml</code></pre>
<div class="out">--- quota compute (một dòng --hard)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-resources
  namespace: team-web
spec:
  hard:
    limits.cpu: "4"
    limits.memory: 6Gi
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
status: {}</div>
<h3>4. Quota by count: protecting the control plane itself</h3>
<p>Besides CPU/memory, a ResourceQuota can also <em>count objects</em> by API kind. The general syntax is <code>count/&lt;resource&gt;.&lt;group&gt;</code> for non-core API groups (e.g. <code>count/jobs.batch</code>, <code>count/deployments.apps</code>) and <code>count/&lt;resource&gt;</code> for the core group (e.g. <code>count/configmaps</code>). A few kinds also have their own short syntax: <code>configmaps</code>, <code>secrets</code>, <code>services</code>, <code>services.loadbalancers</code>, <code>persistentvolumeclaims</code>…</p>
<p>Why count? The docs page says it directly: this kind of quota is "useful to protect against exhaustion of control plane storage" — too many Secrets can keep servers and controllers from starting; a badly configured CronJob that creates too many Jobs in one namespace can lead to denial of service. In chapter 4 you saw etcd is a single source of truth with finite space: counting objects is a fence that protects it from one mischievous namespace.</p>
<p>The web team's <code>object-counts</code> entry (same file <code>quota-team-web.yaml</code>) and a scenario "CI creates a ConfigMap on every run and never deletes it". The file <code>objects-team-web.yaml</code> holds 16 objects; the simulation tries to create them one after another:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: object-counts
  namespace: team-web
spec:
  hard:
    count/configmaps: "6"
    count/jobs.batch: "3"
    services.loadbalancers: "0"
    persistentvolumeclaims: "2"
    requests.storage: 20Gi</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): it keeps the rule "count the keys present in hard, pass when new ≤ hard"; everything else is ignored. Assumption of this lesson: the namespace already holds 1 ConfigMap (<code>kube-root-ca.crt</code>), so the 6th ConfigMap is the one blocked — on your cluster check with <code>kubectl get cm -n team-web</code>.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: scope, đối tượng khác ngoài ConfigMap/Service/PVC/Job, việc xoá đối tượng.

QUA   ConfigMap/ci-run-1
QUA   ConfigMap/ci-run-2
QUA   ConfigMap/ci-run-3
QUA   ConfigMap/ci-run-4
QUA   ConfigMap/ci-run-5
CHẶN  ConfigMap/ci-run-6
      ConfigMap ci-run-6 bị chặn: exceeded quota: object-counts, requested: count/configmaps=1, used: count/configmaps=6, limited: count/configmaps=6
CHẶN  ConfigMap/ci-run-7
      ConfigMap ci-run-7 bị chặn: exceeded quota: object-counts, requested: count/configmaps=1, used: count/configmaps=6, limited: count/configmaps=6
QUA   Service/api
CHẶN  Service/api-public
      Service api-public bị chặn: exceeded quota: object-counts, requested: services.loadbalancers=1, used: services.loadbalancers=0, limited: services.loadbalancers=0
QUA   PersistentVolumeClaim/pvc-a
QUA   PersistentVolumeClaim/pvc-b
CHẶN  PersistentVolumeClaim/pvc-c
      PersistentVolumeClaim pvc-c bị chặn: exceeded quota: object-counts, requested: persistentvolumeclaims=1,requests.storage=5Gi, used: persistentvolumeclaims=2,requests.storage=20Gi, limited: persistentvolumeclaims=2,requests.storage=20Gi
QUA   Job/nightly-1
QUA   Job/nightly-2
QUA   Job/nightly-3
CHẶN  Job/nightly-4
      Job nightly-4 bị chặn: exceeded quota: object-counts, requested: count/jobs.batch=1, used: count/jobs.batch=3, limited: count/jobs.batch=3

Mức dùng quota object-counts:
Quota          Resource                Used  Hard  Còn
object-counts  count/configmaps        6     6     0
object-counts  count/jobs.batch        3     3     0
object-counts  services.loadbalancers  0     0     0
object-counts  persistentvolumeclaims  2     2     0
object-counts  requests.storage        20Gi  20Gi  0</div>
<p>Reading the result: <code>services.loadbalancers: "0"</code> is how you forbid a whole object kind (this team may not ask for a LoadBalancer — the thing that costs money in the cloud); the third PVC is blocked on <em>two</em> keys at once (count and size); the fourth Job is blocked even though a Job is only a row in etcd. The message lists exactly the keys that were exceeded and not the ones with room left.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Resource quota</span><span class="lz-v"><code>requests.cpu</code>, <code>limits.memory</code>… — total CPU/RAM of live pods</span></div>
  <div class="lz-layer"><span class="lz-k">Storage quota</span><span class="lz-v"><code>requests.storage</code>, <code>persistentvolumeclaims</code> — size and number of PVCs</span></div>
  <div class="lz-layer"><span class="lz-k">Object-count quota</span><span class="lz-v"><code>count/jobs.batch</code>, <code>configmaps</code>, <code>services.loadbalancers</code>… — number of objects, protecting the control plane</span></div>
  <div class="lz-layer"><span class="lz-k">Scoped quota</span><span class="lz-v">counts only a group of pods (by PriorityClass, BestEffort…) — seen in lesson 7.4</span></div>
</div>
<div class="callout ok"><p><strong><code>pods</code> is not <code>count/pods</code>.</strong> By the source (<code>PodUsageFunc</code>), <code>pods</code> counts only non-terminal pods, while <code>count/pods</code> counts every pod still stored in etcd, including Completed/Failed ones not yet cleaned up. Finished Jobs left behind slowly fill <code>count/pods</code>.</p></div>
<h3>5. A pod is rejected: two reasons, two different messages</h3>
<p>This is the part you will meet most often at work. There are exactly two kinds of rejection, and telling them apart is half the lesson:</p>
<table><thead><tr><th>Reason</th><th>Condition</th><th>Message (shape per the source)</th></tr></thead><tbody>
<tr><td><strong>Missing declaration</strong></td><td>the quota has a cpu/memory key and <em>one container</em> does not declare the matching request/limit</td><td><code>failed quota: &lt;tên&gt;: must specify limits.cpu for: &lt;container&gt;; …</code></td></tr>
<tr><td><strong>Over the ceiling</strong></td><td>Used + what the new pod asks &gt; Hard (equal to Hard still passes)</td><td><code>exceeded quota: &lt;tên&gt;, requested: …, used: …, limited: …</code></td></tr>
</tbody></table>
<p>The "missing declaration" rule is very old: the source (<code>pkg/quota/v1/evaluator/core/pods.go</code>) still carries a comment saying this was "a mistake" — validation got coupled to counting — but it is kept for backward compatibility. Only the six cpu/memory keys (<code>cpu</code>, <code>memory</code>, <code>requests.*</code>, <code>limits.*</code>) force a declaration; for other resources (e.g. ephemeral-storage) a pod that does not declare is ignored by the quota, per the docs page.</p>
<p>The web team's four Deployments in <code>workloads-web.yaml</code> are applied in turn into the namespace with the quota above: <code>web</code> declares everything, <code>api</code> asks for 6 replicas (each requests 300m), <code>worker</code> forgot to declare anything, <code>report</code> declares only a <em>limit</em>. Run the simulation:</p>
<pre><code class="language-bash">node chay/cka-8-1-resource-quota/01-tu-choi.mjs</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1) — deterministic over the YAML, your machine prints exactly the same. The "FailedCreate (lời của mô phỏng)" wording is the simulation's own phrasing following the format in the source, not kubectl output.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: scope, init container, ReplicaSet/controller thật (thay bằng vòng lặp tạo từng pod), tính lại Used định kỳ.

Deployment web: replicas=2 → pod được tạo 2/2
Deployment api: replicas=6 → pod được tạo 5/6
  FailedCreate (lời của mô phỏng): pod api-6 bị chặn: exceeded quota: compute-resources, requested: limits.cpu=600m,requests.cpu=300m, used: limits.cpu=3800m,requests.cpu=1900m, limited: limits.cpu=4,requests.cpu=2
Deployment worker: replicas=1 → pod được tạo 0/1
  FailedCreate (lời của mô phỏng): pod worker-1 bị chặn: failed quota: compute-resources: must specify limits.cpu for: worker; limits.memory for: worker; requests.cpu for: worker; requests.memory for: worker
Deployment report: replicas=1 → pod được tạo 1/1

Mức dùng quota compute-resources sau 4 lần áp:
Quota              Resource         Used    Hard  Còn
compute-resources  pods             8       8     0
compute-resources  requests.cpu     2       2     0
compute-resources  requests.memory  1600Mi  3Gi   1472Mi
compute-resources  limits.cpu       3900m   4     100m
compute-resources  limits.memory    3136Mi  6Gi   3008Mi</div>
<p>Four things to read from the result:</p>
<ul>
<li><strong><code>api</code> gets 5/6.</strong> The Deployment is still "created successfully" — only the sixth pod is blocked. Both <code>requests.cpu</code> (1900m + 300m &gt; 2) and <code>limits.cpu</code> (3800m + 600m &gt; 4) are exceeded, so both keys are listed.</li>
<li><strong><code>worker</code> gets 0/1.</strong> It declares nothing ⇒ "missing declaration". The message lists four keys, alphabetically.</li>
<li><strong><code>report</code> gets 1/1 although it declares only a limit</strong>: the request becomes equal to the limit (100m, 64Mi), which satisfies the <code>requests.*</code> keys too. The reverse is not true: a quota with <code>limits.cpu</code> and a pod that declares only a request is blocked for "missing limits.cpu".</li>
<li><strong>Equal to the ceiling still passes.</strong> The <code>report</code> pod brings requests.cpu to exactly 2 / 2 — the check is "new ≤ Hard". From now on this namespace has room for no more pods.</li>
</ul>
<h3>6. Reading the usage: Used, Hard and who updates them</h3>
<p>Each ResourceQuota has two parts: <code>spec.hard</code> is what you declare, while <code>status.hard</code> and <code>status.used</code> are filled in by the system. Remember: right after creating a quota, <code>status</code> takes a moment to be filled in (a control-plane controller computes it — lesson 1.4); in that moment <code>kubectl describe</code> may be incomplete, and the allowance is only truly enforced once <code>status.hard</code> exists. Four ways to read it, from short to deep:</p>
<pre><code class="language-bash"># 1) the quotas of one namespace (quota is the short name of resourcequotas)
kubectl get quota -n team-web

# 2) the easiest Used / Hard table
kubectl describe quota compute-resources -n team-web

# 3) every quota in every namespace — the first thing to run on an unfamiliar cluster
kubectl get resourcequota -A

# 4) pull the exact numbers with jsonpath
kubectl get quota compute-resources -n team-web -o jsonpath='{.status.used}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> command 2 prints a three-column table <code>Resource</code>, <code>Used</code>, <code>Hard</code> (exactly like the example in the <em>Resource Quotas</em> page), one row per key of <code>spec.hard</code>; while the namespace has room, <code>Used</code> is 0 or below <code>Hard</code>. <strong>Done when</strong> you can name the key closest to full. Command 4 prints a JSON object with keys such as <code>requests.cpu</code>. (I do not paste a real table because the authoring machine has no cluster — the table in the simulation of section 5 is the simulation's, not kubectl's.)</p></div>
<p><em>An illustrative sample, <strong>built from the source code and the docs page format — NOT output that was run</strong> (the authoring machine has no cluster). The numbers come from the final state of the section 5 demo (the <code>compute-resources</code> quota of <code>team-web</code> with the <code>pods</code> and <code>requests.cpu</code> keys full); a real <code>describe</code> sorts the rows alphabetically and may print extra lines. How to read it: a row whose <code>Used</code> equals <code>Hard</code> is a blocking key — here <code>pods</code> and <code>requests.cpu</code>.</em></p>
<pre><code class="language-text">Name:       compute-resources
Namespace:  team-web
Resource         Used    Hard
--------         ----    ----
limits.cpu       3900m   4
limits.memory    3136Mi  6Gi
pods             8       8
requests.cpu     2       2
requests.memory  1600Mi  3Gi</code></pre>
<p>Two small tips. <code>kubectl describe namespace team-web</code> usually prints the namespace's quotas and LimitRange too — handy on your first day. And if the cluster has Prometheus, kube-state-metrics exports quota usage per namespace (check the metric name on your cluster; the <a href="/courses/observability-monitoring">observability-monitoring</a> course teaches the charts and alerts) — an alert for "Used is about to hit Hard" before your teammates meet a 403 is how companies do it.</p>
<h3>7. "The apply is green but there is no pod": two different walls</h3>
<p>The classic first-day-of-internship scene: a teammate says "I deployed but there is no pod". The docs page explains: creating a Deployment (or another workload object) <em>succeeds</em>, but the Deployment may not get all its pods. Why? A Deployment is just a row in etcd; the pods are created afterwards by the <strong>ReplicaSet controller</strong>, and it is <em>at pod creation</em> that the request passes the ResourceQuota station.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubectl apply</span><span class="lz-d">The Deployment is valid ⇒ stored in etcd ⇒ a green "created"</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Deployment controller</span><span class="lz-d">creates a ReplicaSet with the desired replica count</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">ReplicaSet controller</span><span class="lz-d">tries to create each Pod — it sends requests to the apiserver</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">ResourceQuota station</span><span class="lz-d">missing declaration or over the ceiling ⇒ 403 Forbidden</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">FailedCreate event</span><span class="lz-d">the refusal shows in <code>describe rs</code>; the Pod was never written to etcd</span></div>
</div>
<p>The practical conclusion: <strong>the error is not on the Deployment but on the ReplicaSet below it</strong>; you have to ask the right object. These are two walls, and "the pod does not come up" can be either one:</p>
<table><thead><tr><th></th><th>Front desk (quota / admission)</th><th>Room allocator (scheduler)</th></tr></thead><tbody>
<tr><td><strong>Does the Pod exist?</strong></td><td><strong>No</strong> — never written to etcd</td><td><strong>Yes</strong> — sitting there in Pending</td></tr>
<tr><td><strong>Where you see it</strong></td><td><code>kubectl describe rs</code> / namespace events: <code>FailedCreate</code>…<code>forbidden</code></td><td><code>kubectl describe pod</code>: a <code>FailedScheduling</code> event (lesson 7.1)</td></tr>
<tr><td><strong>Typical causes</strong></td><td>allowance exhausted; missing request/limit when the quota demands it</td><td>no node with room; a taint; an affinity rule</td></tr>
<tr><td><strong>The fix</strong></td><td>declare request/limit, raise the quota (with approval), clean up spare resources</td><td>add nodes, loosen constraints, lower requests</td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl get deploy,rs,pods -n &lt;ns&gt;</code></div><div class="lz-nsub">Does the Deployment show READY 5/6 or 0/1? Is the ReplicaSet DESIRED larger than CURRENT? Which Pods exist?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe rs &lt;name&gt; -n &lt;ns&gt;</code></div><div class="lz-nsub">At the end of Events: is there a <code>FailedCreate</code> line with <code>forbidden: exceeded quota</code> or <code>failed quota … must specify</code>?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe quota -n &lt;ns&gt;</code></div><div class="lz-nsub">Which key has Used = Hard? That is the blocking key.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Decide</div><div class="lz-nsub">declaration missing ⇒ fix the manifest; allowance used up ⇒ ask the quota owner, do not raise it yourself; a Pending pod (not FailedCreate) ⇒ move to the scheduler debugging tree</div></div></div>
</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get deploy</code> shows a READY column lower than the desired replicas (e.g. 5/6 or 0/1) with <em>no</em> matching Pending pod; <code>kubectl describe rs</code> has a Warning event with reason <code>FailedCreate</code>, whose message contains the word <code>forbidden</code> and the quota name. <strong>Done when</strong> you can read the quota name and the exceeded key from a single <code>describe rs</code>.</p></div>
<p><em>An illustrative sample, <strong>built from the source code (the admission message strings) — NOT output that was run</strong>. This is the tail of <code>kubectl describe rs</code>; the pod name (<code>api-5d8f7c9b6-x7k2p</code>), the event age and the spacing may differ on your cluster, and the numbers come from the section 5 demo. The two lines match the two walls: wall 1 (over the ceiling: <code>exceeded quota</code>, with <code>requested</code> / <code>used</code> / <code>limited</code> and <em>only the exceeded keys</em>) and wall 2 (missing declaration: <code>failed quota … must specify</code>).</em></p>
<pre><code class="language-text">Events:
  Type     Reason        Age  From                   Message
  ----     ------        ---  ----                   -------
  Warning  FailedCreate  3s   replicaset-controller  Error creating: pods "api-5d8f7c9b6-x7k2p" is forbidden: exceeded quota: compute-resources, requested: limits.cpu=600m,requests.cpu=300m, used: limits.cpu=3800m,requests.cpu=1900m, limited: limits.cpu=4,requests.cpu=2
  Warning  FailedCreate  2s   replicaset-controller  Error creating: pods "worker-6c7d8b9f4-abcde" is forbidden: failed quota: compute-resources: must specify limits.cpu for: worker; limits.memory for: worker; requests.cpu for: worker; requests.memory for: worker</code></pre>
<h3>8. A quota is a ceiling, not a reservation: passing the quota does not mean a node exists</h3>
<p>The docs page says it outright: a ResourceQuota is <em>independent of the cluster capacity</em>, expressed in absolute units — adding nodes does not automatically let each namespace use more. Conversely, the sum of the teams' quotas is allowed to exceed capacity; then "there may be contention for resources, handled on a first-come-first-served basis". It means a pod the quota let through can still be <strong>Pending</strong> because the scheduler finds no node. Simulation: two nodes of 2 CPU and 3Gi each, two teams each with a 3 CPU and 3Gi quota — total CPU 6 &gt; 4 is oversold, while total memory 6Gi = 6Gi is an exact fit, so only CPU is oversold (the arrow in the output is attached to CPU only):</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1). The node capacity (allocatable 2 CPU, 3Gi) is an assumption of the lesson — on a real cluster see <code>kubectl describe node</code>. The node-choice rule is a simplification, not the real scheduler.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: taint/affinity/chấm điểm của scheduler thật (xem bài 7.1). Luật chọn node của mô phỏng: node còn nhiều CPU request trống nhất; chỉ xét request CPU + bộ nhớ.

Sức chứa 2 node (allocatable): cpu 4, memory 6Gi
Tổng quota hai đội (requests, đội web áp trước):
  cpu    6  ← lớn hơn sức chứa: bán quá
  memory 6Gi  = bằng sức chứa: vừa khít, chưa bán quá
  → quota cho phép bán quá CPU, không bảo đảm chỗ

team-web: qua quota 5 pod → scheduler xếp được 5, Pending 0
team-iot: qua quota 5 pod → scheduler xếp được 1, Pending 4

w1: request CPU đã đặt 1800m / 2
w2: request CPU đã đặt 1800m / 2

Ví dụ chia sức chứa trong trang tài liệu (cụm 32 GiB RAM, 16 core): đội A 20 GiB + 10 core, đội B 10 GiB + 4 core, dự phòng 2 GiB + 2 core
  RAM: 20 + 10 + 2 = 32 GiB  |  CPU: 10 + 4 + 2 = 16 core  → cộng đúng bằng sức chứa, nên không bị "bán quá"</div>
<p>The web team comes first and takes 5 slots; the IoT team passes the quota with all 5 pods but only 1 pod has room — the other 4 are Pending, <em>with no error on the quota side at all</em>. The right way to think: the quota answers "how much is this team <em>allowed</em> to use at most?"; the scheduler answers "where is there <em>room</em>?". The docs example (a cluster of 32 GiB RAM and 16 cores) splits exactly 20+10+2 and 10+4+2 — a split that <em>does not oversell</em>; a split like LabFlow above is a <em>deliberate oversell</em> and you must accept its consequences.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "The quota has plenty left, why is the pod still Pending?"</strong> Pending means the pod <em>already exists</em>, so it already passed the quota. What to do is <code>kubectl describe pod</code> and read <code>FailedScheduling</code> (lesson 7.1), not edit the quota. Conversely, when the quota is full the pod never shows up, so do not look for it in the Pending list.</p></div>
<h3>9. Three traps: units, retroactivity and who may edit a quota</h3>
<p>The unit trap can be measured by machine. The same number of bytes has many spellings, and an upper- or lower-case suffix means something entirely different:</p>
<div class="out">CPU — 1 CPU = 1000m (mili-CPU)
  0.5    = 0.5 CPU = 500m
  500m   = 0.5 CPU = 500m
  1      = 1 CPU = 1000m
  1000m  = 1 CPU = 1000m
  2.5    = 2.5 CPU = 2500m
  100m   = 0.1 CPU = 100m

Bộ nhớ — cùng một số byte, nhiều cách viết (ví dụ của trang tài liệu)
  128974848      = 128974848 byte
  129e6          = 129000000 byte
  129M           = 129000000 byte
  128974848000m  = 128974848 byte
  123Mi          = 128974848 byte

Bẫy hậu tố:
  1G  = 1000000000 byte
  1Gi = 1073741824 byte  (lớn hơn 1G khoảng 7.37%)
  memory: 400m = 0.4 byte  ← chữ m viết thường nghĩa là MILI, không phải mebibyte
  in lại 3Gi → "3Gi", 1536Mi → "1536Mi"</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>memory: 400m</code> is almost half a byte, and <code>1G</code> is not <code>1Gi</code></strong> The docs page warns exactly here: lower-case <code>m</code> is <em>milli</em> (0.4 byte), <code>M</code> is megabyte, <code>Mi</code> is mebibyte. Writing <code>400m</code> instead of <code>400Mi</code> hands the quota a meaningless number. A safe habit: CPU in <code>m</code>, memory only in <code>Mi</code>/<code>Gi</code>, and write the allowance in the same unit family as the requests/limits so a hand sum does not drift (<code>1Gi</code> is about 7.37% larger than <code>1G</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — lowering a quota and expecting pods to be cleaned up</strong> A quota is not retroactive: running pods keep running. What changes is <em>new pods</em> — including a replacement when an old pod dies. Lower the ceiling below current usage and each time a pod dies, the ReplicaSet cannot recreate it until Used drops under the ceiling. To really shrink, you must <em>actively</em> scale down or delete the workload.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — letting the tenant edit its own quota</strong> The docs page advises: administrators should restrict who may update/delete a ResourceQuota, for example with a ValidatingAdmissionPolicy — if every team can <code>kubectl edit quota</code> itself, the quota is only a suggestion. Kubernetes' built-in <code>admin</code> role does not allow writing resource quota (the RBAC page), but a hand-written Role with <code>verbs: ["*"]</code> does. Check with <code>kubectl auth can-i update resourcequota -n team-web --as=&lt;user&gt;</code> (that person must get <code>no</code>). Detailed authorization: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 — RBAC from the admin side</a>.</p></div>
<h3>10. Reading the simulation's code: the whole rule fits in about 15 lines</h3>
<p>To know what the simulation keeps and drops, here is its core function (comments removed). It does what <code>CheckRequest</code> in the Kubernetes source does: for each quota, consider only the keys present in <code>hard</code>; if <code>Used + request &gt; Hard</code> on any key, reject and list <em>only the exceeded keys</em>; commit the usage only when every quota passes.</p>
<pre><code class="language-javascript">  charge(label, delta) {
    const commits = [];
    for (const q of this.quotas) {
      const req = Object.fromEntries(Object.keys(q.hard).filter((k) =&gt; k in delta).map((k) =&gt; [k, delta[k]]));
      if (!Object.keys(req).length) continue;
      const bad = Object.keys(req).filter((k) =&gt; q.used[k] + req[k] &gt; q.hard[k]);
      if (bad.length) {
        const pick = (src) =&gt; Object.fromEntries(bad.map((k) =&gt; [k, src[k]]));
        return { ok: false, msg: &#96;&#36;{label} bị chặn: exceeded quota: &#36;{q.name}, requested: &#36;{pretty(pick(req))}, used: &#36;{pretty(pick(q.used))}, limited: &#36;{pretty(pick(q.hard))}&#96; };
      }
      commits.push([q, req]);
    }
    for (const [q, req] of commits) for (const k of Object.keys(req)) q.used[k] += req[k];
    return { ok: true };
  }</code></pre>
<p><strong>The simulation does NOT do:</strong> scopes (<code>scopeSelector</code>), init containers and pod overhead, real ReplicaSets/controllers, concurrent requests (the real apiserver increases Used atomically), and the controller's periodic recomputation of Used. Treat it as a calculator for reasoning — the final word always belongs to a real cluster.</p>
<h3>11. Run it step by step on your cluster</h3>
<p>You need the cluster built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — the lab setup</a> (three kubeadm VMs or kind). Every command below is the "you type it on your own cluster" kind; I paste no result tables because the authoring machine has no cluster.</p>
<pre><code class="language-bash"># A. namespace + quota (a small allowance so the ceiling is easy to hit)
kubectl create namespace team-web
kubectl create quota compute-resources -n team-web &#92;
  --hard=pods=4,requests.cpu=1,requests.memory=1Gi,limits.cpu=2,limits.memory=2Gi
kubectl describe quota compute-resources -n team-web

# B. a Deployment that declares NO resources → no pods appear
kubectl create deployment web -n team-web --image=nginx:1.27 --replicas=3
kubectl get deploy,rs,pods -n team-web
kubectl describe rs -n team-web

# C. declare request/limit (kubectl set resources edits the pod template ⇒ a new ReplicaSet)
kubectl set resources deployment web -n team-web &#92;
  --requests=cpu=250m,memory=128Mi --limits=cpu=500m,memory=256Mi
kubectl get pods -n team-web
kubectl describe quota compute-resources -n team-web

# D. ask for more than the ceiling
kubectl scale deployment web -n team-web --replicas=6
kubectl get deploy -n team-web
kubectl describe rs -n team-web

# E. clean up
kubectl delete namespace team-web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <strong>Step B:</strong> <code>get deploy</code> shows 0 ready pods; the pod list is empty (or without new pods); <code>describe rs</code> has a Warning event <code>FailedCreate</code> whose message starts with <code>failed quota: compute-resources: must specify</code> and names the container <code>nginx</code>. <strong>Step C:</strong> three pods are created; <code>describe quota</code> shows <code>requests.cpu</code> Used = 750m (3 × 250m), <code>requests.memory</code> = 384Mi, <code>pods</code> = 3. <strong>Step D:</strong> only 4 pods are created (the <code>pods</code> key hits 4/4) and the Deployment never reaches 6; <code>describe rs</code> has <code>exceeded quota: compute-resources</code>, listing the exceeded keys (at least <code>pods</code>). <strong>Done when</strong> you predicted before step D by <em>how many</em> keys the fifth pod would be blocked, then compared.</p></div>
<p>The lesson's own YAML files were checked too: js-yaml re-reads all of them (demo 07), and the real kubectl client generated the quota manifests of sections 3–4 (demo 05). Next is the output of demo 07:</p>
<div class="out">de-luyen-deploy-sua.yaml (1 tài liệu)
  Deployment: web
de-luyen-deploy.yaml (1 tài liệu)
  Deployment: web
de-luyen-quota-sau.yaml (1 tài liệu)
  ResourceQuota: ql-demo/ql
de-luyen-quota.yaml (1 tài liệu)
  ResourceQuota: ql-demo/ql
nodes.yaml (2 tài liệu)
  Node: w1, w2
ns-teams.yaml (2 tài liệu)
  Namespace: team-web, team-iot
objects-team-web.yaml (16 tài liệu)
  ConfigMap: team-web/ci-run-1, team-web/ci-run-2, team-web/ci-run-3, … (7)
  Service: team-web/api, team-web/api-public
  PersistentVolumeClaim: team-web/pvc-a, team-web/pvc-b, team-web/pvc-c
  Job: team-web/nightly-1, team-web/nightly-2, team-web/nightly-3, team-web/nightly-4
quota-capacity.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources, team-iot/compute-resources
quota-team-web.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources, team-web/object-counts
workloads-capacity.yaml (2 tài liệu)
  Deployment: team-web/api, team-iot/ingest
workloads-web.yaml (4 tài liệu)
  Deployment: team-web/web, team-web/api, team-web/worker, team-web/report

Tổng: 34 tài liệu YAML đọc được</div>
<h3>12. The attacker's corner and incidents: what a quota stops and what it does not</h3>
<p>The Kubernetes docs page itself names three scenarios the count quota is designed to stop, and they are also the three you meet in real life:</p>
<ul>
<li><strong>A badly configured CronJob</strong> that creates too many Jobs in one namespace — the docs page says outright it can lead to <em>denial of service</em>. Defence: <code>count/jobs.batch</code> and <code>count/pods</code>.</li>
<li><strong>Too many Secrets</strong> (or ConfigMaps) — the docs page warns that too many Secrets can keep servers and controllers from starting. Defence: <code>count/secrets</code>, <code>count/configmaps</code>.</li>
<li><strong>Countless tiny pods</strong> exhausting the cluster's supply of pod IPs — again the docs page's own words when it explains the <code>pods</code> key. Defence: <code>pods</code> per namespace.</li>
</ul>
<p>The attacker's corner: suppose a CI token of the web team leaks. Without quotas, whoever holds it can create crypto-mining pods or tens of thousands of ConfigMaps to bloat etcd. With quotas the damage is <em>capped at that team's allowance</em> — but a quota <strong>does not detect</strong> bad behaviour: they still use up the team's share, and the other teams are only protected from being squeezed. To see it early you need usage alerts (section 14) and audit logs (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>). A quota also does <em>not</em> limit the rate of API calls; that is the job of another apiserver mechanism.</p>
<p>About named incidents: the <strong>k8s.af</strong> catalogue collects real Kubernetes failure stories from many companies; this lesson does <em>not</em> quote any specific incident from it because I did not check each page — open the catalogue and filter for stories about CPU/memory or many teams sharing a cluster and read them in full. What I am sure of and can source are the scenarios the Kubernetes docs page itself states above.</p>
<h3>13. How cuongthai.com handles this today — and when a quota becomes worth it</h3>
<p>cuongthai.com is a single 6 GB RAM VPS running Docker Compose, with <strong>no namespaces and no quotas</strong>. Yet the "one thing eats everyone else's share" phenomenon happened there: building on the VPS itself was once killed by the operating system for lack of RAM (exit code 137) when builds ran in parallel, and the build cache once swelled to 7.6 GB on the very disk holding PostgreSQL (cuongthai.com's own operations notes). Read more about code 137 in lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">deploy-vps 8.1</a>.</p>
<p>cuongthai.com's answer was to <em>move the heavy job to another machine</em>: the Docker image is built on a home machine and the VPS only pulls it. For one person and one VPS that is the right and cheap answer. A multi-team cluster differs: every team shares the nodes, there is <em>no "other machine"</em> to move to — so you need a per-namespace ceiling. If you only need to cap each container on one host, Compose also has memory/CPU limits per service (see lesson <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">docker 2.5</a>), but it has no notion of a "team's total allowance".</p>
<div class="callout ok"><p><strong>When a quota is worth it:</strong> two or more teams (or dev/staging/prod environments) share a cluster; CI runs jobs inside the cluster; an outsourcing project splits a cluster among several modules/groups; or you do not yet trust every workload to declare its request/limit. <strong>When it is not needed yet:</strong> a cluster for exactly one team, or one VPS + Compose like cuongthai.com — then limiting each container and watching RAM/disk is enough.</p></div>
<h3>14. How companies do it</h3>
<ul>
<li><strong>One namespace = one team or one environment, and the quota travels with the namespace.</strong> The Namespace + ResourceQuota (+ LimitRange in lesson 8.2, a default-deny NetworkPolicy in lesson 8.3) are created together from a bootstrap kept in Git (Kustomize or Helm). A quota change goes through a pull request / change request, never a hand <code>kubectl edit</code>.</li>
<li><strong>Quota numbers have a basis.</strong> Built on real usage (Prometheus, <code>kubectl top</code>) and agreement with the team, leaving a reserve like the docs example. Whether to <em>oversell or not</em> (total quota versus capacity) is the administrator's decision, written down.</li>
<li><strong>An alert before developers meet a 403.</strong> Alert when Used/Hard on an important key crosses a threshold the team sets; the process to request more quota has an approver. A cluster with Prometheus uses the quota metrics of kube-state-metrics.</li>
<li><strong>Narrow rights to edit quotas.</strong> Only the platform team can edit a ResourceQuota; application teams cannot (section 9). There is a recorded emergency path when a quick raise is needed.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but namespaces, quotas, LimitRanges and splitting the cluster among teams remain the job of your platform team.</li>
</ul>
<div class="note-ct"><p><strong>How an intern DevOps meets this in week one on a project:</strong> a ticket "I deployed but there are no pods" or "I get an <code>exceeded quota</code> error". Your job: <code>describe rs</code> → <code>describe quota</code> → note on the ticket which key is full and who uses the most; do <em>not</em> raise the quota yourself — ask the owner. On a customer self-hosted project, that is how an intern is useful without breaking anything.</p></div>
<h3>15. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "What is a ResourceQuota, and how does it differ from a LimitRange?"</strong></p>
<ul>
<li><em>Model answer:</em> A ResourceQuota sets a <em>total</em> ceiling for the whole namespace (CPU, memory, object counts); beyond it the apiserver answers 403. A LimitRange (lesson 8.2) sets defaults and min/max for <em>each container/pod</em>.</li>
<li><em>Follow-up:</em> why do the two so often come together? — because the quota demands every container declare request/limit, and a LimitRange fills in values when developers forget.</li>
<li><em>Common mistake:</em> saying the quota "limits the resources of each pod".</li>
</ul>
<p><strong>Fresher level — "A Deployment applied fine but there are no pods. What do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>get deploy,rs,pods</code>; see the ReplicaSet wants more than it has; <code>describe rs</code> and read <code>FailedCreate</code>; if it is <code>exceeded quota</code> or <code>must specify</code>, <code>describe quota</code> to see which key is full.</li>
<li><em>Follow-up:</em> why did <code>kubectl apply</code> report no error? — the Deployment is valid; the pods are created later by the ReplicaSet, and admission blocks at pod creation.</li>
<li><em>Common mistake:</em> hunting in container logs or the scheduler — the pod never existed.</li>
</ul>
<p><strong>1–2 years level — "The quota has <code>requests.cpu</code>; the pod declares only a limit. Allowed? And a quota with <code>limits.cpu</code> where the pod declares only a request?"</strong></p>
<ul>
<li><em>Model answer:</em> the first is allowed — the request takes the limit's value (page <em>Resource Management for Pods and Containers</em>). The second is blocked with "must specify limits.cpu" because a limit is not derived from a request.</li>
<li><em>Follow-up:</em> how would you verify? — try it on a cluster or read <code>PodUsageFunc</code>/<code>Constraints</code>; a LimitRange can fill defaults for you.</li>
<li><em>Common mistake:</em> believing you must always declare both.</li>
</ul>
<p><strong>3+ years level — "Design quotas for a ten-team cluster: how to split, oversell or not, how to monitor, who may edit?"</strong></p>
<ul>
<li><em>Model answer:</em> a quota is independent of capacity so you balance it yourself; keep a reserve; if you oversell, accept "first come first served" contention and add PriorityClass + per-class quotas; add count quotas to protect etcd; alert when Used nears Hard; only the platform team edits quotas; adding nodes does not raise quotas, so have a review process.</li>
<li><em>Follow-up:</em> when you oversell, whose fault is a Pending pod? — not the quota's; it is a consequence of the decision to oversell.</li>
<li><em>Common mistake:</em> treating a quota as a reservation that guarantees resources.</li>
</ul>
<h3>16. A CKA-style task (a practice task written for this lesson, not a leaked exam)</h3>
<div class="callout warn"><p><strong>Suggested time: 8 minutes.</strong> (1) Create namespace <code>ql-demo</code>. (2) In it create a ResourceQuota <code>ql</code>: pods=3, requests.cpu=1, requests.memory=1Gi, limits.cpu=2, limits.memory=2Gi. (3) Create a Deployment <code>web</code> (image <code>nginx:1.27</code>, 4 replicas) in <code>ql-demo</code>. (4) Find why no pod exists and fix it so pods run. (5) In the end all 4 pods must exist; you may change <em>exactly one number</em> in the quota.</p></div>
<p><strong>Solution, command by command</strong> (imperative — faster than writing YAML in an exam):</p>
<pre><code class="language-bash">kubectl create namespace ql-demo
kubectl create quota ql -n ql-demo --hard=pods=3,requests.cpu=1,requests.memory=1Gi,limits.cpu=2,limits.memory=2Gi
kubectl create deployment web -n ql-demo --image=nginx:1.27 --replicas=4

# (4) find the cause: the pods do not exist → ask the ReplicaSet
kubectl get deploy,rs,pods -n ql-demo
kubectl describe rs -n ql-demo
# a "must specify …" error → declare request/limit on the container (kubectl set resources)
kubectl set resources deployment web -n ql-demo &#92;
  --requests=cpu=200m,memory=128Mi --limits=cpu=400m,memory=256Mi
kubectl get pods -n ql-demo

# (5) only 3/4 because pods=3 → change exactly ONE number
kubectl patch quota ql -n ql-demo -p '{"spec":{"hard":{"pods":"4"}}}'
kubectl get pods -n ql-demo
kubectl describe quota ql -n ql-demo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after creating the Deployment the pod list is empty and <code>describe rs</code> shows <code>FailedCreate</code> with <code>must specify</code>. After <code>set resources</code>, 3 pods appear and the fourth is blocked on the <code>pods</code> key (3/3). After the <code>patch</code> the fourth pod appears — the controller retries after a while; for immediacy run <code>kubectl rollout restart deployment web -n ql-demo</code>. <strong>Done when</strong> <code>get pods</code> lists 4 pods and <code>describe quota</code> shows <code>pods</code> 4/4.</p></div>
<p>To be sure the reasoning holds even without a cluster, I had the simulation replay exactly these three steps from the YAML files (the Deployment generated by <code>kubectl create deployment --dry-run=client</code>, the version with resources by <code>kubectl set resources --local</code>, both real commands in demo 05):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: ReplicaSet/controller thật. "Thử lại" ở bước 3 do mô phỏng tự gọi, ngoài đời controller thử lại sau một lúc.

Bước 1 — Deployment web chưa khai request/limit: 0/4 pod được tạo
  pod web-1 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-2 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-3 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-4 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
Bước 2 — sau kubectl set resources (200m/128Mi, giới hạn 400m/256Mi): 3/4 pod được tạo
  pod web-4 bị chặn: exceeded quota: ql, requested: pods=1, used: pods=3, limited: pods=3
Bước 3 — sau khi nâng quota pods lên 4: pod web-4 được tạo (tổng 4/4)

Mức dùng quota ql sau bước 3:
Quota  Resource         Used   Hard  Còn
ql     pods             4      4     0
ql     requests.cpu     800m   1     200m
ql     requests.memory  512Mi  1Gi   512Mi
ql     limits.cpu       1600m  2     400m
ql     limits.memory    1Gi    2Gi   1Gi</div>
<p>Two exam tips: <code>kubectl create quota</code> and <code>kubectl set resources</code> save many minutes compared with writing YAML; and always <code>describe rs</code> before suspecting the scheduler.</p>
<div class="note-ct"><p><strong>The LabFlow project — a preview of Milestone 8.</strong> Chapter 8 builds "a standard namespace for two teams". This lesson gives the first brick: <code>team-web</code> and <code>team-iot</code> (names used in this lesson; the lab lesson 8.5 will fix the final names), each namespace with a <code>compute-resources</code> quota and an <code>object-counts</code> quota. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a> adds defaults; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3 — multi-tenancy patterns</a> joins quotas, a default-deny NetworkPolicy and RBAC; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4 — scaling the cluster</a> answers "what happens to quotas when I add a node".</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your cluster, run steps A–B of section 11; copy the sentence containing <code>must specify</code> from <code>kubectl describe rs</code> into your notes.</li>
<li>Run step C. From <code>kubectl describe quota</code> note Used for <code>requests.cpu</code>, <code>requests.memory</code> and <code>pods</code>; recompute by hand (3 × 250m…) and see if it matches.</li>
<li><strong>Predict first, then run step D:</strong> by how many keys will the 5th pod be blocked? Write the prediction on paper, then compare with <code>describe rs</code>.</li>
<li>Lower the quota: <code>kubectl patch quota compute-resources -n team-web -p '{"spec":{"hard":{"pods":"2"}}}'</code> (while 4 pods run). Predict: are the running pods deleted? If you delete one pod by hand, does it come back? Run it and explain with the sentence "a quota is not retroactive".</li>
<li>Run <code>kubectl auth can-i update resourcequota -n team-web --as=someone</code> and say whether that person should have this right.</li>
</ol><p><strong>Done when:</strong> you copied the <code>must specify</code> sentence, your hand-computed Used matches <code>describe quota</code>, the predictions in steps 3 and 4 match the results (or you can explain the mismatch), and you cleaned up with <code>kubectl delete namespace team-web</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ResourceQuota</span><span class="v">an object that sets a total ceiling for one namespace</span></div>
  <div class="kv"><span class="k">hard / used</span><span class="v">two tables in status: the declared ceiling and the current usage</span></div>
  <div class="kv"><span class="k">request / limit</span><span class="v">what a container asks for and the most it may use</span></div>
  <div class="kv"><span class="k">admission</span><span class="v">the apiserver step after authorization; where the quota blocks</span></div>
  <div class="kv"><span class="k">count/&lt;resource&gt;.&lt;group&gt;</span><span class="v">the quota syntax counting objects of one kind</span></div>
  <div class="kv"><span class="k">extended resource</span><span class="v">e.g. <code>nvidia.com/gpu</code>; a quota accepts only the <code>requests.</code> prefix</span></div>
  <div class="kv"><span class="k">non-terminal pod</span><span class="v">a pod whose phase is not Failed/Succeeded; only these count toward <code>pods</code></span></div>
  <div class="kv"><span class="k">403 Forbidden</span><span class="v">the HTTP code the apiserver returns when a quota or authorization refuses</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A ResourceQuota sets a total ceiling for one namespace, enforced at admission; beyond it the apiserver answers 403 and the pod is <em>never written</em> to etcd.</li>
<li>There are three key families: resources (CPU/memory/GPU), storage, and <code>count/…</code> counting objects to protect the control plane.</li>
<li>Two kinds of rejection: <code>must specify</code> (a missing request/limit when the quota demands it) and <code>exceeded quota</code> (Used + new &gt; Hard; equal still passes).</li>
<li>A "green" Deployment with no pods: ask the ReplicaSet (<code>describe rs</code>), then <code>describe quota</code>; Pending is the scheduler's business, not the quota's.</li>
<li>A quota is a ceiling, not a reservation, independent of cluster capacity, and not retroactive.</li>
<li>Keep the right to edit quotas narrow, set Used/Hard alerts, and record quota changes in Git.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas — kubernetes.io</span><span class="lc-sub">The official page: keys in hard, scopes, the count/… syntax, usage, and quota vs capacity. Read alongside sections 3–8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/manage-resources/quota-memory-cpu-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Walkthrough: configure memory and CPU quotas for a namespace</span><span class="lc-sub">The official step-by-step task, with an example <code>exceeded quota</code> message.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource management for Pods and containers</span><span class="lc-sub">CPU/memory units, requests and limits, and the warning about <code>400m</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">Pre-read for lesson 8.2: defaults when developers forget request/limit.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Multi-tenancy</span><span class="lc-sub">The bigger picture of many teams sharing a cluster — leading to lesson 8.3.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents from many companies; filter the ones about resources yourself.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Next: 8.2 — LimitRange</span><span class="lc-sub">Defaults and bounds for every container — the other half of the quota story.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Already learned: 7.4 — PriorityClass</span><span class="lc-sub">Quota per priority class, and who yields when the cluster is full.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Tài nguyên và hạn mức</span>
<h2>ResourceQuota là hạn mức điện nước của mỗi hộ: một đội không được ăn hết cụm của mọi đội — và pod bị chặn ngay ở quầy lễ tân, trước cả khi scheduler biết nó tồn tại</h2>
<p class="lead">Cụm dùng chung có hai đội, một đội lỡ tay tạo hàng trăm pod là đội kia hết chỗ. Bài này dạy cách quản trị viên đặt <em>trần</em> cho từng namespace: trần CPU và bộ nhớ, trần số lượng đối tượng (ConfigMap, Job, PVC…). Học xong bạn viết được ResourceQuota, đoán đúng pod nào bị chặn và vì sao (thiếu request hay vượt trần), đọc được mức đã dùng bằng <code>kubectl describe quota</code>, và phân biệt "pod không tồn tại" (quota) với "pod Pending" (scheduler).</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-8-1-resource-quota/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-8-1-resource-quota/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại request và limit — vừa đủ để dùng bài này</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a>: mọi yêu cầu đi qua xác thực → phân quyền → admission rồi mới tới etcd; ResourceQuota là <em>một trạm admission</em> trong chuỗi đó. Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">linux-bash 14.1 — cgroups</a>: giới hạn bộ nhớ/CPU của container thực chất do cgroup của nhân Linux thi hành. Còn request/limit/OOMKilled nhìn từ phía lập trình viên: khoá <a href="/courses/kubernetes">kubernetes</a> sẽ học kỹ ở bài 6.2 (đang soạn) — dưới đây là đoạn đủ dùng.</p></div>
<p>Mỗi container khai hai con số cho CPU và bộ nhớ:</p>
<table><thead><tr><th>Con số</th><th>Ý nghĩa</th><th>Ai đọc nó</th></tr></thead><tbody>
<tr><td><strong>request</strong> (đặt chỗ)</td><td>lượng tối thiểu container cần — "tôi xin ngần này"</td><td>scheduler (chọn node đủ chỗ, bài 7.1) và <strong>quota</strong></td></tr>
<tr><td><strong>limit</strong> (trần)</td><td>mức tối đa container được dùng — vượt thì bị bóp CPU hoặc bị giết vì hết bộ nhớ</td><td>kubelet + cgroup của nhân, và <strong>quota</strong></td></tr>
</tbody></table>
<p>Đơn vị: <strong>1 CPU = 1000m</strong> (mili-CPU), nên <code>500m</code> là nửa nhân. Bộ nhớ tính bằng byte, thường viết <code>Mi</code>/<code>Gi</code> (luỹ thừa 2). Hai bẫy đơn vị nằm ở mục 9.</p>
<p>Một quy tắc nhỏ sẽ cứu bạn ở mục 5: nếu container khai <em>limit</em> mà không khai <em>request</em>, Kubernetes sao chép limit thành request (trang <em>Resource Management for Pods and Containers</em>, nếu không có cơ chế admission nào đặt request mặc định).</p>
<p>Liên tưởng xuyên bài: toà nhà có nhiều hộ. <strong>Request</strong> là phần điện nước hộ đăng ký, <strong>limit</strong> là cầu dao ngắt khi vượt, còn <strong>ResourceQuota</strong> là hạn mức <em>tổng</em> mà ban quản lý cấp cho cả hộ: dù mỗi thiết bị trong nhà đều hợp lệ, cộng lại vượt hạn mức thì lễ tân không cho lắp thêm.</p>
<h3>2. ResourceQuota là gì, và nó nằm ở đâu trên đường đi của request</h3>
<p><strong>ResourceQuota</strong> (hạn mức tài nguyên) là một đối tượng nằm <em>trong một namespace</em>. Nó khai một bảng <code>spec.hard</code>: "tổng ở namespace này không được vượt quá…". Hạn mức được kiểm <em>ở pha admission</em> khi bạn tạo hoặc sửa đối tượng: vi phạm thì apiserver trả <strong>HTTP 403 Forbidden</strong> kèm lời giải thích (trang <em>Resource Quotas</em>). Quota chỉ có hiệu lực ở namespace có đối tượng ResourceQuota, và plugin admission <code>ResourceQuota</code> phải bật (nhiều bản phân phối bật sẵn).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">Bạn là ai? (chứng chỉ, token)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền</span><span class="lz-d">RBAC: bạn được tạo pod ở namespace này không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Admission — sửa</span><span class="lz-d">LimitRanger điền giá trị mặc định (bài 8.2), webhook sửa đối tượng</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Admission — kiểm</span><span class="lz-d">chính sách và webhook kiểm tra hợp lệ</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">ResourceQuota</span><span class="lz-d">cộng mức dùng mới vào Used; vượt Hard thì 403</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi vào etcd</span><span class="lz-d">chỉ tới đây khi mọi trạm trước đều cho qua</span></div>
</div>
<p>Vị trí của trạm quota là có chủ ý: trong mã nguồn Kubernetes, danh sách plugin admission có ghi chú rằng webhook, ResourceQuota và các plugin từ chối "phải nằm ở cuối" (tệp <code>pkg/kubeapiserver/options/plugins.go</code>, nhánh master, tôi đọc ngày 10/12/2026). Lý do hợp lý — suy luận của bài, không phải câu trích dẫn — là quota nên đếm đối tượng <em>sau khi</em> mọi trạm khác đã sửa xong và đã cho qua, để không cộng nhầm một yêu cầu rồi bị trạm sau từ chối.</p>
<div class="callout warn"><p><strong>Quota không hồi tố.</strong> Trang tài liệu ghi rõ: tranh chấp tài nguyên và việc đổi quota đều <em>không ảnh hưởng tới tài nguyên đã tạo</em>. Hạ quota xuống dưới mức đang dùng thì pod đang chạy vẫn chạy; chỉ yêu cầu <em>mới</em> bị chặn.</p></div>
<h3>3. Quota theo tài nguyên: CPU, bộ nhớ, ổ đĩa, GPU</h3>
<p>Đây là quota của đội web ở dự án LabFlow — tệp <code>quota-team-web.yaml</code>, mục <code>compute-resources</code> (chạy được bằng <code>kubectl apply -f</code>; ở máy soạn tôi chỉ đọc lại bằng js-yaml, xem demo 07):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-resources
  namespace: team-web
spec:
  hard:
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
    limits.cpu: "4"
    limits.memory: 6Gi</code></pre>
<p>Các khoá hay dùng (trang <em>Resource Quotas</em>, bản 1.37):</p>
<table><thead><tr><th>Khoá trong <code>hard</code></th><th>Đếm cái gì</th></tr></thead><tbody>
<tr><td><code>requests.cpu</code>, <code>requests.memory</code></td><td>tổng request của các pod <em>chưa kết thúc</em> trong namespace. <code>cpu</code> và <code>memory</code> viết trần là bí danh của hai khoá này</td></tr>
<tr><td><code>limits.cpu</code>, <code>limits.memory</code></td><td>tổng limit của các pod chưa kết thúc</td></tr>
<tr><td><code>pods</code></td><td>số pod chưa kết thúc (phase khác Failed/Succeeded)</td></tr>
<tr><td><code>requests.storage</code>, <code>persistentvolumeclaims</code></td><td>tổng dung lượng xin trong các PVC, và số PVC</td></tr>
<tr><td><code>&lt;tên-storageclass&gt;.storageclass.storage.k8s.io/requests.storage</code></td><td>như trên nhưng riêng một StorageClass (bài 9.1)</td></tr>
<tr><td><code>requests.nvidia.com/gpu</code></td><td>tài nguyên mở rộng (extended resource): chỉ được dùng tiền tố <code>requests.</code>, vì loại này không cho overcommit</td></tr>
</tbody></table>
<p>Liên hệ chương 7: bài 7.2 dựng "node GPU giả" bằng taint; ngoài đời, số GPU của một đội được cap đúng bằng khoá <code>requests.nvidia.com/gpu: 4</code> như trong trang tài liệu. Bài 7.4 đã cho bạn xem quota <em>theo PriorityClass</em> (dùng <code>scopeSelector</code>) để cấm đội thường dùng lớp ưu tiên cao — đó là một "scope" của quota; các scope khác (<code>BestEffort</code>, <code>Terminating</code>, <code>NotTerminating</code>…) nằm trong trang tài liệu, bài này không đi sâu.</p>
<p>Đọc thêm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4 — PriorityClass và chiếm chỗ</a> (quota theo lớp ưu tiên), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2 — taint và toleration</a> (node GPU giả).</p>
<div class="callout ok"><p><strong>Cách tạo nhanh khi đi thi hoặc đi làm:</strong> <code>kubectl create quota</code> sinh manifest cho bạn, đỡ gõ YAML. Đây là lệnh <em>thật</em> của kubectl client v1.34.1, chạy ở máy soạn không cần cụm:</p></div>
<pre><code class="language-bash">kubectl create quota compute-resources -n team-web &#92;
  --hard=pods=8,requests.cpu=2,requests.memory=3Gi,limits.cpu=4,limits.memory=6Gi &#92;
  --dry-run=client -o yaml</code></pre>
<div class="out">--- quota compute (một dòng --hard)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute-resources
  namespace: team-web
spec:
  hard:
    limits.cpu: "4"
    limits.memory: 6Gi
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
status: {}</div>
<h3>4. Quota theo số lượng: bảo vệ chính control plane</h3>
<p>Ngoài CPU/bộ nhớ, ResourceQuota còn <em>đếm đối tượng</em> theo loại API. Cú pháp tổng quát: <code>count/&lt;resource&gt;.&lt;group&gt;</code> cho nhóm API không phải core (vd <code>count/jobs.batch</code>, <code>count/deployments.apps</code>), và <code>count/&lt;resource&gt;</code> cho nhóm core (vd <code>count/configmaps</code>). Một số loại có cú pháp ngắn riêng: <code>configmaps</code>, <code>secrets</code>, <code>services</code>, <code>services.loadbalancers</code>, <code>persistentvolumeclaims</code>…</p>
<p>Vì sao phải đếm? Trang tài liệu nêu thẳng: quota kiểu này "hữu ích để chống cạn kiệt kho lưu trữ của control plane" — quá nhiều Secret có thể khiến server và controller không khởi động được; một CronJob cấu hình sai tạo quá nhiều Job trong một namespace có thể dẫn tới từ chối dịch vụ. Chương 4 bạn đã thấy etcd là một nguồn sự thật duy nhất, dung lượng hữu hạn: đếm đối tượng là hàng rào bảo vệ nó khỏi một namespace nghịch ngợm.</p>
<p>Mục <code>object-counts</code> của đội web (cùng tệp <code>quota-team-web.yaml</code>) và một kịch bản "CI tạo ConfigMap mỗi lần chạy, không bao giờ xoá". Tệp <code>objects-team-web.yaml</code> có 16 đối tượng; mô phỏng thử tạo lần lượt từng cái:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: object-counts
  namespace: team-web
spec:
  hard:
    count/configmaps: "6"
    count/jobs.batch: "3"
    services.loadbalancers: "0"
    persistentvolumeclaims: "2"
    requests.storage: 20Gi</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): giữ quy tắc "đếm khoá có trong hard, mới ≤ hard thì qua"; bỏ qua mọi thứ khác. Giả định của bài: namespace đã có sẵn 1 ConfigMap (<code>kube-root-ca.crt</code>) nên ConfigMap thứ 6 là cái bị chặn — trên cụm của bạn kiểm bằng <code>kubectl get cm -n team-web</code>.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: scope, đối tượng khác ngoài ConfigMap/Service/PVC/Job, việc xoá đối tượng.

QUA   ConfigMap/ci-run-1
QUA   ConfigMap/ci-run-2
QUA   ConfigMap/ci-run-3
QUA   ConfigMap/ci-run-4
QUA   ConfigMap/ci-run-5
CHẶN  ConfigMap/ci-run-6
      ConfigMap ci-run-6 bị chặn: exceeded quota: object-counts, requested: count/configmaps=1, used: count/configmaps=6, limited: count/configmaps=6
CHẶN  ConfigMap/ci-run-7
      ConfigMap ci-run-7 bị chặn: exceeded quota: object-counts, requested: count/configmaps=1, used: count/configmaps=6, limited: count/configmaps=6
QUA   Service/api
CHẶN  Service/api-public
      Service api-public bị chặn: exceeded quota: object-counts, requested: services.loadbalancers=1, used: services.loadbalancers=0, limited: services.loadbalancers=0
QUA   PersistentVolumeClaim/pvc-a
QUA   PersistentVolumeClaim/pvc-b
CHẶN  PersistentVolumeClaim/pvc-c
      PersistentVolumeClaim pvc-c bị chặn: exceeded quota: object-counts, requested: persistentvolumeclaims=1,requests.storage=5Gi, used: persistentvolumeclaims=2,requests.storage=20Gi, limited: persistentvolumeclaims=2,requests.storage=20Gi
QUA   Job/nightly-1
QUA   Job/nightly-2
QUA   Job/nightly-3
CHẶN  Job/nightly-4
      Job nightly-4 bị chặn: exceeded quota: object-counts, requested: count/jobs.batch=1, used: count/jobs.batch=3, limited: count/jobs.batch=3

Mức dùng quota object-counts:
Quota          Resource                Used  Hard  Còn
object-counts  count/configmaps        6     6     0
object-counts  count/jobs.batch        3     3     0
object-counts  services.loadbalancers  0     0     0
object-counts  persistentvolumeclaims  2     2     0
object-counts  requests.storage        20Gi  20Gi  0</div>
<p>Đọc kết quả: <code>services.loadbalancers: "0"</code> là cách cấm hẳn một loại đối tượng (đội này không được xin LoadBalancer — thứ tốn tiền ở cloud); PVC thứ ba bị chặn <em>hai</em> khoá một lúc (số lượng và dung lượng); Job thứ tư bị chặn dù Job mới chỉ là một dòng trong etcd. Lời thông báo ghi đúng các khoá bị vượt, không ghi các khoá còn dư.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Quota tài nguyên</span><span class="lz-v"><code>requests.cpu</code>, <code>limits.memory</code>… — tổng CPU/RAM các pod đang sống</span></div>
  <div class="lz-layer"><span class="lz-k">Quota lưu trữ</span><span class="lz-v"><code>requests.storage</code>, <code>persistentvolumeclaims</code> — dung lượng và số PVC</span></div>
  <div class="lz-layer"><span class="lz-k">Quota số lượng</span><span class="lz-v"><code>count/jobs.batch</code>, <code>configmaps</code>, <code>services.loadbalancers</code>… — số đối tượng, bảo vệ control plane</span></div>
  <div class="lz-layer"><span class="lz-k">Quota theo scope</span><span class="lz-v">chỉ đếm một nhóm pod (theo PriorityClass, BestEffort…) — đã thấy ở bài 7.4</span></div>
</div>
<div class="callout ok"><p><strong><code>pods</code> khác <code>count/pods</code>.</strong> Theo mã nguồn (<code>PodUsageFunc</code>), <code>pods</code> chỉ đếm pod chưa kết thúc, còn <code>count/pods</code> đếm mọi pod còn nằm trong etcd, kể cả pod Completed/Failed chưa dọn. Job xong mà không dọn sẽ làm <code>count/pods</code> đầy dần.</p></div>
<h3>5. Pod bị từ chối: hai lý do, hai lời nhắn khác nhau</h3>
<p>Đây là phần bạn sẽ gặp nhiều nhất khi làm việc. Có đúng hai loại từ chối, và phân biệt được chúng là nửa bài:</p>
<table><thead><tr><th>Lý do</th><th>Điều kiện</th><th>Lời nhắn (dạng theo mã nguồn)</th></tr></thead><tbody>
<tr><td><strong>Thiếu khai báo</strong></td><td>quota có khoá cpu/memory mà <em>một container</em> không khai request/limit tương ứng</td><td><code>failed quota: &lt;tên&gt;: must specify limits.cpu for: &lt;container&gt;; …</code></td></tr>
<tr><td><strong>Vượt trần</strong></td><td>Used + phần pod mới xin &gt; Hard (bằng Hard thì vẫn qua)</td><td><code>exceeded quota: &lt;tên&gt;, requested: …, used: …, limited: …</code></td></tr>
</tbody></table>
<p>Quy tắc "thiếu khai báo" có từ rất sớm: trong mã nguồn (<code>pkg/quota/v1/evaluator/core/pods.go</code>) còn nguyên dòng chú thích tiếng Anh nói đây là "một sai lầm" — việc kiểm hợp lệ bị gắn chặt với việc đếm — nhưng giữ để tương thích ngược. Chỉ sáu khoá cpu/memory (<code>cpu</code>, <code>memory</code>, <code>requests.*</code>, <code>limits.*</code>) bị yêu cầu khai; với tài nguyên khác (vd ephemeral-storage) pod không khai thì quota bỏ qua, theo trang tài liệu.</p>
<p>Bốn Deployment của đội web trong <code>workloads-web.yaml</code> được áp lần lượt vào namespace có quota ở trên: <code>web</code> khai đủ, <code>api</code> đòi 6 bản sao (mỗi bản request 300m), <code>worker</code> quên khai gì cả, <code>report</code> chỉ khai <em>limit</em>. Chạy mô phỏng:</p>
<pre><code class="language-bash">node chay/cka-8-1-resource-quota/01-tu-choi.mjs</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1) — xác định theo tệp YAML, máy bạn ra đúng như vậy. Câu "FailedCreate (lời của mô phỏng)" là cách diễn đạt của mô phỏng theo định dạng trong mã nguồn, không phải output của kubectl.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: scope, init container, ReplicaSet/controller thật (thay bằng vòng lặp tạo từng pod), tính lại Used định kỳ.

Deployment web: replicas=2 → pod được tạo 2/2
Deployment api: replicas=6 → pod được tạo 5/6
  FailedCreate (lời của mô phỏng): pod api-6 bị chặn: exceeded quota: compute-resources, requested: limits.cpu=600m,requests.cpu=300m, used: limits.cpu=3800m,requests.cpu=1900m, limited: limits.cpu=4,requests.cpu=2
Deployment worker: replicas=1 → pod được tạo 0/1
  FailedCreate (lời của mô phỏng): pod worker-1 bị chặn: failed quota: compute-resources: must specify limits.cpu for: worker; limits.memory for: worker; requests.cpu for: worker; requests.memory for: worker
Deployment report: replicas=1 → pod được tạo 1/1

Mức dùng quota compute-resources sau 4 lần áp:
Quota              Resource         Used    Hard  Còn
compute-resources  pods             8       8     0
compute-resources  requests.cpu     2       2     0
compute-resources  requests.memory  1600Mi  3Gi   1472Mi
compute-resources  limits.cpu       3900m   4     100m
compute-resources  limits.memory    3136Mi  6Gi   3008Mi</div>
<p>Bốn điều đọc ra từ kết quả:</p>
<ul>
<li><strong><code>api</code> được 5/6.</strong> Deployment vẫn "tạo thành công" — chỉ pod thứ sáu bị chặn. Cả <code>requests.cpu</code> (1900m + 300m &gt; 2) lẫn <code>limits.cpu</code> (3800m + 600m &gt; 4) cùng bị vượt, nên cả hai khoá được liệt kê.</li>
<li><strong><code>worker</code> được 0/1.</strong> Không khai gì ⇒ "thiếu khai báo". Lời nhắn liệt kê bốn khoá, theo thứ tự chữ cái.</li>
<li><strong><code>report</code> được 1/1 dù chỉ khai limit</strong>: request tự thành bằng limit (100m, 64Mi), nên thoả cả khoá <code>requests.*</code>. Điều ngược lại không đúng: quota có <code>limits.cpu</code> mà pod chỉ khai request thì bị chặn "thiếu limits.cpu".</li>
<li><strong>Bằng trần vẫn qua.</strong> Pod <code>report</code> làm requests.cpu chạm đúng 2 / 2 — quy tắc kiểm là "mới ≤ Hard". Từ giờ namespace này không còn chỗ cho một pod nào nữa.</li>
</ul>
<h3>6. Xem mức đã dùng: Used, Hard và ai cập nhật chúng</h3>
<p>Mỗi ResourceQuota có hai phần: <code>spec.hard</code> là điều bạn khai, còn <code>status.hard</code> và <code>status.used</code> do hệ thống điền. Đừng quên: ngay sau khi tạo quota, <code>status</code> cần một lúc mới được điền (controller của control plane tính — bài 1.4); lúc đó <code>kubectl describe</code> có thể chưa đầy đủ, và hạn mức chỉ thật sự được thi hành khi <code>status.hard</code> đã có. Bốn cách đọc, từ ngắn tới sâu:</p>
<pre><code class="language-bash"># 1) danh sách quota của một namespace (quota là tên ngắn của resourcequotas)
kubectl get quota -n team-web

# 2) bảng Used / Hard dễ đọc nhất
kubectl describe quota compute-resources -n team-web

# 3) mọi quota ở mọi namespace — việc đầu tiên khi nhận một cụm lạ
kubectl get resourcequota -A

# 4) lấy đúng con số bằng jsonpath
kubectl get quota compute-resources -n team-web -o jsonpath='{.status.used}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh 2 in một bảng ba cột <code>Resource</code>, <code>Used</code>, <code>Hard</code> (đúng như ví dụ trong trang <em>Resource Quotas</em>), mỗi khoá của <code>spec.hard</code> một hàng; khi namespace còn trống thì <code>Used</code> là 0 hoặc thấp hơn <code>Hard</code>. <strong>Đạt khi</strong> bạn chỉ ra được khoá nào gần đầy nhất. Lệnh 4 in một đối tượng JSON có các khoá như <code>requests.cpu</code>. (Tôi không dán bảng thật vì máy soạn không có cụm — bảng của mô phỏng ở mục 5 là bảng của mô phỏng, không phải của kubectl.)</p></div>
<p><em>Mẫu minh hoạ, <strong>dựng theo mã nguồn và định dạng của trang tài liệu — KHÔNG phải output đã chạy</strong> (máy soạn không có cụm). Số liệu lấy từ trạng thái cuối của demo mục 5 (quota <code>compute-resources</code> của <code>team-web</code> đã đầy khoá <code>pods</code> và <code>requests.cpu</code>); <code>describe</code> thật xếp các hàng theo thứ tự chữ cái và có thể in thêm dòng khác. Đọc thế này: hàng nào <code>Used</code> = <code>Hard</code> là khoá đang chặn — ở đây là <code>pods</code> và <code>requests.cpu</code>.</em></p>
<pre><code class="language-text">Name:       compute-resources
Namespace:  team-web
Resource         Used    Hard
--------         ----    ----
limits.cpu       3900m   4
limits.memory    3136Mi  6Gi
pods             8       8
requests.cpu     2       2
requests.memory  1600Mi  3Gi</code></pre>
<p>Hai mẹo nhỏ. <code>kubectl describe namespace team-web</code> thường in luôn phần quota và LimitRange của namespace — tiện khi mới vào làm. Và nếu cụm có Prometheus, kube-state-metrics xuất chỉ số mức dùng quota theo namespace (tên chỉ số kiểm trên cụm của bạn; khoá <a href="/courses/observability-monitoring">observability-monitoring</a> dạy cách vẽ biểu đồ và cảnh báo) — cảnh báo "Used sắp chạm Hard" trước khi đội bạn gặp lỗi 403 là cách làm ở công ty.</p>
<h3>7. "Apply xanh mà không thấy pod đâu": hai bức tường khác nhau</h3>
<p>Tình huống kinh điển ngày đầu thực tập: đồng đội nói "em deploy rồi mà không có pod". Trang tài liệu giải thích nguyên nhân: tạo Deployment (hay đối tượng quản lý workload khác) <em>thành công</em>, nhưng Deployment có thể không đẻ đủ pod. Vì sao? Vì Deployment chỉ là một dòng trong etcd; pod do <strong>ReplicaSet controller</strong> tạo ra sau đó, và <em>chính lúc tạo pod</em> request mới đi qua trạm ResourceQuota.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubectl apply</span><span class="lz-d">Deployment hợp lệ ⇒ lưu vào etcd ⇒ "created" màu xanh</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Deployment controller</span><span class="lz-d">tạo ReplicaSet với số bản sao mong muốn</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">ReplicaSet controller</span><span class="lz-d">cố tạo từng Pod — gửi yêu cầu tới apiserver</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trạm ResourceQuota</span><span class="lz-d">thiếu khai báo hoặc vượt trần ⇒ 403 Forbidden</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Sự kiện FailedCreate</span><span class="lz-d">lời từ chối hiện ở <code>describe rs</code>; Pod chưa hề được ghi vào etcd</span></div>
</div>
<p>Kết luận thực dụng: <strong>lỗi không nằm ở Deployment mà ở ReplicaSet bên dưới</strong>; bạn phải hỏi đúng chỗ. Đây là hai bức tường, và "pod không lên" có thể là bức tường nào cũng được:</p>
<table><thead><tr><th></th><th>Quầy lễ tân (quota / admission)</th><th>Người xếp phòng (scheduler)</th></tr></thead><tbody>
<tr><td><strong>Pod có tồn tại không?</strong></td><td><strong>Không</strong> — chưa hề được ghi vào etcd</td><td><strong>Có</strong> — nằm đó ở trạng thái Pending</td></tr>
<tr><td><strong>Thấy ở đâu</strong></td><td><code>kubectl describe rs</code> / events của namespace: <code>FailedCreate</code>…<code>forbidden</code></td><td><code>kubectl describe pod</code>: sự kiện <code>FailedScheduling</code> (bài 7.1)</td></tr>
<tr><td><strong>Nguyên nhân thường gặp</strong></td><td>hết hạn mức; thiếu request/limit khi quota đòi</td><td>không node nào đủ chỗ; taint; affinity</td></tr>
<tr><td><strong>Cách sửa</strong></td><td>khai request/limit, nâng quota (có phê duyệt), dọn tài nguyên thừa</td><td>thêm node, nới ràng buộc, giảm request</td></tr>
</tbody></table>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl get deploy,rs,pods -n &lt;ns&gt;</code></div><div class="lz-nsub">Deployment hiện READY 5/6 hay 0/1? ReplicaSet có DESIRED lớn hơn CURRENT không? Pod nào tồn tại?</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe rs &lt;tên&gt; -n &lt;ns&gt;</code></div><div class="lz-nsub">Cuối bảng Events: có dòng <code>FailedCreate</code> kèm <code>forbidden: exceeded quota</code> hoặc <code>failed quota … must specify</code> không?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl describe quota -n &lt;ns&gt;</code></div><div class="lz-nsub">Khoá nào có Used = Hard? Đó là khoá đang chặn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quyết định</div><div class="lz-nsub">khai thiếu ⇒ sửa manifest; hết hạn mức ⇒ hỏi người sở hữu quota, đừng tự nâng; pod Pending (không phải FailedCreate) ⇒ sang cây gỡ lỗi của scheduler</div></div></div>
</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl get deploy</code> hiện cột READY ít hơn số bản sao mong muốn (vd 5/6 hoặc 0/1) mà <em>không có</em> pod Pending tương ứng; <code>kubectl describe rs</code> có sự kiện loại Warning, lý do <code>FailedCreate</code>, lời nhắn có chữ <code>forbidden</code> và tên quota. <strong>Đạt khi</strong> bạn đọc ra tên quota và khoá bị vượt chỉ từ một lệnh <code>describe rs</code>.</p></div>
<p><em>Mẫu minh hoạ, <strong>dựng theo mã nguồn (chuỗi lời nhắn của admission) — KHÔNG phải output đã chạy</strong>. Đây là phần cuối của <code>kubectl describe rs</code>; tên pod (<code>api-5d8f7c9b6-x7k2p</code>), tuổi sự kiện và dấu cách có thể khác trên cụm của bạn, các con số lấy từ demo mục 5. Hai dòng ứng với hai bức tường: tường 1 (vượt trần: <code>exceeded quota</code>, kèm <code>requested</code> / <code>used</code> / <code>limited</code> và <em>chỉ các khoá vượt</em>) và tường 2 (thiếu khai báo: <code>failed quota … must specify</code>).</em></p>
<pre><code class="language-text">Events:
  Type     Reason        Age  From                   Message
  ----     ------        ---  ----                   -------
  Warning  FailedCreate  3s   replicaset-controller  Error creating: pods "api-5d8f7c9b6-x7k2p" is forbidden: exceeded quota: compute-resources, requested: limits.cpu=600m,requests.cpu=300m, used: limits.cpu=3800m,requests.cpu=1900m, limited: limits.cpu=4,requests.cpu=2
  Warning  FailedCreate  2s   replicaset-controller  Error creating: pods "worker-6c7d8b9f4-abcde" is forbidden: failed quota: compute-resources: must specify limits.cpu for: worker; limits.memory for: worker; requests.cpu for: worker; requests.memory for: worker</code></pre>
<h3>8. Quota là trần, không phải đặt chỗ: qua quota chưa chắc có node</h3>
<p>Trang tài liệu nói thẳng: ResourceQuota <em>độc lập với sức chứa của cụm</em>, tính bằng đơn vị tuyệt đối — thêm node không tự cho mỗi namespace dùng thêm. Ngược lại, tổng quota của các đội được phép lớn hơn sức chứa; khi đó "có thể có tranh chấp tài nguyên, xử lý theo nguyên tắc đến trước phục vụ trước". Nghĩa là: một pod đã được quota cho qua vẫn có thể <strong>Pending</strong> vì scheduler không tìm ra node. Mô phỏng: hai node mỗi node 2 CPU và 3Gi, hai đội mỗi đội quota 3 CPU và 3Gi — tổng CPU 6 &gt; 4 là bán quá, còn tổng bộ nhớ 6Gi = 6Gi là vừa khít nên chỉ CPU bị bán quá (mũi tên trong output chỉ gắn với CPU):</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1). Sức chứa node (allocatable 2 CPU, 3Gi) là giả định của bài — trên cụm thật xem <code>kubectl describe node</code>. Luật chọn node là đơn giản hoá, không phải scheduler thật.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: taint/affinity/chấm điểm của scheduler thật (xem bài 7.1). Luật chọn node của mô phỏng: node còn nhiều CPU request trống nhất; chỉ xét request CPU + bộ nhớ.

Sức chứa 2 node (allocatable): cpu 4, memory 6Gi
Tổng quota hai đội (requests, đội web áp trước):
  cpu    6  ← lớn hơn sức chứa: bán quá
  memory 6Gi  = bằng sức chứa: vừa khít, chưa bán quá
  → quota cho phép bán quá CPU, không bảo đảm chỗ

team-web: qua quota 5 pod → scheduler xếp được 5, Pending 0
team-iot: qua quota 5 pod → scheduler xếp được 1, Pending 4

w1: request CPU đã đặt 1800m / 2
w2: request CPU đã đặt 1800m / 2

Ví dụ chia sức chứa trong trang tài liệu (cụm 32 GiB RAM, 16 core): đội A 20 GiB + 10 core, đội B 10 GiB + 4 core, dự phòng 2 GiB + 2 core
  RAM: 20 + 10 + 2 = 32 GiB  |  CPU: 10 + 4 + 2 = 16 core  → cộng đúng bằng sức chứa, nên không bị "bán quá"</div>
<p>Đội web đến trước, chiếm 5 chỗ; đội IoT qua quota đủ 5 pod nhưng chỉ 1 pod có chỗ — 4 pod còn lại Pending, <em>không có lỗi nào ở phía quota</em>. Cách nghĩ đúng: quota trả lời "đội này <em>được phép</em> dùng tối đa bao nhiêu?"; scheduler trả lời "<em>còn chỗ</em> ở đâu?". Ví dụ trong trang tài liệu (cụm 32 GiB RAM, 16 core) chia vừa khít 20+10+2 và 10+4+2 — đó là cách chia <em>không bán quá</em>; chia như LabFlow ở trên là cách <em>bán quá có chủ ý</em> và bạn phải chấp nhận hậu quả của nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Quota còn nhiều, sao pod vẫn Pending?"</strong> Pending nghĩa là pod <em>đã tồn tại</em> nên đã qua quota. Việc cần làm là <code>kubectl describe pod</code> và đọc <code>FailedScheduling</code> (bài 7.1), không phải sửa quota. Ngược lại, quota đã đầy thì pod không hề hiện ra, nên đừng đi tìm nó trong danh sách Pending.</p></div>
<h3>9. Ba cái bẫy đơn vị, hồi tố và quyền sửa quota</h3>
<p>Bẫy đơn vị đo được bằng máy. Cùng một số byte có nhiều cách viết, và hậu tố viết hoa/thường khác nghĩa hoàn toàn:</p>
<div class="out">CPU — 1 CPU = 1000m (mili-CPU)
  0.5    = 0.5 CPU = 500m
  500m   = 0.5 CPU = 500m
  1      = 1 CPU = 1000m
  1000m  = 1 CPU = 1000m
  2.5    = 2.5 CPU = 2500m
  100m   = 0.1 CPU = 100m

Bộ nhớ — cùng một số byte, nhiều cách viết (ví dụ của trang tài liệu)
  128974848      = 128974848 byte
  129e6          = 129000000 byte
  129M           = 129000000 byte
  128974848000m  = 128974848 byte
  123Mi          = 128974848 byte

Bẫy hậu tố:
  1G  = 1000000000 byte
  1Gi = 1073741824 byte  (lớn hơn 1G khoảng 7.37%)
  memory: 400m = 0.4 byte  ← chữ m viết thường nghĩa là MILI, không phải mebibyte
  in lại 3Gi → "3Gi", 1536Mi → "1536Mi"</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>memory: 400m</code> là gần nửa byte, và <code>1G</code> không bằng <code>1Gi</code></strong> Trang tài liệu cảnh báo đúng chỗ này: <code>m</code> thường là <em>mili</em> (0,4 byte), <code>M</code> là megabyte, <code>Mi</code> là mebibyte. Viết <code>400m</code> thay vì <code>400Mi</code> thì quota nhận ra một con số vô nghĩa. Thói quen an toàn: CPU viết <code>m</code>, bộ nhớ chỉ viết <code>Mi</code>/<code>Gi</code>, và viết hạn mức cùng hệ đơn vị với request/limit để cộng tay không lệch (<code>1Gi</code> lớn hơn <code>1G</code> khoảng 7,37%).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hạ quota rồi tưởng pod sẽ bị dọn</strong> Quota không hồi tố: pod đang chạy vẫn chạy. Cái đổi là <em>pod mới</em> — kể cả pod thay thế khi một pod cũ chết. Hạ trần xuống dưới mức đang dùng thì mỗi lần pod chết, ReplicaSet không đẻ lại được cho tới khi Used tụt dưới trần. Muốn giảm thật, phải <em>chủ động</em> scale xuống hoặc xoá workload.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để người thuê sửa được chính quota của họ</strong> Trang tài liệu dặn: quản trị viên nên hạn chế quyền sửa/xoá ResourceQuota, ví dụ bằng ValidatingAdmissionPolicy — nếu đội nào cũng tự <code>kubectl edit quota</code> thì quota chỉ còn là gợi ý. Role <code>admin</code> dựng sẵn của Kubernetes không cho ghi resource quota (trang RBAC), nhưng một Role tự viết với <code>verbs: ["*"]</code> thì cho. Kiểm bằng <code>kubectl auth can-i update resourcequota -n team-web --as=&lt;người-dùng&gt;</code> (người đó phải trả lời <code>no</code>). Phân quyền chi tiết: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 — RBAC phía quản trị</a>.</p></div>
<h3>10. Đọc mã của mô phỏng: toàn bộ luật nằm trong khoảng 15 dòng</h3>
<p>Để biết mô phỏng giữ gì và bỏ gì, đây là hàm cốt lõi (đã bỏ chú thích). Nó làm đúng điều <code>CheckRequest</code> trong mã nguồn Kubernetes làm: với mỗi quota, chỉ xét các khoá nằm trong <code>hard</code>; nếu <code>Used + yêu cầu &gt; Hard</code> ở khoá nào thì từ chối và liệt kê <em>chỉ các khoá vượt</em>; nếu mọi quota đều qua mới ghi mức dùng.</p>
<pre><code class="language-javascript">  charge(label, delta) {
    const commits = [];
    for (const q of this.quotas) {
      const req = Object.fromEntries(Object.keys(q.hard).filter((k) =&gt; k in delta).map((k) =&gt; [k, delta[k]]));
      if (!Object.keys(req).length) continue;
      const bad = Object.keys(req).filter((k) =&gt; q.used[k] + req[k] &gt; q.hard[k]);
      if (bad.length) {
        const pick = (src) =&gt; Object.fromEntries(bad.map((k) =&gt; [k, src[k]]));
        return { ok: false, msg: &#96;&#36;{label} bị chặn: exceeded quota: &#36;{q.name}, requested: &#36;{pretty(pick(req))}, used: &#36;{pretty(pick(q.used))}, limited: &#36;{pretty(pick(q.hard))}&#96; };
      }
      commits.push([q, req]);
    }
    for (const [q, req] of commits) for (const k of Object.keys(req)) q.used[k] += req[k];
    return { ok: true };
  }</code></pre>
<p><strong>Mô phỏng KHÔNG làm:</strong> scope (<code>scopeSelector</code>), init container và pod overhead, ReplicaSet/controller thật, nhiều request đồng thời (apiserver thật tăng Used nguyên tử), và việc controller định kỳ tính lại Used. Vì vậy hãy xem nó như một cái máy tính để suy luận — kết luận cuối cùng luôn do cụm thật xác nhận.</p>
<h3>11. Chạy thử từng bước trên cụm của bạn</h3>
<p>Cần cụm dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — dựng lab</a> (ba máy ảo kubeadm hoặc kind). Mọi lệnh dưới đây là loại "bạn gõ trên cụm của bạn"; tôi không dán bảng kết quả vì máy soạn không có cụm.</p>
<pre><code class="language-bash"># A. namespace + quota (hạn mức nhỏ để dễ chạm trần)
kubectl create namespace team-web
kubectl create quota compute-resources -n team-web &#92;
  --hard=pods=4,requests.cpu=1,requests.memory=1Gi,limits.cpu=2,limits.memory=2Gi
kubectl describe quota compute-resources -n team-web

# B. Deployment KHÔNG khai tài nguyên → pod không ra
kubectl create deployment web -n team-web --image=nginx:1.27 --replicas=3
kubectl get deploy,rs,pods -n team-web
kubectl describe rs -n team-web

# C. khai request/limit (kubectl set resources đổi mẫu pod ⇒ ReplicaSet mới)
kubectl set resources deployment web -n team-web &#92;
  --requests=cpu=250m,memory=128Mi --limits=cpu=500m,memory=256Mi
kubectl get pods -n team-web
kubectl describe quota compute-resources -n team-web

# D. đòi vượt trần
kubectl scale deployment web -n team-web --replicas=6
kubectl get deploy -n team-web
kubectl describe rs -n team-web

# E. dọn
kubectl delete namespace team-web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <strong>Bước B:</strong> <code>get deploy</code> hiện 0 pod sẵn sàng; danh sách pod trống (hoặc không có pod mới); <code>describe rs</code> có sự kiện Warning <code>FailedCreate</code> với lời nhắn bắt đầu bằng phần <code>failed quota: compute-resources: must specify</code> và nhắc tên container <code>nginx</code>. <strong>Bước C:</strong> ba pod được tạo; <code>describe quota</code> cho <code>requests.cpu</code> Used = 750m (3 × 250m), <code>requests.memory</code> = 384Mi, <code>pods</code> = 3. <strong>Bước D:</strong> chỉ 4 pod được tạo (khoá <code>pods</code> chạm 4/4), Deployment không bao giờ đạt 6; <code>describe rs</code> có <code>exceeded quota: compute-resources</code>, liệt kê các khoá vượt (ít nhất <code>pods</code>). <strong>Đạt khi</strong> bạn tự dự đoán trước bước D rằng pod thứ 5 bị chặn bởi <em>mấy</em> khoá, rồi đối chiếu.</p></div>
<p>Chính các tệp YAML của bài cũng được kiểm: js-yaml đọc lại tất cả (demo 07), và kubectl client thật sinh ra các manifest quota ở mục 3–4 (demo 05). Phần tiếp theo là output của demo 07:</p>
<div class="out">de-luyen-deploy-sua.yaml (1 tài liệu)
  Deployment: web
de-luyen-deploy.yaml (1 tài liệu)
  Deployment: web
de-luyen-quota-sau.yaml (1 tài liệu)
  ResourceQuota: ql-demo/ql
de-luyen-quota.yaml (1 tài liệu)
  ResourceQuota: ql-demo/ql
nodes.yaml (2 tài liệu)
  Node: w1, w2
ns-teams.yaml (2 tài liệu)
  Namespace: team-web, team-iot
objects-team-web.yaml (16 tài liệu)
  ConfigMap: team-web/ci-run-1, team-web/ci-run-2, team-web/ci-run-3, … (7)
  Service: team-web/api, team-web/api-public
  PersistentVolumeClaim: team-web/pvc-a, team-web/pvc-b, team-web/pvc-c
  Job: team-web/nightly-1, team-web/nightly-2, team-web/nightly-3, team-web/nightly-4
quota-capacity.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources, team-iot/compute-resources
quota-team-web.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources, team-web/object-counts
workloads-capacity.yaml (2 tài liệu)
  Deployment: team-web/api, team-iot/ingest
workloads-web.yaml (4 tài liệu)
  Deployment: team-web/web, team-web/api, team-web/worker, team-web/report

Tổng: 34 tài liệu YAML đọc được</div>
<h3>12. Góc kẻ xấu và sự cố: quota chặn được gì, không chặn được gì</h3>
<p>Trang tài liệu của Kubernetes tự nêu ba kịch bản mà quota đếm-số-lượng được thiết kế để chặn, và đây cũng là ba kịch bản bạn gặp ngoài đời:</p>
<ul>
<li><strong>CronJob cấu hình sai</strong> tạo quá nhiều Job trong một namespace — trang tài liệu gọi thẳng là có thể dẫn tới <em>từ chối dịch vụ</em>. Phòng: <code>count/jobs.batch</code> và <code>count/pods</code>.</li>
<li><strong>Quá nhiều Secret</strong> (hay ConfigMap) — trang tài liệu cảnh báo quá nhiều Secret có thể khiến server và controller không khởi động được. Phòng: <code>count/secrets</code>, <code>count/configmaps</code>.</li>
<li><strong>Vô số pod nhỏ</strong> làm cạn kho địa chỉ IP của pod — cũng là lời của trang tài liệu khi giải thích khoá <code>pods</code>. Phòng: <code>pods</code> theo namespace.</li>
</ul>
<p>Góc kẻ xấu: giả sử một token CI của đội web bị lộ. Không có quota thì kẻ cầm token có thể tạo pod đào tiền ảo, hay tạo hàng chục nghìn ConfigMap làm etcd phình. Có quota thì thiệt hại bị <em>giới hạn trong hạn mức của đội đó</em> — nhưng quota <strong>không phát hiện</strong> hành vi xấu: kẻ ấy vẫn dùng hết phần của đội, và các đội khác chỉ được bảo vệ khỏi việc bị ăn lấn. Muốn thấy sớm cần cảnh báo mức dùng (mục 14) và log kiểm toán (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>). Quota cũng <em>không</em> giới hạn tốc độ gọi API; đó là việc của một cơ chế khác của apiserver.</p>
<p>Về sự cố có tên: danh mục <strong>k8s.af</strong> sưu tầm các câu chuyện thất bại thật của Kubernetes từ nhiều công ty; bài này <em>không</em> trích sự cố cụ thể nào từ đó vì tôi chưa kiểm từng trang — bạn mở danh mục và lọc các chuyện liên quan tới CPU/bộ nhớ hay nhiều đội dùng chung để đọc nguyên văn. Điều tôi chắc chắn và có nguồn là các kịch bản mà chính trang tài liệu Kubernetes nêu ở trên.</p>
<h3>13. Với cuongthai.com thì việc này đang làm thế nào — và khi nào mới đáng dùng quota</h3>
<p>cuongthai.com là một VPS 6 GB RAM chạy Docker Compose, <strong>không có namespace, không có quota</strong>. Nhưng hiện tượng "một thứ ăn hết phần của mọi thứ" đã xảy ra ở đó: build ngay trên VPS từng bị hệ điều hành giết vì hết RAM (mã thoát 137) khi build song song, và cache build từng phình 7,6 GB trên chính ổ đĩa chứa PostgreSQL (tài liệu vận hành của chính cuongthai.com). Đọc thêm về mã 137 ở bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">deploy-vps 8.1</a>.</p>
<p>Lời giải của cuongthai.com là <em>dời việc nặng sang máy khác</em>: ảnh Docker build ở máy nhà rồi VPS chỉ kéo về. Với một người và một VPS, đó là lời giải đúng và rẻ. Một cụm nhiều đội thì khác: mọi đội ở chung node, <em>không có "máy khác"</em> để dời — nên cần trần theo namespace. Nếu chỉ cần giới hạn từng container trên một máy, Compose cũng có giới hạn bộ nhớ/CPU cho từng dịch vụ (xem bài <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">docker 2.5</a>), nhưng không có khái niệm "tổng hạn mức của một đội".</p>
<div class="callout ok"><p><strong>Khi nào quota đáng dùng:</strong> có từ hai đội (hay hai môi trường dev/staging/prod) dùng chung một cụm; CI chạy job ngay trong cụm; một dự án outsourcing chia cụm cho nhiều module/nhóm; hoặc bạn chưa tin mọi workload sẽ tự khai request/limit. <strong>Khi nào chưa cần:</strong> một cụm cho đúng một đội, một VPS + Compose như cuongthai.com — lúc đó giới hạn từng container và theo dõi RAM/đĩa là đủ.</p></div>
<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Một namespace = một đội hoặc một môi trường, và quota đi cùng namespace.</strong> Namespace + ResourceQuota (+ LimitRange ở bài 8.2, NetworkPolicy chặn mặc định ở bài 8.3) được tạo cùng lúc từ một bộ khởi tạo lưu trong Git (Kustomize hoặc Helm). Đổi quota đi qua pull request / change request, không <code>kubectl edit</code> tay.</li>
<li><strong>Con số quota có cơ sở.</strong> Dựa trên mức dùng thật (Prometheus, <code>kubectl top</code>) và thoả thuận với đội, có chừa dự phòng như ví dụ trong trang tài liệu. Quyết định <em>có bán quá hay không</em> (tổng quota so với sức chứa) là quyết định của quản trị viên, ghi lại bằng văn bản.</li>
<li><strong>Cảnh báo trước khi dev gặp 403.</strong> Cảnh báo khi Used/Hard của khoá quan trọng vượt một ngưỡng do đội đặt; quy trình xin nâng quota có người duyệt. Cụm có Prometheus thì dùng chỉ số quota của kube-state-metrics.</li>
<li><strong>Quyền sửa quota hẹp.</strong> Chỉ nhóm nền tảng (platform) sửa được ResourceQuota; đội ứng dụng thì không (mục 9). Có đường vào khẩn cấp ghi lại khi cần nâng gấp.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng namespace, quota, LimitRange và việc chia cụm cho các đội vẫn là việc của đội nền tảng bên bạn.</li>
</ul>
<div class="note-ct"><p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào:</strong> ticket "em deploy mà không có pod" hoặc "báo lỗi <code>exceeded quota</code>". Việc của bạn: <code>describe rs</code> → <code>describe quota</code> → ghi vào ticket khoá nào đã đầy và ai đang dùng nhiều nhất; <em>không</em> tự nâng quota — hỏi người sở hữu. Ở dự án khách hàng tự host, đó là cách một intern hữu ích mà không làm hỏng gì.</p></div>
<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "ResourceQuota là gì, và nó khác LimitRange thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> ResourceQuota đặt trần <em>tổng</em> cho cả namespace (CPU, bộ nhớ, số đối tượng); vượt thì apiserver từ chối 403. LimitRange (bài 8.2) đặt giá trị mặc định và min/max cho <em>từng container/pod</em>.</li>
<li><em>Đào sâu:</em> vì sao hai thứ hay đi cùng nhau? — vì quota đòi mọi container khai request/limit, còn LimitRange điền sẵn giá trị khi dev quên.</li>
<li><em>Lỗi hay gặp:</em> nói quota "giới hạn tài nguyên của mỗi pod".</li>
</ul>
<p><strong>Cấp fresher — "Deployment apply xong nhưng không có pod. Em làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>get deploy,rs,pods</code>; thấy ReplicaSet muốn nhiều hơn có; <code>describe rs</code> đọc <code>FailedCreate</code>; nếu là <code>exceeded quota</code> hay <code>must specify</code> thì <code>describe quota</code> để biết khoá nào đầy.</li>
<li><em>Đào sâu:</em> vì sao <code>kubectl apply</code> không báo lỗi? — vì Deployment hợp lệ; pod do ReplicaSet tạo sau đó, và admission chặn ở bước tạo pod.</li>
<li><em>Lỗi hay gặp:</em> đi tìm trong log container hay trong scheduler — pod chưa hề tồn tại.</li>
</ul>
<p><strong>Cấp 1–2 năm — "Quota có <code>requests.cpu</code>; pod chỉ khai limit. Được không? Còn quota có <code>limits.cpu</code> mà pod chỉ khai request?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> trường hợp đầu được — request tự lấy giá trị limit (trang <em>Resource Management for Pods and Containers</em>). Trường hợp sau bị chặn "must specify limits.cpu" vì limit không tự sinh từ request.</li>
<li><em>Đào sâu:</em> kiểm chứng thế nào? — thử trên cụm hoặc đọc mã <code>PodUsageFunc</code>/<code>Constraints</code>; LimitRange có thể điền mặc định giúp.</li>
<li><em>Lỗi hay gặp:</em> tưởng luôn phải khai cả hai.</li>
</ul>
<p><strong>Cấp 3+ năm — "Thiết kế quota cho cụm mười đội: chia thế nào, bán quá không, theo dõi ra sao, ai được sửa?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> quota độc lập với sức chứa nên phải tự cân; chừa dự phòng; nếu bán quá thì chấp nhận tranh chấp "đến trước phục vụ trước" và đặt PriorityClass + quota theo lớp ưu tiên; thêm quota đếm đối tượng để bảo vệ etcd; cảnh báo khi Used gần Hard; chỉ nhóm nền tảng sửa được quota; thêm node không tự tăng quota nên có quy trình xét lại.</li>
<li><em>Đào sâu:</em> bán quá thì pod Pending của đội nào là lỗi của ai? — không phải lỗi quota; là hệ quả của quyết định bán quá.</li>
<li><em>Lỗi hay gặp:</em> coi quota là đặt chỗ đảm bảo tài nguyên.</li>
</ul>
<h3>16. Tác vụ kiểu đề thi CKA (bài luyện tự soạn, không phải đề thi thật)</h3>
<div class="callout warn"><p><strong>Thời gian gợi ý: 8 phút.</strong> (1) Tạo namespace <code>ql-demo</code>. (2) Trong đó tạo ResourceQuota <code>ql</code>: pods=3, requests.cpu=1, requests.memory=1Gi, limits.cpu=2, limits.memory=2Gi. (3) Tạo Deployment <code>web</code> (ảnh <code>nginx:1.27</code>, 4 bản sao) trong <code>ql-demo</code>. (4) Tìm vì sao không có pod nào và sửa để có pod chạy. (5) Cuối cùng phải có đủ 4 pod; chỉ được đổi <em>đúng một con số</em> trong quota.</p></div>
<p><strong>Lời giải từng lệnh</strong> (imperative — nhanh hơn viết YAML trong phòng thi):</p>
<pre><code class="language-bash">kubectl create namespace ql-demo
kubectl create quota ql -n ql-demo --hard=pods=3,requests.cpu=1,requests.memory=1Gi,limits.cpu=2,limits.memory=2Gi
kubectl create deployment web -n ql-demo --image=nginx:1.27 --replicas=4

# (4) tìm nguyên nhân: pod không tồn tại → hỏi ReplicaSet
kubectl get deploy,rs,pods -n ql-demo
kubectl describe rs -n ql-demo
# lỗi "must specify …" → khai request/limit cho container (kubectl set resources)
kubectl set resources deployment web -n ql-demo &#92;
  --requests=cpu=200m,memory=128Mi --limits=cpu=400m,memory=256Mi
kubectl get pods -n ql-demo

# (5) chỉ còn 3/4 vì pods=3 → đổi đúng MỘT con số
kubectl patch quota ql -n ql-demo -p '{"spec":{"hard":{"pods":"4"}}}'
kubectl get pods -n ql-demo
kubectl describe quota ql -n ql-demo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau bước tạo Deployment, danh sách pod trống và <code>describe rs</code> có <code>FailedCreate</code> với <code>must specify</code>. Sau <code>set resources</code>, 3 pod xuất hiện, pod thứ tư bị chặn ở khoá <code>pods</code> (3/3). Sau <code>patch</code>, pod thứ tư xuất hiện — controller thử lại sau một lúc; nếu muốn ngay, <code>kubectl rollout restart deployment web -n ql-demo</code>. <strong>Đạt khi</strong> <code>get pods</code> có 4 pod và <code>describe quota</code> hiện <code>pods</code> 4/4.</p></div>
<p>Để chắc lập luận đúng ngay cả khi chưa có cụm, tôi cho mô phỏng chạy lại đúng ba bước này từ các tệp YAML (Deployment sinh bằng <code>kubectl create deployment --dry-run=client</code>, bản có tài nguyên sinh bằng <code>kubectl set resources --local</code>, cả hai là lệnh thật ở demo 05):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/
Bỏ qua: ReplicaSet/controller thật. "Thử lại" ở bước 3 do mô phỏng tự gọi, ngoài đời controller thử lại sau một lúc.

Bước 1 — Deployment web chưa khai request/limit: 0/4 pod được tạo
  pod web-1 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-2 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-3 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
  pod web-4 bị chặn: failed quota: ql: must specify limits.cpu for: nginx; limits.memory for: nginx; requests.cpu for: nginx; requests.memory for: nginx
Bước 2 — sau kubectl set resources (200m/128Mi, giới hạn 400m/256Mi): 3/4 pod được tạo
  pod web-4 bị chặn: exceeded quota: ql, requested: pods=1, used: pods=3, limited: pods=3
Bước 3 — sau khi nâng quota pods lên 4: pod web-4 được tạo (tổng 4/4)

Mức dùng quota ql sau bước 3:
Quota  Resource         Used   Hard  Còn
ql     pods             4      4     0
ql     requests.cpu     800m   1     200m
ql     requests.memory  512Mi  1Gi   512Mi
ql     limits.cpu       1600m  2     400m
ql     limits.memory    1Gi    2Gi   1Gi</div>
<p>Hai mẹo thi: <code>kubectl create quota</code> và <code>kubectl set resources</code> tiết kiệm nhiều phút so với viết YAML; và luôn <code>describe rs</code> trước khi nghi ngờ scheduler.</p>
<div class="note-ct"><p><strong>Dự án LabFlow — nhìn trước Mốc 8.</strong> Chương 8 dựng "namespace chuẩn cho hai đội". Bài này cho bạn viên gạch đầu tiên: <code>team-web</code> và <code>team-iot</code> (tên dùng trong bài; bài lab 8.5 sẽ chốt tên cuối cùng), mỗi namespace có một quota <code>compute-resources</code> và một quota <code>object-counts</code>. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a> thêm giá trị mặc định; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3 — mẫu dùng chung cụm</a> ghép quota, NetworkPolicy chặn mặc định và RBAC; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4 — co giãn cụm</a> trả lời "thêm node thì quota thế nào".</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm của bạn, chạy bước A–B ở mục 11; chép nguyên văn câu có chữ <code>must specify</code> từ <code>kubectl describe rs</code> vào ghi chú.</li>
<li>Chạy bước C. Từ <code>kubectl describe quota</code> ghi lại Used của <code>requests.cpu</code>, <code>requests.memory</code> và <code>pods</code>; tự tính lại bằng tay (3 × 250m…) xem có khớp không.</li>
<li><strong>Dự đoán trước, rồi chạy bước D:</strong> pod thứ 5 sẽ bị chặn bởi mấy khoá? Viết dự đoán ra giấy, rồi đối chiếu với <code>describe rs</code>.</li>
<li>Hạ quota: <code>kubectl patch quota compute-resources -n team-web -p '{"spec":{"hard":{"pods":"2"}}}'</code> (khi 4 pod đang chạy). Dự đoán: pod đang chạy có bị xoá không? Nếu bạn xoá tay một pod, nó có sống lại không? Chạy rồi giải thích bằng câu "quota không hồi tố".</li>
<li>Chạy <code>kubectl auth can-i update resourcequota -n team-web --as=someone</code> và nói người đó có nên có quyền này không.</li>
</ol><p><strong>Đạt khi:</strong> bạn chép được câu <code>must specify</code>, con số Used tự tính khớp với <code>describe quota</code>, dự đoán ở bước 3 và 4 khớp kết quả (hoặc bạn giải thích được vì sao lệch), và dọn sạch bằng <code>kubectl delete namespace team-web</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ResourceQuota (hạn mức tài nguyên)</span><span class="v">đối tượng đặt trần tổng cho một namespace</span></div>
  <div class="kv"><span class="k">hard / used (trần / đã dùng)</span><span class="v">hai bảng trong status: trần khai báo và mức dùng hiện tại</span></div>
  <div class="kv"><span class="k">request / limit (đặt chỗ / trần)</span><span class="v">lượng container xin và mức tối đa được dùng</span></div>
  <div class="kv"><span class="k">admission (trạm kiểm duyệt)</span><span class="v">bước trong apiserver sau phân quyền; nơi quota chặn</span></div>
  <div class="kv"><span class="k">count/&lt;resource&gt;.&lt;group&gt;</span><span class="v">cú pháp quota đếm số đối tượng một loại</span></div>
  <div class="kv"><span class="k">tài nguyên mở rộng (extended resource)</span><span class="v">vd <code>nvidia.com/gpu</code>; quota chỉ nhận tiền tố <code>requests.</code></span></div>
  <div class="kv"><span class="k">pod chưa kết thúc (non-terminal)</span><span class="v">pod có phase khác Failed/Succeeded; chỉ loại này tính vào <code>pods</code></span></div>
  <div class="kv"><span class="k">403 Forbidden (cấm)</span><span class="v">mã HTTP apiserver trả khi quota hoặc phân quyền từ chối</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>ResourceQuota đặt trần tổng cho một namespace, được thi hành ở admission; vượt thì apiserver trả 403 và pod <em>không được ghi</em> vào etcd.</li>
<li>Có ba họ khoá: tài nguyên (CPU/bộ nhớ/GPU), lưu trữ, và <code>count/…</code> đếm đối tượng để bảo vệ control plane.</li>
<li>Hai kiểu từ chối: <code>must specify</code> (thiếu request/limit khi quota đòi) và <code>exceeded quota</code> (Used + mới &gt; Hard; bằng thì vẫn qua).</li>
<li>Deployment "xanh" mà không có pod: hỏi ReplicaSet (<code>describe rs</code>), rồi <code>describe quota</code>; Pending là chuyện của scheduler, không phải của quota.</li>
<li>Quota là trần chứ không phải đặt chỗ, độc lập với sức chứa cụm, và không hồi tố.</li>
<li>Giữ quyền sửa quota hẹp, đặt cảnh báo Used/Hard, và ghi thay đổi quota trong Git.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas — kubernetes.io</span><span class="lc-sub">Trang chính thức: khoá trong hard, scope, cú pháp count/…, mức dùng và quota vs sức chứa. Đọc kèm mục 3–8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/manage-resources/quota-memory-cpu-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn: đặt quota CPU và bộ nhớ cho namespace</span><span class="lc-sub">Bài thực hành từng bước chính thức, có ví dụ lời nhắn <code>exceeded quota</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Quản lý tài nguyên cho container</span><span class="lc-sub">Đơn vị CPU/bộ nhớ, request và limit, và cảnh báo về <code>400m</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">Đọc trước cho bài 8.2: giá trị mặc định khi dev quên khai request/limit.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Đa người thuê (multi-tenancy)</span><span class="lc-sub">Bức tranh lớn hơn của việc nhiều đội dùng chung một cụm — dẫn sang bài 8.3.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật từ nhiều công ty; tự lọc chuyện liên quan tới tài nguyên.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp: 8.2 — LimitRange</span><span class="lc-sub">Giá trị mặc định và giới hạn cho mọi container — nửa còn lại của quota.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Đã học: 7.4 — PriorityClass</span><span class="lc-sub">Quota theo lớp ưu tiên, và ai nhường chỗ khi cụm đầy.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "8.2 — LimitRange: defaults and bounds for every container|||8.2 — LimitRange: giá trị mặc định và giới hạn cho mọi container",
      slug: "cka-8-2-limit-range",
      type: "LESSON",
      isFreePreview: true,
      description: "LimitRange: điền sẵn request/limit khi dev quên khai, cận min/max và tỉ lệ limit/request cho container, pod, PVC; vì sao chạy trước ResourceQuota, các bẫy (chỉ khai min/max, request lớn hơn limit mặc định, dry-run Deployment không thấy lỗi) — mô phỏng chạy thật, lệnh cho cụm kind và đề luyện kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Resources and quotas</span>
<h2>A LimitRange is the default written in advance for a household that forgot to fill in the form — plus the house rule "each appliance may use at least this much and at most that much": it runs before ResourceQuota, so it rescues pods the quota would reject</h2>
<p class="lead">In lesson 8.1, a Deployment with no request/limit was stopped by the quota with a "must specify" message. This lesson teaches the missing piece: the <strong>LimitRange</strong>, an object that makes the apiserver itself fill in request/limit for any container that forgot them, and also sets a floor, a ceiling and a limit/request ratio for each container, each pod and each PVC. By the end you can write a LimitRange, predict which values are filled in and which pods are rejected (including the trap "request larger than the default limit"), and check all of it with <code>--dry-run=server</code> without creating anything.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-8-2-limit-range/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-8-2-limit-range/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap: why a LimitRange exists</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: a quota is the <em>total</em> ceiling of a namespace, and once it contains <code>requests.cpu</code>/<code>limits.cpu</code>… then <em>every container must declare</em> those values or the pod is rejected ("failed quota … must specify"). Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a>: a request passes authentication → authorization → admission → etcd; the LimitRange is <em>one admission station</em> early in that chain, the quota is at the end. Request/limit/OOMKilled from the developer side will be covered in depth in the <a href="/courses/kubernetes">kubernetes</a> course, lesson 6.2 (still being written).</p></div>
<p>Picture our multi-household building. The management has given each household a utility allowance (ResourceQuota). But every household must also fill in a form "I ask for this much, at most that much" for <em>each appliance</em>. A household that forgets to fill it in cannot install the appliance. Developers forget often — and asking every person to remember is fragile. A LimitRange is <strong>a default written in advance at the front desk</strong>: an appliance with no form gets one filled in from the template; an appliance whose form breaks the house rules (too small, too big, "asks little but uses a lot") is sent back.</p>
<p>Two terms to have firm before moving on: <strong>request</strong> (a reservation — the minimum a container asks for; the scheduler uses it to pick a node) and <strong>limit</strong> (a ceiling — exceed memory and the container is killed, exceed CPU and it is throttled). 1 CPU = 1000m (milli-CPU); memory is written with <code>Mi</code>/<code>Gi</code>.</p>
<h3>2. What a LimitRange is, and where it sits on a pod's path</h3>
<p>A <strong>LimitRange</strong> is an object that lives <em>inside one namespace</em>. The docs define it as "a policy to constrain the resource allocations (limits and requests) that you can specify for each applicable object kind (such as Pod or PersistentVolumeClaim) in a namespace". It does four things: (1) sets a minimum/maximum of compute resources per Pod or Container; (2) sets a minimum/maximum storage request per PVC; (3) enforces a ratio between request and limit; (4) <em>injects</em> default request/limit into containers at creation time. Its name must be a valid DNS subdomain like any ordinary object.</p>
<p>A LimitRange has a <code>spec.limits</code> list; each element belongs to <strong>one of three <code>type</code>s</strong>, and which field applies to which type is the first thing to memorise:</p>
<table><thead><tr><th>Field</th><th>Meaning</th><th>Applies to type</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>default <em>limit</em>, injected into containers with no limit</td><td><code>Container</code></td></tr>
<tr><td><code>defaultRequest</code></td><td>default <em>request</em>, injected into containers with no request</td><td><code>Container</code></td></tr>
<tr><td><code>min</code></td><td>floor for the request (and the limit may not be lower)</td><td><code>Container</code>, <code>Pod</code>, <code>PersistentVolumeClaim</code></td></tr>
<tr><td><code>max</code></td><td>ceiling for the limit (and the request may not exceed it)</td><td><code>Container</code>, <code>Pod</code>, <code>PersistentVolumeClaim</code></td></tr>
<tr><td><code>maxLimitRequestRatio</code></td><td>limit divided by request may not exceed this ("maximum burst")</td><td><code>Container</code>, <code>Pod</code></td></tr>
</tbody></table>
<p>Two notes on how the apiserver validates a LimitRange when it is created: the <code>Pod</code> type <strong>forbids</strong> <code>default</code>/<code>defaultRequest</code> — defaults only make sense at container level; and the <code>PersistentVolumeClaim</code> type must have at least a <code>min</code> or <code>max</code> for <code>storage</code>.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Type: Container</span><span class="lz-v">each container in the pod: all 5 fields (default, defaultRequest, min, max, ratio)</span></div>
  <div class="lz-layer"><span class="lz-k">Type: Pod</span><span class="lz-v">the sum over all containers in the pod: only min, max, ratio — no defaults</span></div>
  <div class="lz-layer"><span class="lz-k">Type: PersistentVolumeClaim</span><span class="lz-v">the storage a PVC asks for: only min and max of storage</span></div>
</div>
<p>Now the path. The most important idea of the lesson is in this diagram — study the order, because it explains every behaviour in the later sections:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">apiserver defaulting</span><span class="lz-d">container has a limit but no request ⇒ request = limit</span></div>
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">LimitRanger — MUTATE</span><span class="lz-d">fills <code>default</code>/<code>defaultRequest</code> for missing keys</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pod validation</span><span class="lz-d">request must be ≤ limit — otherwise "is invalid"</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">LimitRanger — VALIDATE</span><span class="lz-d">min, max, ratio; failure gives 403 "is forbidden"</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Webhooks, policies</span><span class="lz-d">other admission stations</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">ResourceQuota — LAST</span><span class="lz-d">adds usage; over Hard gives 403 "exceeded quota"</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write to etcd</span><span class="lz-d">reached only if every step above passes</span></div>
</div>
<p>This order has a source (see the "Verification sources" box at the end of this section): <code>LimitRanger</code> sits near the top of the admission plugin list while <code>ResourceQuota</code> sits near the bottom. The LimitRange docs also state the two phases: <em>first</em> apply default values to every pod that did not declare any, <em>then</em> check min/max/ratio. The key consequence: <strong>by the time the request reaches the quota station, the pod already has request/limit filled in</strong> — so a LimitRange rescues exactly the kind of pod that was blocked by the quota in lesson 8.1.</p>
<div class="callout warn"><p><strong>Only Pods and PVCs.</strong> The LimitRanger handles only objects of kind Pod and PersistentVolumeClaim. Deployments, ReplicaSets, Jobs… are <em>not</em> looked at — they are only descriptions; the pods a controller creates afterwards are what pass through the LimitRanger. Section 8 exploits exactly this point.</p></div>
<div class="callout ok"><p><strong>Verification sources (read on 10/12/2026, Kubernetes master branch — the 1.37 used by the exam may differ slightly in wording):</strong> LimitRange validation is <code>ValidateLimitRange</code> in <code>pkg/apis/core/validation/validation.go</code>; plugin order is in <code>pkg/kubeapiserver/options/plugins.go</code> (a comment says webhooks, ResourceQuota and the deny plugins "must go at the end"); handling only Pod/PVC is the plugin's <code>SupportsAttributes</code> function in <code>plugin/pkg/admission/limitranger/admission.go</code>. You do not need to memorise these names to follow the lesson.</p></div>
<h3>3. A complete LimitRange for the team-web namespace</h3>
<p>Continuing the LabFlow project from lesson 8.1: the <code>team-web</code> namespace already has the <code>compute-resources</code> quota (pods 8, requests.cpu 2, requests.memory 3Gi, limits.cpu 4, limits.memory 6Gi). Here is the LimitRange that goes with it — file <code>limitrange-team-web.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: defaults-and-bounds
  namespace: team-web
spec:
  limits:
    - type: Container
      default:
        cpu: 250m
        memory: 256Mi
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      min:
        cpu: 50m
        memory: 64Mi
      max:
        cpu: "1"
        memory: 1Gi
      maxLimitRequestRatio:
        cpu: "4"
        memory: "2"
    - type: Pod
      max:
        cpu: "2"
        memory: 2Gi
    - type: PersistentVolumeClaim
      min:
        storage: 1Gi
      max:
        storage: 10Gi</code></pre>
<p>Read each block like a set of house rules:</p>
<ul>
<li><strong>Container defaults:</strong> a container that forgot gets a request of <code>100m</code> CPU + <code>128Mi</code> memory, and a limit of <code>250m</code> + <code>256Mi</code>.</li>
<li><strong>Container bounds:</strong> each container must ask for at least <code>50m</code>/<code>64Mi</code> and its limit may not exceed <code>1</code> CPU/<code>1Gi</code>; limit divided by request may not exceed 4 for CPU and 2 for memory.</li>
<li><strong>Pod:</strong> the sum of limits of all containers in one pod may not exceed <code>2</code> CPU/<code>2Gi</code>.</li>
<li><strong>PVC:</strong> each PVC may ask for between <code>1Gi</code> and <code>10Gi</code>.</li>
</ul>
<p>There is <strong>no</strong> <code>kubectl create limitrange</code> command — the sub-command list of <code>kubectl create</code> in version 1.34.1 (really run on the authoring machine) has <code>quota</code>, <code>priorityclass</code>, <code>role</code>… but no <code>limitrange</code>. You must write YAML (in the exam, copy from the docs page or from <code>kubectl explain limitrange.spec.limits</code>).</p>
<h3>4. What the apiserver fills into the LimitRange ITSELF — and the "only max/min" trap</h3>
<p>This is a detail few books mention and it surprises people. When you create a <code>Container</code>-type LimitRange, the apiserver <em>adds fields to it</em> before storing. Three rules, in this order:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">There is a <code>max</code> but no <code>default</code></div><div class="lz-nsub">⇒ <code>default</code> (default limit) = <code>max</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">There is a <code>default</code> but no <code>defaultRequest</code></div><div class="lz-nsub">⇒ <code>defaultRequest</code> = <code>default</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Still no <code>defaultRequest</code> but there is a <code>min</code></div><div class="lz-nsub">⇒ <code>defaultRequest</code> = <code>min</code></div></div></div>
</div>
<p>Consequence: a LimitRange that an admin thinks "only sets bounds" <em>silently sets defaults too</em>. Demo 01 reads the file <code>limitrange-chi-max-min.yaml</code> (it has only <code>min</code> and <code>max</code>) and applies the three rules:</p>
<div class="callout warn"><p><strong>A simulation, not kubectl.</strong> It keeps the apiserver's default-filling and validation rules exactly; it skips every other apiserver check. The first line of the output says so.</p></div>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/01-mac-dinh-cua-limitrange.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: SetDefaults_LimitRangeItem + ValidateLimitRange. Bỏ qua: mọi kiểm tra khác của apiserver.

--- Bạn viết (chi-khai-max-min, chỉ có min và max):
type: Container
min:
  cpu: 100m
  memory: 64Mi
max:
  cpu: 500m
  memory: 512Mi

--- Sau khi apiserver điền mặc định (cái bạn sẽ thấy khi kubectl get limitrange -o yaml):
type: Container
min:
  cpu: 100m
  memory: 64Mi
max:
  cpu: 500m
  memory: 512Mi
default:
  cpu: 500m
  memory: 512Mi
defaultRequest:
  cpu: 500m
  memory: 512Mi</div>
<p>Look at <code>defaultRequest</code>: it <strong>equals <code>max</code></strong> (500m, 512Mi), not <code>min</code>. Rule 1 runs first and creates <code>default = max</code>, then rule 2 makes <code>defaultRequest = default</code>; rule 3 (take <code>min</code>) only has room when nothing is set yet. So every container that forgets to declare will <em>reserve exactly the ceiling</em> — very wasteful.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — declaring only min/max and thinking there are no defaults.</strong> Your cluster will have defaults, and the default request = the ceiling. Three containers that forgot to declare reserve like three of the largest allowed containers; the requests.cpu quota runs dry quickly. How to avoid it: always declare <em>both</em> <code>default</code> and <code>defaultRequest</code> explicitly, then after creating run <code>kubectl get limitrange NAME -o yaml</code> to read what the apiserver filled in.</p></div>
<p>The rest of the output is the second safety net: <strong>the LimitRange itself is also validated</strong>. The <code>tu-mau-thuan</code> file sets a <code>min</code> of 300m greater than the <code>max</code> of 200m, a default request of 500m greater than the default limit of 250m… the apiserver rejects it at creation time with the messages below, so you cannot build a self-contradicting LimitRange.</p>
<div class="out">--- LimitRange tự mâu thuẫn (tu-mau-thuan) bị chính apiserver từ chối ngay lúc tạo:
  spec.limits[0].min[cpu]: Invalid value: "300m": min value 300m is greater than max value 200m
  spec.limits[0].defaultRequest[cpu]: Invalid value: "500m": default request value 500m is greater than max value 200m
  spec.limits[0].defaultRequest[cpu]: Invalid value: "500m": default request value 500m is greater than default limit value 250m
  spec.limits[0].default[cpu]: Invalid value: "300m": min value 300m is greater than default value 250m
  spec.limits[0].default[cpu]: Invalid value: "200m": default value 250m is greater than max value 200m

--- LimitRange chuẩn của team-web: hợp lệ (0 lỗi)</div>
<p>But this net only checks the numbers <em>within the same LimitRange</em> against each other. It does <strong>not</strong> check a default value against what a dev declared in a pod — that is the trap in section 6.</p>
<div class="callout ok"><p><strong>Verification sources (master branch, read on 10/12/2026):</strong> the rules that fill defaults into the LimitRange itself are the function <code>SetDefaults_LimitRangeItem</code> in <code>pkg/apis/core/v1/defaults.go</code>; the rules rejecting a contradictory LimitRange are <code>ValidateLimitRange</code> in <code>pkg/apis/core/validation/validation.go</code>. You do not need the function names to follow the lesson.</p></div>
<h3>5. The dev forgot: what the pod receives, and what the quota sees</h3>
<p>The filling rule: for <em>each resource key separately</em> (cpu alone, memory alone), if the container <strong>does not have</strong> that key in <code>limits</code> then <code>default</code> is filled in; if it <strong>does not have</strong> it in <code>requests</code> then <code>defaultRequest</code> is filled in. Whatever the container already declared is <em>kept</em>. Init containers are handled the same way. Step 0 of the diagram (request = limit) runs <em>first</em> and therefore affects the result:</p>
<table><thead><tr><th>The container declares</th><th>Result (with the LimitRange from section 3)</th></tr></thead><tbody>
<tr><td>nothing</td><td>request = <code>defaultRequest</code> (100m/128Mi), limit = <code>default</code> (250m/256Mi)</td></tr>
<tr><td>only a limit</td><td>request = that same limit (step 0); the LimitRange does <em>not</em> fill a request because the key is already present</td></tr>
<tr><td>only a request</td><td>limit = <code>default</code> — if the request is larger than <code>default</code> the pod breaks (section 6)</td></tr>
<tr><td>both</td><td>kept as is, then checked against min/max/ratio</td></tr>
</tbody></table>
<p>Demo 02 runs the same <code>worker</code> Deployment (generated with <code>kubectl create deployment … --dry-run=client</code>, a real command — see section 11) through three scenarios. Each pod of the Deployment is tried separately with fake names <code>worker-1…</code>. To see exactly what the LimitRange rescues, scenario A has only the quota (as in lesson 8.1) and scenario B adds the LimitRange:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/02-chen-mac-dinh-va-quota.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Chuỗi giữ đúng thứ tự: mặc định hoá của apiserver → LimitRanger (sửa) → kiểm hợp lệ → LimitRanger (kiểm) → ResourceQuota. Bỏ qua: ReplicaSet/controller thật, init container.

=== A. Chỉ có ResourceQuota (chưa có LimitRange) ===
worker-1: pods "worker-1" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox
worker-2: pods "worker-2" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox
worker-3: pods "worker-3" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox

=== B. ResourceQuota + LimitRange defaults-and-bounds ===
worker-1: được tạo
worker-2: được tạo
worker-3: được tạo
Pod worker-3 sau khi LimitRanger điền:
  busybox: requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi
  annotation kubernetes.io/limit-ranger: LimitRanger plugin set: cpu, memory request for container busybox; cpu, memory limit for container busybox

=== C. Container chỉ khai limit (cpu 200m, memory 128Mi) — request lấy từ đâu? ===
  busybox: requests cpu=200m,memory=128Mi · limits cpu=200m,memory=128Mi
  annotation: (không có — LimitRanger không phải điền gì)

=== D. Mức dùng quota sau kịch bản B (3 pod worker) ===
Quota              Resource         Used   Hard
compute-resources  pods             3      8
compute-resources  requests.cpu     300m   2
compute-resources  requests.memory  384Mi  3Gi
compute-resources  limits.cpu       750m   4
compute-resources  limits.memory    768Mi  6Gi</div>
<p>Read the result in order:</p>
<ol>
<li><strong>A:</strong> the quota alone blocks all three pods with <code>must specify limits.cpu for: busybox; …</code> (<code>busybox</code> is the container name that <code>kubectl create deployment</code> derives from the image name).</li>
<li><strong>B:</strong> the same three pods are created. A pod receives <code>requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi</code>, and the apiserver records that in the pod's <code>kubernetes.io/limit-ranger</code> annotation. It is the trace telling you the values were <em>filled in by the LimitRange</em>, not declared by the dev.</li>
<li><strong>C:</strong> the container that declared only a limit gets a request equal to the limit (200m/128Mi) and <em>no annotation</em> — the LimitRange had nothing to do. That is step 0 of the diagram.</li>
<li><strong>D:</strong> the quota counts exactly the values <em>that were filled in</em>: 3 pods × 100m = 300m requests.cpu, 3 × 250m = 750m limits.cpu. The quota does not know the dev forgot; it only sees the final numbers.</li>
</ol>
<div class="callout ok"><p><strong>A side benefit:</strong> when the LimitRange has defaults for <em>both CPU and memory</em>, no pod in the namespace stays in the <strong>BestEffort</strong> QoS class (a pod declaring nothing at all — the <em>Pod Quality of Service Classes</em> page, linked at the end) because every container has a request/limit. If every container has request equal to limit for both keys the pod is <strong>Guaranteed</strong>; the configuration in section 3 makes the request smaller than the limit, so default pods fall in the <strong>Burstable</strong> class.</p></div>
<div class="callout ok"><p><strong>Verification sources (master branch, read on 10/12/2026):</strong> the per-key filling rule is the function <code>mergeContainerResources</code> and the annotation name is the constant <code>limitRangerAnnotation</code>, both in <code>plugin/pkg/admission/limitranger/admission.go</code>.</p></div>
<h3>6. Floor, ceiling, limit/request ratio — and the trap of a request larger than the default limit</h3>
<p>After filling in defaults, the LimitRanger <em>checks</em> every container. Three checks, three messages — read them carefully because they are the messages you will meet in <code>kubectl describe rs</code>:</p>
<table><thead><tr><th>Check</th><th>Rejected when</th><th>Message (from the source code)</th></tr></thead><tbody>
<tr><td>min</td><td>no request, or request/limit below <code>min</code></td><td><code>minimum cpu usage per Container is 50m, but request is 10m</code></td></tr>
<tr><td>max</td><td>no limit, or limit/request above <code>max</code></td><td><code>maximum cpu usage per Container is 1, but limit is 2</code></td></tr>
<tr><td>ratio</td><td>limit &gt; request × ratio; or either is missing/zero</td><td><code>cpu max limit to request ratio per Container is 4, but provided ratio is 10.000000</code></td></tr>
</tbody></table>
<p>Why a <strong>ratio</strong>? The API field description calls it the "max burst". A container that asks for 100m but may use up to 1 CPU means the cluster <em>promised</em> room for 100m and <em>hopes</em> the rest is idle; if dozens of containers burst together the node is overloaded. A low ratio forces devs to declare requests close to reality. A ratio of 1 means request equals limit (the Guaranteed class).</p>
<p>Demo 03 tries five Deployments against the same LimitRange (no quota, so that only the LimitRange shows) — each Deployment generated by <code>kubectl set resources --local</code>, a real command, see section 11 — plus three PVCs:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/03-can-tren-can-duoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: minConstraint, maxConstraint, limitRequestRatioConstraint, PersistentVolumeClaimValidateLimitFunc (admission.go, nhánh master 10/12/2026).
Bỏ qua: thứ tự các lỗi khi có nhiều lỗi cùng lúc (trong mã thật là thứ tự duyệt map, không cố định).

# deploy-vuot-max.yaml — limit cpu = 2, trong khi max = 1
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2
# deploy-duoi-min.yaml — request cpu = 10m, trong khi min = 50m
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: minimum cpu usage per Container is 50m, but request is 10m
# deploy-ti-le.yaml — request cpu 100m, limit cpu 1 ⇒ tỉ lệ 10, trần là 4
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: cpu max limit to request ratio per Container is 4, but provided ratio is 10.000000
# deploy-xung-dot.yaml — chỉ khai request cpu = 600m; limit mặc định là 250m
  TỪ CHỐI (pod-validation): Pod "worker-1" is invalid: spec.containers[0].resources.requests[cpu]: Invalid value: "600m": must be less than or equal to cpu limit of 250m
# deploy-chi-limit.yaml — đối chứng: chỉ khai limit 200m/128Mi
  ĐƯỢC TẠO

# PVC — LimitRange loại PersistentVolumeClaim: min 1Gi, max 10Gi
  pvc-nho (500Mi): persistentvolumeclaims "pvc-nho" is forbidden: minimum storage usage per PersistentVolumeClaim is 1Gi, but request is 500Mi
  pvc-vua (5Gi): được tạo
  pvc-to (20Gi): persistentvolumeclaims "pvc-to" is forbidden: maximum storage usage per PersistentVolumeClaim is 10Gi, but request is 20Gi</div>
<p>Things to read off the output:</p>
<ul>
<li>The first three messages all begin <code>pods "…" is forbidden</code> — that is an <strong>HTTP 403</strong> from the LimitRanger (step 3 of the diagram), as the docs say. When a pod breaks several rules at once the code merges the errors into the form <code>[error1, error2]</code>; the <strong>order of the errors is not fixed</strong> (the apiserver iterates over a map), so do not write a script that compares the whole string.</li>
<li><code>pvc-nho</code> and <code>pvc-to</code> are stopped by the PersistentVolumeClaim-type LimitRange; <code>pvc-vua</code> (5Gi) passes. For PVCs the LimitRange does <em>not</em> fill defaults (storage is a required PVC field), it only checks min/max of <code>requests.storage</code>.</li>
<li>The <code>deploy-xung-dot</code> line is very different: <code>Pod "…" is invalid</code> — not "forbidden". That is the next point.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — a request larger than the default limit.</strong> A dev declares only <code>requests.cpu: 600m</code> and no limit. The LimitRange fills in the default limit <code>250m</code> — smaller than the request. The pod now has request 600m &gt; limit 250m, and <em>the Pod validation itself</em> (not the LimitRange) rejects it: <code>must be less than or equal to cpu limit of 250m</code>. The LimitRange docs use exactly this example (request 700m, default limit 500m) and state plainly that <em>"a LimitRange does not check the consistency of the default values it applies"</em>. Step 2 of the diagram comes <em>after</em> the filling, so the error looks like the dev's fault although the cause is the admin's default. How to avoid it: set <code>default</code> wide enough that most sensible requests sit below it; tell devs to declare <em>both</em> or nothing.</p></div>
<p>(A note on wording: the current docs page prints the error as <code>spec.containers[0].resources.requests: Invalid value: "700m": must be less than or equal to cpu limit</code>; the master-branch source (see the sources box at the end of this section) prints <code>…requests[cpu]…cpu limit of 250m</code>. The simulation follows the source; on your cluster the text may differ slightly by version — the meaning is the same.)</p>
<p>One more detail of LimitRange validation: for resources that may not be overcommitted (hugepages and extended resources such as GPUs), <code>default</code> and <code>defaultRequest</code> must be <strong>equal</strong> if both are declared — because such resources have no "ask little, use a lot" notion. You will need this for GPU nodes (chapter 7 and project milestone 7).</p>
<div class="callout ok"><p><strong>Verification sources (master branch, read on 10/12/2026):</strong> the three checks are the functions <code>minConstraint</code>, <code>maxConstraint</code>, <code>limitRequestRatioConstraint</code> in <code>plugin/pkg/admission/limitranger/admission.go</code>; the default = defaultRequest rule for hugepages/GPU is in <code>ValidateLimitRange</code>; the "request ≤ limit" message comes from Pod validation. Error wording may differ slightly between versions.</p></div>
<h3>7. LimitRange and ResourceQuota: two halves of one fence</h3>
<p>The two objects are often confused because both talk about "limits". How to remember: <strong>the LimitRange looks at each appliance, the quota looks at the whole apartment</strong>.</p>
<table><thead><tr><th>Question</th><th>LimitRange</th><th>ResourceQuota</th></tr></thead><tbody>
<tr><td>Scope</td><td>each container / pod / PVC</td><td>the namespace total</td></tr>
<tr><td>Fills defaults?</td><td>yes (containers)</td><td>never</td></tr>
<tr><td>Demands request/limit?</td><td>no; only checks what is there</td><td>yes, if the quota has cpu/memory keys</td></tr>
<tr><td>Counts objects?</td><td>no</td><td>yes (<code>pods</code>, <code>count/…</code>)</td></tr>
<tr><td>Position in chain</td><td>early (mutate) + middle (validate)</td><td>last</td></tr>
<tr><td>Message when it blocks</td><td><code>maximum cpu usage per Container…</code></td><td><code>exceeded quota: …</code> / <code>must specify …</code></td></tr>
</tbody></table>
<p>This is why they travel together: the quota demands that every container declare request/limit but does not help anyone declare; the LimitRange fills in on forgetting and blocks over-large declarations, while the quota handles the total. Without a LimitRange, a CronJob from another team that unexpectedly declares no resources gives the whole team 403 errors; without a quota, the LimitRange limits each pod but a Deployment with 500 replicas still swallows the cluster.</p>
<p>A consequence few people compute: <strong>the default values are a capacity decision</strong>. If every pod uses the defaults, how many pods does the quota allow? Demo 05 is just division — you can redo it on paper:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/05-suc-chua-theo-mac-dinh.mjs</code></pre>
<p>The output below is Vietnamese because it is the real demo result. Reading guide: the columns are <em>quota key</em>, <em>Hard</em> (the quota limit), <em>what each pod uses</em> (the default value) and <em>maximum number of pods</em> (Hard divided by that value). The pod count allowed is the <strong>smallest</strong> of the five rows, 8, caused by the <code>pods</code> key. The last two lines say: if <code>defaultRequest.cpu</code> goes from 100m to 500m, <code>requests.cpu</code> allows only 4 pods instead of 20 — so the default is a capacity decision, not just a convenience.</p>
<div class="out">PHÉP TÍNH (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giả định: mọi pod có 1 container, đều dùng đúng giá trị mặc định; chỉ xét quota compute-resources của team-web. Bạn tự tính lại được bằng phép chia.

Khoá quota       Hard  Mỗi pod dùng  Số pod tối đa
requests.cpu     2     100m          20
requests.memory  3Gi   128Mi         24
limits.cpu       4     250m          16
limits.memory    6Gi   256Mi         24
pods             8     1             8

Số pod tối đa = giá trị NHỎ NHẤT = 8, do: pods
Đổi defaultRequest cpu từ 100m lên 500m:
  requests.cpu cho 4 pod (thay vì 20) — nên con số mặc định là một quyết định về sức chứa, không chỉ là tiện lợi.</div>
<p>With the defaults from section 3 the <strong><code>pods</code> key runs out first</strong> (8 pods), CPU/memory are not yet touched. But if the admin raises <code>defaultRequest.cpu</code> to 500m "to be safe", the same quota has room for only 4 pods. The default numbers must therefore be discussed together with the quota numbers, never chosen alone.</p>
<p>A third thing connects the lessons: the quota is a <em>ceiling</em>, not a reservation (lesson 8.1 section 8). A pod that passes both the LimitRange and the quota can still be <code>Pending</code> if no node has room for its <em>request</em> — then the room-assigner is the scheduler (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>), and the request the LimitRange filled in is exactly the number the scheduler uses.</p>
<h3>8. Checking with --dry-run=server: try before creating, and why trying a Deployment shows no error</h3>
<p>There are three ways to "try without creating" with <code>kubectl</code>, and they differ in <em>who</em> answers:</p>
<table><thead><tr><th>Way</th><th>Who checks</th><th>Does the LimitRange run?</th></tr></thead><tbody>
<tr><td><code>--dry-run=client</code></td><td>only kubectl on your machine; no server call</td><td>no</td></tr>
<tr><td><code>--dry-run=server</code></td><td>the real apiserver runs the whole admission chain but does not write to etcd</td><td>yes</td></tr>
<tr><td><code>kubectl apply</code> / <code>create</code></td><td>the real apiserver, and it writes</td><td>yes</td></tr>
</tbody></table>
<p>The <em>API Concepts</em> page describes dry-run: the request is evaluated through the typical stages (admission chain, validation, merge) up until persisting to storage; Kubernetes <strong>guarantees</strong> a dry-run request is not persisted and has no other side effects; all built-in admission plugins support dry-run. With kubectl the flag is <code>--dry-run=server</code> (<code>kubectl create</code> explains: "if server strategy, submit server-side request without persisting the resource").</p>
<p>The trap is <em>which object</em> you try. Recall the warning box in section 2: the LimitRanger looks only at Pods and PVCs. Demo 04 simulates both cases with the <em>very same Deployment whose cpu limit is 2</em> (over <code>max</code> = 1):</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/04-dry-run-server.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: SupportsAttributes của LimitRanger (chỉ Pod và PersistentVolumeClaim); trang api-concepts#dry-run (dry-run chạy cả chuỗi admission nhưng không ghi, không tác dụng phụ).
Bỏ qua: mọi thứ khác của apiserver. Đây là mô phỏng, không phải đầu ra của kubectl.

1) Deployment worker (limit cpu 2 &gt; max 1):
   LimitRanger có nhìn tới kind Deployment không? false
   ⇒ dry-run=server trên Deployment: KHÔNG có lỗi LimitRange (Deployment chỉ là bản mô tả; pod chưa tồn tại).

2) Pod được sinh từ template của nó:
   LimitRanger có nhìn tới kind Pod không? true
   dry-run=server trên Pod: TỪ CHỐI — pods "worker-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2

3) Pod hợp lệ không khai tài nguyên, dry-run=server:
   kết quả: qua
   thứ bạn thấy trong -o yaml: busybox requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi
   annotation: LimitRanger plugin set: cpu, memory request for container busybox; cpu, memory limit for container busybox
   quota Used.pods sau dry-run: 0 (dry-run không ghi nhận mức dùng)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Try the Deployment</span><span class="lz-t"><code>apply --dry-run=server</code></span><span class="lz-d">passes — the LimitRanger ignores Deployments</span></div>
  <div class="lz-step"><span class="lz-k">Really apply</span><span class="lz-t">the Deployment is stored</span><span class="lz-d">green, but no pod exists yet</span></div>
  <div class="lz-step"><span class="lz-k">The controller creates pods</span><span class="lz-t">the ReplicaSet calls create Pod</span><span class="lz-d">the pod passes the LimitRanger → rejected</span></div>
  <div class="lz-step"><span class="lz-k">The trace</span><span class="lz-t"><code>describe rs</code>: <code>FailedCreate</code></span><span class="lz-d">the "forbidden" message lives here</span></div>
</div>
<p>The right way to pre-check a workload is to use a <em>pod</em> as the test object. The two commands below are of the type "run on your cluster" (section 11 has the full version) — they return the pod with defaults already filled in as YAML, <strong>without</strong> creating the pod:</p>
<pre><code class="language-bash"># a test pod from the quick command; -o yaml prints the object AFTER the LimitRanger filled it in
kubectl run thu --image=busybox:1.36 -n team-web --dry-run=server -o yaml -- sleep 3600

# or: try a hand-written Pod (pod-thu.yaml has cpu limit = 2, above max = 1)
kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints a Pod YAML in which <code>spec.containers[0].resources</code> already has <code>requests</code> 100m/128Mi and <code>limits</code> 250m/256Mi, and <code>metadata.annotations</code> has the <code>kubernetes.io/limit-ranger</code> key with the text <code>LimitRanger plugin set:</code>; <code>kubectl get pods -n team-web</code> afterwards shows <em>no</em> pod called <code>thu</code>. Done when you predicted the values before running. The second command (a pod with cpu limit 2, above max 1) reports a <code>forbidden</code> error containing <code>maximum cpu usage per Container</code> immediately, with no YAML.</p></div>
<p>Two small notes: <code>kubectl diff</code> also relies on the server but compares with the existing state rather than showing what a pod will receive; and with admission webhooks, dry-run works only if the webhook declares <code>sideEffects</code> as <code>None</code> (or <code>NoneOnDryRun</code>) (API Concepts page) — otherwise the dry-run request may be rejected.</p>
<h3>9. Three more traps: no retroactivity, two LimitRanges, and a default that is too small</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a LimitRange and assuming old pods were filled in.</strong> The docs state it plainly: a LimitRange is checked <em>only at the Pod admission stage</em>, not on running pods; if you add or modify a LimitRange the existing pods <em>continue unchanged</em>. The LimitRanger even ignores ordinary pod updates (a pod's containers cannot change after creation). To make a Deployment's pods receive new values the controller must create new pods: <code>kubectl rollout restart deployment …</code>. An old pod has no <code>kubernetes.io/limit-ranger</code> annotation — the sign that it was created before the LimitRange.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — two LimitRanges in the same namespace.</strong> The docs: "if two or more LimitRange objects exist in the namespace, it is <em>not deterministic</em> which default value will be applied". Min/max apply from both. How to avoid it: <strong>one LimitRange per namespace</strong>, each <code>type</code> appearing once (the apiserver also reports "Duplicate" if a <code>type</code> repeats inside one object). When changing, edit the old object rather than adding a new one.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a default so small it kills the app.</strong> A default is a number applied to <em>every</em> container that forgot, including the one that genuinely needs more. Exceeding the <strong>memory limit</strong> gets the container killed by the kernel (<code>OOMKilled</code>, exit code 137 — the same 137 that builds on the cuongthai.com VPS once hit, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">deploy-vps 8.1</a>); exceeding the <strong>CPU limit</strong> only slows it down (throttling). How much memory a Node.js process (Express + Prisma, or Next.js) uses must be <em>measured</em>, not guessed. How to avoid it: choose defaults from real measurements (<code>kubectl top</code>, Prometheus), start generous and tighten later; and teach devs that the default is only a safety net — a serious workload declares its own.</p></div>
<h3>10. The attacker's corner and incidents: what a LimitRange stops and what it does not</h3>
<p>Suppose a CI token of the web team leaks and the holder creates crypto-mining pods in <code>team-web</code>. The LimitRange helps in three places: each container is stopped at <code>max</code> (it cannot ask for 64 CPUs in one container); the "ask 100m but burst to 1 CPU" style is stopped by the ratio; a pod declaring nothing still receives a default limit instead of running unbounded (no more BestEffort). But the LimitRange does <strong>not</strong> limit <em>how many</em> — 1000 small pods are still 1000 pods — so the quota (lesson 8.1) must accompany it. It also does <strong>not detect</strong> bad behaviour: a mining pod within the ceiling still runs; detection belongs to audit logs (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) and monitoring.</p>
<ul>
<li><strong>Who may edit a LimitRange?</strong> Whoever holds <code>update</code>/<code>delete</code> on <code>limitranges</code> can remove their own fence. Like the quota, only the platform team should have this right (RBAC, chapter 5).</li>
<li><strong>Not a security boundary between teams.</strong> It guards against resource encroachment, not against reading data or cross-namespace network calls; those are NetworkPolicy and RBAC (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>).</li>
<li><strong>It only acts when a pod is created.</strong> A pod that slipped in before the LimitRange existed (section 9) keeps running as it is — one reason to create the LimitRange <em>together</em> with the namespace, not afterwards.</li>
</ul>
<p><strong>A real incident: Blue Matador, June 2019.</strong> Blue Matador (an infrastructure-monitoring company) published the post-mortem <a href="https://www.bluematador.com/blog/post-mortem-kubernetes-node-oom" target="_blank" rel="noopener">"Post Mortem: Kubernetes Node OOM"</a> (posted 9 July 2019; incidents on 15–16 June 2019; listed in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue). Their nodes kept raising <code>SystemOOM</code> events and pods were killed and restarted. The author deduced that the pods of a third-party application (a fluentd log shipper) were taking all the node's memory, and wrote: "I did not specify any resource requests or limits". The lesson they drew: "Specify resource limits, especially for third-party applications". An honest caveat: the author admits not finding a root cause for every symptom (for example the disk-related part), so this is an example of <em>missing memory limits</em>, not a complete explanation of everything that went wrong.<br><strong>How a LimitRange/quota prevents it:</strong> a pod that declares nothing gets the LimitRange <code>default</code> (limit) and <code>defaultRequest</code>. A pod that balloons in memory is then killed by the kernel <em>on its own</em> (<code>OOMKilled</code>, only that pod restarts) instead of dragging the whole node into <code>SystemOOM</code>, and the scheduler knows how much the pod needs so it can place it correctly. The ResourceQuota holds the namespace total. Two conditions: the LimitRange must exist <em>in the namespace where that pod runs</em> and be in place <em>before</em> the pod is created (section 9 — no retroactivity).</p>
<h3>11. Run it step by step</h3>
<p>There are two parts. Part 1 is <strong>really run on the authoring machine</strong> (kubectl, client side only, no cluster needed) — it generates the Deployments that demos 02–04 read back. Part 2 is what <strong>you type on your own cluster</strong> (needs the cluster from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — building the lab</a>); the authoring machine has no cluster so I do <em>not</em> paste result tables.</p>
<p><strong>Part 1 — real kubectl client (v1.34.1), file 05-kubectl.sh</strong></p>
<pre><code class="language-bash">export KUBECONFIG=tmp/kube-trong     # an empty file: do not read the machine config
kubectl create deployment worker -n team-web --image=busybox:1.36 --replicas=3 --dry-run=client -o yaml -- sleep 3600
kubectl set resources -f deploy-khong-khai.yaml --local --limits=cpu=200m,memory=128Mi -o yaml</code></pre>
<p>An honest note: <code>kubectl run --dry-run=client</code> <em>still wants a connection to the apiserver</em> (version 1.34.1 on the authoring machine says "connection refused"), so I used <code>create deployment</code>. On your cluster <code>kubectl run</code> works.</p>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- Deployment worker: KHÔNG khai tài nguyên, 3 bản sao
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: worker
  name: worker
  namespace: team-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: worker
  strategy: {}
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}
--- chỉ khai limit (kubectl set resources --local)
        resources:
          limits:
            cpu: 200m
            memory: 128Mi
status: {}</div>
<p>The remaining four variants (<code>--requests=cpu=600m</code>; <code>--requests=cpu=2,… --limits=cpu=2,…</code>; <code>--requests=cpu=10m,…</code>; <code>--requests=cpu=100m… --limits=cpu=1,…</code>) are also produced by real commands — file <code>05-kubectl.txt</code>. I only cut the <code>resources:</code> part of each:</p>
<div class="out">--- chỉ khai request cpu 600m (tạo xung đột với limit mặc định 250m)
        resources:
          requests:
            cpu: 600m
status: {}
--- limit vượt max (cpu 2, bộ nhớ 512Mi)
        resources:
          limits:
            cpu: "2"
            memory: 512Mi
          requests:
            cpu: "2"
            memory: 256Mi
status: {}
--- request dưới min (cpu 10m)
        resources:
          limits:
            cpu: 40m
            memory: 128Mi
          requests:
            cpu: 10m
            memory: 128Mi
status: {}
--- tỉ lệ limit/request quá cao (cpu 100m → 1)
        resources:
          limits:
            cpu: "1"
            memory: 256Mi
          requests:
            cpu: 100m
            memory: 128Mi
status: {}</div>
<p>Every YAML file in this lesson (including the hand-written LimitRanges) is read back by js-yaml in demo 07, to be sure there is no indentation error:</p>
<div class="out">de-luyen-limitrange.yaml (1 tài liệu)
  LimitRange: dev-x/gioi-han-dev
de-luyen-pod-limit1.yaml (1 tài liệu)
  Pod: dev-x/pod-limit-1-cpu
deploy-chi-limit.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-duoi-min.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-khong-khai.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-ti-le.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-vuot-max.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-xung-dot.yaml (1 tài liệu)
  Deployment: team-web/worker
limitrange-chi-max-min.yaml (1 tài liệu)
  LimitRange: team-iot/chi-khai-max-min
limitrange-team-web.yaml (1 tài liệu)
  LimitRange: team-web/defaults-and-bounds
limitrange-tu-mau-thuan.yaml (1 tài liệu)
  LimitRange: team-iot/tu-mau-thuan
pod-thu.yaml (1 tài liệu)
  Pod: team-web/pod-thu
pvc-demo.yaml (3 tài liệu)
  PersistentVolumeClaim: team-web/pvc-nho
  PersistentVolumeClaim: team-web/pvc-vua
  PersistentVolumeClaim: team-web/pvc-to
quota-team-web.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources
  ResourceQuota: team-web/object-counts

Tổng: 17 tài liệu YAML đọc được</div>
<p><strong>Part 2 — on your kind cluster</strong></p>
<pre><code class="language-bash"># A. namespace and the quota from lesson 8.1 (no LimitRange yet)
kubectl create namespace team-web
kubectl apply -f chay/cka-8-2-limit-range/quota-team-web.yaml

# B. a Deployment with no resources: the quota blocks it
kubectl apply -f chay/cka-8-2-limit-range/deploy-khong-khai.yaml
kubectl get deploy,rs,pods -n team-web
kubectl describe rs -n team-web | grep -B1 -A2 FailedCreate

# C. add the LimitRange and let the controller recreate pods
kubectl apply -f chay/cka-8-2-limit-range/limitrange-team-web.yaml
kubectl get limitrange defaults-and-bounds -n team-web -o yaml
kubectl rollout restart deployment worker -n team-web
kubectl get pods -n team-web -l app=worker
kubectl get pods -n team-web -l app=worker -o jsonpath='{.items[0].metadata.annotations}'
kubectl describe quota compute-resources -n team-web

# D. break the ceiling: delete the old one and apply the cpu-limit-2 version
kubectl delete deployment worker -n team-web
kubectl apply -f chay/cka-8-2-limit-range/deploy-vuot-max.yaml
kubectl describe rs -n team-web | grep -A2 FailedCreate

# E. dry-run=server: try a Pod, create nothing
kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <strong>Step B:</strong> <code>get deploy,rs,pods</code> shows the <code>worker</code> Deployment with no ready pods (0/3) and no pods; <code>describe rs</code> has a <code>Warning</code> event with reason <code>FailedCreate</code>, whose message contains <code>failed quota: compute-resources: must specify</code> and names container <code>busybox</code>. <strong>Step C:</strong> <code>get limitrange -o yaml</code> shows the section 3 values (the file is complete so no unexpected field is added); after <code>rollout restart</code>, three <code>worker-…</code> pods run (READY 1/1, STATUS Running); a pod's annotations contain the <code>kubernetes.io/limit-ranger</code> key with the text <code>LimitRanger plugin set:</code> naming cpu, memory request and limit for container <code>busybox</code>; <code>describe quota</code> shows <code>requests.cpu</code> Used = 300m, <code>requests.memory</code> = 384Mi, <code>limits.cpu</code> = 750m, <code>pods</code> = 3 (once the old pods are fully gone; while the old ReplicaSet is shutting down you may briefly see other numbers). <strong>Step D:</strong> no new pod; <code>describe rs</code> has <code>FailedCreate</code> with <code>maximum cpu usage per Container is 1, but limit is 2</code>. <strong>Step E:</strong> the command reports <code>forbidden</code> with the same <code>maximum cpu usage per Container</code> text and prints no YAML. <strong>Done when</strong> you <em>predicted</em> the Used value of <code>requests.cpu</code> in step C by hand multiplication (3 × 100m) before checking.</p></div>
<h3>12. How cuongthai.com handles this today — and when a LimitRange becomes worth it</h3>
<p>cuongthai.com is a 6 GB RAM VPS running Docker Compose, with <strong>no namespaces and no LimitRange</strong>. What it has is the consequence of <em>having no defaults</em>: one thing eating everybody's share. Building directly on the VPS was once killed by the operating system for lack of RAM (exit code 137) when builds ran in parallel, and the build cache once swelled to 7.6 GB on the very disk that holds PostgreSQL (cuongthai.com's own operations notes). Docker's default is "unlimited" — exactly what LimitRange was born to patch.</p>
<p>cuongthai.com's answer is <em>moving the heavy work to another machine</em> (build at home). For one person and one VPS that is the right answer. If you want to limit each service on a single machine, Compose has memory/CPU limit attributes per service (see lesson <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">docker 2.5</a>) — but you must <em>remember to write it for every service</em>, and forgetting one leaves that service with no ceiling. What a LimitRange adds: it is a default <em>for the whole namespace</em>, set once, applied to everything created later.</p>
<div class="callout ok"><p><strong>When it is worth it:</strong> two or more teams (or dev/staging/prod) share a cluster; CI runs jobs inside the cluster; an outsourcing project divides a cluster among groups; or you do not trust every workload to declare request/limit — above all when a ResourceQuota already demands them. <strong>When it is not needed yet:</strong> a cluster for exactly one team, or one VPS + Compose like cuongthai.com — watching RAM/disk and setting per-service limits is enough.</p></div>
<h3>13. How companies do it</h3>
<ul>
<li><strong>The LimitRange is born with the namespace.</strong> Namespace + ResourceQuota + LimitRange (+ default-deny NetworkPolicy, lesson 8.3) are created from one bootstrap kit in Git (Kustomize or Helm), nobody types them. Changing a default goes through a pull request / change request.</li>
<li><strong>Numbers have a basis.</strong> Defaults and bounds come from real usage (Prometheus, <code>kubectl top</code>), agreed with the team and reviewed periodically. The defaults are discussed <em>together</em> with the quota (section 7).</li>
<li><strong>Devs are not surprised.</strong> Internal docs say "your namespace has LimitRange X: the default is…, the maximum is…". The <code>maximum … per Container</code> message appears in the troubleshooting guide; the "request larger than the default limit" error (section 6) is documented separately.</li>
<li><strong>Check before merge.</strong> The pipeline runs <code>kubectl apply --dry-run=server</code> on a sample pod or on the real manifests to catch LimitRange/quota errors early — remember section 8: trying a Deployment is not enough.</li>
<li><strong>Narrow edit rights</strong> (platform team only) and a recorded emergency path. <strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but LimitRange, quota and dividing the cluster among teams remain the job of your platform team.</li>
</ul>
<div class="note-ct"><p><strong>What an intern DevOps will meet in the first week on a project:</strong> a ticket like "my pod will not start, it says <code>maximum cpu usage per Container is …</code>" or "I declared only a request and the pod is <code>invalid</code>". Your job: <code>describe rs</code> to get the exact message → <code>kubectl get limitrange -o yaml</code> to read the namespace's bounds and defaults → compare with the dev's manifest → answer with concrete numbers ("your limit is 2, the ceiling is 1"). Do <em>not</em> edit the LimitRange to let it through — ask the namespace owner.</p></div>
<h3>14. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "A dev forgot to declare request/limit. What happens if the namespace has a quota? And with a LimitRange?"</strong></p>
<ul>
<li><em>Sample answer:</em> with a quota alone (containing cpu/memory keys) the pod is rejected with "must specify"; with a LimitRange the apiserver fills in default request/limit before reaching the quota, so the pod is created.</li>
<li><em>Follow-up:</em> why does the LimitRange "come before" the quota? — LimitRanger is an admission plugin early in the list, the quota is at the end.</li>
<li><em>Common mistake:</em> saying the LimitRange limits the namespace total (that is the quota).</li>
</ul>
<p><strong>Fresher level — "I ran kubectl apply --dry-run=server on a Deployment, no error, but the real apply produced no pods. Why?"</strong></p>
<ul>
<li><em>Sample answer:</em> LimitRanger checks Pods, not Deployments; the pods are created later by the ReplicaSet and blocked then. Look in <code>describe rs</code> for <code>FailedCreate</code>.</li>
<li><em>Follow-up:</em> how can you pre-check? — dry-run=server on a sample Pod taken from the template.</li>
<li><em>Common mistake:</em> hunting in container logs or the scheduler — the pod never existed.</li>
</ul>
<p><strong>1–2 years level — "A pod declares only cpu request 700m; the namespace has a LimitRange with default limit 500m. What happens, and who fixes it?"</strong></p>
<ul>
<li><em>Sample answer:</em> the LimitRanger fills limit 500m; request 700m &gt; limit so the Pod validation rejects with "is invalid … must be less than or equal to cpu limit". The dev fixes it by declaring a limit too (≥ 700m, ≤ max), or the admin raises <code>default</code>.</li>
<li><em>Follow-up:</em> why not "forbidden"? — the error comes from Pod validation (step 2), not the LimitRanger (step 3); a LimitRange does not check the consistency of the values it injects.</li>
<li><em>Common mistake:</em> blaming the dev for "writing it wrong" without looking at the namespace's LimitRange.</li>
</ul>
<p><strong>3+ years level — "Design the LimitRange for a ten-team cluster: how do you choose default, defaultRequest, max and ratio, and what are the risks?"</strong></p>
<ul>
<li><em>Sample answer:</em> take numbers from measured usage; <code>defaultRequest</code> close to typical usage, <code>default</code> wider so sensible requests sit below it; <code>max</code> set by the smallest node (a container cannot exceed a node); a ratio to stop excessive bursting; declare every field explicitly because the apiserver fills silently; check with dry-run in CI; review defaults together with the quota because they decide capacity; alert on OOMKilled/throttling after rollout.</li>
<li><em>Follow-up:</em> what if only min/max are declared? — the apiserver silently sets default = max and defaultRequest = default, so every container that forgets reserves the ceiling.</li>
<li><em>Common mistake:</em> setting a tiny default for all teams and then being surprised by mass OOMKilled.</li>
</ul>
<h3>15. A CKA-style task (a practice task written for this lesson, not a leaked exam)</h3>
<div class="callout warn"><p><strong>Suggested time: 7 minutes.</strong> (1) Create namespace <code>dev-x</code>. (2) Inside it create a LimitRange <code>gioi-han-dev</code>: a container that forgot gets limit <code>cpu 200m, memory 256Mi</code> and request <code>cpu 100m, memory 128Mi</code>; the CPU limit of each container is at most <code>500m</code>. (3) Prove with <code>--dry-run=server</code> that a <code>nginx:1.27</code> pod declaring nothing gets exactly the defaults, and that a pod asking for cpu limit <code>1</code> is rejected.</p></div>
<p><strong>Solution, command by command</strong> (a LimitRange has no imperative command so you need a YAML file — in the exam copy the skeleton from the docs page and edit it):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: gioi-han-dev
  namespace: dev-x
spec:
  limits:
    - type: Container
      default:
        cpu: 200m
        memory: 256Mi
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      max:
        cpu: 500m</code></pre>
<pre><code class="language-bash">kubectl create namespace dev-x
kubectl apply -f chay/cka-8-2-limit-range/de-luyen-limitrange.yaml
kubectl get limitrange gioi-han-dev -n dev-x -o yaml     # read what the apiserver filled in
kubectl run a --image=nginx:1.27 -n dev-x --dry-run=server -o yaml | grep -A8 'resources:'
kubectl create -f chay/cka-8-2-limit-range/de-luyen-pod-limit1.yaml --dry-run=server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>get limitrange</code> command shows exactly the fields you wrote (you declared both <code>default</code> and <code>defaultRequest</code>, so the apiserver adds nothing there); <code>kubectl run … --dry-run=server -o yaml</code> prints YAML with <code>requests</code> 100m/128Mi and <code>limits</code> 200m/256Mi; the last command reports <code>forbidden</code> with <code>maximum cpu usage per Container is 500m, but limit is 1</code>. <strong>Done when</strong> <code>kubectl get pods -n dev-x</code> shows no pod at all (a dry-run creates nothing).</p></div>
<p>To make sure the reasoning is right even without a cluster, a simulation re-runs exactly the three situations from the task's YAML file (<strong>a simulation, not kubectl output</strong>):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
LimitRange dev-x/gioi-han-dev: hợp lệ

Pod không khai tài nguyên: được tạo
  app: requests cpu=100m,memory=128Mi · limits cpu=200m,memory=256Mi
  annotation: LimitRanger plugin set: cpu, memory request for container app; cpu, memory limit for container app

Pod đòi limit cpu 1: pods "pod-limit-1-cpu" is forbidden: maximum cpu usage per Container is 500m, but limit is 1

Pod request 50m / limit 400m: được tạo
  app: requests cpu=50m,memory=128Mi · limits cpu=400m,memory=256Mi</div>
<p>Two exam tips: <code>kubectl explain limitrange.spec.limits</code> prints the field list in the exam terminal if you forget a name (<code>defaultRequest</code> or <code>defaultrequest</code>?); and always <code>get limitrange -o yaml</code> after creating, to know what the apiserver filled in.</p>
<div class="note-ct"><p><strong>LabFlow project — Milestone 8.</strong> Chapter 8 builds the "standard namespace for two teams". Lesson 8.1 gave you the quotas of <code>team-web</code> and <code>team-iot</code>; this lesson adds the second brick: a <code>defaults-and-bounds</code> LimitRange for each namespace (declare <code>default</code> and <code>defaultRequest</code> explicitly, created together with the namespace). Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> adds the default-deny NetworkPolicy and RBAC; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">8.5 — chapter 8 lab</a> finalises the whole bootstrap kit.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your kind cluster run steps A–C of section 11. Copy down the exact sentence containing <code>must specify</code> (step B) and the value of the <code>kubernetes.io/limit-ranger</code> annotation (step C).</li>
<li><strong>Predict first, then run:</strong> apply <code>deploy-xung-dot.yaml</code> (only a cpu request of 600m). Write down: does the error start with "forbidden" or "invalid"? From which step of the section 2 diagram? Then look at <code>describe rs</code>.</li>
<li>Do this in a SEPARATE namespace so two LimitRanges never share one (the section 9 trap): <code>kubectl create namespace team-iot</code> (skip if it exists from lesson 8.1), <code>kubectl apply -f chay/cka-8-2-limit-range/limitrange-chi-max-min.yaml</code> (the file already declares namespace <code>team-iot</code>), then <code>kubectl get limitrange chi-khai-max-min -n team-iot -o yaml</code>: is <code>defaultRequest</code> equal to <code>max</code> as in section 4? Clean up afterwards: <code>kubectl delete limitrange chi-khai-max-min -n team-iot</code>. Do <strong>not</strong> apply this file into <code>team-web</code>: it would become a second LimitRange there, the defaults turn "not deterministic" and its 500m max would block the later steps.</li>
<li>Run <code>kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server</code>, then <code>kubectl get pods -n team-web</code> to be sure there is no <code>pod-thu</code>. Then try the same with <code>kubectl apply --dry-run=server -f deploy-vuot-max.yaml</code> and explain why it does NOT report an error.</li>
<li>Keep step 4 but switch to a real Pod with cpu limit 2 and explain with the section 2 diagram: at which step does the error appear.</li>
</ol><p><strong>Done when:</strong> you answer all three questions "forbidden or invalid", "what is defaultRequest" and "why does the Deployment dry-run not report an error" <em>before</em> looking at the result.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">LimitRange</span><span class="v">a namespaced object setting defaults, floors/ceilings and a ratio for Container, Pod, PVC</span></div>
  <div class="kv"><span class="k">default / defaultRequest</span><span class="v">values injected into containers with no limit / request</span></div>
  <div class="kv"><span class="k">min / max</span><span class="v">a request may not be below min, a limit may not exceed max</span></div>
  <div class="kv"><span class="k">maxLimitRequestRatio</span><span class="v">limit divided by request may not exceed this — the "max burst"</span></div>
  <div class="kv"><span class="k">LimitRanger (admission plugin)</span><span class="v">the apiserver station that fills defaults then checks min/max/ratio for Pods and PVCs</span></div>
  <div class="kv"><span class="k">--dry-run=server</span><span class="v">the apiserver runs the whole admission chain but stores nothing</span></div>
  <div class="kv"><span class="k">QoS class</span><span class="v">BestEffort, Burstable, Guaranteed — derived from the pod's request/limit</span></div>
  <div class="kv"><span class="k">OOMKilled</span><span class="v">the container exceeded its memory limit and was killed by the kernel, exit code 137</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A LimitRange looks at each container/pod/PVC, a quota at the whole namespace; the LimitRanger is early in the admission chain, the quota last.</li>
<li>A container that forgot gets <code>default</code>/<code>defaultRequest</code> key by key for cpu/memory; declaring only a limit makes request = limit (step 0) and the LimitRange does not touch it.</li>
<li>Declaring only min/max makes the apiserver silently set default = max and defaultRequest = default — declare explicitly and read back with <code>get -o yaml</code>.</li>
<li>Breaking min/max/ratio is a 403 "forbidden"; a request larger than the default limit is "invalid" because a LimitRange does not check the consistency of the values it injects.</li>
<li><code>--dry-run=server</code> runs the whole admission chain but the LimitRanger only looks at Pods/PVCs — try a Pod, not a Deployment.</li>
<li>No retroactivity, one LimitRange per namespace, and choose defaults from real measurements because they decide the quota's capacity.</li>
</ul>
<p>📌 Further reading (official docs):</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">The source page: the 700m request vs 500m default limit example, and the warning about two LimitRanges.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">API Concepts — Dry-run</span><span class="lc-sub">The <code>dryRun</code> section: runs the whole admission chain but stores nothing, with no side effects.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/manage-resources/memory-constraint-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Configure Minimum and Maximum Memory Constraints for a Namespace</span><span class="lc-sub">The official task: create a min/max memory LimitRange and try violating pods.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">Why default request/limit decide whether a pod is BestEffort, Burstable or Guaranteed.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents from many companies — filter for CPU throttling, OOM, noisy neighbour.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Previous: 8.1 — ResourceQuota</span><span class="lc-sub">The other half of the fence: the total ceiling per namespace.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Next: 8.3 — Multi-tenancy patterns</span><span class="lc-sub">Combine quota, LimitRange, NetworkPolicy and RBAC into one namespace bootstrap kit.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Tài nguyên và hạn mức</span>
<h2>LimitRange là mức mặc định ghi sẵn khi hộ mới quên khai — và là nội quy "mỗi thiết bị tối thiểu bao nhiêu, tối đa bao nhiêu": nó chạy trước ResourceQuota nên cứu được những pod mà quota sẽ từ chối</h2>
<p class="lead">Ở bài 8.1, một Deployment không khai request/limit bị quota chặn với lời nhắn "must specify". Bài này dạy mảnh còn lại: <strong>LimitRange</strong>, đối tượng khiến chính apiserver điền sẵn request/limit cho container nào quên khai, đồng thời đặt cận dưới, cận trên và tỉ lệ limit/request cho từng container, từng pod và từng PVC. Học xong bạn viết được một LimitRange, đoán đúng giá trị nào được điền và pod nào bị từ chối (kể cả cái bẫy "request lớn hơn limit mặc định"), và kiểm được tất cả bằng <code>--dry-run=server</code> mà không tạo gì.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-8-2-limit-range/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-8-2-limit-range/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại: vì sao cần LimitRange</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: quota là trần <em>tổng</em> của một namespace, và khi quota có <code>requests.cpu</code>/<code>limits.cpu</code>… thì <em>mọi container phải khai</em> các giá trị đó, nếu không pod bị từ chối ("failed quota … must specify"). Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 — kube-apiserver</a>: yêu cầu đi qua xác thực → phân quyền → admission → etcd; LimitRange là <em>một trạm admission</em> nằm sớm trong chuỗi đó, quota nằm cuối. Còn request/limit/OOMKilled nhìn từ phía lập trình viên: khoá <a href="/courses/kubernetes">kubernetes</a> sẽ học kỹ ở bài 6.2 (đang soạn).</p></div>
<p>Hình dung cái toà nhà nhiều hộ của chúng ta. Ban quản lý đã cấp cho mỗi hộ một hạn mức điện nước (ResourceQuota). Nhưng hộ nào cũng phải điền tờ khai "tôi xin ngần này, tối đa ngần này" cho <em>từng thiết bị</em>. Hộ nào quên điền thì lễ tân không cho lắp. Dev thì hay quên — và bắt từng người nhớ là cách mong manh. LimitRange là <strong>mức mặc định ghi sẵn ở quầy lễ tân</strong>: thiết bị nào không có tờ khai, lễ tân tự điền theo mẫu; thiết bị nào khai ngoài nội quy (quá nhỏ, quá lớn, "xin ít mà xài nhiều") thì bị trả lại.</p>
<p>Hai thuật ngữ cần chắc trước khi đi tiếp: <strong>request</strong> (đặt chỗ — lượng tối thiểu container xin, scheduler dùng để chọn node) và <strong>limit</strong> (trần — vượt bộ nhớ thì bị giết, vượt CPU thì bị bóp). 1 CPU = 1000m (mili-CPU); bộ nhớ viết <code>Mi</code>/<code>Gi</code>.</p>
<h3>2. LimitRange là gì, và nó đứng ở đâu trên đường đi của một pod</h3>
<p><strong>LimitRange</strong> (giới hạn theo khoảng) là một đối tượng nằm <em>trong một namespace</em>. Trang tài liệu định nghĩa nó là "một chính sách ràng buộc phần tài nguyên (limit và request) mà bạn được khai cho từng loại đối tượng áp dụng — như Pod hay PersistentVolumeClaim — trong namespace". Nó làm được bốn việc: (1) đặt tối thiểu/tối đa tài nguyên tính toán cho từng Pod hoặc Container; (2) đặt tối thiểu/tối đa dung lượng xin cho từng PVC; (3) ép một tỉ lệ giữa request và limit; (4) <em>điền sẵn</em> request/limit mặc định vào container lúc tạo. Tên của nó phải là tên DNS subdomain hợp lệ như mọi đối tượng thường.</p>
<p>Một LimitRange có danh sách <code>spec.limits</code>; mỗi phần tử thuộc <strong>một trong ba <code>type</code></strong>, và trường nào áp cho type nào là điều đầu tiên cần thuộc:</p>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th><th>Áp cho type</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>limit mặc định, điền vào container chưa khai limit</td><td><code>Container</code></td></tr>
<tr><td><code>defaultRequest</code></td><td>request mặc định, điền vào container chưa khai request</td><td><code>Container</code></td></tr>
<tr><td><code>min</code></td><td>cận dưới của request (và limit không được thấp hơn)</td><td><code>Container</code>, <code>Pod</code>, <code>PersistentVolumeClaim</code></td></tr>
<tr><td><code>max</code></td><td>cận trên của limit (và request không được vượt)</td><td><code>Container</code>, <code>Pod</code>, <code>PersistentVolumeClaim</code></td></tr>
<tr><td><code>maxLimitRequestRatio</code></td><td>limit chia request không được vượt số này ("mức bung tối đa")</td><td><code>Container</code>, <code>Pod</code></td></tr>
</tbody></table>
<p>Hai lưu ý về việc apiserver kiểm tra LimitRange lúc tạo: type <code>Pod</code> <strong>cấm</strong> khai <code>default</code>/<code>defaultRequest</code> — mặc định chỉ có nghĩa ở mức container; và type <code>PersistentVolumeClaim</code> phải có ít nhất <code>min</code> hoặc <code>max</code> cho <code>storage</code>.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Type: Container</span><span class="lz-v">mỗi container trong pod: có đủ 5 trường (default, defaultRequest, min, max, ratio)</span></div>
  <div class="lz-layer"><span class="lz-k">Type: Pod</span><span class="lz-v">tổng của mọi container trong pod: chỉ min, max, ratio — không có mặc định</span></div>
  <div class="lz-layer"><span class="lz-k">Type: PersistentVolumeClaim</span><span class="lz-v">dung lượng xin của một PVC: chỉ min và max của storage</span></div>
</div>
<p>Bây giờ là đường đi. Điều quan trọng nhất của bài nằm trong sơ đồ này — nhìn kỹ thứ tự, vì nó giải thích mọi hiện tượng ở các mục sau:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Mặc định hoá của apiserver</span><span class="lz-d">container có limit mà thiếu request ⇒ request = limit</span></div>
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">LimitRanger — SỬA</span><span class="lz-d">điền <code>default</code>/<code>defaultRequest</code> cho khoá còn thiếu</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm hợp lệ của Pod</span><span class="lz-d">request phải ≤ limit — sai thì "is invalid"</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">LimitRanger — KIỂM</span><span class="lz-d">min, max, tỉ lệ; sai thì 403 "is forbidden"</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Webhook, chính sách</span><span class="lz-d">các trạm admission khác</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">ResourceQuota — CUỐI</span><span class="lz-d">cộng mức dùng; vượt Hard thì 403 "exceeded quota"</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi vào etcd</span><span class="lz-d">chỉ tới đây khi mọi bước trên cho qua</span></div>
</div>
<p>Thứ tự này có nguồn (xem ô "Nguồn kiểm chứng" cuối mục): <code>LimitRanger</code> đứng gần đầu danh sách plugin admission, còn <code>ResourceQuota</code> gần cuối. Trang tài liệu LimitRange cũng nói đúng hai pha: <em>trước</em> áp giá trị mặc định cho mọi pod chưa khai, <em>rồi</em> mới kiểm min/max/tỉ lệ. Hệ quả mấu chốt: <strong>khi tới trạm quota, pod đã được điền sẵn request/limit</strong> — nên LimitRange cứu được đúng loại pod mà ở bài 8.1 bị quota chặn.</p>
<div class="callout warn"><p><strong>Chỉ Pod và PVC.</strong> LimitRanger chỉ xử lý đối tượng loại Pod và PersistentVolumeClaim. Deployment, ReplicaSet, Job… <em>không</em> bị nó nhìn tới — chúng chỉ là bản mô tả; pod do controller tạo ra sau đó mới đi qua LimitRanger. Mục 8 khai thác chính điểm này.</p></div>
<div class="callout ok"><p><strong>Nguồn kiểm chứng (đọc 10/12/2026, nhánh master của Kubernetes — bản 1.37 trên đề thi có thể khác chữ chút):</strong> kiểm hợp lệ LimitRange là <code>ValidateLimitRange</code> trong <code>pkg/apis/core/validation/validation.go</code>; thứ tự plugin ở <code>pkg/kubeapiserver/options/plugins.go</code> (có ghi chú webhook, ResourceQuota và plugin từ chối "phải nằm ở cuối"); việc chỉ xử lý Pod/PVC là hàm <code>SupportsAttributes</code> của plugin trong <code>plugin/pkg/admission/limitranger/admission.go</code>. Bạn không cần thuộc các tên này để làm bài.</p></div>
<h3>3. Một LimitRange đầy đủ cho namespace team-web</h3>
<p>Tiếp tục dự án LabFlow ở bài 8.1: namespace <code>team-web</code> đã có quota <code>compute-resources</code> (pods 8, requests.cpu 2, requests.memory 3Gi, limits.cpu 4, limits.memory 6Gi). Đây là LimitRange đi cùng nó — tệp <code>limitrange-team-web.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: defaults-and-bounds
  namespace: team-web
spec:
  limits:
    - type: Container
      default:
        cpu: 250m
        memory: 256Mi
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      min:
        cpu: 50m
        memory: 64Mi
      max:
        cpu: "1"
        memory: 1Gi
      maxLimitRequestRatio:
        cpu: "4"
        memory: "2"
    - type: Pod
      max:
        cpu: "2"
        memory: 2Gi
    - type: PersistentVolumeClaim
      min:
        storage: 1Gi
      max:
        storage: 10Gi</code></pre>
<p>Đọc từng khối như đọc nội quy:</p>
<ul>
<li><strong>Container, mặc định:</strong> container nào quên khai sẽ nhận request <code>100m</code> CPU + <code>128Mi</code> bộ nhớ, và limit <code>250m</code> + <code>256Mi</code>.</li>
<li><strong>Container, cận:</strong> mỗi container phải xin ít nhất <code>50m</code>/<code>64Mi</code> và limit không quá <code>1</code> CPU/<code>1Gi</code>; limit chia request không quá 4 với CPU và không quá 2 với bộ nhớ.</li>
<li><strong>Pod:</strong> tổng limit của mọi container trong một pod không quá <code>2</code> CPU/<code>2Gi</code>.</li>
<li><strong>PVC:</strong> mỗi PVC xin từ <code>1Gi</code> tới <code>10Gi</code>.</li>
</ul>
<p>Có <strong>không</strong> lệnh <code>kubectl create limitrange</code> — danh sách lệnh con của <code>kubectl create</code> bản 1.34.1 (chạy thật ở máy soạn) có <code>quota</code>, <code>priorityclass</code>, <code>role</code>… nhưng không có <code>limitrange</code>. Bạn phải viết YAML (trong phòng thi, chép từ trang tài liệu hoặc từ <code>kubectl explain limitrange.spec.limits</code>).</p>
<h3>4. Điều apiserver điền cho CHÍNH LimitRange — và cái bẫy "chỉ khai max/min"</h3>
<p>Đây là chi tiết ít sách nhắc và hay làm người ta ngạc nhiên. Khi bạn tạo một LimitRange loại <code>Container</code>, apiserver <em>điền thêm</em> vào chính nó trước khi lưu. Ba luật, theo đúng thứ tự:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>max</code> mà thiếu <code>default</code></div><div class="lz-nsub">⇒ <code>default</code> (limit mặc định) = <code>max</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có <code>default</code> mà thiếu <code>defaultRequest</code></div><div class="lz-nsub">⇒ <code>defaultRequest</code> = <code>default</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vẫn thiếu <code>defaultRequest</code> mà có <code>min</code></div><div class="lz-nsub">⇒ <code>defaultRequest</code> = <code>min</code></div></div></div>
</div>
<p>Hệ quả: một LimitRange mà người quản trị tưởng là "chỉ đặt cận" lại <em>ngầm đặt luôn mặc định</em>. Demo 01 đọc đúng tệp <code>limitrange-chi-max-min.yaml</code> (chỉ có <code>min</code> và <code>max</code>) rồi áp ba luật trên:</p>
<div class="callout warn"><p><strong>Mô phỏng, không phải kubectl.</strong> Giữ đúng hai luật điền mặc định và kiểm hợp lệ của apiserver; bỏ qua mọi kiểm tra khác của apiserver. Dòng đầu của output tự ghi rõ điều này.</p></div>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/01-mac-dinh-cua-limitrange.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: SetDefaults_LimitRangeItem + ValidateLimitRange. Bỏ qua: mọi kiểm tra khác của apiserver.

--- Bạn viết (chi-khai-max-min, chỉ có min và max):
type: Container
min:
  cpu: 100m
  memory: 64Mi
max:
  cpu: 500m
  memory: 512Mi

--- Sau khi apiserver điền mặc định (cái bạn sẽ thấy khi kubectl get limitrange -o yaml):
type: Container
min:
  cpu: 100m
  memory: 64Mi
max:
  cpu: 500m
  memory: 512Mi
default:
  cpu: 500m
  memory: 512Mi
defaultRequest:
  cpu: 500m
  memory: 512Mi</div>
<p>Nhìn <code>defaultRequest</code>: <strong>bằng đúng <code>max</code></strong> (500m, 512Mi), không phải bằng <code>min</code>. Vì luật 1 chạy trước tạo ra <code>default = max</code>, rồi luật 2 làm <code>defaultRequest = default</code>; luật 3 (lấy <code>min</code>) chỉ còn đất khi chưa có gì. Nghĩa là mọi container quên khai trong namespace đó sẽ <em>xin đặt chỗ đúng bằng mức trần</em> — rất tốn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ khai min/max rồi tưởng không có mặc định.</strong> Cụm của bạn sẽ có mặc định, và request mặc định = trần. Ba container quên khai chiếm chỗ như ba container lớn nhất được phép; quota requests.cpu cạn rất nhanh. Cách tránh: luôn khai <em>tường minh</em> cả <code>default</code> và <code>defaultRequest</code>, rồi sau khi tạo chạy <code>kubectl get limitrange NAME -o yaml</code> để đọc những gì apiserver đã điền.</p></div>
<p>Phần còn lại của output là lưới an toàn thứ hai: <strong>chính LimitRange cũng bị kiểm</strong>. Tệp <code>tu-mau-thuan</code> đặt <code>min</code> 300m lớn hơn <code>max</code> 200m, request mặc định 500m lớn hơn limit mặc định 250m… apiserver từ chối ngay lúc tạo với các lời nhắn bên dưới, nên bạn không thể dựng ra một LimitRange tự mâu thuẫn.</p>
<div class="out">--- LimitRange tự mâu thuẫn (tu-mau-thuan) bị chính apiserver từ chối ngay lúc tạo:
  spec.limits[0].min[cpu]: Invalid value: "300m": min value 300m is greater than max value 200m
  spec.limits[0].defaultRequest[cpu]: Invalid value: "500m": default request value 500m is greater than max value 200m
  spec.limits[0].defaultRequest[cpu]: Invalid value: "500m": default request value 500m is greater than default limit value 250m
  spec.limits[0].default[cpu]: Invalid value: "300m": min value 300m is greater than default value 250m
  spec.limits[0].default[cpu]: Invalid value: "200m": default value 250m is greater than max value 200m

--- LimitRange chuẩn của team-web: hợp lệ (0 lỗi)</div>
<p>Nhưng lưới này chỉ kiểm <em>các số trong cùng một LimitRange</em> với nhau. Nó <strong>không</strong> kiểm giá trị mặc định so với cái dev khai trong pod — đó là cái bẫy ở mục 6.</p>
<div class="callout ok"><p><strong>Nguồn kiểm chứng (nhánh master, đọc 10/12/2026):</strong> luật điền mặc định cho chính LimitRange là hàm <code>SetDefaults_LimitRangeItem</code> trong <code>pkg/apis/core/v1/defaults.go</code>; luật từ chối LimitRange mâu thuẫn là <code>ValidateLimitRange</code> trong <code>pkg/apis/core/validation/validation.go</code>. Không cần thuộc tên hàm để làm bài.</p></div>
<h3>5. Dev quên khai: pod nhận gì, và quota nhìn thấy gì</h3>
<p>Quy tắc điền: với <em>từng khoá tài nguyên riêng</em> (cpu một mình, memory một mình), nếu container <strong>chưa có</strong> khoá đó trong <code>limits</code> thì điền <code>default</code>; nếu <strong>chưa có</strong> trong <code>requests</code> thì điền <code>defaultRequest</code>. Container đã khai gì thì <em>giữ nguyên</em>. Init container cũng được xử lý tương tự. Bước 0 của sơ đồ (request = limit) chạy <em>trước</em> nên ảnh hưởng kết quả:</p>
<table><thead><tr><th>Container khai</th><th>Kết quả (với LimitRange ở mục 3)</th></tr></thead><tbody>
<tr><td>không khai gì</td><td>request = <code>defaultRequest</code> (100m/128Mi), limit = <code>default</code> (250m/256Mi)</td></tr>
<tr><td>chỉ limit</td><td>request = chính limit đó (bước 0); LimitRange <em>không</em> điền request vì khoá đã có</td></tr>
<tr><td>chỉ request</td><td>limit = <code>default</code> — nếu request lớn hơn <code>default</code> thì pod hỏng (mục 6)</td></tr>
<tr><td>cả hai</td><td>giữ nguyên, rồi bị kiểm min/max/tỉ lệ</td></tr>
</tbody></table>
<p>Demo 02 chạy cùng một Deployment <code>worker</code> (sinh bằng <code>kubectl create deployment … --dry-run=client</code>, lệnh thật — xem mục 11) qua ba kịch bản. Mỗi pod trong Deployment được thử riêng, tên giả <code>worker-1…</code>. Để thấy đúng cái cứu được, kịch bản A chỉ có quota (như bài 8.1), kịch bản B thêm LimitRange:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/02-chen-mac-dinh-va-quota.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Chuỗi giữ đúng thứ tự: mặc định hoá của apiserver → LimitRanger (sửa) → kiểm hợp lệ → LimitRanger (kiểm) → ResourceQuota. Bỏ qua: ReplicaSet/controller thật, init container.

=== A. Chỉ có ResourceQuota (chưa có LimitRange) ===
worker-1: pods "worker-1" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox
worker-2: pods "worker-2" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox
worker-3: pods "worker-3" is forbidden: failed quota: compute-resources: must specify limits.cpu for: busybox; limits.memory for: busybox; requests.cpu for: busybox; requests.memory for: busybox

=== B. ResourceQuota + LimitRange defaults-and-bounds ===
worker-1: được tạo
worker-2: được tạo
worker-3: được tạo
Pod worker-3 sau khi LimitRanger điền:
  busybox: requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi
  annotation kubernetes.io/limit-ranger: LimitRanger plugin set: cpu, memory request for container busybox; cpu, memory limit for container busybox

=== C. Container chỉ khai limit (cpu 200m, memory 128Mi) — request lấy từ đâu? ===
  busybox: requests cpu=200m,memory=128Mi · limits cpu=200m,memory=128Mi
  annotation: (không có — LimitRanger không phải điền gì)

=== D. Mức dùng quota sau kịch bản B (3 pod worker) ===
Quota              Resource         Used   Hard
compute-resources  pods             3      8
compute-resources  requests.cpu     300m   2
compute-resources  requests.memory  384Mi  3Gi
compute-resources  limits.cpu       750m   4
compute-resources  limits.memory    768Mi  6Gi</div>
<p>Đọc kết quả theo thứ tự:</p>
<ol>
<li><strong>A:</strong> quota-một-mình chặn cả ba pod với <code>must specify limits.cpu for: busybox; …</code> (<code>busybox</code> là tên container mà <code>kubectl create deployment</code> tự đặt từ tên ảnh).</li>
<li><strong>B:</strong> cùng ba pod được tạo. Pod nhận <code>requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi</code>, và apiserver ghi lại việc đó trong annotation <code>kubernetes.io/limit-ranger</code> của pod . Đây là dấu vết để bạn biết giá trị là <em>do LimitRange điền</em>, không phải dev khai.</li>
<li><strong>C:</strong> container chỉ khai limit nhận request bằng limit (200m/128Mi) và <em>không có annotation</em> — LimitRange không phải làm gì. Đây là bước 0 của sơ đồ.</li>
<li><strong>D:</strong> quota đếm đúng các giá trị <em>đã được điền</em>: 3 pod × 100m = 300m requests.cpu, 3 × 250m = 750m limits.cpu. Tức là quota không biết dev đã quên khai; nó chỉ thấy con số cuối.</li>
</ol>
<div class="callout ok"><p><strong>Một lợi ích phụ:</strong> khi LimitRange có mặc định cho <em>cả CPU và bộ nhớ</em>, không pod nào trong namespace còn ở lớp QoS <strong>BestEffort</strong> (pod không khai gì cả — trang <em>Pod Quality of Service Classes</em>, link cuối bài) vì mọi container đều có request/limit. Nếu mọi container có request bằng limit cho cả hai khoá thì pod là <strong>Guaranteed</strong>; cấu hình ở mục 3 cho request nhỏ hơn limit nên pod mặc định thuộc lớp <strong>Burstable</strong>.</p></div>
<div class="callout ok"><p><strong>Nguồn kiểm chứng (nhánh master, đọc 10/12/2026):</strong> quy tắc điền theo từng khoá là hàm <code>mergeContainerResources</code>, tên annotation là hằng <code>limitRangerAnnotation</code>, cả hai trong <code>plugin/pkg/admission/limitranger/admission.go</code>.</p></div>
<h3>6. Cận dưới, cận trên, tỉ lệ limit/request — và cái bẫy request lớn hơn limit mặc định</h3>
<p>Sau khi điền mặc định, LimitRanger <em>kiểm</em> từng container. Ba phép kiểm, ba lời nhắn — đọc kỹ vì đây là lời nhắn bạn sẽ gặp trong <code>kubectl describe rs</code>:</p>
<table><thead><tr><th>Phép kiểm</th><th>Điều kiện bị từ chối</th><th>Lời nhắn (theo mã nguồn)</th></tr></thead><tbody>
<tr><td>min</td><td>thiếu request, hoặc request/limit nhỏ hơn <code>min</code></td><td><code>minimum cpu usage per Container is 50m, but request is 10m</code></td></tr>
<tr><td>max</td><td>thiếu limit, hoặc limit/request lớn hơn <code>max</code></td><td><code>maximum cpu usage per Container is 1, but limit is 2</code></td></tr>
<tr><td>tỉ lệ</td><td>limit &gt; request × tỉ lệ; hoặc thiếu/bằng 0 một trong hai</td><td><code>cpu max limit to request ratio per Container is 4, but provided ratio is 10.000000</code></td></tr>
</tbody></table>
<p>Vì sao có <strong>tỉ lệ</strong>? Trường mô tả trong API gọi nó là "mức bung tối đa" (max burst). Container xin 100m nhưng được phép dùng tới 1 CPU nghĩa là cụm đã <em>hứa</em> chỗ cho 100m và <em>mong</em> phần còn lại rảnh; nếu hàng chục container cùng bung, node quá tải. Tỉ lệ thấp ép dev khai request sát thực tế. Tỉ lệ 1 nghĩa là request bằng limit (lớp Guaranteed).</p>
<p>Demo 03 thử năm Deployment trên cùng LimitRange (không quota, để chỉ thấy LimitRange) — mỗi Deployment do <code>kubectl set resources --local</code> sinh ra, lệnh thật, xem mục 11 — và ba PVC:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/03-can-tren-can-duoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: minConstraint, maxConstraint, limitRequestRatioConstraint, PersistentVolumeClaimValidateLimitFunc (admission.go, nhánh master 10/12/2026).
Bỏ qua: thứ tự các lỗi khi có nhiều lỗi cùng lúc (trong mã thật là thứ tự duyệt map, không cố định).

# deploy-vuot-max.yaml — limit cpu = 2, trong khi max = 1
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2
# deploy-duoi-min.yaml — request cpu = 10m, trong khi min = 50m
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: minimum cpu usage per Container is 50m, but request is 10m
# deploy-ti-le.yaml — request cpu 100m, limit cpu 1 ⇒ tỉ lệ 10, trần là 4
  TỪ CHỐI (limitranger): pods "worker-1" is forbidden: cpu max limit to request ratio per Container is 4, but provided ratio is 10.000000
# deploy-xung-dot.yaml — chỉ khai request cpu = 600m; limit mặc định là 250m
  TỪ CHỐI (pod-validation): Pod "worker-1" is invalid: spec.containers[0].resources.requests[cpu]: Invalid value: "600m": must be less than or equal to cpu limit of 250m
# deploy-chi-limit.yaml — đối chứng: chỉ khai limit 200m/128Mi
  ĐƯỢC TẠO

# PVC — LimitRange loại PersistentVolumeClaim: min 1Gi, max 10Gi
  pvc-nho (500Mi): persistentvolumeclaims "pvc-nho" is forbidden: minimum storage usage per PersistentVolumeClaim is 1Gi, but request is 500Mi
  pvc-vua (5Gi): được tạo
  pvc-to (20Gi): persistentvolumeclaims "pvc-to" is forbidden: maximum storage usage per PersistentVolumeClaim is 10Gi, but request is 20Gi</div>
<p>Vài điều đọc ra từ output:</p>
<ul>
<li>Ba lời nhắn đầu đều bắt đầu <code>pods "…" is forbidden</code> — là <strong>HTTP 403</strong> do LimitRanger (bước 3 của sơ đồ), đúng như trang tài liệu nói. Khi một pod vi phạm nhiều điều cùng lúc, mã gộp lỗi thành dạng <code>[lỗi1, lỗi2]</code>; <strong>thứ tự các lỗi không cố định</strong> (apiserver duyệt qua một bảng map), nên đừng viết script so sánh nguyên chuỗi.</li>
<li><code>pvc-nho</code> và <code>pvc-to</code> bị chặn bởi LimitRange loại PersistentVolumeClaim; <code>pvc-vua</code> (5Gi) qua. Với PVC, LimitRange <em>không</em> điền mặc định (dung lượng là trường bắt buộc của PVC), chỉ kiểm min/max của <code>requests.storage</code>.</li>
<li>Dòng <code>deploy-xung-dot</code> khác hẳn: <code>Pod "…" is invalid</code> — không phải "forbidden". Đó là mục kế tiếp.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — request lớn hơn limit mặc định.</strong> Dev chỉ khai <code>requests.cpu: 600m</code> và không khai limit. LimitRange điền limit mặc định <code>250m</code> — nhỏ hơn request. Pod bây giờ có request 600m &gt; limit 250m, và <em>chính validation của Pod</em> (không phải LimitRange) từ chối: <code>must be less than or equal to cpu limit of 250m</code>. Trang tài liệu LimitRange dùng đúng ví dụ này (request 700m, limit mặc định 500m) và nói rõ: <em>"LimitRange không kiểm tính nhất quán của các giá trị mặc định nó áp"</em>. Bước 2 của sơ đồ nằm <em>sau</em> khi điền, nên lỗi hiện ra như lỗi của dev dù nguyên nhân là mặc định của quản trị viên. Cách tránh: đặt <code>default</code> đủ rộng để phần lớn request hợp lý nằm dưới nó; hướng dẫn dev khai <em>cả hai</em> hoặc không khai gì.</p></div>
<p>(Lưu ý về câu chữ: trang tài liệu hiện hành in lỗi ở dạng <code>spec.containers[0].resources.requests: Invalid value: "700m": must be less than or equal to cpu limit</code>; mã nguồn nhánh master (xem ô nguồn cuối mục) in <code>…requests[cpu]…cpu limit of 250m</code>. Mô phỏng theo mã nguồn; trên cụm của bạn chữ có thể khác chút tuỳ phiên bản — ý nghĩa không đổi.)</p>
<p>Một chi tiết nữa khi apiserver kiểm LimitRange: với tài nguyên không được bán quá (hugepages và tài nguyên mở rộng như GPU), <code>default</code> và <code>defaultRequest</code> nếu khai cả hai thì <strong>phải bằng nhau</strong> — vì loại tài nguyên đó không có khái niệm "xin ít, dùng nhiều". Bạn sẽ cần điều này ở bài lập lịch cho node GPU (chương 7 và mốc dự án 7).</p>
<div class="callout ok"><p><strong>Nguồn kiểm chứng (nhánh master, đọc 10/12/2026):</strong> ba phép kiểm là các hàm <code>minConstraint</code>, <code>maxConstraint</code>, <code>limitRequestRatioConstraint</code> trong <code>plugin/pkg/admission/limitranger/admission.go</code>; ràng buộc default = defaultRequest cho hugepages/GPU nằm trong <code>ValidateLimitRange</code>; lời nhắn "request ≤ limit" nằm trong kiểm hợp lệ của Pod. Chữ lỗi có thể khác chút giữa các phiên bản.</p></div>
<h3>7. LimitRange và ResourceQuota: hai nửa của một hàng rào</h3>
<p>Hai đối tượng hay bị nhầm vì cùng nói về "giới hạn". Cách nhớ: <strong>LimitRange nhìn từng thiết bị, quota nhìn cả căn hộ</strong>.</p>
<table><thead><tr><th>Câu hỏi</th><th>LimitRange</th><th>ResourceQuota</th></tr></thead><tbody>
<tr><td>Phạm vi</td><td>từng container / pod / PVC</td><td>tổng cả namespace</td></tr>
<tr><td>Điền mặc định?</td><td>có (container)</td><td>không bao giờ</td></tr>
<tr><td>Đòi phải khai request/limit?</td><td>không đòi; chỉ kiểm cái đã có</td><td>đòi, nếu quota có khoá cpu/memory</td></tr>
<tr><td>Đếm số đối tượng?</td><td>không</td><td>có (<code>pods</code>, <code>count/…</code>)</td></tr>
<tr><td>Vị trí trong chuỗi</td><td>đầu (sửa) + giữa (kiểm)</td><td>cuối cùng</td></tr>
<tr><td>Lời nhắn khi chặn</td><td><code>maximum cpu usage per Container…</code></td><td><code>exceeded quota: …</code> / <code>must specify …</code></td></tr>
</tbody></table>
<p>Đây là lý do chúng đi cùng nhau: quota đòi mọi container khai request/limit nhưng không giúp ai khai; LimitRange điền sẵn khi quên và chặn khai quá lố, còn quota lo tổng. Thiếu LimitRange, một CronJob của đội khác bất ngờ không khai tài nguyên sẽ làm cả đội nhận lỗi 403; thiếu quota, LimitRange chỉ giới hạn từng pod nhưng một Deployment 500 bản sao vẫn nuốt cả cụm.</p>
<p>Một hệ quả ít ai tính: <strong>giá trị mặc định chính là một quyết định về sức chứa</strong>. Nếu mọi pod đều dùng mặc định, quota cho tối đa bao nhiêu pod? Demo 05 chỉ là phép chia — bạn tự tính lại được trên giấy:</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/05-suc-chua-theo-mac-dinh.mjs</code></pre>
<p>Cách đọc: các cột là <em>khoá quota</em>, <em>Hard</em> (trần của quota), <em>mỗi pod dùng</em> (giá trị mặc định) và <em>số pod tối đa</em> (Hard chia giá trị đó). Số pod cho phép là giá trị <strong>nhỏ nhất</strong> của năm hàng, tức 8, do khoá <code>pods</code>. Hai dòng cuối nói: nếu <code>defaultRequest.cpu</code> tăng từ 100m lên 500m thì <code>requests.cpu</code> chỉ còn cho 4 pod thay vì 20.</p>
<div class="out">PHÉP TÍNH (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giả định: mọi pod có 1 container, đều dùng đúng giá trị mặc định; chỉ xét quota compute-resources của team-web. Bạn tự tính lại được bằng phép chia.

Khoá quota       Hard  Mỗi pod dùng  Số pod tối đa
requests.cpu     2     100m          20
requests.memory  3Gi   128Mi         24
limits.cpu       4     250m          16
limits.memory    6Gi   256Mi         24
pods             8     1             8

Số pod tối đa = giá trị NHỎ NHẤT = 8, do: pods
Đổi defaultRequest cpu từ 100m lên 500m:
  requests.cpu cho 4 pod (thay vì 20) — nên con số mặc định là một quyết định về sức chứa, không chỉ là tiện lợi.</div>
<p>Với mặc định ở mục 3, <strong>khoá <code>pods</code> hết trước</strong> (8 pod), CPU/bộ nhớ chưa chạm. Nhưng nếu quản trị viên nâng <code>defaultRequest.cpu</code> lên 500m "cho chắc", cùng quota đó chỉ còn chỗ cho 4 pod. Con số mặc định vì thế phải được bàn cùng con số quota, không chọn riêng.</p>
<p>Còn một điều thứ ba nối hai bài: quota là <em>trần</em>, không phải đặt chỗ (bài 8.1 mục 8). Pod qua cả LimitRange lẫn quota vẫn có thể <code>Pending</code> nếu không node nào đủ chỗ cho <em>request</em> của nó — khi đó người xếp phòng là scheduler (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1</a>), và request mà LimitRange điền chính là con số scheduler dùng.</p>
<h3>8. Kiểm bằng --dry-run=server: thử trước khi tạo, và vì sao thử Deployment thì không thấy lỗi</h3>
<p>Có ba cách "thử mà không tạo" với <code>kubectl</code>, và chúng khác nhau về <em>ai</em> trả lời:</p>
<table><thead><tr><th>Cách</th><th>Ai kiểm</th><th>LimitRange có chạy?</th></tr></thead><tbody>
<tr><td><code>--dry-run=client</code></td><td>chỉ kubectl, trên máy bạn; không gọi server</td><td>không</td></tr>
<tr><td><code>--dry-run=server</code></td><td>apiserver thật chạy cả chuỗi admission, nhưng không ghi vào etcd</td><td>có</td></tr>
<tr><td><code>kubectl apply</code> / <code>create</code></td><td>apiserver thật, và ghi</td><td>có</td></tr>
</tbody></table>
<p>Trang <em>API Concepts</em> mô tả dry-run: yêu cầu được đánh giá qua các giai đoạn thông thường (chuỗi admission, kiểm hợp lệ, hợp nhất) tới tận lúc lưu vào kho; Kubernetes <strong>đảm bảo</strong> yêu cầu dry-run không được lưu và không có tác dụng phụ khác; mọi plugin admission có sẵn đều hỗ trợ dry-run. Với kubectl, cờ là <code>--dry-run=server</code> (<code>kubectl create</code> giải thích: "nếu server, gửi yêu cầu lên server mà không lưu tài nguyên").</p>
<p>Cái bẫy nằm ở <em>đối tượng nào</em> bạn thử. Nhớ lại khung đỏ ở mục 2: LimitRanger chỉ nhìn Pod và PVC. Demo 04 mô phỏng cả hai trường hợp bằng <em>chính Deployment có limit cpu = 2</em> (vượt <code>max</code> = 1):</p>
<pre><code class="language-bash">node chay/cka-8-2-limit-range/04-dry-run-server.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
Giữ: SupportsAttributes của LimitRanger (chỉ Pod và PersistentVolumeClaim); trang api-concepts#dry-run (dry-run chạy cả chuỗi admission nhưng không ghi, không tác dụng phụ).
Bỏ qua: mọi thứ khác của apiserver. Đây là mô phỏng, không phải đầu ra của kubectl.

1) Deployment worker (limit cpu 2 &gt; max 1):
   LimitRanger có nhìn tới kind Deployment không? false
   ⇒ dry-run=server trên Deployment: KHÔNG có lỗi LimitRange (Deployment chỉ là bản mô tả; pod chưa tồn tại).

2) Pod được sinh từ template của nó:
   LimitRanger có nhìn tới kind Pod không? true
   dry-run=server trên Pod: TỪ CHỐI — pods "worker-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2

3) Pod hợp lệ không khai tài nguyên, dry-run=server:
   kết quả: qua
   thứ bạn thấy trong -o yaml: busybox requests cpu=100m,memory=128Mi · limits cpu=250m,memory=256Mi
   annotation: LimitRanger plugin set: cpu, memory request for container busybox; cpu, memory limit for container busybox
   quota Used.pods sau dry-run: 0 (dry-run không ghi nhận mức dùng)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thử Deployment</span><span class="lz-t"><code>apply --dry-run=server</code></span><span class="lz-d">qua — LimitRanger không nhìn Deployment</span></div>
  <div class="lz-step"><span class="lz-k">Thật sự apply</span><span class="lz-t">Deployment được lưu</span><span class="lz-d">xanh, nhưng chưa có pod nào</span></div>
  <div class="lz-step"><span class="lz-k">Controller tạo pod</span><span class="lz-t">ReplicaSet gọi tạo Pod</span><span class="lz-d">pod đi qua LimitRanger → bị từ chối</span></div>
  <div class="lz-step"><span class="lz-k">Dấu vết</span><span class="lz-t"><code>describe rs</code>: <code>FailedCreate</code></span><span class="lz-d">lời nhắn "forbidden" nằm ở đây</span></div>
</div>
<p>Cách làm đúng khi muốn kiểm trước một workload: dùng <em>pod</em> làm vật thử. Hai lệnh dưới đây là loại "gõ trên cụm của bạn" (mục 11 có bản đầy đủ) — chúng trả về pod đã được điền mặc định ở định dạng YAML, mà <strong>không</strong> tạo pod:</p>
<pre><code class="language-bash"># pod thử từ lệnh nhanh; -o yaml in ra đối tượng SAU khi LimitRanger điền
kubectl run thu --image=busybox:1.36 -n team-web --dry-run=server -o yaml -- sleep 3600

# hoặc: thử một Pod viết tay (pod-thu.yaml có limit cpu = 2, vượt max = 1)
kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in ra một Pod YAML trong đó <code>spec.containers[0].resources</code> đã có <code>requests</code> 100m/128Mi và <code>limits</code> 250m/256Mi, và <code>metadata.annotations</code> có khoá <code>kubernetes.io/limit-ranger</code> với chữ <code>LimitRanger plugin set:</code>; <code>kubectl get pods -n team-web</code> sau đó <em>không</em> thấy pod <code>thu</code>. Đạt khi bạn tự đoán được giá trị trước khi chạy. Lệnh thứ hai (pod có limit cpu 2 vượt max 1) báo lỗi <code>forbidden</code> với chữ <code>maximum cpu usage per Container</code> ngay, không có YAML.</p></div>
<p>Hai ghi chú nhỏ: <code>kubectl diff</code> cũng dựa trên server nhưng để so sánh với trạng thái hiện có, không phải để xem pod sẽ nhận gì; và với webhook admission thì dry-run chỉ chạy được nếu webhook khai <code>sideEffects</code> là <code>None</code> (hoặc <code>NoneOnDryRun</code>) (trang API Concepts) — nếu không, yêu cầu dry-run có thể bị từ chối.</p>
<h3>9. Ba cái bẫy còn lại: không hồi tố, hai LimitRange, và mặc định quá nhỏ</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm LimitRange rồi tưởng pod cũ đã được điền.</strong> Trang tài liệu ghi rõ: LimitRange chỉ kiểm <em>ở pha admission của Pod</em>, không phải trên pod đang chạy; thêm hoặc sửa LimitRange thì pod đang có <em>giữ nguyên</em>. LimitRanger còn bỏ qua cả thao tác cập nhật pod thông thường (container của pod không đổi được sau khi tạo). Muốn pod của Deployment nhận giá trị mới, phải để controller tạo pod mới: <code>kubectl rollout restart deployment …</code>. Pod cũ không có annotation <code>kubernetes.io/limit-ranger</code> — dấu hiệu nhận ra nó được tạo trước LimitRange.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai LimitRange trong cùng một namespace.</strong> Trang tài liệu: "nếu có hai hoặc nhiều LimitRange trong namespace thì <em>không xác định</em> giá trị mặc định nào được áp". Min/max thì áp cả hai. Cách tránh: <strong>mỗi namespace một LimitRange</strong>, mỗi <code>type</code> xuất hiện một lần (apiserver cũng báo "Duplicate" nếu trong cùng một đối tượng một <code>type</code> lặp lại). Khi sửa, sửa đối tượng cũ chứ đừng thêm đối tượng mới.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mặc định quá nhỏ làm app bị giết.</strong> Mặc định là con số áp cho <em>mọi</em> container quên khai, kể cả cái thật sự cần nhiều. Vượt <strong>limit bộ nhớ</strong> thì container bị nhân giết (<code>OOMKilled</code>, mã thoát 137 — cùng con số 137 mà build trên VPS của cuongthai.com từng gặp, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">deploy-vps 8.1</a>); vượt <strong>limit CPU</strong> thì chỉ bị bóp chậm lại. Một tiến trình Node.js (Express + Prisma, hoặc Next.js) dùng bao nhiêu bộ nhớ thì phải <em>đo</em> chứ không đoán. Cách tránh: chọn mặc định từ số đo thật (<code>kubectl top</code>, Prometheus), bắt đầu rộng rồi thu hẹp; và dạy dev rằng mặc định chỉ là lưới an toàn, workload nghiêm túc tự khai.</p></div>
<h3>10. Góc kẻ xấu và sự cố: LimitRange chặn được gì, không chặn được gì</h3>
<p>Giả sử một token CI của đội web bị lộ, và kẻ cầm token tạo pod đào tiền ảo trong <code>team-web</code>. LimitRange giúp ở ba chỗ: mỗi container bị chặn ở <code>max</code> (không xin được 64 CPU cho một container); kiểu "xin 100m nhưng bung tới 1 CPU" bị tỉ lệ chặn; pod không khai gì vẫn nhận limit mặc định thay vì chạy không trần (không còn BestEffort). Nhưng LimitRange <strong>không</strong> giới hạn <em>số lượng</em> — 1000 pod nhỏ vẫn là 1000 pod — nên phải có quota (bài 8.1) đi cùng. Nó cũng <strong>không phát hiện</strong> hành vi xấu: pod đào tiền nằm trong trần vẫn chạy; phát hiện là việc của log kiểm toán (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>) và giám sát.</p>
<ul>
<li><strong>Ai được sửa LimitRange?</strong> Ai có quyền <code>update</code>/<code>delete</code> trên <code>limitranges</code> thì gỡ được hàng rào của mình. Cũng như quota, chỉ nhóm nền tảng nên có quyền này (RBAC, chương 5).</li>
<li><strong>Không phải ranh giới bảo mật giữa các đội.</strong> Nó chống ăn lấn tài nguyên, không chống đọc dữ liệu hay gọi mạng chéo namespace; những việc đó là NetworkPolicy và RBAC (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>).</li>
<li><strong>Chỉ có hiệu lực khi tạo pod.</strong> Pod đã lọt vào trước khi có LimitRange (mục 9) vẫn chạy nguyên trạng — một lý do để dựng LimitRange <em>cùng lúc</em> với namespace, không đợi sau.</li>
</ul>
<p><strong>Một sự cố có thật: Blue Matador, tháng 6/2019.</strong> Blue Matador (công ty giám sát hạ tầng) công bố bài hậu kiểm <a href="https://www.bluematador.com/blog/post-mortem-kubernetes-node-oom" target="_blank" rel="noopener">"Post Mortem: Kubernetes Node OOM"</a> (đăng 09/07/2019; sự cố ngày 15–16/06/2019, được liệt kê trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>). Các node của họ liên tục báo <code>SystemOOM</code> và pod bị giết rồi khởi động lại. Tác giả suy ra thủ phạm là các pod của một ứng dụng bên thứ ba (fluentd gửi log) ăn hết bộ nhớ của node, và viết: "I did not specify any resource requests or limits" — pod đó không hề khai request/limit. Bài học họ tự rút ra: "Specify resource limits, especially for third-party applications". Lưu ý trung thực: chính tác giả thừa nhận không tìm được nguyên nhân gốc cho mọi triệu chứng (ví dụ phần liên quan đĩa), nên chuyện này là ví dụ cho <em>thiếu limit bộ nhớ</em>, không phải bản giải thích đầy đủ mọi lỗi của họ.<br><strong>Cách LimitRange/quota phòng:</strong> pod không khai gì sẽ được LimitRange điền <code>default</code> (limit) và <code>defaultRequest</code>. Khi đó một pod phình bộ nhớ bị nhân giết <em>riêng nó</em> (<code>OOMKilled</code>, chỉ pod đó khởi động lại) thay vì kéo cả node vào <code>SystemOOM</code>, còn scheduler biết pod cần bao nhiêu để xếp cho đúng. ResourceQuota giữ tổng của cả namespace. Hai điều kiện: LimitRange phải tồn tại <em>trong namespace chạy pod đó</em> và có hiệu lực <em>trước</em> khi pod được tạo (mục 9 — không hồi tố).</p>
<h3>11. Chạy thử từng bước</h3>
<p>Có hai phần. Phần 1 là lệnh <strong>thật chạy ở máy soạn</strong> (kubectl chỉ phía client, không cần cụm) — nó sinh các Deployment mà demo 02–04 đọc lại. Phần 2 là lệnh <strong>bạn gõ trên cụm của bạn</strong> (cần cụm dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — dựng lab</a>); máy soạn không có cụm nên tôi <em>không</em> dán bảng kết quả.</p>
<p><strong>Phần 1 — kubectl client thật (v1.34.1), tệp 05-kubectl.sh</strong></p>
<pre><code class="language-bash">export KUBECONFIG=tmp/kube-trong     # tệp rỗng: không đọc cấu hình máy
kubectl create deployment worker -n team-web --image=busybox:1.36 --replicas=3 --dry-run=client -o yaml -- sleep 3600
kubectl set resources -f deploy-khong-khai.yaml --local --limits=cpu=200m,memory=128Mi -o yaml</code></pre>
<p>Một ghi chú trung thực: <code>kubectl run --dry-run=client</code> <em>vẫn đòi kết nối tới apiserver</em> (bản 1.34.1 ở máy soạn báo "connection refused"), nên tôi dùng <code>create deployment</code>. Trên cụm của bạn thì <code>kubectl run</code> dùng được.</p>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- Deployment worker: KHÔNG khai tài nguyên, 3 bản sao
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: worker
  name: worker
  namespace: team-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: worker
  strategy: {}
  template:
    metadata:
      labels:
        app: worker
    spec:
      containers:
      - command:
        - sleep
        - "3600"
        image: busybox:1.36
        name: busybox
        resources: {}
status: {}
--- chỉ khai limit (kubectl set resources --local)
        resources:
          limits:
            cpu: 200m
            memory: 128Mi
status: {}</div>
<p>Bốn biến thể còn lại (<code>--requests=cpu=600m</code>; <code>--requests=cpu=2,… --limits=cpu=2,…</code>; <code>--requests=cpu=10m,…</code>; <code>--requests=cpu=100m… --limits=cpu=1,…</code>) cũng do lệnh thật sinh ra — tệp <code>05-kubectl.txt</code>. Tôi chỉ cắt phần <code>resources:</code> của từng cái:</p>
<div class="out">--- chỉ khai request cpu 600m (tạo xung đột với limit mặc định 250m)
        resources:
          requests:
            cpu: 600m
status: {}
--- limit vượt max (cpu 2, bộ nhớ 512Mi)
        resources:
          limits:
            cpu: "2"
            memory: 512Mi
          requests:
            cpu: "2"
            memory: 256Mi
status: {}
--- request dưới min (cpu 10m)
        resources:
          limits:
            cpu: 40m
            memory: 128Mi
          requests:
            cpu: 10m
            memory: 128Mi
status: {}
--- tỉ lệ limit/request quá cao (cpu 100m → 1)
        resources:
          limits:
            cpu: "1"
            memory: 256Mi
          requests:
            cpu: 100m
            memory: 128Mi
status: {}</div>
<p>Mọi tệp YAML của bài (kể cả LimitRange viết tay) được js-yaml đọc lại ở demo 07, để chắc không lỗi thụt lề:</p>
<div class="out">de-luyen-limitrange.yaml (1 tài liệu)
  LimitRange: dev-x/gioi-han-dev
de-luyen-pod-limit1.yaml (1 tài liệu)
  Pod: dev-x/pod-limit-1-cpu
deploy-chi-limit.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-duoi-min.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-khong-khai.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-ti-le.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-vuot-max.yaml (1 tài liệu)
  Deployment: team-web/worker
deploy-xung-dot.yaml (1 tài liệu)
  Deployment: team-web/worker
limitrange-chi-max-min.yaml (1 tài liệu)
  LimitRange: team-iot/chi-khai-max-min
limitrange-team-web.yaml (1 tài liệu)
  LimitRange: team-web/defaults-and-bounds
limitrange-tu-mau-thuan.yaml (1 tài liệu)
  LimitRange: team-iot/tu-mau-thuan
pod-thu.yaml (1 tài liệu)
  Pod: team-web/pod-thu
pvc-demo.yaml (3 tài liệu)
  PersistentVolumeClaim: team-web/pvc-nho
  PersistentVolumeClaim: team-web/pvc-vua
  PersistentVolumeClaim: team-web/pvc-to
quota-team-web.yaml (2 tài liệu)
  ResourceQuota: team-web/compute-resources
  ResourceQuota: team-web/object-counts

Tổng: 17 tài liệu YAML đọc được</div>
<p><strong>Phần 2 — trên cụm kind của bạn</strong></p>
<pre><code class="language-bash"># A. namespace và quota của bài 8.1 (chưa có LimitRange)
kubectl create namespace team-web
kubectl apply -f chay/cka-8-2-limit-range/quota-team-web.yaml

# B. Deployment không khai tài nguyên: quota chặn
kubectl apply -f chay/cka-8-2-limit-range/deploy-khong-khai.yaml
kubectl get deploy,rs,pods -n team-web
kubectl describe rs -n team-web | grep -B1 -A2 FailedCreate

# C. thêm LimitRange rồi để controller tạo lại pod
kubectl apply -f chay/cka-8-2-limit-range/limitrange-team-web.yaml
kubectl get limitrange defaults-and-bounds -n team-web -o yaml
kubectl rollout restart deployment worker -n team-web
kubectl get pods -n team-web -l app=worker
kubectl get pods -n team-web -l app=worker -o jsonpath='{.items[0].metadata.annotations}'
kubectl describe quota compute-resources -n team-web

# D. vi phạm cận trên: xoá bản cũ rồi apply bản limit cpu = 2
kubectl delete deployment worker -n team-web
kubectl apply -f chay/cka-8-2-limit-range/deploy-vuot-max.yaml
kubectl describe rs -n team-web | grep -A2 FailedCreate

# E. dry-run=server: thử Pod, không tạo gì
kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <strong>Bước B:</strong> <code>get deploy,rs,pods</code> cho Deployment <code>worker</code> không có pod nào sẵn sàng (0/3), không có pod; <code>describe rs</code> có sự kiện <code>Warning</code> lý do <code>FailedCreate</code>, lời nhắn có <code>failed quota: compute-resources: must specify</code> và nhắc container <code>busybox</code>. <strong>Bước C:</strong> <code>get limitrange -o yaml</code> cho thấy đúng các giá trị mục 3 (tệp khai đủ nên không có trường lạ nào được thêm); sau <code>rollout restart</code>, ba pod <code>worker-…</code> chạy (READY 1/1, STATUS Running); annotation của pod có khoá <code>kubernetes.io/limit-ranger</code> với chữ <code>LimitRanger plugin set:</code> nhắc cpu, memory request và limit cho container <code>busybox</code>; <code>describe quota</code> cho <code>requests.cpu</code> Used = 300m, <code>requests.memory</code> = 384Mi, <code>limits.cpu</code> = 750m, <code>pods</code> = 3 (nếu pod cũ đã biến mất hẳn; còn ReplicaSet cũ đang tắt thì có thể thấy số khác trong chốc lát). <strong>Bước D:</strong> không có pod mới; <code>describe rs</code> có <code>FailedCreate</code> với <code>maximum cpu usage per Container is 1, but limit is 2</code>. <strong>Bước E:</strong> lệnh báo <code>forbidden</code> và cùng chữ <code>maximum cpu usage per Container</code>, không có YAML. <strong>Đạt khi</strong> bạn <em>dự đoán trước</em> Used của <code>requests.cpu</code> ở bước C bằng phép nhân tay (3 × 100m) rồi đối chiếu.</p></div>
<h3>12. Với cuongthai.com thì việc này đang làm thế nào — và khi nào mới đáng dùng LimitRange</h3>
<p>cuongthai.com là một VPS 6 GB RAM chạy Docker Compose, <strong>không có namespace, không có LimitRange</strong>. Điều nó có là hệ quả của việc <em>không có mặc định</em>: một thứ ăn hết phần của mọi thứ. Build ngay trên VPS từng bị hệ điều hành giết vì hết RAM (mã thoát 137) khi build song song, và cache build từng phình 7,6 GB trên chính ổ đĩa chứa PostgreSQL (tài liệu vận hành của cuongthai.com). Mặc định của Docker là "không giới hạn" — chính là điều LimitRange ra đời để vá.</p>
<p>Lời giải của cuongthai.com là <em>dời việc nặng sang máy khác</em> (build ở máy nhà). Với một người và một VPS, đó là lời giải đúng. Nếu muốn giới hạn từng dịch vụ trên một máy, Compose có thuộc tính giới hạn bộ nhớ/CPU cho từng service (xem bài <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">docker 2.5</a>) — nhưng bạn phải <em>nhớ ghi cho từng service</em>, và quên một service thì service đó lại không có trần. Khác biệt của LimitRange: nó là mặc định <em>của cả namespace</em>, đặt một lần, áp cho mọi thứ sau này.</p>
<div class="callout ok"><p><strong>Khi nào đáng dùng:</strong> có từ hai đội (hoặc dev/staging/prod) chung một cụm; CI chạy job ngay trong cụm; dự án outsourcing chia cụm cho nhiều nhóm; hoặc bạn không tin mọi workload sẽ tự khai request/limit — nhất là khi đã có ResourceQuota đòi chúng. <strong>Khi chưa cần:</strong> một cụm cho đúng một đội, hay một VPS + Compose như cuongthai.com — theo dõi RAM/đĩa và đặt giới hạn từng service là đủ.</p></div>
<h3>13. Ở công ty làm thế nào</h3>
<ul>
<li><strong>LimitRange sinh cùng namespace.</strong> Namespace + ResourceQuota + LimitRange (+ NetworkPolicy chặn mặc định, bài 8.3) được tạo từ một bộ khởi tạo trong Git (Kustomize hoặc Helm), không ai gõ tay. Đổi mặc định đi qua pull request / change request.</li>
<li><strong>Con số có cơ sở.</strong> Mặc định và cận lấy từ mức dùng thật (Prometheus, <code>kubectl top</code>), thoả thuận với đội, và được xem lại định kỳ. Mặc định được bàn <em>cùng</em> quota (mục 7).</li>
<li><strong>Dev không bị bất ngờ.</strong> Tài liệu nội bộ ghi "namespace của bạn có LimitRange X: mặc định là…, tối đa là…". Lời nhắn <code>maximum … per Container</code> có trong hướng dẫn xử lý lỗi; lỗi "request lớn hơn limit mặc định" (mục 6) được ghi riêng.</li>
<li><strong>Kiểm trước khi merge.</strong> Pipeline chạy <code>kubectl apply --dry-run=server</code> trên một pod mẫu hoặc trên manifest thật để bắt lỗi LimitRange/quota sớm — nhớ mục 8: thử Deployment không đủ.</li>
<li><strong>Quyền sửa hẹp</strong> (chỉ nhóm nền tảng) và có đường vào khẩn cấp được ghi lại. <strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, còn LimitRange, quota và việc chia cụm cho các đội vẫn là việc của đội nền tảng bên bạn.</li>
</ul>
<div class="note-ct"><p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào:</strong> một ticket kiểu "pod của em không lên, báo <code>maximum cpu usage per Container is …</code>" hoặc "em chỉ khai request mà pod bị <code>is invalid</code>". Việc của bạn: <code>describe rs</code> lấy nguyên văn lời nhắn → <code>kubectl get limitrange -o yaml</code> xem cận và mặc định của namespace → đối chiếu với manifest của dev → trả lời bằng con số cụ thể ("limit của em là 2, trần là 1"). <em>Không</em> tự sửa LimitRange để cho qua — hỏi người sở hữu namespace.</p></div>
<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Dev quên khai request/limit. Namespace có quota thì chuyện gì xảy ra? Có LimitRange thì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> chỉ có quota (có khoá cpu/memory) thì pod bị từ chối "must specify"; có LimitRange thì apiserver điền request/limit mặc định trước khi tới quota, nên pod được tạo.</li>
<li><em>Đào sâu:</em> vì sao LimitRange "đến trước" quota? — LimitRanger là plugin admission đứng sớm trong danh sách, quota đứng cuối.</li>
<li><em>Lỗi hay gặp:</em> nói LimitRange giới hạn tổng của namespace (đó là quota).</li>
</ul>
<p><strong>Cấp fresher — "Em chạy kubectl apply --dry-run=server cho Deployment, không lỗi, nhưng khi apply thật thì không có pod. Vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> LimitRanger và quota kiểm Pod chứ không kiểm Deployment; pod do ReplicaSet tạo sau và bị chặn lúc đó. Xem <code>describe rs</code> tìm <code>FailedCreate</code>.</li>
<li><em>Đào sâu:</em> làm sao kiểm trước? — dry-run=server trên một Pod mẫu lấy từ template.</li>
<li><em>Lỗi hay gặp:</em> đi tìm lỗi trong log container hay scheduler — pod chưa hề tồn tại.</li>
</ul>
<p><strong>Cấp 1–2 năm — "Pod chỉ khai request cpu 700m, namespace có LimitRange default limit 500m. Chuyện gì xảy ra, và ai sửa?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> LimitRanger điền limit 500m; request 700m &gt; limit nên validation của Pod từ chối "is invalid … must be less than or equal to cpu limit". Dev sửa bằng cách khai cả limit (≥ 700m, ≤ max), hoặc quản trị viên nâng <code>default</code>.</li>
<li><em>Đào sâu:</em> vì sao không phải "forbidden"? — vì lỗi do kiểm hợp lệ của Pod (bước 2), không phải do LimitRanger (bước 3); LimitRange không kiểm tính nhất quán của giá trị nó điền.</li>
<li><em>Lỗi hay gặp:</em> đổ cho dev "viết sai" mà không nhìn LimitRange của namespace.</li>
</ul>
<p><strong>Cấp 3+ năm — "Thiết kế LimitRange cho cụm mười đội: chọn default, defaultRequest, max và ratio thế nào, rủi ro gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> lấy số từ mức dùng đo được; <code>defaultRequest</code> sát mức dùng điển hình, <code>default</code> rộng hơn để request hợp lý nằm dưới nó; <code>max</code> theo node nhỏ nhất (một container không được lớn hơn một node); ratio để chặn bung quá mức; khai tường minh mọi trường vì apiserver ngầm điền; kiểm bằng dry-run trong CI; xem mặc định cùng quota vì nó quyết định sức chứa; cảnh báo OOMKilled/throttling sau khi đặt.</li>
<li><em>Đào sâu:</em> chỉ khai min/max thì sao? — apiserver ngầm đặt default = max và defaultRequest = default, nên mọi container quên khai đặt chỗ bằng trần.</li>
<li><em>Lỗi hay gặp:</em> đặt mặc định quá nhỏ cho mọi đội rồi ngạc nhiên vì OOMKilled hàng loạt.</li>
</ul>
<h3>15. Tác vụ kiểu đề thi CKA (bài luyện tự soạn, không phải đề thi thật)</h3>
<div class="callout warn"><p><strong>Thời gian gợi ý: 7 phút.</strong> (1) Tạo namespace <code>dev-x</code>. (2) Trong đó tạo LimitRange <code>gioi-han-dev</code>: container quên khai nhận limit <code>cpu 200m, memory 256Mi</code> và request <code>cpu 100m, memory 128Mi</code>; limit CPU của mỗi container tối đa <code>500m</code>. (3) Chứng minh bằng <code>--dry-run=server</code> rằng pod <code>nginx:1.27</code> không khai gì nhận đúng giá trị mặc định, và pod đòi limit cpu <code>1</code> bị từ chối.</p></div>
<p><strong>Lời giải từng lệnh</strong> (LimitRange không có lệnh imperative nên phải có tệp YAML — trong phòng thi, chép khung từ trang tài liệu rồi sửa):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: gioi-han-dev
  namespace: dev-x
spec:
  limits:
    - type: Container
      default:
        cpu: 200m
        memory: 256Mi
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      max:
        cpu: 500m</code></pre>
<pre><code class="language-bash">kubectl create namespace dev-x
kubectl apply -f chay/cka-8-2-limit-range/de-luyen-limitrange.yaml
kubectl get limitrange gioi-han-dev -n dev-x -o yaml     # đọc những gì apiserver đã điền
kubectl run a --image=nginx:1.27 -n dev-x --dry-run=server -o yaml | grep -A8 'resources:'
kubectl create -f chay/cka-8-2-limit-range/de-luyen-pod-limit1.yaml --dry-run=server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>get limitrange</code> cho thấy đúng các trường bạn viết (vì đã khai đủ <code>default</code> và <code>defaultRequest</code> nên apiserver không điền thêm gì ở đó); lệnh <code>kubectl run … --dry-run=server -o yaml</code> in YAML có <code>requests</code> 100m/128Mi và <code>limits</code> 200m/256Mi; lệnh cuối báo <code>forbidden</code> với <code>maximum cpu usage per Container is 500m, but limit is 1</code>. <strong>Đạt khi</strong> <code>kubectl get pods -n dev-x</code> không có pod nào (dry-run không tạo gì).</p></div>
<p>Để chắc lập luận đúng ngay cả khi chưa có cụm, mô phỏng chạy lại đúng ba tình huống từ tệp YAML của đề (<strong>mô phỏng, không phải output kubectl</strong>):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/limit-range/
LimitRange dev-x/gioi-han-dev: hợp lệ

Pod không khai tài nguyên: được tạo
  app: requests cpu=100m,memory=128Mi · limits cpu=200m,memory=256Mi
  annotation: LimitRanger plugin set: cpu, memory request for container app; cpu, memory limit for container app

Pod đòi limit cpu 1: pods "pod-limit-1-cpu" is forbidden: maximum cpu usage per Container is 500m, but limit is 1

Pod request 50m / limit 400m: được tạo
  app: requests cpu=50m,memory=128Mi · limits cpu=400m,memory=256Mi</div>
<p>Hai mẹo thi: <code>kubectl explain limitrange.spec.limits</code> in danh sách trường ngay trong terminal thi nếu bạn quên tên (<code>defaultRequest</code> hay <code>defaultrequest</code>?); và luôn <code>get limitrange -o yaml</code> sau khi tạo để biết apiserver đã điền gì.</p>
<div class="note-ct"><p><strong>Dự án LabFlow — Mốc 8.</strong> Chương 8 dựng "namespace chuẩn cho hai đội". Bài 8.1 cho bạn quota của <code>team-web</code> và <code>team-iot</code>; bài này thêm viên gạch thứ hai: một LimitRange <code>defaults-and-bounds</code> cho mỗi namespace (khai tường minh <code>default</code> và <code>defaultRequest</code>, dựng cùng lúc với namespace). Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> ghép thêm NetworkPolicy chặn mặc định và RBAC; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">8.5 — lab chương 8</a> chốt bộ khởi tạo hoàn chỉnh.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm kind của bạn, chạy bước A–C ở mục 11. Ghi lại nguyên văn câu có chữ <code>must specify</code> (bước B) và giá trị annotation <code>kubernetes.io/limit-ranger</code> (bước C).</li>
<li><strong>Dự đoán trước, rồi chạy:</strong> áp <code>deploy-xung-dot.yaml</code> (chỉ request cpu 600m). Viết ra giấy: lỗi bắt đầu bằng "forbidden" hay "invalid"? Của bước nào trong sơ đồ mục 2? Rồi xem <code>describe rs</code>.</li>
<li>Chạy trong một namespace RIÊNG để không có hai LimitRange chung chỗ (bẫy mục 9): <code>kubectl create namespace team-iot</code> (bỏ qua nếu đã có từ bài 8.1), <code>kubectl apply -f chay/cka-8-2-limit-range/limitrange-chi-max-min.yaml</code> (tệp đã khai sẵn namespace <code>team-iot</code>), rồi <code>kubectl get limitrange chi-khai-max-min -n team-iot -o yaml</code>: <code>defaultRequest</code> đã bằng <code>max</code> như mục 4 chưa? Xong thì dọn: <code>kubectl delete limitrange chi-khai-max-min -n team-iot</code>. <strong>Đừng</strong> apply tệp này vào <code>team-web</code>: nó sẽ thành LimitRange thứ hai ở đó, mặc định trở nên "không xác định" và max 500m còn chặn các bước sau.</li>
<li>Chạy <code>kubectl create -f chay/cka-8-2-limit-range/pod-thu.yaml --dry-run=server</code>, rồi <code>kubectl get pods -n team-web</code> để chắc không có pod <code>pod-thu</code>. Sau đó thử cùng thao tác với <code>kubectl apply --dry-run=server -f deploy-vuot-max.yaml</code> và giải thích vì sao KHÔNG báo lỗi.</li>
<li>Giữ nguyên bước 4 nhưng đổi sang một Pod thật có limit cpu 2 rồi giải thích bằng sơ đồ mục 2: lỗi xuất hiện ở bước nào.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời đúng cả ba câu "forbidden hay invalid", "defaultRequest bằng bao nhiêu" và "vì sao dry-run Deployment không báo lỗi" <em>trước</em> khi nhìn kết quả.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">LimitRange (giới hạn theo khoảng)</span><span class="v">đối tượng trong namespace đặt mặc định, cận dưới/trên và tỉ lệ cho Container, Pod, PVC</span></div>
  <div class="kv"><span class="k">default / defaultRequest (limit và request mặc định)</span><span class="v">giá trị điền cho container chưa khai limit / request</span></div>
  <div class="kv"><span class="k">min / max (cận dưới / cận trên)</span><span class="v">request không thấp hơn min, limit không vượt max</span></div>
  <div class="kv"><span class="k">maxLimitRequestRatio (tỉ lệ limit/request tối đa)</span><span class="v">limit chia request không được vượt số này — "mức bung tối đa"</span></div>
  <div class="kv"><span class="k">LimitRanger (plugin admission)</span><span class="v">trạm trong apiserver điền mặc định rồi kiểm min/max/tỉ lệ cho Pod và PVC</span></div>
  <div class="kv"><span class="k">--dry-run=server (chạy thử trên server)</span><span class="v">apiserver chạy cả chuỗi admission nhưng không lưu</span></div>
  <div class="kv"><span class="k">QoS class (lớp chất lượng dịch vụ)</span><span class="v">BestEffort, Burstable, Guaranteed — suy từ request/limit của pod</span></div>
  <div class="kv"><span class="k">OOMKilled (bị giết vì hết bộ nhớ)</span><span class="v">container vượt limit bộ nhớ nên bị nhân giết, mã thoát 137</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>LimitRange nhìn từng container/pod/PVC, quota nhìn cả namespace; LimitRanger đứng sớm, quota đứng cuối chuỗi admission.</li>
<li>Container quên khai thì nhận <code>default</code>/<code>defaultRequest</code> theo từng khoá cpu/memory; chỉ khai limit thì request = limit (bước 0), LimitRange không động tới.</li>
<li>Chỉ khai min/max thì apiserver ngầm đặt default = max và defaultRequest = default — hãy khai tường minh và đọc lại bằng <code>get -o yaml</code>.</li>
<li>Vi phạm min/max/tỉ lệ là 403 "forbidden"; request lớn hơn limit mặc định là "invalid" vì LimitRange không kiểm tính nhất quán của giá trị nó điền.</li>
<li><code>--dry-run=server</code> chạy cả chuỗi admission nhưng LimitRanger chỉ nhìn Pod/PVC — thử một Pod, đừng thử Deployment.</li>
<li>Không hồi tố, mỗi namespace một LimitRange, và chọn mặc định từ số đo thật vì nó quyết định cả sức chứa của quota.</li>
</ul>
<p>📌 Đọc thêm (tài liệu chính thức):</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">Trang gốc: ví dụ request 700m xung đột với limit mặc định 500m, và cảnh báo về hai LimitRange.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">API Concepts — Dry-run</span><span class="lc-sub">Đoạn mô tả <code>dryRun</code>: chạy cả chuỗi admission nhưng không lưu, không tác dụng phụ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/manage-resources/memory-constraint-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Configure Minimum and Maximum Memory Constraints for a Namespace</span><span class="lc-sub">Bài thực hành chính thức: tạo LimitRange min/max bộ nhớ và thử pod vi phạm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Pod Quality of Service Classes</span><span class="lc-sub">Vì sao request/limit mặc định quyết định pod là BestEffort, Burstable hay Guaranteed.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật của nhiều công ty — lọc theo CPU throttling, OOM, noisy neighbour.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài trước: 8.1 — ResourceQuota</span><span class="lc-sub">Nửa còn lại của hàng rào: trần tổng theo namespace.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp: 8.3 — Mẫu dùng chung cụm</span><span class="lc-sub">Ghép quota, LimitRange, NetworkPolicy và RBAC thành một bộ khởi tạo namespace.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Multi-tenancy patterns: namespace per team, default-deny network policy, RBAC and quotas together|||8.3 — Mẫu dùng chung cụm: mỗi đội một namespace, NetworkPolicy chặn mặc định, RBAC và quota cùng lúc",
      slug: "cka-8-3-da-nguoi-thue",
      type: "LESSON",
      isFreePreview: true,
      description: "Namespace chỉ là hàng rào mềm: bộ khởi tạo namespace chuẩn (quota, LimitRange, NetworkPolicy chặn mặc định + DNS, RoleBinding theo nhóm, Pod Security) dựng bằng Kustomize, mô phỏng NetworkPolicy (AND/OR, hai phía), chỗ hở của vai edit, khi nào tách cụm — kèm lệnh cho cụm kind, đề luyện kiểu CKA và câu hỏi phỏng vấn.",
      // tiêu đề Gemini đề xuất (chưa dùng): 8.3 — Multi-tenancy patterns: namespace per team, default-deny, RBAC and quotas|||8.3 — Mẫu dùng chung cụm: mỗi đội một namespace, chặn mặc định, RBAC và quota
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Many teams sharing one cluster</span>
<h2>A namespace per team is only a soft fence: you must combine quota, LimitRange, a default-deny NetworkPolicy, group-based RBAC and Pod Security into one bootstrap kit before a namespace becomes a "flat with a lock" — and sometimes you still have to split the cluster</h2>
<p class="lead">In 8.1 and 8.2 you built two quota pieces for <code>team-web</code> and <code>team-iot</code>. This lesson answers the administrator's question: <em>"two teams share one cluster — how do we stop one team eating the whole cluster, reading the other's data, or calling into the other's services?"</em> By the end you can say what a namespace isolates and what it does <em>not</em>, build a standard namespace bootstrap kit with Kustomize for many teams, predict whether a NetworkPolicy blocks or allows a connection (including the AND/OR trap and the "blocking egress also blocks DNS" trap), see the gap "the <code>edit</code> role can write NetworkPolicies", and decide when to stop sharing and split the cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-8-3-da-nguoi-thue/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-8-3-da-nguoi-thue/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap: four pieces already learned — and two to be learned in depth later</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: the <em>total</em> ceiling of resources and object counts for a namespace. Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a>: the pre-written defaults and min/max bounds per container, running before the quota. Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 — RBAC for administrators</a>: Role/ClusterRole, the two kinds of binding, aggregated roles, break-glass access; and in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>: a person's name (CN) and group (O) live in the certificate — RBAC sees only those two strings. Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2 — Choosing and operating a CNI</a>: NetworkPolicy is enforced by the <em>CNI</em>, not by Kubernetes itself; a CNI that does not enforce still accepts the policy and blocks nothing.</p></div>
<p>The two remaining pieces of the kit — <strong>NetworkPolicy</strong> and <strong>Pod Security</strong> — will be taught in depth in the <a href="/courses/kubernetes">Kubernetes</a> course (<strong>Pod Security Admission</strong> = a gatekeeper inside the apiserver that reads the <code>pod-security.kubernetes.io/…</code> labels on a namespace and rejects or warns about pods that break them; lessons <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2 NetworkPolicy</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3 Pod Security Standards</a>; those two lessons are still being written). So this lesson is self-contained: section 5 explains NetworkPolicy well enough to use it and predict it, and section 3 says enough about Pod Security to set the right label.</p>
<p>Back to our multi-household building. A <strong>namespace</strong> (a "compartment" of the cluster that groups objects) is a <em>flat</em>. The quota is the flat's utility allowance. The LimitRange is the form pre-filled at the front desk. RBAC (role-based access control) is the <em>key</em>: who can open which flat. NetworkPolicy is the <em>door and bell</em>: who may knock on which flat, and which flat may go out. Pod Security is the <em>building code</em>: no knocking down load-bearing walls — i.e. no pod running privileged or mounting the node's own folders. A flat with only a utility allowance and no lock or door is not yet a flat.</p>

<h3>2. Soft and hard: what a namespace isolates, and what it does NOT</h3>
<p>The official <a href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">multi-tenancy</a> page (many parties sharing one cluster — a "tenant" is a party, here a team) opens with an admission: Kubernetes has <em>no</em> first-class concept of users or tenants; it only gives you tools to assemble yourself. The page splits sharing into two kinds: <strong>multiple teams</strong> inside one company (the teams trust each other to some degree and usually use <code>kubectl</code> or a pipeline directly) and <strong>multiple customers</strong> of a SaaS vendor (customers never touch the cluster, but need strong isolation). This lesson is mostly about the first kind — the kind you will meet in an FPT Software project when one cluster serves several project groups.</p>
<p>Per the same page, "soft" and "hard" are the two ends of <em>one spectrum</em>, not two clear categories: "hard" usually describes parties that <em>do not trust each other</em> (fear of data leaks or denial-of-service attacks). A namespace is the starting point of that spectrum — its cost is close to zero, but it only isolates things that <em>are namespaced</em>. The table below is what you must know by heart:</p>
<table><thead><tr><th>What needs isolating</th><th>Does a namespace do it?</th><th>What to add</th></tr></thead><tbody>
<tr><td>Object names (two teams both name something <code>web</code>)</td><td>Yes — a name only has to be unique inside the namespace</td><td>—</td></tr>
<tr><td>Who may edit/read which object</td><td>Only with namespace-scoped RBAC</td><td>Group RoleBindings (section 7)</td></tr>
<tr><td>Total resources and object count</td><td>Only with a quota</td><td>ResourceQuota + LimitRange (8.1, 8.2)</td></tr>
<tr><td>Who can talk to whom on the network</td><td><strong>No</strong> — by default every pod can reach every pod, even across namespaces</td><td>Default-deny NetworkPolicy + an enforcing CNI (section 5)</td></tr>
<tr><td>Privileged pods, mounting node folders</td><td><strong>No</strong></td><td>Pod Security labels on the namespace (section 3)</td></tr>
<tr><td>The OS kernel, kubelet, nodes</td><td><strong>No</strong> — pods on one node share one kernel</td><td>Dedicated nodes via taints (7.2) or sandboxes/VMs; at the extreme a separate cluster</td></tr>
<tr><td>Cluster-scoped objects: CRDs, StorageClasses, admission webhooks, PersistentVolumes</td><td><strong>No</strong> — they belong to no namespace (the page names CRDs, StorageClasses and webhooks explicitly)</td><td>Only cluster admins may touch them; or a virtual control plane per team</td></tr>
<tr><td>The shared kube-apiserver and etcd</td><td><strong>No</strong> — a team hammering the API or creating tens of thousands of objects slows everyone</td><td>Object-count quotas (8.1); API Priority and Fairness</td></tr>
<tr><td>Resolving the other team's service names in DNS</td><td><strong>No</strong> — per the docs, DNS resolves across all namespaces by default</td><td>CoreDNS configuration (6.3) if you must prevent it</td></tr>
</tbody></table>
<p>Read the table down the column: the "No" rows are why a namespace is called a <em>soft fence</em>. It isolates the "paperwork layer" (names, permissions, allowances) well but does not touch the "physical layer" (kernel, nodes, network, shared API). The docs say it plainly: a quota does <em>not</em> protect against every kind of sharing — network traffic, for example; for that, dedicated nodes may be a better answer.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Namespace + kit</span><span class="lz-v">near-zero cost; isolates the "paperwork layer" + network + Pod Security — enough for teams inside one company</span></div>
  <div class="lz-layer"><span class="lz-k">2 · + dedicated nodes per team (taints/tolerations)</span><span class="lz-v">no mixing pods of two teams on a node; mechanism learned in 7.2; kubelet and API are still shared</span></div>
  <div class="lz-layer"><span class="lz-k">3 · + sandboxing (VM or a user-space kernel)</span><span class="lz-v">for running untrusted code; one execution environment per pod</span></div>
  <div class="lz-layer"><span class="lz-k">4 · A virtual control plane per tenant</span><span class="lz-v">each party gets its own API server so even CRDs and webhooks are isolated; nodes still shared; costly to operate</span></div>
  <div class="lz-layer"><span class="lz-k">5 · One cluster per tenant</span><span class="lz-v">strongest isolation; in exchange every job of chapters 2–5 (build, upgrade, etcd backup, certificates) is multiplied per cluster</span></div>
</div>
<p>The five rungs are a <em>ladder</em> you climb as trust between parties drops or legal requirements rise. Section 10 turns the ladder into a decision question "when to split the cluster". For now — since most companies start on rung 1 — we learn to do rung 1 <em>right</em>.</p>

<h3>3. The standard namespace bootstrap kit: seven pieces, created in order</h3>
<p>The core idea: <strong>never hand over a bare namespace</strong>. Every time a new team arrives, the platform creates the namespace <em>together with</em> the whole kit below, from one single template. That avoids "team A has a quota and team B was forgotten" — the checker in section 4 catches exactly that.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Namespace + labels</div><div class="lz-nsub">a <code>team</code> label for filtering/chargeback; two Pod Security labels: <code>pod-security.kubernetes.io/enforce: baseline</code> (a violation rejects the pod) and <code>…/warn: restricted</code> (only warns the user)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ResourceQuota</div><div class="lz-nsub">the team's total CPU/memory/pod ceiling (lesson 8.1)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">LimitRange</div><div class="lz-nsub">defaults + min/max per container; runs before the quota so pods that forgot to declare still pass (lesson 8.2)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicy <code>default-deny-all</code></div><div class="lz-nsub">selects every pod, isolates both in and out, no rules — "close every door"</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicy for DNS</div><div class="lz-nsub">re-opens the path to CoreDNS on port 53, because closing egress also closes name lookup</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicies "same namespace" and "from the ingress controller"</div><div class="lz-nsub">re-open the legitimate paths: pods within the team talk to each other; the ingress controller reaches only the public pods</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">RoleBinding for the group</div><div class="lz-nsub">binds the team's <em>group</em> to the <code>edit</code> role inside the namespace — done <em>last</em>, once the flat has all its locks</div></div></div>
</div>
<p>Why is the RoleBinding last <em>in the process</em>? Because from the moment the team is told and has rights, people start creating things in the namespace. If the quota or NetworkPolicy is not there yet, that is a window for pods to appear with no limits. Done as <em>one apply</em> from a Kustomize folder, the objects are sent one after another within seconds (Kustomize puts the Namespace first — the output below shows it), so the technical window is very short; what is worth keeping is the process rule: tell the team only after the apply finished <em>and</em> the checker reports everything present. For more strictness, split into two applies: everything except the RoleBinding first, the RoleBinding alone second.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Request</span><span class="lz-d">a new team opens a pull request adding <code>overlays/team-xxx</code> (team name, group, allowance)</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Build + check</span><span class="lz-d"><code>kubectl kustomize</code> renders YAML; the checker turns the pull request red if any piece is missing</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Review + merge</span><span class="lz-d">a platform person reviews the allowance and group name (a wrong quota number is real money)</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Apply with platform rights</span><span class="lz-d">the platform pipeline applies it to the cluster; teams do <em>not</em> create namespaces themselves</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">The team uses it</span><span class="lz-d">the team's group logs in, <code>kubectl</code> only works inside their own namespace</span></div>
</div>
<p>About the two Pod Security labels: per the <a href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">Pod Security Admission</a> page (stable since Kubernetes v1.25), each namespace has three modes — <code>enforce</code> (a violation <em>rejects</em> the pod), <code>audit</code> (adds an annotation to the audit log, still allowed), <code>warn</code> (shows the user a warning, still allowed) — and three levels: <code>privileged</code> (unrestricted), <code>baseline</code> (blocks known privilege escalations, allows a minimally specified pod) and <code>restricted</code> (hardened per current best practice). The <code>baseline</code> level forbids <code>hostPath</code> volumes, <code>privileged</code> containers and sharing the node's network/PID namespaces (<code>hostNetwork</code>, <code>hostPID</code>, <code>hostIPC</code>), so a dev who mounts a node folder into a pod — by mistake or on purpose — is stopped. A detail often forgotten: <code>enforce</code> applies only to <em>pods</em>, not to Deployments/Jobs — a violating Deployment is still created, and then its child pods are rejected (look at the ReplicaSet events); <code>warn</code> and <code>audit</code> also apply to workload objects. Setting <code>enforce: baseline</code> together with <code>warn: restricted</code> is a comfortable combination: block the dangerous now, and warn about what will be tightened.</p>
<div class="callout ok"><p>The full Pod Security Standards (each clause of <code>baseline</code>/<code>restricted</code>, exemptions, testing) will be learned in depth in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Standards lesson of the Kubernetes course</a> and in the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (both being written). Here you only need to know <em>where the label goes and how it blocks</em>.</p></div>

<h3>4. Step-by-step run (1): build the kit for two teams with Kustomize</h3>
<p>We use <strong>Kustomize</strong> (a tool that merges and patches YAML, built into <code>kubectl</code> as <code>kubectl kustomize</code> / <code>kubectl apply -k</code>) to generate the kit for many teams from <em>one base</em>. The base holds every piece with a placeholder namespace name <code>tenant</code>; each overlay only says what <em>differs</em>: the namespace name, the group name and the quota numbers. Kustomize is taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">lesson 11.1</a>; here you only need to read three files. This is the base <code>kustomization.yaml</code> and the two most important NetworkPolicy files:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - quota.yaml
  - limitrange.yaml
  - netpol-default-deny.yaml
  - netpol-allow-dns.yaml
  - netpol-allow-same-namespace.yaml
  - netpol-allow-from-ingress-controller.yaml
  - rolebinding-devs.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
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
<p>The quota, LimitRange, the other two NetworkPolicies and the RoleBinding live in the same <code>kit/base/</code> folder (the quota and LimitRange carry the very numbers you used in 8.1 and 8.2). The <code>team-iot</code> overlay only says what <em>differs</em> from the base — printed verbatim:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: team-iot
resources:
  - ../../base
labels:
  - pairs:
      team: iot
    includeSelectors: false
patches:
  - target:
      kind: RoleBinding
      name: devs-edit
    patch: |-
      - op: replace
        path: /subjects/0/name
        value: team-iot-devs
  - target:
      kind: ResourceQuota
      name: compute
    patch: |-
      - op: replace
        path: /spec/hard/pods
        value: "4"
      - op: replace
        path: /spec/hard/requests.cpu
        value: "1"
      - op: replace
        path: /spec/hard/requests.memory
        value: 1536Mi
      - op: replace
        path: /spec/hard/limits.cpu
        value: "2"
      - op: replace
        path: /spec/hard/limits.memory
        value: 3Gi</code></pre>
<p>One thing to notice: the <code>namespace: team-iot</code> field at the top fills <code>metadata.namespace</code> for every namespaced object <em>and also renames the Namespace object itself</em> — so the base only needs the placeholder name <code>tenant</code>, with no separate patch for the namespace name (tested: with the patch removed the output is still <code>name: team-iot</code>). The remaining <code>patches</code> only change the group name and the quota numbers. Now run it for real. The first two commands of the script are <code>kubectl create … --dry-run=client</code> (generate YAML offline, no cluster needed), the last one is <code>kubectl kustomize</code> building the two overlays (measured on the authoring machine, kubectl v1.34.1 — your version will differ):</p>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- kubectl create quota (hạn mức của một đội, sinh offline)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-web
spec:
  hard:
    limits.cpu: "4"
    limits.memory: 6Gi
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
status: {}
--- kubectl create rolebinding (nhóm team-web-devs được vai edit trong team-web)
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: devs-edit
  namespace: team-web
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: edit
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: team-web-devs
--- kubectl kustomize: dựng bộ khởi tạo cho hai đội từ MỘT base
     144 chay/cka-8-3-da-nguoi-thue/kit-team-web.rendered.yaml
     144 chay/cka-8-3-da-nguoi-thue/kit-team-iot.rendered.yaml
     288 total
số tài liệu YAML team-web: 8
số tài liệu YAML team-iot: 8</div>
<p>The line <code>status: {}</code> in the YAML generated by <code>kubectl create quota</code> is normal — an empty status field the apiserver ignores. The "8 YAML documents" per team: 1 Namespace + 1 ResourceQuota + 1 LimitRange + 4 NetworkPolicies + 1 RoleBinding. A Node program reads the result back with js-yaml to prove there is no indentation error and compares the two teams' quotas:</p>
<div class="out">--- team-web: 8 tài liệu
  Namespace      team-web                       ns=(không — cấp cụm)
  ResourceQuota  compute                        ns=team-web
  RoleBinding    devs-edit                      ns=team-web
  LimitRange     defaults-and-bounds            ns=team-web
  NetworkPolicy  allow-dns-egress               ns=team-web
  NetworkPolicy  allow-from-ingress-controller  ns=team-web
  NetworkPolicy  allow-same-namespace           ns=team-web
  NetworkPolicy  default-deny-all               ns=team-web
--- team-iot: 8 tài liệu
  Namespace      team-iot                       ns=(không — cấp cụm)
  ResourceQuota  compute                        ns=team-iot
  RoleBinding    devs-edit                      ns=team-iot
  LimitRange     defaults-and-bounds            ns=team-iot
  NetworkPolicy  allow-dns-egress               ns=team-iot
  NetworkPolicy  allow-from-ingress-controller  ns=team-iot
  NetworkPolicy  allow-same-namespace           ns=team-iot
  NetworkPolicy  default-deny-all               ns=team-iot
--- cùng một base, hạn mức khác nhau (do patch của overlay):
  limits.cpu       team-web=4      team-iot=2
  limits.memory    team-web=6Gi    team-iot=3Gi
  pods             team-web=8      team-iot=4
  requests.cpu     team-web=2      team-iot=1
  requests.memory  team-web=3Gi    team-iot=1536Mi</div>
<p>One base, two teams with different allowances thanks only to the overlay patches. "Adding a third team" is now: copy an overlay folder, change a few numbers and the group name, open a pull request.</p>
<h4>A checker: "does the namespace have the full kit?"</h4>
<p>Step 2 of the diagram in section 3 needs a checker. The code below is <strong>this course's own rule</strong> (a seven-line checklist, not a Kubernetes feature — in the wild you will meet tools like OPA/Conftest or Kyverno doing a similar job): it reads YAML with js-yaml and reports what is missing. We try it on two teams built from the overlays and on a hand-made <code>team-qa</code> namespace that deliberately lacks most pieces (file <code>team-qa-thieu.yaml</code>, including a RoleBinding that grants rights to the group <code>system:authenticated</code> — i.e. <em>everyone logged in</em>):</p>
<div class="out">BỘ KIỂM CỦA KHOÁ (checklist tự viết, không phải tính năng Kubernetes)
--- team-web (từ overlay)
  [ĐẠT] Pod Security: nhãn enforce
  [ĐẠT] ResourceQuota có requests.cpu và requests.memory
  [ĐẠT] LimitRange có default cho container
  [ĐẠT] NetworkPolicy chặn mặc định cả hai chiều
  [ĐẠT] Cho phép egress tới DNS (cổng 53)
  [ĐẠT] RoleBinding gắn cho NHÓM của đội
  [ĐẠT] Không gắn quyền cho nhóm system:authenticated
  =&gt; 7/7 mục đạt
--- team-iot (từ overlay)
  [ĐẠT] Pod Security: nhãn enforce
  [ĐẠT] ResourceQuota có requests.cpu và requests.memory
  [ĐẠT] LimitRange có default cho container
  [ĐẠT] NetworkPolicy chặn mặc định cả hai chiều
  [ĐẠT] Cho phép egress tới DNS (cổng 53)
  [ĐẠT] RoleBinding gắn cho NHÓM của đội
  [ĐẠT] Không gắn quyền cho nhóm system:authenticated
  =&gt; 7/7 mục đạt
--- team-qa (tạo tay, thiếu nhiều thứ)
  [THIẾU] Pod Security: nhãn enforce  → thêm nhãn pod-security.kubernetes.io/enforce vào Namespace
  [THIẾU] ResourceQuota có requests.cpu và requests.memory  → tạo ResourceQuota (bài 8.1)
  [THIẾU] LimitRange có default cho container  → tạo LimitRange (bài 8.2)
  [THIẾU] NetworkPolicy chặn mặc định cả hai chiều  → podSelector: {} + policyTypes Ingress,Egress, không có luật
  [THIẾU] Cho phép egress tới DNS (cổng 53)  → thêm NetworkPolicy cho phép egress UDP/TCP 53 tới kube-dns
  [THIẾU] RoleBinding gắn cho NHÓM của đội  → gắn nhóm của đội (vd team-web-devs), không gắn theo từng người
  [THIẾU] Không gắn quyền cho nhóm system:authenticated  → bỏ subject system:authenticated
  =&gt; 0/7 mục đạt</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Handing over a bare namespace, or granting rights to <code>system:authenticated</code> "for convenience".</strong> The group <code>system:authenticated</code> contains <em>every</em> identity authenticated by the apiserver (including other teams' ServiceAccounts). Binding <code>edit</code> to that group means the whole cluster can edit your namespace — the fence turns into paper. Rule: bind to the <em>team's group</em> (a group taken from the certificate in 5.3, or from the company's identity provider), and let the pipeline checker turn red on any subject starting with <code>system:</code> in a team namespace's RoleBinding.</p></div>
<p>The part above is <strong>type 1 (really run on the authoring machine)</strong>: kubectl client, Kustomize and a real Node program. The part below is <strong>type 2 — commands for you to type on your cluster</strong>. The authoring machine has no cluster so there is no output attached; create the folder structure of this section (copy the YAML files above, or use the lesson's file set) and then:</p>
<pre><code class="language-bash"># on your 3-VM kubeadm (or kind) cluster — needs the cluster built in lesson 0.1
kubectl apply -k kit/overlays/team-web
kubectl apply -k kit/overlays/team-iot
kubectl get ns team-web team-iot --show-labels
kubectl get resourcequota,limitrange,networkpolicy,rolebinding -n team-web
kubectl describe resourcequota compute -n team-web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl apply -k</code> prints one line per object in the form <code>name/name created</code>, eight lines per team. The two namespaces carry the labels <code>pod-security.kubernetes.io/enforce=baseline</code> and <code>team=…</code>. <code>get … -n team-web</code> lists 1 ResourceQuota, 1 LimitRange, 4 NetworkPolicies, 1 RoleBinding. <code>describe resourcequota</code> shows all-zero Used and Hard equal to the overlay's numbers. <strong>Done when:</strong> you count all 8 objects per team and can read the group <code>team-web-devs</code> in <code>kubectl get rolebinding devs-edit -n team-web -o yaml</code>.</p></div>
<h3>5. Default-deny NetworkPolicy: enough to use it and predict it</h3>
<p>By default, in a Kubernetes cluster <strong>every pod can talk to every pod</strong>, even across namespaces — the flat network model you saw in 6.1. The multi-tenancy page also warns that by default this traffic is not encrypted either. A <strong>NetworkPolicy</strong> (a rule that allows connections between pods) is the tool that narrows that flat model. A NetworkPolicy has: <code>podSelector</code> (which pods the rule applies to, <em>inside the policy's own namespace</em>), <code>policyTypes</code> (which direction: <code>Ingress</code> is inbound, <code>Egress</code> is outbound), and a list of rules <code>ingress.from</code> / <code>egress.to</code> (the allowed peers: <code>podSelector</code>, <code>namespaceSelector</code> or <code>ipBlock</code>) plus <code>ports</code>. Five rules from the <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">official docs</a> — know these five and you can predict every exercise:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Default: not isolated</div><div class="lz-nsub">a pod no policy selects is open both in and out</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Selected means isolated in that direction</div><div class="lz-nsub">at least one policy selects the pod <em>and</em> lists that direction in <code>policyTypes</code> ⇒ only what the rules allow remains (the reply direction of an allowed connection passes automatically)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Additive, no conflicts</div><div class="lz-nsub">several policies on one pod give the <em>union</em> of what they allow; order does not matter; there is <em>no "deny" rule</em> — only "allow" rules</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Both sides are needed</div><div class="lz-nsub">a connection from A to B passes when <em>A's egress</em> allows it <strong>and</strong> <em>B's ingress</em> allows it; if either side refuses, it fails</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Works only if the CNI enforces it</div><div class="lz-nsub">the API still accepts the policy even if the CNI ignores it — no error is reported</div></div></div>
</div>
<p>With those five rules the "default-deny" pattern appears naturally: one policy selecting <em>every</em> pod (<code>podSelector: {}</code> — the empty <code>{}</code> means "match all"), listing both directions in <code>policyTypes</code>, and having <em>no</em> rules at all. Every pod becomes "isolated" in and out with an empty allow-list ⇒ nothing passes. Then you <em>add</em> policies that open each legitimate path (rule 3). Here is the decision path of one connection:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Is the source pod isolated for egress?</span><span class="lz-d">no ⇒ go to step 3; yes ⇒ step 2</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Does any egress rule match the destination + port?</span><span class="lz-d">no ⇒ <strong>BLOCK</strong>; yes ⇒ step 3</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Is the destination pod isolated for ingress?</span><span class="lz-d">no ⇒ <strong>PASS</strong>; yes ⇒ step 4</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Does any ingress rule match the source + port?</span><span class="lz-d">yes ⇒ <strong>PASS</strong>; no ⇒ <strong>BLOCK</strong></span></div>
</div>
<p>We check it with a <strong>Node simulation</strong> that reads the YAML files above (not real Kubernetes — it keeps these five rules and skips <code>ipBlock</code>, Services/kube-proxy, traffic from the node itself and a real CNI; the banner on the first output line says so). The test world has CoreDNS in <code>kube-system</code>, an ingress controller in <code>ingress-nginx</code>, three pods <code>web</code>/<code>api</code>/<code>db</code> of <code>team-web</code>, an <code>ingest</code> pod of <code>team-iot</code> and a stray pod in <code>team-qa</code> (file <code>world.yaml</code>). Seven probes run through three stages: <strong>A</strong> no policy, <strong>B</strong> only <code>default-deny-all</code>, <strong>C</strong> the full kit:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
Giữ: cô lập theo hướng, policy cộng dồn, qua khi cả egress nguồn lẫn ingress đích cho phép. Bỏ qua: ipBlock, Service, node, CNI thật.

phép thử                            A      B      C      
web → api (cùng đội)                QUA    CHẶN   QUA    
api → db (cùng đội)                 QUA    CHẶN   QUA    
ingress → web (cổng công khai)      QUA    CHẶN   QUA    
ingress → db (không công khai)      QUA    CHẶN   CHẶN   
đội iot → db của đội web            QUA    CHẶN   CHẶN   
namespace lạ → db của đội web       QUA    CHẶN   CHẶN   
web → CoreDNS (tra tên)             QUA    CHẶN   QUA    

A = chưa có policy · B = chỉ default-deny · C = đủ bộ khởi tạo

--- vì sao ở giai đoạn B, web không tra được tên (đọc lý do từ bộ đánh giá):
  chiều egress của web-0: bị cô lập, không luật nào khớp (default-deny-all)

--- vì sao ở giai đoạn C, ingress → db vẫn bị chặn:
  chiều ingress của db-0: bị cô lập, không luật nào khớp (allow-same-namespace, default-deny-all)

--- vì sao ở giai đoạn C, ingress → web qua được:
  chiều ingress của web-0: allow-from-ingress-controller
  chiều egress của ingress-nginx/controller-0: không bị cô lập (namespace ingress-nginx không có policy)</div>
<p>Read column <strong>A</strong>: with no policy <em>everything passes</em> — including a stray namespace and the iot team walking straight into the web team's database. That is the default state of the cluster you are running. Column <strong>B</strong>: a single policy slams everything shut, <em>including DNS lookup</em> — the last row. Column <strong>C</strong>: the kit re-opens exactly three paths (web→api and api→db inside the team; ingress→web on the public port; and DNS), while the three dangerous paths stay closed. The last two reason lines show the evaluator is "explainable": the db has no rule allowing the ingress controller, while web has <code>allow-from-ingress-controller</code> because it carries the label <code>labflow/expose: "true"</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — After blocking egress every pod "loses the network": a DNS lookup is also an outbound connection.</strong> The NetworkPolicy docs carry a dedicated caution: a policy that blocks all egress also blocks DNS, so you must add a policy that allows egress to the cluster's DNS service. The classic symptom: the app reports <em>"cannot resolve name"</em> or hangs, while calling by raw IP works. Our kit picks the destination by <em>two</em> conditions at once: a namespace with the label <code>kubernetes.io/metadata.name: kube-system</code> (an immutable label the control plane sets on every namespace) <em>and</em> a pod with the label <code>k8s-app: kube-dns</code> (the label CoreDNS uses — re-check it on your cluster with <code>kubectl get pods -n kube-system --show-labels</code>, since a self-built cluster may label differently). Open port 53 for <em>both UDP and TCP</em>: TCP is used when the answer is large.</p></div>
<p>There is one thing to <strong>verify on your own cluster</strong>, not guess: does your cluster enforce NetworkPolicy at all? Rule 5 says the API will accept a policy even if nobody enforces it. A two-minute check — commands for you to type (type 2, no output in the lesson):</p>
<pre><code class="language-bash">kubectl create namespace team-qa
kubectl run web --image=nginx:1.27 -n team-web --labels=app=web
kubectl run probe --image=busybox:1.36 -n team-qa --restart=Never -- sleep 3600
kubectl get pod web -n team-web -o wide        # note the IP column
kubectl exec -n team-qa probe -- wget -qO- -T 3 http://&lt;web-IP&gt;
kubectl run client --image=busybox:1.36 -n team-web --restart=Never -- sleep 3600
kubectl exec -n team-web client -- nslookup kubernetes.default
kubectl exec -n team-web client -- wget -qO- -T 3 http://&lt;web-IP&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> With the kit applied and an enforcing CNI (Calico, Cilium — lesson 6.2): the <code>wget</code> from <code>team-qa</code> <strong>returns no HTML</strong> but reports a timeout (packets are dropped, so it is usually <em>hang then timeout</em>, not "connection refused"; CNI-dependent). <code>nslookup kubernetes.default</code> from <code>client</code> in <code>team-web</code> returns the address of the <code>kubernetes</code> Service. <code>wget</code> from <code>client</code> (same namespace) to <code>web</code> returns the "Welcome to nginx!" page. <strong>Done when:</strong> all three results match. If the <code>wget</code> from <code>team-qa</code> <em>still returns HTML</em>, your cluster's CNI does not enforce policies — on a kind cluster, use the 3-VM kubeadm cluster with Calico/Cilium (chapter 2 and lesson 6.2) for the NetworkPolicy steps; do not conclude "the policy is broken". (<code>&lt;IP-of-web&gt;</code> is the pod IP you read from <code>get pod -o wide</code>; it differs per cluster.)</p></div>

<h3>6. Opening a door between two teams the right way: two sides, and one dash</h3>
<p>The web team needs to call the iot team's <code>ingest</code> service on port 9000 (very LabFlow: the booking app sends sensor data). Two files: <code>cross-ingest-and.yaml</code> in <code>team-iot</code> (allows traffic <em>into</em> <code>ingest</code>) and <code>cross-egress-api.yaml</code> in <code>team-web</code> (lets <code>api</code> go <em>out</em>). The first file:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ingest-from-web-api
  namespace: team-iot
spec:
  podSelector:
    matchLabels:
      app: ingest
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: team-web
          podSelector:
            matchLabels:
              app: api
      ports:
        - protocol: TCP
          port: 9000</code></pre>
<p>Notice: under <code>from</code> there is only <strong>one</strong> element (one <code>-</code>), holding both a <code>namespaceSelector</code> <em>and</em> a <code>podSelector</code>. Per the docs, two selectors in <em>the same element</em> are an <strong>AND</strong>: "a pod labelled <code>app: api</code> <em>inside</em> the namespace <code>team-web</code>". The simulation runs three situations: (1) only the destination side opened; (2) the source side opened too; (3) mistakenly written as two elements (<code>cross-ingest-or.yaml</code>). The "source egress" and "destination ingress" columns show which layer blocks:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
Giữ: AND/OR của from/to, cả egress nguồn và ingress đích. Bỏ qua: ipBlock, Service, CNI thật.

--- 1. chỉ mở phía ĐÍCH (AND: namespace web VÀ pod api)
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       đóng         mở         CHẶN
  db (web) → ingest (iot)        đóng         đóng       CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN
--- 2. mở thêm phía NGUỒN: api của web được đi ra tới ingest
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       mở           mở         QUA
  db (web) → ingest (iot)        đóng         đóng       CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN
--- 3. viết nhầm thành OR (hai phần tử trong from) + egress của api
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       mở           mở         QUA
  db (web) → ingest (iot)        đóng         mở         CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN

--- chỉ khác nhau một dấu gạch đầu dòng. Số phần tử của "from":
  cross-ingest-and.yaml: 1
  cross-ingest-or.yaml: 2</div>
<p>Three lessons sit in this output. One: in situation 1 the iot team has opened its door but web's <code>api</code> is still blocked — because the <em>web team's</em> <code>default-deny-all</code> still locks the outbound side (rule 4: both sides are needed). The symptom people report is "I opened the policy and it still times out" — and the fixer looks at the wrong namespace. Two: in situation 2 only <code>api</code> passes; web's <code>db</code> stays blocked because its egress is not opened. Three: situation 3 — one dash of difference, and <em>the "destination ingress" column for <code>db</code> flips from "closed" to "open"</em>: the first element, a <code>namespaceSelector</code> alone, means <em>every pod in the namespace team-web</em>, and the second element, <code>podSelector: app: api</code>, means a pod <code>app: api</code> <em>in the policy's own namespace</em> (<code>team-iot</code>). Now only the web team's egress stands between <code>db</code> and <code>ingest</code> — a second layer, do not rely on it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — One dash turns AND into OR; and <code>namespaceSelector: {}</code> means "every namespace".</strong> The NetworkPolicy docs spend a whole passage comparing two YAMLs that differ only by a <code>-</code>, ending with the advice "when in doubt, use <code>kubectl describe</code> to see how Kubernetes interpreted the policy". The multi-tenancy page also advises <em>not</em> using the empty selector <code>{}</code> for <code>namespaceSelector</code> when you need to allow traffic between namespaces — it matches everything, including namespaces someone creates later. Select the destination by a concrete label, preferring the automatic <code>kubernetes.io/metadata.name</code> label when targeting a namespace by name.</p></div>

<h3>7. RBAC alongside: the group, the <code>edit</code> role — and the gap it leaves</h3>
<p>The RBAC part of the kit is short: one <code>RoleBinding</code> in the team's namespace, binding a <em>group</em> (e.g. <code>team-web-devs</code>) to the built-in <code>ClusterRole</code> named <code>edit</code>. Because it is a RoleBinding (not a ClusterRoleBinding), the rights of <code>edit</code> apply <em>only inside that namespace</em> — which is what lets a shared ClusterRole stay correctly scoped (you learned it in 5.4). Why bind a <em>group</em> rather than each person: when people join or leave a team you only change the group's membership at the identity provider (or issue a new certificate with <code>O=team-web-devs</code> as in 5.3), and the RoleBinding in Git needs no edit. <code>edit</code> or <code>admin</code>? Per the RBAC docs: <code>admin</code> allows read/write on most things in a namespace <em>and</em> creating Roles/RoleBindings, but not writing ResourceQuota or the Namespace itself; <code>edit</code> cannot view or modify Roles/RoleBindings.</p>
<p>For an ordinary dev team <code>edit</code> is a reasonable starting point: they deploy applications but do not hand out rights to others, and they cannot touch the quota (matching "only the building management adjusts allowances"; the Kubernetes source itself comments that this role does not grant power over <code>quota</code>/<code>limits</code> since those control the namespace). But the <code>edit</code> role has a few things you <em>must know</em>, per the docs and source (<code>bootstrappolicy/policy.go</code>, master branch, read 10/12/2026): it <strong>can read Secrets</strong> in the namespace, <strong>can run pods as any ServiceAccount</strong> in the namespace (and so gain their rights), has rights on <code>pods/exec</code>, and — most relevant to this lesson — it <strong>can write NetworkPolicies</strong>. We run a reduced RBAC evaluator that reads two files: <code>rbac-trich.yaml</code> (relevant lines <em>excerpted</em> from the source, not whole roles) and <code>tenant-dev-role.yaml</code> (a role designed here for comparison):</p>
<pre><code class="language-yaml"># Ví dụ thiết kế CỦA KHOÁ (không phải vai có sẵn): dev của đội được triển khai ứng dụng nhưng không đụng NetworkPolicy, Secret, exec.
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: tenant-dev
  namespace: team-web
rules:
  - apiGroups: [""]
    resources: [pods, pods/log, services, configmaps, persistentvolumeclaims, events]
    verbs: [get, list, watch]
  - apiGroups: [""]
    resources: [services, configmaps, persistentvolumeclaims]
    verbs: [create, update, patch, delete]
  - apiGroups: [apps]
    resources: [deployments, statefulsets, replicasets]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [batch]
    resources: [jobs, cronjobs]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [networking.k8s.io]
    resources: [ingresses]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [""]
    resources: [resourcequotas, limitranges]
    verbs: [get, list, watch]</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/reference/access-authn-authz/rbac/
Giữ: Role/ClusterRole + RoleBinding theo nhóm, phạm vi namespace của RoleBinding. Bỏ qua: resourceNames, nonResourceURLs, nhiều authorizer, aggregation thật (ghép tay bên dưới).

người dùng trong nhóm team-web-devs muốn…             edit  tenant-dev  admin
tạo Deployment (team-web)                             có    có          có
tạo Deployment ở namespace của đội khác (team-iot)    không không       không
đọc Secret (team-web)                                 có    không       có
kubectl exec vào pod (team-web)                       có    không       có
tạo NetworkPolicy (team-web)                          có    không       có
sửa ResourceQuota (team-web)                          không không       không
đọc ResourceQuota (team-web)                          có    có          có
tạo RoleBinding (team-web)                            không không       có

--- hệ quả với NetworkPolicy: bộ khởi tạo đã chặn namespace lạ → db; rồi một người có vai edit tạo "tien-tay-mo-het"
phép thử              trước   sau khi có policy mở hết
namespace lạ → db     CHẶN    QUA
đội iot → db          CHẶN    QUA
ingress → db          CHẶN    QUA

người có vai edit tạo được policy đó: có · người có vai tenant-dev: không</div>
<p>This is a <strong>simulation</strong> (banner on the first line): it keeps the Role/ClusterRole + RoleBinding rules and namespace scoping and skips <code>resourceNames</code>, multiple authorizers and real aggregation. The table answers three questions. Rights stay inside the namespace: the row "create a Deployment in another team's namespace" is "no" for all three roles — the RBAC fence works. The quota is as intended: no role can edit a ResourceQuota, but all three can <em>read</em> it (the team sees its own allowance). The gap: the <code>edit</code> role says "yes" to <em>read Secret</em>, <em>exec</em> and <em>create NetworkPolicy</em>. The lower part of the output shows the concrete consequence: a team member, finding "the network blocking so annoying", creates a policy <code>tien-tay-mo-het</code> (<code>podSelector: {}</code>, <code>ingress: [{}]</code> — any source into any pod) and <em>all three dangerous paths re-open</em>. That is a direct consequence of rule 3 (additive): one "allow everything" policy beats every "closing" policy.</p>
<p>Three ways to handle it, from cheap to firm — none is right everywhere:</p>
<table><thead><tr><th>Approach</th><th>In practice</th><th>The trade</th></tr></thead><tbody>
<tr><td>1. Accept + make visible</td><td>the team owns its own network; every policy change goes through Git/pull requests; the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">audit log (5.5)</a> records who created a NetworkPolicy</td><td>fits when teams trust each other at company level; it does not prevent, only detects</td></tr>
<tr><td>2. A purpose-built role</td><td>like <code>tenant-dev</code> above: list exactly the resources devs need, without <code>networkpolicies</code>, Secrets or exec. Remember its limit: whoever can create a Deployment can still mount any Secret or ServiceAccount of the namespace into a pod and print it to the log, so this role stops casual reading, not a determined insider</td><td>you must maintain the list yourself when a new resource kind (CRD) appears — the built-in <code>edit</code> is maintained by Kubernetes for you</td></tr>
<tr><td>3. An admission policy</td><td>a policy that rejects NetworkPolicies created by non-platform identities, or any policy opening "every source" (ValidatingAdmissionPolicy — learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>)</td><td>firmest, but one more cluster-level part to operate — and a mistake there hits every team</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — Believing "default-deny" is a wall even against the team itself.</strong> The platform's default-deny is a <em>safe starting point</em>, not a lock the team cannot open. Anyone who can write NetworkPolicies in a namespace can re-open things for that same namespace (they cannot open another namespace — a policy only selects pods in its own namespace; but <em>their own</em> doors they can open). When writing a security requirement for a customer, do not promise "the dev team cannot open the network" if they hold the <code>edit</code> role; promise what is achievable ("opening the network leaves a trail in Git and the audit log").</p></div>

<h3>8. The layers running together: what one create-pod passes through, and what STILL slips through</h3>
<p>When a dev in <code>team-web</code> types <code>kubectl apply -f deployment.yaml</code>, the pieces of the kit block at <em>different moments</em>. Telling "who blocks where" apart is the number-one debugging skill of an admin of a shared cluster:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">the certificate/token says "I am an, group team-web-devs"</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">RBAC</span><span class="lz-d">does the RoleBinding in <code>team-web</code> allow <code>create deployments</code>? No ⇒ <em>Forbidden</em> (a "cannot create resource" sentence)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Admission: LimitRange, Pod Security…</span><span class="lz-d">fills default request/limit; checks the Pod Security label (breaking <code>enforce</code> ⇒ the pod is rejected)</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Admission: ResourceQuota (last in the chain)</span><span class="lz-d">adds usage; over Hard ⇒ <em>exceeded quota</em></span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Written to etcd, the scheduler places the pod on a node</span><span class="lz-d">no room ⇒ the pod stays <em>Pending</em> (not a rejection)</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">The kubelet runs it, the CNI applies NetworkPolicy</span><span class="lz-d">only at run time does it meet the network: dropped connections ⇒ <em>timeout</em></span></div>
</div>
<table><thead><tr><th>Bad act</th><th>Layer that stops it</th><th>The sign you see</th></tr></thead><tbody>
<tr><td>read another team's Secret</td><td>RBAC (step 2)</td><td>Forbidden as soon as you type the command</td></tr>
<tr><td>create 100 pods</td><td>ResourceQuota (step 4)</td><td>an <em>exceeded quota</em> error — the Deployment exists but its ReplicaSet cannot create enough pods (8.1)</td></tr>
<tr><td>a pod asking for 64Gi of memory</td><td>LimitRange <code>max</code> (step 3)</td><td>403 "is forbidden: maximum memory usage per Container is …" (8.2)</td></tr>
<tr><td>a <code>privileged</code> pod or a <code>hostPath</code> mount</td><td>Pod Security <code>enforce</code> (step 3)</td><td>the pod is rejected, the message contains <em>violates PodSecurity</em>; a Deployment is still created, its child pods are what get rejected</td></tr>
<tr><td>edit its own quota</td><td>RBAC (step 2)</td><td>Forbidden — the <code>edit</code> role cannot write a ResourceQuota</td></tr>
<tr><td>call into another team's database</td><td>NetworkPolicy (step 6)</td><td>hang then timeout — no error from the apiserver</td></tr>
</tbody></table>
<p>And <strong>what slips through</strong> this kit — the admin of a shared cluster must say it openly to customers/bosses, not hide it:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">The shared OS kernel</span><span class="v">containers are processes on one kernel; a container-escape bug in one pod reaches the node (and other teams' pods on that node). Reduce with Pod Security + dedicated nodes; remove with a sandbox/VM</span></div>
  <div class="kv"><span class="k">Disk, network bandwidth, I/O</span><span class="v">the CPU/memory quota does not cover them; the multi-tenancy page says quotas do not protect network traffic</span></div>
  <div class="kv"><span class="k">The shared apiserver and etcd</span><span class="v">object-count quotas bound the bloat; API Priority and Fairness manages contention for API calls</span></div>
  <div class="kv"><span class="k">Cluster-scoped objects</span><span class="v">two teams needing two versions of the same CRD, or a broken admission webhook — it affects every namespace; a namespace cannot help</span></div>
  <div class="kv"><span class="k">Cross-namespace DNS lookups</span><span class="v">the kit allows DNS egress so pods can still <em>resolve</em> the other team's Service names (but cannot <em>connect</em> if policy blocks)</span></div>
</div>
<h3>9. The attacker's corner and real incidents: when a shared layer breaks, the whole building suffers</h3>
<p><strong>The bad actor inside the house.</strong> The most realistic scenario in a shared cluster is not an outside hacker but <em>one developer's leaked kubeconfig</em> (a lost laptop, a token pasted into a chat) or a curious developer. Whoever holds the identity of the group <code>team-web-devs</code> has the <code>edit</code> role in <code>team-web</code> — per section 7 enough to read every Secret there, run pods as any ServiceAccount of the namespace and open NetworkPolicies. The fence built by the kit does exactly one job: <em>keep the damage inside that namespace</em> — no reading <code>team-iot</code>'s Secrets (RBAC), no ballooning past the quota (so no draining the cluster), no running a privileged pod to escape to the node (Pod Security). That is why the multi-tenancy page puts least privilege first: <em>"if teams can read/modify each other's resources, they can change or disable every other policy"</em>.</p>
<p><strong>When what breaks is the shared layer.</strong> The multi-tenancy page names one weakness of the namespace model: it does not apply to cluster-scoped objects such as CRDs, StorageClasses and webhooks. Take an <strong>admission webhook</strong> (a service outside the apiserver that is called to approve/modify requests): per the docs, the webhook's default <code>failurePolicy</code> is <code>Fail</code> — if the apiserver calls it and it errors or does not answer, <em>the request is rejected</em>. If the webhook applies to pods in every namespace and its service dies, <em>no team can create pods</em> — shared cluster, shared fate. Prevention per the docs: set a <code>namespaceSelector</code> to exclude system namespaces and the webhook's own namespace, use a short timeout, run several replicas, consider <code>Ignore</code> for non-vital policies — or use ValidatingAdmissionPolicy (CEL expressions running inside the apiserver, with no outside service to die; learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</p>
<p><strong>Real, named incidents.</strong> The <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue (Kubernetes Failure Stories) records many cases whose cause was the shared layer, not one team's application. Two this course has checked: <strong>Reddit "Pi-Day" on 14/03/2023</strong> during a 1.23→1.24 upgrade — the label <code>node-role.kubernetes.io/master</code> was gone so a Calico configuration selected the wrong nodes; and <strong>Datadog on 08/03/2023</strong> — a systemd update affected routes managed by Cilium. You do not need the details; take away the <em>shape</em> of the incident: changes to upgrades, networking and nodes are changes that <strong>no namespace can save you from</strong>, because every team stands on the same ground. Read the original write-ups through the links in k8s.af for the exact facts.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">The Reddit 14/03/2023 and Datadog 08/03/2023 cases are in the catalogue; each entry links to the company's own write-up.</span></span>
</a>

<h3>10. When to split the cluster: four deciding questions</h3>
<p>Back to the ladder in section 2. The decision to "stop sharing" is rarely one technical reason; it is usually one of the four questions below answered "yes":</p>
<table><thead><tr><th>Question</th><th>If "yes" then…</th><th>Basis</th></tr></thead><tbody>
<tr><td>1. Do the parties <em>not trust each other</em> — or run code you do not control?</td><td>a namespace is not enough: you need sandboxing (VM/user-space kernel), dedicated nodes, or a separate cluster</td><td>multi-tenancy page: containers share a kernel; sandboxing recommended for untrusted code</td></tr>
<tr><td>2. Does a team need a different <em>Kubernetes version, CRD or webhook</em> than another?</td><td>cluster-scoped objects belong to no namespace ⇒ conflicts; you need a virtual control plane or a separate cluster</td><td>multi-tenancy page: namespaces do not apply to CRDs, StorageClasses, webhooks</td></tr>
<tr><td>3. Does a <em>legal or contractual rule</em> forbid shared infrastructure (customer data, banking)?</td><td>a separate cluster, sometimes even dedicated hardware — a contract-level decision, not a technical one</td><td>multi-tenancy page: at the extreme each party may need its own cluster, even dedicated hardware</td></tr>
<tr><td>4. Would <em>one upgrade or one shared-layer incident</em> take down something more important than you can bear?</td><td>split by criticality (e.g. production apart, experiments apart) so each cluster has its own upgrade calendar and "blast radius"</td><td>this course's reasoning: each minor release is patched only about a year so every team on a shared cluster must follow the same upgrade rhythm (3.1)</td></tr>
</tbody></table>
<p>The other side of the scale: <strong>every extra cluster multiplies the work of chapters 2–5</strong> — building with kubeadm, upgrading each minor release, backing up and rehearsing etcd restores, renewing certificates, expiry alerts. The multi-tenancy page notes that with managed clusters (run by a cloud provider) the burden is somewhat lighter because the provider takes a part; with self-built on-premises clusters the cost is real and large. If all four answers are "no" (a few teams inside one company, trusting each other, on the same release rhythm), <em>do not split</em> — you would pay operating cost to buy isolation you do not yet need. The middle road (dedicated nodes by taint — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; or splitting off just one cluster for the most sensitive part) is usually cheaper than splitting everything.</p>
<div class="callout ok"><p><strong>What about a "virtual control plane per tenant"</strong> (rung 4 in section 2): the multi-tenancy page describes it as each party having its own API server, controller manager and etcd while nodes stay shared — it solves cluster-scoped object conflicts at a higher operating cost. This lesson does not teach how to build one; it only lets you know the rung exists when someone says "one virtual cluster per team".</p></div>

<h3>11. For cuongthai.com (one VPS + Compose, no cluster): how this is done today, and when it becomes worth it</h3>
<p>cuongthai.com has just <em>one "team"</em> — you. There is no other tenant, so two teams cannot hurt each other; everything (Next.js, Express, PostgreSQL, Redis) runs on one 6 GB VPS through Docker Compose and the <em>only boundary</em> is the container boundary. So the namespace kit of this lesson is <strong>not needed</strong> for cuongthai.com — using it there would be buying a fence for one person living alone.</p>
<p>But cuongthai.com has already paid real tuition on the lesson of the <em>shared layer</em>. Building Docker images on the VPS itself was once killed by the operating system for lack of RAM (exit 137) during parallel builds, and the build cache once swelled to 7.6 GB <em>on the very disk that holds PostgreSQL</em>; another deploy died midway with <code>no space left on device</code> when the disk was down to 1.8 GB. That is the <strong>"noisy neighbor"</strong> (one job eating the shared resources of another): building and PostgreSQL share RAM and disk with no one setting an allowance between them. How you handled it — moving the build to the home machine (like a "dedicated node" for the heavy job) and running a weekly disk-cleanup job (like a manual allowance) — is the hand-built version of exactly the quota + dedicated-node thinking. Likewise the per-person daily token cap and the daily money cap of the AI feature are <em>quotas at the application layer</em>; and the storage + email "sandbox" when not in production (after the 10/10/2026 test junk landed on the production bucket) is an environment boundary by configuration — something a separate namespace for the test environment, with its own Secrets, gives you almost for free.</p>
<p><strong>When does this mechanism become worth it?</strong> When <em>two or more teams deploy independently</em> onto the same infrastructure (for example a customer-project group and an internal group sharing one cluster), when their release rhythms differ, and when the cost of one hurting the other exceeds the cost of building the kit. One person, one VPS, one Compose: staying as you are is the right choice.</p>

<h3>12. How companies do it — and an intern DevOps's first week</h3>
<p>Where Kubernetes is self-hosted for many groups (enterprise customers, banks, telecoms — said qualitatively), a common model is a <strong>platform team</strong> that runs the cluster and "sells" namespaces to application teams. The practice boils down to a few habits, matching the flow of section 3:</p>
<ul>
<li><strong>The kit lives in Git</strong>, one overlay folder per team; adding a team = opening a pull request; a pipeline checker turns red when quota, LimitRange, default-deny or a valid group is missing.</li>
<li><strong>Groups come from the company's identity provider</strong>, not a hand-typed list of people in YAML; a leaver loses rights in one place.</li>
<li><strong>cluster-admin for a few people only</strong> in the platform team, with logged break-glass access (lesson 5.4); application teams never need it.</li>
<li><strong>Quotas are reviewed periodically</strong> against real measurements (8.1, 8.2), with the <code>team</code> label on namespaces for cost allocation; a quota change goes through a change request like any change touching the cluster.</li>
<li><strong>A network check after every CNI change or upgrade</strong>: re-run the probes of section 5 (team A calling team B must be blocked; DNS must pass). Like cuongthai.com's post-deploy smoke-test, except it tests the <em>fence</em> rather than a feature.</li>
<li><strong>Managed clusters (EKS/GKE/AKS)</strong>: the provider runs the control plane, but the kit, quotas, NetworkPolicy and mapping the company's identities to Kubernetes groups remain your team's job. Read the provider's documentation on what enforces NetworkPolicy and how to turn it on — do not assume.</li>
</ul>
<div class="callout warn"><p><strong>This kit does not yet open: egress to the outside, to the apiserver, and ingress from <code>monitoring</code>.</strong> Because <code>default-deny-all</code> blocks both directions and the kit only opens DNS, same-namespace and the ingress controller, right after applying it: pods can <em>not</em> reach the Internet, cannot connect to a DB/service outside the cluster, cannot call kube-apiserver (operators, CI runners, anything using client-go), and Prometheus in the <code>monitoring</code> namespace cannot scrape the team's pods. This is the most common ticket after applying the kit — the symptom is a timeout, not a refusal. Each path must be opened by <em>its own narrow NetworkPolicy</em>: name the exact pods, exactly one <code>ipBlock</code> or namespace, exact ports. Two examples in <code>egress-mo-them.yaml</code> (egress to the external DB <code>10.20.30.40:5432</code>; ingress from Prometheus in <code>monitoring</code> on port 8080):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress-to-external-db
  namespace: team-web
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 10.20.30.40/32
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-scrape-from-monitoring
  namespace: team-web
spec:
  podSelector: {}
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: monitoring
          podSelector:
            matchLabels:
              app.kubernetes.io/name: prometheus
      ports:
        - protocol: TCP
          port: 8080</code></pre>
<div class="out">team-web/api-egress-to-external-db: Egress · pod {"app":"api"} · ipBlock 10.20.30.40/32 · cổng TCP/5432
team-web/allow-scrape-from-monitoring: Ingress · pod {} · namespace monitoring · cổng TCP/8080
số policy: 2 · mỗi policy mở đúng 1+1 đường</div>
<p>For the apiserver do the same: get the address with <code>kubectl get endpointslices -n default -l kubernetes.io/service-name=kubernetes</code> and open one /32 <code>ipBlock</code> on port 6443 for exactly the pods that need it (check your CNI, since some CNIs offer their own service-name-based policy). <strong>Rule:</strong> nobody removes <code>default-deny-all</code> or adds <code>0.0.0.0/0</code> to get unblocked quickly; every extra path goes through a pull request into the team's overlay, reviewed by the platform team, with the reason written in the description.</p></div>
<p><strong>How will an intern DevOps meet this lesson in week one?</strong> You will rarely <em>design</em> the kit; more likely you get tickets like "a dev of team X cannot create a Deployment" or "the pod calling the database hangs". The skill needed is <em>reading the symptom to know which layer blocks</em>. This table is worth copying into your notebook:</p>
<table><thead><tr><th>Symptom</th><th>Suspected layer</th><th>First check (type 2 — type on your cluster)</th></tr></thead><tbody>
<tr><td><em>Forbidden … cannot create resource …</em></td><td>RBAC</td><td><code>kubectl auth can-i create deployments -n team-web --as an --as-group team-web-devs</code></td></tr>
<tr><td><em>exceeded quota</em> or <em>must specify</em></td><td>ResourceQuota / LimitRange</td><td><code>kubectl describe resourcequota -n team-web</code></td></tr>
<tr><td><em>violates PodSecurity "baseline:…"</em></td><td>Pod Security</td><td><code>kubectl get ns team-web --show-labels</code></td></tr>
<tr><td>pod-to-pod call: hangs then times out</td><td>NetworkPolicy — <em>both sides</em></td><td><code>kubectl get networkpolicy -n team-web</code> · <code>kubectl get pods --show-labels</code></td></tr>
<tr><td>cannot resolve a name</td><td>missing DNS egress</td><td><code>kubectl get networkpolicy allow-dns-egress -n team-web -o yaml</code></td></tr>
<tr><td>pod <em>Pending</em>, no rejection error</td><td>scheduler: no room, taints (7.x)</td><td><code>kubectl describe pod &lt;tên&gt; -n team-web</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> The commands in the table only inspect, they change nothing. <code>kubectl auth can-i … --as … --as-group …</code> needs the right to <em>impersonate</em> — admins have it; ordinary devs do not. What you should see: <code>can-i</code> prints <code>yes</code> or <code>no</code>; <code>get ns --show-labels</code> prints a LABELS column containing <code>pod-security.kubernetes.io/enforce=baseline</code>; <code>describe resourcequota</code> prints a Used/Hard table. <strong>Done when:</strong> for each symptom you can name the first command and why.</p></div>

<h3>13. A CKA-style task (a practice exercise — not a real exam question)</h3>
<div class="callout warn"><p><strong>Practice task — suggested 10 minutes.</strong> On your cluster: (a) create the namespace <code>team-pay</code>; (b) inside it, a ResourceQuota <code>pay-quota</code> allowing at most 6 pods and a total <code>requests.cpu</code> of 1; (c) bind the group <code>team-pay-devs</code> to the <code>edit</code> role in that namespace; (d) block all traffic in and out of every pod in <code>team-pay</code>, then allow only egress to the cluster's DNS (UDP and TCP 53); (e) prove it: a pod in <code>team-pay</code> can still resolve DNS but cannot call the <code>team-web</code> database.</p></div>
<p><strong>Solution — <em>imperative</em> commands</strong> (direct create commands, faster than writing YAML in an exam). The first three generate YAML offline with the real kubectl client (<code>--dry-run=client -o yaml</code>); NetworkPolicy has <em>no <code>create</code> command</em> so it is hand-written (in an exam: copy from the docs page and edit). The file generation was really run on the authoring machine:</p>
<pre><code class="language-bash">kubectl create namespace team-pay
kubectl create quota pay-quota --hard=pods=6,requests.cpu=1 -n team-pay
kubectl create rolebinding pay-devs-edit --clusterrole=edit --group=team-pay-devs -n team-pay
kubectl apply -f netpol.yaml        # default-deny-all + allow-dns-egress (see de-luyen-netpol.yaml)
# verify:
kubectl auth can-i create deployments -n team-pay --as an --as-group team-pay-devs
kubectl auth can-i update resourcequotas -n team-pay --as an --as-group team-pay-devs</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: team-pay
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: team-pay
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }</code></pre>
<div class="out">--- de-luyen-ns.yaml: 1 tài liệu
--- de-luyen-quota.yaml: 1 tài liệu
--- de-luyen-rolebinding.yaml: 1 tài liệu
--- de-luyen-netpol.yaml: 2 tài liệu</div>
<p>Part (e) is checked by a <strong>simulation</strong> that reads the <code>de-luyen-*.yaml</code> files themselves (not kubectl): it grades the four requirements of the task and runs three connection probes from the <code>pay-api-0</code> pod of <code>team-pay</code>:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
  đọc được: Namespace/team-pay
  đọc được: ResourceQuota/pay-quota
  đọc được: RoleBinding/pay-devs-edit
  đọc được: NetworkPolicy/default-deny-all
  đọc được: NetworkPolicy/allow-dns-egress

--- yêu cầu của đề (chỉ các mục đề đòi; checklist của khoá còn nhiều mục khác):
  quota có requests.cpu:     ĐẠT  (pods=6)
  RoleBinding cho nhóm:      ĐẠT
  chặn mặc định hai chiều:   ĐẠT
  egress tới DNS:            ĐẠT

--- phép thử kết nối từ team-pay/pay-api-0:
  tới CoreDNS (53/UDP)     QUA
  tới CoreDNS (53/TCP)     QUA
  tới db của team-web      CHẶN</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> On a real cluster: <code>kubectl create namespace</code>, <code>create quota</code> and <code>create rolebinding</code> print <code>… created</code> lines; <code>kubectl get networkpolicy -n team-pay</code> lists two policies; <code>auth can-i create deployments …</code> prints <code>yes</code> while <code>auth can-i update resourcequotas …</code> prints <code>no</code>. <strong>Done when:</strong> exactly those three results, and (when the CNI enforces policy) a test pod in <code>team-pay</code> resolves names but hangs calling the <code>team-web</code> database. Exam tip: <code>kubectl create quota -h</code> prints example <code>--hard</code> flags; always add <code>-n team-pay</code> or switch the context's default namespace first.</p></div>

<h3>14. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "Does a namespace isolate the network between teams?"</strong> Model answer: <em>no</em> — a namespace is only a scope for names, RBAC, quotas and NetworkPolicy; by default every pod can talk to every pod, even across namespaces. To isolate the network you need a default-deny NetworkPolicy <em>and</em> a CNI that enforces it (Calico, Cilium). <strong>Follow-up: "Why can I still connect after creating a NetworkPolicy?"</strong> — the CNI does not enforce (the API still accepts the policy), or the policy selects the wrong pods/namespace. <strong>Common mistake:</strong> answering "yes, a namespace is isolation" (confusing name isolation with network isolation).</p>
<p><strong>Question 2 (fresher → 1–2 years): "You apply default-deny in both directions and then a pod reports it cannot resolve names. Why, and how do you fix it?"</strong> Model answer: a DNS lookup is an outbound connection to CoreDNS on port 53; default-deny egress blocks it. Add a NetworkPolicy allowing egress UDP and TCP 53 to pods <code>k8s-app=kube-dns</code> in the <code>kube-system</code> namespace (selected via the <code>kubernetes.io/metadata.name</code> label). <strong>Follow-up: "Why TCP as well?"</strong> — large DNS answers fall back to TCP. <strong>Common mistake:</strong> opening egress to CoreDNS's IP (a pod IP changes when the pod is recreated) instead of selecting by label; or writing the two selectors as two elements (OR), opening far too wide.</p>
<p><strong>Question 3 (1–2 years): "You give a dev team rights in their own namespace — how, and what risk remains?"</strong> Model answer: a RoleBinding in the namespace binding the team's <em>group</em> to the ClusterRole <code>edit</code> (not a ClusterRoleBinding, not individual people). Remaining risk: <code>edit</code> can read Secrets, run pods as any ServiceAccount in the namespace and write NetworkPolicies — so the team can re-open the network itself; handle with a purpose-built role, the audit log or an admission policy. <strong>Follow-up: "Why does a RoleBinding to a ClusterRole still give rights in only one namespace?"</strong> — the scope is decided by the kind of binding, not the kind of role. <strong>Common mistake:</strong> using a ClusterRoleBinding "to be quick" (cluster-wide rights), or binding to <code>system:authenticated</code>.</p>
<p><strong>Question 4 (3+ years): "A company has 15 teams that want to share infrastructure. Do you pick a namespace per team or a cluster per team — and how do you choose?"</strong> Model answer: start from the level of trust and constraints, not from preference. Internal teams that trust each other and share an upgrade rhythm ⇒ namespaces + a kit in Git (quota, LimitRange, default-deny, group RBAC, Pod Security), possibly dedicated nodes by taint for heavy teams. Split clusters when: parties do not trust each other/run foreign code, need different CRDs or versions, face a legal constraint, or need to separate the blast radius of upgrades (e.g. production apart). And state the cost: each extra cluster multiplies upgrade, etcd backup and certificate work. <strong>Follow-up: "What does a namespace not hide?"</strong> — the shared kernel, disk/network, a shared apiserver/etcd, cluster-scoped objects. <strong>Common mistake:</strong> defaulting to "a cluster per team" without counting operating cost, or choosing "one big cluster" with no NetworkPolicy/quota.</p>

<h3>15. Related knowledge: where to go next</h3>
<ul>
<li>The quota and defaults assembled here: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>. Scaling the cluster itself when the total allowances exceed capacity: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a>.</li>
<li>Dedicated nodes for a team: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> (taint/toleration) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> (affinity). Admission policies to close the gaps: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</li>
<li>Debugging the network when a policy cuts a pod off: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>; CoreDNS and cross-namespace DNS: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>.</li>
<li>The <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (being written): real NetworkPolicy isolation, Pod Security, deep RBAC. The <a href="/courses/kubernetes">Kubernetes</a> course (being written): NetworkPolicy and Pod Security from the cluster user's side. The <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course: measure real usage to choose quotas.</li>
</ul>
<div class="note-ct"><p><strong>LabFlow project — Milestone 8.</strong> Chapter 8 builds the "standard namespace for two teams". 8.1 gave you the quota and 8.2 the LimitRange; this lesson joins the remaining three pieces — the default-deny NetworkPolicy (with DNS, same-namespace, from-ingress), a group RoleBinding and the Pod Security label — into <em>one Kustomize folder</em> <code>kit/base</code> plus two overlays <code>team-web</code>, <code>team-iot</code>. In the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">chapter 8 lab</a> you hand in: the kit folder in Git, the <code>kubectl get</code> output of the eight objects per namespace, and the results of the three network probes of section 5 (one passes, two are blocked). Pass criterion: the checker of section 4 reports 7/7 for both teams.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On your cluster apply the two overlays as in section 4 and count the objects per namespace; read the group in <code>kubectl get rolebinding devs-edit -n team-web -o yaml</code>.</li>
<li><strong>Predict first, then run:</strong> open <code>cross-ingest-and.yaml</code>, <code>cross-ingest-or.yaml</code>, <code>cross-egress-api.yaml</code>; write down on paper the result (pass/block) of the 4 probes in the three situations of <code>05-lien-doi.mjs</code>. Then run <code>node chay/cka-8-3-da-nguoi-thue/05-lien-doi.mjs</code> and compare — wherever you were wrong is where you have not grasped rule 3 or 4 of section 5.</li>
<li>Run <code>node chay/cka-8-3-da-nguoi-thue/03-lint-bo-khoi-tao.mjs</code>, then remove one file from <code>kit/base/kustomization.yaml</code> (for example <code>netpol-allow-dns.yaml</code>) and run again: which item turns to MISSING?</li>
<li>Do the three checks at the end of section 5 on your cluster and note the real result of the <code>wget</code>/<code>nslookup</code> commands. If blocking does not happen, state your hypothesis about the CNI and how you would verify it.</li>
<li>Run <code>06-rbac-va-network-policy.mjs</code>; then write 3–4 sentences for an imaginary team of yours: choose approach 1, 2 or 3 of section 7 to handle the NetworkPolicy gap, and why.</li>
</ol><p><strong>Done when:</strong> you predict at least 11 of the 12 cells of step 2 <em>before</em> running, step 3 points to the DNS item, and step 5 has an argument naming both the cost and the remaining risk.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-tenancy</span><span class="v">many teams or customers sharing one cluster; a "tenant" is one party</span></div>
  <div class="kv"><span class="k">Namespace</span><span class="v">a compartment grouping objects; the scope of names, RBAC, quotas and NetworkPolicy — it does not isolate the kernel, nodes or the default network</span></div>
  <div class="kv"><span class="k">Namespace bootstrap kit</span><span class="v">the set of objects created with a namespace: quota, LimitRange, NetworkPolicy, RoleBinding, Pod Security labels</span></div>
  <div class="kv"><span class="k">NetworkPolicy</span><span class="v">allow-only rules between pods; additive; needs both source egress and destination ingress; enforced by the CNI</span></div>
  <div class="kv"><span class="k">Default-deny</span><span class="v">a policy selecting every pod, listing the directions in policyTypes, with no rules — close every door then open each path</span></div>
  <div class="kv"><span class="k">Pod Security Admission</span><span class="v">labels on a namespace choosing level privileged/baseline/restricted and mode enforce/audit/warn</span></div>
  <div class="kv"><span class="k">Noisy neighbor</span><span class="v">one sharer consuming resources and slowing another — a quota caps CPU/memory but not every kind</span></div>
  <div class="kv"><span class="k">Blast radius</span><span class="v">the scope affected when a change or incident happens — larger on a shared cluster</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A namespace is a soft fence: it isolates names, RBAC, quotas, NetworkPolicy — not the kernel, nodes, the default network, the apiserver/etcd or cluster-scoped objects.</li>
<li>Never hand over a bare namespace: one kit (namespace + Pod Security, quota, LimitRange, default-deny + DNS + legitimate paths, group RoleBinding) built from Git with Kustomize, with a checker in the pipeline.</li>
<li>NetworkPolicy: not isolated means fully open; selected means isolated per direction; policies are additive; both sides are needed; it only works when the CNI enforces it — and blocking egress blocks DNS too.</li>
<li>One dash turns AND into OR; <code>namespaceSelector: {}</code> is every namespace — choose the target by a concrete label and read it back with <code>kubectl describe</code>.</li>
<li>A group RoleBinding → <code>edit</code> keeps rights inside the namespace but <code>edit</code> reads Secrets, acts as ServiceAccounts and writes NetworkPolicies; handle with a purpose-built role, auditing or an admission policy.</li>
<li>Split clusters when parties do not trust each other, need different CRDs/versions, face a legal constraint or need to split the blast radius; if all four questions are "no" then namespaces + the kit are enough — and for cuongthai.com one VPS + Compose is still right.</li>
</ul>
<p>📌 Further reading (official docs):</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Multi-tenancy — kubernetes.io</span><span class="lc-sub">The source page of the whole lesson: two kinds of sharing, the isolation ladder, quotas, networking, dedicated nodes, virtual control planes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">The isolation rules, default-deny examples, AND/OR of from/to, the kubernetes.io/metadata.name label.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Pod Security Admission</span><span class="lc-sub">The three modes, three levels and the namespace labels used in the kit.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">The user-facing roles <code>admin</code>/<code>edit</code>/<code>view</code> and what each does NOT allow.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Declarative Management with Kustomize</span><span class="lc-sub">How to combine a base + overlays, namespace, patches — the basis of the kit.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control</span><span class="lc-sub">Webhooks, the default failurePolicy of Fail and why a dead webhook can stop the whole cluster creating pods.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Real incidents from many companies: many caused by the shared layer (upgrades, networking, nodes).</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Previous: 8.2 — LimitRange</span><span class="lc-sub">The defaults and min/max piece now joined into the kit.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Next: 8.4 — Scaling the cluster itself</span><span class="lc-sub">When the teams' total allowances exceed capacity: more nodes, metrics-server, VPA.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Nhiều đội dùng chung một cụm</span>
<h2>Mỗi đội một namespace mới chỉ là hàng rào mềm: phải ghép quota, LimitRange, NetworkPolicy chặn mặc định, RBAC theo nhóm và Pod Security thành một bộ khởi tạo thì namespace mới thành "căn hộ có khoá" — và có lúc vẫn phải tách cụm</h2>
<p class="lead">Ở 8.1 và 8.2 bạn đã dựng hai mảnh hạn mức cho <code>team-web</code> và <code>team-iot</code>. Bài này trả lời câu hỏi của người quản trị: <em>"hai đội dùng chung một cụm — làm sao để đội này không ăn hết cụm, không đọc được dữ liệu và không gọi được vào dịch vụ của đội kia?"</em> Học xong bạn nói được namespace cô lập được gì và <em>không</em> cô lập được gì, dựng một bộ khởi tạo namespace chuẩn bằng Kustomize cho nhiều đội, đoán đúng một NetworkPolicy chặn hay cho qua (kể cả bẫy AND/OR và bẫy "chặn egress là chặn luôn DNS"), thấy được chỗ hở "vai <code>edit</code> viết được NetworkPolicy", và quyết định khi nào thôi dùng chung mà tách cụm.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-8-3-da-nguoi-thue/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-8-3-da-nguoi-thue/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn: bốn mảnh đã học — và hai mảnh sẽ học kỹ sau</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: trần <em>tổng</em> tài nguyên và số đối tượng của một namespace. Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2 — LimitRange</a>: mức mặc định ghi sẵn và cận min/max cho từng container, chạy trước quota. Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4 — RBAC cho quản trị viên</a>: Role/ClusterRole, hai kiểu binding, vai gộp, lối vào khẩn cấp; và ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>: tên người (CN) và nhóm (O) nằm trong chứng chỉ — RBAC chỉ nhìn thấy hai chuỗi đó. Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2 — Chọn và vận hành CNI</a>: NetworkPolicy do <em>CNI</em> thực thi, không phải do Kubernetes; một CNI không thực thi thì policy vẫn được chấp nhận mà không chặn gì.</p></div>
<p>Hai mảnh còn lại của bộ khởi tạo — <strong>NetworkPolicy</strong> và <strong>Pod Security</strong> — sẽ được học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a> (<strong>Pod Security Admission</strong> = bộ chặn ở apiserver đọc nhãn <code>pod-security.kubernetes.io/…</code> trên namespace rồi từ chối hoặc cảnh báo pod vi phạm; bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2 NetworkPolicy</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3 Pod Security Standards</a>; hai bài đó đang soạn). Vì vậy bài này tự đủ: mục 5 giải thích NetworkPolicy đủ để bạn dùng và đoán đúng, mục 3 nói đủ về Pod Security để bạn đặt đúng một nhãn.</p>
<p>Quay lại toà nhà nhiều hộ của chúng ta. <strong>Namespace</strong> (không gian tên — một "ngăn" trong cụm để gom đối tượng) là <em>căn hộ</em>. Quota là hạn mức điện nước của căn hộ. LimitRange là tờ khai mẫu điền sẵn ở quầy lễ tân. RBAC (phân quyền theo vai) là <em>chìa khoá</em>: ai mở được căn nào. NetworkPolicy (chính sách mạng) là <em>cửa và chuông</em>: ai được gõ cửa căn nào, căn nào được đi ra ngoài. Pod Security là <em>nội quy xây dựng</em>: cấm đục tường chịu lực — tức cấm pod chạy đặc quyền hoặc gắn thẳng thư mục của node. Một căn hộ chỉ có hạn mức điện nước mà không có khoá và cửa thì chưa phải căn hộ.</p>

<h3>2. Mềm và cứng: namespace cô lập được gì, và KHÔNG cô lập được gì</h3>
<p>Trang tài liệu chính thức về <a href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">multi-tenancy</a> (nhiều bên thuê dùng chung — "tenant" = bên thuê, ở đây là một đội) mở đầu bằng một lời thừa nhận: Kubernetes <em>không có</em> khái niệm hạng nhất về người dùng hay bên thuê; nó chỉ cho bạn vài công cụ để tự ghép. Trang chia hai kiểu dùng chung: <strong>nhiều đội</strong> trong một công ty (các đội có tin cậy nhau ở mức nào đó, và thường tự dùng <code>kubectl</code> hoặc qua pipeline) và <strong>nhiều khách hàng</strong> của một nhà cung cấp SaaS (khách không chạm vào cụm, nhưng cần cô lập mạnh). Bài này nói chủ yếu về kiểu thứ nhất — kiểu bạn sẽ gặp ở dự án của FPT Software khi một cụm phục vụ nhiều nhóm dự án.</p>
<p>Cũng theo trang đó, "mềm" (soft) và "cứng" (hard) là hai đầu của <em>một phổ</em>, không phải hai loại rõ ràng: "cứng" thường chỉ trường hợp các bên <em>không tin nhau</em> (sợ rò dữ liệu, sợ bị tấn công từ chối dịch vụ). Namespace là điểm xuất phát của phổ này — nó có chi phí gần như bằng không, nhưng chỉ cô lập những thứ <em>có phạm vi namespace</em>. Bảng dưới là thứ bạn phải thuộc:</p>
<table><thead><tr><th>Thứ cần cô lập</th><th>Namespace có làm được không?</th><th>Cần thêm gì</th></tr></thead><tbody>
<tr><td>Tên đối tượng (hai đội cùng đặt tên <code>web</code>)</td><td>Có — tên chỉ cần duy nhất trong namespace</td><td>—</td></tr>
<tr><td>Ai được sửa/đọc đối tượng nào</td><td>Chỉ khi có RBAC phạm vi namespace</td><td>RoleBinding theo nhóm (mục 7)</td></tr>
<tr><td>Tổng tài nguyên và số đối tượng</td><td>Chỉ khi có quota</td><td>ResourceQuota + LimitRange (8.1, 8.2)</td></tr>
<tr><td>Ai nói chuyện được với ai trên mạng</td><td><strong>Không</strong> — mặc định mọi pod nói được với mọi pod, kể cả khác namespace</td><td>NetworkPolicy chặn mặc định + CNI thực thi (mục 5)</td></tr>
<tr><td>Pod chạy đặc quyền, gắn thư mục của node</td><td><strong>Không</strong></td><td>Nhãn Pod Security trên namespace (mục 3)</td></tr>
<tr><td>Nhân hệ điều hành, kubelet, node</td><td><strong>Không</strong> — mọi pod trên cùng node dùng chung nhân</td><td>Node riêng bằng taint (7.2) hoặc sandbox/VM; ở cực đoan là cụm riêng</td></tr>
<tr><td>Đối tượng cấp cụm: CRD, StorageClass, webhook admission, PersistentVolume</td><td><strong>Không</strong> — không thuộc namespace nào (trang tài liệu nêu đích danh CRD, StorageClass, webhook)</td><td>Chỉ quản trị viên cụm được đụng; hoặc control plane ảo cho mỗi đội</td></tr>
<tr><td>kube-apiserver và etcd dùng chung</td><td><strong>Không</strong> — một đội gọi API dồn dập hay tạo hàng chục nghìn đối tượng làm chậm cả cụm</td><td>Quota số đối tượng (8.1); API Priority and Fairness</td></tr>
<tr><td>Tra DNS tên dịch vụ của đội khác</td><td><strong>Không</strong> — theo tài liệu, DNS cho tra mọi namespace mặc định</td><td>Cấu hình CoreDNS (6.3) nếu cần ngăn</td></tr>
</tbody></table>
<p>Đọc bảng theo chiều dọc: những dòng "Không" là lý do namespace được gọi là <em>hàng rào mềm</em>. Nó cô lập tốt "tầng giấy tờ" (tên, quyền, hạn mức) nhưng không đụng "tầng vật lý" (nhân, node, mạng, API dùng chung). Trang tài liệu còn nói thẳng: quota <em>không</em> bảo vệ được mọi kiểu chia sẻ — ví dụ lưu lượng mạng; với nó thì node riêng có thể tốt hơn.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Namespace + bộ khởi tạo</span><span class="lz-v">chi phí gần bằng 0; cô lập "tầng giấy tờ" + mạng + Pod Security — đủ cho các đội trong một công ty</span></div>
  <div class="lz-layer"><span class="lz-k">2 · + node riêng cho đội (taint/toleration)</span><span class="lz-v">không trộn pod của hai đội trên một node; đã học cơ chế ở 7.2; kubelet và API vẫn dùng chung</span></div>
  <div class="lz-layer"><span class="lz-k">3 · + sandbox (VM hoặc nhân chạy ở user space)</span><span class="lz-v">khi chạy mã không tin cậy; mỗi pod một môi trường thực thi riêng</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Control plane ảo cho mỗi bên thuê</span><span class="lz-v">mỗi bên có API server riêng nên cô lập cả CRD, webhook; node vẫn dùng chung; tốn công vận hành</span></div>
  <div class="lz-layer"><span class="lz-k">5 · Mỗi bên một cụm riêng</span><span class="lz-v">cô lập mạnh nhất; đổi lại là nhân đôi mọi việc của chương 2–5 (dựng, nâng cấp, sao lưu etcd, chứng chỉ) cho từng cụm</span></div>
</div>
<p>Năm bậc trên là <em>cái thang</em>, bạn leo lên khi mức tin cậy giữa các bên giảm hoặc yêu cầu pháp lý tăng. Mục 10 sẽ biến cái thang này thành câu hỏi quyết định "khi nào tách cụm". Còn bây giờ — vì phần lớn công ty bắt đầu ở bậc 1 — ta học cách làm bậc 1 <em>đúng</em>.</p>

<h3>3. Bộ khởi tạo namespace chuẩn: bảy món, tạo theo thứ tự</h3>
<p>Ý tưởng cốt lõi: <strong>không bao giờ giao một namespace trần</strong>. Mỗi lần có đội mới, nền tảng tạo namespace <em>kèm theo</em> cả bộ dưới đây, từ một khuôn duy nhất. Đây là cách tránh tình trạng "đội A có quota còn đội B quên" — bộ kiểm ở mục 4 sẽ bắt đúng lỗi đó.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Namespace + nhãn</div><div class="lz-nsub">nhãn <code>team</code> để lọc/tính chi phí; hai nhãn Pod Security: <code>pod-security.kubernetes.io/enforce: baseline</code> (vi phạm thì từ chối pod) và <code>…/warn: restricted</code> (chỉ cảnh báo người dùng)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ResourceQuota</div><div class="lz-nsub">trần tổng CPU/bộ nhớ/số pod của đội (bài 8.1)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">LimitRange</div><div class="lz-nsub">mặc định + min/max cho container; chạy trước quota để pod quên khai vẫn qua (bài 8.2)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicy <code>default-deny-all</code></div><div class="lz-nsub">chọn mọi pod, cô lập cả vào lẫn ra, không có luật nào — "đóng hết cửa"</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicy cho DNS</div><div class="lz-nsub">mở lại đường tới CoreDNS cổng 53, vì đóng egress là đóng luôn tra tên</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">NetworkPolicy "cùng namespace" và "từ ingress controller"</div><div class="lz-nsub">mở lại những đường hợp lệ: pod trong đội nói với nhau; ingress controller vào đúng pod công khai</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">RoleBinding cho nhóm</div><div class="lz-nsub">gắn <em>nhóm</em> của đội với vai <code>edit</code> trong namespace — làm <em>cuối cùng</em>, khi nhà đã đủ khoá</div></div></div>
</div>
<p>Vì sao RoleBinding đứng cuối <em>trong quy trình</em>? Vì từ lúc đội được báo và có quyền, con người bắt đầu tạo thứ trong namespace. Nếu quota hay NetworkPolicy chưa có, đó là cửa sổ để pod mọc ra mà không bị giới hạn. Làm thành <em>một lần apply</em> từ một thư mục Kustomize thì các đối tượng được gửi lần lượt trong vài giây (Kustomize xếp Namespace lên đầu — output ở dưới cho thấy), nên cửa sổ kỹ thuật rất ngắn; điều đáng giữ là ở mức quy trình: chỉ báo cho đội sau khi apply xong <em>và</em> bộ kiểm báo đủ. Muốn chặt hơn nữa, tách hai lần apply: lần một mọi thứ trừ RoleBinding, lần hai chỉ RoleBinding.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Yêu cầu</span><span class="lz-d">đội mới mở một pull request thêm thư mục <code>overlays/team-xxx</code> (tên đội, nhóm, hạn mức)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dựng + kiểm</span><span class="lz-d"><code>kubectl kustomize</code> ra YAML; bộ kiểm báo thiếu món nào thì pull request đỏ</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Review + merge</span><span class="lz-d">người của nền tảng duyệt hạn mức và tên nhóm (một con số quota sai là tiền thật)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Apply bằng quyền nền tảng</span><span class="lz-d">pipeline của nền tảng áp lên cụm; đội <em>không</em> tự tạo namespace</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đội dùng</span><span class="lz-d">nhóm của đội đăng nhập, <code>kubectl</code> chỉ thấy namespace của mình</span></div>
</div>
<p>Về hai nhãn Pod Security: theo trang <a href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">Pod Security Admission</a> (ổn định từ Kubernetes v1.25), mỗi namespace có ba chế độ — <code>enforce</code> (vi phạm thì <em>từ chối</em> pod), <code>audit</code> (ghi một chú thích vào audit log, vẫn cho qua), <code>warn</code> (hiện cảnh báo cho người dùng, vẫn cho qua) — và ba mức: <code>privileged</code> (không hạn chế), <code>baseline</code> (chặn các cách leo quyền đã biết, cho phép cấu hình pod tối thiểu) và <code>restricted</code> (siết theo thực hành tốt hiện nay). Mức <code>baseline</code> cấm volume <code>hostPath</code>, cấm container <code>privileged</code> và cấm dùng chung mạng/PID của node (<code>hostNetwork</code>, <code>hostPID</code>, <code>hostIPC</code>), nên một dev vô tình (hay cố ý) gắn thư mục của node vào pod sẽ bị chặn. Một chi tiết hay bị quên: <code>enforce</code> chỉ áp cho <em>pod</em>, không áp cho Deployment/Job — Deployment vi phạm vẫn được tạo, rồi pod con của nó bị từ chối (xem sự kiện của ReplicaSet); còn <code>warn</code> và <code>audit</code> áp cả cho workload. Đặt <code>enforce: baseline</code> cùng <code>warn: restricted</code> là một cách dễ chịu: chặn cái nguy hiểm ngay, đồng thời báo trước cái sẽ bị siết.</p>
<div class="callout ok"><p>Pod Security Standards đầy đủ (từng điều khoản của <code>baseline</code>/<code>restricted</code>, ngoại lệ, kiểm thử) sẽ được học kỹ ở bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Pod Security Standards của khoá Kubernetes</a> và ở khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (đang soạn). Ở đây bạn chỉ cần biết <em>đặt nhãn ở đâu và nó chặn kiểu gì</em>.</p></div>

<h3>4. Chạy thử từng bước (1): dựng bộ khởi tạo cho hai đội bằng Kustomize</h3>
<p>Ta dùng <strong>Kustomize</strong> (công cụ ghép và vá YAML, có sẵn trong <code>kubectl</code> qua <code>kubectl kustomize</code> / <code>kubectl apply -k</code>) để từ <em>một base</em> sinh ra bộ khởi tạo cho nhiều đội. Base chứa mọi món với tên namespace giữ chỗ là <code>tenant</code>; mỗi overlay (lớp phủ) chỉ nói điều <em>khác</em>: tên namespace, tên nhóm, và con số quota. Kustomize sẽ được học trong <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">bài 11.1</a>; ở đây bạn chỉ cần đọc được ba tệp. Đây là <code>kustomization.yaml</code> của base và hai tệp NetworkPolicy quan trọng nhất:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - quota.yaml
  - limitrange.yaml
  - netpol-default-deny.yaml
  - netpol-allow-dns.yaml
  - netpol-allow-same-namespace.yaml
  - netpol-allow-from-ingress-controller.yaml
  - rolebinding-devs.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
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
<p>Quota, LimitRange, hai NetworkPolicy còn lại và RoleBinding nằm trong cùng thư mục <code>kit/base/</code> (quota và LimitRange là chính các con số bạn đã dùng ở 8.1 và 8.2). Overlay của <code>team-iot</code> chỉ nói những gì <em>khác</em> base — in nguyên văn:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: team-iot
resources:
  - ../../base
labels:
  - pairs:
      team: iot
    includeSelectors: false
patches:
  - target:
      kind: RoleBinding
      name: devs-edit
    patch: |-
      - op: replace
        path: /subjects/0/name
        value: team-iot-devs
  - target:
      kind: ResourceQuota
      name: compute
    patch: |-
      - op: replace
        path: /spec/hard/pods
        value: "4"
      - op: replace
        path: /spec/hard/requests.cpu
        value: "1"
      - op: replace
        path: /spec/hard/requests.memory
        value: 1536Mi
      - op: replace
        path: /spec/hard/limits.cpu
        value: "2"
      - op: replace
        path: /spec/hard/limits.memory
        value: 3Gi</code></pre>
<p>Một điểm đáng để ý: trường <code>namespace: team-iot</code> ở đầu tự điền <code>metadata.namespace</code> cho mọi đối tượng có phạm vi namespace <em>và đổi luôn tên của chính đối tượng Namespace</em> — nên base chỉ cần để tên giữ chỗ <code>tenant</code>, không cần patch riêng cho tên namespace (đã thử: bỏ patch vẫn ra <code>name: team-iot</code>). Phần <code>patches</code> còn lại chỉ đổi tên nhóm và số quota. Giờ chạy thật. Hai lệnh đầu của script là <code>kubectl create … --dry-run=client</code> (sinh YAML ngoại tuyến, không cần cụm), lệnh sau là <code>kubectl kustomize</code> dựng hai overlay (đo trên máy soạn, kubectl v1.34.1 — máy bạn sẽ khác phiên bản):</p>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- kubectl create quota (hạn mức của một đội, sinh offline)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-web
spec:
  hard:
    limits.cpu: "4"
    limits.memory: 6Gi
    pods: "8"
    requests.cpu: "2"
    requests.memory: 3Gi
status: {}
--- kubectl create rolebinding (nhóm team-web-devs được vai edit trong team-web)
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: devs-edit
  namespace: team-web
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: edit
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: team-web-devs
--- kubectl kustomize: dựng bộ khởi tạo cho hai đội từ MỘT base
     144 chay/cka-8-3-da-nguoi-thue/kit-team-web.rendered.yaml
     144 chay/cka-8-3-da-nguoi-thue/kit-team-iot.rendered.yaml
     288 total
số tài liệu YAML team-web: 8
số tài liệu YAML team-iot: 8</div>
<p>Dòng <code>status: {}</code> nằm trong YAML do <code>kubectl create quota</code> sinh ra là bình thường — nó là trường trạng thái rỗng, apiserver bỏ qua. Con số "8 tài liệu YAML" mỗi đội: 1 Namespace + 1 ResourceQuota + 1 LimitRange + 4 NetworkPolicy + 1 RoleBinding. Một chương trình Node đọc lại kết quả bằng js-yaml để kiểm không lỗi thụt lề và so quota hai đội:</p>
<div class="out">--- team-web: 8 tài liệu
  Namespace      team-web                       ns=(không — cấp cụm)
  ResourceQuota  compute                        ns=team-web
  RoleBinding    devs-edit                      ns=team-web
  LimitRange     defaults-and-bounds            ns=team-web
  NetworkPolicy  allow-dns-egress               ns=team-web
  NetworkPolicy  allow-from-ingress-controller  ns=team-web
  NetworkPolicy  allow-same-namespace           ns=team-web
  NetworkPolicy  default-deny-all               ns=team-web
--- team-iot: 8 tài liệu
  Namespace      team-iot                       ns=(không — cấp cụm)
  ResourceQuota  compute                        ns=team-iot
  RoleBinding    devs-edit                      ns=team-iot
  LimitRange     defaults-and-bounds            ns=team-iot
  NetworkPolicy  allow-dns-egress               ns=team-iot
  NetworkPolicy  allow-from-ingress-controller  ns=team-iot
  NetworkPolicy  allow-same-namespace           ns=team-iot
  NetworkPolicy  default-deny-all               ns=team-iot
--- cùng một base, hạn mức khác nhau (do patch của overlay):
  limits.cpu       team-web=4      team-iot=2
  limits.memory    team-web=6Gi    team-iot=3Gi
  pods             team-web=8      team-iot=4
  requests.cpu     team-web=2      team-iot=1
  requests.memory  team-web=3Gi    team-iot=1536Mi</div>
<p>Cùng một base, hai đội nhận hạn mức khác nhau chỉ nhờ patch của overlay. Việc "thêm đội thứ ba" giờ là: sao chép một thư mục overlay, đổi vài con số và tên nhóm, mở pull request.</p>
<h4>Bộ kiểm "namespace đã đủ bộ khởi tạo chưa"</h4>
<p>Bước 2 của sơ đồ ở mục 3 cần một bộ kiểm. Đoạn dưới là <strong>luật tự đặt của khoá này</strong> (một checklist bảy dòng, không phải tính năng của Kubernetes — ngoài đời bạn sẽ gặp công cụ kiểu OPA/Conftest hay Kyverno làm việc tương tự): nó đọc YAML bằng js-yaml và báo mục nào thiếu. Ta thử trên hai đội dựng từ overlay và một namespace <code>team-qa</code> tạo tay, cố tình thiếu hầu hết món (tệp <code>team-qa-thieu.yaml</code>, kèm một RoleBinding gắn quyền cho nhóm <code>system:authenticated</code> — tức <em>mọi người đã đăng nhập</em>):</p>
<div class="out">BỘ KIỂM CỦA KHOÁ (checklist tự viết, không phải tính năng Kubernetes)
--- team-web (từ overlay)
  [ĐẠT] Pod Security: nhãn enforce
  [ĐẠT] ResourceQuota có requests.cpu và requests.memory
  [ĐẠT] LimitRange có default cho container
  [ĐẠT] NetworkPolicy chặn mặc định cả hai chiều
  [ĐẠT] Cho phép egress tới DNS (cổng 53)
  [ĐẠT] RoleBinding gắn cho NHÓM của đội
  [ĐẠT] Không gắn quyền cho nhóm system:authenticated
  =&gt; 7/7 mục đạt
--- team-iot (từ overlay)
  [ĐẠT] Pod Security: nhãn enforce
  [ĐẠT] ResourceQuota có requests.cpu và requests.memory
  [ĐẠT] LimitRange có default cho container
  [ĐẠT] NetworkPolicy chặn mặc định cả hai chiều
  [ĐẠT] Cho phép egress tới DNS (cổng 53)
  [ĐẠT] RoleBinding gắn cho NHÓM của đội
  [ĐẠT] Không gắn quyền cho nhóm system:authenticated
  =&gt; 7/7 mục đạt
--- team-qa (tạo tay, thiếu nhiều thứ)
  [THIẾU] Pod Security: nhãn enforce  → thêm nhãn pod-security.kubernetes.io/enforce vào Namespace
  [THIẾU] ResourceQuota có requests.cpu và requests.memory  → tạo ResourceQuota (bài 8.1)
  [THIẾU] LimitRange có default cho container  → tạo LimitRange (bài 8.2)
  [THIẾU] NetworkPolicy chặn mặc định cả hai chiều  → podSelector: {} + policyTypes Ingress,Egress, không có luật
  [THIẾU] Cho phép egress tới DNS (cổng 53)  → thêm NetworkPolicy cho phép egress UDP/TCP 53 tới kube-dns
  [THIẾU] RoleBinding gắn cho NHÓM của đội  → gắn nhóm của đội (vd team-web-devs), không gắn theo từng người
  [THIẾU] Không gắn quyền cho nhóm system:authenticated  → bỏ subject system:authenticated
  =&gt; 0/7 mục đạt</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Giao namespace trần, hoặc gắn quyền cho <code>system:authenticated</code> "cho tiện".</strong> Nhóm <code>system:authenticated</code> gồm <em>mọi</em> danh tính đã xác thực qua apiserver (kể cả ServiceAccount của đội khác). Gắn <code>edit</code> cho nhóm đó nghĩa là cả cụm sửa được namespace của bạn — hàng rào biến thành tờ giấy. Quy tắc: gắn theo <em>nhóm của đội</em> (nhóm lấy từ chứng chỉ ở 5.3, hoặc từ nhà cung cấp danh tính của công ty), và để bộ kiểm trong pipeline đánh đỏ mọi subject bắt đầu bằng <code>system:</code> trong RoleBinding của namespace đội.</p></div>
<p>Phần trên là <strong>loại 1 (chạy thật ở máy soạn)</strong>: kubectl client, Kustomize và chương trình Node thật. Phần dưới là <strong>loại 2 — lệnh cho bạn gõ trên cụm của bạn</strong>. Máy soạn không có cụm nên không có output kèm theo; hãy tạo cấu trúc thư mục như mục này (chép các tệp YAML ở trên, hoặc dùng bộ tệp của bài) rồi:</p>
<pre><code class="language-bash"># trên cụm kubeadm 3 máy ảo (hoặc kind) của bạn — cần cụm dựng ở bài 0.1
kubectl apply -k kit/overlays/team-web
kubectl apply -k kit/overlays/team-iot
kubectl get ns team-web team-iot --show-labels
kubectl get resourcequota,limitrange,networkpolicy,rolebinding -n team-web
kubectl describe resourcequota compute -n team-web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl apply -k</code> in từng dòng dạng <code>tên-đối-tượng/tên created</code>, tám dòng cho mỗi đội. Hai namespace có nhãn <code>pod-security.kubernetes.io/enforce=baseline</code> và <code>team=…</code>. <code>get … -n team-web</code> liệt kê 1 ResourceQuota, 1 LimitRange, 4 NetworkPolicy, 1 RoleBinding. <code>describe resourcequota</code> cho cột Used toàn 0 và Hard đúng các số của overlay. <strong>Đạt khi:</strong> bạn đếm đủ 8 đối tượng cho mỗi đội và đọc được nhóm <code>team-web-devs</code> trong <code>kubectl get rolebinding devs-edit -n team-web -o yaml</code>.</p></div>
<h3>5. NetworkPolicy chặn mặc định: đủ để dùng và đoán đúng</h3>
<p>Mặc định, trong một cụm Kubernetes <strong>mọi pod nói chuyện được với mọi pod</strong>, kể cả khác namespace — đó là mô hình mạng phẳng bạn đã thấy ở 6.1. Trang multi-tenancy cảnh báo luôn: mặc định cả lưu lượng đó cũng không mã hoá. <strong>NetworkPolicy</strong> (chính sách mạng — luật cho phép kết nối giữa pod) là công cụ thu hẹp mô hình phẳng đó. Một NetworkPolicy gồm: <code>podSelector</code> (luật này áp cho pod nào, <em>trong namespace của policy</em>), <code>policyTypes</code> (áp cho hướng nào: <code>Ingress</code> là vào, <code>Egress</code> là ra), và danh sách luật <code>ingress.from</code> / <code>egress.to</code> (đối tượng được phép: <code>podSelector</code>, <code>namespaceSelector</code> hoặc <code>ipBlock</code>) kèm <code>ports</code>. Năm quy tắc theo <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">tài liệu chính thức</a> — thuộc năm quy tắc này là đoán đúng được mọi bài:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mặc định: không cô lập</div><div class="lz-nsub">pod không bị policy nào chọn thì mở cả vào lẫn ra</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bị chọn thì bị cô lập theo hướng đó</div><div class="lz-nsub">có ít nhất một policy chọn pod <em>và</em> ghi hướng đó trong <code>policyTypes</code> ⇒ chỉ còn những gì luật cho phép (chiều trả lời của kết nối được phép tự qua)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cộng dồn, không xung đột</div><div class="lz-nsub">nhiều policy cùng áp cho một pod thì kết quả là <em>hợp</em> các điều được phép; thứ tự không quan trọng; <em>không có luật "cấm"</em> — chỉ có luật "cho phép"</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần cả hai phía</div><div class="lz-nsub">kết nối từ A tới B qua khi <em>egress của A</em> cho phép <strong>và</strong> <em>ingress của B</em> cho phép; một phía từ chối là không qua</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ có tác dụng khi CNI thực thi</div><div class="lz-nsub">API vẫn nhận policy dù CNI bỏ qua — không có lỗi nào báo</div></div></div>
</div>
<p>Với năm quy tắc đó, cách "chặn mặc định" hiện ra tự nhiên: một policy chọn <em>mọi</em> pod (<code>podSelector: {}</code> — dấu <code>{}</code> rỗng nghĩa là "khớp tất cả"), ghi cả hai hướng trong <code>policyTypes</code>, và <em>không có</em> luật nào. Mọi pod trở thành "bị cô lập" cả vào lẫn ra, mà danh sách được phép rỗng ⇒ không gì qua. Rồi bạn <em>cộng thêm</em> các policy mở từng đường hợp lệ (quy tắc 3). Nhìn đường đi quyết định của một kết nối:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod nguồn có bị cô lập chiều ra không?</span><span class="lz-d">không ⇒ sang bước 3; có ⇒ bước 2</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Có luật egress nào khớp đích + cổng?</span><span class="lz-d">không ⇒ <strong>CHẶN</strong>; có ⇒ bước 3</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Pod đích có bị cô lập chiều vào không?</span><span class="lz-d">không ⇒ <strong>QUA</strong>; có ⇒ bước 4</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Có luật ingress nào khớp nguồn + cổng?</span><span class="lz-d">có ⇒ <strong>QUA</strong>; không ⇒ <strong>CHẶN</strong></span></div>
</div>
<p>Ta kiểm bằng một <strong>mô phỏng Node</strong> đọc chính các tệp YAML ở trên (không phải Kubernetes thật — nó giữ năm quy tắc này và bỏ qua <code>ipBlock</code>, Service/kube-proxy, lưu lượng từ chính node, CNI thật; banner ở dòng đầu output nói rõ). Thế giới thử gồm CoreDNS trong <code>kube-system</code>, ingress controller trong <code>ingress-nginx</code>, ba pod <code>web</code>/<code>api</code>/<code>db</code> của <code>team-web</code>, pod <code>ingest</code> của <code>team-iot</code> và một pod lạ trong <code>team-qa</code> (tệp <code>world.yaml</code>). Bảy phép thử chạy qua ba giai đoạn: <strong>A</strong> chưa có policy, <strong>B</strong> chỉ có <code>default-deny-all</code>, <strong>C</strong> đủ bộ khởi tạo:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
Giữ: cô lập theo hướng, policy cộng dồn, qua khi cả egress nguồn lẫn ingress đích cho phép. Bỏ qua: ipBlock, Service, node, CNI thật.

phép thử                            A      B      C      
web → api (cùng đội)                QUA    CHẶN   QUA    
api → db (cùng đội)                 QUA    CHẶN   QUA    
ingress → web (cổng công khai)      QUA    CHẶN   QUA    
ingress → db (không công khai)      QUA    CHẶN   CHẶN   
đội iot → db của đội web            QUA    CHẶN   CHẶN   
namespace lạ → db của đội web       QUA    CHẶN   CHẶN   
web → CoreDNS (tra tên)             QUA    CHẶN   QUA    

A = chưa có policy · B = chỉ default-deny · C = đủ bộ khởi tạo

--- vì sao ở giai đoạn B, web không tra được tên (đọc lý do từ bộ đánh giá):
  chiều egress của web-0: bị cô lập, không luật nào khớp (default-deny-all)

--- vì sao ở giai đoạn C, ingress → db vẫn bị chặn:
  chiều ingress của db-0: bị cô lập, không luật nào khớp (allow-same-namespace, default-deny-all)

--- vì sao ở giai đoạn C, ingress → web qua được:
  chiều ingress của web-0: allow-from-ingress-controller
  chiều egress của ingress-nginx/controller-0: không bị cô lập (namespace ingress-nginx không có policy)</div>
<p>Đọc cột <strong>A</strong>: chưa có policy thì <em>mọi thứ qua</em> — kể cả namespace lạ và đội iot vào thẳng database của đội web. Đó là trạng thái mặc định của cụm bạn đang chạy. Cột <strong>B</strong>: một policy duy nhất đóng sập tất cả, <em>kể cả tra DNS</em> — hàng cuối cùng. Cột <strong>C</strong>: bộ khởi tạo mở lại đúng ba đường (web→api, api→db trong đội; ingress→web ở cổng công khai; và DNS), còn ba đường nguy hiểm vẫn đóng. Hai dòng lý do cuối cho thấy bộ đánh giá "giải thích được": db không có luật nào cho phép ingress controller, còn web có <code>allow-from-ingress-controller</code> vì nó mang nhãn <code>labflow/expose: "true"</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chặn egress xong, mọi pod "mất mạng": tra DNS cũng là một kết nối đi ra.</strong> Tài liệu NetworkPolicy ghi riêng một lời cảnh báo: policy chặn mọi egress cũng chặn luôn DNS, nên bạn phải thêm một policy cho phép egress tới dịch vụ DNS của cụm. Triệu chứng kinh điển: ứng dụng báo <em>"không phân giải được tên"</em> hoặc treo, trong khi gọi thẳng bằng IP lại chạy. Bộ khởi tạo của ta chọn đích bằng <em>hai</em> điều kiện cùng lúc: namespace có nhãn <code>kubernetes.io/metadata.name: kube-system</code> (nhãn bất biến do control plane tự gắn trên mọi namespace) <em>và</em> pod có nhãn <code>k8s-app: kube-dns</code> (nhãn mà CoreDNS dùng — kiểm lại trên cụm bạn bằng <code>kubectl get pods -n kube-system --show-labels</code>, vì cụm tự dựng có thể đặt khác). Mở cả cổng 53 <em>UDP lẫn TCP</em>: TCP dùng khi câu trả lời lớn.</p></div>
<p>Còn một điều phải <strong>tự kiểm chứng trên cụm của bạn</strong>, đừng đoán: cụm của bạn có thực thi NetworkPolicy không? Quy tắc 5 nói API sẽ nhận policy dù không ai thực thi. Cách kiểm 2 phút — lệnh cho bạn gõ (loại 2, không có output trong bài):</p>
<pre><code class="language-bash">kubectl create namespace team-qa
kubectl run web --image=nginx:1.27 -n team-web --labels=app=web
kubectl run probe --image=busybox:1.36 -n team-qa --restart=Never -- sleep 3600
kubectl get pod web -n team-web -o wide        # ghi lại cột IP
kubectl exec -n team-qa probe -- wget -qO- -T 3 http://&lt;IP-của-web&gt;
kubectl run client --image=busybox:1.36 -n team-web --restart=Never -- sleep 3600
kubectl exec -n team-web client -- nslookup kubernetes.default
kubectl exec -n team-web client -- wget -qO- -T 3 http://&lt;IP-của-web&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Với bộ khởi tạo đã áp và CNI thực thi (Calico, Cilium — bài 6.2): lệnh <code>wget</code> từ <code>team-qa</code> <strong>không trả HTML</strong> mà báo hết thời gian chờ (gói bị bỏ nên thường là <em>treo rồi timeout</em>, không phải "connection refused"; tuỳ CNI). <code>nslookup kubernetes.default</code> từ <code>client</code> trong <code>team-web</code> trả về địa chỉ của Service <code>kubernetes</code>. <code>wget</code> từ <code>client</code> (cùng namespace) tới <code>web</code> trả trang "Welcome to nginx!". <strong>Đạt khi:</strong> ba kết quả đúng như trên. Nếu <code>wget</code> từ <code>team-qa</code> <em>vẫn trả HTML</em>, CNI của cụm bạn không thực thi policy — trên cụm kind hãy dùng cụm 3 máy ảo kubeadm có Calico/Cilium (chương 2 và bài 6.2) để làm các bước NetworkPolicy; đừng kết luận "policy hỏng". (Địa chỉ <code>&lt;IP-của-web&gt;</code> là IP pod bạn đọc từ <code>get pod -o wide</code>; mỗi cụm một khác.)</p></div>

<h3>6. Mở cửa giữa hai đội đúng cách: hai phía, và một dấu gạch đầu dòng</h3>
<p>Đội web cần gọi dịch vụ <code>ingest</code> của đội iot ở cổng 9000 (đúng kiểu LabFlow: ứng dụng đặt phòng gửi dữ liệu cảm biến). Hai tệp: <code>cross-ingest-and.yaml</code> trong <code>team-iot</code> (cho phép <em>vào</em> <code>ingest</code>) và <code>cross-egress-api.yaml</code> trong <code>team-web</code> (cho phép <code>api</code> đi <em>ra</em>). Tệp thứ nhất:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ingest-from-web-api
  namespace: team-iot
spec:
  podSelector:
    matchLabels:
      app: ingest
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: team-web
          podSelector:
            matchLabels:
              app: api
      ports:
        - protocol: TCP
          port: 9000</code></pre>
<p>Chú ý: dưới <code>from</code> chỉ có <strong>một</strong> phần tử (một dấu <code>-</code>), chứa cả <code>namespaceSelector</code> <em>và</em> <code>podSelector</code>. Theo tài liệu, hai bộ chọn trong <em>cùng một phần tử</em> là <strong>AND</strong>: "pod có nhãn <code>app: api</code> <em>trong</em> namespace <code>team-web</code>". Mô phỏng chạy ba tình huống: (1) chỉ mở phía đích; (2) mở thêm phía nguồn; (3) viết nhầm thành hai phần tử (<code>cross-ingest-or.yaml</code>). Cột "nguồn đi ra" và "đích nhận" cho thấy lớp nào chặn:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
Giữ: AND/OR của from/to, cả egress nguồn và ingress đích. Bỏ qua: ipBlock, Service, CNI thật.

--- 1. chỉ mở phía ĐÍCH (AND: namespace web VÀ pod api)
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       đóng         mở         CHẶN
  db (web) → ingest (iot)        đóng         đóng       CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN
--- 2. mở thêm phía NGUỒN: api của web được đi ra tới ingest
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       mở           mở         QUA
  db (web) → ingest (iot)        đóng         đóng       CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN
--- 3. viết nhầm thành OR (hai phần tử trong from) + egress của api
  phép thử                       nguồn đi ra  đích nhận  kết quả
  api (web) → ingest (iot)       mở           mở         QUA
  db (web) → ingest (iot)        đóng         mở         CHẶN
  api (iot, cùng ns) → ingest    mở           mở         QUA
  namespace lạ → ingest          mở           đóng       CHẶN

--- chỉ khác nhau một dấu gạch đầu dòng. Số phần tử của "from":
  cross-ingest-and.yaml: 1
  cross-ingest-or.yaml: 2</div>
<p>Ba bài học nằm trong output này. Một: ở tình huống 1, đội iot đã mở cửa nhưng <code>api</code> của web vẫn bị chặn — vì <code>default-deny-all</code> của <em>đội web</em> còn khoá phía đi ra (quy tắc 4: cần cả hai phía). Triệu chứng người ta thường báo là "đã mở policy rồi mà vẫn timeout" — và người sửa nhìn nhầm namespace. Hai: ở tình huống 2 chỉ <code>api</code> qua; <code>db</code> của web vẫn bị chặn vì egress của nó chưa được mở. Ba: tình huống 3 — chỉ khác một dấu gạch đầu dòng, <em>cột "đích nhận" của <code>db</code> đổi từ "đóng" sang "mở"</em>: phần tử thứ nhất <code>namespaceSelector</code> đứng một mình nghĩa là <em>mọi pod trong namespace team-web</em>, phần tử thứ hai <code>podSelector: app: api</code> nghĩa là pod <code>app: api</code> <em>trong chính namespace của policy</em> (<code>team-iot</code>). Lúc đó chỉ còn egress của đội web đứng giữa <code>db</code> và <code>ingest</code> — một lớp thứ hai, đừng dựa vào nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Một dấu gạch đầu dòng đổi AND thành OR; và <code>namespaceSelector: {}</code> là "mọi namespace".</strong> Tài liệu NetworkPolicy dành cả một đoạn so hai YAML chỉ khác dấu <code>-</code>, kết thúc bằng lời khuyên "khi nghi ngờ, dùng <code>kubectl describe</code> để xem Kubernetes hiểu policy thế nào". Trang multi-tenancy còn khuyên <em>đừng dùng</em> bộ chọn rỗng <code>{}</code> cho <code>namespaceSelector</code> khi cần cho phép lưu lượng giữa các namespace — vì nó khớp tất cả, kể cả namespace người khác tạo sau này. Chọn đích bằng nhãn cụ thể, ưu tiên nhãn tự gắn <code>kubernetes.io/metadata.name</code> khi nhắm một namespace theo tên.</p></div>

<h3>7. RBAC cùng lúc: nhóm, vai <code>edit</code> — và chỗ hở nó để lại</h3>
<p>Phần RBAC của bộ khởi tạo gọn: một <code>RoleBinding</code> trong namespace của đội, gắn <em>nhóm</em> (ví dụ <code>team-web-devs</code>) với <code>ClusterRole</code> có sẵn tên <code>edit</code>. Vì là RoleBinding (không phải ClusterRoleBinding), quyền của <code>edit</code> chỉ có hiệu lực <em>trong namespace đó</em> — đó là điều khiến một ClusterRole dùng chung mà vẫn đúng phạm vi (bạn đã học ở 5.4). Vì sao gắn theo <em>nhóm</em> chứ không theo từng người: người vào/ra đội thì chỉ đổi thành viên nhóm ở nhà cung cấp danh tính (hoặc cấp chứng chỉ mới có <code>O=team-web-devs</code> ở bài 5.3), RoleBinding trong Git không phải sửa. Chọn <code>edit</code> hay <code>admin</code>? Theo tài liệu RBAC: <code>admin</code> cho phép đọc/ghi hầu hết trong namespace <em>và</em> tạo Role/RoleBinding, nhưng không ghi được ResourceQuota hay chính Namespace; <code>edit</code> không xem/sửa được Role/RoleBinding.</p>
<p>Với đội dev thông thường, <code>edit</code> là điểm xuất phát hợp lý: họ triển khai ứng dụng nhưng không tự phát quyền cho người khác, và không đụng quota (đúng ý "ban quản lý mới chỉnh hạn mức"; chính mã nguồn Kubernetes ghi chú rằng vai này không cấp quyền với <code>quota</code>/<code>limits</code> vì đó là công cụ kiểm soát namespace). Nhưng vai <code>edit</code> còn vài thứ bạn <em>phải biết</em>, theo tài liệu và mã nguồn (<code>bootstrappolicy/policy.go</code>, nhánh master, tôi đọc 10/12/2026): nó <strong>đọc được Secret</strong> trong namespace, <strong>chạy được pod dưới danh nghĩa bất kỳ ServiceAccount</strong> trong namespace (nên lấy được quyền của chúng), có quyền với <code>pods/exec</code>, và — điều liên quan nhất tới bài này — nó <strong>ghi được NetworkPolicy</strong>. Ta chạy một bộ đánh giá RBAC rút gọn đọc chính hai tệp: <code>rbac-trich.yaml</code> (các dòng liên quan <em>trích</em> từ mã nguồn, không phải toàn bộ vai) và <code>tenant-dev-role.yaml</code> (một vai tự thiết kế để so sánh):</p>
<pre><code class="language-yaml"># Ví dụ thiết kế CỦA KHOÁ (không phải vai có sẵn): dev của đội được triển khai ứng dụng nhưng không đụng NetworkPolicy, Secret, exec.
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: tenant-dev
  namespace: team-web
rules:
  - apiGroups: [""]
    resources: [pods, pods/log, services, configmaps, persistentvolumeclaims, events]
    verbs: [get, list, watch]
  - apiGroups: [""]
    resources: [services, configmaps, persistentvolumeclaims]
    verbs: [create, update, patch, delete]
  - apiGroups: [apps]
    resources: [deployments, statefulsets, replicasets]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [batch]
    resources: [jobs, cronjobs]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [networking.k8s.io]
    resources: [ingresses]
    verbs: [get, list, watch, create, update, patch, delete]
  - apiGroups: [""]
    resources: [resourcequotas, limitranges]
    verbs: [get, list, watch]</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/reference/access-authn-authz/rbac/
Giữ: Role/ClusterRole + RoleBinding theo nhóm, phạm vi namespace của RoleBinding. Bỏ qua: resourceNames, nonResourceURLs, nhiều authorizer, aggregation thật (ghép tay bên dưới).

người dùng trong nhóm team-web-devs muốn…             edit  tenant-dev  admin
tạo Deployment (team-web)                             có    có          có
tạo Deployment ở namespace của đội khác (team-iot)    không không       không
đọc Secret (team-web)                                 có    không       có
kubectl exec vào pod (team-web)                       có    không       có
tạo NetworkPolicy (team-web)                          có    không       có
sửa ResourceQuota (team-web)                          không không       không
đọc ResourceQuota (team-web)                          có    có          có
tạo RoleBinding (team-web)                            không không       có

--- hệ quả với NetworkPolicy: bộ khởi tạo đã chặn namespace lạ → db; rồi một người có vai edit tạo "tien-tay-mo-het"
phép thử              trước   sau khi có policy mở hết
namespace lạ → db     CHẶN    QUA
đội iot → db          CHẶN    QUA
ingress → db          CHẶN    QUA

người có vai edit tạo được policy đó: có · người có vai tenant-dev: không</div>
<p>Đây là <strong>mô phỏng</strong> (banner ở dòng đầu): nó giữ quy tắc Role/ClusterRole + RoleBinding và phạm vi namespace, bỏ qua <code>resourceNames</code>, nhiều authorizer và aggregation thật. Bảng trên trả lời ba câu hỏi. Quyền không vượt namespace: dòng "tạo Deployment ở namespace của đội khác" là "không" ở cả ba vai — hàng rào RBAC hoạt động. Quota đúng ý: không vai nào sửa được ResourceQuota, nhưng cả ba <em>đọc</em> được (đội thấy hạn mức của mình). Chỗ hở: vai <code>edit</code> có "có" ở <em>đọc Secret</em>, <em>exec</em> và <em>tạo NetworkPolicy</em>. Phần dưới của output cho thấy hệ quả cụ thể: một người trong đội, vì "mạng chặn khó chịu quá", tạo policy <code>tien-tay-mo-het</code> (<code>podSelector: {}</code>, <code>ingress: [{}]</code> — cho mọi nguồn vào mọi pod) và <em>cả ba đường nguy hiểm mở lại</em>. Đó là hệ quả trực tiếp của quy tắc 3 (cộng dồn): một policy "cho phép hết" thắng mọi policy "đóng".</p>
<p>Ba cách xử lý, từ rẻ tới chắc — không có cách nào đúng cho mọi nơi:</p>
<table><thead><tr><th>Cách</th><th>Cụ thể</th><th>Đổi lại</th></tr></thead><tbody>
<tr><td>1. Chấp nhận + nhìn thấy</td><td>đội sở hữu mạng của chính mình; mọi thay đổi policy đi qua Git/pull request; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">audit log (5.5)</a> ghi ai tạo NetworkPolicy</td><td>hợp khi các đội tin nhau ở mức công ty; không ngăn được, chỉ phát hiện</td></tr>
<tr><td>2. Vai tự thiết kế</td><td>như <code>tenant-dev</code> ở trên: liệt kê đúng các tài nguyên dev cần, không có <code>networkpolicies</code>, không có Secret/exec. Nhớ giới hạn của nó: ai tạo được Deployment thì vẫn gắn được mọi Secret, ServiceAccount của namespace vào pod rồi in ra log, nên vai này chỉ chặn đọc tiện tay, không chặn người trong đội cố ý</td><td>phải tự bảo trì danh sách khi có loại tài nguyên mới (CRD) — vai <code>edit</code> có sẵn được Kubernetes bảo trì hộ</td></tr>
<tr><td>3. Chính sách admission</td><td>một chính sách chặn tạo NetworkPolicy do người không thuộc nền tảng gửi, hoặc chặn mọi policy mở "mọi nguồn" (ValidatingAdmissionPolicy — học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>)</td><td>chắc nhất, nhưng là thêm một phần cấp cụm phải vận hành — và một lỗi ở đó ảnh hưởng mọi đội</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng "chặn mặc định" là bức tường chống cả chính đội đó.</strong> Default-deny của nền tảng là <em>điểm xuất phát an toàn</em>, không phải khoá mà đội không mở được. Ai có quyền ghi NetworkPolicy trong namespace thì mở lại được cho chính namespace đó (không thể mở sang namespace khác — policy chỉ chọn pod trong namespace của nó; nhưng cửa vào của <em>chính họ</em> thì mở được). Khi viết yêu cầu bảo mật cho khách hàng, đừng hứa "đội dev không thể mở mạng" nếu họ đang giữ vai <code>edit</code>; hãy hứa đúng điều đạt được ("mở mạng để lại dấu vết trong Git và audit log").</p></div>

<h3>8. Các lớp chạy cùng lúc: một lệnh tạo pod đi qua những gì, và cái gì VẪN lọt</h3>
<p>Khi một dev trong <code>team-web</code> gõ <code>kubectl apply -f deployment.yaml</code>, các mảnh của bộ khởi tạo chặn ở <em>những thời điểm khác nhau</em>. Phân biệt được "ai chặn ở đâu" là kỹ năng gỡ lỗi số một của người quản trị cụm dùng chung:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">chứng chỉ/token nói "tôi là an, nhóm team-web-devs"</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">RBAC</span><span class="lz-d">RoleBinding trong <code>team-web</code> cho phép <code>create deployments</code>? Không ⇒ <em>Forbidden</em> (câu "cannot create resource")</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Admission: LimitRange, Pod Security…</span><span class="lz-d">điền request/limit mặc định; kiểm nhãn Pod Security (vi phạm <code>enforce</code> ⇒ từ chối pod)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Admission: ResourceQuota (cuối chuỗi)</span><span class="lz-d">cộng mức dùng; vượt Hard ⇒ <em>exceeded quota</em></span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi vào etcd, scheduler xếp pod vào node</span><span class="lz-d">hết chỗ thì pod <em>Pending</em> (không phải lỗi từ chối)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Kubelet chạy, CNI áp NetworkPolicy</span><span class="lz-d">lúc chạy mới gặp mạng: kết nối bị bỏ ⇒ <em>timeout</em></span></div>
</div>
<table><thead><tr><th>Việc xấu</th><th>Lớp chặn</th><th>Dấu hiệu bạn thấy</th></tr></thead><tbody>
<tr><td>đọc Secret của đội khác</td><td>RBAC (bước 2)</td><td>Forbidden ngay khi gõ lệnh</td></tr>
<tr><td>tạo 100 pod</td><td>ResourceQuota (bước 4)</td><td>lỗi <em>exceeded quota</em> — Deployment được tạo nhưng ReplicaSet không tạo đủ pod (8.1)</td></tr>
<tr><td>pod xin 64Gi bộ nhớ</td><td>LimitRange <code>max</code> (bước 3)</td><td>403 "is forbidden: maximum memory usage per Container is …" (8.2)</td></tr>
<tr><td>pod <code>privileged</code> hoặc gắn <code>hostPath</code></td><td>Pod Security <code>enforce</code> (bước 3)</td><td>pod bị từ chối, thông báo có chữ <em>violates PodSecurity</em>; Deployment thì vẫn tạo được, pod con mới bị từ chối</td></tr>
<tr><td>sửa quota của chính mình</td><td>RBAC (bước 2)</td><td>Forbidden — vai <code>edit</code> không ghi được ResourceQuota</td></tr>
<tr><td>gọi vào database của đội khác</td><td>NetworkPolicy (bước 6)</td><td>treo rồi timeout — không có lỗi nào từ apiserver</td></tr>
</tbody></table>
<p>Còn <strong>những thứ lọt qua</strong> bộ khởi tạo này — người dùng chung cụm phải nói thẳng với khách hàng/sếp, không giấu:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Nhân hệ điều hành chung</span><span class="v">container là tiến trình trên cùng một nhân; một lỗ hổng thoát container ở một pod chạm tới node (và cả pod của đội khác trên node đó). Giảm bằng Pod Security + node riêng; xoá hẳn bằng sandbox/VM</span></div>
  <div class="kv"><span class="k">Đĩa, băng thông mạng, I/O</span><span class="v">quota CPU/bộ nhớ không che; trang multi-tenancy nói quota không bảo vệ lưu lượng mạng</span></div>
  <div class="kv"><span class="k">apiserver và etcd dùng chung</span><span class="v">quota <em>số đối tượng</em> giới hạn mức phình; API Priority and Fairness quản lý tranh chấp gọi API</span></div>
  <div class="kv"><span class="k">Đối tượng cấp cụm</span><span class="v">hai đội cần hai phiên bản của cùng một CRD, hoặc một webhook admission hỏng — ảnh hưởng mọi namespace; namespace không giúp được gì</span></div>
  <div class="kv"><span class="k">Tra DNS xuyên namespace</span><span class="v">bộ khởi tạo cho phép egress DNS nên pod vẫn <em>tra</em> được tên Service của đội khác (nhưng không <em>nối</em> được nếu policy chặn)</span></div>
</div>
<h3>9. Góc kẻ xấu và sự cố thật: khi tầng dùng chung hỏng, cả toà nhà cùng chịu</h3>
<p><strong>Kẻ xấu ở trong nhà.</strong> Kịch bản thực tế nhất trong cụm dùng chung không phải hacker từ ngoài, mà là <em>một kubeconfig của một dev bị lộ</em> (laptop mất, token dán nhầm vào chat) hoặc một dev tò mò. Kẻ nắm được danh tính nhóm <code>team-web-devs</code> có vai <code>edit</code> trong <code>team-web</code> — theo mục 7 là đủ để đọc mọi Secret ở đó, chạy pod dưới danh nghĩa mọi ServiceAccount của namespace và mở NetworkPolicy. Hàng rào mà bộ khởi tạo dựng nên làm đúng một việc: <em>giữ thiệt hại trong namespace đó</em> — không đọc được Secret của <code>team-iot</code> (RBAC), không phình quá quota (nên không rút cạn cụm), không chạy được pod đặc quyền để thoát ra node (Pod Security). Đó là lý do nguyên tắc quyền tối thiểu của trang multi-tenancy được đặt lên hàng đầu: <em>"nếu các đội đọc/sửa được tài nguyên của nhau, họ có thể đổi hoặc tắt mọi chính sách khác"</em>.</p>
<p><strong>Khi cái hỏng là tầng dùng chung.</strong> Trang multi-tenancy nêu một nhược điểm của mô hình namespace: nó không áp cho các đối tượng cấp cụm như CRD, StorageClass và webhook. Hãy lấy <strong>webhook admission</strong> (một dịch vụ bên ngoài apiserver được gọi để duyệt/sửa yêu cầu): theo tài liệu, mặc định <code>failurePolicy</code> của webhook là <code>Fail</code> — nếu apiserver gọi webhook mà lỗi hay không trả lời, <em>yêu cầu bị từ chối</em>. Nếu webhook áp cho pod ở mọi namespace và dịch vụ của nó chết, thì <em>không đội nào tạo được pod</em> — một đội dùng chung nhưng số phận chung. Cách phòng theo tài liệu: chỉ định <code>namespaceSelector</code> để loại các namespace hệ thống và chính namespace của webhook, đặt thời gian chờ ngắn, chạy nhiều bản sao, cân nhắc <code>Ignore</code> cho chính sách không sống còn — hoặc dùng ValidatingAdmissionPolicy (biểu thức CEL chạy ngay trong apiserver, không có dịch vụ ngoài để chết; học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</p>
<p><strong>Sự cố thật có tên.</strong> Danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (Kubernetes Failure Stories) ghi lại nhiều vụ mà nguyên nhân nằm ở tầng chung chứ không ở ứng dụng của một đội. Hai vụ khoá này đã kiểm: <strong>Reddit "Pi-Day" ngày 14/03/2023</strong> khi nâng cụm 1.23→1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình Calico chọn nhầm node; và <strong>Datadog ngày 08/03/2023</strong> — một bản vá systemd làm ảnh hưởng route do Cilium quản lý. Bạn không cần thuộc chi tiết; điều cần mang đi là <em>hình dạng</em> của sự cố: thay đổi ở nâng cấp, mạng, node là thay đổi mà <strong>không namespace nào cứu được</strong>, vì mọi đội đứng trên cùng nền đó. Đọc nguyên bài gốc từ liên kết trong k8s.af để lấy sự kiện chính xác.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Các vụ Reddit 14/03/2023 và Datadog 08/03/2023 nằm trong danh mục; mỗi mục dẫn về bài gốc của chính công ty.</span></span>
</a>

<h3>10. Khi nào nên tách cụm: bốn câu hỏi quyết định</h3>
<p>Quay lại cái thang ở mục 2. Quyết định "thôi dùng chung" hiếm khi do một lý do kỹ thuật duy nhất; nó thường là một trong bốn câu hỏi dưới đây trả lời "có":</p>
<table><thead><tr><th>Câu hỏi</th><th>Nếu "có" thì…</th><th>Cơ sở</th></tr></thead><tbody>
<tr><td>1. Các bên có <em>không tin nhau</em> — hoặc có chạy mã mà bạn không kiểm soát?</td><td>namespace không đủ: cần sandbox (VM/nhân user-space), node riêng, hoặc cụm riêng</td><td>trang multi-tenancy: containers dùng chung nhân; sandbox khuyến nghị khi chạy mã không tin cậy</td></tr>
<tr><td>2. Có đội cần <em>phiên bản Kubernetes, CRD hoặc webhook</em> khác đội khác?</td><td>đối tượng cấp cụm không thuộc namespace ⇒ xung đột; cần control plane ảo hoặc cụm riêng</td><td>trang multi-tenancy: namespace không áp cho CRD, StorageClass, webhook</td></tr>
<tr><td>3. Có <em>quy định pháp lý hoặc hợp đồng</em> cấm chung hạ tầng (dữ liệu khách hàng, ngân hàng)?</td><td>cụm riêng, có khi cả phần cứng riêng — quyết định ở mức hợp đồng chứ không ở mức kỹ thuật</td><td>trang multi-tenancy: ở cực đoan có thể cần cụm (kể cả phần cứng) riêng cho từng bên</td></tr>
<tr><td>4. <em>Một lần nâng cấp, một sự cố tầng chung</em> có làm sập thứ quan trọng hơn mức bạn chịu được?</td><td>tách theo mức quan trọng (ví dụ production riêng, thử nghiệm riêng) để mỗi cụm có lịch nâng cấp và "vùng nổ" riêng</td><td>lập luận của khoá: mỗi bản minor chỉ được vá khoảng một năm nên mọi đội trên cụm chung phải đi cùng nhịp nâng cấp (3.1)</td></tr>
</tbody></table>
<p>Mặt kia của cân: <strong>mỗi cụm thêm là nhân đôi việc của chương 2–5</strong> — dựng bằng kubeadm, nâng cấp từng bản minor, sao lưu và diễn tập khôi phục etcd, gia hạn chứng chỉ, cảnh báo hết hạn. Trang multi-tenancy ghi rằng với cụm managed (do nhà cung cấp đám mây vận hành) gánh nặng này nhẹ phần nào vì nhà cung cấp lo một phần; còn với cụm tự dựng tại chỗ thì chi phí này là có thật và lớn. Nếu cả bốn câu trả lời là "không" (vài đội trong cùng công ty, tin nhau, cùng nhịp phát hành), <em>đừng tách</em> — bạn sẽ trả giá vận hành để mua một mức cô lập mà bạn chưa cần. Con đường giữa (node riêng bằng taint — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>; hoặc tách đúng một cụm riêng cho phần nhạy cảm nhất) thường rẻ hơn tách hết.</p>
<div class="callout ok"><p><strong>Còn "control plane ảo cho mỗi bên thuê"</strong> (bậc 4 ở mục 2): trang multi-tenancy mô tả đó là mô hình mỗi bên có API server, controller manager và etcd riêng, còn node dùng chung — giải quyết xung đột đối tượng cấp cụm với chi phí vận hành cao hơn. Bài này không dạy cách dựng; nó chỉ để bạn biết bậc đó tồn tại khi nghe ai đó nói "mỗi đội một cụm ảo".</p></div>

<h3>11. Với cuongthai.com (một VPS + Compose, không có cụm): việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chỉ có <em>một "đội"</em> — bạn. Không có bên thuê nào khác, nên không có chuyện hai đội phá nhau; mọi thứ (Next.js, Express, PostgreSQL, Redis) cùng chạy trên một VPS 6 GB RAM qua Docker Compose và <em>ranh giới duy nhất</em> là ranh giới của container. Vậy bộ khởi tạo namespace ở bài này <strong>chưa cần</strong> cho cuongthai.com — dùng nó ở đó là mua hàng rào cho một người ở một mình.</p>
<p>Nhưng bài học về <em>tầng dùng chung</em> thì cuongthai.com đã trả giá thật. Build ảnh Docker ngay trên VPS từng bị hệ điều hành giết vì hết RAM (exit 137) khi build song song, và cache build từng phình 7,6 GB <em>trên chính đĩa chứa PostgreSQL</em>; một lần deploy khác chết giữa chừng vì <code>no space left on device</code> khi đĩa chỉ còn 1,8 GB. Đó chính là <strong>"hàng xóm ồn"</strong> (noisy neighbor — một việc ăn hết tài nguyên dùng chung của việc khác): việc build và PostgreSQL chia chung RAM và đĩa mà không có ai đặt hạn mức giữa chúng. Cách bạn xử lý — dời việc build sang máy nhà (giống "node riêng" cho việc nặng) và chạy job dọn đĩa theo lịch hằng tuần (giống một hạn mức thủ công) — là phiên bản dựng tay của đúng tư duy quota + node riêng. Tương tự, trần token theo người/ngày và trần tiền theo ngày của tính năng AI là <em>quota ở tầng ứng dụng</em>; và "hộp cát" lưu trữ + email khi không phải production (sau vụ 10/10/2026 rác test lên bucket production) là một ranh giới môi trường bằng cấu hình — thứ mà một namespace riêng cho môi trường thử nghiệm, kèm Secret riêng, cho bạn gần như miễn phí.</p>
<p><strong>Khi nào mới đáng dùng cơ chế này?</strong> Khi có <em>từ hai đội trở lên tự triển khai độc lập</em> lên cùng hạ tầng (ví dụ nhóm dự án khách hàng và nhóm nội bộ cùng dùng một cụm), khi nhịp phát hành của họ khác nhau, và khi hậu quả của một bên phá bên kia lớn hơn chi phí dựng bộ khởi tạo. Một người, một VPS, một Compose: giữ nguyên là lựa chọn đúng.</p>

<h3>12. Ở công ty làm thế nào — và tuần đầu của intern DevOps</h3>
<p>Ở nơi tự host Kubernetes cho nhiều nhóm (khách hàng doanh nghiệp, ngân hàng, viễn thông — nói định tính), mô hình hay gặp là <strong>đội nền tảng</strong> (platform team) vận hành cụm và "bán" namespace cho các đội ứng dụng. Cách làm quy về mấy nếp, trùng với chuỗi ở mục 3:</p>
<ul>
<li><strong>Bộ khởi tạo nằm trong Git</strong>, mỗi đội một thư mục overlay; thêm đội = mở pull request; bộ kiểm trong pipeline đánh đỏ khi thiếu quota, LimitRange, default-deny, nhóm hợp lệ.</li>
<li><strong>Nhóm đến từ nhà cung cấp danh tính của công ty</strong>, không phải danh sách người gõ tay trong YAML; người nghỉ việc mất quyền ở một chỗ.</li>
<li><strong>cluster-admin chỉ vài người</strong> trong đội nền tảng, có lối vào khẩn cấp được ghi lại (bài 5.4); đội ứng dụng không bao giờ cần nó.</li>
<li><strong>Quota được xem lại định kỳ</strong> theo số đo thật (8.1, 8.2), nhãn <code>team</code> trên namespace để tính chi phí; thay đổi quota đi qua change request như mọi thay đổi chạm cụm.</li>
<li><strong>Có bài kiểm mạng sau mỗi lần đổi CNI hoặc nâng cấp</strong>: chạy lại đúng các phép thử như mục 5 (đội A gọi đội B phải bị chặn; DNS phải qua). Giống smoke-test sau deploy của cuongthai.com, chỉ khác là nó kiểm <em>hàng rào</em> chứ không kiểm tính năng.</li>
<li><strong>Cụm managed (EKS/GKE/AKS)</strong>: nhà cung cấp lo control plane, nhưng bộ khởi tạo, quota, NetworkPolicy và việc ánh xạ danh tính của công ty sang nhóm Kubernetes vẫn là việc của đội bạn. Hãy đọc tài liệu của nhà cung cấp xem NetworkPolicy được thực thi bằng gì và bật thế nào — đừng giả định.</li>
</ul>
<div class="callout warn"><p><strong>Kit này chưa mở: egress ra ngoài, tới apiserver, và ingress từ <code>monitoring</code>.</strong> Vì <code>default-deny-all</code> chặn cả hai chiều và bộ kit chỉ mở DNS, cùng namespace và ingress controller, nên ngay sau khi áp kit: pod <em>không</em> ra được Internet, không nối được DB/dịch vụ nằm ngoài cụm, không gọi được kube-apiserver (operator, CI runner, bất cứ thứ gì dùng client-go), và Prometheus ở namespace <code>monitoring</code> không scrape được vào pod của đội. Đây là loại ticket phổ biến nhất sau khi áp kit — triệu chứng là timeout, không phải lỗi từ chối. Mỗi đường cần mở bằng <em>một NetworkPolicy riêng, hẹp</em>: chỉ định đúng pod, đúng một <code>ipBlock</code> hoặc namespace, đúng cổng. Hai ví dụ trong <code>egress-mo-them.yaml</code> (đi ra DB ngoài cụm <code>10.20.30.40:5432</code>; đi vào từ Prometheus ở <code>monitoring</code> cổng 8080):</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress-to-external-db
  namespace: team-web
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 10.20.30.40/32
      ports:
        - protocol: TCP
          port: 5432
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-scrape-from-monitoring
  namespace: team-web
spec:
  podSelector: {}
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: monitoring
          podSelector:
            matchLabels:
              app.kubernetes.io/name: prometheus
      ports:
        - protocol: TCP
          port: 8080</code></pre>
<div class="out">team-web/api-egress-to-external-db: Egress · pod {"app":"api"} · ipBlock 10.20.30.40/32 · cổng TCP/5432
team-web/allow-scrape-from-monitoring: Ingress · pod {} · namespace monitoring · cổng TCP/8080
số policy: 2 · mỗi policy mở đúng 1+1 đường</div>
<p>Tới apiserver làm tương tự: lấy địa chỉ bằng <code>kubectl get endpointslices -n default -l kubernetes.io/service-name=kubernetes</code> rồi mở một <code>ipBlock</code> /32 cổng 6443 cho đúng pod cần (hãy kiểm lại trên CNI của bạn, vì một số CNI cho viết policy theo tên dịch vụ riêng). <strong>Nguyên tắc:</strong> không ai gỡ <code>default-deny-all</code> hay thêm <code>0.0.0.0/0</code> cho nhanh; mọi đường mở thêm đi qua pull request vào overlay của đội, có người của đội nền tảng duyệt, kèm lý do ghi trong mô tả.</p></div>
<p><strong>Intern DevOps tuần đầu sẽ gặp bài này thế nào?</strong> Hiếm khi bạn <em>thiết kế</em> bộ khởi tạo; nhiều khả năng bạn nhận ticket kiểu "dev đội X không tạo được Deployment" hoặc "pod gọi database bị treo". Kỹ năng cần là <em>đọc triệu chứng để biết tầng nào chặn</em>. Bảng này đáng để bạn chép vào sổ tay:</p>
<table><thead><tr><th>Triệu chứng</th><th>Tầng nghi ngờ</th><th>Lệnh kiểm đầu tiên (loại 2 — gõ trên cụm của bạn)</th></tr></thead><tbody>
<tr><td><em>Forbidden … cannot create resource …</em></td><td>RBAC</td><td><code>kubectl auth can-i create deployments -n team-web --as an --as-group team-web-devs</code></td></tr>
<tr><td><em>exceeded quota</em> hoặc <em>must specify</em></td><td>ResourceQuota / LimitRange</td><td><code>kubectl describe resourcequota -n team-web</code></td></tr>
<tr><td><em>violates PodSecurity "baseline:…"</em></td><td>Pod Security</td><td><code>kubectl get ns team-web --show-labels</code></td></tr>
<tr><td>pod gọi pod: treo rồi timeout</td><td>NetworkPolicy — <em>cả hai phía</em></td><td><code>kubectl get networkpolicy -n team-web</code> · <code>kubectl get pods --show-labels</code></td></tr>
<tr><td>không phân giải được tên</td><td>thiếu egress DNS</td><td><code>kubectl get networkpolicy allow-dns-egress -n team-web -o yaml</code></td></tr>
<tr><td>pod <em>Pending</em>, không có lỗi từ chối</td><td>scheduler: không đủ chỗ, taint (7.x)</td><td><code>kubectl describe pod &lt;tên&gt; -n team-web</code></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Các lệnh trong bảng chỉ kiểm tra, không sửa gì. <code>kubectl auth can-i … --as … --as-group …</code> cần quyền <em>đóng vai</em> (impersonate) — người quản trị có; dev thường thì không. Kết quả cần thấy: <code>can-i</code> in <code>yes</code> hoặc <code>no</code>; <code>get ns --show-labels</code> in cột LABELS có <code>pod-security.kubernetes.io/enforce=baseline</code>; <code>describe resourcequota</code> in bảng Used/Hard. <strong>Đạt khi:</strong> với mỗi triệu chứng bạn nói được lệnh đầu tiên và vì sao.</p></div>

<h3>13. Tác vụ kiểu đề thi CKA (bài tập luyện — không phải đề thật)</h3>
<div class="callout warn"><p><strong>Đề luyện — gợi ý 10 phút.</strong> Trên cụm của bạn: (a) tạo namespace <code>team-pay</code>; (b) trong đó, ResourceQuota <code>pay-quota</code> cho tối đa 6 pod và tổng <code>requests.cpu</code> là 1; (c) gắn nhóm <code>team-pay-devs</code> với vai <code>edit</code> trong namespace đó; (d) chặn mọi lưu lượng vào/ra của mọi pod trong <code>team-pay</code>, rồi cho phép riêng egress tới DNS của cụm (UDP và TCP 53); (e) chứng minh: pod trong <code>team-pay</code> vẫn tra được DNS nhưng không gọi được database của <code>team-web</code>.</p></div>
<p><strong>Lời giải — các lệnh <em>imperative</em></strong> (lệnh tạo trực tiếp, nhanh hơn viết YAML trong phòng thi). Ba lệnh đầu sinh YAML ngoại tuyến bằng kubectl client thật (<code>--dry-run=client -o yaml</code>); NetworkPolicy <em>không có lệnh <code>create</code></em> nên viết tay (trong phòng thi: chép từ trang tài liệu rồi sửa). Kết quả sinh tệp đã chạy thật ở máy soạn:</p>
<pre><code class="language-bash">kubectl create namespace team-pay
kubectl create quota pay-quota --hard=pods=6,requests.cpu=1 -n team-pay
kubectl create rolebinding pay-devs-edit --clusterrole=edit --group=team-pay-devs -n team-pay
kubectl apply -f netpol.yaml        # default-deny-all + allow-dns-egress (xem tệp de-luyen-netpol.yaml)
# kiểm:
kubectl auth can-i create deployments -n team-pay --as an --as-group team-pay-devs
kubectl auth can-i update resourcequotas -n team-pay --as an --as-group team-pay-devs</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-all
  namespace: team-pay
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: team-pay
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }</code></pre>
<div class="out">--- de-luyen-ns.yaml: 1 tài liệu
--- de-luyen-quota.yaml: 1 tài liệu
--- de-luyen-rolebinding.yaml: 1 tài liệu
--- de-luyen-netpol.yaml: 2 tài liệu</div>
<p>Phần kiểm (e) bằng <strong>mô phỏng</strong> đọc chính các tệp <code>de-luyen-*.yaml</code> (không phải kubectl): nó chấm bốn yêu cầu của đề và chạy ba phép thử kết nối từ pod <code>pay-api-0</code> của <code>team-pay</code>:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/services-networking/network-policies/
  đọc được: Namespace/team-pay
  đọc được: ResourceQuota/pay-quota
  đọc được: RoleBinding/pay-devs-edit
  đọc được: NetworkPolicy/default-deny-all
  đọc được: NetworkPolicy/allow-dns-egress

--- yêu cầu của đề (chỉ các mục đề đòi; checklist của khoá còn nhiều mục khác):
  quota có requests.cpu:     ĐẠT  (pods=6)
  RoleBinding cho nhóm:      ĐẠT
  chặn mặc định hai chiều:   ĐẠT
  egress tới DNS:            ĐẠT

--- phép thử kết nối từ team-pay/pay-api-0:
  tới CoreDNS (53/UDP)     QUA
  tới CoreDNS (53/TCP)     QUA
  tới db của team-web      CHẶN</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Trên cụm thật: <code>kubectl create namespace</code>, <code>create quota</code> và <code>create rolebinding</code> in dòng <code>… created</code>; <code>kubectl get networkpolicy -n team-pay</code> liệt kê hai policy; <code>auth can-i create deployments …</code> in <code>yes</code> còn <code>auth can-i update resourcequotas …</code> in <code>no</code>. <strong>Đạt khi:</strong> đúng ba kết quả đó, và (khi CNI thực thi policy) pod thử trong <code>team-pay</code> tra được tên nhưng treo khi gọi database của <code>team-web</code>. Mẹo thi: <code>kubectl create quota -h</code> in sẵn ví dụ cờ <code>--hard</code>; luôn thêm <code>-n team-pay</code> hoặc đổi namespace mặc định của context trước.</p></div>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Namespace có cô lập mạng giữa các đội không?"</strong> Trả lời mẫu: <em>không</em> — namespace chỉ là phạm vi cho tên, RBAC, quota và NetworkPolicy; mặc định mọi pod nói chuyện được với mọi pod, kể cả khác namespace. Muốn cô lập mạng phải có NetworkPolicy chặn mặc định <em>và</em> CNI thực thi nó (Calico, Cilium). <strong>Đào sâu: "Vì sao tôi tạo NetworkPolicy rồi mà vẫn gọi được?"</strong> — CNI không thực thi (API vẫn nhận policy), hoặc policy chọn sai pod/namespace. <strong>Lỗi hay gặp:</strong> trả lời "có, namespace là cô lập" (nhầm cô lập tên với cô lập mạng).</p>
<p><strong>Câu 2 (fresher → 1–2 năm): "Bạn áp default-deny cả vào lẫn ra, sau đó pod báo không phân giải được tên. Vì sao, sửa thế nào?"</strong> Trả lời mẫu: tra DNS là kết nối đi ra tới CoreDNS cổng 53; default-deny egress chặn luôn nó. Thêm một NetworkPolicy cho phép egress UDP và TCP 53 tới pod <code>k8s-app=kube-dns</code> trong namespace <code>kube-system</code> (chọn bằng nhãn <code>kubernetes.io/metadata.name</code>). <strong>Đào sâu: "Vì sao cần cả TCP?"</strong> — câu trả lời DNS lớn chuyển sang TCP. <strong>Lỗi hay gặp:</strong> mở egress tới IP của CoreDNS (IP pod đổi khi pod tạo lại) thay vì chọn bằng nhãn; hoặc viết hai bộ chọn thành hai phần tử (OR) khiến mở quá rộng.</p>
<p><strong>Câu 3 (1–2 năm): "Cấp cho đội dev quyền trong namespace của họ — bạn làm thế nào, và rủi ro còn lại là gì?"</strong> Trả lời mẫu: RoleBinding trong namespace gắn <em>nhóm</em> của đội với ClusterRole <code>edit</code> (không phải ClusterRoleBinding, không gắn từng người). Rủi ro còn lại: <code>edit</code> đọc được Secret, chạy pod dưới ServiceAccount bất kỳ trong namespace, và ghi được NetworkPolicy — nên đội có thể tự mở lại mạng; xử lý bằng vai tự thiết kế, audit log hoặc chính sách admission. <strong>Đào sâu: "Vì sao RoleBinding tới ClusterRole mà quyền vẫn chỉ ở một namespace?"</strong> — phạm vi do loại binding quyết định, không do loại vai. <strong>Lỗi hay gặp:</strong> dùng ClusterRoleBinding "cho nhanh" (cấp quyền toàn cụm), hoặc gắn cho <code>system:authenticated</code>.</p>
<p><strong>Câu 4 (3+ năm): "Công ty có 15 đội muốn dùng chung hạ tầng. Bạn chọn namespace mỗi đội hay cụm riêng cho từng đội — và chọn thế nào?"</strong> Trả lời mẫu: bắt đầu từ mức tin cậy và ràng buộc, không từ sở thích. Các đội nội bộ tin nhau, cùng nhịp nâng cấp ⇒ namespace + bộ khởi tạo trong Git (quota, LimitRange, default-deny, RBAC theo nhóm, Pod Security), có thể thêm node riêng bằng taint cho đội nặng. Tách cụm khi: không tin nhau/chạy mã lạ, cần CRD hoặc phiên bản khác, có ràng buộc pháp lý, hoặc cần tách vùng nổ của nâng cấp (ví dụ production riêng). Và nêu chi phí: mỗi cụm thêm nhân đôi việc nâng cấp, sao lưu etcd, chứng chỉ. <strong>Đào sâu: "Namespace không che được những gì?"</strong> — nhân chung, đĩa/mạng, apiserver/etcd chung, đối tượng cấp cụm. <strong>Lỗi hay gặp:</strong> chọn "mỗi đội một cụm" mặc định mà không tính chi phí vận hành, hoặc chọn "một cụm to" mà không có NetworkPolicy/quota.</p>

<h3>15. Kiến thức liên quan: đi tiếp ở đâu</h3>
<ul>
<li>Quota và mặc định đã ghép ở đây: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>. Co giãn chính cụm khi tổng hạn mức vượt sức chứa: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a>.</li>
<li>Node riêng cho một đội: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a> (taint/toleration) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-3-affinity">7.3</a> (affinity). Chính sách admission để chốt các lỗ hở: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</li>
<li>Gỡ lỗi mạng khi policy làm pod mất kết nối: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4</a>; CoreDNS và DNS xuyên namespace: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>.</li>
<li>Khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (đang soạn): NetworkPolicy cô lập thật, Pod Security, RBAC sâu. Khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn): NetworkPolicy và Pod Security ở góc nhìn người dùng cụm. Khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>: đo mức dùng thật để chọn quota.</li>
</ul>
<div class="note-ct"><p><strong>Dự án LabFlow — Mốc 8.</strong> Chương 8 dựng "namespace chuẩn cho hai đội". 8.1 cho bạn quota, 8.2 cho LimitRange; bài này ghép nốt ba mảnh còn lại — NetworkPolicy chặn mặc định (kèm DNS, cùng namespace, từ ingress), RoleBinding theo nhóm và nhãn Pod Security — thành <em>một thư mục Kustomize</em> <code>kit/base</code> + hai overlay <code>team-web</code>, <code>team-iot</code>. Khi làm <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">Lab chương 8</a>, bạn nộp: thư mục kit trong Git, kết quả <code>kubectl get</code> tám đối tượng của mỗi namespace, và kết quả ba phép thử mạng ở mục 5 (một qua, hai bị chặn). Tiêu chí Đạt: bộ kiểm ở mục 4 báo 7/7 cho cả hai đội.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm của bạn, áp hai overlay như mục 4 và đếm đối tượng mỗi namespace; đọc nhóm trong <code>kubectl get rolebinding devs-edit -n team-web -o yaml</code>.</li>
<li><strong>Dự đoán trước, rồi chạy:</strong> mở <code>cross-ingest-and.yaml</code>, <code>cross-ingest-or.yaml</code>, <code>cross-egress-api.yaml</code>; ghi giấy kết quả (qua/chặn) của 4 phép thử trong ba tình huống của <code>05-lien-doi.mjs</code>. Sau đó chạy <code>node chay/cka-8-3-da-nguoi-thue/05-lien-doi.mjs</code> và đối chiếu — chỗ sai là chỗ bạn chưa nắm quy tắc 3 hoặc 4 của mục 5.</li>
<li>Chạy <code>node chay/cka-8-3-da-nguoi-thue/03-lint-bo-khoi-tao.mjs</code> rồi bỏ một tệp khỏi <code>kit/base/kustomization.yaml</code> (ví dụ <code>netpol-allow-dns.yaml</code>) và chạy lại: mục nào chuyển sang THIẾU?</li>
<li>Làm ba lệnh kiểm ở cuối mục 5 trên cụm của bạn và ghi kết quả thật của ba lệnh <code>wget</code>/<code>nslookup</code>. Nếu bị chặn không xảy ra, nêu giả thuyết về CNI và cách kiểm.</li>
<li>Chạy <code>06-rbac-va-network-policy.mjs</code>; rồi viết 3–4 câu cho một đội giả định của bạn: chọn cách 1, 2 hay 3 ở mục 7 để xử lý chỗ hở NetworkPolicy, và vì sao.</li>
</ol><p><strong>Đạt khi:</strong> bạn đoán đúng ít nhất 11/12 ô của bước 2 <em>trước</em> khi chạy, bước 3 chỉ ra đúng mục DNS, và bước 5 có lập luận nêu cả chi phí lẫn rủi ro còn lại.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Multi-tenancy (nhiều bên thuê dùng chung)</span><span class="v">nhiều đội hoặc khách hàng dùng chung một cụm; "tenant" = bên thuê</span></div>
  <div class="kv"><span class="k">Namespace (không gian tên)</span><span class="v">ngăn trong cụm gom đối tượng; phạm vi của tên, RBAC, quota và NetworkPolicy — không cô lập nhân, node, mạng mặc định</span></div>
  <div class="kv"><span class="k">Bộ khởi tạo namespace (namespace bootstrap kit)</span><span class="v">tập đối tượng tạo cùng namespace: quota, LimitRange, NetworkPolicy, RoleBinding, nhãn Pod Security</span></div>
  <div class="kv"><span class="k">NetworkPolicy (chính sách mạng)</span><span class="v">luật chỉ-cho-phép giữa pod; cộng dồn; cần cả egress nguồn và ingress đích; do CNI thực thi</span></div>
  <div class="kv"><span class="k">Default-deny (chặn mặc định)</span><span class="v">policy chọn mọi pod, ghi hướng trong policyTypes, không có luật — đóng hết cửa rồi mở từng đường</span></div>
  <div class="kv"><span class="k">Pod Security Admission (kiểm duyệt an toàn pod)</span><span class="v">nhãn trên namespace chọn mức privileged/baseline/restricted và chế độ enforce/audit/warn</span></div>
  <div class="kv"><span class="k">Noisy neighbor (hàng xóm ồn)</span><span class="v">một bên dùng chung ăn tài nguyên làm chậm bên khác — quota chặn CPU/bộ nhớ nhưng không chặn hết mọi kiểu</span></div>
  <div class="kv"><span class="k">Blast radius (vùng nổ)</span><span class="v">phạm vi bị ảnh hưởng khi một thay đổi hay sự cố xảy ra — cụm dùng chung thì to hơn</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Namespace là hàng rào mềm: cô lập tên, RBAC, quota, NetworkPolicy — không cô lập nhân, node, mạng mặc định, apiserver/etcd và đối tượng cấp cụm.</li>
<li>Đừng bao giờ giao namespace trần: một bộ khởi tạo duy nhất (namespace + Pod Security, quota, LimitRange, default-deny + DNS + đường hợp lệ, RoleBinding theo nhóm) dựng từ Git bằng Kustomize, có bộ kiểm trong pipeline.</li>
<li>NetworkPolicy: không cô lập là mở hết; bị chọn là cô lập theo hướng; các policy cộng dồn; cần cả hai phía; chỉ có tác dụng khi CNI thực thi — và chặn egress là chặn luôn DNS.</li>
<li>Một dấu gạch đầu dòng đổi AND thành OR; <code>namespaceSelector: {}</code> là mọi namespace — chọn đích bằng nhãn cụ thể và đọc lại bằng <code>kubectl describe</code>.</li>
<li>RoleBinding nhóm → <code>edit</code> giữ quyền trong namespace nhưng <code>edit</code> đọc Secret, đóng vai ServiceAccount và ghi NetworkPolicy; xử lý bằng vai tự thiết kế, audit hoặc chính sách admission.</li>
<li>Tách cụm khi không tin nhau, cần CRD/phiên bản khác, có ràng buộc pháp lý hoặc cần tách vùng nổ; nếu cả bốn câu là "không" thì namespace + bộ khởi tạo là đủ — và với cuongthai.com một VPS + Compose vẫn là đúng.</li>
</ul>
<p>📌 Đọc thêm (tài liệu chính thức):</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Multi-tenancy — kubernetes.io</span><span class="lc-sub">Trang gốc của cả bài: hai kiểu dùng chung, thang cô lập, quota, mạng, node riêng, control plane ảo.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">Năm quy tắc cô lập, ví dụ default-deny, AND/OR của from/to, nhãn kubernetes.io/metadata.name.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-admission/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Pod Security Admission</span><span class="lc-sub">Ba chế độ, ba mức và các nhãn namespace dùng trong bộ khởi tạo.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Bảng vai dùng-ngay <code>admin</code>/<code>edit</code>/<code>view</code> và những gì mỗi vai KHÔNG cho.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Declarative Management with Kustomize</span><span class="lc-sub">Cách ghép base + overlay, namespace, patch — nền cho bộ khởi tạo.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control</span><span class="lc-sub">Webhook, failurePolicy mặc định Fail và vì sao một webhook chết làm cả cụm không tạo được pod.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Sự cố thật của nhiều công ty: nhiều vụ do tầng dùng chung (nâng cấp, mạng, node).</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài trước: 8.2 — LimitRange</span><span class="lc-sub">Mảnh mặc định và cận min/max đã ghép vào bộ khởi tạo.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp: 8.4 — Co giãn chính cái cụm</span><span class="lc-sub">Khi tổng hạn mức các đội vượt sức chứa: thêm node, metrics-server, VPA.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Scaling the cluster itself: Cluster Autoscaler, Karpenter, metrics-server and VPA|||8.4 — Co giãn chính cái cụm: Cluster Autoscaler, Karpenter, metrics-server và VPA",
      slug: "cka-8-4-co-gian-cum",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba tầng co giãn (HPA, VPA, node): cài và kiểm metrics-server, vì sao HPA hiện unknown, Cluster Autoscaler thêm/bớt node khi nào (và vì sao Pending mà không thêm), pod giữ chỗ, Karpenter khác gì, VPA ở chế độ đề xuất — kèm mô phỏng chạy thật, lệnh cho cụm kind, đề luyện kiểu CKA và câu hỏi phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Scaling resources</span>
<h2>Scaling has three layers — the number of pods, the size of pods, the number of nodes — and they only work when metrics-server has data, every pod has a request, and something is allowed to add machines when pods are Pending</h2>
<p class="lead">In 8.1–8.3 you split the cluster between teams. This lesson asks the next question: <em>"when load grows, who adds pods, who adds machines, and who tunes the request sizes — without you staying up at night?"</em> By the end you can install and check <strong>metrics-server</strong>, read why an HPA shows <code>&lt;unknown&gt;</code>, predict whether Cluster Autoscaler will add a node (and why a Pending pod may <em>not</em> add one), explain how <strong>Karpenter</strong> differs from Cluster Autoscaler, and run <strong>VPA</strong> in recommendation-only mode without breaking HPA.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-8-4-co-gian-cum/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-8-4-co-gian-cum/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap: HPA is already known — this lesson stands on its shoulders</h3>
<div class="callout ok"><p>↪ Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: a <em>request</em> is the "reservation" a pod makes on a node — the scheduler and quotas count requests, not real usage. Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — How the scheduler decides</a>: a pod that finds no node fitting its request stays Pending with a <code>FailedScheduling</code> event. Learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4 — PriorityClass and preemption</a>: a higher-priority pod may evict a lower-priority one. These three pieces are the foundation of the whole lesson.</p></div>
<p><strong>HPA</strong> (Horizontal Pod Autoscaler — the <em>horizontal</em> autoscaler: adds or removes pod replicas) will be taught in depth in the <a href="/courses/kubernetes">Kubernetes</a> course, lesson <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 HPA</a> (still being written). So this lesson is self-contained: section 3 recalls the formula well enough to compute by hand and run a simulation; the rest is the <em>administrator's</em> side — where the numbers come from, where machines come from, and what the right request size is. General reading on autoscaling principles: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Operating large systems 2.3</a>.</p>

<h3>2. The big picture: a restaurant getting busier — three ways to "scale"</h3>
<p>Everyday picture: a restaurant filling up. You do three things. <strong>Call in more waiters</strong> (add pod replicas — HPA). <strong>Change the table size to fit each party</strong> (edit the pod's request — VPA, Vertical Pod Autoscaler = the <em>vertical</em> autoscaler). <strong>Rent more floor space when the room is full</strong> (add nodes — Cluster Autoscaler or Karpenter). The three form a chain: call in more waiters but the room is full and the new waiters just "stand outside the door" — that is exactly a Pending pod.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — number of nodes</span><span class="lz-v">Cluster Autoscaler / Karpenter: add machines when pods are Pending for lack of room, remove them when idle</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — pod size</span><span class="lz-v">VPA: recommends (or sets) CPU/RAM requests to match real usage</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — number of pods</span><span class="lz-v">HPA: changes the replica count based on CPU/RAM or other metrics</span></div>
  <div class="lz-layer"><span class="lz-k">Foundation — data</span><span class="lz-v">metrics-server: collects CPU/RAM from kubelets, serves <code>kubectl top</code>, HPA, VPA</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Load rises</span><span class="lz-d">Pod CPU goes above the target</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">metrics-server</span><span class="lz-d">Collects data from kubelets, by default about every 15 seconds</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">HPA adds replicas</span><span class="lz-d">The Deployment gets new pods</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pods go Pending</span><span class="lz-d">No room by requests ⇒ <code>FailedScheduling</code></span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">A node is added</span><span class="lz-d">Cluster Autoscaler/Karpenter sees Pending and brings up a machine</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Pods run</span><span class="lz-d">The scheduler places the Pending pods on the new node</span></div>
</div>
<p>Each link reads only the <em>signal of the previous link</em>. HPA does not know whether machines exist; Cluster Autoscaler does not know why the pod exists. Understanding this explains why "autoscaling is on but it is still slow": <strong>most incidents sit at the joint between two links</strong> (missing data, missing requests, Pending for a reason other than lack of room).</p>

<h3>3. HPA in five lines, and a simulation to compute by hand</h3>
<p>The formula from the docs: <code>desiredReplicas = ceil[currentReplicas × (currentMetricValue / desiredMetricValue)]</code>. For CPU of type <code>Utilization</code>, "usage" is measured <strong>as a percentage of the request</strong> — so a pod with <em>no CPU request</em> gives HPA no denominator and it does nothing for that metric. There is a default <strong>tolerance</strong> of 10% (flag <code>--horizontal-pod-autoscaler-tolerance</code> on kube-controller-manager): a ratio within 0.9–1.1 keeps the count steady to avoid flapping. The default sync period is 15 seconds. When scaling <em>down</em>, HPA waits for the <strong>stabilization window</strong> (default 300 seconds) and takes the highest recommendation inside it; when scaling <em>up</em> the window is 0. Here is the lesson's <code>hpa.yaml</code> (apiVersion <code>autoscaling/v2</code>):</p>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
  namespace: team-web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
    scaleUp:
      stabilizationWindowSeconds: 0</code></pre>
<p>The simulation below reads the lesson's <em>own</em> <code>hpa.yaml</code> and <code>web-deploy.yaml</code> (request <code>200m</code>), then feeds the service's total real CPU through: calm → spike → drop. It keeps the formula, the tolerance and the scale-down window; it <strong>ignores</strong> <code>behavior.policies</code>, pods that are not Ready yet and metrics-server delay.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/02-hpa.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
request/pod=200m  target=60%  min=2 max=10  cửa sổ giảm=300s  dung sai=0.1
phút  tổng_CPU  pod  util%  đề_xuất  sau_ổn_định
…
  3       240    2     60        2            2
  4      1500    2    375       10           10
  5      1500   10     75       10           10
…
  9      1500   10     75       10           10
 10       300   10     15        3           10
 11       300   10     15        3           10
 12       300   10     15        3           10
 13       300   10     15        3           10
 14       300   10     15        3           10
 15       300    3     50        3            3</div>
<p>Reading the result: at minute 4 total CPU 1500m on 2 pods (each at 375% of request) ⇒ the formula asks for 13 pods but is clamped to <code>maxReplicas: 10</code>. At minute 10 the load drops, HPA already "wants" 3 pods but the <strong>300-second window</strong> keeps 10 pods a few more minutes — that is why the cluster does not shrink the instant the load eases. Note also: at 10 pods usage is still 75% &gt; 60% — the <code>maxReplicas</code> ceiling is holding HPA back. Who set that ceiling? It is <em>your</em> decision: the ceiling is a circuit breaker against an unlimited bill (section 10).</p>

<h3>4. metrics-server: the data foundation — what it is, how to install, how to check</h3>
<p><strong>metrics-server</strong> is a Deployment in the <code>kube-system</code> namespace that asks the <strong>kubelet</strong> on each node for pod and node CPU/RAM, keeps the <em>latest values in memory</em> (by default it samples about every 15 seconds, flag <code>--metric-resolution</code> — so <code>kubectl top</code> can lag by about that much; check the default with <code>--help</code> of the version you install), and serves them through the <strong>Metrics API</strong> (group <code>metrics.k8s.io</code>, registered with kube-apiserver through the <em>aggregation layer</em> = a layer that lets the apiserver forward one API group to another service). Two main consumers: <code>kubectl top</code> and HPA (the README also names VPA). It is <strong>not</strong> a monitoring system: the README says plainly not to use it as a source for monitoring — that is Prometheus's job (course <a href="/courses/observability-monitoring">Observability</a>; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">lesson 10.5</a> covers <code>kubectl top</code> for debugging).</p>
<p>Requirements per the README (read 10 Dec 2026): kube-apiserver has the aggregation layer enabled; kubelets have Webhook authentication/authorization; kubelet certificates are signed by the cluster CA <em>or</em> you pass <code>--kubelet-insecure-tls</code> to metrics-server (the README calls this flag "for testing purposes only"); the control plane can reach the metrics-server pod, and metrics-server can reach the kubelet port (default 10250) on every node. Install with the official manifest or the Helm chart (the README points to Artifact Hub):</p>
<pre><code class="language-bash"># Install with the official manifest
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Wait until it is ready, then check the APIService and the data
kubectl -n kube-system rollout status deployment metrics-server
kubectl get apiservice v1beta1.metrics.k8s.io
kubectl top nodes
kubectl top pods -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>rollout status</code> ends with "successfully rolled out"; the APIService <code>v1beta1.metrics.k8s.io</code> shows AVAILABLE <code>True</code>; <code>kubectl top nodes</code> prints one line per node with CPU and MEMORY (you may wait about a minute after installing for numbers to appear). <strong>Done when:</strong> <code>kubectl top nodes</code> raises no "Metrics API not available" error. If the metrics-server pod is not Ready and its log shows an x509 error (kubelet certificates not signed by the cluster CA — common on kind), add the flag on a <em>test cluster</em>: <code>kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — HPA shows &lt;unknown&gt;/60% and never scales.</strong> Three classic causes, checked in order: (1) no metrics-server, so no Metrics API; (2) the pod <em>has no CPU request</em> — per the docs HPA then cannot define usage and does nothing; (3) new pods are still in their start-up period and HPA sets them aside. Fix (2) by setting <code>resources.requests.cpu</code> — or let the <code>LimitRange</code> from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> fill a default. And <code>--kubelet-insecure-tls</code> is for experiments only: on a real cluster give the kubelets certificates signed by the cluster CA.</p></div>

<h3>5. Adding nodes when pods are Pending: Cluster Autoscaler</h3>
<p><strong>Cluster Autoscaler</strong> (CA — the <em>cluster</em> autoscaler, project <code>kubernetes/autoscaler</code> sponsored by SIG Autoscaling) runs as a Deployment in the cluster and talks to the <strong>infrastructure provider</strong> (AWS, Azure, GCE… — the README lists many providers). It works with "node groups" (on AWS usually an Auto Scaling Group): each group has a fixed machine size, a lower bound and an upper bound. The core rule per the FAQ: CA grows a group when a pod <strong>cannot be scheduled for lack of resources</strong> <em>and</em> adding a node like the group's template would let that pod run. It <em>simulates</em> first: if adding a machine would still leave the pod unable to fit, CA adds nothing.</p>
<p>The simulation below reads <code>world.yaml</code> (the lesson's <em>own</em> file: two node groups, two nearly full running nodes, six Pending pods) and decides like CA. It keeps: only Pending pods are considered, each group's "template node" is tried (machine size, labels, taints), pods are packed onto new nodes, the <code>max</code> ceiling is respected. It <strong>ignores</strong>: the expander, affinity, PDBs, machine boot time, price.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/03-them-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo FAQ của Cluster Autoscaler (kubernetes/autoscaler)
--- node hiện có (còn trống theo request) ---
n1: còn 600m CPU, 4096Mi RAM
n2: còn 400m CPU, 3072Mi RAM
--- xét từng pod Pending ---
web-5: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
web-6: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
web-7: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
big-batch: to hơn node mẫu của nhóm khớp nhãn (ng-general 3.8 CPU; pod cần 6 CPU) -&gt; không thêm node
ml-train: sẽ vừa trên ng-gpu-moi-1 -&gt; thêm node
ghost: KHÔNG nhóm nào có nhãn/taint hợp -&gt; không thêm node (Pending vẫn Pending)
--- kết quả: thêm 2 node: ng-general-moi-1, ng-gpu-moi-1 ---</div>
<p>The three <code>web-*</code> pods fit on one new node. The other three <strong>stay Pending with no node added</strong>: <code>big-batch</code> asks for 6 CPU but its <code>nodeSelector: pool: general</code> matches only the <code>ng-general</code> group, whose template node has 3.8 CPU (the <code>ng-gpu</code> group has a 7.8-CPU node but a different label, so it is not considered); <code>ghost</code> demands the label <code>pool: arm64</code> which no group has. This is where beginners trip: "Pending" does not mean "short of machines". Pending because of a wrong nodeSelector, a taint without a toleration (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>), a quota (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> — the pod is <em>rejected</em> at creation rather than Pending) or a PVC that cannot bind will not be rescued by adding machines.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "CA is broken, the pod stays Pending and no node is added".</strong> Before blaming CA, read the pod's events with <code>kubectl describe pod</code> and ask three questions: (1) would a <em>brand-new</em> node of some group hold the pod's request? (2) do that group's labels/taints match the pod? (3) has the group hit its <code>max</code> ceiling? Remember too: CA sees only requests, not real usage — a pod that requests 6 CPU but uses 200m still demands room for 6 CPU. Finally, CA is a Deployment: if it is dead or lacks permission to call the provider's API the cluster keeps "running" but never grows — read its log.</p></div>
<p>A few flags worth knowing (per the FAQ — recheck with <code>--help</code> of the exact version you run): <code>--scan-interval</code> (CA scans for Pending pods periodically, default 10 seconds), <code>--expander</code> (which group to pick when several fit: <code>random</code>, <code>most-pods</code>, <code>least-waste</code>, <code>price</code>, <code>priority</code>…). Versions: run a CA of the <em>same minor</em> as the cluster (the README recommends the latest release of that minor) — add to the checklist of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">upgrade lesson 3.2</a>: after upgrading the cluster, upgrade CA too.</p>

<h3>6. Removing nodes: why a quiet node is still not removed</h3>
<p>The other direction is harder. Per the FAQ, CA treats a node as "unneeded" when its utilization is low <em>and</em> every important pod on it can be moved elsewhere. "Utilization" here is <strong>sum of requests / allocatable</strong>, not measured CPU — the default threshold <code>--scale-down-utilization-threshold</code> is 0.5, and the node must stay "unneeded" long enough (default 10 minutes via <code>--scale-down-unneeded-time</code>) before it is removed. Some pods <strong>block</strong> removal: a pod with no controller (deleting it loses it for good), a pod with the annotation <code>cluster-autoscaler.kubernetes.io/safe-to-evict: "false"</code>, a pod whose PDB forbids eviction, a pod using local storage, a pod with nowhere else to go. You can also block a whole node with <code>cluster-autoscaler.kubernetes.io/scale-down-disabled: "true"</code>. Simulation (reads <code>scaledown.yaml</code>, the lesson's own file; ignores PDBs and the 10-minute counter):</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/04-bot-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo FAQ của Cluster Autoscaler (kubernetes/autoscaler)
n1: util=0.20 &lt; 0.5, pod dồn được sang node khác -&gt; ỨNG VIÊN bớt (sau khi 'không cần' đủ lâu)
n2: util=0.20 &lt; 0.5 nhưng pod tay-1 chặn -&gt; GIỮ
n3: util=0.88 &gt;= 0.5 -&gt; GIỮ (đủ bận)
n4: util=0.13 &lt; 0.5 nhưng pod job-x chặn -&gt; GIỮ</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute util from requests</span><span class="lz-d">Only below the 0.5 threshold is a candidate</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look for blocking pods</span><span class="lz-d">No controller, safe-to-evict=false, blocking PDB…</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Can they move?</span><span class="lz-d">Simulate packing the pods onto other nodes with room</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wait long enough</span><span class="lz-d">"Unneeded" continuously for 10 minutes (default)</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Drain then remove</span><span class="lz-d">Like lesson 3.3: cordon, evict respecting PDBs, delete the machine</span></div>
</div>
<p>Looking back: <code>n1</code> can be cleared; <code>n2</code> is blocked by the "orphan" pod <code>tay-1</code> (someone ran <code>kubectl run</code> by hand, no controller); <code>n4</code> is nearly empty but its pod has <code>safe-to-evict: "false"</code>. The lesson for the administrator: an expensive node sits there because of <em>one pod</em>. Removing a node uses the same drain mechanism as <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>, so PDBs also set the pace (PDBs will be taught in depth in the Kubernetes course, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a> — still being written).</p>

<h3>7. Placeholder pods: buying room in advance so HPA need not wait for a machine to boot</h3>
<p>Bringing up a new machine takes time (how long depends on the provider — measure it on your own cluster). Meanwhile HPA's new pods sit Pending. The classic trick, which the CA docs call <em>overprovisioning</em>: run a few "pause" pods (containers that do nothing) with a <strong>very low</strong> <code>PriorityClass</code> and a large request. They hold room. When a real pod needs room, the scheduler <em>evicts</em> a placeholder (preemption — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>) and the real pod runs at once; the placeholder becomes Pending, and <em>then</em> CA goes to add a machine. You trade a little money for low latency. Condition: the priority must be below the real pods <em>and</em> not below CA's <code>--expendable-pods-priority-cutoff</code> (default −10 per the FAQ; pods under the cutoff do not trigger node additions) — hence the lesson uses <code>-10</code>. Do not put it in <code>kube-system</code>: per the FAQ, a <code>kube-system</code> pod without a PDB stops CA from removing the node it sits on:</p>
<pre><code class="language-yaml">apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: overprovisioning
value: -10
globalDefault: false
description: "Pod giu cho: bi duoi ngay khi pod that can cho"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: overprovisioning
  namespace: default
spec:
  replicas: 1
  selector:
    matchLabels:
      app: overprovisioning
  template:
    metadata:
      labels:
        app: overprovisioning
    spec:
      priorityClassName: overprovisioning
      terminationGracePeriodSeconds: 0
      containers:
        - name: pause
          image: registry.k8s.io/pause:3.10
          resources:
            requests:
              cpu: "1"
              memory: 1Gi</code></pre>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/06-giu-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/
PriorityClass overprovisioning value=-10; pod giữ chỗ giữ 1 CPU + 1Gi
node 4 CPU/16Gi: pod thật dùng 3000m/8Gi, pause giữ 1000m/1Gi, còn trống 0m/7168Mi
pod thật web-8 cần 800m/1024Mi: vừa chỗ trống? không
chiếm chỗ pause (ưu tiên 0 &gt; -10): web-8 chạy NGAY, pause thành Pending -&gt; Cluster Autoscaler thêm node cho pause</div>

<h3>8. Karpenter: no node groups, machines chosen per pod</h3>
<p><strong>Karpenter</strong> is the second node autoscaler sponsored by SIG Autoscaling (the node-autoscaling page on kubernetes.io names both). Karpenter's docs say it launches nodes in response to pods that the scheduler has marked unschedulable; the first supported provider is AWS (kubernetes.io also mentions Azure). The core difference per Karpenter's docs: it <em>manages each machine directly, without node groups</em>, reads the constraints of the Pending pods and only then picks a machine type — so it can choose among hundreds of types. Configuration centres on <code>NodePool</code> (rules: which machines are allowed, resource ceilings, cleanup policy), <code>NodeClaim</code> (one concrete machine request Karpenter creates) and a provider-specific class (on AWS <code>EC2NodeClass</code>, apiVersion <code>karpenter.k8s.aws/v1</code>). Here is the lesson's minimal <code>nodepool.yaml</code> (re-read with js-yaml in demo 01; <strong>check the detailed fields on karpenter.sh for the exact version you install</strong>):</p>
<pre><code class="language-yaml">apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: default
spec:
  template:
    spec:
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["on-demand"]
  limits:
    cpu: "100"
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m
    budgets:
      - nodes: "10%"</code></pre>
<p>The <code>disruption</code> part is what an administrator must read closely: <code>consolidationPolicy</code> (<code>WhenEmpty</code> only removes empty nodes, <code>WhenEmptyOrUnderutilized</code> also repacks pods to drop surplus nodes), <code>consolidateAfter</code> (how long to wait after pods change), and <code>budgets</code> (how many nodes may be "disturbed" at once, can be scheduled). A pod or node with the annotation <code>karpenter.sh/do-not-disrupt: "true"</code> is not voluntarily removed by Karpenter; PDBs are still respected when evicting pods. <code>limits</code> is the ceiling on total resources the NodePool may create — a circuit breaker against the bill.</p>
<table><thead><tr><th>Criterion</th><th>Cluster Autoscaler</th><th>Karpenter</th></tr></thead><tbody>
<tr><td>Unit</td><td>Node group (ASG…) with a fixed machine size</td><td>Each machine, type chosen from the Pending pods</td></tr>
<tr><td>Providers</td><td>Many providers in the README</td><td>AWS first; Azure mentioned by kubernetes.io</td></tr>
<tr><td>Cleanup</td><td>Util threshold 0.5 + "unneeded" time</td><td>Consolidation + budgets + expireAfter</td></tr>
<tr><td>You must create</td><td>Node groups at the provider, then install CA</td><td>NodePool + the provider node class, then install Karpenter</td></tr>
<tr><td>Self-built kubeadm cluster</td><td>Needs a driver for your infrastructure (e.g. Cluster API)</td><td>Needs a provider for your infrastructure</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Honest about the limits:</strong> both need a "hand" that calls a machine provider's API. Your home kubeadm VMs or kind cluster have <em>no</em> provider that can open new machines, so you <strong>cannot</strong> run a real CA/Karpenter in this lesson — that is why the CA part above is a simulation and the practice below uses HPA + metrics-server + VPA, which kind can run.</p></div>

<h3>9. VPA: recommending the right requests — and why not to let it clash with HPA</h3>
<p><strong>VPA</strong> is not built into Kubernetes: it is an add-on of the <code>kubernetes/autoscaler</code> project, declared through the CRD <code>VerticalPodAutoscaler</code> (apiVersion <code>autoscaling.k8s.io/v1</code>) and needing metrics-server. Three components per the docs: the <strong>Recommender</strong> (computes recommended requests from historical and current usage, writes them into the VPA object's <code>status</code>), the <strong>Updater</strong> (decides which pods must restart to receive new requests, evicting through the Eviction API so PDBs are respected) and the <strong>Admission Controller</strong> (a mutating webhook that sets requests when a pod is created). The <code>updateMode</code> values on the quickstart page (read 10 Dec 2026): <code>Off</code> (only compute recommendations), <code>Initial</code> (set only at pod creation), <code>Recreate</code> (evict pods to apply new values), <code>InPlaceOrRecreate</code> and <code>InPlace</code>; <code>Auto</code> is marked deprecated. Which modes exist and at what maturity changes by release — <strong>check the VPA page for the version you install</strong>. The safe way for a newcomer: <code>"Off"</code> (keep the quotes — bare <code>Off</code> is a boolean in YAML 1.1) and <em>read</em> the recommendation:</p>
<pre><code class="language-yaml">apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: web
  namespace: team-web
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  updatePolicy:
    updateMode: "Off"
  resourcePolicy:
    containerPolicies:
      - containerName: web
        minAllowed:
          cpu: 100m
          memory: 64Mi
        maxAllowed:
          cpu: "1"
          memory: 512Mi
        controlledResources: ["cpu", "memory"]</code></pre>
<pre><code class="language-bash">kubectl -n team-web describe vpa web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>Status</code> → <code>Recommendation</code> part lists, per container, recommended CPU and memory values (after a few minutes VPA has enough samples). <strong>Done when:</strong> you can read a recommended CPU and memory value for container <code>web</code>, lying within the <code>minAllowed</code>–<code>maxAllowed</code> range of <code>vpa.yaml</code>. If <code>describe</code> shows no recommendation, VPA has too few samples or metrics-server is missing.</p></div>
<p>To see what a "recommendation" means, the demo below uses a <strong>self-made teaching rule</strong> (the 90th percentile of the CPU samples + 15% headroom, then clamped by <code>minAllowed/maxAllowed</code> read from <code>vpa.yaml</code>) — <strong>this is not VPA's real algorithm</strong>; it only shows how far a request can sit from real usage and why the min/max bounds matter. Part B shows the HPA–VPA conflict: HPA measures usage <em>against the request</em>, so VPA changing the request changes HPA's denominator.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/05-vpa-hpa.mjs</code></pre>
<div class="out">(A) quy tắc dạy học tự đặt — KHÔNG phải thuật toán thật của VPA
mẫu CPU: min=40m max=410m  p90=75m
request hiện tại: cpu=200m memory=128Mi
đề xuất (p90 x 1.15, kẹp [min,max]): cpu=100m memory=138Mi
(B) HPA theo CPU khi request đổi (tổng CPU thật 1200m, đang 6 pod, target 60%)
request=200m -&gt; util=100% -&gt; HPA muốn ceil(6 x 100/60) = 10 pod
request=400m -&gt; util=50% -&gt; HPA muốn ceil(6 x 50/60) = 5 pod</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on applying VPA (Recreate) together with HPA on CPU.</strong> The VPA docs say plainly not to use VPA together with HPA on the <em>same</em> CPU or memory metric (HPA on other/custom metrics is fine). Part B above shows why: for the same total load a 200m request needs 10 pods, a 400m request only 5. Two controllers pull the denominator and the numerator in opposite directions. Also, in applying modes VPA <em>restarts pods</em> to change requests — for a single-replica service that is an outage. Kitchen rule: HPA handles the count (on CPU), VPA stays at <code>Off</code> as a <em>reference</em> for tuning requests by hand through a review process.</p></div>

<h3>10. The attacker angle and the bill: autoscaling is also a door</h3>
<p>Autoscaling turns <em>traffic</em> into <em>money</em>. An attacker (or an aggressive scraping bot, or just a bug loop of your own) does not need to take the service down — sending enough requests makes HPA add replicas, then CA/Karpenter open machines, and at month end you get the bill. The limits sit at the "circuit breakers" you have already seen: HPA's <code>maxReplicas</code>, the node group <code>max</code> (CA), the NodePool <code>limits</code> (Karpenter), plus a per-namespace ResourceQuota (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>) so one team cannot swallow the shared ceiling. Blocking outside the cluster (rate limiting, WAF) will be covered in the <a href="/courses/ddos-protection">DDoS Protection</a> course (its lesson 11.1 on autoscaling against DDoS is still being written). Two things you must <em>not</em> cut: HPA's ceiling must not be so low the service chokes at peak, and <code>metrics-server</code> must not run with <code>--kubelet-insecure-tls</code> on a real cluster just "to make it work".</p>
<div class="callout danger"><p><strong>A real incident (2024): scaling <em>down</em> got stuck — Zalando.</strong> The post "<a href="https://engineering.zalando.com/posts/2024/06/failing-to-auto-scale-elasticsearch-in-kubernetes.html" target="_blank" rel="noopener">Failing to Auto Scale Elasticsearch in Kubernetes</a>" (Juho Vuori, 21 June 2024) describes an Elasticsearch cluster on Kubernetes that scaled on a <em>schedule</em> via cronjobs and es-operator (not HPA or Cluster Autoscaler — treat it as a lesson about <em>scale-down</em> in general). One night a scale-in from 7 to 6 nodes got stuck: the node to remove was the only one in its zone, Elasticsearch refused to relocate its shards, and the operator's drain-retry loop did not stop when a newer scale-out request arrived. The next day, because the cleanup step does not run when the process is interrupted, a "zombie" node stayed in the exclusion list and blocked the following 8-to-7 scale-in. The visible effect was repeated alerts and manual intervention. <strong>How to prevent it</strong> (drawn from the post, not its own formula): (1) treat "removing a node" as an operation with a deadline that can be cancelled; (2) make the cleanup step safe to re-run after an interruption; (3) alert when a scale-in runs unusually long; (4) audit forgotten scaling cronjobs; (5) upgrade to the operator version that fixed the bug. Same spirit as the section-2 chain: the failing link here is the <em>node cleanup policy</em>, which on your cluster maps to <code>safe-to-evict</code>, PDBs and <code>scale-down-disabled</code> from section 6. For more cases see the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> collection.</p></div>
<div class="callout warn"><p><strong>Two breakers to add around it:</strong> set HPA <code>maxReplicas</code> and the node-group <code>max</code> so a scale-<em>up</em> bug cannot become an unbounded bill, and alert when <code>metrics-server</code> is not Ready (a blind HPA scales correctly in neither direction).</p></div>

<h3>11. And for cuongthai.com (one VPS + Compose + scripts) — and when it becomes worth it</h3>
<p>cuongthai.com has no cluster, so "scaling" there is <em>you</em>: when the 6 GB VPS runs short of RAM, building on the VPS was once killed by the OS (exit 137) — the fix was to <em>move the heavy work elsewhere</em> (build on the home machine), not to add machines automatically. No HPA, no nodes to add; in exchange there are no surprise bills and no component to upgrade in step. The mechanisms in this lesson earn their keep when load rises and falls markedly during the day (not one flat level), there are more than a few nodes, and someone on call owns the cost ceiling. For a site where one VPS still suffices, upgrading the VPS plan or splitting out the heavy service is cheaper and easier to understand — even if you know all of Kubernetes.</p>

<h3>12. Step by step on your own cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> and a running metrics-server (section 4). First re-read the lesson's YAML files to be sure none has an indentation error (really run on the authoring machine):</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/01-doc-yaml.mjs</code></pre>
<div class="out">web-deploy.yaml      apps/v1                    Deployment/web
hpa.yaml             autoscaling/v2             HorizontalPodAutoscaler/web
vpa.yaml             autoscaling.k8s.io/v1      VerticalPodAutoscaler/web
overprovision.yaml   scheduling.k8s.io/v1       PriorityClass/overprovisioning
overprovision.yaml   apps/v1                    Deployment/overprovisioning
nodepool.yaml        karpenter.sh/v1            NodePool/default</div>
<p>Now create an app with a request, a Service and an HPA (<code>kubectl autoscale</code> needs a live cluster so the authoring machine cannot run it; the <code>--cpu</code> flag accepts a percentage such as <code>60%</code> in kubectl 1.34):</p>
<pre><code class="language-bash">kubectl create namespace team-web
kubectl -n team-web create deployment web --image=nginx:1.27 --replicas=2
kubectl -n team-web set resources deployment web --requests=cpu=200m,memory=128Mi
kubectl -n team-web expose deployment web --port=80
kubectl -n team-web autoscale deployment web --min=2 --max=6 --cpu=60%
kubectl -n team-web get hpa web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> HPA <code>web</code> shows REFERENCE <code>Deployment/web</code>, TARGETS in the form "a number%/60%" (it may read <code>&lt;unknown&gt;/60%</code> for roughly the first minute), MINPODS 2, MAXPODS 6, REPLICAS 2. <strong>Done when:</strong> the TARGETS column stops showing <code>&lt;unknown&gt;</code> and shows a concrete number.</p></div>
<p>Generate load from a temporary pod and watch HPA react (open a second terminal running <code>get hpa -w</code>). Stop the load with Ctrl+C and delete the temporary pod:</p>
<pre><code class="language-bash">kubectl -n team-web run load --image=busybox:1.36 --restart=Never -- sh -c "while true; do wget -q -O- http://web &gt;/dev/null; done"
kubectl -n team-web get hpa web -w
# when finished
kubectl -n team-web delete pod load</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> TARGETS climbs; once it passes 60% HPA raises REPLICAS (max 6) — new pods show up in <code>kubectl -n team-web get pods</code>. After stopping the load, REPLICAS only falls after about the 5-minute stabilization window. Nginx is very light so the load may not be enough: if TARGETS never passes 60%, lower the goal with <code>kubectl -n team-web patch hpa web --type=merge -p '{"spec":{"metrics":[{"type":"Resource","resource":{"name":"cpu","target":{"type":"Utilization","averageUtilization":10}}}]}}'</code>. <strong>Done when:</strong> you see REPLICAS rise above 2 while the load runs, then return to 2 a few minutes after stopping it.</p></div>
<p>Finally, install VPA to <em>read</em> recommendations (needs git; folder and script names per the VPA docs — read the README of the version you download before running). Note the VPA install script creates CRDs, a webhook and Deployments in <code>kube-system</code>: do it only on a test cluster.</p>
<pre><code class="language-bash">git clone https://github.com/kubernetes/autoscaler.git
cd autoscaler/vertical-pod-autoscaler
./hack/vpa-up.sh
kubectl -n kube-system get pods | grep vpa
kubectl apply -f chay/cka-8-4-co-gian-cum/vpa.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three VPA pods (recommender, updater, admission-controller) Running in <code>kube-system</code>; <code>kubectl get crd</code> lists <code>verticalpodautoscalers.autoscaling.k8s.io</code>. <strong>Done when:</strong> <code>kubectl -n team-web describe vpa web</code> prints the Recommendation section after a few minutes. Remove with <code>./hack/vpa-down.sh</code> when done. (Run the final <code>kubectl apply</code> from the folder holding your copy of the lesson files.)</p></div>

<h3>13. A CKA-style practice task (practice, not a leaked exam)</h3>
<div class="callout ok"><p><strong>Task (suggested 6 minutes):</strong> in namespace <code>team-web</code> the Deployment <code>web</code> has no requests. (1) set requests <code>cpu=200m,memory=128Mi</code>; (2) create an HPA named <code>web</code> from 2 to 6 replicas, CPU goal 60%; (3) create a <code>PriorityClass</code> named <code>overprovisioning</code> with value <code>-10</code>; (4) create a PodDisruptionBudget <code>web-pdb</code> keeping at least 1 pod for label <code>app=web</code>. Check: <code>get hpa</code> shows a number in TARGETS, <code>get pdb</code> shows ALLOWED DISRUPTIONS.</p></div>
<p>Solution (imperative commands — the PriorityClass and PDB manifests can be produced by the kubectl client, really run on the authoring machine; see the output):</p>
<pre><code class="language-bash">kubectl -n team-web set resources deployment web --requests=cpu=200m,memory=128Mi
kubectl -n team-web autoscale deployment web --min=2 --max=6 --cpu=60%
kubectl create priorityclass overprovisioning --value=-10
kubectl -n team-web create poddisruptionbudget web-pdb --selector=app=web --min-available=1
kubectl -n team-web get hpa,pdb
bash chay/cka-8-4-co-gian-cum/00-kubectl.sh</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- priorityclass ---
apiVersion: scheduling.k8s.io/v1
description: pause pods
…
kind: PriorityClass
metadata:
  name: overprovisioning
preemptionPolicy: PreemptLowerPriority
value: -10
--- pdb ---
apiVersion: policy/v1</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get hpa,pdb</code> lists HPA <code>web</code> (TARGETS has a number after about a minute) and PDB <code>web-pdb</code> with MIN AVAILABLE 1. The PDB's <code>status:</code> lines in the output above come from <code>--dry-run=client</code>, not real state. <strong>Done when:</strong> both objects appear in <code>get</code>, and <code>describe deployment web</code> shows the <code>Requests</code> from the task.</p></div>

<h3>How companies do it</h3>
<ul>
<li><strong>Self-hosted (banks, telecoms, enterprise customers):</strong> the number of machines is usually fixed by contract and capacity already bought; node scaling is rarely fully automatic. The real work is HPAs with ceilings, proper requests (usually via LimitRange/quota 8.1–8.2) and quarterly capacity forecasts. HPA/VPA configuration lives in Git with the manifests; changing a ceiling is a change request.</li>
<li><strong>Managed (EKS/GKE/AKS):</strong> the provider runs the control plane, but <em>you</em> still choose and operate the node scaler (CA or Karpenter), upgrade it in step with the cluster, set ceilings and watch cost (more in the Kubernetes course: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2</a> — being written; EKS will be covered in depth in the aws-devops-pro course, still being written).</li>
<li><strong>Add-ons move with the cluster:</strong> metrics-server, CA/Karpenter and VPA are versioned add-ons; pin chart versions and upgrade on the same calendar as the cluster (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>). Alerts worth having: an HPA pinned at its ceiling for too long, pods Pending for too long, metrics-server not Ready (then every HPA is blind).</li>
<li><strong>What an intern DevOps meets in the first week:</strong> you do <em>not</em> change ceilings or switch off the autoscaler yet. You run <code>kubectl get hpa -A</code> and <code>kubectl top nodes</code>, see which HPA is at its ceiling, which pods are Pending and why (<code>describe</code>), who owns the config, and write it in the runbook. Ask before touching: changing <code>maxReplicas</code> changes the bill.</li>
</ul>

<h3>Interviewers will ask</h3>
<ol>
<li><strong>(Intern/fresher) What is HPA and what does it need?</strong> <em>Model answer:</em> it changes the replica count from a metric; it needs metrics-server and pods with a CPU request to compute utilization. <em>Follow-up:</em> "why does HPA show &lt;unknown&gt;?" — no metrics-server or no request. <em>Common mistake:</em> saying HPA works on limits; it works on requests.</li>
<li><strong>(Fresher → 1–2 years) A pod is Pending but Cluster Autoscaler adds no node — why?</strong> <em>Model answer:</em> no template node satisfies it (too big, wrong label/taint), the group hit max, or it is Pending for a reason other than lack of room (PVC, quota). <em>Follow-up:</em> "does CA look at requests or usage?" — requests. <em>Common mistake:</em> assuming Pending always means too few machines.</li>
<li><strong>(1–2 years) How does Cluster Autoscaler differ from Karpenter?</strong> <em>Model answer:</em> CA grows node groups with fixed machine sizes; Karpenter manages each machine and picks the type from the Pending pods, with consolidation and budgets. <em>Follow-up:</em> "which for a self-built cluster?" — you need a provider for your infrastructure. <em>Common mistake:</em> saying Karpenter replaces HPA; it only handles nodes.</li>
<li><strong>(3+ years) Design scaling for a service with sudden peaks and a cost cap.</strong> <em>Model answer:</em> HPA with a ceiling + slow scale-down behaviour, placeholder pods to cover machine start-up time, NodePool limits / group max, per-namespace quotas, alerts at the ceiling, load rehearsals. <em>Follow-up:</em> "should VPA apply automatically?" — not alongside HPA on CPU, and it restarts pods. <em>Common mistake:</em> forgetting that machine start-up time makes HPA wait.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Install metrics-server (section 4) and run <code>kubectl top nodes</code>.</li>
<li>Build <code>web</code> + HPA (section 12), create load and watch REPLICAS rise then fall.</li>
<li>Re-run <code>node chay/cka-8-4-co-gian-cum/03-them-node.mjs</code>; edit <code>world.yaml</code> so <code>big-batch</code> asks 2 CPU and see how the decision changes.</li>
<li>Write 3 lines in your log: who owns the <code>maxReplicas</code> ceiling, who reads the alert when HPA is at its ceiling, the process for changing it.</li>
</ol><p><strong>Done when:</strong> <code>kubectl top nodes</code> shows numbers, the HPA has TARGETS other than <code>&lt;unknown&gt;</code>, and simulation 03 gives the result you predicted before running it.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HPA (Horizontal Pod Autoscaler)</span><span class="v">Changes the pod replica count from a metric; computes utilization against the request.</span></div>
  <div class="kv"><span class="k">metrics-server (CPU/RAM data source)</span><span class="v">Collects kubelet data and serves the Metrics API for kubectl top and HPA.</span></div>
  <div class="kv"><span class="k">Cluster Autoscaler</span><span class="v">Adds nodes for pods Pending for lack of room, removes surplus nodes.</span></div>
  <div class="kv"><span class="k">Karpenter (per-pod node scaler)</span><span class="v">Launches individual machines from the constraints of Pending pods; has consolidation.</span></div>
  <div class="kv"><span class="k">VPA (Vertical Pod Autoscaler)</span><span class="v">Recommends or sets CPU/RAM requests; an add-on needing metrics-server.</span></div>
  <div class="kv"><span class="k">Stabilization window</span><span class="v">How long HPA waits before reducing replicas (default 300 seconds).</span></div>
  <div class="kv"><span class="k">Placeholder pod (overprovisioning)</span><span class="v">A low-priority pause pod holding room, evicted when a real pod needs it.</span></div>
  <div class="kv"><span class="k">Consolidation</span><span class="v">Karpenter removing empty/surplus nodes by moving pods.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Scaling has three layers: pod count (HPA), pod size (VPA), node count (CA/Karpenter), and each reads only the previous layer's signal.</li>
<li>HPA works on requests; no request or no metrics-server means TARGETS is &lt;unknown&gt; and no scaling.</li>
<li>Cluster Autoscaler adds a node only if a new template node would let the pod run; many Pending causes are not lack of machines.</li>
<li>Node removal is blocked by pods with no controller, safe-to-evict=false, PDBs; placeholder pods trade money for low latency.</li>
<li>Karpenter picks machines per pod and has budgets/consolidation; keep VPA at Off to read recommendations, and do not run it with HPA on CPU.</li>
<li>Every scaler needs a ceiling (maxReplicas, group max, limits) — the ceiling is the breaker against an unlimited bill.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling (kubernetes.io)</span><span class="lc-sub">The HPA formula, tolerance and behavior — the primary page.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Node Autoscaling (kubernetes.io)</span><span class="lc-sub">Cluster Autoscaler and Karpenter as seen from the Kubernetes docs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Resource metrics pipeline (kubernetes.io)</span><span class="lc-sub">The path of the data: kubelet → metrics-server → Metrics API.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">README: requirements, flags, installation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Pod priority and preemption</span><span class="lc-sub">The basis of the placeholder-pod trick.</span></span>
</a>
<a class="link-card" href="https://karpenter.sh/docs/concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪨</span>
  <span class="lc-body"><span class="lc-title">Karpenter — Concepts</span><span class="lc-sub">NodePool, NodeClaim, disruption: match the exact version you install.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Co giãn tài nguyên</span>
<h2>Co giãn có ba tầng — số pod, cỡ pod, số node — và chúng chỉ chạy đúng khi metrics-server có số liệu, mọi pod có request, và có ai đó dám thêm máy khi pod Pending</h2>
<p class="lead">Ở 8.1–8.3 bạn chia cụm cho nhiều đội. Bài này hỏi tiếp: <em>"tải tăng thì ai thêm pod, ai thêm máy, và ai chỉnh cỡ request cho đúng — mà không cần bạn thức đêm?"</em> Học xong bạn cài và kiểm được <strong>metrics-server</strong>, đọc được vì sao một HPA hiện <code>&lt;unknown&gt;</code>, đoán được Cluster Autoscaler có thêm node hay không (và vì sao có pod Pending mà <em>không</em> thêm), biết <strong>Karpenter</strong> khác Cluster Autoscaler ở đâu, và dùng <strong>VPA</strong> ở chế độ chỉ đề xuất mà không làm hỏng HPA.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-8-4-co-gian-cum/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-8-4-co-gian-cum/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn: HPA đã học — bài này chỉ đứng trên vai nó</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1 — ResourceQuota</a>: <em>request</em> là số pod "đặt chỗ" trên node — bộ lập lịch và quota đều đếm request chứ không đếm mức dùng thật. Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-1-scheduler-hoat-dong">7.1 — Scheduler quyết định thế nào</a>: pod không tìm được node vừa request thì Pending với sự kiện <code>FailedScheduling</code>. Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4 — PriorityClass và chiếm chỗ</a>: pod ưu tiên cao hơn có thể đuổi pod ưu tiên thấp. Ba mảnh này là nền của cả bài.</p></div>
<p><strong>HPA</strong> (Horizontal Pod Autoscaler — bộ tự co giãn <em>chiều ngang</em>: thêm/bớt số bản sao pod) sẽ được dạy kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>, bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">6.3 HPA</a> (đang soạn). Vì vậy bài này tự đủ: mục 3 nhắc công thức đủ để bạn tính tay và chạy một mô phỏng; phần còn lại là chuyện của người <em>quản trị</em> — số liệu từ đâu ra, máy từ đâu ra, và cỡ request đúng là bao nhiêu. Đọc thêm về nguyên lý tự co giãn nói chung: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Vận hành hệ thống lớn 2.3</a>.</p>

<h3>2. Bức tranh: một quán ăn đông dần — ba cách "co giãn"</h3>
<p>Liên tưởng đời thường: quán ăn đông khách. Có ba việc bạn làm. <strong>Gọi thêm nhân viên phục vụ</strong> (thêm bản sao pod — HPA). <strong>Đổi cỡ bàn cho đúng nhóm khách</strong> (sửa request của pod — VPA, Vertical Pod Autoscaler = bộ tự co giãn <em>chiều dọc</em>). <strong>Thuê thêm mặt bằng khi hết chỗ</strong> (thêm node — Cluster Autoscaler hoặc Karpenter). Ba việc xếp thành chuỗi: gọi thêm nhân viên mà quán hết chỗ đứng thì nhân viên mới chỉ "đứng ngoài cửa" — đó chính là pod Pending.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 — số node</span><span class="lz-v">Cluster Autoscaler / Karpenter: thêm máy khi có pod Pending vì thiếu chỗ, bớt máy khi dư</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — cỡ pod</span><span class="lz-v">VPA: đề xuất (hoặc tự đặt) request CPU/RAM cho đúng mức dùng thật</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — số pod</span><span class="lz-v">HPA: đổi số bản sao theo CPU/RAM hay metric khác</span></div>
  <div class="lz-layer"><span class="lz-k">Nền — số liệu</span><span class="lz-v">metrics-server: gom CPU/RAM từ kubelet, phục vụ <code>kubectl top</code>, HPA, VPA</span></div>
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tải tăng</span><span class="lz-d">CPU của pod vượt mức mong muốn</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">metrics-server</span><span class="lz-d">Gom số liệu từ kubelet, mặc định cỡ 15 giây một lần</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">HPA tăng bản sao</span><span class="lz-d">Deployment có thêm pod mới</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pod Pending</span><span class="lz-d">Hết chỗ theo request ⇒ <code>FailedScheduling</code></span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thêm node</span><span class="lz-d">Cluster Autoscaler/Karpenter thấy Pending, mở máy mới</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Pod chạy</span><span class="lz-d">Scheduler đặt pod Pending lên node mới</span></div>
</div>
<p>Mỗi mắt xích chỉ đọc <em>tín hiệu của mắt xích trước</em>. HPA không biết có máy hay không; Cluster Autoscaler không biết vì sao pod tồn tại. Hiểu điều này là hiểu vì sao "đã bật autoscale mà vẫn chậm": <strong>hầu hết sự cố nằm ở chỗ nối giữa hai mắt xích</strong> (thiếu số liệu, thiếu request, Pending vì lý do không phải thiếu chỗ).</p>

<h3>3. HPA trong 5 dòng, và một mô phỏng để tính tay</h3>
<p>Công thức theo tài liệu: <code>desiredReplicas = ceil[currentReplicas × (currentMetricValue / desiredMetricValue)]</code>. Với CPU kiểu <code>Utilization</code>, "mức dùng" tính <strong>theo phần trăm của request</strong> — nên pod <em>không có request CPU</em> thì HPA không có mẫu số và không làm gì với metric đó. Có <strong>dung sai</strong> mặc định 10% (cờ <code>--horizontal-pod-autoscaler-tolerance</code> của kube-controller-manager): tỉ lệ nằm trong 0,9–1,1 thì giữ nguyên để khỏi dao động. Chu kỳ đồng bộ mặc định 15 giây. Khi <em>giảm</em>, HPA chờ <strong>cửa sổ ổn định</strong> (stabilization window) mặc định 300 giây và lấy mức đề xuất cao nhất trong cửa sổ; khi <em>tăng</em> cửa sổ là 0. Đây là tệp <code>hpa.yaml</code> của bài (apiVersion <code>autoscaling/v2</code>):</p>
<pre><code class="language-yaml">apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web
  namespace: team-web
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
    scaleUp:
      stabilizationWindowSeconds: 0</code></pre>
<p>Mô phỏng dưới đây đọc <em>chính</em> <code>hpa.yaml</code> và <code>web-deploy.yaml</code> (request <code>200m</code>), rồi cho tổng CPU thật của dịch vụ đi: êm → bùng lên → hạ xuống. Nó giữ đúng công thức, dung sai và cửa sổ giảm; <strong>bỏ qua</strong> <code>behavior.policies</code>, pod chưa Ready và độ trễ của metrics-server.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/02-hpa.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
request/pod=200m  target=60%  min=2 max=10  cửa sổ giảm=300s  dung sai=0.1
phút  tổng_CPU  pod  util%  đề_xuất  sau_ổn_định
…
  3       240    2     60        2            2
  4      1500    2    375       10           10
  5      1500   10     75       10           10
…
  9      1500   10     75       10           10
 10       300   10     15        3           10
 11       300   10     15        3           10
 12       300   10     15        3           10
 13       300   10     15        3           10
 14       300   10     15        3           10
 15       300    3     50        3            3</div>
<p>Đọc kết quả: phút 4 tổng CPU 1500m trên 2 pod (mỗi pod 375% request) ⇒ công thức đòi 13 pod nhưng bị kẹp ở <code>maxReplicas: 10</code>. Phút 10 tải tụt, HPA đã "muốn" 3 pod nhưng <strong>cửa sổ 300 giây</strong> giữ 10 pod thêm vài phút — đó là lý do cụm không hạ ngay khi tải vừa dịu. Và để ý: ở 10 pod, mức dùng vẫn 75% &gt; 60% — trần <code>maxReplicas</code> chặn HPA. Ai đặt trần ấy? Đó là quyết định của <em>bạn</em>: trần là cầu dao chống hoá đơn vô hạn (mục 10).</p>

<h3>4. metrics-server: nền số liệu — là gì, cài thế nào, kiểm thế nào</h3>
<p><strong>metrics-server</strong> là một Deployment trong namespace <code>kube-system</code> hỏi <strong>kubelet</strong> trên từng node về CPU/RAM của pod và node, giữ số liệu <em>mới nhất trong bộ nhớ</em> (mặc định lấy mẫu khoảng 15 giây một lần, cờ <code>--metric-resolution</code> — nên số liệu <code>kubectl top</code> có thể trễ cỡ đó; kiểm giá trị mặc định bằng <code>--help</code> của bản bạn cài), rồi phục vụ chúng qua <strong>Metrics API</strong> (nhóm <code>metrics.k8s.io</code>, đăng ký vào kube-apiserver qua <em>aggregation layer</em> = lớp cho phép apiserver chuyển tiếp một nhóm API cho dịch vụ khác). Hai người dùng chính: <code>kubectl top</code> và HPA (README còn nhắc VPA). Nó <strong>không phải</strong> hệ thống giám sát: README nói rõ đừng dùng nó làm nguồn số liệu cho giám sát — việc đó là của Prometheus (khoá <a href="/courses/observability-monitoring">Observability</a>; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">bài 10.5</a> nói thêm về <code>kubectl top</code> khi gỡ lỗi).</p>
<p>Yêu cầu theo README (đọc 10/12/2026): kube-apiserver bật aggregation layer; kubelet bật xác thực/phân quyền Webhook; chứng chỉ kubelet do CA của cụm ký <em>hoặc</em> bạn truyền <code>--kubelet-insecure-tls</code> cho metrics-server (README gọi cờ này là "chỉ để thử nghiệm"); control plane tới được pod metrics-server, và metrics-server tới được cổng kubelet (mặc định 10250) trên mọi node. Cài bằng manifest chính thức hoặc Helm chart (README dẫn tới Artifact Hub):</p>
<pre><code class="language-bash"># Cài bằng manifest chính thức
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Chờ nó sẵn sàng, rồi kiểm APIService và số liệu
kubectl -n kube-system rollout status deployment metrics-server
kubectl get apiservice v1beta1.metrics.k8s.io
kubectl top nodes
kubectl top pods -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>rollout status</code> kết thúc bằng "successfully rolled out"; APIService <code>v1beta1.metrics.k8s.io</code> có cột AVAILABLE là <code>True</code>; <code>kubectl top nodes</code> in mỗi node một dòng có CPU và MEMORY (có thể phải chờ khoảng một phút sau khi cài mới có số). <strong>Đạt khi:</strong> <code>kubectl top nodes</code> không báo lỗi "Metrics API not available". Nếu pod metrics-server không Ready và log báo lỗi x509 (chứng chỉ kubelet không do CA cụm ký — hay gặp ở cụm kind), thêm cờ cho <em>cụm thử nghiệm</em>: <code>kubectl -n kube-system patch deployment metrics-server --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — HPA hiện &lt;unknown&gt;/60% và không bao giờ co giãn.</strong> Ba nguyên nhân kinh điển, kiểm theo thứ tự: (1) chưa có metrics-server nên không có Metrics API; (2) pod <em>không khai request CPU</em> — theo tài liệu HPA khi đó không định nghĩa được mức dùng và không làm gì; (3) pod mới còn trong giai đoạn khởi động nên bị HPA gạt ra. Sửa (2) bằng cách đặt <code>resources.requests.cpu</code> — hoặc để <code>LimitRange</code> ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> điền mặc định giúp. Còn cờ <code>--kubelet-insecure-tls</code> chỉ để thử nghiệm: trên cụm thật hãy để kubelet có chứng chỉ do CA cụm ký.</p></div>

<h3>5. Thêm node khi pod Pending: Cluster Autoscaler</h3>
<p><strong>Cluster Autoscaler</strong> (CA — bộ tự co giãn <em>cụm</em>, dự án <code>kubernetes/autoscaler</code> do SIG Autoscaling bảo trợ) chạy như một Deployment trong cụm và nói chuyện với <strong>nhà cung cấp hạ tầng</strong> (AWS, Azure, GCE… — README liệt kê nhiều nhà cung cấp). Nó làm việc theo "nhóm node" (node group — trên AWS thường ứng với một Auto Scaling Group): mỗi nhóm có kích cỡ máy cố định, cận dưới và cận trên. Quy tắc cốt lõi theo FAQ: CA tăng nhóm khi có pod <strong>không lập lịch được vì thiếu tài nguyên</strong> <em>và</em> thêm một node giống node mẫu của nhóm sẽ giúp pod đó chạy được. Nó <em>mô phỏng</em> trước: nếu thêm máy mà pod vẫn không vừa thì CA không thêm.</p>
<p>Mô phỏng dưới đây đọc <code>world.yaml</code> (tệp <em>tự đặt</em> của bài: hai nhóm node, hai node đang chạy gần đầy, sáu pod Pending) và quyết định như CA. Nó giữ: chỉ xét pod Pending, thử "node mẫu" của từng nhóm (cỡ máy, nhãn, taint), xếp dồn pod vào node mới, tôn trọng trần <code>max</code>. Nó <strong>bỏ qua</strong>: expander, affinity, PDB, thời gian khởi tạo máy, giá.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/03-them-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo FAQ của Cluster Autoscaler (kubernetes/autoscaler)
--- node hiện có (còn trống theo request) ---
n1: còn 600m CPU, 4096Mi RAM
n2: còn 400m CPU, 3072Mi RAM
--- xét từng pod Pending ---
web-5: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
web-6: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
web-7: sẽ vừa trên ng-general-moi-1 -&gt; thêm node
big-batch: to hơn node mẫu của nhóm khớp nhãn (ng-general 3.8 CPU; pod cần 6 CPU) -&gt; không thêm node
ml-train: sẽ vừa trên ng-gpu-moi-1 -&gt; thêm node
ghost: KHÔNG nhóm nào có nhãn/taint hợp -&gt; không thêm node (Pending vẫn Pending)
--- kết quả: thêm 2 node: ng-general-moi-1, ng-gpu-moi-1 ---</div>
<p>Ba pod <code>web-*</code> vừa chung một node mới. Ba pod còn lại <strong>Pending mà không có node nào được thêm</strong>: <code>big-batch</code> xin 6 CPU nhưng <code>nodeSelector: pool: general</code> chỉ khớp nhóm <code>ng-general</code> có node mẫu 3,8 CPU (nhóm <code>ng-gpu</code> có node 7,8 CPU nhưng khác nhãn nên không được xét); <code>ghost</code> đòi nhãn <code>pool: arm64</code> mà không nhóm nào có. Đây là điểm người mới hay vướng: "Pending" không đồng nghĩa "thiếu máy". Pending vì nodeSelector sai, vì taint thiếu toleration (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">7.2</a>), vì quota (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> — pod bị <em>từ chối</em> lúc tạo chứ không Pending) hay vì PVC chưa gắn được thì thêm máy không cứu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "CA hỏng rồi, pod Pending mãi mà không thêm node".</strong> Trước khi đổ lỗi cho CA, đọc sự kiện của pod bằng <code>kubectl describe pod</code> và tự hỏi ba câu: (1) một node <em>mới nguyên</em> của nhóm nào đó có đủ cho request của pod không? (2) nhãn/taint của nhóm đó có khớp pod không? (3) nhóm đã chạm trần <code>max</code> chưa? Cũng nhớ: CA chỉ thấy request, không thấy mức dùng thật — pod khai request 6 CPU mà chỉ dùng 200m vẫn đòi chỗ cho 6 CPU. Cuối cùng, CA là Deployment: nếu nó chết hay thiếu quyền gọi API của nhà cung cấp thì cụm vẫn "chạy" nhưng không bao giờ lớn thêm — hãy xem log của nó.</p></div>
<p>Vài cờ đáng biết (theo FAQ — kiểm lại bằng <code>--help</code> của đúng phiên bản bạn chạy): <code>--scan-interval</code> (CA quét pod Pending theo chu kỳ, mặc định 10 giây), <code>--expander</code> (khi nhiều nhóm đều hợp thì chọn nhóm nào: <code>random</code>, <code>most-pods</code>, <code>least-waste</code>, <code>price</code>, <code>priority</code>…). Phiên bản: dùng bản CA <em>cùng số minor</em> với cụm (README khuyến nghị bản mới nhất của đúng minor đó) — nhớ thêm vào danh sách việc của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài nâng cấp 3.2</a>: nâng cụm xong thì nâng CA theo.</p>

<h3>6. Bớt node: vì sao node vắng vẫn không bị gỡ</h3>
<p>Chiều ngược lại khó hơn. Theo FAQ, CA coi node là "không cần" khi mức dùng thấp <em>và</em> mọi pod quan trọng trên đó dời được sang chỗ khác. "Mức dùng" ở đây là <strong>tổng request / allocatable</strong> chứ không phải CPU đo được — ngưỡng mặc định <code>--scale-down-utilization-threshold</code> là 0,5, và node phải "không cần" liên tục đủ lâu (mặc định 10 phút theo <code>--scale-down-unneeded-time</code>) mới bị gỡ. Một số pod <strong>chặn</strong> việc gỡ: pod không thuộc controller nào (xoá đi là mất hẳn), pod có annotation <code>cluster-autoscaler.kubernetes.io/safe-to-evict: "false"</code>, pod có PDB không cho đuổi, pod dùng local storage, pod không còn chỗ nào khác để đi. Có thể chặn cả node bằng annotation <code>cluster-autoscaler.kubernetes.io/scale-down-disabled: "true"</code>. Mô phỏng (đọc <code>scaledown.yaml</code>, tệp tự đặt; bỏ qua PDB và bộ đếm 10 phút):</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/04-bot-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo FAQ của Cluster Autoscaler (kubernetes/autoscaler)
n1: util=0.20 &lt; 0.5, pod dồn được sang node khác -&gt; ỨNG VIÊN bớt (sau khi 'không cần' đủ lâu)
n2: util=0.20 &lt; 0.5 nhưng pod tay-1 chặn -&gt; GIỮ
n3: util=0.88 &gt;= 0.5 -&gt; GIỮ (đủ bận)
n4: util=0.13 &lt; 0.5 nhưng pod job-x chặn -&gt; GIỮ</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính util theo request</span><span class="lz-d">Dưới ngưỡng 0,5 mới là ứng viên</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Soi pod chặn</span><span class="lz-d">Không controller, safe-to-evict=false, PDB chặn…</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dời được không?</span><span class="lz-d">Mô phỏng xếp pod sang node khác còn chỗ</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chờ đủ lâu</span><span class="lz-d">"Không cần" liên tục 10 phút (mặc định)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Drain rồi gỡ</span><span class="lz-d">Giống bài 3.3: cordon, đuổi pod tôn trọng PDB, xoá máy</span></div>
</div>
<p>Nhìn lại: <code>n1</code> dọn được; <code>n2</code> bị chặn bởi pod "mồ côi" <code>tay-1</code> (ai đó <code>kubectl run</code> tay, không có controller); <code>n4</code> gần như trống nhưng pod có <code>safe-to-evict: "false"</code>. Bài học cho người quản trị: node đắt tiền nằm đó vì <em>một pod</em>. Việc gỡ node dùng chính cơ chế drain ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>, nên PDB cũng quyết định tốc độ (PDB sẽ được dạy kỹ ở khoá Kubernetes, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a> — đang soạn).</p>

<h3>7. Pod giữ chỗ: mua sẵn chỗ để HPA khỏi chờ máy khởi động</h3>
<p>Mở một máy mới mất thời gian (thời gian ấy phụ thuộc nhà cung cấp — tự đo trên cụm của bạn). Trong lúc đó pod mới của HPA nằm Pending. Mẹo kinh điển, tài liệu CA gọi là <em>overprovisioning</em>: chạy vài pod "pause" (container không làm gì) với <code>PriorityClass</code> <strong>rất thấp</strong>, request lớn. Chúng giữ chỗ. Khi pod thật cần chỗ, scheduler <em>đuổi</em> pod giữ chỗ (preemption — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-4-priority">7.4</a>) và pod thật chạy ngay; pod giữ chỗ thành Pending, <em>lúc đó</em> CA mới đi thêm máy. Bạn đổi một ít tiền lấy độ trễ thấp. Điều kiện: mức ưu tiên phải thấp hơn pod thật <em>và</em> không thấp hơn ngưỡng <code>--expendable-pods-priority-cutoff</code> của CA (mặc định −10 theo FAQ; pod dưới ngưỡng không kích hoạt thêm node) — nên bài dùng <code>-10</code>. Đừng đặt nó ở <code>kube-system</code>: theo FAQ, pod <code>kube-system</code> không có PDB sẽ chặn CA gỡ node chứa nó:</p>
<pre><code class="language-yaml">apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: overprovisioning
value: -10
globalDefault: false
description: "Pod giu cho: bi duoi ngay khi pod that can cho"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: overprovisioning
  namespace: default
spec:
  replicas: 1
  selector:
    matchLabels:
      app: overprovisioning
  template:
    metadata:
      labels:
        app: overprovisioning
    spec:
      priorityClassName: overprovisioning
      terminationGracePeriodSeconds: 0
      containers:
        - name: pause
          image: registry.k8s.io/pause:3.10
          resources:
            requests:
              cpu: "1"
              memory: 1Gi</code></pre>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/06-giu-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/
PriorityClass overprovisioning value=-10; pod giữ chỗ giữ 1 CPU + 1Gi
node 4 CPU/16Gi: pod thật dùng 3000m/8Gi, pause giữ 1000m/1Gi, còn trống 0m/7168Mi
pod thật web-8 cần 800m/1024Mi: vừa chỗ trống? không
chiếm chỗ pause (ưu tiên 0 &gt; -10): web-8 chạy NGAY, pause thành Pending -&gt; Cluster Autoscaler thêm node cho pause</div>

<h3>8. Karpenter: không nhóm node, chọn máy theo pod</h3>
<p><strong>Karpenter</strong> là bộ co giãn node thứ hai do SIG Autoscaling bảo trợ (trang node-autoscaling của kubernetes.io nêu cả hai). Trang tài liệu của Karpenter nói nó mở node để đáp lại những pod mà scheduler đã đánh dấu không lập lịch được; nhà cung cấp đầu tiên được hỗ trợ là AWS (kubernetes.io nhắc cả Azure). Khác biệt cốt lõi theo tài liệu Karpenter: nó <em>quản lý từng máy trực tiếp, không qua nhóm node</em>, đọc ràng buộc của các pod Pending rồi mới chọn loại máy — nên có thể chọn trong hàng trăm kiểu máy. Cấu hình xoay quanh <code>NodePool</code> (luật: loại máy nào được phép, trần tài nguyên, chính sách dọn), <code>NodeClaim</code> (một yêu cầu máy cụ thể do Karpenter tạo) và một lớp riêng của nhà cung cấp (trên AWS là <code>EC2NodeClass</code>, apiVersion <code>karpenter.k8s.aws/v1</code>). Đây là <code>nodepool.yaml</code> tối giản của bài (đã đọc lại bằng js-yaml ở demo 01; <strong>trường chi tiết hãy đối chiếu trang karpenter.sh của đúng phiên bản bạn cài</strong>):</p>
<pre><code class="language-yaml">apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: default
spec:
  template:
    spec:
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["on-demand"]
  limits:
    cpu: "100"
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m
    budgets:
      - nodes: "10%"</code></pre>
<p>Phần <code>disruption</code> là chỗ quản trị viên cần đọc kỹ: <code>consolidationPolicy</code> (<code>WhenEmpty</code> chỉ dọn node rỗng, <code>WhenEmptyOrUnderutilized</code> còn gộp pod để bỏ node dư), <code>consolidateAfter</code> (chờ bao lâu sau khi pod thay đổi), và <code>budgets</code> (tối đa bao nhiêu node được "làm phiền" cùng lúc, có thể đặt lịch). Pod hay node có annotation <code>karpenter.sh/do-not-disrupt: "true"</code> thì Karpenter không chủ động gỡ; PDB vẫn được tôn trọng khi đuổi pod. <code>limits</code> là trần tổng tài nguyên NodePool được tạo — cầu dao chống hoá đơn.</p>
<table><thead><tr><th>Tiêu chí</th><th>Cluster Autoscaler</th><th>Karpenter</th></tr></thead><tbody>
<tr><td>Đơn vị</td><td>Nhóm node (ASG…) có cỡ máy cố định</td><td>Từng máy, chọn kiểu theo pod Pending</td></tr>
<tr><td>Nhà cung cấp</td><td>Nhiều nhà cung cấp trong README</td><td>AWS đầu tiên; Azure được kubernetes.io nhắc</td></tr>
<tr><td>Dọn node</td><td>Ngưỡng util 0,5 + thời gian "không cần"</td><td>Consolidation + budgets + expireAfter</td></tr>
<tr><td>Bạn phải tạo</td><td>Nhóm node ở nhà cung cấp, rồi cài CA</td><td>NodePool + lớp node của nhà cung cấp, rồi cài Karpenter</td></tr>
<tr><td>Cụm tự dựng bằng kubeadm</td><td>Cần driver cho hạ tầng của bạn (vd Cluster API)</td><td>Cần provider cho hạ tầng của bạn</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Thật thà về giới hạn:</strong> cả hai đều cần "tay" gọi API của nhà cung cấp máy. Trên 3 máy ảo kubeadm ở nhà hoặc cụm kind của bạn <em>không có</em> nhà cung cấp nào để mở máy mới, nên bạn <strong>không thể</strong> chạy CA/Karpenter thật ở bài này — vì vậy phần CA ở trên là mô phỏng, và phần thực hành dưới đây dùng HPA + metrics-server + VPA mà kind chạy được.</p></div>

<h3>9. VPA: đề xuất request cho đúng — và vì sao đừng để nó đụng HPA</h3>
<p><strong>VPA</strong> không có sẵn trong Kubernetes: nó là một add-on của dự án <code>kubernetes/autoscaler</code>, khai báo bằng CRD <code>VerticalPodAutoscaler</code> (apiVersion <code>autoscaling.k8s.io/v1</code>) và cần metrics-server. Ba thành phần theo tài liệu: <strong>Recommender</strong> (tính request đề xuất từ mức dùng lịch sử và hiện tại, ghi vào <code>status</code> của object VPA), <strong>Updater</strong> (quyết định pod nào cần khởi động lại để nhận request mới, đuổi qua Eviction API nên tôn trọng PDB) và <strong>Admission Controller</strong> (một mutating webhook đặt request cho pod lúc nó được tạo). Chế độ <code>updateMode</code> trên trang quickstart (đọc 10/12/2026): <code>Off</code> (chỉ tính đề xuất), <code>Initial</code> (chỉ đặt lúc tạo pod), <code>Recreate</code> (đuổi pod để áp mới), <code>InPlaceOrRecreate</code> và <code>InPlace</code>; <code>Auto</code> được ghi là deprecated. Chế độ nào có và ở mức trưởng thành nào thay đổi theo bản — <strong>kiểm trang VPA của bản bạn cài</strong>. Cách an toàn cho người mới: <code>"Off"</code> (nhớ để trong ngoặc kép — <code>Off</code> trần là một giá trị boolean của YAML 1.1) và <em>đọc</em> đề xuất:</p>
<pre><code class="language-yaml">apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: web
  namespace: team-web
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web
  updatePolicy:
    updateMode: "Off"
  resourcePolicy:
    containerPolicies:
      - containerName: web
        minAllowed:
          cpu: 100m
          memory: 64Mi
        maxAllowed:
          cpu: "1"
          memory: 512Mi
        controlledResources: ["cpu", "memory"]</code></pre>
<pre><code class="language-bash">kubectl -n team-web describe vpa web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> phần <code>Status</code> → <code>Recommendation</code> liệt kê, cho từng container, các mức đề xuất CPU và memory (sau vài phút VPA có đủ mẫu). <strong>Đạt khi:</strong> bạn đọc được một giá trị CPU và memory đề xuất cho container <code>web</code>, nằm trong khoảng <code>minAllowed</code>–<code>maxAllowed</code> của <code>vpa.yaml</code>. Nếu <code>describe</code> báo không có đề xuất, VPA chưa đủ mẫu hoặc thiếu metrics-server.</p></div>
<p>Để thấy ý nghĩa của "đề xuất", demo dưới đây dùng một <strong>quy tắc dạy học tự đặt</strong> (phân vị 90 của mẫu CPU + 15% đệm, rồi kẹp theo <code>minAllowed/maxAllowed</code> đọc từ <code>vpa.yaml</code>) — <strong>đây không phải thuật toán thật của VPA</strong>; chỉ để bạn thấy cỡ request lệch mức dùng thật ra sao và vì sao cận min/max cần thiết. Phần B cho thấy mâu thuẫn HPA–VPA: HPA đo mức dùng <em>theo request</em>, nên VPA đổi request là đổi mẫu số của HPA.</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/05-vpa-hpa.mjs</code></pre>
<div class="out">(A) quy tắc dạy học tự đặt — KHÔNG phải thuật toán thật của VPA
mẫu CPU: min=40m max=410m  p90=75m
request hiện tại: cpu=200m memory=128Mi
đề xuất (p90 x 1.15, kẹp [min,max]): cpu=100m memory=138Mi
(B) HPA theo CPU khi request đổi (tổng CPU thật 1200m, đang 6 pod, target 60%)
request=200m -&gt; util=100% -&gt; HPA muốn ceil(6 x 100/60) = 10 pod
request=400m -&gt; util=50% -&gt; HPA muốn ceil(6 x 50/60) = 5 pod</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật VPA tự áp (Recreate) cùng HPA trên CPU.</strong> Tài liệu VPA ghi rõ không nên dùng VPA chung với HPA trên <em>cùng một</em> metric CPU hoặc memory (có thể dùng HPA trên metric khác/tuỳ biến). Phần B ở trên cho thấy lý do: cùng tổng tải mà request 200m cần 10 pod, request 400m chỉ cần 5. Hai bộ điều khiển kéo mẫu số và tử số ngược chiều nhau. Thêm nữa, ở chế độ có áp dụng, VPA <em>khởi động lại pod</em> để đổi request — với dịch vụ chỉ 1 bản sao đó là gián đoạn. Quy tắc nhà bếp: HPA lo số lượng (CPU), VPA ở <code>Off</code> chỉ để <em>tham khảo</em> chỉnh request bằng tay theo quy trình review.</p></div>

<h3>10. Góc kẻ xấu và hoá đơn: autoscale cũng là một cánh cửa</h3>
<p>Co giãn tự động biến <em>lưu lượng</em> thành <em>tiền</em>. Kẻ xấu (hoặc một con bot đào dữ liệu thô bạo, hoặc chỉ là một vòng lặp lỗi của chính bạn) không cần làm sập dịch vụ — chỉ cần gửi đủ request để HPA tăng bản sao, rồi CA/Karpenter mở máy, và cuối tháng bạn nhận hoá đơn. Giới hạn nằm đúng ở các "cầu dao" bạn đã thấy: <code>maxReplicas</code> của HPA, <code>max</code> của nhóm node (CA), <code>limits</code> của NodePool (Karpenter), cộng với ResourceQuota theo namespace (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>) để một đội không nuốt cả trần chung. Chặn bớt ở lớp ngoài cụm (giới hạn tần suất, WAF) sẽ được học ở khoá <a href="/courses/ddos-protection">DDoS Protection</a> (bài 11.1 về autoscale chống DDoS đang soạn). Mặt khác, có hai điều <em>không</em> được cắt: HPA không nên bị đặt trần thấp đến mức dịch vụ nghẹt lúc cao điểm, và <code>metrics-server</code> không nên bị mở <code>--kubelet-insecure-tls</code> ở cụm thật chỉ vì "cho chạy được".</p>
<div class="callout danger"><p><strong>Sự cố thật (2024): co giãn <em>xuống</em> bị kẹt — Zalando.</strong> Bài "<a href="https://engineering.zalando.com/posts/2024/06/failing-to-auto-scale-elasticsearch-in-kubernetes.html" target="_blank" rel="noopener">Failing to Auto Scale Elasticsearch in Kubernetes</a>" (Juho Vuori, 21/06/2024) kể một cụm Elasticsearch chạy trên Kubernetes, tự co giãn theo <em>lịch</em> bằng cronjob và es-operator (không phải HPA hay Cluster Autoscaler — hãy coi đây là bài học về <em>co giãn xuống</em> nói chung). Đêm nọ lệnh giảm từ 7 xuống 6 node bị kẹt: node cần rút là node duy nhất của một vùng, Elasticsearch không chịu dời shard đi, còn vòng thử rút lại của operator không biết dừng khi có lệnh tăng mới tới. Hôm sau, do bước dọn dẹp không chạy khi tiến trình bị ngắt, một node "ma" vẫn nằm trong danh sách loại trừ và chặn tiếp lần giảm 8 xuống 7. Bài mô tả hậu quả là cảnh báo lặp lại và phải can thiệp tay. <strong>Cách phòng</strong> (rút từ bài, không phải công thức riêng của bài): (1) coi "đang giảm node" là một thao tác phải có thời hạn và huỷ được; (2) bước dọn dẹp phải chạy lại an toàn nếu bị ngắt; (3) đặt cảnh báo khi một lần giảm kéo dài bất thường; (4) soát cronjob co giãn bỏ sót; (5) nâng bản operator đã vá lỗi. Cùng tinh thần với chuỗi mục 2: mắt xích hỏng ở đây là <em>chính sách dọn node</em>, và ở cụm của bạn tương ứng với <code>safe-to-evict</code>, PDB và <code>scale-down-disabled</code> ở mục 6. Muốn đọc thêm vụ khác: kho <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p></div>
<div class="callout warn"><p><strong>Hai cầu dao còn thiếu trong vụ trên:</strong> đặt <code>maxReplicas</code> của HPA và <code>max</code> của nhóm node để lỗi co giãn <em>lên</em> không thành hoá đơn vô hạn, và cảnh báo khi <code>metrics-server</code> không Ready (HPA mù ⇒ không co giãn đúng chiều nào).</p></div>

<h3>11. Với cuongthai.com (một VPS + Compose + script) thì sao — và khi nào mới đáng</h3>
<p>cuongthai.com không có cụm, nên "co giãn" ở đây là <em>bạn</em>: khi RAM của VPS 6 GB chật, build ngay trên VPS từng bị hệ điều hành giết (exit 137) — cách xử lý là <em>dời việc nặng đi chỗ khác</em> (build ở máy nhà), không phải tự thêm máy. Không có HPA, không có node để thêm; đổi lại không có hoá đơn bất ngờ và không có thành phần nào phải nâng cấp theo. Cơ chế trong bài đáng dùng khi: tải lên xuống rõ rệt trong ngày (không phải một mức phẳng), có nhiều hơn vài node, và có người trực chịu trách nhiệm trần chi phí. Với một web mà một VPS vẫn đủ, nâng gói VPS hoặc tách dịch vụ nặng còn rẻ và dễ hiểu hơn — kể cả khi bạn biết hết Kubernetes.</p>

<h3>12. Chạy thử từng bước trên cụm của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> và metrics-server đã chạy (mục 4). Đầu tiên đọc lại các tệp YAML của bài để chắc chúng không lỗi thụt lề (chạy thật ở máy soạn):</p>
<pre><code class="language-bash">node chay/cka-8-4-co-gian-cum/01-doc-yaml.mjs</code></pre>
<div class="out">web-deploy.yaml      apps/v1                    Deployment/web
hpa.yaml             autoscaling/v2             HorizontalPodAutoscaler/web
vpa.yaml             autoscaling.k8s.io/v1      VerticalPodAutoscaler/web
overprovision.yaml   scheduling.k8s.io/v1       PriorityClass/overprovisioning
overprovision.yaml   apps/v1                    Deployment/overprovisioning
nodepool.yaml        karpenter.sh/v1            NodePool/default</div>
<p>Bây giờ tạo ứng dụng có request, một Service, và HPA (<code>kubectl autoscale</code> cần cụm thật nên máy soạn không chạy được; cờ <code>--cpu</code> nhận dạng phần trăm như <code>60%</code> ở kubectl 1.34):</p>
<pre><code class="language-bash">kubectl create namespace team-web
kubectl -n team-web create deployment web --image=nginx:1.27 --replicas=2
kubectl -n team-web set resources deployment web --requests=cpu=200m,memory=128Mi
kubectl -n team-web expose deployment web --port=80
kubectl -n team-web autoscale deployment web --min=2 --max=6 --cpu=60%
kubectl -n team-web get hpa web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> HPA <code>web</code> có cột REFERENCE là <code>Deployment/web</code>, TARGETS dạng "một số%/60%" (ban đầu có thể là <code>&lt;unknown&gt;/60%</code> khoảng một phút đầu), MINPODS 2, MAXPODS 6, REPLICAS 2. <strong>Đạt khi:</strong> cột TARGETS thôi hiện <code>&lt;unknown&gt;</code> và có số cụ thể.</p></div>
<p>Tạo tải từ một pod tạm, rồi xem HPA phản ứng (mở cửa sổ terminal thứ hai chạy <code>get hpa -w</code>). Dừng tải bằng Ctrl+C và xoá pod tạm:</p>
<pre><code class="language-bash">kubectl -n team-web run load --image=busybox:1.36 --restart=Never -- sh -c "while true; do wget -q -O- http://web &gt;/dev/null; done"
kubectl -n team-web get hpa web -w
# xong việc
kubectl -n team-web delete pod load</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> TARGETS tăng dần; nếu vượt 60% HPA tăng REPLICAS (tối đa 6) — các pod mới xuất hiện qua <code>kubectl -n team-web get pods</code>. Sau khi dừng tải, REPLICAS chỉ giảm sau khoảng cửa sổ ổn định 5 phút. Nginx rất nhẹ nên tải có thể chưa đủ: nếu TARGETS không vượt 60%, hạ mục tiêu bằng <code>kubectl -n team-web patch hpa web --type=merge -p '{"spec":{"metrics":[{"type":"Resource","resource":{"name":"cpu","target":{"type":"Utilization","averageUtilization":10}}}]}}'</code>. <strong>Đạt khi:</strong> bạn thấy REPLICAS tăng trên 2 trong lúc tải chạy, rồi về lại 2 vài phút sau khi dừng.</p></div>
<p>Cuối cùng, cài VPA để <em>đọc</em> đề xuất (cần git; tên thư mục và script theo tài liệu VPA — đọc README của bản bạn tải trước khi chạy). Lưu ý script cài VPA tạo CRD, webhook và Deployment trong <code>kube-system</code>: chỉ làm trên cụm thử nghiệm.</p>
<pre><code class="language-bash">git clone https://github.com/kubernetes/autoscaler.git
cd autoscaler/vertical-pod-autoscaler
./hack/vpa-up.sh
kubectl -n kube-system get pods | grep vpa
kubectl apply -f chay/cka-8-4-co-gian-cum/vpa.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba pod VPA (recommender, updater, admission-controller) ở trạng thái Running trong <code>kube-system</code>; <code>kubectl get crd</code> có <code>verticalpodautoscalers.autoscaling.k8s.io</code>. <strong>Đạt khi:</strong> <code>kubectl -n team-web describe vpa web</code> in được phần Recommendation sau vài phút. Gỡ bằng <code>./hack/vpa-down.sh</code> khi xong. (Lệnh <code>kubectl apply</code> cuối chạy từ thư mục chứa tệp bài của bạn.)</p></div>

<h3>13. Tác vụ luyện kiểu CKA (bài tập luyện, không phải đề thật)</h3>
<div class="callout ok"><p><strong>Đề (gợi ý 6 phút):</strong> trong namespace <code>team-web</code> có Deployment <code>web</code> chưa có request. Hãy (1) đặt request <code>cpu=200m,memory=128Mi</code>; (2) tạo HPA tên <code>web</code> từ 2 tới 6 bản sao, mục tiêu CPU 60%; (3) tạo một <code>PriorityClass</code> tên <code>overprovisioning</code> giá trị <code>-10</code>; (4) tạo PodDisruptionBudget <code>web-pdb</code> giữ tối thiểu 1 pod cho nhãn <code>app=web</code>. Kiểm: <code>get hpa</code> có số ở TARGETS, <code>get pdb</code> có ALLOWED DISRUPTIONS.</p></div>
<p>Lời giải (lệnh imperative — hai manifest PriorityClass và PDB sinh được bằng kubectl client, chạy thật ở máy soạn; xem output):</p>
<pre><code class="language-bash">kubectl -n team-web set resources deployment web --requests=cpu=200m,memory=128Mi
kubectl -n team-web autoscale deployment web --min=2 --max=6 --cpu=60%
kubectl create priorityclass overprovisioning --value=-10
kubectl -n team-web create poddisruptionbudget web-pdb --selector=app=web --min-available=1
kubectl -n team-web get hpa,pdb
bash chay/cka-8-4-co-gian-cum/00-kubectl.sh</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- priorityclass ---
apiVersion: scheduling.k8s.io/v1
description: pause pods
…
kind: PriorityClass
metadata:
  name: overprovisioning
preemptionPolicy: PreemptLowerPriority
value: -10
--- pdb ---
apiVersion: policy/v1</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get hpa,pdb</code> in HPA <code>web</code> (TARGETS có số sau khoảng một phút) và PDB <code>web-pdb</code> với MIN AVAILABLE 1. Dòng <code>status:</code> của PDB ở output trên là do <code>--dry-run=client</code> in ra, không phải trạng thái thật. <strong>Đạt khi:</strong> cả hai object hiện trong <code>get</code>, và <code>describe deployment web</code> có <code>Requests</code> như đề.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tự host (ngân hàng, viễn thông, khách hàng doanh nghiệp):</strong> số máy thường cố định theo hợp đồng và dung lượng đã mua; co giãn node hiếm khi tự động hoàn toàn. Việc thật là HPA có trần, request chuẩn (thường qua LimitRange/quota 8.1–8.2) và dự báo dung lượng theo quý. Cấu hình HPA/VPA nằm trong Git cùng manifest; đổi trần là một change request.</li>
<li><strong>Managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng <em>bạn</em> vẫn chọn và vận hành bộ co giãn node (CA hay Karpenter), nâng nó theo nhịp nâng cụm, đặt trần và theo dõi chi phí (sẽ nói thêm ở khoá Kubernetes: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2</a> — đang soạn; EKS sẽ học sâu hơn ở khoá aws-devops-pro, đang soạn).</li>
<li><strong>Add-on cùng nhịp cụm:</strong> metrics-server, CA/Karpenter và VPA là add-on có phiên bản; ghim phiên bản chart và nâng cùng lịch nâng cụm (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>). Cảnh báo nên có: HPA ở trần quá lâu, pod Pending quá lâu, metrics-server không Ready (lúc đó mọi HPA mù).</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp:</strong> bạn <em>chưa</em> đổi trần hay tắt autoscaler. Bạn chạy <code>kubectl get hpa -A</code>, <code>kubectl top nodes</code>, xem HPA nào ở trần, pod nào Pending và vì sao (<code>describe</code>), ai sở hữu cấu hình, rồi ghi vào runbook. Hỏi trước khi đụng: đổi <code>maxReplicas</code> là đổi hoá đơn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) HPA là gì và cần gì để chạy?</strong> <em>Mẫu:</em> tự đổi số bản sao theo metric; cần metrics-server và pod có request CPU để tính utilization. <em>Đào sâu:</em> "vì sao HPA hiện &lt;unknown&gt;?" — thiếu metrics-server hoặc thiếu request. <em>Lỗi hay gặp:</em> nói HPA tính theo limit; thực tế theo request.</li>
<li><strong>(Fresher → 1–2 năm) Pod Pending mà Cluster Autoscaler không thêm node, vì sao?</strong> <em>Mẫu:</em> không node mẫu nào thoả (quá to, sai nhãn/taint), nhóm chạm max, hoặc Pending vì lý do khác thiếu chỗ (PVC, quota). <em>Đào sâu:</em> "CA nhìn request hay mức dùng?" — request. <em>Lỗi hay gặp:</em> cho rằng Pending luôn là thiếu máy.</li>
<li><strong>(1–2 năm) Cluster Autoscaler khác Karpenter thế nào?</strong> <em>Mẫu:</em> CA mở rộng nhóm node có cỡ máy cố định; Karpenter quản lý từng máy và chọn kiểu theo pod Pending, có consolidation và budgets. <em>Đào sâu:</em> "chọn cái nào cho cụm tự dựng?" — cần provider cho hạ tầng của bạn. <em>Lỗi hay gặp:</em> nói Karpenter thay HPA; nó chỉ lo node.</li>
<li><strong>(3+ năm) Thiết kế co giãn cho dịch vụ có tải đỉnh đột ngột và hạn mức chi phí.</strong> <em>Mẫu:</em> HPA có trần + hành vi giảm chậm, pod giữ chỗ để bù thời gian khởi tạo máy, limits ở NodePool/max nhóm, quota theo namespace, cảnh báo ở trần, diễn tập tải. <em>Đào sâu:</em> "VPA có nên bật tự áp không?" — không chung HPA trên CPU, và nó khởi động lại pod. <em>Lỗi hay gặp:</em> quên rằng thời gian mở máy làm HPA chờ.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Cài metrics-server (mục 4) và chạy <code>kubectl top nodes</code>.</li>
<li>Dựng <code>web</code> + HPA (mục 12), tạo tải và quan sát REPLICAS tăng rồi giảm.</li>
<li>Chạy lại <code>node chay/cka-8-4-co-gian-cum/03-them-node.mjs</code>; sửa <code>world.yaml</code> cho <code>big-batch</code> xin 2 CPU và xem quyết định đổi thế nào.</li>
<li>Viết 3 dòng vào sổ: ai sở hữu trần <code>maxReplicas</code>, ai đọc cảnh báo khi HPA ở trần, quy trình đổi trần.</li>
</ol><p><strong>Đạt khi:</strong> <code>kubectl top nodes</code> có số, HPA có TARGETS khác <code>&lt;unknown&gt;</code>, và mô phỏng 03 cho kết quả đúng như bạn dự đoán trước khi chạy.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HPA (bộ tự co giãn ngang)</span><span class="v">Đổi số bản sao pod theo metric; tính utilization theo request.</span></div>
  <div class="kv"><span class="k">metrics-server (nguồn số liệu CPU/RAM)</span><span class="v">Gom số liệu từ kubelet, phục vụ Metrics API cho kubectl top và HPA.</span></div>
  <div class="kv"><span class="k">Cluster Autoscaler (bộ co giãn cụm)</span><span class="v">Thêm node khi có pod Pending vì thiếu chỗ, bớt node dư.</span></div>
  <div class="kv"><span class="k">Karpenter (bộ co giãn node theo pod)</span><span class="v">Mở từng máy theo ràng buộc của pod Pending; có consolidation.</span></div>
  <div class="kv"><span class="k">VPA (bộ tự co giãn dọc)</span><span class="v">Đề xuất hoặc đặt request CPU/RAM; add-on, cần metrics-server.</span></div>
  <div class="kv"><span class="k">Cửa sổ ổn định (stabilization window)</span><span class="v">Thời gian HPA chờ trước khi giảm bản sao (mặc định 300 giây).</span></div>
  <div class="kv"><span class="k">Pod giữ chỗ (overprovisioning)</span><span class="v">Pod pause ưu tiên thấp giữ chỗ, bị đuổi khi pod thật cần.</span></div>
  <div class="kv"><span class="k">Consolidation (gộp node)</span><span class="v">Karpenter dọn node rỗng/dư bằng cách dời pod.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Co giãn có ba tầng: số pod (HPA), cỡ pod (VPA), số node (CA/Karpenter), và mỗi tầng chỉ đọc tín hiệu tầng trước.</li>
<li>HPA tính theo request; không request hoặc không có metrics-server thì TARGETS là &lt;unknown&gt; và không co giãn.</li>
<li>Cluster Autoscaler chỉ thêm node nếu một node mẫu mới làm pod chạy được; nhiều Pending không phải do thiếu máy.</li>
<li>Bớt node bị chặn bởi pod không controller, safe-to-evict=false, PDB; pod giữ chỗ đổi tiền lấy độ trễ thấp.</li>
<li>Karpenter chọn máy theo pod và có budgets/consolidation; VPA ở chế độ Off để đọc đề xuất, đừng chạy cùng HPA trên CPU.</li>
<li>Mỗi bộ co giãn cần một trần (maxReplicas, max nhóm, limits) — trần là cầu dao chống hoá đơn vô hạn.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Horizontal Pod Autoscaling (kubernetes.io)</span><span class="lc-sub">Công thức, dung sai, behavior của HPA — trang gốc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Node Autoscaling (kubernetes.io)</span><span class="lc-sub">Cluster Autoscaler và Karpenter nhìn từ tài liệu Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Resource metrics pipeline (kubernetes.io)</span><span class="lc-sub">Đường đi của số liệu: kubelet → metrics-server → Metrics API.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">README: yêu cầu, cờ, cách cài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Pod priority và preemption</span><span class="lc-sub">Cơ sở của mẹo pod giữ chỗ.</span></span>
</a>
<a class="link-card" href="https://karpenter.sh/docs/concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">🪨</span>
  <span class="lc-body"><span class="lc-title">Karpenter — Concepts</span><span class="lc-sub">NodePool, NodeClaim, disruption: đối chiếu đúng phiên bản bạn cài.</span></span>
</a>

</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: The tenant dossier of two teams on the LabFlow cluster + 🛠 Project milestone 8|||8.5 — 🧪 Lab 8: Hồ sơ namespace của hai đội trên cụm LabFlow + 🛠 Mốc dự án 8",
      slug: "cka-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 8: chạy bộ kiểm chéo 13 phép trên hồ sơ namespace của hai đội (quota, LimitRange, NetworkPolicy chặn mặc định, RBAC theo nhóm), tìm 13 lỗi trong bản hỏng, xem đợt tăng tải chạm khoá quota nào và thử tám luồng mạng, rồi làm Mốc dự án 8 trên cụm của bạn với bốn bằng chứng đo thật và hai tác vụ kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Lab + Project milestone 8</span>
<h2>The tenant dossier of two teams on the LabFlow cluster: thirteen cross-checks, loading workloads through LimitRange and quota, testing each network flow, then proving it on your own cluster — Project milestone 8</h2>
<p class="lead">The four lessons of chapter 8 taught the pieces: ResourceQuota (8.1), LimitRange (8.2), the namespace starter kit + default-deny NetworkPolicy + group-based RBAC (8.3), scaling the cluster (8.4). This lesson joins them into ONE acceptance session: you run a thirteen-check cross-checker over the "tenant dossier" of the two teams team-web and team-iot kept in Git, find the thirteen faults in the broken copy, see which key a load surge hits first in the quota, test eight network flows — then work for real on your own cluster. The result is Project milestone 8 of the LabFlow cluster: one cluster shared by two teams where neither team eats the other's share, calls the other at random, or edits the other's work.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-8-5-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-8-5-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 8: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> (a ResourceQuota is a per-namespace ceiling; a pod is refused at creation time; a quota is a ceiling, not a reservation), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> (a LimitRange fills in defaults, sets min/max bounds and runs BEFORE the quota; declare only a max and the default becomes the max too), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> (a namespace is only a soft fence; the starter kit is quota, LimitRange, default-deny, allow-dns and a group RoleBinding; a cross-team flow must be opened on BOTH sides) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a> (the total quota you promise must be compared with the real capacity of the cluster). This lesson does not re-teach them: it makes you use them together, over one set of files.</p></div>

<h3>1. The brief: a ticket for two teams sharing one cluster</h3>
<p>A scenario invented by this lesson (not a real incident). You are on call for the LabFlow cluster — the three virtual machines <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> built in chapter 2. Two teams are about to move in. The platform team writes a ticket:</p>
<blockquote><p><strong>LAB-8 — Two teams sharing one cluster.</strong> (1) <code>team-web</code> runs web, api, db; <code>team-iot</code> runs an ingest service and an api that collect IoT data. (2) Each team gets a ceiling for CPU/memory/pod count; a developer who forgets the requests still gets sensible defaults, and nobody may eat the whole ceiling with one pod. (3) The network is closed by default: only DNS, traffic inside a team, ingress → web, and exactly ONE cross-team flow: the api of team-web calls the api of team-iot on port 9100. (4) Each group can edit only its own namespace. (5) The two ceilings together must not promise more than the cluster can give. Before you apply anything to the cluster, show me the dossier in Git passing the checker.</p></blockquote>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-cheo.mjs</code> on <code>tot/</code> (must be 13/13 ✓) and on <code>hong/</code>; for each of the 13 faults of <code>hong/</code> write the <em>symptom if you trusted the dossier</em> and the <em>fix</em> (section 4).</li><li>Run <code>02-nap-workload.mjs</code>; point out which pod is refused first during the load surge and <em>which key</em> of the quota hits its ceiling first — the key you guessed, or another? (section 5).</li><li>Run <code>03-ma-tran-mang.mjs</code> on <code>tot/</code> and <code>hong/</code>; explain why <code>team-qa</code> (no starter kit) still cannot reach the <code>db</code> of team-web in the good copy (section 6).</li><li>Run <code>04-kubectl-sinh.sh</code> and understand every line; write the LimitRange for <code>team-ops</code> by hand (section 7).</li><li>(With a cluster) do G0–G5 of section 8 on your cluster: four proofs C1–C4, each with the COMMAND you typed.</li><li>Do the two CKA-style tasks of section 10, passing <code>06-cham-de.mjs</code>.</li><li>Do Project milestone 8 at the end; <code>05-cham-moc8.mjs</code> must print <code>Điểm: 10/10</code> on your dossier.</li></ol>

<h3>2. What the tenant dossier is, and why cross-check it</h3>
<p>"Tenant dossier" is the name this lesson gives to <strong>every file that decides what a team may do on the cluster</strong>: the Namespace and its labels, ResourceQuota, LimitRange, NetworkPolicy, RoleBinding, and the team's workloads. In chapter 0's building it is the <em>apartment lease</em>: the quota is the utility allowance, the LimitRange is the default written down when a tenant forgets to fill in the form, the NetworkPolicy is the doors and pipes between rooms, the RoleBinding is the key that opens only your own flat. Each file is syntactically right on its own; the faults live <strong>where two files disagree</strong> — a LimitRange default so large the quota holds only three pods; a RoleBinding copied from one team to the other without changing the namespace; a cross-team flow opened on one side only. <code>kubectl apply</code> catches syntax; a disagreement only shows when somebody hits the error.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Write the dossier</div><div class="lz-nsub">The files in Git (table below) — the source of truth, not what you typed by hand into the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cross-check (01)</div><div class="lz-nsub">Thirteen checks that find where two files disagree; runs on a laptop, before touching the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trial load (02, 03)</div><div class="lz-nsub">A simulation of the LimitRange → quota chain and of the network flows — still not touching the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Apply to the cluster</div><div class="lz-nsub"><code>kubectl apply</code> — the only step that changes the cluster.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Measure on the cluster</div><div class="lz-nsub"><code>describe pod</code>, <code>describe quota</code>, <code>exec</code> + <code>wget</code>, <code>auth can-i</code> — check what a simulation cannot know.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Record the evidence + tag</div><div class="lz-nsub">Command + result into <code>docs/</code>, then <code>git tag moc-8</code>.</div></div></div>
</div>
<table><thead><tr><th>File in tot/</th><th>Holds</th><th>Taught in</th></tr></thead><tbody>
<tr><td><code>team-web.yaml</code>, <code>team-iot.yaml</code></td><td>per team: Namespace + labels, quota, LimitRange, three base NetworkPolicies, RoleBinding (team-web adds one policy for ingress)</td><td>8.1–8.3</td></tr>
<tr><td><code>cross.yaml</code></td><td>the two policies of ONE cross-team flow: egress in team-web, ingress in team-iot</td><td>8.3</td></tr>
<tr><td><code>workloads.yaml</code></td><td>five Deployments (db, web, api of team-web; ingest, api of team-iot)</td><td>8.1, 8.2</td></tr>
<tr><td><code>world.yaml</code></td><td>system namespaces + running pods, only for the network simulation</td><td>8.3</td></tr>
<tr><td><code>../cum/nodes.yaml</code></td><td>three nodes, allocatable chosen by this lesson (cp1 is tainted so it does not count)</td><td>8.4, 7.2</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>What this simulation keeps and drops.</strong> Kept: the LimitRanger fills in defaults and then checks min/max/ratio, after which the ResourceQuota adds up Used and refuses when it would pass Hard (8.1, 8.2); NetworkPolicies add up, isolate per direction, AND/OR inside <code>from</code>/<code>to</code>, and a connection needs BOTH the source's egress AND the destination's ingress (8.3). Dropped: quota scopes, init containers, ipBlock and named ports, networking between nodes, a real CNI, the scheduler (the checker does not know whether a pod has room on a node — 8.4 and chapter 7 cover that), and every real controller. It is also a SELF-WRITTEN checker holding the LabFlow team's own policy (for example "total requests ≤ 80% of capacity" is this lesson's convention, not a Kubernetes rule).</p></div>

<h3>3. Starter code 1 — 01-kiem-cheo.mjs: thirteen cross-checks</h3>
<p>This is the GOOD copy of the two teams. Look first at a part of it — the quota and LimitRange of <code>team-web</code> — so you see the numbers the cross-check will compare:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-web
spec:
  hard:
    pods: "10"
    requests.cpu: "1500m"
    requests.memory: 2Gi
    limits.cpu: "3"
    limits.memory: 4Gi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults-and-bounds
  namespace: team-web
spec:
  limits:
    - type: Container
      default: { cpu: 250m, memory: 256Mi }
      defaultRequest: { cpu: 100m, memory: 128Mi }
      max: { cpu: "1", memory: 1Gi }
      min: { cpu: 50m, memory: 64Mi }</code></pre>
<p>Thirteen checks, each comparing two or three files. The last column is the lesson that taught it:</p>
<table><thead><tr><th>Check</th><th>What it checks</th><th>Lesson</th></tr></thead><tbody>
<tr><td>K01</td><td>The Namespace has a <code>team</code> label and <code>pod-security.kubernetes.io/enforce</code></td><td>8.3</td></tr>
<tr><td>K02</td><td>The quota has <code>pods</code> + the four requests/limits keys for CPU and memory</td><td>8.1</td></tr>
<tr><td>K03</td><td>The Container LimitRange has default, defaultRequest, max, min for cpu and memory</td><td>8.2</td></tr>
<tr><td>K04</td><td>The LimitRange is self-consistent: min ≤ defaultRequest ≤ default ≤ max</td><td>8.2</td></tr>
<tr><td>K05</td><td>A pod that forgets (and gets the defaults) still fits the quota at least 5 times</td><td>8.1 + 8.2</td></tr>
<tr><td>K06</td><td>There is a default-deny policy for BOTH Ingress AND Egress</td><td>8.3</td></tr>
<tr><td>K07</td><td>allow-dns has the right shape: ONE <code>to</code> element (namespaceSelector AND podSelector), port 53 UDP and TCP</td><td>8.3</td></tr>
<tr><td>K08</td><td>No rule opens to the whole cluster (missing <code>from</code>/<code>to</code>, or a bare <code>namespaceSelector: {}</code>)</td><td>8.3</td></tr>
<tr><td>K09</td><td>The RoleBinding binds the team's own group, a role of edit/view/admin, no cluster-admin, no cluster-wide group</td><td>8.3</td></tr>
<tr><td>K10</td><td>Every object sits in the namespace of its team file</td><td>8.3</td></tr>
<tr><td>K11</td><td>The sum of all quotas' requests ≤ 80% of the allocatable of nodes that can run work</td><td>8.4</td></tr>
<tr><td>K12</td><td>Every workload passes LimitRange → quota with no pod refused</td><td>8.1 + 8.2</td></tr>
<tr><td>K13</td><td>Eight expected network flows: right PASS or BLOCK</td><td>8.3</td></tr>
</tbody></table>
<p>K11 is the shortest to read: it adds up the allocatable of nodes without a blocking taint and compares it with the total quota — the whole rule is a few lines:</p>
<pre><code class="language-javascript">  ['K11', 'Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc', (h) =&gt; {
    const nodes = h.nodes.filter((n) =&gt; !(n.spec?.taints ?? []).some((x) =&gt; x.effect === 'NoSchedule' || x.effect === 'NoExecute'));
    const tong = (k, f) =&gt; f(h.team.filter((d) =&gt; d.kind === 'ResourceQuota').map((q) =&gt; q.spec.hard[k]).filter(Boolean).map(parseQty));
    const sum = (a) =&gt; a.reduce((x, y) =&gt; x + y, 0), e = [];
    for (const [qk, ak] of [['requests.cpu', 'cpu'], ['requests.memory', 'memory']]) {
      const cap = sum(nodes.map((n) =&gt; parseQty(n.status.allocatable[ak]))), dat = tong(qk, sum);
      if (dat &gt; cap * 0.8) e.push(&#96;&#36;{qk}: tổng quota &#36;{fmt(qk, dat)} &gt; 80% của &#36;{fmt(qk, cap)} (= &#36;{fmt(qk, Math.round(cap * 0.8))})&#96;); }
    return e; }],</code></pre>
<p>Run the checker on the good copy (from the root of the lesson repository):</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/01-kiem-cheo.mjs</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/tot
✓ K01 Namespace có nhãn đội + Pod Security enforce
✓ K02 ResourceQuota đủ pods + 4 khoá requests/limits
✓ K03 LimitRange Container có default, defaultRequest, max, min cho cpu và memory
✓ K04 LimitRange tự nhất quán (min ≤ defaultRequest ≤ default ≤ max)
✓ K05 Pod quên khai (mặc định LimitRange) vẫn vừa quota ≥ 5 bản
✓ K06 NetworkPolicy chặn mặc định hai chiều (podSelector {}, không luật)
✓ K07 allow-dns: MỘT phần tử to (namespaceSelector AND podSelector) + cổng 53 UDP và TCP
✓ K08 Không có luật mở cho cả cụm (from/to thiếu, hoặc namespaceSelector: {} trơn)
✓ K09 RoleBinding gắn nhóm của đội với vai edit/view/admin (không cluster-admin, không nhóm toàn cụm)
✓ K10 Mọi đối tượng nằm đúng namespace của tệp đội
✓ K11 Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc
✓ K12 Mọi workload qua LimitRange → ResourceQuota (không pod nào bị từ chối)
✓ K13 Tám luồng mạng mong đợi: đúng QUA/CHẶN (luồng liên đội đủ hai phía)
Tổng: 13/13 phép qua, 0 điểm lỗi</div>
<p>Thirteen ✓ means the files agree <em>under these thirteen checks</em> — it does not mean the cluster will behave. The rest of the lesson is there to show you that gap.</p>

<h3>4. Reading exercise: the thirteen faults of hong/</h3>
<p><code>hong/</code> is a copy of <code>tot/</code> with thirteen broken spots (<code>B01</code>…<code>B13</code>; you do not know where in advance). Run the same checker on it:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/01-kiem-cheo.mjs chay/cka-8-5-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/hong
✗ K01 Namespace có nhãn đội + Pod Security enforce
    → team-iot: thiếu pod-security.kubernetes.io/enforce (baseline|restricted)
✗ K02 ResourceQuota đủ pods + 4 khoá requests/limits
    → team-web: quota thiếu khoá limits.cpu
✗ K03 LimitRange Container có default, defaultRequest, max, min cho cpu và memory
    → team-web: LimitRange thiếu default (cpu và memory)
    → team-web: LimitRange thiếu defaultRequest (cpu và memory)
✗ K04 LimitRange tự nhất quán (min ≤ defaultRequest ≤ default ≤ max)
    → team-iot: spec.limits[0].defaultRequest[cpu]: Invalid value: "300m": default request value 300m is greater than default limit value 250m
✗ K05 Pod quên khai (mặc định LimitRange) vẫn vừa quota ≥ 5 bản
    → team-iot: chỉ 2 pod mặc định vừa quota (hẹp nhất: limits.memory, mỗi pod 800Mi)
    → team-web: chỉ 1 pod mặc định vừa quota (hẹp nhất: requests.cpu, mỗi pod 1)
✗ K06 NetworkPolicy chặn mặc định hai chiều (podSelector {}, không luật)
    → team-iot: không có policy chặn mặc định đủ Ingress + Egress
✗ K07 allow-dns: MỘT phần tử to (namespaceSelector AND podSelector) + cổng 53 UDP và TCP
    → team-web: allow-dns sai dạng (cần đúng MỘT phần tử to có cả namespaceSelector kube-system lẫn podSelector k8s-app=kube-dns, cổng 53 cả UDP và TCP)
✗ K08 Không có luật mở cho cả cụm (from/to thiếu, hoặc namespaceSelector: {} trơn)
    → team-web/allow-all-ingress: from có namespaceSelector: {} trơn ⇒ mọi namespace
✗ K09 RoleBinding gắn nhóm của đội với vai edit/view/admin (không cluster-admin, không nhóm toàn cụm)
    → team-iot: không có RoleBinding trong namespace của mình
    → team-web: devs-edit gắn Group team-iot-devs (cần Group team-web-devs)
    → team-web: devs-edit gắn Group system:authenticated (cần Group team-web-devs)
✗ K10 Mọi đối tượng nằm đúng namespace của tệp đội
    → team-iot.yaml: RoleBinding devs-edit khai namespace team-web, đáng lẽ team-iot
✗ K11 Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc
    → requests.cpu: tổng quota 4500m &gt; 80% của 3600m (= 2880m)
✗ K12 Mọi workload qua LimitRange → ResourceQuota (không pod nào bị từ chối)
    → team-iot: Pod "api-1" is invalid: spec.containers[0].resources.requests[cpu]: Invalid value: "300m": must be less than or equal to cpu limit of 250m
    → team-web: pods "db-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2
    → team-web: pods "web-2" is forbidden: exceeded quota: compute, requested: requests.cpu=1, used: requests.cpu=1, limited: requests.cpu=1500m
✗ K13 Tám luồng mạng mong đợi: đúng QUA/CHẶN (luồng liên đội đủ hai phía)
    → team-web/api-0 → team-iot/api-0:9100/TCP (luồng liên đội DUY NHẤT được mở): mong QUA nhưng CHẶN
    → ingress-nginx/controller-0 → team-web/db-0:5432/TCP (ingress không được chạm DB): mong CHẶN nhưng QUA
    → team-qa/scratch-0 → team-web/db-0:5432/TCP (namespace chưa có bộ khởi tạo): mong CHẶN nhưng QUA
Tổng: 0/13 phép qua, 21 điểm lỗi</div>
<p>Do not read all thirteen at once. For EACH <code>→</code> line ask three questions: <em>who is affected, does it fail LOUDLY or SILENTLY, and which file fixes it?</em> Classifying is the hard part: a "refused" fault is known to the developer at once; a "silent" fault leaves the cluster green but the fence gone.</p>
<table><thead><tr><th>Kind of failure</th><th>What you see</th><th>Example in hong/ (find it in the output)</th></tr></thead><tbody>
<tr><td>Refused at once</td><td>the pod cannot be created; the error sits on the ReplicaSet, not on the Deployment</td><td>K12: over max, request &gt; limit, quota exhausted</td></tr>
<tr><td>Silent (protection lost)</td><td>everything runs, no warning — but the fence has a hole</td><td>K01, K06, K08, K09, K13 (two flows PASS that should BLOCK)</td></tr>
<tr><td>Not broken yet but will break under load</td><td>ceiling too tight or default too big</td><td>K05, K11</td></tr>
<tr><td>The dossier lies about itself</td><td>a copied name/namespace makes two checks report at once</td><td>K09 + K10 (the RoleBinding of team-iot sits in team-web)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying the starter kit from one team to the other and forgetting to change the namespace.</strong> One typo made two checks report at once (K09 and K10), and it is worse: two RoleBindings named <code>devs-edit</code> in the same namespace <code>team-web</code> are ONE object — whichever is applied last overwrites the other. The real result may be that team-web's group loses its access, or that team-iot's group gains edit in team-web. How to avoid it: generate the dossier from ONE template (Kustomize, 8.3) instead of copying by hand, and keep a K10-style check.</p></div>
<p>A compact reading tip: K05 reports "only 1 default pod fits the quota" in team-web <em>as a consequence</em> of B03 — the LimitRange is left with max/min only, so (8.2) the apiserver fills the default with the max itself (1 CPU, 1Gi): a single pod that forgets to declare eats two thirds of the team's requests.cpu. One cause, two reports: read by cause group, not by counting lines.</p>

<h3>5. Starter code 2 — 02-nap-workload.mjs: workloads through LimitRange, then quota, and a load surge</h3>
<p>This simulation loads the five Deployments through the chain from 8.2: the LimitRanger fills in defaults for pods that forgot, checks min/max, then the quota adds up <code>Used</code> and refuses when it would pass <code>Hard</code>. The first part: the normal state of team-web. The second: <code>api</code> grows from 2 to 6 replicas.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication + authorization</span><span class="lz-d">Who is calling, and may they create pods in this namespace (a group RoleBinding).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">LimitRanger fills in</span><span class="lz-d">Any key the developer forgot receives the LimitRange default (8.2).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Min/max/ratio check</span><span class="lz-d">Over a bound, or a request larger than the limit ⇒ refused at once.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">ResourceQuota adds up</span><span class="lz-d">Used + the new pod &gt; Hard on ANY key ⇒ refused; otherwise the new Used is recorded.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Stored in etcd</span><span class="lz-d">The pod exists; only now does the scheduler start looking for a node (chapter 7).</span></div>
</div>
<pre><code class="language-bash">node chay/cka-8-5-lab/02-nap-workload.mjs</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
BỎ QUA: scope của quota, init container, ReplicaSet/controller thật, đồng thời nhiều request, cập nhật cuốn chiếu (maxSurge).
…
--- team-web
✓ nhận  db-1      request 500m/512Mi limit 1/1Gi
✓ nhận  web-1     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  web-2     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  api-1     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-2     request 200m/256Mi limit 500m/512Mi
Resource         Used    Hard
pods             5       10
requests.cpu     1100m   1500m
requests.memory  1280Mi  2Gi
limits.cpu       2500m   3
limits.memory    2560Mi  4Gi
</div>
<p>The two lines <code>web-1</code>, <code>web-2</code> carry the tag <code>[LimitRanger điền]</code> (LimitRanger filled in): the developer forgot, so they got <code>100m/128Mi</code> request and <code>250m/256Mi</code> limit from the LimitRange — without a LimitRange these two pods would be refused by the quota at once (8.1, "must specify"). Now the load surge:</p>
<div class="out">=== Đợt tăng tải: api của team-web lên 6 bản (quota có đủ chỗ không?)
…
--- team-web
✓ nhận  db-1      request 500m/512Mi limit 1/1Gi
✓ nhận  web-1     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  web-2     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  api-1     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-2     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-3     request 200m/256Mi limit 500m/512Mi
✗ chặn  api-4     request 200m/256Mi limit 500m/512Mi
           pods "api-4" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
✗ chặn  api-5     request 200m/256Mi limit 500m/512Mi
           pods "api-5" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
✗ chặn  api-6     request 200m/256Mi limit 500m/512Mi
           pods "api-6" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
Resource         Used    Hard
pods             6       10
requests.cpu     1300m   1500m
requests.memory  1536Mi  2Gi
limits.cpu       3       3
limits.memory    3Gi     4Gi</div>
<p><strong>Guess before reading on:</strong> the quota has four resource keys (requests.cpu, requests.memory, limits.cpu, limits.memory) and one <code>pods</code> key. Which hits its ceiling first? Many guess <code>requests.cpu</code> because "the request decides placement". The output shows the blocking key is <code>limits.cpu=3</code>: <code>api-4</code> asks for another 500m of limit when 3 is already used — while <code>requests.cpu</code> is only at 1300m of 1500m. The reason: across the whole namespace the limits are about 2.3 times the requests (3000m against 1300m), while the two quota ceilings are only 2 times apart (3000m against 1500m) — so the limits key "fills" faster than the requests key. To fix it you must decide whether you <em>want</em> to allow bursting (high limits, raise the limits ceiling) or forbid it (set <code>maxLimitRequestRatio</code> in the LimitRange, 8.2) — not simply raise every key to make the noise stop.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — watching only <code>requests.cpu</code> when you set quota alarms.</strong> A developer meets <code>exceeded quota … limits.cpu</code> while the requests gauge still has 13% free. Alerting must follow the key <em>closest to its ceiling</em> among the quota's keys, not the key you are used to watching. On a real cluster <code>kubectl describe quota</code> prints all four keys side by side — read the whole column.</p></div>

<h3>6. Starter code 3 — 03-ma-tran-mang.mjs: eight flows, good copy and broken copy</h3>
<p>Each row asks "can pod A call pod B on this port?". The simulation applies the rule of 8.3: a connection passes only when the source's egress <em>and</em> the destination's ingress both allow it. The good copy:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Source egress</span><span class="lz-v">A policy selecting the source pod for Egress must have a rule for the destination + port; if no policy selects it, the source is not isolated.</span></div>
  <div class="lz-layer"><span class="lz-k">Destination ingress</span><span class="lz-v">A policy selecting the destination pod for Ingress must have a rule for the source + port — the "fence on the protected side".</span></div>
  <div class="lz-layer"><span class="lz-k">Result</span><span class="lz-v">PASS only when BOTH layers above allow; missing one ⇒ the packet is dropped and the caller sees a timeout.</span></div>
</div>
<pre><code class="language-bash">node chay/cka-8-5-lab/03-ma-tran-mang.mjs</code></pre>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/tot
nguồn                       đích:cổng                     kết quả mong đợi  ghi chú
team-web/api-0              team-iot/api-0:9100/TCP       QUA     QUA       ✓ luồng liên đội DUY NHẤT được mở
team-web/api-0              kube-system/coredns-0:53/UDP  QUA     QUA       ✓ DNS ra CoreDNS
ingress-nginx/controller-0  team-web/web-0:3000/TCP       QUA     QUA       ✓ ingress → web
team-web/api-0              team-web/db-0:5432/TCP        QUA     QUA       ✓ trong cùng đội
team-web/api-0              team-iot/ingest-0:9000/TCP    CHẶN    CHẶN      ✓ cổng/pod khác của đội kia
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
team-iot/api-0              team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ chiều ngược lại
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
ingress-nginx/controller-0  team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ ingress không được chạm DB
                            vì: egress của nguồn cho · ingress của đích KHÔNG cho
team-qa/scratch-0           team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ namespace chưa có bộ khởi tạo
                            vì: egress của nguồn cho · ingress của đích KHÔNG cho
Số luồng lệch mong đợi: 0</div>
<p>The last row deserves a careful read: <code>team-qa/scratch-0</code> has no starter kit at all — its egress is wide open — yet it still cannot reach <code>db-0</code>. Because <strong>the fence sits on the protected side</strong>: the ingress of <code>db-0</code> is isolated and no rule admits <code>team-qa</code>. Protecting one namespace does not require every other namespace to behave. The same row shows the limit: <code>team-qa</code> itself is still bare — whoever lands there can reach the internet and call everything not yet fenced. Now the broken copy:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/03-ma-tran-mang.mjs chay/cka-8-5-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/hong
nguồn                       đích:cổng                     kết quả mong đợi  ghi chú
team-web/api-0              team-iot/api-0:9100/TCP       CHẶN    QUA       ✗ LỆCH luồng liên đội DUY NHẤT được mở
                            vì: egress của nguồn KHÔNG cho · ingress của đích cho
team-web/api-0              kube-system/coredns-0:53/UDP  QUA     QUA       ✓ DNS ra CoreDNS
ingress-nginx/controller-0  team-web/web-0:3000/TCP       QUA     QUA       ✓ ingress → web
team-web/api-0              team-web/db-0:5432/TCP        QUA     QUA       ✓ trong cùng đội
team-web/api-0              team-iot/ingest-0:9000/TCP    CHẶN    CHẶN      ✓ cổng/pod khác của đội kia
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
team-iot/api-0              team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ chiều ngược lại
                            vì: egress của nguồn KHÔNG cho · ingress của đích cho
ingress-nginx/controller-0  team-web/db-0:5432/TCP        QUA     CHẶN      ✗ LỆCH ingress không được chạm DB
team-qa/scratch-0           team-web/db-0:5432/TCP        QUA     CHẶN      ✗ LỆCH namespace chưa có bộ khởi tạo
Số luồng lệch mong đợi: 3</div>
<p>Three rows DIFFER, of two different kinds. The first: the flow that must be open is BLOCKED because the broken copy kept only the ingress side (B13) — a loud failure: the team-web developer will report "calling the iot api hangs" at once. The last two: flows that should be blocked PASS because of the <code>allow-all-ingress</code> policy (B08) — a silent failure, nobody reports it until someone exploits it. Notice that the row <code>team-iot/api-0 → team-web/db-0</code> is still BLOCKED in the broken copy: team-iot's egress is still isolated. The second layer of defence saved one fault — which is why 8.3 asks for default-deny in BOTH directions.</p>

<h3>7. Starter code 4 — a real kubectl generating the base of a third namespace</h3>
<p>A third team <code>team-ops</code> asks to join. The authoring machine has a <code>kubectl</code> client (v1.34.1), so the commands below are REAL, running without a cluster thanks to <code>--dry-run=client</code> (<code>KUBECONFIG</code> points at an empty file so the machine's own config is not read):</p>
<pre><code class="language-bash">bash chay/cka-8-5-lab/04-kubectl-sinh.sh</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- namespace
apiVersion: v1
kind: Namespace
metadata:
  name: team-ops
spec: {}
status: {}
--- quota
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-ops
spec:
  hard:
    limits.cpu: "1"
    limits.memory: 1Gi
    pods: "5"
    requests.cpu: 500m
    requests.memory: 512Mi
status: {}
--- rolebinding
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: devs-edit
  namespace: team-ops
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: edit
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: team-ops-devs</div>
<p>The lines <code>status: {}</code> and <code>spec: {}</code> are kubectl leftovers — dropping them is harmless. Two things to remember: <code>kubectl create quota</code> is faster than writing by hand (in an exam room this is how you do it), but <strong>there is no <code>create limitrange</code> command</strong> — you must write a LimitRange by hand or copy it from the documentation page. The hand-written part for team-ops (also part of the solution of task A in section 10):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: team-ops
spec:
  limits:
    - type: Container
      default: { cpu: 200m, memory: 128Mi }
      defaultRequest: { cpu: 100m, memory: 64Mi }</code></pre>
<p>Every YAML file of the lesson (the <code>hong/</code> ones too) is read back with js-yaml to make sure there is no indentation error:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/07-doc-yaml.mjs</code></pre>
<div class="out">Tổng: 21 tệp, 96 tài liệu, đọc không lỗi (kể cả hong/)</div>

<h3>8. On your cluster: apply the dossier, four proofs, clean up (commands for the learner — not run on the authoring machine)</h3>
<p>You need the three-VM cluster built in chapter 2 (or the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> — but see the CNI note at G3). Your dossier lives in <code>labflow-cluster/moc8/hoso/tot/</code>: copy it from <code>chay/cka-8-5-lab/tot/</code> and adjust to your real names if they differ. <strong>The authoring machine has no cluster</strong>, so every block below is a command for YOU to type; the "you should see" part is described in words from the documentation, not output I captured.</p>
<p><strong>G0 — apply the dossier.</strong></p>
<pre><code class="language-bash"># G0: apply the dossier (run from labflow-cluster/moc8, where hoso/tot/ is a copy of tot/)
kubectl apply -f hoso/tot/team-web.yaml -f hoso/tot/team-iot.yaml -f hoso/tot/cross.yaml
kubectl get ns team-web team-iot --show-labels
kubectl get resourcequota,limitrange,networkpolicy,rolebinding -n team-web</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> both namespaces <code>team-web</code> and <code>team-iot</code> are <code>Active</code>, the labels column shows <code>team=…</code> and <code>pod-security.kubernetes.io/enforce=baseline</code>. In <code>team-web</code>: one ResourceQuota <code>compute</code>, one LimitRange <code>defaults-and-bounds</code>, five NetworkPolicies (<code>default-deny-all</code>, <code>allow-dns-egress</code>, <code>allow-same-namespace</code>, <code>allow-from-ingress-controller</code> and <code>allow-egress-to-iot-api</code> from <code>cross.yaml</code>), one RoleBinding <code>devs-edit</code>. <strong>Done when</strong> no line reports an error and the counts match.</p></div>
<p><strong>G1 — C1: the LimitRange fills in for you.</strong></p>
<pre><code class="language-bash"># G1 (C1): a pod that forgot resources — the LimitRange fills them in
kubectl run thu --image=busybox:1.36 -n team-web -- sleep 3600
kubectl get pod thu -n team-web -o jsonpath='{.spec.containers[0].resources}'
kubectl describe pod thu -n team-web | grep -i limit-ranger</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the printed JSON has <code>requests</code> (<code>cpu</code> 100m, <code>memory</code> 128Mi) and <code>limits</code> (<code>cpu</code> 250m, <code>memory</code> 256Mi) although the <code>run</code> command declared nothing; the grep prints the annotation <code>kubernetes.io/limit-ranger</code> whose value starts with <code>LimitRanger plugin set:</code> and mentions the request and limit of container <code>thu</code>. Because the namespace has the label <code>warn: restricted</code>, <code>run</code> may print an extra <code>Warning</code> about Pod Security — that is a warning, not an error (8.3). <strong>Done when</strong> the four numbers match your LimitRange.</p></div>
<p><strong>G2 — C2: the load surge meets the quota.</strong></p>
<pre><code class="language-bash"># G2 (C2): scale api to 8 replicas — which key does the quota block on?
kubectl create deployment api --image=nginx:1.27 --replicas=2 -n team-web
kubectl set resources deployment api -n team-web --requests=cpu=200m,memory=256Mi --limits=cpu=500m,memory=512Mi
kubectl rollout status deployment api -n team-web --timeout=120s
kubectl scale deployment api -n team-web --replicas=8
kubectl get deployment api -n team-web
kubectl describe quota compute -n team-web
kubectl describe rs -n team-web | grep -i "exceeded quota"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the READY column of Deployment <code>api</code> never reaches 8/8. A calculation for you to re-check: the <code>limits.cpu</code> ceiling is 3, pod <code>thu</code> holds 250m, each api pod holds 500m, so at most (3 − 0.25) / 0.5 = 5.5 ⇒ 5 api pods (if no other pod is in the namespace). <code>describe quota</code> shows <code>limits.cpu</code> with <code>Used</code> close to <code>Hard</code> (3) while <code>requests.cpu</code> still has room; the grep finds a ReplicaSet <code>FailedCreate</code> event containing <code>exceeded quota: compute</code>, <code>requested: limits.cpu=500m</code>. <strong>Done when</strong> you can say the blocking key is <code>limits.cpu</code> and explain why it is not <code>requests.cpu</code> (section 5).</p></div>
<p><strong>G3 — C3: one flow open, one stranger namespace blocked.</strong></p>
<pre><code class="language-bash"># G3 (C3): the cross-team flow is open, and a stranger namespace is blocked
kubectl create namespace team-qa
kubectl run api -n team-iot --image=busybox:1.36 --labels=app=api -- sh -c 'echo ok &gt; /tmp/index.html &amp;&amp; httpd -f -p 9100 -h /tmp'
kubectl expose pod api -n team-iot --port=9100
# the label app=api on client is DELIBERATE: it must match the podSelector of allow-egress-to-iot-api (change the label and the cross-team flow is blocked)
kubectl run client -n team-web --image=busybox:1.36 --labels=app=api -- sleep 3600
kubectl run scratch -n team-qa --image=busybox:1.36 -- sleep 3600
kubectl exec -n team-web client -- wget -q -T 3 -O- http://api.team-iot:9100
kubectl exec -n team-qa scratch -- wget -q -T 3 -O- http://api.team-iot:9100</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first <code>exec</code> (from <code>team-web</code>) prints <code>ok</code>; the last (from <code>team-qa</code>) hangs for about 3 seconds, then ends with a timeout error and does NOT print <code>ok</code> — the packets are dropped silently rather than rejected, so the sign of a network block is a timeout, not "connection refused". If <code>wget</code> reports a syntax error (such as <code>invalid option</code>, or prints its usage text), that is a busybox flag problem, not a NetworkPolicy: the flags <code>httpd -f -p 9100 -h /tmp</code> and <code>wget -q -T 3 -O-</code> were test-run on busybox:1.36.1 and work; note that was a test in a plain container, not a NetworkPolicy test. The label <code>app=api</code> on pod <code>client</code> is deliberate: the policy <code>allow-egress-to-iot-api</code> opens egress only to pods carrying this label, so changing the label blocks the cross-team flow and you would think the network config is broken. <strong>An honest note:</strong> a NetworkPolicy only works if the cluster's CNI enforces it (lesson 6.2). If your last command prints <code>ok</code>, your CNI does not enforce policies — C3 is NOT met; write exactly that in the README instead of entering <code>ketQua: true</code>. <strong>Done when</strong> the two commands give the two different results above.</p></div>
<p><strong>G4 — C4: a team group can edit only its own namespace.</strong></p>
<pre><code class="language-bash"># G4 (C4): what the group team-web-devs may do, and where
kubectl auth can-i create deployments -n team-web --as=an --as-group=team-web-devs
kubectl auth can-i create deployments -n team-iot --as=an --as-group=team-web-devs
kubectl auth can-i delete resourcequota compute -n team-web --as=an --as-group=team-web-devs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> three answers in order: <code>yes</code>, <code>no</code>, <code>no</code>. The flags <code>--as</code> and <code>--as-group</code> are impersonation: you are the cluster admin so you may try it. The third is <code>no</code> because the <code>edit</code> role may only READ quotas, not change or delete them — a team group cannot raise its own ceiling. <strong>Done when</strong> exactly <code>yes</code>/<code>no</code>/<code>no</code>.</p></div>
<p><strong>G5 — clean up.</strong></p>
<pre><code class="language-bash"># G5: clean up (keep the two namespaces and the starter kit — the milestone needs them)
kubectl delete deployment api -n team-web
kubectl delete pod thu client -n team-web
kubectl delete pod,svc api -n team-iot
kubectl delete namespace team-qa</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> each command prints a <code>deleted</code> line; <code>get ns</code> shows only team-web, team-iot and the system namespaces (plus any other namespace you made yourself). <strong>Done when</strong> <code>team-qa</code> is gone and no test pod is left in the two team namespaces.</p></div>

<h3>9. 💡 Hints — three levels, open one at a time</h3>
<ul><li><strong>Level 1 (how to think):</strong> group faults by the <em>file that was changed</em>: B01, B04, B05, B06, B10, B11 in <code>team-iot.yaml</code>; B02, B03, B07, B08, B09 in <code>team-web.yaml</code>; B12 in <code>workloads.yaml</code>; B13 in <code>cross.yaml</code>. Each <code>→</code> line is a "fact", not the answer. For each fault ask: <em>loud or silent?</em></li><li><strong>Level 2 (narrowing down):</strong> loud (a developer will see an error): K12 (pod refused), the first row of K13 (the cross-team flow hangs). Silent: K01, K06, K08, K09, the last two rows of K13. Not broken yet but will break under load: K05, K11. K09 and K10 point at ONE copy-paste fault.</li><li><strong>Level 3 (close to the solution):</strong> B01 is one deleted label line; B04 is one number (300m) larger than the number next to it (250m); B07 is one extra dash before <code>podSelector</code>; B10 is one word in <code>namespace:</code>; B12 is a two instead of a one. The exact fixes are in the solution part. For 02 and 03: read the first <code>✗ chặn</code> line and the <code>vì:</code> line before looking at the Used/Hard table.</li></ul>

<h3>10. CKA-style tasks (practice tasks written for this lesson — not real exam tasks)</h3>
<p>Two short tasks, each with a suggested time. The real exam is different and not published; these train the speed of writing quotas, LimitRanges and NetworkPolicies. The real exam usually lets you consult the official documentation — check the current rules on the Linux Foundation exam page. The namespace <code>team-ops</code> does not exist yet: you must create it (task A).</p>
<div class="callout ok"><p><strong>Task A (8 minutes).</strong> Create the namespace <code>team-ops</code>. In it create a ResourceQuota <code>compute</code>: <code>pods</code> 5, <code>requests.cpu</code> 500m, <code>requests.memory</code> 512Mi, <code>limits.cpu</code> 1, <code>limits.memory</code> 1Gi; and a Container LimitRange <code>defaults</code>: default limit cpu 200m, memory 128Mi; default request cpu 100m, memory 64Mi. The consequence must be right: a pod that declares NO resources is accepted, but only 5 such pods fit. Save everything to <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Task B (7 minutes).</strong> In <code>team-ops</code>: default-deny in both directions; allow pods inside <code>team-ops</code> to talk to each other; allow every pod to call DNS to CoreDNS (<code>kube-system</code>, label <code>k8s-app=kube-dns</code>) on both UDP and TCP port 53. Consequence: team-ops pods cannot call pods in <code>team-web</code>, and the other way round. Save to <code>de-thi/nop-b-….yaml</code>.</p></div>
<p>The grader <code>06-cham-de.mjs</code> is a SIMULATION: it reads the submitted YAML, tries six pods that declare no resources through the LimitRange and then the quota (task A), and five network flows (task B). Run it on three sample submissions per task — one right, two wrong in the usual ways (the unit <code>512m</code> instead of <code>512Mi</code>; a missing LimitRange; a missing TCP port for DNS; a missing egress direction):</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/06-cham-de.mjs A chay/cka-8-5-lab/de-thi/nop-a-dung.yaml A chay/cka-8-5-lab/de-thi/nop-a-sai-don-vi.yaml A chay/cka-8-5-lab/de-thi/nop-a-thieu-limitrange.yaml B chay/cka-8-5-lab/de-thi/nop-b-dung.yaml B chay/cka-8-5-lab/de-thi/nop-b-quen-tcp.yaml B chay/cka-8-5-lab/de-thi/nop-b-quen-egress.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-sai-don-vi.yaml: CHƯA ĐẠT
  ✗ quota requests.memory = 512m (= 0.512 byte) — đề yêu cầu 512Mi
  ✗ 5/6 pod thử (không khai resources) sai kết quả; đầu tiên là pod 1: mong được nhận nhưng bị chặn: pods "thu-1" is forbidden: exceeded quota: compute, requested: requests.memory=64Mi, used: requests.memory=0, limited: requests.memory=512m
Tác vụ A — nop-a-thieu-limitrange.yaml: CHƯA ĐẠT
  ✗ thiếu LimitRange trong team-ops
  ✗ 5/6 pod thử (không khai resources) sai kết quả; đầu tiên là pod 1: mong được nhận nhưng bị chặn: pods "thu-1" is forbidden: failed quota: compute: must specify limits.cpu for: c; limits.memory for: c; requests.cpu for: c; requests.memory for: c
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-quen-tcp.yaml: CHƯA ĐẠT
  ✗ team-ops/app-0 → kube-system/coredns-0:53/TCP: mong QUA, mô phỏng cho CHẶN
Tác vụ B — nop-b-quen-egress.yaml: CHƯA ĐẠT
  ✗ team-ops/app-0 → team-web/api-0:4000/TCP: mong CHẶN, mô phỏng cho QUA</div>
<p>A model solution is at the end of the lesson. Finish first, then open it.</p>

<h3>11. Marking rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Met when</th></tr></thead><tbody>
<tr><td>Reading the faults of <code>hong/</code></td><td>3</td><td>all 13 faults have the right "symptom" and "fix"; classified loud / silent / not yet broken (section 4)</td></tr>
<tr><td>Quota during the load surge</td><td>1</td><td>names the key that hits its ceiling first (<code>limits.cpu</code>) and why (the namespace-wide limit/request ratio &gt; the ratio of the two ceilings)</td></tr>
<tr><td>Network matrix</td><td>1.5</td><td>explains two things: why <code>team-qa</code> cannot reach the db although it is bare; why a cross-team flow needs both sides</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>submissions A and B both pass <code>06-cham-de.mjs</code></td></tr>
<tr><td>Proof on a real cluster</td><td>3.5</td><td>output of G1–G4 with the COMMAND; G3 has two different results (or honestly states that the CNI does not enforce policies); G5 cleaned up</td></tr>
</tbody></table>
<p>The rubric of Project milestone 8 (next part) is a DIFFERENT one, machine-marked by <code>05-cham-moc8.mjs</code>; the rubric here is for the lab part.</p>

<h3>12. What static checks catch, what they miss — and things that really happened</h3>
<table><thead><tr><th>A static checker CATCHES</th><th>A static checker MISSES</th></tr></thead><tbody>
<tr><td>two files that disagree (a default bigger than the ceiling, a wrongly copied namespace, one side of a flow missing)</td><td>whether the real cluster matches the files — someone may have hand-edited the quota with <code>kubectl edit</code> or added a policy</td></tr>
<tr><td>wide-open rules, cluster-wide groups, missing default-deny</td><td>whether the CNI really enforces NetworkPolicy (only the G3 measurement can tell)</td></tr>
<tr><td>total quota promising more than capacity under the lesson's 80% convention</td><td>whether a node really has room for the pod: the scheduler also weighs taints, affinity, free memory (chapter 7)</td></tr>
<tr><td>workloads refused by LimitRange/quota in the simulation</td><td>other admission webhooks, the real Pod Security, and how controllers need spare room during a rolling update</td></tr>
</tbody></table>
<p>Two real stories show that gap. One: according to the k8s.af collection, the Reddit "Pi-Day" outage of 14/03/2023 happened when upgrading a cluster from 1.23 to 1.24: the label <code>node-role.kubernetes.io/master</code> was gone, and network configuration that relied on that label chose wrongly. Every file was syntactically right; only a <em>key name</em> changed. The lesson for this dossier is this lesson's own inference (it is not in the original story): your NetworkPolicies pick namespaces by the label <code>kubernetes.io/metadata.name</code> and your RoleBindings pick by group name — key and group names the simulation takes for granted; after every cluster upgrade (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) rerun the checker AND the four measurements C1–C4. Two, cuongthai.com's own incident of 18/08/2026: the build was green, the push was green, the swap was green, yet the API was dead with 502 for about seven minutes because of the wrong Dockerfile — "a green build does not mean the image runs". This lab's version: <em>a green dossier does not mean the fence is real</em>. That is why milestone 8 demands both: a dossier that passes the cross-check AND proof measured on the cluster.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating a 13/13 score as proof that the cluster is safe.</strong> The checker reads files, not the cluster. A colleague who hand-edits the quota on the cluster (to be quick at midnight) makes Git and the cluster differ and none of the 13 checks knows. How to avoid it: keep Git as the source of truth (the cluster receives changes only through <code>apply</code> from Git — GitOps is taught in the Kubernetes course, in progress), and compare the cluster with Git regularly (<code>kubectl diff -f</code> needs a real cluster, so this lab cannot run it on the authoring machine).</p></div>

<h3>13. With cuongthai.com: one VPS, one Compose, one script — and when this machinery is worth it</h3>
<p>cuongthai.com has only one "team" — you — so there are no two namespaces to fence apart, and the dossier of this lesson is not needed there yet. What it does have is a hand-built version of the same ideas: per-person/day token ceilings and per-day money ceilings for the AI features (a quota at the application layer); a storage + email "sandbox" when not in production, after the 10/10/2026 incident when test junk landed on the production bucket and real email went out (an environment boundary made of configuration — what a separate namespace for the test environment with quota and policy would do with infrastructure); a post-deploy smoke test that blocks 404 (like this lab's checker: verify before you trust). And the 23/09/2026 incident — a script pushed <code>HEAD</code> at push time instead of the exact commit it deployed, so 26 commits that were never deployed slipped onto GitHub — is why milestone 8 demands <code>git tag moc-8</code>: pin exactly what was graded, do not grade one thing and hand in another.</p>
<p>When the whole set is worth it: two or more teams (or dev/staging/prod) share one cluster and someone is responsible for running it; an outsourcing project splits a cluster among modules; or a platform team "sells" namespaces to application teams. When it is not yet needed: one web owned by one person on one VPS like cuongthai.com — there, per-service memory limits in Compose, watching RAM/disk and a deploy script with a pin are enough, and far cheaper than a cluster.</p>

<h3>14. How it is done at a company</h3>
<ul><li><strong>The dossier lives in Git, one template for every team.</strong> Adding a team = opening a pull request into an overlay folder; a checker like 01 runs in the pipeline and turns red on a missing quota, LimitRange, default-deny or valid group. Nobody types into the cluster by hand.</li><li><strong>Numbers have a basis and a signature.</strong> Quotas rest on real usage (Prometheus, <code>kubectl top</code>) and an agreement with the team; whether the total quota may exceed capacity is a deliberate decision by the administrator, written down — not a random side effect.</li><li><strong>Change through a change request.</strong> Raising a quota, opening another cross-team flow, changing a role — all go through a reviewed change request; the right to change quotas/policies belongs to the platform group only, application teams do not have it; <code>cluster-admin</code> belongs to a few people, with a recorded emergency path.</li><li><strong>Re-verify after every upgrade or CNI change.</strong> Rerun the same measurements as C1–C4: team A calling team B must be blocked, DNS must pass, a pod that forgets must receive defaults. Alert when the <code>Used</code>/<code>Hard</code> of the key nearest its ceiling passes a threshold.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but the starter kit, quota, NetworkPolicy and mapping the company's groups to Kubernetes groups remain your team's job; read the provider's documentation to learn what enforces NetworkPolicy and how to enable it.</li></ul>
<p><strong>How an intern DevOps meets this in the first week on a project:</strong> a ticket like "open a namespace for team X" or "our team cannot call the other team's api". Your job is to copy the template of the nearest team through a pull request, change the names, run the checker, attach the result to the ticket, then wait for a reviewer — no hand-typed <code>kubectl apply</code>, no raising a quota on someone's behalf. For the "cannot call" ticket: ask about both sides (the source's egress, the destination's ingress), check DNS, and tell a timeout (policy) from connection refused (nobody listening) before concluding.</p>

<h3>15. What an interviewer will ask</h3>
<ul><li><strong>(Intern/fresher) A developer says "the deploy is green but there are no pods" and the log says <code>exceeded quota</code>. What do you do first?</strong> Model answer: <code>describe rs</code> to read the exact error (it is on the ReplicaSet, not the Deployment) → see which key is full → <code>describe quota</code> for Used/Hard → ask the namespace owner before raising the ceiling. Dig deeper: "why does the quota block on <code>limits.cpu</code> while requests still has room?" — the workload's limit/request ratio is higher than the ratio of the two ceilings. Common mistake: looking only at the Deployment, or raising the quota yourself to "get past it".</li><li><strong>(Intern/fresher) How does a LimitRange differ from a ResourceQuota?</strong> Model answer: a LimitRange applies to each container/pod/PVC — it fills in defaults and sets min/max bounds; a quota applies to the TOTAL of the namespace; the LimitRange runs before the quota so it can rescue a pod that forgot. Dig deeper: "a namespace has a quota that demands requests but no LimitRange — the developer forgot, what happens?" — the pod is refused at once. Common mistake: saying a LimitRange limits the namespace total.</li><li><strong>(1–2 years) Default-deny is in place and a developer says calling another team's api hangs. What do you check?</strong> Model answer: a cross-team flow must be open on BOTH sides (source egress, destination ingress); selectors of the right shape (namespaceSelector and podSelector in the SAME element is AND); DNS still passes; the right port. A hang (timeout) is the sign of dropped packets — a policy; "connection refused" means nobody is listening. Dig deeper: "is the NetworkPolicy surely enforced?" — only if the CNI supports it (Calico, Cilium…); measure with a test pair of pods. Common mistake: fixing one side only; confusing two separate elements (OR) with one element (AND).</li><li><strong>(3+ years) You split one cluster among five teams: when do you split the cluster instead of just namespaces?</strong> Model answer: a namespace is a soft fence — they share the control plane, cluster-scoped objects (CRDs, StorageClasses, webhooks), the kernel and nodes unless separated. Split when strong isolation is needed (compliance, sensitive data), when teams need different CRD/Kubernetes versions, or when one team makes the whole control plane "noisy"; in exchange, the cost of operations, upgrades and monitoring multiplies by the number of clusters. Dig deeper: "may the total quota exceed capacity?" — yes, if it is a deliberate decision (overcommit), with alerts and a procedure for when a real ceiling is hit. Common mistake: "one cluster per team is always safer" while ignoring the ×N upgrade cost.</li></ul>

<h3>16. 🚀 Extra challenge</h3>
<ul><li>Add a check <strong>K14</strong> to <code>checks.mjs</code>: every Deployment must declare <code>resources.limits</code> explicitly (not rely on defaults) — and try it on <code>tot/</code>: how many of the lesson's workloads break the rule? Do you agree with that policy, and why (8.2: defaults are a safety net, not a plan)?</li><li>Add <code>maxLimitRequestRatio</code> to the LimitRange of team-web (lesson 8.2) so that <code>api</code> (500m/200m) is refused at once in <code>02</code>; fix <code>api</code> to pass and rerun the surge: does the first blocking key change?</li><li>Add a third team <code>team-ops</code> to the dossier with Kustomize (the template of lesson 8.3), run 01: which check flips first when the total quota of the three teams passes 80% of capacity?</li></ul>

<h3>🛠 Project milestone 8 — a standard namespace for two teams: quota, LimitRange, default-deny NetworkPolicy</h3>
<p>This milestone applies to the project topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–7). Milestone 7 proved you can <em>control</em> where a pod sits; milestone 8 proves you can <em>divide a cluster between two teams</em> — each with a ceiling, defaults, a network fence and a permission group — and proves it with both files and measurements. So the grader can be shared, every topic keeps two teams named <code>team-web</code> and <code>team-iot</code> as in <code>tot/</code>; your topic decides the <em>explanations</em> in the README (the table at the end of this part).</p>
<h3>✅ Required for the milestone</h3>
<ol><li>The folder <code>labflow-cluster/moc8/</code> in Git holds: <code>hoso/tot/</code> (the tenant dossier of YOUR CLUSTER, copied from <code>tot/</code> and adjusted), <code>cum/nodes.yaml</code> (the REAL allocatable of your three nodes, taken with <code>kubectl describe node w1 | grep -A6 Allocatable</code> — do not keep the sample numbers), <code>ho-so-moc8.yaml</code>, <code>docs/kiem-cheo.txt</code> (output of 01 on your dossier, 0 ✗ checks), <code>docs/nap-workload.txt</code> (02), <code>docs/ma-tran-mang.txt</code> (03), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc8.txt</code> and <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> prints 0 ✗ checks BEFORE you apply anything to the cluster (you may add checks of your own, as long as the README explains them). Run the programs from <code>labflow-cluster/moc8</code> after linking the lesson files once: <code>ln -s &lt;path&gt;/chay chay</code> (add <code>chay</code> to <code>.gitignore</code>), then type <code>node chay/cka-8-5-lab/…</code>; without the link they stop with <code>ENOENT</code>. K11 reads <code>chay/cka-8-5-lab/cum/nodes.yaml</code>, so put your real allocatable numbers in that file too, not only in your own <code>cum/nodes.yaml</code>.</li><li>Both teams have the full set: a quota with all keys, a consistent LimitRange, default-deny in both directions, a correctly shaped allow-dns, a RoleBinding for the team's own group; exactly ONE cross-team flow, open on both sides.</li><li>The total requests of the two quotas ≤ 80% of the real allocatable of the nodes that can run work (K11 on your real numbers); the README says what you based the quota numbers on (estimated usage, an assumed agreement with the team).</li><li>Four proofs C1–C4 measured on your cluster, each with the COMMAND you typed: C1 the LimitRange fills in defaults; C2 an <code>exceeded quota</code> event with the blocking key; C3 two different results for the cross-team flow and the stranger namespace (or an honest note that the CNI does not enforce policies); C4 the three <code>auth can-i</code> answers.</li><li>The two CKA-style tasks of section 10 pass <code>06-cham-de.mjs</code>.</li><li><code>node 05-cham-moc8.mjs ho-so-moc8.yaml</code> prints <code>Điểm: 10/10</code>. The score is real — if an item cannot be done, write the reason in the README instead of filling it in to look good. The README lists the command for each field, a paragraph "what unexpected thing happened" and the <code>deTai</code> field with one line from the table below. The repo has the tag <code>moc-8</code> (pin exactly what was graded — remember the 23/09/2026 incident in section 13).</li></ol>
<h3>⭐ Advanced (optional)</h3>
<ul><li>Build two Kustomize overlays for the two teams from ONE base (the template of lesson 8.3), and prove that <code>kubectl kustomize</code> produces the files of <code>tot/</code> (compare with <code>diff</code>).</li><li>Add a third team <code>team-ops</code> (section 7) and write in the README: which check of 01 flips, and which number in <code>nodes.yaml</code>/quota you had to change to pass again.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 project</td><td>A three-row table: which services of the project go into team-web and which into team-iot; why a team of five students should still have default-deny + quota (the team truly becomes "two teams" once CI runs inside the cluster); and a paragraph on why the team does not need to split the cluster yet</td></tr>
<tr><td>(b) A "pretend bank" cluster</td><td>Add a check K14 of your own (for example: the payment service accepts connections only from the api) and write the change-request procedure for opening one more cross-team flow</td></tr>
<tr><td>(c) A two-team cluster with quota and default-deny NetworkPolicy</td><td>This is the topic closest to the milestone: add the scenario "team iot eats its whole quota" (measured like C2 on team-iot) and an analysis of which key blocks first, and why</td></tr>
<tr><td>(d) A cluster with a fake GPU node for AI work</td><td>Write how a quota counts extended resources (a <code>requests.</code> key + the resource name, lesson 8.1) and why the taint/label of milestone 7 chooses nodes while the quota of milestone 8 counts amounts — two different fences, and you need both</td></tr>
<tr><td>(e) Your own choice</td><td>2–3 sentences: who the two "teams" are in your topic, what the single cross-team flow is, and which command measures that fence</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-cheo.mjs</code> on your dossier prints 0 ✗ checks before you apply to the cluster, with real numbers in <code>nodes.yaml</code>.</li><li>C1–C4 all have a command and a result; C3 has two different results or an honest reason it was not met; G5 is cleaned up (or the README says exactly what you kept and why).</li><li><code>05-cham-moc8.mjs</code> prints <code>Điểm: 10/10</code>, the README has a command for each field; the repo has the tag <code>moc-8</code>.</li></ul></div>
<h3>📤 Hand-in</h3>
<ul><li>the repo link + the tag <code>moc-8</code></li><li>the file <code>docs/kiem-cheo.txt</code> and the last line of <code>docs/cham-moc8.txt</code></li></ul>
<p>A completed milestone sample: this is a SAMPLE dossier written by this lesson (not measured numbers) so you see the shape of the file you must fill in; the paths in it are paths of the lesson repository — in your repo they become <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-8-5-lab/tot     # thư mục hồ sơ namespace của BẠN (ở repo bạn: hoso/tot)
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl run thu --image=busybox:1.36 -n team-web -- sleep 3600 &amp;&amp; kubectl describe pod thu -n team-web", ketQua: true }
  - { ma: C2, lenh: "kubectl scale deploy api -n team-web --replicas=6 &amp;&amp; kubectl describe rs -n team-web", ketQua: true }
  # C3 cần HAI lệnh: luồng liên đội mở (in ok) và namespace lạ bị chặn (timeout) — ghi cả hai kết quả trong README
  - { ma: C3, lenh: "kubectl exec -n team-web client -- wget -q -T 3 -O- http://api.team-iot:9100 ; kubectl exec -n team-qa scratch -- wget -q -T 3 -O- http://api.team-iot:9100", ketQua: true }
  - { ma: C4, lenh: "kubectl auth can-i create deployments -n team-iot --as=an --as-group=team-web-devs", ketQua: true }
deThi:
  A: chay/cka-8-5-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-8-5-lab/de-thi/nop-b-dung.yaml
readme: { lenhChoTungTruong: true }</code></pre>
<p>The C3 sample needs TWO commands, because one alone proves nothing: the <code>exec</code> from <code>team-web/client</code> must print <code>ok</code> (the cross-team flow is open), and the one from <code>team-qa/scratch</code> must time out without printing <code>ok</code> (the stranger namespace is blocked). Both use the pod and the Service DNS name from G3 (<code>api.team-iot</code>); a bare pod like <code>scratch</code> has no DNS name of the form <code>pod.namespace</code>.</p>
<p>The grader 05 is a SIMULATION: it reads the submitted dossier and applies this lesson's rubric (five groups × 2 points; it recomputes the cross-check and the two tasks rather than trusting self-reported scores) — it is not a Kubernetes or Linux Foundation rubric. Run it on the sample dossier and on the sample faulty dossier (broken dossier, missing C3 command, task A with a wrong unit, task B without TCP, README without commands); then run it on yours:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/05-cham-moc8.mjs chay/cka-8-5-lab/ho-so-moc8-mau.yaml
node chay/cka-8-5-lab/05-cham-moc8.mjs chay/cka-8-5-lab/ho-so-moc8-loi.yaml</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc8-mau.yaml
✓ 1 Hồ sơ nhất quán: nhãn, quyền, đúng namespace, tổng quota vừa cụm: 2/2  (4/4 phép)
✓ 2 Quota + LimitRange: đủ khoá, nhất quán, pod quên khai vẫn vừa, workload qua: 2/2  (5/5 phép)
✓ 3 Mạng: chặn mặc định, DNS đúng dạng, không mở toang, luồng liên đội đủ hai phía: 2/2  (4/4 phép)
✓ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh kubectl và kết quả: 2/2  (4/4 bằng chứng)
✓ 5 Hai tác vụ kiểu CKA (0,5 mỗi tác vụ) + README ghi lệnh cho từng trường (1): 2/2  (A đạt, B đạt, README đủ)
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc8-loi.yaml
✗ 1 Hồ sơ nhất quán: nhãn, quyền, đúng namespace, tổng quota vừa cụm: 0/2  (0/4 phép)
✗ 2 Quota + LimitRange: đủ khoá, nhất quán, pod quên khai vẫn vừa, workload qua: 0/2  (0/5 phép)
✗ 3 Mạng: chặn mặc định, DNS đúng dạng, không mở toang, luồng liên đội đủ hai phía: 0/2  (0/4 phép)
✗ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh kubectl và kết quả: 1/2  (2/4 bằng chứng)
✗ 5 Hai tác vụ kiểu CKA (0,5 mỗi tác vụ) + README ghi lệnh cho từng trường (1): 0/2  (A chưa, B chưa, README thiếu)
Điểm: 1/10</div>
<p>The faulty dossier scores 1/10: the broken dossier sends the first three groups to 0, and only the two proofs that have a <code>kubectl</code> command and ketQua true count. Note the grader knows only the files you hand in — <code>ketQua: true</code> is your own claim, and the README with a command per field is where a reviewer re-checks that claim.</p>

<h3>✅ Model solution (read only after you finish)</h3>
<p><strong>(1) The thirteen faults of <code>hong/</code></strong> — per line: file, symptom if you trusted the dossier, fix:</p>
<table><thead><tr><th>Fault</th><th>Where it was broken and the symptom</th><th>Fix</th></tr></thead><tbody>
<tr><td>B01 (K01)</td><td><code>team-iot.yaml</code>: the namespace lost its <code>pod-security.kubernetes.io/enforce</code> label — a silent failure: no error anywhere, Pod Security simply enforces nothing there (the cluster uses its default configuration)</td><td>add <code>enforce: baseline</code> back</td></tr>
<tr><td>B02 (K02)</td><td><code>team-web.yaml</code>: the quota lacks <code>limits.cpu</code> — there is no ceiling on the total CPU limit; silent, and pods are not even required to declare a CPU limit</td><td>add <code>limits.cpu: "3"</code></td></tr>
<tr><td>B03 (K03, dragging K05)</td><td><code>team-web.yaml</code>: the LimitRange keeps only <code>max</code>/<code>min</code> — per 8.2 the defaults become the max itself: a pod that forgets gets 1 CPU / 1Gi, eating two thirds of the team's <code>requests.cpu</code></td><td>declare <code>default</code> and <code>defaultRequest</code> again</td></tr>
<tr><td>B04 (K04)</td><td><code>team-iot.yaml</code>: <code>defaultRequest.cpu</code> 300m is larger than <code>default.cpu</code> 250m — on a real cluster the apiserver rejects the LimitRange itself at <code>apply</code> (8.2), so the namespace has no LimitRange; the K12 line about <code>api-1</code> in the output is a consequence of the simulation's assumption "the LimitRange was accepted"</td><td>set <code>defaultRequest.cpu</code> to 100m</td></tr>
<tr><td>B05 (K05)</td><td><code>team-iot.yaml</code>: default memory limit 800Mi — <code>limits.memory</code> of 2Gi holds only 2 pods that forget; not broken yet but blocked under load</td><td>back to 256Mi (or raise the quota deliberately)</td></tr>
<tr><td>B06 (K06)</td><td><code>team-iot.yaml</code>: <code>default-deny-all</code> is left with <code>[Ingress]</code> — egress is still isolated thanks to other policies, so K13 does not catch it; but whoever deletes <code>allow-dns-egress</code> leaves egress wide open</td><td><code>policyTypes: [Ingress, Egress]</code></td></tr>
<tr><td>B07 (K07)</td><td><code>team-web.yaml</code>: <code>allow-dns-egress</code> has two <code>to</code> elements (OR): any pod in <code>kube-system</code> OR a <code>k8s-app=kube-dns</code> pod inside team-web itself — wrongly shaped, broader than intended (still limited to port 53)</td><td>remove the dash before <code>podSelector</code> to make ONE element (AND)</td></tr>
<tr><td>B08 (K08, K13)</td><td><code>team-web.yaml</code>: a policy <code>allow-all-ingress</code> with <code>namespaceSelector: {}</code> — every namespace reaches every team-web pod; the matrix: ingress-nginx → db and team-qa → db both PASS</td><td>delete the policy; open each needed flow precisely</td></tr>
<tr><td>B09 (K09)</td><td><code>team-web.yaml</code>: the RoleBinding binds the group <code>system:authenticated</code> — every authenticated user of the cluster has edit in team-web; silent</td><td>bind the group <code>team-web-devs</code></td></tr>
<tr><td>B10 (K09, K10)</td><td><code>team-iot.yaml</code>: the RoleBinding <code>devs-edit</code> declares <code>namespace: team-web</code> — a copy-paste fault; same name in the same namespace as team-web's RoleBinding, so whichever is applied last overwrites the other; team-iot has no RoleBinding at all</td><td><code>namespace: team-iot</code></td></tr>
<tr><td>B11 (K11)</td><td><code>team-iot.yaml</code>: the quota asks <code>requests.cpu: "3"</code> — total 4500m exceeds 80% of 3600m (2880m); the quota still passes, but pods will be Pending because the nodes lack room (a quota is not a reservation, 8.1)</td><td>a ceiling ≤ its share (for example <code>"1"</code>) or add nodes</td></tr>
<tr><td>B12 (K12)</td><td><code>workloads.yaml</code>: <code>db</code> sets <code>limits.cpu: "2"</code>, larger than the max of 1 — the pod is refused with <code>maximum cpu usage per Container is 1, but limit is 2</code>; the Deployment is green with 0 pods, the error is on the ReplicaSet</td><td>set <code>"1"</code> or raise the max deliberately</td></tr>
<tr><td>B13 (K13)</td><td><code>cross.yaml</code>: only the ingress side is left — the api of team-web calling the api of team-iot hangs (team-web's egress does not allow it)</td><td>add back the egress policy <code>allow-egress-to-iot-api</code></td></tr>
</tbody></table>
<p><strong>(2) The load surge (section 5):</strong> the blocking key is <code>limits.cpu</code> (3 of 3) at <code>api-4</code>, while <code>requests.cpu</code> is only 1300m of 1500m. Choose one: raise the limits ceiling deliberately, or set <code>maxLimitRequestRatio</code> in the LimitRange so a workload cannot ask for a limit many times its request.</p>
<p><strong>(3) The network matrix (section 6):</strong> <code>team-qa</code> cannot reach the db because the ingress of <code>db-0</code> is isolated and no rule admits <code>team-qa</code> — the fence sits on the protected side. A cross-team flow needs both sides because a connection passes only when the source's egress AND the destination's ingress both allow it; one side alone is blocked (B13).</p>
<p><strong>(4) Task A</strong> — the kubectl part already ran in section 7 (<code>kubectl create namespace</code>, <code>kubectl create quota</code>), plus a hand-written LimitRange; the correct submission (<code>06</code> marks it PASS):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: team-ops
spec: {}
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-ops
spec:
  hard:
    limits.cpu: "1"
    limits.memory: 1Gi
    pods: "5"
    requests.cpu: 500m
    requests.memory: 512Mi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: team-ops
spec:
  limits:
    - type: Container
      default: { cpu: 200m, memory: 128Mi }
      defaultRequest: { cpu: 100m, memory: 64Mi }</code></pre>
<p><strong>Task B</strong> — three policies; note allow-dns is ONE <code>to</code> element with two selectors and two protocol ports:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-all, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-same-namespace, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - podSelector: {}
  egress:
    - to:
        - podSelector: {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns-egress, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }</code></pre>
<p>The three kinds of mistake the grader caught (section 10): <code>512m</code> is 0.512, not 512Mi; without a LimitRange a pod that forgot is refused by the quota; DNS without TCP blocks queries that are longer than 512 bytes or fall back to TCP; blocking only ingress leaves pods free to call out.</p>

<h3>17. Related knowledge — where to go next</h3>
<ul><li>The next lesson in this course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-6-quiz">8.6 — chapter 8 quiz (8 scenario questions)</a>.</li><li>To be learned in depth in chapter 9: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">lesson 9.1</a> (StorageClasses and dynamic provisioning — a quota can also count disk through <code>requests.storage</code>, lesson 8.1); in chapter 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">lesson 10.1</a> (a debugging tree from symptom to component) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">lesson 10.4</a> (broken networking — a hung flow versus a refused one); in chapter 11: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">lesson 11.3</a> (admission: adding a policy that every pod must pass).</li><li>Which CNIs enforce NetworkPolicy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">lesson 6.2</a>; group-based permissions and the edit/view/admin roles: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">lesson 5.4</a>; upgrading the cluster and why you must rerun the measurements afterwards: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>; scheduling and taints (choosing nodes, complementing the quota that counts amounts): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">the chapter 7 lab</a>.</li><li>The <a href="/courses/kubernetes">Kubernetes</a> course (the application foundation — NetworkPolicy, RBAC, requests/limits; mostly in progress, to be learned in depth there) and <a href="/courses/incident-response">Incident Response</a> (in progress): runbooks for when a team reports an exhausted quota or a hung network call; <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (in progress): generating the starter kit with a tool instead of copying by hand.</li><li>The <a href="/courses/linux-bash">Linux</a> course: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">lesson 14.1</a> (cgroups — where Linux really enforces the CPU/memory limits that quotas and LimitRanges only declare).</li><li>Career path: the <a href="/roadmap/devops">DevOps roadmap</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>From the root of the lesson repository, run <code>node chay/cka-8-5-lab/01-kiem-cheo.mjs</code> and then again with <code>chay/cka-8-5-lab/hong</code>; copy the three ✗ lines you find scariest into the README and classify each: loud, silent, or not broken yet.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code>, change team-web's <code>default: { cpu: 250m, memory: 256Mi }</code> to <code>memory: 1Gi</code>, rerun 01 on the copy: which check reports (K05: only 4 default pods fit the quota) and do the others change? Then delete the copy.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code> again, change <code>port: 9100</code> to <code>9101</code> in <code>cross.yaml</code> (one place), run 01 and 03: which flow turns BLOCK, and why is that a one-sided fault?</li><li>Fill in the table of eight flows (PASS/BLOCK) from memory FIRST, then run <code>03-ma-tran-mang.mjs</code> and cross out the cells you guessed wrong.</li><li>(With a cluster) do G0 and G1, then G2 and G3; copy the commands + results into <code>docs/</code>, and note any line that differs from the "you should see" description.</li></ol><p><strong>Done when:</strong> you have (a) three classified ✗ lines, (b) two experiment copies where the reporting check matches your prediction, (c) the eight-flow table marked right/wrong, and (d) if you have a cluster: the commands + results of G1–G3.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tenant dossier</span><span class="v">the set of files in Git that decide what a team may do on the cluster: namespace, quota, LimitRange, NetworkPolicy, RoleBinding, workloads — a name chosen by this lesson</span></div>
  <div class="kv"><span class="k">Cross-check</span><span class="v">a check that finds where two files disagree, instead of checking each file alone</span></div>
  <div class="kv"><span class="k">Silent failure</span><span class="v">a fault that reports nothing and leaves the cluster green, but the fence or ceiling is gone</span></div>
  <div class="kv"><span class="k">Impersonation</span><span class="v">using <code>--as</code>/<code>--as-group</code> to test the permissions of another user/group when you have the right to</span></div>
  <div class="kv"><span class="k">Default-deny</span><span class="v">a NetworkPolicy that selects every pod and has no rules, so only explicitly opened flows pass</span></div>
  <div class="kv"><span class="k">Two-sided flow</span><span class="v">a cross-namespace flow needs the source's egress AND the destination's ingress to both allow it</span></div>
  <div class="kv"><span class="k">Blocking key</span><span class="v">the ResourceQuota key that hit its ceiling first and appears in the exceeded quota message</span></div>
  <div class="kv"><span class="k">Overcommit</span><span class="v">the total quota promised exceeds the cluster's real capacity — acceptable when it is a deliberate decision</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>The chapter 8 lab joins quota, LimitRange, default-deny NetworkPolicy and group-based RBAC into ONE dossier in Git, then cross-checks it with thirteen checks before touching the cluster.</li><li>The most dangerous faults are silent ones (a missing Pod Security label, a wide-open rule, a cluster-wide group) — the cluster stays green, only the fence is gone.</li><li>When load grows, the quota key that hits its ceiling first may be <code>limits.cpu</code> rather than <code>requests.cpu</code>; alerts must follow the key nearest its ceiling.</li><li>A cross-team flow must be open on both sides; the fence stands on the protected side, so a bare namespace still cannot reach a namespace that has default-deny.</li><li>A static check cannot replace measuring on the cluster: whether the CNI enforces policy, whether Git matches the cluster — milestone 8 demands both the dossier and four proofs with commands.</li><li>For cuongthai.com (one VPS + Compose) the whole set is not needed yet; it is worth it once two real teams share one cluster.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas — kubernetes.io</span><span class="lc-sub">The official page: quota keys, scopes, how requests are refused and how to read Used/Hard. Compare with section 5 and solutions B02, B11.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">The official page: defaults, min/max, the limit/request ratio. Compare with B03, B04, B05.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">The official page: per-direction isolation, AND/OR in from/to, default-deny, and the note that the CNI must enforce policy. Compare with section 6 and B06–B08, B13.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Multi-tenancy — kubernetes.io</span><span class="lc-sub">The official page on sharing a cluster between teams: the soft fence of a namespace and when to split the cluster.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents linking to the post-mortems of the companies themselves — home of the Reddit Pi-Day story mentioned in section 12.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">The official CKA exam curriculum; compare it with the chapter 8 pieces to see which are real administration work and which are examined.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab + Mốc dự án 8</span>
<h2>Hồ sơ namespace của hai đội trên cụm LabFlow: kiểm chéo 13 phép, nạp workload qua LimitRange và quota, thử từng luồng mạng, rồi chứng minh trên cụm của bạn — Mốc dự án 8</h2>
<p class="lead">Bốn bài của chương 8 dạy từng mảnh: ResourceQuota (8.1), LimitRange (8.2), bộ khởi tạo namespace + NetworkPolicy chặn mặc định + RBAC theo nhóm (8.3), co giãn cụm (8.4). Bài này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm chéo 13 phép trên "hồ sơ namespace" của hai đội team-web và team-iot nằm trong Git, tìm 13 chỗ sai trong bản hỏng, xem một đợt tăng tải bị quota chặn ở khoá nào, thử tám luồng mạng — rồi làm thật trên cụm của bạn. Kết quả là Mốc dự án 8 của cụm LabFlow: một cụm cho hai đội dùng chung mà đội này không ăn hết phần, không gọi bừa và không sửa được việc của đội kia.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-8-5-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-8-5-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 8: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> (ResourceQuota là trần theo namespace; pod bị chặn ngay lúc tạo; quota là trần chứ không phải chỗ đặt trước), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a> (LimitRange điền mặc định, đặt cận min/max và chạy TRƯỚC quota; khai mỗi max thì mặc định cũng thành max), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> (namespace chỉ là hàng rào mềm; bộ khởi tạo gồm quota, LimitRange, default-deny, allow-dns, RoleBinding theo nhóm; luồng liên đội cần mở CẢ HAI PHÍA) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-4-co-gian-cum">8.4</a> (tổng quota hứa ra phải so với sức chứa thật của cụm). Bài này không dạy lại những điều đó: nó bắt bạn dùng chúng cùng lúc, trên cùng một bộ tệp.</p></div>

<h3>1. Đề bài: ticket cho hai đội thuê chung cụm</h3>
<p>Tình huống do bài tự đặt (không phải sự cố thật). Bạn là người trực cụm LabFlow — ba máy ảo <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> dựng từ chương 2. Hai đội sắp chuyển lên cụm. Đội nền tảng viết ticket:</p>
<blockquote><p><strong>LAB-8 — Cho hai đội thuê chung cụm.</strong> (1) <code>team-web</code> chạy web, api, db; <code>team-iot</code> chạy ingest và api thu dữ liệu IoT. (2) Mỗi đội có trần CPU/bộ nhớ/số pod; dev quên khai request vẫn nhận mặc định hợp lý, không ai được ăn cả trần bằng một pod. (3) Mạng chặn mặc định: chỉ cho DNS, giao tiếp trong đội, ingress → web, và MỘT luồng liên đội: api của team-web gọi api của team-iot cổng 9100. (4) Mỗi nhóm chỉ sửa được namespace của mình. (5) Tổng trần hai đội không được hứa quá sức cụm. Trước khi áp bất cứ thứ gì lên cụm, cho tôi xem hồ sơ trong Git qua được bộ kiểm.</p></blockquote>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-cheo.mjs</code> trên <code>tot/</code> (phải 13/13 ✓) và trên <code>hong/</code>; với mỗi trong 13 chỗ sai của <code>hong/</code> ghi <em>triệu chứng nếu tin hồ sơ</em> và <em>chỗ sửa</em> (mục 4).</li><li>Chạy <code>02-nap-workload.mjs</code>; chỉ ra pod nào bị chặn đầu tiên trong đợt tăng tải và <em>khoá nào</em> của quota chạm trần trước — khoá bạn đoán, hay khoá khác? (mục 5).</li><li>Chạy <code>03-ma-tran-mang.mjs</code> trên <code>tot/</code> và <code>hong/</code>; giải thích vì sao <code>team-qa</code> (chưa có bộ khởi tạo) vẫn không chạm được vào <code>db</code> của team-web ở bản tốt (mục 6).</li><li>Chạy <code>04-kubectl-sinh.sh</code> và hiểu từng dòng; viết tay LimitRange cho <code>team-ops</code> (mục 7).</li><li>(Có cụm) làm G0–G5 ở mục 8 trên cụm của bạn: bốn bằng chứng C1–C4, mỗi cái ghi LỆNH đã gõ.</li><li>Làm hai tác vụ kiểu CKA ở mục 10, qua <code>06-cham-de.mjs</code>.</li><li>Làm Mốc dự án 8 ở cuối bài; <code>05-cham-moc8.mjs</code> phải in <code>Điểm: 10/10</code> trên hồ sơ của bạn.</li></ol>

<h3>2. Hồ sơ namespace là gì, và vì sao phải kiểm chéo</h3>
<p>"Hồ sơ namespace" là tên bài tự đặt cho <strong>mọi tệp quyết định một đội được làm gì trên cụm</strong>: Namespace và nhãn, ResourceQuota, LimitRange, NetworkPolicy, RoleBinding, và các workload của đội. Trong toà nhà của chương 0 đó là <em>hợp đồng thuê căn hộ</em>: quota là hạn mức điện nước, LimitRange là mức mặc định ghi sẵn khi hộ quên khai, NetworkPolicy là cửa và ống dẫn giữa các phòng, RoleBinding là chìa khoá chỉ mở được căn của mình. Mỗi tệp tự nó đúng cú pháp; lỗi nằm ở <strong>chỗ hai tệp nói không khớp nhau</strong> — mặc định LimitRange to đến mức quota chỉ chứa được ba pod; RoleBinding chép từ đội này sang đội kia quên đổi namespace; luồng liên đội mở một phía. Cú pháp thì <code>kubectl apply</code> bắt được; sự không khớp thì chỉ lộ ra lúc có người gặp lỗi.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Viết hồ sơ</div><div class="lz-nsub">Các tệp trong Git (bảng dưới) — nguồn sự thật, không phải những gì bạn gõ tay lên cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chéo (01)</div><div class="lz-nsub">Mười ba phép tìm chỗ hai tệp lệch nhau; chạy được trên laptop, trước khi chạm cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nạp thử (02, 03)</div><div class="lz-nsub">Mô phỏng chuỗi LimitRange → quota và các luồng mạng — vẫn chưa chạm cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Áp lên cụm</div><div class="lz-nsub"><code>kubectl apply</code> — việc duy nhất làm thay đổi cụm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đo trên cụm</div><div class="lz-nsub"><code>describe pod</code>, <code>describe quota</code>, <code>exec</code> + <code>wget</code>, <code>auth can-i</code> — kiểm điều mô phỏng không biết.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Ghi bằng chứng + gắn tag</div><div class="lz-nsub">Lệnh + kết quả vào <code>docs/</code>, rồi <code>git tag moc-8</code>.</div></div></div>
</div>
<table><thead><tr><th>Tệp trong tot/</th><th>Chứa gì</th><th>Bài dạy</th></tr></thead><tbody>
<tr><td><code>team-web.yaml</code>, <code>team-iot.yaml</code></td><td>mỗi đội: Namespace + nhãn, quota, LimitRange, ba NetworkPolicy nền, RoleBinding (team-web thêm một policy cho ingress)</td><td>8.1–8.3</td></tr>
<tr><td><code>cross.yaml</code></td><td>hai policy của MỘT luồng liên đội: egress ở team-web, ingress ở team-iot</td><td>8.3</td></tr>
<tr><td><code>workloads.yaml</code></td><td>năm Deployment (db, web, api của team-web; ingest, api của team-iot)</td><td>8.1, 8.2</td></tr>
<tr><td><code>world.yaml</code></td><td>namespace hệ thống + pod đang chạy, chỉ để mô phỏng mạng</td><td>8.3</td></tr>
<tr><td><code>../cum/nodes.yaml</code></td><td>ba node, allocatable do bài tự đặt (cp1 có taint nên không tính)</td><td>8.4, 7.2</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Mô phỏng này giữ gì, bỏ gì.</strong> Giữ: LimitRanger điền mặc định rồi kiểm min/max/tỉ lệ, sau đó ResourceQuota cộng dồn Used và chặn khi vượt Hard (8.1, 8.2); NetworkPolicy cộng dồn, cô lập theo hướng, AND/OR trong <code>from</code>/<code>to</code>, kết nối cần CẢ egress nguồn LẪN ingress đích (8.3). Bỏ: scope của quota, init container, ipBlock và cổng đặt tên, mạng giữa node, CNI thật, scheduler (bộ kiểm không biết pod có chỗ trên node hay không — 8.4 và chương 7 lo việc đó), và mọi controller thật. Đây cũng là bộ kiểm TỰ VIẾT với chính sách của đội LabFlow (ví dụ "tổng requests ≤ 80% sức chứa" là quy ước của bài, không phải luật của Kubernetes).</p></div>

<h3>3. Mã khởi đầu 1 — 01-kiem-cheo.mjs: mười ba phép kiểm chéo</h3>
<p>Đây là bản TỐT của hai đội. Nhìn trước một phần của nó — quota và LimitRange của <code>team-web</code> — để bạn thấy các con số mà kiểm chéo sẽ so với nhau:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-web
spec:
  hard:
    pods: "10"
    requests.cpu: "1500m"
    requests.memory: 2Gi
    limits.cpu: "3"
    limits.memory: 4Gi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults-and-bounds
  namespace: team-web
spec:
  limits:
    - type: Container
      default: { cpu: 250m, memory: 256Mi }
      defaultRequest: { cpu: 100m, memory: 128Mi }
      max: { cpu: "1", memory: 1Gi }
      min: { cpu: 50m, memory: 64Mi }</code></pre>
<p>Mười ba phép, mỗi phép đối chiếu hai ba tệp. Cột cuối là bài đã dạy điều đó:</p>
<table><thead><tr><th>Phép</th><th>Kiểm gì</th><th>Bài</th></tr></thead><tbody>
<tr><td>K01</td><td>Namespace có nhãn <code>team</code> và <code>pod-security.kubernetes.io/enforce</code></td><td>8.3</td></tr>
<tr><td>K02</td><td>Quota có đủ <code>pods</code> + bốn khoá requests/limits của CPU và bộ nhớ</td><td>8.1</td></tr>
<tr><td>K03</td><td>LimitRange loại Container có đủ default, defaultRequest, max, min cho cpu và memory</td><td>8.2</td></tr>
<tr><td>K04</td><td>LimitRange tự nhất quán: min ≤ defaultRequest ≤ default ≤ max</td><td>8.2</td></tr>
<tr><td>K05</td><td>Pod quên khai (nhận mặc định) vẫn vừa quota ít nhất 5 bản</td><td>8.1 + 8.2</td></tr>
<tr><td>K06</td><td>Có policy chặn mặc định CẢ Ingress LẪN Egress</td><td>8.3</td></tr>
<tr><td>K07</td><td>allow-dns đúng dạng: MỘT phần tử <code>to</code> (namespaceSelector AND podSelector), cổng 53 UDP và TCP</td><td>8.3</td></tr>
<tr><td>K08</td><td>Không luật nào mở cho cả cụm (thiếu <code>from</code>/<code>to</code>, hay <code>namespaceSelector: {}</code> trơn)</td><td>8.3</td></tr>
<tr><td>K09</td><td>RoleBinding gắn nhóm của chính đội, vai edit/view/admin, không cluster-admin, không nhóm toàn cụm</td><td>8.3</td></tr>
<tr><td>K10</td><td>Mọi đối tượng nằm đúng namespace của tệp đội</td><td>8.3</td></tr>
<tr><td>K11</td><td>Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc</td><td>8.4</td></tr>
<tr><td>K12</td><td>Mọi workload đi qua LimitRange → quota mà không pod nào bị từ chối</td><td>8.1 + 8.2</td></tr>
<tr><td>K13</td><td>Tám luồng mạng mong đợi: đúng QUA hay CHẶN</td><td>8.3</td></tr>
</tbody></table>
<p>Phép K11 ngắn nhất để đọc: nó cộng allocatable của các node không có taint chặn rồi so với tổng quota — toàn bộ luật nằm trong vài dòng:</p>
<pre><code class="language-javascript">  ['K11', 'Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc', (h) =&gt; {
    const nodes = h.nodes.filter((n) =&gt; !(n.spec?.taints ?? []).some((x) =&gt; x.effect === 'NoSchedule' || x.effect === 'NoExecute'));
    const tong = (k, f) =&gt; f(h.team.filter((d) =&gt; d.kind === 'ResourceQuota').map((q) =&gt; q.spec.hard[k]).filter(Boolean).map(parseQty));
    const sum = (a) =&gt; a.reduce((x, y) =&gt; x + y, 0), e = [];
    for (const [qk, ak] of [['requests.cpu', 'cpu'], ['requests.memory', 'memory']]) {
      const cap = sum(nodes.map((n) =&gt; parseQty(n.status.allocatable[ak]))), dat = tong(qk, sum);
      if (dat &gt; cap * 0.8) e.push(&#96;&#36;{qk}: tổng quota &#36;{fmt(qk, dat)} &gt; 80% của &#36;{fmt(qk, cap)} (= &#36;{fmt(qk, Math.round(cap * 0.8))})&#96;); }
    return e; }],</code></pre>
<p>Chạy bộ kiểm trên bản tốt (từ thư mục gốc của kho bài):</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/01-kiem-cheo.mjs</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/tot
✓ K01 Namespace có nhãn đội + Pod Security enforce
✓ K02 ResourceQuota đủ pods + 4 khoá requests/limits
✓ K03 LimitRange Container có default, defaultRequest, max, min cho cpu và memory
✓ K04 LimitRange tự nhất quán (min ≤ defaultRequest ≤ default ≤ max)
✓ K05 Pod quên khai (mặc định LimitRange) vẫn vừa quota ≥ 5 bản
✓ K06 NetworkPolicy chặn mặc định hai chiều (podSelector {}, không luật)
✓ K07 allow-dns: MỘT phần tử to (namespaceSelector AND podSelector) + cổng 53 UDP và TCP
✓ K08 Không có luật mở cho cả cụm (from/to thiếu, hoặc namespaceSelector: {} trơn)
✓ K09 RoleBinding gắn nhóm của đội với vai edit/view/admin (không cluster-admin, không nhóm toàn cụm)
✓ K10 Mọi đối tượng nằm đúng namespace của tệp đội
✓ K11 Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc
✓ K12 Mọi workload qua LimitRange → ResourceQuota (không pod nào bị từ chối)
✓ K13 Tám luồng mạng mong đợi: đúng QUA/CHẶN (luồng liên đội đủ hai phía)
Tổng: 13/13 phép qua, 0 điểm lỗi</div>
<p>Mười ba ✓ nghĩa là các tệp nói khớp nhau <em>theo mười ba phép này</em> — không có nghĩa cụm sẽ chạy đúng. Phần còn lại của bài là để bạn thấy khoảng cách đó.</p>

<h3>4. Bài tập đọc lỗi: mười ba chỗ sai của hong/</h3>
<p><code>hong/</code> là bản sao của <code>tot/</code> với mười ba chỗ bị phá (<code>B01</code>…<code>B13</code>; bạn không cần biết chỗ nào trước). Chạy cùng bộ kiểm trên nó:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/01-kiem-cheo.mjs chay/cka-8-5-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/hong
✗ K01 Namespace có nhãn đội + Pod Security enforce
    → team-iot: thiếu pod-security.kubernetes.io/enforce (baseline|restricted)
✗ K02 ResourceQuota đủ pods + 4 khoá requests/limits
    → team-web: quota thiếu khoá limits.cpu
✗ K03 LimitRange Container có default, defaultRequest, max, min cho cpu và memory
    → team-web: LimitRange thiếu default (cpu và memory)
    → team-web: LimitRange thiếu defaultRequest (cpu và memory)
✗ K04 LimitRange tự nhất quán (min ≤ defaultRequest ≤ default ≤ max)
    → team-iot: spec.limits[0].defaultRequest[cpu]: Invalid value: "300m": default request value 300m is greater than default limit value 250m
✗ K05 Pod quên khai (mặc định LimitRange) vẫn vừa quota ≥ 5 bản
    → team-iot: chỉ 2 pod mặc định vừa quota (hẹp nhất: limits.memory, mỗi pod 800Mi)
    → team-web: chỉ 1 pod mặc định vừa quota (hẹp nhất: requests.cpu, mỗi pod 1)
✗ K06 NetworkPolicy chặn mặc định hai chiều (podSelector {}, không luật)
    → team-iot: không có policy chặn mặc định đủ Ingress + Egress
✗ K07 allow-dns: MỘT phần tử to (namespaceSelector AND podSelector) + cổng 53 UDP và TCP
    → team-web: allow-dns sai dạng (cần đúng MỘT phần tử to có cả namespaceSelector kube-system lẫn podSelector k8s-app=kube-dns, cổng 53 cả UDP và TCP)
✗ K08 Không có luật mở cho cả cụm (from/to thiếu, hoặc namespaceSelector: {} trơn)
    → team-web/allow-all-ingress: from có namespaceSelector: {} trơn ⇒ mọi namespace
✗ K09 RoleBinding gắn nhóm của đội với vai edit/view/admin (không cluster-admin, không nhóm toàn cụm)
    → team-iot: không có RoleBinding trong namespace của mình
    → team-web: devs-edit gắn Group team-iot-devs (cần Group team-web-devs)
    → team-web: devs-edit gắn Group system:authenticated (cần Group team-web-devs)
✗ K10 Mọi đối tượng nằm đúng namespace của tệp đội
    → team-iot.yaml: RoleBinding devs-edit khai namespace team-web, đáng lẽ team-iot
✗ K11 Tổng requests của mọi quota ≤ 80% allocatable của node chạy được việc
    → requests.cpu: tổng quota 4500m &gt; 80% của 3600m (= 2880m)
✗ K12 Mọi workload qua LimitRange → ResourceQuota (không pod nào bị từ chối)
    → team-iot: Pod "api-1" is invalid: spec.containers[0].resources.requests[cpu]: Invalid value: "300m": must be less than or equal to cpu limit of 250m
    → team-web: pods "db-1" is forbidden: maximum cpu usage per Container is 1, but limit is 2
    → team-web: pods "web-2" is forbidden: exceeded quota: compute, requested: requests.cpu=1, used: requests.cpu=1, limited: requests.cpu=1500m
✗ K13 Tám luồng mạng mong đợi: đúng QUA/CHẶN (luồng liên đội đủ hai phía)
    → team-web/api-0 → team-iot/api-0:9100/TCP (luồng liên đội DUY NHẤT được mở): mong QUA nhưng CHẶN
    → ingress-nginx/controller-0 → team-web/db-0:5432/TCP (ingress không được chạm DB): mong CHẶN nhưng QUA
    → team-qa/scratch-0 → team-web/db-0:5432/TCP (namespace chưa có bộ khởi tạo): mong CHẶN nhưng QUA
Tổng: 0/13 phép qua, 21 điểm lỗi</div>
<p>Đừng đọc cả mười ba lỗi một lúc. Với MỖI dòng <code>→</code> hãy tự hỏi ba câu: <em>ai bị ảnh hưởng, nó hỏng NGAY hay hỏng IM LẶNG, và chữa ở tệp nào?</em> Phân loại là phần khó nhất: lỗi "bị từ chối" thì dev biết ngay; lỗi "hỏng im lặng" thì cụm vẫn xanh nhưng hàng rào không còn.</p>
<table><thead><tr><th>Kiểu hỏng</th><th>Biểu hiện</th><th>Ví dụ trong hong/ (tìm trong output)</th></tr></thead><tbody>
<tr><td>Bị từ chối ngay</td><td>pod không tạo được; lỗi nằm ở ReplicaSet chứ không ở Deployment</td><td>K12: vượt max, request &gt; limit, hết quota</td></tr>
<tr><td>Hỏng im lặng (bảo vệ mất)</td><td>mọi thứ chạy, không cảnh báo — nhưng hàng rào hở</td><td>K01, K06, K08, K09, K13 (hai luồng QUA mà đáng ra CHẶN)</td></tr>
<tr><td>Chưa hỏng nhưng sẽ hỏng khi tải lên</td><td>trần quá chật hoặc mặc định quá to</td><td>K05, K11</td></tr>
<tr><td>Hồ sơ nói dối về chính nó</td><td>tên/namespace chép nhầm làm hai phép báo cùng lúc</td><td>K09 + K10 (RoleBinding của team-iot nằm ở team-web)</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép bộ khởi tạo từ đội này sang đội kia mà quên đổi namespace.</strong> Một lỗi gõ đã làm hai phép báo cùng lúc (K09 và K10), và còn tệ hơn: hai RoleBinding cùng tên <code>devs-edit</code> trong cùng namespace <code>team-web</code> là MỘT đối tượng — cái áp sau ghi đè cái áp trước. Kết quả thật có thể là nhóm của team-web mất quyền, hoặc nhóm của team-iot được quyền edit ở team-web. Cách tránh: sinh hồ sơ từ MỘT khuôn (Kustomize, 8.3) thay vì chép tay, và để bộ kiểm có phép K10.</p></div>
<p>Gợi ý đọc lỗi thật gọn: K05 báo "chỉ 1 pod mặc định vừa quota" ở team-web <em>là hệ quả</em> của B03 — LimitRange chỉ còn max/min nên (8.2) apiserver điền mặc định bằng chính max (1 CPU, 1Gi): một pod quên khai ăn cả hai phần ba requests.cpu của đội. Một nguyên nhân, hai phép báo: đọc theo nhóm nguyên nhân chứ đừng đếm dòng.</p>

<h3>5. Mã khởi đầu 2 — 02-nap-workload.mjs: workload qua LimitRange, rồi quota, và một đợt tăng tải</h3>
<p>Mô phỏng này nạp năm Deployment qua chuỗi của 8.2: LimitRanger điền mặc định cho pod quên khai, kiểm min/max, rồi quota cộng <code>Used</code> và chặn khi vượt <code>Hard</code>. Phần đầu: tình trạng bình thường của team-web. Phần sau: <code>api</code> tăng từ 2 lên 6 bản.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực + phân quyền</span><span class="lz-d">Ai gọi, có quyền tạo pod ở namespace này không (RoleBinding theo nhóm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">LimitRanger điền</span><span class="lz-d">Khoá nào dev quên khai thì nhận mặc định của LimitRange (8.2).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm min/max/tỉ lệ</span><span class="lz-d">Vượt cận hoặc request lớn hơn limit ⇒ từ chối ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">ResourceQuota cộng dồn</span><span class="lz-d">Used + pod mới &gt; Hard ở BẤT KỲ khoá nào ⇒ từ chối; còn không thì ghi Used mới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lưu vào etcd</span><span class="lz-d">Pod tồn tại; lúc này scheduler mới bắt đầu tìm node (chương 7).</span></div>
</div>
<pre><code class="language-bash">node chay/cka-8-5-lab/02-nap-workload.mjs</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
BỎ QUA: scope của quota, init container, ReplicaSet/controller thật, đồng thời nhiều request, cập nhật cuốn chiếu (maxSurge).
…
--- team-web
✓ nhận  db-1      request 500m/512Mi limit 1/1Gi
✓ nhận  web-1     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  web-2     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  api-1     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-2     request 200m/256Mi limit 500m/512Mi
Resource         Used    Hard
pods             5       10
requests.cpu     1100m   1500m
requests.memory  1280Mi  2Gi
limits.cpu       2500m   3
limits.memory    2560Mi  4Gi
</div>
<p>Hai dòng <code>web-1</code>, <code>web-2</code> có chữ <code>[LimitRanger điền]</code>: dev quên khai nên nhận <code>100m/128Mi</code> request và <code>250m/256Mi</code> limit từ LimitRange — nếu không có LimitRange, hai pod này bị quota từ chối ngay (8.1, "must specify"). Bây giờ đợt tăng tải:</p>
<div class="out">=== Đợt tăng tải: api của team-web lên 6 bản (quota có đủ chỗ không?)
…
--- team-web
✓ nhận  db-1      request 500m/512Mi limit 1/1Gi
✓ nhận  web-1     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  web-2     request 100m/128Mi limit 250m/256Mi  [LimitRanger điền]
✓ nhận  api-1     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-2     request 200m/256Mi limit 500m/512Mi
✓ nhận  api-3     request 200m/256Mi limit 500m/512Mi
✗ chặn  api-4     request 200m/256Mi limit 500m/512Mi
           pods "api-4" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
✗ chặn  api-5     request 200m/256Mi limit 500m/512Mi
           pods "api-5" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
✗ chặn  api-6     request 200m/256Mi limit 500m/512Mi
           pods "api-6" is forbidden: exceeded quota: compute, requested: limits.cpu=500m, used: limits.cpu=3, limited: limits.cpu=3
Resource         Used    Hard
pods             6       10
requests.cpu     1300m   1500m
requests.memory  1536Mi  2Gi
limits.cpu       3       3
limits.memory    3Gi     4Gi</div>
<p><strong>Đoán trước khi đọc tiếp:</strong> quota có bốn khoá tính theo tài nguyên (requests.cpu, requests.memory, limits.cpu, limits.memory) và một khoá <code>pods</code>. Khoá nào chạm trần trước? Nhiều người đoán <code>requests.cpu</code> vì "request mới quyết định chỗ". Output cho thấy khoá chặn là <code>limits.cpu=3</code>: <code>api-4</code> xin thêm 500m limit khi đã dùng 3 — còn <code>requests.cpu</code> mới 1300m trên 1500m. Lý do: tính chung cả namespace, limit đang gấp khoảng 2,3 lần request (3000m so với 1300m), trong khi hai trần quota chỉ cách nhau 2 lần (3000m so với 1500m) — nên khoá limits "đầy" nhanh hơn khoá requests. Muốn sửa phải quyết định có <em>muốn</em> cho bung (limits cao, tăng trần limits) hay chặn (đặt <code>maxLimitRequestRatio</code> ở LimitRange, 8.2) — không phải cứ tăng mọi khoá cho yên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ theo dõi <code>requests.cpu</code> khi báo động quota.</strong> Dev gặp lỗi <code>exceeded quota … limits.cpu</code> trong khi đồng hồ requests còn trống 13%. Cảnh báo phải bám khoá <em>gần trần nhất</em> trong số các khoá của quota, không phải khoá bạn quen nhìn. Trên cụm thật, <code>kubectl describe quota</code> in cả bốn khoá cạnh nhau — hãy đọc hết cột.</p></div>

<h3>6. Mã khởi đầu 3 — 03-ma-tran-mang.mjs: tám luồng, bản tốt và bản hỏng</h3>
<p>Mỗi hàng là một câu hỏi "pod A gọi được pod B cổng này không?". Mô phỏng áp quy tắc của 8.3: kết nối chỉ qua khi egress của nguồn <em>và</em> ingress của đích cùng cho phép. Bản tốt:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Egress của nguồn</span><span class="lz-v">Policy chọn pod nguồn với Egress phải có luật cho đích + cổng; nếu không có policy nào chọn nó thì nguồn không bị cô lập.</span></div>
  <div class="lz-layer"><span class="lz-k">Ingress của đích</span><span class="lz-v">Policy chọn pod đích với Ingress phải có luật cho nguồn + cổng — đây là "hàng rào ở phía được bảo vệ".</span></div>
  <div class="lz-layer"><span class="lz-k">Kết quả</span><span class="lz-v">QUA chỉ khi CẢ HAI tầng trên cho phép; thiếu một tầng ⇒ gói tin bị bỏ, người gọi thấy timeout.</span></div>
</div>
<pre><code class="language-bash">node chay/cka-8-5-lab/03-ma-tran-mang.mjs</code></pre>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/tot
nguồn                       đích:cổng                     kết quả mong đợi  ghi chú
team-web/api-0              team-iot/api-0:9100/TCP       QUA     QUA       ✓ luồng liên đội DUY NHẤT được mở
team-web/api-0              kube-system/coredns-0:53/UDP  QUA     QUA       ✓ DNS ra CoreDNS
ingress-nginx/controller-0  team-web/web-0:3000/TCP       QUA     QUA       ✓ ingress → web
team-web/api-0              team-web/db-0:5432/TCP        QUA     QUA       ✓ trong cùng đội
team-web/api-0              team-iot/ingest-0:9000/TCP    CHẶN    CHẶN      ✓ cổng/pod khác của đội kia
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
team-iot/api-0              team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ chiều ngược lại
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
ingress-nginx/controller-0  team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ ingress không được chạm DB
                            vì: egress của nguồn cho · ingress của đích KHÔNG cho
team-qa/scratch-0           team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ namespace chưa có bộ khởi tạo
                            vì: egress của nguồn cho · ingress của đích KHÔNG cho
Số luồng lệch mong đợi: 0</div>
<p>Hàng cuối đáng đọc kỹ: <code>team-qa/scratch-0</code> không có bộ khởi tạo nào — egress của nó mở toang — nhưng vẫn không chạm được <code>db-0</code>. Vì <strong>hàng rào nằm ở phía được bảo vệ</strong>: ingress của <code>db-0</code> bị cô lập và không luật nào cho <code>team-qa</code>. Bảo vệ một namespace không đòi mọi namespace khác phải ngoan. Cũng hàng đó cho bạn thấy giới hạn: namespace <code>team-qa</code> tự nó vẫn trần trụi — ai vào đó thì ra internet và gọi mọi thứ chưa được rào. Bây giờ bản hỏng:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/03-ma-tran-mang.mjs chay/cka-8-5-lab/hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
hồ sơ: chay/cka-8-5-lab/hong
nguồn                       đích:cổng                     kết quả mong đợi  ghi chú
team-web/api-0              team-iot/api-0:9100/TCP       CHẶN    QUA       ✗ LỆCH luồng liên đội DUY NHẤT được mở
                            vì: egress của nguồn KHÔNG cho · ingress của đích cho
team-web/api-0              kube-system/coredns-0:53/UDP  QUA     QUA       ✓ DNS ra CoreDNS
ingress-nginx/controller-0  team-web/web-0:3000/TCP       QUA     QUA       ✓ ingress → web
team-web/api-0              team-web/db-0:5432/TCP        QUA     QUA       ✓ trong cùng đội
team-web/api-0              team-iot/ingest-0:9000/TCP    CHẶN    CHẶN      ✓ cổng/pod khác của đội kia
                            vì: egress của nguồn KHÔNG cho · ingress của đích KHÔNG cho
team-iot/api-0              team-web/db-0:5432/TCP        CHẶN    CHẶN      ✓ chiều ngược lại
                            vì: egress của nguồn KHÔNG cho · ingress của đích cho
ingress-nginx/controller-0  team-web/db-0:5432/TCP        QUA     CHẶN      ✗ LỆCH ingress không được chạm DB
team-qa/scratch-0           team-web/db-0:5432/TCP        QUA     CHẶN      ✗ LỆCH namespace chưa có bộ khởi tạo
Số luồng lệch mong đợi: 3</div>
<p>Ba hàng LỆCH, hai kiểu khác nhau. Hàng đầu: luồng cần mở lại bị CHẶN vì bản hỏng chỉ còn phía ingress (B13) — hỏng ồn ào: dev của team-web sẽ báo ngay "gọi api của iot bị treo". Hai hàng cuối: luồng đáng chặn lại QUA vì có policy <code>allow-all-ingress</code> (B08) — hỏng im lặng, không ai báo cho đến khi có người khai thác. Để ý hàng <code>team-iot/api-0 → team-web/db-0</code> vẫn CHẶN ở bản hỏng: nhờ egress của team-iot đang cô lập. Lớp phòng thủ thứ hai cứu một lỗi — đó là lý do 8.3 đòi default-deny CẢ HAI chiều.</p>

<h3>7. Mã khởi đầu 4 — kubectl thật sinh nền cho một namespace thứ ba</h3>
<p>Đội thứ ba <code>team-ops</code> xin vào. Máy soạn có <code>kubectl</code> client (v1.34.1) nên các lệnh dưới là THẬT, chạy không cần cụm nhờ <code>--dry-run=client</code> (<code>KUBECONFIG</code> trỏ tệp rỗng để không đọc cấu hình máy):</p>
<pre><code class="language-bash">bash chay/cka-8-5-lab/04-kubectl-sinh.sh</code></pre>
<div class="out">Client Version: v1.34.1
Kustomize Version: v5.7.1
--- namespace
apiVersion: v1
kind: Namespace
metadata:
  name: team-ops
spec: {}
status: {}
--- quota
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-ops
spec:
  hard:
    limits.cpu: "1"
    limits.memory: 1Gi
    pods: "5"
    requests.cpu: 500m
    requests.memory: 512Mi
status: {}
--- rolebinding
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: devs-edit
  namespace: team-ops
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: edit
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: team-ops-devs</div>
<p>Dòng <code>status: {}</code> và <code>spec: {}</code> là thừa của kubectl — bỏ đi không sao. Hai điều đáng nhớ: <code>kubectl create quota</code> viết nhanh hơn viết tay (trong phòng thi đó là cách làm), nhưng <strong>không có lệnh <code>create limitrange</code></strong> — LimitRange bạn phải viết tay hoặc chép từ trang tài liệu. Phần viết tay cho team-ops (đây cũng là một phần lời giải tác vụ A ở mục 10):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: team-ops
spec:
  limits:
    - type: Container
      default: { cpu: 200m, memory: 128Mi }
      defaultRequest: { cpu: 100m, memory: 64Mi }</code></pre>
<p>Mọi tệp YAML của bài (kể cả <code>hong/</code>) được đọc lại bằng js-yaml để chắc không lỗi thụt lề:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/07-doc-yaml.mjs</code></pre>
<div class="out">Tổng: 21 tệp, 96 tài liệu, đọc không lỗi (kể cả hong/)</div>

<h3>8. Trên cụm của bạn: áp hồ sơ, bốn bằng chứng, dọn dẹp (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Cần cụm ba máy ảo dựng ở chương 2 (hoặc cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> — nhưng xem lưu ý về CNI ở G3). Hồ sơ của bạn nằm ở <code>labflow-cluster/moc8/hoso/tot/</code>: chép từ <code>chay/cka-8-5-lab/tot/</code> rồi sửa cho khớp tên thật của bạn nếu khác. <strong>Máy soạn không có cụm</strong>, nên mọi khối dưới đây là lệnh cho BẠN gõ; phần "cần thấy" tả bằng lời theo tài liệu, không phải output tôi đã chụp.</p>
<p><strong>G0 — áp hồ sơ.</strong></p>
<pre><code class="language-bash"># G0: áp hồ sơ (chạy từ thư mục labflow-cluster/moc8, nơi có hoso/tot/ — bản sao của tot/)
kubectl apply -f hoso/tot/team-web.yaml -f hoso/tot/team-iot.yaml -f hoso/tot/cross.yaml
kubectl get ns team-web team-iot --show-labels
kubectl get resourcequota,limitrange,networkpolicy,rolebinding -n team-web</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> hai namespace <code>team-web</code> và <code>team-iot</code> đều <code>Active</code>, cột nhãn có <code>team=…</code> và <code>pod-security.kubernetes.io/enforce=baseline</code>. Trong <code>team-web</code>: một ResourceQuota <code>compute</code>, một LimitRange <code>defaults-and-bounds</code>, năm NetworkPolicy (<code>default-deny-all</code>, <code>allow-dns-egress</code>, <code>allow-same-namespace</code>, <code>allow-from-ingress-controller</code> và <code>allow-egress-to-iot-api</code> từ <code>cross.yaml</code>), một RoleBinding <code>devs-edit</code>. <strong>Đạt khi</strong> không dòng nào báo lỗi và đếm đúng như trên.</p></div>
<p><strong>G1 — C1: LimitRange điền hộ.</strong></p>
<pre><code class="language-bash"># G1 (C1): pod quên khai resources — LimitRange điền hộ
kubectl run thu --image=busybox:1.36 -n team-web -- sleep 3600
kubectl get pod thu -n team-web -o jsonpath='{.spec.containers[0].resources}'
kubectl describe pod thu -n team-web | grep -i limit-ranger</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> JSON in ra có <code>requests</code> (<code>cpu</code> 100m, <code>memory</code> 128Mi) và <code>limits</code> (<code>cpu</code> 250m, <code>memory</code> 256Mi) dù lệnh <code>run</code> không khai gì; dòng grep in annotation <code>kubernetes.io/limit-ranger</code> với nội dung bắt đầu bằng <code>LimitRanger plugin set:</code> và nhắc request, limit của container <code>thu</code>. Vì namespace có nhãn <code>warn: restricted</code>, lệnh <code>run</code> có thể in thêm một dòng <code>Warning</code> về Pod Security — đó là cảnh báo, không phải lỗi (8.3). <strong>Đạt khi</strong> bốn con số khớp với LimitRange của bạn.</p></div>
<p><strong>G2 — C2: đợt tăng tải gặp quota.</strong></p>
<pre><code class="language-bash"># G2 (C2): kéo api lên 8 bản — quota chặn ở khoá nào?
kubectl create deployment api --image=nginx:1.27 --replicas=2 -n team-web
kubectl set resources deployment api -n team-web --requests=cpu=200m,memory=256Mi --limits=cpu=500m,memory=512Mi
kubectl rollout status deployment api -n team-web --timeout=120s
kubectl scale deployment api -n team-web --replicas=8
kubectl get deployment api -n team-web
kubectl describe quota compute -n team-web
kubectl describe rs -n team-web | grep -i "exceeded quota"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> cột READY của Deployment <code>api</code> không bao giờ tới 8/8. Phép tính để bạn kiểm lại: trần <code>limits.cpu</code> là 3, pod <code>thu</code> giữ 250m, mỗi pod api giữ 500m, nên tối đa (3 − 0,25) / 0,5 = 5,5 ⇒ 5 pod api (nếu trong namespace không còn pod nào khác). <code>describe quota</code> hiện <code>limits.cpu</code> có <code>Used</code> sát <code>Hard</code> (3) trong khi <code>requests.cpu</code> còn trống; grep ra sự kiện <code>FailedCreate</code> của ReplicaSet có chữ <code>exceeded quota: compute</code>, <code>requested: limits.cpu=500m</code>. <strong>Đạt khi</strong> bạn chỉ ra được khoá chặn là <code>limits.cpu</code> và giải thích vì sao không phải <code>requests.cpu</code> (mục 5).</p></div>
<p><strong>G3 — C3: một luồng được mở, một namespace lạ bị chặn.</strong></p>
<pre><code class="language-bash"># G3 (C3): luồng liên đội được mở, và một namespace lạ bị chặn
kubectl create namespace team-qa
kubectl run api -n team-iot --image=busybox:1.36 --labels=app=api -- sh -c 'echo ok &gt; /tmp/index.html &amp;&amp; httpd -f -p 9100 -h /tmp'
kubectl expose pod api -n team-iot --port=9100
# nhãn app=api của client là CỐ Ý: phải khớp podSelector của allow-egress-to-iot-api (đổi nhãn là luồng liên đội bị chặn)
kubectl run client -n team-web --image=busybox:1.36 --labels=app=api -- sleep 3600
kubectl run scratch -n team-qa --image=busybox:1.36 -- sleep 3600
kubectl exec -n team-web client -- wget -q -T 3 -O- http://api.team-iot:9100
kubectl exec -n team-qa scratch -- wget -q -T 3 -O- http://api.team-iot:9100</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh <code>exec</code> đầu (từ <code>team-web</code>) in <code>ok</code>; lệnh cuối (từ <code>team-qa</code>) treo khoảng 3 giây rồi kết thúc báo hết thời gian và KHÔNG in <code>ok</code> — gói tin bị bỏ lặng lẽ chứ không bị từ chối, nên dấu hiệu của chặn mạng là timeout, không phải "connection refused". Nếu <code>wget</code> báo lỗi cú pháp (kiểu <code>invalid option</code> hay in trang trợ giúp) thì đó là cờ của busybox, chưa phải NetworkPolicy: các cờ <code>httpd -f -p 9100 -h /tmp</code> và <code>wget -q -T 3 -O-</code> đã chạy thử trên busybox:1.36.1 và hoạt động; lưu ý đó là thử bằng container thường, chưa phải thử NetworkPolicy. Nhãn <code>app=api</code> trên pod <code>client</code> là cố ý: chính sách <code>allow-egress-to-iot-api</code> chỉ mở egress cho pod mang nhãn này, nên đổi nhãn là luồng liên đội bị chặn và bạn sẽ tưởng cấu hình mạng hỏng. <strong>Lưu ý trung thực:</strong> NetworkPolicy chỉ có tác dụng khi CNI của cụm thi hành nó (bài 6.2). Nếu lệnh cuối của bạn in <code>ok</code>, CNI của cụm không thi hành policy — C3 CHƯA đạt; ghi đúng điều đó vào README thay vì điền <code>ketQua: true</code>. <strong>Đạt khi</strong> hai lệnh cho hai kết quả khác nhau như trên.</p></div>
<p><strong>G4 — C4: nhóm của đội chỉ sửa được namespace của đội.</strong></p>
<pre><code class="language-bash"># G4 (C4): nhóm team-web-devs làm được gì, ở đâu
kubectl auth can-i create deployments -n team-web --as=an --as-group=team-web-devs
kubectl auth can-i create deployments -n team-iot --as=an --as-group=team-web-devs
kubectl auth can-i delete resourcequota compute -n team-web --as=an --as-group=team-web-devs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> ba câu trả lời theo thứ tự: <code>yes</code>, <code>no</code>, <code>no</code>. Cờ <code>--as</code> và <code>--as-group</code> là giả danh (impersonation): bạn đang là quản trị cụm nên được phép thử. Câu thứ ba là <code>no</code> vì vai <code>edit</code> chỉ được ĐỌC quota, không sửa/xoá — nhóm của đội không tự nâng trần cho mình. <strong>Đạt khi</strong> đúng <code>yes</code>/<code>no</code>/<code>no</code>.</p></div>
<p><strong>G5 — dọn.</strong></p>
<pre><code class="language-bash"># G5: dọn (giữ lại hai namespace và bộ khởi tạo — mốc cần chúng)
kubectl delete deployment api -n team-web
kubectl delete pod thu client -n team-web
kubectl delete pod,svc api -n team-iot
kubectl delete namespace team-qa</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> mỗi lệnh in một dòng <code>deleted</code>; <code>get ns</code> chỉ còn team-web, team-iot cùng các namespace hệ thống (cộng namespace khác bạn tự tạo). <strong>Đạt khi</strong> <code>team-qa</code> không còn và không còn pod thử nào trong hai namespace của đội.</p></div>

<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul><li><strong>Bậc 1 (hướng nghĩ):</strong> nhóm lỗi theo <em>tệp bị sửa</em>: B01, B04, B05, B06, B10, B11 ở <code>team-iot.yaml</code>; B02, B03, B07, B08, B09 ở <code>team-web.yaml</code>; B12 ở <code>workloads.yaml</code>; B13 ở <code>cross.yaml</code>. Mỗi dòng <code>→</code> có "dữ kiện", không phải đáp án. Với mỗi lỗi tự hỏi: <em>hỏng ồn ào hay hỏng im lặng?</em></li><li><strong>Bậc 2 (khoanh vùng):</strong> hỏng ồn ào (dev sẽ thấy lỗi): K12 (pod bị từ chối), K13 hàng đầu (luồng liên đội treo). Hỏng im lặng: K01, K06, K08, K09, K13 hai hàng cuối. Chưa hỏng nhưng sẽ hỏng khi tải lên: K05, K11. Hai phép K09 và K10 cùng chỉ về MỘT lỗi chép nhầm.</li><li><strong>Bậc 3 (gần lời giải):</strong> B01 là một dòng nhãn bị xoá; B04 là một con số (300m) lớn hơn con số bên cạnh (250m); B07 là một dấu gạch đầu dòng thừa trước <code>podSelector</code>; B10 là một chữ ở <code>namespace:</code>; B12 là một con số hai thay vì một. Chỗ sửa chính xác ở phần lời giải. Với 02 và 03: đọc dòng <code>✗ chặn</code> đầu tiên và dòng <code>vì:</code> trước khi nhìn bảng Used/Hard.</li></ul>

<h3>10. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Hai tác vụ ngắn, mỗi cái có thời gian gợi ý. Đề thi thật khác và không được công bố; đây là bài luyện tốc độ viết quota, LimitRange và NetworkPolicy. Đề thật thường cho tra tài liệu chính thức — hãy kiểm quy định hiện hành trên trang thi của Linux Foundation. Namespace <code>team-ops</code> chưa tồn tại: bạn phải tạo nó (tác vụ A).</p>
<div class="callout ok"><p><strong>Tác vụ A (8 phút).</strong> Tạo namespace <code>team-ops</code>. Trong đó tạo ResourceQuota <code>compute</code>: <code>pods</code> 5, <code>requests.cpu</code> 500m, <code>requests.memory</code> 512Mi, <code>limits.cpu</code> 1, <code>limits.memory</code> 1Gi; và LimitRange <code>defaults</code> loại Container: limit mặc định cpu 200m, memory 128Mi; request mặc định cpu 100m, memory 64Mi. Hệ quả phải đúng: một pod KHÔNG khai resources được nhận, nhưng chỉ nhận được 5 pod như vậy. Lưu tất cả vào <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ B (7 phút).</strong> Trong <code>team-ops</code>: chặn mặc định cả hai chiều; chỉ cho pod trong chính <code>team-ops</code> nói chuyện với nhau; cho mọi pod gọi DNS ra CoreDNS (<code>kube-system</code>, nhãn <code>k8s-app=kube-dns</code>) bằng cả UDP và TCP cổng 53. Hệ quả: pod của team-ops không gọi được pod ở <code>team-web</code>, và ngược lại. Lưu vào <code>de-thi/nop-b-….yaml</code>.</p></div>
<p>Bộ chấm <code>06-cham-de.mjs</code> là MÔ PHỎNG: nó đọc YAML bài nộp, thử sáu pod không khai resources qua LimitRange rồi quota (tác vụ A), và năm luồng mạng (tác vụ B). Chạy trên ba bài nộp mẫu cho mỗi tác vụ — một đúng, hai sai theo kiểu hay gặp (đơn vị <code>512m</code> thay vì <code>512Mi</code>; quên LimitRange; quên cổng TCP của DNS; quên chiều egress):</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/06-cham-de.mjs A chay/cka-8-5-lab/de-thi/nop-a-dung.yaml A chay/cka-8-5-lab/de-thi/nop-a-sai-don-vi.yaml A chay/cka-8-5-lab/de-thi/nop-a-thieu-limitrange.yaml B chay/cka-8-5-lab/de-thi/nop-b-dung.yaml B chay/cka-8-5-lab/de-thi/nop-b-quen-tcp.yaml B chay/cka-8-5-lab/de-thi/nop-b-quen-egress.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: limit-range, resource-quotas, network-policies
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-sai-don-vi.yaml: CHƯA ĐẠT
  ✗ quota requests.memory = 512m (= 0.512 byte) — đề yêu cầu 512Mi
  ✗ 5/6 pod thử (không khai resources) sai kết quả; đầu tiên là pod 1: mong được nhận nhưng bị chặn: pods "thu-1" is forbidden: exceeded quota: compute, requested: requests.memory=64Mi, used: requests.memory=0, limited: requests.memory=512m
Tác vụ A — nop-a-thieu-limitrange.yaml: CHƯA ĐẠT
  ✗ thiếu LimitRange trong team-ops
  ✗ 5/6 pod thử (không khai resources) sai kết quả; đầu tiên là pod 1: mong được nhận nhưng bị chặn: pods "thu-1" is forbidden: failed quota: compute: must specify limits.cpu for: c; limits.memory for: c; requests.cpu for: c; requests.memory for: c
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-quen-tcp.yaml: CHƯA ĐẠT
  ✗ team-ops/app-0 → kube-system/coredns-0:53/TCP: mong QUA, mô phỏng cho CHẶN
Tác vụ B — nop-b-quen-egress.yaml: CHƯA ĐẠT
  ✗ team-ops/app-0 → team-web/api-0:4000/TCP: mong CHẶN, mô phỏng cho QUA</div>
<p>Lời giải mẫu ở phần cuối bài. Hãy làm xong rồi mới mở.</p>

<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Đọc lỗi <code>hong/</code></td><td>3</td><td>13 chỗ sai đều có "triệu chứng" và "chỗ sửa" đúng; có phân loại ồn ào / im lặng / chưa hỏng (mục 4)</td></tr>
<tr><td>Quota trong đợt tăng tải</td><td>1</td><td>nói đúng khoá chạm trần trước (<code>limits.cpu</code>) và vì sao (limit/request tổng của namespace &gt; tỉ lệ hai trần)</td></tr>
<tr><td>Ma trận mạng</td><td>1,5</td><td>giải thích hai điều: vì sao <code>team-qa</code> không chạm được db dù nó trần trụi; vì sao luồng liên đội cần hai phía</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>bài nộp A và B đều qua <code>06-cham-de.mjs</code></td></tr>
<tr><td>Bằng chứng trên cụm thật</td><td>3,5</td><td>output G1–G4 kèm LỆNH; G3 có hai kết quả khác nhau (hoặc ghi trung thực rằng CNI không thi hành policy); G5 đã dọn</td></tr>
</tbody></table>
<p>Rubric của Mốc dự án 8 (mục sau) là rubric KHÁC, do <code>05-cham-moc8.mjs</code> chấm máy; rubric ở đây dành cho phần lab.</p>

<h3>12. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<table><thead><tr><th>Bộ kiểm tĩnh BẮT được</th><th>Bộ kiểm tĩnh BỎ SÓT</th></tr></thead><tbody>
<tr><td>hai tệp nói không khớp (mặc định to hơn trần, namespace chép nhầm, thiếu một phía của luồng)</td><td>cụm thật có đúng như tệp không — ai đó có thể đã <code>kubectl edit</code> tay quota hay thêm policy</td></tr>
<tr><td>luật mở toang, nhóm toàn cụm, thiếu chặn mặc định</td><td>CNI có thật sự thi hành NetworkPolicy không (chỉ phép đo G3 trả lời được)</td></tr>
<tr><td>tổng quota hứa quá sức chứa theo quy ước 80% của bài</td><td>node có chỗ thật cho pod hay không: scheduler còn xét taint, affinity, bộ nhớ trống (chương 7)</td></tr>
<tr><td>workload bị LimitRange/quota từ chối trong mô phỏng</td><td>các webhook admission khác, Pod Security thật, và hành vi controller khi cập nhật cuốn chiếu cần chỗ dư</td></tr>
</tbody></table>
<p>Hai chuyện có thật cho thấy khoảng cách đó. Một: theo bản tổng hợp trên k8s.af, vụ Reddit "Pi-Day" ngày 14/03/2023 xảy ra khi nâng cụm từ 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn, cấu hình mạng dựa vào nhãn đó chọn nhầm. Mọi tệp đều đúng cú pháp; chỉ cái <em>tên khoá</em> đổi. Bài học cho hồ sơ này là suy luận của bài (không nằm trong câu chuyện gốc): các NetworkPolicy của bạn chọn namespace theo nhãn <code>kubernetes.io/metadata.name</code>, RoleBinding chọn theo tên nhóm — tên khoá/nhóm mà mô phỏng coi là hiển nhiên; sau mỗi lần nâng cụm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>) hãy chạy lại bộ kiểm VÀ bốn phép đo C1–C4. Hai, sự cố của chính cuongthai.com ngày 18/08/2026: build xanh, đẩy xanh, tráo xanh mà API chết 502 khoảng bảy phút vì nhầm Dockerfile — "build xanh không có nghĩa là ảnh chạy được". Phiên bản của lab này: <em>hồ sơ xanh không có nghĩa là hàng rào có thật</em>. Vì vậy Mốc 8 đòi cả hai: hồ sơ qua kiểm chéo VÀ bằng chứng đo trên cụm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi điểm 13/13 là bằng chứng cụm an toàn.</strong> Bộ kiểm đọc tệp, không đọc cụm. Người đồng nghiệp sửa tay quota ở cụm (cho nhanh lúc nửa đêm) làm Git và cụm lệch nhau mà không phép nào trong 13 phép biết. Cách tránh: để Git là nguồn sự thật (cụm chỉ nhận qua <code>apply</code> từ Git — GitOps sẽ học ở khoá Kubernetes, đang soạn), và định kỳ so cụm với Git (<code>kubectl diff -f</code> cần cụm thật nên lab này không chạy được ở máy soạn).</p></div>

<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com chỉ có một "đội" — bạn — nên không có hai namespace để rào nhau, và bộ hồ sơ trong bài này chưa cần ở đó. Điều nó có là bản dựng tay của cùng ý: trần theo người/ngày và trần tiền theo ngày của tính năng AI (quota ở tầng ứng dụng); "hộp cát" lưu trữ + email khi không phải production, sau vụ ngày 10/10/2026 rác test lên bucket production và email thật bị gửi ra ngoài (một ranh giới môi trường bằng cấu hình — thứ mà namespace riêng cho môi trường thử kèm quota và policy sẽ làm bằng hạ tầng); smoke-test sau deploy chặn 404 (giống bộ kiểm của lab: kiểm trước khi tin). Và sự cố ngày 23/09/2026 — script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub — là lý do Mốc 8 đòi <code>git tag moc-8</code>: chốt đúng thứ đã chấm, không chấm một thứ rồi nộp một thứ khác.</p>
<p>Khi nào mới đáng dùng cả bộ này: có từ hai đội (hoặc dev/staging/prod) dùng chung một cụm và có người chịu trách nhiệm vận hành cụm; dự án outsourcing chia cụm cho nhiều module; hoặc đội nền tảng "bán" namespace cho đội ứng dụng. Khi chưa cần: một web do một người giữ trên một VPS như cuongthai.com — lúc đó giới hạn bộ nhớ từng dịch vụ trong Compose, theo dõi RAM/đĩa, và một script deploy có chốt là đủ, rẻ hơn nhiều so với một cụm.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ ở trong Git, một khuôn cho mọi đội.</strong> Thêm đội = mở pull request vào thư mục overlay; bộ kiểm giống 01 chạy trong pipeline và đánh đỏ khi thiếu quota, LimitRange, default-deny hay nhóm hợp lệ. Không ai gõ tay lên cụm.</li><li><strong>Con số có cơ sở và có người ký.</strong> Quota dựa trên mức dùng thật (Prometheus, <code>kubectl top</code>) và thoả thuận với đội; việc tổng quota có được vượt sức chứa là quyết định có chủ ý của quản trị viên, ghi bằng văn bản — không phải hệ quả ngẫu nhiên.</li><li><strong>Đổi qua change request.</strong> Nâng quota, mở thêm luồng liên đội, đổi vai — đều qua yêu cầu thay đổi có người duyệt; quyền sửa quota/policy chỉ thuộc nhóm nền tảng, đội ứng dụng không có; <code>cluster-admin</code> chỉ vài người, có lối vào khẩn cấp được ghi lại.</li><li><strong>Kiểm lại sau mỗi lần nâng cấp hoặc đổi CNI.</strong> Chạy lại đúng các phép đo như C1–C4: đội A gọi đội B phải bị chặn, DNS phải qua, pod quên khai phải nhận mặc định. Cảnh báo khi <code>Used</code>/<code>Hard</code> của khoá gần nhất trần vượt ngưỡng.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng bộ khởi tạo, quota, NetworkPolicy và việc ánh xạ nhóm của công ty sang nhóm Kubernetes vẫn là việc của đội bạn; đọc tài liệu nhà cung cấp xem NetworkPolicy được thực thi bằng gì và bật thế nào.</li></ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào:</strong> ticket kiểu "mở namespace cho đội X" hoặc "đội em gọi không được api của đội kia". Việc của bạn là chép khuôn của đội gần nhất qua pull request, đổi đúng tên, chạy bộ kiểm, đính kèm kết quả vào ticket, rồi chờ người duyệt — không <code>kubectl apply</code> tay, không nâng quota hộ. Với ticket "gọi không được": hỏi đủ hai phía (egress của nguồn, ingress của đích), kiểm DNS, và phân biệt timeout (policy) với connection refused (không ai nghe) trước khi kết luận.</p>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>(Intern/fresher) Dev báo "deploy xanh mà không có pod" và log ghi <code>exceeded quota</code>. Bạn làm gì đầu tiên?</strong> Mẫu: <code>describe rs</code> để đọc nguyên văn lỗi (lỗi ở ReplicaSet, không ở Deployment) → xem khoá nào đầy → <code>describe quota</code> xem Used/Hard → hỏi chủ namespace trước khi nâng trần. Đào sâu: "vì sao quota chặn khoá <code>limits.cpu</code> trong khi request còn trống?" — tỉ lệ limit/request của workload cao hơn tỉ lệ hai trần. Lỗi hay gặp: chỉ nhìn Deployment, hoặc tự nâng quota cho "qua việc".</li><li><strong>(Intern/fresher) LimitRange khác ResourceQuota ở đâu?</strong> Mẫu: LimitRange áp cho từng container/pod/PVC — điền mặc định và đặt cận min/max; quota áp cho TỔNG của cả namespace; LimitRange chạy trước quota nên cứu được pod quên khai. Đào sâu: "namespace có quota đòi request mà không có LimitRange, dev quên khai thì sao?" — pod bị từ chối ngay. Lỗi hay gặp: nói LimitRange giới hạn tổng của namespace.</li><li><strong>(1–2 năm) Đã default-deny mà dev báo gọi api của đội khác bị treo. Bạn kiểm gì?</strong> Mẫu: luồng liên đội phải mở ở CẢ HAI phía (egress nguồn, ingress đích); selector đúng dạng (namespaceSelector và podSelector trong CÙNG một phần tử là AND); DNS còn qua; cổng đúng. Treo (timeout) là dấu hiệu bị bỏ gói — policy; còn "connection refused" là không ai nghe. Đào sâu: "NetworkPolicy có chắc đang được thi hành không?" — chỉ khi CNI hỗ trợ (Calico, Cilium…); đo bằng một cặp pod thử. Lỗi hay gặp: chỉ sửa một phía; nhầm hai phần tử riêng (OR) với một phần tử (AND).</li><li><strong>(3+ năm) Chia một cụm cho năm đội: khi nào bạn tách cụm thay vì chỉ chia namespace?</strong> Mẫu: namespace là hàng rào mềm — chia chung control plane, đối tượng cấp cụm (CRD, StorageClass, webhook), nhân và node nếu không tách. Tách cụm khi cần cô lập mạnh (tuân thủ, dữ liệu nhạy cảm), khi đội cần phiên bản CRD/Kubernetes khác nhau, hoặc khi một đội làm "ồn" cả control plane; đổi lại chi phí vận hành, nâng cấp, theo dõi nhân lên theo số cụm. Đào sâu: "tổng quota có được vượt sức chứa không?" — được, nếu là quyết định có chủ ý (bán quá), có cảnh báo và có quy trình khi đụng trần thật. Lỗi hay gặp: "mỗi đội một cụm luôn an toàn hơn" mà bỏ qua chi phí nâng cấp ×N.</li></ul>

<h3>16. 🚀 Thử thách thêm</h3>
<ul><li>Viết thêm phép <strong>K14</strong> vào <code>checks.mjs</code>: mọi Deployment phải có <code>resources.limits</code> khai tường minh (không dựa vào mặc định) — và thử trên <code>tot/</code>: bao nhiêu workload của bài vi phạm? Bạn có đồng ý với chính sách đó không, vì sao (8.2: mặc định là lưới an toàn, không phải kế hoạch)?</li><li>Đổi <code>maxLimitRequestRatio</code> vào LimitRange của team-web (bài 8.2) sao cho <code>api</code> (500m/200m) bị từ chối ngay ở <code>02</code>; sửa <code>api</code> cho qua và chạy lại đợt tăng tải: khoá chặn đầu tiên có đổi không?</li><li>Thêm đội thứ ba <code>team-ops</code> vào hồ sơ bằng Kustomize (khuôn ở bài 8.3), chạy 01: phép nào đổi trạng thái đầu tiên khi tổng quota của ba đội vượt 80% sức chứa?</li></ul>

<h3>🛠 Mốc dự án 8 — namespace chuẩn cho hai đội: quota, LimitRange, NetworkPolicy chặn mặc định</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–7). Mốc 7 chứng minh bạn <em>điều khiển</em> được pod nằm ở đâu; mốc 8 chứng minh bạn <em>chia được cụm cho hai đội</em> — mỗi đội một trần, một mặc định, một hàng rào mạng, một nhóm quyền — và chứng minh bằng cả tệp lẫn phép đo. Để bộ chấm dùng chung, mọi đề tài giữ hai đội tên <code>team-web</code> và <code>team-iot</code> như trong <code>tot/</code>; đề tài của bạn quyết định <em>phần giải thích</em> trong README (bảng cuối mục).</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc8/</code> trong Git gồm: <code>hoso/tot/</code> (hồ sơ namespace của CỤM CỦA BẠN, chép từ <code>tot/</code> rồi sửa cho khớp), <code>cum/nodes.yaml</code> (allocatable THẬT của ba node bạn, lấy bằng <code>kubectl describe node w1 | grep -A6 Allocatable</code> — không giữ số mẫu), <code>ho-so-moc8.yaml</code>, <code>docs/kiem-cheo.txt</code> (output 01 trên hồ sơ của bạn, 0 phép ✗), <code>docs/nap-workload.txt</code> (02), <code>docs/ma-tran-mang.txt</code> (03), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc8.txt</code> và <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> in 0 phép ✗ TRƯỚC khi bạn áp lên cụm (bạn có thể thêm phép của riêng mình, miễn README giải thích). Chạy các chương trình từ <code>labflow-cluster/moc8</code> sau khi liên kết tệp của bài một lần: <code>ln -s &lt;đường dẫn&gt;/chay chay</code> (thêm <code>chay</code> vào <code>.gitignore</code>), rồi gõ <code>node chay/cka-8-5-lab/…</code>; không có liên kết thì chúng dừng với lỗi <code>ENOENT</code>. K11 đọc <code>chay/cka-8-5-lab/cum/nodes.yaml</code>, nên hãy ghi số allocatable thật của bạn vào cả tệp đó, không chỉ vào <code>cum/nodes.yaml</code> trong repo.</li><li>Hai đội đều có đủ bộ: quota đủ khoá, LimitRange nhất quán, default-deny hai chiều, allow-dns đúng dạng, RoleBinding theo nhóm của đội; đúng MỘT luồng liên đội, mở đủ hai phía.</li><li>Tổng requests của hai quota ≤ 80% allocatable thật của các node chạy được việc (K11 trên số thật của bạn); README ghi bạn đã chọn con số quota dựa vào đâu (mức dùng ước tính, thoả thuận giả định với đội).</li><li>Bốn bằng chứng C1–C4 đo trên cụm của bạn, mỗi cái ghi LỆNH đã gõ: C1 LimitRange điền mặc định; C2 sự kiện <code>exceeded quota</code> kèm khoá chặn; C3 hai kết quả khác nhau của luồng liên đội và namespace lạ (hoặc ghi trung thực rằng CNI không thi hành policy); C4 ba câu trả lời <code>auth can-i</code>.</li><li>Hai tác vụ kiểu CKA của mục 10 qua <code>06-cham-de.mjs</code>.</li><li><code>node 05-cham-moc8.mjs ho-so-moc8.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — nếu một mục không làm được, ghi lý do trong README thay vì điền cho đẹp. README liệt kê lệnh cho từng trường, một đoạn "điều gì ngoài kế hoạch đã xảy ra" và trường <code>deTai</code> kèm một dòng theo bảng dưới. Repo có tag <code>moc-8</code> (chốt đúng thứ đã chấm — nhớ sự cố 23/09/2026 ở mục 13).</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Dựng hai overlay Kustomize cho hai đội từ MỘT base (khuôn ở bài 8.3), và chứng minh <code>kubectl kustomize</code> ra đúng các tệp của <code>tot/</code> (so bằng <code>diff</code>).</li><li>Thêm đội thứ ba <code>team-ops</code> (mục 7) và ghi vào README: phép nào của 01 đổi trạng thái, và con số nào bạn phải sửa trong <code>nodes.yaml</code>/quota để lại qua.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Bảng ba dòng: dịch vụ nào của đồ án xếp vào team-web, dịch vụ nào vào team-iot; vì sao một nhóm năm sinh viên vẫn nên có default-deny + quota (nhóm thật sự là "hai đội" khi có CI chạy trong cụm); và một đoạn vì sao nhóm chưa cần tách cụm</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm một phép K14 của riêng bạn (ví dụ: dịch vụ thanh toán chỉ nhận kết nối từ api) và ghi quy trình change request để mở thêm một luồng liên đội</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Đây là đề tài khớp nhất với mốc: thêm kịch bản "đội iot ăn hết quota" (đo như C2 trên team-iot) và một đoạn phân tích khoá nào chặn trước, vì sao</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Ghi cách quota đếm tài nguyên mở rộng (khoá <code>requests.</code> + tên tài nguyên, bài 8.1) và vì sao taint/nhãn của mốc 7 chọn node còn quota của mốc 8 đếm lượng — hai hàng rào khác nhau, cần cả hai</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: hai "đội" trong đề tài của bạn là ai, luồng liên đội duy nhất là gì, và bạn đo hàng rào đó bằng lệnh nào</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-cheo.mjs</code> trên hồ sơ của bạn in 0 phép ✗ trước khi áp lên cụm, với <code>nodes.yaml</code> là số thật.</li><li>C1–C4 đều có lệnh và kết quả; C3 có hai kết quả khác nhau hoặc ghi trung thực lý do không đạt; G5 đã dọn (hoặc README ghi rõ bạn giữ lại cái gì và vì sao).</li><li><code>05-cham-moc8.mjs</code> in <code>Điểm: 10/10</code>, README ghi lệnh cho từng trường; repo có tag <code>moc-8</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-8</code></li><li>tệp <code>docs/kiem-cheo.txt</code> và dòng cuối của <code>docs/cham-moc8.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn trong mẫu là đường dẫn của kho bài — ở repo của bạn đổi thành <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-8-5-lab/tot     # thư mục hồ sơ namespace của BẠN (ở repo bạn: hoso/tot)
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl run thu --image=busybox:1.36 -n team-web -- sleep 3600 &amp;&amp; kubectl describe pod thu -n team-web", ketQua: true }
  - { ma: C2, lenh: "kubectl scale deploy api -n team-web --replicas=6 &amp;&amp; kubectl describe rs -n team-web", ketQua: true }
  # C3 cần HAI lệnh: luồng liên đội mở (in ok) và namespace lạ bị chặn (timeout) — ghi cả hai kết quả trong README
  - { ma: C3, lenh: "kubectl exec -n team-web client -- wget -q -T 3 -O- http://api.team-iot:9100 ; kubectl exec -n team-qa scratch -- wget -q -T 3 -O- http://api.team-iot:9100", ketQua: true }
  - { ma: C4, lenh: "kubectl auth can-i create deployments -n team-iot --as=an --as-group=team-web-devs", ketQua: true }
deThi:
  A: chay/cka-8-5-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-8-5-lab/de-thi/nop-b-dung.yaml
readme: { lenhChoTungTruong: true }</code></pre>
<p>Mẫu C3 cần HAI lệnh, vì chỉ một lệnh không chứng minh được gì: lệnh <code>exec</code> từ <code>team-web/client</code> phải in <code>ok</code> (luồng liên đội mở), còn lệnh từ <code>team-qa/scratch</code> phải hết thời gian chờ mà không in <code>ok</code> (namespace lạ bị chặn). Hai lệnh dùng đúng pod và tên DNS của Service ở G3 (<code>api.team-iot</code>); pod trần như <code>scratch</code> không có tên DNS dạng <code>pod.namespace</code>.</p>
<p>Bộ chấm 05 là MÔ PHỎNG: nó đọc hồ sơ nộp và áp rubric của bài (năm nhóm × 2 điểm; nó tự tính lại phép kiểm chéo và hai tác vụ chứ không tin điểm tự khai) — không phải rubric của Kubernetes hay của Linux Foundation. Chạy trên hồ sơ mẫu và trên hồ sơ lỗi mẫu (hồ sơ hỏng, thiếu lệnh C3, đề A sai đơn vị, đề B quên TCP, README thiếu lệnh); sau đó chạy trên hồ sơ của bạn:</p>
<pre><code class="language-bash">node chay/cka-8-5-lab/05-cham-moc8.mjs chay/cka-8-5-lab/ho-so-moc8-mau.yaml
node chay/cka-8-5-lab/05-cham-moc8.mjs chay/cka-8-5-lab/ho-so-moc8-loi.yaml</code></pre>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc8-mau.yaml
✓ 1 Hồ sơ nhất quán: nhãn, quyền, đúng namespace, tổng quota vừa cụm: 2/2  (4/4 phép)
✓ 2 Quota + LimitRange: đủ khoá, nhất quán, pod quên khai vẫn vừa, workload qua: 2/2  (5/5 phép)
✓ 3 Mạng: chặn mặc định, DNS đúng dạng, không mở toang, luồng liên đội đủ hai phía: 2/2  (4/4 phép)
✓ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh kubectl và kết quả: 2/2  (4/4 bằng chứng)
✓ 5 Hai tác vụ kiểu CKA (0,5 mỗi tác vụ) + README ghi lệnh cho từng trường (1): 2/2  (A đạt, B đạt, README đủ)
Điểm: 10/10</div>
<div class="out">MÔ PHỎNG (bộ chấm tự viết; rubric của bài, không phải của Kubernetes) — hồ sơ: ho-so-moc8-loi.yaml
✗ 1 Hồ sơ nhất quán: nhãn, quyền, đúng namespace, tổng quota vừa cụm: 0/2  (0/4 phép)
✗ 2 Quota + LimitRange: đủ khoá, nhất quán, pod quên khai vẫn vừa, workload qua: 0/2  (0/5 phép)
✗ 3 Mạng: chặn mặc định, DNS đúng dạng, không mở toang, luồng liên đội đủ hai phía: 0/2  (0/4 phép)
✗ 4 Bốn bằng chứng đo trên cụm (C1–C4), mỗi cái có lệnh kubectl và kết quả: 1/2  (2/4 bằng chứng)
✗ 5 Hai tác vụ kiểu CKA (0,5 mỗi tác vụ) + README ghi lệnh cho từng trường (1): 0/2  (A chưa, B chưa, README thiếu)
Điểm: 1/10</div>
<p>Hồ sơ lỗi được 1/10: hồ sơ hỏng làm ba nhóm đầu về 0, chỉ hai bằng chứng có lệnh <code>kubectl</code> và ketQua true được tính. Lưu ý bộ chấm chỉ biết tệp bạn nộp — trường <code>ketQua: true</code> là lời khai của bạn, và README với lệnh cho từng trường là chỗ người xem kiểm lại lời khai đó.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>(1) Mười ba lỗi của <code>hong/</code></strong> — mỗi dòng: tệp, triệu chứng nếu tin hồ sơ, chỗ sửa:</p>
<table><thead><tr><th>Lỗi</th><th>Chỗ phá và triệu chứng</th><th>Cách sửa</th></tr></thead><tbody>
<tr><td>B01 (K01)</td><td><code>team-iot.yaml</code>: namespace mất nhãn <code>pod-security.kubernetes.io/enforce</code> — hỏng im lặng: không báo lỗi nào, chỉ là Pod Security không còn ép gì ở đó (cụm dùng cấu hình mặc định của nó)</td><td>thêm lại <code>enforce: baseline</code></td></tr>
<tr><td>B02 (K02)</td><td><code>team-web.yaml</code>: quota thiếu <code>limits.cpu</code> — không còn trần cho tổng limit CPU; im lặng, và pod cũng không bị đòi khai limit CPU</td><td>thêm <code>limits.cpu: "3"</code></td></tr>
<tr><td>B03 (K03, kéo theo K05)</td><td><code>team-web.yaml</code>: LimitRange chỉ còn <code>max</code>/<code>min</code> — theo 8.2 mặc định thành chính max: pod quên khai nhận 1 CPU / 1Gi, ăn hai phần ba <code>requests.cpu</code> của đội</td><td>khai lại <code>default</code> và <code>defaultRequest</code></td></tr>
<tr><td>B04 (K04)</td><td><code>team-iot.yaml</code>: <code>defaultRequest.cpu</code> 300m lớn hơn <code>default.cpu</code> 250m — trên cụm thật apiserver từ chối chính LimitRange lúc <code>apply</code> (8.2), nên namespace không có LimitRange nào; dòng K12 về <code>api-1</code> trong output là hệ quả của giả định mô phỏng "LimitRange đã được nhận"</td><td>đặt <code>defaultRequest.cpu</code> 100m</td></tr>
<tr><td>B05 (K05)</td><td><code>team-iot.yaml</code>: limit bộ nhớ mặc định 800Mi — <code>limits.memory</code> 2Gi chỉ chứa 2 pod quên khai; chưa hỏng nhưng tải lên là chặn</td><td>đặt lại 256Mi (hoặc nâng quota có chủ ý)</td></tr>
<tr><td>B06 (K06)</td><td><code>team-iot.yaml</code>: <code>default-deny-all</code> chỉ còn <code>[Ingress]</code> — egress vẫn bị cô lập nhờ policy khác, nên K13 không bắt; nhưng ai xoá <code>allow-dns-egress</code> thì egress mở toang</td><td><code>policyTypes: [Ingress, Egress]</code></td></tr>
<tr><td>B07 (K07)</td><td><code>team-web.yaml</code>: <code>allow-dns-egress</code> có hai phần tử <code>to</code> (OR): mọi pod ở <code>kube-system</code> HOẶC pod <code>k8s-app=kube-dns</code> trong chính team-web — sai dạng, mở rộng hơn ý định (vẫn giới hạn cổng 53)</td><td>bỏ dấu gạch đầu dòng trước <code>podSelector</code> để thành MỘT phần tử (AND)</td></tr>
<tr><td>B08 (K08, K13)</td><td><code>team-web.yaml</code>: policy <code>allow-all-ingress</code> với <code>namespaceSelector: {}</code> — mọi namespace vào mọi pod team-web; ma trận: ingress-nginx → db và team-qa → db đều QUA</td><td>xoá policy; mở đúng từng luồng cần</td></tr>
<tr><td>B09 (K09)</td><td><code>team-web.yaml</code>: RoleBinding gắn nhóm <code>system:authenticated</code> — mọi người dùng đã xác thực của cụm có vai edit ở team-web; im lặng</td><td>gắn nhóm <code>team-web-devs</code></td></tr>
<tr><td>B10 (K09, K10)</td><td><code>team-iot.yaml</code>: RoleBinding <code>devs-edit</code> khai <code>namespace: team-web</code> — chép nhầm; cùng tên trong cùng namespace với RoleBinding của team-web nên cái áp sau ghi đè cái áp trước; team-iot không có RoleBinding nào</td><td><code>namespace: team-iot</code></td></tr>
<tr><td>B11 (K11)</td><td><code>team-iot.yaml</code>: quota xin <code>requests.cpu: "3"</code> — tổng 4500m vượt 80% của 3600m (2880m); quota vẫn qua, nhưng pod sẽ Pending vì node không đủ chỗ (quota không phải đặt chỗ, 8.1)</td><td>trần ≤ phần được chia (ví dụ <code>"1"</code>) hoặc thêm node</td></tr>
<tr><td>B12 (K12)</td><td><code>workloads.yaml</code>: <code>db</code> đặt <code>limits.cpu: "2"</code> lớn hơn max 1 — pod bị từ chối <code>maximum cpu usage per Container is 1, but limit is 2</code>; Deployment xanh nhưng 0 pod, lỗi ở ReplicaSet</td><td>đặt <code>"1"</code> hoặc nâng max có chủ ý</td></tr>
<tr><td>B13 (K13)</td><td><code>cross.yaml</code>: chỉ còn phía ingress — api của team-web gọi api của team-iot bị treo (egress của team-web không cho)</td><td>thêm lại policy egress <code>allow-egress-to-iot-api</code></td></tr>
</tbody></table>
<p><strong>(2) Đợt tăng tải (mục 5):</strong> khoá chặn là <code>limits.cpu</code> (3 trên 3) tại <code>api-4</code>, trong khi <code>requests.cpu</code> mới 1300m trên 1500m. Chọn một trong hai cách: tăng trần limits có chủ ý, hoặc đặt <code>maxLimitRequestRatio</code> ở LimitRange để workload không xin limit cao gấp nhiều lần request.</p>
<p><strong>(3) Ma trận mạng (mục 6):</strong> <code>team-qa</code> không chạm được db vì ingress của <code>db-0</code> bị cô lập và không luật nào cho <code>team-qa</code> — hàng rào nằm ở phía được bảo vệ. Luồng liên đội cần hai phía vì kết nối chỉ qua khi egress của nguồn LẪN ingress của đích cùng cho phép; chỉ một phía là bị chặn (B13).</p>
<p><strong>(4) Tác vụ A</strong> — phần kubectl đã chạy ở mục 7 (<code>kubectl create namespace</code>, <code>kubectl create quota</code>), thêm LimitRange viết tay; tệp nộp đúng (<code>06</code> chấm ĐẠT):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: team-ops
spec: {}
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: compute
  namespace: team-ops
spec:
  hard:
    limits.cpu: "1"
    limits.memory: 1Gi
    pods: "5"
    requests.cpu: 500m
    requests.memory: 512Mi
---
apiVersion: v1
kind: LimitRange
metadata:
  name: defaults
  namespace: team-ops
spec:
  limits:
    - type: Container
      default: { cpu: 200m, memory: 128Mi }
      defaultRequest: { cpu: 100m, memory: 64Mi }</code></pre>
<p><strong>Tác vụ B</strong> — ba policy; chú ý allow-dns là MỘT phần tử <code>to</code> có hai selector và hai cổng giao thức:</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-all, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-same-namespace, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - podSelector: {}
  egress:
    - to:
        - podSelector: {}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns-egress, namespace: team-ops }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }</code></pre>
<p>Ba kiểu sai bộ chấm đã bắt (mục 10): <code>512m</code> là 0,512 chứ không phải 512Mi; không LimitRange thì pod quên khai bị quota từ chối; DNS thiếu TCP làm truy vấn dài hơn 512 byte hay chuyển sang TCP bị chặn; chỉ chặn ingress thì pod vẫn gọi ra ngoài thoải mái.</p>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Bài kế tiếp trong khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-6-quiz">8.6 — kiểm tra chương 8 (8 câu tình huống)</a>.</li><li>Sẽ học kỹ ở chương 9: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">bài 9.1</a> (StorageClass và cấp phát động — quota cũng đếm được ổ đĩa theo <code>requests.storage</code>, bài 8.1); ở chương 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">bài 10.1</a> (cây gỡ lỗi từ triệu chứng tới thành phần) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">bài 10.4</a> (mạng hỏng — luồng treo hay bị từ chối); ở chương 11: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">bài 11.3</a> (admission: thêm một chính sách mà mọi pod phải qua).</li><li>CNI nào thi hành NetworkPolicy: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">bài 6.2</a>; quyền theo nhóm và vai edit/view/admin: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">bài 5.4</a>; nâng cấp cụm và vì sao phải chạy lại phép đo sau đó: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>; lập lịch và taint (chọn node, bổ sung cho quota đếm lượng): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-6-lab">lab chương 7</a>.</li><li>Khoá <a href="/courses/kubernetes">Kubernetes</a> (nền ứng dụng — NetworkPolicy, RBAC, request/limit; phần lớn đang soạn, sẽ học kỹ ở đó) và <a href="/courses/incident-response">Incident Response</a> (đang soạn): runbook khi một đội báo hết quota hoặc gọi mạng bị treo; <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn): sinh bộ khởi tạo bằng công cụ thay vì chép tay.</li><li>Khoá <a href="/courses/linux-bash">Linux</a>: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">bài 14.1</a> (cgroups — nơi Linux thực sự thi hành limit CPU/bộ nhớ mà quota và LimitRange chỉ khai báo).</li><li>Lộ trình nghề: <a href="/roadmap/devops">lộ trình DevOps</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Từ thư mục gốc kho bài, chạy <code>node chay/cka-8-5-lab/01-kiem-cheo.mjs</code> rồi thêm <code>chay/cka-8-5-lab/hong</code>; chép ba dòng ✗ bạn thấy đáng sợ nhất vào README và phân loại mỗi dòng: ồn ào, im lặng, hay chưa hỏng.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code>, đổi <code>default: { cpu: 250m, memory: 256Mi }</code> của team-web thành <code>memory: 1Gi</code>, chạy lại 01 trên bản sao: phép nào báo (K05: chỉ 4 pod mặc định vừa quota) và các phép khác có đổi không? Rồi xoá bản sao.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code> lần nữa, đổi <code>port: 9100</code> thành <code>9101</code> trong <code>cross.yaml</code> (một chỗ), chạy 01 và 03: luồng nào chuyển sang CHẶN, và vì sao đó chỉ là một phía hỏng?</li><li>Điền bảng tám luồng (QUA/CHẶN) từ trí nhớ TRƯỚC, rồi chạy <code>03-ma-tran-mang.mjs</code> và gạch những ô bạn đoán sai.</li><li>(Có cụm) làm G0 và G1, rồi G2 và G3; chép lệnh + kết quả vào <code>docs/</code>, và ghi dòng bạn thấy khác với mô tả "cần thấy".</li></ol><p><strong>Đạt khi:</strong> bạn có (a) ba dòng ✗ đã phân loại, (b) hai bản sao thử nghiệm với phép báo đúng như dự đoán, (c) bảng tám luồng đã chấm đúng sai, và (d) nếu có cụm: lệnh + kết quả của G1–G3.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Tenant dossier (hồ sơ namespace)</span><span class="v">bộ tệp trong Git quyết định một đội được làm gì trên cụm: namespace, quota, LimitRange, NetworkPolicy, RoleBinding, workload — tên do bài đặt</span></div>
  <div class="kv"><span class="k">Cross-check (kiểm chéo)</span><span class="v">phép kiểm tìm chỗ hai tệp nói không khớp nhau, thay vì kiểm từng tệp riêng</span></div>
  <div class="kv"><span class="k">Silent failure (hỏng im lặng)</span><span class="v">lỗi không báo gì, cụm vẫn xanh, nhưng hàng rào hoặc trần đã mất</span></div>
  <div class="kv"><span class="k">Impersonation (giả danh người dùng)</span><span class="v">dùng <code>--as</code>/<code>--as-group</code> để kiểm quyền của một người/nhóm khác khi bạn đủ quyền</span></div>
  <div class="kv"><span class="k">Default-deny (chặn mặc định)</span><span class="v">NetworkPolicy chọn mọi pod và không có luật, để chỉ những luồng được mở tường minh mới qua</span></div>
  <div class="kv"><span class="k">Two-sided flow (luồng hai phía)</span><span class="v">luồng liên namespace cần egress ở nguồn VÀ ingress ở đích cùng cho phép</span></div>
  <div class="kv"><span class="k">Blocking key (khoá chặn)</span><span class="v">khoá của ResourceQuota chạm trần trước và là khoá nằm trong lời báo exceeded quota</span></div>
  <div class="kv"><span class="k">Overcommit (bán quá)</span><span class="v">tổng quota hứa ra vượt sức chứa thật của cụm — chấp nhận được khi là quyết định có chủ ý</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Lab chương 8 gom quota, LimitRange, NetworkPolicy chặn mặc định và RBAC theo nhóm thành MỘT hồ sơ trong Git, rồi kiểm chéo nó bằng mười ba phép trước khi chạm cụm.</li><li>Lỗi nguy hiểm nhất là lỗi hỏng im lặng (thiếu nhãn Pod Security, luật mở toang, nhóm toàn cụm) — cụm vẫn xanh, chỉ hàng rào mất.</li><li>Khi tải tăng, khoá của quota chạm trần trước có thể là <code>limits.cpu</code> chứ không phải <code>requests.cpu</code>; cảnh báo phải bám khoá gần trần nhất.</li><li>Luồng liên đội phải mở ở cả hai phía; hàng rào đứng ở phía được bảo vệ nên một namespace trần trụi vẫn không chạm được namespace đã có default-deny.</li><li>Kiểm tĩnh không thay được phép đo trên cụm: CNI có thi hành policy không, Git có khớp cụm không — Mốc 8 đòi cả hồ sơ lẫn bốn bằng chứng có lệnh.</li><li>Với cuongthai.com (một VPS + Compose) chưa cần cả bộ này; nó đáng dùng khi có từ hai đội thật sự dùng chung một cụm.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas — kubernetes.io</span><span class="lc-sub">Trang chính thức: các khoá quota, scope, cách từ chối và đọc Used/Hard. Đối chiếu với mục 5 và lời giải B02, B11.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges — kubernetes.io</span><span class="lc-sub">Trang chính thức: mặc định, min/max, tỉ lệ limit/request. Đối chiếu với B03, B04, B05.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies — kubernetes.io</span><span class="lc-sub">Trang chính thức: cô lập theo hướng, AND/OR trong from/to, default-deny, và lưu ý CNI phải thi hành policy. Đối chiếu với mục 6 và B06–B08, B13.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/multi-tenancy/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Multi-tenancy — kubernetes.io</span><span class="lc-sub">Trang chính thức về chia cụm cho nhiều đội: hàng rào mềm của namespace và khi nào nên tách cụm.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật có link tới bài hậu kiểm của chính các công ty — nơi có câu chuyện Reddit Pi-Day nhắc ở mục 12.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">Đề cương chính thức của kỳ thi CKA; so với bảng "ba mảnh chương 8" để thấy mảnh nào là việc quản trị thật, mảnh nào được thi.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz (8 questions)|||8.6 — Kiểm tra Chương 8 (8 câu)",
      slug: "cka-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 8: Deployment thiếu pod vì quota, quota là trần chứ không đặt chỗ, LimitRange chỉ min/max, dry-run không thấy Deployment, một dấu gạch AND/OR của NetworkPolicy, vai edit, Cluster Autoscaler và khoá limits.cpu đầy trước.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Quiz</span>
<h2>Check what stuck: eight questions on quotas, defaults and shared clusters</h2>
<p class="lead">Eight scenario questions that follow chapter 8 in order: a Deployment that is green with a missing pod and where its cause is written (8.1), a quota that is a ceiling and not a reservation (8.1), what the apiserver fills in when a LimitRange only has min and max (8.2), a dry run that cannot see a Deployment (8.2), one dash that turns AND into OR in a NetworkPolicy (8.3), what the edit role leaves in the hands of the people it fences in (8.3), an autoscaler that will not add a node (8.4) and the quota key that fills first (8.5). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The questions that cost the most in real work are 1 (a green apply with no pod and no Pending) and 5 (a fence that looks closed and is open). The questions need no cluster; only the practice at the bottom does (the three machines of lab 0.1 or the kind cluster).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say where to read why a Deployment has fewer pods than replicas when no pod is Pending.</li>
<li>I can say why a pod that passed its quota can still stay Pending, and which of the two gates said no.</li>
<li>I can predict the request a pod receives when a LimitRange declares only min and max, and count how many such pods a quota admits.</li>
<li>I can explain why a server dry run of a Deployment does not show a LimitRange refusal, and what to test instead.</li>
<li>I can read a NetworkPolicy from list and tell, by counting dashes, whether its selectors are ANDed or ORed.</li>
<li>I can name three things the edit role allows that a namespace does not stop, and say which quota key is likely to fill first.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the object was accepted, so the fence is working".</strong> Five of the eight questions share one root: a green apply, a created Deployment, a valid NetworkPolicy and a bound role all say "accepted", and none of them says "does what you meant". The refusal comes later (at the ReplicaSet), somewhere else (at the scheduler), or never (an OR you did not want). After every change read the consequence: describe rs, the Used column of the quota, the pods really present, and a test from the other side of the fence. Re-read section 7 of lesson 8.1 and section 6 of lesson 8.3 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">The ceiling</span><span class="lz-d">ResourceQuota at admission: Used plus new against Hard, equal passes; a ceiling, not a reservation.</span></div>
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">The defaults</span><span class="lz-d">LimitRange fills what is forgotten, checks min and max; only Pods and PVCs, not Deployments.</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">The shared building</span><span class="lz-d">Namespace kit: quota, LimitRange, default-deny, group binding; one dash is AND or OR.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Scale the cluster</span><span class="lz-d">HPA, metrics-server, Cluster Autoscaler and Karpenter, VPA; each reads the signal of the previous one.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">The lab</span><span class="lz-d">Thirteen cross-checks and Milestone 8: quota, LimitRange and default-deny for two teams.</span></div>
</div>
<h3>Check eight questions yourself</h3>
<p>All eight questions can be checked with a small program instead of trusting the explanation. It reads the same YAML files as the questions (quotas, a LimitRange, two NetworkPolicies, nodes and pods in chay/cka-8-6-quiz/, and the role excerpt of lesson 8.3) and applies the rules of the official pages. This is a simulation: it has no etcd, no network, no real controllers and no scoring, and it decides only admit or refuse, fit or no fit. It was run on the authoring machine (macOS arm64, Node 26.8.1); the verdicts come from the rules, so your machine prints the same.</p>
<pre><code class="language-bash">node chay/cka-8-6-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: resource-quotas (Used + mới &gt; Hard thì chặn, bằng thì qua), limit-range (chỉ min/max thì default = max), scheduler (request vs allocatable), network-policies (một phần tử from = AND, hai phần tử = OR), rbac (vai edit). Không có etcd, không có mạng, không có controller thật.

[Câu 1] Deployment shop-api replicas=6, quota team-shop
  pod được tạo 5/6; Used requests.cpu sau đó = 2 (Hard 2)
  pod thứ 6 bị chặn ở khoá requests.cpu: Used 2000m + mới 400m = 2400m &gt; Hard 2000m
  =&gt; ReplicaSet không tạo nổi pod thứ 6, nên KHÔNG có pod Pending nào để describe; lý do nằm ở sự kiện FailedCreate của ReplicaSet

[Câu 2] quota là trần, không phải chỗ đã đặt
  tổng allocatable của cụm = 8 CPU; tổng requests.cpu của hai quota = 16 CPU
  cửa quota team-b: Used 0 + 1 = 1 ≤ Hard 8 =&gt; QUA
  cửa scheduler w1: sổ đã đặt 3500m, còn 500m, pod xin 1 =&gt; Insufficient cpu
  cửa scheduler w2: sổ đã đặt 3500m, còn 500m, pod xin 1 =&gt; Insufficient cpu

[Câu 3] LimitRange chỉ khai min và max
  apiserver điền cho LimitRange: default cpu=500m memory=512Mi; defaultRequest cpu=500m memory=512Mi
  pod docs-worker không khai tài nguyên =&gt; nhận request cpu=500m,memory=512Mi · limit cpu=500m,memory=512Mi
  quota team-docs nhận 4 pod; pod thứ 5 bị chặn ở khoá requests.cpu (Used 2000m + 500m &gt; Hard 2000m)
  nếu pod nhận request bằng min (100m): sức chứa theo requests.cpu = 20 pod (đây là con số của cách hiểu SAI "mặc định = min")

[Câu 4] dry-run=server với Deployment so với với Pod
  LimitRanger có nhìn kind Deployment không? false =&gt; dry-run=server trên Deployment: không có lỗi LimitRange
  LimitRanger có nhìn kind Pod không? true =&gt; pod sinh từ template: limit cpu 2 so với max 1
  pods "render-xxxxx" is forbidden: maximum cpu usage per Container is 1, but limit is 2
  =&gt; apply thật: Deployment được lưu, replicas mong muốn 2, pod được tạo 0/2

[Câu 5] from: một phần tử (AND) so với hai phần tử (OR)
  q5-np-mot-phan-tu.yaml: from có 1 phần tử =&gt; AND
    team-shop/exporter (role=exporter) → reports-store:5432  QUA
    team-shop/orders-db (role=database) → reports-store:5432  CHẶN
    team-data/exporter (role=exporter) → reports-store:5432  CHẶN
    team-lab/exporter (role=exporter)  → reports-store:5432  CHẶN
  q5-np-hai-phan-tu.yaml: from có 2 phần tử =&gt; OR
    team-shop/exporter (role=exporter) → reports-store:5432  QUA
    team-shop/orders-db (role=database) → reports-store:5432  QUA
    team-data/exporter (role=exporter) → reports-store:5432  QUA
    team-lab/exporter (role=exporter)  → reports-store:5432  CHẶN

[Câu 6] vai edit (trích từ lab 8.3) làm được gì trong namespace của đội
  xoá NetworkPolicy    có
  tạo NetworkPolicy    có
  đọc Secret           có
  kubectl exec         có
  sửa ResourceQuota    không
  sửa Deployment       có

[Câu 7] Cluster Autoscaler: node mẫu của nhóm có chứa nổi pod không
  etl-big (xin 5 CPU, 8Gi) trên node mẫu ng-general-mau (3900m CPU): KHÔNG vừa dù node còn trống hoàn toàn =&gt; không thêm node
    nhóm large (7900m CPU) thì vừa: true
  etl-small (xin 1 CPU, 2Gi) trên node mẫu ng-general-mau (3900m CPU): vừa =&gt; thêm node

[Câu 8] api được đặt replicas=8 — khoá nào chạm trần trước
  pod được tạo 4/8
  Used/Hard: requests.cpu 1/2 · limits.cpu 3/3 · pods 4/12
  pod thứ 5 bị chặn ở khoá: limits.cpu
  mức đầy của requests.cpu: 50% (đồng hồ này không báo gì) · của limits.cpu: 100%

[Đọc lại YAML] mọi tệp của bài đều đọc được bằng js-yaml
  q1-deploy-shop-api.yaml: Deployment/shop-api
  q1-quota-shop.yaml: ResourceQuota/compute
  q2-nodes-va-pods.yaml: Node/w1, Node/w2, Pod/a-batch-1, Pod/a-batch-2, Pod/b-web-moi
  q2-quota-hai-namespace.yaml: ResourceQuota/compute, ResourceQuota/compute
  q3-limitrange-min-max.yaml: LimitRange/bounds
  q3-pod-quen-khai.yaml: Pod/docs-worker
  q3-quota-docs.yaml: ResourceQuota/compute
  q4-deploy-render.yaml: Deployment/render
  q4-limitrange-max1.yaml: LimitRange/bounds
  q5-nguon.yaml: Pod/exporter, Pod/orders-db, Pod/exporter, Pod/exporter
  q5-np-hai-phan-tu.yaml: NetworkPolicy/store-from-exporter
  q5-np-mot-phan-tu.yaml: NetworkPolicy/store-from-exporter
  q7-node-groups.yaml: Node/ng-general-mau, Node/ng-large-mau
  q7-pods-pending.yaml: Pod/etl-big, Pod/etl-small
  q8-deploy-api.yaml: Deployment/api
  q8-quota-api.yaml: ResourceQuota/compute</div>
<p>Read it against the questions: the sixth pod would reach 2400m against 2000m, so five pods exist and no one is Pending (question 1); the quotas total 16 CPU on a cluster of 8, and the scheduler, not the quota, says no (question 2); default and defaultRequest become the max, so four pods fit and not twenty (question 3); the LimitRanger does not look at a Deployment but does look at a Pod (question 4); one dash admits only team-shop/exporter and two dashes admit orders-db and team-data/exporter too (question 5); edit writes NetworkPolicy and reads Secrets but not ResourceQuota (question 6); a 3.9 CPU template cannot hold 5 CPU (question 7); and limits.cpu is at 100% while requests.cpu is at 50% (question 8).</p>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs Next.js, Express, PostgreSQL and Redis with Docker Compose on one VPS with 6 GB of RAM. There is no quota there: you are the quota. The caps that exist were written by hand after something broke: builds on the VPS were killed for lack of memory (exit 137) and a build cache once grew to 7.6 GB on the same disk as PostgreSQL, so builds moved to the home machine and a weekly job cleans the disk. On a shared cluster the same decisions become a LimitRange, a ResourceQuota and an alert on Used against Hard, and they hold when nobody is looking. The day to change your mind: two teams that really share the machines, and nobody who can say in one minute who ate the memory. Write three lines in your own words about that day.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"A Deployment shows 5/6 and no pod is Pending. What do you do?" (question 1, intern level) Describe the ReplicaSet and read the FailedCreate event; "exceeded quota" or "forbidden" is written there, because the pod was refused before it existed. Follow-up: why there is nothing for the scheduler to say. Common wrong answer: describe the pods that exist, or add nodes.</li>
<li>"What is the difference between a ResourceQuota and a LimitRange?" (questions 2, 3 and 4, fresher) A quota caps a namespace in total and a LimitRange sets defaults and bounds for each container; the LimitRanger runs first, the quota last. Follow-up: what happens to a pod that declares nothing when only a quota exists. Common wrong answer: "a quota reserves resources".</li>
<li>"How do you let one team call another team's service without opening the namespace?" (question 5, one to two years) A policy in the target namespace and one in the source, each with one from item that holds both a namespaceSelector and a podSelector. Follow-up: what changes if they are two items. Common wrong answer: namespaceSelector: {} because "it works".</li>
<li>"Is a namespace a security boundary? What would you add for two teams that do not trust each other?" (questions 6 and 8, three or more years) A soft fence for names, RBAC, quota and policy; not for the kernel, the nodes, the apiserver, etcd or cluster-wide objects; a custom role, audit and admission policy close the edit gaps, and distrust or legal rules mean separate clusters. Common wrong answer: "namespaces isolate everything".</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>The namespace kit (namespace, quota, LimitRange, default-deny, DNS exception, group binding) lives in Git and is applied from a pipeline that also runs a checklist; a namespace made by hand is the one that is found missing three of the seven items.</li>
<li>Alerts follow every key of every quota, nearest to its ceiling, and the ticket for a "pods missing" case starts with the output of describe rs copied into it.</li>
<li>Quota and role changes go through a change request, and the number of people allowed to edit quotas or NetworkPolicies is short and written down; on a managed cluster (EKS, GKE, AKS) the control plane is the provider's job but all of this stays with the team.</li>
</ul>
<h3>Exam-style task (practice, not a real exam)</h3>
<p>About 6 minutes. In namespace exam8, create a ResourceQuota that allows 3 pods and requests.cpu of 1, then a Deployment of 4 replicas that request 300m each, and say how many pods exist and where the missing one is explained. Solution, one command per step:</p>
<pre><code class="language-bash">kubectl create namespace exam8
kubectl -n exam8 create quota q --hard=pods=3,requests.cpu=1
kubectl -n exam8 create deployment web --image=nginx:1.27 --replicas=4
kubectl -n exam8 set resources deployment web --requests=cpu=300m
kubectl -n exam8 get pods
kubectl -n exam8 describe rs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three pods in kubectl get pods (the pods key stops the fourth, and 3 × 300m = 900m is under 1000m), and in describe rs a FailedCreate event that says exceeded quota. The Deployment may first try its pods without a request and be refused; once the request is set, read the events again. <strong>Done when:</strong> exactly three pods exist and you have copied the FailedCreate line.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program.</li>
<li>On your cluster (lab 0.1), run kubectl get quota,limitrange -A and kubectl describe quota in one namespace, and say without looking at the lessons which key is nearest to its ceiling and what each Used column proves.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 1, 5 and 8 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ResourceQuota</span><span class="v">A ceiling on the total of a namespace, enforced at admission; a ceiling, not a reservation.</span></div>
<div class="kv"><span class="k">LimitRange</span><span class="v">Defaults and bounds for each container, Pod or PVC; fills what a developer forgot.</span></div>
<div class="kv"><span class="k">Used / Hard</span><span class="v">The two columns of a quota: what is counted so far, and the ceiling; equal still passes.</span></div>
<div class="kv"><span class="k">FailedCreate</span><span class="v">The event of a ReplicaSet that tried to create a pod and was refused.</span></div>
<div class="kv"><span class="k">Server dry run</span><span class="v">A request judged by the real apiserver without saving; the LimitRanger only sees Pods and PVCs.</span></div>
<div class="kv"><span class="k">from item</span><span class="v">One dash under from in a NetworkPolicy; selectors in one item are ANDed, items are ORed.</span></div>
<div class="kv"><span class="k">Node group template</span><span class="v">The sample node the autoscaler imagines to decide whether a Pending pod would fit.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A quota refuses at admission, so a pod over the ceiling never exists and the reason is on the ReplicaSet.</li>
<li>A quota is a ceiling, not a reservation: it can promise more than the cluster has, and the scheduler has the last word.</li>
<li>With only min and max, the apiserver sets default to the max and defaultRequest to default; declare them yourself.</li>
<li>A server dry run runs admission, but the LimitRanger only sees Pods and PVCs; test with a Pod.</li>
<li>One dash is AND, two are OR; the role edit writes NetworkPolicy and reads Secrets, so a namespace is a soft fence.</li>
<li>An autoscaler adds a node only if a template node would fit the pod, and a quota alert must follow every key.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">The official page behind questions 1, 2 and 8: hard limits, Used, and the two kinds of refusal.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges</span><span class="lc-sub">The official page behind questions 3 and 4: defaults, min, max and which objects are checked.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies</span><span class="lc-sub">The official page behind question 5: selectors in one item and in several items.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 8.3 Multi-tenancy patterns</span><span class="lc-sub">The namespace kit and the edit role behind questions 5 and 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 8.5 Lab 8 and Milestone 8</span><span class="lc-sub">The thirteen cross-checks and the quota key that fills first, behind question 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về hạn mức, mặc định và cụm dùng chung</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 8: một Deployment xanh mà thiếu pod và nơi ghi nguyên nhân (8.1), quota là trần chứ không phải chỗ đã đặt (8.1), apiserver điền gì khi LimitRange chỉ có min và max (8.2), một lần dry run không nhìn thấy Deployment (8.2), một dấu gạch biến AND thành OR trong NetworkPolicy (8.3), vai edit để lại gì trong tay những người nó rào (8.3), một autoscaler không chịu thêm node (8.4) và khoá quota đầy trước (8.5). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật là câu 1 (apply xanh mà không có pod và không có Pending) và câu 5 (hàng rào trông đã đóng mà đang mở). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (ba máy ảo của lab 0.1 hoặc cụm kind).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được phải đọc ở đâu để biết vì sao Deployment có ít pod hơn replicas khi không pod nào Pending.</li>
<li>Tôi nói được vì sao một pod đã qua quota vẫn có thể Pending, và cửa nào trong hai cửa đã nói không.</li>
<li>Tôi đoán được request mà pod nhận khi LimitRange chỉ khai min và max, và đếm được quota nhận bao nhiêu pod như vậy.</li>
<li>Tôi giải thích được vì sao dry run phía server với Deployment không hiện lời từ chối của LimitRange, và nên thử cái gì thay vào đó.</li>
<li>Tôi đọc được danh sách from của một NetworkPolicy và, bằng cách đếm dấu gạch, nói được các bộ chọn là AND hay OR.</li>
<li>Tôi kể được ba điều vai edit cho phép mà namespace không ngăn, và nói được khoá quota nào có khả năng đầy trước.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đối tượng đã được nhận nên hàng rào đang hoạt động".</strong> Năm trong tám câu cùng một gốc: apply xanh, Deployment được tạo, NetworkPolicy hợp lệ và vai đã được gắn đều nói "đã nhận", và không cái nào nói "làm đúng điều bạn muốn". Lời từ chối đến sau (ở ReplicaSet), ở chỗ khác (ở scheduler), hoặc không bao giờ (một OR bạn không hề muốn). Sau mỗi thay đổi hãy đọc hệ quả: describe rs, cột Used của quota, các pod thật sự có mặt, và một phép thử từ phía bên kia hàng rào. Nếu bất ngờ, đọc lại mục 7 của bài 8.1 và mục 6 của bài 8.3.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.1</span><span class="lz-t">Cái trần</span><span class="lz-d">ResourceQuota ở admission: Used cộng phần mới so với Hard, bằng thì qua; là trần, không phải chỗ đã đặt.</span></div>
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Các mặc định</span><span class="lz-d">LimitRange điền phần bị quên, kiểm min và max; chỉ Pod và PVC, không phải Deployment.</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Toà nhà dùng chung</span><span class="lz-d">Bộ khởi tạo namespace: quota, LimitRange, chặn mặc định, gắn vai theo nhóm; một dấu gạch là AND hay OR.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Co giãn cụm</span><span class="lz-d">HPA, metrics-server, Cluster Autoscaler và Karpenter, VPA; mỗi tầng đọc tín hiệu của tầng trước.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Lab</span><span class="lz-d">Mười ba phép kiểm chéo và Mốc 8: quota, LimitRange và chặn mặc định cho hai đội.</span></div>
</div>
<h3>Tự kiểm tám câu bằng chương trình</h3>
<p>Câu 1 đến câu 8 kiểm được bằng một chương trình nhỏ thay vì tin lời giải thích. Nó đọc chính các tệp YAML của đề (các quota, một LimitRange, hai NetworkPolicy, node và pod trong chay/cka-8-6-quiz/, cùng đoạn trích vai của bài 8.3) rồi áp quy tắc của các trang tài liệu chính thức. Đây là mô phỏng: không có etcd, không có mạng, không có controller thật và không chấm điểm; nó chỉ quyết định nhận hay từ chối, vừa hay không vừa. Chạy trên máy soạn (macOS arm64, Node 26.8.1); các kết luận là kết quả của quy tắc nên máy bạn in giống hệt.</p>
<pre><code class="language-bash">node chay/cka-8-6-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: resource-quotas (Used + mới &gt; Hard thì chặn, bằng thì qua), limit-range (chỉ min/max thì default = max), scheduler (request vs allocatable), network-policies (một phần tử from = AND, hai phần tử = OR), rbac (vai edit). Không có etcd, không có mạng, không có controller thật.

[Câu 1] Deployment shop-api replicas=6, quota team-shop
  pod được tạo 5/6; Used requests.cpu sau đó = 2 (Hard 2)
  pod thứ 6 bị chặn ở khoá requests.cpu: Used 2000m + mới 400m = 2400m &gt; Hard 2000m
  =&gt; ReplicaSet không tạo nổi pod thứ 6, nên KHÔNG có pod Pending nào để describe; lý do nằm ở sự kiện FailedCreate của ReplicaSet

[Câu 2] quota là trần, không phải chỗ đã đặt
  tổng allocatable của cụm = 8 CPU; tổng requests.cpu của hai quota = 16 CPU
  cửa quota team-b: Used 0 + 1 = 1 ≤ Hard 8 =&gt; QUA
  cửa scheduler w1: sổ đã đặt 3500m, còn 500m, pod xin 1 =&gt; Insufficient cpu
  cửa scheduler w2: sổ đã đặt 3500m, còn 500m, pod xin 1 =&gt; Insufficient cpu

[Câu 3] LimitRange chỉ khai min và max
  apiserver điền cho LimitRange: default cpu=500m memory=512Mi; defaultRequest cpu=500m memory=512Mi
  pod docs-worker không khai tài nguyên =&gt; nhận request cpu=500m,memory=512Mi · limit cpu=500m,memory=512Mi
  quota team-docs nhận 4 pod; pod thứ 5 bị chặn ở khoá requests.cpu (Used 2000m + 500m &gt; Hard 2000m)
  nếu pod nhận request bằng min (100m): sức chứa theo requests.cpu = 20 pod (đây là con số của cách hiểu SAI "mặc định = min")

[Câu 4] dry-run=server với Deployment so với với Pod
  LimitRanger có nhìn kind Deployment không? false =&gt; dry-run=server trên Deployment: không có lỗi LimitRange
  LimitRanger có nhìn kind Pod không? true =&gt; pod sinh từ template: limit cpu 2 so với max 1
  pods "render-xxxxx" is forbidden: maximum cpu usage per Container is 1, but limit is 2
  =&gt; apply thật: Deployment được lưu, replicas mong muốn 2, pod được tạo 0/2

[Câu 5] from: một phần tử (AND) so với hai phần tử (OR)
  q5-np-mot-phan-tu.yaml: from có 1 phần tử =&gt; AND
    team-shop/exporter (role=exporter) → reports-store:5432  QUA
    team-shop/orders-db (role=database) → reports-store:5432  CHẶN
    team-data/exporter (role=exporter) → reports-store:5432  CHẶN
    team-lab/exporter (role=exporter)  → reports-store:5432  CHẶN
  q5-np-hai-phan-tu.yaml: from có 2 phần tử =&gt; OR
    team-shop/exporter (role=exporter) → reports-store:5432  QUA
    team-shop/orders-db (role=database) → reports-store:5432  QUA
    team-data/exporter (role=exporter) → reports-store:5432  QUA
    team-lab/exporter (role=exporter)  → reports-store:5432  CHẶN

[Câu 6] vai edit (trích từ lab 8.3) làm được gì trong namespace của đội
  xoá NetworkPolicy    có
  tạo NetworkPolicy    có
  đọc Secret           có
  kubectl exec         có
  sửa ResourceQuota    không
  sửa Deployment       có

[Câu 7] Cluster Autoscaler: node mẫu của nhóm có chứa nổi pod không
  etl-big (xin 5 CPU, 8Gi) trên node mẫu ng-general-mau (3900m CPU): KHÔNG vừa dù node còn trống hoàn toàn =&gt; không thêm node
    nhóm large (7900m CPU) thì vừa: true
  etl-small (xin 1 CPU, 2Gi) trên node mẫu ng-general-mau (3900m CPU): vừa =&gt; thêm node

[Câu 8] api được đặt replicas=8 — khoá nào chạm trần trước
  pod được tạo 4/8
  Used/Hard: requests.cpu 1/2 · limits.cpu 3/3 · pods 4/12
  pod thứ 5 bị chặn ở khoá: limits.cpu
  mức đầy của requests.cpu: 50% (đồng hồ này không báo gì) · của limits.cpu: 100%

[Đọc lại YAML] mọi tệp của bài đều đọc được bằng js-yaml
  q1-deploy-shop-api.yaml: Deployment/shop-api
  q1-quota-shop.yaml: ResourceQuota/compute
  q2-nodes-va-pods.yaml: Node/w1, Node/w2, Pod/a-batch-1, Pod/a-batch-2, Pod/b-web-moi
  q2-quota-hai-namespace.yaml: ResourceQuota/compute, ResourceQuota/compute
  q3-limitrange-min-max.yaml: LimitRange/bounds
  q3-pod-quen-khai.yaml: Pod/docs-worker
  q3-quota-docs.yaml: ResourceQuota/compute
  q4-deploy-render.yaml: Deployment/render
  q4-limitrange-max1.yaml: LimitRange/bounds
  q5-nguon.yaml: Pod/exporter, Pod/orders-db, Pod/exporter, Pod/exporter
  q5-np-hai-phan-tu.yaml: NetworkPolicy/store-from-exporter
  q5-np-mot-phan-tu.yaml: NetworkPolicy/store-from-exporter
  q7-node-groups.yaml: Node/ng-general-mau, Node/ng-large-mau
  q7-pods-pending.yaml: Pod/etl-big, Pod/etl-small
  q8-deploy-api.yaml: Deployment/api
  q8-quota-api.yaml: ResourceQuota/compute</div>
<p>Đối chiếu với đề: pod thứ sáu sẽ lên 2400m so với 2000m nên có năm pod và không pod nào Pending (câu 1); hai quota cộng lại 16 CPU trên cụm 8 CPU, và scheduler chứ không phải quota nói không (câu 2); default và defaultRequest thành max nên vừa bốn pod chứ không phải hai mươi (câu 3); LimitRanger không nhìn Deployment nhưng nhìn Pod (câu 4); một dấu gạch chỉ nhận team-shop/exporter còn hai dấu nhận cả orders-db và team-data/exporter (câu 5); edit ghi được NetworkPolicy và đọc được Secret nhưng không sửa được ResourceQuota (câu 6); node mẫu 3,9 CPU không chứa nổi 5 CPU (câu 7); và limits.cpu ở 100% trong khi requests.cpu ở 50% (câu 8).</p>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy Next.js, Express, PostgreSQL và Redis bằng Docker Compose trên một VPS 6 GB RAM. Ở đó không có quota: bạn chính là quota. Các cái trần đang có đều do tay viết ra sau khi có chuyện hỏng: build trên VPS bị giết vì thiếu bộ nhớ (exit 137) và có lần cache build phình 7,6 GB trên chính đĩa chứa PostgreSQL, nên build chuyển về máy nhà và một job hằng tuần dọn đĩa. Trên cụm dùng chung, các quyết định đó thành một LimitRange, một ResourceQuota và một cảnh báo Used so với Hard, và chúng vẫn đúng khi không ai nhìn. Ngày bạn đổi ý: hai đội thật sự dùng chung máy, và không ai nói được trong một phút ai đã ăn hết bộ nhớ. Hãy viết ba dòng bằng lời của bạn về ngày đó.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Deployment hiện 5/6 mà không pod nào Pending. Bạn làm gì?" (câu 1, cấp intern) Describe ReplicaSet rồi đọc sự kiện FailedCreate; "exceeded quota" hay "forbidden" nằm ở đó, vì pod bị từ chối trước khi tồn tại. Câu đào sâu: vì sao scheduler không có gì để nói. Lỗi hay gặp: describe các pod đang có, hoặc thêm node.</li>
<li>"ResourceQuota khác LimitRange thế nào?" (câu 2, 3 và 4, fresher) Quota đặt trần tổng cho cả namespace còn LimitRange đặt mặc định và cận cho từng container; LimitRanger chạy trước, quota chạy cuối. Câu đào sâu: pod không khai gì thì ra sao khi chỉ có quota. Lỗi hay gặp: "quota đặt chỗ trước tài nguyên".</li>
<li>"Làm sao cho đội này gọi dịch vụ của đội kia mà không mở toang namespace?" (câu 5, một đến hai năm) Một policy ở namespace đích và một ở nguồn, mỗi cái có một phần tử from chứa cả namespaceSelector và podSelector. Câu đào sâu: nếu là hai phần tử thì đổi gì. Lỗi hay gặp: namespaceSelector: {} vì "chạy được".</li>
<li>"Namespace có phải ranh giới bảo mật không? Hai đội không tin nhau thì bạn thêm gì?" (câu 6 và 8, từ ba năm) Hàng rào mềm cho tên, RBAC, quota và policy; không cho nhân, node, apiserver, etcd hay đối tượng cấp cụm; vai tự thiết kế, audit và chính sách admission bịt chỗ hở của edit, còn không tin nhau hoặc ràng buộc pháp lý thì tách cụm. Lỗi hay gặp: "namespace cô lập mọi thứ".</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Bộ khởi tạo namespace (namespace, quota, LimitRange, chặn mặc định, ngoại lệ DNS, gắn vai theo nhóm) nằm trong Git và được áp từ pipeline có chạy thêm một checklist; namespace tạo tay là cái bị phát hiện thiếu ba trong bảy mục.</li>
<li>Cảnh báo bám mọi khoá của mọi quota, khoá nào gần trần nhất, và ticket "thiếu pod" bắt đầu bằng kết quả describe rs được chép vào ticket.</li>
<li>Đổi quota và đổi vai đi qua change request, số người được sửa quota hay NetworkPolicy ngắn và được ghi lại; trên cụm managed (EKS, GKE, AKS) control plane là việc của nhà cung cấp nhưng tất cả những thứ này vẫn của đội.</li>
</ul>
<h3>Tác vụ kiểu đề thi (bài luyện, không phải đề thật)</h3>
<p>Khoảng 6 phút. Trong namespace exam8, tạo một ResourceQuota cho 3 pod và requests.cpu là 1, rồi một Deployment 4 bản mỗi pod request 300m, và nói có bao nhiêu pod và nguyên nhân pod thiếu được giải thích ở đâu. Lời giải, mỗi bước một lệnh:</p>
<pre><code class="language-bash">kubectl create namespace exam8
kubectl -n exam8 create quota q --hard=pods=3,requests.cpu=1
kubectl -n exam8 create deployment web --image=nginx:1.27 --replicas=4
kubectl -n exam8 set resources deployment web --requests=cpu=300m
kubectl -n exam8 get pods
kubectl -n exam8 describe rs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba pod trong kubectl get pods (khoá pods chặn pod thứ tư, và 3 × 300m = 900m còn dưới 1000m), và trong describe rs có sự kiện FailedCreate nói exceeded quota. Deployment có thể thử tạo pod lúc chưa có request và bị từ chối; khi đã đặt request, hãy đọc lại sự kiện. <strong>Đạt khi:</strong> đúng ba pod tồn tại và bạn đã chép được dòng FailedCreate.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó.</li>
<li>Trên cụm của bạn (lab 0.1), chạy kubectl get quota,limitrange -A và kubectl describe quota ở một namespace, rồi nói, không nhìn bài, khoá nào gần trần nhất và mỗi cột Used chứng minh điều gì.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 1, 5 và 8 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">ResourceQuota (hạn mức tài nguyên)</span><span class="v">Cái trần cho tổng của một namespace, được thi hành ở admission; là trần chứ không phải chỗ đã đặt.</span></div>
<div class="kv"><span class="k">LimitRange (khoảng giới hạn)</span><span class="v">Mặc định và cận cho từng container, Pod hoặc PVC; điền phần dev đã quên.</span></div>
<div class="kv"><span class="k">Used / Hard (đã dùng / trần)</span><span class="v">Hai cột của quota: phần đã tính tới giờ và cái trần; bằng nhau vẫn qua.</span></div>
<div class="kv"><span class="k">FailedCreate (tạo thất bại)</span><span class="v">Sự kiện của ReplicaSet đã thử tạo pod và bị từ chối.</span></div>
<div class="kv"><span class="k">Server dry run (chạy thử phía server)</span><span class="v">Yêu cầu được apiserver thật đánh giá mà không lưu; LimitRanger chỉ nhìn Pod và PVC.</span></div>
<div class="kv"><span class="k">from item (phần tử from)</span><span class="v">Một dấu gạch dưới from trong NetworkPolicy; bộ chọn trong một phần tử là AND, các phần tử là OR.</span></div>
<div class="kv"><span class="k">Node group template (node mẫu của nhóm)</span><span class="v">Node mẫu mà autoscaler tưởng tượng ra để quyết định pod Pending có vừa hay không.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Quota từ chối ở admission nên pod vượt trần không bao giờ tồn tại và lý do nằm ở ReplicaSet.</li>
<li>Quota là trần chứ không phải chỗ đã đặt: nó có thể hứa nhiều hơn cụm có, và scheduler có tiếng nói cuối.</li>
<li>Chỉ có min và max thì apiserver đặt default bằng max và defaultRequest bằng default; hãy tự khai.</li>
<li>Dry run phía server có chạy admission, nhưng LimitRanger chỉ nhìn Pod và PVC; hãy thử bằng Pod.</li>
<li>Một dấu gạch là AND, hai dấu là OR; vai edit ghi được NetworkPolicy và đọc được Secret, nên namespace là hàng rào mềm.</li>
<li>Autoscaler chỉ thêm node nếu node mẫu chứa nổi pod, và cảnh báo quota phải bám mọi khoá.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Trang chính thức đằng sau câu 1, 2 và 8: hard, Used và hai kiểu từ chối.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/limit-range/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Limit Ranges</span><span class="lc-sub">Trang chính thức đằng sau câu 3 và 4: mặc định, min, max và đối tượng nào được kiểm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Network Policies</span><span class="lc-sub">Trang chính thức đằng sau câu 5: bộ chọn trong một phần tử và trong nhiều phần tử.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 8.3 Mẫu dùng chung cụm</span><span class="lc-sub">Bộ khởi tạo namespace và vai edit đứng sau câu 5 và 6.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 8.5 Lab 8 và Mốc dự án 8</span><span class="lc-sub">Mười ba phép kiểm chéo và khoá quota đầy trước, đứng sau câu 8.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Deployment shop-api asks for 6 replicas, each pod requests 400m CPU, and the quota of namespace team-shop has requests.cpu: 2. The apply is green, kubectl get deploy shows READY 5/6, and kubectl get pods lists five pods, none of them Pending. Where do you read the cause?|||Deployment shop-api đặt 6 bản, mỗi pod request 400m CPU, và quota của namespace team-shop có requests.cpu: 2. Lệnh apply xanh, kubectl get deploy cho READY 5/6, và kubectl get pods chỉ liệt kê năm pod, không pod nào Pending. Bạn đọc nguyên nhân ở đâu?",
            "options": [
              "kubectl describe pod on one of the five running pods, in the Events section|||kubectl describe pod ở một trong năm pod đang chạy, trong mục Events",
              "kubectl top nodes, to see whether the nodes have run out of CPU|||kubectl top nodes, để xem các node đã hết CPU chưa",
              "kubectl describe rs of the Deployment: a FailedCreate event with \"exceeded quota\"|||kubectl describe rs của Deployment: sự kiện FailedCreate có chữ \"exceeded quota\"",
              "The kube-scheduler log on the control plane, because the sixth pod could not be placed on any node|||Log của kube-scheduler trên control plane, vì pod thứ sáu không đặt được lên node nào trong cụm"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Five pods of 400m make 2000m, exactly the Hard value, and \"equal\" still passes; the sixth would make 2400m, so the apiserver refuses it at admission and the pod is never written to etcd. That is why there is no Pending pod to describe: the ReplicaSet tried, failed, and recorded FailedCreate on itself (the program prints 5/6 and the 2400m > 2000m line). D is the tempting one: the scheduler only ever sees pods that exist, and this one does not. A shows nothing about a pod that was never created, and B measures real CPU, which is not what stopped it (lesson 8.1, sections 5 and 7).|||C đúng. Năm pod 400m là 2000m, đúng bằng Hard và \"bằng\" vẫn qua; pod thứ sáu sẽ làm thành 2400m nên apiserver từ chối ở bước admission và pod không bao giờ được ghi vào etcd. Vì vậy không có pod Pending nào để describe: ReplicaSet đã thử, thất bại và ghi FailedCreate lên chính nó (chương trình in 5/6 và dòng 2400m > 2000m). D là phương án hấp dẫn nhất: scheduler chỉ thấy những pod đã tồn tại, mà pod này thì không. A không cho biết gì về một pod chưa từng được tạo, còn B đo CPU thật, thứ không hề chặn nó (bài 8.1, mục 5 và 7)."
          },
          {
            "question": "Two teams each have a quota requests.cpu: 8 and the cluster has two workers of 4 CPU. team-a runs pods that request 3.5 CPU on each worker. A new pod of team-b requests 1 CPU and stays Pending with FailedScheduling \"Insufficient cpu\", although team-b uses nothing yet. What explains it?|||Hai đội mỗi đội có quota requests.cpu: 8 và cụm có hai worker 4 CPU. team-a chạy các pod request 3,5 CPU trên mỗi worker. Một pod mới của team-b request 1 CPU và cứ Pending với FailedScheduling \"Insufficient cpu\", dù team-b chưa dùng gì. Điều gì giải thích?",
            "options": [
              "A quota is a ceiling, not a reservation: 16 CPU are promised on a cluster that has only 8|||Quota là trần chứ không phải chỗ đã đặt: đã hứa 16 CPU trên một cụm chỉ có 8 CPU",
              "The Used column of team-b is wrong, and deleting then recreating the quota resets it|||Cột Used của team-b bị sai, và xoá rồi tạo lại quota sẽ đặt lại nó",
              "A LimitRange in team-b rejects the pod in silence, which is why no event names a quota|||Một LimitRange trong team-b từ chối pod trong im lặng, nên không sự kiện nào nhắc tới quota",
              "The quota of team-a has priority, so the scheduler holds team-b pods until team-a gives CPU back|||Quota của team-a có ưu tiên, nên scheduler giữ pod của team-b cho tới khi team-a trả CPU lại"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. The pod passes the quota gate (0 + 1 is within 8) and then meets the scheduler, which compares requests with what each worker still has: 500m left on w1 and on w2, and the pod asks for 1. Quota only caps a namespace; nobody promised that the CPU exists, and quotas may add up to more than the cluster (the program prints 16 against 8). D is the tempting one: quotas do not rank teams, and the message names the scheduler, not a quota. B is wrong because Used is computed by the apiserver and is 0 here. C is wrong because a LimitRange refusal would be a 403 on creation, not a Pending pod. See lesson 8.1, section 8.|||A đúng. Pod qua cửa quota (0 + 1 nằm trong 8) rồi gặp scheduler, thứ so request với phần mỗi worker còn lại: còn 500m ở w1 và ở w2, mà pod xin 1. Quota chỉ đặt trần cho một namespace; không ai hứa rằng CPU đó tồn tại, và các quota có thể cộng lại lớn hơn cụm (chương trình in 16 so với 8). D là phương án hấp dẫn nhất: quota không xếp hạng các đội, và thông báo gọi tên scheduler chứ không gọi quota. B sai vì Used do apiserver tính và ở đây bằng 0. C sai vì LimitRange từ chối sẽ là 403 ngay lúc tạo, không phải pod Pending. Xem bài 8.1, mục 8."
          },
          {
            "question": "LimitRange bounds in team-docs declares only min (cpu 100m) and max (cpu 500m, memory 512Mi), with no default. The quota has requests.cpu: 2 and pods: 10. Developers deploy pods that declare no resources at all. How many such pods are admitted?|||LimitRange bounds trong team-docs chỉ khai min (cpu 100m) và max (cpu 500m, memory 512Mi), không khai default. Quota có requests.cpu: 2 và pods: 10. Dev triển khai các pod không khai tài nguyên nào. Có bao nhiêu pod như vậy được nhận?",
            "options": [
              "20 pods, because a pod with no request is charged the min of 100m|||20 pod, vì pod không khai request bị tính theo min là 100m",
              "10 pods, because only the pods key of the quota applies when nothing is declared|||10 pod, vì khi không khai gì thì chỉ khoá pods của quota có hiệu lực",
              "None: the quota demands a request and a limit, so every pod is refused with \"must specify\"|||Không pod nào: quota đòi request và limit, nên mọi pod bị từ chối với \"must specify\"",
              "4 pods: default and defaultRequest silently become the max, 500m for each pod|||4 pod: default và defaultRequest ngầm lấy bằng max, tức 500m cho mỗi pod"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. When a LimitRange declares only min and max, the apiserver fills default with the max and defaultRequest with default, so each pod gets request and limit of 500m CPU and 512Mi; the fifth pod makes 2500m and is refused with \"exceeded quota\" on requests.cpu (the program prints 4 pods). A is the tempting one: the min is a floor for what a developer may declare, not a default. B ignores that the quota counts requests. C is wrong because the LimitRanger step runs before the quota and fills the values, so \"must specify\" does not appear. Declare default and defaultRequest explicitly and read the object back with get -o yaml (lesson 8.2, section 4).|||D đúng. Khi LimitRange chỉ khai min và max, apiserver điền default bằng max và defaultRequest bằng default, nên mỗi pod nhận request và limit 500m CPU và 512Mi; pod thứ năm làm thành 2500m và bị từ chối \"exceeded quota\" ở requests.cpu (chương trình in 4 pod). A là phương án hấp dẫn nhất: min là sàn cho những gì dev được khai, không phải mặc định. B quên rằng quota tính theo request. C sai vì bước LimitRanger chạy trước quota và điền các giá trị, nên \"must specify\" không xuất hiện. Hãy khai default và defaultRequest tường minh và đọc lại bằng get -o yaml (bài 8.2, mục 4)."
          },
          {
            "question": "The LimitRange of team-render has max cpu: 1. A Deployment render has a container with limits.cpu: 2. kubectl apply --dry-run=server prints \"created (server dry run)\" with no error, but the real apply gives READY 0/2. Why did the dry run not warn, and what is the better test?|||LimitRange của team-render có max cpu: 1. Deployment render có một container với limits.cpu: 2. kubectl apply --dry-run=server in ra \"created (server dry run)\" không lỗi, nhưng apply thật cho READY 0/2. Vì sao dry run không cảnh báo, và cách thử tốt hơn là gì?",
            "options": [
              "--dry-run=server only checks the YAML schema, exactly like the client mode, so you must add --validate=strict|||--dry-run=server chỉ kiểm lược đồ YAML, y hệt chế độ client, nên phải thêm cờ --validate=strict vào lệnh",
              "The LimitRanger judges only Pods and PVCs, not a Deployment: test with a Pod built from the same template|||LimitRanger chỉ xét Pod và PVC, không xét Deployment: hãy thử bằng một Pod dựng từ cùng template",
              "A new LimitRange takes effect only after the controller-manager restarts, so wait for the restart|||LimitRange mới chỉ có hiệu lực sau khi controller-manager khởi động lại, nên hãy chờ nó khởi động lại",
              "Admission runs only on a real apply, so a server dry run checks nothing and is useless here|||Admission chỉ chạy khi apply thật, nên dry run phía server không kiểm gì và vô ích ở đây"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. A server dry run goes through the whole admission chain without saving, but the LimitRanger only judges Pod and PersistentVolumeClaim objects (the program prints false for Deployment, true for Pod). The Deployment is stored, and the refusal comes later, when the ReplicaSet creates the pods: pods \"render-xxxxx\" is forbidden: maximum cpu usage per Container is 1, but limit is 2, visible in describe rs. A is the tempting one but wrong: server mode does run admission. D is wrong for the same reason, and C invents a restart that does not exist. Test with a Pod, as in lesson 8.2, section 8.|||B đúng. Dry run phía server đi qua cả chuỗi admission nhưng không lưu, song LimitRanger chỉ xét đối tượng Pod và PersistentVolumeClaim (chương trình in false với Deployment, true với Pod). Deployment được lưu, và lời từ chối đến sau, khi ReplicaSet tạo pod: pods \"render-xxxxx\" is forbidden: maximum cpu usage per Container is 1, but limit is 2, xem được trong describe rs. A hấp dẫn nhưng sai: chế độ server có chạy admission. D sai cùng lý do, còn C bịa ra một lần khởi động lại không tồn tại. Hãy thử bằng Pod, như bài 8.2, mục 8."
          },
          {
            "question": "NetworkPolicy store-from-exporter in team-data selects pods app=reports-store, and its ingress has two items under from: a namespaceSelector for team-shop, then a separate item \"- podSelector: role=exporter\". The author wanted \"only the exporter of team-shop\". Which pods can reach port 5432?|||NetworkPolicy store-from-exporter trong team-data chọn pod app=reports-store, và ingress của nó có hai phần tử dưới from: một namespaceSelector cho team-shop, rồi một phần tử riêng \"- podSelector: role=exporter\". Tác giả muốn \"chỉ exporter của team-shop\". Pod nào vào được cổng 5432?",
            "options": [
              "Only team-shop/exporter, because both selectors must match|||Chỉ team-shop/exporter, vì cả hai bộ chọn đều phải khớp",
              "Every pod of team-shop (orders-db too), plus the exporter pods of team-data itself|||Mọi pod của team-shop (cả orders-db), cộng các pod exporter của chính team-data",
              "Every pod labelled role=exporter in any namespace of the cluster, including the one in team-lab|||Mọi pod mang nhãn role=exporter ở bất kỳ namespace nào của cụm, kể cả pod trong team-lab",
              "Nobody: the apiserver rejects a from list with two items|||Không ai: apiserver từ chối danh sách from có hai phần tử"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Each dash under from is a separate item and the items are ORed: item 1 admits every pod of namespace team-shop, item 2 admits role=exporter pods in the policy own namespace (a podSelector alone means the same namespace). The program shows orders-db and team-data/exporter let in, team-lab/exporter shut out. A is the tempting one: it describes the file with one item (one dash, two selectors inside it), where the two conditions are ANDed. C forgets that a bare podSelector never leaves the policy namespace. D is wrong, the shape is valid. The fix is deleting one dash (lesson 8.3, section 6).|||B đúng. Mỗi dấu gạch dưới from là một phần tử riêng và các phần tử là OR: phần tử 1 nhận mọi pod của namespace team-shop, phần tử 2 nhận các pod role=exporter trong chính namespace của policy (podSelector đứng một mình nghĩa là cùng namespace). Chương trình cho thấy orders-db và team-data/exporter lọt vào, team-lab/exporter bị chặn. A là phương án hấp dẫn nhất: nó tả tệp có một phần tử (một dấu gạch, hai bộ chọn bên trong), nơi hai điều kiện là AND. C quên rằng podSelector trần không ra khỏi namespace của policy. D sai, cú pháp hợp lệ. Cách sửa là xoá một dấu gạch (bài 8.3, mục 6)."
          },
          {
            "question": "The devs of team-web are bound with a RoleBinding (not a ClusterRoleBinding) to the ClusterRole edit in their namespace, which already has a default-deny NetworkPolicy and a ResourceQuota. Which statement is true?|||Dev của team-web được gắn bằng RoleBinding (không phải ClusterRoleBinding) với ClusterRole edit trong namespace của họ, nơi đã có NetworkPolicy chặn mặc định và ResourceQuota. Phát biểu nào đúng?",
            "options": [
              "Because the binding is namespaced, devs cannot touch NetworkPolicy; only cluster admins can|||Vì phép gắn nằm trong namespace nên dev không đụng được NetworkPolicy; chỉ quản trị cụm mới đụng được",
              "edit only covers Deployments and Pods; reading Secrets needs the admin role|||edit chỉ bao Deployment và Pod; đọc Secret cần vai admin",
              "edit covers everything in the namespace, so devs can raise their own ResourceQuota|||edit bao mọi thứ trong namespace, nên dev có thể tự nâng ResourceQuota của mình",
              "Devs can delete the default-deny NetworkPolicy and read Secrets, but cannot change the ResourceQuota|||Dev xoá được NetworkPolicy chặn mặc định và đọc được Secret, nhưng không sửa được ResourceQuota"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. The namespaced binding limits WHERE edit applies, not WHAT it contains; in the rules read in lesson 8.3 (an excerpt from the Kubernetes source, not the whole role) edit writes networkpolicies and reads secrets, and does not write resourcequotas, which the program prints as có, có and không. So the fence can be removed by the people it fences in, and the way out is a custom role, audit, or an admission policy. A is the tempting one: it confuses scope with content. B is wrong about Secrets. C is wrong about quotas: that is the point of keeping the quota out of the dev role.|||D đúng. Phép gắn trong namespace giới hạn edit áp dụng Ở ĐÂU, không giới hạn nó CHỨA GÌ; trong các quy tắc đã đọc ở bài 8.3 (một đoạn trích từ mã nguồn Kubernetes, không phải cả vai) edit ghi được networkpolicies và đọc được secrets, và không ghi được resourcequotas, đúng như chương trình in có, có và không. Nên hàng rào có thể bị chính những người nó rào gỡ đi; lối ra là một vai tự thiết kế, audit hoặc chính sách admission. A là phương án hấp dẫn nhất: nó nhầm phạm vi với nội dung. B sai về Secret. C sai về quota: việc giữ quota ngoài vai của dev chính là mục đích."
          },
          {
            "question": "A pod etl-big requests 5 CPU and has nodeSelector pool=general. The group general has 4-vCPU machines (3.9 CPU allocatable), max size 10 and only 2 nodes now. Cluster Autoscaler is running, nodes are idle, and the pod stays Pending for hours with no new node. What is going on, and what do you do?|||Một pod etl-big request 5 CPU và có nodeSelector pool=general. Nhóm general có máy 4 vCPU (3,9 CPU allocatable), cỡ tối đa 10 và hiện chỉ có 2 node. Cluster Autoscaler đang chạy, các node rảnh, và pod Pending hàng giờ mà không có node mới. Chuyện gì đang xảy ra và bạn làm gì?",
            "options": [
              "A new general node still cannot hold 5 CPU: lower the request or use a group with bigger machines|||Một node general mới vẫn không chứa nổi 5 CPU: giảm request hoặc dùng nhóm máy lớn hơn",
              "The group max size is too low; raising it from 10 to 20 makes the node appear|||Cỡ tối đa của nhóm quá thấp; nâng từ 10 lên 20 thì node sẽ xuất hiện",
              "The autoscaler only adds nodes for pods without a nodeSelector, so remove the selector|||Autoscaler chỉ thêm node cho pod không có nodeSelector, nên hãy bỏ selector",
              "The autoscaler reacts to high CPU use on the existing nodes; they are idle, so it waits for the load to rise|||Autoscaler phản ứng với mức dùng CPU cao trên node hiện có; node đang rảnh nên nó chờ tải tăng lên"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. The autoscaler asks, for every Pending pod, whether a new node built from the group template would let it run; a 3.9 CPU node cannot hold 5 CPU, so the answer is no and scaling up would change nothing (the program prints \"KHÔNG vừa\" for etl-big, \"vừa\" for etl-small, and that the large group would fit). The fix lives in the pod or in the pool: a request that is really needed, or a group with bigger machines. D is the tempting one: the trigger is an unschedulable pod, not high usage. B treats a size limit as the cause while the group has 2 of 10. C is wrong: a selector is respected, it only narrows the groups considered (lesson 8.4, section 5).|||A đúng. Với mỗi pod Pending, autoscaler hỏi: nếu dựng một node mới từ template của nhóm thì pod có chạy được không; node 3,9 CPU không chứa nổi 5 CPU nên câu trả lời là không và thêm node chẳng đổi gì (chương trình in \"KHÔNG vừa\" cho etl-big, \"vừa\" cho etl-small, và nhóm large thì vừa). Cách sửa nằm ở pod hoặc ở nhóm máy: một request thực sự cần, hoặc nhóm có máy lớn hơn. D là phương án hấp dẫn nhất: tác nhân kích hoạt là pod không lập lịch được, không phải mức dùng cao. B coi giới hạn cỡ là nguyên nhân trong khi nhóm mới có 2 trên 10. C sai: selector được tôn trọng, nó chỉ thu hẹp các nhóm được xét (bài 8.4, mục 5)."
          },
          {
            "question": "An alert fires when requests.cpu Used/Hard passes 80% in team-api. The quota is pods 12, requests.cpu 2, limits.cpu 3. The api Deployment is set to 8 replicas (request 250m, limit 750m) and only 4 pods exist; the dashboard shows requests.cpu at 50% and the alert is silent. Which statement is true?|||Một cảnh báo nổ khi requests.cpu Used/Hard vượt 80% ở team-api. Quota là pods 12, requests.cpu 2, limits.cpu 3. Deployment api đặt 8 bản (request 250m, limit 750m) mà chỉ có 4 pod; bảng điều khiển cho requests.cpu ở 50% và cảnh báo im lặng. Phát biểu nào đúng?",
            "options": [
              "The quota ignores requests as soon as limits are set, so requests.cpu is never checked|||Quota bỏ qua request khi đã có limit, nên requests.cpu không bao giờ được kiểm",
              "The pods key of 12 stopped the Deployment, because 8 replicas plus the pods of the old ReplicaSet exceed it|||Khoá pods bằng 12 đã chặn Deployment, vì 8 bản cộng các pod của ReplicaSet cũ vượt con số này",
              "limits.cpu hit its ceiling first (4 × 750m = 3 CPU); the alert must follow every key of the quota|||limits.cpu chạm trần trước (4 × 750m = 3 CPU); cảnh báo phải theo dõi mọi khoá của quota",
              "The cluster has no room left, so the autoscaler must add nodes before the pods appear|||Cụm hết chỗ, nên autoscaler phải thêm node trước khi pod xuất hiện"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Quota checks every key and refuses at the first one that would overflow: the fifth pod would raise limits.cpu to 3750m, over 3000m, while requests.cpu was at 1000m of 2000m (the program prints 4/8, 50% and 100%). An alert watching one key is blind to the others. A is the tempting one: both requests and limits are counted when the quota lists both. B is wrong, pods are at 4 of 12. D confuses a refusal at admission with a lack of room: those pods were never created, so the scheduler and the autoscaler never saw them. See lesson 8.5, section 5.|||C đúng. Quota kiểm mọi khoá và từ chối ở khoá đầu tiên sẽ tràn: pod thứ năm sẽ đưa limits.cpu lên 3750m, vượt 3000m, trong khi requests.cpu mới 1000m trên 2000m (chương trình in 4/8, 50% và 100%). Một cảnh báo chỉ nhìn một khoá thì mù với các khoá còn lại. A là phương án hấp dẫn nhất: cả request lẫn limit đều được tính khi quota liệt kê cả hai. B sai, pods mới 4 trên 12. D nhầm lời từ chối ở admission với thiếu chỗ: các pod đó chưa từng được tạo, nên scheduler và autoscaler chưa bao giờ thấy chúng. Xem bài 8.5, mục 5."
          }
        ]
      },
    },
  ],
};
