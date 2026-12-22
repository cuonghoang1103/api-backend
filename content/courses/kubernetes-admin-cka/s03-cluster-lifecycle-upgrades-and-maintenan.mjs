/**
 * kubernetes-admin-cka — Chapter 3 — Cluster lifecycle: upgrades and maintenance / Chương 3 — Vòng đời cụm: nâng cấp và bảo trì
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T05:49. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Cluster lifecycle: upgrades and maintenance|||Chương 3 — Vòng đời cụm: nâng cấp và bảo trì",
  description: "Nâng cấp mà ứng dụng không biết.",
  lessons: [
    {
      title: "3.1 — Version skew policy and release cadence: what may differ from what|||3.1 — Chính sách lệch phiên bản và nhịp phát hành: thành phần nào được lệch thành phần nào",
      slug: "cka-3-1-lech-phien-ban",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc bảng lệch phiên bản của Kubernetes (kubelet được cũ hơn apiserver tối đa 3 bản, kubectl ±1, mỗi lần chỉ nâng một minor), tính lịch hỗ trợ 12+2 tháng và tìm API bị gỡ trong ghi chú phát hành — có máy kiểm lệch, bộ mô phỏng thứ tự nâng và máy quét manifest chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Cluster lifecycle</span>
<h2>How much older than the apiserver each component may be — and why you can only upgrade one minor version at a time</h2>
<p class="lead">A Kubernetes cluster is not one program but <strong>several programs, each with its own version number</strong> (kube-apiserver, kubelet, kube-proxy, controller-manager, scheduler, kubectl, kubeadm). The project publishes a rulebook saying <em>which component may differ from which by how many versions</em>, a steady release rhythm, and a support window for each release. This lesson teaches you to read that rulebook, work out the upgrade calendar of a cluster, and find out where to look for "this API is going away" <em>before</em> you press upgrade. Every idea comes with a small program to retype and commands to check on your own cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-3-1-lech-phien-ban/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-3-1-lech-phien-ban/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: the control plane (the management office) is kube-apiserver (the single front desk), etcd (the master ledger), the scheduler (the room allocator) and the controller-manager (the floor supervisors); every node has a kubelet (the floor manager). And in <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tags and semantic versioning</a> you already read <code>x.y.z</code> as <em>major.minor.patch</em>; Kubernetes reads it the same way.</p></div>
<p>You already know the cluster has many parts. This lesson answers four questions an administrator meets on the very first day of an "upgrade" task: (1) how many versions may each part differ from kube-apiserver? (2) why can you only upgrade one minor version at a time, and in what order? (3) how long is a minor version supported, and how many new ones come each year? (4) where do you read the release notes to learn which API or flag is about to vanish? <em>Running</em> the upgrade command (<code>kubeadm upgrade</code>) is left to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>, draining nodes to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>; this lesson is the <strong>rules of the game</strong>, because without the rules every later command is just memorised.</p>
<p>Everyday analogy: the building has a <strong>front desk</strong> (kube-apiserver) that uses the newest set of forms. The floor managers and supervisors may hold forms a few editions old and still do their job, but <em>nobody may hold a form newer than the front desk</em> — the desk cannot read it yet. This whole lesson is "how many editions older is allowed".</p>

<h3>2. Reading a version number: what <code>1.37.4</code> means</h3>
<p>According to the <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">Version Skew Policy page</a>, a Kubernetes version is written <code>x.y.z</code> — <strong>x</strong> major, <strong>y</strong> minor, <strong>z</strong> patch — in Semantic Versioning terms. In practice you only ever see <code>1.</code> at the front, so people say "version 1.37" for the <em>minor</em> version. Every skew rule in this lesson counts only <strong>the y number</strong>: kubelet 1.34.13 against apiserver 1.37.4 is "3 versions behind" (37 − 34), whatever z is.</p>
<table><thead><tr><th>Part</th><th>Meaning</th><th>Example on a cluster today (read 10 Dec 2026)</th></tr></thead><tbody>
<tr><td>x — major</td><td>Still 1 today</td><td><code>1</code>.37.4</td></tr>
<tr><td>y — minor</td><td>New features, APIs deprecated/removed; <strong>the unit of every skew rule</strong></td><td>1.<code>37</code>.4 (1.36 and 1.35 are also supported)</td></tr>
<tr><td>z — patch</td><td>Bug and security fixes; no feature change; arrives regularly</td><td>1.37.<code>4</code> (released 8 Dec 2026), 1.36.8, 1.35.12</td></tr>
</tbody></table>
<p>Two details worth remembering from the <a href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">Patch Releases page</a>: the typical patch cadence is <strong>monthly</strong> (the first patches of a new minor often come faster, 1–2 weeks apart); and urgent patches may ship outside the cadence for critical bugs. So "upgrading a patch" is <em>frequent and low-risk</em>, while "upgrading a minor" is <em>planned and carries API risk</em> — two very different jobs, do not merge them in your head.</p>

<h3>3. The "who may differ from whom" table: kube-apiserver in the middle</h3>
<p>An easy rule: <strong>kube-apiserver is the centre</strong>; every other component is placed relative to it. Below is the policy page's table (read 10 Dec 2026), condensed:</p>
<table><thead><tr><th>Component</th><th>Rule relative to kube-apiserver</th><th>With apiserver 1.37 the allowed versions are</th></tr></thead><tbody>
<tr><td>kube-apiserver (several in an HA cluster)</td><td>Newest and oldest in the group differ by <strong>at most 1</strong> minor</td><td>1.37 and 1.36</td></tr>
<tr><td>kubelet</td><td><strong>Must not be newer</strong> than the apiserver; may be up to <strong>3</strong> minor versions older (kubelet &lt; 1.25: only 2)</td><td>1.37, 1.36, 1.35, 1.34</td></tr>
<tr><td>kube-proxy</td><td>Same as kubelet; and within 3 (older or newer) of the kubelet on the same node</td><td>1.37 … 1.34</td></tr>
<tr><td>controller-manager, scheduler, cloud-controller-manager</td><td>Not newer than the apiserver they talk to; expected to match, may be <strong>1</strong> older (to allow live upgrades)</td><td>1.37 and 1.36</td></tr>
<tr><td>kubectl</td><td>Within <strong>±1</strong> minor (older or newer)</td><td>1.38, 1.37, 1.36</td></tr>
</tbody></table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl (your laptop, your CI)</span><span class="lz-v">at most 1 version away from the apiserver — older OR newer is fine</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver — the "reference version"</span><span class="lz-v">HA group: versions differ by at most 1 minor; for everything else use the OLDEST apiserver as the ceiling and the NEWEST as the floor</span></div>
<div class="lz-layer"><span class="lz-k">controller-manager · scheduler</span><span class="lz-v">equal to the apiserver or 1 older; NEVER newer</span></div>
<div class="lz-layer"><span class="lz-k">kubelet · kube-proxy (every node)</span><span class="lz-v">equal to the apiserver or up to 3 older; NEVER newer</span></div>
</div>
<p>Why may the kubelet be up to <strong>three</strong> versions older while the controller-manager may be only one? Two practical reasons. First, a cluster has dozens or hundreds of nodes, and upgrading every kubelet means draining node after node, which takes time; the rule leaves a buffer so you can upgrade the control plane first and the nodes after. Second, controller-manager and scheduler run <em>on the control plane itself</em> and are upgraded in the same wave, so they need no big buffer. This is this lesson's reading, not a quotation from the documentation — what the docs state outright is the numbers in the table.</p>
<div class="callout warn"><p><strong>What if… the kubelet is newer than the apiserver?</strong> The documentation only says "must not be newer" — that configuration is <em>outside the supported zone</em>: the newer kubelet may send or expect things the front desk cannot read yet, and nothing guarantees it works. This lesson does not claim how exactly it fails — only that when you hit a strange error, your team cannot lean on the documentation to claim support.</p></div>

<h3>3.1 While an HA cluster is mid-upgrade: the table "narrows"</h3>
<p>During an upgrade the apiserver group holds two versions (say cp1 already at 1.37, cp2 and cp3 still at 1.36). The policy page states that the allowed range of the other components then <strong>narrows</strong>, because they may reach any apiserver through the load balancer:</p>
<table><thead><tr><th>apiserver group</th><th>kubelet may be</th><th>controller-manager/scheduler (via LB)</th><th>kubectl may be</th></tr></thead><tbody>
<tr><td>1.37 and 1.36</td><td>1.36, 1.35, 1.34 (<strong>1.37 excluded</strong>, being newer than the 1.36 apiserver)</td><td>only <strong>1.36</strong></td><td>1.37 and 1.36</td></tr>
</tbody></table>
<p>This is exactly what the program in section 5 checks for you. The practical consequence: <strong>do not upgrade controller-manager/scheduler to 1.37 until all three apiservers are 1.37</strong>, and do not upgrade kubelets until the apiserver group is uniform (this lesson takes the safe road that follows the table to the letter; the kubeadm upgrade guide goes node by node, and lesson 3.2 walks through it).</p>

<h3>4. One minor version at a time — and the order inside one "hop"</h3>
<p>The page <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">Upgrading kubeadm clusters</a> says: upgrade from 1.36.x to 1.37.x (or from 1.37.x to 1.37.y); <strong>skipping minor versions is unsupported</strong>. The policy page adds the reason: the project's API deprecation and API change guidelines <em>require</em> kube-apiserver not to skip minor versions when upgrading, even in a single-apiserver cluster. To go from 1.35 to 1.37 you make <strong>two hops</strong> (1.35 → 1.36, then 1.36 → 1.37), each with the full procedure.</p>
<p>Inside one hop the order (from the "Supported component upgrade order" section of the policy page) is:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">Prepare</span><span class="lz-d">read the release notes; back up etcd; every kubelet must be inside the allowed range of the NEW apiserver version</span></div>
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kube-apiserver</span><span class="lz-d">one at a time; finish the whole group</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">controller-manager, scheduler</span><span class="lz-d">only once every apiserver is on the new version; no order between them</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kubelet</span><span class="lz-d">drain the node before a minor upgrade; node by node</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">kube-proxy, add-ons</span><span class="lz-d">kubeadm applies the new CoreDNS and kube-proxy manifests after the last control plane has been upgraded</span></div>
</div>
<p>The reason for the order: <strong>whatever "must not be newer" than the apiserver has to be upgraded after the apiserver</strong>. That is the whole logic. A few specifics from the policy page and the kubeadm pages:</p>
<ul>
<li><strong>Prerequisites before upgrading the apiserver</strong>: controller-manager/scheduler at the current version; <em>admission webhooks</em> (third-party checkpoints plugged into the front desk) must handle the data the new version sends — the page says to update the <code>ValidatingWebhookConfiguration</code>/<code>MutatingWebhookConfiguration</code> objects or use <code>matchPolicy: Equivalent</code>. A webhook that cannot read the new data is a real dead end (see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">lesson 11.3</a>).</li>
<li><strong>Drain before a kubelet minor upgrade</strong>; the policy page states two consecutive sentences: drain pods from the node before a minor kubelet upgrade, and "In-place minor version kubelet upgrades are not supported" — so this lesson always follows the drain → upgrade → uncordon cycle.</li>
<li><strong>kubeadm has its own rules</strong> (the create-cluster-kubeadm page): the <code>kubernetesVersion</code> it manages must be <em>equal to kubeadm or one older</em>; the kubelet on the host must be <em>equal to kubeadm or up to three older</em>; and when upgrading a node, the kubeadm binary must be the same minor or one minor newer than the kubeadm that last managed that node.</li>
<li><code>kubeadm upgrade apply</code> itself <strong>enforces the skew rules</strong> ("Enforces the version skew policies" in its list of actions) and also <strong>renews the certificates</strong> kubeadm manages — so upgrading at least once a year is also a way to keep certificates from expiring (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — letting the OS "update all packages" drag the kubelet to a new minor.</strong> The kubeadm install page tells you to run <code>apt-mark hold kubelet kubeadm kubectl</code> (pin the packages so they are not auto-updated) and notes that Kubernetes packages "require special attention to upgrade". If <code>apt upgrade</code> or unattended updates run on a node, the kubelet can jump past the apiserver unnoticed — exactly the configuration the table forbids. How to avoid it: hold the packages, and upgrade through a procedure with a drain (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">lesson 3.4</a> covers coordinated OS patching).</p></div>

<h3>5. Step-by-step run (A): a version-skew checker</h3>
<p><strong>You need:</strong> Node 22+ (Mac/Windows/Linux). The program reads <strong>the very file</strong> <code>cum-labflow.yaml</code> — seven "snapshots" of the LabFlow cluster — and applies the table from section 3. It is a <strong>simulation</strong>: it compares minor numbers only and ignores patches, feature gates and add-ons; it is <em>not</em> Kubernetes. The core rule for the kubelet is only a few lines:</p>
<pre><code class="language-javascript">  for (const [ten, v] of Object.entries(s.kubelet ?? {})) {
    const m = minor(v), lo = mx - maxCu(m), ok = m &lt;= mn &amp;&amp; m &gt;= lo;
    add('kubelet', ten, v, ok, &#96;&#36;{mx - 3}..&#36;{mn}&#96;, ok ? '' : m &gt; mn ? &#96;mới hơn kube-apiserver (1.&#36;{mn})&#96; : &#96;cũ hơn apiserver &#36;{mx - m} bản (tối đa &#36;{maxCu(m)})&#96;);
  }</code></pre>
<p>The data (the first three scenarios: calm, mid-upgrade, controller upgraded too early):</p>
<pre><code class="language-yaml">kichban:
  - ten: on-dinh-1-36
    mota: Cụm HA 3 control plane đang yên ổn ở 1.36.8; worker w2 chưa được nâng kubelet (1.35.12).
    apiserver: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.36.8 }
    kubelet: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8, w1: 1.36.8, w2: 1.35.12 }
    kubeproxy: { w1: 1.36.8, w2: 1.35.12 }
    kubectl: 1.36.8
    kubeadm: 1.36.8
  - ten: giua-nang-cap-1-36-len-1-37
    mota: Đang nâng 1.36 → 1.37 — mới cp1 xong, cp2 cp3 còn 1.36.8; controller giữ 1.36.8.
    apiserver: { cp1: 1.37.4, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.36.8 }
    kubelet: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8, w1: 1.36.8, w2: 1.35.12 }
    kubectl: 1.37.4
    kubeadm: 1.37.4
  - ten: controller-len-som
    mota: Như trên nhưng ai đó nâng luôn controller-manager + scheduler lên 1.37.4 khi cp2, cp3 chưa xong.
    apiserver: { cp1: 1.37.4, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.37.4 }
    kubelet: { cp1: 1.36.8, w1: 1.36.8 }</code></pre>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/01-kiem-lech.mjs</code></pre>
<p>Real output of one run on the authoring machine (rows of two detail scenarios trimmed):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ (đọc 10/12/2026)
Bỏ qua: bản vá (z), feature gate, add-on riêng. Chỉ so SỐ minor.

== Tóm tắt 7 kịch bản ==
HỢP LỆ   on-dinh-1-36                   
HỢP LỆ   giua-nang-cap-1-36-len-1-37    
VI PHẠM  controller-len-som             1 dòng sai
VI PHẠM  kubelet-moi-hon-apiserver      1 dòng sai
VI PHẠM  kubelet-cu-bon-ban             1 dòng sai
VI PHẠM  kubectl-may-soan               1 dòng sai
VI PHẠM  hai-apiserver-cach-hai-ban     2 dòng sai

== Chi tiết: giua-nang-cap-1-36-len-1-37 ==
Đang nâng 1.36 → 1.37 — mới cp1 xong, cp2 cp3 còn 1.36.8; controller giữ 1.36.8.
 ok  kube-apiserver                  cp1     1.37.4   cho phép 1.36..1.37
 ok  kube-apiserver                  cp2     1.36.8   cho phép 1.36..1.37
 ok  kube-apiserver                  cp3     1.36.8   cho phép 1.36..1.37
 ok  controller-manager + scheduler  qua LB  1.36.8   cho phép 1.36..1.36
…
== Chi tiết: controller-len-som ==
Như trên nhưng ai đó nâng luôn controller-manager + scheduler lên 1.37.4 khi cp2, cp3 chưa xong.
 ok  kube-apiserver                  cp1     1.37.4   cho phép 1.36..1.37
 ok  kube-apiserver                  cp2     1.36.8   cho phép 1.36..1.37
 ok  kube-apiserver                  cp3     1.36.8   cho phép 1.36..1.37
SAI  controller-manager + scheduler  qua LB  1.37.4   cho phép 1.36..1.36  ← mới hơn một apiserver mà nó có thể gặp (1.36)
 ok  kubelet                         cp1     1.36.8   cho phép 1.34..1.36
 ok  kubelet                         w1      1.36.8   cho phép 1.34..1.36</div>
<p>Reading the result: the "mid-upgrade" scenario is <strong>valid</strong> even with two apiserver versions, because the controller is still 1.36, kubelets are ≤ 1.36 and kubectl is 1.37 (within ±1 of both). The moment someone upgrades the controller to 1.37.4, a "wrong" line appears (the program prints it as SAI): "newer than an apiserver it may meet". The scenario with a 4-versions-old kubelet shows the other direction: a 1.37 apiserver does not accept a 1.33 kubelet.</p>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> The program keeps exactly the rules of the table in section 3 (read 10 Dec 2026) and <strong>ignores</strong>: patch numbers, feature gates, CNI/CSI-specific settings, and the fact that kubeadm also checks for itself when it runs. A "valid" result only means "the table is not violated" — not that your cluster runs well.</p></div>

<h3>5.1 Step-by-step run (A2): upgrading inside a simulator — the right order and the shortcut</h3>
<p>The program <code>02-thu-tu-nang-cap.mjs</code> applies <strong>step by step</strong> to the cluster state and checks the skew after <em>every</em> step (not only at the end). Two plans live in <code>ke-hoach-hop.yaml</code>: "right" (all apiservers → controller → each node's kubelet with a drain) and "wrong" (kubelet w1 first, then the controller before the apiservers are done). The last part tries to skip 1.35 → 1.37.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/02-thu-tu-nang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — thứ tự theo https://kubernetes.io/releases/version-skew-policy/ (mục "Supported component upgrade order")
Bỏ qua: etcd, CoreDNS, kube-proxy, thời gian chạy từng lệnh, lỗi giữa chừng.

== A1. Kế hoạch ĐÚNG ==
 1. nang-apiserver cp1 1.37.4          ok
 2. nang-apiserver cp2 1.37.4          ok
 3. nang-apiserver cp3 1.37.4          ok
 4. nang-controller  1.37.4            ok
…
→ 0 lỗi

== A2. Kế hoạch SAI (nâng kubelet trước, rồi controller trước apiserver còn lại) ==
 1. nang-kubelet w1 1.37.4             SAI ← nâng kubelet w1 lên bản minor mới mà CHƯA drain (trang chính sách: drain trước khi nâng minor) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 2. nang-apiserver cp1 1.37.4          SAI ← kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 3. nang-controller  1.37.4            SAI ← controller-manager + scheduler qua LB 1.37.4: mới hơn một apiserver mà nó có thể gặp (1.36) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 4. nang-apiserver cp2 1.37.4          SAI ← controller-manager + scheduler qua LB 1.37.4: mới hơn một apiserver mà nó có thể gặp (1.36) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 5. nang-apiserver cp3 1.37.4          ok
→ 7 lỗi

== B. Nhảy cóc: cụm ở 1.35.12, mục tiêu 1.37.4 ==
Thử nâng thẳng 1.35.12 → 1.37.4: TỪ CHỐI — nhảy cóc 1.35.12 → 1.37.4: kubeadm/chính sách cấm bỏ qua bản minor
Cách làm đúng: 2 hop liên tiếp: 1.35 → 1.36, 1.36 → 1.37</div>
<p>Two take-aways: (1) the shortcut plan is not wrong in <strong>one place</strong> but in <em>several consecutive steps</em> — the "kubelet newer than apiserver" error lasts until the apiserver catches up; (2) the right plan takes 19 steps for a single hop on a 5-node cluster — which is why people automate (lesson 3.2) and upgrade a little but regularly.</p>
<div class="callout ok"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster or three VMs you should see:</strong> nothing needs upgrading yet. You only need to <em>compare</em> the real cluster with the table in section 3 using the commands in section 7. <strong>Done when:</strong> you can fill in a "component — version — allowed range" table for your own cluster and name the component that is the "ceiling" for the next upgrade.</p></div>

<h3>6. Release rhythm and support window: your cluster's calendar</h3>
<p>From the <a href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">Patch Releases page</a> (read 10 Dec 2026): the community supports a patch-release series for roughly <strong>14 months</strong>. The first twelve are the <strong>standard period</strong>; near its end the release managers cut a release and the series enters <strong>maintenance mode</strong> for two months, fixing only vulnerabilities with a CVE ID, dependency issues (including base-image updates) and critical core-component issues; after those two months it is <strong>EOL</strong> (end of life — no more patches). The policy page sums it up: Kubernetes 1.19 and newer get about one year of patch support, and the project keeps <strong>three</strong> branches.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Month 0</span><span class="lz-t">Minor released</span><span class="lz-d">1.x.0, then monthly patches</span></div>
<div class="lz-step"><span class="lz-k">~12 months</span><span class="lz-t">Standard period</span><span class="lz-d">normal bug and security fixes</span></div>
<div class="lz-step"><span class="lz-k">+2 months</span><span class="lz-t">Maintenance mode</span><span class="lz-d">only CVEs, dependencies, severe core bugs</span></div>
<div class="lz-step"><span class="lz-k">End</span><span class="lz-t">EOL</span><span class="lz-d">no more patches — this version is an "orphan"</span></div>
</div>
<p>The program <code>03-lich-ho-tro.mjs</code> reads <code>lich-phat-hanh.yaml</code> (I copied the dates from the Releases and Patch Releases pages, read 10 Dec 2026 — <strong>the pages change constantly, so your machine must re-read them</strong>) and computes, from a reference date, which version is in which stage, the spacing between EOLs, and the latest date to start upgrading if each hop takes 14 days. The 14 days is the <strong>lesson's assumption</strong> (including trying on a staging cluster and waiting for a maintenance window) — change it in the code.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/03-lich-ho-tro.mjs</code></pre>
<div class="out">minor  trạng thái        bảo trì từ   EOL          còn tới EOL
1.37   hỗ trợ chuẩn     2027-08-28   2027-10-28   322 ngày
1.36   hỗ trợ chuẩn     2027-04-28   2027-06-28   200 ngày
1.35   hỗ trợ chuẩn     2026-12-28   2027-02-28   80 ngày
1.34   hết hạn (EOL)    —            2026-10-27   đã quá 44 ngày
1.33   hết hạn (EOL)    —            2026-06-28   đã quá 165 ngày
1.32   hết hạn (EOL)    —            2026-02-28   đã quá 285 ngày
1.31   hết hạn (EOL)    —            2025-11-11   đã quá 394 ngày

Khoảng cách giữa EOL của hai bản minor liền nhau:
  1.31 → 1.32: 109 ngày
  1.32 → 1.33: 120 ngày
  1.33 → 1.34: 121 ngày
  1.34 → 1.35: 124 ngày
  1.35 → 1.36: 120 ngày
  1.36 → 1.37: 122 ngày
Trung bình: 119.3 ngày ≈ 3.9 tháng ⇒ khoảng 3.1 bản minor mỗi năm (ước lượng từ EOL, không phải ngày phát hành).</div>
<p>Three things to read from this output (on 10 Dec 2026): (1) <strong>1.34 has been EOL since 27 Oct 2026</strong> — yet by the <em>skew rule</em> a 1.34 kubelet is still valid under a 1.37 apiserver (3 versions behind). The skew rule and the support rule are two different sheets of paper; (2) <strong>1.35 enters maintenance mode on 28 Dec 2026</strong> and reaches EOL on 28 Feb 2027 — anyone on 1.35 has 80 days; (3) the gap between two consecutive EOLs averages about 4 months ⇒ <strong>about three minor versions a year</strong> (estimated from EOL dates; the deprecation policy page itself says "a new release roughly every 4 months, 3 per year").</p>
<div class="out">Bài toán: cụm đang ở minor M, đích 1.37 (mỗi hop = một bản minor liền kề).
  từ 1.36: 1 hop; EOL 2027-06-28 (còn 200 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2027-06-14
  từ 1.35: 2 hop; EOL 2027-02-28 (còn 80 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2027-01-31
  từ 1.34: 3 hop; EOL 2026-10-27 (đã quá 44 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2026-09-15  — ĐÃ TRỄ
  từ 1.33: 4 hop; EOL 2026-06-28 (đã quá 165 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2026-05-03  — ĐÃ TRỄ</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "three versions of skew allowed" sounds like a parking spot.</strong> The skew rule is a <em>bridge</em> so that you can upgrade the control plane first and the nodes after, not a place to park. The policy page warns it outright: running a cluster whose kubelets are <em>permanently</em> three minor versions behind means you must upgrade them <strong>before</strong> you can upgrade the control plane (one more step makes it four). Task A in section 10 is exactly that situation. How to avoid it: treat "1–2 behind" as normal and "3 behind" as an alarm.</p></div>
<div class="callout warn"><p><strong>One place where two pages do not quite agree.</strong> The skew table lets a kubelet be up to 3 versions older; but the "prerequisites" for upgrading the apiserver from 1.36 to 1.37 list kubelets at <strong>1.36 or 1.35</strong> (1.34 not mentioned). For 1.34, the skew table still allows it (3 versions behind). The safe approach: treat "3 behind" as a hard limit, and do not leave a node right at the limit on upgrade day.</p></div>

<h3>7. Step-by-step run (B): check your real cluster</h3>
<p><strong>You need:</strong> the 3 kubeadm VMs built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (or a kind cluster). The commands below only <em>read</em>, they change nothing. Run on the control plane:</p>
<pre><code class="language-bash"># 1) kubectl version (client) and kube-apiserver version (server)
kubectl version

# 2) The kubelet version of every node (the VERSION column shows something similar)
kubectl get nodes -o custom-columns=NODE:.metadata.name,KUBELET:.status.nodeInfo.kubeletVersion

# 3) The images (with version tags) of control plane components that kubeadm runs as static pods
kubectl -n kube-system get pods -l tier=control-plane &#92;
  -o custom-columns=POD:.metadata.name,IMAGE:.spec.containers[0].image

# 4) The kubeadm version on this machine
kubeadm version -o short

# 5) kubeadm checks whether the cluster can be upgraded and which versions it can go to (READ-ONLY)
sudo kubeadm upgrade plan</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> (1) <code>kubectl version</code> prints a "Client Version" and a "Server Version" line from the same 1.xx family; if your kubectl is more than 1 away from the server, kubectl may print an extra warning about version skew. (2) One line per node with a KUBELET column like <code>v1.xx.y</code>. (3) The control plane static pods (kube-apiserver, kube-controller-manager, kube-scheduler and etcd — one set per control plane) with image tags <code>v1.xx.y</code> for the three Kubernetes components; etcd has its own version number, not the Kubernetes one. (4) <code>kubeadm version</code> prints <code>v1.xx.y</code>. (5) <code>kubeadm upgrade plan</code> reports whether the cluster can be upgraded and the possible target versions. <strong>Done when:</strong> you can fill in the component/version table for your cluster, enter that same table into <code>cum-labflow.yaml</code> as a new scenario, rerun <code>01-kiem-lech.mjs</code>, and the result matches your own judgement.</p></div>
<p>This is also the command sequence you will type in your first week as a DevOps intern when someone says "check whether this cluster can be upgraded". The next section is what to do <em>before</em> typing <code>kubeadm upgrade apply</code>.</p>

<h3>8. Reading release notes to find APIs (and other things) about to disappear</h3>
<p>The skew table only says "which component can talk to which". It does <strong>not</strong> say what was removed from the API. That information lives in four places:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The release notes (CHANGELOG-1.xx.md)</div><div class="lz-nsub">The "Urgent Upgrade Notes — No, really, you MUST read this before you upgrade" section comes first; then "Changes by Kind": Deprecation, API Change, Feature…</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deprecated API Migration Guide</div><div class="lz-nsub">A table of "APIs removed by release" with the replacement API and notable changes (the page currently lists up to 1.32)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Your own cluster tells you</div><div class="lz-nsub">The <code>Warning</code> header when you call a deprecated API (since 1.19), the <code>k8s.io/deprecated: "true"</code> annotation in audit events, and the <code>apiserver_requested_deprecated_apis</code> metric</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Your manifest repository (Git, Helm charts, CI)</div><div class="lz-nsub">Where old apiVersions really live — scan it by machine before upgrading</div></div></div>
</div>
<p>Note the wording on the deprecation guide: after each removal the page says <em>"All existing persisted objects are accessible via the new API"</em> — so <strong>objects already stored in etcd are still readable through the new API</strong>. What breaks is <em>manifests and clients</em> that still send the old apiVersion: deploy scripts, old Helm charts, operators, CI pipelines. So the right question is not "will the cluster lose data" but "who still calls with the old apiVersion".</p>
<p>The project's rules (Deprecation Policy page): a GA API may be marked deprecated but <em>must not be removed within a major version</em>; a <strong>beta</strong> API is deprecated no more than 9 months or 3 minor releases after introduction (whichever is longer) and stops being served 9 months or 3 minor releases after deprecation (whichever is longer); an <strong>alpha</strong> API may be removed in any release without notice. In other words: a manifest on <code>v1</code> (GA) is very durable; on <code>v1beta1</code> you are booking a future fix. (The same "deprecate with notice" spirit you met in <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">API Design 4.3</a> — here the notice travels in the <code>Warning</code> header.)</p>
<h3>8.1 Step-by-step run (A3): a scanner for removed apiVersions in a manifest repo</h3>
<p><code>kho-manifest-cu.yaml</code> is a <strong>hypothetical</strong> LabFlow manifest repository from the days of an older cluster — it deliberately uses old apiVersions (do not apply it). <code>api-bi-go.yaml</code> is a table copied from the deprecation guide. The program reads both with js-yaml:</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/04-quet-api-bi-go.mjs 37</code></pre>
<div class="out">MÔ PHỎNG (không phải kubectl) — bảng gỡ API chép từ trang deprecation-guide (đọc 10/12/2026); đích: 1.37
Bảng của trang chỉ tới 1.32; các bản sau phải đọc release notes.

#1 Deployment/labflow-api             apps/v1                                  không có trong bảng gỡ
#2 Ingress/labflow                    extensions/v1beta1                       ĐÃ GỠ từ 1.22 (cách 15 bản) → networking.k8s.io/v1
#3 CronJob/labflow-nightly            batch/v1beta1                            ĐÃ GỠ từ 1.25 (cách 12 bản) → batch/v1
#4 HorizontalPodAutoscaler/labflow-api autoscaling/v2beta2                      ĐÃ GỠ từ 1.26 (cách 11 bản) → autoscaling/v2
#5 PodDisruptionBudget/labflow-api    policy/v1beta1                           ĐÃ GỠ từ 1.25 (cách 12 bản) → policy/v1 (PDB); PodSecurityPolicy bị gỡ hẳn — dùng Pod Security Admission
#6 FlowSchema/labflow-batch           flowcontrol.apiserver.k8s.io/v1beta3     ĐÃ GỠ từ 1.32 (cách 5 bản) → flowcontrol.apiserver.k8s.io/v1
#7 Service/labflow-api                v1                                       không có trong bảng gỡ

5/7 tài liệu dùng apiVersion đã bị gỡ khỏi 1.37.
Gom theo bản đã gỡ: 1.22: Ingress/labflow | 1.25: CronJob/labflow-nightly, PodDisruptionBudget/labflow-api | 1.26: HorizontalPodAutoscaler/labflow-api | 1.32: FlowSchema/labflow-batch</div>
<p>This is a <strong>file-only simulation</strong>: it does not ask the cluster and does not know which objects exist in etcd, and the page's table only goes up to 1.32 — so for 1.33 → 1.37 you <strong>must</strong> read each version's release notes. Try the argument <code>24</code>, <code>25</code>, <code>26</code> (one run on the authoring machine gave removed documents 1/7, 3/7, 4/7): the step from 1.24 to 1.25 is the one that breaks the old CronJob and PodDisruptionBudget, the step to 1.26 breaks the HPA <code>v2beta2</code> — each hop has its own "dish".</p>
<h3>8.2 Step-by-step run (A4): reading the REAL release notes of 1.37.0</h3>
<p>The file <code>CHANGELOG-1.37.0-trich.md</code> is a verbatim excerpt of the "Changelog since v1.36.0" section of <code>CHANGELOG-1.37.md</code> in the kubernetes/kubernetes repo (downloaded 10 Dec 2026 — master branch, the content may be edited later). The program counts bullets per section and prints the urgent notes, tagging them by keyword (the tags are <em>the lesson's</em> rule, not Kubernetes'):</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/06-doc-ghi-chu.mjs</code></pre>
<div class="out">Số gạch đầu dòng theo mục trong ghi chú 1.37.0 (đếm bằng chương trình):
     4  (No, really, you MUST read this before you upgrade)
     5  Dependency
     4  Deprecation
    74  API Change
   113  Feature
     5  Documentation
     2  Failing Test
   147  Bug or Regression
    34  Other (Cleanup or Flake)

Mục "(No, really, you MUST read this before you upgrade)" có 4 ghi chú. 110 ký tự đầu + nhãn của bài:
  1. [GATE+WORKLOAD ] ACTION REQUIRED: Graduated the &#96;SELinuxMount&#96; feature gate to GA. The feature is enabled by default in &#96;v1.37&#96;…
  2. [API           ] ACTION REQUIRED: Converted the &#96;DisruptionMode&#96; enum field to a struct to support future extensibility. Promot…
  3. [NODE          ] ACTION REQUIRED: Fixed &#96;eventRecordQPS&#96; handling in &#96;kubelet&#96; configuration to treat 0 as unlimited (no rate l…
  4. [NODE          ] ACTION REQUIRED: Updated the &#96;kubelet&#96; to log its effective configuration at startup. Because these logs can e…

Số dòng chứa "ACTION REQUIRED" trong cả trích đoạn: 4
Số gạch đầu dòng có chữ "deprecated" (mọi mục): 11</div>
<p>The whole section has hundreds of bullets — you do <strong>not</strong> read them all. The order an experienced person reads: <strong>(1)</strong> "Urgent Upgrade Notes" (here four notes: a <code>SELinuxMount</code> feature gate graduating to GA and enabled by default — which may break workloads on SELinux clusters; a <code>scheduling.k8s.io</code> API group that drops <code>v1alpha2</code> with the instruction "remove all <code>v1alpha2</code> objects before updating"; and two kubelet behaviour changes); <strong>(2)</strong> "Deprecation" and "API Change"; <strong>(3)</strong> filter for whatever you use. Note 2 is a fine example of "read first, upgrade after": if your cluster has objects of that kind and you press upgrade, you discover it <em>after</em> upgrading.</p>
<div class="callout danger"><p><strong>A true story: Reddit "Pi-Day", 14 March 2023.</strong> When upgrading a cluster from 1.23 to 1.24, the label <code>node-role.kubernetes.io/master</code> was gone; a Calico configuration that depended on that label selected the wrong nodes (the description is in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue, which links to Reddit's own write-up). Our lesson: this is a kind of change <em>the skew table cannot catch</em> — every component is "at the right version" and the cluster still breaks. The place to look is the release notes, and the way to check is to try on a staging cluster with the same configuration first. (The same 1.24 also removed dockershim — nodes must use containerd or CRI-O through the CRI.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing nothing new for the target version on the "Deprecated API Migration Guide" and concluding it is clean.</strong> That page (read 10 Dec 2026) lists API removals only up to 1.32; from 1.33 on, changes may still sit in the release notes, in kubelet flags, in feature gates enabled by default (like <code>SELinuxMount</code> above). And APIs are not the only thing that changes: command-line flags, labels and defaults change too. How to avoid it: read the release notes of <em>every</em> minor version on your path and try on a staging cluster.</p></div>
<h3>8.3 Step-by-step run (B2): let the cluster itself point out old apiVersions</h3>
<p>On your cluster (cluster-admin rights are needed to read the metric):</p>
<pre><code class="language-bash"># Has anyone just called a deprecated API? (a kube-apiserver metric; the removed_release label says when it goes)
kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis | head

# kubectl prints a warning (Warning header) when a manifest uses a deprecated API: try applying one
kubectl apply --dry-run=server -f labflow-moi.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first command may print <strong>nothing</strong> if nobody has called a deprecated API since the apiserver started — that is a correct result; if there is output, each line has the labels <code>group</code>, <code>version</code>, <code>resource</code>, <code>removed_release</code> and the value 1. The second command (with a manifest using a deprecated apiVersion) should print a line starting with <code>Warning:</code>; a manifest using <code>apps/v1</code> gives no warning. <strong>Done when:</strong> you see at least one <code>Warning:</code> line when you deliberately use a deprecated apiVersion (if your cluster still serves it), or you confirm that no deprecated API is being called on your cluster.</p></div>
<p>Want to convert old manifests automatically? The deprecation guide mentions the plugin <code>kubectl convert -f &lt;file&gt; --output-version &lt;group&gt;/&lt;version&gt;</code> — it is <strong>not installed by default</strong> with kubectl (install it separately for your OS) and the conversion "may use non-ideal default values", so you still read the result with your own eyes.</p>

<h3>9. Is your kubectl skewed? Run one real command</h3>
<p>The program <code>05-kubectl-that.mjs</code> calls the authoring machine's <strong>real kubectl</strong> (<code>kubectl version --client -o json</code>, with KUBECONFIG pointing at an empty file so no cluster is touched) and applies the "±1" rule against the three supported versions. Only the first part is real kubectl output; the evaluation is a simulation of the rule.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/05-kubectl-that.mjs</code></pre>
<div class="out">$ kubectl version --client -o json   (kubectl thật của máy soạn, KUBECONFIG trỏ tệp rỗng)
clientVersion.gitVersion = v1.34.1   major=1 minor=34

MÔ PHỎNG phần đánh giá — quy tắc: kubectl nằm trong ±1 bản minor của kube-apiserver
Ba bản đang được hỗ trợ theo trang Releases (đọc 10/12/2026):
  apiserver 1.37.4  → kubectl 1.34.1: lệch -3 bản minor — NGOÀI vùng hỗ trợ
  apiserver 1.36.8  → kubectl 1.34.1: lệch -2 bản minor — NGOÀI vùng hỗ trợ
  apiserver 1.35.12 → kubectl 1.34.1: lệch -1 bản minor — ĐƯỢC hỗ trợ</div>
<p>The authoring machine has kubectl 1.34.1 — <strong>outside the supported range</strong> of two of the three supported versions. This is common: kubectl installed once long ago, the cluster moves on, and you type commands with a client three versions behind without noticing. Measure it again on your machine: your result will differ.</p>

<h3>10. Exam-style tasks (practice — not real exam questions)</h3>
<p>Two self-written tasks in the CKA style: a short prompt, a suggested time, solved with commands. Do them <em>before</em> reading the solution. (The current CKA curriculum stresses the cluster lifecycle with kubeadm; this lesson drills the hands, it does not guess the exam.)</p>
<div class="callout warn"><p><strong>Task A (suggested 8 minutes) — order the upgrade.</strong> An HA cluster with 3 control planes is at 1.36.8; worker w2 still has kubelet <strong>1.33.13</strong> (forgotten), w1 is at 1.36.8. The cluster must reach 1.37.4. Write the list of steps (drain, kubelet upgrade, apiserver upgrade…) so that <em>after every step</em> the skew table is not violated. The lesson's simulated grader applies two submissions from <code>nop-sai.yaml</code> and <code>nop-dung.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài, quy tắc theo trang version-skew-policy (đọc 10/12/2026).

# nop-sai.yaml
 1. nang-apiserver cp1 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 2. nang-apiserver cp2 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 3. nang-apiserver cp3 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 4. nang-controller  1.37.4            SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 5. drain w2                           SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 6. nang-kubelet w2 1.34.13            ok
 7. uncordon w2                        ok
  mọi bước hợp lệ: TRƯỢT (5 lỗi) · apiserver+controller đã ở 1.37: ĐẠT

# nop-dung.yaml
 1. drain w2                           ok
 2. nang-kubelet w2 1.34.13            ok
 3. uncordon w2                        ok
 4. nang-apiserver cp1 1.37.4          ok
 5. nang-apiserver cp2 1.37.4          ok
 6. nang-apiserver cp3 1.37.4          ok
 7. nang-controller  1.37.4            ok
  mọi bước hợp lệ: ĐẠT (0 lỗi) · apiserver+controller đã ở 1.37: ĐẠT</div>
<div class="callout ok"><p><strong>Solution &amp; marking:</strong> if you upgrade the apiserver to 1.37 while w2 is still 1.33, w2 becomes <strong>4</strong> versions behind — a violation from the very first step, and the "upgrade kubelet w2" step comes too late. You must first upgrade the w2 kubelet to <strong>at least 1.34</strong> (drain → upgrade → uncordon). Note: 1.34 only just fits the 1.37 range but it is already EOL (section 6) — in reality keep going. Common mistake: upgrading the apiserver first because "the control plane always goes first", forgetting that <em>the rule has two directions</em>: the apiserver goes before the kubelet, but a kubelet that is too old must be pulled up one beat earlier.</p></div>
<div class="callout warn"><p><strong>Task B (suggested 6 minutes) — inventory.</strong> Write the name and kubelet version of every node into <code>/root/kubelet.txt</code> (one node per line), then print the server version to compare.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"&#92;t"}{.status.nodeInfo.kubeletVersion}{"&#92;n"}{end}' &gt; /root/kubelet.txt
wc -l /root/kubelet.txt
kubectl version | grep -i server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>wc -l</code> prints a number equal to your node count (3 on the cluster of lesson 0.1); each line of <code>kubelet.txt</code> has the node name, one tab character, then <code>v1.xx.y</code>; the "Server Version" line gives the apiserver version. <strong>Done when:</strong> the line count equals the node count and you can name which node (if any) is 2 or more versions behind the apiserver. Common mistakes: using <code>-o wide</code> and counting columns by hand; typing <code>kubectl version --client</code> and mistaking it for the server version.</p></div>

<h3>11. For cuongthai.com: how it is done today, and when it is worth caring</h3>
<p>cuongthai.com is Cloudflare → nginx → Docker Compose on <strong>one</strong> VPS; there is no cluster, so <strong>there is no skew table like this</strong>: no kubelet older than an apiserver, no "hop". The equivalent is the "two pieces must match" story you have already paid for: on 18 Aug 2026 the backend image was built with the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine) — build green, push green, swap green, then the backend restarted endlessly and the API was down with 502 for about seven minutes. The lesson "a green build does not mean the image runs" is exactly why the Kubernetes project <em>wrote its compatibility rules down as a table</em> and lets <code>kubeadm upgrade apply</code> <strong>block itself</strong> when they are violated (it "enforces the version skew policies") — like the check you added before pushing images, except that this check ships inside the tool.</p>
<p>Your everyday equivalent: pin image tags (<code>postgres:17</code>, never <code>latest</code>) and record versions in a file in Git — that is the "version table" of a one-VPS system. <strong>When the skew policy starts to matter:</strong> when you really operate a cluster — many nodes, several teams sharing it, customers with uptime commitments. One person, one VPS, and accepting recovery in hours means Compose + scripts + pinned tags is reasonable (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a> and <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>). With a <em>managed</em> cluster (EKS/GKE/AKS) the provider runs the control plane and usually has its own support window per version — but upgrading versions, add-ons and checking old manifests <strong>is still your team's job</strong> (check the provider's page for the exact policy).</p>

<h3>12. How companies do it</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, telecoms, enterprise customers — said qualitatively): an <strong>upgrade calendar</strong> per year (each minor gets patches for about a year, so each cluster is typically upgraded several times a year), the target version recorded in Git next to the kubeadm config file (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">lesson 2.4</a>), and a <strong>staging cluster</strong> with the same configuration to try first.</li>
<li><strong>One change request</strong> per hop: attach the release notes you read, the manifest-scan result, a fresh etcd backup (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a>), the maintenance window, and a rollback plan.</li>
<li><strong>Automatic alerts</strong>: a scheduled job (for example a CI job — see the <a href="/courses/github-actions">github-actions</a> course) reads node versions and compares them with the skew table; it alerts when a node is 2 or more versions behind the apiserver, and when the running version nears maintenance mode or EOL.</li>
<li><strong>Manifest scanning in the pipeline</strong>: every merge request that edits YAML/Helm charts runs a check of apiVersions against the target cluster version; use <code>--dry-run=server</code> on staging to see <code>Warning:</code> lines.</li>
<li><strong>What will a DevOps intern meet in the first week?</strong> Usually a <em>reading</em> assignment: build the cluster's version table (as in section 7), compare it with the skew table, find skewed nodes/clients, and find the EOL date of the running version to put in the backlog. You will <em>not</em> be asked to upgrade the control plane in week one — but if you produce a correct table and point out "the CI's kubectl is two versions away from the cluster", that is a real contribution.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): you have no <code>kubeadm</code> on the control plane, but the skew table still applies (node groups against the control plane the provider manages), and you still upgrade node groups and add-ons and read release notes. EKS is covered in depth in the <code>aws-devops-pro</code> course (in preparation).</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "How many versions older than kube-apiserver may a kubelet be? And newer?"</strong></p>
<ul>
<li><strong>Model answer:</strong> the kubelet <em>must not be newer</em> than the apiserver; it may be up to three minor versions older (below 1.25 only two). For example, with apiserver 1.37 the valid kubelets are 1.37, 1.36, 1.35, 1.34. Newer is outside the supported zone.</li>
<li><strong>Follow-up: "What if an HA cluster is mid-upgrade with two apiserver versions?"</strong> — the kubelet range narrows by the <em>oldest</em> apiserver (1.37 and 1.36 ⇒ kubelets 1.36, 1.35, 1.34).</li>
<li><strong>Common mistake:</strong> saying "the kubelet must equal the apiserver" (too strict) or "the kubelet can be any age".</li>
</ul>
<p><strong>Question 2 (fresher) — "The cluster is at 1.35 and must reach 1.37. How?"</strong></p>
<ul>
<li><strong>Model answer:</strong> no skipping; two hops, 1.35 → 1.36 → 1.37. Each hop: read the release notes, back up etcd, upgrade the apiservers one by one, then controller-manager/scheduler, then each node's kubelet with a drain, then add-ons; check the cluster is Ready before the next hop.</li>
<li><strong>Follow-up: "Why no skipping even on a one-control-plane cluster?"</strong> — the policy page: the project's API deprecation and change guidelines require the apiserver not to skip minor versions, even with a single apiserver.</li>
<li><strong>Common mistake:</strong> upgrading workers before the control plane; or thinking "patches also have to go one at a time" (patches need not).</li>
</ul>
<p><strong>Question 3 (1–2 years) — "Before upgrading, how do you know which manifests use an API about to be removed?"</strong></p>
<ul>
<li><strong>Model answer:</strong> read the release notes (Urgent Upgrade Notes, Deprecation, API Change) and the Deprecated API Migration Guide; scan the manifest/Helm repository by machine; on the cluster watch the <code>Warning</code> header, use <code>--dry-run=server</code>, and the <code>apiserver_requested_deprecated_apis</code> metric with its <code>removed_release</code> label; try on staging.</li>
<li><strong>Follow-up: "Are objects already created with the old API lost from etcd?"</strong> — per the deprecation guide, stored objects stay accessible through the new API; what breaks are manifests and clients still sending the old apiVersion.</li>
<li><strong>Common mistake:</strong> trusting that one page's list of removed APIs is enough (it stops at 1.32), or forgetting third-party operators and Helm charts.</li>
</ul>
<p><strong>Question 4 (3+ years) — "The company promises to always run a supported version. Design the process."</strong></p>
<ul>
<li><strong>Model answer:</strong> each minor is supported for about 14 months (12 standard + 2 maintenance) and about 3 are released per year, so schedule hops regularly (not one big catch-up per year, which means three consecutive hops); automated staging; alerts on node/kubectl versions; an etcd backup before every hop; patches monthly, minors on the calendar; with HA, one control plane at a time; record the lessons of every hop.</li>
<li><strong>Follow-up: "What if one node was left at 1.33 when the cluster reached 1.37?"</strong> — it violates the three-version rule; that kubelet must be upgraded first (as separate hops with kubeadm), so do not let the debt pile up.</li>
<li><strong>Common mistake:</strong> treating "inside the skew table" as "still supported"; forgetting that 1.34 is valid by the skew rule yet no longer receives patches.</li>
</ul>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li><strong>Lesson 3.2</strong> — run <code>kubeadm upgrade plan/apply/node</code> for real and upgrade the kubelet node by node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; <strong>3.3</strong> safe drain/cordon: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>; <strong>3.4</strong> adding/removing nodes and OS patching: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li><strong>Chapter 4</strong> — back up etcd before every hop: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>. <strong>Lesson 5.2</strong> — an upgrade renews the certificates kubeadm manages: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li><strong>Lesson 11.3</strong> — admission webhooks must keep up with the apiserver: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; <strong>lesson 2.2</strong> — kubeadm init/join and the kubeadm version: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>.</li>
<li><strong>Other courses</strong>: reading version numbers and tags in <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2</a>; deprecating an API with notice in <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">API Design 4.3</a>; measuring versions with dashboards in <a href="/courses/observability-monitoring">observability-monitoring</a>; what to do when an upgrade goes wrong in <a href="/courses/incident-response">incident-response</a> (in preparation).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-kiem-lech.mjs</code> and <code>03-lich-ho-tro.mjs</code>. Change the reference date of <code>03-…</code> with the argument (for example <code>node chay/cka-3-1-lech-phien-ban/03-lich-ho-tro.mjs 2027-03-01</code>) and write down the status of 1.35 on that date.</li>
<li>Add a scenario of your own to <code>cum-labflow.yaml</code> (for example: "CI's kubectl is 1.35.12, the cluster is already 1.37.4") and rerun <code>01-…</code>; predict the result before running.</li>
<li>Run <code>04-quet-api-bi-go.mjs 24</code> and then <code>04-… 37</code>; count the documents reported as removed at each level and explain why they differ.</li>
<li>On your 3 VMs: run the five commands of section 7 and paste the results into a "component — version — allowed range" table; if your cluster has only one version everywhere, work out the ceiling for the next hop.</li>
</ol><p><strong>Done when:</strong> the program reports your CI-kubectl scenario as a violation or as valid exactly as you predicted; you can state the EOL date of the version your cluster runs; and your real cluster's version table, entered into <code>cum-labflow.yaml</code>, matches the output of <code>01-…</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Version skew</span><span class="v">The gap in minor versions between two components; the policy states how much gap is supported.</span></div>
  <div class="kv"><span class="k">Minor / patch</span><span class="v">The y and z in x.y.z; skew rules count y; a minor upgrade carries API risk, a patch upgrade much less.</span></div>
  <div class="kv"><span class="k">Hop</span><span class="v">One upgrade of exactly one minor version; going further takes several hops.</span></div>
  <div class="kv"><span class="k">EOL — end of life</span><span class="v">The date a minor version stops receiving patches; two months of maintenance mode come before it.</span></div>
  <div class="kv"><span class="k">Maintenance mode</span><span class="v">The last two months: only CVE fixes, dependency fixes and severe core bugs.</span></div>
  <div class="kv"><span class="k">Deprecation</span><span class="v">An API still works but will be removed; the cluster warns with a Warning header and a metric.</span></div>
  <div class="kv"><span class="k">Urgent Upgrade Notes</span><span class="v">The first section of the release notes; read it before upgrading.</span></div>
  <div class="kv"><span class="k">Admission webhook</span><span class="v">An outside service the apiserver asks before accepting an object; it must keep up with the new API versions.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Version <code>x.y.z</code>: skew rules count only the minor (y); patches arrive monthly, minors about three a year.</li>
<li>kube-apiserver is the centre: kubelet and kube-proxy up to 3 versions older (never newer); controller-manager/scheduler equal or 1 older; kubectl ±1; an HA apiserver group differs by at most 1 — and mid-upgrade the allowed range of the other components narrows.</li>
<li>Upgrade one minor at a time (even on a single control plane); inside each hop: apiserver → controller-manager/scheduler → kubelet (drain) → kube-proxy/add-ons; a kubelet three versions behind is an alarm because the next hop will block.</li>
<li>Each minor is supported for about 14 months (12 standard + 2 maintenance) and then EOL; the skew rule and the support rule are different things (a 1.34 kubelet is valid under 1.37 but 1.34 no longer gets patches).</li>
<li>The skew table does not announce removed APIs, labels or flags: read Urgent Upgrade Notes, Deprecation, API Change and the Deprecated API Migration Guide; let the cluster tell you with the Warning header, the audit annotation and the <code>apiserver_requested_deprecated_apis</code> metric.</li>
<li>Stored objects stay readable through the new API; what breaks are manifests and clients using old apiVersions — scan the manifest repo by machine before upgrading, and try on staging.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The lesson's source page: supported skew per component and the upgrade order.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Patch Releases</span><span class="lc-sub">Patch cadence, 12 standard + 2 maintenance months and the EOL date of each minor.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The upgrade procedure and what kubeadm upgrade apply does (lesson 3.2 goes deeper).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Deprecation Policy</span><span class="lc-sub">Lifecycle of alpha/beta/GA APIs, the Warning header and the deprecation metric.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Deprecated API Migration Guide</span><span class="lc-sub">APIs no longer served, by release, with replacements.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including Reddit's "Pi-Day" of 14 March 2023 when upgrading 1.23 to 1.24.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Vòng đời cụm</span>
<h2>Mỗi thành phần của cụm được "cũ" hơn apiserver bao nhiêu bản — và vì sao bạn chỉ nâng được từng bản minor một</h2>
<p class="lead">Một cụm Kubernetes không phải một chương trình mà là <strong>nhiều chương trình có số phiên bản riêng</strong> (kube-apiserver, kubelet, kube-proxy, controller-manager, scheduler, kubectl, kubeadm). Dự án có một bảng luật ghi rõ <em>cái nào được lệch cái nào bao nhiêu bản</em>, một nhịp phát hành đều đặn, và một thời hạn hỗ trợ cho mỗi bản. Bài này dạy bạn đọc bảng đó, tính được lịch nâng cấp của một cụm, và biết tìm ở đâu tin "API này sắp bị gỡ" <em>trước khi</em> bấm nâng. Tất cả đều có chương trình nhỏ để bạn gõ lại và lệnh để kiểm trên chính cụm của bạn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-3-1-lech-phien-ban/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-3-1-lech-phien-ban/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: control plane (ban điều hành) gồm kube-apiserver (quầy lễ tân duy nhất), etcd (sổ cái gốc), scheduler (người xếp phòng), controller-manager (các tổ trưởng đi tuần); mỗi node có kubelet (quản lý tầng). Và ở bài <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2 — Tag và đánh phiên bản ngữ nghĩa</a> bạn đã đọc số <code>x.y.z</code> theo kiểu <em>major.minor.patch</em>; Kubernetes dùng đúng cách đọc đó.</p></div>
<p>Hôm nay bạn đã biết cụm có nhiều bộ phận. Bài này trả lời bốn câu mà người quản trị cụm gặp ngay ngày đầu có nhiệm vụ "nâng cấp": (1) mỗi bộ phận được lệch bao nhiêu bản so với kube-apiserver? (2) vì sao chỉ được nâng từng bản minor một, và theo thứ tự nào? (3) một bản minor được hỗ trợ bao lâu, một năm có mấy bản mới? (4) đọc ghi chú phát hành ở đâu để biết API hay cờ nào sắp biến mất? Việc <em>chạy</em> lệnh nâng cấp (<code>kubeadm upgrade</code>) để dành cho bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, drain node cho bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>; bài này là phần <strong>luật chơi</strong>, vì không biết luật thì mọi lệnh ở bài sau chỉ là học thuộc.</p>
<p>Liên tưởng đời thường: toà nhà có <strong>quầy lễ tân</strong> (kube-apiserver) dùng "bộ biểu mẫu" phiên bản mới nhất. Quản lý tầng (kubelet) và các tổ trưởng cầm biểu mẫu cũ vài đời vẫn làm việc được, nhưng <em>không ai được cầm biểu mẫu mới hơn lễ tân</em> — vì lễ tân chưa biết đọc mẫu đó. Toàn bộ bài này là chuyện "biểu mẫu cũ hơn được bao nhiêu đời".</p>

<h3>2. Đọc số phiên bản: <code>1.37.4</code> là gì</h3>
<p>Theo <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">trang Version Skew Policy</a>, phiên bản Kubernetes viết dạng <code>x.y.z</code> — <strong>x</strong> major (bản lớn), <strong>y</strong> minor (bản phụ), <strong>z</strong> patch (bản vá) — theo thuật ngữ Semantic Versioning. Trong đời thực bạn gần như chỉ thấy <code>1.</code> đứng đầu, nên người ta nói tắt "bản 1.37" để chỉ <em>bản minor</em>. Mọi luật lệch phiên bản trong bài chỉ đếm <strong>số y</strong>: kubelet 1.34.13 so với apiserver 1.37.4 là "lệch 3 bản" (37 − 34), bất kể số z.</p>
<table><thead><tr><th>Phần</th><th>Ý nghĩa</th><th>Ví dụ trên cụm hôm nay (đọc 10/12/2026)</th></tr></thead><tbody>
<tr><td>x — major</td><td>Hiện vẫn là 1</td><td><code>1</code>.37.4</td></tr>
<tr><td>y — minor</td><td>Bản có tính năng mới, có API bị deprecate/gỡ; <strong>đơn vị của mọi luật lệch</strong></td><td>1.<code>37</code>.4 (cũng là 1.36, 1.35 đang được hỗ trợ)</td></tr>
<tr><td>z — patch</td><td>Sửa lỗi, vá bảo mật; không đổi tính năng; ra đều đặn</td><td>1.37.<code>4</code> (phát hành 08/12/2026), 1.36.8, 1.35.12</td></tr>
</tbody></table>
<p>Hai chi tiết đáng nhớ từ trang <a href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">Patch Releases</a>: nhịp bản vá điển hình là <strong>hàng tháng</strong> (hai bản vá đầu của một minor mới thường nhanh hơn, cách 1–2 tuần); và bản vá khẩn có thể ra ngoài nhịp khi có lỗi nghiêm trọng. Nghĩa là "nâng patch" là việc <em>thường xuyên, ít rủi ro</em>; còn "nâng minor" là việc <em>có kế hoạch, có rủi ro API</em> — hai việc khác hẳn nhau, đừng gộp trong đầu.</p>

<h3>3. Bảng "ai được lệch ai": kube-apiserver ở giữa</h3>
<p>Nguyên tắc dễ nhớ: <strong>kube-apiserver là tâm</strong>; mọi thành phần khác được xếp so với nó. Dưới đây là bảng của trang chính sách (đọc ngày 10/12/2026), viết gọn:</p>
<table><thead><tr><th>Thành phần</th><th>Luật so với kube-apiserver</th><th>Với apiserver 1.37 thì được là</th></tr></thead><tbody>
<tr><td>kube-apiserver (nhiều bản trong cụm HA)</td><td>Bản mới nhất và cũ nhất trong nhóm lệch <strong>tối đa 1</strong> minor</td><td>1.37 và 1.36</td></tr>
<tr><td>kubelet</td><td><strong>Không được mới hơn</strong> apiserver; được cũ hơn tối đa <strong>3</strong> minor (kubelet &lt; 1.25 chỉ 2)</td><td>1.37, 1.36, 1.35, 1.34</td></tr>
<tr><td>kube-proxy</td><td>Như kubelet; và lệch kubelet cùng node tối đa 3 (cũ hoặc mới)</td><td>1.37 … 1.34</td></tr>
<tr><td>controller-manager, scheduler, cloud-controller-manager</td><td>Không mới hơn apiserver mà chúng nói chuyện cùng; nên trùng minor, được cũ hơn <strong>1</strong> (để nâng cấp trực tiếp)</td><td>1.37 và 1.36</td></tr>
<tr><td>kubectl</td><td>Trong vòng <strong>±1</strong> minor (cũ hoặc mới)</td><td>1.38, 1.37, 1.36</td></tr>
</tbody></table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl (máy bạn, máy CI)</span><span class="lz-v">cách apiserver tối đa 1 bản — cũ hơn HOẶC mới hơn đều được</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver — "bản chuẩn"</span><span class="lz-v">nhóm HA: các bản lệch nhau tối đa 1 minor; mọi thứ khác tính theo bản CŨ NHẤT của nhóm khi cần trần, bản MỚI NHẤT khi cần sàn</span></div>
<div class="lz-layer"><span class="lz-k">controller-manager · scheduler</span><span class="lz-v">bằng apiserver hoặc cũ hơn 1 bản; KHÔNG mới hơn</span></div>
<div class="lz-layer"><span class="lz-k">kubelet · kube-proxy (mọi node)</span><span class="lz-v">bằng apiserver hoặc cũ hơn tới 3 bản; KHÔNG mới hơn</span></div>
</div>
<p>Vì sao kubelet được cũ tới <strong>ba</strong> bản mà controller-manager chỉ cũ một? Có hai lý do thực dụng. Thứ nhất, trong cụm có hàng chục, hàng trăm node, nâng hết kubelet cần drain từng node nên tốn thời gian; luật cho một "khoảng đệm" để nâng control plane trước, node sau. Thứ hai, controller-manager và scheduler chạy <em>ngay trên control plane</em>, nâng cùng đợt, nên không cần đệm lớn. Đây là cách hiểu của bài, không phải câu trích từ tài liệu — điều tài liệu nói rõ là các con số trong bảng.</p>
<div class="callout warn"><p><strong>Nếu… thì sao: kubelet mới hơn apiserver?</strong> Tài liệu chỉ nói "must not be newer" (không được mới hơn) — tức là cấu hình đó <em>không nằm trong vùng được hỗ trợ</em>: kubelet mới có thể gửi/đòi những thứ lễ tân chưa biết đọc, và bạn không có "hợp đồng" nào bảo đảm nó chạy đúng. Bài không khẳng định nó sẽ hỏng theo kiểu nào — chỉ rằng khi gặp lỗi lạ, đội của bạn không thể dựa vào tài liệu để đòi quyền lợi.</p></div>

<h3>3.1 Khi cụm HA đang nâng dở: bảng bị "thu hẹp"</h3>
<p>Trong lúc nâng, nhóm apiserver có hai bản khác nhau (ví dụ cp1 đã 1.37, cp2 và cp3 còn 1.36). Trang chính sách nói rõ: lúc đó vùng được phép của các thành phần khác <strong>hẹp lại</strong>, vì chúng có thể gặp bất kỳ apiserver nào qua load balancer:</p>
<table><thead><tr><th>Nhóm apiserver</th><th>kubelet được là</th><th>controller-manager/scheduler (qua LB)</th><th>kubectl được là</th></tr></thead><tbody>
<tr><td>1.37 và 1.36</td><td>1.36, 1.35, 1.34 (<strong>1.37 bị loại</strong> vì mới hơn apiserver 1.36)</td><td>chỉ <strong>1.36</strong></td><td>1.37 và 1.36</td></tr>
</tbody></table>
<p>Đây chính là điều chương trình ở mục 5 kiểm giúp bạn. Hệ quả thực tế: <strong>đừng nâng controller-manager/scheduler lên 1.37 cho tới khi cả ba apiserver đã 1.37</strong>, và đừng nâng kubelet tới khi nhóm apiserver đã đồng nhất (bài chọn đường chắc ăn theo đúng chữ của bảng; trang hướng dẫn kubeadm nâng cấp từng node một và bài 3.2 sẽ đi qua nó).</p>

<h3>4. Mỗi lần chỉ nâng một bản minor — và thứ tự trong một "hop"</h3>
<p>Trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">Upgrading kubeadm clusters</a> nói: nâng từ 1.36.x lên 1.37.x (hoặc từ 1.37.x lên 1.37.y); <strong>bỏ qua bản minor là không được hỗ trợ</strong>. Trang chính sách giải thích thêm: các luật về deprecate API và thay đổi API của dự án <em>đòi hỏi</em> kube-apiserver không bỏ qua bản minor khi nâng, kể cả cụm chỉ có một apiserver. Muốn từ 1.35 lên 1.37 thì có <strong>hai hop</strong> (1.35 → 1.36, rồi 1.36 → 1.37), mỗi hop làm đủ quy trình.</p>
<p>Trong mỗi hop, thứ tự (theo mục "Supported component upgrade order" của trang chính sách) là:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">đọc ghi chú phát hành; sao lưu etcd; mọi kubelet phải ở vùng cho phép của bản apiserver MỚI</span></div>
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kube-apiserver</span><span class="lz-d">từng cái một; xong cả nhóm</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">controller-manager, scheduler</span><span class="lz-d">chỉ khi mọi apiserver đã bản mới; không cần thứ tự giữa chúng</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kubelet</span><span class="lz-d">drain node trước khi nâng minor; từng node</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kube-proxy, add-on</span><span class="lz-d">kubeadm áp manifest mới của CoreDNS và kube-proxy sau khi control plane cuối cùng đã nâng</span></div>
</div>
<p>Lý do của thứ tự: <strong>thành phần nào "không được mới hơn" apiserver thì phải nâng sau apiserver</strong>. Đó là toàn bộ logic. Vài điểm cụ thể từ trang chính sách và trang kubeadm:</p>
<ul>
<li><strong>Điều kiện trước khi nâng apiserver</strong>: controller-manager/scheduler đang ở bản hiện tại; <em>admission webhook</em> (chốt kiểm của bên thứ ba cắm vào lễ tân) phải xử lý được dữ liệu của bản mới — trang nhắc cập nhật <code>ValidatingWebhookConfiguration</code>/<code>MutatingWebhookConfiguration</code> hoặc dùng <code>matchPolicy: Equivalent</code>. Webhook không hiểu dữ liệu mới là một đường chết thật (xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li>
<li><strong>Drain trước khi nâng minor của kubelet</strong>; trang chính sách ghi liền hai câu: drain pod khỏi node trước khi nâng minor kubelet, và "In-place minor version kubelet upgrades are not supported" (nâng kubelet bản minor "tại chỗ" không được hỗ trợ) — nên bài này luôn đi theo chu trình drain → nâng → uncordon.</li>
<li><strong>kubeadm cũng có luật riêng</strong> (trang create-cluster-kubeadm): <code>kubernetesVersion</code> mà kubeadm quản phải <em>bằng bản kubeadm hoặc cũ hơn 1</em>; kubelet trên máy phải <em>bằng bản kubeadm hoặc cũ hơn tối đa 3</em>; và khi nâng một node, bản kubeadm dùng phải cùng minor hoặc mới hơn 1 minor so với bản kubeadm đã quản node đó lần trước.</li>
<li><code>kubeadm upgrade apply</code> tự <strong>kiểm tra luật lệch</strong> ("Enforces the version skew policies" trong danh sách việc nó làm) và còn tự <strong>gia hạn chứng chỉ</strong> do kubeadm quản — nên nâng cấp ít nhất mỗi năm cũng là cách để chứng chỉ không hết hạn (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để hệ điều hành tự "cập nhật mọi gói" kéo kubelet lên minor mới.</strong> Trang cài kubeadm bắt chạy <code>apt-mark hold kubelet kubeadm kubectl</code> (giữ gói, không cho cập nhật tự động) và nhắc rằng các gói Kubernetes "cần sự chú ý đặc biệt khi nâng cấp". Nếu để <code>apt upgrade</code> hay cập nhật tự động chạy trên node, kubelet có thể nhảy lên bản mới hơn apiserver mà không ai biết — đúng cái cấu hình bảng lệch cấm. Cách tránh: giữ gói (hold), nâng bằng quy trình có drain (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a> dạy vá hệ điều hành có điều phối).</p></div>

<h3>5. Chạy thử từng bước (A): máy kiểm lệch phiên bản</h3>
<p><strong>Cần:</strong> Node 22+ (Mac/Windows/Linux). Chương trình đọc <strong>chính tệp</strong> <code>cum-labflow.yaml</code> — bảy "ảnh chụp" của cụm LabFlow — và áp bảng luật ở mục 3. Đây là <strong>mô phỏng</strong>: chỉ so số minor, bỏ qua bản vá, feature gate và add-on; <em>không</em> phải Kubernetes. Lõi luật cho kubelet chỉ có vài dòng:</p>
<pre><code class="language-javascript">  for (const [ten, v] of Object.entries(s.kubelet ?? {})) {
    const m = minor(v), lo = mx - maxCu(m), ok = m &lt;= mn &amp;&amp; m &gt;= lo;
    add('kubelet', ten, v, ok, &#96;&#36;{mx - 3}..&#36;{mn}&#96;, ok ? '' : m &gt; mn ? &#96;mới hơn kube-apiserver (1.&#36;{mn})&#96; : &#96;cũ hơn apiserver &#36;{mx - m} bản (tối đa &#36;{maxCu(m)})&#96;);
  }</code></pre>
<p>Dữ liệu (ba kịch bản đầu: yên ổn, đang nâng giữa chừng, controller nâng sớm):</p>
<pre><code class="language-yaml">kichban:
  - ten: on-dinh-1-36
    mota: Cụm HA 3 control plane đang yên ổn ở 1.36.8; worker w2 chưa được nâng kubelet (1.35.12).
    apiserver: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.36.8 }
    kubelet: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8, w1: 1.36.8, w2: 1.35.12 }
    kubeproxy: { w1: 1.36.8, w2: 1.35.12 }
    kubectl: 1.36.8
    kubeadm: 1.36.8
  - ten: giua-nang-cap-1-36-len-1-37
    mota: Đang nâng 1.36 → 1.37 — mới cp1 xong, cp2 cp3 còn 1.36.8; controller giữ 1.36.8.
    apiserver: { cp1: 1.37.4, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.36.8 }
    kubelet: { cp1: 1.36.8, cp2: 1.36.8, cp3: 1.36.8, w1: 1.36.8, w2: 1.35.12 }
    kubectl: 1.37.4
    kubeadm: 1.37.4
  - ten: controller-len-som
    mota: Như trên nhưng ai đó nâng luôn controller-manager + scheduler lên 1.37.4 khi cp2, cp3 chưa xong.
    apiserver: { cp1: 1.37.4, cp2: 1.36.8, cp3: 1.36.8 }
    controller: { via: lb, version: 1.37.4 }
    kubelet: { cp1: 1.36.8, w1: 1.36.8 }</code></pre>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/01-kiem-lech.mjs</code></pre>
<p>Output thật của lần chạy trên máy soạn (đã cắt bớt dòng của hai kịch bản chi tiết):</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ (đọc 10/12/2026)
Bỏ qua: bản vá (z), feature gate, add-on riêng. Chỉ so SỐ minor.

== Tóm tắt 7 kịch bản ==
HỢP LỆ   on-dinh-1-36                   
HỢP LỆ   giua-nang-cap-1-36-len-1-37    
VI PHẠM  controller-len-som             1 dòng sai
VI PHẠM  kubelet-moi-hon-apiserver      1 dòng sai
VI PHẠM  kubelet-cu-bon-ban             1 dòng sai
VI PHẠM  kubectl-may-soan               1 dòng sai
VI PHẠM  hai-apiserver-cach-hai-ban     2 dòng sai

== Chi tiết: giua-nang-cap-1-36-len-1-37 ==
Đang nâng 1.36 → 1.37 — mới cp1 xong, cp2 cp3 còn 1.36.8; controller giữ 1.36.8.
 ok  kube-apiserver                  cp1     1.37.4   cho phép 1.36..1.37
 ok  kube-apiserver                  cp2     1.36.8   cho phép 1.36..1.37
 ok  kube-apiserver                  cp3     1.36.8   cho phép 1.36..1.37
 ok  controller-manager + scheduler  qua LB  1.36.8   cho phép 1.36..1.36
…
== Chi tiết: controller-len-som ==
Như trên nhưng ai đó nâng luôn controller-manager + scheduler lên 1.37.4 khi cp2, cp3 chưa xong.
 ok  kube-apiserver                  cp1     1.37.4   cho phép 1.36..1.37
 ok  kube-apiserver                  cp2     1.36.8   cho phép 1.36..1.37
 ok  kube-apiserver                  cp3     1.36.8   cho phép 1.36..1.37
SAI  controller-manager + scheduler  qua LB  1.37.4   cho phép 1.36..1.36  ← mới hơn một apiserver mà nó có thể gặp (1.36)
 ok  kubelet                         cp1     1.36.8   cho phép 1.34..1.36
 ok  kubelet                         w1      1.36.8   cho phép 1.34..1.36</div>
<p>Đọc kết quả: kịch bản "đang nâng giữa chừng" <strong>hợp lệ</strong> dù có hai bản apiserver, vì controller vẫn 1.36, kubelet ≤ 1.36, kubectl 1.37 (trong ±1 của cả hai). Chỉ cần ai đó nâng controller lên 1.37.4 — dòng SAI hiện ra: "mới hơn một apiserver mà nó có thể gặp". Cũng thấy kịch bản kubelet cũ 4 bản: apiserver 1.37 không chịu kubelet 1.33.</p>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Chương trình giữ đúng các luật trong bảng ở mục 3 (đọc ngày 10/12/2026) và <strong>bỏ qua</strong>: số bản vá, feature gate, cấu hình riêng của CNI/CSI, và thực tế rằng kubeadm cũng tự kiểm khi chạy. Kết quả "HỢP LỆ" chỉ có nghĩa "không vi phạm bảng" — không có nghĩa cụm của bạn chạy tốt.</p></div>

<h3>5.1 Chạy thử (A2): tự nâng cấp trong máy mô phỏng — thứ tự đúng và thứ tự đi tắt</h3>
<p>Chương trình <code>02-thu-tu-nang-cap.mjs</code> áp <strong>từng bước</strong> lên trạng thái cụm rồi kiểm lệch sau <em>mỗi</em> bước (không chỉ cuối cùng). Hai kế hoạch nằm trong <code>ke-hoach-hop.yaml</code>: "đúng" (mọi apiserver → controller → kubelet từng node có drain) và "sai" (nâng kubelet w1 trước, rồi controller trước khi apiserver xong). Phần cuối thử nhảy cóc 1.35 → 1.37.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/02-thu-tu-nang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — thứ tự theo https://kubernetes.io/releases/version-skew-policy/ (mục "Supported component upgrade order")
Bỏ qua: etcd, CoreDNS, kube-proxy, thời gian chạy từng lệnh, lỗi giữa chừng.

== A1. Kế hoạch ĐÚNG ==
 1. nang-apiserver cp1 1.37.4          ok
 2. nang-apiserver cp2 1.37.4          ok
 3. nang-apiserver cp3 1.37.4          ok
 4. nang-controller  1.37.4            ok
…
→ 0 lỗi

== A2. Kế hoạch SAI (nâng kubelet trước, rồi controller trước apiserver còn lại) ==
 1. nang-kubelet w1 1.37.4             SAI ← nâng kubelet w1 lên bản minor mới mà CHƯA drain (trang chính sách: drain trước khi nâng minor) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 2. nang-apiserver cp1 1.37.4          SAI ← kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 3. nang-controller  1.37.4            SAI ← controller-manager + scheduler qua LB 1.37.4: mới hơn một apiserver mà nó có thể gặp (1.36) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 4. nang-apiserver cp2 1.37.4          SAI ← controller-manager + scheduler qua LB 1.37.4: mới hơn một apiserver mà nó có thể gặp (1.36) | kubelet w1 1.37.4: mới hơn kube-apiserver (1.36)
 5. nang-apiserver cp3 1.37.4          ok
→ 7 lỗi

== B. Nhảy cóc: cụm ở 1.35.12, mục tiêu 1.37.4 ==
Thử nâng thẳng 1.35.12 → 1.37.4: TỪ CHỐI — nhảy cóc 1.35.12 → 1.37.4: kubeadm/chính sách cấm bỏ qua bản minor
Cách làm đúng: 2 hop liên tiếp: 1.35 → 1.36, 1.36 → 1.37</div>
<p>Hai điều rút ra: (1) kế hoạch đi tắt <strong>không sai ở một chỗ</strong> mà sai ở <em>nhiều bước liên tiếp</em> — lỗi "kubelet mới hơn apiserver" kéo dài cho tới khi apiserver bắt kịp; (2) bản đúng tốn 19 bước chỉ cho một hop trên cụm 5 node — nên người ta tự động hoá (bài 3.2) và nâng ít bản nhưng đều đặn.</p>
<div class="callout ok"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/3 máy ảo của bạn, cần thấy:</strong> chưa cần nâng gì cả ở bài này. Bạn chỉ cần <em>đối chiếu</em> cụm thật với bảng ở mục 3 bằng lệnh ở mục 7. <strong>Đạt khi:</strong> bạn điền được bảng "thành phần — phiên bản — vùng cho phép" cho cụm của chính mình và nêu được thành phần nào là "trần" của nâng cấp tiếp theo.</p></div>

<h3>6. Nhịp phát hành và thời gian hỗ trợ: lịch của cụm bạn</h3>
<p>Từ trang <a href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">Patch Releases</a> (đọc 10/12/2026): cộng đồng hỗ trợ một loạt bản vá khoảng <strong>14 tháng</strong>. Mười hai tháng đầu là <strong>giai đoạn chuẩn</strong>; cuối giai đoạn đó, nhóm phát hành cắt một bản và loạt bản vá vào <strong>chế độ bảo trì</strong> (maintenance mode) kéo dài hai tháng, chỉ sửa lỗ hổng có mã CVE, vấn đề phụ thuộc (kể cả cập nhật ảnh nền) và lỗi lõi nghiêm trọng; hết hai tháng đó là <strong>EOL</strong> (end of life — hết vòng đời, không còn bản vá). Trang chính sách tóm gọn: Kubernetes 1.19 trở lên được hỗ trợ khoảng một năm; dự án giữ <strong>ba</strong> nhánh mới nhất.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tháng 0</span><span class="lz-t">Ra bản minor</span><span class="lz-d">1.x.0 rồi các bản vá hàng tháng</span></div>
<div class="lz-step"><span class="lz-k">~12 tháng</span><span class="lz-t">Giai đoạn chuẩn</span><span class="lz-d">sửa lỗi + bảo mật bình thường</span></div>
<div class="lz-step"><span class="lz-k">+2 tháng</span><span class="lz-t">Chế độ bảo trì</span><span class="lz-d">chỉ CVE, phụ thuộc, lỗi lõi nặng</span></div>
<div class="lz-step"><span class="lz-k">Hết</span><span class="lz-t">EOL</span><span class="lz-d">không còn bản vá — bản này là "mồ côi"</span></div>
</div>
<p>Chương trình <code>03-lich-ho-tro.mjs</code> đọc <code>lich-phat-hanh.yaml</code> (tôi chép ngày từ hai trang Releases/Patch Releases, đọc ngày 10/12/2026 — <strong>trang đổi liên tục, máy bạn phải đọc lại trang</strong>) rồi tính, từ một ngày tham chiếu, bản nào đang ở giai đoạn nào, khoảng cách giữa các EOL, và hạn chót bắt đầu nâng nếu mỗi hop mất 14 ngày. Con số 14 ngày là <strong>giả định của bài</strong> (gồm thử ở cụm nháp, chờ cửa sổ bảo trì) — bạn tự đổi trong mã.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/03-lich-ho-tro.mjs</code></pre>
<div class="out">minor  trạng thái        bảo trì từ   EOL          còn tới EOL
1.37   hỗ trợ chuẩn     2027-08-28   2027-10-28   322 ngày
1.36   hỗ trợ chuẩn     2027-04-28   2027-06-28   200 ngày
1.35   hỗ trợ chuẩn     2026-12-28   2027-02-28   80 ngày
1.34   hết hạn (EOL)    —            2026-10-27   đã quá 44 ngày
1.33   hết hạn (EOL)    —            2026-06-28   đã quá 165 ngày
1.32   hết hạn (EOL)    —            2026-02-28   đã quá 285 ngày
1.31   hết hạn (EOL)    —            2025-11-11   đã quá 394 ngày

Khoảng cách giữa EOL của hai bản minor liền nhau:
  1.31 → 1.32: 109 ngày
  1.32 → 1.33: 120 ngày
  1.33 → 1.34: 121 ngày
  1.34 → 1.35: 124 ngày
  1.35 → 1.36: 120 ngày
  1.36 → 1.37: 122 ngày
Trung bình: 119.3 ngày ≈ 3.9 tháng ⇒ khoảng 3.1 bản minor mỗi năm (ước lượng từ EOL, không phải ngày phát hành).</div>
<p>Ba điều đọc ra được từ output này (ngày 10/12/2026): (1) <strong>1.34 đã EOL từ 27/10/2026</strong> — nhưng về <em>luật lệch</em> kubelet 1.34 vẫn hợp lệ dưới apiserver 1.37 (cách 3 bản). Luật lệch và luật hỗ trợ là hai tờ giấy khác nhau; (2) <strong>1.35 sắp vào chế độ bảo trì ngày 28/12/2026</strong> và EOL 28/02/2027 — ai đang ở 1.35 còn 80 ngày; (3) khoảng cách giữa hai EOL liền nhau trung bình khoảng 4 tháng ⇒ <strong>khoảng ba bản minor mỗi năm</strong> (ước lượng từ EOL; chính trang chính sách deprecate cũng ghi "mỗi bản mới ra khoảng 4 tháng, ba bản một năm").</p>
<div class="out">Bài toán: cụm đang ở minor M, đích 1.37 (mỗi hop = một bản minor liền kề).
  từ 1.36: 1 hop; EOL 2027-06-28 (còn 200 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2027-06-14
  từ 1.35: 2 hop; EOL 2027-02-28 (còn 80 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2027-01-31
  từ 1.34: 3 hop; EOL 2026-10-27 (đã quá 44 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2026-09-15  — ĐÃ TRỄ
  từ 1.33: 4 hop; EOL 2026-06-28 (đã quá 165 ngày) ⇒ với 14 ngày/hop, hạn chót BẮT ĐẦU nâng là 2026-05-03  — ĐÃ TRỄ</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "được lệch ba bản" nghe như một chỗ đỗ xe.</strong> Luật lệch là <em>cái cầu</em> để bạn nâng control plane trước rồi nâng node sau, không phải chỗ đỗ. Trang chính sách cảnh báo thẳng: chạy cụm với kubelet <em>luôn</em> cách apiserver ba bản nghĩa là phải nâng kubelet <strong>trước</strong> khi nâng được control plane (vì nâng một bản nữa là thành bốn). Tác vụ A ở mục 10 là đúng tình huống đó. Cách tránh: coi "cách 1–2 bản" là trạng thái bình thường, "cách 3" là còi báo động.</p></div>
<div class="callout warn"><p><strong>Một chỗ hai trang chưa khớp hẳn.</strong> Bảng lệch cho kubelet cũ hơn tối đa 3 bản; nhưng mục "điều kiện trước" khi nâng apiserver 1.36 → 1.37 liệt kê kubelet ở <strong>1.36 hoặc 1.35</strong> (không kể 1.34). Với 1.34, bảng lệch vẫn cho phép (cách 3 bản). Cách an toàn: coi "cách 3 bản" là giới hạn cứng, và đừng để node nào sát giới hạn đúng vào ngày nâng.</p></div>

<h3>7. Chạy thử từng bước (B): đối chiếu cụm thật của bạn</h3>
<p><strong>Cần:</strong> 3 máy ảo kubeadm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (hoặc cụm kind). Các lệnh dưới đây chỉ <em>đọc</em>, không đổi gì. Chạy trên control plane:</p>
<pre><code class="language-bash"># 1) Bản kubectl (client) và bản kube-apiserver (server)
kubectl version

# 2) Bản kubelet của từng node (cột VERSION cũng cho kết quả tương tự)
kubectl get nodes -o custom-columns=NODE:.metadata.name,KUBELET:.status.nodeInfo.kubeletVersion

# 3) Ảnh (có tag phiên bản) của các thành phần control plane do kubeadm chạy như static pod
kubectl -n kube-system get pods -l tier=control-plane &#92;
  -o custom-columns=POD:.metadata.name,IMAGE:.spec.containers[0].image

# 4) Bản kubeadm trên máy này
kubeadm version -o short

# 5) kubeadm kiểm cụm có nâng được không và cho biết các bản có thể nâng tới (CHỈ ĐỌC)
sudo kubeadm upgrade plan</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> (1) <code>kubectl version</code> in hai dòng "Client Version" và "Server Version" cùng họ 1.xx; nếu bản kubectl lệch quá 1 so với server, kubectl có thể in thêm cảnh báo về lệch phiên bản. (2) Mỗi node một dòng với cột KUBELET dạng <code>v1.xx.y</code>. (3) Các static pod của control plane (kube-apiserver, kube-controller-manager, kube-scheduler và etcd — mỗi control plane một bộ) với tag ảnh <code>v1.xx.y</code> cho ba thành phần Kubernetes; etcd có số phiên bản riêng, không trùng số Kubernetes. (4) <code>kubeadm version</code> in <code>v1.xx.y</code>. (5) <code>kubeadm upgrade plan</code> báo cụm có nâng được không và các bản đích có thể. <strong>Đạt khi:</strong> bạn điền được bảng thành phần/phiên bản cho cụm của mình và đưa chính bảng đó vào <code>cum-labflow.yaml</code> như một kịch bản mới, chạy lại <code>01-kiem-lech.mjs</code> và kết quả khớp với phán đoán của bạn.</p></div>
<p>Đây cũng là chuỗi lệnh bạn sẽ gõ ở tuần đầu thực tập DevOps khi được giao "kiểm xem cụm này nâng được chưa". Mục kế tiếp là việc phải làm <em>trước</em> khi gõ <code>kubeadm upgrade apply</code>.</p>

<h3>8. Đọc ghi chú phát hành để tìm API (và thứ khác) sắp biến mất</h3>
<p>Bảng lệch phiên bản chỉ nói "thành phần nào nói chuyện được với thành phần nào". Nó <strong>không</strong> nói chuyện gì đã bị gỡ khỏi API. Việc đó nằm ở ba nơi:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghi chú phát hành (CHANGELOG-1.xx.md)</div><div class="lz-nsub">Mục "Urgent Upgrade Notes — No, really, you MUST read this before you upgrade" đứng đầu; rồi "Changes by Kind": Deprecation, API Change, Feature…</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deprecated API Migration Guide</div><div class="lz-nsub">Bảng "API bị gỡ theo từng bản" kèm API thay thế và thay đổi đáng chú ý (trang này hiện liệt kê tới 1.32)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chính cụm của bạn nói với bạn</div><div class="lz-nsub">Header <code>Warning</code> khi gọi API deprecated (từ 1.19), annotation <code>k8s.io/deprecated: "true"</code> trong audit event, và metric <code>apiserver_requested_deprecated_apis</code></div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kho manifest của bạn (Git, Helm chart, CI)</div><div class="lz-nsub">Nơi apiVersion cũ nằm thật — quét bằng máy trước khi nâng</div></div></div>
</div>
<p>Chú ý chữ trong trang deprecation guide: sau mỗi mục gỡ, trang ghi <em>"All existing persisted objects are accessible via the new API"</em> — tức là <strong>object đã lưu trong etcd vẫn đọc được qua API mới</strong>. Thứ vỡ là <em>manifest và client</em> vẫn gửi apiVersion cũ: script deploy, Helm chart cũ, Operator, pipeline CI. Vì vậy câu hỏi đúng không phải "dữ liệu cụm có mất không" mà là "ai còn gọi bằng apiVersion cũ".</p>
<p>Luật của dự án (trang Deprecation Policy): API GA có thể bị đánh dấu deprecated nhưng <em>không được gỡ trong một major version</em>; API <strong>beta</strong> bị deprecate không quá 9 tháng hoặc 3 bản minor sau khi ra mắt (lấy cái dài hơn) và ngừng phục vụ sau 9 tháng hoặc 3 bản minor kể từ khi deprecate; API <strong>alpha</strong> có thể bị gỡ ở bất kỳ bản nào mà không báo trước. Nghĩa là: manifest dùng <code>v1</code> (GA) rất bền; dùng <code>v1beta1</code> là bạn đang hẹn một ngày phải sửa. (Cùng tinh thần "khai tử có báo trước" bạn đã gặp ở <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">API Design 4.3</a> — ở đây báo trước nằm trong header <code>Warning</code>.)</p>
<h3>8.1 Chạy thử (A3): máy quét kho manifest tìm apiVersion đã bị gỡ</h3>
<p><code>kho-manifest-cu.yaml</code> là kho manifest <strong>giả định</strong> của LabFlow từ thời cụm còn cũ — cố ý dùng apiVersion cũ (đừng apply). <code>api-bi-go.yaml</code> là bảng chép từ trang deprecation guide. Chương trình đọc cả hai bằng js-yaml:</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/04-quet-api-bi-go.mjs 37</code></pre>
<div class="out">MÔ PHỎNG (không phải kubectl) — bảng gỡ API chép từ trang deprecation-guide (đọc 10/12/2026); đích: 1.37
Bảng của trang chỉ tới 1.32; các bản sau phải đọc release notes.

#1 Deployment/labflow-api             apps/v1                                  không có trong bảng gỡ
#2 Ingress/labflow                    extensions/v1beta1                       ĐÃ GỠ từ 1.22 (cách 15 bản) → networking.k8s.io/v1
#3 CronJob/labflow-nightly            batch/v1beta1                            ĐÃ GỠ từ 1.25 (cách 12 bản) → batch/v1
#4 HorizontalPodAutoscaler/labflow-api autoscaling/v2beta2                      ĐÃ GỠ từ 1.26 (cách 11 bản) → autoscaling/v2
#5 PodDisruptionBudget/labflow-api    policy/v1beta1                           ĐÃ GỠ từ 1.25 (cách 12 bản) → policy/v1 (PDB); PodSecurityPolicy bị gỡ hẳn — dùng Pod Security Admission
#6 FlowSchema/labflow-batch           flowcontrol.apiserver.k8s.io/v1beta3     ĐÃ GỠ từ 1.32 (cách 5 bản) → flowcontrol.apiserver.k8s.io/v1
#7 Service/labflow-api                v1                                       không có trong bảng gỡ

5/7 tài liệu dùng apiVersion đã bị gỡ khỏi 1.37.
Gom theo bản đã gỡ: 1.22: Ingress/labflow | 1.25: CronJob/labflow-nightly, PodDisruptionBudget/labflow-api | 1.26: HorizontalPodAutoscaler/labflow-api | 1.32: FlowSchema/labflow-batch</div>
<p>Đây là <strong>mô phỏng thuần tệp</strong>: nó không hỏi cụm, không biết object nào đang có trong etcd, và bảng của trang chỉ tới 1.32 — nên với 1.33 → 1.37 bạn <strong>bắt buộc</strong> phải đọc ghi chú phát hành từng bản. Thử đổi đối số thành <code>24</code>, <code>25</code>, <code>26</code> (một lần chạy trên máy soạn cho số tài liệu đã bị gỡ: 1/7, 3/7, 4/7): bước từ 1.24 lên 1.25 là bước làm CronJob và PodDisruptionBudget cũ vỡ, bước lên 1.26 làm HPA <code>v2beta2</code> vỡ — mỗi hop có "món" của nó.</p>
<h3>8.2 Chạy thử (A4): đọc ghi chú phát hành THẬT của 1.37.0</h3>
<p>Tệp <code>CHANGELOG-1.37.0-trich.md</code> là trích nguyên văn mục "Changelog since v1.36.0" của <code>CHANGELOG-1.37.md</code> trong repo kubernetes/kubernetes (tải ngày 10/12/2026 — nhánh master, nội dung có thể được sửa về sau). Chương trình đếm gạch đầu dòng theo mục và in các ghi chú khẩn bằng cách gắn nhãn bằng từ khoá (nhãn là quy tắc <em>của bài</em>, không phải của Kubernetes):</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/06-doc-ghi-chu.mjs</code></pre>
<div class="out">Số gạch đầu dòng theo mục trong ghi chú 1.37.0 (đếm bằng chương trình):
     4  (No, really, you MUST read this before you upgrade)
     5  Dependency
     4  Deprecation
    74  API Change
   113  Feature
     5  Documentation
     2  Failing Test
   147  Bug or Regression
    34  Other (Cleanup or Flake)

Mục "(No, really, you MUST read this before you upgrade)" có 4 ghi chú. 110 ký tự đầu + nhãn của bài:
  1. [GATE+WORKLOAD ] ACTION REQUIRED: Graduated the &#96;SELinuxMount&#96; feature gate to GA. The feature is enabled by default in &#96;v1.37&#96;…
  2. [API           ] ACTION REQUIRED: Converted the &#96;DisruptionMode&#96; enum field to a struct to support future extensibility. Promot…
  3. [NODE          ] ACTION REQUIRED: Fixed &#96;eventRecordQPS&#96; handling in &#96;kubelet&#96; configuration to treat 0 as unlimited (no rate l…
  4. [NODE          ] ACTION REQUIRED: Updated the &#96;kubelet&#96; to log its effective configuration at startup. Because these logs can e…

Số dòng chứa "ACTION REQUIRED" trong cả trích đoạn: 4
Số gạch đầu dòng có chữ "deprecated" (mọi mục): 11</div>
<p>Cả mục có hàng trăm gạch đầu dòng — bạn <strong>không đọc hết</strong>. Thứ tự đọc của người có kinh nghiệm: <strong>(1)</strong> "Urgent Upgrade Notes" (ở đây bốn ghi chú: một cổng tính năng <code>SELinuxMount</code> lên GA và bật mặc định — có thể làm vỡ workload trên cụm bật SELinux; một nhóm API <code>scheduling.k8s.io</code> bỏ <code>v1alpha2</code> và dặn "xoá mọi object <code>v1alpha2</code> trước khi nâng"; và hai thay đổi hành vi của kubelet); <strong>(2)</strong> "Deprecation" và "API Change"; <strong>(3)</strong> lọc theo thứ bạn dùng. Ghi chú số 2 là ví dụ đẹp cho nguyên tắc "đọc trước, nâng sau": nếu cụm có object loại đó mà bạn bấm nâng, bạn sẽ khám phá ra nó <em>sau</em> khi đã nâng.</p>
<div class="callout danger"><p><strong>Chuyện thật: Reddit "Pi-Day", 14/03/2023.</strong> Khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn nữa; cấu hình Calico dựa vào nhãn đó đã chọn nhầm (mô tả có trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, dẫn tới bài viết của chính Reddit). Bài học của chúng ta: đây là kiểu thay đổi <em>bảng lệch phiên bản không bắt được</em> — mọi thành phần vẫn "đúng phiên bản" mà cụm vẫn hỏng. Nơi để tìm là ghi chú phát hành, và cách kiểm là thử trên một cụm nháp cùng cấu hình trước. (Cùng bản 1.24 còn gỡ dockershim — node phải dùng containerd hoặc CRI-O qua CRI.)</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy trang "Deprecated API Migration Guide" không có gì mới ở bản đích nên tưởng sạch.</strong> Bản đầu của trang (đọc ngày 10/12/2026) chỉ liệt kê gỡ API tới 1.32; từ 1.33 trở đi vẫn có thể có thay đổi nằm ở ghi chú phát hành, ở cờ của kubelet, ở feature gate bật mặc định (như <code>SELinuxMount</code> ở trên). Và API không phải thứ duy nhất đổi: cờ dòng lệnh, nhãn, giá trị mặc định cũng đổi. Cách tránh: đọc ghi chú phát hành của <em>mỗi</em> bản minor trên đường đi và thử trên cụm nháp.</p></div>
<h3>8.3 Chạy thử (B2): để chính cụm "mách" bạn apiVersion cũ</h3>
<p>Trên cụm của bạn (cần quyền cluster-admin để đọc metric):</p>
<pre><code class="language-bash"># Có ai vừa gọi API đã deprecated không? (metric của kube-apiserver; nhãn removed_release cho biết bản sẽ gỡ)
kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis | head

# kubectl in cảnh báo (header Warning) khi manifest dùng API deprecated: apply thử một manifest
kubectl apply --dry-run=server -f labflow-moi.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh thứ nhất có thể <strong>không in gì</strong> nếu chưa ai gọi API deprecated từ lúc apiserver khởi động — đó là kết quả đúng; nếu có, mỗi dòng có các nhãn <code>group</code>, <code>version</code>, <code>resource</code>, <code>removed_release</code> và giá trị 1. Lệnh thứ hai (với manifest dùng apiVersion deprecated) cần cho ra dòng bắt đầu bằng <code>Warning:</code>; với manifest dùng <code>apps/v1</code> thì không có cảnh báo. <strong>Đạt khi:</strong> bạn thấy ít nhất một dòng <code>Warning:</code> khi cố ý dùng apiVersion deprecated (nếu cụm của bạn còn phục vụ nó), hoặc xác nhận được rằng cụm không còn API deprecated nào bị gọi.</p></div>
<p>Còn muốn tự động đổi manifest cũ sang apiVersion mới? Trang deprecation guide nói có plugin <code>kubectl convert -f &lt;tệp&gt; --output-version &lt;nhóm&gt;/&lt;phiên bản&gt;</code> — <strong>không cài sẵn</strong> cùng kubectl (cài riêng theo hệ điều hành) và việc chuyển đổi "có thể dùng giá trị mặc định chưa lý tưởng", nên vẫn phải đọc lại bằng mắt.</p>

<h3>9. Kubectl của bạn có lệch không? Chạy thật một lệnh</h3>
<p>Chương trình <code>05-kubectl-that.mjs</code> gọi <strong>kubectl thật</strong> của máy soạn (<code>kubectl version --client -o json</code>, KUBECONFIG trỏ tệp rỗng nên không đụng cụm nào) rồi áp luật "±1" cho ba bản đang hỗ trợ. Chỉ phần đầu là output thật của kubectl; phần đánh giá là mô phỏng luật.</p>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/05-kubectl-that.mjs</code></pre>
<div class="out">$ kubectl version --client -o json   (kubectl thật của máy soạn, KUBECONFIG trỏ tệp rỗng)
clientVersion.gitVersion = v1.34.1   major=1 minor=34

MÔ PHỎNG phần đánh giá — quy tắc: kubectl nằm trong ±1 bản minor của kube-apiserver
Ba bản đang được hỗ trợ theo trang Releases (đọc 10/12/2026):
  apiserver 1.37.4  → kubectl 1.34.1: lệch -3 bản minor — NGOÀI vùng hỗ trợ
  apiserver 1.36.8  → kubectl 1.34.1: lệch -2 bản minor — NGOÀI vùng hỗ trợ
  apiserver 1.35.12 → kubectl 1.34.1: lệch -1 bản minor — ĐƯỢC hỗ trợ</div>
<p>Máy soạn có kubectl 1.34.1 — <strong>ngoài vùng hỗ trợ</strong> của hai trong ba bản đang được hỗ trợ. Đây là chuyện thường gặp: kubectl cài một lần từ lâu, cụm lên bản mới, và bạn gõ lệnh bằng một client lệch ba bản mà không hay. Đo lại trên máy của bạn: kết quả sẽ khác.</p>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, có thời gian gợi ý, làm bằng lệnh. Tự làm <em>trước</em> khi đọc lời giải. (Đề cương CKA hiện hành nhấn mạnh vòng đời cụm bằng kubeadm; bài này luyện tay chứ không đoán đề.)</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 8 phút) — sắp thứ tự nâng.</strong> Cụm HA 3 control plane đang ở 1.36.8; worker w2 còn kubelet <strong>1.33.13</strong> (bị bỏ quên), w1 ở 1.36.8. Cần đưa cụm lên 1.37.4. Viết danh sách bước (drain, nâng kubelet, nâng apiserver…) sao cho <em>sau mỗi bước</em> không vi phạm bảng lệch phiên bản. Bộ chấm mô phỏng của bài áp hai bài nộp trong <code>nop-sai.yaml</code> và <code>nop-dung.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-3-1-lech-phien-ban/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải đề thi thật, không phải kubeadm) — bộ chấm của bài, quy tắc theo trang version-skew-policy (đọc 10/12/2026).

# nop-sai.yaml
 1. nang-apiserver cp1 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 2. nang-apiserver cp2 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 3. nang-apiserver cp3 1.37.4          SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 4. nang-controller  1.37.4            SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 5. drain w2                           SAI ← kubelet w2 1.33.13: cũ hơn apiserver 4 bản (tối đa 3)
 6. nang-kubelet w2 1.34.13            ok
 7. uncordon w2                        ok
  mọi bước hợp lệ: TRƯỢT (5 lỗi) · apiserver+controller đã ở 1.37: ĐẠT

# nop-dung.yaml
 1. drain w2                           ok
 2. nang-kubelet w2 1.34.13            ok
 3. uncordon w2                        ok
 4. nang-apiserver cp1 1.37.4          ok
 5. nang-apiserver cp2 1.37.4          ok
 6. nang-apiserver cp3 1.37.4          ok
 7. nang-controller  1.37.4            ok
  mọi bước hợp lệ: ĐẠT (0 lỗi) · apiserver+controller đã ở 1.37: ĐẠT</div>
<div class="callout ok"><p><strong>Lời giải & chấm:</strong> nếu nâng apiserver lên 1.37 khi w2 còn 1.33, w2 thành lệch <strong>4</strong> bản — vi phạm ngay từ bước đầu, và bước "nâng kubelet w2" đến quá muộn. Phải nâng kubelet w2 lên <strong>ít nhất 1.34</strong> (drain → nâng → uncordon) <em>trước</em>. Lưu ý: 1.34 vừa đủ vào vùng của 1.37 nhưng đã EOL (mục 6) — thực tế nên nâng tiếp. Sai hay gặp: nâng apiserver trước vì "control plane luôn đi trước", quên rằng <em>luật có hai chiều</em>: apiserver đi trước kubelet, nhưng kubelet quá cũ phải được kéo lên trước một nhịp.</p></div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 6 phút) — kiểm kê.</strong> Ghi tên node và phiên bản kubelet của mọi node vào <code>/root/kubelet.txt</code> (mỗi node một dòng), rồi in bản server để đối chiếu.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{"&#92;t"}{.status.nodeInfo.kubeletVersion}{"&#92;n"}{end}' &gt; /root/kubelet.txt
wc -l /root/kubelet.txt
kubectl version | grep -i server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>wc -l</code> in một số bằng số node của cụm (3 trên cụm của bài 0.1); mỗi dòng trong <code>kubelet.txt</code> có tên node, một ký tự tab, rồi <code>v1.xx.y</code>; dòng "Server Version" cho bản apiserver. <strong>Đạt khi:</strong> số dòng đúng số node và bạn chỉ ra được node nào (nếu có) cách apiserver từ 2 bản trở lên. Sai hay gặp: dùng <code>-o wide</code> rồi tự đếm cột; gõ <code>kubectl version --client</code> và tưởng đó là bản server.</p></div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng bận tâm</h3>
<p>cuongthai.com là Cloudflare → nginx → Docker Compose trên <strong>một</strong> VPS; không có cụm nên <strong>không có bảng lệch kiểu này</strong>: không có kubelet cũ hơn apiserver, không có "hop". Phần tương đương là chuyện "hai mảnh phải khớp nhau" bạn đã trả giá thật: ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) — build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Bài học "build xanh không có nghĩa là ảnh chạy được" chính là lý do dự án Kubernetes <em>viết luật lệch thành bảng</em> và để <code>kubeadm upgrade apply</code> <strong>tự chặn</strong> khi vi phạm (nó "enforces the version skew policies") — giống chốt kiểm bạn thêm trước khi đẩy ảnh, chỉ là chốt được cài sẵn trong công cụ.</p>
<p>Việc tương đương hằng ngày của bạn: ghim tag ảnh (<code>postgres:17</code>, không <code>latest</code>) và ghi phiên bản vào một tệp trong Git — đó là "bảng phiên bản" của hệ thống một VPS. <strong>Khi nào đáng bận tâm tới chính sách lệch:</strong> khi bạn thật sự vận hành một cụm — nhiều node, nhiều đội dùng chung, khách hàng có cam kết thời gian hoạt động. Còn một người, một VPS, chấp nhận khôi phục theo giờ thì Compose + script + ghim tag là hợp lý (xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a> và <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>). Với cụm <em>managed</em> (EKS/GKE/AKS), nhà cung cấp lo control plane và thường có hạn hỗ trợ riêng cho từng bản — nhưng việc nâng phiên bản, add-on và kiểm manifest cũ <strong>vẫn là việc của đội bạn</strong> (kiểm trang của nhà cung cấp để biết chính sách cụ thể).</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, viễn thông, khách doanh nghiệp — nói định tính): có <strong>lịch nâng cấp</strong> theo năm (mỗi bản minor được vá khoảng một năm, nên mỗi cụm thường nâng vài lần mỗi năm), phiên bản mục tiêu ghi trong Git cạnh tệp cấu hình kubeadm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), và một <strong>cụm nháp</strong> cùng cấu hình để thử trước.</li>
<li><strong>Một "change request"</strong> cho mỗi hop: đính kèm ghi chú phát hành đã đọc, kết quả quét manifest, bản sao lưu etcd mới (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>), cửa sổ bảo trì, và kế hoạch lùi (rollback).</li>
<li><strong>Cảnh báo tự động</strong>: một việc theo lịch (ví dụ job trong CI — xem khoá <a href="/courses/github-actions">github-actions</a>) đọc phiên bản các node và so với bảng lệch; cảnh báo khi có node cách apiserver 2 bản trở lên, và khi bản đang chạy sắp vào chế độ bảo trì/EOL.</li>
<li><strong>Quét manifest trong pipeline</strong>: mọi MR sửa YAML/Helm chart chạy bước kiểm apiVersion so với bản cụm đích; dùng <code>--dry-run=server</code> trên cụm nháp để thấy cảnh báo <code>Warning:</code>.</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường được giao <em>đọc</em>: lập bảng phiên bản cụm (như mục 7), so với bảng lệch, tìm node/ client lệch, và tìm bản EOL của phiên bản đang chạy để đưa vào backlog. Bạn <em>không</em> được giao nâng control plane tuần đầu — nhưng nếu bạn viết bảng đúng và chỉ ra "kubectl của CI cách cụm hai bản", đó là đóng góp thật.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): bạn không có <code>kubeadm</code> trên control plane, nhưng vẫn có bảng lệch (kubelet/node group so với control plane do nhà cung cấp quản), vẫn phải nâng node group, add-on và đọc ghi chú phát hành. EKS học kỹ ở khoá <code>aws-devops-pro</code> (đang soạn).</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "kubelet được cũ hơn kube-apiserver bao nhiêu phiên bản? Mới hơn thì sao?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> kubelet <em>không được mới hơn</em> apiserver; được cũ hơn tối đa ba bản minor (kubelet dưới 1.25 chỉ hai). Ví dụ apiserver 1.37 thì kubelet hợp lệ là 1.37, 1.36, 1.35, 1.34. Mới hơn thì không nằm trong vùng được hỗ trợ.</li>
<li><strong>Đào sâu: "Cụm HA đang nâng dở, có hai bản apiserver thì sao?"</strong> — vùng của kubelet thu hẹp theo bản <em>cũ nhất</em> của apiserver (1.37 và 1.36 ⇒ kubelet 1.36, 1.35, 1.34).</li>
<li><strong>Lỗi hay gặp:</strong> nói "kubelet phải bằng apiserver" (quá chặt) hoặc "kubelet cũ bao nhiêu cũng được".</li>
</ul>
<p><strong>Câu 2 (fresher) — "Cụm đang 1.35, muốn lên 1.37. Làm thế nào?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> không nhảy cóc; hai hop 1.35 → 1.36 → 1.37. Mỗi hop: đọc ghi chú phát hành, sao lưu etcd, nâng apiserver từng cái, rồi controller-manager/scheduler, rồi kubelet từng node có drain, rồi add-on; kiểm cụm Ready trước khi sang hop sau.</li>
<li><strong>Đào sâu: "Vì sao không nhảy cóc kể cả cụm một control plane?"</strong> — trang chính sách: luật deprecate/đổi API của dự án đòi apiserver không bỏ qua bản minor, kể cả một apiserver.</li>
<li><strong>Lỗi hay gặp:</strong> nâng worker trước control plane; hoặc nghĩ "nâng patch cũng phải từng bản" (patch thì không cần từng bản một).</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "Trước khi nâng, làm sao biết manifest nào dùng API sắp bị gỡ?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> đọc ghi chú phát hành (Urgent Upgrade Notes, Deprecation, API Change) và Deprecated API Migration Guide; quét kho manifest/Helm chart bằng máy; trên cụm xem header <code>Warning</code>, dùng <code>--dry-run=server</code>, và metric <code>apiserver_requested_deprecated_apis</code> có nhãn <code>removed_release</code>; thử trên cụm nháp.</li>
<li><strong>Đào sâu: "Object đã tạo bằng API cũ nằm trong etcd có mất không?"</strong> — theo trang deprecation guide, object đã lưu vẫn truy cập được qua API mới; thứ vỡ là manifest và client còn gửi apiVersion cũ.</li>
<li><strong>Lỗi hay gặp:</strong> tin rằng bảng API bị gỡ của một trang đã đủ (nó dừng ở 1.32), hoặc quên kiểm Operator/Helm chart của bên thứ ba.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Công ty cam kết luôn chạy bản còn được hỗ trợ. Thiết kế quy trình thế nào?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> mỗi bản minor hỗ trợ khoảng 14 tháng (12 chuẩn + 2 bảo trì) và ra khoảng 3 bản/năm, nên lập lịch hop đều đặn (không dồn một năm một lần vì sẽ phải qua 3 hop liên tiếp); cụm nháp tự động; cảnh báo phiên bản node/kubectl; sao lưu etcd trước mỗi hop; patch nâng hàng tháng, minor nâng theo lịch; với HA nâng từng control plane; ghi lại bài học mỗi hop.</li>
<li><strong>Đào sâu: "Nếu một node bị bỏ ở 1.33 khi cụm lên 1.37?"</strong> — vi phạm luật ba bản; phải nâng kubelet đó trước (thành từng hop với kubeadm), nên đừng để tích nợ.</li>
<li><strong>Lỗi hay gặp:</strong> coi "còn trong bảng lệch" là "còn được hỗ trợ"; quên rằng bản 1.34 hợp lệ ở luật lệch nhưng đã hết vá.</li>
</ul>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Bài 3.2</strong> — chạy thật <code>kubeadm upgrade plan/apply/node</code> và nâng kubelet từng node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; <strong>3.3</strong> drain/cordon an toàn: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>; <strong>3.4</strong> thêm/gỡ node và vá hệ điều hành: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li><strong>Chương 4</strong> — sao lưu etcd trước mỗi hop: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>. <strong>Bài 5.2</strong> — nâng cấp tự gia hạn chứng chỉ do kubeadm quản: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li><strong>Bài 11.3</strong> — admission webhook phải theo kịp apiserver: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>; <strong>bài 2.2</strong> — kubeadm init/join và bản kubeadm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>.</li>
<li><strong>Khoá khác</strong>: đọc số phiên bản và tag ở <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2</a>; khai tử API có báo trước ở <a href="/courses/api-design/learn?lessonSlug=api-4-3-deprecation">API Design 4.3</a>; đo phiên bản bằng đồng hồ ở <a href="/courses/observability-monitoring">observability-monitoring</a>; quy trình khi nâng cấp hỏng ở <a href="/courses/incident-response">incident-response</a> (đang soạn).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-kiem-lech.mjs</code> và <code>03-lich-ho-tro.mjs</code>. Đổi ngày tham chiếu của <code>03-…</code> bằng đối số (ví dụ <code>node chay/cka-3-1-lech-phien-ban/03-lich-ho-tro.mjs 2027-03-01</code>) và ghi lại trạng thái của 1.35 vào ngày đó.</li>
<li>Thêm một kịch bản của riêng bạn vào <code>cum-labflow.yaml</code> (ví dụ: "kubectl của CI 1.35.12, cụm đã 1.37.4") và chạy lại <code>01-…</code>; tự dự đoán kết quả trước khi chạy.</li>
<li>Chạy <code>04-quet-api-bi-go.mjs 24</code> rồi <code>04-… 37</code>; đếm số tài liệu "ĐÃ GỠ" ở mỗi mức và giải thích vì sao khác nhau.</li>
<li>Trên 3 máy ảo: chạy năm lệnh ở mục 7 và dán kết quả vào một bảng "thành phần — phiên bản — vùng cho phép"; nếu cụm của bạn chỉ có một bản duy nhất, tính thử mặt trần của hop kế tiếp.</li>
</ol><p><strong>Đạt khi:</strong> chương trình báo kịch bản kubectl-CI của bạn là VI PHẠM (hoặc HỢP LỆ) đúng như bạn dự đoán; bạn nêu được hạn EOL của bản cụm đang chạy; và bảng phiên bản cụm thật của bạn khớp với đầu ra của <code>01-…</code> khi nhập vào <code>cum-labflow.yaml</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Khoảng cách phiên bản minor giữa hai thành phần; chính sách ghi rõ mức lệch được hỗ trợ.</span></div>
  <div class="kv"><span class="k">Minor / patch (bản phụ / bản vá)</span><span class="v">Số y và z trong x.y.z; luật lệch đếm số y; nâng minor có rủi ro API, nâng patch thì ít.</span></div>
  <div class="kv"><span class="k">Hop (một bước nâng)</span><span class="v">Một lần nâng đúng một bản minor; muốn lên xa phải qua nhiều hop.</span></div>
  <div class="kv"><span class="k">EOL — end of life (hết vòng đời)</span><span class="v">Ngày bản minor không còn nhận bản vá; trước đó có hai tháng bảo trì.</span></div>
  <div class="kv"><span class="k">Maintenance mode (chế độ bảo trì)</span><span class="v">Hai tháng cuối: chỉ vá CVE, phụ thuộc và lỗi lõi nặng.</span></div>
  <div class="kv"><span class="k">Deprecation (đánh dấu sắp bỏ)</span><span class="v">API còn dùng được nhưng sẽ bị gỡ; cụm báo bằng header Warning và metric.</span></div>
  <div class="kv"><span class="k">Urgent Upgrade Notes (ghi chú nâng cấp khẩn)</span><span class="v">Mục đầu của ghi chú phát hành, đọc trước khi nâng.</span></div>
  <div class="kv"><span class="k">Admission webhook (chốt kiểm của bên ngoài)</span><span class="v">Dịch vụ ngoài được apiserver hỏi trước khi nhận object; phải theo kịp phiên bản API mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phiên bản <code>x.y.z</code>: luật lệch chỉ đếm số minor (y); patch ra hàng tháng, minor ra khoảng ba bản mỗi năm.</li>
<li>kube-apiserver là tâm: kubelet và kube-proxy cũ hơn tối đa 3 bản (không bao giờ mới hơn); controller-manager/scheduler bằng hoặc cũ hơn 1; kubectl ±1; nhóm apiserver HA lệch tối đa 1 — và khi đang nâng dở vùng cho phép của các thành phần khác thu hẹp.</li>
<li>Chỉ nâng từng bản minor một (kể cả cụm một control plane); trong mỗi hop: apiserver → controller-manager/scheduler → kubelet (drain) → kube-proxy/add-on; kubelet cách ba bản là còi báo động vì hop sau sẽ chặn.</li>
<li>Mỗi bản minor được hỗ trợ khoảng 14 tháng (12 chuẩn + 2 bảo trì) rồi EOL; luật lệch và luật hỗ trợ là hai thứ khác nhau (kubelet 1.34 hợp lệ dưới 1.37 nhưng 1.34 đã hết vá).</li>
<li>Bảng lệch không báo API/nhãn/cờ bị gỡ: đọc Urgent Upgrade Notes, Deprecation, API Change và Deprecated API Migration Guide; để cụm tự mách bằng header Warning, audit annotation và metric <code>apiserver_requested_deprecated_apis</code>.</li>
<li>Object đã lưu vẫn đọc được qua API mới; thứ vỡ là manifest và client dùng apiVersion cũ — quét kho manifest bằng máy trước khi nâng, và thử trên cụm nháp.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Trang gốc của bài: mức lệch được hỗ trợ của từng thành phần và thứ tự nâng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/patch-releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Patch Releases</span><span class="lc-sub">Nhịp bản vá, 12 tháng chuẩn + 2 tháng bảo trì và ngày EOL của từng bản minor.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Quy trình nâng cấp và việc kubeadm upgrade apply làm (bài 3.2 đi sâu).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Deprecation Policy</span><span class="lc-sub">Vòng đời API alpha/beta/GA, header Warning và metric deprecated.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/deprecation-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Deprecated API Migration Guide</span><span class="lc-sub">Danh sách API đã ngừng phục vụ theo từng bản kèm API thay thế.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, gồm Reddit "Pi-Day" 14/03/2023 khi nâng 1.23 lên 1.24.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Upgrading with kubeadm: control plane first, then nodes|||3.2 — Nâng cấp bằng kubeadm: control plane trước, rồi tới node",
      slug: "cka-3-2-nang-cap",
      type: "LESSON",
      isFreePreview: true,
      description: "Nâng cấp cụm kubeadm từng bước — plan, apply, upgrade node, kubelet/kubectl từng node, worker từng cái một — và cách cứu khi nâng cấp hỏng giữa chừng, kèm mô phỏng và bộ chấm đề kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Cluster lifecycle</span>
<h2>Upgrading with kubeadm: the control plane goes first, then node by node — and what to do when it breaks halfway</h2>
<p class="lead">Lesson 3.1 gave you the <em>rules of the game</em> (who may differ from whom, and by how many versions). This lesson is the <strong>real upgrade session</strong>: each <code>kubeadm upgrade plan</code>, <code>apply</code> and <code>node</code> command, why the kubelet must be upgraded separately, why workers go one at a time, what kubeadm overwrites, and what to do when it stops midway. You get an upgrade plan generated from a YAML file, a CKA-style grader, and a command sequence to type on your own three virtual machines.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-3-2-nang-cap/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-3-2-nang-cap/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A one-minute recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1 — Version skew policy</a>: upgrade <strong>one minor version at a time</strong> (1.36 → 1.37, never 1.35 → 1.37); the kubelet is <em>never newer</em> than kube-apiserver and may be up to three versions older; within one "hop" (one upgrade step) the order is apiserver → controller-manager/scheduler → kubelet. And in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">lesson 1.5</a> you saw that a kubeadm control plane runs as <strong>static pods</strong> (manifests in <code>/etc/kubernetes/manifests</code> that the kubelet reads and runs by itself, without going through the kube-apiserver front desk). This lesson uses both ideas: upgrading the control plane is really <em>replacing the manifest files</em> in that directory.</p></div>
<p>An everyday picture: the building is occupied and you must <strong>replace the elevators and the wiring</strong> while residents keep living there. You do not cut power to the whole building. You do the <em>management office first</em> (front desk, ledger, room planner — the control plane), then <em>one floor at a time</em> (floor manager = kubelet): invite that floor's guests to another floor (drain), repair, test, and open the doors again (uncordon). This lesson is that <strong>construction procedure</strong>, plus the list of "what if the power fails halfway".</p>
<p>Four questions answered here: (1) what do <code>kubeadm upgrade plan</code> and <code>apply</code> do, and where do they run? (2) why must the kubelet and kubectl still be upgraded <em>by hand</em> on every node? (3) how do you upgrade workers so the applications do not notice? (4) how do you rescue an <code>apply</code> that fails midway? The details of <code>drain</code>/<code>cordon</code> are left to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>; adding/removing nodes and OS patching are in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">lesson 3.4</a>.</p>

<h3>2. The map of the whole upgrade session</h3>
<p>According to the <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">Upgrading kubeadm clusters page</a> (read on 10 Dec 2026), the high-level workflow has only three jobs: <strong>upgrade one primary control plane node → upgrade the additional control plane nodes → upgrade the worker nodes</strong>. Inside each node a small rhythm repeats. See the whole picture first:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 0</span><span class="lz-t">Prepare</span><span class="lz-d">Read the release notes, back up etcd, check nodes are Ready, swap off, switch the package repository to the new minor version.</span></div>
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The FIRST control plane</span><span class="lz-d">Install the new kubeadm → <code>kubeadm upgrade plan</code> → <code>kubeadm upgrade apply v1.37.x</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The OTHER control planes (if any)</span><span class="lz-d">One at a time: install the new kubeadm → <code>kubeadm upgrade node</code>. No plan, no apply.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Kubelet + kubectl on each node</span><span class="lz-d">drain → install the new kubelet/kubectl packages → restart kubelet → uncordon. Do it for every control plane node.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Workers, one (or a few) at a time</span><span class="lz-d">new kubeadm → <code>kubeadm upgrade node</code> → drain → new kubelet → restart → uncordon.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Final checks</span><span class="lz-d"><code>kubectl get nodes</code>: every node Ready and the VERSION column changed; check add-ons, certificates, applications.</span></div>
</div>
<p>The three <code>kubeadm upgrade</code> subcommands are easy to confuse, so here they are in a table (from the <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">kubeadm upgrade reference page</a>):</p>
<table><thead><tr><th>Command</th><th>Where it runs, how many times</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>kubeadm upgrade plan</code></td><td>Control plane (needs <code>/etc/kubernetes/admin.conf</code>); only on the first control plane</td><td><strong>Checks only</strong>: whether the cluster can be upgraded, which versions you can upgrade to, and a table of component config version states. Changes nothing.</td></tr>
<tr><td><code>kubeadm upgrade apply v1.37.x</code></td><td><strong>Once</strong>, on the first control plane</td><td>Upgrades the control plane components (static pods), uploads configuration to ConfigMaps, applies the new CoreDNS and kube-proxy, renews the certificates kubeadm manages.</td></tr>
<tr><td><code>kubeadm upgrade node</code></td><td>Each remaining control plane <em>and</em> each worker</td><td>Other control planes: upgrades static pods + kubelet configuration. Workers: upgrades only that node's kubelet configuration.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Two more commands not in the table:</strong> <code>kubeadm upgrade diff</code> prints the changes that would be applied to the static pod manifests (safe, view only), and <code>--dry-run</code> on <code>apply</code>/<code>node</code> "does not change any state, just outputs what actions would be performed" — two tools well worth running on a staging cluster before the real day.</p></div>

<h3>3. Before you upgrade: six things must be done</h3>
<p>The upgrade page has a short "Before you begin" list; experienced operators add a few more. Every item has a concrete reason:</p>
<table><thead><tr><th>#</th><th>Task</th><th>Why</th></tr></thead><tbody>
<tr><td>1</td><td>Read the release notes of the target version (Urgent Upgrade Notes) — method in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a></td><td>The upgrade page says "Make sure you read the release notes carefully." Removed flags, APIs and labels are listed there.</td></tr>
<tr><td>2</td><td>Back up etcd (and application data in your databases)</td><td>The page says <code>kubeadm upgrade</code> does not touch workloads but "backups are always a best practice". How: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a> — to be learned in depth there.</td></tr>
<tr><td>3</td><td>Swap is off on every node</td><td>A page requirement: "Swap must be disabled". Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> taught turning swap off; a reboot can bring it back if <code>/etc/fstab</code> still has a swap line.</td></tr>
<tr><td>4</td><td>Every node is <code>Ready</code>, the control plane is healthy</td><td><code>apply</code> itself checks three things: the API server is reachable, all nodes are Ready, the control plane is healthy.</td></tr>
<tr><td>5</td><td>The package repository points at the target minor version</td><td>The community repository <code>pkgs.k8s.io</code> has <strong>a separate repository for each minor version</strong>. Minor upgrade ⇒ change the repository line; a patch upgrade within the same minor does not need it.</td></tr>
<tr><td>6</td><td>A rollback plan and an on-call person</td><td>You will need them in section 9; write them before pressing the button, not after.</td></tr>
</tbody></table>
<p>Items 3 and 4 can be checked by machine. The program below is a <strong>simulation</strong>: it reads five cluster "snapshots" from <code>tien-kiem.yaml</code> and applies the six conditions the documentation page states explicitly. It is <em>not</em> kubeadm — real kubeadm runs dozens of other preflight checks.</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/02-tien-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — kiểm theo https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ (mục "How it works" và "Before you begin")
…
yen-on               cho phép apply
w2-notready          CHẶN  ← node chưa Ready: w2
apiserver-khong-toi  CHẶN  ← API server không tới được; control plane không khoẻ
nhay-coc             CHẶN  ← nhảy 2 bản minor (1.35.12 → 1.37.4) — bỏ qua bản minor không được hỗ trợ
swap-bat             CHẶN  ← swap đang bật (trang yêu cầu tắt swap)
…
Ghi chú: trang tham chiếu mô tả --force là "nâng dù một số yêu cầu chưa đạt" và --ignore-preflight-errors hạ lỗi preflight thành cảnh báo. Bài này KHÔNG thử cờ nào qua mặt được kiểm tra nào: sửa node/mạng/swap trước rồi mới nâng.</div>
<p>Reading the result: <code>yen-on</code> passes; <code>w2-notready</code> is blocked because one node is not Ready; <code>nhay-coc</code> is blocked because 1.35 → 1.37 skips a minor version; <code>swap-bat</code> is blocked by swap. The lesson is not "which flag gets around it" but <strong>fix the cause first, then upgrade</strong>.</p>

<h3>4. Switch the package repository to the new minor version</h3>
<p>On Ubuntu/Debian the repository line lives in one file (page <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/change-package-repository/" target="_blank" rel="noopener">Changing the Kubernetes package repository</a>). For example, at 1.36 the URL contains <code>v1.36</code>; to upgrade to 1.37 change exactly that text. Do it on <strong>each node</strong> you are about to upgrade:</p>
<pre><code class="language-bash">cat /etc/apt/sources.list.d/kubernetes.list
<span class="tok-comment"># deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.36/deb/ /</span>
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
apt-cache madison kubeadm | head -5</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no apt) — on your virtual machines you should see:</strong> the <code>deb …</code> line in the file contains <code>v1.37</code> after the edit; <code>apt-cache madison kubeadm</code> lists lines like <code>kubeadm | 1.37.x-… | https://pkgs.k8s.io/core:/stable:/v1.37/deb  Packages</code>. <strong>Done when:</strong> you see at least one 1.37 line (the newest patch announced in lesson 3.1 is 1.37.4 — your machine will show a newer patch if one exists). The file name may differ on your machine: if <code>cat</code> says there is no such file, find the file you created in lesson 2.1.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to change the repository, then installing "the latest" and seeing only 1.36.</strong> The old minor repository contains only the patches of <em>that minor version</em>: <code>apt-cache madison kubeadm</code> never shows 1.37. Beginners think the repository is "not updated" or the network is broken. Avoidance: treat "change the repository line" as the first step on <em>every</em> node in every minor hop; the exam grader in section 11 reports an error if you install a 1.37 package while the repository still points at v1.36.</p></div>

<h3>5. The first control plane: new kubeadm → plan → apply</h3>
<p>First upgrade the <strong>kubeadm tool itself</strong> on this node (the cluster is untouched). The upgrade page's commands use <code>apt-mark</code> to un-hold and re-hold — because in lesson 2.1 you held <code>kubelet kubeadm kubectl</code> so apt would not upgrade a minor version by itself:</p>
<pre><code class="language-bash">sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
kubeadm version
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no kubeadm) — on your cp1 you should see:</strong> <code>kubeadm version</code> prints 1.37.4; <code>kubeadm upgrade plan</code> checks whether the cluster can be upgraded, lists the versions you can upgrade to and prints a table of the component config version states (per the page: "checks that your cluster can be upgraded, and fetches the versions you can upgrade to… also shows a table with the component config version states"); <code>apply</code> asks for confirmation (unless <code>-y</code>) and when finished prints the two lines <code>[upgrade/successful] SUCCESS! Your cluster was upgraded to "v1.37.x". Enjoy!</code> and <code>[upgrade/kubelet] Now that your control plane is upgraded, please proceed with upgrading your kubelets…</code>. <strong>Done when:</strong> you see the SUCCESS line and <code>kubectl get pods -n kube-system</code> shows cp1's kube-apiserver, kube-controller-manager, kube-scheduler and etcd Running (pod names end with <code>-cp1</code>). If <code>apply</code> reports an error, do not add force flags — go to section 9.</p></div>
<p>One thing to remember right away: <code>apply</code> uses the version you type as the target, and the upgrade page requires installing exactly that kubeadm first (the line "Verify that the download works and has the expected version"). This lesson's simulator also catches the case where you type <code>apply</code> before kubeadm has been upgraded.</p>

<h3>5.1 What <code>kubeadm upgrade apply</code> does inside</h3>
<p>The reference page lists the <strong>phases</strong> that <code>apply</code> runs, in order. When <code>apply</code> stops midway, the phase name on the last log line tells you where:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">preflight</div><div class="lz-nsub">Checks before doing anything: API server reachable, all nodes Ready, control plane healthy, version skew rules, container images available or pullable.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">control-plane</div><div class="lz-nsub">Upgrades the control plane components (while doing so kubeadm writes backups of the manifests and the local etcd data under <code>/etc/kubernetes/tmp</code>); a component that fails to come up is <strong>rolled back</strong> automatically.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">upload-config</div><div class="lz-nsub">Uploads the ClusterConfiguration and the kubelet configuration to ConfigMaps so other nodes can read them later.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-config</div><div class="lz-nsub">Upgrades the kubelet configuration of this very node.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">bootstrap-token</div><div class="lz-nsub">Configures the bootstrap token and the cluster-info RBAC rules.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">addon (coredns, kube-proxy)</div><div class="lz-nsub">Applies the new CoreDNS and kube-proxy manifests. Since 1.28 kubeadm does this only <strong>after the LAST control plane has been upgraded</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">post-upgrade</div><div class="lz-nsub">Runs the post-upgrade tasks.</div></div></div>
</div>
<p>Three practical consequences, all from the documentation page: (a) <strong>all control plane containers are restarted</strong> because the hash of the container spec changes — the API server goes down and comes back up; <code>kubectl</code> may report connection refused for a while, do not panic; (b) <code>apply</code> <strong>does not upgrade the CNI</strong> — the CNI provider has its own instructions (if the CNI runs as a DaemonSet you only do it once); (c) with an HA cluster you <em>must</em> upgrade control planes sequentially — the CoreDNS/kube-proxy add-ons are upgraded only after the last one.</p>

<h3>5.2 How a static pod is replaced — and what gets overwritten</h3>
<p>Picture kubeadm as a <strong>house painter</strong>: it repaints the whole wall following the blueprint in its hand, and does not keep the extra strokes you drew by hand. For the control plane the "blueprint" is the <strong>ClusterConfiguration stored in the <code>kubeadm-config</code> ConfigMap</strong> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), plus the <em>patches</em> you point to with <code>--patches</code>. kubeadm generates new manifests from that and overwrites them in <code>/etc/kubernetes/manifests</code>; the kubelet sees the changed file, stops the old container and creates a new one.</p>
<p>The program below reads two abbreviated manifest files of this lesson with js-yaml and prints the difference. Scenario A is the "clean" upgrade — only the image tag changes. Scenario B is the nastier real-life case: someone once hand-added the flag <code>--event-ttl=2h</code> to the manifest <em>without putting it in the configuration</em>, so the regenerated manifest no longer has it:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/03-manifest-diff.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — chỉ so các trường của hai tệp YAML rút gọn trong thư mục bài; kubeadm upgrade diff thật so manifest THẬT của máy bạn.
== A. Nâng cấp "sạch": chỉ đổi tag ảnh: kube-apiserver (kind Pod, ns kube-system) ==
- image: registry.k8s.io/kube-apiserver:v1.36.8
+ image: registry.k8s.io/kube-apiserver:v1.37.4
spec container KHÁC ⇒ kubelet thấy spec đổi ⇒ dừng container cũ, tạo container mới

== B. Manifest bị tái sinh từ cấu hình KHÔNG có --event-ttl: kube-apiserver (kind Pod, ns kube-system) ==
- image: registry.k8s.io/kube-apiserver:v1.36.8
+ image: registry.k8s.io/kube-apiserver:v1.37.4
- --event-ttl=2h
spec container KHÁC ⇒ kubelet thấy spec đổi ⇒ dừng container cũ, tạo container mới

Cờ nào mất ở B? --event-ttl=2h</div>
<div class="callout warn"><p><strong>This is a simulation, not kubeadm:</strong> the two files <code>kube-apiserver-1.36.yaml</code>/<code>kube-apiserver-1.37-tai-sinh.yaml</code> are abbreviated versions written for this lesson; the program only compares keys and values. On your machine the real tool is <code>sudo kubeadm upgrade diff v1.37.4</code> (see the changes that would be applied to the static pods) and comparing <code>/etc/kubernetes/manifests</code> with the copy you keep in Git.</p></div>
<p>The page <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a> says clearly which groups of things are overwritten or must be redone after <code>kubeadm upgrade</code>:</p>
<table><thead><tr><th>You edited by hand…</th><th>After <code>kubeadm upgrade</code>…</th><th>How to keep it for good</th></tr></thead><tbody>
<tr><td>Flags in a static pod manifest (<code>extraArgs</code>…)</td><td>The manifest is regenerated from the ClusterConfiguration; flags that exist only in the file on disk may be lost (scenario B)</td><td>Put them in the <code>ClusterConfiguration</code> (<code>kubectl edit cm -n kube-system kubeadm-config</code> and the file in Git) or use <code>--patches &lt;directory&gt;</code></td></tr>
<tr><td><code>/var/lib/kubelet/config.yaml</code> of one node</td><td>Overwritten with the contents of the cluster-wide <code>kubelet-config</code> ConfigMap</td><td>Edit the ConfigMap for the whole cluster; or edit the file again after upgrading; or put flags in <code>/var/lib/kubelet/kubeadm-flags.env</code></td></tr>
<tr><td>CoreDNS configuration (ConfigMap/Deployment)</td><td>kubeadm does not allow CoreDNS configuration at creation and upgrade; <code>kubeadm upgrade apply</code> <strong>loses</strong> your changes — you must reapply them</td><td>Keep the manifest/Corefile in Git and add a "reapply" step to the runbook (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>)</td></tr>
<tr><td>Labels/taints/CRI socket on the Node object</td><td>May be overwritten</td><td>Prepare a <code>kubectl patch no &lt;node&gt; --patch-file …</code> file and reapply it after the upgrade</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a quick manual edit; after the upgrade it just vanishes".</strong> The cluster ran fine all year thanks to a flag someone added by hand in a manifest or a line in the Corefile; at the next upgrade hop it silently disappears and behaviour changes, with no error. Avoidance: <strong>no change exists only on a node's disk</strong>. Every change goes through the kubeadm configuration file in Git; before and after each hop run <code>kubeadm upgrade diff</code> and back up <code>/etc/kubernetes</code> (the reconfigure page tells you to back up this directory before changing things).</p></div>

<h3>5.3 The certificate renewal that comes along</h3>
<p>A point that is often missed: <code>kubeadm upgrade apply</code> and <code>kubeadm upgrade node</code> <strong>automatically renew the certificates kubeadm manages on that node</strong> (the <code>--certificate-renewal</code> flag, on by default). The page <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a> says: if you upgrade regularly (less than a year between upgrades), kubeadm keeps the cluster "up to date and reasonably secure". That is also why turning renewal off is only for people with their own requirements.</p>
<p>To <em>see</em> the idea, the program below uses <strong>real openssl</strong> to build a toy CA (10 years), issue an apiserver certificate with only 20 days left, then sign it again for 365 days. It is not the cluster's PKI — only an illustration that "renewal" means the CA signs a new certificate with the same name and SANs and a new expiry:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/06-chung-chi.mjs</code></pre>
<div class="out">THẬT (openssl) — nhưng là CA và chứng chỉ ĐỒ CHƠI trong tmp/, không phải PKI của cụm.
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

== 1. CA (10 năm theo mặc định caCertificateValidityPeriod: 87600h)
  subject  CN=kubernetes
  notAfter Dec  6 18:57:22 2036 GMT
  còn      3649 ngày

== 2. Chứng chỉ apiserver, cấp sao cho chỉ còn 20 ngày
  subject  CN=kube-apiserver
  notAfter Dec 29 18:57:23 2026 GMT
  serial   1CFADC9C9714476EEA2E88ACA4A38CE051B5734E
  còn      19 ngày  ← CẢNH BÁO: dưới 30 ngày

== 3. Ký lại từ CA với hạn 365 ngày (8760h) — ý tưởng của "gia hạn"
  subject  CN=kube-apiserver
  notAfter Dec  9 18:57:23 2027 GMT
  serial   1CFADC9C9714476EEA2E88ACA4A38CE051B5734F
  còn      364 ngày
  SAN trước: DNS:kubernetes, DNS:kubernetes.default, DNS:cp1, IP Address:10.96.0.1, IP Address:10.0.0.11
  SAN sau  : DNS:kubernetes, DNS:kubernetes.default, DNS:cp1, IP Address:10.96.0.1, IP Address:10.0.0.11
  SAN giữ nguyên: true
  Chứng chỉ mới vẫn do CA cũ ký (verify): apiserver.crt: OK</div>
<p>The times in the output are from the run on the authoring machine on 10 Dec 2026 (machine time zone); your machine shows other dates but the same shape: "19 days left" → "364 days left", SANs unchanged, <code>verify … OK</code>. On a real cluster you check with <code>sudo kubeadm certs check-expiration</code> before and after the upgrade — details in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a>.</p>
<h3>5.4 Two small notes for the first control plane</h3>
<ul>
<li><strong>etcd and in-flight requests.</strong> Because the kube-apiserver static pod is running at all times (even after you drained the node), if the upgrade includes an etcd upgrade, in-flight requests will <em>stall</em> while the new etcd pod restarts. The upgrade page offers a trick: gracefully stop kube-apiserver a few seconds before <code>apply</code> with <code>killall -s SIGTERM kube-apiserver</code>, wait <code>sleep 20</code>, then run <code>kubeadm upgrade …</code>. This lesson only mentions it; try it on a staging cluster.</li>
<li><strong>A configuration file just for the upgrade.</strong> <code>kubeadm upgrade</code> accepts <code>--config</code> with the type <code>UpgradeConfiguration</code> (<code>kubeadm.k8s.io/v1beta4</code>), which has the sections <code>apply</code>, <code>diff</code>, <code>node</code>, <code>plan</code>, <code>timeouts</code>. For example <code>timeouts.upgradeManifests</code> (default 5 minutes per the v1beta4 page) is the time to wait for the static pod manifests to upgrade. But the reference page warns: the upgrade workflow <strong>was not designed to reconfigure the cluster</strong>; using <code>--config</code> that way has "reports of unexpected results".</li>
</ul>
<pre><code class="language-yaml">apiVersion: kubeadm.k8s.io/v1beta4
kind: UpgradeConfiguration
apply:
  kubernetesVersion: v1.37.4
  certificateRenewal: true
  etcdUpgrade: true
node:
  certificateRenewal: true
timeouts:
  upgradeManifests: 10m</code></pre>
<p>The program below does two <strong>real</strong> things: kubectl 1.34 (client only) generates a PodDisruptionBudget (used in section 8) with <code>--dry-run=client</code>, and it reads the file above with js-yaml and compares the field names with the list copied from the v1beta4 page; the second file deliberately has two mistyped fields:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/07-pdb-va-cau-hinh.mjs</code></pre>
<div class="out">== A. kubectl create poddisruptionbudget --dry-run=client (THẬT, không cần cụm)
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 3
  selector:
    matchLabels:
      app: api
status:
  currentHealthy: 0
  desiredHealthy: 0
  disruptionsAllowed: 0
  expectedPods: 0
→ đọc lại bằng js-yaml: policy/v1 PodDisruptionBudget/api-pdb minAvailable=3 selector={"app":"api"}
→ biến thể: PodDisruptionBudget/web-pdb maxUnavailable=1

== B. Lint UpgradeConfiguration (so với danh sách trường của trang v1beta4)
./upgrade-config.yaml      kubeadm.k8s.io/v1beta4 UpgradeConfiguration: mọi trường đều có trên trang
./upgrade-config-sai.yaml  kubeadm.k8s.io/v1beta4 UpgradeConfiguration: apply.kubeVersion: không có trong trang v1beta4; apply.certificateRenew: không có trong trang v1beta4</div>

<h3>6. The remaining control planes: <code>kubeadm upgrade node</code></h3>
<p>An HA cluster (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>) has several control planes. Each one after the first does the same as above but <strong>with <code>node</code> instead of <code>apply</code></strong>, skips <code>plan</code>, and skips upgrading the CNI (if the CNI runs as a DaemonSet). The page stresses: <em>"The upgrade procedure on control plane nodes should be executed one node at a time."</em> The commands on the second node:</p>
<pre><code class="language-bash">sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade node</code></pre>
<p>Your three-VM lab has only <strong>one</strong> control plane (cp1), so this step is for reading only; the simulation in section 7 does generate it when you add a <code>control-plane</code> node to <code>cum.yaml</code>.</p>

<h3>7. Kubelet and kubectl on each node: the drain → install → restart → uncordon rhythm</h3>
<p>What surprises beginners: <strong>after <code>kubeadm upgrade apply</code> finishes, <code>kubectl get nodes</code> still shows the old version.</strong> Because <code>kubeadm</code> upgrades only the <em>control plane and configuration</em>; <strong>the kubelet is a systemd program running on the node's operating system</strong> (lesson <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — systemd units</a>), installed with apt, so you must upgrade it separately. The VERSION column of <code>kubectl get nodes</code> is the version of the kubelet <em>currently running</em>, not of the installed package — a new package that was not restarted still shows the old version.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7a</span><span class="lz-t">drain</span><span class="lz-d"><code>kubectl drain &lt;node&gt; --ignore-daemonsets</code>: marks the node as not accepting new pods (cordon) and invites running pods to move elsewhere. The page requires it: upgrading the kubelet <em>minor</em> version means draining first.</span></div>
<div class="lz-step"><span class="lz-k">7b</span><span class="lz-t">install packages</span><span class="lz-d"><code>apt-mark unhold</code> → <code>apt-get install kubelet='1.37.x-*' kubectl='1.37.x-*'</code> → <code>apt-mark hold</code>.</span></div>
<div class="lz-step"><span class="lz-k">7c</span><span class="lz-t">restart kubelet</span><span class="lz-d"><code>systemctl daemon-reload</code> then <code>systemctl restart kubelet</code>. From now on the kubelet runs the new version and reports it to the cluster.</span></div>
<div class="lz-step"><span class="lz-k">7d</span><span class="lz-t">uncordon</span><span class="lz-d"><code>kubectl uncordon &lt;node&gt;</code>: the node accepts pods again.</span></div>
</div>
<p>On a control plane, the upgrade page's commands (replace <code>x</code> with the patch you chose, for example <code>4</code>):</p>
<pre><code class="language-bash">kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> after <code>drain</code>, <code>kubectl get nodes</code> shows cp1 with <code>SchedulingDisabled</code> added to STATUS (along with <code>Ready</code>); application pods on cp1 (if any) move to another node; after <code>restart</code>, <code>systemctl status kubelet</code> reports <code>active (running)</code> (the page also suggests <code>journalctl -xeu kubelet</code> for the log); after <code>uncordon</code>, <code>SchedulingDisabled</code> disappears and cp1's VERSION is <code>v1.37.4</code>. <strong>Done when:</strong> cp1 is <code>Ready</code> without <code>SchedulingDisabled</code> and VERSION is v1.37.4. On your kubeadm cluster the control plane usually carries the <code>node-role.kubernetes.io/control-plane</code> taint so few application pods live there — but CoreDNS may be there, and drain will move it away (exactly the reason the page gives: control plane nodes "could be running CoreDNS Pods or other critical workloads").</p></div>
<p><strong>Workers differ from control planes in order.</strong> The page <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/upgrading-linux-nodes/" target="_blank" rel="noopener">Upgrading Linux nodes</a> for workers: upgrade <em>kubeadm and kubectl</em> → <code>kubeadm upgrade node</code> → <strong>drain</strong> (run from a machine with kubectl, usually a control plane) → upgrade the <em>kubelet</em> → restart → uncordon. Note why kubectl is upgraded together with kubeadm: the page explains that kubectl on the node must stay within ±1 version of kube-apiserver (the rule from lesson 3.1) — if you upgrade the control plane by more than one version before upgrading workers, the old node-local kubectl may fall outside the allowed range.</p>
<table><thead><tr><th>Order</th><th>Control plane (first)</th><th>Control plane (others)</th><th>Worker</th></tr></thead><tbody>
<tr><td>1</td><td>Install new kubeadm</td><td>Install new kubeadm</td><td>Install new kubeadm + kubectl</td></tr>
<tr><td>2</td><td><code>kubeadm upgrade plan</code>, <code>apply</code></td><td><code>kubeadm upgrade node</code></td><td><code>kubeadm upgrade node</code></td></tr>
<tr><td>3</td><td>drain</td><td>drain</td><td>drain (run on a machine with kubectl)</td></tr>
<tr><td>4</td><td>Install new kubelet + kubectl</td><td>Install new kubelet + kubectl</td><td>Install new kubelet</td></tr>
<tr><td>5</td><td>restart kubelet, uncordon</td><td>restart kubelet, uncordon</td><td>restart kubelet, uncordon</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>One default to watch (since 1.35, still true in 1.37).</strong> The upgrade page (read 10 Dec 2026) says: on Linux nodes the kubelet defaults to supporting only cgroups v2; with Kubernetes 1.37 the <code>FailCgroupV1</code> kubelet configuration option defaults to <code>true</code> — meaning a node still on cgroups v1 will have problems. The lab's Ubuntu 24.04 runs cgroups v2; check a node with <code>stat -fc %T /sys/fs/cgroup</code> (<code>cgroup2fs</code> means v2). Review cgroups in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>.</p></div>

<h3>7.1 Step-by-step run (A): an upgrade plan generated from a YAML file, rules checked after every step</h3>
<p>To build your own "construction schedule", the lesson has a <strong>simulator</strong> (<code>lib.mjs</code>) and a file describing the cluster. The simulator keeps the order and conditions of the two documentation pages and the skew rules from lesson 3.1; it <strong>ignores</strong> etcd, CoreDNS, kube-proxy, the CNI, run time and mid-way failures. The cluster file:</p>
<pre><code class="language-yaml"># Cụm LabFlow dùng cho bài 3.2: một control plane (cp1) + hai worker (w1, w2) — đúng ba máy ảo của bài 0.1.
# Dữ liệu bài tự đặt để luyện; phiên bản vá lấy từ trang Releases đọc ngày 10/12/2026 (1.36.8, 1.37.4).
cluster: labflow
current: 1.36.8
target: 1.37.4
repo_now: v1.36
nodes:
  - { name: cp1, role: control-plane }
  - { name: w1, role: worker }
  - { name: w2, role: worker }</code></pre>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/01-ke-hoach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — thứ tự theo https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ và /upgrading-linux-nodes/
Bỏ qua: etcd, CoreDNS, kube-proxy, CNI, thời gian chạy, lỗi giữa chừng.

== A. Cụm labflow: 1.36.8 → 1.37.4, kế hoạch SINH RA từ cum.yaml ==
 1. cp1  đổi kho apt sang v1.37                       ok
 2. cp1  cài kubeadm 1.37.4                           ok
 3. cp1  kubeadm upgrade plan                         ok
 4. cp1  kubeadm upgrade apply v1.37.4                ok
 5. cp1  kubectl drain --ignore-daemonsets            ok
 6. cp1  cài kubelet 1.37.4 + kubectl                 ok
 7. cp1  systemctl daemon-reload &amp;&amp; restart kubelet   ok
 8. cp1  kubectl uncordon                             ok
…
→ 22 bước, 0 lỗi. Cuối cùng kubelet đang chạy: cp1=1.37.4 w1=1.37.4 w2=1.37.4

== B. Nhảy cóc: cụm đang 1.35.12, ai đó cài kubeadm 1.37.4 rồi gõ apply thẳng lên 1.37.4 ==
   cài kubeadm 1.37.4: ok; apply → nhảy cóc 1.35.12 → 1.37.4: bỏ qua bản minor là không được hỗ trợ
   Cách đúng: hai hop 1.35 → 1.36, rồi 1.36 → 1.37 (đổi kho apt sang v1.36 trước hop đầu).</div>
<p>The program <em>generates</em> 22 steps from <code>cum.yaml</code> (first control plane → other control planes → each worker) and after <strong>every step</strong> checks: the apiserver group differs by at most 1 version, the running kubelet is not newer than the apiserver and not more than 3 older; plus the procedure's own conditions (change the repository before installing, drain before upgrading a kubelet minor version, target kubeadm before <code>apply</code>/<code>node</code>, <code>apply</code> only once, a worker may not be upgraded before the control plane). Part B shows a 1.35.12 cluster being refused when you <code>apply</code> straight to 1.37.4. Add a node <code>cp2</code> with <code>role: control-plane</code> to <code>cum.yaml</code> and run again to see the <code>kubeadm upgrade node</code> step appear for it.</p>

<h3>8. Upgrading workers one at a time — or a few together</h3>
<p>The upgrade page allows: worker upgrades "should be executed <strong>one node at a time or few nodes at a time</strong>, without compromising the minimum required capacity for running your workloads". Two constraints decide how big "a few" is:</p>
<ul>
<li><strong>Capacity:</strong> when you drain k nodes, those k nodes accept no pods; their pods must fit on the remaining nodes, otherwise some pods will be <code>Pending</code> (waiting for room).</li>
<li><strong>PodDisruptionBudget — PDB:</strong> an object declaring "this application must always keep at least N healthy pods" (<code>minAvailable</code>) or "at most M pods may be down at once" (<code>maxUnavailable</code>). During a drain, kubectl uses the <em>eviction</em> API (evicting pods with a check), and that API <strong>refuses</strong> to evict if it would violate a PDB; kubectl retries until it is allowed. A PDB is the contract between the application team and the cluster operator — learned in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Kubernetes 6.4</a> (being written) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>.</li>
</ul>
<p>Two sample PDBs generated by <strong>real kubectl</strong> (section 5.4, <code>--dry-run=client</code>) are <code>api-pdb</code> (<code>minAvailable: 3</code> for <code>app=api</code>) and <code>web-pdb</code> (<code>maxUnavailable: 1</code>). The program below is a <strong>simulation</strong> using those numbers: four workers of 4000 millicores each, three applications; it drains a batch of k nodes at once, evicts each pod if the PDB allows, and places replacement pods on the remaining node with the most free CPU. It ignores probes, graceful shutdown time, DaemonSets and affinity:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/05-drain-lo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo safely-drain-node và configure-pdb; bỏ qua probe, grace period, DaemonSet, affinity.

== A. Bốn worker, ba ứng dụng (api, web, worker) ==
lô 1 node (w1): XONG  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥2
lô 2 node (w1+w2): XONG  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1
lô 3 node (w1+w2+w3): XONG NHƯNG 1 pod Pending (hết CPU: worker)  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1

== B. Thêm "report": 1 bản, minAvailable 1 ==
lô 1 node (w1): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥2 report≥1
lô 2 node (w1+w2): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1 report≥1
lô 3 node (w1+w2+w3): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict; 1 pod Pending vì hết CPU  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1 report≥1</div>
<p>Reading part A: batches of 1 and 2 finish, and the lowest healthy count measured right after each eviction never drops below <code>minAvailable</code> (api≥3, web≥3); batch 3 is drained technically but leaves <strong>one worker pod Pending</strong> because the total CPU requests (5000m) do not fit on the only node left, w4 (4000m) — "capacity shortfall". Part B adds an application <code>report</code> with a single replica and <code>minAvailable: 1</code>: it can <strong>never be evicted</strong>, so drain hangs forever. The CPU numbers and application names are made-up data; "batch 2 is safe" holds only for this data — on your cluster, calculate again.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a PDB with <code>minAvailable</code> equal to the replica count (or a one-replica app with PDB 1) makes drain hang forever.</strong> Exactly like the <code>report</code> application above: if no pod can be evicted, <code>kubectl drain</code> waits indefinitely and the upgrade session sticks in the middle of the second node. Avoidance: before upgrade day list the PDBs (<code>kubectl get pdb -A</code>) and look for any with <code>ALLOWED DISRUPTIONS</code> equal to 0; agree with the application team to add replicas or switch to <code>maxUnavailable: 1</code>. Do not "solve" it with <code>--disable-eviction</code> or by deleting the PDB at midnight without talking to the app owner — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a> covers this in detail.</p></div>
<p>On your kind cluster/virtual machines you check a drain like this (type 2, no made-up output):</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain w1 --ignore-daemonsets
kubectl get pods -A -o wide --field-selector spec.nodeName=w1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>get pdb -A</code> has an <code>ALLOWED DISRUPTIONS</code> column for each PDB (if a fresh cluster has no PDB yet, the table is empty). <code>drain</code> prints a line like <code>node/w1 cordoned</code>, then <code>evicting pod …</code> lines, ending with <code>node/w1 drained</code>; if a PDB blocks it, kubectl prints a message saying it cannot evict the pod because it would violate the disruption budget, then retries after a few seconds. The third command lists only DaemonSet pods (CNI, kube-proxy…). <strong>Done when:</strong> drain returns <code>drained</code> and the third command shows no application pods of yours. Before the second command you need a multi-replica workload running (for example the Deployment from lesson 0.1) to see pods being evicted.</p></div>

<h3>9. When the upgrade breaks halfway</h3>
<p>This section deserves the most attention in the lesson — it is the moment you get called at midnight. First, a guiding sentence: <strong>kubeadm's upgrade is designed to be re-runnable</strong>. According to the "Recovering from a failure state" section of the upgrade page:</p>
<ul>
<li>If <code>kubeadm upgrade</code> fails and does <em>not roll back</em> (for example an unexpected shutdown), you <strong>run the command again</strong>: it is <em>idempotent</em> (running it many times has the same result as once) and eventually makes the actual state the desired state you declare.</li>
<li>To get out of a bad state you can also run <code>sudo kubeadm upgrade apply --force</code> <strong>without changing the version</strong> the cluster is running.</li>
<li>During the upgrade kubeadm writes backups to <code>/etc/kubernetes/tmp</code>: <code>kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;</code> (the local etcd data of this node; <em>empty</em> if you use external etcd) and <code>kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;</code> (the static pod manifests; a component that did not change has no file). If the automatic rollback also fails, you <strong>copy by hand</strong> their contents back to <code>/var/lib/etcd</code> or <code>/etc/kubernetes/manifests</code>.</li>
<li>After a successful upgrade, <code>/etc/kubernetes/tmp</code> <strong>remains</strong> and you must clean it up by hand.</li>
</ul>
<p>The program below is a <strong>simulation</strong> of three scenarios following that description (the order of the three components inside the control-plane phase is the simulation's assumption; the string <code>&lt;date&gt;-&lt;time&gt;</code> keeps the form used by the documentation page). It shows the difference between "rolled back by itself", "power lost midway" and "the rollback also failed":</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/04-hong-giua-chung.mjs</code></pre>
<div class="out">== thanh-phan-khong-len: Thành phần kube-scheduler bản mới không chạy lên khỏe trong thời hạn chờ (ví dụ thiếu ảnh, manifest hỏng); kubeadm tự lùi được.
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4 ok
  [control-plane] kube-controller-manager → 1.37.4 ok
  [control-plane] kube-scheduler → 1.37.4: KHÔNG lên khỏe
  [rollback] chép manifest từ sao lưu: kube-apiserver=1.36.8 kube-controller-manager=1.36.8 kube-scheduler=1.36.8
  → THẤT BẠI: đã tự lùi về 1.36.8
  Trạng thái: apiserver=1.36.8 controller-manager=1.36.8 scheduler=1.36.8 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
…
== mat-dien-giua-chung: Máy mất điện ngay sau khi ba thành phần control plane đã nâng xong, trước pha addon; không còn tiến trình kubeadm nào để tự lùi.
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4 ok
  [control-plane] kube-controller-manager → 1.37.4 ok
  [control-plane] kube-scheduler → 1.37.4 ok
  [upload-config] ok
  [kubelet-config] ok
  [bootstrap-token] ok
  → THẤT BẠI: tiến trình bị giết (mất điện) sau pha bootstrap-token
  Trạng thái: apiserver=1.37.4 controller-manager=1.37.4 scheduler=1.37.4 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
Lần 2: chạy lại kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver đã ở 1.37.4 — bỏ qua
  [control-plane] kube-controller-manager đã ở 1.37.4 — bỏ qua
  [control-plane] kube-scheduler đã ở 1.37.4 — bỏ qua
…
== lui-tu-dong-cung-hong: Thành phần kube-apiserver bản mới không lên, và việc tự lùi cũng hỏng (đĩa đầy khi chép tệp về).
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4: KHÔNG lên khỏe
  → THẤT BẠI: tự lùi cũng hỏng — kube-apiserver kẹt ở manifest bản 1.37.4 không chạy được; cần chép tay từ kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;
  Trạng thái: apiserver=1.37.4 controller-manager=1.36.8 scheduler=1.36.8 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
Cách xử lý: chép tay manifest từ kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt; về /etc/kubernetes/manifests (chỉ có tệp nào đã đổi), kiểm kubelet chạy lại static pod, rồi sửa nguyên nhân (đĩa) và chạy lại.
  Sau khi chép tay: apiserver=1.36.8 controller-manager=1.36.8 scheduler=1.36.8
Lần 2: sau khi sửa nguyên nhân, chạy lại kubeadm upgrade apply v1.37.4</div>
<p>What the three scenarios mean: (1) <strong>the new component does not come up</strong> → kubeadm copies the old manifests back, the cluster stays on the old version, you fix the cause and run <code>apply</code> again; (2) <strong>power loss</strong> after the control plane was upgraded but before the addon phase → run <code>apply</code> again: components already at the right version are skipped and the remaining phases finish; (3) <strong>the rollback also fails</strong> (disk full) → you copy the manifests by hand from the backup folder, check that the kubelet runs the static pods again, fix the root cause (the disk), and run again. In the end all three reach the same goal, 1.37.4.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does kubectl still answer?</div><div class="lz-nsub">No → the apiserver is dead or restarting: <code>sudo crictl ps -a</code> on the control plane, look at the kube-apiserver container; <code>journalctl -u kubelet</code> to see whether the kubelet sees the manifest and the image (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which phase did the kubeadm log stop at?</div><div class="lz-nsub">Phase <code>preflight</code> → nothing changed yet, fix the condition and run again. Phase <code>control-plane</code> → check whether kubeadm already rolled back (compare the manifests with the <code>kubeadm-backup-manifests-…</code> folder). A later phase → the control plane is already upgraded, only finishing remains: run again.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Run <code>kubeadm upgrade apply v1.37.x</code> again</div><div class="lz-nsub">Idempotent. If still stuck in a bad state: <code>--force</code> with the version the cluster is currently running, per the documentation page.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rollback failed / manifest stuck on the new version</div><div class="lz-nsub">Copy by hand from <code>kubeadm-backup-manifests-…</code> to <code>/etc/kubernetes/manifests</code>; etcd data from <code>kubeadm-backup-etcd-…</code> to <code>/var/lib/etcd</code> is only the last resort.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cluster data lost</div><div class="lz-nsub">Restore from the <strong>etcd snapshot you took and stored off the node</strong> — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a> (to be learned in depth there).</div></div></div>
</div>
<p><strong>If it breaks on a worker</strong> (the kubelet does not start after installing): a worker does not run the control plane's static pods, so the cluster stays alive; the node is merely NotReady. You cordon it (if not already), read <code>systemctl status kubelet</code> and <code>journalctl -xeu kubelet</code> to find the reason (bad configuration, cgroups, certificates — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>), fix it and restart. How to read logs: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>. The kubeadm-upgrade page has <strong>no</strong> "downgrade" section: what it describes for going back is the backup folders above; so an etcd backup before every hop and a staging cluster are your real rollback plan.</p>
<div class="callout danger"><p><strong>A real incident: "the upgrade succeeded" does not mean the system works.</strong> On 14 March 2023 (Pi Day), Reddit had a major outage after upgrading a cluster from 1.23 to 1.24: the node label <code>node-role.kubernetes.io/master</code> no longer existed, so a network configuration (Calico) selected the wrong thing. Their write-up is in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue — this lesson uses only that much; read the original there. The lesson for your runbook: after every hop check <em>function</em> (DNS, pod network, ingress, one real application), not just "kubeadm printed SUCCESS".</p></div>

<h3>10. Final checks at the end of the upgrade</h3>
<pre><code class="language-bash">kubectl get nodes
kubectl get pods -n kube-system
kubectl version
sudo kubeadm certs check-expiration
sudo ls /etc/kubernetes/tmp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>get nodes</code>: all three nodes <code>Ready</code> and VERSION <code>v1.37.4</code> (a node still on <code>v1.36.8</code> means its kubelet was not upgraded/restarted); <code>get pods -n kube-system</code>: control plane pods, CoreDNS, kube-proxy and the CNI all <code>Running</code> with <code>RESTARTS</code> not climbing; <code>kubectl version</code>: the Client and Server lines share minor 1.37; <code>kubeadm certs check-expiration</code>: the expiry column of the kubeadm-managed certificates is about a year from today; <code>ls /etc/kubernetes/tmp</code>: two <code>kubeadm-backup-…</code> folders still to clean up. <strong>Done when:</strong> the first four are right and you have noted the backups to clean up in your task list.</p></div>
<p>Then run a <em>functional</em> check the way your team always does (for example call a real service through the ingress). Only then declare "done" and close the maintenance window.</p>

<h3>11. Exam-style tasks (practice — not real exam questions)</h3>
<p>Two self-written tasks in the CKA style: a short brief, a suggested time, done with commands. Do them <em>before</em> reading the solution. (The current CKA curriculum includes "cluster lifecycle with kubeadm"; this lesson trains your hands, it does not guess the exam.)</p>
<div class="callout warn"><p><strong>Task A (suggested 10 minutes) — write the right order.</strong> The labflow cluster is at 1.36.8 (the apt repository still points at v1.36). Bring <strong>cp1 and w1 to 1.37.4</strong>; w2 stays at 1.36.8 (the service team asked for tomorrow); in the end no node may remain cordoned. Write the list of steps in a YAML file (each step has <code>op</code>, <code>node</code>, <code>ver</code>). The grader applies two sample submissions <code>nop-sai.yaml</code> and <code>nop-dung.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/08-cham-de.mjs</code></pre>
<div class="out">== Bài nộp ./nop-sai.yaml ==
 1. w1   cài kubelet 1.37.4                           SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (đổi dòng trong kubernetes.list trước)
 2. w1   đổi kho apt sang v1.37                       ok
 3. w1   cài kubelet 1.37.4                           SAI ← nâng kubelet w1 lên bản minor mới mà CHƯA drain (trang kubeadm-upgrade: phải drain trước)
 4. w1   systemctl daemon-reload &amp;&amp; restart kubelet   SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 5. cp1  đổi kho apt sang v1.37                       SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 6. cp1  cài kubeadm 1.37.4                           SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 7. cp1  kubeadm upgrade apply v1.37.4                ok
 8. cp1  cài kubelet 1.37.4 + kubectl                 SAI ← nâng kubelet cp1 lên bản minor mới mà CHƯA drain (trang kubeadm-upgrade: phải drain trước)
 9. cp1  systemctl daemon-reload &amp;&amp; restart kubelet   ok
  ✔ apiserver cp1 = 1.37.4
  ✔ kubelet cp1 = 1.37.4
  ✔ kubelet w1 = 1.37.4
  ✔ kubelet w2 giữ 1.36.8
  ✔ không node nào còn cordon
  ✘ không vi phạm bước nào
→ 5/6 — CHƯA ĐẠT
…
== Bài nộp ./nop-dung.yaml ==
…
  ✔ apiserver cp1 = 1.37.4
  ✔ kubelet cp1 = 1.37.4
  ✔ kubelet w1 = 1.37.4
  ✔ kubelet w2 giữ 1.36.8
  ✔ không node nào còn cordon
  ✔ không vi phạm bước nào
→ 6/6 — ĐẠT</div>
<div class="callout ok"><p><strong>Solution &amp; grading:</strong> the right order is <em>change repository → new kubeadm → plan → apply → drain → new kubelet/kubectl → restart → uncordon</em> for cp1, then <em>change repository → new kubeadm+kubectl → upgrade node → drain → new kubelet → restart → uncordon</em> for w1. The wrong submission makes four root mistakes: installing the kubelet before the repository was changed; upgrading the w1 kubelet without draining; restarting the w1 kubelet at 1.37 <em>before</em> the apiserver is at 1.37 (a kubelet newer than the apiserver — outside the supported range); and upgrading the cp1 kubelet but forgetting to drain. The end state can still "look right" while the procedure is wrong — in real work that is when the cluster is disrupted and nobody understands why. Note: the grader is this lesson's simulation, not the exam's grader.</p></div>
<div class="callout warn"><p><strong>Task B (suggested 8 minutes) — inventory before upgrading.</strong> Write each node's name and kubelet version to <code>/root/ver.txt</code>; write the list of PDBs of all namespaces to <code>/root/pdb.txt</code>; print the server version.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{" "}{.status.nodeInfo.kubeletVersion}{"&#92;n"}{end}' &gt; /root/ver.txt
kubectl get pdb -A &gt; /root/pdb.txt
kubectl version | grep -i server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>ver.txt</code> has one line per node, "name space v1.xx.y"; <code>pdb.txt</code> is the PDB table (or a message that no resources were found if there is no PDB yet — then the file is empty or has only that message); the Server Version line prints the apiserver version. <strong>Done when:</strong> the number of lines in <code>ver.txt</code> equals the number of nodes and you can point out which PDB has <code>ALLOWED DISRUPTIONS</code> equal to 0. Common mistake: using <code>--client</code> and thinking it is the server version.</p></div>

<h3>12. For cuongthai.com: how it is done today, and when it is worth caring</h3>
<p>cuongthai.com is Cloudflare → nginx → Docker Compose on <strong>one</strong> VPS; there is no cluster, so no "control plane first, nodes after". The equivalent is <code>deploy-nha.sh</code>: build the image on the home machine, the VPS pulls it and swaps the container — so an "upgrade" there is <strong>swapping one container</strong>, fast and simple, but it shares one thing with this lesson: <em>it too can succeed technically and fail functionally</em>. On 18 Aug 2026 the backend image was built from the wrong Dockerfile (Alpine/musl base but a glibc Prisma engine) — build green, push green, swap green, then the backend restarted endlessly and the API was down with 502 for about seven minutes. You fixed it with a check before pushing; on the cluster side that is exactly why a runbook has a "check function" step after every hop instead of trusting the SUCCESS line, and why kubeadm rolls manifests back when a component fails to come up.</p>
<p>Likewise your post-deploy smoke test (a route that returns 404 means the deploy is broken) corresponds to "after the hop, check DNS/ingress/a real application". And when you update the VPS operating system you accept a short outage instead of draining node by node — one VPS has no other node to "invite the guests to". <strong>When the procedure in this lesson is worth it:</strong> when you run a real cluster — several nodes, several teams, an uptime commitment — and need to upgrade while the applications "do not know". One person, one VPS, accepting recovery in hours: Compose + scripts + PostgreSQL backups are reasonable; that is the spirit of the <a href="/courses/deploy-vps">Deploy VPS course</a>. For a company that does not want to upgrade control planes itself, a managed cluster (EKS/GKE/AKS) handles the control plane — but upgrading nodes, add-ons and PDBs remains the team's job.</p>

<h3>13. How companies do it</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, telecoms, enterprise clients — said qualitatively): an <strong>annual upgrade calendar</strong> (each minor version is patched for about a year, so each cluster is upgraded several times a year); kubeadm configuration files and the patches directory live in Git (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>); a <strong>staging cluster</strong> with the same configuration to rehearse each hop.</li>
<li>A <strong>change request</strong> for each hop: attach the release notes you read, a fresh etcd backup <em>whose restore has been tried</em>, the output of <code>kubeadm upgrade plan</code>/<code>diff</code> on staging, the maintenance window, the runbook command by command, and the rollback plan.</li>
<li><strong>A partly automated runbook</strong> (Ansible or scripts — the <code>infrastructure-as-code</code> course, being written, learns this in depth) but a person still confirms at the milestones: after the control plane, after each node, after the functional check.</li>
<li><strong>Alerts:</strong> node versions more than one off the plan, nodes NotReady for long, certificates close to expiry, PDBs with <code>ALLOWED DISRUPTIONS = 0</code> (the trap of section 8) — so the on-call person does not discover them mid-upgrade.</li>
<li><strong>Access:</strong> only a few people hold cluster-admin and SSH access to the control plane; there is a recorded emergency path for when kubectl does not answer.</li>
<li><strong>What will an intern DevOps meet in the first week on a project?</strong> Usually <em>not</em> upgrading the control plane. You may be given: running <code>kubeadm upgrade plan</code>/<code>diff</code> on a staging cluster, building a node version table (section 11 task B), listing PDBs with zero allowed disruptions, cleaning <code>/etc/kubernetes/tmp</code> after a hop, or rewriting the runbook as a checklist. Doing it right and asking the right question ("what is this hop's rollback plan?") is a real contribution.</li>
<li><strong>Managed clusters</strong> (EKS/GKE/AKS): the provider upgrades the control plane when you trigger it; you still upgrade the nodes (node groups) and add-ons, check for removed APIs and PDBs. EKS is learned in depth in the <code>aws-devops-pro</code> course (being written).</li>
</ul>

<h3>14. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "State the order for upgrading a kubeadm cluster."</strong></p>
<ul>
<li><strong>Model answer:</strong> read the release notes, back up etcd, change the package repository to the target minor; upgrade kubeadm on the first control plane → <code>kubeadm upgrade plan</code> → <code>apply</code>; other control planes use <code>upgrade node</code>; each node has its kubelet/kubectl upgraded separately with the rhythm drain → install → restart kubelet → uncordon; then workers one at a time; finally check <code>kubectl get nodes</code>.</li>
<li><strong>Follow-up: "Why not upgrade workers first?"</strong> — the kubelet must not be newer than kube-apiserver (the skew rule of lesson 3.1) and <code>upgrade node</code> on a worker takes its configuration from a cluster whose control plane is already upgraded.</li>
<li><strong>Common mistake:</strong> forgetting that <code>apply</code> does not upgrade the kubelet; forgetting to change the package repository.</li>
</ul>
<p><strong>Question 2 (fresher) — "After <code>kubeadm upgrade apply</code> finished, <code>kubectl get nodes</code> still shows 1.36. Why?"</strong></p>
<ul>
<li><strong>Model answer:</strong> the VERSION column is the kubelet version currently running on each node. <code>apply</code> only upgrades the control plane (static pods) and configuration; the kubelet is an operating system package, so you must install the new one and run <code>daemon-reload</code> + <code>restart kubelet</code> on each node.</li>
<li><strong>Follow-up: "What if the package is installed but not restarted?"</strong> — the old kubelet keeps running and the VERSION column stays old.</li>
<li><strong>Common mistake:</strong> thinking the Server line of <code>kubectl version</code> is the node version.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "<code>kubeadm upgrade apply</code> stopped midway. What do you do?"</strong></p>
<ul>
<li><strong>Model answer:</strong> look at the last phase in the log and check whether kubeadm already rolled back; if the control plane was already upgraded, run <code>apply</code> again (idempotent); if stuck, <code>apply --force</code> with the version currently running; if the rollback failed, copy manifests from <code>/etc/kubernetes/tmp/kubeadm-backup-manifests-…</code>; only at the very end restore etcd from a snapshot.</li>
<li><strong>Follow-up: "Why a separate snapshot when kubeadm already backs up etcd?"</strong> — kubeadm's backup is <em>local</em> to one node, on the same machine; lose the machine and you lose the copy, and with external etcd that folder is empty.</li>
<li><strong>Common mistake:</strong> deleting the backup folder too early; adding force flags (<code>--force</code>) without understanding the cause.</li>
</ul>
<p><strong>Question 4 (3+ years) — "Upgrade a 50-node cluster with no application disruption: how do you design the procedure?"</strong></p>
<ul>
<li><strong>Model answer:</strong> staging cluster first; a PDB for every multi-replica application, and audit PDBs with 0 allowed disruptions; compute capacity to decide the batch size (or add spare nodes first, "surge"); upgrade one canary node, watch metrics and logs for a while, then widen the batch; functional-check gates between batches; a runbook, a rollback plan and an etcd snapshot whose restore has been rehearsed; notify the teams.</li>
<li><strong>Follow-up: "How many nodes per batch is safe?"</strong> — it depends on the remaining capacity and the PDBs: calculate it, like the simulation in section 8; there is no universal number.</li>
<li><strong>Common mistake:</strong> answering with a fixed number "always 10%"; forgetting that control planes must be upgraded sequentially and before workers.</li>
</ul>

<h3>15. Related knowledge — where to go next</h3>
<ul>
<li><strong>Lesson 3.3</strong> — <code>drain</code>, DaemonSets, emptyDir, pods without a controller: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>; <strong>3.4</strong> — adding/removing nodes, OS patching and reboots: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li><strong>Chapter 4</strong> — backing up etcd before every hop and restoring when needed: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. <strong>Lesson 5.2</strong> — certificates and renewal: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li><strong>Chapter 10</strong> — debugging NotReady nodes and a broken control plane: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li><strong>Other courses</strong>: systemd and logs in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">10.3</a>; running applications on a cluster in the <a href="/courses/kubernetes">kubernetes course</a>; incident handling in <a href="/courses/incident-response">incident-response</a> (being written); measuring the cluster with gauges in <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ke-hoach.mjs</code>, <code>02-tien-kiem.mjs</code> and <code>05-drain-lo.mjs</code>. Before re-running <code>05-…</code>, predict: if you raise the CPU request of <code>worker</code> in <code>worker.yaml</code> to 1500, which batch starts to have Pending pods?</li>
<li>Add a node <code>cp2</code> (<code>role: control-plane</code>) to <code>cum.yaml</code>, run <code>01-…</code> again and point out where <code>cp2</code>'s <code>kubeadm upgrade node</code> step sits relative to <code>w1</code>.</li>
<li>Fix <code>nop-sai.yaml</code> one mistake at a time until <code>08-cham-de.mjs</code> prints <code>6/6 — ĐẠT</code>.</li>
<li>On the three virtual machines (a cluster built at 1.36.x by setting <code>K8S_MINOR="v1.36"</code> in lesson 2.1): do sections 4–10 to upgrade to 1.37.4; every command has a "you should see" callout. If your cluster is already at 1.37.4, only run <code>kubeadm upgrade plan</code> and <code>kubeadm upgrade diff</code> on cp1 to read the result, and do not upgrade.</li>
</ol><p><strong>Done when:</strong> <code>08-cham-de.mjs</code> grades your submission 6/6; you can explain why the kubelet is upgraded by hand; and (if you did it on the VMs) <code>kubectl get nodes</code> shows three Ready nodes with VERSION v1.37.4.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubeadm upgrade plan</span><span class="v">Only checks whether the cluster can be upgraded and lists the versions you can upgrade to; changes nothing.</span></div>
  <div class="kv"><span class="k">kubeadm upgrade apply</span><span class="v">Runs once on the first control plane: upgrades static pods, configuration, CoreDNS, kube-proxy, renews certificates.</span></div>
  <div class="kv"><span class="k">kubeadm upgrade node</span><span class="v">Used for the remaining control planes and every worker; a worker only gets its kubelet configuration upgraded.</span></div>
  <div class="kv"><span class="k">Idempotent</span><span class="v">Running it many times has the same result as running it once; that is why re-running <code>kubeadm upgrade</code> is the main rescue.</span></div>
  <div class="kv"><span class="k">Drain / cordon / uncordon</span><span class="v">Move the guests off a node before maintenance, then let the node accept pods again.</span></div>
  <div class="kv"><span class="k">PodDisruptionBudget (PDB)</span><span class="v">Declares the minimum number of pods that must stay healthy; the eviction API refuses to evict a pod if it would violate it.</span></div>
  <div class="kv"><span class="k">Static pod manifest</span><span class="v">A file in <code>/etc/kubernetes/manifests</code> that the kubelet runs by itself; upgrading replaces these files.</span></div>
  <div class="kv"><span class="k">Rollback</span><span class="v">kubeadm copies the old manifests back if a new component fails to come up; the backup folders live in <code>/etc/kubernetes/tmp</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Order: backup + change repository → first control plane (<code>kubeadm upgrade plan</code>, <code>apply</code>) → other control planes (<code>upgrade node</code>, sequentially) → kubelet/kubectl on each node → workers one or a few at a time.</li>
<li><code>apply</code> upgrades the control plane (static pods), configuration, CoreDNS, kube-proxy and renews certificates, but <strong>does not upgrade the kubelet</strong>: each node must drain → install → <code>daemon-reload</code> + restart kubelet → uncordon; the VERSION column of <code>kubectl get nodes</code> follows the running kubelet.</li>
<li>kubeadm regenerates manifests from the ClusterConfiguration: hand edits to manifests, the kubelet <code>config.yaml</code> or CoreDNS may be overwritten — every change must live in the configuration files/patches in Git.</li>
<li>How many workers you can upgrade at once is limited by the remaining capacity and PDBs; a PDB with 0 allowed disruptions makes drain hang forever.</li>
<li>If it breaks midway: read the last phase; kubeadm may roll back by itself; re-run (idempotent), <code>--force</code> with the running version, copy by hand from <code>kubeadm-backup-…</code> in <code>/etc/kubernetes/tmp</code>, and finally restore the etcd snapshot.</li>
<li>Check function after every hop, not only the SUCCESS line; this lesson's simulations keep the documented rules but cannot replace a real cluster.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The lesson's main page: the control plane → worker procedure, "How it works" and "Recovering from a failure state".</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/upgrading-linux-nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Upgrading Linux nodes</span><span class="lc-sub">The worker-specific procedure: kubeadm, <code>upgrade node</code>, drain, kubelet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">kubeadm upgrade (reference)</span><span class="lc-sub">The phases of apply/node, the <code>--dry-run</code>, <code>--patches</code>, <code>--certificate-renewal</code> flags and <code>upgrade diff</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster</span><span class="lc-sub">What kubeadm overwrites during an upgrade and how to keep configuration for good.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Drain that respects PodDisruptionBudgets, and notes on DaemonSets.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents, including write-ups about cluster upgrades.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Vòng đời cụm</span>
<h2>Nâng cấp bằng kubeadm: control plane đi trước, rồi từng node — và việc cần làm khi nó hỏng giữa chừng</h2>
<p class="lead">Bài 3.1 cho bạn <em>luật chơi</em> (ai được lệch ai bao nhiêu bản). Bài này là <strong>buổi nâng cấp thật</strong>: từng lệnh <code>kubeadm upgrade plan</code>, <code>apply</code>, <code>node</code>, vì sao kubelet phải nâng riêng, vì sao worker nâng từng cái một, cái gì bị kubeadm ghi đè, và phải làm gì khi nó dừng giữa đường. Bạn sẽ có một kế hoạch nâng cấp sinh từ tệp YAML, một bộ chấm đề kiểu CKA, và một chuỗi lệnh để gõ trên ba máy ảo của mình.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-3-2-nang-cap/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-3-2-nang-cap/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại một phút — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1 — Chính sách lệch phiên bản</a>: chỉ nâng <strong>từng bản minor một</strong> (1.36 → 1.37, không nhảy 1.35 → 1.37); kubelet <em>không bao giờ mới hơn</em> kube-apiserver và được cũ hơn tối đa ba bản; trong một "hop" (một bước nâng) thứ tự là apiserver → controller-manager/scheduler → kubelet. Và ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-5-kubelet-cri">bài 1.5</a> bạn đã thấy control plane của kubeadm chạy như <strong>static pod</strong> (pod tĩnh — manifest nằm trong <code>/etc/kubernetes/manifests</code>, kubelet tự đọc và chạy, không qua lễ tân kube-apiserver). Bài này dùng cả hai ý đó: nâng control plane thực chất là <em>thay các tệp manifest</em> trong thư mục ấy.</p></div>
<p>Liên tưởng đời thường: toà nhà đang chạy, bạn phải <strong>thay hệ thống thang máy và đường điện</strong> mà cư dân vẫn ở. Bạn không cúp điện cả toà: làm <em>ban điều hành trước</em> (quầy lễ tân, sổ cái, người xếp phòng — chính là control plane), rồi mới tới <em>từng tầng một</em> (quản lý tầng = kubelet): mời khách của tầng đó sang tầng khác (drain), sửa, kiểm tra, rồi mở cửa lại (uncordon). Bài này chính là bản <strong>quy trình thi công</strong> đó, kèm danh sách "nếu giữa chừng mất điện thì sao".</p>
<p>Bốn câu bài trả lời: (1) <code>kubeadm upgrade plan</code> và <code>apply</code> làm gì, chạy ở đâu? (2) vì sao còn phải nâng kubelet và kubectl <em>bằng tay</em> trên từng node? (3) nâng worker thế nào để ứng dụng không biết? (4) <code>apply</code> hỏng giữa chừng thì cứu bằng cách nào? Chi tiết lệnh <code>drain</code>/<code>cordon</code> để dành cho <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>; thêm/gỡ node và vá hệ điều hành ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">bài 3.4</a>.</p>

<h3>2. Bản đồ cả buổi nâng cấp</h3>
<p>Theo <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">trang Upgrading kubeadm clusters</a> (đọc ngày 10/12/2026), quy trình ở mức cao chỉ có ba việc: <strong>nâng một control plane đầu tiên → nâng các control plane còn lại → nâng worker</strong>. Bên trong mỗi node lại lặp một nhịp nhỏ. Nhìn cả bức tranh trước khi vào chi tiết:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 0</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">Đọc ghi chú phát hành, sao lưu etcd, kiểm node Ready, tắt swap, đổi kho gói sang bản minor mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Control plane ĐẦU TIÊN</span><span class="lz-d">Cài kubeadm mới → <code>kubeadm upgrade plan</code> → <code>kubeadm upgrade apply v1.37.x</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Control plane KHÁC (nếu có)</span><span class="lz-d">Từng cái một: cài kubeadm mới → <code>kubeadm upgrade node</code>. Không plan, không apply.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kubelet + kubectl mỗi node</span><span class="lz-d">drain → cài gói kubelet/kubectl mới → restart kubelet → uncordon. Làm cho từng node control plane.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Worker, từng cái (hoặc vài cái)</span><span class="lz-d">kubeadm mới → <code>kubeadm upgrade node</code> → drain → kubelet mới → restart → uncordon.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm cuối</span><span class="lz-d"><code>kubectl get nodes</code>: mọi node Ready và cột VERSION đã đổi; kiểm add-on (thành phần bổ trợ như CoreDNS, CNI), chứng chỉ, ứng dụng.</span></div>
</div>
<p>Ba lệnh con của <code>kubeadm upgrade</code> hay bị nhầm, nên xếp thành bảng (theo <a href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">trang tham chiếu kubeadm upgrade</a>):</p>
<table><thead><tr><th>Lệnh</th><th>Chạy ở đâu, mấy lần</th><th>Việc nó làm</th></tr></thead><tbody>
<tr><td><code>kubeadm upgrade plan</code></td><td>Control plane (cần <code>/etc/kubernetes/admin.conf</code>); chỉ trên control plane đầu tiên</td><td><strong>Chỉ kiểm tra</strong>: cụm có nâng được không, có những bản nào để nâng tới, và bảng trạng thái phiên bản cấu hình thành phần. Không đổi gì.</td></tr>
<tr><td><code>kubeadm upgrade apply v1.37.x</code></td><td><strong>Một lần</strong>, trên control plane đầu tiên</td><td>Nâng các thành phần control plane (static pod), tải cấu hình lên ConfigMap, áp CoreDNS và kube-proxy mới, gia hạn chứng chỉ do kubeadm quản.</td></tr>
<tr><td><code>kubeadm upgrade node</code></td><td>Mỗi control plane còn lại <em>và</em> mỗi worker</td><td>Control plane khác: nâng static pod + cấu hình kubelet. Worker: chỉ nâng cấu hình kubelet của node đó.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Hai lệnh chưa thấy ở bảng:</strong> <code>kubeadm upgrade diff</code> in ra những thay đổi sẽ áp lên manifest static pod (an toàn, chỉ xem), và <code>--dry-run</code> của <code>apply</code>/<code>node</code> "không đổi trạng thái, chỉ in việc sẽ làm" — hai công cụ rất đáng chạy trên cụm nháp trước ngày thật.</p></div>

<h3>3. Trước khi nâng: sáu điều phải xong</h3>
<p>Trang nâng cấp nêu một danh sách "Before you begin" ngắn; thêm vào đó là những điều người vận hành giàu kinh nghiệm không bỏ qua. Mỗi điều có một lý do cụ thể:</p>
<table><thead><tr><th>#</th><th>Việc</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>1</td><td>Đọc ghi chú phát hành của bản đích (Urgent Upgrade Notes) — cách làm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a></td><td>Trang nâng cấp ghi rõ "Make sure you read the release notes carefully." Cờ, API, nhãn bị gỡ nằm ở đó.</td></tr>
<tr><td>2</td><td>Sao lưu etcd (và dữ liệu ứng dụng trong CSDL)</td><td>Trang nói <code>kubeadm upgrade</code> không đụng workload nhưng "backups are always a best practice". Cách làm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a> — sẽ học kỹ ở đó.</td></tr>
<tr><td>3</td><td>Swap đã tắt trên mọi node</td><td>Điều kiện của trang: "Swap must be disabled". Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> đã dạy tắt swap; reboot có thể bật lại nếu <code>/etc/fstab</code> còn dòng swap.</td></tr>
<tr><td>4</td><td>Mọi node đang <code>Ready</code>, control plane khoẻ</td><td>Chính <code>apply</code> kiểm ba điều: API server tới được, mọi node Ready, control plane khoẻ.</td></tr>
<tr><td>5</td><td>Kho gói trỏ đúng bản minor đích</td><td>Kho cộng đồng <code>pkgs.k8s.io</code> có <strong>một kho riêng cho mỗi bản minor</strong>. Nâng minor ⇒ phải đổi dòng kho; nâng patch cùng minor thì không cần.</td></tr>
<tr><td>6</td><td>Kế hoạch lùi và người trực</td><td>Bạn sẽ cần chúng ở mục 9; viết trước khi bấm, không phải sau.</td></tr>
</tbody></table>
<p>Điều 3 và 4 máy kiểm được. Đoạn dưới là <strong>mô phỏng</strong>: đọc năm "ảnh chụp" cụm trong <code>tien-kiem.yaml</code> và áp sáu điều kiện mà trang tài liệu nêu rõ. Nó <em>không</em> phải kubeadm — kubeadm thật còn hàng chục kiểm tra preflight (kiểm tra trước chuyến bay) khác.</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/02-tien-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — kiểm theo https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ (mục "How it works" và "Before you begin")
…
yen-on               cho phép apply
w2-notready          CHẶN  ← node chưa Ready: w2
apiserver-khong-toi  CHẶN  ← API server không tới được; control plane không khoẻ
nhay-coc             CHẶN  ← nhảy 2 bản minor (1.35.12 → 1.37.4) — bỏ qua bản minor không được hỗ trợ
swap-bat             CHẶN  ← swap đang bật (trang yêu cầu tắt swap)
…
Ghi chú: trang tham chiếu mô tả --force là "nâng dù một số yêu cầu chưa đạt" và --ignore-preflight-errors hạ lỗi preflight thành cảnh báo. Bài này KHÔNG thử cờ nào qua mặt được kiểm tra nào: sửa node/mạng/swap trước rồi mới nâng.</div>
<p>Đọc kết quả: <code>yen-on</code> cho qua; <code>w2-notready</code> bị chặn vì một node chưa Ready; <code>nhay-coc</code> bị chặn vì 1.35 → 1.37 bỏ qua một bản minor; <code>swap-bat</code> bị chặn vì swap. Bài học không phải "cờ nào vượt được" mà là <strong>sửa nguyên nhân trước rồi mới nâng</strong>.</p>

<h3>4. Đổi kho gói sang bản minor mới</h3>
<p>Trên Ubuntu/Debian, dòng kho nằm trong một tệp (trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/change-package-repository/" target="_blank" rel="noopener">Changing the Kubernetes package repository</a>). Ví dụ đang ở 1.36, dòng có <code>v1.36</code> trong URL; muốn nâng lên 1.37 thì sửa đúng chữ đó. Làm trên <strong>từng node</strong> sắp nâng:</p>
<pre><code class="language-bash">cat /etc/apt/sources.list.d/kubernetes.list
<span class="tok-comment"># deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v1.36/deb/ /</span>
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update
apt-cache madison kubeadm | head -5</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm, không có apt) — trên máy ảo của bạn, cần thấy:</strong> dòng <code>deb …</code> trong tệp có <code>v1.37</code> sau khi sửa; <code>apt-cache madison kubeadm</code> liệt kê các dòng dạng <code>kubeadm | 1.37.x-… | https://pkgs.k8s.io/core:/stable:/v1.37/deb  Packages</code>. <strong>Đạt khi:</strong> bạn thấy ít nhất một dòng bản 1.37 (bản vá mới nhất đã công bố ở bài 3.1 là 1.37.4 — máy bạn sẽ thấy bản vá mới hơn nếu có). Tên tệp có thể khác trên máy bạn: nếu <code>cat</code> báo không có tệp, hãy tìm tệp bạn đã tạo ở bài 2.1.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên đổi kho, rồi cài "bản mới nhất" thấy toàn 1.36.</strong> Kho của bản minor cũ chỉ chứa các bản vá của <em>bản minor đó</em>: <code>apt-cache madison kubeadm</code> không hề thấy 1.37. Người mới hay tưởng kho "chưa cập nhật" hoặc mạng hỏng. Cách tránh: coi "đổi dòng kho" là bước đầu tiên của <em>mỗi</em> node trong mỗi hop minor; bộ chấm đề ở mục 11 báo SAI nếu bạn cài gói 1.37 khi kho còn trỏ v1.36.</p></div>

<h3>5. Control plane đầu tiên: kubeadm mới → plan → apply</h3>
<p>Trước hết nâng <strong>chính công cụ kubeadm</strong> trên node này (chưa đụng cụm). Lệnh của trang nâng cấp dùng <code>apt-mark</code> để bỏ ghim rồi ghim lại — vì ở bài 2.1 bạn đã ghim <code>kubelet kubeadm kubectl</code> để apt không tự nâng minor:</p>
<pre><code class="language-bash">sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
kubeadm version
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có kubeadm) — trên cp1 của bạn, cần thấy:</strong> <code>kubeadm version</code> in bản 1.37.4; <code>kubeadm upgrade plan</code> kiểm cụm có nâng được không, liệt kê các bản có thể nâng tới và in một bảng về trạng thái phiên bản của cấu hình thành phần (đúng theo trang tài liệu: "checks that your cluster can be upgraded, and fetches the versions you can upgrade to… also shows a table with the component config version states"); <code>apply</code> hỏi xác nhận (trừ khi có <code>-y</code>) và khi xong in đúng hai dòng <code>[upgrade/successful] SUCCESS! Your cluster was upgraded to "v1.37.x". Enjoy!</code> và <code>[upgrade/kubelet] Now that your control plane is upgraded, please proceed with upgrading your kubelets…</code>. <strong>Đạt khi:</strong> thấy dòng SUCCESS và <code>kubectl get pods -n kube-system</code> cho thấy kube-apiserver, kube-controller-manager, kube-scheduler, etcd của cp1 Running (tên pod có đuôi <code>-cp1</code>). Nếu <code>apply</code> báo lỗi, đừng thêm cờ ép — sang mục 9.</p></div>
<p>Có chỗ cần nhớ ngay: <code>apply</code> dùng phiên bản bạn gõ làm đích, còn trang nâng cấp yêu cầu cài đúng kubeadm bản đó trước (dòng "Verify that the download works and has the expected version"). Bộ mô phỏng của bài bắt cả trường hợp bạn gõ <code>apply</code> khi kubeadm chưa được nâng.</p>

<h3>5.1 <code>kubeadm upgrade apply</code> làm gì bên trong</h3>
<p>Trang tham chiếu liệt kê các <strong>phase</strong> (pha — từng giai đoạn nhỏ) mà <code>apply</code> chạy, theo thứ tự. Khi <code>apply</code> dừng giữa chừng, tên pha ở dòng log cuối cho bạn biết nó dừng ở đâu:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">preflight</div><div class="lz-nsub">Kiểm trước khi làm: API server tới được, mọi node Ready, control plane khoẻ, luật lệch phiên bản, ảnh container có sẵn hoặc kéo được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">control-plane</div><div class="lz-nsub">Nâng các thành phần control plane (trong lúc nâng, kubeadm ghi sao lưu manifest và dữ liệu etcd cục bộ vào <code>/etc/kubernetes/tmp</code>); thành phần nào không lên thì <strong>tự lùi</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">upload-config</div><div class="lz-nsub">Tải ClusterConfiguration và cấu hình kubelet lên các ConfigMap để các node khác đọc lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet-config</div><div class="lz-nsub">Nâng cấu hình kubelet của chính node này.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">bootstrap-token</div><div class="lz-nsub">Cấu hình bootstrap token và các luật RBAC của cluster-info.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">addon (coredns, kube-proxy)</div><div class="lz-nsub">Áp manifest CoreDNS và kube-proxy mới. Từ 1.28, kubeadm chỉ làm bước này <strong>sau khi control plane CUỐI CÙNG đã nâng xong</strong>.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">post-upgrade</div><div class="lz-nsub">Chạy các việc sau nâng cấp.</div></div></div>
</div>
<p>Ba hệ quả thực tế đáng nhớ, tất cả theo trang tài liệu: (a) <strong>tất cả container của control plane bị khởi động lại</strong> vì giá trị băm (hash) của spec container đổi — nghĩa là API server tắt rồi bật; <code>kubectl</code> trong lúc đó có thể báo connection refused một lúc, đừng hoảng; (b) <code>apply</code> <strong>không nâng CNI</strong> — nhà cung cấp CNI có hướng dẫn riêng (nếu CNI chạy dạng DaemonSet thì chỉ cần làm một lần); (c) với cụm HA, bạn <em>phải</em> nâng control plane tuần tự — addon CoreDNS/kube-proxy chỉ được nâng sau cái cuối.</p>

<h3>5.2 Static pod được thay thế thế nào — và cái gì bị ghi đè</h3>
<p>Hình dung kubeadm như một <strong>thợ sơn nhà</strong>: nó sơn lại cả bức tường theo bản vẽ trong tay, chứ không giữ những nét bút bạn vẽ thêm bằng tay. Với control plane, "bản vẽ" là <strong>ClusterConfiguration lưu trong ConfigMap <code>kubeadm-config</code></strong> (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>), cộng các <em>patches</em> (bản vá cấu hình) bạn trỏ bằng <code>--patches</code>. Kubeadm sinh manifest mới từ đó, ghi đè vào <code>/etc/kubernetes/manifests</code>; kubelet thấy tệp đổi nên dừng container cũ và tạo container mới.</p>
<p>Chương trình dưới đọc hai tệp manifest rút gọn của bài bằng js-yaml và in khác biệt. Kịch bản A là nâng cấp "sạch" — chỉ đổi tag ảnh. Kịch bản B giống thực tế khó chịu: ai đó từng sửa tay thêm cờ <code>--event-ttl=2h</code> vào manifest <em>mà không đưa vào cấu hình</em>, nên bản tái sinh không còn cờ ấy:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/03-manifest-diff.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — chỉ so các trường của hai tệp YAML rút gọn trong thư mục bài; kubeadm upgrade diff thật so manifest THẬT của máy bạn.
== A. Nâng cấp "sạch": chỉ đổi tag ảnh: kube-apiserver (kind Pod, ns kube-system) ==
- image: registry.k8s.io/kube-apiserver:v1.36.8
+ image: registry.k8s.io/kube-apiserver:v1.37.4
spec container KHÁC ⇒ kubelet thấy spec đổi ⇒ dừng container cũ, tạo container mới

== B. Manifest bị tái sinh từ cấu hình KHÔNG có --event-ttl: kube-apiserver (kind Pod, ns kube-system) ==
- image: registry.k8s.io/kube-apiserver:v1.36.8
+ image: registry.k8s.io/kube-apiserver:v1.37.4
- --event-ttl=2h
spec container KHÁC ⇒ kubelet thấy spec đổi ⇒ dừng container cũ, tạo container mới

Cờ nào mất ở B? --event-ttl=2h</div>
<div class="callout warn"><p><strong>Đây là mô phỏng, không phải kubeadm:</strong> hai tệp <code>kube-apiserver-1.36.yaml</code>/<code>kube-apiserver-1.37-tai-sinh.yaml</code> là bản rút gọn bài tự viết; chương trình chỉ so khoá-giá-trị. Trên máy bạn, công cụ thật là <code>sudo kubeadm upgrade diff v1.37.4</code> (xem thay đổi sẽ áp lên static pod) và so <code>/etc/kubernetes/manifests</code> với bản bạn lưu trong Git.</p></div>
<p>Trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">Reconfiguring a kubeadm cluster</a> nói rõ ba nhóm điều sẽ bị ghi đè hoặc phải làm lại sau <code>kubeadm upgrade</code>:</p>
<table><thead><tr><th>Bạn đã sửa tay…</th><th>Sau <code>kubeadm upgrade</code> thì…</th><th>Cách giữ lâu dài</th></tr></thead><tbody>
<tr><td>Cờ trong manifest static pod (<code>extraArgs</code>…)</td><td>Manifest được tái sinh từ ClusterConfiguration; cờ chỉ có trong tệp trên đĩa có thể mất (kịch bản B)</td><td>Đưa vào <code>ClusterConfiguration</code> (<code>kubectl edit cm -n kube-system kubeadm-config</code> và tệp trong Git) hoặc dùng <code>--patches &lt;thư-mục&gt;</code></td></tr>
<tr><td><code>/var/lib/kubelet/config.yaml</code> của một node</td><td>Bị ghi đè bằng nội dung ConfigMap <code>kubelet-config</code> của cả cụm</td><td>Sửa ConfigMap cho cả cụm; hoặc sửa lại tệp sau nâng cấp; hoặc đặt cờ trong <code>/var/lib/kubelet/kubeadm-flags.env</code></td></tr>
<tr><td>Cấu hình CoreDNS (ConfigMap/Deployment)</td><td>Kubeadm không cho cấu hình CoreDNS lúc tạo và nâng cấp; <code>kubeadm upgrade apply</code> làm <strong>mất</strong> chỉnh sửa của bạn — phải áp lại</td><td>Lưu manifest/Corefile trong Git và có bước "áp lại" trong runbook (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>)</td></tr>
<tr><td>Nhãn/taint/CRI socket trên đối tượng Node</td><td>Có thể bị ghi đè</td><td>Chuẩn bị tệp <code>kubectl patch no &lt;node&gt; --patch-file …</code> và áp lại sau nâng cấp</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "sửa tay cho nhanh, nâng cấp xong tự mất".</strong> Cụm chạy ổn cả năm nhờ một cờ ai đó thêm tay trong manifest hoặc một dòng Corefile; đến hop nâng cấp, nó âm thầm biến mất và hành vi đổi theo, không có lỗi nào báo. Cách tránh: <strong>không có thay đổi nào chỉ tồn tại trên đĩa của node</strong>. Mọi thay đổi đi qua tệp cấu hình kubeadm trong Git; trước và sau mỗi hop chạy <code>kubeadm upgrade diff</code> và sao lưu <code>/etc/kubernetes</code> (trang reconfigure nhắc sao lưu thư mục này trước khi đổi).</p></div>

<h3>5.3 Gia hạn chứng chỉ đi kèm</h3>
<p>Một điểm hay bị bỏ qua: <code>kubeadm upgrade apply</code> và <code>kubeadm upgrade node</code> <strong>tự gia hạn các chứng chỉ do kubeadm quản trên node đó</strong> (cờ <code>--certificate-renewal</code>, mặc định bật). Trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">Certificate Management with kubeadm</a> nói: nếu bạn nâng cấp đều đặn (cách nhau dưới một năm), kubeadm lo giữ cụm "cập nhật và tương đối an toàn". Đây cũng là lý do tắt gia hạn chỉ dành cho người có yêu cầu riêng.</p>
<p>Để <em>thấy</em> ý tưởng, chương trình dưới dùng <strong>openssl thật</strong> dựng một CA đồ chơi (10 năm), cấp chứng chỉ apiserver chỉ còn 20 ngày, rồi ký lại hạn 365 ngày. Đây không phải PKI của cụm — chỉ là minh hoạ rằng "gia hạn" nghĩa là CA ký một chứng chỉ mới cùng tên và SAN, hạn mới:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/06-chung-chi.mjs</code></pre>
<div class="out">THẬT (openssl) — nhưng là CA và chứng chỉ ĐỒ CHƠI trong tmp/, không phải PKI của cụm.
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

== 1. CA (10 năm theo mặc định caCertificateValidityPeriod: 87600h)
  subject  CN=kubernetes
  notAfter Dec  6 18:57:22 2036 GMT
  còn      3649 ngày

== 2. Chứng chỉ apiserver, cấp sao cho chỉ còn 20 ngày
  subject  CN=kube-apiserver
  notAfter Dec 29 18:57:23 2026 GMT
  serial   1CFADC9C9714476EEA2E88ACA4A38CE051B5734E
  còn      19 ngày  ← CẢNH BÁO: dưới 30 ngày

== 3. Ký lại từ CA với hạn 365 ngày (8760h) — ý tưởng của "gia hạn"
  subject  CN=kube-apiserver
  notAfter Dec  9 18:57:23 2027 GMT
  serial   1CFADC9C9714476EEA2E88ACA4A38CE051B5734F
  còn      364 ngày
  SAN trước: DNS:kubernetes, DNS:kubernetes.default, DNS:cp1, IP Address:10.96.0.1, IP Address:10.0.0.11
  SAN sau  : DNS:kubernetes, DNS:kubernetes.default, DNS:cp1, IP Address:10.96.0.1, IP Address:10.0.0.11
  SAN giữ nguyên: true
  Chứng chỉ mới vẫn do CA cũ ký (verify): apiserver.crt: OK</div>
<p>Thời gian trong output là của lần chạy trên máy soạn ngày 10/12/2026 (múi giờ máy), máy bạn sẽ ra ngày khác nhưng cùng hình dạng: "còn 19 ngày" → "còn 364 ngày", SAN giữ nguyên, <code>verify … OK</code>. Trên cụm thật bạn kiểm bằng <code>sudo kubeadm certs check-expiration</code> trước và sau nâng cấp — chi tiết ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a>.</p>
<h3>5.4 Hai lưu ý nhỏ của control plane đầu tiên</h3>
<ul>
<li><strong>etcd và các request đang bay.</strong> Vì static pod kube-apiserver luôn chạy (kể cả khi đã drain node), nếu lần nâng có cả nâng etcd, các request đang xử lý sẽ <em>đứng</em> trong lúc pod etcd mới khởi động. Trang nâng cấp đưa một mẹo: tắt êm kube-apiserver vài giây trước <code>apply</code> bằng <code>killall -s SIGTERM kube-apiserver</code>, đợi <code>sleep 20</code>, rồi mới chạy <code>kubeadm upgrade …</code>. Bài này chỉ nêu, bạn thử trên cụm nháp.</li>
<li><strong>Tệp cấu hình riêng cho lần nâng.</strong> <code>kubeadm upgrade</code> nhận <code>--config</code> với loại <code>UpgradeConfiguration</code> (<code>kubeadm.k8s.io/v1beta4</code>), có các mục <code>apply</code>, <code>diff</code>, <code>node</code>, <code>plan</code>, <code>timeouts</code>. Ví dụ <code>timeouts.upgradeManifests</code> (mặc định 5 phút theo trang v1beta4) là thời hạn chờ nâng manifest static pod. Nhưng cảnh báo của trang tham chiếu: <code>upgrade</code> <strong>không được thiết kế để đổi cấu hình cụm</strong>; dùng <code>--config</code> để đổi cụm có "báo cáo kết quả bất ngờ".</li>
</ul>
<pre><code class="language-yaml">apiVersion: kubeadm.k8s.io/v1beta4
kind: UpgradeConfiguration
apply:
  kubernetesVersion: v1.37.4
  certificateRenewal: true
  etcdUpgrade: true
node:
  certificateRenewal: true
timeouts:
  upgradeManifests: 10m</code></pre>
<p>Chương trình dưới chạy hai việc <strong>thật</strong>: kubectl 1.34 (chỉ client) sinh một PodDisruptionBudget (sẽ dùng ở mục 8) bằng <code>--dry-run=client</code>, và đọc tệp trên bằng js-yaml rồi so tên trường với danh sách chép từ trang v1beta4; tệp thứ hai cố ý gõ sai hai trường:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/07-pdb-va-cau-hinh.mjs</code></pre>
<div class="out">== A. kubectl create poddisruptionbudget --dry-run=client (THẬT, không cần cụm)
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 3
  selector:
    matchLabels:
      app: api
status:
  currentHealthy: 0
  desiredHealthy: 0
  disruptionsAllowed: 0
  expectedPods: 0
→ đọc lại bằng js-yaml: policy/v1 PodDisruptionBudget/api-pdb minAvailable=3 selector={"app":"api"}
→ biến thể: PodDisruptionBudget/web-pdb maxUnavailable=1

== B. Lint UpgradeConfiguration (so với danh sách trường của trang v1beta4)
./upgrade-config.yaml      kubeadm.k8s.io/v1beta4 UpgradeConfiguration: mọi trường đều có trên trang
./upgrade-config-sai.yaml  kubeadm.k8s.io/v1beta4 UpgradeConfiguration: apply.kubeVersion: không có trong trang v1beta4; apply.certificateRenew: không có trong trang v1beta4</div>

<h3>6. Control plane còn lại: <code>kubeadm upgrade node</code></h3>
<p>Cụm HA (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>) có nhiều control plane. Mỗi cái sau cái đầu làm đúng như trên nhưng <strong>thay <code>apply</code> bằng <code>node</code></strong>, bỏ <code>plan</code> và bỏ bước nâng CNI (nếu CNI chạy dạng DaemonSet). Trang tài liệu nhấn mạnh: <em>"The upgrade procedure on control plane nodes should be executed one node at a time."</em> Lệnh ở node thứ hai:</p>
<pre><code class="language-bash">sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade node</code></pre>
<p>Lab ba máy ảo của bạn chỉ có <strong>một</strong> control plane (cp1), nên bước này chỉ để đọc; phần mô phỏng ở mục 7 có sinh thêm nó khi bạn thêm node <code>control-plane</code> vào <code>cum.yaml</code>.</p>

<h3>7. Kubelet và kubectl trên từng node: nhịp drain → cài → restart → uncordon</h3>
<p>Điều khiến người mới ngạc nhiên: <strong><code>kubeadm upgrade apply</code> xong rồi mà <code>kubectl get nodes</code> vẫn hiện phiên bản cũ.</strong> Vì <code>kubeadm</code> chỉ nâng <em>control plane và cấu hình</em>; <strong>kubelet là một chương trình systemd chạy trên hệ điều hành của node</strong> (bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1 — unit systemd</a>), cài bằng apt, nên bạn phải nâng nó riêng. Cột VERSION của <code>kubectl get nodes</code> là phiên bản kubelet <em>đang chạy</em>, không phải gói đã cài — gói mới nhưng chưa restart thì vẫn hiện cũ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7a</span><span class="lz-t">drain</span><span class="lz-d"><code>kubectl drain &lt;node&gt; --ignore-daemonsets</code>: đánh dấu không nhận pod mới (cordon) và mời pod đang chạy sang node khác. Trang bắt buộc: nâng <em>minor</em> kubelet thì phải drain trước.</span></div>
<div class="lz-step"><span class="lz-k">7b</span><span class="lz-t">cài gói</span><span class="lz-d"><code>apt-mark unhold</code> → <code>apt-get install kubelet='1.37.x-*' kubectl='1.37.x-*'</code> → <code>apt-mark hold</code>.</span></div>
<div class="lz-step"><span class="lz-k">7c</span><span class="lz-t">restart kubelet</span><span class="lz-d"><code>systemctl daemon-reload</code> rồi <code>systemctl restart kubelet</code>. Từ đây kubelet chạy bản mới và báo phiên bản mới cho cụm.</span></div>
<div class="lz-step"><span class="lz-k">7d</span><span class="lz-t">uncordon</span><span class="lz-d"><code>kubectl uncordon &lt;node&gt;</code>: node nhận pod mới trở lại.</span></div>
</div>
<p>Trên control plane, lệnh của trang nâng cấp (các <code>x</code> thay bằng bản vá bạn chọn, ví dụ <code>4</code>):</p>
<pre><code class="language-bash">kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau <code>drain</code>, <code>kubectl get nodes</code> cho cp1 cột STATUS có thêm <code>SchedulingDisabled</code> (kèm <code>Ready</code>); các pod ứng dụng trên cp1 (nếu có) chuyển sang node khác; sau <code>restart</code>, <code>systemctl status kubelet</code> báo <code>active (running)</code> (trang tài liệu cũng gợi ý <code>journalctl -xeu kubelet</code> để xem log); sau <code>uncordon</code>, <code>SchedulingDisabled</code> biến mất và cột VERSION của cp1 là <code>v1.37.4</code>. <strong>Đạt khi:</strong> cp1 <code>Ready</code> không còn <code>SchedulingDisabled</code> và VERSION là v1.37.4. Trên cụm kubeadm của bạn, control plane thường có taint <code>node-role.kubernetes.io/control-plane</code> nên ít pod ứng dụng ở đó — nhưng CoreDNS có thể đang ở đó, và drain sẽ chuyển nó đi (đúng lý do trang tài liệu nhắc: control plane "could be running CoreDNS Pods or other critical workloads").</p></div>
<p><strong>Worker khác control plane ở thứ tự.</strong> Trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/upgrading-linux-nodes/" target="_blank" rel="noopener">Upgrading Linux nodes</a> cho worker: nâng <em>kubeadm và kubectl</em> → <code>kubeadm upgrade node</code> → <strong>drain</strong> (chạy từ máy có kubectl, thường là control plane) → nâng <em>kubelet</em> → restart → uncordon. Lưu ý lý do kubectl được nâng cùng kubeadm: trang giải thích kubectl trên node phải nằm trong ±1 bản so với kube-apiserver (luật ở bài 3.1) — nếu bạn nâng control plane hơn một bản trước khi nâng worker, kubectl cũ trên worker có thể ra khỏi vùng cho phép.</p>
<table><thead><tr><th>Thứ tự</th><th>Control plane (đầu tiên)</th><th>Control plane (khác)</th><th>Worker</th></tr></thead><tbody>
<tr><td>1</td><td>Cài kubeadm mới</td><td>Cài kubeadm mới</td><td>Cài kubeadm + kubectl mới</td></tr>
<tr><td>2</td><td><code>kubeadm upgrade plan</code>, <code>apply</code></td><td><code>kubeadm upgrade node</code></td><td><code>kubeadm upgrade node</code></td></tr>
<tr><td>3</td><td>drain</td><td>drain</td><td>drain (chạy trên máy có kubectl)</td></tr>
<tr><td>4</td><td>Cài kubelet + kubectl mới</td><td>Cài kubelet + kubectl mới</td><td>Cài kubelet mới</td></tr>
<tr><td>5</td><td>restart kubelet, uncordon</td><td>restart kubelet, uncordon</td><td>restart kubelet, uncordon</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Một mặc định cần để ý (có từ 1.35, ở 1.37 vẫn vậy).</strong> Trang nâng cấp (đọc 10/12/2026) ghi: trên node Linux, kubelet mặc định chỉ hỗ trợ cgroups v2; với Kubernetes 1.37 tuỳ chọn <code>FailCgroupV1</code> của cấu hình kubelet mặc định là <code>true</code> — nghĩa là node còn cgroups v1 sẽ có vấn đề. Ubuntu 24.04 của lab chạy cgroups v2; bạn kiểm một node bằng <code>stat -fc %T /sys/fs/cgroup</code> (thấy <code>cgroup2fs</code> là v2). Ôn cgroups ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-1-ben-trong-nhan">Linux 14.1</a>.</p></div>

<h3>7.1 Chạy thử (A): kế hoạch nâng cấp sinh từ tệp YAML, kiểm luật sau mỗi bước</h3>
<p>Để tự dựng "bảng thi công", bài có một <strong>bộ mô phỏng</strong> (<code>lib.mjs</code>) và tệp mô tả cụm. Bộ mô phỏng giữ đúng thứ tự và điều kiện của hai trang tài liệu và luật lệch ở bài 3.1; <strong>bỏ qua</strong> etcd, CoreDNS, kube-proxy, CNI, thời gian chạy và lỗi giữa chừng. Tệp cụm:</p>
<pre><code class="language-yaml"># Cụm LabFlow dùng cho bài 3.2: một control plane (cp1) + hai worker (w1, w2) — đúng ba máy ảo của bài 0.1.
# Dữ liệu bài tự đặt để luyện; phiên bản vá lấy từ trang Releases đọc ngày 10/12/2026 (1.36.8, 1.37.4).
cluster: labflow
current: 1.36.8
target: 1.37.4
repo_now: v1.36
nodes:
  - { name: cp1, role: control-plane }
  - { name: w1, role: worker }
  - { name: w2, role: worker }</code></pre>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/01-ke-hoach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — thứ tự theo https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ và /upgrading-linux-nodes/
Bỏ qua: etcd, CoreDNS, kube-proxy, CNI, thời gian chạy, lỗi giữa chừng.

== A. Cụm labflow: 1.36.8 → 1.37.4, kế hoạch SINH RA từ cum.yaml ==
 1. cp1  đổi kho apt sang v1.37                       ok
 2. cp1  cài kubeadm 1.37.4                           ok
 3. cp1  kubeadm upgrade plan                         ok
 4. cp1  kubeadm upgrade apply v1.37.4                ok
 5. cp1  kubectl drain --ignore-daemonsets            ok
 6. cp1  cài kubelet 1.37.4 + kubectl                 ok
 7. cp1  systemctl daemon-reload &amp;&amp; restart kubelet   ok
 8. cp1  kubectl uncordon                             ok
…
→ 22 bước, 0 lỗi. Cuối cùng kubelet đang chạy: cp1=1.37.4 w1=1.37.4 w2=1.37.4

== B. Nhảy cóc: cụm đang 1.35.12, ai đó cài kubeadm 1.37.4 rồi gõ apply thẳng lên 1.37.4 ==
   cài kubeadm 1.37.4: ok; apply → nhảy cóc 1.35.12 → 1.37.4: bỏ qua bản minor là không được hỗ trợ
   Cách đúng: hai hop 1.35 → 1.36, rồi 1.36 → 1.37 (đổi kho apt sang v1.36 trước hop đầu).</div>
<p>Chương trình <em>sinh</em> 22 bước từ <code>cum.yaml</code> (control plane đầu → control plane khác → từng worker) và sau <strong>mỗi bước</strong> kiểm: nhóm apiserver không lệch quá 1 bản, kubelet đang chạy không mới hơn apiserver, cũ hơn không quá 3 bản; kiểm thêm các điều kiện riêng của quy trình (đổi kho trước khi cài, drain trước khi nâng minor kubelet, kubeadm bản đích trước <code>apply</code>/<code>node</code>, <code>apply</code> chỉ một lần, worker không được nâng cấu hình khi control plane chưa nâng). Phần B cho thấy cụm 1.35.12 bị từ chối khi <code>apply</code> thẳng lên 1.37.4. Thử thêm một node <code>role: control-plane</code> tên <code>cp2</code> vào <code>cum.yaml</code> rồi chạy lại để thấy bước <code>kubeadm upgrade node</code> xuất hiện cho nó.</p>

<h3>8. Nâng worker từng cái một — hoặc vài cái cùng lúc</h3>
<p>Trang nâng cấp cho phép: "worker nodes should be executed <strong>one node at a time or few nodes at a time</strong>, without compromising the minimum required capacity for running your workloads" (<em>từng node hoặc vài node, miễn không làm hụt dung lượng tối thiểu để chạy ứng dụng</em>). Có hai ràng buộc quyết định "vài" là mấy:</p>
<ul>
<li><strong>Dung lượng:</strong> khi drain k node, k node đó không nhận pod; số pod của chúng phải xếp vừa vào các node còn lại, nếu không sẽ có pod <code>Pending</code> (chờ chỗ).</li>
<li><strong>PodDisruptionBudget — PDB (ngân sách gián đoạn):</strong> một đối tượng khai "ứng dụng này luôn phải còn tối thiểu N pod khoẻ" (<code>minAvailable</code>) hoặc "tối đa M pod được tắt cùng lúc" (<code>maxUnavailable</code>). Khi drain, kubectl dùng API <em>eviction</em> (đuổi pod có kiểm tra) và API này <strong>từ chối</strong> đuổi nếu làm vi phạm PDB; kubectl thử lại cho tới khi được. PDB là hợp đồng giữa đội ứng dụng và người vận hành cụm — học kỹ ở bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Kubernetes 6.4</a> (đang soạn) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>.</li>
</ul>
<p>Hai PDB mẫu do <strong>kubectl thật</strong> sinh (mục 5.4, <code>--dry-run=client</code>) là <code>api-pdb</code> (<code>minAvailable: 3</code> cho <code>app=api</code>) và <code>web-pdb</code> (<code>maxUnavailable: 1</code>). Chương trình dưới là <strong>mô phỏng</strong> dùng các số đó: bốn worker 4000 millicore mỗi cái, ba ứng dụng; nó drain lô k node cùng lúc, đuổi từng pod nếu PDB cho phép, pod thay thế được xếp vào node còn nhận có nhiều CPU trống nhất. Nó bỏ qua probe, thời gian tắt êm, DaemonSet, affinity:</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/05-drain-lo.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo safely-drain-node và configure-pdb; bỏ qua probe, grace period, DaemonSet, affinity.

== A. Bốn worker, ba ứng dụng (api, web, worker) ==
lô 1 node (w1): XONG  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥2
lô 2 node (w1+w2): XONG  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1
lô 3 node (w1+w2+w3): XONG NHƯNG 1 pod Pending (hết CPU: worker)  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1

== B. Thêm "report": 1 bản, minAvailable 1 ==
lô 1 node (w1): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥2 report≥1
lô 2 node (w1+w2): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1 report≥1
lô 3 node (w1+w2+w3): KẸT — drain chờ mãi: report còn trên node, PDB không cho evict; 1 pod Pending vì hết CPU  | khoẻ thấp nhất ngay sau evict: api≥3 web≥3 worker≥1 report≥1</div>
<p>Đọc phần A: lô 1 và lô 2 xong, số pod khoẻ nhỏ nhất đo được ngay sau mỗi lần đuổi không bao giờ dưới <code>minAvailable</code> (api≥3, web≥3); lô 3 drain xong về mặt kỹ thuật nhưng <strong>một pod worker Pending</strong> vì tổng yêu cầu CPU (5000m) không vừa node duy nhất còn lại là w4 (4000m) — đây là "hụt dung lượng". Phần B thêm một ứng dụng <code>report</code> chỉ một bản với <code>minAvailable: 1</code>: <strong>không bao giờ đuổi được</strong>, drain đứng mãi. Số CPU và tên ứng dụng là dữ liệu bài tự đặt; con số "lô 2 là an toàn" chỉ đúng với dữ liệu này — trên cụm của bạn hãy tự tính lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — PDB <code>minAvailable</code> bằng số bản (hoặc ứng dụng một bản + PDB 1) khiến drain đứng mãi.</strong> Đúng như ứng dụng <code>report</code> ở trên: không đuổi pod nào được thì <code>kubectl drain</code> chờ vô hạn, và buổi nâng cấp kẹt giữa node thứ hai. Cách tránh: trước ngày nâng, liệt kê PDB (<code>kubectl get pdb -A</code>) và tìm cái có <code>ALLOWED DISRUPTIONS</code> bằng 0; bàn với đội ứng dụng thêm bản chạy hoặc đổi sang <code>maxUnavailable: 1</code>. Đừng "giải quyết" bằng <code>--disable-eviction</code> hay xoá PDB lúc nửa đêm nếu chưa bàn với chủ ứng dụng — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> nói kỹ.</p></div>
<p>Trên cụm kind/máy ảo của bạn, bạn kiểm một drain như sau (loại 2, không có output giả):</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain w1 --ignore-daemonsets
kubectl get pods -A -o wide --field-selector spec.nodeName=w1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>get pdb -A</code> có cột <code>ALLOWED DISRUPTIONS</code> cho từng PDB (nếu cụm mới dựng chưa có PDB nào, bảng trống). <code>drain</code> in dòng kiểu <code>node/w1 cordoned</code>, rồi các dòng <code>evicting pod …</code>, kết thúc <code>node/w1 drained</code>; nếu có PDB chặn thì kubectl in thông báo nói không thể đuổi pod vì sẽ vi phạm ngân sách gián đoạn rồi thử lại sau vài giây. Lệnh thứ ba chỉ còn pod của DaemonSet (CNI, kube-proxy…). <strong>Đạt khi:</strong> drain trả về <code>drained</code> và lệnh thứ ba không còn pod ứng dụng của bạn. Trước lệnh thứ hai, bạn cần một workload nhiều bản chạy (vd Deployment từ bài 0.1) để thấy đuổi pod.</p></div>

<h3>9. Khi nâng cấp hỏng giữa chừng</h3>
<p>Mục này đáng nhận chú ý nhất bài — vì đó là lúc bạn bị gọi lúc nửa đêm. Trước hết một câu chủ đạo: <strong>nâng cấp của kubeadm được thiết kế để chạy lại được</strong>. Theo mục "Recovering from a failure state" của trang nâng cấp:</p>
<ul>
<li>Nếu <code>kubeadm upgrade</code> hỏng mà <em>không tự lùi</em> (ví dụ tắt máy đột ngột), bạn <strong>chạy lại lệnh</strong>: nó <em>idempotent</em> (chạy lại nhiều lần kết quả vẫn như một lần) và cuối cùng đưa trạng thái thực tế về trạng thái bạn khai báo.</li>
<li>Để thoát trạng thái xấu, bạn cũng có thể chạy <code>sudo kubeadm upgrade apply --force</code> <strong>mà không đổi phiên bản</strong> cụm đang chạy.</li>
<li>Trong lúc nâng, kubeadm ghi sao lưu vào <code>/etc/kubernetes/tmp</code>: <code>kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;</code> (dữ liệu etcd cục bộ của node này; <em>rỗng</em> nếu dùng etcd ngoài) và <code>kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;</code> (các manifest static pod; thành phần không đổi thì không có tệp). Nếu tự lùi cũng hỏng, bạn <strong>chép tay</strong> nội dung chúng về <code>/var/lib/etcd</code> hoặc <code>/etc/kubernetes/manifests</code>.</li>
<li>Sau nâng cấp thành công, thư mục <code>/etc/kubernetes/tmp</code> <strong>vẫn còn</strong> và bạn phải dọn tay.</li>
</ul>
<p>Chương trình dưới là <strong>mô phỏng</strong> ba kịch bản đúng theo mô tả đó (thứ tự ba thành phần trong pha control-plane là giả định của mô phỏng; chuỗi <code>&lt;date&gt;-&lt;time&gt;</code> giữ nguyên dạng như trang tài liệu). Nó cho thấy khác biệt giữa "tự lùi được", "mất điện giữa chừng" và "tự lùi cũng hỏng":</p>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/04-hong-giua-chung.mjs</code></pre>
<div class="out">== thanh-phan-khong-len: Thành phần kube-scheduler bản mới không chạy lên khỏe trong thời hạn chờ (ví dụ thiếu ảnh, manifest hỏng); kubeadm tự lùi được.
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4 ok
  [control-plane] kube-controller-manager → 1.37.4 ok
  [control-plane] kube-scheduler → 1.37.4: KHÔNG lên khỏe
  [rollback] chép manifest từ sao lưu: kube-apiserver=1.36.8 kube-controller-manager=1.36.8 kube-scheduler=1.36.8
  → THẤT BẠI: đã tự lùi về 1.36.8
  Trạng thái: apiserver=1.36.8 controller-manager=1.36.8 scheduler=1.36.8 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
…
== mat-dien-giua-chung: Máy mất điện ngay sau khi ba thành phần control plane đã nâng xong, trước pha addon; không còn tiến trình kubeadm nào để tự lùi.
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4 ok
  [control-plane] kube-controller-manager → 1.37.4 ok
  [control-plane] kube-scheduler → 1.37.4 ok
  [upload-config] ok
  [kubelet-config] ok
  [bootstrap-token] ok
  → THẤT BẠI: tiến trình bị giết (mất điện) sau pha bootstrap-token
  Trạng thái: apiserver=1.37.4 controller-manager=1.37.4 scheduler=1.37.4 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
Lần 2: chạy lại kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver đã ở 1.37.4 — bỏ qua
  [control-plane] kube-controller-manager đã ở 1.37.4 — bỏ qua
  [control-plane] kube-scheduler đã ở 1.37.4 — bỏ qua
…
== lui-tu-dong-cung-hong: Thành phần kube-apiserver bản mới không lên, và việc tự lùi cũng hỏng (đĩa đầy khi chép tệp về).
Lần 1: kubeadm upgrade apply v1.37.4
  [preflight] ok
  [control-plane] kube-apiserver → 1.37.4: KHÔNG lên khỏe
  → THẤT BẠI: tự lùi cũng hỏng — kube-apiserver kẹt ở manifest bản 1.37.4 không chạy được; cần chép tay từ kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;
  Trạng thái: apiserver=1.37.4 controller-manager=1.36.8 scheduler=1.36.8 addon=1.36.8; /etc/kubernetes/tmp: kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt;, kubeadm-backup-etcd-&lt;date&gt;-&lt;time&gt;
Cách xử lý: chép tay manifest từ kubeadm-backup-manifests-&lt;date&gt;-&lt;time&gt; về /etc/kubernetes/manifests (chỉ có tệp nào đã đổi), kiểm kubelet chạy lại static pod, rồi sửa nguyên nhân (đĩa) và chạy lại.
  Sau khi chép tay: apiserver=1.36.8 controller-manager=1.36.8 scheduler=1.36.8
Lần 2: sau khi sửa nguyên nhân, chạy lại kubeadm upgrade apply v1.37.4</div>
<p>Ý của ba kịch bản: (1) <strong>thành phần mới không lên</strong> → kubeadm tự chép manifest cũ về, cụm vẫn ở bản cũ, sửa nguyên nhân rồi chạy <code>apply</code> lại; (2) <strong>mất điện</strong> sau khi control plane đã nâng nhưng trước pha addon → chạy lại <code>apply</code>: các thành phần đã đúng bản được bỏ qua và các pha còn lại hoàn tất; (3) <strong>tự lùi cũng hỏng</strong> (đĩa đầy) → bạn chép tay manifest từ thư mục sao lưu, kiểm kubelet chạy lại static pod, sửa gốc rễ (đĩa), chạy lại. Cuối cùng cả ba về cùng đích 1.37.4.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl còn trả lời không?</div><div class="lz-nsub">Không → apiserver đang chết hoặc đang khởi động lại: <code>sudo crictl ps -a</code> trên control plane, xem container kube-apiserver; <code>journalctl -u kubelet</code> xem kubelet có thấy manifest và ảnh không (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Log của kubeadm dừng ở pha nào?</div><div class="lz-nsub">Pha <code>preflight</code> → chưa đổi gì, sửa điều kiện rồi chạy lại. Pha <code>control-plane</code> → xem kubeadm đã tự lùi chưa (so manifest với thư mục <code>kubeadm-backup-manifests-…</code>). Pha sau đó → control plane đã nâng, chỉ còn hoàn tất: chạy lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy lại <code>kubeadm upgrade apply v1.37.x</code></div><div class="lz-nsub">Idempotent. Nếu vẫn kẹt ở trạng thái xấu: <code>--force</code> với phiên bản cụm đang chạy, theo trang tài liệu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự lùi hỏng / manifest kẹt bản mới</div><div class="lz-nsub">Chép tay từ <code>kubeadm-backup-manifests-…</code> về <code>/etc/kubernetes/manifests</code>; dữ liệu etcd từ <code>kubeadm-backup-etcd-…</code> về <code>/var/lib/etcd</code> chỉ là biện pháp cuối.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mất dữ liệu cụm</div><div class="lz-nsub">Khôi phục từ <strong>snapshot etcd bạn chủ động lưu ngoài node</strong> — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a> (sẽ học kỹ ở đó).</div></div></div>
</div>
<p><strong>Nếu hỏng ở worker</strong> (kubelet không lên sau khi cài): worker không chạy static pod của control plane nên cụm vẫn sống; node chỉ NotReady. Bạn cordon nó (nếu chưa), đọc <code>systemctl status kubelet</code> và <code>journalctl -xeu kubelet</code> để thấy lý do (cấu hình sai, cgroup, chứng chỉ — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>), sửa rồi restart. Cách đọc log: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>. Trang kubeadm-upgrade <strong>không</strong> có mục "hạ cấp" (downgrade): những gì nó mô tả để quay lại là các thư mục sao lưu ở trên; vì thế sao lưu etcd trước mỗi hop và cụm nháp là kế hoạch lùi thật của bạn.</p>
<div class="callout danger"><p><strong>Sự cố có thật: "nâng thành công" không có nghĩa là hệ thống chạy tốt.</strong> Ngày 14/03/2023 (Pi-Day), Reddit gặp sự cố lớn sau khi nâng cụm từ 1.23 lên 1.24: nhãn <code>node-role.kubernetes.io/master</code> không còn nữa nên một cấu hình mạng (Calico) chọn nhầm. Bản tường trình của họ nằm trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — bài chỉ dùng đúng mức này, bạn đọc nguyên văn ở đó. Bài học cho runbook: sau mỗi hop kiểm <em>chức năng</em> (DNS, mạng pod, ingress, một ứng dụng thật), không chỉ kiểm "kubeadm in SUCCESS".</p></div>

<h3>10. Kiểm cuối buổi nâng cấp</h3>
<pre><code class="language-bash">kubectl get nodes
kubectl get pods -n kube-system
kubectl version
sudo kubeadm certs check-expiration
sudo ls /etc/kubernetes/tmp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>get nodes</code>: cả ba node <code>Ready</code> và cột VERSION là <code>v1.37.4</code> (nếu một node còn <code>v1.36.8</code> là kubelet node đó chưa nâng/chưa restart); <code>get pods -n kube-system</code>: các pod control plane, CoreDNS, kube-proxy và CNI đều <code>Running</code> với <code>RESTARTS</code> không tăng liên tục; <code>kubectl version</code>: dòng Client và Server cùng minor 1.37; <code>kubeadm certs check-expiration</code>: cột hạn của các chứng chỉ do kubeadm quản gần một năm sau hôm nay; <code>ls /etc/kubernetes/tmp</code>: còn hai thư mục <code>kubeadm-backup-…</code> cần dọn. <strong>Đạt khi:</strong> bốn điều đầu đúng và bạn ghi lại bản sao lưu cần dọn vào danh sách việc.</p></div>
<p>Rồi chạy một kiểm tra <em>chức năng</em> như đội của bạn vẫn làm (ví dụ gọi dịch vụ thật qua ingress). Sau đó mới tuyên bố "xong" và đóng cửa sổ bảo trì.</p>

<h3>11. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thi thật)</h3>
<p>Hai tác vụ tự soạn theo phong cách CKA: đề ngắn, thời gian gợi ý, làm bằng lệnh. Tự làm <em>trước</em> khi đọc lời giải. (Đề cương CKA hiện hành chứa "vòng đời cụm bằng kubeadm"; bài này luyện tay chứ không đoán đề.)</p>
<div class="callout warn"><p><strong>Tác vụ A (gợi ý 10 phút) — viết đúng thứ tự.</strong> Cụm labflow đang 1.36.8 (kho apt còn trỏ v1.36). Đưa <strong>cp1 và w1 lên 1.37.4</strong>; w2 giữ nguyên 1.36.8 (đội dịch vụ xin để mai); cuối cùng không node nào còn bị cordon. Viết danh sách bước vào một tệp YAML (mỗi bước <code>op</code>, <code>node</code>, <code>ver</code>). Bộ chấm áp hai bài nộp mẫu <code>nop-sai.yaml</code> và <code>nop-dung.yaml</code>:</p></div>
<pre><code class="language-bash">node chay/cka-3-2-nang-cap/08-cham-de.mjs</code></pre>
<div class="out">== Bài nộp ./nop-sai.yaml ==
 1. w1   cài kubelet 1.37.4                           SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (đổi dòng trong kubernetes.list trước)
 2. w1   đổi kho apt sang v1.37                       ok
 3. w1   cài kubelet 1.37.4                           SAI ← nâng kubelet w1 lên bản minor mới mà CHƯA drain (trang kubeadm-upgrade: phải drain trước)
 4. w1   systemctl daemon-reload &amp;&amp; restart kubelet   SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 5. cp1  đổi kho apt sang v1.37                       SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 6. cp1  cài kubeadm 1.37.4                           SAI ← kubelet w1 1.37.4 MỚI hơn kube-apiserver (1.36)
 7. cp1  kubeadm upgrade apply v1.37.4                ok
 8. cp1  cài kubelet 1.37.4 + kubectl                 SAI ← nâng kubelet cp1 lên bản minor mới mà CHƯA drain (trang kubeadm-upgrade: phải drain trước)
 9. cp1  systemctl daemon-reload &amp;&amp; restart kubelet   ok
  ✔ apiserver cp1 = 1.37.4
  ✔ kubelet cp1 = 1.37.4
  ✔ kubelet w1 = 1.37.4
  ✔ kubelet w2 giữ 1.36.8
  ✔ không node nào còn cordon
  ✘ không vi phạm bước nào
→ 5/6 — CHƯA ĐẠT
…
== Bài nộp ./nop-dung.yaml ==
…
  ✔ apiserver cp1 = 1.37.4
  ✔ kubelet cp1 = 1.37.4
  ✔ kubelet w1 = 1.37.4
  ✔ kubelet w2 giữ 1.36.8
  ✔ không node nào còn cordon
  ✔ không vi phạm bước nào
→ 6/6 — ĐẠT</div>
<div class="callout ok"><p><strong>Lời giải &amp; chấm:</strong> thứ tự đúng là <em>đổi kho → kubeadm mới → plan → apply → drain → kubelet/kubectl mới → restart → uncordon</em> cho cp1, rồi <em>đổi kho → kubeadm+kubectl mới → upgrade node → drain → kubelet mới → restart → uncordon</em> cho w1. Bài nộp sai mắc bốn lỗi gốc: cài kubelet khi kho chưa đổi; nâng kubelet w1 khi chưa drain; restart kubelet w1 lên 1.37 <em>trước</em> khi apiserver lên 1.37 (kubelet mới hơn apiserver — ngoài vùng hỗ trợ); nâng kubelet cp1 mà quên drain. Trạng thái cuối vẫn có thể "trông đúng" nhưng quy trình sai — trong công việc thật đó là lúc cụm bị gián đoạn mà không ai hiểu vì sao. Lưu ý: bộ chấm là mô phỏng của bài, không phải bộ chấm của kỳ thi.</p></div>
<div class="callout warn"><p><strong>Tác vụ B (gợi ý 8 phút) — kiểm kê trước khi nâng.</strong> Ghi tên node và phiên bản kubelet của mọi node vào <code>/root/ver.txt</code>; in danh sách PDB của mọi namespace vào <code>/root/pdb.txt</code>; in phiên bản server.</p></div>
<pre><code class="language-bash">kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}{" "}{.status.nodeInfo.kubeletVersion}{"&#92;n"}{end}' &gt; /root/ver.txt
kubectl get pdb -A &gt; /root/pdb.txt
kubectl version | grep -i server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>ver.txt</code> mỗi node một dòng "tên khoảng-trắng v1.xx.y"; <code>pdb.txt</code> là bảng PDB (hoặc thông báo không có tài nguyên nếu chưa có PDB nào — khi đó tệp rỗng hoặc chỉ có thông báo); dòng Server Version in bản apiserver. <strong>Đạt khi:</strong> số dòng <code>ver.txt</code> bằng số node và bạn chỉ ra PDB nào có <code>ALLOWED DISRUPTIONS</code> bằng 0. Sai hay gặp: dùng <code>--client</code> rồi tưởng là bản server.</p></div>

<h3>12. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng bận tâm</h3>
<p>cuongthai.com là Cloudflare → nginx → Docker Compose trên <strong>một</strong> VPS; không có cụm nên không có "control plane đi trước, node đi sau". Phần tương đương là <code>deploy-nha.sh</code>: build ảnh ở máy nhà, VPS kéo ảnh về và tráo container — tức "nâng cấp" ở đây là <strong>tráo một container</strong>, nhanh và đơn giản, nhưng có điểm chung với bài này ở chỗ <em>nó cũng có thể thành công về kỹ thuật mà hỏng về chức năng</em>: ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile (nền Alpine/musl, engine Prisma bản glibc) — build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Bạn đã sửa bằng chốt kiểm trước khi đẩy; ở bên cụm, đó chính là lý do runbook có bước "kiểm chức năng" sau mỗi hop thay vì chỉ tin dòng SUCCESS, và lý do kubeadm tự lùi manifest khi một thành phần không lên.</p>
<p>Cũng vậy, smoke-test sau deploy của bạn (route nào trả 404 thì coi deploy hỏng) tương ứng với "sau hop, kiểm DNS/ingress/ứng dụng thật". Và khi cập nhật hệ điều hành VPS, bạn chấp nhận một khoảng ngừng ngắn thay vì drain từng node — một VPS không có node nào để "mời khách sang". <strong>Khi nào đáng dùng quy trình trong bài:</strong> khi bạn vận hành một cụm thật — nhiều node, nhiều đội, cam kết thời gian hoạt động — và cần nâng cấp mà ứng dụng "không biết". Một người, một VPS, chấp nhận khôi phục theo giờ thì Compose + script + sao lưu PostgreSQL là hợp lý; đó là tinh thần ở <a href="/courses/deploy-vps">khoá Deploy VPS</a>. Với doanh nghiệp không muốn tự nâng control plane, cụm managed (EKS/GKE/AKS) lo phần control plane — nhưng nâng node, add-on, PDB vẫn là việc của đội.</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, viễn thông, khách doanh nghiệp — nói định tính): có <strong>lịch nâng cấp theo năm</strong> (mỗi bản minor được vá khoảng một năm, nên mỗi cụm nâng vài lần mỗi năm); tệp cấu hình kubeadm và thư mục patches nằm trong Git (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>); có <strong>cụm nháp</strong> cùng cấu hình để diễn tập từng hop.</li>
<li><strong>Change request</strong> cho mỗi hop: đính kèm ghi chú phát hành đã đọc, bản sao lưu etcd mới <em>và đã thử khôi phục</em>, kết quả <code>kubeadm upgrade plan</code>/<code>diff</code> trên cụm nháp, cửa sổ bảo trì, runbook từng lệnh, và kế hoạch lùi.</li>
<li><strong>Runbook tự động hoá một phần</strong> (Ansible hay script — khoá <code>infrastructure-as-code</code>, đang soạn, sẽ học kỹ ở đó) nhưng người vẫn bấm xác nhận ở các cột mốc: sau control plane, sau mỗi node, sau kiểm chức năng.</li>
<li><strong>Cảnh báo:</strong> phiên bản node lệch quá 1 bản so với kế hoạch, node NotReady kéo dài, chứng chỉ sắp hết hạn, PDB có <code>ALLOWED DISRUPTIONS = 0</code> (cái bẫy ở mục 8) — để người trực không phải phát hiện giữa buổi nâng.</li>
<li><strong>Quyền:</strong> chỉ vài người có quyền cluster-admin và quyền SSH vào control plane; có lối vào khẩn cấp được ghi lại để dùng lúc kubectl không trả lời.</li>
<li><strong>Intern DevOps tuần đầu ở dự án sẽ gặp gì?</strong> Thường <em>không</em> được giao nâng control plane. Bạn có thể được giao: chạy <code>kubeadm upgrade plan</code>/<code>diff</code> trên cụm nháp, lập bảng phiên bản node (mục 11 tác vụ B), liệt kê PDB có 0 gián đoạn cho phép, dọn <code>/etc/kubernetes/tmp</code> sau hop, hoặc viết lại runbook thành checklist. Làm đúng và hỏi đúng câu ("kế hoạch lùi của hop này là gì?") là đóng góp thật.</li>
<li><strong>Cụm managed</strong> (EKS/GKE/AKS): nhà cung cấp nâng control plane theo thao tác của bạn; bạn vẫn lo nâng node (nhóm node), add-on, kiểm API bị gỡ và PDB. EKS học kỹ ở khoá <code>aws-devops-pro</code> (đang soạn).</li>
</ul>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Nêu thứ tự nâng cấp một cụm kubeadm."</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> đọc ghi chú phát hành, sao lưu etcd, đổi kho gói sang minor đích; nâng kubeadm trên control plane đầu → <code>kubeadm upgrade plan</code> → <code>apply</code>; các control plane khác dùng <code>upgrade node</code>; mỗi node có kubelet/kubectl nâng riêng theo nhịp drain → cài → restart kubelet → uncordon; rồi tới worker từng cái một; cuối cùng kiểm <code>kubectl get nodes</code>.</li>
<li><strong>Đào sâu: "Vì sao không nâng worker trước?"</strong> — kubelet không được mới hơn kube-apiserver (luật lệch bài 3.1) và <code>upgrade node</code> trên worker lấy cấu hình từ cụm mà control plane đã nâng.</li>
<li><strong>Lỗi hay gặp:</strong> quên rằng <code>apply</code> không nâng kubelet; quên đổi kho gói.</li>
</ul>
<p><strong>Câu 2 (fresher) — "Chạy <code>kubeadm upgrade apply</code> xong, <code>kubectl get nodes</code> vẫn hiện 1.36. Vì sao?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> cột VERSION là phiên bản kubelet đang chạy trên từng node. <code>apply</code> chỉ nâng control plane (static pod) và cấu hình; kubelet là gói hệ điều hành, phải cài bản mới rồi <code>daemon-reload</code> + <code>restart kubelet</code> ở từng node.</li>
<li><strong>Đào sâu: "Cài gói xong chưa restart thì sao?"</strong> — kubelet cũ vẫn chạy, cột VERSION vẫn cũ.</li>
<li><strong>Lỗi hay gặp:</strong> tưởng <code>kubectl version</code> Server là phiên bản node.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "<code>kubeadm upgrade apply</code> dừng giữa chừng. Bạn làm gì?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> xem pha cuối trong log và xem kubeadm đã tự lùi chưa; nếu control plane đã nâng thì chạy lại <code>apply</code> (idempotent); nếu kẹt, <code>apply --force</code> cùng phiên bản đang chạy; nếu tự lùi hỏng, chép manifest từ <code>/etc/kubernetes/tmp/kubeadm-backup-manifests-…</code>; cuối cùng mới tới khôi phục etcd từ snapshot.</li>
<li><strong>Đào sâu: "Vì sao phải có snapshot riêng khi kubeadm đã sao lưu etcd?"</strong> — bản kubeadm là bản <em>cục bộ</em> của một node, nằm cùng máy; mất máy là mất bản sao, và với etcd ngoài thì thư mục đó rỗng.</li>
<li><strong>Lỗi hay gặp:</strong> xoá thư mục sao lưu sớm; thêm cờ ép (<code>--force</code>) mà chưa hiểu nguyên nhân.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Nâng cụm 50 node mà ứng dụng không gián đoạn: bạn thiết kế quy trình thế nào?"</strong></p>
<ul>
<li><strong>Trả lời mẫu:</strong> cụm nháp trước; PDB cho mọi ứng dụng nhiều bản, rà PDB có 0 gián đoạn; tính dung lượng để quyết định số node mỗi lô (hoặc thêm node dự phòng trước, "surge"); nâng một node canary, quan sát chỉ số và log một khoảng rồi mới mở rộng lô; cổng kiểm chức năng giữa các lô; runbook, kế hoạch lùi và snapshot etcd đã diễn tập khôi phục; thông báo cho các đội.</li>
<li><strong>Đào sâu: "Lô mấy node là an toàn?"</strong> — phụ thuộc dung lượng còn lại và PDB: tự tính, như mô phỏng mục 8; không có con số chung.</li>
<li><strong>Lỗi hay gặp:</strong> trả lời bằng một con số "luôn 10%"; quên rằng control plane phải nâng tuần tự và trước worker.</li>
</ul>

<h3>15. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Bài 3.3</strong> — <code>drain</code>, DaemonSet, emptyDir, pod không có controller: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>; <strong>3.4</strong> — thêm/gỡ node, vá hệ điều hành và khởi động lại: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>.</li>
<li><strong>Chương 4</strong> — sao lưu etcd trước mỗi hop và khôi phục khi cần: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. <strong>Bài 5.2</strong> — chứng chỉ và gia hạn: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</li>
<li><strong>Chương 10</strong> — gỡ lỗi node NotReady và control plane hỏng: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>.</li>
<li><strong>Khoá khác</strong>: systemd và log ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux 11.1</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">10.3</a>; chạy ứng dụng trên cụm ở <a href="/courses/kubernetes">khoá kubernetes</a>; xử lý sự cố ở <a href="/courses/incident-response">incident-response</a> (đang soạn); đo cụm bằng đồng hồ ở <a href="/courses/observability-monitoring">observability-monitoring</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ke-hoach.mjs</code>, <code>02-tien-kiem.mjs</code> và <code>05-drain-lo.mjs</code>. Trước khi chạy lại <code>05-…</code>, dự đoán: nếu bạn tăng CPU yêu cầu của <code>worker</code> trong <code>worker.yaml</code> lên 1500, lô nào bắt đầu có pod Pending?</li>
<li>Thêm node <code>cp2</code> (<code>role: control-plane</code>) vào <code>cum.yaml</code>, chạy lại <code>01-…</code> và chỉ ra bước <code>kubeadm upgrade node</code> của <code>cp2</code> nằm ở đâu so với <code>w1</code>.</li>
<li>Sửa <code>nop-sai.yaml</code> từng lỗi một cho tới khi <code>08-cham-de.mjs</code> in <code>6/6 — ĐẠT</code>.</li>
<li>Trên ba máy ảo (cụm dựng ở bản 1.36.x, bằng cách đặt <code>K8S_MINOR="v1.36"</code> ở bài 2.1): làm mục 4–10 để nâng lên 1.37.4; mỗi lệnh có callout "cần thấy". Nếu cụm của bạn đã ở 1.37.4, chỉ chạy <code>kubeadm upgrade plan</code> và <code>kubeadm upgrade diff</code> trên cp1 để đọc kết quả, không nâng.</li>
</ol><p><strong>Đạt khi:</strong> <code>08-cham-de.mjs</code> chấm bài nộp của bạn 6/6; bạn giải thích được vì sao kubelet được nâng bằng tay; và (nếu làm trên máy ảo) <code>kubectl get nodes</code> hiện ba node Ready cùng VERSION v1.37.4.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kubeadm upgrade plan (kiểm kế hoạch nâng)</span><span class="v">Chỉ kiểm cụm có nâng được không và liệt kê bản có thể nâng tới; không đổi gì.</span></div>
  <div class="kv"><span class="k">kubeadm upgrade apply (áp nâng cấp)</span><span class="v">Chạy một lần trên control plane đầu tiên: nâng static pod, cấu hình, CoreDNS, kube-proxy, gia hạn chứng chỉ.</span></div>
  <div class="kv"><span class="k">kubeadm upgrade node (nâng một node)</span><span class="v">Dùng cho control plane còn lại và mọi worker; worker chỉ nâng cấu hình kubelet.</span></div>
  <div class="kv"><span class="k">Idempotent (chạy lại an toàn)</span><span class="v">Chạy nhiều lần có kết quả như một lần; vì vậy chạy lại <code>kubeadm upgrade</code> là cách cứu chính.</span></div>
  <div class="kv"><span class="k">Drain / cordon / uncordon (mời pod đi / khoá nhận mới / mở lại)</span><span class="v">Rời khách khỏi node trước khi sửa, rồi cho node nhận pod trở lại.</span></div>
  <div class="kv"><span class="k">PodDisruptionBudget — PDB (ngân sách gián đoạn)</span><span class="v">Khai số pod tối thiểu phải còn khoẻ; API eviction từ chối đuổi pod nếu vi phạm.</span></div>
  <div class="kv"><span class="k">Static pod manifest (tệp pod tĩnh)</span><span class="v">Tệp trong <code>/etc/kubernetes/manifests</code> mà kubelet tự chạy; nâng cấp thay các tệp này.</span></div>
  <div class="kv"><span class="k">Rollback (lùi về bản cũ)</span><span class="v">Kubeadm tự chép manifest cũ về nếu thành phần mới không lên; thư mục sao lưu nằm ở <code>/etc/kubernetes/tmp</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự: sao lưu + đổi kho → control plane đầu (<code>kubeadm upgrade plan</code>, <code>apply</code>) → control plane khác (<code>upgrade node</code>, tuần tự) → kubelet/kubectl từng node → worker từng cái hoặc vài cái.</li>
<li><code>apply</code> nâng control plane (static pod), cấu hình, CoreDNS, kube-proxy và gia hạn chứng chỉ, nhưng <strong>không nâng kubelet</strong>: mỗi node phải drain → cài → <code>daemon-reload</code> + restart kubelet → uncordon; cột VERSION của <code>kubectl get nodes</code> theo kubelet đang chạy.</li>
<li>Kubeadm tái sinh manifest từ ClusterConfiguration: sửa tay manifest, <code>config.yaml</code> của kubelet hay CoreDNS có thể bị ghi đè — mọi thay đổi phải nằm trong tệp cấu hình/patches trong Git.</li>
<li>Số worker nâng cùng lúc bị chặn bởi dung lượng còn lại và PDB; PDB có 0 gián đoạn cho phép làm drain đứng mãi.</li>
<li>Hỏng giữa chừng: xem pha cuối; kubeadm có thể tự lùi; chạy lại (idempotent), <code>--force</code> cùng phiên bản, chép tay từ <code>kubeadm-backup-…</code> ở <code>/etc/kubernetes/tmp</code>, cuối cùng khôi phục snapshot etcd.</li>
<li>Kiểm chức năng sau mỗi hop, không chỉ tin dòng SUCCESS; mô phỏng của bài giữ quy tắc theo tài liệu nhưng không thay được cụm thật.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Trang gốc của bài: quy trình control plane → worker, mục "How it works" và "Recovering from a failure state".</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/upgrading-linux-nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Upgrading Linux nodes</span><span class="lc-sub">Quy trình riêng cho worker: kubeadm, <code>upgrade node</code>, drain, kubelet.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">kubeadm upgrade (tham chiếu)</span><span class="lc-sub">Các phase của apply/node, cờ <code>--dry-run</code>, <code>--patches</code>, <code>--certificate-renewal</code> và <code>upgrade diff</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-reconfigure/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Reconfiguring a kubeadm cluster</span><span class="lc-sub">Cái gì bị kubeadm ghi đè khi nâng cấp và cách giữ cấu hình lâu dài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">drain tôn trọng PodDisruptionBudget và các lưu ý với DaemonSet.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật, gồm tường trình về nâng cấp cụm.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — cordon, drain and uncordon: taking a node out safely|||3.3 — cordon, drain và uncordon: đưa một node ra khỏi cụm an toàn",
      slug: "cka-3-3-drain-cordon",
      type: "LESSON",
      isFreePreview: true,
      description: "Đưa một node ra khỏi cụm an toàn: cordon, drain, uncordon bên trong, DaemonSet/emptyDir/pod không controller, PodDisruptionBudget chặn drain, kiểm trước khi trả node — kèm mô phỏng và tác vụ kiểu CKA.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Node maintenance</span>
<h2>Drain is inviting guests out of the room with checks — not kicking the door in</h2>
<p class="lead">Every time you upgrade kubelet, patch the operating-system kernel or replace hardware, you must take a node out of the cluster without the application noticing. This lesson opens the black box of <code>cordon</code>, <code>drain</code> and <code>uncordon</code>: which pods are invited to leave, which are refused, which are <strong>lost for good</strong>, why a drain sits still, and what to check before you give the node back.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-3-3-drain-cordon/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-3-3-drain-cordon/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: a cluster is a control plane plus worker nodes; the scheduler assigns pods to nodes and the kubelet on the node runs them. In <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a> you saw the <em>drain → install → restart → uncordon</em> rhythm of an upgrade session and a simulated batch drain. This lesson goes <em>inside</em> that rhythm. Deployments, ReplicaSets, probes and PodDisruptionBudgets from the application-user side are taught in the Kubernetes course (those lessons are still being written); here you get everything you need to operate them.</p></div>

<h3>1. Why take a node out, and a picture to keep in your head</h3>
<p>A node is one machine (physical or virtual) running a kubelet. Many reasons make you touch it: upgrading kubelet (lesson 3.2), patching the kernel and rebooting, replacing a failing disk, resizing the machine, or removing the node from the cluster (lesson 3.4). When the machine reboots, every pod on it dies at the same instant. If an application has 3 replicas and all 3 sit on that node, users see errors.</p>
<p><strong>Everyday picture.</strong> The cluster is a building, a node is one floor, pods are guests staying in the rooms. Before repairing the electricity on a floor you do not flip the breaker and leave guests sitting in the dark. You do three things in order: (1) hang a sign <em>"this floor accepts no new guests"</em> — that is <strong>cordon</strong> (to fence off); (2) invite guests one by one to rooms on other floors, and ask the front desk whether the other floors will still hold enough guests — that is <strong>drain</strong> (to empty out); (3) when the repair is finished, take the sign down — that is <strong>uncordon</strong>. The whole lesson is these three jobs in detail.</p>

<h3>2. Three commands, three different jobs</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Command 1</span><span class="lz-t">cordon (fence off)</span><span class="lz-d"><code>kubectl cordon NODE</code>: marks the node as not accepting new pods. Running pods are <strong>not touched</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Command 2</span><span class="lz-t">drain (empty out)</span><span class="lz-d"><code>kubectl drain NODE</code>: cordon first, then ask pods to leave through the checked pod-removal API (eviction), honouring PodDisruptionBudgets and waiting for graceful shutdown.</span></div>
<div class="lz-step"><span class="lz-k">Command 3</span><span class="lz-t">uncordon (remove the fence)</span><span class="lz-d"><code>kubectl uncordon NODE</code>: the node accepts new pods again. It does <strong>not</strong> pull the old pods back.</span></div>
</div>
<p>The real wording of kubectl's own help (this is real output — <code>kubectl</code> client v1.34.1 on the authoring machine, no cluster needed):</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/01-kubectl-that.mjs</code></pre>
<div class="out">$ kubectl drain --help   (chỉ các dòng cờ quan trọng)
--delete-emptydir-data=false:
   Continue even if there are pods using emptyDir (local data that will be deleted when the node is drained).
--disable-eviction=false:
   Force drain to use delete, even if eviction is supported. This will bypass checking PodDisruptionBudgets, use with caution.
--dry-run='none':
   Must be "none", "server", or "client". If client strategy, only print the object that would be sent, without sending it. If server strategy, submit server-side request without persisting the resource.
--force=false:
   Continue even if there are pods that do not declare a controller.
--grace-period=-1:
   Period of time in seconds given to each pod to terminate gracefully. If negative, the default value specified in the pod will be used.
--ignore-daemonsets=false:
   Ignore DaemonSet-managed pods.
--pod-selector='':
   Label selector to filter pods on the node
--timeout=0s:
   The length of time to wait before giving up, zero means infinite

$ kubectl cordon --help | head -n 1
Mark node as unschedulable.
$ kubectl uncordon --help | head -n 1
Mark node as schedulable.</div>
<p>The three flags <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code> and <code>--force</code> are the subject of section 4; <code>--timeout</code> comes in section 6; <code>--disable-eviction</code> is covered in section 6 as an emergency exit. The two remaining flags in the output are <em>preview</em> flags: <code>--dry-run=server</code> (send the request to the apiserver but persist nothing, to see which pods the drain would touch) and <code>--pod-selector</code> (target only pods matching a label); usage is in section 8, step 1b. Two things to remember right now:</p>
<ul>
<li><strong>cordon evicts nobody.</strong> It only blocks the <em>entrance</em>. That is why cordon alone suits "keep an eye on a suspicious node, don't put more pods on it".</li>
<li><strong>drain always cordons first.</strong> So if a drain fails halfway, the node <strong>is still cordoned</strong> — cleaning up is your job (section 7).</li>
</ul>

<h3>2.1 Cordon inside: one flag on the node, obeyed by the scheduler</h3>
<p><code>cordon</code> sets the field <code>spec.unschedulable</code> of the Node object to <code>true</code>. The scheduler — the "room allocator" from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a> — drops that node from its candidate list. If you run <code>kubectl describe node</code> on a cordoned node you also see a taint <code>node.kubernetes.io/unschedulable:NoSchedule</code> (a taint is a "reserved room" sign; the scheduling chapter teaches it in depth). In <code>kubectl get nodes</code>, the STATUS column gains the word <code>SchedulingDisabled</code>.</p>
<p>The program below is a <strong>simulation</strong>: three workers, two pods already on w1, cordon w1, then create three new pods. It keeps exactly one rule (cordon = the scheduler skips that node; running pods are untouched) and ignores everything else the real scheduler does (scoring, priorities); here it picks the node with the fewest pods, ties broken by name.</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/06-cordon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cordon = spec.unschedulable, scheduler bỏ node đó.

Trước : w1: [api-a web-a]  w2: [api-b]  w3: [api-c]
kubectl cordon w1
Ngay sau cordon : w1(cordon): [api-a web-a]  w2: [api-b]  w3: [api-c]   &lt;- pod cũ vẫn ở nguyên
Tạo pod mới:
  job-x -&gt; w2
  job-y -&gt; w3
  job-z -&gt; w2
Sau   : w1(cordon): [api-a web-a]  w2: [api-b job-x job-z]  w3: [api-c job-y]</div>
<p>The two old pods stay on w1; all three new pods go elsewhere. That is cordon in full. On your own cluster, check it with the commands below (kind 2 — no fake output; <code>kind-worker</code> is the default node name of the one-control-plane-plus-two-workers kind cluster from lesson 0.1 — run <code>kubectl get nodes</code> first to get your real names):</p>
<pre><code class="language-bash">NODE=kind-worker
kubectl get nodes
kubectl cordon $NODE
kubectl get nodes
kubectl describe node $NODE
kubectl uncordon $NODE</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after <code>cordon</code>, the node's row in <code>kubectl get nodes</code> shows STATUS <code>Ready,SchedulingDisabled</code>; <code>describe node</code> shows <code>Unschedulable: true</code> and a taint <code>node.kubernetes.io/unschedulable:NoSchedule</code> (per the documentation — read the <code>Taints:</code> line yourself). After <code>uncordon</code>, both <code>SchedulingDisabled</code> and that taint are gone. <strong>Done when:</strong> you can point at both signs of cordon in <code>get nodes</code> and <code>describe node</code>, and see them disappear after <code>uncordon</code>.</p></div>

<h3>3. Inside one drain</h3>
<p>When you type <code>kubectl drain NODE</code>, kubectl (a program on your side, not a server-side mechanism) does the following in order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">cordon</span><span class="lz-d">Fence the node at once so replacement pods cannot come back to this very node.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">list and filter pods</span><span class="lz-d">Fetch every pod on the node and classify it: evict, leave in place, or <strong>refuse the whole drain</strong> (section 4).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">send eviction requests</span><span class="lz-d">For each pod to be evicted, call the checked removal API. The API consults the PodDisruptionBudget: allowed means proceed, not allowed means HTTP 429.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">graceful shutdown</span><span class="lz-d">The pod receives SIGTERM and gets a grace period to clean up (30 seconds by default per the Pod documentation), then is killed if it overruns.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">controller creates a replacement</span><span class="lz-d">The ReplicaSet/StatefulSet/Job sees a missing pod and creates a new one; the scheduler places it on another node (this one is fenced).</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">wait for removal</span><span class="lz-d">kubectl waits until the pods are gone and only then prints <code>drained</code>. The help text says: do not operate on the machine until the command completes.</span></div>
</div>
<p><strong>How is eviction different from a plain delete?</strong> A plain delete (<code>kubectl delete pod</code>) happens at once and asks nobody. Eviction adds a "front desk": the pod is removed through the API server's <code>pods/eviction</code> subresource, and the server refuses (HTTP 429, "Too Many Requests") if removing the pod would <em>violate a PodDisruptionBudget</em>. When refused, kubectl does not give up: it prints a message like "will retry after 5s" and tries again. Note that a misconfiguration (for example several PDBs selecting the same pod) can make the API return a 500 error according to <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a> and the API-initiated eviction page — if a drain never passes and it is not a 429, check how many PDBs select the same pod.</p>
<div class="callout warn"><p><strong>A PDB only protects against <em>voluntary</em> disruption.</strong> Draining, upgrading nodes and a node autoscaler removing a node are voluntary and go through the eviction API. A node crashing, a power cut, or the kubelet evicting pods under <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">resource pressure (node-pressure eviction)</a> are <em>involuntary</em>; a PDB cannot stop them. Never tell an application team "there is a PDB so nodes can never kill your app".</p></div>

<h3>4. Which pods go, which stay, which are lost</h3>
<p>This is the part that surprises people most. The real help of <code>kubectl drain</code> (section 2 quoted the flags; the full description is in <code>kubectl drain --help</code>) states the rules. The table below summarises them by the pod's <em>owner</em> — "who is responsible for recreating this pod when it disappears":</p>
<table><thead><tr><th>The pod belongs to</th><th>What drain does</th><th>Flag needed</th><th>Does the pod come back</th></tr></thead><tbody>
<tr><td>ReplicaSet (Deployment), StatefulSet, Job</td><td>Evicts it (through eviction, honouring the PDB)</td><td>None</td><td>Yes — the controller creates a replacement on another node</td></tr>
<tr><td>DaemonSet</td><td>Does not evict; <strong>refuses the whole drain</strong> if the flag is missing</td><td><code>--ignore-daemonsets</code></td><td>Not needed — it simply stays on the node</td></tr>
<tr><td>Static pod (mirror pod)</td><td>Skips it; it cannot be deleted through the API</td><td>None</td><td>The kubelet keeps running it from its manifest file</td></tr>
<tr><td>Pod using <code>emptyDir</code></td><td>Refuses if the flag is missing; with the flag it evicts and <strong>the emptyDir data is deleted</strong></td><td><code>--delete-emptydir-data</code></td><td>The pod returns (if it has a controller) but the emptyDir data is gone</td></tr>
<tr><td>Pod with no controller ("bare pod") or whose controller was deleted</td><td>Refuses if the flag is missing; with the flag it deletes</td><td><code>--force</code></td><td><strong>Never</strong> — nobody recreates it</td></tr>
</tbody></table>
<p>The simulation reads <code>node-w1.yaml</code> (data invented for the lesson: 8 pods of every kind on node w1) and runs four drains with different flag combinations. It keeps the rules from the real kubectl help, <strong>ignores</strong> PDBs and timing, and its error messages are the lesson's own words, not kubectl's:</p>
<pre><code class="language-yaml"># Dữ liệu bài tự đặt: các pod đang nằm trên node w1 (không phải output của kubectl).
node: w1
pods:
  - { name: api-a,        owner: ReplicaSet,  emptyDir: false, ghichu: "Deployment api" }
  - { name: web-a,        owner: ReplicaSet,  emptyDir: true,  ghichu: "Deployment web, có emptyDir làm bộ nhớ đệm" }
  - { name: cni-agent,    owner: DaemonSet,   emptyDir: false, ghichu: "agent mạng, mỗi node một cái" }
  - { name: report-run,   owner: Job,         emptyDir: false, ghichu: "việc chạy một lần" }
  - { name: db-0,         owner: StatefulSet, emptyDir: false, ghichu: "có PVC" }
  - { name: node-exporter, owner: static,     emptyDir: false, ghichu: "static pod (mirror pod) từ /etc/kubernetes/manifests" }
  - { name: debug-shell,  owner: none,        emptyDir: false, ghichu: "kubectl run bằng tay, không có controller" }
  - { name: old-rs-pod,   owner: ReplicaSetMissing, emptyDir: false, ghichu: "ReplicaSet chủ đã bị xoá, pod mồ côi còn tham chiếu" }</code></pre>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/02-drain-phan-loai.mjs</code></pre>
<div class="out">Pod trên w1: api-a[ReplicaSet] web-a[ReplicaSet+emptyDir] cni-agent[DaemonSet] report-run[Job] db-0[StatefulSet] node-exporter[static] debug-shell[none] old-rs-pod[ReplicaSetMissing]

$ kubectl drain w1
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - web-a: dùng emptyDir (cần --delete-emptydir-data)
   - cni-agent: thuộc DaemonSet (cần --ignore-daemonsets)
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - web-a: dùng emptyDir (cần --delete-emptydir-data)
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --force
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  ĐUỔI: api-a, web-a, report-run, db-0, debug-shell, old-rs-pod
  GIỮ NGUYÊN TRÊN NODE: cni-agent (DaemonSet), node-exporter (mirror pod)
  MẤT VĨNH VIỄN (không controller nào tạo lại): debug-shell, old-rs-pod
  MẤT DỮ LIỆU emptyDir: web-a</div>
<p>Read the first run closely: <strong>no pod was evicted</strong> — the checks run before any eviction, so the four reasons are collected and reported together, and w1 is already cordoned. The first three runs are refused only because flags are missing; the fourth actually runs, and it does two things you must be aware of: <code>debug-shell</code> and <code>old-rs-pod</code> are <strong>gone forever</strong>, and <code>web-a</code> lost its emptyDir data. The DaemonSet and static pods stay.</p>

<h3>4.1 DaemonSet: why it is not evicted</h3>
<p>A DaemonSet is the "one pod per node" controller — network agents (CNI), log collectors, kube-proxy. kubectl's help gives the reason in plain words: drain <em>"will not delete any daemon set-managed pods, because those pods would be immediately replaced by the daemon set controller, which ignores unschedulable markings"</em>. Evicting them is pointless. The flag <code>--ignore-daemonsets</code> only means "I know, let them stay" — and you <em>should</em> let them stay: the network agent running until the last minute helps the other pods shut down gracefully with a working network.</p>
<h3>4.2 emptyDir: temporary data that lives exactly as long as the pod</h3>
<p><code>emptyDir</code> is an empty directory created together with the pod and <strong>deleted when the pod leaves the node</strong>. The flag <code>--delete-emptydir-data</code> is your confirmation: "I know that data will be lost". For a cache or a scratch directory it is harmless. For an application that writes <em>real data</em> to emptyDir (a home-made queue, an uploaded file not yet moved elsewhere), the flag means deliberate data loss. Before typing it, ask the application owner or read the manifest: <code>kubectl get pod POD -o yaml</code> and look for <code>emptyDir</code>.</p>
<h3>4.3 Bare pods: the biggest trap of drain</h3>
<p>A pod created with <code>kubectl run</code>, or by applying a manifest of kind Pod, has no ReplicaSet behind it. When it is deleted, <strong>nobody knows to recreate it</strong>. Drain refuses by default to protect you; <code>--force</code> removes that protection. The help adds that <code>--force</code> also lets the drain continue when a pod's managing resource is "missing" (an orphan pod, like <code>old-rs-pod</code> above).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Typing <code>--force</code> to "get through" without reading the list of refused pods.</strong> The drain is stuck on <code>debug-shell</code>, you add <code>--force</code> and the drain runs fine — and a pod a colleague was using to debug, or a tool someone started by hand, is gone forever. How to avoid it: when drain refuses, <em>read</em> the pod names in the message; for each ask "who recreates it?"; use <code>--force</code> only when you are sure it can be lost, or move that pod into a Deployment/Job first and then drain.</p></div>
<h3>4.4 StatefulSets and pods with disks: movable, but slower</h3>
<p>A StatefulSet pod (like <code>db-0</code>) is evicted like any pod and its replacement carries the <em>same name</em>. If it uses a PVC (a persistent disk) of the kind that can attach to only one node at a time, the disk must detach from the old node and attach to the new one — which usually makes the replacement ready later than a pod without a disk, so "drain finished but the pod is not running yet" is normal. A disk that is <em>pinned to one node</em> (a local disk) means the replacement cannot go to another node and stays <code>Pending</code>. Handling that is a storage topic for chapter 9; here just remember: <strong>never drain several nodes holding data at the same time</strong>.</p>

<h3>5. PodDisruptionBudget: the contract between the cluster operator and the application team</h3>
<p>A <strong>PodDisruptionBudget — PDB</strong> is an object declared by the application owner: "for this application, during voluntary disruption, <em>at least N pods must stay healthy</em>" (<code>minAvailable</code>) or "<em>at most M pods may be down at once</em>" (<code>maxUnavailable</code>). Declare only one of the two. Picture it: a restaurant has 3 serving tables and the manager says "always keep at least 2 open" — the person repairing rooms may take away one table at a time, and must wait for the replacement table to come on shift before taking the next.</p>
<p>The two sample PDBs below were generated by the <strong>real kubectl</strong> with <code>--dry-run=client -o yaml</code> (no cluster needed). Look at the <code>status</code> block kubectl prints: four numbers equal to 0 because the object is not in a cluster yet; <strong>once it is in a cluster, a controller fills them in</strong>, and they are exactly the numbers that decide a drain.</p>
<div class="out">$ kubectl create pdb api-pdb --selector=app=api --min-available=2 --dry-run=client -o yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api
status:
  currentHealthy: 0
  desiredHealthy: 0
  disruptionsAllowed: 0
  expectedPods: 0</div>
<div class="kv-grid">
<div class="kv"><span class="k">expectedPods</span><span class="v">The number of pods the PDB sees as needing protection (counted from the owning controller, for example the Deployment's replicas).</span></div>
<div class="kv"><span class="k">currentHealthy</span><span class="v">The number of pods that are healthy (Ready and not being shut down).</span></div>
<div class="kv"><span class="k">desiredHealthy</span><span class="v">The minimum number of healthy pods to preserve: <code>minAvailable</code>, or the replica count minus <code>maxUnavailable</code>.</span></div>
<div class="kv"><span class="k">disruptionsAllowed</span><span class="v">How many pods may still be evicted right now: <code>currentHealthy − desiredHealthy</code>, never below 0. <strong>At 0, eviction returns 429.</strong></span></div>
</div>
<p>Program 03 applies that formula to seven sample applications in <code>pdb-thu.yaml</code>. It is a <strong>simulation</strong> of the status-field formula; it ignores pods being shut down, the <code>unhealthyPodEvictionPolicy</code> field and the case of several PDBs selecting one pod. Percentages are rounded up (per the controller's source code — check the PDB documentation page before relying on this detail):</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/03-pdb-tinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — công thức của trường status PDB; phần trăm làm tròn lên.

ứng dụng                              expected healthy desired allowed
api  — 3 bản, minAvailable 2          3        3       2       1
api2 — 3 bản, minAvailable 3          3        3       3       0   &lt;- drain bị chặn
web  — 4 bản, maxUnavailable 1        4        4       3       1
web2 — 4 bản nhưng chỉ 3 khoẻ         4        3       3       0   &lt;- drain bị chặn
solo — 1 bản, minAvailable 1          1        1       1       0   &lt;- drain bị chặn
solo2 — 1 bản, maxUnavailable 1       1        1       0       1
pct  — 5 bản, minAvailable 50%        5        5       3       2</div>
<p>Four lines worth remembering:</p>
<ul>
<li><strong><code>api2</code></strong>: 3 replicas, <code>minAvailable: 3</code> → 0 disruptions allowed. <strong>The drain waits forever</strong> because no pod may leave first.</li>
<li><strong><code>web2</code></strong>: <code>maxUnavailable: 1</code> sounds generous, but <strong>one pod is already broken</strong> (only 3 of 4 healthy) and has spent the whole budget → also 0. A failing application blocks node maintenance all by itself.</li>
<li><strong><code>solo</code></strong>: a one-replica application with <code>minAvailable: 1</code> → can never be evicted.</li>
<li><strong><code>solo2</code></strong>: one replica with <code>maxUnavailable: 1</code> → it can be evicted, but the application <strong>stops running</strong> while the replacement starts. A PDB does not turn a one-replica application into a highly available one; it is only a promise about numbers.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>minAvailable</code> equal to the replica count "to be safe".</strong> It sounds safe, but it forbids every voluntary disruption: no drain, no node upgrade, no node removal. The operator at 2 a.m. must then either call the application owner, delete the PDB, or use <code>--disable-eviction</code>. How to avoid it: keep <code>minAvailable</code> at least 1 below the replica count (or use <code>maxUnavailable: 1</code>), and run the application with 2 or more replicas if you want a PDB at all.</p></div>

<h3>6. When a drain sits still: the timeline and how to diagnose it</h3>
<p>A drain is not "hung" — it is <em>asking permission and waiting</em>. How long a drain takes is governed by one thing: <strong>how long the replacement pod needs to become healthy</strong> (pull the image, start, pass the readiness probe). The budget is only given back when the new pod is healthy. Program 04 builds the timeline of three scenarios with <em>assumed</em> seconds from <code>drain-thoi-gian.yaml</code> (retry after 5 seconds — as kubectl prints; the replacement is ready after 8 seconds — a number set by the lesson, change it and see). It ignores the old pod's graceful-shutdown time and real scheduling order:</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/04-drain-thoi-gian.mjs</code></pre>
<div class="out">== A. api 3 bản, minAvailable 2, hai pod trên w1 ==
t= 0s  đuổi 1 pod (khoẻ còn 2), pod thay thế sẽ Ready lúc t=8s
t= 0s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  đuổi 1 pod (khoẻ còn 2), pod thay thế sẽ Ready lúc t=18s
=&gt; drain xong lúc t=10s (thời gian là hàm của readiness của pod thay thế, không phải của số pod)

== B. api 3 bản, minAvailable 3 (không bao giờ đuổi được) ==
t= 0s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=15s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=20s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=25s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=30s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
=&gt; hết giờ --timeout=30s, 2 pod vẫn còn; node vẫn đang cordon, ứng dụng vẫn đủ minAvailable

== C. như A nhưng pod thay thế không xếp được (hết CPU) ==
t= 0s  đuổi 1 pod (khoẻ còn 2), pod thay thế Pending (không xếp được)
t= 0s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=15s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=20s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=25s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=30s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
=&gt; hết giờ --timeout=30s, 1 pod vẫn còn; node vẫn đang cordon, ứng dụng vẫn đủ minAvailable</div>
<ul>
<li><strong>Scenario A</strong> (the normal rhythm): the first pod leaves at once; the second waits until the first one's replacement is healthy. The drain finishes at t=10 seconds — the first two refused attempts are <em>normal</em>, not errors.</li>
<li><strong>Scenario B</strong> (<code>minAvailable</code> equals the replica count): no attempt ever passes. The command has <code>--timeout=30s</code> so it stops at 30 seconds; <strong>the node is still cordoned</strong>, the application intact. Without <code>--timeout</code> (the default <code>0s</code> = wait forever, as in the help in section 2) it waits until you press Ctrl+C.</li>
<li><strong>Scenario C</strong>: the replacement cannot be scheduled (out of CPU/memory) and sits <code>Pending</code>, so the healthy count never rises and the budget is never returned. The drain is stuck because the <em>cluster ran out of room</em>, not because the PDB is wrong. This is why lesson 3.2 insists on "don't drain too many nodes at once".</li>
</ul>
<p>When a drain is truly stuck on a real cluster, follow this diagnostic tree:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there a refusal message about flags?</div><div class="lz-nsub">If drain reports a missing <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code> or <code>--force</code>: that is section 4 — read the pod names, then decide.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A "will retry" message repeating?</div><div class="lz-nsub">A PDB is blocking. Run <code>kubectl get pdb -A</code> and find the <code>ALLOWED DISRUPTIONS</code> equal to 0 for the application that has pods on the node.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The PDB should allow &gt; 0 but still shows 0?</div><div class="lz-nsub">A pod of that application is broken (like <code>web2</code>), or the replacement is <code>Pending</code> (<code>kubectl get pods -A -o wide</code>, then <code>describe pod</code> to look for a <code>FailedScheduling</code> event).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fix in order of least risk</div><div class="lz-nsub">Add room/replicas (scale) → change the PDB with the application owner → wait → <strong>only last</strong> think of <code>--disable-eviction</code>.</div></div></div>
</div>
<p>The diagnostic commands (kind 2, run on your cluster; <code>NODE</code> is the node being drained):</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl get pods -A -o wide --field-selector spec.nodeName=$NODE
kubectl describe pdb api-pdb
kubectl get events -A --sort-by=.lastTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get pdb -A</code> has the columns <code>MIN AVAILABLE</code>, <code>MAX UNAVAILABLE</code>, <code>ALLOWED DISRUPTIONS</code> (which of the first two is blank depends on whether the PDB uses <code>minAvailable</code> or <code>maxUnavailable</code>); <code>describe pdb</code> shows the <code>Current</code>, <code>Desired</code>, <code>Total</code> numbers of section 5; the second command lists the pods still on the node (DaemonSet pods always remain); <code>get events</code> shows the most recent events (for example <code>FailedScheduling</code> if a replacement cannot be placed). <strong>Done when:</strong> you can name the PDB whose <code>ALLOWED DISRUPTIONS</code> is 0 and the pods still on the node.</p></div>
<div class="callout danger"><p><strong><code>--disable-eviction</code> is an emergency exit, not a fix.</strong> kubectl's real help: <em>"Force drain to use delete, even if eviction is supported. This will bypass checking PodDisruptionBudgets, use with caution."</em> It deletes pods directly and skips the PDB — the application can fall below the minimum it promised, even down to zero replicas. Use it only when the application owner agreed in writing (or on a test cluster), and record it in the change ticket.</p></div>

<h3>7. Checks before you give the node back</h3>
<p><code>uncordon</code> only takes the sign down — it checks nothing. If you lift the fence from an unhealthy node, the scheduler will put pods on it again. The routine worth memorising: finish the work on the machine → <strong>check</strong> → only then uncordon. What to check, and where kubectl shows it:</p>
<table><thead><tr><th>Check</th><th>Where to look</th><th>If wrong</th></tr></thead><tbody>
<tr><td>Node is <code>Ready</code></td><td><code>kubectl get nodes</code></td><td>Kubelet is not running: <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code> on the node</td></tr>
<tr><td>No pressure</td><td><code>describe node</code> → Conditions: MemoryPressure, DiskPressure, PIDPressure</td><td>Full disk or low RAM: fix first, otherwise pods get evicted right after they arrive</td></tr>
<tr><td>Kubelet version is valid</td><td>the VERSION column; rules in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a></td><td>A kubelet newer than the apiserver is not allowed</td></tr>
<tr><td>Taints are as expected</td><td><code>describe node</code> → Taints</td><td>A stray taint left after maintenance → pods cannot be placed or are placed wrongly</td></tr>
<tr><td>DaemonSet pods are Ready on the node</td><td><code>kubectl get pods -A -o wide --field-selector spec.nodeName=NODE</code></td><td>If the CNI is not up, new pods on the node have no network</td></tr>
</tbody></table>
<p>Program 05 is a <strong>simulation</strong> of that checklist over 5 sample nodes (<code>node-trang-thai.yaml</code>, apiserver 1.37.4). It keeps the real node conditions and the version-skew rule; it <strong>ignores</strong> real disk and network checks. The "pass" thresholds are the lesson's convention:</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/05-truoc-uncordon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — apiserver 1.37.4; quy tắc theo node conditions và version-skew-policy.

w1: ĐẠT — được uncordon
w2: CHƯA uncordon — DiskPressure=True
w3: CHƯA uncordon — node chưa Ready; pod DaemonSet Ready 0/3
w4: CHƯA uncordon — kubelet 1.38.0 MỚI hơn apiserver 1.37.4 (không được phép)
w5: CHƯA uncordon — còn taint dedicated=gpu:NoSchedule; pod DaemonSet Ready 2/3</div>
<p>About the version numbers: <code>1.37.4</code> is an assumed apiserver version (matching the newest minor branch this course uses), and w4's <code>1.38.0</code> is an <em>invented</em> number to illustrate "kubelet newer than the apiserver" — not a released version.</p>
<p>Only w1 passes. w2 is out of disk, w3 is not Ready, w4 runs a kubelet <em>newer</em> than the apiserver (the case of upgrading the wrong node before the control plane), and w5 still carries a taint from the previous maintenance and its network agent is not fully up.</p>
<p><strong>After uncordon, old pods do not come back by themselves.</strong> Kubernetes does not "rebalance": the node you just returned is empty, and only <em>new pods</em> are placed on it. After draining several nodes in turn, the nodes upgraded first can be very light and the last one heavy. Rebalancing has its own tooling (for example the Kubernetes SIG Descheduler project, outside this lesson) or is simply a rollout restart of the Deployment in a quiet hour.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting to uncordon.</strong> The upgrade is done, everything looks green, but one node is still <code>SchedulingDisabled</code>. The cluster loses capacity silently and a week later <code>Pending</code> pods reveal it. How to avoid it: make the last step of the runbook <code>kubectl get nodes</code> and read every row; a drain that failed halfway also leaves the node cordoned — always check before closing the ticket.</p></div>
<p>The surest test after uncordon is to create a multi-replica workload and see whether any pod lands on the node you just returned (kind 2):</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl describe node $NODE
kubectl get pods -A -o wide --field-selector spec.nodeName=$NODE
kubectl uncordon $NODE
kubectl create deployment kiem-tra --image=nginx:1.27 --replicas=4
kubectl get pods -l app=kiem-tra -o wide
kubectl delete deployment kiem-tra</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>describe node</code> shows <code>Ready</code> as <code>True</code> in Conditions and the three pressure conditions as <code>False</code>; the command listing pods on the node shows the DaemonSet pods (CNI, kube-proxy) <code>Running</code>; after <code>uncordon</code>, at least one of the four <code>kiem-tra</code> pods is placed on the node you just returned (depending on the scheduler you may need more replicas). <strong>Done when:</strong> the node no longer shows <code>SchedulingDisabled</code> and accepts a new pod. Clean up: the last command deletes the test Deployment.</p></div>

<h3>8. Step-by-step run on your own cluster</h3>
<p>The file <code>bai-tap.yaml</code> below (read back with js-yaml in program 07 to be sure there is no indentation error) contains: a Deployment <code>api</code> with 3 replicas and an <code>emptyDir</code>, a PDB with <code>minAvailable: 2</code>, and a bare pod <code>debug-shell</code>. The bare pod's <code>podAffinity</code> only makes it land on the <em>same node</em> as an <code>api</code> pod (the scheduling chapter 7 teaches it); the images are pinned to a tag, never <code>latest</code>.</p>
<pre><code class="language-yaml"># Bài tập 🧪: Deployment 3 bản có emptyDir + PDB + một pod trần. Ghim tag ảnh, không dùng latest.
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels: { app: api }
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          volumeMounts:
            - { name: cache, mountPath: /var/cache/nginx }
      volumes:
        - name: cache
          emptyDir: {}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: api }
---
apiVersion: v1
kind: Pod
metadata:
  name: debug-shell
spec:
  affinity:
    podAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        - labelSelector:
            matchLabels: { app: api }
          topologyKey: kubernetes.io/hostname
  containers:
    - name: sh
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/07-bai-tap-doc-lai.mjs</code></pre>
<div class="out">Deployment/api (apps/v1)
PodDisruptionBudget/api-pdb (policy/v1)
Pod/debug-shell (v1)

Deployment api: 3 bản, có emptyDir: true
PDB api-pdb: minAvailable=2 -&gt; khi cả 3 pod khoẻ, được phép đuổi 1 pod cùng lúc
Dự đoán khi drain một node có 1 pod api + debug-shell: cần --delete-emptydir-data (api có emptyDir) và --force (debug-shell không controller); debug-shell sẽ MẤT.</div>
<p><strong>Step 1 — build it and fence the node.</strong> Save it as <code>bai-tap.yaml</code> and run it on the kind cluster from lesson 0.1 (1 control plane + 2 workers):</p>
<pre><code class="language-bash">kubectl apply -f bai-tap.yaml
kubectl get pods -o wide
NODE=$(kubectl get pod debug-shell -o jsonpath='{.spec.nodeName}')
echo $NODE
kubectl cordon $NODE
kubectl create deployment moi --image=nginx:1.27 --replicas=3
kubectl get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three <code>api-…</code> pods <code>Running</code> (the name suffix is random, different for everyone), <code>debug-shell</code> <code>Running</code> on the same node as one api pod; after <code>cordon</code>, all three <code>moi-…</code> pods are placed on a node <em>other than</em> <code>$NODE</code> (the NODE column of <code>-o wide</code>). <strong>Done when:</strong> no <code>moi-…</code> pod is on <code>$NODE</code>, and the old pods on <code>$NODE</code> are still <code>Running</code>.</p></div>
<p><strong>Step 1b — preview which pods a drain would touch (changes nothing).</strong> The real help in section 2 has two flags for this: <code>--dry-run=server</code> lets the apiserver process the request but <em>not persist it</em> (so the node is not really cordoned and no pod is evicted), and <code>--pod-selector</code> limits the drain to pods matching a label. Run it right after step 1, once the workload exists:</p>
<pre><code class="language-bash">kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force --dry-run=server
kubectl get nodes
# target only pods labelled app=api (other pods on the node stay)
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --pod-selector=app=api --dry-run=server</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints the list of pods that would be evicted, each line marked as a server-side dry run, and the <code>get nodes</code> right after shows no <em>new</em> <code>SchedulingDisabled</code> (the node was already cordoned in step 1, so it looks the same). The second command mentions only <code>app=api</code> pods; <code>debug-shell</code> is not in the list. kubectl's exact wording may differ from the lesson. <strong>Two limits:</strong> the preview is a <em>list of pods</em>, not a guarantee that the real drain will finish — the PDB and the time the replacements need to become healthy still decide at run time (sections 5, 6); and with <code>--pod-selector</code>, pods that do not match the label stay on the node, so the node is <strong>not empty</strong> after that drain (it stays cordoned). <strong>Done when:</strong> you can say which pods would go and which would stay without having evicted any.</p></div>
<p><strong>Step 2 — drain with missing flags, read the reasons.</strong> Run the commands one at a time and <em>read the message</em> before typing the next:</p>
<pre><code class="language-bash">kubectl drain $NODE
kubectl drain $NODE --ignore-daemonsets
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> all three commands stop with an error that states the reason and <strong>no pod is evicted yet</strong>: command 1 mentions the DaemonSet pods (kind's network agent, kube-proxy), the pods using emptyDir and the pod without a controller; command 2 no longer mentions DaemonSets; command 3 is left with the controller-less <code>debug-shell</code> pod — the same order of adding flags as program 02 (kubectl's exact wording may differ from the lesson). <code>get nodes</code> at this point still shows the node <code>SchedulingDisabled</code>. <strong>Done when:</strong> you can say which flag each error needs.</p></div>
<p><strong>Step 3 — the PDB blocks, then the real drain and give the node back.</strong> Lower the budget to "no pod may be lost", try a drain with a time limit, restore the budget to 2, drain for real, check, uncordon:</p>
<pre><code class="language-bash">kubectl patch pdb api-pdb --type merge -p '{"spec":{"minAvailable":3}}'
kubectl get pdb api-pdb
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force --timeout=30s
kubectl patch pdb api-pdb --type merge -p '{"spec":{"minAvailable":2}}'
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force
kubectl get pods -o wide
kubectl get pod debug-shell
kubectl uncordon $NODE
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after changing <code>minAvailable</code> to 3, <code>get pdb</code> shows <code>ALLOWED DISRUPTIONS</code> equal to 0 (when all three api pods are healthy). The drain with <code>--timeout=30s</code> prints a message that it cannot evict an api pod because it would violate the disruption budget, retries several times and stops with a timeout error after about 30 seconds; pods the PDB does not block (such as <code>debug-shell</code>) may already have been evicted in that attempt. After restoring <code>minAvailable: 2</code>, the second drain prints <code>evicting pod …</code> and <code>node/… drained</code>; <code>get pods -o wide</code> shows no <code>api-…</code> pod on <code>$NODE</code> (replacements went to the other node); <code>get pod debug-shell</code> reports <code>NotFound</code>. After <code>uncordon</code>, <code>get nodes</code> no longer shows <code>SchedulingDisabled</code>. <strong>Done when:</strong> you saw the drain stop because of <code>--timeout</code> and not hang, can explain why <code>debug-shell</code> did not come back while the <code>api</code> pods did, and the final <code>get nodes</code> is clean. Clean up: <code>kubectl delete deployment moi api</code> and <code>kubectl delete pdb api-pdb</code>.</p></div>

<h3>9. Exam-style tasks (practice tasks written for this lesson — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task A — 6 minutes.</strong> Node <code>worker-2</code> must be rebooted. (1) Move every application pod off it; leave DaemonSet pods alone; losing emptyDir data is acceptable; do not delete any PDB; (2) after the "maintenance is done", let the node accept pods again; (3) save the output of <code>kubectl get nodes</code> to <code>/tmp/nodes.txt</code>.</p></div>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain worker-2 --ignore-daemonsets --delete-emptydir-data
kubectl get pods -A -o wide --field-selector spec.nodeName=worker-2
kubectl uncordon worker-2
kubectl get nodes &gt; /tmp/nodes.txt</code></pre>
<p>Line by line: <code>get pdb -A</code> shows in advance where a block will come from; <code>drain</code> with two flags (the task allows losing emptyDir but does <em>not</em> allow losing bare pods — so no <code>--force</code>; if drain refuses because of a bare pod, that is the signal to stop and ask, not to <code>--force</code>); the third line checks no application pod remains; <code>uncordon</code>; write the file.</p>
<div class="callout ok"><p><strong>Task B — 8 minutes.</strong> The drain of <code>worker-1</code> is stuck. Find which PDB blocks it and make the drain finish <strong>without deleting the PDB and without <code>--disable-eviction</code></strong>, then give the node back.</p></div>
<pre><code class="language-bash">kubectl get pdb -A
kubectl cordon worker-1
kubectl scale deployment api --replicas=4
kubectl get pdb api-pdb
kubectl drain worker-1 --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl uncordon worker-1</code></pre>
<p>The order is deliberate: <strong>cordon <code>worker-1</code> first, then <code>scale</code></strong>. A stuck drain has already cordoned the node, but if you start from an uncertain state (the drain was stopped, someone uncordoned), the fourth replica could be placed on <code>worker-1</code> itself — a new pod on the very node you are emptying does not help the drain and leaves one more pod to evict. Running <code>cordon</code> on an already-cordoned node is harmless (idempotent), so just type it. After the cordon, the fourth replica must go to another node.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get pdb -A</code> has a row with <code>ALLOWED DISRUPTIONS</code> equal to 0 (for example <code>api-pdb</code> with <code>minAvailable: 3</code> and 3 replicas). After <code>cordon</code> and <code>scale</code> to 4 replicas and once the fourth pod is <code>Ready</code>, <code>get pdb api-pdb</code> shows <code>ALLOWED DISRUPTIONS</code> equal to 1 and the drain continues. <strong>Done when:</strong> the drain returns <code>drained</code> within <code>--timeout=120s</code>. Note: <code>scale</code> only works if the cluster has room for the fourth replica (section 6, scenario C).</p></div>

<h3>10. What if… : common situations</h3>
<ul>
<li><strong>What if you press Ctrl+C in the middle of a drain?</strong> The node stays cordoned; pods already evicted are gone; pods not yet evicted remain. You can run the drain again (it starts over from the listing step), or <code>uncordon</code> to cancel.</li>
<li><strong>What if a pod takes very long to shut down?</strong> The drain waits for the pod's grace period (<code>terminationGracePeriodSeconds</code>, 30 seconds by default per the Pod documentation). The flag <code>--grace-period</code> (see the output in section 2) overrides it for every pod — lowering it permits an earlier kill, at the price of possibly losing work in progress.</li>
<li><strong>What if you drain a control plane?</strong> It works (lesson 3.2 does exactly that). A control plane usually has a taint, so few application pods are there, but some system pods (for example CoreDNS) may be, and they get evicted to another node. With several control planes, drain one at a time.</li>
<li><strong>What if the node is dead and cannot be drained?</strong> Drain is a <em>voluntary</em> operation and needs the node to answer. A dead node is handled by the cluster's own mechanism (pods on a node that stopped reporting are marked and replaced after a waiting period) — that belongs to the NotReady-node debugging lesson in chapter 10.</li>
</ul>
<p><strong>A constructed scenario (not a named incident):</strong> at 2 a.m. you upgrade kubelet as planned, and the drain of the first node stands still for 40 minutes because of a PDB whose <code>minAvailable</code> equals the replica count of the reporting service. The plan for the whole night has slipped, and someone wants to "just delete the PDB". That is why section 5 calls a PDB a <em>contract</em>: change it in daytime with the application owner, not at midnight with cluster-admin rights.</p>

<h3>11. For cuongthai.com: how it is done today, and when it is worth caring</h3>
<p>cuongthai.com runs on <strong>one VPS</strong> with Docker Compose: there is no second node to "invite guests to". When maintenance is needed, for example rebooting the VPS or swapping containers with <code>deploy-nha.sh</code>, everything on that machine stops for a while — the price of a single machine. The real incident recorded on 18/08/2026 shows the other side: a wrongly built backend image made the API return 502 for about seven minutes — because only <em>one replica</em> was running and no healthy old one remained to cover. On a cluster the idea "keep the old healthy replica until the new one is healthy" is done by a rolling update with a readiness probe, while the PDB covers the <em>node maintenance</em> side: the same principle "never stop the last healthy replica", enforced in two different places.</p>
<p><strong>When is drain + PDB worth it?</strong> When you have two or more nodes <em>and</em> the application runs two or more replicas <em>and</em> it has a correct readiness probe. Missing any one of the three, drain is just "shutting a machine down with paperwork". For a single VPS with Compose, that is enough: pick a quiet hour, announce it, and accept a short planned downtime.</p>

<h3>12. How companies do it</h3>
<ul>
<li><strong>Node maintenance is a ticketed job (change request):</strong> record which node, which time window, who is on call, how to roll back. Self-hosted clusters at banks and enterprise customers often have a fixed maintenance calendar.</li>
<li><strong>Audit the whole cluster before the maintenance night:</strong> <code>kubectl get pdb -A</code> to find <code>ALLOWED DISRUPTIONS</code> equal to 0 and tell the application teams to fix it <em>before</em> the day, not when the drain is already stuck.</li>
<li><strong>Preview before the real drain:</strong> run <code>kubectl drain NODE --ignore-daemonsets --delete-emptydir-data --dry-run=server</code> to get the list of pods that will be touched and paste it into the change ticket; use <code>--pod-selector</code> when you want to move one group of applications at a time (for example so one team finishes first). It is an expected list, not a substitute for <code>get pdb -A</code>.</li>
<li><strong>Platform conventions:</strong> important applications must run two or more replicas with a PDB; many places enforce it with an admission policy (a chapter 11 lesson) instead of asking verbally.</li>
<li><strong>Drain one node at a time, check, then move to the next;</strong> never drain everything at once (lesson 3.2). For each node: drain → maintain → check (section 7) → uncordon → wait for the cluster to settle.</li>
<li><strong>Automating reboots:</strong> tools such as kured orchestrate "cordon, drain, reboot, uncordon" node by node — the topic of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>. Other automatic node-management tools usually build on the same eviction API and so are bound by PDBs — read each tool's documentation.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but when a node pool is upgraded its nodes are drained — PDBs set by <em>your team</em> can still slow or stall the upgrade. The team still needs to read <code>get pdb -A</code>; the exact wait times are in the provider's documentation.</li>
<li><strong>A DevOps intern in the first week usually gets to:</strong> watch one drain on a staging cluster following the runbook, run <em>read-only</em> commands (<code>get pdb -A</code>, <code>get nodes</code>, <code>describe node</code>), and rewrite the runbook in their own words. Draining a production node takes a ticket and someone beside you.</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "How is cordon different from drain?"</strong></p>
<ul>
<li><em>Model answer:</em> cordon only marks the node as not accepting new pods; running pods are untouched. Drain does a cordon and then evicts the remaining pods through eviction, honouring PodDisruptionBudgets and waiting for graceful shutdown. Uncordon removes the mark.</li>
<li><em>Follow-up:</em> "After a drain, can any pod remain on the node?" — Yes: DaemonSet pods (with <code>--ignore-daemonsets</code>) and static pods.</li>
<li><em>Common mistake:</em> saying "drain deletes the node" or "cordon evicts pods". Both are wrong.</li>
</ul>
<p><strong>Question 2 (intern/fresher → 1 year): "Drain fails because of DaemonSets, emptyDir and controller-less pods — what do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> each error maps to a flag: <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>. But I read the pod names before adding a flag.</li>
<li><em>Follow-up:</em> "Why is <code>--force</code> dangerous?" — a controller-less pod that is deleted will never be recreated.</li>
<li><em>Common mistake:</em> adding all three flags from the start for convenience without reading the message.</li>
</ul>
<p><strong>Question 3 (1–2 years): "A drain has stood still for tens of minutes — what do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> usually a PodDisruptionBudget. <code>kubectl get pdb -A</code> and look for <code>ALLOWED DISRUPTIONS</code> equal to 0; check whether that application's pods are broken or a replacement is <code>Pending</code> for lack of room. Fix it by adding replicas/room or by agreeing a PDB change with the owner. <code>--disable-eviction</code> is the last resort.</li>
<li><em>Follow-up:</em> "Why can <code>maxUnavailable: 1</code> still block?" — one broken pod already used the whole budget.</li>
<li><em>Common mistake:</em> deleting the PDB or using <code>--disable-eviction</code> straight away without asking the application owner.</li>
</ul>
<p><strong>Question 4 (3+ years): "Design a maintenance process for 50 nodes with no service disruption."</strong></p>
<ul>
<li><em>Model answer:</em> a policy that every service has ≥ 2 replicas + a PDB + correct probes; audit PDBs cluster-wide beforehand; keep enough spare capacity for the number of nodes drained at once; drain in small batches with a check after each node (section 7); automate with an orchestrating tool; alert when a drain exceeds a time threshold; the runbook has a recorded emergency exit.</li>
<li><em>Follow-up:</em> "What about a service that cannot have ≥ 2 replicas?" — agree a downtime window, or keep it off the nodes being maintained (node selection, a chapter 7 topic).</li>
<li><em>Common mistake:</em> saying only "just drain node by node" with no mention of PDBs, capacity, or the replacement's readiness.</li>
</ul>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>The previous lesson, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2 — upgrading with kubeadm</a>, uses drain in the upgrade rhythm; the next, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4 — adding, replacing, removing nodes</a>, uses drain before removing a node.</li>
<li>The version-skew rules used in section 7: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a>.</li>
<li>Taints, tolerations and affinity (why DaemonSets "tolerate" a cordon, why a replacement picks the node it does): the scheduling lesson in chapter 7 of this course.</li>
<li>PDBs and graceful shutdown from the application author's side: lesson 6.4 of the <a href="/courses/kubernetes">Kubernetes</a> course (still being written) — you will study it in depth there.</li>
<li>Reading kubelet logs when a node does not come back after maintenance: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Rerun the six programs in <code>chay/cka-3-3-drain-cordon/</code> (<code>node 02-…</code> to <code>06-…</code>); open <code>node-w1.yaml</code>, add a pod with <code>owner: Job</code> and <code>emptyDir: true</code>, rerun 02 — predict first which "refused" list that pod will appear in.</li>
<li>Edit <code>pdb-thu.yaml</code>: add a 6-replica application with <code>maxUnavailable: "25%"</code> and compute <code>desired</code> and <code>allowed</code> yourself first (percentages round up), then run 03 to compare.</li>
<li>Change <code>replacementReadySeconds</code> in <code>drain-thoi-gian.yaml</code> from 8 to 20: how long does scenario A take? Explain in words why.</li>
<li>On your kind cluster, do all of section 8 (three steps).</li>
</ol>
<p><strong>Done when:</strong> you predicted the results of steps 1 and 2 before running them, and <code>kubectl get nodes</code> after section 8 shows no <code>SchedulingDisabled</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cordon</span><span class="v">Mark a node as not accepting new pods; running pods are untouched.</span></div>
<div class="kv"><span class="k">drain</span><span class="v">Cordon, then evict the remaining pods from the node through eviction and wait for graceful shutdown.</span></div>
<div class="kv"><span class="k">uncordon</span><span class="v">Let the node accept new pods again; does not pull old pods back.</span></div>
<div class="kv"><span class="k">eviction</span><span class="v">The checked way to remove a pod through the <code>pods/eviction</code> API; returns 429 if it would violate a PDB.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget — PDB</span><span class="v">Declares the minimum healthy pods (<code>minAvailable</code>) or the maximum that may be down (<code>maxUnavailable</code>) during voluntary disruption.</span></div>
<div class="kv"><span class="k">DaemonSet</span><span class="v">A controller that runs one pod on every node; ignores the cordon mark.</span></div>
<div class="kv"><span class="k">emptyDir</span><span class="v">A temporary directory that lives exactly as long as the pod on the node; lost when the pod leaves the node.</span></div>
<div class="kv"><span class="k">mirror pod / static pod</span><span class="v">A pod the kubelet runs from a manifest file on the node; drain skips it.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>cordon only blocks new pods; drain = cordon + evicting pods through eviction; uncordon only removes the fence and does not pull old pods back.</li>
<li>Drain checks first and refuses the whole run if there are DaemonSet, emptyDir or controller-less pods without the matching flag; the node stays cordoned after a refusal.</li>
<li><code>--force</code> on a controller-less pod means permanent loss; <code>--delete-emptydir-data</code> means deliberately losing temporary data.</li>
<li>A PDB gives <code>disruptionsAllowed = currentHealthy − desiredHealthy</code>; at 0 the drain waits — because of an over-tight config, one broken pod, or a replacement that cannot be placed.</li>
<li><code>--disable-eviction</code> bypasses the PDB, so it is a last resort that needs the application owner's agreement.</li>
<li>Before uncordon, check Ready, pressure, kubelet version, taints and DaemonSet pods; afterwards re-read <code>get nodes</code> to be sure you did not forget to uncordon.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node (Kubernetes documentation)</span><span class="lc-sub">The official page on drain, eviction and PodDisruptionBudget — check every rule of this lesson against it.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Pod eviction by the kubelet under resource pressure — the kind of involuntary disruption a PDB cannot stop.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">The mechanism behind the cordon mark and why DaemonSets still run on a fenced node.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incident stories; read it to see where maintenance and upgrades go wrong.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Bảo trì node</span>
<h2>Drain là mời khách ra khỏi phòng có kiểm tra — không phải đập cửa đuổi</h2>
<p class="lead">Mỗi lần nâng cấp kubelet, vá nhân hệ điều hành hay thay phần cứng, bạn phải đưa một node ra khỏi cụm mà ứng dụng không hay biết. Bài này mở hộp đen của ba lệnh <code>cordon</code>, <code>drain</code>, <code>uncordon</code>: pod nào được mời đi, pod nào bị từ chối, pod nào <strong>mất hẳn</strong>, vì sao drain đứng im, và những gì phải kiểm trước khi trả node về.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-3-3-drain-cordon/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-3-3-drain-cordon/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: cụm gồm control plane và các worker node; scheduler gán pod cho node, kubelet trên node chạy pod. Ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a> bạn đã thấy nhịp <em>drain → cài → restart → uncordon</em> trong buổi nâng cấp, và bản mô phỏng drain theo lô. Bài này đi sâu vào <em>bên trong</em> nhịp đó. Khái niệm Deployment, ReplicaSet, probe và PodDisruptionBudget từ phía người dùng cụm sẽ được dạy ở khoá Kubernetes (các bài đó đang soạn); ở đây bạn nhận đủ phần cần để vận hành.</p></div>

<h3>1. Vì sao phải đưa node ra, và tưởng tượng thế nào cho dễ</h3>
<p>Một node là một máy (thật hoặc ảo) chạy kubelet. Có nhiều lý do phải động vào nó: nâng cấp kubelet (bài 3.2), vá nhân hệ điều hành rồi khởi động lại, thay ổ đĩa hỏng, đổi cỡ máy, hoặc rút node ra khỏi cụm (bài 3.4). Khi máy khởi động lại, mọi pod trên đó chết cùng lúc. Nếu một ứng dụng có 3 bản mà cả 3 nằm trên node đó thì người dùng thấy lỗi.</p>
<p><strong>Liên tưởng đời thường.</strong> Cụm là một toà nhà, node là một tầng, pod là khách đang ở trong các phòng. Sắp sửa điện cả tầng, bạn không tắt cầu dao rồi để khách ngồi trong bóng tối. Bạn làm ba việc theo thứ tự: (1) treo biển <em>"tầng này không nhận khách mới"</em> — đó là <strong>cordon</strong> (rào lại); (2) mời từng khách sang phòng ở tầng khác, và hỏi lễ tân xem tầng khác còn đủ khách ở lại để quán không vắng — đó là <strong>drain</strong> (rút nước, ở đây là rút khách); (3) sửa xong, gỡ biển — đó là <strong>uncordon</strong>. Cả bài là chi tiết hoá ba việc này.</p>

<h3>2. Ba lệnh, ba việc khác nhau</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lệnh 1</span><span class="lz-t">cordon (rào lại)</span><span class="lz-d"><code>kubectl cordon NODE</code>: đánh dấu node không nhận pod mới. Pod đang chạy <strong>không bị đụng tới</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Lệnh 2</span><span class="lz-t">drain (rút khách)</span><span class="lz-d"><code>kubectl drain NODE</code>: cordon trước, rồi mời pod đi bằng API đuổi pod có kiểm tra (eviction), tôn trọng PodDisruptionBudget, chờ tắt êm.</span></div>
<div class="lz-step"><span class="lz-k">Lệnh 3</span><span class="lz-t">uncordon (gỡ rào)</span><span class="lz-d"><code>kubectl uncordon NODE</code>: node nhận pod mới trở lại. <strong>Không</strong> tự kéo pod cũ về.</span></div>
</div>
<p>Chữ thật trong trợ giúp của kubectl (đây là output thật, <code>kubectl</code> client v1.34.1 ở máy soạn, không cần cụm):</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/01-kubectl-that.mjs</code></pre>
<div class="out">$ kubectl drain --help   (chỉ các dòng cờ quan trọng)
--delete-emptydir-data=false:
   Continue even if there are pods using emptyDir (local data that will be deleted when the node is drained).
--disable-eviction=false:
   Force drain to use delete, even if eviction is supported. This will bypass checking PodDisruptionBudgets, use with caution.
--dry-run='none':
   Must be "none", "server", or "client". If client strategy, only print the object that would be sent, without sending it. If server strategy, submit server-side request without persisting the resource.
--force=false:
   Continue even if there are pods that do not declare a controller.
--grace-period=-1:
   Period of time in seconds given to each pod to terminate gracefully. If negative, the default value specified in the pod will be used.
--ignore-daemonsets=false:
   Ignore DaemonSet-managed pods.
--pod-selector='':
   Label selector to filter pods on the node
--timeout=0s:
   The length of time to wait before giving up, zero means infinite

$ kubectl cordon --help | head -n 1
Mark node as unschedulable.
$ kubectl uncordon --help | head -n 1
Mark node as schedulable.</div>
<p>Cùng ba cờ <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code> sẽ là chủ đề mục 4; <code>--timeout</code> ở mục 6; <code>--disable-eviction</code> ở mục 6 như "nút thoát hiểm". Hai cờ còn lại trong output là cờ <em>xem trước</em>: <code>--dry-run=server</code> (gửi yêu cầu lên apiserver nhưng không lưu gì, để xem drain sẽ đụng pod nào) và <code>--pod-selector</code> (chỉ nhắm các pod khớp nhãn); cách dùng ở mục 8, bước 1b. Hai điều tối thiểu cần nhớ ngay:</p>
<ul>
<li><strong>cordon không đuổi ai.</strong> Nó chỉ chặn <em>cửa vào</em>. Đó là lý do cordon một mình hợp cho việc "để mắt một node đang nghi ngờ, đừng xếp thêm pod lên nó".</li>
<li><strong>drain luôn cordon trước.</strong> Nên nếu drain thất bại giữa chừng, node <strong>vẫn đang cordon</strong> — việc dọn là của bạn (mục 7).</li>
</ul>

<h3>2.1 Cordon bên trong: một cờ trên node, và scheduler tuân theo</h3>
<p><code>cordon</code> đặt trường <code>spec.unschedulable</code> của đối tượng Node thành <code>true</code>. Scheduler — "người xếp phòng" ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">bài 1.4</a> — bỏ node đó khỏi danh sách ứng viên. Khi bạn <code>kubectl describe node</code> một node đang cordon, bạn thấy thêm một taint <code>node.kubernetes.io/unschedulable:NoSchedule</code> (taint = "biển phòng dành riêng", bài lập lịch sẽ học kỹ). Còn trong <code>kubectl get nodes</code>, cột STATUS có thêm chữ <code>SchedulingDisabled</code>.</p>
<p>Chương trình dưới là <strong>mô phỏng</strong>: ba worker, hai pod đang ở w1, cordon w1 rồi tạo ba pod mới. Nó giữ đúng một quy tắc (cordon = scheduler bỏ node đó; pod đã chạy không bị đụng) và bỏ qua mọi thứ khác của scheduler thật (chấm điểm, ưu tiên); ở đây nó chọn node ít pod nhất, hoà thì theo tên.</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/06-cordon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — cordon = spec.unschedulable, scheduler bỏ node đó.

Trước : w1: [api-a web-a]  w2: [api-b]  w3: [api-c]
kubectl cordon w1
Ngay sau cordon : w1(cordon): [api-a web-a]  w2: [api-b]  w3: [api-c]   &lt;- pod cũ vẫn ở nguyên
Tạo pod mới:
  job-x -&gt; w2
  job-y -&gt; w3
  job-z -&gt; w2
Sau   : w1(cordon): [api-a web-a]  w2: [api-b job-x job-z]  w3: [api-c job-y]</div>
<p>Hai pod cũ vẫn ở w1; ba pod mới đều đi chỗ khác. Đó là "cordon" trọn vẹn. Trên cụm của bạn, kiểm bằng chính các lệnh sau (loại 2 — không có output giả; tên node <code>kind-worker</code> là tên mặc định của cụm kind một control plane + hai worker ở bài 0.1, hãy chạy <code>kubectl get nodes</code> trước để lấy tên thật):</p>
<pre><code class="language-bash">NODE=kind-worker
kubectl get nodes
kubectl cordon $NODE
kubectl get nodes
kubectl describe node $NODE
kubectl uncordon $NODE</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau <code>cordon</code>, dòng của node trong <code>kubectl get nodes</code> có STATUS <code>Ready,SchedulingDisabled</code>; <code>describe node</code> có <code>Unschedulable: true</code> và một taint <code>node.kubernetes.io/unschedulable:NoSchedule</code> (theo tài liệu — hãy tự đọc dòng <code>Taints:</code>). Sau <code>uncordon</code>, <code>SchedulingDisabled</code> và taint đó biến mất. <strong>Đạt khi:</strong> bạn tự chỉ ra được hai dấu hiệu của cordon trong <code>get nodes</code> và <code>describe node</code>, và thấy chúng mất sau <code>uncordon</code>.</p></div>

<h3>3. Bên trong một lần drain</h3>
<p>Khi bạn gõ <code>kubectl drain NODE</code>, kubectl (một chương trình phía bạn, không phải cơ chế của máy chủ) làm lần lượt:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">cordon</span><span class="lz-d">Rào node ngay, để pod thay thế không quay lại đúng node này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">liệt kê và lọc pod</span><span class="lz-d">Lấy mọi pod trên node, phân loại: đuổi, giữ nguyên, hay <strong>từ chối cả buổi drain</strong> (mục 4).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">gửi yêu cầu eviction</span><span class="lz-d">Với từng pod được đuổi, gọi API đuổi pod có kiểm tra. API hỏi PodDisruptionBudget: cho thì tiếp, không cho thì trả 429.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">tắt êm</span><span class="lz-d">Pod nhận SIGTERM, có thời gian ân hạn để dọn dẹp (mặc định 30 giây theo tài liệu Pod), rồi bị kill nếu vượt hạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">controller tạo bản thay</span><span class="lz-d">ReplicaSet/StatefulSet/Job thấy thiếu pod, tạo pod mới; scheduler xếp sang node khác (node này đã rào).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">chờ xoá xong</span><span class="lz-d">kubectl chờ các pod biến mất rồi mới in <code>drained</code>. Trợ giúp ghi: không đụng vào máy cho tới khi lệnh xong.</span></div>
</div>
<p><strong>Eviction (đuổi có kiểm tra) khác xoá thường ở đâu?</strong> Xoá thường (<code>kubectl delete pod</code>) chạy ngay, không hỏi ai. Eviction là một "lễ tân" thêm vào: pod được đuổi qua tài nguyên con <code>pods/eviction</code> của API server, và server từ chối (HTTP 429, "Too Many Requests") nếu việc đuổi làm <em>vi phạm PodDisruptionBudget</em>. Khi bị từ chối, kubectl không bỏ cuộc: nó in thông báo kiểu "sẽ thử lại sau 5 giây" rồi thử tiếp. Chú ý: cấu hình sai (ví dụ nhiều PDB cùng chọn một pod) có thể làm API trả lỗi 500 theo tài liệu <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a> và trang API-initiated eviction — nếu bạn thấy drain không bao giờ qua và không phải do 429, hãy kiểm số PDB chọn cùng pod.</p>
<div class="callout warn"><p><strong>PDB chỉ bảo vệ khỏi gián đoạn <em>tự nguyện</em> (voluntary).</strong> Drain, nâng cấp node, bộ tự co giãn node thu node về — đó là tự nguyện, đi qua eviction API. Node tự chết, mất điện, hoặc kubelet đuổi pod vì <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">áp lực tài nguyên (node-pressure eviction)</a> là <em>không tự nguyện</em>; PDB không cản được chúng. Đừng nói với đội ứng dụng "đã có PDB nên node không bao giờ làm ứng dụng chết".</p></div>

<h3>4. Pod nào đi, pod nào ở, pod nào mất</h3>
<p>Đây là phần hay gây bất ngờ nhất. Trợ giúp thật của <code>kubectl drain</code> (mục 2 trích các cờ; đoạn mô tả đầy đủ nằm trong <code>kubectl drain --help</code>) nêu các quy tắc. Bảng dưới tóm theo <em>chủ</em> (owner) của pod — "ai chịu trách nhiệm tạo lại pod này khi nó biến mất":</p>
<table><thead><tr><th>Pod thuộc về</th><th>Drain làm gì</th><th>Cần cờ</th><th>Pod có quay lại không</th></tr></thead><tbody>
<tr><td>ReplicaSet (Deployment), StatefulSet, Job</td><td>Đuổi (qua eviction, tôn trọng PDB)</td><td>Không</td><td>Có — controller tạo bản thay ở node khác</td></tr>
<tr><td>DaemonSet</td><td>Không đuổi; <strong>từ chối cả buổi</strong> nếu thiếu cờ</td><td><code>--ignore-daemonsets</code></td><td>Không cần — nó vẫn ở nguyên trên node</td></tr>
<tr><td>Static pod (mirror pod)</td><td>Bỏ qua, không xoá được qua API</td><td>Không</td><td>Vẫn do kubelet chạy từ tệp manifest</td></tr>
<tr><td>Pod dùng <code>emptyDir</code></td><td>Từ chối nếu thiếu cờ; có cờ thì đuổi và <strong>xoá dữ liệu emptyDir</strong></td><td><code>--delete-emptydir-data</code></td><td>Pod quay lại (nếu có controller) nhưng dữ liệu emptyDir mất</td></tr>
<tr><td>Pod không controller ("pod trần") hoặc controller chủ đã bị xoá</td><td>Từ chối nếu thiếu cờ; có cờ thì xoá</td><td><code>--force</code></td><td><strong>Không bao giờ</strong> — không ai tạo lại</td></tr>
</tbody></table>
<p>Chương trình mô phỏng đọc <code>node-w1.yaml</code> (dữ liệu tự đặt: 8 pod đủ các loại trên node w1) và chạy bốn lần drain với các tổ hợp cờ khác nhau. Nó giữ đúng các quy tắc trong trợ giúp thật của kubectl, <strong>bỏ qua</strong> PDB và thời gian, và lời nhắn lỗi là chữ của bài chứ không phải chữ của kubectl:</p>
<pre><code class="language-yaml"># Dữ liệu bài tự đặt: các pod đang nằm trên node w1 (không phải output của kubectl).
node: w1
pods:
  - { name: api-a,        owner: ReplicaSet,  emptyDir: false, ghichu: "Deployment api" }
  - { name: web-a,        owner: ReplicaSet,  emptyDir: true,  ghichu: "Deployment web, có emptyDir làm bộ nhớ đệm" }
  - { name: cni-agent,    owner: DaemonSet,   emptyDir: false, ghichu: "agent mạng, mỗi node một cái" }
  - { name: report-run,   owner: Job,         emptyDir: false, ghichu: "việc chạy một lần" }
  - { name: db-0,         owner: StatefulSet, emptyDir: false, ghichu: "có PVC" }
  - { name: node-exporter, owner: static,     emptyDir: false, ghichu: "static pod (mirror pod) từ /etc/kubernetes/manifests" }
  - { name: debug-shell,  owner: none,        emptyDir: false, ghichu: "kubectl run bằng tay, không có controller" }
  - { name: old-rs-pod,   owner: ReplicaSetMissing, emptyDir: false, ghichu: "ReplicaSet chủ đã bị xoá, pod mồ côi còn tham chiếu" }</code></pre>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/02-drain-phan-loai.mjs</code></pre>
<div class="out">Pod trên w1: api-a[ReplicaSet] web-a[ReplicaSet+emptyDir] cni-agent[DaemonSet] report-run[Job] db-0[StatefulSet] node-exporter[static] debug-shell[none] old-rs-pod[ReplicaSetMissing]

$ kubectl drain w1
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - web-a: dùng emptyDir (cần --delete-emptydir-data)
   - cni-agent: thuộc DaemonSet (cần --ignore-daemonsets)
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - web-a: dùng emptyDir (cần --delete-emptydir-data)
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  TỪ CHỐI, chưa đuổi pod nào:
   - debug-shell: không có controller hợp lệ (cần --force)
   - old-rs-pod: không có controller hợp lệ (cần --force)
  (node w1 vẫn đang cordon)

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --force
  node/w1 cordoned   &lt;- cordon luôn xảy ra trước
  ĐUỔI: api-a, web-a, report-run, db-0, debug-shell, old-rs-pod
  GIỮ NGUYÊN TRÊN NODE: cni-agent (DaemonSet), node-exporter (mirror pod)
  MẤT VĨNH VIỄN (không controller nào tạo lại): debug-shell, old-rs-pod
  MẤT DỮ LIỆU emptyDir: web-a</div>
<p>Đọc kỹ lần thứ nhất: <strong>chưa đuổi pod nào</strong> — kiểm tra xảy ra trước khi đuổi, nên bốn lý do bị gom và báo cùng lúc, và w1 đã bị cordon. Ba lần đầu từ chối chỉ vì các cờ còn thiếu; lần thứ tư mới chạy, và nó làm hai việc bạn phải ý thức: <code>debug-shell</code> và <code>old-rs-pod</code> <strong>biến mất vĩnh viễn</strong>, <code>web-a</code> mất dữ liệu emptyDir. Hai pod DaemonSet/static ở nguyên.</p>

<h3>4.1 DaemonSet: vì sao không đuổi nó</h3>
<p>DaemonSet là loại controller "mỗi node một pod" — agent mạng (CNI), agent thu log, kube-proxy. Trợ giúp của kubectl nêu lý do bằng chữ thật: drain <em>"will not delete any daemon set-managed pods, because those pods would be immediately replaced by the daemon set controller, which ignores unschedulable markings"</em> (<em>vì controller DaemonSet bỏ qua dấu cordon và sẽ tạo lại ngay</em>). Đuổi chúng vô nghĩa. Cờ <code>--ignore-daemonsets</code> chỉ nghĩa là "tôi biết, cứ để chúng ở lại" — và bạn <em>nên</em> để lại: agent mạng chạy tới phút cuối giúp các pod khác tắt êm còn có mạng.</p>
<h3>4.2 emptyDir: dữ liệu tạm sống đúng bằng đời của pod</h3>
<p><code>emptyDir</code> là một thư mục trống tạo ra cùng pod và <strong>bị xoá khi pod rời node</strong>. Cờ <code>--delete-emptydir-data</code> là lời xác nhận của bạn: "tôi biết dữ liệu đó sẽ mất". Với bộ nhớ đệm (cache), thư mục tạm biên dịch, nó vô hại. Với ứng dụng ghi <em>dữ liệu thật</em> vào emptyDir (ví dụ hàng đợi tự chế, tệp tải lên chưa chuyển đi), cờ này là mất dữ liệu có chủ ý. Trước khi gõ cờ, hỏi chủ ứng dụng hoặc đọc manifest: <code>kubectl get pod POD -o yaml</code> và tìm <code>emptyDir</code>.</p>
<h3>4.3 Pod không controller: cái bẫy lớn nhất của drain</h3>
<p>Một pod tạo bằng <code>kubectl run</code> hoặc <code>kubectl apply</code> manifest kind Pod không có ReplicaSet nào đứng sau. Khi bị xoá, <strong>không ai biết để tạo lại</strong>. Drain mặc định từ chối là để bảo vệ bạn; <code>--force</code> gỡ sự bảo vệ đó. Trợ giúp ghi thêm: <code>--force</code> cũng cho phép đi tiếp khi controller chủ của pod "đã mất" (pod mồ côi, như <code>old-rs-pod</code> ở trên).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ <code>--force</code> cho "qua cơn" mà không đọc danh sách pod bị từ chối.</strong> Drain kẹt vì <code>debug-shell</code>, bạn thêm <code>--force</code> và drain chạy ngon — và một pod mà đồng nghiệp đang dùng để gỡ lỗi, hoặc một công cụ chạy bằng tay, biến mất vĩnh viễn. Cách tránh: khi drain từ chối, <em>đọc</em> tên pod trong thông báo; với mỗi pod hỏi "ai tạo lại nó?"; chỉ <code>--force</code> khi chắc nó chấp nhận mất, hoặc đưa pod đó vào Deployment/Job rồi mới drain.</p></div>
<h3>4.4 StatefulSet và pod gắn ổ đĩa: đi được nhưng chậm hơn</h3>
<p>Pod của StatefulSet (như <code>db-0</code>) được đuổi như pod thường, bản thay mang <em>cùng tên</em>. Nếu nó dùng PVC (ổ đĩa bền) loại chỉ gắn được vào một node một lúc, ổ phải tháo khỏi node cũ rồi gắn vào node mới — việc này thường làm bản thay chậm sẵn sàng hơn pod không có ổ, và drain-xong-nhưng-pod-chưa-chạy là chuyện bình thường. Loại ổ <em>gắn cứng vào một node</em> (ổ local) thì pod thay không thể sang node khác và nằm <code>Pending</code>. Cách xử lý là chuyện lưu trữ ở chương 9; ở đây chỉ cần: <strong>đừng drain nhiều node chứa dữ liệu cùng lúc</strong>.</p>

<h3>5. PodDisruptionBudget: hợp đồng giữa người vận hành cụm và đội ứng dụng</h3>
<p><strong>PodDisruptionBudget — PDB (ngân sách gián đoạn)</strong> là một đối tượng khai báo bởi chủ ứng dụng: "với ứng dụng này, trong lúc có gián đoạn tự nguyện, <em>ít nhất N pod phải còn khoẻ</em>" (<code>minAvailable</code>) hoặc "<em>tối đa M pod được tắt cùng lúc</em>" (<code>maxUnavailable</code>). Chỉ khai một trong hai. Liên tưởng: tiệm cơm có 3 bàn phục vụ, quản lý dặn "luôn giữ ít nhất 2 bàn mở" — người đi sửa phòng chỉ được rút một bàn một lúc, và phải chờ bàn thay thế vào ca rồi mới rút bàn tiếp.</p>
<p>Hai PDB mẫu dưới đây do <strong>kubectl thật</strong> sinh bằng <code>--dry-run=client -o yaml</code> (không cần cụm). Để ý khối <code>status</code> kubectl in ra: bốn con số bằng 0 vì đối tượng chưa vào cụm; <strong>khi đã ở trong cụm, controller điền chúng</strong>, và đó chính là những con số quyết định drain.</p>
<div class="out">$ kubectl create pdb api-pdb --selector=app=api --min-available=2 --dry-run=client -o yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api
status:
  currentHealthy: 0
  desiredHealthy: 0
  disruptionsAllowed: 0
  expectedPods: 0</div>
<div class="kv-grid">
<div class="kv"><span class="k">expectedPods</span><span class="v">Số pod mà PDB nhìn thấy cần bảo vệ (đếm từ controller chủ, ví dụ số bản của Deployment).</span></div>
<div class="kv"><span class="k">currentHealthy</span><span class="v">Số pod đang khoẻ (Ready, chưa đang bị tắt).</span></div>
<div class="kv"><span class="k">desiredHealthy</span><span class="v">Số pod khoẻ tối thiểu phải giữ: <code>minAvailable</code>, hoặc số bản trừ <code>maxUnavailable</code>.</span></div>
<div class="kv"><span class="k">disruptionsAllowed</span><span class="v">Còn được đuổi bao nhiêu pod ngay lúc này: <code>currentHealthy − desiredHealthy</code>, không nhỏ hơn 0. <strong>Bằng 0 thì eviction trả 429.</strong></span></div>
</div>
<p>Chương trình 03 áp công thức đó cho bảy ứng dụng mẫu trong <code>pdb-thu.yaml</code>. Nó là <strong>mô phỏng</strong> công thức của trường status; bỏ qua pod đang tắt, chính sách <code>unhealthyPodEvictionPolicy</code> và trường hợp nhiều PDB cùng chọn một pod. Phần trăm được làm tròn lên (theo mã nguồn controller — bạn hãy kiểm trang tài liệu PDB trước khi dựa vào chi tiết này):</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/03-pdb-tinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — công thức của trường status PDB; phần trăm làm tròn lên.

ứng dụng                              expected healthy desired allowed
api  — 3 bản, minAvailable 2          3        3       2       1
api2 — 3 bản, minAvailable 3          3        3       3       0   &lt;- drain bị chặn
web  — 4 bản, maxUnavailable 1        4        4       3       1
web2 — 4 bản nhưng chỉ 3 khoẻ         4        3       3       0   &lt;- drain bị chặn
solo — 1 bản, minAvailable 1          1        1       1       0   &lt;- drain bị chặn
solo2 — 1 bản, maxUnavailable 1       1        1       0       1
pct  — 5 bản, minAvailable 50%        5        5       3       2</div>
<p>Bốn dòng đáng nhớ:</p>
<ul>
<li><strong><code>api2</code></strong>: 3 bản, <code>minAvailable: 3</code> → được phép đuổi 0. <strong>Drain đứng mãi</strong> vì không pod nào được rời đi trước.</li>
<li><strong><code>web2</code></strong>: <code>maxUnavailable: 1</code> nghe thoải mái, nhưng <strong>một pod đang hỏng</strong> (chỉ 3/4 khoẻ) đã "tiêu" hết ngân sách → cũng 0. Một ứng dụng đang lỗi tự nó chặn việc bảo trì node.</li>
<li><strong><code>solo</code></strong>: ứng dụng một bản + <code>minAvailable: 1</code> → không bao giờ đuổi được.</li>
<li><strong><code>solo2</code></strong>: một bản + <code>maxUnavailable: 1</code> → đuổi được, nhưng ứng dụng <strong>ngừng chạy</strong> trong lúc pod thay thế khởi động. PDB không biến ứng dụng một bản thành sẵn sàng cao; nó chỉ là lời hứa số lượng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>minAvailable</code> bằng đúng số bản "cho chắc".</strong> Nghe an toàn, nhưng nó cấm mọi gián đoạn tự nguyện: không drain, không nâng cấp node, không thu node. Người vận hành lúc 2 giờ sáng sẽ phải hoặc gọi chủ ứng dụng, hoặc xoá PDB, hoặc dùng <code>--disable-eviction</code>. Cách tránh: <code>minAvailable</code> luôn nhỏ hơn số bản ít nhất 1 (hoặc dùng <code>maxUnavailable: 1</code>), và ứng dụng chạy từ 2 bản trở lên nếu muốn có PDB.</p></div>

<h3>6. Khi drain đứng im: dòng thời gian và cách chẩn đoán</h3>
<p>Drain không hề "treo" — nó đang <em>xin phép và chờ</em>. Thời gian một lần drain bị chi phối bởi một điều: <strong>pod thay thế mất bao lâu để khoẻ</strong> (kéo ảnh, khởi động, vượt probe sẵn sàng). Ngân sách chỉ trả lại khi pod mới khoẻ. Chương trình 04 dựng dòng thời gian của ba kịch bản với số giây <em>giả định</em> trong <code>drain-thoi-gian.yaml</code> (thử lại sau 5 giây — đúng như kubectl in; pod thay thế sẵn sàng sau 8 giây — con số tự đặt, đổi thử đi). Nó bỏ qua thời gian tắt êm của pod cũ và thứ tự xếp lịch thật:</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/04-drain-thoi-gian.mjs</code></pre>
<div class="out">== A. api 3 bản, minAvailable 2, hai pod trên w1 ==
t= 0s  đuổi 1 pod (khoẻ còn 2), pod thay thế sẽ Ready lúc t=8s
t= 0s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  đuổi 1 pod (khoẻ còn 2), pod thay thế sẽ Ready lúc t=18s
=&gt; drain xong lúc t=10s (thời gian là hàm của readiness của pod thay thế, không phải của số pod)

== B. api 3 bản, minAvailable 3 (không bao giờ đuổi được) ==
t= 0s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=15s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=20s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=25s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=30s  2 pod còn trên node, khoẻ=3, được phép đuổi=0 -&gt; 429, thử lại sau 5s
=&gt; hết giờ --timeout=30s, 2 pod vẫn còn; node vẫn đang cordon, ứng dụng vẫn đủ minAvailable

== C. như A nhưng pod thay thế không xếp được (hết CPU) ==
t= 0s  đuổi 1 pod (khoẻ còn 2), pod thay thế Pending (không xếp được)
t= 0s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t= 5s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=10s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=15s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=20s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=25s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
t=30s  1 pod còn trên node, khoẻ=2, được phép đuổi=0 -&gt; 429, thử lại sau 5s
=&gt; hết giờ --timeout=30s, 1 pod vẫn còn; node vẫn đang cordon, ứng dụng vẫn đủ minAvailable</div>
<ul>
<li><strong>Kịch bản A</strong> (đúng nhịp): pod thứ nhất đi ngay; pod thứ hai chờ đến khi bản thay của pod thứ nhất khoẻ. Drain xong lúc t=10 giây — hai lần thử đầu bị 429 là <em>bình thường</em>, không phải lỗi.</li>
<li><strong>Kịch bản B</strong> (<code>minAvailable</code> bằng số bản): không có lần thử nào qua. Lệnh có <code>--timeout=30s</code> nên dừng ở 30 giây; <strong>node vẫn đang cordon</strong>, ứng dụng vẫn nguyên. Không có <code>--timeout</code> (mặc định <code>0s</code> = chờ vô hạn, như trợ giúp ở mục 2) thì nó chờ đến khi bạn bấm Ctrl+C.</li>
<li><strong>Kịch bản C</strong>: pod thay thế không xếp được (hết CPU/bộ nhớ) nằm <code>Pending</code>, nên số pod khoẻ không tăng và ngân sách không được trả. Drain kẹt vì <em>cụm hết chỗ</em>, không phải vì PDB sai. Đây là lý do bài 3.2 nhấn "đừng drain quá nhiều node cùng lúc".</li>
</ul>
<p>Khi drain kẹt thật trên cụm, đi theo cây chẩn đoán:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có thông báo từ chối về cờ không?</div><div class="lz-nsub">Nếu drain báo thiếu <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code> hay <code>--force</code>: đó là mục 4, đọc tên pod rồi quyết định.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thông báo "sẽ thử lại" lặp đi lặp lại?</div><div class="lz-nsub">Là PDB chặn. <code>kubectl get pdb -A</code> rồi tìm dòng <code>ALLOWED DISRUPTIONS</code> bằng 0 cho đúng ứng dụng có pod trên node.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PDB cho phép lẽ ra phải &gt; 0 mà vẫn 0?</div><div class="lz-nsub">Có pod của ứng dụng đang hỏng (như <code>web2</code>), hoặc bản thay <code>Pending</code> (<code>kubectl get pods -A -o wide</code>, <code>describe pod</code> xem sự kiện <code>FailedScheduling</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sửa theo thứ tự ít rủi ro nhất</div><div class="lz-nsub">Thêm chỗ/thêm bản chạy (scale) → đổi PDB với chủ ứng dụng → chờ → <strong>cuối cùng</strong> mới nghĩ tới <code>--disable-eviction</code>.</div></div></div>
</div>
<p>Các lệnh chẩn đoán (loại 2, chạy trên cụm của bạn; <code>NODE</code> là node đang drain):</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl get pods -A -o wide --field-selector spec.nodeName=$NODE
kubectl describe pdb api-pdb
kubectl get events -A --sort-by=.lastTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pdb -A</code> có các cột <code>MIN AVAILABLE</code>, <code>MAX UNAVAILABLE</code>, <code>ALLOWED DISRUPTIONS</code> (cột nào để trống tuỳ PDB dùng <code>minAvailable</code> hay <code>maxUnavailable</code>); <code>describe pdb</code> cho thấy các con số <code>Current</code>, <code>Desired</code>, <code>Total</code> của mục 5; lệnh thứ hai liệt kê pod còn trên node (DaemonSet luôn còn); <code>get events</code> cho thấy sự kiện gần nhất (ví dụ <code>FailedScheduling</code> nếu bản thay không xếp được). <strong>Đạt khi:</strong> bạn chỉ ra được PDB nào có <code>ALLOWED DISRUPTIONS</code> bằng 0 và pod nào còn trên node.</p></div>
<div class="callout danger"><p><strong><code>--disable-eviction</code> là nút thoát hiểm, không phải cách sửa.</strong> Trợ giúp thật của kubectl: <em>"Force drain to use delete, even if eviction is supported. This will bypass checking PodDisruptionBudgets, use with caution."</em> Nó xoá pod thẳng, bỏ qua PDB — ứng dụng có thể xuống dưới mức tối thiểu đã hứa, kể cả xuống 0 bản. Chỉ dùng khi chủ ứng dụng đã đồng ý bằng văn bản (hoặc cụm thử nghiệm), và ghi lại trong phiếu thay đổi.</p></div>

<h3>7. Kiểm tra trước khi trả node về</h3>
<p><code>uncordon</code> chỉ là gỡ biển — nó không kiểm gì cả. Nếu bạn gỡ rào cho một node chưa khoẻ, scheduler sẽ lại xếp pod lên đó. Quy trình đáng thuộc: xong việc trên máy → <strong>kiểm</strong> → mới uncordon. Điều cần kiểm, và cách kubectl cho thấy:</p>
<table><thead><tr><th>Cần kiểm</th><th>Xem ở đâu</th><th>Nếu sai</th></tr></thead><tbody>
<tr><td>Node <code>Ready</code></td><td><code>kubectl get nodes</code></td><td>Kubelet chưa chạy: <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code> trên node</td></tr>
<tr><td>Không có áp lực</td><td><code>describe node</code> → Conditions: MemoryPressure, DiskPressure, PIDPressure</td><td>Đĩa đầy/thiếu RAM: xử lý trước, nếu không pod bị đuổi ngay lúc vừa về</td></tr>
<tr><td>Phiên bản kubelet hợp lệ</td><td>cột VERSION; luật ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a></td><td>Kubelet mới hơn apiserver là không được phép</td></tr>
<tr><td>Taint đúng mong đợi</td><td><code>describe node</code> → Taints</td><td>Bảo trì xong mà còn taint lạ → pod không xếp được hoặc xếp sai</td></tr>
<tr><td>Pod DaemonSet đã Ready trên node</td><td><code>kubectl get pods -A -o wide --field-selector spec.nodeName=NODE</code></td><td>CNI chưa lên thì pod mới trên node không có mạng</td></tr>
</tbody></table>
<p>Chương trình 05 là <strong>mô phỏng</strong> danh sách kiểm trên 5 node mẫu (<code>node-trang-thai.yaml</code>, apiserver 1.37.4). Nó giữ các điều kiện node thật và luật lệch phiên bản; <strong>bỏ qua</strong> kiểm đĩa, mạng thật. Ngưỡng "đạt" là quy ước của bài:</p>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/05-truoc-uncordon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — apiserver 1.37.4; quy tắc theo node conditions và version-skew-policy.

w1: ĐẠT — được uncordon
w2: CHƯA uncordon — DiskPressure=True
w3: CHƯA uncordon — node chưa Ready; pod DaemonSet Ready 0/3
w4: CHƯA uncordon — kubelet 1.38.0 MỚI hơn apiserver 1.37.4 (không được phép)
w5: CHƯA uncordon — còn taint dedicated=gpu:NoSchedule; pod DaemonSet Ready 2/3</div>
<p>Về số phiên bản: <code>1.37.4</code> là bản apiserver giả định (khớp nhánh minor mới nhất khoá này dùng), còn <code>1.38.0</code> của w4 là số <em>bịa</em> để minh hoạ "kubelet mới hơn apiserver" — không phải bản đã phát hành.</p>
<p>Chỉ w1 đạt. w2 hết đĩa, w3 chưa Ready, w4 chạy kubelet <em>mới hơn</em> apiserver (trường hợp nâng nhầm node trước khi nâng control plane), w5 còn taint của đợt bảo trì trước và agent mạng chưa lên đủ.</p>
<p><strong>Sau uncordon, pod cũ không tự quay về.</strong> Kubernetes không "cân bằng lại": node vừa trả về trống trơn, chỉ <em>pod mới</em> mới được xếp lên đó. Sau khi drain nhiều node lần lượt, các node nâng cấp đầu có thể rất nhẹ còn node cuối nặng. Muốn cân lại có công cụ riêng (ví dụ dự án Descheduler của Kubernetes SIG, không thuộc bài này) hoặc đơn giản là restart rollout của Deployment trong giờ thấp điểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên uncordon.</strong> Nâng cấp xong, mọi thứ "xanh", nhưng một node vẫn <code>SchedulingDisabled</code>. Cụm hụt dung lượng âm thầm, tới tuần sau pod <code>Pending</code> mới lộ ra. Cách tránh: đặt bước cuối của runbook là <code>kubectl get nodes</code> và đọc từng dòng; drain thất bại giữa chừng cũng để lại node đang cordon — luôn kiểm trước khi đóng phiếu.</p></div>
<p>Cách thử chắc nhất sau uncordon là tạo một workload nhiều bản rồi xem có pod nào đặt lên node vừa về (loại 2):</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl describe node $NODE
kubectl get pods -A -o wide --field-selector spec.nodeName=$NODE
kubectl uncordon $NODE
kubectl create deployment kiem-tra --image=nginx:1.27 --replicas=4
kubectl get pods -l app=kiem-tra -o wide
kubectl delete deployment kiem-tra</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>describe node</code> có <code>Ready</code> trong Conditions là <code>True</code> và ba điều kiện áp lực là <code>False</code>; lệnh liệt kê pod trên node cho thấy pod DaemonSet (CNI, kube-proxy) ở trạng thái <code>Running</code>; sau <code>uncordon</code>, ít nhất một trong bốn pod <code>kiem-tra</code> được xếp lên node vừa về (tuỳ scheduler, có thể cần thử tăng số bản). <strong>Đạt khi:</strong> node không còn <code>SchedulingDisabled</code> và nhận được pod mới. Dọn: lệnh cuối xoá Deployment thử.</p></div>

<h3>8. Chạy thử từng bước trên cụm của bạn</h3>
<p>Tệp <code>bai-tap.yaml</code> dưới đây (đọc lại bằng js-yaml ở chương trình 07 để chắc không lỗi thụt lề) gồm: Deployment <code>api</code> 3 bản có <code>emptyDir</code>, PDB <code>minAvailable: 2</code> và một pod trần <code>debug-shell</code>. Phần <code>podAffinity</code> của pod trần chỉ để nó nằm <em>cùng node</em> với một pod <code>api</code> (bài lập lịch chương 7 sẽ dạy); ảnh ghim tag, không dùng <code>latest</code>.</p>
<pre><code class="language-yaml"># Bài tập 🧪: Deployment 3 bản có emptyDir + PDB + một pod trần. Ghim tag ảnh, không dùng latest.
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels: { app: api }
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          volumeMounts:
            - { name: cache, mountPath: /var/cache/nginx }
      volumes:
        - name: cache
          emptyDir: {}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api-pdb
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: api }
---
apiVersion: v1
kind: Pod
metadata:
  name: debug-shell
spec:
  affinity:
    podAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        - labelSelector:
            matchLabels: { app: api }
          topologyKey: kubernetes.io/hostname
  containers:
    - name: sh
      image: busybox:1.36
      command: ["sleep", "3600"]</code></pre>
<pre><code class="language-bash">node chay/cka-3-3-drain-cordon/07-bai-tap-doc-lai.mjs</code></pre>
<div class="out">Deployment/api (apps/v1)
PodDisruptionBudget/api-pdb (policy/v1)
Pod/debug-shell (v1)

Deployment api: 3 bản, có emptyDir: true
PDB api-pdb: minAvailable=2 -&gt; khi cả 3 pod khoẻ, được phép đuổi 1 pod cùng lúc
Dự đoán khi drain một node có 1 pod api + debug-shell: cần --delete-emptydir-data (api có emptyDir) và --force (debug-shell không controller); debug-shell sẽ MẤT.</div>
<p><strong>Bước 1 — dựng và rào node.</strong> Lưu thành <code>bai-tap.yaml</code>, chạy trên cụm kind của bài 0.1 (1 control plane + 2 worker):</p>
<pre><code class="language-bash">kubectl apply -f bai-tap.yaml
kubectl get pods -o wide
NODE=$(kubectl get pod debug-shell -o jsonpath='{.spec.nodeName}')
echo $NODE
kubectl cordon $NODE
kubectl create deployment moi --image=nginx:1.27 --replicas=3
kubectl get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba pod <code>api-…</code> <code>Running</code> (hậu tố tên là ngẫu nhiên, mỗi người một khác), <code>debug-shell</code> <code>Running</code> cùng node với một pod api; sau <code>cordon</code>, cả ba pod <code>moi-…</code> xếp lên node <em>khác</em> với <code>$NODE</code> (cột NODE của <code>-o wide</code>). <strong>Đạt khi:</strong> không pod <code>moi-…</code> nào nằm trên <code>$NODE</code>, còn pod cũ trên <code>$NODE</code> vẫn <code>Running</code>.</p></div>
<p><strong>Bước 1b — xem trước drain sẽ đụng pod nào (không đổi gì).</strong> Trợ giúp thật ở mục 2 có hai cờ dành cho việc này: <code>--dry-run=server</code> cho apiserver xử lý yêu cầu nhưng <em>không lưu</em> (nên node không bị cordon thật và không pod nào bị đuổi), và <code>--pod-selector</code> giới hạn drain vào các pod khớp nhãn. Chạy đúng sau bước 1, khi workload đã có:</p>
<pre><code class="language-bash"># xem trước, KHÔNG đổi gì trên cụm
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force --dry-run=server
kubectl get nodes
# chỉ nhắm pod có nhãn app=api (pod khác trên node giữ nguyên)
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --pod-selector=app=api --dry-run=server</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in danh sách pod sẽ bị đuổi, mỗi dòng ghi là chạy thử phía máy chủ (server dry run), và <code>get nodes</code> ngay sau đó <em>không</em> thêm <code>SchedulingDisabled</code> nào mới (ở bước 1 node đã cordon sẵn nên vẫn như cũ). Lệnh thứ hai chỉ nhắc các pod <code>app=api</code>; <code>debug-shell</code> không có trong danh sách. Chữ chính xác của kubectl có thể khác bài. <strong>Hai giới hạn:</strong> xem trước là <em>danh sách pod</em>, không phải bảo đảm drain thật sẽ trôi — PDB và thời gian pod thay thế khoẻ vẫn quyết định lúc chạy thật (mục 5, 6); và với <code>--pod-selector</code>, các pod không khớp nhãn ở nguyên trên node, nên node <strong>chưa trống</strong> sau lần drain đó (node vẫn bị cordon). <strong>Đạt khi:</strong> bạn kể được pod nào sẽ đi và pod nào ở lại mà chưa đuổi pod nào.</p></div>
<p><strong>Bước 2 — drain thiếu cờ, đọc lý do.</strong> Chạy từng lệnh một và <em>đọc thông báo</em> trước khi gõ lệnh sau:</p>
<pre><code class="language-bash">kubectl drain $NODE
kubectl drain $NODE --ignore-daemonsets
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cả ba lệnh dừng với lỗi nói rõ lý do và <strong>chưa đuổi pod nào</strong>: lệnh 1 nhắc DaemonSet (agent mạng của kind, kube-proxy) và các pod dùng emptyDir và pod không controller; lệnh 2 hết lời nhắc DaemonSet; lệnh 3 còn lại pod <code>debug-shell</code> không controller — đúng thứ tự thêm cờ như chương trình 02 (chữ chính xác của kubectl có thể khác bài). <code>get nodes</code> lúc này vẫn cho node <code>SchedulingDisabled</code>. <strong>Đạt khi:</strong> bạn nói đúng cờ nào cần thêm cho từng lỗi.</p></div>
<p><strong>Bước 3 — PDB chặn, rồi drain thật và trả node.</strong> Hạ ngân sách thành "không được mất pod nào", thử drain có giới hạn thời gian, trả ngân sách về 2, drain thật, kiểm, uncordon:</p>
<pre><code class="language-bash">kubectl patch pdb api-pdb --type merge -p '{"spec":{"minAvailable":3}}'
kubectl get pdb api-pdb
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force --timeout=30s
kubectl patch pdb api-pdb --type merge -p '{"spec":{"minAvailable":2}}'
kubectl drain $NODE --ignore-daemonsets --delete-emptydir-data --force
kubectl get pods -o wide
kubectl get pod debug-shell
kubectl uncordon $NODE
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi sửa <code>minAvailable</code> thành 3, <code>get pdb</code> cho <code>ALLOWED DISRUPTIONS</code> bằng 0 (khi cả ba pod api khoẻ). Lệnh drain có <code>--timeout=30s</code> in thông báo không thể đuổi pod api vì vi phạm ngân sách gián đoạn, thử lại nhiều lần rồi dừng với lỗi hết thời gian sau khoảng 30 giây; các pod không bị PDB chặn (như <code>debug-shell</code>) có thể đã bị đuổi ngay trong lần thử này. Sau khi sửa lại <code>minAvailable: 2</code>, drain thứ hai in <code>evicting pod …</code> và <code>node/… drained</code>; <code>get pods -o wide</code> không còn pod <code>api-…</code> trên <code>$NODE</code> (bản thay đã sang node kia); <code>get pod debug-shell</code> báo <code>NotFound</code>. Sau <code>uncordon</code>, <code>get nodes</code> không còn <code>SchedulingDisabled</code>. <strong>Đạt khi:</strong> bạn thấy drain dừng vì <code>--timeout</code> chứ không treo, giải thích được vì sao <code>debug-shell</code> không quay lại còn pod <code>api</code> thì có, và <code>get nodes</code> cuối cùng sạch. Dọn: <code>kubectl delete deployment moi api</code> và <code>kubectl delete pdb api-pdb</code>.</p></div>

<h3>9. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Tác vụ A — 6 phút.</strong> Node <code>worker-2</code> cần khởi động lại. (1) Đưa mọi pod ứng dụng ra khỏi nó; pod DaemonSet để nguyên; chấp nhận mất dữ liệu emptyDir; không xoá PDB nào; (2) sau khi "bảo trì xong", cho node nhận pod trở lại; (3) lưu đầu ra <code>kubectl get nodes</code> vào <code>/tmp/nodes.txt</code>.</p></div>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain worker-2 --ignore-daemonsets --delete-emptydir-data
kubectl get pods -A -o wide --field-selector spec.nodeName=worker-2
kubectl uncordon worker-2
kubectl get nodes &gt; /tmp/nodes.txt</code></pre>
<p>Giải thích từng dòng: <code>get pdb -A</code> để biết trước chỗ nào sẽ chặn; <code>drain</code> với hai cờ (đề cho phép mất emptyDir, nhưng <em>không</em> cho phép mất pod trần — nên không thêm <code>--force</code>; nếu drain từ chối vì pod trần thì đó là tín hiệu để dừng và hỏi, không phải để <code>--force</code>); dòng thứ ba kiểm không còn pod ứng dụng; <code>uncordon</code>; ghi tệp.</p>
<div class="callout ok"><p><strong>Tác vụ B — 8 phút.</strong> Drain <code>worker-1</code> đang đứng mãi. Tìm PDB nào chặn, làm drain hoàn tất <strong>mà không xoá PDB và không dùng <code>--disable-eviction</code></strong>, rồi trả node.</p></div>
<pre><code class="language-bash">kubectl get pdb -A
kubectl cordon worker-1
kubectl scale deployment api --replicas=4
kubectl get pdb api-pdb
kubectl drain worker-1 --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl uncordon worker-1</code></pre>
<p>Thứ tự có chủ ý: <strong>cordon <code>worker-1</code> trước, rồi mới <code>scale</code></strong>. Drain đang kẹt đã cordon node sẵn, nhưng nếu bạn bắt đầu từ trạng thái chưa chắc (drain đã bị dừng, người khác đã uncordon), bản thứ tư có thể được xếp đúng lên <code>worker-1</code> — pod mới đó nằm trên node cần rút, không giúp gì cho drain, còn lại phải đuổi thêm một pod. <code>cordon</code> chạy lại trên node đã cordon là vô hại (idempotent), nên cứ gõ. Sau khi cordon, bản thứ tư buộc phải sang node khác.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pdb -A</code> có dòng <code>ALLOWED DISRUPTIONS</code> bằng 0 (với <code>api-pdb</code> <code>minAvailable: 3</code>, 3 bản). Sau <code>cordon</code> và <code>scale</code> lên 4 bản và khi pod thứ tư đã <code>Ready</code>, <code>get pdb api-pdb</code> cho <code>ALLOWED DISRUPTIONS</code> bằng 1 và drain tiếp tục. <strong>Đạt khi:</strong> drain trả <code>drained</code> trong thời gian <code>--timeout=120s</code>. Lưu ý: lệnh <code>scale</code> chỉ hợp lệ nếu cụm đủ chỗ cho bản thứ tư (mục 6, kịch bản C).</p></div>

<h3>10. Nếu… thì sao: các tình huống hay gặp</h3>
<ul>
<li><strong>Nếu drain bị Ctrl+C giữa chừng?</strong> Node vẫn cordon; các pod đã bị đuổi thì đã đi; pod chưa đuổi còn nguyên. Chạy lại drain được (nó bắt đầu lại từ bước liệt kê). Hoặc <code>uncordon</code> để huỷ.</li>
<li><strong>Nếu pod có tắt êm rất lâu?</strong> Drain chờ hết thời gian ân hạn của pod (<code>terminationGracePeriodSeconds</code>, mặc định 30 giây theo tài liệu Pod). Cờ <code>--grace-period</code> (xem output mục 2) ghi đè cho mọi pod — hạ thấp nghĩa là cho phép bị kill sớm, đánh đổi bằng nguy cơ mất việc dở dang.</li>
<li><strong>Nếu bạn drain control plane?</strong> Làm được (bài 3.2 làm đúng việc đó). Control plane thường có taint nên ít pod ứng dụng, nhưng một số pod hệ thống (ví dụ CoreDNS) có thể đang ở đó và bị đuổi sang node khác. Trên cụm nhiều control plane, drain từng cái một.</li>
<li><strong>Nếu node chết hẳn, không drain được?</strong> Drain là thao tác <em>tự nguyện</em> và cần node còn trả lời. Node chết thì cụm tự xử theo cơ chế riêng (pod trên node mất liên lạc bị đánh dấu và thay sau một thời gian chờ) — chuyện của bài gỡ lỗi node NotReady ở chương 10.</li>
</ul>
<p><strong>Kịch bản dựng sẵn (không phải sự cố có tên):</strong> 2 giờ sáng, bạn nâng kubelet theo kế hoạch, drain node đầu đứng 40 phút vì một PDB <code>minAvailable</code> bằng số bản của dịch vụ báo cáo. Kế hoạch cho cả đêm đã trượt, người ta muốn "xoá PDB đi cho xong". Đó là lý do mục 5 đặt PDB là <em>hợp đồng</em>: sửa nó ban ngày với chủ ứng dụng, chứ không phải sửa lúc nửa đêm bằng quyền cluster-admin.</p>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng bận tâm</h3>
<p>cuongthai.com chạy trên <strong>một VPS</strong> với Docker Compose: không có node thứ hai để "mời khách sang". Khi cần bảo trì, ví dụ khởi động lại VPS hay tráo container bằng <code>deploy-nha.sh</code>, mọi thứ trên máy đó dừng một lúc — đó là cái giá của một máy. Sự cố thật ghi lại ngày 18/08/2026 cho thấy mặt còn lại: bản backend dựng nhầm khiến API chết 502 khoảng bảy phút — vì chỉ có <em>một bản</em> đang chạy, không còn bản cũ khoẻ để đỡ. Trên cụm, ý "giữ bản cũ khoẻ tới khi bản mới khoẻ" được làm bằng cập nhật dần với probe sẵn sàng, còn PDB phủ lên phía <em>bảo trì node</em>: cùng một nguyên tắc "đừng tắt bản khoẻ cuối cùng", được thực thi ở hai chỗ khác nhau.</p>
<p><strong>Khi nào đáng dùng drain + PDB?</strong> Khi bạn có từ hai node trở lên <em>và</em> ứng dụng chạy từ hai bản trở lên <em>và</em> có probe sẵn sàng đúng. Thiếu một trong ba thì drain chỉ là "tắt máy có thủ tục". Với một VPS và Compose, đủ rồi: chọn giờ thấp điểm, báo trước, và chấp nhận một khoảng ngừng ngắn có kế hoạch.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bảo trì node là việc có phiếu thay đổi (change request):</strong> ghi node nào, cửa sổ giờ nào, ai trực, cách lùi. Cụm tự host của ngân hàng hay khách hàng doanh nghiệp thường có lịch bảo trì cố định.</li>
<li><strong>Kiểm toàn cụm trước đêm bảo trì:</strong> <code>kubectl get pdb -A</code> tìm <code>ALLOWED DISRUPTIONS</code> bằng 0 và báo đội ứng dụng sửa <em>trước</em> ngày làm, chứ không đợi lúc drain kẹt.</li>
<li><strong>Xem trước khi drain thật:</strong> chạy <code>kubectl drain NODE --ignore-daemonsets --delete-emptydir-data --dry-run=server</code> để lấy danh sách pod sẽ bị đụng và dán vào phiếu thay đổi; dùng <code>--pod-selector</code> khi chỉ muốn rút từng nhóm ứng dụng (ví dụ cho một đội xong việc trước). Đó là danh sách dự kiến, không thay cho bước <code>get pdb -A</code>.</li>
<li><strong>Quy ước nền tảng (platform):</strong> ứng dụng quan trọng phải từ hai bản trở lên và có PDB; nhiều nơi ép bằng chính sách admission (bài chương 11) thay vì dặn miệng.</li>
<li><strong>Drain từng node, kiểm rồi mới sang node tiếp;</strong> không drain đồng loạt (bài 3.2). Mỗi node: drain → bảo trì → kiểm (mục 7) → uncordon → chờ cụm ổn.</li>
<li><strong>Tự động hoá khởi động lại:</strong> công cụ như kured điều phối "cordon, drain, reboot, uncordon" từng node — chủ đề bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4</a>. Các công cụ quản lý node tự động khác thường dựa trên cùng eviction API nên cũng chịu ràng buộc PDB — đọc tài liệu từng công cụ.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng khi nâng cấp node pool, node bị drain — PDB do <em>đội bạn</em> đặt vẫn có thể làm việc nâng cấp chậm hoặc kẹt. Đội vẫn phải đọc <code>get pdb -A</code>; chi tiết thời gian chờ nằm ở tài liệu nhà cung cấp.</li>
<li><strong>Intern DevOps tuần đầu thường được:</strong> xem một lần drain trên cụm staging theo runbook, chạy các lệnh <em>chỉ đọc</em> (<code>get pdb -A</code>, <code>get nodes</code>, <code>describe node</code>), và viết lại runbook bằng lời của mình. Tự drain node production sẽ cần phiếu và người kèm.</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "cordon khác drain thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> cordon chỉ đánh dấu node không nhận pod mới, pod đang chạy không bị đụng. Drain làm cordon rồi đuổi các pod còn lại bằng eviction, tôn trọng PodDisruptionBudget, chờ tắt êm. Uncordon gỡ dấu.</li>
<li><em>Đào sâu:</em> "Drain xong, có pod nào còn trên node không?" — Có: pod DaemonSet (với <code>--ignore-daemonsets</code>) và static pod.</li>
<li><em>Lỗi hay gặp:</em> nói "drain là xoá node" hoặc "cordon đuổi pod". Cả hai sai.</li>
</ul>
<p><strong>Câu 2 (intern/fresher → 1 năm): "Drain báo lỗi vì DaemonSet, emptyDir, pod không controller — xử lý ra sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> mỗi lỗi ứng với một cờ: <code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>. Nhưng tôi đọc tên pod trước khi thêm cờ.</li>
<li><em>Đào sâu:</em> "<code>--force</code> nguy hiểm ở đâu?" — pod không controller bị xoá sẽ không bao giờ được tạo lại.</li>
<li><em>Lỗi hay gặp:</em> thêm cả ba cờ ngay từ đầu cho tiện, không đọc thông báo.</li>
</ul>
<p><strong>Câu 3 (1–2 năm): "Drain đứng im hàng chục phút, bạn làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> thường là PodDisruptionBudget. <code>kubectl get pdb -A</code> tìm <code>ALLOWED DISRUPTIONS</code> bằng 0; kiểm pod của ứng dụng đó có đang hỏng hoặc bản thay có <code>Pending</code> vì hết chỗ không. Sửa bằng thêm bản/thêm chỗ hoặc bàn với chủ ứng dụng đổi PDB. <code>--disable-eviction</code> là biện pháp cuối.</li>
<li><em>Đào sâu:</em> "Vì sao <code>maxUnavailable: 1</code> vẫn có thể chặn?" — một pod đang hỏng đã dùng hết ngân sách.</li>
<li><em>Lỗi hay gặp:</em> xoá PDB hoặc <code>--disable-eviction</code> ngay mà không hỏi chủ ứng dụng.</li>
</ul>
<p><strong>Câu 4 (3+ năm): "Thiết kế quy trình bảo trì 50 node mà dịch vụ không gián đoạn."</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> chính sách mọi dịch vụ ≥ 2 bản + PDB + probe đúng; kiểm toàn cụm PDB trước; dư dung lượng đủ cho số node drain cùng lúc; drain theo lô nhỏ với kiểm sau mỗi node (mục 7); tự động bằng công cụ điều phối; cảnh báo khi drain vượt ngưỡng thời gian; runbook có lối thoát hiểm được ghi lại.</li>
<li><em>Đào sâu:</em> "Dịch vụ một bản không thể có ≥ 2 bản thì sao?" — thoả thuận cửa sổ ngừng, hoặc ép nó chạy nơi khác khỏi đợt bảo trì (chuyện chọn node, bài chương 7).</li>
<li><em>Lỗi hay gặp:</em> chỉ nói "cứ drain từng node" mà không nhắc PDB, dung lượng, readiness của bản thay.</li>
</ul>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài trước, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2 — nâng cấp bằng kubeadm</a>, dùng drain trong nhịp nâng cấp; bài sau, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">3.4 — thêm, thay, gỡ node</a>, dùng drain trước khi gỡ node.</li>
<li>Luật lệch phiên bản dùng ở mục 7: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a>.</li>
<li>Taint, toleration và affinity (vì sao DaemonSet "chịu" được cordon, vì sao pod thay thế chọn node nào): bài lập lịch ở chương 7 của khoá này.</li>
<li>PDB và tắt êm từ phía người viết ứng dụng: bài 6.4 khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn) — sẽ học kỹ ở đó.</li>
<li>Đọc log kubelet khi node không lên lại sau bảo trì: <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3 — journalctl</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại sáu chương trình trong <code>chay/cka-3-3-drain-cordon/</code> (<code>node 02-…</code> đến <code>06-…</code>); mở <code>node-w1.yaml</code>, thêm một pod <code>owner: Job</code> có <code>emptyDir: true</code> rồi chạy lại 02 — dự đoán trước pod đó sẽ nằm ở danh sách "từ chối" nào.</li>
<li>Sửa <code>pdb-thu.yaml</code>: thêm ứng dụng 6 bản với <code>maxUnavailable: "25%"</code> và tự tính trước <code>desired</code>, <code>allowed</code> (phần trăm làm tròn lên) rồi chạy 03 để đối chiếu.</li>
<li>Đổi <code>replacementReadySeconds</code> trong <code>drain-thoi-gian.yaml</code> từ 8 thành 20: drain kịch bản A mất bao lâu? Giải thích bằng lời vì sao.</li>
<li>Trên cụm kind của bạn làm đủ mục 8 (ba bước).</li>
</ol>
<p><strong>Đạt khi:</strong> bạn dự đoán đúng kết quả của bước 1 và 2 trước khi chạy, và <code>kubectl get nodes</code> sau mục 8 không còn <code>SchedulingDisabled</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">cordon (rào lại)</span><span class="v">Đánh dấu node không nhận pod mới; pod đang chạy không bị đụng.</span></div>
<div class="kv"><span class="k">drain (rút khách)</span><span class="v">Cordon rồi đuổi các pod còn lại ra khỏi node bằng eviction, chờ tắt êm.</span></div>
<div class="kv"><span class="k">uncordon (gỡ rào)</span><span class="v">Cho node nhận pod mới trở lại; không kéo pod cũ về.</span></div>
<div class="kv"><span class="k">eviction (đuổi có kiểm tra)</span><span class="v">Cách đuổi pod qua API <code>pods/eviction</code>, trả 429 nếu vi phạm PDB.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget — PDB (ngân sách gián đoạn)</span><span class="v">Khai báo số pod tối thiểu phải khoẻ (<code>minAvailable</code>) hoặc tối đa được tắt (<code>maxUnavailable</code>) khi gián đoạn tự nguyện.</span></div>
<div class="kv"><span class="k">DaemonSet (mỗi node một pod)</span><span class="v">Controller chạy một pod trên mỗi node; bỏ qua dấu cordon.</span></div>
<div class="kv"><span class="k">emptyDir (thư mục trống theo pod)</span><span class="v">Thư mục tạm sống đúng bằng đời pod trên node; mất khi pod rời node.</span></div>
<div class="kv"><span class="k">mirror pod / static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy từ tệp manifest trên node; drain bỏ qua.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>cordon chỉ chặn pod mới; drain = cordon + đuổi pod qua eviction; uncordon chỉ gỡ rào và không kéo pod cũ về.</li>
<li>Drain kiểm trước, từ chối cả buổi nếu có DaemonSet, emptyDir hoặc pod không controller mà thiếu cờ; node vẫn đang cordon sau lần từ chối.</li>
<li><code>--force</code> với pod không controller là mất vĩnh viễn; <code>--delete-emptydir-data</code> là mất dữ liệu tạm có chủ ý.</li>
<li>PDB cho <code>disruptionsAllowed = currentHealthy − desiredHealthy</code>; bằng 0 thì drain chờ — do cấu hình quá chặt, một pod hỏng, hoặc bản thay không xếp được.</li>
<li><code>--disable-eviction</code> bỏ qua PDB nên chỉ là biện pháp cuối, cần chủ ứng dụng đồng ý.</li>
<li>Trước khi uncordon, kiểm Ready, áp lực, phiên bản kubelet, taint và pod DaemonSet; xong rồi đọc lại <code>get nodes</code> để chắc không quên uncordon.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node (tài liệu Kubernetes)</span><span class="lc-sub">Trang chính thức về drain, eviction và PodDisruptionBudget — đối chiếu mọi quy tắc của bài.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node-pressure Eviction</span><span class="lc-sub">Đuổi pod do kubelet khi thiếu tài nguyên — loại gián đoạn không tự nguyện mà PDB không cản được.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Taints and Tolerations</span><span class="lc-sub">Cơ chế nằm sau dấu cordon và vì sao DaemonSet vẫn chạy trên node bị rào.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục các câu chuyện sự cố Kubernetes thật; đọc để thấy bảo trì và nâng cấp hỏng ở đâu.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Adding, replacing and removing nodes; OS patching and reboots|||3.4 — Thêm, thay và gỡ node; vá hệ điều hành và khởi động lại",
      slug: "cka-3-4-them-bot-node",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình vòng đời node: kiểm trước khi join, gỡ và thay node an toàn, vá nhân và khởi động lại có điều phối kiểu kured, và danh sách kiểm sau bảo trì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Node maintenance</span>
<h2>Nodes come and go: add, replace, remove and patch the operating system without the cluster noticing</h2>
<p class="lead">A long-lived cluster has to accept new machines, say goodbye to old ones, and every month receive an operating-system kernel patch that demands a reboot. This lesson teaches those four jobs in the safe order: create a fresh join command, remove a node without leaving litter, replace a node without losing fault tolerance, and reboot the whole fleet one machine at a time (kured style) and then verify with a real checklist.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-3-4-them-bot-node/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-3-4-them-bot-node/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>: a node is a machine running the kubelet, and the control plane decides which node a pod lands on. In this course, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">lesson 2.2</a> taught the join token, the discovery hash and <code>kubeadm reset</code> (so this lesson only recalls them), and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a> opened the black box of drain/cordon/uncordon and PodDisruptionBudget. This lesson stitches those pieces into a <em>node lifecycle procedure</em> and adds what nobody has taught yet: checks before adding, a plan for removing or replacing, orchestrated OS patching, and a post-maintenance checklist.</p></div>

<h3>1. Four jobs, one picture</h3>
<p><strong>Everyday analogy.</strong> The cluster is a building and a node is one floor. The building does not stand still: sometimes you rent another floor (add a node), sometimes you hand an old floor back (remove a node), sometimes you move to a new floor before handing the old one back (replace a node), and sometimes the whole building must "switch off the power floor by floor" to repair the systems (patch and reboot). The rule of the whole lesson: <strong>touch one floor at a time, and always check that the remaining floors can carry the load before you press the button.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Add a node</span><span class="lz-d">Prepare the machine (lesson 2.1) → pre-check → <code>kubeadm join</code> with a fresh token → label → node Ready.</span></div>
<div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Patch and reboot</span><span class="lz-d">Install the patch → wait for the allowed window → cordon + drain → reboot → uncordon. One node at a time.</span></div>
<div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">Replace a node</span><span class="lz-d">Add the new machine <strong>first</strong>, wait until Ready, only then remove the old one. Capacity and fault tolerance never drop.</span></div>
<div class="lz-step"><span class="lz-k">Job 4</span><span class="lz-t">Remove a node</span><span class="lz-d">Check the plan → drain → <code>kubeadm reset</code> on the machine → <code>kubectl delete node</code> → clean what reset does not clean.</span></div>
</div>
<p>All four jobs revolve around two questions: <em>"Where do the running pods go?"</em> and <em>"After this, does the cluster still have enough room and enough majority for votes?"</em> You will see the simulation programs answer both with numbers.</p>

<h3>2. Adding a node</h3>
<h4>2.1 Check BEFORE typing kubeadm join</h4>
<p>The cheapest way to avoid 20 minutes of debugging is to check the new machine before joining. Five things commonly break a join, and you have met most of them in lessons 2.1 and 3.1:</p>
<ul>
<li><strong>Kubelet version.</strong> Per the <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">version skew policy</a>: the kubelet <strong>must not be newer</strong> than kube-apiserver, and may be <strong>at most 3 minor versions older</strong> (the minor version is the second number in 1.37.4). Installing the wrong package (for example an apt repository pointing at a newer branch) is the classic mistake.</li>
<li><strong>The node name must be unique.</strong> A new machine with the same hostname as an existing node (for example a copied VM image of w1) will collide.</li>
<li><strong>Swap really off</strong> (also in <code>/etc/fstab</code>) and <strong>matching cgroup driver</strong> between kubelet and containerd (lesson 2.1).</li>
<li><strong>Synchronised clock.</strong> Certificates have a start-of-validity time; a machine whose clock is far off may be rejected.</li>
<li><strong>A token still valid</strong> at the moment you really join (section 2.2).</li>
</ul>
<p>The program below is a <strong>simulation</strong>: it reads <code>ung-vien.yaml</code> (this lesson's assumed data: one cluster and six machines asking to join), keeps exactly the skew rule above plus the conditions of lessons 2.1/2.2, and ignores every real check (ports, firewall, a real runtime). The 300-second clock-skew threshold is <em>this lesson's assumption</em>, not a Kubernetes number. The number 1.38.0 is likewise an assumption to illustrate "kubelet newer than apiserver".</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/02-join-truoc-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/releases/version-skew-policy/ và bài 2.1/2.2.
Cụm: apiserver 1.37.4, node đang có: cp1, w1, w2, token còn 90 phút

w3  → SẴN SÀNG
w4  → CHẶN
      ✗ kubelet 1.38.0 MỚI hơn apiserver 1.37.4
w1  → CHẶN
      ✗ tên "w1" đã có trong cụm
w6  → CHẶN
      ✗ kubelet 1.33.9 cũ hơn apiserver 4 bản minor (tối đa 3)
w7  → CHẶN
      ✗ swap còn bật (kubelet mặc định từ chối chạy)
      ✗ cgroup driver lệch: kubelet=cgroupfs, containerd SystemdCgroup=true
      ! đồng hồ lệch 400s so với cụm (ngưỡng giả định 300s) — chứng chỉ có thể bị coi là chưa hiệu lực
w8  → CÓ LƯU Ý
      ! kubelet cũ hơn 1 bản minor — được phép, nhưng nên nâng cho đều
      ! dự định join sau 130 phút nhưng token chỉ còn 90 phút — tạo token mới</div>
<p>Only <code>w3</code> is clean. You can read five different kinds of blockers, one line each, instead of guessing from an unclear error message at join time.</p>

<h4>2.2 The new join command</h4>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">lesson 2.2</a>: a token is a Secret with an expiry in <code>kube-system</code>; the <code>--discovery-token-ca-cert-hash</code> lets the node trust the right cluster; when the token has expired you recreate it with <code>kubeadm token create --print-join-command</code>. Here we only recall the commands and two practical points.</p></div>
<pre><code class="language-bash">sudo kubeadm token list
sudo kubeadm token create --ttl 2h --print-join-command</code></pre>
<p>Two practical points. One: <code>--ttl 2h</code> sets the token lifetime to just the time you need (do not make it unlimited "for convenience": anyone who holds the token and can reach the API endpoint can ask to join; the CA hash only helps the <em>joining machine</em> trust the right CA — it does not protect the token, and it can even be skipped with <code>--discovery-token-unsafe-skip-ca-verification</code>. So keep <code>--ttl</code> short and never let a token leak). Two: the printed <code>join</code> command runs on the <strong>new machine</strong> as root, not on the control plane:</p>
<pre><code class="language-bash">sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>token list</code> shows the tokens with a TTL column (time left); <code>token create --print-join-command</code> prints <em>one line</em> starting with <code>kubeadm join</code> that has all three parts: endpoint, <code>--token</code> and <code>--discovery-token-ca-cert-hash sha256:…</code>. Running <code>join</code> on the new machine ends with a message like "This node has joined the cluster". <strong>Done when:</strong> after a few tens of seconds <code>kubectl get nodes</code> on the control plane has one more row for the new node; if the CNI is already running (lesson 2.3) it becomes <code>Ready</code> shortly, if not then <code>NotReady</code> is normal.</p></div>

<h4>2.3 After the join: how "bare" the new node is</h4>
<p>A new node confuses beginners in two ways. First, the <code>ROLES</code> column of a worker shows <code>&lt;none&gt;</code> — not an error, just that no <code>node-role.kubernetes.io/…</code> label exists yet. To make the column look nice you label it yourself (the kubelet cannot label itself with <code>node-role.kubernetes.io/</code> because of the cluster's NodeRestriction policy — check the node authorization documentation page if you want to read it closely). Second, system pods (CNI, kube-proxy) run as DaemonSets and appear on the new node by themselves; your application only lands there when the scheduler picks that node.</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl label node w3 node-role.kubernetes.io/worker=
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the <code>w3</code> row has STATUS <code>Ready</code>, a VERSION equal to the other workers, and after the <code>label</code> command the ROLES column shows <code>worker</code>. <strong>Done when:</strong> the VERSION column of every node shows one version (or differs exactly as the policy allows) and <code>kubectl get pods -A -o wide</code> shows the CNI and kube-proxy DaemonSet pods on <code>w3</code> all Running.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — reusing an old machine that joined before without a reset.</strong> A machine that used to be a node (or half-joined) still has <code>/etc/kubernetes</code>, <code>/var/lib/kubelet</code> or old CNI configuration; the new <code>join</code> stops at preflight or, worse, connects with stale certificates in confusing ways. A reused machine must be <code>kubeadm reset</code> and cleaned (section 3.3) <em>before</em> joining, or better, rebuilt from a clean image.</p></div>

<h4>2.4 Adding a control-plane node (not a worker)</h4>
<p>A worker needs only the join command above. A <strong>control-plane</strong> node also needs the cluster's certificate keys, which <code>join</code> does not carry. On an existing control plane upload them (encrypted) to the cluster, then join with two extra flags (full HA build: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>):</p>
<pre><code class="language-bash"># on a healthy control plane: prints a certificate key (valid 2 hours)
sudo kubeadm init phase upload-certs --upload-certs
# on the new machine, as root: the usual join plus two flags
sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt; --control-plane --certificate-key &lt;KEY&gt;</code></pre>
<div class="callout warn"><p><strong>Add control planes one at a time.</strong> With stacked etcd every new control plane also becomes an etcd member, so the member count (and the required majority) changes with each join: wait until the new node is <code>Ready</code> and etcd is healthy before adding the next. <strong>Not run in this lesson (no cluster here):</strong> the first command ends with a line like "Using certificate key:" followed by a long hex string; after the join, <code>kubectl get nodes</code> shows the new node with ROLES <code>control-plane</code>.</p></div>

<h3>3. Removing a node</h3>
<h4>3.1 The right order, and why</h4>
<p>The official kubeadm cluster-creation page (the clean-up section — <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">create-cluster-kubeadm</a>) describes removing a node in this order: <strong>drain</strong> → <strong>reset</strong> on the machine → <strong>delete node</strong>. The reasons for the order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Plan (read only, touch nothing yet)</div><div class="lz-nsub">Which pods are on that node, is there enough room, is there a bare pod or a PDB in the way (section 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl drain</code></div><div class="lz-nsub">Cordon + ask pods to leave through eviction, respecting PDBs (lesson 3.3). After this the node has no application pods.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubeadm reset</code> on that very machine</div><div class="lz-nsub">Stops the kubelet and deletes configuration and data that kubeadm created. Done before <code>delete node</code> so the kubelet is no longer running to "register itself again".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl delete node</code></div><div class="lz-nsub">Deletes the Node object from the API. From now on the scheduler and controllers no longer know it.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Clean what reset does not clean, then destroy the machine</div><div class="lz-nsub">Leftover CNI configuration, iptables/IPVS rules, kubeconfig (section 3.3). Destroy the VM / wipe the disk if it will not be reused.</div></div></div>
</div>
<p>Why <code>reset</code> before <code>delete</code>? If you delete the Node object while the kubelet on the machine is still running, the kubelet may register itself again and the node "comes back to life" in the list (I recall this behaviour from how the kubelet self-registers; check it on your own cluster in the practice step). After reset the kubelet is off, so deleting the Node is final.</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl get pods -A -o wide --field-selector spec.nodeName=w2
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data</code></pre>
<pre><code class="language-bash">ssh w2 sudo kubeadm reset -f
kubectl delete node w2
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>get pdb -A</code> lists the PDBs with an <code>ALLOWED DISRUPTIONS</code> column; <code>drain</code> prints a <code>cordoned</code> line, <code>evicting pod …</code> lines, then <code>drained</code> (if a pod is blocked by a PDB it prints a retry message instead of finishing). <code>kubeadm reset -f</code> on w2 prints <code>[reset]</code> steps and reminds you that it does <em>not</em> clean CNI configuration and iptables rules. Finally <code>get nodes</code> no longer lists w2. <strong>Done when:</strong> w2 disappears from <code>get nodes</code> and every application pod is Running on the remaining nodes.</p></div>

<h4>3.2 The removal plan: answer with numbers before you type</h4>
<p>Removing a node means <em>taking capacity away</em>. What surprises people is not a failing drain command but evicted pods with nowhere to go (<code>Pending</code>), a bare pod disappearing for good, or a PDB standing in the way all night. The next program <strong>simulates</strong> the planning step: it reads <code>ke-hoach.yaml</code> (three workers, ten pods, two PDBs — all assumed data), keeps the rules of the <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a> page (DaemonSets are ignored, pods without a controller are not recreated elsewhere, a PDB gives <code>disruptionsAllowed = healthy − minAvailable</code>) and ignores taints/affinity, node-attached disks and real timing. Placement is just "put the biggest pod first on the node with the most room", by CPU <code>requests</code>.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/03-ke-hoach-go.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/.

=== Kế hoạch "go-w3": gỡ w3 ===
Trên w3: web-c(Deployment,500m) debug-shell(none,200m) ne-w3(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w2=200m
  xếp web-c (500m) → w1
Việc phải xử lý trước:
  - DaemonSet (ne-w3) bị bỏ qua → drain phải có --ignore-daemonsets
  - pod không controller (debug-shell) sẽ MẤT HẲN nếu --force → hỏi chủ pod trước
KẾT LUẬN: GỠ ĐƯỢC SAU KHI XỬ LÝ các việc trên

=== Kế hoạch "go-w2": gỡ w2 ===
Trên w2: web-b(Deployment,500m) api-b(Deployment,1000m) db-0(StatefulSet,2200m) ne-w2(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w3=1200m
  xếp db-0 (2200m) → w1
  xếp api-b (1000m) → w3
  KHÔNG xếp được web-b (500m): Pending
Việc phải xử lý trước:
  - DaemonSet (ne-w2) bị bỏ qua → drain phải có --ignore-daemonsets
  - thiếu chỗ cho web-b → thêm node trước (thay vì gỡ)
  - PDB "api": 2 bản, minAvailable 2 ⇒ disruptionsAllowed = 0 → drain sẽ CHỜ mãi nếu không sửa PDB hoặc tăng bản
KẾT LUẬN: KHÔNG GỠ ĐƯỢC — thiếu chỗ

=== Kế hoạch "thay-w2-bang-w4": THÊM w4 TRƯỚC, rồi gỡ w2 ===
Trên w2: web-b(Deployment,500m) api-b(Deployment,1000m) db-0(StatefulSet,2200m) ne-w2(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w3=1200m w4=4000m
  xếp db-0 (2200m) → w4
  xếp api-b (1000m) → w1
  xếp web-b (500m) → w4
Việc phải xử lý trước:
  - DaemonSet (ne-w2) bị bỏ qua → drain phải có --ignore-daemonsets
  - PDB "api": 2 bản, minAvailable 2 ⇒ disruptionsAllowed = 0 → drain sẽ CHỜ mãi nếu không sửa PDB hoặc tăng bản
KẾT LUẬN: GỠ ĐƯỢC SAU KHI XỬ LÝ các việc trên</div>
<p>Read the three conclusions as three different decisions. Removing <code>w3</code>: possible, but you must decide the fate of <code>debug-shell</code> (a bare pod — no controller will recreate it). Removing <code>w2</code>: <strong>not possible</strong>, because <code>db-0</code> is so heavy that <code>web-b</code> runs out of room. Replacing <code>w2</code> with <code>w4</code>: possible, because the new machine is present <em>before</em> the old one leaves. And both plans touching w2 run into the PDB of <code>api</code>: two replicas with <code>minAvailable: 2</code> means no replica may ever be evicted — the drain will wait. The fix is to change the PDB or add replicas (with the application team's agreement), not to reach for <code>--disable-eviction</code> right away.</p>

<h4>3.3 Clean what reset does not clean</h4>
<p>According to the kubeadm documentation, <code>kubeadm reset</code> cleans what kubeadm created, but it does <strong>not</strong> clean CNI configuration in <code>/etc/cni/net.d</code>, does not clean iptables/IPVS rules, and does not remove your kubeconfig (the command's own message reminds you of these). If the machine will be reused, clean by hand — carefully, only on the machine you just reset:</p>
<pre><code class="language-bash">sudo rm -rf /etc/cni/net.d
sudo iptables -F &amp;&amp; sudo iptables -t nat -F &amp;&amp; sudo iptables -t mangle -F &amp;&amp; sudo iptables -X
rm -rf $HOME/.kube</code></pre>
<div class="callout danger"><p>The command <code>iptables -F</code> deletes <strong>all</strong> rules on the machine, not only Kubernetes rules. Run it only on a machine already removed from the cluster that has no firewall rules of its own you need to keep. If the machine uses nftables or another firewall tool, read the hints in the output of <code>kubeadm reset</code> itself and that tool's documentation (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Firewalls</a>).</p></div>

<h4>3.4 The attacker's corner: removing a node from the cluster does not revoke its identity</h4>
<p>A kubelet joins the cluster with a <strong>client certificate</strong> named <code>system:node:&lt;name&gt;</code> in the group <code>system:nodes</code>. The next program runs <strong>for real</strong> (openssl 4.1.0 on the authoring machine): it builds a small CA under <code>tmp/cka-3-4/</code>, signs a certificate of exactly that shape valid for 365 days, then verifies it against the CA — there is no Node object anywhere in the demo, and the certificate is still <code>OK</code>.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/01-chung-chi-node.mjs</code></pre>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

--- chứng chỉ client của node w2 (hạn 365 ngày, như chứng chỉ client kubeadm/kubelet) ---
subject=O=system:nodes, CN=system:node:w2
issuer=CN=kubernetes-demo-ca
notBefore=Dec 10 05:10:26 2026 GMT
notAfter=Dec 10 05:10:26 2027 GMT
X509v3 Extended Key Usage: 
    TLS Web Client Authentication

--- "gỡ node": giả sử đối tượng Node w2 đã bị kubectl delete node. Chứng chỉ còn hợp lệ với CA không? ---
w2.crt: OK

Kết luận: xoá Node khỏi API không làm chứng chỉ này mất hiệu lực — nó chỉ hết khi quá hạn. Cách chắc chắn để máy đó hết "mang danh" là
xoá sạch khoá trên đĩa (kubeadm reset + huỷ máy/đĩa) — đừng trông vào việc thu hồi chứng chỉ client (Kubernetes không có sẵn cơ chế thu hồi chứng chỉ client; cần thì kiểm lại tài liệu bảo mật).</div>
<p>This is a model, not your cluster's real certificate (the CA, the key and the validity here are set by the demo; the date and time are from one run). The security lesson: <code>kubectl delete node</code> only deletes a record in etcd; the certificate the kubelet holds is still signed by the CA and still expires on its own schedule. So the disk of a removed node must <em>not be thrown away intact</em>: <code>kubeadm reset</code> followed by wiping/overwriting the disk (or destroying the VM) is what actually protects you. It is also why a node should be a "disposable" machine whose keys are not shared elsewhere. Cluster certificates and renewal are the topic of <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a> (to be studied in depth there).</p>

<h4>3.5 Two hard cases: a dead node and a control-plane node</h4>
<ul>
<li><strong>The machine is dead and cannot run <code>reset</code>.</strong> You are left with <code>kubectl delete node</code> (and destroying the machine). When a node loses contact, the controller marks it and, per the <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taint-and-toleration</a> page, pods have a <em>default toleration of about 300 seconds</em> before being evicted from an unreachable node; deleting the Node lets the control plane clean up the abandoned pods. Pods with disks (StatefulSets) may need extra time because the volume must be released from the old node — node diagnosis is <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">lesson 10.2</a>.</li>
<li><strong>A control-plane node.</strong> With stacked etcd every control plane is an etcd member. Removing one leaves the <em>required majority</em> unchanged but reduces the <em>number of members you can still lose</em> (the failure tolerance). The last table of program 03 shows it: 3 members tolerate losing 1; going down to 2 tolerates losing <strong>0</strong>; "add first, remove after" goes through 4 members and returns to 3, always tolerating at least 1. Two cases differ:
<ul>
<li><strong>(a) The machine still runs.</strong> <code>kubeadm reset</code> on that control plane removes its etcd member itself (the <code>remove-etcd-member</code> phase), provided the cluster still has a majority. Then <code>kubectl delete node</code> as usual.</li>
<li><strong>(b) The machine is dead for good.</strong> Nobody can run <code>reset</code>, so from a <em>healthy</em> control plane you list the members, remove the dead one by its ID, and only then delete the Node:</li>
</ul></li>
</ul>
<pre><code class="language-bash"># from a healthy control plane (etcdctl on the host, or: kubectl -n kube-system exec etcd-cp1 -- etcdctl ...)
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/peer.crt --key=/etc/kubernetes/pki/etcd/peer.key &#92;
  member list -w table
# same flags, then: member remove &lt;ID&gt;   (the ID of the dead member from the list)
kubectl delete node cp3</code></pre>
<p>If a majority is already lost, <code>member remove</code> cannot work: that is a restore from snapshot (chapter 4). Replacing a control plane is its own procedure (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> builds it, chapter 4 teaches etcd): do not do it from memory.</p>

<h3>4. Replacing a node: add first, remove after</h3>
<p>There are two ways to replace a node, and you should know the difference:</p>
<table>
<thead><tr><th></th><th>Patch in place (keep the machine)</th><th>Replace with a new machine (discard the old)</th></tr></thead>
<tbody>
<tr><td>How</td><td>drain → patch → reboot → uncordon</td><td>add a new machine from a clean image → drain the old one → delete it</td></tr>
<tr><td>Capacity while working</td><td>drops by one node</td><td>does not drop (the new machine arrives first)</td></tr>
<tr><td>Configuration drift between nodes?</td><td>yes (each machine has its own history)</td><td>less, because new machines come from the same image/script</td></tr>
<tr><td>Cost</td><td>low</td><td>higher (one extra machine for a while)</td></tr>
<tr><td>Fits</td><td>a few nodes, small patches</td><td>big upgrades, suspect nodes, teams that automate machine creation</td></tr>
</tbody></table>
<p>The second way is the basis of automated systems (node pools on managed clusters, Cluster API): instead of repairing a machine, they create a new one and switch the old one off. You already saw the reason in numbers in section 3.2: the plan "remove w2" failed for lack of room while "replace w2 with w4" succeeded — the only difference is the order.</p>

<h3>5. OS patching and orchestrated reboots</h3>
<h4>5.1 What demands a reboot, and how the machine says so</h4>
<p>Patching libraries usually only needs a service restart; patching the <strong>Linux kernel</strong> requires a reboot before the new kernel is used. The system signals this with a file or a command:</p>
<ul>
<li>Debian/Ubuntu: the file <code>/var/run/reboot-required</code> appears (and <code>/var/run/reboot-required.pkgs</code> lists the packages responsible) after some patches are installed — I recall this being the mechanism of the automatic-update packages on those releases; check it on your VM.</li>
<li>RHEL family: the command <code>needs-restarting -r</code> returns a non-zero exit code when a reboot is needed (check on your machine).</li>
</ul>
<pre><code class="language-bash">ls -l /var/run/reboot-required
cat /var/run/reboot-required.pkgs
needs-restarting -r
uname -r</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and is macOS) — on your cluster you should see:</strong> on Ubuntu after a kernel patch, <code>ls</code> finds the file <code>/var/run/reboot-required</code> (if no patch needing a reboot has been installed, it says "No such file"); <code>uname -r</code> prints the kernel <em>currently running</em>, which may be older than the one just installed. <strong>Done when:</strong> you can explain why <code>uname -r</code> is the thing to compare before and after the reboot.</p></div>
<p>What matters for the cluster administrator: <strong>do not let a patch reboot a node by itself at peak hours.</strong> Rebooting a node without a drain means every pod on it dies at once; the control plane notices only after a period of silence (the controller's default is some tens of seconds, then a default toleration of about 300 seconds before eviction — I recall these numbers from the kube-controller-manager and taint-and-toleration documentation, this lesson did not measure them; check the pages before relying on them). During that time users see errors. Lesson 2.1 already said it: turn off automatic updates on nodes and use a maintenance window instead.</p>

<h4>5.2 kured: reboot node by node, with rules</h4>
<p>When a cluster has dozens of nodes, doing "drain, reboot, uncordon" by hand on each one is a late-night job that is easy to get wrong. <strong>kured</strong> (KUbernetes REboot Daemon, an open-source project of the kubereboot organisation) is a DaemonSet that does exactly that. Per kured's public description (this lesson did NOT re-read the page while writing; compare with the kured documentation before real use):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Detect</span><span class="lz-d">One kured pod per node watches the signal file (by default <code>/var/run/reboot-required</code>; the file or the check command can be changed).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask for the shared lock</span><span class="lz-d">The whole cluster uses one lock: only the node holding it may reboot. That is how "one node at a time" is guaranteed.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check the rules</span><span class="lz-d">Is it inside the allowed days/hours? Is any alert (asked from Prometheus) firing strongly enough to block?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Cordon + drain</span><span class="lz-d">Uses the same eviction mechanism as lesson 3.3, so PDBs still apply.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Reboot, uncordon, release the lock</span><span class="lz-d">The node comes back, is uncordoned, releases the lock; the next node takes its turn.</span></div>
</div>
<p>The program below is <strong>this lesson's own simulation</strong>, not kured's code: it reads <code>dan-node.yaml</code> (four nodes that all need a reboot, a 02:00–03:00 window, an assumed <code>EtcdMemberUnhealthy</code> alert firing from 02:15 to 02:45, drain/reboot times given as numbers) and runs on a <em>simulated clock</em>, not real time. It keeps three rules: one shared lock, the time window, blocking by alerts (blocking only the <em>start</em> of a new node; a node already working is not interrupted). It ignores the network, the real way the lock is acquired and how kured chooses the node; here it picks in file order so the run is repeatable.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/04-reboot-dieu-phoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải mã của kured) — mô hình theo mô tả công khai của kured.
Khung giờ 02:00–03:00, kiểm mỗi 10 phút, một node mỗi lúc. Cảnh báo chặn: EtcdMemberUnhealthy 02:15–02:45

01:50  chờ: ngoài khung giờ (02:00–03:00)
02:00  cp1: giành khoá → cordon + drain (3 phút) → reboot (4 phút)
02:07  cp1: Ready, uncordon, trả khoá
02:10  w1: giành khoá → cordon + drain (2 phút) → reboot (3 phút)
02:15  w1: Ready, uncordon, trả khoá
02:20  chờ: bị chặn bởi cảnh báo EtcdMemberUnhealthy
02:50  w2: giành khoá → cordon + drain (9 phút) → reboot (3 phút)
03:02  w2: Ready, uncordon, trả khoá
03:10  chờ: ngoài khung giờ (02:00–03:00)

Kết quả: cp1=xong  w1=xong  w2=xong  w3=cần-reboot
Số node cùng "đang làm" nhiều nhất: 1</div>
<p>Three things worth noticing: (1) <strong>at no moment are two nodes "working" together</strong> (last line); (2) the blocking alert from 02:15 makes <code>w2</code> wait until 02:50; (3) w3 was <strong>not done</strong> because the window had closed — it waits for tomorrow night, and that is a <em>good</em> result, not an error: better to patch one night late than to reboot outside the allowed window.</p>
<p>One more thing: in the output <code>cp1</code> grabs the lock and reboots at 02:00. The demo cluster (lessons 2.2/2.5) has a <strong>single control plane</strong>, so rebooting <code>cp1</code> means the API is down for a few minutes. In real life <code>cp1</code> would be excluded from the automation (lesson 5.3), or the cluster would have at least 3 control planes so the others keep serving.</p>
<p>To install kured on your cluster (type 2, <strong>only on lab VMs</strong> because the last command really makes a machine reboot; a kind cluster cannot be used because kind nodes are containers with no kernel of their own to reboot). The chart repository address and the pod label name are from memory of the kured documentation — check kured's installation page if a command errors:</p>
<pre><code class="language-bash">helm repo add kubereboot https://kubereboot.github.io/charts
helm repo update
helm install kured kubereboot/kured --namespace kube-system
kubectl -n kube-system get daemonset kured
kubectl -n kube-system get pods -l app.kubernetes.io/name=kured -o wide
ssh w3 sudo touch /var/run/reboot-required
kubectl get nodes -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>get daemonset kured</code> shows a pod count equal to the number of nodes the DaemonSet is allowed on (whether it runs on control planes depends on taints and chart configuration — read <code>helm show values kubereboot/kured</code>); after creating the file <code>/var/run/reboot-required</code> on w3, <code>get nodes -w</code> shows w3 carrying <code>SchedulingDisabled</code> during the drain, going <code>NotReady</code> for a while during the reboot, then back to <code>Ready</code> without <code>SchedulingDisabled</code>. kured's default check interval is fairly long, so you may need to wait or tune the interval when testing. <strong>Done when:</strong> w3 reboots exactly once, <code>uname -r</code> on w3 is as expected, and no second node was cordoned meanwhile.</p></div>

<h4>5.3 What kured does not know, and why it can be a dangerous black box</h4>
<ul>
<li><strong>It does not know etcd.</strong> Control-plane static pods (etcd, apiserver) are not evicted by drain. Rebooting a control plane means one etcd member leaves. If another member is weak, the cluster loses its majority. What can stop this is an <em>alert from monitoring</em> that you wire in (like the assumed alert in the demo) — wire etcd/apiserver health alerts into the blocking rule, or take control planes out of the automation and do them by hand with someone on call.</li>
<li><strong>It does not know whether a patch breaks the network.</strong> According to an entry on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, on 08 March 2023 Datadog had an incident involving a systemd patch and routes managed by Cilium (read the source page for details; this lesson adds no commentary). Lesson: an OS patch is a <em>change</em> like a software upgrade — roll it in waves, try a few nodes first (a canary — the "bird in the mine") and only then widen; kured's shared lock gives you "one node at a time" but not "try a small group first and stop if it breaks" unless you write that rule yourself.</li>
<li><strong>PDBs remain the main fence.</strong> If an application has one replica and no PDB, kured performs the drain just as you would by hand: that application will be interrupted for a while (lesson 3.3).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling automatic reboots before PDBs and blocking alerts exist.</strong> kured does what it is told, so if everything is "green" but your application has one replica, every night's kernel patch interrupts the application once. The right order: (1) check <code>get pdb -A</code> and the replica count of important applications, (2) wire in blocking alerts, (3) try it on a staging cluster, (4) only then enable it in production, at first for workers only.</p></div>

<h3>6. The post-maintenance checklist</h3>
<p>Maintenance is not finished when the last command finishes; it is finished when <strong>the cluster is as healthy as before and you can prove it</strong>. The table below is a checklist to print and paste into your procedure. The "lesson" column points to where each item was taught.</p>
<table>
<thead><tr><th>Check what</th><th>Suggested command</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>Node Ready, no more SchedulingDisabled</td><td><code>kubectl get nodes</code></td><td>3.3</td></tr>
<tr><td>Kubelet version as intended and uniform</td><td><code>kubectl get nodes -o wide</code> (VERSION)</td><td>3.1, 3.2</td></tr>
<tr><td>The new kernel is really running</td><td><code>uname -r</code> on the node</td><td>this lesson</td></tr>
<tr><td>kubelet and containerd start by themselves</td><td><code>systemctl is-active kubelet containerd</code></td><td>1.5</td></tr>
<tr><td>Swap did not come back; modules and sysctl are still there</td><td><code>swapon --show</code>, <code>lsmod</code>, <code>sysctl</code></td><td>2.1</td></tr>
<tr><td>CNI and kube-proxy pods on the node are Running</td><td><code>kubectl -n kube-system get pods -o wide</code></td><td>2.3</td></tr>
<tr><td>PDBs allow disruptions again</td><td><code>kubectl get pdb -A</code></td><td>3.3</td></tr>
<tr><td>Control plane: apiserver and etcd healthy</td><td><code>kubectl get --raw="/readyz?verbose"</code></td><td>1.2, 1.3</td></tr>
<tr><td>Certificates still have a long validity (run on a control plane — workers do not hold the apiserver/etcd certificates)</td><td><code>sudo kubeadm certs check-expiration</code></td><td>5.2</td></tr>
</tbody></table>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl -n kube-system get pods -o wide
kubectl get pdb -A
kubectl get --raw="/readyz?verbose"
ssh w2 swapon --show
ssh w2 uname -r
ssh w2 systemctl is-active kubelet containerd
# run on a control plane only (not on a worker)
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> every node <code>Ready</code> with the same VERSION; pods in <code>kube-system</code> all <code>Running</code> (including the CNI/kube-proxy pods of the node you just worked on); <code>get --raw="/readyz?verbose"</code> prints a list of checks, each line ending in <code>ok</code>, with a last line <code>readyz check passed</code>; <code>swapon --show</code> prints nothing; <code>systemctl is-active</code> prints <code>active</code> twice; <code>check-expiration</code> (on a control plane) prints a certificate table with a time-remaining column. <strong>Done when:</strong> you can tick every row of the table above and write the results into the maintenance ticket.</p></div>
<p>To see what "finding the mistake" looks like, the next program <strong>simulates</strong> the reading step: it reads <code>sau-reboot.yaml</code> (assumed state of four nodes after maintenance), applies exactly the checklist above and prints what needs handling along with the check command. It does not check a real machine.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/05-sau-reboot.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc sau-reboot.yaml (dữ liệu giả định), áp danh sách kiểm của bài 2.1, 3.2, 3.3.

cp1  SẠCH
w1   SẠCH
w2   CẦN XỬ LÝ
   ✗ w2 chưa Ready
     → kubectl describe node w2 ; ssh w2 journalctl -u kubelet -n 50
   ✗ swap còn dòng trong /etc/fstab ⇒ swap bật lại sau reboot, kubelet từ chối chạy
     → sửa /etc/fstab, swapoff -a, restart kubelet (bài 2.1)
   ✗ pod CNI trên node chưa Ready
     → kubectl -n kube-system get pods -o wide | grep w2
   ✗ node còn cordon (SchedulingDisabled)
     → kubectl uncordon w2 — SAU khi các mục khác đã sạch
w3   CẦN XỬ LÝ
   ✗ module/sysctl mạng chưa bền (br_netfilter / ip_forward) ⇒ mất ở lần khởi động lại
     → ghi /etc/modules-load.d và /etc/sysctl.d (bài 2.1)
   ✗ node còn cordon (SchedulingDisabled)
     → kubectl uncordon w3 — SAU khi các mục khác đã sạch
   ✗ nhân 6.8.0-55 khác mục tiêu 6.8.0-60 (bản vá chưa có hiệu lực?)
     → ssh w3 uname -r ; kiểm xem đã reboot thật chưa

Tổng số điểm cần xử lý: 7</div>
<p>Look at <code>w2</code>: one root cause (swap came back through fstab) drags in three symptoms — not Ready, the CNI pod not up, and the node still cordoned. Fix the <em>root</em> first, then uncordon; uncordoning early only pushes pods onto a broken node. And <code>w3</code> shows something subtler: the kernel is still the old one so the patch has no effect yet, and a non-persistent <code>ip_forward</code> will catch you at the real reboot.</p>
<p>To make sure every data file of the lesson has no indentation errors, the last program reads them all back with js-yaml:</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/06-doc-lai.mjs</code></pre>
<div class="out">dan-node.yaml      OK  khoá: policy, nodes[4], startAt, stopAt
ke-hoach.yaml      OK  khoá: nodes, pods[10], pdbs[2], plans[3], etcd
sau-reboot.yaml    OK  khoá: target, nodes[4]
ung-vien.yaml      OK  khoá: cluster, candidates[6]</div>

<h3>7. Step-by-step run on your three VMs</h3>
<p>You need the three-machine kubeadm cluster built in chapter 2 (or <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> for the VMs). The first two jobs need a fourth machine (or reuse w2 after removing it). Every command is type 2 — there is no fake output.</p>
<ol>
<li><strong>Pre-check.</strong> On the machine you are about to add: <code>uname -r</code>, <code>swapon --show</code>, <code>systemctl is-active containerd</code>, <code>kubelet --version</code>; compare with <code>kubectl version</code> on the control plane. Write it down as a table like the output of program 02.</li>
<li><strong>Add.</strong> Create the new join command (section 2.2), run it on the new machine, label the role, check the VERSION column.</li>
<li><strong>Try "dying".</strong> Before removing, create a bare pod: <code>kubectl run lone --image=busybox:1.36 --restart=Never -- sleep 3600</code>. After draining the node that holds it (without <code>--force</code>), watch the drain refuse and record the message.</li>
<li><strong>Remove.</strong> Follow section 3.1: drain → reset → delete → clean. Then run <code>kubectl get nodes</code> a few times over a minute to see whether the node "comes back to life".</li>
<li><strong>Patch and reboot one node by hand</strong> in order: drain → <code>sudo reboot</code> → wait for Ready → check with the section 6 table → uncordon.</li>
<li><strong>(Optional) kured</strong> as in section 5.2, on lab VMs only.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> step 3: the drain prints an error saying some pods are not managed by a controller and lists <code>lone</code> (it refuses, the node stays cordoned); step 4: after <code>reset</code> + <code>delete node</code>, <code>get nodes</code> no longer shows that node and it does not reappear; step 5: the node goes through <code>NotReady</code> and then <code>Ready</code>. <strong>Done when:</strong> you have a file recording the commands you typed in exact order with start/end times.</p></div>

<h3>8. Exam-style tasks (practice tasks written for this lesson — not real exam questions)</h3>
<p><strong>Task A (suggested 6 minutes).</strong> The cluster has control plane <code>cp1</code> and workers <code>w1</code>, <code>w2</code>. Machine <code>w3</code> already has kubeadm/kubelet/containerd of the same version. Bring <code>w3</code> into the cluster using a token that expires in 2 hours, give it the worker role label, and prove it is Ready. <em>Solution:</em></p>
<pre><code class="language-bash">sudo kubeadm token create --ttl 2h --print-join-command
sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt;
kubectl get nodes
kubectl label node w3 node-role.kubernetes.io/worker=</code></pre>
<p>Note: line 1 runs on <code>cp1</code>, line 2 runs on <code>w3</code> as root with the real values printed by line 1; lines 3–4 run on <code>cp1</code>. Check: the STATUS column of w3 is <code>Ready</code> and the ROLES column has <code>worker</code>.</p>
<p><strong>Task B (suggested 8 minutes).</strong> Remove <code>w2</code> from the cluster so that application pods are not lost (except DaemonSets) and the machine is no longer a node. <em>Solution:</em></p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
ssh w2 sudo kubeadm reset -f
kubectl delete node w2
kubectl get nodes
kubectl get pods -A -o wide</code></pre>
<p>Check: <code>get nodes</code> no longer lists w2; <code>get pods -A -o wide</code> shows no application pod in <code>Pending</code>. If the drain sits still, re-read section 3.2 and lesson 3.3 — do not rush to <code>--disable-eviction</code>.</p>

<h3>9. What if… : common situations</h3>
<ul>
<li><strong>What if the token expires right at join time?</strong> Create a new token (section 2.2); the old token cannot be saved. To avoid it, set <code>--ttl</code> just long enough for the whole working session.</li>
<li><strong>What if the drain finished but you forgot to uncordon?</strong> The node stays <code>SchedulingDisabled</code>, the scheduler places no new pods on it; the cluster has "less room" silently. The table in section 6 has that row first for exactly this reason.</li>
<li><strong>What if the kubelet does not come up after a reboot?</strong> Suspect number one is swap coming back (lesson 2.1), next a cgroup driver mismatch or containerd not starting by itself. Start with <code>journalctl -u kubelet</code> (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>), then go to <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">lesson 10.2</a>.</li>
<li><strong>What if all three control planes need a reboot the same night?</strong> Do them one at a time and check <code>readyz</code> and etcd health <em>between</em> two reboots; wait until the previous one is fully healthy. Do not let automation take two at once.</li>
<li><strong>What if a patch breaks the network?</strong> You only learn it through a "canary": patch one node first, observe (can pods talk?), then continue. The Datadog case of 08 March 2023 in section 5.3 is the reason.</li>
</ul>

<h3>10. For cuongthai.com: how it is done today, and when it is worth caring</h3>
<p>cuongthai.com runs on <strong>one VPS</strong> with Docker Compose, no cluster. "Adding a node" does not exist; "patching the OS" means: pick a quiet hour, announce it, patch, <code>reboot</code>, then check that the containers came back and smoke-test that the core routes answer correctly (the post-deploy check recorded in the project's real situation). With a single machine, a reboot <em>is</em> a planned interruption of service — and that is enough at that scale. The incident of 18/08/2026 (a green build but the API dead with 502 for about seven minutes) reminds us of the same idea: "the command finished" is not "the system is healthy", so you need checks — which is the spirit of the section 6 list.</p>
<p><strong>When is it worth it?</strong> When you have <em>two or more machines</em> running the same service <em>and</em> each important service has two or more replicas <em>and</em> correct readiness. Missing any one of the three, the drain/kured procedure is just extra paperwork; and if you only have one VPS and want fewer interruptions, buying a second machine and putting a load balancer in front helps more than kured does.</p>

<h3>11. How companies do it</h3>
<ul>
<li><strong>Adding/removing a node is a change request:</strong> record which node, which time, who is on call, how to roll back. Self-hosted clusters at banks and enterprise customers often have a fixed maintenance calendar.</li>
<li><strong>Machines built from images/scripts (infrastructure as code), not by hand:</strong> a new node comes from the same source, adding a node is just re-running it and <code>join</code>; this is the topic of the <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (in preparation).</li>
<li><strong>Patch in waves:</strong> staging first, then one production node, observe, then the whole fleet; the patch window has fixed hours and no reboot happens outside them.</li>
<li><strong>Control planes separately:</strong> usually with someone on call, checking etcd between steps. On managed clusters (EKS/GKE/AKS) the provider patches the control plane, but your team still handles patching/replacing nodes, PDBs and add-ons.</li>
<li><strong>Connect monitoring to maintenance:</strong> alerts block the automation, drain timings go to the on-call channel (see the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course).</li>
<li><strong>A DevOps intern in the first week usually gets to:</strong> follow one node replacement on staging next to the on-call person; run read-only commands (<code>get nodes -o wide</code>, <code>get pdb -A</code>); fill in the post-maintenance checklist in their own words. They do not type <code>delete node</code> on production by themselves.</li>
</ul>

<h3>12. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "How do you add a worker to an existing kubeadm cluster?"</strong></p>
<ul>
<li><em>Model answer:</em> prepare the machine like the other nodes (swap off, containerd, the right kubelet version); on the control plane run <code>kubeadm token create --print-join-command</code>; run the printed command on the new machine; check <code>kubectl get nodes</code> until Ready (needs a CNI).</li>
<li><em>Follow-up:</em> "What if the token expired, and what is the hash for?" — create a new token; the hash lets the node trust the cluster's real CA (lesson 2.2).</li>
<li><em>Common mistake:</em> forgetting to check the kubelet version; using an unlimited token "for convenience".</li>
</ul>
<p><strong>Question 2 (fresher/1–2 years): "Remove a worker safely: steps and order?"</strong></p>
<ul>
<li><em>Model answer:</em> check capacity and PDBs; <code>drain --ignore-daemonsets --delete-emptydir-data</code>; <code>kubeadm reset</code> on the machine; <code>kubectl delete node</code>; clean CNI/iptables if the machine is reused.</li>
<li><em>Follow-up:</em> "Why reset before delete?" — so the kubelet does not register itself again; "What about a bare pod?" — it is lost for good, ask its owner.</li>
<li><em>Common mistake:</em> saying "just <code>kubectl delete node</code>" — pods are not moved gracefully and the machine still runs a kubelet.</li>
</ul>
<p><strong>Question 3 (1–2 years): "A 20-node cluster needs a reboot after a kernel patch. What do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> one node at a time: cordon + drain (PDBs protect), reboot, check Ready and the post-maintenance list, uncordon. Automate with kured with a time window and blocking alerts; do control planes separately, one by one, checking etcd.</li>
<li><em>Follow-up:</em> "Why one node at a time?" — to keep capacity and the etcd majority; "What can kured not stop?" — it does not know an application has one replica or that a patch breaks the network.</li>
<li><em>Common mistake:</em> rebooting the whole fleet at once; ignoring PDBs.</li>
</ul>
<p><strong>Question 4 (3+ years): "One control plane in a 3-control-plane cluster (stacked etcd) is dead for good. What do you do?"</strong></p>
<ul>
<li><em>Model answer:</em> confirm the cluster still has a majority (2 of 3), remove the dead etcd member from a healthy control plane (<code>etcdctl member list</code>, then <code>etcdctl member remove &lt;ID&gt;</code> with <code>--endpoints/--cacert/--cert/--key</code>; if the machine still runs, <code>kubeadm reset</code> on it does this itself), then <code>kubectl delete node</code>, build a new control plane and join it with <code>--control-plane --certificate-key &lt;KEY&gt;</code> (key from <code>kubeadm init phase upload-certs --upload-certs</code>, valid 2 hours); check etcd health between steps.</li>
<li><em>Follow-up:</em> "What if only 1 of 3 is left?" — the majority is lost, you must restore from a snapshot (chapter 4).</li>
<li><em>Common mistake:</em> skipping the removal of the old member, leaving etcd waiting for a member that never returns.</li>
</ul>

<h3>13. Related knowledge — where to go next</h3>
<ul>
<li>Upgrading worker nodes in waves: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a>; drain and PDBs: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a>.</li>
<li>Taints and why DaemonSets still run on a fenced node: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">lesson 7.2</a> (to be studied in depth).</li>
<li>Recovery when the etcd majority is lost: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a> (to be studied in depth).</li>
<li>A node NotReady after a reboot: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">lesson 10.2</a> (to be studied in depth).</li>
<li>The chapter 3 lab applies this procedure to your project milestone: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-5-lab">lesson 3.5</a>.</li>
<li>The deeper theory of majority voting (Raft): the <a href="/courses/distributed-systems">Distributed Systems</a> course (in preparation).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-chung-chi-node.mjs</code> through <code>06-doc-lai.mjs</code> in <code>chay/cka-3-4-them-bot-node/</code> in order and read each output.</li>
<li>Open <code>ung-vien.yaml</code>, add a machine <code>w9</code> with <code>kubelet: 1.35.2</code>, <code>swapOn: false</code> and the remaining fields the same as <code>w3</code>; <strong>predict</strong> the conclusion first, then run <code>02-join-truoc-kiem.mjs</code>.</li>
<li>Open <code>ke-hoach.yaml</code>, change the <code>minAvailable</code> of <code>api</code> from 2 to 1, rerun <code>03-ke-hoach-go.mjs</code>; note which PDB line disappears and whether the plan <code>go-w2</code> becomes "removable" (and why).</li>
<li>In <code>dan-node.yaml</code> change the window to <code>02:00</code>–<code>04:00</code>, run <code>04-reboot-dieu-phoi.mjs</code>; is w3 done tonight?</li>
<li>If you have three VMs: do steps 1–5 of section 7 and keep the commands in order.</li>
</ol>
<p><strong>Done when:</strong> step 2 shows only notes (lines starting with <code>!</code>) and no blocker (<code>✗</code>) for <code>w9</code>, step 3 shows the PDB line of <code>api</code> gone but <code>go-w2</code> still ending with the verdict that it cannot be removed because <code>web-b</code> has no room, and step 4 shows w3 as done.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">join token</span><span class="v">A string with an expiry that lets a new machine ask to join the cluster; created with <code>kubeadm token create</code>.</span></div>
<div class="kv"><span class="k">drain / cordon / uncordon</span><span class="v">The three commands that take a node out of and put it back into service; details in lesson 3.3.</span></div>
<div class="kv"><span class="k">kubeadm reset</span><span class="v">Removes what kubeadm wrote onto the machine; does not clean the CNI and iptables.</span></div>
<div class="kv"><span class="k">kured (Kubernetes reboot daemon)</span><span class="v">A DaemonSet that reboots nodes in an orchestrated way: one node at a time, with a time window, blockable by alerts.</span></div>
<div class="kv"><span class="k">sentinel file</span><span class="v">A file such as <code>/var/run/reboot-required</code> that says the machine needs a reboot.</span></div>
<div class="kv"><span class="k">canary</span><span class="v">Make a change on a few nodes first, observe, then widen.</span></div>
<div class="kv"><span class="k">quorum</span><span class="v">⌊n/2⌋+1 etcd members; without a majority the cluster cannot write.</span></div>
<div class="kv"><span class="k">version skew</span><span class="v">The allowed version difference between the kubelet and the apiserver.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Adding a node: check version, name, swap, cgroup driver, clock and token lifetime <em>first</em>, then join with a freshly created token (<code>--ttl</code> just long enough).</li>
<li>Removing a node: check the plan (capacity, bare pods, PDBs) → drain → <code>kubeadm reset</code> → <code>delete node</code> → clean CNI/iptables.</li>
<li>Replacing a node: add the new machine first, remove the old one after — capacity and etcd fault tolerance never drop.</li>
<li><code>delete node</code> does not revoke the kubelet's client certificate; the disk of a removed node must not be thrown away intact.</li>
<li>Kernel patches need a reboot; do it node by node, inside a window, with PDBs and blocking alerts — kured automates exactly that but does not know about etcd or a patch that breaks the network.</li>
<li>Maintenance is only done when the post-maintenance checklist is all green and you record the result.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Official page: joining nodes and the clean-up section (drain, reset, delete node order).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The rules of drain, eviction and PodDisruptionBudget — the base of every orchestrated reboot procedure.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Which kubelet version may join a cluster with which apiserver version.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents, including the Datadog case of 08 March 2023 mentioned in section 5.3.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Bảo trì node</span>
<h2>Node đến rồi đi: thêm, thay, gỡ và vá hệ điều hành mà cụm không hay biết</h2>
<p class="lead">Một cụm sống lâu sẽ phải nhận thêm máy mới, tiễn máy cũ đi, và mỗi tháng lại có bản vá nhân hệ điều hành đòi khởi động lại. Bài này dạy bốn việc đó theo đúng thứ tự an toàn: tạo lệnh join mới, gỡ một node không để lại rác, thay node mà không tụt khả năng chịu lỗi, và khởi động lại cả đội máy từng cái một (kiểu kured) rồi kiểm lại bằng một danh sách có thật.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-3-4-them-bot-node/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-3-4-them-bot-node/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>: node là máy chạy kubelet, control plane quyết định pod nằm ở node nào. Trong khoá này, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">bài 2.2</a> đã dạy token join, mã băm discovery và <code>kubeadm reset</code> (nên bài này chỉ nhắc, không dạy lại), còn <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a> đã mở hộp đen drain/cordon/uncordon và PodDisruptionBudget. Bài này ghép những mảnh đó thành <em>quy trình vòng đời node</em>, và thêm phần chưa ai dạy: kiểm trước khi thêm, kế hoạch gỡ/thay, vá hệ điều hành có điều phối, danh sách kiểm sau bảo trì.</p></div>

<h3>1. Bốn việc, một bức tranh</h3>
<p><strong>Liên tưởng đời thường.</strong> Cụm là một toà nhà, node là một tầng. Toà nhà không đứng yên: có khi thuê thêm tầng (thêm node), có khi trả một tầng cũ (gỡ node), có khi đổi tầng cũ sang tầng mới trước khi trả (thay node), và có khi cả toà phải "tắt điện từng tầng một" để sửa hệ thống (vá và khởi động lại). Nguyên tắc chung của cả bài: <strong>mỗi lần chỉ động vào một tầng, và luôn kiểm xem những tầng còn lại gánh nổi không trước khi bấm nút.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Thêm node</span><span class="lz-d">Chuẩn bị máy (bài 2.1) → kiểm trước → <code>kubeadm join</code> bằng token mới → gắn nhãn → node Ready.</span></div>
<div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Vá và khởi động lại</span><span class="lz-d">Cài bản vá → chờ tới khung giờ → cordon + drain → reboot → uncordon. Mỗi lần một node.</span></div>
<div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Thay node</span><span class="lz-d">Thêm máy mới <strong>trước</strong>, chờ Ready, rồi mới gỡ máy cũ. Sức chứa và khả năng chịu lỗi không bao giờ tụt.</span></div>
<div class="lz-step"><span class="lz-k">Việc 4</span><span class="lz-t">Gỡ node</span><span class="lz-d">Kiểm kế hoạch → drain → <code>kubeadm reset</code> trên máy → <code>kubectl delete node</code> → dọn phần reset không dọn.</span></div>
</div>
<p>Cả bốn việc đều xoay quanh hai câu hỏi: <em>"Pod đang chạy đi đâu?"</em> và <em>"Sau khi xong, cụm còn đủ chỗ và đủ đa số bỏ phiếu không?"</em> Hai câu đó, bạn sẽ thấy chương trình mô phỏng trả lời bằng số.</p>

<h3>2. Thêm node</h3>
<h4>2.1 Kiểm TRƯỚC khi gõ kubeadm join</h4>
<p>Cách rẻ nhất để không mất 20 phút gỡ lỗi là kiểm máy mới trước khi join. Có sáu thứ hay làm hỏng một lần join, và đa số bạn đã gặp ở bài 2.1 và 3.1:</p>
<ul>
<li><strong>Phiên bản kubelet.</strong> Theo <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">chính sách lệch phiên bản</a>: kubelet <strong>không được mới hơn</strong> kube-apiserver, và được <strong>cũ hơn tối đa 3 bản minor</strong> (bản minor = số thứ hai trong 1.37.4). Cài sai gói (ví dụ kho apt trỏ sang nhánh mới hơn) là lỗi kinh điển.</li>
<li><strong>Tên node phải duy nhất.</strong> Máy mới mang hostname trùng node đang có (ví dụ copy ảnh máy ảo từ w1) sẽ đụng nhau.</li>
<li><strong>Swap tắt thật</strong> (cả trong <code>/etc/fstab</code>) và <strong>cgroup driver khớp</strong> giữa kubelet và containerd (bài 2.1).</li>
<li><strong>Đồng hồ đồng bộ.</strong> Chứng chỉ có thời điểm bắt đầu hiệu lực; máy lệch giờ quá nhiều có thể bị từ chối.</li>
<li><strong>Token còn hạn</strong> đến lúc bạn thực sự join (mục 2.2).</li>
</ul>
<p>Chương trình dưới là <strong>mô phỏng</strong>: nó đọc <code>ung-vien.yaml</code> (dữ liệu giả định của bài, gồm một cụm và sáu máy xin vào), giữ đúng quy tắc lệch phiên bản ở trên cộng các điều kiện của bài 2.1/2.2, và bỏ qua mọi kiểm tra thật (cổng, tường lửa, runtime thật). Ngưỡng lệch đồng hồ 300 giây là <em>số giả định của bài</em>, không phải số của Kubernetes. Số 1.38.0 cũng là số giả định để minh hoạ "kubelet mới hơn apiserver".</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/02-join-truoc-kiem.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/releases/version-skew-policy/ và bài 2.1/2.2.
Cụm: apiserver 1.37.4, node đang có: cp1, w1, w2, token còn 90 phút

w3  → SẴN SÀNG
w4  → CHẶN
      ✗ kubelet 1.38.0 MỚI hơn apiserver 1.37.4
w1  → CHẶN
      ✗ tên "w1" đã có trong cụm
w6  → CHẶN
      ✗ kubelet 1.33.9 cũ hơn apiserver 4 bản minor (tối đa 3)
w7  → CHẶN
      ✗ swap còn bật (kubelet mặc định từ chối chạy)
      ✗ cgroup driver lệch: kubelet=cgroupfs, containerd SystemdCgroup=true
      ! đồng hồ lệch 400s so với cụm (ngưỡng giả định 300s) — chứng chỉ có thể bị coi là chưa hiệu lực
w8  → CÓ LƯU Ý
      ! kubelet cũ hơn 1 bản minor — được phép, nhưng nên nâng cho đều
      ! dự định join sau 130 phút nhưng token chỉ còn 90 phút — tạo token mới</div>
<p>Chỉ <code>w3</code> sạch. Bạn đọc ra được năm kiểu chặn khác nhau, mỗi kiểu một dòng, thay vì phải đoán từ một thông báo lỗi khó hiểu lúc join.</p>

<h4>2.2 Lệnh join mới</h4>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">bài 2.2</a>: token là một Secret có hạn trong <code>kube-system</code>; mã băm <code>--discovery-token-ca-cert-hash</code> giúp node tin đúng cụm; token hết hạn thì tạo lại bằng <code>kubeadm token create --print-join-command</code>. Ở đây chỉ nhắc lệnh và hai điều thực tế.</p></div>
<pre><code class="language-bash">sudo kubeadm token list
sudo kubeadm token create --ttl 2h --print-join-command</code></pre>
<p>Hai điều thực tế. Một, <code>--ttl 2h</code> đặt hạn token đúng bằng khoảng thời gian bạn cần (không bỏ hạn vô hạn "cho tiện": ai có token và tới được endpoint của API đều xin join được; mã băm CA chỉ giúp <em>máy đang join</em> tin đúng CA, không bảo vệ token, và còn có thể bị bỏ qua bằng cờ <code>--discovery-token-unsafe-skip-ca-verification</code>. Vì vậy đặt <code>--ttl</code> ngắn và đừng để lộ token). Hai, lệnh <code>join</code> in ra chạy trên <strong>máy mới</strong> với quyền root, không phải trên control plane:</p>
<pre><code class="language-bash">sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>token list</code> hiện các token cùng cột TTL (thời gian còn lại); <code>token create --print-join-command</code> in <em>một dòng</em> bắt đầu bằng <code>kubeadm join</code> có đủ ba phần endpoint, <code>--token</code> và <code>--discovery-token-ca-cert-hash sha256:…</code>. Chạy <code>join</code> trên máy mới, cuối cùng nó in thông báo kiểu "This node has joined the cluster". <strong>Đạt khi:</strong> sau vài chục giây, <code>kubectl get nodes</code> trên control plane có thêm một dòng cho node mới; nếu CNI đã chạy (bài 2.3) nó sẽ sang <code>Ready</code> sau chốc lát, nếu chưa thì <code>NotReady</code> là bình thường.</p></div>

<h4>2.3 Sau khi join: node mới "trần" thế nào</h4>
<p>Node mới vào có hai điều làm người mới bối rối. Thứ nhất, cột <code>ROLES</code> của worker để <code>&lt;none&gt;</code> — không phải lỗi, chỉ là chưa có nhãn <code>node-role.kubernetes.io/…</code>. Muốn cột đó đẹp, bạn tự gắn nhãn (kubelet không tự gắn được nhãn <code>node-role.kubernetes.io/</code> cho chính nó vì chính sách NodeRestriction của cụm — kiểm trang tài liệu quyền node nếu muốn đọc kỹ). Thứ hai, pod hệ thống (CNI, kube-proxy) chạy bằng DaemonSet nên tự lên trên node mới; ứng dụng của bạn chỉ lên khi scheduler chọn node đó.</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl label node w3 node-role.kubernetes.io/worker=
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> dòng <code>w3</code> có STATUS <code>Ready</code>, cột VERSION trùng các worker khác, và sau lệnh <code>label</code> cột ROLES hiện <code>worker</code>. <strong>Đạt khi:</strong> cột VERSION của mọi node cùng một bản (hoặc lệch đúng chính sách) và <code>kubectl get pods -A -o wide</code> cho thấy các pod DaemonSet của CNI và kube-proxy trên <code>w3</code> đều Running.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng lại máy cũ đã join mà chưa reset.</strong> Máy từng là node (hoặc join dở) còn sót <code>/etc/kubernetes</code>, <code>/var/lib/kubelet</code> hoặc cấu hình CNI cũ; <code>join</code> mới dừng ở preflight hoặc tệ hơn, kết nối bằng chứng chỉ cũ lung tung. Máy tái sử dụng phải <code>kubeadm reset</code> và dọn (mục 3.3) <em>trước</em> khi join, hoặc tốt hơn là dựng lại máy từ ảnh sạch.</p></div>

<h4>2.4 Thêm node control plane (không phải worker)</h4>
<p>Worker chỉ cần lệnh join ở trên. Node <strong>control plane</strong> còn cần khoá chứng chỉ của cụm, thứ mà <code>join</code> thường không mang theo. Trên một control plane đang chạy, bạn tải chúng (đã mã hoá) lên cụm, rồi join với hai cờ thêm (dựng HA đầy đủ: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a>):</p>
<pre><code class="language-bash"># trên một control plane khoẻ: in ra certificate key (hết hạn sau 2 giờ)
sudo kubeadm init phase upload-certs --upload-certs
# trên máy mới, quyền root: lệnh join quen thuộc cộng hai cờ
sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt; --control-plane --certificate-key &lt;KEY&gt;</code></pre>
<div class="callout warn"><p><strong>Thêm control plane từng cái một.</strong> Với etcd chồng, mỗi control plane mới cũng thành một thành viên etcd, nên số thành viên (và đa số cần thiết) đổi theo mỗi lần join: chờ node mới <code>Ready</code> và etcd khoẻ rồi mới thêm cái kế. <strong>Chưa chạy trong bài (ở đây không có cụm):</strong> lệnh đầu kết thúc bằng dòng kiểu "Using certificate key:" kèm một chuỗi hex dài; sau khi join, <code>kubectl get nodes</code> hiện node mới với ROLES là <code>control-plane</code>.</p></div>

<h3>3. Gỡ node</h3>
<h4>3.1 Thứ tự đúng, và vì sao</h4>
<p>Trang chính thức tạo cụm bằng kubeadm (mục dọn cụm — <a href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">create-cluster-kubeadm</a>) mô tả gỡ một node theo thứ tự: <strong>drain</strong> → <strong>reset</strong> trên máy → <strong>delete node</strong>. Lý do của thứ tự:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lập kế hoạch (đọc, chưa đụng gì)</div><div class="lz-nsub">Pod nào ở node đó, còn đủ chỗ không, có pod trần hay PDB chặn không (mục 3.2).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl drain</code></div><div class="lz-nsub">Cordon + mời pod đi qua eviction, tôn trọng PDB (bài 3.3). Xong bước này node không còn pod ứng dụng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubeadm reset</code> trên chính máy đó</div><div class="lz-nsub">Dừng kubelet, xoá cấu hình và dữ liệu do kubeadm tạo. Làm trước <code>delete node</code> để kubelet không còn chạy mà "tự đăng ký lại".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>kubectl delete node</code></div><div class="lz-nsub">Xoá đối tượng Node khỏi API. Từ giờ scheduler và controller không còn biết tới nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dọn phần reset không dọn, rồi huỷ máy</div><div class="lz-nsub">Cấu hình CNI, luật iptables/IPVS, kubeconfig còn sót (mục 3.3). Huỷ máy ảo / xoá đĩa nếu không dùng lại.</div></div></div>
</div>
<p>Vì sao <code>reset</code> trước <code>delete</code>? Nếu bạn xoá đối tượng Node trong khi kubelet trên máy vẫn chạy, kubelet có thể tự đăng ký lại và node "sống dậy" trong danh sách (hành vi này tôi nhớ từ cách kubelet tự đăng ký node; hãy kiểm trên cụm của bạn ở bài thực hành). Reset xong thì kubelet đã tắt, xoá Node mới dứt điểm.</p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl get pods -A -o wide --field-selector spec.nodeName=w2
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data</code></pre>
<pre><code class="language-bash">ssh w2 sudo kubeadm reset -f
kubectl delete node w2
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>get pdb -A</code> liệt kê các PDB với cột <code>ALLOWED DISRUPTIONS</code>; <code>drain</code> in dòng <code>cordoned</code>, các dòng <code>evicting pod …</code> rồi <code>drained</code> (nếu có pod bị PDB chặn, nó in thông báo thử lại thay vì kết thúc). <code>kubeadm reset -f</code> trên w2 in các bước <code>[reset]</code> và nhắc rằng nó <em>không</em> dọn cấu hình CNI và luật iptables. Cuối cùng <code>get nodes</code> không còn w2. <strong>Đạt khi:</strong> w2 biến khỏi <code>get nodes</code> và mọi pod của ứng dụng đều Running trên các node còn lại.</p></div>

<h4>3.2 Kế hoạch gỡ: trả lời bằng số, trước khi gõ</h4>
<p>Gỡ một node là <em>rút bớt sức chứa</em>. Điều làm người ta bất ngờ: không phải lệnh drain lỗi, mà là pod bị đuổi không có chỗ để đi (<code>Pending</code>), hoặc một pod trần biến mất vĩnh viễn, hoặc PDB đứng chặn cả buổi. Chương trình sau <strong>mô phỏng</strong> bước lập kế hoạch: đọc <code>ke-hoach.yaml</code> (ba worker, mười pod, hai PDB — tất cả dữ liệu giả định), giữ các quy tắc của trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a> (DaemonSet bị bỏ qua, pod không controller không được tạo lại ở nơi khác, PDB cho <code>disruptionsAllowed = healthy − minAvailable</code>), và bỏ qua taint/affinity, ổ đĩa gắn node, thời gian thật. Việc xếp chỗ chỉ là "xếp pod lớn trước vào node còn nhiều chỗ nhất" theo CPU <code>requests</code>.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/03-ke-hoach-go.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/.

=== Kế hoạch "go-w3": gỡ w3 ===
Trên w3: web-c(Deployment,500m) debug-shell(none,200m) ne-w3(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w2=200m
  xếp web-c (500m) → w1
Việc phải xử lý trước:
  - DaemonSet (ne-w3) bị bỏ qua → drain phải có --ignore-daemonsets
  - pod không controller (debug-shell) sẽ MẤT HẲN nếu --force → hỏi chủ pod trước
KẾT LUẬN: GỠ ĐƯỢC SAU KHI XỬ LÝ các việc trên

=== Kế hoạch "go-w2": gỡ w2 ===
Trên w2: web-b(Deployment,500m) api-b(Deployment,1000m) db-0(StatefulSet,2200m) ne-w2(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w3=1200m
  xếp db-0 (2200m) → w1
  xếp api-b (1000m) → w3
  KHÔNG xếp được web-b (500m): Pending
Việc phải xử lý trước:
  - DaemonSet (ne-w2) bị bỏ qua → drain phải có --ignore-daemonsets
  - thiếu chỗ cho web-b → thêm node trước (thay vì gỡ)
  - PDB "api": 2 bản, minAvailable 2 ⇒ disruptionsAllowed = 0 → drain sẽ CHỜ mãi nếu không sửa PDB hoặc tăng bản
KẾT LUẬN: KHÔNG GỠ ĐƯỢC — thiếu chỗ

=== Kế hoạch "thay-w2-bang-w4": THÊM w4 TRƯỚC, rồi gỡ w2 ===
Trên w2: web-b(Deployment,500m) api-b(Deployment,1000m) db-0(StatefulSet,2200m) ne-w2(DaemonSet,100m)
Chỗ trống CPU ở node còn lại: w1=2400m w3=1200m w4=4000m
  xếp db-0 (2200m) → w4
  xếp api-b (1000m) → w1
  xếp web-b (500m) → w4
Việc phải xử lý trước:
  - DaemonSet (ne-w2) bị bỏ qua → drain phải có --ignore-daemonsets
  - PDB "api": 2 bản, minAvailable 2 ⇒ disruptionsAllowed = 0 → drain sẽ CHỜ mãi nếu không sửa PDB hoặc tăng bản
KẾT LUẬN: GỠ ĐƯỢC SAU KHI XỬ LÝ các việc trên</div>
<p>Đọc ba kết luận như ba quyết định khác nhau. Gỡ <code>w3</code>: được, nhưng phải quyết định số phận <code>debug-shell</code> (pod trần — không controller nào tạo lại nó). Gỡ <code>w2</code>: <strong>không được</strong>, vì <code>db-0</code> quá nặng nên <code>web-b</code> hết chỗ. Thay <code>w2</code> bằng <code>w4</code>: được, vì máy mới đã có mặt <em>trước</em> khi máy cũ đi. Và cả hai kế hoạch đụng w2 đều vướng PDB của <code>api</code>: hai bản với <code>minAvailable: 2</code> nghĩa là không bao giờ được phép đuổi một bản nào — drain sẽ đứng chờ. Việc cần làm là sửa PDB hoặc tăng số bản (kèm sự đồng ý của đội ứng dụng), không phải <code>--disable-eviction</code> ngay.</p>

<h4>3.3 Dọn phần reset không dọn</h4>
<p>Theo trang tài liệu của kubeadm, <code>kubeadm reset</code> dọn những gì kubeadm tạo, nhưng <strong>không</strong> dọn cấu hình CNI trong <code>/etc/cni/net.d</code>, không dọn luật iptables/IPVS, và không xoá kubeconfig của bạn (chính thông báo của lệnh cũng nhắc những điều này). Nếu máy sẽ được dùng lại, dọn thủ công — cẩn thận, chỉ chạy trên đúng máy vừa reset:</p>
<pre><code class="language-bash">sudo rm -rf /etc/cni/net.d
sudo iptables -F &amp;&amp; sudo iptables -t nat -F &amp;&amp; sudo iptables -t mangle -F &amp;&amp; sudo iptables -X
rm -rf $HOME/.kube</code></pre>
<div class="callout danger"><p>Lệnh <code>iptables -F</code> xoá <strong>mọi</strong> luật trên máy, không riêng luật của Kubernetes. Chỉ chạy trên máy đã gỡ khỏi cụm và không có luật tường lửa riêng nào bạn cần giữ. Máy dùng nftables hoặc công cụ tường lửa khác thì đọc gợi ý trong chính output của <code>kubeadm reset</code> và tài liệu của công cụ đó (xem bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Linux 9.5 — Tường lửa</a>).</p></div>

<h4>3.4 Góc kẻ xấu: gỡ node khỏi cụm chưa phải thu hồi danh tính của nó</h4>
<p>Kubelet vào cụm bằng một <strong>chứng chỉ client</strong> mang tên <code>system:node:&lt;tên&gt;</code> trong nhóm <code>system:nodes</code>. Chương trình sau chạy <strong>thật</strong> (openssl 4.1.0 ở máy soạn): dựng một CA nhỏ trong <code>tmp/cka-3-4/</code>, ký một chứng chỉ đúng kiểu đó hạn 365 ngày, rồi kiểm nó bằng CA — không có đối tượng Node nào trong demo, và chứng chỉ vẫn <code>OK</code>.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/01-chung-chi-node.mjs</code></pre>
<div class="out">openssl: OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

--- chứng chỉ client của node w2 (hạn 365 ngày, như chứng chỉ client kubeadm/kubelet) ---
subject=O=system:nodes, CN=system:node:w2
issuer=CN=kubernetes-demo-ca
notBefore=Dec 10 05:10:26 2026 GMT
notAfter=Dec 10 05:10:26 2027 GMT
X509v3 Extended Key Usage: 
    TLS Web Client Authentication

--- "gỡ node": giả sử đối tượng Node w2 đã bị kubectl delete node. Chứng chỉ còn hợp lệ với CA không? ---
w2.crt: OK

Kết luận: xoá Node khỏi API không làm chứng chỉ này mất hiệu lực — nó chỉ hết khi quá hạn. Cách chắc chắn để máy đó hết "mang danh" là
xoá sạch khoá trên đĩa (kubeadm reset + huỷ máy/đĩa) — đừng trông vào việc thu hồi chứng chỉ client (Kubernetes không có sẵn cơ chế thu hồi chứng chỉ client; cần thì kiểm lại tài liệu bảo mật).</div>
<p>Đây là mô hình, không phải chứng chỉ thật của cụm bạn (CA, khoá và hạn ở đây do demo tự đặt; ngày giờ là của một lần chạy). Bài học an toàn: <code>kubectl delete node</code> chỉ xoá một bản ghi trong etcd; chứng chỉ mà kubelet cầm vẫn do CA ký và vẫn hết hạn theo lịch của nó. Vì vậy một ổ đĩa của node đã gỡ <em>không được vứt nguyên vẹn</em>: <code>kubeadm reset</code> rồi xoá/đè đĩa (hoặc huỷ máy ảo) mới là phần bảo đảm. Đây cũng là lý do node nên là loại máy "dễ vứt" với khoá không dùng chung ở nơi khác. Chứng chỉ cụm và gia hạn là chủ đề của <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a> (sẽ học kỹ ở đó).</p>

<h4>3.5 Hai trường hợp khó: node chết hẳn và node control plane</h4>
<ul>
<li><strong>Máy đã chết, không chạy <code>reset</code> được.</strong> Bạn chỉ còn <code>kubectl delete node</code> (và huỷ máy). Khi node mất liên lạc, controller đánh dấu nó và theo tài liệu <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">taint-and-toleration</a> pod có <em>toleration mặc định khoảng 300 giây</em> trước khi bị đuổi khỏi node không liên lạc được; xoá Node sẽ để control plane dọn các pod bị bỏ rơi. Pod có ổ đĩa (StatefulSet) có thể cần thêm thời gian vì ổ phải nhả ra khỏi node cũ — bài chẩn đoán node là <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">bài 10.2</a>.</li>
<li><strong>Node control plane.</strong> Với etcd chồng (stacked), mỗi control plane là một thành viên etcd. Gỡ một thành viên làm <em>đa số cần thiết</em> không đổi nhưng <em>số thành viên có thể mất thêm</em> (khả năng chịu lỗi) giảm. Bảng cuối chương trình 03 cho thấy: 3 thành viên chịu mất 1; gỡ về 2 thì chịu mất <strong>0</strong>; "thêm trước, gỡ sau" đi qua 4 thành viên rồi trở lại 3 và luôn chịu mất ít nhất 1. Hai trường hợp khác nhau:
<ul>
<li><strong>(a) Máy còn chạy.</strong> <code>kubeadm reset</code> trên control plane đó tự gỡ thành viên etcd của nó (phase <code>remove-etcd-member</code>), miễn là cụm còn đa số. Sau đó <code>kubectl delete node</code> như thường.</li>
<li><strong>(b) Máy chết hẳn.</strong> Không ai chạy được <code>reset</code>, nên từ một control plane <em>khoẻ</em> bạn liệt kê thành viên, gỡ thành viên chết theo ID, rồi mới xoá Node:</li>
</ul></li>
</ul>
<pre><code class="language-bash"># từ một control plane khoẻ (etcdctl trên máy, hoặc: kubectl -n kube-system exec etcd-cp1 -- etcdctl ...)
sudo ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/peer.crt --key=/etc/kubernetes/pki/etcd/peer.key &#92;
  member list -w table
# cùng các cờ đó, rồi: member remove &lt;ID&gt;   (ID của thành viên chết trong danh sách)
kubectl delete node cp3</code></pre>
<p>Nếu đã mất đa số thì <code>member remove</code> không chạy được: đó là việc khôi phục từ snapshot (chương 4). Thay control plane là quy trình riêng (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> dựng nó, chương 4 dạy etcd): đừng làm bằng trí nhớ.</p>

<h3>4. Thay node: thêm trước, gỡ sau</h3>
<p>Thay một node có hai cách, và nên biết khác biệt:</p>
<table>
<thead><tr><th></th><th>Vá tại chỗ (giữ máy)</th><th>Thay bằng máy mới (vứt máy cũ)</th></tr></thead>
<tbody>
<tr><td>Cách làm</td><td>drain → vá → reboot → uncordon</td><td>thêm máy mới từ ảnh sạch → drain máy cũ → xoá</td></tr>
<tr><td>Sức chứa trong lúc làm</td><td>giảm một node</td><td>không giảm (máy mới vào trước)</td></tr>
<tr><td>Dễ lệch cấu hình giữa các node?</td><td>có (mỗi máy một lịch sử)</td><td>ít hơn, vì máy mới sinh từ cùng một ảnh/kịch bản</td></tr>
<tr><td>Chi phí</td><td>thấp</td><td>cao hơn (tạm thừa một máy)</td></tr>
<tr><td>Hợp với</td><td>vài node, bản vá nhỏ</td><td>nâng cấp lớn, node nghi ngờ hỏng, đội có tự động hoá dựng máy</td></tr>
</tbody></table>
<p>Cách thứ hai là nền của các hệ thống tự động (node pool trên cụm managed, Cluster API): thay vì sửa máy, họ sinh máy mới rồi tắt máy cũ. Bạn đã thấy lý do bằng số ở mục 3.2: kế hoạch "gỡ w2" thất bại vì thiếu chỗ, còn "thay w2 bằng w4" thành công — khác nhau chỉ ở thứ tự.</p>

<h3>5. Vá hệ điều hành và khởi động lại có điều phối</h3>
<h4>5.1 Cái gì đòi khởi động lại, và máy báo bằng cách nào</h4>
<p>Vá thư viện thường chỉ cần khởi động lại dịch vụ; vá <strong>nhân Linux</strong> (kernel) thì máy phải khởi động lại mới dùng nhân mới. Hệ thống báo hiệu bằng một tệp hoặc một lệnh:</p>
<ul>
<li>Debian/Ubuntu: tệp <code>/var/run/reboot-required</code> xuất hiện (và <code>/var/run/reboot-required.pkgs</code> liệt kê gói gây ra) sau khi cài một số bản vá — tôi nhớ đây là cơ chế của gói cập nhật tự động trên các bản này; kiểm trên máy ảo của bạn.</li>
<li>Họ RHEL: lệnh <code>needs-restarting -r</code> trả mã thoát khác 0 khi cần khởi động lại (kiểm trên máy của bạn).</li>
</ul>
<pre><code class="language-bash">ls -l /var/run/reboot-required
cat /var/run/reboot-required.pkgs
needs-restarting -r
uname -r</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và là macOS) — trên máy ảo của bạn, cần thấy:</strong> trên Ubuntu sau khi có bản vá nhân, <code>ls</code> thấy tệp <code>/var/run/reboot-required</code> (nếu chưa có bản vá cần khởi động lại, báo "No such file"); <code>uname -r</code> in số nhân <em>đang chạy</em>, có thể cũ hơn nhân vừa cài. <strong>Đạt khi:</strong> bạn giải thích được vì sao <code>uname -r</code> là thứ phải so sánh trước và sau khi khởi động lại.</p></div>
<p>Điều quan trọng cho quản trị cụm: <strong>đừng để bản vá tự làm node khởi động lại giữa giờ cao điểm.</strong> Khởi động lại một node không drain nghĩa là mọi pod trên đó chết cùng lúc; control plane chỉ nhận ra sau một khoảng im lặng (cấu hình mặc định của controller khoảng vài chục giây, rồi toleration mặc định khoảng 300 giây trước khi đuổi — các số này tôi nhớ từ tài liệu kube-controller-manager và taint-and-toleration, bài không đo; kiểm trang trước khi dựa vào). Trong thời gian đó người dùng thấy lỗi. Bài 2.1 cũng đã nhắc: tắt cập nhật tự động trên node, thay bằng cửa sổ bảo trì.</p>

<h4>5.2 kured: khởi động lại từng node, có luật</h4>
<p>Khi cụm có hàng chục node, tự tay "drain, reboot, uncordon" từng cái là việc đêm khuya dễ sai. <strong>kured</strong> (KUbernetes REboot Daemon, dự án mã nguồn mở của tổ chức kubereboot) là một DaemonSet làm đúng việc đó. Theo mô tả công khai của kured (bài KHÔNG đọc lại trang lúc soạn; hãy đối chiếu tài liệu kured trước khi dùng thật):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hiện</span><span class="lz-d">Một pod kured trên mỗi node theo dõi tệp báo hiệu (mặc định là <code>/var/run/reboot-required</code>; có thể đổi tệp hoặc lệnh kiểm).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xin khoá chung</span><span class="lz-d">Cả cụm dùng một khoá duy nhất: chỉ node giữ khoá mới được khởi động lại. Đó là cách bảo đảm "mỗi lần một node".</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm luật</span><span class="lz-d">Có nằm trong khung ngày/giờ cho phép không? Có cảnh báo nào (hỏi Prometheus) đang cháy đủ để chặn không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cordon + drain</span><span class="lz-d">Dùng cùng cơ chế eviction của bài 3.3, nên PDB vẫn có hiệu lực.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Reboot, uncordon, trả khoá</span><span class="lz-d">Node lên lại, được uncordon, nhả khoá; node kế tiếp tới lượt.</span></div>
</div>
<p>Chương trình dưới là <strong>mô phỏng của chính bài này</strong>, không phải mã của kured: nó đọc <code>dan-node.yaml</code> (bốn node cùng cần khởi động lại, khung giờ 02:00–03:00, một cảnh báo <code>EtcdMemberUnhealthy</code> giả định cháy 02:15–02:45, thời gian drain/reboot là số cho sẵn) và chạy theo <em>đồng hồ mô phỏng</em>, không phải thời gian thật. Nó giữ ba luật: một khoá chung, khung giờ, chặn bởi cảnh báo (chỉ chặn việc <em>bắt đầu</em> node mới; node đang làm không bị ngắt). Nó bỏ qua mạng, cách giành khoá thật và cách kured chọn node; ở đây chọn theo thứ tự trong tệp để chạy lặp lại được.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/04-reboot-dieu-phoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật, không phải mã của kured) — mô hình theo mô tả công khai của kured.
Khung giờ 02:00–03:00, kiểm mỗi 10 phút, một node mỗi lúc. Cảnh báo chặn: EtcdMemberUnhealthy 02:15–02:45

01:50  chờ: ngoài khung giờ (02:00–03:00)
02:00  cp1: giành khoá → cordon + drain (3 phút) → reboot (4 phút)
02:07  cp1: Ready, uncordon, trả khoá
02:10  w1: giành khoá → cordon + drain (2 phút) → reboot (3 phút)
02:15  w1: Ready, uncordon, trả khoá
02:20  chờ: bị chặn bởi cảnh báo EtcdMemberUnhealthy
02:50  w2: giành khoá → cordon + drain (9 phút) → reboot (3 phút)
03:02  w2: Ready, uncordon, trả khoá
03:10  chờ: ngoài khung giờ (02:00–03:00)

Kết quả: cp1=xong  w1=xong  w2=xong  w3=cần-reboot
Số node cùng "đang làm" nhiều nhất: 1</div>
<p>Ba điều đáng nhìn: (1) <strong>không lúc nào hai node cùng "đang làm"</strong> (dòng cuối); (2) cảnh báo chặn từ 02:15 làm <code>w2</code> phải chờ tới 02:50; (3) w3 <strong>chưa được làm</strong> vì khung giờ đã đóng — nó chờ đêm sau, và đó là kết quả <em>tốt</em>, chứ không phải lỗi: thà vá chậm một đêm còn hơn khởi động lại ngoài giờ cho phép.</p>
<p>Thêm một điều: trong output, <code>cp1</code> giành khoá và khởi động lại lúc 02:00. Cụm demo (bài 2.2/2.5) chỉ có <strong>một control plane</strong>, nên reboot <code>cp1</code> nghĩa là API ngắt vài phút. Trong thực tế <code>cp1</code> sẽ bị loại khỏi tự động hoá (bài 5.3), hoặc cụm có ít nhất 3 control plane để các máy còn lại tiếp tục phục vụ.</p>
<p>Cài kured trên cụm của bạn (loại 2, <strong>chỉ trên máy ảo lab</strong> vì lệnh cuối thật sự khiến máy khởi động lại; cụm kind không dùng được vì node của kind là container, không có nhân riêng để khởi động lại). Địa chỉ kho chart và tên nhãn pod là theo trí nhớ về tài liệu kured — kiểm trang cài đặt của kured nếu lệnh báo lỗi:</p>
<pre><code class="language-bash">helm repo add kubereboot https://kubereboot.github.io/charts
helm repo update
helm install kured kubereboot/kured --namespace kube-system
kubectl -n kube-system get daemonset kured
kubectl -n kube-system get pods -l app.kubernetes.io/name=kured -o wide
ssh w3 sudo touch /var/run/reboot-required
kubectl get nodes -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>get daemonset kured</code> có số pod bằng số node mà DaemonSet được phép chạy (control plane có chạy được hay không tuỳ taint và cấu hình chart — đọc <code>helm show values kubereboot/kured</code>); sau khi tạo tệp <code>/var/run/reboot-required</code> trên w3, <code>get nodes -w</code> cho thấy w3 mang <code>SchedulingDisabled</code> trong lúc drain, có lúc <code>NotReady</code> khi khởi động lại, rồi trở về <code>Ready</code> và không còn <code>SchedulingDisabled</code>. Mặc định kured kiểm theo chu kỳ khá dài nên có thể phải chờ hoặc chỉnh chu kỳ khi thử. <strong>Đạt khi:</strong> w3 khởi động lại đúng một lần, <code>uname -r</code> trên w3 vẫn đúng, và trong lúc đó không có node thứ hai bị cordon.</p></div>

<h4>5.3 Điều kured không biết, và vì sao nó thành "hộp đen nguy hiểm"</h4>
<ul>
<li><strong>Nó không biết etcd.</strong> Pod tĩnh của control plane (etcd, apiserver) không bị drain đuổi. Reboot một control plane là một thành viên etcd rời đi. Nếu thành viên khác đang yếu, cụm mất đa số. Cái chặn được là <em>cảnh báo từ giám sát</em> bạn nối vào (như cảnh báo giả định ở demo) — nên nối cảnh báo sức khoẻ etcd/apiserver vào luật chặn, hoặc tách control plane ra khỏi tự động hoá và làm tay có người trực.</li>
<li><strong>Nó không biết bản vá có làm hỏng mạng không.</strong> Theo mục của <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, ngày 08/03/2023 Datadog gặp sự cố liên quan tới một bản vá systemd và các route do Cilium quản lý (chi tiết đọc ở trang nguồn, bài không bình luận thêm). Bài học: bản vá hệ điều hành là <em>thay đổi</em> như nâng cấp phần mềm — đi theo đợt, thử trước trên vài node (canary — "chim hoàng yến" báo mỏ) rồi mới rộng ra; khoá chung của kured cho bạn "một node mỗi lúc" nhưng không cho "thử trước một nhóm nhỏ rồi dừng nếu hỏng" trừ khi bạn tự đặt luật.</li>
<li><strong>PDB vẫn là hàng rào chính.</strong> Nếu ứng dụng một bản và không có PDB, kured cũng chỉ làm drain như bạn làm tay: ứng dụng đó sẽ ngắt một lúc (bài 3.3).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật tự động khởi động lại khi chưa có PDB và chưa có cảnh báo chặn.</strong> kured làm đúng việc được giao, nên nếu mọi thứ "xanh" mà ứng dụng của bạn một bản thì mỗi đêm vá nhân, ứng dụng ngắt một lần. Thứ tự đúng: (1) kiểm <code>get pdb -A</code> và số bản của ứng dụng quan trọng, (2) nối cảnh báo chặn, (3) thử trên cụm staging, (4) mới bật ở production, ban đầu chỉ cho worker.</p></div>

<h3>6. Danh sách kiểm sau bảo trì</h3>
<p>Bảo trì chưa xong khi lệnh cuối chạy xong; nó xong khi <strong>cụm khoẻ như trước và bạn chứng minh được điều đó</strong>. Bảng dưới là danh sách để in ra dán vào quy trình. Cột "bài" chỉ chỗ đã dạy từng ý.</p>
<table>
<thead><tr><th>Kiểm gì</th><th>Lệnh gợi ý</th><th>Bài</th></tr></thead>
<tbody>
<tr><td>Node Ready, không còn SchedulingDisabled</td><td><code>kubectl get nodes</code></td><td>3.3</td></tr>
<tr><td>Phiên bản kubelet đúng ý và đồng đều</td><td><code>kubectl get nodes -o wide</code> (VERSION)</td><td>3.1, 3.2</td></tr>
<tr><td>Nhân mới đã chạy thật</td><td><code>uname -r</code> trên node</td><td>bài này</td></tr>
<tr><td>kubelet, containerd tự chạy lại</td><td><code>systemctl is-active kubelet containerd</code></td><td>1.5</td></tr>
<tr><td>Swap không bật lại; module và sysctl còn</td><td><code>swapon --show</code>, <code>lsmod</code>, <code>sysctl</code></td><td>2.1</td></tr>
<tr><td>Pod CNI và kube-proxy trên node đã Running</td><td><code>kubectl -n kube-system get pods -o wide</code></td><td>2.3</td></tr>
<tr><td>PDB lại cho phép gián đoạn</td><td><code>kubectl get pdb -A</code></td><td>3.3</td></tr>
<tr><td>Control plane: apiserver và etcd khoẻ</td><td><code>kubectl get --raw="/readyz?verbose"</code></td><td>1.2, 1.3</td></tr>
<tr><td>Chứng chỉ còn hạn dài (chạy trên control plane — worker không giữ chứng chỉ apiserver/etcd)</td><td><code>sudo kubeadm certs check-expiration</code></td><td>5.2</td></tr>
</tbody></table>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl -n kube-system get pods -o wide
kubectl get pdb -A
kubectl get --raw="/readyz?verbose"
ssh w2 swapon --show
ssh w2 uname -r
ssh w2 systemctl is-active kubelet containerd
# chỉ chạy trên control plane (không chạy trên worker)
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> mọi node <code>Ready</code> và VERSION cùng bản; pod trong <code>kube-system</code> đều <code>Running</code> (kể cả pod CNI/kube-proxy của node vừa làm); <code>get --raw="/readyz?verbose"</code> in một danh sách các kiểm tra, mỗi dòng kết thúc bằng <code>ok</code> và dòng cuối <code>readyz check passed</code>; <code>swapon --show</code> không in gì; <code>systemctl is-active</code> in <code>active</code> hai lần; <code>check-expiration</code> (trên control plane) in bảng chứng chỉ với cột thời gian còn lại. <strong>Đạt khi:</strong> bạn tô xanh được từng dòng của bảng trên và ghi kết quả vào phiếu bảo trì.</p></div>
<p>Để thấy "tìm điều sai" trông thế nào, chương trình sau <strong>mô phỏng</strong> bước đọc kết quả: nó đọc <code>sau-reboot.yaml</code> (trạng thái giả định của bốn node sau bảo trì) rồi áp đúng danh sách trên và in điều cần xử lý cùng lệnh kiểm. Nó không kiểm máy thật.</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/05-sau-reboot.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc sau-reboot.yaml (dữ liệu giả định), áp danh sách kiểm của bài 2.1, 3.2, 3.3.

cp1  SẠCH
w1   SẠCH
w2   CẦN XỬ LÝ
   ✗ w2 chưa Ready
     → kubectl describe node w2 ; ssh w2 journalctl -u kubelet -n 50
   ✗ swap còn dòng trong /etc/fstab ⇒ swap bật lại sau reboot, kubelet từ chối chạy
     → sửa /etc/fstab, swapoff -a, restart kubelet (bài 2.1)
   ✗ pod CNI trên node chưa Ready
     → kubectl -n kube-system get pods -o wide | grep w2
   ✗ node còn cordon (SchedulingDisabled)
     → kubectl uncordon w2 — SAU khi các mục khác đã sạch
w3   CẦN XỬ LÝ
   ✗ module/sysctl mạng chưa bền (br_netfilter / ip_forward) ⇒ mất ở lần khởi động lại
     → ghi /etc/modules-load.d và /etc/sysctl.d (bài 2.1)
   ✗ node còn cordon (SchedulingDisabled)
     → kubectl uncordon w3 — SAU khi các mục khác đã sạch
   ✗ nhân 6.8.0-55 khác mục tiêu 6.8.0-60 (bản vá chưa có hiệu lực?)
     → ssh w3 uname -r ; kiểm xem đã reboot thật chưa

Tổng số điểm cần xử lý: 7</div>
<p>Nhìn <code>w2</code>: cùng một nguyên nhân gốc (swap bật lại vì fstab) kéo theo ba triệu chứng — chưa Ready, pod CNI chưa lên, và node vẫn cordon. Sửa <em>gốc</em> trước rồi mới uncordon; uncordon sớm chỉ đẩy pod vào node đang hỏng. Còn <code>w3</code> cho thấy điều tinh vi hơn: nhân vẫn là bản cũ nên bản vá chưa có hiệu lực, và <code>ip_forward</code> chưa bền sẽ bắt bạn ở lần khởi động lại thật sự.</p>
<p>Để chắc mọi tệp dữ liệu của bài không lỗi thụt lề, chương trình cuối đọc lại tất cả bằng js-yaml:</p>
<pre><code class="language-bash">node chay/cka-3-4-them-bot-node/06-doc-lai.mjs</code></pre>
<div class="out">dan-node.yaml      OK  khoá: policy, nodes[4], startAt, stopAt
ke-hoach.yaml      OK  khoá: nodes, pods[10], pdbs[2], plans[3], etcd
sau-reboot.yaml    OK  khoá: target, nodes[4]
ung-vien.yaml      OK  khoá: cluster, candidates[6]</div>

<h3>7. Chạy thử từng bước trên ba máy ảo của bạn</h3>
<p>Cần cụm kubeadm ba máy dựng ở chương 2 (hoặc <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> cho máy ảo). Hai việc đầu cần một máy thứ tư (hoặc tận dụng w2 sau khi gỡ). Mọi lệnh là loại 2 — không có output giả.</p>
<ol>
<li><strong>Kiểm trước.</strong> Trên máy sắp thêm: <code>uname -r</code>, <code>swapon --show</code>, <code>systemctl is-active containerd</code>, <code>kubelet --version</code>; so với <code>kubectl version</code> trên control plane. Ghi lại bằng một bảng giống output của chương trình 02.</li>
<li><strong>Thêm.</strong> Tạo lệnh join mới (mục 2.2), chạy trên máy mới, gắn nhãn role, kiểm cột VERSION.</li>
<li><strong>Thử "chết".</strong> Trước khi gỡ, tạo một pod trần: <code>kubectl run lone --image=busybox:1.36 --restart=Never -- sleep 3600</code>. Sau khi drain node chứa nó (không có <code>--force</code>) hãy quan sát drain từ chối, ghi lại thông báo.</li>
<li><strong>Gỡ.</strong> Theo mục 3.1: drain → reset → delete → dọn. Sau đó chạy lại <code>kubectl get nodes</code> vài lần trong một phút để xem node có "sống lại" không.</li>
<li><strong>Vá và khởi động lại tay một node</strong> theo thứ tự: drain → <code>sudo reboot</code> → chờ Ready → kiểm theo bảng mục 6 → uncordon.</li>
<li><strong>(Tuỳ chọn) kured</strong> như mục 5.2, chỉ trên máy ảo lab.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> bước 3: drain in lỗi nói rằng có pod không do controller quản lý và liệt kê <code>lone</code> (nó từ chối, node vẫn cordon); bước 4: sau <code>reset</code> + <code>delete node</code>, <code>get nodes</code> không còn node đó và không tự xuất hiện lại; bước 5: node đi qua <code>NotReady</code> rồi <code>Ready</code>. <strong>Đạt khi:</strong> bạn có một tệp ghi lại các lệnh đã gõ theo đúng thứ tự cùng giờ bắt đầu/kết thúc.</p></div>

<h3>8. Tác vụ kiểu đề thi (bài tập luyện tự soạn, không phải đề thi thật)</h3>
<p><strong>Tác vụ A (gợi ý 6 phút).</strong> Cụm có control plane <code>cp1</code> và worker <code>w1</code>, <code>w2</code>. Máy <code>w3</code> đã cài sẵn kubeadm/kubelet/containerd cùng phiên bản. Hãy đưa <code>w3</code> vào cụm bằng một token hết hạn sau 2 giờ, gắn cho nó nhãn role worker, và chứng minh nó Ready. <em>Lời giải:</em></p>
<pre><code class="language-bash">sudo kubeadm token create --ttl 2h --print-join-command
sudo kubeadm join &lt;CONTROL_PLANE_ENDPOINT&gt;:6443 --token &lt;TOKEN&gt; --discovery-token-ca-cert-hash sha256:&lt;HASH&gt;
kubectl get nodes
kubectl label node w3 node-role.kubernetes.io/worker=</code></pre>
<p>Lưu ý: dòng 1 chạy trên <code>cp1</code>, dòng 2 chạy trên <code>w3</code> bằng root với giá trị thật dòng 1 in ra; dòng 3–4 chạy trên <code>cp1</code>. Kiểm: cột STATUS của w3 là <code>Ready</code>, cột ROLES có <code>worker</code>.</p>
<p><strong>Tác vụ B (gợi ý 8 phút).</strong> Gỡ <code>w2</code> khỏi cụm sao cho pod ứng dụng không mất (trừ DaemonSet) và máy không còn là node. <em>Lời giải:</em></p>
<pre><code class="language-bash">kubectl get pdb -A
kubectl drain w2 --ignore-daemonsets --delete-emptydir-data
ssh w2 sudo kubeadm reset -f
kubectl delete node w2
kubectl get nodes
kubectl get pods -A -o wide</code></pre>
<p>Kiểm: <code>get nodes</code> không còn w2; <code>get pods -A -o wide</code> không còn pod ứng dụng nào ở <code>Pending</code>. Nếu drain đứng yên, đọc lại mục 3.2 và bài 3.3 — đừng vội <code>--disable-eviction</code>.</p>

<h3>9. Nếu… thì sao</h3>
<ul>
<li><strong>Nếu token hết hạn đúng lúc join?</strong> Tạo token mới (mục 2.2); token cũ không cứu được. Muốn tránh, đặt <code>--ttl</code> vừa đủ cho cả buổi làm việc.</li>
<li><strong>Nếu drain xong nhưng quên uncordon?</strong> Node vẫn <code>SchedulingDisabled</code>, scheduler không xếp pod mới lên; cụm "ít chỗ" một cách âm thầm. Bảng mục 6 có dòng đầu tiên chính vì chuyện này.</li>
<li><strong>Nếu kubelet không lên sau reboot?</strong> Thủ phạm số một là swap bật lại (bài 2.1), kế đó là cgroup driver lệch hoặc containerd không tự chạy. Bắt đầu bằng <code>journalctl -u kubelet</code> (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-3-log-journalctl">Linux 10.3</a>), rồi sang <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">bài 10.2</a>.</li>
<li><strong>Nếu cả ba control plane cần reboot cùng đêm?</strong> Làm từng cái một và kiểm <code>readyz</code> cùng sức khoẻ etcd <em>giữa</em> hai lần; đợi cái trước khoẻ hẳn. Đừng để tự động hoá rút luôn hai cái.</li>
<li><strong>Nếu bản vá làm hỏng mạng?</strong> Bạn chỉ biết nhờ "canary": vá một node trước, quan sát (pod giao tiếp được không), rồi mới tiếp. Vụ Datadog 08/03/2023 ở mục 5.3 là lý do.</li>
</ul>

<h3>10. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy trên <strong>một VPS</strong> với Docker Compose, không có cụm. "Thêm node" không tồn tại; "vá hệ điều hành" là: chọn giờ vắng, báo trước, vá, <code>reboot</code>, rồi kiểm các container đã lên lại và smoke-test các route cốt lõi trả đúng (cửa kiểm sau deploy, như đã ghi trong tình huống thật của dự án). Với một máy duy nhất, khởi động lại <em>là</em> một lần ngắt phục vụ có kế hoạch — và như vậy là đủ cho quy mô đó. Sự cố 18/08/2026 (build xanh nhưng API chết 502 khoảng bảy phút) nhắc cùng một ý: "lệnh chạy xong" không phải "hệ thống khoẻ", nên cần chốt kiểm — đó chính là tinh thần danh sách mục 6.</p>
<p><strong>Khi nào mới đáng?</strong> Khi có <em>từ hai máy trở lên</em> chạy cùng một dịch vụ <em>và</em> mỗi dịch vụ quan trọng có từ hai bản <em>và</em> có readiness đúng. Thiếu một trong ba, quy trình drain/kured chỉ là thủ tục thêm; còn nếu bạn chỉ có một VPS và muốn giảm ngắt, mua thêm máy thứ hai và đặt load balancer trước còn hữu ích hơn kured.</p>

<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Thêm/gỡ node là phiếu thay đổi (change request):</strong> ghi node nào, giờ nào, ai trực, cách quay lại. Cụm tự host ở ngân hàng/khách hàng doanh nghiệp thường có lịch bảo trì cố định.</li>
<li><strong>Máy dựng bằng ảnh/kịch bản (infrastructure as code — hạ tầng bằng mã), không dựng tay:</strong> node mới sinh từ cùng một nguồn, thêm node chỉ là chạy lại và <code>join</code>; chủ đề của khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn).</li>
<li><strong>Vá theo đợt:</strong> staging trước, rồi một node production, quan sát, rồi mới cả đội; cửa sổ vá có giờ cố định, ngoài giờ đó không khởi động lại.</li>
<li><strong>Control plane làm riêng:</strong> thường có người trực, kiểm etcd giữa các lần. Cụm managed (EKS/GKE/AKS) thì phía nhà cung cấp vá control plane, nhưng đội bạn vẫn lo vá/thay node, PDB và add-on.</li>
<li><strong>Nối giám sát vào bảo trì:</strong> cảnh báo chặn tự động hoá, bảng thời gian drain được gửi vào kênh trực (xem khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</li>
<li><strong>Intern DevOps tuần đầu thường được:</strong> theo một lần thay node ở staging dưới sự kèm của người trực; chạy các lệnh chỉ-đọc (<code>get nodes -o wide</code>, <code>get pdb -A</code>); điền phiếu kiểm sau bảo trì bằng lời của mình. Không được tự gõ <code>delete node</code> ở production.</li>
</ul>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Thêm một worker vào cụm kubeadm có sẵn thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> chuẩn bị máy giống các node khác (swap tắt, containerd, đúng phiên bản kubelet); trên control plane chạy <code>kubeadm token create --print-join-command</code>; chạy lệnh in ra trên máy mới; kiểm <code>kubectl get nodes</code> tới khi Ready (cần CNI).</li>
<li><em>Đào sâu:</em> "Token hết hạn thì sao, và mã băm để làm gì?" — tạo token mới; mã băm cho node tin đúng CA của cụm (bài 2.2).</li>
<li><em>Lỗi hay gặp:</em> quên kiểm phiên bản kubelet; dùng token vô hạn "cho tiện".</li>
</ul>
<p><strong>Câu 2 (fresher/1–2 năm): "Gỡ một worker an toàn: các bước và thứ tự?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> kiểm sức chứa và PDB; <code>drain --ignore-daemonsets --delete-emptydir-data</code>; <code>kubeadm reset</code> trên máy; <code>kubectl delete node</code>; dọn CNI/iptables nếu dùng lại máy.</li>
<li><em>Đào sâu:</em> "Vì sao reset trước delete?" — để kubelet không tự đăng ký lại; "Pod trần thì sao?" — mất hẳn, phải hỏi chủ.</li>
<li><em>Lỗi hay gặp:</em> nói "chỉ cần <code>kubectl delete node</code>" — pod không được di dời êm, máy vẫn chạy kubelet.</li>
</ul>
<p><strong>Câu 3 (1–2 năm): "Cụm 20 node cần khởi động lại sau bản vá nhân. Bạn làm thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> từng node một: cordon + drain (PDB bảo vệ), khởi động lại, kiểm Ready và danh sách sau bảo trì, uncordon. Tự động hoá bằng kured với khung giờ và cảnh báo chặn; control plane làm riêng, từng cái và kiểm etcd.</li>
<li><em>Đào sâu:</em> "Vì sao một node mỗi lúc?" — giữ sức chứa và đa số etcd; "kured không chặn được gì?" — nó không biết ứng dụng một bản hay bản vá làm vỡ mạng.</li>
<li><em>Lỗi hay gặp:</em> khởi động lại cả đội cùng lúc; bỏ qua PDB.</li>
</ul>
<p><strong>Câu 4 (3+ năm): "Một control plane trong cụm 3 control plane (etcd chồng) chết hẳn. Làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> xác nhận cụm còn đa số (2/3), gỡ thành viên etcd chết từ một control plane khoẻ (<code>etcdctl member list</code>, rồi <code>etcdctl member remove &lt;ID&gt;</code> kèm <code>--endpoints/--cacert/--cert/--key</code>; nếu máy còn chạy thì <code>kubeadm reset</code> trên nó tự làm việc này), rồi <code>kubectl delete node</code>, dựng control plane mới rồi join bằng <code>--control-plane --certificate-key &lt;KEY&gt;</code> (khoá lấy từ <code>kubeadm init phase upload-certs --upload-certs</code>, hạn 2 giờ); kiểm sức khoẻ etcd giữa các bước.</li>
<li><em>Đào sâu:</em> "Nếu cụm chỉ còn 1/3?" — mất đa số, phải khôi phục từ snapshot (chương 4).</li>
<li><em>Lỗi hay gặp:</em> bỏ qua việc gỡ thành viên cũ, để etcd chờ một thành viên không bao giờ về.</li>
</ul>

<h3>13. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li>Nâng cấp node worker theo đợt: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a>; drain, PDB: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a>.</li>
<li>Taint và vì sao DaemonSet vẫn chạy trên node bị rào: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-7-2-taint-toleration">bài 7.2</a> (sẽ học kỹ).</li>
<li>Khôi phục khi mất đa số etcd: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a> (sẽ học kỹ).</li>
<li>Node NotReady sau khởi động lại: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">bài 10.2</a> (sẽ học kỹ).</li>
<li>Lab chương 3 áp quy trình này vào mốc dự án của bạn: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-5-lab">bài 3.5</a>.</li>
<li>Lý thuyết đa số bỏ phiếu (Raft) sâu hơn: khoá <a href="/courses/distributed-systems">Distributed Systems</a> (đang soạn).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lần lượt <code>01-chung-chi-node.mjs</code> đến <code>06-doc-lai.mjs</code> trong <code>chay/cka-3-4-them-bot-node/</code> và đọc từng output.</li>
<li>Mở <code>ung-vien.yaml</code>, thêm một máy <code>w9</code> với <code>kubelet: 1.35.2</code>, <code>swapOn: false</code>, các trường còn lại giống <code>w3</code>; <strong>đoán trước</strong> kết luận rồi chạy <code>02-join-truoc-kiem.mjs</code>.</li>
<li>Mở <code>ke-hoach.yaml</code>, đổi <code>minAvailable</code> của <code>api</code> từ 2 xuống 1, chạy lại <code>03-ke-hoach-go.mjs</code>; ghi lại dòng nào về PDB biến mất, và kế hoạch <code>go-w2</code> có thành "GỠ ĐƯỢC" không (và vì sao).</li>
<li>Trong <code>dan-node.yaml</code> đổi khung giờ thành <code>02:00</code>–<code>04:00</code>, chạy <code>04-reboot-dieu-phoi.mjs</code>; w3 có được làm đêm nay không?</li>
<li>Nếu có ba máy ảo: làm bước 1–5 của mục 7 và lưu lại các lệnh theo thứ tự.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 cho kết luận <code>CÓ LƯU Ý</code> (không phải <code>CHẶN</code>), bước 3 cho thấy dòng PDB của <code>api</code> không còn nhưng <code>go-w2</code> vẫn <strong>KHÔNG GỠ ĐƯỢC</strong> vì thiếu chỗ cho <code>web-b</code>, và bước 4 cho w3 chuyển sang <code>xong</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">join token (mã gia nhập)</span><span class="v">Chuỗi có hạn cho phép một máy mới xin vào cụm; tạo bằng <code>kubeadm token create</code>.</span></div>
<div class="kv"><span class="k">drain / cordon / uncordon (rút pod / rào / gỡ rào)</span><span class="v">Ba lệnh đưa node ra khỏi và trả lại cụm; chi tiết ở bài 3.3.</span></div>
<div class="kv"><span class="k">kubeadm reset (đặt lại máy)</span><span class="v">Gỡ những gì kubeadm đã ghi lên máy; không dọn CNI và iptables.</span></div>
<div class="kv"><span class="k">kured (daemon khởi động lại cho Kubernetes)</span><span class="v">DaemonSet khởi động lại node có điều phối: một node mỗi lúc, có khung giờ, có thể bị cảnh báo chặn.</span></div>
<div class="kv"><span class="k">sentinel file (tệp báo hiệu)</span><span class="v">Tệp như <code>/var/run/reboot-required</code> báo máy cần khởi động lại.</span></div>
<div class="kv"><span class="k">canary (nhóm thử trước)</span><span class="v">Làm thay đổi trên vài node trước, quan sát rồi mới mở rộng.</span></div>
<div class="kv"><span class="k">quorum (đa số bỏ phiếu)</span><span class="v">⌊n/2⌋+1 thành viên etcd; mất đa số là cụm không ghi được.</span></div>
<div class="kv"><span class="k">version skew (độ lệch phiên bản)</span><span class="v">Mức chênh phiên bản được phép giữa kubelet và apiserver.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thêm node: kiểm phiên bản, tên, swap, cgroup driver, đồng hồ, hạn token <em>trước</em>, rồi join bằng token vừa tạo (<code>--ttl</code> vừa đủ).</li>
<li>Gỡ node: kiểm kế hoạch (sức chứa, pod trần, PDB) → drain → <code>kubeadm reset</code> → <code>delete node</code> → dọn CNI/iptables.</li>
<li>Thay node: thêm máy mới trước, gỡ máy cũ sau — sức chứa và khả năng chịu lỗi etcd không bao giờ tụt.</li>
<li><code>delete node</code> không thu hồi chứng chỉ client của kubelet; đĩa của node đã gỡ không được vứt nguyên vẹn.</li>
<li>Vá nhân cần khởi động lại; làm từng node một, trong khung giờ, có PDB và cảnh báo chặn — kured tự động hoá đúng việc đó nhưng không biết etcd hay bản vá có hỏng mạng không.</li>
<li>Bảo trì chỉ xong khi danh sách kiểm sau bảo trì xanh hết, và bạn ghi được kết quả.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Trang chính thức: join node và mục dọn cụm (thứ tự drain, reset, delete node).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Luật drain, eviction và PodDisruptionBudget — nền của mọi quy trình khởi động lại có điều phối.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Phiên bản kubelet nào được vào cụm có apiserver bản nào.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes thật, gồm vụ Datadog 08/03/2023 nhắc ở mục 5.3.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: The upgrade night dossier + 🛠 Project milestone 3|||3.5 — 🧪 Lab 3: Hồ sơ đêm nâng cấp + 🛠 Mốc dự án 3",
      slug: "cka-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 3: chạy bộ kiểm chéo 15 phép trên hồ sơ nâng cấp cụm LabFlow 1.36 lên 1.37, tìm 15 lỗi trong bản hỏng, chạy sổ tay đêm nâng cấp qua máy trạng thái (thứ tự kubeadm, cờ drain, PDB, sức chứa), sinh manifest thật bằng kubectl, ước lượng cửa sổ bảo trì, rồi làm Mốc dự án 3: một lần nâng minor thật trên ba máy ảo có drain từng worker và vòng probe đo gián đoạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Lab + Project milestone 3</span>
<h2>The LabFlow upgrade night, 1.36 to 1.37: cross-check the dossier, run the runbook on a simulator, then do it for real on three virtual machines — Project milestone 3</h2>
<p class="lead">The four lessons of chapter 3 taught the pieces: the version skew rules, upgrading with kubeadm, drain/cordon, and adding or removing nodes. This lab joins them into ONE working night. You will run a cross-check (15 checks) over an "upgrade dossier" kept in Git, find the 15 faults in the broken copy, run the upgrade-night runbook through a state machine (step order, drain flags, PodDisruptionBudget, spare capacity on the remaining nodes), let a real kubectl generate the test application manifests, estimate the maintenance window — and then upgrade your own three-node cluster from 1.36 to 1.37 for real, draining while you measure whether the application is interrupted. That is project milestone 3 of the LabFlow cluster.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-3-5-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-3-5-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 3: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">lesson 3.1</a> (the kubelet may not be newer than kube-apiserver, kubectl within ±1, one minor version per hop, scanning for removed APIs), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">lesson 3.2</a> (first control plane: kubeadm → plan → apply; then drain → kubelet → restart → uncordon; static pods get regenerated), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">lesson 3.3</a> (what drain does inside, DaemonSet/emptyDir/bare pods, PDB) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">lesson 3.4</a> (join tokens, removing and replacing nodes, OS patching, the post-maintenance checklist). This lab does NOT teach them again: it uses all four at once, and every check names its lesson — go back to that lesson wherever you stumble. The Pod/Deployment basics are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — The cluster architecture in one picture</a>.</p></div>

<h3>1. The brief: the upgrade-night ticket</h3>
<p class="note-ct">Illustrative scenario (not a real event): the mentor on a client project that self-hosts Kubernetes gives a DevOps intern a ticket — "The lab cluster is on 1.36 and the team wants 1.37 in the 02:00–04:00 maintenance window. I do not want to hear 'I typed what the tutorial said'. Before that night, hand in the upgrade dossier in Git and the result of the checks; after it, hand in evidence: every node on the new version, no node left cordoned, the test application not interrupted, and a before/after snapshot." This is the typical shape of week-one work: done on a staging cluster, reviewed by someone, with evidence worth more than the promise "I did it".</p>
<p>You do eight jobs. Each one revisits part of chapter 3:</p>
<table><thead><tr><th>Lesson</th><th>Idea already learned</th><th>Check / program in this lab</th></tr></thead><tbody>
<tr><td>3.1</td><td>one minor version per hop; kubectl ±1; scan for removed APIs</td><td><code>01</code> R01–R03; <code>05</code> M1, M2</td></tr>
<tr><td>3.2</td><td>nodes Ready, swap off, etcd backup, apt repository, control plane → worker order, certificates renewed</td><td><code>01</code> R04–R06, R14; <code>02</code> (the whole runbook); <code>05</code> M7, M8</td></tr>
<tr><td>3.3</td><td>drain needs the right flags; PDB; bare pods; replacement pods need room</td><td><code>01</code> R07–R11; <code>02</code> drain steps; <code>03</code>; <code>07</code>; <code>05</code> M3–M6</td></tr>
<tr><td>3.4</td><td>add before remove; secrets stay out of Git; post-maintenance checks</td><td><code>01</code> R12, R13; <code>02</code> verify steps</td></tr>
<tr><td>Team convention</td><td>change request, on-call people, window length</td><td><code>01</code> R06, R14, R15; <code>04</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the good dossier</span><span class="lz-d"><code>01</code> on <code>tot/</code>: 15 checks, 0 faults</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the faults in the broken one</span><span class="lz-d"><code>01</code> on <code>hong/</code>: 15 faults + 1 warning</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the runbook</span><span class="lz-d"><code>02</code>: the state machine runs the good and the broken runbook</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Real manifests + window</span><span class="lz-d"><code>03</code> real kubectl, <code>04</code> minutes estimate</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Upgrade for real</span><span class="lz-d">three VMs: backup → cp1 → w1 → w2, draining while probing</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Measure, grade, hand in</span><span class="lz-d"><code>05</code> grades the dossier you measured; tag <code>moc-3</code></span></div>
</div>
<div class="callout ok"><p><strong>What you need to run the code in this lesson:</strong> Node 22 or newer, the <code>js-yaml</code> package (<code>npm install js-yaml@4</code> in your working folder) and <code>kubectl</code> on PATH (the client part only — program <code>03</code> points <code>KUBECONFIG</code> at an empty file so no cluster is touched). The code is written for the paths <code>chay/cka-3-5-lab/…</code> of the lesson repository; save the same layout on your machine. The output printed here was produced on the authoring machine (macOS arm64, Node 26.8.1, kubectl v1.34.1, 10 Dec 2026) — your versions will differ but the shape is the same. Section 8 runs on your three virtual machines (<code>cp1</code>, <code>w1</code>, <code>w2</code> — see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>) and the cluster you built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">lesson 2.6</a>, currently on 1.36.x.</p></div>
<div class="callout warn"><p><strong>Three kinds of content in this lesson — do not mix them up:</strong> (1) <em>run for real on the authoring machine</em>: a client-only <code>kubectl</code> generates manifests, <code>js-yaml</code> reads them back, the real <code>kubectl drain --help</code> verifies flag names — these have an "output" block; (2) <em>simulations</em>: <code>01</code>, <code>02</code>, <code>04</code>, <code>05</code>, <code>07</code> run in Node, their first line always says "MÔ PHỎNG (… thật)" (simulation, not the real thing), and they are NOT kubeadm or kubectl; (3) <em>commands for you to type on the three VMs</em> in section 8 — the authoring machine has no cluster, so there is no output, only a description of what you should see and a pass criterion.</p></div>
<h3>✅ Required tasks</h3>
<ol>
<li>Save <code>lib.mjs</code>, <code>01-kiem-ke-hoach.mjs</code> and the folders <code>tot/</code>, <code>hong/</code>. In a README (3–4 lines) write what each check R01–R15 protects, which lesson of chapter 3 it belongs to, and whether it is a <em>rule from the Kubernetes documentation</em> or a <em>team convention</em>.</li>
<li>Run <code>01</code> on <code>hong/</code> (output in section 4). For EACH ✗ line write one sentence "the symptom I would see on the cluster" and one sentence "where I fix it". Only then compare with the model solution at the end.</li>
<li>Run <code>02</code> on <code>hong/ke-hoach.yaml</code>: among the 17 failing lines (26 error messages) point out SIX root causes, then fix the file into <code>ke-hoach-cua-toi.yaml</code> until it runs with 0 faults.</li>
<li>Run <code>03</code> and <code>04</code>; change the numbers in <code>gia-dinh-thoi-gian.yaml</code> to match your VMs and recompute one line by hand.</li>
<li>Upgrade the real cluster on the three VMs (section 8): from 1.36.x to 1.37.x, draining each worker with a PDB protecting the application, with the probe loop running throughout.</li>
<li>Fill in <code>ho-so-moc3.yaml</code> from real measurements and run <code>05-cham-moc3.mjs</code> until it shows 10/10 (or explain exactly where you lost points).</li>
<li>Do the two CKA-style tasks of section 10 within the suggested time.</li></ol>

<h3>2. What an upgrade dossier is, and why cross-check</h3>
<p>An <strong>upgrade dossier</strong> here is three files side by side in Git: <code>cum.yaml</code> (a snapshot of cluster state: versions, whether nodes are Ready, swap, backup), <code>ung-dung.yaml</code> (the applications running: replica counts, CPU requests, PDBs, which node each sits on) and <code>ke-hoach.yaml</code> (the step-by-step runbook plus on-call people plus a rollback plan). Each file can be "valid" on its own and still fail when combined: the runbook has a drain step but misses the flag for the <code>web</code> application's emptyDir; the PDB of <code>api</code> is valid, but together with the replica count it never lets a single pod be evicted. A <strong>cross-check</strong> puts the sheets side by side and asks "do the places where they promise each other line up?". Analogy: before a flight the pilot does not just look at "a nice aircraft" — they compare the fuel sheet, the weather sheet and the flight plan with each other. One correct sheet is not enough; three sheets must agree.</p>
<p>The <code>cum.yaml</code> of the good dossier — <em>a snapshot the lesson invented</em>, not read from a real machine; on your machine each field is obtained by one command in section 8. Two fields deserve attention: <code>apiBiGo</code> (lesson 3.1: have you scanned the manifest repository for removed APIs) and <code>chinhSach.backupMaxHours</code> (a <em>team convention</em>, not a Kubernetes rule — lesson 3.2 only says "backups are best practice"; the 24-hour figure is the team's own choice):</p>
<pre><code class="language-yaml"># Hồ sơ nâng cấp LabFlow — BẢN TỐT. Mọi số trong tệp do bài TỰ ĐẶT (không đọc từ máy thật);
# trên máy bạn, mỗi trường lấy bằng một lệnh (mục 8 của bài).
cluster: labflow
doiPhienBan: { tu: 1.36.8, den: 1.37.4 }   # bản vá lấy từ trang Releases đọc ngày 10/12/2026 (như bài 3.2)
kubectlMay: 1.36.8                          # kubectl trên máy của người đi nâng cấp
kho: v1.36                                  # dòng kho apt đang trỏ trên các node (bài 3.2 mục 4)
apiBiGo: { daQuet: true, conLai: 0 }        # đã quét kho manifest tìm apiVersion bị gỡ (bài 3.1)
etcdBackup: { taken: true, ageHours: 3, offNode: true }
chinhSach: { backupMaxHours: 24 }           # QUY ƯỚC CỦA ĐỘI, không phải luật Kubernetes
nodes:
  - { name: cp1, role: control-plane, ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 2000 }
  - { name: w1,  role: worker,        ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 4000 }
  - { name: w2,  role: worker,        ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 4000 }</code></pre>
<p>The cluster at the start, on the same three machines as lesson 0.1 (CPU is <em>requests</em> in millicores; the dossier only needs these numbers to compute capacity):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">cp1 — control plane</span><span class="lz-v">kubelet 1.36.8 · 2000m CPU allocatable · runs coredns (1 replica), cni-agent · takes no application pods</span></div>
<div class="lz-layer"><span class="lz-k">w1 — worker</span><span class="lz-v">kubelet 1.36.8 · 4000m CPU allocatable · api ×1, web ×1, coredns ×1, cni-agent</span></div>
<div class="lz-layer"><span class="lz-k">w2 — worker</span><span class="lz-v">kubelet 1.36.8 · 4000m CPU allocatable · api ×2, web ×1, cni-agent</span></div>
</div>

<h3>3. Starter code 1 — 01-kiem-ke-hoach.mjs: fifteen cross-checks</h3>
<p>The program reads the three files in the folder you name (<code>tot</code> or <code>hong</code>) and runs 15 checks. Each prints <code>✓</code>/<code>✗</code>, the R code, the chapter-3 lesson and the <em>source of the rule</em>: "tài liệu" (documentation — it is on kubernetes.io) or "quy ước đội" (team convention — the company's own). R08 is a warning (<code>!</code>), not counted as a fault: a single-replica application is interrupted by a drain, but some teams accept that.</p>
<p><strong>Counting so it adds up (do not mis-grade the rubric):</strong> "15 checks" means 15 lines that can be ✗ = R01–R07 and R09–R15, with R06 split into R06a and R06b (R08 is a warning, so it is not among the 15). The table below puts R04+R05 and R14+R15 on one row for brevity, but the program prints them as separate lines — which is why <code>hong/</code> has exactly "15 faults, 1 warning".</p>
<table><thead><tr><th>Code</th><th>Lesson</th><th>Check</th></tr></thead><tbody>
<tr><td>R01</td><td>3.1</td><td>only one minor version is upgraded</td></tr>
<tr><td>R02</td><td>3.1</td><td>the kubectl on the upgrading machine is within ±1 of the apiserver (before and after)</td></tr>
<tr><td>R03</td><td>3.1</td><td>the manifest repository was scanned for removed APIs and none remain</td></tr>
<tr><td>R04, R05</td><td>3.2</td><td>every node Ready; swap off</td></tr>
<tr><td>R06a, R06b</td><td>3.2</td><td>an etcd backup exists, is newer than the team threshold, and sits OUTSIDE the control-plane node</td></tr>
<tr><td>R07</td><td>3.3</td><td>the PDB allows evicting at least one pod (replicas − minAvailable ≥ 1, or maxUnavailable ≥ 1)</td></tr>
<tr><td>R08</td><td>3.3</td><td>(warning) a single-replica application</td></tr>
<tr><td>R09</td><td>3.3</td><td>bare pods (no controller) must be on the "accept loss" list</td></tr>
<tr><td>R10</td><td>3.3</td><td>each drain step has all the flags needed for the pods on that node</td></tr>
<tr><td>R11</td><td>3.3</td><td>draining each worker: do the replacement pods have somewhere to be scheduled</td></tr>
<tr><td>R12</td><td>3.4</td><td>if nodes are replaced: add the new node first, remove the old one after</td></tr>
<tr><td>R13</td><td>3.4</td><td>no join token or <code>certificateKey</code> in files that will go into Git</td></tr>
<tr><td>R14, R15</td><td>3.2 / team</td><td>on-call people + a rollback plan; a change-request ID and a maintenance window</td></tr>
</tbody></table>
<p>Two checks are worth reading as code because they are where beginners think wrongly. R07 is just a subtraction, but it is exactly what makes <code>kubectl drain</code> repeat "will retry after 5s" forever (lesson 3.3): if <code>replicas − minAvailable &lt; 1</code> the API refuses every eviction. R10 shares the <code>drain()</code> function in <code>lib.mjs</code> with the simulator — which means the static check and the runbook run the same rule:</p>
<pre><code class="language-javascript">// R07 3.3 — PDB phải cho phép đuổi ít nhất 1 pod
const chan = app.apps.filter((a) =&gt; a.pdb &amp;&amp; (a.pdb.minAvailable !== undefined ? a.replicas - a.pdb.minAvailable : a.pdb.maxUnavailable) &lt; 1);
R('R07', '3.3', 'tài liệu', chan.map((a) =&gt; &#96;PDB của &#36;{a.name} (replicas=&#36;{a.replicas}, &#36;{a.pdb.minAvailable !== undefined ? 'minAvailable=' + a.pdb.minAvailable : 'maxUnavailable=' + a.pdb.maxUnavailable}) không bao giờ cho đuổi pod&#96;).join('; ') || null);
…
// R10 3.3 — mỗi bước drain phải có đủ cờ cần cho pod trên node đó
const s0 = khoiTao(cum, app); const thieu = [];
for (const b of kh.buoc.filter((x) =&gt; x.op === 'drain')) {
  const r = drain(structuredClone(s0), app, b.node, b.flags ?? [], kh.chapNhanMat ?? []);
  for (const l of r.loi.filter((x) =&gt; /thiếu --/.test(x))) thieu.push(&#96;drain &#36;{b.node}: &#36;{l.replace(/^.*— /, '')}&#96;);
}
R('R10', '3.3', 'tài liệu', thieu.join('; ') || null);</code></pre>
<p>Run it on the good copy first. Expectation: every ✓ and "0 lỗi" (0 faults). If the good copy is not clean, the checker is broken, not the dossier:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/01-kiem-ke-hoach.mjs tot
node chay/cka-3-5-lab/01-kiem-ke-hoach.mjs hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc tệp trong tot/ và so với luật bài 3.1–3.4; không chạm máy nào.
Hồ sơ: tot/  1.36.8 → 1.37.4

✓ R01  [bài 3.1, tài liệu] ổn
✓ R02  [bài 3.1, tài liệu] ổn
✓ R03  [bài 3.1, tài liệu] ổn
✓ R04  [bài 3.2, tài liệu] ổn
✓ R05  [bài 3.2, tài liệu] ổn
✓ R06a [bài 3.2, quy ước đội] ổn
✓ R06b [bài 3.2, quy ước đội] ổn
✓ R07  [bài 3.3, tài liệu] ổn
✓ R09  [bài 3.3, tài liệu] ổn
✓ R10  [bài 3.3, tài liệu] ổn
✓ R11  [bài 3.3, tài liệu] ổn
✓ R12  [bài 3.4, tài liệu] ổn
✓ R13  [bài 3.4, tài liệu] ổn
✓ R14  [bài 3.2, quy ước đội] ổn
✓ R15  [quy ước đội] ổn

0 lỗi</div>
<p>Reading the result: the first line says outright that this is a simulation reading files and touching no machine. The "team convention" checks (R06a, R06b, R14, R15) are green too — but if your team has no such convention they are only suggestions, while the "documentation" checks are not negotiable.</p>

<h3>4. Fault-finding exercise: the fifteen faults of hong/</h3>
<p>The <code>hong/</code> copy plants faults on purpose, each rooted in one lesson of chapter 3. Run the same program on the broken folder and do <em>not</em> read the model solution yet:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc tệp trong hong/ và so với luật bài 3.1–3.4; không chạm máy nào.
Hồ sơ: hong/  1.35.12 → 1.37.4

✗ R01  [bài 3.1, tài liệu] nhảy 2 bản minor (1.35.12 → 1.37.4); kubeadm chỉ nâng từng bản một
✗ R02  [bài 3.1, tài liệu] kubectl 1.33.0 lệch 2 bản so với apiserver 1.35.12 (luật ±1)
✗ R03  [bài 3.1, tài liệu] chưa quét kho manifest tìm apiVersion bị gỡ
✗ R04  [bài 3.2, tài liệu] w1 chưa Ready
✗ R05  [bài 3.2, tài liệu] w2 đang bật swap
✗ R06a [bài 3.2, quy ước đội] bản sao lưu 72 giờ tuổi &gt; 24 giờ
✗ R06b [bài 3.2, quy ước đội] bản sao lưu nằm trên chính node control plane — mất node là mất cả hai
✗ R07  [bài 3.3, tài liệu] PDB của api (replicas=3, minAvailable=3) không bao giờ cho đuổi pod
✗ R09  [bài 3.3, tài liệu] pod trần debug-shell (trên w2) sẽ mất vĩnh viễn khi drain --force, chưa ai chấp nhận
✗ R10  [bài 3.3, tài liệu] drain cp1: thiếu --ignore-daemonsets; drain w1: thiếu --delete-emptydir-data; drain w2: thiếu --force
✗ R11  [bài 3.3, tài liệu] drain w1: pod thay thế của report cần 3000m nhưng không node nào đủ chỗ → Pending (ứng dụng thiếu bản)
✗ R12  [bài 3.4, tài liệu] thay w2 bằng w3 theo thứ tự [go,them] — phải thêm node mới và đợi Ready trước khi gỡ node cũ
✗ R13  [bài 3.4, tài liệu] bí mật trong tệp sẽ vào Git: joinToken
✗ R14  [bài 3.2, quy ước đội] không ghi người trực
✗ R15  [quy ước đội] chưa có mã change request / cửa sổ bảo trì
! R08  [bài 3.3, tài liệu] ứng dụng một bản (report) sẽ ngắt khi node chứa nó bị drain

15 lỗi, 1 cảnh báo</div>
<p><strong>Your job:</strong> for each ✗ line write two sentences — (a) the symptom you would see if you upgraded without checking, (b) which file and which line you change. Example for R07: (a) <code>kubectl drain w1</code> repeats "Cannot evict pod … will retry after 5s" forever; the node is cordoned but the <code>api</code> pods go nowhere; (b) <code>ung-dung.yaml</code>: either raise <code>replicas</code> of api to 4 or lower <code>minAvailable</code> to 2 (lesson 3.3 section 5). Note the two groups: "documentation" faults make that step FAIL or hang on a real cluster; "team convention" faults leave the cluster running but take away your safety net when something goes wrong.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "all ✓ means safe".</strong> A static checker only catches what it knows to ask. It does not know the disk of w2 is 98% full, that a firewall blocks port 6443 between two nodes, or that the apt mirror is stale. "0 faults" means "the dossier is consistent with itself and with the rules the lessons taught", not "tonight will certainly be smooth". How to avoid it: treat the checker as the FIRST item of the checklist; after it you still try on a staging cluster and still run the functional check after every hop (lesson 3.2 section 10) — section 12 below says plainly what it can and cannot catch.</p></div>

<h3>5. Starter code 2 — 02-so-tay-dem.mjs: the upgrade-night runbook is a state machine</h3>
<p>A <strong>state machine</strong> is a program that keeps a "snapshot of the cluster state" and, for each step, asks: is this step valid in the current state, and how does it change the state. That is exactly the way of thinking behind a <strong>runbook</strong> (a step-by-step sheet for a repeatable job): step 6 only makes sense if step 5 is done. <code>02</code> keeps the rules of lessons 3.1–3.3: the apt repository must match before installing packages, drain before upgrading the kubelet to a new minor, <code>apply</code> only once on the first control plane, workers use <code>upgrade node</code>, drain is refused when flags are missing or the PDB forbids it, replacement pods need free capacity; after every step it re-checks the skew rule (the kubelet not newer than the apiserver) — this is the <em>simulator's</em> check, not kubeadm's: <code>kubeadm upgrade</code> does not check this skew, the operator keeps it through the control plane → worker order. It IGNORES real etcd, CoreDNS, kube-proxy, networking, time, and everything inside kubeadm.</p>
<p>The good runbook (<code>tot/ke-hoach.yaml</code>, first part: the administrative fields and all ten control-plane steps):</p>
<pre><code class="language-yaml"># Kế hoạch đêm nâng cấp 1.36.8 → 1.37.4 — BẢN TỐT. Thứ tự theo bài 3.2; cờ drain theo bài 3.3.
changeRequest: { id: CR-LABFLOW-0001, cuaSo: "02:00-04:00" }   # mã tự đặt
nguoiTruc: [mentor, thuc-tap-sinh]
keHoachLui: "Khôi phục từ snapshot etcd (chương 4); worker hỏng thì dựng lại bằng kubeadm join (bài 3.4)"
chapNhanMat: []                             # tên pod trần được phép mất khi drain
thayNode: null                              # đêm nay không thay node nào
buoc:
  - { op: etcd-backup, node: cp1 }
  - { op: repo, node: cp1, ver: v1.37 }
  - { op: install-kubeadm, node: cp1, ver: 1.37.4 }
  - { op: plan, node: cp1 }
  - { op: apply, node: cp1, ver: 1.37.4 }
  - { op: drain, node: cp1, flags: [ignore-daemonsets] }
  - { op: install-kubelet, node: cp1, ver: 1.37.4, kubectl: true }
  - { op: restart-kubelet, node: cp1 }
  - { op: uncordon, node: cp1 }
  - { op: verify, node: cp1 }</code></pre>
<p>Run both runbooks, the good one first:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/02-so-tay-dem.mjs tot
node chay/cka-3-5-lab/02-so-tay-dem.mjs hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm hay kubectl thật) — thứ tự theo kubeadm-upgrade + upgrading-linux-nodes; drain theo safely-drain-node.
Sổ tay: tot/ke-hoach.yaml (26 bước), cụm labflow 1.36.8 → 1.37.4

 1. cp1  sao lưu etcd (snapshot)                              ok
 2. cp1  đổi kho apt sang v1.37                               ok
 3. cp1  cài kubeadm 1.37.4                                   ok
 4. cp1  kubeadm upgrade plan                                 ok
 5. cp1  kubeadm upgrade apply v1.37.4                        ok
 6. cp1  kubectl drain --ignore-daemonsets                    ok
 7. cp1  cài kubelet 1.37.4 + kubectl                         ok
 8. cp1  restart kubelet                                      ok
 9. cp1  kubectl uncordon                                     ok
10. cp1  kiểm chức năng (verify)                              ok
11. w1   đổi kho apt sang v1.37                               ok
…
26. w2   kiểm chức năng (verify)                              ok

→ 0 lỗi trong các bước.
Kiểm cuối buổi: tất cả node ở bản đích, không node nào còn cordon, mọi node đã verify</div>
<p>(The lesson shows the first 14 lines and the last 4; run it on your machine to see all 26 steps.) The broken runbook <code>hong/ke-hoach.yaml</code> below misses steps, has a wrong order and wrong drain flags. Note it runs on the <em>broken cluster</em> (currently 1.35.12), so there are also faults in the data — not only in the runbook:</p>
<pre><code class="language-yaml"># Kế hoạch đêm nâng cấp — BẢN HỎNG (cố ý): thiếu đủ thứ, và sổ tay có lỗi thứ tự.
nguoiTruc: []
joinToken: "abcdef.0123456789abcdef"       # token join dán vào tệp sẽ vào Git
chapNhanMat: []
thayNode: { go: w2, them: w3, thuTu: [go, them] }
buoc:
  - { op: repo, node: cp1, ver: v1.37 }
  - { op: install-kubeadm, node: cp1, ver: 1.37.4 }
  - { op: apply, node: cp1, ver: 1.37.4 }
  - { op: install-kubelet, node: cp1, ver: 1.37.4, kubectl: true }
  - { op: drain, node: cp1, flags: [] }
  - { op: restart-kubelet, node: cp1 }
  - { op: uncordon, node: cp1 }
  - { op: install-kubeadm, node: w1, ver: 1.37.4, kubectl: true }
  - { op: upgrade-node, node: w1 }
  - { op: drain, node: w1, flags: [ignore-daemonsets] }
  - { op: install-kubelet, node: w1, ver: 1.37.4 }
  - { op: restart-kubelet, node: w1 }
  - { op: repo, node: w2, ver: v1.37 }
  - { op: install-kubeadm, node: w2, ver: 1.37.4, kubectl: true }
  - { op: apply, node: w2, ver: 1.37.4 }
  - { op: drain, node: w2, flags: [ignore-daemonsets, delete-emptydir-data] }
  - { op: install-kubelet, node: w2, ver: 1.37.4 }
  - { op: restart-kubelet, node: w2 }
  - { op: uncordon, node: w2 }</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm hay kubectl thật) — thứ tự theo kubeadm-upgrade + upgrading-linux-nodes; drain theo safely-drain-node.
Sổ tay: hong/ke-hoach.yaml (19 bước), cụm labflow 1.35.12 → 1.37.4

 1. cp1  đổi kho apt sang v1.37                               ok
 2. cp1  cài kubeadm 1.37.4                                   ok
 3. cp1  kubeadm upgrade apply v1.37.4                        SAI ← chưa sao lưu etcd trước apply (quy ước của đội, bài 3.2 mục 3) | nhảy cóc 1.35.12 → 1.37.4: bỏ qua bản minor là không được hỗ trợ
 4. cp1  cài kubelet 1.37.4 + kubectl                         SAI ← nâng kubelet cp1 lên minor mới khi CHƯA drain
 5. cp1  kubectl drain                                        SAI ← có pod DaemonSet (cni-agent) — thiếu --ignore-daemonsets
 6. cp1  restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 7. cp1  kubectl uncordon                                     SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 8. w1   cài kubeadm 1.37.4 + kubectl                         SAI ← kho apt của w1 đang trỏ v1.35 — không có gói 1.37.4 (bước đổi kho đâu?) | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 9. w1   kubeadm upgrade node                                 SAI ← kubeadm trên w1 là 1.35.12 — cài bản 1.37.4 trước | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
10. w1   kubectl drain --ignore-daemonsets                    SAI ← pod dùng emptyDir (web) — thiếu --delete-emptydir-data | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
11. w1   cài kubelet 1.37.4                                   SAI ← kho apt của w1 đang trỏ v1.35 — không có gói 1.37.4 (bước đổi kho đâu?) | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
12. w1   restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
13. w2   đổi kho apt sang v1.37                               SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
14. w2   cài kubeadm 1.37.4 + kubectl                         SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
15. w2   kubeadm upgrade apply v1.37.4                        SAI ← kubeadm upgrade apply chỉ dành cho control plane ĐẦU TIÊN — w2 là worker (worker dùng "upgrade node") | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
16. w2   kubectl drain --ignore-daemonsets --delete-emptydir-data SAI ← pod không có controller (debug-shell) — thiếu --force | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
17. w2   cài kubelet 1.37.4                                   SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
18. w2   restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver | kubelet w2 1.37.4 MỚI hơn kube-apiserver
19. w2   kubectl uncordon                                     SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver | kubelet w2 1.37.4 MỚI hơn kube-apiserver

→ 26 lỗi trong các bước.
Kiểm cuối buổi:
  ✗ cp1: chưa có bước verify sau khi nâng
  ✗ w1: kubelet đang chạy 1.35.12, chưa tới 1.37.4
  ✗ w1: vẫn đang cordon (SchedulingDisabled)
  ✗ w1: chưa có bước verify sau khi nâng
  ✗ w2: chưa có bước verify sau khi nâng</div>
<p><strong>How to read this long output:</strong> read FROM THE TOP and trust only the first error of each chain. The message saying a cp1 kubelet is newer than kube-apiserver repeats on almost every later step, but it is not a dozen separate faults — it is ONE root cause (step 3 <code>apply</code> was refused so the apiserver stayed at 1.35, while step 4 had already installed kubelet 1.37.4 on cp1) echoing down the page. Fixing the root cause and rerunning is the fastest way, exactly like reading a stack trace. The six root causes of the broken runbook:</p>
<ol>
<li>No etcd backup step before <code>apply</code> (step 3) — a team convention, lesson 3.2 section 3.</li>
<li>Step 3 is also refused because it skips a minor version, 1.35.12 → 1.37.4 (this lies in the <code>doiPhienBan</code> data, same as R01): two hops are needed, 1.35 → 1.36 and then 1.36 → 1.37.</li>
<li>Step 4 installs the new kubelet <em>before</em> draining cp1; step 5 drains cp1 without <code>--ignore-daemonsets</code> (cp1 holds the DaemonSet pod <code>cni-agent</code>).</li>
<li>After the control plane, w1 lacks the apt-repository step (steps 8 and 11 say the apt repository still points at v1.35), which makes step 9 fail too.</li>
<li>w1: drain lacks <code>--delete-emptydir-data</code> (the <code>web</code> application uses emptyDir); and at the end w1 is still cordoned, not uncordoned, not verified.</li>
<li>w2: uses <code>kubeadm upgrade apply</code> on a worker (it should be <code>upgrade node</code>), and its drain lacks <code>--force</code> for the bare pod <code>debug-shell</code>.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing the last error first.</strong> A beginner sees the red line at the bottom (w2), fixes it first, reruns and still sees a page of errors. In a dependency chain, an earlier error corrupts the state for every line below. How to avoid it: always fix the FIRST error, rerun, repeat. On a real cluster it matters even more: if step 4 runs on a real cluster, kubelet 1.37 is installed on a cluster whose apiserver is still 1.35 — a skew violation that kubeadm does not block, and you already pressed the button before you knew.</p></div>

<h3>6. Starter code 3 — 03-manifest-that.mjs: a real kubectl generates the test application and PDBs</h3>
<p>The milestone's test application must be a correct manifest, not typed line by line. Program <code>03</code> calls the <strong>real kubectl</strong> on the authoring machine (client v1.34.1, <code>KUBECONFIG</code> pointing at an empty file so no cluster is touched): <code>kubectl create deployment … --dry-run=client -o yaml</code> generates a Deployment, <code>kubectl set resources … --local</code> adds <code>requests.cpu</code>, and <code>kubectl create poddisruptionbudget … --dry-run=client</code> generates a PDB. It then reads the file back with <code>js-yaml</code> (an indentation error would blow up right there), checks that each PDB allows at least one eviction, and compares the drain flags of the runbook with the real <code>kubectl drain --help</code> — to catch a mistyped flag name before it reaches a cluster. Part C deliberately adds one mistyped flag (<code>--ignore-daemonset</code>, missing the s) so you can see the checker catch it:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/03-manifest-that.mjs
node chay/cka-3-5-lab/04-cua-so-bao-tri.mjs</code></pre>
<div class="out">THẬT (kubectl client, không cần cụm): Client Version: v1.34.1

== A. Đọc lại app-moc3.yaml bằng js-yaml
  apps/v1 Deployment/api replicas=3 image=nginx:1.27 requests.cpu=100m
  policy/v1 PodDisruptionBudget/api minAvailable=2 selector={"app":"api"}
  apps/v1 Deployment/web replicas=2 image=nginx:1.27 requests.cpu=50m
  policy/v1 PodDisruptionBudget/web maxUnavailable=1 selector={"app":"web"}

== B. Mỗi PDB có cho đuổi ít nhất một pod không? (replicas − minAvailable ≥ 1, hoặc maxUnavailable ≥ 1)
  api: replicas=3 → được phép đuổi tối đa 1 pod cùng lúc ✓
  web: replicas=2 → được phép đuổi tối đa 1 pod cùng lúc ✓

== C. Cờ drain trong sổ tay tot/ke-hoach.yaml có trong &#96;kubectl drain --help&#96; THẬT không?
  --ignore-daemonsets    có
  --delete-emptydir-data có
  --ignore-daemonset     KHÔNG CÓ  ← (cờ này cố ý gõ sai thiếu chữ s)</div>
<p>The <code>app-moc3.yaml</code> the program wrote (first half: the Deployment <code>api</code> and its PDB, lines 2–34; the <code>web</code> part has the same shape). This is the file you <code>kubectl apply</code> in section 8. Two things to notice: <code>minAvailable: 2</code> on 3 replicas allows one eviction at a time; <code>image: nginx:1.27</code> pins a tag, no <code>latest</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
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
        resources:
          requests:
            cpu: 100m
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api</code></pre>
<p>Note: this file has not run on any cluster on the authoring machine — "generated correctly" and "readable by js-yaml" are what was checked; "the pods reach Running" is what you check in section 8.</p>

<h3>7. Starter code 4 — 04-cua-so-bao-tri.mjs: does the maintenance window fit</h3>
<p>The change request says the window is 02:00–04:00, i.e. 120 minutes. An <strong>estimate</strong> (a back-of-the-envelope calculation) tells you whether the plan is feasible. The minute figures in <code>gia-dinh-thoi-gian.yaml</code> are the lesson's ASSUMPTIONS (not measured on a real machine); replace them with yours: after your first upgrade, write down the time of each step and feed it in. Extra assumptions: control planes are upgraded one after another, workers in groups, and a 1.5 safety factor.</p>
<div class="out">ƯỚC LƯỢNG theo giả định trong gia-dinh-thoi-gian.yaml (không phải số đo).
Một control plane đầu: 22 phút; mỗi control plane sau: 14 phút (không có apply, tính cả upgrade node); mỗi worker: 14 phút.
Cửa sổ: 120 phút; hệ số dự phòng ×1.5

LabFlow lab: 1 control plane + 2 worker, 1 worker mỗi nhóm
  control plane 22 + worker 2 nhóm × 14 = 28 → 50 phút; có dự phòng 75 phút ≤ cửa sổ 120 → VỪA

cụm công ty nhỏ, tuần tự: 3 control plane + 12 worker, 1 worker mỗi nhóm
  control plane 50 + worker 12 nhóm × 14 = 168 → 218 phút; có dự phòng 327 phút &gt; cửa sổ 120 → KHÔNG VỪA, tách đêm hoặc tăng songSong

cùng cụm đó, 2 worker cùng lúc: 3 control plane + 12 worker, 2 worker mỗi nhóm
  control plane 50 + worker 6 nhóm × 14 = 84 → 134 phút; có dự phòng 201 phút &gt; cửa sổ 120 → KHÔNG VỪA, tách đêm hoặc tăng songSong
</div>
<p>Recompute the first block yourself: control plane 5 + 8 + 2 + 3 + 4 = 22; two workers, one per group, each 4 + 3 + 3 + 4 = 14, total 28; 22 + 28 = 50; times 1.5 = 75, below 120. The next two blocks are the lesson: a small company cluster (3 control planes, 12 workers) upgraded sequentially needs 327 minutes under these assumptions, and even with two workers at a time it still does not fit 120 minutes (201). The way out is not "work faster" but <em>split the night</em>: control planes on the first night, workers on the second. That is legal because the table of lesson 3.1 lets the kubelet be up to three minor versions older than kube-apiserver — the cluster can live for days in the state "control plane 1.37, workers 1.36" without breaking a rule. Upgrading two workers at once is only for when PDBs and spare capacity are sufficient (lesson 3.2 section 8).</p>

<h3>8. On your three virtual machines: a real upgrade night (commands for the learner — not run on the authoring machine)</h3>
<p>The authoring machine has no cluster, so every command block below is the "you type it" kind and has NO output. Each block is followed by a "should see" box in words and a pass criterion. You need the three-node kubeadm cluster built in lesson 2.6, on 1.36.x; the 1.37.4 figures are the patch release read from the release page on 10 Dec 2026 — when you run this later you may see a newer patch, so check the official release page and substitute (do not mix two different patch releases in one night).</p>
<div class="callout danger"><p><strong>Do this on the lab cluster, not on a cluster real users depend on.</strong> An upgrade restarts control-plane components; kubectl may report connection refused for a few seconds (lesson 3.2 section 5.1). Every <code>apt</code> command needs root on the node.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">G0–G1</span><div class="lz-nbody"><div class="lz-ntitle">Snapshot before + install the test application</div><div class="lz-nsub">versions, PDB, certificates; <code>api</code> 3 replicas, <code>web</code> 2 replicas</div></div></div>
<div class="lz-node"><span class="lz-badge">G2–G3</span><div class="lz-nbody"><div class="lz-ntitle">Backup + open the probe window</div><div class="lz-nsub">a minimal etcd snapshot; a curl loop once per second</div></div></div>
<div class="lz-node"><span class="lz-badge">G4</span><div class="lz-nbody"><div class="lz-ntitle">Control plane cp1</div><div class="lz-nsub">repository → kubeadm → plan → apply → drain → kubelet → uncordon</div></div></div>
<div class="lz-node"><span class="lz-badge">G5</span><div class="lz-nbody"><div class="lz-ntitle">Worker w1, then w2</div><div class="lz-nsub">kubeadm → upgrade node → drain → kubelet → uncordon</div></div></div>
<div class="lz-node"><span class="lz-badge">G6</span><div class="lz-nbody"><div class="lz-ntitle">Functional check + snapshot after</div><div class="lz-nsub">nodes Ready v1.37.4, readyz, PDB, certificates → dossier → grader</div></div></div>
</div>
<p><strong>G0 — Take the "before" snapshot (on cp1).</strong> Evidence from before is half of milestone 3:</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl version
kubectl get pdb -A
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubectl get nodes -o wide</code> lists three nodes with STATUS <code>Ready</code> and VERSION <code>v1.36.x</code>; <code>kubectl version</code> prints Server Version <code>v1.36.x</code>; <code>kubectl get pdb -A</code> has no application PDB yet (possibly "No resources found"); <code>kubeadm certs check-expiration</code> prints a table of CERTIFICATE / EXPIRES / RESIDUAL TIME. Save all four results to files — <code>05</code> needs the "smallest number of days left" from the certificate table. <strong>Done when:</strong> three nodes are Ready and you have the "smallest days left" figure from before the upgrade.</p></div>
<p><strong>G1 — Install the test application and its PDBs (on cp1, with <code>app-moc3.yaml</code>).</strong> Use exactly the file <code>03</code> generated:</p>
<pre><code class="language-bash">kubectl apply -f app-moc3.yaml
kubectl expose deployment api --port=80 --type=NodePort
kubectl get deploy,pdb,pods -o wide
kubectl get svc api -o jsonpath='{.spec.ports[0].nodePort}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> Deployment <code>api</code> READY 3/3, <code>web</code> READY 2/2 (pulling the <code>nginx:1.27</code> image may take tens of seconds); <code>kubectl get pdb</code> has two rows — <code>api</code> with MIN AVAILABLE 2 and ALLOWED DISRUPTIONS 1, <code>web</code> with MAX UNAVAILABLE 1 and ALLOWED DISRUPTIONS 1; the last command prints a port number inside the NodePort range (default 30000–32767 per the Service documentation). Pods are spread over w1 and w2 (the NODE column); cp1 carries the control-plane taint so it usually takes no application pods. <strong>Done when:</strong> every pod is Running and ALLOWED DISRUPTIONS of <code>api</code> is 1. If it is 0, do not upgrade: go back to R07.</p></div>
<p><strong>G2 — Back up before upgrading (on cp1).</strong> Chapter 4 will teach etcd backup and restore properly (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a> takes the snapshot, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a> restores it); here you make the minimum copy so milestone 3 has a safety net. <code>snapshot save</code> needs all three certificate flags plus <code>--endpoints</code>; the command runs through the cluster's etcd pod (the way lesson 3.4 section 3 did). Two things to remember: kubeadm's etcd image has <em>no shell</em>, so <code>kubectl exec … -- etcdctl …</code> runs the <code>etcdctl</code> binary directly (do not write <code>sh -c</code>); and the path after <code>snapshot save</code> is a path <em>inside the container</em> — the pod only mounts the hostPath <code>/var/lib/etcd</code> (the etcd data directory), so the file lands there. A snapshot should not sit mixed in with the data directory, so the command block moves it to <code>/root/truoc-nang-cap/</code> immediately, then packs it and <code>scp</code>s it to another machine (so that <code>offNode: true</code> is true in reality, not only in the dossier):</p>
<pre><code class="language-bash"># on cp1: copy the kubeadm configuration
sudo mkdir -p /root/truoc-nang-cap &amp;&amp; sudo cp -a /etc/kubernetes /root/truoc-nang-cap/
# on cp1: take the snapshot (the etcd image has no shell: exec runs the etcdctl binary directly; the path is a path INSIDE the container)
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /var/lib/etcd/snap-truoc-3.db
# on cp1: move the file out of the etcd data directory right away
sudo mv /var/lib/etcd/snap-truoc-3.db /root/truoc-nang-cap/
sudo ls -l /root/truoc-nang-cap/snap-truoc-3.db
# on cp1: pack it and store it OFF the node (the host machine or another machine)
sudo tar czf /tmp/truoc-nang-cap.tgz -C /root truoc-nang-cap &amp;&amp; sudo chown "$USER" /tmp/truoc-nang-cap.tgz
chmod 600 /tmp/truoc-nang-cap.tgz
ssh &lt;user&gt;@&lt;other-host&gt; 'mkdir -p -m 700 ~/labflow-backup'   # create the target folder first
scp /tmp/truoc-nang-cap.tgz &lt;user&gt;@&lt;other-host&gt;:~/labflow-backup/ &amp;&amp; rm /tmp/truoc-nang-cap.tgz   # the bundle holds the CA private keys: remove it here, keep the remote copy private</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no etcd) — on your cluster you should see:</strong> <code>cp -a</code> reports no error; <code>etcdctl snapshot save</code> prints a message that the snapshot was saved (if the etcd pod says it cannot find <code>etcdctl</code>, use an etcdctl installed on the node — lesson 4.1 shows how to take the certificate paths from the static pod manifest); <code>ls -l</code> shows the file <code>snap-truoc-3.db</code> in <code>/root/truoc-nang-cap/</code> with a size above 0; <code>scp</code> prints progress and ends without error; the other machine has <code>~/labflow-backup/truoc-nang-cap.tgz</code>. An honest note: these commands have not been run against a real cluster. <strong>Done when:</strong> the snapshot exists, is larger than 0 bytes AND a copy sits on another machine — only then do you write <code>offNode: true</code> and <code>saoLuu.offNode: true</code> in the dossier (M8 grades both). Chapter 4 teaches verifying the copy and a trial restore.</p></div>
<p><strong>G3 — Open the probe window (another machine or a second terminal).</strong> A loop calls the <code>api</code> service through the NodePort once per second for 120 seconds and counts the status codes. Start it right before G5 so it covers both worker drains; if one 120-second loop is not enough, run two in a row and add the numbers:</p>
<pre><code class="language-bash"># on another machine (or a second terminal)
IP=&lt;INTERNAL-IP of cp1&gt;
PORT=&lt;nodePort printed in the previous step&gt;
for i in $(seq 1 120); do curl -s -o /dev/null -w "%{http_code}&#92;n" --max-time 1 http://$IP:$PORT/; sleep 1; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> while nothing is happening, a single line like <code>120 200</code> (120 requests, code 200). A request that gets no answer within 1 second makes curl print <code>000</code>. <strong>Done when:</strong> you have two numbers — total requests and the number of requests that were not 200 — to fill into the <code>probe</code> field of the dossier. This is an honest yardstick: <code>drain</code> + PDB reduce interruption but do not promise zero errors (a terminating pod may still receive a few requests while the Service's routing table updates) — if you see a few failed requests, that is data, not failure; record it and explain it.</p></div>
<p><strong>G4 — The control plane (on cp1).</strong> Exactly the chain of lesson 3.2 sections 4–7. Change the repository first, then kubeadm, plan, apply, drain, kubelet, restart, uncordon:</p>
<pre><code class="language-bash"># on cp1: change the repository, install the new kubeadm, read the plan
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
# on cp1: apply restarts kube-apiserver — kubectl may report connection refused for a few seconds
sudo kubeadm upgrade apply v1.37.4
# on cp1: drain cp1, upgrade kubelet + kubectl, restart, uncordon
kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no kubeadm and no cluster) — on your cluster you should see:</strong> <code>kubeadm upgrade plan</code> lists the versions you can upgrade to (including <code>v1.37.4</code> if the repository was changed correctly); <code>apply</code> asks for confirmation and then prints <code>SUCCESS! Your cluster was upgraded to "v1.37.4"</code>; after the drain, <code>kubectl get nodes</code> shows <code>SchedulingDisabled</code> for cp1; after restart and uncordon, cp1 is <code>Ready</code> with VERSION <code>v1.37.4</code> while w1 and w2 are still <code>v1.36.x</code> — that is a legal skew state per the table in lesson 3.1. <strong>Done when:</strong> cp1 is Ready, v1.37.4, no SchedulingDisabled; <code>kubectl get pods -n kube-system</code> shows the cp1 kube-apiserver, kube-controller-manager, kube-scheduler and etcd Running. If <code>apply</code> fails, do not add force flags: go to lesson 3.2 section 9.</p></div>
<div class="callout warn"><p><strong>Do not panic when kubectl "dies" for a few seconds.</strong> While <code>apply</code> replaces the static pod manifests (pods the kubelet runs from files in <code>/etc/kubernetes/manifests</code>), kube-apiserver is restarted; on a single-control-plane cluster like this one, every <code>kubectl</code> command typed in that interval reports <code>connection refused</code>. Wait 10–30 seconds and retype <code>kubectl get nodes</code>; only if it lasts several minutes do you read <code>journalctl -u kubelet</code> (lesson 3.2 section 9). Example-shaped output (an illustration, NOT measured on the authoring machine) for G4 — right after <code>apply</code>, while the apiserver restarts, after the drain, and after the uncordon:</p></div>
<pre><code class="language-text">$ sudo kubeadm upgrade apply v1.37.4
...
[upgrade/successful] SUCCESS! Your cluster was upgraded to "v1.37.4". Enjoy!

$ kubectl get nodes
The connection to the server 192.168.56.11:6443 was refused - did you specify the right host or port?

$ kubectl get nodes
NAME   STATUS                     ROLES           AGE   VERSION
cp1    Ready,SchedulingDisabled   control-plane   21d   v1.36.8
w1     Ready                      &lt;none&gt;          21d   v1.36.8
w2     Ready                      &lt;none&gt;          21d   v1.36.8

$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.36.8
w2     Ready    &lt;none&gt;          21d   v1.36.8</code></pre>
<div class="callout ok"><p><strong>Why does this cluster have only <code>apply</code>, and what if there is a second control plane?</strong> <code>apply</code> does the <em>cluster-wide</em> work exactly once (upgrading the cluster configuration stored in the cluster, add-ons such as CoreDNS and kube-proxy, and the first control plane's static pods). Every other control plane in an HA cluster only needs to update <em>its own</em> part — so it uses <code>kubeadm upgrade node</code>, not <code>apply</code>, and needs no <code>plan</code> again. This lesson has only <code>cp1</code>, so there is one <code>apply</code>; remember it so that on an HA cluster (lesson 2.5) you do not type <code>apply</code> a second time.</p></div>
<p><strong>G5 — Worker w1, then repeat for w2.</strong> You change machine FOUR times: (1) on w1 (kubeadm), (2) on cp1 (drain — only cp1 has the admin kubeconfig, so typing <code>kubectl drain</code> on w1 fails), (3) on w1 (kubelet), (4) on cp1 (uncordon). Each command block below is ONE machine and its first line carries a label <code>(number) on which machine</code>; do not paste all four blocks into one terminal. There is NO <code>kubeadm upgrade plan</code> on a worker: <code>plan</code> runs only on a control plane (it reads the cluster configuration), and simulator <code>02</code> also rejects it on a worker — a worker needs only <code>kubeadm upgrade node</code>:</p>
<pre><code class="language-bash"># (1) on w1: change the repository, install the new kubeadm + kubectl
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm kubectl
# (1) on w1: upgrade this node's kubelet configuration (a worker uses upgrade node — not apply, and no plan)
sudo kubeadm upgrade node</code></pre>
<pre><code class="language-bash"># (2) on cp1 (w1 has no admin kubeconfig): read the PDBs, drain w1
kubectl get pdb
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
kubectl get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubeadm upgrade node</code> on w1 reports that the kubelet configuration upgrade finished; <code>kubectl drain</code> prints in turn <code>node/w1 cordoned</code>, "evicting pod …" lines for the <code>api</code>/<code>web</code> pods, and finally <code>node/w1 drained</code>; afterwards <code>kubectl get pods -o wide</code> shows the application pods now on w2 and no <code>api</code>/<code>web</code> pod left on w1. If drain hangs at "Cannot evict pod … will retry", run <code>kubectl get pdb</code> and read ALLOWED DISRUPTIONS — if it is 0, either a replacement pod is not Ready yet or the PDB forbids it. <strong>Done when:</strong> drain ends with <code>drained</code> in a time you record.</p></div>
<pre><code class="language-bash"># (3) on w1: install the new kubelet and restart it
sudo apt-mark unhold kubelet &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet
sudo systemctl daemon-reload
sudo systemctl restart kubelet</code></pre>
<pre><code class="language-bash"># (4) on cp1: let w1 take pods again, then check
kubectl uncordon w1
kubectl get nodes
kubectl get pdb</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> after the restart, <code>systemctl status kubelet</code> (if you check) reports active (running); after the uncordon, w1 is <code>Ready</code> with VERSION <code>v1.37.4</code> and no <code>SchedulingDisabled</code>; <code>kubectl get pdb</code> returns to ALLOWED DISRUPTIONS ≥ 1 (it may take a few seconds for the replacement pods to be Ready). <strong>Done when:</strong> w1 is Ready v1.37.4 and the <code>api</code> PDB is healthy again. Then repeat G5 for w2 (replace <code>w1</code> with <code>w2</code>; this time the pods have room on w1 because w1 is upgraded and empty).</p></div>
<p>Example-shaped output (an illustration, NOT measured on the authoring machine) for G5 — <code>upgrade node</code>, the drain, then <code>get nodes</code> after the drain and after the uncordon (pod names are only illustrative):</p>
<pre><code class="language-text">$ sudo kubeadm upgrade node
...
[upgrade] The configuration for this node was successfully updated!
[upgrade] Now you should go ahead and upgrade the kubelet package using your package manager.

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
node/w1 cordoned
Warning: ignoring DaemonSet-managed Pods: kube-system/cni-agent-4xk2p, kube-system/kube-proxy-9fq4z
evicting pod default/api-6d8f7c9b5-abcde
evicting pod default/web-5c7d6b8f4-fghij
pod/api-6d8f7c9b5-abcde evicted
pod/web-5c7d6b8f4-fghij evicted
node/w1 drained

$ kubectl get nodes
NAME   STATUS                     ROLES           AGE   VERSION
cp1    Ready                      control-plane   21d   v1.37.4
w1     Ready,SchedulingDisabled   &lt;none&gt;          21d   v1.36.8
w2     Ready                      &lt;none&gt;          21d   v1.36.8

$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.37.4
w2     Ready    &lt;none&gt;          21d   v1.36.8</code></pre>
<p><strong>G6 — Functional check and the "after" snapshot (on cp1).</strong> kubeadm's "SUCCESS" only means "kubeadm finished its job", not "the service is healthy" (lesson 3.2 section 10, lesson 3.4 section 6):</p>
<pre><code class="language-bash"># on cp1
kubectl get nodes -o wide
kubectl version
kubectl get pods -A -o wide
kubectl get --raw='/readyz?verbose'
kubectl get pdb -A
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> all three nodes <code>Ready</code> with VERSION <code>v1.37.4</code>; Server Version <code>v1.37.4</code>; every system pod Running (CoreDNS, kube-proxy, the cni-agent of the CNI you chose in lesson 2.3); <code>/readyz?verbose</code> ends with <code>readyz check passed</code>; PDB ALLOWED DISRUPTIONS ≥ 1 again; in the certificate table the RESIDUAL TIME of the kubeadm-managed certificates is back to about a year (<code>kubeadm upgrade</code> renews them — lesson 3.2 section 5.3). <strong>Done when:</strong> every check above holds, and the "smallest days left" after the upgrade is not smaller than before. <strong>A note for M7:</strong> <code>kubeadm upgrade apply</code> renews the kubeadm-managed certificates by default (the <code>--certificate-renewal</code> flag defaults to true). If your team turned it off with <code>--certificate-renewal=false</code>, the "days left" will not rise and the M7 condition will fail even after a perfect upgrade — then either run <code>sudo kubeadm certs renew all</code> and measure again, or state in the README that you disabled renewal and why M7 does not apply.</p></div>
<p>Example-shaped output (an illustration, NOT measured on the authoring machine) for G6 when everything is healthy:</p>
<pre><code class="language-text">$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.37.4
w2     Ready    &lt;none&gt;          21d   v1.37.4

$ kubectl version
Client Version: v1.37.4
...
Server Version: v1.37.4

$ kubectl get --raw='/readyz?verbose' | tail -2
[+]shutdown ok
readyz check passed

$ kubectl get pdb
NAME   MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
api    2               N/A               1                     40m
web    N/A             1                 1                     40m

$ sudo kubeadm certs check-expiration
CERTIFICATE                EXPIRES                  RESIDUAL TIME   CERTIFICATE AUTHORITY   EXTERNALLY MANAGED
admin.conf                 Dec 10, 2027 02:41 UTC   364d            ca                      no
apiserver                  Dec 10, 2027 02:41 UTC   364d            ca                      no
...</code></pre>

<h3>9. 💡 Hints — three levels, open them one at a time</h3>
<ul>
<li><strong>Level 1 (a way of thinking).</strong> Each ✗ of <code>01</code> answers the question "if I just press go, what happens?". Answer that in your own words before looking for the fix. For the runbook, draw two parallel lines on paper: "which version is the kubelet running" and "which version is the apiserver running" after every step.</li>
<li><strong>Level 2 (pointing at places).</strong> The dossier faults sit in six places: <code>doiPhienBan</code>/<code>kubectlMay</code>/<code>kho</code> (3.1), <code>nodes[…].ready/swapOn</code> and <code>etcdBackup</code> (3.2), <code>pdb</code>/<code>barePods</code>/<code>report</code> (3.3), <code>thayNode</code>/<code>joinToken</code> (3.4), plus the administrative fields of <code>ke-hoach.yaml</code>. For the runbook, the first root cause is at step 3.</li>
<li><strong>Level 3 (close to the answer).</strong> Run <code>06-so-sanh.mjs</code> (in the model solution) to see exactly which fields differ between <code>tot/</code> and <code>hong/</code>; every differing field is a fault.</li>
</ul>

<h3>10. CKA-style tasks (practice exercises written for this lesson — not real exam questions)</h3>
<p>The CKA exam is hands-on at the command line (2 hours, several tasks). The two tasks below train that rhythm: a short brief, a suggested time, a solution in commands. They are written for this lesson, are not real exam questions and have no relation to the content of the real exam. The cluster in the brief is this lesson's LabFlow cluster.</p>
<p><strong>Task A (12 minutes).</strong> Control plane <code>cp1</code> is already upgraded to 1.37.4; cp1's apt repository already points at v1.37, while w1's and w2's still point at v1.36. Upgrade <code>w1</code> to 1.37.4 so that the application is not shut down cluster-wide and w1 takes pods again. Hint for the order: repository → kubeadm+kubectl → <code>upgrade node</code> → drain → kubelet → restart → uncordon → check. In an exam you type commands; in this lesson you write the list of steps in the shape of <code>nop-a-*.yaml</code> so the simulator can grade it.</p>
<p><strong>Task B (8 minutes).</strong> <code>kubectl drain w1 --ignore-daemonsets --delete-emptydir-data</code> hangs at "Cannot evict pod … will retry after 5s". The cluster has a Deployment <code>api</code> with 3 replicas and a PDB <code>minAvailable: 3</code>. Make the drain finish <em>without deleting the PDB</em>. Hint: there are two legitimate ways and neither is "delete the PDB". Your answer goes into <code>nop-b-*.yaml</code> as the replica count and PDB after the fix.</p>
<div class="callout ok"><p><strong>Time tips for the real exam room.</strong> (1) Do not memorise flags — ask the machine: <code>kubectl drain --help</code> prints every flag (<code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>, <code>--timeout</code>) in seconds. (2) For a YAML field you are not sure about, <code>kubectl explain pdb.spec</code> (or <code>kubectl explain pdb.spec.minAvailable</code>) prints the description right in the terminal; the command <code>kubectl create poddisruptionbudget api --selector=app=api --min-available=2 --dry-run=client -o yaml</code> generates a correct PDB skeleton (this lesson uses exactly that in section 6). (3) During the exam you may open the kubernetes.io documentation (the list of allowed pages is in the Linux Foundation's current candidate handbook — read it before exam day): the pages <em>Upgrading kubeadm clusters</em> and <em>Safely Drain a Node</em> (the last two link-cards) already contain commands to copy, and you only change the version number. (4) Split the time: 12 minutes for task A means under a minute per step — read the command in the docs, paste, fix the version, run, check; do not retype from memory. (5) Always finish with <code>kubectl get nodes</code>/<code>kubectl get pdb</code> so you see the result with your own eyes.</p></div>
<p>The grader <code>07-cham-de.mjs</code> already runs sample submissions — correct, wrong, and the unfixed state of task B — so you can see how it reacts (the sample submissions are in <code>de-thi/</code>; write your own and change the file name):</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/06-so-sanh.mjs
node chay/cka-3-5-lab/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kubectl thật) — cùng máy trạng thái với 02; đề là bài luyện tự soạn.

== Đề A — bài nộp nop-a-dung.yaml
 1. đổi kho apt sang v1.37                             ok
 2. cài kubeadm 1.37.4 + kubectl                       ok
 3. kubeadm upgrade node                               ok
 4. kubectl drain --ignore-daemonsets --delete-emptydir-data ok
 5. cài kubelet 1.37.4                                 ok
 6. restart kubelet                                    ok
 7. kubectl uncordon                                   ok
 8. kiểm chức năng (verify)                            ok
→ 0 lỗi; w1: kubelet 1.37.4, cordon=false, verify=true → ĐẠT

== Đề A — bài nộp nop-a-sai.yaml
 1. cài kubeadm 1.37.4 + kubectl                       SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (bước đổi kho đâu?)
 2. kubeadm upgrade apply v1.37.4                      SAI ← kubeadm upgrade apply chỉ dành cho control plane ĐẦU TIÊN — w1 là worker (worker dùng "upgrade node")
 3. cài kubelet 1.37.4                                 SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (bước đổi kho đâu?)
 4. kubectl drain --ignore-daemonsets                  SAI ← pod dùng emptyDir (web) — thiếu --delete-emptydir-data
 5. restart kubelet                                    ok
 6. kiểm chức năng (verify)                            SAI ← w1 vẫn đang cordon — chưa uncordon
→ 5 lỗi; w1: kubelet 1.36.8, cordon=true, verify=false → CHƯA ĐẠT

== Đề B — bài nộp nop-b-chua-sua.yaml: api replicas=3, pdb={"minAvailable":3}
   ✗ drain ĐỨNG ở pod api: PDB không cho đuổi (khoẻ=3, minAvailable=3) → kubectl lặp lại 429
→ drain w1 ĐỨNG/LỖI; PDB còn → CHƯA ĐẠT

== Đề B — bài nộp nop-b-dung.yaml: api replicas=4, pdb={"minAvailable":3}
   chuyển: api(500m) → w2
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB còn → ĐẠT

== Đề B — bài nộp nop-b-cach2.yaml: api replicas=3, pdb={"minAvailable":2}
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB còn → ĐẠT

== Đề B — bài nộp nop-b-sai.yaml: api replicas=3, pdb=null
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB ĐÃ BỊ XOÁ → CHƯA ĐẠT
</div>
<p>The command solutions to both tasks are in the "✅ Model solution" at the end. Start a timer, do it first, read after.</p>

<h3>11. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How it is graded</th></tr></thead><tbody>
<tr><td>Reading the faults of <code>hong/</code></td><td>3</td><td>15 ✗ lines (R01–R07 and R09–R15, R06 counted as two lines R06a/R06b; the R08 warning is not counted), each with a correct "symptom" and "where to fix": 12–15 correct = 3 points, 8–11 = 2, 4–7 = 1</td></tr>
<tr><td>Upgrade-night runbook</td><td>2</td><td>name the six root causes correctly (1 point) and <code>ke-hoach-cua-toi.yaml</code> runs with 0 faults and a clean final check (1 point)</td></tr>
<tr><td>Understanding window and PDB</td><td>1</td><td>recompute one line of <code>04</code> by hand with your numbers; explain why <code>replicas − minAvailable ≥ 1</code> is the condition for a drain to proceed</td></tr>
<tr><td>Real upgrade on three VMs</td><td>2</td><td>three nodes Ready v1.37.x, none left SchedulingDisabled; each piece of evidence comes with the command you used</td></tr>
<tr><td>Two CKA-style tasks</td><td>1</td><td>A: the submission PASSES; B: PASSES with the PDB still in place</td></tr>
<tr><td>README</td><td>1</td><td>states the command for every dossier field; no token/<code>certificateKey</code> in the repository; states the source of each team convention</td></tr>
</tbody></table>

<h3>12. What a static check catches, what it cannot — and the real incidents</h3>
<p>The checker <code>01</code> and the state machine <code>02</code> are static checks: they read files, compare, and run nothing on a real machine. They are cheap and can run before you touch the cluster, but their limits are clear:</p>
<table><thead><tr><th>Catches (done in this lesson)</th><th>Does NOT catch (only visible when run for real)</th></tr></thead><tbody>
<tr><td>skipping a minor version; kubectl beyond ±1; a kubelet newer than the apiserver</td><td>what the release notes say that you have not read (<code>apiBiGo.daQuet</code> only says you <em>scanned</em>, not that the scan was complete)</td></tr>
<tr><td>a PDB that forbids eviction; missing drain flags; replacement pods with no room (according to the requests you declared)</td><td>pods using more than their requests; a full disk; an image that cannot be pulled because the registry is blocked</td></tr>
<tr><td>a missing repository step, missing backup, missing uncordon, missing verify</td><td>a stale apt mirror; two machines with skewed clocks; a firewall blocking 6443 between nodes</td></tr>
<tr><td>a join token inside a file that will go into Git</td><td>a flag you once edited by hand in a static pod manifest and that is lost when it is regenerated (lesson 3.2 section 5.2) — the dossier does not know that flag exists</td></tr>
</tbody></table>
<p><strong>Real incidents, at the level the sources allow.</strong> Two incidents from the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> catalogue were mentioned in lessons 3.1 and 3.4, and both are the kind cross-checking cannot catch: on 14 March 2023 (Pi-Day) Reddit had a major incident after upgrading a cluster from 1.23 to 1.24 — the label <code>node-role.kubernetes.io/master</code> no longer existed, so a networking configuration (Calico) selected the wrong things; on 8 March 2023 Datadog had an incident after an operating-system update on its nodes (details at the source page). Read the original at the source; this lesson adds no commentary. The common lesson: every component was "at the right version" and the cluster was still broken — so cross-checking is the first step, trying on a staging cluster and a functional check after every hop are the next ones.</p>
<p><strong>A real story from cuongthai.com, on the one-VPS side.</strong> On 03 Jul 2026 two deploy runs triggered by a push to <code>main</code> raced each other and the feed returned 500 because the database schema lagged behind the new image; on 06 Jul 2026 they raced again when recreating the backend container and the container died with <code>Exited (137)</code> leaving an orphan container. Your fix then — drop deploy-on-push, deploy only with one hand-run script in a fixed order — is exactly the "one person holds the pen" mechanism of a change request: one window, one operator, one runbook. On a cluster, if two people run <code>kubeadm upgrade</code> at once, or drain different nodes of a two-worker cluster, PDBs and capacity run out faster than you expect. And on 23 Sep 2026 the deploy script pushed <code>HEAD</code> at push time instead of the commit that was deployed — the lesson "pin the commit at the start" is why <code>doiPhienBan</code> is pinned in the dossier and every package install states <code>'1.37.4-*'</code> rather than "the newest".</p>
<div class="callout ok"><p>Want to know "on a self-managed cluster which mechanism blocks it and which does not"? From this lesson: <strong>blocked</strong> — skipping a minor (<code>kubeadm upgrade apply</code> refuses by itself), a control plane that is not Ready (the <code>ControlPlaneNodesReady</code> preflight), a drain violating a PDB (the API answers 429); <strong>not blocked</strong> — a kubelet newer than the apiserver (<code>kubeadm upgrade</code> has no such check; only the operator keeps it, through the control plane → worker order, or the <code>KubeletVersion</code> check at <code>init</code>/<code>join</code> time), a NotReady worker or swap being on (upgrade does not check them), a runbook in the wrong order where each step is still "valid", a removed API that an application is using, a hand-added flag that vanishes when a manifest is regenerated, a node with a disk fault half-way through. The part that is not blocked is the human part: the dossier, the on-call people, the functional check. That is why the "kubelet newer than apiserver" check in <code>02</code> and M2 is a lesson 3.1 rule held by the <em>simulator</em> — not something kubeadm does for you.</p></div>

<h3>13. With cuongthai.com: one VPS, one Compose file, one script — and when a cluster is worth building</h3>
<p>cuongthai.com runs on ONE VPS with Docker Compose; "upgrading" there means pulling a new image and swapping the container with <code>deploy-nha.sh</code>, and upgrading the operating system means <code>apt</code> and a reboot — one short, planned interruption, and for one main user that is enough. There is no "hop", no kubelet–apiserver skew table, and no drain because there is no other machine to invite the guests to. The counterpart of the upgrade dossier there is exactly what you added after the incidents: a post-deploy gate (a smoke test of the core GET routes) and pinning the exact commit. When is it worth building a process like this? When there are two or more machines running the same important service and each service has two or more replicas (otherwise drain and PDB only work on paper); when several teams share one cluster so "one maintenance night" affects many people; or when a customer requires change requests and evidence. That is also why a managed cluster (EKS/GKE/AKS) takes the control plane out of your hands but does NOT take away drain, PDBs, capacity and the functional check after an upgrade — those remain the team's job.</p>

<h3>14. How companies do it</h3>
<ul>
<li><strong>The dossier lives in Git and goes through review.</strong> The kubeadm configuration, the upgrade runbook, the application list and PDBs sit in an infrastructure repository; changes go through a pull request and a change request with an ID, a window and an approver — at customers such as banks or telecoms this is typically required before anyone touches the control plane (stated qualitatively).</li>
<li><strong>Staging first, production after.</strong> Each hop is tried on a staging cluster of the same version, release notes are read, removed APIs scanned; since each minor version is patched for about a year, teams schedule upgrades regularly instead of waiting until the end of support (lesson 3.1).</li>
<li><strong>etcd backups taken automatically to a place outside the cluster, with restore drills at intervals</strong> — a backup you have never restored is not yet a backup (chapter 4).</li>
<li><strong>Two people, one runbook.</strong> One types, one reads the runbook line by line; on-call people and a rollback plan are written down beforehand; certificate-expiry alerts run separately (with regular upgrades kubeadm renews them for you).</li>
<li><strong>Canary, then widen.</strong> Upgrade one worker, check, then the others; OS patching also goes in waves (lesson 3.4).</li>
<li><strong>Managed clusters:</strong> the provider runs the control plane, but upgrading nodes, add-ons, PDBs and checking for removed APIs still belong to the team; "taking a node out to upgrade it" is still a drain.</li>
<li><strong>An intern DevOps's first week</strong> is usually reading this kind of runbook, running the checks on a staging cluster and sitting beside the person typing — nobody hands you <code>apply</code> on production yet. A dossier like this lab's is something you can show to prove you understand.</li>
</ul>

<h3>15. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "In what order do you upgrade a kubeadm cluster from 1.36 to 1.37?" <em>Model answer:</em> read the release notes and scan for removed APIs, back up etcd; change the apt repository; the first control plane: new kubeadm → <code>upgrade plan</code> → <code>upgrade apply</code> → drain → upgrade kubelet/kubectl → restart → uncordon; then each worker: kubeadm → <code>upgrade node</code> → drain → kubelet → restart → uncordon; functional check after each node. <em>Follow-up:</em> "why the control plane first?" — the kubelet may not be newer than kube-apiserver. <em>Common mistake:</em> upgrading workers first, or jumping 1.35 to 1.37 in one go.</li>
<li><strong>(Fresher / 1–2 years)</strong> "A drain hangs forever — what do you check?" <em>Model answer:</em> <code>kubectl get pdb -A</code> for ALLOWED DISRUPTIONS; whether a replacement pod is Pending for lack of CPU; the flags (<code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>) and bare pods; the events. <em>Follow-up:</em> "why not just delete the PDB?" — a PDB is a contract with the application team; deleting it removes the safety net; per kubectl's help the flag <code>--disable-eviction</code> bypasses the PDB check, so it is a last resort with someone accountable. <em>Common mistake:</em> adding <code>--force</code> to everything without reading that it loses bare pods.</li>
<li><strong>(1–2 years)</strong> "A cluster with 3 control planes and 12 workers, a 2-hour window — what do you do?" <em>Model answer:</em> do the estimate like <code>04</code> first; split the night (control planes on night one, workers after — legal because the kubelet may be up to three minor versions older than the apiserver); upgrade workers in small groups after a canary, checking PDBs and capacity; automate, or replace nodes with new ones instead of upgrading in place. <em>Follow-up:</em> "when is upgrading two workers at once safe?" — when PDBs and spare capacity of the rest suffice. <em>Common mistake:</em> promising "done in one night" without a calculation.</li>
<li><strong>(3+ years)</strong> "The upgrade said SUCCESS, the next morning an application is failing — where do you start?" <em>Model answer:</em> diff what changed: the release notes (removed APIs/flags/labels — Reddit's control-plane label case), <code>kubeadm upgrade diff</code> and the static pod manifests (hand-added flags lost on regeneration), a CoreDNS configuration that was overwritten, webhooks/admission; compare with the pre-upgrade snapshot kept in Git. <em>Follow-up:</em> "what is your rollback plan?" — an etcd snapshot and a copy of <code>/etc/kubernetes</code> whose restore has been rehearsed (chapter 4), not "downgrade the version". <em>Common mistake:</em> treating kubeadm's "SUCCESS" as proof the system is healthy.</li>
</ol>

<h3>16. 🚀 Extra challenge</h3>
<ul>
<li>Add a check R16 to <code>01</code>: warn if <code>chinhSach</code> allows a backup older than 24 hours, or if a cluster certificate expires within 30 days (read from <code>kubeadm certs check-expiration</code> pasted into the dossier).</li>
<li>Extend the state machine <code>02</code> with two steps, <code>join</code> and <code>remove</code>, following lesson 3.4, so that R12 does not only check the order in <code>thayNode</code> but also catches a runbook that removes w2 before w3 is Ready.</li>
<li>Write a GitHub Actions workflow (learned in the github-actions course) that runs <code>01</code> on every pull request touching the dossier folder and blocks the merge on any ✗. Note: run only the static check in CI; never upgrade the cluster from CI.</li>
<li>Upgrade by <em>replacing</em> w2 with a fourth node (w3, lesson 3.4) and compare the time with an in-place upgrade.</li>
</ul>

<h3>🛠 Project milestone 3 — one real minor upgrade and the drain procedure</h3>
<p>This milestone applies to the project topic you registered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (already used in milestone 0, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">lesson 0.2</a>, milestone 1, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">lesson 1.6</a>, and milestone 2, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">lesson 2.6</a>). Milestone 2 proved you can rebuild the cluster from files in Git; milestone 3 proves you can <em>upgrade</em> that cluster without the application suffering a night of losses. A self-chosen topic follows the common requirements and adds 2–3 sentences: who is affected if the upgrade night goes wrong.</p>
<h4>✅ Required for the milestone</h4>
<ol>
<li>A folder <code>labflow-cluster/moc3/</code> in Git containing: <code>kubeadm.yaml</code> (copied from milestone 2, no token), <code>hoso/tot/</code> (the three files <code>cum.yaml</code>, <code>ung-dung.yaml</code>, <code>ke-hoach.yaml</code> of <em>your cluster</em>), <code>app-moc3.yaml</code>, <code>ho-so-moc3.yaml</code> (real measurements), <code>docs/kiem-ke-hoach.txt</code> (output of <code>01</code> on your dossier, 0 faults), <code>docs/probe.txt</code>, <code>docs/cham-moc3.txt</code>, and <code>README.md</code>.</li>
<li><code>node 01-kiem-ke-hoach.mjs hoso/tot</code> prints <code>0 lỗi</code> BEFORE you upgrade; the before/after snapshots (<code>kubectl get nodes -o wide</code>, <code>kubectl version</code>) are stored in <code>docs/</code>.</li>
<li>The cluster goes from <code>v1.36.x</code> to <code>v1.37.x</code> in exactly ONE hop; w1 and w2 are drained one at a time, with a PDB protecting the <code>api</code> application.</li>
<li><code>node 05-cham-moc3.mjs ho-so-moc3.yaml</code> prints <code>Điểm: 10/10</code>; if the probe has failed requests, <code>giaiThich</code> says why (at least 20 characters) — the score is measured, do not tune the numbers to look good.</li>
<li>The README lists the <em>commands</em> that produced each field of <code>ho-so-moc3.yaml</code> and a short paragraph: what you met during the upgrade night that was not in the plan.</li>
<li>The <code>deTai</code> field in the README gives the topic code (a–e) and one line from the table below.</li>
<li>The repository has the tag <code>moc-3</code>; the <code>git grep</code> of the submission package prints <code>khong co bi mat</code>.</li></ol>
<h4>⭐ Advanced (optional)</h4>
<ul><li>Come back after chapter 4 and do a trial etcd restore from the very snapshot you <code>scp</code>ed to another machine in G2 (on a spare machine, not on the running cluster), then record in the README whether that copy was usable.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for the team's SWP391 project</td><td>A 5-line "maintenance notice" sent to the team before the upgrade night: the time, what may be interrupted, how to report a problem, who is on call</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>A complete change-request template: ID, window, approver, checks already run, rollback plan, and why each team convention in <code>01</code> exists</td></tr>
<tr><td>(c) A two-team cluster with quotas and default-deny NetworkPolicy</td><td>Say why both teams' PDBs must be checked before the upgrade night, and one sentence: could a quota (chapter 8; for now: the maximum resources a namespace may use) stop replacement pods from being scheduled even when a node has room?</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI jobs</td><td>Say how you treat the "GPU" node (w2) differently when draining: which pods can only run there (chapter 7 will teach taints/affinity; for now: a taint is a label meaning "do not place pods on this node" unless the pod has a toleration, affinity is a rule saying "prefer or require placing pods on certain nodes") and why replacement pods may stay Pending</td></tr>
<tr><td>(e) Your own topic</td><td>2–3 sentences: who is affected if the upgrade night fails, and which weakness of this milestone the next one (chapter 4: a real etcd backup) will fix</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-ke-hoach.mjs</code> on your dossier prints <code>0 lỗi</code> before the upgrade night.</li><li><code>kubectl get nodes</code>: three nodes <code>Ready</code>, VERSION <code>v1.37.x</code>, none <code>SchedulingDisabled</code>; Server Version <code>v1.37.x</code>.</li><li><code>05-cham-moc3.mjs</code> prints <code>Điểm: 10/10</code> and the README states the command for every field.</li><li>The repository has the tag <code>moc-3</code> and <code>git grep</code> finds no token or <code>certificateKey</code>.</li></ul></div>
<h4>📤 Hand-in</h4><ul><li>the repository link + tag <code>moc-3</code></li><li>the file <code>docs/kiem-ke-hoach.txt</code> and the last line of <code>05-cham-moc3.mjs</code></li></ul>
<p>A sample of finishing the milestone: run the grader on the sample dossier (to see the shape — <em>these are not real measurements</em>) and on the sample faulty dossier, then fill in your own:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/05-cham-moc3.mjs chay/cka-3-5-lab/ho-so-moc3-mau.yaml
node chay/cka-3-5-lab/05-cham-moc3.mjs chay/cka-3-5-lab/ho-so-moc3-loi.yaml</code></pre>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc3-mau.yaml, đề tài e

✓ M1 một hop minor, mọi node lên bản mới 1/1 v1.36 → v1.37
✓ M2 kubelet không mới hơn kube-apiserver 1/1 luật lệch giữ đúng
✓ M3 mọi node Ready, hết SchedulingDisabled 1/1 ổn
✓ M4 drain từng worker có bằng chứng 2/2 ổn
✓ M5 PDB của api cho phép ≥ 1 gián đoạn 1/1 allowedDisruptions=1
✓ M6 vòng probe trong lúc drain 2/2 120 lượt, 0 lỗi
✓ M7 chứng chỉ được gia hạn khi nâng cấp 1/1 ngày còn lại nhỏ nhất: 200 → 364
✓ M8 có snapshot etcd, đã cất ngoài node cp1 1/1 có, đã cất ngoài node

Điểm: 10/10</div>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc3-loi.yaml, đề tài e

✗ M1 một hop minor, mọi node lên bản mới 0/1 nâng 2 bản minor (phải đúng 1)
✓ M2 kubelet không mới hơn kube-apiserver 1/1 luật lệch giữ đúng
✗ M3 mọi node Ready, hết SchedulingDisabled 0/1 w1=Ready,SchedulingDisabled
✗ M4 drain từng worker có bằng chứng 0/2 w1: kết thúc "dung-im"; w2: thiếu bằng chứng
✗ M5 PDB của api cho phép ≥ 1 gián đoạn 0/1 allowedDisruptions=0 → drain sẽ đứng
✗ M6 vòng probe trong lúc drain 0/2 chỉ 30 lượt (cần ≥ 60)
✗ M7 chứng chỉ được gia hạn khi nâng cấp 0/1 ngày còn lại nhỏ nhất: 200 → 150
✗ M8 có snapshot etcd, đã cất ngoài node cp1 0/1 không có snapshot

Điểm: 1/10</div>
<p>The hand-in bundle (run inside your <code>labflow-cluster/moc3</code> folder; replace <code>&lt;đường dẫn&gt;</code> with the place where you saved the lesson files):</p>
<pre><code class="language-bash">mkdir -p labflow-cluster/moc3/docs &amp;&amp; cd labflow-cluster/moc3
cp ~/labflow-cluster/moc2/kubeadm.yaml .
cp &lt;đường dẫn&gt;/app-moc3.yaml &lt;đường dẫn&gt;/ho-so-moc3.yaml .
node &lt;đường dẫn&gt;/05-cham-moc3.mjs ho-so-moc3.yaml | tee docs/cham-moc3.txt
git add . &amp;&amp; git commit -m "Mốc 3: nâng cấp 1.36.x -&gt; 1.37.x"
git tag moc-3
git grep -nE "^[[:space:]-]*(certificateKey|bootstrapTokens|token|joinToken):" || echo "khong co bi mat"</code></pre>

<h3>✅ Model solution (read only after you have tried)</h3>
<p>The REAL differences between the good and the broken dossier, from <code>06-so-sanh.mjs</code>, which flattens the YAML with js-yaml and prints each field that differs (the runbook's step list is skipped because that is <code>02</code>'s job). Each line is a fault or part of one:</p>
<div class="out">== cum.yaml  (tot → hong)
  doiPhienBan.tu: "1.36.8" → "1.35.12"
  kubectlMay: "1.36.8" → "1.33.0"
  kho: "v1.36" → "v1.35"
  apiBiGo.daQuet: true → false
  etcdBackup.ageHours: 3 → 72
  etcdBackup.offNode: true → false
  nodes[cp1].kubelet: "1.36.8" → "1.35.12"
  nodes[w1].ready: true → false
  nodes[w1].kubelet: "1.36.8" → "1.35.12"
  nodes[w2].swapOn: false → true
  nodes[w2].kubelet: "1.36.8" → "1.35.12"
== ung-dung.yaml  (tot → hong)
  apps[api].pdb.minAvailable: 2 → 3
  apps[report].name: (không có) → "report"
  apps[report].replicas: (không có) → 1
  apps[report].cpu: (không có) → 3000
  apps[report].owner: (không có) → "Deployment"
  apps[report].emptyDir: (không có) → false
  apps[report].pdb: (không có) → null
  apps[report].placement.w1: (không có) → 1
  barePods[debug-shell].name: (không có) → "debug-shell"
  barePods[debug-shell].node: (không có) → "w2"
  barePods[debug-shell].cpu: (không có) → 100
== ke-hoach.yaml  (tot → hong)
  changeRequest.id: "CR-LABFLOW-0001" → (không có)
  changeRequest.cuaSo: "02:00-04:00" → (không có)
  nguoiTruc[0]: "mentor" → (không có)
  nguoiTruc[1]: "thuc-tap-sinh" → (không có)
  keHoachLui: "Khôi phục từ snapshot etcd (chương 4); worker hỏng thì dựng lại bằng kubeadm join (bài 3.4)" → (không có)
  thayNode: null → (không có)
  joinToken: (không có) → "abcdef.0123456789abcdef"
  thayNode.go: (không có) → "w2"
  thayNode.them: (không có) → "w3"
  thayNode.thuTu[0]: (không có) → "go"
  thayNode.thuTu[1]: (không có) → "them"</div>
<table><thead><tr><th>Code</th><th>Symptom if you just upgrade</th><th>Where to fix</th></tr></thead><tbody>
<tr><td>R01</td><td><code>kubeadm upgrade apply</code> refuses to jump two minor versions</td><td>two hops: go to 1.36 first (change the repository to v1.36), then to 1.37</td></tr>
<tr><td>R02</td><td>kubectl 1.33 talking to apiserver 1.35: outside the supported ±1; some commands/fields fail or are silently ignored</td><td>update the kubectl of the upgrading machine</td></tr>
<tr><td>R03</td><td>manifests using removed APIs are rejected after the upgrade, often when they are needed most</td><td>scan the manifest repository (lesson 3.1 section 8), fix, then set <code>daQuet: true</code></td></tr>
<tr><td>R04</td><td>a NotReady worker makes drain/uncordon and the verify step meaningless (pods cannot be placed, the node does not report Ready); <code>kubeadm upgrade</code> does NOT block — its only <em>preflight check</em> (a check before it runs) here is <code>ControlPlaneNodesReady</code>, for control-plane nodes, and it does not check workers</td><td>fix w1 first (kubelet/containerd; chapter 10 teaches this in depth)</td></tr>
<tr><td>R05</td><td>the kubelet may fail to start after the restart because <code>failSwapOn=true</code> (unless NodeSwap has been configured); the swap check is a preflight of <code>kubeadm init</code>/<code>join</code>, not of <code>upgrade</code></td><td><code>swapoff -a</code> and remove the swap line from <code>/etc/fstab</code> (lesson 2.1)</td></tr>
<tr><td>R06a, R06b</td><td>a failed upgrade restores from a 72-hour-old copy, or from nothing because the copy sat on the same broken node</td><td>take a fresh snapshot right before the upgrade night and <code>scp</code> it off the node (G2; lesson 4.2 goes deeper)</td></tr>
<tr><td>R07</td><td>drain hangs, the API answers 429 again and again</td><td><code>kubectl scale deployment api --replicas=4</code> or lower <code>minAvailable</code> to 2</td></tr>
<tr><td>R08 (warning)</td><td>report has one replica and is interrupted when w1 drains</td><td>add a second replica and a PDB, or record that the team accepts the interruption</td></tr>
<tr><td>R09</td><td><code>debug-shell</code> disappears and nobody recreates it</td><td>move it into a Deployment/Job, or list it in <code>chapNhanMat</code> with a reason</td></tr>
<tr><td>R10</td><td>kubectl refuses: missing <code>--ignore-daemonsets</code> / <code>--delete-emptydir-data</code> / <code>--force</code></td><td>add the right flag for each node — and <code>--force</code> only when R09 has been accepted</td></tr>
<tr><td>R11</td><td>the <code>report</code> pod needs 3000m and no node has room: Pending, the application is short of replicas</td><td>lower real requests if they are padded, add a worker, or upgrade w1 after a third node exists</td></tr>
<tr><td>R12</td><td>removing w2 before w3 is Ready leaves one worker during maintenance</td><td>change <code>thuTu</code> to [them, go] (lesson 3.4 section 4)</td></tr>
<tr><td>R13</td><td>a join token in Git: anyone who can read the repository can try to join a stray node until the token expires</td><td>delete it from the file, use <code>kubeadm token create --print-join-command</code> when needed; also scrub Git history if it was committed</td></tr>
<tr><td>R14, R15</td><td>at 03:00 nobody knows whom to call or how to roll back</td><td>fill in <code>nguoiTruc</code>, <code>keHoachLui</code>, <code>changeRequest</code></td></tr>
</tbody></table>
<p><strong>Solutions to the two CKA-style tasks.</strong> Task A (w1, after the control plane is upgraded):</p>
<pre><code class="language-bash">sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm kubectl
sudo kubeadm upgrade node
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
sudo apt-mark unhold kubelet &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet
kubectl uncordon w1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>kubeadm upgrade node</code> on w1 reports it finished; drain prints <code>node/w1 drained</code>; at the end <code>kubectl get nodes</code> shows w1 <code>Ready</code> with VERSION <code>v1.37.4</code>. The <code>kubectl drain</code>/<code>uncordon</code> commands are typed on a machine with kubectl (usually cp1), the <code>apt</code>/<code>kubeadm</code> parts on w1. <strong>Done when:</strong> w1 is Ready v1.37.4, no SchedulingDisabled.</p></div>
<p>Task B (drain hangs on the PDB, without deleting the PDB). Way 1 keeps the PDB and adds a replica; way 2 lowers <code>minAvailable</code>. Both are accepted by grader <code>07</code> in the output above; the delete-the-PDB way loses points because the PDB disappears:</p>
<pre><code class="language-bash">kubectl get pdb
kubectl describe pdb api
kubectl scale deployment api --replicas=4
kubectl get pdb
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --timeout=120s</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> before the fix, <code>kubectl get pdb</code> shows ALLOWED DISRUPTIONS = 0 and drain keeps reporting it cannot evict a pod; after <code>scale</code> to 4 replicas and waiting for the new pod to be Ready, ALLOWED DISRUPTIONS = 1 and drain proceeds to <code>drained</code>. <strong>Done when:</strong> the drain ends within 120 seconds and the <code>api</code> PDB still exists.</p></div>

<h3>17. Related knowledge — where to go next</h3>
<ul>
<li><strong>Chapter 4 — etcd:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">lesson 4.3</a> turn the "minimum copy" of G2 (already moved off the node with <code>scp</code>) into a real backup: integrity checked, taken on a schedule, restore rehearsed. Milestone 4 is the patch for the weakness that remains: a hand-taken copy that has never been restored.</li>
<li><strong>Chapter 5 — certificates and access:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">lesson 5.2</a> teaches <code>kubeadm certs</code> in more depth than the "renewed during upgrade" you measured in M7.</li>
<li><strong>Incident process and operations:</strong> runbooks and maintenance nights connect to the <a href="/courses/incident-response">incident-response</a> and <a href="/courses/van-hanh-he-thong-lon">van-hanh-he-thong-lon</a> courses (to be learned in depth there); Raft and etcd quorum in more depth in <a href="/courses/distributed-systems">distributed-systems</a>; building and upgrading clusters from code in <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</li>
<li><strong>Watching the cluster during an upgrade:</strong> metrics and alerts in <a href="/courses/observability-monitoring">observability-monitoring</a>; <a href="/courses/github-actions">github-actions</a> for running the static check on every pull request.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01</code> on <code>tot/</code> and then <code>hong/</code>; count the ✗ lines and note the codes of the three faults you find "scariest", with the reason.</li>
<li>Run <code>02</code> on <code>hong/</code>; point out the root cause at step 3 and explain why so many later lines report that the cp1 kubelet is newer than kube-apiserver.</li>
<li>Edit <code>tot/ung-dung.yaml</code>: set <code>minAvailable: 3</code> for <code>api</code>; run <code>01</code> and <code>02</code> to see which check catches it first and which later.</li>
<li>Change <code>gia-dinh-thoi-gian.yaml</code> to the numbers you measured in G4–G5 and run <code>04</code>.</li>
<li>Fill in <code>ho-so-moc3.yaml</code> from your measurements on the three VMs and run <code>05-cham-moc3.mjs</code>.</li></ol>
<p><strong>Done when:</strong> <code>01</code> on <code>tot/</code> prints "0 lỗi", on <code>hong/</code> prints "15 lỗi, 1 cảnh báo"; <code>02</code> on <code>tot/</code> prints "0 lỗi trong các bước" with a clean final check; <code>05</code> on your dossier prints "Điểm: 10/10" (or you can explain each lost point).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">dossier / cross-check</span><span class="v">a set of files in Git describing one upgrade night, and putting them side by side to ask whether the places where they promise each other line up</span></div>
<div class="kv"><span class="k">state machine / runbook</span><span class="v">a program that keeps a state and checks whether each step is valid; a step-by-step sheet for a repeatable job, written before it is needed</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (PDB)</span><span class="v">an object declaring the minimum number of replicas that must stay healthy while pods are evicted on purpose</span></div>
<div class="kv"><span class="k">drain</span><span class="v">cordon a node, then evict its pods through the eviction API so the node empties safely</span></div>
<div class="kv"><span class="k">hop</span><span class="v">one upgrade of exactly one minor version</span></div>
<div class="kv"><span class="k">preflight check</span><span class="v">a condition a tool such as kubeadm checks by itself before doing the real work; <code>upgrade</code> has only a few (such as <code>ControlPlaneNodesReady</code>), fewer than <code>init</code>/<code>join</code></span></div>
<div class="kv"><span class="k">static pod</span><span class="v">a pod the kubelet runs from a file in <code>/etc/kubernetes/manifests</code>, without the scheduler; kubeadm's kube-apiserver and etcd are of this kind</span></div>
<div class="kv"><span class="k">probe</span><span class="v">a loop that calls a service at a steady rhythm to count failed requests during maintenance</span></div>
<div class="kv"><span class="k">change request</span><span class="v">a request to change infrastructure, with an ID, a window and an approver</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An upgrade night is dossier + runbook + functional check; the three must agree, and a cross-check catches the mismatches before you touch the cluster.</li>
<li>"Documentation" rules (skipping a minor, a kubelet newer than the apiserver, PDBs) are not negotiable; team conventions (a fresh backup, on-call people, a change request) are the safety net you choose.</li>
<li>A runbook is a state machine: fix the FIRST error, because one early error makes every later line report wrongly.</li>
<li>A drain proceeds only when the flags are complete, the PDB allows it (replicas − minAvailable ≥ 1) and replacement pods have room — do not delete the PDB to get around it.</li>
<li>The maintenance window is a calculation, not a hope; if it does not fit, split the night (control planes first, workers later, legal because the kubelet may be up to three minors older).</li>
<li>The evidence of milestone 3 is real measurement: versions before/after, PDB, drain, the probe loop, certificates and the snapshot — not promises.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The official page on upgrade order for control planes and workers; compare it with your runbook.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Drain, eviction and PodDisruptionBudget from the original documentation — the source of the rules the simulator keeps.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The table of who may differ from whom by how many versions; the basis of R01, R02 and M2.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real Kubernetes incidents, including Reddit 14 Mar 2023 and Datadog 8 Mar 2023.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab + Mốc dự án 3</span>
<h2>Đêm nâng cấp cụm LabFlow từ 1.36 lên 1.37: kiểm chéo hồ sơ, chạy sổ tay trên máy mô phỏng, rồi làm thật trên ba máy ảo — Mốc dự án 3</h2>
<p class="lead">Bốn bài của chương 3 dạy từng mảnh: luật lệch phiên bản, nâng cấp bằng kubeadm, drain/cordon, thêm bớt node. Bài lab này ghép chúng thành MỘT đêm làm việc. Bạn sẽ chạy một bộ kiểm chéo (15 phép) trên "hồ sơ nâng cấp" nằm trong Git, tìm 15 lỗi trong bản hỏng, chạy sổ tay đêm nâng cấp qua một máy trạng thái (thứ tự bước, cờ drain, PodDisruptionBudget, sức chứa của node còn lại), để kubectl thật sinh manifest ứng dụng thử, ước lượng cửa sổ bảo trì — rồi nâng cụm ba node của bạn từ 1.36 lên 1.37 thật, vừa drain vừa đo xem ứng dụng có bị gián đoạn không. Đó là Mốc dự án 3 của cụm LabFlow.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-3-5-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-3-5-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 3: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">bài 3.1</a> (kubelet không được mới hơn kube-apiserver, kubectl lệch ±1, mỗi lần chỉ nâng một bản minor, quét API bị gỡ), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">bài 3.2</a> (control plane đầu tiên: kubeadm → plan → apply; rồi drain → kubelet → restart → uncordon; static pod bị tái sinh), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">bài 3.3</a> (drain bên trong, DaemonSet/emptyDir/pod trần, PDB) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-4-them-bot-node">bài 3.4</a> (token join, gỡ và thay node, vá hệ điều hành, danh sách kiểm sau bảo trì). Bài này KHÔNG giảng lại: nó dùng cả bốn cùng lúc, và mỗi phép kiểm ghi rõ thuộc bài nào — chỗ nào lúng túng thì quay lại đúng bài đó. Nền Pod/Deployment ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kubernetes 0.2 — Kiến trúc cụm trong một hình</a>.</p></div>

<h3>1. Đề bài: ticket của đêm nâng cấp</h3>
<p class="note-ct">Tình huống minh hoạ (không phải sự việc có thật): mentor ở một dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps — "Cụm lab đang 1.36, đội muốn lên 1.37 trong cửa sổ bảo trì 02:00–04:00. Anh không muốn nghe 'em gõ theo bài hướng dẫn'. Trước đêm đó em nộp hồ sơ nâng cấp trong Git và kết quả kiểm; sau đêm đó em nộp bằng chứng: mọi node lên bản mới, không node nào còn cordon, ứng dụng thử không bị ngắt, và một bản chụp trước/sau." Đây là kiểu việc thật của tuần đầu: được làm trên cụm nháp, có người soát, và bằng chứng quý hơn lời hứa "em làm xong rồi".</p>
<p>Bạn làm tám việc. Mỗi việc ôn một phần của chương 3:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm / chương trình trong lab này</th></tr></thead><tbody>
<tr><td>3.1</td><td>mỗi lần một bản minor; kubectl ±1; quét API bị gỡ</td><td><code>01</code> R01–R03; <code>05</code> M1, M2</td></tr>
<tr><td>3.2</td><td>node Ready, swap tắt, sao lưu etcd, kho apt, thứ tự control plane → worker, chứng chỉ được gia hạn</td><td><code>01</code> R04–R06, R14; <code>02</code> (cả sổ tay); <code>05</code> M7, M8</td></tr>
<tr><td>3.3</td><td>drain đòi đủ cờ; PDB; pod trần; pod thay thế cần chỗ</td><td><code>01</code> R07–R11; <code>02</code> bước drain; <code>03</code>; <code>07</code>; <code>05</code> M3–M6</td></tr>
<tr><td>3.4</td><td>thêm trước gỡ sau; bí mật không vào Git; kiểm sau bảo trì</td><td><code>01</code> R12, R13; <code>02</code> bước verify</td></tr>
<tr><td>Quy ước của đội</td><td>change request, người trực, thời gian cửa sổ</td><td><code>01</code> R06, R14, R15; <code>04</code></td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc hồ sơ tốt</span><span class="lz-d"><code>01</code> chạy trên <code>tot/</code>: 15 phép kiểm, 0 lỗi</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm lỗi hồ sơ hỏng</span><span class="lz-d"><code>01</code> trên <code>hong/</code>: 15 lỗi + 1 cảnh báo</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy sổ tay</span><span class="lz-d"><code>02</code>: máy trạng thái chạy sổ tay tốt và sổ tay hỏng</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Manifest thật + cửa sổ</span><span class="lz-d"><code>03</code> kubectl thật, <code>04</code> ước lượng phút</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nâng thật</span><span class="lz-d">ba máy ảo: sao lưu → cp1 → w1 → w2, vừa drain vừa probe</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Đo, chấm, nộp</span><span class="lz-d"><code>05</code> chấm hồ sơ bạn đo; tag <code>moc-3</code></span></div>
</div>
<div class="callout ok"><p><strong>Điều kiện để chạy mã trong bài:</strong> Node 22 trở lên, gói <code>js-yaml</code> (<code>npm install js-yaml@4</code> trong thư mục làm việc) và <code>kubectl</code> trong PATH (chỉ cần phần client — chương trình <code>03</code> đặt <code>KUBECONFIG</code> trỏ vào tệp rỗng nên không đụng cụm nào). Mã viết theo đường dẫn <code>chay/cka-3-5-lab/…</code> của kho bài; ở máy bạn hãy lưu cùng cấu trúc. Output in trong bài chạy trên máy soạn (macOS arm64, Node 26.8.1, kubectl v1.34.1, ngày 10/12/2026) — máy bạn sẽ khác phiên bản nhưng cùng dạng. Mục 8 chạy trên ba máy ảo của bạn (<code>cp1</code>, <code>w1</code>, <code>w2</code> — xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>) và cụm đã dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">bài 2.6</a>, đang ở 1.36.x.</p></div>
<div class="callout warn"><p><strong>Ba loại nội dung trong bài này — đừng nhầm:</strong> (1) <em>chạy thật ở máy soạn</em>: <code>kubectl</code> client sinh manifest, <code>js-yaml</code> đọc lại, <code>kubectl drain --help</code> thật để kiểm tên cờ — có khối "output"; (2) <em>mô phỏng</em>: <code>01</code>, <code>02</code>, <code>04</code>, <code>05</code>, <code>07</code> chạy bằng Node, dòng đầu luôn ghi "MÔ PHỎNG (không phải … thật)", chúng KHÔNG phải kubeadm hay kubectl; (3) <em>lệnh cho bạn gõ trên ba máy ảo</em> ở mục 8 — máy soạn không có cụm nên không có output, chỉ có mô tả điều bạn cần thấy và tiêu chí Đạt.</p></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Lưu <code>lib.mjs</code>, <code>01-kiem-ke-hoach.mjs</code> và thư mục <code>tot/</code>, <code>hong/</code>. Viết vào README (3–4 dòng): mỗi phép kiểm R01–R15 bảo vệ điều gì, thuộc bài nào của chương 3, và nó là <em>luật của tài liệu Kubernetes</em> hay <em>quy ước của đội</em>.</li>
<li>Chạy <code>01</code> trên <code>hong/</code> (output ở mục 4). Với MỖI dòng ✗, viết một câu "triệu chứng tôi sẽ thấy trên cụm" và một câu "tôi sửa ở đâu". Sau đó mới đối chiếu lời giải cuối bài.</li>
<li>Chạy <code>02</code> trên <code>hong/ke-hoach.yaml</code>: trong 17 dòng SAI (26 thông báo lỗi), chỉ ra SÁU lỗi gốc, rồi sửa thành <code>ke-hoach-cua-toi.yaml</code> chạy ra 0 lỗi.</li>
<li>Chạy <code>03</code> và <code>04</code>; đổi số trong <code>gia-dinh-thoi-gian.yaml</code> cho khớp máy ảo của bạn và tự tính lại bằng tay một dòng.</li>
<li>Nâng cụm thật trên ba máy ảo (mục 8): từ 1.36.x lên 1.37.x, drain từng worker có PDB bảo vệ, chạy vòng probe suốt lúc drain.</li>
<li>Điền <code>ho-so-moc3.yaml</code> từ số đo thật và chạy <code>05-cham-moc3.mjs</code> cho tới khi được 10/10 (hoặc giải thích rõ chỗ mất điểm).</li>
<li>Làm hai tác vụ kiểu CKA ở mục 10 trong thời gian gợi ý.</li></ol>

<h3>2. Hồ sơ nâng cấp là gì, và vì sao kiểm chéo</h3>
<p><strong>Hồ sơ nâng cấp</strong> (upgrade dossier) ở đây là ba tệp nằm cạnh nhau trong Git: <code>cum.yaml</code> (ảnh chụp trạng thái cụm: phiên bản, node Ready chưa, swap, sao lưu), <code>ung-dung.yaml</code> (ứng dụng đang chạy: số bản, yêu cầu CPU, PDB, nằm ở node nào) và <code>ke-hoach.yaml</code> (sổ tay từng bước + người trực + kế hoạch lùi). Mỗi tệp tự nó có thể "hợp lệ" mà ghép lại vẫn hỏng: sổ tay ghi drain nhưng thiếu cờ cho emptyDir của ứng dụng <code>web</code>; PDB của <code>api</code> hợp lệ nhưng cộng với số bản thì không bao giờ cho đuổi pod nào. <strong>Kiểm chéo</strong> (cross-check) là đặt các tờ giấy cạnh nhau và hỏi "chỗ hẹn nhau có khớp không?". Liên tưởng: trước chuyến bay, phi công không chỉ nhìn "máy bay đẹp" — họ đối chiếu bảng nhiên liệu, bảng thời tiết và kế hoạch bay với nhau. Một tờ đúng chưa đủ; ba tờ phải khớp.</p>
<p>Tệp <code>cum.yaml</code> của bản tốt — <em>ảnh chụp do bài tự đặt</em>, không đọc từ máy thật; trên máy bạn mỗi trường lấy bằng một lệnh ở mục 8. Hai trường đáng để ý: <code>apiBiGo</code> (bài 3.1: đã quét kho manifest tìm API bị gỡ chưa) và <code>chinhSach.backupMaxHours</code> (<em>quy ước của đội</em>, không phải luật Kubernetes — bài 3.2 chỉ nói "sao lưu là thực hành tốt"; con số 24 giờ là đội chọn):</p>
<pre><code class="language-yaml"># Hồ sơ nâng cấp LabFlow — BẢN TỐT. Mọi số trong tệp do bài TỰ ĐẶT (không đọc từ máy thật);
# trên máy bạn, mỗi trường lấy bằng một lệnh (mục 8 của bài).
cluster: labflow
doiPhienBan: { tu: 1.36.8, den: 1.37.4 }   # bản vá lấy từ trang Releases đọc ngày 10/12/2026 (như bài 3.2)
kubectlMay: 1.36.8                          # kubectl trên máy của người đi nâng cấp
kho: v1.36                                  # dòng kho apt đang trỏ trên các node (bài 3.2 mục 4)
apiBiGo: { daQuet: true, conLai: 0 }        # đã quét kho manifest tìm apiVersion bị gỡ (bài 3.1)
etcdBackup: { taken: true, ageHours: 3, offNode: true }
chinhSach: { backupMaxHours: 24 }           # QUY ƯỚC CỦA ĐỘI, không phải luật Kubernetes
nodes:
  - { name: cp1, role: control-plane, ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 2000 }
  - { name: w1,  role: worker,        ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 4000 }
  - { name: w2,  role: worker,        ready: true, swapOn: false, kubelet: 1.36.8, cpuAllocatable: 4000 }</code></pre>
<p>Bản đồ trạng thái cụm lúc bắt đầu, cùng ba máy của bài 0.1 (CPU là <em>requests</em> tính bằng mili-core; "hồ sơ" chỉ cần những con số này để tính sức chứa):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">cp1 — control plane</span><span class="lz-v">kubelet 1.36.8 · CPU cấp được 2000m · chạy coredns (1 bản), cni-agent · không nhận pod ứng dụng</span></div>
<div class="lz-layer"><span class="lz-k">w1 — worker</span><span class="lz-v">kubelet 1.36.8 · CPU cấp được 4000m · api ×1, web ×1, coredns ×1, cni-agent</span></div>
<div class="lz-layer"><span class="lz-k">w2 — worker</span><span class="lz-v">kubelet 1.36.8 · CPU cấp được 4000m · api ×2, web ×1, cni-agent</span></div>
</div>

<h3>3. Mã khởi đầu 1 — 01-kiem-ke-hoach.mjs: mười lăm phép kiểm chéo</h3>
<p>Chương trình đọc ba tệp trong thư mục bạn chỉ định (<code>tot</code> hoặc <code>hong</code>) và chạy 15 phép kiểm. Mỗi phép in <code>✓</code>/<code>✗</code>, mã R, bài của chương 3 và <em>nguồn của luật</em>: "tài liệu" (có trên kubernetes.io) hay "quy ước đội" (công ty tự đặt). Phép R08 là cảnh báo (<code>!</code>), không tính là lỗi: ứng dụng một bản thì drain sẽ ngắt nó, nhưng có đội chấp nhận.</p>
<p><strong>Đếm cho khớp (đừng chấm rubric sai):</strong> "15 phép" nghĩa là 15 dòng có thể ✗ = R01–R07 và R09–R15, với R06 tách đôi thành R06a và R06b (R08 là cảnh báo nên không nằm trong 15). Bảng dưới gộp R04+R05 và R14+R15 vào một dòng cho gọn, nhưng chương trình in chúng thành hai dòng riêng — nên bản <code>hong/</code> có đúng "15 lỗi, 1 cảnh báo".</p>
<table><thead><tr><th>Mã</th><th>Bài</th><th>Phép kiểm</th></tr></thead><tbody>
<tr><td>R01</td><td>3.1</td><td>chỉ nâng đúng một bản minor</td></tr>
<tr><td>R02</td><td>3.1</td><td>kubectl của máy nâng cấp lệch ≤ 1 bản so với apiserver (cả trước lẫn sau)</td></tr>
<tr><td>R03</td><td>3.1</td><td>đã quét kho manifest tìm API bị gỡ và không còn manifest dính</td></tr>
<tr><td>R04, R05</td><td>3.2</td><td>mọi node Ready; swap tắt</td></tr>
<tr><td>R06a, R06b</td><td>3.2</td><td>bản sao lưu etcd tồn tại, mới hơn ngưỡng của đội, và nằm NGOÀI node control plane</td></tr>
<tr><td>R07</td><td>3.3</td><td>PDB cho phép đuổi ít nhất một pod (replicas − minAvailable ≥ 1, hoặc maxUnavailable ≥ 1)</td></tr>
<tr><td>R08</td><td>3.3</td><td>(cảnh báo) ứng dụng một bản</td></tr>
<tr><td>R09</td><td>3.3</td><td>pod trần (không controller) phải nằm trong danh sách "chấp nhận mất"</td></tr>
<tr><td>R10</td><td>3.3</td><td>mỗi bước drain có đủ cờ cho những pod nằm trên node đó</td></tr>
<tr><td>R11</td><td>3.3</td><td>drain từng worker: pod thay thế có chỗ để xếp lịch không</td></tr>
<tr><td>R12</td><td>3.4</td><td>nếu có thay node: thêm node mới trước, gỡ node cũ sau</td></tr>
<tr><td>R13</td><td>3.4</td><td>không có token join hay <code>certificateKey</code> trong tệp sẽ vào Git</td></tr>
<tr><td>R14, R15</td><td>3.2 / đội</td><td>có người trực + kế hoạch lùi; có mã change request và cửa sổ bảo trì</td></tr>
</tbody></table>
<p>Hai phép đáng đọc mã vì chúng là chỗ người mới hay nghĩ sai. R07 chỉ là phép trừ, nhưng đó chính là điều khiến <code>kubectl drain</code> lặp lại "will retry after 5s" mãi (bài 3.3): nếu <code>replicas − minAvailable &lt; 1</code> thì API từ chối mọi lần đuổi pod. R10 dùng chung hàm <code>drain()</code> trong <code>lib.mjs</code> với bộ mô phỏng — nghĩa là phép kiểm tĩnh và sổ tay chạy cùng một luật:</p>
<pre><code class="language-javascript">// R07 3.3 — PDB phải cho phép đuổi ít nhất 1 pod
const chan = app.apps.filter((a) =&gt; a.pdb &amp;&amp; (a.pdb.minAvailable !== undefined ? a.replicas - a.pdb.minAvailable : a.pdb.maxUnavailable) &lt; 1);
R('R07', '3.3', 'tài liệu', chan.map((a) =&gt; &#96;PDB của &#36;{a.name} (replicas=&#36;{a.replicas}, &#36;{a.pdb.minAvailable !== undefined ? 'minAvailable=' + a.pdb.minAvailable : 'maxUnavailable=' + a.pdb.maxUnavailable}) không bao giờ cho đuổi pod&#96;).join('; ') || null);
…
// R10 3.3 — mỗi bước drain phải có đủ cờ cần cho pod trên node đó
const s0 = khoiTao(cum, app); const thieu = [];
for (const b of kh.buoc.filter((x) =&gt; x.op === 'drain')) {
  const r = drain(structuredClone(s0), app, b.node, b.flags ?? [], kh.chapNhanMat ?? []);
  for (const l of r.loi.filter((x) =&gt; /thiếu --/.test(x))) thieu.push(&#96;drain &#36;{b.node}: &#36;{l.replace(/^.*— /, '')}&#96;);
}
R('R10', '3.3', 'tài liệu', thieu.join('; ') || null);</code></pre>
<p>Chạy trên bản tốt trước. Mong đợi: tất cả ✓, "0 lỗi". Nếu bản tốt không sạch thì bộ kiểm hỏng, không phải hồ sơ:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/01-kiem-ke-hoach.mjs tot
node chay/cka-3-5-lab/01-kiem-ke-hoach.mjs hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc tệp trong tot/ và so với luật bài 3.1–3.4; không chạm máy nào.
Hồ sơ: tot/  1.36.8 → 1.37.4

✓ R01  [bài 3.1, tài liệu] ổn
✓ R02  [bài 3.1, tài liệu] ổn
✓ R03  [bài 3.1, tài liệu] ổn
✓ R04  [bài 3.2, tài liệu] ổn
✓ R05  [bài 3.2, tài liệu] ổn
✓ R06a [bài 3.2, quy ước đội] ổn
✓ R06b [bài 3.2, quy ước đội] ổn
✓ R07  [bài 3.3, tài liệu] ổn
✓ R09  [bài 3.3, tài liệu] ổn
✓ R10  [bài 3.3, tài liệu] ổn
✓ R11  [bài 3.3, tài liệu] ổn
✓ R12  [bài 3.4, tài liệu] ổn
✓ R13  [bài 3.4, tài liệu] ổn
✓ R14  [bài 3.2, quy ước đội] ổn
✓ R15  [quy ước đội] ổn

0 lỗi</div>
<p>Đọc kết quả: dòng đầu nói thẳng đây là mô phỏng đọc tệp, không chạm máy nào. Các phép "quy ước đội" (R06a, R06b, R14, R15) cũng xanh — nhưng nếu đội bạn không đặt quy ước ấy thì chúng chỉ là gợi ý, còn các phép "tài liệu" thì không thương lượng được.</p>

<h3>4. Bài tập đọc lỗi: mười lăm lỗi của hồ sơ hong/</h3>
<p>Bản <code>hong/</code> cố ý cài lỗi, mỗi lỗi bắt nguồn từ một bài của chương 3. Chạy lại cùng chương trình trên thư mục hỏng và <em>chưa</em> đọc lời giải:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc tệp trong hong/ và so với luật bài 3.1–3.4; không chạm máy nào.
Hồ sơ: hong/  1.35.12 → 1.37.4

✗ R01  [bài 3.1, tài liệu] nhảy 2 bản minor (1.35.12 → 1.37.4); kubeadm chỉ nâng từng bản một
✗ R02  [bài 3.1, tài liệu] kubectl 1.33.0 lệch 2 bản so với apiserver 1.35.12 (luật ±1)
✗ R03  [bài 3.1, tài liệu] chưa quét kho manifest tìm apiVersion bị gỡ
✗ R04  [bài 3.2, tài liệu] w1 chưa Ready
✗ R05  [bài 3.2, tài liệu] w2 đang bật swap
✗ R06a [bài 3.2, quy ước đội] bản sao lưu 72 giờ tuổi &gt; 24 giờ
✗ R06b [bài 3.2, quy ước đội] bản sao lưu nằm trên chính node control plane — mất node là mất cả hai
✗ R07  [bài 3.3, tài liệu] PDB của api (replicas=3, minAvailable=3) không bao giờ cho đuổi pod
✗ R09  [bài 3.3, tài liệu] pod trần debug-shell (trên w2) sẽ mất vĩnh viễn khi drain --force, chưa ai chấp nhận
✗ R10  [bài 3.3, tài liệu] drain cp1: thiếu --ignore-daemonsets; drain w1: thiếu --delete-emptydir-data; drain w2: thiếu --force
✗ R11  [bài 3.3, tài liệu] drain w1: pod thay thế của report cần 3000m nhưng không node nào đủ chỗ → Pending (ứng dụng thiếu bản)
✗ R12  [bài 3.4, tài liệu] thay w2 bằng w3 theo thứ tự [go,them] — phải thêm node mới và đợi Ready trước khi gỡ node cũ
✗ R13  [bài 3.4, tài liệu] bí mật trong tệp sẽ vào Git: joinToken
✗ R14  [bài 3.2, quy ước đội] không ghi người trực
✗ R15  [quy ước đội] chưa có mã change request / cửa sổ bảo trì
! R08  [bài 3.3, tài liệu] ứng dụng một bản (report) sẽ ngắt khi node chứa nó bị drain

15 lỗi, 1 cảnh báo</div>
<p><strong>Việc của bạn:</strong> với mỗi dòng ✗, viết hai câu — (a) triệu chứng bạn sẽ thấy nếu cứ nâng mà không kiểm, (b) tệp nào và dòng nào bạn sửa. Ví dụ cho R07: (a) <code>kubectl drain w1</code> in lại "Cannot evict pod … will retry after 5s" mãi, node bị cordon nhưng pod <code>api</code> không đi đâu; (b) <code>ung-dung.yaml</code>: hoặc tăng <code>replicas</code> của api lên 4, hoặc hạ <code>minAvailable</code> xuống 2 (bài 3.3 mục 5). Lưu ý có hai nhóm lỗi: nhóm "tài liệu" thì trên cụm thật sẽ làm bước đó THẤT BẠI hoặc đứng; nhóm "quy ước đội" thì cụm vẫn chạy nhưng bạn mất lưới an toàn khi sự cố.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "toàn ✓ nghĩa là an toàn".</strong> Bộ kiểm tĩnh chỉ bắt được điều nó biết để hỏi. Nó không biết đĩa của w2 đang đầy 98%, không biết tường lửa chặn cổng 6443 giữa hai node, không biết kho apt đã bị mirror lỗi thời. "0 lỗi" nghĩa là "hồ sơ nhất quán với chính nó và với luật bài đã dạy", không phải "đêm nay chắc chắn êm". Cách tránh: coi bộ kiểm là bước ĐẦU trong checklist, sau nó vẫn phải thử trên cụm nháp, vẫn phải chạy kiểm chức năng sau mỗi hop (bài 3.2 mục 10) — mục 12 bên dưới nói rõ nó bắt được gì và không bắt được gì.</p></div>

<h3>5. Mã khởi đầu 2 — 02-so-tay-dem.mjs: sổ tay đêm nâng cấp là một máy trạng thái</h3>
<p><strong>Máy trạng thái</strong> (state machine) là chương trình giữ "ảnh chụp trạng thái cụm" và với mỗi bước hỏi: bước này có hợp lệ trong trạng thái hiện tại không, và nó đổi trạng thái thế nào. Đó đúng là cách tư duy khi viết <strong>sổ tay vận hành</strong> (runbook — tờ hướng dẫn từng bước cho sự việc lặp lại): bước 6 chỉ có nghĩa nếu bước 5 đã xong. <code>02</code> giữ các luật của bài 3.1–3.3: kho apt phải khớp trước khi cài gói, drain trước khi nâng kubelet lên minor mới, <code>apply</code> chỉ một lần ở control plane đầu, worker dùng <code>upgrade node</code>, drain bị từ chối nếu thiếu cờ hoặc PDB không cho, pod thay thế cần chỗ trống; sau mỗi bước nó kiểm lại luật lệch (kubelet không mới hơn apiserver) — đây là phép kiểm của <em>bộ mô phỏng</em>, không phải của kubeadm: <code>kubeadm upgrade</code> không kiểm lệch này, người vận hành tự giữ bằng thứ tự control plane → worker. Nó BỎ QUA etcd thật, CoreDNS, kube-proxy, mạng, thời gian và mọi thứ bên trong kubeadm.</p>
<p>Sổ tay tốt (<code>tot/ke-hoach.yaml</code>, phần đầu: các trường quản trị và toàn bộ mười bước của control plane):</p>
<pre><code class="language-yaml"># Kế hoạch đêm nâng cấp 1.36.8 → 1.37.4 — BẢN TỐT. Thứ tự theo bài 3.2; cờ drain theo bài 3.3.
changeRequest: { id: CR-LABFLOW-0001, cuaSo: "02:00-04:00" }   # mã tự đặt
nguoiTruc: [mentor, thuc-tap-sinh]
keHoachLui: "Khôi phục từ snapshot etcd (chương 4); worker hỏng thì dựng lại bằng kubeadm join (bài 3.4)"
chapNhanMat: []                             # tên pod trần được phép mất khi drain
thayNode: null                              # đêm nay không thay node nào
buoc:
  - { op: etcd-backup, node: cp1 }
  - { op: repo, node: cp1, ver: v1.37 }
  - { op: install-kubeadm, node: cp1, ver: 1.37.4 }
  - { op: plan, node: cp1 }
  - { op: apply, node: cp1, ver: 1.37.4 }
  - { op: drain, node: cp1, flags: [ignore-daemonsets] }
  - { op: install-kubelet, node: cp1, ver: 1.37.4, kubectl: true }
  - { op: restart-kubelet, node: cp1 }
  - { op: uncordon, node: cp1 }
  - { op: verify, node: cp1 }</code></pre>
<p>Chạy hai sổ tay, bản tốt trước:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/02-so-tay-dem.mjs tot
node chay/cka-3-5-lab/02-so-tay-dem.mjs hong</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm hay kubectl thật) — thứ tự theo kubeadm-upgrade + upgrading-linux-nodes; drain theo safely-drain-node.
Sổ tay: tot/ke-hoach.yaml (26 bước), cụm labflow 1.36.8 → 1.37.4

 1. cp1  sao lưu etcd (snapshot)                              ok
 2. cp1  đổi kho apt sang v1.37                               ok
 3. cp1  cài kubeadm 1.37.4                                   ok
 4. cp1  kubeadm upgrade plan                                 ok
 5. cp1  kubeadm upgrade apply v1.37.4                        ok
 6. cp1  kubectl drain --ignore-daemonsets                    ok
 7. cp1  cài kubelet 1.37.4 + kubectl                         ok
 8. cp1  restart kubelet                                      ok
 9. cp1  kubectl uncordon                                     ok
10. cp1  kiểm chức năng (verify)                              ok
11. w1   đổi kho apt sang v1.37                               ok
…
26. w2   kiểm chức năng (verify)                              ok

→ 0 lỗi trong các bước.
Kiểm cuối buổi: tất cả node ở bản đích, không node nào còn cordon, mọi node đã verify</div>
<p>(Bài hiển thị 14 dòng đầu và 4 dòng cuối; chạy ở máy bạn để thấy đủ 26 bước.) Sổ tay hỏng <code>hong/ke-hoach.yaml</code> dưới đây thiếu bước, sai thứ tự và ghi cờ drain sai. Chú ý nó chạy trên <em>cụm hỏng</em> (đang 1.35.12), nên có thêm lỗi ở dữ liệu — không chỉ ở sổ tay:</p>
<pre><code class="language-yaml"># Kế hoạch đêm nâng cấp — BẢN HỎNG (cố ý): thiếu đủ thứ, và sổ tay có lỗi thứ tự.
nguoiTruc: []
joinToken: "abcdef.0123456789abcdef"       # token join dán vào tệp sẽ vào Git
chapNhanMat: []
thayNode: { go: w2, them: w3, thuTu: [go, them] }
buoc:
  - { op: repo, node: cp1, ver: v1.37 }
  - { op: install-kubeadm, node: cp1, ver: 1.37.4 }
  - { op: apply, node: cp1, ver: 1.37.4 }
  - { op: install-kubelet, node: cp1, ver: 1.37.4, kubectl: true }
  - { op: drain, node: cp1, flags: [] }
  - { op: restart-kubelet, node: cp1 }
  - { op: uncordon, node: cp1 }
  - { op: install-kubeadm, node: w1, ver: 1.37.4, kubectl: true }
  - { op: upgrade-node, node: w1 }
  - { op: drain, node: w1, flags: [ignore-daemonsets] }
  - { op: install-kubelet, node: w1, ver: 1.37.4 }
  - { op: restart-kubelet, node: w1 }
  - { op: repo, node: w2, ver: v1.37 }
  - { op: install-kubeadm, node: w2, ver: 1.37.4, kubectl: true }
  - { op: apply, node: w2, ver: 1.37.4 }
  - { op: drain, node: w2, flags: [ignore-daemonsets, delete-emptydir-data] }
  - { op: install-kubelet, node: w2, ver: 1.37.4 }
  - { op: restart-kubelet, node: w2 }
  - { op: uncordon, node: w2 }</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm hay kubectl thật) — thứ tự theo kubeadm-upgrade + upgrading-linux-nodes; drain theo safely-drain-node.
Sổ tay: hong/ke-hoach.yaml (19 bước), cụm labflow 1.35.12 → 1.37.4

 1. cp1  đổi kho apt sang v1.37                               ok
 2. cp1  cài kubeadm 1.37.4                                   ok
 3. cp1  kubeadm upgrade apply v1.37.4                        SAI ← chưa sao lưu etcd trước apply (quy ước của đội, bài 3.2 mục 3) | nhảy cóc 1.35.12 → 1.37.4: bỏ qua bản minor là không được hỗ trợ
 4. cp1  cài kubelet 1.37.4 + kubectl                         SAI ← nâng kubelet cp1 lên minor mới khi CHƯA drain
 5. cp1  kubectl drain                                        SAI ← có pod DaemonSet (cni-agent) — thiếu --ignore-daemonsets
 6. cp1  restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 7. cp1  kubectl uncordon                                     SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 8. w1   cài kubeadm 1.37.4 + kubectl                         SAI ← kho apt của w1 đang trỏ v1.35 — không có gói 1.37.4 (bước đổi kho đâu?) | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
 9. w1   kubeadm upgrade node                                 SAI ← kubeadm trên w1 là 1.35.12 — cài bản 1.37.4 trước | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
10. w1   kubectl drain --ignore-daemonsets                    SAI ← pod dùng emptyDir (web) — thiếu --delete-emptydir-data | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
11. w1   cài kubelet 1.37.4                                   SAI ← kho apt của w1 đang trỏ v1.35 — không có gói 1.37.4 (bước đổi kho đâu?) | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
12. w1   restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
13. w2   đổi kho apt sang v1.37                               SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
14. w2   cài kubeadm 1.37.4 + kubectl                         SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
15. w2   kubeadm upgrade apply v1.37.4                        SAI ← kubeadm upgrade apply chỉ dành cho control plane ĐẦU TIÊN — w2 là worker (worker dùng "upgrade node") | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
16. w2   kubectl drain --ignore-daemonsets --delete-emptydir-data SAI ← pod không có controller (debug-shell) — thiếu --force | kubelet cp1 1.37.4 MỚI hơn kube-apiserver
17. w2   cài kubelet 1.37.4                                   SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver
18. w2   restart kubelet                                      SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver | kubelet w2 1.37.4 MỚI hơn kube-apiserver
19. w2   kubectl uncordon                                     SAI ← kubelet cp1 1.37.4 MỚI hơn kube-apiserver | kubelet w2 1.37.4 MỚI hơn kube-apiserver

→ 26 lỗi trong các bước.
Kiểm cuối buổi:
  ✗ cp1: chưa có bước verify sau khi nâng
  ✗ w1: kubelet đang chạy 1.35.12, chưa tới 1.37.4
  ✗ w1: vẫn đang cordon (SchedulingDisabled)
  ✗ w1: chưa có bước verify sau khi nâng
  ✗ w2: chưa có bước verify sau khi nâng</div>
<p><strong>Cách đọc output dài này:</strong> đọc TỪ TRÊN XUỐNG và chỉ tin lỗi đầu tiên của mỗi chuỗi. Dòng "kubelet cp1 1.37.4 MỚI hơn kube-apiserver" lặp lại ở gần như mọi bước sau đó, nhưng nó không phải mười mấy lỗi riêng — nó là một lỗi gốc (bước 3 <code>apply</code> bị từ chối nên apiserver vẫn 1.35, trong khi bước 4 đã cài kubelet 1.37.4 lên cp1) cứ vang vọng. Sửa lỗi gốc rồi chạy lại là cách nhanh nhất, y như đọc stack trace. Sáu lỗi gốc của sổ tay hỏng:</p>
<ol>
<li>Không có bước sao lưu etcd trước <code>apply</code> (bước 3) — quy ước của đội, bài 3.2 mục 3.</li>
<li>Bước 3 còn bị chặn vì nhảy cóc 1.35.12 → 1.37.4 (lỗi này nằm ở dữ liệu <code>doiPhienBan</code>, trùng R01): phải hai hop, 1.35 → 1.36 rồi 1.36 → 1.37.</li>
<li>Bước 4 cài kubelet mới <em>trước</em> khi drain cp1; bước 5 drain cp1 thiếu <code>--ignore-daemonsets</code> (cp1 có pod DaemonSet <code>cni-agent</code>).</li>
<li>Control plane xong rồi nhưng w1 thiếu bước đổi kho apt (bước 8 và 11 báo "kho apt đang trỏ v1.35"), kéo theo bước 9 lỗi.</li>
<li>w1: drain thiếu <code>--delete-emptydir-data</code> (ứng dụng <code>web</code> có emptyDir); và cuối buổi w1 vẫn cordon, chưa uncordon, chưa verify.</li>
<li>w2: dùng <code>kubeadm upgrade apply</code> trên worker (đúng ra <code>upgrade node</code>) và drain thiếu <code>--force</code> cho pod trần <code>debug-shell</code>.</li>
</ol>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa lỗi cuối cùng trước.</strong> Người mới thấy dòng đỏ ở cuối (w2) và sửa nó trước, rồi chạy lại thấy lỗi vẫn đầy. Trong chuỗi phụ thuộc, lỗi ở trên làm hỏng trạng thái cho mọi dòng dưới. Cách tránh: luôn sửa lỗi ĐẦU TIÊN, chạy lại, lặp. Trên cụm thật điều này còn quan trọng hơn: bước 4 chạy được trên cụm thật nghĩa là kubelet 1.37 đã cài trên một cụm mà apiserver còn 1.35 — vi phạm luật lệch mà kubeadm không hề chặn, và bạn đã bấm trước khi biết.</p></div>

<h3>6. Mã khởi đầu 3 — 03-manifest-that.mjs: kubectl thật sinh ứng dụng thử và PDB</h3>
<p>Ứng dụng thử của Mốc 3 phải là manifest đúng, không gõ tay từng dòng. Chương trình <code>03</code> gọi <strong>kubectl thật</strong> ở máy soạn (client v1.34.1, <code>KUBECONFIG</code> trỏ tệp rỗng nên không có cụm nào bị chạm): <code>kubectl create deployment … --dry-run=client -o yaml</code> để sinh Deployment, <code>kubectl set resources … --local</code> để thêm <code>requests.cpu</code>, và <code>kubectl create poddisruptionbudget … --dry-run=client</code> để sinh PDB. Sau đó nó đọc lại tệp bằng <code>js-yaml</code> (lỗi thụt lề sẽ vỡ ngay), kiểm từng PDB có cho đuổi ít nhất một pod, và so các cờ drain của sổ tay với <code>kubectl drain --help</code> thật — để bắt lỗi gõ sai tên cờ trước khi chạy trên cụm. Phần C cố ý thêm một cờ gõ sai (<code>--ignore-daemonset</code>, thiếu chữ s) để bạn thấy bộ kiểm bắt được:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/03-manifest-that.mjs
node chay/cka-3-5-lab/04-cua-so-bao-tri.mjs</code></pre>
<div class="out">THẬT (kubectl client, không cần cụm): Client Version: v1.34.1

== A. Đọc lại app-moc3.yaml bằng js-yaml
  apps/v1 Deployment/api replicas=3 image=nginx:1.27 requests.cpu=100m
  policy/v1 PodDisruptionBudget/api minAvailable=2 selector={"app":"api"}
  apps/v1 Deployment/web replicas=2 image=nginx:1.27 requests.cpu=50m
  policy/v1 PodDisruptionBudget/web maxUnavailable=1 selector={"app":"web"}

== B. Mỗi PDB có cho đuổi ít nhất một pod không? (replicas − minAvailable ≥ 1, hoặc maxUnavailable ≥ 1)
  api: replicas=3 → được phép đuổi tối đa 1 pod cùng lúc ✓
  web: replicas=2 → được phép đuổi tối đa 1 pod cùng lúc ✓

== C. Cờ drain trong sổ tay tot/ke-hoach.yaml có trong &#96;kubectl drain --help&#96; THẬT không?
  --ignore-daemonsets    có
  --delete-emptydir-data có
  --ignore-daemonset     KHÔNG CÓ  ← (cờ này cố ý gõ sai thiếu chữ s)</div>
<p>Tệp <code>app-moc3.yaml</code> chương trình ghi ra (nửa đầu: Deployment <code>api</code> và PDB của nó, dòng 2–34; phần của <code>web</code> cùng dạng). Đây là tệp bạn <code>kubectl apply</code> ở mục 8. Hai điểm đáng nhìn: <code>minAvailable: 2</code> trên 3 bản cho phép đuổi một pod mỗi lần; <code>image: nginx:1.27</code> ghim tag, không dùng <code>latest</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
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
        resources:
          requests:
            cpu: 100m
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: api
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: api</code></pre>
<p>Lưu ý: tệp này chưa chạy trên cụm nào ở máy soạn — "sinh đúng" và "đọc lại được bằng js-yaml" là điều đã kiểm; "pod lên Running" là điều bạn kiểm ở mục 8.</p>

<h3>7. Mã khởi đầu 4 — 04-cua-so-bao-tri.mjs: cửa sổ bảo trì có đủ không</h3>
<p>Change request ghi cửa sổ 02:00–04:00, tức 120 phút. Một phép <strong>ước lượng</strong> (back-of-the-envelope — tính nhanh trên mặt sau phong bì) cho biết kế hoạch có khả thi không. Các số phút trong <code>gia-dinh-thoi-gian.yaml</code> là GIẢ ĐỊNH của bài (không đo từ máy thật); bạn thay bằng số của bạn: sau lần nâng đầu hãy ghi lại thời gian từng bước và đưa vào. Giả định thêm: control plane nâng lần lượt, worker nâng theo nhóm, nhân hệ số dự phòng 1.5.</p>
<div class="out">ƯỚC LƯỢNG theo giả định trong gia-dinh-thoi-gian.yaml (không phải số đo).
Một control plane đầu: 22 phút; mỗi control plane sau: 14 phút (không có apply, tính cả upgrade node); mỗi worker: 14 phút.
Cửa sổ: 120 phút; hệ số dự phòng ×1.5

LabFlow lab: 1 control plane + 2 worker, 1 worker mỗi nhóm
  control plane 22 + worker 2 nhóm × 14 = 28 → 50 phút; có dự phòng 75 phút ≤ cửa sổ 120 → VỪA

cụm công ty nhỏ, tuần tự: 3 control plane + 12 worker, 1 worker mỗi nhóm
  control plane 50 + worker 12 nhóm × 14 = 168 → 218 phút; có dự phòng 327 phút &gt; cửa sổ 120 → KHÔNG VỪA, tách đêm hoặc tăng songSong

cùng cụm đó, 2 worker cùng lúc: 3 control plane + 12 worker, 2 worker mỗi nhóm
  control plane 50 + worker 6 nhóm × 14 = 84 → 134 phút; có dự phòng 201 phút &gt; cửa sổ 120 → KHÔNG VỪA, tách đêm hoặc tăng songSong
</div>
<p>Tự tính lại dòng đầu: control plane 5 + 8 + 2 + 3 + 4 = 22; hai worker, mỗi nhóm một cái, mỗi cái 4 + 3 + 3 + 4 = 14, tổng 28; 22 + 28 = 50; nhân 1.5 = 75, nhỏ hơn 120. Hai dòng sau là bài học: cụm nhỏ của một công ty (3 control plane, 12 worker) nâng tuần tự mất 327 phút theo giả định này, và ngay cả khi nâng hai worker cùng lúc vẫn không vừa 120 phút (201). Lối ra không phải "làm vội hơn" mà là <em>tách đêm</em>: đêm thứ nhất control plane, đêm thứ hai các worker. Điều đó hợp lệ vì bảng ở bài 3.1 cho phép kubelet cũ hơn kube-apiserver tới ba bản minor — cụm có thể sống nhiều ngày ở trạng thái "control plane 1.37, worker 1.36" mà không vi phạm luật. Nâng hai worker cùng lúc chỉ nên khi PDB và sức chứa còn đủ (bài 3.2 mục 8).</p>

<h3>8. Trên ba máy ảo của bạn: một đêm nâng cấp thật (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Máy soạn không có cụm, nên mọi khối lệnh dưới đây là loại "bạn gõ" và KHÔNG có output. Với mỗi khối có một hộp "cần thấy" mô tả bằng lời và tiêu chí Đạt. Bạn cần cụm kubeadm ba node đã dựng ở bài 2.6, đang ở 1.36.x; các số 1.37.4 là bản vá lấy từ trang phát hành đọc ngày 10/12/2026 — bạn chạy sau có thể thấy bản vá mới hơn, hãy kiểm trang phát hành chính thức và thay số cho đúng (đừng trộn hai bản vá khác nhau trong cùng một đêm).</p>
<div class="callout danger"><p><strong>Làm trên cụm lab, đừng làm trên cụm có người dùng thật.</strong> Nâng cấp khởi động lại thành phần control plane; kubectl có thể báo connection refused vài giây (bài 3.2 mục 5.1). Mọi lệnh <code>apt</code> cần quyền root trên node.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">G0–G1</span><div class="lz-nbody"><div class="lz-ntitle">Chụp trước + cài ứng dụng thử</div><div class="lz-nsub">phiên bản, PDB, chứng chỉ; <code>api</code> 3 bản, <code>web</code> 2 bản</div></div></div>
<div class="lz-node"><span class="lz-badge">G2–G3</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu + mở cửa sổ probe</div><div class="lz-nsub">snapshot etcd tối thiểu; vòng curl mỗi giây</div></div></div>
<div class="lz-node"><span class="lz-badge">G4</span><div class="lz-nbody"><div class="lz-ntitle">Control plane cp1</div><div class="lz-nsub">kho → kubeadm → plan → apply → drain → kubelet → uncordon</div></div></div>
<div class="lz-node"><span class="lz-badge">G5</span><div class="lz-nbody"><div class="lz-ntitle">Worker w1, rồi w2</div><div class="lz-nsub">kubeadm → upgrade node → drain → kubelet → uncordon</div></div></div>
<div class="lz-node"><span class="lz-badge">G6</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm chức năng + chụp sau</div><div class="lz-nsub">node Ready v1.37.4, readyz, PDB, chứng chỉ → hồ sơ → bộ chấm</div></div></div>
</div>
<p><strong>G0 — Chụp "trước" (trên cp1).</strong> Bằng chứng trước là một nửa của Mốc 3:</p>
<pre><code class="language-bash">kubectl get nodes -o wide
kubectl version
kubectl get pdb -A
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubectl get nodes -o wide</code> liệt kê ba node STATUS <code>Ready</code>, cột VERSION <code>v1.36.x</code>; <code>kubectl version</code> in Server Version <code>v1.36.x</code>; <code>kubectl get pdb -A</code> chưa có PDB của ứng dụng (có thể "No resources found" nếu chưa cài gì); <code>kubeadm certs check-expiration</code> in bảng CERTIFICATE / EXPIRES / RESIDUAL TIME. Lưu cả bốn kết quả vào tệp — <code>05</code> sẽ cần "ngày còn lại nhỏ nhất" của bảng chứng chỉ. <strong>Đạt khi:</strong> ba node Ready và bạn có số "ngày còn lại nhỏ nhất" trước nâng cấp.</p></div>
<p><strong>G1 — Cài ứng dụng thử và PDB (trên cp1, có <code>app-moc3.yaml</code>).</strong> Dùng đúng tệp <code>03</code> đã sinh:</p>
<pre><code class="language-bash">kubectl apply -f app-moc3.yaml
kubectl expose deployment api --port=80 --type=NodePort
kubectl get deploy,pdb,pods -o wide
kubectl get svc api -o jsonpath='{.spec.ports[0].nodePort}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> Deployment <code>api</code> READY 3/3, <code>web</code> READY 2/2 (có thể mất vài chục giây để kéo ảnh <code>nginx:1.27</code>); <code>kubectl get pdb</code> có hai dòng — <code>api</code> với MIN AVAILABLE 2 và ALLOWED DISRUPTIONS 1, <code>web</code> với MAX UNAVAILABLE 1 và ALLOWED DISRUPTIONS 1; lệnh cuối in một số cổng nằm trong dải NodePort (mặc định 30000–32767 theo tài liệu Service). Pod phân bố trên w1 và w2 (cột NODE); cp1 có taint control-plane nên thường không nhận pod ứng dụng. <strong>Đạt khi:</strong> mọi pod Running và cột ALLOWED DISRUPTIONS của <code>api</code> là 1. Nếu là 0, đừng nâng: quay lại R07.</p></div>
<p><strong>G2 — Sao lưu trước khi nâng (trên cp1).</strong> Chương 4 sẽ dạy kỹ sao lưu và khôi phục etcd (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a> chụp snapshot, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a> khôi phục); ở đây bạn làm bản tối thiểu để Mốc 3 có lưới an toàn. Lệnh <code>snapshot save</code> cần đủ ba cờ chứng chỉ và <code>--endpoints</code>; lệnh chạy qua pod etcd của cụm (cách đã dùng ở bài 3.4 mục 3). Hai điều cần nhớ: ảnh etcd của kubeadm <em>không có shell</em>, nên <code>kubectl exec … -- etcdctl …</code> chạy thẳng binary <code>etcdctl</code> (đừng viết <code>sh -c</code>); và đường dẫn sau <code>snapshot save</code> là đường dẫn <em>trong container</em> — pod chỉ gắn hostPath <code>/var/lib/etcd</code> (thư mục dữ liệu etcd) nên tệp rơi ở đó. Tệp snapshot không nên nằm lẫn trong thư mục dữ liệu, vì vậy khối lệnh chuyển nó ra <code>/root/truoc-nang-cap/</code> ngay, rồi đóng gói và <code>scp</code> ra máy khác (để <code>offNode: true</code> là thật chứ không chỉ trong hồ sơ):</p>
<pre><code class="language-bash"># trên cp1: chép cấu hình kubeadm
sudo mkdir -p /root/truoc-nang-cap &amp;&amp; sudo cp -a /etc/kubernetes /root/truoc-nang-cap/
# trên cp1: chụp snapshot (ảnh etcd không có shell, exec chạy thẳng binary etcdctl; đường dẫn là đường dẫn TRONG container)
kubectl -n kube-system exec etcd-cp1 -- etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /var/lib/etcd/snap-truoc-3.db
# trên cp1: chuyển ngay tệp ra khỏi thư mục dữ liệu etcd
sudo mv /var/lib/etcd/snap-truoc-3.db /root/truoc-nang-cap/
sudo ls -l /root/truoc-nang-cap/snap-truoc-3.db
# trên cp1: đóng gói rồi cất RA KHỎI node (máy host hoặc một máy khác)
sudo tar czf /tmp/truoc-nang-cap.tgz -C /root truoc-nang-cap &amp;&amp; sudo chown "$USER" /tmp/truoc-nang-cap.tgz
chmod 600 /tmp/truoc-nang-cap.tgz
ssh &lt;user&gt;@&lt;máy-khác&gt; 'mkdir -p -m 700 ~/labflow-backup'   # tạo thư mục đích trước
scp /tmp/truoc-nang-cap.tgz &lt;user&gt;@&lt;máy-khác&gt;:~/labflow-backup/ &amp;&amp; rm /tmp/truoc-nang-cap.tgz   # gói có khoá riêng của CA: xoá bản ở đây, bản bên kia giữ kín</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm, không có etcd) — trên cụm của bạn, cần thấy:</strong> <code>cp -a</code> không báo lỗi; <code>etcdctl snapshot save</code> in thông báo đã lưu snapshot (nếu pod etcd báo không tìm thấy <code>etcdctl</code>, dùng etcdctl cài trên máy node — bài 4.1 dạy cách lấy đường dẫn chứng chỉ từ manifest static pod); <code>ls -l</code> cho thấy tệp <code>snap-truoc-3.db</code> trong <code>/root/truoc-nang-cap/</code> có kích thước khác 0; <code>scp</code> in tiến độ rồi kết thúc không lỗi; trên máy kia có <code>~/labflow-backup/truoc-nang-cap.tgz</code>. Đây là ghi chú trung thực: các lệnh này chưa được chạy thử trên cụm thật. <strong>Đạt khi:</strong> snapshot tồn tại, lớn hơn 0 byte VÀ đã có bản sao trên máy khác — chỉ khi đó bạn mới ghi <code>offNode: true</code> và <code>saoLuu.offNode: true</code> trong hồ sơ (M8 chấm cả hai ý). Chương 4 sẽ dạy kiểm bản sao và khôi phục thử.</p></div>
<p><strong>G3 — Mở cửa sổ probe (máy khác hoặc terminal thứ hai).</strong> Vòng lặp gọi dịch vụ <code>api</code> qua NodePort mỗi giây trong 120 giây và đếm mã trả về. Hãy chạy nó ngay trước G5 để nó phủ cả hai lần drain worker; nếu một vòng 120 giây không đủ, chạy hai vòng liên tiếp và cộng số liệu:</p>
<pre><code class="language-bash"># trên máy khác (hoặc terminal thứ hai)
IP=&lt;INTERNAL-IP của cp1&gt;
PORT=&lt;nodePort đã in ở bước trước&gt;
for i in $(seq 1 120); do curl -s -o /dev/null -w "%{http_code}&#92;n" --max-time 1 http://$IP:$PORT/; sleep 1; done | sort | uniq -c</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> khi chưa có gì xảy ra, một dòng dạng <code>120 200</code> (120 lượt, mã 200). Lượt nào hết 1 giây không trả lời thì curl in <code>000</code>. <strong>Đạt khi:</strong> bạn có hai số — tổng lượt và số lượt khác 200 — để điền vào <code>probe</code> của hồ sơ. Đây là thước đo trung thực: <code>drain</code> + PDB giảm gián đoạn chứ không hứa 0 lỗi (một pod đang tắt có thể còn nhận vài yêu cầu trong lúc cập nhật bảng định tuyến của Service) — nếu bạn thấy vài lượt lỗi, đó là dữ liệu, không phải thất bại; ghi lại và giải thích.</p></div>
<p><strong>G4 — Control plane (trên cp1).</strong> Đúng chuỗi của bài 3.2 mục 4–7. Đổi kho trước, rồi kubeadm, plan, apply, drain, kubelet, restart, uncordon:</p>
<pre><code class="language-bash"># trên cp1: đổi kho, cài kubeadm mới, xem kế hoạch
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
# trên cp1: apply khởi động lại kube-apiserver — kubectl có thể báo connection refused vài giây
sudo kubeadm upgrade apply v1.37.4
# trên cp1: drain cp1, nâng kubelet + kubectl, khởi động lại, mở lại
kubectl drain cp1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload
sudo systemctl restart kubelet
kubectl uncordon cp1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có kubeadm, không có cụm) — trên cp1 của bạn, cần thấy:</strong> <code>kubeadm upgrade plan</code> liệt kê bản có thể nâng tới (có <code>v1.37.4</code> nếu kho đã đổi đúng); <code>apply</code> hỏi xác nhận rồi in <code>SUCCESS! Your cluster was upgraded to "v1.37.4"</code>; sau drain, <code>kubectl get nodes</code> cho cp1 thêm <code>SchedulingDisabled</code>; sau restart và uncordon, cp1 <code>Ready</code> và VERSION <code>v1.37.4</code>, còn w1, w2 vẫn <code>v1.36.x</code> — đây là trạng thái lệch hợp lệ theo bảng bài 3.1. <strong>Đạt khi:</strong> cp1 Ready, v1.37.4, không còn SchedulingDisabled; <code>kubectl get pods -n kube-system</code> thấy kube-apiserver, kube-controller-manager, kube-scheduler, etcd của cp1 Running. Nếu <code>apply</code> báo lỗi, đừng thêm cờ ép: sang bài 3.2 mục 9.</p></div>
<div class="callout warn"><p><strong>Đừng hoảng khi kubectl "chết" vài giây.</strong> Lúc <code>apply</code> thay manifest static pod (pod do kubelet chạy từ tệp trong <code>/etc/kubernetes/manifests</code>), kube-apiserver bị khởi động lại; trên cụm một control plane như cụm này, mọi lệnh <code>kubectl</code> gõ trong khoảng đó đều báo <code>connection refused</code>. Đợi 10–30 giây rồi gõ lại <code>kubectl get nodes</code>; nếu quá vài phút thì mới đọc <code>journalctl -u kubelet</code> (bài 3.2 mục 9). Ví dụ dạng output (minh hoạ, KHÔNG phải đo thật từ máy soạn) của G4 — <code>apply</code> xong, lúc apiserver khởi động lại, lúc drain xong, và sau uncordon:</p></div>
<pre><code class="language-text">$ sudo kubeadm upgrade apply v1.37.4
...
[upgrade/successful] SUCCESS! Your cluster was upgraded to "v1.37.4". Enjoy!

$ kubectl get nodes
The connection to the server 192.168.56.11:6443 was refused - did you specify the right host or port?

$ kubectl get nodes
NAME   STATUS                     ROLES           AGE   VERSION
cp1    Ready,SchedulingDisabled   control-plane   21d   v1.36.8
w1     Ready                      &lt;none&gt;          21d   v1.36.8
w2     Ready                      &lt;none&gt;          21d   v1.36.8

$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.36.8
w2     Ready    &lt;none&gt;          21d   v1.36.8</code></pre>
<div class="callout ok"><p><strong>Vì sao cụm này chỉ có <code>apply</code>, và nếu có control plane thứ hai thì sao?</strong> <code>apply</code> làm phần việc <em>của cả cụm</em> đúng một lần (nâng cấu hình cụm lưu trong cụm, add-on như CoreDNS và kube-proxy, nâng static pod của control plane đầu). Mỗi control plane còn lại trong cụm HA chỉ cần cập nhật phần <em>của riêng nó</em> — nên dùng <code>kubeadm upgrade node</code>, không dùng <code>apply</code>, và cũng không cần <code>plan</code> lần nữa. Bài này chỉ có <code>cp1</code> nên chỉ có một lần <code>apply</code>; ghi nhớ để khi gặp cụm HA (bài 2.5) bạn không gõ <code>apply</code> lần hai.</p></div>
<p><strong>G5 — Worker w1, rồi lặp lại cho w2.</strong> BỐN lần đổi máy: (1) trên w1 (kubeadm), (2) trên cp1 (drain, vì chỉ cp1 có kubeconfig quản trị — gõ <code>kubectl drain</code> trên w1 sẽ báo lỗi), (3) trên w1 (kubelet), (4) trên cp1 (uncordon). Mỗi khối lệnh dưới đây là MỘT máy và dòng đầu ghi nhãn <code>(số) trên máy nào</code>; đừng chép cả bốn khối vào một terminal. Trên worker KHÔNG có <code>kubeadm upgrade plan</code>: <code>plan</code> chỉ chạy ở control plane (nó đọc cấu hình cụm), và bộ mô phỏng <code>02</code> cũng từ chối nó trên worker — worker chỉ cần <code>kubeadm upgrade node</code>:</p>
<pre><code class="language-bash"># (1) trên w1: đổi kho, cài kubeadm + kubectl mới
sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm kubectl
# (1) trên w1: nâng cấu hình kubelet của node này (worker dùng upgrade node, không dùng apply, không chạy plan)
sudo kubeadm upgrade node</code></pre>
<pre><code class="language-bash"># (2) trên cp1 (w1 không có kubeconfig quản trị): xem PDB, drain w1
kubectl get pdb
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
kubectl get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubeadm upgrade node</code> trên w1 báo hoàn tất nâng cấp cấu hình kubelet; <code>kubectl drain</code> in lần lượt <code>node/w1 cordoned</code>, các dòng "evicting pod …" cho pod <code>api</code>/<code>web</code>, cuối cùng <code>node/w1 drained</code>; <code>kubectl get pods -o wide</code> sau đó cho thấy các pod ứng dụng đã sang w2 và cp1/w1 không còn pod <code>api</code>/<code>web</code>. Nếu drain đứng ở "Cannot evict pod … will retry", chạy <code>kubectl get pdb</code> và đọc ALLOWED DISRUPTIONS — nó là 0 nghĩa là pod thay thế chưa Ready hoặc PDB không cho. <strong>Đạt khi:</strong> drain kết thúc với <code>drained</code> trong thời gian bạn ghi lại.</p></div>
<pre><code class="language-bash"># (3) trên w1: cài kubelet mới và khởi động lại
sudo apt-mark unhold kubelet &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet
sudo systemctl daemon-reload
sudo systemctl restart kubelet</code></pre>
<pre><code class="language-bash"># (4) trên cp1: cho w1 nhận pod lại, rồi kiểm
kubectl uncordon w1
kubectl get nodes
kubectl get pdb</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau restart, <code>systemctl status kubelet</code> (nếu bạn kiểm) báo active (running); sau uncordon, w1 <code>Ready</code> với VERSION <code>v1.37.4</code> và không còn <code>SchedulingDisabled</code>; <code>kubectl get pdb</code> trở lại ALLOWED DISRUPTIONS ≥ 1 (có thể chờ vài giây cho pod thay thế Ready). <strong>Đạt khi:</strong> w1 Ready v1.37.4, PDB của <code>api</code> khoẻ trở lại. Rồi lặp G5 cho w2 (đổi <code>w1</code> thành <code>w2</code>; lần này pod sẽ có chỗ ở w1 vì w1 đã nâng xong và đang trống).</p></div>
<p>Ví dụ dạng output (minh hoạ, KHÔNG phải đo thật từ máy soạn) của G5 — <code>upgrade node</code>, drain, rồi <code>get nodes</code> sau drain và sau uncordon (tên pod chỉ để minh hoạ):</p>
<pre><code class="language-text">$ sudo kubeadm upgrade node
...
[upgrade] The configuration for this node was successfully updated!
[upgrade] Now you should go ahead and upgrade the kubelet package using your package manager.

$ kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
node/w1 cordoned
Warning: ignoring DaemonSet-managed Pods: kube-system/cni-agent-4xk2p, kube-system/kube-proxy-9fq4z
evicting pod default/api-6d8f7c9b5-abcde
evicting pod default/web-5c7d6b8f4-fghij
pod/api-6d8f7c9b5-abcde evicted
pod/web-5c7d6b8f4-fghij evicted
node/w1 drained

$ kubectl get nodes
NAME   STATUS                     ROLES           AGE   VERSION
cp1    Ready                      control-plane   21d   v1.37.4
w1     Ready,SchedulingDisabled   &lt;none&gt;          21d   v1.36.8
w2     Ready                      &lt;none&gt;          21d   v1.36.8

$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.37.4
w2     Ready    &lt;none&gt;          21d   v1.36.8</code></pre>
<p><strong>G6 — Kiểm chức năng và chụp "sau" (trên cp1).</strong> "SUCCESS" của kubeadm chỉ là "việc kubeadm đã xong", không phải "dịch vụ khoẻ" (bài 3.2 mục 10, bài 3.4 mục 6):</p>
<pre><code class="language-bash"># trên cp1
kubectl get nodes -o wide
kubectl version
kubectl get pods -A -o wide
kubectl get --raw='/readyz?verbose'
kubectl get pdb -A
sudo kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> cả ba node <code>Ready</code> cột VERSION <code>v1.37.4</code>; Server Version <code>v1.37.4</code>; mọi pod hệ thống Running (CoreDNS, kube-proxy, cni-agent của CNI bạn chọn ở bài 2.3); <code>/readyz?verbose</code> kết thúc bằng <code>readyz check passed</code>; PDB ALLOWED DISRUPTIONS lại ≥ 1; bảng chứng chỉ có RESIDUAL TIME của các chứng chỉ kubeadm quản lý quay về khoảng một năm (<code>kubeadm upgrade</code> tự gia hạn — bài 3.2 mục 5.3). <strong>Đạt khi:</strong> mọi kiểm trên đúng, và "ngày còn lại nhỏ nhất" sau nâng cấp không nhỏ hơn trước nâng cấp. <strong>Lưu ý cho M7:</strong> <code>kubeadm upgrade apply</code> mặc định gia hạn chứng chỉ do kubeadm quản (cờ <code>--certificate-renewal</code> mặc định là true). Nếu đội đã tắt bằng <code>--certificate-renewal=false</code> thì "ngày còn lại" không tăng và điều kiện M7 sẽ sai dù nâng cấp hoàn hảo — khi đó hoặc chạy <code>sudo kubeadm certs renew all</code> rồi đo lại, hoặc ghi rõ trong README là bạn đã tắt gia hạn và vì sao M7 không áp dụng.</p></div>
<p>Ví dụ dạng output (minh hoạ, KHÔNG phải đo thật từ máy soạn) của G6 khi mọi thứ khoẻ:</p>
<pre><code class="language-text">$ kubectl get nodes
NAME   STATUS   ROLES           AGE   VERSION
cp1    Ready    control-plane   21d   v1.37.4
w1     Ready    &lt;none&gt;          21d   v1.37.4
w2     Ready    &lt;none&gt;          21d   v1.37.4

$ kubectl version
Client Version: v1.37.4
...
Server Version: v1.37.4

$ kubectl get --raw='/readyz?verbose' | tail -2
[+]shutdown ok
readyz check passed

$ kubectl get pdb
NAME   MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
api    2               N/A               1                     40m
web    N/A             1                 1                     40m

$ sudo kubeadm certs check-expiration
CERTIFICATE                EXPIRES                  RESIDUAL TIME   CERTIFICATE AUTHORITY   EXTERNALLY MANAGED
admin.conf                 Dec 10, 2027 02:41 UTC   364d            ca                      no
apiserver                  Dec 10, 2027 02:41 UTC   364d            ca                      no
...</code></pre>

<h3>9. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul>
<li><strong>Bậc 1 (hướng nghĩ).</strong> Mỗi dòng ✗ của <code>01</code> trả lời một câu hỏi "nếu tôi cứ bấm thì điều gì xảy ra?". Hãy trả lời câu đó bằng lời của bạn trước khi tìm chỗ sửa. Với sổ tay, hãy vẽ ra giấy hai đường song song: "kubelet đang chạy bản nào" và "apiserver đang chạy bản nào" sau mỗi bước.</li>
<li><strong>Bậc 2 (chỉ chỗ).</strong> Lỗi hồ sơ nằm ở sáu nơi: <code>doiPhienBan</code>/<code>kubectlMay</code>/<code>kho</code> (3.1), <code>nodes[…].ready/swapOn</code> và <code>etcdBackup</code> (3.2), <code>pdb</code>/<code>barePods</code>/<code>report</code> (3.3), <code>thayNode</code>/<code>joinToken</code> (3.4), cùng các trường quản trị trong <code>ke-hoach.yaml</code>. Với sổ tay: lỗi gốc đầu tiên nằm ở bước 3.</li>
<li><strong>Bậc 3 (gần lời giải).</strong> Chạy <code>06-so-sanh.mjs</code> (ở phần lời giải) để thấy chính xác những trường khác nhau giữa <code>tot/</code> và <code>hong/</code>; mỗi trường khác nhau là một lỗi.</li>
</ul>

<h3>10. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Đề thi CKA là thực hành trên dòng lệnh (2 giờ, nhiều tác vụ). Hai tác vụ dưới đây luyện đúng nhịp đó: đề ngắn, thời gian gợi ý, lời giải bằng lệnh. Chúng do bài tự soạn, không phải đề thi thật và không liên quan tới nội dung đề thi thật. Cụm của đề là cụm LabFlow của bài này.</p>
<p><strong>Đề A (12 phút).</strong> Control plane <code>cp1</code> đã nâng xong lên 1.37.4; kho apt của cp1 đã trỏ v1.37, kho của w1 và w2 còn trỏ v1.36. Nâng <code>w1</code> lên 1.37.4 sao cho ứng dụng không bị tắt cả cụm và w1 trở lại nhận pod. Gợi ý thứ tự: kho → kubeadm+kubectl → <code>upgrade node</code> → drain → kubelet → restart → uncordon → kiểm. Trong phòng thi bạn gõ lệnh; ở bài này bạn viết danh sách bước theo khuôn <code>nop-a-*.yaml</code> để máy mô phỏng chấm.</p>
<p><strong>Đề B (8 phút).</strong> <code>kubectl drain w1 --ignore-daemonsets --delete-emptydir-data</code> đứng mãi ở "Cannot evict pod … will retry after 5s". Cụm có Deployment <code>api</code> 3 bản với PDB <code>minAvailable: 3</code>. Làm cho drain xong <em>mà không xoá PDB</em>. Gợi ý: có hai cách chính thống, không cách nào là "xoá PDB". Bài nộp ghi vào <code>nop-b-*.yaml</code> số bản và PDB sau khi sửa.</p>
<div class="callout ok"><p><strong>Mẹo thời gian cho phòng thi thật.</strong> (1) Đừng nhớ cờ — hỏi máy: <code>kubectl drain --help</code> in đủ cờ (<code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>, <code>--timeout</code>) trong vài giây. (2) Với trường YAML nhớ không chắc, <code>kubectl explain pdb.spec</code> (hoặc <code>kubectl explain pdb.spec.minAvailable</code>) in mô tả ngay trong terminal; lệnh <code>kubectl create poddisruptionbudget api --selector=app=api --min-available=2 --dry-run=client -o yaml</code> sinh khung PDB đúng (bài này dùng đúng cách đó ở mục 6). (3) Trong kỳ thi bạn được mở tài liệu kubernetes.io (danh sách trang được phép nằm trong tài liệu hướng dẫn thí sinh hiện hành của Linux Foundation — đọc trước ngày thi): trang <em>Upgrading kubeadm clusters</em> và <em>Safely Drain a Node</em> (hai link-card cuối bài) đã có sẵn lệnh để chép, và bạn chỉ cần sửa số phiên bản. (4) Chia thời gian: đề A 12 phút nghĩa là mỗi bước chưa tới một phút — đọc lệnh trong tài liệu, dán, sửa phiên bản, chạy, kiểm; đừng soạn lại từ trí nhớ. (5) Luôn kết thúc bằng <code>kubectl get nodes</code>/<code>kubectl get pdb</code> để thấy kết quả bằng mắt.</p></div>
<p>Bộ chấm <code>07-cham-de.mjs</code> chạy sẵn các bài nộp mẫu — đúng, sai, và trạng thái chưa sửa của đề B — để bạn thấy bộ chấm phản ứng thế nào (tệp nộp mẫu nằm trong <code>de-thi/</code>; hãy viết bài nộp của riêng bạn rồi thay tên tệp):</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/06-so-sanh.mjs
node chay/cka-3-5-lab/07-cham-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải kubeadm/kubectl thật) — cùng máy trạng thái với 02; đề là bài luyện tự soạn.

== Đề A — bài nộp nop-a-dung.yaml
 1. đổi kho apt sang v1.37                             ok
 2. cài kubeadm 1.37.4 + kubectl                       ok
 3. kubeadm upgrade node                               ok
 4. kubectl drain --ignore-daemonsets --delete-emptydir-data ok
 5. cài kubelet 1.37.4                                 ok
 6. restart kubelet                                    ok
 7. kubectl uncordon                                   ok
 8. kiểm chức năng (verify)                            ok
→ 0 lỗi; w1: kubelet 1.37.4, cordon=false, verify=true → ĐẠT

== Đề A — bài nộp nop-a-sai.yaml
 1. cài kubeadm 1.37.4 + kubectl                       SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (bước đổi kho đâu?)
 2. kubeadm upgrade apply v1.37.4                      SAI ← kubeadm upgrade apply chỉ dành cho control plane ĐẦU TIÊN — w1 là worker (worker dùng "upgrade node")
 3. cài kubelet 1.37.4                                 SAI ← kho apt của w1 đang trỏ v1.36 — không có gói 1.37.4 (bước đổi kho đâu?)
 4. kubectl drain --ignore-daemonsets                  SAI ← pod dùng emptyDir (web) — thiếu --delete-emptydir-data
 5. restart kubelet                                    ok
 6. kiểm chức năng (verify)                            SAI ← w1 vẫn đang cordon — chưa uncordon
→ 5 lỗi; w1: kubelet 1.36.8, cordon=true, verify=false → CHƯA ĐẠT

== Đề B — bài nộp nop-b-chua-sua.yaml: api replicas=3, pdb={"minAvailable":3}
   ✗ drain ĐỨNG ở pod api: PDB không cho đuổi (khoẻ=3, minAvailable=3) → kubectl lặp lại 429
→ drain w1 ĐỨNG/LỖI; PDB còn → CHƯA ĐẠT

== Đề B — bài nộp nop-b-dung.yaml: api replicas=4, pdb={"minAvailable":3}
   chuyển: api(500m) → w2
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB còn → ĐẠT

== Đề B — bài nộp nop-b-cach2.yaml: api replicas=3, pdb={"minAvailable":2}
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB còn → ĐẠT

== Đề B — bài nộp nop-b-sai.yaml: api replicas=3, pdb=null
   chuyển: api(500m) → w2
   chuyển: web(250m) → w2
→ drain w1 xong; PDB ĐÃ BỊ XOÁ → CHƯA ĐẠT
</div>
<p>Lời giải bằng lệnh của hai đề nằm ở phần "✅ Lời giải" cuối bài. Hãy bấm giờ, làm trước, đọc sau.</p>

<h3>11. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead><tbody>
<tr><td>Đọc lỗi hồ sơ <code>hong/</code></td><td>3</td><td>15 dòng ✗ (R01–R07 và R09–R15, R06 tính hai dòng R06a/R06b; không tính cảnh báo R08), mỗi dòng có "triệu chứng" và "chỗ sửa" đúng: 12–15 dòng đúng = 3 điểm, 8–11 = 2, 4–7 = 1</td></tr>
<tr><td>Sổ tay đêm nâng cấp</td><td>2</td><td>nêu đúng sáu lỗi gốc (1 điểm) và <code>ke-hoach-cua-toi.yaml</code> chạy 0 lỗi, kiểm cuối sạch (1 điểm)</td></tr>
<tr><td>Hiểu cửa sổ và PDB</td><td>1</td><td>tự tính lại tay một dòng của <code>04</code> với số của bạn; giải thích vì sao <code>replicas − minAvailable ≥ 1</code> là điều kiện để drain đi được</td></tr>
<tr><td>Nâng thật trên ba máy ảo</td><td>2</td><td>ba node Ready v1.37.x, không còn SchedulingDisabled; mỗi bằng chứng kèm lệnh đã dùng</td></tr>
<tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>A: bài nộp ĐẠT; B: ĐẠT với PDB còn nguyên</td></tr>
<tr><td>README</td><td>1</td><td>ghi lệnh cho từng trường của hồ sơ; không có token/<code>certificateKey</code> trong repo; ghi rõ nguồn từng quy ước đội</td></tr>
</tbody></table>

<h3>12. Kiểm tĩnh bắt được gì, không bắt được gì — và những chuyện có thật</h3>
<p>Bộ kiểm <code>01</code> và máy trạng thái <code>02</code> là kiểm tĩnh: đọc tệp, so sánh, không chạy máy thật. Chúng rẻ và chạy được trước khi đụng cụm, nhưng có ranh giới rõ:</p>
<table><thead><tr><th>Bắt được (đã làm ở bài này)</th><th>KHÔNG bắt được (chỉ thấy khi chạy thật)</th></tr></thead><tbody>
<tr><td>nhảy cóc minor; kubectl lệch quá ±1; kubelet mới hơn apiserver</td><td>nội dung ghi chú phát hành mà bạn chưa đọc (<code>apiBiGo.daQuet</code> chỉ nói bạn <em>đã quét</em>, không nói quét có đủ không)</td></tr>
<tr><td>PDB không cho đuổi; thiếu cờ drain; pod thay thế không có chỗ (theo requests bạn khai)</td><td>pod thực tế dùng nhiều hơn requests; ổ đĩa đầy; image không kéo được vì registry bị chặn</td></tr>
<tr><td>thiếu bước đổi kho, thiếu sao lưu, thiếu uncordon, thiếu verify</td><td>kho apt mirror lỗi thời; đồng hồ hai máy lệch; tường lửa chặn 6443 giữa node</td></tr>
<tr><td>token join nằm trong tệp sẽ vào Git</td><td>cờ bạn từng sửa tay trong manifest static pod rồi bị tái sinh mất (bài 3.2 mục 5.2) — hồ sơ không biết cờ đó tồn tại</td></tr>
</tbody></table>
<p><strong>Sự cố có thật, đúng mức nguồn cho phép.</strong> Hai sự cố trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af (Kubernetes Failure Stories)</a> đã được nhắc ở bài 3.1 và 3.4, và cả hai là loại mà kiểm chéo không bắt được: ngày 14/03/2023 (Pi-Day), Reddit gặp sự cố lớn sau khi nâng cụm từ 1.23 lên 1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn nữa nên một cấu hình mạng (Calico) chọn nhầm; ngày 08/03/2023 Datadog gặp sự cố xảy ra sau một đợt cập nhật hệ điều hành trên node (chi tiết ở trang nguồn). Bạn đọc nguyên văn ở trang nguồn; bài không bình luận thêm. Bài học chung: mọi thành phần vẫn "đúng phiên bản" mà cụm vẫn hỏng — nên kiểm chéo là bước đầu, thử trên cụm nháp và kiểm chức năng sau mỗi hop là bước sau.</p>
<p><strong>Chuyện thật của cuongthai.com, ở phía một VPS.</strong> Ngày 03/07/2026 hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, feed trả lỗi 500 vì schema CSDL đi sau ảnh mới; ngày 06/07/2026 lại đua khi tạo lại container backend và container chết <code>Exited (137)</code> kèm container mồ côi. Cách sửa của bạn lúc đó — bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định — chính là cơ chế "một người cầm bút" của change request: một cửa sổ, một người thao tác, một sổ tay. Trên cụm, nếu hai người cùng chạy <code>kubeadm upgrade</code> hoặc cùng drain các node khác nhau trong một cụm hai worker, PDB và sức chứa sẽ cạn nhanh hơn bạn tưởng. Và ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy — bài học "chốt mã commit ngay lúc bắt đầu" là lý do <code>doiPhienBan</code> được ghim trong hồ sơ và mọi lệnh cài gói ghi cụ thể <code>'1.37.4-*'</code>, không phải "bản mới nhất".</p>
<div class="callout ok"><p>Muốn biết "trên cụm tự quản trị cơ chế nào chặn được, cơ chế nào không"? Từ bài này: <strong>chặn được</strong> — nhảy cóc minor (<code>kubeadm upgrade apply</code> tự từ chối), control plane chưa Ready (preflight <code>ControlPlaneNodesReady</code>), drain vi phạm PDB (API trả 429); <strong>không chặn được</strong> — kubelet mới hơn apiserver (<code>kubeadm upgrade</code> không có phép kiểm này; chỉ do người vận hành giữ bằng thứ tự control plane → worker, hoặc do phép kiểm <code>KubeletVersion</code> lúc <code>init</code>/<code>join</code>), worker NotReady hay swap bật (upgrade không kiểm), sổ tay sai thứ tự mà từng bước vẫn "hợp lệ", API bị gỡ mà ứng dụng đang dùng, cờ sửa tay biến mất sau tái sinh manifest, node lỗi đĩa giữa chừng. Phần không chặn được là phần của con người: hồ sơ, người trực, kiểm chức năng. Vì vậy phép kiểm "kubelet mới hơn apiserver" của <code>02</code> và M2 là luật của bài 3.1 do <em>bộ mô phỏng</em> giữ — không phải thứ kubeadm làm giúp bạn.</p></div>

<h3>13. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dựng cụm</h3>
<p>cuongthai.com chạy trên MỘT VPS với Docker Compose; "nâng cấp" ở đó là kéo ảnh mới về và tráo container bằng <code>deploy-nha.sh</code>, còn nâng cấp hệ điều hành là <code>apt</code> rồi khởi động lại máy — một lần ngắt phục vụ ngắn, có kế hoạch, và với một người dùng chính thì như vậy là đủ. Không có "hop", không có bảng lệch kubelet–apiserver, không có drain vì không còn máy nào để mời khách sang. Phần tương đương của hồ sơ nâng cấp ở đó là chính thứ bạn đã tự thêm sau sự cố: một cửa kiểm sau deploy (smoke-test các route GET cốt lõi) và việc chốt đúng commit. Khi nào mới đáng bỏ công dựng quy trình kiểu này? Khi có từ hai máy trở lên chạy cùng một dịch vụ quan trọng và mỗi dịch vụ có từ hai bản (nếu không, drain và PDB chỉ có tác dụng trên giấy); khi có nhiều đội dùng chung một cụm nên "một đêm bảo trì" ảnh hưởng nhiều người; hoặc khi khách hàng bắt buộc có change request và bằng chứng. Đó cũng là lý do cụm managed (EKS/GKE/AKS) lấy mất phần control plane khỏi tay bạn nhưng KHÔNG lấy mất phần drain, PDB, sức chứa và kiểm chức năng sau nâng cấp — chúng vẫn là việc của đội.</p>

<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Hồ sơ trong Git, đi qua review.</strong> Tệp cấu hình kubeadm, sổ tay nâng cấp, danh sách ứng dụng và PDB nằm trong repo hạ tầng; thay đổi đi qua pull request và một change request có mã, cửa sổ, người duyệt — ở khách hàng như ngân hàng hay viễn thông, đó thường là điều kiện bắt buộc trước khi động vào control plane (nói định tính).</li>
<li><strong>Cụm nháp trước, cụm thật sau.</strong> Mỗi hop thử trên cụm nháp cùng phiên bản, đọc ghi chú phát hành, quét API bị gỡ; mỗi bản minor được vá khoảng một năm nên đội lên lịch nâng cấp đều đặn thay vì chờ tới hết hạn (bài 3.1).</li>
<li><strong>Sao lưu etcd tự động ra ngoài cụm, và diễn tập khôi phục định kỳ</strong> — bản sao lưu chưa từng khôi phục thử thì chưa phải bản sao lưu (chương 4).</li>
<li><strong>Hai người, một sổ tay.</strong> Một người gõ, một người đọc từng dòng của runbook; có người trực và kế hoạch lùi ghi sẵn; cảnh báo chứng chỉ sắp hết hạn chạy riêng (nâng cấp đều đặn thì kubeadm gia hạn giúp).</li>
<li><strong>Canary rồi mới rộng.</strong> Nâng một worker, kiểm, rồi mới tới các node còn lại; vá hệ điều hành cũng theo đợt (bài 3.4).</li>
<li><strong>Cụm managed:</strong> nhà cung cấp lo control plane, nhưng việc nâng node, add-on, PDB và kiểm API bị gỡ vẫn thuộc đội; "tắt một node để nâng" vẫn là drain.</li>
<li><strong>Tuần đầu của thực tập sinh DevOps</strong> thường là đọc runbook này, chạy kiểm trên cụm nháp, rồi ngồi cạnh người gõ lệnh — chưa ai giao cho bạn bấm <code>apply</code> trên production. Hồ sơ như bài này là thứ bạn có thể nộp để chứng minh bạn hiểu.</li>
</ul>

<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "Nâng cụm kubeadm từ 1.36 lên 1.37 theo thứ tự nào?" <em>Mẫu:</em> đọc ghi chú phát hành và quét API bị gỡ, sao lưu etcd; đổi kho apt; control plane đầu tiên: kubeadm mới → <code>upgrade plan</code> → <code>upgrade apply</code> → drain → nâng kubelet/kubectl → restart → uncordon; rồi từng worker: kubeadm → <code>upgrade node</code> → drain → kubelet → restart → uncordon; kiểm chức năng sau mỗi node. <em>Đào sâu:</em> "vì sao control plane trước?" — kubelet không được mới hơn kube-apiserver. <em>Lỗi hay gặp:</em> nâng worker trước, hoặc nhảy 1.35 lên 1.37 trong một lần.</li>
<li><strong>(Fresher/1–2 năm)</strong> "Drain đứng mãi, bạn kiểm gì?" <em>Mẫu:</em> <code>kubectl get pdb -A</code> xem ALLOWED DISRUPTIONS; xem pod thay thế có Pending không vì thiếu CPU; xem cờ (<code>--ignore-daemonsets</code>, <code>--delete-emptydir-data</code>, <code>--force</code>) và pod trần; xem events. <em>Đào sâu:</em> "vì sao không xoá PDB cho nhanh?" — PDB là hợp đồng với đội ứng dụng; xoá nó là bỏ lưới an toàn; cờ <code>--disable-eviction</code> theo trợ giúp của kubectl bỏ qua kiểm PDB, nên chỉ dùng như phương án cuối có người chịu trách nhiệm. <em>Lỗi hay gặp:</em> thêm <code>--force</code> cho mọi thứ mà không đọc nó sẽ làm mất pod trần.</li>
<li><strong>(1–2 năm)</strong> "Cụm 3 control plane + 12 worker, cửa sổ 2 giờ — làm sao?" <em>Mẫu:</em> tính ước lượng như <code>04</code> trước; tách đêm (control plane đêm một, worker sau — hợp lệ vì kubelet được cũ hơn apiserver tới ba bản minor); nâng worker theo nhóm nhỏ sau canary, kiểm PDB và sức chứa; tự động hoá hoặc thay node mới thay vì nâng tại chỗ. <em>Đào sâu:</em> "nâng hai worker cùng lúc khi nào là an toàn?" — khi PDB và sức chứa của phần còn lại đủ. <em>Lỗi hay gặp:</em> hứa "xong trong một đêm" mà không có phép tính.</li>
<li><strong>(3+ năm)</strong> "Nâng cấp báo SUCCESS, sáng hôm sau một ứng dụng lỗi — bạn rà từ đâu?" <em>Mẫu:</em> đối chiếu thay đổi: ghi chú phát hành (API/cờ/nhãn bị gỡ — vụ nhãn control-plane của Reddit), <code>kubeadm upgrade diff</code> và manifest static pod (cờ sửa tay bị tái sinh mất), cấu hình CoreDNS bị ghi đè, webhook/admission; so với bản chụp trước nâng cấp trong Git. <em>Đào sâu:</em> "kế hoạch lùi của bạn là gì?" — snapshot etcd và sao lưu <code>/etc/kubernetes</code> đã diễn tập khôi phục (chương 4), chứ không phải "hạ phiên bản". <em>Lỗi hay gặp:</em> coi "SUCCESS" của kubeadm là bằng chứng hệ thống khoẻ.</li>
</ol>

<h3>16. 🚀 Thử thách thêm</h3>
<ul>
<li>Thêm một phép R16 vào <code>01</code>: cảnh báo nếu <code>chinhSach</code> cho phép bản sao lưu cũ hơn 24 giờ hoặc nếu chứng chỉ của cụm sắp hết hạn trong 30 ngày (đọc từ <code>kubeadm certs check-expiration</code> dán vào hồ sơ).</li>
<li>Mở rộng máy trạng thái <code>02</code> thêm hai bước <code>join</code> và <code>remove</code> theo bài 3.4, để phép R12 không chỉ kiểm thứ tự trong <code>thayNode</code> mà còn bắt được sổ tay gỡ w2 trước khi w3 Ready.</li>
<li>Viết một workflow GitHub Actions (đã học ở khoá github-actions) chạy <code>01</code> trên mỗi pull request sửa thư mục hồ sơ, chặn merge khi có ✗. Lưu ý: chỉ chạy kiểm tĩnh trong CI, không nâng cụm từ CI.</li>
<li>Nâng thêm một node thứ tư (w3, bài 3.4) bằng cách <em>thay</em> w2 và đo thời gian so với nâng tại chỗ.</li>
</ul>

<h3>🛠 Mốc dự án 3 — một lần nâng minor thật và quy trình drain</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (đã dùng ở mốc 0 <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-2-lab">bài 0.2</a>, mốc 1 <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-6-lab">bài 1.6</a>, mốc 2 <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">bài 2.6</a>). Mốc 2 chứng minh bạn dựng lại được cụm từ tệp trong Git; mốc 3 chứng minh bạn <em>nâng cấp</em> được cụm đó mà ứng dụng không phải chịu một đêm mất mát. Đề tài tự chọn làm theo yêu cầu chung và thêm 2–3 câu: ai chịu ảnh hưởng nếu đêm nâng cấp hỏng.</p>
<h4>✅ Yêu cầu bắt buộc của mốc</h4>
<ol>
<li>Thư mục <code>labflow-cluster/moc3/</code> trong Git gồm: <code>kubeadm.yaml</code> (chép từ mốc 2, không có token), <code>hoso/tot/</code> (ba tệp <code>cum.yaml</code>, <code>ung-dung.yaml</code>, <code>ke-hoach.yaml</code> của <em>cụm của bạn</em>), <code>app-moc3.yaml</code>, <code>ho-so-moc3.yaml</code> (số đo thật), <code>docs/kiem-ke-hoach.txt</code> (output của <code>01</code> trên hồ sơ của bạn, 0 lỗi), <code>docs/probe.txt</code>, <code>docs/cham-moc3.txt</code>, và <code>README.md</code>.</li>
<li><code>node 01-kiem-ke-hoach.mjs hoso/tot</code> in <code>0 lỗi</code> TRƯỚC khi bạn nâng; ảnh chụp trước/sau (<code>kubectl get nodes -o wide</code>, <code>kubectl version</code>) lưu trong <code>docs/</code>.</li>
<li>Cụm đi từ <code>v1.36.x</code> lên <code>v1.37.x</code> đúng MỘT hop; w1 và w2 được drain từng cái một, có PDB bảo vệ ứng dụng <code>api</code>.</li>
<li><code>node 05-cham-moc3.mjs ho-so-moc3.yaml</code> in <code>Điểm: 10/10</code>; nếu probe có lượt lỗi, <code>giaiThich</code> ghi rõ vì sao (tối thiểu 20 ký tự) — điểm đo thật, đừng chỉnh số cho đẹp.</li>
<li>README liệt kê <em>lệnh</em> đã cho ra từng trường của <code>ho-so-moc3.yaml</code> và một đoạn ngắn: trong đêm nâng cấp bạn gặp điều gì ngoài kế hoạch.</li>
<li>Trường <code>deTai</code> trong README ghi mã đề tài (a–e) và một dòng theo bảng dưới.</li>
<li>Repo có tag <code>moc-3</code>; lệnh <code>git grep</code> trong gói nộp in <code>khong co bi mat</code>.</li></ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Quay lại sau chương 4 và khôi phục thử etcd từ chính bản snapshot đã <code>scp</code> ra máy khác ở G2 (làm trên một máy phụ, không phải cụm đang chạy), rồi ghi vào README bản sao đó có dùng được không.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Một "thông báo bảo trì" 5 dòng gửi nhóm trước đêm nâng cấp: giờ, điều gì có thể gián đoạn, cách báo nếu thấy lỗi, ai trực</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Một mẫu change request đầy đủ: mã, cửa sổ, người duyệt, phép kiểm đã chạy, kế hoạch lùi, và lý do mỗi quy ước đội trong <code>01</code> tồn tại</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Ghi vì sao PDB của hai đội phải được kiểm trước đêm nâng cấp, và một câu: quota (chương 8; tạm hiểu: hạn mức tài nguyên tối đa một namespace được dùng) có thể làm pod thay thế không xếp được dù node còn chỗ không?</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Ghi cách bạn đối xử khác với node "GPU" (w2) khi drain: pod nào chỉ chạy được ở đó (chương 7 sẽ dạy taint/affinity; tạm hiểu: taint là nhãn "cấm xếp pod lên node này" trừ pod có toleration, affinity là luật "ưu tiên hoặc bắt buộc xếp pod lên node nào") và vì sao pod thay thế có thể Pending</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: ai chịu ảnh hưởng nếu đêm nâng cấp hỏng, và mốc tiếp theo (chương 4: sao lưu etcd thật) sẽ vá điểm yếu nào của mốc này</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-ke-hoach.mjs</code> trên hồ sơ của bạn in <code>0 lỗi</code> trước đêm nâng cấp.</li><li><code>kubectl get nodes</code>: ba node <code>Ready</code>, cột VERSION <code>v1.37.x</code>, không còn <code>SchedulingDisabled</code>; Server Version <code>v1.37.x</code>.</li><li><code>05-cham-moc3.mjs</code> in <code>Điểm: 10/10</code> và README ghi lệnh cho từng trường.</li><li>Repo có tag <code>moc-3</code> và <code>git grep</code> không tìm thấy token hay <code>certificateKey</code>.</li></ul></div>
<h4>📤 Nộp bài</h4><ul><li>link repo + tag <code>moc-3</code></li><li>tệp <code>docs/kiem-ke-hoach.txt</code> và dòng cuối của <code>05-cham-moc3.mjs</code></li></ul>
<p>Mẫu hoàn thành mốc: bạn chạy bộ chấm trên hồ sơ mẫu (để thấy dạng, <em>không phải số đo thật</em>) và trên hồ sơ lỗi mẫu, rồi tự điền hồ sơ của bạn:</p>
<pre><code class="language-bash">node chay/cka-3-5-lab/05-cham-moc3.mjs chay/cka-3-5-lab/ho-so-moc3-mau.yaml
node chay/cka-3-5-lab/05-cham-moc3.mjs chay/cka-3-5-lab/ho-so-moc3-loi.yaml</code></pre>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc3-mau.yaml, đề tài e

✓ M1 một hop minor, mọi node lên bản mới 1/1 v1.36 → v1.37
✓ M2 kubelet không mới hơn kube-apiserver 1/1 luật lệch giữ đúng
✓ M3 mọi node Ready, hết SchedulingDisabled 1/1 ổn
✓ M4 drain từng worker có bằng chứng 2/2 ổn
✓ M5 PDB của api cho phép ≥ 1 gián đoạn 1/1 allowedDisruptions=1
✓ M6 vòng probe trong lúc drain 2/2 120 lượt, 0 lỗi
✓ M7 chứng chỉ được gia hạn khi nâng cấp 1/1 ngày còn lại nhỏ nhất: 200 → 364
✓ M8 có snapshot etcd, đã cất ngoài node cp1 1/1 có, đã cất ngoài node

Điểm: 10/10</div>
<div class="out">CHẤM (chương trình của bài) — hồ sơ: ho-so-moc3-loi.yaml, đề tài e

✗ M1 một hop minor, mọi node lên bản mới 0/1 nâng 2 bản minor (phải đúng 1)
✓ M2 kubelet không mới hơn kube-apiserver 1/1 luật lệch giữ đúng
✗ M3 mọi node Ready, hết SchedulingDisabled 0/1 w1=Ready,SchedulingDisabled
✗ M4 drain từng worker có bằng chứng 0/2 w1: kết thúc "dung-im"; w2: thiếu bằng chứng
✗ M5 PDB của api cho phép ≥ 1 gián đoạn 0/1 allowedDisruptions=0 → drain sẽ đứng
✗ M6 vòng probe trong lúc drain 0/2 chỉ 30 lượt (cần ≥ 60)
✗ M7 chứng chỉ được gia hạn khi nâng cấp 0/1 ngày còn lại nhỏ nhất: 200 → 150
✗ M8 có snapshot etcd, đã cất ngoài node cp1 0/1 không có snapshot

Điểm: 1/10</div>
<p>Gói nộp (chạy trong thư mục <code>labflow-cluster/moc3</code> của bạn; thay <code>&lt;đường dẫn&gt;</code> bằng nơi bạn lưu bài):</p>
<pre><code class="language-bash">mkdir -p labflow-cluster/moc3/docs &amp;&amp; cd labflow-cluster/moc3
cp ~/labflow-cluster/moc2/kubeadm.yaml .
cp &lt;đường dẫn&gt;/app-moc3.yaml &lt;đường dẫn&gt;/ho-so-moc3.yaml .
node &lt;đường dẫn&gt;/05-cham-moc3.mjs ho-so-moc3.yaml | tee docs/cham-moc3.txt
git add . &amp;&amp; git commit -m "Mốc 3: nâng cấp 1.36.x -&gt; 1.37.x"
git tag moc-3
git grep -nE "^[[:space:]-]*(certificateKey|bootstrapTokens|token|joinToken):" || echo "khong co bi mat"</code></pre>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Khác biệt THẬT giữa hồ sơ tốt và hỏng, do <code>06-so-sanh.mjs</code> duỗi YAML bằng js-yaml rồi in từng trường khác nhau (bỏ qua danh sách bước của sổ tay, vì đó là việc của <code>02</code>). Mỗi dòng là một lỗi hoặc một phần của lỗi:</p>
<div class="out">== cum.yaml  (tot → hong)
  doiPhienBan.tu: "1.36.8" → "1.35.12"
  kubectlMay: "1.36.8" → "1.33.0"
  kho: "v1.36" → "v1.35"
  apiBiGo.daQuet: true → false
  etcdBackup.ageHours: 3 → 72
  etcdBackup.offNode: true → false
  nodes[cp1].kubelet: "1.36.8" → "1.35.12"
  nodes[w1].ready: true → false
  nodes[w1].kubelet: "1.36.8" → "1.35.12"
  nodes[w2].swapOn: false → true
  nodes[w2].kubelet: "1.36.8" → "1.35.12"
== ung-dung.yaml  (tot → hong)
  apps[api].pdb.minAvailable: 2 → 3
  apps[report].name: (không có) → "report"
  apps[report].replicas: (không có) → 1
  apps[report].cpu: (không có) → 3000
  apps[report].owner: (không có) → "Deployment"
  apps[report].emptyDir: (không có) → false
  apps[report].pdb: (không có) → null
  apps[report].placement.w1: (không có) → 1
  barePods[debug-shell].name: (không có) → "debug-shell"
  barePods[debug-shell].node: (không có) → "w2"
  barePods[debug-shell].cpu: (không có) → 100
== ke-hoach.yaml  (tot → hong)
  changeRequest.id: "CR-LABFLOW-0001" → (không có)
  changeRequest.cuaSo: "02:00-04:00" → (không có)
  nguoiTruc[0]: "mentor" → (không có)
  nguoiTruc[1]: "thuc-tap-sinh" → (không có)
  keHoachLui: "Khôi phục từ snapshot etcd (chương 4); worker hỏng thì dựng lại bằng kubeadm join (bài 3.4)" → (không có)
  thayNode: null → (không có)
  joinToken: (không có) → "abcdef.0123456789abcdef"
  thayNode.go: (không có) → "w2"
  thayNode.them: (không có) → "w3"
  thayNode.thuTu[0]: (không có) → "go"
  thayNode.thuTu[1]: (không có) → "them"</div>
<table><thead><tr><th>Mã</th><th>Triệu chứng nếu cứ nâng</th><th>Chỗ sửa</th></tr></thead><tbody>
<tr><td>R01</td><td><code>kubeadm upgrade apply</code> từ chối nhảy hai bản minor</td><td>hai hop: lên 1.36 trước (đổi kho v1.36), xong mới lên 1.37</td></tr>
<tr><td>R02</td><td>kubectl 1.33 gọi apiserver 1.35: ngoài vùng hỗ trợ ±1, có lệnh/trường lạ báo lỗi hoặc lặng lẽ bị bỏ qua</td><td>cập nhật kubectl của máy nâng cấp</td></tr>
<tr><td>R03</td><td>manifest dùng API bị gỡ sẽ bị từ chối sau nâng cấp, thường lúc người ta cần chúng nhất</td><td>chạy quét kho manifest (bài 3.1 mục 8), sửa rồi ghi <code>daQuet: true</code></td></tr>
<tr><td>R04</td><td>worker NotReady thì drain/uncordon và bước verify vô nghĩa (pod không xếp lên được, node không báo Ready); <code>kubeadm upgrade</code> KHÔNG chặn — nó chỉ có <em>preflight check</em> (kiểm trước khi chạy) <code>ControlPlaneNodesReady</code> cho node control plane, không kiểm worker</td><td>sửa w1 trước (kubelet/containerd; chương 10 sẽ dạy kỹ)</td></tr>
<tr><td>R05</td><td>kubelet có thể không lên sau restart vì <code>failSwapOn=true</code> (trừ khi đã cấu hình NodeSwap); kiểm swap là preflight của <code>kubeadm init</code>/<code>join</code>, <code>upgrade</code> không kiểm</td><td><code>swapoff -a</code> và xoá dòng swap trong <code>/etc/fstab</code> (bài 2.1)</td></tr>
<tr><td>R06a, R06b</td><td>nâng hỏng thì khôi phục từ bản 72 giờ tuổi, hoặc không còn bản nào vì nó nằm cùng node hỏng</td><td>chụp snapshot mới ngay trước đêm nâng cấp và <code>scp</code> ra khỏi node (G2; bài 4.2 dạy sâu)</td></tr>
<tr><td>R07</td><td>drain đứng, API trả 429 mãi</td><td><code>kubectl scale deployment api --replicas=4</code> hoặc hạ <code>minAvailable</code> xuống 2</td></tr>
<tr><td>R08 (cảnh báo)</td><td>report một bản bị ngắt khi w1 drain</td><td>thêm bản thứ hai và PDB, hoặc ghi rõ đội chấp nhận gián đoạn</td></tr>
<tr><td>R09</td><td><code>debug-shell</code> biến mất, không ai tạo lại</td><td>đưa vào Deployment/Job, hoặc ghi <code>chapNhanMat</code> kèm lý do</td></tr>
<tr><td>R10</td><td>kubectl từ chối: thiếu <code>--ignore-daemonsets</code> / <code>--delete-emptydir-data</code> / <code>--force</code></td><td>thêm đúng cờ cho từng node — và chỉ <code>--force</code> khi R09 đã được chấp nhận</td></tr>
<tr><td>R11</td><td>pod <code>report</code> cần 3000m không node nào đủ chỗ: Pending, ứng dụng thiếu bản</td><td>giảm requests thật nếu dư, thêm worker, hoặc nâng w1 sau khi có node thứ ba</td></tr>
<tr><td>R12</td><td>gỡ w2 trước khi w3 Ready làm cụm chỉ còn một worker khi đang bảo trì</td><td>đổi <code>thuTu</code> thành [them, go] (bài 3.4 mục 4)</td></tr>
<tr><td>R13</td><td>token join nằm trong Git: ai đọc được repo có thể thử join node lạ cho tới khi token hết hạn</td><td>xoá khỏi tệp, thay bằng <code>kubeadm token create --print-join-command</code> lúc cần; xoá cả khỏi lịch sử Git nếu đã commit</td></tr>
<tr><td>R14, R15</td><td>sự cố lúc 03:00 không ai biết gọi ai, lùi bằng gì</td><td>điền <code>nguoiTruc</code>, <code>keHoachLui</code>, <code>changeRequest</code></td></tr>
</tbody></table>
<p><strong>Lời giải hai tác vụ kiểu CKA.</strong> Đề A (w1 sau khi control plane đã nâng):</p>
<pre><code class="language-bash">sudo sed -i 's/v1.36/v1.37/' /etc/apt/sources.list.d/kubernetes.list
sudo apt-mark unhold kubeadm kubectl &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm kubectl
sudo kubeadm upgrade node
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data
sudo apt-mark unhold kubelet &amp;&amp; sudo apt-get update &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet
kubectl uncordon w1
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>kubeadm upgrade node</code> trên w1 báo xong; drain in <code>node/w1 drained</code>; cuối cùng <code>kubectl get nodes</code> cho w1 <code>Ready</code> và VERSION <code>v1.37.4</code>. Các lệnh <code>kubectl drain</code>/<code>uncordon</code> gõ ở máy có kubectl (thường là cp1), phần <code>apt</code>/<code>kubeadm</code> gõ trên w1. <strong>Đạt khi:</strong> w1 Ready v1.37.4, không SchedulingDisabled.</p></div>
<p>Đề B (drain đứng vì PDB, không xoá PDB). Cách 1 giữ PDB và thêm một bản; cách 2 hạ <code>minAvailable</code>. Cả hai được bộ chấm <code>07</code> công nhận ở output phía trên; cách xoá PDB bị trừ vì PDB biến mất:</p>
<pre><code class="language-bash">kubectl get pdb
kubectl describe pdb api
kubectl scale deployment api --replicas=4
kubectl get pdb
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data --timeout=120s</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> trước khi sửa, <code>kubectl get pdb</code> ALLOWED DISRUPTIONS = 0 và drain lặp lại thông báo không đuổi được pod; sau <code>scale</code> lên 4 bản và chờ pod mới Ready, ALLOWED DISRUPTIONS = 1 và drain đi tiếp tới <code>drained</code>. <strong>Đạt khi:</strong> drain kết thúc trong 120 giây và PDB <code>api</code> vẫn tồn tại.</p></div>

<h3>17. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li><strong>Chương 4 — etcd:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">bài 4.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">bài 4.3</a> biến "bản sao lưu tối thiểu" của G2 (đã cất ngoài node bằng <code>scp</code>) thành sao lưu thật: kiểm tính toàn vẹn, chụp định kỳ, diễn tập khôi phục. Mốc 4 là cái vá cho điểm yếu còn lại: một bản chụp tay chưa từng được khôi phục thử.</li>
<li><strong>Chương 5 — chứng chỉ và quyền:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">bài 5.2</a> dạy <code>kubeadm certs</code> kỹ hơn phần "nâng cấp tự gia hạn" bạn đã đo ở M7.</li>
<li><strong>Quy trình sự cố và vận hành:</strong> sổ tay và đêm bảo trì liên quan tới khoá <a href="/courses/incident-response">incident-response</a> và <a href="/courses/van-hanh-he-thong-lon">van-hanh-he-thong-lon</a> (sẽ học kỹ ở đó); Raft và quorum của etcd sâu hơn ở <a href="/courses/distributed-systems">distributed-systems</a>; dựng và nâng cụm bằng mã ở <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</li>
<li><strong>Quan sát cụm khi nâng cấp:</strong> bảng chỉ số và cảnh báo ở <a href="/courses/observability-monitoring">observability-monitoring</a>; <a href="/courses/github-actions">github-actions</a> cho việc chạy kiểm tĩnh trên mỗi pull request.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01</code> trên <code>tot/</code> rồi <code>hong/</code>; đếm số ✗ và ghi lại mã của ba lỗi bạn thấy "đáng sợ nhất" cùng lý do.</li>
<li>Chạy <code>02</code> trên <code>hong/</code>; chỉ ra lỗi gốc ở bước 3 và giải thích vì sao rất nhiều dòng sau đều báo "kubelet cp1 MỚI hơn kube-apiserver".</li>
<li>Sửa <code>tot/ung-dung.yaml</code>: đặt <code>minAvailable: 3</code> cho <code>api</code>; chạy <code>01</code> và <code>02</code> để xem phép nào bắt trước, phép nào bắt sau.</li>
<li>Đổi <code>gia-dinh-thoi-gian.yaml</code> theo số bạn đo thật ở G4–G5 và chạy <code>04</code>.</li>
<li>Điền <code>ho-so-moc3.yaml</code> từ số đo trên ba máy ảo rồi chạy <code>05-cham-moc3.mjs</code>.</li></ol>
<p><strong>Đạt khi:</strong> <code>01</code> trên <code>tot/</code> in "0 lỗi", trên <code>hong/</code> in "15 lỗi, 1 cảnh báo"; <code>02</code> trên <code>tot/</code> in "0 lỗi trong các bước" và kiểm cuối sạch; <code>05</code> trên hồ sơ của bạn in "Điểm: 10/10" (hoặc bạn giải thích được từng điểm mất).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">dossier / cross-check (hồ sơ / kiểm chéo)</span><span class="v">tập tệp trong Git mô tả một đêm nâng cấp, và việc đặt chúng cạnh nhau để hỏi các chỗ hẹn có khớp không</span></div>
<div class="kv"><span class="k">state machine / runbook (máy trạng thái / sổ tay vận hành)</span><span class="v">chương trình giữ trạng thái và kiểm mỗi bước có hợp lệ không; tờ hướng dẫn từng bước cho việc lặp lại, viết trước khi cần</span></div>
<div class="kv"><span class="k">PodDisruptionBudget — PDB (ngân sách gián đoạn pod)</span><span class="v">đối tượng khai tối thiểu bao nhiêu bản phải còn khoẻ khi pod bị đuổi có chủ ý</span></div>
<div class="kv"><span class="k">drain (mời khách sang phòng khác)</span><span class="v">cordon node rồi đuổi pod bằng eviction để node trống an toàn</span></div>
<div class="kv"><span class="k">hop (một bước nhảy phiên bản)</span><span class="v">một lần nâng đúng một bản minor</span></div>
<div class="kv"><span class="k">preflight check (kiểm trước khi chạy)</span><span class="v">phép kiểm điều kiện mà công cụ như kubeadm tự chạy trước khi làm việc thật; <code>upgrade</code> chỉ có vài phép (như <code>ControlPlaneNodesReady</code>), ít hơn <code>init</code>/<code>join</code></span></div>
<div class="kv"><span class="k">static pod (pod do kubelet chạy từ tệp)</span><span class="v">pod mà kubelet tự chạy từ tệp trong <code>/etc/kubernetes/manifests</code>, không qua scheduler; kube-apiserver, etcd của kubeadm là loại này</span></div>
<div class="kv"><span class="k">probe (thăm dò)</span><span class="v">vòng gọi dịch vụ đều đặn để đếm lượt lỗi trong lúc bảo trì</span></div>
<div class="kv"><span class="k">change request (yêu cầu thay đổi)</span><span class="v">phiếu xin phép thay đổi hạ tầng, có mã, cửa sổ và người duyệt</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một đêm nâng cấp là hồ sơ + sổ tay + kiểm chức năng; ba thứ phải khớp nhau, và bộ kiểm chéo bắt chỗ lệch trước khi bạn đụng cụm.</li>
<li>Luật "tài liệu" (nhảy cóc, kubelet mới hơn apiserver, PDB) không thương lượng; quy ước đội (sao lưu mới, người trực, change request) là lưới an toàn bạn tự chọn.</li>
<li>Sổ tay là máy trạng thái: sửa lỗi gốc đầu tiên, vì một lỗi sớm làm mọi dòng sau báo sai theo.</li>
<li>Drain đi được chỉ khi cờ đủ, PDB cho phép (replicas − minAvailable ≥ 1) và pod thay thế có chỗ — đừng xoá PDB để lách.</li>
<li>Cửa sổ bảo trì là phép tính, không phải hy vọng; quá cửa sổ thì tách đêm (control plane trước, worker sau, được vì kubelet cũ hơn apiserver tới ba bản).</li>
<li>Bằng chứng của Mốc 3 là số đo thật: phiên bản trước/sau, PDB, drain, vòng probe, chứng chỉ và snapshot — không phải lời hứa.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Trang chính thức về thứ tự nâng cấp control plane và worker; đối chiếu với sổ tay của bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Drain, eviction và PodDisruptionBudget từ tài liệu gốc — nguồn của các luật máy mô phỏng giữ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Bảng ai được lệch ai bao nhiêu bản; cơ sở của R01, R02 và M2.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes thật, gồm vụ Reddit 14/03/2023 và Datadog 08/03/2023.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz (8 questions)|||3.6 — Kiểm tra Chương 3 (8 câu)",
      slug: "cka-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 3: lệch phiên bản kubelet, API bị gỡ và object đã lưu, thứ tự nâng cấp kubeadm, cột VERSION sau apply, apply hỏng giữa chừng, drain bị từ chối, PodDisruptionBudget chặn drain và thay node control plane.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Quiz</span>
<h2>Check what stuck: eight questions on upgrading and maintaining a cluster</h2>
<p class="lead">Eight scenario questions that follow chapter 3 in order: the version-skew rules and removed APIs (3.1), the kubeadm upgrade sequence, what apply leaves undone and what to do when it breaks midway (3.2), refused drains and PodDisruptionBudgets (3.3) and replacing a node (3.4). The maintenance-window arithmetic belongs to the lab (3.5), which you do after this quiz. Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 1 (a hop that is blocked only by the kubelets you forgot about) and question 7 (a PodDisruptionBudget that makes the night stop). The questions need no cluster; only the practice at the bottom does (the three machines of lab 0.1).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say how many minors a kubelet may be behind the kube-apiserver, and why that rule is checked against the version the cluster will have after the hop.</li>
<li>I can say where removed APIs and flags are announced, and why the skew table does not warn about them.</li>
<li>I can list the kubeadm upgrade sequence for a multi-control-plane cluster, say which commands run only once, and say how to resume an apply that died midway.</li>
<li>I can explain why kubectl get nodes still shows the old VERSION after a successful apply.</li>
<li>I can read a refused drain and a stuck drain, and name the cause: a missing flag, or disruptionsAllowed equal to 0.</li>
<li>I can order a node replacement so that capacity and etcd fault tolerance never drop.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the command said success, so the job is done" (and its mirror, "the command failed, so it is a disaster").</strong> Several questions share one root: the message you saw is not the state you need. Apply printed success while the kubelets are still old (question 4); drain printed its list while the node stays cordoned (question 6); and an apply that died midway looks like ruin yet can simply be run again (question 5). After every step, look at the state: kubectl get nodes, kubectl get pdb, and where the log stopped. Re-read section 7 and section 9 of lesson 3.2 and section 7 of lesson 3.3 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Skew and release notes</span><span class="lz-d">Kubelet at most three minors behind and never ahead; one minor per hop; removed APIs read from the notes.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">kubeadm upgrade</span><span class="lz-d">plan and apply once on the first control plane, upgrade node elsewhere, then kubelet and kubectl per node; if apply dies midway, read the log and run it again.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">cordon, drain, uncordon</span><span class="lz-d">The check runs before any eviction; PodDisruptionBudget decides how many pods may leave at once.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Add, replace, remove</span><span class="lz-d">Add the new node first, remove the old one after; reset before delete node; clean what reset leaves.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">The lab</span><span class="lz-d">Cross-check the upgrade dossier, run the notebook as a state machine, size the maintenance window, then do the real night.</span></div>
</div>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose. There is no kubelet to fall four minors behind, no PodDisruptionBudget to stop a drain and no control plane to upgrade first: an update is a new image pulled and swapped by a script, and the 18/08/2026 incident (a wrong Dockerfile made the API return 502 for about seven minutes) was handled afterwards by adding a check before pushing an image (a green build does not mean the image runs), not by a staged upgrade. After this quiz you can say what would change that: many teams on one platform, many services that must stay up while machines are patched, or a customer who hosts its own cluster. Write three lines in your own words on the day you would change your mind.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"How do you upgrade a Kubernetes cluster without downtime?" (questions 3, 4 and 5) One minor at a time: on the first control plane run kubeadm upgrade plan and apply, on the other control planes kubeadm upgrade node, then for each node drain, upgrade kubelet and kubectl, restart kubelet, uncordon; workers one at a time so PodDisruptionBudgets and spare capacity keep the apps up.</li>
<li>"The upgrade died halfway through. What now?" (question 5) Read where the log stopped; run kubeadm upgrade apply again, because it is idempotent and skips what is already at the target version; if it stays stuck, apply --force without changing the running version; copy back from /etc/kubernetes/tmp only if the rollback also failed. Your real way back is an etcd snapshot kept off the node.</li>
<li>"A drain never finishes. What do you look at?" (questions 6 and 7) kubectl get pdb: if disruptionsAllowed is 0 the evictions are refused and retried; agree a looser budget with the app owner or add a replica, and use --disable-eviction only as a last resort, with their consent.</li>
<li>"Your kubelets are three versions behind. Is that a problem?" (question 1) It is valid today and a blocker tomorrow: the next hop would make it four, so the kubelets have to be raised first, never above the apiserver.</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Plan upgrades on the release calendar, not on the day something breaks: each minor version is supported for about a year, so a team that skips one has to catch up in several hops.</li>
<li>Write the upgrade night as a dossier plus a runbook, check the two against each other before touching the cluster, and size the window with a calculation (the lab of lesson 3.5) instead of hope.</li>
<li>Agree the PodDisruptionBudgets with the app teams ahead of time, so that nobody has to delete one at 2 a.m.; take an etcd snapshot before each hop and keep it off the node (chapter 4): the copies kubeadm leaves in /etc/kubernetes/tmp are local to that machine and are only a last resort.</li>
<li>When an upgrade breaks midway, the procedure (read the log, run apply again, --force only if stuck, restore by hand from /etc/kubernetes/tmp only if the rollback failed) is in section 9 of lesson 3.2 and is tested in question 5. Patching the operating system, which needs reboots, is done one node at a time with a controlled tool such as kured, with a time window, PodDisruptionBudgets and a blocking alert (lesson 3.4, section 5.2); kured does not know about etcd, so control planes are done apart.</li>
</ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the skew checker of lesson 3.1 or the drain simulation of lesson 3.3).</li>
<li>On the three machines of your own cluster, run kubectl get nodes -o wide and kubectl get pdb -A, and say, without looking at the lessons, which output would tell you a kubelet is too far behind and which would stop a drain.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 1, 4 and 7 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Version skew</span><span class="v">The allowed difference between component versions; a kubelet may be up to three minors older than the apiserver, never newer.</span></div>
<div class="kv"><span class="k">Hop</span><span class="v">One minor-version step of an upgrade; kubeadm never skips a minor.</span></div>
<div class="kv"><span class="k">kubeadm upgrade node</span><span class="v">The upgrade command for every control plane after the first and for every worker.</span></div>
<div class="kv"><span class="k">Cordon / drain / uncordon</span><span class="v">Stop new pods on a node / also evict its pods / allow new pods again.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget</span><span class="v">The owner's rule on how many pods of an app may be down during voluntary disruptions.</span></div>
<div class="kv"><span class="k">disruptionsAllowed</span><span class="v">currentHealthy minus desiredHealthy; when it is 0, an eviction is refused.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">A command that can be run again with the same end state; kubeadm upgrade apply is one, so it is the first answer after a failure.</span></div>
<div class="kv"><span class="k">kured</span><span class="v">A DaemonSet that reboots nodes one at a time within a time window, after a drain; it does not know about etcd.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Check kubelet skew against the version the cluster will have after the hop, not the one it has today.</li>
<li>Release notes announce removed APIs; the cluster warns too; scan your manifests before the hop.</li>
<li>plan and apply run once; every other node uses upgrade node, and each node needs its own kubelet upgrade.</li>
<li>A failed apply is read and run again, not restarted from scratch; the real way back is an etcd snapshot kept off the node.</li>
<li>A drain refusal means no pod moved but the node stays cordoned; a drain that waits means disruptionsAllowed is 0.</li>
<li>Replace a node by adding first and removing after, so capacity and etcd majority never drop.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The official page behind questions 3, 4 and 5 (including Recovering from a failure state).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The official page on drain and PodDisruptionBudgets, behind questions 6 and 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The table behind question 1.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 3.3 cordon, drain and uncordon</span><span class="lc-sub">Refused drains and PodDisruptionBudgets behind questions 6 and 7.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về nâng cấp và bảo trì cụm</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 3: luật lệch phiên bản và API bị gỡ (3.1), trình tự nâng cấp kubeadm, việc apply để lại chưa làm và cách xử lý khi nó hỏng giữa chừng (3.2), drain bị từ chối và PodDisruptionBudget (3.3) và thay một node (3.4). Phép tính cửa sổ bảo trì thuộc về lab (3.5), bạn làm sau bài kiểm tra này. Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 1 (một hop chỉ bị chặn bởi những kubelet bạn quên mất) và câu 7 (một PodDisruptionBudget làm cả đêm dừng lại). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần (ba máy của lab 0.1).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được kubelet được cũ hơn kube-apiserver tối đa bao nhiêu bản minor, và vì sao luật này được kiểm theo phiên bản cụm sẽ có sau hop.</li>
<li>Tôi nói được API và cờ bị gỡ được báo ở đâu, và vì sao bảng lệch phiên bản không cảnh báo chúng.</li>
<li>Tôi liệt kê được trình tự kubeadm upgrade cho cụm nhiều control plane, nói được lệnh nào chỉ chạy một lần, và nói được cách tiếp tục một lần apply chết giữa chừng.</li>
<li>Tôi giải thích được vì sao kubectl get nodes vẫn hiện VERSION cũ sau một lần apply thành công.</li>
<li>Tôi đọc được một lần drain bị từ chối và một lần drain đứng im, và gọi tên nguyên nhân: thiếu cờ, hoặc disruptionsAllowed bằng 0.</li>
<li>Tôi sắp được thứ tự thay node để sức chứa và khả năng chịu lỗi của etcd không bao giờ tụt.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "lệnh báo thành công vậy là xong việc" (và mặt gương của nó, "lệnh báo lỗi vậy là thảm hoạ").</strong> Nhiều câu cùng một gốc: thông báo bạn thấy không phải trạng thái bạn cần. Apply báo thành công mà kubelet vẫn cũ (câu 4); drain in danh sách mà node vẫn đang cordon (câu 6); và một lần apply chết giữa chừng trông như hỏng hẳn nhưng chỉ cần chạy lại (câu 5). Sau mỗi bước, hãy nhìn trạng thái: kubectl get nodes, kubectl get pdb, và log dừng ở pha nào. Nếu bất ngờ, đọc lại mục 7 và mục 9 của bài 3.2 và mục 7 của bài 3.3.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.1</span><span class="lz-t">Lệch phiên bản và ghi chú phát hành</span><span class="lz-d">Kubelet cũ tối đa ba bản và không bao giờ mới hơn; mỗi hop một bản minor; API bị gỡ đọc từ ghi chú.</span></div>
<div class="lz-step"><span class="lz-k">3.2</span><span class="lz-t">kubeadm upgrade</span><span class="lz-d">plan và apply một lần trên control plane đầu, upgrade node ở chỗ khác, rồi kubelet và kubectl từng node; nếu apply chết giữa chừng, đọc log và chạy lại.</span></div>
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">cordon, drain, uncordon</span><span class="lz-d">Bước kiểm chạy trước mọi lần đuổi; PodDisruptionBudget quyết định bao nhiêu pod được rời cùng lúc.</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Thêm, thay, gỡ</span><span class="lz-d">Thêm node mới trước, gỡ node cũ sau; reset rồi mới delete node; dọn phần reset để lại.</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Lab</span><span class="lz-d">Kiểm chéo hồ sơ nâng cấp, chạy sổ tay như máy trạng thái, tính cửa sổ bảo trì, rồi làm một đêm thật.</span></div>
</div>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose. Không có kubelet nào để tụt xa bốn bản minor, không có PodDisruptionBudget nào chặn một lần drain và không có control plane nào phải nâng trước: một lần cập nhật là một ảnh mới được kéo về và tráo bằng script, và sự cố 18/08/2026 (dựng nhầm Dockerfile làm API trả 502 khoảng bảy phút) về sau được xử lý bằng cách thêm một chốt kiểm trước khi đẩy ảnh (build xanh không có nghĩa là ảnh chạy được), chứ không phải bằng một đợt nâng cấp theo từng bước. Sau bài kiểm tra này bạn nói được điều gì sẽ làm tình hình đổi khác: nhiều đội dùng chung một nền tảng, nhiều dịch vụ phải luôn chạy trong lúc vá máy, hoặc một khách hàng tự host cụm. Hãy viết ba dòng bằng lời của bạn về ngày bạn sẽ đổi ý.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"Nâng cấp một cụm Kubernetes không gián đoạn thế nào?" (câu 3, 4 và 5) Từng bản minor một: trên control plane đầu chạy kubeadm upgrade plan và apply, trên các control plane khác chạy kubeadm upgrade node, rồi với mỗi node drain, nâng kubelet và kubectl, restart kubelet, uncordon; worker từng cái một để PodDisruptionBudget và sức chứa dư giữ ứng dụng sống.</li>
<li>"Nâng cấp chết giữa chừng. Giờ làm gì?" (câu 5) Đọc log dừng ở pha nào; chạy lại kubeadm upgrade apply, vì nó idempotent và bỏ qua phần đã ở bản đích; nếu vẫn kẹt thì apply --force mà không đổi phiên bản đang chạy; chỉ chép lại từ /etc/kubernetes/tmp khi việc tự lùi cũng hỏng. Đường lùi thật của bạn là snapshot etcd lưu ngoài node.</li>
<li>"Một lần drain mãi không xong. Bạn nhìn gì?" (câu 6 và 7) kubectl get pdb: nếu disruptionsAllowed bằng 0 thì việc đuổi bị từ chối và thử lại; thoả thuận ngân sách rộng hơn với chủ ứng dụng hoặc thêm một bản, và chỉ dùng --disable-eviction như biện pháp cuối, khi họ đồng ý.</li>
<li>"Kubelet của bạn cũ ba bản. Có vấn đề không?" (câu 1) Hôm nay hợp lệ, ngày mai là chướng ngại: hop kế sẽ làm thành bốn, nên phải nâng kubelet trước, không bao giờ cao hơn apiserver.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Lên kế hoạch nâng cấp theo lịch phát hành chứ không phải vào ngày có gì đó hỏng: mỗi bản minor được hỗ trợ khoảng một năm, nên đội bỏ qua một bản phải đuổi kịp bằng nhiều hop.</li>
<li>Viết đêm nâng cấp thành hồ sơ cộng sổ tay, kiểm chéo hai thứ đó với nhau trước khi đụng cụm, và tính cửa sổ bằng một phép tính (lab bài 3.5) thay vì hy vọng.</li>
<li>Thoả thuận PodDisruptionBudget với các đội ứng dụng từ trước, để không ai phải xoá một cái lúc hai giờ sáng; chụp snapshot etcd trước mỗi hop và giữ ngoài node (chương 4): các bản sao kubeadm để lại ở /etc/kubernetes/tmp nằm ngay trên máy đó và chỉ là biện pháp cuối.</li>
<li>Khi nâng cấp hỏng giữa chừng, quy trình (đọc log, chạy lại apply, chỉ --force khi kẹt, chỉ chép tay từ /etc/kubernetes/tmp khi việc tự lùi hỏng) nằm ở mục 9 của bài 3.2 và được kiểm ở câu 5. Vá hệ điều hành cần khởi động lại thì làm từng node một bằng công cụ có điều phối như kured, có khung giờ, PodDisruptionBudget và cảnh báo chặn (bài 3.4, mục 5.2); kured không biết gì về etcd, nên control plane làm riêng.</li>
</ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ máy kiểm lệch phiên bản của bài 3.1 hay mô phỏng drain của bài 3.3).</li>
<li>Trên ba máy của cụm bạn, chạy kubectl get nodes -o wide và kubectl get pdb -A, rồi nói, không nhìn bài, kết quả nào cho bạn biết một kubelet tụt quá xa và kết quả nào sẽ chặn một lần drain.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 1, 4 và 7 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Mức chênh lệch được phép giữa phiên bản các thành phần; kubelet được cũ hơn apiserver tới ba bản minor, không bao giờ mới hơn.</span></div>
<div class="kv"><span class="k">Hop (một bước nâng)</span><span class="v">Một bước nâng một bản minor; kubeadm không bao giờ nhảy qua một bản minor.</span></div>
<div class="kv"><span class="k">kubeadm upgrade node (nâng cấp node)</span><span class="v">Lệnh nâng cho mọi control plane sau cái đầu và cho mọi worker.</span></div>
<div class="kv"><span class="k">Cordon / drain / uncordon (rào / rút khách / gỡ rào)</span><span class="v">Chặn pod mới trên node / đuổi luôn pod của nó / cho nhận pod mới trở lại.</span></div>
<div class="kv"><span class="k">PodDisruptionBudget (ngân sách gián đoạn pod)</span><span class="v">Luật của chủ ứng dụng về số pod được ngừng trong lúc gián đoạn tự nguyện.</span></div>
<div class="kv"><span class="k">disruptionsAllowed (số lần gián đoạn còn được phép)</span><span class="v">currentHealthy trừ desiredHealthy; bằng 0 thì việc đuổi bị từ chối.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại được)</span><span class="v">Lệnh chạy lại vẫn cho cùng trạng thái cuối; kubeadm upgrade apply là một lệnh như vậy, nên là câu trả lời đầu tiên sau một lần hỏng.</span></div>
<div class="kv"><span class="k">kured (daemon khởi động lại)</span><span class="v">DaemonSet khởi động lại node từng cái một trong khung giờ, sau khi drain; nó không biết gì về etcd.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm lệch kubelet theo phiên bản cụm sẽ có sau hop, không phải phiên bản hôm nay.</li>
<li>Ghi chú phát hành báo API bị gỡ; cụm cũng cảnh báo; quét manifest của bạn trước hop.</li>
<li>plan và apply chạy một lần; mọi node khác dùng upgrade node, và mỗi node cần tự nâng kubelet.</li>
<li>Một lần apply hỏng thì đọc log và chạy lại, không làm lại từ đầu; đường lùi thật là snapshot etcd lưu ngoài node.</li>
<li>Drain bị từ chối nghĩa là chưa pod nào chuyển nhưng node vẫn cordon; drain đứng chờ nghĩa là disruptionsAllowed bằng 0.</li>
<li>Thay node bằng cách thêm trước, gỡ sau, để sức chứa và đa số etcd không bao giờ tụt.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Trang chính thức đằng sau câu 3, 4 và 5 (kể cả mục Recovering from a failure state).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚰</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Trang chính thức về drain và PodDisruptionBudget, đứng sau câu 6 và 7.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Bảng luật đứng sau câu 1.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 3.3 cordon, drain và uncordon</span><span class="lc-sub">Drain bị từ chối và PodDisruptionBudget đứng sau câu 6 và 7.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A cluster has every kube-apiserver at 1.36, and workers w1 and w2 still run kubelet 1.33. You plan the next minor hop to 1.37 tonight. What is the right plan?|||Một cụm có mọi kube-apiserver ở 1.36, còn worker w1 và w2 vẫn chạy kubelet 1.33. Bạn định nâng hop minor kế tiếp lên 1.37 tối nay. Kế hoạch đúng là gì?",
            "options": [
              "Go ahead: kubelet may be three minors older and 1.33 is within that, so nothing blocks the hop|||Cứ làm: kubelet được cũ tới ba bản minor và 1.33 nằm trong mức đó, nên không gì chặn hop này",
              "Upgrade w1 and w2 straight to kubelet 1.37 first, so they are ready before the apiserver arrives|||Nâng w1 và w2 thẳng lên kubelet 1.37 trước, để chúng sẵn sàng trước khi apiserver tới",
              "Pause: raise the kubelet on w1 and w2 to at least 1.34 first, then move the control plane to 1.37|||Hoãn: nâng kubelet trên w1 và w2 lên ít nhất 1.34 trước, rồi mới đưa control plane lên 1.37",
              "Jump the control plane from 1.36 to 1.38 once, so the kubelets end up only five behind and one hop is saved|||Nhảy control plane một lần từ 1.36 lên 1.38, để kubelet chỉ cách năm bản và tiết kiệm được một hop"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The skew rule counts minors: a kubelet may be at most three minors older than the kube-apiserver and never newer. After the hop the apiserver is 1.37, so 1.33 would be four behind, outside the rule. Kubelets must be raised first, and only up to the current apiserver version. A is the tempting one: 1.33 is exactly three behind 1.36 today, but the rule is checked against the version the cluster will have after the hop. B is wrong because a kubelet newer than the apiserver is not supported. D is wrong because kubeadm upgrades one minor at a time, and it would make the gap even wider. See lesson 3.1.|||VI: C đúng. Luật lệch đếm theo bản minor: kubelet được cũ hơn kube-apiserver tối đa ba bản và không bao giờ mới hơn. Sau hop, apiserver là 1.37 nên 1.33 sẽ cách bốn bản, ngoài luật. Phải nâng kubelet trước, và chỉ tới bản apiserver hiện tại. A hấp dẫn nhất: hôm nay 1.33 cách 1.36 đúng ba bản, nhưng luật được kiểm theo phiên bản cụm sẽ có sau hop. B sai vì kubelet mới hơn apiserver không được hỗ trợ. D sai vì kubeadm chỉ nâng từng bản minor một, và nhảy sẽ làm khoảng cách rộng hơn. Xem bài 3.1."
          },
          {
            "question": "The cluster is about to leave 1.36. Your Git repo still has manifests written years ago, and you do not know whether any uses an apiVersion that the target release removes. What do you do before the hop?|||Cụm sắp rời 1.36. Kho Git của bạn còn các manifest viết từ nhiều năm trước, và bạn không biết có cái nào dùng apiVersion mà bản đích đã gỡ hay không. Bạn làm gì trước hop?",
            "options": [
              "Read the release notes, scan the repo and the stored objects for removed apiVersions, and migrate them|||Đọc ghi chú phát hành, quét kho và các object đã lưu tìm apiVersion bị gỡ, rồi chuyển chúng",
              "Nothing: the version-skew table already guarantees that every old manifest keeps working|||Không làm gì: bảng lệch phiên bản đã đảm bảo mọi manifest cũ vẫn chạy",
              "Expect the objects already stored in etcd under the old apiVersion to be deleted by the upgrade, and back them up|||Chờ các object đã lưu trong etcd dưới apiVersion cũ bị nâng cấp xoá mất, và sao lưu chúng",
              "Run kubeadm upgrade plan: it scans your Git repository and refuses to continue if a manifest is too old|||Chạy kubeadm upgrade plan: nó quét kho Git của bạn và từ chối tiếp tục nếu có manifest quá cũ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The skew table says which component versions may differ; it says nothing about API or flag removals. Those are in the release notes (Urgent Upgrade Notes, deprecations, the deprecated API migration guide), and the cluster can tell you too: the apiserver returns a Warning header for deprecated requests and exposes the metric apiserver_requested_deprecated_apis. What breaks first is the manifest or client that still sends the old apiVersion, so scan the repo first; then check, API by API, the objects already stored. B is the tempting one and confuses two different rules. C is only partly wrong: the upgrade does not delete stored objects, and they are usually read through the newer version, but that holds only while a newer version exists and the data has been moved to it. When an apiVersion is removed outright, an object stored in etcd under it may not be decodable. So check every removed API and migrate (read back and rewrite) the objects stored before the hop, following the Kubernetes migration guide; do not claim that nothing is lost. D is wrong: plan checks the cluster, never your Git repo. See lesson 3.1.|||VI: A đúng. Bảng lệch chỉ nói phiên bản thành phần nào được khác nhau; nó không nói gì về API hay cờ bị gỡ. Điều đó nằm trong ghi chú phát hành (Urgent Upgrade Notes, deprecation, hướng dẫn chuyển API đã lỗi thời), và chính cụm cũng báo được: apiserver trả header Warning cho yêu cầu dùng API lỗi thời và có metric apiserver_requested_deprecated_apis. Thứ vỡ trước là manifest hay client vẫn gửi apiVersion cũ, nên hãy quét kho trước; rồi kiểm từng API xem các object đã lưu. B hấp dẫn nhất và lẫn hai luật khác nhau. C sai một phần: nâng cấp không xoá object đã lưu và thường chúng được đọc qua phiên bản mới, nhưng điều đó chỉ đúng khi phiên bản mới còn tồn tại và dữ liệu đã được chuyển sang đó. Khi một apiVersion bị gỡ hẳn, object lưu trong etcd ở phiên bản ấy có thể không giải mã được. Vì vậy hãy kiểm từng API bị gỡ và chuyển (đọc lại rồi ghi lại) các object đã lưu trước hop, theo hướng dẫn migrate của Kubernetes; đừng khẳng định không có gì mất. D sai: plan kiểm cụm, không bao giờ kiểm kho Git của bạn. Xem bài 3.1."
          },
          {
            "question": "Your cluster has three control planes (cp1, cp2, cp3) and two workers, and you move from 1.36 to 1.37. Which sequence follows the kubeadm procedure?|||Cụm của bạn có ba control plane (cp1, cp2, cp3) và hai worker, và bạn nâng từ 1.36 lên 1.37. Trình tự nào đúng quy trình kubeadm?",
            "options": [
              "Run kubeadm upgrade apply on cp1, then again on cp2 and cp3, then upgrade the workers|||Chạy kubeadm upgrade apply trên cp1, rồi lại trên cp2 và cp3, sau đó nâng các worker",
              "Install the new kubelet package on every node first, then run apply on cp1 so everything restarts once|||Cài gói kubelet mới trên mọi node trước, rồi chạy apply trên cp1 để mọi thứ khởi động lại một lần",
              "Run apply on cp1 and wait: cp2, cp3 and the workers pick up the new version by themselves when their kubelet restarts|||Chạy apply trên cp1 rồi đợi: cp2, cp3 và các worker tự nhận bản mới khi kubelet của chúng khởi động lại",
              "apply on cp1 only, then upgrade node elsewhere one at a time; drain and update the kubelet on each node|||apply chỉ trên cp1, rồi upgrade node ở các máy khác từng cái một; mỗi node drain và nâng kubelet"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. upgrade plan and upgrade apply run once, on the first control plane; every other control plane and every worker uses upgrade node, one machine at a time, and each node still needs its own kubelet and kubectl packages upgraded between a drain and an uncordon. A is the tempting one: apply is not repeated, the other control planes take upgrade node. B is wrong because a kubelet newer than the apiserver is outside the skew policy. C is wrong: nothing upgrades a node by itself, and apply does not upgrade any kubelet. See lesson 3.2.|||VI: D đúng. upgrade plan và upgrade apply chạy một lần, trên control plane đầu tiên; mọi control plane khác và mọi worker dùng upgrade node, từng máy một, và mỗi node vẫn cần gói kubelet và kubectl riêng được nâng giữa drain và uncordon. A hấp dẫn nhất: apply không lặp lại, các control plane còn lại dùng upgrade node. B sai vì kubelet mới hơn apiserver nằm ngoài chính sách lệch. C sai: không gì tự nâng một node, và apply không nâng kubelet nào. Xem bài 3.2."
          },
          {
            "question": "kubeadm upgrade apply v1.37.4 on cp1 ends with a success message, yet kubectl get nodes still shows cp1 at v1.36.x in the VERSION column. What is going on?|||kubeadm upgrade apply v1.37.4 trên cp1 kết thúc bằng thông báo thành công, vậy mà kubectl get nodes vẫn hiện cp1 ở v1.36.x trong cột VERSION. Chuyện gì đang xảy ra?",
            "options": [
              "The apply failed silently and left the old version; rerun it with --force until the VERSION column changes|||apply đã hỏng âm thầm và để lại bản cũ; chạy lại với --force cho tới khi cột VERSION đổi sang bản mới",
              "Normal: apply does not touch the kubelet, and VERSION shows the running kubelet; upgrade it next|||Bình thường: apply không đụng kubelet, mà VERSION là bản kubelet đang chạy; nâng nó ở bước kế",
              "kubectl caches the node list; wait about a minute and the column refreshes by itself|||kubectl lưu đệm danh sách node; đợi khoảng một phút là cột tự làm mới",
              "The static pods on cp1 only take the new image after the whole machine is rebooted|||Các static pod trên cp1 chỉ nhận ảnh mới sau khi khởi động lại cả máy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. apply replaces the control-plane static pods, uploads configuration, applies CoreDNS and kube-proxy and renews the certificates kubeadm manages, but the kubelet is a package on the machine and is not upgraded by it; VERSION in get nodes is what the kubelet reports. So each node still needs drain, new kubelet and kubectl, daemon-reload and restart, uncordon. A is the tempting one: --force is not a fix for a command that did what it should. C is wrong: get nodes reads the live Node objects. D is wrong: kubelet sees the changed manifest and recreates the container without a reboot. See lesson 3.2.|||VI: B đúng. apply thay các static pod của control plane, tải cấu hình lên, áp CoreDNS và kube-proxy và gia hạn chứng chỉ do kubeadm quản, nhưng kubelet là một gói trên máy và nó không nâng; VERSION trong get nodes là điều kubelet tự báo. Nên mỗi node vẫn cần drain, kubelet và kubectl mới, daemon-reload và restart, uncordon. A hấp dẫn nhất: --force không phải cách sửa cho một lệnh đã làm đúng việc của nó. C sai: get nodes đọc đối tượng Node đang sống. D sai: kubelet thấy manifest đổi và tạo lại container, không cần khởi động lại máy. Xem bài 3.2."
          },
          {
            "question": "kubeadm upgrade apply v1.37.4 is running on cp1 when the machine loses power. The log had shown kube-apiserver, kube-controller-manager and kube-scheduler as upgraded and stopped before the add-on phase. The machine boots again and no kubeadm process is left. What do you do?|||kubeadm upgrade apply v1.37.4 đang chạy trên cp1 thì máy mất điện. Log đã báo kube-apiserver, kube-controller-manager và kube-scheduler nâng xong rồi dừng trước pha addon. Máy khởi động lại và không còn tiến trình kubeadm nào. Bạn làm gì?",
            "options": [
              "Restore the etcd copy from /etc/kubernetes/tmp at once, because a half-finished upgrade cannot be resumed|||Khôi phục ngay bản sao etcd trong /etc/kubernetes/tmp, vì nâng cấp dở dang không thể tiếp tục",
              "Run kubeadm reset on cp1 and then kubeadm init again, so the control plane starts from a clean state|||Chạy kubeadm reset trên cp1 rồi kubeadm init lại, để control plane bắt đầu từ trạng thái sạch",
              "Read where the log stopped, then run the same kubeadm upgrade apply again; it is safe to repeat|||Đọc log dừng ở đâu, rồi chạy lại đúng lệnh kubeadm upgrade apply đó; lặp lại là an toàn",
              "Do nothing: the kubelet reads the new manifests and finishes the add-on and configuration phases on its own|||Không làm gì: kubelet đọc manifest mới và tự hoàn tất các pha addon và cấu hình"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The kubeadm upgrade page (Recovering from a failure state) says a failed upgrade that did not roll back, such as a sudden power loss, is fixed by running the command again: it is idempotent, and in the demo of lesson 3.2 the three components already at 1.37.4 are skipped and the remaining phases finish. If it still stays in a bad state, apply --force without changing the running cluster version is the documented way out. During the upgrade kubeadm saves copies under /etc/kubernetes/tmp (kubeadm-backup-manifests-... and kubeadm-backup-etcd-...); copy the manifests back by hand only if the automatic rollback also failed, and treat the etcd copy as a last resort. A is the tempting one: it sounds careful, but restoring etcd data discards every write made since the copy, and only one phase is missing. B destroys the node's cluster state for the same small gap. D is wrong: the kubelet restarts static pods, but uploading configuration and applying add-ons are done by the kubeadm process, which no longer exists. Your real way back is an etcd snapshot taken outside the node before the hop. See lesson 3.2, section 9.|||VI: C đúng. Trang kubeadm upgrade (Recovering from a failure state) nói một lần nâng hỏng mà không tự lùi, như mất điện đột ngột, được sửa bằng cách chạy lại lệnh: nó idempotent (chạy lại được), và trong demo của bài 3.2 ba thành phần đã ở 1.37.4 được bỏ qua và các pha còn lại hoàn tất. Nếu vẫn kẹt ở trạng thái xấu, apply --force mà không đổi phiên bản cụm đang chạy là lối thoát theo tài liệu. Trong lúc nâng, kubeadm lưu bản sao ở /etc/kubernetes/tmp (kubeadm-backup-manifests-... và kubeadm-backup-etcd-...); chỉ chép tay manifest về khi việc tự lùi cũng hỏng, và xem bản sao etcd là biện pháp cuối. A hấp dẫn nhất: nghe cẩn thận, nhưng khôi phục dữ liệu etcd bỏ mọi thao tác ghi kể từ lúc sao, mà chỉ thiếu một pha. B phá trạng thái cụm của node vì cùng khoảng thiếu nhỏ đó. D sai: kubelet khởi động lại static pod, còn việc tải cấu hình và áp addon do tiến trình kubeadm làm, mà nó không còn nữa. Đường lùi thật của bạn là snapshot etcd lưu ngoài node trước hop. Xem bài 3.2, mục 9."
          },
          {
            "question": "You run kubectl drain w1 --ignore-daemonsets. It refuses and lists a pod using emptyDir and a pod with no controller. What is the state of w1, and what is the right next step?|||Bạn chạy kubectl drain w1 --ignore-daemonsets. Nó từ chối và liệt kê một pod dùng emptyDir và một pod không có controller. Trạng thái của w1 lúc này là gì, và bước tiếp theo đúng là gì?",
            "options": [
              "Nothing was evicted but w1 is already cordoned; decide pod by pod before adding the two missing flags|||Chưa pod nào bị đuổi nhưng w1 đã cordon; quyết từng pod trước khi thêm hai cờ còn thiếu",
              "Nothing happened and w1 is still schedulable, so you can simply retry later|||Chưa có gì xảy ra và w1 vẫn nhận pod mới, nên chỉ việc thử lại sau",
              "The Deployment pods have already moved away and only the two refused pods remain on w1; delete those by hand|||Các pod của Deployment đã chuyển đi và chỉ còn hai pod bị từ chối ở lại w1; xoá tay hai pod đó",
              "Add --disable-eviction: it makes drain accept every kind of pod safely|||Thêm --disable-eviction: nó làm drain chấp nhận mọi loại pod một cách an toàn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. drain cordons first, then checks every pod before evicting any; a refusal means nothing was evicted, but the node stays cordoned until you uncordon it. The emptyDir flag trades temporary data for progress; --force on a pod without a controller means nobody recreates it. B is the tempting one: the cordon already happened. C is wrong because the check runs before any eviction. D is wrong: --disable-eviction deletes pods and bypasses PodDisruptionBudgets; it is not a safe flag and does not address either refusal. See lesson 3.3.|||VI: A đúng. drain cordon trước, rồi kiểm mọi pod trước khi đuổi bất kỳ pod nào; bị từ chối nghĩa là chưa pod nào bị đuổi, nhưng node vẫn đang cordon cho tới khi bạn uncordon. Cờ emptyDir đổi dữ liệu tạm lấy tiến độ; --force với pod không controller nghĩa là không ai tạo lại nó. B hấp dẫn nhất: cordon đã xảy ra rồi. C sai vì bước kiểm chạy trước mọi lần đuổi. D sai: --disable-eviction xoá pod và bỏ qua PodDisruptionBudget; nó không an toàn và cũng không giải quyết lý do nào trong hai lý do từ chối. Xem bài 3.3."
          },
          {
            "question": "A drain waits forever on the api pods. kubectl get pdb shows a PodDisruptionBudget on a Deployment with 3 healthy replicas and minAvailable: 3. What is the cause and the proper fix?|||Một lần drain chờ mãi ở các pod api. kubectl get pdb cho thấy một PodDisruptionBudget trên Deployment có 3 bản đang khoẻ và minAvailable: 3. Nguyên nhân và cách sửa đúng là gì?",
            "options": [
              "The pods are only slow to stop; wait out the default grace period and drain will continue|||Pod chỉ tắt chậm; đợi hết thời gian ân hạn mặc định là drain sẽ tiếp tục",
              "Add --force: it overrides a PodDisruptionBudget the same way it overrides a pod that has no controller|||Thêm --force: nó vượt qua PodDisruptionBudget giống hệt cách nó vượt qua một pod không có controller",
              "Delete the PodDisruptionBudget so the night can go on, and tell the team afterwards|||Xoá PodDisruptionBudget cho đêm nay làm tiếp được, rồi báo đội sau",
              "No disruption is allowed (3 − 3 = 0); agree a lower minimum with the app owner, or add a replica|||Không còn lượt gián đoạn nào (3 − 3 = 0); nhờ chủ ứng dụng hạ mức tối thiểu, hoặc thêm một bản"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. disruptionsAllowed = currentHealthy − desiredHealthy, so 3 − 3 = 0: the eviction API refuses (HTTP 429) and drain keeps retrying. The budget belongs to the application owner, so the fix is to agree a looser value, or to have more replicas than the minimum, not to bypass it. C is the tempting one: removing the budget removes the protection for everyone. B is wrong: --force concerns pods without a controller, not budgets. A is wrong: this is not a slow shutdown; the eviction is refused before any pod is touched. See lesson 3.3.|||VI: D đúng. disruptionsAllowed = currentHealthy − desiredHealthy, tức 3 − 3 = 0: API đuổi pod từ chối (HTTP 429) và drain cứ thử lại. Ngân sách thuộc về chủ ứng dụng, nên cách sửa là thoả thuận giá trị rộng hơn, hoặc có nhiều bản hơn mức tối thiểu, chứ không phải lách nó. C hấp dẫn nhất: xoá ngân sách là bỏ bảo vệ của mọi người. B sai: --force dành cho pod không controller, không phải ngân sách. A sai: đây không phải tắt chậm; việc đuổi bị từ chối trước khi đụng tới pod nào. Xem bài 3.3."
          },
          {
            "question": "You must replace control-plane node cp3 (stacked etcd, three members) with a fresh machine. Which order keeps the cluster able to lose a member throughout?|||Bạn phải thay node control plane cp3 (etcd chung node, ba thành viên) bằng một máy mới. Thứ tự nào giữ cụm luôn chịu được mất một thành viên?",
            "options": [
              "Remove cp3 first, then add the new machine, so the cluster never holds more members than it needs|||Gỡ cp3 trước, rồi thêm máy mới, để cụm không bao giờ có nhiều thành viên hơn mức cần",
              "Join the new control plane first, wait until it is Ready and etcd is healthy, then drain and remove cp3|||Join control plane mới trước, đợi nó Ready và etcd khoẻ, rồi mới drain và gỡ cp3",
              "Run kubeadm reset on cp3 first and delete the Node afterwards; the new machine can join at any time|||Chạy kubeadm reset trên cp3 trước và xoá Node sau; máy mới join lúc nào cũng được",
              "Delete the Node object of cp3 while its kubelet still runs, so the cluster notices at once|||Xoá đối tượng Node của cp3 khi kubelet của nó còn chạy, để cụm nhận ra ngay"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Add first, remove after, so capacity and fault tolerance never drop. Adding gives four members (majority 3, tolerates losing one); only then does the old member leave, returning to three. Removing first leaves two members: the majority is 2 of 2, so losing either stops all writes while the new machine is still joining. A is the tempting one because it sounds tidy, but it opens exactly that window. D is wrong: a kubelet that is still running can register the Node again, so reset the machine before deleting the Node. C leaves the window open for the same reason as A. See lesson 3.4.|||VI: B đúng. Thêm trước, gỡ sau, để sức chứa và khả năng chịu lỗi không bao giờ tụt. Thêm vào cho bốn thành viên (đa số là 3, chịu mất một); chỉ sau đó thành viên cũ mới rời, quay về ba. Gỡ trước còn hai thành viên: đa số là 2 trên 2, mất máy nào cũng dừng mọi thao tác ghi trong lúc máy mới còn đang join. A hấp dẫn nhất vì nghe gọn gàng, nhưng nó mở đúng khoảng hở đó. D sai: kubelet còn chạy có thể đăng ký lại Node, nên reset máy rồi mới xoá Node. C để hở cùng khoảng hở như A. Xem bài 3.4."
          }
        ]
      },
    },
  ],
};
