/**
 * kubernetes — Chapter 1 — Pods and kubectl / Chương 1 — Pod và kubectl
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T09:37. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 1 — Pods and kubectl|||Chương 1 — Pod và kubectl",
  description: "Đơn vị nhỏ nhất và công cụ bạn dùng mỗi ngày.",
  lessons: [
    {
      title: "1.1 — Pods: one or more containers|||1.1 — Pod: một hay nhiều container",
      slug: "k8s-1-1-pod",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu vì sao Kubernetes điều phối Pod thay vì container trần, viết manifest Pod đầu tiên, phân biệt init container với native sidecar (1.33+) và nắm trọn vòng đời Pod từ Pending đến CrashLoopBackOff và SIGTERM.",
      content: `${SL('k8s-01-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Pods</span>
<h2>A Pod is the smallest deployable unit — one kitchen station, one or more containers</h2>
<p class="lead">In Docker you run containers directly, so most beginners expect Kubernetes to schedule a single container onto a server. It does not. The smallest unit Kubernetes creates, schedules, and gives an IP address to is a <strong>Pod</strong> — a wrapper holding one or more tightly coupled containers. In this lesson you will write your first Pod manifest, build a multi-container Pod with an init container and a native sidecar, and trace the full Pod lifecycle from <code>Pending</code> through <code>CrashLoopBackOff</code> to graceful <code>SIGTERM</code> shutdown.</p>

<h3>1. Why Kubernetes schedules Pods instead of bare containers</h3>
<p>Think of a chain of restaurants managed by Kubernetes. The manager never hires a lone chef and drops them in an empty hallway; instead, the manager assigns a <strong>kitchen station (Pod)</strong> to a branch (Worker Node). Usually a station has just one head chef — your main application container, such as the LabFlow Node.js API. Sometimes that chef needs a dedicated sous-chef right beside them — a helper container that ships log files or handles local TLS encryption. Both cooks share the exact same countertop (a local volume) and the exact same phone extension (one IP address and <code>localhost</code>). If the station moves to another branch, both cooks move together.</p>
<p>From your Docker Compose background, this is the first mental shift you must make. In Docker Compose, each service gets its own container and its own IP on a bridge network; service A calls service B over the network by service name. Inside a Kubernetes <strong>Pod</strong>, every container shares three key boundaries on the same Worker Node:</p>
<ul>
  <li><strong>One shared Network namespace:</strong> the entire Pod receives <strong>one IP address</strong> from the cluster CNI plugin. Containers inside the same Pod reach each other over <code>127.0.0.1</code> (<code>localhost</code>) and share the same port table. That immediately implies a strict rule: <strong>two containers in the same Pod cannot bind the same port</strong> (for example, both listening on TCP port <code>80</code> causes an immediate <code>EADDRINUSE</code> crash).</li>
  <li><strong>Shared IPC namespace and declared Volumes:</strong> containers in the same Pod can share inter-process memory and mount the same Pod-scoped <code>volumes</code> (such as an ephemeral <code>emptyDir</code> directory) to exchange files without touching external storage.</li>
  <li><strong>Isolated root filesystems and PID trees (by default):</strong> each container still keeps its own image filesystem (<code>rootfs</code>) and its own process list (PID 1 is independent per container unless you explicitly enable <code>shareProcessNamespace: true</code>).</li>
</ul>
<p>Who holds that shared IP address and network namespace open when your Node.js container crashes and restarts? A tiny, mostly invisible helper started first by the container runtime (<code>containerd</code> via CRI): the <strong>pause (sandbox) container</strong>. It does almost nothing except sleep and hold the Pod's Linux network namespace alive. Even if your main app crashes five times in a row, the pause container stays up, so <strong>the Pod keeps the exact same IP address</strong> across container restarts.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-7-pod-dockerfile">Operating Systems for Developers · Lesson 12.7 — A Pod is shared namespaces</a>: how Linux creates and shares <code>net</code>, <code>ipc</code>, and <code>mnt</code> namespaces under the hood. Here we build directly on top of that kernel foundation to focus on the Kubernetes Pod API, multi-container patterns, and lifecycle state machine.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pod Boundary · Worker Node</span><span class="lz-v">Scheduled atomically onto one Worker Node (e.g. <code>labflow-worker</code>). Gets one Pod IP (e.g. <code>10.244.1.18</code>) held by the hidden <strong>pause / sandbox container</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared Network &amp; IPC</span><span class="lz-v">All containers inside share <code>127.0.0.1</code> (<code>localhost</code>) and a single port table. No two containers may bind the same TCP/UDP port.</span></div>
  <div class="lz-layer"><span class="lz-k">Container 1 · <code>labflow-api</code></span><span class="lz-v">Main app image (<code>nginx:1.27</code> or Express API). Own rootfs, own PID 1, listens on port <code>80</code>, writes logs to <code>/var/log/nginx</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Container 2 · <code>log-forwarder</code></span><span class="lz-v">Native sidecar (<code>busybox:1.36</code>). Own rootfs, own PID 1, mounts the shared volume <code>readOnly: true</code> to tail logs in real time.</span></div>
  <div class="lz-layer"><span class="lz-k">Shared Volume · <code>emptyDir</code></span><span class="lz-v">Created on the node's disk (or RAM) when the Pod is assigned to the node, mounted into both containers, and deleted permanently when the Pod is removed.</span></div>
</div>

<h4>You are here in the cluster</h4>
<p>Connecting back to <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2 — Cluster architecture in one picture</a>, here is who touches your Pod at each moment: <code>kubectl</code> sends your YAML to <code>kube-apiserver</code>; <code>kube-apiserver</code> validates it and saves it to <code>etcd</code> with <code>nodeName</code> still empty; <code>kube-scheduler</code> watches unscheduled Pods and writes <code>spec.nodeName</code> (for example <code>labflow-worker</code>); finally, <code>kubelet</code> on that worker notices the assignment, asks <code>containerd</code> via CRI to create the pause sandbox and pull/start every container, and continuously reports container states back to <code>kube-apiserver</code>.</p>

<h3>2. Your first Pod manifest — generated cleanly and read line by line</h3>
<p>Every Kubernetes object is described declaratively in YAML (you will learn the full anatomy of <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code>, and <code>kubectl explain</code> in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Lesson 1.3</a>, and daily <code>kubectl</code> workflows in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Lesson 1.2</a>). For our ongoing LabFlow project, start with the simplest clean single-container Pod manifest saved at <code>chay/k8s-1-1-pod/labflow-api-pod.yaml</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-api-pod.yaml</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-pod
  namespace: labflow
  labels:
    app: labflow-api
    tier: backend
spec:
  restartPolicy: Always
  terminationGracePeriodSeconds: 30
  containers:
    - name: labflow-api
      image: nginx:1.27
      ports:
        - name: http
          containerPort: 80
          protocol: TCP</code></pre>
<p>Before diving into <code>spec</code>, do not confuse the two meanings of the word "namespace" in this lesson. The <strong>Linux kernel namespaces</strong> in Section 1 (<code>net</code>, <code>ipc</code>, <code>pid</code>) are OS-level isolation boundaries on a single host, whereas <code>metadata.namespace: labflow</code> here is a <strong>Kubernetes Namespace</strong> — a logical folder that groups and separates cluster resources (such as <code>dev</code>, <code>staging</code>, or <code>labflow</code>) so names do not collide and permissions or quotas can be scoped cleanly (covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">Lesson 1.4</a>).</p>
<p>Read the four critical details inside <code>spec</code>:</p>
<ol>
  <li><strong>Pinned image tag (<code>nginx:1.27</code>):</strong> never use <code>:latest</code>. Aside from breaking reproducibility, an unpinned <code>:latest</code> tag defaults to <code>imagePullPolicy: Always</code>, which breaks offline/local kind tests when you loaded a local build.</li>
  <li><strong><code>ports[].containerPort</code> is documentation, not a firewall:</strong> declaring <code>containerPort: 80</code> tells humans, Services (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>), and tools which port the process intends to serve, and lets you refer to it by name (<code>http</code>). Omitting it does <em>not</em> block traffic to port 80 inside the Pod.</li>
  <li><strong><code>restartPolicy: Always</code> (default):</strong> tells <code>kubelet</code> on the assigned worker node to restart the container process if it exits for any reason.</li>
  <li><strong><code>terminationGracePeriodSeconds: 30</code> (default):</strong> how long <code>kubelet</code> waits after sending <code>SIGTERM</code> before force-killing the process with <code>SIGKILL</code>.</li>
</ol>
<div class="callout warn"><p><strong>A bare Pod is mortal (ephemeral).</strong> If you delete <code>labflow-api-pod</code>, or if <code>labflow-worker</code> loses power, Kubernetes will <strong>not</strong> recreate this Pod anywhere else. <code>restartPolicy</code> only restarts crashed <em>containers inside an existing Pod on the same node</em>. That is why in production you almost never deploy bare <code>kind: Pod</code> manifests — you wrap them in a <strong>Deployment</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Lesson 2.1</a>), <strong>Job</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Lesson 2.4</a>), or <strong>StatefulSet</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Lesson 5.2</a>). You still learn bare Pods first because every controller creates Pods underneath, and every debugging session ends inside a Pod.</p></div>

<h3>3. Multi-container Pods: Sidecar, Init Container, and Native Sidecars (1.33+)</h3>
<p>When should two containers live in the <strong>same</strong> Pod versus <strong>separate</strong> Pods? Ask one single question:</p>
<p><strong>"Must container B scale 1-to-1 with container A and share the exact same machine, <code>localhost</code>, or local disk?"</strong></p>
<ul>
  <li><strong>YES → same Pod:</strong> a log forwarder tailing files that the main app writes to an <code>emptyDir</code> volume; a local proxy (such as Envoy in a service mesh) intercepting <code>127.0.0.1</code> traffic for mTLS; a local config/secret reloader writing refreshed credentials to a shared volume.</li>
  <li><strong>NO → separate Pods:</strong> your Express API, PostgreSQL, and Redis. They scale at completely different ratios (e.g., 4 API replicas talking to 1 Postgres primary and 1 Redis instance), upgrade on different schedules, and belong in separate Pods connected via Services (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>).</li>
</ul>
<p>Kubernetes gives you three distinct container roles inside a Pod spec. Understanding the third one — <strong>Native Sidecar</strong>, introduced in Kubernetes 1.28 and <strong>stable since Kubernetes 1.33</strong> — immediately separates someone who read an old 2020 blog post from someone who operates modern clusters:</p>
<table>
  <thead>
    <tr>
      <th>Container type</th>
      <th>Where declared in YAML</th>
      <th>Startup &amp; shutdown order</th>
      <th>Typical use case</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Init Container</strong> (classic)</td>
      <td><code>spec.initContainers</code> (no <code>restartPolicy</code>)</td>
      <td>Runs in <strong>strict YAML declaration order</strong> inside <code>spec.initContainers</code> before main containers start; each classic init must exit <code>0</code> before the next entry begins.</td>
      <td>Prepare config files, fix permissions on a shared <code>emptyDir</code>, wait until a dependency DNS/TCP endpoint responds.</td>
    </tr>
    <tr>
      <td><strong>Native Sidecar</strong> (stable 1.33+)</td>
      <td><code>spec.initContainers</code> with <code>restartPolicy: Always</code></td>
      <td>Starts in <strong>strict declaration order</strong> alongside other <code>initContainers</code> (waiting for its <code>startupProbe</code> if defined before the next entry runs), stays alive with main containers, and stops <strong>after</strong> all main containers exit.</td>
      <td>Log shipper, network/mTLS proxy, metrics adapter, DB auth proxy — works cleanly in both long-running Pods and Jobs.</td>
    </tr>
    <tr>
      <td><strong>Regular / Main Container</strong></td>
      <td><code>spec.containers</code></td>
      <td>Starts in parallel after all <code>initContainers</code> entries finish or start. On termination, stops <strong>before</strong> native sidecars.</td>
      <td>Your application process (e.g. <code>labflow-api</code> Node.js/Express or <code>nginx:1.27</code>).</td>
    </tr>
  </tbody>
</table>
<p><strong>Important ordering rule:</strong> <code>kubelet</code> executes every entry in <code>spec.initContainers</code> — both classic init containers and native sidecars — <strong>in the exact order declared in the YAML array</strong>. If you place a classic init container <em>after</em> a native sidecar, Kubernetes starts the sidecar first and runs that init container afterward.</p>
<p>Why did Kubernetes invent Native Sidecars when people were already putting sidecars inside <code>spec.containers</code>? Because classic sidecars in <code>spec.containers</code> suffered from two notorious production bugs: (1) <strong>startup race</strong> — your main Node.js container started before the sidecar proxy was listening on <code>localhost</code>, causing initial requests to fail; and (2) <strong>stuck Jobs</strong> — in a one-off database migration Job, the migration container exited <code>0</code>, yet the logging/proxy sidecar stayed running forever, leaving the Job stuck in <code>Running</code> indefinitely. Putting <code>restartPolicy: Always</code> on an entry in <code>spec.initContainers</code> solves both cleanly: <code>kubelet</code> starts the sidecar before launching main containers and automatically terminates it once all main containers finish. Note one key nuance for startup races: without a <code>startupProbe</code>, <code>kubelet</code> only waits until the sidecar process has <em>started</em>, not until a proxy inside it is actually listening on a port — so to truly eliminate proxy startup races, always configure a <code>startupProbe</code> on the native sidecar (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Sandbox</span><span class="lz-t">Pause container starts</span><span class="lz-d"><code>containerd</code> sets up the shared Network + IPC namespaces and CNI assigns one Pod IP.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Init</span><span class="lz-t"><code>init-config</code> runs &amp; exits 0</span><span class="lz-d">Declared 1st in <code>initContainers</code>: prepares <code>/var/log/nginx/access.log</code> inside <code>emptyDir</code>, then terminates cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Sidecar</span><span class="lz-t"><code>log-forwarder</code> stays alive</span><span class="lz-d">Declared 2nd with <code>restartPolicy: Always</code>: kubelet starts it (and waits for its <code>startupProbe</code> if configured) before moving on.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Main</span><span class="lz-t"><code>labflow-api</code> serves traffic</span><span class="lz-d">Main container starts on port <code>80</code> and writes access logs to the shared volume while the sidecar tails them.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Shutdown</span><span class="lz-t">Main stops first, sidecar last</span><span class="lz-d">On Pod deletion, kubelet sends the stop signal (<code>SIGQUIT</code> per <code>nginx:1.27</code>'s <code>STOPSIGNAL</code>) to <code>labflow-api</code> first; only after it exits does kubelet send <code>SIGTERM</code> to <code>log-forwarder</code>, which catches it via <code>trap</code> and exits <code>0</code> before 30s.</span></div>
</div>

<p>Here is the complete multi-container manifest saved at <code>chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</code>. Notice that <code>log-forwarder</code> mounts the shared <code>emptyDir</code> volume with <code>readOnly: true</code> — least privilege even inside a single Pod! (We will cover persistent storage beyond <code>emptyDir</code> in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Lesson 5.1 — Volumes, PV and PVC</a>.)</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-sidecar-pod
  namespace: labflow
  labels:
    app: labflow-api
    pattern: native-sidecar
spec:
  restartPolicy: Always
  terminationGracePeriodSeconds: 30
  initContainers:
    - name: init-config
      image: busybox:1.36
      command:
        - sh
        - -c
        - touch /var/log/nginx/access.log &amp;&amp; echo "init-config done" &gt;&gt; /var/log/nginx/access.log
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
    - name: log-forwarder
      image: busybox:1.36
      restartPolicy: Always
      command:
        - sh
        - -c
        - "trap 'exit 0' TERM; tail -n +1 -F /var/log/nginx/access.log &amp; wait"
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
          readOnly: true
  containers:
    - name: labflow-api
      image: nginx:1.27
      ports:
        - name: http
          containerPort: 80
          protocol: TCP
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
  volumes:
    - name: shared-logs
      emptyDir: {}</code></pre>
<p><strong>Why does <code>log-forwarder</code> need <code>trap 'exit 0' TERM; ... &amp; wait</code>?</strong> In Linux, PID 1 ignores <code>SIGTERM</code> unless it explicitly installs a signal handler. If you ran plain <code>tail -n +1 -F ...</code> (or <code>sh</code> waiting on a foreground <code>tail</code> without a trap), PID 1 would ignore <code>SIGTERM</code> when the Pod is deleted, hanging for the full 30-second grace period until <code>kubelet</code> force-kills it with <code>SIGKILL</code> (exit <code>137</code>). Running <code>tail</code> in the background (<code>&amp;</code>) and blocking on <code>wait</code> allows <code>sh</code> (PID 1) to catch <code>SIGTERM</code> immediately via <code>trap</code> and exit cleanly with code <code>0</code>. Note that this minimal <code>busybox</code> command exits immediately without waiting for <code>tail</code> to drain the final lines — a real log forwarder (such as Fluent Bit or Vector) must explicitly flush its internal buffers inside its <code>SIGTERM</code> handler before exiting.</p>

<h3>4. Pod lifecycle: Phases, Container States, RestartPolicy, and CrashLoopBackOff</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker · Lesson 1.3 — Container lifecycle and PID 1</a> and <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker · Lesson 11.1 — Restart policies</a>: how a single container starts, handles signals as PID 1, and exits with a numeric exit code. Here we extend that to the Kubernetes Pod state machine: Pod Phases, per-container states, Conditions, and exponential <code>CrashLoopBackOff</code>.</p></div>
<p>Beginners often confuse what <code>kubectl get pods</code> prints in the <code>STATUS</code> column with the Pod's actual <code>status.phase</code>. Keep these three layers separate in your head:</p>
<ol>
  <li><strong>Pod Phase (<code>status.phase</code> — strictly 5 values):</strong> a high-level summary of where the Pod is in its life — <code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code>, or <code>Unknown</code>. Notice that <code>Terminating</code> and <code>CrashLoopBackOff</code> are <strong>NOT</strong> Pod phases; they are display strings computed by <code>kubectl</code> from <code>metadata.deletionTimestamp</code> or container waiting reasons.</li>
  <li><strong>Container State (3 values per container):</strong> each container inside <code>status.containerStatuses</code> is individually in <code>Waiting</code> (with a <code>reason</code> such as <code>ContainerCreating</code>, <code>ImagePullBackOff</code>, or <code>CrashLoopBackOff</code>), <code>Running</code> (with <code>startedAt</code>), or <code>Terminated</code> (with <code>exitCode</code> and <code>reason</code> such as <code>Completed</code>, <code>Error</code>, or <code>OOMKilled</code> — exit code <code>137 = 128 + 9</code> for <code>SIGKILL</code>, covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Lesson 6.2</a>).</li>
  <li><strong>Pod Conditions:</strong> boolean checkpoints such as <code>PodScheduled</code>, <code>Initialized</code>, <code>ContainersReady</code>, and <code>Ready</code>. A Pod can have <code>phase: Running</code> while <code>Ready</code> is <code>False</code> (<code>READY 0/1</code>) if its readiness probe fails (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a>).</li>
</ol>
<table>
  <thead>
    <tr>
      <th>Pod Phase</th>
      <th>What it actually means</th>
      <th>Typical causes / next state</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Pending</code></td>
      <td>Accepted by the cluster (saved in <code>etcd</code>), but one or more containers are not yet ready to run.</td>
      <td>Waiting for <code>kube-scheduler</code> (no node fits), pulling container images, or running <code>initContainers</code>.</td>
    </tr>
    <tr>
      <td><code>Running</code></td>
      <td>Bound to a Worker Node, all containers have been created, and at least one container is running, starting, or restarting.</td>
      <td>Healthy app — <em>or</em> a Pod whose main container is stuck in <code>CrashLoopBackOff</code>! Always check <code>READY</code> and <code>RESTARTS</code>.</td>
    </tr>
    <tr>
      <td><code>Succeeded</code></td>
      <td>All containers terminated with exit code <code>0</code> and will not be restarted.</td>
      <td>Normal end state for batch Jobs or one-off Pods with <code>restartPolicy: OnFailure</code> or <code>Never</code>.</td>
    </tr>
    <tr>
      <td><code>Failed</code></td>
      <td>All containers terminated, at least one exited with a non-zero code (or was killed by the system), and none will be restarted.</td>
      <td>One-off Pod with <code>restartPolicy: Never</code> exited with code 1 or 137.</td>
    </tr>
    <tr>
      <td><code>Unknown</code></td>
      <td>The Control Plane cannot obtain the Pod's state.</td>
      <td>Usually a network outage or dead <code>kubelet</code> on the Worker Node hosting the Pod.</td>
    </tr>
  </tbody>
</table>

<h4>How <code>CrashLoopBackOff</code> and graceful shutdown actually work</h4>
<p>When a container exits and <code>restartPolicy</code> allows a restart (<code>Always</code>, or <code>OnFailure</code> with non-zero exit), <code>kubelet</code> restarts it <strong>immediately (0s delay) on the first failure</strong>. If the container keeps crashing on subsequent restarts, <code>kubelet</code> does not hammer the CPU forever; instead, it waits with an <strong>exponential back-off delay</strong>: <strong>10s → 20s → 40s → 80s → 160s → capped at 300s (5 minutes)</strong>. While the container is sitting in that waiting window, its container state is <code>Waiting</code> with reason <code>CrashLoopBackOff</code>. Once the container runs stably for <strong>10 minutes (600 seconds)</strong> without crashing, <code>kubelet</code> resets the back-off timer. (You will learn the full debugging decision tree for <code>Pending</code>, <code>ImagePullBackOff</code>, and <code>CrashLoopBackOff</code> in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Lesson 9.1</a>.)</p>
<p>When you delete a Pod (or a controller replaces it), Kubernetes performs a <strong>graceful shutdown</strong>: the API server stamps <code>metadata.deletionTimestamp</code>, the Pod's IP is removed from Service endpoints in parallel so no new traffic arrives, and <code>kubelet</code> sends the termination signal to PID 1 of each container (main containers first, then native sidecars). By default that signal is <code>SIGTERM</code>, unless the container image declares a different <code>STOPSIGNAL</code> in its Dockerfile — notably, the official <code>nginx:1.27</code> image used in our demo declares <code>STOPSIGNAL SIGQUIT</code> so Nginx workers finish active connections gracefully. Your app has <code>terminationGracePeriodSeconds</code> (default <strong>30 seconds</strong>) to finish in-flight HTTP requests and close database connections before <code>kubelet</code> sends <code>SIGKILL</code> (exit <code>137</code>). We will add <code>preStop</code> hooks and Pod Disruption Budgets in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Lesson 6.4</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pending — Accepted, scheduling &amp; initializing</div><div class="lz-nsub">Saved in <code>etcd</code> → <code>kube-scheduler</code> picks a node → <code>kubelet</code> creates the pause container, pulls images, and runs <code>initContainers</code> in declaration order.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Running — Native sidecars &amp; main containers active</div><div class="lz-nsub">Main containers start after init containers finish and native sidecars start. <code>READY</code> turns <code>2/2</code> once containers pass readiness.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff (Container Waiting state)</div><div class="lz-nsub">If a container crashes with <code>restartPolicy: Always</code>, <code>kubelet</code> restarts immediately on the 1st failure (0s), then backs off on the <strong>same node &amp; same Pod IP</strong> with 10s → 20s → 40s → … → 300s (resets after 10 min stable).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terminating — SIGTERM/STOPSIGNAL → grace period (30s) → SIGKILL</div><div class="lz-nsub"><code>deletionTimestamp</code> is stamped; traffic stops routing to the Pod IP; main containers receive <code>SIGTERM</code> (or their image <code>STOPSIGNAL</code>, e.g. <code>SIGQUIT</code> for Nginx) before native sidecars. Exceeding 30s triggers forced <code>SIGKILL</code> (exit 137).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Succeeded / Failed / Removed</div><div class="lz-nsub">Deleted Pods are removed from <code>etcd</code> (along with their <code>emptyDir</code>). Batch Pods with <code>OnFailure</code>/<code>Never</code> settle in <code>Succeeded</code> (exit 0) or <code>Failed</code> (non-zero).</div></div></div>
</div>

<h3>5. Hands-on walkthrough — manifest validation, lifecycle simulation, and a real SIGTERM server</h3>
<p>We keep a strict boundary between what actually runs on the authoring machine (Type 1 — verified real output) and commands meant for your local <code>kind</code> cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a> (Type 2 — no fake cluster tables).</p>

<h4>Part A (Type 1 — runs locally on Node 22+): scaffold with kubectl client &amp; catch Pod port collisions</h4>
<p>We created a third manifest, <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code>, with two intentional mistakes: two containers in the same Pod both declare <code>containerPort: 80</code>, and one uses the unpinned tag <code>nginx:latest</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-port-conflict.yaml (intentionally broken for validation)</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-port-conflict
  namespace: labflow
  labels:
    app: labflow-conflict-demo
spec:
  restartPolicy: Always
  containers:
    - name: labflow-web
      image: nginx:latest
      ports:
        - name: http-a
          containerPort: 80
          protocol: TCP
    - name: labflow-proxy
      image: nginx:1.27
      ports:
        - name: http-b
          containerPort: 80
          protocol: TCP</code></pre>
<p>Run <code>chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code>. It invokes the real <code>kubectl</code> client offline (<code>KUBECONFIG=tmp/kubeconfig-trong</code>) to generate the <code>labflow</code> Namespace YAML, then parses all three Pod YAML files with <code>js-yaml</code> to verify tags, native sidecar declarations, and port uniqueness inside each Pod's shared Network namespace:</p>
<pre><code class="language-bash">node chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code></pre>
<div class="out">=== 1. Sinh Namespace bằng kubectl client (không cần cụm) ===
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
spec: {}
status: {}

=== 2. Kiểm tra 3 manifest Pod của bài bằng js-yaml ===

[FILE] labflow-api-pod.yaml
  resource : v1 Pod/labflow-api-pod (ns=labflow)
  containers: labflow-api(main)
  restart  : Always | gracePeriod=30s
  status   : PASS (không trùng containerPort khai báo, mọi ảnh đã ghim tag)

[FILE] labflow-sidecar-pod.yaml
  resource : v1 Pod/labflow-sidecar-pod (ns=labflow)
  containers: init-config(init), log-forwarder(native-sidecar), labflow-api(main)
  restart  : Always | gracePeriod=30s
  status   : PASS (không trùng containerPort khai báo, mọi ảnh đã ghim tag)

[FILE] labflow-port-conflict.yaml
  resource : v1 Pod/labflow-port-conflict (ns=labflow)
  containers: labflow-web(main), labflow-proxy(main)
  restart  : Always | gracePeriod=30s
  status   : FAIL (2 lỗi)
    - container "labflow-web" dùng ảnh chưa ghim tag cố định (nginx:latest)
    - trùng cổng 80/TCP trong cùng Network namespace: "labflow-web" và "labflow-proxy"</div>
<p>Notice a useful client detail you can verify yourself: offline without a cluster, <code>kubectl create ... --dry-run=client -o yaml</code> works cleanly, whereas <code>kubectl run ... --dry-run=client</code> tries to contact the API server for resource discovery and only works once your <code>kind</code> cluster is running.</p>

<h4>Part B (Type 1 — Node simulation): read <code>labflow-sidecar-pod.yaml</code> and trace all three lifecycle scenarios</h4>
<p>Run <code>chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code>. This is a <strong>simulation (not real Kubernetes)</strong> that reads our exact <code>labflow-sidecar-pod.yaml</code> file via <code>js-yaml</code> and applies the official declaration-order startup, native sidecar shutdown, <code>CrashLoopBackOff</code> (immediate 0s restart on first crash, then 10s → 300s cap, 10-minute reset), and <code>restartPolicy</code> rules. It intentionally simplifies the clock, CRI/containerd calls, and real CNI networking so you can inspect every transition deterministically:</p>
<pre><code class="language-bash">node chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ và https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/
Phạm vi đơn giản hoá: đồng hồ mô phỏng, không gọi containerd/CRI thật, không mạng CNI/etcd thật.

=== Kịch bản A: Khởi động &amp; tắt êm Pod "labflow-sidecar-pod" (1 init, 1 native sidecar, 1 main) ===
t=   0s | phase=Pending | STATUS=Pending         | READY 0/2 | API server lưu Pod vào etcd; kube-scheduler gán vào worker "labflow-worker"
t=   1s | phase=Pending | STATUS=Init:0/2        | READY 0/2 | kubelet tạo pause/sandbox container → cấp IP 10.244.1.18 (mọi container dùng chung localhost)
t=   2s | phase=Pending | STATUS=Init:0/2        | READY 0/2 | initContainer "init-config" (busybox:1.36) bắt đầu chạy
t=   4s | phase=Pending | STATUS=Init:1/2        | READY 0/2 | initContainer "init-config" thoát mã 0 (Completed)
t=   5s | phase=Pending | STATUS=PodInitializing | READY 1/2 | native sidecar "log-forwarder" (busybox:1.36, restartPolicy=Always) khởi động theo thứ tự khai báo và sẵn sàng
t=   6s | phase=Running | STATUS=Running         | READY 2/2 | main container "labflow-api" (nginx:1.27) khởi động xong → Pod đạt Running, READY 2/2
t=  11s | phase=Running | STATUS=Terminating     | READY 0/2 | Nhận lệnh xoá Pod (gắn deletionTimestamp, grace=30s) → gỡ 10.244.1.18 khỏi danh sách nhận traffic
t=  12s | phase=Running | STATUS=Terminating     | READY 0/2 | Gửi SIGQUIT (theo STOPSIGNAL của ảnh nginx) tới main "labflow-api" trước → thoát êm mã 0
t=  13s | phase=Running | STATUS=Terminating     | READY 0/2 | Sau khi main đã dừng, gửi SIGTERM tới native sidecar "log-forwarder" → bẫy trap đón TERM và thoát mã 0
t=  14s | phase=Deleted | STATUS=Removed         | READY 0/2 | Mọi container đã dừng sạch trước mốc 30s; giải phóng sandbox + emptyDir và gỡ đối tượng Pod khỏi etcd

=== Kịch bản B: Container chính lỗi lúc khởi động → lần đầu bật lại ngay (0s), từ lần sau CrashLoopBackOff (10s → 20s → … → 300s) ===
t=   2s | container=labflow-api | exit=1 (Error) | RESTARTS=0 | IP vẫn là 10.244.1.18 | chờ   0s (lần đầu khởi động lại ngay)
t=   4s | container=labflow-api | exit=1 (Error) | RESTARTS=1 | IP vẫn là 10.244.1.18 | chờ  10s (CrashLoopBackOff)
t=  16s | container=labflow-api | exit=1 (Error) | RESTARTS=2 | IP vẫn là 10.244.1.18 | chờ  20s (CrashLoopBackOff)
t=  38s | container=labflow-api | exit=1 (Error) | RESTARTS=3 | IP vẫn là 10.244.1.18 | chờ  40s (CrashLoopBackOff)
t=  80s | container=labflow-api | exit=1 (Error) | RESTARTS=4 | IP vẫn là 10.244.1.18 | chờ  80s (CrashLoopBackOff)
t= 162s | container=labflow-api | exit=1 (Error) | RESTARTS=5 | IP vẫn là 10.244.1.18 | chờ 160s (CrashLoopBackOff)
t= 324s | container=labflow-api | exit=1 (Error) | RESTARTS=6 | IP vẫn là 10.244.1.18 | chờ 300s (CrashLoopBackOff)
t= 626s | container=labflow-api | exit=1 (Error) | RESTARTS=7 | IP vẫn là 10.244.1.18 | chờ 300s (CrashLoopBackOff)
t=1526s | container=labflow-api | chạy ổn định đủ 600s (10 phút, RESTARTS=8) → kubelet đặt lại bộ đếm backoff

=== Kịch bản C: So sánh restartPolicy (Always vs OnFailure vs Never) khi container thoát mã 0 và mã 1 ===
restartPolicy=Always    | exitCode=0 → kubelet khởi động lại container trên cùng Node | phase=Running (hoặc CrashLoopBackOff nếu sập tiếp)
restartPolicy=Always    | exitCode=1 → kubelet khởi động lại container trên cùng Node | phase=Running (hoặc CrashLoopBackOff nếu sập tiếp)
restartPolicy=OnFailure | exitCode=0 → KHÔNG khởi động lại | phase=Succeeded
restartPolicy=OnFailure | exitCode=1 → kubelet khởi động lại container | phase=Running (hoặc CrashLoopBackOff)
restartPolicy=Never     | exitCode=0 → KHÔNG khởi động lại | phase=Succeeded
restartPolicy=Never     | exitCode=1 → KHÔNG khởi động lại | phase=Failed</div>
<p>Study three crucial details in Scenarios A and B: first, why does Scenario A show <code>READY 2/2</code> when <code>labflow-sidecar-pod.yaml</code> declares <strong>3</strong> containers? Because classic init containers (<code>init-config</code>) run once and exit, so Kubernetes does <strong>not</strong> count them in <code>READY</code>; only long-running containers — native sidecars (<code>log-forwarder</code>) and regular/main containers (<code>labflow-api</code>) — count toward <code>READY</code> (<code>1 + 1 = 2</code>). Second, at <code>t=11s</code>, <code>phase</code> is still <code>Running</code> even while <code>STATUS</code> displays <code>Terminating</code>. Third, in Scenario B, the first crash at <code>t=2s</code> restarts immediately (<code>0s</code> delay) before exponential backoff kicks in from the second crash onward, and across all 8 crashes the Pod IP never leaves <code>10.244.1.18</code> because the pause container never died.</p>

<h4>Part C (Type 1 — real Node HTTP server): watch a LabFlow API handle <code>SIGTERM</code> cleanly</h4>
<p>Your Node.js backend runs as PID 1 inside a Pod. What happens if a student submits a lab room booking (<code>POST /api/bookings</code>, taking 300ms) right when <code>kubelet</code> sends <code>SIGTERM</code>? Run <code>chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code>, which starts a real local HTTP server on <code>127.0.0.1:19911</code>, fires an in-flight booking request, sends <code>SIGTERM</code> mid-request, and proves the server finishes the booking with HTTP 200 and exits cleanly with code <code>0</code> before the 30-second grace period expires:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Core SIGTERM handler inside chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</span>
process.on('SIGTERM', () =&gt; {
  shuttingDown = true;
  console.log('[app] nhận SIGTERM (từ kubelet) → /readyz trả 503, ngừng nhận kết nối mới, đợi request đang dở hoàn tất');
  server.close(() =&gt; {
    console.log('[app] mọi request đang dở đã xong → đóng server sạch, thoát mã 0');
    process.exit(0);
  });
});</code></pre>
<pre><code class="language-bash">node chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code></pre>
<div class="out">[app] PID=58459 lắng nghe http://127.0.0.1:19911
[client] GET /readyz trước SIGTERM → HTTP 200
[app] nhận POST /api/bookings (inFlight=1), đang ghi đơn đặt phòng (300ms)...
[kubelet-demo] gửi SIGTERM tới PID 1 của container (giả lập kubectl delete pod)
[app] nhận SIGTERM (từ kubelet) → /readyz trả 503, ngừng nhận kết nối mới, đợi request đang dở hoàn tất
[client] kết quả POST /api/bookings → HTTP 200 {"bookingId":"LAB-101","status":"confirmed"}
[app] trả 200 xong cho /api/bookings (inFlight=0)
[app] mọi request đang dở đã xong → đóng server sạch, thoát mã 0
[kubelet-demo] container dừng sạch với exitCode=0 sau 3233ms (trước hạn terminationGracePeriodSeconds=30s)</div>
<p>Measured on one run on the authoring machine (macOS arm64, Node v26.8.1 — timings on your machine will vary): the in-flight booking returned HTTP <code>200</code> safely instead of dropping the connection, and the server exited cleanly with code <code>0</code> in <code>3233ms</code> (waiting for the HTTP keep-alive socket to close — still well inside Kubernetes's default 30-second grace period).</p>

<h4>Part D (Type 2 — run on your own <code>kind</code> cluster from Lesson 0.1)</h4>
<p>Once your <code>labflow</code> <code>kind</code> cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a> is up, apply the real Pod manifests and inspect them live:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Ensure the labflow namespace exists, then create both Pods</span>
kubectl create namespace labflow --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f chay/k8s-1-1-pod/labflow-api-pod.yaml
kubectl apply -f chay/k8s-1-1-pod/labflow-sidecar-pod.yaml

<span class="tok-comment"># 2. Watch both Pods come up and inspect which worker node + IP each Pod received</span>
kubectl get pods -n labflow -o wide

<span class="tok-comment"># 3. Inspect lifecycle events (Scheduled, Pulling, Pulled, Created, Started)</span>
kubectl describe pod labflow-sidecar-pod -n labflow

<span class="tok-comment"># 4. Send a request over localhost inside the Pod and read it from the native sidecar's logs</span>
kubectl exec -n labflow labflow-sidecar-pod -c labflow-api -- curl -s -o /dev/null -w "%{http_code}&#92;n" http://127.0.0.1:80/
kubectl logs -n labflow labflow-sidecar-pod -c log-forwarder

<span class="tok-comment"># 5. Prove a bare Pod is NOT self-healing when deleted</span>
kubectl delete pod labflow-api-pod -n labflow
kubectl get pods -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after step 2, <code>labflow-api-pod</code> shows <code>READY 1/1</code> and <code>STATUS Running</code>, while <code>labflow-sidecar-pod</code> shows <code>READY 2/2</code> and <code>STATUS Running</code> (note why it is <code>2/2</code> rather than <code>3/3</code>: the classic init container <code>init-config</code> exits after setup and is not counted in <code>READY</code>, whereas the native sidecar <code>log-forwarder</code> and main container <code>labflow-api</code> are both counted; each Pod lands on <code>labflow-worker</code> or <code>labflow-worker2</code> with its own IP). In step 3, the <code>Events</code> table lists <code>Scheduled</code>, then <code>init-config</code> starting and finishing, followed by <code>log-forwarder</code> and <code>labflow-api</code> starting. In step 4, <code>curl</code> prints <code>200</code> and <code>kubectl logs ... -c log-forwarder</code> displays both the <code>init-config done</code> line and the Nginx access log line for <code>GET /</code>. In step 5, after deleting <code>labflow-api-pod</code>, it disappears permanently from <code>kubectl get pods -n labflow</code> — nothing recreates it. <strong>Done when:</strong> you see the Nginx <code>GET /</code> entry inside <code>log-forwarder</code>'s logs and confirm <code>labflow-api-pod</code> stays gone after deletion.</p></div>

<h3>6. "What if…?", three classic traps, the attacker's angle, and cuongthai.com</h3>
<h4>Quick "What if…?" checks</h4>
<ul>
  <li><strong>What if two containers in the same Pod listen on port 80?</strong> Because they share one Network namespace, the second process hits <code>EADDRINUSE</code> and enters <code>CrashLoopBackOff</code>. Remember that <code>containerPort</code> is only declarative metadata — changing <code>containerPort: 8080</code> alone does <em>not</em> change the port an app binds. To fix the collision, first reconfigure the second app's actual listening port (e.g. <code>listen 8080;</code> in <code>nginx.conf</code> or <code>PORT=8080</code> in Express) and then update <code>containerPort</code> to match — or split the two containers into separate Pods.</li>
  <li><strong>What if your main container crashes inside a Pod — does the Pod IP change?</strong> No. <code>kubelet</code> restarts only that container inside the same sandbox; <code>RESTARTS</code> increments while the Pod IP stays identical. The IP only changes when the <em>Pod itself</em> is deleted and a new Pod is created.</li>
  <li><strong>What if you delete a bare Pod vs a Deployment-managed Pod?</strong> A bare Pod vanishes forever. A Deployment's ReplicaSet immediately notices <code>actual &lt; desired</code> and creates a replacement Pod with a new name and a new IP (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Lesson 2.1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — cramming your entire Docker Compose stack (API + Postgres + Redis) into one Pod.</strong> Beginners sometimes think "one Pod = one Compose file". If you put API, Postgres, and Redis in one Pod, scaling the API to 3 replicas would also spawn 3 separate Postgres instances with separate data, and restarting the Pod to upgrade Express would take your database down too. Keep one main process per Pod; only add a sidecar when it truly scales 1-to-1 with that main container.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>STATUS: Running</code> means your app is healthy and serving users.</strong> A Pod enters phase <code>Running</code> as soon as it is bound to a node and at least one container is running or restarting. Your Express server could be failing its readiness check (<code>READY 0/1</code>) or repeatedly crashing inside a multi-container Pod (<code>READY 1/2</code>) while <code>phase</code> is still <code>Running</code>. Always read <code>READY</code>, <code>RESTARTS</code>, and <code>kubectl describe pod</code> together.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — starting Node.js with <code>npm start</code> (or running <code>node</code> as PID 1 without a <code>SIGTERM</code> handler).</strong> When <code>sh -c "npm start"</code> is PID 1 inside a Pod, <code>SIGTERM</code> from <code>kubelet</code> often stops at the shell/npm wrapper and never reaches your Express process. Switching to exec-form <code>CMD ["node", "dist/server.js"]</code> (or <code>exec</code> in an entrypoint) puts <code>node</code> directly at PID 1, <strong>but that alone is not enough</strong>: in Linux, PID 1 ignores any <code>SIGTERM</code> that has no explicit handler. Without <code>process.on('SIGTERM', ...)</code> inside your app (or a minimal init such as <code>tini</code>), <code>node</code> as PID 1 silently ignores <code>SIGTERM</code>, hangs for the full 30-second <code>terminationGracePeriodSeconds</code>, and gets force-killed by <code>SIGKILL</code> (exit code <code>137</code>), abruptly cutting in-flight user requests.</p></div>

<h4>The attacker's angle — shared boundaries inside a Pod</h4>
<p>Sharing a Network namespace, IPC, and volumes makes sidecars convenient — and makes every extra container in a Pod a direct security risk. If an attacker compromises a third-party log agent or metrics exporter running as a sidecar inside your <code>labflow-api</code> Pod:</p>
<ul>
  <li>They share <code>127.0.0.1</code> with your API, so they can call internal admin/metrics endpoints bound to <code>localhost</code> that you assumed were "private".</li>
  <li>If a volume is mounted writable instead of <code>readOnly: true</code>, they can tamper with files your main app reads; if you turned on <code>shareProcessNamespace: true</code>, they can inspect sibling processes in <code>/proc</code>.</li>
  <li>Dangerous settings such as <code>hostNetwork: true</code> and <code>hostPID: true</code> (Pod-level) or <code>securityContext.privileged: true</code> (container-level) break isolation between the Pod and the underlying Worker Node itself.</li>
</ul>
<p><strong>How to defend:</strong> keep the number of containers per Pod minimal, pin every image tag/digest, mount sidecar log volumes <code>readOnly: true</code> (exactly as we did in <code>labflow-sidecar-pod.yaml</code>), avoid <code>shareProcessNamespace</code>/<code>hostNetwork</code>/<code>hostPID</code>, and run containers as non-root. You will enforce these rules automatically across a cluster using Pod Security Standards in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Lesson 8.3</a> and study container hardening in depth in <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>.</p>

<div class="note-ct"><p><strong>Real-world check against cuongthai.com (and when you do NOT need Kubernetes):</strong> On <strong>18/08/2026</strong>, <code>cuongthai.com</code> (running Cloudflare → Nginx → Docker Compose on a single 6 GB RAM VPS) deployed a backend image built from the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine). The build succeeded, the push succeeded, and the container swap succeeded — then the backend crashed in an endless restart loop, causing <strong>~7 minutes of 502 errors</strong>. Earlier, on <strong>06/07/2026</strong>, a deploy race killed the backend container with <code>Exited (137)</code>. Ask yourself honestly: <em>would moving to a bare Kubernetes Pod have prevented that 18/08/2026 outage?</em> <strong>No!</strong> A bare Pod with <code>restartPolicy: Always</code> would have entered <code>CrashLoopBackOff</code> (immediate restart, then 10s → 20s → 40s…) and stayed down just the same. What actually stops a bad image from taking down users is combining Pods with a <strong>Deployment + Readiness Probe</strong> (Chapters 2 and 6), so the old healthy Pod stays online while the new broken Pod never passes readiness. Meanwhile, on a single VPS like <code>cuongthai.com</code> or an SWP391 capstone project, Docker Compose paired with two lightweight safeguards solves this with zero cluster complexity: a <strong>pre-push image verification gate</strong> (added after the <strong>18/08/2026</strong> incident because a green build does not guarantee the image boots) and a <strong>post-deploy smoke-test</strong> (added after the <strong>02/07/2026</strong> incident to fail deploys whenever a core GET route returns <code>404</code>). You only need Kubernetes Pods + controllers when you need multi-node failover, zero-downtime rolling updates across multiple servers, and standardized platform sidecars.</p></div>

<h3>7. 🏢 How companies do this in production</h3>
<ul>
  <li><strong>No bare Pods in Git:</strong> production Git repositories almost never commit standalone <code>kind: Pod</code> manifests. Every workload is declared through <code>Deployment</code>, <code>StatefulSet</code>, <code>DaemonSet</code>, or <code>Job</code>/<code>CronJob</code>, reviewed via pull request like application code, and deployed through CI or GitOps — never via manual <code>kubectl apply</code> from an engineer's laptop.</li>
  <li><strong>Platform-injected sidecars &amp; Native Sidecar migration:</strong> developers usually write only their main application container; platform tooling (service mesh, secret agent, telemetry collector) injects sidecars automatically at admission time. Teams running Kubernetes 1.33+ are actively migrating Job sidecars to native sidecars (<code>initContainers</code> + <code>restartPolicy: Always</code>) so batch Jobs no longer hang forever.</li>
  <li><strong>Environment isolation &amp; least privilege:</strong> <code>dev</code>, <code>staging</code>, and <code>prod</code> run in separate namespaces or separate clusters; backend engineers get read-only access (<code>get</code>, <code>describe</code>, <code>logs</code>) in production and cannot delete or exec into production Pods without an elevated break-glass ticket.</li>
  <li><strong>Standard incident runbooks &amp; cluster hygiene:</strong> on-call runbooks for <code>CrashLoopBackOff</code> and <code>OOMKilled</code> (exit 137) start with <code>kubectl describe pod</code> and <code>kubectl logs --previous</code> (covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Lesson 1.2</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Lesson 9.1</a>; for distroless images without a shell, teams use ephemeral debug containers in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">Lesson 9.3</a>). Platform teams also budget annual cluster upgrades (each Kubernetes minor release is supported for about one year; as of December 2026, <code>1.35</code>, <code>1.36</code>, and <code>1.37</code> are supported) and track cloud spend per namespace.</li>
</ul>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why does Kubernetes run Pods instead of bare containers, and what do containers inside the same Pod share?"</strong>
    <br><em>Short model answer:</em> A Pod groups one or more tightly coupled containers that must be co-scheduled onto the same Worker Node and scale 1-to-1. Containers in the same Pod share one Network namespace (one IP, <code>localhost</code>, shared port table), IPC namespace, and declared volumes (like <code>emptyDir</code>), while keeping separate root filesystems and separate PID trees by default.
    <br><em>Follow-up "Why?":</em> "What keeps the Pod's IP alive if the main container crashes?" → The hidden pause/sandbox container created by the container runtime holds the network namespace open.
    <br><em>Common mistake:</em> Saying "a Pod is just a Docker container" or claiming containers in a Pod share the same filesystem automatically without declaring a Volume.</li>
  <li><strong>[Junior ~1 year] "What is the difference between a Pod's <code>Phase</code> and a container's state? Why can a Pod show <code>Running</code> while <code>READY</code> is <code>0/1</code>?"</strong>
    <br><em>Short model answer:</em> <code>status.phase</code> is a coarse 5-value summary (<code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code>, <code>Unknown</code>). Each container independently tracks <code>Waiting</code>, <code>Running</code>, or <code>Terminated</code>. A Pod is in phase <code>Running</code> once bound to a node with at least one container created/running/restarting, even if its readiness probe fails (making <code>READY 0/1</code>) or a container is in <code>CrashLoopBackOff</code>.
    <br><em>Follow-up "Why?":</em> "Is <code>Terminating</code> a Pod phase?" → No; it is a display status shown by <code>kubectl</code> when <code>metadata.deletionTimestamp</code> is set while <code>phase</code> is still <code>Running</code>.
    <br><em>Common mistake:</em> Listing <code>CrashLoopBackOff</code> or <code>Terminating</code> as one of the 5 Pod phases.</li>
  <li><strong>[Mid 1–2 years] "When should two containers share a Pod vs run in separate Pods, and what problem do Native Sidecars (stable in 1.33) solve?"</strong>
    <br><em>Short model answer:</em> Share a Pod only for tightly coupled helpers that scale 1-to-1 and need <code>localhost</code> or shared local disk (log shipper, mTLS proxy); keep independent services (API, Postgres, Redis) in separate Pods. Classic sidecars in <code>spec.containers</code> had startup ordering races and kept batch Jobs from completing. Native sidecars (<code>initContainers</code> with <code>restartPolicy: Always</code>) start in declaration order before main containers (pairing with a <code>startupProbe</code> when a proxy must finish listening before the app starts), stay alive alongside them, and terminate automatically after main containers finish.
    <br><em>Follow-up "Why?":</em> "In what order are containers stopped during Pod deletion?" → Main containers receive the stop signal first; native sidecars stop afterward so they can flush remaining logs or proxy final outbound calls.
    <br><em>Common mistake:</em> Putting a database and an API in the same Pod "to save network latency".</li>
  <li><strong>[Senior / SRE 3+ years] "Walk through what happens when <code>kubectl delete pod</code> runs, and explain how <code>CrashLoopBackOff</code> behaves on repeated exit 137 crashes."</strong>
    <br><em>Short model answer:</em> On delete, the API server sets <code>deletionTimestamp</code>; endpoint removal and <code>kubelet</code> shutdown happen in parallel; <code>kubelet</code> sends <code>SIGTERM</code> (or the container image's <code>STOPSIGNAL</code>, e.g. <code>SIGQUIT</code> for official Nginx) to PID 1 (main containers first, then native sidecars) and waits up to <code>terminationGracePeriodSeconds</code> (default 30s) before sending <code>SIGKILL</code> (exit <code>137</code>). On repeated crashes (such as OOMKilled exit 137), <code>kubelet</code> restarts the container on the same node <strong>immediately (0s) on the first failure</strong>, then applies exponential backoff 10s → 20s → 40s → 80s → 160s → cap 300s from subsequent crashes, resetting only after 10 minutes of stable uptime.
    <br><em>Follow-up "Why?":</em> "Why can requests still fail for a brief moment right after <code>kubectl delete pod</code> even if your Node.js app handles <code>SIGTERM</code>?" → Because endpoint removal across kube-proxy/Ingress happens asynchronously in parallel with <code>SIGTERM</code> — which is why production apps pair graceful shutdown with a brief <code>preStop</code> sleep (Lesson 6.4).
    <br><em>Common mistake:</em> Thinking <code>kubectl delete pod</code> waits for all proxies to finish updating before sending <code>SIGTERM</code>, or thinking <code>CrashLoopBackOff</code> reschedules the Pod onto another node.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code> and observe the 2 errors reported on <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code>.</li>
    <li>Edit <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code> to fix the static manifest checks: pin <code>labflow-web</code> to <code>nginx:1.27</code> and change <code>labflow-proxy</code>'s <code>containerPort</code> to <code>8080</code>, then re-run <code>01-gen-and-check-pods.mjs</code> until all 3 manifests print <code>PASS</code>. <strong>Crucial check:</strong> remember <code>PASS</code> only validates declared YAML metadata — changing <code>containerPort</code> does <em>not</em> change which port <code>nginx</code> actually listens on, so on a real cluster both default Nginx containers would still bind port <code>80</code> and hit <code>EADDRINUSE</code> unless you also change the second app's <code>listen</code> config (e.g. <code>listen 8080;</code> in <code>nginx.conf</code>) before matching <code>containerPort</code>.</li>
    <li>Open <code>chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</code> and insert a second classic init container named <code>init-banner</code> (image <code>busybox:1.36</code>) that echoes a line into <code>/var/log/nginx/access.log</code>. You <strong>must</strong> attach the same shared volume as <code>init-config</code> — <code>volumeMounts: [{name: shared-logs, mountPath: /var/log/nginx}]</code> — and place <code>init-banner</code> <strong>before</strong> <code>log-forwarder</code> inside <code>spec.initContainers</code> (<code>initContainers</code> runs strictly in YAML declaration order, and the stock <code>busybox:1.36</code> image has no <code>/var/log/nginx</code> directory: omitting <code>volumeMounts</code> still passes the local Node simulation, but on a real <code>kind</code> cluster <code>init-banner</code> will fail and leave the Pod stuck in <code>Init:CrashLoopBackOff</code>). Re-run <code>node chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code> and confirm Scenario A runs <code>init-config</code> (<code>Init:1/3</code>) → <code>init-banner</code> (<code>Init:2/3</code>) before starting native sidecar <code>log-forwarder</code> (<code>PodInitializing</code>, <code>READY 1/2</code>) and <code>labflow-api</code> (<code>READY 2/2</code>). If you already created <code>labflow-sidecar-pod</code> on your <code>kind</code> cluster before this edit, run <code>kubectl delete pod labflow-sidecar-pod -n labflow</code> first before running <code>kubectl apply</code> again — Kubernetes does not allow adding an <code>initContainer</code> to an existing Pod.</li>
    <li>Run <code>node chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code>. Then test a scratch copy with the <code>process.on('SIGTERM', ...)</code> block commented out: on your laptop, the child <code>node</code> process is <strong>not PID 1</strong>, so the OS terminates it immediately on <code>SIGTERM</code> and cuts the in-flight <code>POST /api/bookings</code> request. Keep the container contrast in mind: inside a Linux container where <code>node</code> <em>is</em> PID 1, omitting <code>process.on('SIGTERM', ...)</code> makes <code>node</code> <strong>ignore</strong> <code>SIGTERM</code> and keep running until <code>kubelet</code> sends <code>SIGKILL</code> (exit <code>137</code>) after 30s.</li>
    <li><em>(If your <code>kind</code> cluster from Lesson 0.1 is running)</em> Run the Part D bash block (remember to run <code>kubectl delete pod labflow-sidecar-pod -n labflow</code> before <code>kubectl apply</code> if you already created that Pod before editing Step 3) and verify <code>kubectl logs -n labflow labflow-sidecar-pod -c log-forwarder</code> prints the init lines and the access log from your <code>curl</code> request.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-gen-and-check-pods.mjs</code> prints <code>PASS</code> for all 3 YAML files (and you understand why a real Nginx container also needs its <code>listen</code> port changed), <code>02-pod-lifecycle-sim.mjs</code> shows <code>init-config</code> (<code>Init:1/3</code>) and <code>init-banner</code> (<code>Init:2/3</code>) completing before <code>log-forwarder</code> starts, and <code>03-graceful-sigterm-server.mjs</code> finishes <code>POST /api/bookings</code> with HTTP <code>200</code> and <code>exitCode=0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pod</span><span class="v">The smallest deployable unit in Kubernetes, wrapping one or more tightly coupled containers scheduled together on one Worker Node.</span></div>
  <div class="kv"><span class="k">Pause / Sandbox container</span><span class="v">A lightweight runtime-managed container that holds the Pod's shared Network and IPC namespaces open across app restarts.</span></div>
  <div class="kv"><span class="k">Init container</span><span class="v">A setup container that runs sequentially in declaration order to completion (exit 0) before main application containers start.</span></div>
  <div class="kv"><span class="k">Native Sidecar</span><span class="v">An <code>initContainer</code> with <code>restartPolicy: Always</code> (stable since Kubernetes 1.33) that starts in declaration order before main containers and stops after them.</span></div>
  <div class="kv"><span class="k">Pod Phase</span><span class="v">One of 5 coarse lifecycle summaries in <code>status.phase</code>: <code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code>, or <code>Unknown</code>.</span></div>
  <div class="kv"><span class="k">restartPolicy</span><span class="v">Pod-level rule (<code>Always</code>, <code>OnFailure</code>, <code>Never</code>) telling <code>kubelet</code> whether to restart exited containers on the same node.</span></div>
  <div class="kv"><span class="k">CrashLoopBackOff</span><span class="v">A container <code>Waiting</code> reason when a container crashes repeatedly: after an immediate 1st restart (0s), <code>kubelet</code> delays retries exponentially (10s → 300s cap, resets after 10 min stable).</span></div>
  <div class="kv"><span class="k">emptyDir</span><span class="v">A Pod-scoped ephemeral volume shared between containers in the same Pod and deleted permanently when the Pod is removed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>Pod</strong> is Kubernetes's atomic scheduling unit: containers in the same Pod share one IP (<code>localhost</code>), one port table, IPC, and declared volumes, while keeping separate filesystems and PID trees by default.</li>
  <li>The hidden <strong>pause/sandbox container</strong> keeps the Pod IP stable across container restarts, but a bare Pod is mortal — if deleted or if its Worker Node dies, nothing recreates it (that is Deployment's job in Lesson 2.1).</li>
  <li>Put two containers in one Pod <strong>only</strong> when they scale 1-to-1 and need <code>localhost</code> or shared local disk; never bundle API, Postgres, and Redis into a single Pod.</li>
  <li>Use classic <strong>init containers</strong> for one-shot setup and <strong>Native Sidecars</strong> (<code>initContainers</code> + <code>restartPolicy: Always</code>, stable since 1.33, plus a <code>startupProbe</code> for proxies) in declaration order so startup and shutdown stay clean.</li>
  <li>Distinguish <strong>Pod Phase</strong> (5 values) from container states (<code>Waiting</code>/<code>Running</code>/<code>Terminated</code>) and <code>READY</code>; handle <code>SIGTERM</code> directly in Node.js as PID 1 (or use <code>tini</code>) so Pods drain in-flight requests cleanly before the 30-second <code>SIGKILL</code> cutoff.</li>
  <li>On a single-VPS setup like <code>cuongthai.com</code>, bare Pods do not magically prevent bad-image outages — what prevents 502s is pairing Pods with Deployments and Readiness Probes, or combining Docker Compose with a pre-push image check and a post-deploy smoke-test.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Official reference for the 5 Pod phases, container states, restartPolicy, CrashLoopBackOff (10s–300s cap, 10-min reset), and termination flow.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Sidecar Containers</span><span class="lc-sub">Official guide to Native Sidecars (initContainers with restartPolicy: Always, stable since 1.33) and how they fix Job shutdown deadlocks.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Architecture</span><span class="lc-sub">Reference for how kube-apiserver, kube-scheduler, kubelet, and containerd work together to schedule and run Pods.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — kubectl Command Reference</span><span class="lc-sub">Complete flags for kubectl apply, get, describe, logs, exec, and dry-run manifest generation.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for process.on('SIGTERM') and http.Server.close() used for graceful Pod shutdown in Node.js backends.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Pod</span>
<h2>Pod là đơn vị triển khai nhỏ nhất — một tổ bếp, một hay nhiều container</h2>
<p class="lead">Ở Docker bạn chạy trực tiếp từng container, nên người mới học thường tưởng Kubernetes sẽ xếp từng container rời lên các máy chủ. Sự thật là không phải vậy. Đơn vị nhỏ nhất mà Kubernetes tạo ra, lập lịch và cấp địa chỉ IP là <strong>Pod (tổ container)</strong> — một lớp vỏ bọc một hay nhiều container gắn chặt với nhau. Trong bài này, bạn sẽ viết manifest Pod đầu tiên, dựng Pod nhiều container gồm init container và native sidecar, đồng thời lần theo trọn vòng đời Pod từ <code>Pending</code> qua <code>CrashLoopBackOff</code> tới tắt êm bằng <code>SIGTERM</code>.</p>

<h3>1. Vì sao Kubernetes điều phối Pod chứ không phải container trần</h3>
<p>Hãy quay lại hình ảnh chuỗi quán ăn do Kubernetes quản lý. Ban quản lý không bao giờ thả một đầu bếp đứng trơ trọi giữa hành lang; họ phân công theo từng <strong>tổ bếp (Pod)</strong> về một chi nhánh (Worker Node). Phần lớn thời gian một tổ chỉ có đúng một bếp trưởng — chính là container ứng dụng chính của bạn (ví dụ API Node.js của LabFlow). Nhưng đôi khi bếp trưởng cần một phụ bếp đứng sát bên cạnh — ví dụ container phụ chuyên gom tệp log hoặc xử lý mã hoá TLS nội bộ. Hai người dùng chung một mặt bàn bếp (volume chia sẻ) và chung một số máy nhánh nội bộ (một địa chỉ IP và <code>localhost</code>). Khi chuyển sang chi nhánh khác, cả tổ bếp đi cùng nhau, không tách rời.</p>
<p>Nếu bạn đã quen Docker Compose, đây là bước chuyển tư duy quan trọng đầu tiên. Trong Compose, mỗi dịch vụ là một container riêng với IP riêng trên mạng bridge; dịch vụ A gọi dịch vụ B qua tên dịch vụ. Còn bên trong <strong>một Pod</strong> của Kubernetes, mọi container luôn chạy trên cùng một Worker Node và chia sẻ ba ranh giới cốt lõi:</p>
<ul>
  <li><strong>Dùng chung một Network namespace (không gian mạng):</strong> cả Pod chỉ có <strong>một địa chỉ IP duy nhất</strong> do plugin CNI của cụm cấp. Các container trong cùng Pod gọi nhau qua <code>127.0.0.1</code> (<code>localhost</code>) và dùng chung một bảng cổng. Hệ quả trực tiếp: <strong>hai container trong cùng một Pod KHÔNG thể cùng mở một cổng</strong> (chẳng hạn cả hai cùng nghe cổng TCP <code>80</code> sẽ gây lỗi <code>EADDRINUSE</code> và sập ngay).</li>
  <li><strong>Dùng chung IPC namespace và các Volume đã khai báo:</strong> các container trong cùng Pod chia sẻ được bộ nhớ liên tiến trình và gắn chung các <code>volumes</code> của Pod (như thư mục tạm <code>emptyDir</code>) để trao đổi tệp mà không cần ổ lưu trữ ngoài.</li>
  <li><strong>Tách biệt hệ thống tệp gốc (rootfs) và cây tiến trình PID (mặc định):</strong> mỗi container vẫn giữ ảnh và thư mục gốc riêng, có PID 1 riêng (trừ khi bạn chủ động bật <code>shareProcessNamespace: true</code>).</li>
</ul>
<p>Ai là người giữ địa chỉ IP và không gian mạng đó không bị mất khi container Node.js của bạn sập và khởi động lại? Đó là một container rất nhỏ, gần như vô hình do container runtime (<code>containerd</code> qua giao thức CRI) khởi động đầu tiên: <strong>pause container (container giữ chỗ / sandbox container)</strong>. Nó hầu như không làm gì ngoài việc ngủ yên để giữ Network namespace của Pod sống mãi. Nhờ nó, dù container ứng dụng chính có sập và khởi động lại năm lần liên tiếp, <strong>địa chỉ IP của Pod vẫn giữ nguyên không đổi</strong>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-7-pod-dockerfile">Hệ điều hành cho lập trình viên · Bài 12.7 — Pod là namespace dùng chung</a>: cách nhân Linux tạo và chia sẻ các namespace <code>net</code>, <code>ipc</code>, <code>mnt</code> bên dưới. Ở bài này ta không lặp lại thao tác nhân Linux mà đi thẳng vào mô hình API Pod của Kubernetes, các mẫu nhiều container và máy trạng thái vòng đời Pod.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vỏ Pod · trên một Worker Node</span><span class="lz-v">Được lập lịch trọn gói lên một Worker Node (vd <code>labflow-worker</code>). Nhận đúng một IP Pod (vd <code>10.244.1.18</code>) do <strong>pause / sandbox container</strong> giữ sống.</span></div>
  <div class="lz-layer"><span class="lz-k">Network &amp; IPC dùng chung</span><span class="lz-v">Mọi container bên trong dùng chung <code>127.0.0.1</code> (<code>localhost</code>) và một bảng cổng duy nhất. Không hai container nào được chiếm trùng cổng TCP/UDP.</span></div>
  <div class="lz-layer"><span class="lz-k">Container 1 · <code>labflow-api</code></span><span class="lz-v">Ảnh ứng dụng chính (<code>nginx:1.27</code> hoặc Express API). Rootfs riêng, PID 1 riêng, nghe cổng <code>80</code>, ghi log vào <code>/var/log/nginx</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Container 2 · <code>log-forwarder</code></span><span class="lz-v">Native sidecar (<code>busybox:1.36</code>). Rootfs riêng, PID 1 riêng, gắn volume dùng chung ở chế độ chỉ đọc (<code>readOnly: true</code>) để đọc nối đuôi log theo thời gian thực.</span></div>
  <div class="lz-layer"><span class="lz-k">Volume dùng chung · <code>emptyDir</code></span><span class="lz-v">Tạo trên đĩa (hoặc RAM) của Node khi Pod được gán lên Node, gắn vào cả hai container, và bị xoá vĩnh viễn khi Pod bị gỡ.</span></div>
</div>

<h4>Bạn đang ở đâu trong cụm</h4>
<p>Nối tiếp <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2 — Kiến trúc cụm trong một hình</a>, đây là các thành phần xử lý khi bạn tạo một Pod: <code>kubectl</code> gửi tệp YAML tới <code>kube-apiserver</code>; <code>kube-apiserver</code> kiểm hợp lệ rồi lưu vào <code>etcd</code> với trường <code>nodeName</code> còn trống; <code>kube-scheduler</code> thấy Pod chưa có nhà nên chấm điểm và ghi <code>spec.nodeName</code> (vd <code>labflow-worker</code>); cuối cùng <code>kubelet</code> trên worker đó nhận việc, gọi <code>containerd</code> qua CRI để dựng pause container rồi kéo ảnh, khởi chạy từng container và báo trạng thái liên tục ngược về <code>kube-apiserver</code>.</p>

<h3>2. Manifest Pod đầu tiên — sinh sạch bằng kubectl và đọc từng dòng</h3>
<p>Mọi đối tượng Kubernetes được mô tả theo kiểu khai báo bằng YAML (bạn sẽ học giải phẫu đầy đủ bốn khối <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code> và <code>kubectl explain</code> ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Bài 1.3</a>, cùng các lệnh thao tác hằng ngày ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Bài 1.2</a>). Với dự án xuyên suốt LabFlow, ta bắt đầu từ manifest Pod một container gọn sạch lưu tại <code>chay/k8s-1-1-pod/labflow-api-pod.yaml</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-api-pod.yaml</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-pod
  namespace: labflow
  labels:
    app: labflow-api
    tier: backend
spec:
  restartPolicy: Always
  terminationGracePeriodSeconds: 30
  containers:
    - name: labflow-api
      image: nginx:1.27
      ports:
        - name: http
          containerPort: 80
          protocol: TCP</code></pre>
<p>Trước khi đọc <code>spec</code>, đừng nhầm hai nghĩa hoàn toàn khác nhau của từ "namespace" trong bài này. <strong>Namespace của nhân Linux</strong> ở Mục 1 (<code>net</code>, <code>ipc</code>, <code>pid</code>) là các tường cách ly ở tầng hệ điều hành bên trong một máy chủ, còn <code>metadata.namespace: labflow</code> ở đây là <strong>Namespace của Kubernetes</strong> — một "ngăn kéo" logic giúp gom nhóm và tách biệt tài nguyên trong cụm (như <code>dev</code>, <code>staging</code>, <code>labflow</code>) để tránh trùng tên và dễ phân quyền hay giới hạn tài nguyên (sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">Bài 1.4</a>).</p>
<p>Bốn chi tiết cực quan trọng bên trong <code>spec</code> bạn cần ghi nhớ ngay từ Pod đầu tiên:</p>
<ol>
  <li><strong>Ghim tag ảnh cụ thể (<code>nginx:1.27</code>):</strong> không bao giờ dùng <code>:latest</code>. Ngoài việc mất tính tái lập khi triển khai, thẻ <code>:latest</code> còn khiến Kubernetes tự đặt <code>imagePullPolicy: Always</code>, rất dễ gây lỗi khi bạn chạy thử ảnh tự build cục bộ trong <code>kind</code>.</li>
  <li><strong><code>ports[].containerPort</code> là thông tin khai báo, KHÔNG phải tường lửa:</strong> ghi <code>containerPort: 80</code> giúp người đọc, Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>) và các công cụ biết tiến trình phục vụ ở cổng nào, đồng thời cho phép gọi theo tên (<code>http</code>). Bỏ trường này không chặn lưu lượng đi vào cổng 80 trong Pod.</li>
  <li><strong><code>restartPolicy: Always</code> (mặc định):</strong> yêu cầu <code>kubelet</code> trên Worker Node tự khởi động lại tiến trình container nếu nó thoát vì bất kỳ lý do gì.</li>
  <li><strong><code>terminationGracePeriodSeconds: 30</code> (mặc định):</strong> thời gian <code>kubelet</code> chờ sau khi gửi tín hiệu <code>SIGTERM</code> trước khi cưỡng bức kết liễu bằng <code>SIGKILL</code>.</li>
</ol>
<div class="callout warn"><p><strong>Pod trần có vòng đời hữu hạn (mortal / ephemeral — chết là hết).</strong> Nếu bạn xoá <code>labflow-api-pod</code>, hoặc máy chủ <code>labflow-worker</code> mất điện, Kubernetes <strong>KHÔNG</strong> tự dựng lại Pod này ở bất kỳ đâu. Trường <code>restartPolicy</code> chỉ khởi động lại <em>container bên trong Pod hiện hữu trên cùng một Node</em>. Vì vậy ngoài đời thật hầu như không ai triển khai trực tiếp <code>kind: Pod</code> trần — mà luôn bọc nó trong <strong>Deployment</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Bài 2.1</a>), <strong>Job</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Bài 2.4</a>) hoặc <strong>StatefulSet</strong> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">Bài 5.2</a>). Ta vẫn phải học vững Pod trần trước vì mọi controller bên trên đều đẻ ra Pod, và mọi ca gỡ lỗi cuối cùng đều chui vào đúng một Pod.</p></div>

<h3>3. Pod nhiều container: Sidecar, Init Container và Native Sidecar (từ 1.33)</h3>
<p>Khi nào nên đặt hai container trong <strong>cùng một Pod</strong>, và khi nào phải tách thành <strong>hai Pod riêng</strong>? Hãy tự hỏi đúng một câu:</p>
<p><strong>"Container B có bắt buộc mở rộng đúng tỉ lệ 1-1 cùng container A và PHẢI nằm trên cùng máy, cùng <code>localhost</code> hoặc cùng thư mục đĩa không?"</strong></p>
<ul>
  <li><strong>CÓ → cùng một Pod:</strong> container gom log đọc tệp mà app chính vừa ghi ra volume <code>emptyDir</code>; proxy nội bộ (như Envoy trong service mesh) chặn lưu lượng trên <code>127.0.0.1</code> để mã hoá mTLS; bộ đồng bộ cấu hình/bí mật ghi tệp mới vào thư mục dùng chung.</li>
  <li><strong>KHÔNG → tách Pod riêng:</strong> Express API, PostgreSQL và Redis. Chúng có tỉ lệ co giãn hoàn toàn khác nhau (vd 4 bản sao API nối chung vào 1 Postgres chính và 1 Redis), nâng cấp khác nhịp, nên bắt buộc là các Pod riêng nói chuyện qua Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>).</li>
</ul>
<p>Kubernetes cung cấp ba vai trò container khác nhau trong một manifest Pod. Hiểu rõ vai trò thứ ba — <strong>Native Sidecar (sidecar gốc)</strong>, ra mắt lần đầu ở bản 1.28 và <strong>ổn định (stable) từ Kubernetes 1.33</strong> — là điểm phân biệt rõ người học theo blog cũ năm 2020 với kỹ sư vận hành cụm hiện đại:</p>
<table>
  <thead>
    <tr>
      <th>Loại container</th>
      <th>Khai báo ở đâu trong YAML</th>
      <th>Thứ tự khởi động &amp; tắt</th>
      <th>Ví dụ dùng thật</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Init Container</strong> (container khởi tạo cổ điển)</td>
      <td><code>spec.initContainers</code> (không đặt <code>restartPolicy</code>)</td>
      <td>Chạy đúng <strong>thứ tự khai báo trong mảng YAML</strong> <code>spec.initContainers</code> trước container chính; mỗi init cổ điển phải thoát mã <code>0</code> thì phần tử kế tiếp mới chạy.</td>
      <td>Sinh tệp cấu hình ban đầu, chỉnh quyền thư mục <code>emptyDir</code>, chờ DNS/cổng TCP dịch vụ phụ thuộc sẵn sàng.</td>
    </tr>
    <tr>
      <td><strong>Native Sidecar</strong> (sidecar gốc, ổn định 1.33+)</td>
      <td><code>spec.initContainers</code> kèm <code>restartPolicy: Always</code></td>
      <td>Khởi động đúng <strong>thứ tự khai báo</strong> cùng các <code>initContainers</code> khác (chờ qua <code>startupProbe</code> nếu có trước khi chạy phần tử kế tiếp), chạy song hành suốt vòng đời, và kubelet tắt nó <strong>sau khi</strong> mọi container chính đã dừng.</td>
      <td>Bộ đẩy log, proxy mTLS/mạng, bộ chuyển đổi metric, proxy xác thực CSDL — chạy gọn cả trên Deployment lẫn Job.</td>
    </tr>
    <tr>
      <td><strong>Container chính (Regular Container)</strong></td>
      <td><code>spec.containers</code></td>
      <td>Khởi động song song sau khi mọi phần tử trong <code>initContainers</code> đã xong hoặc đã lên. Khi tắt Pod, dừng <strong>trước</strong> native sidecar.</td>
      <td>Tiến trình ứng dụng chính của bạn (vd <code>labflow-api</code> Node.js/Express hoặc <code>nginx:1.27</code>).</td>
    </tr>
  </tbody>
</table>
<p><strong>Luật thứ tự bắt buộc:</strong> <code>kubelet</code> chạy mọi phần tử trong <code>spec.initContainers</code> — bao gồm cả init container cổ điển lẫn native sidecar — theo <strong>đúng thứ tự khai báo trong mảng YAML</strong>. Nếu bạn đặt một init container cổ điển <em>sau</em> native sidecar, Kubernetes thật sẽ khởi động sidecar trước rồi mới chạy init container đó.</p>
<p>Vì sao Kubernetes phải sinh ra Native Sidecar khi trước đây người ta vẫn nhét sidecar vào <code>spec.containers</code>? Bởi cách cũ dính hai lỗi kinh điển trên production: (1) <strong>đua tốc độ khởi động (startup race)</strong> — app Node.js bật trước khi sidecar proxy kịp nghe trên <code>localhost</code> nên loạt request đầu tiên lỗi sạch; (2) <strong>treo chết Job</strong> — trong một Job chạy migration CSDL, container migration chạy xong thoát mã <code>0</code>, nhưng sidecar gom log/proxy vẫn chạy mãi không dừng, khiến cả Pod của Job kẹt mãi ở trạng thái <code>Running</code> và không bao giờ hoàn thành. Đặt <code>restartPolicy: Always</code> ngay trong <code>spec.initContainers</code> giải quyết gọn cả hai: <code>kubelet</code> khởi động sidecar trước khi chạy container chính và tự động tắt sidecar sau khi mọi container chính thoát xong. Lưu ý rất quan trọng về đua khởi động: nếu không khai báo <code>startupProbe</code>, <code>kubelet</code> chỉ đợi tiến trình sidecar <em>đã khởi chạy</em> chứ không đợi proxy bên trong kịp mở cổng — vì vậy để triệt tiêu thật sự lỗi đua khởi động với proxy, bạn phải đặt thêm <code>startupProbe</code> cho native sidecar (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a>).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Sandbox</span><span class="lz-t">Khởi tạo Pause container</span><span class="lz-d"><code>containerd</code> dựng Network + IPC namespace dùng chung và CNI cấp một địa chỉ IP cho cả Pod.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Init</span><span class="lz-t"><code>init-config</code> chạy rồi thoát mã 0</span><span class="lz-d">Khai báo đầu tiên trong <code>initContainers</code>: tạo sẵn <code>/var/log/nginx/access.log</code> trong volume <code>emptyDir</code> rồi kết thúc gọn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Sidecar</span><span class="lz-t"><code>log-forwarder</code> chạy nền liên tục</span><span class="lz-d">Khai báo thứ hai với <code>restartPolicy: Always</code>: kubelet khởi động nó (và chờ <code>startupProbe</code> nếu có) rồi mới mở khoá sang bước sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Chính</span><span class="lz-t"><code>labflow-api</code> phục vụ người dùng</span><span class="lz-d">Container chính bật trên cổng <code>80</code> và ghi access log vào volume chung để sidecar đọc nối đuôi ngay lập tức.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Tắt Pod</span><span class="lz-t">Chính tắt trước, sidecar tắt sau</span><span class="lz-d">Khi xoá Pod, kubelet gửi tín hiệu dừng (<code>SIGQUIT</code> theo <code>STOPSIGNAL</code> của <code>nginx:1.27</code>) cho <code>labflow-api</code> trước; chỉ sau khi nó dừng hẳn thì gửi <code>SIGTERM</code> cho <code>log-forwarder</code> — bẫy <code>trap</code> đón tín hiệu này để thoát mã <code>0</code> trước mốc 30s.</span></div>
</div>

<p>Dưới đây là manifest Pod nhiều container đầy đủ lưu tại <code>chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</code>. Hãy để ý <code>log-forwarder</code> gắn volume <code>emptyDir</code> với <code>readOnly: true</code> — nguyên tắc quyền tối thiểu áp ngay bên trong một Pod! (Lưu trữ bền vượt quá vòng đời Pod như PV/PVC sẽ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Bài 5.1 — Volume, PV và PVC</a>.)</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-sidecar-pod
  namespace: labflow
  labels:
    app: labflow-api
    pattern: native-sidecar
spec:
  restartPolicy: Always
  terminationGracePeriodSeconds: 30
  initContainers:
    - name: init-config
      image: busybox:1.36
      command:
        - sh
        - -c
        - touch /var/log/nginx/access.log &amp;&amp; echo "init-config done" &gt;&gt; /var/log/nginx/access.log
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
    - name: log-forwarder
      image: busybox:1.36
      restartPolicy: Always
      command:
        - sh
        - -c
        - "trap 'exit 0' TERM; tail -n +1 -F /var/log/nginx/access.log &amp; wait"
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
          readOnly: true
  containers:
    - name: labflow-api
      image: nginx:1.27
      ports:
        - name: http
          containerPort: 80
          protocol: TCP
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
  volumes:
    - name: shared-logs
      emptyDir: {}</code></pre>
<p><strong>Vì sao <code>log-forwarder</code> phải dùng <code>trap 'exit 0' TERM; ... &amp; wait</code>?</strong> Trong nhân Linux, PID 1 sẽ bỏ qua <code>SIGTERM</code> nếu không tự đăng ký bộ đón tín hiệu (signal handler). Nếu bạn chạy trần <code>tail -n +1 -F ...</code> (hoặc <code>sh</code> ngồi đợi lệnh <code>tail</code> chạy tiền cảnh mà không cài <code>trap</code>), PID 1 sẽ phớt lờ <code>SIGTERM</code> khi xoá Pod, khiến Pod treo đủ 30 giây rồi bị <code>kubelet</code> cưỡng bức kết liễu bằng <code>SIGKILL</code> (mã thoát <code>137</code>). Đẩy <code>tail</code> chạy nền bằng <code>&amp;</code> rồi chờ bằng <code>wait</code> giúp <code>sh</code> (PID 1) nhận <code>SIGTERM</code> ngay lập tức, kích hoạt <code>trap 'exit 0' TERM</code> và thoát sạch mã <code>0</code>. Lưu ý rằng lệnh mẫu tối giản bằng <code>busybox</code> này chỉ thoát ngay chứ không đợi <code>tail</code> đọc hết vài dòng cuối — một bộ đẩy log thật trong sản xuất (như Fluent Bit hay Vector) phải tự xả sạch bộ đệm trong handler đón <code>SIGTERM</code> trước khi thoát.</p>

<h3>4. Vòng đời Pod: Phase, trạng thái Container, RestartPolicy và CrashLoopBackOff</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-1-3-vong-doi">Docker · Bài 1.3 — Vòng đời một container và PID 1</a> và <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker · Bài 11.1 — Chính sách restart</a>: cách một container đơn lẻ khởi động, nhận tín hiệu qua PID 1 và trả mã thoát. Ở đây ta mở rộng sang máy trạng thái của Pod trên Kubernetes: Pod Phase, trạng thái từng container, Condition và cơ chế lùi luỹ thừa <code>CrashLoopBackOff</code>.</p></div>
<p>Người mới rất hay nhầm giữa cột <code>STATUS</code> mà lệnh <code>kubectl get pods</code> in ra với trường <code>status.phase</code> thật sự của Pod. Hãy tách rõ ba tầng trạng thái này trong đầu:</p>
<ol>
  <li><strong>Pod Phase (<code>status.phase</code> — chỉ đúng 5 giá trị):</strong> tóm tắt tổng quan ở mức cao xem Pod đang ở đâu — <code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code> hoặc <code>Unknown</code>. Lưu ý: <code>Terminating</code> và <code>CrashLoopBackOff</code> <strong>KHÔNG PHẢI</strong> là Pod Phase; đó là nhãn hiển thị do <code>kubectl</code> suy ra từ <code>metadata.deletionTimestamp</code> hoặc lý do chờ của container.</li>
  <li><strong>Trạng thái từng Container (Container State — 3 giá trị):</strong> mỗi container trong <code>status.containerStatuses</code> đứng riêng ở một trong ba trạng thái: <code>Waiting</code> (kèm lý do <code>reason</code> như <code>ContainerCreating</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code>), <code>Running</code> (kèm thời điểm <code>startedAt</code>), hoặc <code>Terminated</code> (kèm <code>exitCode</code> và <code>reason</code> như <code>Completed</code>, <code>Error</code>, hoặc <code>OOMKilled</code> — mã thoát <code>137 = 128 + 9</code> do <code>SIGKILL</code>, sẽ đào sâu ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Bài 6.2</a>).</li>
  <li><strong>Pod Conditions (điều kiện Pod):</strong> các mốc đúng/sai như <code>PodScheduled</code>, <code>Initialized</code>, <code>ContainersReady</code> và <code>Ready</code>. Một Pod hoàn toàn có thể đang ở <code>phase: Running</code> nhưng <code>Ready</code> là <code>False</code> (<code>READY 0/1</code>) nếu probe sẵn sàng chưa qua (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a>).</li>
</ol>
<table>
  <thead>
    <tr>
      <th>Pod Phase</th>
      <th>Ý nghĩa chính xác</th>
      <th>Tình huống hay gặp / bước tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Pending</code></td>
      <td>Cụm đã nhận Pod (lưu vào <code>etcd</code>), nhưng một hoặc nhiều container chưa sẵn sàng chạy.</td>
      <td>Đang chờ <code>kube-scheduler</code> (chưa có Node đủ tài nguyên), đang kéo ảnh, hoặc đang chạy <code>initContainers</code>.</td>
    </tr>
    <tr>
      <td><code>Running</code></td>
      <td>Đã gắn lên một Worker Node, mọi container đã được tạo, và ít nhất một container đang chạy, đang khởi động hoặc đang khởi động lại.</td>
      <td>Ứng dụng chạy bình thường — <em>hoặc</em> container chính đang kẹt trong <code>CrashLoopBackOff</code>! Luôn nhìn kèm <code>READY</code> và <code>RESTARTS</code>.</td>
    </tr>
    <tr>
      <td><code>Succeeded</code></td>
      <td>Mọi container đã kết thúc với mã thoát <code>0</code> và sẽ không khởi động lại.</td>
      <td>Đích cuối bình thường của Job chạy lô hoặc Pod một lần có <code>restartPolicy: OnFailure</code> / <code>Never</code>.</td>
    </tr>
    <tr>
      <td><code>Failed</code></td>
      <td>Mọi container đã kết thúc, ít nhất một container thoát khác 0 (hoặc bị hệ thống giết), và sẽ không khởi động lại.</td>
      <td>Pod chạy một lần với <code>restartPolicy: Never</code> thoát mã 1 hoặc 137.</td>
    </tr>
    <tr>
      <td><code>Unknown</code></td>
      <td>Control Plane không lấy được trạng thái của Pod.</td>
      <td>Thường do đứt mạng hoặc <code>kubelet</code> trên Worker Node chứa Pod đã chết.</td>
    </tr>
  </tbody>
</table>

<h4>Cơ chế <code>CrashLoopBackOff</code> và tắt êm (Graceful Shutdown) hoạt động thế nào</h4>
<p>Khi một container sập và <code>restartPolicy</code> cho phép khởi động lại (<code>Always</code>, hoặc <code>OnFailure</code> khi mã thoát khác 0), <strong>ở lần sập đầu tiên <code>kubelet</code> khởi động lại ngay lập tức (chờ 0 giây)</strong>. Nếu container tiếp tục sập ở các lần sau, <code>kubelet</code> không bật lại điên cuồng mãi để đốt CPU; thay vào đó nó chờ theo <strong>độ trễ luỹ thừa (exponential back-off)</strong>: <strong>10s → 20s → 40s → 80s → 160s → chặn trần ở 300s (5 phút)</strong>. Trong lúc đang đếm ngược chờ bật lại, trạng thái container là <code>Waiting</code> với lý do <code>CrashLoopBackOff</code>. Khi container chạy ổn định liên tục đủ <strong>10 phút (600 giây)</strong> mà không sập, <code>kubelet</code> mới đặt lại bộ đếm trễ. (Cây quyết định gỡ lỗi đầy đủ cho <code>Pending</code>, <code>ImagePullBackOff</code> và <code>CrashLoopBackOff</code> ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Bài 9.1</a>.)</p>
<p>Khi bạn xoá một Pod (hoặc controller thay Pod cũ bằng Pod mới), Kubernetes thực hiện quy trình <strong>tắt êm (graceful shutdown)</strong>: API server đóng dấu <code>metadata.deletionTimestamp</code>, địa chỉ IP của Pod được rút khỏi danh sách nhận lưu lượng của Service song song để không nhận thêm request mới, và <code>kubelet</code> gửi tín hiệu dừng tới PID 1 của từng container (container chính trước, native sidecar sau). Mặc định tín hiệu này là <code>SIGTERM</code>, trừ khi ảnh container khai báo <code>STOPSIGNAL</code> khác trong Dockerfile — đáng chú ý là chính ảnh <code>nginx:1.27</code> chính thức dùng trong bài demo này khai <code>STOPSIGNAL SIGQUIT</code> để các worker Nginx trả nốt kết nối đang dở rồi mới dừng. Ứng dụng có tối đa <code>terminationGracePeriodSeconds</code> (mặc định <strong>30 giây</strong>) để xử lý nốt các request đang chạy dở và đóng kết nối CSDL trước khi <code>kubelet</code> gửi <code>SIGKILL</code> (mã thoát <code>137</code>). Ta sẽ ghép thêm hook <code>preStop</code> và Pod Disruption Budget ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Bài 6.4</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pending — Đã nhận, đang lập lịch &amp; khởi tạo</div><div class="lz-nsub">Lưu vào <code>etcd</code> → <code>kube-scheduler</code> chọn Node → <code>kubelet</code> tạo pause container, kéo ảnh và chạy <code>initContainers</code> theo đúng thứ tự khai báo.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Running — Native sidecar &amp; container chính hoạt động</div><div class="lz-nsub">Container chính bật sau khi init xong và native sidecar đã lên. <code>READY</code> chuyển thành <code>2/2</code> khi các container sẵn sàng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff (trạng thái Waiting của container)</div><div class="lz-nsub">Nếu container sập với <code>restartPolicy: Always</code>, lần đầu <code>kubelet</code> bật lại ngay (0s), từ các lần sập sau mới lùi trên <strong>cùng Node &amp; cùng IP Pod</strong> với độ trễ 10s → 20s → 40s → … → 300s (đặt lại sau 10 phút ổn định).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Terminating — SIGTERM/STOPSIGNAL → ân hạn (30s) → SIGKILL</div><div class="lz-nsub">Đóng dấu <code>deletionTimestamp</code>; ngắt lưu lượng tới IP Pod; gửi <code>SIGTERM</code> (hoặc <code>STOPSIGNAL</code> của ảnh, vd <code>SIGQUIT</code> với Nginx) cho container chính trước, native sidecar sau. Quá 30s sẽ bị cưỡng bức <code>SIGKILL</code> (exit 137).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Succeeded / Failed / Gỡ khỏi etcd</div><div class="lz-nsub">Pod bị xoá sẽ bị gỡ hẳn khỏi <code>etcd</code> (kéo theo <code>emptyDir</code> bị xoá sạch). Pod chạy lô dùng <code>OnFailure</code>/<code>Never</code> dừng ở <code>Succeeded</code> (exit 0) hoặc <code>Failed</code> (khác 0).</div></div></div>
</div>

<h3>5. Chạy thử từng bước — sinh manifest thật, mô phỏng vòng đời và thử SIGTERM bằng server Node</h3>
<p>Ta phân tách rạch ròi giữa phần chạy thật ngay trên máy soạn (Loại 1 — có output thật đã kiểm chứng) và chuỗi lệnh để bạn tự gõ trên cụm <code>kind</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> (Loại 2 — không in bảng <code>kubectl get</code> giả).</p>

<h4>Phần A (Loại 1 — chạy ngay với Node 22+): sinh manifest bằng kubectl client &amp; bắt lỗi trùng cổng trong Pod</h4>
<p>Ta cố tình tạo thêm manifest thứ ba <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code> chứa hai lỗi điển hình: hai container trong cùng một Pod cùng khai báo <code>containerPort: 80</code>, và một container dùng thẻ chưa ghim <code>nginx:latest</code>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-1-1-pod/labflow-port-conflict.yaml (cố tình cài 2 lỗi để kiểm tra)</span>
apiVersion: v1
kind: Pod
metadata:
  name: labflow-port-conflict
  namespace: labflow
  labels:
    app: labflow-conflict-demo
spec:
  restartPolicy: Always
  containers:
    - name: labflow-web
      image: nginx:latest
      ports:
        - name: http-a
          containerPort: 80
          protocol: TCP
    - name: labflow-proxy
      image: nginx:1.27
      ports:
        - name: http-b
          containerPort: 80
          protocol: TCP</code></pre>
<p>Chạy <code>chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code>. Chương trình gọi <code>kubectl</code> client thật không cần cụm (<code>KUBECONFIG=tmp/kubeconfig-trong</code>) để sinh manifest Namespace <code>labflow</code>, sau đó đọc cả ba tệp YAML Pod bằng <code>js-yaml</code> để kiểm thẻ ảnh, khai báo native sidecar và trùng cổng trong Network namespace dùng chung:</p>
<pre><code class="language-bash">node chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code></pre>
<div class="out">=== 1. Sinh Namespace bằng kubectl client (không cần cụm) ===
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
spec: {}
status: {}

=== 2. Kiểm tra 3 manifest Pod của bài bằng js-yaml ===

[FILE] labflow-api-pod.yaml
  resource : v1 Pod/labflow-api-pod (ns=labflow)
  containers: labflow-api(main)
  restart  : Always | gracePeriod=30s
  status   : PASS (không trùng containerPort khai báo, mọi ảnh đã ghim tag)

[FILE] labflow-sidecar-pod.yaml
  resource : v1 Pod/labflow-sidecar-pod (ns=labflow)
  containers: init-config(init), log-forwarder(native-sidecar), labflow-api(main)
  restart  : Always | gracePeriod=30s
  status   : PASS (không trùng containerPort khai báo, mọi ảnh đã ghim tag)

[FILE] labflow-port-conflict.yaml
  resource : v1 Pod/labflow-port-conflict (ns=labflow)
  containers: labflow-web(main), labflow-proxy(main)
  restart  : Always | gracePeriod=30s
  status   : FAIL (2 lỗi)
    - container "labflow-web" dùng ảnh chưa ghim tag cố định (nginx:latest)
    - trùng cổng 80/TCP trong cùng Network namespace: "labflow-web" và "labflow-proxy"</div>
<p>Một mẹo nhỏ rất thực tế từ lần thử thật này: khi máy không kết nối cụm nào, <code>kubectl create ... --dry-run=client -o yaml</code> chạy hoàn toàn offline, còn <code>kubectl run ... --dry-run=client</code> vẫn cố hỏi API server để tra nhóm tài nguyên nên chỉ dùng được khi cụm <code>kind</code> của bạn đang bật.</p>

<h4>Phần B (Loại 1 — mô phỏng Node): đọc chính <code>labflow-sidecar-pod.yaml</code> và lần theo 3 kịch bản vòng đời</h4>
<p>Chạy <code>chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code>. Đây là <strong>chương trình MÔ PHỎNG (không phải Kubernetes thật)</strong> đọc trực tiếp tệp <code>labflow-sidecar-pod.yaml</code> bằng <code>js-yaml</code> và áp đúng quy tắc khởi động theo thứ tự khai báo, tắt native sidecar, <code>CrashLoopBackOff</code> (lần sập đầu bật lại ngay 0s, từ lần sau 10s → trần 300s, đặt lại sau 10 phút ổn định) và bảng <code>restartPolicy</code> theo tài liệu chính thức. Chương trình cố ý đơn giản hoá đồng hồ thời gian, bỏ qua lời gọi CRI/containerd và mạng CNI thật để bạn quan sát rành mạch từng chuyển pha:</p>
<pre><code class="language-bash">node chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ và https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/
Phạm vi đơn giản hoá: đồng hồ mô phỏng, không gọi containerd/CRI thật, không mạng CNI/etcd thật.

=== Kịch bản A: Khởi động &amp; tắt êm Pod "labflow-sidecar-pod" (1 init, 1 native sidecar, 1 main) ===
t=   0s | phase=Pending | STATUS=Pending         | READY 0/2 | API server lưu Pod vào etcd; kube-scheduler gán vào worker "labflow-worker"
t=   1s | phase=Pending | STATUS=Init:0/2        | READY 0/2 | kubelet tạo pause/sandbox container → cấp IP 10.244.1.18 (mọi container dùng chung localhost)
t=   2s | phase=Pending | STATUS=Init:0/2        | READY 0/2 | initContainer "init-config" (busybox:1.36) bắt đầu chạy
t=   4s | phase=Pending | STATUS=Init:1/2        | READY 0/2 | initContainer "init-config" thoát mã 0 (Completed)
t=   5s | phase=Pending | STATUS=PodInitializing | READY 1/2 | native sidecar "log-forwarder" (busybox:1.36, restartPolicy=Always) khởi động theo thứ tự khai báo và sẵn sàng
t=   6s | phase=Running | STATUS=Running         | READY 2/2 | main container "labflow-api" (nginx:1.27) khởi động xong → Pod đạt Running, READY 2/2
t=  11s | phase=Running | STATUS=Terminating     | READY 0/2 | Nhận lệnh xoá Pod (gắn deletionTimestamp, grace=30s) → gỡ 10.244.1.18 khỏi danh sách nhận traffic
t=  12s | phase=Running | STATUS=Terminating     | READY 0/2 | Gửi SIGQUIT (theo STOPSIGNAL của ảnh nginx) tới main "labflow-api" trước → thoát êm mã 0
t=  13s | phase=Running | STATUS=Terminating     | READY 0/2 | Sau khi main đã dừng, gửi SIGTERM tới native sidecar "log-forwarder" → bẫy trap đón TERM và thoát mã 0
t=  14s | phase=Deleted | STATUS=Removed         | READY 0/2 | Mọi container đã dừng sạch trước mốc 30s; giải phóng sandbox + emptyDir và gỡ đối tượng Pod khỏi etcd

=== Kịch bản B: Container chính lỗi lúc khởi động → lần đầu bật lại ngay (0s), từ lần sau CrashLoopBackOff (10s → 20s → … → 300s) ===
t=   2s | container=labflow-api | exit=1 (Error) | RESTARTS=0 | IP vẫn là 10.244.1.18 | chờ   0s (lần đầu khởi động lại ngay)
t=   4s | container=labflow-api | exit=1 (Error) | RESTARTS=1 | IP vẫn là 10.244.1.18 | chờ  10s (CrashLoopBackOff)
t=  16s | container=labflow-api | exit=1 (Error) | RESTARTS=2 | IP vẫn là 10.244.1.18 | chờ  20s (CrashLoopBackOff)
t=  38s | container=labflow-api | exit=1 (Error) | RESTARTS=3 | IP vẫn là 10.244.1.18 | chờ  40s (CrashLoopBackOff)
t=  80s | container=labflow-api | exit=1 (Error) | RESTARTS=4 | IP vẫn là 10.244.1.18 | chờ  80s (CrashLoopBackOff)
t= 162s | container=labflow-api | exit=1 (Error) | RESTARTS=5 | IP vẫn là 10.244.1.18 | chờ 160s (CrashLoopBackOff)
t= 324s | container=labflow-api | exit=1 (Error) | RESTARTS=6 | IP vẫn là 10.244.1.18 | chờ 300s (CrashLoopBackOff)
t= 626s | container=labflow-api | exit=1 (Error) | RESTARTS=7 | IP vẫn là 10.244.1.18 | chờ 300s (CrashLoopBackOff)
t=1526s | container=labflow-api | chạy ổn định đủ 600s (10 phút, RESTARTS=8) → kubelet đặt lại bộ đếm backoff

=== Kịch bản C: So sánh restartPolicy (Always vs OnFailure vs Never) khi container thoát mã 0 và mã 1 ===
restartPolicy=Always    | exitCode=0 → kubelet khởi động lại container trên cùng Node | phase=Running (hoặc CrashLoopBackOff nếu sập tiếp)
restartPolicy=Always    | exitCode=1 → kubelet khởi động lại container trên cùng Node | phase=Running (hoặc CrashLoopBackOff nếu sập tiếp)
restartPolicy=OnFailure | exitCode=0 → KHÔNG khởi động lại | phase=Succeeded
restartPolicy=OnFailure | exitCode=1 → kubelet khởi động lại container | phase=Running (hoặc CrashLoopBackOff)
restartPolicy=Never     | exitCode=0 → KHÔNG khởi động lại | phase=Succeeded
restartPolicy=Never     | exitCode=1 → KHÔNG khởi động lại | phase=Failed</div>
<p>Hãy chú ý ba chi tiết đắt giá ở Kịch bản A và B: thứ nhất, vì sao Kịch bản A hiện <code>READY 2/2</code> trong khi <code>labflow-sidecar-pod.yaml</code> khai tới <strong>3</strong> container? Vì init container cổ điển (<code>init-config</code>) chạy xong một lần rồi thoát nên Kubernetes <strong>không</strong> tính nó vào cột <code>READY</code>; chỉ các container chạy bền — native sidecar (<code>log-forwarder</code>) và container chính (<code>labflow-api</code>) — mới được đếm vào <code>READY</code> (<code>1 + 1 = 2</code>). Thứ hai, tại mốc <code>t=11s</code>, <code>phase</code> vẫn là <code>Running</code> dù cột <code>STATUS</code> hiển thị <code>Terminating</code>. Thứ ba, ở Kịch bản B, lần sập đầu tiên tại <code>t=2s</code> được bật lại ngay (<code>0s</code>) trước khi độ trễ lùi luỹ thừa áp dụng từ lần sập thứ hai trở đi, và suốt cả 8 lần sập IP của Pod không hề đổi khỏi <code>10.244.1.18</code> vì pause container vẫn sống nguyên.</p>

<h4>Phần C (Loại 1 — server Node HTTP thật): xem API LabFlow đón <code>SIGTERM</code> tắt êm ra sao</h4>
<p>Backend Node.js của bạn chạy làm PID 1 trong Pod. Chuyện gì xảy ra nếu sinh viên vừa bấm đặt phòng lab (<code>POST /api/bookings</code>, tốn 300ms) đúng lúc <code>kubelet</code> gửi <code>SIGTERM</code>? Chạy <code>chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code> — chương trình bật một server HTTP thật tại <code>127.0.0.1:19911</code>, gửi một đơn đặt phòng đang chạy dở rồi bắn <code>SIGTERM</code> giữa chừng, chứng minh server vẫn hoàn tất đơn với HTTP 200 và thoát mã <code>0</code> sạch sẽ trước mốc 30 giây:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Đoạn đón SIGTERM cốt lõi trong chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</span>
process.on('SIGTERM', () =&gt; {
  shuttingDown = true;
  console.log('[app] nhận SIGTERM (từ kubelet) → /readyz trả 503, ngừng nhận kết nối mới, đợi request đang dở hoàn tất');
  server.close(() =&gt; {
    console.log('[app] mọi request đang dở đã xong → đóng server sạch, thoát mã 0');
    process.exit(0);
  });
});</code></pre>
<pre><code class="language-bash">node chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code></pre>
<div class="out">[app] PID=58459 lắng nghe http://127.0.0.1:19911
[client] GET /readyz trước SIGTERM → HTTP 200
[app] nhận POST /api/bookings (inFlight=1), đang ghi đơn đặt phòng (300ms)...
[kubelet-demo] gửi SIGTERM tới PID 1 của container (giả lập kubectl delete pod)
[app] nhận SIGTERM (từ kubelet) → /readyz trả 503, ngừng nhận kết nối mới, đợi request đang dở hoàn tất
[client] kết quả POST /api/bookings → HTTP 200 {"bookingId":"LAB-101","status":"confirmed"}
[app] trả 200 xong cho /api/bookings (inFlight=0)
[app] mọi request đang dở đã xong → đóng server sạch, thoát mã 0
[kubelet-demo] container dừng sạch với exitCode=0 sau 3233ms (trước hạn terminationGracePeriodSeconds=30s)</div>
<p>Một lần chạy đo thật trên máy soạn (macOS arm64, Node v26.8.1 — thời gian trên máy bạn sẽ khác): đơn đặt phòng đang dở vẫn nhận đủ HTTP <code>200</code> thay vì bị cắt ngang, rồi server đóng sạch với <code>exitCode=0</code> sau <code>3233ms</code> (bao gồm thời gian đóng kết nối keep-alive rảnh — vẫn rất xa ngưỡng cưỡng bức 30 giây của Kubernetes).</p>

<h4>Phần D (Loại 2 — chuỗi lệnh bạn tự gõ trên cụm <code>kind</code> dựng ở Bài 0.1)</h4>
<p>Khi cụm <code>kind</code> tên <code>labflow</code> từ <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> đang chạy trên laptop của bạn, hãy áp chính hai manifest Pod vừa học và quan sát trực tiếp:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Đảm bảo namespace labflow tồn tại, rồi tạo cả hai Pod</span>
kubectl create namespace labflow --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f chay/k8s-1-1-pod/labflow-api-pod.yaml
kubectl apply -f chay/k8s-1-1-pod/labflow-sidecar-pod.yaml

<span class="tok-comment"># 2. Xem cả hai Pod lên trạng thái Running và kiểm tra Worker Node + IP mỗi Pod</span>
kubectl get pods -n labflow -o wide

<span class="tok-comment"># 3. Đọc chuỗi sự kiện vòng đời (Scheduled, Pulling, Pulled, Created, Started)</span>
kubectl describe pod labflow-sidecar-pod -n labflow

<span class="tok-comment"># 4. Gọi thử qua localhost bên trong Pod và đọc log từ native sidecar</span>
kubectl exec -n labflow labflow-sidecar-pod -c labflow-api -- curl -s -o /dev/null -w "%{http_code}&#92;n" http://127.0.0.1:80/
kubectl logs -n labflow labflow-sidecar-pod -c log-forwarder

<span class="tok-comment"># 5. Tự tay kiểm chứng Pod trần KHÔNG tự dựng lại khi bị xoá</span>
kubectl delete pod labflow-api-pod -n labflow
kubectl get pods -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ở bước 2, <code>labflow-api-pod</code> hiện <code>READY 1/1</code> và <code>STATUS Running</code>, còn <code>labflow-sidecar-pod</code> hiện <code>READY 2/2</code> và <code>STATUS Running</code> (chú ý vì sao là <code>2/2</code> chứ không phải <code>3/3</code>: init container cổ điển <code>init-config</code> chạy xong là thoát nên không tính vào <code>READY</code>, chỉ native sidecar <code>log-forwarder</code> và container chính <code>labflow-api</code> mới được đếm; mỗi Pod nằm trên <code>labflow-worker</code> hoặc <code>labflow-worker2</code> với IP riêng). Ở bước 3, bảng <code>Events</code> liệt kê <code>Scheduled</code>, tiếp theo là <code>init-config</code> chạy và kết thúc, rồi <code>log-forwarder</code> và <code>labflow-api</code> lần lượt khởi động. Ở bước 4, <code>curl</code> trả <code>200</code> và lệnh <code>kubectl logs ... -c log-forwarder</code> in ra cả dòng <code>init-config done</code> lẫn dòng access log của Nginx cho yêu cầu <code>GET /</code>. Ở bước 5, sau khi xoá <code>labflow-api-pod</code>, nó biến mất hẳn khỏi <code>kubectl get pods -n labflow</code> — không có gì tạo lại. <strong>Đạt khi:</strong> bạn nhìn thấy dòng log <code>GET /</code> xuất hiện trong log của container sidecar <code>log-forwarder</code> và xác nhận <code>labflow-api-pod</code> không tự mọc lại sau khi xoá.</p></div>

<h3>6. "Nếu… thì sao?", ba cái bẫy kinh điển, góc kẻ xấu và đối chiếu cuongthai.com</h3>
<h4>Hỏi nhanh "Nếu… thì sao?"</h4>
<ul>
  <li><strong>Nếu hai container trong cùng một Pod đều mở cổng 80 thì sao?</strong> Vì dùng chung Network namespace, tiến trình bật sau sẽ dính lỗi <code>EADDRINUSE</code> và rơi vào <code>CrashLoopBackOff</code>. Nhớ rằng <code>containerPort</code> chỉ là thông tin khai báo — tự sửa <code>containerPort: 8080</code> trong YAML <em>không</em> đổi cổng nghe thật của app. Cách sửa đúng là đổi cấu hình cổng nghe của chính ứng dụng thứ hai trước (vd <code>listen 8080;</code> trong <code>nginx.conf</code> hoặc <code>PORT=8080</code> ở Express) rồi mới cập nhật <code>containerPort</code> cho khớp — hoặc tách sang hai Pod riêng.</li>
  <li><strong>Nếu container chính sập bên trong Pod, địa chỉ IP của Pod có đổi không?</strong> Không. <code>kubelet</code> chỉ khởi động lại container bị sập trong cùng hộp sandbox; cột <code>RESTARTS</code> tăng lên còn IP Pod giữ nguyên. IP chỉ đổi khi <em>cả Pod</em> bị xoá và một Pod mới được tạo ra.</li>
  <li><strong>Nếu bạn chạy <code>kubectl delete pod</code> với Pod trần so với Pod thuộc Deployment thì khác gì?</strong> Pod trần biến mất vĩnh viễn. Với Pod do Deployment quản lý, ReplicaSet phát hiện ngay số lượng thực tế nhỏ hơn mong muốn và dựng bù một Pod mới mang tên mới, IP mới (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Bài 2.1</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét cả file Docker Compose (API + PostgreSQL + Redis) vào chung một Pod.</strong> Người mới từ Docker Compose hay hiểu nhầm "1 Pod = 1 file Compose". Nếu gom API, Postgres và Redis vào chung một Pod, lúc muốn nâng API lên 3 bản sao bạn sẽ vô tình đẻ ra 3 Postgres rời rạc khác dữ liệu, và mỗi lần nâng cấp code Express bạn làm sập luôn CSDL. Quy tắc vàng: mỗi Pod một dịch vụ chính; chỉ thêm sidecar khi nó thật sự đi cặp 1-1 với dịch vụ đó.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy cột <code>STATUS: Running</code> là yên tâm ứng dụng đang phục vụ bình thường.</strong> Pod chuyển sang pha <code>Running</code> ngay khi đã gắn lên một Node và có ít nhất một container đã tạo đang chạy hoặc đang khởi động lại. Server Express của bạn hoàn toàn có thể đang hỏng readiness probe (<code>READY 0/1</code>) hoặc một container trong Pod nhiều container đang sập liên tục (<code>READY 1/2</code>) trong khi <code>phase</code> vẫn là <code>Running</code>. Luôn đọc đồng thời <code>READY</code>, <code>RESTARTS</code> và <code>kubectl describe pod</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khởi chạy Node.js bằng <code>npm start</code> (hoặc chạy <code>node</code> làm PID 1 mà quên đón <code>SIGTERM</code>).</strong> Khi <code>sh -c "npm start"</code> ngồi ở vị trí PID 1 trong Pod, tín hiệu <code>SIGTERM</code> từ <code>kubelet</code> thường dừng ở lớp shell/npm và không truyền sạch xuống tiến trình Express. Chuyển sang cú pháp exec <code>CMD ["node", "dist/server.js"]</code> (hoặc <code>exec</code> trong entrypoint) đưa <code>node</code> lên thẳng PID 1, <strong>nhưng chừng đó vẫn chưa đủ</strong>: trong nhân Linux, PID 1 sẽ <em>bỏ qua</em> mọi <code>SIGTERM</code> nếu tiến trình không tự đăng ký handler. Thiếu <code>process.on('SIGTERM', ...)</code> trong app (hoặc thiếu tiến trình init gọn như <code>tini</code>), <code>node</code> ở PID 1 sẽ phớt lờ <code>SIGTERM</code>, chạy tiếp đủ 30 giây <code>terminationGracePeriodSeconds</code> rồi bị <code>kubelet</code> giết cưỡng bức bằng <code>SIGKILL</code> (mã thoát <code>137</code>), làm đứt ngang các request người dùng đang gửi.</p></div>

<h4>Góc kẻ xấu — khi container chung nhà trở thành đường tấn công</h4>
<p>Dùng chung Network namespace, IPC và volume giúp sidecar rất tiện — nhưng cũng biến mỗi container phụ trong Pod thành một mặt tiếp xúc bảo mật trực tiếp. Nếu kẻ xấu chiếm được một agent gom log hoặc exporter bên thứ ba có lỗ hổng đang chạy làm sidecar trong Pod <code>labflow-api</code>:</p>
<ul>
  <li>Chúng dùng chung <code>127.0.0.1</code> với API của bạn, nên có thể gọi thẳng các endpoint quản trị/metric nội bộ bạn tưởng "chỉ nghe <code>localhost</code> là an toàn".</li>
  <li>Nếu volume chung bị gắn quyền ghi thay vì <code>readOnly: true</code>, kẻ tấn công sửa được tệp mà app chính đang đọc; nếu bật <code>shareProcessNamespace: true</code>, chúng còn soi được tiến trình hàng xóm qua <code>/proc</code>.</li>
  <li>Các cấu hình nguy hiểm như <code>hostNetwork: true</code>, <code>hostPID: true</code> (ở cấp Pod) và <code>securityContext.privileged: true</code> (ở cấp container) phá vỡ luôn tường cách ly giữa Pod và chính Worker Node bên dưới.</li>
</ul>
<p><strong>Cách phòng:</strong> giữ số container trong mỗi Pod tối giản, ghim tag/digest ảnh rõ ràng, gắn volume log cho sidecar ở chế độ chỉ đọc <code>readOnly: true</code> (đúng như ta làm ở <code>labflow-sidecar-pod.yaml</code>), không bật <code>shareProcessNamespace</code>/<code>hostNetwork</code>/<code>hostPID</code>, và chạy container bằng người dùng không phải root. Bạn sẽ áp tự động các chuẩn này ở cấp cụm qua Pod Security Standards tại <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Bài 8.3</a> và sẽ học kỹ ở <a href="/courses/cloud-container-security">Bảo mật Cloud, Container &amp; Kubernetes</a>.</p>

<div class="note-ct"><p><strong>Đối chiếu thực tế với cuongthai.com (và khi nào KHÔNG cần Kubernetes):</strong> Ngày <strong>18/08/2026</strong>, <code>cuongthai.com</code> (chạy Cloudflare → Nginx → Docker Compose trên một VPS 6 GB RAM) dựng nhầm Dockerfile nền Alpine/musl cho engine Prisma bản glibc — build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận khiến <strong>API chết 502 khoảng bảy phút</strong>. Trước đó ngày <strong>06/07/2026</strong>, hai lượt deploy đua nhau từng làm container backend chết <code>Exited (137)</code>. Thử hỏi thẳng: <em>nếu lúc đó chạy một Pod trần trên Kubernetes thì có tránh được vụ 18/08/2026 không?</em> <strong>KHÔNG!</strong> Pod trần với <code>restartPolicy: Always</code> cũng chỉ rơi vào <code>CrashLoopBackOff</code> (bật lại ngay lần đầu, rồi 10s → 20s → 40s…) và tiếp tục chết 502 như cũ. Thứ thật sự chặn được ảnh hỏng làm sập người dùng là kết hợp Pod với <strong>Deployment + Readiness Probe</strong> (Chương 2 và Chương 6) để Pod cũ đang khoẻ tiếp tục phục vụ trong khi Pod mới lỗi không qua nổi cửa kiểm sẵn sàng. Ngược lại, với hệ một VPS như <code>cuongthai.com</code> hay đồ án SWP391, Docker Compose kèm hai lớp chốt gọn nhẹ đã giải quyết trúng vấn đề mà không gánh thêm chi phí vận hành cụm: một <strong>chốt kiểm ảnh trước khi đẩy</strong> (thêm sau sự cố <strong>18/08/2026</strong> vì "build xanh không có nghĩa là ảnh chạy được") và một <strong>cửa kiểm smoke-test sau deploy</strong> (thêm sau sự cố <strong>02/07/2026</strong> để chặn ngay các route GET cốt lõi trả <code>404</code>). Chỉ đáng dùng Pod + controller Kubernetes khi hệ thống cần chạy nhiều máy chủ, chịu mất nút tự động, cập nhật không gián đoạn và chuẩn hoá sidecar cho cả đội kỹ sư.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Không commit Pod trần vào Git:</strong> kho mã production gần như không bao giờ chứa tệp <code>kind: Pod</code> đứng lẻ. Mọi ứng dụng đều bọc trong <code>Deployment</code>, <code>StatefulSet</code>, <code>DaemonSet</code> hoặc <code>Job</code>/<code>CronJob</code>, nằm trong Git, qua pull request review như mã nguồn, và được đẩy lên cụm qua CI hoặc GitOps — không chạy <code>kubectl apply</code> tay từ laptop lên production.</li>
  <li><strong>Tiêm sidecar tự động &amp; chuyển sang Native Sidecar:</strong> lập trình viên thường chỉ viết container ứng dụng chính; đội nền tảng cấu hình công cụ (service mesh, agent đọc bí mật, bộ gom log/telemetry) tự động tiêm sidecar lúc cụm tiếp nhận Pod. Các đội đang dùng Kubernetes 1.33+ chủ động chuyển sidecar của Job sang native sidecar (<code>initContainers</code> + <code>restartPolicy: Always</code>) để xoá sổ lỗi treo Job.</li>
  <li><strong>Tách môi trường &amp; phân quyền theo vai:</strong> <code>dev</code>, <code>staging</code>, <code>prod</code> tách thành các namespace riêng hoặc cụm riêng; lập trình viên backend chỉ có quyền đọc (<code>get</code>, <code>describe</code>, <code>logs</code>) trên production, không được xoá hay <code>exec</code> vào Pod production nếu không có phiếu duyệt khẩn cấp.</li>
  <li><strong>Runbook sự cố &amp; kỷ luật vận hành cụm:</strong> quy trình trực (runbook) cho <code>CrashLoopBackOff</code> và <code>OOMKilled</code> (exit 137) luôn mở đầu bằng <code>kubectl describe pod</code> và <code>kubectl logs --previous</code> (học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Bài 1.2</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Bài 9.1</a>; với ảnh tối giản không có shell thì dùng container gỡ lỗi tạm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">Bài 9.3</a>). Đội nền tảng cũng lên lịch nâng cấp cụm định kỳ hằng năm (mỗi bản minor chỉ được vá khoảng một năm; tính đến tháng 12/2026 các nhánh đang hỗ trợ là <code>1.35</code>, <code>1.36</code>, <code>1.37</code>) và theo dõi chi phí theo từng namespace.</li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Vì sao Kubernetes quản lý theo Pod chứ không chạy container trực tiếp, và các container trong cùng Pod dùng chung những gì?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Pod gom một hay nhiều container gắn bó chặt cần được lập lịch lên cùng một Worker Node và mở rộng đúng tỉ lệ 1-1. Các container trong cùng Pod dùng chung một Network namespace (một IP, <code>localhost</code>, một bảng cổng), IPC namespace và các Volume đã khai báo (như <code>emptyDir</code>), nhưng mặc định vẫn tách riêng hệ thống tệp gốc (rootfs) và cây PID.
    <br><em>Câu hỏi đào sâu "Vì sao?":</em> "Cái gì giữ cho IP của Pod không đổi khi container chính sập?" → Pause/sandbox container do container runtime tạo đầu tiên giữ cho Network namespace luôn mở.
    <br><em>Lỗi hay gặp:</em> Trả lời "Pod chỉ là tên gọi khác của Docker container" hoặc nghĩ các container trong Pod mặc định nhìn thấy chung toàn bộ thư mục mà không cần khai báo Volume.</li>
  <li><strong>[Junior ~1 năm] "Pod <code>Phase</code> khác gì trạng thái từng container? Vì sao một Pod hiện <code>Running</code> mà <code>READY</code> vẫn là <code>0/1</code>?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> <code>status.phase</code> chỉ là tóm tắt thô gồm đúng 5 giá trị (<code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code>, <code>Unknown</code>). Trong khi đó mỗi container có trạng thái riêng là <code>Waiting</code>, <code>Running</code> hoặc <code>Terminated</code>. Pod đã vào pha <code>Running</code> ngay khi được gán Node và có ít nhất một container đang chạy/khởi động lại, dù probe sẵn sàng đang trượt (<code>READY 0/1</code>) hay container đang vướng <code>CrashLoopBackOff</code>.
    <br><em>Câu hỏi đào sâu "Vì sao?":</em> "<code>Terminating</code> có phải là một trong 5 Pod Phase không?" → Không; đó chỉ là chuỗi hiển thị của <code>kubectl</code> khi <code>metadata.deletionTimestamp</code> đã được gắn trong lúc <code>phase</code> vẫn là <code>Running</code>.
    <br><em>Lỗi hay gặp:</em> Kể tên <code>CrashLoopBackOff</code> hay <code>Terminating</code> vào danh sách 5 Pod Phase.</li>
  <li><strong>[Mid 1–2 năm] "Khi nào đặt hai container trong cùng Pod, khi nào tách Pod riêng? Native Sidecar (ổn định từ 1.33) giải quyết bài toán gì của sidecar kiểu cũ?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Chỉ ghép chung Pod cho thành phần phụ đi cặp 1-1 và cần <code>localhost</code> hoặc đĩa tạm chung (đẩy log, proxy mTLS); các dịch vụ độc lập (API, Postgres, Redis) phải tách Pod riêng. Sidecar kiểu cũ trong <code>spec.containers</code> bị lỗi đua khởi động với app chính và làm treo mãi các Job chạy một lần. Native sidecar (<code>initContainers</code> kèm <code>restartPolicy: Always</code>) bật đúng thứ tự khai báo trước container chính (gắn thêm <code>startupProbe</code> nếu là proxy cần nghe cổng xong trước khi app chạy), chạy song hành, và tự tắt sau khi mọi container chính thoát.
    <br><em>Câu hỏi đào sâu "Vì sao?":</em> "Khi xoá Pod, container nào nhận tín hiệu dừng trước?" → Container chính dừng trước, native sidecar dừng sau để kịp đẩy nốt các dòng log cuối hoặc hoàn tất lưu lượng proxy ra ngoài.
    <br><em>Lỗi hay gặp:</em> Nhét CSDL và API vào chung một Pod với lý do "cho nhanh mạng localhost".</li>
  <li><strong>[Senior / SRE 3+ năm] "Mô tả từng bước chuyện gì xảy ra khi chạy <code>kubectl delete pod</code>, và <code>CrashLoopBackOff</code> hoạt động thế nào khi container liên tục chết với exit code 137?"</strong>
    <br><em>Trả lời mẫu ngắn:</em> Khi xoá, API server đóng dấu <code>deletionTimestamp</code>; quá trình gỡ IP Pod khỏi endpoint và gửi tín hiệu tắt diễn ra song song; <code>kubelet</code> gửi <code>SIGTERM</code> (hoặc <code>STOPSIGNAL</code> của ảnh, vd <code>SIGQUIT</code> với ảnh Nginx chính thức) tới PID 1 (container chính trước, native sidecar sau) và chờ tối đa <code>terminationGracePeriodSeconds</code> (mặc định 30s) trước khi cưỡng bức <code>SIGKILL</code> (exit <code>137</code>). Khi container sập liên tiếp (vd OOMKilled exit 137), <strong>ở lần sập đầu <code>kubelet</code> bật lại ngay (0s)</strong>, từ các lần sập sau mới lùi theo độ trễ luỹ thừa trên cùng Node 10s → 20s → 40s → 80s → 160s → trần 300s, chỉ đặt lại sau 10 phút chạy ổn định.
    <br><em>Câu hỏi đào sâu "Vì sao?":</em> "Vì sao dù app Node.js đã đón <code>SIGTERM</code> chuẩn, vài request vẫn có thể lỗi đúng khoảnh khắc <code>kubectl delete pod</code>?" → Vì cập nhật bảng định tuyến của kube-proxy/Ingress chạy bất đồng bộ song song với <code>SIGTERM</code> — đó là lý do hệ thống lớn kết hợp thêm độ trễ ngắn trong hook <code>preStop</code> (Bài 6.4).
    <br><em>Lỗi hay gặp:</em> Tưởng <code>kubectl delete pod</code> chờ mọi proxy rút xong IP rồi mới gửi <code>SIGTERM</code>, hoặc tưởng <code>CrashLoopBackOff</code> sẽ tự đẩy Pod sang Node khác.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/k8s-1-1-pod/01-gen-and-check-pods.mjs</code> và đọc kỹ 2 lỗi được báo trên tệp <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code>.</li>
    <li>Mở <code>chay/k8s-1-1-pod/labflow-port-conflict.yaml</code> để sửa hai lỗi khai báo tĩnh: ghim ảnh của <code>labflow-web</code> thành <code>nginx:1.27</code> và đổi <code>containerPort</code> của <code>labflow-proxy</code> sang <code>8080</code>, rồi chạy lại <code>01-gen-and-check-pods.mjs</code> cho tới khi cả 3 manifest đều in <code>PASS</code>. <strong>Điểm kiểm bắt buộc:</strong> nhớ rằng <code>PASS</code> chỉ kiểm phần <em>khai báo trong YAML</em> — sửa <code>containerPort</code> không làm <code>nginx</code> tự đổi cổng nghe, nên trên cụm thật hai container <code>nginx</code> mặc định vẫn cùng nghe cổng <code>80</code> và vẫn dính <code>EADDRINUSE</code> nếu bạn không đổi cấu hình <code>listen</code> thật của app (vd <code>listen 8080;</code> trong <code>nginx.conf</code>) rồi mới sửa <code>containerPort</code> cho khớp.</li>
    <li>Mở <code>chay/k8s-1-1-pod/labflow-sidecar-pod.yaml</code> và chèn thêm một init container cổ điển thứ hai tên <code>init-banner</code> (ảnh <code>busybox:1.36</code>) ghi thêm một dòng vào <code>/var/log/nginx/access.log</code>. <strong>Bắt buộc</strong> gắn <code>volumeMounts: [{name: shared-logs, mountPath: /var/log/nginx}]</code> như <code>init-config</code> và đặt <code>init-banner</code> <strong>trước</strong> <code>log-forwarder</code> trong mảng <code>spec.initContainers</code> (<code>initContainers</code> chạy đúng thứ tự khai báo; còn ảnh gốc <code>busybox:1.36</code> không có sẵn thư mục <code>/var/log/nginx</code> — nếu quên <code>volumeMounts</code>, chương trình mô phỏng vẫn qua nhưng khi chạy thật trên cụm <code>kind</code> ở Phần D, <code>init-banner</code> sẽ lỗi và làm Pod kẹt ở <code>Init:CrashLoopBackOff</code>). Chạy lại <code>node chay/k8s-1-1-pod/02-pod-lifecycle-sim.mjs</code> và kiểm chứng Kịch bản A chạy <code>init-config</code> (<code>Init:1/3</code>) → <code>init-banner</code> (<code>Init:2/3</code>) trước khi bật native sidecar <code>log-forwarder</code> (<code>PodInitializing</code>, <code>READY 1/2</code>) và <code>labflow-api</code> (<code>READY 2/2</code>). Nếu Pod <code>labflow-sidecar-pod</code> đã được tạo từ trước trên cụm <code>kind</code>, bạn phải chạy <code>kubectl delete pod labflow-sidecar-pod -n labflow</code> trước rồi mới <code>kubectl apply</code> lại, vì Kubernetes không cho thêm <code>initContainer</code> vào một Pod đang tồn tại.</li>
    <li>Chạy <code>node chay/k8s-1-1-pod/03-graceful-sigterm-server.mjs</code>. Sau đó thử tạo bản nháp bỏ khối <code>process.on('SIGTERM', ...)</code> rồi chạy lại: trên máy cá nhân, tiến trình con <code>node</code> <strong>không phải PID 1</strong> nên hệ điều hành kết thúc nó ngay khi nhận <code>SIGTERM</code>, làm request <code>POST /api/bookings</code> đang dở bị cắt ngang. Hãy nhớ khác biệt quan trọng khi đóng gói: bên trong container Linux nơi <code>node</code> <em>là</em> PID 1, bỏ handler sẽ khiến <code>node</code> <strong>bỏ qua</strong> <code>SIGTERM</code> và chạy tiếp cho tới khi <code>kubelet</code> bắn <code>SIGKILL</code> (exit <code>137</code>) sau 30 giây.</li>
    <li><em>(Nếu cụm <code>kind</code> ở Bài 0.1 đang bật)</em> Chạy chuỗi lệnh Phần D (nhớ chạy <code>kubectl delete pod labflow-sidecar-pod -n labflow</code> trước khi <code>kubectl apply</code> lại nếu bạn đã tạo Pod đó trước khi sửa ở bước 3) và xác nhận <code>kubectl logs -n labflow labflow-sidecar-pod -c log-forwarder</code> in ra các dòng khởi tạo cùng dòng access log từ lệnh <code>curl</code> của bạn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-gen-and-check-pods.mjs</code> in <code>PASS</code> cho cả 3 tệp YAML (và bạn hiểu rõ trên cụm thật còn phải đổi cấu hình <code>listen</code> của app), <code>02-pod-lifecycle-sim.mjs</code> hiển thị <code>init-config</code> (<code>Init:1/3</code>) và <code>init-banner</code> (<code>Init:2/3</code>) hoàn tất trước khi <code>log-forwarder</code> chạy, và <code>03-graceful-sigterm-server.mjs</code> hoàn tất <code>POST /api/bookings</code> với HTTP <code>200</code> cùng <code>exitCode=0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pod (tổ container)</span><span class="v">Đơn vị triển khai nhỏ nhất của Kubernetes, bọc một hay nhiều container gắn chặt được lập lịch cùng nhau trên một Worker Node.</span></div>
  <div class="kv"><span class="k">Pause / Sandbox container (container giữ chỗ)</span><span class="v">Container nhẹ do container runtime quản lý để giữ Network và IPC namespace của Pod luôn mở xuyên suốt các lần khởi động lại app.</span></div>
  <div class="kv"><span class="k">Init container (container khởi tạo)</span><span class="v">Container chuẩn bị chạy tuần tự đúng thứ tự khai báo tới khi thoát mã 0 trước khi các container ứng dụng chính khởi động.</span></div>
  <div class="kv"><span class="k">Native Sidecar (sidecar gốc)</span><span class="v"><code>initContainer</code> có <code>restartPolicy: Always</code> (ổn định từ Kubernetes 1.33), bật đúng thứ tự khai báo trước container chính và dừng sau container chính.</span></div>
  <div class="kv"><span class="k">Pod Phase (pha vòng đời Pod)</span><span class="v">Một trong 5 giá trị tóm tắt mức cao ở <code>status.phase</code>: <code>Pending</code>, <code>Running</code>, <code>Succeeded</code>, <code>Failed</code> hoặc <code>Unknown</code>.</span></div>
  <div class="kv"><span class="k">restartPolicy (chính sách khởi động lại)</span><span class="v">Quy tắc cấp Pod (<code>Always</code>, <code>OnFailure</code>, <code>Never</code>) báo <code>kubelet</code> có bật lại container đã thoát trên cùng Node hay không.</span></div>
  <div class="kv"><span class="k">CrashLoopBackOff (chờ lùi vòng lặp sập)</span><span class="v">Lý do ở trạng thái <code>Waiting</code> khi container sập liên tiếp: sau lần bật lại ngay đầu tiên (0s), <code>kubelet</code> lùi thời gian bật lại theo luỹ thừa (10s → trần 300s, đặt lại sau 10 phút ổn định).</span></div>
  <div class="kv"><span class="k">emptyDir (thư mục tạm cấp Pod)</span><span class="v">Volume tạm gắn theo vòng đời Pod để các container trong cùng Pod trao đổi tệp, bị xoá vĩnh viễn khi Pod bị gỡ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Pod</strong> là đơn vị lập lịch nhỏ nhất của Kubernetes: các container trong cùng Pod dùng chung một IP (<code>localhost</code>), một bảng cổng, IPC và các volume khai báo, nhưng mặc định tách riêng rootfs và cây PID.</li>
  <li><strong>Pause/sandbox container</strong> giữ IP của Pod ổn định qua các lần khởi động lại container, nhưng Pod trần có vòng đời hữu hạn — bị xoá hoặc mất Node là mất luôn (muốn tự dựng lại phải dùng Deployment ở Bài 2.1).</li>
  <li>Chỉ đặt nhiều container trong một Pod khi chúng mở rộng đúng tỉ lệ 1-1 và cần <code>localhost</code> hoặc đĩa tạm chung; không bao giờ nhét API, PostgreSQL và Redis vào cùng một Pod.</li>
  <li>Dùng <strong>init container</strong> cổ điển cho việc chuẩn bị chạy một lần và <strong>Native Sidecar</strong> (<code>initContainers</code> + <code>restartPolicy: Always</code>, ổn định từ 1.33, kèm <code>startupProbe</code> cho proxy) theo đúng thứ tự khai báo để bảo đảm bật/tắt sạch sẽ.</li>
  <li>Phân biệt rõ <strong>Pod Phase</strong> (5 giá trị) với trạng thái từng container (<code>Waiting</code>/<code>Running</code>/<code>Terminated</code>) và cột <code>READY</code>; luôn đón <code>SIGTERM</code> trực tiếp ở PID 1 trong Node.js (hoặc dùng <code>tini</code>) để hoàn tất request đang dở trước mốc 30 giây <code>SIGKILL</code>.</li>
  <li>Trên hệ một VPS như <code>cuongthai.com</code>, chạy Pod trần không tự chặn được lỗi 502 do ảnh hỏng — thứ ngăn gián đoạn là ghép Pod với Deployment + Readiness Probe, hoặc dùng chốt kiểm ảnh trước khi đẩy kèm cửa kiểm smoke-test sau deploy trên Compose khi quy mô chưa cần cụm.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Pod Lifecycle</span><span class="lc-sub">Tài liệu gốc về 5 Pod Phase, trạng thái container, restartPolicy, CrashLoopBackOff (trần 300s, đặt lại sau 10 phút) và quy trình tắt Pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Sidecar Containers</span><span class="lc-sub">Hướng dẫn chính thức về Native Sidecar (initContainers có restartPolicy: Always, ổn định từ bản 1.33) và cách giải quyết lỗi treo Job.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Cluster Architecture</span><span class="lc-sub">Tra cứu cách kube-apiserver, kube-scheduler, kubelet và containerd phối hợp lập lịch và chạy Pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Tra cứu lệnh kubectl</span><span class="lc-sub">Đầy đủ cờ cho kubectl apply, get, describe, logs, exec và sinh manifest bằng dry-run.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu process.on('SIGTERM') và http.Server.close() để xử lý tắt êm Pod trong backend Node.js.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — kubectl you use every day|||1.2 — kubectl dùng hằng ngày",
      slug: "k8s-1-2-kubectl",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng get/describe/logs/exec đúng thứ tự, đọc -o yaml và jsonpath, sinh manifest bằng dry-run, và làm chủ context/namespace để không bao giờ đánh nhầm cụm.",
      content: `${SL('k8s-01-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Everyday kubectl</span>
<h2>kubectl does one thing: it sends requests to the API server — know what it sends and where, and you control the cluster</h2>
<p class="lead">In the previous lesson you wrote a Pod. This one covers the tool you will type every day: <code>get</code>, <code>describe</code>, <code>logs</code>, <code>exec</code>, reading <code>-o yaml</code> and <code>jsonpath</code>, generating manifests, and above all the <strong>context</strong> (which cluster you are talking to, as whom). Afterwards you can inspect an unfamiliar Pod in a sensible order without deleting things in the wrong environment.</p>

<h3>1. What kubectl is — the phone line to head office</h3>
<p>In our restaurant chain you do not run down to each kitchen yourself. You call <strong>head office</strong>: "list the kitchen teams", "what is wrong with team 3", "dissolve this team". <strong>kubectl</strong>, the Kubernetes command-line tool, is that phone. Head office is the <strong>API server</strong>, the only door into the cluster.</p>
<p>kubectl does not run containers, does not talk to Docker on your laptop, and does not read etcd (the cluster's state store). It reads a configuration file to learn the address and the credentials, sends an <strong>HTTP request</strong>, and draws the answer for you. If you have written REST APIs with Express this is familiar: kubectl is just a client, like Postman that understands Kubernetes.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Reading Logs A–Z · 13.2 — Kubernetes basics for reading logs</a>: <code>kubectl logs -p/-c/-l</code>, events, and how to read <code>CrashLoopBackOff</code> and <code>OOMKilled</code>. The core idea: if a container ran and died, read <code>describe</code> and <code>logs --previous</code>; if it never ran, read events. This lesson does not repeat the log part; it covers the rest of the toolkit.</p></div>
<p>Every command has the same shape: <code>kubectl &lt;verb&gt; &lt;type&gt; &lt;name&gt; &lt;flags&gt;</code>. For example <code>kubectl describe pod labflow-api -n labflow</code> reads as: "describe in detail — a Pod — named labflow-api — in namespace labflow". A <strong>namespace</strong> is a compartment for resources inside one cluster, like a floor in a building; <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a> covers it properly.</p>

<h3>2. Where you are in the cluster</h3>
<p>When you type a command you stand <em>outside</em> the cluster and knock on the control plane (the cluster's brain, met in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">lesson 0.2</a>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · laptop</span><span class="lz-t">kubectl reads kubeconfig</span><span class="lz-d">Where to send, how to authenticate, which namespace by default.</span></div>
  <div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">Who are you? May you?</span><span class="lz-d">Authentication, then authorization (RBAC), then admission control for writes.</span></div>
  <div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">Read or write the object</span><span class="lz-d">Only the API server talks to etcd. <code>get</code> reads, <code>apply</code>/<code>delete</code> write.</span></div>
  <div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">Anything that touches a container</span><span class="lz-d">For <code>logs</code>, <code>exec</code> and <code>port-forward</code> the API server relays to the kubelet (the agent on the node).</span></div>
</div>
<p><strong>Admission control</strong> in step 2 is the step that checks or modifies an object before it is stored: for example it fills in a default value, or rejects a Pod that breaks a cluster rule. Authorization asks "may <em>you</em> do this?"; admission asks "is <em>this object</em> acceptable?".</p>
<p>The <code>scheduler</code> and <code>controller manager</code> do not receive your commands directly. They watch the API server and react after objects change.</p>
<p>Do not just trust the diagram — look at real requests. The file <code>chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code> starts two <strong>fake servers</strong> on <code>127.0.0.1</code> (ports 19921 and 19922), lets the <strong>real kubectl</strong> call them and records every request. This is not a Kubernetes cluster: the returned data is a made-up minimum, so the program never prints kubectl's results, only what kubectl <em>sends</em>. It does not simulate login, RBAC, etcd or the kubelet. The printed banner and section titles are in Vietnamese; "xin nâng cấp" means "asks to upgrade the connection". <strong>Get the files first:</strong> there is no download link; the full contents of every demo file are printed in section 12, "📁 Demo files", near the end of this lesson. Create them as shown there. Run on the authoring machine (macOS arm64, Node 26.8.1, kubectl client 1.34.1). You can run it yourself once kubectl is installed as in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (no cluster needed); run from the folder containing <code>chay/</code>. The two demos that read YAML also need <code>js-yaml</code> 4 (<code>npm install js-yaml@4</code>):</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — máy chủ giả chỉ ghi lại request do kubectl thật gửi đi; tra lệnh tại https://kubernetes.io/docs/reference/kubectl/

=== A. Lần đầu: kubectl hỏi máy chủ "bạn có những loại tài nguyên nào?" rồi mới lấy dữ liệu ===
$ kubectl get pods
  → [lab] GET /api
  → [lab] GET /apis
  → [lab] GET /apis/apps/v1
  → [lab] GET /api/v1
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500</div>
<p>The first time, kubectl asks the server "which resource types do you have?" (<em>discovery</em>) and only then fetches Pods. It caches the answer on disk, so later calls usually skip it. Part C shows what each daily verb turns into:</p>
<div class="out">=== C. Mỗi động từ hằng ngày là một (hay vài) request ===
$ kubectl get pod labflow-api -o yaml
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
$ kubectl describe pod labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/events?fieldSelector=involvedObject.name=labflow-api,involvedObject.namespace=labflow,involvedObject.uid=u1&amp;limit=500
$ kubectl logs labflow-api --tail=20
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api/log?container=api&amp;tailLines=20
$ kubectl exec labflow-api -- node -v
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api/exec?command=node&amp;command=-v&amp;container=api&amp;stderr=true&amp;stdout=true   (xin nâng cấp: websocket)
  → [lab] POST /api/v1/namespaces/labflow/pods/labflow-api/exec?command=node&amp;command=-v&amp;container=api&amp;stderr=true&amp;stdout=true   (xin nâng cấp: SPDY/3.1)
$ kubectl scale deployment/labflow-api --replicas=3
  → [lab] GET /apis/apps/v1/namespaces/labflow/deployments/labflow-api
  → [lab] PATCH /apis/apps/v1/namespaces/labflow/deployments/labflow-api/scale
$ kubectl create namespace thu-nghiem --validate=false
  → [lab] POST /api/v1/namespaces?fieldManager=kubectl-create&amp;fieldValidation=Ignore
$ kubectl delete pod labflow-api --wait=false
  → [lab] DELETE /api/v1/namespaces/labflow/pods/labflow-api</div>
<p>One word before the table: a <strong>subresource</strong> is an extra path under one object, reserved for one particular operation. The Pod itself is <code>…/pods/labflow-api</code>; add <code>/log</code> to read its log or <code>/exec</code> to run a command in it. A Deployment has <code>/scale</code> to change the number of replicas. You can see all three in the requests above.</p>
<table>
<thead><tr><th>You type</th><th>What the requests above show</th></tr></thead>
<tbody>
<tr><td><code>get</code></td><td><code>GET</code> one object or a list. Read only.</td></tr>
<tr><td><code>describe</code></td><td>There is no "describe API". kubectl fetches the Pod, fetches related events, and assembles the text on your machine.</td></tr>
<tr><td><code>logs</code></td><td><code>GET</code> on the <code>pods/log</code> subresource.</td></tr>
<tr><td><code>exec</code></td><td>The <code>pods/exec</code> subresource, asking to upgrade into a two-way stream. kubectl 1.34 tries WebSocket first; the fake server refused, so it fell back to the older SPDY protocol.</td></tr>
<tr><td><code>scale</code></td><td><code>PATCH</code> (partial update) on the <code>scale</code> subresource.</td></tr>
<tr><td><code>create</code> / <code>delete</code></td><td><code>POST</code> to create, <code>DELETE</code> to remove. Delete does not ask for confirmation.</td></tr>
</tbody>
</table>
<p>(<code>--validate=false</code> is there only because the fake server publishes no schema; you do not need it on a real cluster.) To see this on your own cluster, add <code>-v=6</code> to any command and kubectl prints the URLs it calls.</p>

<h3>3. kubeconfig and context — which office are you calling?</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1 — A local cluster with kind</a>: a <code>kubeconfig</code> (by default <code>~/.kube/config</code>) holds three lists, <code>clusters</code> (where), <code>users</code> (who) and <code>contexts</code> (cluster + user + default namespace), and <code>current-context</code> is the one a bare command follows.</p></div>
<p>What is new here: switching contexts by command, merging several files, which value wins, and where the request finally goes.</p>
<p><code>kubectl config …</code> commands only read and write the file, so they run for real even without a cluster. <code>02-context.mjs</code> works on a <strong>copy</strong> of a sample kubeconfig (<code>kubeconfig-hoc.yaml</code>, fake tokens) and never touches your <code>~/.kube</code>:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/02-context.mjs</code></pre>
<div class="out">$ kubectl config get-contexts
CURRENT   NAME           CLUSTER        AUTHINFO        NAMESPACE
*         kind-labflow   kind-labflow   hoc-vien        labflow
          prod-gia       prod-gia       quan-tri-prod   labflow
$ kubectl config current-context
kind-labflow

--- đổi context ---
$ kubectl config use-context prod-gia
Switched to context "prod-gia".
$ kubectl config current-context
prod-gia
$ kubectl config use-context kind-labflow
Switched to context "kind-labflow".

--- đổi namespace mặc định của context đang dùng ---
$ kubectl config set-context --current --namespace=kube-system
Context "kind-labflow" modified.
$ kubectl config view --minify -o 'jsonpath={..namespace}'
kube-system
$ kubectl config set-context --current --namespace=labflow
Context "kind-labflow" modified.

--- xem cấu hình của riêng context hiện tại (token bị che) ---
$ kubectl config view --minify
apiVersion: v1
clusters:
- cluster:
    server: http://127.0.0.1:19921
  name: kind-labflow
contexts:
- context:
    cluster: kind-labflow
    namespace: labflow
    user: hoc-vien
  name: kind-labflow
current-context: kind-labflow
kind: Config
users:
- name: hoc-vien
  user:
    token: REDACTED</div>
<p>Four commands worth memorising: <code>get-contexts</code> (<code>*</code> marks the selected one), <code>current-context</code>, <code>use-context</code>, and <code>set-context --current --namespace=…</code> (no more typing <code>-n</code>). <code>config view</code> masks tokens as <code>REDACTED</code>; <code>--raw</code> shows them in full — never paste that into a chat or a screenshot.</p>
<p><strong>Several files at once:</strong> the <code>KUBECONFIG</code> environment variable takes a list of files (separated by <code>:</code> on macOS/Linux, <code>;</code> on Windows). kubectl merges them and the value seen <em>first</em> wins — reversing the order changes the current context:</p>
<div class="out">--- gộp hai tệp: KUBECONFIG=tệp1:tệp2 ---
$ kubectl config get-contexts
CURRENT   NAME           CLUSTER        AUTHINFO        NAMESPACE
*         kind-labflow   kind-labflow   hoc-vien        labflow
          ojt-staging    ojt-staging    thuc-tap-sinh   team-a
          prod-gia       prod-gia       quan-tri-prod   labflow
$ kubectl config current-context
kind-labflow

--- đảo thứ tự: KUBECONFIG=tệp2:tệp1 ---
$ kubectl config current-context
ojt-staging</div>
<p>So where does a command finally go? The more specific wins: command-line flags (<code>--kubeconfig</code>, <code>--context</code>, <code>-n</code>) override values from kubeconfig; a context without a namespace means <code>default</code>. Part B of demo 03 proves it with real paths:</p>
<div class="out">=== B. Namespace lấy từ đâu: context, rồi cờ -n, rồi -A (đã giấu bước hỏi danh mục) ===
$ kubectl get pods
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500
$ kubectl get pods -n kube-system
  → [lab] GET /api/v1/namespaces/kube-system/pods?limit=500
$ kubectl get pods -A
  → [lab] GET /api/v1/pods?limit=500
$ kubectl get pods -l app=labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods?labelSelector=app=labflow-api&amp;limit=500</div>
<p>Note: <code>-n</code> changes the <code>/namespaces/…</code> segment; <code>-A</code> (all namespaces) removes it; <code>-l</code> (label filter) is sent to the server so it filters. And here is the most important part of the whole lesson:</p>
<div class="out">=== D. Cùng MỘT lệnh xoá, chỉ khác context đang chọn ===
$ kubectl config use-context prod-gia
$ kubectl delete pod labflow-api --wait=false
  → [prod-gia] DELETE /api/v1/namespaces/labflow/pods/labflow-api

=== E. Ghi rõ --context trên từng lệnh: không phụ thuộc "đang chọn gì" ===
$ kubectl --context kind-labflow delete pod labflow-api --wait=false
  → [lab] DELETE /api/v1/namespaces/labflow/pods/labflow-api</div>
<p>The same line <code>kubectl delete pod labflow-api</code>, character for character, but in part D it lands on the <strong>fake "production" server</strong>. Nothing on the command line tells you.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "this terminal is on the lab cluster".</strong> <code>use-context</code> writes to the kubeconfig file, so it changes <em>every</em> terminal sharing that file, including the window you opened this morning. Avoid it: for writes and deletes spell out <code>--context</code> and <code>-n</code>; scripts must always do so; keep production in a separate kubeconfig file and point <code>KUBECONFIG</code> at it only when needed; show the context in your shell prompt.</p></div>
<div class="note-ct"><p><strong>From cuongthai.com:</strong> on 10/10/2026, running tests and dev on a personal machine with the real R2 keys left test junk in the production bucket (98 files cleaned up by hand). That is not Kubernetes, but it is the same class of mistake: <em>right command, wrong target</em>. The fix then was a sandbox for non-production environments; with kubectl the sandbox is separate contexts and kubeconfig files, plus read-only rights on production.</p></div>

<h3>4. get and describe — scan the list first, then inspect one</h3>
<p><code>get</code> is the roll call. <code>describe</code> is one person's detailed file. A sensible order for a "broken" Pod:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl get pods</div><div class="lz-nsub">Who is unwell? Look at READY, STATUS, RESTARTS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubectl describe pod</div><div class="lz-nsub">What happened? Look at State, Last State, and Events at the bottom.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubectl logs (--previous)</div><div class="lz-nsub">What did the app say before dying?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubectl exec / port-forward</div><div class="lz-nsub">Container is running: check from inside, or call its port.</div></div></div>
</div>
<p>Columns of <code>get pods</code>: <code>READY</code> is ready containers out of the total (<code>1/2</code> means one is not fine); <code>STATUS</code> is a readable summary that may say <code>CrashLoopBackOff</code> or <code>Terminating</code>, not only the phase; a climbing <code>RESTARTS</code> signals a die-and-revive loop. Daily flags:</p>
<pre><code class="language-bash">kubectl get pods -o wide                      # adds the Pod IP and the node it runs on
kubectl get pods -A                           # all namespaces
kubectl get pods -l app=labflow-api --show-labels
kubectl get pods -w                           # watch changes, Ctrl+C to stop
kubectl get pods --field-selector=status.phase!=Running   <span class="tok-comment"># by PHASE only: does not find every broken Pod</span>
kubectl get pods --sort-by=.metadata.creationTimestamp
kubectl get deploy,svc,cm                     # several types at once
kubectl api-resources                         # which types this cluster has, and their short names</code></pre>
<p>(A reference list, not run in this lesson — it needs a cluster; the ordered walkthrough is in section 8.) Note that <code>kubectl get all</code> is <strong>not</strong> "everything": it covers a preselected group of types and leaves out, for instance, ConfigMap, Secret, Ingress and PVC.</p>
<div class="callout warn"><p><strong><code>status.phase!=Running</code> is not a "show me broken Pods" filter.</strong> A Pod whose container is in <code>CrashLoopBackOff</code> usually still has phase <code>Running</code>, so this filter hides it. To find trouble, read the <code>READY</code>, <code>STATUS</code> and <code>RESTARTS</code> columns of <code>get pods</code>. Section 5 illustrates this with a simulation (hand-written sample data, real kubectl jsonpath filtering by phase).</p></div>
<p><code>describe</code> prints text for <em>humans</em>. For a Pod, scan in order: <code>Node</code> (has it been scheduled), <code>Containers</code> (image, <code>State</code>, <code>Last State</code>, <code>Restart Count</code>), <code>Conditions</code>, then <code>Events</code> at the bottom. An <strong>event</strong> is a note from the cluster such as <code>Scheduled</code>, <code>Pulled</code>, <code>Started</code>, <code>BackOff</code>; by default it is kept for only about an hour. For events alone: <code>kubectl events --for pod/&lt;name&gt;</code> or <code>kubectl events --types=Warning</code>. Do not write scripts that slice <code>describe</code> output: its layout is not a contract. Scripts use section 5.</p>

<h3>5. -o yaml and jsonpath — the original record, not the summary</h3>
<p>The <code>get</code> table shows only a few columns. <code>-o yaml</code> returns the whole object the API server holds. Read it as two halves: <code>spec</code> is the <strong>desired state</strong> (you wrote "I want this"), <code>status</code> is the <strong>actual state</strong> (the cluster reports "this is how it is"). Debugging is finding where the halves differ. You will see many fields you never wrote: defaults and information added by the cluster.</p>
<p><strong>jsonpath</strong> (a language for pointing into a JSON structure) pulls exactly the field you need. Four pieces are enough: <code>{.a.b}</code> goes down; <code>[*]</code> every element; <code>{range …}…{end}</code> loops; <code>[?(@.x=="y")]</code> filters.</p>
<p>To practise without a cluster, <code>04-jsonpath.mjs</code> has the real kubectl read a <strong>hand-written sample</strong> Pod list (<code>pods-mau.json</code>, three LabFlow Pods) from a fake server. The data is fake; how kubectl evaluates the expression is real. The headings in the output are Vietnamese; the commands tell you what each one does:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/04-jsonpath.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu mẫu tự viết (pods-mau.json) từ máy chủ giả; chỉ phần định dạng là của kubectl thật, theo https://kubernetes.io/docs/reference/kubectl/

# Chỉ lấy tên
$ kubectl get pods -o name
pod/labflow-api
pod/labflow-worker-thong-bao
pod/labflow-db

# Một trường của mọi Pod, cách nhau bởi dấu cách
$ kubectl get pods -o 'jsonpath={.items[*].metadata.name}'
labflow-api labflow-worker-thong-bao labflow-db

# Mỗi Pod một dòng: tên, phase, node
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{"&#92;t"}{.status.phase}{"&#92;t"}{.spec.nodeName}{"&#92;n"}{end}'
labflow-api	Running	labflow-worker
labflow-worker-thong-bao	Running	labflow-worker2
labflow-db	Pending

# Số lần khởi động lại của từng Pod
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" restarts="}{.status.containerStatuses[0].restartCount}{"&#92;n"}{end}'
labflow-api restarts=0
labflow-worker-thong-bao restarts=4
labflow-db restarts=

# Lọc theo phase: Pod có phase khác Running
$ kubectl get pods -o 'jsonpath={.items[?(@.status.phase!="Running")].metadata.name}'
labflow-db</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "only labflow-db is listed, so the others are healthy".</strong> The filter looks at <code>phase</code> only. <code>labflow-worker-thong-bao</code> is crash-looping (4 restarts) but its phase is still <code>Running</code>, so it is missing from the result. Filtering by phase catches neither <code>CrashLoopBackOff</code> nor a container that is not Ready. Look at the <code>READY</code>/<code>STATUS</code>/<code>RESTARTS</code> columns of <code>get pods</code>, or read <code>containerStatuses[*].ready</code> and <code>state.waiting.reason</code> as in the next query.</p></div>
<p>The next query (its heading means "check each container: ready and why it is waiting") prints both next to the phase:</p>
<div class="out"># Soi từng container: ready và lý do đang chờ
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" phase="}{.status.phase}{" ready="}{.status.containerStatuses[*].ready}{" waiting="}{.status.containerStatuses[*].state.waiting.reason}{"&#92;n"}{end}'
labflow-api phase=Running ready=true waiting=
labflow-worker-thong-bao phase=Running ready=false waiting=CrashLoopBackOff
labflow-db phase=Pending ready= waiting=</div>
<p>Read it line by line: the worker says <code>Running</code> yet <code>ready=false</code> and <code>CrashLoopBackOff</code>. An empty <code>waiting=</code> on <code>labflow-api</code> is fine because it is <code>ready=true</code>. On <code>labflow-db</code> both are empty because it has no container status at all: empty does not mean healthy.</p>
<div class="out"># Vì sao container worker đang chờ
$ kubectl get pods -o 'jsonpath={.items[1].status.containerStatuses[0].state.waiting.reason}{" exit="}{.items[1].status.containerStatuses[0].lastState.terminated.exitCode}'
CrashLoopBackOff exit=1

# Mọi ảnh đang dùng
$ kubectl get pods -o 'jsonpath={.items[*].spec.containers[*].image}'
nginx:1.27 busybox:1.36 postgres:17

# Gõ sai tên trường (phases thay vì phase)
$ kubectl get pods -o 'jsonpath={.items[*].status.phases}'</div>
<p>Two details to remember. Pod <code>labflow-db</code> is <code>Pending</code>, so it has no node and no <code>containerStatuses</code>: those print empty. And in the last query, the typo <code>phases</code> produces <strong>no error</strong>, just silence.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "jsonpath printed nothing, so no Pod is failing".</strong> Empty can mean: no matching object, a misspelled field, or the wrong namespace. By default <code>--allow-missing-template-keys=true</code>, so a missing field is not an error. Before trusting an empty result, print one object with <code>-o yaml</code> to see the real field names, and try the expression with a field that surely exists such as <code>.metadata.name</code>.</p></div>
<p>Two other compact formats: <code>-o name</code> (just <code>type/name</code>, to feed another command) and <code>-o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName</code> (choose your columns). On Windows, PowerShell/cmd quoting differs from bash; if an expression fails, try Git Bash or WSL.</p>

<h3>6. logs, exec, port-forward — when you need to touch the container</h3>
<p><code>logs</code> is covered by the log lesson linked above, so only the minimum: <code>logs &lt;pod&gt;</code>, <code>-f</code> to follow, <code>--tail=50</code>, <code>--since=10m</code>, <code>--previous</code> for the run that died, <code>-c</code> to pick a container.</p>
<p><strong>exec</strong> (run a command inside a running container) is like the <code>docker exec</code> you know:</p>
<pre><code class="language-bash">kubectl exec &lt;pod&gt; -- env                       # run one command and exit
kubectl exec -it &lt;pod&gt; -- sh                    # interactive shell (-i keeps stdin, -t allocates a terminal)
kubectl exec -it &lt;pod&gt; -c &lt;container&gt; -- sh     # multi-container Pod: pick the right one
kubectl port-forward deploy/labflow-api 19940:80   # laptop port 19940 → port 80 of one Pod
kubectl cp &lt;pod&gt;:/tmp/bao-cao.txt ./bao-cao.txt    # copy a file out (the image needs tar)</code></pre>
<p>(Reference block, not run in this lesson — it needs a cluster. Replace <code>&lt;pod&gt;</code> with a real name.) The <code>--</code> separates kubectl's flags from the command run in the container: everything after it belongs to the container. <code>exec</code> needs a running container whose image contains the program you call; for minimal images without <code>sh</code>, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">lesson 9.3</a>. <code>port-forward</code> is a temporary tunnel through the API server for <em>you</em> to test with, not a way to serve users (that is Service and Ingress in chapter 3).</p>
<div class="callout warn"><p><strong>Hand edits inside a container are written in sand.</strong> Files changed through <code>exec</code> live in the container's writable layer; recreate the container and they are gone. Fix it in the right place: source → new image → manifest. Use <code>exec</code> to <em>look</em>.</p></div>

<h3>7. Changing things safely — generate, compare, then apply</h3>
<p>There are two styles. <strong>Imperative</strong> (one action at a time): "create this", "scale to 3". <strong>Declarative</strong> (describe the state): "this file says what I want", then <code>kubectl apply -f</code>. Real work is declarative because the file can live in Git. Imperative commands remain handy to <em>generate a draft</em> with <code>--dry-run=client -o yaml</code> (print only, send nothing). This part runs for real on the authoring machine, no cluster needed:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/01-sinh-manifest.mjs</code></pre>
<div class="out">$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 --port=80 -n labflow --dry-run=client -o yaml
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

$ kubectl create configmap labflow-config --from-literal=LOG_LEVEL=info -n labflow --dry-run=client -o yaml
apiVersion: v1
data:
  LOG_LEVEL: info
kind: ConfigMap
metadata:
  name: labflow-config
  namespace: labflow

$ kubectl set image --local -f chay/k8s-1-2-kubectl/labflow-deploy.yaml nginx=nginx:1.28 -o 'jsonpath=...image'
nginx:1.28
trong tệp trên đĩa vẫn là: nginx:1.27

=== Đọc lại bằng js-yaml ===
labflow-deploy.yaml: apps/v1 Deployment/labflow-api (ns=labflow)
labflow-config.yaml: v1 ConfigMap/labflow-config (ns=labflow)</div>
<p>Look closely at the draft: <code>resources: {}</code>, <code>strategy: {}</code> and <code>status: {}</code> are noise — remove them before committing. <code>set image --local</code> only transforms the file in memory and prints the result; the file on disk is unchanged (the Vietnamese line says "the file on disk still has"). The YAML blocks are explained in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">lesson 1.3</a>; Deployments in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Edit the YAML file</span><span class="lz-d">The file in Git is the original.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">kubectl apply --dry-run=server -f</span><span class="lz-d">The API server validates as if real but stores nothing.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">kubectl diff -f</span><span class="lz-d">See how the cluster differs from the file. Exit code 1 means there are differences.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">kubectl apply -f</span><span class="lz-d">Write the new desired state.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">kubectl get -w / describe</span><span class="lz-d">Check that the actual state caught up.</span></div>
</div>
<p>"<code>apply</code> succeeded" only means the API server <em>accepted</em> the request, not that the app works — so step 5 is not optional. <code>kubectl edit</code> and <code>kubectl scale</code> change the live object directly: fine for practice, but the file in Git does not know, and the next <code>apply</code> may overwrite it. Before a delete you can add <code>--dry-run=client</code> to see what it targets, or <code>-i</code> to be asked first. Avoid <code>--force --grace-period=0</code>: the object is removed from the API without waiting for confirmation that the containers stopped.</p>

<h3>8. Step by step on your kind cluster</h3>
<p>You need the <code>labflow</code> kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. We work in a separate namespace <code>bai-1-2</code> so it can be wiped afterwards, and spell out <code>--context</code> from the start to build the habit. Part one — look:</p>
<pre><code class="language-bash">kubectl config get-contexts
kubectl --context kind-labflow version
kubectl --context kind-labflow create namespace bai-1-2
kubectl --context kind-labflow -n bai-1-2 create deployment labflow-api --image=nginx:1.27 --replicas=2
kubectl --context kind-labflow -n bai-1-2 get pods -o wide
kubectl --context kind-labflow -n bai-1-2 describe deployment labflow-api
kubectl --context kind-labflow -n bai-1-2 describe pods -l app=labflow-api
kubectl --context kind-labflow -n bai-1-2 get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" "}{.status.phase}{"&#92;n"}{end}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> context <code>kind-labflow</code> in the list; <code>version</code> printing both client and server versions; two Pods reaching <code>READY 1/1</code>, <code>STATUS Running</code>, with a cluster node name in <code>NODE</code>; the Events section of the Pod description containing <code>Scheduled</code>, <code>Pulled</code>, <code>Created</code>, <code>Started</code>; jsonpath printing two lines ending in <code>Running</code>. <strong>Done when:</strong> you can say which node each Pod is on. Client and server more than one minor version apart (the middle number, e.g. 34 in 1.34) is outside the supported range.</p></div>
<p>Part two — touch it, then try deleting. We do <em>not</em> run <code>use-context</code> or <code>set-context</code>: both write to the shared kubeconfig file, and if another terminal switches context in the middle, a bare <code>delete</code> goes to a different cluster (the trap in section 3). So every kubectl command carries <code>--context kind-labflow -n bai-1-2</code>.</p>
<p>You need two terminals, because <code>port-forward</code> keeps running and occupies the one it was typed in. <strong>Type <code>curl</code> and every command after it in terminal 2; once <code>curl</code> and <code>logs</code> are done, press Ctrl+C in terminal 1.</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Terminal 1</span><span class="lz-t">exec, then port-forward</span><span class="lz-d">The prompt does not come back: the tunnel is open. Leave it.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 2</span><span class="lz-t">curl, then logs</span><span class="lz-d">Send one request through the tunnel and look for it in the log.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 1</span><span class="lz-t">Ctrl+C</span><span class="lz-d">The tunnel closes. You are done with terminal 1.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 2</span><span class="lz-t">delete a Pod, watch, clean up</span><span class="lz-d">All remaining commands.</span></div>
</div>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-2 exec deploy/labflow-api -- nginx -v
kubectl --context kind-labflow -n bai-1-2 port-forward deploy/labflow-api 19940:80
<span class="tok-comment"># open a SECOND terminal (terminal 2): curl and every command after it go there</span>
curl -i http://127.0.0.1:19940/
kubectl --context kind-labflow -n bai-1-2 logs deploy/labflow-api --tail=5
<span class="tok-comment"># done with curl and logs: go back to terminal 1 and press Ctrl+C to stop port-forward</span>
<span class="tok-comment"># still in terminal 2: take one Pod name from get, then delete it</span>
kubectl --context kind-labflow -n bai-1-2 get pods
kubectl --context kind-labflow -n bai-1-2 delete pod &lt;ten-pod-vua-thay&gt;
kubectl --context kind-labflow -n bai-1-2 get pods
kubectl --context kind-labflow -n bai-1-2 events
<span class="tok-comment"># clean up (a namespace is not inside a namespace, so --context is enough):</span>
kubectl --context kind-labflow delete namespace bai-1-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>exec</code> printing nginx version 1.27; <code>curl</code> returning <code>200</code> with the nginx welcome page. With <code>deploy/…</code>, <code>port-forward</code> and <code>logs</code> each pick only <em>one</em> Pod, possibly not the same one — if the log lacks your request, read the other Pod (<code>kubectl --context kind-labflow -n bai-1-2 logs -l app=labflow-api --prefix</code>). Replace <code>&lt;ten-pod-vua-thay&gt;</code> with the name you just saw. After deleting a Pod there are still two, one with a new name and a young age: the Deployment replaced it, and <code>kubectl --context kind-labflow -n bai-1-2 events</code> shows a creation event (<code>SuccessfulCreate</code>) from the ReplicaSet. <strong>Done when:</strong> you can point out the new Pod, and <code>kubectl --context kind-labflow get namespace bai-1-2</code> after cleanup reports not found (it may take a few seconds).</p></div>

<h3>9. "What if…?", the attacker's view, and cuongthai.com</h3>
<ul>
  <li><strong>What if <code>get pods</code> says "No resources found"?</strong> Check context and namespace first (<code>kubectl config get-contexts</code>), then try <code>-A</code>. Usually you are on the wrong floor; the Pod has not vanished.</li>
  <li><strong>What if the command hangs and then reports connection refused?</strong> The API server is unreachable: the kind cluster is not up (Docker is off) or the context points to a deleted cluster. An error mentioning <code>localhost:8080</code> usually means kubectl found no configuration at all.</li>
  <li><strong>What if it says <code>Forbidden</code>?</strong> You authenticated but lack permission. Ask: <code>kubectl auth can-i delete pods -n &lt;ns&gt;</code>. RBAC is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>.</li>
  <li><strong>What if the server is much newer than kubectl?</strong> kubectl is supported within ±1 minor version of the API server. A real example: kubectl 1.34.1 on the authoring machine is already out of support (December 2026; the three patched branches are 1.35, 1.36, 1.37).</li>
</ul>
<p><strong>The attacker's view.</strong> A kubeconfig is a key: whoever has the admin file can do everything that account may do. The reverse direction is also dangerous and less known: a kubeconfig <em>someone sends you</em> can declare a command to "fetch a token", and kubectl will run it on your machine. <code>05-kubeconfig-la.mjs</code> proves it with a harmless plugin that only writes a trace line:</p>
<pre><code class="language-yaml">users:
  - name: khach
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: node
        args: ["chay/k8s-1-2-kubectl/plugin-vo-hai.mjs"]
        interactiveMode: Never</code></pre>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/05-kubeconfig-la.mjs</code></pre>
<div class="out">
=== Soi kubeconfig-hoc.yaml ===
  cluster kind-labflow: http://127.0.0.1:19921
  cluster prod-gia: http://127.0.0.1:19922
  user hoc-vien: không khai lệnh ngoài (token)
  user quan-tri-prod: không khai lệnh ngoài (token)

=== Soi kubeconfig-la.yaml ===
  cluster cum-mien-phi: https://127.0.0.1:19931
    CẢNH BÁO: tắt kiểm chứng chỉ TLS
  user khach: CẢNH BÁO: sẽ CHẠY LỆNH -&gt; node chay/k8s-1-2-kubectl/plugin-vo-hai.mjs

$ kubectl config view        # chỉ đọc tệp
(chưa có dấu vết — chưa chạy gì)

$ kubectl get pods           # cần "đăng nhập" ⇒ gọi lệnh trong tệp
chương trình trong kubeconfig VỪA CHẠY trên máy bạn, với quyền của bạn</div>
<p>In the Vietnamese output, "CẢNH BÁO" means warning; after <code>config view</code> there is "no trace yet", and after <code>get pods</code> the line says the program in the kubeconfig has just run on your machine with your rights. Viewing the configuration runs nothing; one innocent <code>get pods</code> is enough. This <code>exec</code> mechanism is legitimate (cloud services use it to issue short-lived tokens), so the <strong>defence</strong> is: never use a kubeconfig from an untrusted source; open it and read the <code>users</code> section first; restrict the file to yourself (<code>chmod 600</code>); never commit it or paste it into chat; ask for a least-privilege account instead of borrowing a teammate's admin file. Guard it the way you guard SSH keys (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">SSH keys and config file</a>).</p>
<div class="note-ct"><p><strong>And cuongthai.com?</strong> The site runs Docker Compose on one VPS. On a single machine like that, "what is running, why did it die, look inside" can be done with <code>docker ps</code>, <code>docker inspect</code>, <code>docker logs</code>, <code>docker exec</code> — good enough, no kubectl needed yet (↪ see <a href="/courses/docker/learn?lessonSlug=dk-2-2-quan-sat">observing a container</a>). The 18/08/2026 incident (backend image built with the wrong Dockerfile, endless restarts, API returning 502 for about seven minutes): kubectl would <em>not have prevented</em> it, it only helps you <em>see</em>; prevention is a pre-push image check, or on Kubernetes a rolling update with a readiness probe. kubectl starts paying off with many machines and many people, when you need one shared door with permissions instead of handing SSH keys to the whole team.</p></div>

<h3>10. 🏢 How companies do it</h3>
<ul>
  <li><strong>Production is mostly read-only:</strong> developers get <code>get</code>, <code>describe</code>, <code>logs</code>; <code>exec</code> and <code>delete</code> need other rights or an approval ticket. Reading Secrets is a permission to weigh separately.</li>
  <li><strong>No hand <code>apply</code> to production:</strong> manifests live in Git, are reviewed, then CI or GitOps ships them (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>). An emergency hand fix must go back into Git right away.</li>
  <li><strong>Clearly separated environments:</strong> dev/staging/prod are separate namespaces or clusters, context names state the environment, and production kubeconfig is its own file.</li>
  <li><strong>Runbooks</strong> for <code>CrashLoopBackOff</code>/<code>OOMKilled</code> spell out get → describe → logs --previous, including pasting the output into the incident ticket before events expire.</li>
  <li><strong>Versions and cost:</strong> kubectl is upgraded on the cluster's upgrade schedule (each minor release is patched for about a year); resources are tracked per namespace to see which team spends what.</li>
</ul>

<h3>11. 🎯 Interview questions</h3>
<ol>
  <li><strong>[Intern/Fresher] "How do <code>get</code>, <code>describe</code> and <code>logs</code> differ?"</strong>
    <br><em>Sample:</em> get lists objects with summary status; describe combines one object's details with related events; logs is the container's stdout/stderr.
    <br><em>Follow-up "why":</em> Why does <code>logs</code> not help a Pod stuck in <code>Pending</code>? The container never ran, so there is no log; the reason is in events.
    <br><em>Common mistake:</em> answering "check the logs" to every problem.</li>
  <li><strong>[Fresher → 1 year] "What is a context? How do you avoid deleting production by accident?"</strong>
    <br><em>Sample:</em> a context ties cluster + user + namespace. Prevent mistakes with explicit <code>--context</code>/<code>-n</code>, a separate kubeconfig, the context in the shell prompt, and read-only rights on production.
    <br><em>Follow-up:</em> Why does switching context in one terminal affect another? <code>current-context</code> is written to a shared file.
    <br><em>Common mistake:</em> "I will be careful" without naming any mechanism.</li>
  <li><strong>[1–2 years] "What happens when you run <code>kubectl delete pod</code>?"</strong>
    <br><em>Sample:</em> kubectl sends <code>DELETE</code> to the API server; authentication, authorization; the Pod is marked as terminating, the kubelet sends the stop signal and waits the grace period (30 seconds by default). If a Deployment owns it, the ReplicaSet creates a replacement.
    <br><em>Follow-up:</em> Why does the Pod "keep coming back"? What needs changing is the Deployment (desired state), not the Pod.
    <br><em>Common mistake:</em> saying kubectl "stops the container on that machine".</li>
  <li><strong>[3+ years] "The API server is slow or overloaded; what do you check in how the team uses kubectl?"</strong>
    <br><em>Sample:</em> each command is a real request; a script looping over <code>get -A</code> creates load. Use <code>-w</code> (watch) instead of polling, narrow by namespace and selector so the server returns less, and use <code>-v=6</code> to see the calls.
    <br><em>Follow-up:</em> Why is <code>-l</code> better than <code>get -A | grep</code>? The filter is sent to the server; grep downloads everything and then discards.
    <br><em>Common mistake:</em> not knowing kubectl is just an HTTP client. Also: <code>-v=8</code> prints response bodies, so do not share that output.</li>
</ol>

<h3>12. 📁 Demo files — create these on your machine</h3>
<p>There is no download link: copy each block below into a file with exactly that name. Pick any empty working folder, then:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-1-2-kubectl
npm install js-yaml@4
node chay/k8s-1-2-kubectl/02-context.mjs</code></pre>
<p>Create the files inside <code>chay/k8s-1-2-kubectl/</code> before running the last line, and always run <code>node</code> from the working folder (the one containing <code>chay/</code>), not from inside it: the paths in the code are relative to that folder. Comments are in English here; messages printed by the programs stay in Vietnamese so they match the outputs above.</p>
<h4><code>moi-truong.mjs</code></h4>
<p>Shared helper imported by all five demos: temporary HOME and KUBECONFIG.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Clean environment for kubectl: temporary HOME inside the lesson folder, your ~/.kube is NOT read.</span>
import { mkdirSync, rmSync } from 'node:fs';
export const DIR = 'chay/k8s-1-2-kubectl';
export function taoTam(ten) {
  const tmp = &#96;&#36;{DIR}/.tmp/&#36;{ten}&#96;;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  return tmp;
}
export function envSach(tmp, kubeconfig) {
  const env = { PATH: process.env.PATH, HOME: tmp, USERPROFILE: tmp, KUBECONFIG: kubeconfig ?? &#96;&#36;{tmp}/khong-co&#96; };
  if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot; // Windows needs this variable
  return env;
}
export function donTam(tmp) { rmSync(tmp, { recursive: true, force: true }); }</code></pre>
<h4><code>01-sinh-manifest.mjs</code></h4>
<p>Section 7. It writes <code>labflow-deploy.yaml</code> and <code>labflow-config.yaml</code> itself, so you do not create those two.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01 — Generate manifests with the kubectl client (NO cluster needed), then read them back with js-yaml.</span>
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t01');
const k = (...args) =&gt; execFileSync('kubectl', args, { env: envSach(tmp), encoding: 'utf8' });
const show = (...args) =&gt; console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);

try {
  const a = ['create', 'deployment', 'labflow-api', '--image=nginx:1.27', '--replicas=2',
    '--port=80', '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
  show(...a);
  const dep = k(...a);
  console.log(dep.trimEnd());
  writeFileSync(&#96;&#36;{DIR}/labflow-deploy.yaml&#96;, dep);

  const b = ['create', 'configmap', 'labflow-config', '--from-literal=LOG_LEVEL=info',
    '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
  console.log('');
  show(...b);
  const cm = k(...b);
  console.log(cm.trimEnd());
  writeFileSync(&#96;&#36;{DIR}/labflow-config.yaml&#96;, cm);

  const c = ['set', 'image', '--local', '-f', &#96;&#36;{DIR}/labflow-deploy.yaml&#96;, 'nginx=nginx:1.28',
    '-o', 'jsonpath={.spec.template.spec.containers[0].image}'];
  console.log('');
  console.log(&#96;$ kubectl set image --local -f &#36;{DIR}/labflow-deploy.yaml nginx=nginx:1.28 -o 'jsonpath=...image'&#96;);
  console.log(k(...c).trim());
  console.log(&#96;trong tệp trên đĩa vẫn là: &#36;{yaml.load(readFileSync(&#96;&#36;{DIR}/labflow-deploy.yaml&#96;, 'utf8')).spec.template.spec.containers[0].image}&#96;);

  console.log('&#92;n=== Đọc lại bằng js-yaml ===');
  for (const f of ['labflow-deploy.yaml', 'labflow-config.yaml'])
    for (const d of yaml.loadAll(readFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, 'utf8')))
      console.log(&#96;&#36;{f}: &#36;{d.apiVersion} &#36;{d.kind}/&#36;{d.metadata.name} (ns=&#36;{d.metadata.namespace})&#96;);
} finally { donTam(tmp); }</code></pre>
<h4><code>02-context.mjs</code></h4>
<p>Section 3. Needs <code>kubeconfig-hoc.yaml</code> and <code>kubeconfig-them.yaml</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02 — context and namespace: "kubectl config" only reads/writes FILES, no cluster needed.</span>
import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { delimiter } from 'node:path'; // ':' on macOS/Linux, ';' on Windows
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t02');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg); // work on a copy, the original file stays unchanged
const k = (args, kubeconfig = cfg) =&gt; {
  const hien = args.map((a) =&gt; (a.includes('{') ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;$ kubectl &#36;{hien}&#96;);
  console.log(execFileSync('kubectl', args, { env: envSach(tmp, kubeconfig), encoding: 'utf8' }).trimEnd());
};

try {
  k(['config', 'get-contexts']);
  k(['config', 'current-context']);
  console.log('&#92;n--- đổi context ---');
  k(['config', 'use-context', 'prod-gia']);
  k(['config', 'current-context']);
  k(['config', 'use-context', 'kind-labflow']);
  console.log('&#92;n--- đổi namespace mặc định của context đang dùng ---');
  k(['config', 'set-context', '--current', '--namespace=kube-system']);
  k(['config', 'view', '--minify', '-o', 'jsonpath={..namespace}']);
  k(['config', 'set-context', '--current', '--namespace=labflow']);
  console.log('&#92;n--- xem cấu hình của riêng context hiện tại (token bị che) ---');
  k(['config', 'view', '--minify']);
  console.log('&#92;n--- gộp hai tệp: KUBECONFIG=tệp1:tệp2 ---');
  k(['config', 'get-contexts'], [cfg, &#96;&#36;{DIR}/kubeconfig-them.yaml&#96;].join(delimiter));
  k(['config', 'current-context'], [cfg, &#96;&#36;{DIR}/kubeconfig-them.yaml&#96;].join(delimiter));
  console.log('&#92;n--- đảo thứ tự: KUBECONFIG=tệp2:tệp1 ---');
  k(['config', 'current-context'], [&#96;&#36;{DIR}/kubeconfig-them.yaml&#96;, cfg].join(delimiter));
} finally { donTam(tmp); }</code></pre>
<h4><code>03-kubectl-la-http-client.mjs</code></h4>
<p>Sections 2 and 3. Needs <code>kubeconfig-hoc.yaml</code>; ports 19921 and 19922 must be free.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03 — kubectl is an HTTP client. Two FAKE "API servers" on 127.0.0.1 only RECORD the requests the REAL kubectl sends.</span>
<span class="tok-comment">// The returned data is a made-up minimum that keeps kubectl going, so kubectl's results are NOT printed.</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t03');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg);
let log = [];

const res = (name, kind, namespaced = true) =&gt;
  ({ name, singularName: '', namespaced, kind, verbs: ['create', 'delete', 'get', 'list', 'patch', 'watch'] });
const pod = {
  apiVersion: 'v1', kind: 'Pod', metadata: { name: 'labflow-api', namespace: 'labflow', uid: 'u1' },
  spec: { containers: [{ name: 'api', image: 'nginx:1.27' }] }, status: { phase: 'Running' },
};
const dep = { apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name: 'labflow-api', namespace: 'labflow' }, spec: { replicas: 2 } };

function traLoi(path) {
<span class="tok-comment">  // return the object in the namespace being asked about, like a real server</span>
  const ns = path.match(/[/]namespaces[/]([^/]+)[/]/)?.[1];
  const trongNs = (o) =&gt; ({ ...o, metadata: { ...o.metadata, namespace: ns } });
  if (path === '/api') return { kind: 'APIVersions', versions: ['v1'] };
  if (path === '/apis') {
    const v = { groupVersion: 'apps/v1', version: 'v1' };
    return { kind: 'APIGroupList', apiVersion: 'v1', groups: [{ name: 'apps', versions: [v], preferredVersion: v }] };
  }
  if (path === '/api/v1') return { kind: 'APIResourceList', groupVersion: 'v1', resources: [
    res('pods', 'Pod'), res('pods/log', 'Pod'), res('pods/exec', 'PodExecOptions'),
    res('events', 'Event'), res('namespaces', 'Namespace', false)] };
  if (path === '/apis/apps/v1') return { kind: 'APIResourceList', groupVersion: 'apps/v1', resources: [
    res('deployments', 'Deployment'),
    { ...res('deployments/scale', 'Scale'), group: 'autoscaling', version: 'v1' }] };
  if (path.endsWith('/pods/labflow-api')) return trongNs(pod);
  if (path.endsWith('/pods')) return { apiVersion: 'v1', kind: 'PodList', metadata: {}, items: [] };
  if (path.endsWith('/events')) return { apiVersion: 'v1', kind: 'EventList', metadata: {}, items: [] };
  if (path.endsWith('/scale')) return { apiVersion: 'autoscaling/v1', kind: 'Scale', metadata: trongNs(dep).metadata, spec: { replicas: 3 } };
  if (path.endsWith('/deployments/labflow-api')) return trongNs(dep);
  if (path.endsWith('/namespaces')) return { apiVersion: 'v1', kind: 'Namespace', metadata: { name: 'thu-nghiem' } };
  return null;
}

function mayChu(ten, cong) {
  const ghi = (req) =&gt; {
    const u = new URL(req.url, 'http://x');
    u.searchParams.delete('timeout');
    const q = decodeURIComponent(u.searchParams.toString());
    const kham = ['/api', '/apis', '/api/v1', '/apis/apps/v1'].includes(u.pathname);
    log.push({ kham, dong: &#96;  → [&#36;{ten}] &#36;{req.method} &#36;{u.pathname}&#36;{q ? '?' + q : ''}&#36;{req.headers.upgrade ? &#96;   (xin nâng cấp: &#36;{req.headers.upgrade})&#96; : ''}&#96; });
    return u.pathname;
  };
  const s = http.createServer((req, r) =&gt; {
    const path = ghi(req);
    if (path.endsWith('/log')) { r.writeHead(200, { 'content-type': 'text/plain' }); return r.end('dong log gia&#92;n'); }
    const body = traLoi(path);
    r.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
    r.end(JSON.stringify(body ?? { kind: 'Status', apiVersion: 'v1', status: 'Failure', code: 404 }));
  });
  s.on('upgrade', (req, socket) =&gt; { ghi(req); socket.end('HTTP/1.1 403 Forbidden&#92;r&#92;nContent-Length: 0&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n'); });
  return new Promise((ok) =&gt; s.listen(cong, '127.0.0.1', () =&gt; ok(s)));
}

const chay = (args) =&gt; new Promise((ok) =&gt; {
  const p = spawn('kubectl', args, { env: envSach(tmp, cfg), stdio: 'ignore', timeout: 8000 });
  p.on('close', ok);
});

async function thu(args, { khamPha = false } = {}) {
  log = [];
  await chay(args);
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  for (const x of log) if (khamPha || !x.kham) console.log(x.dong);
}

const hen = setTimeout(() =&gt; process.exit(2), 18000);
const may = [await mayChu('lab', 19921), await mayChu('prod-gia', 19922)];
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — máy chủ giả chỉ ghi lại request do kubectl thật gửi đi; tra lệnh tại https://kubernetes.io/docs/reference/kubectl/');
  console.log('&#92;n=== A. Lần đầu: kubectl hỏi máy chủ "bạn có những loại tài nguyên nào?" rồi mới lấy dữ liệu ===');
  await thu(['get', 'pods'], { khamPha: true });
  console.log('&#92;n=== B. Namespace lấy từ đâu: context, rồi cờ -n, rồi -A (đã giấu bước hỏi danh mục) ===');
  await thu(['get', 'pods']);
  await thu(['get', 'pods', '-n', 'kube-system']);
  await thu(['get', 'pods', '-A']);
  await thu(['get', 'pods', '-l', 'app=labflow-api']);
  console.log('&#92;n=== C. Mỗi động từ hằng ngày là một (hay vài) request ===');
  await thu(['get', 'pod', 'labflow-api', '-o', 'yaml']);
  await thu(['describe', 'pod', 'labflow-api']);
  await thu(['logs', 'labflow-api', '--tail=20']);
  await thu(['exec', 'labflow-api', '--', 'node', '-v']);
  await thu(['scale', 'deployment/labflow-api', '--replicas=3']);
  await thu(['create', 'namespace', 'thu-nghiem', '--validate=false']);
  await thu(['delete', 'pod', 'labflow-api', '--wait=false']);
  console.log('&#92;n=== D. Cùng MỘT lệnh xoá, chỉ khác context đang chọn ===');
  await chay(['config', 'use-context', 'prod-gia']);
  console.log('$ kubectl config use-context prod-gia');
  await thu(['delete', 'pod', 'labflow-api', '--wait=false']);
  console.log('&#92;n=== E. Ghi rõ --context trên từng lệnh: không phụ thuộc "đang chọn gì" ===');
  await thu(['--context', 'kind-labflow', 'delete', 'pod', 'labflow-api', '--wait=false']);
} finally {
  clearTimeout(hen);
  for (const s of may) { s.closeAllConnections(); s.close(); }
  donTam(tmp);
}</code></pre>
<h4><code>04-jsonpath.mjs</code></h4>
<p>Section 5. Needs <code>kubeconfig-hoc.yaml</code> and <code>pods-mau.json</code>; port 19921 must be free.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04 — Practise -o jsonpath with the REAL kubectl on SAMPLE DATA (pods-mau.json) served by a fake server.</span>
<span class="tok-comment">// Edit pods-mau.json (restartCount, phase, image) and run again to see the results change.</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { copyFileSync, readFileSync } from 'node:fs';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t04');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg);
const pods = JSON.parse(readFileSync(&#96;&#36;{DIR}/pods-mau.json&#96;, 'utf8'));
const apiPod = { name: 'pods', singularName: 'pod', namespaced: true, kind: 'Pod', verbs: ['get', 'list'] };

const s = http.createServer((req, r) =&gt; {
  const p = new URL(req.url, 'http://x').pathname;
  const body = p === '/api' ? { kind: 'APIVersions', versions: ['v1'] }
    : p === '/apis' ? { kind: 'APIGroupList', apiVersion: 'v1', groups: [] }
    : p === '/api/v1' ? { kind: 'APIResourceList', groupVersion: 'v1', resources: [apiPod] }
    : /^[/]api[/]v1[/]namespaces[/][^/]+[/]pods$/.test(p) ? pods : null;
  r.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
  r.end(JSON.stringify(body ?? {}));
});

const kubectl = (args) =&gt; new Promise((ok) =&gt; {
  const p = spawn('kubectl', args, { env: envSach(tmp, cfg), timeout: 8000 });
  let out = '';
  p.stdout.on('data', (d) =&gt; (out += d));
  p.stderr.on('data', (d) =&gt; (out += d));
  p.on('close', () =&gt; ok(out.trimEnd()));
});

async function thu(tieuDe, dinhDang) {
  console.log(&#96;&#92;n# &#36;{tieuDe}&#96;);
  console.log(&#96;$ kubectl get pods -o &#36;{dinhDang.includes('{') ? &#96;'&#36;{dinhDang}'&#96; : dinhDang}&#96;);
  console.log(await kubectl(['get', 'pods', '-o', dinhDang]));
}

const hen = setTimeout(() =&gt; process.exit(2), 18000);
await new Promise((ok) =&gt; s.listen(19921, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu mẫu tự viết (pods-mau.json) từ máy chủ giả; chỉ phần định dạng là của kubectl thật, theo https://kubernetes.io/docs/reference/kubectl/');
  await thu('Chỉ lấy tên', 'name');
  await thu('Một trường của mọi Pod, cách nhau bởi dấu cách', 'jsonpath={.items[*].metadata.name}');
  await thu('Mỗi Pod một dòng: tên, phase, node', 'jsonpath={range .items[*]}{.metadata.name}{"&#92;&#92;t"}{.status.phase}{"&#92;&#92;t"}{.spec.nodeName}{"&#92;&#92;n"}{end}');
  await thu('Số lần khởi động lại của từng Pod', 'jsonpath={range .items[*]}{.metadata.name}{" restarts="}{.status.containerStatuses[0].restartCount}{"&#92;&#92;n"}{end}');
  await thu('Lọc theo phase: Pod có phase khác Running', 'jsonpath={.items[?(@.status.phase!="Running")].metadata.name}');
  await thu('Soi từng container: ready và lý do đang chờ', 'jsonpath={range .items[*]}{.metadata.name}{" phase="}{.status.phase}{" ready="}{.status.containerStatuses[*].ready}{" waiting="}{.status.containerStatuses[*].state.waiting.reason}{"&#92;&#92;n"}{end}');
  await thu('Vì sao container worker đang chờ', 'jsonpath={.items[1].status.containerStatuses[0].state.waiting.reason}{" exit="}{.items[1].status.containerStatuses[0].lastState.terminated.exitCode}');
  await thu('Mọi ảnh đang dùng', 'jsonpath={.items[*].spec.containers[*].image}');
  await thu('Gõ sai tên trường (phases thay vì phase)', 'jsonpath={.items[*].status.phases}');
} finally {
  clearTimeout(hen);
  s.closeAllConnections(); s.close();
  donTam(tmp);
}</code></pre>
<h4><code>05-kubeconfig-la.mjs</code></h4>
<p>Section 9. Needs <code>kubeconfig-hoc.yaml</code>, <code>kubeconfig-la.yaml</code> and <code>plugin-vo-hai.mjs</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05 — Why not to use a stranger's kubeconfig: inspect the file FIRST, then show that kubectl runs the command declared in it.</span>
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import yaml from 'js-yaml';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t05');
const dauVet = &#96;&#36;{tmp}/dau-vet.txt&#96;;

function soi(tep) {
  console.log(&#96;&#92;n=== Soi &#36;{tep} ===&#96;);
  const c = yaml.load(readFileSync(&#96;&#36;{DIR}/&#36;{tep}&#96;, 'utf8'));
  for (const cl of c.clusters) {
    console.log(&#96;  cluster &#36;{cl.name}: &#36;{cl.cluster.server}&#96;);
    if (cl.cluster['insecure-skip-tls-verify']) console.log('    CẢNH BÁO: tắt kiểm chứng chỉ TLS');
  }
  for (const u of c.users) {
    const e = u.user.exec;
    if (e) console.log(&#96;  user &#36;{u.name}: CẢNH BÁO: sẽ CHẠY LỆNH -&gt; &#36;{e.command} &#36;{(e.args ?? []).join(' ')}&#96;);
    else console.log(&#96;  user &#36;{u.name}: không khai lệnh ngoài (&#36;{Object.keys(u.user).join(', ')})&#96;);
  }
}

const kubectl = (args) =&gt; new Promise((ok) =&gt; {
  const env = { ...envSach(tmp, &#96;&#36;{DIR}/kubeconfig-la.yaml&#96;), TEP_DAU_VET: dauVet };
  const p = spawn('kubectl', args, { env, stdio: 'ignore', timeout: 8000 });
  p.on('close', ok);
});
const trangThai = () =&gt; (existsSync(dauVet) ? readFileSync(dauVet, 'utf8').split('&#92;n')[0] : '(chưa có dấu vết — chưa chạy gì)');

try {
  soi('kubeconfig-hoc.yaml');
  soi('kubeconfig-la.yaml');
  console.log('&#92;n$ kubectl config view        # chỉ đọc tệp');
  await kubectl(['config', 'view']);
  console.log(trangThai());
  console.log('&#92;n$ kubectl get pods           # cần "đăng nhập" ⇒ gọi lệnh trong tệp');
  await kubectl(['get', 'pods', '--request-timeout=3s']);
  console.log(trangThai());
} finally { donTam(tmp); }</code></pre>
<h4><code>plugin-vo-hai.mjs</code></h4>
<p>The harmless "login plugin" for demo 05.</p>
<pre><code class="language-javascript"><span class="tok-comment">// HARMLESS "login plugin": writes one trace line and returns a fake token. An attacker could put ANY command here.</span>
import { appendFileSync } from 'node:fs';
appendFileSync(process.env.TEP_DAU_VET, 'chương trình trong kubeconfig VỪA CHẠY trên máy bạn, với quyền của bạn&#92;n');
console.log(JSON.stringify({ apiVersion: 'client.authentication.k8s.io/v1', kind: 'ExecCredential', status: { token: 'token-gia' } }));</code></pre>
<h4><code>kubeconfig-hoc.yaml</code></h4>
<p>The practice kubeconfig (fake tokens).</p>
<pre><code class="language-yaml"><span class="tok-comment"># SAMPLE kubeconfig for lesson 1.2 — both "clusters" are 127.0.0.1, fake tokens, no real cluster.</span>
apiVersion: v1
kind: Config
current-context: kind-labflow
clusters:
  - name: kind-labflow
    cluster:
      server: http://127.0.0.1:19921
  - name: prod-gia
    cluster:
      server: http://127.0.0.1:19922
users:
  - name: hoc-vien
    user:
      token: token-gia-khong-co-gia-tri
  - name: quan-tri-prod
    user:
      token: token-gia-prod
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: hoc-vien
      namespace: labflow
  - name: prod-gia
    context:
      cluster: prod-gia
      user: quan-tri-prod
      namespace: labflow</code></pre>
<h4><code>kubeconfig-them.yaml</code></h4>
<p>The second file for the merge experiment.</p>
<pre><code class="language-yaml"><span class="tok-comment"># Second kubeconfig file, for merging several files through KUBECONFIG.</span>
apiVersion: v1
kind: Config
current-context: ojt-staging
clusters:
  - name: ojt-staging
    cluster:
      server: https://staging.example.invalid:6443
users:
  - name: thuc-tap-sinh
    user:
      token: token-gia-ojt
contexts:
  - name: ojt-staging
    context:
      cluster: ojt-staging
      user: thuc-tap-sinh
      namespace: team-a</code></pre>
<h4><code>kubeconfig-la.yaml</code></h4>
<p>The "stranger's" kubeconfig. Use it only with demo 05.</p>
<pre><code class="language-yaml"><span class="tok-comment"># A kubeconfig "someone sent you". Look at users: it declares a COMMAND that will run on your machine.</span>
apiVersion: v1
kind: Config
current-context: cum-mien-phi
clusters:
  - name: cum-mien-phi
    cluster:
      server: https://127.0.0.1:19931
      insecure-skip-tls-verify: true
users:
  - name: khach
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: node
        args: ["chay/k8s-1-2-kubectl/plugin-vo-hai.mjs"]
        interactiveMode: Never
contexts:
  - name: cum-mien-phi
    context:
      cluster: cum-mien-phi
      user: khach</code></pre>
<h4><code>pods-mau.json</code></h4>
<p>Three sample Pods.</p>
<pre><code class="language-json">{
  "apiVersion": "v1",
  "kind": "PodList",
  "metadata": {},
  "items": [
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-api", "namespace": "labflow", "labels": { "app": "labflow-api" } },
      "spec": { "nodeName": "labflow-worker", "containers": [ { "name": "api", "image": "nginx:1.27" } ] },
      "status": { "phase": "Running", "containerStatuses": [ { "name": "api", "ready": true, "restartCount": 0 } ] }
    },
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-worker-thong-bao", "namespace": "labflow", "labels": { "app": "labflow-worker" } },
      "spec": { "nodeName": "labflow-worker2", "containers": [ { "name": "worker", "image": "busybox:1.36" } ] },
      "status": { "phase": "Running", "containerStatuses": [ { "name": "worker", "ready": false, "restartCount": 4,
        "state": { "waiting": { "reason": "CrashLoopBackOff" } },
        "lastState": { "terminated": { "reason": "Error", "exitCode": 1 } } } ] }
    },
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-db", "namespace": "labflow", "labels": { "app": "labflow-db" } },
      "spec": { "containers": [ { "name": "postgres", "image": "postgres:17" } ] },
      "status": { "phase": "Pending" }
    }
  ]
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<p>Steps 1–4 use the files from section 12, "📁 Demo files": create them first.</p>
<div class="callout ok"><ol>
  <li>Run <code>node chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code>. In <code>kubeconfig-hoc.yaml</code> change <code>namespace: labflow</code> of context <code>kind-labflow</code> to <code>bai-thu</code> and run again. Predict which lines change before running.</li>
  <li>In <code>pods-mau.json</code> change the <code>restartCount</code> of <code>labflow-api</code> from 0 to 7 and run <code>04-jsonpath.mjs</code>.</li>
  <li>Add a <code>thu(…)</code> call to <code>04-jsonpath.mjs</code> printing one line per Pod with the Pod name and container name.</li>
  <li>Run <code>01-sinh-manifest.mjs</code>, open <code>labflow-deploy.yaml</code> and mark the lines you would delete before committing.</li>
  <li>If you have a kind cluster: do all of section 8.</li>
</ol><p><strong>Done when:</strong> (1) paths that read <code>/namespaces/labflow/</code> on the lab context now read <code>/namespaces/bai-thu/</code>, while the <code>-n kube-system</code>, <code>-A</code> and <code>[prod-gia]</code> lines are unchanged; (2) you see <code>labflow-api restarts=7</code>; (3) three lines, including <code>labflow-db postgres</code>; (4) you can point to <code>strategy: {}</code>, <code>resources: {}</code>, <code>status: {}</code>. Restore both sample files afterwards.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubectl</span><span class="v">Client that sends requests to the API server and formats the answers.</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">Holds clusters, users and contexts; it is secret material.</span></div>
  <div class="kv"><span class="k">context</span><span class="v">A named set of cluster + user + default namespace.</span></div>
  <div class="kv"><span class="k">describe</span><span class="v">Human-readable summary of one object, with events.</span></div>
  <div class="kv"><span class="k">exec</span><span class="v">Run a program inside a running container.</span></div>
  <div class="kv"><span class="k">jsonpath</span><span class="v">Expression that extracts exact fields from returned objects.</span></div>
  <div class="kv"><span class="k">dry run</span><span class="v"><code>client</code> processes locally; <code>server</code> has the API server validate without storing.</span></div>
  <div class="kv"><span class="k">port-forward</span><span class="v">Temporary tunnel from a laptop port into one Pod, for testing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>kubectl is the API server's HTTP client; <code>-v=6</code> shows what it calls.</li>
  <li>The context decides where a command lands; for writes and deletes spell out <code>--context</code> and <code>-n</code>.</li>
  <li>Inspect in order: <code>get</code> → <code>describe</code>/events → <code>logs</code> → <code>exec</code>/<code>port-forward</code>.</li>
  <li><code>-o yaml</code> shows <code>spec</code> (desired) and <code>status</code> (actual); an empty jsonpath result does not prove "nothing there".</li>
  <li>Draft with <code>--dry-run=client -o yaml</code>, change through files: server dry run → diff → apply → verify.</li>
  <li>A kubeconfig is a key and can also run commands on your machine: do not use strangers' files, do not share yours.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — kubectl</span><span class="lc-sub">Syntax, -o formats, jsonpath and every subcommand.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version skew policy</span><span class="lc-sub">How far kubectl may differ from the API server.</span></span>
</a>
<a class="link-card" href="https://k9scli.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">k9s</span><span class="lc-sub">Terminal UI introduced in lesson 0.1; use it once the raw commands are familiar.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · kubectl hằng ngày</span>
<h2>kubectl chỉ làm một việc: gửi yêu cầu tới API server — biết nó gửi gì, gửi tới đâu thì bạn làm chủ được cụm</h2>
<p class="lead">Ở bài trước bạn đã viết Pod. Bài này dạy công cụ bạn sẽ gõ mỗi ngày: <code>get</code>, <code>describe</code>, <code>logs</code>, <code>exec</code>, đọc <code>-o yaml</code> và <code>jsonpath</code>, sinh manifest, và quan trọng nhất là <strong>context (ngữ cảnh: đang nói chuyện với cụm nào, bằng tài khoản nào)</strong>. Học xong, bạn soi được một Pod lạ theo thứ tự có lý, và không xoá nhầm môi trường.</p>

<h3>1. kubectl là gì — cái điện thoại gọi lên ban quản lý</h3>
<p>Trong chuỗi quán ăn của chúng ta, bạn không tự chạy xuống từng bếp. Bạn gọi lên <strong>văn phòng ban quản lý</strong>: "cho xem danh sách tổ bếp", "tổ số 3 đang làm sao", "huỷ tổ này". <strong>kubectl (công cụ dòng lệnh của Kubernetes)</strong> là cái điện thoại đó. Văn phòng là <strong>API server (máy chủ giao diện lập trình — cửa duy nhất vào cụm)</strong>.</p>
<p>kubectl không chạy container, không nói chuyện trực tiếp với Docker trên laptop, cũng không đọc etcd (kho trạng thái của cụm). Nó đọc một tệp cấu hình để biết địa chỉ và thẻ đăng nhập, gửi một <strong>request HTTP (yêu cầu qua giao thức web)</strong>, rồi vẽ câu trả lời cho bạn đọc. Bạn đã viết REST API bằng Express thì đây là chuyện quen: kubectl chỉ là một client, giống Postman nhưng hiểu Kubernetes.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Đọc log A–Z · 13.2 — Kubernetes cơ bản cho việc đọc log</a>: <code>kubectl logs -p/-c/-l</code>, event, và cách đọc <code>CrashLoopBackOff</code>, <code>OOMKilled</code>. Ý cốt lõi: container đã chạy rồi chết thì đọc <code>describe</code> + <code>logs --previous</code>; chưa từng chạy thì đọc event. Bài này không dạy lại phần log, mà đi vào phần còn lại của bộ lệnh.</p></div>
<p>Mọi lệnh có chung một khuôn: <code>kubectl &lt;động từ&gt; &lt;loại&gt; &lt;tên&gt; &lt;cờ&gt;</code>. Ví dụ <code>kubectl describe pod labflow-api -n labflow</code> đọc là: "mô tả kỹ — một Pod — tên labflow-api — trong namespace labflow". <strong>Namespace (không gian tên)</strong> là ngăn chia tài nguyên trong một cụm, như từng tầng của một toà nhà; <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a> dạy kỹ.</p>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Gõ một lệnh là bạn đang đứng <em>ngoài</em> cụm và gõ cửa control plane (bộ não của cụm, đã gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">bài 0.2</a>):</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · laptop</span><span class="lz-t">kubectl đọc kubeconfig</span><span class="lz-d">Biết gửi tới địa chỉ nào, đăng nhập bằng gì, namespace mặc định là gì.</span></div>
  <div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">Bạn là ai? Được làm không?</span><span class="lz-d">Xác thực, rồi phân quyền (RBAC), rồi kiểm soát nhận với yêu cầu ghi.</span></div>
  <div class="lz-step"><span class="lz-k">3 · etcd</span><span class="lz-t">Đọc hoặc ghi đối tượng</span><span class="lz-d">Chỉ API server nói chuyện với etcd. <code>get</code> đọc ra, <code>apply</code>/<code>delete</code> ghi vào.</span></div>
  <div class="lz-step"><span class="lz-k">4 · kubelet</span><span class="lz-t">Việc cần chạm vào container</span><span class="lz-d">Với <code>logs</code>, <code>exec</code>, <code>port-forward</code>, API server chuyển tiếp xuống kubelet (người quản lý trên node).</span></div>
</div>
<p><strong>Admission control (kiểm soát nhận)</strong> ở bước 2 là bước kiểm hoặc sửa đối tượng trước khi lưu: ví dụ điền thêm một giá trị mặc định, hoặc từ chối một Pod vi phạm quy định của cụm. Phân quyền hỏi "<em>bạn</em> có được làm việc này không?", còn admission hỏi "<em>đối tượng này</em> có được chấp nhận không?".</p>
<p><code>scheduler</code> và <code>controller manager</code> không nhận lệnh của bạn trực tiếp. Chúng theo dõi API server và phản ứng sau khi đối tượng đã thay đổi.</p>
<p>Đừng chỉ tin sơ đồ — hãy nhìn request thật. Tệp <code>chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code> bật hai <strong>máy chủ giả</strong> trên <code>127.0.0.1</code> (cổng 19921 và 19922), rồi để <strong>kubectl thật</strong> gọi vào đó và ghi lại từng request. Đây không phải cụm Kubernetes: dữ liệu trả về là bịa tối thiểu, nên chương trình không in kết quả của kubectl, chỉ in thứ kubectl <em>gửi đi</em>. Nó không mô phỏng đăng nhập, RBAC, etcd hay kubelet. <strong>Lấy tệp trước đã:</strong> bài không có link tải; nội dung đầy đủ của mọi tệp demo được in ở mục 12 "📁 Tệp demo" gần cuối bài, bạn tạo tệp theo hướng dẫn ở đó. Chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl client 1.34.1). Bạn chạy được trên máy mình khi đã cài kubectl ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (không cần bật cụm); đứng ở thư mục chứa <code>chay/</code>. Hai demo đọc YAML còn cần gói <code>js-yaml</code> 4 (<code>npm install js-yaml@4</code>):</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — máy chủ giả chỉ ghi lại request do kubectl thật gửi đi; tra lệnh tại https://kubernetes.io/docs/reference/kubectl/

=== A. Lần đầu: kubectl hỏi máy chủ "bạn có những loại tài nguyên nào?" rồi mới lấy dữ liệu ===
$ kubectl get pods
  → [lab] GET /api
  → [lab] GET /apis
  → [lab] GET /apis/apps/v1
  → [lab] GET /api/v1
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500</div>
<p>Lần đầu, kubectl hỏi máy chủ "bạn có những loại tài nguyên nào?" (bước <em>discovery</em> — khám phá danh mục) rồi mới lấy Pod. Nó nhớ tạm câu trả lời trên đĩa nên các lần sau thường bỏ qua. Phần C cho thấy mỗi động từ hằng ngày biến thành gì:</p>
<div class="out">=== C. Mỗi động từ hằng ngày là một (hay vài) request ===
$ kubectl get pod labflow-api -o yaml
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
$ kubectl describe pod labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/events?fieldSelector=involvedObject.name=labflow-api,involvedObject.namespace=labflow,involvedObject.uid=u1&amp;limit=500
$ kubectl logs labflow-api --tail=20
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api/log?container=api&amp;tailLines=20
$ kubectl exec labflow-api -- node -v
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods/labflow-api/exec?command=node&amp;command=-v&amp;container=api&amp;stderr=true&amp;stdout=true   (xin nâng cấp: websocket)
  → [lab] POST /api/v1/namespaces/labflow/pods/labflow-api/exec?command=node&amp;command=-v&amp;container=api&amp;stderr=true&amp;stdout=true   (xin nâng cấp: SPDY/3.1)
$ kubectl scale deployment/labflow-api --replicas=3
  → [lab] GET /apis/apps/v1/namespaces/labflow/deployments/labflow-api
  → [lab] PATCH /apis/apps/v1/namespaces/labflow/deployments/labflow-api/scale
$ kubectl create namespace thu-nghiem --validate=false
  → [lab] POST /api/v1/namespaces?fieldManager=kubectl-create&amp;fieldValidation=Ignore
$ kubectl delete pod labflow-api --wait=false
  → [lab] DELETE /api/v1/namespaces/labflow/pods/labflow-api</div>
<p>Giải nghĩa một từ trước khi đọc bảng: <strong>subresource (tài nguyên con)</strong> là đường dẫn phụ của một đối tượng, dành cho một thao tác riêng. Bản thân Pod là <code>…/pods/labflow-api</code>; thêm <code>/log</code> để đọc log, thêm <code>/exec</code> để chạy lệnh trong nó. Deployment thì có <code>/scale</code> để đổi số bản sao. Cả ba đều thấy được trong các request ở trên.</p>
<table>
<thead><tr><th>Lệnh bạn gõ</th><th>Điều đọc được từ request ở trên</th></tr></thead>
<tbody>
<tr><td><code>get</code></td><td><code>GET</code> một đối tượng hoặc một danh sách. Chỉ đọc.</td></tr>
<tr><td><code>describe</code></td><td>Không có "API describe". kubectl tự lấy Pod, lấy thêm event liên quan, rồi ghép thành văn bản ngay trên máy bạn.</td></tr>
<tr><td><code>logs</code></td><td><code>GET</code> tài nguyên con <code>pods/log</code>.</td></tr>
<tr><td><code>exec</code></td><td>Tài nguyên con <code>pods/exec</code>, kèm lời xin "nâng cấp kết nối" thành đường hai chiều. kubectl 1.34 thử WebSocket trước; máy chủ giả từ chối nên nó lùi về giao thức cũ SPDY.</td></tr>
<tr><td><code>scale</code></td><td><code>PATCH</code> (sửa một phần) tài nguyên con <code>scale</code>.</td></tr>
<tr><td><code>create</code> / <code>delete</code></td><td><code>POST</code> để tạo, <code>DELETE</code> để xoá. Xoá không hỏi lại.</td></tr>
</tbody>
</table>
<p>(Cờ <code>--validate=false</code> chỉ có vì máy chủ giả không có bản mô tả schema; trên cụm thật bạn không cần.) Muốn nhìn điều này trên cụm của mình, thêm <code>-v=6</code> vào bất kỳ lệnh nào để kubectl in các URL nó gọi.</p>

<h3>3. kubeconfig và context — bạn đang gọi cho văn phòng nào?</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1 — Một cụm cục bộ bằng kind</a>: <code>kubeconfig (tệp cấu hình truy cập cụm)</code>, mặc định ở <code>~/.kube/config</code>, có ba danh sách <code>clusters</code> (ở đâu), <code>users</code> (là ai), <code>contexts</code> (cụm + danh tính + namespace mặc định), và <code>current-context</code> là context mà lệnh không ghi gì thêm sẽ đi theo.</p></div>
<p>Phần mới ở bài này: đổi context bằng lệnh, gộp nhiều tệp, giá trị nào thắng, và cuối cùng request đi tới đâu.</p>
<p>Các lệnh <code>kubectl config …</code> chỉ đọc và ghi tệp, nên chạy được thật ngay cả khi không có cụm. Tệp <code>02-context.mjs</code> làm việc trên <strong>bản sao</strong> của một kubeconfig mẫu (<code>kubeconfig-hoc.yaml</code>, token giả), không đụng <code>~/.kube</code> của bạn:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/02-context.mjs</code></pre>
<div class="out">$ kubectl config get-contexts
CURRENT   NAME           CLUSTER        AUTHINFO        NAMESPACE
*         kind-labflow   kind-labflow   hoc-vien        labflow
          prod-gia       prod-gia       quan-tri-prod   labflow
$ kubectl config current-context
kind-labflow

--- đổi context ---
$ kubectl config use-context prod-gia
Switched to context "prod-gia".
$ kubectl config current-context
prod-gia
$ kubectl config use-context kind-labflow
Switched to context "kind-labflow".

--- đổi namespace mặc định của context đang dùng ---
$ kubectl config set-context --current --namespace=kube-system
Context "kind-labflow" modified.
$ kubectl config view --minify -o 'jsonpath={..namespace}'
kube-system
$ kubectl config set-context --current --namespace=labflow
Context "kind-labflow" modified.

--- xem cấu hình của riêng context hiện tại (token bị che) ---
$ kubectl config view --minify
apiVersion: v1
clusters:
- cluster:
    server: http://127.0.0.1:19921
  name: kind-labflow
contexts:
- context:
    cluster: kind-labflow
    namespace: labflow
    user: hoc-vien
  name: kind-labflow
current-context: kind-labflow
kind: Config
users:
- name: hoc-vien
  user:
    token: REDACTED</div>
<p>Bốn lệnh đáng thuộc lòng: <code>get-contexts</code> (dấu <code>*</code> là đang chọn), <code>current-context</code>, <code>use-context</code>, và <code>set-context --current --namespace=…</code> (khỏi gõ <code>-n</code> mãi). <code>config view</code> che token thành <code>REDACTED</code>; thêm <code>--raw</code> là hiện nguyên — đừng dán thứ đó vào chat hay ảnh chụp màn hình.</p>
<p><strong>Nhiều tệp cùng lúc:</strong> biến môi trường <code>KUBECONFIG</code> nhận một danh sách tệp (ngăn bằng <code>:</code> trên macOS/Linux, <code>;</code> trên Windows). kubectl gộp lại, và giá trị gặp <em>trước</em> thắng — đảo thứ tự là đổi luôn context hiện tại:</p>
<div class="out">--- gộp hai tệp: KUBECONFIG=tệp1:tệp2 ---
$ kubectl config get-contexts
CURRENT   NAME           CLUSTER        AUTHINFO        NAMESPACE
*         kind-labflow   kind-labflow   hoc-vien        labflow
          ojt-staging    ojt-staging    thuc-tap-sinh   team-a
          prod-gia       prod-gia       quan-tri-prod   labflow
$ kubectl config current-context
kind-labflow

--- đảo thứ tự: KUBECONFIG=tệp2:tệp1 ---
$ kubectl config current-context
ojt-staging</div>
<p>Vậy một lệnh cuối cùng đi đâu? Thứ càng cụ thể càng được ưu tiên: cờ trên dòng lệnh (<code>--kubeconfig</code>, <code>--context</code>, <code>-n</code>) rồi tới giá trị trong kubeconfig; context không ghi namespace thì dùng <code>default</code>. Phần B của demo 03 chứng minh bằng đường dẫn thật:</p>
<div class="out">=== B. Namespace lấy từ đâu: context, rồi cờ -n, rồi -A (đã giấu bước hỏi danh mục) ===
$ kubectl get pods
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500
$ kubectl get pods -n kube-system
  → [lab] GET /api/v1/namespaces/kube-system/pods?limit=500
$ kubectl get pods -A
  → [lab] GET /api/v1/pods?limit=500
$ kubectl get pods -l app=labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods?labelSelector=app=labflow-api&amp;limit=500</div>
<p>Để ý: <code>-n</code> đổi đoạn <code>/namespaces/…</code>; <code>-A</code> (mọi namespace) bỏ hẳn đoạn đó; <code>-l</code> (lọc theo nhãn) được gửi lên để máy chủ lọc. Và đây là phần quan trọng nhất của cả bài:</p>
<div class="out">=== D. Cùng MỘT lệnh xoá, chỉ khác context đang chọn ===
$ kubectl config use-context prod-gia
$ kubectl delete pod labflow-api --wait=false
  → [prod-gia] DELETE /api/v1/namespaces/labflow/pods/labflow-api

=== E. Ghi rõ --context trên từng lệnh: không phụ thuộc "đang chọn gì" ===
$ kubectl --context kind-labflow delete pod labflow-api --wait=false
  → [lab] DELETE /api/v1/namespaces/labflow/pods/labflow-api</div>
<p>Cùng một dòng <code>kubectl delete pod labflow-api</code>, từng chữ giống nhau, nhưng ở mục D nó đáp xuống <strong>máy chủ "production giả"</strong>. Không có gì trên dòng lệnh báo cho bạn biết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "terminal này tôi đang ở cụm lab mà".</strong> <code>use-context</code> ghi vào tệp kubeconfig, nên nó đổi cho <em>mọi</em> terminal đang dùng chung tệp đó, kể cả cửa sổ bạn mở từ sáng. Cách tránh: lệnh ghi hoặc xoá thì ghi rõ <code>--context</code> và <code>-n</code>; script phải luôn ghi rõ; tách kubeconfig production ra tệp riêng, chỉ trỏ <code>KUBECONFIG</code> tới nó khi cần; hiện context lên dấu nhắc shell.</p></div>
<div class="note-ct"><p><strong>Liên hệ cuongthai.com:</strong> ngày 10/10/2026, chạy test/dev ở máy cá nhân với khoá R2 thật đã để rác test nằm trên bucket production (phải dọn tay 98 tệp). Đó không phải Kubernetes, nhưng cùng một loại lỗi: <em>lệnh đúng, đích sai</em>. Cách chữa khi ấy là "hộp cát" cho môi trường không phải production; với kubectl, "hộp cát" là context và kubeconfig tách riêng, quyền production chỉ đọc.</p></div>

<h3>4. get và describe — nhìn danh sách trước, soi từng cái sau</h3>
<p><code>get</code> là bảng điểm danh. <code>describe</code> là hồ sơ chi tiết của một người. Thứ tự soi một Pod "có vấn đề" nên là:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl get pods</div><div class="lz-nsub">Ai không ổn? Nhìn READY, STATUS, RESTARTS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubectl describe pod</div><div class="lz-nsub">Chuyện gì đã xảy ra? Nhìn State, Last State, và mục Events ở cuối.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kubectl logs (--previous)</div><div class="lz-nsub">Ứng dụng tự nói gì trước khi chết?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubectl exec / port-forward</div><div class="lz-nsub">Container đang chạy: kiểm từ bên trong, hoặc gọi thử cổng của nó.</div></div></div>
</div>
<p>Cột của <code>get pods</code>: <code>READY</code> là số container sẵn sàng trên tổng số (<code>1/2</code> nghĩa là một cái chưa ổn); <code>STATUS</code> là tóm tắt dễ đọc, có thể là <code>CrashLoopBackOff</code> hay <code>Terminating</code> chứ không chỉ là phase; <code>RESTARTS</code> tăng dần là dấu hiệu chết đi sống lại. Các cờ dùng hằng ngày:</p>
<pre><code class="language-bash">kubectl get pods -o wide                      # thêm IP của Pod và node đang chạy
kubectl get pods -A                           # mọi namespace
kubectl get pods -l app=labflow-api --show-labels
kubectl get pods -w                           # theo dõi thay đổi, Ctrl+C để dừng
kubectl get pods --field-selector=status.phase!=Running   <span class="tok-comment"># chỉ lọc theo PHASE: không tìm ra mọi Pod lỗi</span>
kubectl get pods --sort-by=.metadata.creationTimestamp
kubectl get deploy,svc,cm                     # nhiều loại một lần
kubectl api-resources                         # cụm này có những loại nào, viết tắt là gì</code></pre>
<p>(Khối trên là danh mục để tra, không chạy trong bài — cần cụm; chuỗi chạy theo thứ tự ở mục 8.) Lưu ý <code>kubectl get all</code> <strong>không</strong> phải "tất cả": nó chỉ gồm một nhóm loại chọn sẵn, thiếu ví dụ ConfigMap, Secret, Ingress, PVC.</p>
<div class="callout warn"><p><strong><code>status.phase!=Running</code> không phải bộ lọc "cho xem Pod lỗi".</strong> Pod có container đang <code>CrashLoopBackOff</code> thường vẫn mang phase <code>Running</code>, nên bộ lọc này giấu nó đi. Muốn tìm Pod có vấn đề, hãy đọc các cột <code>READY</code>, <code>STATUS</code>, <code>RESTARTS</code> của <code>get pods</code>. Mục 5 minh hoạ điều này bằng mô phỏng (dữ liệu Pod mẫu tự viết, kubectl thật lọc theo phase bằng jsonpath).</p></div>
<p><code>describe</code> in văn bản cho <em>người</em> đọc. Với một Pod, hãy quét theo thứ tự: <code>Node</code> (đã được xếp vào đâu chưa), <code>Containers</code> (ảnh, <code>State</code>, <code>Last State</code>, <code>Restart Count</code>), <code>Conditions</code>, rồi <code>Events</code> ở đáy. <strong>Event (sự kiện)</strong> là ghi chú của cụm như <code>Scheduled</code>, <code>Pulled</code>, <code>Started</code>, <code>BackOff</code>; mặc định chỉ được giữ khoảng một giờ. Muốn xem riêng sự kiện: <code>kubectl events --for pod/&lt;tên&gt;</code> hoặc <code>kubectl events --types=Warning</code>. Đừng viết script cắt chữ từ <code>describe</code>: bố cục văn bản không phải hợp đồng. Script thì dùng mục 5.</p>

<h3>5. -o yaml và jsonpath — hồ sơ gốc, không qua tóm tắt</h3>
<p>Bảng của <code>get</code> chỉ hiện vài cột. <code>-o yaml</code> trả nguyên đối tượng mà API server đang giữ. Hãy đọc nó thành hai nửa: <code>spec</code> là <strong>trạng thái mong muốn</strong> (bạn ghi "tôi muốn thế này"), <code>status</code> là <strong>trạng thái thực tế</strong> (cụm báo "hiện đang thế này"). Gỡ lỗi chính là tìm chỗ hai nửa lệch nhau. Bạn sẽ thấy nhiều trường mình không viết: giá trị mặc định và thông tin cụm tự thêm.</p>
<p><strong>jsonpath (ngôn ngữ chỉ đường vào một cấu trúc JSON)</strong> lấy đúng trường cần. Bốn mảnh đủ dùng: <code>{.a.b}</code> đi xuống; <code>[*]</code> mọi phần tử; <code>{range …}…{end}</code> lặp; <code>[?(@.x=="y")]</code> lọc.</p>
<p>Để luyện không cần cụm, <code>04-jsonpath.mjs</code> cho kubectl thật đọc một danh sách Pod <strong>mẫu tự viết</strong> (<code>pods-mau.json</code>, ba Pod của LabFlow) từ máy chủ giả. Dữ liệu là giả, còn cách kubectl xử lý biểu thức là thật:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/04-jsonpath.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu mẫu tự viết (pods-mau.json) từ máy chủ giả; chỉ phần định dạng là của kubectl thật, theo https://kubernetes.io/docs/reference/kubectl/

# Chỉ lấy tên
$ kubectl get pods -o name
pod/labflow-api
pod/labflow-worker-thong-bao
pod/labflow-db

# Một trường của mọi Pod, cách nhau bởi dấu cách
$ kubectl get pods -o 'jsonpath={.items[*].metadata.name}'
labflow-api labflow-worker-thong-bao labflow-db

# Mỗi Pod một dòng: tên, phase, node
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{"&#92;t"}{.status.phase}{"&#92;t"}{.spec.nodeName}{"&#92;n"}{end}'
labflow-api	Running	labflow-worker
labflow-worker-thong-bao	Running	labflow-worker2
labflow-db	Pending

# Số lần khởi động lại của từng Pod
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" restarts="}{.status.containerStatuses[0].restartCount}{"&#92;n"}{end}'
labflow-api restarts=0
labflow-worker-thong-bao restarts=4
labflow-db restarts=

# Lọc theo phase: Pod có phase khác Running
$ kubectl get pods -o 'jsonpath={.items[?(@.status.phase!="Running")].metadata.name}'
labflow-db</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chỉ ra labflow-db, vậy các Pod còn lại đều khoẻ".</strong> Bộ lọc chỉ nhìn <code>phase</code>. <code>labflow-worker-thong-bao</code> đang chết đi sống lại (4 lần khởi động lại) nhưng phase vẫn là <code>Running</code>, nên nó không có trong kết quả. Lọc theo phase không bắt được <code>CrashLoopBackOff</code>, cũng không bắt được container chưa Ready. Hãy nhìn cột <code>READY</code>/<code>STATUS</code>/<code>RESTARTS</code> của <code>get pods</code>, hoặc đọc <code>containerStatuses[*].ready</code> và <code>state.waiting.reason</code> như câu truy vấn kế tiếp.</p></div>
<p>Câu truy vấn kế tiếp in cả hai thứ đó bên cạnh phase:</p>
<div class="out"># Soi từng container: ready và lý do đang chờ
$ kubectl get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" phase="}{.status.phase}{" ready="}{.status.containerStatuses[*].ready}{" waiting="}{.status.containerStatuses[*].state.waiting.reason}{"&#92;n"}{end}'
labflow-api phase=Running ready=true waiting=
labflow-worker-thong-bao phase=Running ready=false waiting=CrashLoopBackOff
labflow-db phase=Pending ready= waiting=</div>
<p>Đọc từng dòng: worker ghi <code>Running</code> nhưng <code>ready=false</code> và <code>CrashLoopBackOff</code>. <code>waiting=</code> rỗng ở <code>labflow-api</code> là ổn vì nó <code>ready=true</code>. Ở <code>labflow-db</code> cả hai đều rỗng vì nó chưa có trạng thái container nào: rỗng không có nghĩa là khoẻ.</p>
<div class="out"># Vì sao container worker đang chờ
$ kubectl get pods -o 'jsonpath={.items[1].status.containerStatuses[0].state.waiting.reason}{" exit="}{.items[1].status.containerStatuses[0].lastState.terminated.exitCode}'
CrashLoopBackOff exit=1

# Mọi ảnh đang dùng
$ kubectl get pods -o 'jsonpath={.items[*].spec.containers[*].image}'
nginx:1.27 busybox:1.36 postgres:17

# Gõ sai tên trường (phases thay vì phase)
$ kubectl get pods -o 'jsonpath={.items[*].status.phases}'</div>
<p>Hai chi tiết đáng nhớ. Pod <code>labflow-db</code> đang <code>Pending</code> nên chưa có node và chưa có <code>containerStatuses</code>: chỗ đó in ra rỗng. Và ở câu cuối, gõ sai <code>phases</code> thì kubectl <strong>không báo lỗi</strong>, chỉ im lặng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "jsonpath không ra gì, vậy là không có Pod nào lỗi".</strong> Rỗng có thể là: không có đối tượng khớp, gõ sai tên trường, hoặc sai namespace. Mặc định <code>--allow-missing-template-keys=true</code> nên trường thiếu không thành lỗi. Trước khi tin kết quả rỗng, chạy <code>-o yaml</code> một đối tượng để nhìn đúng tên trường, và thử biểu thức với trường chắc chắn có như <code>.metadata.name</code>.</p></div>
<p>Hai định dạng gọn khác: <code>-o name</code> (chỉ <code>loại/tên</code>, đưa vào lệnh khác) và <code>-o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName</code> (tự chọn cột). Trên Windows, quy tắc dấu nháy của PowerShell/cmd khác bash; nếu biểu thức lỗi, thử trong Git Bash hoặc WSL.</p>

<h3>6. logs, exec, port-forward — khi cần chạm vào container</h3>
<p><code>logs</code> đã học ở bài đọc log phía trên, nên chỉ nhắc bộ tối thiểu: <code>logs &lt;pod&gt;</code>, <code>-f</code> theo dõi, <code>--tail=50</code>, <code>--since=10m</code>, <code>--previous</code> cho lần chạy đã chết, <code>-c</code> chọn container.</p>
<p><strong>exec (chạy một lệnh bên trong container đang chạy)</strong> giống <code>docker exec</code> mà bạn đã quen:</p>
<pre><code class="language-bash">kubectl exec &lt;pod&gt; -- env                       # chạy một lệnh rồi thoát
kubectl exec -it &lt;pod&gt; -- sh                    # mở shell tương tác (-i giữ đầu vào, -t cấp terminal)
kubectl exec -it &lt;pod&gt; -c &lt;container&gt; -- sh     # Pod nhiều container: chọn đúng cái
kubectl port-forward deploy/labflow-api 19940:80   # cổng 19940 trên laptop → cổng 80 của một Pod
kubectl cp &lt;pod&gt;:/tmp/bao-cao.txt ./bao-cao.txt    # chép tệp ra (trong ảnh phải có tar)</code></pre>
<p>(Khối tra cứu, không chạy trong bài — cần cụm. Thay <code>&lt;pod&gt;</code> bằng tên thật.) Dấu <code>--</code> ngăn cờ của kubectl với lệnh chạy trong container: mọi thứ sau nó thuộc về container. <code>exec</code> cần container đang chạy và ảnh phải có chương trình bạn gọi; ảnh tối giản không có <code>sh</code> thì dùng cách ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-3-ephemeral">bài 9.3</a>. <code>port-forward</code> là đường hầm tạm qua API server để <em>bạn</em> thử, không phải cách đưa app cho người dùng (việc đó là Service và Ingress ở chương 3).</p>
<div class="callout warn"><p><strong>Sửa tay bên trong container là sửa trên cát.</strong> Tệp bạn đổi bằng <code>exec</code> nằm ở tầng ghi của container; container được tạo lại là mất. Sửa đúng chỗ: mã nguồn → ảnh mới → manifest. <code>exec</code> để <em>nhìn</em>.</p></div>

<h3>7. Thay đổi cho an toàn — sinh manifest, xem khác biệt, rồi mới áp</h3>
<p>Có hai kiểu ra lệnh. <strong>Imperative (ra lệnh từng việc)</strong>: "tạo đi", "tăng lên 3". <strong>Declarative (khai báo trạng thái)</strong>: "tệp này mô tả điều tôi muốn", rồi <code>kubectl apply -f</code>. Công việc thật dùng kiểu khai báo, vì tệp nằm được trong Git. Lệnh imperative vẫn rất tiện để <em>sinh bản nháp</em> với <code>--dry-run=client -o yaml</code> (chỉ in ra, không gửi lên cụm). Phần này chạy thật trên máy soạn, không cần cụm:</p>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/01-sinh-manifest.mjs</code></pre>
<div class="out">$ kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 --port=80 -n labflow --dry-run=client -o yaml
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

$ kubectl create configmap labflow-config --from-literal=LOG_LEVEL=info -n labflow --dry-run=client -o yaml
apiVersion: v1
data:
  LOG_LEVEL: info
kind: ConfigMap
metadata:
  name: labflow-config
  namespace: labflow

$ kubectl set image --local -f chay/k8s-1-2-kubectl/labflow-deploy.yaml nginx=nginx:1.28 -o 'jsonpath=...image'
nginx:1.28
trong tệp trên đĩa vẫn là: nginx:1.27

=== Đọc lại bằng js-yaml ===
labflow-deploy.yaml: apps/v1 Deployment/labflow-api (ns=labflow)
labflow-config.yaml: v1 ConfigMap/labflow-config (ns=labflow)</div>
<p>Nhìn kỹ bản nháp: có <code>resources: {}</code>, <code>strategy: {}</code>, <code>status: {}</code> thừa — xoá đi trước khi commit. Lệnh <code>set image --local</code> chỉ biến đổi tệp trong bộ nhớ và in kết quả; tệp trên đĩa không đổi. Ý nghĩa từng khối YAML sẽ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">bài 1.3</a>; Deployment ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa tệp YAML</span><span class="lz-d">Tệp trong Git là bản gốc.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">kubectl apply --dry-run=server -f</span><span class="lz-d">API server kiểm như thật nhưng không lưu.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">kubectl diff -f</span><span class="lz-d">Xem cụm đang khác tệp chỗ nào. Mã thoát 1 nghĩa là có khác biệt.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">kubectl apply -f</span><span class="lz-d">Ghi trạng thái mong muốn mới.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">kubectl get -w / describe</span><span class="lz-d">Kiểm trạng thái thực tế đã đuổi kịp chưa.</span></div>
</div>
<p>"<code>apply</code> báo thành công" chỉ có nghĩa API server đã <em>nhận</em> yêu cầu, chưa có nghĩa app chạy được — vì vậy bước 5 không được bỏ. <code>kubectl edit</code> và <code>kubectl scale</code> sửa thẳng đối tượng trên cụm: tiện khi tập, nhưng tệp trong Git không biết, và lần <code>apply</code> sau có thể ghi đè. Trước lệnh xoá, có thể thêm <code>--dry-run=client</code> để xem nó nhắm vào đâu, hoặc <code>-i</code> để được hỏi lại. Tránh <code>--force --grace-period=0</code>: đối tượng bị gỡ khỏi API mà không chờ xác nhận container đã dừng.</p>

<h3>8. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Ta làm trong một namespace riêng <code>bai-1-2</code> để cuối buổi xoá sạch, và ghi rõ <code>--context</code> ngay từ đầu cho thành thói quen. Phần đầu — nhìn:</p>
<pre><code class="language-bash">kubectl config get-contexts
kubectl --context kind-labflow version
kubectl --context kind-labflow create namespace bai-1-2
kubectl --context kind-labflow -n bai-1-2 create deployment labflow-api --image=nginx:1.27 --replicas=2
kubectl --context kind-labflow -n bai-1-2 get pods -o wide
kubectl --context kind-labflow -n bai-1-2 describe deployment labflow-api
kubectl --context kind-labflow -n bai-1-2 describe pods -l app=labflow-api
kubectl --context kind-labflow -n bai-1-2 get pods -o 'jsonpath={range .items[*]}{.metadata.name}{" "}{.status.phase}{"&#92;n"}{end}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> context <code>kind-labflow</code> có trong danh sách; <code>version</code> in cả phiên bản client và server; hai Pod đi tới <code>READY 1/1</code>, <code>STATUS Running</code>, cột <code>NODE</code> là tên node của cụm; mục Events trong describe Pod có <code>Scheduled</code>, <code>Pulled</code>, <code>Created</code>, <code>Started</code>; jsonpath in hai dòng kết thúc bằng <code>Running</code>. <strong>Đạt khi:</strong> bạn chỉ ra được mỗi Pod đang ở node nào. Hai bản phiên bản lệch nhau quá một bản minor (số giữa, ví dụ 34 trong 1.34) là ngoài phạm vi được hỗ trợ.</p></div>
<p>Phần hai — chạm vào, rồi thử xoá. Ta <em>không</em> chạy <code>use-context</code> hay <code>set-context</code>: cả hai ghi vào tệp kubeconfig dùng chung, nếu giữa chừng một terminal khác đổi context thì lệnh <code>delete</code> viết trống sẽ đi sang cụm khác (đúng cái bẫy ở mục 3). Vì vậy lệnh kubectl nào cũng ghi <code>--context kind-labflow -n bai-1-2</code>.</p>
<p>Bạn cần hai terminal, vì <code>port-forward</code> chạy mãi và chiếm luôn terminal đã gõ nó. <strong><code>curl</code> và mọi lệnh sau gõ ở terminal 2; thử xong <code>curl</code> và <code>logs</code> thì Ctrl+C ở terminal 1.</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Terminal 1</span><span class="lz-t">exec, rồi port-forward</span><span class="lz-d">Dấu nhắc không quay lại: đường hầm đang mở. Cứ để yên.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 2</span><span class="lz-t">curl, rồi logs</span><span class="lz-d">Gửi một request qua đường hầm và tìm nó trong log.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 1</span><span class="lz-t">Ctrl+C</span><span class="lz-d">Đóng đường hầm. Xong việc với terminal 1.</span></div>
  <div class="lz-step"><span class="lz-k">Terminal 2</span><span class="lz-t">xoá Pod, quan sát, dọn dẹp</span><span class="lz-d">Toàn bộ các lệnh còn lại.</span></div>
</div>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-2 exec deploy/labflow-api -- nginx -v
kubectl --context kind-labflow -n bai-1-2 port-forward deploy/labflow-api 19940:80
<span class="tok-comment"># mở terminal THỨ HAI (terminal 2): curl và mọi lệnh sau đó gõ ở đây</span>
curl -i http://127.0.0.1:19940/
kubectl --context kind-labflow -n bai-1-2 logs deploy/labflow-api --tail=5
<span class="tok-comment"># thử xong curl và logs: quay lại terminal 1, bấm Ctrl+C để dừng port-forward</span>
<span class="tok-comment"># vẫn ở terminal 2: lấy tên một Pod từ lệnh get, rồi xoá nó</span>
kubectl --context kind-labflow -n bai-1-2 get pods
kubectl --context kind-labflow -n bai-1-2 delete pod &lt;ten-pod-vua-thay&gt;
kubectl --context kind-labflow -n bai-1-2 get pods
kubectl --context kind-labflow -n bai-1-2 events
<span class="tok-comment"># dọn dẹp (namespace không nằm trong namespace nào, nên chỉ cần --context):</span>
kubectl --context kind-labflow delete namespace bai-1-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>exec</code> in phiên bản nginx 1.27; <code>curl</code> trả <code>200</code> với trang chào của nginx. <code>port-forward</code> và <code>logs</code> khi dùng <code>deploy/…</code> đều chỉ chọn <em>một</em> Pod, có thể không cùng một Pod — nếu log chưa thấy request, đọc Pod còn lại (<code>kubectl --context kind-labflow -n bai-1-2 logs -l app=labflow-api --prefix</code>). Sau khi xoá Pod, danh sách vẫn có hai Pod, trong đó một Pod tên mới và tuổi nhỏ: Deployment đã bù, và <code>kubectl --context kind-labflow -n bai-1-2 events</code> có sự kiện tạo Pod mới (<code>SuccessfulCreate</code>) từ ReplicaSet. <strong>Đạt khi:</strong> chỉ ra được Pod mới, và <code>kubectl --context kind-labflow get namespace bai-1-2</code> sau khi dọn báo không tìm thấy (có thể phải chờ vài giây).</p></div>

<h3>9. "Nếu… thì sao?", góc kẻ xấu, và cuongthai.com</h3>
<ul>
  <li><strong>Nếu <code>get pods</code> báo "No resources found"?</strong> Kiểm context và namespace trước (<code>kubectl config get-contexts</code>), rồi thử <code>-A</code>. Thường là đứng sai tầng, không phải Pod biến mất.</li>
  <li><strong>Nếu lệnh treo rồi báo từ chối kết nối?</strong> API server không với tới được: cụm kind chưa bật (Docker tắt), hoặc context trỏ cụm đã xoá. Lỗi nói tới <code>localhost:8080</code> thường nghĩa là kubectl không tìm thấy cấu hình nào.</li>
  <li><strong>Nếu báo <code>Forbidden</code>?</strong> Bạn đăng nhập được nhưng không có quyền. Hỏi: <code>kubectl auth can-i delete pods -n &lt;ns&gt;</code>. RBAC học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>.</li>
  <li><strong>Nếu máy chủ mới hơn kubectl nhiều?</strong> kubectl được hỗ trợ trong phạm vi lệch ±1 bản minor so với API server. Ví dụ thật: kubectl 1.34.1 trên máy soạn đã hết được hỗ trợ (12/2026, ba nhánh còn được vá là 1.35, 1.36, 1.37).</li>
</ul>
<p><strong>Góc kẻ xấu.</strong> Kubeconfig là chìa khoá: ai có tệp quản trị thì làm được mọi việc tài khoản đó được phép. Chiều ngược lại cũng nguy hiểm và ít người biết: một kubeconfig <em>người khác gửi cho bạn</em> có thể khai một lệnh để "lấy token", và kubectl sẽ chạy lệnh đó trên máy bạn. <code>05-kubeconfig-la.mjs</code> chứng minh bằng một plugin vô hại (chỉ ghi một dòng dấu vết):</p>
<pre><code class="language-yaml">users:
  - name: khach
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: node
        args: ["chay/k8s-1-2-kubectl/plugin-vo-hai.mjs"]
        interactiveMode: Never</code></pre>
<pre><code class="language-bash">node chay/k8s-1-2-kubectl/05-kubeconfig-la.mjs</code></pre>
<div class="out">
=== Soi kubeconfig-hoc.yaml ===
  cluster kind-labflow: http://127.0.0.1:19921
  cluster prod-gia: http://127.0.0.1:19922
  user hoc-vien: không khai lệnh ngoài (token)
  user quan-tri-prod: không khai lệnh ngoài (token)

=== Soi kubeconfig-la.yaml ===
  cluster cum-mien-phi: https://127.0.0.1:19931
    CẢNH BÁO: tắt kiểm chứng chỉ TLS
  user khach: CẢNH BÁO: sẽ CHẠY LỆNH -&gt; node chay/k8s-1-2-kubectl/plugin-vo-hai.mjs

$ kubectl config view        # chỉ đọc tệp
(chưa có dấu vết — chưa chạy gì)

$ kubectl get pods           # cần "đăng nhập" ⇒ gọi lệnh trong tệp
chương trình trong kubeconfig VỪA CHẠY trên máy bạn, với quyền của bạn</div>
<p>Chỉ xem cấu hình thì chưa có gì chạy; một lệnh <code>get pods</code> vô tư là đủ. Cơ chế <code>exec</code> này hợp pháp (nhiều dịch vụ cloud dùng để cấp token ngắn hạn), nên <strong>cách phòng</strong> là: không dùng kubeconfig từ nguồn lạ; mở tệp ra đọc phần <code>users</code> trước; đặt quyền tệp chỉ mình bạn đọc (<code>chmod 600</code>); không commit vào Git, không dán vào chat; xin tài khoản quyền tối thiểu thay vì mượn tệp admin của đồng đội. Bạn đã giữ khoá SSH cẩn thận thế nào (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">SSH: khoá và file cấu hình</a>) thì giữ kubeconfig y như thế.</p>
<div class="note-ct"><p><strong>cuongthai.com thì sao?</strong> Web đang chạy Docker Compose trên một VPS. Với một máy như vậy, việc "xem ai đang chạy, vì sao chết, vào trong kiểm" làm được bằng <code>docker ps</code>, <code>docker inspect</code>, <code>docker logs</code>, <code>docker exec</code> — đủ tốt, chưa cần kubectl (↪ nhắc lại ở <a href="/courses/docker/learn?lessonSlug=dk-2-2-quan-sat">quan sát container</a>). Vụ 18/08/2026 (ảnh backend dựng nhầm Dockerfile, khởi động lại vô tận, API 502 khoảng bảy phút): kubectl <em>không ngăn</em> được loại lỗi này, nó chỉ giúp <em>nhìn thấy</em>; thứ ngăn là chốt kiểm ảnh trước khi đẩy, hoặc trên Kubernetes là rolling update kèm readiness probe. kubectl bắt đầu đáng giá khi có nhiều máy, nhiều người, và bạn cần một cửa chung có phân quyền thay vì phát khoá SSH cho cả đội.</p></div>

<h3>10. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Production chủ yếu là đọc:</strong> lập trình viên được <code>get</code>, <code>describe</code>, <code>logs</code>; còn <code>exec</code>, <code>delete</code> cần quyền khác hoặc phiếu duyệt. Đọc Secret là quyền phải cân nhắc riêng.</li>
  <li><strong>Không <code>apply</code> tay lên production:</strong> manifest nằm trong Git, được review, rồi CI hoặc GitOps đưa lên (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>). Sửa tay lúc khẩn cấp thì phải đưa lại vào Git ngay.</li>
  <li><strong>Tách môi trường rõ ràng:</strong> dev/staging/prod là namespace hoặc cụm riêng, tên context nói rõ môi trường; kubeconfig production để tệp riêng.</li>
  <li><strong>Runbook</strong> (sổ tay xử lý sự cố) cho <code>CrashLoopBackOff</code>/<code>OOMKilled</code> ghi sẵn đúng chuỗi lệnh get → describe → logs --previous, kèm bước dán output vào phiếu sự cố trước khi event hết hạn.</li>
  <li><strong>Phiên bản và chi phí:</strong> kubectl được nâng cùng lịch nâng cụm (mỗi bản minor được vá khoảng một năm); tài nguyên gắn theo namespace để biết đội nào đang tốn bao nhiêu.</li>
</ul>

<h3>11. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern/Fresher] "<code>get</code>, <code>describe</code>, <code>logs</code> khác nhau thế nào?"</strong>
    <br><em>Mẫu:</em> get liệt kê đối tượng và trạng thái tóm tắt; describe ghép chi tiết một đối tượng với event liên quan; logs là stdout/stderr của container.
    <br><em>Đào sâu "vì sao":</em> Vì sao Pod kẹt <code>Pending</code> mà <code>logs</code> không giúp? Vì container chưa từng chạy nên chưa có log; lý do nằm ở event.
    <br><em>Lỗi hay gặp:</em> chỉ nói "xem log" cho mọi sự cố.</li>
  <li><strong>[Fresher → 1 năm] "Context là gì? Làm sao không xoá nhầm production?"</strong>
    <br><em>Mẫu:</em> context ghép cụm + danh tính + namespace. Phòng nhầm bằng <code>--context</code>/<code>-n</code> rõ ràng, kubeconfig tách riêng, dấu nhắc shell hiện context, và quyền production chỉ đọc.
    <br><em>Đào sâu:</em> Vì sao đổi context ở một terminal ảnh hưởng terminal khác? Vì <code>current-context</code> được ghi vào tệp dùng chung.
    <br><em>Lỗi hay gặp:</em> "em sẽ cẩn thận" — không nêu được cơ chế nào.</li>
  <li><strong>[1–2 năm] "Gõ <code>kubectl delete pod</code> thì chuyện gì xảy ra?"</strong>
    <br><em>Mẫu:</em> kubectl gửi <code>DELETE</code> tới API server; xác thực, phân quyền; Pod được đánh dấu đang xoá, kubelet gửi tín hiệu dừng, chờ thời gian ân hạn (mặc định 30 giây). Nếu Pod thuộc Deployment, ReplicaSet tạo Pod thay thế.
    <br><em>Đào sâu:</em> Vì sao Pod "xoá hoài không hết"? Vì thứ cần sửa là Deployment (trạng thái mong muốn), không phải Pod.
    <br><em>Lỗi hay gặp:</em> bảo kubectl "tắt container trên máy đó".</li>
  <li><strong>[3+ năm] "API server chậm hoặc bị quá tải, bạn nhìn cách dùng kubectl của đội thế nào?"</strong>
    <br><em>Mẫu:</em> mỗi lệnh là request thật; vòng lặp script gọi <code>get -A</code> liên tục tạo tải. Dùng <code>-w</code> (watch) thay vì hỏi lặp, lọc bằng namespace và selector để máy chủ trả ít hơn, và soi <code>-v=6</code> để biết lệnh gọi những gì.
    <br><em>Đào sâu:</em> Vì sao <code>-l</code> tốt hơn <code>get -A | grep</code>? Vì bộ lọc được gửi lên máy chủ; grep thì tải hết về rồi mới bỏ.
    <br><em>Lỗi hay gặp:</em> không biết kubectl chỉ là HTTP client. Thêm: <code>-v=8</code> in cả nội dung trả về, đừng dán log đó ra ngoài.</li>
</ol>

<h3>12. 📁 Tệp demo — tạo trên máy của bạn</h3>
<p>Bài không có link tải: hãy chép từng khối dưới đây vào một tệp đúng tên đó. Chọn một thư mục làm việc trống bất kỳ, rồi:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-1-2-kubectl
npm install js-yaml@4
node chay/k8s-1-2-kubectl/02-context.mjs</code></pre>
<p>Tạo đủ tệp trong <code>chay/k8s-1-2-kubectl/</code> trước khi chạy dòng cuối, và luôn gõ <code>node</code> từ thư mục làm việc (thư mục chứa <code>chay/</code>), không phải từ bên trong: đường dẫn trong mã tính từ thư mục đó.</p>
<h4><code>moi-truong.mjs</code></h4>
<p>Phần dùng chung mà cả năm demo đều import: HOME và KUBECONFIG tạm.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Môi trường sạch cho kubectl: HOME tạm trong thư mục bài, KHÔNG đọc ~/.kube của máy bạn.</span>
import { mkdirSync, rmSync } from 'node:fs';
export const DIR = 'chay/k8s-1-2-kubectl';
export function taoTam(ten) {
  const tmp = &#96;&#36;{DIR}/.tmp/&#36;{ten}&#96;;
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  return tmp;
}
export function envSach(tmp, kubeconfig) {
  const env = { PATH: process.env.PATH, HOME: tmp, USERPROFILE: tmp, KUBECONFIG: kubeconfig ?? &#96;&#36;{tmp}/khong-co&#96; };
  if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot; // Windows cần biến này
  return env;
}
export function donTam(tmp) { rmSync(tmp, { recursive: true, force: true }); }</code></pre>
<h4><code>01-sinh-manifest.mjs</code></h4>
<p>Mục 7. Nó tự ghi ra <code>labflow-deploy.yaml</code> và <code>labflow-config.yaml</code>, nên bạn không phải tạo hai tệp đó.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01 — Sinh manifest bằng kubectl client (KHÔNG cần cụm), rồi đọc lại bằng js-yaml.</span>
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t01');
const k = (...args) =&gt; execFileSync('kubectl', args, { env: envSach(tmp), encoding: 'utf8' });
const show = (...args) =&gt; console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);

try {
  const a = ['create', 'deployment', 'labflow-api', '--image=nginx:1.27', '--replicas=2',
    '--port=80', '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
  show(...a);
  const dep = k(...a);
  console.log(dep.trimEnd());
  writeFileSync(&#96;&#36;{DIR}/labflow-deploy.yaml&#96;, dep);

  const b = ['create', 'configmap', 'labflow-config', '--from-literal=LOG_LEVEL=info',
    '-n', 'labflow', '--dry-run=client', '-o', 'yaml'];
  console.log('');
  show(...b);
  const cm = k(...b);
  console.log(cm.trimEnd());
  writeFileSync(&#96;&#36;{DIR}/labflow-config.yaml&#96;, cm);

  const c = ['set', 'image', '--local', '-f', &#96;&#36;{DIR}/labflow-deploy.yaml&#96;, 'nginx=nginx:1.28',
    '-o', 'jsonpath={.spec.template.spec.containers[0].image}'];
  console.log('');
  console.log(&#96;$ kubectl set image --local -f &#36;{DIR}/labflow-deploy.yaml nginx=nginx:1.28 -o 'jsonpath=...image'&#96;);
  console.log(k(...c).trim());
  console.log(&#96;trong tệp trên đĩa vẫn là: &#36;{yaml.load(readFileSync(&#96;&#36;{DIR}/labflow-deploy.yaml&#96;, 'utf8')).spec.template.spec.containers[0].image}&#96;);

  console.log('&#92;n=== Đọc lại bằng js-yaml ===');
  for (const f of ['labflow-deploy.yaml', 'labflow-config.yaml'])
    for (const d of yaml.loadAll(readFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, 'utf8')))
      console.log(&#96;&#36;{f}: &#36;{d.apiVersion} &#36;{d.kind}/&#36;{d.metadata.name} (ns=&#36;{d.metadata.namespace})&#96;);
} finally { donTam(tmp); }</code></pre>
<h4><code>02-context.mjs</code></h4>
<p>Mục 3. Cần <code>kubeconfig-hoc.yaml</code> và <code>kubeconfig-them.yaml</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02 — context và namespace: lệnh "kubectl config" chỉ đọc/ghi TỆP, không cần cụm.</span>
import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { delimiter } from 'node:path'; // ':' trên macOS/Linux, ';' trên Windows
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t02');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg); // làm trên bản sao, tệp gốc giữ nguyên
const k = (args, kubeconfig = cfg) =&gt; {
  const hien = args.map((a) =&gt; (a.includes('{') ? &#96;'&#36;{a}'&#96; : a)).join(' ');
  console.log(&#96;$ kubectl &#36;{hien}&#96;);
  console.log(execFileSync('kubectl', args, { env: envSach(tmp, kubeconfig), encoding: 'utf8' }).trimEnd());
};

try {
  k(['config', 'get-contexts']);
  k(['config', 'current-context']);
  console.log('&#92;n--- đổi context ---');
  k(['config', 'use-context', 'prod-gia']);
  k(['config', 'current-context']);
  k(['config', 'use-context', 'kind-labflow']);
  console.log('&#92;n--- đổi namespace mặc định của context đang dùng ---');
  k(['config', 'set-context', '--current', '--namespace=kube-system']);
  k(['config', 'view', '--minify', '-o', 'jsonpath={..namespace}']);
  k(['config', 'set-context', '--current', '--namespace=labflow']);
  console.log('&#92;n--- xem cấu hình của riêng context hiện tại (token bị che) ---');
  k(['config', 'view', '--minify']);
  console.log('&#92;n--- gộp hai tệp: KUBECONFIG=tệp1:tệp2 ---');
  k(['config', 'get-contexts'], [cfg, &#96;&#36;{DIR}/kubeconfig-them.yaml&#96;].join(delimiter));
  k(['config', 'current-context'], [cfg, &#96;&#36;{DIR}/kubeconfig-them.yaml&#96;].join(delimiter));
  console.log('&#92;n--- đảo thứ tự: KUBECONFIG=tệp2:tệp1 ---');
  k(['config', 'current-context'], [&#96;&#36;{DIR}/kubeconfig-them.yaml&#96;, cfg].join(delimiter));
} finally { donTam(tmp); }</code></pre>
<h4><code>03-kubectl-la-http-client.mjs</code></h4>
<p>Mục 2 và 3. Cần <code>kubeconfig-hoc.yaml</code>; cổng 19921 và 19922 phải đang trống.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03 — kubectl là một HTTP client. Hai "API server GIẢ" trên 127.0.0.1 chỉ GHI LẠI request mà kubectl THẬT gửi tới.</span>
<span class="tok-comment">// Dữ liệu trả về là bịa tối thiểu để kubectl chạy tiếp, nên chương trình KHÔNG in kết quả của kubectl.</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t03');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg);
let log = [];

const res = (name, kind, namespaced = true) =&gt;
  ({ name, singularName: '', namespaced, kind, verbs: ['create', 'delete', 'get', 'list', 'patch', 'watch'] });
const pod = {
  apiVersion: 'v1', kind: 'Pod', metadata: { name: 'labflow-api', namespace: 'labflow', uid: 'u1' },
  spec: { containers: [{ name: 'api', image: 'nginx:1.27' }] }, status: { phase: 'Running' },
};
const dep = { apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name: 'labflow-api', namespace: 'labflow' }, spec: { replicas: 2 } };

function traLoi(path) {
<span class="tok-comment">  // trả đối tượng đúng namespace đang được hỏi, như máy chủ thật</span>
  const ns = path.match(/[/]namespaces[/]([^/]+)[/]/)?.[1];
  const trongNs = (o) =&gt; ({ ...o, metadata: { ...o.metadata, namespace: ns } });
  if (path === '/api') return { kind: 'APIVersions', versions: ['v1'] };
  if (path === '/apis') {
    const v = { groupVersion: 'apps/v1', version: 'v1' };
    return { kind: 'APIGroupList', apiVersion: 'v1', groups: [{ name: 'apps', versions: [v], preferredVersion: v }] };
  }
  if (path === '/api/v1') return { kind: 'APIResourceList', groupVersion: 'v1', resources: [
    res('pods', 'Pod'), res('pods/log', 'Pod'), res('pods/exec', 'PodExecOptions'),
    res('events', 'Event'), res('namespaces', 'Namespace', false)] };
  if (path === '/apis/apps/v1') return { kind: 'APIResourceList', groupVersion: 'apps/v1', resources: [
    res('deployments', 'Deployment'),
    { ...res('deployments/scale', 'Scale'), group: 'autoscaling', version: 'v1' }] };
  if (path.endsWith('/pods/labflow-api')) return trongNs(pod);
  if (path.endsWith('/pods')) return { apiVersion: 'v1', kind: 'PodList', metadata: {}, items: [] };
  if (path.endsWith('/events')) return { apiVersion: 'v1', kind: 'EventList', metadata: {}, items: [] };
  if (path.endsWith('/scale')) return { apiVersion: 'autoscaling/v1', kind: 'Scale', metadata: trongNs(dep).metadata, spec: { replicas: 3 } };
  if (path.endsWith('/deployments/labflow-api')) return trongNs(dep);
  if (path.endsWith('/namespaces')) return { apiVersion: 'v1', kind: 'Namespace', metadata: { name: 'thu-nghiem' } };
  return null;
}

function mayChu(ten, cong) {
  const ghi = (req) =&gt; {
    const u = new URL(req.url, 'http://x');
    u.searchParams.delete('timeout');
    const q = decodeURIComponent(u.searchParams.toString());
    const kham = ['/api', '/apis', '/api/v1', '/apis/apps/v1'].includes(u.pathname);
    log.push({ kham, dong: &#96;  → [&#36;{ten}] &#36;{req.method} &#36;{u.pathname}&#36;{q ? '?' + q : ''}&#36;{req.headers.upgrade ? &#96;   (xin nâng cấp: &#36;{req.headers.upgrade})&#96; : ''}&#96; });
    return u.pathname;
  };
  const s = http.createServer((req, r) =&gt; {
    const path = ghi(req);
    if (path.endsWith('/log')) { r.writeHead(200, { 'content-type': 'text/plain' }); return r.end('dong log gia&#92;n'); }
    const body = traLoi(path);
    r.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
    r.end(JSON.stringify(body ?? { kind: 'Status', apiVersion: 'v1', status: 'Failure', code: 404 }));
  });
  s.on('upgrade', (req, socket) =&gt; { ghi(req); socket.end('HTTP/1.1 403 Forbidden&#92;r&#92;nContent-Length: 0&#92;r&#92;nConnection: close&#92;r&#92;n&#92;r&#92;n'); });
  return new Promise((ok) =&gt; s.listen(cong, '127.0.0.1', () =&gt; ok(s)));
}

const chay = (args) =&gt; new Promise((ok) =&gt; {
  const p = spawn('kubectl', args, { env: envSach(tmp, cfg), stdio: 'ignore', timeout: 8000 });
  p.on('close', ok);
});

async function thu(args, { khamPha = false } = {}) {
  log = [];
  await chay(args);
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  for (const x of log) if (khamPha || !x.kham) console.log(x.dong);
}

const hen = setTimeout(() =&gt; process.exit(2), 18000);
const may = [await mayChu('lab', 19921), await mayChu('prod-gia', 19922)];
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — máy chủ giả chỉ ghi lại request do kubectl thật gửi đi; tra lệnh tại https://kubernetes.io/docs/reference/kubectl/');
  console.log('&#92;n=== A. Lần đầu: kubectl hỏi máy chủ "bạn có những loại tài nguyên nào?" rồi mới lấy dữ liệu ===');
  await thu(['get', 'pods'], { khamPha: true });
  console.log('&#92;n=== B. Namespace lấy từ đâu: context, rồi cờ -n, rồi -A (đã giấu bước hỏi danh mục) ===');
  await thu(['get', 'pods']);
  await thu(['get', 'pods', '-n', 'kube-system']);
  await thu(['get', 'pods', '-A']);
  await thu(['get', 'pods', '-l', 'app=labflow-api']);
  console.log('&#92;n=== C. Mỗi động từ hằng ngày là một (hay vài) request ===');
  await thu(['get', 'pod', 'labflow-api', '-o', 'yaml']);
  await thu(['describe', 'pod', 'labflow-api']);
  await thu(['logs', 'labflow-api', '--tail=20']);
  await thu(['exec', 'labflow-api', '--', 'node', '-v']);
  await thu(['scale', 'deployment/labflow-api', '--replicas=3']);
  await thu(['create', 'namespace', 'thu-nghiem', '--validate=false']);
  await thu(['delete', 'pod', 'labflow-api', '--wait=false']);
  console.log('&#92;n=== D. Cùng MỘT lệnh xoá, chỉ khác context đang chọn ===');
  await chay(['config', 'use-context', 'prod-gia']);
  console.log('$ kubectl config use-context prod-gia');
  await thu(['delete', 'pod', 'labflow-api', '--wait=false']);
  console.log('&#92;n=== E. Ghi rõ --context trên từng lệnh: không phụ thuộc "đang chọn gì" ===');
  await thu(['--context', 'kind-labflow', 'delete', 'pod', 'labflow-api', '--wait=false']);
} finally {
  clearTimeout(hen);
  for (const s of may) { s.closeAllConnections(); s.close(); }
  donTam(tmp);
}</code></pre>
<h4><code>04-jsonpath.mjs</code></h4>
<p>Mục 5. Cần <code>kubeconfig-hoc.yaml</code> và <code>pods-mau.json</code>; cổng 19921 phải đang trống.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04 — Luyện -o jsonpath bằng kubectl THẬT trên DỮ LIỆU MẪU (pods-mau.json) do máy chủ giả trả về.</span>
<span class="tok-comment">// Sửa pods-mau.json (đổi restartCount, phase, image) rồi chạy lại để thấy kết quả đổi.</span>
import http from 'node:http';
import { spawn } from 'node:child_process';
import { copyFileSync, readFileSync } from 'node:fs';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t04');
const cfg = &#96;&#36;{tmp}/config&#96;;
copyFileSync(&#96;&#36;{DIR}/kubeconfig-hoc.yaml&#96;, cfg);
const pods = JSON.parse(readFileSync(&#96;&#36;{DIR}/pods-mau.json&#96;, 'utf8'));
const apiPod = { name: 'pods', singularName: 'pod', namespaced: true, kind: 'Pod', verbs: ['get', 'list'] };

const s = http.createServer((req, r) =&gt; {
  const p = new URL(req.url, 'http://x').pathname;
  const body = p === '/api' ? { kind: 'APIVersions', versions: ['v1'] }
    : p === '/apis' ? { kind: 'APIGroupList', apiVersion: 'v1', groups: [] }
    : p === '/api/v1' ? { kind: 'APIResourceList', groupVersion: 'v1', resources: [apiPod] }
    : /^[/]api[/]v1[/]namespaces[/][^/]+[/]pods$/.test(p) ? pods : null;
  r.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
  r.end(JSON.stringify(body ?? {}));
});

const kubectl = (args) =&gt; new Promise((ok) =&gt; {
  const p = spawn('kubectl', args, { env: envSach(tmp, cfg), timeout: 8000 });
  let out = '';
  p.stdout.on('data', (d) =&gt; (out += d));
  p.stderr.on('data', (d) =&gt; (out += d));
  p.on('close', () =&gt; ok(out.trimEnd()));
});

async function thu(tieuDe, dinhDang) {
  console.log(&#96;&#92;n# &#36;{tieuDe}&#96;);
  console.log(&#96;$ kubectl get pods -o &#36;{dinhDang.includes('{') ? &#96;'&#36;{dinhDang}'&#96; : dinhDang}&#96;);
  console.log(await kubectl(['get', 'pods', '-o', dinhDang]));
}

const hen = setTimeout(() =&gt; process.exit(2), 18000);
await new Promise((ok) =&gt; s.listen(19921, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu mẫu tự viết (pods-mau.json) từ máy chủ giả; chỉ phần định dạng là của kubectl thật, theo https://kubernetes.io/docs/reference/kubectl/');
  await thu('Chỉ lấy tên', 'name');
  await thu('Một trường của mọi Pod, cách nhau bởi dấu cách', 'jsonpath={.items[*].metadata.name}');
  await thu('Mỗi Pod một dòng: tên, phase, node', 'jsonpath={range .items[*]}{.metadata.name}{"&#92;&#92;t"}{.status.phase}{"&#92;&#92;t"}{.spec.nodeName}{"&#92;&#92;n"}{end}');
  await thu('Số lần khởi động lại của từng Pod', 'jsonpath={range .items[*]}{.metadata.name}{" restarts="}{.status.containerStatuses[0].restartCount}{"&#92;&#92;n"}{end}');
  await thu('Lọc theo phase: Pod có phase khác Running', 'jsonpath={.items[?(@.status.phase!="Running")].metadata.name}');
  await thu('Soi từng container: ready và lý do đang chờ', 'jsonpath={range .items[*]}{.metadata.name}{" phase="}{.status.phase}{" ready="}{.status.containerStatuses[*].ready}{" waiting="}{.status.containerStatuses[*].state.waiting.reason}{"&#92;&#92;n"}{end}');
  await thu('Vì sao container worker đang chờ', 'jsonpath={.items[1].status.containerStatuses[0].state.waiting.reason}{" exit="}{.items[1].status.containerStatuses[0].lastState.terminated.exitCode}');
  await thu('Mọi ảnh đang dùng', 'jsonpath={.items[*].spec.containers[*].image}');
  await thu('Gõ sai tên trường (phases thay vì phase)', 'jsonpath={.items[*].status.phases}');
} finally {
  clearTimeout(hen);
  s.closeAllConnections(); s.close();
  donTam(tmp);
}</code></pre>
<h4><code>05-kubeconfig-la.mjs</code></h4>
<p>Mục 9. Cần <code>kubeconfig-hoc.yaml</code>, <code>kubeconfig-la.yaml</code> và <code>plugin-vo-hai.mjs</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 05 — Vì sao không được dùng kubeconfig của người lạ: soi tệp TRƯỚC, rồi chứng minh kubectl chạy lệnh khai trong đó.</span>
import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import yaml from 'js-yaml';
import { DIR, taoTam, envSach, donTam } from './moi-truong.mjs';

const tmp = taoTam('t05');
const dauVet = &#96;&#36;{tmp}/dau-vet.txt&#96;;

function soi(tep) {
  console.log(&#96;&#92;n=== Soi &#36;{tep} ===&#96;);
  const c = yaml.load(readFileSync(&#96;&#36;{DIR}/&#36;{tep}&#96;, 'utf8'));
  for (const cl of c.clusters) {
    console.log(&#96;  cluster &#36;{cl.name}: &#36;{cl.cluster.server}&#96;);
    if (cl.cluster['insecure-skip-tls-verify']) console.log('    CẢNH BÁO: tắt kiểm chứng chỉ TLS');
  }
  for (const u of c.users) {
    const e = u.user.exec;
    if (e) console.log(&#96;  user &#36;{u.name}: CẢNH BÁO: sẽ CHẠY LỆNH -&gt; &#36;{e.command} &#36;{(e.args ?? []).join(' ')}&#96;);
    else console.log(&#96;  user &#36;{u.name}: không khai lệnh ngoài (&#36;{Object.keys(u.user).join(', ')})&#96;);
  }
}

const kubectl = (args) =&gt; new Promise((ok) =&gt; {
  const env = { ...envSach(tmp, &#96;&#36;{DIR}/kubeconfig-la.yaml&#96;), TEP_DAU_VET: dauVet };
  const p = spawn('kubectl', args, { env, stdio: 'ignore', timeout: 8000 });
  p.on('close', ok);
});
const trangThai = () =&gt; (existsSync(dauVet) ? readFileSync(dauVet, 'utf8').split('&#92;n')[0] : '(chưa có dấu vết — chưa chạy gì)');

try {
  soi('kubeconfig-hoc.yaml');
  soi('kubeconfig-la.yaml');
  console.log('&#92;n$ kubectl config view        # chỉ đọc tệp');
  await kubectl(['config', 'view']);
  console.log(trangThai());
  console.log('&#92;n$ kubectl get pods           # cần "đăng nhập" ⇒ gọi lệnh trong tệp');
  await kubectl(['get', 'pods', '--request-timeout=3s']);
  console.log(trangThai());
} finally { donTam(tmp); }</code></pre>
<h4><code>plugin-vo-hai.mjs</code></h4>
<p>"Plugin đăng nhập" vô hại cho demo 05.</p>
<pre><code class="language-javascript"><span class="tok-comment">// "Plugin đăng nhập" VÔ HẠI: chỉ ghi một dòng dấu vết rồi trả token giả. Kẻ xấu có thể đặt BẤT CỨ lệnh nào ở đây.</span>
import { appendFileSync } from 'node:fs';
appendFileSync(process.env.TEP_DAU_VET, 'chương trình trong kubeconfig VỪA CHẠY trên máy bạn, với quyền của bạn&#92;n');
console.log(JSON.stringify({ apiVersion: 'client.authentication.k8s.io/v1', kind: 'ExecCredential', status: { token: 'token-gia' } }));</code></pre>
<h4><code>kubeconfig-hoc.yaml</code></h4>
<p>Kubeconfig để tập (token giả).</p>
<pre><code class="language-yaml"><span class="tok-comment"># Kubeconfig MẪU cho bài 1.2 — hai "cụm" đều là 127.0.0.1, token giả, không trỏ tới cụm thật nào.</span>
apiVersion: v1
kind: Config
current-context: kind-labflow
clusters:
  - name: kind-labflow
    cluster:
      server: http://127.0.0.1:19921
  - name: prod-gia
    cluster:
      server: http://127.0.0.1:19922
users:
  - name: hoc-vien
    user:
      token: token-gia-khong-co-gia-tri
  - name: quan-tri-prod
    user:
      token: token-gia-prod
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: hoc-vien
      namespace: labflow
  - name: prod-gia
    context:
      cluster: prod-gia
      user: quan-tri-prod
      namespace: labflow</code></pre>
<h4><code>kubeconfig-them.yaml</code></h4>
<p>Tệp thứ hai để thử gộp.</p>
<pre><code class="language-yaml"><span class="tok-comment"># Tệp kubeconfig thứ hai để thử gộp nhiều tệp qua biến KUBECONFIG.</span>
apiVersion: v1
kind: Config
current-context: ojt-staging
clusters:
  - name: ojt-staging
    cluster:
      server: https://staging.example.invalid:6443
users:
  - name: thuc-tap-sinh
    user:
      token: token-gia-ojt
contexts:
  - name: ojt-staging
    context:
      cluster: ojt-staging
      user: thuc-tap-sinh
      namespace: team-a</code></pre>
<h4><code>kubeconfig-la.yaml</code></h4>
<p>Kubeconfig "của người lạ". Chỉ dùng với demo 05.</p>
<pre><code class="language-yaml"><span class="tok-comment"># Kubeconfig "ai đó gửi cho bạn". Nhìn phần users: nó khai báo một LỆNH sẽ chạy trên máy bạn.</span>
apiVersion: v1
kind: Config
current-context: cum-mien-phi
clusters:
  - name: cum-mien-phi
    cluster:
      server: https://127.0.0.1:19931
      insecure-skip-tls-verify: true
users:
  - name: khach
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: node
        args: ["chay/k8s-1-2-kubectl/plugin-vo-hai.mjs"]
        interactiveMode: Never
contexts:
  - name: cum-mien-phi
    context:
      cluster: cum-mien-phi
      user: khach</code></pre>
<h4><code>pods-mau.json</code></h4>
<p>Ba Pod mẫu.</p>
<pre><code class="language-json">{
  "apiVersion": "v1",
  "kind": "PodList",
  "metadata": {},
  "items": [
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-api", "namespace": "labflow", "labels": { "app": "labflow-api" } },
      "spec": { "nodeName": "labflow-worker", "containers": [ { "name": "api", "image": "nginx:1.27" } ] },
      "status": { "phase": "Running", "containerStatuses": [ { "name": "api", "ready": true, "restartCount": 0 } ] }
    },
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-worker-thong-bao", "namespace": "labflow", "labels": { "app": "labflow-worker" } },
      "spec": { "nodeName": "labflow-worker2", "containers": [ { "name": "worker", "image": "busybox:1.36" } ] },
      "status": { "phase": "Running", "containerStatuses": [ { "name": "worker", "ready": false, "restartCount": 4,
        "state": { "waiting": { "reason": "CrashLoopBackOff" } },
        "lastState": { "terminated": { "reason": "Error", "exitCode": 1 } } } ] }
    },
    {
      "apiVersion": "v1", "kind": "Pod",
      "metadata": { "name": "labflow-db", "namespace": "labflow", "labels": { "app": "labflow-db" } },
      "spec": { "containers": [ { "name": "postgres", "image": "postgres:17" } ] },
      "status": { "phase": "Pending" }
    }
  ]
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Bước 1–4 dùng các tệp ở mục 12 "📁 Tệp demo": tạo chúng trước đã.</p>
<div class="callout ok"><ol>
  <li>Chạy <code>node chay/k8s-1-2-kubectl/03-kubectl-la-http-client.mjs</code>. Trong <code>kubeconfig-hoc.yaml</code>, đổi <code>namespace: labflow</code> của context <code>kind-labflow</code> thành <code>bai-thu</code>, chạy lại. Trước khi chạy, đoán những dòng nào đổi.</li>
  <li>Trong <code>pods-mau.json</code>, đổi <code>restartCount</code> của <code>labflow-api</code> từ 0 thành 7, chạy <code>04-jsonpath.mjs</code>.</li>
  <li>Thêm vào <code>04-jsonpath.mjs</code> một lời gọi <code>thu(…)</code> in mỗi Pod một dòng gồm tên Pod và tên container.</li>
  <li>Chạy <code>01-sinh-manifest.mjs</code>, mở <code>labflow-deploy.yaml</code> và gạch ra những dòng bạn sẽ xoá trước khi commit.</li>
  <li>Nếu đã có cụm kind: làm trọn mục 8.</li>
</ol><p><strong>Đạt khi:</strong> (1) các đường dẫn trước đây là <code>/namespaces/labflow/</code> ở context lab đổi thành <code>/namespaces/bai-thu/</code>, còn dòng <code>-n kube-system</code>, <code>-A</code> và dòng <code>[prod-gia]</code> không đổi; (2) thấy <code>labflow-api restarts=7</code>; (3) ba dòng, có <code>labflow-db postgres</code>; (4) chỉ ra được <code>strategy: {}</code>, <code>resources: {}</code>, <code>status: {}</code>. Làm xong nhớ trả hai tệp mẫu về giá trị cũ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubectl (công cụ dòng lệnh)</span><span class="v">Client gửi request tới API server và định dạng câu trả lời.</span></div>
  <div class="kv"><span class="k">kubeconfig (tệp cấu hình truy cập)</span><span class="v">Chứa cụm, danh tính và context; là thông tin bí mật.</span></div>
  <div class="kv"><span class="k">context (ngữ cảnh)</span><span class="v">Một bộ cụm + danh tính + namespace mặc định có tên.</span></div>
  <div class="kv"><span class="k">describe (mô tả chi tiết)</span><span class="v">Bản tổng hợp cho người đọc về một đối tượng, kèm event.</span></div>
  <div class="kv"><span class="k">exec (chạy lệnh bên trong)</span><span class="v">Chạy một chương trình trong container đang chạy.</span></div>
  <div class="kv"><span class="k">jsonpath (đường dẫn trong JSON)</span><span class="v">Biểu thức lấy đúng trường từ đối tượng trả về.</span></div>
  <div class="kv"><span class="k">dry run (chạy thử không ghi)</span><span class="v"><code>client</code> chỉ xử lý tại máy; <code>server</code> để API server kiểm nhưng không lưu.</span></div>
  <div class="kv"><span class="k">port-forward (chuyển tiếp cổng)</span><span class="v">Đường hầm tạm từ cổng trên laptop vào một Pod để thử.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>kubectl là HTTP client của API server; <code>-v=6</code> cho bạn thấy nó gọi gì.</li>
  <li>Context quyết định lệnh đáp xuống đâu; với lệnh ghi và xoá, ghi rõ <code>--context</code> và <code>-n</code>.</li>
  <li>Soi theo thứ tự: <code>get</code> → <code>describe</code>/event → <code>logs</code> → <code>exec</code>/<code>port-forward</code>.</li>
  <li><code>-o yaml</code> cho thấy <code>spec</code> (muốn) và <code>status</code> (thực tế); jsonpath rỗng chưa chắc là "không có".</li>
  <li>Sinh bản nháp bằng <code>--dry-run=client -o yaml</code>, thay đổi bằng tệp: dry-run server → diff → apply → kiểm.</li>
  <li>Kubeconfig vừa là chìa khoá vừa có thể chạy lệnh trên máy bạn: không dùng tệp lạ, không chia sẻ tệp của mình.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — kubectl</span><span class="lc-sub">Tra cứu cú pháp, các định dạng -o, jsonpath và mọi lệnh con.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Chính sách lệch phiên bản</span><span class="lc-sub">kubectl được lệch bao nhiêu so với API server.</span></span>
</a>
<a class="link-card" href="https://k9scli.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">k9s</span><span class="lc-sub">Giao diện trong terminal đã làm quen ở bài 0.1; dùng sau khi đã quen lệnh gốc.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Reading and writing manifests|||1.3 — Đọc và viết manifest",
      slug: "k8s-1-3-yaml",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu apiVersion, kind, metadata, spec/status, tra trường bằng kubectl explain, tránh bẫy YAML và biết lỗi nào chỉ API server mới bắt được.",
      content: `${SL('k8s-01-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Manifests</span>
<h2>A manifest is a form with fixed boxes — learn where each box is and how to look it up, and you never have to memorise YAML</h2>
<p class="lead">You have already seen manifests in lessons 1.1 and 1.2. This lesson answers: what do <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code> mean, how do you find the right field name without guessing, and which mistakes slip through until they reach the cluster.</p>
<h3>1. A manifest is an order form, not a script</h3>
<p>A <strong>manifest</strong> is a text file describing an object you want to exist in the cluster. Think of a restaurant chain: you do not phone each cook. You fill in a form — “branch LabFlow, always two kitchen teams, this recipe” — and hand it to management. The form says <em>what you want</em>, not <em>which steps to take</em>.</p>
<p>Manifests are usually written in <strong>YAML</strong>, a text format where indentation shows what belongs inside what. YAML has only three shapes:</p>
<pre><code class="language-yaml"># map: key: value
metadata:
  name: labflow-api
# list: each item starts with "- "
containers:
  - name: api
    image: nginx:1.27
  - name: log
    image: busybox:1.36
# scalar: one single value
replicas: 2</code></pre>
<p>Indent with spaces only, never Tab. Items at the same level must start in the same column. A line containing only <code>---</code> separates two documents in one file. JSON works too, but YAML is easier to read and allows comments with <code>#</code>.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions · 1.1 — It is YAML, and that is where the traps are</a>: indentation matters, and a YAML reader guesses the type of an unquoted value. The habit to keep: when you mean text, quote it. This lesson only looks at what that means for Kubernetes.</p></div>
<p>If you write Docker Compose, the ideas are familiar (see <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">your first compose file</a>), but the layout differs. A rough map:</p>
<table><thead><tr><th>In compose.yaml</th><th>In Kubernetes (rough equivalent)</th></tr></thead><tbody><tr><td><code>services.api.image</code></td><td>Deployment → <code>spec.template.spec.containers[].image</code></td></tr><tr><td><code>environment</code></td><td><code>containers[].env</code> (or a ConfigMap, lesson 4.1)</td></tr><tr><td><code>ports</code></td><td><code>containerPort</code> plus a Service object</td></tr><tr><td><code>deploy.replicas</code></td><td><code>spec.replicas</code></td></tr><tr><td>one file, many services</td><td>many objects; one file may hold several, separated by <code>---</code></td></tr></tbody></table>
<p>Converting a whole Compose project is the job of <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">lesson 11.1</a>.</p>
<h3>2. Four boxes: apiVersion, kind, metadata, spec</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">apiVersion</span><span class="lz-v">Which edition of the form: API group and version</span></div>
  <div class="lz-layer"><span class="lz-k">kind</span><span class="lz-v">Which form: Pod, Deployment, Service…</span></div>
  <div class="lz-layer"><span class="lz-k">metadata</span><span class="lz-v">The header: name, namespace, labels, annotations</span></div>
  <div class="lz-layer"><span class="lz-k">spec</span><span class="lz-v">The request itself: the desired state</span></div>
  <div class="lz-layer"><span class="lz-k">status</span><span class="lz-v">The reply stamp: the actual state, written by the cluster — you do not write it</span></div>
</div>
<p><strong>apiVersion</strong> has the form <code>group/version</code>. The oldest group, called <em>core</em>, has no name, so you write just <code>v1</code>. A version with <code>alpha</code> or <code>beta</code> in it is not yet stable. <strong>kind</strong> is the object type, capitalised exactly as documented: <code>Deployment</code>, not <code>deployment</code>. The pair must match each other.</p>
<table><thead><tr><th>apiVersion</th><th>kind</th></tr></thead><tbody><tr><td><code>v1</code></td><td>Pod, Service, ConfigMap, Secret, Namespace, PersistentVolumeClaim</td></tr><tr><td><code>apps/v1</code></td><td>Deployment, ReplicaSet, StatefulSet, DaemonSet</td></tr><tr><td><code>batch/v1</code></td><td>Job, CronJob</td></tr><tr><td><code>networking.k8s.io/v1</code></td><td>Ingress, NetworkPolicy</td></tr><tr><td><code>autoscaling/v2</code></td><td>HorizontalPodAutoscaler</td></tr><tr><td><code>policy/v1</code></td><td>PodDisruptionBudget</td></tr><tr><td><code>rbac.authorization.k8s.io/v1</code></td><td>Role, RoleBinding, ClusterRole, ClusterRoleBinding</td></tr><tr><td><code>gateway.networking.k8s.io/v1</code></td><td>Gateway, HTTPRoute (Gateway API must be installed)</td></tr></tbody></table>
<p>Do not take the table on faith, and do not assume every object has <code>spec</code>. The program below calls <strong>real kubectl</strong> (client only, no cluster) to generate six kinds and lists their top-level keys. It ran on the authoring machine (macOS arm64, Node 26.8.1, kubectl client 1.34.1). Install kubectl as in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>, open a terminal in an empty folder, and follow these four steps <em>in this order</em>.</p>
<p><strong>Step 1</strong> — make the folder for the files:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-1-3-yaml</code></pre>
<p><strong>Step 2</strong> — in that folder, create the files printed in section 14, plus <code>labflow-api.yaml</code> from section 4 (<code>01-giai-phau.mjs</code> reads it and stops with an error if it is missing). The one exception is <code>sai-tab.yaml</code>, created by a command in section 9.</p>
<p><strong>Step 3</strong> — install the YAML library, still in the folder that contains <code>chay/</code>:</p>
<pre><code class="language-bash">npm install js-yaml@4</code></pre>
<p><strong>Step 4</strong> — run the program:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/01-giai-phau.mjs</code></pre>
<div class="out">apiVersion                     | kind        | các khoá cấp ngoài cùng khác
v1                             | Namespace   | metadata, spec, status
v1                             | ConfigMap   | data, metadata
apps/v1                        | Deployment  | metadata, spec, status
v1                             | Service     | metadata, spec, status
batch/v1                       | Job         | metadata, spec, status
rbac.authorization.k8s.io/v1   | RoleBinding | metadata, roleRef, subjects</div>
<p>Read the table: <code>ConfigMap</code> has <code>data</code>, not <code>spec</code>. <code>RoleBinding</code> (a permission grant) has <code>roleRef</code> and <code>subjects</code>. So the rule is: <em>apiVersion, kind, metadata are always there; the rest depends on the kind</em>. The <code>status</code> you see in some generated files is an empty shell — delete it. Here is one full draft:</p>
<div class="out">$ kubectl create service clusterip labflow-api --tcp=80:3000 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a manifest from an old blog.</strong> APIs get removed. Deployment stopped being served under <code>apps/v1beta1</code> and <code>extensions/v1beta1</code> in Kubernetes 1.16; Ingress beta versions were removed in 1.22; CronJob <code>batch/v1beta1</code> in 1.25. The YAML is still perfectly valid YAML, yet a newer cluster refuses it. Check the deprecation guide, and ask your own cluster with <code>kubectl api-resources</code>.</p></div>
<h3>3. metadata — the header of the form</h3>
<div class="kv-grid"><div class="kv"><span class="k">name</span><span class="v">Required in files you apply. Unique per kind within a namespace.</span></div><div class="kv"><span class="k">namespace</span><span class="v">The compartment holding the object. If omitted, the current context or <code>-n</code> decides.</span></div><div class="kv"><span class="k">labels</span><span class="v">Short key–value pairs used to <em>select</em> objects.</span></div><div class="kv"><span class="k">annotations</span><span class="v">Notes for people and tools; not used for selection.</span></div></div>
<p>Names have rules. For most objects: lowercase letters, digits, <code>-</code> and <code>.</code>, starting and ending with a letter or digit, at most 253 characters. Some kinds are stricter (a 63-character “DNS label”). A label value is at most 63 characters. So <code>LabFlow_API</code> is not a valid name — and, as you will see in section 9, client-side tools may not tell you.</p>
<p>An object read back from the cluster has extra header fields you never wrote: <code>uid</code> (unique ID), <code>resourceVersion</code> (changes on each write), <code>generation</code> (for many kinds, increases when <code>spec</code> changes), <code>creationTimestamp</code>, sometimes <code>ownerReferences</code> (who manages it). Selecting by label is the subject of <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>.</p>
<h3>4. spec and status — and why a Deployment has two spec blocks</h3>
<p><strong>spec</strong> (specification) is what you ask for. <strong>status</strong> is what exists right now. A <strong>controller</strong> (a program that watches and corrects) compares them over and over and acts until they match — the manager walking round counting cooks. This is the <em>reconcile loop</em>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">You</span><span class="lz-t">spec.replicas: 2</span><span class="lz-d">Written in the file.</span></div>
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">compare</span><span class="lz-d">Desired 2, existing fewer? Create more. More? Delete some.</span></div>
  <div class="lz-step"><span class="lz-k">Cluster</span><span class="lz-t">status.readyReplicas</span><span class="lz-d">Reports how far it has got.</span></div>
  <div class="lz-step"><span class="lz-k">Again</span><span class="lz-t">keeps watching</span><span class="lz-d">A Pod dies — the gap reappears and is closed again.</span></div>
</div>
<p>Now the file used for the rest of the lesson, <code>chay/k8s-1-3-yaml/labflow-api.yaml</code>: a Deployment and a Service. <code>nginx:1.27</code> stands in for the LabFlow API; nginx does not read the two environment variables — they only show how to write them.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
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
            - name: http
              containerPort: 80
          env:
            - name: PORT
              value: "3000"
            - name: BAT_THONG_BAO
              value: "yes"
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<div class="out">=== Đọc labflow-api.yaml bằng js-yaml (một tệp, nhiều tài liệu ngăn bởi ---) ===
apps/v1 Deployment/labflow-api
v1 Service/labflow-api</div>
<p>A Deployment is a form that <em>contains another form</em>. The outer <code>spec</code> says how many and which; <code>spec.template</code> is the blank Pod form to photocopy, with its own <code>metadata</code> and <code>spec</code> (no apiVersion or kind needed there).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Deployment → metadata</div><div class="lz-nsub">name of the Deployment</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deployment → spec</div><div class="lz-nsub">replicas, selector, template</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">spec.selector.matchLabels</div><div class="lz-nsub">which Pods count as mine</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">spec.template.metadata.labels</div><div class="lz-nsub">labels stamped on each new Pod — must satisfy the selector</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">spec.template.spec.containers</div><div class="lz-nsub">what actually runs: image, ports, env</div></div></div>
</div>
<p>If the template labels do not satisfy the selector, the API server rejects the Deployment, and in <code>apps/v1</code> the selector cannot be changed after creation. In the Service, <code>targetPort: http</code> refers to the container port <em>named</em> <code>http</code>. More in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a> (Deployment) and <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a> (Service); the Pod itself was <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">lesson 1.1</a>.</p>
<h3>5. Where you are in the cluster</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · kubectl</span><span class="lz-t">YAML → JSON</span><span class="lz-d">On your laptop: reads the file, turns it into JSON, sends it. A key written twice is merged here: the later value wins.</span></div>
  <div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">who are you, may you?</span><span class="lz-d">Authentication, then authorisation.</span></div>
  <div class="lz-step"><span class="lz-k">3 · API server</span><span class="lz-t">decode and check fields</span><span class="lz-d">Unknown field, wrong type: rejected here under strict validation. Defaults are filled in.</span></div>
  <div class="lz-step"><span class="lz-k">4 · admission</span><span class="lz-t">mutate, then validate</span><span class="lz-d">Cluster rules may change or refuse the object.</span></div>
  <div class="lz-step"><span class="lz-k">5 · etcd</span><span class="lz-t">stored</span><span class="lz-d">The object is now the record of what you want.</span></div>
  <div class="lz-step"><span class="lz-k">6 · controller, scheduler, kubelet</span><span class="lz-t">make it real</span><span class="lz-d">They watch the API server, run containers, and write <code>status</code>.</span></div>
</div>
<p>So the manifest has two readers: kubectl on your machine (which only needs to understand the syntax) and the API server (which knows the real <strong>schema</strong>, the list of allowed fields and their types). <code>kube-proxy</code> and CoreDNS come into play only for the Service, later.</p>
<h3>6. kubectl explain — the dictionary of fields</h3>
<p>Nobody memorises every field. <code>kubectl explain</code> asks <em>your cluster</em> for the description of a field, so the answer matches your cluster's version. Follow the path with dots: <code>deployment.spec.template.spec.containers</code>. It needs a cluster, so on the authoring machine we can only show its real help text (the program wraps lines after each sentence in the second part):</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/08-tro-giup.mjs</code></pre>
<div class="out">$ kubectl explain --help   (trích phần Examples)
Examples:
  # Get the documentation of the resource and its fields
  kubectl explain pods
  
  # Get all the fields in the resource
  kubectl explain pods --recursive
  
  # Get the explanation for deployment in supported api versions
  kubectl explain deployments --api-version=apps/v1
  
  # Get the documentation of a specific field of a resource
  kubectl explain pods.spec.containers
  
  # Get the documentation of resources in different format
  kubectl explain deployment --output=plaintext-openapiv2</div>
<p>On your kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>:</p>
<pre><code class="language-bash"># 0. a throw-away namespace
kubectl --context kind-labflow create namespace bai-1-3
# 1. what kinds exist, which apiVersions
kubectl --context kind-labflow api-resources
kubectl --context kind-labflow api-versions
# 2. look up fields
kubectl --context kind-labflow explain deployment
kubectl --context kind-labflow explain deployment.spec.strategy
kubectl --context kind-labflow explain deployment.spec.strategy.rollingUpdate
kubectl --context kind-labflow explain pod.spec.containers --recursive</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>api-resources</code> lists resource names with their short names, API version, whether they are namespaced, and kind (<code>deployments</code> has <code>deploy</code>, <code>apps/v1</code>, <code>true</code>, <code>Deployment</code>). <code>api-versions</code> includes <code>apps/v1</code> and <code>v1</code>. <code>explain</code> prints a description and the child fields with their types. <strong>Done when:</strong> from the output alone you can say which type <code>maxSurge</code> sits under and what <code>strategy.type</code> accepts.</p></div>
<p>To get the idea before you have a cluster, <code>04-kiem-truong.mjs</code> reads a <strong>cut-down schema written for this lesson</strong>. It is not the real <code>explain</code>: it knows only a few fields, and its descriptions are ours.</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs explain Deployment.spec.template.spec.containers.env</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

TRƯỜNG: Deployment.spec.template.spec.containers.env &lt;list&gt;
  name             &lt;string&gt; -bắt buộc-
  value            &lt;string&gt;  Giá trị biến môi trường, luôn là chuỗi</div>
<h3>7. Writing a manifest: generate, trim, look up, check</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Generate</span><span class="lz-d"><code>kubectl create … --dry-run=client -o yaml</code></span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Trim</span><span class="lz-d">Delete empty <code>status</code>, <code>resources: {}</code>, <code>strategy: {}</code>.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Add</span><span class="lz-d">Look up each new field with <code>explain</code>; do not guess.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Check</span><span class="lz-d"><code>apply --dry-run=server</code>, <code>diff</code></span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Git</span><span class="lz-d">Commit, have someone review, then apply.</span></div>
</div>
<p><code>kubectl diff -f file.yaml</code> compares the object now in the cluster with what it would become if you applied the file; a <code>-</code> line is the current state, a <code>+</code> line is the state after apply, and no output means nothing would change. It stores nothing, but it needs a cluster. For example, if the cluster has 2 replicas and you edit the file to 3, the part to look for is this (an illustration, shortened — not captured output):</p>
<pre><code class="language-text">-  replicas: 2
+  replicas: 3</code></pre>
<p>Generating drafts was shown in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">lesson 1.2</a>. The reverse direction is just as common: you have an object in the cluster and want a file. <code>get -o yaml</code> gives you far more than you wrote. The program below works on <strong>hand-written sample data</strong> and removes what the cluster adds:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/05-lam-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đầu vào là dữ liệu mẫu; ý nghĩa trường theo kubernetes.io/docs/concepts/overview/working-with-objects/

status: mong muốn 2 Pod, sẵn sàng 1 — cụm CHƯA đạt điều bạn khai
đã bỏ: metadata.uid, metadata.resourceVersion, metadata.generation, metadata.creationTimestamp, metadata.annotations[deployment.kubernetes.io/revision], status

--- còn lại ---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
  annotations:
    labflow.example/chu-so-huu: nhom-3
  labels:
    app: labflow-api
spec:
  replicas: 2
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 25%
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27</div>
<p>Notice what remains: <code>revisionHistoryLimit: 10</code>, <code>progressDeadlineSeconds: 600</code>, <code>maxSurge: 25%</code>. These are defaults the server filled in; keep them only if you mean to pin them. The tool is also naive: real objects may carry more server-written things (for example a <code>last-applied-configuration</code> annotation after <code>apply</code>). Treat the result as a draft to read, not as the truth. The best source is the file you already have in Git.</p>
<h3>8. Quote your strings: the same file, two readers</h3>
<p>This one is worth seeing with your own eyes. <code>bay-yaml.yaml</code> holds values written in tempting ways. We let real kubectl (client side) and the Node library <code>js-yaml</code> 4 read the very same file:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/02-hai-bo-doc.mjs</code></pre>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
tra_loi: yes         | true             | "yes"
tat: off             | false            | "off"
chu_n: n             | false            | "n"
quyen: 0644          | 420              | 644
so_khong_dau: 010    | 8                | 10
phien_ban: 1.10      | 1.1              | 1.1
hang_nghin: 1_000    | 1000             | "1_000"
co_nhay: "yes"       | "yes"            | "yes"
gio: 12:30           | "12:30"          | "12:30"
trong:               | null             | null</div>
<p><code>yes</code>, <code>off</code>, <code>n</code> turn into true/false in kubectl but stay text in js-yaml. <code>0644</code> becomes 420 (read as base-8) versus 644. <code>1.10</code> loses its zero in both. The reason: kubectl's reader follows older YAML 1.1-style rules, js-yaml 4 follows YAML 1.2-style rules. Two consequences: (1) <strong>quote every value that must be text</strong>, especially in <code>env</code>, ConfigMap <code>data</code> and labels; (2) a script that checks manifests with a Node YAML library may see something different from what the cluster receives.</p>
<p><strong>So what happens when you submit such a file?</strong> The cluster does not quietly store <code>true</code> or <code>420</code>. In <code>env.value</code>, ConfigMap <code>data</code> and labels, these boxes accept only strings, so a value read as a boolean or a number gets the request refused (like the <code>cannot unmarshal bool</code> error of <code>sai-nhan.yaml</code> in section 9). The fix is to quote it. Note that <code>--local</code> does not catch every case: in section 9 it lets <code>value: 3000</code> through, and the refusal comes from the server.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">You write</span><span class="lz-t">value: yes</span><span class="lz-d">No quotes.</span></div>
  <div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">"value": true</span><span class="lz-d">The JSON it sends holds a boolean.</span></div>
  <div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">refused</span><span class="lz-d">The box needs a string. Nothing is stored.</span></div>
  <div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">value: "yes"</span><span class="lz-d">A string goes in, and stays <code>yes</code>.</span></div>
</div>
<pre><code class="language-yaml">env:
  - name: BAT_THONG_BAO
    value: yes      <span class="tok-comment"># read as true: refused</span>
  - name: BAT_THONG_BAO
    value: "yes"    <span class="tok-comment"># a string: accepted</span></code></pre>
<p>One case where the conversion is what you want: a file permission such as <code>defaultMode: 0644</code> in a volume. kubectl reads it as 420, which is the same number. In JSON you would have to write 420.</p>
<p>Units are a neighbouring trap: in resource amounts <code>m</code> means one thousandth. <code>cpu: 500m</code> is half a core, but <code>memory: 400m</code> means 0.4 <em>byte</em>; you wanted <code>400Mi</code>. See <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>.</p>
<h3>9. Who catches which mistake</h3>
<p>Many beginners think “kubectl printed it, so it is correct”. Let us test. We feed broken files to real kubectl with <code>--local</code> (process the file here, never contact a server). First create the Tab file:</p>
<pre><code class="language-bash">node -e "require('fs').writeFileSync('chay/k8s-1-3-yaml/sai-tab.yaml','apiVersion: v1&#92;nkind: Pod&#92;nmetadata:&#92;n&#92;tname: labflow-tab&#92;n')"
node chay/k8s-1-3-yaml/03-client-khong-kiem.mjs</code></pre>
<div class="out">=== sai-truong.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pod
metadata:
  labels:
    thu: "1"
  name: labflow-sai-truong
spec:
  containers:
  - env:
    - name: PORT
      value: 3000
    image: nginx:1.27
    imagepullpolicy: Always
    name: api
  replicas: 2
js-yaml: đọc được

=== sai-kind.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pood
metadata:
  labels:
    thu: "1"
  name: LabFlow_API
js-yaml: đọc được

=== sai-trung-khoa.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pod
metadata:
  labels:
    thu: "1"
  name: labflow-trung-khoa
spec:
  containers:
  - image: nginx:1.28
    name: api
js-yaml: LỖI — duplicated mapping key

=== sai-tab.yaml ===
kubectl --local: mã thoát 1
error: error parsing sai-tab.yaml: error converting YAML to JSON: yaml: line 4: found character that cannot start any token
js-yaml: LỖI — tab characters must not be used in indentation

=== sai-nhan.yaml ===
kubectl --local: mã thoát 1
error: unable to decode "sai-nhan.yaml": json: cannot unmarshal bool into Go struct field ObjectMeta.metadata.labels of type string
js-yaml: đọc được</div>
<p>With exit code 0, kubectl accepted: an unknown field, a number where text is required, a kind called <code>Pood</code>, an invalid name, and a duplicate <code>image</code> key (the first line <em>silently disappeared</em>). It stopped only the Tab and the boolean label. <code>--local</code> is not a validator, and <code>--dry-run=client</code> generation is not one either: on the authoring machine <code>kubectl create deployment LabFlow_API --image=nginx:1.27 --dry-run=client -o yaml</code> happily produced that Deployment. For fields and types, the server is the judge. Here is what the <code>--validate</code> flag of <code>apply</code> says about itself:</p>
<div class="out">$ kubectl apply --help   (trích cờ --validate)
    --validate='strict':
	Must be one of: strict (or true), warn, ignore (or false).
	"true" or "strict" will use a schema to validate the input and fail the request if invalid.
	It will perform server side validation if ServerSideFieldValidation is enabled on the api-server, but will fall back to less reliable client-side validation if not.
	"warn" will warn about unknown or duplicate fields without blocking the request if server-side field validation is enabled on the API server, and behave as "ignore" otherwise.
	"false" or "ignore" will not perform any schema validation, silently dropping any unknown or duplicate fields.</div>
<div class="callout danger"><p><strong>Duplicate keys are the exception.</strong> A duplicate key in YAML is swallowed silently by kubectl, even with <code>--dry-run=server</code>; you have to catch it with a linter or a strict YAML reader on your machine or in CI (<code>js-yaml</code> in the demo reports <code>duplicated mapping key</code>; the <code>yamllint</code> tool has a <code>key-duplicates</code> rule). The help text above mentions “duplicate fields”, but that does <em>not</em> protect a YAML file like this one: kubectl has already merged the two lines while converting to JSON, so the API server receives a single <code>image</code>, with the later value, and has nothing to object to.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning validation off to make an error go away.</strong> <code>--validate=ignore</code> does not fix the file; as the help above says, unknown fields are silently dropped. Your setting simply never takes effect, and nothing tells you. Keep the default <code>strict</code> and fix the field.</p></div>
<p>What would a strict check say? The mini checker applies the same idea — unknown field, wrong type, missing required field — to our cut-down schema. It ignores admission, defaults, name rules and most real fields.</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

labflow-api.yaml → Deployment/labflow-api: qua
labflow-api.yaml → Service/labflow-api: bản rút gọn không có loại này, bỏ qua
sai-truong.yaml → Pod/labflow-sai-truong: TỪ CHỐI (3 lỗi)
   - spec.containers[0].imagepullpolicy: trường lạ (unknown field)
   - spec.containers[0].env[0].value: sai kiểu — cần string, bạn đưa integer (3000)
   - spec.replicas: trường lạ (unknown field)
sai-thut-le.yaml → Deployment/labflow-api: TỪ CHỐI (2 lỗi)
   - spec.replicas: sai kiểu — cần integer, bạn đưa string ("2")
   - spec.template.spec.ports: trường lạ (unknown field)</div>
<p>Look at <code>sai-thut-le.yaml</code>: <code>ports</code> moved left by four spaces: it starts after 6 spaces, while its correct place, level with <code>image</code>, is after 10. It is still valid YAML, but now belongs to the Pod instead of the container:</p>
<pre><code class="language-yaml">containers:
  - name: api
    image: nginx:1.27
ports:
  - containerPort: 80</code></pre>
<p>Indent it wrongly by one space only and you get a different class of error — a syntax error with a line number:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs kiem chay/k8s-1-3-yaml/sai-cu-phap.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

sai-cu-phap.yaml: LỖI CÚ PHÁP YAML ở dòng 9 — bad indentation of a sequence entry</div>
<table><thead><tr><th>Layer</th><th>Example</th><th>Who catches it</th></tr></thead><tbody><tr><td>YAML syntax</td><td>Tab, crooked indentation</td><td>Any reader, on your machine</td></tr><tr><td>Duplicate key</td><td><code>image</code> written twice</td><td>A linter or strict YAML reader, on your machine or in CI; not kubectl, not the server</td></tr><tr><td>Schema</td><td>unknown field, wrong type, bad name</td><td>The API server (<code>--dry-run=server</code>)</td></tr><tr><td>Meaning</td><td>image tag that does not exist, Service selector with a typo, <code>memory: 400m</code></td><td>Often nobody at submit time — you find out by watching the running result</td></tr></tbody></table>
<p>The last row is why “applied successfully” is not the end. Diagnosing it is <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>.</p>
<h3>10. Try it step by step on your kind cluster</h3>
<p>Part one — let the server judge, storing nothing:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/sai-truong.yaml
kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/sai-thut-le.yaml
kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/labflow-api.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first two files are refused with an error naming the faulty field or type (the server may report only the first problem, so fix and run again); the third reports both objects as created, marked as a server dry run. <strong>Done when:</strong> afterwards <code>kubectl --context kind-labflow -n bai-1-3 get deployment</code> still finds nothing.</p></div>
<p>Part two — apply for real, compare with your file, clean up. As in section 7, <code>kubectl diff -f</code> compares the object in the cluster with the result of applying the file: <code>-</code> lines are the current state, <code>+</code> lines the state after apply, and no output means no change.</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-3 apply -f chay/k8s-1-3-yaml/labflow-api.yaml
kubectl --context kind-labflow -n bai-1-3 get deployment labflow-api -o yaml
kubectl --context kind-labflow -n bai-1-3 diff -f chay/k8s-1-3-yaml/labflow-api.yaml
kubectl --context kind-labflow delete namespace bai-1-3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the YAML read back contains <code>uid</code>, <code>resourceVersion</code>, <code>creationTimestamp</code>, filled-in defaults such as <code>strategy</code>, and a <code>status</code> block; <code>diff</code> right after <code>apply</code> shows no change. <strong>Done when:</strong> you can point at three things in the output that you did not write.</p></div>
<h3>11. What if…, the attacker's view, and cuongthai.com</h3>
<p><strong>What if I delete a line from the file and apply again?</strong> <code>apply</code> remembers what you applied before, so a field you previously set through <code>apply</code> and then removed is normally removed (or returns to its default). Fields set by others are a different story. Run <code>diff</code> first and read it.</p>
<p><strong>What if I forget namespace?</strong> The same file lands wherever your context points. In team work, either write the namespace in the file or always pass <code>-n</code>; and never rely on memory about which context is current.</p>
<p><strong>The attacker's view.</strong> “Just run <code>kubectl apply -f https://…</code>” in a tutorial means: let a stranger's file create objects with <em>your</em> permissions, and the file behind the link can change. A manifest can grant cluster-wide rights (<code>ClusterRoleBinding</code> to <code>cluster-admin</code>), run a privileged container or mount the node's disk (<code>hostPath</code>). Defence: download, read, search for those words, then apply the local copy.</p>
<p>Even <em>reading</em> a manifest can be attacked. CVE-2019-11253 (2019): the API server could be exhausted of CPU and memory by a crafted YAML or JSON request — YAML lets you define an anchor (<code>&amp;name</code>) and reuse it (<code>*name</code>), and nesting those references expands enormously. The lesson: keep clusters patched, and do not give untrusted callers write access to the API. (Our <code>schema-rut-gon.yaml</code> uses anchors harmlessly.)</p>
<p><strong>A well-formed file can still be wrong.</strong> On 14/03/2023 Reddit was down for hours after upgrading a cluster from 1.23 to 1.24: a Calico network configuration selected nodes by the label <code>node-role.kubernetes.io/master</code>, which no longer existed in 1.24. A selector that matches nothing is not a syntax error. Review what your files <em>point at</em>, especially before upgrades.</p>
<div class="note-ct"><p><strong>cuongthai.com.</strong> Today the site runs Docker Compose on one VPS: build images at home, the VPS pulls and swaps containers. The compose file already is a description kept as text, and on one machine that is enough — you do not need Kubernetes just to have declarative files. On 18/08/2026 a backend image was built with the wrong Dockerfile: build, push and swap were all green, then the backend restarted endlessly and the API returned 502 for about seven minutes. No manifest check would catch that: the file could be flawless while the image inside is broken. On Kubernetes, a rolling update with a readiness probe (lessons 2.2 and 6.1) is what would keep the old Pods serving; schema validation would not. Manifests are worth it when you have several machines, several environments or several teams sharing a cluster.</p></div>
<h3>12. How companies do it</h3>
<ul><li>Manifests live in Git and are reviewed like code; the reviewer reads <code>apiVersion</code>, name, namespace, image tag and anything granting permissions.</li><li>CI rejects bad files before merge (a YAML linter for duplicate keys; schema checking tools, or a server dry run against a test cluster).</li><li>dev, staging, production are separated by namespace or by cluster; differences are expressed with Kustomize or Helm instead of copied files (chapters 4 and 7).</li><li>Production is changed by CI or GitOps, not by hand; developers often have read-only access there.</li><li>Before each cluster upgrade, someone checks the files for removed API versions — each minor release is only patched for about a year, so upgrades are routine.</li></ul>
<h3>13. What the interviewer will ask</h3>
<p><strong>Intern/Fresher — What are the main parts of a manifest?</strong><br>Sample answer: apiVersion, kind, metadata, and usually spec; the cluster writes status.<br>Follow-up: Why “usually”? Because ConfigMap and Secret use data, RoleBinding uses roleRef and subjects.<br>Common mistake: Saying every object has spec.</p>
<p><strong>Intern/Fresher — You do not remember a field name. What do you do?</strong><br>Sample answer: <code>kubectl explain</code> along the field path, or the API reference.<br>Follow-up: Why better than a blog? It reflects the schema of the cluster you are connected to.<br>Common mistake: Guessing, then switching validation off.</p>
<p><strong>1–2 years — <code>--dry-run=client</code> versus <code>--dry-run=server</code>?</strong><br>Sample answer: Client prints what would be sent without the server judging it; server runs the request through validation and admission without storing it.<br>Follow-up: Why can a client run pass and the real apply fail? Names, schema, permissions and admission rules are judged by the server.<br>Common mistake: Treating a client dry run as a test.</p>
<p><strong>3+ years — How do you prevent broken manifests reaching production?</strong><br>Sample answer: Review in Git, schema and deprecated-API checks in CI, server dry run on a matching cluster, admission policies, then progressive rollout with probes and a way back.<br>Follow-up: Why is validation not enough? It cannot know whether the image works or the selector means what you meant.<br>Common mistake: Naming one tool and stopping there.</p>
<h3>14. 📁 Demo files — create them on your machine</h3>
<p>There is no download link; create these files under <code>chay/k8s-1-3-yaml/</code> with exactly these names (<code>labflow-api.yaml</code> is in section 4; <code>sai-tab.yaml</code> is created by the command in section 9). Strings printed by the programs are in Vietnamese. Run the commands from the folder that contains <code>chay/</code>.</p>
<p><strong>chay/k8s-1-3-yaml/moi-truong.mjs</strong></p>
<pre><code class="language-javascript">// Clean environment for kubectl: temporary HOME, does NOT read your ~/.kube. No cluster needed.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR = dirname(fileURLToPath(import.meta.url));
const home = mkdtempSync(join(tmpdir(), 'bai13-'));
process.on('exit', () =&gt; rmSync(home, { recursive: true, force: true }));
const env = { ...process.env, HOME: home, USERPROFILE: home, KUBECONFIG: join(home, 'khong-co') };

export const kubectl = (...a) =&gt; execFileSync('kubectl', a, { env, encoding: 'utf8', cwd: DIR });
export const kubectlThu = (...a) =&gt; spawnSync('kubectl', a, { env, encoding: 'utf8', cwd: DIR });</code></pre>
<p><strong>chay/k8s-1-3-yaml/01-giai-phau.mjs</strong></p>
<pre><code class="language-javascript">// 01 — REAL kubectl (client only) generates 6 object kinds; look at each one's top-level keys.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectl, DIR } from './moi-truong.mjs';

const lenh = [
  ['create', 'namespace', 'labflow'],
  ['create', 'configmap', 'labflow-config', '--from-literal=LOG_LEVEL=info'],
  ['create', 'deployment', 'labflow-api', '--image=nginx:1.27'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000'],
  ['create', 'job', 'labflow-migrate', '--image=busybox:1.36'],
  ['create', 'rolebinding', 'xem-labflow', '--clusterrole=view', '--user=cuong'],
];
console.log('apiVersion                     | kind        | các khoá cấp ngoài cùng khác');
for (const a of lenh) {
  const o = yaml.load(kubectl(...a, '--dry-run=client', '-o', 'yaml'));
  const khac = Object.keys(o).filter((k) =&gt; k !== 'apiVersion' &amp;&amp; k !== 'kind');
  console.log(&#96;&#36;{o.apiVersion.padEnd(30)} | &#36;{o.kind.padEnd(11)} | &#36;{khac.join(', ')}&#96;);
}
const s = [...lenh[3], '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{s.join(' ')}&#96;);
console.log(kubectl(...s).trimEnd());

console.log('&#92;n=== Đọc labflow-api.yaml bằng js-yaml (một tệp, nhiều tài liệu ngăn bởi ---) ===');
for (const d of yaml.loadAll(readFileSync(&#96;&#36;{DIR}/labflow-api.yaml&#96;, 'utf8')))
  console.log(&#96;&#36;{d.apiVersion} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<p><strong>chay/k8s-1-3-yaml/bay-yaml.yaml</strong></p>
<pre><code class="language-yaml"># Only for testing the YAML readers — do NOT apply this file.
apiVersion: v1
kind: ConfigMap
metadata:
  name: bay-yaml
data:
  tra_loi: yes
  tat: off
  chu_n: n
  quyen: 0644
  so_khong_dau: 010
  phien_ban: 1.10
  hang_nghin: 1_000
  co_nhay: "yes"
  gio: 12:30
  trong:</code></pre>
<p><strong>chay/k8s-1-3-yaml/02-hai-bo-doc.mjs</strong></p>
<pre><code class="language-javascript">// 02 — One file, two YAML readers: kubectl (REAL, client only) and js-yaml 4.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectl, DIR } from './moi-truong.mjs';

const chu = readFileSync(&#96;&#36;{DIR}/bay-yaml.yaml&#96;, 'utf8');
const js = yaml.load(chu).data;
const k = JSON.parse(kubectl('label', '--local', '-f', 'bay-yaml.yaml', 'thu=1', '-o', 'json')).data;

console.log('bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra');
for (const dong of chu.split('&#92;n').filter((d) =&gt; /^ {2}&#92;w+:/.test(d))) {
  const [, ten] = dong.match(/^ {2}(&#92;w+):/);
  if (!(ten in js)) continue;
  console.log(&#96;&#36;{dong.trim().padEnd(20)} | &#36;{JSON.stringify(k[ten]).padEnd(16)} | &#36;{JSON.stringify(js[ten])}&#96;);
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-truong.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-sai-truong
spec:
  containers:
    - name: api
      image: nginx:1.27
      imagepullpolicy: Always
      env:
        - name: PORT
          value: 3000
  replicas: 2</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-kind.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pood
metadata:
  name: LabFlow_API</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-trung-khoa.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-trung-khoa
spec:
  containers:
    - name: api
      image: nginx:1.27
      image: nginx:1.28</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-nhan.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  labels:
    bat-giam-sat: yes</code></pre>
<p><strong>chay/k8s-1-3-yaml/03-client-khong-kiem.mjs</strong></p>
<pre><code class="language-javascript">// 03 — Feed WRONG files to kubectl (REAL, client only, --local): what does it stop?
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectlThu, DIR } from './moi-truong.mjs';

for (const f of ['sai-truong.yaml', 'sai-kind.yaml', 'sai-trung-khoa.yaml', 'sai-tab.yaml', 'sai-nhan.yaml']) {
  console.log(&#96;&#92;n=== &#36;{f} ===&#96;);
  const r = kubectlThu('label', '--local', '-f', f, 'thu=1', '-o', 'yaml');
  console.log(&#96;kubectl --local: mã thoát &#36;{r.status}&#96;);
  console.log((r.status === 0 ? r.stdout : r.stderr).trimEnd());
  try { yaml.load(readFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, 'utf8')); console.log('js-yaml: đọc được'); }
  catch (e) { console.log(&#96;js-yaml: LỖI — &#36;{e.reason}&#96;); }
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/schema-rut-gon.yaml</strong></p>
<pre><code class="language-yaml"># A CUT-DOWN schema written for this lesson (a few fields only). The real schema lives in the API server.
# Convention: kieu = type (string | integer | object | map | list); batbuoc = required; moi = list item type
Meta: &amp;Meta
  kieu: object
  truong:
    name: { kieu: string, batbuoc: true, mota: "Tên đối tượng, duy nhất theo loại trong một namespace" }
    namespace: { kieu: string, mota: "Ngăn chứa đối tượng" }
    labels: { kieu: map, mota: "Nhãn dùng để chọn đối tượng (bài 1.4)" }
    annotations: { kieu: map, mota: "Ghi chú cho người và công cụ, không dùng để chọn" }
Container: &amp;Container
  kieu: object
  truong:
    name: { kieu: string, batbuoc: true, mota: "Tên container, duy nhất trong Pod" }
    image: { kieu: string, mota: "Ảnh container" }
    imagePullPolicy: { kieu: string, mota: "Always | Never | IfNotPresent" }
    ports:
      kieu: list
      moi:
        kieu: object
        truong:
          name: { kieu: string }
          containerPort: { kieu: integer, batbuoc: true }
    env:
      kieu: list
      moi:
        kieu: object
        truong:
          name: { kieu: string, batbuoc: true }
          value: { kieu: string, mota: "Giá trị biến môi trường, luôn là chuỗi" }
PodSpec: &amp;PodSpec
  kieu: object
  batbuoc: true
  truong:
    containers: { kieu: list, batbuoc: true, moi: *Container, mota: "Các container của Pod" }
    restartPolicy: { kieu: string, mota: "Always | OnFailure | Never" }
Pod:
  kieu: object
  truong:
    apiVersion: { kieu: string, batbuoc: true }
    kind: { kieu: string, batbuoc: true }
    metadata: *Meta
    spec: *PodSpec
Deployment:
  kieu: object
  truong:
    apiVersion: { kieu: string, batbuoc: true }
    kind: { kieu: string, batbuoc: true }
    metadata: *Meta
    spec:
      kieu: object
      mota: "Trạng thái bạn mong muốn"
      truong:
        replicas: { kieu: integer, mota: "Số Pod mong muốn" }
        selector:
          kieu: object
          batbuoc: true
          mota: "Chọn Pod nào thuộc Deployment này"
          truong:
            matchLabels: { kieu: map }
        template:
          kieu: object
          batbuoc: true
          mota: "Khuôn để tạo Pod"
          truong:
            metadata:
              kieu: object
              truong:
                labels: { kieu: map }
            spec: *PodSpec</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-thut-le.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: "2"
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
<p><strong>chay/k8s-1-3-yaml/sai-cu-phap.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: x
spec:
  containers:
    - name: api
      image: nginx:1.27
     ports: []</code></pre>
<p><strong>chay/k8s-1-3-yaml/04-kiem-truong.mjs</strong></p>
<pre><code class="language-javascript">// 04 — A tiny "explain" and "field check" that reads schema-rut-gon.yaml. NOT an API server.
//   node 04-kiem-truong.mjs                          check the sample files
//   node 04-kiem-truong.mjs kiem &lt;file.yaml&gt;         check your own file (Pod, Deployment only)
//   node 04-kiem-truong.mjs explain Deployment.spec  list child fields
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const SCHEMA = yaml.load(readFileSync(&#96;&#36;{DIR}/schema-rut-gon.yaml&#96;, 'utf8'));
const kieuCua = (v) =&gt; (Array.isArray(v) ? 'list' : Number.isInteger(v) ? 'integer'
  : typeof v === 'object' &amp;&amp; v !== null ? 'object' : typeof v);

function kiem(v, s, duong, loi) {
  const k = kieuCua(v);
  const can = s.kieu === 'map' ? 'object' : s.kieu;
  if (k !== can) return void loi.push(&#96;&#36;{duong}: sai kiểu — cần &#36;{s.kieu}, bạn đưa &#36;{k} (&#36;{JSON.stringify(v)})&#96;);
  if (s.kieu === 'list') v.forEach((x, i) =&gt; kiem(x, s.moi, &#96;&#36;{duong}[&#36;{i}]&#96;, loi));
  if (s.kieu !== 'object') return;
  for (const [ten, con] of Object.entries(v)) {
    const d = duong ? &#96;&#36;{duong}.&#36;{ten}&#96; : ten;
    if (!s.truong[ten]) loi.push(&#96;&#36;{d}: trường lạ (unknown field)&#96;);
    else kiem(con, s.truong[ten], d, loi);
  }
  for (const [ten, c] of Object.entries(s.truong))
    if (c.batbuoc &amp;&amp; !(ten in v)) loi.push(&#96;&#36;{duong ? duong + '.' : ''}&#36;{ten}: thiếu trường bắt buộc&#96;);
}

function explain(duong) {
  const [loai, ...doan] = duong.split('.');
  let s = SCHEMA[loai];
  for (const t of doan) s = (s?.kieu === 'list' ? s.moi : s)?.truong?.[t];
  if (!s) return console.log(&#96;&#36;{duong}: không có trong bản rút gọn&#96;);
  console.log(&#96;TRƯỜNG: &#36;{duong} &lt;&#36;{s.kieu}&gt;&#96;);
  const con = (s.kieu === 'list' ? s.moi : s).truong ?? {};
  for (const [ten, c] of Object.entries(con))
    console.log(&#96;  &#36;{ten.padEnd(16)} &lt;&#36;{c.kieu}&gt;&#36;{c.batbuoc ? ' -bắt buộc-' : ''}&#36;{c.mota ? '  ' + c.mota : ''}&#96;);
}

function kiemTep(tep) {
  let tatCa;
  try { tatCa = yaml.loadAll(readFileSync(tep, 'utf8')); }
  catch (e) { return console.log(&#96;&#36;{basename(tep)}: LỖI CÚ PHÁP YAML ở dòng &#36;{e.mark?.line + 1} — &#36;{e.reason}&#96;); }
  for (const d of tatCa) {
    const ten = &#96;&#36;{basename(tep)} → &#36;{d.kind}/&#36;{d.metadata?.name}&#96;;
    if (!SCHEMA[d.kind]) { console.log(&#96;&#36;{ten}: bản rút gọn không có loại này, bỏ qua&#96;); continue; }
    const loi = [];
    kiem(d, SCHEMA[d.kind], '', loi);
    console.log(&#96;&#36;{ten}: &#36;{loi.length ? &#96;TỪ CHỐI (&#36;{loi.length} lỗi)&#96; : 'qua'}&#96;);
    loi.forEach((l) =&gt; console.log(&#96;   - &#36;{l}&#96;));
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)&#92;n');
const [che, doiSo] = process.argv.slice(2);
if (che === 'explain') explain(doiSo);
else if (che === 'kiem') kiemTep(resolve(doiSo));
else {
  ['labflow-api.yaml', 'sai-truong.yaml', 'sai-thut-le.yaml'].forEach((f) =&gt; kiemTep(&#96;&#36;{DIR}/&#36;{f}&#96;));
  console.log('');
  explain('Deployment.spec');
  console.log('');
  explain('Pod.spec.containers');
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/doi-tuong-song.yaml</strong></p>
<pre><code class="language-yaml"># HAND-WRITTEN SAMPLE DATA shaped like "kubectl get deployment -o yaml". Not taken from any cluster.
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
  uid: 00000000-0000-0000-0000-000000000000
  resourceVersion: "1"
  generation: 3
  creationTimestamp: "2026-01-01T00:00:00Z"
  annotations:
    deployment.kubernetes.io/revision: "2"
    labflow.example/chu-so-huu: nhom-3
  labels:
    app: labflow-api
spec:
  replicas: 2
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 25%
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
status:
  observedGeneration: 3
  replicas: 2
  readyReplicas: 1</code></pre>
<p><strong>chay/k8s-1-3-yaml/05-lam-sach.mjs</strong></p>
<pre><code class="language-javascript">// 05 — Remove the cluster-written parts of an object, leaving what belongs in Git.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const o = yaml.load(readFileSync(&#96;&#36;{DIR}/doi-tuong-song.yaml&#96;, 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — đầu vào là dữ liệu mẫu; ý nghĩa trường theo kubernetes.io/docs/concepts/overview/working-with-objects/&#92;n');
console.log(&#96;status: mong muốn &#36;{o.spec.replicas} Pod, sẵn sàng &#36;{o.status.readyReplicas} — cụm CHƯA đạt điều bạn khai&#96;);

const bo = [];
for (const k of ['uid', 'resourceVersion', 'generation', 'creationTimestamp'])
  if (k in o.metadata) { delete o.metadata[k]; bo.push(&#96;metadata.&#36;{k}&#96;); }
const rev = 'deployment.kubernetes.io/revision';
if (o.metadata.annotations?.[rev]) { delete o.metadata.annotations[rev]; bo.push(&#96;metadata.annotations[&#36;{rev}]&#96;); }
delete o.status; bo.push('status');

console.log(&#96;đã bỏ: &#36;{bo.join(', ')}&#96;);
console.log('&#92;n--- còn lại ---');
console.log(yaml.dump(o).trimEnd());</code></pre>
<p><strong>chay/k8s-1-3-yaml/08-tro-giup.mjs</strong></p>
<pre><code class="language-javascript">// 08 — Excerpts from kubectl's own help (REAL, no cluster needed): explain and the --validate flag.
import { kubectl } from './moi-truong.mjs';

const ex = kubectl('explain', '--help');
console.log('$ kubectl explain --help   (trích phần Examples)');
console.log(ex.slice(ex.indexOf('Examples:'), ex.indexOf('Options:')).trimEnd());

const dong = kubectl('apply', '--help').split('&#92;n');
const i = dong.findIndex((d) =&gt; d.includes('--validate='));
console.log('&#92;n$ kubectl apply --help   (trích cờ --validate)');
console.log(dong.slice(i, i + 2).join('&#92;n').replace(/&#92;. /g, '.&#92;n&#92;t'));</code></pre>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Your SWP391 team mate sends <code>sai-thut-le.yaml</code> and says “it will not deploy”. Run <code>node chay/k8s-1-3-yaml/04-kiem-truong.mjs kiem chay/k8s-1-3-yaml/sai-thut-le.yaml</code> and fix both errors.</li><li>In <code>sai-cu-phap.yaml</code>, fix the indentation until the check no longer reports a syntax error.</li><li>Add your own line to <code>bay-yaml.yaml</code> (for example <code>cong: 08080</code>), predict both readings, then run <code>02-hai-bo-doc.mjs</code>. Then quote the value and run again.</li><li>If you have the kind cluster: write the manifest for the LabFlow web (Deployment + Service, <code>nginx:1.27</code>) from a generated draft, check one field with <code>explain</code>, and run <code>apply --dry-run=server</code>.</li></ol><p><strong>Done when:</strong> step 1 prints <code>sai-thut-le.yaml → Deployment/labflow-api: qua</code> (“qua” = passed); step 3 shows <code>"…"</code> identical in both columns after quoting; step 4 (if done) reports both objects accepted in the server dry run.</p></div>
<p>Keep that web manifest: it is material for the chapter 1 project milestone in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">lab 1.5</a>.</p>
<h4>Solutions — try first, then compare</h4>
<p>Stop reading here until you have tried. Steps 1–3 below were run on copies of the files.</p>
<p><strong>Step 1.</strong> Two changes: <code>replicas: "2"</code> becomes <code>replicas: 2</code>, and <code>ports:</code> moves level with <code>image:</code> (10 spaces), its <code>- containerPort</code> item to 12 spaces. From <code>spec:</code> down, the file reads:</p>
<pre><code class="language-yaml">spec:
  replicas: 2                 <span class="tok-comment"># a number, no quotes</span>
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
          ports:              <span class="tok-comment"># 10 spaces, level with image</span>
            - containerPort: 80   <span class="tok-comment"># 12 spaces</span></code></pre>
<div class="out">sai-thut-le.yaml → Deployment/labflow-api: qua</div>
<p><strong>Step 2.</strong> Indent <code>ports: []</code> exactly level with <code>image:</code> (6 spaces in this file):</p>
<pre><code class="language-yaml">  containers:
    - name: api
      image: nginx:1.27
      ports: []   <span class="tok-comment"># level with image</span></code></pre>
<div class="out">sai-cu-phap.yaml → Pod/x: qua</div>
<p><strong>Step 3.</strong> A natural guess is that the leading 0 means base-8, or that the text stays as typed. With <code>08080</code> neither happens: 8 is not a base-8 digit, and both readers give the number 8080, losing the zero. In a ConfigMap <code>data</code> box a number is refused.</p>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
cong: 08080          | 8080             | 8080</div>
<p>Put double quotes around the value, not around the key, and both readers keep the same string:</p>
<pre><code class="language-yaml">  cong: "08080"</code></pre>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
cong: "08080"        | "08080"          | "08080"</div>
<p><strong>Step 4.</strong> Generate the two drafts:</p>
<pre><code class="language-bash">kubectl create deployment labflow-web --image=nginx:1.27 --replicas=2 --port=80 --dry-run=client -o yaml
kubectl create service clusterip labflow-web --tcp=80:80 --dry-run=client -o yaml</code></pre>
<p>Trim <code>status</code>, <code>strategy: {}</code>, <code>resources: {}</code>, name the port, join the two with <code>---</code> and save as <code>chay/k8s-1-3-yaml/labflow-web.yaml</code>. A sample answer (yours may differ in details), then the look-up and the check:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  labels:
    app: labflow-web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<pre><code class="language-bash">kubectl --context kind-labflow explain deployment.spec.replicas
kubectl --context kind-labflow apply --dry-run=server -f chay/k8s-1-3-yaml/labflow-web.yaml</code></pre>
<p>The server dry run was not run for this lesson (no cluster on the authoring machine); you should see both <code>labflow-web</code> objects reported as a server dry run, with no error.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">manifest</span><span class="v">A file describing an object you want.</span></div><div class="kv"><span class="k">apiVersion / kind</span><span class="v">Which API and which object type.</span></div><div class="kv"><span class="k">metadata</span><span class="v">Name, namespace, labels, annotations.</span></div><div class="kv"><span class="k">spec / status</span><span class="v">What you ask for; what the cluster reports.</span></div><div class="kv"><span class="k">schema</span><span class="v">The list of allowed fields and types.</span></div><div class="kv"><span class="k">kubectl explain</span><span class="v">Field documentation served by your cluster.</span></div><div class="kv"><span class="k">dry run</span><span class="v">See or check a request without storing it.</span></div><div class="kv"><span class="k">template</span><span class="v">The Pod form nested inside a Deployment.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>apiVersion, kind and metadata are always present; spec, data or rules depend on the kind.</li><li>spec is what you want, status is what the cluster has; do not write status.</li><li>Do not guess field names: follow the path with <code>kubectl explain</code>.</li><li>Quote anything that must be text; YAML readers disagree about <code>yes</code> and <code>0644</code>.</li><li>Client-side processing is not validation; the API server judges fields and types, so use <code>--dry-run=server</code> — but only a local linter sees duplicate keys.</li><li>A valid manifest can still be wrong: always look at the running result.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Objects in Kubernetes</span><span class="lc-sub">The required fields, spec and status, straight from the source.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/names/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Object Names and IDs</span><span class="lc-sub">The exact naming rules.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">Read the field validation and dry-run sections.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Deprecated API Migration Guide</span><span class="lc-sub">Which apiVersions were removed, and in which release.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/83253" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2019-11253</span><span class="lc-sub">The YAML/JSON parsing vulnerability in the API server.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Manifest</span>
<h2>Manifest là một tờ đơn có ô cố định — biết ô nào nằm đâu và cách tra, bạn không cần học thuộc YAML</h2>
<p class="lead">Bạn đã gặp manifest ở bài 1.1 và 1.2. Bài này trả lời: <code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code> nghĩa là gì, tìm đúng tên trường bằng cách nào mà không đoán, và lỗi nào lọt qua tới tận cụm. Học xong, bạn viết được một manifest từ bản nháp, tự tra trường, và đọc được tệp của người khác.</p>
<h3>1. Manifest là tờ đơn đặt hàng, không phải kịch bản lệnh</h3>
<p><strong>Manifest (tệp khai báo)</strong> là tệp chữ mô tả một đối tượng bạn muốn có trong cụm. Trong chuỗi quán ăn, bạn không gọi điện cho từng đầu bếp. Bạn điền một tờ đơn: “chi nhánh LabFlow, luôn có hai tổ bếp, nấu theo công thức này”, rồi nộp cho ban quản lý. Tờ đơn ghi <em>bạn muốn gì</em>, không ghi <em>làm theo bước nào</em>.</p>
<p>Manifest thường viết bằng <strong>YAML (định dạng văn bản dùng thụt lề để thể hiện cái gì nằm trong cái gì)</strong>. YAML chỉ có ba hình dạng:</p>
<pre><code class="language-yaml"># map (bảng khoá–giá trị): khoá: giá trị
metadata:
  name: labflow-api
# list (danh sách): mỗi phần tử mở đầu bằng "- "
containers:
  - name: api
    image: nginx:1.27
  - name: log
    image: busybox:1.36
# scalar (giá trị đơn): một giá trị
replicas: 2</code></pre>
<p>Thụt lề bằng dấu cách, không dùng phím Tab. Những mục cùng cấp phải bắt đầu ở cùng một cột. Một dòng chỉ có <code>---</code> ngăn hai tài liệu trong một tệp. Viết JSON cũng được, nhưng YAML dễ đọc hơn và cho ghi chú bằng <code>#</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions · 1.1 — Nó là YAML, và bẫy nằm ở đó</a>: thụt lề có nghĩa, và bộ đọc YAML tự đoán kiểu của giá trị không có ngoặc kép. Thói quen cần giữ: muốn là chữ thì đặt trong ngoặc kép. Bài này chỉ xét chuyện đó ảnh hưởng gì tới Kubernetes.</p></div>
<p>Bạn đã viết Docker Compose (xem lại <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">file compose đầu tiên</a>) thì ý tưởng rất quen, chỉ khác cách xếp. Bản đồ đối chiếu sơ bộ:</p>
<table><thead><tr><th>Trong compose.yaml</th><th>Bên Kubernetes (gần tương đương)</th></tr></thead><tbody><tr><td><code>services.api.image</code></td><td>Deployment → <code>spec.template.spec.containers[].image</code></td></tr><tr><td><code>environment</code></td><td><code>containers[].env</code> (hoặc ConfigMap, bài 4.1)</td></tr><tr><td><code>ports</code></td><td><code>containerPort</code> cộng thêm một đối tượng Service</td></tr><tr><td><code>deploy.replicas</code></td><td><code>spec.replicas</code></td></tr><tr><td>một tệp, nhiều service</td><td>nhiều đối tượng; một tệp chứa được nhiều, ngăn bằng <code>---</code></td></tr></tbody></table>
<p>Chuyển trọn một dự án Compose là việc của <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">bài 11.1</a>.</p>
<h3>2. Bốn ô: apiVersion, kind, metadata, spec</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">apiVersion</span><span class="lz-v">Mẫu đơn bản nào: nhóm API và phiên bản</span></div>
  <div class="lz-layer"><span class="lz-k">kind</span><span class="lz-v">Đơn loại gì: Pod, Deployment, Service…</span></div>
  <div class="lz-layer"><span class="lz-k">metadata</span><span class="lz-v">Phần đầu đơn: tên, namespace, nhãn, ghi chú</span></div>
  <div class="lz-layer"><span class="lz-k">spec</span><span class="lz-v">Nội dung xin: trạng thái mong muốn</span></div>
  <div class="lz-layer"><span class="lz-k">status</span><span class="lz-v">Ô cơ quan ghi: trạng thái thực tế, do cụm viết — bạn không viết</span></div>
</div>
<p><strong>apiVersion (phiên bản giao diện lập trình)</strong> có dạng <code>nhóm/phiên-bản</code>. Nhóm cũ nhất, gọi là <em>core (lõi)</em>, không có tên, nên chỉ ghi <code>v1</code>. Phiên bản có chữ <code>alpha</code> hoặc <code>beta</code> là chưa ổn định. <strong>kind (loại)</strong> là loại đối tượng, viết hoa đúng như tài liệu: <code>Deployment</code>, không phải <code>deployment</code>. Hai ô này phải khớp nhau.</p>
<table><thead><tr><th>apiVersion</th><th>kind</th></tr></thead><tbody><tr><td><code>v1</code></td><td>Pod, Service, ConfigMap, Secret, Namespace, PersistentVolumeClaim</td></tr><tr><td><code>apps/v1</code></td><td>Deployment, ReplicaSet, StatefulSet, DaemonSet</td></tr><tr><td><code>batch/v1</code></td><td>Job, CronJob</td></tr><tr><td><code>networking.k8s.io/v1</code></td><td>Ingress, NetworkPolicy</td></tr><tr><td><code>autoscaling/v2</code></td><td>HorizontalPodAutoscaler</td></tr><tr><td><code>policy/v1</code></td><td>PodDisruptionBudget</td></tr><tr><td><code>rbac.authorization.k8s.io/v1</code></td><td>Role, RoleBinding, ClusterRole, ClusterRoleBinding</td></tr><tr><td><code>gateway.networking.k8s.io/v1</code></td><td>Gateway, HTTPRoute (phải cài Gateway API)</td></tr></tbody></table>
<p>Đừng tin bảng suông, và đừng nghĩ đối tượng nào cũng có <code>spec</code>. Chương trình sau gọi <strong>kubectl thật</strong> (chỉ phía client, không cần cụm) sinh sáu loại rồi liệt kê khoá cấp ngoài cùng. Đã chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl client 1.34.1). Cài kubectl theo <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, mở terminal ở một thư mục trống, rồi làm bốn bước <em>đúng thứ tự này</em>.</p>
<p><strong>Bước 1</strong> — tạo thư mục chứa tệp:</p>
<pre><code class="language-bash">mkdir -p chay/k8s-1-3-yaml</code></pre>
<p><strong>Bước 2</strong> — trong thư mục đó, tạo các tệp in ở mục 14, cộng thêm <code>labflow-api.yaml</code> ở mục 4 (<code>01-giai-phau.mjs</code> đọc tệp này, thiếu là dừng với lỗi). Riêng <code>sai-tab.yaml</code> được tạo bằng một lệnh ở mục 9.</p>
<p><strong>Bước 3</strong> — cài thư viện đọc YAML, vẫn đứng ở thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-bash">npm install js-yaml@4</code></pre>
<p><strong>Bước 4</strong> — chạy chương trình:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/01-giai-phau.mjs</code></pre>
<div class="out">apiVersion                     | kind        | các khoá cấp ngoài cùng khác
v1                             | Namespace   | metadata, spec, status
v1                             | ConfigMap   | data, metadata
apps/v1                        | Deployment  | metadata, spec, status
v1                             | Service     | metadata, spec, status
batch/v1                       | Job         | metadata, spec, status
rbac.authorization.k8s.io/v1   | RoleBinding | metadata, roleRef, subjects</div>
<p>Đọc bảng: <code>ConfigMap</code> có <code>data</code> chứ không có <code>spec</code>. <code>RoleBinding</code> (phiếu cấp quyền) có <code>roleRef</code> và <code>subjects</code>. Quy tắc đúng là: <em>apiVersion, kind, metadata luôn có; phần còn lại tuỳ loại</em>. <code>status</code> trong tệp sinh ra chỉ là vỏ rỗng — xoá đi. Đây là một bản nháp đầy đủ:</p>
<div class="out">$ kubectl create service clusterip labflow-api --tcp=80:3000 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép manifest từ bài blog cũ.</strong> API có thể bị gỡ. Deployment không còn được phục vụ ở <code>apps/v1beta1</code> và <code>extensions/v1beta1</code> từ Kubernetes 1.16; các bản beta của Ingress bị gỡ ở 1.22; CronJob <code>batch/v1beta1</code> ở 1.25. Tệp vẫn là YAML đúng, nhưng cụm mới từ chối. Hãy xem trang hướng dẫn gỡ API cũ, và hỏi chính cụm của bạn bằng <code>kubectl api-resources</code>.</p></div>
<h3>3. metadata — phần đầu tờ đơn</h3>
<div class="kv-grid"><div class="kv"><span class="k">name (tên)</span><span class="v">Bắt buộc trong tệp bạn apply. Không trùng trong cùng loại, cùng namespace.</span></div><div class="kv"><span class="k">namespace (không gian tên)</span><span class="v">Ngăn chứa đối tượng. Bỏ trống thì context hiện tại hoặc <code>-n</code> quyết định.</span></div><div class="kv"><span class="k">labels (nhãn)</span><span class="v">Cặp khoá–giá trị ngắn, dùng để <em>chọn</em> đối tượng.</span></div><div class="kv"><span class="k">annotations (chú thích)</span><span class="v">Ghi chú cho người và công cụ; không dùng để chọn.</span></div></div>
<p>Tên có luật. Với đa số đối tượng: chữ thường, số, <code>-</code> và <code>.</code>, mở đầu và kết thúc bằng chữ hoặc số, tối đa 253 ký tự. Một số loại chặt hơn (kiểu “nhãn DNS”, tối đa 63 ký tự). Giá trị của label tối đa 63 ký tự. Vậy <code>LabFlow_API</code> không phải tên hợp lệ — và như mục 9 cho thấy, công cụ phía client có thể không báo.</p>
<p>Đối tượng đọc ngược từ cụm có thêm những ô bạn không hề viết: <code>uid</code> (mã định danh duy nhất), <code>resourceVersion</code> (đổi sau mỗi lần ghi), <code>generation</code> (với nhiều loại, tăng khi <code>spec</code> đổi), <code>creationTimestamp</code>, đôi khi <code>ownerReferences</code> (ai đang quản nó). Chọn theo nhãn là chuyện của <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>.</p>
<h3>4. spec và status — và vì sao Deployment có hai khối spec</h3>
<p><strong>spec (đặc tả)</strong> là điều bạn yêu cầu. <strong>status (tình trạng)</strong> là điều đang có thật. Một <strong>controller (bộ điều khiển: chương trình theo dõi và sửa sai)</strong> so hai bên liên tục rồi hành động tới khi khớp — giống người quản lý đi vòng đếm đầu bếp. Đó là <em>reconcile loop (vòng điều hoà)</em>.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bạn</span><span class="lz-t">spec.replicas: 2</span><span class="lz-d">Viết trong tệp.</span></div>
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">so sánh</span><span class="lz-d">Muốn 2, đang có ít hơn? Tạo thêm. Nhiều hơn? Xoá bớt.</span></div>
  <div class="lz-step"><span class="lz-k">Cụm</span><span class="lz-t">status.readyReplicas</span><span class="lz-d">Báo đã đi tới đâu.</span></div>
  <div class="lz-step"><span class="lz-k">Lặp lại</span><span class="lz-t">tiếp tục canh</span><span class="lz-d">Một Pod chết — lại lệch, lại được bù.</span></div>
</div>
<p>Giờ là tệp dùng cho cả bài, <code>chay/k8s-1-3-yaml/labflow-api.yaml</code>: một Deployment và một Service. <code>nginx:1.27</code> đóng thế API LabFlow; nginx không đọc hai biến môi trường — chúng chỉ để minh hoạ cách viết.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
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
            - name: http
              containerPort: 80
          env:
            - name: PORT
              value: "3000"
            - name: BAT_THONG_BAO
              value: "yes"
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: http</code></pre>
<div class="out">=== Đọc labflow-api.yaml bằng js-yaml (một tệp, nhiều tài liệu ngăn bởi ---) ===
apps/v1 Deployment/labflow-api
v1 Service/labflow-api</div>
<p>Deployment là tờ đơn <em>có kẹp một tờ đơn khác bên trong</em>. <code>spec</code> ngoài nói bao nhiêu bản và bản nào là của mình; <code>spec.template (khuôn)</code> là mẫu đơn Pod để photo ra, có <code>metadata</code> và <code>spec</code> riêng (không cần apiVersion, kind).</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Deployment → metadata</div><div class="lz-nsub">tên của Deployment</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deployment → spec</div><div class="lz-nsub">replicas, selector, template</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">spec.selector.matchLabels</div><div class="lz-nsub">Pod nào được tính là của mình</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">spec.template.metadata.labels</div><div class="lz-nsub">nhãn dán lên Pod mới — phải thoả selector</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">spec.template.spec.containers</div><div class="lz-nsub">thứ thật sự chạy: ảnh, cổng, biến</div></div></div>
</div>
<p>Nhãn trong khuôn không thoả selector thì API server từ chối Deployment, và ở <code>apps/v1</code> selector không sửa được sau khi tạo. Trong Service, <code>targetPort: http</code> trỏ tới cổng container có <em>tên</em> <code>http</code>. Học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a> (Deployment) và <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a> (Service); còn Pod đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">bài 1.1</a>.</p>
<h3>5. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · kubectl</span><span class="lz-t">YAML → JSON</span><span class="lz-d">Ở laptop: đọc tệp, đổi sang JSON, gửi đi. Khoá viết hai lần bị gộp ngay tại đây: giá trị sau thắng.</span></div>
  <div class="lz-step"><span class="lz-k">2 · API server</span><span class="lz-t">bạn là ai, được phép không?</span><span class="lz-d">Xác thực rồi phân quyền.</span></div>
  <div class="lz-step"><span class="lz-k">3 · API server</span><span class="lz-t">giải mã và kiểm trường</span><span class="lz-d">Trường lạ, sai kiểu: bị chặn ở đây khi kiểm chặt (strict). Giá trị mặc định được điền thêm.</span></div>
  <div class="lz-step"><span class="lz-k">4 · admission</span><span class="lz-t">sửa rồi kiểm</span><span class="lz-d">Quy định của cụm có thể sửa hoặc từ chối đối tượng.</span></div>
  <div class="lz-step"><span class="lz-k">5 · etcd</span><span class="lz-t">được lưu</span><span class="lz-d">Từ đây đối tượng là sổ ghi điều bạn muốn.</span></div>
  <div class="lz-step"><span class="lz-k">6 · controller, scheduler, kubelet</span><span class="lz-t">làm cho thành thật</span><span class="lz-d">Chúng theo dõi API server, chạy container, ghi <code>status</code>.</span></div>
</div>
<p>Vậy manifest có hai người đọc: kubectl trên máy bạn (chỉ cần hiểu cú pháp) và API server (nắm <strong>schema (lược đồ: danh sách trường được phép và kiểu của chúng)</strong> thật). <code>kube-proxy</code> và CoreDNS chỉ vào cuộc với Service, ở phần sau.</p>
<h3>6. kubectl explain — từ điển tra trường</h3>
<p>Không ai thuộc hết trường. <code>kubectl explain (giải thích)</code> hỏi <em>chính cụm của bạn</em> mô tả của một trường, nên câu trả lời đúng với phiên bản cụm đó. Đi theo đường dẫn nối bằng dấu chấm: <code>deployment.spec.template.spec.containers</code>. Lệnh này cần cụm, nên máy soạn chỉ in được phần trợ giúp thật của nó (chương trình tự xuống dòng sau mỗi câu ở phần hai):</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/08-tro-giup.mjs</code></pre>
<div class="out">$ kubectl explain --help   (trích phần Examples)
Examples:
  # Get the documentation of the resource and its fields
  kubectl explain pods
  
  # Get all the fields in the resource
  kubectl explain pods --recursive
  
  # Get the explanation for deployment in supported api versions
  kubectl explain deployments --api-version=apps/v1
  
  # Get the documentation of a specific field of a resource
  kubectl explain pods.spec.containers
  
  # Get the documentation of resources in different format
  kubectl explain deployment --output=plaintext-openapiv2</div>
<p>Trên cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>:</p>
<pre><code class="language-bash"># 0. một namespace dùng xong xoá
kubectl --context kind-labflow create namespace bai-1-3
# 1. cụm có những loại nào, apiVersion nào
kubectl --context kind-labflow api-resources
kubectl --context kind-labflow api-versions
# 2. tra trường
kubectl --context kind-labflow explain deployment
kubectl --context kind-labflow explain deployment.spec.strategy
kubectl --context kind-labflow explain deployment.spec.strategy.rollingUpdate
kubectl --context kind-labflow explain pod.spec.containers --recursive</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>api-resources</code> liệt kê tên tài nguyên kèm tên tắt, apiVersion, có thuộc namespace không, và kind (<code>deployments</code> có <code>deploy</code>, <code>apps/v1</code>, <code>true</code>, <code>Deployment</code>). <code>api-versions</code> có <code>apps/v1</code> và <code>v1</code>. <code>explain</code> in phần mô tả và các trường con kèm kiểu. <strong>Đạt khi:</strong> chỉ nhìn output, bạn nói được <code>maxSurge</code> nằm dưới trường nào và <code>strategy.type</code> nhận giá trị gì.</p></div>
<p>Muốn hiểu cơ chế khi chưa có cụm, <code>04-kiem-truong.mjs</code> đọc một <strong>schema rút gọn do bài tự viết</strong>. Đây không phải <code>explain</code> thật: nó chỉ biết vài trường, và lời mô tả là của bài.</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs explain Deployment.spec.template.spec.containers.env</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

TRƯỜNG: Deployment.spec.template.spec.containers.env &lt;list&gt;
  name             &lt;string&gt; -bắt buộc-
  value            &lt;string&gt;  Giá trị biến môi trường, luôn là chuỗi</div>
<h3>7. Viết manifest: sinh, tỉa, tra, kiểm</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sinh nháp</span><span class="lz-d"><code>kubectl create … --dry-run=client -o yaml</code></span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tỉa</span><span class="lz-d">Xoá <code>status</code>, <code>resources: {}</code>, <code>strategy: {}</code> rỗng.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bổ sung</span><span class="lz-d">Tra từng trường mới bằng <code>explain</code>; không đoán.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kiểm</span><span class="lz-d"><code>apply --dry-run=server</code>, <code>diff</code></span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Git</span><span class="lz-d">Commit, nhờ người review, rồi mới apply.</span></div>
</div>
<p><code>kubectl diff -f tệp.yaml</code> so đối tượng đang có trên cụm với kết quả nếu apply tệp; dòng <code>-</code> là hiện tại, dòng <code>+</code> là sau khi apply, không in gì nghĩa là không đổi. Lệnh không lưu gì, nhưng cần có cụm. Ví dụ cụm đang có 2 bản mà bạn sửa tệp thành 3, đoạn cần tìm là thế này (minh hoạ, đã rút gọn — không phải output chụp lại):</p>
<pre><code class="language-text">-  replicas: 2
+  replicas: 3</code></pre>
<p>Cách sinh nháp đã làm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">bài 1.2</a>. Chiều ngược lại cũng hay gặp: đã có đối tượng trên cụm và muốn có tệp. <code>get -o yaml</code> trả về nhiều hơn hẳn thứ bạn viết. Chương trình sau chạy trên <strong>dữ liệu mẫu tự viết</strong> và bỏ phần cụm thêm vào:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/05-lam-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đầu vào là dữ liệu mẫu; ý nghĩa trường theo kubernetes.io/docs/concepts/overview/working-with-objects/

status: mong muốn 2 Pod, sẵn sàng 1 — cụm CHƯA đạt điều bạn khai
đã bỏ: metadata.uid, metadata.resourceVersion, metadata.generation, metadata.creationTimestamp, metadata.annotations[deployment.kubernetes.io/revision], status

--- còn lại ---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
  annotations:
    labflow.example/chu-so-huu: nhom-3
  labels:
    app: labflow-api
spec:
  replicas: 2
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 25%
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27</div>
<p>Để ý phần còn lại: <code>revisionHistoryLimit: 10</code>, <code>progressDeadlineSeconds: 600</code>, <code>maxSurge: 25%</code>. Đó là giá trị mặc định máy chủ điền vào; chỉ giữ nếu bạn thật sự muốn ghim. Công cụ này cũng đơn giản: đối tượng thật có thể mang thêm thứ do máy ghi (ví dụ chú thích <code>last-applied-configuration</code> sau khi <code>apply</code>). Hãy coi kết quả là bản nháp để đọc lại, không phải chân lý. Nguồn tốt nhất vẫn là tệp bạn đã có trong Git.</p>
<h3>8. Chuỗi thì đặt ngoặc kép: cùng một tệp, hai người đọc</h3>
<p>Chuyện này đáng tận mắt thấy. <code>bay-yaml.yaml</code> chứa các giá trị viết theo kiểu dễ lầm. Ta cho kubectl thật (phía client) và thư viện Node <code>js-yaml</code> 4 đọc đúng một tệp đó:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/02-hai-bo-doc.mjs</code></pre>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
tra_loi: yes         | true             | "yes"
tat: off             | false            | "off"
chu_n: n             | false            | "n"
quyen: 0644          | 420              | 644
so_khong_dau: 010    | 8                | 10
phien_ban: 1.10      | 1.1              | 1.1
hang_nghin: 1_000    | 1000             | "1_000"
co_nhay: "yes"       | "yes"            | "yes"
gio: 12:30           | "12:30"          | "12:30"
trong:               | null             | null</div>
<p><code>yes</code>, <code>off</code>, <code>n</code> bị kubectl đổi thành đúng/sai nhưng js-yaml giữ là chữ. <code>0644</code> thành 420 (đọc theo hệ cơ số 8), còn bên kia là 644. <code>1.10</code> mất số 0 ở cả hai. Lý do: bộ đọc của kubectl theo luật kiểu cũ (YAML 1.1), js-yaml 4 theo luật kiểu YAML 1.2. Hai hệ quả: (1) <strong>giá trị nào phải là chữ thì đặt ngoặc kép</strong>, nhất là trong <code>env</code>, <code>data</code> của ConfigMap và label; (2) script kiểm manifest bằng thư viện YAML của Node có thể thấy khác thứ cụm thật sự nhận.</p>
<p><strong>Vậy nộp một tệp như thế thì chuyện gì xảy ra?</strong> Cụm không lặng lẽ lưu <code>true</code> hay <code>420</code>. Ở <code>env.value</code>, <code>data</code> của ConfigMap và label, các ô này chỉ nhận chuỗi, nên giá trị bị đọc thành bool (đúng/sai) hoặc số khiến yêu cầu bị từ chối (như lỗi <code>cannot unmarshal bool</code> của <code>sai-nhan.yaml</code> ở mục 9). Cách sửa là đặt ngoặc kép. Lưu ý <code>--local</code> không bắt hết: ở mục 9 nó cho <code>value: 3000</code> đi qua, còn việc từ chối là của máy chủ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bạn viết</span><span class="lz-t">value: yes</span><span class="lz-d">Không ngoặc kép.</span></div>
  <div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">"value": true</span><span class="lz-d">JSON gửi đi chứa một giá trị bool.</span></div>
  <div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">từ chối</span><span class="lz-d">Ô này cần chuỗi. Không có gì được lưu.</span></div>
  <div class="lz-step"><span class="lz-k">Cách sửa</span><span class="lz-t">value: "yes"</span><span class="lz-d">Chuỗi đi vào, và vẫn là <code>yes</code>.</span></div>
</div>
<pre><code class="language-yaml">env:
  - name: BAT_THONG_BAO
    value: yes      <span class="tok-comment"># bị đọc thành true: bị từ chối</span>
  - name: BAT_THONG_BAO
    value: "yes"    <span class="tok-comment"># là chuỗi: được nhận</span></code></pre>
<p>Có một chỗ phép đổi này lại đúng ý: quyền tệp như <code>defaultMode: 0644</code> trong volume. kubectl đọc ra 420, cũng là con số đó. Nếu viết JSON thì bạn phải ghi 420.</p>
<p>Đơn vị là cái bẫy hàng xóm: trong lượng tài nguyên, <code>m</code> nghĩa là một phần nghìn. <code>cpu: 500m</code> là nửa nhân, nhưng <code>memory: 400m</code> nghĩa là 0,4 <em>byte</em>; thứ bạn muốn là <code>400Mi</code>. Xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>.</p>
<h3>9. Lỗi nào bị ai bắt</h3>
<p>Nhiều người mới nghĩ “kubectl in ra được tức là đúng”. Thử luôn. Ta đưa tệp hỏng cho kubectl thật với <code>--local</code> (xử lý tệp tại chỗ, không gọi máy chủ). Trước hết tạo tệp có Tab:</p>
<pre><code class="language-bash">node -e "require('fs').writeFileSync('chay/k8s-1-3-yaml/sai-tab.yaml','apiVersion: v1&#92;nkind: Pod&#92;nmetadata:&#92;n&#92;tname: labflow-tab&#92;n')"
node chay/k8s-1-3-yaml/03-client-khong-kiem.mjs</code></pre>
<div class="out">=== sai-truong.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pod
metadata:
  labels:
    thu: "1"
  name: labflow-sai-truong
spec:
  containers:
  - env:
    - name: PORT
      value: 3000
    image: nginx:1.27
    imagepullpolicy: Always
    name: api
  replicas: 2
js-yaml: đọc được

=== sai-kind.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pood
metadata:
  labels:
    thu: "1"
  name: LabFlow_API
js-yaml: đọc được

=== sai-trung-khoa.yaml ===
kubectl --local: mã thoát 0
apiVersion: v1
kind: Pod
metadata:
  labels:
    thu: "1"
  name: labflow-trung-khoa
spec:
  containers:
  - image: nginx:1.28
    name: api
js-yaml: LỖI — duplicated mapping key

=== sai-tab.yaml ===
kubectl --local: mã thoát 1
error: error parsing sai-tab.yaml: error converting YAML to JSON: yaml: line 4: found character that cannot start any token
js-yaml: LỖI — tab characters must not be used in indentation

=== sai-nhan.yaml ===
kubectl --local: mã thoát 1
error: unable to decode "sai-nhan.yaml": json: cannot unmarshal bool into Go struct field ObjectMeta.metadata.labels of type string
js-yaml: đọc được</div>
<p>Với mã thoát 0 (thành công), kubectl đã chấp nhận: trường lạ, số ở chỗ cần chữ, kind tên <code>Pood</code>, tên không hợp lệ, và khoá <code>image</code> viết hai lần (dòng đầu <em>lặng lẽ biến mất</em>). Nó chỉ chặn tệp có Tab và nhãn kiểu đúng/sai. <code>--local</code> không phải bộ kiểm, và sinh bằng <code>--dry-run=client</code> cũng không: trên máy soạn, <code>kubectl create deployment LabFlow_API --image=nginx:1.27 --dry-run=client -o yaml</code> vẫn vui vẻ in ra Deployment tên đó. Về trường và kiểu, người phán xử là máy chủ. Đây là điều cờ <code>--validate</code> của <code>apply</code> tự mô tả:</p>
<div class="out">$ kubectl apply --help   (trích cờ --validate)
    --validate='strict':
	Must be one of: strict (or true), warn, ignore (or false).
	"true" or "strict" will use a schema to validate the input and fail the request if invalid.
	It will perform server side validation if ServerSideFieldValidation is enabled on the api-server, but will fall back to less reliable client-side validation if not.
	"warn" will warn about unknown or duplicate fields without blocking the request if server-side field validation is enabled on the API server, and behave as "ignore" otherwise.
	"false" or "ignore" will not perform any schema validation, silently dropping any unknown or duplicate fields.</div>
<div class="callout danger"><p><strong>Khoá trùng là ngoại lệ.</strong> Khoá trùng trong YAML bị kubectl nuốt im lặng, kể cả khi có <code>--dry-run=server</code>; phải bắt bằng linter hoặc bộ đọc YAML nghiêm trên máy/CI (<code>js-yaml</code> trong demo báo <code>duplicated mapping key</code>; công cụ <code>yamllint</code> có luật <code>key-duplicates</code>). Câu trợ giúp ở trên có nhắc “duplicate fields” (trường trùng), nhưng nó <em>không</em> bảo vệ được tệp YAML kiểu này: kubectl đã gộp hai dòng lúc đổi sang JSON, nên API server chỉ nhận một <code>image</code> mang giá trị sau, và không có gì để bắt bẻ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tắt kiểm tra cho hết báo lỗi.</strong> <code>--validate=ignore</code> không sửa tệp; đúng như trợ giúp ở trên, trường lạ bị bỏ đi trong im lặng. Cấu hình của bạn đơn giản là không có hiệu lực, và không ai báo. Giữ mặc định <code>strict</code> và sửa trường.</p></div>
<p>Kiểm chặt thì nói gì? Bộ kiểm thu nhỏ áp cùng ý đó — trường lạ, sai kiểu, thiếu trường bắt buộc — lên schema rút gọn. Nó bỏ qua admission, giá trị mặc định, luật đặt tên và hầu hết trường thật.</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

labflow-api.yaml → Deployment/labflow-api: qua
labflow-api.yaml → Service/labflow-api: bản rút gọn không có loại này, bỏ qua
sai-truong.yaml → Pod/labflow-sai-truong: TỪ CHỐI (3 lỗi)
   - spec.containers[0].imagepullpolicy: trường lạ (unknown field)
   - spec.containers[0].env[0].value: sai kiểu — cần string, bạn đưa integer (3000)
   - spec.replicas: trường lạ (unknown field)
sai-thut-le.yaml → Deployment/labflow-api: TỪ CHỐI (2 lỗi)
   - spec.replicas: sai kiểu — cần integer, bạn đưa string ("2")
   - spec.template.spec.ports: trường lạ (unknown field)</div>
<p>Nhìn <code>sai-thut-le.yaml</code>: <code>ports</code> lùi sang trái bốn dấu cách: nó đứng sau 6 dấu cách, còn đúng chỗ (ngang <code>image</code>) là sau 10. Vẫn là YAML đúng, nhưng giờ nó thuộc về Pod chứ không thuộc container:</p>
<pre><code class="language-yaml">containers:
  - name: api
    image: nginx:1.27
ports:
  - containerPort: 80</code></pre>
<p>Còn thụt lệch đúng một dấu cách thì ra loại lỗi khác — lỗi cú pháp kèm số dòng:</p>
<pre><code class="language-bash">node chay/k8s-1-3-yaml/04-kiem-truong.mjs kiem chay/k8s-1-3-yaml/sai-cu-phap.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)

sai-cu-phap.yaml: LỖI CÚ PHÁP YAML ở dòng 9 — bad indentation of a sequence entry</div>
<table><thead><tr><th>Tầng lỗi</th><th>Ví dụ</th><th>Ai bắt</th></tr></thead><tbody><tr><td>Cú pháp YAML</td><td>Tab, thụt lệch</td><td>Mọi bộ đọc, ngay trên máy bạn</td></tr><tr><td>Khoá trùng</td><td><code>image</code> viết hai lần</td><td>Linter hoặc bộ đọc YAML nghiêm, trên máy hoặc CI; không phải kubectl, cũng không phải máy chủ</td></tr><tr><td>Schema</td><td>trường lạ, sai kiểu, tên sai luật</td><td>API server (<code>--dry-run=server</code>)</td></tr><tr><td>Ý nghĩa</td><td>tag ảnh không tồn tại, selector của Service gõ sai, <code>memory: 400m</code></td><td>Thường không ai chặn lúc nộp — bạn phải nhìn kết quả chạy mới biết</td></tr></tbody></table>
<p>Hàng cuối là lý do “apply thành công” chưa phải là xong. Chẩn đoán loại này ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>.</p>
<h3>10. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Phần một — cho máy chủ chấm, không lưu gì:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/sai-truong.yaml
kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/sai-thut-le.yaml
kubectl --context kind-labflow -n bai-1-3 apply --dry-run=server -f chay/k8s-1-3-yaml/labflow-api.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai tệp đầu bị từ chối, thông báo nêu trường hoặc kiểu bị lỗi (máy chủ có thể chỉ báo lỗi gặp trước, nên sửa rồi chạy lại); tệp thứ ba báo hai đối tượng được tạo, kèm chữ cho biết đây là chạy thử phía máy chủ. <strong>Đạt khi:</strong> sau đó <code>kubectl --context kind-labflow -n bai-1-3 get deployment</code> vẫn không thấy gì.</p></div>
<p>Phần hai — apply thật, đối chiếu với tệp của bạn, dọn sạch. Như ở mục 7, <code>kubectl diff -f</code> so đối tượng đang có trên cụm với kết quả nếu apply tệp: dòng <code>-</code> là hiện tại, dòng <code>+</code> là sau khi apply, không in gì nghĩa là không đổi.</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-3 apply -f chay/k8s-1-3-yaml/labflow-api.yaml
kubectl --context kind-labflow -n bai-1-3 get deployment labflow-api -o yaml
kubectl --context kind-labflow -n bai-1-3 diff -f chay/k8s-1-3-yaml/labflow-api.yaml
kubectl --context kind-labflow delete namespace bai-1-3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> YAML đọc về có <code>uid</code>, <code>resourceVersion</code>, <code>creationTimestamp</code>, các mặc định được điền như <code>strategy</code>, và khối <code>status</code>; <code>diff</code> ngay sau <code>apply</code> không thấy khác gì. <strong>Đạt khi:</strong> bạn chỉ ra được ba thứ trong output mà bạn không hề viết.</p></div>
<h3>11. “Nếu… thì sao?”, góc kẻ xấu, và cuongthai.com</h3>
<p><strong>Nếu tôi xoá một dòng khỏi tệp rồi apply lại?</strong> <code>apply</code> nhớ lần trước bạn đã nộp gì, nên trường bạn từng đặt qua <code>apply</code> rồi xoá đi thường sẽ bị gỡ (hoặc về mặc định). Trường do nơi khác đặt thì là chuyện khác. Chạy <code>diff</code> trước và đọc nó.</p>
<p><strong>Nếu tôi quên namespace?</strong> Cùng một tệp sẽ rơi vào nơi context đang trỏ. Làm nhóm thì hoặc ghi namespace trong tệp, hoặc luôn gõ <code>-n</code>; đừng tin trí nhớ về context hiện tại.</p>
<p><strong>Góc kẻ xấu.</strong> Hướng dẫn trên mạng bảo “cứ chạy <code>kubectl apply -f https://…</code>” nghĩa là: cho tệp của người lạ tạo đối tượng bằng quyền <em>của bạn</em>, và tệp sau đường link có thể bị đổi. Một manifest có thể cấp quyền toàn cụm (<code>ClusterRoleBinding</code> tới <code>cluster-admin</code>), chạy container đặc quyền, hoặc gắn đĩa của node (<code>hostPath</code>). Phòng: tải về, đọc, tìm mấy chữ đó, rồi mới apply bản trên máy.</p>
<p>Ngay cả việc <em>đọc</em> manifest cũng từng bị tấn công. CVE-2019-11253 (2019): API server có thể bị vắt kiệt CPU và bộ nhớ bởi một yêu cầu YAML hoặc JSON được chế tạo — YAML cho đặt mỏ neo (<code>&amp;ten</code>) rồi dùng lại (<code>*ten</code>), lồng các tham chiếu đó nhiều tầng thì nở ra khổng lồ. Bài học: vá cụm đều, và đừng cho người không tin cậy quyền ghi vào API. (Tệp <code>schema-rut-gon.yaml</code> của bài dùng mỏ neo một cách vô hại.)</p>
<p><strong>Tệp đúng hình thức vẫn có thể sai.</strong> Ngày 14/03/2023 Reddit sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24: một cấu hình mạng Calico chọn node theo nhãn <code>node-role.kubernetes.io/master</code>, nhãn này không còn ở 1.24. Selector không khớp gì cả không phải lỗi cú pháp. Hãy soát xem tệp của bạn <em>trỏ vào cái gì</em>, nhất là trước khi nâng cấp.</p>
<div class="note-ct"><p><strong>cuongthai.com.</strong> Hiện web chạy Docker Compose trên một VPS: build ảnh ở nhà, VPS kéo về và tráo container. Tệp compose vốn đã là bản mô tả bằng chữ, và với một máy thế là đủ — không cần Kubernetes chỉ để có tệp khai báo. Ngày 18/08/2026 ảnh backend được dựng bằng nhầm Dockerfile: build, đẩy, tráo đều xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Không phép kiểm manifest nào bắt được chuyện đó: tệp có thể hoàn hảo còn ảnh bên trong thì hỏng. Trên Kubernetes, thứ giữ cho Pod cũ tiếp tục phục vụ là cập nhật dần kèm probe sẵn sàng (bài 2.2 và 6.1), không phải việc kiểm schema. Manifest đáng dùng khi bạn có nhiều máy, nhiều môi trường hoặc nhiều nhóm chung một cụm.</p></div>
<h3>12. Ở công ty làm thế nào</h3>
<ul><li>Manifest nằm trong Git và được review như mã; người review nhìn <code>apiVersion</code>, tên, namespace, tag ảnh và mọi thứ cấp quyền.</li><li>CI chặn tệp hỏng trước khi gộp (linter YAML để bắt khoá trùng; công cụ kiểm schema, hoặc chạy thử phía máy chủ trên cụm thử).</li><li>dev, staging, production tách bằng namespace hoặc tách cụm; phần khác nhau viết bằng Kustomize hay Helm thay vì chép tệp (chương 4 và 7).</li><li>Production được đổi qua CI hoặc GitOps, không apply tay; lập trình viên thường chỉ được đọc ở đó.</li><li>Trước mỗi lần nâng cụm, có người soát tệp xem còn dùng apiVersion đã gỡ không — mỗi bản minor chỉ được vá khoảng một năm, nên nâng cấp là việc định kỳ.</li></ul>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher — Manifest gồm những phần chính nào?</strong><br>Trả lời mẫu: apiVersion, kind, metadata, và thường là spec; cụm ghi status.<br>Đào sâu: Vì sao “thường”? Vì ConfigMap và Secret dùng data, RoleBinding dùng roleRef và subjects.<br>Lỗi hay gặp: Nói mọi đối tượng đều có spec.</p>
<p><strong>Intern/Fresher — Không nhớ tên một trường thì làm sao?</strong><br>Trả lời mẫu: <code>kubectl explain</code> theo đường dẫn trường, hoặc trang tham chiếu API.<br>Đào sâu: Vì sao hơn bài blog? Nó phản ánh schema của đúng cụm bạn đang nối.<br>Lỗi hay gặp: Đoán, rồi tắt kiểm tra.</p>
<p><strong>1–2 năm — <code>--dry-run=client</code> khác <code>--dry-run=server</code> thế nào?</strong><br>Trả lời mẫu: Client in ra thứ sẽ gửi, máy chủ không chấm; server cho yêu cầu đi qua kiểm tra và admission nhưng không lưu.<br>Đào sâu: Vì sao chạy client thì qua mà apply thật lại lỗi? Tên, schema, quyền và quy định admission do máy chủ chấm.<br>Lỗi hay gặp: Coi chạy thử phía client là đã kiểm.</p>
<p><strong>3+ năm — Làm sao chặn manifest hỏng tới production?</strong><br>Trả lời mẫu: Review trong Git, CI kiểm schema và API đã gỡ, chạy thử phía máy chủ trên cụm cùng phiên bản, chính sách admission, rồi cập nhật dần có probe và có đường quay lui.<br>Đào sâu: Vì sao kiểm hợp lệ là chưa đủ? Nó không biết ảnh có chạy được không, selector có đúng ý không.<br>Lỗi hay gặp: Nêu tên một công cụ rồi dừng.</p>
<h3>14. 📁 Tệp demo — tạo trên máy của bạn</h3>
<p>Bài không có link tải; hãy tạo các tệp sau trong <code>chay/k8s-1-3-yaml/</code>, đúng tên (<code>labflow-api.yaml</code> ở mục 4; <code>sai-tab.yaml</code> tạo bằng lệnh ở mục 9). Chạy lệnh từ thư mục chứa <code>chay/</code>.</p>
<p><strong>chay/k8s-1-3-yaml/moi-truong.mjs</strong></p>
<pre><code class="language-javascript">// Môi trường sạch cho kubectl: HOME tạm, KHÔNG đọc ~/.kube của máy bạn. Không cần cụm.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR = dirname(fileURLToPath(import.meta.url));
const home = mkdtempSync(join(tmpdir(), 'bai13-'));
process.on('exit', () =&gt; rmSync(home, { recursive: true, force: true }));
const env = { ...process.env, HOME: home, USERPROFILE: home, KUBECONFIG: join(home, 'khong-co') };

export const kubectl = (...a) =&gt; execFileSync('kubectl', a, { env, encoding: 'utf8', cwd: DIR });
export const kubectlThu = (...a) =&gt; spawnSync('kubectl', a, { env, encoding: 'utf8', cwd: DIR });</code></pre>
<p><strong>chay/k8s-1-3-yaml/01-giai-phau.mjs</strong></p>
<pre><code class="language-javascript">// 01 — kubectl THẬT (chỉ client) sinh 6 loại đối tượng; xem khoá cấp ngoài cùng của từng loại.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectl, DIR } from './moi-truong.mjs';

const lenh = [
  ['create', 'namespace', 'labflow'],
  ['create', 'configmap', 'labflow-config', '--from-literal=LOG_LEVEL=info'],
  ['create', 'deployment', 'labflow-api', '--image=nginx:1.27'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000'],
  ['create', 'job', 'labflow-migrate', '--image=busybox:1.36'],
  ['create', 'rolebinding', 'xem-labflow', '--clusterrole=view', '--user=cuong'],
];
console.log('apiVersion                     | kind        | các khoá cấp ngoài cùng khác');
for (const a of lenh) {
  const o = yaml.load(kubectl(...a, '--dry-run=client', '-o', 'yaml'));
  const khac = Object.keys(o).filter((k) =&gt; k !== 'apiVersion' &amp;&amp; k !== 'kind');
  console.log(&#96;&#36;{o.apiVersion.padEnd(30)} | &#36;{o.kind.padEnd(11)} | &#36;{khac.join(', ')}&#96;);
}
const s = [...lenh[3], '--dry-run=client', '-o', 'yaml'];
console.log(&#96;&#92;n$ kubectl &#36;{s.join(' ')}&#96;);
console.log(kubectl(...s).trimEnd());

console.log('&#92;n=== Đọc labflow-api.yaml bằng js-yaml (một tệp, nhiều tài liệu ngăn bởi ---) ===');
for (const d of yaml.loadAll(readFileSync(&#96;&#36;{DIR}/labflow-api.yaml&#96;, 'utf8')))
  console.log(&#96;&#36;{d.apiVersion} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<p><strong>chay/k8s-1-3-yaml/bay-yaml.yaml</strong></p>
<pre><code class="language-yaml"># Chỉ để thử bộ đọc YAML — KHÔNG apply tệp này.
apiVersion: v1
kind: ConfigMap
metadata:
  name: bay-yaml
data:
  tra_loi: yes
  tat: off
  chu_n: n
  quyen: 0644
  so_khong_dau: 010
  phien_ban: 1.10
  hang_nghin: 1_000
  co_nhay: "yes"
  gio: 12:30
  trong:</code></pre>
<p><strong>chay/k8s-1-3-yaml/02-hai-bo-doc.mjs</strong></p>
<pre><code class="language-javascript">// 02 — Cùng một tệp, hai bộ đọc YAML: kubectl (THẬT, chỉ client) và js-yaml 4.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectl, DIR } from './moi-truong.mjs';

const chu = readFileSync(&#96;&#36;{DIR}/bay-yaml.yaml&#96;, 'utf8');
const js = yaml.load(chu).data;
const k = JSON.parse(kubectl('label', '--local', '-f', 'bay-yaml.yaml', 'thu=1', '-o', 'json')).data;

console.log('bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra');
for (const dong of chu.split('&#92;n').filter((d) =&gt; /^ {2}&#92;w+:/.test(d))) {
  const [, ten] = dong.match(/^ {2}(&#92;w+):/);
  if (!(ten in js)) continue;
  console.log(&#96;&#36;{dong.trim().padEnd(20)} | &#36;{JSON.stringify(k[ten]).padEnd(16)} | &#36;{JSON.stringify(js[ten])}&#96;);
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-truong.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-sai-truong
spec:
  containers:
    - name: api
      image: nginx:1.27
      imagepullpolicy: Always
      env:
        - name: PORT
          value: 3000
  replicas: 2</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-kind.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pood
metadata:
  name: LabFlow_API</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-trung-khoa.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-trung-khoa
spec:
  containers:
    - name: api
      image: nginx:1.27
      image: nginx:1.28</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-nhan.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  labels:
    bat-giam-sat: yes</code></pre>
<p><strong>chay/k8s-1-3-yaml/03-client-khong-kiem.mjs</strong></p>
<pre><code class="language-javascript">// 03 — Cho kubectl (THẬT, chỉ client, --local) đọc các tệp SAI: nó chặn được gì?
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { kubectlThu, DIR } from './moi-truong.mjs';

for (const f of ['sai-truong.yaml', 'sai-kind.yaml', 'sai-trung-khoa.yaml', 'sai-tab.yaml', 'sai-nhan.yaml']) {
  console.log(&#96;&#92;n=== &#36;{f} ===&#96;);
  const r = kubectlThu('label', '--local', '-f', f, 'thu=1', '-o', 'yaml');
  console.log(&#96;kubectl --local: mã thoát &#36;{r.status}&#96;);
  console.log((r.status === 0 ? r.stdout : r.stderr).trimEnd());
  try { yaml.load(readFileSync(&#96;&#36;{DIR}/&#36;{f}&#96;, 'utf8')); console.log('js-yaml: đọc được'); }
  catch (e) { console.log(&#96;js-yaml: LỖI — &#36;{e.reason}&#96;); }
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/schema-rut-gon.yaml</strong></p>
<pre><code class="language-yaml"># BẢN RÚT GỌN do bài này tự viết (vài trường cho dễ học). Schema thật nằm trong API server.
# Quy ước: kieu = string | integer | object | map | list ; batbuoc = true ; moi = kiểu phần tử của list
Meta: &amp;Meta
  kieu: object
  truong:
    name: { kieu: string, batbuoc: true, mota: "Tên đối tượng, duy nhất theo loại trong một namespace" }
    namespace: { kieu: string, mota: "Ngăn chứa đối tượng" }
    labels: { kieu: map, mota: "Nhãn dùng để chọn đối tượng (bài 1.4)" }
    annotations: { kieu: map, mota: "Ghi chú cho người và công cụ, không dùng để chọn" }
Container: &amp;Container
  kieu: object
  truong:
    name: { kieu: string, batbuoc: true, mota: "Tên container, duy nhất trong Pod" }
    image: { kieu: string, mota: "Ảnh container" }
    imagePullPolicy: { kieu: string, mota: "Always | Never | IfNotPresent" }
    ports:
      kieu: list
      moi:
        kieu: object
        truong:
          name: { kieu: string }
          containerPort: { kieu: integer, batbuoc: true }
    env:
      kieu: list
      moi:
        kieu: object
        truong:
          name: { kieu: string, batbuoc: true }
          value: { kieu: string, mota: "Giá trị biến môi trường, luôn là chuỗi" }
PodSpec: &amp;PodSpec
  kieu: object
  batbuoc: true
  truong:
    containers: { kieu: list, batbuoc: true, moi: *Container, mota: "Các container của Pod" }
    restartPolicy: { kieu: string, mota: "Always | OnFailure | Never" }
Pod:
  kieu: object
  truong:
    apiVersion: { kieu: string, batbuoc: true }
    kind: { kieu: string, batbuoc: true }
    metadata: *Meta
    spec: *PodSpec
Deployment:
  kieu: object
  truong:
    apiVersion: { kieu: string, batbuoc: true }
    kind: { kieu: string, batbuoc: true }
    metadata: *Meta
    spec:
      kieu: object
      mota: "Trạng thái bạn mong muốn"
      truong:
        replicas: { kieu: integer, mota: "Số Pod mong muốn" }
        selector:
          kieu: object
          batbuoc: true
          mota: "Chọn Pod nào thuộc Deployment này"
          truong:
            matchLabels: { kieu: map }
        template:
          kieu: object
          batbuoc: true
          mota: "Khuôn để tạo Pod"
          truong:
            metadata:
              kieu: object
              truong:
                labels: { kieu: map }
            spec: *PodSpec</code></pre>
<p><strong>chay/k8s-1-3-yaml/sai-thut-le.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: "2"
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
<p><strong>chay/k8s-1-3-yaml/sai-cu-phap.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: x
spec:
  containers:
    - name: api
      image: nginx:1.27
     ports: []</code></pre>
<p><strong>chay/k8s-1-3-yaml/04-kiem-truong.mjs</strong></p>
<pre><code class="language-javascript">// 04 — "explain" và "kiểm trường" thu nhỏ, đọc schema-rut-gon.yaml. KHÔNG phải API server.
//   node 04-kiem-truong.mjs                          kiểm các tệp mẫu
//   node 04-kiem-truong.mjs kiem &lt;tệp.yaml&gt;          kiểm tệp của bạn (chỉ Pod, Deployment)
//   node 04-kiem-truong.mjs explain Deployment.spec  xem trường con
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const SCHEMA = yaml.load(readFileSync(&#96;&#36;{DIR}/schema-rut-gon.yaml&#96;, 'utf8'));
const kieuCua = (v) =&gt; (Array.isArray(v) ? 'list' : Number.isInteger(v) ? 'integer'
  : typeof v === 'object' &amp;&amp; v !== null ? 'object' : typeof v);

function kiem(v, s, duong, loi) {
  const k = kieuCua(v);
  const can = s.kieu === 'map' ? 'object' : s.kieu;
  if (k !== can) return void loi.push(&#96;&#36;{duong}: sai kiểu — cần &#36;{s.kieu}, bạn đưa &#36;{k} (&#36;{JSON.stringify(v)})&#96;);
  if (s.kieu === 'list') v.forEach((x, i) =&gt; kiem(x, s.moi, &#96;&#36;{duong}[&#36;{i}]&#96;, loi));
  if (s.kieu !== 'object') return;
  for (const [ten, con] of Object.entries(v)) {
    const d = duong ? &#96;&#36;{duong}.&#36;{ten}&#96; : ten;
    if (!s.truong[ten]) loi.push(&#96;&#36;{d}: trường lạ (unknown field)&#96;);
    else kiem(con, s.truong[ten], d, loi);
  }
  for (const [ten, c] of Object.entries(s.truong))
    if (c.batbuoc &amp;&amp; !(ten in v)) loi.push(&#96;&#36;{duong ? duong + '.' : ''}&#36;{ten}: thiếu trường bắt buộc&#96;);
}

function explain(duong) {
  const [loai, ...doan] = duong.split('.');
  let s = SCHEMA[loai];
  for (const t of doan) s = (s?.kieu === 'list' ? s.moi : s)?.truong?.[t];
  if (!s) return console.log(&#96;&#36;{duong}: không có trong bản rút gọn&#96;);
  console.log(&#96;TRƯỜNG: &#36;{duong} &lt;&#36;{s.kieu}&gt;&#96;);
  const con = (s.kieu === 'list' ? s.moi : s).truong ?? {};
  for (const [ten, c] of Object.entries(con))
    console.log(&#96;  &#36;{ten.padEnd(16)} &lt;&#36;{c.kieu}&gt;&#36;{c.batbuoc ? ' -bắt buộc-' : ''}&#36;{c.mota ? '  ' + c.mota : ''}&#96;);
}

function kiemTep(tep) {
  let tatCa;
  try { tatCa = yaml.loadAll(readFileSync(tep, 'utf8')); }
  catch (e) { return console.log(&#96;&#36;{basename(tep)}: LỖI CÚ PHÁP YAML ở dòng &#36;{e.mark?.line + 1} — &#36;{e.reason}&#96;); }
  for (const d of tatCa) {
    const ten = &#96;&#36;{basename(tep)} → &#36;{d.kind}/&#36;{d.metadata?.name}&#96;;
    if (!SCHEMA[d.kind]) { console.log(&#96;&#36;{ten}: bản rút gọn không có loại này, bỏ qua&#96;); continue; }
    const loi = [];
    kiem(d, SCHEMA[d.kind], '', loi);
    console.log(&#96;&#36;{ten}: &#36;{loi.length ? &#96;TỪ CHỐI (&#36;{loi.length} lỗi)&#96; : 'qua'}&#96;);
    loi.forEach((l) =&gt; console.log(&#96;   - &#36;{l}&#96;));
  }
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/using-api/api-concepts/ (field validation)&#92;n');
const [che, doiSo] = process.argv.slice(2);
if (che === 'explain') explain(doiSo);
else if (che === 'kiem') kiemTep(resolve(doiSo));
else {
  ['labflow-api.yaml', 'sai-truong.yaml', 'sai-thut-le.yaml'].forEach((f) =&gt; kiemTep(&#96;&#36;{DIR}/&#36;{f}&#96;));
  console.log('');
  explain('Deployment.spec');
  console.log('');
  explain('Pod.spec.containers');
}</code></pre>
<p><strong>chay/k8s-1-3-yaml/doi-tuong-song.yaml</strong></p>
<pre><code class="language-yaml"># DỮ LIỆU MẪU TỰ VIẾT, mô phỏng hình dạng "kubectl get deployment -o yaml". Không lấy từ cụm nào.
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow
  uid: 00000000-0000-0000-0000-000000000000
  resourceVersion: "1"
  generation: 3
  creationTimestamp: "2026-01-01T00:00:00Z"
  annotations:
    deployment.kubernetes.io/revision: "2"
    labflow.example/chu-so-huu: nhom-3
  labels:
    app: labflow-api
spec:
  replicas: 2
  revisionHistoryLimit: 10
  progressDeadlineSeconds: 600
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%
      maxUnavailable: 25%
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
status:
  observedGeneration: 3
  replicas: 2
  readyReplicas: 1</code></pre>
<p><strong>chay/k8s-1-3-yaml/05-lam-sach.mjs</strong></p>
<pre><code class="language-javascript">// 05 — Bỏ phần "do cụm ghi" khỏi một đối tượng, để còn lại thứ đáng đưa vào Git.
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const o = yaml.load(readFileSync(&#96;&#36;{DIR}/doi-tuong-song.yaml&#96;, 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — đầu vào là dữ liệu mẫu; ý nghĩa trường theo kubernetes.io/docs/concepts/overview/working-with-objects/&#92;n');
console.log(&#96;status: mong muốn &#36;{o.spec.replicas} Pod, sẵn sàng &#36;{o.status.readyReplicas} — cụm CHƯA đạt điều bạn khai&#96;);

const bo = [];
for (const k of ['uid', 'resourceVersion', 'generation', 'creationTimestamp'])
  if (k in o.metadata) { delete o.metadata[k]; bo.push(&#96;metadata.&#36;{k}&#96;); }
const rev = 'deployment.kubernetes.io/revision';
if (o.metadata.annotations?.[rev]) { delete o.metadata.annotations[rev]; bo.push(&#96;metadata.annotations[&#36;{rev}]&#96;); }
delete o.status; bo.push('status');

console.log(&#96;đã bỏ: &#36;{bo.join(', ')}&#96;);
console.log('&#92;n--- còn lại ---');
console.log(yaml.dump(o).trimEnd());</code></pre>
<p><strong>chay/k8s-1-3-yaml/08-tro-giup.mjs</strong></p>
<pre><code class="language-javascript">// 08 — Trích trợ giúp của chính kubectl (THẬT, không cần cụm): explain và cờ --validate.
import { kubectl } from './moi-truong.mjs';

const ex = kubectl('explain', '--help');
console.log('$ kubectl explain --help   (trích phần Examples)');
console.log(ex.slice(ex.indexOf('Examples:'), ex.indexOf('Options:')).trimEnd());

const dong = kubectl('apply', '--help').split('&#92;n');
const i = dong.findIndex((d) =&gt; d.includes('--validate='));
console.log('&#92;n$ kubectl apply --help   (trích cờ --validate)');
console.log(dong.slice(i, i + 2).join('&#92;n').replace(/&#92;. /g, '.&#92;n&#92;t'));</code></pre>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Bạn cùng nhóm SWP391 gửi <code>sai-thut-le.yaml</code> và bảo “nó không lên”. Chạy <code>node chay/k8s-1-3-yaml/04-kiem-truong.mjs kiem chay/k8s-1-3-yaml/sai-thut-le.yaml</code> và sửa cả hai lỗi.</li><li>Trong <code>sai-cu-phap.yaml</code>, sửa thụt lề tới khi bộ kiểm hết báo lỗi cú pháp.</li><li>Thêm một dòng của bạn vào <code>bay-yaml.yaml</code> (ví dụ <code>cong: 08080</code>), đoán trước hai cách đọc, rồi chạy <code>02-hai-bo-doc.mjs</code>. Sau đó đặt ngoặc kép và chạy lại.</li><li>Nếu có cụm kind: viết manifest cho web LabFlow (Deployment + Service, <code>nginx:1.27</code>) từ bản nháp sinh ra, tra một trường bằng <code>explain</code>, và chạy <code>apply --dry-run=server</code>.</li></ol><p><strong>Đạt khi:</strong> bước 1 in ra <code>sai-thut-le.yaml → Deployment/labflow-api: qua</code>; bước 3 sau khi đặt ngoặc kép thì hai cột cho cùng một chuỗi; bước 4 (nếu làm) báo cả hai đối tượng được nhận trong lần chạy thử phía máy chủ.</p></div>
<p>Giữ lại manifest web đó: nó là nguyên liệu cho mốc dự án chương 1 ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">lab 1.5</a>.</p>
<h4>Lời giải — tự làm trước rồi mới đối chiếu</h4>
<p>Chưa thử thì dừng đọc ở đây. Bước 1–3 dưới đây đã chạy trên bản sao của các tệp.</p>
<p><strong>Bước 1.</strong> Hai chỗ sửa: đổi <code>replicas: "2"</code> thành <code>replicas: 2</code>, và đưa <code>ports:</code> vào ngang <code>image:</code> (10 dấu cách), mục <code>- containerPort</code> 12 dấu cách. Từ <code>spec:</code> trở xuống, tệp thành:</p>
<pre><code class="language-yaml">spec:
  replicas: 2                 <span class="tok-comment"># là số, không ngoặc kép</span>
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
          ports:              <span class="tok-comment"># 10 dấu cách, ngang image</span>
            - containerPort: 80   <span class="tok-comment"># 12 dấu cách</span></code></pre>
<div class="out">sai-thut-le.yaml → Deployment/labflow-api: qua</div>
<p><strong>Bước 2.</strong> Thụt <code>ports: []</code> đúng ngang <code>image:</code> (trong tệp này là 6 dấu cách):</p>
<pre><code class="language-yaml">  containers:
    - name: api
      image: nginx:1.27
      ports: []   <span class="tok-comment"># ngang với image</span></code></pre>
<div class="out">sai-cu-phap.yaml → Pod/x: qua</div>
<p><strong>Bước 3.</strong> Dự đoán dễ nghĩ tới là số 0 đứng đầu nghĩa là cơ số 8, hoặc chữ được giữ nguyên như gõ. Với <code>08080</code> cả hai đều không xảy ra: 8 không phải chữ số của cơ số 8, và cả hai bộ đọc cho ra số 8080, mất số 0. Ở ô <code>data</code> của ConfigMap, một con số sẽ bị từ chối.</p>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
cong: 08080          | 8080             | 8080</div>
<p>Đặt ngoặc kép quanh giá trị, không phải quanh khoá, thì hai bộ đọc giữ cùng một chuỗi:</p>
<pre><code class="language-yaml">  cong: "08080"</code></pre>
<div class="out">bạn viết             | kubectl đọc ra   | js-yaml 4 đọc ra
cong: "08080"        | "08080"          | "08080"</div>
<p><strong>Bước 4.</strong> Sinh hai bản nháp:</p>
<pre><code class="language-bash">kubectl create deployment labflow-web --image=nginx:1.27 --replicas=2 --port=80 --dry-run=client -o yaml
kubectl create service clusterip labflow-web --tcp=80:80 --dry-run=client -o yaml</code></pre>
<p>Tỉa <code>status</code>, <code>strategy: {}</code>, <code>resources: {}</code>, đặt tên cho cổng, ghép hai phần bằng <code>---</code> rồi lưu thành <code>chay/k8s-1-3-yaml/labflow-web.yaml</code>. Đây là manifest mẫu (bản của bạn có thể khác vài chi tiết), kèm lệnh tra và lệnh kiểm:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web
  labels:
    app: labflow-web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
  template:
    metadata:
      labels:
        app: labflow-web
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<pre><code class="language-bash">kubectl --context kind-labflow explain deployment.spec.replicas
kubectl --context kind-labflow apply --dry-run=server -f chay/k8s-1-3-yaml/labflow-web.yaml</code></pre>
<p>Lần chạy thử phía máy chủ chưa được chạy cho bài này (máy soạn không có cụm); bạn cần thấy cả hai đối tượng <code>labflow-web</code> được báo là chạy thử phía máy chủ, không có lỗi.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">manifest (tệp khai báo)</span><span class="v">Tệp mô tả đối tượng bạn muốn có.</span></div><div class="kv"><span class="k">apiVersion / kind (phiên bản API / loại)</span><span class="v">API nào và loại đối tượng nào.</span></div><div class="kv"><span class="k">metadata (thông tin mô tả)</span><span class="v">Tên, namespace, nhãn, chú thích.</span></div><div class="kv"><span class="k">spec / status (mong muốn / thực tế)</span><span class="v">Điều bạn yêu cầu; điều cụm báo lại.</span></div><div class="kv"><span class="k">schema (lược đồ)</span><span class="v">Danh sách trường được phép và kiểu.</span></div><div class="kv"><span class="k">kubectl explain (tra trường)</span><span class="v">Tài liệu của trường, lấy từ chính cụm của bạn.</span></div><div class="kv"><span class="k">dry run (chạy thử không lưu)</span><span class="v">Xem hoặc kiểm một yêu cầu mà không lưu.</span></div><div class="kv"><span class="k">template (khuôn Pod)</span><span class="v">Mẫu Pod nằm bên trong Deployment.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>apiVersion, kind, metadata luôn có; spec, data hay rules tuỳ loại.</li><li>spec là điều bạn muốn, status là điều cụm đang có; đừng tự viết status.</li><li>Không đoán tên trường: đi theo đường dẫn bằng <code>kubectl explain</code>.</li><li>Thứ gì phải là chữ thì đặt ngoặc kép; các bộ đọc YAML hiểu <code>yes</code> và <code>0644</code> khác nhau.</li><li>Xử lý phía client không phải kiểm hợp lệ; API server mới là người chấm trường và kiểu, hãy dùng <code>--dry-run=server</code> — riêng khoá trùng chỉ linter phía máy bạn thấy.</li><li>Manifest hợp lệ vẫn có thể sai: luôn nhìn kết quả đang chạy.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Objects in Kubernetes</span><span class="lc-sub">Các trường bắt buộc, spec và status, theo đúng tài liệu gốc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/names/" target="_blank" rel="noopener">
  <span class="lc-ico">🔤</span>
  <span class="lc-body"><span class="lc-title">Object Names and IDs</span><span class="lc-sub">Luật đặt tên chính xác.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/api-concepts/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes API Concepts</span><span class="lc-sub">Đọc phần kiểm trường (field validation) và dry-run.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Deprecated API Migration Guide</span><span class="lc-sub">apiVersion nào đã bị gỡ, ở bản nào.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/83253" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2019-11253</span><span class="lc-sub">Lỗ hổng phân tích YAML/JSON ở API server.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Labels, selectors and namespaces|||1.4 — Label, selector và namespace",
      slug: "k8s-1-4-label",
      type: "LESSON",
      isFreePreview: true,
      description: "Gắn nhãn đúng luật, đoán được selector chọn ai (kể cả bẫy != và Service chọn sai), và tách môi trường bằng namespace mà không tưởng nhầm là đã an toàn.",
      content: `${SL('k8s-01-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Labels, selectors, namespaces</span>
<h2>In a cluster nobody calls a Pod by its name — they call by label, and the namespace decides which area you are calling in</h2>
<p class="lead">Pods are born and die all the time, and their names change with them. So who does a Service send traffic to, which Pods does a Deployment count, and how do you keep a test copy from stepping on the real one? After this lesson you can label correctly, write a selector, predict what it picks, and separate environments without wrongly believing you are safe.</p>

<h3>1. A label is a badge, a selector is a call by badge</h3>
<p>In a restaurant chain the manager does not shout “you, at table 3”. They call “everyone wearing a <em>kitchen</em> badge on the <em>evening</em> shift”. Staff change constantly, but the call never needs editing.</p>
<ul>
<li><strong>Label</strong>: a short <code>key: value</code> pair attached to an object, for example <code>app: labflow-api</code>.</li>
<li><strong>Selector</strong>: a condition on labels, for example “every Pod with <code>app=labflow-api</code>”.</li>
<li><strong>Namespace</strong>: an “area” inside the cluster. Object names only have to be unique <em>within that area</em>.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pods carry labels</div><div class="lz-nsub">app=labflow-api, env=prod — the Pod name can be anything</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A selector sets a condition</div><div class="lz-nsub">app=labflow-api</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The result is a set</div><div class="lz-nsub">recomputed whenever a Pod appears, disappears or changes labels</div></div></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a>: a Deployment manages Pods by label, a Service sends traffic to ready Pods carrying that label. This lesson goes further: the naming rules, all the selector operators, the wrong selections nobody reports, and environment separation.</p></div>
<div class="callout warn"><p><strong>Do not mix up two things with one name.</strong> A Linux “namespace” is a kernel mechanism that restricts what a process can see, used to build containers (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-1-namespaces">OS 12.1</a>). A Kubernetes namespace, the subject here, only partitions objects in the API. By itself it builds no wall in the kernel.</p></div>

<h3>2. Attaching labels</h3>
<p>Labels live in <code>metadata.labels</code> (the <code>metadata</code> box from <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">lesson 1.3</a>). Here is one Pod from the sample data. <code>annotations</code> sit right next to them:</p>
<pre><code class="language-yaml">metadata:
  name: labflow-api-2
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend       # layer: backend / frontend
    env: prod           # environment
    version: "1.1"      # numbers must be quoted
    track: canary       # trial release for part of the users
  annotations:
    labflow.example/gia-lap-chua-san-sang: "true"   # read only by this lesson's simulation</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">name</span><span class="v">Points at exactly <em>one</em> object of a kind in a namespace.</span></div>
<div class="kv"><span class="k">label</span><span class="v">Describes an attribute so you can <em>select groups</em>. Many objects may share it.</span></div>
<div class="kv"><span class="k">annotation</span><span class="v">A note for people and tools (owner, runbook link). Selectors cannot use it.</span></div>
</div>
<p>To label an existing object, use <code>kubectl label</code>. The authoring machine has no cluster, but the <code>--local</code> flag lets kubectl edit an object <em>read from a file</em>. The program <code>02-kubectl-nhan.mjs</code> calls the real kubectl several times, each time starting again from the same Pod <code>labflow-web-1</code> (the file path is shortened to <code>pod.yaml</code> and the <code>-o jsonpath</code> part is omitted; the program prints Vietnamese: “nhãn sau lệnh” means labels after the command). Run it from the folder containing <code>chay/</code>, after <code>npm install js-yaml@4</code>:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/02-kubectl-nhan.mjs</code></pre>
<div class="out">A. kubectl thật, chỉ client
  $ kubectl label --local -f pod.yaml owner=nhom-3
    nhãn sau lệnh: {"app":"labflow-web","env":"dev","owner":"nhom-3","tier":"frontend"}
  $ kubectl label --local -f pod.yaml env=prod
    error: 'env' already has a value (dev), and --overwrite is false
  $ kubectl label --local -f pod.yaml env=prod --overwrite
    nhãn sau lệnh: {"app":"labflow-web","env":"prod","tier":"frontend"}
  $ kubectl label --local -f pod.yaml tier-
    nhãn sau lệnh: {"app":"labflow-web","env":"dev"}
  $ kubectl label --local -f pod.yaml ghi-chu=ban thu
    error: invalid label value: "ghi-chu=ban thu"
  $ kubectl label --local -f pod.yaml x=-sai
    error: invalid label value: "x=-sai"
  $ kubectl label --local -f pod.yaml x=aaa…(64 chữ a)
    error: invalid label value: "x=aaa…": must be no more than 63 characters
  $ kubectl label --local -f pod.yaml _khoa=1
    nhãn sau lệnh: {"_khoa":"1","app":"labflow-web","env":"dev","tier":"frontend"}
  $ kubectl label --local -f pod.yaml a/b/c=1
    nhãn sau lệnh: {"a/b/c":"1","app":"labflow-web","env":"dev","tier":"frontend"}

B. MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/
  khoá app                      hợp lệ
  khoá app.kubernetes.io/name   hợp lệ
  khoá _khoa                    sai: phần tên ≤ 63, mở đầu và kết thúc bằng chữ/số
  khoá a/b/c                    sai: chỉ được tối đa một dấu /</div>
<p>Read the result in order:</p>
<ul>
<li>Adding a new key works. Changing an existing key needs <code>--overwrite</code>. That is a guard against slips.</li>
<li>A trailing minus (<code>tier-</code>) means <em>remove</em> the label <code>tier</code>.</li>
<li>Values with a space, starting with a dash, or longer than 63 characters are blocked on your machine.</li>
<li>The last two lines matter: client-side kubectl <em>lets through</em> the keys <code>_khoa</code> and <code>a/b/c</code>, although part B shows they break the documented rules (“hợp lệ” = valid, “sai” = invalid). On a real submission the API server is the final check. “It printed” does not mean “it is valid”.</li>
</ul>
<table><thead><tr><th>Part</th><th>Documented rule</th></tr></thead><tbody>
<tr><td>Key prefix (optional)</td><td>A DNS subdomain, at most 253 characters, followed by <code>/</code>. <code>kubernetes.io/</code> and <code>k8s.io/</code> are reserved for Kubernetes.</td></tr>
<tr><td>Name part of the key</td><td>Required, at most 63 characters; begins and ends with a letter or digit; <code>-</code> <code>_</code> <code>.</code> allowed in between.</td></tr>
<tr><td>Value</td><td>At most 63 characters, may be empty; otherwise the same begin/end rule. Always a string.</td></tr>
</tbody></table>
<h4>A shared set of labels</h4>
<p>If everyone invents their own label names, tools cannot understand each other. Kubernetes recommends a set prefixed <code>app.kubernetes.io/</code>:</p>
<table><thead><tr><th>Key (after the prefix)</th><th>Answers</th><th>LabFlow example</th></tr></thead><tbody>
<tr><td><code>name</code></td><td>Which application?</td><td>labflow-api</td></tr>
<tr><td><code>instance</code></td><td>Which installation?</td><td>labflow-dev</td></tr>
<tr><td><code>version</code></td><td>Which version?</td><td>"1.0"</td></tr>
<tr><td><code>component</code></td><td>What role in the architecture?</td><td>api</td></tr>
<tr><td><code>part-of</code></td><td>Part of which system?</td><td>labflow</td></tr>
<tr><td><code>managed-by</code></td><td>Which tool manages it?</td><td>Helm</td></tr>
</tbody></table>
<p>This lesson uses short labels (<code>app</code>, <code>tier</code>, <code>env</code>) in the sample data for readability, and the recommended set in <code>labflow-deploy.yaml</code>. A real project should choose <em>one</em> set and keep it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — hand-labelling a Pod and expecting it to stay.</strong> When a Deployment's Pod is replaced, the new one is cast from <code>spec.template</code> and does not carry your manual label. Likewise <code>kubectl label deployment …</code> labels <em>the Deployment itself</em>, not its Pods. To label every Pod, edit <code>spec.template.metadata.labels</code> in the file — and remember that editing the template triggers a rolling update (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>).</p></div>

<h3>3. Selecting by label</h3>
<table><thead><tr><th>On the command line</th><th>Reads as</th><th>Object without that key</th></tr></thead><tbody>
<tr><td><code>env=prod</code> (or <code>==</code>)</td><td>env equals prod</td><td>not selected</td></tr>
<tr><td><code>env!=prod</code></td><td>env differs from prod</td><td><strong>selected</strong></td></tr>
<tr><td><code>tier in (backend,frontend)</code></td><td>tier is in the list</td><td>not selected</td></tr>
<tr><td><code>tier notin (frontend)</code></td><td>tier is not in the list</td><td><strong>selected</strong></td></tr>
<tr><td><code>track</code></td><td>has the key track</td><td>not selected</td></tr>
<tr><td><code>!track</code></td><td>does not have the key track</td><td>selected</td></tr>
</tbody></table>
<p>A comma means <strong>AND</strong>: every condition must hold. Label selectors have <em>no OR</em> between conditions. For “or” among the values of <em>one</em> key, use <code>in</code>.</p>
<p>Now watch it. <code>labflow-pods.yaml</code> holds seven Pods in two namespaces. <code>03-chon.mjs</code> applies exactly the rules above to that file (“không có” = none):</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/03-chon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

-n bai-1-4-prod -l 'app=labflow-api'
    → 2 Pod: prod/labflow-api-1  prod/labflow-api-2
-n bai-1-4-prod -l 'app=labflow-api,version=1.0'
    → 1 Pod: prod/labflow-api-1
-n bai-1-4-prod -l 'env!=prod'
    → 1 Pod: prod/go-loi
-n bai-1-4-prod -l 'env,env!=prod'
    → 0 Pod: (không có)
-n bai-1-4-prod -l 'tier in (backend,frontend)'
    → 3 Pod: prod/labflow-api-1  prod/labflow-api-2  prod/labflow-web-1
-n bai-1-4-prod -l 'tier notin (frontend)'
    → 3 Pod: prod/labflow-api-1  prod/labflow-api-2  prod/go-loi
-n bai-1-4-prod -l 'track'
    → 1 Pod: prod/labflow-api-2
-n bai-1-4-prod -l '!track'
    → 3 Pod: prod/labflow-api-1  prod/labflow-web-1  prod/go-loi
-A -l 'app=labflow-api'
    → 3 Pod: dev/labflow-api-1  prod/labflow-api-1  prod/labflow-api-2
-A, selector trong labflow-rs-bieu-thuc.yaml (matchLabels + matchExpressions)
    → 3 Pod: dev/labflow-api-1  dev/labflow-worker-1  prod/labflow-api-1</div>
<p>Stop at <code>env!=prod</code> in the prod namespace. You expect nothing. It actually selects <code>go-loi</code> (“debugging” Pod), which has no <code>env</code> label at all. For “has env, and env is not prod” write <code>env,env!=prod</code> — the line below comes out empty.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — cleaning up with a negative condition.</strong> <code>kubectl delete pods -l 'env!=prod'</code> sounds like “delete everything that is not production”. It also deletes Pods that <em>forgot</em> the env label. Before any delete by selector, run <code>kubectl get</code> with the same selector and namespace, read the list, and only then change <code>get</code> to <code>delete</code>.</p></div>
<p>You can ask your own question; the program takes a namespace and a selector:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'env,tier!=frontend'</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

-n bai-1-4-prod -l 'env,tier!=frontend'
    → 2 Pod: prod/labflow-api-1  prod/labflow-api-2</div>
<h4>The same idea inside a manifest</h4>
<p>Deployment, ReplicaSet, DaemonSet and Job have <code>matchLabels</code> (exact pairs) and <code>matchExpressions</code> (operators <code>In</code>, <code>NotIn</code>, <code>Exists</code>, <code>DoesNotExist</code>). Every line in both places is joined with AND. A <strong>Service</strong>'s <code>spec.selector</code> accepts only the <code>key: value</code> form.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: vi-du-bieu-thuc
spec:
  replicas: 1
  selector:
    matchLabels:
      tier: backend
    matchExpressions:
      - { key: env, operator: In, values: [dev, prod] }
      - { key: track, operator: DoesNotExist }
  template:
    metadata:
      labels:
        tier: backend
        env: dev
    spec:
      containers:
        - name: app
          image: nginx:1.27</code></pre>
<p>This file is only read by the simulation (last result line above): backend, env is dev or prod, and <em>no</em> key <code>track</code> — so the canary <code>labflow-api-2</code> is excluded.</p>
<p>A <strong>field selector</strong> is something else: it filters on certain object fields rather than labels, for example <code>--field-selector status.phase=Running</code>. Each kind supports only a few fields.</p>

<h3>4. Who uses selectors — and what a wrong one does</h3>
<p>Selectors are not just for filtering your lists. Parts of the cluster use them to know whom they work with.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Client</span><span class="lz-t">calls labflow-api</span><span class="lz-d">The Service is a fixed switchboard number.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">selector: app=labflow-api</span><span class="lz-d">Searches only in its own namespace.</span></div>
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">builds the EndpointSlice directory</span><span class="lz-d">Addresses of matching Pods, with their readiness.</span></div>
  <div class="lz-step"><span class="lz-k">Pod</span><span class="lz-t">takes the request</span><span class="lz-d">Normally only ready Pods.</span></div>
</div>
<table><thead><tr><th>Who</th><th>Selects</th><th>If wrong</th></tr></thead><tbody>
<tr><td>Service</td><td>Pods that get traffic</td><td>Nobody serves the request. <em>No error at apply time.</em></td></tr>
<tr><td>Deployment / ReplicaSet</td><td>Which Pods are its own</td><td>Not matching the template: rejected. Too broad: may touch someone else's Pods (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>).</td></tr>
<tr><td>NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>)</td><td>Pods the network rule governs</td><td>The Pod to protect stays outside. An empty <code>podSelector: {}</code> means <em>every</em> Pod in the namespace.</td></tr>
<tr><td>A Pod's <code>nodeSelector</code></td><td>Nodes (machines) allowed to run it — labels on nodes</td><td>No node matches: the Pod stays Pending.</td></tr>
</tbody></table>
<p>An empty or missing selector has <em>no</em> single meaning: it depends on the object kind. For instance, a Service without a selector gets no automatic directory. For a new kind, read its documentation.</p>
<p><code>labflow-services.yaml</code> has three Services. The third one says <code>front-end</code> while the Pods carry <code>frontend</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-1-4-dev
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-1-4-prod
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-1-4-prod
spec:
  selector:
    app: labflow-web
    tier: front-end
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p>Under <code>ports</code>, <code>port</code> is the Service's port (where clients call), while <code>targetPort</code> is the port of the container in the Pod that receives the request. Here both are 80. The Service generated in section 5 has <code>port: 80</code>, <code>targetPort: 3000</code>: clients call port 80 and the request is delivered to port 3000 of the container.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Client</span><span class="lz-t">calls labflow-api:80</span><span class="lz-d">Only needs the Service's name and port.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">port: 80</span><span class="lz-d">Picks one Pod matching the selector.</span></div>
  <div class="lz-step"><span class="lz-k">Container in the Pod</span><span class="lz-t">targetPort: 3000</span><span class="lz-d">The application must be listening on this port.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-1-4-label/04-service.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Bỏ qua: IP, cổng, mạng. "Chưa sẵn sàng" được giả lập bằng một annotation riêng của bài.

bai-1-4-dev/labflow-api  selector {"app":"labflow-api"}
  khớp nhãn: labflow-api-1
  nhận khách: labflow-api-1
bai-1-4-prod/labflow-api  selector {"app":"labflow-api"}
  khớp nhãn: labflow-api-1, labflow-api-2
  nhận khách: labflow-api-1
bai-1-4-prod/labflow-web  selector {"app":"labflow-web","tier":"front-end"}
  khớp nhãn: (không có)
  nhận khách: (KHÔNG AI — gọi Service sẽ không tới được đâu)

--- Deployment: selector phải khớp nhãn trong khuôn Pod ---
tệp gốc: khớp
thử gõ sai name thành labflow-apl: KHÔNG khớp → API server từ chối
thử nhét version vào selector, rồi nâng khuôn lên 1.1: KHÔNG khớp (mà selector không sửa được)</div>
<p>Three things to see (“khớp nhãn” = labels match, “nhận khách” = receives traffic):</p>
<ul>
<li>The two Services both named <code>labflow-api</code> do not mix: each selects only Pods in its own area.</li>
<li><code>labflow-api-2</code> matches but is (simulated) not ready, so it gets no traffic yet. Readiness is decided by probes — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</li>
<li>One extra hyphen leaves <code>labflow-web</code> with no backends at all. It is still valid YAML with a valid schema.</li>
</ul>
<p>The Deployment part of the output teaches a design rule: <strong>a selector holds only labels that never change</strong> (<code>name</code>, <code>instance</code>). Keep <code>version</code> in the Pod template, out of the selector, because in <code>apps/v1</code> the selector cannot be edited after creation.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev
    app.kubernetes.io/part-of: labflow
  annotations:
    labflow.example/lien-he: "nhom-3, kênh #labflow-van-hanh"
spec:
  replicas: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-api
      app.kubernetes.io/instance: labflow-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-api
        app.kubernetes.io/instance: labflow-dev
        app.kubernetes.io/part-of: labflow
        app.kubernetes.io/component: api
        app.kubernetes.io/version: "1.0"
    spec:
      containers:
        - name: api
          image: nginx:1.27</code></pre>
<p>Run this file on a cluster and look with <code>--show-labels</code>: the Pods carry one more label that is not in the file, <code>pod-template-hash</code>. The Deployment adds it by itself to the ReplicaSet, to that ReplicaSet's selector and to the Pods, to tell apart the Pods of different revisions (Pod templates). Do not edit it by hand; the mechanism is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>.</p>
<p>Labels also make hand-made blue-green and canary possible: switch a Service's selector, or give two Deployments the label the Service selects. That belongs to <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a>.</p>

<h3>5. Namespaces: areas inside one cluster</h3>
<p>Picture a building (the cluster) with several floors (namespaces). Every floor may have a “room 301”. Power, water and foundations are shared.</p>
<p>A new cluster starts with four namespaces:</p>
<table><thead><tr><th>Namespace</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>Where objects land when you name no area.</td></tr>
<tr><td><code>kube-system</code></td><td>Kubernetes' own components (for example CoreDNS). Do not put your things there.</td></tr>
<tr><td><code>kube-public</code></td><td>Public cluster data.</td></tr>
<tr><td><code>kube-node-lease</code></td><td>Holds Lease objects through which nodes report “I am alive”.</td></tr>
</tbody></table>
<p>The prefix <code>kube-</code> is reserved for the system. Namespaces do not nest. Each object belongs to at most one namespace; cluster-level objects (diagram below) belong to none. Generate drafts with the real kubectl (the first lines the program prints list every manifest of the lesson, re-read):</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/01-sinh.mjs</code></pre>
<div class="out">=== Manifest của bài (đọc bằng js-yaml) ===
labflow-namespaces.yaml: Namespace/bai-1-4-dev, Namespace/bai-1-4-prod
labflow-pods.yaml: Pod/labflow-api-1, Pod/labflow-web-1, Pod/labflow-worker-1, Pod/labflow-api-1, Pod/labflow-api-2, Pod/labflow-web-1, Pod/go-loi
labflow-services.yaml: Service/labflow-api, Service/labflow-api, Service/labflow-web
labflow-deploy.yaml: Deployment/labflow-api
labflow-rs-bieu-thuc.yaml: ReplicaSet/vi-du-bieu-thuc
labflow-quota.yaml: ResourceQuota/han-muc-dev
labflow-quota-thu.yaml: Pod/thu-1, Pod/thu-2, Pod/thu-3, Pod/thu-4, Pod/thu-5

$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}

$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<p>Notice the generated Service: kubectl sets <code>selector: app: labflow-api</code> from the name. If your Pods carry other labels, that Service reaches nobody.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cluster level (in no namespace)</span><span class="lz-v">Node, PersistentVolume, StorageClass, ClusterRole, the Namespace objects themselves</span></div>
  <div class="lz-layer"><span class="lz-k">In namespace dev</span><span class="lz-v">Pod, Deployment, Service, ConfigMap, Secret, PVC, ResourceQuota — dev's</span></div>
  <div class="lz-layer"><span class="lz-k">In namespace prod</span><span class="lz-v">The same kinds, same names allowed, entirely different objects</span></div>
</div>
<p>Calling by name: inside one namespace, <code>labflow-api</code> is enough. Across areas add the area name: <code>labflow-api.bai-1-4-prod</code>, whose default full form is <code>labflow-api.bai-1-4-prod.svc.cluster.local</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a>). The control plane also sets the label <code>kubernetes.io/metadata.name</code> on every namespace, with its name as value, so other rules can select namespaces by label.</p>

<h3>6. Separating environments: what a namespace stops and what it does not</h3>
<table><thead><tr><th>Goal</th><th>Is creating a namespace enough?</th></tr></thead><tbody>
<tr><td>dev and prod use the same object names</td><td>Yes.</td></tr>
<tr><td>Developers cannot change prod</td><td>Not yet: needs RBAC (role-based access control, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>). The namespace is <em>where you attach</em> permissions.</td></tr>
<tr><td>Dev cannot eat all resources</td><td>Not yet: needs a ResourceQuota.</td></tr>
<tr><td>Dev Pods cannot call prod Pods</td><td>Not yet: the network is open by default. Needs a NetworkPolicy, and the cluster's network plugin must enforce it.</td></tr>
<tr><td>Dev cannot take down a shared machine</td><td>No: nodes are shared between namespaces.</td></tr>
<tr><td>Rehearsing a Kubernetes upgrade</td><td>No: the whole cluster has one control plane. Needs a separate cluster.</td></tr>
</tbody></table>
<p>A <strong>ResourceQuota</strong> caps a whole namespace. <strong>requests</strong> are the CPU/memory a Pod asks to have reserved; <code>200m</code> is 0.2 of a core. This is the cap for the test area:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc-dev
spec:
  hard:
    pods: "4"
    requests.cpu: 500m
    requests.memory: 512Mi</code></pre>
<p>Per the documentation: a request that would exceed the cap is rejected with <code>403 Forbidden</code>; once CPU or memory is capped, new Pods must declare the matching requests or <strong>limits</strong> (the ceiling a container may use) (unless something fills in defaults); and setting or changing the cap does not touch objects already created. The simulation submits five Pods in turn (“được nhận” = admitted, “TỪ CHỐI” = rejected):</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/05-quota.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/policy/resource-quotas/
Chỉ tính số Pod, requests.cpu, requests.memory; lời báo lỗi là của bài.

thu-1: được nhận
      đã dùng: pods 1/4, cpu 200m/500m, memory 128Mi/512Mi
thu-2: được nhận
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-3: 403 TỪ CHỐI — thiếu requests.cpu / requests.memory
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-4: 403 TỪ CHỐI — vượt trần cpu (cpu đang dùng 400m + xin 200m, trần 500m)
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-5: được nhận
      đã dùng: pods 3/4, cpu 500m/500m, memory 384Mi/512Mi</div>
<p><code>thu-4</code> is blocked although there is room for more Pods: hitting one cap is enough. <code>thu-5</code> asks for less and fits. Change <code>requests.cpu</code> in <code>labflow-quota.yaml</code> to <code>"1"</code> and run again to see the fate of <code>thu-4</code> change.</p>
<h4>Three levels of separation</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Level 1</span><span class="lz-t">only an env label</span><span class="lz-d">For filtering and reporting. Not isolation: one command missing its selector touches both.</span></div>
  <div class="lz-step"><span class="lz-k">Level 2</span><span class="lz-t">one namespace per environment</span><span class="lz-d">A place for permissions, quotas, network rules. Still shared nodes and control plane.</span></div>
  <div class="lz-step"><span class="lz-k">Level 3</span><span class="lz-t">a separate prod cluster</span><span class="lz-d">Failures or upgrades in the test cluster do not touch prod. Costs more money and work.</span></div>
</div>
<p>The documentation also warns the other way: do not create namespaces just to separate two versions of the same software — that is what labels are for.</p>
<div class="callout danger"><p><strong>Deleting a namespace deletes everything in it.</strong> <code>kubectl delete namespace …</code> takes Deployments, Services, Secrets, PVCs (disk requests) with it. Losing a PVC can lose the data too, depending on the volume's reclaim policy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>). Deletion runs in the background and the namespace shows <code>Terminating</code> for a while. There is no undo.</p></div>

<h3>7. Where you are in the cluster</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Stores labels with the object; takes -l and returns only matches; enforces ResourceQuota at admission.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controllers</div><div class="lz-nsub">ReplicaSet counts Pods matching its selector; the EndpointSlice controller keeps the Service directory.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler</div><div class="lz-nsub">Compares nodeSelector with node labels.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (or its replacement)</div><div class="lz-nsub">Reads EndpointSlices to forward packets to the right Pods.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Answers names of the form service.namespace.</div></div></div>
</div>

<h3>8. Step by step on your kind cluster</h3>
<p>You need the kind cluster <code>labflow</code> from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> and the YAML files of section 12. The lesson uses its own namespaces <code>bai-1-4-…</code> so cleanup touches nothing else.</p>
<p><strong>Step 1 — two areas and seven Pods:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-namespaces.yaml
kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-pods.yaml
kubectl --context kind-labflow get pods -A -l app=labflow-api --show-labels
kubectl --context kind-labflow -n bai-1-4-prod get pods -L env,tier,version
kubectl --context kind-labflow -n bai-1-4-prod get pods -l 'env!=prod'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Pods gradually reach READY 1/1, STATUS Running. The <code>-A</code> command adds a NAMESPACE column and lists three Pods. <code>-L</code> turns each label into a column; the cells for <code>go-loi</code> are empty. <strong>Done when:</strong> the last command returns exactly one Pod, <code>go-loi</code>, matching simulation 03.</p></div>
<p><strong>Step 2 — Services and their directory:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-services.yaml
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-web
kubectl --context kind-labflow -n bai-1-4-prod describe service labflow-web
kubectl --context kind-labflow -n bai-1-4-prod run thu --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api.bai-1-4-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the prod directory for <code>labflow-api</code> has <em>two</em> addresses (the lesson's simulated annotation has no effect on real Kubernetes); the one for <code>labflow-web</code> has none; <code>describe</code> shows <code>front-end</code> in the Selector line and empty Endpoints. The last command calls from prod into dev and receives the nginx welcome page — proof that namespaces do not block the network by themselves. <strong>Done when:</strong> you change <code>front-end</code> to <code>frontend</code>, apply again, and the directory has one address. Then put <code>front-end</code> back in the file: otherwise <code>04-service.mjs</code> prints something different from the output in this lesson, and practice step 3 has nothing left to fix.</p></div>
<p><strong>Step 3 — relabel a running Pod:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-4-prod label pod labflow-api-2 app=tam-cach-ly --overwrite
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Pod stays Running, but the directory has only one address left. <strong>Done when:</strong> you can explain why the Pod is not recreated: it is a bare Pod no controller counts. For a Deployment's Pod it depends on the label: if you change a label that is in the ReplicaSet's selector, the Pod is detached from it and a new Pod is created to replace it; changing a label outside the selector does not do that. With this lesson's <code>labflow-deploy.yaml</code>, the ReplicaSet's selector holds <code>app.kubernetes.io/name</code>, <code>app.kubernetes.io/instance</code> and <code>pod-template-hash</code>, so changing <code>app</code> or <code>app.kubernetes.io/version</code> creates no replacement.</p></div>
<p><strong>Step 4 — quota, then clean up:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow create namespace bai-1-4-quota
kubectl --context kind-labflow -n bai-1-4-quota apply -f chay/k8s-1-4-label/labflow-quota.yaml
kubectl --context kind-labflow -n bai-1-4-quota apply -f chay/k8s-1-4-label/labflow-quota-thu.yaml
kubectl --context kind-labflow -n bai-1-4-quota describe resourcequota han-muc-dev
kubectl --context kind-labflow delete namespace bai-1-4-quota bai-1-4-dev bai-1-4-prod</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three Pods are created; <code>thu-3</code> and <code>thu-4</code> fail with Forbidden and a message naming the violated quota; <code>describe</code> prints Used and Hard columns. <strong>Done when:</strong> Used for <code>requests.cpu</code> is 500m, and after the last command <code>get namespaces</code> no longer shows the three areas.</p></div>
<p>To type <code>-n</code> less: <code>kubectl config set-context --current --namespace=bai-1-4-dev</code> changes the context's default namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">lesson 1.2</a>). Remember to change it back.</p>

<h3>9. “What if…?”, the attacker's view, and cuongthai.com</h3>
<p><strong>What if two student project teams share a cluster and both use <code>app: api</code>?</strong> In two namespaces the Services do not mix. In one namespace, one team's Service sends part of its traffic to the other team's Pods, and the failures come and go unpredictably.</p>
<p><strong>What if I forget <code>-n</code>?</strong> <code>get</code> only looks at the current namespace and reports nothing — many people think the app is gone. Try <code>-A</code>. And <code>apply</code> on a file without a namespace creates in the current area, possibly the wrong one.</p>
<p><strong>The attacker's view.</strong> A Service trusts labels, not “who created the Pod”. Anyone allowed to create Pods or edit labels in the prod namespace can start a Pod labelled <code>app: labflow-api</code> and receive part of the real requests, login tokens included. Defence: restrict write access to prod with RBAC, send every change through Git, and periodically list the Pods matching each selector to spot strangers. <strong>Lesson: a label is a way to classify, not a lock.</strong></p>
<p><strong>Labels changing under your feet.</strong> You met the Reddit outage of 14 March 2023 in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">lesson 1.3</a>; now read it as a selector problem: after the cluster upgrade from 1.23 to 1.24, the Calico (networking component) route reflector configuration still selected nodes by <code>node-role.kubernetes.io/master</code>, a label that was gone, replaced by <code>node-role.kubernetes.io/control-plane</code>. Reddit was down for hours. Prevention to take from it: before an upgrade, search all configuration for selectors pointing at system-set labels; after it, check that each selector still picks someone.</p>
<div class="note-ct"><p><strong>cuongthai.com.</strong> The site runs Docker Compose on one VPS. On one machine you do not need Kubernetes to separate environments: one Compose project each (<code>docker compose -p labflow-dev …</code>), its own environment file, its own database. And one lesson matters more than any naming: on 10 October 2026, running test/dev on a personal machine with the real R2 keys left test junk in the production bucket (98 files removed by hand), and one automated run sent real emails out. The fix was a storage and email “sandbox” outside production. A namespace would <em>not</em> prevent this: if the Secret in the dev area holds the prod key, “dev” is only a name. Namespaces pay off once you already have a cluster shared by several teams or environments.</p></div>

<h3>10. 🏢 How companies do it</h3>
<ul>
<li>A written labelling convention (usually the <code>app.kubernetes.io/…</code> set plus team and cost labels); CI or an admission policy rejects objects missing them.</li>
<li>Manifests live in Git and are reviewed like code; reviewers check selectors and <code>namespace</code>. CI or GitOps applies them, no manual <code>kubectl apply</code> on prod.</li>
<li>Production is often its own cluster; dev/staging are split by namespace. Developers get read-only access to prod.</li>
<li>Each team namespace has a ResourceQuota, and cost is tracked by namespace or team label.</li>
<li>The “cannot reach the Service” runbook starts with: what is the selector, does the EndpointSlice have addresses, which labels do the Pods carry.</li>
<li>Before every cluster upgrade, selectors pointing at system labels are reviewed.</li>
</ul>

<h3>11. 🎯 What an interviewer will ask</h3>
<p><strong>Intern/Fresher — Label versus annotation?</strong><br>Sample answer: Labels identify objects and are used by selectors, with short values; annotations record information for people and tools and cannot be selected.<br>Follow-up: Why not put everything in labels? Values are limited to 63 characters and a restricted alphabet, and clutter makes selectors hard to understand.<br>Common mistake: Saying they are the same.</p>
<p><strong>Intern/Fresher — How does a Service find Pods?</strong><br>Sample answer: With a label selector, in its own namespace; the address list is in EndpointSlices.<br>Follow-up: Why not Pod names or IPs? Pods are replaced constantly and both change.<br>Common mistake: Saying the Service points at the Deployment.</p>
<p><strong>1–2 years — The Service is unreachable although Pods are Running. What do you do?</strong><br>Sample answer: Look at the EndpointSlices; if empty, compare the selector with Pod labels and check the namespace; then check Pods are Ready and <code>targetPort</code> (the container port that receives the request, as opposed to <code>port</code>, the Service's port) is right.<br>Follow-up: Why can a Running Pod get no traffic? Running is not Ready.<br>Common mistake: Restarting Pods before looking at the directory.</p>
<p><strong>3+ years — Separate dev/prod with namespaces or clusters?</strong><br>Sample answer: Depends on the isolation needed. Namespaces are cheap but share nodes, control plane and a network open by default; add RBAC, quota, NetworkPolicy. A separate cluster shrinks the blast radius and allows upgrade rehearsals.<br>Follow-up: Why is a namespace not a strong enough security boundary? Cluster-level objects and the machines' kernels are still shared.<br>Common mistake: “We have namespaces, so we are safe.”</p>

<h3>12. 📁 Demo files — create them on your machine</h3>
<p>The lesson has no download link. Create the folder <code>chay/k8s-1-4-label/</code> and these files with the same names (<code>labflow-rs-bieu-thuc.yaml</code> is in section 3; <code>labflow-services.yaml</code> and <code>labflow-deploy.yaml</code> in section 4; <code>labflow-quota.yaml</code> in section 6). The <code>.mjs</code> programs need <code>npm install js-yaml@4</code>; 01 and 02 also need kubectl.</p>
<p><strong>labflow-namespaces.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-1-4-dev
  labels:
    env: dev
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-1-4-prod
  labels:
    env: prod</code></pre>
<p><strong>labflow-pods.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-api
    tier: backend
    env: dev
    version: "1.0"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-web-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-web
    tier: frontend
    env: dev
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-worker-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-worker
    tier: backend
    env: dev
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-1
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend
    env: prod
    version: "1.0"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-2
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend
    env: prod
    version: "1.1"
    track: canary
  annotations:
    labflow.example/gia-lap-chua-san-sang: "true"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-web-1
  namespace: bai-1-4-prod
  labels:
    app: labflow-web
    tier: frontend
    env: prod
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: go-loi
  namespace: bai-1-4-prod
  labels:
    app: labflow-debug
spec:
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p><strong>labflow-quota-thu.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: thu-1
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-3
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-4
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-5
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 100m
          memory: 128Mi</code></pre>
<p><strong>chon-loc.mjs</strong> (the core: parse a selector and decide a match)</p>
<pre><code class="language-javascript">// A SMALL selector evaluator, shared by 03 and 04.
// Rules: kubernetes.io/docs/concepts/overview/working-with-objects/labels/
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR = dirname(fileURLToPath(import.meta.url));
export const doc = (tep) =&gt; yaml.loadAll(readFileSync(join(DIR, tep), 'utf8'));

// "env in (dev,prod),tier!=frontend,!track" -&gt; list of requirements
export function phanTich(chuoi) {
  // split on commas, but not on commas inside parentheses
  return chuoi.split(/,(?![^()]*&#92;))/).map((s) =&gt; s.trim()).map((s) =&gt; {
    let m;
    if ((m = s.match(/^(&#92;S+)&#92;s+(in|notin)&#92;s+&#92;(([^)]*)&#92;)$/)))
      return { key: m[1], op: m[2] === 'in' ? 'In' : 'NotIn', values: m[3].split(',').map((v) =&gt; v.trim()) };
    if ((m = s.match(/^([^!=&#92;s]+)&#92;s*!=&#92;s*(&#92;S*)$/))) return { key: m[1], op: 'NotIn', values: [m[2]] };
    if ((m = s.match(/^([^!=&#92;s]+)&#92;s*==?&#92;s*(&#92;S*)$/))) return { key: m[1], op: 'In', values: [m[2]] };
    if ((m = s.match(/^!&#92;s*(&#92;S+)$/))) return { key: m[1], op: 'DoesNotExist' };
    if (/^[^&#92;s()!=]+$/.test(s)) return { key: s, op: 'Exists' };
    throw new Error(&#96;không hiểu yêu cầu: &#36;{s}&#96;);
  });
}

// Manifest form: matchLabels + matchExpressions
export const tuManifest = (sel) =&gt; [
  ...Object.entries(sel.matchLabels ?? {}).map(([key, v]) =&gt; ({ key, op: 'In', values: [v] })),
  ...(sel.matchExpressions ?? []).map((e) =&gt; ({ key: e.key, op: e.operator, values: e.values })),
];

// Every requirement must hold (AND). NotIn is also true when the object does NOT have the key.
export const khop = (labels = {}, yeuCau) =&gt; yeuCau.every(({ key, op, values }) =&gt; {
  const co = Object.hasOwn(labels, key);
  if (op === 'In') return co &amp;&amp; values.includes(labels[key]);
  if (op === 'NotIn') return !co || !values.includes(labels[key]);
  if (op === 'Exists') return co;
  if (op === 'DoesNotExist') return !co;
  throw new Error(&#96;toán tử lạ: &#36;{op}&#96;);
});</code></pre>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Re-read every manifest of the lesson, then let the REAL kubectl (client only) generate a Namespace and a Service.
import { execFileSync } from 'node:child_process';
import { doc, DIR } from './chon-loc.mjs';

console.log('=== Manifest của bài (đọc bằng js-yaml) ===');
for (const f of ['labflow-namespaces.yaml', 'labflow-pods.yaml', 'labflow-services.yaml',
  'labflow-deploy.yaml', 'labflow-rs-bieu-thuc.yaml', 'labflow-quota.yaml', 'labflow-quota-thu.yaml']) {
  const ds = doc(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);
  console.log(&#96;&#36;{f}: &#36;{ds.join(', ')}&#96;);
}

const env = { ...process.env, KUBECONFIG: &#96;&#36;{DIR}/khong-co-kubeconfig&#96; }; // do not read ~/.kube
for (const a of [
  ['create', 'namespace', 'labflow-dev'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000', '-n', 'labflow-dev'],
]) {
  const day = [...a, '--dry-run=client', '-o', 'yaml'];
  console.log(&#96;&#92;n$ kubectl &#36;{day.join(' ')}&#96;);
  console.log(execFileSync('kubectl', day, { env, encoding: 'utf8' }).trimEnd());
}</code></pre>
<p><strong>02-kubectl-nhan.mjs</strong></p>
<pre><code class="language-javascript">// 02 — Part A: the REAL kubectl (client only, --local) adds/changes/removes labels on a Pod from a file.
//      Part B: compare with the documented label rules (this part is a simulation).
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import yaml from 'js-yaml';
import { doc, DIR } from './chon-loc.mjs';

const tep = &#96;&#36;{DIR}/.pod-tam.yaml&#96;;
writeFileSync(tep, yaml.dump(doc('labflow-pods.yaml')[1])); // Pod labflow-web-1 (dev)
const env = { ...process.env, KUBECONFIG: &#96;&#36;{DIR}/khong-co-kubeconfig&#96; };

console.log('A. kubectl thật, chỉ client');
const thu = [['owner=nhom-3'], ['env=prod'], ['env=prod', '--overwrite'], ['tier-'],
  ['ghi-chu=ban thu'], ['x=-sai'], [&#96;x=&#36;{'a'.repeat(64)}&#96;], ['_khoa=1'], ['a/b/c=1']];
try {
  for (const [nhan, ...co] of thu) {
    const r = spawnSync('kubectl', ['label', '--local', '-f', tep, nhan, ...co, '-o', 'jsonpath={.metadata.labels}'],
      { env, encoding: 'utf8' });
    const gon = nhan.length &gt; 20 ? &#96;x=aaa…(64 chữ a)&#96; : nhan;
    const loi = r.stderr.trim().replace(&#96;&#36;{'a'.repeat(64)}&#96;, 'aaa…').split(': a valid label')[0];
    console.log(&#96;  $ kubectl label --local -f pod.yaml &#36;{gon}&#36;{co.length ? ' ' + co.join(' ') : ''}&#96;);
    console.log(&#96;    &#36;{r.status === 0 ? 'nhãn sau lệnh: ' + r.stdout : loi}&#96;);
  }
} finally {
  rmSync(tep, { force: true });
}

console.log('&#92;nB. MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/');
const DOAN = /^[A-Za-z0-9]([-_.A-Za-z0-9]*[A-Za-z0-9])?$/;
const TIEN_TO = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?(&#92;.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/;
function kiemKhoa(k) {
  const p = k.split('/');
  if (p.length &gt; 2) return 'sai: chỉ được tối đa một dấu /';
  const ten = p.at(-1);
  if (p.length === 2 &amp;&amp; (p[0].length &gt; 253 || !TIEN_TO.test(p[0]))) return 'sai: tiền tố phải là tên miền DNS (≤ 253)';
  if (ten.length &gt; 63 || !DOAN.test(ten)) return 'sai: phần tên ≤ 63, mở đầu và kết thúc bằng chữ/số';
  return 'hợp lệ';
}
for (const k of ['app', 'app.kubernetes.io/name', '_khoa', 'a/b/c']) console.log(&#96;  khoá &#36;{k.padEnd(24)} &#36;{kiemKhoa(k)}&#96;);</code></pre>
<p><strong>03-chon.mjs</strong></p>
<pre><code class="language-javascript">// 03 — SIMULATION of "kubectl get pods -l &lt;selector&gt;" on the very file labflow-pods.yaml.
// Try it: node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'env,tier!=frontend'
import { doc, phanTich, tuManifest, khop } from './chon-loc.mjs';

const pods = doc('labflow-pods.yaml');
const ten = (p) =&gt; &#96;&#36;{p.metadata.namespace.replace('bai-1-4-', '')}/&#36;{p.metadata.name}&#96;;
function chon(ns, yeuCau) {
  return pods.filter((p) =&gt; (ns === '-A' || p.metadata.namespace === ns) &amp;&amp; khop(p.metadata.labels, yeuCau)).map(ten);
}
const in1 = (nhan, kq) =&gt; console.log(&#96;&#36;{nhan}&#92;n    → &#36;{kq.length} Pod: &#36;{kq.join('  ') || '(không có)'}&#96;);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/&#92;n');
const [ns, sel] = process.argv.slice(2);
if (ns) {
  in1(&#96;-n &#36;{ns} -l '&#36;{sel}'&#96;, chon(ns, phanTich(sel)));
} else {
  const P = 'bai-1-4-prod';
  for (const s of ['app=labflow-api', 'app=labflow-api,version=1.0', 'env!=prod', 'env,env!=prod',
    'tier in (backend,frontend)', 'tier notin (frontend)', 'track', '!track'])
    in1(&#96;-n &#36;{P} -l '&#36;{s}'&#96;, chon(P, phanTich(s)));
  in1(&#96;-A -l 'app=labflow-api'&#96;, chon('-A', phanTich('app=labflow-api')));
  const rs = doc('labflow-rs-bieu-thuc.yaml')[0];
  in1('-A, selector trong labflow-rs-bieu-thuc.yaml (matchLabels + matchExpressions)', chon('-A', tuManifest(rs.spec.selector)));
}</code></pre>
<p><strong>04-service.mjs</strong></p>
<pre><code class="language-javascript">// 04 — SIMULATION: which Pods a Service selects, and whether a Deployment selector matches its Pod template.
// Try it: edit labflow-services.yaml and run again.
import { doc, tuManifest, khop } from './chon-loc.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Bỏ qua: IP, cổng, mạng. "Chưa sẵn sàng" được giả lập bằng một annotation riêng của bài.&#92;n');
const pods = doc('labflow-pods.yaml');
for (const s of doc('labflow-services.yaml')) {
  const { name, namespace } = s.metadata;
  const yc = tuManifest({ matchLabels: s.spec.selector }); // Service: key = value form only
  const chon = pods.filter((p) =&gt; p.metadata.namespace === namespace &amp;&amp; khop(p.metadata.labels, yc));
  const san = chon.filter((p) =&gt; !p.metadata.annotations?.['labflow.example/gia-lap-chua-san-sang']);
  console.log(&#96;&#36;{namespace}/&#36;{name}  selector &#36;{JSON.stringify(s.spec.selector)}&#96;);
  console.log(&#96;  khớp nhãn: &#36;{chon.map((p) =&gt; p.metadata.name).join(', ') || '(không có)'}&#96;);
  console.log(&#96;  nhận khách: &#36;{san.map((p) =&gt; p.metadata.name).join(', ') || '(KHÔNG AI — gọi Service sẽ không tới được đâu)'}&#96;);
}

console.log('&#92;n--- Deployment: selector phải khớp nhãn trong khuôn Pod ---');
const d = doc('labflow-deploy.yaml')[0];
const nhanKhuon = d.spec.template.metadata.labels;
const kiem = (matchLabels) =&gt; khop(nhanKhuon, tuManifest({ matchLabels })) ? 'khớp' : 'KHÔNG khớp → API server từ chối';
console.log(&#96;tệp gốc: &#36;{kiem(d.spec.selector.matchLabels)}&#96;);
console.log(&#96;thử gõ sai name thành labflow-apl: &#36;{kiem({ ...d.spec.selector.matchLabels, 'app.kubernetes.io/name': 'labflow-apl' })}&#96;);
const them = { ...d.spec.selector.matchLabels, 'app.kubernetes.io/version': '1.0' };
const banMoi = { ...nhanKhuon, 'app.kubernetes.io/version': '1.1' };
console.log(&#96;thử nhét version vào selector, rồi nâng khuôn lên 1.1: &#36;{khop(banMoi, tuManifest({ matchLabels: them })) ? 'khớp' : 'KHÔNG khớp (mà selector không sửa được)'}&#96;);</code></pre>
<p><strong>05-quota.mjs</strong></p>
<pre><code class="language-javascript">// 05 — ResourceQuota SIMULATION: submit the Pods of labflow-quota-thu.yaml one by one.
import { doc } from './chon-loc.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/policy/resource-quotas/');
console.log('Chỉ tính số Pod, requests.cpu, requests.memory; lời báo lỗi là của bài.&#92;n');
const mCpu = (v) =&gt; (String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000);
const Mi = (v) =&gt; (String(v).endsWith('Gi') ? parseInt(v) * 1024 : parseInt(v));
const hard = doc('labflow-quota.yaml')[0].spec.hard;
const tran = { pods: Number(hard.pods), cpu: mCpu(hard['requests.cpu']), mem: Mi(hard['requests.memory']) };
const dung = { pods: 0, cpu: 0, mem: 0 };

for (const p of doc('labflow-quota-thu.yaml')) {
  const reqs = p.spec.containers.map((c) =&gt; c.resources?.requests);
  let loi;
  if (reqs.some((r) =&gt; !r?.cpu || !r?.memory)) loi = 'thiếu requests.cpu / requests.memory';
  else {
    const xin = { pods: 1, cpu: reqs.reduce((a, r) =&gt; a + mCpu(r.cpu), 0), mem: reqs.reduce((a, r) =&gt; a + Mi(r.memory), 0) };
    const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + xin[k] &gt; tran[k]);
    if (vuot.length) loi = &#96;vượt trần &#36;{vuot.join(', ')} (cpu đang dùng &#36;{dung.cpu}m + xin &#36;{xin.cpu}m, trần &#36;{tran.cpu}m)&#96;;
    else for (const k of Object.keys(tran)) dung[k] += xin[k];
  }
  console.log(&#96;&#36;{p.metadata.name}: &#36;{loi ? '403 TỪ CHỐI — ' + loi : 'được nhận'}&#96;);
  console.log(&#96;      đã dùng: pods &#36;{dung.pods}/&#36;{tran.pods}, cpu &#36;{dung.cpu}m/&#36;{tran.cpu}m, memory &#36;{dung.mem}Mi/&#36;{tran.mem}Mi&#96;);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Predict on paper first: in <code>bai-1-4-prod</code>, which Pods does <code>tier notin (backend)</code> select? Then run <code>node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'tier notin (backend)'</code> to check.</li>
<li>Write a selector for exactly the prod API copies that are <em>not</em> canary. Check with <code>03-chon.mjs</code>.</li>
<li>Fix <code>front-end</code> in <code>labflow-services.yaml</code>, run <code>04-service.mjs</code>, then restore it.</li>
<li>Add a sixth Pod to <code>labflow-quota-thu.yaml</code> (named <code>thu-6</code>, small requests) and predict the result of <code>05-quota.mjs</code> before running.</li>
<li>Think: does the <code>labflow-api</code> Service in <code>labflow-services.yaml</code> select the Pods created by <code>labflow-deploy.yaml</code> (applied as the file is, with no extra flag)? If not, <em>how many</em> reasons are there and how do you fix it? Hint: compare <code>metadata.namespace</code> as well as the labels.</li>
</ol>
<p><strong>Done when:</strong> step 2 returns exactly one Pod, <code>prod/labflow-api-1</code>; step 3 gives <code>labflow-web</code> the backend <code>labflow-web-1</code>; in step 5 you can name <em>both</em> reasons why the Service selects no Pod. One: <strong>different namespace</strong> — <code>labflow-deploy.yaml</code> states no <code>namespace</code>, so the Pods land in the current namespace (usually <code>default</code>), while the two <code>labflow-api</code> Services are in <code>bai-1-4-dev</code> and <code>bai-1-4-prod</code>. Two: the Deployment's Pods have <strong>no <code>app</code> key</strong>. Changing only the selector still leaves the Service with no Pod.</p>
<p><strong>Fix:</strong> apply the Deployment with <code>-n bai-1-4-dev</code>, then in <code>labflow-services.yaml</code> change the selector of the <em>dev</em> Service (the first one) to:</p>
<pre><code class="language-yaml">  selector:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev</code></pre>
<p>If you have a kind cluster, check with the commands below (not run in this lesson). You should see: the Deployment's two Pods also carry <code>pod-template-hash</code>, and once both are Ready the dev Service's directory has two addresses. The bare Pod <code>labflow-api-1</code>, if still there, is no longer selected by this Service because it lacks the two new labels.</p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-namespaces.yaml
kubectl --context kind-labflow apply -n bai-1-4-dev -f chay/k8s-1-4-label/labflow-deploy.yaml
# edit the dev Service's selector in the file before going on
kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-services.yaml
kubectl --context kind-labflow -n bai-1-4-dev get pods --show-labels
kubectl --context kind-labflow -n bai-1-4-dev get endpointslices -l kubernetes.io/service-name=labflow-api
# clean up when you have seen it
kubectl --context kind-labflow delete namespace bai-1-4-dev bai-1-4-prod</code></pre>
<p>Afterwards restore <code>labflow-services.yaml</code>. Do not use <code>04-service.mjs</code> to grade this step: that simulation reads only the Pods in <code>labflow-pods.yaml</code>, not the Deployment's Pods.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">label</span><span class="v">A key–value pair used to identify and select objects.</span></div>
<div class="kv"><span class="k">selector</span><span class="v">A condition on labels; requirements are ANDed.</span></div>
<div class="kv"><span class="k">annotation</span><span class="v">A note that cannot be selected on.</span></div>
<div class="kv"><span class="k">namespace</span><span class="v">A partition for objects within one cluster.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">The list of Pod addresses behind a Service.</span></div>
<div class="kv"><span class="k">ResourceQuota</span><span class="v">A cap on object counts and resources of a namespace.</span></div>
<div class="kv"><span class="k">requests</span><span class="v">CPU/memory a Pod asks to have reserved.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Labels select groups; annotations are notes; a name is one object.</li>
<li>A comma in a selector is AND; <code>!=</code> and <code>notin</code> also select objects lacking the key.</li>
<li>A wrong Service selector raises no error: look at the EndpointSlices.</li>
<li>A Deployment selector should hold only stable labels, because it cannot be edited.</li>
<li>A namespace separates names and is where permissions, quotas and network rules attach; alone it neither blocks the network nor splits machines.</li>
<li>Real environment separation includes separate keys, databases and configuration, not just a separate area name.</li>
</ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">1.5 — Chapter 1 lab and project milestone 1</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" target="_blank" rel="noopener"><span class="lc-ico">🏷️</span><span class="lc-body"><span class="lc-title">Labels and Selectors</span><span class="lc-sub">Key and value rules and all the selector operators.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" target="_blank" rel="noopener"><span class="lc-ico">🗂️</span><span class="lc-body"><span class="lc-title">Namespaces</span><span class="lc-sub">The four initial namespaces, when to use them and when not.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/common-labels/" target="_blank" rel="noopener"><span class="lc-ico">📋</span><span class="lc-body"><span class="lc-title">Recommended Labels</span><span class="lc-sub">The app.kubernetes.io set and what each key means.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Capping a namespace and what happens at the cap.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🔥</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of incidents, including Reddit's Pi-Day.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Nhãn, bộ chọn, không gian tên</span>
<h2>Trong cụm, không ai gọi Pod bằng tên — người ta gọi theo nhãn, còn namespace quyết định bạn đang gọi trong khu nào</h2>
<p class="lead">Pod sinh ra rồi chết đi liên tục, tên đổi theo. Vậy Service gửi khách cho ai, Deployment đếm Pod nào, và làm sao để bản thử không giẫm lên bản thật? Học xong, bạn gắn nhãn đúng luật, viết được selector, đoán được nó chọn ai, và tách môi trường mà không tưởng nhầm là đã an toàn.</p>

<h3>1. Nhãn là tấm thẻ đeo, selector là câu gọi theo thẻ</h3>
<p>Trong chuỗi quán ăn, quản lý không gọi “anh đứng ở bàn số 3”. Người ta gọi “ai đeo thẻ <em>bếp</em>, ca <em>tối</em>”. Nhân viên đổi liên tục nhưng câu gọi không phải sửa.</p>
<ul>
<li><strong>Label (nhãn)</strong>: cặp <code>khoá: giá trị</code> ngắn, dán vào một đối tượng. Ví dụ <code>app: labflow-api</code>.</li>
<li><strong>Selector (bộ chọn)</strong>: điều kiện trên nhãn, ví dụ “mọi Pod có <code>app=labflow-api</code>”.</li>
<li><strong>Namespace (không gian tên)</strong>: một “khu” trong cụm. Tên đối tượng chỉ cần không trùng <em>trong khu đó</em>.</li>
</ul>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pod mang nhãn</div><div class="lz-nsub">app=labflow-api, env=prod — tên Pod là gì cũng được</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Selector đặt điều kiện</div><div class="lz-nsub">app=labflow-api</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kết quả là một tập</div><div class="lz-nsub">tính lại mỗi khi Pod xuất hiện, biến mất hoặc đổi nhãn</div></div></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a>: Deployment quản Pod theo nhãn, Service gửi khách tới Pod sẵn sàng mang nhãn đó. Bài này đi tiếp: luật đặt nhãn, đủ các toán tử chọn, những chỗ chọn sai mà không ai báo, và tách môi trường.</p></div>
<div class="callout warn"><p><strong>Đừng lẫn hai thứ cùng tên.</strong> “Namespace” của Linux là cơ chế nhân hệ điều hành che mắt tiến trình để tạo container (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-1-namespaces">OS 12.1</a>). Namespace của Kubernetes trong bài này chỉ là cách chia ngăn các đối tượng trong API. Nó không tự tạo bức tường nào ở nhân hệ điều hành.</p></div>

<h3>2. Gắn nhãn</h3>
<p>Nhãn nằm trong <code>metadata.labels</code> (ô <code>metadata</code> đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">bài 1.3</a>). Đây là một Pod trong dữ liệu mẫu của bài. <code>annotations (chú thích)</code> nằm ngay cạnh:</p>
<pre><code class="language-yaml">metadata:
  name: labflow-api-2
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend       # tầng: backend / frontend
    env: prod           # môi trường
    version: "1.1"      # số phải đặt trong ngoặc kép
    track: canary       # bản chạy thử cho một phần khách
  annotations:
    labflow.example/gia-lap-chua-san-sang: "true"   # chỉ mô phỏng của bài đọc</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">name (tên)</span><span class="v">Chỉ đúng <em>một</em> đối tượng trong cùng loại, cùng namespace.</span></div>
<div class="kv"><span class="k">label (nhãn)</span><span class="v">Mô tả thuộc tính để <em>chọn theo nhóm</em>. Nhiều đối tượng mang chung được.</span></div>
<div class="kv"><span class="k">annotation (chú thích)</span><span class="v">Ghi chú cho người và công cụ (người phụ trách, đường dẫn runbook). Không chọn được bằng selector.</span></div>
</div>
<p>Muốn gắn lên đối tượng đang có, dùng <code>kubectl label</code>. Máy soạn không có cụm, nhưng cờ <code>--local</code> cho kubectl sửa một đối tượng <em>đọc từ tệp</em>. Chương trình <code>02-kubectl-nhan.mjs</code> gọi kubectl thật nhiều lần, mỗi lần bắt đầu lại từ cùng một Pod <code>labflow-web-1</code> (đường dẫn tệp được viết gọn thành <code>pod.yaml</code>, bỏ phần <code>-o jsonpath</code>). Chạy từ thư mục chứa <code>chay/</code>, sau khi <code>npm install js-yaml@4</code>:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/02-kubectl-nhan.mjs</code></pre>
<div class="out">A. kubectl thật, chỉ client
  $ kubectl label --local -f pod.yaml owner=nhom-3
    nhãn sau lệnh: {"app":"labflow-web","env":"dev","owner":"nhom-3","tier":"frontend"}
  $ kubectl label --local -f pod.yaml env=prod
    error: 'env' already has a value (dev), and --overwrite is false
  $ kubectl label --local -f pod.yaml env=prod --overwrite
    nhãn sau lệnh: {"app":"labflow-web","env":"prod","tier":"frontend"}
  $ kubectl label --local -f pod.yaml tier-
    nhãn sau lệnh: {"app":"labflow-web","env":"dev"}
  $ kubectl label --local -f pod.yaml ghi-chu=ban thu
    error: invalid label value: "ghi-chu=ban thu"
  $ kubectl label --local -f pod.yaml x=-sai
    error: invalid label value: "x=-sai"
  $ kubectl label --local -f pod.yaml x=aaa…(64 chữ a)
    error: invalid label value: "x=aaa…": must be no more than 63 characters
  $ kubectl label --local -f pod.yaml _khoa=1
    nhãn sau lệnh: {"_khoa":"1","app":"labflow-web","env":"dev","tier":"frontend"}
  $ kubectl label --local -f pod.yaml a/b/c=1
    nhãn sau lệnh: {"a/b/c":"1","app":"labflow-web","env":"dev","tier":"frontend"}

B. MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/
  khoá app                      hợp lệ
  khoá app.kubernetes.io/name   hợp lệ
  khoá _khoa                    sai: phần tên ≤ 63, mở đầu và kết thúc bằng chữ/số
  khoá a/b/c                    sai: chỉ được tối đa một dấu /</div>
<p>Đọc kết quả theo thứ tự:</p>
<ul>
<li>Thêm khoá mới thì được. Sửa khoá đã có thì phải thêm <code>--overwrite</code> (ghi đè). Đây là chốt chống lỡ tay.</li>
<li>Dấu trừ ở cuối (<code>tier-</code>) nghĩa là <em>gỡ</em> nhãn <code>tier</code>.</li>
<li>Giá trị có dấu cách, mở đầu bằng gạch, hoặc dài quá 63 ký tự bị chặn ngay trên máy.</li>
<li>Hai dòng cuối đáng nhớ: kubectl phía client <em>cho qua</em> khoá <code>_khoa</code> và <code>a/b/c</code>, dù phần B cho thấy chúng trái luật trong tài liệu. Khi nộp thật, API server mới là nơi kiểm cuối cùng. “In ra được” chưa phải là hợp lệ.</li>
</ul>
<table><thead><tr><th>Phần</th><th>Luật theo tài liệu</th></tr></thead><tbody>
<tr><td>Tiền tố khoá (không bắt buộc)</td><td>Một tên miền DNS, tối đa 253 ký tự, theo sau là <code>/</code>. <code>kubernetes.io/</code> và <code>k8s.io/</code> dành riêng cho Kubernetes.</td></tr>
<tr><td>Phần tên của khoá</td><td>Bắt buộc, tối đa 63 ký tự; mở đầu và kết thúc bằng chữ hoặc số; ở giữa được có <code>-</code> <code>_</code> <code>.</code></td></tr>
<tr><td>Giá trị</td><td>Tối đa 63 ký tự, được để rỗng; nếu không rỗng thì cùng luật mở đầu/kết thúc. Luôn là chuỗi.</td></tr>
</tbody></table>
<h4>Bộ nhãn nên dùng chung</h4>
<p>Ai cũng tự nghĩ tên nhãn thì công cụ không hiểu nhau. Kubernetes gợi ý một bộ nhãn có tiền tố <code>app.kubernetes.io/</code>:</p>
<table><thead><tr><th>Khoá (sau tiền tố)</th><th>Trả lời câu hỏi</th><th>Ví dụ LabFlow</th></tr></thead><tbody>
<tr><td><code>name</code></td><td>Ứng dụng gì?</td><td>labflow-api</td></tr>
<tr><td><code>instance</code></td><td>Bản cài nào?</td><td>labflow-dev</td></tr>
<tr><td><code>version</code></td><td>Phiên bản nào?</td><td>"1.0"</td></tr>
<tr><td><code>component</code></td><td>Giữ vai gì trong kiến trúc?</td><td>api</td></tr>
<tr><td><code>part-of</code></td><td>Thuộc hệ thống nào?</td><td>labflow</td></tr>
<tr><td><code>managed-by</code></td><td>Công cụ nào quản?</td><td>Helm</td></tr>
</tbody></table>
<p>Bài này dùng nhãn ngắn (<code>app</code>, <code>tier</code>, <code>env</code>) trong dữ liệu mẫu cho dễ đọc, và bộ nhãn chuẩn trong <code>labflow-deploy.yaml</code>. Dự án thật nên chọn <em>một</em> bộ rồi giữ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn nhãn tay lên Pod rồi tưởng nó ở đó mãi.</strong> Pod do Deployment tạo bị thay thì Pod mới được đúc từ <code>spec.template</code>, không mang nhãn bạn gắn tay. Tương tự, <code>kubectl label deployment …</code> chỉ dán lên <em>chính Deployment</em>, không dán xuống Pod. Muốn mọi Pod có nhãn, sửa <code>spec.template.metadata.labels</code> trong tệp — và nhớ rằng sửa khuôn sẽ kích hoạt một đợt cập nhật dần (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>).</p></div>

<h3>3. Chọn theo nhãn</h3>
<table><thead><tr><th>Viết ở dòng lệnh</th><th>Đọc là</th><th>Đối tượng không có khoá đó</th></tr></thead><tbody>
<tr><td><code>env=prod</code> (hoặc <code>==</code>)</td><td>env bằng prod</td><td>không được chọn</td></tr>
<tr><td><code>env!=prod</code></td><td>env khác prod</td><td><strong>được chọn</strong></td></tr>
<tr><td><code>tier in (backend,frontend)</code></td><td>tier thuộc danh sách</td><td>không được chọn</td></tr>
<tr><td><code>tier notin (frontend)</code></td><td>tier không thuộc danh sách</td><td><strong>được chọn</strong></td></tr>
<tr><td><code>track</code></td><td>có khoá track</td><td>không được chọn</td></tr>
<tr><td><code>!track</code></td><td>không có khoá track</td><td>được chọn</td></tr>
</tbody></table>
<p>Dấu phẩy nghĩa là <strong>VÀ</strong>: mọi điều kiện phải cùng đúng. Selector nhãn <em>không có phép HOẶC</em> giữa các điều kiện. Muốn “hoặc” giữa các giá trị của <em>một</em> khoá thì dùng <code>in</code>.</p>
<p>Giờ nhìn tận mắt. Tệp <code>labflow-pods.yaml</code> có bảy Pod ở hai namespace. <code>03-chon.mjs</code> áp đúng các quy tắc trên vào tệp đó:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/03-chon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

-n bai-1-4-prod -l 'app=labflow-api'
    → 2 Pod: prod/labflow-api-1  prod/labflow-api-2
-n bai-1-4-prod -l 'app=labflow-api,version=1.0'
    → 1 Pod: prod/labflow-api-1
-n bai-1-4-prod -l 'env!=prod'
    → 1 Pod: prod/go-loi
-n bai-1-4-prod -l 'env,env!=prod'
    → 0 Pod: (không có)
-n bai-1-4-prod -l 'tier in (backend,frontend)'
    → 3 Pod: prod/labflow-api-1  prod/labflow-api-2  prod/labflow-web-1
-n bai-1-4-prod -l 'tier notin (frontend)'
    → 3 Pod: prod/labflow-api-1  prod/labflow-api-2  prod/go-loi
-n bai-1-4-prod -l 'track'
    → 1 Pod: prod/labflow-api-2
-n bai-1-4-prod -l '!track'
    → 3 Pod: prod/labflow-api-1  prod/labflow-web-1  prod/go-loi
-A -l 'app=labflow-api'
    → 3 Pod: dev/labflow-api-1  prod/labflow-api-1  prod/labflow-api-2
-A, selector trong labflow-rs-bieu-thuc.yaml (matchLabels + matchExpressions)
    → 3 Pod: dev/labflow-api-1  dev/labflow-worker-1  prod/labflow-api-1</div>
<p>Hãy dừng ở dòng <code>env!=prod</code> trong namespace prod. Bạn tưởng sẽ không ra gì. Thật ra nó chọn <code>go-loi</code>, một Pod không hề có nhãn <code>env</code>. Muốn “có env, và env khác prod” thì phải viết <code>env,env!=prod</code> — dòng ngay dưới ra rỗng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn dẹp bằng điều kiện phủ định.</strong> <code>kubectl delete pods -l 'env!=prod'</code> nghe như “xoá mọi thứ không phải production”. Nó xoá cả những Pod <em>quên gắn</em> nhãn env. Trước mọi lệnh xoá theo selector, chạy <code>kubectl get</code> với đúng selector, đúng namespace, đọc danh sách, rồi mới đổi chữ <code>get</code> thành <code>delete</code>.</p></div>
<p>Bạn tự đổi câu hỏi được, chương trình nhận namespace và selector:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'env,tier!=frontend'</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

-n bai-1-4-prod -l 'env,tier!=frontend'
    → 2 Pod: prod/labflow-api-1  prod/labflow-api-2</div>
<h4>Cùng ý đó, viết trong manifest</h4>
<p>Deployment, ReplicaSet, DaemonSet, Job có <code>matchLabels</code> (khớp đúng cặp) và <code>matchExpressions</code> (khớp theo biểu thức, toán tử <code>In</code>, <code>NotIn</code>, <code>Exists</code>, <code>DoesNotExist</code>). Mọi dòng ở cả hai chỗ đều nối bằng VÀ. Riêng <code>spec.selector</code> của <strong>Service</strong> chỉ nhận dạng <code>khoá: giá trị</code>.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: vi-du-bieu-thuc
spec:
  replicas: 1
  selector:
    matchLabels:
      tier: backend
    matchExpressions:
      - { key: env, operator: In, values: [dev, prod] }
      - { key: track, operator: DoesNotExist }
  template:
    metadata:
      labels:
        tier: backend
        env: dev
    spec:
      containers:
        - name: app
          image: nginx:1.27</code></pre>
<p>Tệp này chỉ để mô phỏng đọc (dòng cuối của kết quả trên): backend, env là dev hoặc prod, và <em>không</em> có khoá <code>track</code> — nên bản canary <code>labflow-api-2</code> bị loại.</p>
<p>Còn <strong>field selector (bộ chọn theo trường)</strong> là chuyện khác: nó lọc theo vài trường của đối tượng chứ không theo nhãn, ví dụ <code>--field-selector status.phase=Running</code>. Mỗi loại chỉ hỗ trợ một số trường.</p>

<h3>4. Ai đang dùng selector — và chọn sai thì sao</h3>
<p>Selector không chỉ để bạn lọc danh sách. Chính các bộ phận trong cụm dùng nó để biết mình phải làm việc với ai.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Khách</span><span class="lz-t">gọi labflow-api</span><span class="lz-d">Service là số tổng đài cố định.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">selector: app=labflow-api</span><span class="lz-d">Chỉ tìm trong namespace của chính nó.</span></div>
  <div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">lập danh bạ EndpointSlice</span><span class="lz-d">Danh sách địa chỉ các Pod khớp nhãn, kèm trạng thái sẵn sàng.</span></div>
  <div class="lz-step"><span class="lz-k">Pod</span><span class="lz-t">nhận khách</span><span class="lz-d">Bình thường chỉ Pod đã sẵn sàng.</span></div>
</div>
<table><thead><tr><th>Ai dùng</th><th>Chọn gì</th><th>Chọn sai thì</th></tr></thead><tbody>
<tr><td>Service</td><td>Pod nhận lưu lượng</td><td>Không ai nhận khách. <em>Không có lỗi lúc apply.</em></td></tr>
<tr><td>Deployment / ReplicaSet</td><td>Pod nào là của mình</td><td>Không khớp khuôn: bị từ chối. Quá rộng: có thể đụng Pod của người khác (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>).</td></tr>
<tr><td>NetworkPolicy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>)</td><td>Pod chịu luật mạng</td><td>Pod cần bảo vệ nằm ngoài luật. <code>podSelector: {}</code> (rỗng) lại là <em>mọi</em> Pod trong namespace.</td></tr>
<tr><td><code>nodeSelector</code> của Pod</td><td>Node (máy) được phép chạy — nhãn dán trên node</td><td>Không node nào khớp: Pod đứng ở trạng thái Pending (chờ).</td></tr>
</tbody></table>
<p>Selector rỗng hay vắng mặt <em>không</em> có một nghĩa chung: tuỳ loại đối tượng. Ví dụ Service không khai selector thì Kubernetes không tự lập danh bạ cho nó. Gặp loại mới, đọc tài liệu của loại đó.</p>
<p>Tệp <code>labflow-services.yaml</code> có ba Service. Cái thứ ba bị gõ <code>front-end</code> trong khi Pod mang <code>frontend</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-1-4-dev
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-1-4-prod
spec:
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-1-4-prod
spec:
  selector:
    app: labflow-web
    tier: front-end
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p>Trong <code>ports</code>, <code>port</code> là cổng của Service (nơi khách gọi vào), còn <code>targetPort</code> là cổng của container trong Pod nhận request. Ở đây cả hai là 80. Service sinh ra ở mục 5 có <code>port: 80</code>, <code>targetPort: 3000</code>: khách gọi cổng 80, request được chuyển vào cổng 3000 của container.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Khách</span><span class="lz-t">gọi labflow-api:80</span><span class="lz-d">Chỉ cần biết tên và cổng của Service.</span></div>
  <div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">port: 80</span><span class="lz-d">Chọn một Pod khớp selector.</span></div>
  <div class="lz-step"><span class="lz-k">Container trong Pod</span><span class="lz-t">targetPort: 3000</span><span class="lz-d">Ứng dụng phải đang nghe đúng cổng này.</span></div>
</div>
<pre><code class="language-bash">node chay/k8s-1-4-label/04-service.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
Bỏ qua: IP, cổng, mạng. "Chưa sẵn sàng" được giả lập bằng một annotation riêng của bài.

bai-1-4-dev/labflow-api  selector {"app":"labflow-api"}
  khớp nhãn: labflow-api-1
  nhận khách: labflow-api-1
bai-1-4-prod/labflow-api  selector {"app":"labflow-api"}
  khớp nhãn: labflow-api-1, labflow-api-2
  nhận khách: labflow-api-1
bai-1-4-prod/labflow-web  selector {"app":"labflow-web","tier":"front-end"}
  khớp nhãn: (không có)
  nhận khách: (KHÔNG AI — gọi Service sẽ không tới được đâu)

--- Deployment: selector phải khớp nhãn trong khuôn Pod ---
tệp gốc: khớp
thử gõ sai name thành labflow-apl: KHÔNG khớp → API server từ chối
thử nhét version vào selector, rồi nâng khuôn lên 1.1: KHÔNG khớp (mà selector không sửa được)</div>
<p>Ba điều thấy được:</p>
<ul>
<li>Hai Service cùng tên <code>labflow-api</code> không lẫn nhau: mỗi cái chỉ chọn Pod trong khu của nó.</li>
<li><code>labflow-api-2</code> khớp nhãn nhưng (giả lập) chưa sẵn sàng nên chưa nhận khách. Sẵn sàng hay không do probe quyết định — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</li>
<li>Một dấu gạch nối thừa làm <code>labflow-web</code> mất sạch người nhận. Đó vẫn là YAML đúng, schema đúng.</li>
</ul>
<p>Phần Deployment của kết quả dạy một luật thiết kế: <strong>selector chỉ chứa nhãn không bao giờ đổi</strong> (<code>name</code>, <code>instance</code>). <code>version</code> để ở khuôn Pod, đừng đưa vào selector, vì với <code>apps/v1</code> selector không sửa được sau khi tạo.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev
    app.kubernetes.io/part-of: labflow
  annotations:
    labflow.example/lien-he: "nhom-3, kênh #labflow-van-hanh"
spec:
  replicas: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: labflow-api
      app.kubernetes.io/instance: labflow-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: labflow-api
        app.kubernetes.io/instance: labflow-dev
        app.kubernetes.io/part-of: labflow
        app.kubernetes.io/component: api
        app.kubernetes.io/version: "1.0"
    spec:
      containers:
        - name: api
          image: nginx:1.27</code></pre>
<p>Khi chạy tệp này trên cụm rồi xem <code>--show-labels</code>, bạn sẽ thấy Pod có thêm một nhãn không hề có trong tệp: <code>pod-template-hash</code>. Deployment tự thêm nhãn này vào ReplicaSet, vào selector của ReplicaSet đó và vào các Pod, để phân biệt Pod của các bản (khuôn Pod) khác nhau. Đừng sửa nó bằng tay; cơ chế nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>.</p>
<p>Cũng nhờ nhãn mà làm được blue-green và canary bằng tay: đổi selector của Service, hoặc cho hai Deployment cùng mang nhãn Service đang chọn. Đó là việc của <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a>.</p>

<h3>5. Namespace: chia khu trong một cụm</h3>
<p>Liên tưởng: một toà nhà (cụm) có nhiều tầng (namespace). Tầng nào cũng có thể có “phòng 301”. Nhưng điện, nước, móng nhà thì chung.</p>
<p>Cụm mới có sẵn bốn namespace:</p>
<table><thead><tr><th>Namespace</th><th>Để làm gì</th></tr></thead><tbody>
<tr><td><code>default</code></td><td>Nơi đối tượng rơi vào khi bạn không nói khu nào.</td></tr>
<tr><td><code>kube-system</code></td><td>Thành phần của chính Kubernetes (ví dụ CoreDNS). Đừng bỏ đồ của bạn vào.</td></tr>
<tr><td><code>kube-public</code></td><td>Dữ liệu công khai của cụm.</td></tr>
<tr><td><code>kube-node-lease</code></td><td>Giữ các đối tượng Lease để node báo “tôi còn sống”.</td></tr>
</tbody></table>
<p>Tiền tố <code>kube-</code> dành cho hệ thống. Namespace không lồng nhau. Mỗi đối tượng thuộc nhiều nhất một namespace; đối tượng cấp cụm (sơ đồ bên dưới) không thuộc namespace nào. Sinh bản nháp bằng kubectl thật (dòng đầu chương trình in là danh sách mọi manifest của bài đã được đọc lại):</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/01-sinh.mjs</code></pre>
<div class="out">=== Manifest của bài (đọc bằng js-yaml) ===
labflow-namespaces.yaml: Namespace/bai-1-4-dev, Namespace/bai-1-4-prod
labflow-pods.yaml: Pod/labflow-api-1, Pod/labflow-web-1, Pod/labflow-worker-1, Pod/labflow-api-1, Pod/labflow-api-2, Pod/labflow-web-1, Pod/go-loi
labflow-services.yaml: Service/labflow-api, Service/labflow-api, Service/labflow-web
labflow-deploy.yaml: Deployment/labflow-api
labflow-rs-bieu-thuc.yaml: ReplicaSet/vi-du-bieu-thuc
labflow-quota.yaml: ResourceQuota/han-muc-dev
labflow-quota-thu.yaml: Pod/thu-1, Pod/thu-2, Pod/thu-3, Pod/thu-4, Pod/thu-5

$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}

$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<p>Để ý Service sinh ra: kubectl tự đặt <code>selector: app: labflow-api</code> theo tên. Pod của bạn mang nhãn khác thì Service đó không tới được ai.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cấp cụm (không thuộc namespace)</span><span class="lz-v">Node, PersistentVolume, StorageClass, ClusterRole, chính đối tượng Namespace</span></div>
  <div class="lz-layer"><span class="lz-k">Trong namespace dev</span><span class="lz-v">Pod, Deployment, Service, ConfigMap, Secret, PVC, ResourceQuota — của dev</span></div>
  <div class="lz-layer"><span class="lz-k">Trong namespace prod</span><span class="lz-v">Cùng loại, được phép cùng tên, là đối tượng khác hẳn</span></div>
</div>
<p>Gọi nhau qua tên: trong cùng namespace, gọi <code>labflow-api</code> là đủ. Sang khu khác phải thêm tên khu: <code>labflow-api.bai-1-4-prod</code>, tên đầy đủ mặc định là <code>labflow-api.bai-1-4-prod.svc.cluster.local</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a>). Control plane cũng tự dán cho mọi namespace nhãn <code>kubernetes.io/metadata.name</code> mang đúng tên nó, để luật khác chọn được namespace theo nhãn.</p>

<h3>6. Tách môi trường: namespace chặn được gì, không chặn được gì</h3>
<table><thead><tr><th>Việc</th><th>Chỉ tạo namespace đã đủ chưa?</th></tr></thead><tbody>
<tr><td>dev và prod đặt trùng tên đối tượng</td><td>Đủ.</td></tr>
<tr><td>Dev không được sửa prod</td><td>Chưa: cần RBAC (phân quyền theo vai, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>). Namespace là <em>chỗ để gắn</em> quyền.</td></tr>
<tr><td>Dev không ăn hết tài nguyên</td><td>Chưa: cần ResourceQuota (hạn mức).</td></tr>
<tr><td>Pod dev không gọi được Pod prod</td><td>Chưa: mặc định mạng mở. Cần NetworkPolicy, và plugin mạng của cụm phải thực thi nó.</td></tr>
<tr><td>Dev không làm sập máy chung</td><td>Không: node dùng chung giữa các namespace.</td></tr>
<tr><td>Thử nâng cấp phiên bản Kubernetes</td><td>Không: cả cụm chung một control plane. Cần cụm riêng.</td></tr>
</tbody></table>
<p><strong>ResourceQuota (hạn mức tài nguyên)</strong> đặt trần cho cả một namespace. <strong>requests (suất đăng ký)</strong> là lượng CPU/bộ nhớ Pod xin giữ chỗ; <code>200m</code> là 0,2 nhân. Đây là trần của khu thử:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc-dev
spec:
  hard:
    pods: "4"
    requests.cpu: 500m
    requests.memory: 512Mi</code></pre>
<p>Theo tài liệu: yêu cầu làm vượt trần bị từ chối với mã <code>403 Forbidden</code>; đã đặt trần CPU hoặc bộ nhớ thì Pod mới phải khai requests hoặc <strong>limits</strong> (mức trần một container được dùng) tương ứng (nếu không có gì điền mặc định hộ); và đặt hay sửa trần không đụng tới đối tượng đã chạy. Mô phỏng nộp năm Pod lần lượt:</p>
<pre><code class="language-bash">node chay/k8s-1-4-label/05-quota.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/policy/resource-quotas/
Chỉ tính số Pod, requests.cpu, requests.memory; lời báo lỗi là của bài.

thu-1: được nhận
      đã dùng: pods 1/4, cpu 200m/500m, memory 128Mi/512Mi
thu-2: được nhận
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-3: 403 TỪ CHỐI — thiếu requests.cpu / requests.memory
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-4: 403 TỪ CHỐI — vượt trần cpu (cpu đang dùng 400m + xin 200m, trần 500m)
      đã dùng: pods 2/4, cpu 400m/500m, memory 256Mi/512Mi
thu-5: được nhận
      đã dùng: pods 3/4, cpu 500m/500m, memory 384Mi/512Mi</div>
<p><code>thu-4</code> bị chặn dù còn chỗ cho thêm Pod: một trần chạm là đủ. <code>thu-5</code> xin ít hơn nên lọt. Sửa <code>requests.cpu</code> trong <code>labflow-quota.yaml</code> thành <code>"1"</code> rồi chạy lại để xem <code>thu-4</code> đổi số phận.</p>
<h4>Ba mức tách</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mức 1</span><span class="lz-t">chỉ nhãn env</span><span class="lz-d">Để lọc và thống kê. Không phải ngăn cách: một lệnh sót selector là chạm cả hai.</span></div>
  <div class="lz-step"><span class="lz-k">Mức 2</span><span class="lz-t">mỗi môi trường một namespace</span><span class="lz-d">Có chỗ gắn quyền, hạn mức, luật mạng. Vẫn chung node và control plane.</span></div>
  <div class="lz-step"><span class="lz-k">Mức 3</span><span class="lz-t">cụm riêng cho prod</span><span class="lz-d">Hỏng hay nâng cấp ở cụm thử không đụng prod. Tốn thêm tiền và công.</span></div>
</div>
<p>Tài liệu cũng nhắc chiều ngược lại: đừng tạo namespace chỉ để tách hai phiên bản của cùng một phần mềm — việc đó của nhãn.</p>
<div class="callout danger"><p><strong>Xoá namespace là xoá mọi thứ trong đó.</strong> <code>kubectl delete namespace …</code> kéo theo Deployment, Service, Secret, PVC (phiếu xin ổ đĩa)… Mất PVC có thể mất luôn dữ liệu, tuỳ chính sách thu hồi của ổ (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>). Việc xoá chạy nền, namespace ở trạng thái <code>Terminating</code> một lúc. Không có nút hoàn tác.</p></div>

<h3>7. Bạn đang ở đâu trong cụm</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server + etcd</div><div class="lz-nsub">Lưu nhãn cùng đối tượng; nhận -l và chỉ trả những cái khớp; chặn theo ResourceQuota ở bước admission (kiểm soát nhận).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controller</div><div class="lz-nsub">ReplicaSet đếm Pod khớp selector; bộ lo EndpointSlice cập nhật danh bạ của Service.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler</div><div class="lz-nsub">Đối chiếu nodeSelector với nhãn trên node.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-proxy (hoặc thành phần thay thế)</div><div class="lz-nsub">Đọc EndpointSlice để chuyển gói tin tới đúng Pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS</div><div class="lz-nsub">Trả lời tên dạng service.namespace.</div></div></div>
</div>

<h3>8. Chạy thử từng bước trên cụm kind của bạn</h3>
<p>Cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, và các tệp YAML ở mục 12. Bài dùng namespace riêng <code>bai-1-4-…</code> để lúc dọn không đụng đồ khác.</p>
<p><strong>Bước 1 — dựng hai khu và bảy Pod:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-namespaces.yaml
kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-pods.yaml
kubectl --context kind-labflow get pods -A -l app=labflow-api --show-labels
kubectl --context kind-labflow -n bai-1-4-prod get pods -L env,tier,version
kubectl --context kind-labflow -n bai-1-4-prod get pods -l 'env!=prod'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> các Pod chuyển dần sang READY 1/1, STATUS Running. Lệnh <code>-A</code> có thêm cột NAMESPACE và ra ba Pod. <code>-L</code> biến mỗi nhãn thành một cột; ô của <code>go-loi</code> để trống. <strong>Đạt khi:</strong> lệnh cuối ra đúng một Pod là <code>go-loi</code>, khớp mô phỏng 03.</p></div>
<p><strong>Bước 2 — Service và danh bạ của nó:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-services.yaml
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-web
kubectl --context kind-labflow -n bai-1-4-prod describe service labflow-web
kubectl --context kind-labflow -n bai-1-4-prod run thu --rm -i --restart=Never --image=busybox:1.36 -- wget -qO- -T 3 http://labflow-api.bai-1-4-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> danh bạ của <code>labflow-api</code> ở prod có <em>hai</em> địa chỉ (annotation giả lập của bài không có tác dụng gì với Kubernetes thật); của <code>labflow-web</code> không có địa chỉ nào; <code>describe</code> cho thấy dòng Selector có <code>front-end</code> và phần Endpoints trống. Lệnh cuối gọi từ prod sang dev và nhận trang chào của nginx — bằng chứng namespace không tự chặn mạng. <strong>Đạt khi:</strong> bạn sửa <code>front-end</code> thành <code>frontend</code>, apply lại, và danh bạ có một địa chỉ. Sau đó trả lại <code>front-end</code> trong tệp: nếu không, <code>04-service.mjs</code> sẽ in khác output trong bài, và câu 3 phần Thực hành không còn gì để sửa.</p></div>
<p><strong>Bước 3 — đổi nhãn một Pod đang chạy:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow -n bai-1-4-prod label pod labflow-api-2 app=tam-cach-ly --overwrite
kubectl --context kind-labflow -n bai-1-4-prod get endpointslices -l kubernetes.io/service-name=labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod vẫn Running, nhưng danh bạ chỉ còn một địa chỉ. <strong>Đạt khi:</strong> bạn giải thích được vì sao Pod không bị tạo lại: nó là Pod trần, không controller nào đếm nó. Với Pod của Deployment thì còn tuỳ nhãn: nếu bạn đổi một nhãn nằm trong selector của ReplicaSet, Pod bị tách khỏi nó và một Pod mới được tạo bù; đổi nhãn ngoài selector thì không. Với <code>labflow-deploy.yaml</code> của bài, selector của ReplicaSet gồm <code>app.kubernetes.io/name</code>, <code>app.kubernetes.io/instance</code> và <code>pod-template-hash</code>, nên đổi <code>app</code> hay <code>app.kubernetes.io/version</code> không làm bù Pod nào.</p></div>
<p><strong>Bước 4 — hạn mức, rồi dọn sạch:</strong></p>
<pre><code class="language-bash">kubectl --context kind-labflow create namespace bai-1-4-quota
kubectl --context kind-labflow -n bai-1-4-quota apply -f chay/k8s-1-4-label/labflow-quota.yaml
kubectl --context kind-labflow -n bai-1-4-quota apply -f chay/k8s-1-4-label/labflow-quota-thu.yaml
kubectl --context kind-labflow -n bai-1-4-quota describe resourcequota han-muc-dev
kubectl --context kind-labflow delete namespace bai-1-4-quota bai-1-4-dev bai-1-4-prod</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba Pod được tạo; <code>thu-3</code> và <code>thu-4</code> báo lỗi Forbidden, lời nhắn nêu hạn mức bị vi phạm; <code>describe</code> in hai cột Used và Hard. <strong>Đạt khi:</strong> Used của <code>requests.cpu</code> là 500m, và sau lệnh cuối <code>get namespaces</code> không còn ba khu đó.</p></div>
<p>Mẹo đỡ gõ <code>-n</code>: <code>kubectl config set-context --current --namespace=bai-1-4-dev</code> đổi namespace mặc định của context (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">bài 1.2</a>). Nhớ đổi lại sau khi xong.</p>

<h3>9. “Nếu… thì sao?”, góc kẻ xấu, và cuongthai.com</h3>
<p><strong>Nếu hai nhóm SWP391 dùng chung một cụm và cùng đặt <code>app: api</code>?</strong> Ở hai namespace khác nhau thì Service không lẫn. Cùng một namespace thì Service của nhóm này chia khách sang Pod nhóm kia, và lỗi sẽ chập chờn rất khó đoán.</p>
<p><strong>Nếu tôi quên <code>-n</code>?</strong> <code>get</code> chỉ nhìn namespace hiện tại nên báo không có gì — nhiều người tưởng ứng dụng đã mất. Thử thêm <code>-A</code>. Còn <code>apply</code> với tệp không ghi namespace thì tạo vào khu hiện tại, có khi là khu sai.</p>
<p><strong>Góc kẻ xấu.</strong> Service tin vào nhãn, không tin vào “ai tạo ra Pod”. Ai được quyền tạo Pod hoặc sửa nhãn trong namespace prod có thể dựng một Pod mang <code>app: labflow-api</code> và nhận một phần request thật, kèm token đăng nhập trong đó. Phòng: hạn chế quyền ghi vào prod bằng RBAC, mọi thay đổi đi qua Git, và định kỳ liệt kê Pod khớp selector xem có kẻ lạ. <strong>Bài học: nhãn là cách phân loại, không phải ổ khoá.</strong></p>
<p><strong>Nhãn bị đổi dưới chân bạn.</strong> Sự cố Reddit ngày 14/03/2023 bạn đã gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">bài 1.3</a>, giờ nhìn bằng con mắt selector: sau khi nâng cụm 1.23 lên 1.24, cấu hình route reflector của Calico (thành phần mạng) vẫn chọn node theo <code>node-role.kubernetes.io/master</code>, trong khi nhãn đó không còn, thay bằng <code>node-role.kubernetes.io/control-plane</code>. Reddit sập nhiều giờ. Cách phòng rút ra: trước khi nâng cấp, tìm trong mọi tệp cấu hình những selector trỏ vào nhãn do hệ thống đặt; sau nâng cấp, kiểm từng selector còn chọn được ai không.</p>
<div class="note-ct"><p><strong>cuongthai.com.</strong> Web đang chạy Docker Compose trên một VPS. Với một máy, không cần Kubernetes để tách môi trường: mỗi môi trường một Compose project (<code>docker compose -p labflow-dev …</code>), tệp biến môi trường riêng, CSDL riêng. Và có một bài học đắt hơn mọi tên gọi: ngày 10/10/2026, chạy test/dev ở máy cá nhân bằng khoá R2 thật làm rác test nằm trên bucket production (dọn tay 98 tệp), và một lượt chạy tự động gửi email thật ra ngoài. Cách sửa là “hộp cát” lưu trữ và email khi không phải production. Namespace <em>không</em> chặn được lỗi này: nếu Secret trong khu dev chứa khoá của prod thì “dev” chỉ là cái tên. Namespace đáng dùng khi bạn đã có cụm và nhiều nhóm hay nhiều môi trường chung nó.</p></div>

<h3>10. 🏢 Ở công ty làm thế nào</h3>
<ul>
<li>Có quy ước nhãn viết thành văn bản (thường theo bộ <code>app.kubernetes.io/…</code>, thêm nhãn đội và chi phí); CI hoặc chính sách admission từ chối đối tượng thiếu nhãn.</li>
<li>Manifest nằm trong Git, review như mã; người review soi selector và <code>namespace</code>. CI hoặc GitOps đưa lên, không <code>kubectl apply</code> tay vào prod.</li>
<li>Production thường ở cụm riêng; dev/staging chia namespace. Dev chỉ có quyền đọc ở prod.</li>
<li>Mỗi namespace của đội có ResourceQuota, và chi phí được theo dõi theo namespace hoặc nhãn đội.</li>
<li>Runbook “gọi Service không được” mở đầu bằng: selector là gì, EndpointSlice có địa chỉ không, Pod mang nhãn gì.</li>
<li>Trước mỗi lần nâng cụm, soát các selector trỏ vào nhãn hệ thống.</li>
</ul>

<h3>11. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher — Label khác annotation thế nào?</strong><br>Trả lời mẫu: Label để nhận diện và chọn bằng selector, giá trị ngắn; annotation để ghi thông tin cho người và công cụ, không chọn được.<br>Đào sâu: Vì sao không nhét mọi thứ vào label? Giá trị tối đa 63 ký tự, ký tự bị giới hạn, và nhãn thừa làm selector khó hiểu.<br>Lỗi hay gặp: Nói hai thứ như nhau.</p>
<p><strong>Intern/Fresher — Service tìm Pod bằng cách nào?</strong><br>Trả lời mẫu: Bằng selector trên nhãn, trong cùng namespace; danh sách địa chỉ nằm ở EndpointSlice.<br>Đào sâu: Vì sao không dùng tên hay IP Pod? Pod bị thay liên tục, tên và IP đổi.<br>Lỗi hay gặp: Nói Service trỏ tới Deployment.</p>
<p><strong>1–2 năm — Gọi Service không được dù Pod Running. Bạn làm gì?</strong><br>Trả lời mẫu: Xem EndpointSlice; trống thì so selector với nhãn Pod, đúng namespace chưa; rồi xem Pod có Ready không, <code>targetPort</code> (cổng container nhận request, khác <code>port</code> là cổng của Service) có đúng không.<br>Đào sâu: Vì sao Running mà vẫn không nhận khách? Running chưa phải Ready.<br>Lỗi hay gặp: Khởi động lại Pod trước khi nhìn danh bạ.</p>
<p><strong>3+ năm — Tách dev/prod bằng namespace hay cụm riêng?</strong><br>Trả lời mẫu: Tuỳ mức cô lập cần có. Namespace rẻ nhưng chung node, control plane, mạng mặc định mở; phải thêm RBAC, quota, NetworkPolicy. Cụm riêng giảm phạm vi ảnh hưởng và cho thử nâng cấp.<br>Đào sâu: Vì sao namespace không phải ranh giới bảo mật đủ mạnh? Đối tượng cấp cụm và nhân máy vẫn dùng chung.<br>Lỗi hay gặp: Trả lời “có namespace là an toàn”.</p>

<h3>12. 📁 Tệp demo — tạo trên máy của bạn</h3>
<p>Bài không có link tải. Tạo thư mục <code>chay/k8s-1-4-label/</code> và các tệp sau, đúng tên (<code>labflow-rs-bieu-thuc.yaml</code> ở mục 3; <code>labflow-services.yaml</code> và <code>labflow-deploy.yaml</code> ở mục 4; <code>labflow-quota.yaml</code> ở mục 6). Các chương trình <code>.mjs</code> cần <code>npm install js-yaml@4</code>; 01 và 02 cần thêm kubectl.</p>
<p><strong>labflow-namespaces.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-1-4-dev
  labels:
    env: dev
---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-1-4-prod
  labels:
    env: prod</code></pre>
<p><strong>labflow-pods.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-api
    tier: backend
    env: dev
    version: "1.0"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-web-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-web
    tier: frontend
    env: dev
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-worker-1
  namespace: bai-1-4-dev
  labels:
    app: labflow-worker
    tier: backend
    env: dev
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-1
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend
    env: prod
    version: "1.0"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-2
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend
    env: prod
    version: "1.1"
    track: canary
  annotations:
    labflow.example/gia-lap-chua-san-sang: "true"
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-web-1
  namespace: bai-1-4-prod
  labels:
    app: labflow-web
    tier: frontend
    env: prod
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: go-loi
  namespace: bai-1-4-prod
  labels:
    app: labflow-debug
spec:
  containers:
    - name: app
      image: nginx:1.27</code></pre>
<p><strong>labflow-quota-thu.yaml</strong></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: thu-1
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-2
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-3
spec:
  containers:
    - name: app
      image: nginx:1.27
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-4
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 200m
          memory: 128Mi
---
apiVersion: v1
kind: Pod
metadata:
  name: thu-5
spec:
  containers:
    - name: app
      image: nginx:1.27
      resources:
        requests:
          cpu: 100m
          memory: 128Mi</code></pre>
<p><strong>chon-loc.mjs</strong> (phần lõi: đọc selector và quyết định khớp)</p>
<pre><code class="language-javascript">// Bộ đánh giá selector THU NHỎ, dùng chung cho 03 và 04.
// Quy tắc: kubernetes.io/docs/concepts/overview/working-with-objects/labels/
import yaml from 'js-yaml';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DIR = dirname(fileURLToPath(import.meta.url));
export const doc = (tep) =&gt; yaml.loadAll(readFileSync(join(DIR, tep), 'utf8'));

// "env in (dev,prod),tier!=frontend,!track" -&gt; danh sách yêu cầu
export function phanTich(chuoi) {
  // tách theo dấu phẩy, nhưng không tách dấu phẩy nằm trong ngoặc
  return chuoi.split(/,(?![^()]*&#92;))/).map((s) =&gt; s.trim()).map((s) =&gt; {
    let m;
    if ((m = s.match(/^(&#92;S+)&#92;s+(in|notin)&#92;s+&#92;(([^)]*)&#92;)$/)))
      return { key: m[1], op: m[2] === 'in' ? 'In' : 'NotIn', values: m[3].split(',').map((v) =&gt; v.trim()) };
    if ((m = s.match(/^([^!=&#92;s]+)&#92;s*!=&#92;s*(&#92;S*)$/))) return { key: m[1], op: 'NotIn', values: [m[2]] };
    if ((m = s.match(/^([^!=&#92;s]+)&#92;s*==?&#92;s*(&#92;S*)$/))) return { key: m[1], op: 'In', values: [m[2]] };
    if ((m = s.match(/^!&#92;s*(&#92;S+)$/))) return { key: m[1], op: 'DoesNotExist' };
    if (/^[^&#92;s()!=]+$/.test(s)) return { key: s, op: 'Exists' };
    throw new Error(&#96;không hiểu yêu cầu: &#36;{s}&#96;);
  });
}

// Dạng trong manifest: matchLabels + matchExpressions
export const tuManifest = (sel) =&gt; [
  ...Object.entries(sel.matchLabels ?? {}).map(([key, v]) =&gt; ({ key, op: 'In', values: [v] })),
  ...(sel.matchExpressions ?? []).map((e) =&gt; ({ key: e.key, op: e.operator, values: e.values })),
];

// Mọi yêu cầu phải đúng (AND). NotIn đúng cả khi đối tượng KHÔNG có khoá đó.
export const khop = (labels = {}, yeuCau) =&gt; yeuCau.every(({ key, op, values }) =&gt; {
  const co = Object.hasOwn(labels, key);
  if (op === 'In') return co &amp;&amp; values.includes(labels[key]);
  if (op === 'NotIn') return !co || !values.includes(labels[key]);
  if (op === 'Exists') return co;
  if (op === 'DoesNotExist') return !co;
  throw new Error(&#96;toán tử lạ: &#36;{op}&#96;);
});</code></pre>
<p><strong>01-sinh.mjs</strong></p>
<pre><code class="language-javascript">// 01 — Đọc lại mọi manifest của bài, rồi cho kubectl THẬT (chỉ client) sinh Namespace và Service.
import { execFileSync } from 'node:child_process';
import { doc, DIR } from './chon-loc.mjs';

console.log('=== Manifest của bài (đọc bằng js-yaml) ===');
for (const f of ['labflow-namespaces.yaml', 'labflow-pods.yaml', 'labflow-services.yaml',
  'labflow-deploy.yaml', 'labflow-rs-bieu-thuc.yaml', 'labflow-quota.yaml', 'labflow-quota-thu.yaml']) {
  const ds = doc(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);
  console.log(&#96;&#36;{f}: &#36;{ds.join(', ')}&#96;);
}

const env = { ...process.env, KUBECONFIG: &#96;&#36;{DIR}/khong-co-kubeconfig&#96; }; // không đọc ~/.kube
for (const a of [
  ['create', 'namespace', 'labflow-dev'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000', '-n', 'labflow-dev'],
]) {
  const day = [...a, '--dry-run=client', '-o', 'yaml'];
  console.log(&#96;&#92;n$ kubectl &#36;{day.join(' ')}&#96;);
  console.log(execFileSync('kubectl', day, { env, encoding: 'utf8' }).trimEnd());
}</code></pre>
<p><strong>02-kubectl-nhan.mjs</strong></p>
<pre><code class="language-javascript">// 02 — Phần A: kubectl THẬT (chỉ client, --local) gắn/sửa/gỡ nhãn trên một Pod trong tệp.
//      Phần B: đối chiếu với luật đặt nhãn trong tài liệu (phần này là mô phỏng).
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import yaml from 'js-yaml';
import { doc, DIR } from './chon-loc.mjs';

const tep = &#96;&#36;{DIR}/.pod-tam.yaml&#96;;
writeFileSync(tep, yaml.dump(doc('labflow-pods.yaml')[1])); // Pod labflow-web-1 (dev)
const env = { ...process.env, KUBECONFIG: &#96;&#36;{DIR}/khong-co-kubeconfig&#96; };

console.log('A. kubectl thật, chỉ client');
const thu = [['owner=nhom-3'], ['env=prod'], ['env=prod', '--overwrite'], ['tier-'],
  ['ghi-chu=ban thu'], ['x=-sai'], [&#96;x=&#36;{'a'.repeat(64)}&#96;], ['_khoa=1'], ['a/b/c=1']];
try {
  for (const [nhan, ...co] of thu) {
    const r = spawnSync('kubectl', ['label', '--local', '-f', tep, nhan, ...co, '-o', 'jsonpath={.metadata.labels}'],
      { env, encoding: 'utf8' });
    const gon = nhan.length &gt; 20 ? &#96;x=aaa…(64 chữ a)&#96; : nhan;
    const loi = r.stderr.trim().replace(&#96;&#36;{'a'.repeat(64)}&#96;, 'aaa…').split(': a valid label')[0];
    console.log(&#96;  $ kubectl label --local -f pod.yaml &#36;{gon}&#36;{co.length ? ' ' + co.join(' ') : ''}&#96;);
    console.log(&#96;    &#36;{r.status === 0 ? 'nhãn sau lệnh: ' + r.stdout : loi}&#96;);
  }
} finally {
  rmSync(tep, { force: true });
}

console.log('&#92;nB. MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/');
const DOAN = /^[A-Za-z0-9]([-_.A-Za-z0-9]*[A-Za-z0-9])?$/;
const TIEN_TO = /^[a-z0-9]([-a-z0-9]*[a-z0-9])?(&#92;.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/;
function kiemKhoa(k) {
  const p = k.split('/');
  if (p.length &gt; 2) return 'sai: chỉ được tối đa một dấu /';
  const ten = p.at(-1);
  if (p.length === 2 &amp;&amp; (p[0].length &gt; 253 || !TIEN_TO.test(p[0]))) return 'sai: tiền tố phải là tên miền DNS (≤ 253)';
  if (ten.length &gt; 63 || !DOAN.test(ten)) return 'sai: phần tên ≤ 63, mở đầu và kết thúc bằng chữ/số';
  return 'hợp lệ';
}
for (const k of ['app', 'app.kubernetes.io/name', '_khoa', 'a/b/c']) console.log(&#96;  khoá &#36;{k.padEnd(24)} &#36;{kiemKhoa(k)}&#96;);</code></pre>
<p><strong>03-chon.mjs</strong></p>
<pre><code class="language-javascript">// 03 — MÔ PHỎNG "kubectl get pods -l &lt;selector&gt;" trên đúng tệp labflow-pods.yaml.
// Tự thử: node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'env,tier!=frontend'
import { doc, phanTich, tuManifest, khop } from './chon-loc.mjs';

const pods = doc('labflow-pods.yaml');
const ten = (p) =&gt; &#96;&#36;{p.metadata.namespace.replace('bai-1-4-', '')}/&#36;{p.metadata.name}&#96;;
function chon(ns, yeuCau) {
  return pods.filter((p) =&gt; (ns === '-A' || p.metadata.namespace === ns) &amp;&amp; khop(p.metadata.labels, yeuCau)).map(ten);
}
const in1 = (nhan, kq) =&gt; console.log(&#96;&#36;{nhan}&#92;n    → &#36;{kq.length} Pod: &#36;{kq.join('  ') || '(không có)'}&#96;);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/&#92;n');
const [ns, sel] = process.argv.slice(2);
if (ns) {
  in1(&#96;-n &#36;{ns} -l '&#36;{sel}'&#96;, chon(ns, phanTich(sel)));
} else {
  const P = 'bai-1-4-prod';
  for (const s of ['app=labflow-api', 'app=labflow-api,version=1.0', 'env!=prod', 'env,env!=prod',
    'tier in (backend,frontend)', 'tier notin (frontend)', 'track', '!track'])
    in1(&#96;-n &#36;{P} -l '&#36;{s}'&#96;, chon(P, phanTich(s)));
  in1(&#96;-A -l 'app=labflow-api'&#96;, chon('-A', phanTich('app=labflow-api')));
  const rs = doc('labflow-rs-bieu-thuc.yaml')[0];
  in1('-A, selector trong labflow-rs-bieu-thuc.yaml (matchLabels + matchExpressions)', chon('-A', tuManifest(rs.spec.selector)));
}</code></pre>
<p><strong>04-service.mjs</strong></p>
<pre><code class="language-javascript">// 04 — MÔ PHỎNG: Service chọn Pod nào, và selector của Deployment có khớp khuôn Pod không.
// Tự thử: sửa labflow-services.yaml rồi chạy lại.
import { doc, tuManifest, khop } from './chon-loc.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
console.log('Bỏ qua: IP, cổng, mạng. "Chưa sẵn sàng" được giả lập bằng một annotation riêng của bài.&#92;n');
const pods = doc('labflow-pods.yaml');
for (const s of doc('labflow-services.yaml')) {
  const { name, namespace } = s.metadata;
  const yc = tuManifest({ matchLabels: s.spec.selector }); // Service: chỉ dạng khoá = giá trị
  const chon = pods.filter((p) =&gt; p.metadata.namespace === namespace &amp;&amp; khop(p.metadata.labels, yc));
  const san = chon.filter((p) =&gt; !p.metadata.annotations?.['labflow.example/gia-lap-chua-san-sang']);
  console.log(&#96;&#36;{namespace}/&#36;{name}  selector &#36;{JSON.stringify(s.spec.selector)}&#96;);
  console.log(&#96;  khớp nhãn: &#36;{chon.map((p) =&gt; p.metadata.name).join(', ') || '(không có)'}&#96;);
  console.log(&#96;  nhận khách: &#36;{san.map((p) =&gt; p.metadata.name).join(', ') || '(KHÔNG AI — gọi Service sẽ không tới được đâu)'}&#96;);
}

console.log('&#92;n--- Deployment: selector phải khớp nhãn trong khuôn Pod ---');
const d = doc('labflow-deploy.yaml')[0];
const nhanKhuon = d.spec.template.metadata.labels;
const kiem = (matchLabels) =&gt; khop(nhanKhuon, tuManifest({ matchLabels })) ? 'khớp' : 'KHÔNG khớp → API server từ chối';
console.log(&#96;tệp gốc: &#36;{kiem(d.spec.selector.matchLabels)}&#96;);
console.log(&#96;thử gõ sai name thành labflow-apl: &#36;{kiem({ ...d.spec.selector.matchLabels, 'app.kubernetes.io/name': 'labflow-apl' })}&#96;);
const them = { ...d.spec.selector.matchLabels, 'app.kubernetes.io/version': '1.0' };
const banMoi = { ...nhanKhuon, 'app.kubernetes.io/version': '1.1' };
console.log(&#96;thử nhét version vào selector, rồi nâng khuôn lên 1.1: &#36;{khop(banMoi, tuManifest({ matchLabels: them })) ? 'khớp' : 'KHÔNG khớp (mà selector không sửa được)'}&#96;);</code></pre>
<p><strong>05-quota.mjs</strong></p>
<pre><code class="language-javascript">// 05 — MÔ PHỎNG ResourceQuota: nộp lần lượt từng Pod trong labflow-quota-thu.yaml.
import { doc } from './chon-loc.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/policy/resource-quotas/');
console.log('Chỉ tính số Pod, requests.cpu, requests.memory; lời báo lỗi là của bài.&#92;n');
const mCpu = (v) =&gt; (String(v).endsWith('m') ? parseInt(v) : Number(v) * 1000);
const Mi = (v) =&gt; (String(v).endsWith('Gi') ? parseInt(v) * 1024 : parseInt(v));
const hard = doc('labflow-quota.yaml')[0].spec.hard;
const tran = { pods: Number(hard.pods), cpu: mCpu(hard['requests.cpu']), mem: Mi(hard['requests.memory']) };
const dung = { pods: 0, cpu: 0, mem: 0 };

for (const p of doc('labflow-quota-thu.yaml')) {
  const reqs = p.spec.containers.map((c) =&gt; c.resources?.requests);
  let loi;
  if (reqs.some((r) =&gt; !r?.cpu || !r?.memory)) loi = 'thiếu requests.cpu / requests.memory';
  else {
    const xin = { pods: 1, cpu: reqs.reduce((a, r) =&gt; a + mCpu(r.cpu), 0), mem: reqs.reduce((a, r) =&gt; a + Mi(r.memory), 0) };
    const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + xin[k] &gt; tran[k]);
    if (vuot.length) loi = &#96;vượt trần &#36;{vuot.join(', ')} (cpu đang dùng &#36;{dung.cpu}m + xin &#36;{xin.cpu}m, trần &#36;{tran.cpu}m)&#96;;
    else for (const k of Object.keys(tran)) dung[k] += xin[k];
  }
  console.log(&#96;&#36;{p.metadata.name}: &#36;{loi ? '403 TỪ CHỐI — ' + loi : 'được nhận'}&#96;);
  console.log(&#96;      đã dùng: pods &#36;{dung.pods}/&#36;{tran.pods}, cpu &#36;{dung.cpu}m/&#36;{tran.cpu}m, memory &#36;{dung.mem}Mi/&#36;{tran.mem}Mi&#96;);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Đoán trước trên giấy: trong <code>bai-1-4-prod</code>, <code>tier notin (backend)</code> chọn Pod nào? Rồi chạy <code>node chay/k8s-1-4-label/03-chon.mjs bai-1-4-prod 'tier notin (backend)'</code> để chấm.</li>
<li>Viết selector chọn đúng các bản API ở prod <em>không phải</em> canary. Kiểm bằng <code>03-chon.mjs</code>.</li>
<li>Sửa <code>front-end</code> trong <code>labflow-services.yaml</code>, chạy <code>04-service.mjs</code>, rồi trả lại như cũ.</li>
<li>Thêm một Pod thứ sáu vào <code>labflow-quota-thu.yaml</code> (tên <code>thu-6</code>, requests nhỏ) và đoán kết quả <code>05-quota.mjs</code> trước khi chạy.</li>
<li>Câu để nghĩ: Service <code>labflow-api</code> trong <code>labflow-services.yaml</code> có chọn được Pod do <code>labflow-deploy.yaml</code> (apply nguyên như tệp, không thêm cờ) tạo ra không? Nếu không, có <em>mấy</em> lý do và sửa thế nào? Gợi ý: so cả <code>metadata.namespace</code> lẫn nhãn.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 ra đúng một Pod <code>prod/labflow-api-1</code>; bước 3 làm <code>labflow-web</code> có người nhận khách là <code>labflow-web-1</code>; bước 5 bạn nêu được đủ <em>hai</em> lý do Service không chọn được Pod nào. Một: <strong>khác namespace</strong> — <code>labflow-deploy.yaml</code> không ghi <code>namespace</code> nên Pod rơi vào namespace hiện tại (thường là <code>default</code>), còn hai Service <code>labflow-api</code> ở <code>bai-1-4-dev</code> và <code>bai-1-4-prod</code>. Hai: Pod của Deployment <strong>không có khoá <code>app</code></strong>. Chỉ sửa selector thôi thì Service vẫn không chọn được Pod nào.</p>
<p><strong>Cách sửa:</strong> apply Deployment với <code>-n bai-1-4-dev</code>, rồi trong <code>labflow-services.yaml</code> đổi selector của Service <em>dev</em> (cái đầu tiên) thành:</p>
<pre><code class="language-yaml">  selector:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev</code></pre>
<p>Nếu có cụm kind, kiểm bằng các lệnh sau (chưa chạy trong bài). Cần thấy: hai Pod của Deployment mang thêm <code>pod-template-hash</code>, và khi cả hai đã Ready thì danh bạ của Service dev có hai địa chỉ. Pod trần <code>labflow-api-1</code>, nếu còn, không được Service này chọn nữa vì không mang hai nhãn mới.</p>
<pre><code class="language-bash">kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-namespaces.yaml
kubectl --context kind-labflow apply -n bai-1-4-dev -f chay/k8s-1-4-label/labflow-deploy.yaml
# sửa selector của Service dev trong tệp trước khi chạy tiếp
kubectl --context kind-labflow apply -f chay/k8s-1-4-label/labflow-services.yaml
kubectl --context kind-labflow -n bai-1-4-dev get pods --show-labels
kubectl --context kind-labflow -n bai-1-4-dev get endpointslices -l kubernetes.io/service-name=labflow-api
# xem xong thì dọn
kubectl --context kind-labflow delete namespace bai-1-4-dev bai-1-4-prod</code></pre>
<p>Xong, trả <code>labflow-services.yaml</code> về như cũ. Đừng dùng <code>04-service.mjs</code> để chấm câu này: mô phỏng đó chỉ đọc Pod trong <code>labflow-pods.yaml</code>, không đọc Pod của Deployment.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">label (nhãn)</span><span class="v">Cặp khoá–giá trị để nhận diện và chọn đối tượng.</span></div>
<div class="kv"><span class="k">selector (bộ chọn)</span><span class="v">Điều kiện trên nhãn; các điều kiện nối bằng VÀ.</span></div>
<div class="kv"><span class="k">annotation (chú thích)</span><span class="v">Ghi chú không dùng để chọn.</span></div>
<div class="kv"><span class="k">namespace (không gian tên)</span><span class="v">Ngăn chứa đối tượng trong một cụm.</span></div>
<div class="kv"><span class="k">EndpointSlice (lát danh bạ điểm đến)</span><span class="v">Danh sách địa chỉ Pod đứng sau một Service.</span></div>
<div class="kv"><span class="k">ResourceQuota (hạn mức tài nguyên)</span><span class="v">Trần số đối tượng và tài nguyên của một namespace.</span></div>
<div class="kv"><span class="k">requests (suất đăng ký)</span><span class="v">Lượng CPU/bộ nhớ Pod xin giữ chỗ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhãn là thứ để chọn theo nhóm; annotation là ghi chú; tên chỉ một đối tượng.</li>
<li>Dấu phẩy trong selector là VÀ; <code>!=</code> và <code>notin</code> chọn cả đối tượng không có khoá đó.</li>
<li>Service chọn sai không báo lỗi: hãy nhìn EndpointSlice.</li>
<li>Selector của Deployment chỉ nên chứa nhãn ổn định, vì không sửa được.</li>
<li>Namespace tách tên và là chỗ gắn quyền, hạn mức, luật mạng; tự nó không chặn mạng hay chia máy.</li>
<li>Tách môi trường thật sự gồm cả khoá, CSDL và cấu hình riêng, không chỉ tên khu riêng.</li>
</ul>
<p>Bài tiếp: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">1.5 — Lab chương 1 và Mốc dự án 1</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" target="_blank" rel="noopener"><span class="lc-ico">🏷️</span><span class="lc-body"><span class="lc-title">Labels and Selectors</span><span class="lc-sub">Luật đặt khoá, giá trị và đủ các toán tử chọn.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/" target="_blank" rel="noopener"><span class="lc-ico">🗂️</span><span class="lc-body"><span class="lc-title">Namespaces</span><span class="lc-sub">Bốn namespace ban đầu, khi nào nên và không nên dùng.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/common-labels/" target="_blank" rel="noopener"><span class="lc-ico">📋</span><span class="lc-body"><span class="lc-title">Recommended Labels</span><span class="lc-sub">Bộ nhãn app.kubernetes.io và ý nghĩa từng khoá.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Đặt trần cho một namespace và điều gì xảy ra khi chạm trần.</span></span></a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener"><span class="lc-ico">🔥</span><span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố, có bài Pi-Day của Reddit.</span></span></a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Rescue a broken manifest handover & Project Milestone 1|||1.5 — 🧪 Lab chương 1: Cứu bộ manifest bàn giao lỗi & Mốc dự án 1",
      slug: "k8s-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa 8 lỗi về Pod, kubectl, YAML, nhãn và namespace, viết hàm phân loại Pod hỏng, kiểm trên cụm kind và đưa đề tài của bạn lên những Pod đầu tiên.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · 🧪 Chapter 1 lab + 🛠 Project milestone 1</span>
<h2>Rescue a half-finished manifest handover, then put your own project into its first Pods</h2>
<p class="lead">You receive a folder with 8 faults covering the four lessons of Chapter 1: Pods, kubectl, YAML manifests, labels and namespaces. You fix it until the grader reports 8/8, write a function that triages broken Pods, check the result on your kind cluster and complete project milestone 1.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logging 13.2 — Kubernetes basics for reading logs</a>: one Compose file is split into several Kubernetes objects; when a Pod breaks you read events and the logs of the right container and the right run. This lab does not teach that again; it makes you do it.</p></div>
<p>The lab reuses four lessons: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">1.1 Pods</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">1.2 kubectl</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">1.3 Manifests</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">1.4 Labels, selectors, namespaces</a>. If you forgot something, reread that lesson and come back. Program output is in Vietnamese; each block is explained in English next to it.</p>

<h3>1. Context — a teammate left midway and you take over</h3>
<p>A made-up scenario: your second week of internship. A teammate moved the Compose file of LabFlow (a lab-room booking app) to Kubernetes and then switched projects. You inherit 2 YAML files, 1 operations script and an unfinished triage function. Your job: make it work, safely, inside the namespace <code>labflow-dev</code> (a separate "area" of the cluster).</p>
<p>Everyday picture: you take over a kitchen shift. The rota puts three people on one spot, the switchboard number rings the wrong room, and one note says "throw away everything that does not belong to the main counter". Following it as written breaks things. Read, fix, then open the doors.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Read the files</span><span class="lz-d">Run the static grader on the starter and see 0/8.</span></div>
<div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Fix manifests and script</span><span class="lz-d">Fix one fault at a time and rerun the grader.</span></div>
<div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Triage broken Pods</span><span class="lz-d">Write a function that picks the next inspection command.</span></div>
<div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Check on kind</span><span class="lz-d">Server dry run, diff, apply, then look at the real result.</span></div>
<div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Milestone 1</span><span class="lz-d">Do it again for your own project topic.</span></div>
</div>

<h3>2. Where you are in the cluster</h3>
<p>When something breaks, ask "which part of the cluster owns this job?" before changing anything. The stack goes from your machine down to the container.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl + kubeconfig</span><span class="lz-v">Your machine. Decides which cluster and namespace a command reaches (fault K8).</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">The order desk. Rejects unknown fields (kubectl asks for strict validation by default) and wrong types (K4, K5), stores valid objects in etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Picks a node for the Pod. Until it can, the Pod stays Pending.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet + container runtime</span><span class="lz-v">On the node. Pulls images, runs init containers, restarts dead containers, sends SIGTERM on deletion (K2, K3, K7).</span></div>
<div class="lz-layer"><span class="lz-k">Control plane watching Services</span><span class="lz-v">Writes the addresses of Pods matching the selector into EndpointSlices; kube-proxy on each node uses that list (K6).</span></div>
</div>
<p>A common misunderstanding: a valid manifest does not mean a working app. The API server accepts a Service with a wrong selector without a word.</p>

<h3>3. The task — numbered requirements</h3>
<ol>
<li><strong>K1.</strong> One main application per Pod: split the API, PostgreSQL and Redis into three Pods.</li>
<li><strong>K2.</strong> The <code>postgres:17</code> container can initialise: it has <code>POSTGRES_PASSWORD</code>. The value is only for your learning cluster, never a real password.</li>
<li><strong>K3.</strong> The log-shipping container that lives as long as the Pod must be a native sidecar (helper container) and must not block the app.</li>
<li><strong>K4.</strong> No misspelled field names remain.</li>
<li><strong>K5.</strong> Every value in <code>env</code> is a string.</li>
<li><strong>K6.</strong> Every Pod and Service states <code>namespace: labflow-dev</code>; the Service selects the API Pod.</li>
<li><strong>K7.</strong> The Node process is process number 1 (PID 1) of its container and shuts down cleanly on SIGTERM (the "please stop" signal).</li>
<li><strong>K8.</strong> Operations script: every write command has <code>--context</code> and <code>-n</code>; no deletion by a negative condition; run <code>--dry-run=server</code> and <code>diff</code> before <code>apply</code>.</li>
<li><strong>Triage.</strong> Fix <code>phan-loai.mjs</code> so it picks the right command for 6 sample Pods.</li>
</ol>

<h3>4. Starter code — copy it and run it</h3>
<p>This part runs without a cluster. You need Node 22.18 or newer and the <code>js-yaml</code> package; on Windows type the commands in Git Bash. Make an empty folder:</p>
<pre><code class="language-bash">mkdir -p lab-1-5/chay/k8s-1-5-lab/{starter,solution,moc-1} lab-1-5/tmp
cd lab-1-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Create the files below with exactly these names, in exactly these places. Short names such as <code>starter/…</code> or <code>01-cham.mjs</code> are relative to <code>chay/k8s-1-5-lab/</code>. The first file is the namespace, which is already correct. Save it as <code>chay/k8s-1-5-lab/starter/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
  labels:
    env: dev</code></pre>
<p>The solution shares this file, so copy it into <code>solution/</code> under the same name (without it <code>01-cham.mjs</code> stops with <code>ENOENT</code>, meaning file not found):</p>
<pre><code class="language-bash">cp chay/k8s-1-5-lab/starter/00-namespace.yaml chay/k8s-1-5-lab/solution/00-namespace.yaml</code></pre>
<p><code>starter/10-labflow.yaml</code> (faulty — run the grader before fixing anything):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    tier: backend
spec:
  initContainers:
    - name: log-forwarder
      image: busybox:1.36
      command: ["sh", "-c", "tail -n +1 -F /var/log/app/app.log"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
          readOnly: true
  containers:
    - name: api
      image: node:22-alpine
      imagePullpolicy: IfNotPresent
      command: ["sh", "-c", "npm start"]
      env:
        - name: PORT
          value: 3000
      ports:
        - name: http
          containerPort: 3000
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
    - name: postgres
      image: postgres:17
    - name: redis
      image: redis:7
  volumes:
    - name: logs
      emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
    tier: back-end
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>starter/van-hanh.sh</code> (the operations script):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

kubectl delete pods -l 'env!=prod'
kubectl apply -f 00-namespace.yaml
kubectl apply -f 10-labflow.yaml</code></pre>
<div class="callout danger"><p><strong>Do not run this script.</strong> Its first command deletes every Pod without the label <code>env=prod</code> in the current context's namespace, including Pods that simply have no <code>env</code> label. Only read and fix it.</p></div>
<p>The grader <code>01-cham.mjs</code> only reads files. It is not Kubernetes: its list of field names is shortened and it guesses "runs forever" from the word <code>tail</code>. The real referee is the API server in section 6.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const read = (f) =&gt; fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8');
const docs = ['00-namespace.yaml', '10-labflow.yaml'].flatMap((f) =&gt; yaml.loadAll(read(f)));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');
const services = docs.filter((d) =&gt; d.kind === 'Service');
const all = (p) =&gt; [...(p.spec.initContainers ?? []), ...p.spec.containers];
const containers = pods.flatMap(all);
const family = (image) =&gt; image.split(':')[0];

// A SHORT list of Container fields, enough for this lab (the API has more)
const KNOWN = new Set(['name', 'image', 'imagePullPolicy', 'command', 'args', 'env', 'ports',
  'volumeMounts', 'restartPolicy', 'resources', 'workingDir']);

const checks = [
  ['K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)',
    pods.filter((p) =&gt; p.spec.containers.length &gt; 1).map((p) =&gt; &#96;&#36;{p.metadata.name} có &#36;{p.spec.containers.length} container chính&#96;)],
  ['K2 Postgres có POSTGRES_PASSWORD',
    containers.filter((c) =&gt; family(c.image) === 'postgres' &amp;&amp; !c.env?.some((e) =&gt; e.name === 'POSTGRES_PASSWORD'))
      .map((c) =&gt; &#96;&#36;{c.name} thiếu POSTGRES_PASSWORD&#96;)],
  ['K3 container chạy mãi trong initContainers phải là sidecar',
    pods.flatMap((p) =&gt; p.spec.initContainers ?? [])
      .filter((c) =&gt; JSON.stringify(c.command ?? []).includes('tail') &amp;&amp; c.restartPolicy !== 'Always')
      .map((c) =&gt; &#96;&#36;{c.name} thiếu restartPolicy: Always&#96;)],
  ['K4 không có tên trường lạ trong container',
    containers.flatMap((c) =&gt; Object.keys(c).filter((k) =&gt; !KNOWN.has(k)).map((k) =&gt; &#96;&#36;{c.name}: trường lạ "&#36;{k}"&#96;))],
  ['K5 giá trị env phải là chuỗi',
    containers.flatMap((c) =&gt; (c.env ?? []).filter((e) =&gt; 'value' in e &amp;&amp; typeof e.value !== 'string')
      .map((e) =&gt; &#96;&#36;{c.name}.&#36;{e.name} đang là &#36;{typeof e.value}&#96;))],
  ['K6 mọi đối tượng ghi namespace, Service chọn trúng Pod',
    [...pods, ...services].filter((o) =&gt; o.metadata.namespace !== 'labflow-dev')
      .map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name} không ghi namespace labflow-dev&#96;)
      .concat(services.filter((s) =&gt; !pods.some((p) =&gt; p.metadata.namespace === s.metadata.namespace
        &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.metadata.labels?.[k] === v)))
        .map((s) =&gt; &#96;Service/&#36;{s.metadata.name} chọn được 0 Pod&#96;))],
  ['K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)',
    containers.filter((c) =&gt; family(c.image) === 'node' &amp;&amp; c.command?.[0] !== 'node')
      .map((c) =&gt; &#96;&#36;{c.name} khởi động bằng &#36;{JSON.stringify(c.command)}&#96;)],
];

const lines = read('van-hanh.sh').split('&#92;n').filter((l) =&gt; l.startsWith('kubectl'));
const writes = lines.filter((l) =&gt; /&#92;s(apply|delete|diff)&#92;s/.test(l));
const firstReal = lines.findIndex((l) =&gt; / apply -f 10-labflow/.test(l) &amp;&amp; !l.includes('--dry-run'));
const before = lines.slice(0, Math.max(firstReal, 0));
const k8 = [];
for (const l of writes) if (!l.includes('--context ') || !/&#92;s-n&#92;s/.test(l)) k8.push(&#96;thiếu --context/-n: &#36;{l}&#96;);
for (const l of lines) if (/ delete /.test(l) &amp;&amp; /!=|notin/.test(l)) k8.push('xoá bằng điều kiện phủ định');
if (!before.some((l) =&gt; l.includes('--dry-run=server'))) k8.push('chưa dry-run=server trước khi apply');
if (!before.some((l) =&gt; / diff /.test(l))) k8.push('chưa diff trước khi apply');
checks.push(['K8 script vận hành an toàn', k8]);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4');
console.log(&#96;Thư mục chấm: &#36;{dir}&#96;);
let pass = 0;
for (const [title, errors] of checks) {
  if (errors.length === 0) pass++;
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'}  &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;        - &#36;{e}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{checks.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/01-cham.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4
Thư mục chấm: chay/k8s-1-5-lab/starter
FAIL  K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)
        - labflow-api có 3 container chính
FAIL  K2 Postgres có POSTGRES_PASSWORD
        - postgres thiếu POSTGRES_PASSWORD
FAIL  K3 container chạy mãi trong initContainers phải là sidecar
        - log-forwarder thiếu restartPolicy: Always
FAIL  K4 không có tên trường lạ trong container
        - api: trường lạ "imagePullpolicy"
FAIL  K5 giá trị env phải là chuỗi
        - api.PORT đang là number
FAIL  K6 mọi đối tượng ghi namespace, Service chọn trúng Pod
        - Pod/labflow-api không ghi namespace labflow-dev
        - Service/labflow-api không ghi namespace labflow-dev
        - Service/labflow-api chọn được 0 Pod
FAIL  K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)
        - api khởi động bằng ["sh","-c","npm start"]
FAIL  K8 script vận hành an toàn
        - thiếu --context/-n: kubectl delete pods -l 'env!=prod'
        - thiếu --context/-n: kubectl apply -f 00-namespace.yaml
        - thiếu --context/-n: kubectl apply -f 10-labflow.yaml
        - xoá bằng điều kiện phủ định
        - chưa dry-run=server trước khi apply
        - chưa diff trước khi apply
Kết quả: 0/8 kiểm tra đạt</div>
<p>Reading it: all eight checks fail, and each indented line names the object and the reason. To see the <em>consequences</em>, run the simulator <code>02-mo-phong.mjs</code>. It keeps two rules: an ordinary init container (one that runs before the app) must exit successfully before the next step starts; a Service only selects Pods in its namespace that carry every label pair of its selector. It assumes you got past validation so the Pod exists.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/10-labflow.yaml&#96;, 'utf8'));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors');
console.log('Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.');
for (const p of pods) {
  console.log(&#96;&#92;nPod &#36;{p.metadata.name} (namespace: &#36;{p.metadata.namespace ?? 'theo context lúc apply'})&#96;);
  let blocked = false;
  for (const c of p.spec.initContainers ?? []) {
    const forever = JSON.stringify(c.command ?? []).includes('tail');
    if (c.restartPolicy === 'Always') console.log(&#96;  init &#36;{c.name}: sidecar, đã khởi động → đi tiếp&#96;);
    else if (forever) { console.log(&#96;  init &#36;{c.name}: chờ nó thoát mã 0 … nó không bao giờ thoát → KẸT&#96;); blocked = true; break; }
    else console.log(&#96;  init &#36;{c.name}: chạy xong → đi tiếp&#96;);
  }
  console.log(&#96;  container chính: &#36;{blocked ? 'CHƯA được khởi động' : p.spec.containers.map((c) =&gt; c.name).join(', ')}&#96;);
}
for (const s of docs.filter((d) =&gt; d.kind === 'Service')) {
  console.log(&#96;&#92;nService &#36;{s.metadata.name} chọn &#36;{JSON.stringify(s.spec.selector)}&#96;);
  let n = 0;
  for (const p of pods) {
    const wrong = Object.entries(s.spec.selector).filter(([k, v]) =&gt; p.metadata.labels?.[k] !== v);
    const sameNs = p.metadata.namespace === s.metadata.namespace;
    if (!wrong.length &amp;&amp; sameNs) n++;
    const why = wrong.map(([k, v]) =&gt; &#96;&#36;{k}: cần "&#36;{v}", Pod có "&#36;{p.metadata.labels?.[k] ?? '(không có)'}"&#96;);
    console.log(&#96;  &#36;{p.metadata.name}: &#36;{!wrong.length &amp;&amp; sameNs ? 'KHỚP' : 'loại — ' + why.join('; ')}&#96;);
  }
  console.log(&#96;  Số Pod được chọn: &#36;{n}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/02-mo-phong.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors
Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.

Pod labflow-api (namespace: theo context lúc apply)
  init log-forwarder: chờ nó thoát mã 0 … nó không bao giờ thoát → KẸT
  container chính: CHƯA được khởi động

Service labflow-api chọn {"app":"labflow-api","tier":"back-end"}
  labflow-api: loại — tier: cần "back-end", Pod có "backend"
  Số Pod được chọn: 0</div>
<p>Two visible facts. The app never starts because it is waiting for a log shipper to "finish". The Service selects 0 Pods because of one hyphen.</p>

<h3>5. Coding part: which command should inspect this Pod?</h3>
<p>At work you often get a whole list of Pods and must choose which one first, with which command. The data below is a <strong>hand-written sample</strong> shaped like a trimmed <code>kubectl get pods -o json</code>; it is not output from any cluster. Save it as <code>chay/k8s-1-5-lab/anh-chup-pods.json</code>:</p>
<pre><code class="language-json">{ "items": [
  { "metadata": { "name": "api" }, "status": { "phase": "Running",
    "initContainerStatuses": [{ "name": "log-forwarder", "ready": true, "state": { "running": {} } }],
    "containerStatuses": [{ "name": "api", "ready": true, "restartCount": 0, "state": { "running": {} } }] } },
  { "metadata": { "name": "worker" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "worker", "ready": false, "restartCount": 4, "state": { "waiting": { "reason": "CrashLoopBackOff" } } }] } },
  { "metadata": { "name": "web" }, "status": { "phase": "Pending",
    "containerStatuses": [{ "name": "web", "ready": false, "restartCount": 0, "state": { "waiting": { "reason": "ImagePullBackOff" } } }] } },
  { "metadata": { "name": "report" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "False", "reason": "Unschedulable" }] } },
  { "metadata": { "name": "importer" }, "status": { "phase": "Pending",
    "initContainerStatuses": [{ "name": "wait-db", "ready": false, "state": { "running": {} } }],
    "containerStatuses": [{ "name": "importer", "ready": false, "restartCount": 0, "state": { "waiting": { "reason": "PodInitializing" } } }] } },
  { "metadata": { "name": "migrate" }, "status": { "phase": "Succeeded",
    "containerStatuses": [{ "name": "migrate", "ready": false, "restartCount": 0, "state": { "terminated": { "reason": "Completed", "exitCode": 0 } } }] } }
] }</code></pre>
<p>The starter function <code>starter/phan-loai.mjs</code> only looks at <code>phase</code> (the Pod's overall state):</p>
<pre><code class="language-javascript">// Return the NEXT command to type for one Pod, or 'ok'
export function nextStep(pod) {
  const name = pod.metadata.name;
  if (pod.status.phase !== 'Running') return &#96;describe pod &#36;{name}&#96;;
  return 'ok';
}</code></pre>
<p>The grader <code>04-cham-phan-loai.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const { nextStep } = await import(pathToFileURL(path.resolve(dir, 'phan-loai.mjs')));
const { items } = JSON.parse(fs.readFileSync('chay/k8s-1-5-lab/anh-chup-pods.json', 'utf8'));
const expected = {
  api: 'ok',
  worker: 'logs worker -c worker --previous',
  web: 'describe pod web',
  report: 'describe pod report',
  importer: 'logs importer -c wait-db',
  migrate: 'ok',
};
console.log('MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl');
console.log(&#96;Chấm: &#36;{dir}/phan-loai.mjs&#96;);
let pass = 0;
for (const pod of items) {
  const name = pod.metadata.name;
  const got = nextStep(pod);
  const ok = got === expected[name];
  if (ok) pass++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name.padEnd(9)} phase=&#36;{pod.status.phase.padEnd(10)} bạn chọn: &#36;{got}&#36;{ok ? '' : &#96;   (nên: &#36;{expected[name]})&#96;}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{items.length} Pod đúng&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/04-cham-phan-loai.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl
Chấm: chay/k8s-1-5-lab/starter/phan-loai.mjs
PASS  api       phase=Running    bạn chọn: ok
FAIL  worker    phase=Running    bạn chọn: ok   (nên: logs worker -c worker --previous)
PASS  web       phase=Pending    bạn chọn: describe pod web
PASS  report    phase=Pending    bạn chọn: describe pod report
FAIL  importer  phase=Pending    bạn chọn: describe pod importer   (nên: logs importer -c wait-db)
FAIL  migrate   phase=Succeeded  bạn chọn: describe pod migrate   (nên: ok)
Kết quả: 3/6 Pod đúng</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — filtering broken Pods by "phase is not Running".</strong> Pod <code>worker</code> is in CrashLoopBackOff (it dies, is restarted, and waits longer each time) yet its phase is Running, so it slips through. Meanwhile <code>migrate</code> finished successfully (Succeeded) and is reported as broken. Avoid it: look at each container's waiting reason and <code>ready</code> flag.</p></div>
<p>The decision tree your function needs:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Succeeded?</div><div class="lz-nsub">The work is done. Return ok.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff?</div><div class="lz-nsub">The app ran and died: read the previous run's log (--previous) of the right container. Search init containers and sidecars too.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stuck in init?</div><div class="lz-nsub">Read that init container's log with -c.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Anything else unhealthy</div><div class="lz-nsub">No node yet or no image yet: nothing has run, so there are no logs. describe shows the events.</div></div></div>
</div>
<p><strong>An init container can be in CrashLoopBackOff too</strong>, sidecars included. Their state is in <code>initContainerStatuses</code>, not in <code>containerStatuses</code>, so the function must join both lists before searching. The command has the same shape: <code>logs &lt;pod&gt; -c &lt;init&gt; --previous</code>. For example, if the lab's <code>log-forwarder</code> sidecar keeps dying and restarting:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev logs labflow-api -c log-forwarder --previous</code></pre>

<h3>6. Check on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> with context <code>kind-labflow</code>. Edit a copy: <code>cp -r chay/k8s-1-5-lab/starter chay/k8s-1-5-lab/myfix</code>. Once the grader reports 8/8, run these one at a time (do not paste the block) from inside <code>myfix</code>:</p>
<pre><code class="language-bash">cd chay/k8s-1-5-lab/myfix
kubectl config current-context
kubectl --context kind-labflow -n labflow-dev apply -f 00-namespace.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml --dry-run=server
kubectl --context kind-labflow -n labflow-dev diff -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev get pods --show-labels
kubectl --context kind-labflow -n labflow-dev get endpointslices -l kubernetes.io/service-name=labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the server dry run reports no field errors; <code>diff</code> prints the objects about to be created; after the images are pulled, three Pods with STATUS Running, <code>labflow-api</code> READY 2/2 (app + sidecar), the other two 1/1; the EndpointSlice of <code>labflow-api</code> holds exactly one address, port 3000. <strong>Done when</strong> all four are true and RESTARTS does not grow after a few minutes.</p></div>
<p>Now talk to the app through port-forward (a tunnel from a port on your machine into the Pod). First window:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev port-forward pod/labflow-api 19900:3000</code></pre>
<p>Second window:</p>
<pre><code class="language-bash">curl -i http://127.0.0.1:19900/healthz
kubectl --context kind-labflow -n labflow-dev logs labflow-api -c log-forwarder
kubectl --context kind-labflow -n labflow-dev describe pod labflow-api
kubectl --context kind-labflow -n labflow-dev delete pod labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> curl returns status 200 and the word ok; the sidecar log contains the GET /healthz request; the Events part of describe (if not yet expired) shows Scheduled, Pulled, Created, Started; after delete the Pod is gone and is <em>not</em> recreated. <strong>Done when</strong> you can explain why nobody recreated it: it is a bare Pod with no Deployment keeping a replica count (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>).</p></div>
<p>What if you already created a faulty Pod, then fixed the file and ran <code>apply</code> again? Most fields in a Pod's <code>spec</code> cannot change after creation (the container image is one exception). The API server rejects the update. Delete the Pod and apply again. Labels under <code>metadata</code> can be changed.</p>
<p>What if the <code>labflow-postgres</code> Pod is deleted? Its data goes with it, because there is no durable disk yet. Keep nothing valuable there; <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a> handles it.</p>

<h3>7. 💡 Three levels of hints</h3>
<p>Try for at least 20 minutes first. After each level, try again before reading the next.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>If you wanted 3 copies of the API, would you want 3 PostgreSQL servers?</li>
<li>An init container is designed to "finish, then it is the app's turn". When does shipping logs finish?</li>
<li>Put the selector strings next to the label strings and compare character by character.</li>
<li>For the script: if the context pointed at production, which line would do damage?</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>Revisit native sidecars in lesson 1.1: one field inside the init container.</li>
<li>Field names are case-sensitive. On a cluster, <code>kubectl explain pod.spec.containers</code> lists the correct ones.</li>
<li>Generate a clean Service skeleton with kubectl and compare its selector with your labels:</li>
</ul>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
for (const args of [
  ['create', 'namespace', 'labflow-dev', '--dry-run=client', '-o', 'yaml'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000', '-n', 'labflow-dev', '--dry-run=client', '-o', 'yaml'],
]) {
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/03-sinh-kubectl.mjs</code></pre>
<div class="out">$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}
$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<p>Notice: <code>kubectl create service</code> sets the selector to <code>app: labflow-api</code> from the Service name. If your Pods use other labels, the generated file is still valid but selects 0 Pods.</p>
<h4>Level 3 — nearly the answer</h4>
<ul>
<li>Sidecar: add <code>restartPolicy: Always</code>; in the shell, trap TERM so it exits at once instead of waiting out the grace period.</li>
<li>Node: <code>command: ["node", "-e"]</code>, app code in <code>args</code>, register <code>process.on('SIGTERM', …)</code>.</li>
<li><code>kubectl diff</code> exits with code 1 when <em>there are differences</em>. Under <code>set -e</code> the script would stop for no reason; write <code>… diff … || [ $? -eq 1 ]</code>.</li>
<li>Triage: look for a container with <code>state.waiting.reason</code> before looking at <code>phase</code>, in both <code>initContainerStatuses</code> and <code>containerStatuses</code>.</li>
</ul>

<h3>8. 📊 Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Evidence for full marks</th></tr></thead><tbody>
<tr><td>Split Pods, Postgres initialises (K1, K2)</td><td>1.5</td><td>Grader PASS; three Pods Running on kind</td></tr>
<tr><td>Correct sidecar (K3)</td><td>1.0</td><td>READY 2/2; sidecar log shows requests</td></tr>
<tr><td>Valid manifest (K4, K5)</td><td>1.0</td><td>Server dry run reports no errors</td></tr>
<tr><td>Labels, selector, namespace (K6)</td><td>1.5</td><td>EndpointSlice holds the API Pod's address</td></tr>
<tr><td>PID 1 and clean shutdown (K7)</td><td>1.0</td><td>PASS and you can explain where SIGTERM goes</td></tr>
<tr><td>Safe script (K8)</td><td>1.0</td><td>PASS; <code>bash -n van-hanh.sh</code> reports no syntax error</td></tr>
<tr><td>Triage function</td><td>1.0</td><td>6/6 Pods correct</td></tr>
<tr><td>Project milestone 1</td><td>2.0</td><td>Static check passes + Pods running on kind, or a clear note that you have no cluster yet</td></tr>
</tbody></table>

<h3>9. Attacker's view, a real incident, and cuongthai.com</h3>
<p><strong>A label is not an identity card.</strong> Anyone allowed to create Pods in <code>labflow-dev</code> can set <code>app: labflow-api</code> and <code>tier: backend</code>; the Service will treat that stranger as a backend. Defence: limit who may create Pods (RBAC, role-based access control, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>) and do not share a namespace with people you cannot trust.</p>
<p><strong>A password written in YAML</strong>, as in this lab, stays in Git forever. It is acceptable only because it is a dummy string for a kind cluster. <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Lesson 4.2</a> teaches Secrets, and why a Secret is not encryption either.</p>
<p><strong>A real incident with the same mechanism.</strong> Reddit, 14 March 2023 ("Pi-Day"): after upgrading a cluster from 1.23 to 1.24 the service was down for hours. The route reflector configuration of Calico (a networking component) selected nodes by the label <code>node-role.kubernetes.io/master</code>, which no longer exists in 1.24. Again "a selector that matches nobody". Lesson: inventory the labels your system depends on before changing them. The write-up is listed in the k8s.af catalogue.</p>
<div class="note-ct"><p><strong>Compared with cuongthai.com.</strong> On 18 August 2026 the backend image was built with the wrong Dockerfile: green build, green swap, then the backend restarted forever and the API returned 502 for about seven minutes. On Kubernetes a bare Pod would just CrashLoopBackOff the same way; <code>logs --previous</code> shows the reason sooner but does not prevent the outage. With one VPS + Compose the equivalents of this lab are: <code>docker compose config</code> to check the file, <code>docker compose ps</code> and <code>logs</code> to inspect, an image check before pushing and a smoke test after deploying. That is still enough while one machine can carry the load. Kubernetes is worth considering when you need several machines, several replicas and several people deploying.</p></div>

<h3>10. 🛠 Project milestone 1 — the first Pods of your topic</h3>
<p>Take the topic you fixed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">milestone 0</a>. Deliver into your repository:</p>
<ol>
<li><code>pods.yaml</code>: one Namespace <code>&lt;topic&gt;-dev</code> and one Pod per long-running service.</li>
<li>Each Pod has the four recommended labels: <code>app.kubernetes.io/name</code>, <code>instance</code>, <code>part-of</code>, <code>component</code>.</li>
<li>Pinned image tags, string env values. Without a real app image yet, use <code>nginx:1.27</code> as a placeholder and say so in the README.</li>
<li><code>docs/mile-1.md</code>: three label queries you will use daily, and one paragraph on what a bare Pod cannot do.</li>
</ol>
<p>A Pod name (<code>metadata.name</code>) must match the service name in your milestone 0 blueprint <strong>character for character</strong>. The checker looks for exactly that name: call a Pod <code>postgres</code> while the blueprint says <code>shop-postgres</code> and you get <code>FAIL  shop-postgres: chưa có Pod</code> (no such Pod). If you renamed services in milestone 0, follow the names in your file.</p>
<table><thead><tr><th>Topic</th><th>Pods in this milestone</th><th>Left for later chapters</th></tr></thead><tbody>
<tr><td>LabFlow</td><td><code>labflow-web</code>, <code>labflow-api</code>, <code>labflow-worker</code>, <code>labflow-postgres</code>, <code>labflow-redis</code></td><td>replicas (2), Service (3), durable disk (5)</td></tr>
<tr><td>Clinic / court booking</td><td><code>booking-web</code>, <code>booking-api</code>, <code>booking-postgres</code>, <code>booking-redis</code></td><td>reminder-cron (2.4)</td></tr>
<tr><td>ShopFlow</td><td><code>shop-web</code>, <code>shop-api</code>, <code>order-worker</code>, <code>shop-postgres</code>, <code>shop-redis</code></td><td>autoscaling (6)</td></tr>
<tr><td>Mini LMS</td><td><code>lms-web</code>, <code>lms-api</code>, <code>grader-worker</code>, <code>lms-postgres</code>, <code>lms-redis</code></td><td>resource limits (6)</td></tr>
<tr><td>IoT</td><td><code>iot-dashboard</code>, <code>ingest-api</code>, <code>alert-worker</code>, <code>iot-postgres</code>, <code>iot-redis</code></td><td>in-cluster networking (3, 8)</td></tr>
<tr><td>Your own</td><td>at least 1 API, 1 web or worker, 1 database, 1 cache</td><td>note it in your README</td></tr>
</tbody></table>
<p>A minimal example uses the sample topic ShuttleBook (badminton court booking) from milestone 0. File <code>chay/k8s-1-5-lab/moc-1/blueprint.yaml</code>:</p>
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
<p>File <code>moc-1/pods.yaml</code> (the <code>nginx:1.27</code> image of web and api is only a placeholder):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-dev
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-web
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: frontend
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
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
        - containerPort: 80
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-redis
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: cache
spec:
  containers:
    - name: redis
      image: redis:7
      ports:
        - containerPort: 6379</code></pre>
<p>The checker <code>06-moc1.mjs</code> is the runnable version for learners without a cluster:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/moc-1';
const blueprint = yaml.load(fs.readFileSync(&#96;&#36;{dir}/blueprint.yaml&#96;, 'utf8'));
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/pods.yaml&#96;, 'utf8'));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');
const namespaces = docs.filter((d) =&gt; d.kind === 'Namespace').map((d) =&gt; d.metadata.name);
const project = blueprint.project.name;
let errors = 0;
const fail = (m) =&gt; { errors++; console.log(&#96;FAIL  &#36;{m}&#96;); };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 1');
for (const s of blueprint.services) {
  if (s.plannedK8sKind === 'CronJob') { console.log(&#96;HOÃN  &#36;{s.name}: CronJob, làm ở bài 2.4&#96;); continue; }
  const p = pods.find((x) =&gt; x.metadata.name === s.name);
  if (!p) { fail(&#96;&#36;{s.name}: chưa có Pod&#96;); continue; }
  const l = p.metadata.labels ?? {};
  const before = errors;
  for (const k of ['name', 'instance', 'part-of', 'component'])
    if (!l[&#96;app.kubernetes.io/&#36;{k}&#96;]) fail(&#96;&#36;{s.name}: thiếu nhãn app.kubernetes.io/&#36;{k}&#96;);
  if (l['app.kubernetes.io/part-of'] !== project) fail(&#96;&#36;{s.name}: part-of phải là &#36;{project}&#96;);
  if (!namespaces.includes(p.metadata.namespace)) fail(&#96;&#36;{s.name}: namespace chưa được khai báo trong tệp&#96;);
  for (const c of p.spec.containers) {
    if (!/:[&#92;w.-]+$/.test(c.image) || c.image.endsWith(':latest')) fail(&#96;&#36;{s.name}: ảnh &#36;{c.image} chưa ghim tag&#96;);
    for (const e of c.env ?? []) if ('value' in e &amp;&amp; typeof e.value !== 'string') fail(&#96;&#36;{s.name}: env &#36;{e.name} không phải chuỗi&#96;);
  }
  if (errors === before) console.log(&#96;PASS  &#36;{s.name}: &#36;{p.spec.containers[0].image} trong &#36;{p.metadata.namespace}&#96;);
}
const pick = (key, value) =&gt; pods.filter((p) =&gt; p.metadata.labels?.[key] === value).map((p) =&gt; p.metadata.name).join(', ');
console.log(&#96;-l app.kubernetes.io/part-of=&#36;{project}  → &#36;{pick('app.kubernetes.io/part-of', project)}&#96;);
console.log(&#96;-l app.kubernetes.io/component=database → &#36;{pick('app.kubernetes.io/component', 'database')}&#96;);
console.log(errors ? &#96;Mốc 1 CHƯA đạt: &#36;{errors} lỗi&#96; : 'Mốc 1 ĐẠT phần kiểm tĩnh');</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/06-moc1.mjs chay/k8s-1-5-lab/moc-1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 1
PASS  shuttle-web: nginx:1.27 trong shuttlebook-dev
PASS  shuttle-api: nginx:1.27 trong shuttlebook-dev
HOÃN  shuttle-reminder: CronJob, làm ở bài 2.4
PASS  shuttle-postgres: postgres:17 trong shuttlebook-dev
PASS  shuttle-redis: redis:7 trong shuttlebook-dev
-l app.kubernetes.io/part-of=shuttlebook  → shuttle-web, shuttle-api, shuttle-postgres, shuttle-redis
-l app.kubernetes.io/component=database → shuttle-postgres
Mốc 1 ĐẠT phần kiểm tĩnh</div>
<p>It passes four services, postpones the CronJob and shows which Pods two label queries pick. On your kind cluster, go back to the <code>lab-1-5</code> folder, apply your file and try the same filters:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n shuttlebook-dev apply -f chay/k8s-1-5-lab/moc-1/pods.yaml
kubectl --context kind-labflow -n shuttlebook-dev get pods -l app.kubernetes.io/part-of=shuttlebook
kubectl --context kind-labflow -n shuttlebook-dev get pods -l app.kubernetes.io/component=database</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> with the ShuttleBook example, the first filter lists four Pods, the second only the postgres Pod. <strong>Done when</strong> the static checker passes on your folder and the cluster list matches the list the checker prints.</p></div>
<h4>Run the checker on your own topic</h4>
<p>Milestone 0 saves the blueprint as <code>docs/milestone-0-blueprint.yaml</code>, but the checker reads two files named <code>blueprint.yaml</code> and <code>pods.yaml</code> from one folder. So bring them together:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the blueprint</span><span class="lz-d">docs/milestone-0-blueprint.yaml to &lt;your-folder&gt;/blueprint.yaml.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Put pods.yaml next to it</span><span class="lz-d">&lt;your-folder&gt;/pods.yaml.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the checker</span><span class="lz-d">node chay/k8s-1-5-lab/06-moc1.mjs &lt;your-folder&gt;</span></div></div>
<p>Stay in the <code>lab-1-5</code> folder. The example below uses <code>my-milestone-1</code> as <code>&lt;your-folder&gt;</code> and assumes <code>pods.yaml</code> sits at the root of your repository. Change <code>REPO</code> to your repository path:</p>
<pre><code class="language-bash">REPO="$HOME/code/my-project"
MY_DIR="my-milestone-1"
mkdir -p "$MY_DIR"
cp "$REPO/docs/milestone-0-blueprint.yaml" "$MY_DIR/blueprint.yaml"
cp "$REPO/pods.yaml" "$MY_DIR/pods.yaml"
node chay/k8s-1-5-lab/06-moc1.mjs "$MY_DIR"</code></pre>
<p>The checker takes the topic name from <code>project.name</code> in the blueprint. A service planned as a CronJob must say exactly <code>plannedK8sKind: CronJob</code> to be postponed.</p>
<p>On the cluster, the <code>kubectl</code> commands above <strong>need <code>shuttlebook</code> replaced with your topic name</strong> (exactly <code>project.name</code>), in both the namespace and the <code>part-of</code> label, and must point at your file. Type these in the same terminal window after editing the first line:</p>
<pre><code class="language-bash">TOPIC="shuttlebook"
kubectl --context kind-labflow -n "$TOPIC-dev" apply -f "$MY_DIR/pods.yaml"
kubectl --context kind-labflow -n "$TOPIC-dev" get pods -l "app.kubernetes.io/part-of=$TOPIC"
kubectl --context kind-labflow -n "$TOPIC-dev" get pods -l app.kubernetes.io/component=database</code></pre>
<div class="callout warn"><p><strong>Doing the LabFlow topic?</strong> The Pods from section 6 have the same names in the same <code>labflow-dev</code> namespace. Applying over them is rejected because most of a Pod's <code>spec</code> cannot change. Delete the lab's old Pods first (test data in Postgres goes with them):</p><pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev delete pod labflow-api labflow-postgres labflow-redis --ignore-not-found</code></pre></div>

<h3>11. 🚀 Stretch challenges</h3>
<ul>
<li>Make <code>van-hanh.sh</code> take the context name as an argument and refuse to run unless it starts with <code>kind-</code>.</li>
<li>Add a second Pod carrying exactly the labels of <code>labflow-api</code> and count the EndpointSlice addresses again. Explain it from the attacker's point of view.</li>
<li>Extend the triage function to cover <code>ErrImagePull</code> and a Running container with <code>ready: false</code>; write the sample data yourself.</li>
</ul>

<h3>12. 🏢 How companies do it &amp; 🎯 What interviewers ask</h3>
<p><strong>How companies do it:</strong> manifests live in Git and are reviewed like code. dev, staging and production are separated by namespace or by cluster. Production changes go through a CI pipeline or GitOps, nobody applies by hand, and developers often have read-only access there. Teams keep runbooks for CrashLoopBackOff and OOMKilled, and rarely run bare Pods for long-lived services.</p>
<p><strong>Intern/fresher — "A Pod is in CrashLoopBackOff. What do you do?"</strong> Sample answer: get for the Pod and restart count, describe for events and the exit code, logs --previous for the run that just died, then fix. Follow-up: why --previous? It fetches the log of the previous run, the one that died; without it you may be reading a new run that has not printed the error yet. Common mistake: "delete the Pod so it starts again".</p>
<p><strong>Intern/fresher — "Why not put the API and the database in one Pod?"</strong> Answer: they scale, update and fail independently; one Pod means one node and replicated together. Follow-up: when should two containers share a Pod? When they need a shared scratch disk or localhost and live and die together, like a log sidecar. Common mistake: treating a Pod like a Compose file.</p>
<p><strong>1–2 years — "A Service gets no response although the Pod is Running. What do you check?"</strong> Answer: selector against labels, namespace, EndpointSlice, targetPort and readiness. Follow-up: why does the API server not report a wrong selector? Selecting 0 Pods is a valid state, since Pods may appear later. Common mistake: blaming DNS before looking at the EndpointSlice.</p>
<p><strong>3+ years — "How do you stop teammates from applying to production by mistake?"</strong> Answer: role-based permissions, separate kubeconfigs, reviewed pipeline deployments, context required on write commands. Follow-up: why are conventions not enough? People forget; permissions must block it. Common mistake: answering only "be more careful".</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>There are several correct ways. This is one. File <code>solution/10-labflow.yaml</code> (copy <code>00-namespace.yaml</code> into the same <code>solution</code> folder):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
    env: dev
spec:
  initContainers:
    - name: log-forwarder
      image: busybox:1.36
      restartPolicy: Always
      command: ["sh", "-c", "trap 'exit 0' TERM; tail -n +1 -F /var/log/app/app.log &amp; wait"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
          readOnly: true
  containers:
    - name: api
      image: node:22-alpine
      imagePullPolicy: IfNotPresent
      command: ["node", "-e"]
      args:
        - |
          const http = require('node:http');
          const fs = require('node:fs');
          const log = (m) =&gt; {
            console.log(m);
            fs.appendFileSync(process.env.LOG_FILE, m + '&#92;n');
          };
          const server = http.createServer((req, res) =&gt; {
            log(req.method + ' ' + req.url);
            res.statusCode = req.url === '/healthz' ? 200 : 404;
            res.end(res.statusCode === 200 ? 'ok' : 'not found');
          });
          server.listen(Number(process.env.PORT), () =&gt; log('listening ' + process.env.PORT));
          process.on('SIGTERM', () =&gt; {
            log('SIGTERM: stop accepting, finish open requests');
            server.close(() =&gt; {
              log('closed');
              process.exit(0);
            });
          });
      env:
        - name: PORT
          value: "3000"
        - name: LOG_FILE
          value: /var/log/app/app.log
      ports:
        - name: http
          containerPort: 3000
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
  volumes:
    - name: logs
      emptyDir: {}
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-postgres
  namespace: labflow-dev
  labels:
    app: labflow-postgres
    tier: data
    env: dev
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"
      ports:
        - containerPort: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-redis
  namespace: labflow-dev
  labels:
    app: labflow-redis
    tier: data
    env: dev
spec:
  containers:
    - name: redis
      image: redis:7
      ports:
        - containerPort: 6379
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-dev
spec:
  selector:
    app: labflow-api
    tier: backend
  ports:
    - port: 80
      targetPort: http</code></pre>
<p>Script <code>solution/van-hanh.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

kubectl --context kind-labflow -n labflow-dev apply -f 00-namespace.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml --dry-run=server
kubectl --context kind-labflow -n labflow-dev diff -f 10-labflow.yaml || [ $? -eq 1 ]
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev get pods --show-labels</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/01-cham.mjs chay/k8s-1-5-lab/solution
node chay/k8s-1-5-lab/02-mo-phong.mjs chay/k8s-1-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4
Thư mục chấm: chay/k8s-1-5-lab/solution
PASS  K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)
PASS  K2 Postgres có POSTGRES_PASSWORD
PASS  K3 container chạy mãi trong initContainers phải là sidecar
PASS  K4 không có tên trường lạ trong container
PASS  K5 giá trị env phải là chuỗi
PASS  K6 mọi đối tượng ghi namespace, Service chọn trúng Pod
PASS  K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)
PASS  K8 script vận hành an toàn
Kết quả: 8/8 kiểm tra đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors
Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.

Pod labflow-api (namespace: labflow-dev)
  init log-forwarder: sidecar, đã khởi động → đi tiếp
  container chính: api

Pod labflow-postgres (namespace: labflow-dev)
  container chính: postgres

Pod labflow-redis (namespace: labflow-dev)
  container chính: redis

Service labflow-api chọn {"app":"labflow-api","tier":"backend"}
  labflow-api: KHỚP
  labflow-postgres: loại — app: cần "labflow-api", Pod có "labflow-postgres"; tier: cần "backend", Pod có "data"
  labflow-redis: loại — app: cần "labflow-api", Pod có "labflow-redis"; tier: cần "backend", Pod có "data"
  Số Pod được chọn: 1</div>
<p>All eight checks pass, the sidecar no longer blocks the app, and the Service selects exactly one Pod. Function <code>solution/phan-loai.mjs</code>:</p>
<pre><code class="language-javascript">export function nextStep(pod) {
  const name = pod.metadata.name;
  const s = pod.status;
  if (s.phase === 'Succeeded') return 'ok';
  const containers = s.containerStatuses ?? [];

  const crashed = [...(s.initContainerStatuses ?? []), ...containers]
    .find((c) =&gt; c.state.waiting?.reason === 'CrashLoopBackOff');
  if (crashed) return &#96;logs &#36;{name} -c &#36;{crashed.name} --previous&#96;;

  const waitingInit = containers.some((c) =&gt; c.state.waiting?.reason === 'PodInitializing');
  const init = (s.initContainerStatuses ?? []).find((c) =&gt; !c.ready &amp;&amp; c.state.running);
  if (waitingInit &amp;&amp; init) return &#96;logs &#36;{name} -c &#36;{init.name}&#96;;

  if (s.phase === 'Running' &amp;&amp; containers.every((c) =&gt; c.ready)) return 'ok';
  return &#96;describe pod &#36;{name}&#96;;
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/04-cham-phan-loai.mjs chay/k8s-1-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl
Chấm: chay/k8s-1-5-lab/solution/phan-loai.mjs
PASS  api       phase=Running    bạn chọn: ok
PASS  worker    phase=Running    bạn chọn: logs worker -c worker --previous
PASS  web       phase=Pending    bạn chọn: describe pod web
PASS  report    phase=Pending    bạn chọn: describe pod report
PASS  importer  phase=Pending    bạn chọn: logs importer -c wait-db
PASS  migrate   phase=Succeeded  bạn chọn: ok
Kết quả: 6/6 Pod đúng</div>
<p>Finally, check the clean shutdown without a cluster. <code>05-chay-api-trong-manifest.mjs</code> reads the YAML with js-yaml, takes <em>exactly the code in <code>args</code></em>, runs it with Node on port 19901, sends two requests and then SIGTERM:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { spawn } from 'node:child_process';
import yaml from 'js-yaml';

const docs = yaml.loadAll(fs.readFileSync('chay/k8s-1-5-lab/solution/10-labflow.yaml', 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
const api = docs[0].spec.containers[0];

fs.mkdirSync('tmp', { recursive: true });
const logFile = 'tmp/lab-1-5-app.log';
fs.rmSync(logFile, { force: true });
// Same code as the manifest; only PORT and LOG_FILE change on your machine
const child = spawn(process.execPath, ['-e', api.args[0]], {
  env: { ...process.env, PORT: '19901', LOG_FILE: logFile },
});
const killTimer = setTimeout(() =&gt; child.kill('SIGKILL'), 10000);
let started;
const ready = new Promise((resolve) =&gt; (started = resolve));
child.stdout.on('data', (d) =&gt; { process.stdout.write(&#96;[app] &#36;{d}&#96;); started(); });
child.stderr.on('data', (d) =&gt; process.stdout.write(&#96;[err] &#36;{d}&#96;));
const exited = new Promise((resolve) =&gt; child.on('exit', (code, signal) =&gt; resolve({ code, signal })));
try {
  await ready;
  for (const url of ['/healthz', '/khong-co']) {
    const r = await fetch(&#96;http://127.0.0.1:19901&#36;{url}&#96;, { headers: { connection: 'close' } });
    console.log(&#96;GET &#36;{url} -&gt; &#36;{r.status} &#36;{await r.text()}&#96;);
  }
  console.log('gửi SIGTERM (như kubelet khi xoá Pod)');
  child.kill('SIGTERM');
  const { code, signal } = await exited;
  console.log(&#96;tiến trình thoát: code=&#36;{code} signal=&#36;{signal}&#96;);
  console.log(&#96;số dòng trong tệp log mà sidecar sẽ tail: &#36;{fs.readFileSync(logFile, 'utf8').trim().split('&#92;n').length}&#96;);
} finally {
  clearTimeout(killTimer);
  child.kill('SIGKILL');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/05-chay-api-trong-manifest.mjs</code></pre>
<div class="out">đọc được: Pod/labflow-api
đọc được: Pod/labflow-postgres
đọc được: Pod/labflow-redis
đọc được: Service/labflow-api
[app] listening 19901
[app] GET /healthz
GET /healthz -&gt; 200 ok
[app] GET /khong-co
GET /khong-co -&gt; 404 not found
gửi SIGTERM (như kubelet khi xoá Pod)
[app] SIGTERM: stop accepting, finish open requests
[app] closed
tiến trình thoát: code=0 signal=null
số dòng trong tệp log mà sidecar sẽ tail: 5</div>
<p>This is one run on the authoring machine (macOS arm64, Node 26.8.1). <code>code=0</code> means the app closed by itself and was not force-killed; the last line counts 5 lines in the log file the sidecar would follow. Not tested here: whether the app really is PID 1 in its container, which you can only see on a cluster.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>starter</code> to <code>myfix</code>. Fix only K6, run <code>01-cham.mjs chay/k8s-1-5-lab/myfix</code> and <code>02-mo-phong.mjs</code>. Note how many Pods the Service selected before and after.</li>
<li>Predict first: if you remove <code>restartPolicy: Always</code> from <code>log-forwarder</code> in the fixed version, what does the main container line say? Then run it.</li>
<li>Make <code>PORT</code> an unquoted number, run the grader and read the K5 line; on a cluster, try <code>--dry-run=server</code> and watch the API server reject it.</li>
<li>Fix <code>phan-loai.mjs</code> until it reaches 6/6.</li>
</ol><p><strong>Done when:</strong> <code>01-cham.mjs</code> prints <code>8/8 kiểm tra đạt</code> for <code>myfix</code>, <code>04-cham-phan-loai.mjs</code> prints <code>6/6 Pod đúng</code>, and you can say aloud which faults the API server catches and which it does not.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Manifest</span><span class="v">A file describing the object you want.</span></div>
<div class="kv"><span class="k">Sidecar</span><span class="v">An init container with restartPolicy: Always that runs alongside the app.</span></div>
<div class="kv"><span class="k">PID 1</span><span class="v">The first process of a container, where the stop signal is sent.</span></div>
<div class="kv"><span class="k">Selector</span><span class="v">The condition a Service or the -l flag uses to pick objects.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">Where the cluster records the addresses of Pods behind a Service.</span></div>
<div class="kv"><span class="k">Server-side dry run</span><span class="v">The API server validates fully but stores nothing.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">Prepared steps for a type of incident.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>One main application per Pod; sidecars only for work that lives with the app.</li>
<li>A never-ending job placed in an ordinary init container means the app never gets its turn.</li>
<li>Wrong field names and types are rejected by the API server; wrong selectors are not reported.</li>
<li>Filtering by phase misses CrashLoopBackOff; read each container's state.</li>
<li>Write commands state context and namespace, after a server dry run and a diff.</li>
<li>A deleted bare Pod is not recreated; that is Chapter 2's job.</li>
</ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-6-quiz">1.6 — Chapter 1 quiz</a>, then <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1 — Deployments and ReplicaSets</a>. Full path: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sidecar Containers</span><span class="lc-sub">Start-up and shutdown rules of native sidecars.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle</span><span class="lc-sub">Phases, container states, CrashLoopBackOff.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl reference</span><span class="lc-sub">Syntax of get, describe, logs, diff, port-forward.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Catalogue of real incidents, including Reddit Pi-Day.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · 🧪 Lab chương 1 + 🛠 Mốc dự án 1</span>
<h2>Cứu bộ manifest bị bàn giao dở dang, rồi đưa dự án của bạn lên những Pod đầu tiên</h2>
<p class="lead">Bạn nhận một thư mục có 8 lỗi gói đúng bốn bài của Chương 1: Pod, kubectl, manifest YAML, nhãn và namespace. Bạn sửa cho bộ chấm đạt 8/8, viết một hàm phân loại Pod hỏng, kiểm trên cụm kind của mình và hoàn thành Mốc dự án 1.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log 13.2 — Kubernetes cơ bản cho việc đọc log</a>: một file Compose được tách thành nhiều đối tượng Kubernetes; khi Pod hỏng thì đọc sự kiện (event) và log đúng container, đúng lần chạy. Lab này không giảng lại, chỉ bắt bạn tự tay làm.</p></div>
<p>Bài lab dùng lại bốn bài: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">1.1 Pod</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">1.2 kubectl</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">1.3 Manifest</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">1.4 Label, selector, namespace</a>. Chỗ nào quên, mở đúng bài đó đọc lại rồi quay về.</p>

<h3>1. Bối cảnh — một bạn nghỉ giữa chừng, bạn tiếp quản</h3>
<p>Tình huống giả định: tuần OJT thứ hai. Một bạn trong nhóm đã chuyển file Compose của LabFlow (app đặt phòng lab) sang Kubernetes rồi chuyển dự án khác. Bạn nhận lại 2 tệp YAML, 1 script vận hành và một hàm phân loại viết dở. Việc của bạn: làm cho nó chạy được, và an toàn, trong namespace (không gian tên — một "khu" riêng trong cụm) <code>labflow-dev</code>.</p>
<p>Liên tưởng đời thường: bạn nhận ca bếp từ người trước. Tờ phân công ghi ba người đứng chung một chỗ, số tổng đài gọi nhầm phòng, và có một dòng ghi "dọn hết những gì không phải của quầy chính". Làm theo y nguyên là hỏng. Bạn phải đọc, sửa, rồi mới mở cửa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Đọc tệp</span><span class="lz-d">Chạy bộ chấm tĩnh trên starter, thấy 0/8.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Sửa manifest và script</span><span class="lz-d">Mỗi lần sửa một lỗi, chạy lại bộ chấm.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Phân loại Pod hỏng</span><span class="lz-d">Viết hàm chọn lệnh soi tiếp theo.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Kiểm trên cụm kind</span><span class="lz-d">dry-run=server, diff, apply, rồi nhìn kết quả thật.</span></div>
<div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Mốc dự án 1</span><span class="lz-d">Làm lại cho đề tài của chính bạn.</span></div>
</div>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Khi một thứ hỏng, hãy hỏi "ai trong cụm đang giữ việc này?" trước khi sửa. Bảng dưới đi từ máy bạn xuống tới container.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl + kubeconfig</span><span class="lz-v">Máy bạn. Quyết định lệnh bay tới cụm nào, namespace nào (lỗi K8).</span></div>
<div class="lz-layer"><span class="lz-k">API server</span><span class="lz-v">Cửa nhận đơn. Từ chối trường lạ (kubectl mặc định yêu cầu kiểm chặt) và sai kiểu (K4, K5), cất đối tượng hợp lệ vào etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler (bộ lập lịch)</span><span class="lz-v">Chọn node cho Pod. Chưa chọn được thì Pod nằm ở Pending.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet + container runtime</span><span class="lz-v">Trên node. Kéo ảnh, chạy init container, bật lại container chết, gửi SIGTERM khi xoá Pod (K2, K3, K7).</span></div>
<div class="lz-layer"><span class="lz-k">Control plane theo dõi Service</span><span class="lz-v">Ghi danh sách địa chỉ Pod khớp selector vào EndpointSlice; kube-proxy trên mỗi node dùng danh sách đó (K6).</span></div>
</div>
<p>Một điểm hay bị hiểu lầm: manifest hợp lệ không có nghĩa là app chạy. API server chấp nhận một Service chọn sai nhãn mà không báo gì.</p>

<h3>3. Đề bài — yêu cầu đánh số</h3>
<ol>
<li><strong>K1.</strong> Mỗi Pod chỉ một ứng dụng chính: tách API, PostgreSQL, Redis thành ba Pod.</li>
<li><strong>K2.</strong> Container <code>postgres:17</code> khởi tạo được: có biến <code>POSTGRES_PASSWORD</code>. Giá trị chỉ dành cho cụm kind học tập, không phải mật khẩu thật.</li>
<li><strong>K3.</strong> Container chép log chạy suốt đời Pod phải là sidecar (container phụ chạy kèm) kiểu gốc, không chặn app khởi động.</li>
<li><strong>K4.</strong> Không còn tên trường viết sai.</li>
<li><strong>K5.</strong> Mọi giá trị trong <code>env</code> là chuỗi.</li>
<li><strong>K6.</strong> Mọi Pod và Service ghi rõ <code>namespace: labflow-dev</code>; Service chọn đúng Pod API.</li>
<li><strong>K7.</strong> Tiến trình Node là tiến trình số 1 (PID 1) của container và tắt êm khi nhận SIGTERM (tín hiệu "xin dừng").</li>
<li><strong>K8.</strong> Script vận hành: lệnh ghi nào cũng có <code>--context</code> và <code>-n</code>; không xoá bằng điều kiện phủ định; chạy <code>--dry-run=server</code> (chạy thử phía máy chủ, không lưu) và <code>diff</code> (xem khác biệt) trước khi <code>apply</code>.</li>
<li><strong>Phân loại.</strong> Sửa <code>phan-loai.mjs</code> để chọn đúng lệnh soi cho 6 Pod mẫu.</li>
</ol>

<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này chạy được ngay, không cần cụm. Cần Node 22.18 trở lên và gói <code>js-yaml</code>; trên Windows hãy gõ các lệnh trong Git Bash. Tạo một thư mục trống:</p>
<pre><code class="language-bash">mkdir -p lab-1-5/chay/k8s-1-5-lab/{starter,solution,moc-1} lab-1-5/tmp
cd lab-1-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Tạo các tệp dưới đây đúng tên và đúng chỗ. Tên ngắn như <code>starter/…</code> hay <code>01-cham.mjs</code> đều tính từ thư mục <code>chay/k8s-1-5-lab/</code>. Tệp đầu tiên là namespace, đã đúng sẵn. Lưu nó thành <code>chay/k8s-1-5-lab/starter/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
  labels:
    env: dev</code></pre>
<p>Lời giải dùng chung tệp này, nên chép sang <code>solution/</code> với cùng tên (thiếu nó, <code>01-cham.mjs</code> dừng với lỗi <code>ENOENT</code>, nghĩa là không tìm thấy tệp):</p>
<pre><code class="language-bash">cp chay/k8s-1-5-lab/starter/00-namespace.yaml chay/k8s-1-5-lab/solution/00-namespace.yaml</code></pre>
<p>Tệp <code>starter/10-labflow.yaml</code> (có lỗi, đừng sửa vội, chạy bộ chấm trước):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    tier: backend
spec:
  initContainers:
    - name: log-forwarder
      image: busybox:1.36
      command: ["sh", "-c", "tail -n +1 -F /var/log/app/app.log"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
          readOnly: true
  containers:
    - name: api
      image: node:22-alpine
      imagePullpolicy: IfNotPresent
      command: ["sh", "-c", "npm start"]
      env:
        - name: PORT
          value: 3000
      ports:
        - name: http
          containerPort: 3000
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
    - name: postgres
      image: postgres:17
    - name: redis
      image: redis:7
  volumes:
    - name: logs
      emptyDir: {}
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector:
    app: labflow-api
    tier: back-end
  ports:
    - port: 80
      targetPort: http</code></pre>
<p>Tệp <code>starter/van-hanh.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

kubectl delete pods -l 'env!=prod'
kubectl apply -f 00-namespace.yaml
kubectl apply -f 10-labflow.yaml</code></pre>
<div class="callout danger"><p><strong>Không chạy script này.</strong> Dòng đầu xoá mọi Pod không mang nhãn <code>env=prod</code> trong namespace của context hiện tại, kể cả Pod quên gắn nhãn <code>env</code>. Bạn chỉ đọc và sửa nó.</p></div>
<p>Bộ chấm <code>01-cham.mjs</code> chỉ đọc tệp. Nó không phải Kubernetes: danh sách tên trường của nó bị rút gọn, và nó đoán "chạy mãi" bằng chữ <code>tail</code>. Trọng tài thật là API server ở mục 6.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const read = (f) =&gt; fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8');
const docs = ['00-namespace.yaml', '10-labflow.yaml'].flatMap((f) =&gt; yaml.loadAll(read(f)));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');
const services = docs.filter((d) =&gt; d.kind === 'Service');
const all = (p) =&gt; [...(p.spec.initContainers ?? []), ...p.spec.containers];
const containers = pods.flatMap(all);
const family = (image) =&gt; image.split(':')[0];

// Danh sách RÚT GỌN tên trường của Container, đủ cho lab (API còn nhiều hơn)
const KNOWN = new Set(['name', 'image', 'imagePullPolicy', 'command', 'args', 'env', 'ports',
  'volumeMounts', 'restartPolicy', 'resources', 'workingDir']);

const checks = [
  ['K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)',
    pods.filter((p) =&gt; p.spec.containers.length &gt; 1).map((p) =&gt; &#96;&#36;{p.metadata.name} có &#36;{p.spec.containers.length} container chính&#96;)],
  ['K2 Postgres có POSTGRES_PASSWORD',
    containers.filter((c) =&gt; family(c.image) === 'postgres' &amp;&amp; !c.env?.some((e) =&gt; e.name === 'POSTGRES_PASSWORD'))
      .map((c) =&gt; &#96;&#36;{c.name} thiếu POSTGRES_PASSWORD&#96;)],
  ['K3 container chạy mãi trong initContainers phải là sidecar',
    pods.flatMap((p) =&gt; p.spec.initContainers ?? [])
      .filter((c) =&gt; JSON.stringify(c.command ?? []).includes('tail') &amp;&amp; c.restartPolicy !== 'Always')
      .map((c) =&gt; &#96;&#36;{c.name} thiếu restartPolicy: Always&#96;)],
  ['K4 không có tên trường lạ trong container',
    containers.flatMap((c) =&gt; Object.keys(c).filter((k) =&gt; !KNOWN.has(k)).map((k) =&gt; &#96;&#36;{c.name}: trường lạ "&#36;{k}"&#96;))],
  ['K5 giá trị env phải là chuỗi',
    containers.flatMap((c) =&gt; (c.env ?? []).filter((e) =&gt; 'value' in e &amp;&amp; typeof e.value !== 'string')
      .map((e) =&gt; &#96;&#36;{c.name}.&#36;{e.name} đang là &#36;{typeof e.value}&#96;))],
  ['K6 mọi đối tượng ghi namespace, Service chọn trúng Pod',
    [...pods, ...services].filter((o) =&gt; o.metadata.namespace !== 'labflow-dev')
      .map((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.metadata.name} không ghi namespace labflow-dev&#96;)
      .concat(services.filter((s) =&gt; !pods.some((p) =&gt; p.metadata.namespace === s.metadata.namespace
        &amp;&amp; Object.entries(s.spec.selector).every(([k, v]) =&gt; p.metadata.labels?.[k] === v)))
        .map((s) =&gt; &#96;Service/&#36;{s.metadata.name} chọn được 0 Pod&#96;))],
  ['K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)',
    containers.filter((c) =&gt; family(c.image) === 'node' &amp;&amp; c.command?.[0] !== 'node')
      .map((c) =&gt; &#96;&#36;{c.name} khởi động bằng &#36;{JSON.stringify(c.command)}&#96;)],
];

const lines = read('van-hanh.sh').split('&#92;n').filter((l) =&gt; l.startsWith('kubectl'));
const writes = lines.filter((l) =&gt; /&#92;s(apply|delete|diff)&#92;s/.test(l));
const firstReal = lines.findIndex((l) =&gt; / apply -f 10-labflow/.test(l) &amp;&amp; !l.includes('--dry-run'));
const before = lines.slice(0, Math.max(firstReal, 0));
const k8 = [];
for (const l of writes) if (!l.includes('--context ') || !/&#92;s-n&#92;s/.test(l)) k8.push(&#96;thiếu --context/-n: &#36;{l}&#96;);
for (const l of lines) if (/ delete /.test(l) &amp;&amp; /!=|notin/.test(l)) k8.push('xoá bằng điều kiện phủ định');
if (!before.some((l) =&gt; l.includes('--dry-run=server'))) k8.push('chưa dry-run=server trước khi apply');
if (!before.some((l) =&gt; / diff /.test(l))) k8.push('chưa diff trước khi apply');
checks.push(['K8 script vận hành an toàn', k8]);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4');
console.log(&#96;Thư mục chấm: &#36;{dir}&#96;);
let pass = 0;
for (const [title, errors] of checks) {
  if (errors.length === 0) pass++;
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'}  &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;        - &#36;{e}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{checks.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/01-cham.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4
Thư mục chấm: chay/k8s-1-5-lab/starter
FAIL  K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)
        - labflow-api có 3 container chính
FAIL  K2 Postgres có POSTGRES_PASSWORD
        - postgres thiếu POSTGRES_PASSWORD
FAIL  K3 container chạy mãi trong initContainers phải là sidecar
        - log-forwarder thiếu restartPolicy: Always
FAIL  K4 không có tên trường lạ trong container
        - api: trường lạ "imagePullpolicy"
FAIL  K5 giá trị env phải là chuỗi
        - api.PORT đang là number
FAIL  K6 mọi đối tượng ghi namespace, Service chọn trúng Pod
        - Pod/labflow-api không ghi namespace labflow-dev
        - Service/labflow-api không ghi namespace labflow-dev
        - Service/labflow-api chọn được 0 Pod
FAIL  K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)
        - api khởi động bằng ["sh","-c","npm start"]
FAIL  K8 script vận hành an toàn
        - thiếu --context/-n: kubectl delete pods -l 'env!=prod'
        - thiếu --context/-n: kubectl apply -f 00-namespace.yaml
        - thiếu --context/-n: kubectl apply -f 10-labflow.yaml
        - xoá bằng điều kiện phủ định
        - chưa dry-run=server trước khi apply
        - chưa diff trước khi apply
Kết quả: 0/8 kiểm tra đạt</div>
<p>Muốn thấy <em>hậu quả</em> chứ không chỉ chữ FAIL, chạy bộ mô phỏng <code>02-mo-phong.mjs</code>. Nó giữ đúng hai quy tắc: init container (container chạy trước app) thường phải thoát thành công thì bước sau mới chạy; Service chỉ chọn Pod cùng namespace có đủ mọi cặp nhãn trong selector. Nó giả sử bạn đã bỏ qua lỗi kiểm hợp lệ để Pod được tạo.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/10-labflow.yaml&#96;, 'utf8'));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors');
console.log('Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.');
for (const p of pods) {
  console.log(&#96;&#92;nPod &#36;{p.metadata.name} (namespace: &#36;{p.metadata.namespace ?? 'theo context lúc apply'})&#96;);
  let blocked = false;
  for (const c of p.spec.initContainers ?? []) {
    const forever = JSON.stringify(c.command ?? []).includes('tail');
    if (c.restartPolicy === 'Always') console.log(&#96;  init &#36;{c.name}: sidecar, đã khởi động → đi tiếp&#96;);
    else if (forever) { console.log(&#96;  init &#36;{c.name}: chờ nó thoát mã 0 … nó không bao giờ thoát → KẸT&#96;); blocked = true; break; }
    else console.log(&#96;  init &#36;{c.name}: chạy xong → đi tiếp&#96;);
  }
  console.log(&#96;  container chính: &#36;{blocked ? 'CHƯA được khởi động' : p.spec.containers.map((c) =&gt; c.name).join(', ')}&#96;);
}
for (const s of docs.filter((d) =&gt; d.kind === 'Service')) {
  console.log(&#96;&#92;nService &#36;{s.metadata.name} chọn &#36;{JSON.stringify(s.spec.selector)}&#96;);
  let n = 0;
  for (const p of pods) {
    const wrong = Object.entries(s.spec.selector).filter(([k, v]) =&gt; p.metadata.labels?.[k] !== v);
    const sameNs = p.metadata.namespace === s.metadata.namespace;
    if (!wrong.length &amp;&amp; sameNs) n++;
    const why = wrong.map(([k, v]) =&gt; &#96;&#36;{k}: cần "&#36;{v}", Pod có "&#36;{p.metadata.labels?.[k] ?? '(không có)'}"&#96;);
    console.log(&#96;  &#36;{p.metadata.name}: &#36;{!wrong.length &amp;&amp; sameNs ? 'KHỚP' : 'loại — ' + why.join('; ')}&#96;);
  }
  console.log(&#96;  Số Pod được chọn: &#36;{n}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/02-mo-phong.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors
Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.

Pod labflow-api (namespace: theo context lúc apply)
  init log-forwarder: chờ nó thoát mã 0 … nó không bao giờ thoát → KẸT
  container chính: CHƯA được khởi động

Service labflow-api chọn {"app":"labflow-api","tier":"back-end"}
  labflow-api: loại — tier: cần "back-end", Pod có "backend"
  Số Pod được chọn: 0</div>
<p>Hai điều nhìn thấy được. App không bao giờ khởi động vì đang đợi một container chép log "làm xong". Service chọn 0 Pod chỉ vì một dấu gạch nối.</p>

<h3>5. Phần viết mã: Pod này cần soi bằng lệnh gì?</h3>
<p>Ở công ty, bạn thường nhận cả một danh sách Pod và phải chọn xem cái nào trước, bằng lệnh nào. Dữ liệu dưới là <strong>mẫu tự soạn</strong> theo hình dạng của <code>kubectl get pods -o json</code> đã rút gọn, không phải output của cụm nào. Lưu thành <code>chay/k8s-1-5-lab/anh-chup-pods.json</code>:</p>
<pre><code class="language-json">{ "items": [
  { "metadata": { "name": "api" }, "status": { "phase": "Running",
    "initContainerStatuses": [{ "name": "log-forwarder", "ready": true, "state": { "running": {} } }],
    "containerStatuses": [{ "name": "api", "ready": true, "restartCount": 0, "state": { "running": {} } }] } },
  { "metadata": { "name": "worker" }, "status": { "phase": "Running",
    "containerStatuses": [{ "name": "worker", "ready": false, "restartCount": 4, "state": { "waiting": { "reason": "CrashLoopBackOff" } } }] } },
  { "metadata": { "name": "web" }, "status": { "phase": "Pending",
    "containerStatuses": [{ "name": "web", "ready": false, "restartCount": 0, "state": { "waiting": { "reason": "ImagePullBackOff" } } }] } },
  { "metadata": { "name": "report" }, "status": { "phase": "Pending",
    "conditions": [{ "type": "PodScheduled", "status": "False", "reason": "Unschedulable" }] } },
  { "metadata": { "name": "importer" }, "status": { "phase": "Pending",
    "initContainerStatuses": [{ "name": "wait-db", "ready": false, "state": { "running": {} } }],
    "containerStatuses": [{ "name": "importer", "ready": false, "restartCount": 0, "state": { "waiting": { "reason": "PodInitializing" } } }] } },
  { "metadata": { "name": "migrate" }, "status": { "phase": "Succeeded",
    "containerStatuses": [{ "name": "migrate", "ready": false, "restartCount": 0, "state": { "terminated": { "reason": "Completed", "exitCode": 0 } } }] } }
] }</code></pre>
<p>Hàm khởi đầu <code>starter/phan-loai.mjs</code> chỉ nhìn <code>phase</code> (pha — trạng thái tổng của Pod):</p>
<pre><code class="language-javascript">// Trả về lệnh TIẾP THEO cần gõ cho một Pod, hoặc 'ok'
export function nextStep(pod) {
  const name = pod.metadata.name;
  if (pod.status.phase !== 'Running') return &#96;describe pod &#36;{name}&#96;;
  return 'ok';
}</code></pre>
<p>Bộ chấm <code>04-cham-phan-loai.mjs</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/starter';
const { nextStep } = await import(pathToFileURL(path.resolve(dir, 'phan-loai.mjs')));
const { items } = JSON.parse(fs.readFileSync('chay/k8s-1-5-lab/anh-chup-pods.json', 'utf8'));
const expected = {
  api: 'ok',
  worker: 'logs worker -c worker --previous',
  web: 'describe pod web',
  report: 'describe pod report',
  importer: 'logs importer -c wait-db',
  migrate: 'ok',
};
console.log('MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl');
console.log(&#96;Chấm: &#36;{dir}/phan-loai.mjs&#96;);
let pass = 0;
for (const pod of items) {
  const name = pod.metadata.name;
  const got = nextStep(pod);
  const ok = got === expected[name];
  if (ok) pass++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{name.padEnd(9)} phase=&#36;{pod.status.phase.padEnd(10)} bạn chọn: &#36;{got}&#36;{ok ? '' : &#96;   (nên: &#36;{expected[name]})&#96;}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{items.length} Pod đúng&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/04-cham-phan-loai.mjs chay/k8s-1-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl
Chấm: chay/k8s-1-5-lab/starter/phan-loai.mjs
PASS  api       phase=Running    bạn chọn: ok
FAIL  worker    phase=Running    bạn chọn: ok   (nên: logs worker -c worker --previous)
PASS  web       phase=Pending    bạn chọn: describe pod web
PASS  report    phase=Pending    bạn chọn: describe pod report
FAIL  importer  phase=Pending    bạn chọn: describe pod importer   (nên: logs importer -c wait-db)
FAIL  migrate   phase=Succeeded  bạn chọn: describe pod migrate   (nên: ok)
Kết quả: 3/6 Pod đúng</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lọc Pod hỏng bằng "phase khác Running".</strong> Pod <code>worker</code> đang CrashLoopBackOff (chết rồi được bật lại, lần sau chờ lâu hơn) vẫn có phase Running nên lọt lưới. Ngược lại <code>migrate</code> đã chạy xong tốt đẹp (Succeeded) lại bị coi là hỏng. Cách tránh: nhìn lý do chờ và cờ <code>ready</code> của từng container.</p></div>
<p>Cây chọn lệnh bạn cần cài vào hàm:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Succeeded?</div><div class="lz-nsub">Việc đã xong. Trả về ok.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CrashLoopBackOff?</div><div class="lz-nsub">App đã từng chạy rồi chết: xem log lần chạy trước (--previous) của đúng container. Tìm cả trong init container và sidecar.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kẹt ở init?</div><div class="lz-nsub">Xem log của chính init container đó bằng -c.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Còn lại mà chưa ổn</div><div class="lz-nsub">Chưa xếp được node, chưa kéo được ảnh: container chưa chạy nên chưa có log. describe để đọc sự kiện.</div></div></div>
</div>
<p><strong>Init container cũng có thể CrashLoopBackOff</strong>, kể cả sidecar. Trạng thái của chúng nằm ở <code>initContainerStatuses</code>, không nằm ở <code>containerStatuses</code>, nên hàm phải ghép cả hai danh sách rồi mới tìm. Lệnh cần gõ có cùng dạng: <code>logs &lt;pod&gt; -c &lt;init&gt; --previous</code>. Ví dụ, nếu sidecar <code>log-forwarder</code> của lab cứ chết đi sống lại:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev logs labflow-api -c log-forwarder --previous</code></pre>

<h3>6. Kiểm trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> với context <code>kind-labflow</code>. Sửa tệp trong một bản sao: <code>cp -r chay/k8s-1-5-lab/starter chay/k8s-1-5-lab/myfix</code>. Khi bộ chấm đạt 8/8, chạy từng lệnh một (đừng dán cả khối), từ trong thư mục <code>myfix</code>:</p>
<pre><code class="language-bash">cd chay/k8s-1-5-lab/myfix
kubectl config current-context
kubectl --context kind-labflow -n labflow-dev apply -f 00-namespace.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml --dry-run=server
kubectl --context kind-labflow -n labflow-dev diff -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev get pods --show-labels
kubectl --context kind-labflow -n labflow-dev get endpointslices -l kubernetes.io/service-name=labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> dry-run=server không báo lỗi trường nào; <code>diff</code> in ra các đối tượng sắp được tạo; sau khi chờ ảnh kéo xong, ba Pod ở STATUS Running, <code>labflow-api</code> có READY 2/2 (app + sidecar), hai Pod kia 1/1; EndpointSlice của <code>labflow-api</code> có đúng một địa chỉ, cổng 3000. <strong>Đạt khi</strong> đủ cả bốn điều đó và cột RESTARTS không tăng sau vài phút.</p></div>
<p>Giờ hỏi chuyện app thật qua port-forward (chuyển tiếp cổng từ máy bạn vào Pod). Cửa sổ thứ nhất:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev port-forward pod/labflow-api 19900:3000</code></pre>
<p>Cửa sổ thứ hai:</p>
<pre><code class="language-bash">curl -i http://127.0.0.1:19900/healthz
kubectl --context kind-labflow -n labflow-dev logs labflow-api -c log-forwarder
kubectl --context kind-labflow -n labflow-dev describe pod labflow-api
kubectl --context kind-labflow -n labflow-dev delete pod labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> curl trả mã 200 và chữ ok; log của sidecar có dòng ghi lại request GET /healthz; phần Events của describe (nếu chưa hết hạn) có Scheduled, Pulled, Created, Started; sau lệnh delete, Pod biến mất và <em>không</em> được dựng lại. <strong>Đạt khi</strong> bạn tự giải thích được vì sao không ai dựng lại nó: đây là Pod trần, chưa có Deployment giữ số bản sao (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>).</p></div>
<p>Nếu… bạn đã lỡ tạo một bản Pod còn lỗi rồi sửa tệp và <code>apply</code> lại thì sao? Phần lớn trường trong <code>spec</code> của Pod không sửa được sau khi tạo (ảnh container là một ngoại lệ). API server sẽ từ chối. Khi đó xoá Pod rồi <code>apply</code> lại. Nhãn trong <code>metadata</code> thì sửa được.</p>
<p>Nếu… Pod <code>labflow-postgres</code> bị xoá thì sao? Dữ liệu bên trong mất theo, vì chưa có ổ đĩa bền. Đừng để thứ gì đáng giữ ở đó; <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a> mới xử lý.</p>

<h3>7. 💡 Gợi ý theo 3 bậc</h3>
<p>Tự thử ít nhất 20 phút rồi mới đọc. Hết một bậc, thử lại, chưa được mới xuống bậc sau.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Hỏi: nếu muốn 3 bản API, bạn có muốn 3 PostgreSQL không?</li>
<li>Init container được thiết kế để "xong rồi mới tới lượt app". Chép log thì bao giờ xong?</li>
<li>Đặt hai chuỗi trong selector và trong labels cạnh nhau, so từng ký tự.</li>
<li>Với script: nếu context đang trỏ production, dòng nào gây hại?</li>
</ul>
<h4>Bậc 2 — công cụ</h4>
<ul>
<li>Xem lại mục native sidecar ở bài 1.1: một trường nằm ngay trong init container.</li>
<li>Tên trường phân biệt hoa thường. Trên cụm, <code>kubectl explain pod.spec.containers</code> liệt kê tên đúng.</li>
<li>Sinh khung Service sạch bằng kubectl, rồi so selector với nhãn của bạn:</li>
</ul>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
for (const args of [
  ['create', 'namespace', 'labflow-dev', '--dry-run=client', '-o', 'yaml'],
  ['create', 'service', 'clusterip', 'labflow-api', '--tcp=80:3000', '-n', 'labflow-dev', '--dry-run=client', '-o', 'yaml'],
]) {
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/03-sinh-kubectl.mjs</code></pre>
<div class="out">$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}
$ kubectl create service clusterip labflow-api --tcp=80:3000 -n labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow-dev
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP
status:
  loadBalancer: {}</div>
<p>Để ý: <code>kubectl create service</code> tự đặt selector <code>app: labflow-api</code> theo tên Service. Nếu Pod của bạn dùng bộ nhãn khác, tệp sinh ra vẫn hợp lệ nhưng chọn 0 Pod.</p>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Sidecar: thêm <code>restartPolicy: Always</code>; trong shell, bắt TERM để thoát ngay thay vì chờ hết hạn.</li>
<li>Node: <code>command: ["node", "-e"]</code>, mã app nằm trong <code>args</code>, đăng ký <code>process.on('SIGTERM', …)</code>.</li>
<li><code>kubectl diff</code> trả mã thoát 1 khi <em>có khác biệt</em>. Với <code>set -e</code>, script sẽ dừng nhầm; viết <code>… diff … || [ $? -eq 1 ]</code>.</li>
<li>Phân loại: tìm container có <code>state.waiting.reason</code> trước khi nhìn <code>phase</code>, trong cả <code>initContainerStatuses</code> lẫn <code>containerStatuses</code>.</li>
</ul>

<h3>8. 📊 Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Bằng chứng đạt trọn điểm</th></tr></thead><tbody>
<tr><td>Tách Pod và Postgres khởi tạo được (K1, K2)</td><td>1,5</td><td>Bộ chấm PASS; ba Pod Running trên kind</td></tr>
<tr><td>Sidecar đúng kiểu (K3)</td><td>1,0</td><td>READY 2/2; log sidecar thấy request</td></tr>
<tr><td>Manifest hợp lệ (K4, K5)</td><td>1,0</td><td>dry-run=server không báo lỗi</td></tr>
<tr><td>Nhãn, selector, namespace (K6)</td><td>1,5</td><td>EndpointSlice có địa chỉ của Pod API</td></tr>
<tr><td>PID 1 và tắt êm (K7)</td><td>1,0</td><td>PASS và giải thích được SIGTERM đi tới đâu</td></tr>
<tr><td>Script an toàn (K8)</td><td>1,0</td><td>PASS; <code>bash -n van-hanh.sh</code> không báo lỗi cú pháp</td></tr>
<tr><td>Hàm phân loại</td><td>1,0</td><td>6/6 Pod đúng</td></tr>
<tr><td>Mốc dự án 1</td><td>2,0</td><td>Kiểm tĩnh đạt + Pod chạy trên kind hoặc ghi rõ chưa có cụm</td></tr>
</tbody></table>

<h3>9. Góc kẻ xấu, sự cố thật, và cuongthai.com</h3>
<p><strong>Nhãn không phải thẻ chứng minh.</strong> Ai được tạo Pod trong <code>labflow-dev</code> đều có thể gắn <code>app: labflow-api</code> và <code>tier: backend</code>; Service sẽ coi Pod lạ đó là một phía nhận khách. Phòng: giới hạn ai được tạo Pod (RBAC — phân quyền theo vai, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>) và không dùng chung namespace với người không tin được.</p>
<p><strong>Mật khẩu viết thẳng trong YAML</strong> như ở lab này sẽ nằm trong Git mãi. Chỉ chấp nhận được vì đó là chuỗi giả cho cụm kind. <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Bài 4.2</a> dạy Secret, và vì sao Secret cũng chưa phải là mã hoá.</p>
<p><strong>Sự cố thật cùng cơ chế.</strong> Reddit, ngày 14/03/2023 ("Pi-Day"): sau khi nâng cụm từ 1.23 lên 1.24, dịch vụ sập nhiều giờ. Cấu hình route reflector của Calico (thành phần mạng) chọn node theo nhãn <code>node-role.kubernetes.io/master</code>, mà nhãn này không còn ở 1.24. Cũng là "selector chọn trúng không ai". Bài học: nhãn mà hệ thống dựa vào phải được kiểm kê trước khi đổi. Bài gốc được liệt kê tại danh mục k8s.af.</p>
<div class="note-ct"><p><strong>Đối chiếu cuongthai.com.</strong> Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile: build xanh, tráo xanh, rồi backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Trên Kubernetes, một Pod trần cũng chỉ CrashLoopBackOff y như vậy; lệnh <code>logs --previous</code> giúp thấy lý do nhanh hơn, nhưng không chặn được sự cố. Với một VPS + Compose, việc của lab này tương ứng là: <code>docker compose config</code> kiểm tệp, <code>docker compose ps</code> và <code>logs</code> để soi, chốt kiểm ảnh trước khi đẩy và smoke-test sau deploy. Chừng đó vẫn đủ khi một máy gánh được. Kubernetes đáng cân nhắc khi cần nhiều máy, nhiều bản sao và nhiều người cùng deploy.</p></div>

<h3>10. 🛠 Mốc dự án 1 — những Pod đầu tiên của đề tài bạn</h3>
<p>Lấy đề tài đã chốt ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Mốc 0</a>. Đầu ra nộp vào kho mã của bạn:</p>
<ol>
<li><code>pods.yaml</code>: một Namespace <code>&lt;đề-tài&gt;-dev</code> và một Pod cho mỗi dịch vụ chạy thường trực.</li>
<li>Mỗi Pod đủ bốn nhãn khuyên dùng: <code>app.kubernetes.io/name</code>, <code>instance</code>, <code>part-of</code>, <code>component</code>.</li>
<li>Ảnh ghim tag, env là chuỗi. Chưa có ảnh app thật thì dùng <code>nginx:1.27</code> làm chỗ giữ và ghi rõ trong README.</li>
<li><code>docs/mile-1.md</code>: ba câu truy vấn theo nhãn bạn sẽ dùng hằng ngày, và một đoạn nói việc nào Pod trần chưa làm được.</li>
</ol>
<p>Tên Pod (<code>metadata.name</code>) phải <strong>giống từng ký tự</strong> tên dịch vụ trong bản thiết kế Mốc 0. Bộ kiểm tìm đúng tên đó: đặt <code>postgres</code> trong khi bản thiết kế ghi <code>shop-postgres</code> thì nhận <code>FAIL  shop-postgres: chưa có Pod</code>. Nếu bạn đã đổi tên ở Mốc 0, theo tên trong tệp của bạn.</p>
<table><thead><tr><th>Đề tài</th><th>Pod làm ở mốc này</th><th>Để lại chương sau</th></tr></thead><tbody>
<tr><td>LabFlow</td><td><code>labflow-web</code>, <code>labflow-api</code>, <code>labflow-worker</code>, <code>labflow-postgres</code>, <code>labflow-redis</code></td><td>bản sao (2), Service (3), đĩa bền (5)</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td><code>booking-web</code>, <code>booking-api</code>, <code>booking-postgres</code>, <code>booking-redis</code></td><td>reminder-cron (2.4)</td></tr>
<tr><td>ShopFlow</td><td><code>shop-web</code>, <code>shop-api</code>, <code>order-worker</code>, <code>shop-postgres</code>, <code>shop-redis</code></td><td>co giãn (6)</td></tr>
<tr><td>LMS mini</td><td><code>lms-web</code>, <code>lms-api</code>, <code>grader-worker</code>, <code>lms-postgres</code>, <code>lms-redis</code></td><td>giới hạn tài nguyên (6)</td></tr>
<tr><td>IoT</td><td><code>iot-dashboard</code>, <code>ingest-api</code>, <code>alert-worker</code>, <code>iot-postgres</code>, <code>iot-redis</code></td><td>mạng nội bộ (3, 8)</td></tr>
<tr><td>Tự chọn</td><td>ít nhất 1 API, 1 web hoặc worker, 1 CSDL, 1 cache</td><td>tự ghi trong README</td></tr>
</tbody></table>
<p>Ví dụ tối thiểu dùng đề tài mẫu ShuttleBook (đặt sân cầu lông) từ Mốc 0. Tệp <code>chay/k8s-1-5-lab/moc-1/blueprint.yaml</code>:</p>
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
<p>Tệp <code>moc-1/pods.yaml</code> (ảnh <code>nginx:1.27</code> của web và api chỉ là chỗ giữ):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-dev
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-web
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: frontend
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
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
        - containerPort: 80
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-postgres
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-postgres
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: database
spec:
  containers:
    - name: postgres
      image: postgres:17
      ports:
        - containerPort: 5432
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"
---
apiVersion: v1
kind: Pod
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
  labels:
    app.kubernetes.io/name: shuttle-redis
    app.kubernetes.io/instance: shuttlebook-dev
    app.kubernetes.io/part-of: shuttlebook
    app.kubernetes.io/component: cache
spec:
  containers:
    - name: redis
      image: redis:7
      ports:
        - containerPort: 6379</code></pre>
<p>Bộ kiểm <code>06-moc1.mjs</code> là bản chạy được cho người chưa dựng cụm:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-1-5-lab/moc-1';
const blueprint = yaml.load(fs.readFileSync(&#96;&#36;{dir}/blueprint.yaml&#96;, 'utf8'));
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/pods.yaml&#96;, 'utf8'));
const pods = docs.filter((d) =&gt; d.kind === 'Pod');
const namespaces = docs.filter((d) =&gt; d.kind === 'Namespace').map((d) =&gt; d.metadata.name);
const project = blueprint.project.name;
let errors = 0;
const fail = (m) =&gt; { errors++; console.log(&#96;FAIL  &#36;{m}&#96;); };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 1');
for (const s of blueprint.services) {
  if (s.plannedK8sKind === 'CronJob') { console.log(&#96;HOÃN  &#36;{s.name}: CronJob, làm ở bài 2.4&#96;); continue; }
  const p = pods.find((x) =&gt; x.metadata.name === s.name);
  if (!p) { fail(&#96;&#36;{s.name}: chưa có Pod&#96;); continue; }
  const l = p.metadata.labels ?? {};
  const before = errors;
  for (const k of ['name', 'instance', 'part-of', 'component'])
    if (!l[&#96;app.kubernetes.io/&#36;{k}&#96;]) fail(&#96;&#36;{s.name}: thiếu nhãn app.kubernetes.io/&#36;{k}&#96;);
  if (l['app.kubernetes.io/part-of'] !== project) fail(&#96;&#36;{s.name}: part-of phải là &#36;{project}&#96;);
  if (!namespaces.includes(p.metadata.namespace)) fail(&#96;&#36;{s.name}: namespace chưa được khai báo trong tệp&#96;);
  for (const c of p.spec.containers) {
    if (!/:[&#92;w.-]+$/.test(c.image) || c.image.endsWith(':latest')) fail(&#96;&#36;{s.name}: ảnh &#36;{c.image} chưa ghim tag&#96;);
    for (const e of c.env ?? []) if ('value' in e &amp;&amp; typeof e.value !== 'string') fail(&#96;&#36;{s.name}: env &#36;{e.name} không phải chuỗi&#96;);
  }
  if (errors === before) console.log(&#96;PASS  &#36;{s.name}: &#36;{p.spec.containers[0].image} trong &#36;{p.metadata.namespace}&#96;);
}
const pick = (key, value) =&gt; pods.filter((p) =&gt; p.metadata.labels?.[key] === value).map((p) =&gt; p.metadata.name).join(', ');
console.log(&#96;-l app.kubernetes.io/part-of=&#36;{project}  → &#36;{pick('app.kubernetes.io/part-of', project)}&#96;);
console.log(&#96;-l app.kubernetes.io/component=database → &#36;{pick('app.kubernetes.io/component', 'database')}&#96;);
console.log(errors ? &#96;Mốc 1 CHƯA đạt: &#36;{errors} lỗi&#96; : 'Mốc 1 ĐẠT phần kiểm tĩnh');</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/06-moc1.mjs chay/k8s-1-5-lab/moc-1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 1
PASS  shuttle-web: nginx:1.27 trong shuttlebook-dev
PASS  shuttle-api: nginx:1.27 trong shuttlebook-dev
HOÃN  shuttle-reminder: CronJob, làm ở bài 2.4
PASS  shuttle-postgres: postgres:17 trong shuttlebook-dev
PASS  shuttle-redis: redis:7 trong shuttlebook-dev
-l app.kubernetes.io/part-of=shuttlebook  → shuttle-web, shuttle-api, shuttle-postgres, shuttle-redis
-l app.kubernetes.io/component=database → shuttle-postgres
Mốc 1 ĐẠT phần kiểm tĩnh</div>
<p>Trên cụm kind, quay về thư mục <code>lab-1-5</code>, áp tệp của bạn rồi lọc thử theo nhãn:</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n shuttlebook-dev apply -f chay/k8s-1-5-lab/moc-1/pods.yaml
kubectl --context kind-labflow -n shuttlebook-dev get pods -l app.kubernetes.io/part-of=shuttlebook
kubectl --context kind-labflow -n shuttlebook-dev get pods -l app.kubernetes.io/component=database</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> với ví dụ ShuttleBook, lệnh lọc thứ nhất liệt kê bốn Pod, lệnh thứ hai chỉ một Pod postgres. <strong>Đạt khi</strong> bộ kiểm tĩnh in ĐẠT với thư mục của bạn và danh sách trên cụm khớp danh sách bộ kiểm in ra.</p></div>
<h4>Chạy bộ kiểm cho đề tài của bạn</h4>
<p>Mốc 0 lưu bản thiết kế ở <code>docs/milestone-0-blueprint.yaml</code>, còn bộ kiểm lại đọc hai tệp tên <code>blueprint.yaml</code> và <code>pods.yaml</code> trong cùng một thư mục. Vì vậy cần gom chúng lại:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép bản thiết kế</span><span class="lz-d">docs/milestone-0-blueprint.yaml thành &lt;thư-mục-của-bạn&gt;/blueprint.yaml.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt pods.yaml cạnh nó</span><span class="lz-d">&lt;thư-mục-của-bạn&gt;/pods.yaml.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy bộ kiểm</span><span class="lz-d">node chay/k8s-1-5-lab/06-moc1.mjs &lt;thư-mục-của-bạn&gt;</span></div></div>
<p>Đứng ở thư mục <code>lab-1-5</code>. Ví dụ dưới đặt <code>&lt;thư-mục-của-bạn&gt;</code> là <code>my-milestone-1</code> và giả sử <code>pods.yaml</code> nằm ở gốc kho mã. Sửa <code>REPO</code> thành đường dẫn kho của bạn:</p>
<pre><code class="language-bash">REPO="$HOME/code/my-project"
MY_DIR="my-milestone-1"
mkdir -p "$MY_DIR"
cp "$REPO/docs/milestone-0-blueprint.yaml" "$MY_DIR/blueprint.yaml"
cp "$REPO/pods.yaml" "$MY_DIR/pods.yaml"
node chay/k8s-1-5-lab/06-moc1.mjs "$MY_DIR"</code></pre>
<p>Bộ kiểm lấy tên đề tài từ <code>project.name</code> trong bản thiết kế. Dịch vụ định làm CronJob phải ghi đúng <code>plannedK8sKind: CronJob</code> thì mới được hoãn.</p>
<p>Khi áp lên cụm, các lệnh <code>kubectl</code> ở trên <strong>phải đổi <code>shuttlebook</code> thành tên đề tài của bạn</strong> (đúng <code>project.name</code>), cả trong namespace lẫn nhãn <code>part-of</code>, và trỏ vào tệp của bạn. Gõ trong cùng cửa sổ terminal, sửa dòng đầu:</p>
<pre><code class="language-bash">TOPIC="shuttlebook"
kubectl --context kind-labflow -n "$TOPIC-dev" apply -f "$MY_DIR/pods.yaml"
kubectl --context kind-labflow -n "$TOPIC-dev" get pods -l "app.kubernetes.io/part-of=$TOPIC"
kubectl --context kind-labflow -n "$TOPIC-dev" get pods -l app.kubernetes.io/component=database</code></pre>
<div class="callout warn"><p><strong>Làm đề tài LabFlow?</strong> Các Pod ở mục 6 trùng tên và cùng namespace <code>labflow-dev</code>. <code>apply</code> đè lên chúng sẽ bị từ chối vì phần lớn <code>spec</code> của Pod không sửa được. Xoá Pod cũ của lab trước (dữ liệu thử trong Postgres mất theo):</p><pre><code class="language-bash">kubectl --context kind-labflow -n labflow-dev delete pod labflow-api labflow-postgres labflow-redis --ignore-not-found</code></pre></div>

<h3>11. 🚀 Thử thách thêm</h3>
<ul>
<li>Đổi <code>van-hanh.sh</code> để nhận tên context làm tham số và từ chối chạy nếu tên không bắt đầu bằng <code>kind-</code>.</li>
<li>Gắn thêm một Pod thứ hai mang đúng nhãn của <code>labflow-api</code> và đếm lại địa chỉ trong EndpointSlice. Giải thích điều vừa thấy dưới góc kẻ xấu.</li>
<li>Thêm vào hàm phân loại trường hợp <code>ErrImagePull</code> và một container Running nhưng <code>ready: false</code>; tự viết dữ liệu mẫu cho chúng.</li>
</ul>

<h3>12. 🏢 Ở công ty làm thế nào &amp; 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Ở công ty làm thế nào:</strong> manifest nằm trong Git và được review như mã. dev, staging, production tách namespace hoặc tách cụm. Production được cập nhật qua pipeline CI hoặc GitOps, không ai <code>apply</code> tay; dev thường chỉ có quyền đọc ở đó. Nhóm có runbook (sổ tay xử lý) cho CrashLoopBackOff và OOMKilled, và gần như không chạy Pod trần cho dịch vụ lâu dài.</p>
<p><strong>Intern/fresher — "Pod CrashLoopBackOff, bạn làm gì?"</strong> Trả lời mẫu: get để biết Pod và số lần restart, describe để đọc sự kiện và mã thoát, logs --previous để đọc lần chạy vừa chết, rồi mới sửa. Đào sâu: vì sao cần --previous? Cờ này lấy log của lần chạy trước, đúng lần đã chết; không có nó, bạn có thể đang đọc một lần chạy mới chưa kịp in lỗi. Lỗi hay gặp: "xoá Pod cho nó chạy lại".</p>
<p><strong>Intern/fresher — "Vì sao không nhét API và database vào một Pod?"</strong> Trả lời: chúng co giãn, cập nhật và hỏng độc lập; cùng Pod thì cùng node, cùng nhân bản. Đào sâu: khi nào hai container nên chung Pod? Khi cần chung đĩa tạm hoặc localhost và sống cùng nhau, như sidecar chép log. Lỗi hay gặp: coi Pod như một file Compose.</p>
<p><strong>1–2 năm — "Service không có phản hồi, Pod vẫn Running. Soi gì?"</strong> Trả lời: so selector với nhãn, kiểm namespace, xem EndpointSlice, kiểm targetPort và readiness. Đào sâu: vì sao API server không báo selector sai? Vì chọn 0 Pod là trạng thái hợp lệ, Pod có thể xuất hiện sau. Lỗi hay gặp: đổ cho DNS trước khi nhìn EndpointSlice.</p>
<p><strong>3+ năm — "Làm sao để người trong nhóm không apply nhầm production?"</strong> Trả lời: quyền theo vai, tách kubeconfig, triển khai qua pipeline có duyệt, lệnh ghi bắt buộc nêu context. Đào sâu: vì sao quy ước thôi chưa đủ? Vì người ta quên; phải chặn bằng quyền. Lỗi hay gặp: chỉ trả lời "cẩn thận hơn".</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Có nhiều cách đúng. Đây là một cách. Tệp <code>solution/10-labflow.yaml</code> (chép thêm <code>00-namespace.yaml</code> vào cùng thư mục <code>solution</code>):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
    env: dev
spec:
  initContainers:
    - name: log-forwarder
      image: busybox:1.36
      restartPolicy: Always
      command: ["sh", "-c", "trap 'exit 0' TERM; tail -n +1 -F /var/log/app/app.log &amp; wait"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
          readOnly: true
  containers:
    - name: api
      image: node:22-alpine
      imagePullPolicy: IfNotPresent
      command: ["node", "-e"]
      args:
        - |
          const http = require('node:http');
          const fs = require('node:fs');
          const log = (m) =&gt; {
            console.log(m);
            fs.appendFileSync(process.env.LOG_FILE, m + '&#92;n');
          };
          const server = http.createServer((req, res) =&gt; {
            log(req.method + ' ' + req.url);
            res.statusCode = req.url === '/healthz' ? 200 : 404;
            res.end(res.statusCode === 200 ? 'ok' : 'not found');
          });
          server.listen(Number(process.env.PORT), () =&gt; log('listening ' + process.env.PORT));
          process.on('SIGTERM', () =&gt; {
            log('SIGTERM: stop accepting, finish open requests');
            server.close(() =&gt; {
              log('closed');
              process.exit(0);
            });
          });
      env:
        - name: PORT
          value: "3000"
        - name: LOG_FILE
          value: /var/log/app/app.log
      ports:
        - name: http
          containerPort: 3000
      volumeMounts:
        - name: logs
          mountPath: /var/log/app
  volumes:
    - name: logs
      emptyDir: {}
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-postgres
  namespace: labflow-dev
  labels:
    app: labflow-postgres
    tier: data
    env: dev
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          value: "chi-dung-cho-kind-dev"
      ports:
        - containerPort: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-redis
  namespace: labflow-dev
  labels:
    app: labflow-redis
    tier: data
    env: dev
spec:
  containers:
    - name: redis
      image: redis:7
      ports:
        - containerPort: 6379
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-dev
spec:
  selector:
    app: labflow-api
    tier: backend
  ports:
    - port: 80
      targetPort: http</code></pre>
<p>Script <code>solution/van-hanh.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

kubectl --context kind-labflow -n labflow-dev apply -f 00-namespace.yaml
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml --dry-run=server
kubectl --context kind-labflow -n labflow-dev diff -f 10-labflow.yaml || [ $? -eq 1 ]
kubectl --context kind-labflow -n labflow-dev apply -f 10-labflow.yaml
kubectl --context kind-labflow -n labflow-dev get pods --show-labels</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/01-cham.mjs chay/k8s-1-5-lab/solution
node chay/k8s-1-5-lab/02-mo-phong.mjs chay/k8s-1-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 1.1–1.4
Thư mục chấm: chay/k8s-1-5-lab/solution
PASS  K1 mỗi Pod chỉ một ứng dụng chính (API, Postgres, Redis tách riêng)
PASS  K2 Postgres có POSTGRES_PASSWORD
PASS  K3 container chạy mãi trong initContainers phải là sidecar
PASS  K4 không có tên trường lạ trong container
PASS  K5 giá trị env phải là chuỗi
PASS  K6 mọi đối tượng ghi namespace, Service chọn trúng Pod
PASS  K7 tiến trình Node đứng PID 1 (không bọc sh hay npm)
PASS  K8 script vận hành an toàn
Kết quả: 8/8 kiểm tra đạt</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: init containers, sidecar, selectors
Giả định: lệnh có "tail -F" không bao giờ tự thoát. Không mô phỏng kéo ảnh, mạng, readiness.

Pod labflow-api (namespace: labflow-dev)
  init log-forwarder: sidecar, đã khởi động → đi tiếp
  container chính: api

Pod labflow-postgres (namespace: labflow-dev)
  container chính: postgres

Pod labflow-redis (namespace: labflow-dev)
  container chính: redis

Service labflow-api chọn {"app":"labflow-api","tier":"backend"}
  labflow-api: KHỚP
  labflow-postgres: loại — app: cần "labflow-api", Pod có "labflow-postgres"; tier: cần "backend", Pod có "data"
  labflow-redis: loại — app: cần "labflow-api", Pod có "labflow-redis"; tier: cần "backend", Pod có "data"
  Số Pod được chọn: 1</div>
<p>Hàm <code>solution/phan-loai.mjs</code>:</p>
<pre><code class="language-javascript">export function nextStep(pod) {
  const name = pod.metadata.name;
  const s = pod.status;
  if (s.phase === 'Succeeded') return 'ok';
  const containers = s.containerStatuses ?? [];

  const crashed = [...(s.initContainerStatuses ?? []), ...containers]
    .find((c) =&gt; c.state.waiting?.reason === 'CrashLoopBackOff');
  if (crashed) return &#96;logs &#36;{name} -c &#36;{crashed.name} --previous&#96;;

  const waitingInit = containers.some((c) =&gt; c.state.waiting?.reason === 'PodInitializing');
  const init = (s.initContainerStatuses ?? []).find((c) =&gt; !c.ready &amp;&amp; c.state.running);
  if (waitingInit &amp;&amp; init) return &#96;logs &#36;{name} -c &#36;{init.name}&#96;;

  if (s.phase === 'Running' &amp;&amp; containers.every((c) =&gt; c.ready)) return 'ok';
  return &#96;describe pod &#36;{name}&#96;;
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/04-cham-phan-loai.mjs chay/k8s-1-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — dữ liệu Pod mẫu tự soạn, không phải output kubectl
Chấm: chay/k8s-1-5-lab/solution/phan-loai.mjs
PASS  api       phase=Running    bạn chọn: ok
PASS  worker    phase=Running    bạn chọn: logs worker -c worker --previous
PASS  web       phase=Pending    bạn chọn: describe pod web
PASS  report    phase=Pending    bạn chọn: describe pod report
PASS  importer  phase=Pending    bạn chọn: logs importer -c wait-db
PASS  migrate   phase=Succeeded  bạn chọn: ok
Kết quả: 6/6 Pod đúng</div>
<p>Cuối cùng, kiểm app tắt êm mà không cần cụm. Chương trình <code>05-chay-api-trong-manifest.mjs</code> đọc tệp YAML bằng js-yaml, lấy <em>đúng đoạn mã trong <code>args</code></em>, chạy bằng Node ở cổng 19901, gọi hai request rồi gửi SIGTERM:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { spawn } from 'node:child_process';
import yaml from 'js-yaml';

const docs = yaml.loadAll(fs.readFileSync('chay/k8s-1-5-lab/solution/10-labflow.yaml', 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
const api = docs[0].spec.containers[0];

fs.mkdirSync('tmp', { recursive: true });
const logFile = 'tmp/lab-1-5-app.log';
fs.rmSync(logFile, { force: true });
// Đúng mã trong manifest; trên máy bạn chỉ đổi PORT và LOG_FILE
const child = spawn(process.execPath, ['-e', api.args[0]], {
  env: { ...process.env, PORT: '19901', LOG_FILE: logFile },
});
const killTimer = setTimeout(() =&gt; child.kill('SIGKILL'), 10000);
let started;
const ready = new Promise((resolve) =&gt; (started = resolve));
child.stdout.on('data', (d) =&gt; { process.stdout.write(&#96;[app] &#36;{d}&#96;); started(); });
child.stderr.on('data', (d) =&gt; process.stdout.write(&#96;[err] &#36;{d}&#96;));
const exited = new Promise((resolve) =&gt; child.on('exit', (code, signal) =&gt; resolve({ code, signal })));
try {
  await ready;
  for (const url of ['/healthz', '/khong-co']) {
    const r = await fetch(&#96;http://127.0.0.1:19901&#36;{url}&#96;, { headers: { connection: 'close' } });
    console.log(&#96;GET &#36;{url} -&gt; &#36;{r.status} &#36;{await r.text()}&#96;);
  }
  console.log('gửi SIGTERM (như kubelet khi xoá Pod)');
  child.kill('SIGTERM');
  const { code, signal } = await exited;
  console.log(&#96;tiến trình thoát: code=&#36;{code} signal=&#36;{signal}&#96;);
  console.log(&#96;số dòng trong tệp log mà sidecar sẽ tail: &#36;{fs.readFileSync(logFile, 'utf8').trim().split('&#92;n').length}&#96;);
} finally {
  clearTimeout(killTimer);
  child.kill('SIGKILL');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-1-5-lab/05-chay-api-trong-manifest.mjs</code></pre>
<div class="out">đọc được: Pod/labflow-api
đọc được: Pod/labflow-postgres
đọc được: Pod/labflow-redis
đọc được: Service/labflow-api
[app] listening 19901
[app] GET /healthz
GET /healthz -&gt; 200 ok
[app] GET /khong-co
GET /khong-co -&gt; 404 not found
gửi SIGTERM (như kubelet khi xoá Pod)
[app] SIGTERM: stop accepting, finish open requests
[app] closed
tiến trình thoát: code=0 signal=null
số dòng trong tệp log mà sidecar sẽ tail: 5</div>
<p>Đây là một lần chạy trên máy soạn (macOS arm64, Node 26.8.1). <code>code=0</code> nghĩa là app tự đóng, không bị giết cưỡng bức. Thứ không được kiểm ở đây: việc app có thật sự là PID 1 trong container, chuyện đó chỉ thấy trên cụm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Sao <code>starter</code> thành <code>myfix</code>. Chỉ sửa K6, chạy <code>01-cham.mjs chay/k8s-1-5-lab/myfix</code> và <code>02-mo-phong.mjs</code>. Ghi lại số Pod Service chọn trước và sau.</li>
<li>Đoán trước kết quả: bỏ <code>restartPolicy: Always</code> khỏi <code>log-forwarder</code> trong bản đã sửa thì dòng "container chính" in gì? Rồi chạy để so.</li>
<li>Đổi <code>PORT</code> thành số không ngoặc kép, chạy bộ chấm, đọc dòng K5; trên cụm, thử <code>--dry-run=server</code> để thấy API server từ chối.</li>
<li>Sửa <code>phan-loai.mjs</code> tới khi đủ 6/6.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-cham.mjs</code> in <code>8/8 kiểm tra đạt</code> với thư mục <code>myfix</code>, <code>04-cham-phan-loai.mjs</code> in <code>6/6 Pod đúng</code>, và bạn nói được thành lời lỗi nào API server bắt, lỗi nào nó không bắt.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Manifest (bản khai)</span><span class="v">Tệp mô tả đối tượng bạn muốn có.</span></div>
<div class="kv"><span class="k">Sidecar (container phụ đi kèm)</span><span class="v">Init container có restartPolicy: Always, chạy song song với app.</span></div>
<div class="kv"><span class="k">PID 1 (tiến trình số một)</span><span class="v">Tiến trình đầu của container, nơi tín hiệu dừng được gửi tới.</span></div>
<div class="kv"><span class="k">Selector (câu chọn theo nhãn)</span><span class="v">Điều kiện để Service hay lệnh -l chọn đối tượng.</span></div>
<div class="kv"><span class="k">EndpointSlice (danh sách địa chỉ)</span><span class="v">Nơi cụm ghi địa chỉ các Pod đứng sau một Service.</span></div>
<div class="kv"><span class="k">dry-run=server (chạy thử phía máy chủ)</span><span class="v">API server kiểm đầy đủ nhưng không lưu.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý)</span><span class="v">Các bước làm sẵn khi một loại sự cố xảy ra.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một Pod một ứng dụng chính; sidecar chỉ cho việc sống cùng app.</li>
<li>Việc chạy mãi mà đặt làm init container thường thì app không bao giờ tới lượt.</li>
<li>Sai tên trường, sai kiểu thì API server từ chối; sai selector thì không ai báo.</li>
<li>Lọc theo phase bỏ sót CrashLoopBackOff; hãy đọc trạng thái từng container.</li>
<li>Lệnh ghi phải rõ context và namespace, và xem trước bằng dry-run=server và diff.</li>
<li>Pod trần không được dựng lại khi bị xoá; đó là việc của Chương 2.</li>
</ul>
<p>Tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-6-quiz">1.6 — Kiểm tra Chương 1</a>, rồi <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1 — Deployment và ReplicaSet</a>. Lộ trình đầy đủ: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sidecar Containers</span><span class="lc-sub">Quy tắc khởi động và tắt của sidecar gốc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle</span><span class="lc-sub">Phase, trạng thái container, CrashLoopBackOff.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl reference</span><span class="lc-sub">Tra cú pháp get, describe, logs, diff, port-forward.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật, có Pi-Day của Reddit.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "k8s-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống tổng hợp Chương 1: sidecar và CrashLoopBackOff, soi Pod và context của kubectl, kiểm manifest, label selector và ranh giới của namespace.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Chapter 1 Quiz</span>
<h2>If you can predict what the cluster will do, Chapter 1 has stuck</h2>
<p class="lead">Eight questions on Pods, <code>kubectl</code>, manifests, labels and namespaces, in lesson order, mostly small situations from the LabFlow project. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Lesson 2.1 — Deployments</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory first, without a cluster and without reopening the lessons. For each question ask: <em>which part handles this</em> — <code>kubectl</code> on your machine, the API server (the single front door of the cluster), or the kubelet (the agent on each node)? Afterwards, read the explanation of every question, including the ones you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can tell a classic init container (setup container that must finish) from a native sidecar (helper container that keeps running), and say in which order they start.</li>
<li>I can describe CrashLoopBackOff (growing wait between restarts) and what happens between SIGTERM (the polite stop signal) and SIGKILL (the forced kill).</li>
<li>I can inspect a broken Pod in a sensible order: <code>get</code> → <code>describe</code> → <code>logs --previous</code>, and I know why filtering on phase alone is not enough.</li>
<li>I can say which cluster and namespace a command will reach, from the context (cluster + identity + default namespace) and the flags I typed.</li>
<li>I can tell which manifest mistakes are caught on my machine, which by the API server, and which by nobody at submit time.</li>
<li>I can predict which objects a label selector (a condition on labels) picks, and list what a namespace does <em>not</em> protect.</li>
</ul>

<h3>Chapter 1 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 1.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pods</a></span><span class="lz-d">Shared network and volumes, init containers and sidecars, phases, restarts, graceful shutdown.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 1.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Daily kubectl</a></span><span class="lz-d">An HTTP client of the API server: context, get, describe, logs, exec, jsonpath.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 1.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Manifests</a></span><span class="lz-d">apiVersion, kind, metadata, spec; kubectl explain; client checks versus server checks.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 1.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">Labels and namespaces</a></span><span class="lz-d">Selectors, EndpointSlice (the list of Pod addresses behind a Service), ResourceQuota, separating environments.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 1.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">Lab 1 &amp; Milestone 1</a></span><span class="lz-d">Repair a half-finished set of manifests, then run the first Pods of your own project.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — "no error was printed, so it is correct".</strong> In this chapter, silence proves very little. A command can reach another cluster, an empty query result can be a typo in a field name, a file can be accepted on your machine and refused by the server, and a valid object can still do nothing useful. How to avoid it: name the context and namespace on write commands, then <em>look at the real state</em> after every change.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS, and that stays a reasonable choice. The habits tested here still apply there: know which target a command hits, read the logs of the run that died, keep configuration in reviewed files. Bare Pods alone would not have prevented the 18/08/2026 outage (a wrongly built backend image, about seven minutes of 502). Kubernetes starts to pay off when you need several machines, several replicas and several people deploying.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Review phases, container states, restart delays and Pod termination.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Labels and Selectors</span><span class="lc-sub">Check exactly what each selector operator picks.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl Reference</span><span class="lc-sub">Look up the flags used in this chapter.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra Chương 1</span>
<h2>Đoán đúng cụm sẽ làm gì nghĩa là Chương 1 đã đọng lại</h2>
<p class="lead">Tám câu về Pod, <code>kubectl</code>, manifest (tệp khai báo), nhãn và namespace (không gian tên), theo thứ tự bài, đa số là tình huống nhỏ của dự án LabFlow. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Bài 2.1 — Deployment</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ trước, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi: <em>ai đang xử lý việc này</em> — <code>kubectl</code> trên máy bạn, API server (máy chủ giao diện, cửa duy nhất vào cụm), hay kubelet (tác nhân chạy trên mỗi node)? Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được init container cổ điển (container chuẩn bị, phải làm xong) với native sidecar (sidecar gốc: container phụ chạy kèm suốt), và nói được thứ tự khởi động.</li>
<li>Tôi mô tả được CrashLoopBackOff (chờ lâu dần giữa các lần bật lại) và chuyện gì diễn ra từ SIGTERM (tín hiệu xin dừng) tới SIGKILL (giết cưỡng bức).</li>
<li>Tôi soi được một Pod hỏng theo thứ tự có lý: <code>get</code> → <code>describe</code> → <code>logs --previous</code>, và biết vì sao chỉ lọc theo phase (pha, trạng thái tổng) là chưa đủ.</li>
<li>Tôi nói được một lệnh sẽ tới cụm nào, namespace nào, dựa vào context (ngữ cảnh: cụm + danh tính + namespace mặc định) và các cờ đã gõ.</li>
<li>Tôi chỉ ra được lỗi manifest nào bị bắt ngay trên máy, lỗi nào API server bắt, lỗi nào không ai bắt lúc nộp.</li>
<li>Tôi đoán được selector (bộ chọn: điều kiện trên nhãn) sẽ chọn những đối tượng nào, và kể được những thứ namespace <em>không</em> bảo vệ.</li>
</ul>

<h3>Mạch kiến thức Chương 1 — ôn nhanh</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 1.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Pod</a></span><span class="lz-d">Chung mạng và volume, init container và sidecar, phase, khởi động lại, tắt êm.</span></div>
<div class="lz-step"><span class="lz-k">Bài 1.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">kubectl hằng ngày</a></span><span class="lz-d">Một HTTP client của API server: context, get, describe, logs, exec, jsonpath.</span></div>
<div class="lz-step"><span class="lz-k">Bài 1.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Manifest</a></span><span class="lz-d">apiVersion, kind, metadata, spec; kubectl explain; kiểm phía máy bạn khác kiểm phía máy chủ.</span></div>
<div class="lz-step"><span class="lz-k">Bài 1.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">Nhãn và namespace</a></span><span class="lz-d">Selector, EndpointSlice (danh sách địa chỉ Pod đứng sau một Service), ResourceQuota (hạn mức tài nguyên), tách môi trường.</span></div>
<div class="lz-step"><span class="lz-k">Bài 1.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-1-5-lab">Lab 1 và Mốc dự án 1</a></span><span class="lz-d">Sửa bộ manifest bàn giao dở dang, rồi chạy những Pod đầu tiên của đề tài bạn.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — "không báo lỗi tức là đúng".</strong> Trong chương này, im lặng chứng minh được rất ít. Lệnh có thể bay sang cụm khác, truy vấn ra rỗng có thể do gõ sai tên trường, một tệp qua được trên máy bạn vẫn có thể bị máy chủ từ chối, và một đối tượng hợp lệ vẫn có thể chẳng làm được việc gì. Cách tránh: lệnh ghi thì nêu rõ context và namespace, rồi <em>nhìn trạng thái thật</em> sau mỗi thay đổi.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web đang chạy Docker Compose trên một VPS, và đó vẫn là lựa chọn hợp lý. Các thói quen được kiểm ở đây vẫn dùng được ở đó: biết lệnh đánh vào đích nào, đọc log của đúng lần chạy đã chết, giữ cấu hình trong tệp có người review. Riêng Pod trần không chặn được sự cố 18/08/2026 (ảnh backend dựng sai, API trả 502 khoảng bảy phút). Kubernetes bắt đầu đáng giá khi bạn cần nhiều máy, nhiều bản sao và nhiều người cùng deploy.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Vòng đời Pod</span><span class="lc-sub">Ôn phase, trạng thái container, độ trễ khởi động lại và cách Pod bị tắt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Nhãn và bộ chọn</span><span class="lc-sub">Kiểm lại từng toán tử chọn đúng những gì.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Tra cứu lệnh kubectl</span><span class="lc-sub">Tra các cờ đã dùng trong chương.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A LabFlow Pod lists log-forwarder under spec.initContainers, running \"tail -F\" with no restartPolicy of its own. The nginx:1.27 app is under spec.containers. Images pull fine. What do you see?|||Một Pod LabFlow khai log-forwarder trong spec.initContainers, chạy \"tail -F\" và không có restartPolicy riêng. App nginx:1.27 nằm trong spec.containers. Ảnh kéo về bình thường. Bạn sẽ thấy gì?",
            "options": [
              "Both containers run side by side, because any init container that never exits is automatically treated as a sidecar|||Hai container chạy song song, vì init container nào không tự thoát thì được tự động coi là một sidecar",
              "The Pod stays in the init stage and the app never starts, since this init container never finishes|||Pod đứng ở giai đoạn init và app không bao giờ khởi động, vì init container này không bao giờ xong",
              "The API server rejects the manifest, because init containers may not run long-lived commands|||API server từ chối manifest, vì init container không được phép chạy lệnh sống lâu",
              "The kubelet stops log-forwarder after 30 seconds and then starts the app container as normal|||Kubelet dừng log-forwarder sau 30 giây rồi khởi động container app như bình thường"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A classic init container must exit with code 0 before the next step starts; \"tail -F\" never does, so the status stays at Init:0/1. Adding restartPolicy: Always to that init container turns it into a native sidecar. The first option is the tempting one, but Kubernetes does not guess sidecars from behaviour — you have to declare it. The 30 seconds is the termination grace period and has nothing to do with init.|||Init container cổ điển phải thoát mã 0 thì bước sau mới chạy; \"tail -F\" không bao giờ thoát nên trạng thái đứng ở Init:0/1. Thêm restartPolicy: Always vào chính init container đó thì nó thành native sidecar. Phương án đầu hấp dẫn nhất nhưng sai: Kubernetes không đoán sidecar theo hành vi, bạn phải khai ra. Còn 30 giây là thời gian ân hạn khi tắt Pod, không liên quan tới init."
          },
          {
            "question": "A bare Pod (restartPolicy: Always) has an app that exits with code 1 right after every start. You come back much later and it shows CrashLoopBackOff. Which statement is right?|||Một Pod trần (restartPolicy: Always) có app cứ khởi động xong là thoát mã 1. Rất lâu sau bạn quay lại, thấy CrashLoopBackOff. Câu nào đúng?",
            "options": [
              "The Pod has been moved to another healthy node several times, receiving a brand new Pod IP address on each move|||Pod đã được chuyển sang node khoẻ khác nhiều lần, và sau mỗi lần chuyển lại nhận một địa chỉ IP Pod mới",
              "The kubelet has given up after a fixed number of attempts, and the Pod phase is now Failed|||Kubelet đã bỏ cuộc sau một số lần thử cố định, và phase của Pod lúc này là Failed",
              "The kubelet retries every 10 seconds at a steady pace until somebody deletes the Pod|||Kubelet cứ đều đặn 10 giây bật lại một lần cho tới khi có người xoá Pod",
              "Restarts continue on the same node with the same Pod IP, and the wait has grown to at most 300 seconds|||Container vẫn được bật lại trên cùng node, cùng IP Pod, và thời gian chờ đã tăng tới trần 300 giây"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "By default the first restart is immediate, then the delay grows 10s, 20s, 40s and so on up to 300 seconds; it resets after the container runs cleanly for 10 minutes. The kubelet restarts the container inside the same Pod, so node and IP do not change. The \"gives up\" option is wrong: with Always there is no retry limit.|||Mặc định lần bật lại đầu là ngay lập tức, sau đó độ trễ tăng 10s, 20s, 40s… tới trần 300 giây; container chạy ổn đủ 10 phút thì đặt lại. Kubelet bật lại container bên trong chính Pod đó nên node và IP không đổi. Phương án \"bỏ cuộc\" sai: với Always không có giới hạn số lần thử."
          },
          {
            "question": "You run get pods with --field-selector=status.phase!=Running and the notification worker is not listed. Plain get pods shows it as CrashLoopBackOff with 4 restarts. What explains this, and what do you check next?|||Bạn chạy get pods với --field-selector=status.phase!=Running và không thấy worker gửi thông báo. Còn get pods thường thì hiện nó CrashLoopBackOff, đã khởi động lại 4 lần. Vì sao, và soi tiếp bằng gì?",
            "options": [
              "Its phase is still Running; read describe for the events and logs --previous for the run that died|||Phase của nó vẫn là Running; đọc describe để xem sự kiện và logs --previous để xem lần chạy đã chết",
              "Its phase is CrashLoopBackOff, which the filter cannot match; open a shell in it with exec -it|||Phase của nó là CrashLoopBackOff nên bộ lọc không khớp được; mở shell bên trong bằng exec -it",
              "The list is cached on your laptop; clear the cache and then delete the Pod so it starts again|||Danh sách bị lưu tạm trên laptop; xoá bộ nhớ tạm rồi xoá Pod để nó chạy lại từ đầu",
              "The filter only reads the default namespace; add -A, then follow the current output with logs -f|||Bộ lọc chỉ đọc namespace default; thêm -A, rồi theo dõi output hiện tại bằng logs -f"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "CrashLoopBackOff is not one of the five Pod phases (Pending, Running, Succeeded, Failed, Unknown); it is the waiting reason of a container, and the Pod usually keeps phase Running. describe shows events and the last state, and logs --previous reads the crashed run. The second option sounds right but mixes up phase with container state. The field filter uses the same namespace as any other get.|||CrashLoopBackOff không nằm trong năm Pod phase (Pending, Running, Succeeded, Failed, Unknown); đó là lý do chờ của một container, còn Pod thường vẫn mang phase Running. describe cho xem sự kiện và trạng thái lần trước, logs --previous đọc đúng lần đã chết. Phương án thứ hai nghe có lý nhưng lẫn phase với trạng thái container. Bộ lọc theo trường dùng cùng namespace như mọi lệnh get khác."
          },
          {
            "question": "Terminal A has been used on the kind cluster all morning. In terminal B, which shares the same kubeconfig file, you run use-context prod. Back in terminal A you type: kubectl delete pod labflow-api. Where does it go?|||Terminal A dùng cụm kind cả buổi sáng. Ở terminal B, dùng chung tệp kubeconfig, bạn chạy use-context prod. Quay lại terminal A, bạn gõ: kubectl delete pod labflow-api. Lệnh đi đâu?",
            "options": [
              "To the kind cluster, because each terminal keeps a private copy of the current context until that window is closed|||Tới cụm kind, vì mỗi terminal giữ một bản context hiện tại của riêng nó cho tới khi cửa sổ đó được đóng lại",
              "Nowhere: kubectl notices the context changed and asks you to confirm before deleting|||Không đi đâu cả: kubectl nhận ra context đã đổi và hỏi bạn xác nhận trước khi xoá",
              "To the prod cluster, because current-context is stored in the shared file that both terminals read|||Tới cụm prod, vì current-context được ghi trong tệp dùng chung mà cả hai terminal cùng đọc",
              "To both clusters, because the two contexts are now merged into the one kubeconfig file|||Tới cả hai cụm, vì hai context giờ đã được gộp trong cùng một tệp kubeconfig"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "use-context rewrites current-context in the kubeconfig file, so every terminal using that file follows. A delete does not ask for confirmation by default. For write commands, pass --context and -n explicitly, keep the production kubeconfig in a separate file, and keep production rights read-only. The first option is exactly the false belief that causes the accident.|||use-context ghi lại current-context vào tệp kubeconfig, nên mọi terminal dùng tệp đó đều đổi theo. Lệnh delete mặc định không hỏi lại. Với lệnh ghi, hãy nêu rõ --context và -n, để kubeconfig production ở tệp riêng, và chỉ cấp quyền đọc trên production. Phương án đầu chính là niềm tin sai gây ra tai nạn."
          },
          {
            "question": "In a Pod file one container has two lines: image: nginx:1.27 and, further down, image: nginx:1.28. The team wants this mistake blocked before it reaches the cluster. Which check will actually catch it?|||Trong một tệp Pod, một container có hai dòng: image: nginx:1.27 và phía dưới là image: nginx:1.28. Nhóm muốn chặn lỗi này trước khi tới cụm. Phép kiểm nào thật sự bắt được?",
            "options": [
              "kubectl apply --dry-run=server, since the API server receives the original file and validates every line written in it|||kubectl apply --dry-run=server, vì API server nhận nguyên tệp gốc và kiểm từng dòng đã viết trong đó",
              "kubectl create with --dry-run=client -o yaml, since the client refuses to build duplicate keys|||kubectl create với --dry-run=client -o yaml, vì client từ chối dựng khoá trùng",
              "kubectl diff, since it compares your text file line by line with the object in the cluster|||kubectl diff, vì nó so từng dòng chữ trong tệp với đối tượng trên cụm",
              "A YAML linter or strict YAML parser run on the file itself, on your machine or in CI|||Một linter YAML hoặc bộ đọc YAML nghiêm chạy trên chính tệp đó, ở máy bạn hoặc trong CI"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "kubectl turns the YAML into JSON before sending it, and the duplicate key is merged there: the later value wins, so the server receives a single, perfectly valid image field. Only a tool that reads the original file can see both lines. Server-side dry run is the tempting answer and is great for unknown fields and wrong types, but not for this. diff compares objects, not your text.|||kubectl đổi YAML sang JSON trước khi gửi, và khoá trùng bị gộp ngay ở đó: giá trị sau thắng, nên máy chủ chỉ nhận một trường image hoàn toàn hợp lệ. Chỉ công cụ đọc tệp gốc mới thấy cả hai dòng. dry-run phía máy chủ là đáp án hấp dẫn, rất tốt cho trường lạ và sai kiểu, nhưng không bắt được ca này. diff so đối tượng chứ không so chữ trong tệp."
          },
          {
            "question": "A teammate writes an env entry as name: BAT_THONG_BAO and value: yes, without quotes, then applies the file with kubectl and default validation. What is the outcome and the fix?|||Bạn cùng nhóm viết một mục env gồm name: BAT_THONG_BAO và value: yes, không ngoặc kép, rồi apply bằng kubectl với kiểm tra mặc định. Kết quả và cách sửa là gì?",
            "options": [
              "The request is rejected because kubectl reads yes as a boolean and the field needs a string; write \"yes\"|||Yêu cầu bị từ chối vì kubectl đọc yes thành đúng/sai mà trường này cần chuỗi; hãy viết \"yes\"",
              "The Pod is created and the app receives the text yes, because every env value is always kept exactly as it was typed|||Pod được tạo và app nhận đúng chữ yes, vì mọi giá trị trong env luôn được giữ nguyên y như lúc bạn gõ vào tệp",
              "The Pod is created but the app receives the text true, converted silently by the API server|||Pod được tạo nhưng app nhận chữ true, do API server lặng lẽ chuyển đổi",
              "The file fails as a YAML syntax error with a line number; the fix is to indent value further|||Tệp bị báo lỗi cú pháp YAML kèm số dòng; cách sửa là thụt value vào sâu hơn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The YAML reader used by kubectl follows the older YAML 1.1 typing rules, where unquoted yes is a boolean. env.value only accepts a string, so nothing is stored. Quoting fixes it. The second option is tempting because some libraries (js-yaml 4, for example) do keep yes as text — so a check written in Node may not see what the cluster receives.|||Bộ đọc YAML mà kubectl dùng theo luật kiểu cũ YAML 1.1, trong đó yes không ngoặc kép là đúng/sai. env.value chỉ nhận chuỗi nên không có gì được lưu. Đặt ngoặc kép là xong. Phương án thứ hai hấp dẫn vì có thư viện (ví dụ js-yaml 4) giữ yes là chữ — nên phép kiểm viết bằng Node có thể không thấy đúng thứ cụm nhận."
          },
          {
            "question": "One namespace holds three Pods: api-prod (env=prod), api-dev (env=dev) and go-loi (no env label at all). You run: kubectl delete pods -l 'env!=prod'. Which Pods are deleted?|||Một namespace có ba Pod: api-prod (env=prod), api-dev (env=dev) và go-loi (không hề có nhãn env). Bạn chạy: kubectl delete pods -l 'env!=prod'. Những Pod nào bị xoá?",
            "options": [
              "Only api-dev, because a Pod without the env key cannot be compared with prod|||Chỉ api-dev, vì Pod không có khoá env thì không thể đem so với prod",
              "Only go-loi, because the != operator targets objects where the key is missing|||Chỉ go-loi, vì toán tử != nhắm vào đối tượng bị thiếu khoá",
              "Both api-dev and go-loi, because != also matches objects that do not have the key|||Cả api-dev và go-loi, vì != khớp cả những đối tượng không có khoá đó",
              "All three, because a negative selector cannot be used to limit a delete command|||Cả ba, vì selector phủ định không dùng được để giới hạn lệnh xoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "!= (like notin) selects objects whose value differs AND objects that lack the key. To mean \"has env, and it is not prod\", write env,env!=prod. The first option is the intuitive and dangerous one: it forgets the unlabelled Pod. Before deleting by selector, run get with the same selector and namespace and read the list.|||!= (cũng như notin) chọn đối tượng có giá trị khác VÀ cả đối tượng không có khoá. Muốn nói \"có env, và env khác prod\" thì viết env,env!=prod. Phương án đầu là phản xạ tự nhiên và nguy hiểm: nó quên Pod không gắn nhãn. Trước khi xoá theo selector, hãy chạy get với đúng selector, đúng namespace và đọc danh sách."
          },
          {
            "question": "A cluster has namespaces dev and prod and no NetworkPolicy. A test script in a dev Pod calls http://labflow-api.prod, a healthy Service in prod. What should you expect?|||Một cụm có hai namespace dev và prod, không có NetworkPolicy nào. Một script thử trong Pod ở dev gọi http://labflow-api.prod, một Service đang khoẻ ở prod. Bạn nên chờ đợi điều gì?",
            "options": [
              "The name does not resolve, because a Service is only visible inside its own namespace|||Tên không phân giải được, vì Service chỉ nhìn thấy bên trong namespace của nó",
              "The call gets through, because a namespace separates names but does not block traffic by itself|||Lời gọi đi tới nơi, vì namespace tách tên gọi chứ tự nó không chặn lưu lượng",
              "The call is refused by RBAC, because dev identities have no rights on objects in prod|||Lời gọi bị RBAC từ chối, vì danh tính bên dev không có quyền trên đối tượng ở prod",
              "The call is refused unless both namespaces have a ResourceQuota that allows the traffic|||Lời gọi bị từ chối trừ khi cả hai namespace có ResourceQuota cho phép lưu lượng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Within one namespace the short name labflow-api is enough; across namespaces you add the namespace name, and the network is open by default. Blocking it needs a NetworkPolicy and a network plugin that enforces it. RBAC (role-based permissions) governs requests to the Kubernetes API, not your app's HTTP calls; ResourceQuota limits resources, not traffic.|||Trong cùng namespace gọi tên ngắn labflow-api là đủ; sang namespace khác thì thêm tên namespace, và mạng mặc định mở. Muốn chặn cần NetworkPolicy (luật mạng) và plugin mạng thực thi nó. RBAC (phân quyền theo vai) quản các yêu cầu tới API của Kubernetes chứ không quản lời gọi HTTP giữa app; ResourceQuota giới hạn tài nguyên, không giới hạn lưu lượng."
          }
        ]
      },
    },
  ],
};
