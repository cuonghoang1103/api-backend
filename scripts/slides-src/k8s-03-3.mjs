/**
 * k8s-03-3 — Kubernetes · Chapter 3 · Lesson 3.3 "Ingress and TLS" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s03-services-and-networking.mjs › k8s-3-3-ingress.
 * Output terminal = chép nguyên từ bài (demo 01 kubectl 1.34.1 thật, demo 03 openssl/kubectl thật). Dòng tiếng Việt do demo in ra
 * KHÔNG dán: hoặc bỏ đi, hoặc dịch sang tiếng Anh thành dòng chú thích "# …" (ghi rõ), hoặc đổ thành bảng (demo 02/04/05 — số liệu
 * đọc từ output của bài, không bịa). Lệnh trên cụm kind (mục 7/9) bài KHÔNG chạy ⇒ khung ghi "reference", không kèm output.
 */
import { lamDeck, yml, sh, two, three, box, vsd, c, ic, icards, cmp, layers, flow, steps, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-03-3', code: 'K8S 3.3', title: 'Ingress and TLS', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Ba chặng của một request HTTPS: trình duyệt → controller (TLS kết thúc ở đây) → Pod (HTTP thường). */
const tlsHops = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
<defs><marker id="ta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
<rect x="0" y="40" width="220" height="120" rx="14" fill="${O}12" stroke="${O}" stroke-width="2.5"/>
${ic('laptop', { x: 92, y: 52, s: 36, m: N })}
<text x="110" y="116" text-anchor="middle" font-size="22" font-weight="800" fill="${N}">Browser</text>
<text x="110" y="142" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#444">SNI: labflow.test</text>
<line x1="224" y1="100" x2="384" y2="100" stroke="${G}" stroke-width="4" marker-end="url(#ta)"/>
${ic('lock', { x: 290, y: 52, s: 30, m: G })}
<text x="304" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="${G}">HTTPS</text>
<text x="304" y="150" text-anchor="middle" font-size="15" fill="#555">encrypted</text>
<rect x="390" y="8" width="340" height="200" rx="16" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>
<text x="560" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="${B}">Ingress controller</text>
<text x="560" y="70" text-anchor="middle" font-size="17" fill="#333">TLS terminates here · reads Host + path</text>
<rect x="406" y="88" width="308" height="104" rx="12" fill="#fff" stroke="${G}" stroke-width="2"/>
${ic('key', { x: 420, y: 102, s: 28, m: G })}
<text x="458" y="122" font-size="18" font-weight="800" fill="${G}">Secret labflow-tls</text>
<text x="420" y="150" font-family="Menlo,monospace" font-size="15" fill="#333">type: kubernetes.io/tls</text>
<text x="420" y="176" font-family="Menlo,monospace" font-size="15" fill="#333">tls.crt + tls.key</text>
<line x1="734" y1="100" x2="884" y2="100" stroke="${R}" stroke-width="4" marker-end="url(#ta)"/>
<text x="808" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="${R}">plain HTTP</text>
<text x="808" y="132" text-anchor="middle" font-size="14" fill="#555">+ X-Forwarded-</text>
<text x="808" y="152" text-anchor="middle" font-size="14" fill="#555">Proto: https</text>
<rect x="890" y="40" width="220" height="120" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>
${ic('pod', { x: 982, y: 52, s: 36, m: G })}
<text x="1000" y="116" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Pod labflow-api</text>
<text x="1000" y="142" text-anchor="middle" font-size="15" fill="#555">sees HTTP, not HTTPS</text>
</svg>`;

/* Prefix so theo TỪNG ĐOẠN: tách theo "/" rồi so từng mảnh. */
const elems = () => {
  const row = (y, url, parts, ok, why) => {
    let x = 250, s = `<text x="0" y="${y + 30}" font-family="Menlo,monospace" font-size="21" font-weight="700" fill="#333">${url}</text>`;
    parts.forEach(([t, m]) => { const w = t.length * 13 + 26; s += `<rect x="${x}" y="${y + 6}" width="${w}" height="36" rx="8" fill="${m}18" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-family="Menlo,monospace" font-size="19" fill="${m}">${t}</text>`; x += w + 10; });
    return s + `<text x="560" y="${y + 31}" font-size="20" font-weight="800" fill="${ok ? G : R}">${ok ? '✓ under /api' : '✗ not under /api'}</text><text x="740" y="${y + 31}" font-size="18" fill="#555">${why}</text>`;
  };
  return `<svg viewBox="0 0 1110 104" width="1110" height="104" font-family="Arial">` +
    row(0, '/api/info', [['api', G], ['info', '#888888']], true, 'first element = "api" ⇒ match') +
    row(52, '/apixyz', [['apixyz', R]], false, '"apixyz" ≠ "api" — no partial words') + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Services and networking', bai: '3.3' }, [
  { cover: true, t: 'Ingress and TLS', sub: 'One front door: read the host, read the path,<br>unlock HTTPS — then send the visitor on.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why an <b>Ingress</b> is only rules — and the <b>controller</b> is what really serves them</li>
<li>Routing by <b>host and path</b>: pathType, longest match, and two traps that change it</li>
<li><b>TLS</b>: where HTTPS ends, how a certificate lives in a <b>Secret</b>, what SNI does</li>
<li><b>cert-manager</b>: request and renew certificates as desired state</li>
<li>Why <b>Ingress NGINX is retired</b> — and when one VPS with nginx is still enough</li>
<li>A <b>diagnosis tree</b> for “it does not load” — and the attacker’s view</li>
</ul>
${box('The goal', 'A visitor on <code>https://labflow.test/</code> reaches the web, on <code>/api</code> the API — with <b>no certificate warning</b>.', 'lam')}` },

  { t: 'Ingress = signboard, controller = receptionist', body: `
<div style="flex:none">${flow([
    { t: 'Browser', s: 'https://labflow.test/api/info', mau: N },
    { t: 'Cluster entrance', s: 'LB · NodePort · hostPort', mau: O },
    { t: 'Ingress controller', s: 'decrypts TLS, reads Host + path', mau: B },
    { t: 'Service → Pod', s: 'often straight to Pod IPs', mau: G },
  ], { h: 110, fs: 21 })}</div>
${two(cmp(['Object', 'Question it answers', 'nginx on a VPS'], [
    ['Ingress', 'Where does this request go?', '<code>server</code> + <code>location</code>'],
    ['IngressClass', 'Which controller handles it?', 'not needed: one nginx'],
    ['Controller', 'Who really receives requests?', 'the nginx process'],
    ['TLS Secret', 'Where are cert and key?', 'fullchain.pem, privkey.pem'],
  ], { fs: 19, kw: 140, hm: ['#404040', B, O] }),
    box('Office building', 'The board in the lobby is the <b>Ingress</b>; the receptionist reading it is the <b>controller</b>. Board but no receptionist ⇒ visitors wait outside forever.', 'lam') +
    box('Trap', 'Kubernetes ships <b>no controller</b>. Apply succeeds, nothing listens. Check <code>kubectl get ingressclass</code> + a Running controller Pod.', 'do2'), 'r64')}
<p style="margin:0;font-size:20px">Service = <b>layer 4</b> (TCP connections). Ingress = <b>layer 7</b> (HTTP host + path) ⇒ one entrance shared by dozens of Services.</p>` },

  { t: 'Important news: Ingress NGINX is retired', body: `
${timeline([
    ['Mar 2025', 'CVE-2025-1974', ['9.8 / 10 in ingress-nginx', 'fixed v1.12.1 · v1.11.5']],
    ['11 Nov 2025', 'Retirement announced', ['kubernetes.io blog', 'best-effort maintenance']],
    ['Mar 2026', 'Maintenance ends', ['no releases, bug fixes', 'or security patches']],
    ['Today', 'Still running it?', ['nothing turns red', 'plan the migration']],
  ], { hl: [3], h: 235 })}
${icards([
    ['check', 'Ingress API', 'Stable, not removed — but <b>frozen</b>.', G],
    ['x', 'ingress-nginx', 'One controller. <b>That</b> is retired.', R],
    ['rocket', 'Gateway API', 'The recommended successor (3.4).', B],
    ['server', 'Other controllers', 'Still read Ingress. Here: Traefik.', O],
  ], 4)}
${sh(`$ kubectl get pods --all-namespaces --selector app.kubernetes.io/name=ingress-nginx`, { title: 'terminal — reference: returns Pods? ⇒ you need a migration plan' })}` },

  { t: 'The first Ingress: labflow-ingress.yaml', body: `
<div style="display:grid;grid-template-columns:310px 330px 1fr;gap:16px;align-items:start">
${yml(`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: labflow
  namespace: bai-3-3
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.test
        - api.labflow.test
      secretName: labflow-tls
  rules:
    - host: labflow.test`, { sm: true, hl: [7, 12, 14] })}
${yml(`      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: labflow-web
                port:
                  number: 80
          - path: /api
            pathType: Prefix
            # → labflow-api : 80
    - host: api.labflow.test
      # / → labflow-api : 80`, { sm: true, hl: [3, 4, 10, 11] })}
${steps([
    '<b>ingressClassName</b> — which controller takes the job',
    '<b>tls</b> — these names use Secret <code>labflow-tls</code>',
    '<b>host</b> — compared with the Host header',
    '<b>path + pathType</b> — pathType is required',
    '<b>backend</b> — Service <b>port 80</b>, not container port 3000',
  ])}
</div>
${box('Another namespace?', 'An Ingress can only point at Services in <b>its own namespace</b> (no namespace field). Web and API in two namespaces ⇒ one Ingress per namespace, same host, different paths — only if your controller merges them. A <code>tls</code> Secret must be in the same namespace too.', '')}` },

  { t: 'pathType and who wins', to: true, body: `
${cmp(['pathType', 'Rule', 'Example with path /api'], [
    ['Exact', 'Identical, case sensitive', 'only <code>/api</code> — not <code>/api/</code>'],
    ['Prefix', 'Compared <b>element by element</b>, split by <code>/</code>', '<code>/api</code>, <code>/api/info</code> ✓ · <code>/apixyz</code> ✗'],
    ['ImplementationSpecific', 'Up to the controller', 'read the controller docs'],
  ], { fs: 21, kw: 240, hm: ['#404040', B, G] })}
<div style="flex:none">${elems()}</div>
${icards([
    ['target', 'Longest path wins', 'On a tie <b>Exact</b> beats Prefix. The order in your file does <b>not</b> decide.', B],
    ['tag', 'Host wildcard', '<code>*.foo.com</code> matches <code>bar.foo.com</code> — not <code>foo.com</code>, not <code>a.b.foo.com</code>.', O],
    ['link', 'Path is not stripped', 'The API receives the whole <code>/api/info</code>. Express: <code>app.use(\'/api\', router)</code>.', G],
  ], 3)}
` },

  { t: 'Simulation: where does each request go?', body: two(
    cmp(['Host', 'Path', '→ Destination'], [
      ['labflow.test', '/', 'labflow-web (Prefix /)'],
      ['labflow.test', '/phong-lab/7', 'labflow-web (Prefix /)'],
      ['labflow.test', '/api', 'labflow-api (Prefix /api)'],
      ['labflow.test', '/api/info', 'labflow-api (Prefix /api)'],
      ['labflow.test', '<b>/apixyz</b>', '<span class="do">labflow-web</span> (Prefix /)'],
      ['labflow.test', '<b>/API/info</b>', '<span class="do">labflow-web</span> (Prefix /)'],
      ['api.labflow.test', '/api/info', 'labflow-api (Prefix /)'],
      ['www.labflow.test', '/', '<span class="do">controller’s 404</span>'],
    ], { fs: 18, kw: 170, hm: ['#404040', O, B] }) +
    `<p class="nho" style="margin:0">Demo 02 reads the real <code>labflow-ingress.yaml</code> (simulation, not Kubernetes). Self-check against the docs’ example table: path <b>10/10</b>, host wildcard <b>3/3</b>.</p>`,
    icards([
      ['x', '/apixyz → web', '<code>apixyz</code> is not the element <code>api</code>.', R],
      ['x', '/API/info → web', 'Matching is <b>case sensitive</b>.', R],
      ['check', 'api.labflow.test', 'Has its own <code>/</code> rule → API.', G],
      ['warn', 'www.labflow.test', 'In no rule ⇒ the controller decides (404).', O],
    ], 1), 'r64') },

  { t: 'Two traps that change pathType behind your back', body: two(
    `<p style="margin:0;font-size:22px"><b>1 · Traefik compares prefixes character by character</b> by default (<code>strictPrefixMatching: false</code>). Same <code>/apixyz</code>:</p>` +
    vsd('<p style="margin:0;font-size:19px">By CHARACTER<br>→ <b>labflow-api</b> (Prefix /api)<br>wrong — the API gets it</p>', '<p style="margin:0;font-size:19px">By ELEMENT (the spec)<br>→ <b>labflow-web</b> (Prefix /)</p>', 'Traefik default', 'Ingress spec') +
    yml(`providers:
  kubernetesIngress:
    strictPrefixMatching: true`, { sm: true }) +
    box('', 'Change controller ⇒ test routing again. Same YAML ≠ same behaviour.', 'do2'),
    `<p style="margin:0;font-size:22px"><b>2 · <code>kubectl create ingress</code> without <code>*</code> gives Exact</b></p>` +
    sh(`$ kubectl create ingress labflow -n bai-3-3 \\
    --class=traefik --rule=labflow.test/=labflow-web:80 \\
    --rule=labflow.test/api=labflow-api:80 \\
    --dry-run=client -o yaml
…
        path: /
        pathType: Exact
…
        path: /api
        pathType: Exact
$ kubectl create ingress … \\
    --rule=labflow.test/*=labflow-web:80 \\
    --rule=labflow.test/api*=labflow-api:80 …
  path: /     pathType: Prefix
  path: /api  pathType: Prefix`, { sm: true, hl: [7, 10], title: 'real kubectl 1.34.1 · no cluster · abridged' }) +
    box('', 'Exact ⇒ <code>/api/info</code> matches nothing. Write <code>/api*</code> — and quote the rule so the shell leaves <code>*</code> alone.', 'do2')) },

  { t: 'TLS: the certificate lives in a Secret', to: true, body: `
${tlsHops()}
${icards([
    ['key', 'A kubernetes.io/tls Secret', 'Exactly two keys: <code>tls.crt</code> (public: “I am labflow.test”) and <code>tls.key</code> (private). Same namespace as the Ingress.', G],
    ['map', 'SNI = name on the envelope', 'The client names the server during the handshake ⇒ one port 443 serves many hosts, each with its own certificate.', B],
    ['warn', 'Inside is plain HTTP', 'Express behind Ingress: <code>req.secure</code> is false ⇒ set <code>app.set(\'trust proxy\', …)</code> for the right hops.', R],
  ], 3)}
${box('', 'Where TLS terminates is where the <b>key</b> must live. Encrypting the controller → Pod hop as well needs extra configuration.', 'lam')}` },

  { t: 'A certificate is valid only for the names in its SAN', body: two(
    sh(`$ openssl x509 -in tls.crt -noout -subject -issuer \\
    -ext subjectAltName
subject=CN=labflow.test
issuer=CN=labflow-ca-hoc
X509v3 Subject Alternative Name:
    DNS:labflow.test, DNS:api.labflow.test
$ openssl verify -CAfile ca.crt \\
    -verify_hostname api.labflow.test tls.crt
tls.crt: OK
$ openssl verify -CAfile ca.crt \\
    -verify_hostname www.labflow.test tls.crt
CN=labflow.test
error 62 at 0 depth lookup: hostname mismatch
error tls.crt: verification failed`, { sm: true, hl: [6, 13, 14], title: 'demo 03 · real openssl 3' }),
    sh(`$ kubectl create secret tls labflow-tls -n bai-3-3 \\
    --cert=tls.crt --key=tls.key --dry-run=client -o yaml
apiVersion: v1
kind: Secret
type: kubernetes.io/tls
metadata: bai-3-3/labflow-tls
data.tls.crt: LS0tLS1CRUdJTiBDRVJUSUZJ… (base64, 832 chars)
data.tls.key: LS0tLS1CRUdJTiBQUklWQVRF… (base64, 324 chars)
# same, but --key=khac.key (another key) → exit code 1
error: tls: private key does not match public key`, { sm: true, hl: [8], title: 'demo 03 · real kubectl 1.34.1' })) +
    icards([
      ['x', 'www not in SAN', '⇒ <b>hostname mismatch</b> (exit 2). Names live in the SAN list.', R],
      ['eye', 'base64 ≠ secret', 'Decode <code>tls.key</code> ⇒ <code>-----BEGIN PRIVATE KEY-----</code>. Reading the Secret = owning the key (4.2).', O],
      ['shield', 'kubectl checks the pair', 'A cert and a key that do not belong together are rejected.', G],
    ], 3) },

  { t: 'A miniature front door, really running HTTPS', body: `
${cmp(['#', 'Request (demo 04)', 'Result', 'Why'], [
    ['1', 'https://labflow.test/', '200 labflow-web', 'right name, CA known'],
    ['2', 'https://labflow.test/api/info', '200 labflow-api', 'backend sees <code>"ma_hoa":false</code> + proto https'],
    ['3', 'https://api.labflow.test/api/info', '200 labflow-api', 'its own <code>/</code> rule'],
    ['4', 'labflow.test, client does not know the CA', '<span class="do">UNABLE_TO_VERIFY_LEAF_SIGNATURE</span>', 'name right, trust missing'],
    ['5', 'www.labflow.test (unknown name)', '<span class="do">DEPTH_ZERO_SELF_SIGNED_CERT</span>', 'got the self-signed default cert'],
    ['6', 'www…, verification turned off', '404 no rule matches', 'second problem appears'],
    ['7', 'api backend stopped', '502 backend not answering', 'rule right, backend down'],
  ], { fs: 17, kw: 40, hm: ['#404040', B, G, O] })}
${two(box('Simulation scope', 'A real Node HTTPS server on 127.0.0.1 plays the controller — not Traefik, which picks the certificate by its own SAN/CN.', 'lam'),
      box('Never in production', 'Verification off (request 6) is for diagnosis only. A real controller may answer 503 when no endpoint is left.', 'do2'))}` },

  { t: 'cert-manager requests and renews for you', body: `
${flow([
    { t: 'Certificate', s: 'you declare (or an annotation)', mau: B },
    { t: 'CertificateRequest', s: 'one attempt → Issuer', mau: O },
    { t: 'Order → Challenge', s: 'ACME only: prove the domain', mau: N },
    { t: 'Secret', s: 'tls.crt + tls.key', mau: G },
  ], { h: 120, fs: 20 })}
${two(yml(`kind: Certificate
metadata:
  name: labflow-tls
  namespace: bai-3-3
spec:
  secretName: labflow-tls
  duration: 2160h
  renewBefore: 720h
  dnsNames:
    - labflow.test
    - api.labflow.test
  issuerRef:
    name: labflow-ca-issuer
    kind: ClusterIssuer`, { sm: true, hl: [6, 7, 8] }),
    layers([
      { t: 'ClusterIssuer tu-ky', s: '<code>selfSigned: {}</code>', i: 'key', mau: '#666' },
      { t: 'Certificate labflow-ca', s: '<code>isCA: true</code> → labflow-ca-secret', i: 'shield', mau: O },
      { t: 'ClusterIssuer labflow-ca-issuer', s: '<code>ca:</code> signs with that CA', i: 'check', mau: B },
      { t: 'Certificate labflow-tls', s: '90 days, renew 30 days early', i: 'lock', mau: G },
    ]) + box('', 'A laptop cannot reach Let’s Encrypt for <code>labflow.test</code> ⇒ an <b>internal CA</b>. Delete the Secret and it grows back: the reconciliation loop.', 'lam'), 'r37')}` },

  { t: 'A real domain: ACME — and rehearse on staging', body: two(
    yml(`metadata:
  name: labflow-public
  namespace: bai-3-3
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-staging
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - labflow.example.com
      secretName: labflow-public-tls`, { sm: true, hl: [4, 5] }) +
    box('One annotation is enough', 'cert-manager reads <code>tls.hosts</code> as the names to put in the certificate. Not run in the lesson: it needs a real domain.', 'lam') +
    box('Staging first', 'Let’s Encrypt’s rehearsal environment. Browsers do not trust staging certificates — by design.', 'xanh'),
    cmp(['Proof', 'What it does', 'Needs / limits'], [
      ['HTTP-01', 'Serves a token at a special path (temporary Ingress)', 'Port 80 reachable from the internet; <b>no wildcards</b>'],
      ['DNS-01', 'Creates TXT <code>_acme-challenge</code>', 'DNS API key (powerful secret); <b>wildcards OK</b>'],
    ], { fs: 18, kw: 100, hm: ['#404040', B, O] }) +
    cmp(['Production limit (LE, 5 Aug 2026)', 'At most'], [
      ['Certificates per registered domain', '<b>50</b> every 7 days'],
      ['Same exact set of names', '<b>5</b> every 7 days'],
      ['Failed validations per name, per account', '<b>5</b> per hour'],
    ], { fs: 18, hm: [R, '#404040'] })) },

  { t: 'Renewal: never hard-code “every 60 days”', body: `
${timeline([
    ['Today', '90-day certificates', ['default profile', 'Let’s Encrypt']],
    ['10 Feb 2027', '64 days', ['announced', '2 Dec 2025']],
    ['16 Feb 2028', '45 days', ['shrinking', 'lifetimes']],
  ], { hl: [2], h: 220 })}
${two(cmp(['Lifetime', 'renewBefore', 'Renews on day', 'Margin'], [
    ['90 days', 'default ⅔', '60', '30 days'],
    ['64 days', 'default ⅔', '42.7', '21.3 days'],
    ['45 days', 'default ⅔', '30', '15 days'],
    ['90 days', '30 days (yaml)', '60', '30 days'],
  ], { fs: 18, kw: 100, hm: ['#404040', B, G, O] }),
    cmp(['Cron “every 60 days”', 'Result'], [
      ['90-day certificate', '<span class="xanh">in time, 30 days spare</span>'],
      ['64-day certificate', 'in time, 4 days spare'],
      ['45-day certificate', '<span class="do">EXPIRED 15 days before cron runs</span>'],
    ], { fs: 18, kw: 230, hm: ['#404040', R] }) +
    box('Rate-limit simulation', 'CI deletes the Secret and re-requests every 2 h: in 48 h <b>6 issued, 19 refused</b>, first refusal at hour 10.', 'do2'))}
<p class="nho" style="margin:0">Numbers from demo 05 (simulation of cert-manager rules + Let’s Encrypt limits, not the real thing).</p>` },

  { t: 'Diagnosis tree: ask four questions in order', body: steps([
      '<b>Can you connect to 443?</b> No ⇒ controller Pod, how the port is exposed, firewall.',
      '<b>Whose certificate did you get?</b> The default ⇒ wrong SNI, name missing from SAN, Secret missing or in another namespace. <code>curl -vk</code> shows subject + issuer.',
      '<b>Whose 404 is it?</b> Controller’s ⇒ host, path or ingressClassName. App’s ⇒ routing is right, the route is missing in the app.',
      '<b>502 or 503?</b> Backend name + port, then EndpointSlice: any ready endpoint? Is the app listening there?',
    ]) + two(
    sh(`$ kubectl -n bai-3-3 get secret labflow-tls \\
    -o jsonpath='{.data.tls\\.crt}' | base64 -d \\
    | openssl x509 -noout -ext subjectAltName
$ kubectl -n bai-3-3 describe certificate labflow-tls
$ kubectl -n bai-3-3 get certificaterequest
$ kubectl describe clusterissuer labflow-ca-issuer
$ kubectl -n bai-3-3 get order,challenge   # ACME only`, { sm: true, title: 'terminal — reference, needs a cluster' }),
    box('No certificate?', 'Follow the chain top to bottom: Certificate → CertificateRequest → Issuer → Order/Challenge. Conditions + Events say why it is not Ready.', 'lam') +
    box('On Traefik', 'Check the certificate’s <b>SAN first</b>, only then <code>tls.hosts</code>.', 'xanh'), 'r64') },

  { t: 'The attacker’s view — and when nginx is enough', body: `
${cmp(['Abuse', 'Defence'], [
    ['Attack an outdated controller — it faces the internet (CVE-2025-1974)', 'Maintained controllers only; follow notices; patch fast'],
    ['Read the TLS Secret ⇒ steal the key, impersonate the site', 'Restrict <code>get secrets</code> (8.1 RBAC); never commit keys'],
    ['Create an Ingress elsewhere that claims your host', 'Ingress rights only where needed; admission policy vs duplicate hosts'],
    ['Send arbitrary Host headers to find internal services', 'No admin pages on a public Ingress; Host is client input'],
    ['Leak the DNS-01 API key', 'Least privilege, limited to the DNS zone'],
  ], { fs: 19, hm: [R, G] })}
${two(box('cuongthai.com: one VPS', 'Cloudflare → nginx → Docker Compose. nginx already plays the Ingress role. One VPS, few services, rare routing changes ⇒ an nginx config is enough.', 'xanh'),
      box('What Ingress does not fix', '2 Jul 2026: a build missing <code>/api/v1/gifs</code> ⇒ Ingress still delivers to an app that 404s. Smoke tests and readiness probes stay necessary.', 'do2'))}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Service vs Ingress?', 'Service = fixed address per connection (L4). Ingress = HTTP rules by host + path, enforced by a <b>controller</b>.'],
    ['Fresher', 'Created an Ingress, cannot reach it?', 'Controller + ingressClassName → host/path → Service + EndpointSlice → DNS + external ports.'],
    ['1–2 yrs', 'Where does TLS end? What must Express watch?', 'At the controller; HTTP to the Pod ⇒ set <code>trust proxy</code> to the exact hop count or trusted IPs.'],
    ['3+ yrs', 'Move hundreds of Ingresses off ingress-nginx?', 'Inventory annotations; new controller side by side with its own IngressClass; move host by host via DNS; keep a way back.'],
  ], { kw: 120, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', 'Calling Ingress a Service type · deleting and re-applying without reading events · “just change ingressClassName”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>An Ingress is only <b>rules</b>; without a controller nothing happens</li>
<li><b>ingress-nginx</b> is retired (Mar 2026); the Ingress API is stable but frozen</li>
<li>Prefix matches <b>element by element</b>, longest path wins — verify your controller</li>
<li>TLS ends at the controller; cert + key live in a <code>kubernetes.io/tls</code> Secret</li>
<li><b>cert-manager</b> makes certificates desired state — staging first, then monitor expiry</li>
<li>One VPS with nginx is still the right choice while the system is small</li>
</ul>
${box('Next', '<b>3.4 — Gateway API</b>: the successor that splits the front door into three documents, each with one owner.', 'lam')}` },
]);
