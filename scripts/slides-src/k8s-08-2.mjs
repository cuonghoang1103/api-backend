/**
 * k8s-08-2 — Kubernetes · Chapter 8 · Lesson 8.2 "NetworkPolicies" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s08-security.mjs › k8s-8-2-network-policy.
 * Output 01-sinh (kubectl --dry-run=client thật) chép nguyên. Các chương trình 02–07 là MÔ PHỎNG in TIẾNG VIỆT
 * (QUA = allowed, CHẶN = blocked, ĐẠT = pass, "lỗi TRA TÊN" = name lookup fails…) ⇒ slide vẽ lại thành bảng/hình tiếng Anh,
 * đúng từng dòng, có ghi "Vietnamese output translated". Lệnh trên cụm kind bài ghi "Not run" ⇒ terminal nhãn "reference",
 * kết quả mong đợi lấy đúng câu "you should see" của bài.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-08-2', code: 'K8S 8.2', title: 'NetworkPolicies', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const ok = '<span class="xanh">allowed</span>', bl = '<span class="do">blocked</span>';
const TR = 'Vietnamese output translated';

const pod = (x, y, t, lab, m, w = 150, h = 50) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${m}" stroke-width="2.2"/>` +
  ic('pod', { x: x + 8, y: y + h / 2 - 12, s: 24, m }) +
  `<text x="${x + 38}" y="${y + (lab ? 22 : 31)}" font-size="17" font-weight="800" fill="${m}">${t}</text>` +
  (lab ? `<text x="${x + 38}" y="${y + 41}" font-family="Menlo,monospace" font-size="12" fill="#666">${lab}</text>` : '');

/* Mặc định mở hết: kẻ lạ / Pod namespace khác chạm thẳng postgres, redis, Internet. */
const openNet = () => {
  const W = 1110, H = 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('o1', R)}${MK('o2', G)}</defs>`;
  s += `<rect x="1" y="1" width="738" height="296" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="18" y="27" font-size="16" font-weight="800" fill="${B}">namespace bai-8-2</text>`;
  s += `<rect x="779" y="1" width="330" height="180" rx="14" fill="#faf6fd" stroke="${P}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<text x="796" y="27" font-size="16" font-weight="800" fill="${P}">namespace bai-8-2-giam-sat</text>`;
  s += pod(20, 46, 'web', 'app: web', B) + pod(186, 46, 'api', 'app: api', B) + pod(352, 46, 'worker', 'app: worker', B);
  s += pod(518, 46, 'gia-mao', 'app: prometheus', R, 170);
  s += pod(20, 140, 'la', 'app: la', R) + pod(518, 140, 'postgres', 'app: postgres', G, 170) + pod(518, 214, 'redis', 'app: redis', G, 170);
  s += pod(796, 62, 'prometheus', '', P, 150) + pod(956, 62, 'tam', 'app: tam', R, 140);
  s += `<rect x="796" y="206" width="310" height="76" rx="14" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>` + ic('cloud', { x: 808, y: 224, s: 38, m: O }) +
    `<text x="858" y="238" font-size="18" font-weight="800" fill="${N}">Internet</text><text x="858" y="262" font-family="Menlo,monospace" font-size="14" fill="#555">203.0.113.10:443</text>`;
  const L = (d, m, id) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="2.6" ${m === R ? 'stroke-dasharray="7 5"' : ''} marker-end="url(#${id})"/>`;
  s += L('M261,96 C300,140 420,150 514,158', G, 'o2');
  s += L('M170,166 H514', R, 'o1') + L('M170,180 C300,230 400,238 514,238', R, 'o1');
  s += L('M1026,112 C900,150 760,170 692,170', R, 'o1');
  s += L('M95,190 V282 H792', R, 'o1');
  s += `<text x="150" y="274" font-size="15" font-weight="700" fill="${R}">la → Internet: a way to carry data out</text>`;
  return s + '</svg>';
};

/* Sơ đồ đường đi cần mở (cổng = cổng của Pod đích). */
const paths = () => {
  const W = 1110, H = 296, bw = 170, bh = 54;
  const nd = (x, y, t, m, sub) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + bw / 2}" y="${y + (sub ? 24 : 33)}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="${x + bw / 2}" y="${y + 44}" text-anchor="middle" font-size="13" fill="#555">${sub}</text>` : '');
  const ar = (d, lx, ly, t) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/>` +
    `<rect x="${lx - 26}" y="${ly - 14}" width="52" height="22" rx="6" fill="#fff" stroke="${N}" stroke-width="1.2"/><text x="${lx}" y="${ly + 3}" text-anchor="middle" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${N}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('pa')}</defs>`;
  const A = (d) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/>`;
  s += nd(0, 121, 'outside', O, 'any source') + nd(250, 121, 'web :8080', B, '← open to any source') + nd(520, 121, 'api :3000', B, 'from web + prometheus') + nd(520, 4, 'prometheus', P, 'ns bai-8-2-giam-sat');
  s += nd(520, 238, 'worker', B, 'nobody calls in') + nd(860, 56, 'postgres :5432', G, 'from api + worker') + nd(860, 186, 'redis :6379', G, 'from api + worker');
  s += A('M170,148 H246') + A('M420,148 H516') + A('M605,58 V117');
  s += A('M690,140 C770,120 790,90 856,84') + A('M690,158 C770,180 790,205 856,210');
  s += A('M690,256 C780,220 800,110 856,96') + A('M690,272 C780,268 820,240 856,226');
  s += `<text x="1110" y="290" text-anchor="end" font-size="14" fill="#777">port = port of the destination Pod</text>`;
  return s + '</svg>';
};

/* Service :80 → Pod :3000 — policy phải ghi cổng POD. */
const portDia = () => {
  const W = 540, H = 120;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('pp')}</defs>`;
  s += `<rect x="2" y="20" width="200" height="72" rx="12" fill="${O}12" stroke="${O}" stroke-width="2.3"/><text x="102" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">Service api</text><text x="102" y="76" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">port: 80</text>`;
  s += `<path d="M204,56 H330" stroke="${N}" stroke-width="2.8" marker-end="url(#pp)"/><text x="267" y="46" text-anchor="middle" font-size="14" fill="#555">kube-proxy</text>`;
  s += `<rect x="334" y="20" width="200" height="72" rx="12" fill="${B}12" stroke="${B}" stroke-width="2.3"/><text x="434" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="${B}">Pod api</text><text x="434" y="76" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">3000 (name: http)</text>`;
  s += `<text x="434" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="${G}">← the policy sees THIS port</text>`;
  return s + '</svg>';
};

const st = (k) => ({ c: '<span class="xanh">connects</span>', d: '<span class="do">name lookup fails</span>', n: '<span style="color:#b36b00;font-weight:700">resolves, cannot connect</span>' }[k]);

export const slides = lamDeck({ chuong: 'Chapter 8 — Security', bai: '8.2' }, [
  { cover: true, t: 'NetworkPolicies', sub: 'In a fresh cluster every Pod can knock on<br>the database — until you lock the door.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>See why a fresh cluster is <b>open by default</b> — namespaces are not walls</li>
<li>Know <b>who really blocks</b> the packet (the CNI) and how to prove it</li>
<li>Write a <b>default deny</b>, open <b>DNS</b>, then open each path <b>by label</b></li>
<li>Avoid the one-dash bug that turns <b>AND into OR</b></li>
<li>Diagnose “the network just died” in a fixed order</li>
</ul>
${box('Picture it', 'A restaurant chain on opening day: no inner door is locked, so a lost customer walks into the cash room. A NetworkPolicy is an inner door that opens only for staff with business there — recognised by their <b>job badge (label)</b>, not by the seat they occupy (IP).', 'lam')}` },

  { t: 'Everything is open by default', body: `
${openNet()}
${two(box('Program 02 · 0 NetworkPolicies', 'All five tested connections are <b>allowed</b>: api→postgres, la→postgres, la→redis, giam-sat/tam→postgres, la→203.0.113.10:443. (Simulation — ' + TR + '.)', 'do2'),
      box('Real situation', 'A team shares one cluster. A teammate tries an unknown image from the Internet; it scans port 5432 and sees the team database. The password is the <b>only</b> barrier left.', ''))}` },

  { t: 'Who actually blocks the packet?', body: `
${flow([
    { t: '1 · kubectl apply', s: 'API server stores it in etcd', mau: B },
    { t: '2 · CNI watches', s: 'policies, Pods, their labels', mau: O },
    { t: '3 · packet rules', s: 'app=api → the IPs it has now', mau: N },
    { t: '4 · drop or pass', s: 'on the node; the Pod never knows', mau: G },
  ], { h: 118, fs: 19 })}
${icards([
    ['net', 'Calico · Cilium', 'Two CNIs (Container Network Interface plugins) that enforce NetworkPolicy.', B],
    ['box', 'kind: kindnet', 'Enforces NetworkPolicy since <b>kind v0.24.0</b>. Older clusters accept the YAML and block nothing.', O],
    ['cloud', 'Company / cloud cluster', 'Ask, or read the docs, to confirm enforcement is enabled.', G],
  ], 3)}
${box('Trap: the row in kubectl get networkpolicy', 'An existing object does not prove anyone enforces it — and no error appears. After applying a deny, <b>try a connection that must be blocked</b>. Still works? Your rule is a poster on the wall.', 'do2')}` },

  { t: 'Reading a NetworkPolicy', body: two(
    cmp(['Field', 'Meaning'], [
      ['podSelector', 'Which Pods it applies to, in the policy’s own namespace. <code>{}</code> = every Pod there'],
      ['policyTypes', '<b>Ingress</b> = traffic into the Pod · <b>Egress</b> = traffic it sends out'],
      ['ingress[].from<br>egress[].to', 'The allowed other side, inside a rule. A rule with no from/to matches <b>anyone</b>'],
      ['ports', 'Allowed ports on the <b>destination Pod</b>. No ports = every port'],
    ], { fs: 18, kw: 150, hm: ['#404040', B] }) + box('Write policyTypes explicitly', 'Omitted, Kubernetes fills in Ingress, plus Egress if there is an egress section — readers should not have to guess.', 'lam'),
    icards([
      ['shield', 'Isolated in a direction', '…when at least one policy selects the Pod and lists that direction. Nobody selects it ⇒ open.', B],
      ['list', 'Then only what is listed', 'Once isolated, only listed sources / destinations get through.', O],
      ['layers', 'Policies only add up', 'No deny rule, no priority. Adding a policy only opens more doors.', R],
      ['sync', 'Replies are automatic', 'Return packets of an allowed connection need no rule.', G],
    ], 1), 'r46') },

  { t: 'Two kinds of “empty” — opposite meanings', body: `
${cmp(['You write', 'Rules', 'Who gets in', 'Which ports'], [
    ['no <code>ingress</code> section', '0', '<span class="do">nobody</span>', 'none'],
    ['<code>ingress: []</code>', '0', '<span class="do">nobody</span>', 'none'],
    ['<code>ingress: [{}]</code>', '1', '<span class="xanh">every source</span>', 'every port'],
    ['a rule with only <code>ports: [{port: 3000}]</code>', '1', '<span class="xanh">every source</span>', 'TCP 3000'],
  ], { fs: 20, kw: 400, hm: ['#404040', B, O, G] })}
${two(yml(`# 3. one empty rule: everyone
spec:
  podSelector: {}
  policyTypes: [Ingress]
  ingress:
    - {}`, { hl: [6] }) + `<p class="cap" style="margin:0">Fragment 3 of 4 in the lesson — read, do not apply.</p>`,
    box('Ask first: is there any rule in the list?', 'Each <code>-</code> is one allow rule. A list with no rule lets nobody in; a rule with no condition matches everyone. Egress / <code>to</code> works the same way.', 'lam') +
    box('“Everyone except la”?', 'Standard NetworkPolicy cannot say it. Think the other way: <b>block everything, then list who may enter</b>.', 'do2'), 'r46')}` },

  { t: 'Block everything first, then open DNS', body: two(
    yml(`apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: chan-het
  namespace: bai-8-2
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress`, { hl: [7, 8, 9, 10] }) + `<p class="cap" style="margin:0">chan-het.yaml — every Pod, nothing allowed: a <b>default deny</b>. One per namespace.</p>` +
    box('Blocking egress blocks DNS too', 'Pods can no longer ask CoreDNS “where is postgres?” — open exactly port 53, UDP <b>and</b> TCP.', 'do2'),
    yml(`  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53`, { sm: true }) + `<p class="cap" style="margin:0">dns.yaml (policy cho-phep-dns, <code>podSelector: {}</code>, policyTypes Egress) — egress part.</p>` +
    box('NodeLocal DNSCache?', 'Pods may query a link-local address (169.254.0.0/16) on the node. Names still fail ⇒ check <code>/etc/resolv.conf</code>, add an ipBlock on port 53.', 'lam'), 'r46') },

  { t: 'Draw the paths before writing YAML', body: `
${paths()}
${flow([
    { t: 'Door 1 · egress of api', s: 'may api call postgres:5432?', mau: B },
    { t: 'the Pod network', s: 'packet crosses only if door 1 opens', mau: O },
    { t: 'Door 2 · ingress of postgres', s: 'does postgres accept api?', mau: G },
  ], { h: 106, fs: 19 })}
<p class="cap" style="margin:0">chan-het locked both doors, so <b>every path must be opened at both ends</b>. Both must say yes.</p>` },

  { t: 'luong.yaml: open each path by label', body: two(
    yml(`spec:
  podSelector:
    matchLabels:
      app: postgres
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: api
        - podSelector:
            matchLabels:
              app: worker
      ports:
        - port: 5432`, { sm: true, hl: [9, 12] }) + `<p class="cap" style="margin:0">NetworkPolicy <b>postgres</b> (spec). luong.yaml holds 5: web, api, worker, postgres, redis.</p>`,
    icards([
      ['pod', 'podSelector only', 'Matching Pods in the policy’s <b>own</b> namespace.', B],
      ['folder', 'namespaceSelector only', '<b>All</b> Pods in matching namespaces.', P],
      ['link', 'Both in one element', 'Matching Pods <b>AND</b> inside matching namespaces.', G],
      ['cloud', 'ipBlock', 'By IP range — for destinations outside the cluster.', O],
    ], 2) + box('A Job is a Pod too', 'A migration or backup Job has its own labels: after a default deny it is blocked until you add a path for them.', 'do2'), 'r46') },

  { t: 'Program 03: add one layer at a time', body: `
${cmp(['Layer', 'web → api:3000', 'api → postgres:5432', 'worker → redis:6379', 'la → postgres:5432'], [
    ['A · nothing yet', st('c'), st('c'), st('c'), st('c')],
    ['B · chan-het', st('d'), st('d'), st('d'), st('d')],
    ['C · chan-het + dns', st('n'), st('n'), st('n'), st('n')],
    ['D · + luong', st('c'), st('c'), st('c'), st('n')],
  ], { fs: 17, kw: 190, hm: ['#404040', B, B, B, R] })}
${two(cmp(['Remove only policy “postgres”, try api → postgres:5432', ''], [
    ['egress of api', '<span class="xanh">allow</span> (api’s rule)'],
    ['ingress of postgres', '<span class="do">no</span> (isolated by chan-het)'],
    ['result', '<span class="do">cannot connect</span>'],
  ], { fs: 17.5, kw: 200, hm: ['#404040', '#404040'] }) + `<p class="cap" style="margin:0">Simulation — ${TR}.</p>`,
    box('Read top to bottom', 'B: everything fails at the <b>name lookup</b> (as lesson 3.2 said). C: names resolve, connections do not. D: the three needed paths work, the stranger stays blocked. Last block: open one end, forget the other — still no connection.', 'lam'), 'r46')}` },

  { t: 'One dash turns AND into OR', body: `
${two(yml(`ingress:
  - from:
      - namespaceSelector:
          matchLabels:
            kubernetes.io/metadata.name: bai-8-2-giam-sat
        podSelector:
          matchLabels:
            app: prometheus`, { sm: true, hl: [6] }) + `<p class="cap" style="margin:0"><b>giam-sat.yaml</b> — one element: both must hold (AND)</p>`,
    yml(`ingress:
  - from:
      - namespaceSelector:
          matchLabels:
            kubernetes.io/metadata.name: bai-8-2-giam-sat
      - podSelector:
          matchLabels:
            app: prometheus`, { sm: true, hl: [6] }) + `<p class="cap" style="margin:0"><b>giam-sat-hoac.yaml</b> — two elements: either is enough (OR)</p>`)}
${two(cmp(['Entrance of api (program 04)', 'AND', 'OR'], [
    ['bai-8-2-giam-sat/prometheus', ok, ok],
    ['bai-8-2-giam-sat/tam', bl, '<span class="do">allowed!</span>'],
    ['gia-mao (app: prometheus, ns bai-8-2)', bl, '<span class="do">allowed!</span>'],
    ['la', bl, bl],
  ], { fs: 16.5, kw: 300, hm: ['#404040', G, R] }),
    box('Trap: a dash “to line things up”', 'YAML stays valid, the API server accepts it, the app keeps working — only the door is wider. A lone podSelector looks inside the policy’s namespace, so the impostor gets in. Test “must block” lines; read back with <code>kubectl describe</code>.', 'do2'), 'r64')}` },

  { t: 'Which port? And the way out of the cluster', body: two(
    portDia() + cmp(['Policy writes', 'Result'], [
      ['<code>port: 80</code> (Service port)', bl],
      ['<code>port: 3000</code> (Pod port)', ok],
      ['<code>port: http</code> (port name in the Pod)', ok],
    ], { fs: 17.5, kw: 300, hm: ['#404040', B] }),
    cmp(['worker → outside (program 05)', 'before', 'with ra-ngoai.yaml'], [
      ['203.0.113.10:443 · mail API (example)', bl, ok],
      ['203.0.113.10:25 · same host, port 25', bl, bl],
      ['169.254.169.254:80 · cloud metadata', bl, bl],
      ['10.0.0.5:443 · private network', bl, bl],
    ], { fs: 16.5, kw: 280, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">Simulation — ${TR}.</p>` +
    box('', 'Outside the cluster there are no labels ⇒ <b>ipBlock</b> with CIDR ranges (10.0.0.0/8 = every address starting with 10).', 'lam'), 'r46') +
    box('Rule of thumb', 'kube-proxy rewrites the Service address into a Pod address <b>before</b> the packet is judged — so a policy names the <b>Pod port</b> (3000) or its <b>name</b> (http), never the Service port (80). The 169.254.169.254 line is blocked here only because the rule opens just 443.', 'xanh') },

  { t: 'ipBlock, and the metadata address', body: two(
    yml(`  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              - 169.254.0.0/16
      ports:
        - port: 443`, { hl: [9, 11] }) + `<p class="cap" style="margin:0">ra-ngoai.yaml — policy worker-ra-ngoai (app: worker, Egress), egress part.</p>` +
    box('except is not a deny', 'Keeps 169.254.x blocked even if port 80 is added to <b>this</b> rule. Another rule allowing it still opens it.', 'do2'),
    icards([
      ['warn', 'Attacker’s view: SSRF', '169.254.169.254 hands out VM information, sometimes temporary keys. An attacker tricks the app into fetching it for them.', R],
      ['shield', 'One layer, not the fix', 'Blocking egress does not replace URL checks in code or the provider’s metadata settings.', G],
      ['map', 'ipBlock knows no domains', 'A service that changes IPs breaks a narrow rule; NAT may rewrite addresses (depends on CNI / cloud). IPv4 only here.', O],
    ], 1), 'r46') },

  { t: 'Test it as code, review before merging', body: two(
    cmp(['Intent', 'Connections (program 06)', 'Result'], [
      ['must pass', 'web → api:3000 · api → postgres:5432 · api → redis:6379', 'PASS'],
      ['must pass', 'worker → postgres:5432 · worker → redis:6379', 'PASS'],
      ['must pass', 'giam-sat/prometheus → api:3000 · worker → 203.0.113.10:443', 'PASS'],
      ['must block', 'web → postgres:5432 · la → postgres:5432 · la → redis:6379', 'PASS'],
      ['must block', 'postgres → 203.0.113.10:443 · gia-mao → api:3000', 'PASS'],
      ['must block', 'bai-8-2-giam-sat/tam → api:3000', 'PASS'],
    ], { fs: 15.5, kw: 100, hm: ['#404040', B, G] }) + `<p style="margin:0;font-size:19px"><b class="xanh">13/13 passed</b> — only <b>must block</b> lines catch a door too wide.</p>`,
    cmp(['xau.yaml (07)', 'Warning'], [
      ['postgres-go-nham', 'podSelector <code>app: postgre</code> matches no Pod'],
      ['redis-mo-toang', 'empty ingress rule = open to all'],
      ['api-moi-namespace', 'empty namespaceSelector = every namespace'],
      ['worker-ra-het', 'ipBlock 0.0.0.0/0 without except'],
      ['namespace bai-8-2', 'no default deny for ingress'],
    ], { fs: 16, kw: 170, hm: ['#404040', R] }) +
    box('Reddit “Pi-Day”, 14 Mar 2023', 'Calico config selected nodes by a label that no longer existed after the 1.24 upgrade. A selector raises <b>no error</b> when its label disappears — it silently stops matching. <span class="nho">(Programs 06/07: Vietnamese output translated.)</span>', 'do2'), 'r46') },

  { t: 'Step by step on your kind cluster (≥ v0.24.0)', body: `
${sh(`$ kubectl apply -f chay/k8s-8-2-network-policy/chan-het.yaml
$ kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
$ kubectl apply -f chay/k8s-8-2-network-policy/dns.yaml
$ kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
$ kubectl apply -f chay/k8s-8-2-network-policy/luong.yaml
$ kubectl exec -n bai-8-2 api -- wget -qO- -T 3 http://postgres:5432
$ kubectl exec -n bai-8-2 la -- wget -qO- -T 3 http://postgres:5432
$ kubectl label pod la -n bai-8-2 app=api --overwrite`, { title: 'reference — kind cluster (not run in the lesson)', sm: true })}
${two(cmp(['After', 'You should see'], [
    ['chan-het', 'fails: cannot resolve the name'],
    ['+ dns', 'still fails, now as a <b>timeout</b> (depends on CNI)'],
    ['+ luong', 'api prints <code>postgres</code>; web, worker work; <b>la fails</b>'],
    ['la labelled app=api', 'la <b>can read postgres</b> — one label = network rights'],
  ], { fs: 17, kw: 170, hm: ['#404040', G] }),
    box('Watch out', 'A rule may take a few seconds. Give la its label back (<code>app=la</code>) — while wearing <code>app=api</code> it is also an endpoint of the api Service. Do not test with <b>ping</b>: ICMP behaviour is undefined.', 'lam'), 'r64')}` },

  { t: '“The network just died”: diagnose in order', body: two(
    layers([
      { t: '1 · Name resolves?', s: 'no ⇒ egress to port 53 + CoreDNS (NodeLocal DNSCache?)', i: 'search', mau: B },
      { t: '2 · Source egress?', s: 'isolated ⇒ is this destination + Pod port allowed?', i: 'rocket', mau: O },
      { t: '3 · Dest. ingress?', s: 'isolated ⇒ does a rule accept the source label + namespace?', i: 'door', mau: N },
      { t: '4 · Labels match?', s: 'compare <code>--show-labels</code> with every selector', i: 'tag', mau: P },
      { t: '5 · Not the network?', s: 'app not listening, Service without endpoints, wrong password', i: 'warn', mau: R },
    ]),
    sh(`$ kubectl get networkpolicy -n bai-8-2
$ kubectl describe networkpolicy postgres \\
    -n bai-8-2
$ kubectl get pods -n bai-8-2 --show-labels
$ kubectl get endpointslices -n bai-8-2`, { title: 'reference — not run', sm: true }) +
    box('Two things that confuse people', 'Whether a policy change cuts an <b>already open</b> connection depends on the CNI — test with a new one. A new Pod may be isolated <b>before</b> its allow rules apply ⇒ the app must retry its DB connection.', 'lam'), 'r64') },

  { t: 'What NetworkPolicy cannot do', body: two(
    icards([
      ['lock', 'No encryption', 'Allowed traffic is unchanged; TLS is separate.', R],
      ['eye', 'No HTTP awareness', 'Port 3000 open = open for every path and user.', O],
      ['x', 'No Service/domain targets', 'No cluster-wide rule, no logging of drops.', N],
      ['server', 'Node ↔ Pod always allowed', 'hostNetwork Pods and ping (ICMP): undefined.', B],
    ], 1),
    layers([
      { t: 'RBAC · 8.1', s: 'who may create Pods, edit labels, edit NetworkPolicies', i: 'key', mau: B },
      { t: 'Pod Security · 8.3', s: 'no dangerous rights such as the node’s network', i: 'shield', mau: O },
      { t: 'NetworkPolicy · 8.2', s: 'whom a running Pod can talk to', i: 'net', mau: G },
      { t: 'App and data', s: 'passwords, TLS, user authorisation', i: 'db', mau: N },
    ]) + box('Attacker’s view', 'Rules rely on labels ⇒ whoever can create Pods or edit labels can call themselves api. <code>exec</code> / <code>port-forward</code> go through the API server: RBAC, not NetworkPolicy.', 'do2'), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['git', 'Policies in Git, via PR', 'Reviewers look hard at every <code>-</code> inside from and every line opening to the outside.', G],
      ['layers', 'Template per namespace', 'Default deny + DNS from a shared Kustomize/Helm template, via CI or GitOps.', B],
      ['sync', 'Roll out in steps', 'Map paths → allow rules → staging tests → prod. The first allow rule is when blocking starts.', O],
      ['trash', 'Rollback really deletes', 'Revert + prune (or <code>kubectl delete networkpolicy</code>); a plain re-apply leaves it blocking.', R],
    ], 2)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Pods in two namespaces call each other? → <b>Yes</b>; blocking needs a policy + an enforcing CNI.'],
      ['1–2 yrs', 'After default deny names fail? → egress to CoreDNS is blocked; allow UDP + TCP 53.'],
      ['1–2 yrs', 'Wide + narrow policy on one Pod? → <b>union</b>; narrow by editing the wide one.'],
      ['3+ yrs', 'Introduce default deny live? → confirm CNI, map flows incl. Jobs/probes/monitoring/DNS, staging, namespace by namespace, a way back.'],
    ], { fs: 19, kw: 100, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>With no policy <b>every Pod can call every other</b>, across namespaces too</li>
<li>A policy works only if the <b>CNI enforces it</b> — test a connection that must be blocked</li>
<li><b>Deny everything, open DNS</b>, then open each path at <b>both</b> egress and ingress</li>
<li>Policies only add up; <b>one dash</b> inside from turns AND into OR</li>
<li>Name the <b>Pod port</b>, not the Service port</li>
<li>NetworkPolicy does not encrypt and does not replace RBAC or passwords</li>
</ul>
${box('Next', '<b>8.3 — Pod Security Standards</b>: stop Pods from asking for root, the node’s network or a host path in the first place.', 'lam')}` },
]);
