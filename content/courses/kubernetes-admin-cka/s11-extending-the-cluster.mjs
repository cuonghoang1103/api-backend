/**
 * kubernetes-admin-cka — Chapter 11 — Extending the cluster / Chương 11 — Mở rộng cụm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T19:00. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Extending the cluster|||Chương 11 — Mở rộng cụm",
  description: "Add-on, CRD và cổng kiểm soát mọi đối tượng đi vào.",
  lessons: [
    {
      title: "11.1 — Installing cluster add-ons with Helm and Kustomize: what an admin owns|||11.1 — Cài add-on cụm bằng Helm và Kustomize: phần nào quản trị viên chịu trách nhiệm",
      slug: "cka-11-1-addon-helm-kustomize",
      type: "LESSON",
      isFreePreview: true,
      description: "Add-on là phần cụm kubeadm KHÔNG cài hộ: ai lo cái nào, Helm và Kustomize khác nhau ở đâu, ghim phiên bản chart/ảnh, CRD trong crds/ mà Helm không nâng cấp (và CRD trong templates/ có thể bị xoá khi gỡ), và nâng add-on cùng nhịp với cụm — kèm demo chạy thật, mô phỏng, bước thực hành và tác vụ kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Extending the cluster</span>
<h2>Add-ons are the part of the cluster kubeadm does not install for you — pin, patch and upgrade them as part of the cluster</h2>
<p class="lead"><code>kubeadm init</code> gives you a working control plane, but no pod network, no <code>kubectl top</code>, no front door, and no self-renewing certificates for applications. Those are <strong>add-ons</strong> — and from the moment you install them, <em>you</em> own them. This lesson teaches three things: telling which add-on is owned by whom, using Helm and Kustomize to install with control (pinned versions, CRDs handled, configuration in Git), and upgrading add-ons in step with the cluster so the next cluster upgrade does not break.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-11-1-addon-helm-kustomize/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-11-1-addon-helm-kustomize/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes deeper</h3>
<div class="callout ok"><p>Helm (the package manager for Kubernetes) and Kustomize (a tool that merges and patches YAML) will be taught in full in the <a href="/courses/kubernetes">Kubernetes</a> course: <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">7.1 — Helm charts</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4 — Kustomize for multiple environments</a> (both still being written, so they cannot count as "already learned"). That is why this lesson teaches the minimum needed to use them: in sections 3 and 4 you go from a tiny example to commands that really ran. Two lessons in this course already used the tools and promised to explain them here: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> (installing a controller with Helm) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> (base + overlay with Kustomize for two teams).</p></div>
<p>The application course teaches you to <em>use</em> charts and overlays to deploy applications. This lesson stands on the other side: you administer the cluster, and charts are <strong>part of the infrastructure</strong>. The question changes from "how do I deploy fast" to four others: who owns this? which version is running? which Kubernetes versions does it fit? and when the cluster is upgraded, will it survive?</p>
<p><strong>Analogy.</strong> The cluster is a building. <code>kubeadm</code> hands over the shell: the frame, the reception desk (kube-apiserver), the safe (etcd). Elevators, cameras, water filters and the main electrical panel do not come with it — building management buys and installs them. Each device has its own maker, its own version, its own maintenance schedule, and only works with certain generations of the building. Add-ons are those devices. If nobody labels "whose elevator is this, when was it last checked", then at the next renovation you will find the elevator does not work with the new frame.</p>

<h3>2. Who owns what: the responsibility map</h3>
<p>According to the kubeadm documentation, <code>kubeadm init</code> installs two add-ons by itself: <strong>CoreDNS</strong> (the internal phone book, see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>) and <strong>kube-proxy</strong> (the one that sets up the rules forwarding packets to Services, see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>); and <code>kubeadm upgrade apply</code> upgrades them together with the control plane. The <strong>pod network (CNI)</strong> is <em>not</em> installed by kubeadm — you choose and install it (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). Everything you add from there on is yours.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Team applications</span><span class="lz-v">LabFlow's Deployments, Services, Ingresses. The application team owns them; you only set quotas and network rules.</span></div>
<div class="lz-layer"><span class="lz-k">Add-ons you install</span><span class="lz-v">CNI, metrics-server, ingress/Gateway controller, cert-manager, CSI driver, monitoring. <strong>The administrator owns them</strong>: choosing, pinning versions, patching vulnerabilities, upgrading with the cluster.</span></div>
<div class="lz-layer"><span class="lz-k">Add-ons kubeadm handles</span><span class="lz-v">CoreDNS and kube-proxy: they follow <code>kubeadm upgrade apply</code>. Your job is to verify after an upgrade, not to install new versions by hand.</span></div>
<div class="lz-layer"><span class="lz-k">Control plane</span><span class="lz-v">kube-apiserver, etcd, scheduler, controller-manager running as static pods (lessons 1.5, 2.4).</span></div>
<div class="lz-layer"><span class="lz-k">Nodes and operating system</span><span class="lz-v">kubelet, containerd, the Linux kernel — yours, upgraded through the OS packages.</span></div>
</div>
<p>On <strong>managed</strong> clusters (EKS, GKE, AKS) the boundary moves up: the provider owns the control plane and often has its own mechanism for installing some key add-ons, but <em>choosing versions, tracking compatibility when upgrading the cluster, and every add-on you add yourself</em> remain the team's job. Provider details: wait for the aws-devops-pro course (EKS, still being written) — here you only need the question to ask: "is this the provider's or ours?".</p>
<table><thead><tr><th>Add-on</th><th>What it does (one sentence)</th><th>Who owns the lifecycle</th><th>Deeper in</th></tr></thead><tbody>
<tr><td>CoreDNS</td><td>Phone book for Service names</td><td>kubeadm (follows the upgrade)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>kube-proxy</td><td>Packet-forwarding rules for Services</td><td>kubeadm</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a></td></tr>
<tr><td>CNI (Calico, Cilium…)</td><td>The pipes between pods</td><td><strong>You</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a></td></tr>
<tr><td>metrics-server</td><td>Gives <code>kubectl top</code> and HPA their numbers</td><td><strong>You</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a></td></tr>
<tr><td>Ingress / Gateway controller</td><td>Front door for HTTP(S)</td><td><strong>You</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td>cert-manager</td><td>Requests and renews certificates for applications</td><td><strong>You</strong></td><td>section 5 of this lesson</td></tr>
<tr><td>CSI driver</td><td>Dynamic disk provisioning</td><td><strong>You</strong> (or the provider)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Do not mix up:</strong> cert-manager issues certificates for <em>applications running in the cluster</em> (a website's HTTPS). It does <strong>not</strong> renew the control plane's own certificates (apiserver, etcd, kubelet…) — that is <code>kubeadm certs</code> and <code>kubeadm upgrade</code>, covered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</p></div>

<h3>3. Kustomize: patch an existing manifest without editing the original</h3>
<p>Many add-ons ship as <strong>one long YAML file</strong> (for example metrics-server publishes <code>components.yaml</code>, and its README gives <code>kubectl apply -f</code> on that file as the install command). You need to change one or two lines for your cluster. If you edit the downloaded file directly, the next download wipes your changes and you never knew what you had changed. <strong>Kustomize</strong> solves it with one file called <code>kustomization.yaml</code> placed next to the original manifests. The smallest example (an illustration, not a file of this lesson) — an original <code>deployment.yaml</code> holding a Deployment named <code>web</code>, and one patch that sets the replica count to 3:</p>
<pre><code class="language-yaml">resources:
- deployment.yaml
patches:
- target:
    kind: Deployment
    name: web
  patch: |-
    - op: replace
      path: /spec/replicas
      value: 3</code></pre>
<p>Read it line by line: <code>resources:</code> lists the original YAML files to pull in; <code>patches:</code> lists the patches; <code>target:</code> selects which object is patched (kind + name); <code>patch:</code> is the patch itself. There are two ways to write the patch body and you will meet both: <strong>JSON6902</strong> = a list of operations <code>op</code> / <code>path</code> / <code>value</code> ("replace the value at this path", as above); <strong>strategic merge</strong> = a YAML fragment carrying the same <code>apiVersion</code>, <code>kind</code> and <code>name</code> as the original object, with only the part you want to change — Kustomize merges it in:</p>
<pre><code class="language-yaml">patches:
- patch: |-
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: web
    spec:
      replicas: 3</code></pre>
<p>Three concepts come out of that example:</p>
<div class="kv-grid">
<div class="kv"><span class="k">base</span><span class="v">A directory holding the original manifests untouched, plus a <code>kustomization.yaml</code> listing them.</span></div>
<div class="kv"><span class="k">overlay</span><span class="v">Another directory that points at the base and declares only what DIFFERS: an image tag, a replica count, one extra flag.</span></div>
<div class="kv"><span class="k">patch</span><span class="v">A description of a change — JSON6902 style (add/replace at a path) or strategic merge (a snippet of YAML merged in).</span></div>
</div>
<p>The real files are in the lesson; <code>kubectl kustomize</code> only <em>prints</em> the merged result and needs no cluster, so you can run it on your machine right now. The base here is a <strong>trimmed, hand-written</strong> manifest shaped like an add-on (it is not metrics-server's real <code>components.yaml</code> — the authoring machine cannot download it).</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
- service.yaml</code></pre>
<p>The <code>lab</code> overlay adds the flag <code>--kubelet-insecure-tls</code> (lesson 10.5 explained why a kubeadm lab needs it; the metrics-server README describes the flag as "for testing purposes only") and attaches a management label. The <code>prod</code> overlay pins the image with the <code>images:</code> transformer and sets 2 replicas:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
labels:
- pairs:
    labflow.cuongthai.com/managed-by: kustomize
patches:
- target:
    kind: Deployment
    name: metrics-server
  patch: |-
    - op: add
      path: /spec/template/spec/containers/0/args/-
      value: --kubelet-insecure-tls</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
labels:
- pairs:
    labflow.cuongthai.com/managed-by: kustomize
images:
- name: registry.k8s.io/metrics-server/metrics-server
  newTag: v0.7.2
patches:
- target:
    kind: Deployment
    name: metrics-server
  patch: |-
    - op: replace
      path: /spec/replicas
      value: 2</code></pre>
<p>Real <code>kubectl kustomize</code> (client v1.34.1) on three directories, then read with js-yaml:</p>
<div class="out">$ kubectl kustomize kustomize/base
  Service/metrics-server  nhãn={}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server"}
    replicas=(không ghi → mặc định 1)  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s
    selector={"k8s-app":"metrics-server"}
$ kubectl kustomize kustomize/overlays/lab
  Service/metrics-server  nhãn={"labflow.cuongthai.com/managed-by":"kustomize"}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server","labflow.cuongthai.com/managed-by":"kustomize"}
    replicas=(không ghi → mặc định 1)  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s --kubelet-insecure-tls
    selector={"k8s-app":"metrics-server"}
$ kubectl kustomize kustomize/overlays/prod
  Service/metrics-server  nhãn={"labflow.cuongthai.com/managed-by":"kustomize"}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server","labflow.cuongthai.com/managed-by":"kustomize"}
    replicas=2  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s
    selector={"k8s-app":"metrics-server"}

$ kubectl kustomize kustomize/overlays/sai   (patch trỏ tên gõ sai: metrics-servr)
  mã thoát=0  (stderr: trống)
  Deployment/metrics-server replicas=(không ghi → mặc định 1)  ← patch muốn đặt 2 nhưng KHÔNG được áp, và không ai báo lỗi</div>
<p>Three things to read from the output. One: the base did not change a single character — every difference lives in an overlay, so reading the overlay's <code>git diff</code> tells you where this cluster differs from upstream. Two: the <code>managed-by</code> label is attached only to <code>metadata.labels</code>; the <code>selector</code> is still <code>k8s-app: metrics-server</code> (the <code>labels:</code> transformer does not touch selectors by default — good, because a Deployment's selector cannot be changed after creation). Three: the last lines are the trap.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a patch pointing at the wrong name makes Kustomize silent, exit code 0.</strong> The <code>sai</code> ("wrong") overlay says <code>metrics-servr</code> (one letter missing) — the result above shows no error, no warning, and <code>replicas</code> is still the default. You think you set 2 replicas but the cluster runs 1. How to avoid it: after every overlay change, <em>read the rendered output</em> (<code>kubectl kustomize … | grep replicas</code>) instead of trusting a command that reported no error; put a "render, then check the field you meant to change" step in CI. (This is behaviour measured on the authoring machine's kubectl v1.34.1, Kustomize v5.7.1.)</p></div>
<div class="note-ct">cuongthai.com has a similar idea: the per-machine differences (such as secrets) live in the <code>.env</code> file on the VPS, separate from the code. An overlay does the same job for Kubernetes — but the difference is that the variation is <em>structured YAML</em> you can render, look at and check by machine, not KEY=value lines.</div>

<h3>4. Helm on the admin side: releases, values, umbrella charts, and CRDs</h3>
<p><strong>Helm</strong> packages a group of manifests into a <strong>chart</strong> with parameters. Each installation is a <strong>release</strong> (a named install) and Helm remembers the history of <strong>revisions</strong> so you can roll back. Parameters live in <code>values.yaml</code>; you override with <code>-f file.yaml</code> or <code>--set key=value</code>. How does it differ from Kustomize?</p>
<table><thead><tr><th></th><th>Helm</th><th>Kustomize</th></tr></thead><tbody>
<tr><td>How you change things</td><td>Templates + values: the chart author decides what can change</td><td>Patch any field of existing YAML</td></tr>
<tr><td>State</td><td>Yes: the release and revision history are stored in the cluster</td><td>No: it only prints YAML, <code>kubectl apply</code> does the rest</td></tr>
<tr><td>Rollback</td><td><code>helm rollback</code></td><td>Go back to the Git commit and apply again</td></tr>
<tr><td>Fits</td><td>Large add-ons with an official chart, many parameters, dependencies</td><td>An existing manifest needing a few lines patched; your own configuration</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Helm</span><span class="lz-t">chart + values → manifests</span><span class="lz-d">Templates merged with values, then sent to the cluster; the cluster stores the release.</span></div>
  <div class="lz-step"><span class="lz-k">Kustomize</span><span class="lz-t">base + overlay → manifests</span><span class="lz-d">No templates: the same original YAML plus patch layers.</span></div>
  <div class="lz-step"><span class="lz-k">Both</span><span class="lz-t">end up as plain YAML</span><span class="lz-d">You can always print the YAML (<code>helm template</code>, <code>kubectl kustomize</code>) and read it before applying.</span></div>
  <div class="lz-step"><span class="lz-k">Combined</span><span class="lz-t">Helm renders → Kustomize patches</span><span class="lz-d">When a chart lacks a parameter you need; <code>kubectl kustomize --enable-helm</code> has a flag for this (checked to exist in the help output).</span></div>
</div>
<p>An <strong>umbrella chart</strong> is your own chart that declares other charts as <em>dependencies</em> and pins each one's version. The lesson uses an umbrella chart <code>labflow-platform</code> depending on a mock chart <code>mini-metrics</code> (hand-written, <strong>not the real metrics-server chart</strong>) taken from <code>file://</code> so it runs offline:</p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-platform
description: Chart bao (umbrella) của cụm LabFlow — gom các add-on, ghim phiên bản từng cái
type: application
version: 0.1.0
dependencies:
- name: mini-metrics
  version: 1.2.0
  repository: file://../vendor/mini-metrics</code></pre>
<pre><code class="language-yaml">mini-metrics:
  replicas: 2
  args:
  - --kubelet-insecure-tls</code></pre>
<p>Note that the umbrella's <code>values.yaml</code> overrides the dependency's values by putting them under a key <em>matching the subchart's name</em> (<code>mini-metrics:</code>). Real run:</p>
<div class="out">$ helm dependency update labflow-platform
Saving 1 charts
Deleting outdated charts

$ ls labflow-platform/charts
mini-metrics-1.2.0.tgz

$ cat labflow-platform/Chart.lock   (bỏ dòng generated và digest vì đổi mỗi lần)
dependencies:
- name: mini-metrics
  repository: file://../vendor/mini-metrics
  version: 1.2.0

$ helm lint labflow-platform
==&gt; Linting labflow-platform
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

$ helm template r labflow-platform -n kube-system
  ConfigMap/r-addon-inventory
  Deployment/r-mini-metrics  replicas=2 args=["--kubelet-insecure-tls"]

$ helm template r labflow-platform -n kube-system --include-crds
  CustomResourceDefinition/widgets.demo.labflow.cuongthai.com
  ConfigMap/r-addon-inventory
  Deployment/r-mini-metrics

$ helm template r labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo
  Deployment/r-mini-metrics  replicas=3 image=registry.k8s.io/metrics-server/metrics-server:v0.0.1-demo</div>
<p>Read three places carefully. (a) <code>Chart.lock</code> records the resolved subchart version together with a <em>digest</em> (fingerprint) — <code>helm dependency build</code> rebuilds exactly from the lock file, while <code>helm dependency update</code> re-resolves the constraints and writes a new lock file; commit <code>Chart.lock</code> to Git. (b) The first <code>helm template</code> has <strong>no CRD</strong>; only with <code>--include-crds</code> does a <code>CustomResourceDefinition</code> appear. So what you look at with a default <code>helm template</code> is not everything <code>helm install</code> will create. (c) <code>--set</code> beats values in files.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a CRD in <code>crds/</code> is installed once by Helm: never upgraded, never deleted. A CRD in <code>templates/</code> is different.</strong> Helm's official best-practices page (read 11 December 2026) says: "There is no support at this time for upgrading or deleting CRDs using Helm" — that sentence is about CRDs placed in the chart's <code>crds/</code> directory. A CRD (custom resource definition — adds a new kind of object to the API, see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a>) there is installed only at <code>helm install</code>; if the CRD already exists, it is skipped with a warning. Consequence: you upgrade the chart to a new version, the new controller runs, but the CRD is still the old one — the new controller wants a field the API does not have yet. How to avoid it: treat "upgrade the CRDs" as a <em>separate</em> step in your upgrade procedure (many charts offer a way to install CRDs another way; read that add-on's own docs), and never delete a CRD to "reinstall cleanly" while objects still use it (covered in 11.2).</p><p>The opposite direction is a trap too: a chart that puts its CRDs in <code>templates/</code> (cert-manager with <code>crds.enabled=true</code> is one example) makes Helm treat the CRDs like any other resource — <code>helm upgrade</code> <em>does</em> upgrade them, and <code>helm uninstall</code> <em>can delete the CRDs together with every existing Certificate and Issuer</em>, unless the CRDs carry a keep policy (cert-manager has a <code>crds.keep</code> value for this; read <code>helm show values</code> of the exact version you pin to learn the default). An administrator must check this <em>before</em> removing an add-on.</p></div>
<table><thead><tr><th>CRD lives in</th><th><code>helm install</code></th><th><code>helm upgrade</code></th><th><code>helm uninstall</code></th></tr></thead><tbody>
<tr><td><code>crds/</code></td><td>Installed</td><td>Not touched (skipped)</td><td>Not deleted</td></tr>
<tr><td><code>templates/</code></td><td>Installed (like any resource)</td><td>Upgraded like any resource</td><td>Deleted, taking every object of that CRD with it — unless a keep policy exists (such as <code>crds.keep</code>)</td></tr>
</tbody></table>
<p>A quick check of where a chart puts its CRDs: <code>helm show crds &lt;chart&gt;</code> prints only the CRDs in <code>crds/</code>; CRDs in <code>templates/</code> must be rendered (<code>helm template … | grep -c CustomResourceDefinition</code>) — the same reason the umbrella chart's default <code>helm template</code> above "showed no CRD".</p>
<p>Commands for your cluster — the three Helm commands you will type most on the admin side. The version number below is the one on the cert-manager install page when read on 11 December 2026; open the page for the current one:</p>
<pre><code class="language-bash">helm install cert-manager oci://quay.io/jetstack/charts/cert-manager --version v1.21.3 --namespace cert-manager --create-namespace --set crds.enabled=true
helm list -A
helm get values cert-manager -n cert-manager -o yaml
helm history cert-manager -n cert-manager</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>helm install</code> prints the release information with STATUS <code>deployed</code> and REVISION 1; <code>helm list -A</code> has one <code>cert-manager</code> row in the <code>cert-manager</code> namespace; <code>helm get values</code> prints exactly the values you passed with <code>--set</code> (here <code>crds.enabled: true</code>); <code>helm history</code> has one row, revision 1. <strong>Done when:</strong> the pods in the <code>cert-manager</code> namespace are Running and fully READY.</p></div>
<p><strong>The more common route in practice and in exams: a chart from a repo.</strong> The <code>helm install oci://…</code> line above pulls the chart from an OCI registry; but many tasks and docs use a <em>repo</em> (a web address holding a chart catalogue). The full flow for one add-on, from finding a version to removing it (<code>&lt;ver&gt;</code> is the version you picked after reading the compatibility table):</p>
<pre><code class="language-bash">helm repo add jetstack https://charts.jetstack.io
helm repo update
helm search repo jetstack/cert-manager --versions | head
helm show values jetstack/cert-manager --version &lt;ver&gt;
helm show crds jetstack/cert-manager --version &lt;ver&gt;
helm pull jetstack/cert-manager --version &lt;ver&gt; --untar
helm install cert-manager jetstack/cert-manager --version &lt;ver&gt; -n cert-manager --create-namespace --set crds.enabled=true --dry-run
helm install cert-manager jetstack/cert-manager --version &lt;ver&gt; -n cert-manager --create-namespace --set crds.enabled=true
helm status cert-manager -n cert-manager
helm get manifest cert-manager -n cert-manager | grep -c CustomResourceDefinition
helm uninstall cert-manager -n cert-manager</code></pre>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">repo add → update → search</span><span class="lz-d">Add the repo, refresh the catalogue, list the available versions (<code>--versions</code>, short form <code>-l</code>). Choose by the compatibility table; do not just take the newest.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">show values / show crds / pull</span><span class="lz-d">Read the default parameters and CRDs of <em>exactly that version</em>; <code>pull --untar</code> downloads the chart into a directory so you can read <code>templates/</code> or vendor it into Git.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">install --dry-run → install</span><span class="lz-d"><code>--dry-run</code> prints what would be created without creating anything; run for real once you have read it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">status / get manifest</span><span class="lz-d">See the release status and the real YAML that was applied (including CRDs placed in <code>templates/</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">uninstall — after checking the CRDs</span><span class="lz-d">Remove the release; first read the CRD trap above to know whether CRDs and objects go with it.</span></div>
</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and cannot download the repo) — on your machine you should see:</strong> <code>repo add</code> prints a line saying the <code>jetstack</code> repo was added; <code>repo update</code> ends with an update-complete message; <code>search repo … --versions</code> lists many versions (newest on top); <code>show values</code> prints the commented default <code>values.yaml</code>, containing a <code>crds</code> key; <code>show crds</code> may print nothing if the chart puts CRDs in <code>templates/</code>; <code>pull --untar</code> creates a <code>cert-manager/</code> directory with <code>Chart.yaml</code>, <code>values.yaml</code>, <code>templates/</code>; <code>install --dry-run</code> prints manifests while <code>helm list -A</code> stays empty; after the real <code>install</code>, <code>status</code> says <code>deployed</code> and <code>get manifest | grep -c …</code> gives the number of CRDs applied; <code>uninstall</code> prints a line saying the release was uninstalled. <strong>Done when:</strong> after <code>uninstall</code> you run <code>kubectl get crd | grep cert-manager</code> and can explain why the CRDs stayed or vanished (see <code>crds.keep</code>).</p></div>
<div class="callout danger"><p><strong>Do not run <code>helm uninstall</code> on someone else's cluster before checking the CRDs:</strong> with a chart that puts CRDs in <code>templates/</code> and has no keep policy, it can delete the CRDs and every running Certificate with them.</p></div>

<h3>5. Three typical add-ons, through an administrator's eyes</h3>
<h4>5.1 metrics-server — numbers for kubectl top and HPA</h4>
<p>The mechanism was explained in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>. What belongs to this lesson is the <strong>compatibility table</strong>: the metrics-server README (read 11 December 2026) says 0.9.x fits Kubernetes 1.34+, 0.8.x fits 1.31+, 0.7.x fits 1.27+, 0.6.x fits 1.25+. Note the "+": the table gives the <em>minimum</em> Kubernetes version, not a maximum. The official install command in the README is <code>kubectl apply -f</code> on <code>releases/latest/download/components.yaml</code> — the word <code>latest</code> in the URL means today and tomorrow you may apply two different things (section 6 continues). The right way for an administrator: download <code>components.yaml</code> of <em>one specific tag</em> into the base directory in Git, and patch it with an overlay as in section 3.</p>
<pre><code class="language-bash">kubectl kustomize overlays/lab | grep -n kubelet-insecure-tls
kubectl diff -k overlays/lab
kubectl apply -k overlays/lab
kubectl -n kube-system rollout status deployment/metrics-server
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first command prints exactly one line containing <code>--kubelet-insecure-tls</code>; <code>kubectl diff -k</code> prints the differences between Git and the cluster (on an empty cluster that is every object to be created; it exits with code 1 when there ARE differences — that is normal); <code>rollout status</code> ends with a message that the deployment rolled out successfully; <code>kubectl top nodes</code> prints one row per node with CPU and MEMORY columns (the numbers may take about a minute to appear at first). <strong>Done when:</strong> <code>kubectl top nodes</code> prints numbers for all 3 nodes.</p></div>

<h4>5.2 Ingress / Gateway controller</h4>
<p>The whole sequence of choosing a controller, pinning versions, installing with Helm, checking the GatewayClass and operating it is in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> — not repeated. This lesson's part is the lifecycle: lesson 6.5 tells how the project announced that Ingress NGINX would stop being maintained after March 2026. That is a general lesson: <em>an add-on has its own lifecycle, and it can end without anything changing in your cluster</em>. The inventory (section 6) needs a column "still maintained?".</p>

<h4>5.3 cert-manager — certificates for applications, self-renewing</h4>
<p>cert-manager is an add-on that itself <em>adds new objects to the API</em> (CRDs): <code>ClusterIssuer</code> (where certificates are requested from) and <code>Certificate</code> (the request: which domain, how long it lives, which Secret to store it in). The official install page (read 11 December 2026) uses <code>--set crds.enabled=true</code> so Helm installs the CRDs along; it also notes that versions before v1.15.0 did not keep the CRDs on uninstall (later versions have a <code>crds.keep</code> value that decides keep or delete — see the trap in section 4). The point for an administrator: <strong>an add-on's configuration keys can be renamed between versions</strong> — always read <code>helm show values</code> for the exact version you pin, never copy a command from an old blog post.</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: labflow-selfsigned
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-web
  namespace: labflow
spec:
  secretName: labflow-web-tls
  dnsNames:
  - labflow.example.test
  duration: 2160h
  renewBefore: 360h
  issuerRef:
    name: labflow-selfsigned
    kind: ClusterIssuer</code></pre>
<p>The cert-manager documentation gives the default of <code>spec.duration</code> as 90 days; when <code>renewBefore</code> is not set, the certificate is renewed when it is 2/3 of the way through its lifetime. The lesson sets both explicitly (<code>2160h</code> and <code>360h</code>) so the reader sees them. The small simulation below uses real <code>openssl</code> to create a 90-day certificate, then computes the renewal moment from the meaning of the <code>renewBefore</code> field (expiry minus that span):</p>
<div class="out">đọc được: ClusterIssuer/labflow-selfsigned
đọc được: Certificate/labflow-web
duration=2160h (90 ngày)  renewBefore=360h (15 ngày)  hợp lệ vì duration &gt; renewBefore: true
subject=CN=labflow.example.test
notBefore=Dec 10 17:52:01 2026 GMT
notAfter=Mar 10 17:52:01 2027 GMT
    DNS:labflow.example.test
tổng đời chứng chỉ: 90 ngày
cert-manager sẽ cố gia hạn từ ngày thứ 75 (còn 15 ngày trước khi hết hạn)
khoảng đệm: nếu lần gia hạn tự động lỗi, bạn còn 15 ngày để phát hiện và sửa trước khi chứng chỉ hết hạn</div>
<p>Two points. A certificate lives only 90 days, so if cert-manager breaks you have <em>days</em>, not <em>years</em>, to notice — worse than kubeadm's certificates (1 year), so you need an expiry alert — the same "warn 30 days ahead" principle as lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>; how to build alerts is in the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course. And cert-manager runs a <em>webhook</em> (a call-back gate: the apiserver asks it before accepting a <code>Certificate</code>) — a dead webhook can block object creation; the mechanism and prevention are in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl apply -f cert-manager.yaml
kubectl get certificate -n labflow
kubectl describe certificate labflow-web -n labflow
kubectl get secret labflow-web-tls -n labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> after <code>apply</code>, two <code>created</code> lines (the ClusterIssuer and the Certificate); <code>get certificate</code> has a <code>labflow-web</code> row whose READY column becomes <code>True</code> after a few seconds (if apply reports a webhook call error, wait for the cert-manager pods to be ready and run it again); <code>describe</code> has an Events section recording that the certificate was issued; the Secret <code>labflow-web-tls</code> exists. <strong>Done when:</strong> READY = True and the Secret is present.</p></div>

<h3>6. Pinning versions: what to pin, and where</h3>
<p>To "pin" is to write the version down hard so two installs a month apart give the <em>same</em> result. The word <code>latest</code>, or a range like <code>~1.3</code>, does the opposite: it lets the outside world change your cluster without review. There are at least four layers to pin:</p>
<table><thead><tr><th>Layer</th><th>Pin with</th><th>If not pinned</th></tr></thead><tbody>
<tr><td>Chart</td><td><code>helm … --version 1.2.3</code>; in an umbrella chart: a fixed <code>version:</code> + <code>Chart.lock</code></td><td>Today's install and next month's install are two different charts</td></tr>
<tr><td>Container image</td><td>A specific tag (or digest) in values/overlay (Kustomize <code>images:</code>)</td><td>A restarted pod pulls a different image; the incident cannot be reproduced</td></tr>
<tr><td>CRDs</td><td>CRD files kept in Git, applied separately, with their own upgrade step</td><td>New controller and old CRD drift apart (the trap in section 4)</td></tr>
<tr><td>Downloaded manifest</td><td>A URL containing a specific tag, or a file vendored into Git — never <code>latest</code></td><td>What you apply is whatever someone is publishing today</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>The attacker's corner — pulling straight from the Internet into the cluster.</strong> One <code>kubectl apply -f https://…/latest/…</code> means anyone who controls that URL (or the project's publishing account) can put arbitrary YAML — including a <code>cluster-admin</code> ClusterRole — into your cluster on the next run. Add-ons also run with high privileges (a controller that reads every Secret, a CNI that edits a node's network rules). Defence: pin versions, <em>vendor</em> (copy) the manifest/chart into Git, read the diff when a version changes the way you read code, and use the inventory to know which cluster runs what when a vulnerability notice arrives. Lesson 6.5 tells a named example (CVE-2025-1974 of ingress-nginx); the common point is: if you do not know which version you run, you cannot patch.</p></div>
<p>The inventory is a YAML file in Git, next to the kubeadm configuration. Below is the LabFlow cluster's file — <strong>the version numbers and compatibility ranges are all invented for illustration</strong>, not those of real products (real numbers must come from each add-on's own compatibility table):</p>
<pre><code class="language-yaml"># SỔ KIỂM KÊ ADD-ON của cụm LabFlow (nằm trong Git cùng cấu hình kubeadm).
# ⚠ Mọi số phiên bản và khoảng tương thích dưới đây là SỐ TỰ ĐẶT để minh hoạ — không phải số của sản phẩm thật.
# Số thật phải lấy từ bảng tương thích do chính từng add-on công bố.
cluster:
  name: labflow
  kubernetes: "1.35"
addons:
- name: coredns
  owner: kubeadm
  how: kubeadm upgrade apply
- name: kube-proxy
  owner: kubeadm
  how: kubeadm upgrade apply
- name: cni
  owner: admin
  how: helm
  chart: cni-chart
  version: "2.0.0"
  supports: { min: "1.33", max: "1.35" }
  next: { version: "2.1.0", supports: { min: "1.34", max: "1.37" } }
- name: metrics-server
  owner: admin
  how: kustomize
  image: registry.k8s.io/metrics-server/metrics-server:v0.7.2
  supports: { min: "1.27", max: "1.37" }
- name: ingress-controller
  owner: admin
  how: helm
  chart: ingress-chart
  version: "1.4.0"
  supports: { min: "1.32", max: "1.36" }
  next: { version: "1.5.0", supports: { min: "1.35", max: "1.38" } }
- name: cert-manager
  owner: admin
  how: helm
  chart: cert-manager-chart
  version: "~1.3"
  supports: { min: "1.30", max: "1.37" }
- name: csi-driver
  owner: admin
  how: manifest
  image: registry.example.com/csi-driver:latest
  supports: { min: "1.30", max: "1.35" }
  next: { version: "3.2.0", supports: { min: "1.35", max: "1.37" } }</code></pre>
<p>The simulation below reads <em>this very file</em> (it is not Kubernetes) and checks two things: which add-ons kubeadm owns, and whether yours are pinned. It keeps the rule "pinned = a fixed version" and skips checking that the version really exists in a registry.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Kubernetes thật): đọc CHÍNH tệp addons.yaml và kiểm "đã ghim chưa" + "ai lo".
// Quy tắc giữ: chart/ảnh phải có phiên bản CỐ ĐỊNH (Helm --version nhận ràng buộc, nên ~1.3 vẫn trôi; ảnh :latest không tái dựng được).
// BỎ QUA: không đọc registry/repo thật, không biết bản nào thực sự tồn tại.
import fs from 'node:fs';
import yaml from 'js-yaml';
const inv = yaml.load(fs.readFileSync('chay/cka-11-1-addon-helm-kustomize/addons.yaml', 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm sổ kiểm kê add-on của cụm ' + inv.cluster.name + ' (Kubernetes ' + inv.cluster.kubernetes + ')');
const chinh = /^v?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/;
let loi = 0;
for (const a of inv.addons) {
  const van = [];
  if (a.owner === 'kubeadm') { console.log(&#96;&#36;{a.name.padEnd(19)} owner=kubeadm   → đi theo "&#36;{a.how}", không cần ghim riêng&#96;); continue; }
  if (a.version !== undefined &amp;&amp; !chinh.test(a.version)) van.push(&#96;phiên bản chart "&#36;{a.version}" là KHOẢNG, không cố định&#96;);
  if (a.image) { const tag = a.image.split(':').pop(); if (tag === 'latest' || !a.image.includes(':')) van.push(&#96;ảnh dùng tag "&#36;{tag}" — không tái dựng được&#96;); }
  if (a.how === 'helm' &amp;&amp; a.version === undefined) van.push('thiếu version');
  loi += van.length;
  console.log(&#96;&#36;{a.name.padEnd(19)} owner=admin     cách=&#36;{a.how.padEnd(9)} &#36;{van.length ? '✗ ' + van.join('; ') : '✓ đã ghim'}&#96;);
}
console.log(&#96;&#92;nTổng số vấn đề ghim: &#36;{loi}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm sổ kiểm kê add-on của cụm labflow (Kubernetes 1.35)
coredns             owner=kubeadm   → đi theo "kubeadm upgrade apply", không cần ghim riêng
kube-proxy          owner=kubeadm   → đi theo "kubeadm upgrade apply", không cần ghim riêng
cni                 owner=admin     cách=helm      ✓ đã ghim
metrics-server      owner=admin     cách=kustomize ✓ đã ghim
ingress-controller  owner=admin     cách=helm      ✓ đã ghim
cert-manager        owner=admin     cách=helm      ✗ phiên bản chart "~1.3" là KHOẢNG, không cố định
csi-driver          owner=admin     cách=manifest  ✗ ảnh dùng tag "latest" — không tái dựng được

Tổng số vấn đề ghim: 2</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "has a version" does not mean "pinned".</strong> <code>~1.3</code> looks like a number but is a range; <code>:latest</code> is a tag that can point at anything. Both slip past a quick glance. Put a check like the one above in CI so the error shows up when the pull request opens, not during an incident.</p></div>

<h3>7. Upgrading add-ons in step with the cluster</h3>
<p>Kubernetes releases a new minor version on a steady rhythm and each minor is patched for about a year (kubernetes.io/releases page, read 8 December 2026); kubeadm upgrades one minor at a time (the Upgrading kubeadm clusters page). So a long-lived cluster passes through many "steps". Each add-on publishes the range of Kubernetes versions it supports, and that range does <em>not</em> slide along with your cluster. The job "upgrade in step" is: <strong>before each cluster step, check every add-on is still inside its supported range at the target version; any that is not gets upgraded FIRST</strong> (the condition for "upgrade first" is the rule right below).</p>
<div class="callout warn"><p><strong>Core rule — the new add-on version must support BOTH the current cluster version AND the target one.</strong> Upgrading the add-on first means for a while the new add-on runs on the <em>old</em> cluster; only afterwards does the cluster move to the target. So the new add-on needs <code>min ≤ current cluster version</code> and <code>target ≤ max</code>. Example with the made-up numbers in the inventory: cluster 1.35 → 1.36, cni 2.1.0 supports 1.34–1.37: 1.34 ≤ 1.35 and 1.36 ≤ 1.37, so it can go first. If 2.1.0 supported only 1.36–1.38, then <code>min</code> 1.36 &gt; 1.35: it cannot run on the current cluster and cannot go first. When no version satisfies both ends, only two roads remain: (a) <strong>upgrade the cluster first</strong> — possible only if the old add-on version still tolerates the target; or (b) <strong>an announced downtime window</strong> — upgrade the cluster, then the add-on right after, with the add-on broken for a short time in between. The simulation below checks exactly this condition (the line <code>minor(s.next.supports.min) &lt;= m - 1</code>).</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the inventory + compatibility tables</span><span class="lz-d">At the target version, which add-ons fall out of their supported range? Write it in the pull request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Upgrade the add-ons that must go first</span><span class="lz-d">Try on kind/staging; wait for the release to be ready; check real function.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Upgrade the cluster one minor</span><span class="lz-d">As in lesson 3.2: control plane, then each worker (drain/uncordon). CoreDNS and kube-proxy follow kubeadm.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify after the upgrade</span><span class="lz-d">DNS, pod network, <code>kubectl top</code>, the front door, one real application. Does any add-on config depend on a label/API that changed?</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Update the inventory</span><span class="lz-d">Record the new version and the date. Repeat for the next minor step.</span></div>
</div>
<p>The simulation below reads the same <code>addons.yaml</code>, pretends to upgrade from 1.35 to 1.37 <em>one step at a time</em>, and prints which add-on must be upgraded first at which step. Rules kept: kubeadm upgrades one minor at a time; an add-on works if the target version is inside the <code>supports</code> range it publishes. Skipped: CRDs, removed APIs, each add-on's own parameters.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Kubernetes thật): lập kế hoạch nâng cụm 1.35 → 1.37 và chỉ ra add-on nào phải nâng TRƯỚC.
// Quy tắc giữ: kubeadm chỉ nâng từng bản minor một (https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/);
// một add-on chạy được trên bản Kubernetes mới nếu bản đó nằm trong khoảng "supports" do CHÍNH add-on công bố.
// Các con số supports trong addons.yaml là số TỰ ĐẶT. BỎ QUA: CRD, API bị gỡ, cấu hình cụ thể của từng add-on.
import fs from 'node:fs';
import yaml from 'js-yaml';
const inv = yaml.load(fs.readFileSync('chay/cka-11-1-addon-helm-kustomize/addons.yaml', 'utf8'));
const minor = (v) =&gt; Number(v.split('.')[1]);
const dich = minor(process.argv[2] ?? '1.37');
console.log(&#96;MÔ PHỎNG (không phải Kubernetes thật) — kế hoạch nâng &#36;{inv.cluster.kubernetes} → 1.&#36;{dich}, từng bản minor một&#96;);
const tu = { ...Object.fromEntries(inv.addons.filter((a) =&gt; a.owner === 'admin').map((a) =&gt; [a.name, a])) };
const hienTai = Object.fromEntries(Object.entries(tu).map(([k, a]) =&gt; [k, { ver: a.version ?? a.image.split(':').pop(), min: minor(a.supports.min), max: minor(a.supports.max), next: a.next }]));
for (let m = minor(inv.cluster.kubernetes) + 1; m &lt;= dich; m++) {
  console.log(&#96;&#92;n== Bước nâng cụm lên 1.&#36;{m}&#96;);
  for (const [ten, s] of Object.entries(hienTai)) {
    if (m &lt;= s.max) { console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} hỗ trợ tới 1.&#36;{s.max} → ✓ đủ chạy sau bước này&#96;); continue; }
    if (s.next &amp;&amp; minor(s.next.supports.max) &gt;= m &amp;&amp; minor(s.next.supports.min) &lt;= m - 1) {
      console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} chỉ tới 1.&#36;{s.max} → ✗ NÂNG TRƯỚC lên &#36;{s.next.version} (hỗ trợ 1.&#36;{minor(s.next.supports.min)}–1.&#36;{minor(s.next.supports.max)}, chạy được cả trước lẫn sau bước)&#96;);
      Object.assign(s, { ver: s.next.version, min: minor(s.next.supports.min), max: minor(s.next.supports.max), next: undefined });
    } else console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} chỉ tới 1.&#36;{s.max} → ✗ KHÔNG có bản đủ rộng — chặn nâng cụm, phải tìm bản mới hoặc thay add-on&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kế hoạch nâng 1.35 → 1.37, từng bản minor một

== Bước nâng cụm lên 1.36
  cni                 2.0.0    chỉ tới 1.35 → ✗ NÂNG TRƯỚC lên 2.1.0 (hỗ trợ 1.34–1.37, chạy được cả trước lẫn sau bước)
  metrics-server      v0.7.2   hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  ingress-controller  1.4.0    hỗ trợ tới 1.36 → ✓ đủ chạy sau bước này
  cert-manager        ~1.3     hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  csi-driver          latest   chỉ tới 1.35 → ✗ NÂNG TRƯỚC lên 3.2.0 (hỗ trợ 1.35–1.37, chạy được cả trước lẫn sau bước)

== Bước nâng cụm lên 1.37
  cni                 2.1.0    hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  metrics-server      v0.7.2   hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  ingress-controller  1.4.0    chỉ tới 1.36 → ✗ NÂNG TRƯỚC lên 1.5.0 (hỗ trợ 1.35–1.38, chạy được cả trước lẫn sau bước)
  cert-manager        ~1.3     hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  csi-driver          3.2.0    hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này</div>
<p>Read the result like someone about to change working hours: the 1.36 step already has two add-ons to upgrade first (cni and csi-driver), and the 1.37 step adds another (ingress-controller). If you only looked at the 1.37 step from afar you would be surprised twice. The reason to upgrade a cluster regularly, one minor at a time, instead of letting years pile up is also here: the longer you wait, the more add-ons fall out of support at once, and there may be no version spanning both ends.</p>
<p><strong>Helm when upgrading.</strong> The commands an administrator uses: <code>helm upgrade --install</code> (install if absent, upgrade if present) with a fixed <code>--version</code>, <code>-f values.yaml</code> taken from Git, and <code>--wait</code> to wait for resources to be ready. Be careful with <code>--reuse-values</code> (reuse the previous release's values): the chart's <em>new</em> default values will not be applied — people usually rebuild from the file in Git instead. Helm 3.19 on the authoring machine has <code>--atomic</code>; the current Helm documentation page (read 11 December 2026, showing version 4.3.3) says Helm 4 is out and uses <code>--rollback-on-failure</code> in place of <code>--atomic</code> — the old flag still works but prints a deprecation warning. Whichever Helm your company uses, read that version's <code>helm upgrade --help</code>.</p>
<pre><code class="language-bash">helm get values cert-manager -n cert-manager -o yaml
helm upgrade cert-manager oci://quay.io/jetstack/charts/cert-manager --version MOI --namespace cert-manager -f values-cert-manager.yaml --wait --timeout 5m
helm history cert-manager -n cert-manager
helm rollback cert-manager 1 -n cert-manager --wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> <code>helm upgrade</code> finishes with STATUS <code>deployed</code> and REVISION raised to 2; <code>helm history</code> has two rows — revision 1 superseded, revision 2 deployed; <code>helm rollback … 1</code> creates revision 3 with the content of revision 1. Replace <code>MOI</code> (Vietnamese for "new") with the version you read in the compatibility table. <strong>Done when:</strong> after the rollback the cert-manager pods are still Running and <code>kubectl get certificate -n labflow</code> is still READY.</p></div>

<h3>8. Add-on configuration can also be broken by a cluster upgrade</h3>
<p>Not only an add-on's <em>version</em>, but its <em>configuration</em> can be tied tightly to details of one Kubernetes version. A sourced example: Reddit's incident on 14 March 2023 (Pi Day) after upgrading a cluster 1.23 → 1.24 — the node label <code>node-role.kubernetes.io/master</code> no longer existed so a network configuration (Calico) selected the wrong thing. The detail was told in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; the extra lesson here: add-on configuration <em>lives in your Git</em>, so it is part of the pre-upgrade procedure. Add to your checklist: search values and overlays for any label, taint, API name or flag that is tied to a Kubernetes version, and compare with the release notes of the target version. The full story is in the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> catalogue.</p>

<h3>9. Run it step by step</h3>
<p><strong>Part A — on your machine (only Node 22+, and the <code>helm</code> and <code>kubectl</code> clients; no cluster needed).</strong> Create a <code>lab-11-1</code> directory and copy the files in the lesson (<code>kustomize/…</code>, <code>chart/…</code>, <code>addons.yaml</code>, <code>03-kiem-ghim.mjs</code>, <code>04-nhip-nang-cap.mjs</code>); the two scripts need <code>js-yaml</code> (<code>npm install js-yaml@4</code> in that directory) and their first lines read <code>chay/cka-11-1-addon-helm-kustomize/addons.yaml</code> — change that path to where you put the file. Then:</p>
<pre><code class="language-bash">kubectl kustomize kustomize/overlays/lab
helm dependency update chart/labflow-platform
helm template r chart/labflow-platform -n kube-system --include-crds
node 03-kiem-ghim.mjs
node 04-nhip-nang-cap.mjs 1.37</code></pre>
<div class="callout warn"><p><strong>You should see on your machine:</strong> the first command prints two YAML documents (a Service and a Deployment) where the Deployment has <code>--kubelet-insecure-tls</code> at the end of its <code>args</code> list; <code>helm dependency update</code> creates <code>Chart.lock</code> and <code>charts/mini-metrics-1.2.0.tgz</code>; <code>helm template</code> prints three documents, one of them a CustomResourceDefinition; the two Node scripts print results like the outputs in the lesson (only the timestamp inside <code>Chart.lock</code> differs). <strong>Done when:</strong> you can explain why the CRD disappears when you drop <code>--include-crds</code>.</p></div>
<p><strong>Part B — on the 3-VM kubeadm cluster (built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</strong> Work through the command blocks in sections 4, 5.1 and 5.3 in order. Suggested order: metrics-server with Kustomize → cert-manager with Helm → the test Certificate → run <code>helm upgrade</code> to a version just below the newest and then to the newest → <code>helm rollback</code>. Stop at each step only when that block's "Done when" is true.</p>

<h3>10. Exam-style tasks (self-written practice — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task (suggested 6 minutes).</strong> In the directory holding the <code>labflow-platform</code> chart (with <code>helm dependency update</code> already run): (1) render the chart for a release named <code>platform</code> into the namespace <code>kube-system</code> with 3 replicas for <code>mini-metrics</code> and image tag <code>v0.0.1-demo</code>; (2) write the result to <code>dap-an.yaml</code>; (3) say whether a CRD is in the file and why.</p></div>
<p><strong>Solution.</strong> Imperative commands (the exact line that ran for real in the grading demo below), then a check:</p>
<pre><code class="language-bash">helm template platform labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo &gt; dap-an.yaml
grep -c CustomResourceDefinition dap-an.yaml</code></pre>
<p>The <code>grep</code> prints <code>0</code>: there is no CRD because <code>--include-crds</code> was not added (section 4). The grading script below runs exactly that solution (a real <code>helm template</code>) and then checks three criteria with js-yaml:</p>
<div class="out">$ helm template platform labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo &gt; dap-an.yaml
ĐẠT  replicas = 3
ĐẠT  ảnh tag v0.0.1-demo
ĐẠT  namespace kube-system
điểm: 3/3</div>

<h3>11. For cuongthai.com: how this is done today, and when it is worth it</h3>
<p>cuongthai.com has no cluster, so no add-ons in the Kubernetes sense. But "add-ons" have counterparts: nginx in front, PostgreSQL and Redis running in Docker, the TLS renewal mechanism of the reverse proxy, images pulled from a registry. Pinning there means the Docker image tag; the "inventory" is the Compose file plus the <code>deploy-nha.sh</code> script; the "upgrade" is pulling the new image and swapping. What cuongthai.com already learned the hard way: a green build does not mean it runs (the incident of 18 August 2026, API 502 for about seven minutes) — exactly the spirit of "verify after the upgrade", step 4 in section 7.</p>
<p>When is one VPS + Compose + scripts still enough? When you have a few services, one machine, and "pin the image tag in Compose" is your whole need. When are Helm/Kustomize worth it? When the same add-on must run on <em>several clusters</em> or environments with small differences, when you need rollback with history, when several people change configuration and need to review diffs — which is the problem of a cluster-operations team, not of one VPS.</p>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>An add-on inventory in Git</strong> for each cluster: name, install method (Helm/Kustomize/manifest), pinned version, owner, supported Kubernetes range, date last reviewed. When a vulnerability notice arrives you can answer "which clusters are affected" in minutes.</li>
<li><strong>Configuration through pull requests</strong>: values and overlays live in Git, every change has a reviewer; CI renders (<code>helm template</code>, <code>kubectl kustomize</code>) and checks the intended fields to catch errors like the "patch pointing at the wrong name" trap.</li>
<li><strong>Add-on upgrades on a schedule tied to the cluster upgrade schedule</strong>, tried on staging; production changes go through a change request, with a maintenance window and a rollback plan (<code>helm rollback</code> or the previous commit).</li>
<li><strong>Managed clusters</strong>: the provider owns the control plane, but the team still keeps the add-on inventory and reads the compatibility matrices before each upgrade.</li>
<li><strong>An intern DevOps in the first week on a project</strong> is usually asked to read, not change: <code>helm list -A</code>, <code>kubectl get deploy -A</code> to learn which add-ons the cluster runs and which versions; compare with the files in Git; note any drift and ask the owner — and <em>do not</em> run <code>helm upgrade</code> on a customer's cluster without instructions.</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>(Intern/fresher) "How do Helm and Kustomize differ? When do you use which?"</strong> Model answer: Helm is a package manager with templates that stores the release/history in the cluster — good for large add-ons with an official chart; Kustomize has no templates and patches existing YAML with a base and overlays — good for changing a few lines or managing your own configuration; the two can be combined. <em>Follow-up:</em> "Why does Kustomize not need templates?" — because an overlay is valid YAML patching valid YAML. <em>Common mistake:</em> saying "Kustomize is simpler so it is better" without naming what it lacks (releases/rollback).</p>
<p><strong>(Intern/fresher) "Why pin a chart version?"</strong> Model answer: so two installs give the same result and version changes go through review; unpinned, today's install differs from next month's. <em>Follow-up:</em> "Is pinning the chart enough?" — no: image tags, CRDs and downloaded manifests too. <em>Common mistake:</em> thinking <code>~1.3</code> or <code>latest</code> is pinning.</p>
<p><strong>(1–2 years) "The next minor upgrade is coming — what about the add-ons?"</strong> Model answer: read each add-on's compatibility table for the target version, upgrade first the ones that fall out of support, upgrade the cluster one minor at a time, verify function, update the inventory; CoreDNS and kube-proxy follow kubeadm. <em>Follow-up:</em> "What if no add-on version supports both the old and the new cluster version?" — then you must plan a downtime window or replace the add-on; that is why you do not let years pile up. <em>Common mistake:</em> looking only at the cluster version and forgetting the add-ons.</p>
<p><strong>(3+ years) "Helm does not upgrade CRDs in <code>crds/</code> — how do you handle the upgrade procedure of an operator? And a chart that puts CRDs in templates?"</strong> Model answer: first find out where the chart puts its CRDs. For <code>crds/</code>: make the CRDs a separate step (a separate CRD chart, or apply the CRD files from Git at the matching version before upgrading the chart), check old-vs-new CRD compatibility against existing objects, try on staging, have a rollback plan. For <code>templates/</code> (cert-manager, <code>crds.enabled=true</code>): <code>helm upgrade</code> does upgrade the CRDs, but <code>helm uninstall</code> can delete the CRDs together with every object — so check <code>crds.keep</code> (or the equivalent keep policy) and <code>helm get manifest</code> before removing. Never delete a CRD while objects exist. <em>Follow-up:</em> "What happens to the objects if you delete a CRD?" — they are deleted too (see 11.2). <em>Common mistake:</em> believing <code>helm upgrade</code> upgraded all the CRDs — true only when they sit in <code>templates/</code>; with <code>crds/</code> the CRD stays at the old version; or the reverse, believing <code>helm uninstall</code> never touches CRDs.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Next lessons: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2 — CRDs and operators</a> (delete a CRD and you lose the objects); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a> (what if an add-on's webhook dies).</li>
<li>Upgrading the cluster and drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; version skew: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>; the kubeadm configuration file in Git: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>.</li>
<li>Helm, Kustomize from scratch and GitOps: the <a href="/courses/kubernetes">Kubernetes</a> course (7.1, 4.4, 7.2 — being written); putting the whole cluster into code with Terraform/Ansible: the <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (being written).</li>
<li>Watching whether add-ons are alive (Prometheus, alerts): the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course.</li>
<li>This chapter's lab and project milestone: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-4-lab">11.4</a>.</li>
</ul>

<h3>🛠 LabFlow project — attach to milestone 11</h3>
<div class="note-ct"><p>Milestone 11 of "the self-administered LabFlow cluster" is: add-ons installed through Helm/Kustomize + one admission policy. From this lesson you already have the first part: an <code>addons/</code> directory in Git holding <code>addons.yaml</code> (the inventory), a version-pinned metrics-server overlay, and Helm values for cert-manager with a pinned <code>--version</code>. The admission policy is added in 11.3; lesson 11.4 combines them into one deliverable milestone.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a <code>lab-11-1</code> directory and copy the Kustomize files from section 3. Run <code>kubectl kustomize overlays/lab</code> and find <code>--kubelet-insecure-tls</code> in the result.</li>
<li>Edit the <code>prod</code> overlay to deliberately mistype the Deployment name. Run again and observe: does the command report an error? What are the replicas? Fix it.</li>
<li>Copy the <code>labflow-platform</code> + <code>mini-metrics</code> charts. Run <code>helm dependency update</code>, then <code>helm template</code> twice: with and without <code>--include-crds</code>. Count the YAML documents.</li>
<li>Copy <code>addons.yaml</code> and <code>03-kiem-ghim.mjs</code>. Run it; fix the two flagged add-ons (change <code>~1.3</code> to a fixed version, change <code>latest</code> to a specific tag) until the total number of problems is 0.</li>
</ol><p><strong>Done when:</strong> in step 2 you see the command succeed while replicas do not change (and can say why), in step 3 the two renders differ by exactly one CRD document, and step 4 prints <code>Tổng số vấn đề ghim: 0</code> (the script's own output line, "total pinning problems: 0").</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">add-on</span><span class="v">A cluster part kubeadm does not install for you (except CoreDNS, kube-proxy): CNI, metrics-server, controllers…</span></div>
<div class="kv"><span class="k">chart</span><span class="v">A set of manifests with templates and parameters, plus Chart.yaml and values.yaml.</span></div>
<div class="kv"><span class="k">release</span><span class="v">One installation of a chart into the cluster; Helm stores its revision history.</span></div>
<div class="kv"><span class="k">values</span><span class="v">A chart's parameters; override with -f or --set.</span></div>
<div class="kv"><span class="k">base / overlay</span><span class="v">Kustomize: the untouched original manifests / a directory declaring only the differences.</span></div>
<div class="kv"><span class="k">pin</span><span class="v">Writing the version down hard so reinstalling gives the same result.</span></div>
<div class="kv"><span class="k">CRD (custom resource definition)</span><span class="v">Adds a new kind of object to the API; a CRD in <code>crds/</code> is only installed by Helm, never upgraded or deleted; a CRD in <code>templates/</code> follows the release lifecycle.</span></div>
<div class="kv"><span class="k">umbrella chart</span><span class="v">Your own chart that declares other charts as dependencies and pins each one's version.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>kubeadm owns CoreDNS and kube-proxy; every other add-on (CNI, metrics-server, controllers, cert-manager, CSI) is yours.</li>
<li>Kustomize patches existing YAML with base + overlay, but a patch aimed at a wrong name is silent — always read the rendered output.</li>
<li>Helm manages releases and history; a CRD in <code>crds/</code> is only installed, never upgraded or deleted (upgrading it is its own step), while a CRD in <code>templates/</code> (cert-manager with <code>crds.enabled=true</code>) is upgraded — and can be deleted — with the release.</li>
<li>Pin four layers: chart, image, CRDs, downloaded manifests; <code>latest</code> and a range like <code>~1.3</code> are not pins.</li>
<li>Before each minor cluster step, check every add-on is still inside its supported range; upgrade first the ones that fall out.</li>
<li>cert-manager issues certificates for applications (90 days by default), and does not replace <code>kubeadm certs</code> for the control plane.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions (best practices)</span><span class="lc-sub">Official page: why Helm does not upgrade or delete CRDs kept in crds/, the crds/ directory, the --skip-crds flag.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/helm/helm_upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">helm upgrade (reference)</span><span class="lc-sub">Every helm upgrade flag: --install, --version, --wait, --history-max, --reuse-values…</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Declarative Management using Kustomize</span><span class="lc-sub">The official Kubernetes page on kustomization.yaml, bases, overlays and kubectl apply -k.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/installation/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">cert-manager — Installing with Helm</span><span class="lc-sub">The official install command, the crds.enabled value and the uninstall section.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/usage/certificate/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">cert-manager — Certificate resource</span><span class="lc-sub">duration, renewBefore and their defaults.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">The README: version compatibility table, install command, the --kubelet-insecure-tls flag.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The minor-by-minor upgrade order — the rhythm add-ons must follow.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Mở rộng cụm</span>
<h2>Add-on là phần cụm kubeadm không cài hộ — và bạn phải ghim, vá, nâng nó như một phần của cụm</h2>
<p class="lead"><code>kubeadm init</code> cho bạn một control plane chạy được, nhưng chưa có mạng pod, chưa có <code>kubectl top</code>, chưa có cổng vào, chưa có chứng chỉ tự gia hạn cho ứng dụng. Những thứ đó gọi là <strong>add-on</strong> (thành phần cài thêm) — và từ lúc bạn cài chúng, <em>bạn</em> là người chịu trách nhiệm. Bài này dạy ba việc: phân biệt add-on nào ai lo, dùng Helm và Kustomize để cài có kiểm soát (ghim phiên bản, giữ CRD, giữ cấu hình trong Git), và nâng add-on cùng nhịp với cụm để lần nâng cụm tới không vỡ.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-11-1-addon-helm-kustomize/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-11-1-addon-helm-kustomize/</code> rồi gõ.</p></div>

<h3>1. Nhắc lại ngắn — và bài này đi sâu vào đâu</h3>
<div class="callout ok"><p>Helm (trình quản lý gói cho Kubernetes) và Kustomize (công cụ ghép và vá YAML) sẽ được dạy đầy đủ ở khoá <a href="/courses/kubernetes">Kubernetes</a>: <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">7.1 — Helm chart</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4 — Kustomize cho nhiều môi trường</a> (cả hai đang soạn, nên chưa thể gọi là "đã học"). Vì vậy bài này tự dạy phần tối thiểu để dùng: ở mục 3 và 4 bạn đi từ một ví dụ nhỏ tới lệnh chạy thật. Hai bài cùng khoá đã dùng sẵn hai công cụ này và hứa sẽ giải thích ở đây: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> (cài controller bằng Helm) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a> (base + overlay bằng Kustomize cho hai đội).</p></div>
<p>Khoá ứng dụng dạy bạn <em>dùng</em> chart và overlay để triển khai ứng dụng. Bài này đứng ở phía bên kia: bạn là người quản trị cụm, chart là <strong>một phần của hạ tầng</strong>. Câu hỏi đổi từ "làm sao triển khai nhanh" sang bốn câu khác: cái này ai sở hữu? đang chạy phiên bản nào? hợp với bản Kubernetes nào? và khi cụm nâng lên thì nó có sống nổi không?</p>
<p><strong>Liên tưởng.</strong> Cụm là một toà nhà. <code>kubeadm</code> bàn giao phần thô: khung, quầy lễ tân (kube-apiserver), két sắt (etcd). Thang máy, hệ thống camera, bộ lọc nước, bảng điện tổng không có sẵn — ban quản lý mua và lắp thêm. Mỗi thiết bị có hãng riêng, bản riêng, lịch bảo trì riêng, và có đời máy chỉ chạy được với một số đời toà nhà. Add-on chính là những thiết bị đó. Không ai dán nhãn "thang máy này của ai, kiểm lần cuối khi nào" thì tới lần cải tạo toà nhà, bạn sẽ phát hiện thang máy không chạy được với khung mới.</p>

<h3>2. Ai lo cái nào: bản đồ trách nhiệm</h3>
<p>Theo tài liệu của kubeadm, <code>kubeadm init</code> tự cài hai add-on là <strong>CoreDNS</strong> (danh bạ nội bộ, xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a>) và <strong>kube-proxy</strong> (người dựng luật chuyển gói tin tới Service, xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>); và <code>kubeadm upgrade apply</code> nâng chúng cùng control plane. Còn <strong>mạng pod (CNI)</strong> thì kubeadm <em>không</em> cài — bạn phải tự chọn và cài (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). Từ đó trở xuống, mọi thứ bạn thêm đều thuộc về bạn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ứng dụng của đội</span><span class="lz-v">Deployment, Service, Ingress của LabFlow. Đội ứng dụng sở hữu; bạn chỉ đặt hạn mức (quota) và luật mạng.</span></div>
<div class="lz-layer"><span class="lz-k">Add-on bạn cài</span><span class="lz-v">CNI, metrics-server, ingress/Gateway controller, cert-manager, CSI driver, bộ giám sát. <strong>Quản trị viên sở hữu</strong>: chọn, ghim bản, vá lỗ hổng, nâng cùng cụm.</span></div>
<div class="lz-layer"><span class="lz-k">Add-on kubeadm lo</span><span class="lz-v">CoreDNS và kube-proxy: đi theo <code>kubeadm upgrade apply</code>. Việc của bạn là kiểm sau nâng cấp, không phải tự cài bản mới.</span></div>
<div class="lz-layer"><span class="lz-k">Control plane</span><span class="lz-v">kube-apiserver, etcd, scheduler, controller-manager chạy bằng static pod (bài 1.5, 2.4).</span></div>
<div class="lz-layer"><span class="lz-k">Node và hệ điều hành</span><span class="lz-v">kubelet, containerd, nhân Linux — của bạn, nâng bằng gói của hệ điều hành.</span></div>
</div>
<p>Trên cụm <strong>managed</strong> (EKS, GKE, AKS) ranh giới dịch lên: nhà cung cấp lo control plane và thường có cơ chế riêng để cài một số add-on chủ chốt, nhưng <em>việc chọn bản, theo dõi tương thích khi nâng cụm, và mọi add-on cài thêm</em> vẫn là việc của đội. Chi tiết từng nhà cung cấp: đợi khoá aws-devops-pro (EKS, đang soạn) — bài này chỉ cần bạn biết câu hỏi phải hỏi: "cái này của nhà cung cấp hay của mình?".</p>
<table><thead><tr><th>Add-on</th><th>Làm gì (một câu)</th><th>Ai lo vòng đời</th><th>Đào sâu ở</th></tr></thead><tbody>
<tr><td>CoreDNS</td><td>Danh bạ tên Service</td><td>kubeadm (đi theo upgrade)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a></td></tr>
<tr><td>kube-proxy</td><td>Luật chuyển gói tin tới Service</td><td>kubeadm</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a></td></tr>
<tr><td>CNI (Calico, Cilium…)</td><td>Ống dẫn giữa các pod</td><td><strong>Bạn</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-2-calico-cilium">6.2</a></td></tr>
<tr><td>metrics-server</td><td>Cho <code>kubectl top</code> và HPA có số liệu</td><td><strong>Bạn</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a></td></tr>
<tr><td>Ingress / Gateway controller</td><td>Cổng vào cho HTTP(S)</td><td><strong>Bạn</strong></td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a></td></tr>
<tr><td>cert-manager</td><td>Tự xin và gia hạn chứng chỉ cho ứng dụng</td><td><strong>Bạn</strong></td><td>mục 5 bài này</td></tr>
<tr><td>CSI driver</td><td>Cấp ổ đĩa động</td><td><strong>Bạn</strong> (hoặc nhà cung cấp)</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Đừng lẫn:</strong> cert-manager cấp chứng chỉ cho <em>ứng dụng chạy trong cụm</em> (HTTPS của trang web). Nó <strong>không</strong> gia hạn chứng chỉ của chính control plane (apiserver, etcd, kubelet…) — cái đó là <code>kubeadm certs</code> và <code>kubeadm upgrade</code>, đã học ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>.</p></div>

<h3>3. Kustomize: vá một manifest có sẵn mà không sửa bản gốc</h3>
<p>Nhiều add-on phát hành dưới dạng <strong>một tệp YAML dài</strong> (ví dụ metrics-server phát hành <code>components.yaml</code>, README ghi lệnh cài là <code>kubectl apply -f</code> tới tệp đó). Bạn cần đổi một hai dòng cho cụm của mình. Nếu sửa thẳng tệp tải về, lần tải bản mới bạn mất sạch thay đổi và không biết mình đã đổi gì. <strong>Kustomize</strong> giải quyết bằng một tệp tên <code>kustomization.yaml</code> đặt cạnh manifest gốc. Ví dụ nhỏ nhất (minh hoạ, chưa phải tệp của bài) — một tệp gốc <code>deployment.yaml</code> có Deployment tên <code>web</code>, và một bản vá đổi số replica thành 3:</p>
<pre><code class="language-yaml">resources:
- deployment.yaml
patches:
- target:
    kind: Deployment
    name: web
  patch: |-
    - op: replace
      path: /spec/replicas
      value: 3</code></pre>
<p>Đọc từng dòng: <code>resources:</code> liệt kê các tệp YAML gốc cần lấy vào; <code>patches:</code> liệt kê các bản vá; <code>target:</code> chọn đối tượng bị vá (loại + tên); <code>patch:</code> là nội dung vá. Có hai cách viết nội dung vá, bạn sẽ gặp cả hai: <strong>JSON6902</strong> = danh sách thao tác <code>op</code> / <code>path</code> / <code>value</code> ("thay giá trị ở đường dẫn này", như ví dụ trên); <strong>strategic merge</strong> = một mảnh YAML mang cùng <code>apiVersion</code>, <code>kind</code>, <code>name</code> với đối tượng gốc và chỉ ghi phần muốn đổi, Kustomize tự hoà vào:</p>
<pre><code class="language-yaml">patches:
- patch: |-
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      name: web
    spec:
      replicas: 3</code></pre>
<p>Từ ví dụ đó rút ra ba khái niệm:</p>
<div class="kv-grid">
<div class="kv"><span class="k">base (nền)</span><span class="v">Thư mục chứa manifest gốc nguyên vẹn, cộng một <code>kustomization.yaml</code> liệt kê chúng.</span></div>
<div class="kv"><span class="k">overlay (lớp phủ)</span><span class="v">Thư mục khác trỏ vào base và chỉ khai điều KHÁC: tag ảnh, số replica, thêm một cờ.</span></div>
<div class="kv"><span class="k">patch (bản vá)</span><span class="v">Mô tả thay đổi — kiểu JSON6902 (add/replace tại một đường dẫn) hoặc strategic merge (một mẩu YAML hoà vào).</span></div>
</div>
<p>Tệp thật nằm trong bài; <code>kubectl kustomize</code> chỉ <em>in</em> kết quả ghép, không cần cụm, nên bạn chạy được ngay trên máy. Base của bài là một bản <strong>rút gọn tự viết</strong> theo hình dạng của một add-on (không phải <code>components.yaml</code> thật của metrics-server — ở máy soạn không tải được).</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- deployment.yaml
- service.yaml</code></pre>
<p>Overlay <code>lab</code> thêm cờ <code>--kubelet-insecure-tls</code> (bài 10.5 đã giải thích vì sao lab kubeadm cần nó; README metrics-server mô tả cờ này là "chỉ để thử nghiệm") và gắn một nhãn quản lý. Overlay <code>prod</code> ghim ảnh bằng bộ biến đổi <code>images:</code> và đặt 2 replica:</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
labels:
- pairs:
    labflow.cuongthai.com/managed-by: kustomize
patches:
- target:
    kind: Deployment
    name: metrics-server
  patch: |-
    - op: add
      path: /spec/template/spec/containers/0/args/-
      value: --kubelet-insecure-tls</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
- ../../base
labels:
- pairs:
    labflow.cuongthai.com/managed-by: kustomize
images:
- name: registry.k8s.io/metrics-server/metrics-server
  newTag: v0.7.2
patches:
- target:
    kind: Deployment
    name: metrics-server
  patch: |-
    - op: replace
      path: /spec/replicas
      value: 2</code></pre>
<p>Chạy thật <code>kubectl kustomize</code> (client v1.34.1) trên ba thư mục, rồi đọc kết quả bằng js-yaml:</p>
<div class="out">$ kubectl kustomize kustomize/base
  Service/metrics-server  nhãn={}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server"}
    replicas=(không ghi → mặc định 1)  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s
    selector={"k8s-app":"metrics-server"}
$ kubectl kustomize kustomize/overlays/lab
  Service/metrics-server  nhãn={"labflow.cuongthai.com/managed-by":"kustomize"}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server","labflow.cuongthai.com/managed-by":"kustomize"}
    replicas=(không ghi → mặc định 1)  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s --kubelet-insecure-tls
    selector={"k8s-app":"metrics-server"}
$ kubectl kustomize kustomize/overlays/prod
  Service/metrics-server  nhãn={"labflow.cuongthai.com/managed-by":"kustomize"}
  Deployment/metrics-server  nhãn={"k8s-app":"metrics-server","labflow.cuongthai.com/managed-by":"kustomize"}
    replicas=2  image=registry.k8s.io/metrics-server/metrics-server:v0.7.2
    args=--cert-dir=/tmp --secure-port=10250 --kubelet-preferred-address-types=InternalIP,ExternalIP,Hostname --metric-resolution=15s
    selector={"k8s-app":"metrics-server"}

$ kubectl kustomize kustomize/overlays/sai   (patch trỏ tên gõ sai: metrics-servr)
  mã thoát=0  (stderr: trống)
  Deployment/metrics-server replicas=(không ghi → mặc định 1)  ← patch muốn đặt 2 nhưng KHÔNG được áp, và không ai báo lỗi</div>
<p>Ba điều đọc ra từ output. Một: base không đổi một chữ — mọi khác biệt nằm trong overlay, nên đọc <code>git diff</code> của overlay là biết cụm này khác bản gốc ở đâu. Hai: nhãn <code>managed-by</code> chỉ gắn vào <code>metadata.labels</code>; <code>selector</code> vẫn là <code>k8s-app: metrics-server</code> (bộ biến đổi <code>labels:</code> mặc định không đụng selector — tốt, vì selector của Deployment không đổi được sau khi tạo). Ba: dòng cuối là cái bẫy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — patch trỏ sai tên thì Kustomize im lặng, mã thoát 0.</strong> Overlay <code>sai</code> viết <code>metrics-servr</code> (thiếu một chữ) — kết quả ở trên cho thấy không có lỗi, không có cảnh báo, và <code>replicas</code> vẫn là mặc định. Bạn nghĩ mình đã đặt 2 replica nhưng cụm chạy 1. Cách tránh: sau mỗi lần sửa overlay, <em>đọc kết quả</em> (<code>kubectl kustomize … | grep replicas</code>) thay vì tin lệnh không báo lỗi; đưa bước "render rồi kiểm trường cần đổi" vào CI. (Đây là hành vi đo thật trên kubectl v1.34.1, Kustomize v5.7.1 của máy soạn.)</p></div>
<div class="note-ct">cuongthai.com có một ý gần giống: phần khác biệt theo máy (như bí mật) nằm ở tệp <code>.env</code> trên VPS, tách khỏi mã. Overlay làm việc tương tự cho Kubernetes — nhưng khác ở chỗ phần khác biệt là <em>YAML có cấu trúc</em>, render ra xem và kiểm bằng máy được, chứ không phải các dòng KEY=giá-trị.</div>

<h3>4. Helm phía quản trị: release, values, chart bao, và CRD</h3>
<p><strong>Helm</strong> đóng một nhóm manifest thành <strong>chart</strong> (gói) có tham số. Mỗi lần cài là một <strong>release</strong> (bản cài có tên) và Helm nhớ lịch sử các <strong>revision</strong> (lần sửa) để quay lui. Tham số nằm trong <code>values.yaml</code>; bạn ghi đè bằng <code>-f tệp.yaml</code> hoặc <code>--set khoá=giá-trị</code>. Khác Kustomize ở chỗ nào?</p>
<table><thead><tr><th></th><th>Helm</th><th>Kustomize</th></tr></thead><tbody>
<tr><td>Cách đổi</td><td>Template + giá trị: tác giả chart quyết định chỗ nào đổi được</td><td>Vá bất kỳ trường nào của YAML có sẵn</td></tr>
<tr><td>Trạng thái</td><td>Có: release và lịch sử revision lưu trong cụm</td><td>Không: chỉ in YAML, <code>kubectl apply</code> lo phần còn lại</td></tr>
<tr><td>Quay lui</td><td><code>helm rollback</code></td><td>Quay lại commit Git rồi apply lại</td></tr>
<tr><td>Hợp với</td><td>Add-on lớn có chart chính thức, nhiều tham số, có phụ thuộc</td><td>Một manifest có sẵn cần vá vài dòng; cấu hình của riêng bạn</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Helm</span><span class="lz-t">chart + values → manifest</span><span class="lz-d">Template ghép với giá trị rồi gửi tới cụm; cụm lưu release.</span></div>
  <div class="lz-step"><span class="lz-k">Kustomize</span><span class="lz-t">base + overlay → manifest</span><span class="lz-d">Không template: cùng YAML gốc, thêm lớp vá.</span></div>
  <div class="lz-step"><span class="lz-k">Cả hai</span><span class="lz-t">ra cùng một thứ: YAML</span><span class="lz-d">Bạn luôn có thể in YAML ra (<code>helm template</code>, <code>kubectl kustomize</code>) và đọc trước khi áp.</span></div>
  <div class="lz-step"><span class="lz-k">Kết hợp</span><span class="lz-t">Helm ra YAML → Kustomize vá</span><span class="lz-d">Khi chart thiếu một tham số bạn cần; <code>kubectl kustomize --enable-helm</code> có sẵn cờ cho việc này (đã kiểm có trong help).</span></div>
</div>
<p><strong>Chart bao (umbrella chart)</strong> là chart của riêng bạn khai các chart khác làm <em>phụ thuộc</em> (dependency) và ghim phiên bản của từng cái. Bài dùng một chart bao <code>labflow-platform</code> phụ thuộc một chart giả lập <code>mini-metrics</code> (tự viết, <strong>không phải chart metrics-server thật</strong>) lấy từ <code>file://</code> để chạy offline:</p>
<pre><code class="language-yaml">apiVersion: v2
name: labflow-platform
description: Chart bao (umbrella) của cụm LabFlow — gom các add-on, ghim phiên bản từng cái
type: application
version: 0.1.0
dependencies:
- name: mini-metrics
  version: 1.2.0
  repository: file://../vendor/mini-metrics</code></pre>
<pre><code class="language-yaml">mini-metrics:
  replicas: 2
  args:
  - --kubelet-insecure-tls</code></pre>
<p>Lưu ý <code>values.yaml</code> của chart bao ghi đè giá trị của phụ thuộc bằng cách đặt dưới khoá <em>trùng tên chart con</em> (<code>mini-metrics:</code>). Chạy thật:</p>
<div class="out">$ helm dependency update labflow-platform
Saving 1 charts
Deleting outdated charts

$ ls labflow-platform/charts
mini-metrics-1.2.0.tgz

$ cat labflow-platform/Chart.lock   (bỏ dòng generated và digest vì đổi mỗi lần)
dependencies:
- name: mini-metrics
  repository: file://../vendor/mini-metrics
  version: 1.2.0

$ helm lint labflow-platform
==&gt; Linting labflow-platform
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed

$ helm template r labflow-platform -n kube-system
  ConfigMap/r-addon-inventory
  Deployment/r-mini-metrics  replicas=2 args=["--kubelet-insecure-tls"]

$ helm template r labflow-platform -n kube-system --include-crds
  CustomResourceDefinition/widgets.demo.labflow.cuongthai.com
  ConfigMap/r-addon-inventory
  Deployment/r-mini-metrics

$ helm template r labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo
  Deployment/r-mini-metrics  replicas=3 image=registry.k8s.io/metrics-server/metrics-server:v0.0.1-demo</div>
<p>Đọc kỹ ba chỗ. (a) <code>Chart.lock</code> ghi cứng phiên bản chart con đã giải quyết cùng một <em>digest</em> (dấu vân tay) — lệnh <code>helm dependency build</code> dựng lại đúng từ tệp khoá, <code>helm dependency update</code> thì giải lại ràng buộc và ghi tệp khoá mới; commit cả <code>Chart.lock</code> vào Git. (b) Lần <code>helm template</code> đầu <strong>không có CRD</strong>, lần thêm <code>--include-crds</code> mới có <code>CustomResourceDefinition</code>. Nghĩa là: thứ bạn xem bằng <code>helm template</code> mặc định chưa phải toàn bộ thứ <code>helm install</code> sẽ tạo. (c) <code>--set</code> thắng giá trị trong tệp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — CRD nằm trong <code>crds/</code> chỉ được Helm cài một lần: không nâng, không xoá. CRD nằm trong <code>templates/</code> thì khác.</strong> Trang best practices chính thức của Helm (đọc 11/12/2026) ghi: "There is no support at this time for upgrading or deleting CRDs using Helm" — câu này nói về CRD đặt trong thư mục <code>crds/</code> của chart. CRD (định nghĩa tài nguyên tuỳ biến — thêm loại đối tượng mới vào API, xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a>) ở đó chỉ được cài lúc <code>helm install</code>; nếu CRD đã tồn tại, nó bị bỏ qua kèm cảnh báo. Hệ quả: bạn nâng chart lên bản mới, controller mới chạy, nhưng CRD vẫn là bản cũ — controller mới đòi trường mà API chưa có. Cách tránh: coi "nâng CRD" là một bước <em>riêng</em> trong quy trình nâng cấp (nhiều chart cho cờ để cài CRD bằng cách khác; xem tài liệu của chính add-on), và đừng bao giờ gỡ CRD để "cài lại cho sạch" khi còn đối tượng dùng nó (sẽ nói ở 11.2).</p><p>Chiều ngược lại cũng là bẫy: chart đặt CRD trong <code>templates/</code> (cert-manager khi <code>crds.enabled=true</code> là một ví dụ) thì Helm coi CRD như tài nguyên thường — <code>helm upgrade</code> <em>có</em> nâng CRD, còn <code>helm uninstall</code> <em>có thể xoá CRD cùng toàn bộ Certificate, Issuer đang có</em>, trừ khi CRD được gắn chính sách giữ lại (cert-manager có giá trị <code>crds.keep</code> cho việc này; đọc <code>helm show values</code> của đúng bản bạn ghim để biết mặc định). Đây là điều quản trị viên phải kiểm <em>trước khi</em> gỡ một add-on.</p></div>
<table><thead><tr><th>CRD nằm ở</th><th><code>helm install</code></th><th><code>helm upgrade</code></th><th><code>helm uninstall</code></th></tr></thead><tbody>
<tr><td><code>crds/</code></td><td>Cài</td><td>Không đụng tới (bỏ qua)</td><td>Không xoá</td></tr>
<tr><td><code>templates/</code></td><td>Cài (như tài nguyên thường)</td><td>Nâng như tài nguyên thường</td><td>Xoá, kéo theo mọi đối tượng thuộc CRD đó — trừ khi có chính sách giữ (như <code>crds.keep</code>)</td></tr>
</tbody></table>
<p>Kiểm nhanh một chart đặt CRD ở đâu: <code>helm show crds &lt;chart&gt;</code> chỉ in CRD trong <code>crds/</code>; còn CRD trong <code>templates/</code> thì phải render ra (<code>helm template … | grep -c CustomResourceDefinition</code>) — đúng lý do ở mục 4 lần <code>helm template</code> mặc định "không thấy CRD" của chart bao.</p>
<p>Lệnh cho cụm của bạn — ba lệnh Helm bạn sẽ gõ nhiều nhất ở phía quản trị. Số phiên bản dưới đây là số ghi trên trang cài đặt cert-manager lúc đọc 11/12/2026; mở trang để lấy bản hiện hành:</p>
<pre><code class="language-bash">helm install cert-manager oci://quay.io/jetstack/charts/cert-manager --version v1.21.3 --namespace cert-manager --create-namespace --set crds.enabled=true
helm list -A
helm get values cert-manager -n cert-manager -o yaml
helm history cert-manager -n cert-manager</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind/máy ảo của bạn, cần thấy:</strong> <code>helm install</code> in thông tin release với STATUS <code>deployed</code> và REVISION 1; <code>helm list -A</code> có một dòng <code>cert-manager</code> ở namespace <code>cert-manager</code>; <code>helm get values</code> in ra đúng những giá trị bạn đã <code>--set</code> (ở đây <code>crds.enabled: true</code>); <code>helm history</code> có một dòng revision 1. <strong>Đạt khi:</strong> các pod trong namespace <code>cert-manager</code> ở trạng thái Running và READY đủ.</p></div>
<p><strong>Cách phổ biến hơn trong thực tế và trong đề thi: chart từ một repo.</strong> Lệnh <code>helm install oci://…</code> ở trên lấy chart từ registry OCI; nhưng nhiều đề và nhiều tài liệu dùng <em>repo</em> (một địa chỉ web chứa danh mục chart). Luồng đầy đủ cho một add-on, từ tìm bản tới gỡ (<code>&lt;ver&gt;</code> là bản bạn đã chọn sau khi đọc bảng tương thích):</p>
<pre><code class="language-bash">helm repo add jetstack https://charts.jetstack.io
helm repo update
helm search repo jetstack/cert-manager --versions | head
helm show values jetstack/cert-manager --version &lt;ver&gt;
helm show crds jetstack/cert-manager --version &lt;ver&gt;
helm pull jetstack/cert-manager --version &lt;ver&gt; --untar
helm install cert-manager jetstack/cert-manager --version &lt;ver&gt; -n cert-manager --create-namespace --set crds.enabled=true --dry-run
helm install cert-manager jetstack/cert-manager --version &lt;ver&gt; -n cert-manager --create-namespace --set crds.enabled=true
helm status cert-manager -n cert-manager
helm get manifest cert-manager -n cert-manager | grep -c CustomResourceDefinition
helm uninstall cert-manager -n cert-manager</code></pre>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">repo add → update → search</span><span class="lz-d">Thêm repo, làm mới danh mục, liệt kê các bản có sẵn (<code>--versions</code>, viết tắt <code>-l</code>). Chọn bản theo bảng tương thích, đừng mặc nhận bản mới nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">show values / show crds / pull</span><span class="lz-d">Đọc tham số mặc định và CRD của <em>đúng bản đó</em>; <code>pull --untar</code> tải chart về thư mục để đọc <code>templates/</code> hoặc vendor vào Git.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">install --dry-run → install</span><span class="lz-d"><code>--dry-run</code> in ra thứ sẽ tạo mà chưa tạo gì; chạy thật khi đã đọc xong.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">status / get manifest</span><span class="lz-d">Xem trạng thái release và YAML thật đã áp (kể cả CRD nằm trong <code>templates/</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">uninstall — sau khi kiểm CRD</span><span class="lz-d">Gỡ release; trước đó xem mục bẫy CRD ở trên để biết CRD và đối tượng có bị xoá theo không.</span></div>
</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không tải được repo) — trên máy của bạn, cần thấy:</strong> <code>repo add</code> in dòng báo repo <code>jetstack</code> đã được thêm; <code>repo update</code> kết thúc bằng thông báo cập nhật xong; <code>search repo … --versions</code> liệt kê nhiều bản (mới nhất ở trên cùng); <code>show values</code> in tệp <code>values.yaml</code> mặc định có chú thích, trong đó có khoá <code>crds</code>; <code>show crds</code> có thể in rỗng nếu chart đặt CRD trong <code>templates/</code>; <code>pull --untar</code> tạo thư mục <code>cert-manager/</code> có <code>Chart.yaml</code>, <code>values.yaml</code>, <code>templates/</code>; lệnh <code>install --dry-run</code> in manifest mà <code>helm list -A</code> vẫn trống; sau <code>install</code> thật, <code>status</code> báo <code>deployed</code> và <code>get manifest | grep -c …</code> cho số CRD đã áp; <code>uninstall</code> in dòng báo release đã gỡ. <strong>Đạt khi:</strong> sau <code>uninstall</code> bạn chạy <code>kubectl get crd | grep cert-manager</code> và giải thích được vì sao CRD còn hay mất (xem <code>crds.keep</code>).</p></div>
<div class="callout danger"><p><strong>Đừng chạy <code>helm uninstall</code> trên cụm của người khác khi chưa kiểm CRD:</strong> với chart đặt CRD trong <code>templates/</code> và không có chính sách giữ, lệnh này có thể xoá cả CRD lẫn mọi Certificate đang chạy.</p></div>

<h3>5. Ba add-on điển hình, nhìn bằng mắt quản trị viên</h3>
<h4>5.1 metrics-server — số liệu cho kubectl top và HPA</h4>
<p>Đã giải thích cơ chế ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-5-log-chi-so-cum">10.5</a>. Điều thuộc về bài này là <strong>bảng tương thích</strong>: README của metrics-server (đọc 11/12/2026) ghi: bản 0.9.x hợp Kubernetes 1.34+, 0.8.x hợp 1.31+, 0.7.x hợp 1.27+, 0.6.x hợp 1.25+. Chú ý chữ "+": bảng nêu bản Kubernetes <em>tối thiểu</em>, không nói bản tối đa. Lệnh cài chính thức trong README là <code>kubectl apply -f</code> tới <code>releases/latest/download/components.yaml</code> — chữ <code>latest</code> trong URL nghĩa là hôm nay và ngày mai bạn có thể áp hai thứ khác nhau (mục 6 nói tiếp). Cách làm đúng cho quản trị viên: tải <code>components.yaml</code> của <em>một tag cụ thể</em> vào thư mục base trong Git, vá bằng overlay như mục 3.</p>
<pre><code class="language-bash">kubectl kustomize overlays/lab | grep -n kubelet-insecure-tls
kubectl diff -k overlays/lab
kubectl apply -k overlays/lab
kubectl -n kube-system rollout status deployment/metrics-server
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh đầu in đúng một dòng chứa <code>--kubelet-insecure-tls</code>; <code>kubectl diff -k</code> in phần khác biệt giữa Git và cụm (cụm trống thì là toàn bộ đối tượng sẽ tạo; lệnh này thoát với mã 1 khi CÓ khác biệt — đó là hành vi bình thường); <code>rollout status</code> kết thúc bằng thông báo deployment đã rollout thành công; <code>kubectl top nodes</code> in một dòng mỗi node với cột CPU và MEMORY (có thể mất khoảng một phút đầu mới có số). <strong>Đạt khi:</strong> <code>kubectl top nodes</code> in được số liệu cho cả 3 node.</p></div>

<h4>5.2 Ingress / Gateway controller</h4>
<p>Toàn bộ chuỗi chọn controller, ghim phiên bản, cài Helm, kiểm GatewayClass và vận hành đã ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> — không lặp. Phần của bài này là vòng đời: bài 6.5 kể rằng Ingress NGINX đã được dự án thông báo ngừng bảo trì sau tháng 03/2026. Đó là bài học tổng quát: <em>add-on có vòng đời riêng, và nó có thể kết thúc mà cụm của bạn không đổi gì</em>. Sổ kiểm kê (mục 6) phải có cột "còn được bảo trì không".</p>

<h4>5.3 cert-manager — chứng chỉ cho ứng dụng, tự gia hạn</h4>
<p>cert-manager là add-on mà chính nó <em>thêm đối tượng mới vào API</em> (CRD): <code>ClusterIssuer</code> (nơi xin chứng chỉ) và <code>Certificate</code> (đơn xin: tên miền nào, sống bao lâu, lưu vào Secret nào). Trang cài đặt chính thức (đọc 11/12/2026) dùng <code>--set crds.enabled=true</code> để Helm cài CRD kèm; trang cũng ghi bản trước v1.15.0 không giữ CRD khi gỡ (từ bản sau có giá trị <code>crds.keep</code> để quyết định giữ hay xoá — xem bẫy ở mục 4). Điểm cho quản trị viên: <strong>giá trị cấu hình của add-on có thể đổi tên giữa các bản</strong> — luôn đọc <code>helm show values</code> đúng phiên bản bạn ghim chứ đừng chép lệnh từ bài blog cũ.</p>
<pre><code class="language-yaml">apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: labflow-selfsigned
spec:
  selfSigned: {}
---
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: labflow-web
  namespace: labflow
spec:
  secretName: labflow-web-tls
  dnsNames:
  - labflow.example.test
  duration: 2160h
  renewBefore: 360h
  issuerRef:
    name: labflow-selfsigned
    kind: ClusterIssuer</code></pre>
<p>Tài liệu cert-manager ghi giá trị mặc định của <code>spec.duration</code> là 90 ngày; khi không đặt <code>renewBefore</code>, chứng chỉ được gia hạn khi đi qua 2/3 thời hạn. Bài đặt tường minh cả hai (<code>2160h</code> và <code>360h</code>) để người đọc thấy ngay. Mô phỏng nhỏ dưới đây dùng <code>openssl</code> thật tạo chứng chỉ 90 ngày, rồi tính thời điểm gia hạn theo nghĩa của trường <code>renewBefore</code> (hạn trừ khoảng đó):</p>
<div class="out">đọc được: ClusterIssuer/labflow-selfsigned
đọc được: Certificate/labflow-web
duration=2160h (90 ngày)  renewBefore=360h (15 ngày)  hợp lệ vì duration &gt; renewBefore: true
subject=CN=labflow.example.test
notBefore=Dec 10 17:52:01 2026 GMT
notAfter=Mar 10 17:52:01 2027 GMT
    DNS:labflow.example.test
tổng đời chứng chỉ: 90 ngày
cert-manager sẽ cố gia hạn từ ngày thứ 75 (còn 15 ngày trước khi hết hạn)
khoảng đệm: nếu lần gia hạn tự động lỗi, bạn còn 15 ngày để phát hiện và sửa trước khi chứng chỉ hết hạn</div>
<p>Hai ý. Chứng chỉ chỉ sống 90 ngày nên nếu cert-manager hỏng, bạn có <em>ngày</em>, không phải <em>năm</em>, để phát hiện — tệ hơn chứng chỉ kubeadm (1 năm), nên cần cảnh báo trước hạn — cùng nguyên tắc "báo trước 30 ngày" ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>; cách dựng cảnh báo cụ thể nằm ở khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>. Và cert-manager chạy cả một <em>webhook</em> (cổng gọi ngược: apiserver hỏi nó trước khi nhận <code>Certificate</code>) — webhook chết có thể chặn việc tạo đối tượng; cơ chế và cách phòng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>.</p>
<pre><code class="language-bash">kubectl create namespace labflow
kubectl apply -f cert-manager.yaml
kubectl get certificate -n labflow
kubectl describe certificate labflow-web -n labflow
kubectl get secret labflow-web-tls -n labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> sau <code>apply</code>, hai dòng <code>created</code> (ClusterIssuer và Certificate); <code>get certificate</code> có dòng <code>labflow-web</code> với cột READY chuyển thành <code>True</code> sau vài giây (nếu apply báo lỗi gọi webhook, chờ pod của cert-manager sẵn sàng rồi chạy lại); <code>describe</code> có mục Events ghi việc đã cấp chứng chỉ; Secret <code>labflow-web-tls</code> tồn tại. <strong>Đạt khi:</strong> READY = True và Secret có mặt.</p></div>

<h3>6. Ghim phiên bản: ghim cái gì, ở đâu</h3>
<p>"Ghim" (pin) là ghi cứng phiên bản để hai lần cài cách nhau một tháng ra <em>cùng</em> một kết quả. Chữ <code>latest</code> hay một khoảng như <code>~1.3</code> làm ngược lại: nó cho phép thế giới bên ngoài đổi cụm của bạn mà không qua review. Có ít nhất bốn tầng cần ghim:</p>
<table><thead><tr><th>Tầng</th><th>Ghim bằng</th><th>Không ghim thì</th></tr></thead><tbody>
<tr><td>Chart</td><td><code>helm … --version 1.2.3</code>; trong chart bao: <code>version:</code> cố định + <code>Chart.lock</code></td><td>Lệnh cài hôm nay và tháng sau ra hai chart khác nhau</td></tr>
<tr><td>Ảnh container</td><td>Tag cụ thể (hoặc digest) trong values/overlay (<code>images:</code> của Kustomize)</td><td>Pod khởi động lại kéo ảnh khác; không tái dựng được sự cố</td></tr>
<tr><td>CRD</td><td>Tệp CRD nằm trong Git, áp riêng, có bước nâng riêng</td><td>Controller mới và CRD cũ lệch nhau (bẫy ở mục 4)</td></tr>
<tr><td>Manifest tải về</td><td>URL chứa tag cụ thể, hoặc tệp đã vendor vào Git — không dùng <code>latest</code></td><td>Cái bạn áp là cái người khác đang phát hành hôm nay</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Góc kẻ xấu — kéo thẳng từ Internet vào cụm.</strong> Một lệnh <code>kubectl apply -f https://…/latest/…</code> nghĩa là bất cứ ai kiểm soát được URL đó (hoặc tài khoản phát hành của dự án) có thể đưa YAML tuỳ ý — kể cả ClusterRole <code>cluster-admin</code> — vào cụm của bạn vào lần chạy kế tiếp. Add-on còn chạy với quyền cao (controller đọc Secret toàn cụm, CNI sửa luật mạng của node). Phòng: ghim phiên bản, <em>vendor</em> (chép) manifest/chart vào Git, đọc diff khi đổi phiên bản như đọc code, và dùng sổ kiểm kê để biết cụm nào chạy gì khi có thông báo lỗ hổng. Bài 6.5 kể một ví dụ có tên (CVE-2025-1974 của ingress-nginx); điểm chung là: không biết mình đang chạy bản nào thì không vá được.</p></div>
<p>Sổ kiểm kê là một tệp YAML trong Git, nằm cạnh cấu hình kubeadm. Dưới đây là tệp của cụm LabFlow — <strong>số phiên bản và khoảng tương thích đều là số tự đặt để minh hoạ</strong>, không phải của sản phẩm thật (số thật phải lấy từ bảng tương thích của chính add-on):</p>
<pre><code class="language-yaml"># SỔ KIỂM KÊ ADD-ON của cụm LabFlow (nằm trong Git cùng cấu hình kubeadm).
# ⚠ Mọi số phiên bản và khoảng tương thích dưới đây là SỐ TỰ ĐẶT để minh hoạ — không phải số của sản phẩm thật.
# Số thật phải lấy từ bảng tương thích do chính từng add-on công bố.
cluster:
  name: labflow
  kubernetes: "1.35"
addons:
- name: coredns
  owner: kubeadm
  how: kubeadm upgrade apply
- name: kube-proxy
  owner: kubeadm
  how: kubeadm upgrade apply
- name: cni
  owner: admin
  how: helm
  chart: cni-chart
  version: "2.0.0"
  supports: { min: "1.33", max: "1.35" }
  next: { version: "2.1.0", supports: { min: "1.34", max: "1.37" } }
- name: metrics-server
  owner: admin
  how: kustomize
  image: registry.k8s.io/metrics-server/metrics-server:v0.7.2
  supports: { min: "1.27", max: "1.37" }
- name: ingress-controller
  owner: admin
  how: helm
  chart: ingress-chart
  version: "1.4.0"
  supports: { min: "1.32", max: "1.36" }
  next: { version: "1.5.0", supports: { min: "1.35", max: "1.38" } }
- name: cert-manager
  owner: admin
  how: helm
  chart: cert-manager-chart
  version: "~1.3"
  supports: { min: "1.30", max: "1.37" }
- name: csi-driver
  owner: admin
  how: manifest
  image: registry.example.com/csi-driver:latest
  supports: { min: "1.30", max: "1.35" }
  next: { version: "3.2.0", supports: { min: "1.35", max: "1.37" } }</code></pre>
<p>Mô phỏng sau đọc <em>chính tệp này</em> (không phải Kubernetes thật) và kiểm hai thứ: add-on nào do kubeadm lo, add-on nào của bạn đã ghim chưa. Nó giữ quy tắc "ghim = phiên bản cố định" và bỏ qua việc kiểm bản có thật trong registry.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Kubernetes thật): đọc CHÍNH tệp addons.yaml và kiểm "đã ghim chưa" + "ai lo".
// Quy tắc giữ: chart/ảnh phải có phiên bản CỐ ĐỊNH (Helm --version nhận ràng buộc, nên ~1.3 vẫn trôi; ảnh :latest không tái dựng được).
// BỎ QUA: không đọc registry/repo thật, không biết bản nào thực sự tồn tại.
import fs from 'node:fs';
import yaml from 'js-yaml';
const inv = yaml.load(fs.readFileSync('chay/cka-11-1-addon-helm-kustomize/addons.yaml', 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm sổ kiểm kê add-on của cụm ' + inv.cluster.name + ' (Kubernetes ' + inv.cluster.kubernetes + ')');
const chinh = /^v?&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/;
let loi = 0;
for (const a of inv.addons) {
  const van = [];
  if (a.owner === 'kubeadm') { console.log(&#96;&#36;{a.name.padEnd(19)} owner=kubeadm   → đi theo "&#36;{a.how}", không cần ghim riêng&#96;); continue; }
  if (a.version !== undefined &amp;&amp; !chinh.test(a.version)) van.push(&#96;phiên bản chart "&#36;{a.version}" là KHOẢNG, không cố định&#96;);
  if (a.image) { const tag = a.image.split(':').pop(); if (tag === 'latest' || !a.image.includes(':')) van.push(&#96;ảnh dùng tag "&#36;{tag}" — không tái dựng được&#96;); }
  if (a.how === 'helm' &amp;&amp; a.version === undefined) van.push('thiếu version');
  loi += van.length;
  console.log(&#96;&#36;{a.name.padEnd(19)} owner=admin     cách=&#36;{a.how.padEnd(9)} &#36;{van.length ? '✗ ' + van.join('; ') : '✓ đã ghim'}&#96;);
}
console.log(&#96;&#92;nTổng số vấn đề ghim: &#36;{loi}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm sổ kiểm kê add-on của cụm labflow (Kubernetes 1.35)
coredns             owner=kubeadm   → đi theo "kubeadm upgrade apply", không cần ghim riêng
kube-proxy          owner=kubeadm   → đi theo "kubeadm upgrade apply", không cần ghim riêng
cni                 owner=admin     cách=helm      ✓ đã ghim
metrics-server      owner=admin     cách=kustomize ✓ đã ghim
ingress-controller  owner=admin     cách=helm      ✓ đã ghim
cert-manager        owner=admin     cách=helm      ✗ phiên bản chart "~1.3" là KHOẢNG, không cố định
csi-driver          owner=admin     cách=manifest  ✗ ảnh dùng tag "latest" — không tái dựng được

Tổng số vấn đề ghim: 2</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã có phiên bản" chưa chắc là "đã ghim".</strong> <code>~1.3</code> nhìn như có số nhưng là khoảng; <code>:latest</code> thì tag chữ nào cũng đổi được. Cả hai đều lọt qua con mắt lướt nhanh. Đưa bộ kiểm như trên vào CI để lỗi hiện ra khi mở pull request, không phải khi sự cố.</p></div>

<h3>7. Nâng add-on cùng nhịp với cụm</h3>
<p>Kubernetes phát hành bản minor mới theo nhịp đều và mỗi bản minor được vá khoảng một năm (trang kubernetes.io/releases, đọc 08/12/2026); kubeadm chỉ nâng từng bản minor một (trang Upgrading kubeadm clusters). Vì vậy một cụm sống lâu đi qua nhiều "bước". Mỗi add-on công bố khoảng bản Kubernetes nó hỗ trợ, và khoảng đó <em>không</em> trượt theo cụm của bạn. Nhiệm vụ "nâng cùng nhịp" là: <strong>trước mỗi bước nâng cụm, kiểm mọi add-on còn nằm trong khoảng hỗ trợ ở bản đích; cái nào không thì nâng add-on TRƯỚC</strong> (điều kiện của "nâng trước" nằm ở quy tắc ngay dưới).</p>
<div class="callout warn"><p><strong>Quy tắc cốt lõi — bản add-on mới phải hỗ trợ CẢ bản cụm hiện tại LẪN bản đích.</strong> Nâng add-on trước nghĩa là có một khoảng thời gian add-on mới chạy trên cụm <em>cũ</em>; sau đó cụm mới lên bản đích. Vậy bản add-on mới phải có <code>min ≤ bản cụm hiện tại</code> và <code>bản đích ≤ max</code>. Ví dụ với số tự đặt trong sổ: cụm 1.35 → 1.36, cni 2.1.0 hỗ trợ 1.34–1.37: 1.34 ≤ 1.35 và 1.36 ≤ 1.37 nên nâng trước được. Nếu bản 2.1.0 chỉ hỗ trợ 1.36–1.38 thì <code>min</code> 1.36 &gt; 1.35: nó không chạy nổi trên cụm hiện tại, không nâng trước được. Khi không có bản nào thoả cả hai đầu, chỉ còn hai đường: (a) <strong>nâng cụm trước</strong> — chỉ được nếu bản add-on cũ vẫn chịu được bản đích; hoặc (b) <strong>cửa sổ downtime có báo trước</strong> — nâng cụm rồi nâng add-on ngay sau, add-on hỏng tạm trong lúc đó. Mô phỏng ở dưới kiểm đúng điều kiện này (dòng <code>minor(s.next.supports.min) &lt;= m - 1</code>).</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc sổ + bảng tương thích</span><span class="lz-d">Với bản đích, add-on nào hết khoảng hỗ trợ? Ghi vào pull request.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nâng add-on cần nâng trước</span><span class="lz-d">Thử ở cụm kind/staging; chờ release sẵn sàng; kiểm chức năng thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nâng cụm một minor</span><span class="lz-d">Theo bài 3.2: control plane, rồi từng worker (drain/uncordon). CoreDNS và kube-proxy đi theo kubeadm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm sau nâng</span><span class="lz-d">DNS, mạng pod, <code>kubectl top</code>, cổng vào, một ứng dụng thật. Cấu hình add-on có dựa nhãn/API đã đổi không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Cập nhật sổ</span><span class="lz-d">Ghi bản mới và ngày. Lặp lại cho bước minor kế tiếp.</span></div>
</div>
<p>Mô phỏng dưới đây đọc cùng <code>addons.yaml</code>, nâng giả định từ 1.35 lên 1.37 <em>từng bước một</em>, và in add-on nào phải nâng trước ở bước nào. Quy tắc giữ: kubeadm nâng từng minor; add-on chạy được nếu bản đích nằm trong khoảng <code>supports</code> do add-on công bố. Bỏ qua: CRD, API bị gỡ, tham số riêng của từng add-on.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Kubernetes thật): lập kế hoạch nâng cụm 1.35 → 1.37 và chỉ ra add-on nào phải nâng TRƯỚC.
// Quy tắc giữ: kubeadm chỉ nâng từng bản minor một (https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/);
// một add-on chạy được trên bản Kubernetes mới nếu bản đó nằm trong khoảng "supports" do CHÍNH add-on công bố.
// Các con số supports trong addons.yaml là số TỰ ĐẶT. BỎ QUA: CRD, API bị gỡ, cấu hình cụ thể của từng add-on.
import fs from 'node:fs';
import yaml from 'js-yaml';
const inv = yaml.load(fs.readFileSync('chay/cka-11-1-addon-helm-kustomize/addons.yaml', 'utf8'));
const minor = (v) =&gt; Number(v.split('.')[1]);
const dich = minor(process.argv[2] ?? '1.37');
console.log(&#96;MÔ PHỎNG (không phải Kubernetes thật) — kế hoạch nâng &#36;{inv.cluster.kubernetes} → 1.&#36;{dich}, từng bản minor một&#96;);
const tu = { ...Object.fromEntries(inv.addons.filter((a) =&gt; a.owner === 'admin').map((a) =&gt; [a.name, a])) };
const hienTai = Object.fromEntries(Object.entries(tu).map(([k, a]) =&gt; [k, { ver: a.version ?? a.image.split(':').pop(), min: minor(a.supports.min), max: minor(a.supports.max), next: a.next }]));
for (let m = minor(inv.cluster.kubernetes) + 1; m &lt;= dich; m++) {
  console.log(&#96;&#92;n== Bước nâng cụm lên 1.&#36;{m}&#96;);
  for (const [ten, s] of Object.entries(hienTai)) {
    if (m &lt;= s.max) { console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} hỗ trợ tới 1.&#36;{s.max} → ✓ đủ chạy sau bước này&#96;); continue; }
    if (s.next &amp;&amp; minor(s.next.supports.max) &gt;= m &amp;&amp; minor(s.next.supports.min) &lt;= m - 1) {
      console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} chỉ tới 1.&#36;{s.max} → ✗ NÂNG TRƯỚC lên &#36;{s.next.version} (hỗ trợ 1.&#36;{minor(s.next.supports.min)}–1.&#36;{minor(s.next.supports.max)}, chạy được cả trước lẫn sau bước)&#96;);
      Object.assign(s, { ver: s.next.version, min: minor(s.next.supports.min), max: minor(s.next.supports.max), next: undefined });
    } else console.log(&#96;  &#36;{ten.padEnd(19)} &#36;{s.ver.padEnd(8)} chỉ tới 1.&#36;{s.max} → ✗ KHÔNG có bản đủ rộng — chặn nâng cụm, phải tìm bản mới hoặc thay add-on&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kế hoạch nâng 1.35 → 1.37, từng bản minor một

== Bước nâng cụm lên 1.36
  cni                 2.0.0    chỉ tới 1.35 → ✗ NÂNG TRƯỚC lên 2.1.0 (hỗ trợ 1.34–1.37, chạy được cả trước lẫn sau bước)
  metrics-server      v0.7.2   hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  ingress-controller  1.4.0    hỗ trợ tới 1.36 → ✓ đủ chạy sau bước này
  cert-manager        ~1.3     hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  csi-driver          latest   chỉ tới 1.35 → ✗ NÂNG TRƯỚC lên 3.2.0 (hỗ trợ 1.35–1.37, chạy được cả trước lẫn sau bước)

== Bước nâng cụm lên 1.37
  cni                 2.1.0    hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  metrics-server      v0.7.2   hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  ingress-controller  1.4.0    chỉ tới 1.36 → ✗ NÂNG TRƯỚC lên 1.5.0 (hỗ trợ 1.35–1.38, chạy được cả trước lẫn sau bước)
  cert-manager        ~1.3     hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này
  csi-driver          3.2.0    hỗ trợ tới 1.37 → ✓ đủ chạy sau bước này</div>
<p>Đọc kết quả như một người sắp đổi giờ làm việc: bước 1.36 đã có hai add-on phải nâng trước (cni và csi-driver), bước 1.37 lại thêm một (ingress-controller). Nếu bạn chỉ nhìn bước 1.37 từ xa, bạn sẽ bị bất ngờ hai lần. Lý do nâng cụm đều đặn từng bản minor, thay vì để dồn nhiều năm, cũng nằm ở đây: càng chờ lâu, càng nhiều add-on cùng hết hạn hỗ trợ một lúc, và có thể không có bản nào trùm được cả hai đầu.</p>
<p><strong>Helm khi nâng.</strong> Lệnh quản trị viên dùng: <code>helm upgrade --install</code> (cài nếu chưa có, nâng nếu có) với <code>--version</code> cố định, <code>-f values.yaml</code> lấy từ Git, <code>--wait</code> chờ tài nguyên sẵn sàng. Cẩn thận với <code>--reuse-values</code> (dùng lại giá trị của lần trước): giá trị mặc định <em>mới</em> của chart sẽ không được áp — thường người ta dựng lại từ tệp trong Git thay vì tái dùng. Helm 3.19 trên máy soạn có <code>--atomic</code>; trang tài liệu Helm hiện hành (đọc 11/12/2026, hiển thị bản 4.3.3) ghi Helm 4 đã ra, dùng <code>--rollback-on-failure</code> thay cho <code>--atomic</code> — cờ cũ vẫn chạy nhưng in cảnh báo deprecated. Công ty bạn dùng bản Helm nào thì đọc <code>helm upgrade --help</code> của bản đó.</p>
<pre><code class="language-bash">helm get values cert-manager -n cert-manager -o yaml
helm upgrade cert-manager oci://quay.io/jetstack/charts/cert-manager --version MOI --namespace cert-manager -f values-cert-manager.yaml --wait --timeout 5m
helm history cert-manager -n cert-manager
helm rollback cert-manager 1 -n cert-manager --wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> <code>helm upgrade</code> kết thúc với STATUS <code>deployed</code> và REVISION tăng lên 2; <code>helm history</code> có hai dòng — revision 1 ở trạng thái superseded, revision 2 ở deployed; <code>helm rollback … 1</code> tạo revision 3 có nội dung của revision 1. Thay <code>MOI</code> bằng bản bạn đã đọc trong bảng tương thích. <strong>Đạt khi:</strong> sau rollback các pod cert-manager vẫn Running và <code>kubectl get certificate -n labflow</code> vẫn READY.</p></div>

<h3>8. Cấu hình add-on cũng bị nâng cấp cụm làm hỏng</h3>
<p>Không chỉ <em>bản</em> add-on, mà cả <em>cấu hình</em> add-on có thể gắn chặt vào chi tiết của một bản Kubernetes. Ví dụ có nguồn: sự cố ngày 14/03/2023 (Pi Day) của Reddit sau khi nâng cụm 1.23 → 1.24 — nhãn node <code>node-role.kubernetes.io/master</code> không còn nên một cấu hình mạng (Calico) chọn nhầm. Chi tiết đã kể ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; bài học thêm cho bài này: cấu hình add-on <em>nằm trong Git của bạn</em>, nên nó là phần của quy trình trước-nâng-cấp. Thêm vào danh sách kiểm: tìm trong values và overlay mọi nhãn, taint, tên API hay cờ có dạng gắn với bản Kubernetes, rồi đối chiếu ghi chú phát hành của bản đích. Bản đầy đủ câu chuyện nằm trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>.</p>

<h3>9. Chạy thử từng bước</h3>
<p><strong>Phần A — trên máy bạn (chỉ cần Node 22+, <code>helm</code> và <code>kubectl</code> bản client, không cần cụm).</strong> Dựng thư mục <code>lab-11-1</code> và chép các tệp trong bài (<code>kustomize/…</code>, <code>chart/…</code>, <code>addons.yaml</code>, <code>03-kiem-ghim.mjs</code>, <code>04-nhip-nang-cap.mjs</code>); hai script cần <code>js-yaml</code> (<code>npm install js-yaml@4</code> trong thư mục đó) và dòng đầu của chúng đọc <code>chay/cka-11-1-addon-helm-kustomize/addons.yaml</code> — sửa đường dẫn đó thành nơi bạn đặt tệp. Sau đó:</p>
<pre><code class="language-bash">kubectl kustomize kustomize/overlays/lab
helm dependency update chart/labflow-platform
helm template r chart/labflow-platform -n kube-system --include-crds
node 03-kiem-ghim.mjs
node 04-nhip-nang-cap.mjs 1.37</code></pre>
<div class="callout warn"><p><strong>Cần thấy trên máy bạn:</strong> lệnh đầu in hai tài liệu YAML (Service và Deployment) trong đó Deployment có <code>--kubelet-insecure-tls</code> cuối danh sách <code>args</code>; <code>helm dependency update</code> tạo <code>Chart.lock</code> và <code>charts/mini-metrics-1.2.0.tgz</code>; <code>helm template</code> in ba tài liệu, một trong số đó là CustomResourceDefinition; hai script Node in kết quả giống output trong bài (chỉ thời gian trong <code>Chart.lock</code> khác). <strong>Đạt khi:</strong> bạn tự giải thích được vì sao CRD biến mất khi bỏ <code>--include-crds</code>.</p></div>
<p><strong>Phần B — trên cụm kubeadm 3 máy ảo (dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>).</strong> Làm lần lượt các khối lệnh ở mục 4, 5.1 và 5.3. Thứ tự gợi ý: metrics-server bằng Kustomize → cert-manager bằng Helm → Certificate thử → chạy <code>helm upgrade</code> lên một bản nhỏ hơn bản mới nhất rồi lên bản mới nhất → <code>helm rollback</code>. Mỗi bước chỉ dừng khi tiêu chí "Đạt khi" của khối đó đúng.</p>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Đề (gợi ý 6 phút).</strong> Trong thư mục chứa chart <code>labflow-platform</code> (đã chạy <code>helm dependency update</code>): (1) render chart cho release tên <code>platform</code> vào namespace <code>kube-system</code> với 3 replica cho <code>mini-metrics</code> và tag ảnh <code>v0.0.1-demo</code>; (2) ghi kết quả vào <code>dap-an.yaml</code>; (3) cho biết CRD có nằm trong tệp không và vì sao.</p></div>
<p><strong>Lời giải.</strong> Lệnh imperative (đúng dòng đã chạy thật ở demo chấm bên dưới), rồi kiểm:</p>
<pre><code class="language-bash">helm template platform labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo &gt; dap-an.yaml
grep -c CustomResourceDefinition dap-an.yaml</code></pre>
<p>Lệnh <code>grep</code> in <code>0</code>: không có CRD vì không thêm <code>--include-crds</code> (mục 4). Script chấm dưới đây chạy đúng lời giải trên (<code>helm template</code> thật) rồi chấm ba tiêu chí bằng js-yaml:</p>
<div class="out">$ helm template platform labflow-platform -n kube-system --set mini-metrics.replicas=3 --set mini-metrics.image.tag=v0.0.1-demo &gt; dap-an.yaml
ĐẠT  replicas = 3
ĐẠT  ảnh tag v0.0.1-demo
ĐẠT  namespace kube-system
điểm: 3/3</div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com không có cụm, nên không có add-on theo nghĩa Kubernetes. Nhưng "add-on" có bản tương đương: nginx đứng trước, PostgreSQL và Redis chạy trong Docker, cơ chế gia hạn TLS của reverse proxy, các ảnh kéo từ registry. Ghim phiên bản ở đó là tag ảnh Docker; "sổ kiểm kê" là tệp Compose cộng script <code>deploy-nha.sh</code>; "nâng cấp" là kéo ảnh mới và tráo. Điều cuongthai.com đã học bằng đau: bản build xanh không có nghĩa chạy được (sự cố 18/08/2026, API 502 khoảng bảy phút) — đúng tinh thần "kiểm chức năng sau nâng", bước 4 ở mục 7.</p>
<p>Khi nào một VPS + Compose + script vẫn đủ? Khi bạn có vài dịch vụ, một máy, và việc "ghim tag ảnh trong Compose" là toàn bộ nhu cầu. Khi nào đáng dùng Helm/Kustomize? Khi cùng một add-on phải chạy trên <em>nhiều cụm</em> hoặc nhiều môi trường với khác biệt nhỏ, khi cần quay lui có lịch sử, khi nhiều người cùng đổi cấu hình và cần review diff — tức đúng bài toán của một đội vận hành cụm, không phải của một VPS.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Sổ kiểm kê add-on trong Git</strong> cho mỗi cụm: tên, cách cài (Helm/Kustomize/manifest), phiên bản đã ghim, người sở hữu, khoảng Kubernetes hỗ trợ, ngày xem lần cuối. Khi có thông báo lỗ hổng, bạn trả lời được "cụm nào dính" trong vài phút.</li>
<li><strong>Cấu hình qua pull request</strong>: values và overlay nằm trong Git, ai đổi gì có người duyệt; CI render (<code>helm template</code>, <code>kubectl kustomize</code>) và kiểm trường cần đổi để bắt lỗi như bẫy "patch trỏ sai tên".</li>
<li><strong>Nâng add-on theo lịch gắn với lịch nâng cụm</strong>, thử ở staging; thay đổi trên cụm sản xuất qua change request, có cửa sổ bảo trì và kế hoạch quay lui (<code>helm rollback</code> hoặc commit trước).</li>
<li><strong>Cụm managed</strong>: nhà cung cấp lo control plane, nhưng đội vẫn giữ sổ kiểm kê add-on, đọc ma trận tương thích trước mỗi lần nâng.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> thường được giao đọc chứ chưa sửa: <code>helm list -A</code>, <code>kubectl get deploy -A</code> để biết cụm đang chạy add-on nào, bản nào; so với tệp trong Git; ghi lệch (nếu có) và hỏi người sở hữu — <em>không</em> chạy <code>helm upgrade</code> lên cụm khách hàng khi chưa có chỉ dẫn.</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Helm và Kustomize khác nhau thế nào? Khi nào dùng cái nào?"</strong> Mẫu: Helm là trình quản lý gói có template và lưu release/lịch sử trong cụm — hợp add-on lớn có chart chính thức; Kustomize không template, vá YAML có sẵn bằng base và overlay — hợp khi cần đổi vài dòng hoặc quản lý cấu hình riêng; hai cái kết hợp được. <em>Đào sâu:</em> "Vì sao Kustomize không cần template?" — vì overlay là YAML hợp lệ vá lên YAML hợp lệ. <em>Lỗi hay gặp:</em> nói "Kustomize đơn giản hơn nên tốt hơn" mà không nêu được thứ nó thiếu (không có release/rollback).</p>
<p><strong>(Intern/fresher) "Vì sao phải ghim phiên bản chart?"</strong> Mẫu: để hai lần cài ra cùng một kết quả và để việc đổi phiên bản đi qua review; không ghim thì lệnh cài hôm nay khác tháng sau. <em>Đào sâu:</em> "Ghim chart là đủ chưa?" — chưa: còn tag ảnh, CRD, manifest tải về. <em>Lỗi hay gặp:</em> nghĩ <code>~1.3</code> hay <code>latest</code> là ghim.</p>
<p><strong>(1–2 năm) "Nâng cụm minor tới, add-on làm sao?"</strong> Mẫu: đọc bảng tương thích của từng add-on cho bản đích, nâng trước cái hết hỗ trợ, nâng cụm từng minor, kiểm chức năng, cập nhật sổ kiểm kê; CoreDNS và kube-proxy đi theo kubeadm. <em>Đào sâu:</em> "Nếu không có bản add-on nào hỗ trợ cả bản cụm cũ lẫn mới?" — đó là lúc phải lên kế hoạch cửa sổ downtime hoặc thay add-on; vì vậy không để dồn nhiều năm. <em>Lỗi hay gặp:</em> chỉ nhìn bản cụm mà quên add-on.</p>
<p><strong>(3+ năm) "Helm không nâng CRD trong <code>crds/</code> — bạn xử lý quy trình nâng một operator thế nào? Còn chart đặt CRD trong templates thì sao?"</strong> Mẫu: trước hết xác định chart đặt CRD ở đâu. Với <code>crds/</code>: tách CRD thành bước riêng (chart CRD riêng hoặc áp tệp CRD từ Git theo đúng bản trước khi nâng chart), kiểm tương thích CRD cũ-mới với đối tượng đang có, thử ở staging, có kế hoạch quay lui. Với <code>templates/</code> (cert-manager, <code>crds.enabled=true</code>): <code>helm upgrade</code> có nâng CRD, nhưng <code>helm uninstall</code> có thể xoá CRD cùng mọi đối tượng — nên kiểm <code>crds.keep</code> (hoặc chính sách giữ tương đương) và <code>helm get manifest</code> trước khi gỡ. Không bao giờ gỡ CRD khi còn đối tượng. <em>Đào sâu:</em> "Gỡ CRD thì chuyện gì xảy ra với các đối tượng?" — chúng bị xoá theo (xem 11.2). <em>Lỗi hay gặp:</em> tin <code>helm upgrade</code> đã nâng hết CRD — chỉ đúng khi CRD nằm trong <code>templates/</code>; với <code>crds/</code> thì CRD vẫn là bản cũ; hoặc ngược lại, tin <code>helm uninstall</code> không bao giờ đụng CRD.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài kế tiếp: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2 — CRD và operator</a> (gỡ CRD thì mất đối tượng); <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a> (webhook của add-on chết thì sao).</li>
<li>Nâng cụm và drain: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>; lệch phiên bản: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>; tệp cấu hình kubeadm trong Git: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>.</li>
<li>Helm, Kustomize từ gốc và GitOps: khoá <a href="/courses/kubernetes">Kubernetes</a> (7.1, 4.4, 7.2 — đang soạn); đưa cả cụm vào mã bằng Terraform/Ansible: khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn).</li>
<li>Theo dõi add-on có sống không (Prometheus, cảnh báo): khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</li>
<li>Lab và mốc dự án chương này: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-4-lab">11.4</a>.</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 11</h3>
<div class="note-ct"><p>Mốc 11 của "Cụm LabFlow tự quản trị" là: add-on cài qua Helm/Kustomize + một chính sách admission. Từ bài này, bạn đã có phần đầu: một thư mục <code>addons/</code> trong Git chứa <code>addons.yaml</code> (sổ kiểm kê), overlay metrics-server ghim bản, và Helm values của cert-manager ghim <code>--version</code>. Chính sách admission sẽ thêm ở 11.3; bài 11.4 gộp thành một mốc nộp được.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>lab-11-1</code>, chép bộ tệp Kustomize của mục 3. Chạy <code>kubectl kustomize overlays/lab</code> và tìm <code>--kubelet-insecure-tls</code> trong kết quả.</li>
<li>Sửa overlay <code>prod</code> cố tình gõ sai tên Deployment. Chạy lại, quan sát: lệnh có báo lỗi không? replicas ra sao? Sửa lại cho đúng.</li>
<li>Chép chart <code>labflow-platform</code> + <code>mini-metrics</code>. Chạy <code>helm dependency update</code>, rồi <code>helm template</code> hai lần: có và không có <code>--include-crds</code>. Đếm số tài liệu YAML.</li>
<li>Chép <code>addons.yaml</code> và <code>03-kiem-ghim.mjs</code>. Chạy; sửa hai add-on bị báo (đổi <code>~1.3</code> thành một phiên bản cố định, đổi <code>latest</code> thành tag cụ thể) cho tới khi tổng số vấn đề bằng 0.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 bạn thấy lệnh thoát thành công mà replicas không đổi (và nói được vì sao), bước 3 hai lần render khác nhau đúng một tài liệu CRD, bước 4 in <code>Tổng số vấn đề ghim: 0</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">add-on (thành phần cài thêm)</span><span class="v">Phần cụm không do kubeadm cài hộ (trừ CoreDNS, kube-proxy): CNI, metrics-server, controller…</span></div>
<div class="kv"><span class="k">chart (gói Helm)</span><span class="v">Bộ manifest có template và tham số, kèm Chart.yaml và values.yaml.</span></div>
<div class="kv"><span class="k">release (bản cài có tên)</span><span class="v">Một lần cài chart vào cụm; Helm lưu lịch sử revision của nó.</span></div>
<div class="kv"><span class="k">values (giá trị tham số)</span><span class="v">Tham số của chart; ghi đè bằng -f hoặc --set.</span></div>
<div class="kv"><span class="k">base / overlay (nền / lớp phủ)</span><span class="v">Kustomize: manifest gốc nguyên vẹn / thư mục chỉ khai phần khác.</span></div>
<div class="kv"><span class="k">pin (ghim phiên bản)</span><span class="v">Ghi cứng phiên bản để cài lại ra cùng kết quả.</span></div>
<div class="kv"><span class="k">CRD (định nghĩa tài nguyên tuỳ biến)</span><span class="v">Thêm loại đối tượng mới vào API; CRD trong <code>crds/</code> Helm chỉ cài, không nâng cấp hay xoá; CRD trong <code>templates/</code> đi theo vòng đời release.</span></div>
<div class="kv"><span class="k">umbrella chart (chart bao)</span><span class="v">Chart của bạn khai các chart khác làm phụ thuộc và ghim bản từng cái.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>kubeadm lo CoreDNS và kube-proxy; mọi add-on còn lại (CNI, metrics-server, controller, cert-manager, CSI) là của bạn.</li>
<li>Kustomize vá YAML có sẵn bằng base + overlay, nhưng patch trỏ sai tên thì im lặng — luôn đọc kết quả render.</li>
<li>Helm quản lý release và lịch sử; CRD trong <code>crds/</code> chỉ được cài, không nâng và không xoá (nâng CRD là bước riêng), còn CRD trong <code>templates/</code> (như cert-manager với <code>crds.enabled=true</code>) bị nâng — và có thể bị xoá — theo release.</li>
<li>Ghim bốn tầng: chart, ảnh, CRD, manifest tải về; <code>latest</code> và khoảng <code>~1.3</code> không phải ghim.</li>
<li>Trước mỗi bước nâng cụm minor, kiểm mọi add-on còn nằm trong khoảng hỗ trợ; cái nào hết thì nâng trước.</li>
<li>cert-manager cấp chứng chỉ cho ứng dụng (90 ngày mặc định), không thay <code>kubeadm certs</code> của control plane.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions (best practices)</span><span class="lc-sub">Trang chính thức: vì sao Helm không nâng cấp hay xoá CRD trong crds/, thư mục crds/, cờ --skip-crds.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/helm/helm_upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">helm upgrade (reference)</span><span class="lc-sub">Mọi cờ của helm upgrade: --install, --version, --wait, --history-max, --reuse-values…</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Declarative Management using Kustomize</span><span class="lc-sub">Trang chính thức của Kubernetes về kustomization.yaml, base, overlay và kubectl apply -k.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/installation/helm/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">cert-manager — Installing with Helm</span><span class="lc-sub">Lệnh cài chính thức, giá trị crds.enabled và phần gỡ cài đặt.</span></span>
</a>
<a class="link-card" href="https://cert-manager.io/docs/usage/certificate/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">cert-manager — Certificate resource</span><span class="lc-sub">duration, renewBefore và giá trị mặc định của chúng.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/metrics-server" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">metrics-server (GitHub)</span><span class="lc-sub">README: bảng tương thích phiên bản, lệnh cài, cờ --kubelet-insecure-tls.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Thứ tự nâng cấp từng bản minor — nhịp mà add-on phải theo.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — CRDs and operators from the admin side: installing, upgrading and removing them safely|||11.2 — CRD và operator nhìn từ phía quản trị: cài, nâng cấp và gỡ an toàn",
      slug: "cka-11-2-crd-operator",
      type: "LESSON",
      isFreePreview: true,
      description: "CRD thêm loại đối tượng vào API cả cụm, operator là bộ điều khiển làm việc cho nó: cách cài đúng thứ tự, nâng phiên bản CRD với storedVersions, vì sao xoá CRD là xoá mọi đối tượng, và finalizer không ai gỡ làm namespace kẹt Terminating — kèm mô phỏng chạy thật, kubectl client, tác vụ kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Extending the cluster</span>
<h2>A CRD adds a new kind of object to the cluster, an operator does the work for it — and removing them in the wrong order loses data or sticks a namespace</h2>
<p class="lead">In lesson 11.1 you installed add-ons; many of them (cert-manager, monitoring stacks, storage controllers) bring a <strong>CRD</strong> and an <strong>operator</strong> with them. This lesson teaches three admin jobs: understanding what a CRD and an operator really are (so you know what lives where in the cluster), installing and upgrading them without damaging data, and removing them in the right order — because <strong>deleting a CRD deletes every object of that kind</strong>, and a <strong>finalizer</strong> nobody removes leaves a whole namespace stuck in <code>Terminating</code>.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-11-2-crd-operator/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-11-2-crd-operator/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: kube-apiserver is the single door into the cluster, state lives in etcd, and controllers are loops that compare "desired" with "actual". In this course, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">lesson 1.4</a> dissected the reconcile loop and Lease-based leader election. This lesson reuses exactly those two ideas: a CRD <em>widens the door</em>, an operator is <em>one more controller that you install yourself</em>.</p></div>
<p><strong>Everyday analogy.</strong> The building has one reception desk (kube-apiserver) that accepts only a few built-in forms: "request a room" (Pod), "request water" (Service)… A <strong>CRD</strong> is you adding a <em>new form template</em> at the desk — say, "lab booking form". The desk accepts forms, checks the template, and files them in the ledger (etcd). But <em>filing a form does not mean anyone acts on it</em>: a dedicated staff member must read the form and actually reserve the room. That staff member is the <strong>operator</strong>. A <strong>finalizer</strong> is the line written on the form: "when cancelled, do the room hand-back procedure first" — if nobody does the procedure, the cancellation never completes.</p>
<p>You do not write operators in this course — you <em>run</em> them. The admin's questions are always: which API does it add to the cluster, who runs it with what permissions, what happens to old data when its version changes, and what is lost when it is removed.</p>

<h3>2. CRD: adding a kind of object to the API</h3>
<p>A <strong>CustomResourceDefinition (CRD)</strong> is an ordinary Kubernetes object (<code>apiVersion: apiextensions.k8s.io/v1</code>) describing a new kind of object. Once you create it, kube-apiserver opens a new API path for that kind (<code>/apis/&lt;group&gt;/&lt;version&gt;/…</code>) and <code>kubectl get</code> works at once. Each object of the new kind is a <strong>custom resource (CR)</strong>. According to the <a href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">official documentation</a>, a CRD has parts you will re-read in every operator:</p>
<div class="kv-grid">
<div class="kv"><span class="k">group (API group)</span><span class="v">A DNS-style domain used as a prefix, e.g. <code>labflow.example.com</code>; the CRD name is always <code>&lt;plural&gt;.&lt;group&gt;</code>.</span></div>
<div class="kv"><span class="k">names</span><span class="v"><code>kind</code> (LabBooking), <code>plural</code> (labbookings — used in URLs and RBAC), <code>shortNames</code> (lbk — a typing shortcut).</span></div>
<div class="kv"><span class="k">scope</span><span class="v"><code>Namespaced</code> (lives inside a namespace) or <code>Cluster</code> (cluster-wide, like Node).</span></div>
<div class="kv"><span class="k">versions</span><span class="v">Each has <code>served</code> (exposed through the API?), <code>storage</code> (the version written to etcd — exactly one) and a <code>schema</code>.</span></div>
<div class="kv"><span class="k">schema</span><span class="v">OpenAPI v3: types, required fields, <code>enum</code>, <code>minimum</code>/<code>maximum</code>. In <code>apiextensions.k8s.io/v1</code> a schema is mandatory, and fields absent from the schema are dropped (pruning).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Custom resource (CR)</span><span class="lz-v">The actual form: <code>LabBooking/dat-phong-iot</code>. Users create it; it is <strong>only data</strong> in etcd until an operator reads it.</span></div>
<div class="lz-layer"><span class="lz-k">CRD (the template)</span><span class="lz-v"><strong>Cluster-scoped</strong> (a CRD belongs to no namespace). Creating/changing/deleting a CRD changes the API of the whole cluster ⇒ an administrator's job.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver</span><span class="lz-v">Authentication → authorization → admission → schema check → write to etcd (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>). A CR takes the same road as a Pod.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Stores the CRD and every CR. An etcd snapshot (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>) backs up both.</span></div>
</div>
<p>This is the lesson's sample CRD (file <code>labflow-crd.yaml</code>, read for real by js-yaml in the demo below). Note the two versions: the old <code>v1alpha1</code> marked <code>deprecated</code>, and <code>v1</code> as the <code>storage: true</code> version.</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: labbookings.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: labbookings
    singular: labbooking
    kind: LabBooking
    listKind: LabBookingList
    shortNames:
      - lbk
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                room:
                  type: string
                hours:
                  type: integer
    - name: v1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Room
          type: string
          jsonPath: .spec.room
        - name: Hours
          type: integer
          jsonPath: .spec.hours
        - name: Phase
          type: string
          jsonPath: .status.phase
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required:
                - room
                - hours
              properties:
                room:
                  type: string
                  enum: ["lab-iot", "lab-net", "lab-ai"]
                hours:
                  type: integer
                  minimum: 1
                  maximum: 4
            status:
              type: object
              properties:
                phase:
                  type: string</code></pre>
<p>And three sample CRs (<code>labbooking-mau.yaml</code>): two valid, one deliberately wrong so you see the schema reject it. The first carries a <code>finalizers</code> entry — section 7 needs it.</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-iot
  namespace: labflow-demo
  finalizers:
    - labflow.example.com/giai-phong-phong
spec:
  room: lab-iot
  hours: 2
---
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-mang
  namespace: labflow-demo
spec:
  room: lab-net
  hours: 3
---
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-sai
  namespace: labflow-demo
spec:
  room: lab-khong-co
  hours: 9</code></pre>
<p>The program below reads <em>these very two files</em> with js-yaml, checks a few CRD rules, and tries to "create" each CR. <strong>This is a simulation</strong>: it keeps the naming rule <code>&lt;plural&gt;.&lt;group&gt;</code>, exactly one <code>storage</code> version, mandatory schema, and checks <code>enum</code>/<code>minimum</code>/<code>maximum</code>; it <em>skips</em> kube-apiserver, etcd and most of OpenAPI.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
đọc được: CustomResourceDefinition/labbookings.labflow.example.com  (apiextensions.k8s.io/v1)
  ĐẠT  metadata.name == &lt;plural&gt;.&lt;group&gt;
  ĐẠT  đúng 1 phiên bản có storage: true
  ĐẠT  mọi phiên bản có schema.openAPIV3Schema (bắt buộc ở v1)
  ĐẠT  scope là Namespaced hoặc Cluster
group=labflow.example.com kind=LabBooking plural=labbookings shortNames=lbk
  version v1alpha1: served=true storage=false deprecated=true
  version v1: served=true storage=true deprecated=false

Tạo từng LabBooking (phiên bản v1) — API server sẽ kiểm theo schema:
  LabBooking/dat-phong-iot: chấp nhận  [finalizers: labflow.example.com/giai-phong-phong]
  LabBooking/dat-phong-mang: chấp nhận
  LabBooking/dat-phong-sai: TỪ CHỐI — .spec.room: "lab-khong-co" không thuộc ["lab-iot","lab-net","lab-ai"]; .spec.hours: 9 &gt; maximum 4</div>
<p><strong>Two schema keywords you will meet constantly when reading an operator's CRDs.</strong> <code>default</code> pre-fills a value when the user leaves the field out (the API server fills it; no operator needed). <code>x-kubernetes-validations</code> is a list of <strong>CEL (Common Expression Language) rules</strong>: each rule is a boolean expression over the whole object (<code>self</code>); when it is false the API server rejects the request with the given <code>message</code>. This is validation <em>without a webhook</em> — the rules run inside kube-apiserver, so a dead operator cannot break the check; use them for "field A depends on field B" rules that <code>enum</code>/<code>minimum</code> cannot express. The same CEL language is reused in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">lesson 11.3</a> (ValidatingAdmissionPolicy). An illustrative example (it is <em>not</em> in <code>labflow-crd.yaml</code> and is not run in this lesson; CEL rules arrived as beta in 1.25 and are stable since 1.29):</p>
<pre><code class="language-yaml">spec:
  type: object
  properties:
    hours:
      type: integer
      default: 1              # if omitted, the API server fills in 1
    room:
      type: string
  x-kubernetes-validations:
    - rule: "self.room != 'lab-ai' || self.hours &lt;= 2"
      message: "lab-ai may be booked for 2 hours at most"      # error text when the rule is false</code></pre>
<p>When you meet <code>x-kubernetes-validations</code> in an operator's CRD, read it as a list of "this object may not exist if…" laws — and remember a rule only blocks at write time; it does not clean CRs stored earlier.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "The CRD is applied and a CR can be created, so it works."</strong> Being able to create a CR only proves the API server accepted the form. With no operator running, the form sits there forever: nobody reserves the room and nobody reports an error. Same as at cuongthai.com: "green build, green push" on 18/08/2026 did not mean the backend could run (the API returned 502 for about seven minutes) — always check the <em>result</em> (the CR's status, the operator's log), not just "the apply command succeeded".</p></div>

<h3>3. Operator: the controller of a CRD, and what it needs to live</h3>
<p>According to the <a href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">Operator pattern page</a>, an operator is a controller tied to custom resources that puts a human operator's knowledge into code: it watches CRs, compares them with reality, creates/changes/deletes other things to match, and writes the outcome into the CR's <code>status</code>. In form, most operators are <strong>a Deployment running in the cluster</strong> — so you already know how to operate one. The loop:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Watch</span><span class="lz-d">The operator asks kube-apiserver for every change to <code>labbookings</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compare</span><span class="lz-d">Desired (the CR's <code>spec</code>) against actual (ConfigMaps, Pods, or a service outside the cluster).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Act</span><span class="lz-d">Create/change/delete child objects (with <code>ownerReferences</code> pointing back to the CR) or call an external system.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write status</span><span class="lz-d">Update the CR's <code>status</code>, then go back to step 1 — it never stops.</span></div>
</div>
<p>A working operator needs several things an administrator must check before installing:</p>
<ul>
<li><strong>Permissions (RBAC).</strong> A ServiceAccount, a ClusterRole and a ClusterRoleBinding. Read the ClusterRole before applying: what does it ask for on Secrets? does it ask for <code>*</code>? A hijacked operator reaches everything it is allowed to touch.</li>
<li><strong>Replicas and leader.</strong> Running several copies for resilience means only one "works" — chosen through a Lease object (the same mechanism you saw in lesson 1.4). Without leader election two copies handle the same form, exactly like the two deploy processes racing on 03/07/2026 at cuongthai.com that caused 500 errors.</li>
<li><strong>Resources.</strong> requests/limits like any Deployment; an operator's memory grows with the number of CRs it watches.</li>
<li><strong>Webhooks (if any).</strong> Many operators also register an admission or conversion webhook — when the operator dies, the webhook dies with it, and the consequences are much bigger (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li>
</ul>
<p>The ServiceAccount + Binding + Deployment for the sample operator come from real kubectl; the ClusterRole must be hand-written (<code>kubectl create clusterrole --resource=…</code> needs to ask the API server whether the resource exists, so it cannot run on a machine without a cluster — we tried). The file <code>operator-rbac.yaml</code> holds both the operator's ClusterRole and a ClusterRole labelled <code>aggregate-to-edit</code> so users with the built-in <code>edit</code> role automatically get access to <code>labbookings</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-operator
  namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-operator
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings"]
    verbs: ["get", "list", "watch", "update", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings/status"]
    verbs: ["get", "update", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings/finalizers"]
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "watch", "create", "update", "delete"]
  - apiGroups: ["coordination.k8s.io"]
    resources: ["leases"]
    verbs: ["get", "list", "watch", "create", "update"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-operator
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-operator
subjects:
  - kind: ServiceAccount
    name: labflow-operator
    namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labbooking-edit
  labels:
    rbac.authorization.k8s.io/aggregate-to-edit: "true"
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings"]
    verbs: ["get", "list", "watch", "create", "update", "patch", "delete"]</code></pre>
<p>Part 1 below is <strong>real kubectl</strong> (<code>--dry-run=client</code>, no cluster needed); part 2 is a <strong>simulation</strong> of RBAC evaluation on the file above following the <a href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">RBAC documentation</a> (it skips authentication and admission). Notice two things. Removing a finalizer from a CR is an <code>update</code>/<code>patch</code> on <code>labbookings</code> itself (the first rule) — the operator has <strong>no</strong> <code>delete</code> permission yet can still clean up. As for <code>labbookings/finalizers</code>, it is a separate subresource: when the cluster enables the <code>OwnerReferencesPermissionEnforcement</code> admission plugin, an operator that sets <code>blockOwnerDeletion</code> on a child object needs <code>update</code> there (per the admission controllers documentation), so many operators ask for it up front.</p>
<div class="out">== PHẦN 1: kubectl thật (--dry-run=client) ==
$ kubectl create namespace labflow-system --dry-run=client -o yaml
  -&gt; v1 Namespace/labflow-system
$ kubectl create serviceaccount labflow-operator -n labflow-system --dry-run=client -o yaml
  -&gt; v1 ServiceAccount/labflow-operator (ns labflow-system)
$ kubectl create clusterrolebinding labflow-operator --clusterrole=labflow-operator --serviceaccount=labflow-system:labflow-operator --dry-run=client -o yaml
  -&gt; rbac.authorization.k8s.io/v1 ClusterRoleBinding/labflow-operator
     roleRef=ClusterRole/labflow-operator  subject=ServiceAccount/labflow-system/labflow-operator
$ kubectl create deployment labflow-operator --image=busybox:1.36 --replicas=1 -n labflow-system --dry-run=client -o yaml
  -&gt; apps/v1 Deployment/labflow-operator (ns labflow-system)

== PHẦN 2: MÔ PHỎNG đánh giá RBAC trên operator-rbac.yaml ==
đọc được: ServiceAccount/labflow-operator
đọc được: ClusterRole/labflow-operator
đọc được: ClusterRoleBinding/labflow-operator
đọc được: ClusterRole/labbooking-edit
ServiceAccount labflow-operator:
  được  list labbookings.labflow.example.com
  được  patch labbookings.labflow.example.com
  được  update labbookings.labflow.example.com/status
  được  update labbookings.labflow.example.com/finalizers
  được  create configmaps
  CẤM   delete labbookings.labflow.example.com
  CẤM   delete deployments.apps

ClusterRole labbooking-edit mang nhãn rbac.authorization.k8s.io/aggregate-to-edit=true:
  → các vai trò gộp (aggregate) "edit" có sẵn sẽ nhận thêm 7 động từ trên labbookings; người dùng có vai edit tự được quyền, không cần RoleBinding mới.</div>

<h3>4. Installing safely: order and inventory</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read before you apply</div><div class="lz-nsub">Which Kubernetes versions the operator supports (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>); what its ClusterRole asks for; whether it has webhooks.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Apply the CRD, then wait for Established</div><div class="lz-nsub">The CRD needs a few seconds before the new API is ready; applying a CR immediately fails with "no matches for kind".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Install the operator</div><div class="lz-nsub">Own namespace, RBAC, Deployment; wait for the Deployment to be ready and read its log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Only then create CRs</div><div class="lz-nsub">One trial CR first; check its <code>status</code> and that child objects appear.</div></div></div>
</div>
<p>Two common snags. One: a large CRD (like those of many monitoring operators) can make a client-side <code>kubectl apply</code> complain that the annotation is too long (the 262144-byte limit of <code>last-applied-configuration</code>); the cure is <code>kubectl apply --server-side</code>. Two: Helm does <em>not upgrade</em> CRDs placed in <code>crds/</code> (covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>) — so when the operator chart ships a new version, you must apply the new CRD yourself first.</p>
<p><strong>Inventory</strong> is the most valuable habit: know which custom APIs the cluster has and who owns them. The commands below run on a real cluster — type them on yours (kind from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>, or the three-VM kubeadm cluster):</p>
<pre><code class="language-bash">kubectl apply -f labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl get crd
kubectl api-resources --api-group=labflow.example.com
kubectl explain labbooking.spec</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>apply</code> reports the CRD <em>created</em>; <code>wait</code> prints a "condition met" line; <code>get crd</code> lists <code>labbookings.labflow.example.com</code> plus any other CRDs the cluster already has (cert-manager, for instance); <code>api-resources</code> prints one LabBooking row with NAMESPACED <code>true</code> and the short name <code>lbk</code>; <code>explain</code> prints descriptions of the <code>room</code> and <code>hours</code> fields taken from the CRD's schema. <strong>Done when:</strong> you can point at the line in <code>labflow-crd.yaml</code> that produces <code>lbk</code> and the line that gives <code>hours</code> its type.</p></div>

<h3>5. Upgrading: a CRD has versions, and old data is still there</h3>
<p>Upgrading an operator often ships a new CRD, and the new CRD may add a version (<code>v1alpha1</code> → <code>v1</code>). The hard part: etcd stores each CR under <em>exactly one</em> version (the <code>storage: true</code> one at write time). Changing the storage version does not touch CRs already written: they stay under the old version until someone rewrites them. That is why the CRD keeps <code>status.storedVersions</code> — every version <em>ever</em> used for storage — and the API server will not let you remove from <code>spec.versions</code> a version still in that list. The procedure from the <a href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">CRD versioning page</a>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Apply the new CRD</span><span class="lz-d">Add the new version, move <code>storage</code> to it. <code>storedVersions</code> now holds both.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Migrate objects</span><span class="lz-d">Read and rewrite every CR (or use the Storage Version Migrator tool) so everything sits under the new version.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Clean storedVersions</span><span class="lz-d">Only when sure no CR is left on the old version: drop the old version from <code>status.storedVersions</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Remove the old version</span><span class="lz-d">Now, and only now, drop it from <code>spec.versions</code>.</span></div>
</div>
<p><strong>What does "conversion" mean?</strong> The same CR can be <em>read</em> through a different version than the one it is stored in, and the API server must "translate" the shape of the data. An imagined example: version <code>v1alpha1</code> has a field <code>room</code>, and the operator's authors rename it to <code>phong</code> in <code>v1</code>. An old CR stored as <code>spec: {room: lab-iot}</code> that you read through <code>v1</code>:</p>
<ul>
<li><code>conversion.strategy: None</code> (the default): the API server only rewrites the <code>apiVersion</code> line to <code>v1</code> and does <strong>not</strong> touch any field. The data is still <code>room</code>, but the <code>v1</code> schema has no <code>room</code> ⇒ it is pruned, and nobody fills <code>phong</code> ⇒ you see an empty <code>spec</code>: <strong>data lost at read time</strong>.</li>
<li><code>conversion.strategy: Webhook</code>: the API server calls a service (usually served by the operator) that maps <code>room</code> ↔ <code>phong</code>. Only this can rename or restructure fields.</li>
</ul>
<p>Two notes from the documentation: <code>conversion.strategy</code> defaults to <code>None</code> — the API server only changes the <code>apiVersion</code> field and translates no fields (fields unknown to the reading version's schema are pruned); restructuring data between two versions needs <code>Webhook</code> — a service run by the operator, so when the operator dies, reading CRs through another version fails with it. The simulation below replays exactly the four steps on the real <code>labflow-crd.yaml</code> (<strong>simulation</strong>: no etcd, no webhook), plus the dangerous "shortcut":</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/
CRD trong tệp có các phiên bản: v1alpha1, v1; storage=v1

0) Đời đầu:        spec.versions=[v1alpha1] storage=v1alpha1 status.storedVersions=[v1alpha1] | etcd lưu: dat-phong-iot@v1alpha1 dat-phong-mang@v1alpha1 dat-phong-ai@v1alpha1
1) Áp CRD mới:    spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1alpha1,v1] | etcd lưu: dat-phong-iot@v1alpha1 dat-phong-mang@v1alpha1 dat-phong-ai@v1alpha1 dat-phong-moi@v1
2) Thử bỏ v1alpha1 khỏi spec.versions → TỪ CHỐI: v1alpha1 vẫn nằm trong status.storedVersions
3) Ghi lại hết:    spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1alpha1,v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1
4) Dọn storedVersions (còn 0 đối tượng lưu bằng v1alpha1): spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1
5) Thử bỏ v1alpha1 khỏi spec.versions → chấp nhận
   Sau khi bỏ:     spec.versions=[v1] storage=v1 status.storedVersions=[v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1

Con đường tắt (bỏ qua bước 3): storedVersions đã bị sửa tay nên việc bỏ phiên bản qua mặt được phép kiểm; API server không đi đếm lại etcd. Kết quả: 1 đối tượng (dat-phong-iot) vẫn nằm trong etcd dưới phiên bản không còn được biết → không đọc được nữa.</div>
<p>On a real cluster step 3 is the command below. <code>storedVersions</code> lives in the CRD's <code>status</code>, so it must be patched through the status subresource (<code>kubectl patch</code> has a <code>--subresource</code> flag):</p>
<pre><code class="language-bash">kubectl get crd labbookings.labflow.example.com -o jsonpath='{.status.storedVersions}'
kubectl get labbookings -A -o yaml &gt; sao-luu-labbookings.yaml
kubectl patch crd labbookings.labflow.example.com --subresource=status --type=merge -p '{"status":{"storedVersions":["v1"]}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints the list of versions ever used for storage (an array like <code>["v1alpha1","v1"]</code> if you changed the storage version, or just <code>["v1"]</code> for a brand-new CRD); the second creates a backup file with every LabBooking; the third should only run after every CR has been rewritten. <strong>Done when:</strong> after the third command, re-running the first shows only <code>["v1"]</code> and you can say why the third must never run while a CR is still stored under the old version.</p></div>
<p>Before any CRD or operator upgrade: back up the CRs (<code>kubectl get … -A -o yaml</code>) <em>and</em> keep a recent etcd snapshot (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>). Before upgrading the cluster to a new minor: check the operator's support table <em>first</em>, following the add-on upgrade rhythm of 11.1 (and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>

<h3>6. Removing a CRD deletes every object of it</h3>
<div class="callout danger"><p><strong>One <code>kubectl delete crd</code> deletes every CR of that CRD in all namespaces.</strong> The official documentation says it plainly: deleting a CRD removes the REST endpoint and deletes all custom objects stored in it. There is no recycle bin. Child objects with <code>ownerReferences</code> pointing to those CRs are removed by the garbage collector too. And anything <em>outside</em> the cluster (a reserved room, a cloud disk, a DNS record) is cleaned only if the operator is still alive to run its clean-up step.</p></div>
<p>The cuongthai.com equivalent: <code>docker compose down -v</code> also deletes named volumes — if your PostgreSQL lives in a named volume, its data goes with it. The difference: in Compose you type <code>-v</code> yourself; in Kubernetes, <code>helm uninstall</code> on a chart whose CRDs sit in <code>templates/</code>, or <code>kubectl delete -f</code> on a whole manifest folder <em>that includes the CRD</em>, does the same with no warning flag.</p>
<p>The simulation below builds a small ledger of objects (a namespace, the CRD, two LabBookings, child ConfigMaps, a list of rooms held outside the cluster) and runs the controllers tick by tick. It keeps these rules: deleting an object with finalizers only sets <code>deletionTimestamp</code> (<a href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">Finalizers page</a>); deleting a CRD deletes all its CRs (the CRD itself carries the finalizer <code>customresourcecleanup.apiextensions.k8s.io</code> to wait for that); deleting an owner makes garbage collection delete its children. It <em>skips</em> etcd, the network and real time; the operator in it is a home-made model (it releases the external room when it removes the finalizer). <strong>Where the finalizer comes from:</strong> in real life the finalizer is added to the CR by the <em>operator</em> on its first reconcile; the sample file <code>labbooking-mau.yaml</code> pre-attaches it to <code>dat-phong-iot</code> (and only to it) so you can simulate without a real operator — the model in the output likewise does <em>not</em> add finalizers itself, it only holds the external room for CRs that already carry the finalizer. The starting state and scenario A — operator still alive:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/ và custom-resource-definitions

--- Trạng thái ban đầu (sau 1 tick: operator đã giữ phòng của CR có finalizer và tạo ConfigMap con) ---
    Namespace/labflow-demo
    CustomResourceDefinition/labbookings.labflow.example.com
    LabBooking/labflow-demo/dat-phong-iot
    LabBooking/labflow-demo/dat-phong-mang
    ConfigMap/labflow-demo/phong-dat-phong-iot
    ConfigMap/labflow-demo/phong-dat-phong-mang
  phòng đang bị giữ ngoài cụm: lab-iot

=== KỊCH BẢN A: operator còn sống, rồi xoá CRD ===
  tick 2: còn 4 đối tượng trong sổ (CRD còn)
  tick 3: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
  tick 4: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
  tick 5: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: (không)

=== KỊCH BẢN B: gỡ operator TRƯỚC, rồi xoá CRD ===
  sau 6 tick:
    Namespace/labflow-demo
    CustomResourceDefinition/labbookings.labflow.example.com [Terminating từ t=1]
    LabBooking/labflow-demo/dat-phong-iot [Terminating từ t=2]
    ConfigMap/labflow-demo/phong-dat-phong-iot
  phòng đang bị giữ ngoài cụm: lab-iot
  vì sao kẹt: LabBooking/labflow-demo/dat-phong-iot còn finalizers=["labflow.example.com/giai-phong-phong"] mà không ai chạy để gỡ
  còn dat-phong-mang (không có finalizer) thì ĐÃ BIẾN MẤT cùng CRD — không có finalizer thì xoá là xoá hẳn.

--- Cách chữa 1: đưa operator trở lại ---
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: (không)

--- Cách chữa 2: gỡ finalizer bằng tay (kubectl patch … finalizers=null) ---
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: lab-iot
  → mọi thứ trong cụm đã sạch, nhưng việc dọn ngoài cụm chưa từng chạy: phòng vẫn bị giữ.

=== KỊCH BẢN C: operator chết, xoá NAMESPACE (không xoá CRD) ===
    Namespace/labflow-demo [Terminating từ t=1]
    CustomResourceDefinition/labbookings.labflow.example.com
    LabBooking/labflow-demo/dat-phong-iot [Terminating từ t=2]
  namespace còn 1 đối tượng: dat-phong-iot → namespace kẹt Terminating.</div>
<p>Reading scenario A: the CRD is gone after a few ticks, every CR and child ConfigMap goes with it, and the external room list is empty because the operator managed to run its clean-up. <strong>This is the best case.</strong> Scenarios B and C in the same output are the bad cases — section 7 explains them.</p>
<p>The safe removal order (numbers = order of work):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inventory and back up</div><div class="lz-nsub"><code>kubectl get &lt;kind&gt; -A</code> to count CRs; export YAML; see which CRs have <code>finalizers</code>; identify what lives outside the cluster.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Delete the CRs — while the operator STILL RUNS</div><div class="lz-nsub">Let the operator do its clean-up; wait until the CRs are completely gone.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Remove the operator</div><div class="lz-nsub">Deployment, RBAC, webhook (if any). Remove the webhook before the service that backs it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Delete the CRD</div><div class="lz-nsub">Now the CRD has no CRs to drag along; it goes quickly and cleanly.</div></div></div>
</div>

<h3>7. Finalizers and the namespace stuck in Terminating</h3>
<p>A <strong>finalizer</strong> is a string in <code>metadata.finalizers</code> saying "clean-up is not finished, do not delete for good". When you delete an object that has finalizers, the API server does <em>not</em> delete it; it only sets <code>metadata.deletionTimestamp</code>, and the object disappears only when the finalizer list is empty. The one who removes a finalizer is <em>the controller that added it</em>, after cleaning up. Combine that with section 6 and you get the classic stuck chain:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cause</span><span class="lz-t">Operator removed first</span><span class="lz-d">The Deployment is gone, the CR still carries the operator's finalizer.</span></div>
<div class="lz-step"><span class="lz-k">Effect 1</span><span class="lz-t">CR stuck Terminating</span><span class="lz-d">It has a <code>deletionTimestamp</code> but the finalizer remains: nobody removes it.</span></div>
<div class="lz-step"><span class="lz-k">Effect 2</span><span class="lz-t">CRD stuck Terminating</span><span class="lz-d">The CRD waits until all CRs are gone before removing its own finalizer.</span></div>
<div class="lz-step"><span class="lz-k">Effect 3</span><span class="lz-t">Namespace stuck Terminating</span><span class="lz-d">The namespace waits for everything inside to disappear before removing its <code>kubernetes</code> finalizer.</span></div>
</div>
<p>The simulation output above shows it: in scenario B (operator removed first, then the CRD deleted) the CRD and <code>dat-phong-iot</code> are <code>Terminating</code> together — that CR carries a finalizer, its child ConfigMap remains, and room <code>lab-iot</code> is still held outside the cluster. <code>dat-phong-mang</code>, however, has <strong>no finalizer</strong>, so it disappears the moment the CRD is deleted (its child ConfigMap is garbage-collected with it): with no finalizer, "delete" really deletes. You will see exactly that in step 3 of the practice. To repeat: on a real cluster the operator attaches the finalizer; the sample file pre-attaches it so you can simulate without an operator. Scenario C (operator dead, namespace deleted) ends the same way for the namespace: it is stuck because of <code>dat-phong-iot</code>. Every step of the chain above can be seen with one command:</p>
<pre><code class="language-bash"># Cause: the operator is removed — its Deployment is gone (expect: NotFound)
kubectl get deployment labflow-operator -n labflow-system
# Effect 1: the CR has a deletionTimestamp but the finalizer is still there
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A1 -E "deletionTimestamp|finalizers"
# Effect 2: the CRD also has a deletionTimestamp, the customresourcecleanup finalizer remains
kubectl get crd labbookings.labflow.example.com -o yaml | grep -A1 -E "deletionTimestamp|finalizers"
# Effect 3: the namespace has a deletionTimestamp, phase Terminating, the kubernetes finalizer remains
kubectl get ns labflow-demo -o yaml | grep -A1 -E "deletionTimestamp|finalizers|phase"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command reports the Deployment is not found; each later command prints a <code>deletionTimestamp: …</code> line plus a non-empty <code>finalizers</code> entry (for the namespace, <code>spec.finalizers</code> containing <code>kubernetes</code> and <code>phase: Terminating</code>). <strong>Done when:</strong> you can point at the three <code>Terminating</code> objects and name the finalizer holding each.</p></div>
<p>Two cures:</p>
<ul>
<li><strong>Cure 1 — bring the operator back.</strong> Reinstall the right operator version; it sees the CR has a <code>deletionTimestamp</code>, runs its clean-up and removes the finalizer. In the simulation everything is cleaned <em>and</em> the external rooms are released.</li>
<li><strong>Cure 2 — remove the finalizer by hand.</strong> Fast, but it skips the clean-up: the simulation shows a clean cluster but rooms still held outside it — <em>orphaned</em> resources. Use it only after you have confirmed the external system needs no clean-up, or will be cleaned by hand.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "A stuck namespace? Just strip the namespace's own finalizer to be quick."</strong> A namespace is stuck only because <em>something is still inside</em> or an API is not answering. Forcing it away (there is a namespace <code>/finalize</code> endpoint for that) leaves the objects inside in etcd with no namespace to contain them — harder to clean — and the external clean-up still never ran. The right order: find what remains → bring its controller back → remove the finalizer of <em>that exact object</em> → touch the namespace only as the last resort.</p></div>
<p>There are also namespaces stuck <em>for reasons unrelated to a CR's finalizer</em>: an APIService (an aggregated API such as the <code>metrics.k8s.io</code> of metrics-server) that is not available stops the namespace controller from listing every kind of object to delete — in the namespace's <code>status.conditions</code> you will commonly see a condition like <code>NamespaceDeletionDiscoveryFailure</code>. Diagnose in this order (real cluster — on yours):</p>
<pre><code class="language-bash">kubectl get ns labflow-demo -o yaml | grep -A12 conditions
kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found -n labflow-demo
kubectl get apiservice | grep -v True
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A2 -E "deletionTimestamp|finalizers"
kubectl patch labbooking dat-phong-iot -n labflow-demo --type=merge -p '{"metadata":{"finalizers":null}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> command 1 prints the namespace's conditions, including one saying resources or finalizers are still pending (see your own output for the exact name); command 2 lists every remaining object — you will see a <code>labbooking…</code> line; command 3 prints only APIServices that are <em>not</em> <code>True</code> (empty if every aggregated API is healthy); command 4 prints the <code>deletionTimestamp</code> and the finalizer list; after command 5 the CR disappears and the namespace finishes deleting within seconds. <strong>Done when:</strong> you can build the stuck situation yourself (create a CR with a finalizer, run <em>no</em> operator, <code>kubectl delete ns labflow-demo --wait=false</code>) and clear it using exactly the order above.</p></div>

<h3>8. Incidents and safety</h3>
<ul>
<li><strong>Operators often hold very wide permissions.</strong> Many ask to read Secrets cluster-wide or to create ClusterRoles. Whoever takes over the operator goes wherever it can go. Prevention: read the ClusterRole before installing (<code>helm template … | grep -A20 ClusterRole</code> or read the manifest), pin versions, do not install unknown operators into a shared cluster.</li>
<li><strong>The right to create CRDs is almost cluster-admin.</strong> Whoever creates or edits a CRD changes the whole cluster's API; whoever can edit a CRD that has a conversion webhook pointing to their own service can insert themselves into reading and writing CRs. Grant it to a few people, with a record (audit — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>).</li>
<li><strong>An operator's webhook dying drags other things down.</strong> If an operator registers an admission webhook with <code>failurePolicy: Fail</code> on an important resource, the operator dying can make it impossible to create objects in the webhook's scope — details in lesson 11.3.</li>
<li><strong>Real incidents of other people</strong> about upgrades and add-ons: the catalogue <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> retells them one by one; read a few about add-ons or CRDs and ask yourself "which mechanism in this lesson would have stopped it?" — many are stopped by inventory, CR backups, staging trials and removing in the right order.</li>
</ul>
<p><strong>On a self-administered cluster, which mechanisms stop trouble and which do not?</strong> They stop: a wrong removal order (the section 6 procedure), losing a storage version while upgrading a CRD (section 5), an operator short of permissions (read the RBAC first). They do not stop: a bug in the operator's own logic (it only <em>believes</em> it cleaned up), or an external system in the wrong state — those show only when you rehearse the removal in staging.</p>

<h3>9. Step-by-step run</h3>
<p><strong>Part A — on your machine (Node 22+, the <code>kubectl</code> client, no cluster needed; on Windows use Git Bash or WSL for the <code>mkdir</code>/<code>touch</code> commands).</strong> Copy the lesson's files (<code>lib.mjs</code>, <code>01…05-*.mjs</code>, the three <code>.yaml</code> files) into <code>chay/cka-11-2-crd-operator/</code> inside a working folder, install js-yaml, create an empty kubeconfig file so kubectl does not read your machine's configuration, then run from the working folder:</p>
<pre><code class="language-bash">npm install js-yaml@4
mkdir -p tmp
touch tmp/kube-trong
node chay/cka-11-2-crd-operator/01-crd-schema.mjs
node chay/cka-11-2-crd-operator/02-rbac-operator.mjs
node chay/cka-11-2-crd-operator/03-xoa-va-finalizer.mjs
node chay/cka-11-2-crd-operator/04-doi-phien-ban.mjs
node chay/cka-11-2-crd-operator/05-cham-de.mjs</code></pre>
<div class="callout warn"><p><strong>You should see on your machine:</strong> the five programs print output identical to the lesson (the simulated scenarios are deterministic and independent of time). Only 02 and 05 need <code>kubectl</code> on the PATH — the client alone is enough. <strong>Done when:</strong> 01 rejects the LabBooking <code>dat-phong-sai</code> with two errors, and 05 prints <code>Điểm: 5/5</code>.</p></div>
<p><strong>Part B — on your cluster (kind or the three-VM kubeadm cluster).</strong> Do it in order: create the namespace and CRD → try CRs → migrate (section 5) → build the stuck situation → cure it:</p>
<p>Note: <code>labbooking-mau.yaml</code> pre-attaches the finalizer to <code>dat-phong-iot</code> so you can simulate without an operator; on a real cluster the operator adds the finalizer to the CR.</p>
<pre><code class="language-bash">kubectl create namespace labflow-demo
kubectl apply -f labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl apply -f labbooking-mau.yaml
kubectl get labbookings -n labflow-demo
kubectl delete labbooking dat-phong-iot -n labflow-demo --wait=false
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A2 -E "deletionTimestamp|finalizers"
kubectl patch labbooking dat-phong-iot -n labflow-demo --type=merge -p '{"metadata":{"finalizers":null}}'
kubectl delete crd labbookings.labflow.example.com
kubectl get labbookings -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>apply -f labbooking-mau.yaml</code> creates two LabBookings and <em>rejects</em> <code>dat-phong-sai</code> with an error saying <code>room</code> is not in the allowed list and <code>hours</code> exceeds the maximum; <code>get labbookings</code> shows the columns <code>Room</code>, <code>Hours</code>, <code>Phase</code> (Phase is empty because no operator writes status); after <code>delete --wait=false</code> the object <code>dat-phong-iot</code> <strong>does not disappear</strong>, and <code>grep</code> shows <code>deletionTimestamp</code> and the finalizer <code>labflow.example.com/giai-phong-phong</code>; after <code>patch</code> it disappears; after <code>delete crd</code>, <code>get labbookings</code> says the server has no such resource type and <code>dat-phong-mang</code> has gone with it. <strong>Done when:</strong> you observed each of these and can explain the two words "no operator".</p></div>

<h3>10. Exam-style tasks (practice exercises written for this course — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task 1 (suggested 5 minutes).</strong> The LabFlow operator must run in namespace <code>labflow-system</code>. Using imperative commands with <code>--dry-run=client -o yaml</code>, generate manifests for: namespace <code>labflow-system</code>, ServiceAccount <code>labflow-operator</code> (in that namespace), ClusterRoleBinding <code>labflow-operator</code> connecting that ServiceAccount to the existing ClusterRole <code>labflow-operator</code>, and Deployment <code>labflow-operator</code> with 1 replica of image <code>busybox:1.36</code>. Combine them into one file.</p></div>
<p><strong>Solution</strong> — four kubectl commands, each with <code>--dry-run=client -o yaml</code> added (the grading script runs exactly that, joins them with <code>---</code>, then checks five criteria with js-yaml):</p>
<div class="out">đã ghi tmp/c112/dap-an.yaml từ 4 lệnh kubectl thật
  đọc lại được: Namespace/labflow-system
  đọc lại được: ServiceAccount/labflow-operator
  đọc lại được: ClusterRoleBinding/labflow-operator
  đọc lại được: Deployment/labflow-operator
  ĐẠT  có đủ 4 tài liệu
  ĐẠT  ServiceAccount nằm ở namespace labflow-system
  ĐẠT  ClusterRoleBinding trỏ ClusterRole labflow-operator
  ĐẠT  subject của binding đúng SA labflow-system/labflow-operator
  ĐẠT  Deployment 1 replica, ảnh busybox:1.36 (không phải latest)
Điểm: 5/5</div>
<div class="callout ok"><p><strong>Task 2 (suggested 6 minutes, on your cluster).</strong> A namespace <code>thu</code> is stuck <code>Terminating</code>. Find what remains in it, identify which object carries a finalizer, and bring the namespace to fully deleted <em>without skipping the clean-up if the controller is still alive</em>. Command hints: <code>kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found -n thu</code>, then <code>kubectl get &lt;kind&gt;/&lt;name&gt; -n thu -o yaml</code> to see the finalizer, then check whether the controller (the operator's Deployment) is still running; only when it is gone for good, <code>kubectl patch</code> to set <code>finalizers</code> to <code>null</code>.</p></div>
<div class="callout ok"><p><strong>Task 3 (suggested 5 minutes, on your cluster).</strong> The LabBooking CRD is already applied (<code>labflow-crd.yaml</code>) and namespace <code>labflow-demo</code> exists. (a) List the CRDs in group <code>labflow.example.com</code>. (b) Use <code>kubectl explain</code> to read the fields of <code>spec</code> and the type of <code>hours</code>. (c) Create a CR <code>dat-phong-ai</code> (<code>room: lab-ai</code>, <code>hours: 2</code>) that follows the schema. (d) List the CRs by their short name and read the printer columns. If the task has you install the operator with Helm: <code>helm show crds &lt;chart&gt;</code> shows the CRDs the chart ships, then <code>helm install …</code>, then <code>kubectl get crd</code> to see the new API and continue with (b)–(d).</p></div>
<p><strong>Solution</strong> (for the LabBooking part):</p>
<pre><code class="language-bash">kubectl get crd | grep labflow.example.com
kubectl api-resources --api-group=labflow.example.com
kubectl explain labbooking.spec
kubectl explain labbooking.spec.hours
kubectl apply -f - &lt;&lt;'EOF'
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-ai
  namespace: labflow-demo
spec:
  room: lab-ai
  hours: 2
EOF
kubectl get lbk -n labflow-demo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first two commands print <code>labbookings.labflow.example.com</code> and an api-resources line with <code>lbk</code> and NAMESPACED <code>true</code>; <code>explain</code> prints descriptions for <code>room</code> and <code>hours</code> (<code>hours</code> of type <code>integer</code>); <code>apply</code> says <code>created</code>; the last command prints a table with three columns <code>Room</code>, <code>Hours</code>, <code>Phase</code> — the <code>dat-phong-ai</code> row has Room <code>lab-ai</code>, Hours <code>2</code>, and an empty Phase because no operator writes status. <strong>Done when:</strong> the table shows exactly those columns and you can show that a wrong value (e.g. <code>hours: 9</code>) is rejected.</p></div>

<h3>11. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs Compose on one VPS: no CRDs, no operators. The "dedicated staff" there are <strong>scripts and cron jobs you wrote</strong> — <code>deploy-nha.sh</code> swapping containers, the weekly disk clean-up job. They do an operator's job in miniature (compare desired with actual, then fix), except they run on a schedule or when you type a command, not in a continuous loop, and the logic sits in Bash with no API for others to declare "what they want". The 03/07/2026 incident (two deploy processes racing) is exactly the problem operators solve with leader election — on the VPS you solved it with "deploy only through one hand-run script".</p>
<p><strong>When are CRDs/operators worth it?</strong> When several teams declare one kind of resource in a standard way (issuing certificates, creating databases, booking lab rooms as in LabFlow), you need a reconcile loop running continuously, and a cluster already exists. For one VPS and one operator, adding a CRD + operator adds one more thing to upgrade, back up and remove in the right order — usually not worth it.</p>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters (banks, enterprise customers):</strong> the CRD/operator catalogue has owners and versions in Git (the same register as the add-ons of 11.1); install/upgrade/removal go through change requests with a rollback plan; before a big operation there is a recent etcd snapshot and an export of the CRs; operator removal is rehearsed in staging; an alert fires when a CRD or namespace stays in <code>Terminating</code> too long.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but the CRDs and operators you install are still the team's — a new minor cluster upgrade means checking the operators support it; cluster-admin goes to a few people, with a recorded emergency path.</li>
<li><strong>An intern DevOps in the first week of a project</strong> will quite likely meet "the staging namespace is stuck Terminating" or "kubectl delete never finishes". The right move is to run the section 7 diagnosis and <em>ask the operator's owner</em> before removing a finalizer — never patch on the customer's environment on your own.</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>(Intern/fresher) "What is a CRD? How is it different from an operator?"</strong> Model answer: a CRD defines a new kind of object in the Kubernetes API, stored in etcd; an operator is a controller running in the cluster that <em>acts</em> on those objects. <em>Follow-up:</em> "A CRD without an operator?" — CRs can be created but are only data. <em>Common mistake:</em> saying a CRD runs logic by itself.</p>
<p><strong>(Intern/fresher) "A namespace is stuck Terminating — what do you do?"</strong> Model answer: look at the namespace conditions, list the remaining objects, find the one with a finalizer, check whether its controller is alive, bring it back or remove the finalizer of that exact object. <em>Follow-up:</em> "Why not strip the namespace's finalizer directly?" — the objects inside become orphans and the external clean-up never runs. <em>Common mistake:</em> running a force-delete command found online without reading the cause.</p>
<p><strong>(1–2 years) "What does deleting a CRD affect? How do you remove an operator correctly?"</strong> Model answer: deleting a CRD deletes every CR of it cluster-wide (and children via ownerReferences); the order is inventory/backup → delete CRs while the operator runs → remove the operator → delete the CRD. <em>Follow-up:</em> "What if the operator was removed first?" — CRs stick because of finalizers; bring the operator back or patch, acknowledging the risk to external resources. <em>Common mistake:</em> forgetting that Helm may delete a CRD placed in <code>templates/</code>.</p>
<p><strong>(3+ years) "Upgrade a CRD from v1alpha1 to v1 without losing data — how? What is <code>storedVersions</code> for?"</strong> Model answer: apply the CRD with both versions and move storage to the new one; migrate every CR by rewriting; only then update <code>status.storedVersions</code> and drop the old version from <code>spec.versions</code>; if the structure changed you need a conversion webhook and must treat it as critical. <em>Follow-up:</em> "What if the conversion webhook dies?" — reading/writing CRs through another version fails; so run multiple replicas with a PodDisruptionBudget. <em>Common mistake:</em> hand-patching <code>storedVersions</code> before migrating.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Previous lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1 — Add-ons with Helm and Kustomize</a> (CRDs in <code>crds/</code> versus <code>templates/</code>). Next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a> (what if an operator's webhook dies).</li>
<li>Reconcile loop and leader election: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>; etcd backup (where CRs are stored): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, size and maintenance: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>.</li>
<li>RBAC for users (the aggregated <code>edit</code> role): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>. Writing your own operator is outside the CKA scope — the <a href="/courses/kubernetes">Kubernetes</a> course (in progress) and <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (in progress) will say more about declaring infrastructure.</li>
</ul>

<h3>🛠 LabFlow project — attached to milestone 11</h3>
<div class="note-ct"><p>Milestone 11 is add-ons through Helm/Kustomize plus an admission policy. From this lesson you add to the <code>addons/</code> folder in Git: <code>labflow-crd.yaml</code> (the <code>LabBooking</code> CRD), <code>operator-rbac.yaml</code>, and a page <code>GO-OPERATOR.md</code> recording exactly the four removal steps of section 6 and the result of your rehearsal of the section 7 stuck situation on your own cluster. Lesson 11.4 assembles them into a deliverable milestone.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the five programs from section 9 (Part A). Open <code>labflow-crd.yaml</code>, change <code>maximum: 4</code> to <code>maximum: 8</code>, re-run 01: which error does <code>dat-phong-sai</code> still get?</li>
<li>On your cluster: apply the CRD, create the two LabBookings, delete <code>dat-phong-iot</code> with <code>--wait=false</code> and look at <code>deletionTimestamp</code>.</li>
<li>Remove the finalizer with <code>kubectl patch</code>, then delete the CRD and confirm the remaining LabBooking disappears with it.</li>
<li>Build the stuck-namespace situation: create namespace <code>thu</code>, one LabBooking with a finalizer, delete the namespace with <code>--wait=false</code>, then cure it in the order of section 7.</li>
</ol><p><strong>Done when:</strong> you can say, at step 2, why the object does not disappear, at step 3 why the second CR vanished with the CRD, and at step 4 you printed the namespace conditions together with the remaining object.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRD — CustomResourceDefinition</span><span class="v">An object describing a new kind of object; adds an API to the whole cluster.</span></div>
<div class="kv"><span class="k">CR — custom resource</span><span class="v">An object of the kind a CRD defines.</span></div>
<div class="kv"><span class="k">operator</span><span class="v">A controller tied to CRs that encodes operating knowledge in code; usually runs as a Deployment.</span></div>
<div class="kv"><span class="k">reconcile</span><span class="v">The loop that compares desired with actual and fixes the difference.</span></div>
<div class="kv"><span class="k">finalizer</span><span class="v">A string in metadata.finalizers; while it is there, deletion only sets deletionTimestamp and the object vanishes once the list is empty.</span></div>
<div class="kv"><span class="k">storedVersions</span><span class="v">In a CRD's status: every version ever used to store CRs in etcd.</span></div>
<div class="kv"><span class="k">ownerReferences</span><span class="v">A child object pointing to its owner; when the owner is deleted, garbage collection deletes the child.</span></div>
<div class="kv"><span class="k">Terminating</span><span class="v">The state of an object that has a deletionTimestamp but still has finalizers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A CRD adds a kind of object to the whole cluster's API; a CR is only data until an operator reads it and acts.</li>
<li>An operator is a controller you install: check its RBAC, leader election, resources and webhooks before applying.</li>
<li>Install in the order CRD → wait for Established → operator → CR; use server-side apply for large CRDs.</li>
<li>Changing a CRD's version needs CR migration first, then cleaning <code>storedVersions</code> and dropping the old version; never hand-patch before migrating.</li>
<li>Deleting a CRD deletes all its CRs; remove in this order: inventory → delete CRs while the operator runs → remove the operator → delete the CRD.</li>
<li>A finalizer nobody removes leaves the CR, then the CRD, then the namespace stuck Terminating; cure it by bringing the controller back, and patch by hand only when you understand the orphaning.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">Official page: writing a CRD, schemas, printer columns, and why deleting a CRD deletes all its objects.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Versions of CustomResourceDefinitions</span><span class="lc-sub">served, storage, storedVersions, conversion, and how to upgrade objects to a new stored version.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Operator pattern</span><span class="lc-sub">The official definition of an operator and how it uses CRDs and controllers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Finalizers</span><span class="lc-sub">deletionTimestamp, why objects stick in Terminating and who removes a finalizer.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/garbage-collection/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Garbage Collection</span><span class="lc-sub">ownerReferences and the cascading deletion modes (background, foreground).</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions (best practices)</span><span class="lc-sub">Why Helm does not upgrade or delete CRDs kept in crds/ — directly relevant to upgrading and removing operators.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Mở rộng cụm</span>
<h2>CRD thêm loại đối tượng mới vào cụm, operator là kẻ làm việc cho nó — và gỡ sai thứ tự thì mất dữ liệu hoặc kẹt namespace</h2>
<p class="lead">Ở bài 11.1 bạn cài add-on; nhiều add-on (cert-manager, các bộ giám sát, bộ điều khiển lưu trữ) kéo theo <strong>CRD</strong> và <strong>operator</strong>. Bài này dạy ba việc của quản trị viên: hiểu CRD và operator thật sự là gì (để biết cái gì nằm ở đâu trong cụm), cài và nâng cấp chúng mà không làm hỏng dữ liệu, và gỡ chúng đúng thứ tự — vì <strong>xoá một CRD là xoá mọi đối tượng thuộc nó</strong>, và một <strong>finalizer</strong> không ai gỡ sẽ làm cả namespace kẹt ở trạng thái <code>Terminating</code>.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-11-2-crd-operator/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-11-2-crd-operator/</code> rồi gõ.</p></div>

<h3>1. Nhắc ngắn — và bài này đi vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: kube-apiserver là cửa duy nhất vào cụm, trạng thái nằm trong etcd, và các bộ điều khiển là vòng lặp đối chiếu "mong muốn" với "thực tế". Trong khoá này, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">bài 1.4</a> đã mổ vòng điều hoà và cơ chế bầu leader bằng Lease. Bài này dùng lại đúng hai ý đó: CRD <em>mở rộng cửa</em>, operator là <em>một bộ điều khiển nữa do bạn tự cài</em>.</p></div>
<p><strong>Liên tưởng đời thường.</strong> Toà nhà có quầy lễ tân duy nhất (kube-apiserver) chỉ nhận vài loại phiếu có sẵn: phiếu "xin phòng" (Pod), phiếu "xin nước" (Service)… <strong>CRD</strong> là việc bạn đặt thêm một <em>mẫu phiếu mới</em> ở quầy — ví dụ "phiếu đặt phòng lab". Quầy nhận phiếu, kiểm mẫu, cất vào sổ cái (etcd). Nhưng <em>cất phiếu không có nghĩa là có ai làm theo phiếu</em>: phải có một nhân viên chuyên trách đọc phiếu và thật sự giữ phòng. Nhân viên đó là <strong>operator</strong>. Còn <strong>finalizer</strong> là dòng "huỷ phiếu xong phải làm thủ tục trả phòng đã" ghi sẵn trên phiếu: không ai làm thủ tục thì phiếu huỷ mãi không xong.</p>
<p>Bạn không viết operator ở khoá này — bạn <em>vận hành</em> chúng. Câu hỏi của người quản trị luôn là: nó thêm API nào vào cụm, ai chạy nó với quyền gì, nâng phiên bản thì dữ liệu cũ ra sao, và gỡ thì mất những gì.</p>

<h3>2. CRD: thêm một loại đối tượng vào API</h3>
<p><strong>CustomResourceDefinition (CRD — định nghĩa tài nguyên tuỳ biến)</strong> là một đối tượng Kubernetes thường (<code>apiVersion: apiextensions.k8s.io/v1</code>) mô tả một loại đối tượng mới. Sau khi bạn tạo CRD, kube-apiserver tự mở thêm đường API cho loại đó (<code>/apis/&lt;group&gt;/&lt;version&gt;/…</code>) và <code>kubectl get</code> dùng được ngay. Mỗi đối tượng thuộc loại mới gọi là <strong>custom resource (CR — tài nguyên tuỳ biến)</strong>. Theo <a href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">tài liệu chính thức</a>, CRD gồm các phần mà bạn sẽ đọc lại trong mọi operator:</p>
<div class="kv-grid">
<div class="kv"><span class="k">group (nhóm API)</span><span class="v">Tên miền kiểu DNS làm tiền tố, ví dụ <code>labflow.example.com</code>; tên CRD luôn là <code>&lt;plural&gt;.&lt;group&gt;</code>.</span></div>
<div class="kv"><span class="k">names (tên)</span><span class="v"><code>kind</code> (LabBooking), <code>plural</code> (labbookings — dùng trong URL và RBAC), <code>shortNames</code> (lbk — gõ tắt).</span></div>
<div class="kv"><span class="k">scope (phạm vi)</span><span class="v"><code>Namespaced</code> (nằm trong một namespace) hoặc <code>Cluster</code> (cả cụm, như Node).</span></div>
<div class="kv"><span class="k">versions (các phiên bản)</span><span class="v">Mỗi bản có <code>served</code> (có phục vụ qua API không), <code>storage</code> (bản dùng để lưu vào etcd — đúng một bản) và <code>schema</code>.</span></div>
<div class="kv"><span class="k">schema (khuôn dữ liệu)</span><span class="v">OpenAPI v3: kiểu, trường bắt buộc, <code>enum</code>, <code>minimum</code>/<code>maximum</code>. Ở <code>apiextensions.k8s.io/v1</code> schema là bắt buộc, và trường không có trong schema bị cắt bỏ (pruning).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tài nguyên tuỳ biến (CR)</span><span class="lz-v">Phiếu thật: <code>LabBooking/dat-phong-iot</code>. Người dùng tạo; <strong>chỉ là dữ liệu</strong> trong etcd cho tới khi có operator đọc.</span></div>
<div class="lz-layer"><span class="lz-k">CRD (mẫu phiếu)</span><span class="lz-v">Nằm ở <strong>phạm vi cả cụm</strong> (CRD không thuộc namespace nào). Tạo/sửa/xoá CRD = đổi API của cả cụm ⇒ việc của quản trị viên.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver</span><span class="lz-v">Xác thực → phân quyền → admission → kiểm schema → ghi etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>). CR đi cùng đường với Pod.</span></div>
<div class="lz-layer"><span class="lz-k">etcd</span><span class="lz-v">Lưu CRD lẫn mọi CR. Snapshot etcd (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>) sao lưu cả hai.</span></div>
</div>
<p>Đây là CRD mẫu của bài (tệp <code>labflow-crd.yaml</code>, chạy thật qua js-yaml ở demo dưới). Chú ý hai phiên bản: <code>v1alpha1</code> cũ đã đánh dấu <code>deprecated</code>, <code>v1</code> mới là bản <code>storage: true</code>.</p>
<pre><code class="language-yaml">apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: labbookings.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: labbookings
    singular: labbooking
    kind: LabBooking
    listKind: LabBookingList
    shortNames:
      - lbk
  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                room:
                  type: string
                hours:
                  type: integer
    - name: v1
      served: true
      storage: true
      subresources:
        status: {}
      additionalPrinterColumns:
        - name: Room
          type: string
          jsonPath: .spec.room
        - name: Hours
          type: integer
          jsonPath: .spec.hours
        - name: Phase
          type: string
          jsonPath: .status.phase
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required:
                - room
                - hours
              properties:
                room:
                  type: string
                  enum: ["lab-iot", "lab-net", "lab-ai"]
                hours:
                  type: integer
                  minimum: 1
                  maximum: 4
            status:
              type: object
              properties:
                phase:
                  type: string</code></pre>
<p>Và ba CR mẫu (<code>labbooking-mau.yaml</code>): hai hợp lệ, một cố tình sai để thấy schema chặn. Bản đầu có sẵn <code>finalizers</code> — mục 7 sẽ cần.</p>
<pre><code class="language-yaml">apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-iot
  namespace: labflow-demo
  finalizers:
    - labflow.example.com/giai-phong-phong
spec:
  room: lab-iot
  hours: 2
---
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-mang
  namespace: labflow-demo
spec:
  room: lab-net
  hours: 3
---
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-sai
  namespace: labflow-demo
spec:
  room: lab-khong-co
  hours: 9</code></pre>
<p>Chương trình dưới đọc <em>chính hai tệp này</em> bằng js-yaml, kiểm vài quy tắc của CRD và thử "tạo" từng CR. <strong>Đây là mô phỏng</strong>: nó giữ quy tắc đặt tên <code>&lt;plural&gt;.&lt;group&gt;</code>, đúng một phiên bản <code>storage</code>, schema bắt buộc, và kiểm <code>enum</code>/<code>minimum</code>/<code>maximum</code>; nó <em>bỏ qua</em> kube-apiserver, etcd và phần lớn OpenAPI.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/
đọc được: CustomResourceDefinition/labbookings.labflow.example.com  (apiextensions.k8s.io/v1)
  ĐẠT  metadata.name == &lt;plural&gt;.&lt;group&gt;
  ĐẠT  đúng 1 phiên bản có storage: true
  ĐẠT  mọi phiên bản có schema.openAPIV3Schema (bắt buộc ở v1)
  ĐẠT  scope là Namespaced hoặc Cluster
group=labflow.example.com kind=LabBooking plural=labbookings shortNames=lbk
  version v1alpha1: served=true storage=false deprecated=true
  version v1: served=true storage=true deprecated=false

Tạo từng LabBooking (phiên bản v1) — API server sẽ kiểm theo schema:
  LabBooking/dat-phong-iot: chấp nhận  [finalizers: labflow.example.com/giai-phong-phong]
  LabBooking/dat-phong-mang: chấp nhận
  LabBooking/dat-phong-sai: TỪ CHỐI — .spec.room: "lab-khong-co" không thuộc ["lab-iot","lab-net","lab-ai"]; .spec.hours: 9 &gt; maximum 4</div>
<p><strong>Hai từ khoá schema bạn sẽ gặp liên tục khi đọc CRD của operator.</strong> <code>default</code> điền sẵn giá trị khi người dùng bỏ trống trường (API server điền, không cần operator). <code>x-kubernetes-validations</code> là danh sách <strong>quy tắc kiểm bằng CEL (Common Expression Language — ngôn ngữ biểu thức)</strong>: mỗi quy tắc là một biểu thức trả đúng/sai về cả đối tượng (<code>self</code>), sai thì API server từ chối kèm <code>message</code>. Đây là cách kiểm <em>không cần webhook</em> — quy tắc chạy ngay trong kube-apiserver nên operator chết cũng không làm hỏng việc kiểm; các quy tắc kiểu "trường A phụ thuộc trường B" mà <code>enum</code>/<code>minimum</code> không diễn đạt được thì viết ở đây. Cùng ngôn ngữ CEL được dùng lại ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">bài 11.3</a> (ValidatingAdmissionPolicy). Ví dụ minh hoạ (<em>không</em> nằm trong <code>labflow-crd.yaml</code> và không chạy trong bài; CEL có từ bản beta ở 1.25, ổn định từ 1.29):</p>
<pre><code class="language-yaml">spec:
  type: object
  properties:
    hours:
      type: integer
      default: 1              # bỏ trống thì API server điền 1
    room:
      type: string
  x-kubernetes-validations:
    - rule: "self.room != 'lab-ai' || self.hours &lt;= 2"
      message: "lab-ai chỉ đặt tối đa 2 giờ"      # thông báo khi quy tắc sai</code></pre>
<p>Gặp <code>x-kubernetes-validations</code> trong CRD của operator, đọc nó như đọc một tập luật "đối tượng này không được phép tồn tại nếu…" — và nhớ rằng quy tắc chỉ chặn lúc ghi, không dọn CR cũ đã lưu từ trước.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Áp CRD xong, CR tạo được, vậy là đã chạy."</strong> CR tạo được chỉ chứng minh API server đã nhận phiếu. Không có operator đang chạy thì phiếu nằm đó mãi, không ai giữ phòng, không ai báo lỗi. Cũng như ở cuongthai.com: "build xanh, đẩy xanh" ngày 18/08/2026 không có nghĩa backend chạy được (API 502 khoảng bảy phút) — luôn kiểm <em>kết quả</em> (status của CR, log của operator), không chỉ kiểm "lệnh apply thành công".</p></div>

<h3>3. Operator: bộ điều khiển của CRD, và nó cần gì để sống</h3>
<p>Theo <a href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">trang Operator pattern</a>, operator là một bộ điều khiển (controller) gắn với tài nguyên tuỳ biến, mang tri thức của người vận hành vào mã: nó theo dõi CR, so với thực tế, rồi tạo/sửa/xoá những thứ khác cho khớp, và ghi kết quả vào <code>status</code> của CR. Về hình thức, phần lớn operator là <strong>một Deployment chạy trong cụm</strong> — nghĩa là bạn đã biết cách vận hành nó. Vòng lặp:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Theo dõi (watch)</span><span class="lz-d">Operator hỏi kube-apiserver mọi thay đổi của <code>labbookings</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">So sánh</span><span class="lz-d">Mong muốn (<code>spec</code> của CR) so với thực tế (ConfigMap, Pod, hoặc cả dịch vụ ngoài cụm).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hành động</span><span class="lz-d">Tạo/sửa/xoá đối tượng con (có <code>ownerReferences</code> trỏ về CR) hoặc gọi hệ thống ngoài.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi status</span><span class="lz-d">Cập nhật <code>status</code> của CR rồi quay lại bước 1 — không bao giờ dừng.</span></div>
</div>
<p>Một operator chạy được cần mấy thứ mà quản trị viên phải kiểm trước khi cài:</p>
<ul>
<li><strong>Quyền (RBAC).</strong> Một ServiceAccount, ClusterRole và ClusterRoleBinding. Đọc ClusterRole trước khi áp: operator xin quyền gì trên Secret? có xin <code>*</code> không? Operator bị chiếm quyền là chiếm luôn mọi thứ nó được phép đụng.</li>
<li><strong>Bản sao và leader.</strong> Chạy nhiều bản để chịu lỗi thì chỉ một bản được "làm" — bầu bằng một đối tượng Lease (đúng cơ chế bạn đã thấy ở bài 1.4). Thiếu bầu leader thì hai bản cùng làm một phiếu, giống hệt hai quy trình deploy cùng chạy gây lỗi 500 ngày 03/07/2026 ở cuongthai.com.</li>
<li><strong>Tài nguyên.</strong> requests/limits như mọi Deployment; bộ nhớ của operator tăng theo số CR mà nó theo dõi.</li>
<li><strong>Webhook (nếu có).</strong> Nhiều operator còn đăng ký webhook admission hoặc chuyển đổi phiên bản — operator chết thì webhook chết theo, và hậu quả lớn hơn nhiều (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li>
</ul>
<p>Cặp ServiceAccount + Binding + Deployment cho operator mẫu sinh bằng kubectl thật; ClusterRole phải viết tay (<code>kubectl create clusterrole --resource=…</code> cần hỏi API server xem tài nguyên có thật không, nên máy soạn không có cụm không chạy được — đã thử). Tệp <code>operator-rbac.yaml</code> có cả ClusterRole cho operator lẫn một ClusterRole gắn nhãn <code>aggregate-to-edit</code> để người dùng có vai <code>edit</code> tự được quyền trên <code>labbookings</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-operator
  namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labflow-operator
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings"]
    verbs: ["get", "list", "watch", "update", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings/status"]
    verbs: ["get", "update", "patch"]
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings/finalizers"]
    verbs: ["update"]
  - apiGroups: [""]
    resources: ["configmaps"]
    verbs: ["get", "list", "watch", "create", "update", "delete"]
  - apiGroups: ["coordination.k8s.io"]
    resources: ["leases"]
    verbs: ["get", "list", "watch", "create", "update"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-operator
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: labflow-operator
subjects:
  - kind: ServiceAccount
    name: labflow-operator
    namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: labbooking-edit
  labels:
    rbac.authorization.k8s.io/aggregate-to-edit: "true"
rules:
  - apiGroups: ["labflow.example.com"]
    resources: ["labbookings"]
    verbs: ["get", "list", "watch", "create", "update", "patch", "delete"]</code></pre>
<p>Phần 1 dưới đây là <strong>kubectl thật</strong> (<code>--dry-run=client</code>, không cần cụm); phần 2 là <strong>mô phỏng</strong> đánh giá RBAC trên chính tệp trên theo <a href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener">tài liệu RBAC</a> (bỏ qua xác thực và admission). Để ý hai điều. Gỡ finalizer khỏi một CR là <code>update</code>/<code>patch</code> trên chính <code>labbookings</code> (hàng đầu) — operator <strong>không</strong> có quyền <code>delete</code> mà vẫn dọn được. Còn <code>labbookings/finalizers</code> là subresource riêng: khi cụm bật admission plugin <code>OwnerReferencesPermissionEnforcement</code>, operator muốn đặt <code>blockOwnerDeletion</code> trên đối tượng con thì cần quyền <code>update</code> ở đó (theo tài liệu admission controllers), nên nhiều operator xin sẵn.</p>
<div class="out">== PHẦN 1: kubectl thật (--dry-run=client) ==
$ kubectl create namespace labflow-system --dry-run=client -o yaml
  -&gt; v1 Namespace/labflow-system
$ kubectl create serviceaccount labflow-operator -n labflow-system --dry-run=client -o yaml
  -&gt; v1 ServiceAccount/labflow-operator (ns labflow-system)
$ kubectl create clusterrolebinding labflow-operator --clusterrole=labflow-operator --serviceaccount=labflow-system:labflow-operator --dry-run=client -o yaml
  -&gt; rbac.authorization.k8s.io/v1 ClusterRoleBinding/labflow-operator
     roleRef=ClusterRole/labflow-operator  subject=ServiceAccount/labflow-system/labflow-operator
$ kubectl create deployment labflow-operator --image=busybox:1.36 --replicas=1 -n labflow-system --dry-run=client -o yaml
  -&gt; apps/v1 Deployment/labflow-operator (ns labflow-system)

== PHẦN 2: MÔ PHỎNG đánh giá RBAC trên operator-rbac.yaml ==
đọc được: ServiceAccount/labflow-operator
đọc được: ClusterRole/labflow-operator
đọc được: ClusterRoleBinding/labflow-operator
đọc được: ClusterRole/labbooking-edit
ServiceAccount labflow-operator:
  được  list labbookings.labflow.example.com
  được  patch labbookings.labflow.example.com
  được  update labbookings.labflow.example.com/status
  được  update labbookings.labflow.example.com/finalizers
  được  create configmaps
  CẤM   delete labbookings.labflow.example.com
  CẤM   delete deployments.apps

ClusterRole labbooking-edit mang nhãn rbac.authorization.k8s.io/aggregate-to-edit=true:
  → các vai trò gộp (aggregate) "edit" có sẵn sẽ nhận thêm 7 động từ trên labbookings; người dùng có vai edit tự được quyền, không cần RoleBinding mới.</div>

<h3>4. Cài an toàn: thứ tự và kiểm kê</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc trước khi áp</div><div class="lz-nsub">Bản operator hỗ trợ bản Kubernetes nào (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>); ClusterRole xin quyền gì; có webhook không.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Áp CRD, rồi chờ Established</div><div class="lz-nsub">CRD cần vài giây để API mới sẵn sàng; áp CR ngay sẽ lỗi "no matches for kind".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cài operator</div><div class="lz-nsub">Namespace riêng, RBAC, Deployment; chờ Deployment sẵn sàng và đọc log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mới tạo CR</div><div class="lz-nsub">Một CR thử trước; xem <code>status</code> và đối tượng con có xuất hiện không.</div></div></div>
</div>
<p>Hai điều hay vấp. Một: CRD lớn (như của nhiều operator giám sát) có thể làm <code>kubectl apply</code> kiểu client báo annotation quá dài (giới hạn 262144 byte của <code>last-applied-configuration</code>); cách chữa là <code>kubectl apply --server-side</code>. Hai: Helm <em>không nâng cấp</em> CRD đặt trong <code>crds/</code> (đã học kỹ ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>) — nên khi chart operator ra phiên bản mới, bạn phải tự áp CRD mới trước.</p>
<p><strong>Kiểm kê</strong> là thói quen đáng giá nhất: biết cụm đang có những API tuỳ biến nào và ai sở hữu. Các lệnh bên dưới chạy trên cụm thật — gõ trên cụm của bạn (kind ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> hoặc kubeadm 3 máy):</p>
<pre><code class="language-bash">kubectl apply -f labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl get crd
kubectl api-resources --api-group=labflow.example.com
kubectl explain labbooking.spec</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>apply</code> báo CRD <em>created</em>; <code>wait</code> in dòng "condition met"; <code>get crd</code> liệt kê <code>labbookings.labflow.example.com</code> cùng các CRD khác nếu cụm đã có (cert-manager chẳng hạn); <code>api-resources</code> in một dòng LabBooking với cột NAMESPACED là <code>true</code> và tên gọn <code>lbk</code>; <code>explain</code> in mô tả các trường <code>room</code> và <code>hours</code> lấy từ schema của CRD. <strong>Đạt khi:</strong> bạn chỉ ra được dòng nào trong <code>labflow-crd.yaml</code> sinh ra tên <code>lbk</code> và dòng nào sinh ra kiểu của <code>hours</code>.</p></div>

<h3>5. Nâng cấp: CRD có phiên bản, và dữ liệu cũ vẫn nằm đó</h3>
<p>Nâng operator thường kèm CRD mới, và CRD mới có thể thêm phiên bản (<code>v1alpha1</code> → <code>v1</code>). Điểm khó là etcd lưu mỗi CR dưới <em>đúng một</em> phiên bản (bản <code>storage: true</code> tại lúc ghi). Đổi bản lưu không đụng tới những CR đã ghi trước: chúng nằm yên dưới bản cũ cho tới khi có ai ghi lại. Vì vậy CRD giữ danh sách <code>status.storedVersions</code> — mọi phiên bản <em>từng</em> được dùng để lưu — và API server không cho bỏ khỏi <code>spec.versions</code> một phiên bản còn nằm trong danh sách đó. Quy trình theo <a href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">trang versioning của CRD</a>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Áp CRD mới</span><span class="lz-d">Thêm bản mới, đặt <code>storage</code> sang bản mới. <code>storedVersions</code> có cả hai.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Di trú đối tượng</span><span class="lz-d">Đọc rồi ghi lại từng CR (hoặc dùng công cụ Storage Version Migrator) để mọi thứ nằm ở bản mới.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Dọn storedVersions</span><span class="lz-d">Chỉ khi chắc chắn không còn CR nào ở bản cũ: bỏ bản cũ khỏi <code>status.storedVersions</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bỏ bản cũ</span><span class="lz-d">Giờ mới gỡ bản cũ khỏi <code>spec.versions</code>.</span></div>
</div>
<p><strong>"Conversion" (chuyển đổi phiên bản) nghĩa là gì?</strong> Cùng một CR có thể được <em>đọc</em> qua phiên bản khác với phiên bản đã lưu; API server phải "dịch" hình dạng dữ liệu. Ví dụ tưởng tượng: bản <code>v1alpha1</code> có trường <code>room</code>, tác giả operator đổi tên thành <code>phong</code> ở bản <code>v1</code>. Một CR cũ lưu <code>spec: {room: lab-iot}</code> mà bạn đọc qua <code>v1</code>:</p>
<ul>
<li><code>conversion.strategy: None</code> (mặc định): API server chỉ đổi dòng <code>apiVersion</code> thành <code>v1</code> và <strong>không</strong> đụng tới trường. Dữ liệu vẫn là <code>room</code>, mà schema <code>v1</code> không có <code>room</code> ⇒ nó bị cắt (pruning), còn <code>phong</code> không có ai điền ⇒ bạn thấy <code>spec</code> rỗng: <strong>mất dữ liệu lúc đọc</strong>.</li>
<li><code>conversion.strategy: Webhook</code>: API server gọi một dịch vụ (thường do operator phục vụ) để nó ánh xạ <code>room</code> ↔ <code>phong</code>. Chỉ cách này mới đổi được tên/cấu trúc trường.</li>
</ul>
<p>Hai ghi chú theo tài liệu: <code>conversion.strategy</code> mặc định là <code>None</code> — API server chỉ đổi trường <code>apiVersion</code> mà không dịch trường nào (trường lạ so với schema bản đọc sẽ bị cắt); đổi cấu trúc dữ liệu giữa hai phiên bản đòi hỏi <code>Webhook</code> — một dịch vụ do operator phục vụ, nên operator chết thì việc đọc CR qua phiên bản khác lỗi theo. Mô phỏng dưới đây chạy lại đúng bốn bước trên chính <code>labflow-crd.yaml</code> (<strong>mô phỏng</strong>: không etcd, không webhook), kèm "con đường tắt" nguy hiểm:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/
CRD trong tệp có các phiên bản: v1alpha1, v1; storage=v1

0) Đời đầu:        spec.versions=[v1alpha1] storage=v1alpha1 status.storedVersions=[v1alpha1] | etcd lưu: dat-phong-iot@v1alpha1 dat-phong-mang@v1alpha1 dat-phong-ai@v1alpha1
1) Áp CRD mới:    spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1alpha1,v1] | etcd lưu: dat-phong-iot@v1alpha1 dat-phong-mang@v1alpha1 dat-phong-ai@v1alpha1 dat-phong-moi@v1
2) Thử bỏ v1alpha1 khỏi spec.versions → TỪ CHỐI: v1alpha1 vẫn nằm trong status.storedVersions
3) Ghi lại hết:    spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1alpha1,v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1
4) Dọn storedVersions (còn 0 đối tượng lưu bằng v1alpha1): spec.versions=[v1alpha1,v1] storage=v1 status.storedVersions=[v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1
5) Thử bỏ v1alpha1 khỏi spec.versions → chấp nhận
   Sau khi bỏ:     spec.versions=[v1] storage=v1 status.storedVersions=[v1] | etcd lưu: dat-phong-iot@v1 dat-phong-mang@v1 dat-phong-ai@v1 dat-phong-moi@v1

Con đường tắt (bỏ qua bước 3): storedVersions đã bị sửa tay nên việc bỏ phiên bản qua mặt được phép kiểm; API server không đi đếm lại etcd. Kết quả: 1 đối tượng (dat-phong-iot) vẫn nằm trong etcd dưới phiên bản không còn được biết → không đọc được nữa.</div>
<p>Trên cụm thật, bước 3 là lệnh dưới đây. <code>storedVersions</code> nằm ở <code>status</code> của CRD nên phải vá qua subresource status (<code>kubectl patch</code> có cờ <code>--subresource</code>):</p>
<pre><code class="language-bash">kubectl get crd labbookings.labflow.example.com -o jsonpath='{.status.storedVersions}'
kubectl get labbookings -A -o yaml &gt; sao-luu-labbookings.yaml
kubectl patch crd labbookings.labflow.example.com --subresource=status --type=merge -p '{"status":{"storedVersions":["v1"]}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in danh sách phiên bản đã từng lưu (một mảng dạng <code>["v1alpha1","v1"]</code> nếu bạn từng đổi bản lưu, hoặc chỉ <code>["v1"]</code> nếu CRD mới tinh); lệnh hai tạo tệp sao lưu có mọi LabBooking; lệnh ba chỉ nên chạy sau khi đã ghi lại mọi CR. <strong>Đạt khi:</strong> sau lệnh ba, chạy lại lệnh đầu thấy mảng chỉ còn <code>["v1"]</code> và bạn nói được vì sao không được chạy lệnh ba khi còn CR lưu ở bản cũ.</p></div>
<p>Trước mọi lần nâng CRD hay operator: sao lưu CR (<code>kubectl get … -A -o yaml</code>) <em>và</em> có snapshot etcd gần nhất (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>). Nâng cụm lên bản minor mới: kiểm bảng hỗ trợ của operator <em>trước</em> khi nâng cụm, đúng như quy tắc nhịp nâng add-on ở 11.1 (và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>

<h3>6. Gỡ CRD là xoá mọi đối tượng của nó</h3>
<div class="callout danger"><p><strong>Một lệnh <code>kubectl delete crd</code> xoá toàn bộ CR thuộc CRD đó trên mọi namespace.</strong> Tài liệu chính thức ghi rõ: khi xoá CRD, máy chủ gỡ endpoint REST và xoá mọi đối tượng tuỳ biến lưu trong nó. Không có thùng rác. Đối tượng con có <code>ownerReferences</code> trỏ về CR đó cũng bị bộ gom rác xoá theo. Và cái gì nằm <em>ngoài</em> cụm (phòng được giữ, đĩa đám mây, bản ghi DNS) chỉ được dọn nếu operator còn sống để chạy bước dọn của nó.</p></div>
<p>Ví dụ tương đương ở cuongthai.com: <code>docker compose down -v</code> xoá luôn volume đặt tên — nếu PostgreSQL của bạn nằm trong volume đặt tên thì dữ liệu mất theo. Khác biệt: ở Compose bạn tự gõ <code>-v</code>; ở Kubernetes, <code>helm uninstall</code> một chart có CRD trong <code>templates/</code> hoặc <code>kubectl delete -f</code> cả thư mục manifest <em>có kèm CRD</em> cũng làm điều tương tự mà không có cờ cảnh báo nào.</p>
<p>Mô phỏng dưới đây dựng sổ đối tượng nhỏ (namespace, CRD, hai LabBooking, ConfigMap con, danh sách phòng giữ ngoài cụm) và cho chạy từng "tick" của các bộ điều khiển. Nó giữ các quy tắc: xoá đối tượng có finalizer thì chỉ đặt <code>deletionTimestamp</code> (<a href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">trang Finalizers</a>), xoá CRD xoá mọi CR của nó (CRD cũng mang finalizer <code>customresourcecleanup.apiextensions.k8s.io</code> để chờ việc đó), xoá chủ thì gom rác xoá con. Nó <em>bỏ qua</em> etcd, mạng, thời gian thật; operator trong đó là mô hình tự viết (dọn phòng ngoài cụm khi gỡ finalizer). <strong>Lưu ý nguồn finalizer:</strong> trong thực tế finalizer do <em>operator</em> thêm vào CR ở lần điều hoà đầu; file mẫu <code>labbooking-mau.yaml</code> gắn sẵn finalizer cho <code>dat-phong-iot</code> (và chỉ cho nó) để bạn mô phỏng được mà không cần operator thật — mô hình trong output cũng <em>không</em> tự gắn finalizer, nó chỉ giữ phòng ngoài cụm cho CR đã có finalizer. Trạng thái ban đầu và kịch bản A — operator còn sống:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/ và custom-resource-definitions

--- Trạng thái ban đầu (sau 1 tick: operator đã giữ phòng của CR có finalizer và tạo ConfigMap con) ---
    Namespace/labflow-demo
    CustomResourceDefinition/labbookings.labflow.example.com
    LabBooking/labflow-demo/dat-phong-iot
    LabBooking/labflow-demo/dat-phong-mang
    ConfigMap/labflow-demo/phong-dat-phong-iot
    ConfigMap/labflow-demo/phong-dat-phong-mang
  phòng đang bị giữ ngoài cụm: lab-iot

=== KỊCH BẢN A: operator còn sống, rồi xoá CRD ===
  tick 2: còn 4 đối tượng trong sổ (CRD còn)
  tick 3: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
  tick 4: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
  tick 5: còn 1 đối tượng trong sổ (CRD ĐÃ MẤT)
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: (không)

=== KỊCH BẢN B: gỡ operator TRƯỚC, rồi xoá CRD ===
  sau 6 tick:
    Namespace/labflow-demo
    CustomResourceDefinition/labbookings.labflow.example.com [Terminating từ t=1]
    LabBooking/labflow-demo/dat-phong-iot [Terminating từ t=2]
    ConfigMap/labflow-demo/phong-dat-phong-iot
  phòng đang bị giữ ngoài cụm: lab-iot
  vì sao kẹt: LabBooking/labflow-demo/dat-phong-iot còn finalizers=["labflow.example.com/giai-phong-phong"] mà không ai chạy để gỡ
  còn dat-phong-mang (không có finalizer) thì ĐÃ BIẾN MẤT cùng CRD — không có finalizer thì xoá là xoá hẳn.

--- Cách chữa 1: đưa operator trở lại ---
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: (không)

--- Cách chữa 2: gỡ finalizer bằng tay (kubectl patch … finalizers=null) ---
    Namespace/labflow-demo
  phòng đang bị giữ ngoài cụm: lab-iot
  → mọi thứ trong cụm đã sạch, nhưng việc dọn ngoài cụm chưa từng chạy: phòng vẫn bị giữ.

=== KỊCH BẢN C: operator chết, xoá NAMESPACE (không xoá CRD) ===
    Namespace/labflow-demo [Terminating từ t=1]
    CustomResourceDefinition/labbookings.labflow.example.com
    LabBooking/labflow-demo/dat-phong-iot [Terminating từ t=2]
  namespace còn 1 đối tượng: dat-phong-iot → namespace kẹt Terminating.</div>
<p>Đọc kịch bản A: CRD mất sau vài tick, mọi CR và ConfigMap con mất theo, và danh sách phòng ngoài cụm rỗng vì operator kịp chạy bước dọn. <strong>Đây là trường hợp tốt nhất.</strong> Hai kịch bản B và C ngay trong cùng output là trường hợp xấu — mục 7 giải thích.</p>
<p>Thứ tự gỡ an toàn (đánh số = thứ tự làm):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm kê và sao lưu</div><div class="lz-nsub"><code>kubectl get &lt;kind&gt; -A</code> đếm CR; xuất YAML; xem CR nào có <code>finalizers</code>; xác định việc nào ngoài cụm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Xoá các CR — khi operator VẪN CHẠY</div><div class="lz-nsub">Để operator thực hiện bước dọn của nó; đợi tới khi CR biến mất hẳn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gỡ operator</div><div class="lz-nsub">Deployment, RBAC, webhook (nếu có). Gỡ webhook trước khi gỡ dịch vụ phục vụ nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xoá CRD</div><div class="lz-nsub">Lúc này CRD không còn CR nào để cuốn theo; xoá nhanh gọn.</div></div></div>
</div>

<h3>7. Finalizer và namespace kẹt Terminating</h3>
<p><strong>Finalizer</strong> là một chuỗi trong <code>metadata.finalizers</code> báo "có việc dọn dẹp chưa xong, đừng xoá hẳn". Khi bạn xoá đối tượng có finalizer, API server <em>không</em> xoá mà chỉ đặt <code>metadata.deletionTimestamp</code>; đối tượng chỉ biến mất khi danh sách finalizer rỗng. Người gỡ finalizer là <em>chính bộ điều khiển đã gắn nó</em>, sau khi dọn xong. Ghép với mục 6, ta có chuỗi kẹt kinh điển:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nguyên nhân</span><span class="lz-t">Operator bị gỡ trước</span><span class="lz-d">Deployment biến mất, CR vẫn mang finalizer của operator.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả 1</span><span class="lz-t">CR kẹt Terminating</span><span class="lz-d">Có <code>deletionTimestamp</code> nhưng finalizer còn: không ai gỡ.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả 2</span><span class="lz-t">CRD kẹt Terminating</span><span class="lz-d">CRD chờ hết CR rồi mới gỡ finalizer của nó.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả 3</span><span class="lz-t">Namespace kẹt Terminating</span><span class="lz-d">Namespace chờ mọi đối tượng bên trong biến mất mới gỡ finalizer <code>kubernetes</code> của nó.</span></div>
</div>
<p>Kết quả mô phỏng ở output trên: ở kịch bản B (gỡ operator trước rồi xoá CRD), CRD và <code>dat-phong-iot</code> cùng <code>Terminating</code> — CR này mang finalizer, ConfigMap con của nó còn đó, phòng <code>lab-iot</code> vẫn bị giữ ngoài cụm. Còn <code>dat-phong-mang</code> <strong>không có finalizer</strong> nên biến mất ngay khi CRD bị xoá (ConfigMap con của nó bị gom rác theo): không finalizer thì "xoá" là xoá hẳn. Đó cũng là điều bạn sẽ thấy ở bước 3 của phần thực hành. Nhắc lại: ở cụm thật finalizer do operator gắn; file mẫu gắn sẵn để bạn mô phỏng không cần operator. Kịch bản C (operator chết, xoá namespace) cho cùng kết cục với namespace: nó kẹt vì <code>dat-phong-iot</code>. Mỗi bước của chuỗi trên đều tự nhìn thấy được bằng một lệnh:</p>
<pre><code class="language-bash"># Nguyên nhân: operator đã gỡ — Deployment không còn (kỳ vọng: NotFound)
kubectl get deployment labflow-operator -n labflow-system
# Hệ quả 1: CR có deletionTimestamp mà finalizer vẫn còn
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A1 -E "deletionTimestamp|finalizers"
# Hệ quả 2: CRD cũng có deletionTimestamp, finalizer customresourcecleanup còn
kubectl get crd labbookings.labflow.example.com -o yaml | grep -A1 -E "deletionTimestamp|finalizers"
# Hệ quả 3: namespace có deletionTimestamp, phase Terminating, finalizer kubernetes còn
kubectl get ns labflow-demo -o yaml | grep -A1 -E "deletionTimestamp|finalizers|phase"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu báo không tìm thấy Deployment; mỗi lệnh sau in một dòng <code>deletionTimestamp: …</code> kèm mục <code>finalizers</code> chưa rỗng (với namespace là <code>spec.finalizers</code> chứa <code>kubernetes</code> và <code>phase: Terminating</code>). <strong>Đạt khi:</strong> bạn chỉ ra được ba đối tượng đang <code>Terminating</code> và finalizer nào đang giữ từng cái.</p></div>
<p>Hai cách chữa:</p>
<ul>
<li><strong>Chữa 1 — đưa operator trở lại.</strong> Cài lại đúng bản operator; nó thấy CR có <code>deletionTimestamp</code> nên chạy bước dọn rồi gỡ finalizer. Mô phỏng: mọi thứ sạch <em>và</em> phòng ngoài cụm được giải phóng.</li>
<li><strong>Chữa 2 — gỡ finalizer bằng tay.</strong> Nhanh, nhưng bỏ qua bước dọn: mô phỏng cho thấy cụm sạch nhưng phòng vẫn bị giữ ngoài cụm — tài nguyên <em>mồ côi</em>. Chỉ dùng khi bạn đã xác nhận hệ thống ngoài không cần dọn, hoặc sẽ tự dọn tay.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Namespace kẹt thì cứ gỡ finalizer của nó cho nhanh."</strong> Namespace chỉ kẹt vì <em>còn gì đó bên trong</em> hoặc một API không đáp. Ép nó đi (có một endpoint <code>/finalize</code> của namespace cho việc này) khiến đối tượng bên trong vẫn nằm trong etcd mà không còn namespace chứa — khó dọn hơn, và việc dọn ngoài cụm vẫn chưa chạy. Thứ tự đúng: tìm cái còn lại → đưa bộ điều khiển của nó về → gỡ finalizer của <em>đúng đối tượng</em> kẹt → phương án cuối mới đụng namespace.</p></div>
<p>Cũng có namespace kẹt <em>không do finalizer của CR</em>: một APIService (API gộp, như <code>metrics.k8s.io</code> của metrics-server) đang không sẵn sàng khiến namespace controller không liệt kê được hết loại đối tượng để xoá — trong <code>status.conditions</code> của namespace thường thấy điều kiện kiểu <code>NamespaceDeletionDiscoveryFailure</code>. Chẩn đoán theo thứ tự (loại 2 — trên cụm của bạn):</p>
<pre><code class="language-bash">kubectl get ns labflow-demo -o yaml | grep -A12 conditions
kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found -n labflow-demo
kubectl get apiservice | grep -v True
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A2 -E "deletionTimestamp|finalizers"
kubectl patch labbooking dat-phong-iot -n labflow-demo --type=merge -p '{"metadata":{"finalizers":null}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh 1 in các điều kiện của namespace, trong đó có điều kiện nói còn tài nguyên/finalizer chưa xử lý (tên chính xác xem trong output của bạn); lệnh 2 liệt kê mọi đối tượng còn lại — bạn sẽ thấy dòng <code>labbooking…</code>; lệnh 3 chỉ in APIService <em>không</em> ở trạng thái <code>True</code> (rỗng nếu mọi API gộp đều khoẻ); lệnh 4 in <code>deletionTimestamp</code> và danh sách finalizer; sau lệnh 5 CR biến mất và namespace xoá xong sau vài giây. <strong>Đạt khi:</strong> bạn tự dựng được tình huống kẹt (tạo CR có finalizer, <em>không</em> chạy operator, <code>kubectl delete ns labflow-demo --wait=false</code>) rồi gỡ nó bằng đúng thứ tự trên.</p></div>

<h3>8. Góc sự cố và an toàn</h3>
<ul>
<li><strong>Operator có quyền rất rộng.</strong> Nhiều operator xin quyền đọc Secret cả cụm hoặc tạo ClusterRole. Chiếm được operator là đi được mọi chỗ nó đi được. Cách phòng: đọc ClusterRole trước khi cài (<code>helm template … | grep -A20 ClusterRole</code> hoặc đọc manifest), ghim phiên bản, không cài operator lạ vào cụm chung.</li>
<li><strong>Quyền tạo CRD gần như là quyền cluster-admin.</strong> Ai tạo/sửa CRD đổi được API của cả cụm; ai sửa được CRD có webhook chuyển đổi trỏ tới dịch vụ của mình có thể chen vào đọc/ghi CR. Chỉ cấp cho vài người, có ghi lại (audit — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>).</li>
<li><strong>Webhook của operator chết kéo theo thứ khác.</strong> Nếu operator đăng ký webhook admission với <code>failurePolicy: Fail</code> trên tài nguyên quan trọng, operator chết có thể làm không tạo được đối tượng thuộc phạm vi webhook — chi tiết ở bài 11.3.</li>
<li><strong>Sự cố có thật của người khác</strong> về nâng cấp và add-on: danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> kể lại từng vụ; đọc vài vụ về add-on hay CRD và tự hỏi "cơ chế nào ở bài này chặn được?" — nhiều vụ chặn được bằng kiểm kê, sao lưu CR, thử ở staging và gỡ đúng thứ tự.</li>
</ul>
<p><strong>Trên cụm tự quản trị, cơ chế nào chặn được, cái nào không?</strong> Chặn được: sai thứ tự gỡ (quy trình mục 6), nâng CRD mất bản lưu (mục 5), operator thiếu quyền (đọc RBAC trước). Không chặn được: lỗi trong chính logic operator (cứ <em>tưởng</em> đã dọn mà chưa), hay hệ thống ngoài cụm sai trạng thái — những thứ đó chỉ lộ ra khi diễn tập gỡ ở staging.</p>

<h3>9. Chạy thử từng bước</h3>
<p><strong>Phần A — trên máy bạn (Node 22+, <code>kubectl</code> bản client, không cần cụm; trên Windows dùng Git Bash hoặc WSL cho các lệnh <code>mkdir</code>/<code>touch</code>).</strong> Chép các tệp của bài (<code>lib.mjs</code>, <code>01…05-*.mjs</code>, ba tệp <code>.yaml</code>) vào thư mục <code>chay/cka-11-2-crd-operator/</code> trong một thư mục làm việc, cài js-yaml, tạo tệp kubeconfig rỗng để kubectl không đọc cấu hình máy bạn, rồi chạy từ thư mục làm việc:</p>
<pre><code class="language-bash">npm install js-yaml@4
mkdir -p tmp
touch tmp/kube-trong
node chay/cka-11-2-crd-operator/01-crd-schema.mjs
node chay/cka-11-2-crd-operator/02-rbac-operator.mjs
node chay/cka-11-2-crd-operator/03-xoa-va-finalizer.mjs
node chay/cka-11-2-crd-operator/04-doi-phien-ban.mjs
node chay/cka-11-2-crd-operator/05-cham-de.mjs</code></pre>
<div class="callout warn"><p><strong>Cần thấy trên máy bạn:</strong> năm chương trình in output giống output trong bài (kịch bản mô phỏng xác định, không phụ thuộc thời gian). Riêng 02 và 05 cần <code>kubectl</code> trong PATH — chỉ cần bản client. <strong>Đạt khi:</strong> 01 từ chối đúng LabBooking <code>dat-phong-sai</code> với hai lỗi, và 05 in <code>Điểm: 5/5</code>.</p></div>
<p><strong>Phần B — trên cụm của bạn (kind hoặc kubeadm 3 máy ảo).</strong> Làm theo thứ tự: tạo namespace và CRD → thử CR → di trú (mục 5) → dựng tình huống kẹt → chữa:</p>
<p>Lưu ý: tệp <code>labbooking-mau.yaml</code> gắn sẵn finalizer cho <code>dat-phong-iot</code> để bạn mô phỏng không cần operator; ở cụm thật, finalizer là do operator thêm vào CR.</p>
<pre><code class="language-bash">kubectl create namespace labflow-demo
kubectl apply -f labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl apply -f labbooking-mau.yaml
kubectl get labbookings -n labflow-demo
kubectl delete labbooking dat-phong-iot -n labflow-demo --wait=false
kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml | grep -A2 -E "deletionTimestamp|finalizers"
kubectl patch labbooking dat-phong-iot -n labflow-demo --type=merge -p '{"metadata":{"finalizers":null}}'
kubectl delete crd labbookings.labflow.example.com
kubectl get labbookings -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>apply -f labbooking-mau.yaml</code> tạo hai LabBooking và <em>từ chối</em> <code>dat-phong-sai</code> với lỗi nói <code>room</code> không thuộc danh sách cho phép và <code>hours</code> vượt tối đa; <code>get labbookings</code> hiện các cột <code>Room</code>, <code>Hours</code>, <code>Phase</code> (cột Phase để trống vì chưa có operator ghi status); sau <code>delete --wait=false</code> đối tượng <code>dat-phong-iot</code> <strong>không biến mất</strong>, lệnh <code>grep</code> cho thấy <code>deletionTimestamp</code> và finalizer <code>labflow.example.com/giai-phong-phong</code>; sau <code>patch</code> nó biến mất; sau <code>delete crd</code>, lệnh <code>get labbookings</code> báo máy chủ không có loại tài nguyên đó và <code>dat-phong-mang</code> đã mất theo. <strong>Đạt khi:</strong> bạn quan sát được từng hiện tượng đó và giải thích được hai chữ "không có operator".</p></div>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Đề 1 (gợi ý 5 phút).</strong> Operator LabFlow cần chạy trong namespace <code>labflow-system</code>. Bằng lệnh imperative với <code>--dry-run=client -o yaml</code>, tạo manifest cho: namespace <code>labflow-system</code>, ServiceAccount <code>labflow-operator</code> (trong namespace đó), ClusterRoleBinding <code>labflow-operator</code> nối ServiceAccount đó với ClusterRole <code>labflow-operator</code> đã có, và Deployment <code>labflow-operator</code> 1 bản sao ảnh <code>busybox:1.36</code>. Gộp vào một tệp.</p></div>
<p><strong>Lời giải</strong> — bốn lệnh kubectl, mỗi lệnh thêm <code>--dry-run=client -o yaml</code> (script chấm chạy đúng như vậy, nối bằng <code>---</code>, rồi chấm năm tiêu chí bằng js-yaml):</p>
<div class="out">đã ghi tmp/c112/dap-an.yaml từ 4 lệnh kubectl thật
  đọc lại được: Namespace/labflow-system
  đọc lại được: ServiceAccount/labflow-operator
  đọc lại được: ClusterRoleBinding/labflow-operator
  đọc lại được: Deployment/labflow-operator
  ĐẠT  có đủ 4 tài liệu
  ĐẠT  ServiceAccount nằm ở namespace labflow-system
  ĐẠT  ClusterRoleBinding trỏ ClusterRole labflow-operator
  ĐẠT  subject của binding đúng SA labflow-system/labflow-operator
  ĐẠT  Deployment 1 replica, ảnh busybox:1.36 (không phải latest)
Điểm: 5/5</div>
<div class="callout ok"><p><strong>Đề 2 (gợi ý 6 phút, trên cụm của bạn).</strong> Một namespace <code>thu</code> kẹt <code>Terminating</code>. Tìm đối tượng còn lại trong đó, xác định cái nào mang finalizer, và đưa namespace về trạng thái xoá xong <em>mà không bỏ qua bước dọn nếu bộ điều khiển còn sống</em>. Gợi ý lệnh: <code>kubectl api-resources --verbs=list --namespaced -o name | xargs -n 1 kubectl get --show-kind --ignore-not-found -n thu</code>, rồi <code>kubectl get &lt;kind&gt;/&lt;tên&gt; -n thu -o yaml</code> xem finalizer, rồi kiểm bộ điều khiển (Deployment của operator) còn chạy không; chỉ khi nó đã gỡ hẳn mới <code>kubectl patch</code> đặt <code>finalizers</code> thành <code>null</code>.</p></div>
<div class="callout ok"><p><strong>Đề 3 (gợi ý 5 phút, trên cụm của bạn).</strong> CRD LabBooking đã được áp (<code>labflow-crd.yaml</code>) và namespace <code>labflow-demo</code> đã có. (a) Liệt kê các CRD thuộc nhóm <code>labflow.example.com</code>. (b) Dùng <code>kubectl explain</code> đọc các trường của <code>spec</code> và kiểu của <code>hours</code>. (c) Tạo một CR <code>dat-phong-ai</code> (<code>room: lab-ai</code>, <code>hours: 2</code>) theo đúng schema. (d) In danh sách CR bằng tên gọn và đọc các cột printer. Nếu đề cho cài operator bằng Helm: <code>helm show crds &lt;chart&gt;</code> để xem CRD chart mang theo, <code>helm install …</code>, rồi <code>kubectl get crd</code> để thấy API mới và làm tiếp (b)–(d).</p></div>
<p><strong>Lời giải</strong> (cho phần LabBooking):</p>
<pre><code class="language-bash">kubectl get crd | grep labflow.example.com
kubectl api-resources --api-group=labflow.example.com
kubectl explain labbooking.spec
kubectl explain labbooking.spec.hours
kubectl apply -f - &lt;&lt;'EOF'
apiVersion: labflow.example.com/v1
kind: LabBooking
metadata:
  name: dat-phong-ai
  namespace: labflow-demo
spec:
  room: lab-ai
  hours: 2
EOF
kubectl get lbk -n labflow-demo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai lệnh đầu in <code>labbookings.labflow.example.com</code> và một dòng api-resources có <code>lbk</code>, NAMESPACED <code>true</code>; <code>explain</code> in mô tả trường <code>room</code>, <code>hours</code> (<code>hours</code> kiểu <code>integer</code>); <code>apply</code> báo <code>created</code>; lệnh cuối in bảng với ba cột <code>Room</code>, <code>Hours</code>, <code>Phase</code> — hàng <code>dat-phong-ai</code> có Room <code>lab-ai</code>, Hours <code>2</code>, Phase trống vì chưa có operator ghi status. <strong>Đạt khi:</strong> bảng in đúng các cột đó và bạn chứng minh được một giá trị sai (ví dụ <code>hours: 9</code>) bị chặn.</p></div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Compose trên một VPS: không có CRD, không có operator. Việc "nhân viên chuyên trách" ở đó là <strong>script và cron do bạn viết</strong> — <code>deploy-nha.sh</code> tráo container, job dọn đĩa hằng tuần. Chúng làm đúng việc của một operator nhỏ (đối chiếu mong muốn với thực tế rồi sửa), chỉ khác là chạy theo lịch hoặc khi bạn gõ lệnh, không chạy vòng lặp liên tục, và logic nằm trong Bash chứ không có API nào để người khác khai báo "mong muốn". Tình huống 03/07/2026 (hai quy trình deploy đua nhau) chính là bài toán mà operator giải bằng bầu leader — còn ở VPS bạn giải bằng "chỉ deploy bằng một script chạy tay".</p>
<p><strong>Khi nào đáng dùng CRD/operator?</strong> Khi nhiều đội cùng khai báo một loại tài nguyên theo cách chuẩn hoá (cấp chứng chỉ, tạo cơ sở dữ liệu, đặt phòng lab như LabFlow), cần vòng điều hoà chạy liên tục, và cụm đã có sẵn. Với một VPS và một người vận hành, thêm CRD + operator là thêm một thứ nữa phải nâng cấp, sao lưu và gỡ đúng thứ tự — thường chưa đáng.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host (ngân hàng, khách hàng doanh nghiệp):</strong> danh mục CRD/operator có chủ sở hữu và phiên bản trong Git (cùng sổ add-on như 11.1); cài/nâng/gỡ qua change request, có kế hoạch quay lui; trước thao tác lớn thì có snapshot etcd gần nhất và bản xuất CR; việc gỡ operator được diễn tập ở staging; cảnh báo khi có CRD hoặc namespace ở <code>Terminating</code> quá lâu.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng CRD, operator bạn cài vẫn là của đội — nâng cấp cụm minor mới phải kiểm operator có hỗ trợ không; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp được ghi lại.</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> khả năng cao gặp: "namespace staging kẹt Terminating" hoặc "kubectl delete mãi không xong". Việc đúng là chạy chẩn đoán mục 7 và <em>hỏi người sở hữu operator</em> trước khi gỡ finalizer — không tự ý patch trên môi trường của khách.</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "CRD là gì? Khác operator ở đâu?"</strong> Mẫu: CRD là định nghĩa một loại đối tượng mới trong API Kubernetes, lưu trong etcd; operator là bộ điều khiển chạy trong cụm để <em>làm</em> theo các đối tượng đó. <em>Đào sâu:</em> "Có CRD mà không có operator thì sao?" — CR tạo được nhưng chỉ là dữ liệu. <em>Lỗi hay gặp:</em> nói CRD tự chạy logic.</p>
<p><strong>(Intern/fresher) "Namespace kẹt Terminating thì làm gì?"</strong> Mẫu: xem điều kiện của namespace, liệt kê đối tượng còn lại, tìm cái có finalizer, kiểm bộ điều khiển của nó còn sống không, đưa nó về hoặc gỡ finalizer của đúng đối tượng đó. <em>Đào sâu:</em> "Vì sao không gỡ finalizer của namespace luôn?" — đối tượng bên trong thành mồ côi và việc dọn ngoài cụm không chạy. <em>Lỗi hay gặp:</em> chạy lệnh ép xoá tìm được trên mạng mà không đọc nguyên nhân.</p>
<p><strong>(1–2 năm) "Xoá CRD có ảnh hưởng gì? Gỡ một operator đúng cách?"</strong> Mẫu: xoá CRD xoá mọi CR của nó trên toàn cụm (cả đối tượng con theo ownerReferences); thứ tự gỡ là kiểm kê/sao lưu → xoá CR khi operator còn chạy → gỡ operator → xoá CRD. <em>Đào sâu:</em> "Nếu đã lỡ gỡ operator trước?" — CR kẹt vì finalizer; đưa operator về hoặc patch, nhưng ghi nhận rủi ro tài nguyên ngoài cụm. <em>Lỗi hay gặp:</em> quên rằng Helm có thể xoá CRD đặt trong <code>templates/</code>.</p>
<p><strong>(3+ năm) "Nâng một CRD từ v1alpha1 lên v1 mà không mất dữ liệu — làm sao? <code>storedVersions</code> để làm gì?"</strong> Mẫu: áp CRD có cả hai phiên bản và đặt storage sang bản mới; di trú mọi CR bằng ghi lại; chỉ sau đó cập nhật <code>status.storedVersions</code> và bỏ bản cũ khỏi <code>spec.versions</code>; nếu cấu trúc đổi thì cần conversion webhook và coi nó là thành phần quan trọng. <em>Đào sâu:</em> "Webhook chuyển đổi chết thì sao?" — đọc/ghi CR qua phiên bản khác lỗi; vì vậy đặt nhiều bản sao, có PodDisruptionBudget. <em>Lỗi hay gặp:</em> vá <code>storedVersions</code> tay khi chưa di trú.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài trước: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1 — Add-on bằng Helm và Kustomize</a> (CRD trong <code>crds/</code> so với <code>templates/</code>). Bài sau: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a> (webhook của operator chết thì sao).</li>
<li>Vòng điều hoà và bầu leader: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-4-scheduler-controller">1.4</a>; sao lưu etcd (nơi CR được lưu): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>, kích thước và bảo trì: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>.</li>
<li>RBAC cho người dùng (vai gộp <code>edit</code>): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>. Viết operator của riêng bạn: ngoài phạm vi CKA — khoá <a href="/courses/kubernetes">Kubernetes</a> (đang soạn) và <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn) sẽ nói thêm về khai báo hạ tầng.</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 11</h3>
<div class="note-ct"><p>Mốc 11 là add-on qua Helm/Kustomize cộng một chính sách admission. Từ bài này bạn thêm vào thư mục <code>addons/</code> trong Git: tệp <code>labflow-crd.yaml</code> (CRD <code>LabBooking</code>), <code>operator-rbac.yaml</code>, và một trang <code>GO-OPERATOR.md</code> ghi đúng bốn bước gỡ ở mục 6 cùng kết quả bạn đã diễn tập tình huống kẹt ở mục 7 trên cụm của mình. Bài 11.4 gộp thành mốc nộp được.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy năm chương trình ở mục 9 (Phần A). Mở <code>labflow-crd.yaml</code>, đổi <code>maximum: 4</code> thành <code>maximum: 8</code>, chạy lại 01: <code>dat-phong-sai</code> còn bị từ chối vì lỗi nào?</li>
<li>Trên cụm của bạn: áp CRD, tạo hai LabBooking, xoá <code>dat-phong-iot</code> với <code>--wait=false</code> và xem <code>deletionTimestamp</code>.</li>
<li>Gỡ finalizer bằng <code>kubectl patch</code>, rồi xoá CRD và xác nhận LabBooking còn lại biến mất theo.</li>
<li>Dựng tình huống kẹt namespace: tạo namespace <code>thu</code>, một LabBooking có finalizer, xoá namespace với <code>--wait=false</code>, rồi chữa theo thứ tự ở mục 7.</li>
</ol><p><strong>Đạt khi:</strong> bạn nói được ở bước 2 vì sao đối tượng không biến mất, ở bước 3 vì sao CR thứ hai mất theo CRD, và ở bước 4 in được điều kiện của namespace cùng đối tượng còn lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">CRD — CustomResourceDefinition (định nghĩa tài nguyên tuỳ biến)</span><span class="v">Đối tượng mô tả một loại đối tượng mới; thêm API cho cả cụm.</span></div>
<div class="kv"><span class="k">CR — custom resource (tài nguyên tuỳ biến)</span><span class="v">Một đối tượng thuộc loại do CRD định nghĩa.</span></div>
<div class="kv"><span class="k">operator (bộ điều khiển vận hành)</span><span class="v">Controller gắn với CR, mang tri thức vận hành vào mã; thường chạy như một Deployment.</span></div>
<div class="kv"><span class="k">reconcile (điều hoà)</span><span class="v">Vòng lặp đối chiếu mong muốn với thực tế rồi sửa cho khớp.</span></div>
<div class="kv"><span class="k">finalizer (cờ chờ dọn dẹp)</span><span class="v">Chuỗi trong metadata.finalizers; có nó thì xoá chỉ đặt deletionTimestamp, đối tượng chỉ mất khi danh sách rỗng.</span></div>
<div class="kv"><span class="k">storedVersions (các phiên bản đã lưu)</span><span class="v">Trong status của CRD: mọi phiên bản từng được dùng để lưu CR vào etcd.</span></div>
<div class="kv"><span class="k">ownerReferences (tham chiếu chủ sở hữu)</span><span class="v">Đối tượng con trỏ về chủ; chủ bị xoá thì bộ gom rác xoá con.</span></div>
<div class="kv"><span class="k">Terminating (đang bị xoá)</span><span class="v">Trạng thái đối tượng đã có deletionTimestamp nhưng còn finalizer chưa gỡ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CRD thêm một loại đối tượng vào API của cả cụm; CR chỉ là dữ liệu cho tới khi operator đọc và làm theo.</li>
<li>Operator là bộ điều khiển do bạn cài: kiểm RBAC, bầu leader, tài nguyên và webhook của nó trước khi áp.</li>
<li>Cài theo thứ tự CRD → chờ Established → operator → CR; dùng server-side apply cho CRD lớn.</li>
<li>Đổi phiên bản CRD cần di trú CR rồi mới dọn <code>storedVersions</code> và bỏ bản cũ; không bao giờ vá tay khi chưa di trú.</li>
<li>Xoá CRD xoá mọi CR của nó; gỡ theo thứ tự: kiểm kê → xoá CR khi operator còn chạy → gỡ operator → xoá CRD.</li>
<li>Finalizer không ai gỡ làm CR, CRD rồi namespace kẹt Terminating; chữa bằng cách đưa bộ điều khiển về, chỉ patch tay khi hiểu hệ quả mồ côi.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Extend the Kubernetes API with CustomResourceDefinitions</span><span class="lc-sub">Trang chính thức: cách viết CRD, schema, printer columns, và việc xoá CRD xoá mọi đối tượng của nó.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Versions of CustomResourceDefinitions</span><span class="lc-sub">served, storage, storedVersions, conversion và quy trình nâng đối tượng lên phiên bản lưu mới.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/extend-kubernetes/operator/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Operator pattern</span><span class="lc-sub">Định nghĩa chính thức của operator và cách nó dùng CRD cùng bộ điều khiển.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Finalizers</span><span class="lc-sub">deletionTimestamp, vì sao đối tượng kẹt Terminating và ai được gỡ finalizer.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/garbage-collection/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Garbage Collection</span><span class="lc-sub">ownerReferences và các kiểu xoá dây chuyền (background, foreground).</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/chart_best_practices/custom_resource_definitions/" target="_blank" rel="noopener">
  <span class="lc-ico">⎈</span>
  <span class="lc-body"><span class="lc-title">Helm — Custom Resource Definitions (best practices)</span><span class="lc-sub">Vì sao Helm không nâng cấp hay xoá CRD trong crds/ — liên quan trực tiếp tới nâng và gỡ operator.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — Admission control: built-in plugins, webhooks and ValidatingAdmissionPolicy|||11.3 — Kiểm soát admission: plugin có sẵn, webhook và ValidatingAdmissionPolicy",
      slug: "cka-11-3-admission",
      type: "LESSON",
      isFreePreview: true,
      description: "Admission là cổng kiểm cuối trước etcd: pha mutating chạy trước, pha validating chạy sau; webhook chết với failurePolicy: Fail có thể chặn cả cụm tạo Pod, còn chính sách CEL (ValidatingAdmissionPolicy) chạy ngay trong apiserver không cần webhook — kèm mô phỏng chạy thật, kubectl client, tác vụ kiểu đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Extending the cluster</span>
<h2>Admission is the last house-rules checkpoint before etcd: change first, check after — a dead webhook can lock the whole cluster, while CEL policies need no webhook</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 2:34</strong>, the video says: on 1.37, MutatingAdmissionPolicy needs a feature gate and an alpha API group.<br><strong>Correct:</strong> it has been stable and on by default since <strong>1.36</strong>, in <code>admissionregistration.k8s.io/v1</code>. Only clusters on 1.35 or older must switch it on.</li><li><strong>At 10:24</strong>, the video says: wildcard rules also lock you out of editing the webhook configuration.<br><strong>Correct:</strong> the webhook configuration can always be edited, because webhooks are never called for those objects. Still avoid wildcards: if the webhook dies, Pods, Deployments and Leases are all blocked.</li></ul></div>
<p class="lead">Every write into the cluster, after authentication and authorization, still has to pass <strong>admission</strong> (the rules checkpoint). This lesson teaches four admin skills: knowing what the built-in plugins quietly do to your Pods, understanding why <strong>mutating runs first and validating runs after</strong>, operating <strong>webhooks</strong> (calls out of the apiserver) without letting them lock the cluster, thanks to <code>failurePolicy</code>, and writing a <strong>ValidatingAdmissionPolicy</strong> — a policy written as CEL expressions that runs right inside the apiserver, with no service to deploy.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-11-3-admission/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-11-3-admission/</code>. The program text is in Vietnamese.</p></div>

<h3>1. A short recap — and where this lesson goes</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">lesson 1.2 of this course</a>: kube-apiserver is the only door into the cluster; a write goes through authentication → authorization → <em>admission</em> → etcd; admission has two phases (mutating may <em>change</em> the object, validating may only <em>approve or reject</em>) and a webhook that does not answer is handled by its <code>failurePolicy</code>. Lesson 1.2 showed you a simulation of a dead webhook; this lesson opens each mechanism: what the built-in plugins do, why the order of the two phases matters, every webhook configuration field, and how CEL policies replace webhooks.</p></div>
<p><strong>Everyday analogy.</strong> The building has one front desk. After the desk checks your badge (authentication) and whether you may enter that floor (authorization), your request form still goes through a <em>house-rules office</em>. That office has two teams. The first team <strong>edits the form</strong>: it fills in defaults you forgot, stamps "this room tolerates a 5-minute power cut by default", and attaches an extra sheet. The second team <strong>only reads the form one last time</strong> and stamps "approved" or "returned" — it may not change a single word. The second team always works after the first, because it must read the final version of the form. A <strong>webhook</strong> is when the office cannot decide by itself and <em>phones an outside office</em> asking "may this form pass?". What if the outside office does not pick up? That is exactly the question <code>failurePolicy</code> answers: wait, then <em>return the form</em> (Fail), or <em>let it through</em> (Ignore)?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication + authorization</span><span class="lz-d">Who you are, what you may do (lessons 5.x). Without permission the request stops here and no webhook ever sees it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Admission — mutating</span><span class="lz-d">Built-in plugins, then the mutating webhooks (called one after another), may CHANGE the object.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Schema validation</span><span class="lz-d">The apiserver checks that the changed object still fits the shape of its kind.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Admission — validating</span><span class="lz-d">Built-in plugins, CEL policies and validating webhooks (called in parallel) may only APPROVE or REJECT.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write to etcd</span><span class="lz-d">Stored only if everything passed; one rejection anywhere rejects the whole request.</span></div>
</div>
<p>Two things to remember right away: (1) admission only runs for <strong>create, update and delete</strong> (and a few special verbs such as connecting into a pod) — it <strong>can never block reads</strong> (<code>get</code>, <code>list</code>, <code>watch</code>), per the official page; (2) these plugins are <strong>compiled into the kube-apiserver binary</strong> and only the cluster administrator can configure them — ordinary users cannot add plugins; at most they register webhooks or policies if RBAC allows it.</p>

<h3>2. The four extension points and the built-in plugins</h3>
<p>In the list of built-in plugins the documentation singles out <strong>four special plugins</strong> where you attach your own logic without rebuilding the apiserver:</p>
<div class="kv-grid">
<div class="kv"><span class="k">MutatingAdmissionWebhook (calls mutating webhooks)</span><span class="v">Calls the mutating webhooks that match the request, one after another; each may change the object.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionWebhook (calls validating webhooks)</span><span class="v">Calls matching validating webhooks in parallel; if one rejects, the whole request is rejected.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicy (CEL validation policy)</span><span class="v">Runs CEL expressions inside the apiserver, with no call out. Section 6.</span></div>
<div class="kv"><span class="k">MutatingAdmissionPolicy (CEL mutation policy)</span><span class="v">The matching "change" counterpart. According to the Mutating Admission Policy page it is stable and enabled by default since v1.36, using <code>admissionregistration.k8s.io/v1</code>; older clusters (1.35 and below) need the feature gate plus the alpha/beta API group switched on. This lesson teaches only the validating side.</span></div>
</div>
<p>The other built-in plugins are things whose effects you saw in earlier lessons without knowing their names. The default-on list changes by version; <strong>read on 11 Dec 2026 on the official page for 1.37</strong>, the default list is: <code>CertificateApproval, CertificateSigning, CertificateSubjectRestriction, DefaultIngressClass, DefaultStorageClass, DefaultTolerationSeconds, LimitRanger, MutatingAdmissionPolicy, MutatingAdmissionWebhook, NamespaceLifecycle, PersistentVolumeClaimResize, PodSecurity, Priority, ResourceQuota, RuntimeClass, ServiceAccount, StorageObjectInUseProtection, TaintNodesByCondition, ValidatingAdmissionPolicy, ValidatingAdmissionWebhook</code>. Your cluster may differ — the correct way to see it for your version is <code>kube-apiserver -h | grep enable-admission-plugins</code>, or the page for your version. The plugins admins touch most:</p>
<table><thead><tr><th>Plugin</th><th>Type</th><th>What it does to your request</th><th>Related lesson</th></tr></thead><tbody>
<tr><td><code>ServiceAccount</code></td><td>Mutating + Validating</td><td>Attaches a ServiceAccount to the Pod; if you did not name one it uses <code>default</code>.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a></td></tr>
<tr><td><code>DefaultTolerationSeconds</code></td><td>Mutating</td><td>Adds tolerations for the taints <code>node.kubernetes.io/not-ready</code> and <code>unreachable</code> (effect NoExecute); the default duration is 5 minutes per the docs.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td><code>LimitRanger</code></td><td>Mutating + Validating</td><td>Fills in default requests/limits from the namespace LimitRange, then checks min/max.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a></td></tr>
<tr><td><code>ResourceQuota</code></td><td>Validating</td><td>Rejects the request if it exceeds the namespace quota.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a></td></tr>
<tr><td><code>DefaultStorageClass</code></td><td>Mutating</td><td>A PVC that names no StorageClass gets the cluster's default class.</td><td>9.1</td></tr>
<tr><td><code>NamespaceLifecycle</code></td><td>Validating</td><td>Refuses to create objects in a namespace that does not exist or is being deleted.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a></td></tr>
<tr><td><code>Priority</code></td><td>Mutating + Validating</td><td>Fills the integer priority from <code>priorityClassName</code>; rejects the Pod if the PriorityClass is not found.</td><td>7.4</td></tr>
<tr><td><code>PodSecurity</code></td><td>Validating</td><td>Checks Pods against the namespace's Pod Security Standards (stable since v1.25).</td><td>Learned in depth in the <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> course</td></tr>
<tr><td><code>NodeRestriction</code></td><td>Validating</td><td><strong>Not in the default list</strong> above — kubeadm adds it with the flag <code>--enable-admission-plugins=NodeRestriction</code>. Each kubelet may only modify its own Node and the Pods bound to that node; it may not delete its own Node nor label itself <code>node-role.kubernetes.io/…</code>.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a></td></tr>
</tbody></table>
<p>Two flags you must tell apart: <code>--enable-admission-plugins</code> <strong>adds</strong> plugins beyond the default group, <code>--disable-admission-plugins</code> <strong>removes</strong> default plugins (even when they are in the enabled-by-default list). On a kubeadm cluster the flags live in the static pod manifest <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code>; edit the file and the kubelet rebuilds the apiserver — and one wrong comma keeps the apiserver from starting, so always copy the file elsewhere first (the exact skill of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p>

<h3>3. Mutating first, validating after — see the order with your own eyes</h3>
<p>The rule from the docs: <strong>phase 1 runs all the changers; phase 2 runs all the checkers; one rejection in either phase rejects the whole request</strong>. Three consequences every admin must know:</p>
<ol>
<li><strong>Checkers always see the already-changed version.</strong> So a policy "every container must have <code>limits.memory</code>" does not punish users who forgot: if the namespace has a LimitRange, the LimitRanger plugin (change phase) has already filled it in before the policy (check phase) reads the object.</li>
<li><strong>When a webhook changes the object, the built-in changers run again.</strong> The docs say it plainly: built-in mutating plugins are re-run when a mutating webhook modifies the object; a webhook that wants to be called again when other plugins change the object afterwards declares <code>reinvocationPolicy: IfNeeded</code> (default <code>Never</code>), and it must be <em>idempotent</em> — a second call on an already-changed object must not break it or duplicate its change.</li>
<li><strong>A rule that must see the final object has to be validating.</strong> The docs recommend exactly this, because after your mutating webhook something else may still change the object.</li>
</ol>
<p>The simulation below runs a Pod through both phases. It reads <em>the lesson's own files</em> <code>ns.yaml</code>, <code>limitrange.yaml</code>, <code>vap-pod-chuan.yaml</code>, <code>webhook-mutating.yaml</code>, <code>webhook-validating.yaml</code> and the Pods that <code>kubectl</code> really generated (section 9). <strong>This is a simulation, not real Kubernetes.</strong> It keeps: the two phases, mutating webhooks called one after another, built-in plugins re-run when a webhook changes the object, <code>reinvocationPolicy</code>, <code>objectSelector</code>/<code>namespaceSelector</code>. It <em>skips</em>: other built-in plugins (PodSecurity, ResourceQuota…), schema validation, network and TLS to the webhook, and the real order of individual plugins in the source — you should not rely on the order between plugins of the same phase. The two "webhooks" in the demo are a few lines of the lesson's JavaScript, not real services.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/admission-controllers/

▶ Pod web-tot @lab (nginx:1.27, chưa khai limits)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:1.27, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)

▶ Pod web-chen-log @lab (nhãn inject-log=true)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: đã sửa đối tượng (thêm container log-agent)
    → có webhook sửa đối tượng ⇒ plugin mutating có sẵn chạy LẠI (reinvocation)
    LimitRanger: container log-agent nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com (reinvocationPolicy: IfNeeded): gọi lại lần 2 → không đổi gì (idempotent)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:1.27, limits.memory=256Mi], log-agent[busybox:1.36, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)</div>
<p>Read the second Pod closely (<code>web-chen-log</code>, labelled <code>inject-log=true</code>): the webhook adds a <code>log-agent</code> container, and <em>right after</em> that LimitRanger runs again and fills in limits for the newly added container — so if your rule "every container has a limit" lives in the check phase, the injected container already satisfies it. The other three Pods show three different outcomes of the check phase:</p>
<div class="out">▶ Pod web-latest @lab (nginx:latest)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:latest, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Deny"]
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: TỪ CHỐI — ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

▶ Pod web-anh-la @lab (ảnh từ evil.example.net)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container miner nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: miner[evil.example.net/miner:1.0, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: TỪ CHỐI RÕ RÀNG — "ảnh từ registry không được phép: evil.example.net" (failurePolicy không liên quan)
  KẾT QUẢ: TỪ CHỐI — webhook "quet-anh.labflow.example.com" trả allowed:false — ảnh từ registry không được phép: evil.example.net

▶ Pod web-latest @staging (namespace chưa bật enforce)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:latest, limits.memory=—]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: không khớp (namespaceSelector/objectSelector) → bỏ qua
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Warn","Audit"]
    webhook quet-anh.labflow.example.com: cho qua
    CẢNH BÁO gửi về client: Validation failed for ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-quan-sat': ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)</div>
<p>Note the Pod in the <code>staging</code> namespace: it has no LimitRange so <code>limits.memory</code> stays empty, and the binding there only <em>warns</em> (Warn + Audit), so the Pod is still created — that is how a policy is introduced into a cluster gradually, covered in section 7. The Pod <code>web-anh-la</code> is rejected by the <em>webhook</em> explicitly with <code>allowed: false</code>; in that case <code>failurePolicy</code> is irrelevant.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Check phase (validating)</span><span class="lz-v">Built-in checkers (ResourceQuota, PodSecurity…), CEL policies, validating webhooks called in parallel. Approve/reject only; they see the already-changed object.</span></div>
<div class="lz-layer"><span class="lz-k">Schema validation</span><span class="lz-v">After changes the object must still fit the shape of its kind.</span></div>
<div class="lz-layer"><span class="lz-k">Change phase (mutating)</span><span class="lz-v">Built-in changers (ServiceAccount, DefaultTolerationSeconds, LimitRanger…) + mutating webhooks called one by one; re-run if a webhook changes the object.</span></div>
<div class="lz-layer"><span class="lz-k">Authorization (RBAC)</span><span class="lz-v">No permission, the request dies here — the webhook was never called.</span></div>
</div>

<h3>4. Webhooks: a call out of the apiserver — every configuration field</h3>
<p>An <strong>admission webhook</strong> is an HTTPS service you (or a tool you install) run; the apiserver sends it an <strong>AdmissionReview</strong> (the wrapper of an admission request, containing the object being written and information about the caller) and receives an AdmissionReview back with <code>allowed: true</code> or <code>false</code>. A mutating webhook may attach a JSON patch (docs: the only supported <code>patchType</code> is <code>JSONPatch</code>). When rejecting, the webhook can customize the HTTP code and message through the <code>status</code> field. Here is the lesson's configuration (<code>webhook-validating.yaml</code>) — read it field by field:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: quet-anh.labflow.example.com
webhooks:
  - name: quet-anh.labflow.example.com
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service:
        namespace: policy
        name: image-scan
        path: /validate-pods
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["pods"]
        scope: Namespaced
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy"]
    matchConditions:
      - name: bo-qua-kubelet
        expression: '!("system:nodes" in request.userInfo.groups)'</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">rules (matching rules)</span><span class="v">Match by <code>operations</code>, <code>apiGroups</code>, <code>apiVersions</code>, <code>resources</code> and <code>scope</code> (<code>Namespaced</code>/<code>Cluster</code>/<code>*</code>). Only matching requests reach the webhook.</span></div>
<div class="kv"><span class="k">namespaceSelector / objectSelector (label selectors)</span><span class="v">Narrow by the namespace's labels or the object's own labels. Every namespace carries the label <code>kubernetes.io/metadata.name</code>, so you can exclude by name.</span></div>
<div class="kv"><span class="k">matchPolicy (how API versions match)</span><span class="v">Default <code>Equivalent</code>: a request made through another API version of the same resource still reaches the webhook. <code>Exact</code> does not.</span></div>
<div class="kv"><span class="k">matchConditions (extra CEL conditions)</span><span class="v">Finer filtering in CEL (CEL = Common Expression Language, a small expression language; section 6 teaches it properly). The expression sees <code>request</code>, the admission request, and <code>request.userInfo</code> says <em>who</em> sent it (user name and groups). The file uses <code>!("system:nodes" in request.userInfo.groups)</code>, which reads "the caller is NOT in the group <code>system:nodes</code>" — i.e. skip requests sent by kubelets/nodes. All conditions must be true for the webhook to be called.</span></div>
<div class="kv"><span class="k">timeoutSeconds (answer deadline)</span><span class="v">From 1 to 30 seconds, default 10. The docs encourage short values.</span></div>
<div class="kv"><span class="k">failurePolicy (when the call fails)</span><span class="v">Fail (reject) or Ignore (let through). The default in <code>admissionregistration.k8s.io/v1</code> is <strong>Fail</strong>. Section 5.</span></div>
<div class="kv"><span class="k">sideEffects (side effects)</span><span class="v">Required (<code>None</code>, <code>NoneOnDryRun</code>…). A webhook that does not declare itself free of side effects on dry-run will not be sent a <code>--dry-run=server</code> request and <strong>the API request fails</strong>.</span></div>
<div class="kv"><span class="k">clientConfig (how to call it)</span><span class="v">Either <code>service</code> (namespace, name, path, port) or <code>url</code> (must start with <code>https://</code>). With a <code>caBundle</code> so the apiserver can verify the webhook's certificate; for a <code>service</code>, the certificate must be valid for <code>&lt;service-name&gt;.&lt;namespace&gt;.svc</code>.</span></div>
<div class="kv"><span class="k">reinvocationPolicy (mutating only)</span><span class="v"><code>Never</code> (default) or <code>IfNeeded</code>; see section 3.</span></div>
</div>
<p>Two operational details are often missed. <strong>One:</strong> by default the apiserver does <em>not</em> authenticate itself to the webhook (the docs' example webhook server leaves <code>ClientAuth</code> empty). To let a webhook know it really is the apiserver calling, you configure an <code>AdmissionConfiguration</code> file (flag <code>--admission-control-config-file</code>) that points to a kubeconfig with credentials — see the sample <code>admission-config.yaml</code> in the lesson folder. <strong>Two:</strong> a new webhook configuration needs a few seconds to take effect, and a webhook running inside the cluster is <strong>an ordinary Pod</strong> — it must also be created, scheduled and have its image pulled like any Pod. That second detail is the seed of the incident in the next section.</p>

<h3>5. failurePolicy: what does the cluster do when a webhook is dead?</h3>
<p>Per the docs, <code>failurePolicy</code> applies to errors <em>when calling</em> the webhook: network errors, timeouts or failed connections; the webhook returning a non-2xx HTTP status or a malformed body; the apiserver failing to build the request; and (for mutating) an undecodable patch. <strong>In contrast, if the webhook answers properly with <code>allowed: false</code>, the request is always rejected, whatever the <code>failurePolicy</code>.</strong> That is a rejection, not a failure. The simulation below reads <code>timeoutSeconds: 5</code> from the configuration file and lets the webhook meet each situation:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/

A. Ma trận: webhook quet-anh gặp từng tình huống × failurePolicy (timeoutSeconds: 5)
  tình huống                                            Fail                                Ignore
  Pod sau Service đang chạy, trả allowed:true           cho qua (chờ 0s)                    cho qua (chờ 0s)
  Pod sau Service trả allowed:false (từ chối rõ ràng)   TỪ CHỐI                             TỪ CHỐI
  Không có Pod nào sau Service (connection refused)     TỪ CHỐI (connection refused)        cho qua, bỏ qua webhook
  Webhook trả HTTP 500                                  TỪ CHỐI (HTTP 500)                  cho qua, bỏ qua webhook
  Webhook trả nội dung không phải AdmissionReview       TỪ CHỐI (phản hồi sai định dạng)    cho qua, bỏ qua webhook
  Webhook trả lời sau 3 giây                            cho qua (chờ 3s)                    cho qua (chờ 3s)
  Webhook trả lời sau 8 giây                            TỪ CHỐI (timeout sau 5 giây)        cho qua, bỏ qua webhook

B. Thời gian chờ TỐI ĐA cộng dồn khi webhook không trả lời (tính từ cấu hình, không đo):
  3 mutating webhook, timeoutSeconds bỏ trống (mặc định 10), gọi TUẦN TỰ: tối đa 30 giây mỗi yêu cầu
  3 mutating webhook, timeoutSeconds: 2, gọi TUẦN TỰ: tối đa 6 giây mỗi yêu cầu
  3 validating webhook, timeoutSeconds: 5, gọi SONG SONG: tối đa 5 giây mỗi yêu cầu</div>
<p>The two columns express two philosophies. <strong>Fail (fail-closed):</strong> security matters more than availability; when the webhook is dead <em>nobody can create Pods</em> in its scope. <strong>Ignore (fail-open):</strong> availability matters more; when the webhook is dead the policy is temporarily gone and a bad actor (or a careless user) may slip through meanwhile. There is no universal right answer; a common way to choose: a webhook that <em>injects a helper sidecar</em> or <em>adds labels</em> gets Ignore; a webhook that <em>blocks disallowed images</em> in a tightly managed cluster gets Fail — but then <strong>you must make the webhook almost never die</strong> (several replicas, spread across nodes, its own namespace excluded). Section B of the output also shows a cost few people count: each mutating webhook is waited on <em>one after another</em>, so three dead webhooks with the default timeout can add up to 30 seconds to <em>every</em> matching request (a figure computed from the configuration, not measured).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a webhook that blocks its own Pod.</strong> A webhook runs as a Pod; if its <code>rules</code> match every Pod CREATE and there is no <code>namespaceSelector</code> excluding the webhook's own namespace, then when the webhook Pod disappears (node drained, OOM-killed) the ReplicaSet wants to create a replacement → the apiserver calls the webhook → nobody answers → <code>Fail</code> → rejected → the ReplicaSet retries forever. The webhook <em>never</em> comes back by itself, and every new Pod in other namespaces is rejected too. How to avoid it: always exclude <code>kube-system</code> and the webhook's own namespace with <code>namespaceSelector</code>; run at least 2 replicas spread across nodes; keep <code>timeoutSeconds</code> short.</p></div>
<p>The next simulation rebuilds that loop minute by minute, twice: a wrong configuration (no <code>namespaceSelector</code>) and a right one (excluding <code>policy</code> and <code>kube-system</code>). <strong>This simulation has no network and no real controller backoff</strong> — it only illustrates the "who blocks whom" logic.</p>
<div class="out">C. Webhook tự khoá mình: webhook chạy thành Pod trong namespace "policy"; rules khớp mọi Pod CREATE.

  ── Cấu hình sai: không có namespaceSelector (webhook tự chặn Pod của chính nó)
  phút 0 : webhook sống. Pod ở lab: cho qua
  phút 1 : node chứa Pod webhook bị drain ⇒ Pod webhook biến mất (chưa có Pod thay thế)
  phút 2 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  phút 3 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  phút 4 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
          lúc này Pod mới ở namespace lab: TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  cứu    : kubectl delete validatingwebhookconfiguration quet-anh.labflow.example.com (hoặc đổi failurePolicy sang Ignore) — rồi Pod webhook mới tạo được
           (không còn webhook chặn ⇒ ReplicaSet tạo được Pod thay thế ở namespace policy)
  cuối   : webhook đã sống lại

  ── Cấu hình đúng: namespaceSelector loại namespace "policy" và "kube-system"
  phút 0 : webhook sống. Pod ở lab: cho qua
  phút 1 : node chứa Pod webhook bị drain ⇒ Pod webhook biến mất (chưa có Pod thay thế)
  phút 2 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → cho qua (webhook không áp cho namespace này)
           Pod webhook được tạo, chạy lại
          lúc này Pod mới ở namespace lab: cho qua
  cuối   : webhook đã sống lại</div>
<p><strong>How to rescue the cluster when a webhook is dead</strong> — work from lightest to heaviest:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Find the culprit</div><div class="lz-nsub">The error message of the rejected request names the webhook. <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations</code> lists the configurations; <code>kubectl get &lt;kind&gt; &lt;name&gt; -o yaml</code> shows <code>failurePolicy</code>, <code>rules</code>, <code>service</code>. Check whether the Service has Pods behind it: <code>kubectl -n &lt;ns&gt; get endpointslices -l kubernetes.io/service-name=&lt;service-name&gt;</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lower failurePolicy to Ignore</div><div class="lz-nsub"><code>kubectl patch validatingwebhookconfiguration &lt;name&gt; --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]'</code>. The cluster can create Pods again at once, but the policy is temporarily off — record it and tell the security owner.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Delete the webhook configuration</div><div class="lz-nsub"><code>kubectl delete validatingwebhookconfiguration &lt;name&gt;</code>. Use it when that is faster than rebuilding the webhook; re-apply the configuration (from Git) once the webhook is alive.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Last resort: disable the plugin on the apiserver</div><div class="lz-nsub">Only when even <code>kubectl</code> cannot fix it. Edit the kube-apiserver static pod manifest and add <code>--disable-admission-plugins=ValidatingAdmissionWebhook</code> (or Mutating…). The docs say that disabling the plugin also means disabling the matching configuration object with <code>--runtime-config</code> — read carefully before doing it, and undo it as soon as you are done.</div></div></div>
</div>
<p>Steps 2 and 3 always work thanks to a built-in escape hatch: the API docs state that webhooks are <em>never</em> called for requests on ValidatingWebhookConfiguration and MutatingWebhookConfiguration objects themselves, so the cluster cannot get into an unrecoverable state. That hatch only saves the webhook configuration, not the rest: <code>rules</code> such as <code>*</code> still block Pods, Deployments, Leases, Nodes… when the webhook dies. So <strong>never write <code>rules</code> such as <code>*</code> over everything</strong> without a selector or <code>matchConditions</code> that narrows it.</p>

<h3>6. ValidatingAdmissionPolicy: policies written in CEL, no webhook needed</h3>
<p>Every weakness in section 5 comes from the <em>network call</em>. <strong>ValidatingAdmissionPolicy (VAP)</strong> removes that call: the docs describe it as a "declarative, in-process alternative" to validating webhooks, <strong>stable since Kubernetes v1.30</strong>. The rules are written in <strong>CEL — Common Expression Language</strong>, a small expression language from Google that Kubernetes uses in many places. A policy has three parts:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ValidatingAdmissionPolicy (the policy)</span><span class="v">Describes the <em>abstract logic</em>: which resources it matches, the check expressions, the error messages. On its own it <strong>has no effect yet</strong>.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicyBinding (the binding)</span><span class="v">Attaches a policy to a concrete scope (which namespaces), picks the <code>validationActions</code> (Deny/Warn/Audit) and the parameters. You need <em>both</em> for the policy to run.</span></div>
<div class="kv"><span class="k">Parameter resource (params)</span><span class="v">Optional. An object (a ConfigMap or a CRD) holding concrete numbers, so the same policy can use different thresholds in different namespaces.</span></div>
</div>
<p>This is the lesson's policy (<code>vap-pod-chuan.yaml</code>). It has two rules: images must pin a specific tag (no <code>:latest</code>, no missing tag) and every container — including <code>initContainers</code> — must declare <code>limits.memory</code>. Two bindings for the same policy: namespaces with the <code>enforce</code> label get <strong>Deny</strong>, namespaces without the label only get <strong>Warn + Audit</strong>:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: pod-chuan.labflow.example.com
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
  variables:
    - name: containers
      expression: "object.spec.containers + (has(object.spec.initContainers) ? object.spec.initContainers : [])"
    - name: anhXau
      expression: "variables.containers.filter(c, !c.image.matches(':[^/]+$') || c.image.endsWith(':latest'))"
  validations:
    - expression: "size(variables.anhXau) == 0"
      messageExpression: "'ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: ' + variables.anhXau[0].image"
      reason: Invalid
    - expression: "variables.containers.all(c, has(c.resources) &amp;&amp; has(c.resources.limits) &amp;&amp; 'memory' in c.resources.limits)"
      message: "mọi container (kể cả initContainers) phải khai resources.limits.memory"
      reason: Invalid
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: pod-chuan-ap-dung
spec:
  policyName: pod-chuan.labflow.example.com
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.example.com/enforce: "true"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: pod-chuan-quan-sat
spec:
  policyName: pod-chuan.labflow.example.com
  validationActions: [Warn, Audit]
  matchResources:
    namespaceSelector:
      matchExpressions:
        - key: labflow.example.com/enforce
          operator: DoesNotExist
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system"]</code></pre>
<p><strong>What the policy covers.</strong> The variable <code>containers</code> joins <code>spec.containers</code> with <code>spec.initContainers</code> (<code>has(object.spec.initContainers) ? … : []</code>, because the field is absent on most Pods). If it listed only <code>spec.containers</code>, a Pod could hide <code>nginx:latest</code> or a limit-less container in an init container and walk straight through a policy called "standard". Ephemeral containers (added by <code>kubectl debug</code>) are not a gap here: they are not part of a Pod <code>CREATE</code> and arrive through a separate sub-resource, so this policy, which matches only <code>CREATE</code> on <code>pods</code>, never sees them — if you must police them too, you need another rule on <code>pods/ephemeralcontainers</code>. About the second binding: <code>Warn + Audit</code> matches every namespace without the <code>enforce</code> label, which would include <code>kube-system</code> and produce warnings and audit lines for system Pods nobody here owns, so the binding excludes <code>kube-system</code> with a second <code>matchExpressions</code> entry (<code>kubernetes.io/metadata.name NotIn [kube-system]</code>). Without that line you would get exactly that noise.</p>
<p>Reading it piece by piece: <code>matchConstraints.resourceRules</code> selects Pods on <code>CREATE</code>; <code>variables</code> name reusable parts (a variable is evaluated lazily, the first time it is needed); <code>validations[].expression</code> must be <code>true</code> to pass; <code>message</code> is static text, <code>messageExpression</code> is an expression producing dynamic text; <code>reason</code> picks the HTTP code returned (supported values per the docs: <code>Unauthorized</code>, <code>Forbidden</code>, <code>Invalid</code>, <code>RequestEntityTooLarge</code>). Inside expressions these variables are available: <code>object</code> (the object being written; <code>null</code> on DELETE), <code>oldObject</code> (the old version; <code>null</code> on CREATE), <code>request</code>, <code>params</code>, <code>namespaceObject</code>, <code>authorizer</code>, <code>variables</code>.</p>
<p>The evaluator below is <strong>a reduced CEL evaluator I wrote for this lesson (about 150 lines of JavaScript in <code>lib.mjs</code>) — not the cel-go library the apiserver uses</strong>. It understands only the subset the lesson uses (field access, <code>&amp;&amp;</code> <code>||</code> <code>!</code>, comparisons, <code>in</code>, <code>has()</code>, <code>size()</code>, <code>int()</code>, <code>startsWith/endsWith/contains/matches</code>, <code>all/exists/filter</code>) and reads the exact expression strings from the YAML file. It skips schema-based type checking and the cost limits of real CEL. Part A runs the two rules on four <em>raw</em> Pods (before LimitRanger); part B shows failing expressions and how <code>has()</code> prevents errors:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
Chính sách: pod-chuan.labflow.example.com (failurePolicy: Fail)

A. Hai validations trên 4 Pod thô (chưa qua LimitRanger — Pod chưa có limits):
  web-tot        image=nginx:1.27                 #0 (tag cụ thể)=true  #1 (có limits.memory)=false
  web-latest     image=nginx:latest               #0 (tag cụ thể)=false #1 (có limits.memory)=false
  web-khong-tag  image=nginx                      #0 (tag cụ thể)=false #1 (có limits.memory)=false
  web-anh-la     image=evil.example.net/miner:1.0 #0 (tag cụ thể)=true  #1 (có limits.memory)=false

B. Biểu thức LỖI (trường không tồn tại) và cách has() tránh lỗi:
  object.spec.replicas &gt; 1
      → LỖI: no such key: replicas   (viết nhầm: Pod không có spec.replicas)
  has(object.spec.replicas) &amp;&amp; object.spec.replicas &gt; 1
      → false   (bọc has() — an toàn, ra false)
  false &amp;&amp; object.spec.replicas &gt; 1
      → false   (CEL: một vế false thì cả &amp;&amp; là false dù vế kia lỗi)
  object.spec.containers[0].image.startsWith("nginx") ? "nginx" : "khác"
      → "nginx"   (toán tử ba ngôi)
  object.spec.containers.exists(c, c.image.contains('nginx'))
      → true   (macro exists() duyệt danh sách container)</div>
<p><strong>Where does the rejection show up for a Deployment?</strong> This policy sits on <code>pods</code>, so <code>kubectl apply -f deployment.yaml</code> is <em>not</em> blocked: the Deployment object is created without a word, then its ReplicaSet tries to create the Pods and each Pod CREATE is denied. The learner sees "apply succeeded, but there are no Pods" (<code>READY 0/3</code>). The <code>denied request</code> message lives on the ReplicaSet, not on the apply output: run <code>kubectl describe rs -n &lt;ns&gt;</code> (the Events at the bottom) or <code>kubectl get events -n &lt;ns&gt; --sort-by=.lastTimestamp</code>. To get an error right at <code>apply</code>, the policy would have to match <code>deployments</code> too (the replicas policy of this section does exactly that).</p>
<p>The last lines of part B are worth remembering. <code>has(object.spec.replicas) &amp;&amp; …</code> is safe because <code>has()</code> asks "is this field present?" instead of reading it; and CEL lets <code>false &amp;&amp; (error)</code> evaluate to <code>false</code> — if one side already decides the result, an error on the other side does not matter. For maps, prefer the <code>in</code> operator: <code>'memory' in c.resources.limits</code>. <code>has(c.resources.limits.memory)</code> also works, but it cannot express an unusual key such as <code>example.com/x</code> (the dot and slash break the field path) or a key held in a variable, while <code>in</code> takes any string.</p>
<h4>validationActions and failurePolicy: two different things</h4>
<p>This is where learners mix things up. Per the docs: <strong>an expression that evaluates to <code>false</code> is always enforced according to the binding's <code>validationActions</code></strong> — <code>Deny</code> (reject), <code>Warn</code> (return a warning to the client), <code>Audit</code> (record in the audit log, lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>); <code>Deny</code> and <code>Warn</code> may not be used together. <code>failurePolicy</code> (<code>Fail</code> by default, or <code>Ignore</code>) decides something else: what happens when the policy itself <em>fails</em> — an expression errors (a mistyped field name), parameters are not found, a misconfiguration. Failures are enforced according to <code>validationActions</code> only when <code>failurePolicy</code> is <code>Fail</code>; with <code>Ignore</code> they are ignored. The next simulation reads <code>vap-replicas-param.yaml</code> (a policy with parameters taken from a ConfigMap, one threshold per namespace) and two ConfigMaps generated by <code>kubectl</code>, then runs the scenarios:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: gioi-han-replicas.labflow.example.com
spec:
  failurePolicy: Fail
  paramKind:
    apiVersion: v1
    kind: ConfigMap
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "params != null"
      message: "thiếu tham số: binding phải trỏ tới một ConfigMap"
    - expression: "object.spec.replicas &lt;= int(params.data.maxReplicas)"
      messageExpression: "'replicas ' + string(object.spec.replicas) + ' vượt trần ' + params.data.maxReplicas + ' của namespace'"
      reason: Invalid
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: replicas-lab
spec:
  policyName: gioi-han-replicas.labflow.example.com
  validationActions: [Deny]
  paramRef:
    name: replica-lab
    namespace: admission-params
    parameterNotFoundAction: Deny
  matchResources:
    namespaceSelector:
      matchLabels:
        env: lab
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: replicas-con-lai
spec:
  policyName: gioi-han-replicas.labflow.example.com
  validationActions: [Warn, Audit]
  paramRef:
    name: replica-chung
    namespace: admission-params
    parameterNotFoundAction: Deny
  matchResources:
    namespaceSelector:
      matchExpressions:
        - key: env
          operator: NotIn
          values: ["lab"]</code></pre>
<p>Scenario A: all parameters present — a Deployment with 5 replicas in <code>lab</code> (ceiling 3, <code>Deny</code>) is rejected with exactly the message shape from the docs (<code>ValidatingAdmissionPolicy '…' with binding '…' denied request: …</code>); a Deployment with 12 replicas in <code>staging</code> (ceiling 10, <code>Warn + Audit</code>) still passes with a warning.</p>
<div class="out">=== A. Đủ tham số (replica-lab=3, replica-chung=10) ===

▶ Pod web-tot @lab
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "mọi container (kể cả initContainers) phải khai resources.limits.memory" → actions ["Deny"]
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: mọi container (kể cả initContainers) phải khai resources.limits.memory

▶ Pod web-latest @lab
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Deny"]
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

…
▶ Pod web-latest @staging
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-quan-sat': ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest
    Audit: pod-chuan.labflow.example.com/pod-chuan-quan-sat: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

▶ Deployment 5 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: SAI "replicas 5 vượt trần 3 của namespace" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: replicas 5 vượt trần 3 của namespace

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: đạt mọi validations
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: CHO QUA

▶ Deployment 12 replicas @staging
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: SAI "replicas 12 vượt trần 10 của namespace" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-con-lai': replicas 12 vượt trần 10 của namespace
    Audit: gioi-han-replicas.labflow.example.com/replicas-con-lai: replicas 12 vượt trần 10 của namespace
</div>
<p>Scenarios B–D are three ways a <em>policy shoots its own foot</em>: B — the parameter ConfigMap of the Warn binding is deleted: only a warning (because the failure is enforced per <code>validationActions</code> = Warn/Audit), no block. C — the parameter ConfigMap of the <strong>Deny</strong> binding is deleted and <code>parameterNotFoundAction: Deny</code>: even a valid Deployment is rejected. D — a mistyped field name: <code>Fail</code> blocks every matching Deployment, <code>Ignore</code> silently lets everything through (an invisible policy).</p>
<div class="out">=== B. Mất ConfigMap replica-chung (binding Warn+Audit, parameterNotFoundAction: Deny) ===

▶ Deployment 12 replicas @staging
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: LỖI "không tìm thấy tham số admission-params/replica-chung" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-con-lai': không tìm thấy tham số admission-params/replica-chung
    Audit: gioi-han-replicas.labflow.example.com/replicas-con-lai: không tìm thấy tham số admission-params/replica-chung

=== C. Mất ConfigMap replica-lab (binding Deny, parameterNotFoundAction: Deny) — ngay cả Deployment hợp lệ cũng bị chặn ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "không tìm thấy tham số admission-params/replica-lab" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: không tìm thấy tham số admission-params/replica-lab

=== D. Biểu thức gõ sai (object.spec.replica) với failurePolicy: Fail ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "biểu thức #0 lỗi: no such key: replica" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: biểu thức #0 lỗi: no such key: replica

=== D. Biểu thức gõ sai (object.spec.replica) với failurePolicy: Ignore ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "biểu thức #0 lỗi: no such key: replica" nhưng failurePolicy: Ignore → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: CHO QUA</div>
<p>Two more facts help you catch mistakes early. <strong>Type checking:</strong> when you create or update a policy the apiserver parses it (a syntax error is rejected at once), then type-checks it against the kinds in <code>matchConstraints</code> and writes the result to <code>status.typeChecking</code> — for example a warning <code>undefined field 'replicas'</code>. The docs stress that <em>type checking does not affect behaviour</em>: a policy with a type error is still created and still runs, so after every apply you must read <code>status.typeChecking</code> (command in section 9). <strong>Parameters:</strong> <code>parameterNotFoundAction</code> inside <code>paramRef</code> is a required field; <code>Allow</code> treats missing parameters as a pass, <code>Deny</code> applies the <code>failurePolicy</code>. And so the reader of an error message does not have to guess, use <code>messageExpression</code> to state the real value (like <code>replicas 5 exceeds ceiling 3</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a policy that matches <code>UPDATE</code> blocks the very fix.</strong> If <code>operations</code> includes <code>UPDATE</code> and an <em>old</em> Deployment already violates it (say 8 replicas while the new ceiling is 3), then even scaling down to 6 is rejected because the new version still violates — the on-call person cannot fix an incident by scaling. How to avoid it: start with <code>CREATE</code>; if you need <code>UPDATE</code>, use <code>oldObject</code> so you only block changes that make things worse (or use Warn first); and remember that objects that existed before the policy are not "rescanned" — only new write requests go through admission.</p></div>
<p><strong>Limits of VAP.</strong> It only <em>checks</em> (it does not change — the changing counterpart is MutatingAdmissionPolicy, stable since v1.36), and its expressions cannot call outside services. If you want to "ask a scanner whether this image has vulnerabilities" or "look up a CMDB" you still need a webhook (or a third-party policy tool, which usually runs as a webhook; the <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> course will cover this in depth). The docs also state that VAP cannot intercept the admission configuration kinds themselves (<code>ValidatingAdmissionPolicies</code>, <code>…Bindings</code> and the Mutating counterparts) when created through the REST API, to avoid circular dependencies; the 1.37 page also mentions "manifest-based admission control" — policies kept on disk behind a feature gate, where a broken policy is no longer an unrecoverable disaster because it lives in a file instead of in the API. This lesson does not teach that mechanism: check the official page for your version.</p>

<h3>7. Which tool, and how to introduce a policy safely</h3>
<table><thead><tr><th>Need</th><th>Tool</th><th>Why</th></tr></thead><tbody>
<tr><td>The rule only needs to read the object being written (labels, image, replicas, hostNetwork…)</td><td><strong>VAP</strong></td><td>No service to die, no certificates, low latency.</td></tr>
<tr><td>You must override/fill in values or inject a container</td><td>Mutating webhook (or MutatingAdmissionPolicy on a v1.36+ cluster)</td><td>VAP cannot change objects.</td></tr>
<tr><td>You must ask an outside system (image scan, config store, signatures)</td><td>Validating webhook</td><td>CEL cannot make network calls.</td></tr>
<tr><td>Many rules, many teams, you want a ready library and reports</td><td>A policy tool (usually running as a webhook)</td><td>Learned in depth in the Cloud &amp; Container Security course.</td></tr>
</tbody></table>
<p><strong>A path for introducing a policy into a running cluster</strong> (I call it "three rungs", and it is what the course project uses): (1) create the policy + binding with <code>validationActions: [Audit]</code> or <code>[Warn, Audit]</code> for all namespaces, and <em>read the audit log</em> to learn how many workloads violate it; (2) tell the teams to fix them, then switch to <code>Deny</code> namespace by namespace using a label (exactly how the two bindings in <code>vap-pod-chuan.yaml</code> use the label <code>labflow.example.com/enforce</code>); (3) when violations are gone, switch to <code>Deny</code> cluster-wide. Each rung comes with a change request and a rollback plan (delete the binding and the policy stops at once).</p>

<h3>8. Incidents and safety</h3>
<p><strong>A sourced incident.</strong> The site <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (a catalogue of Kubernetes incidents told by the teams themselves) lists a 2019 Jetstack entry titled "How a simple admission webhook lead to a cluster outage", tagged <code>ValidatingWebhookConfiguration</code> and <code>GKE node auto-repair</code>; the "impact" k8s.af records is prolonged downtime of a non-production environment, lost nodes and a failed master upgrade. When this lesson was written the original post could not be loaded, so I <strong>quote only the description line on k8s.af and do not retell the sequence of events</strong> — open k8s.af and read it yourself. What the official Kubernetes documentation says needs no incident to verify: a webhook is part of the control plane ("write and deploy them with great caution") and a dead webhook with <code>Fail</code> rejects matching requests.</p>
<div class="callout danger"><p><strong>Whoever can write admission configuration controls every object that passes through.</strong> A webhook receives the <em>whole object</em> in the AdmissionReview — if its <code>rules</code> cover <code>secrets</code> it sees every Secret that is written — and a mutating webhook can inject containers or environment variables into every Pod. So the permissions <code>create/update/patch/delete</code> on <code>validatingwebhookconfigurations</code>, <code>mutatingwebhookconfigurations</code>, <code>validatingadmissionpolicies</code> and their bindings must belong to a few people (the file <code>admin-rbac.yaml</code> is a compact ClusterRole sample for a platform-admin group); permission to merely read these resources can reasonably be wider. A managed cluster (EKS/GKE/AKS) may already contain webhooks and policies installed by the provider or by add-ons — inventory with <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations,validatingadmissionpolicies</code> before believing the cluster is "clean".</p></div>
<p><strong>Admission is also a barrier against someone who has taken over a node.</strong> <code>NodeRestriction</code> confines each kubelet to its own node's business: a compromised kubelet cannot modify Pods of other nodes, cannot delete its own Node, and cannot label itself <code>node-role.kubernetes.io/control-plane</code> or <code>node-restriction.kubernetes.io/…</code> (the docs reserve that prefix for administrators to isolate workloads). The <code>AlwaysPullImages</code> plugin (not in the default list) forces <code>imagePullPolicy: Always</code> in multi-tenant clusters so that someone without registry credentials cannot reuse a private image already sitting on the node. These are two examples of "one apiserver flag" that learners often skip.</p>

<h3>9. Step-by-step run</h3>
<p><strong>Part A — on your machine (Node 22+, the <code>kubectl</code> client, no cluster needed).</strong> Copy the lesson's files (<code>lib.mjs</code>, <code>00…06-*.mjs</code>, the <code>.yaml</code> files) into <code>chay/cka-11-3-admission/</code> in a working folder; install js-yaml; create an empty kubeconfig file so kubectl does not read your machine's configuration; then run in order from the working folder. Step 01 uses <code>kubectl create deployment … --dry-run=client -o yaml</code> to generate real Deployment/ConfigMap manifests and builds the test Pods from their <code>spec.template</code> (<code>kubectl run</code> insists on contacting a cluster so it is not used here):</p>
<pre><code class="language-bash">npm install js-yaml@4
mkdir -p tmp
touch tmp/kube-trong
node chay/cka-11-3-admission/00-doc-yaml.mjs
node chay/cka-11-3-admission/01-kubectl-sinh.mjs
node chay/cka-11-3-admission/02-cel-bieu-thuc.mjs
node chay/cka-11-3-admission/03-vap-binding.mjs
node chay/cka-11-3-admission/04-duong-admission.mjs
node chay/cka-11-3-admission/05-webhook-loi.mjs
node chay/cka-11-3-admission/06-cham-de.mjs</code></pre>
<p>Step 00 re-reads every YAML file of the lesson with js-yaml and prints <code>apiVersion</code> and <code>kind/name</code> of each document (to be sure there is no indentation error); step 01 prints the list of files kubectl just generated:</p>
<div class="out">admin-rbac.yaml              rbac.authorization.k8s.io/v1             ClusterRole/admission-admin
admin-rbac.yaml              rbac.authorization.k8s.io/v1             ClusterRoleBinding/admission-admin-platform
admission-config.yaml        apiserver.config.k8s.io/v1               AdmissionConfiguration/(không tên)
dap-an-host-network.yaml     admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/khong-host-network.labflow.example.com
dap-an-host-network.yaml     admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/khong-host-network-ap-dung
limitrange.yaml              v1                                       LimitRange/mac-dinh-lab
ns.yaml                      v1                                       Namespace/lab
ns.yaml                      v1                                       Namespace/staging
ns.yaml                      v1                                       Namespace/policy
ns.yaml                      v1                                       Namespace/kube-system
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/pod-chuan.labflow.example.com
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/pod-chuan-ap-dung
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/pod-chuan-quan-sat
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/gioi-han-replicas.labflow.example.com
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/replicas-lab
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/replicas-con-lai
webhook-chet.yaml            admissionregistration.k8s.io/v1          ValidatingWebhookConfiguration/chet.lab.example.com
webhook-mutating.yaml        admissionregistration.k8s.io/v1          MutatingWebhookConfiguration/chen-log-agent.labflow.example.com
webhook-validating.yaml      admissionregistration.k8s.io/v1          ValidatingWebhookConfiguration/quet-anh.labflow.example.com</div>
<div class="out"># Pod dựng từ kubectl create deployment … --dry-run=client
sinh/pod-tot.yaml               Pod/web-tot (ns lab)
sinh/pod-latest.yaml            Pod/web-latest (ns lab)
sinh/pod-khong-tag.yaml         Pod/web-khong-tag (ns lab)
sinh/pod-chen-log.yaml          Pod/web-chen-log (ns lab)
sinh/pod-staging-latest.yaml    Pod/web-latest (ns staging)
sinh/pod-anh-la.yaml            Pod/web-anh-la (ns lab)
# Deployment / ConfigMap do kubectl sinh trực tiếp
sinh/deploy-5.yaml              Deployment/web (ns lab)
sinh/deploy-2.yaml              Deployment/web (ns lab)
sinh/deploy-staging-12.yaml     Deployment/web (ns staging)
sinh/cm-replica-lab.yaml        ConfigMap/replica-lab (ns admission-params)
sinh/cm-replica-chung.yaml      ConfigMap/replica-chung (ns admission-params)</div>
<div class="callout warn"><p><strong>You should see on your machine:</strong> the six programs print output identical to the output in this lesson (deterministic scenarios, independent of time). 01 and 06 need <code>kubectl</code> in your PATH — the client alone is enough. <strong>Done when:</strong> 03 rejects the 5-replica Deployment in <code>lab</code>, 04 rejects <code>web-latest</code> and <code>web-anh-la</code> through two different mechanisms, and 06 ends with a score line reading <code>8/8</code>.</p></div>
<p><strong>Part B — on your cluster (kind or 3 kubeadm VMs; you need the cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>, Kubernetes 1.30 or later because VAP is stable from there).</strong> Exercise 1 — the VAP policy: create the namespaces, apply the policy, then try the Pods generated by step 01 (the files are in <code>sinh/</code>). <strong>Wait a few seconds after applying the policy and bindings before the first Pod</strong> — they take a moment to take effect, and if <code>apply sinh/pod-latest.yaml</code> comes too early the Pod may slip through and look as if the lesson is wrong; if the Pod is created anyway, delete it (<code>kubectl delete -f sinh/pod-latest.yaml</code>), wait a little and try again:</p>
<pre><code class="language-bash">kubectl create namespace lab
kubectl label namespace lab labflow.example.com/enforce=true env=lab
kubectl create namespace staging
kubectl apply -f vap-pod-chuan.yaml
kubectl get validatingadmissionpolicy,validatingadmissionpolicybinding
kubectl get validatingadmissionpolicy pod-chuan.labflow.example.com -o jsonpath='{.status.typeChecking}'
kubectl apply -f sinh/pod-latest.yaml
kubectl apply -f sinh/pod-tot.yaml
kubectl apply -f limitrange.yaml
kubectl apply -f sinh/pod-tot.yaml
kubectl get pod web-tot -n lab -o jsonpath='{.spec.containers[0].resources.limits.memory}{"&#92;n"}'
kubectl get pod web-tot -n lab -o jsonpath='{.spec.tolerations[*].key}{"&#92;n"}'
kubectl apply -f sinh/pod-staging-latest.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get validatingadmissionpolicy,…binding</code> lists one policy and two bindings; the <code>jsonpath</code> command printing <code>status.typeChecking</code> is empty or shows no warning (the words <code>undefined field</code> mean a mistyped expression); <code>apply sinh/pod-latest.yaml</code> is <strong>rejected</strong> with a message starting <code>ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request</code>; the first <code>apply sinh/pod-tot.yaml</code> is also rejected because <code>limits.memory</code> is missing; after you apply <code>limitrange.yaml</code>, applying it again <strong>succeeds</strong> — <code>limits.memory</code> prints <code>256Mi</code> (filled by LimitRanger in the change phase) and the toleration list contains <code>node.kubernetes.io/not-ready</code> and <code>node.kubernetes.io/unreachable</code> (from DefaultTolerationSeconds); <code>apply sinh/pod-staging-latest.yaml</code> <strong>creates</strong> the Pod but kubectl prints a <code>Warning:</code> line naming the policy. The Pods may not run because the image cannot be pulled — that has nothing to do with admission. <strong>Done when:</strong> you can explain why <code>pod-tot</code> was rejected the first time and accepted the second (mutating → validating order).</p></div>
<p>Exercise 2 — a dead webhook, <strong>safely fenced</strong>: the configuration below matches only ConfigMaps in namespaces labelled <code>admission-lab=on</code>, so it does not touch the rest of the cluster. Save the file <code>webhook-chet.yaml</code> (it is in the lesson folder), then:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: chet.lab.example.com
webhooks:
  - name: chet.lab.example.com
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 3
    clientConfig:
      service:
        namespace: default
        name: khong-ton-tai
        path: /validate
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["configmaps"]
        scope: Namespaced
    namespaceSelector:
      matchLabels:
        admission-lab: "on"</code></pre>
<pre><code class="language-bash">kubectl create namespace webhook-lab
kubectl label namespace webhook-lab admission-lab=on
kubectl apply -f webhook-chet.yaml
kubectl create configmap thu -n webhook-lab --from-literal=a=1
kubectl create configmap thu -n default --from-literal=a=1
kubectl get validatingwebhookconfigurations
kubectl patch validatingwebhookconfiguration chet.lab.example.com --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]'
kubectl create configmap thu -n webhook-lab --from-literal=a=1
kubectl delete validatingwebhookconfiguration chet.lab.example.com
kubectl delete namespace webhook-lab
kubectl delete configmap thu -n default</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after a few seconds for the configuration to take effect, <code>create configmap thu -n webhook-lab</code> is <strong>rejected almost instantly</strong> — the Service <code>khong-ton-tai</code> does not exist, so the apiserver cannot resolve it and fails at once without waiting for any timeout. The message is of the form <code>failed calling webhook "chet.lab.example.com": … service "khong-ton-tai" not found</code> (wording may vary by version). Waiting the full <code>timeoutSeconds</code> (3 here) only happens when the Service/Pod <em>exists</em> but does not answer (hung, or a network rule dropping packets), which this safe lab does not reproduce; the same command with <code>-n default</code> <strong>succeeds</strong> (the namespace has no label so the webhook does not apply); after the <code>patch</code> to <code>Ignore</code>, the command in <code>webhook-lab</code> <strong>succeeds</strong> (it may take a few seconds to take effect); the <code>delete</code> removes the configuration. <strong>Done when:</strong> you can repeat the chain "rejected → patch failurePolicy → success" without looking at the instructions, and you cleaned up both namespaces, the ConfigMap and the webhook configuration.</p></div>

<h3>10. Exam-style tasks (practice exercises written for this course — not real exam questions)</h3>
<div class="callout ok"><p><strong>Task 1 (suggested 8 minutes).</strong> Write a ValidatingAdmissionPolicy that forbids Pods setting <code>hostNetwork: true</code>, with a binding that applies only to namespaces labelled <code>labflow.example.com/enforce=true</code> with action <code>Deny</code>. A Pod that does not declare <code>hostNetwork</code> and a Pod that declares <code>false</code> must still pass. Note that kubectl has no imperative command to create a VAP — in an exam you would open the docs page, copy the example and edit it.</p></div>
<p><strong>Solution</strong> (<code>dap-an-host-network.yaml</code>; the key is <code>!has(…) || … == false</code> so an absent field does not cause an error). The grading program reads this file, runs the VAP simulation on four Pods and prints the result; right after it comes Task 2:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: khong-host-network.labflow.example.com
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
  validations:
    - expression: "!has(object.spec.hostNetwork) || object.spec.hostNetwork == false"
      message: "Pod không được dùng hostNetwork: true"
      reason: Forbidden
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: khong-host-network-ap-dung
spec:
  policyName: khong-host-network.labflow.example.com
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.example.com/enforce: "true"</code></pre>
<div class="callout ok"><p><strong>Task 2 (suggested 4 minutes).</strong> The webhook <code>quet-anh.labflow.example.com</code> is dead and the whole cluster cannot create Pods. Let Pods be created again at once without deleting the configuration. Solution: change the first webhook's <code>failurePolicy</code> to <code>Ignore</code> with a JSON patch (section 5, step 2). The grading program runs exactly that command with <code>kubectl patch --local</code> — a <em>real</em> kubectl command, run on the file, no cluster needed, printing the result only — then checks that the other fields are untouched.</p></div>
<div class="out">Đề 1 — chính sách cấm hostNetwork (chấm bằng MÔ PHỎNG, đọc dap-an-host-network.yaml)
  ĐẠT  có đủ 1 policy + 1 binding, apiVersion admissionregistration.k8s.io/v1
  ĐẠT  Pod hostNetwork: true ở namespace lab (có nhãn enforce) → TỪ CHỐI
  ĐẠT  Pod hostNetwork: false ở lab → cho qua
  ĐẠT  Pod không khai hostNetwork ở lab → cho qua (không lỗi vì trường vắng)
  ĐẠT  Pod hostNetwork: true ở staging (không có nhãn enforce) → cho qua
  ĐẠT  failurePolicy rõ ràng là Fail hoặc để mặc định

Đề 2 — webhook quet-anh đã chết, cần cho tạo Pod lại ngay (chạy kubectl patch --local THẬT, chỉ in kết quả, không ghi đè tệp)
  kubectl patch --local trả về: ValidatingWebhookConfiguration/quet-anh.labflow.example.com, webhooks[0].failurePolicy = Ignore
  ĐẠT  failurePolicy đã thành Ignore
  ĐẠT  rules, namespaceSelector, timeoutSeconds vẫn còn nguyên
Điểm: 8/8</div>
<div class="callout ok"><p><strong>Task 3 (suggested 6 minutes, on your cluster).</strong> After installing a tool, every new Pod in namespace <code>app</code> is rejected with a message that mentions a webhook. (a) List all webhook configurations; (b) find which has <code>failurePolicy: Fail</code> and matches <code>pods</code>; (c) check whether its Service has Pods behind it; (d) decide whether to lower it to <code>Ignore</code> or delete it. Command hints: <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations</code>, <code>kubectl get validatingwebhookconfiguration &lt;name&gt; -o yaml</code>, <code>kubectl -n &lt;ns&gt; get endpointslices -l kubernetes.io/service-name=&lt;service-name&gt;</code>. <strong>Done when:</strong> you can state why you chose that action and how to undo it.</p></div>

<h3>11. For cuongthai.com: how it is done today, and when you would need this</h3>
<p>cuongthai.com runs Compose on one VPS with no cluster — no kube-apiserver, so no admission either. Your "house-rules checkpoint" is <strong>scripts and carefulness</strong>: after the 02 Jul 2026 incident (production ran a half-built image missing the <code>/api/v1/gifs</code> route and returned 404) you added a post-deploy smoke test that blocks 404s; after the 18 Aug 2026 incident (the wrong Dockerfile was built, the build was green but the API died with 502 for about seven minutes) you added a check before pushing the image. Those two gates are exactly a <strong>"validating gate"</strong> — they only approve or reject, they change nothing. The fundamental difference: your gate guards only <em>one road</em> (the deploy script); anyone who SSHes into the VPS and types <code>docker run</code> by hand goes around all of it. Kubernetes admission guards the <em>cluster's single door</em>, so nobody (not even an admin typing <code>kubectl</code>) can go around — unless they edit the policy itself. And the lesson about dead webhooks applies in reverse too: if your gate itself breaks (a bug in the check script) every deploy is blocked — that is <code>failurePolicy: Fail</code> in Bash.</p>
<p><strong>When admission is worth it:</strong> when many people or teams write into the same cluster and you need shared rules that cannot be skipped (images must pin a tag, every container has a limit, no hostNetwork). One person on one VPS is fine with check scripts and code review; there is no need yet for a policy layer inside an apiserver.</p>

<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters (banks, enterprise customers):</strong> policies, bindings, parameters and webhook configurations live in Git and change through pull requests and change requests (the usual habit "changing the control plane needs a reviewer"); policies are introduced with the three rungs of section 7 (Audit → Warn → Deny per namespace); webhooks the company runs itself have ≥ 2 replicas spread across nodes, a <code>namespaceSelector</code> excluding <code>kube-system</code> and their own namespace, and a short <code>timeoutSeconds</code>; there is an alert when the webhook's Service has no ready endpoints, and they watch rejection counts (the apiserver exposes the counter <code>apiserver_admission_webhook_rejection_count</code> by webhook name and error type); the "dead webhook" runbook has exactly the four steps of section 5 and names who may run them; permission to edit admission configuration belongs to a few people, with a recorded emergency access path.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but admission on your side is still the team's job: policies, webhooks of the tools you install, and an inventory of what the provider or add-ons already installed. When upgrading the cluster minor version, check that webhooks and policy tools support the new version (an old webhook calling an old API may fail).</li>
<li><strong>A DevOps intern in the first week on a project</strong> will likely meet an error line of the form <code>… denied request: …</code> on <code>kubectl apply</code> (for a bare Pod) or in the deploy pipeline — and for a Deployment, <code>apply</code> succeeds and the message hides in <code>kubectl describe rs</code> / <code>kubectl get events</code> because the ReplicaSet is the one denied. The right move: read the message — it names the <em>policy and binding</em> (or the webhook) — then ask the owner of that policy; do not delete a policy on the customer's environment, and do not "fix" it by replacing <code>latest</code> with a random tag. If Pods suddenly cannot be created across the board after someone installed a new tool, think of a webhook first and tell the cluster owner at once.</li>
</ul>

<h3>13. What the interviewer will ask</h3>
<p><strong>(Intern/fresher) "What is an admission controller and where does it sit on the path of <code>kubectl apply</code>?"</strong> Model answer: code inside kube-apiserver that runs after authentication and authorization and before the write to etcd; it only runs for create/update/delete, never blocks reads; two phases, mutating then validating. <em>Follow-up:</em> "Why does validating run after?" — so it sees the already-changed object. <em>Common mistake:</em> saying admission runs before authentication, or that it can block <code>kubectl get</code>.</p>
<p><strong>(Intern/fresher) "How do mutating and validating differ? Give examples."</strong> Model answer: mutating may change the object (LimitRanger fills default limits, ServiceAccount attaches <code>default</code>); validating only approves/rejects (ResourceQuota, PodSecurity). <em>Follow-up:</em> "Can one plugin both change and check?" — yes, LimitRanger fills defaults and also checks min/max. <em>Common mistake:</em> believing a validating checker may quietly fix things.</p>
<p><strong>(1–2 years) "What is <code>failurePolicy</code>? What happens to the cluster when a webhook is dead and how do you rescue it?"</strong> Model answer: it decides what to do when <em>calling</em> the webhook fails — Fail rejects, Ignore lets through; the default in <code>v1</code> is Fail. A dead webhook with Fail rejects every matching request, and if its <code>rules</code> cover the webhook's own namespace it cannot come back by itself. Rescue: find the configuration, patch it to Ignore or delete it, and only when kubectl is broken too, change the plugin flags on the apiserver. <em>Follow-up:</em> "If the webhook answers <code>allowed: false</code> does failurePolicy matter?" — no, that is an explicit rejection. <em>Common mistake:</em> setting Ignore on every webhook "to be safe" and forgetting the security policy may then be bypassed.</p>
<p><strong>(1–2 years) "How does ValidatingAdmissionPolicy differ from a validating webhook? When do you use which?"</strong> Model answer: VAP runs CEL expressions inside the apiserver, stable since 1.30, with no service that can die, but it only checks data in the request; a webhook can call outside systems and (if mutating) change objects, at the price of one more point of failure. <em>Follow-up:</em> "How do <code>validationActions</code> and <code>failurePolicy</code> differ?" — the first says what to do when an expression is <em>false</em>, the second what to do when the policy <em>errors</em>. <em>Common mistake:</em> mixing the two concepts, or forgetting that you need both a policy and a binding.</p>
<p><strong>(3+ years) "The company wants every container to have a limit across a running cluster of hundreds of workloads. How do you roll it out?"</strong> Model answer: VAP + binding, starting with Audit/Warn on all namespaces to measure violations through the audit log; combine with a LimitRange per namespace so the change phase fills in for people who forgot; tell each team, switch to Deny per namespace with a label; use <code>operations: CREATE</code> first so scaling/editing of old objects is not blocked; have a rollback plan (delete the binding); exclude <code>kube-system</code> or system objects with selectors. <em>Follow-up:</em> "What if the policy has a typo?" — <code>failurePolicy: Fail</code> blocks everything matching, <code>Ignore</code> silently disables it; so check <code>status.typeChecking</code> and test in a test namespace first. <em>Common mistake:</em> switching on Deny cluster-wide from day one.</p>

<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Previous lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2 — CRDs and operators</a> (an operator's webhooks and a CRD conversion webhook are also points that can die). Next lesson: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-4-lab">11.4 — Lab chapter 11 + Project milestone 11</a>.</li>
<li>The path of a request through the apiserver: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>; quotas and resource defaults (two admission plugins you already used): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>.</li>
<li>Permission to edit admission configuration, and the audit log that records policy violations: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>. Combined interview questions: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a>.</li>
<li>Pod Security, Kyverno, OPA Gatekeeper and supply-chain policy will be learned in depth in the <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> and <a href="/courses/devsecops">DevSecOps</a> courses (in preparation); declaring infrastructure and policy as code is in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (in preparation). Career path: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🛠 LabFlow project — attached to milestone 11</h3>
<div class="note-ct"><p>Milestone 11 of "the self-administered LabFlow cluster" is add-ons through Helm/Kustomize <strong>plus one admission policy</strong>. From this lesson you add to Git a folder <code>admission/</code> containing: <code>vap-pod-chuan.yaml</code> (policy + the Deny/Warn bindings), <code>limitrange.yaml</code> for the LabFlow namespace, <code>admin-rbac.yaml</code> (a ClusterRole for the group allowed to edit admission configuration), and a page <code>RUNBOOK-WEBHOOK-CHET.md</code> recording the four rescue steps of section 5 together with the result of exercise 2 of section 9 on your own cluster. Lesson 11.4 merges it into a deliverable milestone. Done when: the LabFlow namespace rejects a <code>:latest</code> Pod, other namespaces only warn, and the runbook has every undo command.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run the six programs of section 9 (Part A). Open <code>vap-pod-chuan.yaml</code> and change <code>'memory' in c.resources.limits</code> to <code>'cpu' in c.resources.limits</code>, then re-run 04: predict BEFORE running which Pod changes result and why (hint: read <code>limitrange.yaml</code>).</li>
<li>In <code>01-kubectl-sinh.mjs</code>, change <code>--from-literal=maxReplicas=3</code> to 6, run 01 and then 03: is the 5-replica Deployment in <code>lab</code> still rejected?</li>
<li>On your cluster, do exercise 1 of section 9 and record two messages (one rejection, one warning).</li>
<li>Do exercise 2 of section 9 and write down four things: the rejection message (is it instant, and does it name the webhook and the missing Service?), the patch to <code>Ignore</code>, the success after the patch, and the cleanup being finished.</li>
</ol><p><strong>Done when:</strong> in step 1 you predicted the right Pod before running, in step 2 you can say why each changed output line changed, and in step 4 you can tell an instant "service not found" rejection from a timeout wait and repeat the chain rejected → patch → success without looking at the instructions.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Admission controller</span><span class="v">Code inside kube-apiserver that runs after authorization and before the etcd write; only for create/update/delete requests.</span></div>
<div class="kv"><span class="k">Mutating / Validating</span><span class="v">Two phases: the change phase may modify the object, the check phase only approves or rejects; the change phase always runs first.</span></div>
<div class="kv"><span class="k">Admission webhook</span><span class="v">An HTTPS service the apiserver calls, using an AdmissionReview, to ask for its decision.</span></div>
<div class="kv"><span class="k">failurePolicy</span><span class="v">Fail (reject) or Ignore (let through) when calling a webhook fails or a policy errors.</span></div>
<div class="kv"><span class="k">reinvocationPolicy</span><span class="v">Lets a mutating webhook be called again when other plugins change the object afterwards; the webhook must be idempotent.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicy — VAP</span><span class="v">A policy written in CEL running inside the apiserver, needing both a policy and a binding; stable since v1.30.</span></div>
<div class="kv"><span class="k">CEL — Common Expression Language</span><span class="v">The small expression language used for validations, matchConditions and messageExpression.</span></div>
<div class="kv"><span class="k">validationActions</span><span class="v">Deny, Warn, Audit — the binding decides what happens when an expression is false.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Admission is the last checkpoint before etcd, for writes only (create/update/delete), never reads; the mutating phase runs first and the validating phase runs after and sees the already-changed object.</li>
<li>Many things you "see happen automatically" (the default ServiceAccount, the 300-second tolerations, default limits, quotas) are built-in admission plugins; the default-on list changes per version, and <code>NodeRestriction</code> is added by kubeadm.</li>
<li>A webhook is an outbound HTTPS call; <code>failurePolicy</code> defaults to Fail, applies to call failures and not to <code>allowed: false</code>; the timeout is 1–30 seconds, default 10.</li>
<li>A dead webhook with Fail rejects matching requests; a webhook that runs as a Pod without excluding its own namespace cannot come back by itself — rescue by patching <code>failurePolicy</code> or deleting the configuration, and only as a last resort disable the plugin on the apiserver.</li>
<li>ValidatingAdmissionPolicy (CEL) runs inside the apiserver with no service that can die: it needs a policy + a binding, <code>validationActions</code> decides the consequence of a false expression, <code>failurePolicy</code> decides the consequence of a policy error.</li>
<li>Introduce policies with three rungs Audit → Warn → Deny, start with <code>CREATE</code>, and keep permission to edit admission configuration in few hands.</li>
</ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Admission Control in Kubernetes</span><span class="lc-sub">Official page: the built-in plugins, Mutating/Validating type, which are enabled by default in your version, and the enable/disable flags.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control (webhooks)</span><span class="lc-sub">Every webhook configuration field: rules, selectors, failurePolicy, timeoutSeconds, reinvocationPolicy, sideEffects, AdmissionReview.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">CEL policies that run inside the apiserver: policy, binding, params, validationActions, matchConditions, type checking.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/cel/" target="_blank" rel="noopener">
  <span class="lc-ico">🔣</span>
  <span class="lc-body"><span class="lc-title">Common Expression Language in Kubernetes</span><span class="lc-sub">Variables, functions and limits of CEL in Kubernetes — look it up while writing expressions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/admission-webhooks-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Admission Webhook Good Practices</span><span class="lc-sub">Official recommendations for writing and running webhooks: idempotency, response time, avoiding self-blocking.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of Kubernetes incidents told by the teams themselves; look for the entry tagged ValidatingWebhookConfiguration.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Mở rộng cụm</span>
<h2>Admission là cổng kiểm nội quy cuối cùng trước etcd: sửa trước, kiểm sau — webhook chết có thể khoá cả cụm, còn chính sách CEL thì không cần webhook</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 2:34</strong>, video nói: ở bản 1.37, MutatingAdmissionPolicy cần bật feature gate và nhóm API alpha.<br><strong>Đúng là:</strong> nó đã ổn định và bật mặc định từ <strong>1.36</strong>, dùng <code>admissionregistration.k8s.io/v1</code>. Chỉ cụm từ 1.35 trở xuống mới phải bật.</li><li><strong>Phút 10:24</strong>, video nói: rules dấu sao khoá luôn đường sửa cấu hình webhook.<br><strong>Đúng là:</strong> cấu hình webhook luôn sửa được, vì webhook không bao giờ được gọi cho chính các đối tượng đó. Vẫn đừng viết dấu sao: webhook chết là Pod, Deployment, Lease… bị chặn hết.</li></ul></div>
<p class="lead">Mọi yêu cầu ghi vào cụm, sau khi qua xác thực và phân quyền, còn phải qua <strong>admission</strong> (cổng kiểm nội quy). Bài này dạy bốn việc của quản trị viên: biết các plugin có sẵn đang âm thầm làm gì với Pod của bạn, hiểu vì sao <strong>mutating chạy trước, validating chạy sau</strong>, vận hành <strong>webhook</strong> (cuộc gọi ra ngoài apiserver) mà không để nó khoá cả cụm nhờ <code>failurePolicy</code>, và viết <strong>ValidatingAdmissionPolicy</strong> — chính sách bằng biểu thức CEL chạy ngay trong apiserver, không cần dựng dịch vụ nào.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-11-3-admission/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-11-3-admission/</code> rồi gõ.</p></div>

<h3>1. Nhắc ngắn — và bài này đi vào đâu</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">bài 1.2 của khoá này</a>: kube-apiserver là cửa duy nhất vào cụm; yêu cầu ghi đi qua xác thực → phân quyền → <em>admission</em> → ghi etcd; admission có hai pha (mutating có thể <em>sửa</em> đối tượng, validating chỉ được <em>duyệt hoặc từ chối</em>) và một webhook không trả lời sẽ bị xử theo <code>failurePolicy</code>. Bài 1.2 đã cho bạn xem một mô phỏng webhook chết; bài này mở từng cơ chế ra: plugin có sẵn làm gì, vì sao thứ tự hai pha quan trọng, cấu hình webhook từng trường, và chính sách CEL thay webhook thế nào.</p></div>
<p><strong>Liên tưởng đời thường.</strong> Toà nhà có quầy lễ tân duy nhất. Sau khi lễ tân kiểm thẻ (xác thực) và kiểm bạn có quyền vào tầng đó không (phân quyền), phiếu yêu cầu của bạn còn đi qua <em>bộ phận nội quy</em>. Bộ phận này có hai tổ. Tổ thứ nhất <strong>sửa phiếu</strong>: ghi sẵn giá trị mặc định bạn quên khai, đóng dấu "phòng này mặc định chịu được mất điện 5 phút", đính kèm một tờ phụ. Tổ thứ hai <strong>chỉ đọc phiếu lần cuối</strong> và đóng dấu "đạt" hoặc "trả lại" — không được sửa chữ nào. Tổ thứ hai luôn làm sau tổ thứ nhất, vì nó phải đọc đúng bản phiếu cuối cùng. <strong>Webhook</strong> là khi bộ phận nội quy không tự quyết được, nên <em>gọi điện sang một văn phòng bên ngoài</em> hỏi "phiếu này cho qua không?". Văn phòng không bắt máy thì sao? Đó chính là câu hỏi của <code>failurePolicy</code>: chờ mãi rồi <em>trả phiếu lại</em> (Fail), hay <em>cho qua luôn</em> (Ignore)?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực + phân quyền</span><span class="lz-d">Bạn là ai, được làm gì (bài 5.x). Không có quyền thì dừng ở đây, webhook không bao giờ thấy yêu cầu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Admission — mutating</span><span class="lz-d">Plugin có sẵn rồi các webhook mutating (gọi lần lượt từng cái) được SỬA đối tượng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm schema</span><span class="lz-d">Apiserver kiểm đối tượng đã sửa xong có đúng khuôn của loại này không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Admission — validating</span><span class="lz-d">Plugin có sẵn, chính sách CEL, webhook validating (gọi song song) chỉ được DUYỆT hoặc TỪ CHỐI.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi vào etcd</span><span class="lz-d">Chỉ khi qua hết mới được lưu; một từ chối ở bất kỳ bước nào là cả yêu cầu bị từ chối.</span></div>
</div>
<p>Hai điều cần nhớ ngay: (1) admission chỉ chạy với yêu cầu <strong>tạo, sửa, xoá</strong> (và vài động từ đặc biệt như kết nối vào pod) — <strong>không bao giờ chặn được đọc</strong> (<code>get</code>, <code>list</code>, <code>watch</code>), theo trang tài liệu chính thức; (2) các plugin này <strong>được biên dịch sẵn vào tệp kube-apiserver</strong> và chỉ quản trị viên cụm cấu hình được — người dùng thường không thêm plugin, họ chỉ có thể đăng ký webhook hoặc chính sách nếu RBAC cho phép.</p>

<h3>2. Bốn điểm mở rộng và các plugin có sẵn</h3>
<p>Trong danh sách plugin có sẵn, tài liệu chỉ ra <strong>bốn plugin đặc biệt</strong> là chỗ để bạn gắn logic của riêng mình mà không phải build lại apiserver:</p>
<div class="kv-grid">
<div class="kv"><span class="k">MutatingAdmissionWebhook (gọi webhook sửa đối tượng)</span><span class="v">Gọi các webhook mutating khớp yêu cầu, lần lượt từng cái; mỗi cái được sửa đối tượng.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionWebhook (gọi webhook kiểm)</span><span class="v">Gọi song song các webhook validating khớp yêu cầu; một cái từ chối là cả yêu cầu bị từ chối.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicy (chính sách kiểm bằng CEL)</span><span class="v">Chạy biểu thức CEL ngay trong apiserver, không gọi ra ngoài. Mục 6.</span></div>
<div class="kv"><span class="k">MutatingAdmissionPolicy (chính sách sửa bằng CEL)</span><span class="v">Bản "sửa" tương ứng. Theo trang Mutating Admission Policy, nó ổn định và bật mặc định từ v1.36, dùng <code>admissionregistration.k8s.io/v1</code>; cụm cũ hơn (1.35 trở xuống) phải bật feature gate cùng nhóm API alpha/beta mới dùng được. Bài này chỉ dạy phần validating.</span></div>
</div>
<p>Còn các plugin có sẵn khác là những thứ bạn đã "thấy tác dụng" ở các bài trước mà chưa biết tên. Danh sách bật mặc định thay đổi theo phiên bản; <strong>đọc ngày 11/12/2026 trên trang chính thức bản 1.37</strong>, danh sách mặc định gồm: <code>CertificateApproval, CertificateSigning, CertificateSubjectRestriction, DefaultIngressClass, DefaultStorageClass, DefaultTolerationSeconds, LimitRanger, MutatingAdmissionPolicy, MutatingAdmissionWebhook, NamespaceLifecycle, PersistentVolumeClaimResize, PodSecurity, Priority, ResourceQuota, RuntimeClass, ServiceAccount, StorageObjectInUseProtection, TaintNodesByCondition, ValidatingAdmissionPolicy, ValidatingAdmissionWebhook</code>. Cụm của bạn có thể khác — cách xem đúng cho bản bạn dùng là chạy <code>kube-apiserver -h | grep enable-admission-plugins</code>, hoặc đọc trang ứng với phiên bản. Mấy plugin quản trị viên hay chạm tới:</p>
<table><thead><tr><th>Plugin</th><th>Loại</th><th>Việc nó làm với yêu cầu của bạn</th><th>Bài liên quan</th></tr></thead><tbody>
<tr><td><code>ServiceAccount</code></td><td>Mutating + Validating</td><td>Gắn ServiceAccount cho Pod; nếu bạn không khai thì dùng <code>default</code>.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a></td></tr>
<tr><td><code>DefaultTolerationSeconds</code></td><td>Mutating</td><td>Thêm sẵn toleration cho taint <code>node.kubernetes.io/not-ready</code> và <code>unreachable</code> (hiệu ứng NoExecute); thời gian mặc định là 5 phút theo tài liệu.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a></td></tr>
<tr><td><code>LimitRanger</code></td><td>Mutating + Validating</td><td>Điền request/limit mặc định theo LimitRange của namespace, rồi kiểm min/max.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a></td></tr>
<tr><td><code>ResourceQuota</code></td><td>Validating</td><td>Từ chối nếu vượt hạn mức namespace.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a></td></tr>
<tr><td><code>DefaultStorageClass</code></td><td>Mutating</td><td>PVC không nêu StorageClass thì gắn lớp mặc định của cụm.</td><td>9.1</td></tr>
<tr><td><code>NamespaceLifecycle</code></td><td>Validating</td><td>Chặn tạo đối tượng trong namespace không tồn tại hoặc đang bị xoá.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a></td></tr>
<tr><td><code>Priority</code></td><td>Mutating + Validating</td><td>Điền số ưu tiên từ <code>priorityClassName</code>; không thấy PriorityClass thì từ chối Pod.</td><td>7.4</td></tr>
<tr><td><code>PodSecurity</code></td><td>Validating</td><td>Kiểm Pod theo Pod Security Standards của namespace (ổn định từ v1.25).</td><td>Sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a></td></tr>
<tr><td><code>NodeRestriction</code></td><td>Validating</td><td><strong>Không nằm trong danh sách mặc định</strong> ở trên — kubeadm thêm nó bằng cờ <code>--enable-admission-plugins=NodeRestriction</code>. Mỗi kubelet chỉ được sửa Node của chính nó và Pod gắn với node đó; không được xoá Node của mình, không được tự gán nhãn <code>node-role.kubernetes.io/…</code>.</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a></td></tr>
</tbody></table>
<p>Hai cờ bạn phải phân biệt: <code>--enable-admission-plugins</code> <strong>thêm</strong> plugin ngoài nhóm mặc định, <code>--disable-admission-plugins</code> <strong>bỏ</strong> plugin mặc định (kể cả khi nó đang trong danh sách bật sẵn). Trên cụm kubeadm, cờ nằm trong manifest static pod <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code>; sửa tệp thì kubelet tự dựng lại apiserver — và sai một dấu phẩy là apiserver không lên, nên luôn chép tệp ra chỗ khác trước khi sửa (đúng kỹ năng bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>).</p>

<h3>3. Mutating trước, validating sau — nhìn thấy thứ tự bằng mắt</h3>
<p>Quy tắc theo tài liệu: <strong>pha 1 chạy mọi bộ sửa; pha 2 chạy mọi bộ kiểm; một từ chối ở bất kỳ pha nào là từ chối cả yêu cầu</strong>. Ba hệ quả mà quản trị viên phải thuộc:</p>
<ol>
<li><strong>Bộ kiểm luôn thấy bản đã sửa xong.</strong> Vì vậy chính sách "mọi container phải có <code>limits.memory</code>" không làm khổ người dùng quên khai: nếu namespace có LimitRange, plugin LimitRanger (pha sửa) đã điền sẵn trước khi chính sách (pha kiểm) đọc.</li>
<li><strong>Webhook sửa đối tượng thì plugin sửa có sẵn chạy lại.</strong> Tài liệu nói rõ: plugin mutating có sẵn được chạy lại khi một webhook mutating sửa đối tượng; còn webhook muốn được gọi lại khi bị plugin khác sửa tiếp thì khai <code>reinvocationPolicy: IfNeeded</code> (mặc định <code>Never</code>), và phải <em>idempotent</em> — gọi lần hai trên đối tượng đã sửa không được làm hỏng hay nhân đôi thay đổi.</li>
<li><strong>Chính sách cần đảm bảo "thấy bản cuối cùng" phải là validating.</strong> Tài liệu khuyên đúng như vậy: vì sau webhook mutating của bạn vẫn có thể có thứ khác sửa tiếp.</li>
</ol>
<p>Mô phỏng dưới đây chạy một Pod qua hai pha. Nó đọc <em>chính các tệp</em> <code>ns.yaml</code>, <code>limitrange.yaml</code>, <code>vap-pod-chuan.yaml</code>, <code>webhook-mutating.yaml</code>, <code>webhook-validating.yaml</code> của bài và các Pod do <code>kubectl</code> sinh thật (mục 9). <strong>Đây là mô phỏng, không phải Kubernetes thật.</strong> Nó giữ đúng: hai pha, mutating webhook gọi tuần tự, plugin có sẵn chạy lại khi webhook sửa, <code>reinvocationPolicy</code>, <code>objectSelector</code>/<code>namespaceSelector</code>. Nó <em>bỏ qua</em>: các plugin có sẵn khác (PodSecurity, ResourceQuota…), kiểm schema, mạng và TLS tới webhook, và thứ tự thật của từng plugin trong mã nguồn — bạn không nên dựa vào thứ tự giữa các plugin cùng pha. Hai "webhook" trong demo là vài dòng JavaScript của bài, không phải dịch vụ thật.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/admission-controllers/

▶ Pod web-tot @lab (nginx:1.27, chưa khai limits)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:1.27, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)

▶ Pod web-chen-log @lab (nhãn inject-log=true)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: đã sửa đối tượng (thêm container log-agent)
    → có webhook sửa đối tượng ⇒ plugin mutating có sẵn chạy LẠI (reinvocation)
    LimitRanger: container log-agent nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com (reinvocationPolicy: IfNeeded): gọi lại lần 2 → không đổi gì (idempotent)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:1.27, limits.memory=256Mi], log-agent[busybox:1.36, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)</div>
<p>Đọc kỹ Pod thứ hai (<code>web-chen-log</code>, mang nhãn <code>inject-log=true</code>): webhook thêm container <code>log-agent</code>, <em>ngay sau đó</em> LimitRanger chạy lại và điền limit cho container mới thêm — nếu bạn viết chính sách "mọi container có limit" ở pha kiểm thì container do webhook chèn cũng đã đủ limit. Đảo lại, nếu quy tắc nằm ở pha sửa mà thiếu cơ chế chạy lại thì container chèn sau sẽ lọt qua. Ba Pod còn lại cho thấy ba kết cục khác nhau của pha kiểm:</p>
<div class="out">▶ Pod web-latest @lab (nginx:latest)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container nginx nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:latest, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Deny"]
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: cho qua
  KẾT QUẢ: TỪ CHỐI — ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

▶ Pod web-anh-la @lab (ảnh từ evil.example.net)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    LimitRanger: container miner nhận limits memory=256Mi
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: miner[evil.example.net/miner:1.0, limits.memory=256Mi]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: đạt mọi validations
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
    webhook quet-anh.labflow.example.com: TỪ CHỐI RÕ RÀNG — "ảnh từ registry không được phép: evil.example.net" (failurePolicy không liên quan)
  KẾT QUẢ: TỪ CHỐI — webhook "quet-anh.labflow.example.com" trả allowed:false — ảnh từ registry không được phép: evil.example.net

▶ Pod web-latest @staging (namespace chưa bật enforce)
  PHA 1 — MUTATING
    ServiceAccount: gắn serviceAccountName: default
    DefaultTolerationSeconds: thêm 2 toleration NoExecute 300 giây
    webhook chen-log-agent.labflow.example.com: bỏ qua (objectSelector loại đối tượng này)
  PHA 2 — VALIDATING (thấy đối tượng ĐÃ sửa xong)
    đối tượng cuối: nginx[nginx:latest, limits.memory=—]
    [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: không khớp (namespaceSelector/objectSelector) → bỏ qua
    [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Warn","Audit"]
    webhook quet-anh.labflow.example.com: cho qua
    CẢNH BÁO gửi về client: Validation failed for ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-quan-sat': ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest
  KẾT QUẢ: CHO QUA (đối tượng được ghi vào etcd)</div>
<p>Chú ý Pod ở namespace <code>staging</code>: không có LimitRange nên <code>limits.memory</code> vẫn trống, binding ở đó chỉ <em>cảnh báo</em> (Warn + Audit) nên Pod vẫn được tạo — đó là cách đưa chính sách vào cụm dần dần, mục 7 nói tiếp. Còn Pod <code>web-anh-la</code> bị <em>webhook</em> từ chối rõ ràng bằng <code>allowed: false</code>; ở trường hợp đó <code>failurePolicy</code> không còn liên quan.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pha kiểm (validating)</span><span class="lz-v">Plugin kiểm có sẵn (ResourceQuota, PodSecurity…), chính sách CEL, webhook validating gọi song song. Chỉ duyệt/từ chối, thấy bản đã sửa xong.</span></div>
<div class="lz-layer"><span class="lz-k">Kiểm schema</span><span class="lz-v">Đối tượng sau khi sửa phải còn đúng khuôn của loại này.</span></div>
<div class="lz-layer"><span class="lz-k">Pha sửa (mutating)</span><span class="lz-v">Plugin sửa có sẵn (ServiceAccount, DefaultTolerationSeconds, LimitRanger…) + webhook mutating gọi lần lượt; chạy lại nếu webhook sửa.</span></div>
<div class="lz-layer"><span class="lz-k">Phân quyền (RBAC)</span><span class="lz-v">Không có quyền thì yêu cầu chết ở đây — webhook chưa từng được gọi.</span></div>
</div>

<h3>4. Webhook: một cuộc gọi ra ngoài apiserver — cấu hình từng trường</h3>
<p><strong>Admission webhook (móc admission)</strong> là một dịch vụ HTTPS do bạn (hoặc một công cụ bạn cài) chạy; apiserver gửi tới nó một đối tượng <strong>AdmissionReview</strong> (gói yêu cầu admission, chứa cả đối tượng đang được ghi và thông tin người gọi) và nhận lại AdmissionReview trả lời với <code>allowed: true</code> hoặc <code>false</code>. Webhook mutating có thể kèm một JSON patch (tài liệu: <code>patchType</code> duy nhất hiện được hỗ trợ là <code>JSONPatch</code>). Từ chối thì webhook có thể tuỳ biến mã HTTP và thông báo qua trường <code>status</code>. Đây là cấu hình của bài (<code>webhook-validating.yaml</code>) — hãy đọc theo từng trường:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: quet-anh.labflow.example.com
webhooks:
  - name: quet-anh.labflow.example.com
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service:
        namespace: policy
        name: image-scan
        path: /validate-pods
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["pods"]
        scope: Namespaced
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy"]
    matchConditions:
      - name: bo-qua-kubelet
        expression: '!("system:nodes" in request.userInfo.groups)'</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">rules (luật khớp yêu cầu)</span><span class="v">Khớp theo <code>operations</code>, <code>apiGroups</code>, <code>apiVersions</code>, <code>resources</code>, và <code>scope</code> (<code>Namespaced</code>/<code>Cluster</code>/<code>*</code>). Chỉ yêu cầu khớp mới tới webhook.</span></div>
<div class="kv"><span class="k">namespaceSelector / objectSelector (bộ chọn nhãn)</span><span class="v">Thu hẹp theo nhãn của namespace hoặc của chính đối tượng. Namespace nào cũng có nhãn <code>kubernetes.io/metadata.name</code> nên loại được theo tên.</span></div>
<div class="kv"><span class="k">matchPolicy (cách khớp phiên bản API)</span><span class="v">Mặc định <code>Equivalent</code>: yêu cầu qua một phiên bản API khác của cùng tài nguyên vẫn bị gọi tới webhook. <code>Exact</code> thì không.</span></div>
<div class="kv"><span class="k">matchConditions (điều kiện CEL thêm)</span><span class="v">Lọc tinh hơn bằng CEL (CEL = Common Expression Language, một ngôn ngữ biểu thức nhỏ; mục 6 dạy kỹ). Biểu thức nhìn thấy <code>request</code> — yêu cầu admission — và <code>request.userInfo</code> cho biết <em>ai</em> gửi (tên người dùng và các nhóm). Tệp dùng <code>!("system:nodes" in request.userInfo.groups)</code>, đọc là "người gọi KHÔNG thuộc nhóm <code>system:nodes</code>" — tức bỏ qua yêu cầu do kubelet/node gửi. Mọi điều kiện phải đúng thì webhook mới được gọi.</span></div>
<div class="kv"><span class="k">timeoutSeconds (hạn trả lời)</span><span class="v">Từ 1 tới 30 giây, mặc định 10. Tài liệu khuyên đặt ngắn.</span></div>
<div class="kv"><span class="k">failurePolicy (khi gọi lỗi)</span><span class="v">Fail (từ chối) hoặc Ignore (cho qua). Mặc định của <code>admissionregistration.k8s.io/v1</code> là <strong>Fail</strong>. Mục 5.</span></div>
<div class="kv"><span class="k">sideEffects (tác dụng phụ)</span><span class="v">Bắt buộc khai (<code>None</code>, <code>NoneOnDryRun</code>…). Webhook không khai là không có tác dụng phụ khi dry-run thì yêu cầu <code>--dry-run=server</code> sẽ không được gửi tới nó và <strong>yêu cầu API thất bại</strong>.</span></div>
<div class="kv"><span class="k">clientConfig (cách gọi)</span><span class="v">Hoặc <code>service</code> (namespace, tên, đường dẫn, cổng) hoặc <code>url</code> (phải bắt đầu bằng <code>https://</code>). Kèm <code>caBundle</code> để apiserver kiểm chứng chỉ của webhook; với <code>service</code>, chứng chỉ phải hợp lệ cho <code>&lt;tên-service&gt;.&lt;namespace&gt;.svc</code>.</span></div>
<div class="kv"><span class="k">reinvocationPolicy (chỉ mutating)</span><span class="v"><code>Never</code> (mặc định) hoặc <code>IfNeeded</code>; xem mục 3.</span></div>
</div>
<p>Hai chi tiết vận hành thường bị bỏ sót. <strong>Một:</strong> mặc định apiserver <em>không</em> xác thực mình với webhook (trang tài liệu nói ví dụ máy chủ webhook để <code>ClientAuth</code> trống). Muốn webhook biết đúng là apiserver gọi, bạn cấu hình tệp <code>AdmissionConfiguration</code> (cờ <code>--admission-control-config-file</code>) trỏ tới kubeconfig chứa thông tin xác thực — tệp mẫu <code>admission-config.yaml</code> trong thư mục của bài. <strong>Hai:</strong> cấu hình webhook mới cần vài giây để có hiệu lực, và một webhook chạy trong chính cụm là <strong>một Pod bình thường</strong> — nó cũng phải được tạo, lên lịch, kéo ảnh như mọi Pod. Chi tiết thứ hai chính là mầm của sự cố ở mục kế tiếp.</p>

<h3>5. failurePolicy: webhook chết thì cụm làm gì?</h3>
<p>Theo tài liệu, <code>failurePolicy</code> áp dụng cho các lỗi <em>khi gọi</em> webhook: lỗi mạng, hết hạn (timeout) hoặc không kết nối được; webhook trả HTTP không phải 2xx hoặc nội dung sai định dạng; apiserver không tạo được yêu cầu; và (với mutating) bản vá không giải mã được. <strong>Ngược lại, nếu webhook trả lời đàng hoàng với <code>allowed: false</code> thì yêu cầu luôn bị từ chối, bất kể <code>failurePolicy</code>.</strong> Đó là một từ chối chứ không phải một lỗi. Mô phỏng sau đọc <code>timeoutSeconds: 5</code> từ tệp cấu hình và cho webhook gặp từng tình huống:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/

A. Ma trận: webhook quet-anh gặp từng tình huống × failurePolicy (timeoutSeconds: 5)
  tình huống                                            Fail                                Ignore
  Pod sau Service đang chạy, trả allowed:true           cho qua (chờ 0s)                    cho qua (chờ 0s)
  Pod sau Service trả allowed:false (từ chối rõ ràng)   TỪ CHỐI                             TỪ CHỐI
  Không có Pod nào sau Service (connection refused)     TỪ CHỐI (connection refused)        cho qua, bỏ qua webhook
  Webhook trả HTTP 500                                  TỪ CHỐI (HTTP 500)                  cho qua, bỏ qua webhook
  Webhook trả nội dung không phải AdmissionReview       TỪ CHỐI (phản hồi sai định dạng)    cho qua, bỏ qua webhook
  Webhook trả lời sau 3 giây                            cho qua (chờ 3s)                    cho qua (chờ 3s)
  Webhook trả lời sau 8 giây                            TỪ CHỐI (timeout sau 5 giây)        cho qua, bỏ qua webhook

B. Thời gian chờ TỐI ĐA cộng dồn khi webhook không trả lời (tính từ cấu hình, không đo):
  3 mutating webhook, timeoutSeconds bỏ trống (mặc định 10), gọi TUẦN TỰ: tối đa 30 giây mỗi yêu cầu
  3 mutating webhook, timeoutSeconds: 2, gọi TUẦN TỰ: tối đa 6 giây mỗi yêu cầu
  3 validating webhook, timeoutSeconds: 5, gọi SONG SONG: tối đa 5 giây mỗi yêu cầu</div>
<p>Hai cột nói lên hai triết lý. <strong>Fail (đóng khi lỗi — fail-closed):</strong> chính sách an ninh quan trọng hơn sẵn sàng; webhook chết thì <em>không ai tạo được Pod</em> thuộc phạm vi webhook. <strong>Ignore (mở khi lỗi — fail-open):</strong> sẵn sàng quan trọng hơn; webhook chết thì chính sách tạm không còn hiệu lực và kẻ xấu (hoặc người vô ý) có thể lách qua trong lúc đó. Không có đáp án đúng chung; cách chọn thường gặp: webhook <em>chèn sidecar tiện ích</em> hay <em>gắn nhãn</em> thì Ignore; webhook <em>chặn ảnh không được phép</em> trong cụm quản lý chặt thì Fail — nhưng khi đó <strong>bạn phải làm cho webhook gần như không bao giờ chết</strong> (nhiều bản sao, rải node, loại trừ namespace của chính nó). Mục B của output còn cho thấy một chi phí ít ai tính: mỗi webhook mutating <em>chờ tuần tự</em>, nên ba webhook cùng chết với timeout mặc định có thể cộng dồn tới 30 giây cho <em>mỗi</em> yêu cầu khớp (con số tính từ cấu hình, không phải đo).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — webhook tự chặn chính Pod của nó.</strong> Webhook chạy thành Pod; nếu <code>rules</code> khớp mọi Pod CREATE mà không có <code>namespaceSelector</code> loại namespace của webhook, thì khi Pod webhook biến mất (node bị drain, bị OOM), ReplicaSet muốn tạo Pod thay thế → apiserver gọi webhook → không ai trả lời → <code>Fail</code> → từ chối → ReplicaSet thử lại mãi. Webhook <em>không bao giờ</em> tự sống lại, và mọi Pod mới ở các namespace khác cũng bị từ chối. Cách tránh: luôn loại <code>kube-system</code> và namespace của webhook bằng <code>namespaceSelector</code>; chạy ít nhất 2 bản sao rải node; đặt <code>timeoutSeconds</code> ngắn.</p></div>
<p>Mô phỏng sau dựng lại đúng vòng lặp đó bằng từng "phút", hai lần: cấu hình sai (không có <code>namespaceSelector</code>) và cấu hình đúng (loại <code>policy</code>, <code>kube-system</code>). <strong>Mô phỏng này không có mạng, không có retry-backoff thật của controller</strong> — nó chỉ minh hoạ logic "ai chặn ai".</p>
<div class="out">C. Webhook tự khoá mình: webhook chạy thành Pod trong namespace "policy"; rules khớp mọi Pod CREATE.

  ── Cấu hình sai: không có namespaceSelector (webhook tự chặn Pod của chính nó)
  phút 0 : webhook sống. Pod ở lab: cho qua
  phút 1 : node chứa Pod webhook bị drain ⇒ Pod webhook biến mất (chưa có Pod thay thế)
  phút 2 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  phút 3 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  phút 4 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
          lúc này Pod mới ở namespace lab: TỪ CHỐI (webhook không trả lời, failurePolicy Fail)
  cứu    : kubectl delete validatingwebhookconfiguration quet-anh.labflow.example.com (hoặc đổi failurePolicy sang Ignore) — rồi Pod webhook mới tạo được
           (không còn webhook chặn ⇒ ReplicaSet tạo được Pod thay thế ở namespace policy)
  cuối   : webhook đã sống lại

  ── Cấu hình đúng: namespaceSelector loại namespace "policy" và "kube-system"
  phút 0 : webhook sống. Pod ở lab: cho qua
  phút 1 : node chứa Pod webhook bị drain ⇒ Pod webhook biến mất (chưa có Pod thay thế)
  phút 2 : ReplicaSet muốn tạo Pod thay thế ở namespace policy → cho qua (webhook không áp cho namespace này)
           Pod webhook được tạo, chạy lại
          lúc này Pod mới ở namespace lab: cho qua
  cuối   : webhook đã sống lại</div>
<p><strong>Cách cứu cụm khi webhook chết</strong> — làm theo thứ tự từ nhẹ tới nặng:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm thủ phạm</div><div class="lz-nsub">Thông báo lỗi của yêu cầu bị từ chối nêu tên webhook. <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations</code> liệt kê các cấu hình; <code>kubectl get &lt;loại&gt; &lt;tên&gt; -o yaml</code> xem <code>failurePolicy</code>, <code>rules</code>, <code>service</code>. Kiểm Service có Pod phía sau không: <code>kubectl -n &lt;ns&gt; get endpointslices -l kubernetes.io/service-name=&lt;tên-service&gt;</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hạ failurePolicy xuống Ignore</div><div class="lz-nsub"><code>kubectl patch validatingwebhookconfiguration &lt;tên&gt; --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]'</code>. Cụm tạo được Pod trở lại ngay, nhưng chính sách tạm vô hiệu — ghi lại và báo người phụ trách an ninh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xoá cấu hình webhook</div><div class="lz-nsub"><code>kubectl delete validatingwebhookconfiguration &lt;tên&gt;</code>. Dùng khi phải sửa nhanh hơn việc dựng lại webhook; áp lại cấu hình (từ Git) sau khi webhook sống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cách cuối: tắt plugin ở apiserver</div><div class="lz-nsub">Chỉ khi chính <code>kubectl</code> cũng không sửa được. Sửa manifest static pod của kube-apiserver thêm <code>--disable-admission-plugins=ValidatingAdmissionWebhook</code> (hoặc Mutating…). Trang tài liệu nói tắt plugin thì cũng phải tắt đối tượng cấu hình tương ứng bằng <code>--runtime-config</code> — đọc kỹ rồi mới làm, và hoàn tác ngay khi xong.</div></div></div>
</div>
<p>Bước 2 và 3 luôn dùng được nhờ một lối thoát có sẵn: tài liệu API ghi rõ webhook <em>không bao giờ</em> được gọi cho yêu cầu trên chính các đối tượng ValidatingWebhookConfiguration và MutatingWebhookConfiguration, để cụm không rơi vào thế không cứu được. Nhưng lối thoát đó chỉ cứu cấu hình webhook, không cứu phần còn lại: <code>rules</code> kiểu <code>*</code> vẫn chặn Pod, Deployment, Lease, Node… khi webhook chết. Vì vậy <strong>đừng bao giờ viết <code>rules</code> kiểu <code>*</code> trên mọi thứ</strong> mà không có selector hoặc <code>matchConditions</code> thu hẹp.</p>

<h3>6. ValidatingAdmissionPolicy: chính sách viết bằng CEL, không cần webhook</h3>
<p>Mọi điểm yếu ở mục 5 đều đến từ <em>cuộc gọi mạng</em>. <strong>ValidatingAdmissionPolicy (VAP — chính sách kiểm admission)</strong> bỏ cuộc gọi đó: tài liệu mô tả nó là "lựa chọn khai báo, chạy trong tiến trình" thay cho validating webhook, <strong>ổn định (stable) từ Kubernetes v1.30</strong>. Quy tắc viết bằng <strong>CEL — Common Expression Language (ngôn ngữ biểu thức chung)</strong>, một ngôn ngữ biểu thức nhỏ của Google mà Kubernetes dùng ở nhiều nơi. Một chính sách gồm ba món:</p>
<div class="kv-grid">
<div class="kv"><span class="k">ValidatingAdmissionPolicy (chính sách)</span><span class="v">Mô tả <em>logic trừu tượng</em>: khớp tài nguyên nào, biểu thức kiểm, thông báo lỗi. Một mình nó <strong>chưa có hiệu lực</strong>.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicyBinding (ràng buộc)</span><span class="v">Gắn chính sách vào phạm vi cụ thể (namespace nào), chọn <code>validationActions</code> (Deny/Warn/Audit) và tham số. Phải có <em>cả hai</em> thì chính sách mới chạy.</span></div>
<div class="kv"><span class="k">Tài nguyên tham số (params)</span><span class="v">Tuỳ chọn. Một đối tượng (ConfigMap hoặc CRD) cho con số cụ thể, để cùng một chính sách dùng ngưỡng khác nhau ở các namespace khác nhau.</span></div>
</div>
<p>Đây là chính sách của bài (<code>vap-pod-chuan.yaml</code>). Có hai quy tắc: ảnh phải ghim tag cụ thể (không <code>:latest</code>, không bỏ trống tag) và mọi container — kể cả <code>initContainers</code> — phải khai <code>limits.memory</code>. Hai binding cho cùng một chính sách: namespace đã bật nhãn <code>enforce</code> thì <strong>Deny</strong>, namespace chưa có nhãn thì chỉ <strong>Warn + Audit</strong>:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: pod-chuan.labflow.example.com
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
  variables:
    - name: containers
      expression: "object.spec.containers + (has(object.spec.initContainers) ? object.spec.initContainers : [])"
    - name: anhXau
      expression: "variables.containers.filter(c, !c.image.matches(':[^/]+$') || c.image.endsWith(':latest'))"
  validations:
    - expression: "size(variables.anhXau) == 0"
      messageExpression: "'ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: ' + variables.anhXau[0].image"
      reason: Invalid
    - expression: "variables.containers.all(c, has(c.resources) &amp;&amp; has(c.resources.limits) &amp;&amp; 'memory' in c.resources.limits)"
      message: "mọi container (kể cả initContainers) phải khai resources.limits.memory"
      reason: Invalid
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: pod-chuan-ap-dung
spec:
  policyName: pod-chuan.labflow.example.com
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.example.com/enforce: "true"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: pod-chuan-quan-sat
spec:
  policyName: pod-chuan.labflow.example.com
  validationActions: [Warn, Audit]
  matchResources:
    namespaceSelector:
      matchExpressions:
        - key: labflow.example.com/enforce
          operator: DoesNotExist
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system"]</code></pre>
<p><strong>Chính sách này phủ tới đâu.</strong> Biến <code>containers</code> gộp <code>spec.containers</code> với <code>spec.initContainers</code> (<code>has(object.spec.initContainers) ? … : []</code>, vì trường này vắng ở đa số Pod). Nếu chỉ liệt kê <code>spec.containers</code>, một Pod có thể giấu <code>nginx:latest</code> hay container không limit vào init container rồi đi thẳng qua một chính sách tên là "chuẩn". Ephemeral container (do <code>kubectl debug</code> thêm) thì không phải lỗ hổng ở đây: chúng không nằm trong <code>CREATE</code> của Pod mà đi qua một sub-resource riêng, nên chính sách chỉ khớp <code>CREATE</code> trên <code>pods</code> này không bao giờ thấy chúng — muốn kiểm cả chúng, bạn cần thêm một quy tắc cho <code>pods/ephemeralcontainers</code>. Về binding thứ hai: <code>Warn + Audit</code> khớp mọi namespace không có nhãn <code>enforce</code>, kể cả <code>kube-system</code>, sẽ sinh cảnh báo và dòng audit cho Pod hệ thống mà không ai ở đây sở hữu; vì vậy binding loại <code>kube-system</code> bằng một mục <code>matchExpressions</code> thứ hai (<code>kubernetes.io/metadata.name NotIn [kube-system]</code>). Thiếu dòng đó bạn sẽ gặp đúng cái nhiễu này.</p>
<p>Đọc từng phần: <code>matchConstraints.resourceRules</code> chọn Pod khi <code>CREATE</code>; <code>variables</code> đặt tên cho phần dùng lại (biến được tính lười, lần đầu cần tới); <code>validations[].expression</code> phải ra <code>true</code> thì đạt; <code>message</code> là chữ tĩnh, <code>messageExpression</code> là biểu thức ra chữ động; <code>reason</code> quyết định mã HTTP trả về (các giá trị hỗ trợ theo tài liệu: <code>Unauthorized</code>, <code>Forbidden</code>, <code>Invalid</code>, <code>RequestEntityTooLarge</code>). Trong biểu thức bạn có sẵn các biến: <code>object</code> (đối tượng đang ghi; <code>null</code> khi DELETE), <code>oldObject</code> (bản cũ; <code>null</code> khi CREATE), <code>request</code>, <code>params</code>, <code>namespaceObject</code>, <code>authorizer</code>, <code>variables</code>.</p>
<p>Bộ đánh giá dưới đây là <strong>một bộ CEL rút gọn tôi tự viết cho bài (khoảng 150 dòng JavaScript, trong <code>lib.mjs</code>) — không phải thư viện cel-go mà apiserver dùng</strong>. Nó chỉ hiểu đúng tập con mà bài dùng (truy cập trường, <code>&amp;&amp;</code> <code>||</code> <code>!</code>, so sánh, <code>in</code>, <code>has()</code>, <code>size()</code>, <code>int()</code>, <code>startsWith/endsWith/contains/matches</code>, <code>all/exists/filter</code>) và đọc đúng chuỗi biểu thức trong tệp YAML. Nó bỏ qua kiểm kiểu theo schema và giới hạn chi phí của CEL thật. Phần A chạy hai quy tắc trên bốn Pod <em>thô</em> (chưa qua LimitRanger); phần B cho thấy biểu thức lỗi và cách <code>has()</code> chặn lỗi:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/
Chính sách: pod-chuan.labflow.example.com (failurePolicy: Fail)

A. Hai validations trên 4 Pod thô (chưa qua LimitRanger — Pod chưa có limits):
  web-tot        image=nginx:1.27                 #0 (tag cụ thể)=true  #1 (có limits.memory)=false
  web-latest     image=nginx:latest               #0 (tag cụ thể)=false #1 (có limits.memory)=false
  web-khong-tag  image=nginx                      #0 (tag cụ thể)=false #1 (có limits.memory)=false
  web-anh-la     image=evil.example.net/miner:1.0 #0 (tag cụ thể)=true  #1 (có limits.memory)=false

B. Biểu thức LỖI (trường không tồn tại) và cách has() tránh lỗi:
  object.spec.replicas &gt; 1
      → LỖI: no such key: replicas   (viết nhầm: Pod không có spec.replicas)
  has(object.spec.replicas) &amp;&amp; object.spec.replicas &gt; 1
      → false   (bọc has() — an toàn, ra false)
  false &amp;&amp; object.spec.replicas &gt; 1
      → false   (CEL: một vế false thì cả &amp;&amp; là false dù vế kia lỗi)
  object.spec.containers[0].image.startsWith("nginx") ? "nginx" : "khác"
      → "nginx"   (toán tử ba ngôi)
  object.spec.containers.exists(c, c.image.contains('nginx'))
      → true   (macro exists() duyệt danh sách container)</div>
<p><strong>Với Deployment, lời từ chối hiện ở đâu?</strong> Chính sách này đặt trên <code>pods</code>, nên <code>kubectl apply -f deployment.yaml</code> <em>không</em> bị chặn: đối tượng Deployment được tạo êm, sau đó ReplicaSet của nó mới tạo Pod và từng lần tạo Pod bị từ chối. Người học thấy "apply xong mà không có Pod" (<code>READY 0/3</code>). Thông báo <code>denied request</code> nằm ở ReplicaSet chứ không ở output của apply: chạy <code>kubectl describe rs -n &lt;ns&gt;</code> (phần Events cuối trang) hoặc <code>kubectl get events -n &lt;ns&gt; --sort-by=.lastTimestamp</code>. Muốn có lỗi ngay lúc <code>apply</code>, chính sách phải khớp cả <code>deployments</code> (chính sách replicas của mục này làm đúng điều đó).</p>
<p>Hai dòng cuối phần B đáng nhớ. <code>has(object.spec.replicas) &amp;&amp; …</code> an toàn vì <code>has()</code> hỏi "trường này có mặt không" thay vì đọc nó; và CEL cho phép <code>false &amp;&amp; (lỗi)</code> ra <code>false</code> — một vế đã quyết được thì vế kia lỗi cũng không sao. Với map nên dùng toán tử <code>in</code>: <code>'memory' in c.resources.limits</code>. <code>has(c.resources.limits.memory)</code> cũng chạy được, nhưng không biểu diễn được khoá lạ như <code>example.com/x</code> (dấu chấm và dấu gạch chéo làm hỏng đường dẫn trường) hay khoá nằm trong một biến, còn <code>in</code> nhận mọi chuỗi.</p>
<h4>validationActions và failurePolicy: hai thứ khác nhau</h4>
<p>Đây là chỗ học viên hay lẫn. Theo tài liệu: <strong>một biểu thức ra <code>false</code> luôn được thi hành theo <code>validationActions</code> của binding</strong> — <code>Deny</code> (từ chối), <code>Warn</code> (trả cảnh báo về cho client), <code>Audit</code> (ghi vào audit log, bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>); <code>Deny</code> và <code>Warn</code> không dùng chung được. Còn <code>failurePolicy</code> (<code>Fail</code> mặc định, hoặc <code>Ignore</code>) quyết định chuyện khác: khi chính sách <em>bị lỗi</em> — biểu thức ra lỗi (gõ sai tên trường), tham số không tìm thấy, cấu hình sai — thì xử thế nào. Lỗi chỉ được thi hành theo <code>validationActions</code> khi <code>failurePolicy</code> là <code>Fail</code>; với <code>Ignore</code> thì lỗi bị bỏ qua. Mô phỏng sau đọc <code>vap-replicas-param.yaml</code> (một chính sách có tham số lấy từ ConfigMap, mỗi namespace một ngưỡng) cùng hai ConfigMap do <code>kubectl</code> sinh, rồi chạy các tình huống:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: gioi-han-replicas.labflow.example.com
spec:
  failurePolicy: Fail
  paramKind:
    apiVersion: v1
    kind: ConfigMap
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "params != null"
      message: "thiếu tham số: binding phải trỏ tới một ConfigMap"
    - expression: "object.spec.replicas &lt;= int(params.data.maxReplicas)"
      messageExpression: "'replicas ' + string(object.spec.replicas) + ' vượt trần ' + params.data.maxReplicas + ' của namespace'"
      reason: Invalid
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: replicas-lab
spec:
  policyName: gioi-han-replicas.labflow.example.com
  validationActions: [Deny]
  paramRef:
    name: replica-lab
    namespace: admission-params
    parameterNotFoundAction: Deny
  matchResources:
    namespaceSelector:
      matchLabels:
        env: lab
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: replicas-con-lai
spec:
  policyName: gioi-han-replicas.labflow.example.com
  validationActions: [Warn, Audit]
  paramRef:
    name: replica-chung
    namespace: admission-params
    parameterNotFoundAction: Deny
  matchResources:
    namespaceSelector:
      matchExpressions:
        - key: env
          operator: NotIn
          values: ["lab"]</code></pre>
<p>Kịch bản A: đủ tham số — Deployment 5 bản sao ở <code>lab</code> (trần 3, <code>Deny</code>) bị từ chối với đúng khuôn thông báo của tài liệu (<code>ValidatingAdmissionPolicy '…' with binding '…' denied request: …</code>); Deployment 12 bản sao ở <code>staging</code> (trần 10, <code>Warn + Audit</code>) vẫn qua kèm cảnh báo.</p>
<div class="out">=== A. Đủ tham số (replica-lab=3, replica-chung=10) ===

▶ Pod web-tot @lab
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "mọi container (kể cả initContainers) phải khai resources.limits.memory" → actions ["Deny"]
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: mọi container (kể cả initContainers) phải khai resources.limits.memory

▶ Pod web-latest @lab
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Deny"]
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

…
▶ Pod web-latest @staging
  [pod-chuan.labflow.example.com] binding pod-chuan-ap-dung: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [pod-chuan.labflow.example.com] binding pod-chuan-quan-sat: SAI "ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-quan-sat': ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest
    Audit: pod-chuan.labflow.example.com/pod-chuan-quan-sat: ảnh phải ghim tag cụ thể, không dùng :latest hoặc bỏ trống tag: nginx:latest

▶ Deployment 5 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: SAI "replicas 5 vượt trần 3 của namespace" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: replicas 5 vượt trần 3 của namespace

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: đạt mọi validations
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: CHO QUA

▶ Deployment 12 replicas @staging
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: SAI "replicas 12 vượt trần 10 của namespace" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-con-lai': replicas 12 vượt trần 10 của namespace
    Audit: gioi-han-replicas.labflow.example.com/replicas-con-lai: replicas 12 vượt trần 10 của namespace
</div>
<p>Kịch bản B–D là ba kiểu <em>chính sách tự bắn vào chân</em>: B — ConfigMap tham số của binding Warn bị xoá: chỉ ra cảnh báo (vì lỗi được thi hành theo <code>validationActions</code> = Warn/Audit), không chặn. C — ConfigMap tham số của binding <strong>Deny</strong> bị xoá và <code>parameterNotFoundAction: Deny</code>: Deployment hợp lệ cũng bị từ chối. D — gõ sai tên trường: <code>Fail</code> chặn mọi Deployment khớp, <code>Ignore</code> lặng lẽ cho qua mọi thứ (chính sách vô hình).</p>
<div class="out">=== B. Mất ConfigMap replica-chung (binding Warn+Audit, parameterNotFoundAction: Deny) ===

▶ Deployment 12 replicas @staging
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: không khớp (namespaceSelector/objectSelector) → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: LỖI "không tìm thấy tham số admission-params/replica-chung" → actions ["Warn","Audit"]
  KẾT QUẢ: CHO QUA
    Warn : Validation failed for ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-con-lai': không tìm thấy tham số admission-params/replica-chung
    Audit: gioi-han-replicas.labflow.example.com/replicas-con-lai: không tìm thấy tham số admission-params/replica-chung

=== C. Mất ConfigMap replica-lab (binding Deny, parameterNotFoundAction: Deny) — ngay cả Deployment hợp lệ cũng bị chặn ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "không tìm thấy tham số admission-params/replica-lab" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: không tìm thấy tham số admission-params/replica-lab

=== D. Biểu thức gõ sai (object.spec.replica) với failurePolicy: Fail ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "biểu thức #0 lỗi: no such key: replica" → actions ["Deny"]
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: TỪ CHỐI
    Deny : ValidatingAdmissionPolicy 'gioi-han-replicas.labflow.example.com' with binding 'replicas-lab' denied request: biểu thức #0 lỗi: no such key: replica

=== D. Biểu thức gõ sai (object.spec.replica) với failurePolicy: Ignore ===

▶ Deployment 2 replicas @lab
  [gioi-han-replicas.labflow.example.com] binding replicas-lab: LỖI "biểu thức #0 lỗi: no such key: replica" nhưng failurePolicy: Ignore → bỏ qua
  [gioi-han-replicas.labflow.example.com] binding replicas-con-lai: không khớp (namespaceSelector/objectSelector) → bỏ qua
  KẾT QUẢ: CHO QUA</div>
<p>Hai thông tin thêm giúp bạn bắt lỗi sớm. <strong>Type checking:</strong> khi bạn tạo hoặc sửa chính sách, apiserver phân tích cú pháp (sai cú pháp thì bị từ chối ngay) rồi kiểm kiểu theo các loại trong <code>matchConstraints</code> và ghi kết quả vào <code>status.typeChecking</code> — ví dụ cảnh báo <code>undefined field 'replicas'</code>. Tài liệu nhấn mạnh <em>type checking không ảnh hưởng hành vi</em>: chính sách có lỗi kiểu vẫn được tạo và vẫn chạy, nên sau mỗi lần áp phải đọc <code>status.typeChecking</code> (lệnh ở mục 9). <strong>Tham số:</strong> <code>parameterNotFoundAction</code> trong <code>paramRef</code> là trường bắt buộc; <code>Allow</code> coi việc thiếu tham số là đạt, <code>Deny</code> áp <code>failurePolicy</code>. Và để người đọc thông báo không phải đoán, hãy dùng <code>messageExpression</code> để nêu giá trị thực (như <code>replicas 5 vượt trần 3</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chính sách khớp <code>UPDATE</code> chặn luôn việc sửa lỗi.</strong> Nếu <code>operations</code> có <code>UPDATE</code> và một Deployment <em>cũ</em> đã vi phạm (ví dụ 8 bản sao trong khi trần mới là 3), thì ngay cả việc giảm xuống 6 cũng bị từ chối vì bản mới vẫn vi phạm — người trực không sửa được sự cố bằng cách scale. Cách tránh: bắt đầu bằng <code>CREATE</code>; nếu cần <code>UPDATE</code> thì dùng <code>oldObject</code> để chỉ chặn khi thay đổi làm xấu thêm (hoặc cho Warn trước); và đừng quên rằng đối tượng đã tồn tại trước chính sách không bị chính sách "quét lại" — chỉ yêu cầu ghi mới đi qua admission.</p></div>
<p><strong>Giới hạn của VAP.</strong> Nó chỉ <em>kiểm</em> (không sửa — phần sửa là MutatingAdmissionPolicy, ổn định từ v1.36), và biểu thức không gọi được dịch vụ ngoài. Muốn "hỏi máy quét ảnh xem ảnh này có lỗ hổng không" hay "tra CMDB" thì vẫn cần webhook (hoặc công cụ chính sách bên thứ ba thường chạy dưới dạng webhook; khoá <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> sẽ học kỹ phần này). Ngoài ra tài liệu nêu rằng VAP không chặn được các loại cấu hình admission (<code>ValidatingAdmissionPolicies</code>, <code>…Bindings</code> và bản Mutating tương ứng) khi tạo qua REST API, để tránh vòng phụ thuộc; trang bản 1.37 còn nhắc tới "manifest-based admission control" — chính sách đặt trên đĩa phía sau một feature gate, nơi một chính sách hỏng không còn là thảm hoạ không cứu được vì nó nằm ở tệp thay vì trong API. Bài này không dạy cơ chế đó: kiểm trang chính thức cho phiên bản của bạn.</p>

<h3>7. Chọn công cụ nào, và đưa chính sách vào cụm thế nào cho an toàn</h3>
<table><thead><tr><th>Nhu cầu</th><th>Công cụ</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Quy tắc chỉ cần đọc đối tượng đang ghi (nhãn, ảnh, replicas, hostNetwork…)</td><td><strong>VAP</strong></td><td>Không có dịch vụ nào để chết, không cần chứng chỉ, độ trễ thấp.</td></tr>
<tr><td>Cần ghi đè/điền giá trị hoặc chèn container</td><td>Webhook mutating (hoặc MutatingAdmissionPolicy nếu cụm từ v1.36 trở lên)</td><td>VAP không sửa được.</td></tr>
<tr><td>Cần hỏi hệ thống ngoài (quét ảnh, kho cấu hình, chữ ký)</td><td>Webhook validating</td><td>CEL không gọi mạng.</td></tr>
<tr><td>Nhiều quy tắc, nhiều đội, cần thư viện sẵn và báo cáo</td><td>Công cụ chính sách (thường chạy bằng webhook)</td><td>Sẽ học kỹ ở khoá Cloud &amp; Container Security.</td></tr>
</tbody></table>
<p><strong>Lộ trình đưa chính sách vào một cụm đang chạy</strong> (tôi gọi là "ba nấc", cũng là cách bài dự án của khoá dùng): (1) tạo policy + binding với <code>validationActions: [Audit]</code> hoặc <code>[Warn, Audit]</code> cho mọi namespace, <em>đọc audit log</em> để biết bao nhiêu workload đang vi phạm; (2) báo các đội sửa, chuyển <code>Deny</code> theo từng namespace bằng cách gắn nhãn (đúng như hai binding trong <code>vap-pod-chuan.yaml</code> dùng nhãn <code>labflow.example.com/enforce</code>); (3) khi hết vi phạm thì đổi sang <code>Deny</code> toàn cụm. Mỗi nấc đi kèm một change request và kế hoạch quay lui (xoá binding là xong — policy mất hiệu lực tức thì).</p>

<h3>8. Góc sự cố và an toàn</h3>
<p><strong>Sự cố có nguồn.</strong> Trang <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> (danh mục sự cố Kubernetes do chính các đội kể lại) có một mục năm 2019 của Jetstack tên "How a simple admission webhook lead to a cluster outage", gắn thẻ <code>ValidatingWebhookConfiguration</code> và <code>GKE node auto-repair</code>; phần "impact" k8s.af ghi là thời gian ngừng kéo dài của môi trường không phải production, mất node và nâng cấp master thất bại. Lúc soạn bài, trang bài gốc không tải được nên tôi <strong>chỉ trích đúng dòng mô tả trên k8s.af và không kể lại diễn biến</strong> — hãy mở k8s.af và tự đọc. Điều tài liệu chính thức của Kubernetes nói thì không cần sự cố nào để kiểm: webhook là một phần của control plane ("nên viết và triển khai thận trọng") và webhook chết với <code>Fail</code> thì từ chối yêu cầu khớp.</p>
<div class="callout danger"><p><strong>Ai ghi được cấu hình admission là người điều khiển mọi đối tượng đi qua.</strong> Webhook nhận <em>nguyên đối tượng</em> trong AdmissionReview — nếu <code>rules</code> bao cả <code>secrets</code> thì webhook thấy mọi Secret được ghi — và webhook mutating chèn được container hay biến môi trường vào mọi Pod. Vì vậy quyền <code>create/update/patch/delete</code> trên <code>validatingwebhookconfigurations</code>, <code>mutatingwebhookconfigurations</code>, <code>validatingadmissionpolicies</code> và bindings của chúng phải thuộc về vài người (tệp <code>admin-rbac.yaml</code> là mẫu một ClusterRole gọn cho nhóm quản trị nền tảng); quyền thấy các tài nguyên này thì rộng hơn là chấp nhận được. Cụm managed (EKS/GKE/AKS) có thể đã có webhook và chính sách do nhà cung cấp hoặc add-on cài sẵn — kiểm kê bằng <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations,validatingadmissionpolicies</code> trước khi tin rằng cụm "sạch".</p></div>
<p><strong>Admission còn là hàng rào chống kẻ đã chiếm node.</strong> <code>NodeRestriction</code> nhốt mỗi kubelet vào việc của node mình: một kubelet bị chiếm quyền không sửa được Pod của node khác, không xoá được Node của mình, không tự gắn nhãn <code>node-role.kubernetes.io/control-plane</code> hay nhãn <code>node-restriction.kubernetes.io/…</code> (tài liệu dành tiền tố này cho quản trị viên dùng để cô lập workload). Plugin <code>AlwaysPullImages</code> (không nằm trong danh sách mặc định) ép <code>imagePullPolicy: Always</code> ở cụm nhiều người thuê, để người không có thông tin đăng nhập registry không dùng lại được ảnh riêng đã nằm sẵn trên node. Đây là hai ví dụ "một dòng cờ apiserver" mà người học hay bỏ qua.</p>

<h3>9. Chạy thử từng bước</h3>
<p><strong>Phần A — trên máy bạn (Node 22+, <code>kubectl</code> bản client, không cần cụm).</strong> Chép các tệp của bài (<code>lib.mjs</code>, <code>00…06-*.mjs</code>, các tệp <code>.yaml</code>) vào <code>chay/cka-11-3-admission/</code> trong một thư mục làm việc; cài js-yaml; tạo tệp kubeconfig rỗng để kubectl không đọc cấu hình máy bạn; rồi chạy lần lượt từ thư mục làm việc. Bước 01 dùng <code>kubectl create deployment … --dry-run=client -o yaml</code> để sinh Deployment/ConfigMap thật và dựng Pod thử từ <code>spec.template</code> của chúng (<code>kubectl run</code> đòi kết nối tới cụm nên không dùng ở đây):</p>
<pre><code class="language-bash">npm install js-yaml@4
mkdir -p tmp
touch tmp/kube-trong
node chay/cka-11-3-admission/00-doc-yaml.mjs
node chay/cka-11-3-admission/01-kubectl-sinh.mjs
node chay/cka-11-3-admission/02-cel-bieu-thuc.mjs
node chay/cka-11-3-admission/03-vap-binding.mjs
node chay/cka-11-3-admission/04-duong-admission.mjs
node chay/cka-11-3-admission/05-webhook-loi.mjs
node chay/cka-11-3-admission/06-cham-de.mjs</code></pre>
<p>Bước 00 đọc lại mọi tệp YAML của bài bằng js-yaml, in <code>apiVersion</code> và <code>kind/name</code> từng tài liệu (để chắc không có lỗi thụt lề); bước 01 in danh sách tệp kubectl vừa sinh:</p>
<div class="out">admin-rbac.yaml              rbac.authorization.k8s.io/v1             ClusterRole/admission-admin
admin-rbac.yaml              rbac.authorization.k8s.io/v1             ClusterRoleBinding/admission-admin-platform
admission-config.yaml        apiserver.config.k8s.io/v1               AdmissionConfiguration/(không tên)
dap-an-host-network.yaml     admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/khong-host-network.labflow.example.com
dap-an-host-network.yaml     admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/khong-host-network-ap-dung
limitrange.yaml              v1                                       LimitRange/mac-dinh-lab
ns.yaml                      v1                                       Namespace/lab
ns.yaml                      v1                                       Namespace/staging
ns.yaml                      v1                                       Namespace/policy
ns.yaml                      v1                                       Namespace/kube-system
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/pod-chuan.labflow.example.com
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/pod-chuan-ap-dung
vap-pod-chuan.yaml           admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/pod-chuan-quan-sat
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicy/gioi-han-replicas.labflow.example.com
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/replicas-lab
vap-replicas-param.yaml      admissionregistration.k8s.io/v1          ValidatingAdmissionPolicyBinding/replicas-con-lai
webhook-chet.yaml            admissionregistration.k8s.io/v1          ValidatingWebhookConfiguration/chet.lab.example.com
webhook-mutating.yaml        admissionregistration.k8s.io/v1          MutatingWebhookConfiguration/chen-log-agent.labflow.example.com
webhook-validating.yaml      admissionregistration.k8s.io/v1          ValidatingWebhookConfiguration/quet-anh.labflow.example.com</div>
<div class="out"># Pod dựng từ kubectl create deployment … --dry-run=client
sinh/pod-tot.yaml               Pod/web-tot (ns lab)
sinh/pod-latest.yaml            Pod/web-latest (ns lab)
sinh/pod-khong-tag.yaml         Pod/web-khong-tag (ns lab)
sinh/pod-chen-log.yaml          Pod/web-chen-log (ns lab)
sinh/pod-staging-latest.yaml    Pod/web-latest (ns staging)
sinh/pod-anh-la.yaml            Pod/web-anh-la (ns lab)
# Deployment / ConfigMap do kubectl sinh trực tiếp
sinh/deploy-5.yaml              Deployment/web (ns lab)
sinh/deploy-2.yaml              Deployment/web (ns lab)
sinh/deploy-staging-12.yaml     Deployment/web (ns staging)
sinh/cm-replica-lab.yaml        ConfigMap/replica-lab (ns admission-params)
sinh/cm-replica-chung.yaml      ConfigMap/replica-chung (ns admission-params)</div>
<div class="callout warn"><p><strong>Cần thấy trên máy bạn:</strong> sáu chương trình in output giống output trong bài (kịch bản xác định, không phụ thuộc thời gian). 01 và 06 cần <code>kubectl</code> trong PATH — chỉ cần bản client. <strong>Đạt khi:</strong> 03 từ chối đúng Deployment 5 bản sao ở <code>lab</code>, 04 từ chối <code>web-latest</code> và <code>web-anh-la</code> bằng hai cơ chế khác nhau, 06 in <code>Điểm: 8/8</code>.</p></div>
<p><strong>Phần B — trên cụm của bạn (kind hoặc kubeadm 3 máy ảo; cần cụm dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>, phiên bản Kubernetes từ 1.30 trở lên vì VAP ổn định từ đó).</strong> Bài tập 1 — chính sách VAP: tạo namespace, áp chính sách, rồi thử ba Pod do bước 01 sinh (tệp nằm trong <code>sinh/</code>). <strong>Chờ vài giây sau khi áp policy và binding rồi mới thử Pod đầu tiên</strong> — chúng cần một lúc để có hiệu lực, và nếu <code>apply sinh/pod-latest.yaml</code> quá sớm thì Pod có thể lọt qua, khiến bạn tưởng bài sai; nếu Pod vẫn được tạo, xoá nó (<code>kubectl delete -f sinh/pod-latest.yaml</code>), chờ thêm chút rồi thử lại:</p>
<pre><code class="language-bash">kubectl create namespace lab
kubectl label namespace lab labflow.example.com/enforce=true env=lab
kubectl create namespace staging
kubectl apply -f vap-pod-chuan.yaml
kubectl get validatingadmissionpolicy,validatingadmissionpolicybinding
kubectl get validatingadmissionpolicy pod-chuan.labflow.example.com -o jsonpath='{.status.typeChecking}'
kubectl apply -f sinh/pod-latest.yaml
kubectl apply -f sinh/pod-tot.yaml
kubectl apply -f limitrange.yaml
kubectl apply -f sinh/pod-tot.yaml
kubectl get pod web-tot -n lab -o jsonpath='{.spec.containers[0].resources.limits.memory}{"&#92;n"}'
kubectl get pod web-tot -n lab -o jsonpath='{.spec.tolerations[*].key}{"&#92;n"}'
kubectl apply -f sinh/pod-staging-latest.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get validatingadmissionpolicy,…binding</code> liệt kê một policy và hai binding; lệnh <code>jsonpath</code> in <code>status.typeChecking</code> là rỗng hoặc không có cảnh báo nào (nếu có chữ <code>undefined field</code> là biểu thức gõ sai); <code>apply sinh/pod-latest.yaml</code> bị <strong>từ chối</strong> bằng thông báo bắt đầu <code>ValidatingAdmissionPolicy 'pod-chuan.labflow.example.com' with binding 'pod-chuan-ap-dung' denied request</code>; <code>apply sinh/pod-tot.yaml</code> lần đầu cũng bị từ chối vì chưa có <code>limits.memory</code>; sau khi áp <code>limitrange.yaml</code>, lần áp lại <strong>thành công</strong> — <code>limits.memory</code> in <code>256Mi</code> (do LimitRanger điền ở pha sửa) và danh sách toleration có <code>node.kubernetes.io/not-ready</code> và <code>node.kubernetes.io/unreachable</code> (do DefaultTolerationSeconds); <code>apply sinh/pod-staging-latest.yaml</code> <strong>tạo được</strong> nhưng kubectl in một dòng <code>Warning:</code> nêu chính sách. Pod có thể không chạy được vì không kéo được ảnh — việc đó không liên quan tới admission. <strong>Đạt khi:</strong> bạn giải thích được vì sao <code>pod-tot</code> bị từ chối lần đầu và qua lần hai (thứ tự mutating → validating).</p></div>
<p>Bài tập 2 — webhook chết, <strong>có khoanh vùng an toàn</strong>: cấu hình dưới đây chỉ khớp ConfigMap ở namespace mang nhãn <code>admission-lab=on</code>, nên không động tới phần còn lại của cụm. Lưu tệp <code>webhook-chet.yaml</code> (có trong thư mục bài) rồi:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: chet.lab.example.com
webhooks:
  - name: chet.lab.example.com
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 3
    clientConfig:
      service:
        namespace: default
        name: khong-ton-tai
        path: /validate
        port: 443
    rules:
      - operations: ["CREATE"]
        apiGroups: [""]
        apiVersions: ["v1"]
        resources: ["configmaps"]
        scope: Namespaced
    namespaceSelector:
      matchLabels:
        admission-lab: "on"</code></pre>
<pre><code class="language-bash">kubectl create namespace webhook-lab
kubectl label namespace webhook-lab admission-lab=on
kubectl apply -f webhook-chet.yaml
kubectl create configmap thu -n webhook-lab --from-literal=a=1
kubectl create configmap thu -n default --from-literal=a=1
kubectl get validatingwebhookconfigurations
kubectl patch validatingwebhookconfiguration chet.lab.example.com --type=json -p '[{"op":"replace","path":"/webhooks/0/failurePolicy","value":"Ignore"}]'
kubectl create configmap thu -n webhook-lab --from-literal=a=1
kubectl delete validatingwebhookconfiguration chet.lab.example.com
kubectl delete namespace webhook-lab
kubectl delete configmap thu -n default</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau vài giây cấu hình có hiệu lực, <code>create configmap thu -n webhook-lab</code> bị <strong>từ chối gần như tức thì</strong> — Service <code>khong-ton-tai</code> không tồn tại nên apiserver không phân giải được và lỗi ngay, không chờ hết timeout nào. Thông báo có dạng <code>failed calling webhook "chet.lab.example.com": … service "khong-ton-tai" not found</code> (chữ có thể khác theo phiên bản). Chờ đủ <code>timeoutSeconds</code> (ở đây là 3) chỉ xảy ra khi Service/Pod <em>có thật</em> nhưng không trả lời (treo, hoặc quy tắc mạng nuốt gói tin), điều mà bài lab an toàn này không tái hiện; cùng lệnh ở <code>-n default</code> <strong>thành công</strong> (namespace không có nhãn nên webhook không áp); sau <code>patch</code> sang <code>Ignore</code>, lệnh ở <code>webhook-lab</code> <strong>thành công</strong> (có thể vài giây mới có hiệu lực); lệnh <code>delete</code> xoá cấu hình. <strong>Đạt khi:</strong> bạn tự lặp lại được chuỗi "từ chối → vá failurePolicy → thành công" mà không cần xem lại hướng dẫn, và dọn sạch cả hai namespace, ConfigMap lẫn cấu hình webhook.</p></div>

<h3>10. Tác vụ kiểu đề thi (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<div class="callout ok"><p><strong>Đề 1 (gợi ý 8 phút).</strong> Viết một ValidatingAdmissionPolicy cấm Pod đặt <code>hostNetwork: true</code>, kèm binding chỉ áp cho các namespace có nhãn <code>labflow.example.com/enforce=true</code> với hành động <code>Deny</code>. Pod không khai <code>hostNetwork</code> và Pod khai <code>false</code> vẫn phải qua. Lưu ý kubectl không có lệnh imperative tạo VAP — trong phòng thi bạn sẽ mở trang tài liệu và chép ví dụ rồi sửa.</p></div>
<p><strong>Lời giải</strong> (<code>dap-an-host-network.yaml</code>; điểm mấu chốt là <code>!has(…) || … == false</code> để trường vắng không gây lỗi). Chương trình chấm đọc tệp này, chạy bộ mô phỏng VAP trên bốn Pod và in kết quả; ngay sau đó là Đề 2:</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: khong-host-network.labflow.example.com
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
  validations:
    - expression: "!has(object.spec.hostNetwork) || object.spec.hostNetwork == false"
      message: "Pod không được dùng hostNetwork: true"
      reason: Forbidden
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: khong-host-network-ap-dung
spec:
  policyName: khong-host-network.labflow.example.com
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels:
        labflow.example.com/enforce: "true"</code></pre>
<div class="callout ok"><p><strong>Đề 2 (gợi ý 4 phút).</strong> Webhook <code>quet-anh.labflow.example.com</code> đã chết và cả cụm không tạo được Pod. Cho tạo Pod lại ngay mà không xoá cấu hình. Lời giải: đổi <code>failurePolicy</code> của webhook đầu tiên sang <code>Ignore</code> bằng JSON patch (mục 5, bước 2). Chương trình chấm chạy đúng lệnh bằng <code>kubectl patch --local</code> — lệnh kubectl <em>thật</em>, chạy trên tệp, không cần cụm, chỉ in kết quả — rồi kiểm các trường khác còn nguyên.</p></div>
<div class="out">Đề 1 — chính sách cấm hostNetwork (chấm bằng MÔ PHỎNG, đọc dap-an-host-network.yaml)
  ĐẠT  có đủ 1 policy + 1 binding, apiVersion admissionregistration.k8s.io/v1
  ĐẠT  Pod hostNetwork: true ở namespace lab (có nhãn enforce) → TỪ CHỐI
  ĐẠT  Pod hostNetwork: false ở lab → cho qua
  ĐẠT  Pod không khai hostNetwork ở lab → cho qua (không lỗi vì trường vắng)
  ĐẠT  Pod hostNetwork: true ở staging (không có nhãn enforce) → cho qua
  ĐẠT  failurePolicy rõ ràng là Fail hoặc để mặc định

Đề 2 — webhook quet-anh đã chết, cần cho tạo Pod lại ngay (chạy kubectl patch --local THẬT, chỉ in kết quả, không ghi đè tệp)
  kubectl patch --local trả về: ValidatingWebhookConfiguration/quet-anh.labflow.example.com, webhooks[0].failurePolicy = Ignore
  ĐẠT  failurePolicy đã thành Ignore
  ĐẠT  rules, namespaceSelector, timeoutSeconds vẫn còn nguyên
Điểm: 8/8</div>
<div class="callout ok"><p><strong>Đề 3 (gợi ý 6 phút, trên cụm của bạn).</strong> Sau khi cài một công cụ, mọi Pod mới ở namespace <code>app</code> bị từ chối với thông báo nhắc một webhook. Hãy: (a) liệt kê mọi cấu hình webhook; (b) tìm cái nào có <code>failurePolicy: Fail</code> và khớp <code>pods</code>; (c) kiểm Service của nó có Pod phía sau không; (d) quyết định hạ xuống <code>Ignore</code> hay xoá. Gợi ý lệnh: <code>kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations</code>, <code>kubectl get validatingwebhookconfiguration &lt;tên&gt; -o yaml</code>, <code>kubectl -n &lt;ns&gt; get endpointslices -l kubernetes.io/service-name=&lt;tên-service&gt;</code>. <strong>Đạt khi:</strong> bạn nêu được vì sao chọn cách đó và cách hoàn tác nó.</p></div>

<h3>11. Với cuongthai.com: việc này đang làm thế nào, và khi nào mới đáng dùng</h3>
<p>cuongthai.com chạy Compose trên một VPS, không có cụm — không có kube-apiserver, nên cũng không có admission. "Cổng kiểm nội quy" của bạn là <strong>script và lòng cẩn thận</strong>: sau sự cố 02/07/2026 (production chạy bản dựng dở thiếu route <code>/api/v1/gifs</code> nên trả 404) bạn thêm smoke-test chặn 404 sau deploy; sau sự cố 18/08/2026 (dựng nhầm Dockerfile, build xanh nhưng API chết 502 khoảng bảy phút) bạn thêm chốt kiểm trước khi đẩy ảnh. Hai chốt đó chính là <strong>"validating gate"</strong> — chúng chỉ duyệt hoặc từ chối, không sửa gì. Điểm khác căn bản: chốt của bạn chỉ canh <em>một con đường</em> (script deploy); ai SSH vào VPS gõ tay <code>docker run</code> thì đi vòng qua hết. Admission của Kubernetes thì canh <em>cửa duy nhất</em> của cụm, nên không ai (kể cả admin gõ <code>kubectl</code>) đi vòng được — trừ khi họ sửa chính chính sách. Và bài học về webhook chết cũng áp dụng ngược: nếu chốt kiểm của bạn tự hỏng (script kiểm lỗi) thì mọi lần deploy bị chặn — đó là <code>failurePolicy: Fail</code> bằng Bash.</p>
<p><strong>Khi nào mới đáng dùng admission:</strong> khi nhiều người hoặc nhiều đội ghi vào cùng một cụm và bạn cần quy tắc chung không thể bị bỏ qua (ảnh phải ghim tag, mọi container có limit, không đặt hostNetwork). Một mình bạn trên một VPS thì script kiểm và code review là đủ; chưa cần một lớp chính sách trong apiserver.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host (ngân hàng, khách hàng doanh nghiệp):</strong> policy, binding, tham số và cấu hình webhook nằm trong Git, đổi qua pull request và change request (đúng thói quen "đổi control plane phải có người duyệt"); đưa chính sách vào theo ba nấc ở mục 7 (Audit → Warn → Deny theo namespace); webhook do công ty tự vận hành chạy ≥ 2 bản sao rải node, có <code>namespaceSelector</code> loại <code>kube-system</code> và namespace của nó, <code>timeoutSeconds</code> ngắn; có cảnh báo khi Service của webhook không còn endpoint sẵn sàng và theo dõi số lần từ chối (apiserver xuất số đếm <code>apiserver_admission_webhook_rejection_count</code> theo tên webhook và loại lỗi); runbook "webhook chết" gồm đúng bốn bước ở mục 5, kèm người được phép chạy chúng; quyền sửa cấu hình admission chỉ vài người, có lối vào khẩn cấp được ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng admission phía bạn vẫn là việc của đội: chính sách, webhook của công cụ bạn cài, và kiểm kê xem nhà cung cấp hay add-on đã cài gì. Khi nâng cấp cụm minor cần kiểm các webhook/công cụ chính sách có hỗ trợ phiên bản mới không (webhook cũ gọi API cũ có thể lỗi).</li>
<li><strong>Intern DevOps tuần đầu ở dự án</strong> khả năng cao gặp một dòng lỗi dạng <code>… denied request: …</code> khi <code>kubectl apply</code> (với Pod trần) hoặc khi pipeline deploy — còn với Deployment thì <code>apply</code> vẫn thành công và thông báo nằm ở <code>kubectl describe rs</code> / <code>kubectl get events</code>, vì ReplicaSet mới là bên bị từ chối. Việc đúng: đọc thông báo — nó nêu <em>tên policy và binding</em> (hoặc tên webhook) — rồi hỏi người sở hữu chính sách đó; đừng tự xoá chính sách trên môi trường của khách, và đừng "chữa" bằng cách đổi <code>latest</code> thành tag bừa. Nếu Pod không tạo được hàng loạt sau khi ai đó cài công cụ mới, nghĩ tới webhook trước tiên và báo ngay cho người phụ trách cụm.</li>
</ul>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Admission controller là gì, nằm ở đâu trên đường đi của <code>kubectl apply</code>?"</strong> Mẫu: là đoạn mã trong kube-apiserver chạy sau xác thực và phân quyền, trước khi ghi vào etcd; nó chỉ chạy với tạo/sửa/xoá, không chặn đọc; có hai pha, mutating rồi validating. <em>Đào sâu:</em> "Vì sao validating chạy sau?" — để nó thấy bản đã sửa xong. <em>Lỗi hay gặp:</em> nói admission chạy trước xác thực, hoặc nói nó chặn được <code>kubectl get</code>.</p>
<p><strong>(Intern/fresher) "Mutating và validating khác nhau thế nào? Cho ví dụ."</strong> Mẫu: mutating được sửa đối tượng (LimitRanger điền limit mặc định, ServiceAccount gắn <code>default</code>); validating chỉ duyệt/từ chối (ResourceQuota, PodSecurity). <em>Đào sâu:</em> "Một plugin có thể vừa sửa vừa kiểm không?" — có, LimitRanger vừa điền mặc định vừa kiểm min/max. <em>Lỗi hay gặp:</em> cho rằng validating có thể sửa nhẹ.</p>
<p><strong>(1–2 năm) "<code>failurePolicy</code> là gì? Webhook chết thì cụm ra sao và bạn cứu thế nào?"</strong> Mẫu: quyết định xử lý khi <em>gọi</em> webhook lỗi — Fail từ chối, Ignore cho qua; mặc định của <code>v1</code> là Fail. Webhook chết với Fail thì mọi yêu cầu khớp bị từ chối, nếu <code>rules</code> bao cả namespace của webhook thì nó không tự sống lại được. Cứu: tìm cấu hình, vá sang Ignore hoặc xoá, và chỉ khi kubectl cũng hỏng mới sửa cờ plugin ở apiserver. <em>Đào sâu:</em> "Webhook trả <code>allowed: false</code> thì failurePolicy có tác dụng không?" — không, đó là từ chối rõ ràng. <em>Lỗi hay gặp:</em> đặt Ignore cho mọi webhook "cho an toàn" mà quên rằng khi đó chính sách an ninh có thể bị lách.</p>
<p><strong>(1–2 năm) "ValidatingAdmissionPolicy khác validating webhook ở đâu? Khi nào dùng cái nào?"</strong> Mẫu: VAP chạy biểu thức CEL trong apiserver, ổn định từ 1.30, không có dịch vụ nào để chết, nhưng chỉ kiểm dữ liệu trong yêu cầu; webhook gọi được hệ thống ngoài và (nếu là mutating) sửa được, đổi lại thêm một điểm lỗi. <em>Đào sâu:</em> "<code>validationActions</code> và <code>failurePolicy</code> khác gì?" — cái đầu nói phải làm gì khi biểu thức <em>sai</em>, cái sau nói phải làm gì khi chính sách <em>lỗi</em>. <em>Lỗi hay gặp:</em> nhầm hai khái niệm hoặc quên rằng cần cả policy lẫn binding.</p>
<p><strong>(3+ năm) "Công ty muốn bắt buộc mọi container có limit trên toàn cụm đang chạy hàng trăm workload. Bạn triển khai thế nào?"</strong> Mẫu: VAP + binding, bắt đầu bằng Audit/Warn trên mọi namespace để đo số vi phạm qua audit log; kết hợp LimitRange ở namespace để pha sửa tự điền cho người quên khai; báo từng đội, chuyển Deny theo namespace bằng nhãn; chọn <code>operations: CREATE</code> trước để không chặn việc scale/sửa của đối tượng cũ; có kế hoạch quay lui (xoá binding); loại trừ <code>kube-system</code> hoặc đối tượng hệ thống bằng selector. <em>Đào sâu:</em> "Nếu chính sách có lỗi gõ sai thì sao?" — <code>failurePolicy: Fail</code> chặn mọi thứ khớp, <code>Ignore</code> vô hiệu lặng lẽ; vì vậy kiểm <code>status.typeChecking</code> và thử ở namespace thử trước. <em>Lỗi hay gặp:</em> bật Deny toàn cụm ngay từ đầu.</p>

<h3>14. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul>
<li>Bài trước: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2 — CRD và operator</a> (webhook của operator, webhook chuyển đổi CRD cũng là một điểm có thể chết). Bài sau: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-4-lab">11.4 — Lab chương 11 + Mốc dự án 11</a>.</li>
<li>Đường đi một yêu cầu qua apiserver: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2</a>; hạn mức và mặc định tài nguyên (hai plugin admission bạn đã dùng): <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>.</li>
<li>Quyền sửa cấu hình admission và audit log ghi lại chính sách vi phạm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>. Câu hỏi phỏng vấn tổng hợp: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a>.</li>
<li>Pod Security, Kyverno, OPA Gatekeeper và chính sách chuỗi cung ứng sẽ học kỹ ở khoá <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> và <a href="/courses/devsecops">DevSecOps</a> (đang soạn); khai báo hạ tầng và chính sách dưới dạng mã ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn). Lộ trình nghề: <a href="/roadmap/devops">DevOps</a>.</li>
</ul>

<h3>🛠 Dự án LabFlow — gắn vào mốc 11</h3>
<div class="note-ct"><p>Mốc 11 của "Cụm LabFlow tự quản trị" là add-on qua Helm/Kustomize <strong>cộng một chính sách admission</strong>. Từ bài này bạn thêm vào Git một thư mục <code>admission/</code> chứa: <code>vap-pod-chuan.yaml</code> (policy + hai binding Deny/Warn), <code>limitrange.yaml</code> cho namespace LabFlow, <code>admin-rbac.yaml</code> (ClusterRole cho nhóm được sửa cấu hình admission), và một trang <code>RUNBOOK-WEBHOOK-CHET.md</code> ghi bốn bước cứu ở mục 5 kèm kết quả bạn đã diễn tập bài tập 2 mục 9 trên cụm của mình. Bài 11.4 gộp thành mốc nộp được. Đạt khi: namespace LabFlow bị từ chối Pod <code>:latest</code>, namespace còn lại chỉ cảnh báo, và runbook có đủ lệnh hoàn tác.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy sáu chương trình ở mục 9 (Phần A). Mở <code>vap-pod-chuan.yaml</code>, đổi <code>'memory' in c.resources.limits</code> thành <code>'cpu' in c.resources.limits</code>, chạy lại 04: hãy dự đoán TRƯỚC khi chạy: Pod nào đổi kết quả, và vì sao (gợi ý: đọc <code>limitrange.yaml</code>)?</li>
<li>Trong <code>03-vap-binding.mjs</code>, đổi một trần trong ConfigMap bằng cách sửa <code>--from-literal=maxReplicas=3</code> trong <code>01-kubectl-sinh.mjs</code> thành 6, chạy lại 01 rồi 03: Deployment 5 bản sao ở <code>lab</code> có còn bị từ chối không?</li>
<li>Trên cụm của bạn, làm bài tập 1 mục 9 và ghi lại hai thông báo (một từ chối, một cảnh báo).</li>
<li>Làm bài tập 2 mục 9 và ghi bốn điều: thông báo từ chối (có tức thì không, có nêu tên webhook và Service không tồn tại không?), lúc vá <code>Ignore</code>, kết quả thành công sau khi vá, và lúc dọn xong.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 bạn dự đoán đúng Pod nào đổi trước khi chạy, bước 2 bạn nói được từng dòng output đổi vì đâu, và bước 4 bạn phân biệt được lời từ chối tức thì "không tìm thấy Service" với việc chờ hết timeout, và lặp lại chuỗi từ chối → vá → thành công mà không xem lại hướng dẫn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Admission controller (bộ kiểm soát admission)</span><span class="v">Đoạn mã trong kube-apiserver chạy sau phân quyền, trước khi ghi etcd; chỉ với yêu cầu tạo/sửa/xoá.</span></div>
<div class="kv"><span class="k">Mutating / Validating (sửa / kiểm)</span><span class="v">Hai pha: pha sửa được thay đổi đối tượng, pha kiểm chỉ duyệt hoặc từ chối; pha sửa luôn chạy trước.</span></div>
<div class="kv"><span class="k">Admission webhook (móc admission)</span><span class="v">Dịch vụ HTTPS mà apiserver gọi để hỏi ý kiến bằng AdmissionReview.</span></div>
<div class="kv"><span class="k">failurePolicy (chính sách khi lỗi)</span><span class="v">Fail (từ chối) hoặc Ignore (cho qua) khi gọi webhook lỗi hoặc chính sách bị lỗi.</span></div>
<div class="kv"><span class="k">reinvocationPolicy (chính sách gọi lại)</span><span class="v">Cho webhook mutating được gọi lại khi plugin khác sửa tiếp; webhook phải idempotent.</span></div>
<div class="kv"><span class="k">ValidatingAdmissionPolicy — VAP (chính sách kiểm admission)</span><span class="v">Chính sách viết bằng CEL chạy trong apiserver, cần cả policy lẫn binding; ổn định từ v1.30.</span></div>
<div class="kv"><span class="k">CEL — Common Expression Language (ngôn ngữ biểu thức chung)</span><span class="v">Ngôn ngữ biểu thức nhỏ dùng cho validations, matchConditions, messageExpression.</span></div>
<div class="kv"><span class="k">validationActions (hành động khi sai)</span><span class="v">Deny, Warn, Audit — binding quyết định một biểu thức ra false thì làm gì.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Admission là cổng kiểm cuối trước etcd, chỉ với ghi (tạo/sửa/xoá), không bao giờ với đọc; pha mutating chạy trước, pha validating sau và thấy bản đã sửa xong.</li>
<li>Nhiều thứ bạn "thấy tự động" (ServiceAccount default, toleration 300 giây, limit mặc định, hạn mức) là plugin admission có sẵn; danh sách bật mặc định đổi theo phiên bản, còn <code>NodeRestriction</code> do kubeadm thêm.</li>
<li>Webhook là cuộc gọi HTTPS ra ngoài; <code>failurePolicy</code> mặc định Fail, áp cho lỗi gọi chứ không áp cho <code>allowed: false</code>; timeout 1–30 giây, mặc định 10.</li>
<li>Webhook chết với Fail làm yêu cầu khớp bị từ chối; webhook chạy thành Pod mà không loại namespace của chính nó thì không tự sống lại — cứu bằng vá <code>failurePolicy</code> hoặc xoá cấu hình, cách cuối mới là tắt plugin ở apiserver.</li>
<li>ValidatingAdmissionPolicy (CEL) chạy trong apiserver, không có dịch vụ nào để chết: cần policy + binding, <code>validationActions</code> quyết định hậu quả của biểu thức sai, <code>failurePolicy</code> quyết định hậu quả của chính sách lỗi.</li>
<li>Đưa chính sách vào bằng ba nấc Audit → Warn → Deny, bắt đầu bằng <code>CREATE</code>, và giữ quyền sửa cấu hình admission trong tay vài người.</li>
</ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Admission Control in Kubernetes</span><span class="lc-sub">Trang chính thức: danh sách plugin có sẵn, loại Mutating/Validating, plugin nào bật mặc định ở bản bạn dùng, cờ enable/disable.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control (webhooks)</span><span class="lc-sub">Cấu hình webhook từng trường: rules, selector, failurePolicy, timeoutSeconds, reinvocationPolicy, sideEffects, AdmissionReview.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">Chính sách CEL chạy trong apiserver: policy, binding, params, validationActions, matchConditions, type checking.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/using-api/cel/" target="_blank" rel="noopener">
  <span class="lc-ico">🔣</span>
  <span class="lc-body"><span class="lc-title">Common Expression Language in Kubernetes</span><span class="lc-sub">Biến, hàm và giới hạn của CEL trong Kubernetes — tra khi viết biểu thức.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/admission-webhooks-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Admission Webhook Good Practices</span><span class="lc-sub">Khuyến nghị chính thức khi viết và vận hành webhook: idempotent, thời gian trả lời, tránh tự chặn mình.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố Kubernetes do chính các đội kể lại; tìm mục có ValidatingWebhookConfiguration.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — 🧪 Lab 11: The LabFlow extension dossier + 🛠 Project milestone 11|||11.4 — 🧪 Lab 11: Hồ sơ mở rộng của cụm LabFlow + 🛠 Mốc dự án 11",
      slug: "cka-11-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 11: chạy bộ kiểm chéo 15 phép trên hồ sơ mở rộng (add-on ghim bản, CRD, quyền operator, admission, runbook), tìm 15 lỗi trong bản hỏng, xem thứ tự áp–nâng–gỡ trong mô phỏng và làm hai tác vụ kiểu CKA, rồi làm Mốc dự án 11 trên cụm kind của bạn với bốn bằng chứng đo thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Lab + Project milestone 11</span>
<h2>The LabFlow extension dossier: cross-check 15 rules between add-ons, CRDs, operator permissions and admission, plan the apply–upgrade–remove order in a simulation, then prove it with four measurements on your own cluster — Project milestone 11</h2>
<p class="lead">The three lessons of chapter 11 taught the pieces: add-ons with Helm/Kustomize (11.1), CRDs and operators (11.2), admission (11.3). This lesson joins them into ONE acceptance session: you run a 15-check cross-validator over an "extension dossier" kept in Git, find the 15 mistakes in the broken copy, see the apply order, the upgrade order and the cost of removing a CRD in a simulation, solve two CKA-style tasks, then take four real measurements on your cluster. The result is Project milestone 11 of the LabFlow cluster: pinned add-ons, a CRD plus an operator with just enough permissions, one safe admission policy and two rescue/removal runbooks.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-11-4-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-11-4-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 11: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> (which add-ons kubeadm owns and which the admin owns; pinning versions; upgrading add-ons in step with the cluster), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a> (a CRD adds a new object type to the API; removing a CRD deletes every object of it; finalizers leave a namespace stuck in <code>Terminating</code>) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> (the mutating phase runs first, validating second; a dead webhook with <code>failurePolicy: Fail</code> can stop the whole cluster from creating Pods; ValidatingAdmissionPolicy is written in CEL and needs no webhook). This lesson does not teach them again — it makes you use them together, on one set of files. The cluster part needs the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>.</p></div>

<h3>1. The brief: a ticket for LabFlow's extension dossier</h3>
<p>In your first week on the project the team lead hands you a ticket: <em>"The LabFlow cluster is about to go from 1.35 to 1.36. Before that, gather everything we installed on top of it — add-ons, the lab-booking CRD, the operator, the admission policy — into ONE folder in Git, check it, and write two runbooks (dead webhook; removing the operator). Nobody applies anything that has not passed the check."</em> This is exactly the kind of work a DevOps intern gets: nobody trusts your hands on the real cluster yet, but everybody trusts a check that runs and a folder that gets reviewed.</p>
<p>What you receive: the folder <code>ho-so/tot/</code> (a correct dossier) and <code>ho-so/hong/</code> (the same dossier with 15 mistakes) inside <code>chay/cka-11-4-lab/</code>. What you must produce: the dossier for YOUR cluster (Milestone 11) with 0 failed checks, and four pieces of evidence measured on the cluster.</p>
<h3>✅ Required for the lab</h3>
<ol><li>Run <code>01-kiem-cheo.mjs</code> on <code>ho-so/tot</code> and read every check: each one catches a kind of mistake that lives at the JOINT between two files.</li><li>Predict first, then run <code>00-sinh-hong.mjs</code> + <code>01-kiem-cheo.mjs</code> on <code>ho-so/hong</code>: write down the check code, the file and the line to fix for all 15 mistakes.</li><li>Run <code>02-ke-hoach.mjs</code>: explain in words why <code>cni</code> is upgraded BEFORE the cluster while <code>csi-driver</code> is upgraded AFTER it, and why removing the operator before deleting the objects leaves two objects stuck.</li><li>Do the two CKA-style tasks of section 9 and grade them with <code>04-cham-de.mjs</code>.</li><li>On your kind cluster, measure the four pieces of evidence C1–C4 of section 7 and clean up.</li></ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">addons/ — the add-on inventory</div><div class="lz-nsub">owner (kubeadm or admin), install method, pinned version, compatibility range with the cluster, next version (11.1)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">crd/ — LabBooking CRD + operator permissions</div><div class="lz-nsub">one CRD, one ServiceAccount, a just-enough ClusterRole, a ClusterRoleBinding, the page GO-OPERATOR.md (11.2)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">admission/ — rules for entering the cluster</div><div class="lz-nsub">namespaces with an enforce label, a LimitRange, a policy + two bindings, an image-scan webhook, RUNBOOK-WEBHOOK-CHET.md (11.3)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The 15-check cross-validator</div><div class="lz-nsub">reads all three folders and compares one file with another; only with 0 failed checks may you apply to the cluster</div></div></div>
</div>

<h3>2. Why cross-check — mistakes live at the joints between files</h3>
<p>Each YAML file of chapter 11 is "valid" on its own. What breaks a cluster is the JOINT: a ClusterRoleBinding pointing at a ServiceAccount in a mistyped namespace (<code>kubectl apply</code> still prints <code>created</code> — Kubernetes does not require a ServiceAccount subject to exist when the binding is created); a policy with no binding that exists and does nothing; a <code>Fail</code> webhook that blocks the very namespace holding the service behind it. All three slip past a syntax check. To catch them you must read several files at once — that is the job of a cross-validator, and at a company it runs in CI on every pull request.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write it in Git</span><span class="lz-d">the dossier is files, not commands typed by hand on a colleagues machine</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Static check</span><span class="lz-d">15 checks read several files, no cluster needed — milliseconds</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply to a test cluster</span><span class="lz-d">your kind cluster; apply in the layer order printed by 02-ke-hoach.mjs</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Measure</span><span class="lz-d">four pieces of evidence C1–C4 — a static check cannot replace a measurement</span></div>
</div>
<p>The fifteen checks are rules of THIS dossier (the LabFlow team's policy); where a check rests on a Kubernetes rule itself, the "Where the rule comes from" column says so:</p>
<table><thead><tr><th>Code</th><th>What mistake it catches</th><th>Where the rule comes from</th></tr></thead><tbody>
<tr><td>A1</td><td>an add-on with no clear owner (owner other than kubeadm/admin, missing how)</td><td>team policy — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a></td></tr>
<tr><td>A2</td><td>an unpinned version: <code>^1.4.0</code>, <code>latest</code>, an image without a tag</td><td>team policy — 11.1</td></tr>
<tr><td>A3</td><td>the running add-on does not support the current cluster version</td><td>compatibility table published by the add-on</td></tr>
<tr><td>A4</td><td>the cluster upgrade will get stuck: no add-on version runs on the target version</td><td>compatibility table + upgrade plan</td></tr>
<tr><td>C1</td><td>a CRD with two <code>storage: true</code> versions (or none)</td><td>API rule: exactly one storage version</td></tr>
<tr><td>C2</td><td>CRD name differs from <code>plural.group</code></td><td>apiextensions v1 API rule</td></tr>
<tr><td>O1</td><td>the operator ClusterRole uses <code>*</code></td><td>team policy (least privilege)</td></tr>
<tr><td>O2</td><td>the operator lacks permission for the CRD or for <code>/status</code></td><td>RBAC rule: a subresource is a separate resource</td></tr>
<tr><td>O3</td><td>a binding points at a ClusterRole or ServiceAccount that does not exist</td><td>team policy — a subject need not exist when the binding is created</td></tr>
<tr><td>M1</td><td>a policy with no binding; a binding pointing at a missing policy</td><td>VAP rule: a policy takes effect only through a binding</td></tr>
<tr><td>M2</td><td>wrong validationActions; a Deny binding covering the whole cluster or kube-system</td><td>VAP rule + team policy</td></tr>
<tr><td>M3</td><td>a Fail webhook with a long timeout, or one that blocks kube-system / the service namespace / labflow-system</td><td>admission webhook docs + team policy</td></tr>
<tr><td>M4</td><td>a v1 webhook missing <code>"v1"</code> or with a wrong sideEffects</td><td>admissionregistration v1 API rule</td></tr>
<tr><td>X1</td><td>an enforce namespace without a default-memory LimitRange</td><td>policy ↔ LimitRange relation (11.3)</td></tr>
<tr><td>R1</td><td>a runbook missing its rescue/removal commands</td><td>team policy</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green static check means the cluster will behave".</strong> The validator only reads files: it does not know whether the <code>image-scan</code> service is alive, whether a CEL expression compiles (the apiserver checks that when you apply), or whether an add-on really starts. 0 failed checks only means "eligible to be tried on a cluster" — the four pieces of evidence in section 7 are the real test. Remember cuongthai.com's own incident of 18/08/2026: green build, green push, green swap, and still the API was dead with 502 for about seven minutes.</p></div>

<h3>3. Starter code 1 — 01-kiem-cheo.mjs: fifteen checks on the good dossier</h3>
<p>The correct dossier tree (this is the structure you will put in Git for Milestone 11):</p>
<pre><code class="language-text">ho-so/tot/
├── addons/addons.yaml                 add-on inventory (made-up numbers, see the header of the file)
├── crd/labflow-crd.yaml               LabBooking CRD (2 versions, one storage version)
├── crd/operator-rbac.yaml             ServiceAccount + ClusterRole + ClusterRoleBinding
├── crd/GO-OPERATOR.md                 four steps to remove the operator/CRD
├── admission/ns.yaml                  namespaces lab (enforce label), staging, policy, labflow-system
├── admission/limitrange.yaml          default memory for namespace lab
├── admission/vap-pod-chuan.yaml       policy + Deny binding (label-scoped) + Warn/Audit binding
├── admission/webhook-quet-anh.yaml    Fail webhook, 5s timeout, three namespaces excluded
├── admission/admin-rbac.yaml          who may edit admission configuration
└── admission/RUNBOOK-WEBHOOK-CHET.md  four rescue steps</code></pre>
<p>The check most worth reading is M3, because it mimics how the apiserver matches: <code>namespaceSelector</code> against each namespace's labels. The function <code>khopSelector</code> (an empty selector matches every namespace) runs the four operators <code>In/NotIn/Exists/DoesNotExist</code>; every namespace automatically carries the label <code>kubernetes.io/metadata.name</code> equal to its own name, so <code>NotIn ["kube-system", …]</code> on that label excludes namespaces by name:</p>
<pre><code class="language-javascript">export const khopSelector = (sel, labels) =&gt; {
  if (!sel) return true;
  for (const [k, v] of Object.entries(sel.matchLabels ?? {})) if (labels[k] !== v) return false;
  for (const e of sel.matchExpressions ?? []) {
    const co = k =&gt; Object.prototype.hasOwnProperty.call(labels, k);
    if (e.operator === 'In' &amp;&amp; !(co(e.key) &amp;&amp; e.values.includes(labels[e.key]))) return false;
    if (e.operator === 'NotIn' &amp;&amp; co(e.key) &amp;&amp; e.values.includes(labels[e.key])) return false;
    if (e.operator === 'Exists' &amp;&amp; !co(e.key)) return false;
    if (e.operator === 'DoesNotExist' &amp;&amp; co(e.key)) return false;
  }
  return true;
};</code></pre>
<p>Run it on the good dossier (commands run from the root of the lesson repo):</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/tot</code></pre>
<div class="out">Kiểm chéo chay/cka-11-4-lab/ho-so/tot
✓ A1 mỗi add-on có owner ∈ {kubeadm, admin} và how
✓ A2 add-on do admin quản đều GHIM phiên bản đúng một số (không latest, không dải ^ ~ *)
✓ A3 bản đang chạy của mỗi add-on hỗ trợ phiên bản cụm hiện tại
✓ A4 add-on không hỗ trợ bản nâng cấp tới thì phải có bản next hỗ trợ bản đó
✓ C1 CRD có đúng MỘT phiên bản storage: true (docs: custom-resource-definition-versioning)
✓ C2 tên CRD = &lt;plural&gt;.&lt;group&gt;
✓ O1 ClusterRole của operator không dùng ký tự * (verbs/resources/apiGroups)
✓ O2 operator được cấp quyền cho từng CRD khai báo (và /status nếu CRD có subresource status)
✓ O3 ClusterRoleBinding trỏ tới ClusterRole và ServiceAccount có thật trong hồ sơ (kèm namespace)
✓ M1 mỗi ValidatingAdmissionPolicy có ít nhất một binding, và mỗi binding trỏ tới policy có thật
✓ M2 binding có validationActions hợp lệ; binding Deny phải có selector và không chọn kube-system
✓ M3 webhook failurePolicy Fail: timeout ≤ 10s và loại trừ kube-system, namespace của dịch vụ, labflow-system
✓ M4 webhook v1: admissionReviewVersions có "v1" và sideEffects là None/NoneOnDryRun
✓ X1 namespace nhãn labflow.example.com/enforce=true có LimitRange mặc định memory (để Pod không khai limits vẫn qua)
✓ R1 hai runbook có đủ lệnh cứu/gỡ
Tổng: 0 phép ✗ / 15</div>
<p>Fifteen ✓ lines and <code>0 phép ✗ / 15</code> (0 failed checks of 15). Two things in this dossier are deliberate: the running <code>csi-driver</code> does not support 1.36 but has a <code>next</code> version that does (A4 ✓), and the <code>Deny</code> binding selects only namespaces carrying the enforce label, so <code>kube-system</code> is safe (M2 ✓).</p>

<h3>4. A read-the-errors exercise: the fifteen mistakes of ho-so/hong/</h3>
<p>The <code>hong/</code> copy is the good dossier with exactly 15 edits, each breaking ONE check. Before looking at the answers, run the validator and read the errors — reading an error message is exactly what an intern is asked about in the "how do you debug" interview question:</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/hong</code></pre>
<div class="out">Kiểm chéo chay/cka-11-4-lab/ho-so/hong
✗ A1 mỗi add-on có owner ∈ {kubeadm, admin} và how
    - metrics-server: owner/how không hợp lệ (ai-do/kustomize)
✗ A2 add-on do admin quản đều GHIM phiên bản đúng một số (không latest, không dải ^ ~ *)
    - ingress-controller: version "^1.4.0" không phải số cụ thể x.y.z
✗ A3 bản đang chạy của mỗi add-on hỗ trợ phiên bản cụm hiện tại
    - cert-manager: hỗ trợ 1.30–1.34, cụm đang 1.35
✗ A4 add-on không hỗ trợ bản nâng cấp tới thì phải có bản next hỗ trợ bản đó
    - cert-manager: không chạy được trên 1.36 và không có bản next phù hợp ⇒ đợt nâng cấp kẹt
    - csi-driver: không chạy được trên 1.36 và không có bản next phù hợp ⇒ đợt nâng cấp kẹt
✗ C1 CRD có đúng MỘT phiên bản storage: true (docs: custom-resource-definition-versioning)
    - labbooking.labflow.example.com: có 2 phiên bản storage:true
✗ C2 tên CRD = &lt;plural&gt;.&lt;group&gt;
    - labbooking.labflow.example.com: phải là labbookings.labflow.example.com
✗ O1 ClusterRole của operator không dùng ký tự * (verbs/resources/apiGroups)
    - labflow-operator: rule dùng * ({"apiGroups":[""],"resources":["configmaps"],"verbs":["*"]})
✗ O2 operator được cấp quyền cho từng CRD khai báo (và /status nếu CRD có subresource status)
    - thiếu update trên labbookings/status
✗ O3 ClusterRoleBinding trỏ tới ClusterRole và ServiceAccount có thật trong hồ sơ (kèm namespace)
    - labflow-operator: ServiceAccount labflow-sytem/labflow-operator không tồn tại
✗ M1 mỗi ValidatingAdmissionPolicy có ít nhất một binding, và mỗi binding trỏ tới policy có thật
    - binding pod-chuan-quan-sat trỏ tới policy "pod-chuan.labflow.example.org" không tồn tại
✗ M2 binding có validationActions hợp lệ; binding Deny phải có selector và không chọn kube-system
    - pod-chuan-ap-dung: Deny mà không có namespaceSelector ⇒ áp lên MỌI namespace
✗ M3 webhook failurePolicy Fail: timeout ≤ 10s và loại trừ kube-system, namespace của dịch vụ, labflow-system
    - quet-anh.labflow.example.com: Fail mà vẫn chặn namespace policy ⇒ có thể tự khoá
✗ M4 webhook v1: admissionReviewVersions có "v1" và sideEffects là None/NoneOnDryRun
    - quet-anh.labflow.example.com: sideEffects "Some" không hợp lệ ở v1
✗ X1 namespace nhãn labflow.example.com/enforce=true có LimitRange mặc định memory (để Pod không khai limits vẫn qua)
    - namespace lab: không có LimitRange default.memory ⇒ Pod không khai limits.memory bị từ chối
✗ R1 hai runbook có đủ lệnh cứu/gỡ
    - RUNBOOK-WEBHOOK-CHET.md: thiếu "kubectl delete validatingwebhookconfiguration"
Tổng: 15 phép ✗ / 15</div>
<p>For every ✗ check write down: which file, which field, what to change it to. Only then open the answers — the program that generates the broken copy lists the 15 edits it made:</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/00-sinh-hong.mjs</code></pre>
<div class="out">Sinh chay/cka-11-4-lab/ho-so/hong từ chay/cka-11-4-lab/ho-so/tot: 15 sửa đổi
  A1  addons.yaml: metrics-server có owner "ai-do"
  A2  addons.yaml: ingress-controller ghim version "^1.4.0"
  A3  addons.yaml: cert-manager chỉ hỗ trợ tới 1.34 (cụm đang 1.35)
  A4  addons.yaml: csi-driver bị xoá khoá next
  C1  labflow-crd.yaml: v1alpha1 cũng đặt storage: true
  C2  labflow-crd.yaml: metadata.name dùng số ít labbooking.…
  O1  operator-rbac.yaml: thêm rule verbs ["*"] cho configmaps
  O2  operator-rbac.yaml: xoá rule labbookings/status
  O3  operator-rbac.yaml: binding trỏ namespace "labflow-sytem" (gõ sai)
  M1  vap-pod-chuan.yaml: binding "quan-sat" trỏ policy ….example.org
  M2  vap-pod-chuan.yaml: binding Deny bị xoá namespaceSelector
  M3  webhook-quet-anh.yaml: bỏ "policy" khỏi danh sách loại trừ
  M4  webhook-quet-anh.yaml: sideEffects: Some
  X1  xoá limitrange.yaml
  R1  RUNBOOK-WEBHOOK-CHET.md: xoá dòng có lệnh delete</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing one root cause and believing it is over, or miscounting the errors.</strong> Mistake A3 (cert-manager supports only up to 1.34) makes check A4 print one more line for <code>cert-manager</code>, because that add-on has no <code>next</code>: one cause, two checks reporting. Conversely, M2 removes the <code>namespaceSelector</code> of the Deny binding, which also makes it cover <code>kube-system</code>, yet the validator prints only one line because the first one says enough. Lesson for debugging a real cluster: fix the root cause and re-run everything; do not patch error lines one by one.</p></div>

<h3>5. Starter code 2 — 02-ke-hoach.mjs: apply order, upgrade order, the cost of removing a CRD</h3>
<p>The validator answers "is the dossier consistent". The operator's next question is "in WHAT ORDER do I do it". <code>02-ke-hoach.mjs</code> reads the files in <code>ho-so/tot/</code> themselves and builds three plans.</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<p><strong>Plan 1 — apply order.</strong> Each object is placed after the objects it depends on: a namespaced object after its Namespace; a ClusterRoleBinding after the ClusterRole and ServiceAccount it names; a policy binding after its policy; a webhook after the namespace of its service. The program splits the objects into layers with a topological sort (Kahn):</p>
<div class="out">Tầng 0:
  ClusterRole/admission-admin
  Namespace/lab
  Namespace/staging
  Namespace/policy
  Namespace/labflow-system
  ValidatingAdmissionPolicy/pod-chuan.labflow.example.com
  CustomResourceDefinition/labbookings.labflow.example.com
  ClusterRole/labflow-operator
  ClusterRole/labbooking-edit
Tầng 1:
  ClusterRoleBinding/admission-admin-platform
  LimitRange/lab/mac-dinh-lab
  ValidatingAdmissionPolicyBinding/pod-chuan-ap-dung
  ValidatingAdmissionPolicyBinding/pod-chuan-quan-sat
  ValidatingWebhookConfiguration/quet-anh.labflow.example.com
  ServiceAccount/labflow-system/labflow-operator
Tầng 2:
  ClusterRoleBinding/labflow-operator
Ghi chú: webhook-quet-anh còn cần dịch vụ image-scan (ngoài hồ sơ) SẴN SÀNG trước khi áp — nếu không, failurePolicy: Fail chặn việc tạo Pod ở mọi namespace không bị loại trừ.</div>
<p>Note the last line: the dossier does not contain the <code>image-scan</code> service — the simulation does NOT know whether it is alive or dead. That is something you must check by hand before applying a <code>Fail</code> webhook.</p>
<p><strong>Plan 2 — add-on upgrade order.</strong> The dossier's rule (the compatibility table is made-up numbers, not the real products'): an add-on that already supports the target version needs nothing; if its <code>next</code> version runs on BOTH the current and the target version, upgrade it BEFORE the cluster; if <code>next</code> only runs from the target version upward, upgrade it AFTER the cluster and accept a "risk window" between the two steps; if no version runs, the upgrade is STUCK — exactly what check A4 blocks up front. CoreDNS and kube-proxy are handled by <code>kubeadm upgrade apply</code> (learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>).</p>
<div class="out">Kế hoạch nâng cụm 1.35 → 1.36 (bảng tương thích là số tự đặt trong addons.yaml):
  coredns            do kubeadm lo (kubeadm upgrade apply)
  kube-proxy         do kubeadm lo (kubeadm upgrade apply)
  cni                nâng TRƯỚC cụm: 2.1.0 chạy được trên cả 1.35 lẫn 1.36
  metrics-server     đã hỗ trợ 1.36 (1.27–1.37) — không phải làm gì
  ingress-controller đã hỗ trợ 1.36 (1.32–1.36) — không phải làm gì
  cert-manager       đã hỗ trợ 1.36 (1.30–1.37) — không phải làm gì
  csi-driver         nâng SAU cụm: 3.2.0 cần cụm ≥ 1.36; giữa hai bước bản registry.example.com/csi-driver:3.1.0 nằm ngoài khoảng hỗ trợ (cửa sổ rủi ro)
Trình tự rút ra:
  1. nâng cni lên 2.1.0
  2. kubeadm upgrade cụm 1.35 → 1.36
  3. nâng csi-driver lên 3.2.0</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">cni 2.0.0 → 2.1.0</span><span class="lz-d">version 2.1.0 runs on both 1.35 and 1.36 — upgrade while the cluster is still 1.35</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">kubeadm upgrade 1.35 → 1.36</span><span class="lz-d">control plane first, then each node with drain/uncordon (lessons 3.2, 3.3)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">csi-driver 3.1.0 → 3.2.0</span><span class="lz-d">version 3.2.0 needs a cluster ≥ 1.36 so it can only follow step 2 — between the two steps 3.1.0 is outside its supported range</span></div>
</div>
<p><strong>Plan 3 — the cost of removing a CRD.</strong> The "world" data lives in <code>the-gioi.yaml</code> — made-up numbers, not measured on a real cluster:</p>
<div class="out">Gỡ CRD labbookings.labflow.example.com (thế giới giả định: the-gioi.yaml):
  sẽ xoá 15 đối tượng ở 2 namespace; 2 đối tượng có finalizer
  operator đang chạy ⇒ nó xử lý finalizer rồi các đối tượng biến mất
  thứ tự an toàn: đếm → sao lưu → xoá từng đối tượng → gỡ operator → gỡ CRD (GO-OPERATOR.md)
  nếu gỡ operator TRƯỚC khi xoá hết đối tượng: 2 đối tượng sẽ kẹt Terminating</div>
<p>This simulation keeps two rules learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a>: removing a CRD deletes every object of it, and an object with a finalizer disappears only when a controller removes that finalizer. It IGNORES the real etcd, deletion timing and the apiserver's garbage collection.</p>

<h3>6. Starter code 3 — a real kubectl generates a ServiceAccount + ClusterRoleBinding, and a limit worth knowing</h3>
<p>Task B of section 9 is the exam style "write it with imperative commands". The program below runs the real <code>kubectl</code> client in <code>--dry-run=client</code> mode (no cluster needed), writes the result to <code>de-thi/nop-b-dung.yaml</code> and reads it back with js-yaml. It also tries <code>kubectl create clusterrole</code> to show you a limit: that command has to look up the cluster's resource catalogue, so it does NOT work without a cluster (which is why the ClusterRole in the dossier is hand-written):</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/03-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
đọc lại: v1 ServiceAccount/labflow-operator
đọc lại: rbac.authorization.k8s.io/v1 ClusterRoleBinding/labflow-operator-view

--- nop-b-dung.yaml (kubectl sinh) ---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-operator
  namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-operator-view
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: labflow-operator
  namespace: labflow-system

--- kubectl create clusterrole … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?</div>
<p>Measured on the authoring machine (macOS arm64, kubectl v1.34.1 — yours will differ). On your kind cluster, <code>kubectl create clusterrole … --dry-run=client -o yaml</code> works normally because there is a server to ask. Exam tip: type the imperative command with <code>--dry-run=client -o yaml</code> to generate a skeleton, then edit the skeleton — faster than writing YAML from scratch.</p>

<h3>7. On your cluster: four pieces of evidence C1–C4, then clean up (commands for the learner — not run on the authoring machine)</h3>
<p>From here on this is TYPE 2: commands you type on the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>, with no output in the lesson. The lesson prints no fake <code>kubectl get</code> table; instead every block has a "you should see" in words and a "Done when". The cluster must run Kubernetes 1.30 or later (ValidatingAdmissionPolicy is stable from there). The dossier's <code>quet-anh</code> webhook must NOT be applied to kind because the <code>image-scan</code> service does not exist — applying it would be doing exercise C4 on the whole cluster.</p>
<pre><code class="language-bash">cd chay/cka-11-4-lab
# foundation: namespaces + default limits
kubectl apply -f ho-so/tot/admission/ns.yaml
kubectl apply -f ho-so/tot/admission/limitrange.yaml

# C1 — the CRD and its schema
kubectl apply -f ho-so/tot/crd/labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl apply -f drill/labbooking-thu.yaml
kubectl api-resources --api-group=labflow.example.com</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>wait</code> command prints one line saying the condition is met; when applying <code>drill/labbooking-thu.yaml</code> the object <code>thu-tot</code> is created while <code>thu-sai</code> is REJECTED with a message naming the field <code>spec.room</code> (value not in the allowed list) and <code>spec.hours</code> (above the maximum) — the error comes from the schema inside the CRD. <code>api-resources</code> lists <code>labbookings</code> (short name <code>lbk</code>) in the group <code>labflow.example.com</code>. <strong>Done when:</strong> exactly one LabBooking was created and one rejected, and you can point at the CRD lines that produced the error.</p></div>
<pre><code class="language-bash"># C2 — admission policy: Deny in the labelled namespace, only Warn elsewhere
kubectl apply -f ho-so/tot/admission/vap-pod-chuan.yaml
kubectl get validatingadmissionpolicy,validatingadmissionpolicybinding
# wait a few seconds for the apiserver to activate the policy, then try:
kubectl run bad  -n lab     --image=nginx:latest
kubectl run ok   -n staging --image=nginx:latest
kubectl run good -n lab     --image=nginx:1.27</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>get</code> lists one policy and two bindings. <code>bad</code> in <code>lab</code> is rejected: the error contains the policy name, the Deny binding name and the message you wrote in the policy. <code>ok</code> in <code>staging</code> is STILL created but kubectl prints an extra warning line (<code>Warning</code>) with the same text — that is the <code>Warn</code>/<code>Audit</code> binding. <code>good</code> in <code>lab</code> is created: the image has a specific tag, and the LimitRange fills in a default memory so the policy does not catch missing limits. <strong>Done when:</strong> the three commands give three different results as above, and you can explain why <code>good</code> does not need to declare <code>resources.limits.memory</code> itself.</p></div>
<pre><code class="language-bash"># C3 — an operator with just-enough permissions
kubectl apply -f ho-so/tot/crd/operator-rbac.yaml
SA=system:serviceaccount:labflow-system:labflow-operator
kubectl auth can-i update labbookings.labflow.example.com --subresource=status --as=$SA
kubectl auth can-i delete nodes --as=$SA
kubectl auth can-i create clusterroles --as=$SA</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the three <code>can-i</code> commands print <code>yes</code>, <code>no</code>, <code>no</code> in turn. <strong>Done when:</strong> you point at the exact rule in <code>operator-rbac.yaml</code> behind the <code>yes</code>, and explain why <code>labbookings/status</code> must be its own line rather than part of <code>labbookings</code>.</p></div>
<pre><code class="language-bash"># C4 — dead-webhook drill (safe: it only blocks ConfigMaps in the namespace admission-lab)
kubectl apply -f drill/ns-thu.yaml
kubectl apply -f drill/webhook-chet.yaml
kubectl create configmap thu -n admission-lab --from-literal=a=1
date +%s ; kubectl delete -f drill/webhook-chet.yaml ; kubectl create configmap thu -n admission-lab --from-literal=a=1 ; date +%s</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first <code>create configmap</code> FAILS with a message that the webhook call failed (the service does not exist); after deleting the webhook configuration the same command succeeds. The two <code>date +%s</code> numbers tell you how many seconds passed from typing the rescue command to a normal cluster. <strong>Done when:</strong> you write that number of seconds in the README and compare each step against <code>RUNBOOK-WEBHOOK-CHET.md</code> — is there a command you never used, or one you had to invent because the runbook lacks it?</p></div>
<pre><code class="language-bash"># clean up — following GO-OPERATOR.md: objects first, operator next, CRD last
kubectl delete ns admission-lab
kubectl delete pod ok -n staging
kubectl delete pod good -n lab
kubectl delete labbookings --all -n lab
kubectl delete -f ho-so/tot/crd/operator-rbac.yaml
kubectl delete -f ho-so/tot/crd/labflow-crd.yaml
kubectl delete -f ho-so/tot/admission/vap-pod-chuan.yaml
kubectl delete -f ho-so/tot/admission/limitrange.yaml
kubectl delete -f ho-so/tot/admission/ns.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each command prints one <code>deleted</code> line; at the end <code>kubectl get ns</code> no longer shows <code>lab</code>, <code>staging</code>, <code>policy</code>, <code>labflow-system</code>, <code>admission-lab</code>. If <code>kubectl delete labbookings</code> says there is no such resource, the objects were already removed with their namespace — note that in the README. <strong>Done when:</strong> no object of the dossier remains on the cluster.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — applying the real webhook to kind "just to try" and locking the whole cluster.</strong> <code>webhook-quet-anh.yaml</code> has <code>failurePolicy: Fail</code> and points at an <code>image-scan</code> service that was never built: applying it means every new Pod in a non-excluded namespace cannot be created (exactly what lesson 11.3 warns about). Only rehearse with <code>drill/webhook-chet.yaml</code> — it touches only ConfigMaps in a namespace labelled <code>admission-lab=on</code>. If you applied it by mistake: run step 2 of the runbook at once.</p></div>

<h3>8. 💡 Hints — three levels, open one at a time</h3>
<p>For the read-the-errors exercise (section 4) and task A (section 9). Open level 1 first; open the next level only after trying for real for 10 minutes.</p>
<ol><li><strong>Level 1 — a direction.</strong> Each check looks at a PAIR of files. For every ✗ line ask: "where else is this name written, and do the two places match?". Group the checks by prefix: A (add-on inventory), C and O (CRD + permissions), M and X (admission), R (runbooks).</li><li><strong>Level 2 — narrowing.</strong> Group A: the two checks that both mention <code>cert-manager</code> have ONE root cause. Group O: one mistake is an extra permission, one a missing permission, one a namespace name. Group M: look at <code>policyName</code>, <code>namespaceSelector</code> and the <code>values</code> list of <code>NotIn</code>. For task A: a webhook locks itself when the namespace of the service behind it is also blocked by it — read <code>clientConfig.service.namespace</code>.</li><li><strong>Level 3 — close to the answer.</strong> M3: the <code>values</code> list lacks exactly the namespace written in <code>clientConfig.service.namespace</code>. X1: a file is missing, not wrong. R1: one command line was deleted from the runbook. For task A: add a <code>namespaceSelector</code> block with <code>NotIn</code> on the label <code>kubernetes.io/metadata.name</code> holding the three names, and lower <code>timeoutSeconds</code> to 5; do NOT change <code>failurePolicy</code>.</li></ol>
<h3>9. CKA-style tasks (practice made up by this lesson — not real exam questions)</h3>
<p>These are practice tasks written by this lesson in the style of the exam room: a short brief, a timer, done with commands/files and then checked. The real CKA exam is a hands-on command-line test of 2 hours; its curriculum (read on 08/12/2026) mentions CRDs, operators and admission within its domains — compare against the latest PDF at github.com/cncf/curriculum because the curriculum changes with each Kubernetes release. Either way a cluster administrator meets them every week, so the lesson practises them anyway.</p>
<div class="callout ok"><p><strong>Task A — A webhook must not lock itself (12 minutes).</strong> Given <code>de-thi/webhook-ban-dau.yaml</code> (a <code>ValidatingWebhookConfiguration</code> that blocks Pods in EVERY namespace, <code>timeoutSeconds: 30</code>, its service in the namespace <code>policy</code>). Turn it into <code>de-thi/nop-a.yaml</code> so that: (1) it keeps <code>failurePolicy: Fail</code> — the brief forbids <code>Ignore</code>; (2) <code>timeoutSeconds</code> is at most 5; (3) it does not block <code>kube-system</code>, <code>policy</code>, <code>labflow-system</code>; (4) it still blocks Pods in ordinary namespaces such as <code>lab</code>. Check with <code>kubectl apply --dry-run=server -f de-thi/nop-a.yaml</code> on your kind cluster (nothing is stored), and do NOT apply it for real because the <code>label-check</code> service does not exist.</p></div>
<div class="callout ok"><p><strong>Task B — An account for the operator with imperative commands (8 minutes).</strong> Using only <code>kubectl create …</code> commands (no hand-written YAML): create the ServiceAccount <code>labflow-operator</code> in the namespace <code>labflow-system</code> and a ClusterRoleBinding named <code>labflow-operator-view</code> that gives the built-in ClusterRole <code>view</code> to that ServiceAccount. Save the generated YAML (<code>--dry-run=client -o yaml</code>) in <code>de-thi/nop-b.yaml</code>. On kind: <code>kubectl auth can-i list pods -A --as=system:serviceaccount:labflow-system:labflow-operator</code> must give <code>yes</code> and <code>delete pods</code> must give <code>no</code>. The solution is at the end of the lesson.</p></div>
<h3>10. Grading rubric for the lab (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>01 on the good dossier prints 0 failed checks</td><td>1</td><td>you can run it and paste the output into the README</td></tr>
<tr><td>Read-the-errors, section 4</td><td>3</td><td>file + field + fix written for ≥ 13/15 mistakes; 15/15 earns the full mark; you point out that A3/A4 share one cause</td></tr>
<tr><td>Explaining 02-ke-hoach</td><td>2</td><td>you say correctly why cni goes first, csi-driver goes after, and why removing the operator before deleting the objects leaves them stuck in Terminating</td></tr>
<tr><td>Task A</td><td>1.5</td><td>04-cham-de.mjs prints ĐẠT (passed) for your nop-a.yaml</td></tr>
<tr><td>Task B</td><td>1.5</td><td>04-cham-de.mjs prints ĐẠT (passed) for your nop-b.yaml</td></tr>
<tr><td>Four pieces of evidence C1–C4 (section 7)</td><td>1</td><td>each has the command you typed and a description of what you saw; the cluster is clean</td></tr>
</tbody></table>
<h3>11. What static checking catches, what it misses — and a real story</h3>
<p>The 15-check validator is good at INCONSISTENCY between files (mistyped names, missing files, selectors that are too wide, unpinned versions). It cannot catch what only shows when things run:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Caught (reading files is enough)</span><span class="lz-v">a binding pointing the wrong way, a policy with no binding, an unpinned version, a CRD with two storage versions, a webhook that does not exclude its own namespace</span></div>
  <div class="lz-layer"><span class="lz-k">Missed — needs a cluster</span><span class="lz-v">whether the webhook service is alive; whether a CEL expression compiles (the apiserver checks it when you apply); whether the webhook TLS certificate is still valid</span></div>
  <div class="lz-layer"><span class="lz-k">Missed — needs time</span><span class="lz-v">whether an add-on starts fast enough; whether the operator manages to remove finalizers before you remove it</span></div>
  <div class="lz-layer"><span class="lz-k">Missed — needs people</span><span class="lz-v">whether the policy annoys another team (the reason the Warn phase comes before Deny)</span></div>
</div>
<p>A very close real story: on 18/08/2026 the backend image of cuongthai.com was built with the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine). Build green, push green, swap green — then the backend restarted endlessly and the API was dead with 502 for about seven minutes. The recorded lesson: "a green build does not mean the image runs", so add a check BEFORE pushing. The static validator of this lesson sits in exactly that position: it is the first gate, the four measurements on the cluster are the second gate, and neither replaces the other. In the Kubernetes world, Reddit's "Pi-Day" incident (14/03/2023, upgrading the cluster 1.23 → 1.24 removed the label <code>node-role.kubernetes.io/master</code> so a Calico configuration selected the wrong nodes) is the same family: every part valid on its own, broken at the joint between add-on configuration and cluster version; you can read many similar stories in the k8s.af catalogue.</p>
<h3>12. With cuongthai.com: one VPS, one Compose file, one script — and when this mechanism is worth it</h3>
<p>cuongthai.com has no CRDs, operators or admission: it is Cloudflare → nginx → Docker Compose on one VPS, deployed by a script run by hand. The EQUIVALENT lives elsewhere. The deploy script with its smoke test and the pre-push check (added after the 18/08/2026 incident) is a "manual admission": a gate between "build finished" and "production" that you guard by hand. The image list in the Compose file is your "add-on inventory" — open it and look for any <code>:latest</code> line or a missing tag (exactly check A2). Such a gate is enough while ONE person deploys; the incidents of 03/07/2026 and 06/07/2026 (two deploy flows racing each other) show that when several "people" push into one place the gate must be enforced by a machine, not by memory.</p>
<p><strong>When the chapter-11 mechanisms become worth it:</strong> when several teams (or several contractors) create workloads on the SAME cluster and you must enforce a standard without relying on each person's memory; when a customer demands self-hosting; when third-party software arrives as an operator that your team has to run. Below that threshold one VPS + Compose + a script + pull-request review is enough — and far cheaper than keeping a cluster and this dossier alive.</p>

<h3>13. How it is done at a company</h3>
<ul><li><strong>The dossier lives in Git, reviewed like code.</strong> kubeadm configuration, the add-on inventory, CRDs and admission policies sit in one repository; every change goes through a pull request and the validator runs in CI — exactly the position of <code>01-kiem-cheo.mjs</code>.</li><li><strong>A change request before touching the control plane or a webhook.</strong> Adding a <code>Fail</code> webhook or upgrading a system add-on needs an approved change ticket, a low-traffic window and a rollback plan.</li><li><strong>Policies go through three phases:</strong> <code>Warn</code> + <code>Audit</code> for a few weeks to count violations, notify the teams, and only then <code>Deny</code> on labelled namespaces; system namespaces are always excluded.</li><li><strong>Runbooks are rehearsed, not just written.</strong> Dead webhook, broken operator, namespace stuck in Terminating — each runbook has concrete command steps, names who may run them (a group holding a ClusterRole like <code>admission-admin</code>) and is rehearsed periodically on a test cluster, with a stopwatch.</li><li><strong>cluster-admin only for a few people</strong>, with a recorded emergency path; operators and pipelines use ServiceAccounts with just-enough permissions (the spirit of O1–O3).</li><li><strong>Self-hosted versus managed clusters (EKS/GKE/AKS).</strong> On a managed cluster the provider runs the control plane, but add-ons, CRDs, admission policies and their upgrade calendar are still your team's job — this dossier applies unchanged. On a self-hosted cluster at a customer (bank, telecom — said qualitatively), add control-plane upgrades and certificates.</li></ul>
<p><strong>A DevOps intern's first week on an outsourcing project (like FPT Software):</strong> you rarely get to touch the real cluster. What you are actually given is usually: read the configuration dossier, change a file on a branch, run the team's validator, open a pull request, and be present when the team rehearses a runbook. Being able to read an error like "binding points at a ServiceAccount that does not exist" and compare two files is a skill people notice at once.</p>
<h3>14. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "What happens to the cluster when an admission webhook is dead?"</strong></p>
<ul><li><em>Model answer:</em> it depends on <code>failurePolicy</code>. <code>Fail</code>: the apiserver rejects requests that match the webhook's rules (for example Pods cannot be created). <code>Ignore</code>: the requests just pass. Rescue by deleting or editing the webhook configuration (<code>ValidatingWebhookConfiguration</code>) with kubectl, then rebuild the webhook once the service is alive.</li><li><em>Follow-up:</em> "Why not set <code>Ignore</code> everywhere to be safe?" — because when the webhook is down the policy is silently skipped; choose by risk. "How do you stop a webhook from locking itself?" — exclude <code>kube-system</code> and the webhook's own namespace, short timeout.</li><li><em>Common wrong answer:</em> "restart kube-apiserver", or "delete the webhook's Pod" — that Pod may be unable to come back because the webhook itself blocks it.</li></ul>
<p><strong>Question 2 (fresher → 1 year) — "What happens to the data when you remove a CRD, and in what order do you remove things?"</strong></p>
<ul><li><em>Model answer:</em> removing a CRD deletes every object of it. The safe order: count the objects, back up the manifests, delete the objects one by one, remove the operator, and remove the CRD last.</li><li><em>Follow-up:</em> "What makes a namespace stick in <code>Terminating</code>?" — objects still carry a finalizer while the controller that handles that finalizer is gone; the last resort is removing the finalizer by hand, knowing which cleanup step you skip.</li><li><em>Common wrong answer:</em> "delete the CRD to clean up fast" without counting the objects.</li></ul>
<p><strong>Question 3 (1–2 years) — "How do the add-ons behave when you upgrade the cluster from 1.35 to 1.36?"</strong></p>
<ul><li><em>Model answer:</em> read each add-on's compatibility table against the target version. CoreDNS and kube-proxy are handled by <code>kubeadm upgrade</code>. An add-on that already supports the target stays; one with a newer version that runs on both versions is upgraded before the cluster; one that needs the new cluster is upgraded after. Try everything on a staging cluster first.</li><li><em>Follow-up:</em> "What if no add-on version runs on the target?" — postpone the cluster upgrade or replace the add-on; kubeadm upgrades one minor version at a time, so you cannot skip around it.</li><li><em>Common wrong answer:</em> upgrading the cluster first and only then looking at the add-ons.</li></ul>
<p><strong>Question 4 (3+ years) — "How do you roll a new admission policy into a 20-team cluster without breaking anyone?"</strong></p>
<ul><li><em>Model answer:</em> start with <code>Warn</code> + <code>Audit</code> to measure violations, notify and help the teams fix them, then enable <code>Deny</code> on labelled namespaces in waves; always exclude system namespaces; run the same validator in CI over the teams' manifests; roll back by changing or deleting the binding.</li><li><em>Follow-up:</em> "ValidatingAdmissionPolicy or a webhook?" — a CEL policy when you only need to check data inside the request itself (no service that can die); a webhook when you must call an outside system or need complex mutation, and then you must plan failurePolicy, timeout and certificates. "What do you measure to know you are ready for Deny?" — the warning/audit count dropping to near zero.</li><li><em>Common wrong answer:</em> switching on <code>Deny</code> cluster-wide on day one without excluding <code>kube-system</code>.</li></ul>
<h3>15. 🚀 Extra challenge</h3>
<ul><li>Add a 16th check to <code>kiem-lib.mjs</code> from a rule your team invents (for example every ClusterRoleBinding in the dossier must have a name starting with <code>labflow-</code> or <code>admission-</code>), then add a matching edit to <code>00-sinh-hong.mjs</code> to prove the new check really catches the mistake.</li><li>Change <code>02-ke-hoach.mjs</code> to also print the length of the "risk window" in minutes if you enter the planned time between the two steps, and suggest how to shorten it.</li><li>Write a second ValidatingAdmissionPolicy (for example every Deployment must carry an <code>owner</code> label) with a <code>Warn</code> binding first, and check it with 01 and with one command on kind.</li></ul>

<h3>🛠 Project milestone 11 — the LabFlow extension dossier: pinned add-ons, a CRD + operator with just enough permissions, one safe admission policy</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–10). Milestone 10 proved you can <em>debug a cluster</em>; milestone 11 proves you can <em>extend a cluster without making it fragile</em>: everything added lives in Git, passes a validator, has an upgrade and removal plan, and has a rehearsed runbook. So that the shared grader works, every topic keeps the namespaces <code>lab</code>, <code>labflow-system</code> and the policy names from <code>tot/</code>; your topic decides the <em>explanation</em> in the README (the table at the end of this section).</p>
<h3>✅ Required for the milestone</h3>
<ol><li>The folder <code>labflow-cluster/moc11/</code> in Git contains: <code>ho-so/</code> (the dossier of YOUR cluster — copy <code>tot/</code> and edit it to match your real cluster), <code>kind/</code> (the files you applied to the kind cluster), <code>ho-so-moc11.yaml</code>, <code>docs/kiem-cheo.txt</code> (output of 01 on your dossier, 0 failed checks), <code>docs/ke-hoach.txt</code> (output of 02), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc11.txt</code> and <code>README.md</code>.</li><li><code>01-kiem-cheo.mjs</code> prints 0 failed checks BEFORE you apply anything to the cluster (you may add checks of your own as long as the README explains them). Run the programs from <code>labflow-cluster/moc11</code> after linking the lesson files once: <code>ln -s &lt;path&gt;/chay chay</code> (add <code>chay</code> to <code>.gitignore</code>), then type <code>node chay/cka-11-4-lab/…</code>; without the link they stop with <code>ENOENT</code>.</li><li><code>addons.yaml</code> reflects YOUR cluster: <code>cluster.kubernetes</code> taken from <code>kubectl version</code>, listing the add-ons you installed in chapters 2–6, each one with a pinned version. The compatibility ranges must come from each add-on's own official page (write the link and the date you read it in the README); if you could not read it, write "not checked" instead of guessing — an invented compatibility number is more dangerous than no number.</li><li>An admission policy of YOUR OWN (different from the sample's <code>:latest</code> tag rule), run in three phases: a <code>Warn</code>+<code>Audit</code> binding first, a <code>Deny</code> binding with a <code>namespaceSelector</code> later; passing all 15 checks.</li><li>Both runbooks updated to match your dossier; exercise C4 records the seconds from the rescue command to normal.</li><li>Four pieces of evidence C1–C4 measured on your cluster, each with the COMMAND you typed.</li><li>The two CKA-style tasks of section 9 through <code>04-cham-de.mjs</code>.</li><li><code>node 05-cham-moc11.mjs ho-so-moc11.yaml</code> prints <code>Điểm: 10/10</code> (Điểm = score). The score is measured — if an item cannot be done, write the reason in the README instead of filling it in to look good. The README lists the command for every field, a paragraph "what happened outside the plan" and the <code>deTai</code> field with one line from the table below. The repo has the tag <code>moc-11</code> (pin exactly what was graded — remember the incident of 23/09/2026: a script pushed <code>HEAD</code> at push time instead of the commit that had been deployed, and 26 undeployed commits slipped onto GitHub).</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Install a REAL add-on on kind with Helm pinning <code>--version</code>, update <code>addons.yaml</code> with the exact numbers you read on the add-on's own page, and re-run 01 + 02.</li><li>Write the 16th check (section 15) and prove it catches a deliberate mistake.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for the team's SWP391 project</td><td>The minimum add-ons the team needs (for example metrics-server and an ingress controller) and why a five-person team does not need its own operator yet; your admission policy should stay in the Warn phase until the whole team is used to it</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>A check of your own (for example: every <code>Fail</code> webhook must have <code>timeoutSeconds</code> ≤ 3) and the change-request process for moving a binding from Warn to Deny</td></tr>
<tr><td>(c) A two-team cluster with quotas and a default-deny NetworkPolicy</td><td>Two enforce namespaces with their own bindings; why one team gets Deny first and the other stays on Warn two more weeks, and how you measure each team's violations</td></tr>
<tr><td>(d) A cluster with simulated GPU nodes for AI work</td><td>Change the CRD to describe a GPU session (add a bounded GPU-count field) and update checks C1/O2; add a policy forbidding unpinned images in the GPU namespace</td></tr>
<tr><td>(e) Self-chosen</td><td>2–3 sentences: the most important thing your topic adds to the cluster, who may edit it, and what you measure to prove that if someone edits it wrongly you can rescue it, and how fast</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-cheo.mjs</code> on your dossier prints 0 failed checks before anything is applied to the cluster.</li><li>C1–C4 all have a command and a result; the clean-up has been run; the C4 seconds are in the README.</li><li><code>05-cham-moc11.mjs</code> prints <code>Điểm: 10/10</code>, the README lists the command for every field; the repo has the tag <code>moc-11</code>.</li></ul></div>
<h3>📤 Hand in</h3>
<ul><li>the repo link + tag <code>moc-11</code></li><li>the file <code>docs/kiem-cheo.txt</code> and the last line of <code>docs/cham-moc11.txt</code></li></ul>
<p>A completed-milestone sample: this is a SAMPLE submission file made up by the lesson (not real measurements) so you see the shape of the file to fill in; paths in the sample are the lesson repo's paths — in your repo change them to <code>ho-so</code>, <code>de-thi/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ nộp MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-11-4-lab/ho-so/tot    # thư mục hồ sơ mở rộng của BẠN (ở repo bạn: ho-so/tot)
cum:                                      # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl apply -f crd/labflow-crd.yaml ; kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s ; kubectl apply -f crd/labbooking-sai.yaml", ketQua: true }
  - { ma: C2, lenh: "kubectl apply -f admission/ns.yaml -f admission/limitrange.yaml -f admission/vap-pod-chuan.yaml ; kubectl run bad -n lab --image=nginx:latest ; kubectl run ok -n staging --image=nginx:latest", ketQua: true }
  - { ma: C3, lenh: "kubectl auth can-i update labbookings.labflow.example.com --subresource=status --as=system:serviceaccount:labflow-system:labflow-operator", ketQua: true }
  - { ma: C4, lenh: "kubectl apply -f webhook-chet.yaml ; kubectl create configmap thu -n admission-lab ; kubectl delete -f webhook-chet.yaml", ketQua: true }
deThi:
  A: chay/cka-11-4-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-11-4-lab/de-thi/nop-b-dung.yaml</code></pre>
<p>The SIMULATED grader (written for this lesson) runs on the sample submission and on a deliberately wrong one (it uses <code>hong/</code>, C3 recorded as not achieved, task A using the wrong submission). It only checks that you RECORDED a command and a result — it cannot run commands on your cluster:</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/05-cham-moc11.mjs chay/cka-11-4-lab/ho-so-moc11-mau.yaml
node chay/cka-11-4-lab/05-cham-moc11.mjs chay/cka-11-4-lab/ho-so-moc11-thieu.yaml</code></pre>
<div class="out">Chấm ho-so-moc11-mau.yaml — đề tài: c
  ✓ hồ sơ mở rộng: 0 phép ✗ (+4)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✓ C3 có lệnh và kết quả (+1)
  ✓ C4 có lệnh và kết quả (+1)
  ✓ tác vụ A đạt (+1)
  ✓ tác vụ B đạt (+1)
Điểm: 10/10</div>
<div class="out">Chấm ho-so-moc11-thieu.yaml — đề tài: c
  ✗ hồ sơ mở rộng: 15 phép ✗ (+0/4)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✗ C3 có lệnh và kết quả (ketQua ≠ true) (+0/1)
  ✓ C4 có lệnh và kết quả (+1)
  ✗ tác vụ A đạt (+0/1)
  ✓ tác vụ B đạt (+1)
Điểm: 4/10</div>
<p>Paste the repo link (and the tag completing this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone done.</p>
<h3>✅ Model solution (read only after doing the work)</h3>
<p><strong>Read-the-errors exercise (section 4):</strong> the answer is the 15 lines printed by <code>00-sinh-hong.mjs</code> in section 4; for each line the fix is to undo exactly that edit — compare with <code>tot/</code> using <code>diff -r ho-so/tot ho-so/hong</code> on your machine. Two pairs share a cause: A3 makes A4 report one more line; M2 both lacks a selector and so covers kube-system too.</p>
<p><strong>Task A:</strong> a correct submission keeps <code>failurePolicy: Fail</code>, lowers the timeout and adds a <code>namespaceSelector</code> excluding the three namespaces (the relevant part of <code>de-thi/nop-a-dung.yaml</code>):</p>
<pre><code class="language-yaml">    failurePolicy: Fail
    timeoutSeconds: 5
    # …
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy", "labflow-system"]</code></pre>
<p>Check on kind without storing anything: <code>kubectl apply --dry-run=server -f de-thi/nop-a.yaml</code>. Why the wrong submission <code>nop-a-sai.yaml</code> fails: switching to <code>Ignore</code> breaks the brief, and missing <code>labflow-system</code> means that when the webhook dies the operator in that namespace cannot recreate its Pods either.</p>
<p><strong>Task B</strong> with imperative commands (run for real in section 6 with <code>--dry-run=client</code>; first run <code>kubectl create namespace labflow-system</code> if the namespace does not exist yet):</p>
<pre><code class="language-bash">kubectl create serviceaccount labflow-operator -n labflow-system
kubectl create clusterrolebinding labflow-operator-view --clusterrole=view --serviceaccount=labflow-system:labflow-operator
kubectl auth can-i list pods -A --as=system:serviceaccount:labflow-system:labflow-operator
kubectl auth can-i delete pods -A --as=system:serviceaccount:labflow-system:labflow-operator</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first two commands print a <code>created</code> line; the two <code>can-i</code> commands print <code>yes</code> then <code>no</code> (the <code>view</code> ClusterRole reads but does not delete). <strong>Done when:</strong> exactly those two results on your kind cluster.</p></div>
<p>The grader (it reads files, it runs no commands) on four submissions — two wrong, two right:</p>
<div class="out">Tác vụ A — nop-a-sai.yaml: CHƯA ĐẠT
  ✗ giữ failurePolicy: Fail (đề cấm đổi sang Ignore)
  ✓ timeoutSeconds ≤ 5
  ✓ không chặn kube-system
  ✓ không chặn namespace dịch vụ (policy)
  ✗ không chặn labflow-system
  ✓ vẫn chặn namespace thường (lab)
Tác vụ A — nop-a-dung.yaml: ĐẠT
  ✓ giữ failurePolicy: Fail (đề cấm đổi sang Ignore)
  ✓ timeoutSeconds ≤ 5
  ✓ không chặn kube-system
  ✓ không chặn namespace dịch vụ (policy)
  ✓ không chặn labflow-system
  ✓ vẫn chặn namespace thường (lab)
Tác vụ B — nop-b-sai.yaml: CHƯA ĐẠT
  ✗ ServiceAccount labflow-operator ở namespace labflow-system
  ✗ ClusterRoleBinding gắn ClusterRole view (không phải cluster-admin)
  ✗ subject là ServiceAccount đó (đúng tên và namespace)
Tác vụ B — nop-b-dung.yaml: ĐẠT
  ✓ ServiceAccount labflow-operator ở namespace labflow-system
  ✓ ClusterRoleBinding gắn ClusterRole view (không phải cluster-admin)
  ✓ subject là ServiceAccount đó (đúng tên và namespace)</div>
<p><strong>Milestone 11:</strong> a suggested order — (1) copy <code>tot/</code> into <code>ho-so/</code>, (2) edit <code>addons.yaml</code> for your cluster and run 01 until 0 ✗, (3) run 02 and read the upgrade plan of YOUR cluster, (4) write your own policy in the Warn phase, (5) do C1–C4 on kind, (6) write the README and run 05.</p>

<h3>16. Related knowledge — where to go next</h3>
<ul><li><strong>Right after:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-5-quiz">11.5 — Chapter 11 quiz</a> (8 scenario questions), then chapter 12 on the exam and interviews (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1 — The CKA curriculum</a>).</li><li><strong>Already learned, reused here:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">upgrading with kubeadm (3.2)</a> for the control plane → nodes order in the upgrade plan; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">RBAC from the admin side (5.4)</a> for O1–O3; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">the chapter 10 lab</a> for the kind of debugging notebook the runbooks here continue.</li><li><strong>Will be learned in depth at:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 — Operate</a> (one minor-version upgrade and the upgrade calendar, reusing the plan of section 5); the course <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (building machines and clusters with Terraform/Ansible, in preparation); the course <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (CKS, deeper cluster security, in preparation); the course <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (incident drills, in preparation).</li><li><strong>Already on the web:</strong> <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">The debugging loop</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">The small postmortem</a> for recording an incident after the rescue; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-5-script-trao-hoan-chinh">The complete swap script</a> to compare with cuongthai.com's "manual admission"; <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">The cluster architecture in one picture</a> to recall the control-plane map.</li><li><strong>Roadmaps:</strong> <a href="/roadmap/devops">DevOps</a> and <a href="/roadmap/kubernetes">Kubernetes</a>.</li></ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/tot</code> and <code>… ho-so/hong</code>; write down the 3 failed checks you find hardest to understand.</li><li>Copy <code>ho-so/tot</code> to <code>ho-so/cua-toi</code>, add ONE mistake by hand (for example change <code>failurePolicy</code> or delete one namespace from the exclusion list), run 01 and see which check catches it.</li><li>Run <code>02-ke-hoach.mjs</code> on <code>ho-so/cua-toi</code>; change <code>upgradeTo</code> to <code>1.37</code> in the copy's <code>addons.yaml</code>, predict what will change in the upgrade plan, then run it to verify. (This only exercises the compatibility table: the printed step &quot;1.35 → 1.37&quot; is not a real procedure, because kubeadm upgrades one minor at a time, so you would go through 1.36.)</li><li>Do task B of section 9 with imperative commands against a stopwatch; write the time in the README.</li></ol><p><strong>Done when:</strong> you have the output of 01 on both dossiers, you explain correctly which check caught your mistake, and your prediction about the upgrade plan matches the run (or you can write why it does not).</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Extension dossier</span><span class="v">a Git folder gathering everything added to the cluster: add-ons, CRDs, operator permissions, admission policies, runbooks</span></div>
  <div class="kv"><span class="k">Cross-check</span><span class="v">validating several files against each other to catch mistakes at the joints rather than inside single files</span></div>
  <div class="kv"><span class="k">Admission</span><span class="v">the step where the apiserver checks, and may change, a request before storing it in etcd</span></div>
  <div class="kv"><span class="k">failurePolicy</span><span class="v"><code>Fail</code>: reject the request when the webhook cannot be called; <code>Ignore</code>: let it pass</span></div>
  <div class="kv"><span class="k">Binding</span><span class="v">the object that connects a policy to its scope and its actions (<code>Deny</code>, <code>Warn</code>, <code>Audit</code>)</span></div>
  <div class="kv"><span class="k">Finalizer</span><span class="v">a string in <code>metadata.finalizers</code> that holds an object in a deleting state until a controller finishes cleanup</span></div>
  <div class="kv"><span class="k">Subresource</span><span class="v">a separate part such as <code>/status</code> of a resource; it has its own RBAC rule line</span></div>
  <div class="kv"><span class="k">Runbook</span><span class="v">a step-by-step command document for a known incident, rehearsed periodically</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>Mistakes in an extension dossier live at the JOINTS between files, so you need a cross-validator running in CI, not only a syntax check.</li><li>A static check is the first gate; four measurements on the cluster are the second — neither replaces the other.</li><li>The order is real: apply by dependency layers, upgrade an add-on before or after the cluster depending on its compatibility table, and remove in the order "count → back up → delete objects → remove operator → remove CRD".</li><li>A <code>Fail</code> webhook must always exclude <code>kube-system</code>, its own namespace and keep a short timeout; a new policy goes through Warn before Deny.</li><li>A runbook is worth something once it is rehearsed against a stopwatch; add-on compatibility numbers must come from the official page, never from a guess.</li><li>For a single VPS + Compose like cuongthai.com, the deploy script plus a pre-push check already is a "manual admission"; the chapter-11 mechanisms pay off when several teams share one cluster.</li></ul>
<p>📌 <strong>Sources</strong> (official pages):</p>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy (kubernetes.io)</span><span class="lc-sub">How policies, bindings, validationActions and CEL work.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control — webhooks (kubernetes.io)</span><span class="lc-sub">failurePolicy, timeoutSeconds, namespaceSelector and sideEffects of a webhook.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Versions of CustomResourceDefinitions (kubernetes.io)</span><span class="lc-sub">Why exactly one storage version, and how to move a CRD between versions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy (kubernetes.io)</span><span class="lc-sub">The skew rules between components, for planning an upgrade.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real incidents told by companies, including upgrades that broke add-on configuration.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">The official CKA curriculum — check the latest PDF.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Lab + Mốc dự án 11</span>
<h2>Hồ sơ mở rộng của cụm LabFlow: kiểm chéo 15 phép giữa add-on, CRD, quyền của operator và admission, xếp thứ tự áp–nâng–gỡ trong mô phỏng, rồi chứng minh bằng bốn phép đo trên cụm của bạn — Mốc dự án 11</h2>
<p class="lead">Ba bài của chương 11 dạy từng mảnh: add-on (thành phần cài thêm vào cụm) bằng Helm/Kustomize (11.1), CRD (định nghĩa một loại đối tượng mới của API) và operator (bộ điều khiển chạy trong cụm cho CRD) (11.2), admission (cổng kiểm soát yêu cầu trước khi lưu vào etcd) (11.3). Bài này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm chéo (cross-check — đối chiếu nhiều tệp với nhau) 15 phép trên "hồ sơ mở rộng" nằm trong Git, tìm 15 chỗ sai trong bản hỏng, xem thứ tự áp, thứ tự nâng và hậu quả của việc gỡ CRD trong mô phỏng, làm hai tác vụ kiểu CKA, rồi đo thật bốn thứ trên cụm của bạn. Kết quả là Mốc dự án 11 của cụm LabFlow: add-on được ghim phiên bản, CRD + operator có quyền vừa đủ, một chính sách admission an toàn và hai runbook (sổ tay xử lý sự cố) cứu/gỡ.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-11-4-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-11-4-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 11: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a> (add-on nào do kubeadm lo, add-on nào do admin lo; ghim phiên bản; nâng add-on cùng nhịp với cụm), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a> (CRD thêm một loại đối tượng vào API; gỡ CRD là xoá mọi đối tượng của nó; finalizer làm namespace kẹt <code>Terminating</code>) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a> (pha mutating chạy trước, validating sau; webhook chết với <code>failurePolicy: Fail</code> chặn cả cụm tạo Pod; ValidatingAdmissionPolicy viết bằng CEL không cần webhook). Bài này không dạy lại — nó bắt bạn dùng chúng cùng lúc, trên cùng một bộ tệp. Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>.</p></div>

<h3>1. Đề bài: một ticket cho hồ sơ mở rộng của LabFlow</h3>
<p>Tuần đầu ở dự án, trưởng nhóm giao bạn một ticket (phiếu việc): <em>"Cụm LabFlow sắp nâng từ 1.35 lên 1.36. Trước đó, gom mọi thứ ta đã cài thêm vào cụm — add-on, CRD của đặt phòng lab, operator, chính sách admission — vào MỘT thư mục trong Git, kiểm nó, và viết hai runbook (webhook chết; gỡ operator). Không ai được áp thứ gì chưa qua kiểm."</em> Đây đúng là việc một intern DevOps được giao: chưa ai tin tay bạn vào cụm thật, nhưng ai cũng tin một bộ kiểm chạy được và một thư mục có review.</p>
<p>Cái bạn nhận sẵn: thư mục <code>ho-so/tot/</code> (hồ sơ đúng) và <code>ho-so/hong/</code> (cùng hồ sơ nhưng có 15 chỗ sai) trong <code>chay/cka-11-4-lab/</code>. Cái bạn phải ra: hồ sơ của CỤM BẠN (Mốc 11), qua bộ kiểm với 0 phép ✗, và bốn bằng chứng đo trên cụm.</p>
<h3>✅ Yêu cầu bắt buộc của bài lab</h3>
<ol><li>Chạy <code>01-kiem-cheo.mjs</code> trên <code>ho-so/tot</code> và đọc từng phép: mỗi phép bắt một kiểu sai nằm ở CHỖ NỐI giữa hai tệp.</li><li>Đoán trước, rồi chạy <code>00-sinh-hong.mjs</code> + <code>01-kiem-cheo.mjs</code> trên <code>ho-so/hong</code>: ghi mã phép, tệp và dòng cần sửa cho cả 15 lỗi.</li><li>Chạy <code>02-ke-hoach.mjs</code>: giải thích bằng lời vì sao <code>cni</code> nâng TRƯỚC cụm còn <code>csi-driver</code> nâng SAU cụm, và vì sao gỡ operator trước khi xoá đối tượng làm kẹt hai đối tượng.</li><li>Làm hai tác vụ kiểu CKA ở mục 9 và chấm bằng <code>04-cham-de.mjs</code>.</li><li>Trên cụm kind của bạn, đo bốn bằng chứng C1–C4 ở mục 7 và dọn sạch.</li></ol>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">addons/ — sổ kiểm kê add-on</div><div class="lz-nsub">owner (kubeadm hay admin), cách cài, phiên bản ghim, khoảng tương thích với cụm, bản next (11.1)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">crd/ — CRD LabBooking + quyền operator</div><div class="lz-nsub">một CRD, một ServiceAccount, ClusterRole vừa đủ, ClusterRoleBinding, trang GO-OPERATOR.md (11.2)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">admission/ — chính sách vào cụm</div><div class="lz-nsub">namespace có nhãn enforce, LimitRange, policy + hai binding, webhook quét ảnh, RUNBOOK-WEBHOOK-CHET.md (11.3)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bộ kiểm chéo 15 phép</div><div class="lz-nsub">đọc cả ba thư mục, đối chiếu tệp này với tệp kia; 0 phép ✗ thì mới được áp lên cụm</div></div></div>
</div>

<h3>2. Vì sao phải kiểm chéo — lỗi sống ở chỗ nối giữa các tệp</h3>
<p>Từng tệp YAML ở chương 11 đều "hợp lệ" khi đứng một mình. Cái làm cụm hỏng là CHỖ NỐI: một ClusterRoleBinding (liên kết gán quyền cho một chủ thể) trỏ ServiceAccount (tài khoản dành cho chương trình) ở namespace (không gian tên) gõ sai (<code>kubectl apply</code> vẫn báo <code>created</code> — Kubernetes không bắt buộc ServiceAccount làm subject phải tồn tại lúc tạo binding); một policy (chính sách) không có binding (liên kết áp chính sách vào phạm vi) nào thì tồn tại mà không làm gì; một webhook (cuộc gọi từ apiserver ra một dịch vụ để duyệt yêu cầu) <code>Fail</code> đang chặn chính namespace chứa dịch vụ phía sau nó. Cả ba lỗi đều lọt qua kiểm cú pháp. Muốn bắt chúng phải đọc nhiều tệp cùng lúc — đó là việc của bộ kiểm chéo, và ở công ty nó chạy trong CI (tích hợp liên tục — máy tự chạy kiểm tra) trên mỗi pull request (yêu cầu gộp mã).</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết vào Git</span><span class="lz-d">hồ sơ là tệp, không phải lệnh gõ tay trên máy ai đó</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm tĩnh</span><span class="lz-d">15 phép đọc nhiều tệp, không cần cụm — chạy trong vài mili-giây</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp lên cụm thử</span><span class="lz-d">kind của bạn; áp theo thứ tự tầng của 02-ke-hoach.mjs</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đo</span><span class="lz-d">bốn bằng chứng C1–C4 — kiểm tĩnh không thay được phép đo</span></div>
</div>
<p>Mười lăm phép là quy tắc của HỒ SƠ NÀY (chính sách của đội LabFlow); phép nào dựa trên luật của chính Kubernetes thì ghi rõ cột "Luật từ đâu":</p>
<table><thead><tr><th>Mã</th><th>Bắt kiểu sai nào</th><th>Luật từ đâu</th></tr></thead><tbody>
<tr><td>A1</td><td>add-on không rõ ai lo (owner khác kubeadm/admin, thiếu how)</td><td>chính sách đội — <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a></td></tr>
<tr><td>A2</td><td>phiên bản không ghim: <code>^1.4.0</code>, <code>latest</code>, ảnh không tag</td><td>chính sách đội — 11.1</td></tr>
<tr><td>A3</td><td>add-on đang chạy không hỗ trợ phiên bản cụm hiện tại</td><td>bảng tương thích do add-on công bố</td></tr>
<tr><td>A4</td><td>đợt nâng cụm sẽ kẹt: không bản add-on nào chạy được trên phiên bản đích</td><td>bảng tương thích + kế hoạch nâng</td></tr>
<tr><td>C1</td><td>CRD có hai phiên bản <code>storage: true</code> (hoặc không có)</td><td>luật API: đúng một phiên bản lưu</td></tr>
<tr><td>C2</td><td>tên CRD khác <code>plural.group</code></td><td>luật API apiextensions v1</td></tr>
<tr><td>O1</td><td>ClusterRole của operator dùng <code>*</code></td><td>chính sách đội (quyền tối thiểu)</td></tr>
<tr><td>O2</td><td>operator thiếu quyền cho CRD hoặc cho <code>/status</code></td><td>luật RBAC: subresource là tài nguyên riêng</td></tr>
<tr><td>O3</td><td>binding trỏ ClusterRole hoặc ServiceAccount không tồn tại</td><td>chính sách đội — subject không cần tồn tại khi tạo binding</td></tr>
<tr><td>M1</td><td>policy không có binding; binding trỏ policy không có</td><td>luật VAP: policy chỉ có tác dụng khi có binding</td></tr>
<tr><td>M2</td><td>validationActions sai; binding Deny phủ cả cụm hoặc kube-system</td><td>luật VAP + chính sách đội</td></tr>
<tr><td>M3</td><td>webhook Fail timeout dài, hoặc chặn kube-system / namespace dịch vụ / labflow-system</td><td>tài liệu admission webhook + chính sách đội</td></tr>
<tr><td>M4</td><td>webhook v1 thiếu <code>"v1"</code> hoặc sideEffects sai</td><td>luật API admissionregistration v1</td></tr>
<tr><td>X1</td><td>namespace enforce không có LimitRange mặc định memory</td><td>quan hệ policy ↔ LimitRange (11.3)</td></tr>
<tr><td>R1</td><td>runbook thiếu lệnh cứu/gỡ</td><td>chính sách đội</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "kiểm tĩnh xanh nghĩa là cụm sẽ chạy đúng".</strong> Bộ kiểm chỉ đọc tệp: nó không biết dịch vụ <code>image-scan</code> có đang sống không, không biết biểu thức CEL có biên dịch được không (apiserver kiểm lúc bạn áp), không biết add-on có thật sự khởi động. 0 phép ✗ chỉ có nghĩa là "đủ điều kiện để thử trên cụm" — bốn bằng chứng ở mục 7 mới là phép thử. Nhớ sự cố 18/08/2026 của chính cuongthai.com: build xanh, đẩy xanh, tráo xanh, vậy mà API chết 502 khoảng bảy phút.</p></div>

<h3>3. Mã khởi đầu 1 — 01-kiem-cheo.mjs: mười lăm phép trên hồ sơ tốt</h3>
<p>Cây hồ sơ đúng (đây là cấu trúc bạn sẽ đưa vào Git ở Mốc 11):</p>
<pre><code class="language-text">ho-so/tot/
├── addons/addons.yaml                 sổ kiểm kê add-on (số tự đặt, xem ghi chú đầu tệp)
├── crd/labflow-crd.yaml               CRD LabBooking (2 phiên bản, một phiên bản lưu)
├── crd/operator-rbac.yaml             ServiceAccount + ClusterRole + ClusterRoleBinding
├── crd/GO-OPERATOR.md                 bốn bước gỡ operator/CRD
├── admission/ns.yaml                  namespace lab (nhãn enforce), staging, policy, labflow-system
├── admission/limitrange.yaml          mặc định memory cho namespace lab
├── admission/vap-pod-chuan.yaml       policy + binding Deny (có nhãn) + binding Warn/Audit
├── admission/webhook-quet-anh.yaml    webhook Fail, timeout 5s, loại trừ ba namespace
├── admission/admin-rbac.yaml          ai được sửa cấu hình admission
└── admission/RUNBOOK-WEBHOOK-CHET.md  bốn bước cứu</code></pre>
<p>Phép đáng đọc nhất là M3, vì nó mô phỏng cách apiserver so khớp: so <code>namespaceSelector</code> với nhãn của từng namespace. Hàm <code>khopSelector</code> (selector rỗng khớp mọi namespace) chạy bốn toán tử <code>In/NotIn/Exists/DoesNotExist</code>; mỗi namespace tự có nhãn <code>kubernetes.io/metadata.name</code> bằng chính tên nó, nên <code>NotIn ["kube-system", …]</code> trên nhãn đó loại trừ được namespace theo tên:</p>
<pre><code class="language-javascript">export const khopSelector = (sel, labels) =&gt; {
  if (!sel) return true;
  for (const [k, v] of Object.entries(sel.matchLabels ?? {})) if (labels[k] !== v) return false;
  for (const e of sel.matchExpressions ?? []) {
    const co = k =&gt; Object.prototype.hasOwnProperty.call(labels, k);
    if (e.operator === 'In' &amp;&amp; !(co(e.key) &amp;&amp; e.values.includes(labels[e.key]))) return false;
    if (e.operator === 'NotIn' &amp;&amp; co(e.key) &amp;&amp; e.values.includes(labels[e.key])) return false;
    if (e.operator === 'Exists' &amp;&amp; !co(e.key)) return false;
    if (e.operator === 'DoesNotExist' &amp;&amp; co(e.key)) return false;
  }
  return true;
};</code></pre>
<p>Chạy trên hồ sơ tốt (lệnh chạy từ thư mục gốc của kho bài):</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/tot</code></pre>
<div class="out">Kiểm chéo chay/cka-11-4-lab/ho-so/tot
✓ A1 mỗi add-on có owner ∈ {kubeadm, admin} và how
✓ A2 add-on do admin quản đều GHIM phiên bản đúng một số (không latest, không dải ^ ~ *)
✓ A3 bản đang chạy của mỗi add-on hỗ trợ phiên bản cụm hiện tại
✓ A4 add-on không hỗ trợ bản nâng cấp tới thì phải có bản next hỗ trợ bản đó
✓ C1 CRD có đúng MỘT phiên bản storage: true (docs: custom-resource-definition-versioning)
✓ C2 tên CRD = &lt;plural&gt;.&lt;group&gt;
✓ O1 ClusterRole của operator không dùng ký tự * (verbs/resources/apiGroups)
✓ O2 operator được cấp quyền cho từng CRD khai báo (và /status nếu CRD có subresource status)
✓ O3 ClusterRoleBinding trỏ tới ClusterRole và ServiceAccount có thật trong hồ sơ (kèm namespace)
✓ M1 mỗi ValidatingAdmissionPolicy có ít nhất một binding, và mỗi binding trỏ tới policy có thật
✓ M2 binding có validationActions hợp lệ; binding Deny phải có selector và không chọn kube-system
✓ M3 webhook failurePolicy Fail: timeout ≤ 10s và loại trừ kube-system, namespace của dịch vụ, labflow-system
✓ M4 webhook v1: admissionReviewVersions có "v1" và sideEffects là None/NoneOnDryRun
✓ X1 namespace nhãn labflow.example.com/enforce=true có LimitRange mặc định memory (để Pod không khai limits vẫn qua)
✓ R1 hai runbook có đủ lệnh cứu/gỡ
Tổng: 0 phép ✗ / 15</div>
<p>Mười lăm dòng ✓ và <code>0 phép ✗ / 15</code>. Hồ sơ này cố ý có hai điều đáng chú ý: <code>csi-driver</code> đang chạy không hỗ trợ 1.36 nhưng có bản <code>next</code> hỗ trợ (A4 ✓), và binding <code>Deny</code> chỉ chọn namespace có nhãn enforce nên <code>kube-system</code> an toàn (M2 ✓).</p>

<h3>4. Bài tập đọc lỗi: mười lăm chỗ sai của ho-so/hong/</h3>
<p>Bản <code>hong/</code> là hồ sơ tốt với đúng 15 sửa đổi, mỗi sửa đổi làm sai MỘT phép. Trước khi xem đáp án, hãy chạy bộ kiểm và đọc lỗi — kỹ năng đọc thông báo lỗi này chính là điều intern được hỏi ở buổi phỏng vấn "bạn gỡ lỗi thế nào":</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/hong</code></pre>
<div class="out">Kiểm chéo chay/cka-11-4-lab/ho-so/hong
✗ A1 mỗi add-on có owner ∈ {kubeadm, admin} và how
    - metrics-server: owner/how không hợp lệ (ai-do/kustomize)
✗ A2 add-on do admin quản đều GHIM phiên bản đúng một số (không latest, không dải ^ ~ *)
    - ingress-controller: version "^1.4.0" không phải số cụ thể x.y.z
✗ A3 bản đang chạy của mỗi add-on hỗ trợ phiên bản cụm hiện tại
    - cert-manager: hỗ trợ 1.30–1.34, cụm đang 1.35
✗ A4 add-on không hỗ trợ bản nâng cấp tới thì phải có bản next hỗ trợ bản đó
    - cert-manager: không chạy được trên 1.36 và không có bản next phù hợp ⇒ đợt nâng cấp kẹt
    - csi-driver: không chạy được trên 1.36 và không có bản next phù hợp ⇒ đợt nâng cấp kẹt
✗ C1 CRD có đúng MỘT phiên bản storage: true (docs: custom-resource-definition-versioning)
    - labbooking.labflow.example.com: có 2 phiên bản storage:true
✗ C2 tên CRD = &lt;plural&gt;.&lt;group&gt;
    - labbooking.labflow.example.com: phải là labbookings.labflow.example.com
✗ O1 ClusterRole của operator không dùng ký tự * (verbs/resources/apiGroups)
    - labflow-operator: rule dùng * ({"apiGroups":[""],"resources":["configmaps"],"verbs":["*"]})
✗ O2 operator được cấp quyền cho từng CRD khai báo (và /status nếu CRD có subresource status)
    - thiếu update trên labbookings/status
✗ O3 ClusterRoleBinding trỏ tới ClusterRole và ServiceAccount có thật trong hồ sơ (kèm namespace)
    - labflow-operator: ServiceAccount labflow-sytem/labflow-operator không tồn tại
✗ M1 mỗi ValidatingAdmissionPolicy có ít nhất một binding, và mỗi binding trỏ tới policy có thật
    - binding pod-chuan-quan-sat trỏ tới policy "pod-chuan.labflow.example.org" không tồn tại
✗ M2 binding có validationActions hợp lệ; binding Deny phải có selector và không chọn kube-system
    - pod-chuan-ap-dung: Deny mà không có namespaceSelector ⇒ áp lên MỌI namespace
✗ M3 webhook failurePolicy Fail: timeout ≤ 10s và loại trừ kube-system, namespace của dịch vụ, labflow-system
    - quet-anh.labflow.example.com: Fail mà vẫn chặn namespace policy ⇒ có thể tự khoá
✗ M4 webhook v1: admissionReviewVersions có "v1" và sideEffects là None/NoneOnDryRun
    - quet-anh.labflow.example.com: sideEffects "Some" không hợp lệ ở v1
✗ X1 namespace nhãn labflow.example.com/enforce=true có LimitRange mặc định memory (để Pod không khai limits vẫn qua)
    - namespace lab: không có LimitRange default.memory ⇒ Pod không khai limits.memory bị từ chối
✗ R1 hai runbook có đủ lệnh cứu/gỡ
    - RUNBOOK-WEBHOOK-CHET.md: thiếu "kubectl delete validatingwebhookconfiguration"
Tổng: 15 phép ✗ / 15</div>
<p>Với mỗi phép ✗, hãy ghi: tệp nào, trường nào, sửa thành gì. Chỉ khi xong mới mở đáp án — chính chương trình sinh bản hỏng liệt kê 15 sửa đổi nó đã làm:</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/00-sinh-hong.mjs</code></pre>
<div class="out">Sinh chay/cka-11-4-lab/ho-so/hong từ chay/cka-11-4-lab/ho-so/tot: 15 sửa đổi
  A1  addons.yaml: metrics-server có owner "ai-do"
  A2  addons.yaml: ingress-controller ghim version "^1.4.0"
  A3  addons.yaml: cert-manager chỉ hỗ trợ tới 1.34 (cụm đang 1.35)
  A4  addons.yaml: csi-driver bị xoá khoá next
  C1  labflow-crd.yaml: v1alpha1 cũng đặt storage: true
  C2  labflow-crd.yaml: metadata.name dùng số ít labbooking.…
  O1  operator-rbac.yaml: thêm rule verbs ["*"] cho configmaps
  O2  operator-rbac.yaml: xoá rule labbookings/status
  O3  operator-rbac.yaml: binding trỏ namespace "labflow-sytem" (gõ sai)
  M1  vap-pod-chuan.yaml: binding "quan-sat" trỏ policy ….example.org
  M2  vap-pod-chuan.yaml: binding Deny bị xoá namespaceSelector
  M3  webhook-quet-anh.yaml: bỏ "policy" khỏi danh sách loại trừ
  M4  webhook-quet-anh.yaml: sideEffects: Some
  X1  xoá limitrange.yaml
  R1  RUNBOOK-WEBHOOK-CHET.md: xoá dòng có lệnh delete</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa một lỗi gốc mà tưởng đã hết, hoặc đếm sai số lỗi.</strong> Lỗi A3 (cert-manager chỉ hỗ trợ tới 1.34) làm phép A4 báo thêm một dòng cho <code>cert-manager</code>, vì add-on này không có <code>next</code>: một nguyên nhân, hai phép báo. Ngược lại, M2 xoá <code>namespaceSelector</code> của binding Deny cũng khiến binding đó phủ cả <code>kube-system</code>, nhưng bộ kiểm chỉ in một dòng vì dòng đầu đã đủ nói. Bài học khi gỡ lỗi cụm thật: sửa nguyên nhân gốc rồi chạy lại toàn bộ, đừng vá từng dòng báo lỗi.</p></div>

<h3>5. Mã khởi đầu 2 — 02-ke-hoach.mjs: thứ tự áp, thứ tự nâng, hậu quả gỡ CRD</h3>
<p>Bộ kiểm trả lời "hồ sơ có nhất quán không". Câu hỏi kế tiếp của người vận hành là "làm theo THỨ TỰ nào". <code>02-ke-hoach.mjs</code> đọc chính các tệp trong <code>ho-so/tot/</code> và lập ba kế hoạch.</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<p><strong>Kế hoạch 1 — thứ tự áp.</strong> Mỗi đối tượng được xếp sau những đối tượng nó phụ thuộc: đối tượng trong namespace phải sau Namespace; ClusterRoleBinding sau ClusterRole và ServiceAccount nó nhắc tới; binding của policy sau policy; webhook sau namespace của dịch vụ. Chương trình chia tầng theo kiểu sắp xếp tô-pô (Kahn):</p>
<div class="out">Tầng 0:
  ClusterRole/admission-admin
  Namespace/lab
  Namespace/staging
  Namespace/policy
  Namespace/labflow-system
  ValidatingAdmissionPolicy/pod-chuan.labflow.example.com
  CustomResourceDefinition/labbookings.labflow.example.com
  ClusterRole/labflow-operator
  ClusterRole/labbooking-edit
Tầng 1:
  ClusterRoleBinding/admission-admin-platform
  LimitRange/lab/mac-dinh-lab
  ValidatingAdmissionPolicyBinding/pod-chuan-ap-dung
  ValidatingAdmissionPolicyBinding/pod-chuan-quan-sat
  ValidatingWebhookConfiguration/quet-anh.labflow.example.com
  ServiceAccount/labflow-system/labflow-operator
Tầng 2:
  ClusterRoleBinding/labflow-operator
Ghi chú: webhook-quet-anh còn cần dịch vụ image-scan (ngoài hồ sơ) SẴN SÀNG trước khi áp — nếu không, failurePolicy: Fail chặn việc tạo Pod ở mọi namespace không bị loại trừ.</div>
<p>Lưu ý dòng cuối: hồ sơ không chứa dịch vụ <code>image-scan</code> — mô phỏng KHÔNG biết nó sống hay chết. Đó là điều bạn phải kiểm tay trước khi áp webhook <code>Fail</code>.</p>
<p><strong>Kế hoạch 2 — thứ tự nâng add-on.</strong> Quy tắc của hồ sơ (bảng tương thích là số tự đặt, không phải số của sản phẩm thật): add-on đã hỗ trợ phiên bản đích thì không phải làm gì; nếu bản <code>next</code> chạy được trên CẢ phiên bản hiện tại lẫn phiên bản đích thì nâng TRƯỚC cụm; nếu bản <code>next</code> chỉ chạy từ phiên bản đích trở lên thì nâng SAU cụm và chấp nhận một "cửa sổ rủi ro" giữa hai bước; không có bản nào chạy được thì đợt nâng KẸT — đó chính là điều phép A4 chặn từ trước. CoreDNS và kube-proxy do <code>kubeadm upgrade apply</code> lo (đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>).</p>
<div class="out">Kế hoạch nâng cụm 1.35 → 1.36 (bảng tương thích là số tự đặt trong addons.yaml):
  coredns            do kubeadm lo (kubeadm upgrade apply)
  kube-proxy         do kubeadm lo (kubeadm upgrade apply)
  cni                nâng TRƯỚC cụm: 2.1.0 chạy được trên cả 1.35 lẫn 1.36
  metrics-server     đã hỗ trợ 1.36 (1.27–1.37) — không phải làm gì
  ingress-controller đã hỗ trợ 1.36 (1.32–1.36) — không phải làm gì
  cert-manager       đã hỗ trợ 1.36 (1.30–1.37) — không phải làm gì
  csi-driver         nâng SAU cụm: 3.2.0 cần cụm ≥ 1.36; giữa hai bước bản registry.example.com/csi-driver:3.1.0 nằm ngoài khoảng hỗ trợ (cửa sổ rủi ro)
Trình tự rút ra:
  1. nâng cni lên 2.1.0
  2. kubeadm upgrade cụm 1.35 → 1.36
  3. nâng csi-driver lên 3.2.0</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">cni 2.0.0 → 2.1.0</span><span class="lz-d">bản 2.1.0 chạy được cả 1.35 lẫn 1.36 — nâng khi cụm còn 1.35</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">kubeadm upgrade 1.35 → 1.36</span><span class="lz-d">control plane trước, rồi từng node với drain/uncordon (bài 3.2, 3.3)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">csi-driver 3.1.0 → 3.2.0</span><span class="lz-d">bản 3.2.0 cần cụm ≥ 1.36 nên chỉ nâng được sau bước 2 — giữa hai bước 3.1.0 nằm ngoài khoảng hỗ trợ</span></div>
</div>
<p><strong>Kế hoạch 3 — hậu quả gỡ CRD.</strong> Dữ liệu của "thế giới" nằm trong <code>the-gioi.yaml</code> — số tự đặt, không đo từ cụm thật:</p>
<div class="out">Gỡ CRD labbookings.labflow.example.com (thế giới giả định: the-gioi.yaml):
  sẽ xoá 15 đối tượng ở 2 namespace; 2 đối tượng có finalizer
  operator đang chạy ⇒ nó xử lý finalizer rồi các đối tượng biến mất
  thứ tự an toàn: đếm → sao lưu → xoá từng đối tượng → gỡ operator → gỡ CRD (GO-OPERATOR.md)
  nếu gỡ operator TRƯỚC khi xoá hết đối tượng: 2 đối tượng sẽ kẹt Terminating</div>
<p>Mô phỏng này giữ hai quy tắc đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator">11.2</a>: gỡ CRD xoá mọi đối tượng của nó, và đối tượng có finalizer chỉ biến mất khi có controller gỡ finalizer đó. Nó BỎ QUA etcd thật, thời gian xoá và cơ chế thu dọn của apiserver.</p>

<h3>6. Mã khởi đầu 3 — kubectl thật sinh ServiceAccount + ClusterRoleBinding, và một giới hạn đáng biết</h3>
<p>Tác vụ B của mục 9 là kiểu đề thi "viết bằng lệnh imperative". Chương trình dưới chạy <code>kubectl</code> client thật ở chế độ <code>--dry-run=client</code> (không cần cụm), ghi kết quả vào <code>de-thi/nop-b-dung.yaml</code> rồi dùng js-yaml đọc lại. Nó cũng thử <code>kubectl create clusterrole</code> để cho bạn thấy một giới hạn: lệnh này cần tra danh mục tài nguyên của cụm nên KHÔNG chạy được khi không có cụm (đó là lý do ClusterRole trong hồ sơ được viết tay):</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/03-kubectl-sinh.mjs</code></pre>
<div class="out">Client Version: v1.34.1
đọc lại: v1 ServiceAccount/labflow-operator
đọc lại: rbac.authorization.k8s.io/v1 ClusterRoleBinding/labflow-operator-view

--- nop-b-dung.yaml (kubectl sinh) ---
apiVersion: v1
kind: ServiceAccount
metadata:
  name: labflow-operator
  namespace: labflow-system
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: labflow-operator-view
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: view
subjects:
- kind: ServiceAccount
  name: labflow-operator
  namespace: labflow-system

--- kubectl create clusterrole … --dry-run=client khi KHÔNG có cụm: exit 1 ---
The connection to the server localhost:8080 was refused - did you specify the right host or port?</div>
<p>Đo trên máy soạn (macOS arm64, kubectl v1.34.1 — máy bạn sẽ khác). Trên cụm kind của bạn, <code>kubectl create clusterrole … --dry-run=client -o yaml</code> chạy bình thường vì có máy chủ để hỏi. Mẹo cho phòng thi: gõ lệnh imperative với <code>--dry-run=client -o yaml</code> để sinh khung, rồi sửa khung — nhanh hơn viết YAML từ đầu.</p>

<h3>7. Trên cụm của bạn: bốn bằng chứng C1–C4, rồi dọn dẹp (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Từ đây là phần LOẠI 2: lệnh bạn gõ trên cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>, không có output trong bài. Bài không in bảng <code>kubectl get</code> giả; thay vào đó mỗi khối có "cần thấy" bằng lời và "Đạt khi". Cụm cần Kubernetes từ 1.30 trở lên (ValidatingAdmissionPolicy ổn định từ đó). Webhook <code>quet-anh</code> của hồ sơ KHÔNG được áp lên kind vì dịch vụ <code>image-scan</code> không tồn tại — áp nó chính là tự làm bài C4 ở quy mô cả cụm.</p>
<pre><code class="language-bash">cd chay/cka-11-4-lab
# nền: namespace + giới hạn mặc định
kubectl apply -f ho-so/tot/admission/ns.yaml
kubectl apply -f ho-so/tot/admission/limitrange.yaml

# C1 — CRD và schema
kubectl apply -f ho-so/tot/crd/labflow-crd.yaml
kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s
kubectl apply -f drill/labbooking-thu.yaml
kubectl api-resources --api-group=labflow.example.com</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>wait</code> in một dòng báo điều kiện đã đạt; khi áp <code>drill/labbooking-thu.yaml</code>, đối tượng <code>thu-tot</code> được tạo còn <code>thu-sai</code> bị TỪ CHỐI với thông báo nêu trường <code>spec.room</code> (giá trị không nằm trong danh sách cho phép) và <code>spec.hours</code> (lớn hơn mức tối đa) — lỗi đến từ schema trong CRD. <code>api-resources</code> liệt kê <code>labbookings</code> (tên ngắn <code>lbk</code>) thuộc nhóm <code>labflow.example.com</code>. <strong>Đạt khi:</strong> có đúng một LabBooking được tạo và một bị từ chối, và bạn chỉ ra được dòng nào trong CRD sinh lỗi.</p></div>
<pre><code class="language-bash"># C2 — policy admission: Deny ở namespace có nhãn, chỉ Warn ở nơi khác
kubectl apply -f ho-so/tot/admission/vap-pod-chuan.yaml
kubectl get validatingadmissionpolicy,validatingadmissionpolicybinding
# đợi vài giây cho apiserver kích hoạt policy, rồi thử:
kubectl run bad  -n lab     --image=nginx:latest
kubectl run ok   -n staging --image=nginx:latest
kubectl run good -n lab     --image=nginx:1.27</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get</code> liệt kê một policy và hai binding. <code>bad</code> trong <code>lab</code> bị từ chối: thông báo lỗi chứa tên policy, tên binding Deny và câu thông báo bạn đã viết trong policy. <code>ok</code> trong <code>staging</code> VẪN được tạo nhưng kubectl in thêm dòng cảnh báo (<code>Warning</code>) cùng nội dung — đó là binding <code>Warn</code>/<code>Audit</code>. <code>good</code> trong <code>lab</code> được tạo: ảnh có tag cụ thể, và LimitRange điền memory mặc định nên policy không bắt lỗi thiếu limits. <strong>Đạt khi:</strong> ba lệnh cho ba kết quả khác nhau đúng như trên, và bạn giải thích được vì sao <code>good</code> không cần tự khai <code>resources.limits.memory</code>.</p></div>
<pre><code class="language-bash"># C3 — operator có quyền vừa đủ
kubectl apply -f ho-so/tot/crd/operator-rbac.yaml
SA=system:serviceaccount:labflow-system:labflow-operator
kubectl auth can-i update labbookings.labflow.example.com --subresource=status --as=$SA
kubectl auth can-i delete nodes --as=$SA
kubectl auth can-i create clusterroles --as=$SA</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba lệnh <code>can-i</code> in lần lượt <code>yes</code>, <code>no</code>, <code>no</code>. <strong>Đạt khi:</strong> bạn chỉ ra đúng rule trong <code>operator-rbac.yaml</code> cho câu <code>yes</code>, và giải thích vì sao <code>labbookings/status</code> phải là một dòng riêng chứ không nằm trong <code>labbookings</code>.</p></div>
<pre><code class="language-bash"># C4 — diễn tập webhook chết (an toàn: chỉ chặn ConfigMap trong namespace admission-lab)
kubectl apply -f drill/ns-thu.yaml
kubectl apply -f drill/webhook-chet.yaml
kubectl create configmap thu -n admission-lab --from-literal=a=1
date +%s ; kubectl delete -f drill/webhook-chet.yaml ; kubectl create configmap thu -n admission-lab --from-literal=a=1 ; date +%s</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>create configmap</code> đầu tiên THẤT BẠI với thông báo gọi webhook không được (dịch vụ không tồn tại); sau khi xoá cấu hình webhook, lệnh tạo lại thành công. Hai số <code>date +%s</code> cho biết bạn mất bao nhiêu giây từ lúc gõ lệnh cứu tới lúc cụm bình thường. <strong>Đạt khi:</strong> bạn ghi lại số giây đó vào README và đối chiếu từng bước với <code>RUNBOOK-WEBHOOK-CHET.md</code> — runbook có lệnh nào bạn không dùng tới, hoặc thiếu lệnh nào bạn phải tự nghĩ ra?</p></div>
<pre><code class="language-bash"># dọn dẹp — theo đúng GO-OPERATOR.md: đối tượng trước, operator sau, CRD cuối
kubectl delete ns admission-lab
kubectl delete pod ok -n staging
kubectl delete pod good -n lab
kubectl delete labbookings --all -n lab
kubectl delete -f ho-so/tot/crd/operator-rbac.yaml
kubectl delete -f ho-so/tot/crd/labflow-crd.yaml
kubectl delete -f ho-so/tot/admission/vap-pod-chuan.yaml
kubectl delete -f ho-so/tot/admission/limitrange.yaml
kubectl delete -f ho-so/tot/admission/ns.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi lệnh in một dòng <code>deleted</code>; sau cùng <code>kubectl get ns</code> không còn <code>lab</code>, <code>staging</code>, <code>policy</code>, <code>labflow-system</code>, <code>admission-lab</code>. Nếu <code>kubectl delete labbookings</code> báo không có tài nguyên nào, đối tượng đã bị xoá khi bạn xoá namespace — ghi nhận điều đó trong README. <strong>Đạt khi:</strong> không còn đối tượng nào của hồ sơ trên cụm.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — áp webhook thật lên kind "để thử" rồi khoá cả cụm.</strong> <code>webhook-quet-anh.yaml</code> có <code>failurePolicy: Fail</code> và trỏ tới dịch vụ <code>image-scan</code> chưa bao giờ được dựng: áp nó lên cụm là mọi Pod mới ở namespace không bị loại trừ không tạo được (chính điều bài 11.3 cảnh báo). Chỉ diễn tập với <code>drill/webhook-chet.yaml</code> — nó chỉ chạm ConfigMap trong namespace có nhãn <code>admission-lab=on</code>. Nếu lỡ áp: chạy ngay bước 2 của runbook.</p></div>

<h3>8. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p>Cho bài tập đọc lỗi (mục 4) và tác vụ A (mục 9). Mở bậc 1 trước; chỉ mở bậc kế tiếp khi đã thử thật 10 phút.</p>
<ol><li><strong>Bậc 1 — hướng nghĩ.</strong> Mỗi phép nhìn một CẶP tệp. Với mỗi dòng ✗, hỏi: "cái tên này còn được viết ở tệp nào khác, và hai chỗ có khớp không?". Gom các phép theo tiền tố: A (sổ add-on), C và O (CRD + quyền), M và X (admission), R (runbook).</li><li><strong>Bậc 2 — thu hẹp.</strong> Nhóm A: hai phép cùng nhắc <code>cert-manager</code> chỉ có MỘT nguyên nhân gốc. Nhóm O: một lỗi nằm ở quyền thừa, một ở quyền thiếu, một ở tên namespace. Nhóm M: nhìn <code>policyName</code>, <code>namespaceSelector</code> và danh sách <code>values</code> của <code>NotIn</code>. Với tác vụ A: webhook tự khoá khi namespace của dịch vụ đằng sau nó cũng bị chính nó chặn — đọc <code>clientConfig.service.namespace</code>.</li><li><strong>Bậc 3 — gần lời giải.</strong> M3: danh sách <code>values</code> thiếu đúng tên namespace ghi ở <code>clientConfig.service.namespace</code>. X1: có tệp bị mất, không phải tệp sai. R1: một dòng lệnh trong runbook bị xoá. Với tác vụ A: thêm khối <code>namespaceSelector</code> với <code>NotIn</code> trên nhãn <code>kubernetes.io/metadata.name</code> chứa ba tên, và hạ <code>timeoutSeconds</code> xuống 5; KHÔNG đổi <code>failurePolicy</code>.</li></ol>
<h3>9. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Đây là bài luyện do bài này tự đặt theo phong cách phòng thi: đề ngắn, bấm giờ, làm bằng lệnh/tệp rồi kiểm. Kỳ thi CKA thật là thực hành trên dòng lệnh, 2 giờ; đề cương (đọc ngày 08/12/2026) có nhắc CRD, operator và admission trong các mảng của nó — hãy đối chiếu bản PDF mới nhất ở github.com/cncf/curriculum vì đề cương đổi theo từng bản Kubernetes. Dù thế nào, quản trị viên cụm gặp chúng hằng tuần, nên bài vẫn luyện.</p>
<div class="callout ok"><p><strong>Tác vụ A — Webhook không được tự khoá (12 phút).</strong> Cho tệp <code>de-thi/webhook-ban-dau.yaml</code> (một <code>ValidatingWebhookConfiguration</code> chặn Pod ở MỌI namespace, <code>timeoutSeconds: 30</code>, dịch vụ ở namespace <code>policy</code>). Sửa thành <code>de-thi/nop-a.yaml</code> sao cho: (1) vẫn <code>failurePolicy: Fail</code> — đề cấm đổi sang <code>Ignore</code>; (2) <code>timeoutSeconds</code> không quá 5; (3) không chặn <code>kube-system</code>, <code>policy</code>, <code>labflow-system</code>; (4) vẫn chặn Pod ở namespace thường như <code>lab</code>. Kiểm bằng <code>kubectl apply --dry-run=server -f de-thi/nop-a.yaml</code> trên cụm kind (không lưu gì), và KHÔNG áp thật vì dịch vụ <code>label-check</code> không tồn tại.</p></div>
<div class="callout ok"><p><strong>Tác vụ B — Tài khoản cho operator bằng lệnh imperative (8 phút).</strong> Chỉ bằng lệnh <code>kubectl create …</code> (không viết YAML tay): tạo ServiceAccount <code>labflow-operator</code> trong namespace <code>labflow-system</code> và một ClusterRoleBinding tên <code>labflow-operator-view</code> gắn ClusterRole có sẵn <code>view</code> cho ServiceAccount đó. Ghi YAML sinh ra (<code>--dry-run=client -o yaml</code>) vào <code>de-thi/nop-b.yaml</code>. Trên cụm kind: <code>kubectl auth can-i list pods -A --as=system:serviceaccount:labflow-system:labflow-operator</code> phải cho <code>yes</code> còn <code>delete pods</code> phải cho <code>no</code>. Lời giải ở cuối bài.</p></div>
<h3>10. Rubric chấm bài lab (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>01 trên hồ sơ tốt in 0 phép ✗</td><td>1</td><td>bạn chạy được và chép output vào README</td></tr>
<tr><td>Đọc lỗi mục 4</td><td>3</td><td>ghi đủ tệp + trường + cách sửa cho ≥ 13/15 lỗi; 15/15 được trọn điểm; có chỉ ra cặp A3/A4 chung nguyên nhân</td></tr>
<tr><td>Giải thích 02-ke-hoach</td><td>2</td><td>nói đúng vì sao cni nâng trước, csi-driver nâng sau, và vì sao gỡ operator trước khi xoá đối tượng làm kẹt Terminating</td></tr>
<tr><td>Tác vụ A</td><td>1.5</td><td>04-cham-de.mjs in ĐẠT cho nop-a.yaml của bạn</td></tr>
<tr><td>Tác vụ B</td><td>1.5</td><td>04-cham-de.mjs in ĐẠT cho nop-b.yaml của bạn</td></tr>
<tr><td>Bốn bằng chứng C1–C4 (mục 7)</td><td>1</td><td>mỗi bằng chứng có lệnh đã gõ và mô tả điều thấy; dọn sạch cụm</td></tr>
</tbody></table>
<h3>11. Kiểm tĩnh bắt được gì, không bắt được gì — và một chuyện có thật</h3>
<p>Bộ kiểm 15 phép bắt tốt các lỗi KHÔNG NHẤT QUÁN giữa tệp (tên gõ sai, thiếu tệp, selector phủ quá rộng, phiên bản không ghim). Nó không bắt được những thứ chỉ lộ khi chạy thật:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bắt được (đọc tệp là đủ)</span><span class="lz-v">binding trỏ nhầm, policy không binding, version không ghim, CRD hai phiên bản lưu, webhook không loại trừ namespace của chính nó</span></div>
  <div class="lz-layer"><span class="lz-k">Không bắt được — cần cụm</span><span class="lz-v">dịch vụ webhook có sống không; biểu thức CEL có biên dịch được không (apiserver kiểm lúc áp); chứng chỉ TLS của webhook còn hạn không</span></div>
  <div class="lz-layer"><span class="lz-k">Không bắt được — cần thời gian</span><span class="lz-v">add-on khởi động đủ nhanh không; operator có kịp gỡ finalizer trước khi bạn gỡ nó không</span></div>
  <div class="lz-layer"><span class="lz-k">Không bắt được — cần người</span><span class="lz-v">chính sách có làm đội khác bực mình không (đó là lý do có pha Warn trước Deny)</span></div>
</div>
<p>Có một chuyện thật rất gần: ngày 18/08/2026, ảnh backend của cuongthai.com được dựng bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc). Build xanh, đẩy xanh, tráo xanh — rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Bài học ghi lại: "build xanh không có nghĩa là ảnh chạy được", nên thêm một chốt kiểm TRƯỚC khi đẩy. Bộ kiểm tĩnh ở bài này ở đúng vị trí đó: nó là chốt thứ nhất, bốn phép đo trên cụm là chốt thứ hai, và không cái nào thay được cái kia. Trong thế giới Kubernetes, sự cố "Pi-Day" của Reddit (14/03/2023, nâng cụm 1.23 → 1.24 làm nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình Calico chọn nhầm) nằm cùng họ: mỗi phần tự nó hợp lệ, hỏng ở chỗ nối giữa cấu hình add-on và phiên bản cụm; bạn có thể đọc nhiều chuyện tương tự ở danh mục k8s.af.</p>
<h3>12. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com không có CRD, operator hay admission: nó là Cloudflare → nginx → Docker Compose trên một VPS, deploy bằng script chạy tay. Phần TƯƠNG ĐƯƠNG nằm ở chỗ khác. Script deploy cùng smoke-test và chốt kiểm trước khi đẩy (thêm sau sự cố 18/08/2026) chính là một "admission thủ công": một cổng đứng giữa "build xong" và "production" mà bạn canh bằng tay. Danh sách ảnh trong tệp Compose là "sổ add-on" của bạn — thử mở nó ra và tìm xem có dòng nào <code>:latest</code> hay thiếu tag không (đúng phép A2). Cái cổng này đủ khi chỉ MỘT người deploy; sự cố 03/07/2026 và 06/07/2026 (hai quy trình deploy đua nhau) cho thấy khi nhiều "người" cùng đẩy vào một chỗ thì cổng phải được ép bằng máy chứ không bằng trí nhớ.</p>
<p><strong>Khi nào mới đáng dùng cơ chế của chương 11:</strong> khi nhiều đội (hoặc nhiều nhà thầu) tạo workload trên CÙNG một cụm và bạn cần ép tiêu chuẩn mà không dựa vào trí nhớ từng người; khi khách hàng bắt tự host; khi có phần mềm bên thứ ba dạng operator mà đội phải vận hành. Dưới ngưỡng đó, một VPS + Compose + script + review pull request là đủ — và rẻ hơn rất nhiều so với việc nuôi một cụm kèm hồ sơ này.</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ trong Git, review như mã.</strong> Cấu hình kubeadm, sổ add-on, CRD, chính sách admission nằm cùng một kho; mọi thay đổi đi qua pull request (yêu cầu gộp mã) và bộ kiểm chạy trong CI — đúng vị trí của <code>01-kiem-cheo.mjs</code>.</li><li><strong>Change request trước khi động vào control plane và webhook.</strong> Thêm một webhook <code>Fail</code> hay nâng một add-on hệ thống cần phiếu thay đổi có người duyệt, cửa sổ giờ thấp điểm và kế hoạch lùi (rollback).</li><li><strong>Chính sách đi qua ba pha:</strong> <code>Warn</code> + <code>Audit</code> vài tuần để đếm vi phạm, thông báo cho các đội, rồi mới <code>Deny</code> theo namespace có nhãn; namespace hệ thống luôn bị loại trừ.</li><li><strong>Runbook được diễn tập, không chỉ được viết.</strong> Webhook chết, operator hỏng, namespace kẹt Terminating — mỗi runbook có bước lệnh cụ thể, người được phép chạy (nhóm có ClusterRole như <code>admission-admin</code>) và được diễn tập định kỳ trên cụm thử, bấm giờ.</li><li><strong>Quyền cluster-admin chỉ vài người</strong>, có lối vào khẩn cấp được ghi lại; operator và pipeline dùng ServiceAccount với quyền vừa đủ (đúng tinh thần O1–O3).</li><li><strong>Cụm tự host và cụm managed (EKS/GKE/AKS).</strong> Với cụm managed, nhà cung cấp lo control plane, nhưng add-on, CRD, chính sách admission và lịch nâng cấp của chúng vẫn là việc của đội bạn — bộ hồ sơ này áp dụng nguyên vẹn. Với cụm tự host ở khách hàng (ngân hàng, viễn thông — nói định tính), thêm cả phần nâng cấp control plane và chứng chỉ.</li></ul>
<p><strong>Intern DevOps ở dự án outsourcing (như FPT Software), tuần đầu:</strong> bạn hiếm khi được động vào cụm thật. Việc bạn thực sự được giao thường là: đọc hồ sơ cấu hình, sửa tệp trong một nhánh, chạy bộ kiểm của đội, mở pull request, và có mặt khi anh/chị trong nhóm diễn tập runbook. Biết đọc một thông báo lỗi kiểu "binding trỏ ServiceAccount không tồn tại" và đối chiếu hai tệp là kỹ năng được thấy ngay.</p>
<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Webhook admission chết thì chuyện gì xảy ra với cụm?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> tuỳ <code>failurePolicy</code>. <code>Fail</code>: apiserver từ chối các yêu cầu khớp rule của webhook (ví dụ không tạo được Pod). <code>Ignore</code>: yêu cầu cứ đi qua. Cứu bằng cách xoá hoặc sửa cấu hình webhook (<code>ValidatingWebhookConfiguration</code>) bằng kubectl, rồi dựng lại webhook khi dịch vụ sống.</li><li><em>Đào sâu:</em> "Vì sao không đặt <code>Ignore</code> hết cho an toàn?" — vì khi webhook sập, chính sách bị bỏ qua âm thầm; chọn theo rủi ro. "Làm sao để webhook không tự khoá?" — loại trừ <code>kube-system</code> và namespace của chính nó, timeout ngắn.</li><li><em>Lỗi hay gặp:</em> trả lời "khởi động lại kube-apiserver", hoặc "xoá Pod của webhook" — Pod đó có thể không tạo lại được vì chính webhook chặn.</li></ul>
<p><strong>Câu 2 (fresher → 1 năm) — "Gỡ một CRD thì dữ liệu ra sao, và gỡ theo thứ tự nào?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> gỡ CRD xoá mọi đối tượng thuộc nó. Thứ tự an toàn: đếm đối tượng, sao lưu manifest, xoá từng đối tượng, gỡ operator, cuối cùng gỡ CRD.</li><li><em>Đào sâu:</em> "Namespace kẹt <code>Terminating</code> do đâu?" — đối tượng còn finalizer mà controller xử lý finalizer đó đã biến mất; phương án cuối là gỡ finalizer thủ công và phải hiểu mình đang bỏ qua bước dọn dẹp nào.</li><li><em>Lỗi hay gặp:</em> "xoá CRD cho nhanh dọn" mà không đếm đối tượng.</li></ul>
<p><strong>Câu 3 (1–2 năm) — "Nâng cụm 1.35 lên 1.36 thì các add-on xử lý ra sao?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> đọc bảng tương thích của từng add-on với phiên bản đích. CoreDNS và kube-proxy do <code>kubeadm upgrade</code> lo. Add-on đã hỗ trợ phiên bản đích thì giữ nguyên; add-on có bản mới chạy được trên cả hai phiên bản thì nâng trước cụm; add-on cần cụm mới thì nâng sau. Thử toàn bộ trên cụm staging trước.</li><li><em>Đào sâu:</em> "Nếu không bản add-on nào chạy được trên phiên bản đích?" — hoãn nâng cụm hoặc thay add-on; kubeadm chỉ nâng từng bản minor một nên không nhảy cóc để né.</li><li><em>Lỗi hay gặp:</em> nâng cụm trước rồi mới xem add-on.</li></ul>
<p><strong>Câu 4 (3+ năm) — "Đưa một chính sách admission mới vào cụm 20 đội mà không làm vỡ ai?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> bắt đầu bằng <code>Warn</code>+<code>Audit</code> để đo số vi phạm, thông báo và hỗ trợ các đội sửa, rồi bật <code>Deny</code> theo namespace có nhãn, từng đợt; luôn loại trừ namespace hệ thống; chạy cùng bộ kiểm trong CI trên manifest của các đội; rollback bằng cách đổi hoặc xoá binding.</li><li><em>Đào sâu:</em> "ValidatingAdmissionPolicy hay webhook?" — chính sách CEL khi chỉ cần kiểm dữ liệu trong chính yêu cầu (không có dịch vụ nào để chết); webhook khi phải gọi hệ thống ngoài hoặc cần mutate phức tạp, và khi đó phải tính failurePolicy, timeout, chứng chỉ. "Đo gì để biết sẵn sàng Deny?" — số cảnh báo/audit về gần không.</li><li><em>Lỗi hay gặp:</em> bật <code>Deny</code> toàn cụm ngay ngày đầu, không loại trừ <code>kube-system</code>.</li></ul>
<h3>15. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép thứ 16 vào <code>kiem-lib.mjs</code> theo luật đội bạn tự đặt (ví dụ: mọi ClusterRoleBinding của hồ sơ phải có tên bắt đầu bằng <code>labflow-</code> hoặc <code>admission-</code>), rồi thêm một sửa đổi tương ứng vào <code>00-sinh-hong.mjs</code> để chứng minh phép mới thật sự bắt được lỗi.</li><li>Sửa <code>02-ke-hoach.mjs</code> để in thêm số phút "cửa sổ rủi ro" nếu bạn nhập thời gian dự kiến giữa hai bước, và đề xuất cách rút ngắn nó.</li><li>Viết một ValidatingAdmissionPolicy thứ hai (ví dụ mọi Deployment phải có nhãn <code>owner</code>) với binding <code>Warn</code> trước, kiểm bằng 01 và bằng một lệnh trên kind.</li></ul>

<h3>🛠 Mốc dự án 11 — hồ sơ mở rộng của cụm LabFlow: add-on ghim bản, CRD + operator vừa quyền, một chính sách admission an toàn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–10). Mốc 10 chứng minh bạn <em>gỡ lỗi được cụm</em>; mốc 11 chứng minh bạn <em>mở rộng được cụm mà không làm nó dễ vỡ</em>: mọi thứ cài thêm nằm trong Git, qua bộ kiểm, có kế hoạch nâng và gỡ, có runbook đã diễn tập. Để bộ chấm dùng chung, mọi đề tài giữ namespace <code>lab</code>, <code>labflow-system</code> và tên policy như trong <code>tot/</code>; đề tài của bạn quyết định <em>phần giải thích</em> trong README (bảng cuối mục).</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc11/</code> trong Git gồm: <code>ho-so/</code> (hồ sơ của CỤM CỦA BẠN — chép <code>tot/</code> rồi sửa cho khớp cụm thật), <code>kind/</code> (các tệp bạn đã áp lên cụm kind), <code>ho-so-moc11.yaml</code>, <code>docs/kiem-cheo.txt</code> (output 01 trên hồ sơ của bạn, 0 phép ✗), <code>docs/ke-hoach.txt</code> (output 02), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc11.txt</code> và <code>README.md</code>.</li><li><code>01-kiem-cheo.mjs</code> in 0 phép ✗ TRƯỚC khi bạn áp lên cụm (bạn có thể thêm phép của riêng mình, miễn README giải thích). Chạy các chương trình từ <code>labflow-cluster/moc11</code> sau khi liên kết tệp của bài một lần: <code>ln -s &lt;đường dẫn&gt;/chay chay</code> (thêm <code>chay</code> vào <code>.gitignore</code>), rồi gõ <code>node chay/cka-11-4-lab/…</code>; không có liên kết thì chúng dừng với lỗi <code>ENOENT</code>.</li><li><code>addons.yaml</code> phản ánh cụm CỦA BẠN: <code>cluster.kubernetes</code> lấy từ <code>kubectl version</code>, liệt kê các add-on bạn đã cài ở chương 2–6, mỗi add-on ghim phiên bản. Khoảng tương thích phải lấy từ trang chính thức của từng add-on (ghi link và ngày đọc trong README); chưa đọc được thì ghi "chưa kiểm" thay vì đoán — một con số tương thích bịa còn nguy hiểm hơn không có con số.</li><li>Một chính sách admission của RIÊNG bạn (khác luật tag <code>:latest</code> của mẫu), chạy theo ba pha: binding <code>Warn</code>+<code>Audit</code> trước, binding <code>Deny</code> có <code>namespaceSelector</code> sau; qua cả 15 phép.</li><li>Hai runbook cập nhật cho đúng hồ sơ của bạn; bài C4 ghi số giây từ lệnh cứu tới lúc bình thường.</li><li>Bốn bằng chứng C1–C4 đo trên cụm của bạn, mỗi cái ghi LỆNH đã gõ.</li><li>Hai tác vụ kiểu CKA của mục 9 qua <code>04-cham-de.mjs</code>.</li><li><code>node 05-cham-moc11.mjs ho-so-moc11.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — nếu một mục không làm được, ghi lý do trong README thay vì điền cho đẹp. README liệt kê lệnh cho từng trường, một đoạn "điều gì ngoài kế hoạch đã xảy ra" và trường <code>deTai</code> kèm một dòng theo bảng dưới. Repo có tag <code>moc-11</code> (chốt đúng thứ đã chấm — nhớ sự cố 23/09/2026: script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub).</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Cài một add-on THẬT lên kind bằng Helm ghim <code>--version</code>, cập nhật <code>addons.yaml</code> theo đúng số bạn đọc được từ trang của chính add-on, và chạy lại 01 + 02.</li><li>Viết phép kiểm thứ 16 (mục 15) và chứng minh nó bắt được một lỗi cố ý.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Add-on tối thiểu nhóm cần (ví dụ metrics-server và một ingress controller) và vì sao nhóm năm người chưa cần tự viết operator; chính sách admission của bạn chỉ nên ở pha Warn cho tới khi cả nhóm quen</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Một phép kiểm riêng (ví dụ: mọi webhook <code>Fail</code> phải có <code>timeoutSeconds</code> ≤ 3) và quy trình change request để chuyển binding từ Warn sang Deny</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Hai namespace enforce với binding riêng; ghi vì sao đội nhận Deny trước, đội kia ở Warn thêm hai tuần, và cách bạn đo số vi phạm của từng đội</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Đổi CRD thành mô tả một phiên dùng GPU (thêm trường số GPU có giới hạn) và cập nhật phép C1/O2; thêm policy cấm ảnh không ghim tag cho namespace GPU</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: thứ quan trọng nhất đề tài của bạn cài thêm vào cụm là gì, ai được phép sửa nó, và bạn đo cái gì để chứng minh sửa nhầm thì cứu được trong bao lâu</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-cheo.mjs</code> trên hồ sơ của bạn in 0 phép ✗ trước khi áp lên cụm.</li><li>C1–C4 đều có lệnh và kết quả; phần dọn dẹp đã chạy; số giây của C4 nằm trong README.</li><li><code>05-cham-moc11.mjs</code> in <code>Điểm: 10/10</code>, README ghi lệnh cho từng trường; repo có tag <code>moc-11</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-11</code></li><li>tệp <code>docs/kiem-cheo.txt</code> và dòng cuối của <code>docs/cham-moc11.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ nộp MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn trong mẫu là đường dẫn của kho bài — ở repo của bạn đổi thành <code>ho-so</code>, <code>de-thi/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ nộp MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-11-4-lab/ho-so/tot    # thư mục hồ sơ mở rộng của BẠN (ở repo bạn: ho-so/tot)
cum:                                      # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl apply -f crd/labflow-crd.yaml ; kubectl wait --for=condition=Established crd/labbookings.labflow.example.com --timeout=60s ; kubectl apply -f crd/labbooking-sai.yaml", ketQua: true }
  - { ma: C2, lenh: "kubectl apply -f admission/ns.yaml -f admission/limitrange.yaml -f admission/vap-pod-chuan.yaml ; kubectl run bad -n lab --image=nginx:latest ; kubectl run ok -n staging --image=nginx:latest", ketQua: true }
  - { ma: C3, lenh: "kubectl auth can-i update labbookings.labflow.example.com --subresource=status --as=system:serviceaccount:labflow-system:labflow-operator", ketQua: true }
  - { ma: C4, lenh: "kubectl apply -f webhook-chet.yaml ; kubectl create configmap thu -n admission-lab ; kubectl delete -f webhook-chet.yaml", ketQua: true }
deThi:
  A: chay/cka-11-4-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-11-4-lab/de-thi/nop-b-dung.yaml</code></pre>
<p>Bộ chấm MÔ PHỎNG (tự soạn) chạy trên hồ sơ nộp mẫu và trên một hồ sơ cố ý sai (dùng <code>hong/</code>, C3 ghi kết quả chưa đạt, tác vụ A dùng bài nộp sai). Nó chỉ kiểm bạn đã GHI lệnh và kết quả — không chạy được lệnh trên cụm của bạn:</p>
<pre><code class="language-bash">node chay/cka-11-4-lab/05-cham-moc11.mjs chay/cka-11-4-lab/ho-so-moc11-mau.yaml
node chay/cka-11-4-lab/05-cham-moc11.mjs chay/cka-11-4-lab/ho-so-moc11-thieu.yaml</code></pre>
<div class="out">Chấm ho-so-moc11-mau.yaml — đề tài: c
  ✓ hồ sơ mở rộng: 0 phép ✗ (+4)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✓ C3 có lệnh và kết quả (+1)
  ✓ C4 có lệnh và kết quả (+1)
  ✓ tác vụ A đạt (+1)
  ✓ tác vụ B đạt (+1)
Điểm: 10/10</div>
<div class="out">Chấm ho-so-moc11-thieu.yaml — đề tài: c
  ✗ hồ sơ mở rộng: 15 phép ✗ (+0/4)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✗ C3 có lệnh và kết quả (ketQua ≠ true) (+0/1)
  ✓ C4 có lệnh và kết quả (+1)
  ✗ tác vụ A đạt (+0/1)
  ✓ tác vụ B đạt (+1)
Điểm: 4/10</div>
<p>Dán link repo (và tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Bài tập đọc lỗi (mục 4):</strong> đáp án là 15 dòng của <code>00-sinh-hong.mjs</code> ở mục 4; với mỗi dòng, cách sửa là hoàn nguyên đúng sửa đổi đó — so với <code>tot/</code> bằng <code>diff -r ho-so/tot ho-so/hong</code> trên máy bạn. Hai cặp chung nguyên nhân: A3 làm A4 báo thêm; M2 vừa thiếu selector vừa thành phủ cả kube-system.</p>
<p><strong>Tác vụ A:</strong> bài nộp đúng giữ nguyên <code>failurePolicy: Fail</code>, hạ timeout và thêm <code>namespaceSelector</code> loại trừ ba namespace (đây là phần liên quan của <code>de-thi/nop-a-dung.yaml</code>):</p>
<pre><code class="language-yaml">    failurePolicy: Fail
    timeoutSeconds: 5
    # …
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "policy", "labflow-system"]</code></pre>
<p>Kiểm trên kind không lưu gì: <code>kubectl apply --dry-run=server -f de-thi/nop-a.yaml</code>. Vì sao bài nộp sai ở <code>nop-a-sai.yaml</code> trượt: đổi sang <code>Ignore</code> là vi phạm đề, và thiếu <code>labflow-system</code> thì khi webhook chết, operator ở namespace đó cũng không tạo lại được Pod.</p>
<p><strong>Tác vụ B</strong> bằng lệnh imperative (đã chạy thật ở mục 6 với <code>--dry-run=client</code>; thêm <code>kubectl create namespace labflow-system</code> trước nếu namespace chưa có):</p>
<pre><code class="language-bash">kubectl create serviceaccount labflow-operator -n labflow-system
kubectl create clusterrolebinding labflow-operator-view --clusterrole=view --serviceaccount=labflow-system:labflow-operator
kubectl auth can-i list pods -A --as=system:serviceaccount:labflow-system:labflow-operator
kubectl auth can-i delete pods -A --as=system:serviceaccount:labflow-system:labflow-operator</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai lệnh đầu in dòng <code>created</code>; hai lệnh <code>can-i</code> in <code>yes</code> rồi <code>no</code> (ClusterRole <code>view</code> cho đọc nhưng không cho xoá). <strong>Đạt khi:</strong> đúng hai kết quả đó trên cụm kind của bạn.</p></div>
<p>Bộ chấm (đọc tệp, không chạy lệnh) trên bốn bài nộp — hai sai, hai đúng:</p>
<div class="out">Tác vụ A — nop-a-sai.yaml: CHƯA ĐẠT
  ✗ giữ failurePolicy: Fail (đề cấm đổi sang Ignore)
  ✓ timeoutSeconds ≤ 5
  ✓ không chặn kube-system
  ✓ không chặn namespace dịch vụ (policy)
  ✗ không chặn labflow-system
  ✓ vẫn chặn namespace thường (lab)
Tác vụ A — nop-a-dung.yaml: ĐẠT
  ✓ giữ failurePolicy: Fail (đề cấm đổi sang Ignore)
  ✓ timeoutSeconds ≤ 5
  ✓ không chặn kube-system
  ✓ không chặn namespace dịch vụ (policy)
  ✓ không chặn labflow-system
  ✓ vẫn chặn namespace thường (lab)
Tác vụ B — nop-b-sai.yaml: CHƯA ĐẠT
  ✗ ServiceAccount labflow-operator ở namespace labflow-system
  ✗ ClusterRoleBinding gắn ClusterRole view (không phải cluster-admin)
  ✗ subject là ServiceAccount đó (đúng tên và namespace)
Tác vụ B — nop-b-dung.yaml: ĐẠT
  ✓ ServiceAccount labflow-operator ở namespace labflow-system
  ✓ ClusterRoleBinding gắn ClusterRole view (không phải cluster-admin)
  ✓ subject là ServiceAccount đó (đúng tên và namespace)</div>
<p><strong>Mốc 11:</strong> thứ tự làm gợi ý — (1) chép <code>tot/</code> thành <code>ho-so/</code>, (2) sửa <code>addons.yaml</code> theo cụm của bạn và chạy 01 cho tới 0 ✗, (3) chạy 02 và đọc kế hoạch nâng của CỤM BẠN, (4) viết policy riêng ở pha Warn, (5) làm C1–C4 trên kind, (6) viết README và chạy 05.</p>

<h3>16. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li><strong>Ngay sau:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-5-quiz">11.5 — Kiểm tra chương 11</a> (8 câu tình huống), rồi chương 12 về kỳ thi và phỏng vấn (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-1-de-cuong">12.1 — Đề cương CKA</a>).</li><li><strong>Đã học, dùng lại ở đây:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">nâng cấp bằng kubeadm (3.2)</a> cho thứ tự control plane → node trong kế hoạch nâng; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">RBAC phía quản trị (5.4)</a> cho O1–O3; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-6-lab">lab chương 10</a> cho kiểu sổ tay gỡ lỗi mà runbook ở đây nối tiếp.</li><li><strong>Sẽ học kỹ ở:</strong> <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 — Vận hành</a> (nâng một bản minor và lịch nâng cấp, dùng lại chính kế hoạch ở mục 5); khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (dựng máy và cụm bằng Terraform/Ansible, đang soạn); khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (CKS, bảo mật cụm sâu hơn, đang soạn); khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (diễn tập sự cố, đang soạn).</li><li><strong>Đã có trên web:</strong> <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Vòng lặp gỡ lỗi</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">Postmortem nhỏ</a> cho cách ghi lại sự cố sau khi cứu xong; <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-5-script-trao-hoan-chinh">Script tráo hoàn chỉnh</a> để so với "admission thủ công" của cuongthai.com; <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kiến trúc cụm trong một hình</a> để nhớ lại bản đồ control plane.</li><li><strong>Lộ trình:</strong> <a href="/roadmap/devops">DevOps</a> và <a href="/roadmap/kubernetes">Kubernetes</a>.</li></ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>node chay/cka-11-4-lab/01-kiem-cheo.mjs chay/cka-11-4-lab/ho-so/tot</code> và <code>… ho-so/hong</code>; ghi lại 3 phép ✗ mà bạn thấy khó hiểu nhất.</li><li>Chép <code>ho-so/tot</code> thành <code>ho-so/cua-toi</code>, tự thêm MỘT lỗi bằng tay (ví dụ đổi <code>failurePolicy</code> hay xoá một namespace trong danh sách loại trừ), chạy 01 và xem phép nào bắt.</li><li>Chạy <code>02-ke-hoach.mjs</code> trên <code>ho-so/cua-toi</code>; đổi <code>upgradeTo</code> thành <code>1.37</code> trong <code>addons.yaml</code> của bản chép và đoán trước điều gì sẽ đổi trong kế hoạch nâng, rồi chạy kiểm chứng. (Bước này chỉ để tập đọc bảng tương thích: dòng in ra &quot;1.35 → 1.37&quot; không phải quy trình thật, vì kubeadm chỉ nâng từng bản minor một nên phải đi qua 1.36.)</li><li>Làm tác vụ B của mục 9 bằng lệnh imperative, bấm giờ; ghi thời gian vào README.</li></ol><p><strong>Đạt khi:</strong> bạn có output của 01 trên cả hai hồ sơ, giải thích đúng phép nào bắt lỗi bạn thêm, và dự đoán về kế hoạch nâng khớp kết quả chạy (hoặc bạn viết được vì sao không khớp).</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hồ sơ mở rộng (extension dossier)</span><span class="v">thư mục Git gom mọi thứ cài thêm vào cụm: add-on, CRD, quyền operator, chính sách admission, runbook</span></div>
  <div class="kv"><span class="k">Kiểm chéo (cross-check)</span><span class="v">kiểm tra đối chiếu nhiều tệp với nhau để bắt lỗi nằm ở chỗ nối, không phải ở từng tệp</span></div>
  <div class="kv"><span class="k">Admission (cổng kiểm soát yêu cầu)</span><span class="v">bước apiserver kiểm và có thể sửa một yêu cầu trước khi lưu vào etcd</span></div>
  <div class="kv"><span class="k">failurePolicy (chính sách khi webhook lỗi)</span><span class="v"><code>Fail</code>: từ chối yêu cầu khi gọi webhook không được; <code>Ignore</code>: cho qua</span></div>
  <div class="kv"><span class="k">Binding (liên kết áp chính sách)</span><span class="v">đối tượng nối một policy với phạm vi áp dụng và hành động (<code>Deny</code>, <code>Warn</code>, <code>Audit</code>)</span></div>
  <div class="kv"><span class="k">Finalizer (cờ chặn xoá)</span><span class="v">chuỗi trong <code>metadata.finalizers</code> giữ đối tượng ở trạng thái đang xoá cho tới khi controller dọn xong</span></div>
  <div class="kv"><span class="k">Subresource (tài nguyên con)</span><span class="v">phần riêng như <code>/status</code> của một tài nguyên; có dòng quyền RBAC riêng</span></div>
  <div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">tài liệu từng bước lệnh để xử lý một sự cố đã biết, được diễn tập định kỳ</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Lỗi của hồ sơ mở rộng nằm ở CHỖ NỐI giữa các tệp, nên cần bộ kiểm chéo chạy trong CI chứ không chỉ kiểm cú pháp.</li><li>Kiểm tĩnh là chốt thứ nhất; bốn phép đo trên cụm là chốt thứ hai — không cái nào thay được cái kia.</li><li>Thứ tự có thật: áp theo tầng phụ thuộc, nâng add-on trước hay sau cụm tuỳ bảng tương thích, và gỡ theo "đếm → sao lưu → xoá đối tượng → gỡ operator → gỡ CRD".</li><li>Webhook <code>Fail</code> luôn phải loại trừ <code>kube-system</code>, namespace của chính nó và timeout ngắn; chính sách mới đi qua Warn trước Deny.</li><li>Runbook có giá trị khi đã diễn tập bấm giờ; số tương thích add-on phải lấy từ trang chính thức, không đoán.</li><li>Với một VPS + Compose như cuongthai.com, script deploy + chốt kiểm đã là "admission thủ công"; cơ chế chương 11 đáng dùng khi nhiều đội dùng chung một cụm.</li></ul>
<p>📌 <strong>Nguồn học</strong> (các trang chính thức):</p>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy (kubernetes.io)</span><span class="lc-sub">Đọc để biết policy, binding, validationActions và CEL hoạt động ra sao.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Dynamic Admission Control — webhook (kubernetes.io)</span><span class="lc-sub">failurePolicy, timeoutSeconds, namespaceSelector và sideEffects của webhook.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Versions of CustomResourceDefinitions (kubernetes.io)</span><span class="lc-sub">Vì sao đúng một phiên bản storage và cách nâng phiên bản CRD.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy (kubernetes.io)</span><span class="lc-sub">Luật lệch phiên bản giữa các thành phần khi lập kế hoạch nâng.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thật do các công ty kể lại, trong đó có chuyện nâng cụm làm hỏng cấu hình add-on.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (CKA)</span><span class="lc-sub">Đề cương CKA chính thức — đối chiếu bản PDF mới nhất.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.5 — Chapter 11 quiz (8 questions)|||11.5 — Kiểm tra Chương 11 (8 câu)",
      slug: "cka-11-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 11: bản vá Kustomize gõ sai target, CRD trong crds/ của Helm, thứ tự nâng add-on, xoá CRD, namespace kẹt Terminating, hai pha admission, webhook tự chặn mình và chính sách khớp UPDATE.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.5 · Quiz</span>
<h2>Check what stuck: eight questions on add-ons, CRDs and admission</h2>
<p class="lead">Eight scenario questions that follow chapter 11 in order: add-ons with Kustomize and Helm and the upgrade rhythm (11.1, questions 1 to 3), CRDs, operators and finalizers (11.2, questions 4 and 5), and admission control (11.3, questions 6 to 8). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 5 (a namespace stuck in Terminating, and the order in which to untangle it) and question 7 (a webhook that blocks the very pod that would revive it). The questions need no cluster; only the read-only commands and the practice at the bottom do (the cluster of lesson 0.1 and the dossier of lab 11.4).</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what an add-on owner is responsible for, and why a patch with a mistyped target is dangerous: Kustomize exits with 0 and says nothing.</li>
<li>I know that Helm installs a CRD placed in crds/ once and never upgrades or deletes it, and that I need my own step for it.</li>
<li>I can check that a new add-on version supports both the current cluster version and the target before I upgrade it first.</li>
<li>I can say what deleting a CRD does to every object of that kind, and give the safe order: inventory, delete the CRs while the operator lives, remove the operator, then the CRD.</li>
<li>I can follow the chain operator removed, CR Terminating, CRD Terminating, namespace Terminating, and fix it from the bottom up.</li>
<li>I can tell the mutating phase from the validating phase, explain failurePolicy Fail versus Ignore, and name two traps of a policy (a self-blocking webhook, an UPDATE rule that blocks the repair).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "no error means done".</strong> Four of the eight questions hide the same mistake: a command that returned quietly and was believed. Kustomize exits with 0 on a patch that matched nothing (question 1). helm upgrade ends cleanly while the CRD stays old (question 2). A CRD delete succeeds and takes forty objects with it (question 4). A policy applies cleanly and then blocks the repair (question 8). The habit of the whole chapter: after every change, read the result (render the YAML, check the field, list the objects) instead of trusting the silence of the command.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Add-ons</span><span class="lz-d">Who owns what, Kustomize patches that fail silently, Helm CRDs in crds/, and upgrading add-ons so that they cover the current and the target cluster version.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">CRD and operator</span><span class="lz-d">A CRD adds a kind to the API, an operator is its controller; deleting the CRD deletes every object; finalizers keep a namespace in Terminating.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Admission</span><span class="lz-d">Mutating before validating, webhooks with failurePolicy and timeouts, and ValidatingAdmissionPolicy written in CEL with a binding.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">The lab</span><span class="lz-d">One dossier for the LabFlow cluster (pinned add-ons, a CRD with a right-sized operator, one safe policy), checked across files and then tried on your cluster.</span></div>
</div>
<h3>With cuongthai.com: a gate at the door, not a check afterwards</h3>
<p>cuongthai.com has no API server that receives objects from many people, so it has no admission step; its gate sits in the deploy script. The smoke-test added after 02/07/2026 calls the core GET routes after a deploy and treats a 404 as a failed deploy, and after the 18/08/2026 incident (a wrong Dockerfile gave a green build, a green push and a green swap, then the API answered 502 for about seven minutes) a check was added before the push. Admission is the same idea moved to the door of the cluster: it runs before an object is written, for every person and every tool, not only for the one script. The comparison also shows the danger of chapter 11: a gate that is down must either stop everything (failurePolicy: Fail) or let everything through (Ignore), and a gate that can block its own repair (questions 7 and 8) is worse than no gate. For one VPS, one Compose file and one script, a check in the script is enough. A cluster shared by several teams, or a customer who hosts its own cluster, is the day you would change your mind; write three lines in your own words about that day.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>Intern level: "Helm upgrade finished but the new controller does not know a field. Why?" (question 2) Helm installs crds/ only once, so the CRD is old; apply the new CRD as a separate step. Follow-up: why not delete the CRD and reinstall? Because that deletes every object of that kind. Typical wrong answer: add --force.</li>
<li>Junior level: "A namespace has been Terminating for a day. What do you do?" (question 5) Find what is left, bring its controller back so it removes its finalizer, patch only the stuck object as a last resort, and touch the namespace last. Typical wrong answer: force the namespace through /finalize.</li>
<li>Mid level: "In which order do mutating and validating admission run, and why does it matter?" (question 6) Mutating first, validating sees the final object, so a rule such as "every container has limits" belongs in a validating policy. Follow-up: what happens when a webhook changes the object? Built-in mutating plugins run again.</li>
<li>Senior level: "Your validating webhook is down and no pod can be created. What now, and how do you prevent it?" (question 7) Patch or delete the webhook configuration, then add a namespaceSelector that excludes its own namespace and kube-system, run 2 replicas on different nodes and keep timeoutSeconds short. Typical wrong answer: restart the apiserver.</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Keep add-on versions pinned in Git with an inventory of the supported Kubernetes range of each add-on, and read it before every cluster upgrade step.</li>
<li>Treat CRD upgrade and CRD removal as their own change requests with an inventory and a backup first, never as a side effect of a Helm command.</li>
<li>Roll an admission policy out in stages (Warn and Audit, then Deny on a small namespace, then wider), always exclude kube-system and the webhook namespace, and keep a written way in for an emergency.</li>
</ul>
<h3>Read-only inventory on your own cluster</h3>
<p>These four commands change nothing. They list what chapter 11 taught you to look for. They need the cluster of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p>
<pre><code class="language-bash">kubectl get crd
kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations
kubectl get validatingadmissionpolicies,validatingadmissionpolicybindings
helm list -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> every command ends without an error. A line saying that no resources were found is a valid answer on a cluster where nothing of that kind is installed. For each line that does appear, you can say who installed it and what you would have to remove first if you had to remove it. <strong>Done when:</strong> you have written, for one CRD or one webhook of your cluster, the safe order of removal.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation (11.1, 11.2 or 11.3) and re-run the example program of that lesson.</li>
<li>Run the four read-only commands above on your cluster and, for each line returned, write who owns it.</li>
<li>Write the three lines about cuongthai.com described above.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 5 and 7 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Add-on</span><span class="v">A component installed on top of a bare kubeadm cluster, such as a CNI or metrics-server; from the day you install it, you own it.</span></div>
<div class="kv"><span class="k">Overlay</span><span class="v">A Kustomize directory that points at a base and states only what differs.</span></div>
<div class="kv"><span class="k">crds/ directory</span><span class="v">The place in a Helm chart whose CRDs are installed once and never upgraded or deleted by Helm.</span></div>
<div class="kv"><span class="k">CRD and operator</span><span class="v">A CRD adds a new kind to the API; an operator is the controller that acts on objects of that kind.</span></div>
<div class="kv"><span class="k">Finalizer</span><span class="v">A marker in metadata.finalizers that means a clean-up is unfinished, so the object is not removed until the list is empty.</span></div>
<div class="kv"><span class="k">failurePolicy</span><span class="v">What the apiserver does when a webhook call fails: Fail rejects the request, Ignore lets it pass.</span></div>
<div class="kv"><span class="k">Binding</span><span class="v">The object that switches a ValidatingAdmissionPolicy on, with its actions (Deny, Warn, Audit) and its scope.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A command that returns quietly proves nothing: render the result and read the field you meant to change.</li>
<li>Helm does not upgrade or delete CRDs in crds/, so upgrading the CRD is a separate step in your procedure.</li>
<li>An add-on upgraded before the cluster must support both the current version and the target version.</li>
<li>Deleting a CRD deletes every object of that kind in every namespace; inventory first, CRs next with the operator alive, CRD last.</li>
<li>A namespace stuck in Terminating is untangled from the bottom up: find the leftover, return its controller, patch only the stuck object, touch the namespace last.</li>
<li>Mutating runs before validating; a webhook with failurePolicy Fail must never be able to block its own pod, and a policy that matches UPDATE can block the repair.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">The official page behind question 8: policy, binding, validation actions and CEL expressions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes documentation</span><span class="lc-sub">The starting page for the admission, CRD and finalizer pages behind questions 4 to 7.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 11.2 CRDs and operators</span><span class="lc-sub">Deleting a CRD, finalizers and the Terminating chain, behind questions 4 and 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 11.3 Admission control</span><span class="lc-sub">Two phases, failurePolicy and policies in CEL, behind questions 6 to 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về add-on, CRD và admission</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 11: add-on với Kustomize và Helm cùng nhịp nâng cấp (11.1, câu 1 đến 3), CRD, operator và finalizer (11.2, câu 4 và 5), và kiểm soát admission (11.3, câu 6 đến 8). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 5 (namespace kẹt Terminating và thứ tự gỡ rối) và câu 7 (webhook chặn đúng pod sẽ làm nó sống lại). Tám câu hỏi không cần cụm nào; chỉ các lệnh chỉ-đọc và phần thực hành ở cuối cần (cụm của bài 0.1 và hồ sơ của lab 11.4).</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được chủ của một add-on chịu trách nhiệm những gì, và vì sao bản vá gõ sai target là nguy hiểm: Kustomize thoát với mã 0 và không nói gì.</li>
<li>Tôi biết Helm cài CRD đặt trong crds/ một lần và không bao giờ nâng hay xoá nó, nên tôi phải có bước riêng cho nó.</li>
<li>Tôi kiểm được bản add-on mới hỗ trợ cả bản cụm hiện tại lẫn bản đích trước khi nâng nó trước.</li>
<li>Tôi nói được xoá một CRD làm gì với mọi đối tượng loại đó, và thứ tự an toàn: kiểm kê, xoá CR khi operator còn sống, gỡ operator, rồi CRD.</li>
<li>Tôi lần theo được chuỗi operator bị gỡ, CR Terminating, CRD Terminating, namespace Terminating, và sửa từ dưới lên.</li>
<li>Tôi phân biệt được pha sửa với pha kiểm, giải thích được failurePolicy Fail và Ignore, và gọi tên hai cái bẫy của một chính sách (webhook tự chặn mình, luật khớp UPDATE chặn luôn việc sửa lỗi).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "không có lỗi nghĩa là xong".</strong> Bốn trong tám câu giấu cùng một sai lầm: một lệnh trả về lặng lẽ và bị tin. Kustomize thoát mã 0 với bản vá không khớp gì (câu 1). helm upgrade kết thúc sạch trong khi CRD vẫn cũ (câu 2). Xoá CRD thành công và cuốn theo bốn mươi đối tượng (câu 4). Một chính sách áp sạch rồi chặn luôn việc sửa lỗi (câu 8). Thói quen của cả chương: sau mỗi thay đổi, đọc kết quả (render YAML, kiểm trường, liệt kê đối tượng) thay vì tin sự im lặng của lệnh.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">11.1</span><span class="lz-t">Add-on</span><span class="lz-d">Ai lo cái nào, bản vá Kustomize hỏng trong im lặng, CRD của Helm nằm trong crds/, và nâng add-on sao cho phủ cả bản cụm hiện tại lẫn bản đích.</span></div>
<div class="lz-step"><span class="lz-k">11.2</span><span class="lz-t">CRD và operator</span><span class="lz-d">CRD thêm một loại vào API, operator là bộ điều khiển của nó; xoá CRD là xoá mọi đối tượng; finalizer giữ namespace ở Terminating.</span></div>
<div class="lz-step"><span class="lz-k">11.3</span><span class="lz-t">Admission</span><span class="lz-d">Sửa trước kiểm sau, webhook với failurePolicy và thời gian chờ, và ValidatingAdmissionPolicy viết bằng CEL cùng một binding.</span></div>
<div class="lz-step"><span class="lz-k">11.4</span><span class="lz-t">Lab</span><span class="lz-d">Một hồ sơ cho cụm LabFlow (add-on ghim bản, một CRD cùng operator vừa quyền, một chính sách an toàn), kiểm chéo giữa các tệp rồi thử trên cụm của bạn.</span></div>
</div>
<h3>Với cuongthai.com: một chốt ở cửa, không phải một phép kiểm sau đó</h3>
<p>cuongthai.com không có API server nhận đối tượng từ nhiều người nên không có bước admission; chốt của nó nằm trong script deploy. Smoke-test thêm sau 02/07/2026 gọi các route GET cốt lõi sau khi deploy và coi 404 là deploy hỏng, và sau sự cố 18/08/2026 (dựng nhầm Dockerfile cho build xanh, đẩy xanh, tráo xanh, rồi API trả 502 khoảng bảy phút) một chốt kiểm được thêm trước khi đẩy. Admission là cùng ý tưởng dời ra cửa của cụm: nó chạy trước khi một đối tượng được ghi, với mọi người và mọi công cụ, không chỉ với một script. Phép so sánh cũng cho thấy nguy hiểm của chương 11: một chốt đang chết buộc phải chọn dừng mọi thứ (failurePolicy: Fail) hoặc cho qua mọi thứ (Ignore), và một chốt có thể chặn chính việc sửa nó (câu 7 và 8) còn tệ hơn không có chốt. Với một VPS, một tệp Compose và một script, một phép kiểm trong script là đủ. Cụm dùng chung của nhiều đội, hoặc một khách hàng tự host cụm, là ngày bạn sẽ đổi ý; hãy viết ba dòng bằng lời của bạn về ngày đó.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>Cấp intern: "Helm upgrade xong nhưng controller mới không biết một trường. Vì sao?" (câu 2) Helm chỉ cài crds/ một lần nên CRD vẫn cũ; áp CRD mới như một bước riêng. Câu đào sâu: sao không xoá CRD rồi cài lại? Vì như vậy xoá mọi đối tượng loại đó. Lỗi trả lời hay gặp: thêm --force.</li>
<li>Cấp 1–2 năm: "Một namespace kẹt Terminating cả ngày. Bạn làm gì?" (câu 5) Tìm cái còn lại, đưa bộ điều khiển của nó về để nó gỡ finalizer, chỉ patch đối tượng kẹt khi là phương án cuối, và đụng tới namespace sau cùng. Lỗi trả lời hay gặp: ép namespace đi qua /finalize.</li>
<li>Cấp giữa: "Admission sửa và kiểm chạy theo thứ tự nào, và vì sao điều đó quan trọng?" (câu 6) Sửa trước, pha kiểm thấy đối tượng cuối, nên luật như "mọi container có limits" thuộc về chính sách validating. Câu đào sâu: khi webhook đổi đối tượng thì sao? Các plugin sửa có sẵn chạy lại.</li>
<li>Cấp 3+ năm: "Validating webhook của bạn chết và không tạo được pod nào. Làm gì, và phòng ra sao?" (câu 7) Patch hoặc xoá cấu hình webhook, rồi thêm namespaceSelector loại namespace của chính nó và kube-system, chạy 2 bản sao ở các node khác nhau và đặt timeoutSeconds ngắn. Lỗi trả lời hay gặp: khởi động lại apiserver.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Giữ phiên bản add-on được ghim trong Git cùng một sổ kiểm kê khoảng Kubernetes mà mỗi add-on hỗ trợ, và đọc sổ trước mỗi bước nâng cụm.</li>
<li>Coi việc nâng CRD và gỡ CRD là change request riêng, có kiểm kê và sao lưu trước, không bao giờ là tác dụng phụ của một lệnh Helm.</li>
<li>Đưa chính sách admission vào theo nấc (Warn và Audit, rồi Deny ở một namespace nhỏ, rồi rộng hơn), luôn loại kube-system và namespace của webhook, và giữ một lối vào khẩn cấp được ghi lại bằng văn bản.</li>
</ul>
<h3>Kiểm kê chỉ-đọc trên cụm của bạn</h3>
<p>Bốn lệnh này không đổi gì. Chúng liệt kê những thứ chương 11 dạy bạn đi tìm. Chúng cần cụm của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p>
<pre><code class="language-bash">kubectl get crd
kubectl get validatingwebhookconfigurations,mutatingwebhookconfigurations
kubectl get validatingadmissionpolicies,validatingadmissionpolicybindings
helm list -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mọi lệnh kết thúc không lỗi. Một dòng báo không tìm thấy tài nguyên là câu trả lời hợp lệ trên cụm chưa cài thứ nào thuộc loại đó. Với mỗi dòng xuất hiện, bạn nói được ai đã cài nó và nếu phải gỡ thì phải gỡ gì trước. <strong>Đạt khi:</strong> bạn đã viết, cho một CRD hoặc một webhook trên cụm của mình, thứ tự gỡ an toàn.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích (11.1, 11.2 hoặc 11.3) và chạy lại chương trình ví dụ của bài đó.</li>
<li>Chạy bốn lệnh chỉ-đọc ở trên trên cụm của bạn và, với mỗi dòng trả về, ghi ai là chủ của nó.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 5 và 7 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Add-on (thành phần cài thêm)</span><span class="v">Thành phần cài lên trên cụm kubeadm trần, như CNI hay metrics-server; từ ngày bạn cài, bạn là chủ của nó.</span></div>
<div class="kv"><span class="k">Overlay (lớp phủ)</span><span class="v">Thư mục Kustomize trỏ vào một base và chỉ khai điều khác biệt.</span></div>
<div class="kv"><span class="k">Thư mục crds/ (chỗ để CRD trong chart Helm)</span><span class="v">Nơi CRD được Helm cài một lần và không bao giờ nâng hay xoá.</span></div>
<div class="kv"><span class="k">CRD và operator (định nghĩa loại mới và bộ điều khiển của nó)</span><span class="v">CRD thêm một loại mới vào API; operator là bộ điều khiển xử lý các đối tượng loại đó.</span></div>
<div class="kv"><span class="k">Finalizer (dấu chờ dọn dẹp)</span><span class="v">Dấu trong metadata.finalizers báo việc dọn chưa xong, nên đối tượng chưa bị xoá hẳn cho tới khi danh sách rỗng.</span></div>
<div class="kv"><span class="k">failurePolicy (chính sách khi gọi webhook lỗi)</span><span class="v">Việc apiserver làm khi cuộc gọi webhook thất bại: Fail từ chối yêu cầu, Ignore cho qua.</span></div>
<div class="kv"><span class="k">Binding (liên kết bật chính sách)</span><span class="v">Đối tượng bật một ValidatingAdmissionPolicy, kèm hành động (Deny, Warn, Audit) và phạm vi.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Một lệnh trả về lặng lẽ chẳng chứng minh gì: render kết quả và đọc đúng trường bạn định đổi.</li>
<li>Helm không nâng hay xoá CRD trong crds/, nên nâng CRD là một bước riêng trong quy trình của bạn.</li>
<li>Add-on nâng trước cụm phải hỗ trợ cả bản hiện tại lẫn bản đích.</li>
<li>Xoá CRD là xoá mọi đối tượng loại đó ở mọi namespace; kiểm kê trước, CR kế tiếp khi operator còn sống, CRD sau cùng.</li>
<li>Namespace kẹt Terminating được gỡ từ dưới lên: tìm cái còn lại, đưa bộ điều khiển về, chỉ patch đối tượng kẹt, đụng tới namespace sau cùng.</li>
<li>Sửa chạy trước kiểm; webhook có failurePolicy Fail không bao giờ được phép chặn pod của chính nó, và chính sách khớp UPDATE có thể chặn việc sửa lỗi.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">Trang chính thức đằng sau câu 8: policy, binding, hành động kiểm và biểu thức CEL.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes</span><span class="lc-sub">Trang xuất phát để tìm các trang admission, CRD và finalizer đứng sau câu 4 đến 7.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-2-crd-operator" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 11.2 CRD và operator</span><span class="lc-sub">Xoá CRD, finalizer và chuỗi Terminating, đứng sau câu 4 và 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 11.3 Kiểm soát admission</span><span class="lc-sub">Hai pha, failurePolicy và chính sách CEL, đứng sau câu 6 đến 8.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your Kustomize overlay for metrics-server should set 2 replicas. You run kubectl kustomize overlays/prod: exit code 0, nothing on stderr, but the Deployment in the output has no replicas field. In the overlay the patch target reads name: metrics-servr. What is the right reading and the next step?|||Overlay Kustomize của metrics-server phải đặt 2 replica. Bạn chạy kubectl kustomize overlays/prod: mã thoát 0, stderr trống, nhưng Deployment trong output không có trường replicas. Trong overlay, target của bản vá ghi name: metrics-servr. Cách đọc và bước tiếp theo đúng là gì?",
            "options": [
              "The overlay is valid and the output is complete; kubectl apply adds the replicas field later and Kustomize reports every problem through its exit code, so no action is needed|||Overlay hợp lệ và output đã đầy đủ; kubectl apply sẽ thêm trường replicas sau và Kustomize báo mọi vấn đề qua mã thoát, nên không cần làm gì",
              "The patch matched nothing and was dropped silently, so exit 0 proves nothing: fix the target name, render again and check the replicas field, in CI too|||Bản vá không khớp gì và bị bỏ qua âm thầm, nên mã thoát 0 chẳng chứng minh gì: sửa tên target, render lại, kiểm trường replicas, cả trong CI",
              "Kustomize would have stopped with an error if the target did not exist, so the typo must be in the base, the overlay can stay as it is and the replicas field should be searched for there|||Kustomize sẽ dừng với lỗi nếu target không tồn tại, nên lỗi gõ chắc nằm ở base, overlay cứ giữ nguyên và trường replicas phải được tìm ở đó",
              "Switch the add-on to Helm, because Kustomize patches cannot set replicas and silently ignore that field by design, while Helm values can always set it|||Chuyển add-on sang Helm, vì bản vá Kustomize không đặt được replicas và âm thầm bỏ qua trường đó theo thiết kế, còn values của Helm thì luôn đặt được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Lesson 11.1 measured this on kubectl v1.34.1 (Kustomize v5.7.1): a patch whose target name matches no object is ignored, the exit code stays 0 and stderr stays empty, so the cluster would run 1 replica while you believe it runs 2. The only defence is to read the rendered output (or test it in CI). A is the tempting one: it treats \"no error\" as \"done\", but apply cannot add what the render never contained. C assumes a loud failure that the measurement did not show. D is false: a JSON6902 patch on /spec/replicas is exactly the example of the lesson.|||VI: B đúng. Bài 11.1 đã đo trên kubectl v1.34.1 (Kustomize v5.7.1): bản vá có tên target không khớp đối tượng nào thì bị bỏ qua, mã thoát vẫn 0 và stderr vẫn trống, nên cụm chạy 1 replica trong khi bạn tưởng 2. Cách phòng duy nhất là đọc output đã render (hoặc kiểm trong CI). A hấp dẫn nhất: coi \"không lỗi\" là \"xong\", nhưng apply không thêm được thứ mà bản render chưa từng có. C giả định một lỗi ồn ào mà phép đo không thấy. D sai: bản vá JSON6902 trên /spec/replicas chính là ví dụ của bài."
          },
          {
            "question": "The chart of an operator keeps its CRD in the crds/ directory. Chart v2 adds a field to the CRD and the new controller needs it. helm upgrade ends without error, yet the new controller logs that the field is unknown to the API. What happened and what is the safe fix?|||Chart của một operator đặt CRD trong thư mục crds/. Chart v2 thêm một trường vào CRD và controller mới cần trường đó. helm upgrade kết thúc không lỗi, nhưng controller mới ghi log rằng trường đó API không biết. Chuyện gì đã xảy ra và cách sửa an toàn là gì?",
            "options": [
              "Helm updates crds/ only when you add --force, so rerun helm upgrade --force and the CRD will be replaced in place together with the other changed files|||Helm chỉ cập nhật crds/ khi bạn thêm --force, nên chạy lại helm upgrade --force là CRD được thay tại chỗ cùng các tệp đã đổi",
              "Delete the CRD and run helm install again for a clean state; Helm recreates every custom resource from the release history and the operator picks them up again|||Xoá CRD rồi chạy helm install lại cho sạch; Helm tạo lại mọi custom resource từ lịch sử release và operator nhận lại chúng",
              "The new controller image is damaged; run helm rollback, keep the old version and wait for a patch release before trying the upgrade again|||Ảnh controller mới bị hỏng; chạy helm rollback, giữ bản cũ và chờ bản vá rồi mới thử nâng lại",
              "Helm installs crds/ only once and never upgrades it, so the API still has the old CRD: apply the new CRD as a separate step, then upgrade|||Helm chỉ cài crds/ một lần và không bao giờ nâng nó, nên API vẫn giữ CRD cũ: tự áp CRD mới như một bước riêng, rồi mới nâng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The official Helm best-practices page (read in lesson 11.1) says there is no support for upgrading or deleting CRDs with Helm; this describes CRDs placed in crds/. They are installed once and skipped afterwards, so the controller is new and the API is old. The upgrade of the CRD becomes its own step in your procedure. B is the tempting one and the dangerous one: deleting a CRD deletes every object of that kind in every namespace (lesson 11.2) and Helm will not recreate them. A invents a meaning for --force. C blames the image when the evidence (unknown field) points at the API schema.|||VI: D đúng. Trang best practices chính thức của Helm (đã đọc ở bài 11.1) ghi rằng Helm không hỗ trợ nâng hay xoá CRD; câu đó nói về CRD đặt trong crds/. Chúng được cài một lần rồi bị bỏ qua, nên controller thì mới còn API thì cũ. Việc nâng CRD trở thành một bước riêng trong quy trình của bạn. B hấp dẫn nhất và cũng nguy hiểm nhất: xoá CRD là xoá mọi đối tượng loại đó ở mọi namespace (bài 11.2) và Helm không tạo lại chúng. A bịa ra một ý nghĩa cho --force. C đổ lỗi cho ảnh trong khi bằng chứng (trường lạ) chỉ về schema của API."
          },
          {
            "question": "Numbers invented for this exercise: the cluster is 1.35 and you plan to go to 1.36. The CNI add-on runs 1.9.0, which supports Kubernetes 1.33–1.35. Release 2.1.0 supports 1.34–1.37 and release 2.2.0 supports 1.36–1.38. Which plan is right?|||Số tự đặt cho bài tập: cụm đang 1.35 và bạn định lên 1.36. Add-on CNI đang chạy 1.9.0, hỗ trợ Kubernetes 1.33–1.35. Bản 2.1.0 hỗ trợ 1.34–1.37 và bản 2.2.0 hỗ trợ 1.36–1.38. Kế hoạch nào đúng?",
            "options": [
              "Upgrade the add-on to 2.1.0 first and test it, then the cluster to 1.36: 2.1.0 covers both the current and the target version|||Nâng add-on lên 2.1.0 trước và thử, rồi nâng cụm lên 1.36: bản 2.1.0 phủ cả bản hiện tại lẫn bản đích",
              "Upgrade the add-on to 2.2.0 first because it is the newest and it covers the target 1.36; starting at 1.36 does no harm on a 1.35 cluster|||Nâng add-on lên 2.2.0 trước vì nó mới nhất và phủ bản đích 1.36; khoảng hỗ trợ bắt đầu từ 1.36 không hại gì trên cụm 1.35",
              "Upgrade the cluster to 1.36 first and the add-on afterwards; 1.9.0 stops at 1.35, but it keeps working while its pods stay Running|||Nâng cụm lên 1.36 trước, add-on sau; bản 1.9.0 dừng ở 1.35 nhưng vẫn chạy miễn là pod còn Running",
              "Leave the CNI alone: kubeadm upgrade apply upgrades every add-on of the cluster, the network plugin included, so no separate step is planned|||Để nguyên CNI: kubeadm upgrade apply nâng mọi add-on của cụm, kể cả plugin mạng, nên không cần bước riêng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The core rule of lesson 11.1: an add-on you upgrade before the cluster must support BOTH the current cluster version and the target (min at most 1.35 and max at least 1.36). 2.1.0 does (1.34 to 1.37). B fails the first half: 2.2.0 starts at 1.36, so it is outside its supported range on the 1.35 cluster you are running today. C leaves 1.9.0 outside its range as soon as the cluster reaches 1.36; Running pods do not prove the add-on is supported. D is false: kubeadm installs and upgrades CoreDNS and kube-proxy but does not install a CNI, so the CNI is on your list.|||VI: A đúng. Quy tắc cốt lõi của bài 11.1: add-on nâng TRƯỚC cụm phải hỗ trợ CẢ bản cụm hiện tại LẪN bản đích (min không quá 1.35 và max không dưới 1.36). Bản 2.1.0 thoả (1.34 đến 1.37). B trượt nửa đầu: 2.2.0 bắt đầu từ 1.36 nên nằm ngoài khoảng hỗ trợ trên cụm 1.35 bạn đang chạy hôm nay. C để 1.9.0 nằm ngoài khoảng ngay khi cụm lên 1.36; pod Running không chứng minh add-on còn được hỗ trợ. D sai: kubeadm cài và nâng CoreDNS và kube-proxy nhưng không cài CNI, nên CNI nằm trong danh sách của bạn."
          },
          {
            "question": "A tidy-minded colleague runs kubectl delete crd labbookings.labflow.example.com on the shared cluster \"to reinstall a clean copy\". There are 40 LabBooking objects in six namespaces and the operator is running. What happens, and what was the right order?|||Một đồng nghiệp thích gọn gàng chạy kubectl delete crd labbookings.labflow.example.com trên cụm dùng chung \"để cài lại bản sạch\". Có 40 đối tượng LabBooking ở sáu namespace và operator đang chạy. Chuyện gì xảy ra, và thứ tự đúng là gì?",
            "options": [
              "Only the schema goes away; the 40 objects stay in etcd, unreadable but intact, and come back when the same CRD is created again|||Chỉ schema biến mất; 40 đối tượng vẫn nằm trong etcd, không đọc được nhưng nguyên vẹn, và quay lại khi cùng CRD đó được tạo lại",
              "kubectl refuses while objects of that kind exist and asks for --force, so the command is harmless as typed and nothing is lost|||kubectl từ chối khi còn đối tượng loại đó và đòi --force, nên lệnh gõ như vậy là vô hại và không mất gì",
              "All 40 objects in every namespace are deleted; the right order is back up, delete the CRs, remove the operator, then the CRD|||Cả 40 đối tượng ở mọi namespace bị xoá; thứ tự đúng là sao lưu, xoá các CR, gỡ operator, rồi mới xoá CRD",
              "Only the objects in the current namespace are deleted; the other five namespaces keep theirs until the next restart of the operator|||Chỉ đối tượng ở namespace hiện tại bị xoá; năm namespace còn lại giữ nguyên cho tới khi operator khởi động lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The official documentation (quoted in lesson 11.2) says that deleting a CRD removes the REST endpoint and deletes every custom object stored under it, in every namespace; children with ownerReferences are collected after them. Because a CR that carries a finalizer waits for its operator to clean up, the operator must still be alive while you delete the CRs; otherwise you get the Terminating chain of question 5. A is the tempting one: it imagines the data surviving without its schema. B and D invent a safety net or a scope limit that does not exist.|||VI: C đúng. Tài liệu chính thức (đã trích ở bài 11.2) ghi rằng xoá CRD là gỡ endpoint REST và xoá mọi đối tượng tuỳ biến lưu trong nó, ở mọi namespace; đối tượng con có ownerReferences bị gom rác theo sau. Vì CR mang finalizer phải chờ operator dọn, operator phải còn sống lúc bạn xoá các CR; nếu không bạn rơi vào chuỗi Terminating của câu 5. A hấp dẫn nhất: tưởng dữ liệu còn sống khi mất schema. B và D bịa ra một lưới an toàn hoặc một giới hạn phạm vi không tồn tại."
          },
          {
            "question": "kubectl delete ns labflow-demo has been Terminating for a day. The operator Deployment was removed last week. kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml shows a deletionTimestamp and finalizers: [labflow.example.com/giai-phong-phong]; that operator used to release a room outside the cluster. What is the best order of action?|||kubectl delete ns labflow-demo đã kẹt Terminating một ngày. Deployment của operator đã bị gỡ tuần trước. kubectl get labbooking dat-phong-iot -n labflow-demo -o yaml cho thấy deletionTimestamp và finalizers: [labflow.example.com/giai-phong-phong]; operator đó từng giải phóng một phòng ngoài cụm. Thứ tự hành động tốt nhất là gì?",
            "options": [
              "Call the namespace /finalize endpoint to push it away at once; the garbage collector then cleans the objects that were inside it|||Gọi endpoint /finalize của namespace để đẩy nó đi; bộ gom rác sẽ dọn các đối tượng từng nằm bên trong",
              "Delete the CRD to unblock it; a CRD without an operator has nothing to wait for, so the objects vanish at once and the namespace follows|||Xoá CRD để gỡ kẹt; CRD không có operator thì chẳng chờ gì, nên các đối tượng biến mất ngay và namespace cũng đi theo",
              "Restart kube-apiserver on every control-plane node, one after another, so that the namespace controller reads the finalizers again|||Khởi động lại kube-apiserver trên mọi node control plane, lần lượt từng máy, để namespace controller đọc lại các finalizer từ đầu",
              "Bring back the same operator version so it frees the room; if impossible, patch the finalizers of that one CR and free the room by hand|||Đưa đúng bản operator trở lại để nó giải phóng phòng; nếu bất khả thi, patch finalizers của đúng CR đó rồi tự giải phóng phòng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right and follows the order of lesson 11.2: find the leftover, return its controller, remove the finalizer of the exact stuck object, and touch the namespace last. Patching the CR also skips the clean-up, which is why the room outside the cluster must then be freed by hand. A is the tempting one: forcing the namespace leaves the objects inside in etcd without a namespace that holds them, which is harder to clean, and the external room is still held. B does not help: the CRD carries its own finalizer and also waits for the last CR, so it becomes Terminating too. C changes nothing, because the controllers are healthy and simply waiting for a finalizer that nobody removes.|||VI: D đúng và theo đúng thứ tự của bài 11.2: tìm cái còn lại, đưa bộ điều khiển của nó về, gỡ finalizer của đúng đối tượng kẹt, và đụng tới namespace sau cùng. Patch CR cũng bỏ qua bước dọn, nên phòng ngoài cụm phải tự giải phóng bằng tay. A hấp dẫn nhất: ép namespace đi khiến các đối tượng bên trong vẫn nằm trong etcd mà không còn namespace chứa, khó dọn hơn, và phòng ngoài cụm vẫn bị giữ. B không giúp: CRD cũng mang finalizer riêng và chờ CR cuối cùng, nên nó cũng thành Terminating. C chẳng đổi gì, vì các bộ điều khiển vẫn khoẻ và chỉ đang chờ một finalizer mà không ai gỡ."
          },
          {
            "question": "Namespace lab has a LimitRange that defaults limits.memory to 256Mi. A ValidatingAdmissionPolicy (binding with Deny) says every container must have limits.memory. A mutating webhook with reinvocationPolicy: IfNeeded injects a log-agent sidecar without limits into pods labelled inject-log=true. A developer creates such a labelled pod whose only container has no limits. What happens?|||Namespace lab có LimitRange đặt mặc định limits.memory là 256Mi. Một ValidatingAdmissionPolicy (binding Deny) nói mọi container phải có limits.memory. Một mutating webhook với reinvocationPolicy: IfNeeded chèn sidecar log-agent không có limits vào pod mang nhãn inject-log=true. Một lập trình viên tạo pod có nhãn đó, container duy nhất không khai limits. Chuyện gì xảy ra?",
            "options": [
              "The pod is accepted: all mutating work runs first and fills both containers, then validating sees the final object and it passes|||Pod được chấp nhận: mọi việc sửa chạy trước và điền limits cho cả hai container, rồi pha kiểm thấy đối tượng cuối và nó đạt",
              "The pod is denied, because validation runs first on the object exactly as the developer sent it, and that object has no limits yet|||Pod bị từ chối, vì pha kiểm chạy trước trên đối tượng đúng như lập trình viên gửi, và đối tượng đó khi ấy chưa có limits",
              "The pod is denied, because the built-in plugins never run again after a webhook changed the object, so the sidecar reaches validation without limits|||Pod bị từ chối, vì các plugin có sẵn không bao giờ chạy lại sau khi webhook sửa đối tượng, nên sidecar tới pha kiểm mà không có limits",
              "The pod is accepted, but only because a policy with a Deny binding cannot see containers that a mutating webhook has added to the pod|||Pod được chấp nhận, nhưng chỉ vì chính sách có binding Deny không thấy được các container do một mutating webhook thêm vào pod"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Lesson 11.3: all mutating work happens before any validating work, the validators see the object after the last change, and built-in mutating plugins run again when a webhook modifies the object (the lesson's own simulation showed LimitRanger filling the injected container). C is the tempting one: it mixes up the webhook being called again (reinvocationPolicy) with the built-in plugins being run again; the second happens without that setting. B reverses the phases. D is false: the policy reads the final object, injected containers included, which is why a validating rule is the right place for \"every container has limits\".|||VI: A đúng. Bài 11.3: mọi việc sửa diễn ra trước mọi việc kiểm, bộ kiểm thấy đối tượng sau thay đổi cuối cùng, và plugin sửa có sẵn chạy lại khi webhook sửa đối tượng (mô phỏng của bài cho thấy LimitRanger điền limits cho container được chèn). C hấp dẫn nhất: lẫn việc webhook được gọi lại (reinvocationPolicy) với việc plugin có sẵn được chạy lại; điều thứ hai xảy ra mà không cần cài đặt đó. B đảo ngược hai pha. D sai: chính sách đọc đối tượng cuối, gồm cả container được chèn, nên luật kiểm là chỗ đúng cho \"mọi container có limits\"."
          },
          {
            "question": "A validating webhook \"quet-anh\" runs as a single-replica Deployment in namespace policy. Its configuration has failurePolicy: Fail, rules that match every Pod CREATE and no namespaceSelector. A node drain removes its only pod. Minutes later pods cannot be created in many namespaces, and the ReplicaSet in policy keeps failing to recreate the webhook pod. What is going on and how do you get out?|||Một validating webhook \"quet-anh\" chạy thành Deployment một bản sao trong namespace policy. Cấu hình của nó có failurePolicy: Fail, rules khớp mọi Pod CREATE và không có namespaceSelector. Một lần drain node gỡ pod duy nhất của nó. Vài phút sau không tạo được pod ở nhiều namespace, và ReplicaSet ở policy mãi không tạo lại được pod của webhook. Chuyện gì đang xảy ra và thoát ra thế nào?",
            "options": [
              "failurePolicy only applies to allowed:false answers, so the webhook is refusing on purpose; ask its owner to relax the rule it enforces and to redeploy the webhook|||failurePolicy chỉ áp cho câu trả lời allowed:false, nên webhook đang cố tình từ chối; nhờ chủ của nó nới luật nó đang thực thi",
              "Wait: the ReplicaSet retries and the pod will be admitted sooner or later, because a webhook that does not answer is skipped after its timeout expires|||Chờ: ReplicaSet thử lại và pod sớm muộn cũng được nhận, vì webhook không trả lời sẽ bị bỏ qua sau khi hết thời gian chờ",
              "The dead webhook with Fail blocks even its own new pod; patch or delete its configuration, then run 2 replicas and exclude its namespace|||Webhook chết với Fail chặn cả pod mới của chính nó; patch hoặc xoá cấu hình webhook, rồi chạy 2 bản sao và loại namespace của nó",
              "Restart kube-apiserver; on start it skips every webhook until its pods report Ready, so the cycle breaks by itself within a minute|||Khởi động lại kube-apiserver; lúc khởi động nó bỏ qua mọi webhook cho tới khi pod của chúng Ready, nên vòng lặp tự đứt"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right and is the trap of lesson 11.3 almost word for word: the webhook cannot revive itself because creating its pod needs its own answer. Skipping a silent webhook is what failurePolicy: Ignore does, not Fail (so B describes the other setting). Editing or deleting the ValidatingWebhookConfiguration works because its rules match Pods, not that kind. Prevention: exclude kube-system and the webhook namespace with a namespaceSelector, run at least 2 replicas on different nodes, keep timeoutSeconds short. A is the tempting one: an answer of allowed:false always denies, but failurePolicy exists precisely for the cases where no valid answer arrives. D invents behaviour that the documentation does not describe.|||VI: C đúng và gần như từng chữ là cái bẫy của bài 11.3: webhook không tự sống lại được vì tạo pod của nó cần chính câu trả lời của nó. Bỏ qua một webhook im lặng là việc của failurePolicy: Ignore chứ không phải Fail (nên B tả cài đặt ngược lại). Sửa hoặc xoá ValidatingWebhookConfiguration làm được vì rules khớp Pod chứ không khớp loại đó. Cách phòng: loại kube-system và namespace của webhook bằng namespaceSelector, chạy ít nhất 2 bản sao ở các node khác nhau, đặt timeoutSeconds ngắn. A hấp dẫn nhất: câu trả lời allowed:false luôn từ chối, nhưng failurePolicy sinh ra đúng cho trường hợp không có câu trả lời hợp lệ nào tới. D bịa ra một hành vi mà tài liệu không mô tả."
          },
          {
            "question": "You write a ValidatingAdmissionPolicy that rejects any Deployment with spec.replicas above 3, with operations CREATE and UPDATE, and a binding with validationActions: [Deny]. One existing Deployment, web, runs 8 replicas. During an incident the on-call patches web down to 6 replicas with kubectl patch. What happens?|||Bạn viết một ValidatingAdmissionPolicy từ chối mọi Deployment có spec.replicas trên 3, với operations CREATE và UPDATE, và một binding có validationActions: [Deny]. Một Deployment có sẵn, web, đang chạy 8 bản sao. Trong lúc có sự cố, người trực dùng kubectl patch hạ web xuống 6 bản sao. Chuyện gì xảy ra?",
            "options": [
              "Allowed: the policy judges only objects created after the binding exists, so the older Deployment web is exempt from it|||Được phép: chính sách chỉ xét đối tượng tạo sau khi binding tồn tại, nên Deployment web có từ trước được miễn",
              "Denied: an update is judged on the new object and 6 is still above 3; a safer rule compares with oldObject and starts with Warn and Audit|||Bị từ chối: bản cập nhật được xét trên đối tượng mới và 6 vẫn lớn hơn 3; luật an toàn hơn so với oldObject và khởi đầu bằng Warn, Audit",
              "Allowed: the policy engine skips every update that reduces a violation, since the object moves toward compliance, so 6 is accepted|||Được phép: bộ máy chính sách bỏ qua mọi bản cập nhật làm giảm vi phạm, vì đối tượng đang tiến về phía tuân thủ, nên 6 được nhận",
              "Denied only if the on-call is not cluster-admin; cluster-admin users bypass admission policies, so a privileged on-call succeeds|||Chỉ bị từ chối nếu người trực không phải cluster-admin; người dùng cluster-admin bỏ qua chính sách admission, nên có đặc quyền là làm được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. This is the second trap of lesson 11.3: when UPDATE is in the policy, the new object is validated, so an already-violating Deployment cannot be improved halfway and the on-call cannot fix the incident by scaling down in steps. Start with CREATE, or compare with oldObject, and roll a policy out with Warn and Audit before Deny. C is the tempting one: it describes the behaviour people wish for, but a plain rule does not know which direction the change goes unless you write that into the expression with oldObject. A is false: UPDATE is listed. D is false: authorization has already passed when admission runs, and admission applies to every user.|||VI: B đúng. Đây là cái bẫy thứ hai của bài 11.3: khi UPDATE nằm trong chính sách, đối tượng mới được kiểm, nên một Deployment đã vi phạm không thể cải thiện nửa chừng và người trực không sửa được sự cố bằng cách giảm từng bước. Hãy bắt đầu với CREATE, hoặc so với oldObject, và đưa chính sách vào bằng Warn và Audit trước khi Deny. C hấp dẫn nhất: nó tả hành vi người ta mong muốn, nhưng một luật thường không biết thay đổi đi theo chiều nào trừ khi bạn viết điều đó vào biểu thức bằng oldObject. A sai: UPDATE có trong danh sách. D sai: phân quyền đã qua khi admission chạy, và admission áp cho mọi người dùng."
          }
        ]
      },
    },
  ],
};
