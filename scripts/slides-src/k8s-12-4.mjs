/**
 * k8s-12-4 — Kubernetes · Chapter 12 · Lesson 12.4 "Do you need a mesh? OpenShift and Rancher" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s12-extension-extending-kubernetes-crds-oper.mjs › k8s-12-4-mesh-hay-khong.
 * 02 (PHÉP TÍNH ước lượng sidecar), 04 (MÔ PHỎNG NetworkPolicy: CHO/CHẶN), 05 (MÔ PHỎNG Pod Security: đạt / KHÔNG di động)
 * in TIẾNG VIỆT ⇒ vẽ lại thành bảng/hình EN, đúng từng số, ghi "Vietnamese output translated". 03 (đo thật p50/p99 qua proxy Node
 * đồ chơi) và 06 (máy chủ Node thật + fetch thử lại) chạy thật nhưng in tiếng Việt ⇒ chép đúng số, dịch nhãn. Lệnh trên cụm kind
 * (mục 9) bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see". Bảng OpenShift bài tự
 * ghi "Not verified" ⇒ slide giữ nguyên lời cảnh báo đó.
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, layers, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-12-4', code: 'K8S 12.4', title: 'Do you need a mesh? OpenShift and Rancher', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', Y = '#777777';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const svgOpen = (W, H, defs = '') => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="flex:none;max-width:100%" font-family="Arial"><defs>${defs}</defs>`;
const ar = (d, id, m = N, dash = false, w = 2.6) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}"${dash ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#${id})"/>`;
const nho = (html, px = 13) => html.replace(/<pre class="vs( sm)?"/, (m0) => `${m0} style="font-size:${px}px;line-height:1.4"`);
const cho = '<span class="xanh">allowed</span>', chan = '<span class="do">blocked</span>';

/* Bậc thang: đi từ dưới lên, dừng ở bậc đầu tiên giải được vấn đề THẬT. */
const ladder = () => {
  const W = 1110, H = 300;
  const st = [
    ['Step 1 · Service + DNS + RBAC + Pod Security', 'the base from chapters 3 and 8', G],
    ['Step 2 · NetworkPolicy', 'internal doors: who may connect to whom (IP / port)', B],
    ['Step 3 · Gateway / Ingress + libraries in code', 'edge routing; retries, timeouts, logging in the app', O],
    ['Step 4 · Service mesh', 'mTLS + retries + splits + observability — a proxy per Pod or node, one more system', R],
  ];
  let s = svgOpen(W, H, MK('l1', '#666'));
  st.forEach(([t, d, m], i) => {
    const y = 228 - i * 72, x = i * 90, w = 760;
    s += `<rect x="${x}" y="${y}" width="${w}" height="62" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.4"/>` +
      `<text x="${x + 18}" y="${y + 27}" font-size="19" font-weight="800" fill="${m}">${t}</text><text x="${x + 18}" y="${y + 50}" font-size="15" fill="#444">${d}</text>`;
  });
  s += `<line x1="1080" y1="280" x2="1080" y2="20" stroke="#888" stroke-width="3" marker-end="url(#l1)"/>`;
  s += `<text x="1066" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="#666" transform="rotate(-90 1066 150)">more cost, harder to debug</text>`;
  return s + '</svg>';
};

/* Danh sách nghi phạm khi hai dịch vụ không nói chuyện được. */
const suspects = () => {
  const W = 540, H = 210;
  let s = svgOpen(W, H, MK('s1', '#999'));
  const it = [['app', B], ['Service', B], ['DNS', B], ['NetworkPolicy', B], ['proxy (caller)', P], ['proxy (callee)', P]];
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="#444">web cannot reach api — who is guilty?</text>`;
  it.forEach(([t, m], i) => {
    const x = (i % 3) * 182, y = 34 + Math.floor(i / 3) * 74;
    s += `<rect x="${x}" y="${y}" width="164" height="56" rx="10" fill="${m}12" stroke="${m}" stroke-width="2" ${m === P ? 'stroke-dasharray="6 4"' : ''}/>` +
      `<text x="${x + 82}" y="${y + 34}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
  });
  s += `<text x="0" y="200" font-size="14" fill="${P}" font-weight="700">dashed = suspects the mesh adds, at BOTH ends</text>`;
  return s + '</svg>';
};

/* RAM proxy trên VPS 6 GB của cuongthai.com. */
const ramBar = () => {
  const W = 540, H = 120, w = 520, used = Math.round(w * 540 / 6144);
  let s = svgOpen(W, H);
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="#444">cuongthai.com VPS — 6144 MB RAM</text>`;
  s += `<rect x="0" y="30" width="${w}" height="40" rx="7" fill="#eef4fa" stroke="${B}" stroke-width="2"/>`;
  s += `<rect x="0" y="30" width="${used}" height="40" rx="7" fill="${R}" opacity=".85"/>`;
  s += `<text x="${used + 10}" y="56" font-size="16" font-weight="800" fill="${R}">540 MB = 8.8% just for 9 proxies</text>`;
  s += `<text x="0" y="96" font-size="14" fill="#444">40 services × 5 Pods = 200 sidecars ⇒ 40 vCPU, 12 000 MB at the same load</text>`;
  s += `<text x="0" y="114" font-size="12.5" fill="#888">(the last line is the lesson’s “multiply by 40 services” prompt, computed with the same constants)</text>`;
  return s + '</svg>';
};

/* p50 / p99 theo số proxy (output 03). */
const latBars = () => {
  const W = 430, H = 210, max = 0.3, hmax = 140;
  const d = [['direct (0 hops)', 0.046, 0.108], ['via 1 proxy', 0.104, 0.202], ['via 2 proxies', 0.156, 0.284]];
  let s = svgOpen(W, H);
  d.forEach(([t, a, b], i) => {
    const x = 6 + i * 142, ha = Math.round(hmax * a / max), hb = Math.round(hmax * b / max);
    s += `<rect x="${x}" y="${165 - ha}" width="56" height="${ha}" rx="4" fill="${B}"/><text x="${x + 28}" y="${159 - ha}" text-anchor="middle" font-size="13" font-weight="800" fill="${B}">${a}</text>`;
    s += `<rect x="${x + 60}" y="${165 - hb}" width="56" height="${hb}" rx="4" fill="${O}"/><text x="${x + 88}" y="${159 - hb}" text-anchor="middle" font-size="13" font-weight="800" fill="${N}">${b}</text>`;
    s += `<text x="${x + 58}" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="#333">${t}</text>`;
  });
  s += `<line x1="0" y1="165" x2="430" y2="165" stroke="#999" stroke-width="1.5"/>`;
  s += `<rect x="230" y="196" width="14" height="12" fill="${B}"/><text x="250" y="207" font-size="13" fill="#444">p50 (ms)</text><rect x="320" y="196" width="14" height="12" fill="${O}"/><text x="340" y="207" font-size="13" fill="#444">p99 (ms)</text>`;
  return s + '</svg>';
};

/* Ba đường đi của một lời gọi. */
const paths = () => {
  const W = 1110, H = 150;
  let s = svgOpen(W, H, MK('p1'));
  const box = (x, y, t, m, w = 120) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="8" fill="${m}14" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 24}" text-anchor="middle" font-size="15" font-weight="800" fill="${m}">${t}</text>`;
  const row = (y, lab, items, note) => {
    let r = `<text x="0" y="${y + 24}" font-size="16" font-weight="800" fill="#444">${lab}</text>`;
    let x = 120;
    items.forEach(([t, m], k) => { r += box(x, y, t, m); if (k < items.length - 1) r += ar(`M${x + 122},${y + 18} H${x + 150}`, 'p1'); x += 156; });
    r += `<text x="${x + 6}" y="${y + 24}" font-size="14" fill="#555">${note}</text>`;
    return r;
  };
  s += row(4, 'no mesh', [['web', B], ['api', B]], 'one connection: web, the network or api');
  s += row(56, 'sidecar', [['web', B], ['proxy', P], ['proxy', P], ['api', B]], 'two proxies: CPU/RAM each, misconfigurable');
  s += row(108, 'ambient', [['web', B], ['ztunnel', P], ['ztunnel', P], ['api', B]], 'shared per node; L7 needs a waypoint');
  return s + '</svg>';
};

/* Đồ thị CHO / CHẶN của netpol.yaml (output 04). */
const netGraph = () => {
  const W = 470, H = 236;
  let s = svgOpen(W, H, MK('n1', G) + MK('n2', R));
  const node = (x, y, t, m) => `<rect x="${x}" y="${y}" width="110" height="42" rx="9" fill="#fff" stroke="${m}" stroke-width="2.2"/><text x="${x + 55}" y="${y + 27}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
  s += node(0, 98, 'web', B) + node(180, 98, 'api', B) + node(360, 20, 'postgres', G) + node(360, 184, 'redis', G) + node(180, 190, 'worker', B);
  s += ar('M112,119 H176', 'n1', G) + `<text x="144" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="${G}">:3000</text>`;
  s += ar('M292,104 L356,48', 'n1', G) + `<text x="306" y="70" font-size="12" font-weight="700" fill="${G}">:5432</text>`;
  s += ar('M292,211 H356', 'n1', G) + `<text x="320" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="${G}">:6379</text>`;
  s += ar('M60,96 C80,30 250,20 356,36', 'n2', R, true, 2) + ar('M290,196 C330,150 340,90 368,64', 'n2', R, true, 2) + ar('M60,142 C90,232 250,236 356,212', 'n2', R, true, 2);
  s += `<text x="0" y="16" font-size="13" font-weight="700" fill="${G}">— allowed</text><text x="90" y="16" font-size="13" font-weight="700" fill="${R}">- - blocked</text>`;
  return s + '</svg>';
};

/* Rancher quản lý nhiều cụm. */
const rancherDia = () => {
  const W = 1110, H = 176;
  let s = svgOpen(W, H, MK('r1', B));
  s += `<rect x="0" y="40" width="300" height="96" rx="12" fill="${B}"/><text x="150" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">Rancher (SUSE)</text><text x="150" y="102" text-anchor="middle" font-size="14" fill="#e8f0f8">one console · shared login</text><text x="150" y="121" text-anchor="middle" font-size="14" fill="#e8f0f8">and permissions</text>`;
  const cl = (y, t, d, m) => `<rect x="620" y="${y}" width="490" height="50" rx="10" fill="${m}12" stroke="${m}" stroke-width="2.2"/><text x="640" y="${y + 32}" font-size="18" font-weight="800" fill="${m}">${t}</text><text x="1096" y="${y + 32}" text-anchor="end" font-size="14.5" fill="#444">${d}</text>`;
  s += cl(2, 'K3s cluster', 'one small binary · sqlite3 · edge, small VPS', G);
  s += cl(63, 'RKE2 cluster', 'security-focused · CIS, FIPS 140-2 mode', O);
  s += cl(124, 'EKS / GKE / AKS', 'control plane managed by the cloud (10.1)', P);
  s += ar('M302,70 C460,70 460,27 616,27', 'r1', B) + ar('M302,88 H616', 'r1', B) + ar('M302,106 C460,106 460,149 616,149', 'r1', B);
  s += `<text x="460" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="${B}">log in · pick a cluster · download a kubeconfig</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Extending Kubernetes', bai: '12.4' }, [
  { cover: true, t: 'Do you need a mesh?', sub: 'Try NetworkPolicy and libraries first — and learn where<br>OpenShift and Rancher differ from plain Kubernetes.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Name the <b>three prices</b> of a mesh: operations, CPU/RAM, latency</li>
<li>Estimate sidecar cost and <b>measure</b> what each proxy leg adds</li>
<li>Use <b>NetworkPolicy + a Node library</b> when they are enough</li>
<li>Read an <b>OpenShift</b> or <b>Rancher</b> cluster at work without surprises</li>
<li>Write <b>portable</b> manifests that run where root is forbidden</li>
</ul>
${box('Picture it', 'The manager hears “big chains hire a courier for every kitchen” (a mesh) and first asks: is phoning each other a problem? Are the internal doors locked? A courier has a salary, needs a seat and adds a leg to every trip. An <b>enterprise distribution</b> is like a corporation buying the chain: kitchens and menus stay yours, but it adds house rules and renames a few things.', 'lam')}` },

  { t: 'Climb only as high as your real problem', body: `
${ladder()}
${two(box('How to read it', 'Go from the <b>bottom up</b> and stop at the first step that solves your <b>real</b> problem. Each higher step is more expensive and harder to debug.', 'lam'),
    box('Two questions in one lesson', '(A) When is a mesh worth the money, and when is NetworkPolicy + a library enough? (B) Meeting a cluster that is not “plain Kubernetes” — what stays, what differs?', ''))}` },

  { t: 'Price 1: operations — people and time', body: two(
    suspects() + box('Trap — “a mesh is free, it is open source”', 'The licence is free; CPU/RAM for proxies, upgrade time and the extra debugging layer are not. Before installing, write down <b>exactly one</b> problem it will solve — and an <b>exit criterion</b>.', 'do2'),
    icards([
      ['gear', 'One more system', 'Its own control plane, versions to upgrade alongside Kubernetes, certificates to rotate.', B],
      ['clock', 'Start and stop order', 'Sidecar must start before the app; a finished Job must stop its proxy (12.3).', O],
      ['book', 'How it is released', 'Linkerd: since Feb 2024 the open-source project ships no stable artifacts itself — vendors do; “edge” releases ~weekly. Read releases + licence <b>when you choose</b>.', P],
    ], 1)) },

  { t: 'Price 2: CPU and RAM per sidecar', body: two(
    cmp(['Program 02 · LabFlow app.yaml', 'Pods'], [
      ['web', '2'], ['api', '3'], ['worker', '2'], ['postgres', '1'], ['redis', '1'],
      ['<b>total</b>', '<b>9</b>'],
      ['extra if every Pod has a sidecar', '<b>1.80 vCPU · 540 MB RAM</b>'],
    ], { fs: 16, kw: 280, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Estimate, not a measurement — ${TR}. Assumed ~0.20 vCPU + ~60 MB per sidecar.</p>`,
    box('Where the constants come from', 'Istio’s performance page: in Istio 1.24, at <b>1000 HTTP req/s</b> of 1 KB with mTLS, one two-thread sidecar uses about <b>0.20 vCPU and 60 MB</b>. Idle Pods use less; RAM depends on how much config the mesh must remember.', 'lam') +
    ramBar() + box('Ambient', 'Shares proxies per node ⇒ less, in exchange for other components — Istio measures those separately.', ''), 'r46') },

  { t: 'Price 3: latency — every proxy is one more leg', body: `
${paths()}
${two(latBars() + `<p class="cap" style="margin:0">Program 03 — measured on the authoring machine (macOS arm64, Node 26.8.1), one run, 2000 sequential requests per line; ${TR}. A toy Node proxy, <b>not</b> Envoy.</p>`,
    box('Read the shape, not the numbers', 'Each leg adds a roughly constant amount, and the <b>tail (p99) grows too</b>. In sidecar mode one call crosses <b>two</b> proxies; through 5 services in a row the legs add up 5 times.', 'lam') +
    box('Your yardstick', 'Istio: latency matters because the proxy sits on the data path. Measure p50/p99 of <b>your own</b> service before and after enabling the mesh, then decide.', 'xanh'), 'r46')}` },

  { t: 'Need by need: is the cheap step enough?', body: `
${cmp(['Need', 'NetworkPolicy + a library?', 'You need a mesh when'], [
    ['Only api may reach PostgreSQL', '<span class="xanh">Yes</span>: rule by Pod label + port', 'Rarely'],
    ['Block unknown Pods in the namespace', '<span class="xanh">Yes</span>: default-deny + allow rules', 'Rarely'],
    ['Retries, timeouts, a log line per call', '<span class="xanh">Yes</span>: a few lines of code', 'Many languages, cannot change all code at once'],
    ['web may GET but not DELETE', '<span class="do">No</span>: NetworkPolicy sees only IP + port', 'L7 rules by identity — or check in the API itself'],
    ['Encrypt every internal call, with audit evidence', '<span class="do">No</span>: NetworkPolicy does not encrypt', 'Mandatory, hard to enforce evenly with in-app TLS'],
    ['Send 10% to a new version', '<span style="color:#b36b00;font-weight:700">Partly</span>: Gateway API at the edge; Argo Rollouts', 'Splitting service to service'],
  ], { fs: 17, kw: 330, hm: ['#404040', G, R] })}
${box('Recap from 8.2', 'NetworkPolicy is the internal door: a Pod selected by no policy accepts everything; a selected Pod accepts only what matches a rule — <b>if the CNI enforces it</b>.', 'lam')}` },

  { t: 'Half 1: NetworkPolicy does the doors', body: two(
    nho(yml(`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: web-to-api
  namespace: labflow
spec:
  podSelector:
    matchLabels: {app: api}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: {app: web}
      ports:
        - protocol: TCP
          port: 3000`, { sm: true, hl: [8, 14, 17] }), 12.5) + `<p class="cap" style="margin:0">netpol.yaml (1 of 4): default-deny-ingress, web-to-api, api-to-postgres, api-and-worker-to-redis.</p>` +
    box('The limit', 'GET, POST, DELETE on web → api:3000 all pass — it cannot see inside the request.', 'do2'),
    netGraph() + cmp(['04', 'connections (program 04)', 'result'], [
      ['3 paths', 'web → api :3000 · api → postgres :5432 · worker → redis :6379', cho],
      ['5 others', 'web → postgres · worker → postgres · web → redis · api → api · web → api :22', chan],
      ['L7, web → api', '<b>GET</b> /rooms · <b>POST</b> /rooms · <b>DELETE</b> /rooms/7', `${cho} — all three!`],
    ], { fs: 14.5, kw: 110, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">Simulation (no egress, namespaceSelector, ipBlock, CNI) — ${TR}.</p>`, 'r46') },

  { t: 'Half 2: a library in code does retries', body: two(
    nho(sql(`async function goi(url, opt = {}, { thuLai = 3, timeoutMs = 100 } = {}) {
  const lai = (opt.method ?? 'GET') === 'GET' ? thuLai : 0;
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(timeoutMs) });
      if (r.status < 500 || i >= lai) return \`HTTP \${r.status} sau \${i + 1} lượt\`;
    } catch (e) { if (i >= lai) return \`LỖI \${e.name} sau \${i + 1} lượt\`; }
    await new Promise((r) => setTimeout(r, 10 * 2 ** i));
  }
}`, { sm: true, lang: 'javascript', hl: [2, 5, 8] }), 12) + `<p class="cap" style="margin:0">06-thu-vien.mjs core function (“sau … lượt” = “after … tries”). Retries only GET; backs off 10 then 20 ms.</p>` +
    sh(`GET  /rooms   -> HTTP 200 after 3 tries
POST /rooms   -> HTTP 503 after 1 try
GET  /cham    -> ERROR TimeoutError after 2 tries
Times the server actually received POST /rooms: 1`, { title: 'real Node server answering 503 twice — ' + TR, sm: true, hl: [2, 4] }),
    icards([
      ['sync', 'GET retried until 200', '3 tries with backoff — like a mesh, almost free.', G],
      ['shield', 'POST sent once', 'The 503 goes straight back; the server counted <b>one</b> POST — no idempotency key, no retry.', R],
      ['clock', '/cham hits the timeout', '100 ms on both tries instead of hanging forever.', O],
      ['list', 'One shared function', 'Only if there is ONE calling function, not three styles.', B],
    ], 1), 'r64') },

  { t: 'Four questions before installing a mesh', body: `
${steps([
    '<b>What is the real problem?</b> Write exactly one sentence: “the customer requires internal encryption”, “several teams need traffic splitting”…',
    '<b>Does a cheaper step solve it?</b> NetworkPolicy, a library, Gateway API, permission checks inside the API.',
    '<b>Is there a team to run the mesh?</b> Who is on call when a proxy fails, who upgrades it alongside the cluster?',
    '<b>Measure before and after:</b> p50/p99, CPU/RAM. Errors do not drop or the requirement is not met ⇒ remove it.',
  ])}
${two(box('Trap — a NetworkPolicy that does nothing', 'Kubernetes docs: creating a NetworkPolicy without a controller that implements it has <b>no effect</b> — you need a CNI that supports it. Your local cluster may be exactly that. Always test with an “intruder” Pod: until you have <b>seen it blocked</b>, you are not protected.', 'do2'),
    box('When a mesh IS worth it', 'Several together: many teams and languages · encryption and service identity mandatory and provable · L7 rules by identity · consistent splits/retries/metrics across dozens of services · <b>someone assigned to run it</b> (the most common reason meshes fail: nobody upgrades it).', 'xanh'))}` },

  { t: 'Where you are in the cluster', body: `
${layers([
    { t: '1 · CNI on every node', s: 'enforces NetworkPolicy — if it does not support it, your policy is just paper', i: 'net', mau: G },
    { t: '2 · API server + etcd', s: 'stores NetworkPolicy, Routes and the mesh’s CRDs — meshes and distributions both add objects here', i: 'db', mau: B },
    { t: '3 · kubelet + runtime', s: 'runs the app container and, in sidecar style, the proxy container in the same Pod', i: 'server', mau: N },
    { t: '4 · Admission', s: 'the intake gate — ' + 'injects sidecars; on OpenShift also where security rules decide if a Pod may run', i: 'door', mau: P },
  ])}
${box('On a company project', 'As a backend developer on an outsourcing project, a mesh is quite likely <b>already installed</b> by the platform team. Your job: recognise it (the first command of the kind steps), know your Pod has an extra proxy, and know why a request got rejected.', 'lam')}` },

  { t: 'How OpenShift differs from plain Kubernetes', body: `
${cmp(['Topic', 'Plain Kubernetes', 'OpenShift (a map to check)'], [
    ['Command-line tool', 'kubectl', '<code>oc</code> — the familiar commands plus its own (login, create project…)'],
    ['Partitioning', 'Namespace', '<b>Project</b> wraps a Namespace and adds management info'],
    ['Exposing HTTP', 'Ingress or Gateway API', '<b>Route</b> (OpenShift-only) via the platform router; Ingress still exists'],
    ['What a container may do', 'Pod Security Standards (8.3)', '<b>Security Context Constraints (SCC)</b>: no root by default, UIDs assigned per project'],
    ['Installing software with a lifecycle', 'Helm, manifests', 'OperatorHub + Operator Lifecycle Manager'],
    ['Images and builds', 'External registry, your CI', 'Built-in registry, ImageStream; in-cluster builds'],
    ['Cluster upgrades', 'You orchestrate them (ch. 10)', 'The platform orchestrates, node OS included'],
  ], { fs: 16, kw: 290, hm: ['#404040', B, R] })}
${two(box('Same core API', 'Red Hat’s platform on Kubernetes (OKD = community edition): your app is still Pods, Deployments, Services, ConfigMaps, Secrets. The difference is the layers on top — above all <b>stricter defaults</b>.', 'lam'),
    box('Not verified', 'No row was checked against Red Hat’s docs for a specific version — cross-check (OKD / OpenShift documentation) before relying on it.', 'do2'))}` },

  { t: 'Portable manifests: run where root is forbidden', body: two(
    nho(yml(`    spec:
      securityContext:
        runAsNonRoot: true
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: labflow-api:1.0.0
          ports:
            - containerPort: 3000
          securityContext:
            allowPrivilegeEscalation: false
            capabilities:
              drop: [ALL]`, { sm: true, hl: [3, 5, 10, 12, 14] }), 13.5) + `<p class="cap" style="margin:0">portable-ok.yaml — Deployment <b>api-portable</b>, Pod template spec.</p>` +
    box('Trap — “it ran on kind, so it runs on OpenShift”', 'kind does not block root. Put the restricted check in CI (7.3, 8.3) and test the image with <code>docker run --user 12345</code>.', 'do2'),
    cmp(['Program 05', 'result'], [
      ['portable-ok.yaml / api-portable', '<span class="xanh">pass</span>'],
      ['portable-root.yaml / nginx-root', '<span class="do">NOT portable — 6 points</span>'],
      ['· runAsNonRoot not true', 'restricted'],
      ['· runAsUser=0 (root)', 'restricted'],
      ['· allowPrivilegeEscalation not false', 'restricted'],
      ['· capabilities: ALL not dropped', 'restricted'],
      ['· seccompProfile not RuntimeDefault', 'restricted'],
      ['· port 80 &lt; 1024 ⇒ use ≥ 1024', 'lesson’s heuristic'],
    ], { fs: 15, kw: 300, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Pod Security Standards simulation — ${TR}. Not real SCC.</p>` +
    box('Do not ask for “anyuid”', 'Granting the anyuid / privileged SCC to the whole project removes the protection the platform gave you. <b>Fix the image</b>: arbitrary UID, group-writable dirs.', 'lam'), 'r46') },

  { t: 'Rancher, K3s, RKE2 and managed clusters', body: `
${rancherDia()}
${two(cmp(['Name', 'What it is · use it when'], [
    ['Rancher', 'Manages many clusters; sits <b>on top of</b> Kubernetes, not a separate build · many clusters in many places'],
    ['K3s', 'Conformant Kubernetes as one binary or small image, sqlite3 by default · small machines, edge, a small VPS'],
    ['RKE2', 'Rancher’s security-focused build (CIS, FIPS 140-2 mode) · data centres with strict standards'],
    ['EKS, GKE, AKS', 'Cloud-managed clusters (10.1) · you do not want to run the control plane'],
  ], { fs: 15.5, kw: 130, hm: ['#404040', B] }),
    box('Rancher is often the front door', 'Log in, pick a cluster, download a kubeconfig, then kubectl as usual.', 'lam') +
    box('Same everywhere', 'All claim conformance ⇒ the core API works as you learned. Do not assume <b>Route, SCC, ImageStream</b> exist elsewhere — OpenShift-only.', 'do2'), 'r64')}` },

  { t: 'What if…', body: icards([
    ['lock', 'A contract demands “encrypt every internal connection”?', 'A real, concrete reason to consider a mesh. Still compare alternatives (TLS to each database, cert-manager), then choose by measurement and by who can operate it.', R],
    ['clock', 'One service gets much slower with the mesh?', 'Measure each leg: p50/p99 straight to the Pod vs through the proxy; check the proxy has enough CPU (a low limit makes it the bottleneck).', O],
    ['net', 'NetworkPolicy blocks DNS too?', 'With egress policies, allow Pods to reach CoreDNS or service names stop resolving. The ingress-only policies here do not have that problem.', B],
    ['term', 'Your company uses OpenShift, you know kubectl?', 'Most of it works; login usually goes through <code>oc login</code>; platform objects need <code>oc</code> or kubectl with the exact resource name.', P],
    ['server', 'You only have one VPS?', 'Most reasons for a mesh do not apply. If you ever try Kubernetes on one small VPS, <b>K3s</b> was made for that size.', G],
    ['warn', 'A mesh “for safety”?', 'Name the one problem it solves and an exit criterion — or do not install it.', N],
  ], 3) },

  { t: 'Step by step on your kind cluster', body: `
${sh(`$ kubectl get crd | grep -i -E "istio|linkerd|gateway"      # step 1: is there a mesh?
$ kubectl get ns && kubectl get pods -A
$ kubectl create namespace labflow                          # step 2: intruder test
$ kubectl -n labflow run api --image=nginx:1.27 --port=80 --labels=app=api
$ kubectl -n labflow run web --image=busybox:1.36 --labels=app=web -- sleep 3600
$ kubectl -n labflow run intruder --image=busybox:1.36 --labels=app=intruder -- sleep 3600
$ kubectl -n labflow expose pod api --port=80
$ kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api    # before
$ kubectl apply -f netpol-thu.yaml
$ kubectl -n labflow exec web -- wget -qO- -T 3 http://api         # after
$ kubectl -n labflow exec intruder -- wget -qO- -T 3 http://api    # after`, { title: 'reference — kind cluster (excerpt of section 9, not run in the lesson)', sm: true })}
${cmp(['Check', 'You should see'], [
    ['step 1 on fresh kind', 'no istio/linkerd CRD (maybe a gateway one from ch. 3); default namespaces; system Pods Running'],
    ['before the policy', 'web and intruder both print the nginx welcome page'],
    ['after the policy', 'web still gets the page; intruder <b>times out after 3 s</b> — no page'],
    ['intruder still reads it?', 'the CNI does not enforce NetworkPolicy — rebuild kind with another CNI (check kind docs)'],
  ], { fs: 15, kw: 220, hm: ['#404040', G] })}` },

  { t: 'Incidents, attackers — and cuongthai.com', body: two(
    icards([
      ['fire', 'Datadog, 08/03/2023', 'systemd update ⇒ systemd-networkd restart (Ubuntu 22.04, v249) deleted Cilium’s routes ⇒ nodes cut off. Roll updates in small batches; check node-to-node right after.', R],
      ['map', 'Reddit “Pi-Day”, 14/03/2023', 'Hours of outage after 1.23 → 1.24: Calico + a node label that no longer existed. Rehearse upgrades on a prod-like cluster.', O],
      ['key', 'CVE-2018-1002105 (12/2018)', 'Critical API-server privilege escalation. mTLS does not hide a control-plane hole: patch on time.', P],
    ], 1),
    box('Attacker’s corner', 'An attacker owns the web Pod. Without NetworkPolicy it probes PostgreSQL and Redis directly; with default-deny it touches only the ports you opened — a <b>small blast radius</b>. A mesh does not replace that.', 'do2') +
    box('cuongthai.com: a mesh buys nothing', 'Cloudflare → nginx → Compose on one 6 GB VPS. Internal calls stay on one machine; retries live in Express/Next.js; nginx routes. 9 × 60 MB of proxies ≈ a tenth of the RAM, while the real incidents (exit 137, full disk, wrong image ⇒ 502) are <b>build and resource</b> problems. Keep the smoke test, disk cleanup and measurement.', 'lam'), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
    ['book', 'A decision record', '“Do we use a mesh” = platform decision: reason, alternatives, exit criteria.', B],
    ['git', 'Policies in Git', 'NetworkPolicy next to the Deployment; default-deny in every namespace.', G],
    ['layers', 'Staging first', 'Mesh policies and SCC tried in staging; prod via CI/GitOps.', O],
    ['list', 'Runbook line', 'CrashLoopBackOff / OOMKilled: does the Pod have a sidecar? Which container died?', R],
  ], 4)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'What is a mesh for — and its cost? → encrypt, retry, split, measure without code changes; extra CPU/RAM, extra legs, one more system.'],
    ['Fresher', 'Policy created, nothing blocked — why? → the CNI does not enforce it. NetworkPolicy is cheap but cannot encrypt or see HTTP.'],
    ['1–2 yrs', '6 services: install a mesh? → name the real problem, try NetworkPolicy + libraries, measure, is there a team? Change mind for mandatory encryption / many teams.'],
    ['3+ yrs', 'Image fails with permission errors on OpenShift? → logs + events; runs as root or writes where it may not ⇒ fix the image (arbitrary UID), never ask for anyuid.'],
  ], { fs: 15.5, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>A mesh has <b>three prices</b>: operations, CPU/RAM, latency — measure, do not guess</li>
<li><b>NetworkPolicy</b> is cheap but cannot encrypt or see HTTP, and needs a CNI that enforces it</li>
<li>Retries and timeouts fit in <b>one Node function</b>; retry only idempotent calls</li>
<li>A mesh pays off with many teams and languages, mandatory encryption and an <b>operating team</b></li>
<li><b>OpenShift</b>: core API + Route, SCC, Project, OperatorHub, no root · <b>Rancher</b> manages clusters</li>
</ul>
${box('Next', 'Lesson <b>10.4 — certification</b> (is CKAD/CKA worth it?) and the Linux Foundation’s CKA page for cluster administration.', 'lam')}` },
]);
