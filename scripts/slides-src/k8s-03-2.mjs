/**
 * k8s-03-2 — Kubernetes · Chapter 3 · Lesson 3.2 "Cluster DNS" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s03-services-and-networking.mjs › k8s-3-2-dns. YAML/Corefile = chép từ bài (có trích đoạn).
 * Output kubectl (create service externalname … --dry-run=client, kubectl thật, không cụm) = chép nguyên từ bài.
 * Output 02-ban-ghi / 03-search / 04-dns-that / 05-chan-doan in tiếng Việt ⇒ KHÔNG dán nguyên; số liệu (bản ghi A/SRV khi đủ/không Pod
 * Ready, thứ tự tên được thử + NXDOMAIN/CÓ, số câu hỏi máy chủ nhận, bước DNS/TCP hỏng ở 4 tình huống) được đọc từ output đó rồi
 * vẽ thành hình/bảng tiếng Anh. Lệnh kubectl ở mục gỡ lỗi chưa chạy trong bài (máy soạn không có cụm) ⇒ chỉ in lệnh, không output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-03-2', code: 'K8S 3.2', title: 'Cluster DNS', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Giải phẫu FQDN: labflow-api . bai-3-2 . svc . cluster.local — rộng chip = 15,7 px/ký tự (mono 26px). */
const fqdn = () => {
  const parts = [['labflow-api', 'Service name', B], ['.bai-3-2', 'namespace', O], ['.svc', 'fixed: a Service', G], ['.cluster.local', 'cluster domain (default)', N]];
  const ws = parts.map(([t, l]) => Math.max(t.length * 15.7 + 30, l.length * 10 + 20)), gap = 10, tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = (1110 - tot) / 2, s = `<svg viewBox="0 0 1110 112" width="1110" height="112" font-family="Arial">`;
  parts.forEach(([t, l, m], i) => {
    s += `<rect x="${x}" y="6" width="${ws[i]}" height="56" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + ws[i] / 2}" y="44" text-anchor="middle" font-family="Menlo,monospace" font-size="26" font-weight="700" fill="${m}">${t}</text>`;
    s += `<text x="${x + ws[i] / 2}" y="94" text-anchor="middle" font-size="19" font-weight="700" fill="${m}">${l}</text>`;
    x += ws[i] + gap;
  });
  return s + '</svg>';
};

/* Thang tìm tên (03-search.mjs): mỗi hàng = tên gõ, mỗi ô = một tên được thử. v: 1 = CÓ, 0 = NXDOMAIN. */
const ladder = () => {
  const S = { a: '+ bai-3-2.svc.cluster.local', b: '+ svc.cluster.local', c: '+ cluster.local', w: 'as written' };
  const rows = [
    ['khach · ndots:5', 'labflow-api', [['a', 1]]],
    ['', 'thong-bao', [['a', 0], ['b', 0], ['c', 0], ['w', 0]]],
    ['', 'thong-bao.bai-3-2-phu', [['a', 0], ['b', 1]]],
    ['', 'api.example.com', [['a', 0], ['b', 0], ['c', 0], ['w', 1]]],
    ['', 'api.example.com.', [['w', 1]]],
    ['khach-ndots2 · ndots:2', 'api.example.com', [['w', 1]]],
  ];
  const rh = 54, H = rows.length * rh + 34;
  let s = `<svg viewBox="0 0 1110 ${H}" width="1110" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="18" font-size="15" font-weight="700" fill="#777">name typed in the Pod</text><text x="300" y="18" font-size="15" font-weight="700" fill="#777">names tried, in order (search list of namespace bai-3-2)</text><text x="1110" y="18" text-anchor="end" font-size="15" font-weight="700" fill="#777">≈ DNS questions</text>`;
  rows.forEach(([pod, name, tries], i) => {
    const y = 30 + i * rh;
    if (pod) s += `<line x1="0" y1="${y - 2}" x2="1110" y2="${y - 2}" stroke="#ddd" stroke-width="1.5"/><text x="0" y="${y + 15}" font-size="13" font-weight="700" fill="${B}">${pod}</text>`;
    s += `<text x="0" y="${y + 38}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#222">${name}</text>`;
    tries.forEach(([k, ok], j) => {
      const x = 300 + j * 178, m = ok ? G : R;
      s += `<rect x="${x}" y="${y + 8}" width="170" height="40" rx="8" fill="${m}14" stroke="${m}" stroke-width="2"/>`;
      s += `<text x="${x + 85}" y="${y + 25}" text-anchor="middle" font-size="12.5" fill="#444">${S[k]}</text>`;
      s += `<text x="${x + 85}" y="${y + 42}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${m}">${ok ? '✓ FOUND' : '✗ NXDOMAIN'}</text>`;
    });
    s += `<text x="1110" y="${y + 36}" text-anchor="end" font-size="22" font-weight="800" fill="${tries.length > 2 ? R : G}">${tries.length * 2}</text>`;
  });
  return s + '</svg>';
};

/* 4 tình huống của 05-chan-doan.mjs: bước DNS / bước TCP. */
const diag = () => {
  const rows = [
    ['everything right', ['DNS → 127.0.0.1', 1], ['TCP 19903 open', 1], 'DNS + network fine: if it still fails, check the app'],
    ['name mistyped (labflow-apl)', ['ENOTFOUND', 0], null, 'name does not exist: spelling, namespace, Service created?'],
    ['DNS server silent', ['ETIMEOUT', 0], null, 'no answer: CoreDNS, kube-dns Service, NetworkPolicy on 53'],
    ['right name, wrong port', ['DNS → 127.0.0.1', 1], ['TCP 19904 ECONNREFUSED', 0], 'DNS is fine: Service, endpoints, targetPort'],
  ];
  const rh = 62, H = rows.length * rh + 28;
  let s = `<svg viewBox="0 0 1110 ${H}" width="1110" height="${H}" font-family="Arial">`;
  s += `<text x="14" y="17" font-size="14" font-weight="700" fill="#888">situation</text><text x="392" y="17" text-anchor="middle" font-size="14" font-weight="700" fill="#888">1 · DNS lookup</text><text x="635" y="17" text-anchor="middle" font-size="14" font-weight="700" fill="#888">2 · TCP connect</text><text x="778" y="17" font-size="14" font-weight="700" fill="#888">what it tells you</text>`;
  const chip = (x, y, w, [t, ok]) => { const m = ok ? G : R; return `<rect x="${x}" y="${y}" width="${w}" height="40" rx="8" fill="${m}14" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-family="Menlo,monospace" font-size="14.5" font-weight="700" fill="${m}">${ok ? '✓ ' : '✗ '}${t}</text>`; };
  rows.forEach(([lab, d, t, why], i) => {
    const y = 26 + i * rh;
    s += `<rect x="0" y="${y}" width="1110" height="${rh - 8}" rx="10" fill="${i % 2 ? '#fbf6f0' : '#fff'}" stroke="#e3dccf"/>`;
    s += `<text x="14" y="${y + 33}" font-size="17" font-weight="800" fill="#333">${lab}</text>`;
    s += chip(292, y + 9, 200, d);
    s += t ? chip(510, y + 9, 250, t) : `<text x="635" y="${y + 35}" text-anchor="middle" font-size="15" fill="#aaa">— not reached —</text>`;
    s += `<text x="778" y="${y + 24}" font-size="14.5" fill="#444">${why.split(': ')[0]}${why.includes(': ') ? ':' : ''}</text>`;
    if (why.includes(': ')) s += `<text x="778" y="${y + 43}" font-size="14.5" fill="#444">${why.split(': ')[1]}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Services and networking', bai: '3.2' }, [
  { cover: true, t: 'Cluster DNS', sub: 'A short name is completed with suffixes —<br>and debugging starts exactly there.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write the right name for <b>any</b> Service: <code>name.namespace.svc.cluster.local</code></li>
<li>Predict which questions a Pod sends to DNS — <b>search</b> and <b>ndots:5</b></li>
<li>Know which records CoreDNS creates: <b>A, SRV, CNAME</b> — ClusterIP vs headless</li>
<li>Read the <b>Corefile</b> and choose a <b>dnsPolicy</b></li>
<li>Separate “cannot resolve” from “cannot connect” by the <b>error code</b></li>
</ul>
${box('Key question', 'Why does <code>http://labflow-api</code> work while <code>http://thong-bao</code> in another namespace says “not found”?', 'lam')}` },

  { t: 'The internal phone book', giua: true, body: `
<p style="margin:0;font-size:23px">In your own department you just ask for “Lan”. For another you must say <b>“Lan in Accounting”</b> — otherwise the operator searches your department and finds nobody. Department = <b>namespace</b>; operator on duty = <b>CoreDNS</b>.</p>
${flow([
    { t: 'kubelet', s: 'writes /etc/resolv.conf', mau: N },
    { t: 'app in the Pod', s: 'calls http://labflow-api', mau: O },
    { t: 'Service kube-dns', s: '→ a CoreDNS Pod', mau: B },
    { t: 'CoreDNS', s: 'returns an address', mau: G },
    { t: 'app', s: 'opens a TCP connection', mau: '#7b4bb3' },
  ], { h: 120, fs: 19 })}
${two(box('CoreDNS is just an app', 'A Deployment in <code>kube-system</code> behind the Service <b>kube-dns</b> (old name kept). It watches the API server: create a Service ⇒ the name appears. No records edited by hand.', 'lam'),
      box('Step 5 is the debugging key', 'DNS only turns a name into an address. If you <b>have the address</b> and still cannot call, the fault is <b>no longer DNS</b>.', 'do2'))}` },

  { t: 'The full name: name.namespace.svc.cluster.local', giua: true, body: `
${fqdn()}
${cmp(['You type (from a Pod in bai-3-2)', 'What is found'], [
    ['<code>labflow-api</code>', '<span class="xanh">The Service in the same namespace</span>'],
    ['<code>thong-bao</code>', '<span class="do">Nothing</span> — that Service lives in <code>bai-3-2-phu</code>'],
    ['<code>thong-bao.bai-3-2-phu</code>', '<span class="xanh">The right Service in the other namespace</span>'],
    ['<code>thong-bao.bai-3-2-phu.svc.cluster.local</code>', '<span class="xanh">Right, and the most explicit</span>'],
  ], { fs: 21, hm: ['#404040', G] })}
${box('', 'The FQDN (fully qualified domain name) leaves no part out. <code>cluster.local</code> is the default — whoever builds the cluster can change it.', '')}` },

  { t: 'Which records CoreDNS creates', giua: true, body: `
${cmp(['Name (… .svc.cluster.local)', 'Type', 'When all Pods are Ready', 'When no Pod is Ready'], [
    ['<code>labflow-api.bai-3-2</code>', 'ClusterIP', 'A → 10.96.0.20 · SRV _http._tcp → port 80', 'A → 10.96.0.20 · SRV → port 80'],
    ['<code>labflow-api-headless.bai-3-2</code>', 'headless', 'A → 10.244.1.11, .12, .13 · SRV → port <b>3000</b>', '<span class="do">no A, no SRV ⇒ NXDOMAIN</span>'],
    ['<code>thong-bao.bai-3-2-phu</code>', 'ClusterIP', 'A → 10.96.0.30 · SRV → port 80', 'A → 10.96.0.30 · SRV → port 80'],
  ], { fs: 18, hm: ['#404040', B, G, R] })}
<p class="nho" style="margin:0">Read from demo <code>02-ban-ghi.mjs</code> (simulation; IPs made up). Pods also get IP-based records such as <code>10-244-1-11.bai-3-2.pod.cluster.local</code> — rarely useful.</p>
${icards([
    ['net', 'A record', 'name → IPv4. ClusterIP: <b>one virtual IP</b> (Pods change, the record does not); headless: the <b>Ready Pod IPs</b>.', B],
    ['tag', 'SRV record', 'which port — only for <b>named</b> ports. Headless: one per Ready Pod, with the Pod port (targetPort).', O],
    ['warn', 'Resolves ≠ alive', 'A ClusterIP Service with <b>no Ready Pod</b> still resolves to its IP. The name proves nothing about health.', R],
  ], 3)}` },

  { t: 'ExternalName: a CNAME, nothing more', giua: true, body: two(
    sh(`$ kubectl create service externalname kho-anh \\
    --external-name=anh.example.com -n bai-3-2 \\
    --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: kho-anh
  name: kho-anh
  namespace: bai-3-2
spec:
  externalName: anh.example.com
  selector:
    app: kho-anh
  type: ExternalName
status:
  loadBalancer: {}`, { sm: true, hl: [13, 14], title: 'real kubectl · no cluster (01-sinh.mjs)' }),
    icards([
      ['link', 'CoreDNS returns a CNAME', '<code>kho-anh.bai-3-2.svc.cluster.local → anh.example.com</code> — usually with the target’s IPs in the same answer.', B],
      ['x', 'No virtual IP, no kube-proxy', 'Nothing forwards packets. The app still just uses the Service name.', O],
      ['warn', 'Re-read the skeleton', 'kubectl added a <b>selector</b>, which ExternalName does not use. Generated skeletons always need re-reading.', R],
    ], 1), 'r46') },

  { t: 'resolv.conf: search and ndots', body: `
${sh(`nameserver 10.32.0.10
search <namespace>.svc.cluster.local svc.cluster.local cluster.local
options ndots:5`, { title: '/etc/resolv.conf in a Pod — the shape given by the Kubernetes docs (server IP depends on the cluster)' })}
${two(`<ul style="font-size:21px">
<li><b>nameserver</b> — the DNS server to ask (the kube-dns Service)</li>
<li><b>search</b> — suffixes to try appending to the name you typed</li>
<li><b>ndots:5</b> — fewer than 5 dots ⇒ suffixes <b>first</b>, as written <b>last</b></li>
<li>The <b>resolver library inside the Pod</b> does this, not CoreDNS</li>
</ul>`,
    layers([
      { t: 'Ends with a dot?', s: 'ask exactly that name — one question', i: 'check', mau: G },
      { t: 'dots &lt; ndots', s: 'each suffix first, then as written; stop at the first hit', i: 'list', mau: O },
      { t: 'dots ≥ ndots', s: 'as written first, then suffixes — long names go straight out', i: 'rocket', mau: B },
    ]), 'r46')}
${box('Who writes it', 'The <b>kubelet</b>, per Pod, from <code>dnsPolicy</code> + <code>dnsConfig</code>. On kind the nameserver IP equals the CLUSTER-IP of <code>kube-system/kube-dns</code>.', 'lam')}` },

  { t: 'One short name becomes several questions', body: `
${ladder()}
${box('Three readings', '<b>thong-bao</b> misses 4 times — no suffix points at <code>bai-3-2-phu</code> · <b>thong-bao.bai-3-2-phu</b> hits on the 2nd try · <b>api.example.com</b> (2 dots &lt; 5) wastes 3 in-cluster names — a trailing dot or lower ndots leaves one.', 'lam')}
<p class="nho" style="margin:0">From demo <code>03-search.mjs</code> (glibc rules; Alpine/musl may differ). “≈ questions” assumes A + AAAA per name.</p>` },

  { t: 'Trap: lowering ndots for the whole cluster', body: two(
    yml(`apiVersion: v1
kind: Pod
metadata:
  name: khach-ndots2
  namespace: bai-3-2
spec:
  dnsPolicy: ClusterFirst
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: dnsutils
      image: registry.k8s.io/e2e-test-images/agnhost:2.39`, { sm: true, hl: [8, 9, 10, 11] }),
    box('✗ ndots:1 for the whole cluster', '<code>thong-bao.bai-3-2-phu</code> (1 dot) is then asked <b>as written first</b>: an internal name <b>leaks to the external DNS server</b>, and only then are suffixes tried.', 'do2') +
    box('✓ Tune per Pod', 'Lower ndots only on Pods that call outside a lot, with <code>dnsConfig</code> (left) — and <b>measure</b> before and after.', 'xanh') +
    box('Trailing dot', 'For one fixed external name, <code>api.example.com.</code> has the fewest DNS side effects — but test it: some libraries dislike the dot in the Host header or TLS check.', 'lam')) },

  { t: 'Real DNS packets, counted from the server side', body: `
${cmp(['Lookup (demo 04-dns-that.mjs, fake server on 127.0.0.1:19900)', 'Questions received', 'Result'], [
    ['<code>labflow-api</code> — getaddrinfo style', '1 · NOERROR', '10.96.0.20'],
    ['<code>labflow-api-headless</code> — getaddrinfo style', '1 · NOERROR', '10.244.1.11, .12, .13'],
    ['<code>api.example.com</code> — getaddrinfo style', '<span class="do">3 × NXDOMAIN</span>, then NOERROR', '203.0.113.10'],
    ['<code>api.example.com.</code> — trailing dot', '1 · NOERROR', '203.0.113.10'],
    ['<code>resolver.resolve4("labflow-api")</code> direct', '<span class="do">1 · NXDOMAIN</span> (no suffix)', '<span class="do">ENOTFOUND</span>'],
  ], { fs: 18, kw: 470, hm: ['#404040', O, G] })}
${cmp(['Node function', 'How it asks', 'Short name in a Pod'], [
    ['<code>dns.lookup()</code> — HTTP clients, net.connect', 'OS getaddrinfo: /etc/hosts + resolv.conf', '<span class="xanh">Suffixes appended</span>'],
    ['<code>dns.resolve*()</code>', 'Its own DNS packet, no getaddrinfo', '<span class="do">Asks the exact name</span>'],
  ], { fs: 18, kw: 330, hm: ['#404040', B, G] })}
${box('', 'Check “can my app see this name” with <b>dns.lookup</b> — <code>dns.resolve4(\'labflow-api\')</code> makes you wrongly conclude DNS is broken.', 'do2')}` },

  { t: 'dnsPolicy: where a Pod gets its DNS settings', body: `
${cmp(['dnsPolicy', 'Meaning', 'Use when'], [
    ['ClusterFirst <span style="font-weight:400">(default)</span>', 'Cluster names → cluster DNS; others forwarded upstream', 'Nearly every app'],
    ['Default', 'Uses the <b>node’s</b> DNS settings', 'The Pod never calls Services by name'],
    ['ClusterFirstWithHostNet', 'Like ClusterFirst, for <code>hostNetwork: true</code> Pods', 'Node network + cluster names'],
    ['None', 'Ignore cluster settings; write them in <code>dnsConfig</code>', 'Special cases'],
  ], { fs: 20, kw: 290, hm: ['#404040', B, G] })}
${yml(`spec:
  hostNetwork: true
  dnsPolicy: ClusterFirstWithHostNet   # without this line it is treated as Default`, { hl: [3] })}
${box('Trap: hostNetwork loses Service names', 'A <code>hostNetwork: true</code> Pod left on ClusterFirst is treated as <b>Default</b> ⇒ node DNS, which does not know cluster names. And yes: <b>Default is not the default</b>. <code>dnsConfig</code> adds at most 3 nameservers and 32 search domains.', 'do2')}` },

  { t: 'Inside CoreDNS: the Corefile', body: two(
    sh(`.:53 {
    # errors · health { lameduck 5s } · ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
        pods insecure
        fallthrough in-addr.arpa ip6.arpa
        ttl 30
    }
    prometheus :9153
    forward . /etc/resolv.conf
    cache 30
    loop
    reload
    loadbalance
}`, { hl: [3, 6, 9, 10], title: 'ConfigMap coredns · kube-system (default, excerpt)' }) +
    box('loop · reload · loadbalance', 'Detect forwarding loops · reload after edits (allow ~2 min) · shuffle record order.', 'lam'),
    icards([
      ['net', 'kubernetes cluster.local', 'Answers cluster names; <code>ttl 30</code> ⇒ kept up to 30 s.', B],
      ['cloud', 'forward . /etc/resolv.conf', 'Internet names go to the servers CoreDNS itself sees.', O],
      ['clock', 'cache 30', 'A cap — never extends a shorter TTL. “Does not exist” is cached too.', G],
    ], 1), 'r64') },

  { t: 'Read the error code before typing commands', body: `
${cmp(['Error', 'Meaning', 'Look first at'], [
    ['ENOTFOUND', 'Answered: <b>no such name</b>', 'Spelling, namespace, Service exists, headless with no Ready Pod'],
    ['EAI_AGAIN / ETIMEOUT', 'No usable answer yet', 'CoreDNS Pods, kube-dns Service, NetworkPolicy blocking port 53'],
    ['ECONNREFUSED', 'You have the IP, the port refuses', '<b>Not DNS</b>: endpoints, port, targetPort'],
  ], { fs: 19, kw: 230, hm: ['#404040', O, B] })}
${diag()}
<p class="nho" style="margin:0">Demo <code>05-chan-doan.mjs</code> runs <code>chan-doan.mjs</code> for real against four situations (fake DNS, real ports on 127.0.0.1).</p>` },

  { t: 'The diagnosis tree while on call', body: two(
    steps([
      'Resolve the <b>full name</b> from that same namespace',
      'Try <code>kubernetes.default</code> — fails too ⇒ DNS broken in general',
      'Read <code>/etc/resolv.conf</code> in the Pod: nameserver, search, dnsPolicy',
      'CoreDNS Pods running? Logs? (<code>k8s-app=kube-dns</code>)',
      'Does the <b>kube-dns</b> Service have endpoints?',
      'Turn on query logging — add <code>log</code> to the Corefile, then <b>remove it</b>',
    ]),
    sh(`$ kubectl -n bai-3-2 exec khach -- nslookup kubernetes.default
$ kubectl -n kube-system edit configmap coredns
    # add a "log" line inside .:53 { … }, save, wait ~2 min
$ kubectl -n kube-system logs -l k8s-app=kube-dns --tail=50`, { sm: true, title: 'terminal — reference, needs a cluster' }) +
    box('Reading the log', 'One line per question: name + NOERROR / NXDOMAIN. No line for your name ⇒ the question never reached CoreDNS, or it has not reloaded yet.', 'lam') +
    box('Node-side faults', 'systemd-resolved can make CoreDNS forward in a loop (the <code>loop</code> plugin halts it); glibc uses at most <b>3</b> nameservers.', ''), 'r46') },

  { t: 'Two things that really happened', body: `
<p style="margin:0;font-size:22px"><b>Zalando, 7 January 2019</b> (public postmortem): product pages failed for <b>over an hour</b>.</p>
${flow([
    { t: 'App retries', s: 'after timeouts', mau: O },
    { t: 'DNS traffic spikes', s: 'ndots:5: 10 queries / lookup', mau: N },
    { t: 'OOMKilled', s: 'CoreDNS limit 100Mi, loop', mau: R },
    { t: 'Monitoring down', s: 'it ran in the same cluster', mau: '#666666' },
    { t: 'Recovered', s: 'memory → 2000Mi', mau: G },
  ], { h: 120, fs: 18 })}
${two(box('Lesson', 'DNS is a dependency <b>shared by every service</b>: give it enough resources (6.2), limit retries, keep one alerting path <b>outside</b> the cluster. The Node app did not cache DNS either.', 'do2'),
      box('Lookups of almost exactly 5 s?', 'Issue <b>#56903</b> “DNS intermittent delays of 5s”: 5 s = the default resolver timeout ⇒ a lost packet. <b>NodeLocal DNSCache</b> is the documented mitigation (9.4).', 'lam'))}
${box('SWP391 demo: <code>ENOTFOUND postgres</code>', 'You moved the database into namespace <code>data</code> but the connection string still says <code>@postgres:5432</code> ⇒ change it to <code>postgres.data</code>.', '')}` },

  { t: 'The attacker’s angle', giua: true, body: icards([
    ['lock', 'DNS is not a lock', 'Any Pod can resolve names in <b>other namespaces</b>. A taken-over Pod guesses <code>redis</code>, <code>postgres</code>… Defence: NetworkPolicy + a password on the service.', R],
    ['gear', 'The coredns ConfigMap', 'Whoever can edit it can <b>redirect the whole cluster</b> (forward to their own server). Very few may write to kube-system; change it through Git.', O],
    ['cloud', 'Names leave the cluster', 'DNS questions can smuggle data out. DNS logs help spot odd names.', B],
    ['shield', 'Egress policy “breaks DNS”', 'Restrict outgoing traffic ⇒ questions to CoreDNS are blocked too unless you allow <b>port 53, UDP and TCP</b>. Symptom: a <b>lookup</b> error (8.2).', G],
  ], 2) + box('cuongthai.com today', 'Docker Compose on one VPS already resolves service names through Docker’s DNS — no namespaces, no ndots, no CoreDNS to look after. Kubernetes DNS pays off with many teams, environments and machines.', 'lam') },

  { t: 'What interviewers will ask', giua: true, body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Pod in namespace A → Service in B?', '<code>service.B</code> or the full <code>service.B.svc.cluster.local</code>; a short name is searched only in A (resolv.conf search).'],
    ['Intern', 'Headless vs ClusterIP in DNS?', 'ClusterIP returns one virtual IP; headless returns the IPs of Ready Pods — for clients that need individual Pods.'],
    ['1–2 yrs', 'The app cannot resolve a name.', 'Read the error code; full name + <code>kubernetes.default</code>; resolv.conf; CoreDNS Pods, logs, kube-dns endpoints; NetworkPolicy.'],
    ['3+ yrs', 'What does ndots:5 cause?', 'External names try suffixes first ⇒ more questions + latency. Trailing dot, per-Pod dnsConfig, connection reuse, NodeLocal DNSCache — measure first.'],
  ], { kw: 110, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“You cannot call across namespaces” · “DNS balances load per request” · restarting everything before looking · more CoreDNS replicas without knowing where questions come from.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Same namespace: the <b>short name</b>; another namespace: add <code>.namespace</code></li>
<li>A ClusterIP name → a <b>virtual IP</b>; a headless name → the <b>Ready Pod IPs</b></li>
<li><b>search + ndots:5</b> turn one external name into several questions</li>
<li>Test with <b>dns.lookup</b> — the path your app takes</li>
<li>Read the <b>error code</b>: lookup failure vs connection failure, then inspect CoreDNS</li>
<li>DNS is shared by the whole cluster: monitor it, and never treat a name as protection</li>
</ul>
${box('Next', '<b>3.3 — Ingress and TLS</b>: one front door, routing by host and path, and certificates with cert-manager.', 'lam')}` },
]);
