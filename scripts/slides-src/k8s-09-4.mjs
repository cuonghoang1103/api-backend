/**
 * k8s-09-4 — Kubernetes · Chapter 9 · Lesson 9.4 "Classic incidents" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s09-observability-and-debugging.mjs › k8s-9-4-su-co.
 * Output 01-manifest (tên tệp/đối tượng + ResourceQuota kubectl --dry-run=client thật) chép nguyên (dòng lệnh dài ngắt dòng, có ghi).
 * 02 (đếm IP), 03 (hết IP), 04 (đầy đĩa), 05 (DNS mất gói), 06 (keep-alive), 07 (musl/glibc đo thật trong docker) in TIẾNG VIỆT
 * ⇒ vẽ lại thành bảng/hình tiếng Anh đúng số, ghi "Vietnamese output translated". Lệnh trên cụm kind bài ghi "Not run" ⇒
 * terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, sh, yml, two, box, c, ic, icards, cmp, flow, layers, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-09-4', code: 'K8S 9.4', title: 'Classic incidents', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const REF = 'reference — kind cluster (not run in the lesson)';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const tl = (x, y, lines, { fs = 16, fw = 400, fill = '#333', anc = 'middle', lh = 1.22, mono = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${fs}" font-weight="${fw}" fill="${fill}"${mono ? ' font-family="Menlo,monospace"' : ''}>` +
  lines.map((l, k) => `<tspan x="${x}" dy="${k ? fs * lh : 0}">${l}</tspan>`).join('') + '</text>';

/* Dải cụm chia lát cho node; một lát /24 với maxPods 110. */
const plots = () => {
  const W = 1110, H = 262;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('p94')}</defs>`;
  s += tl(0, 18, ['cluster range 10.244.0.0/16 (kind default) — 65,536 addresses, cut into /24 slices'], { fs: 16, fw: 800, fill: B, anc: 'start' });
  const n = 12, sw = (W - 120) / n;
  for (let i = 0; i < n; i++) {
    const x = i * sw, used = i < 3;
    s += `<rect x="${x + 2}" y="30" width="${sw - 4}" height="46" rx="6" fill="${used ? G + '22' : '#f4f4f4'}" stroke="${used ? G : '#bbb'}" stroke-width="1.8"/>`;
    s += tl(x + sw / 2, 52, [used ? `node-${i + 1}` : 'free'], { fs: 14, fw: 700, fill: used ? G : '#999' }) + tl(x + sw / 2, 69, ['/24'], { fs: 12.5, fill: '#666', mono: true });
  }
  s += tl(W - 56, 60, ['… 256', 'slices'], { fs: 15, fw: 800, fill: '#666' });
  s += `<path d="M${sw / 2},78 L${sw / 2},96 L210,104" fill="none" stroke="${N}" stroke-width="2" stroke-dasharray="5 4"/>`;
  // zoom of one slice: 256 cells
  const cw = 17, cols = 32, x0 = 0, y0 = 108;
  for (let k = 0; k < 256; k++) {
    const cx = x0 + (k % cols) * cw, cy = y0 + Math.floor(k / cols) * cw, f = k < 110 ? G : k < 253 ? '#f3c58f' : '#999';
    s += `<rect x="${cx}" y="${cy}" width="${cw - 2}" height="${cw - 2}" rx="2" fill="${f}"/>`;
  }
  const lx = cols * cw + 26;
  s += `<rect x="${lx}" y="112" width="18" height="18" rx="3" fill="${G}"/>` + tl(lx + 28, 126, ['110 — maxPods: the most Pods this node may run'], { fs: 16, fw: 700, fill: G, anc: 'start' });
  s += `<rect x="${lx}" y="146" width="18" height="18" rx="3" fill="#f3c58f"/>` + tl(lx + 28, 160, ['held by the node, never usable for Pods'], { fs: 16, fw: 700, fill: N, anc: 'start' });
  s += `<rect x="${lx}" y="180" width="18" height="18" rx="3" fill="#999"/>` + tl(lx + 28, 194, ['network, broadcast, gateway (host-local IPAM)'], { fs: 16, fw: 700, fill: '#666', anc: 'start' });
  s += tl(lx, 236, ['Like plots of land: once the plots are gone you cannot', 'build another house, even if each plot has empty space.'], { fs: 15, fill: '#555', anc: 'start' });
  return s + '</svg>';
};

/* Đĩa node theo bước — đúng số 04-day-dia.mjs. */
const diskChart = () => {
  const W = 600, H = 330, x0 = 54, y0 = 290, X = (st) => x0 + st * 98, Yp = (p) => y0 - (p - 40) * 4.3;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  [50, 60, 70, 80, 90, 100].forEach((p) => { s += `<line x1="${x0}" y1="${Yp(p)}" x2="${W - 10}" y2="${Yp(p)}" stroke="#eee"/><text x="${x0 - 8}" y="${Yp(p) + 5}" text-anchor="end" font-size="13" fill="#777">${p}%</text>`; });
  s += `<rect x="${x0}" y="${Yp(100)}" width="${W - 10 - x0}" height="${Yp(90) - Yp(100)}" fill="${R}14"/>`;
  s += `<line x1="${x0}" y1="${Yp(90)}" x2="${W - 10}" y2="${Yp(90)}" stroke="${R}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="${x0 + 6}" y="${Yp(90) - 6}" font-size="13" font-weight="700" fill="${R}">free &lt; 10% ⇒ DiskPressure</text>`;
  [0, 1, 2, 3, 4, 5].forEach((st) => { s += `<text x="${X(st)}" y="${y0 + 20}" text-anchor="middle" font-size="13" fill="#777">step ${st}</text>`; });
  const A = [[0, 71], [1, 79], [2, 87], [2, 75], [3, 83], [4, 91], [5, 97], [5, 53]];
  s += `<polyline points="${A.map(([a, b]) => `${X(a)},${Yp(b)}`).join(' ')}" fill="none" stroke="${O}" stroke-width="3"/>`;
  A.forEach(([a, b]) => { s += `<circle cx="${X(a)}" cy="${Yp(b)}" r="4.5" fill="${O}"/>`; });
  const Bl = [[0, 71], [1, 79], [1, 67]];
  s += `<polyline points="${Bl.map(([a, b]) => `${X(a) - 4},${Yp(b)}`).join(' ')}" fill="none" stroke="${G}" stroke-width="3" stroke-dasharray="6 4"/>`;
  s += tl(X(2) + 8, Yp(70), ['GC images v6, v5', '−12 GiB'], { fs: 13, fw: 700, fill: N, anc: 'start' });
  s += tl(X(4) + 8, Yp(84), ['+ dead', 'containers'], { fs: 12.5, fw: 700, fill: N, anc: 'start' });
  s += tl(X(5) - 8, Yp(60), ['evict', 'xuat-bao-cao', '−44 GiB'], { fs: 13, fw: 700, fill: R, anc: 'end' });
  s += tl(X(1) + 8, Yp(64), ['B: over its own limit', '⇒ only that Pod evicted'], { fs: 13, fw: 700, fill: G, anc: 'start' });
  s += `<text x="${x0}" y="${H - 2}" font-size="13" fill="#777"><tspan fill="${O}" font-weight="800">— A: no limit</tspan>   <tspan fill="${G}" font-weight="800">- - B: limit 10 GiB</tspan>   (100 GiB node)</text>`;
  return s + '</svg>';
};

/* A và AAAA đi cùng nhau, AAAA mất — glibc chờ 5 s, musl gửi lại ở 2,5 s. */
const dnsTl = () => {
  const W = 1110, H = 182, x0 = 210, X = (t) => x0 + t * 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('d94', B)}</defs>`;
  const lane = (y, name, sub, resend, m) => {
    let t = tl(0, y + 6, [name], { fs: 17, fw: 800, fill: m, anc: 'start' }) + tl(0, y + 26, [sub], { fs: 13.5, fill: '#666', anc: 'start' });
    t += `<line x1="${X(0)}" y1="${y}" x2="${X(5.6)}" y2="${y}" stroke="#ddd" stroke-width="10" stroke-linecap="round"/>`;
    t += `<line x1="${X(0)}" y1="${y}" x2="${X(resend)}" y2="${y}" stroke="${m}44" stroke-width="10" stroke-linecap="round"/>`;
    t += `<circle cx="${X(0)}" cy="${y}" r="9" fill="${B}"/>` + tl(X(0), y - 16, ['A + AAAA sent'], { fs: 13, fw: 700, fill: B });
    t += `<text x="${X(0.35)}" y="${y + 26}" font-size="13" fill="${G}" font-weight="700">A answered at once</text>`;
    t += `<text x="${X(0.35)}" y="${y - 12}" font-size="13" fill="${R}" font-weight="700">AAAA answer lost ✗</text>`;
    t += `<circle cx="${X(resend)}" cy="${y}" r="10" fill="${m}"/>` + tl(X(resend), y - 16, [`resend at ${resend} s`], { fs: 14, fw: 800, fill: m });
    t += tl(X(resend), y + 28, [`done ≈ ${resend} s slower`], { fs: 14, fw: 700, fill: '#444' });
    return t;
  };
  s += lane(46, 'glibc', 'node:22-slim', 5, R) + lane(128, 'musl', 'node:22-alpine', 2.5, O);
  [0, 1, 2, 3, 4, 5].forEach((t) => { s += `<text x="${X(t)}" y="${H - 2}" text-anchor="middle" font-size="12.5" fill="#999">${t} s</text>`; });
  return s + '</svg>';
};

const ok = '<span class="xanh">ok</span>';

export const slides = lamDeck({ chuong: 'Chapter 9 — Observability, debugging', bai: '9.4' }, [
  { cover: true, t: 'Classic incidents', sub: 'Three things the whole cluster shares run out easily:<br>Pod IPs, node disk — and the DNS operator.' },

  { t: 'What you will get from this lesson', body: `
${icards([
    ['net', '1 · Out of IPs', 'New Pods sit in <b>ContainerCreating</b> or Pending; old Pods keep running normally.', B],
    ['db', '2 · Node disk full', 'Pods are <b>Evicted</b>; the node carries <b>DiskPressure</b> and accepts no new Pods.', O],
    ['clock', '3 · Slow DNS', 'Nothing turns red. Only now and then a request is <b>a few seconds</b> slower.', R],
  ], 3)}
${flow([
    { t: 'controller-manager', s: 'gives each node a podCIDR', mau: B },
    { t: 'scheduler', s: 'counts maxPods, NOT IPs', mau: O },
    { t: 'kubelet', s: 'disk, eviction, resolv.conf', mau: N },
    { t: 'CNI + IPAM', s: 'hands out addresses', mau: G },
    { t: 'CoreDNS', s: '+ kube-proxy → kube-dns', mau: P },
  ], { h: 104, fs: 18 })}
${box('Picture it: a restaurant chain', 'Every table needs a <b>number</b> (IP), every branch shares one <b>storeroom</b> (node disk), calls go through the <b>switchboard</b> (DNS). The fault is rarely in the Pod that complains — it just arrived <b>after</b> the shared thing ran out.', 'lam')}` },

  { t: 'Out of IPs: where Pod addresses come from', body: `
${plots()}
${cmp(['Number', 'Documented default', 'What it decides'], [
    ['kind cluster range', '<code>10.244.0.0/16</code>', 'Total number of Pod addresses'],
    ['--node-cidr-mask-size', '/24 (IPv4) = 256 addresses', 'Slice size per node ⇒ the maximum number of nodes'],
    ['kubelet maxPods', '110', 'Maximum Pods on one node'],
  ], { fs: 17.5, kw: 230, hm: ['#404040', B, G] })}` },

  { t: 'Program 02: count the addresses first', body: `
${cmp(['Scenario', 'kind-mac-dinh', 'dai-cum-nho', 'chia-lat-nho-hon'], [
    ['range · slice · maxPods', '10.244.0.0/16 · /24 · 110', '10.20.0.0/20 · /24 · 110', '10.20.0.0/20 · /26 · 32'],
    ['slices = max nodes', '256', '<b class="do">16</b>', '64'],
    ['IPs handed out per node', '253', '253', '61'],
    ['max Pods per node', '110', '110', '32'],
    ['max Pods in the cluster', '28160', '1760', '2048'],
    ['held but unusable / node', '146', '146', '32'],
  ], { fs: 17, kw: 240, hm: ['#404040', B, R, G] })}
<p class="cap" style="margin:0">CALCULATION (assumed numbers in kich-ban-ip.yaml; IPv4, host-local IPAM) — ${TR}. AWS keeps 5 addresses per subnet: <code>10.0.1.0/24</code> → 251 usable, <code>10.0.2.0/20</code> → 4091.</p>
${icards([
    ['warn', 'A /20 in /24 slices', 'Enough for only <b>16 nodes</b>: the 17th has no slice.', R],
    ['box', '110 Pods, 256 held', 'A node holds its <b>whole slice</b> whatever maxPods says.', O],
    ['layers', 'Smaller slices', 'More nodes, fewer Pods per node. Decide <b>before</b> building.', G],
  ], 3)}` },

  { t: 'Running out of IPs: two different states', body: `
${flow([
    { t: '1 · scheduler', s: 'no room under maxPods ⇒ Pending', mau: O },
    { t: '2 · kubelet: sandbox', s: 'the Pod’s network “shell”', mau: B },
    { t: '3 · IPAM: no address', s: '⇒ stuck in ContainerCreating', mau: R },
  ], { h: 106, fs: 19 })}
${two(cmp(['Program 03', 'maxPods=20', 'maxPods=16'], [
    ['Running', '24', '24'],
    ['ContainerCreating<br>(no IP)', '<b class="do">6</b>', '2'],
    ['Pending<br>(maxPods full)', '0', '4'],
    ['node-a / node-b', '18/20 Pods,<br>0 IP left', '16/16 Pods,<br>0 IP left'],
  ], { fs: 16.5, kw: 150, hm: ['#404040', R, O] }) + `<p class="cap" style="margin:0">SIMULATION (2 nodes × /28 = 13 usable each; 30 replicas wanted) — ${TR}.</p>`,
      box('Trap — raise maxPods', 'maxPods is only a <b>ceiling on the Pod count</b>; it creates no addresses. Raising it on an exhausted slice turns Pending into ContainerCreating. Fix: add nodes (if slices are left), run fewer Pods, or rebuild with a wider range.', 'do2') +
      box('Event to look for', '<code>FailedCreatePodSandBox</code> — with host-local: “no IP addresses available in range set”.', 'lam'), 'r46')}
<p class="cap" style="margin:0">Services take addresses from their own range (kind: <code>10.96.0.0/16</code>) — when it runs out, the error appears when creating a <b>Service</b>.</p>` },

  { t: 'A rolling update needs one spare IP', body: `
${two(cmp(['maxSurge=1, maxUnavailable=0', 'delete old', 'create', 'old', 'new Ready', 'new stuck'], [
    ['round 1', '0', '1', '24', '0', '<b class="do">1</b>'],
    ['round 2', '0', '0', '24', '0', '<b class="do">1</b>'],
  ], { fs: 16.5, kw: 230, hm: ['#404040', B, B, B, G, R] }),
      cmp(['maxSurge=0, maxUnavailable=1', 'delete old', 'create', 'old', 'new Ready', 'new stuck'], [
    ['round 1', '1', '1', '23', '1', '0'],
    ['round 2', '1', '1', '22', '2', '0'],
    ['round 3', '1', '1', '21', '3', '0'],
  ], { fs: 16.5, kw: 230, hm: ['#404040', B, B, B, G, R] }))}
<p class="cap" style="margin:0">Program 03, updating 24 replicas with 0 IPs left — SIMULATION, ${TR}. labflow.yaml uses <code>maxSurge: 1</code>, <code>maxUnavailable: 0</code>.</p>
${icards([
    ['x', 'Surge first: frozen', 'The new Pod needs an address <b>before</b> an old one may go. After <code>progressDeadlineSeconds</code> (600 s) the Deployment is marked <b>not progressing</b>.', R],
    ['sync', 'Unavailable first: moves', '<code>maxSurge: 0, maxUnavailable: 1</code> proceeds — at the price of serving with fewer replicas during the update.', G],
  ], 2)}` },

  { t: 'In the cloud: Pods take company-network IPs', to: true, body: two(
    icards([
      ['cloud', 'AWS VPC CNI on EKS', 'Each Pod gets an address from the <b>VPC itself</b>: Pods, nodes, load balancers compete for one subnet pool. Not enough ⇒ no new Pods <b>or nodes</b>.', O],
      ['list', 'Remedies AWS lists', 'Secondary ranges / new subnets for Pods, tune the warm pool, IPv6, alarm on subnet usage.', B],
    ], 1),
    box('k8s.af: “When GKE ran out of IP addresses”', 'loveholidays, 3 Feb 2020. A /16 Pod range; ~half of new Pods stayed Pending, the autoscaler said the space was exhausted. Every 110-Pod node had <b>256 addresses reserved</b> ⇒ 65,536 addresses = only <b>256 nodes</b>. They lowered maxPods on some node pools.', 'do2') +
    cmp(['From 110 down to 32 Pods', 'Slice per node', 'A /16 holds'], [
      ['GKE, new node pool', '/24 → <b>/26</b>', '<b class="xanh">1024</b> nodes'],
      ['kubeadm / kind, maxPods only', 'still /24', 'still 256'],
    ], { fs: 16.5, kw: 220, hm: ['#404040', B, G] }) +
    `<p class="cap" style="margin:0">Not a contradiction with the trap: only GKE derives the range size from max Pods.</p>`, 'r46') },

  { t: 'Node disk full: who eats the disk', body: `
${icards([
    ['box', 'Images', 'Ingredients in the storeroom.', B],
    ['file', 'Logs', '10Mi × 5 files per container.', O],
    ['layers', 'Writable layer', 'Files the app writes without a volume.', N],
    ['folder', 'emptyDir', 'Lives as long as the Pod.', P],
  ], 4)}
${cmp(['Signal the kubelet measures', 'Hard eviction (Linux default)', 'Meaning'], [
    ['nodefs.available', '&lt; 10%', 'The node’s main disk is nearly full'],
    ['nodefs.inodesFree', '&lt; 5%', 'Out of inodes (“index cards” for files) even with space left'],
    ['imagefs.available', '&lt; 15%', 'The image disk (if separate) is nearly full'],
    ['imagefs.inodesFree', '&lt; 5%', 'The same, counted in inodes'],
  ], { fs: 17.5, kw: 240, hm: ['#404040', R, B] })}
${two(box('Image garbage collection', 'Above <code>imageGCHighThresholdPercent</code> (85) the kubelet removes unused images until about <code>imageGCLowThresholdPercent</code> (80).', 'lam'),
      box('', 'One messy kitchen team fills the whole branch — and <code>kubectl logs</code> reads only the latest file: ship logs off the node (9.2).', ''))}` },

  { t: 'What the kubelet does when disk runs low', body: `
${flow([
    { t: '1 · mark the node', s: 'DiskPressure + taint NoSchedule', mau: O },
    { t: '2 · clean garbage', s: 'dead Pods, containers, images', mau: B },
    { t: '3 · evict Pods', s: 'over request → priority → excess', mau: R },
    { t: '4 · wait to settle', s: 'flag stays ~5 min, no flapping', mau: G },
  ], { h: 112, fs: 19 })}
${two(yml(`dia_gib: 100
he_dieu_hanh_gib: 30
pods:
  - ten: xuat-bao-cao
    dung_gib: 4
    request_gib: 1
    priority: 0
    tang_moi_buoc_gib: 8
  - ten: thanh-toan
    dung_gib: 3
    request_gib: 4
    priority: 1000`, { sm: true, hl: [8] }) + `<p class="cap" style="margin:0">dia.yaml (excerpt; ASSUMED node). Also: 4 images (v6, v5 unused), 2 GiB dead containers, Pods thu-vien-anh, labflow-api.</p>`,
    box('Taint', '<code>node.kubernetes.io/disk-pressure:NoSchedule</code> — a “keep out” sign: no new Pods placed there.', 'lam') +
    box('Node-pressure eviction is brutal', 'It ignores <b>PodDisruptionBudget</b> and does not wait for <code>terminationGracePeriodSeconds</code>. Your app must survive sudden death; emptyDir data is lost.', 'do2'), 'r46')}` },

  { t: 'Program 04: the disk fills — with and without a limit', body: two(
    diskChart() + `<p class="cap" style="margin:0">SIMULATION, one shared disk, only nodefs.available &lt; 10% — ${TR}.</p>`,
    cmp(['A · eviction queue', 'used / request GiB'], [
      ['1 · xuat-bao-cao', '44 / 1 ⇒ <b class="do">evicted</b>'],
      ['2 · thu-vien-anh', '9 / 0 — no request: “over” at once'],
      ['3 · labflow-api', '1 / 2'],
      ['4 · thanh-toan', '3 / 4, priority 1000'],
    ], { fs: 15.5, kw: 150, hm: [O, O] }) +
    box('A — no limit', 'GC, dead containers, then evict: <b>97% → 53%</b>. Meanwhile the <b>whole node</b> took no Pods.', 'do2') +
    box('B — limit 10 GiB', '12 &gt; 10 GiB ⇒ only <b>that Pod</b> evicted: 67%, no DiskPressure.', 'xanh'), 'r64') },

  { t: 'Guard rails first: request, limit, sizeLimit', body: two(
    yml(`resources:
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
# … volumes:
  - name: tam
    emptyDir:
      sizeLimit: 200Mi`, { sm: true, hl: [5, 8, 15] }) + `<p class="cap" style="margin:0">labflow.yaml, container api (excerpt, re-indented).</p>` +
    `<p class="cap" style="margin:0;color:#a52a1d"><b>Caveats:</b> works only if the kubelet can measure ephemeral storage; eviction comes <b>after</b> the write.</p>`,
    steps([
      '<code>requests</code>: the scheduler picks a node; the kubelet orders evictions',
      '<code>limits</code>: exceed it ⇒ the Pod is evicted',
      '<code>emptyDir.sizeLimit</code>: grows past it ⇒ evicted too',
    ]) +
    sh(`$ kubectl create quota han-muc-dia -n bai-9-4 \\
    --hard=pods=20,requests.ephemeral-storage=2Gi,limits.ephemeral-storage=6Gi \\
    --dry-run=client -o yaml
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
status: {}`, { title: 'real output of 01-manifest.mjs (command line wrapped) — a namespace budget', sm: true }), 'r37') },

  { t: 'Disk incident in progress: find the eater', body: `
${steps([
    '<b>Confirm the node</b>: <code>describe node</code> — Conditions DiskPressure=True, Taints disk-pressure, Events (STATUS Ready does not rule it out)',
    '<b>Who is on it</b>: every Pod on that node, all namespaces',
    '<b>Which Pod eats disk</b>: <code>stats/summary</code> → <code>ephemeral-storage.usedBytes</code> per Pod',
    '<b>Act through the API</b>: fix or delete the Pod — <b>and</b> its Deployment, or the new Pod keeps writing',
  ])}
${sh(`$ kubectl get nodes
$ kubectl describe node <node>
$ kubectl get pods -A -o wide --field-selector spec.nodeName=<node>
$ kubectl get --raw /api/v1/nodes/<node>/proxy/stats/summary
$ kubectl get --raw /api/v1/nodes/<node>/proxy/stats/summary \\
    | jq -r '.pods[] | [."ephemeral-storage".usedBytes // 0, .podRef.namespace, .podRef.name] | @tsv' \\
    | sort -rn | head`, { title: 'reference — not run (last line wrapped; stats/summary needs the broad nodes/proxy right: ask the platform team)', sm: true })}
${box('Trap — rm -rf under /var/lib/containerd', 'Hand deletion leaves the runtime’s records out of step with the disk. Go through the API; if needed <b>cordon + drain</b>, then clean or replace the node. Pods add up to far less? Suspect images or system logs.', 'do2')}` },

  { t: 'Slow DNS: the 5-second number', body: `
${dnsTl()}
${cmp(['Configuration', 'glibc (node:22-slim)', 'musl (node:22-alpine)'], [
    ['What <code>timeout</code> means', 'Wait for <b>one</b> send', '<b>Total</b> waiting time'],
    ['Default, 1 packet lost', '≈ <b>5 s</b> slower', '≈ <b>2.5 s</b> slower'],
    ['timeout:2 attempts:3, 1 lost', '≈ 2 s slower', '≈ 0.67 s slower'],
    ['timeout:2 attempts:3, always lost', '6 s in the run below', 'gives up after ≈ 2 s'],
  ], { fs: 17, kw: 300, hm: ['#404040', R, O] })}
<p class="cap" style="margin:0">glibc default: <code>timeout 5</code>, <code>attempts 2</code>. Issue kubernetes/kubernetes#56903 (Dec 2017): “5 seconds almost always means a dropped packet”; some blame a <b>conntrack</b> race when A and AAAA travel together — an opinion, not a verdict.</p>` },

  { t: 'Measured: musl vs glibc, and real packets', body: two(
    cmp(['07-musl-glibc (docker, no network)', 'musl', 'glibc'], [
      ['default · 1 AAAA lost', 'ok after <b>2.5 s</b><br><span class="nho" style="font-size:14px">server got AAAA at 0.0, 2.6</span>', 'ok after <b>5.0 s</b><br><span class="nho" style="font-size:14px">0.0, 5.1</span>'],
      ['default · AAAA always lost', '<b class="do">EAI_AGAIN</b> after 5.0 s<br><span class="nho" style="font-size:14px">0.0, 2.5</span>', 'ok after <b class="do">15.0 s</b><br><span class="nho" style="font-size:14px">0.0, 5.0, 10.0</span>'],
      ['timeout:2 attempts:3 · 1 lost', 'ok after 0.7 s', 'ok after 2.0 s'],
      ['timeout:2 attempts:3 · always lost', '<b class="do">EAI_AGAIN</b> after 2.0 s', 'ok after 6.0 s'],
    ], { fs: 15, kw: 200, hm: ['#404040', O, R] }) + `<p class="cap" style="margin:0">Real run 9 Dec 2026 (Docker 29.8.0, arm64, Node 22.23.5, musl 1.2.6, glibc 2.36) — ${TR}.</p>`,
    cmp(['05-dns-mat-goi (timeout 1000 ms)', 'A', 'AAAA', 'app waits'], [
      ['1 · no loss', '2 ms', '2 ms', '2 ms'],
      ['2 · 1 AAAA answer lost', '0 ms', '1002 ms', '<b>1002 ms</b>'],
      ['3 · AAAA always lost', '0 ms', '<span class="do">ETIMEOUT</span> 3005 ms', '<b class="do">3006 ms</b>'],
    ], { fs: 15, kw: 150, hm: ['#404040', G, R, B] }) + `<p class="cap" style="margin:0">Fake DNS server, real packets (macOS arm64, Node 26.8.1) — ${TR}.</p>` +
    box('Read it', 'The app waits for <b>both</b> answers ⇒ as slow as the lost one. On Alpine do not filter only for 5 s: look for <b>≈ 2.5 s</b> (or ≈ 0.7 s) and <b>EAI_AGAIN</b>.', 'lam')) },

  { t: 'Is it really DNS? Separate the causes', body: two(
    layers([
      { t: '1 · Only sometimes?', s: 'nearly fixed delay (glibc ≈ 5 s, musl ≈ 2.5 s) ⇒ lost packet + resend', i: 'clock', mau: R },
      { t: '2 · Always, under load?', s: 'CoreDNS throttled, OOMKilled, restarting? (6.2)', i: 'cpu', mau: O },
      { t: '3 · Only outside names?', s: 'ndots multiplies queries (3.2), or upstream DNS slow', i: 'cloud', mau: B },
      { t: '4 · Only one Node app?', s: 'dns.lookup uses libuv’s pool (4 threads): hung lookups queue other work', i: 'box', mau: P },
      { t: '5 · Only one node’s Pods?', s: 'the node: network, conntrack, kube-proxy', i: 'server', mau: N },
    ]),
    cmp(['06-giu-ket-noi (real HTTP server)', 'name lookups'], [
      ['keepAlive=false · 20 requests', '<b class="do">20</b>'],
      ['keepAlive=true · 20 requests', '<b class="xanh">1</b>'],
    ], { fs: 16.5, kw: 240, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">${TR}. Downside: long-lived connections rebalance poorly onto new Pods (3.1).</p>` +
    box('Measure first', '<code>do-dns.mjs</code> times <code>dns.lookup</code> — the path a Node app takes — and counts lookups over 500 ms and over 1 s.', 'lam'), 'r64') },

  { t: 'Fixing slow DNS, cheapest first', body: two(
    yml(`spec:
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
      image: node:22-alpine`, { sm: true, hl: [2] }) + `<p class="cap" style="margin:0">dns-pod.yaml, Pod <code>do-dns-chinh</code> — options written straight into <code>/etc/resolv.conf</code>.</p>`,
    steps([
      '<b>Measure</b> — p95, slowest, counts over 500 ms / 1 s',
      '<b>Ask less</b> — keep-alive: 20 requests, 1 lookup',
      '<b>Tune one Pod</b> — dnsConfig; a lost packet costs less, but a slow server is asked again sooner; on musl &gt; 2 s becomes an error',
      '<b>Cluster level</b> — NodeLocal DNSCache (skips DNAT + conntrack); enough CoreDNS memory, replicas, monitoring',
    ]) +
    box('Trap — retry at once, many times', 'Each retry throws another query at a struggling CoreDNS — the spiral of the Zalando incident (3.2). Retries need a <b>limit</b> and <b>growing gaps</b>. <code>single-request-reopen</code> is glibc only.', 'do2'), 'r37') },

  { t: 'Try it on your kind cluster', body: `
${cmp(['Part', 'Key commands (reference — not run)', 'You should see'], [
    ['A · out of room', '<code>kind create cluster --config …/kind-it-ip.yaml</code> (maxPods 12) · apply nhieu-pod (15 replicas) · <code>describe pods | grep -i "too many pods"</code>', 'podCIDR per node, “12”; some Running, rest <b>Pending</b>, FailedScheduling “Too many pods”; kube-proxy + kindnet use slots too'],
    ['B · disk ceiling', 'apply labflow.yaml + ghi-day.yaml (120 MiB vs limit 50Mi; 60 MiB vs sizeLimit 20Mi) · <code>get events --field-selector reason=Evicted</code>', 'Both ghi-… Pods <b>Evicted</b> (ephemeral storage over limit · volume cache over sizeLimit); labflow-api stays Running'],
    ['C · DNS from a Pod', 'apply dns-pod.yaml · <code>cat /etc/resolv.conf</code> · run do-dns.mjs · check coredns RESTARTS, Last State, logs', 'ndots:2 timeout:2 attempts:3 in the second Pod; median / p95 / slowest — write down your <b>normal level</b>'],
  ], { fs: 16, kw: 150, hm: ['#404040', B, G] })}
${two(box('Do not fill a node disk “to see DiskPressure”', 'A kind “node” is a container sharing your laptop’s Docker disk — you would fill your own disk. Use the simulation.', 'do2'),
      box('Clean up', '<code>kind delete cluster --name bai-9-4</code>, <code>kubectl config use-context kind-labflow</code>, <code>kubectl delete namespace bai-9-4</code>.', 'lam'))}` },

  { t: 'What if, the attacker’s angle, cuongthai.com', body: `
${two(cmp(['Attack', 'Prevention and response'], [
      ['Fill ephemeral disk', 'ephemeral-storage limits, disk ResourceQuota, node disk alerts'],
      ['Many Pods to eat IPs', 'Tight Pod-create rights (8.1), quota on Pod count, growth alerts'],
      ['Flood DNS queries', 'QPS by source; isolate the Pod; CoreDNS capacity / NodeLocal DNSCache'],
    ], { fs: 16, kw: 170, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">NetworkPolicy narrows <b>where</b>, not <b>how fast</b>: it cannot stop a flood from a Pod allowed to call kube-dns.</p>`,
    box('What if…', 'Stuck in ContainerCreating at the SWP391 demo? <b>FailedCreatePodSandBox</b> = network, <b>FailedMount</b> = volume. A pile of Evicted Pods = remains to read. The guilty Pod lands elsewhere ⇒ without a limit the incident <b>travels</b>.', ''))}
${two(box('cuongthai.com, 18 Aug 2026', 'Deploy died: <b>no space left on device</b> (1.8 GB free during the Next.js build); build cache had swollen to 7.6 GB on the PostgreSQL disk. Now: build on a home machine + weekly cleanup. Kubernetes would GC images and evict a careless container — not clean build cache or grow a PostgreSQL volume.', 'do2'),
    sh(`$ kubectl get pods -n <ns> \\
    --field-selector status.phase=Failed
$ kubectl delete pod -n <ns> \\
    --field-selector status.phase=Failed`, { title: 'reference — read first; deletes EVERY Failed Pod', sm: true }) +
    `<p class="cap" style="margin:0">One VPS: log rotation, disk alerts, scheduled cleanup are enough — do not move to Kubernetes because a disk filled up.</p>`)}` },

  { t: 'At a company — and in the interview', body: `
${icards([
    ['map', 'Plan the network first', 'Pod + Service range, slice size, node count; no overlap; in Git.', B],
    ['shield', 'Default guard rails', 'LimitRange + ResourceQuota per namespace, via CI/GitOps.', G],
    ['chart', 'Early alerts', 'Disk %, DiskPressure, subnet IPs, CoreDNS latency.', O],
    ['book', 'One runbook page per case', 'Symptom, commands, who may drain a node.', R],
  ], 4)}
${cmp(['Level', 'Question → core answer', 'Common mistake'], [
    ['Intern', 'Stuck in ContainerCreating? → describe, Events: FailedCreatePodSandBox (network) vs FailedMount (volume) vs image pulls', 'kubectl logs on a container that never started'],
    ['1–2 yrs', 'DiskPressure? → taint, GC containers + images, then evict (over request first); a PDB cannot save them', '“The Pod moves to another node”'],
    ['1–2 yrs', 'DNS sometimes ~5 s slow? → lost UDP packet + glibc timeout:5; on musl ≈ 2.5 s; measure, CoreDNS, NodeLocal DNSCache', 'Adding CoreDNS replicas without proof'],
    ['3+ yrs', 'Addresses for 200 nodes? → maxPods ⇒ slice size × nodes + headroom for upgrades; no overlap with VPC, VPN, office', 'Forgetting each node holds a whole slice'],
  ], { fs: 16, kw: 85, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>The Pod that complains is rarely the cause — a <b>shared</b> resource ran out</li>
<li>IPs: each node holds a <b>whole slice</b>; raising maxPods creates no addresses</li>
<li>A surge-first rolling update needs <b>one spare IP</b></li>
<li>Disk: GC, then <b>eviction</b> (ignores PDBs) — set <b>ephemeral-storage limits</b></li>
<li>DNS: ≈ 5 s on glibc, ≈ 2.5 s on musl = a lost packet; measure, then fix cheapest first</li>
<li>Plan ranges before building; alert on disk, IPs, CoreDNS</li>
</ul>
${box('Next', '<b>Lab 9 — one night on call</b>: fix a broken LabFlow and write its runbook.', 'lam')}` },
]);
