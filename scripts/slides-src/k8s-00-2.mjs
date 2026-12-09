/**
 * k8s-00-2 — Kubernetes · Section 0 · Lesson 0.2 "Cluster architecture in one picture" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s00-why-kubernetes.mjs › k8s-0-2-kien-truc. Output kubectl = chép nguyên từ bài (kubectl v1.34.1,
 * --dry-run=client). Bảng quorum / revision etcd / dòng thời gian = số liệu đọc từ output hai script mô phỏng của bài (output gốc in
 * tiếng Việt ⇒ không dán nguyên, chỉ lấy số).
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, hub, cmp, layers, timeline, cluster, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-00-2', code: 'K8S 0.2', title: 'Cluster architecture in one picture', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

export const slides = lamDeck({ chuong: 'Section 0 — Why Kubernetes', bai: '0.2' }, [
  { cover: true, t: 'Cluster architecture<br>in one picture', sub: 'Control plane, worker nodes, kubelet and etcd —<br>open the hood so nothing feels like magic.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>The exact job of every <b>control plane</b> and <b>worker node</b> component</li>
<li>The golden rule: <b>only kube-apiserver touches etcd</b> — everything flows through it</li>
<li>etcd and the <b>Raft quorum</b>: why production uses 3 or 5 members, never 2 or 4</li>
<li>The 6-step relay behind one <code>kubectl apply</code> — and why it returns in under a second</li>
<li>What breaks (and what keeps running) when the control plane or a worker dies</li>
</ul>
${box('Your lab cluster from Lesson 0.1', '<b>labflow-control-plane</b> · <b>labflow-worker</b> · <b>labflow-worker2</b> — 3 kind nodes. Today you look inside each one.', 'lam')}
${box('Analogy', 'Same restaurant chain as Start here (1/2) — now zoomed inside the buildings: <b>headquarters</b> vs <b>branches</b>.', '')}` },

  { t: 'The whole cluster: headquarters and branches', body: `
${cluster({ cp: 'labflow-control-plane', nodes: ['labflow-worker', 'labflow-worker2'], pods: [1, 1], podTen: ['api'], user: 'kubectl', h: 330 })}
${two(box('Control plane = headquarters', 'Decides, keeps the official ledger, assigns work. Does <b>not</b> cook: app Pods are kept off the control-plane node.', 'lam'),
      box('Worker nodes = branches', 'Linux machines (VMs, bare metal, or Docker containers in kind) that <b>actually run</b> your APIs, frontends and workers.', ''))}` },

  { t: 'Golden rule: everything goes through the API server', body: hub({ t: 'kube-apiserver', s: 'port 6443 · the only writer to etcd', i: 'door' }, [
      { t: 'kubectl / k9s / Argo CD', s: 'HTTPS (REST/JSON)', i: 'term', mau: O },
      { t: 'etcd', s: 'the truth is persisted here', i: 'db', mau: G },
      { t: 'kube-scheduler', s: 'watch + write binding', i: 'target', mau: B },
      { t: 'controller-manager', s: 'watch + write objects', i: 'sync', mau: B },
      { t: 'kubelet (each node)', s: 'watch its Pods, report status', i: 'server', mau: N },
      { t: 'kube-proxy (each node)', s: 'watch Services & EndpointSlices', i: 'net', mau: N },
    ], { w: 1110, bw: 330, cw: 300, bh: 70, gapY: 14 }) +
    `<div style="display:flex;gap:16px">${box('No side channels', 'The scheduler never SSHes into a node; the controller manager never messages the scheduler. Each reads and writes <b>through the API server</b> (watch streams).', 'xanh')}${box('Two deliberate exceptions', 'apiserver → <b>kubelet :10250</b> for logs / exec / port-forward; kubelet → local runtime over <b>CRI</b>.', 'lam')}</div>` },

  { t: 'kube-apiserver: the single front door and gatekeeper', body: `
${flow([
    { t: 'Authentication', s: 'who are you?', mau: B },
    { t: 'Authorization', s: 'RBAC: allowed?', mau: O },
    { t: 'Admission', s: 'defaults, rules, schema', mau: N },
    { t: 'Persist', s: 'etcd + notify', mau: G },
  ], { h: 130, fs: 23 })}
${cmp(['Stage', 'What it checks'], [
    ['Authentication', 'client certificate, bearer token or OIDC identity from your kubeconfig'],
    ['Authorization', 'RBAC: may this user / ServiceAccount do this verb on this resource in this namespace? (Lesson 8.1)'],
    ['Admission', 'mutating + validating plugins: inject defaults, enforce Pod Security Standards, check the schema'],
    ['Persist', 'write the object into etcd and broadcast a change event to every watcher'],
  ], { fs: 19, kw: 180, hm: ['#404040', B] })}
${box('No durable state of its own', 'Every action enters over HTTPS <b>:6443</b>; all state lives in etcd ⇒ production runs <b>several apiserver replicas</b> behind a load balancer.', 'lam')}` },

  { t: 'etcd: the single source of truth — and quorum math', body: two(
    cmp(['etcd members', 'Quorum', 'Can lose', 'Verdict'], [
      ['1', '1', '0', 'learning / dev only (your kind cluster)'],
      ['2', '2', '0', '<span class="do">no better than 1</span>, twice the failure surface'],
      ['3', '2', '1', '<span class="xanh">production baseline</span>'],
      ['4', '3', '1', 'same tolerance as 3, slower writes'],
      ['5', '3', '2', '<span class="xanh">large critical clusters</span>'],
    ], { fs: 20, kw: 90, hm: ['#404040', B, O, G] }) +
    `<p style="margin:0;font-size:21px">Raft accepts writes only with a majority: <b>quorum = floor(N / 2) + 1</b>. Always an <b>odd</b> number.</p>`,
    `${box('The official ledger', 'Every Node, Pod, Deployment, Service, ConfigMap, Secret and RBAC rule lives here. Lose etcd without a backup = lose the memory of the whole cluster.', 'lam')}
${box('Security fact', 'By default etcd stores <b>Secrets unencrypted</b>. base64 is encoding, not encryption ⇒ enable <b>Encryption at Rest</b> (Lesson 4.2).', 'do2')}`, 'r64') },

  { t: 'kube-scheduler: the seating host who picks a node', body: `
${flow([
    { t: 'Pending Pod', s: 'nodeName empty', mau: O },
    { t: 'Filter', s: 'drop unfit nodes', mau: R },
    { t: 'Score', s: 'rank the rest', mau: B },
    { t: 'Bind', s: 'set spec.nodeName', mau: G },
  ], { h: 130, fs: 23 })}
${two(box('Filter (predicates)', 'Drop nodes that are <b>NotReady</b>, lack unallocated <b>CPU/RAM</b> for the requests (Lesson 6.2), or carry a <b>taint</b> the Pod does not tolerate.', 'do2'),
      box('Score (priorities)', 'Spread replicas across nodes, balance free resources, respect affinity — highest score wins.', 'lam'))}
${two(box('Why labflow-control-plane is skipped', 'It carries the taint <code>node-role.kubernetes.io/control-plane:NoSchedule</code> and ordinary Pods do not tolerate it.', ''),
      box('What it never does', 'The scheduler <b>never starts a container</b> — it only assigns the seat by writing a Binding through the API server.', 'do2'))}
` },

  { t: 'The controllers: a swarm of reconciliation loops', body: icards([
    ['layers', 'Deployment & ReplicaSet', 'You ask for <code>replicas: 2</code> ⇒ they create two Pod objects, and replacements when one dies (Lesson 2.1).', B],
    ['heart', 'Node controller', 'Watches node heartbeats (Leases). Silent worker ⇒ <b>NotReady</b> + taints ⇒ Pods eventually evicted.', R],
    ['net', 'EndpointSlice controller', 'Keeps the list of <b>ready Pod IPs</b> in sync for every Service (Lesson 3.1).', G],
    ['clock', 'Job / CronJob / ServiceAccount', 'One-off and scheduled tasks; default identities per namespace.', O],
    ['cloud', 'cloud-controller-manager', 'Optional, <b>cloud only</b> (EKS/GKE/AKS): load balancers, node routes, “was this VM terminated?”. Not in kind.', N],
    ['db', 'None of them touch etcd', 'kube-scheduler and every controller go <b>via the API server</b>; none of them starts containers.', B],
  ], 3) + box('', 'All built-in controllers are packed into one process: <b>kube-controller-manager</b>. Each loop takes one small step to close the gap.', 'lam') },

  { t: 'Inside a worker node — plus two addons', body: icards([
    ['server', 'kubelet', 'Node agent: registers the node, heartbeats (Leases), watches its Pods, calls CRI, runs probes, reports status.', N],
    ['box', 'containerd / CRI-O', 'Speaks <b>CRI</b> (gRPC): pulls OCI images, creates sandboxes, starts containers. Docker-built images run unchanged.', N],
    ['net', 'kube-proxy', 'Watches Services + EndpointSlices, programs iptables / IPVS / nftables so a Service IP reaches a healthy Pod.', N],
    ['link', 'CNI plugin (addon)', 'kindnet in kind; Calico / Cilium / Flannel in production. Pod IPs + cross-node routes. No CNI ⇒ <b>NotReady</b>.', G],
    ['search', 'CoreDNS (addon)', 'Pods in <code>kube-system</code>; your frontend calls <code>http://labflow-api</code> by name.', G],
    ['file', 'Static Pods', 'On a control-plane node kubelet reads <code>/etc/kubernetes/manifests/</code> and runs apiserver, etcd, scheduler, controller-manager.', B],
  ], 3) + box('kubelet is NOT a Pod', 'It runs as a host <b>systemd service</b> — something has to start the Pods in the first place, including the control plane’s own Static Pods.', 'do2') },

  { t: 'From systemd down to your Express process', to: true, body: layers([
    { t: '1 · Host OS', s: '<b>systemd</b> starts and supervises containerd and kubelet', i: 'server', mau: '#404040' },
    { t: '2 · kubelet', s: 'watches Pod assignments over HTTPS · calls containerd via CRI (Unix socket)', i: 'eye', mau: N },
    { t: '3 · containerd', s: 'pulls image layers · asks CNI for a Pod IP · runs <b>runc</b>', i: 'box', mau: O },
    { t: '4 · Linux kernel', s: 'namespaces (PID, net, mount) isolate · <b>cgroup v2</b> caps CPU/RAM', i: 'cpu', mau: B },
    { t: '5 · Your app', s: 'Node.js/Express or Nginx = an ordinary Linux process', i: 'rocket', mau: G },
  ], { thut: 34 }) + box('Only on labflow-control-plane', 'The same systemd → kubelet → containerd/runc stack has one extra job: keep the <b>control-plane Static Pods</b> running from <code>/etc/kubernetes/manifests/*.yaml</code>.', 'lam') },

  { t: 'The 6-step relay of one kubectl apply (replicas: 2)', body: icards([
    ['term', '1 · kubectl → apiserver', 'Reads kubeconfig, sends the manifest over authenticated HTTPS.', O],
    ['shield', '2 · Validate & store', 'AuthN → RBAC → Admission → Schema, stored in etcd, <b>201 Created</b>. Zero containers yet!', B],
    ['sync', '3 · Controllers', 'Deployment → ReplicaSet; ReplicaSet sees 0/2 ⇒ two <b>Pending</b> Pods (empty nodeName).', B],
    ['target', '4 · Scheduler binds', 'Filters out labflow-control-plane (NoSchedule), picks labflow-worker and labflow-worker2.', N],
    ['box', '5 · kubelet starts', 'CRI pulls nginx:1.27, CNI assigns a Pod IP, container starts, status <b>Running</b>.', G],
    ['net', '6 · Routes updated', 'With a Service: EndpointSlice gets the ready IPs, kube-proxy updates every node.', G],
  ], 3) + box('Why apply returns in under a second — even with a typo in the image name', '<code>kubectl apply</code> only waits for <b>step 2</b> (desired state saved). Steps 3–6 run asynchronously.', 'do2') },

  { t: 'A real manifest from the kubectl client (no cluster)', body: sh(`$ KUBECONFIG=tmp/kubeconfig-trong kubectl create deployment labflow-api \\
    --image=nginx:1.27 --replicas=2 --port=80 --dry-run=client -o yaml`) + two(
    yml(`apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}`, { sm: true, hl: [8] }),
    yml(`  template:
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
status: {}`, { sm: true, hl: [12] })) + `<p style="margin:0;font-size:21px">You fill in <b>spec</b> (desired); the control plane and kubelet keep overwriting <b>status</b> (actual).</p>` },

  { t: 'Every etcd write is done by the API server', body: cmp(['etcd rev', 'Written for', 'Key'], [
    ['101', 'kubectl (apply)', '/registry/deployments/default/labflow-api'],
    ['102', 'controller-manager', '/registry/replicasets/default/labflow-api-rs1'],
    ['103–104', 'controller-manager', '/registry/pods/default/labflow-api-rs1-sim1, -sim2 (Pending)'],
    ['105–106', 'kube-scheduler', 'same Pod keys — bound to labflow-worker / labflow-worker2'],
    ['107–108', 'kubelet on each worker', 'same Pod keys — Running, IP 10.244.1.11 / 10.244.2.11'],
    ['109', 'controller-manager', '/registry/endpointslices/default/labflow-api'],
  ], { fs: 19, kw: 120, hm: ['#404040', O, B] }) + two(
    box('Every row was executed by kube-apiserver', 'Whoever asked, the API server did the write. Each worker uses its own Pod CIDR: <b>10.244.1.x</b> vs <b>10.244.2.x</b>.', 'xanh'),
    box('Simulation, not real Kubernetes', '<code>01-manifest-and-apiserver-trace.mjs</code> — keeps roles and watch flow, skips TLS, protobuf and real CNI.', 'lam')) },

  { t: 'What if the control plane dies? What if a worker dies?', body: two(
    `<div style="border:2px solid ${B};border-radius:12px;padding:10px 16px;background:#eef4fa">
<div style="display:flex;align-items:center;gap:10px;font-weight:800;color:#245077;font-size:21px">${ic('door', { s: 28, m: B })} kube-apiserver down</div>
<p style="margin:6px 0 0;font-size:19px"><span class="xanh">Still works:</span> both Pods keep answering <b>200 OK</b> (traffic goes straight to Pods); kubelet restarts crashed containers locally.<br><span class="do">Lost:</span> <code>kubectl scale</code> fails, no replacement Pods, no rescheduling, no EndpointSlice updates.</p></div>`,
    `<div style="border:2px solid ${R};border-radius:12px;padding:10px 16px;background:#fdf0ee">
<div style="display:flex;align-items:center;gap:10px;font-weight:800;color:${R};font-size:21px">${ic('server', { s: 28, m: R })} labflow-worker loses power</div>
<p style="margin:6px 0 0;font-size:19px">Its kubelet stops heartbeating and stops running probes. Replacement waits for the <b>tolerationSeconds=300</b> window.</p></div>`) +
    timeline([
      ['t = 0 s', 'Power lost', ['kubelet heartbeat stops']],
      ['T0', 'NotReady', ['taint unreachable:NoExecute', 'after tens of seconds']],
      ['T0 + 100 s', 'Still bound', ['no replacement yet']],
      ['T0 + 200 s', 'Still bound', ['no replacement yet']],
      ['T0 + 300 s', 'Evict & reschedule', ['new Pod on labflow-worker2', '2/2 replicas again']],
    ], { hl: [4], h: 230 }) },

  { t: 'Three classic traps — including the attacker’s angle', body: cmp(['Trap', 'Reality', 'Do this'], [
    ['“A dead node recovers its Pods in 2 seconds”', 'Detection takes tens of seconds, then a <b>5-minute</b> wait. <code>replicas: 1</code> ⇒ down 5+ minutes.', '≥ 2 replicas on different nodes + client timeouts &amp; retries'],
    ['“Control plane down = site down” / etcd as app DB', 'Running Pods keep serving. etcd is tuned for <b>small cluster metadata</b> — bloating it slows everything.', 'Don’t reboot workers in panic; keep business data in your own DB'],
    ['Ports 6443 / 2379 / 10250 open', 'CVE-2018-1002105 (apiserver escalation). Open etcd ⇒ read every Secret; anonymous kubelet ⇒ exec in containers.', 'Block from the Internet, mTLS to etcd, encryption at rest, no anonymous kubelet, least-privilege RBAC'],
  ], { fs: 18.5, kw: 230, hm: ['#404040', R, G] }) + box('Real outage', 'Datadog, 08/03/2023: an OS security update restarted <b>systemd-networkd</b> and wiped routes managed by Cilium — the Linux layer under each node is part of the blast radius.', 'do2') },

  { t: 'On your kind cluster: see every component live', body: sh(`$ kubectl get nodes -o wide                    # CONTAINER-RUNTIME: containerd://
$ kubectl get pods -n kube-system -o wide       # apiserver, etcd, scheduler, cm, coredns
$ kubectl describe node labflow-control-plane   # Taints: …control-plane:NoSchedule
$ docker exec labflow-control-plane ls -la /etc/kubernetes/manifests
$ docker exec labflow-worker systemctl status kubelet --no-pager
$ kubectl apply -f labflow-api.yaml && kubectl apply -f labflow-svc.yaml
$ kubectl get endpointslices -l kubernetes.io/service-name=labflow-api
$ kubectl get events --sort-by='.lastTimestamp'`) + `<p style="margin:0;font-size:20px">Expected event relay (not run in the lesson — no cluster on the authoring machine):</p>` +
    flow([{ t: 'ScalingReplicaSet', mau: B }, { t: 'Scheduled', mau: O }, { t: 'Pulling / Pulled', mau: N }, { t: 'Created', mau: G }, { t: 'Started', mau: G }], { h: 110, fs: 19 }) },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Name the control plane and node components.', 'apiserver (only one talking to etcd), etcd, scheduler, controller-manager · kubelet, containerd, kube-proxy + CNI, CoreDNS.'],
    ['~1 yr', 'What happens on <code>kubectl apply</code>?', 'Stored in etcd ⇒ success. Then async: ReplicaSet → Pending Pods → bind → kubelet + CRI + CNI → EndpointSlice.'],
    ['1–2 yrs', 'Control plane down 5 min — site down?', 'No: data plane bypasses the apiserver. You lose changes, replacements, rescheduling. Dead node ⇒ 300 s wait.'],
    ['3+ yrs', 'Why 3 or 5 etcd nodes? Why is kubelet not a Pod?', 'Raft majority: 2 and 4 add no tolerance. kubelet is the bootstrap agent that launches Pods — even Static Pods.'],
  ], { kw: 110, fs: 19, hm: ['#404040', O, G] }) + box('Common mistake', '“The scheduler starts the container”, or “Docker Engine is still wired to kubelet” — dockershim was removed in <b>1.24</b>.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Control plane (brain) + worker nodes (muscle), joined by one rule: <b>only kube-apiserver touches etcd</b></li>
<li><code>kubectl apply</code> returns after etcd stores the desired state; the rest is asynchronous watch loops</li>
<li>etcd quorum = floor(N/2)+1 ⇒ <b>3 or 5</b> members; enable encryption at rest for Secrets</li>
<li>kubelet is a <b>systemd service</b>, talks CRI to containerd, and bootstraps Static Pods</li>
<li>Control plane outage ≠ traffic outage; a dead worker’s Pods wait <b>300 s</b> before rescheduling</li>
</ul>
${box('cuongthai.com', 'On one 6 GB VPS you and your deploy script are the “control plane” and Docker Engine is the “worker” — a real control plane there would only burn RAM.', 'lam')}` },
]);
