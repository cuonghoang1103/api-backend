/**
 * k8s-00-9 — Kubernetes · Section 0 · Start here (2/2) "Kubernetes horror stories, and when you do not need it"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/kubernetes/s00-why-kubernetes.mjs › k8s-0-9-bat-dau-khi-khong-co.
 * Output các script mô phỏng trong bài in chữ Việt ⇒ KHÔNG dán nguyên; số liệu (khớp 3/3–0/3, mốc t & thời gian chờ backoff,
 * điểm 0/0/3/10) được đọc từ output đó rồi vẽ thành sơ đồ/bảng. Lệnh kubectl ở bước 4 chưa chạy trong bài ⇒ chỉ in lệnh.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-00-9', code: 'K8S 0.S2', title: 'Kubernetes horror stories, and when you do not need it', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Pi-Day: selector "master" khớp bao nhiêu node — số liệu từ output 01-piday-label-sim.mjs (3/3 → 0/3 → sửa 3/3). */
const piday = () => {
  const panels = [
    { h: 'Cluster 1.23 (before)', sel: 'master', lab: 'master', ok: true, kq: 'matched 3/3' },
    { h: 'Cluster 1.24 (after upgrade)', sel: 'master', lab: 'control-plane', ok: false, kq: 'matched 0/3 ⇒ no route reflector' },
    { h: 'Cluster 1.24 (selector fixed)', sel: 'control-plane', lab: 'control-plane', ok: true, kq: 'matched 3/3 ⇒ routes back' },
  ];
  const W = 1110, pw = 356, gap = 21;
  let s = `<svg viewBox="0 0 ${W} 250" width="${W}" height="250" font-family="Arial">`;
  panels.forEach((p, i) => {
    const x = i * (pw + gap), m = p.ok ? G : R;
    s += `<rect x="${x}" y="2" width="${pw}" height="244" rx="14" fill="${m}0f" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + pw / 2}" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${p.h}</text>`;
    s += `<rect x="${x + 22}" y="44" width="${pw - 44}" height="38" rx="8" fill="#fff" stroke="${B}" stroke-width="2"/>`;
    s += `<text x="${x + pw / 2}" y="69" text-anchor="middle" font-size="16" fill="${B}" font-weight="700">selector: …/${p.sel}</text>`;
    for (let k = 0; k < 3; k++) {
      const nx = x + 18 + k * 110, ny = 128;
      s += `<line x1="${x + pw / 2}" y1="82" x2="${nx + 50}" y2="${ny}" stroke="${m}" stroke-width="2.5" stroke-dasharray="${p.ok ? '' : '6 5'}"/>`;
      if (!p.ok) s += `<text x="${(x + pw / 2 + nx + 50) / 2}" y="${(82 + ny) / 2 + 7}" text-anchor="middle" font-size="22" font-weight="800" fill="${R}">✗</text>`;
      s += `<rect x="${nx}" y="${ny}" width="100" height="64" rx="10" fill="#fff" stroke="${N}" stroke-width="2"/>`;
      s += ic('server', { x: nx + 38, y: ny + 6, s: 24, m: N });
      s += `<text x="${nx + 50}" y="${ny + 46}" text-anchor="middle" font-size="${p.lab.length > 8 ? 13 : 15}" fill="#333">${p.lab}</text>`;
    }
    s += `<text x="${x + pw / 2}" y="228" text-anchor="middle" font-size="${p.kq.length > 24 ? 16 : 19}" font-weight="800" fill="${m}">${p.kq}</text>`;
  });
  return s + '</svg>';
};

/* CrashLoopBackOff: thời gian chờ sau mỗi lần chết — số liệu từ output 02-skew-and-backoff-sim.mjs. */
const backoff = () => {
  const d = [[1, 2, 10], [2, 14, 20], [3, 36, 40], [4, 78, 80], [5, 160, 160], [6, 322, 300], [7, 624, 300]];
  const W = 640, H = 400, x0 = 50, base = 330, bw = 62, gap = 22, k = 250 / 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="${x0 - 10}" y1="${base}" x2="${W - 10}" y2="${base}" stroke="#999" stroke-width="2"/>`;
  s += `<line x1="${x0 - 10}" y1="${base - 300 * k}" x2="${W - 10}" y2="${base - 300 * k}" stroke="${R}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="${x0 - 8}" y="${base - 300 * k - 8}" font-size="16" font-weight="700" fill="${R}">cap 300 s</text>`;
  d.forEach(([n, t, w], i) => {
    const x = x0 + i * (bw + gap), h = w * k, m = w >= 300 ? R : w >= 80 ? O : G;
    s += `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="5" fill="${m}" opacity=".85"/>`;
    s += `<text x="${x + bw / 2}" y="${base - h - 8}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${w}s</text>`;
    s += `<text x="${x + bw / 2}" y="${base + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">#${n}</text>`;
    s += `<text x="${x + bw / 2}" y="${base + 42}" text-anchor="middle" font-size="14" fill="#666">t=${t}s</text>`;
  });
  s += `<text x="${x0 - 10}" y="${H - 4}" font-size="15" fill="#555">crash # · moment of the crash · bar = how long kubelet waits</text>`;
  return s + '</svg>';
};

/* Điểm "có cần K8s không" — từ output 03-do-you-need-k8s.mjs. */
const thanh = (ten, diem, ket, m) => `<div style="display:grid;grid-template-columns:250px 1fr;gap:14px;align-items:center;margin:4px 0">
<div style="font-size:19px;line-height:1.25"><b>${ten}</b></div>
<div><div style="display:flex;align-items:center;gap:10px"><div style="height:30px;border-radius:6px;background:#eee;flex:1;position:relative;overflow:hidden"><div style="position:absolute;inset:0 auto 0 0;width:${Math.max(diem, 0.15) * 10}%;background:${m}"></div></div><b style="font-size:21px;color:${m};width:62px">${diem}/10</b></div>
<div style="font-size:17px;color:${m};font-weight:700;margin-top:2px">${ket}</div></div></div>`;

export const slides = lamDeck({ chuong: 'Section 0 — Why Kubernetes', bai: '0.S2', nhanBai: 'Start here 2/2' }, [
  { cover: true, t: 'Kubernetes horror stories,<br>and when you<br>do not need it', sub: 'Start here (2/2) — real outages, the operational tax,<br>and a study plan you can actually finish.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>The <b>operational tax</b> of a cluster — and why seniors refuse it on small projects</li>
<li>Two documented outages: <b>Reddit Pi-Day</b> and <b>Datadog</b> (both March 2023) — plus “silent rot”</li>
<li>Which <b>layer</b> of the cluster each failure strikes, and why lower = wider blast radius</li>
<li>A transparent scorer and <b>four gates</b>: does <i>your</i> project need Kubernetes?</li>
<li>Your study track: <b>A</b> (2–3 weeks, interviews) or <b>B</b> (6–8 weeks, full mastery)</li>
</ul>
${box('Part 1 recap', 'Desired state, self-healing, one platform over many servers. This part is the other half of the truth.', 'lam')}` },

  { t: 'Do not buy an airliner just to run errands', body: cmp(['', `${ic('box', { s: 22, m: '#fff' })} 1 VPS + Compose = a delivery van`, `${ic('cloud', { s: 22, m: '#fff' })} Kubernetes = a commercial airliner`], [
    ['Carries', 'Your app, reliably, on one machine', 'Hundreds of passengers across continents (many nodes, many teams)'],
    ['Maintenance', 'Check the oil, lock the garage', '<b>Yearly inspections</b> = cluster minor upgrades'],
    ['Checklists', 'A few habits', 'Cockpit checklists: RBAC, probes, resource limits'],
    ['Fixed cost', 'Almost none when idle', 'Fuel &amp; hangar fees even with no passengers: control plane + nodes'],
    ['Failure mode', 'Flat tire ⇒ fix it in 10 minutes', 'A tiny sensor mismatch can <b class="do">ground the whole fleet</b>'],
  ], { kw: 170, fs: 20, hm: ['#404040', G, B] }) + box('Trap — Resume-Driven Development', 'A 4-service semester project on Kubernetes “to impress”: weeks lost on ImagePullBackOff and Ingress TLS, a failed demo, and an interviewer asking <i>“Why Kubernetes for 4 services on 1 server?”</i>', 'do2') },

  { t: 'Incident 1 — Reddit “Pi-Day” (14 March 2023)', body: `
${flow([
    { t: 'Upgrade 1.23 → 1.24', s: 'production cluster', mau: B },
    { t: 'Label renamed', s: 'master → control-plane', mau: O },
    { t: 'Calico selector', s: 'still asks for “master”', mau: N },
    { t: 'Global outage', s: 'route reflection cut', mau: R },
  ], { h: 120, fs: 20 })}
${piday()}
${box('Lesson', 'Labels are <b>live production contracts</b>, not documentation. Audit every add-on (CNI, Ingress, monitoring) against deprecation notes in <b>staging</b> first.', 'xanh')}` },

  { t: 'Reproducing Pi-Day from a real YAML file', body: two(
    yml(`apiVersion: v1
kind: Node
metadata:
  name: cp-node-1
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: cni-route-reflector-config
data:
  nodeSelectorKey: "node-role.kubernetes.io/master"`, { hl: [7, 14], sm: true }),
    `<p style="margin:0;font-size:21px"><code>01-piday-label-sim.mjs</code> parses <b>3 Nodes</b> (cp-node-1…3, new 1.24 label) + a <b>mock ConfigMap</b> that still selects the old label.</p>
${cmp(['Cluster', 'Nodes matched'], [
      ['1.23 — before', '<span class="xanh">3/3</span>'],
      ['1.24 — after upgrade', '<span class="do">0/3 ⇒ incident alert</span>'],
      ['1.24 — selector fixed', '<span class="xanh">3/3 ⇒ recovered</span>'],
    ], { fs: 20, hm: ['#404040', B] })}
${box('The scary part', 'No YAML syntax error, <code>kubectl apply</code> accepts it — yet 0/3 is enough to break routing.', 'do2')}`) + `<p class="nho" style="margin:0">Mock for teaching: real Calico uses its own resources (e.g. BGPPeer + nodeSelector).</p>` },

  { t: 'Incident 2 — Datadog multi-region (8 March 2023)', body: `
${flow([
    { t: 'OS auto-update', s: 'systemd v249 · Ubuntu 22.04', mau: B },
    { t: 'At the same time', s: 'on many VMs, 06:00 UTC', mau: O },
    { t: 'systemd-networkd', s: 'restarts, flushes routes', mau: N },
    { t: 'Cilium routes gone', s: 'Pods &amp; nodes cut off', mau: R },
  ], { h: 130, fs: 20 })}
${two(box('Lesson', 'Kubernetes does <b>not replace Linux</b> — it lives on top of VMs, kernels and network plugins. A routine OS patch can knock out healthy nodes in several regions <b>in the same minute</b>.', 'do2'),
      box('What production teams do', 'No uncontrolled bulk OS updates on workers. Roll new node images <b>one node group / zone at a time</b> with <code>kubectl cordon</code> + <code>kubectl drain</code>.', 'xanh'))}
<p style="margin:0;font-size:20px;font-weight:700;color:#404040">Anatomy shared by both March 2023 outages:</p>
${icards([
    ['bolt', 'Trigger', 'One small layer mismatch: a renamed label (Pi-Day) or an OS patch (Datadog).', O],
    ['net', 'Blast zone', 'Cluster CNI routing collapses — Pod-to-Pod and node-to-node at once.', R],
    ['sync', 'Secondary risk', '<i>Hypothetical:</i> control loops keep acting on failed checks ⇒ harder recovery without runbooks.', B],
  ], 3)}` },

  { t: 'Incident 3 — “silent rot”: nothing explodes, risk grows', to: true, body: icards([
    ['door', 'Ingress NGINX retired', 'Notice 11 Nov 2025; maintenance ended <b>March 2026</b> — no releases, no security patches. It keeps running silently. New projects: <b>Gateway API</b>.', R],
    ['clock', '~1-year support per minor', '1.35 → 28/02/2027 · 1.36 → 28/06/2027 · 1.37 → 28/10/2027. Ignore a cluster for a year ⇒ no fixes + risky multi-hop upgrades.', O],
    ['shield', 'Unpatched API server', 'CVE-2018-1002105 (issue #71411): one bug in the single front door affects the <b>whole cluster</b>.', B],
    ['key', 'Secret ≠ encryption', 'Secrets are <b>base64</b> — anyone can decode it — and stored <b>unencrypted in etcd</b> by default (hardening: Lesson 4.2).', N],
  ], 2) + box('Defense: stage · audit · isolate', 'Test every minor upgrade and OS image in staging, audit deprecated labels/APIs, roll node updates gradually across failure domains.', 'xanh') },

  { t: 'Five common failure families', body: cmp(['Family', 'What typically goes wrong', 'Learn to prevent'], [
    ['Upgrade &amp; deprecation drift', 'Removed APIs, renamed node labels (Pi-Day), kubectl/cluster skew beyond ±1 minor', 'this lesson · 10.1'],
    ['CNI networking &amp; DNS', 'Flushed CNI routes (Datadog), broken inter-node routing, DNS failures', '3.2 · 9.4'],
    ['Missing limits / OOM', 'No memory limit ⇒ OOMKilled, exit <b>137</b> = 128 + 9 (SIGKILL), pressure on shared nodes', '6.2'],
    ['Self-inflicted probe loops', 'Liveness checks a slow dependency ⇒ kubelet restarts healthy API Pods', '6.1'],
    ['Stateful / etcd / security', 'DB without tested restores, exposed apiserver, wide-open RBAC, flat Pod network', '5.3 · 8.1 · 8.2'],
  ], { kw: 270, fs: 21, hm: ['#404040', O, G] }) + `<p class="nho" style="margin:0">Author’s synthesis from real postmortems (e.g. k8s.af) — a study guide, not an official taxonomy.</p>` },

  { t: 'Which layer does each outage strike?', to: true, body: `
${layers([
    { t: '4 · Workloads', s: 'Pods · kubelet — CrashLoopBackOff, OOMKilled (137), bad readinessProbe — usually <b>one service</b>', i: 'pod', mau: G },
    { t: '3 · Control plane', s: 'CVE-2018-1002105, lost etcd quorum (more than half must agree), EOL skew — blocks deploys &amp; healing', i: 'gear', mau: B },
    { t: '2 · Networking', s: 'CNI · kube-proxy · CoreDNS — <b>Pi-Day</b> Calico label mismatch cuts traffic for all services', i: 'net', mau: O },
    { t: '1 · Host OS', s: 'Linux · systemd · VM · disk — <b>Datadog</b> route flush, full disk ⇒ Pod eviction', i: 'server', mau: R },
  ], { thut: 0 })}
<div style="display:flex;align-items:center;gap:14px;font-size:23px">${ic('warn', { s: 38, m: R })}<span>The <b>lower</b> the layer that breaks, the <b>wider</b> the blast radius — Layer 1 pulls the floor out from under Kubernetes itself.</span></div>` },

  { t: 'What if…? Two myths about “unbreakable”', body: vsd(
    `<div style="display:flex;gap:10px;align-items:center;font-size:21px;font-weight:700">${ic('server', { s: 30, m: R })} A worker node loses power</div>
<p style="font-size:22px;margin:8px 0">Not replaced in one second:</p>
${steps(['No heartbeats ⇒ <b>NotReady/unreachable</b> (tens of seconds)', 'Pods tolerate it for <b>tolerationSeconds=300</b>', 'Then evicted and recreated by the ReplicaSet'])}
<p style="font-size:22px;margin:8px 0 0">With <code>replicas: 1</code> ⇒ app down for <b class="do">over 5 minutes</b>.</p>`,
    `<div style="display:flex;gap:10px;align-items:center;font-size:21px;font-weight:700">${ic('cloud', { s: 30, m: R })} Kubernetes on one single VPS</div>
<p style="font-size:22px;margin:8px 0">“Our project uses Kubernetes!”</p>
${steps(['VPS dies, disk fills or reboots', 'Control plane <b>and</b> workloads go down together', 'You paid RAM for etcd, apiserver, scheduler, CoreDNS, CNI…'])}
<p style="font-size:22px;margin:8px 0 0">Result: <b class="do">zero high availability</b>, more complexity.</p>`,
    '✗ Myth: replaced instantly', '✗ Myth: one-node cluster is HA') + box('Real high availability', 'Several replicas <b>spread across several nodes</b> — so while one node waits out its 5 minutes, the others keep serving.', 'xanh') },

  { t: 'CrashLoopBackOff — demo day, minute by minute', body: two(backoff(),
    `<p style="margin:0;font-size:21px">Simulated from <code>labflow-api-crash.yaml</code> (2 replicas, <code>node:22-alpine</code>, readinessProbe <code>/readyz</code>): the image crashes <b>2 s</b> after each start.</p>
${box('Read the bars', 'Wait doubles 10 → 20 → 40 → 80 → 160 s, then sticks at <b>300 s</b> from crash #6 (t=322 s). After 7 crashes: <b>924 s ≈ 15.4 min</b>.', '')}
${box('Reset rule · demo day', 'Backoff resets to 10 s only after <b>600 s</b> stable. So read <code>kubectl logs --previous</code> and roll back — do not wait.', 'xanh')}`, 'r64') },

  { t: 'Do you need Kubernetes? A transparent scorer', body: two(
    cmp(['Criterion', 'Points'], [
      ['≥ 3 independent teams', '+2'],
      ['≥ 10 services (6–9: +1)', '+2 / +1'],
      ['Survive a dead node', '+2'],
      ['Autoscale across nodes', '+2'],
      ['Ops people / managed budget', '+2'],
    ], { fs: 20, hm: ['#404040', O] }),
    thanh('SWP391 LabFlow<br><span style="font-weight:400;font-size:16px">4 students · 1 semester · 4 services</span>', 0, 'Do not use K8s → Compose on 1 VPS', R) +
    thanh('cuongthai.com today<br><span style="font-weight:400;font-size:16px">1 operator · 1 VPS · 6 GB</span>', 0, 'Do not use K8s → Compose on 1 VPS', R) +
    thanh('Small startup<br><span style="font-weight:400;font-size:16px">2 teams · 6 services · paying users</span>', 3, 'Not yet → PaaS or 2 servers + LB', O) +
    thanh('Large product / outsourcing<br><span style="font-weight:400;font-size:16px">5 teams · 24 services</span>', 10, 'Recommended → managed K8s + GitOps', G), 'r46') + box('Verdict thresholds (max 10)', '<b>≤ 2</b> ⇒ do not use K8s · <b>3–5</b> or no ops budget ⇒ not yet needed · <b>≥ 6</b> + ops budget ⇒ managed Kubernetes + GitOps. The author’s heuristic for self-assessment — <b>not</b> an industry standard.', 'lam') },

  { t: 'Four gates before you choose Kubernetes', body: layers([
    { t: 'Gate 1', s: '<b>Does 1 VPS + Compose fit?</b> 1–2 small teams, &lt; 6 services, fits one server ⇒ stay on Compose (+ smoke-test &amp; backups)', i: 'server', mau: G },
    { t: 'Gate 2', s: '<b>Want zero server admin?</b> No time for nginx, TLS, SSH deploys ⇒ a <b>paid</b> small PaaS plan (free tiers sleep before demo day)', i: 'cloud', mau: B },
    { t: 'Gate 3', s: '<b>True multi-node + multi-team?</b> 3+ teams, 10+ services, survive a dead VM, burst autoscaling ⇒ Kubernetes is justified', i: 'net', mau: O },
    { t: 'Gate 4', s: '<b>Ops capacity?</b> Yes ⇒ <b>managed</b> EKS/GKE/AKS + GitOps; your team still owns yearly upgrades &amp; observability', i: 'helm', mau: N },
  ], { thut: 28 }) + box('Trap — “self-host a control plane on one cheap VPS”', 'kubeadm on one VPS = still a single point of failure, plus <b>you</b> own etcd snapshots, certificate rotation, CNI and yearly upgrades.', 'do2') },

  { t: 'Incidents Kubernetes would NOT have prevented', body: cmp(['Real incident', 'K8s stops it?', 'What actually prevents it'], [
    ['02/07 — stale build, <code>/api/v1/gifs</code> 404', '<span class="do">No</span> — a 404 route still passes <code>/healthz</code>', 'Post-deploy smoke-test of core routes'],
    ['23/09 — script pushed HEAD, 26 undeployed commits leaked', '<span class="do">No</span> — it deploys containers, not Git discipline', 'Pin the exact commit SHA at the start'],
    ['10/10 — local tests used real R2 keys, real emails sent', '<span class="do">No</span> — cannot stop a laptop holding prod credentials', 'Dev/prod credential split + sandbox mode'],
    ['18/08 — wrong Dockerfile, ~7 min of 502', '<span class="lam">Only with a readinessProbe</span>', 'CI startup smoke check + strict readiness'],
  ], { kw: 330, fs: 19.5, hm: ['#404040', R, G] }) + box('Conclusion', 'One operator, one 6 GB VPS ⇒ Docker Compose stays the sharper, lower-risk tool. Learn Kubernetes here for multi-node systems at work.', 'xanh') },

  { t: 'On your kind cluster (after 0.1): see the overhead', body: sh(`# 1. client vs API server version (warns if skew > 1 minor)
$ kubectl version
# 2. node labels: control-plane, not master
$ kubectl get nodes --show-labels
# 3. system Pods Kubernetes runs just to keep itself alive
$ kubectl get pods -n kube-system`) + `
<p style="margin:0;font-size:21px">Expected in <code>kube-system</code> — all <b>Running</b>, READY <b>1/1</b>, before your own app even exists:</p>
${icards([
    ['db', 'etcd', '', G], ['door', 'kube-apiserver', '', B], ['sync', 'controller-manager', '', B],
    ['target', 'kube-scheduler', '', B], ['search', 'coredns', '', O], ['net', 'kube-proxy · kindnet', '', N],
  ], 3)}
<p class="nho" style="margin:0">Not run in this lesson (no cluster on the authoring machine). Done when you can name ≥ 5 system Pods and see the <code>control-plane</code> label.</p>` },

  { t: 'Your study plan — pick a track', body: cmp(['Track', 'Who it fits', 'Focus', 'Pace'], [
    ['A · OJT / junior interview', 'Internship interviews in a few weeks; debug dev/staging Pods', 'Sec 0 → Ch 1–2 → 3.1–3.3 → 4.1–4.2 → 6.1, 6.2, 6.4 → 9.1 → 10.3', '2–3 weeks<br>45–60 min/day'],
    ['B · Full production mastery', 'DevOps/SRE/backend roles; full LabFlow capstone', 'All chapters 0 → 11, every Lab + Milestone + Quiz', '6–8 weeks<br>1–2 ch/week'],
  ], { kw: 200, fs: 19.5, hm: ['#404040', O, B, G] }) + `
${steps(['Run the local <b>Node simulation</b> first — see the rule without cluster friction', 'Run the kind commands and <b>break one thing on purpose</b> (wrong tag, wrong label, deleted Pod)', 'Write a <b>5-line runbook note</b> after each chapter'])}
${box('Trap', 'Reading all chapters passively without breaking a single Pod ⇒ the first real <code>CrashLoopBackOff</code> in OJT feels terrifying.', 'do2')}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Did your 4-person project use Kubernetes?', '“No — Compose on one VPS; we practiced K8s on kind. 4 services, 1 server: overhead, zero HA.”'],
    ['Intern → 1 yr', 'When move from Compose to K8s?', 'Several teams/services, survive a dead node, autoscale across nodes, budget for <b>managed</b> K8s.'],
    ['1–2 yrs', 'CrashLoopBackOff after a deploy?', '10 → 300 s backoff, reset after 10 min stable. <code>describe pod</code>, <code>logs --previous</code>, roll back.'],
    ['3+ yrs / SRE', 'How can an upgrade cause a wide outage?', 'Pi-Day label rename, Datadog route flush ⇒ audit deprecations, staging mirror, gradual node pools + PDBs.'],
  ], { kw: 150, fs: 19, hm: ['#404040', O, G] }) + box('Common mistake', '“We skipped it because it was too hard” — or “zero-downtime and auto-restart alone justify K8s” (Compose already restarts with <code>restart: unless-stopped</code>).', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Kubernetes is an <b>airliner</b>: multi-node, multi-team scale for a permanent operational tax</li>
<li>Small mismatches cascade: <b>Pi-Day</b> (renamed label → Calico) and <b>Datadog</b> (systemd → Cilium routes)</li>
<li>Silent rot: ~1-year support per minor, unpatched apiserver, base64 Secrets, Ingress NGINX retired</li>
<li>SWP391 and cuongthai.com: <b>Compose + smoke-tests + backups</b> beats a one-node cluster</li>
<li>Pick <b>Track A</b> (2–3 weeks) or <b>Track B</b> (6–8 weeks)</li>
</ul>
${box('Next', '<b>Lesson 0.1</b> — build your local multi-node cluster with kind.', 'lam')}` },
]);
