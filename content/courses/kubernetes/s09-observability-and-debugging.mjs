/**
 * kubernetes — Chapter 9 — Observability and debugging / Chương 9 — Quan sát và gỡ lỗi
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T22:14. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 9 — Observability and debugging|||Chương 9 — Quan sát và gỡ lỗi",
  description: "Khi pod không lên, và nhìn thấy bên trong cụm.",
  lessons: [
    {
      title: "9.1 — Debugging Pending, CrashLoopBackOff, ImagePullBackOff|||9.1 — Gỡ lỗi Pending, CrashLoopBackOff, ImagePullBackOff",
      slug: "k8s-9-1-go-loi",
      type: "LESSON",
      isFreePreview: true,
      description: "Cây quyết định gỡ lỗi Pod: tìm đúng chặng bị kẹt, đọc describe, events, logs, và hiểu đồng hồ back-off.",
      content: `${SL('k8s-09-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Debugging</span>
<h2>A Pod that will not come up is stuck at one specific stage — find the stage and you find the evidence</h2>
<p class="lead"><code>Pending</code>, <code>ImagePullBackOff</code> and <code>CrashLoopBackOff</code> are three different places to get stuck on one road. After this lesson you can walk a decision tree, use <code>describe</code>, events and <code>logs</code> correctly, and say where it is stuck, why, and what to fix.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A–Z 13.2</a>: if a container ran and died, read <code>describe</code> (Last State) and <code>logs --previous</code>; if it never ran there is no log, so read events. Signs of a memory leak are in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Debugging 8.4</a>. This lesson does not re-teach log reading; it builds the full <strong>diagnosis tree</strong>, goes down each branch and computes back-off timing (waiting longer after every failure).</p></div>
<p>You need Node 22 or later, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pods (1.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">kubectl (1.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probes (6.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">requests and limits (6.2)</a>.</p>

<h3>1. A new hire produces nothing — where are they stuck?</h3>
<p><strong>Analogy:</strong> a restaurant chain hires one more cook, yet no dish comes out. Three very different things may have happened:</p>
<ul>
<li><strong>No kitchen assigned</strong>: no branch has a spot that meets the requirements. That is <code>Pending</code>.</li>
<li><strong>Kitchen assigned, toolkit not received</strong>: the warehouse has the wrong item code, or there is no access card. That is <code>ImagePullBackOff</code> (pulling the container image failed; waiting to retry).</li>
<li><strong>Faints on starting work</strong>, is woken, faints again: <code>CrashLoopBackOff</code> (repeated crashes; the kubelet waits longer before each restart).</li>
</ul>
<p>A good manager does not shout "try again". They ask: <em>at which stage is it stuck?</em> Every stage has its own person in charge and its own notebook.</p>

<h3>2. Where you are in the cluster</h3>
<p>After <code>kubectl apply</code>, a Pod passes these stages. Ask whoever owns the stage where it stopped.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 0</span><span class="lz-t">API server accepts</span><span class="lz-d">Checks permissions and rules, writes to etcd (the cluster state store). If rejected, the command errors at once, or a Deployment exists with no Pods.</span></div>
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Scheduler picks a node</span><span class="lz-d">kube-scheduler looks for a suitable machine. None found: Pending.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">kubelet prepares</span><span class="lz-d">The kubelet (the agent on the node) mounts volumes and pulls the image through the container runtime. Failure: ErrImagePull, then ImagePullBackOff.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Create the container</span><span class="lz-d">Assembles environment variables and the start command. Missing ConfigMap or Secret: CreateContainerConfigError.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Run</span><span class="lz-d">The process keeps exiting or being killed: CrashLoopBackOff.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Ready</span><span class="lz-d">The Service sends traffic only once readinessProbe passes. Until then: Running with READY 0/1.</span></div>
</div>
<p>CoreDNS (the in-cluster name resolver) and kube-proxy (which forwards packets to Services) take no part in stages 1–3. They matter once the app runs: an app that dies because it cannot resolve the name <code>redis</code> shows that error in its log, at stage 4.</p>

<h3>3. STATUS is not the phase</h3>
<p>The <code>STATUS</code> column of <code>kubectl get pods</code> is a summary for humans. The <code>status.phase</code> field has only five values: Pending, Running, Succeeded, Failed, Unknown. The two often differ:</p>
<table><thead><tr><th>STATUS you see</th><th>phase is usually</th><th>Remember</th></tr></thead><tbody>
<tr><td>Pending</td><td>Pending</td><td>It may already have a node and be pulling the image.</td></tr>
<tr><td>ImagePullBackOff</td><td>Pending</td><td>The container has never run.</td></tr>
<tr><td>CreateContainerConfigError</td><td>Pending</td><td>The image is there; configuration is missing.</td></tr>
<tr><td>CrashLoopBackOff</td><td>Running</td><td>A "Running" phase does <strong>not</strong> mean the app is running.</td></tr>
</tbody></table>
<p>So the first question is not "which phase" but: <strong>has the Pod been assigned a node, and has the container ever run?</strong></p>

<h3>4. The decision tree</h3>
<p>Go from top to bottom. Stop at the first "yes" and follow that branch.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there a Pod at all?</div><div class="lz-nsub">No: <code>kubectl describe deployment</code>, then <code>describe replicaset</code> (quota, admission; see the ReplicaSet's Events).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the Pod have a node? (NODE column of get pod -o wide)</div><div class="lz-nsub">No: the PENDING branch. Read Events, look for FailedScheduling.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is STATUS about the image? (ErrImagePull, ImagePullBackOff, InvalidImageName)</div><div class="lz-nsub">Yes: the IMAGE branch. Read the Failed lines in Events.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError, or ContainerCreating for a long time?</div><div class="lz-nsub">Yes: the PREPARATION branch. Events name the missing configuration or volume.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff, Error, or RESTARTS growing?</div><div class="lz-nsub">Yes: the RAN-THEN-DIED branch. Last State first, then logs --previous.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Running but not all containers READY?</div><div class="lz-nsub">Yes: readinessProbe. Events show Unhealthy (see lesson 6.1).</div></div></div>
</div>
<p>With several containers or init containers (which run preparation first), apply the tree to <em>each container</em>. A STATUS like <code>Init:…</code> means it is stuck in an init container.</p>

<h3>5. Three sources of evidence: describe, events, logs</h3>
<table><thead><tr><th>Command</th><th>Answers</th><th>Cannot answer</th></tr></thead><tbody>
<tr><td><code>kubectl describe pod</code></td><td>Current state, the previous death (Last State, Exit Code), limits, probes, and Events at the bottom</td><td>What the app printed before dying</td></tr>
<tr><td><code>kubectl events --for pod/NAME</code></td><td>What the cluster <em>did</em> to the Pod: Scheduled, Pulling, Failed, BackOff, Killing</td><td>Bugs inside your code</td></tr>
<tr><td><code>kubectl logs NAME --previous</code></td><td>What the app printed in the immediately preceding run</td><td>Anything that failed before the container ran</td></tr>
</tbody></table>
<pre><code class="language-bash">kubectl -n bai-9-1 get pods -o wide                      # 1. the overview
kubectl -n bai-9-1 describe pod no-redis                 # 2. State, Last State, Events
kubectl -n bai-9-1 events --for pod/no-redis             # 3. events of this Pod only
kubectl -n bai-9-1 events --types=Warning                # warnings only, in the namespace
kubectl -n bai-9-1 logs no-redis -c worker --previous    # 4. the last words of the previous run</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after applying the manifests in section 12, <code>describe</code> shows the State and Last State blocks of container <code>worker</code>, and the Events table at the end. <strong>Done when:</strong> you can point at the Exit Code line and the FATAL log line.</p></div>
<div class="callout warn"><p>Events do not live forever: by default the API server keeps them for <strong>1 hour</strong> (<code>--event-ttl</code>). Look next morning at last night's incident and Events may be empty. Paste <code>describe</code> into the incident ticket as soon as you see it.</p></div>

<h3>6. Run it step by step: classifying Pods in code</h3>
<p>Create the files in the 📦 section. The first program re-reads every manifest with js-yaml (a YAML library) to make sure indentation is sound. It also generates a registry login Secret (a registry is the image warehouse) with client-only <code>kubectl</code> — used in section 8. The programs print Vietnamese labels.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/01-manifest.mjs</code></pre>
<div class="callout ok"><p>Real output on the authoring machine (kubectl v1.34.1, client only; that release is out of support, so use a newer one):</p></div>
<div class="out">00-namespace.yaml: Namespace/bai-9-1
config.yaml: Pod/missing-config
crash.yaml: Pod/no-redis, Pod/wrong-entry, Pod/too-little-ram
image.yaml: Pod/bad-tag
pending.yaml: Pod/need-big-cpu, Pod/need-ssd-node, PersistentVolumeClaim/upload-data, Pod/need-missing-disk</div>
<p>The second program is the tree of section 4 as code. It reads <code>samples.json</code> — <strong>hand-written</strong> data, trimmed to the shape of a Pod's <code>status</code> field. In the output, "nhóm" means group and "xem tiếp" means look next at.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/04-triage.mjs</code></pre>
<div class="out">BỘ PHÂN LOẠI của bài (không phải output kubectl)

need-big-cpu | phase=Pending
  nhóm: Chưa có node
  xem tiếp: kubectl describe pod need-big-cpu → Events (FailedScheduling)

bad-tag | phase=Pending
  nhóm: Không lấy được ảnh
  xem tiếp: kubectl describe pod bad-tag → Events (dòng Failed)

no-redis | phase=Running
  nhóm: Chạy rồi chết (Error 1: app tự thoát hoặc bị giết)
  xem tiếp: kubectl logs no-redis -c worker --previous

too-little-ram | phase=Running
  nhóm: Chạy rồi chết (OOMKilled 137: vượt limit bộ nhớ)
  xem tiếp: kubectl logs too-little-ram -c thumbnail --previous

missing-config | phase=Pending
  nhóm: Thiếu cấu hình
  xem tiếp: kubectl describe pod missing-config → tên ConfigMap/Secret/khoá bị thiếu

slow-api | phase=Running
  nhóm: Chạy nhưng chưa Ready
  xem tiếp: kubectl describe pod slow-api → Events (Unhealthy)</div>
<p>Compare <code>bad-tag</code> and <code>no-redis</code>: one has phase Pending, the other Running, and you investigate them completely differently. Once you have a cluster, feed real data to the same program:</p>
<pre><code class="language-bash">kubectl -n bai-9-1 get pods -o json | node chay/k8s-9-1-go-loi/04-triage.mjs --stdin</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a three-line block per Pod, with a group that matches its STATUS. <strong>Done when:</strong> no broken Pod lands in "no sign of a problem". The program only guesses the group; the real cause is still in Events and logs.</p></div>

<h3>7. The PENDING branch: no node accepts it</h3>
<p>The scheduler works in two steps: <strong>filter</strong> (drop nodes that do not qualify), then <strong>score</strong> (pick the best of the rest). Pending means nothing survived filtering. It uses <code>requests</code> (the reserved share), not real usage.</p>
<table><thead><tr><th>Events usually mention</th><th>Meaning</th><th>Way to fix</th></tr></thead><tbody>
<tr><td>Insufficient cpu / memory</td><td>No node has enough <em>unreserved</em> capacity</td><td>Lower requests to measured values, or add nodes</td></tr>
<tr><td>an untolerated taint (a "keep out" mark on a node)</td><td>The Pod lacks a toleration (a pass for that mark)</td><td>Remove the taint, or add a toleration if intended</td></tr>
<tr><td>node affinity / selector mismatch</td><td>The Pod demands a label no node has</td><td>Fix the demand, or label a node</td></tr>
<tr><td>PersistentVolumeClaim not bound</td><td>The disk request (PVC) was not granted</td><td><code>kubectl describe pvc</code>: wrong StorageClass, no matching volume</td></tr>
<tr><td>no free port for hostPort</td><td>Two Pods want the same node port</td><td>Drop <code>hostPort</code>, use a Service</td></tr>
<tr><td>Too many pods</td><td>The node reached its Pod limit</td><td>Add nodes</td></tr>
</tbody></table>
<p><strong>Check the node.</strong> Events say why nodes were rejected; these two commands show what the nodes actually have. Replace <code>TEN-NODE</code> with a name from <code>kubectl get nodes</code>.</p>
<pre><code class="language-bash">kubectl describe node TEN-NODE          # Taints, Allocatable, Allocated resources
kubectl get nodes --show-labels         # labels of every node</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — run it on your cluster, you should see:</strong> the first command has a <code>Taints</code> line (compare with the Pod's tolerations), an <code>Allocatable</code> block (what the node can give to Pods) and an <code>Allocated resources</code> block (total requests and limits of the Pods already on the node). The second prints labels to compare with <code>nodeSelector</code> and affinity. <strong>Done when:</strong> for each node you can compute the unreserved CPU and memory = Allocatable − requests in Allocated resources.</p></div>
<p>An example with <em>assumed</em> numbers: a node that looks idle still refuses a Pod requesting <code>cpu: 500m</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Allocatable: 4000m</span><span class="lz-v">All the CPU the node can give to Pods.</span></div>
<div class="lz-layer"><span class="lz-k">Reserved: 3700m</span><span class="lz-v">Sum of the requests of the Pods already on the node.</span></div>
<div class="lz-layer"><span class="lz-k">Actually used: 600m</span><span class="lz-v">The scheduler does not use this number.</span></div>
<div class="lz-layer"><span class="lz-k">Still reservable: 300m</span><span class="lz-v">4000m − 3700m. The Pod asks 500m &gt; 300m, so this node is rejected: Insufficient cpu.</span></div>
</div>
<p>Two traps. A StorageClass with <code>WaitForFirstConsumer</code> (provision only once a Pod uses it) leaves a PVC Pending without a Pod, which is <em>normal</em>. And a Pending Pod with <strong>no events at all</strong>: check that the scheduler is running, that <code>schedulerName</code> is not mistyped, and that events have not simply expired.</p>
<p>The simulation below reads the very <code>pending.yaml</code> plus three <em>assumed</em> nodes in <code>nodes.yaml</code>. It filters only on taints, nodeSelector, requests and StorageClass name. It <strong>ignores</strong> requests of other running Pods, affinity, ports and scoring. ("loại" means rejected, "đạt" means passes.)</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/05-scheduler.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — lọc node theo kubernetes.io/docs/concepts/scheduling-eviction/

Pod need-big-cpu
  control-plane loại: taint node-role.kubernetes.io/control-plane; xin cpu 64000m &gt; 4000m
  worker-1      loại: xin cpu 64000m &gt; 4000m
  worker-2      loại: xin cpu 64000m &gt; 4000m
  =&gt; Pending

Pod need-ssd-node
  control-plane loại: taint node-role.kubernetes.io/control-plane; thiếu nhãn disk=ssd
  worker-1      loại: thiếu nhãn disk=ssd
  worker-2      loại: thiếu nhãn disk=ssd
  =&gt; Pending

Pod need-missing-disk
  control-plane loại: taint node-role.kubernetes.io/control-plane; PVC chưa gắn được: không có StorageClass fast-disk
  worker-1      loại: PVC chưa gắn được: không có StorageClass fast-disk
  worker-2      loại: PVC chưa gắn được: không có StorageClass fast-disk
  =&gt; Pending</div>
<p>Change <code>cpu: "64"</code> to <code>cpu: "1"</code> in <code>pending.yaml</code> and run again: the first Pod goes from Pending to fitting on both workers. On a real cluster you need not "kick" a Pending Pod: the scheduler retries when the cluster changes, for example a new node or a new node label.</p>

<h3>8. The IMAGE branch: ErrImagePull and ImagePullBackOff</h3>
<p><code>ErrImagePull</code> means "the pull just failed". <code>ImagePullBackOff</code> means "waiting before pulling again". The wait grows up to a cap of <strong>300 seconds</strong>. The container has not run, so <code>kubectl logs</code> has nothing; read the <code>Failed</code> lines in Events, which carry the registry's message.</p>
<table><thead><tr><th>Message leans towards</th><th>Common cause</th><th>Check</th></tr></thead><tbody>
<tr><td>not found / manifest unknown</td><td>Wrong name or tag; CI has not finished pushing</td><td>Open the registry page and compare character by character</td></tr>
<tr><td>unauthorized / denied</td><td>Private registry, missing or wrong <code>imagePullSecrets</code> (registry login card)</td><td>Is the Secret in the same namespace as the Pod?</td></tr>
<tr><td>too many requests</td><td>The registry rate-limits pulls</td><td>Pull with a login, or use the company's cache registry</td></tr>
<tr><td>name resolution error, timeout</td><td>The node cannot reach the registry</td><td>The <em>node's</em> network and DNS, not the Pod's</td></tr>
<tr><td>no match for platform</td><td>The image has no build for the node's CPU architecture (arm64 / amd64)</td><td>Build multi-platform</td></tr>
</tbody></table>
<p><code>imagePullPolicy</code> is filled in <em>when the object is created</em> if you leave it empty:</p>
<table><thead><tr><th>How the image is written</th><th>Default</th></tr></thead><tbody>
<tr><td>tag <code>:latest</code>, or no tag</td><td>Always (asks the registry every time)</td></tr>
<tr><td>another tag, e.g. <code>:1.27</code></td><td>IfNotPresent (use the node's copy if present)</td></tr>
<tr><td>pinned digest (hash of the image)</td><td>IfNotPresent</td></tr>
</tbody></table>
<p>That is why an image you ran <code>kind load docker-image labflow-api:latest</code> on can still hit ImagePullBackOff: the <code>latest</code> tag implies Always, the cluster asks the registry, and the registry does not have it. Use a specific tag such as <code>labflow-api:dev1</code>.</p>
<p>A private registry needs a Secret of type <code>kubernetes.io/dockerconfigjson</code>, which the Pod references through <code>imagePullSecrets</code>. The manifest below is real output of <code>01-manifest.mjs</code>, with a <strong>fake</strong> password; the last part shows the base64 decoded:</p>
<div class="out">--- kubectl create secret docker-registry ... --dry-run=client ---
apiVersion: v1
data:
  .dockerconfigjson: eyJhdXRocyI6eyJyZWdpc3RyeS5leGFtcGxlLmNvbSI6eyJ1c2VybmFtZSI6ImNpLWJvdCIsInBhc3N3b3JkIjoibWF0LWtoYXUtZ2lhIiwiYXV0aCI6Ilkya3RZbTkwT20xaGRDMXJhR0YxTFdkcFlRPT0ifX19
kind: Secret
metadata:
  name: regcred
  namespace: bai-9-1
type: kubernetes.io/dockerconfigjson

--- giải base64 trường .dockerconfigjson ---
{"auths":{"registry.example.com":{"username":"ci-bot","password":"mat-khau-gia","auth":"Y2ktYm90Om1hdC1raGF1LWdpYQ=="}}}</div>
<p>Decoding base64 reveals the password. Never commit this file to Git (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>).</p>

<h3>9. The RAN-THEN-DIED branch: read the exit code first</h3>
<p><code>CrashLoopBackOff</code> is not a cause. It only says "the container keeps ending; I am waiting, then restarting it". The cause is in <strong>Last State</strong> (how the previous run ended) and the previous log. An exit code is the number a process leaves when it ends. This program produces each kind of death for real on the authoring machine; the Vietnamese labels are, in order: missing entry file, uncaught error, finished and exited, mistyped command, file not executable, V8 heap exhausted, unhandled SIGTERM, SIGKILL ("mã thoát" = exit code).</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/02-exit-codes.mjs</code></pre>
<div class="out">Thiếu tệp khởi động       mã thoát 1
Lỗi không ai bắt          mã thoát 1
Làm xong rồi thoát        mã thoát 0
Gõ sai tên lệnh           mã thoát 127
Tệp không có quyền chạy   mã thoát 126
Hết heap của V8           mã thoát 134
Nhận SIGTERM, không bắt   mã thoát 143
Nhận SIGKILL              mã thoát 137</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1). Inside a Linux container, process number 1 (PID 1) handles signals unusually, so codes may differ: trust the number in your own Last State.</p>
<table><thead><tr><th>Last State</th><th>Think of</th></tr></thead><tbody>
<tr><td>Error, 1 (or the app's own code)</td><td>The app exited itself: missing config, unreachable dependency, wrong file path. Read the log.</td></tr>
<tr><td>Completed, 0</td><td><strong>Rule out liveness first</strong> (see the box under the table). If no probe is involved, the command finished while the Pod expects it to run forever: use a Job for one-off work.</td></tr>
<tr><td>OOMKilled, 137</td><td>Exceeded the memory limit (lesson 6.2). The log usually stops mid-way.</td></tr>
<tr><td>137 without OOMKilled</td><td>SIGKILL for another reason, e.g. it did not stop within the grace period after liveness failed. Check Events.</td></tr>
<tr><td>143</td><td>Received SIGTERM. Check Events: failing liveness? someone shutting the Pod down?</td></tr>
<tr><td>134</td><td>The process aborted, e.g. the V8 heap filled up <em>before</em> reaching the limit. K8s does not record OOMKilled.</td></tr>
<tr><td>126, 127</td><td>A shell (<code>sh -c</code>, a startup script) ran the command for you and could not: 127 means not found, 126 means not executable.</td></tr>
<tr><td>StartError / RunContainerError (the code may be 128)</td><td>The runtime could not run <code>command</code>, e.g. the file does not exist or is not executable. The process never started: read Message and Events.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>A failing liveness probe also causes CrashLoopBackOff, and very often.</strong> Events show <code>Unhealthy: Liveness probe failed</code> and <code>Killing</code> ⇒ the probe is behind the death: the kubelet kills the container and restarts it. The exit code depends on how the process reacts to SIGTERM:</p>
<ul>
<li><strong>0 (Completed)</strong>: the app catches SIGTERM and exits cleanly, e.g. a Node app calling <code>process.exit(0)</code>.</li>
<li><strong>143</strong>: the process died of SIGTERM.</li>
<li><strong>137</strong>: it did not stop within the grace period, so it got SIGKILL.</li>
</ul>
<p>Check: are the probe's path and port right; does the app need longer to start than the probe allows (use a startupProbe, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>).</p></div>
<div class="callout ok"><p>Empty log and a very fast death? Set <code>terminationMessagePolicy: FallbackToLogsOnError</code>: when a container fails without writing its own message file, Kubernetes puts the tail of the log (at most 2048 bytes or 80 lines, whichever is smaller) into the Message field, visible right in <code>describe</code>. To look inside an image with no shell, go to <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">lesson 9.3</a>.</p></div>

<h3>10. The back-off clock: fixed, so why is it still down?</h3>
<p>After the first death the kubelet restarts at once. Then it waits 10s, 20s, 40s… capped at <strong>300 seconds</strong>. A container that runs well for <strong>10 minutes</strong> gets its counter reset. (These are defaults; a cluster administrator can configure a lower cap.)</p>
<p>Suppose Redis dies and comes back at second 400. The simulation keeps only the waiting rule; it treats any restart after second 400 as successful and ignores image pulls and probes. The first output line reads "SIMULATION, not real Kubernetes"; the last one says how much longer users wait after the cause is gone.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/03-backoff.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Mỗi lần chạy lỗi sống 2s; nguyên nhân được sửa ở t=400s
t=0s  chạy, chết ở t=2s, RESTARTS=0, chờ 0s
t=2s  chạy, chết ở t=4s, RESTARTS=1, chờ 10s
t=14s  chạy, chết ở t=16s, RESTARTS=2, chờ 20s
t=36s  chạy, chết ở t=38s, RESTARTS=3, chờ 40s
t=78s  chạy, chết ở t=80s, RESTARTS=4, chờ 80s
t=160s  chạy, chết ở t=162s, RESTARTS=5, chờ 160s
t=322s  chạy, chết ở t=324s, RESTARTS=6, chờ 300s
t=624s  chạy lần này thành công, RESTARTS=7
Người dùng chờ thêm 224s sau khi nguyên nhân đã hết</div>
<p>Redis is healthy, yet the app stays down for minutes. If you <em>have fixed</em> the cause and do not want to wait, delete the Pod (one managed by a Deployment) to get a new one:</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/03-backoff.mjs deleteAt=410</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Mỗi lần chạy lỗi sống 2s; nguyên nhân được sửa ở t=400s; xoá Pod ở t=410s
…
t=410s  xoá Pod: Pod MỚI, bộ đếm về 0
t=410s  chạy lần này thành công, RESTARTS=0
Người dùng chờ thêm 10s sau khi nguyên nhân đã hết</div>
<p>But deleting <strong>before</strong> the fix cures nothing and destroys the previous run's log. Capture evidence first, then delete.</p>

<h3>11. Neighbours that get confused with these</h3>
<ul>
<li><strong>CreateContainerConfigError</strong>: an environment variable points to a ConfigMap, Secret or key that does not exist. Create the missing thing; the kubelet retries by itself.</li>
<li><strong>Stuck in ContainerCreating</strong>: usually volumes. A ConfigMap/Secret mounted as files is missing, or a disk cannot attach: Events show <code>FailedMount</code>.</li>
<li><strong>Running, READY 0/1</strong>: readinessProbe has not passed. Not a crash.</li>
<li><strong>CrashLoopBackOff caused by livenessProbe</strong>: it looks like the app crashing by itself, even when Last State is Completed, 0. The sign is <code>Liveness probe failed</code> in Events (box in section 9). Readiness is different: when it fails, the container is not restarted.</li>
<li><strong>Evicted</strong>: the node ran short of memory or disk. A node with a full disk is also tainted <code>node.kubernetes.io/disk-pressure</code>, leaving new Pods Pending. See <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">lesson 9.4</a>.</li>
<li><strong>Deployment with no Pods</strong>: a ResourceQuota (namespace budget) or admission (the entry check) refused them. The refusal is recorded on the ReplicaSet.</li>
</ul>

<h3>12. Break it, then fix it, on your kind cluster</h3>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-1-go-loi/k8s/
kubectl -n bai-9-1 get pods -w          # Ctrl+C after a minute or two</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the three <code>need-*</code> Pods stay Pending with a FailedScheduling event; <code>bad-tag</code> alternates between ErrImagePull and ImagePullBackOff; <code>no-redis</code> and <code>wrong-entry</code> reach CrashLoopBackOff with Exit Code 1; <code>too-little-ram</code> shows Last State OOMKilled, 137; <code>missing-config</code> shows CreateContainerConfigError. <strong>Done when:</strong> for every Pod you can write one line: which stage, which evidence, what fix.</p></div>
<p>Now fix three of them and watch the cluster carry on by itself. Replace <code>TEN-WORKER</code> with a worker name from <code>kubectl get nodes</code>.</p>
<pre><code class="language-bash">kubectl -n bai-9-1 create configmap labflow-env --from-literal=NODE_ENV=production
kubectl label node TEN-WORKER disk=ssd
kubectl -n bai-9-1 set image pod/bad-tag web=nginx:1.27
kubectl -n bai-9-1 get pods</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a while (possibly a few minutes because of back-off), <code>missing-config</code>, <code>need-ssd-node</code> and <code>bad-tag</code> become Running without you deleting any Pod. <strong>Done when:</strong> those three are READY 1/1.</p></div>
<pre><code class="language-bash">kubectl label node TEN-WORKER disk-
kubectl delete namespace bai-9-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the label is removed, and the namespace with all its Pods disappears. <strong>Done when:</strong> <code>kubectl get ns</code> no longer lists <code>bai-9-1</code>.</p></div>

<h3>13. "What if…?" and two traps</h3>
<ul>
<li><strong>What if it broke right after a deploy?</strong> Restore first, investigate afterwards: <code>kubectl rollout undo</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>). With GitOps, roll back in Git, or the sync will overwrite you (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>).</li>
<li><strong>What if only one of three replicas crash-loops?</strong> Compare which nodes the three sit on. Same image, same config, one failing: suspect the node.</li>
<li><strong>What if you still cannot find it?</strong> Stop guessing and return to the hypothesis loop of <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging 1.1</a>: change one thing, then check.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing by status name instead of evidence.</strong> Seeing CrashLoopBackOff and raising the memory limit. If Last State is Error with code 1, more RAM changes nothing. Avoid it: no fix before reading Reason and Exit Code.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the log of the live run.</strong> <code>kubectl logs</code> without flags shows the current container, which may have just started and look perfectly normal. Avoid it: if RESTARTS is above 0 add <code>--previous</code>; with several containers add <code>-c</code>.</p></div>

<h3>14. The attacker's angle</h3>
<ul>
<li><strong>Look-alike images.</strong> Rushing to clear ImagePullBackOff, you grab a similarly named image from a public registry. Anyone can register a name close to the one you meant to type. Only use approved registries and pin digests (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>).</li>
<li><strong>Debug evidence carries secrets.</strong> <code>describe</code> prints environment values written literally in the manifest; logs and termination messages may contain connection strings. Redact before pasting into a chat group, and move passwords into Secrets.</li>
<li><strong>Debug rights that are too broad.</strong> Reading logs, <code>exec</code> and creating debug containers are three different permissions; do not grant them all for convenience (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</li>
</ul>
<p>To read many kinds of real incidents from other teams, see the k8s.af catalogue (Kubernetes Failure Stories) linked at the end.</p>

<h3>15. For cuongthai.com: how a single VPS does this</h3>
<div class="note-ct"><p>On 18/08/2026 the backend image was built from the wrong Dockerfile (an Alpine/musl base with a glibc Prisma engine). Build green, push green, swap green, then the backend restarted endlessly; the API returned 502 for about seven minutes. On Kubernetes, in terms of this tree, that is the RAN-THEN-DIED branch.</p></div>
<p>Kubernetes would <em>not</em> make a broken image work. What it can soften: a Deployment with a readinessProbe keeps the old Pod serving while the new one is not Ready. With one replica and the default 25%/25%, <code>maxUnavailable</code> rounds down to 0, so the old Pod is not stopped before the new one is ready. The rollout stalls; it does not roll back by itself.</p>
<p>With Compose on one VPS the same exercise is: <code>docker compose ps</code> (is it restarting?), <code>docker inspect</code> (exit code, OOMKilled), <code>docker compose logs</code>, and the post-deploy smoke test. One VPS, one operator and a few containers: that is enough. A cluster earns its place when you have several machines, several teams, and need "keep the old version when the new one fails" to happen automatically.</p>

<h3>How companies actually do it</h3>
<ul>
<li><strong>A runbook</strong> for each alert: Pod Pending too long, CrashLoopBackOff, OOMKilled. Each entry lists evidence commands, how to limit damage, and who to call. Covered further in the <a href="/courses/incident-response">incident-response</a> course (being written).</li>
<li><strong>Capture evidence before events and logs vanish</strong>: production clusters usually ship both to central storage.</li>
<li><strong>Developers are read-only in production</strong>: fixes go through a pull request to Git, not a hand-run <code>kubectl edit</code>.</li>
<li><strong>Alert on symptoms</strong>: restart counts rising, Pods not Ready for too long (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">lesson 9.2</a>).</li>
</ul>
<p>A sample runbook entry, also the kind of deliverable for the LabFlow project in the chapter 9 lab:</p>
<pre><code class="language-text">Symptom   : labflow-worker CrashLoopBackOff
Collect   : describe pod; logs --previous; events --for pod/...
Mitigate  : just deployed? rollout undo (or revert in Git)
Branches  : OOMKilled -&gt; check the limit and measure memory
            Error     -&gt; read the FATAL line: config? dependency?
            Completed -&gt; check Events: only if not liveness, wrong workload type (needs a Job)
            Liveness probe failed -&gt; check path, port, startupProbe
Notify    : the team's on-call person, with the first two outputs</code></pre>

<h3>What interviewers will ask</h3>
<p><strong>(Intern/fresher) "A Pod is in CrashLoopBackOff. What do you do?"</strong> Sample: <code>describe</code> for Reason and Exit Code in Last State, then <code>logs --previous</code>; if just deployed, roll back first. <em>Follow-up:</em> why <code>--previous</code>? The current container may have printed nothing yet. <em>Common mistake:</em> answering "delete the Pod".</p>
<p><strong>(Intern/fresher) "Why is a Pod Pending?"</strong> Sample: it cannot be scheduled (no node has enough unreserved CPU/memory for the Pod's requests; taints; selector; PVC), or it is scheduled and still pulling, since the phase stays Pending. <em>Follow-up:</em> why Insufficient cpu when nodes look idle? The scheduler adds up requests, not usage: a 4000m node with 3700m reserved has only 300m for a new Pod, however little is really in use (picture in section 7). <em>Common mistake:</em> reading logs of a Pod that never ran.</p>
<p><strong>(1–2 years) "ImagePullBackOff on the cluster, but my laptop can pull it."</strong> Sample: the node pulls, not my laptop; check imagePullSecrets in the right namespace, CPU architecture, node networking. <em>Follow-up:</em> why does <code>latest</code> re-pull a preloaded image? The default policy is Always. <em>Common mistake:</em> assuming nodes use the Docker login on your laptop.</p>
<p><strong>(3+ years) "The dependency recovered, but the service is still not fully up. Why?"</strong> Sample: back-off up to 300s; the app should retry connections instead of exiting, with readiness reporting not ready. <em>Follow-up:</em> why not let liveness check the database? It would kill many healthy Pods at once. <em>Common mistake:</em> proposing a cron job that deletes Pods.</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>Put them in <code>chay/k8s-9-1-go-loi/</code>, with the four manifests and the namespace in the <code>k8s/</code> subfolder. Run commands from the parent folder of <code>chay/</code>.</p>
<p><code>k8s/00-namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-1</code></pre>
<p><code>k8s/pending.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: need-big-cpu, namespace: bai-9-1 }
spec:
  containers:
    - name: report
      image: busybox:1.36
      command: ["sleep", "3600"]
      resources:
        requests: { cpu: "64", memory: 128Mi }
---
apiVersion: v1
kind: Pod
metadata: { name: need-ssd-node, namespace: bai-9-1 }
spec:
  nodeSelector: { disk: ssd }
  containers:
    - name: search
      image: busybox:1.36
      command: ["sleep", "3600"]
      resources:
        requests: { cpu: 100m, memory: 64Mi }
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: upload-data, namespace: bai-9-1 }
spec:
  storageClassName: fast-disk
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: 1Gi }
---
apiVersion: v1
kind: Pod
metadata: { name: need-missing-disk, namespace: bai-9-1 }
spec:
  containers:
    - name: upload
      image: busybox:1.36
      command: ["sleep", "3600"]
      volumeMounts: [{ name: data, mountPath: /data }]
  volumes:
    - name: data
      persistentVolumeClaim: { claimName: upload-data }</code></pre>
<p><code>k8s/image.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: bad-tag, namespace: bai-9-1 }
spec:
  containers:
    - name: web
      image: nginx:1.27-khong-ton-tai</code></pre>
<p><code>k8s/crash.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: no-redis, namespace: bai-9-1 }
spec:
  containers:
    - name: worker
      image: busybox:1.36
      command: ["sh", "-c", "echo 'FATAL: khong ket noi duoc Redis tai redis:6379'; exit 1"]
      terminationMessagePolicy: FallbackToLogsOnError
---
apiVersion: v1
kind: Pod
metadata: { name: wrong-entry, namespace: bai-9-1 }
spec:
  containers:
    - name: api
      image: node:22-alpine
      command: ["node", "/app/dist/server.js"]
---
apiVersion: v1
kind: Pod
metadata: { name: too-little-ram, namespace: bai-9-1 }
spec:
  containers:
    - name: thumbnail
      image: node:22-alpine
      command: ["node", "-e", "const a = []; setInterval(() =&gt; a.push(Buffer.alloc(8 * 1024 * 1024, 1)), 100)"]
      resources:
        requests: { memory: 32Mi }
        limits: { memory: 64Mi }</code></pre>
<p><code>k8s/config.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: missing-config, namespace: bai-9-1 }
spec:
  containers:
    - name: api
      image: busybox:1.36
      command: ["sleep", "3600"]
      envFrom:
        - configMapRef: { name: labflow-env }</code></pre>
<p><code>nodes.yaml</code></p>
<pre><code class="language-yaml"># ASSUMED data for the simulation (not measured on any cluster)
nodes:
  - name: control-plane
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: [{ key: node-role.kubernetes.io/control-plane, effect: NoSchedule }]
  - name: worker-1
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: []
  - name: worker-2
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: []
storageClasses: [standard]</code></pre>
<p><code>samples.json</code></p>
<pre><code class="language-json">{ "items": [
  { "metadata": { "name": "need-big-cpu" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "False", "reason": "Unschedulable" }] } },
  { "metadata": { "name": "bad-tag" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "True" }],
    "containerStatuses": [{ "name": "web", "ready": false, "state": { "waiting": { "reason": "ImagePullBackOff" } } }] } },
  { "metadata": { "name": "no-redis" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "worker", "ready": false,
      "state": { "waiting": { "reason": "CrashLoopBackOff" } },
      "lastState": { "terminated": { "reason": "Error", "exitCode": 1 } } }] } },
  { "metadata": { "name": "too-little-ram" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "thumbnail", "ready": false,
      "state": { "waiting": { "reason": "CrashLoopBackOff" } },
      "lastState": { "terminated": { "reason": "OOMKilled", "exitCode": 137 } } }] } },
  { "metadata": { "name": "missing-config" }, "status": { "phase": "Pending",
    "containerStatuses": [{ "name": "api", "ready": false, "state": { "waiting": { "reason": "CreateContainerConfigError" } } }] } },
  { "metadata": { "name": "slow-api" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "api", "ready": false, "state": { "running": {} } }] } }
] }</code></pre>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = path.join(import.meta.dirname, 'k8s');
for (const file of fs.readdirSync(dir).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8'));
  console.log(file + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name).join(', '));
}

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const text = execFileSync('kubectl', ['create', 'secret', 'docker-registry', 'regcred', '-n', 'bai-9-1',
  '--docker-server=registry.example.com', '--docker-username=ci-bot',
  '--docker-password=mat-khau-gia', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
console.log('&#92;n--- kubectl create secret docker-registry ... --dry-run=client ---');
console.log(text.trim());
const data = yaml.load(text).data['.dockerconfigjson'];
console.log('&#92;n--- giải base64 trường .dockerconfigjson ---');
console.log(Buffer.from(data, 'base64').toString('utf8'));</code></pre>
<p><code>02-exit-codes.mjs</code> (needs <code>sh</code>: macOS, Linux, or WSL on Windows)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exit-'));
fs.writeFileSync(path.join(dir, 'start.sh'), '#!/bin/sh&#92;necho ok&#92;n', { mode: 0o644 });
const node = process.execPath;
const leak = 'const a = []; for (;;) a.push(new Array(10000).fill(Math.random()))';

const cases = [
  ['Thiếu tệp khởi động', node + ' server.js'],
  ['Lỗi không ai bắt', node + ' -e "throw new Error(&#92;'thieu DATABASE_URL&#92;')"'],
  ['Làm xong rồi thoát', node + ' -e "console.log(&#92;'xong&#92;')"'],
  ['Gõ sai tên lệnh', 'nodee server.js'],
  ['Tệp không có quyền chạy', './start.sh'],
  ['Hết heap của V8', node + ' --max-old-space-size=16 -e "' + leak + '"'],
  ['Nhận SIGTERM, không bắt', 'kill -TERM $$'],
  ['Nhận SIGKILL', 'kill -KILL $$'],
];

try {
  for (const [name, command] of cases) {
    const inner = spawnSync('sh', ['-c', 'sh -c "$1" &gt;/dev/null 2&gt;&amp;1; echo $?', 'sh', command],
      { cwd: dir, encoding: 'utf8', timeout: 15000 });
    console.log(name.padEnd(26) + 'mã thoát ' + inner.stdout.trim().split('&#92;n').pop());
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><code>03-backoff.mjs</code></p>
<pre><code class="language-javascript">const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')));
const run = Number(args.run ?? 2);
const fixedAt = Number(args.fixedAt ?? 400);
const deleteAt = args.deleteAt === undefined ? null : Number(args.deleteAt);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');
console.log('Mỗi lần chạy lỗi sống ' + run + 's; nguyên nhân được sửa ở t=' + fixedAt + 's' +
  (deleteAt === null ? '' : '; xoá Pod ở t=' + deleteAt + 's'));

let t = 0;
let restarts = 0;
let delay = 0;
let deleted = false;
while (t &lt; 3600) {
  if (t &gt;= fixedAt) {
    console.log('t=' + t + 's  chạy lần này thành công, RESTARTS=' + restarts);
    console.log('Người dùng chờ thêm ' + (t - fixedAt) + 's sau khi nguyên nhân đã hết');
    break;
  }
  const end = t + run;
  console.log('t=' + t + 's  chạy, chết ở t=' + end + 's, RESTARTS=' + restarts + ', chờ ' + delay + 's');
  const next = end + delay;
  if (deleteAt !== null &amp;&amp; !deleted &amp;&amp; deleteAt &gt;= end &amp;&amp; deleteAt &lt; next) {
    console.log('t=' + deleteAt + 's  xoá Pod: Pod MỚI, bộ đếm về 0');
    t = deleteAt; restarts = 0; delay = 0; deleted = true;
    continue;
  }
  t = next;
  restarts += 1;
  delay = delay === 0 ? 10 : Math.min(delay * 2, 300);
}</code></pre>
<p><code>04-triage.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const fromStdin = process.argv.includes('--stdin');
const input = JSON.parse(fs.readFileSync(fromStdin ? 0 : path.join(import.meta.dirname, 'samples.json'), 'utf8'));
const pods = input.items ?? [input];

function triage(pod) {
  const name = pod.metadata.name;
  const status = pod.status;
  const scheduled = (status.conditions ?? []).find((c) =&gt; c.type === 'PodScheduled');
  if (scheduled?.status === 'False') return ['Chưa có node', 'describe pod ' + name + ' → Events (FailedScheduling)'];

  const all = [...(status.initContainerStatuses ?? []), ...(status.containerStatuses ?? [])];
  for (const c of all) {
    const reason = c.state?.waiting?.reason;
    if (['ErrImagePull', 'ImagePullBackOff', 'InvalidImageName', 'ErrImageNeverPull'].includes(reason))
      return ['Không lấy được ảnh', 'describe pod ' + name + ' → Events (dòng Failed)'];
    if (reason === 'CreateContainerConfigError')
      return ['Thiếu cấu hình', 'describe pod ' + name + ' → tên ConfigMap/Secret/khoá bị thiếu'];
    if (reason === 'CrashLoopBackOff') {
      const last = c.lastState?.terminated ?? {};
      const hint = last.reason === 'OOMKilled' ? 'vượt limit bộ nhớ'
        : last.exitCode === 0 ? 'thoát 0: xem Events, loại trừ liveness trước' : 'app tự thoát hoặc bị giết';
      return ['Chạy rồi chết (' + last.reason + ' ' + last.exitCode + ': ' + hint + ')',
        'logs ' + name + ' -c ' + c.name + ' --previous'];
    }
    if (reason === 'ContainerCreating' || reason === 'PodInitializing')
      return ['Đang chuẩn bị (' + reason + ')', 'describe pod ' + name + ' → Events nếu đứng lâu'];
  }
  const dead = all.find((c) =&gt; c.state?.terminated &amp;&amp; c.state.terminated.exitCode !== 0);
  if (dead) return ['Vừa chết (' + dead.state.terminated.reason + ' ' + dead.state.terminated.exitCode + ')',
    'describe pod ' + name + ' rồi logs ' + name + ' -c ' + dead.name];
  if (all.some((c) =&gt; c.state?.running &amp;&amp; !c.ready))
    return ['Chạy nhưng chưa Ready', 'describe pod ' + name + ' → Events (Unhealthy)'];
  return ['Không thấy dấu hiệu lỗi ở trạng thái Pod', 'xem Service, EndpointSlice, log ứng dụng'];
}

console.log('BỘ PHÂN LOẠI của bài (không phải output kubectl)');
for (const pod of pods) {
  const [verdict, next] = triage(pod);
  console.log('&#92;n' + pod.metadata.name + ' | phase=' + pod.status.phase);
  console.log('  nhóm: ' + verdict);
  console.log('  xem tiếp: kubectl ' + next);
}</code></pre>
<p><code>05-scheduler.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const cluster = yaml.load(fs.readFileSync(path.join(here, 'nodes.yaml'), 'utf8'));
const file = process.argv[2] ?? path.join(here, 'k8s', 'pending.yaml');
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));

const cpu = (v = '0') =&gt; String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000;
const mem = (v = '0') =&gt; parseInt(v) * (String(v).endsWith('Gi') ? 1024 : 1);
const claims = new Map(docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim').map((d) =&gt; [d.metadata.name, d.spec]));

function reasons(pod, node) {
  const out = [];
  for (const taint of node.taints) {
    const ok = (pod.spec.tolerations ?? []).some((t) =&gt; (!t.key || t.key === taint.key) &amp;&amp;
      (!t.effect || t.effect === taint.effect) &amp;&amp; (t.operator === 'Exists' || t.value === taint.value));
    if (!ok) out.push('taint ' + taint.key);
  }
  for (const [k, v] of Object.entries(pod.spec.nodeSelector ?? {}))
    if (node.labels[k] !== v) out.push('thiếu nhãn ' + k + '=' + v);
  const requests = pod.spec.containers.map((c) =&gt; c.resources?.requests ?? {});
  const needCpu = requests.reduce((s, r) =&gt; s + cpu(r.cpu), 0);
  const needMem = requests.reduce((s, r) =&gt; s + mem(r.memory), 0);
  if (needCpu &gt; cpu(node.allocatable.cpu)) out.push('xin cpu ' + needCpu + 'm &gt; ' + cpu(node.allocatable.cpu) + 'm');
  if (needMem &gt; mem(node.allocatable.memory)) out.push('xin bộ nhớ ' + needMem + 'Mi &gt; ' + mem(node.allocatable.memory) + 'Mi');
  for (const volume of pod.spec.volumes ?? []) {
    const claim = volume.persistentVolumeClaim &amp;&amp; claims.get(volume.persistentVolumeClaim.claimName);
    if (claim &amp;&amp; !cluster.storageClasses.includes(claim.storageClassName))
      out.push('PVC chưa gắn được: không có StorageClass ' + claim.storageClassName);
  }
  return out;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — lọc node theo kubernetes.io/docs/concepts/scheduling-eviction/');
for (const pod of docs.filter((d) =&gt; d.kind === 'Pod')) {
  console.log('&#92;nPod ' + pod.metadata.name);
  const fit = [];
  for (const node of cluster.nodes) {
    const why = reasons(pod, node);
    if (why.length === 0) fit.push(node.name);
    console.log('  ' + node.name.padEnd(14) + (why.length ? 'loại: ' + why.join('; ') : 'đạt'));
  }
  console.log('  =&gt; ' + (fit.length ? 'xếp được lên: ' + fit.join(', ') : 'Pending'));
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>04-triage.mjs</code>. Before reading the result, guess the group of each Pod in <code>samples.json</code>.</li>
<li>Label a node in <code>nodes.yaml</code>: give <code>worker-2</code> <code>labels: { disk: ssd }</code> and run <code>05-scheduler.mjs</code> again.</li>
<li>Run <code>03-backoff.mjs fixedAt=100</code> and write down the extra seconds of waiting.</li>
<li>If you have a kind cluster: do section 12, then write a runbook entry for one of the broken Pods.</li>
</ol><p><strong>Done when:</strong> in step 2 Pod <code>need-ssd-node</code> reports that it fits on worker-2; in step 3 you can explain the number from the waiting sequence 0, 10, 20, 40, 80; the runbook entry has evidence commands, mitigation and branches.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pending</span><span class="v">The Pod is accepted but no container runs yet; it may have no node.</span></div>
<div class="kv"><span class="k">ImagePullBackOff</span><span class="v">The node cannot get the image; the wait grows up to 300 seconds.</span></div>
<div class="kv"><span class="k">CrashLoopBackOff</span><span class="v">The container keeps ending; the kubelet waits, then restarts it.</span></div>
<div class="kv"><span class="k">Last State</span><span class="v">Reason and exit code of the run that just died.</span></div>
<div class="kv"><span class="k">event</span><span class="v">A record of what the cluster did to an object; kept 1 hour by default.</span></div>
<div class="kv"><span class="k">exit code</span><span class="v">The number a process leaves when it ends; 0 means success.</span></div>
<div class="kv"><span class="k">taint / toleration</span><span class="v">A node repels Pods, except those carrying a matching pass.</span></div>
<div class="kv"><span class="k">runbook</span><span class="v">Pre-written steps for one kind of incident.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Ask first: does the Pod have a node, and has the container ever run?</li>
<li>Never ran: read Events. Ran then died: read Last State and <code>logs --previous</code>.</li>
<li>Pending means the scheduler's filter left no node; it looks at requests, not usage.</li>
<li>ImagePullBackOff: name, tag, login, architecture, the node's network.</li>
<li>CrashLoopBackOff is a symptom; the 10s to 300s wait means a fix may not show immediately.</li>
<li>Capture evidence before deleting a Pod; if you just deployed, roll back first.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Debug Pods</span><span class="lc-sub">Official page: Pending and Waiting Pods, and where to start.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Pod Lifecycle</span><span class="lc-sub">Phases, container states, the 10s to 300s back-off rule.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Images</span><span class="lc-sub">Default imagePullPolicy, ImagePullBackOff, private registries.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Determine the Reason for Pod Failure</span><span class="lc-sub">Termination messages and FallbackToLogsOnError.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">📚</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of incident stories told by the people involved.</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Gỡ lỗi</span>
<h2>Pod không lên là vì nó đứng ở một chặng cụ thể — tìm đúng chặng thì tìm đúng bằng chứng</h2>
<p class="lead">Ba chữ <code>Pending</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code> là ba chỗ kẹt khác nhau trên cùng một con đường. Học xong, bạn đi theo một cây quyết định, dùng đúng <code>describe</code>, events (sự kiện) và <code>logs</code>, rồi nói được “nó kẹt ở đâu, vì sao, sửa gì”.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log A–Z 13.2</a>: container đã chạy rồi chết thì đọc <code>describe</code> (mục Last State) và <code>logs --previous</code>; container chưa từng chạy thì không có log, phải đọc event. Dấu hiệu rò rỉ bộ nhớ đã gặp ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-4-bo-nho">Gỡ lỗi 8.4</a>. Bài này không dạy lại cách đọc log, mà dựng <strong>cây chẩn đoán</strong> đầy đủ, đi sâu từng nhánh và tính thời gian back-off (lùi dần: chờ lâu hơn sau mỗi lần hỏng).</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pod (1.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">kubectl (1.2)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">probe (6.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">request và limit (6.2)</a>.</p>

<h3>1. Một nhân viên mới không làm được việc — kẹt ở đâu?</h3>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn tuyển thêm một đầu bếp, nhưng tới giờ vẫn chưa có món nào ra. Có ba chuyện rất khác nhau:</p>
<ul>
<li><strong>Chưa được xếp bếp</strong>: không chi nhánh nào còn chỗ đứng đúng yêu cầu. Đó là <code>Pending</code> (đang chờ).</li>
<li><strong>Đã có bếp, chưa lấy được bộ đồ nghề</strong>: kho ghi sai mã hàng, hoặc không có thẻ vào kho. Đó là <code>ImagePullBackOff</code> (kéo ảnh container hỏng, đang chờ thử lại).</li>
<li><strong>Vào làm là ngất</strong>, gọi dậy lại ngất: đó là <code>CrashLoopBackOff</code> (sập lặp lại, kubelet chờ lâu dần trước khi bật lại).</li>
</ul>
<p>Quản lý giỏi không quát “làm lại đi”. Người ấy hỏi: <em>kẹt ở chặng nào?</em> Mỗi chặng có một người phụ trách và một cuốn sổ ghi riêng.</p>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Sau <code>kubectl apply</code>, một Pod đi qua các chặng sau. Kẹt ở đâu thì hỏi người phụ trách ở đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 0</span><span class="lz-t">API server nhận đơn</span><span class="lz-d">Kiểm quyền, kiểm luật, ghi vào etcd (kho trạng thái của cụm). Bị từ chối thì lệnh báo lỗi ngay, hoặc Deployment có mà không có Pod nào.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Scheduler chọn node</span><span class="lz-d">kube-scheduler (bộ lập lịch) tìm máy phù hợp. Không tìm được: Pending.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">kubelet chuẩn bị</span><span class="lz-d">kubelet (tác nhân trên node) gắn volume, kéo ảnh qua container runtime (trình chạy container). Kéo hỏng: ErrImagePull rồi ImagePullBackOff.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Tạo container</span><span class="lz-d">Ráp biến môi trường, lệnh khởi động. Thiếu ConfigMap hay Secret: CreateContainerConfigError.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Chạy</span><span class="lz-d">Tiến trình thoát hay bị giết lặp lại: CrashLoopBackOff.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Sẵn sàng</span><span class="lz-d">readinessProbe đạt thì Service mới gửi khách. Chưa đạt: Running nhưng READY 0/1.</span></div>
</div>
<p>Còn CoreDNS (máy tra tên trong cụm) và kube-proxy (bộ chuyển gói tin tới Service) không tham gia các chặng 1–3. Chúng liên quan khi app đã chạy: app chết vì không tra được tên <code>redis</code> thì lỗi đó hiện trong log, ở chặng 4.</p>

<h3>3. STATUS không phải phase</h3>
<p>Cột <code>STATUS</code> của <code>kubectl get pods</code> là bản tóm tắt cho người đọc. Trường <code>status.phase</code> (pha vòng đời) chỉ có năm giá trị: Pending, Running, Succeeded, Failed, Unknown. Hai thứ này hay lệch nhau:</p>
<table><thead><tr><th>STATUS bạn thấy</th><th>phase thường là</th><th>Điều phải nhớ</th></tr></thead><tbody>
<tr><td>Pending</td><td>Pending</td><td>Cũng có thể đã có node, đang kéo ảnh.</td></tr>
<tr><td>ImagePullBackOff</td><td>Pending</td><td>Container chưa chạy lần nào.</td></tr>
<tr><td>CreateContainerConfigError</td><td>Pending</td><td>Ảnh có rồi, thiếu cấu hình.</td></tr>
<tr><td>CrashLoopBackOff</td><td>Running</td><td>“Running” ở phase <strong>không</strong> có nghĩa là app đang chạy.</td></tr>
</tbody></table>
<p>Vì vậy câu hỏi đầu tiên không phải “phase gì”, mà là: <strong>Pod đã được gán node chưa, và container đã chạy lần nào chưa?</strong></p>

<h3>4. Cây quyết định</h3>
<p>Đi từ trên xuống. Gặp câu trả lời “đúng” đầu tiên thì dừng và đi nhánh đó.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có Pod nào không?</div><div class="lz-nsub">Không: <code>kubectl describe deployment</code> rồi <code>describe replicaset</code> (quota, admission; xem Events của ReplicaSet).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod đã có node chưa? (cột NODE của get pod -o wide)</div><div class="lz-nsub">Chưa: nhánh PENDING. Đọc Events, tìm FailedScheduling.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">STATUS nói về ảnh? (ErrImagePull, ImagePullBackOff, InvalidImageName)</div><div class="lz-nsub">Đúng: nhánh ẢNH. Đọc Events, dòng Failed.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">CreateContainerConfigError, hoặc ContainerCreating đứng lâu?</div><div class="lz-nsub">Đúng: nhánh CHUẨN BỊ. Events nêu cấu hình hoặc volume bị thiếu.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff, Error, hoặc RESTARTS tăng?</div><div class="lz-nsub">Đúng: nhánh CHẠY RỒI CHẾT. Last State trước, rồi logs --previous.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Running mà READY chưa đủ?</div><div class="lz-nsub">Đúng: readinessProbe. Events có Unhealthy (xem bài 6.1).</div></div></div>
</div>
<p>Pod có nhiều container hoặc init container (container chạy chuẩn bị trước) thì áp cây này cho <em>từng container</em>. STATUS dạng <code>Init:…</code> nghĩa là kẹt ở init container.</p>

<h3>5. Ba nguồn bằng chứng: describe, events, logs</h3>
<table><thead><tr><th>Lệnh</th><th>Trả lời câu gì</th><th>Không trả lời được</th></tr></thead><tbody>
<tr><td><code>kubectl describe pod</code></td><td>Trạng thái hiện tại, lần chết trước (Last State, Exit Code), limit, probe, và Events ở cuối</td><td>App đã in gì trước khi chết</td></tr>
<tr><td><code>kubectl events --for pod/TÊN</code></td><td>Cụm đã <em>làm gì</em> với Pod: Scheduled, Pulling, Failed, BackOff, Killing</td><td>Lỗi bên trong mã của bạn</td></tr>
<tr><td><code>kubectl logs TÊN --previous</code></td><td>App đã in gì ở lần chạy ngay trước</td><td>Mọi lỗi xảy ra trước khi container chạy</td></tr>
</tbody></table>
<pre><code class="language-bash">kubectl -n bai-9-1 get pods -o wide                      # 1. nhìn toàn cảnh
kubectl -n bai-9-1 describe pod no-redis                 # 2. State, Last State, Events
kubectl -n bai-9-1 events --for pod/no-redis             # 3. chỉ sự kiện của Pod này
kubectl -n bai-9-1 events --types=Warning                # chỉ cảnh báo trong namespace
kubectl -n bai-9-1 logs no-redis -c worker --previous    # 4. lời trăn trối của lần chạy trước</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi áp manifest ở mục 12, <code>describe</code> có khối State và Last State của container <code>worker</code>, cuối cùng là bảng Events. <strong>Đạt khi:</strong> bạn chỉ tay được vào dòng Exit Code và dòng log FATAL.</p></div>
<div class="callout warn"><p>Event không sống mãi: mặc định API server chỉ giữ <strong>1 giờ</strong> (<code>--event-ttl</code>). Sự cố đêm qua, sáng nay mới xem thì Events có thể trống. Hãy dán <code>describe</code> vào phiếu sự cố ngay khi thấy.</p></div>

<h3>6. Chạy thử từng bước trên máy bạn: phân loại Pod bằng mã</h3>
<p>Tạo các tệp ở mục 📦. Chương trình đầu đọc lại mọi manifest bằng js-yaml (thư viện đọc YAML), để chắc không lỗi thụt lề. Nó cũng sinh một Secret đăng nhập registry (kho chứa ảnh) bằng <code>kubectl</code> ở chế độ client — dùng ở mục 8.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/01-manifest.mjs</code></pre>
<div class="callout ok"><p>Output thật trên máy soạn (kubectl v1.34.1, chỉ client; bản này đã hết hỗ trợ, bạn dùng bản mới hơn):</p></div>
<div class="out">00-namespace.yaml: Namespace/bai-9-1
config.yaml: Pod/missing-config
crash.yaml: Pod/no-redis, Pod/wrong-entry, Pod/too-little-ram
image.yaml: Pod/bad-tag
pending.yaml: Pod/need-big-cpu, Pod/need-ssd-node, PersistentVolumeClaim/upload-data, Pod/need-missing-disk</div>
<p>Chương trình thứ hai là cây ở mục 4 viết thành mã. Nó đọc <code>samples.json</code> — dữ liệu <strong>viết tay</strong>, rút gọn theo hình dạng trường <code>status</code> của Pod.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/04-triage.mjs</code></pre>
<div class="out">BỘ PHÂN LOẠI của bài (không phải output kubectl)

need-big-cpu | phase=Pending
  nhóm: Chưa có node
  xem tiếp: kubectl describe pod need-big-cpu → Events (FailedScheduling)

bad-tag | phase=Pending
  nhóm: Không lấy được ảnh
  xem tiếp: kubectl describe pod bad-tag → Events (dòng Failed)

no-redis | phase=Running
  nhóm: Chạy rồi chết (Error 1: app tự thoát hoặc bị giết)
  xem tiếp: kubectl logs no-redis -c worker --previous

too-little-ram | phase=Running
  nhóm: Chạy rồi chết (OOMKilled 137: vượt limit bộ nhớ)
  xem tiếp: kubectl logs too-little-ram -c thumbnail --previous

missing-config | phase=Pending
  nhóm: Thiếu cấu hình
  xem tiếp: kubectl describe pod missing-config → tên ConfigMap/Secret/khoá bị thiếu

slow-api | phase=Running
  nhóm: Chạy nhưng chưa Ready
  xem tiếp: kubectl describe pod slow-api → Events (Unhealthy)</div>
<p>Để ý <code>bad-tag</code> và <code>no-redis</code>: một cái phase Pending, một cái phase Running, và cách tra khác hẳn nhau. Khi đã có cụm, bạn đưa dữ liệu thật vào cùng chương trình:</p>
<pre><code class="language-bash">kubectl -n bai-9-1 get pods -o json | node chay/k8s-9-1-go-loi/04-triage.mjs --stdin</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi Pod một khối ba dòng, nhóm khớp với STATUS. <strong>Đạt khi:</strong> không Pod hỏng nào bị xếp vào “Không thấy dấu hiệu lỗi”. Chương trình chỉ đoán nhóm; nguyên nhân thật vẫn phải đọc ở Events và log.</p></div>

<h3>7. Nhánh PENDING: không node nào nhận</h3>
<p>Scheduler làm hai bước: <strong>lọc</strong> (loại node không đạt) rồi <strong>chấm điểm</strong> (chọn node tốt nhất trong số còn lại). Pending nghĩa là sau bước lọc không còn node nào. Nó dùng <code>request</code> (suất đăng ký), không nhìn mức dùng thật.</p>
<table><thead><tr><th>Events thường nhắc tới</th><th>Nghĩa</th><th>Hướng sửa</th></tr></thead><tbody>
<tr><td>Insufficient cpu / memory</td><td>Không node nào còn đủ phần <em>chưa ai đăng ký</em></td><td>Hạ request cho đúng số đo, hoặc thêm node</td></tr>
<tr><td>taint (dấu “cấm vào” trên node) không được chịu</td><td>Pod thiếu toleration (giấy phép đi qua dấu cấm)</td><td>Gỡ taint, hoặc thêm toleration nếu đúng ý đồ</td></tr>
<tr><td>node affinity / selector không khớp</td><td>Pod đòi node có nhãn mà không node nào có</td><td>Sửa nhãn đòi hỏi, hoặc gắn nhãn cho node</td></tr>
<tr><td>PersistentVolumeClaim chưa bound</td><td>Phiếu xin ổ đĩa (PVC) chưa được cấp</td><td><code>kubectl describe pvc</code>: sai StorageClass, không có ổ phù hợp</td></tr>
<tr><td>không còn cổng cho hostPort</td><td>Hai Pod đòi cùng một cổng của node</td><td>Bỏ <code>hostPort</code>, dùng Service</td></tr>
<tr><td>Too many pods</td><td>Node đã đạt số Pod tối đa</td><td>Thêm node</td></tr>
</tbody></table>
<p><strong>Kiểm trên node.</strong> Events cho biết node bị loại vì gì; hai lệnh sau cho biết node thực sự đang có gì. Thay <code>TEN-NODE</code> bằng tên lấy từ <code>kubectl get nodes</code>.</p>
<pre><code class="language-bash">kubectl describe node TEN-NODE          # Taints, Allocatable, Allocated resources
kubectl get nodes --show-labels         # nhãn của từng node</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — chạy trên cụm của bạn, cần thấy:</strong> lệnh đầu có dòng <code>Taints</code> (so với toleration của Pod), khối <code>Allocatable</code> (phần node dành được cho Pod) và khối <code>Allocated resources</code> (tổng request, limit của các Pod đã nằm trên node). Lệnh sau in nhãn để so với <code>nodeSelector</code> và affinity. <strong>Đạt khi:</strong> với mỗi node, bạn tính được CPU và bộ nhớ chưa bị đăng ký = Allocatable − request trong Allocated resources.</p></div>
<p>Ví dụ với số <em>giả định</em>: một node nhìn rất rảnh nhưng vẫn không nhận Pod xin <code>cpu: 500m</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Allocatable: 4000m</span><span class="lz-v">Tổng CPU node dành được cho Pod.</span></div>
<div class="lz-layer"><span class="lz-k">Đã đăng ký: 3700m</span><span class="lz-v">Tổng request của các Pod đang nằm trên node.</span></div>
<div class="lz-layer"><span class="lz-k">Đang dùng thật: 600m</span><span class="lz-v">Scheduler không lấy số này để tính.</span></div>
<div class="lz-layer"><span class="lz-k">Còn đăng ký được: 300m</span><span class="lz-v">4000m − 3700m. Pod xin 500m &gt; 300m nên node này bị loại: Insufficient cpu.</span></div>
</div>
<p>Hai trường hợp dễ lừa. Một là StorageClass đặt <code>WaitForFirstConsumer</code> (đợi có Pod dùng rồi mới cấp ổ): PVC đứng Pending khi chưa có Pod là <em>bình thường</em>. Hai là Pod Pending mà <strong>không có sự kiện nào</strong>: kiểm xem scheduler có đang chạy không, <code>schedulerName</code> có gõ sai không, hay sự kiện đã hết hạn.</p>
<p>Mô phỏng sau đọc chính <code>pending.yaml</code> và ba node <em>giả định</em> trong <code>nodes.yaml</code>. Nó chỉ lọc theo taint, nodeSelector, request và tên StorageClass. Nó <strong>bỏ qua</strong> request của Pod khác đang chạy, affinity, cổng, và bước chấm điểm.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/05-scheduler.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — lọc node theo kubernetes.io/docs/concepts/scheduling-eviction/

Pod need-big-cpu
  control-plane loại: taint node-role.kubernetes.io/control-plane; xin cpu 64000m &gt; 4000m
  worker-1      loại: xin cpu 64000m &gt; 4000m
  worker-2      loại: xin cpu 64000m &gt; 4000m
  =&gt; Pending

Pod need-ssd-node
  control-plane loại: taint node-role.kubernetes.io/control-plane; thiếu nhãn disk=ssd
  worker-1      loại: thiếu nhãn disk=ssd
  worker-2      loại: thiếu nhãn disk=ssd
  =&gt; Pending

Pod need-missing-disk
  control-plane loại: taint node-role.kubernetes.io/control-plane; PVC chưa gắn được: không có StorageClass fast-disk
  worker-1      loại: PVC chưa gắn được: không có StorageClass fast-disk
  worker-2      loại: PVC chưa gắn được: không có StorageClass fast-disk
  =&gt; Pending</div>
<p>Hãy sửa <code>cpu: "64"</code> thành <code>cpu: "1"</code> trong <code>pending.yaml</code> rồi chạy lại: Pod đầu đổi từ Pending sang xếp được lên hai worker. Trên cụm thật, bạn không cần “đá” Pod Pending: scheduler tự thử lại khi cụm thay đổi, ví dụ có node mới hay node được gắn nhãn.</p>

<h3>8. Nhánh ẢNH: ErrImagePull và ImagePullBackOff</h3>
<p><code>ErrImagePull</code> là “vừa kéo hỏng”. <code>ImagePullBackOff</code> là “đang chờ trước khi kéo lại”. Khoảng chờ tăng dần, trần <strong>300 giây</strong>. Container chưa chạy nên <code>kubectl logs</code> không có gì; đọc dòng <code>Failed</code> trong Events, vì thông điệp của registry nằm ở đó.</p>
<table><thead><tr><th>Thông điệp nghiêng về</th><th>Nguyên nhân hay gặp</th><th>Kiểm</th></tr></thead><tbody>
<tr><td>not found / manifest unknown</td><td>Sai tên hoặc sai tag; CI chưa đẩy ảnh xong</td><td>Mở trang registry, so từng ký tự</td></tr>
<tr><td>unauthorized / denied</td><td>Registry riêng, thiếu hoặc sai <code>imagePullSecrets</code> (thẻ đăng nhập kho)</td><td>Secret có cùng namespace với Pod không</td></tr>
<tr><td>too many requests</td><td>Registry giới hạn số lần kéo</td><td>Đăng nhập khi kéo, hoặc dùng kho đệm của công ty</td></tr>
<tr><td>lỗi phân giải tên, timeout</td><td>Node không ra được tới registry</td><td>Mạng và DNS <em>của node</em>, không phải của Pod</td></tr>
<tr><td>no match for platform</td><td>Ảnh không có bản cho kiến trúc CPU của node (arm64 / amd64)</td><td>Build đa nền tảng</td></tr>
</tbody></table>
<p><code>imagePullPolicy</code> (luật kéo ảnh) được điền <em>lúc tạo</em> đối tượng nếu bạn bỏ trống:</p>
<table><thead><tr><th>Cách ghi ảnh</th><th>Mặc định</th></tr></thead><tbody>
<tr><td>tag <code>:latest</code>, hoặc không ghi tag</td><td>Always (lần nào cũng hỏi registry)</td></tr>
<tr><td>tag khác, ví dụ <code>:1.27</code></td><td>IfNotPresent (có sẵn trên node thì dùng)</td></tr>
<tr><td>ghim digest (mã băm của ảnh)</td><td>IfNotPresent</td></tr>
</tbody></table>
<p>Đây là lý do một ảnh bạn <code>kind load docker-image labflow-api:latest</code> vẫn bị ImagePullBackOff: tag <code>latest</code> kéo theo Always, cụm đi hỏi registry, mà registry không có. Đặt tag cụ thể, ví dụ <code>labflow-api:dev1</code>.</p>
<p>Registry riêng cần Secret kiểu <code>kubernetes.io/dockerconfigjson</code>, rồi Pod trỏ tới bằng <code>imagePullSecrets</code>. Manifest dưới là output thật của chương trình <code>01-manifest.mjs</code>, với mật khẩu <strong>giả</strong>:</p>
<div class="out">--- kubectl create secret docker-registry ... --dry-run=client ---
apiVersion: v1
data:
  .dockerconfigjson: eyJhdXRocyI6eyJyZWdpc3RyeS5leGFtcGxlLmNvbSI6eyJ1c2VybmFtZSI6ImNpLWJvdCIsInBhc3N3b3JkIjoibWF0LWtoYXUtZ2lhIiwiYXV0aCI6Ilkya3RZbTkwT20xaGRDMXJhR0YxTFdkcFlRPT0ifX19
kind: Secret
metadata:
  name: regcred
  namespace: bai-9-1
type: kubernetes.io/dockerconfigjson

--- giải base64 trường .dockerconfigjson ---
{"auths":{"registry.example.com":{"username":"ci-bot","password":"mat-khau-gia","auth":"Y2ktYm90Om1hdC1raGF1LWdpYQ=="}}}</div>
<p>Giải base64 là đọc được mật khẩu. Đừng chép tệp này vào Git (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>).</p>

<h3>9. Nhánh CHẠY RỒI CHẾT: đọc mã thoát trước</h3>
<p><code>CrashLoopBackOff</code> không phải nguyên nhân. Nó chỉ nói “container cứ kết thúc, tôi đang chờ rồi bật lại”. Nguyên nhân nằm ở <strong>Last State</strong> (lần chạy trước kết thúc thế nào) và log lần trước. Mã thoát (exit code) là con số tiến trình để lại khi chết. Chương trình này tạo từng kiểu chết thật trên máy soạn:</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/02-exit-codes.mjs</code></pre>
<div class="out">Thiếu tệp khởi động       mã thoát 1
Lỗi không ai bắt          mã thoát 1
Làm xong rồi thoát        mã thoát 0
Gõ sai tên lệnh           mã thoát 127
Tệp không có quyền chạy   mã thoát 126
Hết heap của V8           mã thoát 134
Nhận SIGTERM, không bắt   mã thoát 143
Nhận SIGKILL              mã thoát 137</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1). Trong container Linux, tiến trình số 1 (PID 1) xử lý tín hiệu khác thường, nên mã có thể khác: hãy tin con số trong Last State của chính bạn.</p>
<table><thead><tr><th>Last State</th><th>Nghĩ tới</th></tr></thead><tbody>
<tr><td>Error, 1 (hoặc mã app tự đặt)</td><td>App tự thoát: thiếu cấu hình, không nối được phụ thuộc, sai đường tệp. Đọc log.</td></tr>
<tr><td>Completed, 0</td><td><strong>Loại trừ liveness trước</strong> (xem hộp dưới bảng). Không phải do probe thì là lệnh làm xong rồi thoát trong khi Pod đòi chạy mãi: việc một lần thì dùng Job.</td></tr>
<tr><td>OOMKilled, 137</td><td>Vượt limit bộ nhớ (bài 6.2). Log thường dừng giữa chừng.</td></tr>
<tr><td>137 mà không phải OOMKilled</td><td>Bị SIGKILL vì lý do khác, ví dụ không chịu tắt trong thời gian ân hạn sau khi liveness hỏng. Xem Events.</td></tr>
<tr><td>143</td><td>Nhận SIGTERM. Xem Events: liveness hỏng? ai đó đang tắt Pod?</td></tr>
<tr><td>134</td><td>Tiến trình tự huỷ (abort), ví dụ heap của V8 đầy <em>trước khi</em> chạm limit. K8s không ghi OOMKilled.</td></tr>
<tr><td>126, 127</td><td>Một shell (<code>sh -c</code>, script khởi động) chạy lệnh hộ và không chạy được lệnh đó: 127 là không tìm thấy, 126 là không có quyền chạy.</td></tr>
<tr><td>StartError / RunContainerError (mã có thể là 128)</td><td>Runtime không chạy được <code>command</code>, ví dụ tệp không tồn tại hoặc không có quyền chạy. Tiến trình chưa khởi động: đọc Message và Events.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Liveness hỏng cũng gây CrashLoopBackOff, và rất hay gặp.</strong> Events có <code>Unhealthy: Liveness probe failed</code> và <code>Killing</code> ⇒ container chết do probe: kubelet giết nó rồi bật lại. Mã thoát tuỳ cách tiến trình phản ứng với SIGTERM:</p>
<ul>
<li><strong>0 (Completed)</strong>: app bắt SIGTERM rồi tự thoát êm, ví dụ app Node gọi <code>process.exit(0)</code>.</li>
<li><strong>143</strong>: tiến trình chết vì SIGTERM.</li>
<li><strong>137</strong>: không chịu tắt trong thời gian ân hạn nên bị SIGKILL.</li>
</ul>
<p>Kiểm: đường dẫn và cổng của probe có đúng không; app có cần thời gian khởi động lâu hơn probe cho phép không (dùng startupProbe, <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>).</p></div>
<div class="callout ok"><p>Log rỗng và app chết quá nhanh? Đặt <code>terminationMessagePolicy: FallbackToLogsOnError</code>: khi container chết vì lỗi mà không tự ghi tệp thông điệp, Kubernetes lấy phần cuối log (tối đa 2048 byte hoặc 80 dòng, cái nào nhỏ hơn) đặt vào trường Message, thấy ngay trong <code>describe</code>. Cần soi bên trong image không có shell thì sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">bài 9.3</a>.</p></div>

<h3>10. Đồng hồ back-off: sửa xong rồi sao vẫn chưa lên?</h3>
<p>Lần chết đầu, kubelet bật lại ngay. Sau đó chờ 10s, 20s, 40s… trần <strong>300 giây</strong>. Container chạy ổn <strong>10 phút</strong> thì bộ đếm được đặt lại. (Đây là mặc định; quản trị cụm có thể cấu hình trần thấp hơn.)</p>
<p>Giả sử Redis chết, rồi sống lại ở giây 400. Mô phỏng chỉ giữ đúng luật chờ; nó coi lần bật lại nào sau giây 400 là thành công, và bỏ qua thời gian kéo ảnh, probe.</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/03-backoff.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Mỗi lần chạy lỗi sống 2s; nguyên nhân được sửa ở t=400s
t=0s  chạy, chết ở t=2s, RESTARTS=0, chờ 0s
t=2s  chạy, chết ở t=4s, RESTARTS=1, chờ 10s
t=14s  chạy, chết ở t=16s, RESTARTS=2, chờ 20s
t=36s  chạy, chết ở t=38s, RESTARTS=3, chờ 40s
t=78s  chạy, chết ở t=80s, RESTARTS=4, chờ 80s
t=160s  chạy, chết ở t=162s, RESTARTS=5, chờ 160s
t=322s  chạy, chết ở t=324s, RESTARTS=6, chờ 300s
t=624s  chạy lần này thành công, RESTARTS=7
Người dùng chờ thêm 224s sau khi nguyên nhân đã hết</div>
<p>Redis đã khoẻ mà app vẫn nằm thêm vài phút. Nếu bạn <em>đã sửa</em> nguyên nhân và không muốn chờ, xoá Pod (do Deployment quản) để có Pod mới:</p>
<pre><code class="language-bash">node chay/k8s-9-1-go-loi/03-backoff.mjs deleteAt=410</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
Mỗi lần chạy lỗi sống 2s; nguyên nhân được sửa ở t=400s; xoá Pod ở t=410s
…
t=410s  xoá Pod: Pod MỚI, bộ đếm về 0
t=410s  chạy lần này thành công, RESTARTS=0
Người dùng chờ thêm 10s sau khi nguyên nhân đã hết</div>
<p>Nhưng xoá Pod <strong>trước khi</strong> sửa thì chẳng chữa gì, còn làm mất log của lần chạy trước. Chụp bằng chứng rồi mới xoá.</p>

<h3>11. Những người hàng xóm hay bị nhầm</h3>
<ul>
<li><strong>CreateContainerConfigError</strong>: biến môi trường trỏ tới ConfigMap, Secret hoặc khoá không tồn tại. Tạo đúng thứ thiếu, kubelet tự thử lại.</li>
<li><strong>ContainerCreating đứng lâu</strong>: thường do volume. ConfigMap/Secret gắn dạng tệp mà thiếu, hoặc ổ đĩa chưa gắn được: Events có <code>FailedMount</code>.</li>
<li><strong>Running, READY 0/1</strong>: readinessProbe chưa đạt. Không phải sập.</li>
<li><strong>CrashLoopBackOff do livenessProbe</strong>: nhìn giống app tự sập, kể cả khi Last State là Completed, 0. Dấu hiệu là <code>Liveness probe failed</code> trong Events (hộp ở mục 9). Khác readiness: readiness hỏng không khởi động lại container.</li>
<li><strong>Evicted</strong> (bị đuổi): node thiếu bộ nhớ hoặc đĩa. Node đầy đĩa còn bị gắn taint <code>node.kubernetes.io/disk-pressure</code>, khiến Pod mới Pending. Xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">bài 9.4</a>.</li>
<li><strong>Deployment có mà không có Pod</strong>: ResourceQuota (hạn mức namespace) hoặc admission (cửa kiểm lúc nhận) từ chối. Lời từ chối nằm ở ReplicaSet.</li>
</ul>

<h3>12. Phá rồi sửa trên cụm kind của bạn</h3>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-1-go-loi/k8s/
kubectl -n bai-9-1 get pods -w          # Ctrl+C sau một, hai phút</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba Pod <code>need-*</code> đứng Pending, có sự kiện FailedScheduling; <code>bad-tag</code> chuyển qua lại ErrImagePull và ImagePullBackOff; <code>no-redis</code> và <code>wrong-entry</code> vào CrashLoopBackOff với Exit Code 1; <code>too-little-ram</code> có Last State OOMKilled, 137; <code>missing-config</code> hiện CreateContainerConfigError. <strong>Đạt khi:</strong> với mỗi Pod bạn viết được một dòng: chặng nào, bằng chứng nào, sửa gì.</p></div>
<p>Bây giờ sửa ba cái, và quan sát cụm tự đi tiếp. Thay <code>TEN-WORKER</code> bằng tên một worker trong <code>kubectl get nodes</code>.</p>
<pre><code class="language-bash">kubectl -n bai-9-1 create configmap labflow-env --from-literal=NODE_ENV=production
kubectl label node TEN-WORKER disk=ssd
kubectl -n bai-9-1 set image pod/bad-tag web=nginx:1.27
kubectl -n bai-9-1 get pods</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau một lúc (có thể tới vài phút vì back-off), <code>missing-config</code>, <code>need-ssd-node</code> và <code>bad-tag</code> thành Running mà bạn không xoá Pod nào. <strong>Đạt khi:</strong> ba Pod đó READY 1/1.</p></div>
<pre><code class="language-bash">kubectl label node TEN-WORKER disk-
kubectl delete namespace bai-9-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nhãn được gỡ, namespace và mọi Pod trong đó biến mất. <strong>Đạt khi:</strong> <code>kubectl get ns</code> không còn <code>bai-9-1</code>.</p></div>

<h3>13. “Nếu… thì sao?” và hai cái bẫy</h3>
<ul>
<li><strong>Nếu lỗi xảy ra ngay sau một lần deploy?</strong> Khôi phục trước, điều tra sau: <code>kubectl rollout undo</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>). Dùng GitOps thì quay lui bằng Git, kẻo bị đồng bộ đè lại (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>).</li>
<li><strong>Nếu chỉ một trong ba bản sao bị CrashLoop?</strong> So ba Pod nằm trên node nào. Cùng ảnh, cùng cấu hình mà một Pod hỏng thì nghi node.</li>
<li><strong>Nếu đã tìm không ra?</strong> Dừng đoán, quay về vòng lặp giả thuyết ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi 1.1</a>: đổi đúng một thứ rồi kiểm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa theo tên trạng thái thay vì theo bằng chứng.</strong> Thấy CrashLoopBackOff liền tăng memory limit. Nếu Last State là Error mã 1 thì thêm RAM không đổi gì. Cách tránh: chưa đọc Reason và Exit Code thì chưa sửa.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc nhầm log của lần chạy đang sống.</strong> <code>kubectl logs</code> không cờ cho log container hiện tại, có thể mới khởi động và trông rất bình thường. Cách tránh: có RESTARTS lớn hơn 0 thì thêm <code>--previous</code>; Pod nhiều container thì thêm <code>-c</code>.</p></div>

<h3>14. Góc kẻ xấu</h3>
<ul>
<li><strong>Ảnh gõ gần đúng.</strong> Đang vội sửa ImagePullBackOff, bạn lấy đại một ảnh tên na ná trên kho công khai. Ai cũng đăng ký được tên giống tên bạn định gõ. Chỉ lấy ảnh từ kho đã được duyệt và ghim digest (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>).</li>
<li><strong>Bằng chứng gỡ lỗi chứa bí mật.</strong> <code>describe</code> in nguyên giá trị biến môi trường ghi thẳng trong manifest; log và thông điệp kết thúc có thể chứa chuỗi kết nối. Che trước khi dán vào nhóm chat, và đưa mật khẩu vào Secret.</li>
<li><strong>Quyền gỡ lỗi quá rộng.</strong> Đọc log, <code>exec</code>, tạo container gỡ lỗi là ba quyền khác nhau; đừng cấp trọn cho tiện (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</li>
</ul>
<p>Muốn đọc nhiều kiểu sự cố thật của người khác, xem danh mục k8s.af (Kubernetes Failure Stories) ở cuối bài.</p>

<h3>15. Với cuongthai.com: một VPS thì làm thế nào</h3>
<div class="note-ct"><p>Ngày 18/08/2026, ảnh backend được dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận; API trả 502 khoảng bảy phút. Trên Kubernetes, nhìn từ cây này đó là nhánh CHẠY RỒI CHẾT.</p></div>
<p>Kubernetes <em>không</em> làm ảnh hỏng chạy được. Cái nó đỡ được là: Deployment với readinessProbe giữ Pod cũ phục vụ khi Pod mới chưa Ready. Một bản sao mà dùng mặc định 25%/25% thì <code>maxUnavailable</code> làm tròn xuống 0, nên Pod cũ chưa bị tắt trước khi Pod mới sẵn sàng. Rollout đứng lại chứ không tự quay lui.</p>
<p>Với Compose trên một VPS, cùng bài tập này là: <code>docker compose ps</code> (có đang restart không), <code>docker inspect</code> (mã thoát, OOMKilled), <code>docker compose logs</code>, và smoke-test sau deploy. Một VPS, một người vận hành, vài container thì như vậy là đủ. Cụm đáng dùng khi bạn có nhiều máy, nhiều đội, và cần việc giữ bản cũ khi bản mới hỏng diễn ra tự động.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Runbook</strong> (sổ tay xử lý) cho từng cảnh báo: Pod Pending lâu, CrashLoopBackOff, OOMKilled. Mỗi mục ghi lệnh thu bằng chứng, cách giảm thiệt hại, ai phải được gọi. Sẽ học kỹ hơn ở khoá <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
<li><strong>Thu bằng chứng trước khi event và log biến mất</strong>: cụm production thường đẩy log và event về kho tập trung.</li>
<li><strong>Dev chỉ đọc production</strong>: sửa bằng pull request vào Git, không <code>kubectl edit</code> tay.</li>
<li><strong>Cảnh báo theo triệu chứng</strong>: số lần khởi động lại tăng, Pod chưa Ready quá lâu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">bài 9.2</a>).</li>
</ul>
<p>Mẫu một mục runbook, cũng là sản phẩm cho dự án LabFlow ở lab chương 9:</p>
<pre><code class="language-text">Triệu chứng : labflow-worker CrashLoopBackOff
Thu thập    : describe pod; logs --previous; events --for pod/...
Giảm hại    : vừa deploy? rollout undo (hoặc revert trong Git)
Phân nhánh  : OOMKilled -&gt; xem limit và đo bộ nhớ
              Error     -&gt; đọc dòng FATAL: cấu hình? phụ thuộc?
              Completed -&gt; xem Events: không phải liveness thì mới là sai loại workload (cần Job)
              Liveness probe failed -&gt; kiểm đường dẫn, cổng, startupProbe
Báo cho     : người trực của nhóm, kèm hai output đầu</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) “Pod bị CrashLoopBackOff, bạn làm gì?”</strong> Mẫu: xem <code>describe</code> lấy Reason và Exit Code ở Last State, rồi <code>logs --previous</code>; vừa deploy thì quay lui trước. <em>Đào sâu:</em> vì sao phải có <code>--previous</code>? Vì container hiện tại có thể chưa in gì. <em>Lỗi hay gặp:</em> trả lời “xoá Pod”.</p>
<p><strong>(Intern/fresher) “Pod Pending do đâu?”</strong> Mẫu: chưa xếp được node (không node nào còn đủ CPU/bộ nhớ chưa bị đăng ký để đáp ứng request; taint; selector; PVC), hoặc đã xếp nhưng còn kéo ảnh vì phase vẫn Pending. <em>Đào sâu:</em> node rảnh CPU sao vẫn Insufficient cpu? Vì scheduler cộng request, không nhìn mức dùng: node 4000m đã đăng ký 3700m thì chỉ còn 300m cho Pod mới, dù đang dùng thật rất ít (hình ở mục 7). <em>Lỗi hay gặp:</em> đi đọc log của Pod chưa chạy.</p>
<p><strong>(1–2 năm) “ImagePullBackOff trên cụm nhưng máy tôi kéo được.”</strong> Mẫu: node kéo ảnh, không phải máy tôi; kiểm imagePullSecrets đúng namespace, kiến trúc CPU, mạng của node. <em>Đào sâu:</em> vì sao tag <code>latest</code> làm ảnh nạp sẵn bị kéo lại? Vì mặc định là Always. <em>Lỗi hay gặp:</em> nghĩ kubectl dùng đăng nhập Docker trên laptop để node kéo.</p>
<p><strong>(3+ năm) “Phụ thuộc đã hồi phục mà dịch vụ vẫn chưa lên hết, vì sao?”</strong> Mẫu: back-off tới 300s; nên cho app tự thử lại kết nối thay vì thoát, và readiness báo chưa sẵn sàng. <em>Đào sâu:</em> vì sao không để liveness hỏi cơ sở dữ liệu? Vì sẽ giết hàng loạt Pod khoẻ. <em>Lỗi hay gặp:</em> đề xuất cron xoá Pod.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt trong thư mục <code>chay/k8s-9-1-go-loi/</code>, bốn manifest và namespace nằm trong thư mục con <code>k8s/</code>. Chạy lệnh từ thư mục cha của <code>chay/</code>.</p>
<p><code>k8s/00-namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-1</code></pre>
<p><code>k8s/pending.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: need-big-cpu, namespace: bai-9-1 }
spec:
  containers:
    - name: report
      image: busybox:1.36
      command: ["sleep", "3600"]
      resources:
        requests: { cpu: "64", memory: 128Mi }
---
apiVersion: v1
kind: Pod
metadata: { name: need-ssd-node, namespace: bai-9-1 }
spec:
  nodeSelector: { disk: ssd }
  containers:
    - name: search
      image: busybox:1.36
      command: ["sleep", "3600"]
      resources:
        requests: { cpu: 100m, memory: 64Mi }
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: upload-data, namespace: bai-9-1 }
spec:
  storageClassName: fast-disk
  accessModes: ["ReadWriteOnce"]
  resources:
    requests: { storage: 1Gi }
---
apiVersion: v1
kind: Pod
metadata: { name: need-missing-disk, namespace: bai-9-1 }
spec:
  containers:
    - name: upload
      image: busybox:1.36
      command: ["sleep", "3600"]
      volumeMounts: [{ name: data, mountPath: /data }]
  volumes:
    - name: data
      persistentVolumeClaim: { claimName: upload-data }</code></pre>
<p><code>k8s/image.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: bad-tag, namespace: bai-9-1 }
spec:
  containers:
    - name: web
      image: nginx:1.27-khong-ton-tai</code></pre>
<p><code>k8s/crash.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: no-redis, namespace: bai-9-1 }
spec:
  containers:
    - name: worker
      image: busybox:1.36
      command: ["sh", "-c", "echo 'FATAL: khong ket noi duoc Redis tai redis:6379'; exit 1"]
      terminationMessagePolicy: FallbackToLogsOnError
---
apiVersion: v1
kind: Pod
metadata: { name: wrong-entry, namespace: bai-9-1 }
spec:
  containers:
    - name: api
      image: node:22-alpine
      command: ["node", "/app/dist/server.js"]
---
apiVersion: v1
kind: Pod
metadata: { name: too-little-ram, namespace: bai-9-1 }
spec:
  containers:
    - name: thumbnail
      image: node:22-alpine
      command: ["node", "-e", "const a = []; setInterval(() =&gt; a.push(Buffer.alloc(8 * 1024 * 1024, 1)), 100)"]
      resources:
        requests: { memory: 32Mi }
        limits: { memory: 64Mi }</code></pre>
<p><code>k8s/config.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata: { name: missing-config, namespace: bai-9-1 }
spec:
  containers:
    - name: api
      image: busybox:1.36
      command: ["sleep", "3600"]
      envFrom:
        - configMapRef: { name: labflow-env }</code></pre>
<p><code>nodes.yaml</code></p>
<pre><code class="language-yaml"># Dữ liệu GIẢ ĐỊNH cho mô phỏng (không phải số đo từ cụm nào)
nodes:
  - name: control-plane
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: [{ key: node-role.kubernetes.io/control-plane, effect: NoSchedule }]
  - name: worker-1
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: []
  - name: worker-2
    allocatable: { cpu: "4", memory: 8Gi }
    labels: {}
    taints: []
storageClasses: [standard]</code></pre>
<p><code>samples.json</code></p>
<pre><code class="language-json">{ "items": [
  { "metadata": { "name": "need-big-cpu" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "False", "reason": "Unschedulable" }] } },
  { "metadata": { "name": "bad-tag" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "True" }],
    "containerStatuses": [{ "name": "web", "ready": false, "state": { "waiting": { "reason": "ImagePullBackOff" } } }] } },
  { "metadata": { "name": "no-redis" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "worker", "ready": false,
      "state": { "waiting": { "reason": "CrashLoopBackOff" } },
      "lastState": { "terminated": { "reason": "Error", "exitCode": 1 } } }] } },
  { "metadata": { "name": "too-little-ram" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "thumbnail", "ready": false,
      "state": { "waiting": { "reason": "CrashLoopBackOff" } },
      "lastState": { "terminated": { "reason": "OOMKilled", "exitCode": 137 } } }] } },
  { "metadata": { "name": "missing-config" }, "status": { "phase": "Pending",
    "containerStatuses": [{ "name": "api", "ready": false, "state": { "waiting": { "reason": "CreateContainerConfigError" } } }] } },
  { "metadata": { "name": "slow-api" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "api", "ready": false, "state": { "running": {} } }] } }
] }</code></pre>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = path.join(import.meta.dirname, 'k8s');
for (const file of fs.readdirSync(dir).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8'));
  console.log(file + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name).join(', '));
}

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const text = execFileSync('kubectl', ['create', 'secret', 'docker-registry', 'regcred', '-n', 'bai-9-1',
  '--docker-server=registry.example.com', '--docker-username=ci-bot',
  '--docker-password=mat-khau-gia', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
console.log('&#92;n--- kubectl create secret docker-registry ... --dry-run=client ---');
console.log(text.trim());
const data = yaml.load(text).data['.dockerconfigjson'];
console.log('&#92;n--- giải base64 trường .dockerconfigjson ---');
console.log(Buffer.from(data, 'base64').toString('utf8'));</code></pre>
<p><code>02-exit-codes.mjs</code> (cần <code>sh</code>: macOS, Linux, hoặc WSL trên Windows)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exit-'));
fs.writeFileSync(path.join(dir, 'start.sh'), '#!/bin/sh&#92;necho ok&#92;n', { mode: 0o644 });
const node = process.execPath;
const leak = 'const a = []; for (;;) a.push(new Array(10000).fill(Math.random()))';

const cases = [
  ['Thiếu tệp khởi động', node + ' server.js'],
  ['Lỗi không ai bắt', node + ' -e "throw new Error(&#92;'thieu DATABASE_URL&#92;')"'],
  ['Làm xong rồi thoát', node + ' -e "console.log(&#92;'xong&#92;')"'],
  ['Gõ sai tên lệnh', 'nodee server.js'],
  ['Tệp không có quyền chạy', './start.sh'],
  ['Hết heap của V8', node + ' --max-old-space-size=16 -e "' + leak + '"'],
  ['Nhận SIGTERM, không bắt', 'kill -TERM $$'],
  ['Nhận SIGKILL', 'kill -KILL $$'],
];

try {
  for (const [name, command] of cases) {
    const inner = spawnSync('sh', ['-c', 'sh -c "$1" &gt;/dev/null 2&gt;&amp;1; echo $?', 'sh', command],
      { cwd: dir, encoding: 'utf8', timeout: 15000 });
    console.log(name.padEnd(26) + 'mã thoát ' + inner.stdout.trim().split('&#92;n').pop());
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p><code>03-backoff.mjs</code></p>
<pre><code class="language-javascript">const args = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.split('=')));
const run = Number(args.run ?? 2);
const fixedAt = Number(args.fixedAt ?? 400);
const deleteAt = args.deleteAt === undefined ? null : Number(args.deleteAt);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/');
console.log('Mỗi lần chạy lỗi sống ' + run + 's; nguyên nhân được sửa ở t=' + fixedAt + 's' +
  (deleteAt === null ? '' : '; xoá Pod ở t=' + deleteAt + 's'));

let t = 0;
let restarts = 0;
let delay = 0;
let deleted = false;
while (t &lt; 3600) {
  if (t &gt;= fixedAt) {
    console.log('t=' + t + 's  chạy lần này thành công, RESTARTS=' + restarts);
    console.log('Người dùng chờ thêm ' + (t - fixedAt) + 's sau khi nguyên nhân đã hết');
    break;
  }
  const end = t + run;
  console.log('t=' + t + 's  chạy, chết ở t=' + end + 's, RESTARTS=' + restarts + ', chờ ' + delay + 's');
  const next = end + delay;
  if (deleteAt !== null &amp;&amp; !deleted &amp;&amp; deleteAt &gt;= end &amp;&amp; deleteAt &lt; next) {
    console.log('t=' + deleteAt + 's  xoá Pod: Pod MỚI, bộ đếm về 0');
    t = deleteAt; restarts = 0; delay = 0; deleted = true;
    continue;
  }
  t = next;
  restarts += 1;
  delay = delay === 0 ? 10 : Math.min(delay * 2, 300);
}</code></pre>
<p><code>04-triage.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const fromStdin = process.argv.includes('--stdin');
const input = JSON.parse(fs.readFileSync(fromStdin ? 0 : path.join(import.meta.dirname, 'samples.json'), 'utf8'));
const pods = input.items ?? [input];

function triage(pod) {
  const name = pod.metadata.name;
  const status = pod.status;
  const scheduled = (status.conditions ?? []).find((c) =&gt; c.type === 'PodScheduled');
  if (scheduled?.status === 'False') return ['Chưa có node', 'describe pod ' + name + ' → Events (FailedScheduling)'];

  const all = [...(status.initContainerStatuses ?? []), ...(status.containerStatuses ?? [])];
  for (const c of all) {
    const reason = c.state?.waiting?.reason;
    if (['ErrImagePull', 'ImagePullBackOff', 'InvalidImageName', 'ErrImageNeverPull'].includes(reason))
      return ['Không lấy được ảnh', 'describe pod ' + name + ' → Events (dòng Failed)'];
    if (reason === 'CreateContainerConfigError')
      return ['Thiếu cấu hình', 'describe pod ' + name + ' → tên ConfigMap/Secret/khoá bị thiếu'];
    if (reason === 'CrashLoopBackOff') {
      const last = c.lastState?.terminated ?? {};
      const hint = last.reason === 'OOMKilled' ? 'vượt limit bộ nhớ'
        : last.exitCode === 0 ? 'thoát 0: xem Events, loại trừ liveness trước' : 'app tự thoát hoặc bị giết';
      return ['Chạy rồi chết (' + last.reason + ' ' + last.exitCode + ': ' + hint + ')',
        'logs ' + name + ' -c ' + c.name + ' --previous'];
    }
    if (reason === 'ContainerCreating' || reason === 'PodInitializing')
      return ['Đang chuẩn bị (' + reason + ')', 'describe pod ' + name + ' → Events nếu đứng lâu'];
  }
  const dead = all.find((c) =&gt; c.state?.terminated &amp;&amp; c.state.terminated.exitCode !== 0);
  if (dead) return ['Vừa chết (' + dead.state.terminated.reason + ' ' + dead.state.terminated.exitCode + ')',
    'describe pod ' + name + ' rồi logs ' + name + ' -c ' + dead.name];
  if (all.some((c) =&gt; c.state?.running &amp;&amp; !c.ready))
    return ['Chạy nhưng chưa Ready', 'describe pod ' + name + ' → Events (Unhealthy)'];
  return ['Không thấy dấu hiệu lỗi ở trạng thái Pod', 'xem Service, EndpointSlice, log ứng dụng'];
}

console.log('BỘ PHÂN LOẠI của bài (không phải output kubectl)');
for (const pod of pods) {
  const [verdict, next] = triage(pod);
  console.log('&#92;n' + pod.metadata.name + ' | phase=' + pod.status.phase);
  console.log('  nhóm: ' + verdict);
  console.log('  xem tiếp: kubectl ' + next);
}</code></pre>
<p><code>05-scheduler.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const cluster = yaml.load(fs.readFileSync(path.join(here, 'nodes.yaml'), 'utf8'));
const file = process.argv[2] ?? path.join(here, 'k8s', 'pending.yaml');
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));

const cpu = (v = '0') =&gt; String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000;
const mem = (v = '0') =&gt; parseInt(v) * (String(v).endsWith('Gi') ? 1024 : 1);
const claims = new Map(docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim').map((d) =&gt; [d.metadata.name, d.spec]));

function reasons(pod, node) {
  const out = [];
  for (const taint of node.taints) {
    const ok = (pod.spec.tolerations ?? []).some((t) =&gt; (!t.key || t.key === taint.key) &amp;&amp;
      (!t.effect || t.effect === taint.effect) &amp;&amp; (t.operator === 'Exists' || t.value === taint.value));
    if (!ok) out.push('taint ' + taint.key);
  }
  for (const [k, v] of Object.entries(pod.spec.nodeSelector ?? {}))
    if (node.labels[k] !== v) out.push('thiếu nhãn ' + k + '=' + v);
  const requests = pod.spec.containers.map((c) =&gt; c.resources?.requests ?? {});
  const needCpu = requests.reduce((s, r) =&gt; s + cpu(r.cpu), 0);
  const needMem = requests.reduce((s, r) =&gt; s + mem(r.memory), 0);
  if (needCpu &gt; cpu(node.allocatable.cpu)) out.push('xin cpu ' + needCpu + 'm &gt; ' + cpu(node.allocatable.cpu) + 'm');
  if (needMem &gt; mem(node.allocatable.memory)) out.push('xin bộ nhớ ' + needMem + 'Mi &gt; ' + mem(node.allocatable.memory) + 'Mi');
  for (const volume of pod.spec.volumes ?? []) {
    const claim = volume.persistentVolumeClaim &amp;&amp; claims.get(volume.persistentVolumeClaim.claimName);
    if (claim &amp;&amp; !cluster.storageClasses.includes(claim.storageClassName))
      out.push('PVC chưa gắn được: không có StorageClass ' + claim.storageClassName);
  }
  return out;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — lọc node theo kubernetes.io/docs/concepts/scheduling-eviction/');
for (const pod of docs.filter((d) =&gt; d.kind === 'Pod')) {
  console.log('&#92;nPod ' + pod.metadata.name);
  const fit = [];
  for (const node of cluster.nodes) {
    const why = reasons(pod, node);
    if (why.length === 0) fit.push(node.name);
    console.log('  ' + node.name.padEnd(14) + (why.length ? 'loại: ' + why.join('; ') : 'đạt'));
  }
  console.log('  =&gt; ' + (fit.length ? 'xếp được lên: ' + fit.join(', ') : 'Pending'));
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>04-triage.mjs</code>. Trước khi đọc kết quả, tự đoán nhóm của từng Pod trong <code>samples.json</code>.</li>
<li>Gắn nhãn trong <code>nodes.yaml</code>: cho <code>worker-2</code> <code>labels: { disk: ssd }</code>, chạy lại <code>05-scheduler.mjs</code>.</li>
<li>Chạy <code>03-backoff.mjs fixedAt=100</code> và ghi số giây phải chờ thêm.</li>
<li>Nếu có cụm kind: làm mục 12, rồi viết một mục runbook cho một trong các Pod hỏng.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 Pod <code>need-ssd-node</code> ghi “xếp được lên: worker-2”; bước 3 bạn giải thích được con số bằng chuỗi chờ 0, 10, 20, 40, 80; mục runbook có đủ lệnh thu thập, cách giảm hại và các nhánh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pending (đang chờ)</span><span class="v">Pod đã được nhận nhưng chưa có container nào chạy; có thể chưa có node.</span></div>
<div class="kv"><span class="k">ImagePullBackOff (kéo ảnh hỏng, chờ thử lại)</span><span class="v">Node không lấy được ảnh; khoảng chờ tăng dần tới 300 giây.</span></div>
<div class="kv"><span class="k">CrashLoopBackOff (sập lặp, chờ lâu dần)</span><span class="v">Container cứ kết thúc; kubelet chờ rồi bật lại.</span></div>
<div class="kv"><span class="k">Last State (trạng thái lần trước)</span><span class="v">Lý do và mã thoát của lần chạy vừa chết.</span></div>
<div class="kv"><span class="k">event (sự kiện)</span><span class="v">Ghi chép việc cụm đã làm với đối tượng; mặc định giữ 1 giờ.</span></div>
<div class="kv"><span class="k">exit code (mã thoát)</span><span class="v">Số tiến trình để lại khi kết thúc; 0 là thành công.</span></div>
<div class="kv"><span class="k">taint / toleration (dấu cấm / giấy phép)</span><span class="v">Node đẩy Pod ra, trừ Pod có giấy phép tương ứng.</span></div>
<div class="kv"><span class="k">runbook (sổ tay xử lý)</span><span class="v">Các bước ghi sẵn cho một loại sự cố.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hỏi trước hết: Pod có node chưa, container đã chạy lần nào chưa.</li>
<li>Chưa chạy thì đọc Events; đã chạy rồi chết thì đọc Last State và <code>logs --previous</code>.</li>
<li>Pending là bộ lọc của scheduler không còn node; scheduler nhìn request, không nhìn mức dùng.</li>
<li>ImagePullBackOff: tên, tag, đăng nhập, kiến trúc, mạng của node.</li>
<li>CrashLoopBackOff là triệu chứng; chờ 10s tới 300s nên sửa xong vẫn có thể phải đợi.</li>
<li>Thu bằng chứng trước khi xoá Pod; vừa deploy thì quay lui trước.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Debug Pods</span><span class="lc-sub">Trang chính thức: Pod Pending, Waiting, và nơi bắt đầu tra.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Pod Lifecycle</span><span class="lc-sub">Phase, trạng thái container, luật back-off 10s tới 300s.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Images</span><span class="lc-sub">imagePullPolicy mặc định, ImagePullBackOff, registry riêng.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/determine-reason-pod-failure/" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">Kubernetes — Determine the Reason for Pod Failure</span><span class="lc-sub">Thông điệp kết thúc và FallbackToLogsOnError.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">📚</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục các câu chuyện sự cố do chính những người trong cuộc kể.</span></span></a>
</div>
`,
    },
    {
      title: "9.2 — Logs and metrics: Prometheus and Grafana|||9.2 — Log và chỉ số: Prometheus và Grafana",
      slug: "k8s-9-2-log-metrics",
      type: "LESSON",
      isFreePreview: true,
      description: "Log trong cụm sống được bao lâu, cài kube-prometheus-stack, để Prometheus tự tìm app bằng ServiceMonitor, dựng dashboard và cảnh báo bằng tệp.",
      content: `${SL('k8s-09-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Observing the cluster</span>
<h2>Pods come and go, so logs and metrics must be collected out of the Pod before you need them</h2>
<p class="lead">This lesson answers: where do logs live in a cluster, where do the numbers come from, and how does Prometheus find your app by itself? Afterwards you can install kube-prometheus-stack, declare a ServiceMonitor, build a dashboard and alerts as files, and work out why “there is no data”.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>: counters (only go up), gauges (go up and down), histograms (counts per range), the three RED numbers (rate, errors, duration), and labels with too many values blowing up memory. ↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Logs A–Z 15.2</a>: Loki is the log store, Alloy the agent (collector program), Grafana the user interface. This lesson does not repeat them; it covers what is specific to Kubernetes: <strong>automatic target discovery</strong> (ServiceMonitor), <strong>kube-state-metrics</strong>, <strong>metrics-server</strong> and the life of logs tied to Pods.</p></div>
<p>You need Node 22 or later, <code>npm install js-yaml@4</code>, <code>kubectl</code>, <code>helm</code>, and the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Every program and manifest this lesson calls is printed in full: in the sections below, or in “📦 Lesson files” near the end. <strong>Copy them to your machine before running the first command.</strong> Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">labels and selectors (1.4)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Services (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Helm (7.1)</a>.</p>

<h3>1. The shift logbook and the gauges on the wall</h3>
<p><strong>Analogy:</strong> you manage a restaurant chain. Each kitchen team keeps a <em>shift logbook</em>: “19:02 a pan caught fire”, “19:05 out of gas”. That is a <strong>log</strong> (a line per event). On the wall of the manager's office hang <em>gauges</em>: dishes served per minute, share of dishes sent back. That is a <strong>metric</strong> (a number measured again and again over time).</p>
<p>Gauges tell you <em>that something is wrong</em> and since when. The logbook tells you <em>what happened</em>. The hard part in Kubernetes: kitchen teams are replaced all the time. When a Pod is deleted, the logbook next to it goes too. So someone has to copy the numbers and the pages to head office <em>while the team is still there</em>.</p>
<p><strong>Real situation:</strong> your SWP391 group project is demoed at 9 a.m. and booking a room fails. You run <code>kubectl logs</code>, but the Deployment has just created new Pods, so the log of the failing Pod is gone. With no old numbers, all you can do is guess.</p>

<h3>2. Where you are in the cluster</h3>
<p>Numbers do not come from one place. There are four sources, each answering a different kind of question:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your app: /metrics</span><span class="lz-v">Only the app knows: how many requests, which route fails, how slow booking is.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet (with cAdvisor inside)</span><span class="lz-v">The agent on every node. Knows how much CPU and memory each container uses.</span></div>
<div class="lz-layer"><span class="lz-k">kube-state-metrics</span><span class="lz-v">Asks the API server and turns <em>object state</em> into numbers: replicas wanted, replicas ready, restart counts.</span></div>
<div class="lz-layer"><span class="lz-k">node-exporter</span><span class="lz-v">Runs on every node and measures the machine itself: disk, memory, CPU, network.</span></div>
</div>
<p>The components you already know take part like this. The <strong>API server</strong> keeps the ServiceMonitor in <strong>etcd</strong> (the cluster state store) and tells Prometheus which Pods exist. The <strong>kubelet</strong> provides container numbers and reads the log file when you call <code>kubectl logs</code>. Prometheus calls each Pod's own address, so <strong>kube-proxy</strong> does not spread scrapes for it. <strong>CoreDNS</strong> (the in-cluster name lookup) lets Grafana find Prometheus by Service name. The <strong>scheduler</strong> only places the monitoring Pods like any other Pod.</p>

<h3>3. Logs in a cluster: files on the node, and shorter than you think</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The app prints to stdout</span><span class="lz-d">stdout is the process's standard output, where console.log writes.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The runtime writes a file</span><span class="lz-d">The container runtime writes that line into a file on the node's disk.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kubelet rotates</span><span class="lz-d">Log rotation: when a file is full, start a new one and drop the oldest.</span></div>
<div class="lz-step"><span class="lz-k">Step 4a</span><span class="lz-t">kubectl logs</span><span class="lz-d">Goes through the API server to the kubelet and reads the latest file.</span></div>
<div class="lz-step"><span class="lz-k">Step 4b</span><span class="lz-t">An agent ships them</span><span class="lz-d">A DaemonSet (one Pod per node) reads the files and sends them to a log store outside the Pod.</span></div>
</div>
<p>According to the kubernetes.io logging architecture page, four facts decide what you can still read:</p>
<ul>
<li>By default <code>containerLogMaxSize</code> is 10Mi and <code>containerLogMaxFiles</code> is 5.</li>
<li><code>kubectl logs</code> returns only the contents of the <strong>latest file</strong>.</li>
<li>When a container restarts, by default the kubelet keeps <strong>one</strong> terminated container with its logs (read with <code>--previous</code>).</li>
<li>When a Pod is evicted from a node, its logs go with it.</li>
</ul>
<p>How long is ten mebibytes? It depends on the app. The calculation below reads the kubelet configuration in <code>kubelet-log.yaml</code> and uses the <em>assumptions</em> printed in the output (the program prints Vietnamese). Change them in <code>06-dung-luong.mjs</code> to match your app:</p>
<pre><code class="language-yaml">apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
containerLogMaxSize: 10Mi
containerLogMaxFiles: 5</code></pre>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/06-dung-luong.mjs</code></pre>
<div class="out">ƯỚC LƯỢNG (phép tính, không phải đo) — giả định ghi ở từng dòng

[LOG] 50 req/s x 300 byte = 15000 byte/s
  kubectl logs (tệp mới nhất, tối đa 10Mi): khoảng 12 phút gần nhất
  trên node (5 tệp x 10Mi): khoảng 58 phút
  một ngày app ghi ra: 1.3 GB

[METRIC] 50000 chuỗi, quét mỗi 30s = 1667 mẫu/s
  giả định 2 byte/mẫu; đĩa = chuỗi / chu kỳ quét x byte/mẫu x số giây giữ
  giữ  2 ngày: khoảng 0.6 GB đĩa
  giữ 10 ngày: khoảng 2.9 GB đĩa</div>
<p>Under those assumptions (50 requests per second, 300 bytes per line), <code>kubectl logs</code> only looks back a little over ten minutes. The <code>[METRIC]</code> part is used in section 10; you can recompute it with this formula: <strong>disk size = number of series ÷ scrape interval (seconds) × 2 bytes per sample (assumed) × seconds retained</strong>. In the output, “chuỗi” means series, “mẫu” samples and “giữ … ngày” keep … days. For 2 days: 50000 ÷ 30 × 2 × 172800 ≈ 576 million bytes, about 0.6 GB; for 10 days (864000 seconds) about 2.9 GB. Conclusion: <code>kubectl logs</code> is a magnifying glass for <em>right now</em>, not an archive. To search last night you need a log agent, and building that store is the Logs A–Z 15.2 lesson above.</p>
<div class="callout warn"><p>The app must log to stdout/stderr. If it writes to a file inside the container, neither <code>kubectl logs</code> nor a node-level agent sees anything.</p></div>

<h3>4. metrics-server is not Prometheus</h3>
<p>In <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a> you installed <strong>metrics-server</strong> for the HPA (the Pod autoscaler). These three names are often mixed up:</p>
<table><thead><tr><th>Component</th><th>What numbers</th><th>Keeps history</th><th>Who uses it</th></tr></thead><tbody>
<tr><td>metrics-server</td><td>Current CPU and memory of Pods and nodes</td><td>No, only the latest</td><td>HPA, <code>kubectl top</code></td></tr>
<tr><td>kube-state-metrics</td><td>Object state: replicas, restarts, waiting reasons</td><td>No, it only exposes numbers</td><td>Prometheus reads it</td></tr>
<tr><td>Prometheus</td><td>Everything it scrapes</td><td>Yes, up to the retention period</td><td>Dashboards, alerts</td></tr>
</tbody></table>
<p>The metrics-server README says it is meant only for autoscaling and should not feed a monitoring system. Installing kube-prometheus-stack does <strong>not</strong> replace metrics-server for a CPU-based HPA either.</p>

<h3>5. Run it for real: an app that exposes /metrics and writes logs</h3>
<p>Prometheus works by <strong>pulling</strong>: every interval it calls <code>GET /metrics</code> on the app, which is called a <em>scrape</em>. The app only has to show its current numbers. So that you can see that text format with your own eyes, this small LabFlow writes it by hand with <code>node:http</code>, no library. In a real project use <code>prom-client</code> as in Node.js 15.4.</p>
<pre><code class="language-javascript">// excerpt from app/server.mjs
function record(route, status, seconds) {
  const key = &#96;route="&#36;{route}",status="&#36;{status}"&#96;;
  total.set(key, (total.get(key) ?? 0) + 1);
  // … add to the route's histogram …
}
// route is a TEMPLATE: /rooms/:id, not /rooms/7
else if (/^&#92;/rooms&#92;/&#92;d+$/.test(url.pathname)) [route, status] = ['/rooms/:id', 200];</code></pre>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/02-app.mjs</code></pre>
<p>Real output, one run on the authoring machine (macOS arm64, Node 26.8.1); your <code>_sum</code> value will differ:</p>
<div class="out">--- GET /metrics (chỉ các dòng của /rooms/:id, /bookings, /report) ---
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/rooms/:id",status="200"} 20
labflow_http_requests_total{route="/bookings",status="200"} 8
labflow_http_requests_total{route="/bookings",status="500"} 2
labflow_http_requests_total{route="/report",status="200"} 1
# TYPE labflow_http_request_duration_seconds histogram
labflow_http_request_duration_seconds_bucket{route="/report",le="0.005"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.05"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.5"} 1
labflow_http_request_duration_seconds_bucket{route="/report",le="+Inf"} 1
labflow_http_request_duration_seconds_sum{route="/report"} 0.1019
labflow_http_request_duration_seconds_count{route="/report"} 1

--- stdout của app: 32 dòng, ba dòng cuối ---
{"level":"error","route":"/bookings","path":"/bookings","status":500}
{"level":"info","route":"/report","path":"/report","status":200}
{"level":"info","msg":"SIGTERM, closing"}
mã thoát: 0</div>
<p>Notice three things. Twenty different room ids create only <strong>one</strong> series, <code>/rooms/:id</code>. The <code>/report</code> request is delayed by about 100 milliseconds, so it only falls into the <code>le="0.5"</code> bucket and above (<code>le</code> means “less than or equal”). And the app prints <strong>one JSON line per request</strong> to stdout: the real path lives in the log, not in a metric label. On SIGTERM (the polite request to stop) it closes cleanly and exits with code 0 (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>).</p>

<h3>6. kube-prometheus-stack: the whole set in one Helm chart</h3>
<p>A <strong>Helm chart</strong> is a template dossier you fill in with values. <code>kube-prometheus-stack</code> is the prometheus-community chart that installs pieces you would otherwise assemble by hand:</p>
<table><thead><tr><th>Piece</th><th>Its job</th><th>In the restaurant chain</th></tr></thead><tbody>
<tr><td>Prometheus Operator</td><td>Operator (a program that does the operating for you): reads ServiceMonitor and PrometheusRule, then configures Prometheus</td><td>The secretary who keeps the inspection list up to date</td></tr>
<tr><td>Prometheus</td><td>Scrapes, stores time series, runs alert rules</td><td>The person who writes down the readings every so often</td></tr>
<tr><td>Alertmanager</td><td>Groups, silences and sends alerts</td><td>The switchboard that calls whoever is on duty</td></tr>
<tr><td>Grafana</td><td>Draws dashboards</td><td>The screen in the manager's office</td></tr>
<tr><td>kube-state-metrics, node-exporter</td><td>Two of the sources from section 2</td><td>The staff register and the utility meters</td></tr>
</tbody></table>
<p>The chart also ships ready-made rules and dashboards for the cluster. This lesson's values file changes only a few things to suit a laptop:</p>
<pre><code class="language-yaml">prometheus:
  prometheusSpec:
    retention: 2d
# kind: these components usually listen only on 127.0.0.1 inside the node, so turn them off to avoid false alarms
kubeControllerManager: { enabled: false }
kubeScheduler: { enabled: false }
kubeEtcd: { enabled: false }
kubeProxy: { enabled: false }</code></pre>
<pre><code class="language-bash">helm show chart oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack   # note the version number
helm install mon oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack &#92;
  -n monitoring --create-namespace -f chay/k8s-9-2-log-metrics/values-kind.yaml
kubectl -n monitoring get pods</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pods for the operator, Prometheus, Alertmanager, Grafana, kube-state-metrics, and one node-exporter per node; after a few minutes all Running and fully READY. If Docker has little RAM some Pods may stay Pending; read Events as in lesson 9.1. <strong>Done when:</strong> no Pod is Pending or in CrashLoopBackOff. At work, add <code>--version</code> with the number you noted so a later install does not silently change versions.</p></div>

<h3>7. Deploy LabFlow and declare a ServiceMonitor</h3>
<p>In this stack nobody edits the Prometheus configuration file by hand. You create a <strong>ServiceMonitor</strong> object (a slip saying “watch the Services with this label”). It is a CRD (a new object type the chart adds to the API); the operator reads it and does the configuration. The alert summaries and panel titles in these files are in Vietnamese on purpose.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-9-2
spec:
  replicas: 2
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - { name: http, containerPort: 3000 }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-9-2
  labels: { app: labflow-api }
spec:
  selector: { app: labflow-api }
  ports:
    - { name: http, port: 80, targetPort: http }</code></pre>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p>Note that the Service has <strong>its own labels</strong> in <code>metadata.labels</code>, and its port has the <strong>name</strong> <code>http</code>. The ServiceMonitor uses both. Target discovery is a chain of four links:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Prometheus → ServiceMonitor</div><div class="lz-nsub">By default the chart only picks up ServiceMonitors whose <code>release</code> label equals the release name (here <code>mon</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ServiceMonitor → namespace</div><div class="lz-nsub"><code>namespaceSelector</code> says in which namespace to look for Services.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ServiceMonitor → Service</div><div class="lz-nsub"><code>selector</code> matches the labels of the <em>Service</em>, not of the Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service → each Pod</div><div class="lz-nsub"><code>endpoints.port</code> is a port name. Every Pod behind the Service becomes a target.</div></div></div>
</div>
<p>Step by step. First generate the dashboard ConfigMap and read every manifest back. <code>01-sinh.mjs</code> reads <code>labflow-dashboard.json</code> and <em>creates</em> the file <code>k8s/labflow-dashboard.yaml</code>, so that file is not in the 📦 section:</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/01-sinh.mjs</code></pre>
<p>Real output (kubectl v1.34.1 on the authoring machine, client side only; that version is out of support, use a newer one):</p>
<div class="out">00-namespace.yaml: Namespace/bai-9-2
labflow-api.yaml: Deployment/labflow-api, Service/labflow-api
labflow-dashboard.yaml: ConfigMap/labflow-dashboard
load.yaml: Deployment/tao-tai
rules.yaml: PrometheusRule/labflow
servicemonitor.yaml: ServiceMonitor/labflow-api

nhãn của ConfigMap dashboard: {"grafana_dashboard":"1"}
dashboard "LabFlow API" có 4 ô:
  1. Request / giây theo route
  2. Tỉ lệ lỗi 5xx
  3. Độ trễ p95
  4. Bộ nhớ so với limit</div>
<p>Then let a simulation walk the four links. The first line of each run says it is a simulation and not real Kubernetes; ĐẠT means pass, HỎNG means broken, “mục tiêu” means targets. It reads exactly the two YAML files above and <strong>ignores</strong> real EndpointSlices, networking and RBAC.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs
node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/thieu-nhan.yaml
node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/sai-ten-cong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: servicemonitor.yaml
  1. ĐẠT  Prometheus chọn ServiceMonitor có nhãn release=mon
  2. ĐẠT  ServiceMonitor tìm Service trong namespace bai-9-2
  3. ĐẠT  selector khớp nhãn của Service (metadata.labels)
  4. ĐẠT  endpoints.port trùng TÊN một cổng của Service
=&gt; 2 mục tiêu (mỗi Pod một cái), quét /metrics mỗi 30s</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: thieu-nhan.yaml
  1. HỎNG Prometheus chọn ServiceMonitor có nhãn release=mon
       nhãn đang có: {}
=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: sai-ten-cong.yaml
  1. ĐẠT  Prometheus chọn ServiceMonitor có nhãn release=mon
  2. ĐẠT  ServiceMonitor tìm Service trong namespace bai-9-2
  3. ĐẠT  selector khớp nhãn của Service (metadata.labels)
  4. HỎNG endpoints.port trùng TÊN một cổng của Service
       đòi "web", Service có tên: http
=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — apply succeeds but Prometheus never sees the app.</strong> A ServiceMonitor with a wrong label, selector or port name is still valid YAML, so the API server accepts it silently. Avoid it: after applying, always open the Prometheus <em>Targets</em> page. No row at all means check the four links in order; a row that is DOWN means network, port, path or <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>.</p></div>
<p>On your cluster, deploy the app and everything in this lesson (the app code enters the cluster through a ConfigMap). <strong>Run <code>01-sinh.mjs</code> before <code>kubectl apply -f …/k8s/</code></strong>: without it the <code>k8s/</code> folder lacks the dashboard ConfigMap, the apply still succeeds, but Grafana has no “LabFlow API” dashboard.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/01-sinh.mjs      # generates k8s/labflow-dashboard.yaml
kubectl apply -f chay/k8s-9-2-log-metrics/k8s/00-namespace.yaml
kubectl -n bai-9-2 create configmap labflow-api-code --from-file=chay/k8s-9-2-log-metrics/app/server.mjs
kubectl apply -f chay/k8s-9-2-log-metrics/k8s/
kubectl -n bai-9-2 get pods
kubectl -n bai-9-2 logs -l app=labflow-api --tail=5 --prefix
kubectl -n monitoring port-forward svc/prometheus-operated 9090:9090</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> two <code>labflow-api</code> Pods and one <code>tao-tai</code> Pod (the load generator) Running; the logs are JSON lines, each prefixed with its Pod name. Open <code>http://localhost:9090/targets</code> and wait a minute or two. <strong>Done when:</strong> the <code>labflow-api</code> group has two targets in state UP.</p></div>

<h3>8. PromQL for the cluster: rate first, then sum</h3>
<p><strong>PromQL</strong> is the Prometheus query language. <code>rate(x[5m])</code> means “how much counter x grows per second, over the last 5 minutes”. On Kubernetes counters drop to 0 often, because Pods restart. <code>rate()</code> recognises that drop, <em>as long as</em> it still sees each series separately:</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/04-rate.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — cách xử lý counter reset theo prometheus.io/docs/prometheus/latest/querying/functions/
Bỏ qua phép ngoại suy ra hai đầu cửa sổ mà rate() thật có làm.

pod-a  9000  9300  9600  9900  10200  10500
pod-b  8000  8300  8600  150  450  750

ĐÚNG — rate() từng chuỗi, rồi sum():
  pod-a: tăng 1500 trong 150s = 10.0 req/s
  pod-b: tăng 1350 trong 150s = 9.0 req/s
  tổng = 19.0 req/s

SAI — sum() trước, rồi mới rate():
  chuỗi tổng: 17000  17600  18200  10050  10650  11250
  tổng tụt một lần ⇒ bị coi là reset ⇒ 83.0 req/s

Chỉ lấy "cuối trừ đầu" của pod-b: -48.3 req/s (số âm vô nghĩa)</div>
<p>“ĐÚNG” is the right order and “SAI” the wrong one. Summing first and then taking the rate turns one restart into a fake spike more than four times too high. So always write <code>sum(rate(…))</code>, never the reverse.</p>
<p>Queries worth knowing for whoever runs a cluster:</p>
<pre><code class="language-text"># Missing replicas (kube-state-metrics)
kube_deployment_spec_replicas - kube_deployment_status_replicas_available &gt; 0

# Restarts during the last 15 minutes
increase(kube_pod_container_status_restarts_total{namespace="bai-9-2"}[15m])

# Waiting because of CrashLoopBackOff / ImagePullBackOff
kube_pod_container_status_waiting_reason{reason=~"CrashLoopBackOff|ImagePullBackOff"} == 1

# The last death was caused by running out of memory
kube_pod_container_status_last_terminated_reason{reason="OOMKilled"} == 1

# CPU throttling: share of periods that were blocked, only with a CPU limit set
rate(container_cpu_cfs_throttled_periods_total{container!=""}[5m])
  / rate(container_cpu_cfs_periods_total{container!=""}[5m])

# Share of the node disk still free (node-exporter)
node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}</code></pre>
<p>(These queries are not run in this lesson — they need Prometheus on a cluster.) The kube-state-metrics documentation marks <code>last_terminated_reason</code> as experimental, so it may change later. Remember it describes the <em>most recent</em> death, not how many there were.</p>

<h3>9. A dashboard is a file in Git, not something you click together</h3>
<p>Grafana in this chart has a sidecar (a helper container running next to it) that looks for ConfigMaps labelled <code>grafana_dashboard: "1"</code> in all namespaces and loads the JSON inside. So dashboards are reviewed and rolled back like code. The file <code>k8s/labflow-dashboard.yaml</code> is what <code>01-sinh.mjs</code> generated with these two commands:</p>
<pre><code class="language-bash">kubectl create configmap labflow-dashboard -n monitoring &#92;
  --from-file=chay/k8s-9-2-log-metrics/labflow-dashboard.json --dry-run=client -o yaml &#92;
  | kubectl label --local -f - grafana_dashboard=1 -o yaml</code></pre>
<p>Four panels, read left to right, top to bottom. The first three panels (traffic, errors, latency) are symptoms users see; the memory panel helps find the cause:</p>
<table><thead><tr><th>Panel</th><th>Question</th><th>If it looks bad, next</th></tr></thead><tbody>
<tr><td>Requests per second by route</td><td>Are users still arriving?</td><td>Drops to 0: check Ingress, Service</td></tr>
<tr><td>5xx error ratio</td><td>Are users getting errors?</td><td>Read the logs of that route</td></tr>
<tr><td>p95 latency</td><td>Within how long do 95% of requests finish?</td><td>Look at the database, CPU throttling</td></tr>
<tr><td>Memory versus limit</td><td>About to be OOMKilled?</td><td>See <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">requests and limits</a></td></tr>
</tbody></table>
<p>Behind each panel is one PromQL query. These are the four expressions from <code>labflow-dashboard.json</code> (only line breaks added; not run against any Prometheus):</p>
<pre><code class="language-text"># Panel 1: requests per second, one line per route
sum by (route) (rate(labflow_http_requests_total{namespace="bai-9-2"}[5m]))

# Panel 2: share of all requests that returned 5xx
sum(rate(labflow_http_requests_total{namespace="bai-9-2",status=~"5.."}[5m]))
  / sum(rate(labflow_http_requests_total{namespace="bai-9-2"}[5m]))

# Panel 3: p95 latency, in seconds
histogram_quantile(0.95,
  sum by (le) (rate(labflow_http_request_duration_seconds_bucket{namespace="bai-9-2"}[5m])))

# Panel 4: memory in use divided by the limit, per Pod
sum by (pod) (container_memory_working_set_bytes{namespace="bai-9-2",container="api"})
  / sum by (pod) (kube_pod_container_resource_limits{namespace="bai-9-2",container="api",resource="memory"})</code></pre>
<p><strong><code>sum by (…)</code></strong> means “add the series together, but keep them apart by the labels in the brackets”. With two Pods, each counts the <code>/rooms</code> route on its own: <code>sum by (route)</code> adds the two Pods into one <code>/rooms</code> line, while other routes keep their own lines. <code>sum(…)</code> without <code>by</code> (panel 2) merges everything into one number, so the division is “all errors over all requests”. <code>status=~"5.."</code> filters with a regular expression: a code starting with 5 followed by any two characters. Panel 4 uses <code>sum by (pod)</code> on both sides so that each side is left with just the <code>pod</code> label, which lets Prometheus pair every Pod with that Pod's limit.</p>
<p><strong>p95</strong> (the 95th percentile) is the duration that 95% of requests stay within; the other 5% are slower. It shows the group of users who are having a slow time, which an average tends to hide. The app does not send the duration of each request; it only counts per range (the histogram of section 5), so Prometheus has to <em>estimate</em> p95 from those counters:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">…_bucket</span><span class="lz-d">Each Pod, route and le bound is a counter: how many requests finished within le seconds.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">rate(…[5m])</span><span class="lz-d">Take only the growth of the last 5 minutes, per second, series by series.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">sum by (le)</span><span class="lz-d">Merge all Pods and routes, but the le label must be kept.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">histogram_quantile(0.95, …)</span><span class="lz-d">Find the range holding the request at the 95% position, then interpolate inside it.</span></div>
</div>
<p>An example with made-up numbers: 100 requests in 5 minutes.</p>
<table><thead><tr><th>le (seconds)</th><th>Requests finished within le (cumulative)</th></tr></thead><tbody>
<tr><td>0.005</td><td>60</td></tr>
<tr><td>0.05</td><td>90</td></tr>
<tr><td>0.5</td><td>99</td></tr>
<tr><td>+Inf</td><td>100</td></tr>
</tbody></table>
<p>The 95th request comes after the 90 mark and before the 99 mark, so it is in the 0.05–0.5 second range. Prometheus treats the requests in that range as evenly spread: 0.05 + (0.5 − 0.05) × (95 − 90) ÷ (99 − 90) = <strong>0.3 seconds</strong>. Two consequences: the figure is an estimate, as coarse or fine as the bucket bounds; and if the 95th request falls in the <code>+Inf</code> range the result is just 0.5, the largest finite bound, even though the real time may be far longer. Drop <code>le</code> from <code>sum by</code> and <code>histogram_quantile</code> no longer knows the ranges and returns no result.</p>
<p>While there has been no 5xx error, the <code>status="500"</code> series does not exist yet, so the error panel shows “No data” rather than 0. The dashboard is not broken.</p>
<pre><code class="language-bash">kubectl -n monitoring get secret mon-grafana -o jsonpath="{.data.admin-password}" | base64 -d; echo
kubectl -n monitoring port-forward svc/mon-grafana 3000:80</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints the password of the <code>admin</code> account (if there is no Secret with that name, run <code>kubectl -n monitoring get secrets</code> to find it). Open <code>http://localhost:3000</code> and find the “LabFlow API” dashboard. <strong>Done when:</strong> the first panel shows lines for the routes <code>/rooms</code>, <code>/rooms/:id</code>, <code>/bookings</code>, <code>/report</code>.</p></div>
<p>To decide what belongs on a board and which graphs mislead, read <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1</a>.</p>

<h3>10. Alerts with PrometheusRule, and Prometheus's own disk</h3>
<p>A dashboard only helps when someone is looking. A <strong>PrometheusRule</strong> declares rules in YAML and also needs the label <code>release: mon</code>:</p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow
  namespace: monitoring
  labels:
    release: mon
spec:
  groups:
    - name: labflow.rules
      rules:
        - alert: LabFlowTiLeLoiCao
          expr: |
            sum(rate(labflow_http_requests_total{namespace="bai-9-2",status=~"5.."}[5m]))
              / sum(rate(labflow_http_requests_total{namespace="bai-9-2"}[5m])) &gt; 0.05
          for: 5m
          labels: { severity: critical }
          annotations:
            summary: "Hơn 5% request của LabFlow API trả 5xx"
        - alert: LabFlowKhoiDongLaiLienTuc
          expr: increase(kube_pod_container_status_restarts_total{namespace="bai-9-2"}[15m]) &gt; 2
          labels: { severity: warning }
          annotations:
            summary: "Container khởi động lại nhiều lần trong 15 phút"
        - alert: LabFlowKhongConBanNao
          expr: absent(up{namespace="bai-9-2",job="labflow-api"} == 1)
          for: 2m
          labels: { severity: critical }
          annotations:
            summary: "Prometheus không đo được bản LabFlow API nào"</code></pre>
<p><code>for: 5m</code> means the condition must stay true for 5 minutes. Meanwhile the alert is <em>pending</em>; only then is it <em>firing</em>. The simulation reads the first rule and an assumed timeline in <code>timeline.yaml</code>; it <strong>ignores</strong> computing <code>rate</code>, Alertmanager and <code>keep_firing_for</code>.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/05-canh-bao.mjs
node chay/k8s-9-2-log-metrics/05-canh-bao.mjs 0s</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
LabFlowTiLeLoiCao: ngưỡng &gt; 0.05, for 5m

t=  60s  tỉ lệ lỗi 0.20  inactive -&gt; pending
t= 180s  tỉ lệ lỗi 0.01  pending -&gt; inactive
t= 420s  tỉ lệ lỗi 0.30  inactive -&gt; pending
t= 720s  tỉ lệ lỗi 0.30  pending -&gt; firing
t=1020s  tỉ lệ lỗi 0.00  firing -&gt; inactive

Số lần chuyển sang firing: 1</div>
<p>Without <code>for</code>, a short blip wakes you up too:</p>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
LabFlowTiLeLoiCao: ngưỡng &gt; 0.05, for 0s

t=  60s  tỉ lệ lỗi 0.20  inactive -&gt; firing
t= 180s  tỉ lệ lỗi 0.01  firing -&gt; inactive
t= 420s  tỉ lệ lỗi 0.30  inactive -&gt; firing
t=1020s  tỉ lệ lỗi 0.00  firing -&gt; inactive

Số lần chuyển sang firing: 2</div>
<p>The third rule is <code>absent(up{…} == 1)</code>. <code>up</code> is a series Prometheus records for each target: 1 when the scrape worked, 0 when it failed. Read the expression from the inside out:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">up{…}</span><span class="lz-d">Take the up series of every LabFlow target, value 1 or 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">== 1</span><span class="lz-d">This is a filter: keep only series whose value is 1, drop those with up = 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">absent(…)</span><span class="lz-d">Returns 1 (alert) when no series is left after the filter; otherwise returns nothing.</span></div>
</div>
<p>So the rule fires in <strong>both</strong> cases: there is no target left, and there are targets but every one of them fails to scrape. Compare three ways of writing it with two replicas (the <code>{…}</code> part is left out for brevity):</p>
<table><thead><tr><th>Situation</th><th>up series</th><th><code>up == 0</code></th><th><code>absent(up)</code></th><th><code>absent(up == 1)</code></th></tr></thead><tbody>
<tr><td>Both replicas healthy</td><td>1, 1</td><td>silent</td><td>silent</td><td>silent</td></tr>
<tr><td>One replica fails to scrape</td><td>1, 0</td><td>fires</td><td>silent</td><td>silent (one is still measured)</td></tr>
<tr><td>Both fail to scrape, e.g. Pods crash-looping</td><td>0, 0</td><td>fires</td><td><strong>silent</strong></td><td>fires</td></tr>
<tr><td>No target left, e.g. scaled to 0</td><td>no series</td><td><strong>silent</strong></td><td>fires</td><td>fires</td></tr>
</tbody></table>
<p> For choosing thresholds and receivers read <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. The chart only gets alerts into Alertmanager; sending them to email or Slack needs more configuration.</p>
<p>Now the disk: according to the chart's <code>values.yaml</code> (read on 9 December 2026), Prometheus keeps data for <strong>10 days</strong>, scrapes every 30 seconds by default, and <code>storageSpec</code> is empty, meaning <strong>no persistent disk is requested</strong>. If the Prometheus Pod is recreated, history is lost. The Prometheus documentation also says local storage is not replicated. The calculation in section 3 gives a disk size under an <em>assumed</em> series count; in production declare <code>storageSpec</code> with a PVC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>) larger than that figure.</p>
<p>It goes in the values file you pass to Helm with <code>-f</code>. In this lesson's <code>values-kind.yaml</code>, add <code>storageSpec</code> <em>directly under the existing <code>prometheusSpec</code> block</em>; do not write a second <code>prometheus:</code> key:</p>
<pre><code class="language-yaml">prometheus:
  prometheusSpec:
    retention: 2d              # already in values-kind.yaml
    storageSpec:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 10Gi    # ask for 10Gi; size it from your own calculation, with headroom</code></pre>
<pre><code class="language-bash">helm upgrade mon oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack &#92;
  -n monitoring -f chay/k8s-9-2-log-metrics/values-kind.yaml
kubectl -n monitoring get pvc</code></pre>
<p><code>volumeClaimTemplate</code> is the mould used to create the PVC of the Prometheus Pod. <code>ReadWriteOnce</code> means the volume is mounted read-write by one node. With no <code>storageClassName</code> the cluster uses its default StorageClass.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a PVC with <code>prometheus</code> in its name in the <code>monitoring</code> namespace. Data written earlier to the temporary volume is not copied to the new one. When upgrading, add <code>--version</code> with the version you have installed. <strong>Done when:</strong> the PVC is <code>Bound</code>.</p></div>

<h3>11. Break it and watch the gauges</h3>
<pre><code class="language-bash"># window 1: send failing requests for about 8 minutes, then it stops by itself
kubectl -n bai-9-2 exec deploy/tao-tai -- sh -c 'for i in $(seq 480); do wget -q -O /dev/null "http://labflow-api/bookings?fail=1"; sleep 1; done'
# after window 1 has finished: turn the whole API off
kubectl -n bai-9-2 scale deploy/labflow-api --replicas=0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at <code>http://localhost:9090/alerts</code>, <code>LabFlowTiLeLoiCao</code> (high error ratio) goes Pending, then Firing after more than 5 minutes of injected errors (<code>wget</code> printing a 500 error is intended). After scaling to 0, <code>LabFlowKhongConBanNao</code> (no replica left) goes Pending, then Firing after more than 2 minutes. <strong>Done when:</strong> you have captured both alerts as Firing, then run <code>scale --replicas=2</code> and watched them clear.</p></div>
<pre><code class="language-bash">kubectl delete namespace bai-9-2
kubectl -n monitoring delete servicemonitor labflow-api
kubectl -n monitoring delete prometheusrule labflow
kubectl -n monitoring delete configmap labflow-dashboard
helm uninstall mon -n monitoring     # if you no longer need it</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the objects are deleted. The chart README says <code>helm uninstall</code> <strong>does not remove the CRDs</strong>; for a completely clean state delete the kind cluster. <strong>Done when:</strong> <code>kubectl get ns</code> no longer lists <code>bai-9-2</code>.</p></div>

<h3>12. “What if…?”</h3>
<ul>
<li><strong>What if the HPA says it cannot get CPU even though the whole stack is installed?</strong> metrics-server is missing (section 4).</li>
<li><strong>What if you add a <code>user_id</code> label for convenience?</strong> The series count explodes. On Kubernetes there is also the <code>pod</code> label, which changes on every deploy, so new series keep appearing. See <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>.</li>
<li><strong>What if the whole cluster goes down?</strong> Prometheus goes down with it and nobody is alerted. You need at least one check <em>from outside</em> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>). The Datadog incident of 8 March 2023 is a reminder: a systemd security update applied itself to many virtual machines and removed routes (network paths) managed by Cilium, so nodes lost connectivity across several regions. Datadog sells monitoring: a monitoring system is a system too, and it can break.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — “no alerts means everything is fine”.</strong> A lost target, a rule never loaded because the <code>release</code> label is missing, or no receiver configured: all three are as silent as a healthy system. Avoid it: check the <code>/rules</code> page, and now and then break something on purpose to see whether the bell reaches a human.</p></div>

<h3>13. The attacker's view</h3>
<ul>
<li><strong>Grafana or Prometheus open to the Internet.</strong> Outsiders can read route names, namespace names, error ratios and versions: a map for an attack. Use <code>port-forward</code> or put them behind login and VPN; never expose Prometheus through an unauthenticated Ingress.</li>
<li><strong>Secrets leaking into logs.</strong> Once logs are gathered in one store, a single accidentally printed token is visible to everyone allowed to read that store. Do not log the Authorization header or the body of login requests.</li>
<li><strong>A powerful agent.</strong> A log agent can read the logs of every Pod on its node, which makes it a valuable target. Grant only what it needs (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>) and pin the image version.</li>
</ul>

<h3>14. For cuongthai.com: does one VPS need this?</h3>
<p>cuongthai.com runs Docker Compose on one 6 GB VPS. Its post-deploy smoke test and disk-cleanup cron are two home-grown forms of “measure and act”. Compared with real incidents:</p>
<table><thead><tr><th>Real incident</th><th>What this lesson would show</th><th>What it does NOT do</th></tr></thead><tbody>
<tr><td>18 Aug 2026: backend restarting forever, API returned 502 for about seven minutes</td><td>A “restarting repeatedly” rule and <code>absent(up == 1)</code> would have the conditions to fire within that window</td><td>It does not stop a broken image; that is the job of the pre-push check and a rollout with probes</td></tr>
<tr><td>18 Aug 2026: <code>no space left on device</code>, disk down to 1.8 GB</td><td>An alert on node-exporter numbers warns before the disk is full</td><td>It does not clean the disk</td></tr>
<tr><td>2 Jul 2026: an old build without a route returned 404</td><td>The 404 ratio rises, if you measure it</td><td>The 5xx rule here does not catch 404; the smoke test is still needed</td></tr>
</tbody></table>
<p><strong>When it is not worth it yet:</strong> this stack is many processes, taking extra RAM and disk on the very machine that runs the product. With one VPS it is reasonable to start smaller: rotated logs, one check from outside, disk monitoring. node-exporter and Prometheus run under Compose without Kubernetes. ServiceMonitor and kube-state-metrics only make sense once you are on a cluster.</p>

<h3>15. How companies do it</h3>
<ul>
<li>A platform team runs the shared monitoring (self-hosted or bought). Application teams only submit ServiceMonitors, PrometheusRules and dashboard JSON to Git, reviewed like code.</li>
<li>Delivery goes through CI or GitOps with a pinned chart version; upgrade notes are read, because Helm 3 does not update CRDs on upgrade.</li>
<li>Every alert links to a runbook (a page of handling steps) and has a clear receiver.</li>
<li>Developers usually may view Grafana but not edit production rules or <code>exec</code> into production Pods.</li>
<li>Resource use is tracked per namespace to see which team is spending money.</li>
</ul>

<h3>16. What interviewers ask</h3>
<p><strong>Intern/fresher — “How do logs and metrics differ?”</strong> Sample: a log records individual events with detail; a metric is a number over time, cheap, used for graphs and alerts. Follow-up: “Why not put the user id in a metric label?” (each value is a new series). Common mistake: calling metrics just counted logs without mentioning cost.</p>
<p><strong>Fresher — “A Pod is deleted; where are its logs?”</strong> Sample: logs are files on the node tied to the Pod and disappear with it; you need a node-level agent shipping them elsewhere. Follow-up: “And if the container only restarted?” (the previous one remains, use <code>--previous</code>). Common mistake: believing <code>kubectl logs</code> keeps everything.</p>
<p><strong>1–2 years — “You created a ServiceMonitor but Prometheus does not scrape. What do you check?”</strong> Sample: the label Prometheus selects on, namespaceSelector, selector against Service labels, port name; only then network and NetworkPolicy. Follow-up: “Why is there no error?” (the object is valid, it just matches nothing). Common mistake: saying the selector matches Pod labels.</p>
<p><strong>3+ years — “How would you set up alerting for an API?”</strong> Sample: prefer symptoms users feel (errors, latency), use <code>for</code>, also catch loss of signal, and give every alert an action. Follow-up: “Who monitors the monitoring?” (an external check, a heartbeat signal). Common mistake: alerting on every CPU spike.</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>Put them in <code>chay/k8s-9-2-log-metrics/</code>, keeping the subfolders <code>app/</code>, <code>k8s/</code> and <code>hong/</code>. Run commands from the parent folder of <code>chay/</code>, and run <code>npm install js-yaml@4</code> there.</p>
<p>Five files are already printed in full above, copy them from there: <code>kubelet-log.yaml</code> (section 3), <code>values-kind.yaml</code> (section 6), <code>k8s/labflow-api.yaml</code> and <code>k8s/servicemonitor.yaml</code> (section 7), <code>k8s/rules.yaml</code> (section 10). The rest follow. You do not copy <code>k8s/labflow-dashboard.yaml</code>: <code>01-sinh.mjs</code> generates it, so <strong>run that script before <code>kubectl apply -f chay/k8s-9-2-log-metrics/k8s/</code></strong>. The strings these programs print are in Vietnamese.</p>
<p><code>01-sinh.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (args, input) =&gt; execFileSync('kubectl', args, { env, input, encoding: 'utf8' });

// Dashboard into a ConfigMap: generated by kubectl (client only), then labelled so Grafana picks it up
const cm = run(['create', 'configmap', 'labflow-dashboard', '-n', 'monitoring',
  '--from-file=' + path.join(here, 'labflow-dashboard.json'), '--dry-run=client', '-o', 'yaml']);
const labelled = run(['label', '--local', '-f', '-', 'grafana_dashboard=1', '-o', 'yaml'], cm);
fs.writeFileSync(path.join(here, 'k8s', 'labflow-dashboard.yaml'), labelled);

for (const file of fs.readdirSync(path.join(here, 'k8s')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(here, 'k8s', file), 'utf8'));
  console.log(file + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name).join(', '));
}
const made = yaml.load(labelled);
console.log('&#92;nnhãn của ConfigMap dashboard: ' + JSON.stringify(made.metadata.labels));
const board = JSON.parse(made.data['labflow-dashboard.json']);
console.log('dashboard "' + board.title + '" có ' + board.panels.length + ' ô:');
for (const p of board.panels) console.log('  ' + p.id + '. ' + p.title);</code></pre>
<p><code>02-app.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { spawn } from 'node:child_process';

const port = 19900;
const child = spawn(process.execPath, [path.join(import.meta.dirname, 'app', 'server.mjs')],
  { env: { ...process.env, PORT: String(port), EXIT_AFTER_MS: '15000' } });
let logs = '';
child.stdout.on('data', (d) =&gt; { logs += d; });
child.stderr.on('data', (d) =&gt; { logs += d; });
const get = async (p) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{p}&#96;)).text();

try {
  for (let i = 0; i &lt; 50; i++) {
    try { await get('/healthz'); break; } catch { await new Promise((r) =&gt; setTimeout(r, 100)); }
  }
  for (let id = 1; id &lt;= 20; id++) await get('/rooms/' + id);
  for (let i = 0; i &lt; 8; i++) await get('/bookings');
  for (let i = 0; i &lt; 2; i++) await get('/bookings?fail=1');
  await get('/report');
  console.log('--- GET /metrics (chỉ các dòng của /rooms/:id, /bookings, /report) ---');
  const text = await get('/metrics');
  console.log(text.split('&#92;n').filter((l) =&gt; l.startsWith('#') || l.startsWith('labflow_http_requests_total') || l.includes('route="/report"')).join('&#92;n').trim());
} finally {
  child.kill('SIGTERM');
}
child.on('close', (code) =&gt; {
  const lines = logs.trim().split('&#92;n');
  console.log('&#92;n--- stdout của app: ' + lines.length + ' dòng, ba dòng cuối ---');
  console.log(lines.slice(-3).join('&#92;n'));
  console.log('mã thoát: ' + code);
});</code></pre>
<p><code>03-tim-muc-tieu.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(here, f), 'utf8'));
const smFile = process.argv[2] ?? 'k8s/servicemonitor.yaml';
const [sm] = load(smFile);
const [deploy, svc] = load('k8s/labflow-api.yaml');
const release = 'mon'; // the release name used at helm install
const match = (sel, labels = {}) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev');
console.log('Tệp ServiceMonitor: ' + path.basename(smFile));
const steps = [
  ['Prometheus chọn ServiceMonitor có nhãn release=' + release,
    match({ release }, sm.metadata.labels), 'nhãn đang có: ' + JSON.stringify(sm.metadata.labels ?? {})],
  ['ServiceMonitor tìm Service trong namespace ' + svc.metadata.namespace,
    (sm.spec.namespaceSelector?.matchNames ?? [sm.metadata.namespace]).includes(svc.metadata.namespace),
    'đang tìm ở: ' + (sm.spec.namespaceSelector?.matchNames ?? [sm.metadata.namespace]).join(', ')],
  ['selector khớp nhãn của Service (metadata.labels)',
    match(sm.spec.selector.matchLabels, svc.metadata.labels),
    'đòi ' + JSON.stringify(sm.spec.selector.matchLabels) + ', Service có ' + JSON.stringify(svc.metadata.labels ?? {})],
  ['endpoints.port trùng TÊN một cổng của Service',
    svc.spec.ports.some((p) =&gt; p.name === sm.spec.endpoints[0].port),
    'đòi "' + sm.spec.endpoints[0].port + '", Service có tên: ' + svc.spec.ports.map((p) =&gt; p.name).join(', ')],
];
let ok = true;
for (const [i, [what, pass, why]] of steps.entries()) {
  console.log(&#96;  &#36;{i + 1}. &#36;{pass ? 'ĐẠT ' : 'HỎNG'} &#36;{what}&#96;);
  if (!pass) { console.log('       ' + why); ok = false; break; }
}
console.log(ok
  ? &#96;=&gt; &#36;{deploy.spec.replicas} mục tiêu (mỗi Pod một cái), quét &#36;{sm.spec.endpoints[0].path} mỗi &#36;{sm.spec.endpoints[0].interval}&#96;
  : '=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.');</code></pre>
<p><code>04-rate.mjs</code></p>
<pre><code class="language-javascript">console.log('MÔ PHỎNG (không phải Prometheus thật) — cách xử lý counter reset theo prometheus.io/docs/prometheus/latest/querying/functions/');
console.log('Bỏ qua phép ngoại suy ra hai đầu cửa sổ mà rate() thật có làm.&#92;n');

const step = 30; // seconds between two scrapes
// Counter value read at each scrape. pod-b restarts between the 3rd and the 4th.
const pods = {
  'pod-a': [9000, 9300, 9600, 9900, 10200, 10500],
  'pod-b': [8000, 8300, 8600, 150, 450, 750],
};
const increase = (xs) =&gt; xs.slice(1).reduce((sum, x, i) =&gt; sum + (x &gt;= xs[i] ? x - xs[i] : x), 0);
const window = step * (pods['pod-a'].length - 1);

for (const [name, xs] of Object.entries(pods)) console.log(name.padEnd(6), xs.join('  '));
let right = 0;
console.log('&#92;nĐÚNG — rate() từng chuỗi, rồi sum():');
for (const [name, xs] of Object.entries(pods)) {
  const r = increase(xs) / window;
  right += r;
  console.log(&#96;  &#36;{name}: tăng &#36;{increase(xs)} trong &#36;{window}s = &#36;{r.toFixed(1)} req/s&#96;);
}
console.log(&#96;  tổng = &#36;{right.toFixed(1)} req/s&#96;);
const summed = pods['pod-a'].map((x, i) =&gt; x + pods['pod-b'][i]);
console.log('&#92;nSAI — sum() trước, rồi mới rate():');
console.log('  chuỗi tổng:', summed.join('  '));
console.log(&#96;  tổng tụt một lần ⇒ bị coi là reset ⇒ &#36;{(increase(summed) / window).toFixed(1)} req/s&#96;);
console.log(&#96;&#92;nChỉ lấy "cuối trừ đầu" của pod-b: &#36;{((pods['pod-b'].at(-1) - pods['pod-b'][0]) / window).toFixed(1)} req/s (số âm vô nghĩa)&#96;);</code></pre>
<p><code>05-canh-bao.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
const rule = read('k8s/rules.yaml').spec.groups[0].rules[0];
const phases = read('timeline.yaml');
const threshold = Number(rule.expr.trim().match(/&gt; ([&#92;d.]+)$/)[1]);
const forArg = process.argv[2] ?? rule.for;
const forSec = parseInt(forArg, 10) * (forArg.endsWith('m') ? 60 : 1);
const every = 30; // assumption: rules are evaluated every 30 seconds

console.log('MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/');
console.log(&#96;&#36;{rule.alert}: ngưỡng &gt; &#36;{threshold}, for &#36;{forArg}&#92;n&#96;);
let since = null;
let state = 'inactive';
let fired = 0;
for (let t = 0; t &lt;= 1200; t += every) {
  const ratio = phases.findLast((p) =&gt; t &gt;= p.from).ratio;
  let next = 'inactive';
  if (ratio &gt; threshold) {
    since ??= t;
    next = t - since &gt;= forSec ? 'firing' : 'pending';
  } else since = null;
  if (next !== state) {
    console.log(&#96;t=&#36;{String(t).padStart(4)}s  tỉ lệ lỗi &#36;{ratio.toFixed(2)}  &#36;{state} -&gt; &#36;{next}&#96;);
    if (next === 'firing') fired++;
    state = next;
  }
}
console.log(&#96;&#92;nSố lần chuyển sang firing: &#36;{fired}&#96;);</code></pre>
<p><code>06-dung-luong.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'kubelet-log.yaml'), 'utf8'));
const maxMi = parseInt(cfg.containerLogMaxSize, 10);
const files = cfg.containerLogMaxFiles;

console.log('ƯỚC LƯỢNG (phép tính, không phải đo) — giả định ghi ở từng dòng');
const rps = 50, bytes = 300; // assumption: 50 requests/second, one 300-byte log line each
const perSec = rps * bytes;
const mins = (mi) =&gt; (mi * 1024 * 1024) / perSec / 60;
console.log(&#96;&#92;n[LOG] &#36;{rps} req/s x &#36;{bytes} byte = &#36;{perSec} byte/s&#96;);
console.log(&#96;  kubectl logs (tệp mới nhất, tối đa &#36;{maxMi}Mi): khoảng &#36;{mins(maxMi).toFixed(0)} phút gần nhất&#96;);
console.log(&#96;  trên node (&#36;{files} tệp x &#36;{maxMi}Mi): khoảng &#36;{mins(maxMi * files).toFixed(0)} phút&#96;);
console.log(&#96;  một ngày app ghi ra: &#36;{((perSec * 86400) / 1e9).toFixed(1)} GB&#96;);

const series = 50000, interval = 30, perSample = 2, days = 10; // assumed series count; 2 bytes/sample is the upper end of the 1–2 byte range
const samples = series / interval;
console.log(&#96;&#92;n[METRIC] &#36;{series} chuỗi, quét mỗi &#36;{interval}s = &#36;{samples.toFixed(0)} mẫu/s&#96;);
console.log(&#96;  giả định &#36;{perSample} byte/mẫu; đĩa = chuỗi / chu kỳ quét x byte/mẫu x số giây giữ&#96;);
for (const d of [2, days]) console.log(&#96;  giữ &#36;{String(d).padStart(2)} ngày: khoảng &#36;{((samples * perSample * d * 86400) / 1e9).toFixed(1)} GB đĩa&#96;);</code></pre>
<p><code>app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const buckets = [0.005, 0.05, 0.5];
const total = new Map();
const hist = new Map();

function record(route, status, seconds) {
  const key = &#96;route="&#36;{route}",status="&#36;{status}"&#96;;
  total.set(key, (total.get(key) ?? 0) + 1);
  const h = hist.get(route) ?? { counts: buckets.map(() =&gt; 0), sum: 0, count: 0 };
  buckets.forEach((le, i) =&gt; { if (seconds &lt;= le) h.counts[i]++; });
  h.sum += seconds;
  h.count++;
  hist.set(route, h);
}

function metrics() {
  const out = ['# TYPE labflow_http_requests_total counter'];
  for (const [k, v] of total) out.push(&#96;labflow_http_requests_total{&#36;{k}} &#36;{v}&#96;);
  out.push('# TYPE labflow_http_request_duration_seconds histogram');
  for (const [route, h] of hist) {
    const name = 'labflow_http_request_duration_seconds';
    buckets.forEach((le, i) =&gt; out.push(&#96;&#36;{name}_bucket{route="&#36;{route}",le="&#36;{le}"} &#36;{h.counts[i]}&#96;));
    out.push(&#96;&#36;{name}_bucket{route="&#36;{route}",le="+Inf"} &#36;{h.count}&#96;);
    out.push(&#96;&#36;{name}_sum{route="&#36;{route}"} &#36;{h.sum.toFixed(4)}&#96;);
    out.push(&#96;&#36;{name}_count{route="&#36;{route}"} &#36;{h.count}&#96;);
  }
  return out.join('&#92;n') + '&#92;n';
}

const server = http.createServer((req, res) =&gt; {
  const start = process.hrtime.bigint();
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz' || url.pathname === '/readyz') return res.end('ok&#92;n');
  if (url.pathname === '/metrics') {
    res.setHeader('content-type', 'text/plain; version=0.0.4');
    return res.end(metrics());
  }
  let route = 'other';
  let status = 404;
  let delay = 0;
  if (url.pathname === '/rooms') [route, status] = ['/rooms', 200];
  else if (/^&#92;/rooms&#92;/&#92;d+$/.test(url.pathname)) [route, status] = ['/rooms/:id', 200];
  else if (url.pathname === '/report') [route, status, delay] = ['/report', 200, 100];
  else if (url.pathname === '/bookings') [route, status] = ['/bookings', url.searchParams.has('fail') ? 500 : 200];
  res.on('finish', () =&gt; {
    const seconds = Number(process.hrtime.bigint() - start) / 1e9;
    record(route, status, seconds);
    console.log(JSON.stringify({ level: status &gt;= 500 ? 'error' : 'info', route, path: url.pathname, status }));
  });
  setTimeout(() =&gt; { res.statusCode = status; res.end(&#96;&#36;{status}&#92;n&#96;); }, delay);
});

server.listen(port);
process.on('SIGTERM', () =&gt; {
  console.log(JSON.stringify({ level: 'info', msg: 'SIGTERM, closing' }));
  server.close(() =&gt; process.exit(0));
  server.closeIdleConnections();
});
if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(1), Number(process.env.EXIT_AFTER_MS)).unref();</code></pre>
<p><code>k8s/00-namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-2</code></pre>
<p><code>k8s/load.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: bai-9-2
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              while true; do
                for p in /rooms /rooms/7 /bookings /report; do
                  wget -q -O /dev/null "http://labflow-api$p"
                done
                sleep 1
              done
          resources:
            requests: { cpu: 10m, memory: 16Mi }
            limits: { memory: 32Mi }</code></pre>
<p><code>labflow-dashboard.json</code></p>
<pre><code class="language-json">{
 "uid": "labflow-9-2",
 "title": "LabFlow API",
 "schemaVersion": 39,
 "time": {
  "from": "now-1h",
  "to": "now"
 },
 "panels": [
  {
   "id": 1,
   "type": "timeseries",
   "title": "Request / giây theo route",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 0,
    "y": 0
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum by (route) (rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;"}[5m]))",
     "legendFormat": "{{route}}"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "reqps"
    },
    "overrides": []
   }
  },
  {
   "id": 2,
   "type": "timeseries",
   "title": "Tỉ lệ lỗi 5xx",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 12,
    "y": 0
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum(rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;",status=~&#92;"5..&#92;"}[5m])) / sum(rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;"}[5m]))"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "percentunit"
    },
    "overrides": []
   }
  },
  {
   "id": 3,
   "type": "timeseries",
   "title": "Độ trễ p95",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 0,
    "y": 8
   },
   "targets": [
    {
     "refId": "A",
     "expr": "histogram_quantile(0.95, sum by (le) (rate(labflow_http_request_duration_seconds_bucket{namespace=&#92;"bai-9-2&#92;"}[5m])))"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "s"
    },
    "overrides": []
   }
  },
  {
   "id": 4,
   "type": "timeseries",
   "title": "Bộ nhớ so với limit",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 12,
    "y": 8
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum by (pod) (container_memory_working_set_bytes{namespace=&#92;"bai-9-2&#92;",container=&#92;"api&#92;"}) / sum by (pod) (kube_pod_container_resource_limits{namespace=&#92;"bai-9-2&#92;",container=&#92;"api&#92;",resource=&#92;"memory&#92;"})",
     "legendFormat": "{{pod}}"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "percentunit"
    },
    "overrides": []
   }
  }
 ]
}</code></pre>
<p><code>timeline.yaml</code></p>
<pre><code class="language-yaml"># error ratio the expression would measure, by second
- { from: 0, ratio: 0.00 }
- { from: 60, ratio: 0.20 }    # short blip
- { from: 180, ratio: 0.01 }
- { from: 420, ratio: 0.30 }   # real incident
- { from: 1020, ratio: 0.00 }  # rolled back</code></pre>
<p><code>hong/thieu-nhan.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring

spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p><code>hong/sai-selector.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p><code>hong/sai-ten-cong.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: web
      path: /metrics
      interval: 30s</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy all files as described in 📦. Run <code>node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/sai-selector.yaml</code>, find the broken link, fix that file and rerun until it reports 2 targets.</li>
<li>Change <code>replicas</code> to 3 in <code>k8s/labflow-api.yaml</code> and run <code>03-tim-muc-tieu.mjs</code> to see the target count.</li>
<li>Change <code>from: 180</code> to <code>from: 390</code> in <code>timeline.yaml</code>, predict how often the alert fires, then run <code>05-canh-bao.mjs</code>.</li>
<li>With a kind cluster: do sections 6, 7, 9 and 11.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>=&gt; 2 mục tiêu</code>; step 2 prints <code>=&gt; 3 mục tiêu</code>; step 3 prints <code>Số lần chuyển sang firing: 2</code>; on the cluster two targets are UP.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scrape</span><span class="v">Prometheus calls /metrics at an interval.</span></div>
<div class="kv"><span class="k">ServiceMonitor</span><span class="v">An object declaring which Services to scrape.</span></div>
<div class="kv"><span class="k">PrometheusRule</span><span class="v">An object holding alert expressions and waiting times.</span></div>
<div class="kv"><span class="k">kube-state-metrics</span><span class="v">Turns object state from the API into metrics.</span></div>
<div class="kv"><span class="k">metrics-server</span><span class="v">Serves the HPA and kubectl top; keeps no history.</span></div>
<div class="kv"><span class="k">Log rotation</span><span class="v">When a file is full, start a new one and drop the oldest.</span></div>
<div class="kv"><span class="k">CRD</span><span class="v">A way to add a new object type to the cluster API.</span></div>
<div class="kv"><span class="k">Dashboard</span><span class="v">A set of graphs answering a few specific questions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Logs are files on the node, short-lived and lost with the Pod; to keep them, ship them out.</li>
<li>metrics-server serves autoscaling, Prometheus keeps history, kube-state-metrics describes object state.</li>
<li>No target? Check four links: release label, namespace, selector on the Service, port name.</li>
<li>Always <code>rate()</code> first and <code>sum()</code> afterwards, because restarting Pods reset counters.</li>
<li>Dashboards and alerts are files in Git; a lost signal must raise an alert too.</li>
<li>By default the chart does not keep data on a persistent disk, and in-cluster monitoring needs an eye outside.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/logging/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Logging Architecture</span><span class="lc-sub">Log rotation, the limits of kubectl logs, node-level agents.</span></span>
</a>
<a class="link-card" href="https://github.com/prometheus-community/helm-charts/tree/main/charts/kube-prometheus-stack" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">kube-prometheus-stack chart</span><span class="lc-sub">Install, uninstall, CRDs and how Prometheus selects ServiceMonitors.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Alerting rules</span><span class="lc-sub">for, pending, firing, keep_firing_for.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kube-state-metrics" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">kube-state-metrics</span><span class="lc-sub">The list of object-state metrics.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">metrics-server</span><span class="lc-sub">Intended use and installation.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Datadog — 8 March 2023 incident</span><span class="lc-sub">The official write-up of the multi-region connectivity loss.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Quan sát cụm</span>
<h2>Pod thì sinh ra rồi mất đi, nên log và chỉ số phải được gom ra khỏi Pod trước khi bạn cần tới</h2>
<p class="lead">Bài này trả lời: trong cụm, log nằm ở đâu, số liệu từ đâu ra, và làm sao Prometheus tự tìm thấy app của bạn. Học xong, bạn cài được kube-prometheus-stack, khai một ServiceMonitor, dựng dashboard và cảnh báo bằng tệp, và tìm ra vì sao “không thấy số nào”.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-4-metrics-prometheus">Node.js 15.4</a>: counter (bộ đếm chỉ tăng), gauge (đồng hồ lên xuống), histogram (đếm theo khoảng), ba số RED (tốc độ, lỗi, thời lượng), và nhãn có quá nhiều giá trị làm nổ bộ nhớ. ↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-15-2-loki-grafana">Log A–Z 15.2</a>: Loki là kho log, Alloy là agent (chương trình thu gom), Grafana là giao diện. Bài này không dạy lại, chỉ đi vào phần riêng của Kubernetes: <strong>tìm mục tiêu tự động</strong> (ServiceMonitor), <strong>kube-state-metrics</strong>, <strong>metrics-server</strong> và vòng đời log theo Pod.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, <code>helm</code>, và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Mọi chương trình và manifest bài này gọi tới đều được in nguyên văn: trong các mục bên dưới, hoặc ở mục “📦 Tệp của bài” gần cuối. <strong>Chép chúng về máy trước khi chạy lệnh đầu tiên.</strong> Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">label và selector (1.4)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Service (3.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">Helm (7.1)</a>.</p>

<h3>1. Sổ nhật ký ca và đồng hồ trên tường</h3>
<p><strong>Liên tưởng:</strong> bạn quản lý một chuỗi quán ăn. Mỗi tổ bếp có một <em>sổ nhật ký ca</em>: “19:02 cháy một chảo”, “19:05 hết gas”. Đó là <strong>log</strong> (dòng ghi lại từng sự kiện). Trên tường phòng quản lý có <em>các đồng hồ đo</em>: số món ra mỗi phút, tỉ lệ món bị trả lại. Đó là <strong>metric</strong> (chỉ số: con số đo lặp lại theo thời gian).</p>
<p>Đồng hồ cho biết <em>có chuyện</em> và từ lúc nào. Sổ cho biết <em>chuyện gì</em>. Điểm khó của Kubernetes: tổ bếp bị thay liên tục. Pod bị xoá thì cuốn sổ nằm cạnh nó cũng đi theo. Vì vậy phải có người chép số và chép sổ về trụ sở <em>trong lúc tổ bếp còn đó</em>.</p>
<p><strong>Tình huống thật:</strong> đồ án nhóm SWP391 demo lúc 9 giờ, thầy cô bấm đặt phòng thì lỗi. Bạn chạy <code>kubectl logs</code>, nhưng Deployment vừa tạo Pod mới nên log của Pod gây lỗi không còn. Không có số liệu cũ, bạn chỉ còn cách đoán.</p>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Số liệu không đến từ một chỗ. Có bốn nguồn, mỗi nguồn trả lời một loại câu hỏi:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">App của bạn: /metrics</span><span class="lz-v">Chỉ app mới biết: bao nhiêu request, route nào lỗi, đặt phòng chậm bao lâu.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet (có cAdvisor bên trong)</span><span class="lz-v">Tác nhân trên mỗi node. Biết mỗi container đang ăn bao nhiêu CPU, bộ nhớ.</span></div>
<div class="lz-layer"><span class="lz-k">kube-state-metrics</span><span class="lz-v">Hỏi API server rồi đổi <em>trạng thái đối tượng</em> thành số: muốn mấy bản, đang sẵn sàng mấy, khởi động lại mấy lần.</span></div>
<div class="lz-layer"><span class="lz-k">node-exporter</span><span class="lz-v">Chạy trên mỗi node, đo chính cái máy: đĩa, bộ nhớ, CPU, mạng.</span></div>
</div>
<p>Các thành phần đã học tham gia thế này. <strong>API server</strong> giữ ServiceMonitor trong <strong>etcd</strong> (kho trạng thái của cụm) và cho Prometheus biết Pod nào đang tồn tại. <strong>kubelet</strong> vừa cung cấp số của container, vừa đọc tệp log khi bạn gọi <code>kubectl logs</code>. Prometheus gọi thẳng vào địa chỉ của từng Pod, nên <strong>kube-proxy</strong> không chia lượt quét hộ. <strong>CoreDNS</strong> (máy tra tên trong cụm) giúp Grafana tìm ra Prometheus theo tên Service. <strong>Scheduler</strong> chỉ xếp chỗ cho các Pod giám sát như mọi Pod khác.</p>

<h3>3. Log trong cụm: tệp trên node, và nó ngắn hơn bạn tưởng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App in ra stdout</span><span class="lz-d">stdout là đường ra chuẩn của tiến trình, nơi console.log ghi vào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Runtime ghi thành tệp</span><span class="lz-d">Trình chạy container ghi dòng đó vào một tệp trên đĩa của node.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kubelet xoay vòng</span><span class="lz-d">Xoay vòng log: tệp đầy thì mở tệp mới, bỏ tệp cũ nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4a</span><span class="lz-t">kubectl logs</span><span class="lz-d">Đi qua API server tới kubelet, đọc tệp mới nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4b</span><span class="lz-t">Agent gom về kho</span><span class="lz-d">DaemonSet (mỗi node một Pod) đọc các tệp và gửi về kho log ngoài Pod.</span></div>
</div>
<p>Theo trang kiến trúc log của kubernetes.io, bốn điều sau quyết định bạn còn đọc được gì:</p>
<ul>
<li>Mặc định <code>containerLogMaxSize</code> là 10Mi và <code>containerLogMaxFiles</code> là 5.</li>
<li><code>kubectl logs</code> chỉ trả nội dung <strong>tệp mới nhất</strong>.</li>
<li>Container khởi động lại thì mặc định kubelet giữ <strong>một</strong> container đã chết cùng log của nó (đọc bằng <code>--previous</code>).</li>
<li>Pod bị đuổi khỏi node (evicted) thì log đi theo nó.</li>
</ul>
<p>Mười mebibyte là bao lâu? Phụ thuộc app. Phép tính sau đọc cấu hình kubelet trong <code>kubelet-log.yaml</code> và dùng <em>giả định</em> in ngay trong output. Hãy đổi giả định trong <code>06-dung-luong.mjs</code> cho giống app của bạn:</p>
<pre><code class="language-yaml">apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
containerLogMaxSize: 10Mi
containerLogMaxFiles: 5</code></pre>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/06-dung-luong.mjs</code></pre>
<div class="out">ƯỚC LƯỢNG (phép tính, không phải đo) — giả định ghi ở từng dòng

[LOG] 50 req/s x 300 byte = 15000 byte/s
  kubectl logs (tệp mới nhất, tối đa 10Mi): khoảng 12 phút gần nhất
  trên node (5 tệp x 10Mi): khoảng 58 phút
  một ngày app ghi ra: 1.3 GB

[METRIC] 50000 chuỗi, quét mỗi 30s = 1667 mẫu/s
  giả định 2 byte/mẫu; đĩa = chuỗi / chu kỳ quét x byte/mẫu x số giây giữ
  giữ  2 ngày: khoảng 0.6 GB đĩa
  giữ 10 ngày: khoảng 2.9 GB đĩa</div>
<p>Với giả định đó, <code>kubectl logs</code> chỉ nhìn lại được hơn mười phút. Phần <code>[METRIC]</code> sẽ dùng ở mục 10; bạn tự tính lại được bằng công thức: <strong>dung lượng đĩa = số chuỗi ÷ chu kỳ quét (giây) × 2 byte/mẫu (giả định) × số giây giữ</strong>. Với 2 ngày: 50000 ÷ 30 × 2 × 172800 ≈ 576 triệu byte, tức khoảng 0.6 GB; với 10 ngày (864000 giây) là khoảng 2.9 GB. Kết luận: <code>kubectl logs</code> là kính lúp cho <em>lúc này</em>, không phải kho lưu. Muốn tìm lại chuyện đêm qua thì cần agent gom log, và dựng kho đó là bài Log A–Z 15.2 ở trên.</p>
<div class="callout warn"><p>App phải in log ra stdout/stderr. Nếu app tự ghi vào tệp trong container, <code>kubectl logs</code> và agent mức node đều không thấy gì.</p></div>

<h3>4. metrics-server không phải Prometheus</h3>
<p>Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a> bạn đã cài <strong>metrics-server</strong> cho HPA (bộ tự co giãn số Pod). Ba cái tên này hay bị trộn:</p>
<table><thead><tr><th>Thành phần</th><th>Cho số gì</th><th>Giữ lịch sử</th><th>Ai dùng</th></tr></thead><tbody>
<tr><td>metrics-server</td><td>CPU, bộ nhớ hiện tại của Pod và node</td><td>Không, chỉ số gần nhất</td><td>HPA, <code>kubectl top</code></td></tr>
<tr><td>kube-state-metrics</td><td>Trạng thái đối tượng: replicas, restart, lý do chờ</td><td>Không, nó chỉ trưng số</td><td>Prometheus đọc</td></tr>
<tr><td>Prometheus</td><td>Mọi thứ nó quét được</td><td>Có, theo hạn giữ</td><td>Dashboard, cảnh báo</td></tr>
</tbody></table>
<p>README của metrics-server viết rõ nó chỉ dành cho việc tự co giãn, đừng dùng làm nguồn cho hệ giám sát. Cài kube-prometheus-stack cũng <strong>không</strong> thay được metrics-server cho HPA theo CPU.</p>

<h3>5. Chạy thật: một app phơi /metrics và ghi log</h3>
<p>Prometheus làm việc theo kiểu <strong>kéo</strong> (pull): cứ mỗi chu kỳ, nó tự gọi <code>GET /metrics</code> vào app, gọi là <em>scrape</em> (quét). App chỉ việc trưng số hiện có. Để thấy tận mắt định dạng chữ đó, bản LabFlow mini sau tự viết bằng <code>node:http</code>, không cần thư viện. Ở dự án thật, dùng <code>prom-client</code> như bài Node.js 15.4.</p>
<pre><code class="language-javascript">// trích app/server.mjs
function record(route, status, seconds) {
  const key = &#96;route="&#36;{route}",status="&#36;{status}"&#96;;
  total.set(key, (total.get(key) ?? 0) + 1);
  // … cộng vào histogram của route …
}
// route là MẪU: /rooms/:id, không phải /rooms/7
else if (/^&#92;/rooms&#92;/&#92;d+$/.test(url.pathname)) [route, status] = ['/rooms/:id', 200];</code></pre>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/02-app.mjs</code></pre>
<p>Output thật, một lần chạy trên máy soạn (macOS arm64, Node 26.8.1); con số <code>_sum</code> trên máy bạn sẽ khác:</p>
<div class="out">--- GET /metrics (chỉ các dòng của /rooms/:id, /bookings, /report) ---
# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/rooms/:id",status="200"} 20
labflow_http_requests_total{route="/bookings",status="200"} 8
labflow_http_requests_total{route="/bookings",status="500"} 2
labflow_http_requests_total{route="/report",status="200"} 1
# TYPE labflow_http_request_duration_seconds histogram
labflow_http_request_duration_seconds_bucket{route="/report",le="0.005"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.05"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.5"} 1
labflow_http_request_duration_seconds_bucket{route="/report",le="+Inf"} 1
labflow_http_request_duration_seconds_sum{route="/report"} 0.1019
labflow_http_request_duration_seconds_count{route="/report"} 1

--- stdout của app: 32 dòng, ba dòng cuối ---
{"level":"error","route":"/bookings","path":"/bookings","status":500}
{"level":"info","route":"/report","path":"/report","status":200}
{"level":"info","msg":"SIGTERM, closing"}
mã thoát: 0</div>
<p>Đọc ba điều. Hai mươi id phòng khác nhau chỉ tạo <strong>một</strong> chuỗi <code>/rooms/:id</code>. Request <code>/report</code> bị làm chậm khoảng 100 mili giây nên chỉ rơi vào khoảng <code>le="0.5"</code> trở lên (<code>le</code> nghĩa là “nhỏ hơn hoặc bằng”). Và app in <strong>mỗi request một dòng JSON</strong> ra stdout: đường dẫn thật nằm trong log, không nằm trong nhãn metric. Khi nhận SIGTERM (tín hiệu xin tắt), nó đóng êm và thoát mã 0 (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>).</p>

<h3>6. kube-prometheus-stack: cả bộ trong một Helm chart</h3>
<p><strong>Helm chart</strong> là bộ hồ sơ mẫu điền thông số. <code>kube-prometheus-stack</code> là chart của cộng đồng prometheus-community, cài sẵn nhiều mảnh vốn phải ráp tay:</p>
<table><thead><tr><th>Mảnh</th><th>Việc của nó</th><th>Liên tưởng ở chuỗi quán</th></tr></thead><tbody>
<tr><td>Prometheus Operator</td><td>Operator (chương trình tự vận hành hộ): đọc ServiceMonitor, PrometheusRule rồi cấu hình Prometheus</td><td>Thư ký cập nhật danh sách nơi phải đi kiểm</td></tr>
<tr><td>Prometheus</td><td>Quét, lưu chuỗi thời gian, chạy luật cảnh báo</td><td>Người đi ghi số theo giờ</td></tr>
<tr><td>Alertmanager</td><td>Gom, tắt tiếng, gửi cảnh báo đi</td><td>Tổng đài gọi người trực</td></tr>
<tr><td>Grafana</td><td>Vẽ dashboard (bảng theo dõi)</td><td>Màn hình ở phòng quản lý</td></tr>
<tr><td>kube-state-metrics, node-exporter</td><td>Hai nguồn số ở mục 2</td><td>Sổ nhân sự và đồng hồ điện nước</td></tr>
</tbody></table>
<p>Chart còn đưa kèm các luật và dashboard có sẵn cho cụm. Tệp giá trị của bài chỉ đổi vài thứ cho hợp laptop:</p>
<pre><code class="language-yaml">prometheus:
  prometheusSpec:
    retention: 2d
# kind: các thành phần này thường chỉ nghe ở 127.0.0.1 trong node, nên tắt cho đỡ báo giả
kubeControllerManager: { enabled: false }
kubeScheduler: { enabled: false }
kubeEtcd: { enabled: false }
kubeProxy: { enabled: false }</code></pre>
<pre><code class="language-bash">helm show chart oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack   # ghi lại số version
helm install mon oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack &#92;
  -n monitoring --create-namespace -f chay/k8s-9-2-log-metrics/values-kind.yaml
kubectl -n monitoring get pods</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod của operator, Prometheus, Alertmanager, Grafana, kube-state-metrics, và một node-exporter trên mỗi node; sau vài phút đều Running và đủ READY. Máy ít RAM cho Docker thì có Pod đứng Pending, đọc Events như bài 9.1. <strong>Đạt khi:</strong> không còn Pod nào Pending hay CrashLoopBackOff. Ở công ty, thêm <code>--version</code> bằng số vừa ghi để lần cài sau không tự đổi bản.</p></div>

<h3>7. Triển khai LabFlow và khai ServiceMonitor</h3>
<p>Không ai sửa tệp cấu hình Prometheus bằng tay trong bộ này. Bạn tạo một đối tượng <strong>ServiceMonitor</strong> (phiếu “hãy theo dõi các Service có nhãn này”). Đó là CRD (loại đối tượng mới do chart thêm vào API), operator đọc nó và cấu hình hộ.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-9-2
spec:
  replicas: 2
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          ports:
            - { name: http, containerPort: 3000 }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          volumeMounts:
            - { name: code, mountPath: /app }
      volumes:
        - name: code
          configMap: { name: labflow-api-code }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-9-2
  labels: { app: labflow-api }
spec:
  selector: { app: labflow-api }
  ports:
    - { name: http, port: 80, targetPort: http }</code></pre>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p>Để ý: Service có <strong>nhãn riêng</strong> ở <code>metadata.labels</code>, và cổng có <strong>tên</strong> <code>http</code>. ServiceMonitor dùng cả hai. Chuỗi tìm mục tiêu có bốn mắt xích:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Prometheus → ServiceMonitor</div><div class="lz-nsub">Mặc định chart chỉ nhặt ServiceMonitor mang nhãn <code>release</code> trùng tên release (ở đây <code>mon</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ServiceMonitor → namespace</div><div class="lz-nsub"><code>namespaceSelector</code> nói đi tìm Service ở namespace nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ServiceMonitor → Service</div><div class="lz-nsub"><code>selector</code> khớp nhãn của <em>Service</em>, không phải nhãn của Pod.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Service → từng Pod</div><div class="lz-nsub"><code>endpoints.port</code> là tên cổng. Mỗi Pod đứng sau Service thành một target (mục tiêu quét).</div></div></div>
</div>
<p>Chạy thử từng bước. Trước hết sinh ConfigMap dashboard và đọc lại mọi manifest. <code>01-sinh.mjs</code> đọc <code>labflow-dashboard.json</code> rồi <em>tạo ra</em> tệp <code>k8s/labflow-dashboard.yaml</code>, nên tệp này không có trong mục 📦:</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/01-sinh.mjs</code></pre>
<p>Output thật (kubectl v1.34.1 trên máy soạn chỉ chạy phía client; bản này đã hết hỗ trợ, bạn dùng bản mới hơn):</p>
<div class="out">00-namespace.yaml: Namespace/bai-9-2
labflow-api.yaml: Deployment/labflow-api, Service/labflow-api
labflow-dashboard.yaml: ConfigMap/labflow-dashboard
load.yaml: Deployment/tao-tai
rules.yaml: PrometheusRule/labflow
servicemonitor.yaml: ServiceMonitor/labflow-api

nhãn của ConfigMap dashboard: {"grafana_dashboard":"1"}
dashboard "LabFlow API" có 4 ô:
  1. Request / giây theo route
  2. Tỉ lệ lỗi 5xx
  3. Độ trễ p95
  4. Bộ nhớ so với limit</div>
<p>Rồi để mô phỏng đi qua bốn mắt xích. Nó đọc đúng hai tệp YAML ở trên, và <strong>bỏ qua</strong> EndpointSlice thật, mạng, quyền RBAC.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs
node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/thieu-nhan.yaml
node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/sai-ten-cong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: servicemonitor.yaml
  1. ĐẠT  Prometheus chọn ServiceMonitor có nhãn release=mon
  2. ĐẠT  ServiceMonitor tìm Service trong namespace bai-9-2
  3. ĐẠT  selector khớp nhãn của Service (metadata.labels)
  4. ĐẠT  endpoints.port trùng TÊN một cổng của Service
=&gt; 2 mục tiêu (mỗi Pod một cái), quét /metrics mỗi 30s</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: thieu-nhan.yaml
  1. HỎNG Prometheus chọn ServiceMonitor có nhãn release=mon
       nhãn đang có: {}
=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev
Tệp ServiceMonitor: sai-ten-cong.yaml
  1. ĐẠT  Prometheus chọn ServiceMonitor có nhãn release=mon
  2. ĐẠT  ServiceMonitor tìm Service trong namespace bai-9-2
  3. ĐẠT  selector khớp nhãn của Service (metadata.labels)
  4. HỎNG endpoints.port trùng TÊN một cổng của Service
       đòi "web", Service có tên: http
=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — apply thành công nhưng Prometheus không thấy app.</strong> ServiceMonitor sai nhãn, sai selector hay sai tên cổng vẫn là YAML hợp lệ, nên API server nhận và không báo gì. Cách tránh: sau khi apply, luôn mở trang <em>Targets</em> của Prometheus. Không có dòng nào thì kiểm lần lượt bốn mắt xích; có dòng nhưng DOWN thì vấn đề là mạng, cổng, đường dẫn, hoặc <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">NetworkPolicy</a>.</p></div>
<p>Trên cụm của bạn, đưa app và mọi thứ của bài lên (mã app đi vào cụm qua ConfigMap). <strong>Phải chạy <code>01-sinh.mjs</code> trước lệnh <code>kubectl apply -f …/k8s/</code></strong>: chưa chạy thì thư mục <code>k8s/</code> thiếu ConfigMap dashboard, lệnh apply vẫn thành công nhưng Grafana không có dashboard “LabFlow API”.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/01-sinh.mjs      # sinh k8s/labflow-dashboard.yaml
kubectl apply -f chay/k8s-9-2-log-metrics/k8s/00-namespace.yaml
kubectl -n bai-9-2 create configmap labflow-api-code --from-file=chay/k8s-9-2-log-metrics/app/server.mjs
kubectl apply -f chay/k8s-9-2-log-metrics/k8s/
kubectl -n bai-9-2 get pods
kubectl -n bai-9-2 logs -l app=labflow-api --tail=5 --prefix
kubectl -n monitoring port-forward svc/prometheus-operated 9090:9090</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai Pod <code>labflow-api</code> và một Pod <code>tao-tai</code> Running; log là các dòng JSON, mỗi dòng có tên Pod đứng trước. Mở <code>http://localhost:9090/targets</code> và chờ một, hai phút. <strong>Đạt khi:</strong> nhóm của <code>labflow-api</code> có hai target ở trạng thái UP.</p></div>

<h3>8. PromQL cho cụm: rate trước, sum sau</h3>
<p><strong>PromQL</strong> là ngôn ngữ truy vấn của Prometheus. <code>rate(x[5m])</code> nghĩa là “mỗi giây bộ đếm x tăng bao nhiêu, tính trên 5 phút gần nhất”. Trên Kubernetes bộ đếm về 0 thường xuyên, vì Pod khởi động lại. <code>rate()</code> nhận ra lần tụt đó, <em>miễn là</em> nó còn nhìn thấy từng chuỗi riêng:</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/04-rate.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — cách xử lý counter reset theo prometheus.io/docs/prometheus/latest/querying/functions/
Bỏ qua phép ngoại suy ra hai đầu cửa sổ mà rate() thật có làm.

pod-a  9000  9300  9600  9900  10200  10500
pod-b  8000  8300  8600  150  450  750

ĐÚNG — rate() từng chuỗi, rồi sum():
  pod-a: tăng 1500 trong 150s = 10.0 req/s
  pod-b: tăng 1350 trong 150s = 9.0 req/s
  tổng = 19.0 req/s

SAI — sum() trước, rồi mới rate():
  chuỗi tổng: 17000  17600  18200  10050  10650  11250
  tổng tụt một lần ⇒ bị coi là reset ⇒ 83.0 req/s

Chỉ lấy "cuối trừ đầu" của pod-b: -48.3 req/s (số âm vô nghĩa)</div>
<p>Cộng trước rồi mới tính tốc độ biến một lần khởi động lại thành đỉnh giả hơn bốn lần. Vì vậy luôn viết <code>sum(rate(…))</code>, không viết ngược lại.</p>
<p>Bộ truy vấn đáng thuộc cho người vận hành cụm:</p>
<pre><code class="language-text"># Bản sao đang thiếu (kube-state-metrics)
kube_deployment_spec_replicas - kube_deployment_status_replicas_available &gt; 0

# Khởi động lại trong 15 phút qua
increase(kube_pod_container_status_restarts_total{namespace="bai-9-2"}[15m])

# Đang chờ vì CrashLoopBackOff / ImagePullBackOff
kube_pod_container_status_waiting_reason{reason=~"CrashLoopBackOff|ImagePullBackOff"} == 1

# Lần chết gần nhất là do hết bộ nhớ
kube_pod_container_status_last_terminated_reason{reason="OOMKilled"} == 1

# CPU bị bóp (throttle): tỉ lệ chu kỳ bị chặn, chỉ có khi container đặt limit CPU
rate(container_cpu_cfs_throttled_periods_total{container!=""}[5m])
  / rate(container_cpu_cfs_periods_total{container!=""}[5m])

# Đĩa của node còn lại bao nhiêu phần (node-exporter)
node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}</code></pre>
<p>(Các truy vấn này không chạy trong bài — cần Prometheus trên cụm.) <code>last_terminated_reason</code> được tài liệu kube-state-metrics đánh dấu thử nghiệm (experimental), nên có thể đổi ở bản sau. Nhớ rằng nó nói về lần chết <em>gần nhất</em>, không phải số lần.</p>

<h3>9. Dashboard là tệp trong Git, không phải thứ bấm chuột</h3>
<p>Grafana trong chart có một sidecar (container phụ chạy cạnh) đi tìm ConfigMap mang nhãn <code>grafana_dashboard: "1"</code> ở mọi namespace, rồi nạp JSON bên trong. Tức là dashboard được review và quay lui như mã. Tệp <code>k8s/labflow-dashboard.yaml</code> chính là thứ <code>01-sinh.mjs</code> đã sinh bằng hai lệnh này:</p>
<pre><code class="language-bash">kubectl create configmap labflow-dashboard -n monitoring &#92;
  --from-file=chay/k8s-9-2-log-metrics/labflow-dashboard.json --dry-run=client -o yaml &#92;
  | kubectl label --local -f - grafana_dashboard=1 -o yaml</code></pre>
<p>Bốn ô, đọc từ trái sang phải, từ trên xuống. Ba ô đầu (lưu lượng, lỗi, độ trễ) là triệu chứng người dùng thấy; ô bộ nhớ giúp tìm nguyên nhân:</p>
<table><thead><tr><th>Ô</th><th>Câu hỏi</th><th>Thấy xấu thì làm gì tiếp</th></tr></thead><tbody>
<tr><td>Request / giây theo route</td><td>Khách còn tới không?</td><td>Tụt về 0: kiểm Ingress, Service</td></tr>
<tr><td>Tỉ lệ lỗi 5xx</td><td>Khách có bị lỗi không?</td><td>Đọc log của route đó</td></tr>
<tr><td>Độ trễ p95</td><td>95% request xong trong bao lâu?</td><td>Xem CSDL, CPU bị bóp</td></tr>
<tr><td>Bộ nhớ so với limit</td><td>Sắp bị OOMKilled chưa?</td><td>Xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">request và limit</a></td></tr>
</tbody></table>
<p>Đằng sau mỗi ô là một câu PromQL. Đây là bốn biểu thức lấy từ <code>labflow-dashboard.json</code> (chỉ xuống dòng cho dễ đọc; chưa chạy trên Prometheus nào):</p>
<pre><code class="language-text"># Ô 1: request mỗi giây, một đường cho mỗi route
sum by (route) (rate(labflow_http_requests_total{namespace="bai-9-2"}[5m]))

# Ô 2: phần request trả 5xx trên tổng request
sum(rate(labflow_http_requests_total{namespace="bai-9-2",status=~"5.."}[5m]))
  / sum(rate(labflow_http_requests_total{namespace="bai-9-2"}[5m]))

# Ô 3: độ trễ p95, tính bằng giây
histogram_quantile(0.95,
  sum by (le) (rate(labflow_http_request_duration_seconds_bucket{namespace="bai-9-2"}[5m])))

# Ô 4: bộ nhớ đang dùng chia cho limit, theo từng Pod
sum by (pod) (container_memory_working_set_bytes{namespace="bai-9-2",container="api"})
  / sum by (pod) (kube_pod_container_resource_limits{namespace="bai-9-2",container="api",resource="memory"})</code></pre>
<p><strong><code>sum by (…)</code></strong> nghĩa là “cộng các chuỗi lại, nhưng giữ riêng theo nhãn trong ngoặc”. Có hai Pod, mỗi Pod đếm riêng route <code>/rooms</code>: <code>sum by (route)</code> cộng hai Pod thành một đường <code>/rooms</code>, các route khác vẫn là đường riêng. <code>sum(…)</code> không có <code>by</code> (ô 2) gộp tất cả thành một số, nên phép chia là “mọi lỗi chia mọi request”. <code>status=~"5.."</code> là lọc bằng biểu thức chính quy: mã bắt đầu bằng 5, theo sau hai ký tự bất kỳ. Ô 4 dùng <code>sum by (pod)</code> ở cả tử và mẫu để hai vế còn đúng một nhãn <code>pod</code>, nhờ đó Prometheus ghép được Pod nào với limit của Pod đó.</p>
<p><strong>p95</strong> (phân vị 95) là mức thời gian mà 95% request nhanh hơn hoặc bằng, 5% còn lại chậm hơn. Nó cho thấy nhóm khách bị chậm, thứ mà số trung bình hay che mất. App không gửi thời gian của từng request; nó chỉ đếm theo khoảng (histogram ở mục 5), nên Prometheus phải <em>ước lượng</em> p95 từ các bộ đếm đó:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">…_bucket</span><span class="lz-d">Mỗi Pod, route, ngưỡng le là một bộ đếm: bao nhiêu request xong trong tối đa le giây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">rate(…[5m])</span><span class="lz-d">Chỉ lấy phần tăng của 5 phút gần nhất, tính theo giây, riêng từng chuỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">sum by (le)</span><span class="lz-d">Gộp mọi Pod và route, nhưng bắt buộc giữ nhãn le.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">histogram_quantile(0.95, …)</span><span class="lz-d">Tìm khoảng chứa request ở vị trí 95%, rồi nội suy trong khoảng đó.</span></div>
</div>
<p>Ví dụ bằng số tự đặt: trong 5 phút có 100 request.</p>
<table><thead><tr><th>le (giây)</th><th>Số request xong trong tối đa le (cộng dồn)</th></tr></thead><tbody>
<tr><td>0.005</td><td>60</td></tr>
<tr><td>0.05</td><td>90</td></tr>
<tr><td>0.5</td><td>99</td></tr>
<tr><td>+Inf</td><td>100</td></tr>
</tbody></table>
<p>Request thứ 95 nằm sau mốc 90 và trước mốc 99, tức trong khoảng 0.05–0.5 giây. Prometheus coi các request trong khoảng này rải đều: 0.05 + (0.5 − 0.05) × (95 − 90) ÷ (99 − 90) = <strong>0.3 giây</strong>. Hai hệ quả: con số này là ước lượng, thô hay mịn là do cách chia ngưỡng; và nếu request thứ 95 rơi vào khoảng <code>+Inf</code> thì kết quả chỉ là 0.5, ngưỡng hữu hạn lớn nhất, dù thật ra có thể chậm hơn nhiều. Bỏ <code>le</code> khỏi <code>sum by</code> thì <code>histogram_quantile</code> không còn biết các khoảng và không trả kết quả.</p>
<p>Chưa có lỗi 5xx nào thì chuỗi <code>status="500"</code> chưa tồn tại, nên ô lỗi hiện “No data” chứ không phải 0. Đừng tưởng dashboard hỏng.</p>
<pre><code class="language-bash">kubectl -n monitoring get secret mon-grafana -o jsonpath="{.data.admin-password}" | base64 -d; echo
kubectl -n monitoring port-forward svc/mon-grafana 3000:80</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in mật khẩu của tài khoản <code>admin</code> (không thấy Secret tên đó thì chạy <code>kubectl -n monitoring get secrets</code> để tìm). Mở <code>http://localhost:3000</code>, tìm dashboard “LabFlow API”. <strong>Đạt khi:</strong> ô “Request / giây theo route” có đường của các route <code>/rooms</code>, <code>/rooms/:id</code>, <code>/bookings</code>, <code>/report</code>.</p></div>
<p>Muốn biết nên đưa gì lên bảng và đồ thị nào dễ gây hiểu lầm, đọc thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-10-1-danh-cho-ai">Observability 10.1</a>.</p>

<h3>10. Cảnh báo bằng PrometheusRule, và đĩa của chính Prometheus</h3>
<p>Dashboard chỉ có ích khi có người nhìn. <strong>PrometheusRule</strong> là luật cũng khai bằng YAML, cũng cần nhãn <code>release: mon</code>:</p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow
  namespace: monitoring
  labels:
    release: mon
spec:
  groups:
    - name: labflow.rules
      rules:
        - alert: LabFlowTiLeLoiCao
          expr: |
            sum(rate(labflow_http_requests_total{namespace="bai-9-2",status=~"5.."}[5m]))
              / sum(rate(labflow_http_requests_total{namespace="bai-9-2"}[5m])) &gt; 0.05
          for: 5m
          labels: { severity: critical }
          annotations:
            summary: "Hơn 5% request của LabFlow API trả 5xx"
        - alert: LabFlowKhoiDongLaiLienTuc
          expr: increase(kube_pod_container_status_restarts_total{namespace="bai-9-2"}[15m]) &gt; 2
          labels: { severity: warning }
          annotations:
            summary: "Container khởi động lại nhiều lần trong 15 phút"
        - alert: LabFlowKhongConBanNao
          expr: absent(up{namespace="bai-9-2",job="labflow-api"} == 1)
          for: 2m
          labels: { severity: critical }
          annotations:
            summary: "Prometheus không đo được bản LabFlow API nào"</code></pre>
<p><code>for: 5m</code> nghĩa là điều kiện phải đúng liên tục 5 phút. Trong lúc chờ, cảnh báo ở trạng thái <em>pending</em> (treo); đủ giờ mới <em>firing</em> (kêu). Mô phỏng đọc luật đầu tiên và một dòng thời gian giả định trong <code>timeline.yaml</code>; nó <strong>bỏ qua</strong> việc tính <code>rate</code>, Alertmanager và <code>keep_firing_for</code>.</p>
<pre><code class="language-bash">node chay/k8s-9-2-log-metrics/05-canh-bao.mjs
node chay/k8s-9-2-log-metrics/05-canh-bao.mjs 0s</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
LabFlowTiLeLoiCao: ngưỡng &gt; 0.05, for 5m

t=  60s  tỉ lệ lỗi 0.20  inactive -&gt; pending
t= 180s  tỉ lệ lỗi 0.01  pending -&gt; inactive
t= 420s  tỉ lệ lỗi 0.30  inactive -&gt; pending
t= 720s  tỉ lệ lỗi 0.30  pending -&gt; firing
t=1020s  tỉ lệ lỗi 0.00  firing -&gt; inactive

Số lần chuyển sang firing: 1</div>
<p>Bỏ <code>for</code> thì lỗi chớp nhoáng cũng đánh thức bạn:</p>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
LabFlowTiLeLoiCao: ngưỡng &gt; 0.05, for 0s

t=  60s  tỉ lệ lỗi 0.20  inactive -&gt; firing
t= 180s  tỉ lệ lỗi 0.01  firing -&gt; inactive
t= 420s  tỉ lệ lỗi 0.30  inactive -&gt; firing
t=1020s  tỉ lệ lỗi 0.00  firing -&gt; inactive

Số lần chuyển sang firing: 2</div>
<p>Luật thứ ba là <code>absent(up{…} == 1)</code>. <code>up</code> là chuỗi Prometheus tự ghi cho mỗi target: 1 là quét được, 0 là quét hỏng. Đọc biểu thức từ trong ra ngoài:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">up{…}</span><span class="lz-d">Lấy chuỗi up của mọi target LabFlow, giá trị 1 hoặc 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">== 1</span><span class="lz-d">Đây là bộ lọc: chỉ giữ chuỗi có giá trị 1, bỏ các chuỗi up = 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">absent(…)</span><span class="lz-d">Trả về 1 (cảnh báo) khi sau bộ lọc không còn chuỗi nào; ngược lại không trả gì.</span></div>
</div>
<p>Nhờ vậy luật kêu trong <strong>cả hai</strong> trường hợp: không còn target nào, và còn target nhưng mọi target đều quét hỏng. So ba cách viết khi có hai bản (bỏ phần trong <code>{…}</code> cho gọn):</p>
<table><thead><tr><th>Tình huống</th><th>Chuỗi up</th><th><code>up == 0</code></th><th><code>absent(up)</code></th><th><code>absent(up == 1)</code></th></tr></thead><tbody>
<tr><td>Cả hai bản khoẻ</td><td>1, 1</td><td>im</td><td>im</td><td>im</td></tr>
<tr><td>Một bản quét hỏng</td><td>1, 0</td><td>kêu</td><td>im</td><td>im (còn một bản đo được)</td></tr>
<tr><td>Cả hai quét hỏng, ví dụ Pod crash liên tục</td><td>0, 0</td><td>kêu</td><td><strong>im</strong></td><td>kêu</td></tr>
<tr><td>Không còn target, ví dụ scale về 0</td><td>không có chuỗi</td><td><strong>im</strong></td><td>kêu</td><td>kêu</td></tr>
</tbody></table>
<p> Chọn ngưỡng và người nhận thì đọc <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. Chart chỉ cho cảnh báo vào Alertmanager; gửi tới email hay Slack phải cấu hình thêm.</p>
<p>Còn đĩa: theo <code>values.yaml</code> của chart (đọc ngày 09/12/2026), Prometheus giữ số <strong>10 ngày</strong>, quét mặc định mỗi 30 giây, và <code>storageSpec</code> để trống, tức là <strong>không xin ổ đĩa bền</strong>. Pod Prometheus bị tạo lại thì lịch sử mất. Tài liệu Prometheus cũng nói kho cục bộ không được nhân bản. Phép tính ở mục 3 cho ra cỡ đĩa theo <em>giả định</em> số chuỗi; ở production hãy khai <code>storageSpec</code> với một PVC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>) rộng hơn con số tính ra.</p>
<p>Chỗ đặt là trong tệp values truyền cho Helm bằng <code>-f</code>. Với tệp <code>values-kind.yaml</code> của bài, thêm <code>storageSpec</code> vào <em>ngay dưới khối <code>prometheusSpec</code> đã có</em>, không viết thêm một khoá <code>prometheus:</code> thứ hai:</p>
<pre><code class="language-yaml">prometheus:
  prometheusSpec:
    retention: 2d              # đã có sẵn trong values-kind.yaml
    storageSpec:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 10Gi    # xin 10Gi; chọn theo phép tính của bạn, chừa dư</code></pre>
<pre><code class="language-bash">helm upgrade mon oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack &#92;
  -n monitoring -f chay/k8s-9-2-log-metrics/values-kind.yaml
kubectl -n monitoring get pvc</code></pre>
<p><code>volumeClaimTemplate</code> là khuôn để tạo PVC cho Pod Prometheus. <code>ReadWriteOnce</code> nghĩa là ổ được gắn đọc ghi bởi một node. Không ghi <code>storageClassName</code> thì cụm dùng StorageClass mặc định.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một PVC tên có chữ <code>prometheus</code> trong namespace <code>monitoring</code>. Số liệu đã ghi trước đó trên ổ tạm không được chép sang ổ mới. Khi nâng cấp, thêm <code>--version</code> đúng bản đang cài. <strong>Đạt khi:</strong> PVC ở trạng thái <code>Bound</code>.</p></div>

<h3>11. Phá rồi nhìn đồng hồ</h3>
<pre><code class="language-bash"># cửa sổ 1: bơm request lỗi khoảng 8 phút rồi tự dừng
kubectl -n bai-9-2 exec deploy/tao-tai -- sh -c 'for i in $(seq 480); do wget -q -O /dev/null "http://labflow-api/bookings?fail=1"; sleep 1; done'
# sau khi cửa sổ 1 chạy xong: tắt hết API
kubectl -n bai-9-2 scale deploy/labflow-api --replicas=0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ở <code>http://localhost:9090/alerts</code>, <code>LabFlowTiLeLoiCao</code> sang Pending rồi Firing sau hơn 5 phút bơm lỗi (<code>wget</code> in lỗi 500 là đúng ý). Sau khi scale về 0, <code>LabFlowKhongConBanNao</code> sang Pending rồi Firing sau hơn 2 phút. <strong>Đạt khi:</strong> bạn chụp được cả hai cảnh báo ở Firing, rồi <code>scale --replicas=2</code> và thấy chúng tắt.</p></div>
<pre><code class="language-bash">kubectl delete namespace bai-9-2
kubectl -n monitoring delete servicemonitor labflow-api
kubectl -n monitoring delete prometheusrule labflow
kubectl -n monitoring delete configmap labflow-dashboard
helm uninstall mon -n monitoring     # nếu không dùng nữa</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> các đối tượng bị xoá. README của chart nói <code>helm uninstall</code> <strong>không xoá CRD</strong>; muốn sạch hẳn thì xoá cả cụm kind. <strong>Đạt khi:</strong> <code>kubectl get ns</code> không còn <code>bai-9-2</code>.</p></div>

<h3>12. “Nếu… thì sao?”</h3>
<ul>
<li><strong>Nếu HPA báo không lấy được CPU dù đã cài cả bộ này?</strong> Thiếu metrics-server (mục 4).</li>
<li><strong>Nếu thêm nhãn <code>user_id</code> cho tiện tra?</strong> Số chuỗi nổ. Trên Kubernetes còn có nhãn <code>pod</code> đổi sau mỗi lần deploy, nên chuỗi mới sinh liên tục. Xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-4-luc-luong-nhan">Observability 4.4</a>.</li>
<li><strong>Nếu cả cụm sập?</strong> Prometheus sập theo, và không ai kêu. Cần ít nhất một phép kiểm <em>từ bên ngoài</em> (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>). Sự cố Datadog 08/03/2023 là lời nhắc: một bản cập nhật bảo mật systemd tự áp lên nhiều máy ảo, xoá các route (đường đi mạng) do Cilium quản lý, làm các node mất kết nối trên nhiều vùng. Datadog là công ty bán dịch vụ giám sát: hệ giám sát cũng là một hệ thống, cũng hỏng được.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “không có cảnh báo nghĩa là ổn”.</strong> Target mất, luật không được nạp vì thiếu nhãn <code>release</code>, hay chưa cấu hình nơi nhận: cả ba đều im lặng y như lúc khoẻ. Cách tránh: kiểm trang <code>/rules</code>, và định kỳ cố ý làm hỏng để xem chuông có reo tới tay người không.</p></div>

<h3>13. Góc kẻ xấu</h3>
<ul>
<li><strong>Grafana hoặc Prometheus mở ra Internet.</strong> Người ngoài đọc được tên route, tên namespace, tỉ lệ lỗi, phiên bản: một bản đồ để tấn công. Dùng <code>port-forward</code> hoặc đặt sau đăng nhập và VPN; đừng để Prometheus lộ qua Ingress không xác thực.</li>
<li><strong>Bí mật lọt vào log.</strong> Đã gom về một kho thì một dòng in nhầm token sẽ được mọi người có quyền đọc kho nhìn thấy. Đừng log header Authorization hay thân request đăng nhập.</li>
<li><strong>Quyền rộng của agent.</strong> Agent gom log đọc được log của mọi Pod trên node, nên nó là mục tiêu đáng giá. Cấp đúng quyền cần (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>) và ghim phiên bản ảnh.</li>
</ul>

<h3>14. Với cuongthai.com: một VPS thì có cần không</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS 6 GB. Smoke-test sau deploy và cron dọn đĩa là hai “phép đo + cảnh báo” làm theo cách riêng. Đối chiếu với sự cố thật:</p>
<table><thead><tr><th>Sự cố thật</th><th>Thứ trong bài sẽ cho thấy</th><th>Thứ nó KHÔNG làm</th></tr></thead><tbody>
<tr><td>18/08/2026: backend khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Luật kiểu “khởi động lại nhiều lần” và <code>absent(up == 1)</code> có điều kiện để kêu ngay trong khoảng đó</td><td>Không chặn ảnh hỏng; việc chặn là của chốt kiểm trước khi đẩy và rollout có probe</td></tr>
<tr><td>18/08/2026: <code>no space left on device</code>, đĩa còn 1,8 GB</td><td>Cảnh báo theo số của node-exporter báo trước khi đầy</td><td>Không tự dọn đĩa</td></tr>
<tr><td>02/07/2026: bản build cũ không gắn route, trả 404</td><td>Tỉ lệ 404 tăng, nếu bạn đo nó</td><td>Luật 5xx của bài không bắt 404; smoke-test vẫn cần</td></tr>
</tbody></table>
<p><strong>Khi nào chưa đáng:</strong> bộ này là nhiều tiến trình, ăn thêm RAM và đĩa ngay trên chiếc máy đang chạy sản phẩm. Với một VPS, bắt đầu nhỏ hơn là hợp lý: log có xoay vòng, một phép kiểm từ bên ngoài, theo dõi đĩa. node-exporter và Prometheus chạy được bằng Compose, không cần Kubernetes. ServiceMonitor và kube-state-metrics chỉ có nghĩa khi bạn đã ở trên cụm.</p>

<h3>15. Ở công ty làm thế nào</h3>
<ul>
<li>Một đội nền tảng vận hành bộ giám sát chung (tự chạy hoặc mua dịch vụ). Đội ứng dụng chỉ nộp ServiceMonitor, PrometheusRule, dashboard JSON vào Git, được review như mã.</li>
<li>Triển khai qua CI hoặc GitOps, ghim phiên bản chart; đọc ghi chú nâng cấp vì Helm 3 không tự cập nhật CRD khi upgrade.</li>
<li>Mỗi cảnh báo có đường dẫn tới runbook (tờ hướng dẫn xử lý) và người nhận rõ ràng.</li>
<li>Dev thường được xem Grafana, không được sửa luật production hay <code>exec</code> vào Pod production.</li>
<li>Theo dõi tài nguyên theo namespace để biết đội nào đang tốn tiền.</li>
</ul>

<h3>16. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Log và metric khác gì?”</strong> Mẫu: log là bản ghi từng sự kiện kèm chi tiết; metric là con số theo thời gian, rẻ, dùng để vẽ và cảnh báo. Đào sâu: “Vì sao không đưa user id vào nhãn metric?” (mỗi giá trị là một chuỗi mới). Lỗi hay gặp: nói metric chỉ là log được đếm lại mà không nói tới chi phí.</p>
<p><strong>Fresher — “Pod bị xoá thì log đâu?”</strong> Mẫu: log là tệp trên node gắn với Pod, mất theo Pod; cần agent mức node gửi về kho ngoài. Đào sâu: “Container chỉ khởi động lại thì sao?” (còn một lần trước, đọc <code>--previous</code>). Lỗi hay gặp: tin <code>kubectl logs</code> giữ mọi thứ.</p>
<p><strong>1–2 năm — “Đã tạo ServiceMonitor mà Prometheus không quét, bạn kiểm gì?”</strong> Mẫu: nhãn để Prometheus chọn ServiceMonitor, namespaceSelector, selector khớp nhãn Service, tên cổng; rồi mới tới mạng và NetworkPolicy. Đào sâu: “Vì sao không có thông báo lỗi?” (đối tượng hợp lệ, chỉ là không khớp ai). Lỗi hay gặp: nói selector khớp nhãn Pod.</p>
<p><strong>3+ năm — “Bạn đặt cảnh báo cho một API thế nào?”</strong> Mẫu: ưu tiên triệu chứng người dùng thấy (lỗi, độ trễ), có <code>for</code>, bắt cả trường hợp mất tín hiệu, mỗi cảnh báo có hành động. Đào sâu: “Ai giám sát hệ giám sát?” (phép kiểm bên ngoài, tín hiệu nhịp tim). Lỗi hay gặp: cảnh báo mọi lần CPU cao.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Đặt trong thư mục <code>chay/k8s-9-2-log-metrics/</code>, giữ đúng các thư mục con <code>app/</code>, <code>k8s/</code>, <code>hong/</code>. Chạy lệnh từ thư mục cha của <code>chay/</code>, và chạy <code>npm install js-yaml@4</code> ở đó.</p>
<p>Năm tệp đã in nguyên văn ở trên, chép từ đó: <code>kubelet-log.yaml</code> (mục 3), <code>values-kind.yaml</code> (mục 6), <code>k8s/labflow-api.yaml</code> và <code>k8s/servicemonitor.yaml</code> (mục 7), <code>k8s/rules.yaml</code> (mục 10). Các tệp còn lại ở dưới đây. Riêng <code>k8s/labflow-dashboard.yaml</code> không cần chép: <code>01-sinh.mjs</code> sinh ra nó, nên <strong>phải chạy script này trước <code>kubectl apply -f chay/k8s-9-2-log-metrics/k8s/</code></strong>.</p>
<p><code>01-sinh.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (args, input) =&gt; execFileSync('kubectl', args, { env, input, encoding: 'utf8' });

// Dashboard thành ConfigMap: sinh bằng kubectl (chỉ client), rồi gắn nhãn cho Grafana nhặt
const cm = run(['create', 'configmap', 'labflow-dashboard', '-n', 'monitoring',
  '--from-file=' + path.join(here, 'labflow-dashboard.json'), '--dry-run=client', '-o', 'yaml']);
const labelled = run(['label', '--local', '-f', '-', 'grafana_dashboard=1', '-o', 'yaml'], cm);
fs.writeFileSync(path.join(here, 'k8s', 'labflow-dashboard.yaml'), labelled);

for (const file of fs.readdirSync(path.join(here, 'k8s')).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(here, 'k8s', file), 'utf8'));
  console.log(file + ': ' + docs.map((d) =&gt; d.kind + '/' + d.metadata.name).join(', '));
}
const made = yaml.load(labelled);
console.log('&#92;nnhãn của ConfigMap dashboard: ' + JSON.stringify(made.metadata.labels));
const board = JSON.parse(made.data['labflow-dashboard.json']);
console.log('dashboard "' + board.title + '" có ' + board.panels.length + ' ô:');
for (const p of board.panels) console.log('  ' + p.id + '. ' + p.title);</code></pre>
<p><code>02-app.mjs</code></p>
<pre><code class="language-javascript">import path from 'node:path';
import { spawn } from 'node:child_process';

const port = 19900;
const child = spawn(process.execPath, [path.join(import.meta.dirname, 'app', 'server.mjs')],
  { env: { ...process.env, PORT: String(port), EXIT_AFTER_MS: '15000' } });
let logs = '';
child.stdout.on('data', (d) =&gt; { logs += d; });
child.stderr.on('data', (d) =&gt; { logs += d; });
const get = async (p) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{p}&#96;)).text();

try {
  for (let i = 0; i &lt; 50; i++) {
    try { await get('/healthz'); break; } catch { await new Promise((r) =&gt; setTimeout(r, 100)); }
  }
  for (let id = 1; id &lt;= 20; id++) await get('/rooms/' + id);
  for (let i = 0; i &lt; 8; i++) await get('/bookings');
  for (let i = 0; i &lt; 2; i++) await get('/bookings?fail=1');
  await get('/report');
  console.log('--- GET /metrics (chỉ các dòng của /rooms/:id, /bookings, /report) ---');
  const text = await get('/metrics');
  console.log(text.split('&#92;n').filter((l) =&gt; l.startsWith('#') || l.startsWith('labflow_http_requests_total') || l.includes('route="/report"')).join('&#92;n').trim());
} finally {
  child.kill('SIGTERM');
}
child.on('close', (code) =&gt; {
  const lines = logs.trim().split('&#92;n');
  console.log('&#92;n--- stdout của app: ' + lines.length + ' dòng, ba dòng cuối ---');
  console.log(lines.slice(-3).join('&#92;n'));
  console.log('mã thoát: ' + code);
});</code></pre>
<p><code>03-tim-muc-tieu.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(path.resolve(here, f), 'utf8'));
const smFile = process.argv[2] ?? 'k8s/servicemonitor.yaml';
const [sm] = load(smFile);
const [deploy, svc] = load('k8s/labflow-api.yaml');
const release = 'mon'; // tên release lúc helm install
const match = (sel, labels = {}) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn theo README kube-prometheus-stack và prometheus-operator.dev');
console.log('Tệp ServiceMonitor: ' + path.basename(smFile));
const steps = [
  ['Prometheus chọn ServiceMonitor có nhãn release=' + release,
    match({ release }, sm.metadata.labels), 'nhãn đang có: ' + JSON.stringify(sm.metadata.labels ?? {})],
  ['ServiceMonitor tìm Service trong namespace ' + svc.metadata.namespace,
    (sm.spec.namespaceSelector?.matchNames ?? [sm.metadata.namespace]).includes(svc.metadata.namespace),
    'đang tìm ở: ' + (sm.spec.namespaceSelector?.matchNames ?? [sm.metadata.namespace]).join(', ')],
  ['selector khớp nhãn của Service (metadata.labels)',
    match(sm.spec.selector.matchLabels, svc.metadata.labels),
    'đòi ' + JSON.stringify(sm.spec.selector.matchLabels) + ', Service có ' + JSON.stringify(svc.metadata.labels ?? {})],
  ['endpoints.port trùng TÊN một cổng của Service',
    svc.spec.ports.some((p) =&gt; p.name === sm.spec.endpoints[0].port),
    'đòi "' + sm.spec.endpoints[0].port + '", Service có tên: ' + svc.spec.ports.map((p) =&gt; p.name).join(', ')],
];
let ok = true;
for (const [i, [what, pass, why]] of steps.entries()) {
  console.log(&#96;  &#36;{i + 1}. &#36;{pass ? 'ĐẠT ' : 'HỎNG'} &#36;{what}&#96;);
  if (!pass) { console.log('       ' + why); ok = false; break; }
}
console.log(ok
  ? &#96;=&gt; &#36;{deploy.spec.replicas} mục tiêu (mỗi Pod một cái), quét &#36;{sm.spec.endpoints[0].path} mỗi &#36;{sm.spec.endpoints[0].interval}&#96;
  : '=&gt; 0 mục tiêu. Không có thông báo lỗi nào ở kubectl apply.');</code></pre>
<p><code>04-rate.mjs</code></p>
<pre><code class="language-javascript">console.log('MÔ PHỎNG (không phải Prometheus thật) — cách xử lý counter reset theo prometheus.io/docs/prometheus/latest/querying/functions/');
console.log('Bỏ qua phép ngoại suy ra hai đầu cửa sổ mà rate() thật có làm.&#92;n');

const step = 30; // giây giữa hai lần quét
// Giá trị counter đọc được ở mỗi lần quét. pod-b khởi động lại giữa lần 3 và lần 4.
const pods = {
  'pod-a': [9000, 9300, 9600, 9900, 10200, 10500],
  'pod-b': [8000, 8300, 8600, 150, 450, 750],
};
const increase = (xs) =&gt; xs.slice(1).reduce((sum, x, i) =&gt; sum + (x &gt;= xs[i] ? x - xs[i] : x), 0);
const window = step * (pods['pod-a'].length - 1);

for (const [name, xs] of Object.entries(pods)) console.log(name.padEnd(6), xs.join('  '));
let right = 0;
console.log('&#92;nĐÚNG — rate() từng chuỗi, rồi sum():');
for (const [name, xs] of Object.entries(pods)) {
  const r = increase(xs) / window;
  right += r;
  console.log(&#96;  &#36;{name}: tăng &#36;{increase(xs)} trong &#36;{window}s = &#36;{r.toFixed(1)} req/s&#96;);
}
console.log(&#96;  tổng = &#36;{right.toFixed(1)} req/s&#96;);
const summed = pods['pod-a'].map((x, i) =&gt; x + pods['pod-b'][i]);
console.log('&#92;nSAI — sum() trước, rồi mới rate():');
console.log('  chuỗi tổng:', summed.join('  '));
console.log(&#96;  tổng tụt một lần ⇒ bị coi là reset ⇒ &#36;{(increase(summed) / window).toFixed(1)} req/s&#96;);
console.log(&#96;&#92;nChỉ lấy "cuối trừ đầu" của pod-b: &#36;{((pods['pod-b'].at(-1) - pods['pod-b'][0]) / window).toFixed(1)} req/s (số âm vô nghĩa)&#96;);</code></pre>
<p><code>05-canh-bao.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
const rule = read('k8s/rules.yaml').spec.groups[0].rules[0];
const phases = read('timeline.yaml');
const threshold = Number(rule.expr.trim().match(/&gt; ([&#92;d.]+)$/)[1]);
const forArg = process.argv[2] ?? rule.for;
const forSec = parseInt(forArg, 10) * (forArg.endsWith('m') ? 60 : 1);
const every = 30; // giả định: chu kỳ đánh giá luật 30 giây

console.log('MÔ PHỎNG (không phải Prometheus thật) — trạng thái theo prometheus.io/docs/prometheus/latest/configuration/alerting_rules/');
console.log(&#96;&#36;{rule.alert}: ngưỡng &gt; &#36;{threshold}, for &#36;{forArg}&#92;n&#96;);
let since = null;
let state = 'inactive';
let fired = 0;
for (let t = 0; t &lt;= 1200; t += every) {
  const ratio = phases.findLast((p) =&gt; t &gt;= p.from).ratio;
  let next = 'inactive';
  if (ratio &gt; threshold) {
    since ??= t;
    next = t - since &gt;= forSec ? 'firing' : 'pending';
  } else since = null;
  if (next !== state) {
    console.log(&#96;t=&#36;{String(t).padStart(4)}s  tỉ lệ lỗi &#36;{ratio.toFixed(2)}  &#36;{state} -&gt; &#36;{next}&#96;);
    if (next === 'firing') fired++;
    state = next;
  }
}
console.log(&#96;&#92;nSố lần chuyển sang firing: &#36;{fired}&#96;);</code></pre>
<p><code>06-dung-luong.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'kubelet-log.yaml'), 'utf8'));
const maxMi = parseInt(cfg.containerLogMaxSize, 10);
const files = cfg.containerLogMaxFiles;

console.log('ƯỚC LƯỢNG (phép tính, không phải đo) — giả định ghi ở từng dòng');
const rps = 50, bytes = 300; // giả định: 50 request/giây, mỗi request một dòng log 300 byte
const perSec = rps * bytes;
const mins = (mi) =&gt; (mi * 1024 * 1024) / perSec / 60;
console.log(&#96;&#92;n[LOG] &#36;{rps} req/s x &#36;{bytes} byte = &#36;{perSec} byte/s&#96;);
console.log(&#96;  kubectl logs (tệp mới nhất, tối đa &#36;{maxMi}Mi): khoảng &#36;{mins(maxMi).toFixed(0)} phút gần nhất&#96;);
console.log(&#96;  trên node (&#36;{files} tệp x &#36;{maxMi}Mi): khoảng &#36;{mins(maxMi * files).toFixed(0)} phút&#96;);
console.log(&#96;  một ngày app ghi ra: &#36;{((perSec * 86400) / 1e9).toFixed(1)} GB&#96;);

const series = 50000, interval = 30, perSample = 2, days = 10; // giả định số chuỗi; 2 byte/mẫu là cận trên của khoảng 1–2 byte
const samples = series / interval;
console.log(&#96;&#92;n[METRIC] &#36;{series} chuỗi, quét mỗi &#36;{interval}s = &#36;{samples.toFixed(0)} mẫu/s&#96;);
console.log(&#96;  giả định &#36;{perSample} byte/mẫu; đĩa = chuỗi / chu kỳ quét x byte/mẫu x số giây giữ&#96;);
for (const d of [2, days]) console.log(&#96;  giữ &#36;{String(d).padStart(2)} ngày: khoảng &#36;{((samples * perSample * d * 86400) / 1e9).toFixed(1)} GB đĩa&#96;);</code></pre>
<p><code>app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';

const port = Number(process.env.PORT ?? 3000);
const buckets = [0.005, 0.05, 0.5];
const total = new Map();
const hist = new Map();

function record(route, status, seconds) {
  const key = &#96;route="&#36;{route}",status="&#36;{status}"&#96;;
  total.set(key, (total.get(key) ?? 0) + 1);
  const h = hist.get(route) ?? { counts: buckets.map(() =&gt; 0), sum: 0, count: 0 };
  buckets.forEach((le, i) =&gt; { if (seconds &lt;= le) h.counts[i]++; });
  h.sum += seconds;
  h.count++;
  hist.set(route, h);
}

function metrics() {
  const out = ['# TYPE labflow_http_requests_total counter'];
  for (const [k, v] of total) out.push(&#96;labflow_http_requests_total{&#36;{k}} &#36;{v}&#96;);
  out.push('# TYPE labflow_http_request_duration_seconds histogram');
  for (const [route, h] of hist) {
    const name = 'labflow_http_request_duration_seconds';
    buckets.forEach((le, i) =&gt; out.push(&#96;&#36;{name}_bucket{route="&#36;{route}",le="&#36;{le}"} &#36;{h.counts[i]}&#96;));
    out.push(&#96;&#36;{name}_bucket{route="&#36;{route}",le="+Inf"} &#36;{h.count}&#96;);
    out.push(&#96;&#36;{name}_sum{route="&#36;{route}"} &#36;{h.sum.toFixed(4)}&#96;);
    out.push(&#96;&#36;{name}_count{route="&#36;{route}"} &#36;{h.count}&#96;);
  }
  return out.join('&#92;n') + '&#92;n';
}

const server = http.createServer((req, res) =&gt; {
  const start = process.hrtime.bigint();
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz' || url.pathname === '/readyz') return res.end('ok&#92;n');
  if (url.pathname === '/metrics') {
    res.setHeader('content-type', 'text/plain; version=0.0.4');
    return res.end(metrics());
  }
  let route = 'other';
  let status = 404;
  let delay = 0;
  if (url.pathname === '/rooms') [route, status] = ['/rooms', 200];
  else if (/^&#92;/rooms&#92;/&#92;d+$/.test(url.pathname)) [route, status] = ['/rooms/:id', 200];
  else if (url.pathname === '/report') [route, status, delay] = ['/report', 200, 100];
  else if (url.pathname === '/bookings') [route, status] = ['/bookings', url.searchParams.has('fail') ? 500 : 200];
  res.on('finish', () =&gt; {
    const seconds = Number(process.hrtime.bigint() - start) / 1e9;
    record(route, status, seconds);
    console.log(JSON.stringify({ level: status &gt;= 500 ? 'error' : 'info', route, path: url.pathname, status }));
  });
  setTimeout(() =&gt; { res.statusCode = status; res.end(&#96;&#36;{status}&#92;n&#96;); }, delay);
});

server.listen(port);
process.on('SIGTERM', () =&gt; {
  console.log(JSON.stringify({ level: 'info', msg: 'SIGTERM, closing' }));
  server.close(() =&gt; process.exit(0));
  server.closeIdleConnections();
});
if (process.env.EXIT_AFTER_MS) setTimeout(() =&gt; process.exit(1), Number(process.env.EXIT_AFTER_MS)).unref();</code></pre>
<p><code>k8s/00-namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-2</code></pre>
<p><code>k8s/load.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: tao-tai
  namespace: bai-9-2
spec:
  replicas: 1
  selector:
    matchLabels: { app: tao-tai }
  template:
    metadata:
      labels: { app: tao-tai }
    spec:
      containers:
        - name: wget
          image: busybox:1.36
          command:
            - sh
            - -c
            - |
              while true; do
                for p in /rooms /rooms/7 /bookings /report; do
                  wget -q -O /dev/null "http://labflow-api$p"
                done
                sleep 1
              done
          resources:
            requests: { cpu: 10m, memory: 16Mi }
            limits: { memory: 32Mi }</code></pre>
<p><code>labflow-dashboard.json</code></p>
<pre><code class="language-json">{
 "uid": "labflow-9-2",
 "title": "LabFlow API",
 "schemaVersion": 39,
 "time": {
  "from": "now-1h",
  "to": "now"
 },
 "panels": [
  {
   "id": 1,
   "type": "timeseries",
   "title": "Request / giây theo route",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 0,
    "y": 0
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum by (route) (rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;"}[5m]))",
     "legendFormat": "{{route}}"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "reqps"
    },
    "overrides": []
   }
  },
  {
   "id": 2,
   "type": "timeseries",
   "title": "Tỉ lệ lỗi 5xx",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 12,
    "y": 0
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum(rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;",status=~&#92;"5..&#92;"}[5m])) / sum(rate(labflow_http_requests_total{namespace=&#92;"bai-9-2&#92;"}[5m]))"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "percentunit"
    },
    "overrides": []
   }
  },
  {
   "id": 3,
   "type": "timeseries",
   "title": "Độ trễ p95",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 0,
    "y": 8
   },
   "targets": [
    {
     "refId": "A",
     "expr": "histogram_quantile(0.95, sum by (le) (rate(labflow_http_request_duration_seconds_bucket{namespace=&#92;"bai-9-2&#92;"}[5m])))"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "s"
    },
    "overrides": []
   }
  },
  {
   "id": 4,
   "type": "timeseries",
   "title": "Bộ nhớ so với limit",
   "gridPos": {
    "h": 8,
    "w": 12,
    "x": 12,
    "y": 8
   },
   "targets": [
    {
     "refId": "A",
     "expr": "sum by (pod) (container_memory_working_set_bytes{namespace=&#92;"bai-9-2&#92;",container=&#92;"api&#92;"}) / sum by (pod) (kube_pod_container_resource_limits{namespace=&#92;"bai-9-2&#92;",container=&#92;"api&#92;",resource=&#92;"memory&#92;"})",
     "legendFormat": "{{pod}}"
    }
   ],
   "fieldConfig": {
    "defaults": {
     "unit": "percentunit"
    },
    "overrides": []
   }
  }
 ]
}</code></pre>
<p><code>timeline.yaml</code></p>
<pre><code class="language-yaml"># tỉ lệ lỗi mà biểu thức đo được, theo giây
- { from: 0, ratio: 0.00 }
- { from: 60, ratio: 0.20 }    # lỗi chớp nhoáng
- { from: 180, ratio: 0.01 }
- { from: 420, ratio: 0.30 }   # sự cố thật
- { from: 1020, ratio: 0.00 }  # đã quay lui</code></pre>
<p><code>hong/thieu-nhan.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring

spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p><code>hong/sai-selector.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow
  endpoints:
    - port: http
      path: /metrics
      interval: 30s</code></pre>
<p><code>hong/sai-ten-cong.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: web
      path: /metrics
      interval: 30s</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép đủ tệp theo mục 📦. Chạy <code>node chay/k8s-9-2-log-metrics/03-tim-muc-tieu.mjs hong/sai-selector.yaml</code>, đọc mắt xích hỏng, sửa tệp đó và chạy lại tới khi ra 2 mục tiêu.</li>
<li>Đổi <code>replicas</code> thành 3 trong <code>k8s/labflow-api.yaml</code>, chạy <code>03-tim-muc-tieu.mjs</code> xem số mục tiêu.</li>
<li>Đổi mốc <code>from: 180</code> thành <code>from: 390</code> trong <code>timeline.yaml</code>, đoán trước cảnh báo kêu mấy lần, rồi chạy <code>05-canh-bao.mjs</code>.</li>
<li>Có cụm kind: làm mục 6, 7, 9 và 11.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>=&gt; 2 mục tiêu</code>; bước 2 in <code>=&gt; 3 mục tiêu</code>; bước 3 in <code>Số lần chuyển sang firing: 2</code>; trên cụm có hai target UP.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scrape (quét số liệu)</span><span class="v">Prometheus tự gọi /metrics theo chu kỳ.</span></div>
<div class="kv"><span class="k">ServiceMonitor (phiếu theo dõi Service)</span><span class="v">Đối tượng khai Service nào cần được quét.</span></div>
<div class="kv"><span class="k">PrometheusRule (luật cảnh báo)</span><span class="v">Đối tượng chứa biểu thức và thời gian chờ.</span></div>
<div class="kv"><span class="k">kube-state-metrics (số trạng thái đối tượng)</span><span class="v">Đổi trạng thái trong API thành metric.</span></div>
<div class="kv"><span class="k">metrics-server (số tức thời cho co giãn)</span><span class="v">Phục vụ HPA và kubectl top, không lưu lịch sử.</span></div>
<div class="kv"><span class="k">Log rotation (xoay vòng log)</span><span class="v">Đầy tệp thì mở tệp mới, bỏ tệp cũ nhất.</span></div>
<div class="kv"><span class="k">CRD (loại đối tượng tự định nghĩa)</span><span class="v">Cách thêm loại đối tượng mới vào API của cụm.</span></div>
<div class="kv"><span class="k">Dashboard (bảng theo dõi)</span><span class="v">Tập đồ thị trả lời vài câu hỏi cụ thể.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Log là tệp trên node, ngắn và mất theo Pod; muốn giữ phải gom ra ngoài.</li>
<li>metrics-server phục vụ co giãn, Prometheus giữ lịch sử, kube-state-metrics nói về trạng thái đối tượng.</li>
<li>Không có target thì kiểm bốn mắt xích: nhãn release, namespace, selector trên Service, tên cổng.</li>
<li>Luôn <code>rate()</code> trước rồi mới <code>sum()</code>, vì Pod khởi động lại làm bộ đếm về 0.</li>
<li>Dashboard và cảnh báo là tệp trong Git; mất tín hiệu cũng phải kêu.</li>
<li>Mặc định chart không giữ dữ liệu trên ổ bền, và hệ giám sát trong cụm cần một mắt nhìn từ ngoài.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/logging/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Logging Architecture</span><span class="lc-sub">Xoay vòng log, giới hạn của kubectl logs, agent mức node.</span></span>
</a>
<a class="link-card" href="https://github.com/prometheus-community/helm-charts/tree/main/charts/kube-prometheus-stack" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Chart kube-prometheus-stack</span><span class="lc-sub">Cách cài, gỡ, CRD và cách Prometheus chọn ServiceMonitor.</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Alerting rules</span><span class="lc-sub">for, pending, firing, keep_firing_for.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kube-state-metrics" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">kube-state-metrics</span><span class="lc-sub">Danh sách metric về trạng thái đối tượng.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">metrics-server</span><span class="lc-sub">Phạm vi sử dụng và cách cài.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Datadog — sự cố 08/03/2023</span><span class="lc-sub">Bài tường thuật chính thức về mất kết nối trên nhiều vùng.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Ephemeral debug containers|||9.3 — Container gỡ lỗi tạm",
      slug: "k8s-9-3-ephemeral",
      type: "LESSON",
      isFreePreview: true,
      description: "Soi Pod chạy image không có shell bằng kubectl debug: container tạm, bản sao Pod, gỡ lỗi node, profile, quyền và rủi ro lộ bí mật.",
      content: `${SL('k8s-09-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Debugging</span>
<h2>An image without a shell can still be inspected: bring the tools into the Pod instead of baking them into the image</h2>
<p class="lead">The app returns errors, you type <code>kubectl exec … -- sh</code> and it fails because the image has no <code>sh</code>. After this lesson you can add a temporary debug container with <code>kubectl debug</code>, see the app's network, processes and files, inspect a crash-looping Pod, and explain why this permission must be tightly held.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-1-namespaces">Operating Systems 12.1</a>: a container is a process looking through Linux <strong>namespaces</strong> (each kind hides part of the world, such as the network or the process list).</p></div>
<p>Within this course, <code>exec</code> belongs to <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">lesson 1.2</a> and the diagnosis tree to <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>. This lesson continues from there: what to do when <code>exec</code> cannot help.</p>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. “Namespace” has two meanings here: a <em>Kubernetes namespace</em> (a compartment for objects, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>) and a <em>Linux namespace</em> (network, PID). The text says which when it matters.</p>
<div class="callout ok"><p><strong>Where to stand when typing commands:</strong> install <code>js-yaml</code> in the root folder (the one containing <code>chay/</code>), then run <code>cd chay/k8s-9-3-ephemeral</code>. Every <code>node</code> and <code>kubectl</code> command in this lesson is typed from that folder. In a new terminal, <code>cd</code> there again.</p></div>

<h3>1. A kitchen without knives: what a shell-less image is</h3>
<p><strong>Analogy:</strong> a restaurant branch keeps only the utensils needed for the dishes it sells. No screwdriver, no pliers. A burglar finds nothing to break things with. But when something fails, the repairer must <strong>bring their own toolbox</strong> and take it away afterwards.</p>
<p><strong>Distroless</strong> (without a full Linux distribution) is that kind of image: according to the project page it contains only the application and the runtime it needs, with <em>no shell</em> (a command interpreter such as <code>sh</code> or <code>bash</code>) and no package manager. Less in the image means less to patch, and an intruder has fewer tools. Choosing base images will be covered in depth in the container security course (still being written).</p>
<p><code>kubectl exec</code> brings no command with it. It only asks for <strong>a file that already exists in the target container</strong> to be run. The program below ran for real on the authoring machine and reproduces that idea with the operating system, no Docker needed. It also runs the exact code found in the lesson's <code>pod.yaml</code>:</p>
<pre><code class="language-bash">node 02-khong-shell.mjs</code></pre>
<div class="out">Pod/labflow-api image=gcr.io/distroless/nodejs22-debian13:nonroot
gọi "sh"          → spawnSync sh ENOENT
gọi thẳng node    → chạy được, không qua shell
GET /             → 200 labflow ok
sau SIGTERM       → mã thoát 0, tín hiệu null</div>
<p>The output is in Vietnamese: calling <code>sh</code> fails, calling node directly “runs without a shell”, and the last line shows the exit code after SIGTERM. <code>ENOENT</code> means “no such file”. It is not a permission problem and the app is not broken. A consequence: <code>kubectl cp</code> also fails when the image lacks <code>tar</code> (see the output in section 7). <code>exec</code> probes also need the command inside the image, while <code>httpGet</code> probes do not, because the kubelet makes the HTTP call itself (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>).</p>
<div class="callout warn"><p>A common wrong fix: switch to a full image and redeploy “to make debugging easier”. Redeploying creates new Pods, and <strong>the crime scene disappears with the old Pod</strong>: memory, hanging connections, temporary files.</p></div>

<h3>2. One command, three ways in</h3>
<p><code>kubectl debug</code> does three quite different things, depending on what you type after it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Temporary container in a running Pod</div><div class="lz-nsub">The repairer brings tools into the kitchen while it is cooking. The app is not restarted. Use it while the app is alive.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A copy of the Pod (--copy-to)</div><div class="lz-nsub">Build an identical test kitchen and take it apart freely. Image and start command can change. Use it when the app dies at startup.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Debug Pod on a node (node/…)</div><div class="lz-nsub">Inspect the whole building: the server's disk and system logs. Use it when the node is suspect, not the app.</div></div></div>
</div>
<p>An <strong>ephemeral container</strong> (a short-lived, temporary container) is way number 1. The documentation lists it as stable since Kubernetes 1.25. It lives <em>in the same Pod</em> as the app, so it shares the Pod's network and IP: calling <code>127.0.0.1:3000</code> from it reaches the app.</p>

<h3>3. Where you are in the cluster</h3>
<p>When you run <code>kubectl debug</code> against a running Pod, the scheduler is not involved, because the Pod is already on a node.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">Builds the new container</span><span class="lz-d">Sends a PATCH to a dedicated sub-path of the Pod: <code>ephemeralcontainers</code>.</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Checks permission and admission</span><span class="lz-d">RBAC asks “may you patch this subresource”, then admission (Pod Security, image policy) reviews it. If accepted it is stored in etcd.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Sees the Pod change</span><span class="lz-d">Pulls the debug image if the node lacks it.</span></div>
<div class="lz-step"><span class="lz-k">container runtime</span><span class="lz-t">Runs it beside the app</span><span class="lz-d">It shares the Pod network; with <code>--target</code> it also joins the target container's PID namespace.</span></div>
<div class="lz-step"><span class="lz-k">kubectl attach</span><span class="lz-t">Connects your keyboard</span><span class="lz-d">Goes through the API server to the kubelet. With <code>-it</code> this happens automatically.</span></div>
</div>
<p>The <code>ephemeralContainers</code> field cannot be set when a Pod is created and cannot be changed with <code>kubectl edit</code>. Only the subresource above can add to it.</p>

<h3>4. The rules of a temporary container</h3>
<table><thead><tr><th>Forbidden or missing</th><th>What it means for you</th></tr></thead><tbody>
<tr><td>No <code>ports</code>, no probes, no <code>lifecycle</code></td><td>It is not meant to serve requests.</td></tr>
<tr><td>No <code>resources</code></td><td>Nothing is reserved for it. The documentation warns the kubelet may evict the whole Pod if the temporary container pushes it past its resource allocation.</td></tr>
<tr><td>Never restarted</td><td>When you <code>exit</code>, it is finished. Need more? Add a new one with another name.</td></tr>
<tr><td>Cannot be changed or removed once added</td><td>It stays in the Pod until the Pod is deleted.</td></tr>
<tr><td>No <code>subPath</code> mounts</td><td>Mounting volumes is still possible: <code>kubectl debug</code> has no dedicated flag, but a <code>--custom</code> fragment (section 7) can declare <code>volumeMounts</code> pointing at a volume the Pod already has (without <code>subPath</code>).</td></tr>
<tr><td>Static pods (Pods the kubelet reads from files on the node)</td><td>Not supported.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — “I finished debugging, so the temporary container is gone”.</strong> It stops running but remains in the Pod spec, with the image you used. For a clean state delete the Pod so its controller (for example a Deployment) creates a new one, <em>after</em> you have collected the evidence. A bare Pod like the one here is simply gone once deleted.</p></div>

<h3>5. Step by step: inspect a distroless Pod on kind</h3>
<p>Copy the files from section 📦 and stay in <code>chay/k8s-9-3-ephemeral</code>. A tiny LabFlow API runs on the distroless Node 22 image, with a fake <code>DEMO_TOKEN</code> variable that will show the risk later.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: bai-9-3
  labels:
    app: labflow-api
  annotations:
    owner: nhom-labflow
spec:
  containers:
    - name: api
      image: gcr.io/distroless/nodejs22-debian13:nonroot
      args:
        - -e
        - |
          const s = require('node:http').createServer((q, r) =&gt; r.end('labflow ok'));
          s.listen(process.env.PORT || 3000);
          process.on('SIGTERM', () =&gt; process.exit(0));
      env:
        - name: DEMO_TOKEN
          value: khong-phai-bi-mat-that
      ports:
        - name: http
          containerPort: 3000
      readinessProbe:
        httpGet: { path: /, port: http }
      livenessProbe:
        httpGet: { path: /, port: http }
      securityContext:
        runAsUser: 65532
        runAsGroup: 65532</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/namespaces.yaml
kubectl apply -f k8s/pod.yaml -f k8s/service.yaml
kubectl wait -n bai-9-3 --for=condition=Ready pod/labflow-api --timeout=180s

# try the old way first
kubectl exec -n bai-9-3 -it labflow-api -- sh

# add a temporary container named soi1, targeting the api container
kubectl debug -n bai-9-3 -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=general -c soi1 -- sh</code></pre>
<p>You are now inside the busybox container. Type:</p>
<pre><code class="language-bash">ps                                   # the app's processes
wget -qO- http://127.0.0.1:3000/     # call the app over the shared Pod network
ls /proc/1/root/                     # the api container's file system
tr '&#92;0' '&#92;n' &lt; /proc/1/environ | grep DEMO
exit</code></pre>
<p>Then look at the Pod again:</p>
<pre><code class="language-bash">kubectl get pod -n bai-9-3 labflow-api -o jsonpath='{.spec.ephemeralContainers[*].name}'
kubectl describe pod -n bai-9-3 labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>exec</code> fails because <code>sh</code> is not found. Inside the temporary container <code>ps</code> shows the <code>node</code> process (PID 1), <code>wget</code> prints <code>labflow ok</code>, <code>ls</code> lists the app's root directory and the last line prints <code>DEMO_TOKEN=…</code>. The jsonpath command prints <code>soi1</code>; <code>describe</code> has an Ephemeral Containers section and the restart count of <code>api</code> has not grown. <strong>Done when:</strong> you can read the app's response and see the <code>node</code> process from another container while <code>api</code> stays Running.</p></div>
<p>No interactive session needed (for a runbook, say): run one command and read the temporary container's log.</p>
<pre><code class="language-bash">kubectl debug -n bai-9-3 labflow-api --image=busybox:1.36 --target=api &#92;
  --profile=general -c soi2 -- wget -qO- http://127.0.0.1:3000/
kubectl logs -n bai-9-3 labflow-api -c soi2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the log of <code>soi2</code> is <code>labflow ok</code> (wait a few seconds if the image is still being pulled). <strong>Done when:</strong> you read the result without <code>attach</code>.</p></div>
<p>If your connection drops while the temporary container is still running, reconnect with <code>kubectl attach -n bai-9-3 labflow-api -c soi1 -it</code>. Without <code>-c</code>, kubectl generates the name <code>debugger-</code> plus 5 random characters.</p>

<h3>6. What you can and cannot see</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Network</span><span class="lz-v">Always shared across the Pod: same IP, same localhost, same DNS settings.</span></div>
<div class="lz-layer"><span class="lz-k">Processes (PID)</span><span class="lz-v">By default each container has its own space. <code>--target=api</code> asks to join that of <code>api</code> (the container runtime must support it).</span></div>
<div class="lz-layer"><span class="lz-k">File system</span><span class="lz-v">Always separate. To see the app's files you go around through <code>/proc/&lt;PID&gt;/root</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Volumes</span><span class="lz-v">Not mounted into the temporary container automatically. Visible through the route above, or mount them yourself with <code>--custom</code>.</span></div>
</div>
<p>About volumes: <code>kubectl debug</code> has no dedicated flag, but a <code>--custom</code> fragment can declare <code>volumeMounts</code> pointing at a volume the Pod already has (without <code>subPath</code>). For example, if a Pod has a volume named <code>cau-hinh</code> (the lesson's Pod does not), the file passed to <code>--custom</code> is:</p>
<pre><code class="language-yaml">volumeMounts:
  - name: cau-hinh      # a name from the Pod's spec.volumes
    mountPath: /xem     # directory inside the temporary container
    readOnly: true</code></pre>
<pre><code class="language-bash">node 03-nhin-thay.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/ và …/debug-application/debug-running-pod/
Pod labflow-api, container đích: api, shareProcessNamespace=false
- debug (không --target)   localhost của app: có    | thấy tiến trình app đang chạy: không | khởi động lại app gốc: không
- debug --target=api       localhost của app: có    | thấy tiến trình app đang chạy: có    | khởi động lại app gốc: không
- debug --copy-to          localhost của app: không | thấy tiến trình app đang chạy: không | khởi động lại app gốc: không
- debug node/…             localhost của app: không | thấy tiến trình app đang chạy: có    | khởi động lại app gốc: không</div>
<p>In the Vietnamese output the columns are: app localhost reachable, sees the running app process, restarts the original app (“có” = yes, “không” = no). This simulation keeps only the network and PID rules. It ignores a runtime without <code>--target</code> support: the API documentation then calls the result <em>undefined</em>. So always type <code>ps</code> to check before trusting it.</p>
<p>There is also an option declared up front: <code>shareProcessNamespace: true</code> in <code>spec</code> lets all containers of the Pod see each other's processes. In exchange the app is no longer PID 1, and processes (including arguments and environment variables) are exposed to neighbours, protected only by Unix permissions. Do not enable it just “in case we need to debug”.</p>

<h3>7. Reading the app's files, and profiles</h3>
<p><code>/proc</code> is a virtual directory where Linux describes processes. <code>/proc/1/root</code> is a “back door” into the file system of process number 1. The kernel opens it only if the viewer passes a <strong>ptrace</strong>-style check (the right to inspect another process). In short: the same user (UID) and group (GID) as the target, or the <code>SYS_PTRACE</code> capability (a slice of root's power). But <code>SYS_PTRACE</code> only helps when the debug container runs as root; a non-root one must match UID and GID.</p>
<p>Why: a capability added to a non-root process usually has no effect. And a temporary container inherits a Pod-level <code>runAsUser</code>, so <code>--profile=general</code> does not guarantee you can read. Example with the app running as UID 65532, GID 65532:</p>
<table><thead><tr><th>Debug container runs as</th><th>Can it read the app's <code>/proc/&lt;PID&gt;/root</code>?</th></tr></thead><tbody>
<tr><td>root with <code>SYS_PTRACE</code></td><td>Yes</td></tr>
<tr><td>root without <code>SYS_PTRACE</code></td><td>No</td></tr>
<tr><td>UID 65532, GID 65532</td><td>Yes, no capability needed</td></tr>
<tr><td>UID 1000 (non-root), <code>general</code> profile</td><td>Usually no: <code>SYS_PTRACE</code> has no effect</td></tr>
</tbody></table>
<p><strong>Number 1 is not always the app.</strong> When the Pod enables <code>shareProcessNamespace</code>, or in a <code>--copy-to</code> copy (section 8) where the app is still running, PID 1 is the Pod's placeholder process, so <code>/proc/1/root</code> and <code>/proc/1/environ</code> are not the app's. Type <code>ps</code>, find the PID of <code>node</code>, then use <code>/proc/&lt;PID&gt;/root</code>:</p>
<pre><code class="language-bash">ps                          # find the line running node, read its PID at the start
APP_PID=7                   # example: replace 7 with the PID you just saw
ls /proc/$APP_PID/root/
tr '&#92;0' '&#92;n' &lt; /proc/$APP_PID/environ | grep DEMO</code></pre>
<p>The <code>kubectl debug</code> <strong>profile</strong> (a preset) decides what the temporary container may do. According to the kubectl 1.34 source, for a temporary container:</p>
<table><thead><tr><th>--profile</th><th>What it sets on the temporary container</th></tr></thead><tbody>
<tr><td><code>legacy</code></td><td>Nothing</td></tr>
<tr><td><code>general</code></td><td>Adds <code>SYS_PTRACE</code></td></tr>
<tr><td><code>baseline</code></td><td>No extra privileges</td></tr>
<tr><td><code>restricted</code></td><td>Requires non-root, drops all capabilities, forbids escalation, seccomp <code>RuntimeDefault</code></td></tr>
<tr><td><code>netadmin</code></td><td>Adds <code>NET_ADMIN</code>, <code>NET_RAW</code> (network configuration, packet capture)</td></tr>
<tr><td><code>sysadmin</code></td><td><code>privileged: true</code> (close to full power on the node)</td></tr>
</tbody></table>
<p>The default of <code>--profile</code> <em>changes between versions</em>. This is real output from kubectl on the authoring machine:</p>
<pre><code class="language-bash">node 01-co-hieu.mjs</code></pre>
<div class="out">Client Version: v1.34.1
--target='':
   When using an ephemeral container, target processes in this container name.
--copy-to='':
   Create a copy of the target Pod with this name.
--share-processes=true:
   When used with '--copy-to', enable process namespace sharing in the copy.
--keep-labels=false:
   If true, keep the original pod labels.(This flag only works when used with '--copy-to')
--keep-liveness=false:
   If true, keep the original pod liveness probes.(This flag only works when used with '--copy-to')
--profile='legacy':
   Options are "legacy", "general", "baseline", "netadmin", "restricted" or "sysadmin".
--- kubectl cp --help ---
# Requires that the 'tar' binary is present in your container
# image.  If 'tar' is not present, 'kubectl cp' will fail.</div>
<p>This 1.34.1 build prints <code>legacy</code> as the default (and is out of support). The current reference page, read on 9 December 2026, says the default is <code>general</code>. Lesson: <strong>always write <code>--profile</code> explicitly</strong> in commands and runbooks.</p>
<p>Now combine three things: profile, the namespace's Pod Security level (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">lesson 8.3</a>) and UID. <code>pod-khoa.yaml</code> is the same app, hardened to the restricted level:</p>
<pre><code class="language-bash">node 04-profile.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34, Pod Security Standards và man proc_pid_root(5)

k8s/pod.yaml trong namespace mức privileged:
  legacy            chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  general           chạy (UID 0) → đọc /proc/&lt;app&gt;/root: ĐƯỢC
  baseline          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  restricted        được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0
  netadmin          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  sysadmin          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: ĐƯỢC

k8s/pod.yaml trong namespace mức baseline:
  legacy            chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  general           API server TỪ CHỐI: thêm capability SYS_PTRACE
  baseline          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  restricted        được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0
  netadmin          API server TỪ CHỐI: thêm capability NET_ADMIN,NET_RAW
  sysadmin          API server TỪ CHỐI: privileged
  restricted+custom chạy (UID 65532) → đọc /proc/&lt;app&gt;/root: ĐƯỢC

k8s/pod-khoa.yaml trong namespace mức restricted:
  legacy            API server TỪ CHỐI: thiếu allowPrivilegeEscalation=false; chưa drop ALL
  general           API server TỪ CHỐI: thêm capability SYS_PTRACE; thiếu allowPrivilegeEscalation=false; chưa drop ALL
  baseline          API server TỪ CHỐI: thiếu allowPrivilegeEscalation=false; chưa drop ALL
  restricted        chạy (UID 65532) → đọc /proc/&lt;app&gt;/root: ĐƯỢC
  netadmin          API server TỪ CHỐI: thêm capability NET_ADMIN,NET_RAW; thiếu allowPrivilegeEscalation=false; chưa drop ALL
  sysadmin          API server TỪ CHỐI: privileged; thiếu allowPrivilegeEscalation=false; chưa drop ALL</div>
<p>The simulation assumes busybox runs as root when no UID is set. It checks only the relevant Pod Security fields and ignores AppArmor, SELinux, Yama and any company admission policy. The output is in Vietnamese: “chạy” = runs, “TỪ CHỐI” = rejected, “ĐƯỢC” = allowed. Three things to read from it:</p>
<ul>
<li><code>general</code> is handy in an open namespace, but is rejected from the baseline level upward because of <code>SYS_PTRACE</code>.</li>
<li><code>restricted</code> does not pick a UID. The Pod must set <code>runAsUser</code> at Pod level (the temporary container inherits it), or you pass one through <code>--custom</code>.</li>
<li>To read <code>/proc/1/root</code> when <code>SYS_PTRACE</code> cannot help (not granted, or the debug container is non-root), <strong>both UID and GID</strong> must match the app.</li>
</ul>
<p><code>custom-uid.yaml</code> is a partial container spec, passed with <code>--custom</code> (it cannot change name, image or command):</p>
<pre><code class="language-yaml">securityContext:
  runAsUser: 65532
  runAsGroup: 65532</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/pod-khoa.yaml
kubectl wait -n bai-9-3-khoa --for=condition=Ready pod/labflow-api --timeout=180s

# this one MUST be rejected in a restricted namespace
kubectl debug -n bai-9-3-khoa -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=general -- sh

# this one is valid
kubectl debug -n bai-9-3-khoa -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=restricted -- sh

# for a Pod that sets no UID at Pod level
kubectl debug -n bai-9-3 -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=restricted --custom=k8s/custom-uid.yaml -- sh</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command is rejected by the API server, with a message mentioning PodSecurity and <code>SYS_PTRACE</code>. The other two get in; <code>id</code> shows UID 65532 and <code>ls /proc/1/root/</code> works. <strong>Done when:</strong> you can explain why the first fails and the second passes.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “Permission denied means the image is broken”.</strong> The first suspect is a temporary container with a different UID/GID from the app and no <code>SYS_PTRACE</code> (or one that has no effect because the container is non-root). Type <code>id</code> inside it, compare with the app's <code>runAsUser</code>/<code>runAsGroup</code>, and only then suspect something else. Do not jump straight to <code>sysadmin</code>.</p></div>

<h3>8. The app dies at startup: inspect a copy</h3>
<p>For a Pod in <code>CrashLoopBackOff</code> (die, wait, restart, die) a temporary container helps little: there is no living app process to look at. A real cuongthai.com example: on 18 August 2026 the backend image was built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine); the build was green, the swap was green, then it restarted forever and the API returned 502 for about seven minutes. For that kind of fault you want to <strong>start that very image without letting it run the app</strong>, then look around and run steps by hand. In production, of course, roll back first and investigate afterwards.</p>
<p><code>--copy-to</code> creates a new Pod copied from the old one and lets you change the start command (<code>--container=… -- command</code>) or the image (<code>--set-image</code>). Distroless has a <code>debug-nonroot</code> tag with a busybox shell:</p>
<pre><code class="language-bash"># inspect a copy of the distroless Pod: image with a shell, app not started
kubectl debug -n bai-9-3 labflow-api -it --copy-to=labflow-api-soi &#92;
  --set-image=api=gcr.io/distroless/nodejs22-debian13:debug-nonroot &#92;
  --container=api --profile=general -- sh

# create a crash-looping Pod to practise on
kubectl run -n bai-9-3 hong --image=busybox:1.36 -- sh -c 'echo thieu cau hinh; exit 1'
kubectl debug -n bai-9-3 hong -it --copy-to=hong-soi --container=hong --profile=general -- sh

# copies do not disappear by themselves
kubectl delete pod -n bai-9-3 labflow-api-soi hong-soi hong</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>labflow-api-soi</code> gives a shell prompt and <code>DEMO_TOKEN</code> is still there. Pod <code>hong</code> enters CrashLoopBackOff, while <code>hong-soi</code> gives you a shell because the fatal command was replaced. <strong>Done when:</strong> after the delete, <code>kubectl get pods -n bai-9-3</code> shows no copy.</p></div>
<p><code>--target</code> cannot be combined with <code>--copy-to</code>. Copies have <code>--share-processes</code> instead (on by default). A copy is also scheduled from scratch and may land on another node; add <code>--same-node</code> if you suspect the node. How the copy differs from the original:</p>
<pre><code class="language-bash">node 05-ban-sao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34 (pkg/cmd/debug)
cờ --keep-labels: tắt
nhãn                       gốc: {"app":"labflow-api"}                  | bản sao: {}
image                      gốc: nodejs22-debian13:nonroot              | bản sao: nodejs22-debian13:debug-nonroot
lệnh chạy                  gốc: node (ENTRYPOINT)                      | bản sao: sh
readinessProbe             gốc: có                                     | bản sao: không
livenessProbe              gốc: có                                     | bản sao: không
chung PID                  gốc: false                                  | bản sao: true
DEMO_TOKEN                 gốc: có                                     | bản sao: có
Service labflow-api chọn   gốc: CÓ                                     | bản sao: KHÔNG</div>
<p>The simulation only transforms the manifest the way kubectl does with <code>--profile=general</code>; it creates no Pod. In the output “gốc” is the original, “bản sao” the copy. Losing the labels is <em>deliberate</em>: a Service selects Pods by label (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>), so users are not sent to your test copy. Probes are removed too, so the kubelet does not kill your shell.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “the copy is just a toy”.</strong> It keeps environment variables, Secrets and volumes: it still connects to the real database. If you copy a notification <em>worker</em> and let it run its original command, it takes real jobs and sends real messages (a worker pulls from a queue, no Service needed). And with <code>--keep-labels</code>, a Service may push users into the half-dismantled copy. For a Pod managed by a Deployment there is one more risk: the copy also keeps the <code>pod-template-hash</code> label, so it matches the ReplicaSet's selector, gets adopted by the ReplicaSet, and because there is now one replica too many a Pod will be deleted, possibly the very copy you are inspecting.</p></div>
<p>cuongthai.com has met a relative of this: on 10 October 2026, test/dev runs on a personal machine with real storage keys left test junk in the production bucket, and an automated run sent real emails out. A “side environment” holding real keys acts for real.</p>

<h3>9. When the node is suspect</h3>
<p>A full node disk, odd system logs, a misbehaving kubelet: no container in your Pod can see these. <code>kubectl debug node/…</code> creates a Pod on that very node. What that Pod gets depends on <code>--profile</code> (per <code>profiles.go</code> in 1.34):</p>
<table><thead><tr><th>--profile</th><th>Host network, PID, IPC</th><th>Node disk at <code>/host</code></th></tr></thead><tbody>
<tr><td><code>legacy</code>, <code>general</code></td><td>Yes</td><td>Yes</td></tr>
<tr><td><code>sysadmin</code> (also <code>privileged</code>)</td><td>Yes</td><td>Yes</td></tr>
<tr><td><code>netadmin</code></td><td>Yes</td><td>No</td></tr>
<tr><td><code>baseline</code>, <code>restricted</code></td><td>No</td><td>No</td></tr>
</tbody></table>
<p>For <code>chroot /host</code>, use <code>--profile=sysadmin</code> as in the command below. <code>general</code> and <code>legacy</code> still give you <code>/host</code>, but the Pod is not privileged and the documentation warns that <code>chroot /host</code> may fail.</p>
<pre><code class="language-bash">kubectl get nodes
kubectl debug -n bai-9-3 node/labflow-worker -it --image=busybox:1.36 --profile=sysadmin
# inside the debug Pod:
chroot /host
df -h
ls /var/log/pods
exit
exit
# find the node-debugger-… Pod and delete it yourself
kubectl get pods -n bai-9-3
kubectl delete pod -n bai-9-3 &lt;ten-pod-node-debugger&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> replace the node name with one from <code>kubectl get nodes</code>. <code>df -h</code> prints the node's disks (with kind a “node” is a Docker container) and <code>/var/log/pods</code> has a directory per Pod. The <code>node-debugger-…</code> Pod remains after you exit. <strong>Done when:</strong> you deleted it and it is gone from the list.</p></div>
<div class="callout danger"><p>With <code>sysadmin</code> this Pod is <strong>root on the server</strong>. Anyone who can create a privileged Pod, or one mounting the node disk, in a namespace that Pod Security does not restrict can do the same without <code>kubectl debug</code>. Node-level incidents (full disk, IP exhaustion) continue in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">lesson 9.4</a>.</p></div>

<h3>10. The attacker's view: debug permission is permission to read secrets</h3>
<p>You just read the app's <code>DEMO_TOKEN</code> without any <code>get secrets</code> permission. If that token were a database password coming from a Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>), it would sit in the process the same way. An attacker holding the account of an intern with debug rights would add a temporary container with their own image, read environment variables and tokens, and call internal services from the Pod's own IP (NetworkPolicy works per Pod, so it still lets the traffic through).</p>
<p>Secret files too: because <code>--custom</code> can declare <code>volumeMounts</code> (section 6), anyone with debug rights can mount the Pod's Secret volumes into their own container and read them, again without <code>get secrets</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC</span><span class="lz-v">Who may <code>patch pods/ephemeralcontainers</code>, use <code>pods/attach</code>, <code>pods/exec</code>, create Pods.</span></div>
<div class="lz-layer"><span class="lz-k">Pod Security</span><span class="lz-v">Temporary containers are reviewed too: <code>SYS_PTRACE</code> and <code>privileged</code> can be blocked when the namespace enforces the baseline or restricted level.</span></div>
<div class="lz-layer"><span class="lz-k">Image policy</span><span class="lz-v">Allow debug images only from an approved registry (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Audit log</span><span class="lz-v">The API server records who added which container, if the company enables and keeps it.</span></div>
</div>
<p>The documentation says an administrator must grant <code>patch</code> on <code>pods/ephemeralcontainers</code> before a user can add one. A narrow practice Role, with a RoleBinding for the made-up user <code>intern-lan</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>):</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: go-loi-tam
  namespace: bai-9-3
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get"]
  - apiGroups: [""]
    resources: ["pods/ephemeralcontainers"]
    verbs: ["patch"]
  - apiGroups: [""]
    resources: ["pods/attach"]
    verbs: ["get", "create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: go-loi-tam
  namespace: bai-9-3
subjects:
  - kind: User
    name: intern-lan
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: go-loi-tam
  apiGroup: rbac.authorization.k8s.io</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/role-go-loi.yaml
kubectl auth can-i patch pods --subresource=ephemeralcontainers -n bai-9-3 --as=intern-lan
kubectl auth can-i patch pods --subresource=ephemeralcontainers -n bai-9-3-khoa --as=intern-lan
kubectl auth can-i get secrets -n bai-9-3 --as=intern-lan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>yes</code>, <code>no</code>, <code>no</code> in that order. <strong>Done when:</strong> you get exactly those answers and can say why the last <code>no</code> does not protect a secret already inside a process.</p></div>
<p><strong>A real case:</strong> CVE-2018-1002105 (December 2018) was a flaw in how the API server proxied connections. According to the official issue, in clusters granting exec/attach/port-forward to users who should not have full kubelet access, those users could escalate to the kubelet API; the built-in <code>admin</code>/<code>edit</code> roles include these permissions. Fixed in 1.10.11, 1.11.5 and 1.12.3. Lesson: permission to “get inside a Pod” is not a small one, and clusters must be upgraded to receive fixes.</p>

<h3>11. Which one to choose</h3>
<table><thead><tr><th>Symptom</th><th>Start with</th></tr></thead><tbody>
<tr><td>No idea yet</td><td><code>describe</code>, events, <code>logs</code>, metrics. Many faults need no entry into the Pod.</td></tr>
<tr><td>App runs but calls to another service fail</td><td>Temporary container: <code>nslookup</code>, <code>wget</code> from the Pod's own network</td></tr>
<tr><td>Need the config file the app actually sees</td><td>Temporary container with <code>--target</code>, then <code>/proc/1/root</code>. Pod with shared PID: type <code>ps</code>, find the PID of <code>node</code>, use <code>/proc/&lt;PID&gt;/root</code></td></tr>
<tr><td>Dies at startup</td><td><code>logs --previous</code>, then <code>--copy-to</code> with another command</td></tr>
<tr><td>Many Pods on one node fail together</td><td><code>debug node/…</code> (needs high privilege, ask whoever is on call)</td></tr>
</tbody></table>

<h3>cuongthai.com: how it works with Compose, and when you need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS. The “bring your tools in” idea already works with Docker: start a temporary container that borrows the network and PID space of a running one. (Not run in this lesson — it needs Docker; replace <code>&lt;container&gt;</code> with a name from <code>docker ps</code>.)</p>
<pre><code class="language-bash">docker run --rm -it --pid=container:&lt;container&gt; --network=container:&lt;container&gt; &#92;
  --cap-add=SYS_PTRACE busybox:1.36 sh</code></pre>
<p>The differences: <code>--rm</code> removes the container completely on exit; whoever can run <code>docker</code> on the VPS effectively has root, with no per-task RBAC layer. For one VPS and one operator that is enough. Kubernetes temporary containers pay off when many people touch the cluster: you can grant exactly the debug right, in exactly one namespace, without handing out SSH keys to servers.</p>

<h3>How companies do it</h3>
<ul>
<li>There is an <strong>approved debug image</strong>, pinned and kept in an internal registry; no unknown images in production.</li>
<li>Developers usually have read-only access to production. Debug rights are granted temporarily during an incident and withdrawn afterwards.</li>
<li>Runbooks hold ready commands with an explicit <code>--profile</code>, plus cleanup: delete copies, delete <code>node-debugger-…</code> Pods, replace Pods that carry temporary containers.</li>
<li>No hand edits inside a container treated as the fix. Fix in Git, deploy through CI or GitOps.</li>
<li>Collect evidence (logs, config, timestamps) before deleting a Pod.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>Intern/fresher — “How do you debug an image without a shell?”</strong> Sample: check <code>logs</code> and events first; if you must get inside, <code>kubectl debug</code> adds a temporary container, with <code>--target</code> to see the app process. <em>Follow-up:</em> why not <code>apt install</code> in the running container? There is no package manager, and hand changes vanish with the Pod. <em>Common mistake:</em> “rebuild the image with bash and deploy”.</p>
<p><strong>1–2 years — “How does a temporary container differ from a sidecar and from --copy-to?”</strong> Sample: a sidecar is declared up front and lives with the Pod; a temporary container is added to a running Pod, with no probes, no resources, no restart; <code>--copy-to</code> is a new Pod. <em>Follow-up:</em> why use a copy for CrashLoopBackOff? There is no living app to inspect and you need another start command. <em>Common mistake:</em> saying the temporary container restarts the Pod.</p>
<p><strong>1–2 years — “You are in, but reading /proc/1/root says Permission denied?”</strong> Sample: compare UID/GID with the app, check whether the profile has <code>SYS_PTRACE</code>, whether the temporary container runs as root, and whether the namespace allows it. <em>Follow-up:</em> why is root in the temporary container still blocked? Root without <code>SYS_PTRACE</code> may not inspect another UID's process. <em>Common mistake:</em> asking for <code>privileged</code> at once.</p>
<p><strong>3+ years — “Design production debug access for a team of 20.”</strong> Sample: narrow per-namespace Roles, time-limited grants, Pod Security unchanged, debug images checked by admission, audit logs. <em>Follow-up:</em> why is denying <code>get secrets</code> not enough? Getting into a Pod reveals what the app holds. <em>Common mistake:</em> saying “give them the view role” without knowing it cannot add temporary containers.</p>

<h3>📦 Full code</h3>
<p>Keep the tree <code>chay/k8s-9-3-ephemeral/</code>. <code>k8s/pod.yaml</code>, <code>k8s/custom-uid.yaml</code> and <code>k8s/role-go-loi.yaml</code> are printed above. Run <code>npm install js-yaml@4</code> in the root folder, and the <code>node</code> and <code>kubectl</code> commands inside <code>chay/k8s-9-3-ephemeral/</code>.</p>
<p><code>k8s/namespaces.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-3
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-3-khoa
  labels:
    pod-security.kubernetes.io/enforce: restricted</code></pre>
<p><code>k8s/pod-khoa.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: bai-9-3-khoa
  labels:
    app: labflow-api
  annotations:
    owner: nhom-labflow
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 65532
    runAsGroup: 65532
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: gcr.io/distroless/nodejs22-debian13:nonroot
      args:
        - -e
        - |
          const s = require('node:http').createServer((q, r) =&gt; r.end('labflow ok'));
          s.listen(process.env.PORT || 3000);
          process.on('SIGTERM', () =&gt; process.exit(0));
      env:
        - name: DEMO_TOKEN
          value: khong-phai-bi-mat-that
      ports:
        - name: http
          containerPort: 3000
      readinessProbe:
        httpGet: { path: /, port: http }
      livenessProbe:
        httpGet: { path: /, port: http }
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p><code>k8s/service.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-9-3
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>01-co-hieu.mjs</code></p>
<pre><code class="language-javascript">// Real run: ask the local kubectl (client only, no cluster) about the flags of "debug" and "cp"
import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });

console.log(kubectl('version', '--client').split('&#92;n')[0]);
const lines = kubectl('debug', '--help').split('&#92;n');
for (const flag of ['--target=', '--copy-to=', '--share-processes=', '--keep-labels=', '--keep-liveness=', '--profile=']) {
  const i = lines.findIndex((l) =&gt; l.trim().startsWith(flag));
  if (i &lt; 0) continue;
  console.log(lines[i].trim());
  console.log('   ' + lines[i + 1].trim());
}
console.log('--- kubectl cp --help ---');
const cp = kubectl('cp', '--help').split('&#92;n');
const t = cp.findIndex((l) =&gt; l.includes("'tar'"));
console.log(cp.slice(t, t + 2).map((l) =&gt; l.trim()).join('&#92;n'));</code></pre>
<p><code>02-khong-shell.mjs</code></p>
<pre><code class="language-javascript">// Real run on your machine: what "no shell" means, and whether the code inside pod.yaml runs
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import yaml from 'js-yaml';

const pod = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'k8s/pod.yaml'), 'utf8'));
const api = pod.spec.containers[0];
console.log(&#96;&#36;{pod.kind}/&#36;{pod.metadata.name} image=&#36;{api.image}&#96;);

// PATH points to a missing directory: the OS finds no "sh" file to run
const emptyPath = { PATH: '/khong-co-gi' };
const sh = spawnSync('sh', ['-c', 'echo hi'], { env: emptyPath });
console.log('gọi "sh"          →', sh.error ? sh.error.message : 'chạy được');
// Calling an existing executable directly works, no shell needed
const node = spawnSync(process.execPath, ['-e', 'process.stdout.write("chạy được, không qua shell")'], { env: emptyPath, encoding: 'utf8' });
console.log('gọi thẳng node    →', node.stdout);

const app = spawn(process.execPath, api.args, { env: { PORT: '19901' }, stdio: 'inherit' });
const guard = setTimeout(() =&gt; app.kill('SIGKILL'), 8000);
try {
  await sleep(600);
  const res = await fetch('http://127.0.0.1:19901/', { signal: AbortSignal.timeout(2000) });
  console.log('GET /             →', res.status, await res.text());
} finally {
  const done = new Promise((ok) =&gt; app.once('exit', (code, signal) =&gt; ok({ code, signal })));
  app.kill('SIGTERM');
  const { code, signal } = await done;
  clearTimeout(guard);
  console.log(&#96;sau SIGTERM       → mã thoát &#36;{code}, tín hiệu &#36;{signal}&#96;);
}</code></pre>
<p><code>03-nhin-thay.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION: what each way into a Pod can see
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'k8s/pod.yaml';
const pod = yaml.load(fs.readFileSync(path.join(import.meta.dirname, file), 'utf8'));
const target = pod.spec.containers[0].name;
const shared = pod.spec.shareProcessNamespace === true;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/ và …/debug-application/debug-running-pod/');
console.log(&#96;Pod &#36;{pod.metadata.name}, container đích: &#36;{target}, shareProcessNamespace=&#36;{shared}&#96;);

const ways = [
  { name: 'debug (không --target)', samePod: true, seesProcess: shared, restartsApp: false },
  { name: &#96;debug --target=&#36;{target}&#96;, samePod: true, seesProcess: true, restartsApp: false },
  { name: 'debug --copy-to', samePod: false, seesProcess: false, restartsApp: false },
  { name: 'debug node/… ', samePod: false, seesProcess: true, restartsApp: false },
];
const yn = (b) =&gt; (b ? 'có' : 'không');
for (const w of ways) {
  const localhost = w.samePod ? 'có' : 'không';
  console.log(&#96;- &#36;{w.name.padEnd(24)} localhost của app: &#36;{localhost.padEnd(5)} | thấy tiến trình app đang chạy: &#36;{yn(w.seesProcess).padEnd(5)} | khởi động lại app gốc: &#36;{yn(w.restartsApp)}&#96;);
}</code></pre>
<p><code>04-profile.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION: kubectl debug profile × Pod Security level × UID. Edit the YAML and run again.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const IMAGE_UID = 0; // assumption: busybox runs as root unless a UID is set

// securityContext that kubectl 1.34 sets on an ephemeral debug container (pkg/cmd/debug/profiles.go)
const PROFILES = {
  legacy: {},
  general: { capabilities: { add: ['SYS_PTRACE'] } },
  baseline: {},
  restricted: {
    runAsNonRoot: true, allowPrivilegeEscalation: false,
    capabilities: { drop: ['ALL'] }, seccompProfile: { type: 'RuntimeDefault' },
  },
  netadmin: { capabilities: { add: ['NET_ADMIN', 'NET_RAW'] } },
  sysadmin: { privileged: true },
};
const BASELINE_ADD = ['AUDIT_WRITE', 'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'MKNOD',
  'NET_BIND_SERVICE', 'SETFCAP', 'SETGID', 'SETPCAP', 'SETUID', 'SYS_CHROOT'];

function admission(level, podSc, sc) {
  const why = [];
  if (level === 'privileged') return why;
  if (sc.privileged) why.push('privileged');
  const extra = (sc.capabilities?.add ?? []).filter((c) =&gt; !BASELINE_ADD.includes(c));
  if (extra.length) why.push(&#96;thêm capability &#36;{extra.join(',')}&#96;);
  if (level !== 'restricted') return why;
  if (sc.allowPrivilegeEscalation !== false) why.push('thiếu allowPrivilegeEscalation=false');
  if (!sc.capabilities?.drop?.includes('ALL')) why.push('chưa drop ALL');
  if ((sc.runAsNonRoot ?? podSc.runAsNonRoot) !== true) why.push('thiếu runAsNonRoot');
  if (!(sc.seccompProfile ?? podSc.seccompProfile)) why.push('thiếu seccompProfile');
  return why;
}

function run(file, level, profile, custom) {
  const pod = read(file)[0];
  const podSc = pod.spec.securityContext ?? {};
  const app = pod.spec.containers[0];
  const appUid = app.securityContext?.runAsUser ?? podSc.runAsUser;
  const appGid = app.securityContext?.runAsGroup ?? podSc.runAsGroup;
  const sc = { ...PROFILES[profile], ...(custom ? read(custom)[0].securityContext : {}) };
  const label = (profile + (custom ? '+custom' : '')).padEnd(17);

  const why = admission(level, podSc, sc);
  if (why.length) return console.log(&#96;  &#36;{label} API server TỪ CHỐI: &#36;{why.join('; ')}&#96;);
  const uid = sc.runAsUser ?? podSc.runAsUser ?? IMAGE_UID;
  const gid = sc.runAsGroup ?? podSc.runAsGroup ?? 0;
  if ((sc.runAsNonRoot ?? podSc.runAsNonRoot) &amp;&amp; uid === 0) {
    return console.log(&#96;  &#36;{label} được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0&#96;);
  }
  // /proc/&lt;pid&gt;/root: ptrace-style check — same UID and GID, or SYS_PTRACE (root) / privileged
  const tracer = uid === 0 &amp;&amp; (sc.privileged || sc.capabilities?.add?.includes('SYS_PTRACE'));
  const sameUser = uid === appUid &amp;&amp; gid === appGid;
  const bothRoot = uid === 0 &amp;&amp; appUid === 0;
  const canRead = tracer || sameUser || bothRoot;
  console.log(&#96;  &#36;{label} chạy (UID &#36;{uid}) → đọc /proc/&lt;app&gt;/root: &#36;{canRead ? 'ĐƯỢC' : 'Permission denied'}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34, Pod Security Standards và man proc_pid_root(5)');
for (const [file, level] of [['k8s/pod.yaml', 'privileged'], ['k8s/pod.yaml', 'baseline'], ['k8s/pod-khoa.yaml', 'restricted']]) {
  console.log(&#96;&#92;n&#36;{file} trong namespace mức &#36;{level}:&#96;);
  for (const p of Object.keys(PROFILES)) run(file, level, p);
  if (file === 'k8s/pod.yaml' &amp;&amp; level === 'baseline') run(file, level, 'restricted', 'k8s/custom-uid.yaml');
}</code></pre>
<p><code>05-ban-sao.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION: how "kubectl debug --copy-to … --profile=general" differs from the original Pod
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const pod = read('k8s/pod.yaml');
const svc = read('k8s/service.yaml');
const keepLabels = process.argv.includes('--keep-labels');

const copy = structuredClone(pod);
copy.metadata.name = 'labflow-api-soi';
if (!keepLabels) delete copy.metadata.labels;
delete copy.metadata.annotations;
copy.spec.shareProcessNamespace = true;
const c = copy.spec.containers[0];
delete c.readinessProbe;
delete c.livenessProbe;
c.image = 'gcr.io/distroless/nodejs22-debian13:debug-nonroot'; // --set-image=api=…
c.command = ['sh']; // --container=api -- sh
delete c.args;
c.securityContext = { ...c.securityContext, capabilities: { add: ['SYS_PTRACE'] } };

const matches = (p) =&gt; Object.entries(svc.spec.selector).every(([k, v]) =&gt; p.metadata.labels?.[k] === v);
const has = (v) =&gt; (v === undefined ? 'không' : 'có');
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34 (pkg/cmd/debug)');
console.log(&#96;cờ --keep-labels: &#36;{keepLabels ? 'BẬT' : 'tắt'}&#96;);
const rows = [
  ['nhãn', (p) =&gt; JSON.stringify(p.metadata.labels ?? {})],
  ['image', (p) =&gt; p.spec.containers[0].image.split('/').pop()],
  ['lệnh chạy', (p) =&gt; (p.spec.containers[0].command ?? ['node (ENTRYPOINT)']).join(' ')],
  ['readinessProbe', (p) =&gt; has(p.spec.containers[0].readinessProbe)],
  ['livenessProbe', (p) =&gt; has(p.spec.containers[0].livenessProbe)],
  ['chung PID', (p) =&gt; String(p.spec.shareProcessNamespace ?? false)],
  ['DEMO_TOKEN', (p) =&gt; has(p.spec.containers[0].env?.find((e) =&gt; e.name === 'DEMO_TOKEN'))],
  [&#96;Service &#36;{svc.metadata.name} chọn&#96;, (p) =&gt; (matches(p) ? 'CÓ' : 'KHÔNG')],
];
for (const [name, get] of rows) console.log(&#96;&#36;{name.padEnd(26)} gốc: &#36;{get(pod).padEnd(38)} | bản sao: &#36;{get(copy)}&#96;);</code></pre>
<p><code>06-doc-manifest.mjs</code> checks that every YAML file parses:</p>
<pre><code class="language-javascript">// Parse every manifest of the lesson to rule out indentation errors
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = path.join(import.meta.dirname, 'k8s');
for (const f of fs.readdirSync(dir).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;đoạn container (&#36;{Object.keys(d).join(',')})&#96;)).join(', ')}&#96;);
}</code></pre>
<div class="out">custom-uid.yaml: đoạn container (securityContext)
namespaces.yaml: Namespace/bai-9-3, Namespace/bai-9-3-khoa
pod-khoa.yaml: Pod/labflow-api
pod.yaml: Pod/labflow-api
role-go-loi.yaml: Role/go-loi-tam, RoleBinding/go-loi-tam
service.yaml: Service/labflow-api</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy the files, <code>cd chay/k8s-9-3-ephemeral</code> (stay there for all steps), run <code>node 06-doc-manifest.mjs</code> and then <code>node 02-khong-shell.mjs</code>.</li>
<li>Add the line <code>shareProcessNamespace: true</code> right under <code>spec:</code> in <code>k8s/pod.yaml</code>, predict which row changes, run <code>node 03-nhin-thay.mjs</code>. Remove the line afterwards.</li>
<li>Change <code>runAsGroup</code> in <code>k8s/custom-uid.yaml</code> to <code>0</code>, run <code>node 04-profile.mjs</code>, then restore 65532.</li>
<li>Run <code>node 05-ban-sao.mjs --keep-labels</code> and explain the risk in the last row.</li>
<li>With a kind cluster: do sections 5, 7 and 8, then <code>kubectl delete namespace bai-9-3 bai-9-3-khoa</code>.</li>
</ol><p><strong>Done when:</strong> in step 2 the row “debug (không --target)” now sees the process: <code>có</code> (yes); in step 3 the <code>restricted+custom</code> row becomes <code>Permission denied</code>; in step 4 the copy's Service row becomes <code>CÓ</code> (yes); on the cluster you read the app's response from a temporary container.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ephemeral container</span><span class="v">A container added to a running Pod for debugging, never restarted.</span></div>
<div class="kv"><span class="k">Distroless</span><span class="v">Only the app and runtime, no shell.</span></div>
<div class="kv"><span class="k">Target</span><span class="v">The container whose process space you join.</span></div>
<div class="kv"><span class="k">PID namespace</span><span class="v">Decides which processes you can see.</span></div>
<div class="kv"><span class="k">Profile</span><span class="v">Preset securityContext for the debug container.</span></div>
<div class="kv"><span class="k">SYS_PTRACE</span><span class="v">Allows inspecting another user's processes.</span></div>
<div class="kv"><span class="k">Subresource</span><span class="v">A separate door in the API with its own permission.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Without a shell, <code>exec</code> has nothing to run; bring tools in with <code>kubectl debug</code>.</li>
<li>A temporary container shares the app's network; add <code>--target</code> for processes and use the app's <code>/proc/&lt;PID&gt;/root</code> for files (the PID is 1 only when PID sharing is not enabled for the whole Pod).</li>
<li>It cannot be removed: it stays until the Pod is deleted.</li>
<li>For an app that dies at startup use <code>--copy-to</code>, remembering the copy holds real keys and must be deleted by you.</li>
<li>Always state <code>--profile</code>, because the default differs between kubectl versions.</li>
<li>Debug permission is permission to read the app's secrets: grant it narrowly and keep a trail.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Ephemeral Containers</span><span class="lc-sub">What they are, their limits and required permission.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debug Running Pods</span><span class="lc-sub">Every use of kubectl debug, including copies, nodes and profiles.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/generated/kubectl_debug/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl debug reference</span><span class="lc-sub">Flags of the current version.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/share-process-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Share Process Namespace</span><span class="lc-sub">What changes when PID is shared.</span></span>
</a>
<a class="link-card" href="https://github.com/GoogleContainerTools/distroless" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Distroless</span><span class="lc-sub">What is in the images, debug and nonroot tags.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man5/proc_pid_root.5.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">man proc_pid_root(5)</span><span class="lc-sub">The permission check behind /proc/PID/root.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105</span><span class="lc-sub">Official issue: who was affected and the fixes.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Gỡ lỗi</span>
<h2>Image không có shell vẫn soi được: mang đồ nghề vào Pod thay vì nhét sẵn vào image</h2>
<p class="lead">App đang trả lỗi, bạn gõ <code>kubectl exec … -- sh</code> và bị từ chối vì trong image không có <code>sh</code>. Học xong, bạn thêm được một container gỡ lỗi tạm bằng <code>kubectl debug</code>, nhìn được mạng, tiến trình và tệp của app, soi được Pod đang chết lặp, và biết vì sao quyền này phải được giữ chặt.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-1-namespaces">Hệ điều hành 12.1</a>: container là tiến trình bị nhìn qua các <strong>namespace</strong> (không gian tên của nhân Linux: mỗi loại che một phần thế giới, như mạng hay danh sách tiến trình).</p></div>
<p>Trong khoá này, cách dùng <code>exec</code> nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">bài 1.2</a>, cây chẩn đoán ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>. Bài này đi tiếp: làm gì khi <code>exec</code> không dùng được.</p>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Chữ “namespace” trong bài có hai nghĩa: <em>namespace của Kubernetes</em> (ngăn chứa đối tượng, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>) và <em>namespace của Linux</em> (mạng, PID). Bài ghi rõ khi cần.</p>
<div class="callout ok"><p><strong>Đứng ở đâu khi gõ lệnh:</strong> cài <code>js-yaml</code> ở thư mục gốc (thư mục chứa <code>chay/</code>), rồi gõ <code>cd chay/k8s-9-3-ephemeral</code>. Mọi lệnh <code>node</code> và <code>kubectl</code> trong bài đều gõ từ thư mục này. Mở terminal mới thì <code>cd</code> lại.</p></div>

<h3>1. Bếp không có dao: image không shell là gì</h3>
<p><strong>Liên tưởng:</strong> một chi nhánh quán ăn quy định bếp chỉ để đúng dụng cụ nấu món đang bán. Không tua vít, không kìm. Kẻ trộm lẻn vào cũng không có gì để phá. Nhưng khi bếp hỏng, thợ sửa phải <strong>tự mang hộp đồ nghề tới</strong>, làm xong thì mang về.</p>
<p><strong>Distroless</strong> (không kèm bản phân phối Linux đầy đủ) là kiểu image như vậy: theo trang của dự án, nó chỉ chứa ứng dụng và phần runtime (môi trường chạy) mà ứng dụng cần, <em>không có shell</em> (trình nhận lệnh như <code>sh</code>, <code>bash</code>) và không có trình quản lý gói. Ít thứ trong image thì ít thứ phải vá, và kẻ đột nhập có ít công cụ hơn. Phần chọn ảnh nền sẽ học kỹ ở khoá bảo mật container (đang soạn).</p>
<p><code>kubectl exec</code> không tự mang theo lệnh nào. Nó chỉ nhờ hệ thống chạy <strong>một tệp có sẵn trong container đích</strong>. Chương trình dưới đây chạy thật trên máy soạn, tái hiện ý đó bằng hệ điều hành, không cần Docker. Nó cũng chạy đúng đoạn mã nằm trong <code>pod.yaml</code> của bài:</p>
<pre><code class="language-bash">node 02-khong-shell.mjs</code></pre>
<div class="out">Pod/labflow-api image=gcr.io/distroless/nodejs22-debian13:nonroot
gọi "sh"          → spawnSync sh ENOENT
gọi thẳng node    → chạy được, không qua shell
GET /             → 200 labflow ok
sau SIGTERM       → mã thoát 0, tín hiệu null</div>
<p><code>ENOENT</code> nghĩa là “không có tệp đó”. Không phải thiếu quyền, cũng không phải app hỏng. Hệ quả kéo theo: <code>kubectl cp</code> cũng hỏng nếu image thiếu <code>tar</code> (xem output ở mục 7). Probe kiểu <code>exec</code> cũng đòi lệnh có trong image, còn probe <code>httpGet</code> thì không, vì kubelet tự gọi HTTP (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>).</p>
<div class="callout warn"><p>Cách chữa sai hay gặp: đổi image sang bản đầy đủ rồi deploy lại “cho dễ gỡ lỗi”. Deploy lại là thay Pod mới, và <strong>hiện trường của lỗi mất theo Pod cũ</strong>: bộ nhớ, kết nối đang treo, tệp tạm.</p></div>

<h3>2. Một lệnh, ba cách vào</h3>
<p><code>kubectl debug</code> làm được ba việc khác hẳn nhau, tuỳ bạn gõ gì sau nó:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Container tạm trong Pod đang chạy</div><div class="lz-nsub">Thợ mang đồ nghề vào đúng bếp đang nấu. Không khởi động lại app. Dùng khi app còn sống.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bản sao của Pod (--copy-to)</div><div class="lz-nsub">Dựng một bếp thử y hệt rồi tha hồ tháo. Đổi được image, lệnh khởi động. Dùng khi app chết ngay lúc bật.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pod gỡ lỗi trên node (node/…)</div><div class="lz-nsub">Thợ kiểm tra cả toà nhà: đĩa, log hệ thống của máy chủ. Dùng khi nghi lỗi ở node, không phải ở app.</div></div></div>
</div>
<p><strong>Ephemeral container</strong> (container tạm, “ephemeral” nghĩa là chóng tàn) là cách số 1. Theo tài liệu, tính năng ổn định từ Kubernetes 1.25. Nó nằm <em>trong cùng Pod</em> với app, nên dùng chung mạng và địa chỉ IP của Pod: từ đó gọi <code>127.0.0.1:3000</code> là tới app.</p>

<h3>3. Bạn đang ở đâu trong cụm</h3>
<p>Khi bạn gõ <code>kubectl debug</code> vào một Pod đang chạy, scheduler không tham gia, vì Pod đã nằm trên node rồi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">Soạn container mới</span><span class="lz-d">Gửi yêu cầu PATCH vào đường con riêng của Pod: <code>ephemeralcontainers</code>.</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Kiểm quyền và luật nhận</span><span class="lz-d">RBAC hỏi “bạn được patch đường con này không”, rồi admission (Pod Security, chính sách ảnh) xét. Đạt thì ghi vào etcd.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Thấy Pod đổi</span><span class="lz-d">Kéo image gỡ lỗi nếu node chưa có.</span></div>
<div class="lz-step"><span class="lz-k">container runtime</span><span class="lz-t">Chạy cạnh app</span><span class="lz-d">Dùng chung mạng của Pod; nếu có <code>--target</code> thì vào cả không gian PID của container đích.</span></div>
<div class="lz-step"><span class="lz-k">kubectl attach</span><span class="lz-t">Nối bàn phím của bạn vào</span><span class="lz-d">Đi qua API server tới kubelet. Có <code>-it</code> thì bước này tự chạy.</span></div>
</div>
<p>Trường <code>ephemeralContainers</code> không khai được lúc tạo Pod, và không sửa được bằng <code>kubectl edit</code>. Chỉ đường con nói trên thêm được nó.</p>

<h3>4. Luật của container tạm</h3>
<table><thead><tr><th>Điều bị cấm hoặc không có</th><th>Nghĩa là gì với bạn</th></tr></thead><tbody>
<tr><td>Không <code>ports</code>, không probe, không <code>lifecycle</code></td><td>Nó không phải để phục vụ request.</td></tr>
<tr><td>Không khai <code>resources</code></td><td>Không được giữ chỗ riêng. Tài liệu cảnh báo kubelet có thể đuổi (evict) cả Pod nếu container tạm làm Pod vượt phần tài nguyên đã cấp.</td></tr>
<tr><td>Không bao giờ được khởi động lại</td><td>Bạn <code>exit</code> là nó kết thúc. Muốn nữa thì thêm cái mới, tên khác.</td></tr>
<tr><td>Không sửa, không xoá được sau khi thêm</td><td>Nó nằm lại trong Pod tới khi Pod bị xoá.</td></tr>
<tr><td>Không mount kiểu <code>subPath</code></td><td>Gắn volume vẫn được: <code>kubectl debug</code> không có cờ riêng, nhưng mảnh <code>--custom</code> (mục 7) khai được <code>volumeMounts</code> trỏ tới volume đã có của Pod (không dùng <code>subPath</code>).</td></tr>
<tr><td>Static pod (Pod do kubelet đọc từ tệp trên node)</td><td>Không hỗ trợ.</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “gỡ lỗi xong rồi, container tạm tự biến mất”.</strong> Nó dừng chạy nhưng vẫn còn trong khai báo của Pod, kèm image bạn đã dùng. Muốn sạch thì xoá Pod để controller (bộ điều khiển, ví dụ Deployment) dựng Pod mới, <em>sau khi</em> đã lấy đủ bằng chứng. Với Pod trần như trong bài, xoá là mất hẳn.</p></div>

<h3>5. Chạy thử từng bước: soi một Pod distroless trên kind</h3>
<p>Chép tệp từ mục 📦. Vẫn đứng trong <code>chay/k8s-9-3-ephemeral</code>. LabFlow API thu nhỏ chạy trên image distroless Node 22, có một biến <code>DEMO_TOKEN</code> giả để lát nữa thấy rủi ro.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: bai-9-3
  labels:
    app: labflow-api
  annotations:
    owner: nhom-labflow
spec:
  containers:
    - name: api
      image: gcr.io/distroless/nodejs22-debian13:nonroot
      args:
        - -e
        - |
          const s = require('node:http').createServer((q, r) =&gt; r.end('labflow ok'));
          s.listen(process.env.PORT || 3000);
          process.on('SIGTERM', () =&gt; process.exit(0));
      env:
        - name: DEMO_TOKEN
          value: khong-phai-bi-mat-that
      ports:
        - name: http
          containerPort: 3000
      readinessProbe:
        httpGet: { path: /, port: http }
      livenessProbe:
        httpGet: { path: /, port: http }
      securityContext:
        runAsUser: 65532
        runAsGroup: 65532</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/namespaces.yaml
kubectl apply -f k8s/pod.yaml -f k8s/service.yaml
kubectl wait -n bai-9-3 --for=condition=Ready pod/labflow-api --timeout=180s

# thử cách cũ trước
kubectl exec -n bai-9-3 -it labflow-api -- sh

# thêm container tạm tên soi1, nhắm vào container api
kubectl debug -n bai-9-3 -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=general -c soi1 -- sh</code></pre>
<p>Giờ bạn đang ở trong container busybox. Gõ:</p>
<pre><code class="language-bash">ps                                   # tiến trình của app
wget -qO- http://127.0.0.1:3000/     # gọi app qua mạng chung của Pod
ls /proc/1/root/                     # hệ tệp của container api
tr '&#92;0' '&#92;n' &lt; /proc/1/environ | grep DEMO
exit</code></pre>
<p>Rồi nhìn lại Pod:</p>
<pre><code class="language-bash">kubectl get pod -n bai-9-3 labflow-api -o jsonpath='{.spec.ephemeralContainers[*].name}'
kubectl describe pod -n bai-9-3 labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>exec</code> báo lỗi vì không tìm thấy <code>sh</code>. Trong container tạm, <code>ps</code> có tiến trình <code>node</code> (PID 1), <code>wget</code> in <code>labflow ok</code>, <code>ls</code> liệt kê được thư mục gốc của app, dòng cuối in <code>DEMO_TOKEN=…</code>. Lệnh jsonpath in <code>soi1</code>; <code>describe</code> có mục Ephemeral Containers, và số lần khởi động lại của <code>api</code> không tăng. <strong>Đạt khi:</strong> bạn đọc được phản hồi của app và tiến trình <code>node</code> từ container khác mà <code>api</code> vẫn Running.</p></div>
<p>Không cần phiên tương tác (ví dụ viết vào runbook): chạy một lệnh rồi đọc log của container tạm.</p>
<pre><code class="language-bash">kubectl debug -n bai-9-3 labflow-api --image=busybox:1.36 --target=api &#92;
  --profile=general -c soi2 -- wget -qO- http://127.0.0.1:3000/
kubectl logs -n bai-9-3 labflow-api -c soi2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> log của <code>soi2</code> là <code>labflow ok</code> (chờ vài giây nếu image đang được kéo). <strong>Đạt khi:</strong> đọc được kết quả mà không cần <code>attach</code>.</p></div>
<p>Rớt mạng giữa chừng mà container tạm còn chạy thì nối lại bằng <code>kubectl attach -n bai-9-3 labflow-api -c soi1 -it</code>. Không đặt <code>-c</code> thì kubectl tự sinh tên <code>debugger-</code> kèm 5 ký tự ngẫu nhiên.</p>

<h3>6. Nhìn thấy gì, không thấy gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mạng</span><span class="lz-v">Luôn chung cả Pod: cùng IP, cùng localhost, cùng bảng DNS.</span></div>
<div class="lz-layer"><span class="lz-k">Tiến trình (PID)</span><span class="lz-v">Mặc định mỗi container một không gian riêng. <code>--target=api</code> xin vào không gian của <code>api</code> (container runtime phải hỗ trợ).</span></div>
<div class="lz-layer"><span class="lz-k">Hệ tệp</span><span class="lz-v">Luôn riêng. Muốn xem tệp của app phải đi vòng qua <code>/proc/&lt;PID&gt;/root</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Volume</span><span class="lz-v">Không tự gắn vào container tạm. Xem được qua đường vòng ở trên, hoặc tự gắn bằng <code>--custom</code>.</span></div>
</div>
<p>Về volume: <code>kubectl debug</code> không có cờ riêng, nhưng mảnh <code>--custom</code> khai được <code>volumeMounts</code> trỏ tới volume đã có của Pod (không dùng <code>subPath</code>). Ví dụ Pod có volume tên <code>cau-hinh</code> (Pod trong bài không có volume này) thì tệp đưa vào <code>--custom</code> là:</p>
<pre><code class="language-yaml">volumeMounts:
  - name: cau-hinh      # tên trong spec.volumes của Pod
    mountPath: /xem     # thư mục trong container tạm
    readOnly: true</code></pre>
<pre><code class="language-bash">node 03-nhin-thay.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/ và …/debug-application/debug-running-pod/
Pod labflow-api, container đích: api, shareProcessNamespace=false
- debug (không --target)   localhost của app: có    | thấy tiến trình app đang chạy: không | khởi động lại app gốc: không
- debug --target=api       localhost của app: có    | thấy tiến trình app đang chạy: có    | khởi động lại app gốc: không
- debug --copy-to          localhost của app: không | thấy tiến trình app đang chạy: không | khởi động lại app gốc: không
- debug node/…             localhost của app: không | thấy tiến trình app đang chạy: có    | khởi động lại app gốc: không</div>
<p>Mô phỏng này chỉ giữ các quy tắc về mạng và PID. Nó bỏ qua runtime không hỗ trợ <code>--target</code>: khi đó tài liệu API ghi kết quả là <em>không xác định</em>. Vì vậy luôn gõ <code>ps</code> để tự kiểm trước khi tin.</p>
<p>Còn một lựa chọn khai từ đầu: <code>shareProcessNamespace: true</code> trong <code>spec</code>, mọi container trong Pod thấy tiến trình của nhau. Đổi lại, app không còn là PID 1, và tiến trình (kể cả tham số, biến môi trường) lộ cho container hàng xóm, chỉ còn quyền Unix che. Đừng bật chỉ để “lỡ cần gỡ lỗi”.</p>

<h3>7. Đọc tệp của app và chuyện profile</h3>
<p><code>/proc</code> là thư mục ảo nơi Linux kể về các tiến trình. <code>/proc/1/root</code> là “cửa sau” nhìn vào hệ tệp của tiến trình số 1. Nhân Linux chỉ mở cửa khi người nhìn qua được phép kiểm kiểu <strong>ptrace</strong> (quyền soi tiến trình khác). Nói gọn: cùng người dùng (UID) và cùng nhóm (GID) với tiến trình đích, hoặc có capability (mảnh quyền của root) <code>SYS_PTRACE</code>. Nhưng <code>SYS_PTRACE</code> chỉ giúp khi container gỡ lỗi chạy bằng root; non-root thì phải khớp UID và GID.</p>
<p>Vì sao: capability được thêm cho một tiến trình non-root thường không có hiệu lực. Mà container tạm thừa hưởng <code>runAsUser</code> khai ở cấp Pod, nên <code>--profile=general</code> chưa chắc đọc được. Ví dụ app chạy UID 65532, GID 65532:</p>
<table><thead><tr><th>Container gỡ lỗi chạy bằng</th><th>Đọc được <code>/proc/&lt;PID&gt;/root</code> của app?</th></tr></thead><tbody>
<tr><td>root, có <code>SYS_PTRACE</code></td><td>Được</td></tr>
<tr><td>root, không có <code>SYS_PTRACE</code></td><td>Không</td></tr>
<tr><td>UID 65532, GID 65532</td><td>Được, không cần capability</td></tr>
<tr><td>UID 1000 (non-root), profile <code>general</code></td><td>Thường là không: <code>SYS_PTRACE</code> không có hiệu lực</td></tr>
</tbody></table>
<p><strong>Số 1 không phải lúc nào cũng là app.</strong> Khi Pod bật <code>shareProcessNamespace</code>, hoặc trong bản sao <code>--copy-to</code> (mục 8) mà app còn chạy ở đó, PID 1 là tiến trình giữ chỗ của Pod, nên <code>/proc/1/root</code> và <code>/proc/1/environ</code> không phải của app. Cách làm: gõ <code>ps</code>, tìm PID của <code>node</code>, rồi dùng <code>/proc/&lt;PID&gt;/root</code>:</p>
<pre><code class="language-bash">ps                          # tìm dòng chạy node, đọc số PID ở đầu dòng
APP_PID=7                   # ví dụ: thay 7 bằng PID bạn vừa thấy
ls /proc/$APP_PID/root/
tr '&#92;0' '&#92;n' &lt; /proc/$APP_PID/environ | grep DEMO</code></pre>
<p><strong>Profile</strong> (bộ cài đặt sẵn) của <code>kubectl debug</code> quyết định container tạm được quyền gì. Theo mã nguồn kubectl nhánh 1.34, với container tạm:</p>
<table><thead><tr><th>--profile</th><th>Đặt gì vào container tạm</th></tr></thead><tbody>
<tr><td><code>legacy</code></td><td>Không đặt gì</td></tr>
<tr><td><code>general</code></td><td>Thêm <code>SYS_PTRACE</code></td></tr>
<tr><td><code>baseline</code></td><td>Không thêm quyền</td></tr>
<tr><td><code>restricted</code></td><td>Đòi không root, bỏ hết capability, cấm leo thang, seccomp <code>RuntimeDefault</code></td></tr>
<tr><td><code>netadmin</code></td><td>Thêm <code>NET_ADMIN</code>, <code>NET_RAW</code> (cấu hình mạng, bắt gói tin)</td></tr>
<tr><td><code>sysadmin</code></td><td><code>privileged: true</code> (gần như toàn quyền trên node)</td></tr>
</tbody></table>
<p>Mặc định của <code>--profile</code> <em>đổi theo phiên bản</em>. Đây là output thật của kubectl trên máy soạn:</p>
<pre><code class="language-bash">node 01-co-hieu.mjs</code></pre>
<div class="out">Client Version: v1.34.1
--target='':
   When using an ephemeral container, target processes in this container name.
--copy-to='':
   Create a copy of the target Pod with this name.
--share-processes=true:
   When used with '--copy-to', enable process namespace sharing in the copy.
--keep-labels=false:
   If true, keep the original pod labels.(This flag only works when used with '--copy-to')
--keep-liveness=false:
   If true, keep the original pod liveness probes.(This flag only works when used with '--copy-to')
--profile='legacy':
   Options are "legacy", "general", "baseline", "netadmin", "restricted" or "sysadmin".
--- kubectl cp --help ---
# Requires that the 'tar' binary is present in your container
# image.  If 'tar' is not present, 'kubectl cp' will fail.</div>
<p>Bản 1.34.1 này in mặc định <code>legacy</code> (và đã hết hỗ trợ). Trang tham chiếu hiện hành, đọc ngày 09/12/2026, ghi mặc định <code>general</code>. Bài học: <strong>luôn viết rõ <code>--profile</code></strong> trong lệnh và runbook.</p>
<p>Giờ ghép ba thứ: profile, mức Pod Security của namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">bài 8.3</a>) và UID. <code>pod-khoa.yaml</code> là cùng app nhưng đã siết đạt mức restricted:</p>
<pre><code class="language-bash">node 04-profile.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34, Pod Security Standards và man proc_pid_root(5)

k8s/pod.yaml trong namespace mức privileged:
  legacy            chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  general           chạy (UID 0) → đọc /proc/&lt;app&gt;/root: ĐƯỢC
  baseline          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  restricted        được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0
  netadmin          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  sysadmin          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: ĐƯỢC

k8s/pod.yaml trong namespace mức baseline:
  legacy            chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  general           API server TỪ CHỐI: thêm capability SYS_PTRACE
  baseline          chạy (UID 0) → đọc /proc/&lt;app&gt;/root: Permission denied
  restricted        được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0
  netadmin          API server TỪ CHỐI: thêm capability NET_ADMIN,NET_RAW
  sysadmin          API server TỪ CHỐI: privileged
  restricted+custom chạy (UID 65532) → đọc /proc/&lt;app&gt;/root: ĐƯỢC

k8s/pod-khoa.yaml trong namespace mức restricted:
  legacy            API server TỪ CHỐI: thiếu allowPrivilegeEscalation=false; chưa drop ALL
  general           API server TỪ CHỐI: thêm capability SYS_PTRACE; thiếu allowPrivilegeEscalation=false; chưa drop ALL
  baseline          API server TỪ CHỐI: thiếu allowPrivilegeEscalation=false; chưa drop ALL
  restricted        chạy (UID 65532) → đọc /proc/&lt;app&gt;/root: ĐƯỢC
  netadmin          API server TỪ CHỐI: thêm capability NET_ADMIN,NET_RAW; thiếu allowPrivilegeEscalation=false; chưa drop ALL
  sysadmin          API server TỪ CHỐI: privileged; thiếu allowPrivilegeEscalation=false; chưa drop ALL</div>
<p>Mô phỏng giả định busybox chạy bằng root khi không ai khai UID. Nó chỉ xét các trường liên quan của Pod Security, bỏ qua AppArmor, SELinux, Yama và chính sách admission riêng của công ty. Ba điều đọc được:</p>
<ul>
<li><code>general</code> tiện ở namespace thoáng, nhưng bị từ chối từ mức baseline vì <code>SYS_PTRACE</code>.</li>
<li><code>restricted</code> không tự chọn UID. Pod phải khai <code>runAsUser</code> ở cấp Pod (container tạm thừa hưởng), hoặc bạn đưa thêm qua <code>--custom</code>.</li>
<li>Muốn đọc <code>/proc/1/root</code> mà không dùng được <code>SYS_PTRACE</code> (không được cấp, hoặc container gỡ lỗi chạy non-root) thì <strong>cả UID lẫn GID</strong> phải khớp app.</li>
</ul>
<p>Tệp <code>custom-uid.yaml</code> là một mảnh khai báo container, đưa vào bằng <code>--custom</code> (không đổi được tên, image, command):</p>
<pre><code class="language-yaml">securityContext:
  runAsUser: 65532
  runAsGroup: 65532</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/pod-khoa.yaml
kubectl wait -n bai-9-3-khoa --for=condition=Ready pod/labflow-api --timeout=180s

# lệnh này PHẢI bị từ chối ở namespace restricted
kubectl debug -n bai-9-3-khoa -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=general -- sh

# lệnh này hợp lệ
kubectl debug -n bai-9-3-khoa -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=restricted -- sh

# cho Pod chưa khai UID ở cấp Pod
kubectl debug -n bai-9-3 -it labflow-api --image=busybox:1.36 &#92;
  --target=api --profile=restricted --custom=k8s/custom-uid.yaml -- sh</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu bị API server từ chối, thông báo nhắc PodSecurity và <code>SYS_PTRACE</code>. Hai lệnh sau vào được; <code>id</code> cho UID 65532 và <code>ls /proc/1/root/</code> chạy được. <strong>Đạt khi:</strong> bạn giải thích được vì sao lệnh đầu trượt mà lệnh hai đậu.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Permission denied nghĩa là image hỏng”.</strong> Nghi phạm đầu tiên là container tạm khác UID/GID với app và không có <code>SYS_PTRACE</code> (hoặc có nhưng chạy non-root nên không có hiệu lực). Gõ <code>id</code> trong container tạm, so với <code>runAsUser</code>/<code>runAsGroup</code> của app, rồi mới nghi chuyện khác. Đừng nhảy ngay sang <code>sysadmin</code>.</p></div>

<h3>8. App chết ngay khi bật: soi bằng bản sao</h3>
<p>Pod đang <code>CrashLoopBackOff</code> (chết, chờ, bật lại, chết) thì container tạm không giúp mấy: tiến trình app đâu còn sống để nhìn. Ví dụ thật của cuongthai.com: ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc), build xanh, tráo xanh, rồi khởi động lại vô tận, API trả 502 khoảng bảy phút. Với lỗi kiểu đó, việc cần làm là <strong>bật đúng image ấy nhưng không cho nó chạy app</strong>, để vào xem và chạy tay từng bước. Dĩ nhiên trên production phải quay lui trước, điều tra sau.</p>
<p><code>--copy-to</code> tạo một Pod mới chép từ Pod cũ, cho bạn đổi lệnh khởi động (<code>--container=… -- lệnh</code>) hoặc đổi image (<code>--set-image</code>). Distroless có tag <code>debug-nonroot</code> kèm shell busybox:</p>
<pre><code class="language-bash"># soi bản sao của Pod distroless, đổi sang image có shell và không chạy app
kubectl debug -n bai-9-3 labflow-api -it --copy-to=labflow-api-soi &#92;
  --set-image=api=gcr.io/distroless/nodejs22-debian13:debug-nonroot &#92;
  --container=api --profile=general -- sh

# dựng một Pod chết lặp để tập
kubectl run -n bai-9-3 hong --image=busybox:1.36 -- sh -c 'echo thieu cau hinh; exit 1'
kubectl debug -n bai-9-3 hong -it --copy-to=hong-soi --container=hong --profile=general -- sh

# bản sao không tự mất
kubectl delete pod -n bai-9-3 labflow-api-soi hong-soi hong</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong <code>labflow-api-soi</code> có dấu nhắc shell, biến <code>DEMO_TOKEN</code> vẫn có. Pod <code>hong</code> vào trạng thái CrashLoopBackOff, còn <code>hong-soi</code> cho bạn một shell vì lệnh gây chết đã bị thay. <strong>Đạt khi:</strong> sau lệnh xoá, <code>kubectl get pods -n bai-9-3</code> không còn bản sao nào.</p></div>
<p><code>--target</code> không dùng chung với <code>--copy-to</code>. Bản sao đã có cờ <code>--share-processes</code> (mặc định bật). Bản sao cũng được xếp lịch lại từ đầu, có thể sang node khác; thêm <code>--same-node</code> nếu nghi lỗi gắn với node. Bản sao khác Pod gốc ở đâu:</p>
<pre><code class="language-bash">node 05-ban-sao.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34 (pkg/cmd/debug)
cờ --keep-labels: tắt
nhãn                       gốc: {"app":"labflow-api"}                  | bản sao: {}
image                      gốc: nodejs22-debian13:nonroot              | bản sao: nodejs22-debian13:debug-nonroot
lệnh chạy                  gốc: node (ENTRYPOINT)                      | bản sao: sh
readinessProbe             gốc: có                                     | bản sao: không
livenessProbe              gốc: có                                     | bản sao: không
chung PID                  gốc: false                                  | bản sao: true
DEMO_TOKEN                 gốc: có                                     | bản sao: có
Service labflow-api chọn   gốc: CÓ                                     | bản sao: KHÔNG</div>
<p>Mô phỏng chỉ biến đổi manifest theo cách kubectl làm với <code>--profile=general</code>; nó không dựng Pod nào. Mất nhãn là <em>cố ý</em>: Service chọn Pod theo nhãn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>), nên khách không bị đưa vào bản thử. Probe cũng bị bỏ, để kubelet không giết cái shell của bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “bản sao chỉ là đồ chơi”.</strong> Nó giữ nguyên biến môi trường, Secret và volume: vẫn nối vào database thật. Nếu bạn sao một <em>worker</em> gửi thông báo rồi để nó chạy đúng lệnh gốc, nó sẽ nhận việc thật và gửi thật (worker lấy việc từ hàng đợi, không cần Service). Còn thêm <code>--keep-labels</code> thì Service có thể đẩy khách vào bản đang tháo dở. Với Pod do Deployment quản lý còn thêm một rủi ro: bản sao giữ cả nhãn <code>pod-template-hash</code> nên khớp selector của ReplicaSet, bị ReplicaSet nhận nuôi, và vì dư số bản sao nên một Pod sẽ bị xoá, có thể chính là bản bạn đang soi.</p></div>
<p>cuongthai.com đã nếm một chuyện cùng họ: ngày 10/10/2026, chạy test/dev ở máy cá nhân với khoá lưu trữ thật để lại rác test trên bucket production, và một lượt chạy tự động đã gửi email thật ra ngoài. “Môi trường phụ” cầm khoá thật thì hành động là thật.</p>

<h3>9. Khi nghi lỗi ở node</h3>
<p>Đĩa node đầy, log hệ thống lạ, kubelet trục trặc: không container nào trong Pod của bạn nhìn thấy. <code>kubectl debug node/…</code> tạo một Pod trên đúng node đó. Pod ấy được gì là tuỳ <code>--profile</code> (theo <code>profiles.go</code> bản 1.34):</p>
<table><thead><tr><th>--profile</th><th>Mạng, PID, IPC của máy chủ</th><th>Đĩa node ở <code>/host</code></th></tr></thead><tbody>
<tr><td><code>legacy</code>, <code>general</code></td><td>Có</td><td>Có</td></tr>
<tr><td><code>sysadmin</code> (thêm <code>privileged</code>)</td><td>Có</td><td>Có</td></tr>
<tr><td><code>netadmin</code></td><td>Có</td><td>Không</td></tr>
<tr><td><code>baseline</code>, <code>restricted</code></td><td>Không</td><td>Không</td></tr>
</tbody></table>
<p>Để <code>chroot /host</code>, dùng <code>--profile=sysadmin</code> như lệnh dưới. Với <code>general</code> và <code>legacy</code> vẫn có <code>/host</code>, nhưng Pod không đặc quyền và tài liệu cảnh báo <code>chroot /host</code> có thể thất bại.</p>
<pre><code class="language-bash">kubectl get nodes
kubectl debug -n bai-9-3 node/labflow-worker -it --image=busybox:1.36 --profile=sysadmin
# trong Pod gỡ lỗi:
chroot /host
df -h
ls /var/log/pods
exit
exit
# tìm Pod node-debugger-… rồi tự xoá
kubectl get pods -n bai-9-3
kubectl delete pod -n bai-9-3 &lt;ten-pod-node-debugger&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> thay tên node bằng tên trong <code>kubectl get nodes</code>. <code>df -h</code> in ổ đĩa của node (với kind, “node” là một container Docker), <code>/var/log/pods</code> có thư mục theo từng Pod. Pod <code>node-debugger-…</code> vẫn còn sau khi bạn thoát. <strong>Đạt khi:</strong> bạn đã xoá nó và nó không còn trong danh sách.</p></div>
<div class="callout danger"><p>Pod này với <code>sysadmin</code> là <strong>quyền root trên máy chủ</strong>. Ai tạo được Pod đặc quyền hoặc Pod gắn đĩa node trong một namespace không bị Pod Security chặn thì làm được điều tương tự, kể cả không dùng <code>kubectl debug</code>. Các sự cố ở tầng node (đĩa đầy, hết IP) học tiếp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">bài 9.4</a>.</p></div>

<h3>10. Góc kẻ xấu: quyền gỡ lỗi là quyền đọc bí mật</h3>
<p>Bạn vừa đọc <code>DEMO_TOKEN</code> của app mà không hề được quyền <code>get secrets</code>. Nếu token đó là mật khẩu database lấy từ Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>), nó cũng nằm trong tiến trình y như vậy. Kẻ chiếm được tài khoản của một thực tập sinh có quyền gỡ lỗi sẽ: thêm container tạm bằng image của hắn, đọc biến môi trường và token, gọi các dịch vụ nội bộ từ đúng IP của Pod (NetworkPolicy tính theo Pod, nên vẫn cho qua).</p>
<p>Tệp bí mật cũng vậy: vì <code>--custom</code> khai được <code>volumeMounts</code> (mục 6), người có quyền gỡ lỗi gắn được cả volume Secret của Pod vào container của mình rồi đọc, vẫn không cần quyền <code>get secrets</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC</span><span class="lz-v">Ai được <code>patch pods/ephemeralcontainers</code>, <code>pods/attach</code>, <code>pods/exec</code>, tạo Pod.</span></div>
<div class="lz-layer"><span class="lz-k">Pod Security</span><span class="lz-v">Container tạm cũng bị xét: chặn được <code>SYS_PTRACE</code>, <code>privileged</code> khi namespace enforce mức baseline hoặc restricted.</span></div>
<div class="lz-layer"><span class="lz-k">Chính sách ảnh</span><span class="lz-v">Chỉ cho image gỡ lỗi từ kho được duyệt (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Audit log</span><span class="lz-v">Nhật ký API server ghi ai đã thêm container nào, nếu công ty bật và giữ lại.</span></div>
</div>
<p>Trang tài liệu nói quản trị viên phải cấp quyền <code>patch</code> trên <code>pods/ephemeralcontainers</code> thì người dùng mới thêm được. Role hẹp để tập, kèm RoleBinding cho người dùng giả <code>intern-lan</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>):</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: go-loi-tam
  namespace: bai-9-3
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get"]
  - apiGroups: [""]
    resources: ["pods/ephemeralcontainers"]
    verbs: ["patch"]
  - apiGroups: [""]
    resources: ["pods/attach"]
    verbs: ["get", "create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: go-loi-tam
  namespace: bai-9-3
subjects:
  - kind: User
    name: intern-lan
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: go-loi-tam
  apiGroup: rbac.authorization.k8s.io</code></pre>
<pre><code class="language-bash">kubectl apply -f k8s/role-go-loi.yaml
kubectl auth can-i patch pods --subresource=ephemeralcontainers -n bai-9-3 --as=intern-lan
kubectl auth can-i patch pods --subresource=ephemeralcontainers -n bai-9-3-khoa --as=intern-lan
kubectl auth can-i get secrets -n bai-9-3 --as=intern-lan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần lượt <code>yes</code>, <code>no</code>, <code>no</code>. <strong>Đạt khi:</strong> đúng ba câu trả lời đó, và bạn nói được vì sao chữ <code>no</code> cuối không bảo vệ được bí mật đang nằm trong tiến trình.</p></div>
<p><strong>Chuyện thật:</strong> CVE-2018-1002105 (tháng 12/2018) là lỗi ở API server khi chuyển tiếp kết nối. Theo issue chính thức, ở các cụm cấp quyền exec/attach/port-forward cho người không đáng được toàn quyền kubelet, họ có thể leo thang tới API của kubelet; các role <code>admin</code>/<code>edit</code> có sẵn gồm những quyền đó. Bản vá: 1.10.11, 1.11.5, 1.12.3. Bài học: quyền “vào trong Pod” không phải quyền nhỏ, và cụm phải được nâng cấp để nhận vá.</p>

<h3>11. Chọn cách nào</h3>
<table><thead><tr><th>Triệu chứng</th><th>Bắt đầu bằng</th></tr></thead><tbody>
<tr><td>Chưa rõ lỗi gì</td><td><code>describe</code>, events, <code>logs</code>, chỉ số. Nhiều lỗi không cần vào Pod.</td></tr>
<tr><td>App chạy nhưng gọi dịch vụ khác lỗi</td><td>Container tạm: <code>nslookup</code>, <code>wget</code> từ đúng mạng của Pod</td></tr>
<tr><td>Cần xem tệp cấu hình app đang thấy</td><td>Container tạm <code>--target</code> rồi <code>/proc/1/root</code>. Pod chung PID: gõ <code>ps</code>, tìm PID của <code>node</code>, dùng <code>/proc/&lt;PID&gt;/root</code></td></tr>
<tr><td>Chết ngay lúc khởi động</td><td><code>logs --previous</code>, rồi <code>--copy-to</code> đổi lệnh</td></tr>
<tr><td>Nhiều Pod trên cùng node cùng lỗi</td><td><code>debug node/…</code> (cần quyền cao, hỏi người trực)</td></tr>
</tbody></table>

<h3>cuongthai.com: Compose thì làm thế nào, khi nào mới cần cái này</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS. Ý tưởng “mang đồ nghề vào” làm được ngay bằng Docker: chạy một container tạm mượn mạng và PID của container đang chạy. (Đoạn này không chạy trong bài — cần Docker; thay <code>&lt;container&gt;</code> bằng tên trong <code>docker ps</code>.)</p>
<pre><code class="language-bash">docker run --rm -it --pid=container:&lt;container&gt; --network=container:&lt;container&gt; &#92;
  --cap-add=SYS_PTRACE busybox:1.36 sh</code></pre>
<p>Khác biệt: <code>--rm</code> xoá sạch container sau khi thoát; ai chạy được <code>docker</code> trên VPS thì coi như đã có root, không có tầng RBAC theo từng việc. Một VPS và một người vận hành thì thế là đủ. Container tạm của Kubernetes đáng giá khi nhiều người cùng đụng vào cụm: cấp được đúng quyền gỡ lỗi, ở đúng namespace, không phải phát khoá SSH vào máy chủ.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Có một <strong>image gỡ lỗi được duyệt</strong>, ghim phiên bản, nằm trong kho nội bộ; không kéo image lạ vào production.</li>
<li>Dev thường chỉ đọc production. Quyền gỡ lỗi cấp tạm khi trực sự cố, hết sự cố thì thu.</li>
<li>Runbook ghi sẵn lệnh có <code>--profile</code> rõ ràng, và bước dọn: xoá bản sao, xoá Pod <code>node-debugger-…</code>, thay Pod đã dính container tạm.</li>
<li>Không sửa tay trong container rồi coi là xong. Sửa trong Git, deploy qua CI hoặc GitOps.</li>
<li>Lấy bằng chứng (log, cấu hình, ghi chú thời gian) trước khi xoá Pod.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Image không có shell thì gỡ lỗi thế nào?”</strong> Mẫu: xem <code>logs</code> và events trước; cần vào trong thì <code>kubectl debug</code> thêm container tạm, dùng <code>--target</code> để thấy tiến trình app. <em>Đào sâu:</em> vì sao không <code>apt install</code> trong container đang chạy? Image không có trình quản lý gói, và sửa tay mất theo Pod. <em>Lỗi hay gặp:</em> “build lại image có bash rồi deploy”.</p>
<p><strong>1–2 năm — “Container tạm khác sidecar và khác --copy-to thế nào?”</strong> Mẫu: sidecar khai từ đầu và chạy suốt đời Pod; container tạm thêm vào Pod đang chạy, không probe, không resources, không restart; <code>--copy-to</code> là Pod mới. <em>Đào sâu:</em> vì sao Pod CrashLoopBackOff nên dùng bản sao? Vì app không sống để mà soi, và cần đổi lệnh khởi động. <em>Lỗi hay gặp:</em> nói container tạm làm Pod khởi động lại.</p>
<p><strong>1–2 năm — “Vào được rồi mà đọc /proc/1/root bị Permission denied?”</strong> Mẫu: kiểm UID/GID so với app, profile có <code>SYS_PTRACE</code> không và container tạm có chạy bằng root không, namespace có cho không. <em>Đào sâu:</em> vì sao root trong container tạm vẫn bị chặn? Root không có <code>SYS_PTRACE</code> không được soi tiến trình của UID khác. <em>Lỗi hay gặp:</em> đề nghị <code>privileged</code> ngay.</p>
<p><strong>3+ năm — “Thiết kế quyền gỡ lỗi production cho đội 20 người?”</strong> Mẫu: Role hẹp theo namespace, cấp có thời hạn, Pod Security giữ nguyên, image gỡ lỗi qua admission, audit log. <em>Đào sâu:</em> vì sao cấm <code>get secrets</code> chưa đủ? Vào được Pod là đọc được thứ app đang cầm. <em>Lỗi hay gặp:</em> chỉ nói “cấp role view” mà không biết nó không đủ để thêm container tạm.</p>

<h3>📦 Mã đầy đủ</h3>
<p>Đặt theo đúng cây <code>chay/k8s-9-3-ephemeral/</code>. <code>k8s/pod.yaml</code>, <code>k8s/custom-uid.yaml</code>, <code>k8s/role-go-loi.yaml</code> đã in ở trên. Cài <code>npm install js-yaml@4</code> ở thư mục gốc, còn lệnh <code>node</code> và <code>kubectl</code> thì gõ trong <code>chay/k8s-9-3-ephemeral/</code>.</p>
<p><code>k8s/namespaces.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-3
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-3-khoa
  labels:
    pod-security.kubernetes.io/enforce: restricted</code></pre>
<p><code>k8s/pod-khoa.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: bai-9-3-khoa
  labels:
    app: labflow-api
  annotations:
    owner: nhom-labflow
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 65532
    runAsGroup: 65532
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      image: gcr.io/distroless/nodejs22-debian13:nonroot
      args:
        - -e
        - |
          const s = require('node:http').createServer((q, r) =&gt; r.end('labflow ok'));
          s.listen(process.env.PORT || 3000);
          process.on('SIGTERM', () =&gt; process.exit(0));
      env:
        - name: DEMO_TOKEN
          value: khong-phai-bi-mat-that
      ports:
        - name: http
          containerPort: 3000
      readinessProbe:
        httpGet: { path: /, port: http }
      livenessProbe:
        httpGet: { path: /, port: http }
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]</code></pre>
<p><code>k8s/service.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-9-3
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>01-co-hieu.mjs</code></p>
<pre><code class="language-javascript">// Chạy thật: hỏi chính kubectl trên máy (chỉ client, không cần cụm) các cờ của "debug" và "cp"
import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });

console.log(kubectl('version', '--client').split('&#92;n')[0]);
const lines = kubectl('debug', '--help').split('&#92;n');
for (const flag of ['--target=', '--copy-to=', '--share-processes=', '--keep-labels=', '--keep-liveness=', '--profile=']) {
  const i = lines.findIndex((l) =&gt; l.trim().startsWith(flag));
  if (i &lt; 0) continue;
  console.log(lines[i].trim());
  console.log('   ' + lines[i + 1].trim());
}
console.log('--- kubectl cp --help ---');
const cp = kubectl('cp', '--help').split('&#92;n');
const t = cp.findIndex((l) =&gt; l.includes("'tar'"));
console.log(cp.slice(t, t + 2).map((l) =&gt; l.trim()).join('&#92;n'));</code></pre>
<p><code>02-khong-shell.mjs</code></p>
<pre><code class="language-javascript">// Chạy thật trên máy bạn: "không có shell" nghĩa là gì, và đoạn mã trong pod.yaml có chạy được không
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import yaml from 'js-yaml';

const pod = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'k8s/pod.yaml'), 'utf8'));
const api = pod.spec.containers[0];
console.log(&#96;&#36;{pod.kind}/&#36;{pod.metadata.name} image=&#36;{api.image}&#96;);

// PATH trỏ vào thư mục không tồn tại: hệ điều hành không tìm ra tệp "sh" nào để chạy
const emptyPath = { PATH: '/khong-co-gi' };
const sh = spawnSync('sh', ['-c', 'echo hi'], { env: emptyPath });
console.log('gọi "sh"          →', sh.error ? sh.error.message : 'chạy được');
// Gọi thẳng tệp thực thi đang có thì chạy, không cần shell nào
const node = spawnSync(process.execPath, ['-e', 'process.stdout.write("chạy được, không qua shell")'], { env: emptyPath, encoding: 'utf8' });
console.log('gọi thẳng node    →', node.stdout);

const app = spawn(process.execPath, api.args, { env: { PORT: '19901' }, stdio: 'inherit' });
const guard = setTimeout(() =&gt; app.kill('SIGKILL'), 8000);
try {
  await sleep(600);
  const res = await fetch('http://127.0.0.1:19901/', { signal: AbortSignal.timeout(2000) });
  console.log('GET /             →', res.status, await res.text());
} finally {
  const done = new Promise((ok) =&gt; app.once('exit', (code, signal) =&gt; ok({ code, signal })));
  app.kill('SIGTERM');
  const { code, signal } = await done;
  clearTimeout(guard);
  console.log(&#96;sau SIGTERM       → mã thoát &#36;{code}, tín hiệu &#36;{signal}&#96;);
}</code></pre>
<p><code>03-nhin-thay.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG: mỗi cách vào Pod nhìn thấy được gì
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = process.argv[2] ?? 'k8s/pod.yaml';
const pod = yaml.load(fs.readFileSync(path.join(import.meta.dirname, file), 'utf8'));
const target = pod.spec.containers[0].name;
const shared = pod.spec.shareProcessNamespace === true;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/ và …/debug-application/debug-running-pod/');
console.log(&#96;Pod &#36;{pod.metadata.name}, container đích: &#36;{target}, shareProcessNamespace=&#36;{shared}&#96;);

const ways = [
  { name: 'debug (không --target)', samePod: true, seesProcess: shared, restartsApp: false },
  { name: &#96;debug --target=&#36;{target}&#96;, samePod: true, seesProcess: true, restartsApp: false },
  { name: 'debug --copy-to', samePod: false, seesProcess: false, restartsApp: false },
  { name: 'debug node/… ', samePod: false, seesProcess: true, restartsApp: false },
];
const yn = (b) =&gt; (b ? 'có' : 'không');
for (const w of ways) {
  const localhost = w.samePod ? 'có' : 'không';
  console.log(&#96;- &#36;{w.name.padEnd(24)} localhost của app: &#36;{localhost.padEnd(5)} | thấy tiến trình app đang chạy: &#36;{yn(w.seesProcess).padEnd(5)} | khởi động lại app gốc: &#36;{yn(w.restartsApp)}&#96;);
}</code></pre>
<p><code>04-profile.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG: profile của kubectl debug × mức Pod Security × UID. Sửa YAML rồi chạy lại.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const IMAGE_UID = 0; // giả định: busybox chạy bằng root nếu không ai khai UID khác

// securityContext mà kubectl 1.34 đặt cho container gỡ lỗi tạm (pkg/cmd/debug/profiles.go)
const PROFILES = {
  legacy: {},
  general: { capabilities: { add: ['SYS_PTRACE'] } },
  baseline: {},
  restricted: {
    runAsNonRoot: true, allowPrivilegeEscalation: false,
    capabilities: { drop: ['ALL'] }, seccompProfile: { type: 'RuntimeDefault' },
  },
  netadmin: { capabilities: { add: ['NET_ADMIN', 'NET_RAW'] } },
  sysadmin: { privileged: true },
};
const BASELINE_ADD = ['AUDIT_WRITE', 'CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'MKNOD',
  'NET_BIND_SERVICE', 'SETFCAP', 'SETGID', 'SETPCAP', 'SETUID', 'SYS_CHROOT'];

function admission(level, podSc, sc) {
  const why = [];
  if (level === 'privileged') return why;
  if (sc.privileged) why.push('privileged');
  const extra = (sc.capabilities?.add ?? []).filter((c) =&gt; !BASELINE_ADD.includes(c));
  if (extra.length) why.push(&#96;thêm capability &#36;{extra.join(',')}&#96;);
  if (level !== 'restricted') return why;
  if (sc.allowPrivilegeEscalation !== false) why.push('thiếu allowPrivilegeEscalation=false');
  if (!sc.capabilities?.drop?.includes('ALL')) why.push('chưa drop ALL');
  if ((sc.runAsNonRoot ?? podSc.runAsNonRoot) !== true) why.push('thiếu runAsNonRoot');
  if (!(sc.seccompProfile ?? podSc.seccompProfile)) why.push('thiếu seccompProfile');
  return why;
}

function run(file, level, profile, custom) {
  const pod = read(file)[0];
  const podSc = pod.spec.securityContext ?? {};
  const app = pod.spec.containers[0];
  const appUid = app.securityContext?.runAsUser ?? podSc.runAsUser;
  const appGid = app.securityContext?.runAsGroup ?? podSc.runAsGroup;
  const sc = { ...PROFILES[profile], ...(custom ? read(custom)[0].securityContext : {}) };
  const label = (profile + (custom ? '+custom' : '')).padEnd(17);

  const why = admission(level, podSc, sc);
  if (why.length) return console.log(&#96;  &#36;{label} API server TỪ CHỐI: &#36;{why.join('; ')}&#96;);
  const uid = sc.runAsUser ?? podSc.runAsUser ?? IMAGE_UID;
  const gid = sc.runAsGroup ?? podSc.runAsGroup ?? 0;
  if ((sc.runAsNonRoot ?? podSc.runAsNonRoot) &amp;&amp; uid === 0) {
    return console.log(&#96;  &#36;{label} được nhận, nhưng kubelet không chạy: đòi non-root mà UID là 0&#96;);
  }
  // /proc/&lt;pid&gt;/root: kiểm kiểu ptrace — cùng UID và GID, hoặc có SYS_PTRACE (root) / privileged
  const tracer = uid === 0 &amp;&amp; (sc.privileged || sc.capabilities?.add?.includes('SYS_PTRACE'));
  const sameUser = uid === appUid &amp;&amp; gid === appGid;
  const bothRoot = uid === 0 &amp;&amp; appUid === 0;
  const canRead = tracer || sameUser || bothRoot;
  console.log(&#96;  &#36;{label} chạy (UID &#36;{uid}) → đọc /proc/&lt;app&gt;/root: &#36;{canRead ? 'ĐƯỢC' : 'Permission denied'}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34, Pod Security Standards và man proc_pid_root(5)');
for (const [file, level] of [['k8s/pod.yaml', 'privileged'], ['k8s/pod.yaml', 'baseline'], ['k8s/pod-khoa.yaml', 'restricted']]) {
  console.log(&#96;&#92;n&#36;{file} trong namespace mức &#36;{level}:&#96;);
  for (const p of Object.keys(PROFILES)) run(file, level, p);
  if (file === 'k8s/pod.yaml' &amp;&amp; level === 'baseline') run(file, level, 'restricted', 'k8s/custom-uid.yaml');
}</code></pre>
<p><code>05-ban-sao.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG: "kubectl debug --copy-to … --profile=general" tạo ra Pod khác Pod gốc chỗ nào
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const pod = read('k8s/pod.yaml');
const svc = read('k8s/service.yaml');
const keepLabels = process.argv.includes('--keep-labels');

const copy = structuredClone(pod);
copy.metadata.name = 'labflow-api-soi';
if (!keepLabels) delete copy.metadata.labels;
delete copy.metadata.annotations;
copy.spec.shareProcessNamespace = true;
const c = copy.spec.containers[0];
delete c.readinessProbe;
delete c.livenessProbe;
c.image = 'gcr.io/distroless/nodejs22-debian13:debug-nonroot'; // --set-image=api=…
c.command = ['sh']; // --container=api -- sh
delete c.args;
c.securityContext = { ...c.securityContext, capabilities: { add: ['SYS_PTRACE'] } };

const matches = (p) =&gt; Object.entries(svc.spec.selector).every(([k, v]) =&gt; p.metadata.labels?.[k] === v);
const has = (v) =&gt; (v === undefined ? 'không' : 'có');
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mã kubectl release-1.34 (pkg/cmd/debug)');
console.log(&#96;cờ --keep-labels: &#36;{keepLabels ? 'BẬT' : 'tắt'}&#96;);
const rows = [
  ['nhãn', (p) =&gt; JSON.stringify(p.metadata.labels ?? {})],
  ['image', (p) =&gt; p.spec.containers[0].image.split('/').pop()],
  ['lệnh chạy', (p) =&gt; (p.spec.containers[0].command ?? ['node (ENTRYPOINT)']).join(' ')],
  ['readinessProbe', (p) =&gt; has(p.spec.containers[0].readinessProbe)],
  ['livenessProbe', (p) =&gt; has(p.spec.containers[0].livenessProbe)],
  ['chung PID', (p) =&gt; String(p.spec.shareProcessNamespace ?? false)],
  ['DEMO_TOKEN', (p) =&gt; has(p.spec.containers[0].env?.find((e) =&gt; e.name === 'DEMO_TOKEN'))],
  [&#96;Service &#36;{svc.metadata.name} chọn&#96;, (p) =&gt; (matches(p) ? 'CÓ' : 'KHÔNG')],
];
for (const [name, get] of rows) console.log(&#96;&#36;{name.padEnd(26)} gốc: &#36;{get(pod).padEnd(38)} | bản sao: &#36;{get(copy)}&#96;);</code></pre>
<p><code>06-doc-manifest.mjs</code> kiểm mọi tệp YAML đọc được:</p>
<pre><code class="language-javascript">// Đọc lại mọi tệp manifest của bài để chắc không lỗi thụt lề
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = path.join(import.meta.dirname, 'k8s');
for (const f of fs.readdirSync(dir).sort()) {
  const docs = yaml.loadAll(fs.readFileSync(path.join(dir, f), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{docs.map((d) =&gt; (d.kind ? &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96; : &#96;đoạn container (&#36;{Object.keys(d).join(',')})&#96;)).join(', ')}&#96;);
}</code></pre>
<div class="out">custom-uid.yaml: đoạn container (securityContext)
namespaces.yaml: Namespace/bai-9-3, Namespace/bai-9-3-khoa
pod-khoa.yaml: Pod/labflow-api
pod.yaml: Pod/labflow-api
role-go-loi.yaml: Role/go-loi-tam, RoleBinding/go-loi-tam
service.yaml: Service/labflow-api</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép tệp, <code>cd chay/k8s-9-3-ephemeral</code> (mọi bước dưới đều đứng ở đây), chạy <code>node 06-doc-manifest.mjs</code> rồi <code>node 02-khong-shell.mjs</code>.</li>
<li>Thêm dòng <code>shareProcessNamespace: true</code> ngay dưới <code>spec:</code> trong <code>k8s/pod.yaml</code>, đoán dòng nào đổi, chạy <code>node 03-nhin-thay.mjs</code>. Xong thì bỏ dòng đó.</li>
<li>Đổi <code>runAsGroup</code> trong <code>k8s/custom-uid.yaml</code> thành <code>0</code>, chạy <code>node 04-profile.mjs</code>, rồi trả lại 65532.</li>
<li>Chạy <code>node 05-ban-sao.mjs --keep-labels</code> và nói rủi ro của dòng cuối.</li>
<li>Có cụm kind: làm mục 5, 7, 8; xong gõ <code>kubectl delete namespace bai-9-3 bai-9-3-khoa</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 dòng “debug (không --target)” chuyển sang thấy tiến trình: <code>có</code>; bước 3 dòng <code>restricted+custom</code> thành <code>Permission denied</code>; bước 4 dòng Service của bản sao thành <code>CÓ</code>; trên cụm bạn đọc được phản hồi app từ container tạm.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ephemeral container (container tạm)</span><span class="v">Container thêm vào Pod đang chạy để gỡ lỗi, không tự khởi động lại.</span></div>
<div class="kv"><span class="k">Distroless (ảnh không kèm bản phân phối đầy đủ)</span><span class="v">Chỉ có app và runtime, không shell.</span></div>
<div class="kv"><span class="k">Target (container đích)</span><span class="v">Container mà ta xin vào chung không gian tiến trình.</span></div>
<div class="kv"><span class="k">PID namespace (không gian mã tiến trình)</span><span class="v">Quyết định bạn nhìn thấy những tiến trình nào.</span></div>
<div class="kv"><span class="k">Profile (bộ quyền đặt sẵn)</span><span class="v">Chọn securityContext cho container gỡ lỗi.</span></div>
<div class="kv"><span class="k">SYS_PTRACE (quyền soi tiến trình)</span><span class="v">Cho soi tiến trình của người dùng khác.</span></div>
<div class="kv"><span class="k">Subresource (đường con của tài nguyên)</span><span class="v">Cửa riêng trong API, cấp quyền riêng được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Image không shell thì <code>exec</code> không có gì để chạy; hãy mang đồ nghề vào bằng <code>kubectl debug</code>.</li>
<li>Container tạm chung mạng với app; muốn thấy tiến trình thì thêm <code>--target</code>, muốn thấy tệp thì qua <code>/proc/&lt;PID&gt;/root</code> của app (PID là 1 chỉ khi không bật chung PID cho cả Pod).</li>
<li>Nó không bị xoá được: nằm lại tới khi Pod bị xoá.</li>
<li>App chết ngay lúc bật thì dùng <code>--copy-to</code>, nhớ rằng bản sao cầm khoá thật và phải tự xoá.</li>
<li>Luôn ghi rõ <code>--profile</code>, vì mặc định khác nhau giữa các phiên bản kubectl.</li>
<li>Quyền gỡ lỗi là quyền đọc bí mật của app, phải cấp hẹp và có dấu vết.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/ephemeral-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Ephemeral Containers</span><span class="lc-sub">Container tạm là gì, bị giới hạn gì, cần quyền gì.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Debug Running Pods</span><span class="lc-sub">Mọi kiểu dùng kubectl debug, gồm bản sao, node và profile.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/generated/kubectl_debug/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Tham chiếu lệnh kubectl debug</span><span class="lc-sub">Danh sách cờ của phiên bản hiện hành.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/share-process-namespace/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Share Process Namespace</span><span class="lc-sub">Dùng chung PID đổi những gì.</span></span>
</a>
<a class="link-card" href="https://github.com/GoogleContainerTools/distroless" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Distroless</span><span class="lc-sub">Có gì trong image, các tag debug và nonroot.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man5/proc_pid_root.5.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">man proc_pid_root(5)</span><span class="lc-sub">Phép kiểm quyền của /proc/PID/root.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105</span><span class="lc-sub">Issue chính thức: ai bị ảnh hưởng và bản vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Classic incidents|||9.4 — Sự cố kinh điển",
      slug: "k8s-9-4-su-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba sự cố kinh điển của cụm: hết địa chỉ IP, node đầy đĩa và DNS chậm — nhận ra qua triệu chứng, hiểu con số gây ra và đặt rào chắn trước.",
      content: `${SL('k8s-09-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Classic incidents</span>
<h2>Three things the whole cluster shares can easily run out: IP addresses, node disk and the DNS operator</h2>
<p class="lead">Not one line of code changed, yet new Pods will not start, running Pods get evicted, or now and then a request takes several extra seconds. After this lesson you can recognise these three incidents by their symptoms, know which numbers cause them, and put guard rails in place before they happen.</p>
<p>The command-line part needs the kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The Node programs run without a cluster (Node 22 or newer, plus <code>npm install js-yaml@4</code> in the root folder). Copy the files from section 📦 into <code>chay/k8s-9-4-su-co/</code> before running them. The programs print in Vietnamese; the text below each output explains it.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-1-ipv4-cidr">Networking 2.1 — IPv4 and CIDR</a> (counting addresses in a range), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1 — full disk</a> (finding what eats the disk on one machine), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking 3.3 — DNS TTL and caching</a>. This lesson does not repeat them; it covers what Kubernetes does differently.</p></div>
<p>Within this course, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a> taught Service names, <code>search</code> and <code>ndots</code>; <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a> taught the diagnosis tree for Pods that do not start; <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a> taught eviction when memory runs out. Today covers the three remaining cases.</p>

<h3>1. Three shared things in a restaurant chain</h3>
<p>Analogy: the cluster is a restaurant chain. Every table needs a table number (an IP address). Every branch has one shared storeroom (the node disk). To call another kitchen you ask the switchboard operator (DNS). A restaurant that cooks beautifully still has to close if it runs out of table numbers, the storeroom is packed, or the operator is slow to answer.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Out of IPs</div><div class="lz-nsub">New Pods sit in ContainerCreating or Pending; old Pods keep running normally.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Node disk full</div><div class="lz-nsub">Pods are Evicted, the node carries the DiskPressure flag and accepts no new Pods.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Slow DNS</div><div class="lz-nsub">Nothing turns red. Only now and then a request is slower by a few seconds.</div></div></div></div>
<p>All three share one property: <strong>the fault is not in the Pod that complains</strong>. The Pod reporting the error is usually just the one that arrived after the shared resource was already used up.</p>

<h3>2. Where you are in the cluster</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">controller-manager</span><span class="lz-v">Gives each node a slice of addresses (podCIDR) taken from the cluster range.</span></div><div class="lz-layer"><span class="lz-k">scheduler</span><span class="lz-v">Picks a node. It counts Pods against maxPods, but does not count the IP addresses left.</span></div><div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Creates Pods on the node, measures disk, removes images, evicts Pods and writes resolv.conf.</span></div><div class="lz-layer"><span class="lz-k">CNI + IPAM</span><span class="lz-v">CNI (Container Network Interface, the plug-in that handles Pod networking) calls IPAM (IP address management) to hand out addresses.</span></div><div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">CoreDNS answers names; kube-proxy forwards queries from the kube-dns Service to a CoreDNS Pod.</span></div></div>

<h3>3. Out of IPs: where Pod addresses come from</h3>
<p>Each Pod usually has its own IP address. In the common self-built cluster (kind too), you declare a <strong>cluster range</strong> (pod CIDR, the addresses reserved for all Pods), and each node receives a slice. It is like land divided into plots: once the plots are gone you cannot build another house, even if each plot still has empty space.</p>
<table><thead><tr><th>Number</th><th>Documented default</th><th>What it decides</th></tr></thead><tbody><tr><td>kind cluster range</td><td><code>10.244.0.0/16</code></td><td>Total number of Pod addresses</td></tr><tr><td><code>--node-cidr-mask-size</code></td><td><code>/24</code> (IPv4)</td><td>Slice size per node, hence the maximum number of nodes</td></tr><tr><td>kubelet <code>maxPods</code></td><td>110</td><td>Maximum Pods on one node</td></tr></tbody></table>
<p><code>/24</code> means “the first 24 bits are fixed”, leaving 8 free bits, that is 256 addresses. The program below reads the assumptions in <code>kich-ban-ip.yaml</code> and calculates. Change the numbers and run it again:</p>
<pre><code class="language-yaml"># ASSUMED numbers for hand calculation; not measured on any cluster
cum:
  - ten: kind-mac-dinh
    dai_cum: 10.244.0.0/16
    mask_node: 24
    max_pods: 110
  - ten: dai-cum-nho
    dai_cum: 10.20.0.0/20
    mask_node: 24
    max_pods: 110
  - ten: chia-lat-nho-hon
    dai_cum: 10.20.0.0/20
    mask_node: 26
    max_pods: 32
subnet_aws:
  - 10.0.1.0/24
  - 10.0.2.0/20</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/02-dem-ip.mjs</code></pre>
<div class="out">PHÉP TÍNH (không phải Kubernetes thật) — mỗi node nhận một lát của dải cụm
Giả định: IPv4, IPAM kiểu host-local (trừ địa chỉ mạng, quảng bá, cổng ra).

kind-mac-dinh: dải 10.244.0.0/16, lát /24, maxPods 110
  số lát = số node tối đa : 256
  IP phát được mỗi node   : 253
  Pod tối đa mỗi node     : 110
  Pod tối đa cả cụm       : 28160
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 146

dai-cum-nho: dải 10.20.0.0/20, lát /24, maxPods 110
  số lát = số node tối đa : 16
  IP phát được mỗi node   : 253
  Pod tối đa mỗi node     : 110
  Pod tối đa cả cụm       : 1760
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 146

chia-lat-nho-hon: dải 10.20.0.0/20, lát /26, maxPods 32
  số lát = số node tối đa : 64
  IP phát được mỗi node   : 61
  Pod tối đa mỗi node     : 32
  Pod tối đa cả cụm       : 2048
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 32

Subnet trên AWS (đám mây giữ lại 5 địa chỉ mỗi subnet; Pod, node, load balancer dùng chung phần còn lại):
  10.0.1.0/24    → 251 địa chỉ dùng được
  10.0.2.0/20    → 4091 địa chỉ dùng được</div>
<p>Three readings. One: a <code>/20</code> range cut into <code>/24</code> slices is enough for only 16 nodes; the 17th node has no slice to receive. Two: a node limited to 110 Pods still holds the whole slice of 256 addresses. Three: smaller slices give more nodes, at the price of fewer Pods per node. <strong>Calculate the cluster range and slice size before building the cluster</strong>, because changing them later is a big job.</p>
<p>Services also take addresses from their own range (kind defaults to <code>10.96.0.0/16</code>). When that one runs out, the error appears when you <em>create a Service</em>, not a Pod.</p>

<h3>4. What running out of IPs looks like: two different states</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">scheduler picks a node</span><span class="lz-d">If no node has room under maxPods, the Pod stays Pending with a FailedScheduling event (usually mentioning “Too many pods”).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">kubelet builds the sandbox</span><span class="lz-d">The sandbox is the Pod's network “shell”. Only now does the CNI ask for an address.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">IPAM has no address</span><span class="lz-d">The Pod stays in ContainerCreating with a FailedCreatePodSandBox event. With the host-local IPAM the message contains “no IP addresses available in range set”.</span></div></div>
<p>The next simulation builds a tiny cluster: two nodes, each with a <code>/28</code> slice (16 addresses, 13 usable). It reads <code>node-it-ip.yaml</code> and takes the update strategy from <code>labflow.yaml</code> itself (section 8):</p>
<pre><code class="language-yaml"># ASSUMED tiny cluster: 2 nodes, each with a /28 slice
nodes:
  - ten: node-a
    mask: 28
    max_pods: 20
    pod_he_thong_co_ip_rieng: 1
    pod_dung_mang_node: 2
  - ten: node-b
    mask: 28
    max_pods: 20
    pod_he_thong_co_ip_rieng: 1
    pod_dung_mang_node: 2
muon_chay: 30</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/03-het-ip.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io (maxPods, rolling update) và CNI host-local
Bỏ qua: CPU, bộ nhớ, thời gian chờ thử lại, thời gian trả IP về.

maxPods=20, xin 30 bản sao:
  Running 24 · ContainerCreating (kẹt vì hết IP) 6 · Pending (đủ maxPods) 0
  node-a: 18/20 Pod, còn 0 IP
  node-b: 18/20 Pod, còn 0 IP

maxPods=16, xin 30 bản sao:
  Running 24 · ContainerCreating (kẹt vì hết IP) 2 · Pending (đủ maxPods) 4
  node-a: 16/16 Pod, còn 0 IP
  node-b: 16/16 Pod, còn 0 IP

Cập nhật 24 bản sao, maxSurge=1, maxUnavailable=0, IP còn 0:
  vòng 1: xoá 0 cũ, tạo 1 → cũ 24, mới Ready 0, mới kẹt 1
  vòng 2: xoá 0 cũ, tạo 0 → cũ 24, mới Ready 0, mới kẹt 1

Cập nhật 24 bản sao, maxSurge=0, maxUnavailable=1, IP còn 0:
  vòng 1: xoá 1 cũ, tạo 1 → cũ 23, mới Ready 1, mới kẹt 0
  vòng 2: xoá 1 cũ, tạo 1 → cũ 22, mới Ready 2, mới kẹt 0
  vòng 3: xoá 1 cũ, tạo 1 → cũ 21, mới Ready 3, mới kẹt 0</div>
<p>Read the first two blocks: the nodes still have room under maxPods but no IPs, so Pods are assigned to a node and then get stuck. Lowering maxPods to 16 moves some of them to Pending. The number of Pods that run is <strong>still 24</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Pods will not start, so you raise maxPods.</strong> maxPods is only a ceiling on the Pod count; it creates no addresses. Raising it when the slice is exhausted only turns Pending into ContainerCreating. What is needed: add nodes (if there are slices left), run fewer Pods, or rebuild with a wider range.</p></div>
<p>The last two blocks are where people are usually surprised. A <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">rolling update</a> with <code>maxSurge: 1, maxUnavailable: 0</code> needs one <em>spare</em> address for the new Pod before it may delete an old one. Without a spare, the new version does not move, and after <code>progressDeadlineSeconds</code> (default 600 seconds) the Deployment is marked as not progressing. Switching to <code>maxSurge: 0, maxUnavailable: 1</code> lets it proceed, at the price of serving with fewer replicas during the update.</p>

<h3>5. In the cloud: Pods take IPs straight from the company network</h3>
<p>Some cloud CNIs use no separate cluster range. For example, the AWS VPC CNI on EKS gives each Pod an address from the VPC itself (your private virtual network on AWS). Then Pods, nodes, load balancers and other machines in the subnet <strong>compete for the same pool</strong>. The AWS documentation says it plainly: if the subnets do not have enough addresses, you cannot create new Pods or nodes.</p>
<p>The calculation in section 3 shows that a <code>/24</code> subnet has only 251 usable addresses. Remedies AWS lists: add secondary ranges or new subnets for Pods, tune how many addresses are kept ready (warm pool), use IPv6, and alarm on subnet address usage.</p>
<div class="callout warn"><p><strong>A real story, listed in the k8s.af catalogue:</strong> “When GKE ran out of IP addresses” (loveholidays, published 3 February 2020 on the author's personal blog). The GKE cluster had a <code>/16</code> Pod range. About half of the new Pods stayed Pending and the node autoscaler reported the address space as exhausted. The cause the author found: every node allowing up to 110 Pods had 256 addresses reserved up front, so 65,536 addresses were enough for only 256 nodes. They lowered maxPods on some node pools to use fewer addresses. Lesson: “many IPs are unused” and “there is a slice left for a new node” are two different things.</p></div>
<p>This remedy looks like it contradicts the trap in section 4, so read the condition carefully. <strong>GKE only:</strong> lowering max Pods per node when you create a new node pool gives each node a smaller range (GKE derives the range size from that number). <strong>A self-built cluster with one common slice size</strong> (kubeadm, kind as in section 3: <code>--node-cidr-mask-size</code> is a controller-manager setting for the whole cluster) saves no addresses by lowering <code>maxPods</code> alone: each node still holds the whole slice.</p>
<table><thead><tr><th>Example: going from 110 down to 32 Pods</th><th>Slice per node</th><th>A <code>/16</code> range holds</th></tr></thead><tbody><tr><td>GKE, new node pool</td><td><code>/24</code> → <code>/26</code> (64 addresses)</td><td>1024 nodes instead of 256</td></tr><tr><td>kubeadm/kind, only <code>maxPods</code> changed</td><td>still <code>/24</code></td><td>still 256 nodes</td></tr></tbody></table>

<h3>6. Node disk full: who is eating the disk</h3>
<p>Analogy: the branch's shared storeroom. Ingredients (container images), logbooks (logs), things left on the kitchen table (the container's writable layer, meaning files the app writes inside the container without a volume) and temporary bins (<code>emptyDir</code>, a directory that lives as long as the Pod). One messy kitchen team fills the whole branch.</p>
<table><thead><tr><th>Signal the kubelet measures</th><th>Default hard eviction threshold (Linux)</th><th>Meaning</th></tr></thead><tbody><tr><td><code>nodefs.available</code></td><td>&lt; 10%</td><td>The node's main disk is nearly full</td></tr><tr><td><code>nodefs.inodesFree</code></td><td>&lt; 5%</td><td>Nearly out of inodes (the “index cards” for files), even with space left</td></tr><tr><td><code>imagefs.available</code></td><td>&lt; 15%</td><td>The image disk (if separate) is nearly full</td></tr><tr><td><code>imagefs.inodesFree</code></td><td>&lt; 5%</td><td>The same, counted in inodes</td></tr></tbody></table>
<p>The kubelet also cleans images periodically: when the image disk is used above <code>imageGCHighThresholdPercent</code> (default 85) it removes unused images until it is back around <code>imageGCLowThresholdPercent</code> (default 80). Logs your app prints to stdout are rotated: by default <code>10Mi</code> per file, 5 files per container.</p>
<div class="callout warn"><p><code>kubectl logs</code> only reads the latest log file. If your app prints a lot, the line you need at 3 a.m. may already have been rotated away. To keep logs you must ship them off the node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">lesson 9.2</a>).</p></div>

<h3>7. What the kubelet does when disk runs low</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mark the node</span><span class="lz-d">The DiskPressure condition turns on; the node gets the taint node.kubernetes.io/disk-pressure:NoSchedule (a taint is a “keep out” sign that stops new Pods being placed there).</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Clean its own garbage</span><span class="lz-d">Delete dead Pods and containers, then delete unused images.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Still short: evict Pods</span><span class="lz-d">Pods using more disk than requested first, then lower priority first, then the largest excess first.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Wait to settle</span><span class="lz-d">The pressure flag stays for a while (default 5 minutes) so it does not flap.</span></div></div>
<p>The simulation reads <code>dia.yaml</code>: one 100 GiB node and four Pods, of which <code>xuat-bao-cao</code> (a report exporter) writes temporary files without stopping. To keep it easy to follow, it only considers the <code>nodefs.available</code> threshold. On a real node, if images share the disk, the <code>imagefs.available</code> threshold (15%) may be measured on that same disk too, so pressure can arrive earlier than in the simulation.</p>
<pre><code class="language-yaml"># ASSUMED node: one 100 GiB disk shared by the OS, images, logs and temporary data. Unit GiB.
dia_gib: 100
he_dieu_hanh_gib: 30
anh:
  - ten: labflow-api:v7
    gib: 6
    dang_dung: true
  - ten: postgres:17
    gib: 4
    dang_dung: true
  - ten: labflow-api:v6
    gib: 6
    dang_dung: false
  - ten: labflow-api:v5
    gib: 6
    dang_dung: false
container_da_chet_gib: 2
pods:
  - ten: xuat-bao-cao
    dung_gib: 4
    request_gib: 1
    priority: 0
    tang_moi_buoc_gib: 8
  - ten: thu-vien-anh
    dung_gib: 9
    request_gib: 0
    priority: 0
  - ten: labflow-api
    dung_gib: 1
    request_gib: 2
    priority: 0
  - ten: thanh-toan
    dung_gib: 3
    request_gib: 4
    priority: 1000</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/04-day-dia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction, Garbage Collection
Giả định một đĩa chung. Bỏ qua: inode, ngưỡng mềm, chu kỳ đo, thời gian chờ 5 phút.
Chỉ xét ngưỡng nodefs.available &lt; 10%, KHÔNG xét imagefs.available &lt; 15%.

=== A. xuat-bao-cao ghi tệp tạm, KHÔNG có limit ephemeral-storage
bước 0: đĩa 71%
bước 1: đĩa 79%
bước 2: đĩa 87%
    xoá ảnh không dùng labflow-api:v6 (6 GiB) → đĩa 81%
    xoá ảnh không dùng labflow-api:v5 (6 GiB) → đĩa 75%
bước 3: đĩa 83%
bước 4: đĩa 91%
    trống dưới 10% → DiskPressure=True, node không nhận Pod mới
    dọn container đã chết (2 GiB)
    đủ chỗ, chưa phải đuổi Pod nào
bước 5: đĩa 97%
    trống dưới 10% → DiskPressure=True, node không nhận Pod mới
    dọn container đã chết (0 GiB)
    thứ tự xét đuổi: xuat-bao-cao(44/1) &gt; thu-vien-anh(9/0) &gt; labflow-api(1/2) &gt; thanh-toan(3/4)
    đuổi xuat-bao-cao, trả lại 44 GiB → đĩa 53%

=== B. cùng Pod đó, limit ephemeral-storage 10 GiB
bước 0: đĩa 71%
bước 1: đĩa 79%
    xuat-bao-cao dùng 12 GiB &gt; limit 10 GiB → kubelet đuổi RIÊNG Pod này
    đĩa còn 67%, node không bị DiskPressure</div>
<p>In scenario A the kubelet first removed old images, then dead containers, and only then evicted. Look at the queue: <code>thu-vien-anh</code> (the photo library) declares no request, so it counts as “over” from the very first byte and stands <em>ahead of</em> <code>labflow-api</code>. This time it survives because evicting one Pod was enough.</p>
<p>In scenario B, a single <code>limit</code> line means the guilty Pod is evicted alone and the node is never marked. That is the difference between “one kitchen team gets told off” and “the whole branch stops taking customers”.</p>
<div class="callout danger"><p>When evicting because of node pressure, the kubelet <strong>does not respect PodDisruptionBudget</strong> (lesson 6.4) and does not wait for <code>terminationGracePeriodSeconds</code>. With hard thresholds the Pod is stopped immediately. Your app must survive sudden death. Data in <code>emptyDir</code> is lost with the Pod.</p></div>

<h3>8. Guard rails first: request, limit and sizeLimit for disk</h3>
<p><code>ephemeral-storage</code> (temporary node disk: writable layers, logs, disk-backed emptyDir) takes requests and limits just like CPU and memory. This is the LabFlow API manifest for this lesson:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-4
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-9-4
spec:
  replicas: 3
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
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www &amp;&amp; echo ok &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
              ephemeral-storage: 100Mi
            limits:
              memory: 128Mi
              ephemeral-storage: 500Mi
          volumeMounts:
            - name: tam
              mountPath: /tmp
      volumes:
        - name: tam
          emptyDir:
            sizeLimit: 200Mi</code></pre>
<ul><li><code>requests.ephemeral-storage</code>: used by the scheduler to choose a node, and by the kubelet to order evictions.</li><li><code>limits.ephemeral-storage</code>: exceed it and the Pod is evicted.</li><li><code>emptyDir.sizeLimit</code>: if the temporary directory grows past it, the Pod is also evicted.</li></ul>
<p>This measuring and evicting depends on the kubelet being able to measure ephemeral storage on that node; the documentation warns that if it cannot, a Pod over its limit is not evicted. And eviction happens <em>after the data is written</em>, it does not block the write: a very fast writer can overshoot before the kubelet notices.</p>
<p>At namespace level, ResourceQuota (a budget for a whole department) caps the total. The first program re-reads every YAML file of the lesson and has the real <code>kubectl</code> (client only, no cluster) generate a quota:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/01-manifest.mjs</code></pre>
<div class="out">labflow.yaml: Namespace/bai-9-4, Deployment/labflow-api
ghi-day.yaml: Pod/ghi-lop-ghi, Pod/ghi-emptydir
nhieu-pod.yaml: Deployment/nhieu-pod
dns-pod.yaml: Pod/do-dns, Pod/do-dns-chinh
kind-it-ip.yaml: Cluster/bai-9-4

$ kubectl create quota han-muc-dia -n bai-9-4 --hard=pods=20,requests.ephemeral-storage=2Gi,limits.ephemeral-storage=6Gi --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc-dia
  namespace: bai-9-4
spec:
  hard:
    limits.ephemeral-storage: 6Gi
    pods: "20"
    requests.ephemeral-storage: 2Gi
status: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the node disk is full, so you log in and <code>rm -rf</code> inside the container runtime's directory.</strong> Deleting by hand under <code>/var/lib/containerd</code> leaves the runtime's records out of step with the disk and can damage the node further. Find the Pod eating the disk and delete or fix it through the API; if needed, <code>cordon</code> and <code>drain</code> the node (stop scheduling there and move Pods away), and only then clean or replace it.</p></div>
<p><strong>When the incident is already happening: find the Pod eating the disk.</strong> Follow four steps, read first, change later. Replace <code>&lt;node&gt;</code> with the real node name.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Confirm and find the node</span><span class="lz-d">Describe each node (STATUS Ready does not rule out a full disk): Conditions show DiskPressure=True, Taints include disk-pressure, Events say what the kubelet did.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Who is on the node</span><span class="lz-d">List every Pod on that node, in all namespaces.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Which Pod eats disk</span><span class="lz-d">stats/summary gives the ephemeral-storage bytes of each Pod.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Act through the API</span><span class="lz-d">Fix or delete the guilty Pod (fix the Deployment too, or the new Pod keeps writing).</span></div></div>
<pre><code class="language-bash"># 1. which node has DiskPressure?
# get nodes is only for the node names: the STATUS column does not show DiskPressure
kubectl get nodes
# describe EACH node, read Conditions, Taints, Events
kubectl describe node &lt;node&gt;
# 2. the Pods sitting on that node
kubectl get pods -A -o wide --field-selector spec.nodeName=&lt;node&gt;
# 3. per-Pod disk figures (long JSON; needs the nodes/proxy permission)
kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/stats/summary
# optional, if you have jq: the 10 Pods using most ephemeral disk (first column is bytes)
kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/stats/summary | jq -r '.pods[] | [."ephemeral-storage".usedBytes // 0, .podRef.namespace, .podRef.name] | @tsv' | sort -rn | head</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster).</strong> In the JSON, each item of <code>pods</code> has <code>podRef</code> (name, namespace) and <code>ephemeral-storage.usedBytes</code>. The <code>nodes/proxy</code> permission is very broad (it reaches the kubelet API directly), so usually only the platform team has it; if you are refused, ask them instead of requesting broad rights. If the Pods add up to far less than the used disk, the culprit may be images, system logs or something else outside Pods.</p></div>

<h3>9. Slow DNS: the 5-second number, and why Alpine differs</h3>
<p>Analogy: you ask the operator two questions at once, the old-style extension (an A record, IPv4 address) and the new-style one (AAAA, IPv6). One answer gets lost. You do not know it is lost, so you hold the line until time is up and then ask again.</p>
<p><strong>5 seconds is a glibc number</strong>, the C library in Debian images such as <code>node:22-slim</code>. The glibc resolver by default waits <code>timeout</code> 5 seconds and tries <code>attempts</code> 2 times (the <code>resolv.conf</code> man page). So one lost UDP DNS packet often shows up as “a request slower by about 5 seconds”. Issue <code>kubernetes/kubernetes#56903</code> (opened December 2017) records exactly that symptom. A project maintainer remarked that 5 seconds almost always means a dropped packet. Some commenters point to a race condition in the Linux kernel's connection-tracking table, <em>conntrack</em>, when A and AAAA travel together. That is opinion inside the issue, not a verdict for every cluster.</p>
<p><strong>Alpine images use musl, and musl waits differently.</strong> The DNS measurement Pod of this lesson and many Node apps run <code>node:22-alpine</code>. With musl, <code>timeout</code> is the <em>total</em> waiting time, and inside it the query is resent every <code>timeout / attempts</code>. The default of 5 seconds and 2 attempts means a resend at about second 2.5 and giving up at second 5. In operator terms: the glibc caller waits the full 5 minutes before calling again; the musl caller says “I only have 5 minutes in total” and redials halfway.</p>
<table><thead><tr><th>Configuration</th><th>glibc (<code>node:22-slim</code>)</th><th>musl (<code>node:22-alpine</code>)</th></tr></thead><tbody><tr><td>What <code>timeout</code> means</td><td>Wait for one send</td><td>Total waiting time</td></tr><tr><td>Default, 1 packet lost</td><td>about 5 seconds slower</td><td>about 2.5 seconds slower</td></tr><tr><td><code>timeout:2 attempts:3</code>, 1 packet lost</td><td>about 2 seconds slower</td><td>about 0.67 seconds slower</td></tr><tr><td><code>timeout:2 attempts:3</code>, always lost</td><td>6 seconds in the run below</td><td>gives up after about 2 seconds</td></tr></tbody></table>
<p>Measured for real in two containers with no outside network: a fake DNS server inside the container swallows AAAA answers, then <code>dns.lookup</code> is called. The first block is Alpine, the second Debian slim. In the output, “mất 1 gói AAAA” means one AAAA answer lost, “AAAA mất mãi” means AAAA always lost, “được” means success, and “máy chủ nhận câu AAAA ở giây” lists the seconds at which the server received the AAAA query:</p>
<pre><code class="language-bash">docker run --rm --network none -v "$PWD/chay/k8s-9-4-su-co/07-musl-glibc.mjs:/demo.mjs:ro" node:22-alpine node /demo.mjs
docker run --rm --network none -v "$PWD/chay/k8s-9-4-su-co/07-musl-glibc.mjs:/demo.mjs:ro" node:22-slim node /demo.mjs</code></pre>
<div class="out">thư viện C: musl

(mặc định: timeout 5, attempts 2)
  mất 1 gói AAAA: được sau 2.5 s; máy chủ nhận câu AAAA ở giây 0.0, 2.6
  AAAA mất mãi : EAI_AGAIN sau 5.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.5

options timeout:2 attempts:3
  mất 1 gói AAAA: được sau 0.7 s; máy chủ nhận câu AAAA ở giây 0.0, 0.7
  AAAA mất mãi : EAI_AGAIN sau 2.0 s; máy chủ nhận câu AAAA ở giây 0.0, 0.7, 1.4</div>
<div class="out">thư viện C: glibc

(mặc định: timeout 5, attempts 2)
  mất 1 gói AAAA: được sau 5.0 s; máy chủ nhận câu AAAA ở giây 0.0, 5.1
  AAAA mất mãi : được sau 15.0 s; máy chủ nhận câu AAAA ở giây 0.0, 5.0, 10.0

options timeout:2 attempts:3
  mất 1 gói AAAA: được sau 2.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.0
  AAAA mất mãi : được sau 6.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.0, 4.0</div>
<p>One run on 9 December 2026 (Docker 29.8.0, arm64, Node 22.23.5, musl 1.2.6, glibc 2.36); your numbers will differ slightly. Look at the two “always lost” lines: musl fails the whole lookup with <code>EAI_AGAIN</code> although the A answer had arrived, while glibc in this run still returned an address but took 15 seconds with the defaults.</p>
<div class="callout warn"><p><strong>When hunting DNS delay on Alpine, do not filter only for 5 seconds.</strong> Also look for a cluster around 2.5 seconds (or around 0.7 seconds if you set <code>timeout:2 attempts:3</code>), and for <code>EAI_AGAIN</code> errors. Before choosing a threshold, check which base image the app runs and what <code>/etc/resolv.conf</code> says.</p></div>
<p>The next demo sends real DNS packets to a fake server on <code>127.0.0.1</code> that deliberately swallows answers. The timeout is scaled down to 1 second:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/05-dns-mat-goi.mjs</code></pre>
<div class="out">Máy chủ DNS giả, gói tin thật, timeout 1000 ms, thử tối đa 2 lần.

1. không mất gói nào
    A    được sau 2 ms
    AAAA được sau 2 ms
  app phải chờ cả hai: 2 ms

2. mất 1 câu trả lời AAAA
    (máy chủ nuốt câu trả lời AAAA)
    A    được sau 0 ms
    AAAA được sau 1002 ms
  app phải chờ cả hai: 1002 ms

3. AAAA mất liên tục
    (máy chủ nuốt câu trả lời AAAA)
    A    được sau 0 ms
    (máy chủ nuốt câu trả lời AAAA)
    AAAA ETIMEOUT sau 3005 ms
  app phải chờ cả hai: 3006 ms</div>
<p>One run on the authoring machine (macOS arm64, Node 26.8.1); yours will differ by a few milliseconds. The A answer arrived at once, but the app waits for both, so it is as slow as the lost one. Case 3 (AAAA always lost) takes longer than two waits added together: in this run Node's DNS library waited longer on the second try. Note that the demo uses Node's <code>resolve4/resolve6</code>; <code>dns.lookup</code> inside a Pod goes through the system library, so the numbers differ, while the waiting and resending rhythm belongs to each library, as the two runs above show.</p>
<p>Packet loss is only one cause. Separate them with this tree:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Always slow or only sometimes?</div><div class="lz-nsub">Sometimes, by a nearly fixed delay (glibc about 5 s, musl about 2.5 s): suspect a lost packet and a resend.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Always slow under load?</div><div class="lz-nsub">Check CoreDNS: CPU throttled, OOMKilled, restarting? (lesson 6.2; commands in section 11 part C)</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Only names outside the cluster?</div><div class="lz-nsub">ndots multiplies the queries (lesson 3.2), or the upstream DNS server is slow.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Only one Node.js app?</div><div class="lz-nsub">dns.lookup runs on libuv's thread pool (4 threads by default); a few hung lookups are enough to make other work queue.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Only Pods on one node?</div><div class="lz-nsub">The fault is on that node: network, conntrack, kube-proxy.</div></div></div></div>

<h3>10. Fixing slow DNS, cheapest first</h3>
<p><strong>Measure first.</strong> The file <code>do-dns.mjs</code> times <code>dns.lookup</code>, the very path a Node app takes, and counts lookups over 500 ms and over 1 second.</p>
<p><strong>Ask less.</strong> With keep-alive (reusing one connection for many requests) you do not look the name up every time. The demo has a real HTTP server and counts lookups:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/06-giu-ket-noi.mjs</code></pre>
<div class="out">keepAlive=false → 20 request, tra tên 20 lần
keepAlive=true  → 20 request, tra tên 1 lần</div>
<p>The downside: long-lived connections rebalance poorly onto new Pods (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>).</p>
<p><strong>Tune resolv.conf only for the Pod that needs it.</strong> <code>dnsConfig</code> writes options straight into <code>/etc/resolv.conf</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: do-dns
  namespace: bai-9-4
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: do-dns-chinh
  namespace: bai-9-4
spec:
  dnsConfig:
    options:
      - name: ndots
        value: "2"
      - name: timeout
        value: "2"
      - name: attempts
        value: "3"
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]</code></pre>
<p>The same two lines are read differently by each library (table in section 9). With <strong>glibc</strong>, <code>timeout:2</code> is a 2-second wait per try and <code>attempts:3</code> is at most 3 rounds. With <strong>musl</strong> (both Pods in the file above use Alpine), it means a resend about every 0.67 seconds and giving up after about 2 seconds in total. A lost packet costs a shorter wait; the price is that a genuinely slow server is asked again sooner and gets extra load, and on musl an answer needing more than 2 seconds becomes an error. <code>ndots: 2</code> was analysed in lesson 3.2. Images using glibc also have <code>single-request-reopen</code> (send the second query from a new port); musl is a different library, so do not count on that option.</p>
<p><strong>Fix at cluster level.</strong> NodeLocal DNSCache runs a DNS cache on every node. The Kubernetes documentation gives the reason: skipping address rewriting (DNAT) and connection tracking helps reduce conntrack races. Also give CoreDNS enough memory and replicas, and monitor it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — DNS is slow, so the app retries immediately, many times.</strong> Every retry throws another query at a struggling CoreDNS, and the more it struggles the more retries happen. Retries need a limit and growing gaps. Lesson 3.2 told a real Zalando incident that followed exactly this spiral.</p></div>

<h3>11. Try it step by step on your kind cluster</h3>
<p><strong>Part A — running out of room for Pods</strong>, on a small side cluster with <code>maxPods: 12</code> so the main cluster is untouched:</p>
<pre><code class="language-yaml">kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: bai-9-4
nodes:
  - role: control-plane
  - role: worker
kubeadmConfigPatches:
  - |
    kind: KubeletConfiguration
    maxPods: 12</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: nhieu-pod
spec:
  replicas: 15
  selector:
    matchLabels:
      app: nhieu-pod
  template:
    metadata:
      labels:
        app: nhieu-pod
    spec:
      containers:
        - name: dung-yen
          image: registry.k8s.io/pause:3.10</code></pre>
<pre><code class="language-bash">kind create cluster --config chay/k8s-9-4-su-co/kind-it-ip.yaml
kubectl config current-context        # must be kind-bai-9-4
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"&#92;t"}{.spec.podCIDR}{"&#92;t"}{.status.allocatable.pods}{"&#92;n"}{end}'
kubectl apply -f chay/k8s-9-4-su-co/nhieu-pod.yaml
kubectl get pods -l app=nhieu-pod -o wide
kubectl describe pods -l app=nhieu-pod | grep -i "too many pods"
docker exec bai-9-4-worker cat /etc/cni/net.d/10-kindnet.conflist</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each node prints its own podCIDR and the number 12 in the last column; some <code>nhieu-pod</code> Pods are Running and the rest Pending; the FailedScheduling event mentions “Too many pods”. The CNI config file shows an <code>ipam</code> block of type <code>host-local</code> and the <code>dataDir</code> where handed-out addresses are recorded; list that directory with <code>docker exec</code> to see each address (other kind versions may write it differently). <strong>Done when:</strong> you can explain why the worker takes fewer than 12 <code>nhieu-pod</code> Pods (kube-proxy and kindnet also use slots).</p></div>
<pre><code class="language-bash">kind delete cluster --name bai-9-4
kubectl config use-context kind-labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the side cluster is deleted and the context returns to <code>kind-labflow</code>. <strong>Done when:</strong> <code>kind get clusters</code> no longer lists <code>bai-9-4</code>.</p></div>
<p><strong>Part B — evicted for exceeding the disk ceiling.</strong> Two Pods write more than allowed (120 MiB and 60 MiB, small and safe for a laptop):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: ghi-lop-ghi
  namespace: bai-9-4
spec:
  restartPolicy: Never
  containers:
    - name: ghi
      image: busybox:1.36
      command: ["sh", "-c", "dd if=/dev/zero of=/var/rac bs=1M count=120; sleep 3600"]
      resources:
        requests:
          ephemeral-storage: 20Mi
        limits:
          ephemeral-storage: 50Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: ghi-emptydir
  namespace: bai-9-4
spec:
  restartPolicy: Never
  containers:
    - name: ghi
      image: busybox:1.36
      command: ["sh", "-c", "dd if=/dev/zero of=/cache/rac bs=1M count=60; sleep 3600"]
      volumeMounts:
        - name: cache
          mountPath: /cache
  volumes:
    - name: cache
      emptyDir:
        sizeLimit: 20Mi</code></pre>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-4-su-co/labflow.yaml
kubectl apply -f chay/k8s-9-4-su-co/ghi-day.yaml
kubectl -n bai-9-4 get pods -w          # Ctrl+C once you see the state change
kubectl -n bai-9-4 describe pod ghi-lop-ghi
kubectl -n bai-9-4 describe pod ghi-emptydir
kubectl -n bai-9-4 get events --field-selector reason=Evicted</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a while (the kubelet measures periodically) both <code>ghi-…</code> Pods are terminated with reason Evicted; the first Pod's message is about ephemeral storage over its limit, the second names the volume <code>cache</code> exceeding its <code>sizeLimit</code>; the <code>labflow-api</code> Pods stay Running. If nothing is evicted, the kubelet on your machine may not be able to measure ephemeral storage. <strong>Done when:</strong> you can point to the manifest line that caused each eviction.</p></div>
<div class="callout danger"><p>Do not try to fill a node disk just to see DiskPressure. A kind “node” is a container sharing the Docker disk on your laptop: you would fill your own disk. Use the simulation in section 7 for that part.</p></div>
<p><strong>Part C — measure DNS from inside a Pod:</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-4-su-co/dns-pod.yaml
kubectl -n bai-9-4 wait --for=condition=Ready pod/do-dns pod/do-dns-chinh --timeout=180s
kubectl -n bai-9-4 exec do-dns -- cat /etc/resolv.conf
kubectl -n bai-9-4 exec do-dns-chinh -- cat /etc/resolv.conf
kubectl -n bai-9-4 exec -i do-dns -- node --input-type=module - kubernetes.default 200 &lt; chay/k8s-9-4-su-co/do-dns.mjs
kubectl -n kube-system get deploy coredns
# RESTARTS column: is CoreDNS restarting?
kubectl -n kube-system get pods -l k8s-app=kube-dns -o wide
# Last State / Reason: was it OOMKilled?
kubectl -n kube-system describe pods -l k8s-app=kube-dns
# last 50 log lines of each Pod: look for errors, upstream DNS timeouts
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50
kubectl delete namespace bai-9-4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the second Pod has an <code>options</code> line containing <code>ndots:2</code>, <code>timeout:2</code>, <code>attempts:3</code>; the measurement prints median, p95 and slowest times plus the counts over 500 ms and over 1000 ms (usually 0 on a healthy laptop cluster); the <code>coredns</code> Deployment has all replicas Ready; the RESTARTS column stays still and <code>describe</code> shows no Last State with reason OOMKilled. These commands <strong>do not show CPU throttling</strong>: you need metrics for that (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">lesson 9.2</a>). <strong>Done when:</strong> you have written those numbers down as your “normal level” to compare during an incident. PowerShell does not support this <code>&lt;</code> redirect: use Git Bash or WSL.</p></div>

<h3>12. “What if…?” and the attacker's angle</h3>
<ul><li><strong>SWP391 demo: you delete a Pod and the new one stays in ContainerCreating forever?</strong> Read the events first. FailedCreatePodSandBox means networking; FailedMount means a volume.</li><li><strong>A pile of Evicted Pods?</strong> They are the remains left so you can read the reason. The replacement created by the Deployment is a different Pod. Read, then clean up (commands just below), and fix the cause.</li><li><strong>One node hits DiskPressure, the replacement lands elsewhere and that node fills too?</strong> The guilty Pod brings its writing habit along. Without a limit the incident “travels” across the cluster.</li></ul>
<p>Cleaning up Evicted Pods: list them and read the reason first, then delete. Not run in this lesson (the authoring machine has no cluster).</p>
<pre><code class="language-bash"># preview: which Pods would be deleted
kubectl get pods -n &lt;ns&gt; --field-selector status.phase=Failed
# deletes EVERY Failed Pod in the namespace, not only Evicted ones
kubectl delete pod -n &lt;ns&gt; --field-selector status.phase=Failed</code></pre>
<p><strong>The attacker's angle.</strong> Someone who takes over a Pod (or a bug) can try to exhaust shared resources. Each kind needs its own guard:</p>
<table><thead><tr><th>Attack</th><th>Prevention and response</th></tr></thead><tbody><tr><td>Fill ephemeral disk so other Pods get evicted</td><td><code>ephemeral-storage</code> limits, ResourceQuota for disk, node disk alerts</td></tr><tr><td>With rights to create Pods, create many to swallow addresses</td><td>Tight rights to create Pods (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), ResourceQuota on Pod count, alerts when a namespace grows unusually</td></tr><tr><td>Fire floods of DNS queries</td><td>Monitor queries per second (QPS) by source; isolate or delete the Pod causing it; add CoreDNS capacity or use NodeLocal DNSCache</td></tr></tbody></table>
<p>NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>) only narrows <em>which Pod may send to where</em>. It does not limit rate, so it cannot stop a flood from a Pod already allowed to call kube-dns, and a hijacked Pod usually still is.</p>

<h3>13. For cuongthai.com: what one VPS does</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one VPS. On 18 August 2026 a deploy died halfway with <code>no space left on device</code> (the disk fell to 1.8 GB free while building Next.js). Earlier, the build cache had swollen to 7.6 GB on the very disk holding PostgreSQL. The current shields are building images on a home machine and a weekly disk-cleanup job.</p></div>
<table><thead><tr><th>Done by hand today</th><th>Kubernetes can do it for you</th><th>It cannot</th></tr></thead><tbody><tr><td>Scheduled removal of old images</td><td>The kubelet removes unused images when the disk passes a threshold</td><td>Build cache (you should not build on a node)</td></tr><tr><td>One careless container eating the disk</td><td>Evicts that Pod based on its limit</td><td>PostgreSQL data growing on a persistent volume: you still monitor and expand it</td></tr></tbody></table>
<p>Running out of IPs is hardly a problem for one VPS with a few containers, and Compose has no <code>ndots:5</code>. <strong>Do not move to Kubernetes just because a disk filled up</strong>: log rotation (<a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>), disk alerts and scheduled cleanup are enough. The mechanisms here pay off when several teams share many nodes and you cannot watch each machine.</p>

<h3>How it is done at a company</h3>
<ul><li><strong>Plan the network before building the cluster:</strong> Pod range, Service range, slice size, expected node count, with no overlap with the company network. Record it in documentation and infrastructure code in Git.</li><li><strong>Default guard rails per namespace:</strong> LimitRange (defaults when a Pod forgets to declare) and ResourceQuota, reviewed like code and delivered by CI or GitOps.</li><li><strong>Early alerts:</strong> node disk percentage, the DiskPressure condition, free addresses in the subnet, CoreDNS latency and error rate.</li><li><strong>A runbook</strong> (incident handbook) with one page per case: symptom, commands to read, how to stop the bleeding, who may drain a node. On-call process will be covered in depth in the <a href="/courses/incident-response">Incident Response course</a>.</li><li><strong>Developers are usually read-only</strong> on production; changing nodes and <code>kube-system</code> belongs to the platform team.</li></ul>

<h3>The interviewer will ask</h3>
<p><strong>Intern/Fresher — A Pod is stuck in ContainerCreating. What do you do?</strong><br><em>Sample answer:</em> <code>kubectl describe pod</code>, read Events; tell networking errors (FailedCreatePodSandBox) apart from volume errors (FailedMount) and image pulls.<br><em>Follow-up:</em> how is it different from Pending? Pending usually means no node is assigned yet; ContainerCreating means there is a node but setup is not finished.<br><em>Common mistake:</em> running <code>kubectl logs</code> when the container never started.</p>
<p><strong>1–2 years — A node reports DiskPressure. What happens?</strong><br><em>Sample answer:</em> the node is tainted and takes no new Pods; the kubelet removes dead containers and unused images; if still short it evicts Pods, those over their request first.<br><em>Follow-up:</em> can a PDB save them? No, node-pressure eviction ignores PDBs.<br><em>Common mistake:</em> saying “the Pod moves to another node”. Pods do not move; the controller creates a new one.</p>
<p><strong>1–2 years — DNS is sometimes slow by about 5 seconds. Why?</strong><br><em>Sample answer:</em> usually a lost UDP packet, the library waits and asks again; a much-discussed culprit is a conntrack race. Measure, check CoreDNS, consider NodeLocal DNSCache.<br><em>Follow-up:</em> why exactly 5 seconds? It is the glibc default <code>timeout:5</code> (Debian images such as <code>node:22-slim</code>). On Alpine (musl) the default resends after about 2.5 seconds, so one lost packet usually does not show up as 5 seconds.<br><em>Common mistake:</em> only adding CoreDNS replicas without proving it is overloaded; or seeing no 5-second mark and concluding it is not DNS.</p>
<p><strong>3+ years — How do you plan addresses for a 200-node cluster?</strong><br><em>Sample answer:</em> choose the maxPods really needed, derive the slice size, multiply by node count plus headroom for upgrades and growth to get the cluster range; check no overlap with VPC, VPN and office networks.<br><em>Follow-up:</em> why headroom for upgrades? Replace-style upgrades create new nodes before removing old ones, and rolling updates need spare Pods.<br><em>Common mistake:</em> calculating from today's Pod count and forgetting that each node holds a whole slice.</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>There is no download link. The YAML files are printed above; save the files below into the same folder <code>chay/k8s-9-4-su-co/</code> and run them from the root folder. <code>01-manifest.mjs</code> needs <code>kubectl</code>. <code>05</code> and <code>06</code> open ports 19900 and 19910 on your machine and close them by themselves. <code>07</code> runs only in a throwaway container (command in section 9), because it overwrites <code>/etc/resolv.conf</code>.</p>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">// 01 — Re-read every manifest of the lesson; let the REAL kubectl (client only) generate a namespace quota.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

for (const f of ['labflow.yaml', 'ghi-day.yaml', 'nhieu-pod.yaml', 'dns-pod.yaml', 'kind-it-ip.yaml']) {
  const ds = yaml.loadAll(readFileSync(new URL(f, import.meta.url), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? d.name}&#96;).join(', ')}&#96;);
}

const a = ['create', 'quota', 'han-muc-dia', '-n', 'bai-9-4',
  '--hard=pods=20,requests.ephemeral-storage=2Gi,limits.ephemeral-storage=6Gi', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', a, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
}));</code></pre>
<p><code>02-dem-ip.mjs</code></p>
<pre><code class="language-javascript">// 02 — CALCULATION from kich-ban-ip.yaml: how many nodes and Pods fit before addresses run out.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const kb = yaml.load(readFileSync(new URL('kich-ban-ip.yaml', import.meta.url), 'utf8'));
const mask = (cidr) =&gt; Number(cidr.split('/')[1]);
const soDiaChi = (m) =&gt; 2 ** (32 - m);

console.log('PHÉP TÍNH (không phải Kubernetes thật) — mỗi node nhận một lát của dải cụm');
console.log('Giả định: IPv4, IPAM kiểu host-local (trừ địa chỉ mạng, quảng bá, cổng ra).&#92;n');
for (const c of kb.cum) {
  const soNode = 2 ** (c.mask_node - mask(c.dai_cum));
  const ipMoiNode = soDiaChi(c.mask_node) - 3;
  const podMoiNode = Math.min(c.max_pods, ipMoiNode);
  console.log(&#96;&#36;{c.ten}: dải &#36;{c.dai_cum}, lát /&#36;{c.mask_node}, maxPods &#36;{c.max_pods}&#96;);
  console.log(&#96;  số lát = số node tối đa : &#36;{soNode}&#96;);
  console.log(&#96;  IP phát được mỗi node   : &#36;{ipMoiNode}&#96;);
  console.log(&#96;  Pod tối đa mỗi node     : &#36;{podMoiNode}&#96;);
  console.log(&#96;  Pod tối đa cả cụm       : &#36;{soNode * podMoiNode}&#96;);
  console.log(&#96;  IP giữ chỗ mà không dùng được cho Pod, mỗi node: &#36;{soDiaChi(c.mask_node) - podMoiNode}&#92;n&#96;);
}
console.log('Subnet trên AWS (đám mây giữ lại 5 địa chỉ mỗi subnet; Pod, node, load balancer dùng chung phần còn lại):');
for (const s of kb.subnet_aws) console.log(&#96;  &#36;{s.padEnd(14)} → &#36;{soDiaChi(mask(s)) - 5} địa chỉ dùng được&#96;);</code></pre>
<p><code>03-het-ip.mjs</code></p>
<pre><code class="language-javascript">// 03 — SIMULATION of IP exhaustion: reads node-it-ip.yaml and labflow.yaml (rollout strategy). Edit the YAML and rerun.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const doc = (f) =&gt; readFileSync(new URL(f, import.meta.url), 'utf8');
const kb = yaml.load(doc('node-it-ip.yaml'));
const dep = yaml.loadAll(doc('labflow.yaml')).find((d) =&gt; d.kind === 'Deployment');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io (maxPods, rolling update) và CNI host-local');
console.log('Bỏ qua: CPU, bộ nhớ, thời gian chờ thử lại, thời gian trả IP về.&#92;n');

const taoNode = (maxPods) =&gt; kb.nodes.map((n) =&gt; ({
  ten: n.ten,
  maxPods: maxPods ?? n.max_pods,
  pod: n.pod_he_thong_co_ip_rieng + n.pod_dung_mang_node,
  ipConLai: 2 ** (32 - n.mask) - 3 - n.pod_he_thong_co_ip_rieng,
}));

// the scheduler only counts Pods against maxPods; IPs are the CNI's job, after the Pod has a node
function themPod(nodes) {
  const ung = nodes.filter((n) =&gt; n.pod &lt; n.maxPods).sort((a, b) =&gt; a.pod - b.pod);
  if (!ung.length) return { trangThai: 'Pending' };
  const n = ung[0];
  n.pod++;
  if (n.ipConLai &gt; 0) { n.ipConLai--; return { trangThai: 'Running', node: n }; }
  return { trangThai: 'ContainerCreating', node: n };
}

function dat(maxPods) {
  const nodes = taoNode(maxPods);
  const dem = { Running: 0, ContainerCreating: 0, Pending: 0 };
  for (let i = 0; i &lt; kb.muon_chay; i++) dem[themPod(nodes).trangThai]++;
  console.log(&#96;maxPods=&#36;{nodes[0].maxPods}, xin &#36;{kb.muon_chay} bản sao:&#96;);
  console.log(&#96;  Running &#36;{dem.Running} · ContainerCreating (kẹt vì hết IP) &#36;{dem.ContainerCreating} · Pending (đủ maxPods) &#36;{dem.Pending}&#96;);
  for (const n of nodes) console.log(&#96;  &#36;{n.ten}: &#36;{n.pod}/&#36;{n.maxPods} Pod, còn &#36;{n.ipConLai} IP&#96;);
  console.log('');
}
dat();
dat(16);

// rollout with all IPs used: does a new Pod need an IP before an old one is deleted?
function capNhat(maxSurge, maxUnavailable) {
  const nodes = taoNode(16);
  const cu = [];
  // fill until IPs or maxPods slots run out
  while (nodes.some((n) =&gt; n.ipConLai &gt; 0)) {
    const p = themPod(nodes);
    if (p.trangThai !== 'Running') break;
    cu.push(p);
  }
  const muon = cu.length;
  let moi = 0, ket = 0;
  console.log(&#96;Cập nhật &#36;{muon} bản sao, maxSurge=&#36;{maxSurge}, maxUnavailable=&#36;{maxUnavailable}, IP còn &#36;{nodes.reduce((t, n) =&gt; t + n.ipConLai, 0)}:&#96;);
  for (let vong = 1; vong &lt;= 3 &amp;&amp; cu.length; vong++) {
    let xoa = Math.max(0, cu.length + moi - (muon - maxUnavailable));
    xoa = Math.min(xoa, cu.length);
    for (let i = 0; i &lt; xoa; i++) { const p = cu.pop(); p.node.pod--; p.node.ipConLai++; }
    const tao = Math.max(0, Math.min(muon + maxSurge - cu.length - moi - ket, muon - moi - ket));
    for (let i = 0; i &lt; tao; i++) themPod(nodes).trangThai === 'Running' ? moi++ : ket++;
    console.log(&#96;  vòng &#36;{vong}: xoá &#36;{xoa} cũ, tạo &#36;{tao} → cũ &#36;{cu.length}, mới Ready &#36;{moi}, mới kẹt &#36;{ket}&#96;);
    if (!xoa &amp;&amp; !tao) break;
  }
  console.log('');
}
const ru = dep.spec.strategy.rollingUpdate;
capNhat(ru.maxSurge, ru.maxUnavailable);
capNhat(0, 1);</code></pre>
<p><code>04-day-dia.mjs</code></p>
<pre><code class="language-javascript">// 04 — SIMULATION of a full node disk: reads dia.yaml. Change the numbers and rerun.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const goc = yaml.load(readFileSync(new URL('dia.yaml', import.meta.url), 'utf8'));
const GC_CAO = 85, GC_THAP = 80, NGUONG_TRONG = 10; // kubelet defaults (%)

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction, Garbage Collection');
console.log('Giả định một đĩa chung. Bỏ qua: inode, ngưỡng mềm, chu kỳ đo, thời gian chờ 5 phút.');
console.log('Chỉ xét ngưỡng nodefs.available &lt; 10%, KHÔNG xét imagefs.available &lt; 15%.&#92;n');

function chay(tieuDe, gioiHan) {
  const s = structuredClone(goc);
  const dung = () =&gt; s.he_dieu_hanh_gib + s.container_da_chet_gib
    + s.anh.reduce((t, a) =&gt; t + a.gib, 0) + s.pods.reduce((t, p) =&gt; t + p.dung_gib, 0);
  const pct = () =&gt; Math.round((dung() / s.dia_gib) * 100);
  const xoaAnh = (denMuc) =&gt; {
    for (const a of s.anh.filter((x) =&gt; !x.dang_dung)) {
      if (pct() &lt;= denMuc) break;
      s.anh.splice(s.anh.indexOf(a), 1);
      console.log(&#96;    xoá ảnh không dùng &#36;{a.ten} (&#36;{a.gib} GiB) → đĩa &#36;{pct()}%&#96;);
    }
  };
  console.log(&#96;=== &#36;{tieuDe}&#96;);
  for (let buoc = 0; buoc &lt;= 5; buoc++) {
    if (buoc &gt; 0) for (const p of s.pods) p.dung_gib += p.tang_moi_buoc_gib ?? 0;
    console.log(&#96;bước &#36;{buoc}: đĩa &#36;{pct()}%&#96;);
    const lo = s.pods.find((p) =&gt; gioiHan &amp;&amp; p.ten === 'xuat-bao-cao' &amp;&amp; p.dung_gib &gt; gioiHan);
    if (lo) {
      console.log(&#96;    &#36;{lo.ten} dùng &#36;{lo.dung_gib} GiB &gt; limit &#36;{gioiHan} GiB → kubelet đuổi RIÊNG Pod này&#96;);
      s.pods.splice(s.pods.indexOf(lo), 1);
      console.log(&#96;    đĩa còn &#36;{pct()}%, node không bị DiskPressure&#96;);
      return;
    }
    if (pct() &gt; GC_CAO) xoaAnh(GC_THAP);
    if (100 - pct() &gt;= NGUONG_TRONG) continue;
    console.log(&#96;    trống dưới &#36;{NGUONG_TRONG}% → DiskPressure=True, node không nhận Pod mới&#96;);
    console.log(&#96;    dọn container đã chết (&#36;{s.container_da_chet_gib} GiB)&#96;);
    s.container_da_chet_gib = 0;
    xoaAnh(0);
    if (100 - pct() &gt;= NGUONG_TRONG) { console.log('    đủ chỗ, chưa phải đuổi Pod nào'); continue; }
    // order: over request first → lower priority first → largest excess first
    const hang = [...s.pods].sort((a, b) =&gt;
      (b.dung_gib &gt; b.request_gib) - (a.dung_gib &gt; a.request_gib)
      || a.priority - b.priority
      || (b.dung_gib - b.request_gib) - (a.dung_gib - a.request_gib));
    console.log(&#96;    thứ tự xét đuổi: &#36;{hang.map((p) =&gt; &#96;&#36;{p.ten}(&#36;{p.dung_gib}/&#36;{p.request_gib})&#96;).join(' &gt; ')}&#96;);
    while (100 - pct() &lt; NGUONG_TRONG &amp;&amp; hang.length) {
      const p = hang.shift();
      s.pods.splice(s.pods.indexOf(p), 1);
      console.log(&#96;    đuổi &#36;{p.ten}, trả lại &#36;{p.dung_gib} GiB → đĩa &#36;{pct()}%&#96;);
    }
    return;
  }
}
chay('A. xuat-bao-cao ghi tệp tạm, KHÔNG có limit ephemeral-storage');
console.log('');
chay('B. cùng Pod đó, limit ephemeral-storage 10 GiB', 10);</code></pre>
<p><code>05-dns-mat-goi.mjs</code></p>
<pre><code class="language-javascript">// 05 — REAL DNS packets on 127.0.0.1:19900: how slow is a lookup when one answer is "lost"?
// This server is NOT CoreDNS. Timeout is 1 second (scaled down; the glibc default is 5 seconds).
import dgram from 'node:dgram';
import { Resolver } from 'node:dns/promises';

const mat = new Map(); // "A" | "AAAA" → answers still to be swallowed
const may = dgram.createSocket('udp4');
may.on('message', (goi, khach) =&gt; {
  let i = 12;
  while (goi[i]) i += goi[i] + 1;
  const loai = goi.readUInt16BE(i + 1) === 28 ? 'AAAA' : 'A';
  if (mat.get(loai) &gt; 0) { mat.set(loai, mat.get(loai) - 1); console.log(&#96;    (máy chủ nuốt câu trả lời &#36;{loai})&#96;); return; }
  const duLieu = loai === 'A' ? [127, 0, 0, 1] : [...new Array(15).fill(0), 1];
  const traLoi = Buffer.from([0xc0, 0x0c, 0, loai === 'A' ? 1 : 28, 0, 1, 0, 0, 0, 30, 0, duLieu.length, ...duLieu]);
  const dau = Buffer.alloc(12);
  goi.copy(dau, 0, 0, 2);
  dau.writeUInt16BE(0x8580, 2);
  dau.writeUInt16BE(1, 4);
  dau.writeUInt16BE(1, 6);
  may.send(Buffer.concat([dau, goi.subarray(12, i + 5), traLoi]), khach.port, khach.address);
});
await new Promise((ok, hong) =&gt; { may.once('error', hong); may.bind(19900, '127.0.0.1', ok); });
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  async function tra(nhan, nuot) {
    mat.clear();
    for (const [k, v] of Object.entries(nuot)) mat.set(k, v);
    const r = new Resolver({ timeout: 1000, tries: 2 });
    r.setServers(['127.0.0.1:19900']);
    const ten = 'labflow-api.test';
    console.log(nhan);
    const t = performance.now();
    const doTung = async (loai, p) =&gt; {
      const kq = await p.then(() =&gt; 'được', (e) =&gt; e.code);
      console.log(&#96;    &#36;{loai.padEnd(4)} &#36;{kq} sau &#36;{Math.round(performance.now() - t)} ms&#96;);
    };
    await Promise.all([doTung('A', r.resolve4(ten)), doTung('AAAA', r.resolve6(ten))]);
    console.log(&#96;  app phải chờ cả hai: &#36;{Math.round(performance.now() - t)} ms&#92;n&#96;);
  }
  console.log('Máy chủ DNS giả, gói tin thật, timeout 1000 ms, thử tối đa 2 lần.&#92;n');
  await tra('1. không mất gói nào', {});
  await tra('2. mất 1 câu trả lời AAAA', { AAAA: 1 });
  await tra('3. AAAA mất liên tục', { AAAA: 99 });
} finally {
  clearTimeout(hen);
  may.close();
}</code></pre>
<p><code>06-giu-ket-noi.mjs</code></p>
<pre><code class="language-javascript">// 06 — REAL HTTP server on 127.0.0.1:19910: with keep-alive, how many name lookups does the app make?
import http from 'node:http';

const server = http.createServer((req, res) =&gt; res.end('ok'));
await new Promise((ok, hong) =&gt; { server.once('error', hong); server.listen(19910, '127.0.0.1', ok); });
const hen = setTimeout(() =&gt; process.exit(1), 10000);

try {
  async function ban(keepAlive) {
    let soLanTra = 0;
    // replaces dns.lookup so we can count; always returns 127.0.0.1
    const lookup = (ten, tuyChon, xong) =&gt; {
      soLanTra++;
      if (tuyChon.all) xong(null, [{ address: '127.0.0.1', family: 4 }]);
      else xong(null, '127.0.0.1', 4);
    };
    const agent = new http.Agent({ keepAlive });
    for (let i = 0; i &lt; 20; i++) {
      await new Promise((ok, hong) =&gt; {
        http.get({ host: 'labflow-api.test', port: 19910, agent, lookup }, (res) =&gt; {
          res.resume();
          res.on('end', ok);
        }).on('error', hong);
      });
    }
    agent.destroy();
    console.log(&#96;keepAlive=&#36;{String(keepAlive).padEnd(5)} → 20 request, tra tên &#36;{soLanTra} lần&#96;);
  }
  await ban(false);
  await ban(true);
} finally {
  clearTimeout(hen);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><code>07-musl-glibc.mjs</code></p>
<pre><code class="language-javascript">// 07 — Run ONLY in a throwaway container (--network none): it overwrites /etc/resolv.conf.
// A fake DNS server on 127.0.0.1:53 swallows AAAA answers; dns.lookup goes through the image's C library.
import dgram from 'node:dgram';
import fs from 'node:fs';
import { execFile } from 'node:child_process';

if (!fs.existsSync('/.dockerenv')) { console.log('Chỉ chạy bằng docker run, xem lệnh trong bài.'); process.exit(1); }
let nuot = 0, t0 = 0, lanHoi = [];
const may = dgram.createSocket('udp4');
may.on('message', (goi, khach) =&gt; {
  let i = 12;
  while (goi[i]) i += goi[i] + 1;
  const aaaa = goi.readUInt16BE(i + 1) === 28;
  if (aaaa) lanHoi.push(Math.round((performance.now() - t0) / 100) / 10);
  if (aaaa &amp;&amp; nuot &gt; 0) { nuot--; return; }
  const duLieu = aaaa ? [...new Array(15).fill(0), 1] : [127, 0, 0, 1];
  const traLoi = Buffer.from([0xc0, 0x0c, 0, aaaa ? 28 : 1, 0, 1, 0, 0, 0, 30, 0, duLieu.length, ...duLieu]);
  const dau = Buffer.alloc(12);
  goi.copy(dau, 0, 0, 2);
  dau.writeUInt16BE(0x8580, 2);
  dau.writeUInt16BE(1, 4);
  dau.writeUInt16BE(1, 6);
  may.send(Buffer.concat([dau, goi.subarray(12, i + 5), traLoi]), khach.port, khach.address);
});
await new Promise((ok, hong) =&gt; { may.once('error', hong); may.bind(53, '127.0.0.1', ok); });

// a child process times one dns.lookup
const con = &#96;const t = performance.now();
require('node:dns').lookup('labflow-api.test', { all: true }, (e) =&gt;
  console.log((e ? e.code : 'được') + ' sau ' + ((performance.now() - t) / 1000).toFixed(1) + ' s'));&#96;;

const thuVien = process.report.getReport().header.glibcVersionRuntime ? 'glibc' : 'musl';
console.log(&#96;thư viện C: &#36;{thuVien}&#96;);
for (const options of ['', 'options timeout:2 attempts:3']) {
  fs.writeFileSync('/etc/resolv.conf', &#96;nameserver 127.0.0.1&#92;n&#36;{options}&#92;n&#96;);
  console.log(&#96;&#92;n&#36;{options || '(mặc định: timeout 5, attempts 2)'}&#96;);
  for (const [nhan, soGoi] of [['mất 1 gói AAAA', 1], ['AAAA mất mãi ', 99]]) {
    nuot = soGoi; lanHoi = []; t0 = performance.now();
    const kq = await new Promise((ok) =&gt; execFile(process.execPath, ['-e', con], (e, out) =&gt; ok(out.trim())));
    console.log(&#96;  &#36;{nhan}: &#36;{kq}; máy chủ nhận câu AAAA ở giây &#36;{lanHoi.map((s) =&gt; s.toFixed(1)).join(', ')}&#96;);
  }
}
may.close();</code></pre>
<p><code>do-dns.mjs</code></p>
<pre><code class="language-javascript">// do-dns.mjs &lt;name&gt; [times] — time dns.lookup (the path a Node app takes). Runs in a Pod or locally.
import { lookup } from 'node:dns/promises';

const ten = process.argv[2] ?? 'localhost';
const soLan = Number(process.argv[3] ?? 50);
const ms = [];
let loi = 0;
for (let i = 0; i &lt; soLan; i++) {
  const t = performance.now();
  try { await lookup(ten); } catch { loi++; }
  ms.push(performance.now() - t);
}
ms.sort((a, b) =&gt; a - b);
const o = (p) =&gt; ms[Math.min(ms.length - 1, Math.floor(ms.length * p))].toFixed(1);
console.log(&#96;&#36;{ten}: &#36;{soLan} lần, giữa &#36;{o(0.5)} ms, p95 &#36;{o(0.95)} ms, chậm nhất &#36;{o(1)} ms, lỗi &#36;{loi}&#96;);
console.log(&#96;số lần mất trên 500 ms: &#36;{ms.filter((x) =&gt; x &gt; 500).length}&#96;);
console.log(&#96;số lần mất trên 1000 ms: &#36;{ms.filter((x) =&gt; x &gt; 1000).length}&#96;);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>02-dem-ip.mjs</code>. Add to <code>kich-ban-ip.yaml</code> a cluster of your own design that fits 40 nodes with 30 Pods each inside a <code>/18</code> range.</li><li>In <code>node-it-ip.yaml</code> change the <code>mask</code> of both nodes to 27 and run <code>03-het-ip.mjs</code>; guess the number of Running Pods first.</li><li>In <code>dia.yaml</code> set <code>request_gib: 12</code> for <code>thu-vien-anh</code>, run <code>04-day-dia.mjs</code> and read the new eviction order.</li><li>(With a cluster) Do part B of section 11.</li></ol><p><strong>Done when:</strong> step 1 prints at least 40 nodes and at least 30 Pods per node; step 3 prints a queue with <code>labflow-api</code> ahead of <code>thu-vien-anh</code>, and you can explain why (neither is over its request any more; the next comparison is usage minus request).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Pod CIDR</span><span class="v">The IP range for Pods, sliced per node.</span></div><div class="kv"><span class="k">IPAM</span><span class="v">The part that hands out and takes back Pod addresses.</span></div><div class="kv"><span class="k">ephemeral storage</span><span class="v">Writable layers, logs and emptyDir on the node disk; lost with the Pod.</span></div><div class="kv"><span class="k">DiskPressure</span><span class="v">Condition saying the node is nearly out of disk or inodes.</span></div><div class="kv"><span class="k">Eviction</span><span class="v">The kubelet ending a Pod to save the node.</span></div><div class="kv"><span class="k">inode</span><span class="v">Each file uses one; with none left, no new file can be created.</span></div><div class="kv"><span class="k">conntrack</span><span class="v">The Linux kernel's ledger of network flows passing through.</span></div><div class="kv"><span class="k">NodeLocal DNSCache</span><span class="v">A DNS cache running on every node.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>The cluster range and slice size set the maximum node count; maxPods and available IPs set Pods per node.</li><li>Pending because maxPods is full differs from ContainerCreating because IPs ran out: the events tell you which.</li><li>The kubelet cleans garbage first, evicts later, and ignores PodDisruptionBudget when evicting for node pressure.</li><li>An <code>ephemeral-storage</code> limit and <code>sizeLimit</code> get the guilty Pod evicted alone instead of dragging the node down.</li><li>DNS slow by a nearly fixed delay is usually a lost packet and a resend (about 5 seconds with glibc, about 2.5 with musl on Alpine); measure, ask less, then tune the cluster.</li><li>One VPS with Compose does not need these mechanisms yet; log rotation, disk alerts and scheduled cleanup are enough.</li></ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener"><span class="lc-ico">💽</span><span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Signals, default thresholds, cleanup and eviction order.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">NodeLocal DNSCache</span><span class="lc-sub">Why a node-level DNS cache reduces latency and conntrack races.</span></span></a>
<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/best-practices/ip-opt.html" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">AWS EKS — Optimizing IP Address Utilization</span><span class="lc-sub">Address exhaustion inside a VPC and the remedies.</span></span></a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/56903" target="_blank" rel="noopener"><span class="lc-ico">🐞</span><span class="lc-body"><span class="lc-title">Issue #56903 — DNS intermittent delays of 5s</span><span class="lc-sub">See how one symptom can carry several hypotheses.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🔥</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of incident stories; search “IP addresses” and “DNS”.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Sự cố kinh điển</span>
<h2>Ba thứ cả cụm dùng chung rất dễ cạn: địa chỉ IP, đĩa của node và người trực danh bạ DNS</h2>
<p class="lead">Code không đổi một dòng mà Pod mới không lên, Pod đang chạy bị đuổi, hoặc thỉnh thoảng một request chậm hẳn vài giây. Học xong, bạn nhận ra ba sự cố này qua triệu chứng, biết số nào gây ra chúng và đặt rào chắn trước khi chúng xảy ra.</p>
<p>Bài cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> cho phần gõ lệnh. Các chương trình Node chạy được cả khi chưa có cụm (Node 22 trở lên, thêm <code>npm install js-yaml@4</code> ở thư mục gốc). Chép tệp ở mục 📦 vào <code>chay/k8s-9-4-su-co/</code> trước khi chạy.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-2-1-ipv4-cidr">Mạng 2.1 — IPv4 và CIDR</a> (cách đếm địa chỉ trong một dải), <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1 — đĩa đầy</a> (tìm xem cái gì ăn đĩa trên một máy), <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng 3.3 — TTL và cache DNS</a>. Bài này không dạy lại, chỉ nói phần mà Kubernetes làm khác.</p></div>
<p>Trong khoá này, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a> đã dạy tên Service, <code>search</code> và <code>ndots</code>; <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a> đã dạy cây chẩn đoán Pod không lên; <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a> đã dạy đuổi Pod vì cạn bộ nhớ. Hôm nay là ba ca còn lại.</p>

<h3>1. Ba thứ dùng chung của một chuỗi quán</h3>
<p>Liên tưởng: cụm là một chuỗi quán ăn. Mỗi bàn cần một số bàn (địa chỉ IP). Mỗi chi nhánh có một kho chung (đĩa của node). Muốn gọi bếp khác thì hỏi người trực tổng đài (DNS). Một quán nấu rất ngon vẫn phải đóng cửa nếu hết số bàn, kho chật cứng, hoặc tổng đài nghe máy chậm.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hết IP</div><div class="lz-nsub">Pod mới đứng ở ContainerCreating hoặc Pending; Pod cũ vẫn chạy bình thường.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Node đầy đĩa</div><div class="lz-nsub">Pod bị đuổi (Evicted), node mang cờ DiskPressure và không nhận Pod mới.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">DNS chậm</div><div class="lz-nsub">Không có gì đỏ cả. Chỉ thỉnh thoảng một request chậm thêm vài giây.</div></div></div></div>
<p>Cả ba có chung một tính chất: <strong>lỗi không nằm ở Pod đang kêu</strong>. Pod báo lỗi thường chỉ là người đến sau khi tài nguyên chung đã cạn.</p>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">controller-manager</span><span class="lz-v">Chia cho mỗi node một lát địa chỉ (podCIDR) lấy từ dải của cụm.</span></div><div class="lz-layer"><span class="lz-k">scheduler</span><span class="lz-v">Chọn node. Nó đếm số Pod so với maxPods, nhưng không đếm địa chỉ IP còn lại.</span></div><div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Tạo Pod trên node, đo đĩa, dọn ảnh, đuổi Pod, và viết resolv.conf.</span></div><div class="lz-layer"><span class="lz-k">CNI + IPAM</span><span class="lz-v">CNI (Container Network Interface, phần cắm lo mạng cho Pod) gọi IPAM (bộ quản lý địa chỉ IP) để phát địa chỉ.</span></div><div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">CoreDNS trả lời tên; kube-proxy chuyển câu hỏi từ Service kube-dns tới một Pod CoreDNS.</span></div></div>

<h3>3. Hết IP: địa chỉ của Pod đến từ đâu</h3>
<p>Mỗi Pod thường có một địa chỉ IP riêng. Ở kiểu cụm phổ biến khi tự dựng (kind cũng vậy), người ta khai một <strong>dải cụm</strong> (pod CIDR, dải địa chỉ dành cho mọi Pod), rồi mỗi node nhận một lát. Giống khu đất chia lô: hết lô thì không xây thêm nhà được, dù từng lô còn trống.</p>
<table><thead><tr><th>Con số</th><th>Giá trị mặc định theo tài liệu</th><th>Quyết định điều gì</th></tr></thead><tbody><tr><td>Dải cụm của kind</td><td><code>10.244.0.0/16</code></td><td>Tổng số địa chỉ Pod</td></tr><tr><td><code>--node-cidr-mask-size</code></td><td><code>/24</code> (IPv4)</td><td>Cỡ lát mỗi node, nên quyết định số node tối đa</td></tr><tr><td><code>maxPods</code> của kubelet</td><td>110</td><td>Số Pod tối đa trên một node</td></tr></tbody></table>
<p><code>/24</code> là “24 bit đầu cố định”, còn 8 bit tự do, tức 256 địa chỉ. Chương trình dưới đọc các giả định trong <code>kich-ban-ip.yaml</code> rồi tính. Bạn sửa số rồi chạy lại được:</p>
<pre><code class="language-yaml"># Số GIẢ ĐỊNH để tính tay; không phải đo từ cụm nào
cum:
  - ten: kind-mac-dinh
    dai_cum: 10.244.0.0/16
    mask_node: 24
    max_pods: 110
  - ten: dai-cum-nho
    dai_cum: 10.20.0.0/20
    mask_node: 24
    max_pods: 110
  - ten: chia-lat-nho-hon
    dai_cum: 10.20.0.0/20
    mask_node: 26
    max_pods: 32
subnet_aws:
  - 10.0.1.0/24
  - 10.0.2.0/20</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/02-dem-ip.mjs</code></pre>
<div class="out">PHÉP TÍNH (không phải Kubernetes thật) — mỗi node nhận một lát của dải cụm
Giả định: IPv4, IPAM kiểu host-local (trừ địa chỉ mạng, quảng bá, cổng ra).

kind-mac-dinh: dải 10.244.0.0/16, lát /24, maxPods 110
  số lát = số node tối đa : 256
  IP phát được mỗi node   : 253
  Pod tối đa mỗi node     : 110
  Pod tối đa cả cụm       : 28160
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 146

dai-cum-nho: dải 10.20.0.0/20, lát /24, maxPods 110
  số lát = số node tối đa : 16
  IP phát được mỗi node   : 253
  Pod tối đa mỗi node     : 110
  Pod tối đa cả cụm       : 1760
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 146

chia-lat-nho-hon: dải 10.20.0.0/20, lát /26, maxPods 32
  số lát = số node tối đa : 64
  IP phát được mỗi node   : 61
  Pod tối đa mỗi node     : 32
  Pod tối đa cả cụm       : 2048
  IP giữ chỗ mà không dùng được cho Pod, mỗi node: 32

Subnet trên AWS (đám mây giữ lại 5 địa chỉ mỗi subnet; Pod, node, load balancer dùng chung phần còn lại):
  10.0.1.0/24    → 251 địa chỉ dùng được
  10.0.2.0/20    → 4091 địa chỉ dùng được</div>
<p>Ba điều đọc ra. Một: dải <code>/20</code> chia lát <code>/24</code> chỉ đủ cho 16 node; node thứ 17 không có lát nào để nhận. Hai: node 110 Pod vẫn giữ nguyên cả lát 256 địa chỉ. Ba: chia lát nhỏ hơn thì được nhiều node hơn, đổi lại mỗi node chứa ít Pod hơn. <strong>Dải cụm và cỡ lát nên tính trước khi dựng cụm</strong>, vì đổi sau là việc lớn.</p>
<p>Service cũng lấy địa chỉ từ một dải riêng (kind mặc định <code>10.96.0.0/16</code>). Dải này cạn thì lỗi xuất hiện lúc <em>tạo Service</em>, không phải lúc tạo Pod.</p>

<h3>4. Hết IP trông thế nào: hai trạng thái khác nhau</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">scheduler chọn node</span><span class="lz-d">Không node nào còn chỗ dưới maxPods thì Pod ở Pending, sự kiện FailedScheduling (thường kèm “Too many pods”).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubelet dựng sandbox</span><span class="lz-d">Sandbox là “vỏ” mạng của Pod. Lúc này CNI mới đi xin địa chỉ.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">IPAM hết địa chỉ</span><span class="lz-d">Pod đứng ở ContainerCreating, sự kiện FailedCreatePodSandBox. Với IPAM host-local, thông điệp có cụm “no IP addresses available in range set”.</span></div></div>
<p>Mô phỏng sau dựng một cụm tí hon: hai node, mỗi node một lát <code>/28</code> (16 địa chỉ, phát được 13). Nó đọc <code>node-it-ip.yaml</code>, và lấy chiến lược cập nhật từ chính <code>labflow.yaml</code> (mục 8):</p>
<pre><code class="language-yaml"># Cụm GIẢ ĐỊNH tí hon: 2 node, mỗi node một lát /28
nodes:
  - ten: node-a
    mask: 28
    max_pods: 20
    pod_he_thong_co_ip_rieng: 1
    pod_dung_mang_node: 2
  - ten: node-b
    mask: 28
    max_pods: 20
    pod_he_thong_co_ip_rieng: 1
    pod_dung_mang_node: 2
muon_chay: 30</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/03-het-ip.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io (maxPods, rolling update) và CNI host-local
Bỏ qua: CPU, bộ nhớ, thời gian chờ thử lại, thời gian trả IP về.

maxPods=20, xin 30 bản sao:
  Running 24 · ContainerCreating (kẹt vì hết IP) 6 · Pending (đủ maxPods) 0
  node-a: 18/20 Pod, còn 0 IP
  node-b: 18/20 Pod, còn 0 IP

maxPods=16, xin 30 bản sao:
  Running 24 · ContainerCreating (kẹt vì hết IP) 2 · Pending (đủ maxPods) 4
  node-a: 16/16 Pod, còn 0 IP
  node-b: 16/16 Pod, còn 0 IP

Cập nhật 24 bản sao, maxSurge=1, maxUnavailable=0, IP còn 0:
  vòng 1: xoá 0 cũ, tạo 1 → cũ 24, mới Ready 0, mới kẹt 1
  vòng 2: xoá 0 cũ, tạo 0 → cũ 24, mới Ready 0, mới kẹt 1

Cập nhật 24 bản sao, maxSurge=0, maxUnavailable=1, IP còn 0:
  vòng 1: xoá 1 cũ, tạo 1 → cũ 23, mới Ready 1, mới kẹt 0
  vòng 2: xoá 1 cũ, tạo 1 → cũ 22, mới Ready 2, mới kẹt 0
  vòng 3: xoá 1 cũ, tạo 1 → cũ 21, mới Ready 3, mới kẹt 0</div>
<p>Đọc hai khối đầu: node còn chỗ theo maxPods nhưng hết IP, nên Pod được gán node rồi kẹt. Hạ maxPods xuống 16 thì một phần chuyển sang Pending. Số Pod chạy được <strong>vẫn là 24</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy Pod không lên liền tăng maxPods.</strong> maxPods chỉ là trần đếm số Pod, không đẻ thêm địa chỉ. Tăng nó trong khi lát địa chỉ đã cạn chỉ đổi Pending thành ContainerCreating. Việc cần làm: thêm node (còn lát để cấp), bớt Pod, hoặc dựng lại dải rộng hơn.</p></div>
<p>Hai khối cuối là chỗ người ta hay bất ngờ. <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Cập nhật dần</a> với <code>maxSurge: 1, maxUnavailable: 0</code> cần một địa chỉ <em>thừa</em> cho Pod mới trước khi được xoá Pod cũ. Không có địa chỉ thừa thì bản mới đứng yên, và sau <code>progressDeadlineSeconds</code> (mặc định 600 giây) Deployment bị đánh dấu không tiến triển. Đổi sang <code>maxSurge: 0, maxUnavailable: 1</code> thì đi tiếp được, đổi lại trong lúc cập nhật bạn phục vụ ít bản hơn.</p>

<h3>5. Trên đám mây: Pod lấy IP thẳng từ mạng của công ty</h3>
<p>Một số CNI của đám mây không dùng dải cụm riêng. Ví dụ AWS VPC CNI trên EKS cấp cho mỗi Pod một địa chỉ lấy từ chính VPC (mạng riêng ảo của bạn trên AWS). Khi đó Pod, node, load balancer và máy khác trong subnet <strong>tranh nhau cùng một kho địa chỉ</strong>. Tài liệu AWS nói thẳng: subnet không còn đủ địa chỉ thì không tạo được Pod hay node mới.</p>
<p>Phép tính ở mục 3 cho thấy subnet <code>/24</code> chỉ còn 251 địa chỉ dùng được. Các hướng chữa AWS nêu: thêm dải địa chỉ phụ hoặc subnet mới cho Pod, chỉnh số địa chỉ giữ sẵn (warm pool), dùng IPv6, và đặt cảnh báo mức dùng địa chỉ của subnet.</p>
<div class="callout warn"><p><strong>Chuyện thật, được liệt kê ở danh mục k8s.af:</strong> bài “When GKE ran out of IP addresses” (loveholidays, đăng 03/02/2020, trên blog cá nhân của người viết). Cụm GKE có dải Pod <code>/16</code>. Khoảng một nửa Pod mới đứng Pending, bộ tự thêm node báo không gian địa chỉ đã cạn. Nguyên nhân tác giả tìm ra: mỗi node cho tối đa 110 Pod bị giữ trước 256 địa chỉ, nên 65.536 địa chỉ chỉ đủ 256 node. Họ giảm maxPods ở một số nhóm node để đỡ tốn địa chỉ. Bài học: “còn nhiều IP chưa dùng” và “còn lát để cấp cho node mới” là hai chuyện khác nhau.</p></div>
<p>Cách chữa này trông như trái với cái bẫy ở mục 4, nên cần đọc kỹ điều kiện. <strong>Riêng GKE:</strong> hạ max Pods per node khi tạo node pool mới thì mỗi node được cấp dải nhỏ hơn (GKE suy cỡ dải từ con số đó). <strong>Cụm tự dựng dùng một cỡ lát chung</strong> (kubeadm, kind như ở mục 3: <code>--node-cidr-mask-size</code> là cấu hình của controller-manager cho cả cụm) thì chỉ hạ <code>maxPods</code> không tiết kiệm được địa chỉ: node vẫn giữ nguyên cả lát.</p>
<table><thead><tr><th>Ví dụ: hạ từ 110 xuống 32 Pod</th><th>Lát mỗi node</th><th>Dải <code>/16</code> chứa được</th></tr></thead><tbody><tr><td>GKE, node pool mới</td><td><code>/24</code> → <code>/26</code> (64 địa chỉ)</td><td>1024 node thay vì 256</td></tr><tr><td>kubeadm/kind, chỉ đổi <code>maxPods</code></td><td>vẫn <code>/24</code></td><td>vẫn 256 node</td></tr></tbody></table>

<h3>6. Node đầy đĩa: ai đang ăn đĩa</h3>
<p>Liên tưởng: kho chung của chi nhánh. Nguyên liệu (ảnh container), sổ ghi chép (log), đồ để tạm trên bàn bếp (lớp ghi của container, tức tệp app viết vào bên trong container mà không qua volume) và thùng tạm (<code>emptyDir</code>, thư mục sống cùng Pod). Một tổ bếp bày bừa thì cả chi nhánh hết chỗ.</p>
<table><thead><tr><th>Tín hiệu kubelet đo</th><th>Ngưỡng đuổi cứng mặc định (Linux)</th><th>Nghĩa</th></tr></thead><tbody><tr><td><code>nodefs.available</code></td><td>&lt; 10%</td><td>Đĩa chính của node sắp hết</td></tr><tr><td><code>nodefs.inodesFree</code></td><td>&lt; 5%</td><td>Sắp hết inode (số “thẻ hồ sơ” cho tệp), dù còn dung lượng</td></tr><tr><td><code>imagefs.available</code></td><td>&lt; 15%</td><td>Đĩa chứa ảnh (nếu tách riêng) sắp hết</td></tr><tr><td><code>imagefs.inodesFree</code></td><td>&lt; 5%</td><td>Như trên, tính theo inode</td></tr></tbody></table>
<p>Ngoài ra kubelet có dọn ảnh định kỳ: đĩa ảnh dùng quá <code>imageGCHighThresholdPercent</code> (mặc định 85) thì xoá ảnh không dùng cho tới khi về quanh <code>imageGCLowThresholdPercent</code> (mặc định 80). Log mà app in ra stdout được xoay vòng: mặc định mỗi tệp <code>10Mi</code>, giữ 5 tệp cho mỗi container.</p>
<div class="callout warn"><p><code>kubectl logs</code> chỉ đọc được tệp log mới nhất. App in rất nhiều thì dòng bạn cần lúc 3 giờ sáng có thể đã bị xoay đi. Muốn giữ lâu phải đẩy log ra khỏi node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">bài 9.2</a>).</p></div>

<h3>7. kubelet làm gì khi đĩa gần cạn</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đánh dấu node</span><span class="lz-d">Điều kiện DiskPressure bật; node bị gắn taint node.kubernetes.io/disk-pressure:NoSchedule (taint là “biển cấm” khiến Pod mới không được xếp vào).</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Dọn rác của mình</span><span class="lz-d">Xoá Pod và container đã chết, rồi xoá ảnh không dùng.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Vẫn thiếu: đuổi Pod</span><span class="lz-d">Xét Pod dùng đĩa vượt request trước, rồi priority thấp trước, rồi vượt nhiều trước.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chờ ổn định</span><span class="lz-d">Cờ áp lực còn giữ thêm một thời gian (mặc định 5 phút) để không bật tắt liên tục.</span></div></div>
<p>Mô phỏng đọc <code>dia.yaml</code>: một node 100 GiB, bốn Pod, trong đó <code>xuat-bao-cao</code> ghi tệp tạm không ngừng. Để dễ theo dõi, nó chỉ xét ngưỡng <code>nodefs.available</code>. Trên node thật, nếu ảnh nằm chung đĩa thì ngưỡng <code>imagefs.available</code> (15%) cũng có thể đo trên đúng đĩa đó, nên áp lực có thể đến sớm hơn mô phỏng.</p>
<pre><code class="language-yaml"># Node GIẢ ĐỊNH: một đĩa 100 GiB dùng chung cho hệ điều hành, ảnh, log, dữ liệu tạm. Đơn vị GiB.
dia_gib: 100
he_dieu_hanh_gib: 30
anh:
  - ten: labflow-api:v7
    gib: 6
    dang_dung: true
  - ten: postgres:17
    gib: 4
    dang_dung: true
  - ten: labflow-api:v6
    gib: 6
    dang_dung: false
  - ten: labflow-api:v5
    gib: 6
    dang_dung: false
container_da_chet_gib: 2
pods:
  - ten: xuat-bao-cao
    dung_gib: 4
    request_gib: 1
    priority: 0
    tang_moi_buoc_gib: 8
  - ten: thu-vien-anh
    dung_gib: 9
    request_gib: 0
    priority: 0
  - ten: labflow-api
    dung_gib: 1
    request_gib: 2
    priority: 0
  - ten: thanh-toan
    dung_gib: 3
    request_gib: 4
    priority: 1000</code></pre>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/04-day-dia.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction, Garbage Collection
Giả định một đĩa chung. Bỏ qua: inode, ngưỡng mềm, chu kỳ đo, thời gian chờ 5 phút.
Chỉ xét ngưỡng nodefs.available &lt; 10%, KHÔNG xét imagefs.available &lt; 15%.

=== A. xuat-bao-cao ghi tệp tạm, KHÔNG có limit ephemeral-storage
bước 0: đĩa 71%
bước 1: đĩa 79%
bước 2: đĩa 87%
    xoá ảnh không dùng labflow-api:v6 (6 GiB) → đĩa 81%
    xoá ảnh không dùng labflow-api:v5 (6 GiB) → đĩa 75%
bước 3: đĩa 83%
bước 4: đĩa 91%
    trống dưới 10% → DiskPressure=True, node không nhận Pod mới
    dọn container đã chết (2 GiB)
    đủ chỗ, chưa phải đuổi Pod nào
bước 5: đĩa 97%
    trống dưới 10% → DiskPressure=True, node không nhận Pod mới
    dọn container đã chết (0 GiB)
    thứ tự xét đuổi: xuat-bao-cao(44/1) &gt; thu-vien-anh(9/0) &gt; labflow-api(1/2) &gt; thanh-toan(3/4)
    đuổi xuat-bao-cao, trả lại 44 GiB → đĩa 53%

=== B. cùng Pod đó, limit ephemeral-storage 10 GiB
bước 0: đĩa 71%
bước 1: đĩa 79%
    xuat-bao-cao dùng 12 GiB &gt; limit 10 GiB → kubelet đuổi RIÊNG Pod này
    đĩa còn 67%, node không bị DiskPressure</div>
<p>Ở kịch bản A, kubelet đã dọn ảnh cũ, rồi dọn container chết, cuối cùng mới đuổi. Hãy nhìn hàng đợi: <code>thu-vien-anh</code> không khai request nên bị coi là “vượt” ngay từ byte đầu tiên, và đứng <em>trước</em> <code>labflow-api</code>. Lần này nó thoát vì đuổi một Pod là đủ chỗ.</p>
<p>Ở kịch bản B, chỉ cần một dòng <code>limit</code>, Pod gây lỗi bị đuổi một mình, node không hề bị đánh dấu. Đó là khác biệt giữa “một tổ bếp bị nhắc” và “cả chi nhánh ngừng nhận khách”.</p>
<div class="callout danger"><p>Khi đuổi Pod vì áp lực trên node, kubelet <strong>không tôn trọng PodDisruptionBudget</strong> (ngân sách gián đoạn, bài 6.4) và không chờ <code>terminationGracePeriodSeconds</code>. Với ngưỡng cứng, Pod bị tắt ngay. App phải chịu được việc chết đột ngột. Dữ liệu trong <code>emptyDir</code> mất theo Pod.</p></div>

<h3>8. Đặt rào trước: request, limit và sizeLimit cho đĩa</h3>
<p><code>ephemeral-storage</code> (đĩa tạm của node: lớp ghi, log, emptyDir trên đĩa) khai được request và limit như CPU, bộ nhớ. Đây là manifest của LabFlow API cho bài này:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-9-4
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-9-4
spec:
  replicas: 3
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
      terminationGracePeriodSeconds: 5
      containers:
        - name: api
          image: busybox:1.36
          command: ["sh", "-c", "mkdir -p /www &amp;&amp; echo ok &gt; /www/index.html &amp;&amp; exec httpd -f -p 3000 -h /www"]
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
              ephemeral-storage: 100Mi
            limits:
              memory: 128Mi
              ephemeral-storage: 500Mi
          volumeMounts:
            - name: tam
              mountPath: /tmp
      volumes:
        - name: tam
          emptyDir:
            sizeLimit: 200Mi</code></pre>
<ul><li><code>requests.ephemeral-storage</code>: scheduler dùng để chọn node, và kubelet dùng để xếp thứ tự đuổi.</li><li><code>limits.ephemeral-storage</code>: dùng vượt thì Pod bị đuổi.</li><li><code>emptyDir.sizeLimit</code>: thư mục tạm vượt cỡ này thì Pod cũng bị đuổi.</li></ul>
<p>Việc đo và đuổi này phụ thuộc kubelet đo được đĩa tạm trên node đó; tài liệu cảnh báo nếu không đo được thì Pod vượt limit sẽ không bị đuổi. Và đuổi là <em>sau khi đã ghi</em>, không phải chặn ghi: app ghi cực nhanh vẫn có thể vượt trần một đoạn trước khi kubelet kịp thấy.</p>
<p>Ở mức namespace, ResourceQuota (hạn mức cho cả phòng ban) chặn tổng. Chương trình đầu tiên đọc lại mọi tệp YAML của bài và cho <code>kubectl</code> thật (chỉ phía máy, không cần cụm) sinh một hạn mức:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/01-manifest.mjs</code></pre>
<div class="out">labflow.yaml: Namespace/bai-9-4, Deployment/labflow-api
ghi-day.yaml: Pod/ghi-lop-ghi, Pod/ghi-emptydir
nhieu-pod.yaml: Deployment/nhieu-pod
dns-pod.yaml: Pod/do-dns, Pod/do-dns-chinh
kind-it-ip.yaml: Cluster/bai-9-4

$ kubectl create quota han-muc-dia -n bai-9-4 --hard=pods=20,requests.ephemeral-storage=2Gi,limits.ephemeral-storage=6Gi --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc-dia
  namespace: bai-9-4
spec:
  hard:
    limits.ephemeral-storage: 6Gi
    pods: "20"
    requests.ephemeral-storage: 2Gi
status: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đĩa node đầy thì vào node <code>rm -rf</code> trong thư mục của container runtime.</strong> Xoá tay dưới <code>/var/lib/containerd</code> làm sổ sách của runtime lệch với đĩa, node có thể hỏng nặng hơn. Hãy tìm Pod ăn đĩa, xoá hoặc sửa nó qua API; cần thì <code>cordon</code> và <code>drain</code> node (ngừng xếp thêm và dời Pod đi), rồi mới dọn hoặc thay node.</p></div>
<p><strong>Khi sự cố đã xảy ra: tìm Pod ăn đĩa.</strong> Đi theo bốn bước, đọc trước, sửa sau. Thay <code>&lt;node&gt;</code> bằng tên node thật.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Xác nhận và tìm node</span><span class="lz-d">describe từng node (STATUS Ready chưa loại trừ đầy đĩa): Conditions có DiskPressure=True, Taints có disk-pressure, Events cho biết kubelet đã làm gì.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ai đang ở trên node</span><span class="lz-d">Liệt kê mọi Pod của node đó, ở mọi namespace.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pod nào ăn đĩa</span><span class="lz-d">stats/summary cho số byte ephemeral-storage của từng Pod.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xử lý qua API</span><span class="lz-d">Sửa hoặc xoá Pod gây lỗi (sửa cả Deployment, nếu không Pod mới lại ghi tiếp).</span></div></div>
<pre><code class="language-bash"># 1. node nào đang DiskPressure?
# get nodes chỉ để lấy tên node: cột STATUS không cho biết DiskPressure
kubectl get nodes
# describe TỪNG node, xem Conditions, Taints, Events
kubectl describe node &lt;node&gt;
# 2. những Pod đang nằm trên node đó
kubectl get pods -A -o wide --field-selector spec.nodeName=&lt;node&gt;
# 3. số đo đĩa từng Pod (JSON dài; cần quyền nodes/proxy)
kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/stats/summary
# tuỳ chọn, nếu có jq: 10 Pod dùng nhiều đĩa tạm nhất (cột đầu là byte)
kubectl get --raw /api/v1/nodes/&lt;node&gt;/proxy/stats/summary | jq -r '.pods[] | [."ephemeral-storage".usedBytes // 0, .podRef.namespace, .podRef.name] | @tsv' | sort -rn | head</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm).</strong> Trong JSON, mỗi phần tử của <code>pods</code> có <code>podRef</code> (tên, namespace) và <code>ephemeral-storage.usedBytes</code>. Quyền <code>nodes/proxy</code> rất rộng (đi thẳng tới API của kubelet) nên thường chỉ đội nền tảng có; bạn bị từ chối thì nhờ họ, đừng tự xin cấp rộng. Nếu tổng của các Pod nhỏ hơn nhiều so với đĩa đã dùng, thủ phạm có thể là ảnh, log hệ thống hay thứ khác ngoài Pod.</p></div>

<h3>9. DNS chậm: con số 5 giây, và vì sao Alpine khác</h3>
<p>Liên tưởng: bạn hỏi tổng đài hai câu cùng lúc, số máy lẻ kiểu cũ (bản ghi A, địa chỉ IPv4) và kiểu mới (AAAA, IPv6). Một câu trả lời lạc mất. Bạn không biết nó lạc, cứ cầm máy chờ cho hết giờ rồi hỏi lại.</p>
<p><strong>5 giây là con số của glibc</strong>, thư viện C trong ảnh Debian như <code>node:22-slim</code>. Thư viện phân giải của glibc mặc định chờ <code>timeout</code> 5 giây và thử <code>attempts</code> 2 lần (trang man <code>resolv.conf</code>). Vì vậy một gói DNS qua UDP bị mất thường hiện ra thành “request chậm đúng khoảng 5 giây”. Issue <code>kubernetes/kubernetes#56903</code> (mở 12/2017) ghi đúng triệu chứng đó. Một người duy trì dự án nhận xét 5 giây gần như luôn là dấu hiệu một gói bị rơi. Vài người bình luận chỉ ra một lỗi tranh chấp (race) trong bảng theo dõi kết nối <em>conntrack</em> của nhân Linux khi A và AAAA đi cùng lúc. Đó là ý kiến trong issue, không phải kết luận chung cho mọi cụm.</p>
<p><strong>Ảnh Alpine dùng musl, và musl chờ kiểu khác.</strong> Pod đo DNS của bài này và nhiều app Node chạy <code>node:22-alpine</code>. Với musl, <code>timeout</code> là <em>tổng</em> thời gian chờ, và trong khoảng đó nó gửi lại sau mỗi <code>timeout / attempts</code>. Mặc định 5 giây và 2 lần nghĩa là gửi lại ở khoảng giây 2,5 rồi bỏ cuộc ở giây 5. Ví dụ tổng đài: người dùng glibc chờ hết 5 phút mới gọi lại; người dùng musl tự đặt “tôi chỉ có 5 phút”, nửa chừng đã bấm gọi lại.</p>
<table><thead><tr><th>Cấu hình</th><th>glibc (<code>node:22-slim</code>)</th><th>musl (<code>node:22-alpine</code>)</th></tr></thead><tbody><tr><td><code>timeout</code> là gì</td><td>Thời gian chờ một lần gửi</td><td>Tổng thời gian chờ</td></tr><tr><td>Mặc định, mất 1 gói</td><td>chậm khoảng 5 giây</td><td>chậm khoảng 2,5 giây</td></tr><tr><td><code>timeout:2 attempts:3</code>, mất 1 gói</td><td>chậm khoảng 2 giây</td><td>chậm khoảng 0,67 giây</td></tr><tr><td><code>timeout:2 attempts:3</code>, mất mãi</td><td>6 giây trong lần đo dưới</td><td>bỏ cuộc sau khoảng 2 giây</td></tr></tbody></table>
<p>Đo thật trong hai container không có mạng ngoài: một máy chủ DNS giả ngay trong container nuốt câu trả lời AAAA, rồi gọi <code>dns.lookup</code>. Khối đầu là Alpine, khối sau là Debian slim:</p>
<pre><code class="language-bash">docker run --rm --network none -v "$PWD/chay/k8s-9-4-su-co/07-musl-glibc.mjs:/demo.mjs:ro" node:22-alpine node /demo.mjs
docker run --rm --network none -v "$PWD/chay/k8s-9-4-su-co/07-musl-glibc.mjs:/demo.mjs:ro" node:22-slim node /demo.mjs</code></pre>
<div class="out">thư viện C: musl

(mặc định: timeout 5, attempts 2)
  mất 1 gói AAAA: được sau 2.5 s; máy chủ nhận câu AAAA ở giây 0.0, 2.6
  AAAA mất mãi : EAI_AGAIN sau 5.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.5

options timeout:2 attempts:3
  mất 1 gói AAAA: được sau 0.7 s; máy chủ nhận câu AAAA ở giây 0.0, 0.7
  AAAA mất mãi : EAI_AGAIN sau 2.0 s; máy chủ nhận câu AAAA ở giây 0.0, 0.7, 1.4</div>
<div class="out">thư viện C: glibc

(mặc định: timeout 5, attempts 2)
  mất 1 gói AAAA: được sau 5.0 s; máy chủ nhận câu AAAA ở giây 0.0, 5.1
  AAAA mất mãi : được sau 15.0 s; máy chủ nhận câu AAAA ở giây 0.0, 5.0, 10.0

options timeout:2 attempts:3
  mất 1 gói AAAA: được sau 2.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.0
  AAAA mất mãi : được sau 6.0 s; máy chủ nhận câu AAAA ở giây 0.0, 2.0, 4.0</div>
<p>Đo một lần ngày 09/12/2026 (Docker 29.8.0, arm64, Node 22.23.5, musl 1.2.6, glibc 2.36); số của bạn lệch chút ít. Chú ý hai dòng “AAAA mất mãi”: musl báo lỗi <code>EAI_AGAIN</code> cho cả lần tra dù câu A đã có, còn glibc trong lần đo này vẫn trả được địa chỉ nhưng mất tới 15 giây với mặc định.</p>
<div class="callout warn"><p><strong>Tìm trễ DNS trên Alpine thì đừng chỉ lọc mốc 5 giây.</strong> Hãy tìm cả cụm quanh 2,5 giây (hoặc quanh 0,7 giây nếu đã đặt <code>timeout:2 attempts:3</code>), và lỗi <code>EAI_AGAIN</code>. Trước khi chọn ngưỡng, xem app chạy ảnh nền nào và <code>/etc/resolv.conf</code> ghi gì.</p></div>
<p>Demo tiếp theo gửi gói DNS thật tới một máy chủ giả trên <code>127.0.0.1</code>, cố ý nuốt câu trả lời. Thời gian chờ thu nhỏ còn 1 giây:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/05-dns-mat-goi.mjs</code></pre>
<div class="out">Máy chủ DNS giả, gói tin thật, timeout 1000 ms, thử tối đa 2 lần.

1. không mất gói nào
    A    được sau 2 ms
    AAAA được sau 2 ms
  app phải chờ cả hai: 2 ms

2. mất 1 câu trả lời AAAA
    (máy chủ nuốt câu trả lời AAAA)
    A    được sau 0 ms
    AAAA được sau 1002 ms
  app phải chờ cả hai: 1002 ms

3. AAAA mất liên tục
    (máy chủ nuốt câu trả lời AAAA)
    A    được sau 0 ms
    (máy chủ nuốt câu trả lời AAAA)
    AAAA ETIMEOUT sau 3005 ms
  app phải chờ cả hai: 3006 ms</div>
<p>Đo một lần trên máy soạn (macOS arm64, Node 26.8.1), máy bạn sẽ khác vài mili giây. Câu A đã có ngay, nhưng app chờ cả hai nên chậm theo câu lạc. Ca 3 lâu hơn hai lần chờ cộng lại: trong lần đo này thư viện DNS của Node chờ lần sau dài hơn lần đầu. Lưu ý demo dùng <code>resolve4/resolve6</code> của Node; <code>dns.lookup</code> trong Pod đi qua thư viện hệ thống nên con số khác, còn nhịp chờ và gửi lại là của từng thư viện, như hai lần đo ở trên.</p>
<p>Mất gói chỉ là một nguyên nhân. Hãy tách bằng cây sau:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chậm đều hay chậm thỉnh thoảng?</div><div class="lz-nsub">Thỉnh thoảng và trễ một khoảng gần cố định (glibc khoảng 5 s, musl khoảng 2,5 s): nghi mất gói rồi gửi lại.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chậm đều khi tải cao?</div><div class="lz-nsub">Xem CoreDNS: có bị bóp CPU, OOMKilled, khởi động lại không (bài 6.2; lệnh xem ở mục 11 phần C).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ chậm với tên ngoài cụm?</div><div class="lz-nsub">ndots nhân số câu hỏi (bài 3.2), hoặc máy chủ DNS phía trên chậm.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ một app Node chậm?</div><div class="lz-nsub">dns.lookup chạy trên nhóm luồng của libuv (mặc định 4 luồng); vài lần tra bị treo đủ làm việc khác phải xếp hàng.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ Pod trên một node?</div><div class="lz-nsub">Lỗi nằm ở node đó: mạng, conntrack, kube-proxy.</div></div></div></div>

<h3>10. Chữa DNS chậm theo thứ tự rẻ trước</h3>
<p><strong>Đo trước.</strong> Tệp <code>do-dns.mjs</code> đếm thời gian <code>dns.lookup</code>, đúng đường mà app Node đi, và đếm số lần vượt 500 ms và vượt 1 giây.</p>
<p><strong>Hỏi ít đi.</strong> Giữ kết nối (keep-alive, dùng lại một đường dây cho nhiều request) thì không phải tra tên mỗi lần. Demo có server HTTP thật và đếm số lần tra:</p>
<pre><code class="language-bash">node chay/k8s-9-4-su-co/06-giu-ket-noi.mjs</code></pre>
<div class="out">keepAlive=false → 20 request, tra tên 20 lần
keepAlive=true  → 20 request, tra tên 1 lần</div>
<p>Mặt trái: kết nối giữ lâu thì tải ít được chia lại sang Pod mới (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>).</p>
<p><strong>Chỉnh resolv.conf cho riêng Pod cần.</strong> <code>dnsConfig</code> ghi thẳng tuỳ chọn vào <code>/etc/resolv.conf</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: do-dns
  namespace: bai-9-4
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: do-dns-chinh
  namespace: bai-9-4
spec:
  dnsConfig:
    options:
      - name: ndots
        value: "2"
      - name: timeout
        value: "2"
      - name: attempts
        value: "3"
  containers:
    - name: node
      image: node:22-alpine
      command: ["sleep", "3600"]</code></pre>
<p>Cùng hai dòng này nhưng mỗi thư viện hiểu một kiểu (bảng ở mục 9). Với <strong>glibc</strong>, <code>timeout:2</code> là chờ 2 giây cho mỗi lần, <code>attempts:3</code> là tối đa 3 lượt. Với <strong>musl</strong> (hai Pod trong tệp trên dùng Alpine), nó nghĩa là gửi lại khoảng mỗi 0,67 giây và bỏ cuộc sau khoảng 2 giây tổng cộng. Mất một gói thì chờ ngắn hơn; đổi lại máy chủ chậm thật bị hỏi lại sớm và nhận thêm tải, và trên musl câu trả lời cần hơn 2 giây sẽ thành lỗi. <code>ndots: 2</code> đã phân tích ở bài 3.2. Với ảnh dùng glibc còn có <code>single-request-reopen</code> (gửi câu thứ hai bằng cổng mới); musl là thư viện khác, đừng trông chờ tuỳ chọn đó có tác dụng.</p>
<p><strong>Sửa ở tầng cụm.</strong> NodeLocal DNSCache chạy một bộ cache DNS ngay trên mỗi node. Tài liệu Kubernetes nêu lý do: bỏ qua bước đổi địa chỉ (DNAT) và theo dõi kết nối giúp giảm tranh chấp conntrack. Thêm nữa: cho CoreDNS đủ bộ nhớ, đủ bản sao, và giám sát nó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy DNS chậm liền cho app thử lại ngay, thật nhiều lần.</strong> Mỗi lần thử lại là thêm câu hỏi dội vào CoreDNS đang đuối, và CoreDNS đuối hơn thì càng nhiều lần thử lại. Thử lại phải có giới hạn và giãn dần. Bài 3.2 đã kể một sự cố thật của Zalando theo đúng vòng xoáy này.</p></div>

<h3>11. Chạy thử từng bước trên cụm kind của bạn</h3>
<p><strong>Phần A — cạn chỗ cho Pod</strong>, trên một cụm phụ nhỏ có <code>maxPods: 12</code> để khỏi đụng cụm chính:</p>
<pre><code class="language-yaml">kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: bai-9-4
nodes:
  - role: control-plane
  - role: worker
kubeadmConfigPatches:
  - |
    kind: KubeletConfiguration
    maxPods: 12</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: nhieu-pod
spec:
  replicas: 15
  selector:
    matchLabels:
      app: nhieu-pod
  template:
    metadata:
      labels:
        app: nhieu-pod
    spec:
      containers:
        - name: dung-yen
          image: registry.k8s.io/pause:3.10</code></pre>
<pre><code class="language-bash">kind create cluster --config chay/k8s-9-4-su-co/kind-it-ip.yaml
kubectl config current-context        # phải là kind-bai-9-4
kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"&#92;t"}{.spec.podCIDR}{"&#92;t"}{.status.allocatable.pods}{"&#92;n"}{end}'
kubectl apply -f chay/k8s-9-4-su-co/nhieu-pod.yaml
kubectl get pods -l app=nhieu-pod -o wide
kubectl describe pods -l app=nhieu-pod | grep -i "too many pods"
docker exec bai-9-4-worker cat /etc/cni/net.d/10-kindnet.conflist</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi node in một dải podCIDR riêng và số 12 ở cột cuối; một số Pod <code>nhieu-pod</code> ở Running, số còn lại ở Pending; sự kiện FailedScheduling nhắc “Too many pods”. Tệp cấu hình CNI cho thấy khối <code>ipam</code> kiểu <code>host-local</code> và thư mục <code>dataDir</code> nơi địa chỉ đã phát được ghi lại; liệt kê thư mục đó bằng <code>docker exec</code> để thấy từng địa chỉ (phiên bản kind khác có thể ghi khác). <strong>Đạt khi:</strong> bạn giải thích được vì sao worker nhận ít hơn 12 Pod <code>nhieu-pod</code> (kube-proxy và kindnet cũng chiếm suất).</p></div>
<pre><code class="language-bash">kind delete cluster --name bai-9-4
kubectl config use-context kind-labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cụm phụ bị xoá, ngữ cảnh quay về <code>kind-labflow</code>. <strong>Đạt khi:</strong> <code>kind get clusters</code> không còn <code>bai-9-4</code>.</p></div>
<p><strong>Phần B — bị đuổi vì vượt trần đĩa.</strong> Hai Pod ghi nhiều hơn mức cho phép (120 MiB và 60 MiB, nhỏ, an toàn cho laptop):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: ghi-lop-ghi
  namespace: bai-9-4
spec:
  restartPolicy: Never
  containers:
    - name: ghi
      image: busybox:1.36
      command: ["sh", "-c", "dd if=/dev/zero of=/var/rac bs=1M count=120; sleep 3600"]
      resources:
        requests:
          ephemeral-storage: 20Mi
        limits:
          ephemeral-storage: 50Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: ghi-emptydir
  namespace: bai-9-4
spec:
  restartPolicy: Never
  containers:
    - name: ghi
      image: busybox:1.36
      command: ["sh", "-c", "dd if=/dev/zero of=/cache/rac bs=1M count=60; sleep 3600"]
      volumeMounts:
        - name: cache
          mountPath: /cache
  volumes:
    - name: cache
      emptyDir:
        sizeLimit: 20Mi</code></pre>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-4-su-co/labflow.yaml
kubectl apply -f chay/k8s-9-4-su-co/ghi-day.yaml
kubectl -n bai-9-4 get pods -w          # Ctrl+C khi đã thấy đổi trạng thái
kubectl -n bai-9-4 describe pod ghi-lop-ghi
kubectl -n bai-9-4 describe pod ghi-emptydir
kubectl -n bai-9-4 get events --field-selector reason=Evicted</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau một lúc (kubelet đo theo chu kỳ), hai Pod <code>ghi-…</code> bị kết thúc với lý do Evicted; thông điệp của Pod thứ nhất nói về đĩa tạm vượt limit, của Pod thứ hai nêu tên volume <code>cache</code> vượt <code>sizeLimit</code>; các Pod <code>labflow-api</code> vẫn Running. Nếu không Pod nào bị đuổi, kubelet trên máy bạn có thể không đo được đĩa tạm. <strong>Đạt khi:</strong> bạn chỉ được dòng nào trong manifest gây ra từng lần đuổi.</p></div>
<div class="callout danger"><p>Đừng cố làm đầy đĩa node để xem DiskPressure. “Node” của kind là container, dùng chung đĩa Docker trên laptop của bạn: bạn sẽ làm đầy đĩa của chính mình. Phần đó xem bằng mô phỏng ở mục 7.</p></div>
<p><strong>Phần C — đo DNS từ trong Pod:</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-4-su-co/dns-pod.yaml
kubectl -n bai-9-4 wait --for=condition=Ready pod/do-dns pod/do-dns-chinh --timeout=180s
kubectl -n bai-9-4 exec do-dns -- cat /etc/resolv.conf
kubectl -n bai-9-4 exec do-dns-chinh -- cat /etc/resolv.conf
kubectl -n bai-9-4 exec -i do-dns -- node --input-type=module - kubernetes.default 200 &lt; chay/k8s-9-4-su-co/do-dns.mjs
kubectl -n kube-system get deploy coredns
# cột RESTARTS: CoreDNS có khởi động lại không
kubectl -n kube-system get pods -l k8s-app=kube-dns -o wide
# Last State / Reason: có OOMKilled không
kubectl -n kube-system describe pods -l k8s-app=kube-dns
# 50 dòng log cuối của mỗi Pod: tìm lỗi, timeout tới DNS phía trên
kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50
kubectl delete namespace bai-9-4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod thứ hai có dòng <code>options</code> chứa <code>ndots:2</code>, <code>timeout:2</code>, <code>attempts:3</code>; lệnh đo in một dòng thời gian giữa/p95/chậm nhất và số lần quá 500 ms, quá 1000 ms (cụm khoẻ trên laptop thường là 0); Deployment <code>coredns</code> đủ bản sao Ready; cột RESTARTS đứng yên và <code>describe</code> không có Last State với lý do OOMKilled. Các lệnh này <strong>không cho thấy CPU bị bóp</strong>: phải xem bằng metrics (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">bài 9.2</a>). <strong>Đạt khi:</strong> bạn ghi lại được ba con số đó làm “mức bình thường” để so lúc sự cố. Trên PowerShell không dùng được dấu <code>&lt;</code> kiểu này: chạy trong Git Bash hoặc WSL.</p></div>

<h3>12. “Nếu… thì sao?” và góc kẻ xấu</h3>
<ul><li><strong>Demo SWP391, xoá Pod rồi mà Pod mới đứng ContainerCreating mãi?</strong> Đọc sự kiện trước. FailedCreatePodSandBox thì là mạng; FailedMount thì là volume.</li><li><strong>Pod hiện Evicted chất đống?</strong> Đó là xác còn lại để bạn đọc lý do. Pod thay thế do Deployment tạo là Pod khác. Đọc xong rồi dọn (lệnh ngay dưới), và sửa nguyên nhân.</li><li><strong>Một node DiskPressure, Pod dời sang node khác rồi node đó cũng đầy?</strong> Pod gây lỗi mang theo thói quen ghi đĩa. Không đặt limit thì sự cố “đi du lịch” khắp cụm.</li></ul>
<p>Dọn Pod Evicted: xem danh sách và đọc lý do trước, rồi mới xoá. Chưa chạy trong bài (máy soạn không có cụm).</p>
<pre><code class="language-bash"># xem trước: những Pod nào sẽ bị xoá
kubectl get pods -n &lt;ns&gt; --field-selector status.phase=Failed
# xoá MỌI Pod Failed trong namespace, không riêng Evicted
kubectl delete pod -n &lt;ns&gt; --field-selector status.phase=Failed</code></pre>
<p><strong>Góc kẻ xấu.</strong> Kẻ chiếm được một Pod (hoặc một bug) có thể cố làm cạn tài nguyên chung. Mỗi kiểu cần rào riêng:</p>
<table><thead><tr><th>Kiểu phá</th><th>Cách phòng và xử lý</th></tr></thead><tbody><tr><td>Ghi đầy đĩa tạm để Pod khác bị đuổi</td><td>Limit <code>ephemeral-storage</code>, ResourceQuota cho đĩa, cảnh báo đĩa node</td></tr><tr><td>Có quyền tạo Pod thì tạo thật nhiều để ngốn địa chỉ</td><td>Quyền tạo Pod chặt (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), ResourceQuota số Pod, cảnh báo khi namespace tăng bất thường</td></tr><tr><td>Bắn hàng loạt câu hỏi DNS</td><td>Giám sát số truy vấn mỗi giây (QPS) theo nguồn; cô lập hoặc xoá Pod gây ra; tăng sức chứa CoreDNS hoặc dùng NodeLocal DNSCache</td></tr></tbody></table>
<p>NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>) chỉ thu hẹp <em>Pod nào được gửi tới đâu</em>. Nó không giới hạn tốc độ, nên không chặn được dồn truy vấn từ một Pod đã được phép gọi kube-dns, mà Pod bị chiếm thường vẫn được phép.</p>

<h3>13. Với cuongthai.com: một VPS thì làm thế nào</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS. Ngày 18/08/2026, một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa tụt còn 1,8 GB khi build Next.js). Trước đó, cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Hiện lá chắn là build ảnh ở máy nhà và một job dọn đĩa hằng tuần.</p></div>
<table><thead><tr><th>Việc đang làm tay</th><th>Kubernetes làm hộ được</th><th>Không làm hộ được</th></tr></thead><tbody><tr><td>Dọn ảnh cũ theo lịch</td><td>kubelet tự dọn ảnh không dùng khi đĩa quá ngưỡng</td><td>Cache của việc build (không nên build trên node)</td></tr><tr><td>Một container ghi bừa ăn hết đĩa</td><td>Đuổi đúng Pod theo limit</td><td>Dữ liệu PostgreSQL phình trên volume bền: vẫn phải giám sát và mở rộng</td></tr></tbody></table>
<p>Hết IP gần như không phải chuyện của một VPS vài container, và Compose không có <code>ndots:5</code>. <strong>Đừng chuyển sang Kubernetes chỉ vì đĩa đầy</strong>: đặt xoay vòng log (<a href="/courses/docker/learn?lessonSlug=dk-11-3-log">Docker 11.3</a>), cảnh báo đĩa và dọn định kỳ là đủ. Cơ chế của bài này đáng giá khi nhiều đội chia nhau nhiều node và bạn không thể canh từng máy.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Tính mạng trước khi dựng cụm:</strong> dải Pod, dải Service, cỡ lát, số node dự kiến, và không trùng với mạng công ty. Ghi vào tài liệu và mã hạ tầng trong Git.</li><li><strong>Rào mặc định cho mỗi namespace:</strong> LimitRange (giá trị mặc định khi Pod quên khai) và ResourceQuota, review như mã, đưa lên qua CI hoặc GitOps.</li><li><strong>Cảnh báo sớm:</strong> đĩa node theo phần trăm, điều kiện DiskPressure, số địa chỉ còn lại của subnet, thời gian trả lời và tỉ lệ lỗi của CoreDNS.</li><li><strong>Runbook</strong> (sổ tay xử lý sự cố) mỗi ca một trang: triệu chứng, lệnh đọc, cách cầm máu, ai có quyền drain node. Quy trình trực sự cố sẽ học kỹ ở <a href="/courses/incident-response">khoá Incident Response</a>.</li><li><strong>Dev thường chỉ được đọc</strong> trên production; sửa node và <code>kube-system</code> là việc của đội nền tảng.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher — Pod đứng ContainerCreating, bạn làm gì?</strong><br><em>Trả lời mẫu:</em> <code>kubectl describe pod</code>, đọc Events; phân biệt lỗi mạng (FailedCreatePodSandBox) với lỗi volume (FailedMount) và kéo ảnh.<br><em>Hỏi sâu:</em> khác Pending chỗ nào? Pending là thường chưa được gán node; ContainerCreating là đã có node nhưng chưa dựng xong.<br><em>Lỗi hay gặp:</em> chạy <code>kubectl logs</code> trong khi container chưa hề khởi động.</p>
<p><strong>1–2 năm — Node báo DiskPressure, chuyện gì xảy ra?</strong><br><em>Trả lời mẫu:</em> node bị taint không nhận Pod mới; kubelet dọn container chết và ảnh không dùng; vẫn thiếu thì đuổi Pod, ưu tiên Pod vượt request.<br><em>Hỏi sâu:</em> PDB có cứu được không? Không, đuổi do áp lực node không xét PDB.<br><em>Lỗi hay gặp:</em> nói “Pod được di chuyển sang node khác”. Pod không di chuyển; controller tạo Pod mới.</p>
<p><strong>1–2 năm — DNS thỉnh thoảng chậm khoảng 5 giây, vì sao?</strong><br><em>Trả lời mẫu:</em> thường là gói UDP bị mất, thư viện chờ rồi hỏi lại; một thủ phạm đã được bàn nhiều là race ở conntrack. Đo, xem CoreDNS, cân nhắc NodeLocal DNSCache.<br><em>Hỏi sâu:</em> vì sao đúng 5 giây? Đó là mặc định <code>timeout:5</code> của glibc (ảnh Debian như <code>node:22-slim</code>). Trên Alpine (musl), mặc định gửi lại sau khoảng 2,5 giây nên mất một gói thường không hiện thành 5 giây.<br><em>Lỗi hay gặp:</em> chỉ tăng bản sao CoreDNS mà không chứng minh nó quá tải; hoặc không thấy mốc 5 giây thì kết luận không phải DNS.</p>
<p><strong>3+ năm — Bạn lập kế hoạch địa chỉ cho cụm 200 node thế nào?</strong><br><em>Trả lời mẫu:</em> chọn maxPods thật cần, suy ra cỡ lát, nhân số node cộng dư cho nâng cấp và tăng trưởng ra dải cụm; kiểm không trùng VPC, VPN, mạng văn phòng.<br><em>Hỏi sâu:</em> vì sao phải dư cho nâng cấp? Nâng cấp kiểu thay node tạo node mới trước khi xoá node cũ, và rolling update cần Pod dư.<br><em>Lỗi hay gặp:</em> tính theo số Pod hiện tại, quên rằng mỗi node giữ cả lát.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Không có link tải. Các tệp YAML đã in ở trên; lưu các tệp dưới đây vào cùng thư mục <code>chay/k8s-9-4-su-co/</code> và chạy từ thư mục gốc. <code>01-manifest.mjs</code> cần có <code>kubectl</code>. <code>05</code> và <code>06</code> mở cổng 19900 và 19910 trên máy bạn rồi tự đóng. <code>07</code> chỉ chạy trong container dùng một lần (lệnh ở mục 9), vì nó ghi đè <code>/etc/resolv.conf</code>.</p>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">// 01 — Đọc lại mọi manifest của bài; cho kubectl THẬT (chỉ client) sinh một hạn mức cho namespace.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

for (const f of ['labflow.yaml', 'ghi-day.yaml', 'nhieu-pod.yaml', 'dns-pod.yaml', 'kind-it-ip.yaml']) {
  const ds = yaml.loadAll(readFileSync(new URL(f, import.meta.url), 'utf8'));
  console.log(&#96;&#36;{f}: &#36;{ds.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? d.name}&#96;).join(', ')}&#96;);
}

const a = ['create', 'quota', 'han-muc-dia', '-n', 'bai-9-4',
  '--hard=pods=20,requests.ephemeral-storage=2Gi,limits.ephemeral-storage=6Gi', '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{a.join(' ')}&#96;);
process.stdout.write(execFileSync('kubectl', a, {
  encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
}));</code></pre>
<p><code>02-dem-ip.mjs</code></p>
<pre><code class="language-javascript">// 02 — PHÉP TÍNH từ kich-ban-ip.yaml: cụm chứa được bao nhiêu node và Pod trước khi hết địa chỉ.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const kb = yaml.load(readFileSync(new URL('kich-ban-ip.yaml', import.meta.url), 'utf8'));
const mask = (cidr) =&gt; Number(cidr.split('/')[1]);
const soDiaChi = (m) =&gt; 2 ** (32 - m);

console.log('PHÉP TÍNH (không phải Kubernetes thật) — mỗi node nhận một lát của dải cụm');
console.log('Giả định: IPv4, IPAM kiểu host-local (trừ địa chỉ mạng, quảng bá, cổng ra).&#92;n');
for (const c of kb.cum) {
  const soNode = 2 ** (c.mask_node - mask(c.dai_cum));
  const ipMoiNode = soDiaChi(c.mask_node) - 3;
  const podMoiNode = Math.min(c.max_pods, ipMoiNode);
  console.log(&#96;&#36;{c.ten}: dải &#36;{c.dai_cum}, lát /&#36;{c.mask_node}, maxPods &#36;{c.max_pods}&#96;);
  console.log(&#96;  số lát = số node tối đa : &#36;{soNode}&#96;);
  console.log(&#96;  IP phát được mỗi node   : &#36;{ipMoiNode}&#96;);
  console.log(&#96;  Pod tối đa mỗi node     : &#36;{podMoiNode}&#96;);
  console.log(&#96;  Pod tối đa cả cụm       : &#36;{soNode * podMoiNode}&#96;);
  console.log(&#96;  IP giữ chỗ mà không dùng được cho Pod, mỗi node: &#36;{soDiaChi(c.mask_node) - podMoiNode}&#92;n&#96;);
}
console.log('Subnet trên AWS (đám mây giữ lại 5 địa chỉ mỗi subnet; Pod, node, load balancer dùng chung phần còn lại):');
for (const s of kb.subnet_aws) console.log(&#96;  &#36;{s.padEnd(14)} → &#36;{soDiaChi(mask(s)) - 5} địa chỉ dùng được&#96;);</code></pre>
<p><code>03-het-ip.mjs</code></p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG hết IP: đọc node-it-ip.yaml và labflow.yaml (chiến lược rollout). Sửa YAML rồi chạy lại.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const doc = (f) =&gt; readFileSync(new URL(f, import.meta.url), 'utf8');
const kb = yaml.load(doc('node-it-ip.yaml'));
const dep = yaml.loadAll(doc('labflow.yaml')).find((d) =&gt; d.kind === 'Deployment');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io (maxPods, rolling update) và CNI host-local');
console.log('Bỏ qua: CPU, bộ nhớ, thời gian chờ thử lại, thời gian trả IP về.&#92;n');

const taoNode = (maxPods) =&gt; kb.nodes.map((n) =&gt; ({
  ten: n.ten,
  maxPods: maxPods ?? n.max_pods,
  pod: n.pod_he_thong_co_ip_rieng + n.pod_dung_mang_node,
  ipConLai: 2 ** (32 - n.mask) - 3 - n.pod_he_thong_co_ip_rieng,
}));

// scheduler chỉ đếm số Pod so với maxPods; IP là việc của CNI, sau khi Pod đã được gán node
function themPod(nodes) {
  const ung = nodes.filter((n) =&gt; n.pod &lt; n.maxPods).sort((a, b) =&gt; a.pod - b.pod);
  if (!ung.length) return { trangThai: 'Pending' };
  const n = ung[0];
  n.pod++;
  if (n.ipConLai &gt; 0) { n.ipConLai--; return { trangThai: 'Running', node: n }; }
  return { trangThai: 'ContainerCreating', node: n };
}

function dat(maxPods) {
  const nodes = taoNode(maxPods);
  const dem = { Running: 0, ContainerCreating: 0, Pending: 0 };
  for (let i = 0; i &lt; kb.muon_chay; i++) dem[themPod(nodes).trangThai]++;
  console.log(&#96;maxPods=&#36;{nodes[0].maxPods}, xin &#36;{kb.muon_chay} bản sao:&#96;);
  console.log(&#96;  Running &#36;{dem.Running} · ContainerCreating (kẹt vì hết IP) &#36;{dem.ContainerCreating} · Pending (đủ maxPods) &#36;{dem.Pending}&#96;);
  for (const n of nodes) console.log(&#96;  &#36;{n.ten}: &#36;{n.pod}/&#36;{n.maxPods} Pod, còn &#36;{n.ipConLai} IP&#96;);
  console.log('');
}
dat();
dat(16);

// rollout khi IP đã dùng hết: Pod mới cần IP trước khi Pod cũ được xoá hay không?
function capNhat(maxSurge, maxUnavailable) {
  const nodes = taoNode(16);
  const cu = [];
  // lấp tới khi hết IP hoặc hết suất maxPods
  while (nodes.some((n) =&gt; n.ipConLai &gt; 0)) {
    const p = themPod(nodes);
    if (p.trangThai !== 'Running') break;
    cu.push(p);
  }
  const muon = cu.length;
  let moi = 0, ket = 0;
  console.log(&#96;Cập nhật &#36;{muon} bản sao, maxSurge=&#36;{maxSurge}, maxUnavailable=&#36;{maxUnavailable}, IP còn &#36;{nodes.reduce((t, n) =&gt; t + n.ipConLai, 0)}:&#96;);
  for (let vong = 1; vong &lt;= 3 &amp;&amp; cu.length; vong++) {
    let xoa = Math.max(0, cu.length + moi - (muon - maxUnavailable));
    xoa = Math.min(xoa, cu.length);
    for (let i = 0; i &lt; xoa; i++) { const p = cu.pop(); p.node.pod--; p.node.ipConLai++; }
    const tao = Math.max(0, Math.min(muon + maxSurge - cu.length - moi - ket, muon - moi - ket));
    for (let i = 0; i &lt; tao; i++) themPod(nodes).trangThai === 'Running' ? moi++ : ket++;
    console.log(&#96;  vòng &#36;{vong}: xoá &#36;{xoa} cũ, tạo &#36;{tao} → cũ &#36;{cu.length}, mới Ready &#36;{moi}, mới kẹt &#36;{ket}&#96;);
    if (!xoa &amp;&amp; !tao) break;
  }
  console.log('');
}
const ru = dep.spec.strategy.rollingUpdate;
capNhat(ru.maxSurge, ru.maxUnavailable);
capNhat(0, 1);</code></pre>
<p><code>04-day-dia.mjs</code></p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG node đầy đĩa: đọc dia.yaml. Sửa số rồi chạy lại.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const goc = yaml.load(readFileSync(new URL('dia.yaml', import.meta.url), 'utf8'));
const GC_CAO = 85, GC_THAP = 80, NGUONG_TRONG = 10; // mặc định kubelet (%)

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Node-pressure Eviction, Garbage Collection');
console.log('Giả định một đĩa chung. Bỏ qua: inode, ngưỡng mềm, chu kỳ đo, thời gian chờ 5 phút.');
console.log('Chỉ xét ngưỡng nodefs.available &lt; 10%, KHÔNG xét imagefs.available &lt; 15%.&#92;n');

function chay(tieuDe, gioiHan) {
  const s = structuredClone(goc);
  const dung = () =&gt; s.he_dieu_hanh_gib + s.container_da_chet_gib
    + s.anh.reduce((t, a) =&gt; t + a.gib, 0) + s.pods.reduce((t, p) =&gt; t + p.dung_gib, 0);
  const pct = () =&gt; Math.round((dung() / s.dia_gib) * 100);
  const xoaAnh = (denMuc) =&gt; {
    for (const a of s.anh.filter((x) =&gt; !x.dang_dung)) {
      if (pct() &lt;= denMuc) break;
      s.anh.splice(s.anh.indexOf(a), 1);
      console.log(&#96;    xoá ảnh không dùng &#36;{a.ten} (&#36;{a.gib} GiB) → đĩa &#36;{pct()}%&#96;);
    }
  };
  console.log(&#96;=== &#36;{tieuDe}&#96;);
  for (let buoc = 0; buoc &lt;= 5; buoc++) {
    if (buoc &gt; 0) for (const p of s.pods) p.dung_gib += p.tang_moi_buoc_gib ?? 0;
    console.log(&#96;bước &#36;{buoc}: đĩa &#36;{pct()}%&#96;);
    const lo = s.pods.find((p) =&gt; gioiHan &amp;&amp; p.ten === 'xuat-bao-cao' &amp;&amp; p.dung_gib &gt; gioiHan);
    if (lo) {
      console.log(&#96;    &#36;{lo.ten} dùng &#36;{lo.dung_gib} GiB &gt; limit &#36;{gioiHan} GiB → kubelet đuổi RIÊNG Pod này&#96;);
      s.pods.splice(s.pods.indexOf(lo), 1);
      console.log(&#96;    đĩa còn &#36;{pct()}%, node không bị DiskPressure&#96;);
      return;
    }
    if (pct() &gt; GC_CAO) xoaAnh(GC_THAP);
    if (100 - pct() &gt;= NGUONG_TRONG) continue;
    console.log(&#96;    trống dưới &#36;{NGUONG_TRONG}% → DiskPressure=True, node không nhận Pod mới&#96;);
    console.log(&#96;    dọn container đã chết (&#36;{s.container_da_chet_gib} GiB)&#96;);
    s.container_da_chet_gib = 0;
    xoaAnh(0);
    if (100 - pct() &gt;= NGUONG_TRONG) { console.log('    đủ chỗ, chưa phải đuổi Pod nào'); continue; }
    // thứ tự: vượt request trước → priority thấp trước → vượt nhiều trước
    const hang = [...s.pods].sort((a, b) =&gt;
      (b.dung_gib &gt; b.request_gib) - (a.dung_gib &gt; a.request_gib)
      || a.priority - b.priority
      || (b.dung_gib - b.request_gib) - (a.dung_gib - a.request_gib));
    console.log(&#96;    thứ tự xét đuổi: &#36;{hang.map((p) =&gt; &#96;&#36;{p.ten}(&#36;{p.dung_gib}/&#36;{p.request_gib})&#96;).join(' &gt; ')}&#96;);
    while (100 - pct() &lt; NGUONG_TRONG &amp;&amp; hang.length) {
      const p = hang.shift();
      s.pods.splice(s.pods.indexOf(p), 1);
      console.log(&#96;    đuổi &#36;{p.ten}, trả lại &#36;{p.dung_gib} GiB → đĩa &#36;{pct()}%&#96;);
    }
    return;
  }
}
chay('A. xuat-bao-cao ghi tệp tạm, KHÔNG có limit ephemeral-storage');
console.log('');
chay('B. cùng Pod đó, limit ephemeral-storage 10 GiB', 10);</code></pre>
<p><code>05-dns-mat-goi.mjs</code></p>
<pre><code class="language-javascript">// 05 — Gói DNS THẬT trên 127.0.0.1:19900: một gói trả lời bị "mất" thì lần tra chậm bao lâu?
// Máy chủ này KHÔNG phải CoreDNS. Thời gian chờ đặt 1 giây (thu nhỏ; mặc định của glibc là 5 giây).
import dgram from 'node:dgram';
import { Resolver } from 'node:dns/promises';

const mat = new Map(); // "A" | "AAAA" → số gói trả lời còn phải nuốt
const may = dgram.createSocket('udp4');
may.on('message', (goi, khach) =&gt; {
  let i = 12;
  while (goi[i]) i += goi[i] + 1;
  const loai = goi.readUInt16BE(i + 1) === 28 ? 'AAAA' : 'A';
  if (mat.get(loai) &gt; 0) { mat.set(loai, mat.get(loai) - 1); console.log(&#96;    (máy chủ nuốt câu trả lời &#36;{loai})&#96;); return; }
  const duLieu = loai === 'A' ? [127, 0, 0, 1] : [...new Array(15).fill(0), 1];
  const traLoi = Buffer.from([0xc0, 0x0c, 0, loai === 'A' ? 1 : 28, 0, 1, 0, 0, 0, 30, 0, duLieu.length, ...duLieu]);
  const dau = Buffer.alloc(12);
  goi.copy(dau, 0, 0, 2);
  dau.writeUInt16BE(0x8580, 2);
  dau.writeUInt16BE(1, 4);
  dau.writeUInt16BE(1, 6);
  may.send(Buffer.concat([dau, goi.subarray(12, i + 5), traLoi]), khach.port, khach.address);
});
await new Promise((ok, hong) =&gt; { may.once('error', hong); may.bind(19900, '127.0.0.1', ok); });
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  async function tra(nhan, nuot) {
    mat.clear();
    for (const [k, v] of Object.entries(nuot)) mat.set(k, v);
    const r = new Resolver({ timeout: 1000, tries: 2 });
    r.setServers(['127.0.0.1:19900']);
    const ten = 'labflow-api.test';
    console.log(nhan);
    const t = performance.now();
    const doTung = async (loai, p) =&gt; {
      const kq = await p.then(() =&gt; 'được', (e) =&gt; e.code);
      console.log(&#96;    &#36;{loai.padEnd(4)} &#36;{kq} sau &#36;{Math.round(performance.now() - t)} ms&#96;);
    };
    await Promise.all([doTung('A', r.resolve4(ten)), doTung('AAAA', r.resolve6(ten))]);
    console.log(&#96;  app phải chờ cả hai: &#36;{Math.round(performance.now() - t)} ms&#92;n&#96;);
  }
  console.log('Máy chủ DNS giả, gói tin thật, timeout 1000 ms, thử tối đa 2 lần.&#92;n');
  await tra('1. không mất gói nào', {});
  await tra('2. mất 1 câu trả lời AAAA', { AAAA: 1 });
  await tra('3. AAAA mất liên tục', { AAAA: 99 });
} finally {
  clearTimeout(hen);
  may.close();
}</code></pre>
<p><code>06-giu-ket-noi.mjs</code></p>
<pre><code class="language-javascript">// 06 — Server HTTP THẬT ở 127.0.0.1:19910: giữ kết nối thì app phải tra tên bao nhiêu lần?
import http from 'node:http';

const server = http.createServer((req, res) =&gt; res.end('ok'));
await new Promise((ok, hong) =&gt; { server.once('error', hong); server.listen(19910, '127.0.0.1', ok); });
const hen = setTimeout(() =&gt; process.exit(1), 10000);

try {
  async function ban(keepAlive) {
    let soLanTra = 0;
    // thay cho dns.lookup để đếm; luôn trả 127.0.0.1
    const lookup = (ten, tuyChon, xong) =&gt; {
      soLanTra++;
      if (tuyChon.all) xong(null, [{ address: '127.0.0.1', family: 4 }]);
      else xong(null, '127.0.0.1', 4);
    };
    const agent = new http.Agent({ keepAlive });
    for (let i = 0; i &lt; 20; i++) {
      await new Promise((ok, hong) =&gt; {
        http.get({ host: 'labflow-api.test', port: 19910, agent, lookup }, (res) =&gt; {
          res.resume();
          res.on('end', ok);
        }).on('error', hong);
      });
    }
    agent.destroy();
    console.log(&#96;keepAlive=&#36;{String(keepAlive).padEnd(5)} → 20 request, tra tên &#36;{soLanTra} lần&#96;);
  }
  await ban(false);
  await ban(true);
} finally {
  clearTimeout(hen);
  server.closeAllConnections();
  server.close();
}</code></pre>
<p><code>07-musl-glibc.mjs</code></p>
<pre><code class="language-javascript">// 07 — CHỈ chạy trong container dùng một lần (--network none): nó ghi đè /etc/resolv.conf.
// Máy chủ DNS giả ở 127.0.0.1:53 nuốt câu trả lời AAAA; dns.lookup đi qua thư viện C của ảnh.
import dgram from 'node:dgram';
import fs from 'node:fs';
import { execFile } from 'node:child_process';

if (!fs.existsSync('/.dockerenv')) { console.log('Chỉ chạy bằng docker run, xem lệnh trong bài.'); process.exit(1); }
let nuot = 0, t0 = 0, lanHoi = [];
const may = dgram.createSocket('udp4');
may.on('message', (goi, khach) =&gt; {
  let i = 12;
  while (goi[i]) i += goi[i] + 1;
  const aaaa = goi.readUInt16BE(i + 1) === 28;
  if (aaaa) lanHoi.push(Math.round((performance.now() - t0) / 100) / 10);
  if (aaaa &amp;&amp; nuot &gt; 0) { nuot--; return; }
  const duLieu = aaaa ? [...new Array(15).fill(0), 1] : [127, 0, 0, 1];
  const traLoi = Buffer.from([0xc0, 0x0c, 0, aaaa ? 28 : 1, 0, 1, 0, 0, 0, 30, 0, duLieu.length, ...duLieu]);
  const dau = Buffer.alloc(12);
  goi.copy(dau, 0, 0, 2);
  dau.writeUInt16BE(0x8580, 2);
  dau.writeUInt16BE(1, 4);
  dau.writeUInt16BE(1, 6);
  may.send(Buffer.concat([dau, goi.subarray(12, i + 5), traLoi]), khach.port, khach.address);
});
await new Promise((ok, hong) =&gt; { may.once('error', hong); may.bind(53, '127.0.0.1', ok); });

// tiến trình con đo thời gian một lần dns.lookup
const con = &#96;const t = performance.now();
require('node:dns').lookup('labflow-api.test', { all: true }, (e) =&gt;
  console.log((e ? e.code : 'được') + ' sau ' + ((performance.now() - t) / 1000).toFixed(1) + ' s'));&#96;;

const thuVien = process.report.getReport().header.glibcVersionRuntime ? 'glibc' : 'musl';
console.log(&#96;thư viện C: &#36;{thuVien}&#96;);
for (const options of ['', 'options timeout:2 attempts:3']) {
  fs.writeFileSync('/etc/resolv.conf', &#96;nameserver 127.0.0.1&#92;n&#36;{options}&#92;n&#96;);
  console.log(&#96;&#92;n&#36;{options || '(mặc định: timeout 5, attempts 2)'}&#96;);
  for (const [nhan, soGoi] of [['mất 1 gói AAAA', 1], ['AAAA mất mãi ', 99]]) {
    nuot = soGoi; lanHoi = []; t0 = performance.now();
    const kq = await new Promise((ok) =&gt; execFile(process.execPath, ['-e', con], (e, out) =&gt; ok(out.trim())));
    console.log(&#96;  &#36;{nhan}: &#36;{kq}; máy chủ nhận câu AAAA ở giây &#36;{lanHoi.map((s) =&gt; s.toFixed(1)).join(', ')}&#96;);
  }
}
may.close();</code></pre>
<p><code>do-dns.mjs</code></p>
<pre><code class="language-javascript">// do-dns.mjs &lt;ten&gt; [so_lan] — đo dns.lookup (đúng đường app Node đi). Chạy được trong Pod lẫn trên máy.
import { lookup } from 'node:dns/promises';

const ten = process.argv[2] ?? 'localhost';
const soLan = Number(process.argv[3] ?? 50);
const ms = [];
let loi = 0;
for (let i = 0; i &lt; soLan; i++) {
  const t = performance.now();
  try { await lookup(ten); } catch { loi++; }
  ms.push(performance.now() - t);
}
ms.sort((a, b) =&gt; a - b);
const o = (p) =&gt; ms[Math.min(ms.length - 1, Math.floor(ms.length * p))].toFixed(1);
console.log(&#96;&#36;{ten}: &#36;{soLan} lần, giữa &#36;{o(0.5)} ms, p95 &#36;{o(0.95)} ms, chậm nhất &#36;{o(1)} ms, lỗi &#36;{loi}&#96;);
console.log(&#96;số lần mất trên 500 ms: &#36;{ms.filter((x) =&gt; x &gt; 500).length}&#96;);
console.log(&#96;số lần mất trên 1000 ms: &#36;{ms.filter((x) =&gt; x &gt; 1000).length}&#96;);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>02-dem-ip.mjs</code>. Thêm vào <code>kich-ban-ip.yaml</code> một cụm bạn tự thiết kế đủ cho 40 node, mỗi node 30 Pod, trong dải <code>/18</code>.</li><li>Trong <code>node-it-ip.yaml</code> đổi <code>mask</code> của cả hai node thành 27 rồi chạy <code>03-het-ip.mjs</code>; đoán trước số Pod Running.</li><li>Trong <code>dia.yaml</code> đặt <code>request_gib: 12</code> cho <code>thu-vien-anh</code>, chạy <code>04-day-dia.mjs</code> và đọc thứ tự đuổi mới.</li><li>(Có cụm) Làm phần B ở mục 11.</li></ol><p><strong>Đạt khi:</strong> bước 1 in ra ít nhất 40 node và ít nhất 30 Pod mỗi node; bước 3 in hàng đợi trong đó <code>labflow-api</code> đứng trước <code>thu-vien-anh</code>, và bạn giải thích được vì sao (không Pod nào trong hai Pod còn vượt request; so tiếp tới mức dùng trừ request).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Pod CIDR (dải địa chỉ Pod)</span><span class="v">Dải IP dành cho Pod, chia lát cho từng node.</span></div><div class="kv"><span class="k">IPAM (quản lý địa chỉ IP)</span><span class="v">Phần phát và thu hồi địa chỉ cho Pod.</span></div><div class="kv"><span class="k">ephemeral storage (đĩa tạm)</span><span class="v">Lớp ghi, log và emptyDir trên đĩa node; mất theo Pod.</span></div><div class="kv"><span class="k">DiskPressure (áp lực đĩa)</span><span class="v">Điều kiện báo node sắp hết đĩa hoặc inode.</span></div><div class="kv"><span class="k">Eviction (đuổi Pod)</span><span class="v">kubelet kết thúc Pod để cứu node.</span></div><div class="kv"><span class="k">inode (thẻ hồ sơ của tệp)</span><span class="v">Mỗi tệp tốn một inode; hết inode thì không tạo được tệp mới.</span></div><div class="kv"><span class="k">conntrack (bảng theo dõi kết nối)</span><span class="v">Sổ của nhân Linux ghi các luồng mạng đang đi qua.</span></div><div class="kv"><span class="k">NodeLocal DNSCache (cache DNS tại node)</span><span class="v">Bộ cache DNS chạy trên mỗi node.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Số node tối đa do dải cụm và cỡ lát quyết định; số Pod mỗi node do maxPods và số IP quyết định.</li><li>Pending vì đủ maxPods khác ContainerCreating vì hết IP: đọc sự kiện để biết cái nào.</li><li>kubelet dọn rác trước, đuổi Pod sau, và không xét PodDisruptionBudget khi đuổi vì áp lực node.</li><li>Limit <code>ephemeral-storage</code> và <code>sizeLimit</code> khiến Pod gây lỗi bị đuổi một mình thay vì kéo cả node theo.</li><li>DNS trễ một khoảng gần cố định thường là mất gói rồi gửi lại (glibc khoảng 5 giây, musl trên Alpine khoảng 2,5 giây); đo, hỏi ít đi, rồi mới chỉnh tầng cụm.</li><li>Một VPS + Compose chưa cần các cơ chế này; xoay log, cảnh báo đĩa và dọn định kỳ là đủ.</li></ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener"><span class="lc-ico">💽</span><span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Tín hiệu, ngưỡng mặc định, thứ tự dọn và đuổi Pod.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener"><span class="lc-ico">📒</span><span class="lc-body"><span class="lc-title">NodeLocal DNSCache</span><span class="lc-sub">Vì sao cache DNS tại node giúp giảm độ trễ và tranh chấp conntrack.</span></span></a>
<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/best-practices/ip-opt.html" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">AWS EKS — Optimizing IP Address Utilization</span><span class="lc-sub">Cạn địa chỉ trong VPC và các hướng chữa.</span></span></a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/56903" target="_blank" rel="noopener"><span class="lc-ico">🐞</span><span class="lc-body"><span class="lc-title">Issue #56903 — DNS intermittent delays of 5s</span><span class="lc-sub">Đọc để thấy một triệu chứng có thể có nhiều giả thuyết thế nào.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🔥</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục chuyện sự cố; tìm “IP addresses” và “DNS”.</span></span></a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: One night on call — fix a broken LabFlow and write its runbook|||9.5 — 🧪 Lab 9: Một ca trực — cứu LabFlow đang hỏng và viết runbook",
      slug: "k8s-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tìm lỗi kêu to và lỗi im lặng trong LabFlow, thu bằng chứng, soi bằng container gỡ lỗi, sửa cho đạt 10/10, phá thử trên kind và làm Mốc dự án 9.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · 🧪 Chapter 9 lab + 🛠 Project milestone 9</span>
<h2>Good debugging collects evidence first, fixes second, and never trusts silence</h2>
<p class="lead">You take over a LabFlow deployment that is broken in several places at once. Some faults are loud (red Pods), some are silent (nobody sees them until it is too late). You find them, fix them, prove the fix, then write a runbook (incident handling notebook) so the next person does not start from zero.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logging A–Z 13.2</a> (reading logs of a broken Pod), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging 1.1</a> (the hypothesis loop) and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Debugging 11.3</a> (the blameless postmortem). This lab does not teach them again. It makes you use all three on a cluster with stacked faults.</p></div>
<p>The lab combines the four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1 the diagnosis tree</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">9.2 logs and metrics</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">9.3 ephemeral debug containers</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">9.4 classic incidents</a>. If you forgot something, open that lesson and come back.</p>

<h3>1. The scene — 10 p.m., demo tomorrow morning</h3>
<p>A made-up situation: your SWP391 team put LabFlow (a lab-room booking app) on a cluster. Tonight a teammate "tidied up the YAML" (the files describing the objects) and went to bed. Now some Pods (the smallest unit the cluster runs) do not start, the API takes no customers, and nobody knows where to begin.</p>
<p>Everyday picture: you are the shift manager of a restaurant chain. One kitchen is short of cooks, another cook keeps fainting, one counter is staffed but locked from the inside. The fire alarm was unplugged last week. The first job is not fixing. The first job is walking around and <strong>writing down</strong> each spot.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Try without a cluster</span><span class="lz-d">Run the real app code with environment variables taken from the YAML, then score gates G1–G10.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Collect evidence</span><span class="lz-d">On kind: capture status, events and logs before touching anything.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Diagnose and fix</span><span class="lz-d">One hypothesis, one check, one change in a file per fault.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Break it on purpose</span><span class="lz-d">Overfill the scratch disk and stop the API to see the guard rails and the alarm.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Runbook and milestone 9</span><span class="lz-d">Write the notebook for your own topic, plus one incident report.</span></div></div>

<h3>2. Where you are in the cluster</h3>
<p>Each symptom is raised by a different component. Once you know who is complaining, you know whom to ask.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server + etcd (state store)</span><span class="lz-v">Accepts valid YAML, including meaningless YAML such as a selector that matches nothing. A successful apply says nothing about the app running.</span></div><div class="lz-layer"><span class="lz-k">controller manager (reconcile loops)</span><span class="lz-v">Creates ReplicaSets and Pods from Deployments; creates a new Pod to replace an evicted one.</span></div><div class="lz-layer"><span class="lz-k">scheduler</span><span class="lz-v">If no node can satisfy the request, the Pod stays Pending.</span></div><div class="lz-layer"><span class="lz-k">kubelet + container runtime on the node</span><span class="lz-v">Pulls images, runs containers, calls probes, kills and restarts, evicts Pods that use too much disk.</span></div><div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">CoreDNS answers Service names; kube-proxy sends packets to Ready Pods.</span></div><div class="lz-layer"><span class="lz-k">Prometheus (an add-on, not built in)</span><span class="lz-v">Sees only what a ServiceMonitor points it to. No match means silence.</span></div></div>

<h3>3. The task — ten requirements</h3>
<p>Keep these names, because the grader reads them: namespace (a "private room" in the cluster) <code>labflow-lab9</code>; six Deployments (keepers of a number of Pods) <code>api</code>, <code>worker</code>, <code>thumbnail</code>, <code>report</code>, <code>web</code>, <code>redis</code>; ConfigMaps (configuration stores) <code>labflow-config</code> and <code>labflow-code</code>; Prometheus release <code>mon</code> as in lesson 9.2. Fixed by the task: <code>thumbnail</code> really needs a 96 MiB buffer, you may not lower it.</p>
<table><thead><tr><th>Gate</th><th>Requirement</th><th>Fault type</th><th>Lesson</th></tr></thead><tbody>
<tr><td>G1</td><td>Every container image can be pulled</td><td>loud</td><td>9.1</td></tr>
<tr><td>G2</td><td>Every Pod has requests and fits on a node</td><td>loud</td><td>9.1</td></tr>
<tr><td>G3</td><td>Every host name in the configuration points to an existing Service</td><td>loud</td><td>9.1, 9.4</td></tr>
<tr><td>G4</td><td><code>api</code> accepts connections from outside the Pod; the readinessProbe ("ready for customers?") is correct</td><td>half silent</td><td>9.3</td></tr>
<tr><td>G5</td><td><code>thumbnail</code> has enough memory: limit ≥ buffer + 64 MiB, request ≥ buffer</td><td>loud</td><td>9.1</td></tr>
<tr><td>G6</td><td>Every container has an <code>ephemeral-storage</code> (scratch disk) limit; every <code>emptyDir</code> (Pod scratch folder) has a <code>sizeLimit</code></td><td>silent</td><td>9.4</td></tr>
<tr><td>G7</td><td>Prometheus finds <code>api</code> (all four links of the ServiceMonitor, the "please watch this Service" ticket)</td><td>silent</td><td>9.2</td></tr>
<tr><td>G8</td><td>An alert still fires when every signal is lost</td><td>silent</td><td>9.2</td></tr>
<tr><td>G9</td><td><code>api</code> has a livenessProbe ("still alive?") on <code>/healthz</code>; no liveness probe asks <code>/readyz</code></td><td>silent</td><td>6.1</td></tr>
<tr><td>G10</td><td>The runbook covers seven symptoms; evidence collection uses only read commands or <code>kubectl debug</code> (which does add a container to the Pod); it names mitigation, verification and who to tell</td><td>process</td><td>9.1</td></tr>
</tbody></table>
<p>These are <strong>rules of this lab</strong> so a machine can score them. For example, "+ 64 MiB" is headroom chosen by the lesson, not a Kubernetes rule.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Loud faults</div><div class="lz-nsub">The STATUS column already accuses them: Pending, ImagePullBackOff, CrashLoopBackOff. Fix first because users are affected.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Half-silent faults</div><div class="lz-nsub">Pod Running but READY 0/1, logs look completely normal. You have to look inside.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Silent faults</div><div class="lz-nsub">No symptom today. They show only when the disk fills, or when you need an alert and there is none.</div></div></div></div>

<h3>4. Starter code — copy it to your machine</h3>
<p>Station 1 needs no cluster. You need Node 22.18 or later, the js-yaml package and <code>kubectl</code>. On Windows use WSL (the Linux environment inside Windows), because of the bash file and the SIGTERM signal. Program messages are in Vietnamese; the text around each block explains them.</p>
<pre><code class="language-bash">mkdir -p lab-9-5/chay/k8s-9-5-lab lab-9-5/tmp
cd lab-9-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-9-5-lab/app chay/k8s-9-5-lab/starter</code></pre>
<pre><code class="language-text">chay/k8s-9-5-lab/
  app/server.mjs
  starter/   namespace.yaml  app.yaml  monitoring.yaml  runbook.json
  images.yaml  nodes.yaml  load.mjs  shim-dns.mjs  runbook.mjs  thu-thap.sh
  01-doc-yaml.mjs  02-chay-that.mjs  03-cham.mjs  04-thu-thap-gia.mjs  05-che-bi-mat.mjs</code></pre>
<p>The miniature LabFlow is a single Node file that plays several roles chosen by <code>ROLE</code>. It does <strong>not</strong> connect to a real Redis: "reaching Redis" here only means resolving the name. <code>web</code> and <code>redis</code> use nginx and Redis images so the cluster has something to run. File names: <code>doc</code> = read, <code>chay-that</code> = real run, <code>cham</code> = score, <code>thu-thap</code> = collect, <code>che-bi-mat</code> = mask secrets.</p>
<p><code>chay/k8s-9-5-lab/app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

const env = process.env;
const role = env.ROLE ?? 'api';
const host = env.LISTEN_HOST ?? '0.0.0.0';
const port = Number(env.PORT ?? 3000);
const log = (level, msg, extra = {}) =&gt; console.log(JSON.stringify({ level, role, msg, ...extra }));
const resolves = (name) =&gt; dns.promises.lookup(name).then(() =&gt; null, (e) =&gt; e.code);

if (role === 'worker') {
  const code = await resolves(env.REDIS_HOST);
  if (code) {
    log('fatal', 'khong tra duoc ten Redis', { host: env.REDIS_HOST, code });
    process.exit(1);
  }
}

const buffers = [];
if (role === 'thumbnail') {
  for (let i = 0; i &lt; Number(env.BUFFER_MB ?? 0); i++) buffers.push(Buffer.alloc(1 &lt;&lt; 20, 1));
  log('info', 'da cap bo dem', { bufferMiB: buffers.length, rssMiB: Math.round(process.memoryUsage().rss / 1048576) });
}

if (role === 'report') {
  const dir = env.OUT_DIR ?? '/out';
  let written = 0;
  setInterval(() =&gt; {
    if (written &gt;= Number(env.MAX_MB ?? 24)) return;
    fs.writeFileSync(path.join(dir, 'part-' + written), Buffer.alloc(1 &lt;&lt; 20, 1));
    written += 1;
  }, Number(env.TICK_MS ?? 2000));
}

let requests = 0;
const server = http.createServer(async (req, res) =&gt; {
  const send = (status, body) =&gt; { res.writeHead(status, { 'content-type': 'text/plain' }); res.end(body + '&#92;n'); };
  if (req.url === '/healthz') return send(200, 'ok');
  if (req.url === '/readyz') {
    const code = env.REDIS_HOST ? await resolves(env.REDIS_HOST) : null;
    return code ? send(503, 'redis: ' + code) : send(200, 'ready');
  }
  if (req.url === '/metrics') return send(200, '# TYPE labflow_http_requests_total counter&#92;nlabflow_http_requests_total ' + requests);
  requests += 1;
  return send(200, 'labflow ' + role);
});
server.listen(port, host, () =&gt; log('info', 'listening', { host: server.address().address, port }));

process.on('SIGTERM', () =&gt; {
  log('info', 'SIGTERM, dong ket noi');
  server.close(() =&gt; process.exit(0));
  server.closeAllConnections();
});</code></pre>
<p><code>chay/k8s-9-5-lab/starter/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab9</code></pre>
<p><code>chay/k8s-9-5-lab/starter/app.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata: { name: labflow-config, namespace: labflow-lab9 }
data:
  REDIS_HOST: redis
  LISTEN_HOST: "127.0.0.1"
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab9 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: gcr.io/distroless/nodejs22-debian13:nonroot
          args: ["/app/server.mjs"]
          env: [{ name: ROLE, value: api }]
          envFrom: [{ configMapRef: { name: labflow-config } }]
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /readyz, port: http } }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: v1
kind: Service
metadata: { name: api, namespace: labflow-lab9 }
spec:
  selector: { app: api }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: worker }
            - { name: REDIS_HOST, value: redis.labflow.svc }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thumbnail, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: thumbnail } }
  template:
    metadata: { labels: { app: thumbnail } }
    spec:
      containers:
        - name: thumbnail
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: thumbnail }
            - { name: BUFFER_MB, value: "96" }
          resources:
            requests: { cpu: 50m, memory: 32Mi }
            limits: { memory: 64Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: report, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: report } }
  template:
    metadata: { labels: { app: report } }
    spec:
      containers:
        - name: report
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: report }
            - { name: MAX_MB, value: "24" }
          resources:
            requests: { cpu: "64", memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
            - { name: out, mountPath: /out }
      volumes:
        - { name: code, configMap: { name: labflow-code } }
        - { name: out, emptyDir: {} }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-apline
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 20m, memory: 32Mi }
            limits: { memory: 64Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          ports: [{ containerPort: 6379 }]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
---
apiVersion: v1
kind: Service
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  selector: { app: redis }
  ports: [{ port: 6379 }]</code></pre>
<p><code>chay/k8s-9-5-lab/starter/monitoring.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-lab9
  namespace: monitoring
spec:
  namespaceSelector: { matchNames: [labflow-lab9] }
  selector: { matchLabels: { app: api } }
  endpoints:
    - { port: metrics, path: /metrics, interval: 30s }
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow-lab9
  namespace: monitoring
spec:
  groups:
    - name: labflow-lab9.rules
      rules:
        - alert: LabFlowApiMat
          expr: up{namespace="labflow-lab9",job="api"} == 0
          labels: { severity: critical }</code></pre>
<p><code>chay/k8s-9-5-lab/starter/runbook.json</code></p>
<pre><code class="language-json">{ "entries": [
  { "symptom": "CrashLoopBackOff",
    "collect": ["kubectl -n labflow-lab9 delete pod &lt;pod&gt;", "kubectl -n labflow-lab9 logs &lt;pod&gt;"],
    "mitigate": "", "verify": "", "escalate": "" }
] }</code></pre>
<p>The next two files are <strong>assumed data</strong> for the grader: a list of "existing" images instead of a registry (image store), and two nodes instead of a cluster.</p>
<p><code>chay/k8s-9-5-lab/images.yaml</code></p>
<pre><code class="language-yaml">known:
  - busybox:1.36
  - gcr.io/distroless/nodejs22-debian13:nonroot
  - nginx:1.27
  - nginx:1.27-alpine
  - node:22-alpine
  - redis:7-alpine</code></pre>
<p><code>chay/k8s-9-5-lab/nodes.yaml</code></p>
<pre><code class="language-yaml">nodes:
  - { name: worker-1, cpu: "4", memory: 8Gi }
  - { name: worker-2, cpu: "4", memory: 8Gi }</code></pre>
<p>Shared parts: reading YAML, assembling environment variables, and a fake DNS table built from the Services.</p>
<p><code>chay/k8s-9-5-lab/load.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const here = import.meta.dirname;
export const dirOf = (name = 'starter') =&gt; path.resolve(here, name);
export const docsOf = (dir) =&gt; fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()
  .flatMap((file) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8')).filter(Boolean).map((d) =&gt; ({ ...d, file })));

export function envOf(docs, container) {
  const env = {};
  for (const from of container.envFrom ?? []) {
    const map = docs.find((d) =&gt; d.kind === 'ConfigMap' &amp;&amp; d.metadata.name === from.configMapRef?.name);
    Object.assign(env, map?.data ?? {});
  }
  for (const item of container.env ?? []) env[item.name] = String(item.value ?? '');
  return env;
}

export const dnsNames = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Service').flatMap((s) =&gt; {
  const { name, namespace } = s.metadata;
  return [name, &#96;&#36;{name}.&#36;{namespace}&#96;, &#96;&#36;{name}.&#36;{namespace}.svc&#96;, &#96;&#36;{name}.&#36;{namespace}.svc.cluster.local&#96;];
});</code></pre>
<p><code>chay/k8s-9-5-lab/shim-dns.mjs</code></p>
<pre><code class="language-javascript">import dns from 'node:dns';

const names = new Set(JSON.parse(process.env.LAB_DNS_NAMES ?? '[]'));
dns.promises.lookup = async (name) =&gt; {
  if (names.has(name)) return { address: '10.96.0.10', family: 4 };
  throw Object.assign(new Error('ENOTFOUND ' + name), { code: 'ENOTFOUND' });
};</code></pre>
<p>Five programs, the runbook checker and the evidence script:</p>
<p><code>chay/k8s-9-5-lab/01-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { here, dirOf, docsOf } from './load.mjs';

for (const name of ['starter', 'solution'].filter((n) =&gt; fs.existsSync(dirOf(n)))) {
  const docs = docsOf(dirOf(name));
  console.log(name + ': ' + docs.length + ' tài liệu YAML đọc được');
  for (const d of docs) console.log('  ' + d.file.padEnd(16) + d.kind + '/' + d.metadata.name);
}
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const text = execFileSync('kubectl', ['create', 'configmap', 'labflow-code', '-n', 'labflow-lab9',
  '--from-file=' + path.join(here, 'app', 'server.mjs'), '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
const cm = yaml.load(text);
console.log('&#92;nkubectl create configmap ... --dry-run=client sinh ra:');
console.log('  ' + cm.kind + '/' + cm.metadata.name + ' namespace=' + cm.metadata.namespace + ' khoá data: ' + Object.keys(cm.data).join(', '));</code></pre>
<p><code>chay/k8s-9-5-lab/02-chay-that.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { here, dirOf, docsOf, envOf, dnsNames } from './load.mjs';

const docs = docsOf(dirOf(process.argv[2]));
const get = (port, url) =&gt; fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{url}&#96;, { signal: AbortSignal.timeout(1000) })
  .then((r) =&gt; r.status, (e) =&gt; e.cause?.code ?? e.name);
console.log('TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'lab9-'));
let port = 19900;
try {
  for (const d of docs.filter((x) =&gt; x.kind === 'Deployment')) {
    const c = d.spec.template.spec.containers[0];
    const env = envOf(docs, c);
    if (!env.ROLE) { console.log(&#96;&#92;n[&#36;{d.metadata.name}] ảnh &#36;{c.image}: không phải app Node của bài, bỏ qua&#96;); continue; }
    port += 1;
    const child = spawn(process.execPath, ['--import', path.join(here, 'shim-dns.mjs'), path.join(here, 'app', 'server.mjs')], {
      env: { ...env, PORT: String(port), OUT_DIR: out, LAB_DNS_NAMES: JSON.stringify(dnsNames(docs)) },
    });
    const lines = [];
    child.stdout.on('data', (b) =&gt; lines.push(...String(b).trim().split('&#92;n')));
    child.stderr.on('data', (b) =&gt; lines.push(...String(b).trim().split('&#92;n')));
    const closed = new Promise((done) =&gt; child.on('close', (code, signal) =&gt; done(signal ?? code)));
    const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 8000);
    try {
      await sleep(1200);
      console.log(&#96;&#92;n[&#36;{d.metadata.name}]&#96;);
      for (const line of lines) console.log('  log: ' + line);
      if (child.exitCode !== null) { console.log('  =&gt; tiến trình đã thoát, mã ' + child.exitCode); continue; }
      const probe = c.readinessProbe?.httpGet?.path;
      console.log('  GET 127.0.0.1 /healthz -&gt; ' + await get(port, '/healthz'));
      if (probe) console.log(&#96;  GET 127.0.0.1 &#36;{probe} -&gt; &#96; + await get(port, probe));
      if (probe &amp;&amp; env.LISTEN_HOST === '127.0.0.1')
        console.log('  =&gt; SUY LUẬN (không đo): kubelet gọi vào IP của Pod, socket chỉ nghe 127.0.0.1 nên probe hỏng');
      child.kill('SIGTERM');
      console.log('  gửi SIGTERM -&gt; thoát mã ' + await closed);
    } finally {
      clearTimeout(guard);
      if (child.exitCode === null) child.kill('SIGKILL');
    }
  }
} finally {
  fs.rmSync(out, { recursive: true, force: true });
}</code></pre>
<p><code>chay/k8s-9-5-lab/runbook.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const SYMPTOMS = ['Pending', 'ImagePullBackOff', 'CrashLoopBackOff', 'OOMKilled', 'NotReady', 'Evicted', 'NoMetrics'];
const READ_ONLY = ['get', 'describe', 'logs', 'events', 'top', 'debug'];
const NEEDS = { Pending: 'describe', CrashLoopBackOff: '--previous', OOMKilled: '--previous', NotReady: ' debug ', Evicted: 'describe node' };

export function checkRunbook(file) {
  const entries = JSON.parse(fs.readFileSync(file, 'utf8')).entries ?? [];
  const errors = [];
  for (const symptom of SYMPTOMS) {
    const e = entries.find((x) =&gt; x.symptom === symptom);
    if (!e) { errors.push(symptom + ': chưa có mục'); continue; }
    const cmds = e.collect ?? [];
    if (cmds.length &lt; 2) errors.push(symptom + ': cần ít nhất 2 lệnh thu bằng chứng');
    for (const cmd of cmds) {
      const [tool, ...words] = cmd.split(/&#92;s+/);
      if (words[0] === '-n') words.splice(0, 2);
      if (tool !== 'kubectl' || !READ_ONLY.includes(words[0])) errors.push(&#96;&#36;{symptom}: "&#36;{words[0]}" không phải lệnh thu bằng chứng&#96;);
      if (/&#92;bsecrets?&#92;b/.test(cmd)) errors.push(symptom + ': đừng thu Secret vào phiếu sự cố');
    }
    if (NEEDS[symptom] &amp;&amp; !cmds.some((c) =&gt; c.includes(NEEDS[symptom])))
      errors.push(&#96;&#36;{symptom}: thiếu lệnh có "&#36;{NEEDS[symptom].trim()}"&#96;);
    for (const field of ['mitigate', 'verify', 'escalate'])
      if (!String(e[field] ?? '').trim()) errors.push(&#96;&#36;{symptom}: ô &#36;{field} còn trống&#96;);
  }
  return errors;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const file = process.argv[2];
  const errors = checkRunbook(file);
  console.log('Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)');
  for (const line of errors) console.log('  - ' + line);
  console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT');
}</code></pre>
<p><code>chay/k8s-9-5-lab/03-cham.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { here, dirOf, docsOf, envOf, dnsNames } from './load.mjs';
import { checkRunbook } from './runbook.mjs';

const dir = dirOf(process.argv[2]);
const docs = docsOf(dir);
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
const find = (kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; d.metadata.name === name);
const NAMES = ['api', 'worker', 'thumbnail', 'report', 'web', 'redis'];
const missing = NAMES.filter((n) =&gt; !find('Deployment', n));
if (missing.length) { console.log('Thiếu Deployment: ' + missing.join(', ') + ' (không được xoá việc để hết lỗi)'); process.exit(1); }
const pod = (n) =&gt; find('Deployment', n).spec.template.spec;
const main = (n) =&gt; pod(n).containers[0];
const all = NAMES.flatMap((n) =&gt; pod(n).containers.map((c) =&gt; ({ n, c })));
const milli = (v) =&gt; String(v).endsWith('m') ? parseFloat(v) : Number(v) * 1000;
const mib = (v) =&gt; String(v).endsWith('Gi') ? parseFloat(v) * 1024 : String(v).endsWith('Mi') ? parseFloat(v) : NaN;

function schedule() {
  const nodes = read('nodes.yaml').nodes.map((n) =&gt; ({ cpu: milli(n.cpu), mem: mib(n.memory) }));
  const bad = [];
  for (const { n, c } of all) {
    const r = c.resources?.requests;
    if (!r?.cpu || !r?.memory) { bad.push(n + ' thiếu request'); continue; }
    for (let i = 0; i &lt; (find('Deployment', n).spec.replicas ?? 1); i++) {
      const node = nodes.find((x) =&gt; x.cpu &gt;= milli(r.cpu) &amp;&amp; x.mem &gt;= mib(r.memory));
      if (!node) { bad.push(&#96;&#36;{n} xin cpu &#36;{r.cpu}, không node nào còn đủ&#96;); break; }
      node.cpu -= milli(r.cpu); node.mem -= mib(r.memory);
    }
  }
  return bad;
}

function monitoring() {
  const sm = docs.find((d) =&gt; d.kind === 'ServiceMonitor');
  if (!sm) return ['không có ServiceMonitor'];
  if (sm.metadata.labels?.release !== 'mon') return ['ServiceMonitor thiếu nhãn release=mon'];
  if (!sm.spec.namespaceSelector?.matchNames?.includes('labflow-lab9')) return ['namespaceSelector không trỏ labflow-lab9'];
  const want = Object.entries(sm.spec.selector?.matchLabels ?? {});
  const svc = docs.find((d) =&gt; d.kind === 'Service' &amp;&amp; want.every(([k, v]) =&gt; d.metadata.labels?.[k] === v));
  if (!want.length || !svc) return ['selector không khớp nhãn (metadata.labels) của Service nào'];
  if (svc.metadata.name !== 'api') return ['selector trỏ nhầm Service'];
  const port = sm.spec.endpoints?.[0]?.port;
  if (!svc.spec.ports.some((p) =&gt; p.name === port)) return [&#96;endpoints.port "&#36;{port}" không trùng tên cổng nào của Service&#96;];
  return [];
}

function rules() {
  const pr = docs.find((d) =&gt; d.kind === 'PrometheusRule');
  if (pr?.metadata.labels?.release !== 'mon') return ['PrometheusRule thiếu nhãn release=mon'];
  const ok = pr.spec.groups.flatMap((g) =&gt; g.rules)
    .some((r) =&gt; /^absent&#92;(up&#92;{[^}]*namespace="labflow-lab9"[^}]*&#92;}&#92;s*==&#92;s*1&#92;)$/.test(String(r.expr).trim()) &amp;&amp; /^[1-9]&#92;d*[sm]$/.test(r.for ?? ''));
  return ok ? [] : ['không có luật absent(up{...} == 1) kèm for'];
}

const checks = [
  ['G1  Ảnh nào cũng kéo được', all.filter(({ c }) =&gt; !read('images.yaml').known.includes(c.image)).map(({ n, c }) =&gt; &#96;&#36;{n}: không có ảnh &#36;{c.image}&#96;)],
  ['G2  Pod nào cũng xếp được node', schedule()],
  ['G3  Tên máy chủ tra được', [
    ...['api', 'worker'].filter((n) =&gt; !envOf(docs, main(n)).REDIS_HOST).map((n) =&gt; n + ': thiếu REDIS_HOST'),
    ...all.flatMap(({ n, c }) =&gt; Object.entries(envOf(docs, c))
      .filter(([k]) =&gt; k.endsWith('_HOST') &amp;&amp; k !== 'LISTEN_HOST')
      .filter(([, v]) =&gt; !dnsNames(docs).includes(v)).map(([k, v]) =&gt; &#96;&#36;{n}: &#36;{k}=&#36;{v} không phải Service nào&#96;)),
  ]],
  ['G4  api nghe đúng chỗ, readiness đúng', (() =&gt; {
    const c = main('api'); const e = envOf(docs, c); const p = c.readinessProbe?.httpGet; const bad = [];
    if ((e.LISTEN_HOST ?? '0.0.0.0') !== '0.0.0.0') bad.push('api chỉ nghe ' + e.LISTEN_HOST);
    if (p?.path !== '/readyz' || !c.ports?.some((x) =&gt; x.name === p.port || x.containerPort === p.port)) bad.push('readinessProbe thiếu hoặc sai đường/cổng');
    return bad;
  })()],
  ['G5  thumbnail đủ bộ nhớ cho bộ đệm', (() =&gt; {
    const c = main('thumbnail'); const need = Number(envOf(docs, c).BUFFER_MB);
    const req = mib(c.resources?.requests?.memory); const lim = mib(c.resources?.limits?.memory);
    if (!(need &gt;= 96)) return ['không được hạ BUFFER_MB dưới 96 (đề bài)'];
    if (!(lim &gt;= need + 64)) return [&#96;limit &#36;{lim}Mi &lt; bộ đệm &#36;{need} + 64 Mi cho runtime&#96;];
    return req &gt;= need &amp;&amp; req &lt;= lim ? [] : [&#96;request phải từ &#36;{need}Mi tới limit&#96;];
  })()],
  ['G6  Rào đĩa: limit và sizeLimit', [
    ...all.filter(({ c }) =&gt; !c.resources?.limits?.['ephemeral-storage']).map(({ n }) =&gt; n + ': thiếu limits.ephemeral-storage'),
    ...NAMES.flatMap((n) =&gt; (pod(n).volumes ?? []).filter((v) =&gt; v.emptyDir &amp;&amp; !v.emptyDir.sizeLimit).map((v) =&gt; &#96;&#36;{n}: emptyDir &#36;{v.name} thiếu sizeLimit&#96;)),
  ]],
  ['G7  Prometheus tìm thấy api', monitoring()],
  ['G8  Cảnh báo kêu khi mất tín hiệu', rules()],
  ['G9  Liveness có, và không hỏi phụ thuộc', [
    ...(main('api').livenessProbe?.httpGet?.path === '/healthz' ? [] : ['api: cần livenessProbe httpGet /healthz']),
    ...all.filter(({ c }) =&gt; c.livenessProbe?.httpGet?.path === '/readyz').map(({ n }) =&gt; n + ': liveness đang hỏi /readyz'),
  ]],
  ['G10 Runbook đủ bảy triệu chứng', checkRunbook(path.join(dir, 'runbook.json'))],
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong ' + path.basename(dir) + '/');
let score = 0;
for (const [title, errors] of checks) {
  console.log((errors.length ? 'HỎNG ' : 'ĐẠT  ') + title);
  for (const line of errors.slice(0, 2)) console.log('       ' + line);
  if (errors.length &gt; 2) console.log(&#96;       (còn &#36;{errors.length - 2} lỗi nữa)&#96;);
  if (!errors.length) score += 1;
}
console.log(&#96;ĐIỂM CỬA: &#36;{score}/10&#96;);</code></pre>
<p><code>chay/k8s-9-5-lab/thu-thap.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -u
NS="&#36;{1:-labflow-lab9}"
DIR="&#36;{2:-bang-chung-$(date +%Y%m%d-%H%M%S)}"
mkdir -p "$DIR"
save() { local file="$1"; shift; kubectl "$@" &gt; "$DIR/$file" 2&gt;&amp;1 || true; }

save 00-pods.txt -n "$NS" get pods -o wide
save 01-events.txt -n "$NS" events
save 02-nodes.txt describe nodes
for pod in $(kubectl -n "$NS" get pods -o name); do
  name="&#36;{pod#pod/}"
  save "$name.describe.txt" -n "$NS" describe pod "$name"
  save "$name.log" -n "$NS" logs "$name" --all-containers --tail=200
  save "$name.previous.log" -n "$NS" logs "$name" --previous --tail=200
done
echo "Da luu vao $DIR"</code></pre>
<p><code>chay/k8s-9-5-lab/04-thu-thap-gia.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { here } from './load.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lab9-'));
const fake = &#96;#!/bin/sh
echo "$*" &gt;&gt; "$CALLS"
case "$*" in *"get pods -o name"*) echo pod/vi-du-a ;; esac
&#96;;
try {
  fs.writeFileSync(path.join(tmp, 'kubectl'), fake, { mode: 0o755 });
  const calls = path.join(tmp, 'calls.txt');
  execFileSync('bash', [path.join(here, 'thu-thap.sh'), 'labflow-lab9', path.join(tmp, 'goi')],
    { env: { PATH: tmp + path.delimiter + process.env.PATH, CALLS: calls } });
  console.log('KUBECTL GIẢ: chỉ ghi lại script sẽ gọi gì, không có cụm nào');
  for (const line of fs.readFileSync(calls, 'utf8').trim().split('&#92;n')) console.log('  kubectl ' + line);
  console.log('Tệp được tạo: ' + fs.readdirSync(path.join(tmp, 'goi')).sort().join(' '));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><code>chay/k8s-9-5-lab/05-che-bi-mat.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const rules = [
  [/((?:PASSWORD|TOKEN|SECRET|API_KEY)[&#92;w-]*&#92;s*[:=]&#92;s*)&#92;S+/gi, '$1***'],
  [/(&#92;b[a-z+]+:&#92;/&#92;/[^&#92;s:&#92;/@]*:)[^&#92;s@&#92;/]+@/gi, '$1***@'],
  [/(Bearer&#92;s+)[&#92;w.~+&#92;/=-]+/gi, '$1***'],
];
export const redact = (text) =&gt; rules.reduce((t, [re, to]) =&gt; t.replace(re, to), text);

const dir = process.argv[2];
if (dir) {
  for (const file of fs.readdirSync(dir)) {
    const p = path.join(dir, file);
    fs.writeFileSync(p, redact(fs.readFileSync(p, 'utf8')));
  }
  console.log('Da che trong ' + dir + ' (van phai doc lai bang mat)');
} else {
  const samples = [
    'DB_PASSWORD:  mat-khau-gia-123',
    'DATABASE_URL=postgres://labflow:mat-khau-gia@postgres:5432/labflow',
    'Authorization: Bearer token-gia.abc.def',
    '{"user":"an","password":"mat-khau-gia"}',
  ];
  console.log('Dữ liệu GIẢ, trước -&gt; sau:');
  for (const s of samples) console.log('  ' + s + '&#92;n    -&gt; ' + redact(s));
}</code></pre>

<h3>5. Run it step by step (no cluster)</h3>
<p>Every result block below is a real run on the authoring machine (macOS arm64, Node 26.8.1, kubectl v1.34.1 client only; that version is out of support, so use a newer one). None of them is output from a Kubernetes cluster.</p>
<p><strong>Step 1:</strong> make sure the YAML parses.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/01-doc-yaml.mjs</code></pre>
<p>The authoring machine also has the <code>solution/</code> folder (reference files at the end). Until you copy it you will only see the <code>starter</code> part.</p>
<div class="out">starter: 12 tài liệu YAML đọc được
  app.yaml        ConfigMap/labflow-config
  app.yaml        Deployment/api
  app.yaml        Service/api
  app.yaml        Deployment/worker
  app.yaml        Deployment/thumbnail
  app.yaml        Deployment/report
  app.yaml        Deployment/web
  app.yaml        Deployment/redis
  app.yaml        Service/redis
  monitoring.yaml ServiceMonitor/labflow-lab9
  monitoring.yaml PrometheusRule/labflow-lab9
  namespace.yaml  Namespace/labflow-lab9
solution: 12 tài liệu YAML đọc được
  app.yaml        ConfigMap/labflow-config
  app.yaml        Deployment/api
  app.yaml        Service/api
  app.yaml        Deployment/worker
  app.yaml        Deployment/thumbnail
  app.yaml        Deployment/report
  app.yaml        Deployment/web
  app.yaml        Deployment/redis
  app.yaml        Service/redis
  monitoring.yaml ServiceMonitor/labflow-lab9
  monitoring.yaml PrometheusRule/labflow-lab9
  namespace.yaml  Namespace/labflow-lab9

kubectl create configmap ... --dry-run=client sinh ra:
  ConfigMap/labflow-code namespace=labflow-lab9 khoá data: server.mjs</div>
<p><strong>Step 2:</strong> run the app code itself with the environment variables from the YAML. These are real processes on real ports 19901–19904, but there is no container, no memory limit, and names are answered by the fake table. A role listening on <code>0.0.0.0</code> opens its port on every network interface of your machine for a little over a second, then closes it.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/02-chay-that.mjs starter</code></pre>
<div class="out">TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.

[api]
  log: {"level":"info","role":"api","msg":"listening","host":"127.0.0.1","port":19901}
  GET 127.0.0.1 /healthz -&gt; 200
  GET 127.0.0.1 /readyz -&gt; 200
  =&gt; SUY LUẬN (không đo): kubelet gọi vào IP của Pod, socket chỉ nghe 127.0.0.1 nên probe hỏng
  gửi SIGTERM -&gt; thoát mã 0

[worker]
  log: {"level":"fatal","role":"worker","msg":"khong tra duoc ten Redis","host":"redis.labflow.svc","code":"ENOTFOUND"}
  =&gt; tiến trình đã thoát, mã 1

[thumbnail]
  log: {"level":"info","role":"thumbnail","msg":"da cap bo dem","bufferMiB":96,"rssMiB":147}
  log: {"level":"info","role":"thumbnail","msg":"listening","host":"0.0.0.0","port":19903}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[report]
  log: {"level":"info","role":"report","msg":"listening","host":"0.0.0.0","port":19904}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[web] ảnh nginx:1.27-apline: không phải app Node của bài, bỏ qua

[redis] ảnh redis:7-alpine: không phải app Node của bài, bỏ qua</div>
<p>Read the four blocks slowly. <code>worker</code> really dies with exit code 1 and leaves one log line saying why (it could not resolve the Redis name). <code>api</code> looks perfectly healthy when asked from the same machine; the line starting with SUY LUẬN means "inferred, not measured". <code>thumbnail</code> used 147 MiB (RSS: memory the process actually occupies) in this one run on macOS; inside a Linux container the number will differ. Compare it yourself with the limit in the YAML.</p>
<p><strong>Step 3:</strong> score the gates (ĐẠT = pass, HỎNG = fail).</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/03-cham.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong starter/
HỎNG G1  Ảnh nào cũng kéo được
       web: không có ảnh nginx:1.27-apline
HỎNG G2  Pod nào cũng xếp được node
       report xin cpu 64, không node nào còn đủ
HỎNG G3  Tên máy chủ tra được
       worker: REDIS_HOST=redis.labflow.svc không phải Service nào
HỎNG G4  api nghe đúng chỗ, readiness đúng
       api chỉ nghe 127.0.0.1
HỎNG G5  thumbnail đủ bộ nhớ cho bộ đệm
       limit 64Mi &lt; bộ đệm 96 + 64 Mi cho runtime
HỎNG G6  Rào đĩa: limit và sizeLimit
       api: thiếu limits.ephemeral-storage
       worker: thiếu limits.ephemeral-storage
       (còn 5 lỗi nữa)
HỎNG G7  Prometheus tìm thấy api
       ServiceMonitor thiếu nhãn release=mon
HỎNG G8  Cảnh báo kêu khi mất tín hiệu
       PrometheusRule thiếu nhãn release=mon
HỎNG G9  Liveness có, và không hỏi phụ thuộc
       api: cần livenessProbe httpGet /healthz
HỎNG G10 Runbook đủ bảy triệu chứng
       Pending: chưa có mục
       ImagePullBackOff: chưa có mục
       (còn 9 lỗi nữa)
ĐIỂM CỬA: 0/10</div>
<p>The grader is a <strong>simulation</strong>. It keeps these ideas: the scheduler counts requests; a ServiceMonitor selects by Service labels and port name; <code>absent(up == 1)</code> fires when no target can be measured. It has no real scheduler, registry, DNS or Prometheus.</p>
<p><strong>Step 4:</strong> make a working copy and fix things in <code>myfix/</code>. Keep <code>starter/</code> untouched for comparison.</p>
<pre><code class="language-bash">cp -r chay/k8s-9-5-lab/starter chay/k8s-9-5-lab/myfix
node chay/k8s-9-5-lab/03-cham.mjs myfix</code></pre>

<h3>6. On your kind cluster: collect evidence, diagnose, break things</h3>
<p>You need the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Apply the YAML files one by one; do not <code>apply -f</code> the whole folder, because it holds <code>runbook.json</code>, which is not a manifest (object description file).</p>
<p><strong>Station A — set up the scene.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/starter/namespace.yaml
kubectl -n labflow-lab9 create configmap labflow-code --from-file=chay/k8s-9-5-lab/app/server.mjs
kubectl apply -f chay/k8s-9-5-lab/starter/app.yaml
kubectl -n labflow-lab9 get pods -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a few minutes, then Ctrl+C: <code>redis</code> READY 1/1; <code>web</code> in ErrImagePull or ImagePullBackOff; <code>report</code> Pending; <code>worker</code> and <code>thumbnail</code> restarting repeatedly (CrashLoopBackOff, or OOMKilled at the moment you look); two <code>api</code> Pods Running but READY 0/1. <strong>Done when:</strong> you can write one "symptom" line for each Deployment before reading anything else.</p></div>
<p><strong>Station B — photograph the scene before fixing.</strong> Events are kept for only about an hour by default, and a replaced Pod takes its logs with it. The script gathers everything into one folder. First, see what it will call, using a fake <code>kubectl</code>:</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/04-thu-thap-gia.mjs</code></pre>
<div class="out">KUBECTL GIẢ: chỉ ghi lại script sẽ gọi gì, không có cụm nào
  kubectl -n labflow-lab9 get pods -o wide
  kubectl -n labflow-lab9 events
  kubectl describe nodes
  kubectl -n labflow-lab9 get pods -o name
  kubectl -n labflow-lab9 describe pod vi-du-a
  kubectl -n labflow-lab9 logs vi-du-a --all-containers --tail=200
  kubectl -n labflow-lab9 logs vi-du-a --previous --tail=200
Tệp được tạo: 00-pods.txt 01-events.txt 02-nodes.txt vi-du-a.describe.txt vi-du-a.log vi-du-a.previous.log</div>
<p>An evidence bundle may contain secrets: <code>describe</code> prints environment values written directly in a manifest, and logs may print connection strings. Run the masker before sending it to anyone. Try it on fake data:</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/05-che-bi-mat.mjs</code></pre>
<div class="out">Dữ liệu GIẢ, trước -&gt; sau:
  DB_PASSWORD:  mat-khau-gia-123
    -&gt; DB_PASSWORD:  ***
  DATABASE_URL=postgres://labflow:mat-khau-gia@postgres:5432/labflow
    -&gt; DATABASE_URL=postgres://labflow:***@postgres:5432/labflow
  Authorization: Bearer token-gia.abc.def
    -&gt; Authorization: Bearer ***
  {"user":"an","password":"mat-khau-gia"}
    -&gt; {"user":"an","password":"mat-khau-gia"}</div>
<p>Look at the last line: the JSON-shaped password <strong>slips through</strong>. A regular-expression filter only catches shapes it already knows. It lowers the risk; it does not replace reading the files yourself. Now on the cluster:</p>
<pre><code class="language-bash">bash chay/k8s-9-5-lab/thu-thap.sh labflow-lab9 tmp/goi-1
node chay/k8s-9-5-lab/05-che-bi-mat.mjs tmp/goi-1
ls tmp/goi-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three files per Pod: describe, current log, previous log. For a Pod that never restarted, the <code>previous</code> file only holds a kubectl error message; that is normal. <strong>Done when:</strong> you can answer from the saved files, without calling the cluster again: which Reason and Exit Code <code>thumbnail</code> has, and which event <code>report</code> has.</p></div>
<p><strong>Station C — go inside the <code>api</code> Pod.</strong> Its image is distroless (minimal, no shell), so <code>kubectl exec … -- sh</code> does not work. Bring your tools in with an ephemeral debug container:</p>
<pre><code class="language-bash">POD=$(kubectl -n labflow-lab9 get pods -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl -n labflow-lab9 get pod "$POD" -o jsonpath='{.status.podIP}'; echo
kubectl -n labflow-lab9 debug "$POD" -it --image=busybox:1.36 --target=api --profile=general -c soi1 -- sh</code></pre>
<p>In the debug container's shell, replace <code>IP-CUA-POD</code> with the address just printed:</p>
<pre><code class="language-bash">netstat -tln
wget -qO- -T 3 http://127.0.0.1:3000/readyz
wget -qO- -T 3 http://IP-CUA-POD:3000/readyz
exit</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>netstat</code> shows one LISTEN line on port 3000; read the Local Address column carefully. The two <code>wget</code> commands give different results: one answers, one is refused. <strong>Done when:</strong> you can explain in one sentence why the readinessProbe fails while the app log says "listening".</p></div>
<p><strong>Station D — a name that does not resolve.</strong> <code>worker</code> dies before you can get inside, so test its name from a throwaway Pod:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 run dns-thu --image=node:22-alpine --restart=Never --rm -i -- node -e "require('node:dns').lookup('redis.labflow.svc', (e, a) =&gt; console.log(e ? e.code : a))"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a name resolution error code, not an IP address (it may take a few seconds because DNS tries several names with suffixes added). Change the name in the command to the one you believe is right and run again. <strong>Done when:</strong> the command prints an IP address and it matches CLUSTER-IP in <code>kubectl -n labflow-lab9 get service redis</code>.</p></div>
<p><strong>Station E — fix and re-apply.</strong> Edit <code>myfix/app.yaml</code>, one fault at a time, then:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/myfix/app.yaml
kubectl -n labflow-lab9 rollout restart deployment/api
kubectl -n labflow-lab9 get pods</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each time you change a Deployment's <code>template</code>, the cluster creates new Pods to replace the old ones. <strong>Done when:</strong> every Deployment is fully READY, no Pod is Pending, ImagePullBackOff or CrashLoopBackOff, and RESTARTS stops growing for ten minutes.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — edit the ConfigMap, apply, and think it is fixed.</strong> Environment variables are read when the container starts. Changing only the ConfigMap creates no new Pod, so old Pods keep the old value (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>). That is why the <code>rollout restart</code> command is there. A sibling trap: adding a livenessProbe to <code>api</code> <em>before</em> fixing the listen address makes the kubelet kill the container again and again, turning a stable "READY 0/1" into a harder-to-read CrashLoopBackOff.</p></div>
<p><strong>Station F — break the scratch disk</strong> (after station E passes and you added a <code>sizeLimit</code> to the <code>emptyDir</code> of <code>report</code>). <code>report</code> writes a 1 MiB file every 2 seconds and stops at <code>MAX_MB</code>, so the test has a ceiling and will not eat your disk.</p>
<p>Do it in three rounds, <strong>pasting one block per round</strong>. Do not paste all three at once: <code>-w</code> (watch) never ends by itself, it holds the terminal until you press Ctrl+C.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Round 1</span><span class="lz-t">Break it and watch</span><span class="lz-d">Raise the ceiling to 128 MiB, above the 64Mi sizeLimit, then watch the Pod.</span></div><div class="lz-step"><span class="lz-k">Round 2</span><span class="lz-t">Capture evidence</span><span class="lz-d">Once you see Evicted, press Ctrl+C and read the warning events.</span></div><div class="lz-step"><span class="lz-k">Round 3</span><span class="lz-t">Restore and clean up</span><span class="lz-d">Only after capturing, set 24 MiB again and delete the failed Pods.</span></div></div>
<p><strong>Round 1</strong> — set 128, then watch:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 set env deployment/report MAX_MB=128
kubectl -n labflow-lab9 get pods -l app=report -w</code></pre>
<p><strong>Round 2</strong> — wait until a line says <code>Evicted</code>, press Ctrl+C, then run:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 events --types=Warning</code></pre>
<p><strong>Round 3</strong> — set 24 again only after you have seen and saved the event. Do it promptly, because the replacement Pod still carries 128 and can be evicted too:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 set env deployment/report MAX_MB=24
kubectl -n labflow-lab9 delete pods --field-selector=status.phase=Failed</code></pre>
<p>If about ten minutes pass with no <code>Evicted</code>, press Ctrl+C, write that down, and still run round 3.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a few minutes after setting 128, the <code>report</code> Pod becomes Evicted, the event mentions the <code>emptyDir</code> exceeding its limit, and a new Pod is created. Whether the kubelet can measure disk inside kind depends on the machine (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">lesson 9.4</a>). <strong>Done when:</strong> you captured the event, and after setting 24 again no more Pods are evicted; or you wrote down that your machine could not measure it.</p></div>
<p><strong>Station G — break the alarm</strong> (optional, needs kube-prometheus-stack from <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">lesson 9.2</a>, release <code>mon</code>):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/myfix/monitoring.yaml
kubectl -n monitoring port-forward svc/prometheus-operated 9090:9090
kubectl -n labflow-lab9 scale deployment/api --replicas=0
kubectl -n labflow-lab9 scale deployment/api --replicas=2</code></pre>
<p><code>port-forward</code> keeps its window, so type the two <code>scale</code> commands in another one, and type the last only after you have seen the alert.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> at <code>http://localhost:9090/targets</code> two <code>api</code> targets are UP; after scaling to 0, at <code>/alerts</code> the alert <code>LabFlowApiMat</code> goes Pending, then Firing after more than 2 minutes. <strong>Done when:</strong> you saw it Firing, then saw it clear after going back to 2 replicas.</p></div>
<p><strong>Clean up.</strong></p>
<pre><code class="language-bash">kubectl delete namespace labflow-lab9
kubectl -n monitoring delete servicemonitor,prometheusrule labflow-lab9</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the namespace disappears with all its Pods. The second command is only needed if you did station G. <strong>Done when:</strong> <code>kubectl get ns</code> no longer lists <code>labflow-lab9</code>.</p></div>

<h3>7. Hints in three levels</h3>
<p>Try on your own first. If stuck read level 1; only then go further.</p>
<p><strong>Level 1 — how to think.</strong> For each Deployment ask in order: does the Pod have a node? Has the image arrived? Has the container ever run? Did it die, or is it just not Ready? For silent faults change the question: "if something bad happens tonight, what stops it and what reports it?"</p>
<p><strong>Level 2 — where the evidence is.</strong></p>
<table><thead><tr><th>Symptom</th><th>Read first</th><th>Question to answer</th></tr></thead><tbody>
<tr><td>Pending</td><td>Events: FailedScheduling</td><td>Which resource is short, how much was asked?</td></tr>
<tr><td>ImagePullBackOff</td><td>Events: the Failed line</td><td>Which character of the image name is wrong?</td></tr>
<tr><td>CrashLoopBackOff, Exit Code 1</td><td><code>logs --previous</code></td><td>What does the app itself say is missing?</td></tr>
<tr><td>OOMKilled, 137</td><td>Last State and the limit</td><td>How much does the app need compared with the limit?</td></tr>
<tr><td>Running, READY 0/1</td><td>Events: Unhealthy, then <code>netstat</code></td><td>Which address does the socket listen on?</td></tr>
<tr><td>Prometheus has no numbers</td><td>The four links from 9.2</td><td>Which link breaks first?</td></tr>
</tbody></table>
<p><strong>Level 3 — close to the answer.</strong> Ten places to touch: one tag name; one CPU request; one host name with the wrong namespace; one listen address in the ConfigMap; one memory request/limit pair; <code>ephemeral-storage</code> for all six containers and one <code>sizeLimit</code>; a ServiceMonitor with <em>three</em> broken links (one in its own labels, one in the Service labels, one in the port name); a PrometheusRule missing a label and using an expression that stays quiet when all targets vanish; one missing livenessProbe; and a runbook with six entries missing and the seventh written wrongly.</p>

<h3>8. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Evidence to hand in</th><th>Points</th></tr></thead><tbody>
<tr><td>Gates G1–G10</td><td>Output of <code>03-cham.mjs myfix</code>, 0.4 per passing line</td><td>4</td></tr>
<tr><td>Five symptoms on the cluster</td><td>For each broken Deployment: symptom, evidence, cause, change (0.5 each)</td><td>2.5</td></tr>
<tr><td>Debug container</td><td>Result of <code>netstat</code> and both <code>wget</code> calls, with one sentence of explanation</td><td>1</td></tr>
<tr><td>Break test</td><td>Station F or G: the event or alert, and how you restored normal state</td><td>1</td></tr>
<tr><td>Incident report</td><td><code>docs/lab-9.md</code>: timeline, cause, how to prevent a repeat, no blaming people</td><td>1</td></tr>
<tr><td>Secret hygiene</td><td>Evidence bundle masked, re-read, kept out of Git</td><td>0.5</td></tr>
</tbody></table>
<p>Without a cluster: at most 5 points (the gates and an incident report written from station 1 output). State "not verified on a cluster".</p>
<div class="callout warn"><p><strong>What 10/10 does NOT cover:</strong> whether images really exist in a registry (the grader compares with a hand-written list); taints, system Pods and resources already taken on real nodes; host names in variables not ending in <code>_HOST</code> (for example a <code>DATABASE_URL</code> string); second and later containers are only checked by G1, G2, G3, G6, G9; whether the PromQL expression is valid for a real Prometheus; whether the words in the runbook are right or nonsense. The grader also does not know whether the app serves correctly.</p></div>

<h3>🛠 Project milestone 9 — a debugging runbook for your topic</h3>
<p>Apply it to the topic you registered in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">opening lesson</a> of the "LabFlow on Kubernetes" project.</p>
<table><thead><tr><th>Topic</th><th>Incident to rehearse</th><th>Hard question your runbook must answer</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>The notification worker in CrashLoopBackOff</td><td>How long may notifications queue before users must be told?</td></tr>
<tr><td>Clinic / court booking</td><td>The reminder CronJob does not run</td><td>Which alert detects something that did <em>not</em> happen?</td></tr>
<tr><td>ShopFlow</td><td>Payment service READY 0/1 during a sale</td><td>Roll back first or investigate first? Who decides?</td></tr>
<tr><td>Mini LMS</td><td>The grading Pod is OOMKilled by a huge submission</td><td>Raise the limit or restrict the input?</td></tr>
<tr><td>IoT</td><td>Scratch disk fills with piled-up sensor data</td><td>Which data may be lost when the Pod is evicted?</td></tr>
<tr><td>Your own topic</td><td>One loud fault and one silent fault</td><td>Pose one question and answer it</td></tr>
</tbody></table>
<p><strong>Deliverables:</strong> <code>ops/runbook.json</code> with all seven symptoms (same shape as the lab file, commands using your namespace); <code>ops/thu-thap.sh</code>; <code>docs/mile-9.md</code> describing one rehearsal: what you broke, what you saw first, how long it took to find (time it for real), and one change to be faster next time.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/runbook.mjs ops/runbook.json</code></pre>
<p>With the lab files, this is before and after (CHƯA ĐẠT = not passed, ĐẠT = passed):</p>
<div class="out">Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)
  - Pending: chưa có mục
  - ImagePullBackOff: chưa có mục
  - CrashLoopBackOff: "delete" không phải lệnh thu bằng chứng
  - CrashLoopBackOff: thiếu lệnh có "--previous"
  - CrashLoopBackOff: ô mitigate còn trống
  - CrashLoopBackOff: ô verify còn trống
  - CrashLoopBackOff: ô escalate còn trống
  - OOMKilled: chưa có mục
  - NotReady: chưa có mục
  - Evicted: chưa có mục
  - NoMetrics: chưa có mục
CHƯA ĐẠT: 11 lỗi</div>
<div class="out">Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)
ĐẠT</div>
<p><strong>Done when:</strong> the checker prints <code>ĐẠT</code>; a teammate who has not done the lab follows one runbook entry and finds the fault you planted without asking you. Without a cluster, rehearse with <code>02-chay-that.mjs</code> and say so.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Have a friend plant one more fault in <code>app.yaml</code> without showing you; time how long you need using only the runbook.</li>
<li>Add a rule to <code>05-che-bi-mat.mjs</code> that catches JSON-shaped passwords, with a test line proving it does.</li>
<li>Add G11 to <code>03-cham.mjs</code>: an alert for containers restarting many times within 15 minutes.</li>
<li>Rehearse IP exhaustion from lesson 9.4 on a separate kind cluster with a small address range.</li>
</ul>

<h3>9. How cuongthai.com does this, and when you do not need it</h3>
<p>cuongthai.com runs Docker Compose on one VPS and does not use Kubernetes. Most of the spirit of this lab applies right now: <code>docker compose ps</code>, <code>docker compose logs</code>, <code>docker inspect</code> for the exit code; an evidence script; a runbook page in Git. Compared with real events:</p>
<table><thead><tr><th>Real event</th><th>What the lab skills add</th><th>What Kubernetes does NOT do by itself</th></tr></thead><tbody>
<tr><td>18/08/2026: image built with the wrong Dockerfile, backend restarting forever, API returned 502 for about seven minutes</td><td>Read the exit code and previous log; the runbook says "just deployed means roll back"</td><td>It cannot repair a broken image. A rollout with readiness only keeps the old version serving</td></tr>
<tr><td>18/08/2026: a deploy died with <code>no space left on device</code></td><td>Per-Pod disk guard rails and node disk alerts</td><td><code>sizeLimit</code> does not clean build cache outside the cluster</td></tr>
<tr><td>02/07/2026: a stale build missed a route and returned 404</td><td>A smoke test (calling the main routes after deploy) is still needed</td><td>The Pod stays Ready: a <code>/healthz</code> probe does not know a route is missing</td></tr>
</tbody></table>
<p>When it is not worth it yet: for one person, one VPS and a few containers, Compose, log rotation, one outside check and a one-page runbook are enough. Ephemeral containers, ServiceMonitor and eviction only matter once you are on a cluster.</p>
<p><strong>"What if…?"</strong> If many things break at once right after a deploy, do not fix them one by one on production: roll the whole release back (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>, or revert in Git if you use <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps</a>), then investigate in a test environment. The lab lets you fix in place because it is a training ground.</p>
<p><strong>The attacker's angle.</strong> Someone posing as a colleague asks you to "send me the whole log bundle so I can help": it may contain connection strings and tokens. Anyone allowed to add debug containers can read the app's environment and files. Defence: share only through company channels after masking; grant debug rights for a limited time (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">9.3</a>); if something leaked, rotate the secrets.</p>

<h3>How companies do it</h3>
<ul>
<li>Runbooks live in Git and are reviewed like code; each alert points to exactly one entry. Choosing which alerts may wake someone: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. On-call practice will be covered in depth in the <a href="/courses/incident-response">Incident Response</a> course (being written).</li>
<li>Developers usually have read-only access to production. Changes go through pull requests and are applied by CI or a GitOps tool; an emergency manual change is recorded and brought back into Git.</li>
<li>Logs, events and metrics are shipped to a central store, so the evidence is still there the next morning.</li>
<li>Regular rehearsals in a test environment: break something on purpose and check the alarm reaches a human.</li>
<li>For other people's real incidents to rehearse, see the k8s.af catalogue at the end.</li>
</ul>

<h3>Interviewers will ask</h3>
<ul>
<li><strong>(Intern/fresher)</strong> "After a deploy the Pod is Running but READY 0/1. What do you do?" Sample: look for Unhealthy in the Pod events, compare the readinessProbe path and port with the app, check which address the app listens on. Follow-up: "Why does the Service send it no traffic?" (a Pod that is not Ready is left out of the serving addresses). Common mistake: calling it a dead Pod and adding memory.</li>
<li><strong>(Intern/fresher)</strong> "How do you inspect an image with no shell?" Sample: <code>kubectl debug</code> adds an ephemeral container, with <code>--target</code> to see the app processes. Follow-up: "How is it different from exec?" (exec runs a file that already exists in the target container). Common mistake: switching to a full image and redeploying, which destroys the scene.</li>
<li><strong>(1–2 years)</strong> "All dashboards are green but users report errors." Sample: check that scrape targets still exist, that rules are loaded, that you measure what users actually feel, and that there is an outside check. Follow-up: "Why does <code>up == 0</code> stay quiet after scaling to 0?" (no series is left to equal 0). Common mistake: believing "no alert means fine".</li>
<li><strong>(3+ years)</strong> "How do you run an incident with several stacked faults?" Sample: name an incident lead, reduce harm first (roll back), capture evidence, change one thing at a time, keep a timeline, write a blameless postmortem. Follow-up: "When would you not roll back?" (an irreversible change, such as an already migrated data schema). Common mistake: reciting commands without mentioning users or communication.</li>
</ul>

<h3>✅ Reference solution (read after you finish)</h3>
<table><thead><tr><th>Symptom or gap</th><th>Evidence</th><th>Cause</th><th>Fix</th></tr></thead><tbody>
<tr><td><code>web</code> ImagePullBackOff</td><td>Events: image not found</td><td>Mistyped tag: <code>apline</code></td><td><code>nginx:1.27-alpine</code></td></tr>
<tr><td><code>report</code> Pending</td><td>FailedScheduling: not enough CPU</td><td>Request <code>cpu: "64"</code></td><td><code>100m</code></td></tr>
<tr><td><code>worker</code> CrashLoopBackOff</td><td>Log: name not resolved, ENOTFOUND</td><td><code>redis.labflow.svc</code> points to namespace <code>labflow</code></td><td><code>redis</code></td></tr>
<tr><td><code>thumbnail</code> OOMKilled</td><td>Exit 137, limit 64Mi</td><td>96 MiB buffer is bigger than the limit</td><td>request 160Mi, limit 256Mi</td></tr>
<tr><td><code>api</code> READY 0/1</td><td><code>netstat</code> in the ephemeral container</td><td>Listens only on <code>127.0.0.1</code></td><td><code>0.0.0.0</code>, then restart</td></tr>
<tr><td>No disk guard rail</td><td>Only visible by reading the YAML</td><td>Missing limit and sizeLimit</td><td>Add both</td></tr>
<tr><td>Prometheus is blind</td><td>Targets page empty</td><td>No <code>release: mon</code>; Service has no labels; port <code>metrics</code> does not exist</td><td>Fix all three</td></tr>
<tr><td>Mute alarm</td><td>Rules page lacks the rule</td><td>Missing label; <code>up == 0</code> is quiet when targets vanish</td><td><code>absent(up{…} == 1)</code>, <code>for: 2m</code></td></tr>
<tr><td>No liveness</td><td>Only visible by reading the YAML</td><td>Nobody restarts a hung process</td><td>liveness on <code>/healthz</code></td></tr>
</tbody></table>
<p>Copy into <code>chay/k8s-9-5-lab/solution/</code> (the <code>namespace.yaml</code> is identical to the starter one).</p>
<p><code>chay/k8s-9-5-lab/solution/app.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata: { name: labflow-config, namespace: labflow-lab9 }
data:
  REDIS_HOST: redis
  LISTEN_HOST: "0.0.0.0"
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab9 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: gcr.io/distroless/nodejs22-debian13:nonroot
          args: ["/app/server.mjs"]
          env: [{ name: ROLE, value: api }]
          envFrom: [{ configMapRef: { name: labflow-config } }]
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /readyz, port: http } }
          livenessProbe: { httpGet: { path: /healthz, port: http } }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: v1
kind: Service
metadata: { name: api, namespace: labflow-lab9, labels: { app: api } }
spec:
  selector: { app: api }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: worker }
            - { name: REDIS_HOST, value: redis }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thumbnail, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: thumbnail } }
  template:
    metadata: { labels: { app: thumbnail } }
    spec:
      containers:
        - name: thumbnail
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: thumbnail }
            - { name: BUFFER_MB, value: "96" }
          resources:
            requests: { cpu: 50m, memory: 160Mi }
            limits: { memory: 256Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: report, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: report } }
  template:
    metadata: { labels: { app: report } }
    spec:
      containers:
        - name: report
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: report }
            - { name: MAX_MB, value: "24" }
          resources:
            requests: { cpu: 100m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
            - { name: out, mountPath: /out }
      volumes:
        - { name: code, configMap: { name: labflow-code } }
        - { name: out, emptyDir: { sizeLimit: 64Mi } }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 20m, memory: 32Mi }
            limits: { memory: 64Mi, ephemeral-storage: 128Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          ports: [{ containerPort: 6379 }]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
---
apiVersion: v1
kind: Service
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  selector: { app: redis }
  ports: [{ port: 6379 }]</code></pre>
<p><code>chay/k8s-9-5-lab/solution/monitoring.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-lab9
  namespace: monitoring
  labels: { release: mon }
spec:
  namespaceSelector: { matchNames: [labflow-lab9] }
  selector: { matchLabels: { app: api } }
  endpoints:
    - { port: http, path: /metrics, interval: 30s }
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow-lab9
  namespace: monitoring
  labels: { release: mon }
spec:
  groups:
    - name: labflow-lab9.rules
      rules:
        - alert: LabFlowApiMat
          expr: absent(up{namespace="labflow-lab9",job="api"} == 1)
          for: 2m
          labels: { severity: critical }</code></pre>
<p><code>chay/k8s-9-5-lab/solution/runbook.json</code></p>
<pre><code class="language-json">{
 "entries": [
  {
   "symptom": "Pending",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl describe nodes"
   ],
   "mitigate": "Hạ request cho đúng số đo, hoặc thêm node",
   "verify": "Pod được gán node, READY đủ",
   "escalate": "Người quản cụm, kèm dòng FailedScheduling"
  },
  {
   "symptom": "ImagePullBackOff",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;"
   ],
   "mitigate": "Sửa tên/tag trong Git; vừa deploy thì quay lui",
   "verify": "Pod mới Running, hết sự kiện Failed",
   "escalate": "Người giữ registry, kèm tên ảnh đầy đủ"
  },
  {
   "symptom": "CrashLoopBackOff",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt; --previous",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;"
   ],
   "mitigate": "Vừa deploy thì rollout undo hoặc revert trong Git",
   "verify": "RESTARTS ngừng tăng trong 10 phút",
   "escalate": "Người trực backend, kèm Exit Code và log lần trước"
  },
  {
   "symptom": "OOMKilled",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt; --previous"
   ],
   "mitigate": "Đo bộ nhớ rồi sửa request/limit trong Git",
   "verify": "Không còn Last State OOMKilled sau khi chạy tải",
   "escalate": "Người viết dịch vụ, kèm số đo bộ nhớ"
  },
  {
   "symptom": "NotReady",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt;",
    "kubectl -n labflow-lab9 debug &lt;pod&gt; -it --image=busybox:1.36 --target=api --profile=general -- sh"
   ],
   "mitigate": "Giữ bản cũ phục vụ; sửa cấu hình trong Git rồi rollout restart",
   "verify": "READY đủ và EndpointSlice có địa chỉ",
   "escalate": "Người trực backend, kèm kết quả netstat trong container gỡ lỗi"
  },
  {
   "symptom": "Evicted",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;",
    "kubectl describe node &lt;node&gt;"
   ],
   "diagnose": "Đọc thông báo Evicted của Pod trước. Vượt sizeLimit hoặc ephemeral limit: thông báo đó nói rõ, không phải do đĩa node đầy. Node thiếu đĩa: lúc đó mới xem DiskPressure của node",
   "mitigate": "Đặt sizeLimit và ephemeral-storage; chuyển tệp lớn ra ngoài Pod",
   "verify": "Pod mới không bị đuổi lại; nếu lý do là node pressure thì DiskPressure đã hết",
   "escalate": "Người quản cụm nếu DiskPressure còn"
  },
  {
   "symptom": "NoMetrics",
   "collect": [
    "kubectl -n labflow-lab9 get service api --show-labels",
    "kubectl -n monitoring get servicemonitor labflow-lab9 -o yaml",
    "kubectl -n monitoring get prometheusrule labflow-lab9 -o yaml"
   ],
   "mitigate": "Sửa nhãn và tên cổng trong Git",
   "verify": "Trang Targets có hai target UP",
   "escalate": "Đội nền tảng giữ Prometheus"
  }
 ]
}</code></pre>
<p>The <code>Evicted</code> entry has to separate two cases, because the same word Evicted points to different fixes. Read the Message in <code>describe pod</code> and the events first, then decide whether the node matters. The <code>diagnose</code> field in the file says this in Vietnamese:</p>
<table><thead><tr><th>Case</th><th>Where to read</th><th>Confirm it is fixed</th></tr></thead><tbody>
<tr><td>The Pod broke its own limit: <code>emptyDir</code> over <code>sizeLimit</code>, or usage over the <code>ephemeral-storage</code> limit (station F is the <code>sizeLimit</code> case)</td><td>The Pod's Evicted message, which names the limit exceeded. The node disk may still have plenty of room</td><td>The new Pod is not evicted again</td></tr>
<tr><td>The node is short of disk (node pressure)</td><td>The Pod's message says the node was low on a resource; only now check <code>DiskPressure</code> in <code>describe node</code></td><td>The new Pod is not evicted again and <code>DiskPressure</code> has cleared</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-9-5-lab/03-cham.mjs solution
node chay/k8s-9-5-lab/02-chay-that.mjs solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong solution/
ĐẠT  G1  Ảnh nào cũng kéo được
ĐẠT  G2  Pod nào cũng xếp được node
ĐẠT  G3  Tên máy chủ tra được
ĐẠT  G4  api nghe đúng chỗ, readiness đúng
ĐẠT  G5  thumbnail đủ bộ nhớ cho bộ đệm
ĐẠT  G6  Rào đĩa: limit và sizeLimit
ĐẠT  G7  Prometheus tìm thấy api
ĐẠT  G8  Cảnh báo kêu khi mất tín hiệu
ĐẠT  G9  Liveness có, và không hỏi phụ thuộc
ĐẠT  G10 Runbook đủ bảy triệu chứng
ĐIỂM CỬA: 10/10</div>
<div class="out">TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.

[api]
  log: {"level":"info","role":"api","msg":"listening","host":"0.0.0.0","port":19901}
  GET 127.0.0.1 /healthz -&gt; 200
  GET 127.0.0.1 /readyz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[worker]
  log: {"level":"info","role":"worker","msg":"listening","host":"0.0.0.0","port":19902}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[thumbnail]
  log: {"level":"info","role":"thumbnail","msg":"da cap bo dem","bufferMiB":96,"rssMiB":147}
  log: {"level":"info","role":"thumbnail","msg":"listening","host":"0.0.0.0","port":19903}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[report]
  log: {"level":"info","role":"report","msg":"listening","host":"0.0.0.0","port":19904}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[web] ảnh nginx:1.27-alpine: không phải app Node của bài, bỏ qua

[redis] ảnh redis:7-alpine: không phải app Node của bài, bỏ qua</div>
<p>The 256Mi limit is a generous choice for an exercise. For a real service, measure usage under load inside a container before choosing (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-chay-that.mjs starter</code>. Before reading the output, guess which role exits and which stay up.</li>
<li>Copy <code>starter</code> to a <strong>new</strong> folder named <code>thuchanh</code> (<code>myfix</code> already holds your fixes, do not reuse it): <code>cp -r chay/k8s-9-5-lab/starter chay/k8s-9-5-lab/thuchanh</code>. Fix only the <code>web</code> tag in <code>thuchanh/app.yaml</code>, then run <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code>.</li>
<li>Then change <code>LISTEN_HOST</code> to <code>0.0.0.0</code> in <code>thuchanh/app.yaml</code>, run <code>node chay/k8s-9-5-lab/02-chay-that.mjs thuchanh</code> and <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code>.</li>
<li>Add only <code>labels: { release: mon }</code> to the ServiceMonitor <code>metadata</code> in <code>thuchanh/monitoring.yaml</code>, run <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code> and read the new G7 message.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>ĐIỂM CỬA: 1/10</code> (gate score); step 3 prints <code>2/10</code> and the <code>api</code> block no longer has the inferred line; in step 4 the G7 message changes from "missing release label" to "selector does not match labels".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">runbook</span><span class="v">Written steps for one kind of incident: what to collect, how to reduce harm, whom to tell.</span></div><div class="kv"><span class="k">triage</span><span class="v">A quick look to decide which group a fault belongs to and which comes first.</span></div><div class="kv"><span class="k">readinessProbe</span><span class="v">When it fails the Pod gets no traffic but is not restarted.</span></div><div class="kv"><span class="k">ephemeral container</span><span class="v">A container added to a running Pod for debugging.</span></div><div class="kv"><span class="k">eviction</span><span class="v">The kubelet terminates a Pod for exceeding or exhausting resources.</span></div><div class="kv"><span class="k">silent failure</span><span class="v">Valid configuration that does not work, with nobody reporting it.</span></div><div class="kv"><span class="k">postmortem</span><span class="v">What happened, why, and how to stop a repeat, without blame.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Capture evidence before fixing; events and logs do not live forever.</li>
<li>Follow the symptom: no node, no image, ran and died, or running but not Ready.</li>
<li>A log saying "listening" does not mean everyone can call; check the listen address inside the Pod.</li>
<li>Silent faults (disk guard rails, monitoring labels, alerts) appear only when you read and break things on purpose.</li>
<li>An evidence bundle is sensitive data: mask it, re-read it, keep it out of Git.</li>
<li>A good runbook is one somebody else can follow while you sleep.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debug Pods</span><span class="lc-sub">Official page on Pods that are Pending, Waiting, or run and fail. Read it while drawing your own diagnosis tree.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Debug Running Pods</span><span class="lc-sub">logs, exec, ephemeral debug containers, Pod copies and node debugging.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incident write-ups to turn into team rehearsals.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · 🧪 Lab chương 9 + 🛠 Mốc dự án 9</span>
<h2>Gỡ lỗi giỏi là lấy bằng chứng trước, sửa sau, và không tin vào sự im lặng</h2>
<p class="lead">Bạn nhận ca trực một bản LabFlow đang hỏng nhiều chỗ cùng lúc. Có lỗi kêu to (Pod đỏ), có lỗi im lặng (không ai thấy cho tới khi quá muộn). Bạn tìm, sửa, chứng minh đã sửa, rồi viết runbook (sổ tay xử lý sự cố) để người sau không phải mò lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log A–Z 13.2</a> (đọc log Pod hỏng), <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi 1.1</a> (vòng lặp giả thuyết) và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Gỡ lỗi 11.3</a> (postmortem: báo cáo sau sự cố, không đổ lỗi). Lab này không giảng lại. Nó bắt bạn dùng cả ba trên một cụm có nhiều lỗi chồng nhau.</p></div>
<p>Lab ghép bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1 cây chẩn đoán</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">9.2 log và chỉ số</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">9.3 container gỡ lỗi tạm</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">9.4 sự cố kinh điển</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>

<h3>1. Bối cảnh — 22 giờ, sáng mai demo</h3>
<p>Tình huống giả định: nhóm SWP391 của bạn đưa LabFlow (app đặt phòng lab) lên cụm. Tối nay một bạn “dọn lại YAML” (tệp mô tả đối tượng) rồi đi ngủ. Giờ vài Pod (đơn vị chạy nhỏ nhất của cụm) không lên, API không nhận khách, và nhóm không có ai biết bắt đầu từ đâu.</p>
<p>Liên tưởng đời thường: bạn là quản lý ca của chuỗi quán ăn. Bếp này thiếu đầu bếp, bếp kia đầu bếp ngất, quầy khác vẫn đứng đó nhưng khoá cửa từ bên trong. Chuông báo cháy thì bị rút điện từ tuần trước. Việc đầu tiên không phải sửa. Việc đầu tiên là đi một vòng và <strong>ghi lại</strong> từng chỗ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Chạy thử không cần cụm</span><span class="lz-d">Chạy thật mã app với biến môi trường lấy từ YAML, rồi chấm cửa G1–G10.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Thu bằng chứng</span><span class="lz-d">Trên kind: chụp trạng thái, sự kiện, log trước khi đụng vào gì.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Chẩn đoán và sửa</span><span class="lz-d">Mỗi lỗi một giả thuyết, một phép kiểm, một thay đổi trong tệp.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Phá thử</span><span class="lz-d">Cố tình làm đầy đĩa tạm và tắt API để xem rào chắn và chuông.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Runbook và Mốc 9</span><span class="lz-d">Viết sổ tay cho đề tài của bạn, kèm một phiếu sự cố.</span></div></div>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi triệu chứng do một thành phần khác nhau phát ra. Biết ai đang kêu thì biết phải hỏi ai.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server + etcd (kho trạng thái)</span><span class="lz-v">Nhận YAML hợp lệ, kể cả YAML vô nghĩa như selector không khớp ai. “apply thành công” không nói gì về việc app chạy.</span></div><div class="lz-layer"><span class="lz-k">controller manager (các vòng điều hoà)</span><span class="lz-v">Tạo ReplicaSet và Pod từ Deployment; tạo Pod mới thay Pod bị đuổi.</span></div><div class="lz-layer"><span class="lz-k">scheduler (bộ xếp chỗ)</span><span class="lz-v">Không tìm được node cho request thì Pod đứng Pending.</span></div><div class="lz-layer"><span class="lz-k">kubelet + container runtime trên node</span><span class="lz-v">Kéo ảnh, chạy container, gọi probe, giết và bật lại, đuổi Pod khi dùng quá đĩa.</span></div><div class="lz-layer"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-v">CoreDNS trả lời tên Service; kube-proxy đưa gói tin tới Pod đã Ready.</span></div><div class="lz-layer"><span class="lz-k">Prometheus (thêm vào, không có sẵn)</span><span class="lz-v">Chỉ thấy những gì ServiceMonitor chỉ cho nó. Không khớp thì im lặng.</span></div></div>

<h3>3. Đề bài — mười yêu cầu</h3>
<p>Giữ nguyên các tên sau, vì máy chấm đọc đúng tên: namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab9</code>; sáu Deployment (bộ giữ đủ số Pod) <code>api</code>, <code>worker</code>, <code>thumbnail</code>, <code>report</code>, <code>web</code>, <code>redis</code>; ConfigMap (kho cấu hình) <code>labflow-config</code> và <code>labflow-code</code>; release Prometheus tên <code>mon</code> như bài 9.2. Đề bài cố định: <code>thumbnail</code> thật sự cần 96 MiB bộ đệm, không được hạ.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Loại lỗi</th><th>Bài</th></tr></thead><tbody>
<tr><td>G1</td><td>Mọi ảnh container đều kéo được</td><td>kêu to</td><td>9.1</td></tr>
<tr><td>G2</td><td>Mọi Pod đều có request và xếp được lên node</td><td>kêu to</td><td>9.1</td></tr>
<tr><td>G3</td><td>Mọi tên máy chủ trong cấu hình trỏ tới một Service có thật</td><td>kêu to</td><td>9.1, 9.4</td></tr>
<tr><td>G4</td><td><code>api</code> nhận được kết nối từ ngoài Pod; readinessProbe (câu hỏi “sẵn sàng nhận khách chưa”) đúng</td><td>nửa im lặng</td><td>9.3</td></tr>
<tr><td>G5</td><td><code>thumbnail</code> đủ bộ nhớ: limit ≥ bộ đệm + 64 MiB, request ≥ bộ đệm</td><td>kêu to</td><td>9.1</td></tr>
<tr><td>G6</td><td>Mọi container có limit <code>ephemeral-storage</code> (đĩa tạm); mọi <code>emptyDir</code> (thư mục tạm của Pod) có <code>sizeLimit</code></td><td>im lặng</td><td>9.4</td></tr>
<tr><td>G7</td><td>Prometheus tìm thấy <code>api</code> (đủ bốn mắt xích của ServiceMonitor, phiếu “hãy theo dõi Service này”)</td><td>im lặng</td><td>9.2</td></tr>
<tr><td>G8</td><td>Có cảnh báo kêu cả khi mất hết tín hiệu</td><td>im lặng</td><td>9.2</td></tr>
<tr><td>G9</td><td><code>api</code> có livenessProbe (câu hỏi “còn sống không”) hỏi <code>/healthz</code>; không liveness nào hỏi <code>/readyz</code></td><td>im lặng</td><td>6.1</td></tr>
<tr><td>G10</td><td>Runbook có đủ bảy triệu chứng; phần thu bằng chứng chỉ dùng lệnh đọc hoặc <code>kubectl debug</code> (lệnh này có thêm một container vào Pod); có cách giảm hại, cách xác nhận, người cần báo</td><td>quy trình</td><td>9.1</td></tr>
</tbody></table>
<p>Đây là <strong>luật của đề lab</strong> để máy chấm được. Ví dụ, con số “+ 64 MiB” là phần chừa do bài đặt ra, không phải quy tắc của Kubernetes.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi kêu to</div><div class="lz-nsub">Cột STATUS đã tố cáo: Pending, ImagePullBackOff, CrashLoopBackOff. Sửa trước vì người dùng đang bị ảnh hưởng.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi nửa im lặng</div><div class="lz-nsub">Pod Running mà READY 0/1, log trông hoàn toàn bình thường. Phải vào trong mà nhìn.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lỗi im lặng</div><div class="lz-nsub">Hôm nay không triệu chứng nào. Chỉ lộ khi đĩa đầy hoặc khi cần cảnh báo mà không có.</div></div></div></div>

<h3>4. Mã khởi đầu — chép về máy</h3>
<p>Trạm 1 không cần cụm. Cần Node 22.18 trở lên, gói js-yaml và <code>kubectl</code>. Trên Windows, dùng WSL (môi trường Linux trong Windows) vì có tệp bash và tín hiệu SIGTERM.</p>
<pre><code class="language-bash">mkdir -p lab-9-5/chay/k8s-9-5-lab lab-9-5/tmp
cd lab-9-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-9-5-lab/app chay/k8s-9-5-lab/starter</code></pre>
<pre><code class="language-text">chay/k8s-9-5-lab/
  app/server.mjs
  starter/   namespace.yaml  app.yaml  monitoring.yaml  runbook.json
  images.yaml  nodes.yaml  load.mjs  shim-dns.mjs  runbook.mjs  thu-thap.sh
  01-doc-yaml.mjs  02-chay-that.mjs  03-cham.mjs  04-thu-thap-gia.mjs  05-che-bi-mat.mjs</code></pre>
<p>LabFlow thu nhỏ là một tệp Node duy nhất, đóng nhiều vai theo biến <code>ROLE</code>. Nó <strong>không</strong> kết nối Redis thật: “nối được Redis” ở đây chỉ là tra ra được tên. <code>web</code> và <code>redis</code> dùng ảnh nginx và Redis để cụm có thứ mà chạy.</p>
<p><code>chay/k8s-9-5-lab/app/server.mjs</code></p>
<pre><code class="language-javascript">import http from 'node:http';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';

const env = process.env;
const role = env.ROLE ?? 'api';
const host = env.LISTEN_HOST ?? '0.0.0.0';
const port = Number(env.PORT ?? 3000);
const log = (level, msg, extra = {}) =&gt; console.log(JSON.stringify({ level, role, msg, ...extra }));
const resolves = (name) =&gt; dns.promises.lookup(name).then(() =&gt; null, (e) =&gt; e.code);

if (role === 'worker') {
  const code = await resolves(env.REDIS_HOST);
  if (code) {
    log('fatal', 'khong tra duoc ten Redis', { host: env.REDIS_HOST, code });
    process.exit(1);
  }
}

const buffers = [];
if (role === 'thumbnail') {
  for (let i = 0; i &lt; Number(env.BUFFER_MB ?? 0); i++) buffers.push(Buffer.alloc(1 &lt;&lt; 20, 1));
  log('info', 'da cap bo dem', { bufferMiB: buffers.length, rssMiB: Math.round(process.memoryUsage().rss / 1048576) });
}

if (role === 'report') {
  const dir = env.OUT_DIR ?? '/out';
  let written = 0;
  setInterval(() =&gt; {
    if (written &gt;= Number(env.MAX_MB ?? 24)) return;
    fs.writeFileSync(path.join(dir, 'part-' + written), Buffer.alloc(1 &lt;&lt; 20, 1));
    written += 1;
  }, Number(env.TICK_MS ?? 2000));
}

let requests = 0;
const server = http.createServer(async (req, res) =&gt; {
  const send = (status, body) =&gt; { res.writeHead(status, { 'content-type': 'text/plain' }); res.end(body + '&#92;n'); };
  if (req.url === '/healthz') return send(200, 'ok');
  if (req.url === '/readyz') {
    const code = env.REDIS_HOST ? await resolves(env.REDIS_HOST) : null;
    return code ? send(503, 'redis: ' + code) : send(200, 'ready');
  }
  if (req.url === '/metrics') return send(200, '# TYPE labflow_http_requests_total counter&#92;nlabflow_http_requests_total ' + requests);
  requests += 1;
  return send(200, 'labflow ' + role);
});
server.listen(port, host, () =&gt; log('info', 'listening', { host: server.address().address, port }));

process.on('SIGTERM', () =&gt; {
  log('info', 'SIGTERM, dong ket noi');
  server.close(() =&gt; process.exit(0));
  server.closeAllConnections();
});</code></pre>
<p><code>chay/k8s-9-5-lab/starter/namespace.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab9</code></pre>
<p><code>chay/k8s-9-5-lab/starter/app.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata: { name: labflow-config, namespace: labflow-lab9 }
data:
  REDIS_HOST: redis
  LISTEN_HOST: "127.0.0.1"
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab9 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: gcr.io/distroless/nodejs22-debian13:nonroot
          args: ["/app/server.mjs"]
          env: [{ name: ROLE, value: api }]
          envFrom: [{ configMapRef: { name: labflow-config } }]
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /readyz, port: http } }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: v1
kind: Service
metadata: { name: api, namespace: labflow-lab9 }
spec:
  selector: { app: api }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: worker }
            - { name: REDIS_HOST, value: redis.labflow.svc }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thumbnail, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: thumbnail } }
  template:
    metadata: { labels: { app: thumbnail } }
    spec:
      containers:
        - name: thumbnail
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: thumbnail }
            - { name: BUFFER_MB, value: "96" }
          resources:
            requests: { cpu: 50m, memory: 32Mi }
            limits: { memory: 64Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: report, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: report } }
  template:
    metadata: { labels: { app: report } }
    spec:
      containers:
        - name: report
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: report }
            - { name: MAX_MB, value: "24" }
          resources:
            requests: { cpu: "64", memory: 64Mi }
            limits: { memory: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
            - { name: out, mountPath: /out }
      volumes:
        - { name: code, configMap: { name: labflow-code } }
        - { name: out, emptyDir: {} }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-apline
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 20m, memory: 32Mi }
            limits: { memory: 64Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          ports: [{ containerPort: 6379 }]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi }
---
apiVersion: v1
kind: Service
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  selector: { app: redis }
  ports: [{ port: 6379 }]</code></pre>
<p><code>chay/k8s-9-5-lab/starter/monitoring.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-lab9
  namespace: monitoring
spec:
  namespaceSelector: { matchNames: [labflow-lab9] }
  selector: { matchLabels: { app: api } }
  endpoints:
    - { port: metrics, path: /metrics, interval: 30s }
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow-lab9
  namespace: monitoring
spec:
  groups:
    - name: labflow-lab9.rules
      rules:
        - alert: LabFlowApiMat
          expr: up{namespace="labflow-lab9",job="api"} == 0
          labels: { severity: critical }</code></pre>
<p><code>chay/k8s-9-5-lab/starter/runbook.json</code></p>
<pre><code class="language-json">{ "entries": [
  { "symptom": "CrashLoopBackOff",
    "collect": ["kubectl -n labflow-lab9 delete pod &lt;pod&gt;", "kubectl -n labflow-lab9 logs &lt;pod&gt;"],
    "mitigate": "", "verify": "", "escalate": "" }
] }</code></pre>
<p>Hai tệp sau là <strong>dữ liệu giả định</strong> cho máy chấm: danh sách ảnh “có thật” thay cho registry (kho chứa ảnh), và hai node thay cho cụm.</p>
<p><code>chay/k8s-9-5-lab/images.yaml</code></p>
<pre><code class="language-yaml">known:
  - busybox:1.36
  - gcr.io/distroless/nodejs22-debian13:nonroot
  - nginx:1.27
  - nginx:1.27-alpine
  - node:22-alpine
  - redis:7-alpine</code></pre>
<p><code>chay/k8s-9-5-lab/nodes.yaml</code></p>
<pre><code class="language-yaml">nodes:
  - { name: worker-1, cpu: "4", memory: 8Gi }
  - { name: worker-2, cpu: "4", memory: 8Gi }</code></pre>
<p>Phần dùng chung: đọc YAML, ráp biến môi trường, và một bảng DNS giả sinh từ các Service.</p>
<p><code>chay/k8s-9-5-lab/load.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const here = import.meta.dirname;
export const dirOf = (name = 'starter') =&gt; path.resolve(here, name);
export const docsOf = (dir) =&gt; fs.readdirSync(dir).filter((f) =&gt; f.endsWith('.yaml')).sort()
  .flatMap((file) =&gt; yaml.loadAll(fs.readFileSync(path.join(dir, file), 'utf8')).filter(Boolean).map((d) =&gt; ({ ...d, file })));

export function envOf(docs, container) {
  const env = {};
  for (const from of container.envFrom ?? []) {
    const map = docs.find((d) =&gt; d.kind === 'ConfigMap' &amp;&amp; d.metadata.name === from.configMapRef?.name);
    Object.assign(env, map?.data ?? {});
  }
  for (const item of container.env ?? []) env[item.name] = String(item.value ?? '');
  return env;
}

export const dnsNames = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Service').flatMap((s) =&gt; {
  const { name, namespace } = s.metadata;
  return [name, &#96;&#36;{name}.&#36;{namespace}&#96;, &#96;&#36;{name}.&#36;{namespace}.svc&#96;, &#96;&#36;{name}.&#36;{namespace}.svc.cluster.local&#96;];
});</code></pre>
<p><code>chay/k8s-9-5-lab/shim-dns.mjs</code></p>
<pre><code class="language-javascript">import dns from 'node:dns';

const names = new Set(JSON.parse(process.env.LAB_DNS_NAMES ?? '[]'));
dns.promises.lookup = async (name) =&gt; {
  if (names.has(name)) return { address: '10.96.0.10', family: 4 };
  throw Object.assign(new Error('ENOTFOUND ' + name), { code: 'ENOTFOUND' });
};</code></pre>
<p>Năm chương trình, trình kiểm runbook và script thu bằng chứng:</p>
<p><code>chay/k8s-9-5-lab/01-doc-yaml.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { here, dirOf, docsOf } from './load.mjs';

for (const name of ['starter', 'solution'].filter((n) =&gt; fs.existsSync(dirOf(n)))) {
  const docs = docsOf(dirOf(name));
  console.log(name + ': ' + docs.length + ' tài liệu YAML đọc được');
  for (const d of docs) console.log('  ' + d.file.padEnd(16) + d.kind + '/' + d.metadata.name);
}
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const text = execFileSync('kubectl', ['create', 'configmap', 'labflow-code', '-n', 'labflow-lab9',
  '--from-file=' + path.join(here, 'app', 'server.mjs'), '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
const cm = yaml.load(text);
console.log('&#92;nkubectl create configmap ... --dry-run=client sinh ra:');
console.log('  ' + cm.kind + '/' + cm.metadata.name + ' namespace=' + cm.metadata.namespace + ' khoá data: ' + Object.keys(cm.data).join(', '));</code></pre>
<p><code>chay/k8s-9-5-lab/02-chay-that.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { here, dirOf, docsOf, envOf, dnsNames } from './load.mjs';

const docs = docsOf(dirOf(process.argv[2]));
const get = (port, url) =&gt; fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{url}&#96;, { signal: AbortSignal.timeout(1000) })
  .then((r) =&gt; r.status, (e) =&gt; e.cause?.code ?? e.name);
console.log('TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'lab9-'));
let port = 19900;
try {
  for (const d of docs.filter((x) =&gt; x.kind === 'Deployment')) {
    const c = d.spec.template.spec.containers[0];
    const env = envOf(docs, c);
    if (!env.ROLE) { console.log(&#96;&#92;n[&#36;{d.metadata.name}] ảnh &#36;{c.image}: không phải app Node của bài, bỏ qua&#96;); continue; }
    port += 1;
    const child = spawn(process.execPath, ['--import', path.join(here, 'shim-dns.mjs'), path.join(here, 'app', 'server.mjs')], {
      env: { ...env, PORT: String(port), OUT_DIR: out, LAB_DNS_NAMES: JSON.stringify(dnsNames(docs)) },
    });
    const lines = [];
    child.stdout.on('data', (b) =&gt; lines.push(...String(b).trim().split('&#92;n')));
    child.stderr.on('data', (b) =&gt; lines.push(...String(b).trim().split('&#92;n')));
    const closed = new Promise((done) =&gt; child.on('close', (code, signal) =&gt; done(signal ?? code)));
    const guard = setTimeout(() =&gt; child.kill('SIGKILL'), 8000);
    try {
      await sleep(1200);
      console.log(&#96;&#92;n[&#36;{d.metadata.name}]&#96;);
      for (const line of lines) console.log('  log: ' + line);
      if (child.exitCode !== null) { console.log('  =&gt; tiến trình đã thoát, mã ' + child.exitCode); continue; }
      const probe = c.readinessProbe?.httpGet?.path;
      console.log('  GET 127.0.0.1 /healthz -&gt; ' + await get(port, '/healthz'));
      if (probe) console.log(&#96;  GET 127.0.0.1 &#36;{probe} -&gt; &#96; + await get(port, probe));
      if (probe &amp;&amp; env.LISTEN_HOST === '127.0.0.1')
        console.log('  =&gt; SUY LUẬN (không đo): kubelet gọi vào IP của Pod, socket chỉ nghe 127.0.0.1 nên probe hỏng');
      child.kill('SIGTERM');
      console.log('  gửi SIGTERM -&gt; thoát mã ' + await closed);
    } finally {
      clearTimeout(guard);
      if (child.exitCode === null) child.kill('SIGKILL');
    }
  }
} finally {
  fs.rmSync(out, { recursive: true, force: true });
}</code></pre>
<p><code>chay/k8s-9-5-lab/runbook.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const SYMPTOMS = ['Pending', 'ImagePullBackOff', 'CrashLoopBackOff', 'OOMKilled', 'NotReady', 'Evicted', 'NoMetrics'];
const READ_ONLY = ['get', 'describe', 'logs', 'events', 'top', 'debug'];
const NEEDS = { Pending: 'describe', CrashLoopBackOff: '--previous', OOMKilled: '--previous', NotReady: ' debug ', Evicted: 'describe node' };

export function checkRunbook(file) {
  const entries = JSON.parse(fs.readFileSync(file, 'utf8')).entries ?? [];
  const errors = [];
  for (const symptom of SYMPTOMS) {
    const e = entries.find((x) =&gt; x.symptom === symptom);
    if (!e) { errors.push(symptom + ': chưa có mục'); continue; }
    const cmds = e.collect ?? [];
    if (cmds.length &lt; 2) errors.push(symptom + ': cần ít nhất 2 lệnh thu bằng chứng');
    for (const cmd of cmds) {
      const [tool, ...words] = cmd.split(/&#92;s+/);
      if (words[0] === '-n') words.splice(0, 2);
      if (tool !== 'kubectl' || !READ_ONLY.includes(words[0])) errors.push(&#96;&#36;{symptom}: "&#36;{words[0]}" không phải lệnh thu bằng chứng&#96;);
      if (/&#92;bsecrets?&#92;b/.test(cmd)) errors.push(symptom + ': đừng thu Secret vào phiếu sự cố');
    }
    if (NEEDS[symptom] &amp;&amp; !cmds.some((c) =&gt; c.includes(NEEDS[symptom])))
      errors.push(&#96;&#36;{symptom}: thiếu lệnh có "&#36;{NEEDS[symptom].trim()}"&#96;);
    for (const field of ['mitigate', 'verify', 'escalate'])
      if (!String(e[field] ?? '').trim()) errors.push(&#96;&#36;{symptom}: ô &#36;{field} còn trống&#96;);
  }
  return errors;
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const file = process.argv[2];
  const errors = checkRunbook(file);
  console.log('Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)');
  for (const line of errors) console.log('  - ' + line);
  console.log(errors.length ? &#96;CHƯA ĐẠT: &#36;{errors.length} lỗi&#96; : 'ĐẠT');
}</code></pre>
<p><code>chay/k8s-9-5-lab/03-cham.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { here, dirOf, docsOf, envOf, dnsNames } from './load.mjs';
import { checkRunbook } from './runbook.mjs';

const dir = dirOf(process.argv[2]);
const docs = docsOf(dir);
const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
const find = (kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; d.metadata.name === name);
const NAMES = ['api', 'worker', 'thumbnail', 'report', 'web', 'redis'];
const missing = NAMES.filter((n) =&gt; !find('Deployment', n));
if (missing.length) { console.log('Thiếu Deployment: ' + missing.join(', ') + ' (không được xoá việc để hết lỗi)'); process.exit(1); }
const pod = (n) =&gt; find('Deployment', n).spec.template.spec;
const main = (n) =&gt; pod(n).containers[0];
const all = NAMES.flatMap((n) =&gt; pod(n).containers.map((c) =&gt; ({ n, c })));
const milli = (v) =&gt; String(v).endsWith('m') ? parseFloat(v) : Number(v) * 1000;
const mib = (v) =&gt; String(v).endsWith('Gi') ? parseFloat(v) * 1024 : String(v).endsWith('Mi') ? parseFloat(v) : NaN;

function schedule() {
  const nodes = read('nodes.yaml').nodes.map((n) =&gt; ({ cpu: milli(n.cpu), mem: mib(n.memory) }));
  const bad = [];
  for (const { n, c } of all) {
    const r = c.resources?.requests;
    if (!r?.cpu || !r?.memory) { bad.push(n + ' thiếu request'); continue; }
    for (let i = 0; i &lt; (find('Deployment', n).spec.replicas ?? 1); i++) {
      const node = nodes.find((x) =&gt; x.cpu &gt;= milli(r.cpu) &amp;&amp; x.mem &gt;= mib(r.memory));
      if (!node) { bad.push(&#96;&#36;{n} xin cpu &#36;{r.cpu}, không node nào còn đủ&#96;); break; }
      node.cpu -= milli(r.cpu); node.mem -= mib(r.memory);
    }
  }
  return bad;
}

function monitoring() {
  const sm = docs.find((d) =&gt; d.kind === 'ServiceMonitor');
  if (!sm) return ['không có ServiceMonitor'];
  if (sm.metadata.labels?.release !== 'mon') return ['ServiceMonitor thiếu nhãn release=mon'];
  if (!sm.spec.namespaceSelector?.matchNames?.includes('labflow-lab9')) return ['namespaceSelector không trỏ labflow-lab9'];
  const want = Object.entries(sm.spec.selector?.matchLabels ?? {});
  const svc = docs.find((d) =&gt; d.kind === 'Service' &amp;&amp; want.every(([k, v]) =&gt; d.metadata.labels?.[k] === v));
  if (!want.length || !svc) return ['selector không khớp nhãn (metadata.labels) của Service nào'];
  if (svc.metadata.name !== 'api') return ['selector trỏ nhầm Service'];
  const port = sm.spec.endpoints?.[0]?.port;
  if (!svc.spec.ports.some((p) =&gt; p.name === port)) return [&#96;endpoints.port "&#36;{port}" không trùng tên cổng nào của Service&#96;];
  return [];
}

function rules() {
  const pr = docs.find((d) =&gt; d.kind === 'PrometheusRule');
  if (pr?.metadata.labels?.release !== 'mon') return ['PrometheusRule thiếu nhãn release=mon'];
  const ok = pr.spec.groups.flatMap((g) =&gt; g.rules)
    .some((r) =&gt; /^absent&#92;(up&#92;{[^}]*namespace="labflow-lab9"[^}]*&#92;}&#92;s*==&#92;s*1&#92;)$/.test(String(r.expr).trim()) &amp;&amp; /^[1-9]&#92;d*[sm]$/.test(r.for ?? ''));
  return ok ? [] : ['không có luật absent(up{...} == 1) kèm for'];
}

const checks = [
  ['G1  Ảnh nào cũng kéo được', all.filter(({ c }) =&gt; !read('images.yaml').known.includes(c.image)).map(({ n, c }) =&gt; &#96;&#36;{n}: không có ảnh &#36;{c.image}&#96;)],
  ['G2  Pod nào cũng xếp được node', schedule()],
  ['G3  Tên máy chủ tra được', [
    ...['api', 'worker'].filter((n) =&gt; !envOf(docs, main(n)).REDIS_HOST).map((n) =&gt; n + ': thiếu REDIS_HOST'),
    ...all.flatMap(({ n, c }) =&gt; Object.entries(envOf(docs, c))
      .filter(([k]) =&gt; k.endsWith('_HOST') &amp;&amp; k !== 'LISTEN_HOST')
      .filter(([, v]) =&gt; !dnsNames(docs).includes(v)).map(([k, v]) =&gt; &#96;&#36;{n}: &#36;{k}=&#36;{v} không phải Service nào&#96;)),
  ]],
  ['G4  api nghe đúng chỗ, readiness đúng', (() =&gt; {
    const c = main('api'); const e = envOf(docs, c); const p = c.readinessProbe?.httpGet; const bad = [];
    if ((e.LISTEN_HOST ?? '0.0.0.0') !== '0.0.0.0') bad.push('api chỉ nghe ' + e.LISTEN_HOST);
    if (p?.path !== '/readyz' || !c.ports?.some((x) =&gt; x.name === p.port || x.containerPort === p.port)) bad.push('readinessProbe thiếu hoặc sai đường/cổng');
    return bad;
  })()],
  ['G5  thumbnail đủ bộ nhớ cho bộ đệm', (() =&gt; {
    const c = main('thumbnail'); const need = Number(envOf(docs, c).BUFFER_MB);
    const req = mib(c.resources?.requests?.memory); const lim = mib(c.resources?.limits?.memory);
    if (!(need &gt;= 96)) return ['không được hạ BUFFER_MB dưới 96 (đề bài)'];
    if (!(lim &gt;= need + 64)) return [&#96;limit &#36;{lim}Mi &lt; bộ đệm &#36;{need} + 64 Mi cho runtime&#96;];
    return req &gt;= need &amp;&amp; req &lt;= lim ? [] : [&#96;request phải từ &#36;{need}Mi tới limit&#96;];
  })()],
  ['G6  Rào đĩa: limit và sizeLimit', [
    ...all.filter(({ c }) =&gt; !c.resources?.limits?.['ephemeral-storage']).map(({ n }) =&gt; n + ': thiếu limits.ephemeral-storage'),
    ...NAMES.flatMap((n) =&gt; (pod(n).volumes ?? []).filter((v) =&gt; v.emptyDir &amp;&amp; !v.emptyDir.sizeLimit).map((v) =&gt; &#96;&#36;{n}: emptyDir &#36;{v.name} thiếu sizeLimit&#96;)),
  ]],
  ['G7  Prometheus tìm thấy api', monitoring()],
  ['G8  Cảnh báo kêu khi mất tín hiệu', rules()],
  ['G9  Liveness có, và không hỏi phụ thuộc', [
    ...(main('api').livenessProbe?.httpGet?.path === '/healthz' ? [] : ['api: cần livenessProbe httpGet /healthz']),
    ...all.filter(({ c }) =&gt; c.livenessProbe?.httpGet?.path === '/readyz').map(({ n }) =&gt; n + ': liveness đang hỏi /readyz'),
  ]],
  ['G10 Runbook đủ bảy triệu chứng', checkRunbook(path.join(dir, 'runbook.json'))],
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong ' + path.basename(dir) + '/');
let score = 0;
for (const [title, errors] of checks) {
  console.log((errors.length ? 'HỎNG ' : 'ĐẠT  ') + title);
  for (const line of errors.slice(0, 2)) console.log('       ' + line);
  if (errors.length &gt; 2) console.log(&#96;       (còn &#36;{errors.length - 2} lỗi nữa)&#96;);
  if (!errors.length) score += 1;
}
console.log(&#96;ĐIỂM CỬA: &#36;{score}/10&#96;);</code></pre>
<p><code>chay/k8s-9-5-lab/thu-thap.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -u
NS="&#36;{1:-labflow-lab9}"
DIR="&#36;{2:-bang-chung-$(date +%Y%m%d-%H%M%S)}"
mkdir -p "$DIR"
save() { local file="$1"; shift; kubectl "$@" &gt; "$DIR/$file" 2&gt;&amp;1 || true; }

save 00-pods.txt -n "$NS" get pods -o wide
save 01-events.txt -n "$NS" events
save 02-nodes.txt describe nodes
for pod in $(kubectl -n "$NS" get pods -o name); do
  name="&#36;{pod#pod/}"
  save "$name.describe.txt" -n "$NS" describe pod "$name"
  save "$name.log" -n "$NS" logs "$name" --all-containers --tail=200
  save "$name.previous.log" -n "$NS" logs "$name" --previous --tail=200
done
echo "Da luu vao $DIR"</code></pre>
<p><code>chay/k8s-9-5-lab/04-thu-thap-gia.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { here } from './load.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lab9-'));
const fake = &#96;#!/bin/sh
echo "$*" &gt;&gt; "$CALLS"
case "$*" in *"get pods -o name"*) echo pod/vi-du-a ;; esac
&#96;;
try {
  fs.writeFileSync(path.join(tmp, 'kubectl'), fake, { mode: 0o755 });
  const calls = path.join(tmp, 'calls.txt');
  execFileSync('bash', [path.join(here, 'thu-thap.sh'), 'labflow-lab9', path.join(tmp, 'goi')],
    { env: { PATH: tmp + path.delimiter + process.env.PATH, CALLS: calls } });
  console.log('KUBECTL GIẢ: chỉ ghi lại script sẽ gọi gì, không có cụm nào');
  for (const line of fs.readFileSync(calls, 'utf8').trim().split('&#92;n')) console.log('  kubectl ' + line);
  console.log('Tệp được tạo: ' + fs.readdirSync(path.join(tmp, 'goi')).sort().join(' '));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}</code></pre>
<p><code>chay/k8s-9-5-lab/05-che-bi-mat.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';

const rules = [
  [/((?:PASSWORD|TOKEN|SECRET|API_KEY)[&#92;w-]*&#92;s*[:=]&#92;s*)&#92;S+/gi, '$1***'],
  [/(&#92;b[a-z+]+:&#92;/&#92;/[^&#92;s:&#92;/@]*:)[^&#92;s@&#92;/]+@/gi, '$1***@'],
  [/(Bearer&#92;s+)[&#92;w.~+&#92;/=-]+/gi, '$1***'],
];
export const redact = (text) =&gt; rules.reduce((t, [re, to]) =&gt; t.replace(re, to), text);

const dir = process.argv[2];
if (dir) {
  for (const file of fs.readdirSync(dir)) {
    const p = path.join(dir, file);
    fs.writeFileSync(p, redact(fs.readFileSync(p, 'utf8')));
  }
  console.log('Da che trong ' + dir + ' (van phai doc lai bang mat)');
} else {
  const samples = [
    'DB_PASSWORD:  mat-khau-gia-123',
    'DATABASE_URL=postgres://labflow:mat-khau-gia@postgres:5432/labflow',
    'Authorization: Bearer token-gia.abc.def',
    '{"user":"an","password":"mat-khau-gia"}',
  ];
  console.log('Dữ liệu GIẢ, trước -&gt; sau:');
  for (const s of samples) console.log('  ' + s + '&#92;n    -&gt; ' + redact(s));
}</code></pre>

<h3>5. Chạy thử từng bước (không cần cụm)</h3>
<p>Mọi khối kết quả dưới đây là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, kubectl v1.34.1 chỉ phía client, bản này đã hết hỗ trợ nên bạn dùng bản mới hơn). Không khối nào là output của một cụm Kubernetes.</p>
<p><strong>Bước 1:</strong> chắc rằng YAML đọc được.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/01-doc-yaml.mjs</code></pre>
<p>Máy soạn có cả thư mục <code>solution/</code> (tệp lời giải ở cuối bài). Bạn chưa chép nó thì chỉ thấy phần <code>starter</code>.</p>
<div class="out">starter: 12 tài liệu YAML đọc được
  app.yaml        ConfigMap/labflow-config
  app.yaml        Deployment/api
  app.yaml        Service/api
  app.yaml        Deployment/worker
  app.yaml        Deployment/thumbnail
  app.yaml        Deployment/report
  app.yaml        Deployment/web
  app.yaml        Deployment/redis
  app.yaml        Service/redis
  monitoring.yaml ServiceMonitor/labflow-lab9
  monitoring.yaml PrometheusRule/labflow-lab9
  namespace.yaml  Namespace/labflow-lab9
solution: 12 tài liệu YAML đọc được
  app.yaml        ConfigMap/labflow-config
  app.yaml        Deployment/api
  app.yaml        Service/api
  app.yaml        Deployment/worker
  app.yaml        Deployment/thumbnail
  app.yaml        Deployment/report
  app.yaml        Deployment/web
  app.yaml        Deployment/redis
  app.yaml        Service/redis
  monitoring.yaml ServiceMonitor/labflow-lab9
  monitoring.yaml PrometheusRule/labflow-lab9
  namespace.yaml  Namespace/labflow-lab9

kubectl create configmap ... --dry-run=client sinh ra:
  ConfigMap/labflow-code namespace=labflow-lab9 khoá data: server.mjs</div>
<p><strong>Bước 2:</strong> chạy chính mã app bằng biến môi trường lấy từ YAML. Đây là tiến trình thật, cổng thật trong dải 19901–19904, nhưng không có container, không có giới hạn bộ nhớ, và tên máy chủ được trả lời bởi bảng giả. Vai nào nghe <code>0.0.0.0</code> sẽ mở cổng trên mọi giao diện mạng của máy trong hơn một giây rồi đóng.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/02-chay-that.mjs starter</code></pre>
<div class="out">TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.

[api]
  log: {"level":"info","role":"api","msg":"listening","host":"127.0.0.1","port":19901}
  GET 127.0.0.1 /healthz -&gt; 200
  GET 127.0.0.1 /readyz -&gt; 200
  =&gt; SUY LUẬN (không đo): kubelet gọi vào IP của Pod, socket chỉ nghe 127.0.0.1 nên probe hỏng
  gửi SIGTERM -&gt; thoát mã 0

[worker]
  log: {"level":"fatal","role":"worker","msg":"khong tra duoc ten Redis","host":"redis.labflow.svc","code":"ENOTFOUND"}
  =&gt; tiến trình đã thoát, mã 1

[thumbnail]
  log: {"level":"info","role":"thumbnail","msg":"da cap bo dem","bufferMiB":96,"rssMiB":147}
  log: {"level":"info","role":"thumbnail","msg":"listening","host":"0.0.0.0","port":19903}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[report]
  log: {"level":"info","role":"report","msg":"listening","host":"0.0.0.0","port":19904}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[web] ảnh nginx:1.27-apline: không phải app Node của bài, bỏ qua

[redis] ảnh redis:7-alpine: không phải app Node của bài, bỏ qua</div>
<p>Đọc chậm bốn khối. <code>worker</code> chết thật với mã 1 và để lại một dòng log nói rõ lý do. <code>api</code> trông khoẻ hoàn toàn khi hỏi từ cùng máy. <code>thumbnail</code> trong lần chạy này dùng 147 MiB (RSS: bộ nhớ thật tiến trình đang chiếm) trên macOS; trong container Linux con số sẽ khác. Hãy tự so nó với limit trong YAML.</p>
<p><strong>Bước 3:</strong> chấm cửa.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/03-cham.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong starter/
HỎNG G1  Ảnh nào cũng kéo được
       web: không có ảnh nginx:1.27-apline
HỎNG G2  Pod nào cũng xếp được node
       report xin cpu 64, không node nào còn đủ
HỎNG G3  Tên máy chủ tra được
       worker: REDIS_HOST=redis.labflow.svc không phải Service nào
HỎNG G4  api nghe đúng chỗ, readiness đúng
       api chỉ nghe 127.0.0.1
HỎNG G5  thumbnail đủ bộ nhớ cho bộ đệm
       limit 64Mi &lt; bộ đệm 96 + 64 Mi cho runtime
HỎNG G6  Rào đĩa: limit và sizeLimit
       api: thiếu limits.ephemeral-storage
       worker: thiếu limits.ephemeral-storage
       (còn 5 lỗi nữa)
HỎNG G7  Prometheus tìm thấy api
       ServiceMonitor thiếu nhãn release=mon
HỎNG G8  Cảnh báo kêu khi mất tín hiệu
       PrometheusRule thiếu nhãn release=mon
HỎNG G9  Liveness có, và không hỏi phụ thuộc
       api: cần livenessProbe httpGet /healthz
HỎNG G10 Runbook đủ bảy triệu chứng
       Pending: chưa có mục
       ImagePullBackOff: chưa có mục
       (còn 9 lỗi nữa)
ĐIỂM CỬA: 0/10</div>
<p>Cửa chấm là <strong>mô phỏng</strong>. Nó giữ đúng các ý: scheduler tính theo request; ServiceMonitor chọn theo nhãn của Service và tên cổng; <code>absent(up == 1)</code> kêu khi không còn mục tiêu nào đo được. Nó không có scheduler, registry, DNS hay Prometheus thật.</p>
<p><strong>Bước 4:</strong> chép ra bản làm việc rồi sửa dần trong <code>myfix/</code>. Giữ <code>starter/</code> nguyên để so.</p>
<pre><code class="language-bash">cp -r chay/k8s-9-5-lab/starter chay/k8s-9-5-lab/myfix
node chay/k8s-9-5-lab/03-cham.mjs myfix</code></pre>

<h3>6. Trên cụm kind của bạn: thu bằng chứng, chẩn đoán, phá thử</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nạp đúng từng tệp YAML, đừng <code>apply -f</code> cả thư mục vì trong đó có <code>runbook.json</code> không phải manifest (tệp mô tả đối tượng).</p>
<p><strong>Trạm A — dựng hiện trường.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/starter/namespace.yaml
kubectl -n labflow-lab9 create configmap labflow-code --from-file=chay/k8s-9-5-lab/app/server.mjs
kubectl apply -f chay/k8s-9-5-lab/starter/app.yaml
kubectl -n labflow-lab9 get pods -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau vài phút và khi bấm Ctrl+C: <code>redis</code> READY 1/1; <code>web</code> ở ErrImagePull hoặc ImagePullBackOff; <code>report</code> Pending; <code>worker</code> và <code>thumbnail</code> khởi động lại nhiều lần (CrashLoopBackOff, hoặc OOMKilled ngay lúc bạn nhìn); hai Pod <code>api</code> Running nhưng READY 0/1. <strong>Đạt khi:</strong> bạn viết được một dòng “triệu chứng” cho từng Deployment trước khi đọc gì thêm.</p></div>
<p><strong>Trạm B — chụp hiện trường trước khi sửa.</strong> Sự kiện (events) mặc định chỉ được giữ khoảng một giờ, và Pod bị thay thì log mất theo. Script gom mọi thứ vào một thư mục. Trước đó, xem nó sẽ gọi gì bằng một <code>kubectl</code> giả:</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/04-thu-thap-gia.mjs</code></pre>
<div class="out">KUBECTL GIẢ: chỉ ghi lại script sẽ gọi gì, không có cụm nào
  kubectl -n labflow-lab9 get pods -o wide
  kubectl -n labflow-lab9 events
  kubectl describe nodes
  kubectl -n labflow-lab9 get pods -o name
  kubectl -n labflow-lab9 describe pod vi-du-a
  kubectl -n labflow-lab9 logs vi-du-a --all-containers --tail=200
  kubectl -n labflow-lab9 logs vi-du-a --previous --tail=200
Tệp được tạo: 00-pods.txt 01-events.txt 02-nodes.txt vi-du-a.describe.txt vi-du-a.log vi-du-a.previous.log</div>
<p>Gói bằng chứng có thể chứa bí mật: <code>describe</code> in giá trị biến môi trường ghi thẳng trong manifest, log có thể in chuỗi kết nối. Chạy bộ che trước khi gửi cho ai. Thử trên dữ liệu giả:</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/05-che-bi-mat.mjs</code></pre>
<div class="out">Dữ liệu GIẢ, trước -&gt; sau:
  DB_PASSWORD:  mat-khau-gia-123
    -&gt; DB_PASSWORD:  ***
  DATABASE_URL=postgres://labflow:mat-khau-gia@postgres:5432/labflow
    -&gt; DATABASE_URL=postgres://labflow:***@postgres:5432/labflow
  Authorization: Bearer token-gia.abc.def
    -&gt; Authorization: Bearer ***
  {"user":"an","password":"mat-khau-gia"}
    -&gt; {"user":"an","password":"mat-khau-gia"}</div>
<p>Nhìn dòng cuối: mật khẩu dạng JSON <strong>lọt qua</strong>. Bộ lọc bằng biểu thức chính quy chỉ bắt được dạng nó đã biết. Nó giảm rủi ro, không thay được việc đọc lại bằng mắt. Giờ làm trên cụm:</p>
<pre><code class="language-bash">bash chay/k8s-9-5-lab/thu-thap.sh labflow-lab9 tmp/goi-1
node chay/k8s-9-5-lab/05-che-bi-mat.mjs tmp/goi-1
ls tmp/goi-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi Pod có ba tệp: describe, log hiện tại, log lần trước. Pod chưa khởi động lại lần nào thì tệp <code>previous</code> chỉ chứa thông báo lỗi của kubectl, đó là bình thường. <strong>Đạt khi:</strong> bạn trả lời được từ tệp đã lưu, không gọi lại cụm: <code>thumbnail</code> có Reason và Exit Code gì, <code>report</code> có sự kiện gì.</p></div>
<p><strong>Trạm C — vào trong Pod <code>api</code>.</strong> Ảnh của nó là distroless (ảnh tối giản, không có shell), nên <code>kubectl exec … -- sh</code> không dùng được. Mang đồ nghề vào bằng container gỡ lỗi tạm:</p>
<pre><code class="language-bash">POD=$(kubectl -n labflow-lab9 get pods -l app=api -o jsonpath='{.items[0].metadata.name}')
kubectl -n labflow-lab9 get pod "$POD" -o jsonpath='{.status.podIP}'; echo
kubectl -n labflow-lab9 debug "$POD" -it --image=busybox:1.36 --target=api --profile=general -c soi1 -- sh</code></pre>
<p>Trong shell của container gỡ lỗi, thay <code>IP-CUA-POD</code> bằng địa chỉ vừa in:</p>
<pre><code class="language-bash">netstat -tln
wget -qO- -T 3 http://127.0.0.1:3000/readyz
wget -qO- -T 3 http://IP-CUA-POD:3000/readyz
exit</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>netstat</code> có một dòng LISTEN cổng 3000; hãy đọc kỹ cột Local Address. Hai lệnh <code>wget</code> cho hai kết quả khác nhau: một cái trả lời, một cái bị từ chối kết nối. <strong>Đạt khi:</strong> bạn giải thích được bằng một câu vì sao readinessProbe hỏng trong khi log của app nói “listening”.</p></div>
<p><strong>Trạm D — tên không tra được.</strong> <code>worker</code> chết trước khi bạn kịp chui vào, nên thử cái tên của nó bằng một Pod dùng một lần:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 run dns-thu --image=node:22-alpine --restart=Never --rm -i -- node -e "require('node:dns').lookup('redis.labflow.svc', (e, a) =&gt; console.log(e ? e.code : a))"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một mã lỗi phân giải tên, không phải địa chỉ IP (có thể phải đợi vài giây vì DNS thử nhiều tên ghép thêm đuôi). Đổi tên trong lệnh thành tên bạn cho là đúng và chạy lại. <strong>Đạt khi:</strong> lệnh in ra một địa chỉ IP, và bạn đối chiếu được nó với CLUSTER-IP trong <code>kubectl -n labflow-lab9 get service redis</code>.</p></div>
<p><strong>Trạm E — sửa và áp lại.</strong> Sửa trong <code>myfix/app.yaml</code>, mỗi lần một lỗi, rồi:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/myfix/app.yaml
kubectl -n labflow-lab9 rollout restart deployment/api
kubectl -n labflow-lab9 get pods</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi lần sửa phần <code>template</code> của một Deployment, cụm tạo Pod mới thay Pod cũ. <strong>Đạt khi:</strong> mọi Deployment READY đủ số, không còn Pod nào ở Pending, ImagePullBackOff hay CrashLoopBackOff, và RESTARTS không tăng thêm sau mười phút.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa ConfigMap, apply, rồi tưởng đã sửa.</strong> Biến môi trường được đọc lúc container khởi động. Đổi riêng ConfigMap không tạo Pod mới, nên Pod cũ giữ giá trị cũ (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>). Đó là lý do có lệnh <code>rollout restart</code>. Một bẫy anh em: thêm livenessProbe cho <code>api</code> <em>trước</em> khi sửa địa chỉ nghe thì kubelet sẽ giết container liên tục, và một lỗi “READY 0/1” đứng yên biến thành CrashLoopBackOff khó đọc hơn.</p></div>
<p><strong>Trạm F — phá thử đĩa tạm</strong> (làm sau khi đã đạt trạm E, và đã thêm <code>sizeLimit</code> cho <code>emptyDir</code> của <code>report</code>). <code>report</code> ghi mỗi 2 giây một tệp 1 MiB và tự dừng ở <code>MAX_MB</code>, nên phép thử có trần, không ăn hết đĩa máy bạn.</p>
<p>Làm theo ba lượt, <strong>mỗi lượt dán một khối</strong>. Đừng dán cả ba cùng lúc: <code>-w</code> (watch, theo dõi liên tục) không tự kết thúc, nó giữ cửa sổ cho tới khi bạn bấm Ctrl+C.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Phá và ngồi xem</span><span class="lz-d">Nâng trần lên 128 MiB, cao hơn sizeLimit 64Mi, rồi theo dõi Pod.</span></div><div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">Chụp bằng chứng</span><span class="lz-d">Thấy Evicted thì bấm Ctrl+C và đọc sự kiện cảnh báo.</span></div><div class="lz-step"><span class="lz-k">Lượt 3</span><span class="lz-t">Trả về và dọn</span><span class="lz-d">Chụp xong mới đặt lại 24 MiB và xoá Pod đã hỏng.</span></div></div>
<p><strong>Lượt 1</strong> — đặt 128 rồi theo dõi:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 set env deployment/report MAX_MB=128
kubectl -n labflow-lab9 get pods -l app=report -w</code></pre>
<p><strong>Lượt 2</strong> — chờ tới khi có một dòng ghi <code>Evicted</code>, bấm Ctrl+C, rồi chạy:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 events --types=Warning</code></pre>
<p><strong>Lượt 3</strong> — đã thấy và lưu lại sự kiện rồi mới trả về 24. Làm ngay, vì Pod thay thế vẫn mang giá trị 128 và có thể bị đuổi tiếp:</p>
<pre><code class="language-bash">kubectl -n labflow-lab9 set env deployment/report MAX_MB=24
kubectl -n labflow-lab9 delete pods --field-selector=status.phase=Failed</code></pre>
<p>Chờ khoảng mười phút mà không thấy <code>Evicted</code> thì bấm Ctrl+C, ghi lại điều đó, và vẫn chạy lượt 3.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> vài phút sau khi đặt 128, Pod <code>report</code> chuyển Evicted (bị đuổi), sự kiện nhắc tới <code>emptyDir</code> vượt giới hạn, và một Pod mới được tạo. Việc kubelet đo đĩa trong kind còn tuỳ máy (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">bài 9.4</a>). <strong>Đạt khi:</strong> bạn chụp được sự kiện, rồi sau lệnh đặt lại 24 không còn Pod nào bị đuổi thêm; hoặc bạn ghi rõ máy bạn không đo được.</p></div>
<p><strong>Trạm G — phá thử chuông</strong> (tuỳ chọn, cần bộ kube-prometheus-stack của <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">bài 9.2</a>, release <code>mon</code>):</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-9-5-lab/myfix/monitoring.yaml
kubectl -n monitoring port-forward svc/prometheus-operated 9090:9090
kubectl -n labflow-lab9 scale deployment/api --replicas=0
kubectl -n labflow-lab9 scale deployment/api --replicas=2</code></pre>
<p><code>port-forward</code> giữ cửa sổ, nên gõ hai lệnh <code>scale</code> ở cửa sổ khác, và chỉ gõ lệnh cuối sau khi đã thấy cảnh báo.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ở <code>http://localhost:9090/targets</code> có hai mục tiêu của <code>api</code> trạng thái UP; sau khi scale về 0, ở <code>/alerts</code> cảnh báo <code>LabFlowApiMat</code> sang Pending rồi Firing sau hơn 2 phút. <strong>Đạt khi:</strong> bạn thấy nó Firing, rồi tự tắt sau khi trả về 2 bản.</p></div>
<p><strong>Dọn dẹp.</strong></p>
<pre><code class="language-bash">kubectl delete namespace labflow-lab9
kubectl -n monitoring delete servicemonitor,prometheusrule labflow-lab9</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> namespace biến mất cùng mọi Pod. Lệnh thứ hai chỉ cần khi đã làm trạm G. <strong>Đạt khi:</strong> <code>kubectl get ns</code> không còn <code>labflow-lab9</code>.</p></div>

<h3>7. Gợi ý theo ba bậc</h3>
<p>Tự làm trước. Kẹt thì đọc bậc 1, vẫn kẹt mới xuống bậc dưới.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Với mỗi Deployment hỏi theo thứ tự: Pod đã được gán node chưa? Ảnh đã về chưa? Container đã chạy lần nào chưa? Nó chết hay chỉ chưa Ready? Với lỗi im lặng, đổi câu hỏi: “nếu chuyện xấu xảy ra đêm nay, cái gì chặn, cái gì báo?”</p>
<p><strong>Bậc 2 — chỗ tìm bằng chứng.</strong></p>
<table><thead><tr><th>Triệu chứng</th><th>Đọc gì trước</th><th>Câu phải trả lời</th></tr></thead><tbody>
<tr><td>Pending</td><td>Events: FailedScheduling</td><td>Thiếu tài nguyên gì, xin bao nhiêu?</td></tr>
<tr><td>ImagePullBackOff</td><td>Events: dòng Failed</td><td>Tên ảnh sai ở ký tự nào?</td></tr>
<tr><td>CrashLoopBackOff, Exit Code 1</td><td><code>logs --previous</code></td><td>App tự nói thiếu gì?</td></tr>
<tr><td>OOMKilled, 137</td><td>Last State và limit</td><td>App cần bao nhiêu so với limit?</td></tr>
<tr><td>Running, READY 0/1</td><td>Events: Unhealthy, rồi <code>netstat</code></td><td>Socket nghe ở địa chỉ nào?</td></tr>
<tr><td>Prometheus không có số</td><td>Bốn mắt xích ở 9.2</td><td>Đứt ở mắt nào đầu tiên?</td></tr>
</tbody></table>
<p><strong>Bậc 3 — gần lời giải.</strong> Có mười chỗ phải đụng: một tên tag; một request CPU; một tên máy chủ thiếu đúng namespace; một địa chỉ nghe trong ConfigMap; một cặp request/limit bộ nhớ; <code>ephemeral-storage</code> cho cả sáu container và một <code>sizeLimit</code>; ServiceMonitor đứt <em>ba</em> mắt xích (một ở nhãn của chính nó, một ở nhãn của Service, một ở tên cổng); PrometheusRule thiếu nhãn và dùng biểu thức không kêu khi mất hết mục tiêu; một livenessProbe còn thiếu; và runbook thiếu sáu mục, mục thứ bảy thì viết sai.</p>

<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng nộp</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Cửa kiểm G1–G10</td><td>Output <code>03-cham.mjs myfix</code>, mỗi dòng ĐẠT 0,4 điểm</td><td>4</td></tr>
<tr><td>Năm triệu chứng trên cụm</td><td>Mỗi Deployment hỏng: triệu chứng, bằng chứng, nguyên nhân, thay đổi (0,5 mỗi cái)</td><td>2,5</td></tr>
<tr><td>Container gỡ lỗi</td><td>Kết quả <code>netstat</code> và hai <code>wget</code>, kèm một câu giải thích</td><td>1</td></tr>
<tr><td>Phá thử</td><td>Trạm F hoặc G: sự kiện hoặc cảnh báo, và cách trả về bình thường</td><td>1</td></tr>
<tr><td>Phiếu sự cố</td><td><code>docs/lab-9.md</code>: dòng thời gian, nguyên nhân, cách chặn tái phát, không đổ lỗi cho người</td><td>1</td></tr>
<tr><td>Giữ bí mật</td><td>Gói bằng chứng đã che, đã đọc lại, không đưa lên Git</td><td>0,5</td></tr>
</tbody></table>
<p>Chưa dựng được cụm: tối đa 5 điểm (cửa kiểm và phiếu sự cố viết từ output trạm 1). Ghi rõ “chưa kiểm trên cụm”.</p>
<div class="callout warn"><p><strong>10/10 KHÔNG phủ gì:</strong> ảnh có thật trên registry hay không (máy chấm chỉ so với danh sách viết tay); taint, Pod hệ thống và tài nguyên đã bị chiếm trên node thật; tên máy chủ nằm trong biến không kết thúc bằng <code>_HOST</code> (ví dụ chuỗi <code>DATABASE_URL</code>); container thứ hai trở đi chỉ được xét ở G1, G2, G3, G6, G9; biểu thức PromQL có đúng cú pháp với Prometheus không; chữ trong runbook có đúng hay vô nghĩa. Máy chấm cũng không biết app có phục vụ đúng hay không.</p></div>

<h3>🛠 Mốc dự án 9 — runbook gỡ lỗi cho đề tài của bạn</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">bài mở đầu</a> của dự án “LabFlow lên Kubernetes”.</p>
<table><thead><tr><th>Đề tài</th><th>Sự cố phải diễn tập</th><th>Câu hỏi khó phải trả lời trong runbook</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Worker gửi thông báo CrashLoopBackOff</td><td>Thông báo tồn trong hàng đợi bao lâu thì phải báo người dùng?</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td>CronJob nhắc hẹn không chạy</td><td>Cảnh báo nào phát hiện một việc <em>không</em> xảy ra?</td></tr>
<tr><td>ShopFlow</td><td>Dịch vụ thanh toán READY 0/1 giữa đợt giảm giá</td><td>Quay lui trước hay điều tra trước? Ai quyết?</td></tr>
<tr><td>LMS mini</td><td>Pod chấm bài bị OOMKilled vì bài nộp lớn</td><td>Tăng limit hay chặn đầu vào?</td></tr>
<tr><td>IoT</td><td>Đĩa tạm đầy vì dữ liệu cảm biến dồn lại</td><td>Dữ liệu nào được phép mất khi Pod bị đuổi?</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một lỗi kêu to và một lỗi im lặng</td><td>Tự đặt một câu và trả lời</td></tr>
</tbody></table>
<p><strong>Đầu ra nộp được:</strong> <code>ops/runbook.json</code> đủ bảy triệu chứng (cùng khuôn với tệp của lab, lệnh sửa theo namespace của bạn); <code>ops/thu-thap.sh</code>; <code>docs/mile-9.md</code> gồm một lần diễn tập: bạn phá gì, thấy gì đầu tiên, mất bao lâu để tìm ra (bấm giờ thật), và một thay đổi để lần sau nhanh hơn.</p>
<pre><code class="language-bash">node chay/k8s-9-5-lab/runbook.mjs ops/runbook.json</code></pre>
<p>Với tệp của lab, đây là kết quả trước và sau:</p>
<div class="out">Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)
  - Pending: chưa có mục
  - ImagePullBackOff: chưa có mục
  - CrashLoopBackOff: "delete" không phải lệnh thu bằng chứng
  - CrashLoopBackOff: thiếu lệnh có "--previous"
  - CrashLoopBackOff: ô mitigate còn trống
  - CrashLoopBackOff: ô verify còn trống
  - CrashLoopBackOff: ô escalate còn trống
  - OOMKilled: chưa có mục
  - NotReady: chưa có mục
  - Evicted: chưa có mục
  - NoMetrics: chưa có mục
CHƯA ĐẠT: 11 lỗi</div>
<div class="out">Kiểm runbook (luật của bài, không đánh giá được nội dung câu chữ)
ĐẠT</div>
<p><strong>Đạt khi:</strong> trình kiểm in <code>ĐẠT</code>; một bạn trong nhóm chưa làm lab đi theo đúng một mục runbook và tìm ra lỗi bạn đã cài mà không hỏi bạn. Chưa có cụm thì diễn tập bằng <code>02-chay-that.mjs</code> và ghi rõ.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Nhờ một bạn cài thêm một lỗi vào <code>app.yaml</code> mà bạn không được xem; bấm giờ tìm ra nó chỉ bằng runbook.</li>
<li>Thêm vào <code>05-che-bi-mat.mjs</code> một luật bắt được mật khẩu dạng JSON, và một dòng dữ liệu thử chứng minh nó bắt được.</li>
<li>Thêm G11 vào <code>03-cham.mjs</code>: cảnh báo khi container khởi động lại nhiều lần trong 15 phút.</li>
<li>Diễn tập hết IP theo bài 9.4 trên một cụm kind riêng có dải địa chỉ nhỏ.</li>
</ul>

<h3>9. cuongthai.com làm việc này thế nào, và khi nào không cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, chưa dùng Kubernetes. Phần lớn tinh thần lab này dùng được ngay: <code>docker compose ps</code>, <code>docker compose logs</code>, <code>docker inspect</code> để xem mã thoát; một script gom bằng chứng; một tờ runbook trong Git. Đối chiếu với chuyện thật:</p>
<table><thead><tr><th>Chuyện thật</th><th>Kỹ năng của lab giúp gì</th><th>Điều Kubernetes KHÔNG tự làm</th></tr></thead><tbody>
<tr><td>18/08/2026: ảnh dựng nhầm Dockerfile, backend khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Đọc mã thoát và log lần trước; runbook ghi “vừa deploy thì quay lui”</td><td>Không sửa được ảnh hỏng. Rollout có readiness chỉ giữ bản cũ còn phục vụ</td></tr>
<tr><td>18/08/2026: deploy chết vì <code>no space left on device</code></td><td>Rào đĩa theo Pod và cảnh báo đĩa của node</td><td><code>sizeLimit</code> không dọn cache build ngoài cụm</td></tr>
<tr><td>02/07/2026: bản build cũ không gắn route, trả 404</td><td>Smoke-test (gọi thử các route chính sau deploy) vẫn cần</td><td>Pod vẫn Ready: probe <code>/healthz</code> không biết route nào thiếu</td></tr>
</tbody></table>
<p>Khi nào chưa đáng: một người, một VPS, vài container thì Compose, xoay vòng log, một phép kiểm từ bên ngoài và một runbook một trang là đủ. Container gỡ lỗi tạm, ServiceMonitor và eviction chỉ có nghĩa khi đã ở trên cụm.</p>
<p><strong>“Nếu… thì sao?”</strong> Nếu nhiều thứ hỏng cùng lúc ngay sau một lần deploy thì đừng sửa từng lỗi trên production: quay lui cả bản (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>, hoặc revert trong Git nếu dùng <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps</a>), rồi điều tra ở môi trường thử. Lab cho bạn sửa tại chỗ vì đây là chỗ tập.</p>
<p><strong>Góc kẻ xấu.</strong> Người giả làm đồng nghiệp xin “gửi mình nguyên gói log để xem giúp”: gói đó có thể chứa chuỗi kết nối và token. Người có quyền thêm container gỡ lỗi có thể đọc biến môi trường và tệp của app. Phòng: chỉ gửi qua kênh của công ty sau khi che; cấp quyền gỡ lỗi có thời hạn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">9.3</a>); lộ rồi thì đổi (rotate) bí mật.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Runbook nằm trong Git, được review như mã; mỗi cảnh báo trỏ tới đúng một mục. Cách chọn cảnh báo nào được đánh thức người: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. Quy trình trực sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response</a> (đang soạn).</li>
<li>Dev thường chỉ đọc production. Sửa bằng pull request, CI hoặc công cụ GitOps áp lên cụm; sửa tay lúc khẩn cấp phải được ghi lại và đưa về Git.</li>
<li>Log, sự kiện và chỉ số được đẩy ra kho tập trung, để sáng hôm sau vẫn còn bằng chứng.</li>
<li>Diễn tập định kỳ trên môi trường thử: cố ý làm hỏng, xem chuông có reo tới tay người không.</li>
<li>Muốn đọc sự cố thật của người khác để làm đề diễn tập: danh mục k8s.af ở cuối bài.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/fresher)</strong> “Sau khi deploy, Pod Running mà READY 0/1. Bạn làm gì?” Mẫu: xem Events của Pod tìm Unhealthy, đối chiếu đường dẫn và cổng của readinessProbe với app, xem app nghe ở địa chỉ nào. Đào sâu: “Vì sao Service không gửi khách vào?” (Pod chưa Ready bị loại khỏi địa chỉ phục vụ). Lỗi hay gặp: gọi nó là Pod chết và đi tăng bộ nhớ.</li>
<li><strong>(Intern/fresher)</strong> “Image không có shell thì soi bằng gì?” Mẫu: <code>kubectl debug</code> thêm container tạm, có <code>--target</code> để thấy tiến trình app. Đào sâu: “Nó khác exec chỗ nào?” (exec chạy tệp có sẵn trong container đích). Lỗi hay gặp: đề xuất đổi sang ảnh đầy đủ rồi deploy lại, làm mất hiện trường.</li>
<li><strong>(1–2 năm)</strong> “Mọi dashboard xanh nhưng người dùng báo lỗi.” Mẫu: kiểm mục tiêu quét còn không, luật có được nạp không, có đo đúng triệu chứng người dùng thấy không, và có phép kiểm từ bên ngoài không. Đào sâu: “Vì sao <code>up == 0</code> không kêu khi scale về 0?” (không còn chuỗi nào để bằng 0). Lỗi hay gặp: tin “không cảnh báo là ổn”.</li>
<li><strong>(3+ năm)</strong> “Kể cách bạn chạy một sự cố có nhiều lỗi chồng nhau.” Mẫu: chốt người chỉ huy, giảm hại trước (quay lui), chụp bằng chứng, mỗi lần đổi một thứ, ghi dòng thời gian, viết postmortem không đổ lỗi. Đào sâu: “Khi nào bạn không quay lui?” (thay đổi không đảo được, ví dụ đã đổi lược đồ dữ liệu). Lỗi hay gặp: kể một chuỗi lệnh mà không nói tới người dùng và việc thông báo.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<table><thead><tr><th>Triệu chứng hoặc lỗ hổng</th><th>Bằng chứng</th><th>Nguyên nhân</th><th>Sửa</th></tr></thead><tbody>
<tr><td><code>web</code> ImagePullBackOff</td><td>Events: không tìm thấy ảnh</td><td>Tag gõ sai: <code>apline</code></td><td><code>nginx:1.27-alpine</code></td></tr>
<tr><td><code>report</code> Pending</td><td>FailedScheduling: thiếu CPU</td><td>Request <code>cpu: "64"</code></td><td><code>100m</code></td></tr>
<tr><td><code>worker</code> CrashLoopBackOff</td><td>Log: không tra được tên, ENOTFOUND</td><td><code>redis.labflow.svc</code> trỏ vào namespace <code>labflow</code></td><td><code>redis</code></td></tr>
<tr><td><code>thumbnail</code> OOMKilled</td><td>Exit 137, limit 64Mi</td><td>Bộ đệm 96 MiB lớn hơn limit</td><td>request 160Mi, limit 256Mi</td></tr>
<tr><td><code>api</code> READY 0/1</td><td><code>netstat</code> trong container tạm</td><td>Chỉ nghe <code>127.0.0.1</code></td><td><code>0.0.0.0</code>, rồi restart</td></tr>
<tr><td>Đĩa không có rào</td><td>Chỉ đọc YAML mới thấy</td><td>Thiếu limit và sizeLimit</td><td>Thêm cả hai</td></tr>
<tr><td>Prometheus mù</td><td>Trang Targets trống</td><td>Thiếu <code>release: mon</code>; Service không có nhãn; cổng <code>metrics</code> không tồn tại</td><td>Sửa cả ba</td></tr>
<tr><td>Chuông câm</td><td>Trang Rules không có luật</td><td>Thiếu nhãn; <code>up == 0</code> im khi hết mục tiêu</td><td><code>absent(up{…} == 1)</code>, <code>for: 2m</code></td></tr>
<tr><td>Không liveness</td><td>Chỉ đọc YAML mới thấy</td><td>Tiến trình treo thì không ai bật lại</td><td>liveness hỏi <code>/healthz</code></td></tr>
</tbody></table>
<p>Chép vào thư mục <code>chay/k8s-9-5-lab/solution/</code> (tệp <code>namespace.yaml</code> giống hệt bản khởi đầu).</p>
<p><code>chay/k8s-9-5-lab/solution/app.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata: { name: labflow-config, namespace: labflow-lab9 }
data:
  REDIS_HOST: redis
  LISTEN_HOST: "0.0.0.0"
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab9 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: gcr.io/distroless/nodejs22-debian13:nonroot
          args: ["/app/server.mjs"]
          env: [{ name: ROLE, value: api }]
          envFrom: [{ configMapRef: { name: labflow-config } }]
          ports: [{ name: http, containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /readyz, port: http } }
          livenessProbe: { httpGet: { path: /healthz, port: http } }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: v1
kind: Service
metadata: { name: api, namespace: labflow-lab9, labels: { app: api } }
spec:
  selector: { app: api }
  ports: [{ name: http, port: 80, targetPort: http }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers:
        - name: worker
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: worker }
            - { name: REDIS_HOST, value: redis }
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: thumbnail, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: thumbnail } }
  template:
    metadata: { labels: { app: thumbnail } }
    spec:
      containers:
        - name: thumbnail
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: thumbnail }
            - { name: BUFFER_MB, value: "96" }
          resources:
            requests: { cpu: 50m, memory: 160Mi }
            limits: { memory: 256Mi, ephemeral-storage: 128Mi }
          volumeMounts: [{ name: code, mountPath: /app }]
      volumes: [{ name: code, configMap: { name: labflow-code } }]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: report, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: report } }
  template:
    metadata: { labels: { app: report } }
    spec:
      containers:
        - name: report
          image: node:22-alpine
          command: ["node", "/app/server.mjs"]
          env:
            - { name: ROLE, value: report }
            - { name: MAX_MB, value: "24" }
          resources:
            requests: { cpu: 100m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
          volumeMounts:
            - { name: code, mountPath: /app }
            - { name: out, mountPath: /out }
      volumes:
        - { name: code, configMap: { name: labflow-code } }
        - { name: out, emptyDir: { sizeLimit: 64Mi } }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 20m, memory: 32Mi }
            limits: { memory: 64Mi, ephemeral-storage: 128Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          ports: [{ containerPort: 6379 }]
          resources:
            requests: { cpu: 50m, memory: 64Mi }
            limits: { memory: 128Mi, ephemeral-storage: 128Mi }
---
apiVersion: v1
kind: Service
metadata: { name: redis, namespace: labflow-lab9 }
spec:
  selector: { app: redis }
  ports: [{ port: 6379 }]</code></pre>
<p><code>chay/k8s-9-5-lab/solution/monitoring.yaml</code></p>
<pre><code class="language-yaml">apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: labflow-lab9
  namespace: monitoring
  labels: { release: mon }
spec:
  namespaceSelector: { matchNames: [labflow-lab9] }
  selector: { matchLabels: { app: api } }
  endpoints:
    - { port: http, path: /metrics, interval: 30s }
---
apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: labflow-lab9
  namespace: monitoring
  labels: { release: mon }
spec:
  groups:
    - name: labflow-lab9.rules
      rules:
        - alert: LabFlowApiMat
          expr: absent(up{namespace="labflow-lab9",job="api"} == 1)
          for: 2m
          labels: { severity: critical }</code></pre>
<p><code>chay/k8s-9-5-lab/solution/runbook.json</code></p>
<pre><code class="language-json">{
 "entries": [
  {
   "symptom": "Pending",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl describe nodes"
   ],
   "mitigate": "Hạ request cho đúng số đo, hoặc thêm node",
   "verify": "Pod được gán node, READY đủ",
   "escalate": "Người quản cụm, kèm dòng FailedScheduling"
  },
  {
   "symptom": "ImagePullBackOff",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;"
   ],
   "mitigate": "Sửa tên/tag trong Git; vừa deploy thì quay lui",
   "verify": "Pod mới Running, hết sự kiện Failed",
   "escalate": "Người giữ registry, kèm tên ảnh đầy đủ"
  },
  {
   "symptom": "CrashLoopBackOff",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt; --previous",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;"
   ],
   "mitigate": "Vừa deploy thì rollout undo hoặc revert trong Git",
   "verify": "RESTARTS ngừng tăng trong 10 phút",
   "escalate": "Người trực backend, kèm Exit Code và log lần trước"
  },
  {
   "symptom": "OOMKilled",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt; --previous"
   ],
   "mitigate": "Đo bộ nhớ rồi sửa request/limit trong Git",
   "verify": "Không còn Last State OOMKilled sau khi chạy tải",
   "escalate": "Người viết dịch vụ, kèm số đo bộ nhớ"
  },
  {
   "symptom": "NotReady",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 logs &lt;pod&gt;",
    "kubectl -n labflow-lab9 debug &lt;pod&gt; -it --image=busybox:1.36 --target=api --profile=general -- sh"
   ],
   "mitigate": "Giữ bản cũ phục vụ; sửa cấu hình trong Git rồi rollout restart",
   "verify": "READY đủ và EndpointSlice có địa chỉ",
   "escalate": "Người trực backend, kèm kết quả netstat trong container gỡ lỗi"
  },
  {
   "symptom": "Evicted",
   "collect": [
    "kubectl -n labflow-lab9 describe pod &lt;pod&gt;",
    "kubectl -n labflow-lab9 events --for pod/&lt;pod&gt;",
    "kubectl describe node &lt;node&gt;"
   ],
   "diagnose": "Đọc thông báo Evicted của Pod trước. Vượt sizeLimit hoặc ephemeral limit: thông báo đó nói rõ, không phải do đĩa node đầy. Node thiếu đĩa: lúc đó mới xem DiskPressure của node",
   "mitigate": "Đặt sizeLimit và ephemeral-storage; chuyển tệp lớn ra ngoài Pod",
   "verify": "Pod mới không bị đuổi lại; nếu lý do là node pressure thì DiskPressure đã hết",
   "escalate": "Người quản cụm nếu DiskPressure còn"
  },
  {
   "symptom": "NoMetrics",
   "collect": [
    "kubectl -n labflow-lab9 get service api --show-labels",
    "kubectl -n monitoring get servicemonitor labflow-lab9 -o yaml",
    "kubectl -n monitoring get prometheusrule labflow-lab9 -o yaml"
   ],
   "mitigate": "Sửa nhãn và tên cổng trong Git",
   "verify": "Trang Targets có hai target UP",
   "escalate": "Đội nền tảng giữ Prometheus"
  }
 ]
}</code></pre>
<p>Mục <code>Evicted</code> phải tách hai trường hợp, vì cùng một chữ Evicted nhưng chỗ phải sửa khác nhau. Đọc thông báo (Message) trong <code>describe pod</code> và sự kiện trước, rồi mới quyết định có cần nhìn node không:</p>
<table><thead><tr><th>Trường hợp</th><th>Đọc ở đâu</th><th>Xác nhận đã ổn</th></tr></thead><tbody>
<tr><td>Pod tự vượt rào: <code>emptyDir</code> quá <code>sizeLimit</code>, hoặc dùng quá limit <code>ephemeral-storage</code> (ca ở trạm F là <code>sizeLimit</code>)</td><td>Thông báo Evicted của Pod, nó nhắc tới giới hạn bị vượt. Đĩa node có thể vẫn còn nhiều chỗ</td><td>Pod mới không bị đuổi lại</td></tr>
<tr><td>Node thiếu đĩa (node pressure: node chịu áp lực tài nguyên)</td><td>Thông báo của Pod nói node thiếu tài nguyên; lúc này mới xem <code>DiskPressure</code> trong <code>describe node</code></td><td>Pod mới không bị đuổi lại và <code>DiskPressure</code> đã hết</td></tr>
</tbody></table>
<pre><code class="language-bash">node chay/k8s-9-5-lab/03-cham.mjs solution
node chay/k8s-9-5-lab/02-chay-that.mjs solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cửa chấm G1–G10 đọc YAML trong solution/
ĐẠT  G1  Ảnh nào cũng kéo được
ĐẠT  G2  Pod nào cũng xếp được node
ĐẠT  G3  Tên máy chủ tra được
ĐẠT  G4  api nghe đúng chỗ, readiness đúng
ĐẠT  G5  thumbnail đủ bộ nhớ cho bộ đệm
ĐẠT  G6  Rào đĩa: limit và sizeLimit
ĐẠT  G7  Prometheus tìm thấy api
ĐẠT  G8  Cảnh báo kêu khi mất tín hiệu
ĐẠT  G9  Liveness có, và không hỏi phụ thuộc
ĐẠT  G10 Runbook đủ bảy triệu chứng
ĐIỂM CỬA: 10/10</div>
<div class="out">TIẾN TRÌNH THẬT trên máy này (không phải Pod). DNS của cụm được giả theo Service trong YAML.

[api]
  log: {"level":"info","role":"api","msg":"listening","host":"0.0.0.0","port":19901}
  GET 127.0.0.1 /healthz -&gt; 200
  GET 127.0.0.1 /readyz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[worker]
  log: {"level":"info","role":"worker","msg":"listening","host":"0.0.0.0","port":19902}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[thumbnail]
  log: {"level":"info","role":"thumbnail","msg":"da cap bo dem","bufferMiB":96,"rssMiB":147}
  log: {"level":"info","role":"thumbnail","msg":"listening","host":"0.0.0.0","port":19903}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[report]
  log: {"level":"info","role":"report","msg":"listening","host":"0.0.0.0","port":19904}
  GET 127.0.0.1 /healthz -&gt; 200
  gửi SIGTERM -&gt; thoát mã 0

[web] ảnh nginx:1.27-alpine: không phải app Node của bài, bỏ qua

[redis] ảnh redis:7-alpine: không phải app Node của bài, bỏ qua</div>
<p>Con số limit 256Mi là lựa chọn có dư cho bài tập. Với dịch vụ thật, đo mức dùng dưới tải trong container rồi mới chọn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">6.2</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-chay-that.mjs starter</code>. Trước khi đọc output, đoán xem vai nào thoát, vai nào còn chạy.</li>
<li>Chép <code>starter</code> sang một thư mục <strong>mới</strong> tên <code>thuchanh</code> (<code>myfix</code> đã có bài sửa của bạn, đừng dùng lại): <code>cp -r chay/k8s-9-5-lab/starter chay/k8s-9-5-lab/thuchanh</code>. Chỉ sửa tag của <code>web</code> trong <code>thuchanh/app.yaml</code>, chạy <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code>.</li>
<li>Sửa tiếp <code>LISTEN_HOST</code> thành <code>0.0.0.0</code> trong <code>thuchanh/app.yaml</code>, chạy <code>node chay/k8s-9-5-lab/02-chay-that.mjs thuchanh</code> và <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code>.</li>
<li>Chỉ thêm <code>labels: { release: mon }</code> vào <code>metadata</code> của ServiceMonitor trong <code>thuchanh/monitoring.yaml</code>, chạy <code>node chay/k8s-9-5-lab/03-cham.mjs thuchanh</code> và đọc thông báo mới của G7.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>ĐIỂM CỬA: 1/10</code>; bước 3 in <code>2/10</code> và khối <code>api</code> không còn dòng SUY LUẬN; bước 4 thông báo G7 đổi từ “thiếu nhãn release” sang “selector không khớp nhãn”.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">runbook (sổ tay xử lý)</span><span class="v">Các bước ghi sẵn cho một loại sự cố: thu gì, giảm hại thế nào, báo ai.</span></div><div class="kv"><span class="k">triage (phân loại ban đầu)</span><span class="v">Xem nhanh để biết lỗi thuộc nhóm nào và cái nào phải làm trước.</span></div><div class="kv"><span class="k">readinessProbe (kiểm sẵn sàng)</span><span class="v">Hỏng thì Pod không nhận khách, nhưng không bị khởi động lại.</span></div><div class="kv"><span class="k">ephemeral container (container tạm)</span><span class="v">Container thêm vào Pod đang chạy để gỡ lỗi.</span></div><div class="kv"><span class="k">eviction (đuổi Pod)</span><span class="v">kubelet chấm dứt Pod vì vượt hoặc cạn tài nguyên.</span></div><div class="kv"><span class="k">silent failure (lỗi im lặng)</span><span class="v">Cấu hình hợp lệ nhưng không làm việc, và không ai báo.</span></div><div class="kv"><span class="k">postmortem (báo cáo sau sự cố)</span><span class="v">Ghi chuyện gì xảy ra, vì sao, chặn tái phát thế nào; không đổ lỗi.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chụp bằng chứng trước, sửa sau; sự kiện và log không sống mãi.</li>
<li>Đi theo triệu chứng: chưa có node, chưa có ảnh, chạy rồi chết, hay chạy mà chưa Ready.</li>
<li>Log nói “listening” không có nghĩa là ai cũng gọi được; vào trong Pod mà kiểm địa chỉ nghe.</li>
<li>Lỗi im lặng (rào đĩa, nhãn giám sát, cảnh báo) chỉ lộ khi bạn chủ động đọc và phá thử.</li>
<li>Gói bằng chứng là dữ liệu nhạy cảm: che, đọc lại, không đưa lên Git.</li>
<li>Runbook tốt là runbook người khác làm theo được lúc bạn đang ngủ.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Debug Pods</span><span class="lc-sub">Trang chính thức về Pod Pending, Waiting và chạy rồi hỏng. Đọc khi lập cây chẩn đoán của riêng bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Debug Running Pods</span><span class="lc-sub">logs, exec, container gỡ lỗi tạm, bản sao Pod và gỡ lỗi node.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục bài kể sự cố thật, dùng làm đề diễn tập cho nhóm.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "k8s-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống gỡ lỗi: ImagePullBackOff và CrashLoopBackOff, ServiceMonitor và cảnh báo, container gỡ lỗi tạm, hết địa chỉ IP, đuổi Pod vì đầy đĩa và DNS chậm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Chapter 9 Quiz</span>
<h2>Good debugging means naming the stuck stage and the evidence before touching anything</h2>
<p class="lead">Eight situations on Pods that will not start, logs and metrics, temporary debug containers and classic incidents, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1 — EKS, GKE, AKS</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>at which stage is it stuck</em>, <em>which component wrote the evidence</em> (scheduler, kubelet, Prometheus), and <em>what would change if the proposed fix were applied</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can tell apart Pending, ImagePullBackOff and CrashLoopBackOff, and say what to read for each.</li>
<li>I can read Last State, the exit code and the events together before naming a cause.</li>
<li>I can follow the chain from Prometheus to a Pod and find the broken link when there is no target.</li>
<li>I can say whether an alert still fires when the signal itself disappears.</li>
<li>I can choose between a temporary container, a copy of the Pod and a node debug Pod, and name the risk of each.</li>
<li>I can recognise IP exhaustion, a full node disk and slow DNS from their symptoms.</li>
</ul>

<h3>Chapter 9 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 9.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Pending, CrashLoopBackOff, ImagePullBackOff</a></span><span class="lz-d">The decision tree: node, image, configuration, running, ready. Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 9.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Logs and metrics</a></span><span class="lz-d">Get evidence out of the Pod; ServiceMonitor and alerts. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 9.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">Ephemeral debug containers</a></span><span class="lz-d">Look inside without rebuilding; who may do it. Question 5.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 9.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">Classic incidents</a></span><span class="lz-d">Out of IP addresses, full disk, slow DNS. Questions 6–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 9.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-5-lab">Lab 9 and project milestone 9</a></span><span class="lz-d">Loud and silent faults together, then write the runbook.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server and etcd</span><span class="lz-v">Accept and store valid objects (etcd is the cluster state store), even ones that match nothing.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Picks a node by what Pods request. When none passes, the Pod stays Pending.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet and container runtime</span><span class="lz-v">Pull images, start containers, run probes, restart with back-off, measure the disk and evict.</span></div>
<div class="lz-layer"><span class="lz-k">Network plugin, CoreDNS, kube-proxy</span><span class="lz-v">Give Pods addresses, answer names and carry Service traffic.</span></div>
<div class="lz-layer"><span class="lz-k">Monitoring (installed by you)</span><span class="lz-v">Prometheus only sees what it was told to scrape; silence is not proof of health.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — the most common mistake: fixing the status name instead of the cause.</strong> A status word such as CrashLoopBackOff or ContainerCreating only says where things stopped. Raising memory, raising maxPods (the Pod-count ceiling of a node) or deleting the Pod before reading the evidence often changes nothing and can destroy the logs of the previous run. Capture first, then change one thing.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server). On 18/08/2026 a backend image built from the wrong Dockerfile restarted endlessly and the API returned 502 for about seven minutes. Kubernetes would not make that image work; a rollout with a readiness probe (the “ready for traffic?” check) could keep the old Pods serving while the new ones fail. On one VPS the same habits are enough: container status and exit code, logs, a smoke test (a few key requests after deploy), disk alerts. Move to a cluster when several machines and teams make doing this by hand too slow.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Images</span><span class="lc-sub">Review image pull errors and private registry Secrets (question 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Review phases, probes and restart back-off (question 2).</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Alerting rules</span><span class="lc-sub">Review how an alert goes from pending to firing (question 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Debug Running Pods</span><span class="lc-sub">Review temporary containers (question 5) and Pod copies.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Networking</span><span class="lc-sub">Review where Pod IP addresses come from (question 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Node-pressure Eviction</span><span class="lc-sub">Review thresholds and eviction order (question 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — NodeLocal DNSCache</span><span class="lc-sub">Further reading for slow DNS (question 8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Kiểm tra Chương 9</span>
<h2>Gỡ lỗi giỏi là chỉ ra được chặng bị kẹt và bằng chứng, trước khi đụng vào bất cứ thứ gì</h2>
<p class="lead">Tám tình huống về Pod không lên, log và chỉ số, container gỡ lỗi tạm và các sự cố kinh điển, theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1 — EKS, GKE, AKS</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>nó đang kẹt ở chặng nào</em>, <em>thành phần nào đã ghi lại bằng chứng</em> (scheduler tức bộ lập lịch, kubelet tức tác nhân trên node, Prometheus tức hệ gom chỉ số), và <em>nếu làm theo cách sửa được đề nghị thì cái gì đổi</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được Pending (đang chờ), ImagePullBackOff (kéo ảnh hỏng) và CrashLoopBackOff (sập lặp), và nói được mỗi cái phải đọc gì.</li>
<li>Tôi đọc Last State (lần chạy trước), mã thoát và Events (sự kiện) cùng nhau rồi mới nêu nguyên nhân.</li>
<li>Tôi đi được chuỗi từ Prometheus tới Pod và tìm ra mắt xích đứt khi không có target (mục tiêu quét).</li>
<li>Tôi nói được một cảnh báo có còn kêu khi chính tín hiệu biến mất hay không.</li>
<li>Tôi chọn đúng giữa container tạm, bản sao của Pod và Pod gỡ lỗi trên node, và nêu được rủi ro của từng cách.</li>
<li>Tôi nhận ra hết địa chỉ IP, đĩa node đầy và DNS (hệ tra tên) chậm qua triệu chứng.</li>
</ul>

<h3>Mạch kiến thức Chương 9</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 9.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Pending, CrashLoopBackOff, ImagePullBackOff</a></span><span class="lz-d">Cây quyết định: node, ảnh, cấu hình, chạy, sẵn sàng. Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 9.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-2-log-metrics">Log và chỉ số</a></span><span class="lz-d">Đưa bằng chứng ra khỏi Pod; ServiceMonitor (phiếu theo dõi Service) và cảnh báo. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 9.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">Container gỡ lỗi tạm</a></span><span class="lz-d">Soi bên trong mà không build lại ảnh; ai được làm việc đó. Câu 5.</span></div>
<div class="lz-step"><span class="lz-k">Bài 9.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">Sự cố kinh điển</a></span><span class="lz-d">Hết địa chỉ IP, đầy đĩa, DNS chậm. Câu 6–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 9.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-9-5-lab">Lab 9 và mốc dự án 9</a></span><span class="lz-d">Lỗi kêu to và lỗi im lặng cùng lúc, rồi viết runbook (sổ tay xử lý).</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server và etcd</span><span class="lz-v">Nhận và lưu đối tượng hợp lệ (etcd là kho trạng thái của cụm), kể cả đối tượng không khớp với ai.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Chọn node theo mức Pod đăng ký (request). Không node nào đạt thì Pod đứng Pending.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet và container runtime (trình chạy container)</span><span class="lz-v">Kéo ảnh, chạy container, gọi probe (câu hỏi thăm sức khoẻ), bật lại có lùi dần, đo đĩa và đuổi Pod.</span></div>
<div class="lz-layer"><span class="lz-k">Phần mềm mạng, CoreDNS, kube-proxy</span><span class="lz-v">Cấp địa chỉ cho Pod, trả lời tên và chuyển lưu lượng của Service.</span></div>
<div class="lz-layer"><span class="lz-k">Giám sát (bạn tự cài thêm)</span><span class="lz-v">Prometheus chỉ thấy thứ nó được bảo đi quét; im lặng không chứng minh là khoẻ.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — lỗi hay gặp nhất: sửa theo tên trạng thái thay vì theo nguyên nhân.</strong> Một chữ như CrashLoopBackOff hay ContainerCreating (đang dựng container) chỉ nói mọi thứ dừng ở đâu. Tăng bộ nhớ, tăng maxPods (trần số Pod của một node) hay xoá Pod khi chưa đọc bằng chứng thường chẳng đổi gì, mà còn có thể làm mất log của lần chạy trước. Chụp lại trước, rồi đổi đúng một thứ.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Nó chạy Docker Compose trên một VPS (máy chủ ảo). Ngày 18/08/2026, một ảnh backend dựng nhầm Dockerfile khởi động lại vô tận và API trả 502 khoảng bảy phút. Kubernetes không làm ảnh đó chạy được; một lượt rollout (thay bản dần dần) có readiness probe (câu hỏi “nhận khách được chưa”) có thể giữ Pod cũ phục vụ trong lúc Pod mới hỏng. Với một VPS, cùng thói quen đó là đủ: xem trạng thái và mã thoát của container, đọc log, smoke-test (gọi thử vài request cốt lõi sau deploy), cảnh báo đĩa. Chỉ nên lên cụm khi nhiều máy và nhiều đội khiến việc làm tay quá chậm.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/containers/images/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Images</span><span class="lc-sub">Ôn lỗi kéo ảnh và Secret cho kho ảnh riêng (câu 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Ôn pha vòng đời, probe và back-off khi khởi động lại (câu 2).</span></span>
</a>
<a class="link-card" href="https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Prometheus — Alerting rules</span><span class="lc-sub">Ôn cách một cảnh báo đi từ pending sang firing (câu 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Debug Running Pods</span><span class="lc-sub">Ôn container tạm (câu 5) và bản sao Pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/networking/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Networking</span><span class="lc-sub">Ôn địa chỉ IP của Pod đến từ đâu (câu 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Node-pressure Eviction</span><span class="lc-sub">Ôn ngưỡng và thứ tự đuổi Pod (câu 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/nodelocaldns/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — NodeLocal DNSCache</span><span class="lc-sub">Đọc thêm về DNS chậm (câu 8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A Deployment in namespace shop pulls an image from a private registry. Its Pods show ImagePullBackOff; Events read \"Failed to pull image ... unauthorized\". The image name and tag are correct. A valid pull Secret, regcred, exists only in namespace default, and neither the Pod template nor its ServiceAccount refers to any pull Secret. What should you do?|||Một Deployment ở namespace shop kéo ảnh từ registry (kho ảnh) riêng. Pod của nó hiện ImagePullBackOff (kéo ảnh hỏng, chờ thử lại); Events ghi \"Failed to pull image ... unauthorized\". Tên ảnh và tag đều đúng. Một Secret kéo ảnh còn hiệu lực tên regcred chỉ có ở namespace default, và cả Pod template (khuôn Pod) lẫn ServiceAccount của nó đều không trỏ tới Secret kéo ảnh nào. Nên làm gì?",
            "options": [
              "Run kubectl logs --previous, because the app prints why the registry refused it|||Chạy kubectl logs --previous, vì app sẽ in ra lý do registry từ chối nó",
              "Create the pull Secret in shop and list it under imagePullSecrets in the Pod template|||Tạo Secret kéo ảnh trong shop rồi khai nó ở imagePullSecrets của Pod template",
              "Raise the memory limit, so the node has enough room to download the whole image|||Tăng limit bộ nhớ, để node đủ chỗ tải trọn ảnh về",
              "Delete the Pods, so the new ones pick up regcred from namespace default|||Xoá các Pod, để Pod mới tự lấy regcred từ namespace default"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "unauthorized is the registry refusing the node for lack of valid credentials. A Pod can only refer to a pull Secret in its own namespace, so create one in shop (type kubernetes.io/dockerconfigjson) and add imagePullSecrets to the template; the rollout then creates new Pods. The container has never run, so there are no logs. A memory limit does not affect logging in to a registry, and new Pods from the same template fail the same way.|||unauthorized nghĩa là registry từ chối vì node không đưa ra được thông tin đăng nhập hợp lệ. Pod chỉ trỏ được tới Secret kéo ảnh trong chính namespace của nó, nên phải tạo một cái trong shop (kiểu kubernetes.io/dockerconfigjson) và thêm imagePullSecrets vào khuôn; rollout (thay bản dần) sẽ tạo Pod mới. Container chưa chạy lần nào nên không có log. Limit bộ nhớ không liên quan tới việc đăng nhập kho, còn Pod mới từ cùng khuôn thì hỏng y như cũ."
          },
          {
            "question": "room-api restarts again and again and shows CrashLoopBackOff. Last State: Completed, exit code 0. Events: \"Liveness probe failed\" (HTTP 404), then \"Killing\". The probe asks /health; the app only serves /healthz, and on SIGTERM it closes cleanly and exits 0. What should you do?|||room-api khởi động lại liên tục và hiện CrashLoopBackOff (sập lặp, chờ lâu dần). Last State (lần chạy trước): Completed, mã thoát 0. Events: \"Liveness probe failed\" (HTTP 404), rồi \"Killing\". Probe (câu hỏi thăm sức khoẻ) gọi /health; app chỉ có /healthz, và khi nhận SIGTERM (tín hiệu xin tắt) nó đóng êm rồi thoát 0. Nên làm gì?",
            "options": [
              "Turn it into a Job, since exit code 0 shows that the program finished its work|||Chuyển nó thành Job, vì mã thoát 0 cho thấy chương trình đã làm xong việc của mình",
              "Raise the memory limit, since repeated restarts mean the container ran out of memory|||Tăng limit bộ nhớ, vì khởi động lại nhiều lần nghĩa là container đã hết bộ nhớ",
              "Fix the liveness probe path to /healthz and roll out the corrected Deployment|||Sửa đường dẫn liveness probe thành /healthz rồi triển khai lại Deployment đã sửa",
              "Delete the Pods so the back-off counter resets and the new ones stay up|||Xoá các Pod để bộ đếm back-off về 0, Pod mới sẽ đứng vững"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The events name the killer: the kubelet kills the container because liveness gets 404; the clean exit only hides it. \"Exit 0, so use a Job\" is the tempting trap — rule out liveness first. Memory would show OOMKilled, and new Pods carry the same wrong probe.|||Events chỉ đúng thủ phạm: kubelet giết container vì liveness nhận 404; thoát êm chỉ che mất chuyện đó. “Thoát 0 thì dùng Job” là bẫy hấp dẫn nhất: phải loại trừ liveness trước. Hết bộ nhớ thì đã ghi OOMKilled, còn Pod mới vẫn mang đúng probe sai."
          },
          {
            "question": "kube-prometheus-stack runs as release mon. You apply Service room-api (spec.selector app: room-api, port named http, no metadata.labels) and a ServiceMonitor labelled release: mon that looks in the right namespace, with selector.matchLabels app: room-api and endpoints port http. The Pods carry app: room-api. Apply succeeds, but there is no target. Why?|||kube-prometheus-stack chạy với release tên mon. Bạn apply Service room-api (spec.selector app: room-api, cổng tên http, không có metadata.labels) và một ServiceMonitor (phiếu theo dõi Service) có nhãn release: mon, tìm đúng namespace, selector.matchLabels app: room-api, endpoints port http. Pod có nhãn app: room-api. Apply thành công nhưng không có target (mục tiêu quét) nào. Vì sao?",
            "options": [
              "The ServiceMonitor selects labels of the Service itself, and that Service has none|||ServiceMonitor chọn theo nhãn của chính Service, mà Service đó không có nhãn nào",
              "metrics-server is missing, so Prometheus has no way to scrape any of the Pods|||Thiếu metrics-server, nên Prometheus không có cách nào quét được các Pod",
              "endpoints.port must be the number 3000, because a port name is not allowed there|||endpoints.port phải là số 3000, vì ở đó không được ghi tên của cổng",
              "The Pods need the label release: mon too, so that Prometheus will pick them up|||Pod cũng phải mang nhãn release: mon thì Prometheus mới chịu nhặt chúng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "spec.selector of a Service picks Pods; the ServiceMonitor selector looks at metadata.labels of the Service. Add app: room-api there. The release label is needed on the ServiceMonitor, not on Pods. metrics-server serves autoscaling and kubectl top, not Prometheus scraping.|||spec.selector của Service dùng để chọn Pod; còn selector của ServiceMonitor nhìn metadata.labels của Service. Thêm app: room-api vào đó. Nhãn release cần ở ServiceMonitor, không phải ở Pod. metrics-server phục vụ tự co giãn và kubectl top, không phục vụ việc quét của Prometheus."
          },
          {
            "question": "room-api has two replicas, and up is the series Prometheus records per target (1 = scraped, 0 = failed). You want one alert that fires both when every replica fails to be scraped and when no target exists at all (for example, scaled to 0). Which expression does that?|||room-api có hai bản sao; up là chuỗi Prometheus tự ghi cho mỗi target (1 = quét được, 0 = quét hỏng). Bạn muốn MỘT cảnh báo kêu cả khi mọi bản đều quét hỏng, lẫn khi không còn target nào (ví dụ đã scale về 0). Biểu thức nào làm được?",
            "options": [
              "up{job=\"room-api\"} == 0|||up{job=\"room-api\"} == 0",
              "absent(up{job=\"room-api\"})|||absent(up{job=\"room-api\"})",
              "sum(up{job=\"room-api\"}) == 0|||sum(up{job=\"room-api\"}) == 0",
              "absent(up{job=\"room-api\"} == 1)|||absent(up{job=\"room-api\"} == 1)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The filter == 1 keeps only healthy series, and absent() fires when none is left, in both cases. up == 0 and sum(up) == 0 have nothing to compare once the series disappear, so they stay silent. absent(up) stays silent while the series exist with value 0.|||Bộ lọc == 1 chỉ giữ chuỗi khoẻ, còn absent() kêu khi không còn chuỗi nào, đúng cho cả hai tình huống. up == 0 và sum(up) == 0 không còn gì để so khi chuỗi biến mất nên im lặng. absent(up) thì im khi chuỗi vẫn tồn tại dù mang giá trị 0."
          },
          {
            "question": "An intern is bound to a Role in shop that allows get/list/watch on pods, patch on pods/ephemeralcontainers and create/get on pods/attach, with nothing on secrets. Pod room-api mounts Secret db-password as a volume, and no admission rule restricts debug containers. A teammate says the password is safe. Is it?|||Một thực tập sinh được gắn Role ở namespace shop: get/list/watch trên pods, patch trên pods/ephemeralcontainers, create/get trên pods/attach, không có gì trên secrets. Pod room-api gắn Secret db-password thành volume, và không có luật admission (cửa kiểm lúc nhận) nào siết container gỡ lỗi. Bạn cùng nhóm bảo mật khẩu vẫn an toàn. Đúng không?",
            "options": [
              "No: a debug container can mount that same volume through --custom and read the file|||Không: container gỡ lỗi gắn được đúng volume đó bằng --custom rồi đọc tệp",
              "Yes: without get on secrets, no container added by the intern can see its content|||Đúng: không có quyền get secrets thì container do bạn ấy thêm không thấy được nội dung",
              "Yes: a debug container has its own filesystem and may never mount the Pod volumes|||Đúng: container gỡ lỗi có hệ tệp riêng và không bao giờ gắn được volume của Pod",
              "No: patch on pods/ephemeralcontainers silently includes get on every Secret|||Không: quyền patch pods/ephemeralcontainers ngầm kèm get trên mọi Secret"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "RBAC on secrets guards reading the object through the API; it does not guard what is already mounted in a Pod you may add containers to. kubectl debug has no volume flag, but --custom can declare volumeMounts. The separate filesystem is the tempting wrong idea. No permission on secrets is granted implicitly.|||RBAC trên secrets chỉ canh việc đọc đối tượng qua API; nó không canh thứ đã gắn sẵn trong một Pod mà bạn được thêm container vào. kubectl debug không có cờ volume, nhưng --custom khai được volumeMounts. “Hệ tệp riêng nên an toàn” là ý sai dễ tin nhất. Không quyền nào trên secrets được cấp ngầm."
          },
          {
            "question": "A new Pod has been assigned to worker-2 but stays in ContainerCreating. Events show FailedCreatePodSandBox, ending in \"no IP addresses available in range set\". Pods already running are fine, and worker-2 is still below maxPods. What is the right direction?|||Một Pod mới đã được gán vào worker-2 nhưng kẹt ở ContainerCreating (đang dựng container). Events ghi FailedCreatePodSandBox (không dựng được “vỏ” mạng của Pod), cuối dòng là \"no IP addresses available in range set\". Các Pod đang chạy vẫn bình thường, và worker-2 còn dưới maxPods (trần số Pod). Hướng xử lý nào đúng?",
            "options": [
              "Raise maxPods on worker-2, so the kubelet is allowed to start more Pods there|||Tăng maxPods trên worker-2, để kubelet được phép chạy thêm Pod ở đó",
              "Raise the CPU request of the Pod, so the scheduler reserves an address for it|||Tăng request CPU của Pod, để bộ lập lịch giữ sẵn cho nó một địa chỉ",
              "Check the Pod IP range of the node or subnet; enlarge it or add a node with free addresses|||Kiểm dải IP Pod của node hoặc subnet; mở rộng dải hoặc thêm node còn địa chỉ trống",
              "Fix the image name or tag and roll out again, since the container was never created|||Sửa tên hoặc tag ảnh rồi rollout lại, vì container chưa hề được tạo ra"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The node was chosen, then the network plugin found no address to give. maxPods only caps the count and creates no addresses; the scheduler does not hand out IPs; an image fault would show ErrImagePull. How to get addresses depends on the cluster: with one slice per node, a new node needs an unused slice in the cluster range, and resizing slices is a major change. Where Pods take addresses from the cloud subnet, a node in the same full subnet does not help; add a subnet or range.|||Node đã được chọn, rồi phần mềm mạng không còn địa chỉ nào để phát. maxPods chỉ là trần đếm, không đẻ thêm địa chỉ; bộ lập lịch không phát IP; lỗi ảnh thì đã hiện ErrImagePull. Lấy thêm địa chỉ bằng cách nào còn tuỳ cụm: nếu mỗi node một lát, node mới cần dải cụm còn lát chưa cấp, còn đổi cỡ lát là việc lớn. Nếu Pod lấy địa chỉ thẳng từ subnet của đám mây, thêm node vào đúng subnet đã cạn cũng vô ích: phải thêm subnet hoặc dải địa chỉ."
          },
          {
            "question": "A node is under disk pressure; the kubelet has removed dead containers and unused images and is still short. Three Pods of equal priority, each protected by a PodDisruptionBudget: report requests 10Gi of ephemeral storage and uses 8Gi; gallery requests none and uses 2Gi; export requests 1Gi and uses 5Gi. Which is ranked first for eviction?|||Một node đang DiskPressure (áp lực đĩa); kubelet đã dọn container chết và ảnh không dùng mà vẫn thiếu. Ba Pod cùng priority (độ ưu tiên), Pod nào cũng có PodDisruptionBudget (ngân sách gián đoạn): report xin 10Gi đĩa tạm, đang dùng 8Gi; gallery không xin gì, dùng 2Gi; export xin 1Gi, dùng 5Gi. Pod nào đứng đầu hàng bị đuổi?",
            "options": [
              "report, because it is using the largest amount of disk of the three Pods|||report, vì nó đang dùng nhiều đĩa nhất trong ba Pod",
              "gallery, because a Pod without any request is always the first one to go|||gallery, vì Pod không khai request thì lúc nào cũng bị đuổi trước",
              "None of them, because their PodDisruptionBudgets forbid the kubelet to evict|||Không Pod nào, vì PodDisruptionBudget cấm kubelet đuổi chúng",
              "export, because it exceeds its request by the largest amount|||export, vì nó vượt mức đã xin nhiều nhất"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Pods over their request come first (export, gallery); with equal priority, the larger excess goes first: 4Gi beats 2Gi. report uses the most but stays within its request. Node-pressure eviction does not respect PodDisruptionBudgets.|||Pod dùng vượt request bị xét trước (export, gallery); cùng priority thì vượt nhiều đi trước: 4Gi hơn 2Gi. report dùng nhiều nhất nhưng vẫn trong mức đã xin. Đuổi do áp lực trên node không tôn trọng PodDisruptionBudget."
          },
          {
            "question": "A Node app on node:22-alpine with default resolver timeouts has occasional requests that take about 2.5 seconds longer, with no errors. A teammate says it cannot be DNS, \"because DNS delays are always 5 seconds\". What is the best response?|||Một app Node chạy ảnh node:22-alpine, để mặc định thời gian chờ DNS, thỉnh thoảng có request chậm thêm khoảng 2,5 giây, không báo lỗi. Bạn cùng nhóm bảo không thể do DNS, “vì DNS chậm thì luôn là 5 giây”. Phản hồi nào tốt nhất?",
            "options": [
              "Agree and rule DNS out, then spend the effort on slow database queries instead|||Đồng ý, gạt DNS ra, dồn sức sang tìm truy vấn cơ sở dữ liệu chậm",
              "It may be a lost DNS reply, since musl resends sooner; time dns.lookup in the Pod|||Có thể mất một gói trả lời DNS, vì musl gửi lại sớm hơn; đo dns.lookup trong Pod",
              "Make the app retry each failed lookup at once, many times, to hide the delay|||Cho app thử lại ngay, thật nhiều lần, mỗi khi tra tên hỏng để che độ trễ",
              "Raise ndots to 10, so every name is resolved by the first query that is sent|||Tăng ndots lên 10, để tên nào cũng ra ngay từ câu hỏi đầu tiên"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "5 seconds is the glibc default; Alpine uses musl, which by default resends after about 2.5 s (2.5 s measured once in lesson 9.4). That is a hypothesis, so measure and check CoreDNS before changing anything. Aggressive retries add load, and a higher ndots means more queries, not fewer.|||5 giây là mặc định của glibc; Alpine dùng musl, mặc định gửi lại sau khoảng 2,5 giây (bài 9.4 đo một lần được 2,5 giây). Đó mới là giả thuyết, nên đo và xem CoreDNS rồi mới sửa. Thử lại dồn dập chỉ thêm tải, còn tăng ndots làm số câu hỏi nhiều hơn chứ không ít đi."
          }
        ]
      },
    },
  ],
};
