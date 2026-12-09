/**
 * k8s-03-1 — Kubernetes · Chapter 3 · Lesson 3.1 "Service types: ClusterIP, NodePort, LoadBalancer" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s03-services-and-networking.mjs › k8s-3-1-service. YAML = chép nguyên tệp của bài (có trích đoạn).
 * Output kubectl (create service … --dry-run=client, kubectl 1.34.1 thật, không cụm) và dòng REDIS_* = chép nguyên từ bài.
 * Output các chương trình mô phỏng 02-ip-doi / 03-endpoint / 04-loai / 05-bien-moi-truong in tiếng Việt ⇒ KHÔNG dán nguyên;
 * số liệu (thứ tự pod-a…pod-d, cờ ready/serving/terminating 4 thời điểm, kết quả từng loại Service, Cluster/Local, NaN) được đọc
 * từ output đó rồi vẽ thành hình/bảng tiếng Anh. Lệnh ở mục "step by step" chưa chạy trong bài (máy soạn không có cụm) ⇒ chỉ in lệnh.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps, hub } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-03-1', code: 'K8S 3.1', title: 'Service types: ClusterIP, NodePort, LoadBalancer', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', Gr = '#8a8a8a';

/* Tổng đài: gọi thẳng số riêng của nhân viên (IP Pod) vs gọi số tổng đài (Service). */
const switchboard = () => {
  const pod = (x, y, t, s, m, dead = false) => `<rect x="${x}" y="${y}" width="190" height="62" rx="10" fill="${dead ? '#f4f4f4' : m + '14'}" stroke="${dead ? '#bbb' : m}" stroke-width="2.2" ${dead ? 'stroke-dasharray="6 4"' : ''}/>` +
    ic('pod', { x: x + 10, y: y + 18, s: 26, m: dead ? '#aaa' : m }) +
    `<text x="${x + 44}" y="${y + 28}" font-size="18" font-weight="700" fill="${dead ? '#999' : m}">${t}</text>` +
    `<text x="${x + 44}" y="${y + 50}" font-family="Menlo,monospace" font-size="13" fill="#555">${s}</text>`;
  return `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
<defs><marker id="sb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>
<marker id="sr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${R}"/></marker></defs>
<rect x="0" y="100" width="170" height="74" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2.5"/>${ic('laptop', { x: 12, y: 120, s: 32, m: N })}
<text x="54" y="134" font-size="19" font-weight="800" fill="${N}">web app</text><text x="54" y="158" font-size="14" fill="#555">the caller</text>
<line x1="172" y1="112" x2="692" y2="40" stroke="${R}" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#sr)"/>
<text x="190" y="40" font-size="17" font-weight="700" fill="${R}">saved Pod IP 10.244.1.11 → ✗ ECONNREFUSED</text>
${pod(700, 8, 'pod-a (gone)', 'replaced on deploy', R, true)}
<line x1="172" y1="160" x2="368" y2="184" stroke="${N}" stroke-width="3" marker-end="url(#sb)"/>
<rect x="372" y="132" width="270" height="104" rx="16" fill="${B}" stroke="${B}"/>${ic('phone', { x: 389, y: 148, s: 30, m: '#fff' })}
<text x="430" y="170" font-size="20" font-weight="800" fill="#fff">Service labflow-api</text>
<text x="390" y="198" font-size="15" fill="#e8f0f8">fixed name + ClusterIP</text>
<text x="390" y="220" font-size="15" fill="#e8f0f8">= the switchboard number</text>
<line x1="644" y1="160" x2="696" y2="111" stroke="${G}" stroke-width="2.5" marker-end="url(#sb)"/>
<line x1="644" y1="184" x2="696" y2="174" stroke="${G}" stroke-width="2.5" marker-end="url(#sb)"/>
<line x1="644" y1="208" x2="696" y2="240" stroke="${G}" stroke-width="2.5" marker-end="url(#sb)"/>
${pod(700, 80, 'pod-b', '10.244.1.12', G)}${pod(700, 144, 'pod-c', '10.244.1.13', G)}${pod(700, 208, 'pod-d (new)', '10.244.2.27', '#7b4bb3')}
<rect x="906" y="80" width="204" height="190" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="1.5"/>
<text x="1008" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="${B}">who is on duty</text>
<text x="1008" y="146" text-anchor="middle" font-size="16" fill="#333">changes all the time;</text>
<text x="1008" y="172" text-anchor="middle" font-size="16" fill="#333">the caller never</text>
<text x="1008" y="198" text-anchor="middle" font-size="16" fill="#333">needs to know</text>
<text x="1008" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="${G}">same number,</text>
<text x="1008" y="258" text-anchor="middle" font-size="16" font-weight="700" fill="${G}">new staff</text>
</svg>`;
};

/* Hàng chip: kết quả 02-ip-doi.mjs (đọc từ output). */
const PODM = { 'pod-a': O, 'pod-b': B, 'pod-c': G, 'pod-d': '#7b4bb3' };
const chips = (rows) => {
  const H = rows.length * 62 + 8;
  let s = `<svg viewBox="0 0 1110 ${H}" width="1110" height="${H}" font-family="Arial">`;
  rows.forEach(([lab, sub, items, sep], i) => {
    const y = 6 + i * 62;
    if (sep) s += `<line x1="0" y1="${y - 4}" x2="1110" y2="${y - 4}" stroke="#ddd" stroke-width="1.5"/>`;
    s += `<text x="0" y="${y + 24}" font-size="19" font-weight="700" fill="#333">${lab}</text><text x="0" y="${y + 46}" font-size="15" fill="#777">${sub}</text>`;
    let x = 470;
    for (const it of items) {
      if (it === 'ECONNREFUSED') {
        s += `<rect x="${x}" y="${y + 8}" width="240" height="40" rx="8" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/><text x="${x + 120}" y="${y + 34}" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${R}">✗ ECONNREFUSED</text>`;
        x += 250; continue;
      }
      const m = PODM[it];
      s += `<rect x="${x}" y="${y + 8}" width="96" height="40" rx="8" fill="${m}18" stroke="${m}" stroke-width="2.2"/><text x="${x + 48}" y="${y + 34}" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${m}">${it}</text>`;
      x += 106;
    }
  });
  return s + '</svg>';
};

/* EndpointSlice ở 4 thời điểm (03-endpoint.mjs). st: R = ready, T = serving+terminating, N = not ready, '' = không có. */
const moments = () => {
  const M = [
    ['1 · all 3 Ready', ['R', 'R', 'R', ''], 'api-1, api-2, api-3'],
    ['2 · api-2 fails probe', ['R', 'N', 'R', ''], 'api-1, api-3'],
    ['3 · api-3 deleting, api-4 new', ['R', 'R', 'T', 'N'], 'api-1, api-2'],
    ['4 · api-3 gone, api-4 Ready', ['R', 'R', '', 'R'], 'api-1, api-2, api-4'],
  ];
  const IP = ['10.244.1.11', '10.244.1.12', '10.244.1.13', '10.244.2.27'];
  const cw = 268, gap = 12;
  let s = `<svg viewBox="0 0 1110 352" width="1110" height="352" font-family="Arial">`;
  M.forEach(([h, st, to], k) => {
    const x = k * (cw + gap) + 2;
    s += `<rect x="${x}" y="2" width="${cw}" height="346" rx="12" fill="#fafafa" stroke="#ccc" stroke-width="1.5"/>`;
    s += `<text x="${x + cw / 2}" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="${B}">${h}</text>`;
    st.forEach((v, i) => {
      const y = 46 + i * 62;
      if (!v) { s += `<rect x="${x + 12}" y="${y}" width="${cw - 24}" height="52" rx="9" fill="none" stroke="#ddd" stroke-dasharray="5 4"/>`; return; }
      const m = v === 'R' ? G : v === 'T' ? O : R, lab = v === 'R' ? 'ready' : v === 'T' ? 'serving · terminating' : 'not ready';
      s += `<rect x="${x + 12}" y="${y}" width="${cw - 24}" height="52" rx="9" fill="${m}16" stroke="${m}" stroke-width="2"/>`;
      s += `<text x="${x + 24}" y="${y + 22}" font-size="17" font-weight="800" fill="${m}">api-${i + 1}</text><text x="${x + cw - 24}" y="${y + 22}" text-anchor="end" font-size="15" font-weight="700" fill="${m}">${lab}</text>`;
      s += `<text x="${x + 24}" y="${y + 43}" font-family="Menlo,monospace" font-size="13.5" fill="#555">${IP[i]}:3000</text>`;
    });
    s += `<text x="${x + cw / 2}" y="310" text-anchor="middle" font-size="14" fill="#666">new connections go to</text>`;
    s += `<text x="${x + cw / 2}" y="334" text-anchor="middle" font-size="16" font-weight="800" fill="#333">${to}</text>`;
  });
  return s + '</svg>';
};

/* externalTrafficPolicy: 3 node, hai Pod đều ở "worker" (04-loai.mjs). */
const etp = () => {
  const N3 = [['control-plane', 0], ['worker', 2], ['worker2', 0]];
  const cw = 350, gap = 30;
  let s = `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">`;
  N3.forEach(([nm, np], k) => {
    const x = k * (cw + gap);
    s += `<rect x="${x}" y="4" width="${cw}" height="118" rx="12" fill="#fffaf5" stroke="${O}" stroke-width="2.2"/>`;
    s += ic('server', { x: x + 12, y: 14, s: 24, m: N }) + `<text x="${x + 44}" y="33" font-size="18" font-weight="800" fill="${N}">${nm}</text>`;
    s += `<text x="${x + cw - 12}" y="33" text-anchor="end" font-family="Menlo,monospace" font-size="14" fill="#555">&lt;node IP&gt;:30080</text>`;
    if (!np) s += `<text x="${x + cw / 2}" y="86" text-anchor="middle" font-size="16" fill="#999">no API Pod here</text>`;
    for (let j = 0; j < np; j++) {
      const px = x + 30 + j * 150;
      s += `<rect x="${px}" y="54" width="135" height="50" rx="9" fill="#f1f9f4" stroke="${G}" stroke-width="2"/>` + ic('pod', { x: px + 8, y: 66, s: 26, m: G }) +
        `<text x="${px + 42}" y="86" font-size="17" font-weight="700" fill="#1f6b40">api-${j + 1}</text>`;
    }
    const row = (y, pol, ok, txt, txt2) => {
      const m = ok ? G : R;
      s += `<rect x="${x}" y="${y}" width="${cw}" height="74" rx="10" fill="${m}12" stroke="${m}" stroke-width="1.8"/>`;
      s += `<text x="${x + 14}" y="${y + 26}" font-size="16" font-weight="800" fill="${m}">${pol}</text>`;
      s += `<text x="${x + 14}" y="${y + 50}" font-size="16" fill="#333">${txt}</text>`;
      if (txt2) s += `<text x="${x + 14}" y="${y + 68}" font-size="14" fill="#666">${txt2}</text>`;
    };
    row(134, 'Cluster (default)', true, '→ api-1 or api-2', 'Pod sees a rewritten source IP (SNAT)');
    row(218, 'Local', !!np, np ? '→ api-1 or api-2' : '✗ packet DROPPED', np ? 'Pod sees the client’s real IP' : 'no Pod on this node');
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Services and networking', bai: '3.1' }, [
  { cover: true, t: 'Service types:<br>ClusterIP, NodePort,<br>LoadBalancer', sub: 'Pods are replaced all the time —<br>the switchboard number stays put.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why you never call a <b>Pod IP</b> — and what a Service gives you instead</li>
<li>How the <b>EndpointSlice</b> directory is built, and what <b>ready / serving / terminating</b> mean</li>
<li><b>ClusterIP, NodePort, LoadBalancer</b> as three nested doors — plus headless, no-selector and ExternalName</li>
<li>Where packets really go, and why a Service balances <b>connections</b>, not requests</li>
<li>A diagnosis order for <b>“the Service cannot be reached”</b></li>
</ul>
${box('Key idea', 'The <b>selector</b> decides who enters the directory; <b>Ready</b> decides who takes traffic.', 'lam')}` },

  { t: 'Why Pod IPs are not usable', body: `
${switchboard()}
${two(cmp(['What changes Pod IPs', 'When you meet it'], [
    ['A rolling update', 'Every deploy'],
    ['Pod deleted / node failed', 'Incidents, maintenance'],
    ['Scaling replicas', 'Busy and quiet hours'],
  ], { fs: 21, kw: 270, hm: ['#404040', B] }),
    box('Common mix-up', 'A container <b>restarting inside the same Pod</b> keeps the Pod IP. The IP changes when the <b>Pod is replaced</b> — a new Pod, usually a different IP.', ''), 'r64')}` },

  { t: 'Simulation: a hard-coded address vs the “Service”', body: `
<p style="margin:0;font-size:22px">Demo <code>02-ip-doi.mjs</code>: each “Pod” is a real HTTP server on 127.0.0.1, the “Service” a fixed port forwarding <b>each new TCP connection</b>.</p>
${chips([
    ['At start — direct to pod-a', 'hard-coded :19901', ['pod-a']],
    ['At start — via Service', ':19900, 4 new connections', ['pod-a', 'pod-b', 'pod-c', 'pod-a']],
    ['pod-a dies — old address', 'pod-d starts elsewhere', ['ECONNREFUSED'], true],
    ['pod-a dies — via Service', ':19900, 4 new connections', ['pod-c', 'pod-d', 'pod-b', 'pod-c']],
    ['Keep-alive, 6 requests', 'one connection reused', ['pod-d', 'pod-d', 'pod-d', 'pod-d', 'pod-d', 'pod-d'], true],
    ['New connection each, 6 requests', 'one connection per request', ['pod-b', 'pod-c', 'pod-d', 'pod-b', 'pod-c', 'pod-d']],
  ])}
${box('Three readings', '① the hard-coded address dies with the Pod · ② through the Service you never need to know who was replaced · ③ <b>keep-alive sends all 6 requests to ONE Pod</b>.', 'lam')}` },

  { t: 'EndpointSlice: the directory behind a Service', body: two(
    steps(['A Service = a <b>selector</b> + ports, no Pod IPs', 'A controller finds Pods in the <b>same namespace</b> with <b>every</b> label', 'It writes <b>EndpointSlices</b>: IP, port, state', 'Pods change ⇒ the list changes, forever']) +
    cmp(['Flag', 'Meaning'], [
      ['serving', 'For Pods: maps to the Pod <b>Ready</b> condition'],
      ['terminating', 'Asked to be deleted, not gone yet'],
      ['ready', 'serving and not terminating: <b>takes new traffic</b>'],
    ], { fs: 19, kw: 140, hm: ['#404040', G] }),
    yml(`      containers:
        - name: api
          image: busybox:1.36
          ports:
            - name: http
              containerPort: 3000
          readinessProbe:
            httpGet:
              path: /ready.html
              port: http
            periodSeconds: 2
            failureThreshold: 1`, { sm: true, hl: [7, 8, 9] }) +
    box('Ready comes from the probe', 'Delete <code>/ready.html</code> ⇒ the Pod is <b>not ready without dying</b>. No probe ⇒ a running container counts as ready.', ''), 'r46') },

  { t: 'The directory at four moments', body: `
${moments()}
${two(box('Not ready ≠ removed', 'A Pod failing its probe <b>stays listed</b> with <code>ready=false</code>. A terminating Pod may still be <code>serving=true</code> but is <code>ready=false</code>.', 'lam'),
      box('Stop using <code>get endpoints</code>', 'The old Endpoints API is deprecated since 1.33. Read <code>endpointslices</code> filtered by the <code>kubernetes.io/service-name</code> label — a Service can have several slices.', 'do2'))}` },

  { t: 'Three nested doors', to: true, body: two(
    layers([
      { t: 'LoadBalancer', s: 'external address → (by default) into the nodePort', i: 'cloud', mau: R },
      { t: 'NodePort', s: '<code>Node-IP:30080</code> on EVERY node, range 30000–32767', i: 'door', mau: O },
      { t: 'ClusterIP', s: 'virtual IP + name → one Ready Pod on <code>targetPort</code>', i: 'net', mau: B },
      { t: 'Pod', s: 'the app itself listens on 3000', i: 'pod', mau: G },
    ], { thut: 22 }),
    icards([
      ['phone', 'ClusterIP — default', 'An internal extension number. Reachable only inside the cluster.', B],
      ['door', 'NodePort', 'A numbered side door on every node.', O],
      ['cloud', 'LoadBalancer', 'A main gate with a guard — built by a cloud or an add-on.', R],
    ], 1), 'r64') + box('Each outer door includes the ones inside', 'A LoadBalancer Service also has a nodePort and a clusterIP. Companies default to <b>ClusterIP</b>: asking for NodePort or LoadBalancer needs a reason — it costs money and widens the attack surface.', 'lam') },

  { t: 'port, targetPort, nodePort — and containerPort', body: two(
    yml(`apiVersion: v1
kind: Service
metadata:
  name: labflow-api-nodeport
  namespace: bai-3-1
spec:
  type: NodePort
  selector:
    app: labflow-api
  ports:
    - name: http
      port: 80
      targetPort: http
      nodePort: 30080`, { sm: true, hl: [12, 13, 14] }) +
    `<ul style="font-size:20px"><li><b>port</b> — the Service’s own port</li><li><b>targetPort</b> — where the container receives (by name ⇒ change the number in one place)</li><li><b>nodePort</b> — opened on every node</li></ul>`,
    cmp(['The app listens on 3000, and…', 'Result'], [
      ['<code>targetPort: 3000</code>, no containerPort declared', '<span class="xanh">Works</span>'],
      ['<code>targetPort: http</code>, Pod port <code>http</code> = 3000', '<span class="xanh">Works</span> — name → 3000'],
      ['<code>targetPort: http</code>, no port named http', '<span class="do">Fails</span> — no number'],
      ['containerPort + targetPort 8080, app on 3000', '<span class="do">Fails</span> — nobody on 8080'],
    ], { fs: 19, hm: ['#404040', B] }) +
    box('A room number plate', '<code>containerPort</code> is a declaration. Hanging the plate puts nobody in the room; removing it does not make them leave. The <b>app listening</b> opens the port.', ''), 'r46') },

  { t: 'Trap: the generated skeleton guesses the selector', body: two(
    sh(`$ kubectl create service clusterip labflow-api-headless \\
    --clusterip=None --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-api-headless
  name: labflow-api-headless
spec:
  clusterIP: None
  selector:
    app: labflow-api-headless
  type: ClusterIP
status:
  loadBalancer: {}`, { hl: [11, 12], title: 'real kubectl 1.34.1 · client only, no cluster' }),
    icards([
      ['tag', 'Selector = the Service NAME', 'The name is <code>labflow-api-headless</code>, so the selector became <code>app: labflow-api-headless</code>.', R],
      ['pod', 'Our Pods say', '<code>app: labflow-api</code> — no match.', O],
      ['x', 'No error at all', 'Apply succeeds and the directory stays <b>empty</b>. Always re-read selector and ports.', R],
    ], 1), 'r64') },

  { t: 'What each type receives (no load balancer provider)', giua: true, body: `
${cmp(['Service', 'Type', 'What it gets (from demo 04-loai.mjs)'], [
    ['labflow-api', 'ClusterIP', 'a clusterIP — callable from inside the cluster'],
    ['labflow-api-nodeport', 'NodePort', 'clusterIP + nodePort <b>30080 on EVERY node</b>'],
    ['labflow-api-lb', 'LoadBalancer', 'clusterIP + auto nodePort (30000–32767) + external address <span class="do">&lt;pending&gt;</span>'],
    ['labflow-api-headless', 'Headless', 'no virtual IP; DNS returns the Pod IPs directly'],
    ['bao-cao', 'ExternalName', 'only a DNS alias → reports.example.com'],
    ['postgres-ngoai', 'ClusterIP', 'clusterIP, <b>no selector</b> → you write the EndpointSlice'],
  ], { fs: 21, kw: 250, hm: ['#404040', O, B] })}
${two(box('Pending is not a YAML error', 'Kubernetes ships no load balancer. On kind, run <b>cloud-provider-kind</b> separately to try it.', 'lam'),
      box('On a cloud: one LB = one bill', 'With 10 APIs to publish, teams open <b>one door</b> and route by hostname with Ingress or the Gateway API.', ''))}` },

  { t: 'Where packets go — and why keep-alive piles up load', to: true, body: `
${flow([
    { t: 'web calls labflow-api', s: 'DNS → the ClusterIP', mau: O },
    { t: 'node kernel', s: 'matches ClusterIP:80 rule', mau: B },
    { t: 'rewrite (NAT)', s: '→ Pod-IP:3000', mau: N },
    { t: 'whole connection', s: 'sticks to that Pod', mau: G },
  ], { h: 120, fs: 21 })}
${two(`<ul style="font-size:21px">
<li><b>kube-proxy</b> installs rules in the Linux kernel; packets do <b>not</b> pass through the kube-proxy process</li>
<li>iptables picks a ready endpoint <b>at random</b></li>
<li>A Service works at <b>layer 4</b>: it never reads HTTP requests</li>
<li>Don’t test with <code>ping</code> — call the real port with curl/wget</li>
</ul>`, box('It balances CONNECTIONS', 'Pools, HTTP/2 and gRPC keep connections open ⇒ most load lands on a few Pods; new Pods get nothing. Fix: a max connection lifetime, or a layer 7 balancer.', 'do2') +
      box('sessionAffinity: ClientIP', 'Sticks a client to one Pod (10800 s) — by source IP, so many users behind one IP pile up. Sessions belong in Redis/DB.', 'lam'), 'r46')}` },

  { t: 'NodePort and externalTrafficPolicy', giua: true, body: `
${etp()}
${two(box('Local + LoadBalancer', 'Kubernetes adds <code>healthCheckNodePort</code>: the LB asks each node <code>/healthz</code> and sends clients only to nodes with a local endpoint.', 'xanh'),
      box('Why it matters', 'Per-IP rate limits and client-IP logs are wrong if the app only sees a node IP. Calling <code>node:nodePort</code> directly has no health check.', 'do2'))}` },

  { t: 'Three special kinds', body: two(
    yml(`kind: Service
metadata:
  name: postgres-ngoai
spec:
  ports:
    - name: postgres
      port: 5432
---
kind: EndpointSlice
metadata:
  name: postgres-ngoai-1
  labels:
    kubernetes.io/service-name: postgres-ngoai
endpoints:
  - addresses: ["192.0.2.10"]`, { hl: [12, 13] }) + `<p class="nho" style="margin:0">Excerpt of <code>labflow-ngoai.yaml</code> (namespace, targetPort, ports of the slice omitted).</p>`,
    icards([
      ['net', 'Headless — clusterIP: None', 'No virtual IP; DNS returns the Pod IPs and the client picks one. For clients that must know each Pod (StatefulSet, 5.2).', B],
      ['file', 'No selector', 'Kubernetes builds no directory; you write the EndpointSlice with the <code>service-name</code> label. E.g. a Postgres still outside the cluster.', O],
      ['link', 'ExternalName', 'Only a DNS alias (CNAME) → <code>reports.example.com</code>. Forwards nothing; Host header / TLS cert may not match.', R],
    ], 1)) },

  { t: 'Trap: a Service named redis breaks REDIS_PORT', body: two(
    sh(`REDIS_SERVICE_HOST=10.96.0.50
REDIS_SERVICE_PORT=6379
REDIS_PORT=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP=tcp://10.96.0.50:6379
REDIS_PORT_6379_TCP_PROTO=tcp
REDIS_PORT_6379_TCP_PORT=6379
REDIS_PORT_6379_TCP_ADDR=10.96.0.50`, { hl: [3], title: 'simulation 05-bien-moi-truong.mjs · 10.96.0.50 is made up' }) +
    cmp(['<code>Number(process.env.REDIS_PORT ?? 6379)</code>', 'Value'], [['No such variable (Docker Compose)', '<b>6379</b>'], ['In the Pod above', '<span class="do">NaN</span>']], { fs: 20, hm: [B, R] }) +
    box('Why it bites', 'An Express app that ran fine on Docker Compose computes <b>NaN</b> on Kubernetes — with no code change.', 'do2'),
    `<p style="margin:0;font-size:22px">The kubelet injects variables for every Service that <b>existed when the Pod started</b>.</p>` +
    icards([
      ['key', 'Set it yourself', 'Always define the variable in the manifest.', G],
      ['tag', 'App-specific names', 'e.g. <code>LABFLOW_REDIS_PORT</code>, not <code>REDIS_PORT</code>.', B],
      ['x', 'enableServiceLinks: false', 'In the Pod spec: no injected variables at all.', O],
    ], 1), 'r64') },

  { t: '“The Service cannot be reached” — the diagnosis tree', body: two(
    steps([
      '<b>Does the name resolve?</b> No ⇒ wrong name or namespace (3.2)',
      '<b>Does the EndpointSlice have addresses?</b> Empty ⇒ selector ≠ labels, or no Pods',
      '<b>Are the endpoints ready?</b> <code>ready: false</code> ⇒ readiness probe (describe pod)',
      '<b>Is targetPort what the app listens on?</b> Listen on <code>0.0.0.0</code>, not 127.0.0.1',
      '<b>Pod IP works, Service doesn’t?</b> ⇒ Service ports, NetworkPolicy, kube-proxy',
    ]),
    `<p style="margin:0;font-size:20px;font-weight:700;color:#245077">Who does what for one Service</p>` +
    layers([
      { t: 'API server + etcd', s: 'accept the Service, allocate ClusterIP and nodePort', i: 'db', mau: B },
      { t: 'kubelet', s: 'runs readiness probes ⇒ Ready', i: 'heart', mau: G },
      { t: 'EndpointSlice ctrl', s: 'matches Services with Pods, writes the directory', i: 'list', mau: O },
      { t: 'kube-proxy', s: 'turns the directory into kernel rules on each node', i: 'net', mau: N },
      { t: 'CoreDNS', s: 'answers “which address is labflow-api”', i: 'search', mau: R },
    ]) +
    box('', 'The API server is <b>not</b> on the path of user requests — it only keeps the map.', 'lam'), 'r46') },

  { t: 'The attacker’s angle', body: two(
    icards([
      ['shield', 'CVE-2020-8554 (Medium)', 'Anyone allowed to create Services can set <code>spec.externalIPs</code> and intercept traffic to that IP. A design flaw — <b>no patch</b>. Limit who edits Services (RBAC, 8.1), block externalIPs by admission.', R],
      ['db', 'Database on NodePort', '“Just to connect from my laptop” opens a port on <b>every node</b>. Public node IPs + no firewall ⇒ the whole Internet can knock.', O],
      ['warn', 'The lesson', 'The right to create a Service is the right to touch the <b>path of data</b>.', B],
    ], 1),
    sh(`$ kubectl -n <namespace> port-forward svc/postgres 5432:5432`, { title: 'terminal — reference, needs a cluster' }) +
    `<ul style="font-size:20px"><li>Left = laptop port, right = Service port</li><li>Listens on <b>localhost only</b>; Ctrl+C closes it</li><li>Port 5432 taken? Use <code>15432:5432</code></li><li>Needs a Service <b>with</b> a selector</li></ul>` +
    vsd('<p style="margin:0;font-size:20px">Switch Postgres to <code>type: NodePort</code> to reach it from a laptop</p>', '<p style="margin:0;font-size:20px">Keep it on <b>ClusterIP</b>; open a temporary <code>port-forward</code></p>') +
    box('', 'A ClusterIP alone is <b>not a lock</b> — limiting who talks to whom is NetworkPolicy’s job.', 'do2'), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'ClusterIP vs NodePort vs LoadBalancer?', 'Inside only · + a port on <b>every</b> node · + an external balancer via the nodePort. Pending on kind: nobody provides an LB.'],
    ['Intern', 'Why not call Pod IPs?', 'Pods are replaced on deploys, failures, scaling. A Service gives a stable address and sends only to ready Pods.'],
    ['1–2 yrs', 'Pods Running but the Service fails?', 'EndpointSlice empty ⇒ selector/namespace · listed but not ready ⇒ probe · ready ⇒ targetPort and listen address.'],
    ['3+ yrs', 'Added Pods, load still on one?', 'Per-connection balancing; long-lived connections are never re-balanced. Connection lifetimes, client-side over headless, or L7.'],
  ], { kw: 110, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', '“NodePort opens only on nodes running the Pod” · “a Service points at a Deployment” · “a Service does round-robin per request”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Pod IPs change with the Pods — <b>call the Service name</b></li>
<li>The <b>selector</b> decides who enters the EndpointSlice; <b>Ready</b> decides who takes traffic</li>
<li>LoadBalancer builds on NodePort, NodePort builds on ClusterIP</li>
<li>A Service balances <b>connections</b>, not individual requests</li>
<li>Unreachable? Check in order: <b>name → directory → ready → port</b></li>
<li>Default to ClusterIP; expose only with a reason</li>
</ul>
${box('Next', '<b>3.2 — Cluster DNS</b>: <code>name.namespace.svc.cluster.local</code>, search + ndots, CoreDNS, and debugging name resolution.', 'lam')}` },
]);
