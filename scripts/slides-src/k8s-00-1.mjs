/**
 * k8s-00-1 — Kubernetes · Section 0 · Lesson 0.1 "A local cluster with kind" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s00-why-kubernetes.mjs › k8s-0-1-cum-cuc-bo.
 * Output terminal = chép nguyên các dòng tiếng Anh của output 01-verify-kind-config-and-gen.mjs (kubectl v1.34.1, không cụm);
 * dòng tiêu đề/ghi chú tiếng Việt bị lược. Mô phỏng 02/03 in chữ Việt ⇒ số liệu đọc ra rồi vẽ bảng/sơ đồ.
 * Lệnh kind/kubectl trên cụm thật chưa chạy trong bài ⇒ chỉ in lệnh + mô tả kết quả mong đợi của bài.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, vsd } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-00-1', code: 'K8S 0.1', title: 'A local cluster with kind', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Container lồng container: laptop → Docker → 3 node container → containerd → Pod. */
const nested = () => {
  const W = 1110, H = 390;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="16" fill="#fffaf5" stroke="${N}" stroke-width="2.5"/>`;
  s += ic('laptop', { x: 16, y: 10, s: 26, m: N }) + `<text x="50" y="31" font-size="19" font-weight="800" fill="${N}">LAYER 4 · Your laptop</text><text x="${W - 18}" y="31" text-anchor="end" font-size="16" fill="#555">kubectl · k9s · browser → 127.0.0.1</text>`;
  s += `<rect x="18" y="46" width="${W - 36}" height="${H - 62}" rx="14" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>`;
  s += ic('box', { x: 32, y: 54, s: 24, m: B }) + `<text x="64" y="73" font-size="18" font-weight="800" fill="${B}">LAYER 3 · Docker Engine — bridge network “kind”</text><text x="${W - 34}" y="73" text-anchor="end" font-size="15" fill="#555">only extraPortMappings + API port published</text>`;
  const nodes = [
    { n: 'labflow-control-plane', s: 'apiserver · etcd · scheduler · controllers', pods: ['system Pods'], m: B },
    { n: 'labflow-worker', s: 'systemd · kubelet · kube-proxy', pods: ['Pod', 'Pod'], m: O },
    { n: 'labflow-worker2', s: 'systemd · kubelet · kube-proxy', pods: ['Pod'], m: O },
  ];
  const nw = 336, gx = (W - 36 - 3 * nw) / 4;
  nodes.forEach((d, i) => {
    const x = 18 + gx + i * (nw + gx), y = 88, h = H - 126;
    s += `<rect x="${x}" y="${y}" width="${nw}" height="${h}" rx="12" fill="#fff" stroke="${d.m}" stroke-width="2.2"/>`;
    s += `<text x="${x + 14}" y="${y + 26}" font-size="13" font-weight="700" fill="#777">LAYER 2 · node container</text>`;
    s += `<text x="${x + 14}" y="${y + 52}" font-size="19" font-weight="800" fill="${d.m}">${d.n}</text>`;
    s += `<text x="${x + 14}" y="${y + 76}" font-size="15" fill="#444">${d.s}</text>`;
    const cy = y + 92, ch = h - 104;
    s += `<rect x="${x + 12}" y="${cy}" width="${nw - 24}" height="${ch}" rx="10" fill="#f6f6f6" stroke="#999" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += `<text x="${x + 24}" y="${cy + 22}" font-size="15" font-weight="700" fill="#555">inner containerd (own image cache)</text>`;
    d.pods.forEach((p, k) => {
      const px = x + 24 + k * 146, py = cy + 36, pw = p.length > 4 ? 200 : 134;
      s += `<rect x="${px}" y="${py}" width="${pw}" height="${ch - 48}" rx="9" fill="${G}14" stroke="${G}" stroke-width="2"/>` +
        ic('pod', { x: px + 10, y: py + (ch - 48) / 2 - 13, s: 26, m: G }) +
        `<text x="${px + 44}" y="${py + (ch - 48) / 2 + 6}" font-size="17" font-weight="700" fill="#1f6b40">${p}</text>`;
    });
  });
  s += `<text x="${W / 2}" y="${H - 22}" text-anchor="middle" font-size="15" font-weight="700" fill="#1f6b40">LAYER 1 · your Pods = containers inside a container</text>`;
  return s + '</svg>';
};

/* extraPortMappings: 127.0.0.1:host → cổng trong node control-plane. */
const ports = () => {
  const W = 560, H = 330, rows = [['8080', '80', 'HTTP · Ingress'], ['8443', '443', 'HTTPS · Ingress'], ['18080', '30080', 'NodePort · 3.1']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="2" y="2" width="160" height="${H - 4}" rx="14" fill="#fffaf5" stroke="${N}" stroke-width="2.5"/>` + ic('laptop', { x: 66, y: 12, s: 32, m: N }) +
    `<text x="82" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">laptop</text><text x="82" y="88" text-anchor="middle" font-size="15" fill="#555">127.0.0.1</text>`;
  s += `<rect x="${W - 172}" y="2" width="170" height="${H - 4}" rx="14" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>` + ic('box', { x: W - 103, y: 12, s: 32, m: B }) +
    `<text x="${W - 87}" y="66" text-anchor="middle" font-size="16" font-weight="800" fill="${B}">control-plane</text><text x="${W - 87}" y="88" text-anchor="middle" font-size="15" fill="#555">node container</text>`;
  rows.forEach(([h, cP, u], i) => {
    const y = 120 + i * 72;
    s += `<rect x="18" y="${y - 22}" width="128" height="44" rx="9" fill="#fff" stroke="${N}" stroke-width="2"/><text x="82" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="${N}">:${h}</text>`;
    s += `<rect x="${W - 154}" y="${y - 22}" width="134" height="44" rx="9" fill="#fff" stroke="${B}" stroke-width="2"/><text x="${W - 87}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="${B}">:${cP}</text>`;
    s += `<line x1="148" y1="${y}" x2="${W - 162}" y2="${y}" stroke="${G}" stroke-width="3"/><path d="M${W - 162},${y - 7} L${W - 154},${y} L${W - 162},${y + 7} z" fill="${G}"/>`;
    s += `<text x="${(148 + W - 154) / 2}" y="${y - 10}" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">${u}</text>`;
  });
  return s + '</svg>';
};

/* Ba ca nạp ảnh — từ output 02-desired-vs-actual-sim.mjs (sim-5, sim-6, sim-7). */
const ca = (tieuDe, lenh, pol, kq, ok, giai) => `<div style="border:2px solid ${ok ? '#9fd0b2' : '#e3a59c'};background:${ok ? '#f1f9f4' : '#fdf0ee'};border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px">
<div style="display:flex;align-items:center;gap:10px;font-size:21px;font-weight:800;color:${ok ? '#1f6b40' : '#b0281a'}">${ic(ok ? 'check' : 'x', { s: 30, m: ok ? G : R })}${tieuDe}</div>
<div style="font-size:18px;color:#444">${lenh}</div>
<div style="font-size:18px">imagePullPolicy: <b>${pol}</b></div>
<div style="font-size:22px;font-weight:800;color:${ok ? G : R}">${kq}</div>
<div style="font-size:17px;color:#555;line-height:1.35">${giai}</div></div>`;

export const slides = lamDeck({ chuong: 'Section 0 — Why Kubernetes', bai: '0.1' }, [
  { cover: true, t: 'A local cluster<br>with kind', sub: 'A free 3-node Kubernetes cluster on your laptop:<br>kind, kubectl and k9s.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why this course runs on <b>kind</b> — and how it compares with k3d, minikube, Docker Desktop</li>
<li>The four stacked layers: laptop → Docker → node containers → your Pods</li>
<li>Install <b>kind</b>, <b>kubectl</b>, <b>k9s</b>; write one reusable <b>3-node config</b> (1 control plane + 2 workers)</li>
<li>Load locally built images <b>without ImagePullBackOff</b></li>
<li><b>k9s</b> for daily inspection, and <b>kubeconfig contexts</b> so you never delete in the wrong cluster</li>
</ul>
${box('Prerequisite', 'Docker is installed and running — check with <code>docker ps</code> before anything else.', 'lam')}` },

  { t: 'kind = a flight simulator for Kubernetes', body: `
<p style="margin:0;font-size:21px">kind (<b>K</b>ubernetes <b>IN</b> <b>D</b>ocker) runs each Kubernetes node as an ordinary Docker container: no cloud bill, break anything, delete it with one command.</p>
${cmp(['Local tool', 'How nodes run', 'Multi-node', 'Best fit'], [
    ['kind', 'Each node = a Docker container with systemd + containerd + kubelet', '<span class="xanh">Native</span> — 1 CP + 2 workers in one YAML', 'Learning real scheduling, testing manifests, CI clusters'],
    ['k3d', 'Lightweight k3s inside Docker', 'Native', 'Tight RAM, k3s at the edge (k3s defaults differ)'],
    ['minikube', 'VM or container, single-node focus', 'Add-on profile, heavier', 'Built-in addons (dashboard, metrics)'],
    ['Docker Desktop K8s', 'One node baked into Docker Desktop', '<span class="do">Single node only</span>', 'Zero-config smoke tests — no Pod spreading'],
  ], { kw: 190, fs: 19, hm: ['#404040', B, O, G] })}
${box('Why kind', 'Built by Kubernetes’ own <b>SIG Testing</b> to test upstream Kubernetes — manifests behave the same on EKS, GKE, AKS.', 'xanh')}` },

  { t: 'Where you are: containers inside a container', body: nested() + `
<p style="margin:0;font-size:20px">Each worker has its <b>own containerd image cache</b> — it cannot see images you built with your laptop’s Docker until you copy them in with ${c('kind load docker-image')}.</p>` },

  { t: 'Why 1 control plane + 2 workers, and ports on day one', body: two(ports(),
    `${box('Taint on the control plane', '<code>node-role.kubernetes.io/control-plane:NoSchedule</code> keeps app Pods off the management node ⇒ with <b>two workers</b> you really see Pods spread, and later drain one.', 'lam')}
${box('Ports cannot be added later', 'Docker does not add published ports to a running container ⇒ declare <b>extraPortMappings</b> now, ready for Chapter 3.', '')}
${box('8080/8443, not 80/443', 'Avoids privilege errors and conflicts with web servers already on your laptop. Bound to <b>127.0.0.1</b> only.', 'xanh')}`) },

  { t: 'Install kind, kubectl and k9s', body: two(
    `<div style="font-size:20px;font-weight:800;color:${B};display:flex;gap:8px;align-items:center">${ic('laptop', { s: 26, m: B })} macOS (Homebrew)</div>` +
    sh(`$ brew install kind kubectl k9s
$ kind version
$ kubectl version --client
$ k9s version --short`),
    `<div style="font-size:20px;font-weight:800;color:${B};display:flex;gap:8px;align-items:center">${ic('laptop', { s: 26, m: B })} Windows (PowerShell + winget)</div>` +
    sh(`> winget install Kubernetes.kind
> winget install Kubernetes.kubectl
> winget install Derailed.k9s
> kind version`)) + two(
    box('Linux / WSL2', 'Official binaries: kubectl via <code>stable.txt</code> + sha256 check, kind release binary, k9s release. Run tools, cluster and kubectl in the <b>same</b> environment — PowerShell and WSL2 read two different kubeconfig files.', 'lam'),
    box('Version skew', 'Keep kubectl within <b>±1 minor</b> of the cluster. Supported (06/12/2026): <b>1.35 · 1.36 · 1.37</b>. The authoring machine’s kubectl <b>v1.34.1</b> is already EOL.', 'do2')) +
    `<p class="nho" style="margin:0">Done when all three commands exit 0 and <code>docker ps</code> answers without a daemon/permission error.</p>` },

  { t: 'labflow-kind-cluster.yaml — one reusable cluster', to: true, body: two(
    yml(`kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "127.0.0.1"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "127.0.0.1"
        protocol: TCP
      # … 443→8443, 30080→18080
  - role: worker
  - role: worker`, { hl: [3, 5, 11, 15, 16], sm: true }),
    layers([
      { t: 'name', s: '<code>labflow</code> ⇒ containers <code>labflow-*</code>, context <code>kind-labflow</code>', i: 'tag', mau: B },
      { t: 'apiServerAddress', s: 'API server only on <b>127.0.0.1</b>', i: 'lock', mau: G },
      { t: 'control-plane', s: '+ 3 port mappings, each bound to 127.0.0.1', i: 'gear', mau: O },
      { t: '2 × worker', s: 'where your Pods actually run', i: 'server', mau: N },
    ]), 'r46') + `<p class="nho" style="margin:0">Excerpt: the file declares three identical mapping blocks (80→8080, 443→8443, 30080→18080); two are folded here.</p>` },

  { t: 'Validate the config before any cluster exists', body: sh(`$ node chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs
Client Version: v1.34.1
Kustomize Version: v5.7.1
apiVersion: kind.x-k8s.io/v1alpha4 | kind: Cluster | cluster name: labflow
apiServerAddress: 127.0.0.1
Nodes: 1 control-plane + 2 worker = 3 container Docker
  Port mapping: 127.0.0.1:8080 -> node:80/TCP
  Port mapping: 127.0.0.1:8443 -> node:443/TCP
  Port mapping: 127.0.0.1:18080 -> node:30080/TCP
OK: v1 Namespace/labflow
OK: apps/v1 Deployment/labflow-api | replicas=2 | image=nginx:1.27`, { hl: [6, 10, 11], sm: true }) + `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">${box('What the script does', 'Reads the kind config with <b>js-yaml</b>, then uses <code>--dry-run=client</code> to write <b>labflow-first-app.yaml</b> (Namespace + Deployment).', 'lam')}
${box('Two good habits already inside', 'Pinned tag <code>nginx:1.27</code>, never <code>:latest</code> · own namespace <code>labflow</code>, not <code>default</code>.', 'xanh')}
${box('Security check', 'Each mapping is flagged “localhost only” — a <code>0.0.0.0</code> bind would raise a warning.', '')}</div>` + `<p class="nho" style="margin:0">English lines of the real output (Vietnamese section headings omitted). kubectl v1.34.1, no cluster.</p>` },

  { t: 'Desired vs. actual on 3 nodes (simulation)', to: true, body: cmp(['Round', 'Desired / actual', 'Action', 'control-plane', 'labflow-worker', 'labflow-worker2'], [
    ['1 · first apply', '2 / 0', '<span class="xanh">create</span> sim-1, sim-2', '0 Pods (NoSchedule)', 'sim-1', 'sim-2'],
    ['sim-1 dies ⚡', '2 / 1', '<span class="xanh">create</span> sim-3', '0 Pods', 'sim-3', 'sim-2'],
    ['replicas 2 → 3', '3 / 2', '<span class="xanh">create</span> sim-4', '0 Pods', 'sim-3, sim-4', 'sim-2'],
  ], { kw: 190, fs: 22, hm: ['#404040', B, G, R, O, O] }) + two(
    box('What to notice', 'The control-plane node stays <b>empty</b> in every round — its <code>NoSchedule</code> taint repels app Pods. New Pods go to the least-loaded worker.', 'lam'),
    box('Honest scope', '<code>02-desired-vs-actual-sim.mjs</code> is a Node model reading your two YAML files — no real CNI, containerd, etcd, probes or registry.', '')) },

  { t: 'The #1 kind headache: ImagePullBackOff', body: `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px">
${ca('Built, not loaded', '<code>labflow-api:0.1.0</code> exists only in your laptop’s Docker', 'IfNotPresent', 'ImagePullBackOff', false, 'The node’s inner containerd has never seen the image.')}
${ca('kind load + pinned tag', '<code>kind load docker-image labflow-api:0.1.0 --name labflow</code>', 'IfNotPresent', 'Running', true, 'Image copied into every node; no registry needed.')}
${ca('kind load + :latest', '<code>kind load docker-image labflow-api:latest --name labflow</code>', 'Always', 'ImagePullBackOff', false, '<code>:latest</code> defaults to <b>Always</b> ⇒ still tries the Internet and fails.')}
</div>
${box('Fix both at once', 'Tag every local build with a version (<code>labflow-api:0.1.0</code>) <b>and</b> run <code>kind load docker-image</code> before applying.', 'xanh')}` },

  { t: 'The kind lifecycle — create, use, throw away', body: flow([
    { t: 'Create', s: 'kind create cluster', mau: B },
    { t: 'Verify', s: '3 nodes Ready', mau: G },
    { t: 'Apply & load', s: 'kubectl apply · kind load', mau: O },
    { t: 'Delete', s: 'kind delete cluster', mau: R },
  ], { h: 116, fs: 21 }) + sh(`$ kind create cluster --config chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml
$ kubectl get nodes -o wide
$ kubectl apply -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml
$ kubectl -n labflow port-forward deploy/labflow-api 18081:80
$ docker build -t labflow-api:0.1.0 -f chay/k8s-0-1-cum-cuc-bo/Dockerfile chay/k8s-0-1-cum-cuc-bo
$ kind load docker-image labflow-api:0.1.0 --name labflow
$ kubectl --context kind-labflow -n labflow set image deployment/labflow-api nginx=labflow-api:0.1.0
$ kind delete cluster --name labflow`, { sm: true }) + `
<p style="margin:0;font-size:19px">Expected: 3 nodes <b>Ready</b> · two Pods <b>1/1 Running</b> on the workers · <code>curl -I http://127.0.0.1:18081</code> ⇒ <b>200 OK</b> (18081, because 18080 is taken by the NodePort mapping).</p>
<p class="nho" style="margin:0">Not run in this lesson — the authoring machine has no cluster.</p>` },

  { t: 'k9s — the cluster, live, one keystroke away', to: true, body: two(
    sh(`$ k9s --context kind-labflow -n labflow
# remote / staging / prod: read-only
$ k9s --context kind-labflow --readonly`) +
    box('Read-only by habit', 'Under <code>--readonly</code>, <b>Ctrl-d</b> (delete) is disabled. Use it on every cluster that is not your local lab.', 'xanh'),
    cmp(['Key', 'Does', 'kubectl equivalent'], [
      [':pod :deploy :node', 'switch view', '<code>kubectl get …</code>'],
      [':ctx', 'switch context', '<code>config use-context</code>'],
      ['/labflow', 'live filter', '<code>get … | grep</code>'],
      ['d', 'describe + Events', '<code>kubectl describe</code>'],
      ['y', 'live YAML', '<code>get -o yaml</code>'],
      ['l', 'stream logs', '<code>kubectl logs -f</code>'],
      ['s', 'shell in container', '<code>exec -it … -- sh</code>'],
      ['Ctrl-d', 'delete (asks)', '<code>kubectl delete</code>'],
    ], { fs: 20, hm: ['#404040', O, B] }), 'r46') },

  { t: 'kubeconfig: which cluster am I about to touch?', body: layers([
      { t: 'clusters', s: 'where the API server lives (URL + CA)', i: 'server', mau: B },
      { t: 'users', s: 'who you are (certificate, token, cloud auth)', i: 'user', mau: O },
      { t: 'contexts', s: 'cluster + user + default namespace', i: 'link', mau: G },
      { t: 'current-context', s: 'the one pointer <b>every</b> command follows', i: 'target', mau: R },
    ]) + `<p style="margin:0;font-size:20px">Guard simulation on a sample file whose <code>current-context</code> is <b>prod-eks-company</b>:</p>` + two(cmp(['Context used', 'Server', 'kubectl delete …'], [
      ['prod-eks-company', 'k8s-api.prod.example.internal', '<span class="do">BLOCKED — not local kind</span>'],
      ['kind-labflow', 'https://127.0.0.1:6443', '<span class="xanh">safe for the lab</span>'],
    ], { fs: 18, hm: ['#404040', B, G] }), box('Habit', 'Run <code>kubectl config current-context</code> before any destructive command, or use a separate file: <code>kind export kubeconfig --name labflow --kubeconfig ./labflow.kubeconfig</code>.', 'lam'), 'r64') },

  { t: 'Three traps — and the attacker’s angle', to: true, body: icards([
    ['box', '“docker images shows it!”', 'kind nodes do not share your Docker cache. Pin a version tag + <code>kind load docker-image</code>.', R],
    ['target', 'Delete on the wrong context', 'Same shape as cuongthai.com 10/10/2026: local tests with real R2 keys ⇒ 98 junk files on prod. Check the context; <code>k9s --readonly</code> remotely.', R],
    ['shield', '0.0.0.0 on campus Wi-Fi', 'No <code>listenAddress</code> ⇒ ports open to the whole LAN. And kubeconfig holds <b>cluster-admin</b> — never commit it (<code>*.kubeconfig</code> in .gitignore).', R],
  ], 3) + box('Why the API server must stay private and patched', 'CVE-2018-1002105 (issue #71411): a connection-upgrade bug in kube-apiserver allowed privilege escalation — an exposed, unpatched API server is far easier to exploit.', 'do2') + box('Habit set', '<code>listenAddress: "127.0.0.1"</code> · <code>kubectl config current-context</code> · <code>k9s --readonly</code> · <code>*.kubeconfig</code> in .gitignore · RBAC (Lesson 8.1)', 'xanh') },

  { t: 'What if…? And where kind belongs', to: true, body: icards([
    ['sync', 'Laptop reboot / Docker restart', 'Containers stop and usually start again — but treat the cluster as disposable: YAML lives in Git, rebuild in minutes.', B],
    ['cpu', '8 GB RAM, 5-node cluster?', 'Every node runs systemd, kubelet, kube-proxy, CNI. Sweet spot: <b>1 CP + 2 workers</b>; fall back to 1 + 1.', O],
    ['file', 'Plain kind create cluster?', 'Fine for Chapters 1–2 via port-forward, but no extra ports for Chapter 3 ⇒ recreate with the config file.', G],
  ], 3) + vsd(
    `<p style="margin:0;font-size:23px">Install kind on the <b>6 GB production VPS</b> to “replace Compose” or get “free HA” with 3 node containers.</p>`,
    `<p style="margin:0;font-size:23px">kind lives on your <b>laptop / home machine</b> and in <b>CI</b>. 3 containers on one host = one kernel, one disk, one power supply ⇒ <b>zero</b> real HA.</p>`, '✗ Never', '✓ Where kind belongs') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'How does kind work? Why ImagePullBackOff for a local image?', 'Each node is a container with its own containerd ⇒ <code>kind load docker-image</code>; avoid <code>:latest</code> (policy Always).'],
    ['Junior', 'Three sections of kubeconfig? How to avoid prod deletes?', 'clusters · users · contexts (+ current-context). Separate files, prompt shows context, <code>--readonly</code>, least-privilege RBAC.'],
    ['Mid', 'kind vs minikube vs k3d for dev + CI?', 'kind: upstream fidelity, multi-node in one YAML, fast in CI. k3d: tight RAM / k3s. minikube: addons or VM isolation.'],
    ['Senior', '3-node kind on one VPS for “free HA”?', 'One host, kernel, disk, NIC ⇒ single failure domain; one etcd on that disk. Use Compose, or real multi-node / managed K8s.'],
  ], { kw: 110, fs: 20, hm: ['#404040', O, G] }) + box('Common mistake', 'Confusing a <b>namespace</b> (a partition inside one cluster) with a <b>context</b> (which cluster and which identity).', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>kind runs a genuine <b>3-node cluster</b> (1 CP + 2 workers) in Docker — free, and deleted in one command</li>
<li>Each node has its own containerd: <b>version-tag</b> local images and <code>kind load docker-image</code></li>
<li>Declare <b>extraPortMappings</b> on 127.0.0.1 at creation time — safe on Wi-Fi, ready for Chapter 3</li>
<li>kubectl within <b>±1 minor</b> of the cluster (1.35 · 1.36 · 1.37 supported)</li>
<li>k9s for speed; <b>current-context</b>, <code>--readonly</code> and separate kubeconfig files for safety</li>
</ul>
${box('Next', '<b>Lesson 0.2</b> — cluster architecture in one picture: every process on the control plane and the workers.', 'lam')}` },
]);
