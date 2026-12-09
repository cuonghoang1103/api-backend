/**
 * k8s-02-1 — Kubernetes · Chapter 2 · Lesson 2.1 "Deployments and ReplicaSets" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s02-deployments.mjs › k8s-2-1-deployment.
 * Output kubectl (create deployment --dry-run=client -o yaml, dòng [js-yaml check]) = chép nguyên từ bài (kubectl 1.34.1 chạy cục bộ,
 * không cụm). Tên Pod / IP / node / kết quả kiểm selector = số liệu đọc từ output 02-reconcile-sim.mjs và 03-validate-selector.mjs
 * (chương trình in tiếng Việt ⇒ slide ghi lại bằng bảng/hình tiếng Anh, không dán nguyên). Lệnh trên cụm kind: bài KHÔNG chạy ⇒ để "reference".
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, flow, steps, loop } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-02-1', code: 'K8S 2.1', title: 'Deployments and ReplicaSets', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Ba tầng Deployment → ReplicaSet → Pod, mũi tên tạo xuống, ownerReferences chỉ ngược lên. */
const tiers = () => {
  const W = 1110, H = 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="td" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>
<marker id="tu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${G}"/></marker></defs>`;
  const boxA = (x, y, w, h, m, t, sub, icn) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>` +
    ic(icn, { x: x + 14, y: y + h / 2 - 15, s: 30, m }) +
    `<text x="${x + 54}" y="${y + (sub ? h / 2 - 4 : h / 2 + 7)}" font-size="21" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="${x + 54}" y="${y + h / 2 + 19}" font-family="Menlo,monospace" font-size="14" fill="#444">${sub}</text>` : '');
  s += boxA(300, 6, 520, 66, B, 'Deployment labflow-api', 'replicas: 3 · template · revisionHistoryLimit: 10', 'rocket');
  s += boxA(300, 116, 520, 66, O, 'ReplicaSet labflow-api-d621711ac9', 'selector + pod-template-hash', 'layers');
  const pods = [['…-ggn6w', '10.244.1.11'], ['…-qb46w', '10.244.2.11'], ['…-26g7w', '10.244.1.12']];
  pods.forEach(([n, ip], i) => {
    const x = 200 + i * 305;
    s += `<rect x="${x}" y="226" width="260" height="66" rx="12" fill="${G}14" stroke="${G}" stroke-width="2.5"/>` + ic('pod', { x: x + 12, y: 244, s: 30, m: G }) +
      `<text x="${x + 52}" y="254" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${G}">${n}</text>` +
      `<text x="${x + 52}" y="278" font-family="Menlo,monospace" font-size="14" fill="#444">IP ${ip}</text>`;
    s += `<line x1="${560}" y1="184" x2="${x + 130}" y2="222" stroke="${N}" stroke-width="2.5" marker-end="url(#td)"/>`;
  });
  s += `<line x1="560" y1="74" x2="560" y2="112" stroke="${N}" stroke-width="3" marker-end="url(#td)"/>`;
  s += `<text x="548" y="98" text-anchor="end" font-size="15" font-weight="700" fill="${N}">creates · manages</text>`;
  s += `<path d="M824,149 C904,149 904,39 824,39" fill="none" stroke="${G}" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#tu)"/>`;
  s += `<text x="914" y="88" font-size="17" font-weight="700" fill="${G}">ownerReferences</text><text x="914" y="110" font-size="16" fill="#555">child → parent</text>`;
  s += `<text x="0" y="45" font-size="17" fill="#555">you write this</text><text x="0" y="155" font-size="17" fill="#555">Deployment ctrl builds</text><text x="0" y="250" font-size="17" fill="#555">ReplicaSet</text><text x="0" y="272" font-size="17" fill="#555">builds</text>`;
  return s + '</svg>';
};

/* Tên Pod = deployment + pod-template-hash + hậu tố 5 ký tự. */
const podName = () => {
  const parts = [['labflow-api', 'Deployment name', B], ['d621711ac9', 'pod-template-hash', O], ['ggn6w', 'random 5-char suffix', G]];
  const ws = parts.map(([t]) => t.length * 15.6 + 30), gap = 70, tot = ws.reduce((a, b) => a + b, 0) + gap * 2;
  let x = (1110 - tot) / 2, s = `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">`;
  parts.forEach(([t, l, m], i) => {
    s += `<rect x="${x}" y="6" width="${ws[i]}" height="52" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + ws[i] / 2}" y="41" text-anchor="middle" font-family="Menlo,monospace" font-size="26" font-weight="700" fill="${m}">${t}</text>`;
    s += `<text x="${x + ws[i] / 2}" y="88" text-anchor="middle" font-size="19" font-weight="700" fill="${m}">${l}</text>`;
    if (i < 2) s += `<text x="${x + ws[i] + gap / 2}" y="41" text-anchor="middle" font-family="Menlo,monospace" font-size="28" font-weight="700" fill="#888">-</text>`;
    x += ws[i] + gap;
  });
  return s + '</svg>';
};

/* Kịch bản 1–3 của 02-reconcile-sim.mjs: Pod nằm trên node nào, IP nào, chuyện gì xảy ra. */
const nodes = () => {
  const W = 1110, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const node = (x, w, name, cidr, dead) => `<rect x="${x}" y="4" width="${w}" height="${H - 8}" rx="14" fill="${dead ? '#f4f4f4' : '#fffaf5'}" stroke="${dead ? '#999' : O}" stroke-width="2.5" ${dead ? 'stroke-dasharray="9 6"' : ''}/>` +
    ic('server', { x: x + 14, y: 16, s: 26, m: dead ? '#888' : N }) +
    `<text x="${x + 48}" y="37" font-size="19" font-weight="800" fill="${dead ? '#777' : N}">${name}</text>` +
    `<text x="${x + w - 14}" y="37" text-anchor="end" font-family="Menlo,monospace" font-size="15" fill="#555">${cidr}</text>`;
  const pod = (x, y, n, ip, tag, m, gone) => `<rect x="${x}" y="${y}" width="300" height="84" rx="10" fill="${gone ? '#fdf0ee' : m + '12'}" stroke="${gone ? R : m}" stroke-width="2"/>` +
    ic('pod', { x: x + 10, y: y + 14, s: 26, m: gone ? R : m }) +
    `<text x="${x + 44}" y="${y + 32}" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${gone ? R : m}" ${gone ? 'text-decoration="line-through"' : ''}>${n}</text>` +
    `<text x="${x + 44}" y="${y + 54}" font-family="Menlo,monospace" font-size="15" fill="#444">${ip}</text>` +
    `<text x="${x + 44}" y="${y + 75}" font-size="14.5" font-weight="700" fill="${gone ? R : m}">${tag}</text>`;
  s += node(0, 650, 'kind-worker-1', '10.244.1.x');
  s += pod(16, 54, '…-ggn6w', '10.244.1.11', 'S1 created → S2 DELETED', B, true);
  s += pod(334, 54, '…-26g7w', '10.244.1.12', 'S1 created', B);
  s += pod(16, 150, '…-c2t7w', '10.244.1.13', 'S2 replacement (new IP)', G);
  s += pod(334, 150, '…-mv97w', '10.244.1.14', 'S3 replacement from worker-2', G);
  s += node(680, 430, 'kind-worker-2', 'NotReady');
  s += pod(745, 54, '…-qb46w', '10.244.2.11', 'S1 created → S3 EVICTED', B, true);
  s += `<text x="895" y="182" text-anchor="middle" font-size="16" fill="#666">node lost — Pod evicted only after</text><text x="895" y="204" text-anchor="middle" font-size="16" fill="#666">tolerationSeconds expire (minutes)</text>`;
  return s + '</svg>';
};


/* Kịch bản 6a/6b: 3 → 5 → 2 Pod (tên thật từ output 02-reconcile-sim.mjs). */
const scaleFig = () => {
  const W = 546, H = 440, cw = 168, gap = (W - 3 * cw) / 2;
  const cols = [['replicas: 3', [['c2t7w', 0], ['mv97w', 0], ['wqn8w', 0]]],
    ['--replicas=5', [['c2t7w', 0], ['mv97w', 0], ['wqn8w', 0], ['8l48w', 1], ['jhh9w', 1]]],
    ['--replicas=2', [['c2t7w', 0], ['mv97w', 0], ['wqn8w', 2], ['8l48w', 2], ['jhh9w', 2]]]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  cols.forEach(([h, pods], i) => {
    const x = i * (cw + gap);
    s += `<text x="${x + cw / 2}" y="24" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#333">${h}</text>`;
    pods.forEach(([n, st], k) => {
      const y = 44 + k * 72, m = st === 1 ? G : st === 2 ? R : B;
      s += `<rect x="${x}" y="${y}" width="${cw}" height="60" rx="10" fill="${st === 2 ? '#fdf0ee' : m + '14'}" stroke="${m}" stroke-width="2" ${st === 2 ? 'stroke-dasharray="6 4"' : ''}/>` +
        ic('pod', { x: x + 10, y: y + 17, s: 26, m }) +
        `<text x="${x + 44}" y="${y + 37}" font-family="Menlo,monospace" font-size="19" font-weight="700" fill="${m}" ${st === 2 ? 'text-decoration="line-through"' : ''}>…-${n}</text>`;
      if (st) s += `<text x="${x + cw - 10}" y="${y + 37}" text-anchor="end" font-size="20" font-weight="800" fill="${m}">${st === 1 ? '+' : '✗'}</text>`;
    });
  });
  s += `<text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="15" fill="#666">names from 02-reconcile-sim.mjs · prefix labflow-api-d621711ac9-</text>`;
  return s + '</svg>';
};


/* selector ⊆ nhãn template: hai tập chip. */
const subset = () => {
  const chip = (x, y, t, m, dash) => `<rect x="${x}" y="${y}" width="${t.length * 11.5 + 24}" height="40" rx="20" fill="${m}14" stroke="${m}" stroke-width="2" ${dash ? 'stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${x + 12}" y="${y + 26}" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 1110 130" width="1110" height="130" font-family="Arial">`;
  s += `<rect x="0" y="10" width="400" height="110" rx="14" fill="#fffaf5" stroke="${O}" stroke-width="2.5"/><text x="16" y="36" font-size="18" font-weight="800" fill="${N}">spec.selector.matchLabels</text>`;
  s += chip(16, 56, 'app=labflow-api', B) + chip(230, 56, 'tier=backend', G);
  s += `<text x="455" y="82" text-anchor="middle" font-size="40" font-weight="800" fill="${N}">⊆</text>`;
  s += `<rect x="510" y="10" width="600" height="110" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/><text x="526" y="36" font-size="18" font-weight="800" fill="#1f6b40">spec.template.metadata.labels</text>`;
  s += chip(526, 56, 'app=labflow-api', B) + chip(740, 56, 'tier=backend', G) + chip(920, 56, 'version=1.0', '#777777', true);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Deployments', bai: '2.1' }, [
  { cover: true, t: 'Deployments<br>and ReplicaSets', sub: 'Never run a naked Pod in production —<br>let a Deployment keep your replica count alive.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why a standalone Pod is <b>mortal</b> — and what keeps copies alive</li>
<li><b>Container restart</b> (kubelet) vs <b>Pod replacement</b> (ReplicaSet)</li>
<li>The three layers <b>Deployment → ReplicaSet → Pod</b>, linked by selectors and <b>ownerReferences</b></li>
<li>The <b>reconciliation loop</b>: which component does what when a Pod disappears</li>
<li>Label tricks and traps: <b>isolating</b> a sick Pod, the <b>adoption</b> trap, selector immutability</li>
</ul>
${box('Key idea', 'You declare <b>“keep 3 copies”</b>. A controller compares that with reality forever and closes the gap — no human in the loop.', 'lam')}` },

  { t: 'A restaurant chain: crews, a shift manager, a contract', to: true, body: `
${icards([
    ['pod', 'Pod = a kitchen crew', 'A chef + a helper sharing one station. Sick or branch loses power ⇒ nobody cooks.', G],
    ['layers', 'ReplicaSet = shift manager', 'One job: always exactly <b>N</b> crews with the right badge. One quits ⇒ hire; an extra shows up ⇒ send home.', O],
    ['file', 'Deployment = the contract', '“Keep 3 copies of labflow-api.” Owns the ReplicaSet; on a new recipe (image) it opens a <b>new</b> ReplicaSet (2.2).', B],
  ], 3)}
${flow([
    { t: 'You', s: 'write a Deployment', mau: N },
    { t: 'Deployment', s: 'creates a ReplicaSet', mau: B },
    { t: 'ReplicaSet', s: 'creates N Pods', mau: O },
    { t: 'Pods', s: 'new name, new IP each time', mau: G },
  ], { h: 120, fs: 21 })}
${box('Compared with Docker', '<code>restart: unless-stopped</code> revives a container on <b>one machine</b>. A ReplicaSet recreates Pods <b>across nodes</b>.', '')}` },

  { t: 'Container restart is NOT Pod replacement', body: `
${cmp(['What happened', 'Who acts', 'Name / IP / node', 'What you see'], [
    ['Process crashes in a healthy Pod (exception, OOMKilled)', '<b>kubelet</b> on the same node (restartPolicy: Always)', '<span class="xanh">same</span> name, IP, node', 'RESTARTS climbs'],
    ['Pod deleted, or its node lost (after eviction)', '<b>ReplicaSet controller</b> (control plane)', '<span class="do">new</span> suffix + IP, maybe other node', 'young AGE, RESTARTS 0'],
    ['Process hangs (deadlock) but stays Running', '<b>nobody</b> by default', 'unchanged', 'looks healthy — needs probes (6.1)'],
  ], { kw: 250, fs: 19, hm: ['#404040', B, O, G] })}
${two(box('Node loss is not instant', 'NotReady after missed heartbeats, then eviction when <code>tolerationSeconds</code> expire — <b>minutes</b>. Until then the dead Pod still counts.', 'do2'),
      box('Interview tell', 'High RESTARTS on an old Pod = <b>container crashes</b>. Young AGE + new suffix = <b>Pod recreated</b>.', 'xanh'))}` },

  { t: 'Three layers: Deployment → ReplicaSet → Pod', body: `
${tiers()}
${podName()}
${two(box('Why ownerReferences too?', '<b>Cascading delete:</b> deleting the Deployment cleans up its ReplicaSet and Pods. <b>One owner:</b> an owned Pod is never stolen; controllers only adopt <b>orphans</b>.', 'lam'),
      box('Why not a ReplicaSet directly?', 'Change the image in a bare ReplicaSet and <b>no running Pod updates</b> until you delete them by hand. A Deployment keeps one ReplicaSet per template hash.', ''))}` },

  { t: 'The reconciliation loop — who does what', body: two(
    loop([
      { t: 'API server + etcd', s: 'stores replicas: 3', i: 'db', mau: G },
      { t: 'Deployment ctrl', s: 'hashes template, makes RS', i: 'rocket', mau: B },
      { t: 'ReplicaSet ctrl', s: 'desired − actual = +3', i: 'layers', mau: O },
      { t: 'kube-scheduler', s: 'writes spec.nodeName', i: 'target', mau: B },
      { t: 'kubelet + runtime', s: 'pulls, starts, Running', i: 'server', mau: N },
      { t: 'Continuous watch', s: 'Pod gone ⇒ repeat', i: 'eye', mau: R },
    ], { w: 600, h: 440, r: 168, bw: 236, bh: 62, c: 'actual = desired', cs: 'until it is true again' }),
    `<p style="margin:0">No single magic process: five components hand off state <b>only through kube-apiserver and etcd</b>.</p>
${steps(['<code>apply</code> — desired state saved', 'Deployment ctrl creates a ReplicaSet', 'RS ctrl creates 3 Pods (Pending)', 'Scheduler picks nodes, kubelet runs'])}
${box('Consequence', 'Every replacement Pod gets a <b>new IP</b> ⇒ nobody may hardcode Pod IPs. That is why a <b>Service</b> exists (3.1).', 'lam')}`, 'r64') },

  { t: 'Generate the manifest — don’t memorise it', body: two(
    sh(`$ kubectl create deployment labflow-api \\
    --image=nginx:1.27 --replicas=3 --port=3000 \\
    --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}`, { sm: true, title: 'real kubectl 1.34.1 · no cluster needed (first lines)', hl: [11, 15] }) +
    '',
    icards([
      ['trash', 'Remove noise', 'empty <code>strategy</code>, <code>resources</code>, <code>status</code>', R],
      ['folder', 'Add a namespace', '<code>namespace: labflow-dev</code>', B],
      ['tag', 'Pin the image', '<code>nginx:1.27</code> — never <code>latest</code>', O],
      ['list', 'Clear labels', '<code>app</code> + <code>tier: backend</code>', G],
    ], 1), 'r64') + sh(`[js-yaml check] apps/v1 Deployment/labflow-api | replicas=3 | selector={"app":"labflow-api"}`, { sm: true, title: 'parsed back with js-yaml (same program)' }) },

  { t: 'The working manifest: selector ⊆ template labels', body: two(
    yml(`spec:
  replicas: 3
  revisionHistoryLimit: 10
  selector:
    matchLabels:
      app: labflow-api
      tier: backend
  template:
    metadata:
      labels:
        app: labflow-api
        tier: backend
        version: "1.0"
    spec: …  # api, nginx:1.27`, { hl: [6, 7, 11, 12] }),
    cmp(['Field', 'Rule'], [
      ['<code>apiVersion: apps/v1</code>', 'Stable group for Deployment, ReplicaSet, StatefulSet'],
      ['<code>spec.replicas</code>', 'Defaults to 1; <b>0</b> scales down without deleting'],
      ['<code>selector</code>', '<b>Mandatory and immutable</b> in apps/v1'],
      ['<code>template.labels</code>', 'Must contain every selector pair; extras OK'],
      ['<code>revisionHistoryLimit</code>', 'Old ReplicaSets kept for rollback (default 10)'],
    ], { fs: 18.5, kw: 200, hm: ['#404040', B] }), 'r46') +
    box('Placeholder image', 'nginx really listens on <b>80</b>; <code>containerPort: 3000</code> only <b>documents</b> the Node.js API port. Fix the Service targetPort in 3.1.', 'lam') },

  { t: 'Two selector rules the API server enforces', to: true, body: `
${cmp(['File checked by 03-validate-selector.mjs', 'Result (simulation, translated)'], [
    ['<code>labflow-api-deploy.yaml</code>', '<span class="xanh">OK</span> — selector matches template.metadata.labels'],
    ['<code>bad-selector-mismatch.yaml</code>', '<span class="do">ERROR</span> — selector requires <code>tier=backend</code> but template labels have <code>tier=&lt;missing&gt;</code>'],
    ['Change <code>spec.selector</code> on a running Deployment', '<span class="do">REJECTED (field is immutable)</span> — <code>tier: backend</code> → <code>tier: api-v2</code>'],
  ], { kw: 380, fs: 22, hm: ['#404040', B] })}
${vsd('<p style="margin:0;font-size:22px">Edit the selector in place and <code>kubectl apply</code> again</p>', '<p style="margin:0;font-size:22px">Recreate the Deployment — or run a new one side by side and switch traffic with a Service</p>', '✗ Will be rejected', '✓ What you must do')}
${subset()}` },

  { t: 'Self-healing in action (scenarios 1–3)', body: `
${nodes()}
${cmp(['Scenario', 'Event', 'desired / actual', 'ReplicaSet controller'], [
    ['1 · first apply', 'replicas: 3, nothing exists', '3 / 0 → +3', 'creates ggn6w, qb46w, 26g7w'],
    ['2 · Pod deleted', 'ggn6w removed (IP 10.244.1.11)', '3 / 2 → +1', 'creates c2t7w — new suffix, new IP'],
    ['3 · node lost', 'kind-worker-2 NotReady, qb46w evicted', '3 / 2 → +1', 'creates mv97w on the surviving node'],
  ], { kw: 170, fs: 18, hm: ['#404040', B, O, G] })}
<p class="nho" style="margin:0">Data from the lesson’s <code>02-reconcile-sim.mjs</code> (simulation reading the real YAML; no etcd, CNI or containerd). All Pods share the prefix <code>labflow-api-d621711ac9-</code>.</p>` },

  { t: 'Labels are load-bearing: isolate vs adopt', body: two(
    `<div class="nh" style="font-weight:800;color:${G};font-size:22px">${ic('search', { s: 26, m: G })} Isolate on purpose (S4)</div>
${steps(['Relabel <b>…-26g7w</b> to <code>app=labflow-debug</code>', 'ReplicaSet <b>releases</b> it — owner becomes &lt;none&gt;', 'Creates <b>…-wqn8w</b> on kind-worker-2 (10.244.2.12) ⇒ still 3', 'Service stops routing users to it'])}
${box('Why', 'Keep the sick Pod alive for <code>logs</code>, <code>exec</code>, a heap snapshot — then <b>delete it yourself</b>.', 'xanh')}`,
    `<div class="nh" style="font-weight:800;color:${R};font-size:22px">${ic('warn', { s: 26, m: R })} The copy-paste trap (S5)</div>
${steps(['Export a running Pod with <code>-o yaml</code>, strip ownerReferences', 'Forget the label <code>pod-template-hash=d621711ac9</code>', 'ReplicaSet <b>adopts</b> the copy ⇒ 4 &gt; 3', 'It deletes <b>one of the four</b> — maybe a healthy production Pod'])}
${box('Why', 'An unowned Pod matching the <b>full</b> selector is adopted. Remove <code>pod-template-hash</code> from any copy.', 'do2')}`) },

  { t: 'Scaling, and which Pod dies first', body: two(
    scaleFig(),
    `<p style="margin:0;font-weight:700">Real ranking of scale-down victims:</p>
${steps(['Unscheduled (Pending) before scheduled', 'NotReady before Ready', 'Lower <code>pod-deletion-cost</code> annotation (default 0)', 'On nodes holding more replicas of this RS', 'Ready for less time, more restarts, newer'])}
${box('Simulation shortcut', 'The script deletes <b>newest-first</b>. A real ReplicaSet follows this ranking — so in S5 the copied Pod is <b>not guaranteed</b> to be the victim.', 'lam')}`) },

  { t: 'Try it on your own kind cluster', body: two(
    sh(`$ kubectl create namespace labflow-dev
$ kubectl apply -f labflow-api-deploy.yaml
$ kubectl -n labflow-dev rollout status deploy/labflow-api
$ kubectl -n labflow-dev get deploy,rs,pods --show-labels
$ kubectl -n labflow-dev delete pod <pod-name>
$ kubectl -n labflow-dev get pods -o wide
$ kubectl -n labflow-dev describe rs -l app=labflow-api
$ kubectl -n labflow-dev scale deploy/labflow-api --replicas=5
$ kubectl -n labflow-dev label pod <new-pod> app=labflow-debug --overwrite
$ kubectl -n labflow-dev delete pod -l app=labflow-debug
$ kubectl delete namespace labflow-dev`, { sm: true, title: 'terminal — reference, not run in the lesson (needs kind)' }) +
    box('Done when', '<code>rollout status</code> reports success, you see the three layers linked by ownerReferences, a deleted Pod is replaced automatically, and one Pod is isolated <b>without</b> dropping below the desired count.', 'lam'),
    cmp(['Column', 'Meaning'], [
      ['deploy READY', 'Ready Pods / desired (3/3)'],
      ['UP-TO-DATE', 'Pods from the latest template'],
      ['AVAILABLE', 'Ready for ≥ minReadySeconds'],
      ['rs DESIRED', 'target set by the Deployment'],
      ['rs CURRENT', 'Pods managed, incl. Pending'],
    ], { fs: 18, kw: 150, hm: ['#404040', B] }) +
    box('Expected', 'A replacement Pod within seconds with a new suffix and IP; <code>describe rs</code> shows <b>SuccessfulCreate</b>; after step 5 there are <b>6 Pods</b> (5 + the isolated one).', 'xanh'), 'r64') },

  { t: 'Classic traps', body: `
${icards([
    ['link', 'Overlapping selectors', 'Copy-paste a Deployment, keep <code>app: api</code> ⇒ a Service mixes traffic of two apps; controllers behave unpredictably.', R],
    ['sync', 'Manual scale drift', '<code>kubectl scale --replicas=5</code> in a spike; next CI/GitOps sync applies <b>3</b> from Git — mid-peak.', O],
    ['clock', 'Not a cure for hangs', 'A deadlocked Express server stays Running; nothing replaces it without probes (6.1).', B],
    ['db', 'Not for databases', 'Postgres with <code>replicas: 3</code> on one volume ⇒ corrupted data. Use a StatefulSet (5.2).', N],
  ], 2)}
${box('Deleting the ReplicaSet?', 'The Deployment recreates it at once. To stop the app, scale or delete the <b>Deployment</b>. To remove only the Deployment and keep its Pods serving:', 'do2')}
${sh(`$ kubectl -n labflow-dev delete deployment labflow-api --cascade=orphan`, { title: 'terminal — reference' })}` },

  { t: 'cuongthai.com incidents — would a Deployment help?', body: `
${cmp(['Incident (one 6 GB VPS, Compose)', 'Deployment alone?', 'What actually helps'], [
    ['06/07/2026 — two deploys raced ⇒ Exited (137) + orphan container', '<span class="xanh">Mostly</span>', 'One desired state in etcd (resourceVersion) and one controller; still lock CI/GitOps (7.2)'],
    ['18/08/2026 — wrong Dockerfile, ~7 min of HTTP 502', '<span class="do">No</span>', 'Replicas + rolling update (2.2) + readinessProbe (6.1) keep old Pods serving'],
    ['03/07/2026 — schema behind the new image, HTTP 500', '<span class="do">No</span>', 'Run migrations as a Job before rollout (2.4)'],
  ], { kw: 380, fs: 19.5, hm: ['#404040', O, G] })}
${box('When you do NOT need it', 'On one VPS, Compose + <code>restart: unless-stopped</code> already revives a crashed backend. 3 replicas on the same VPS die together (18/08: disk down to 1.8 GB). A Deployment pays off across <b>several nodes</b> or <b>many services</b>.', 'lam')}` },

  { t: 'Attacker’s view: self-healing malware', body: two(
    icards([
      ['x', 'Instant DoS', 'Patch <code>spec.replicas: 0</code> on critical Deployments — every production Pod terminates cleanly.', R],
      ['bolt', 'Cryptojacking that fights back', 'Inject a miner into a Deployment; <code>kubectl delete pod</code> just makes the ReplicaSet respawn it.', O],
      ['shield', 'Defend', 'Follow ownerReferences <b>Pod → RS → Deployment</b> to the root; least-privilege RBAC (8.1); trusted registries (8.4); ResourceQuota.', G],
    ], 1),
    `<div class="o bad"><div class="h">Real incident — Reddit “Pi-Day”, 14/03/2023</div>
Down for hours during a 1.23 → 1.24 upgrade: Calico selected nodes by <code>node-role.kubernetes.io/master</code>, a label <b>removed</b> in 1.24 in favour of <code>…/control-plane</code>.</div>
${box('Lesson', 'ReplicaSets, Deployments, Services and network plugins all trust <b>exact label matches</b>. One renamed label turns a healthy controller blind.', 'lam')}
${box('At work', 'YAML in Git via PRs · prod ≥ 2 replicas + PDB · read-only prod for developers · omit <code>replicas</code> when HPA + GitOps.', 'xanh')}`, 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Pod vs ReplicaSet vs Deployment?', 'Pod = ephemeral containers · RS keeps N copies · Deployment manages RSs for rolling updates and rollbacks. Mistake: “Deployment creates Pods directly”.'],
    ['Fresher', 'Container restart vs Pod self-healing?', 'kubelet restarts in place (same name/IP); RS makes a new Pod. A deadlock needs a liveness probe.'],
    ['1–2 yrs', 'Relabel a running Pod — why?', 'RS releases it and creates a replacement; Service stops routing ⇒ debug safely. Copy with pod-template-hash ⇒ adopted, one Pod deleted.'],
    ['3+ yrs', 'Why drop <code>replicas</code> with HPA + GitOps?', 'Every sync resets HPA’s count. And 3 replicas on one node/zone is not HA — topology spread + PDB.'],
    ['Node.js', 'Scale-down and in-flight requests?', 'SIGTERM, then SIGKILL after 30 s (exit 137): <code>server.close()</code>, drain, close pools, exit 0 (6.4).'],
  ], { kw: 110, fs: 21, hm: ['#404040', O, G] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Never run <b>naked Pods</b> in production — a Deployment keeps N copies alive</li>
<li>kubelet <b>restarts containers</b> in place; the ReplicaSet <b>replaces Pods</b> (new name, new IP)</li>
<li>Layers link by <b>immutable selectors</b>, <code>pod-template-hash</code> and <b>ownerReferences</b></li>
<li>Relabel to <b>isolate</b>; strip <code>pod-template-hash</code> from copies to avoid <b>adoption</b></li>
<li>No cure for hangs, bad images or databases — probes, rollouts, StatefulSets</li>
</ul>
${box('Next', '<b>2.2 — Rolling updates and rollbacks</b>: maxSurge/maxUnavailable, a stuck rollout, and <code>rollout undo</code>.', 'lam')}` },
]);
