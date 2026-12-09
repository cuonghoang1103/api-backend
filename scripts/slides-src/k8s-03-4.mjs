/**
 * k8s-03-4 — Kubernetes · Chapter 3 · Lesson 3.4 "Gateway API" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s03-services-and-networking.mjs › k8s-3-4-gateway.
 * Output terminal = chép nguyên từ bài (demo 03/04 — máy chủ Node thật / mô phỏng, KHÔNG phải controller thật). Dòng tiêu đề tiếng Việt
 * của demo: bỏ đi, hoặc DỊCH sang tiếng Anh thành dòng chú thích "# …" (bài đã tự giải nghĩa các tiêu đề đó). Demo 02/05 và bảng
 * wildcard của demo 03 đổ thành bảng — số liệu đọc từ output của bài, không bịa. Khối status = "illustration, not output" như bài ghi.
 * Lệnh trên cụm kind (mục 10) bài KHÔNG chạy ⇒ không kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-03-4', code: 'K8S 3.4', title: 'Gateway API', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', Y = '#b4690e';

/* Ba đội, ba namespace: cửa (platform) · route + Service (ứng dụng) · Service báo cáo + ReferenceGrant (đội báo cáo). */
const teams = () => {
  const box2 = (x, y, w, h, t, s, m, fill = '#fff') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x + 12}" y="${y + 24}" font-size="16" font-weight="800" fill="${m}">${t}</text>` +
    (s ? `<text x="${x + 12}" y="${y + 46}" font-family="Menlo,monospace" font-size="13" fill="#444">${s}</text>` : '');
  return `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
<defs><marker id="ga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>
<marker id="gg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${G}"/></marker></defs>
<rect x="0" y="0" width="330" height="318" rx="14" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>
<text x="14" y="28" font-size="19" font-weight="800" fill="${B}">bai-3-4-cong</text><text x="14" y="50" font-size="15" fill="#555">platform team — owns the door</text>
<rect x="14" y="64" width="302" height="240" rx="12" fill="#fff" stroke="${B}" stroke-width="2"/>
<text x="28" y="90" font-size="18" font-weight="800" fill="${B}">Gateway cua-vao</text>
<text x="28" y="112" font-family="Menlo,monospace" font-size="13" fill="#444">gatewayClassName: traefik</text>
<rect x="28" y="124" width="274" height="76" rx="10" fill="${O}14" stroke="${O}" stroke-width="2"/>
<text x="40" y="148" font-size="16" font-weight="800" fill="${N}">listener web · HTTP :8000</text>
<text x="40" y="170" font-size="14" fill="#444">allowedRoutes: from Same</text>
<text x="40" y="190" font-size="14" fill="#444">route chuyen-sang-https ⇒ 301</text>
<rect x="28" y="212" width="274" height="80" rx="10" fill="${G}14" stroke="${G}" stroke-width="2"/>
<text x="40" y="236" font-size="16" font-weight="800" fill="#1f6b40">listener https · :8443</text>
<text x="40" y="258" font-size="14" fill="#444">TLS Terminate · Secret labflow-tls</text>
<text x="40" y="280" font-size="14" fill="#444">from Selector cho-phep-vao=co</text>
<rect x="378" y="0" width="370" height="318" rx="14" fill="#fffaf5" stroke="${O}" stroke-width="2.5"/>
<text x="392" y="28" font-size="19" font-weight="800" fill="${N}">bai-3-4</text><text x="392" y="50" font-size="15" fill="#555">application team</text>
<rect x="566" y="14" width="168" height="30" rx="15" fill="#fff3c4" stroke="${Y}" stroke-width="2"/>
<text x="650" y="34" text-anchor="middle" font-family="Menlo,monospace" font-size="13" font-weight="700" fill="#7a4708">cho-phep-vao: "co"</text>
${box2(392, 66, 186, 62, 'Route labflow-web', '/ → web', O)}
${box2(392, 140, 186, 62, 'Route labflow-api', '/api → v1 90 · v2 10', O)}
${box2(392, 214, 186, 62, 'Route bao-cao', '/bao-cao → other ns', O)}
${box2(598, 66, 144, 48, 'Svc', 'labflow-web', B)}
${box2(598, 128, 144, 48, 'Svc', 'labflow-api-v1', B)}
${box2(598, 190, 144, 48, 'Svc', 'labflow-api-v2', B)}
<line x1="578" y1="97" x2="597" y2="92" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<line x1="578" y1="164" x2="597" y2="152" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<line x1="578" y1="178" x2="597" y2="208" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<path d="M578,260 L770,260 L770,190 L816,190" fill="none" stroke="${G}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#gg)"/>
<path d="M392,97 C350,97 350,250 306,252" fill="none" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<path d="M392,171 C355,171 355,252 306,252" fill="none" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<path d="M392,245 C360,245 340,252 306,252" fill="none" stroke="${N}" stroke-width="2.2" marker-end="url(#ga)"/>
<rect x="790" y="0" width="320" height="318" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>
<text x="804" y="28" font-size="19" font-weight="800" fill="#1f6b40">bai-3-4-baocao</text><text x="804" y="50" font-size="15" fill="#555">reporting team</text>
<rect x="818" y="66" width="276" height="86" rx="10" fill="#fff3c4" stroke="${Y}" stroke-width="2"/>
<text x="830" y="90" font-size="16" font-weight="800" fill="#7a4708">ReferenceGrant cho-route-labflow</text>
<text x="830" y="114" font-size="14" fill="#444">from: HTTPRoute in bai-3-4</text>
<text x="830" y="136" font-size="14" fill="#444">to: Service bao-cao</text>
${box2(818, 166, 276, 52, 'Service bao-cao', 'port 80 → busybox :3000', G)}
<text x="830" y="252" font-size="15" font-style="italic" fill="#555">The owner signs the permission slip:</text>
<text x="830" y="274" font-size="15" font-style="italic" fill="#555">the grant lives HERE, not in bai-3-4.</text>
</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 3 — Services and networking', bai: '3.4' }, [
  { cover: true, t: 'Gateway API', sub: 'Split the front door into three documents,<br>each with one owner.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>What an Ingress has <b>no room for</b> — and why it is frozen, not removed</li>
<li><b>GatewayClass · Gateway · HTTPRoute</b>: three objects, three owners</li>
<li>Reading a route’s <b>status</b>: Accepted, ResolvedRefs and the reason</li>
<li><b>ReferenceGrant</b>: pointing into another namespace with its owner’s consent</li>
<li><b>Weights and header matches</b>: a canary you can smoke-test at weight 0</li>
<li>Migrating from Ingress — and deciding whether to move <b>now</b></li>
</ul>
${box('Starting point', 'The Traefik + kind setup of lesson 3.3. The five demos need only Node 22+ and js-yaml — no cluster.', 'lam')}` },

  { t: 'What an Ingress has no room for', body: `
${cmp(['You want', 'With Ingress', 'With Gateway API'], [
    ['90% old version, 10% new', 'annotation or vendor feature', 'the <b>weight</b> field'],
    ['Pick a backend by header', 'annotation or vendor feature', '<code>matches[].headers</code>'],
    ['Redirect HTTP to HTTPS', 'annotation or controller config', 'the <b>RequestRedirect</b> filter'],
    ['Point at a Service in another namespace', '<span class="do">not possible</span>', 'possible, <b>if the other side permits it</b>'],
    ['Separate platform and app permissions', 'one object holds TLS and routes', '<b>separate objects</b>'],
  ], { fs: 21, kw: 330, hm: ['#404040', R, G] })}
${two(box('Annotations', 'Free-text notes, named differently by each controller. Change controller ⇒ those lines silently stop working; the API server reports nothing.', 'do2'),
      box('Frozen ≠ removed', 'The Ingress API is still stable and still works — it just gets no new features. The project recommends Gateway API.', 'lam'))}` },

  { t: 'Three objects, three owners', body: layers([
      { t: 'GatewayClass', s: '<b>infrastructure provider</b> — which controller implements it; cluster-wide', i: 'gear', mau: '#666666' },
      { t: 'Gateway', s: '<b>cluster operator</b> — listeners: protocol, port, TLS, who may attach', i: 'door', mau: B },
      { t: 'HTTPRoute', s: '<b>app developer</b> — hostnames, matches, filters, Services, weights', i: 'map', mau: O },
      { t: 'Service → Pod', s: 'unchanged from lesson 3.1', i: 'pod', mau: G },
    ]) + two(yml(`apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: traefik
spec:
  controllerName: traefik.io/gateway-controller`, { sm: true, hl: [6] }) +
    `<p style="margin:0;font-size:19px">Created by the Traefik chart — you do not apply it. No namespace.</p>`,
    box('Not built in', 'Gateway API ships as <b>CRDs</b>. You need CRDs <b>and</b> a controller: only CRDs ⇒ a Gateway applies, nobody opens a port. Check <code>kubectl get gatewayclass</code>.', 'do2') +
    box('Analogy', 'GatewayClass = the security company the building hired · Gateway = one door · HTTPRoute = each company’s own sign.', 'lam')) },

  { t: 'LabFlow: three teams, three namespaces', body: `
<div style="flex:none">${teams()}</div>
${two(box('Role-oriented design', 'In a student team one person may hold all three roles. In a company they are three permission groups: the app team changes routes without touching certificates.', 'lam'),
      box('Read the arrows', 'Routes attach to the <b>https listener</b> through <code>parentRefs</code> — allowed only because <code>bai-3-4</code> carries the label. The dashed arrow crosses a namespace ⇒ needs the grant.', ''))}` },

  { t: 'The door: gateway.yaml (platform team)', body: `
<div style="display:grid;grid-template-columns:290px 320px 1fr;gap:16px;align-items:start">
${yml(`kind: Gateway
metadata:
  name: cua-vao
  namespace: bai-3-4-cong
spec:
  gatewayClassName: traefik
  listeners:
    - name: web
      protocol: HTTP
      port: 8000
      allowedRoutes:
        namespaces:
          from: Same`, { sm: true, hl: [6, 13] })}
${yml(`    - name: https
      protocol: HTTPS
      port: 8443
      tls:
        mode: Terminate
        certificateRefs:
          - name: labflow-tls
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels:
              cho-phep-vao: "co"`, { sm: true, hl: [5, 7, 10, 13] })}
${steps([
    '<b>gatewayClassName</b> — hand this door to class <code>traefik</code>',
    '<b>web :8000</b> — routes from its own namespace only (the default); used for the redirect',
    '<b>https :8443</b> — TLS ends here; routes from namespaces labelled <code>cho-phep-vao</code>',
  ])}
</div>
${two(box('Why not 80 / 443?', 'With Traefik the listener port must match a port Traefik listens on <b>inside the Pod</b>: 8000 and 8443 in chart 43.1.0. Other controllers differ.', ''),
      box('Long-lived certificates', 'Move <code>cert-manager.io/cluster-issuer</code> onto the Gateway, give the listener a <code>hostname</code>, and start cert-manager with <span style="white-space:nowrap"><code>--enable-gateway-api</code></span>.', 'lam'))}` },

  { t: 'The direction signs: HTTPRoute labflow-api', body: `
<div style="display:grid;grid-template-columns:300px 360px 1fr;gap:16px;align-items:start">
${yml(`kind: HTTPRoute
metadata:
  name: labflow-api
  namespace: bai-3-4
spec:
  parentRefs:
    - name: cua-vao
      namespace: bai-3-4-cong
      sectionName: https
  hostnames:
    - labflow.test
  rules:
    - matches:
        - path:`, { sm: true, hl: [6, 9] })}
${yml(`            type: PathPrefix
            value: /api
      filters:
        - type: RequestHeaderModifier
          # set x-qua-cong: gateway
      backendRefs:
        - name: labflow-api-v1
          port: 80
          weight: 90
        - name: labflow-api-v2
          port: 80
          weight: 10
    - matches:  # same /api, plus
        # header x-ban-thu: "v2" → v2`, { sm: true, hl: [9, 12, 13] })}
${icards([
    ['link', 'parentRefs', 'Which Gateway; <code>sectionName</code> picks the listener.', B],
    ['chart', 'weight', 'Share = weight ÷ sum. Omitted = 1, 0 = none.', O],
    ['tag', 'Header rule', '<code>x-ban-thu: v2</code> (“trial version”) always → v2.', G],
  ], 1)}
</div>
${box('The redirect route', '<code>chuyen-sang-https</code> on listener <b>web</b> has no backend: a <b>RequestRedirect</b> filter answers <b>301</b> → https :8443. A rule with no <code>matches</code> = prefix <code>/</code> = every request.', 'lam')}` },

  { t: 'Attaching a route: a two-way handshake', body: `
<div style="flex:none">${flow([
    { t: 'Gate 1', s: 'right Gateway + listener?', mau: B },
    { t: 'Gate 2', s: 'namespace allowed?', mau: O },
    { t: 'Gate 3', s: 'hostnames intersect?', mau: N },
    { t: 'Backend', s: 'Service exists + allowed?', mau: G },
  ], { h: 110, fs: 21 })}</div>
${two(yml(`# illustration of the structure, not output
status:
  parents:
    - parentRef:
        name: cua-vao
        sectionName: https
      controllerName: traefik.io/gateway-controller
      conditions:
        - type: Accepted
          status: "True"
        - type: ResolvedRefs
          status: "False"
          reason: RefNotPermitted`, { sm: true, hl: [9, 10, 11, 12, 13] }),
    cmp(['Fails at', 'Reason written in status'], [
      ['Gate 1', '<code>NoMatchingParent</code> (wrong listener) — wrong Gateway ⇒ usually <b>no status at all</b>'],
      ['Gate 2', '<code>NotAllowedByListeners</code>'],
      ['Gate 3', '<code>NoMatchingListenerHostname</code>'],
      ['Backend', '<code>BackendNotFound</code> / <code>RefNotPermitted</code> (on ResolvedRefs)'],
    ], { fs: 17, kw: 80, hm: ['#404040', R] }) +
    box('Gateway conditions too', '<b>Accepted</b> = config valid · <b>Programmed</b> = pushed to the data plane. Both True ≠ requests work.', 'lam'))}` },

  { t: 'ReferenceGrant: the owner must sign', body: `<div style="display:grid;grid-template-columns:370px 1fr;gap:18px;align-items:start"><div class="k8-col">` + 
    yml(`kind: ReferenceGrant
metadata:
  name: cho-route-labflow
  namespace: bai-3-4-baocao
spec:
  from:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      namespace: bai-3-4
  to:
    - group: ""
      kind: Service
      name: bao-cao`, { sm: true, hl: [4, 13] }) +
    box('The next department’s storeroom', 'Writing it in <b>your</b> notebook does not let you in — <b>they</b> have to sign. A TLS Secret in another namespace follows the same rule.', 'lam') + '</div><div class="k8-col">' +
    cmp(['Scenario (demo 02)', 'Accepted', 'ResolvedRefs'], [
      ['No grant yet · bao-cao', '<span class="xanh">True</span>', '<span class="do">False<br>(RefNotPermitted)</span>'],
      ['Grant applied · bao-cao', '<span class="xanh">True</span>', '<span class="xanh">True</span>'],
      ['Namespace label removed', '<span class="do">False<br>(NotAllowedByListeners)</span>', 'True'],
      ['Listener <code>*.labflow.test</code>', '<span class="do">False<br>(NoMatchingListenerHostname)</span>', 'True'],
      ['sectionName <code>htps</code>', '<span class="do">False<br>(NoMatchingParent)</span>', 'True'],
      ['Backend <code>labflow-wed</code>', 'True', '<span class="do">False<br>(BackendNotFound)</span>'],
    ], { fs: 16, kw: 190, hm: ['#404040', B, G] }) +
    box('Read both columns', '<code>Accepted=True</code> ≠ it works. <code>*.labflow.test</code> does <b>not</b> include <code>labflow.test</code>.', 'do2') + '</div></div>' },

  { t: 'Where each request goes: specificity, not order', to: true, body: two(
    `<p style="margin:0;font-size:24px">The more specific <b>hostname</b> first. Then each level counts only on a tie in the one before:</p>` +
    steps([
      '<b>Exact path</b> beats a prefix',
      '<b>Longest prefix</b>: <code>/api</code> beats <code>/</code>',
      'Has a <b>method</b> condition',
      'More <b>header</b>, then more query conditions',
      'Still tied: <b>oldest route</b>, then namespace/name; inside a route the earlier rule',
    ]),
    icards([
      ['search', 'No rule matches', '⇒ <b>404</b>', '#666666'],
      ['x', 'Broken backend reference', '⇒ that share of traffic gets <b>500</b>', R],
      ['warn', 'Right Service, no ready Pod', 'implementations SHOULD return <b>503</b>', O],
      ['check', 'Why the header rule wins', 'More header conditions — although written <b>second</b>.', G],
    ], 1), 'r46') },

  { t: 'Simulation: requests and wildcards', body: two(
    sh(`[web] labflow.test/phong-lab/7
    → 301 → https://labflow.test:8443/phong-lab/7
[https] labflow.test/
    → labflow-web
[https] labflow.test/api/info
    → labflow-api-v1 90% + labflow-api-v2 10%
[https] labflow.test/api/info +x-ban-thu: v2
    → labflow-api-v2
[https] labflow.test/apixyz
    → labflow-web
[https] labflow.test/bao-cao
    → 500
[https] api.labflow.test/api/info
    → 404`, { sm: true, hl: [12, 14], title: 'node chay/k8s-3-4-gateway/03-dinh-tuyen.mjs · simulation' }) +
    `<p class="nho" style="margin:0">/bao-cao: no ReferenceGrant yet. api.labflow.test: no route declares that name — unlike the Ingress of 3.3.</p>`,
    `<p style="margin:0;font-size:22px"><b>Wildcard <code>*.labflow.test</code> — two different rule sets</b></p>` +
    cmp(['Name', 'Gateway API', 'Ingress'], [
      ['api.labflow.test', '<span class="xanh">match</span>', '<span class="xanh">match</span>'],
      ['a.b.labflow.test', '<span class="xanh">match</span>', '<span class="do">no</span>'],
      ['labflow.test', '<span class="do">no</span>', '<span class="do">no</span>'],
    ], { fs: 20, kw: 190, hm: ['#404040', B, O] }) +
    box('Trap: copying a wildcard from Ingress', 'In Gateway API it also matches <b>several labels</b> — the door is wider than you think. A wildcard TLS certificate still covers <b>one</b> label.', 'do2')) },

  { t: 'Splitting traffic and trying a version by header', body: two(
    sh(`# weights from routes.yaml: v1=90, v2=10 — 100 requests
   90 × 200 api-v1 x-qua-cong=gateway
   10 × 200 api-v2 x-qua-cong=gateway
# tester sends header x-ban-thu: v2 — 20 requests
   20 × 200 api-v2 x-qua-cong=-
# changed to 50/50 — 100 requests
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 200 api-v2 x-qua-cong=gateway
# 50/50, second backend name mistyped — 100 requests
   50 × 200 api-v1 x-qua-cong=gateway
   50 × 500 backendRef hong
# rollback: v1=100, broken backend weight=0 — 100 requests
  100 × 200 api-v1 x-qua-cong=gateway`, { sm: true, hl: [5, 11], title: 'demo 04 · real Node gateway on 127.0.0.1 (not a controller)' }) +
    `<p class="nho" style="margin:0"><code>x-qua-cong=-</code>: a filter belongs to <b>one rule</b>; the trial rule declares none. One mistyped name ⇒ exactly its share returns 500.</p>`,
    `<p style="margin:0;font-size:22px"><b>A safe canary order</b></p>` +
    steps([
      'Deploy v2 with <b>weight 0</b>',
      'Call it yourself with <code>x-ban-thu: v2</code> — a smoke test',
      'Raise to <b>10</b>; watch v2’s own errors + latency',
      'Raise step by step',
      'Fails ⇒ set v2 back to <b>0</b>',
    ]) +
    box('Not a security key', 'Anyone who knows the header can send it. v2 must still check login and permissions.', 'do2'), 'r64') },

  { t: 'Migrating from Ingress', body: `
${cmp(['Left over after conversion (demo 05)', 'A person must…'], [
    ['<code>ingressClassName: traefik</code>', 'move it to <code>Gateway.spec.gatewayClassName</code>'],
    ['<code>tls.secretName: labflow-tls</code>', 'put it on the Gateway’s HTTPS listener (other namespace ⇒ ReferenceGrant)'],
    ['annotation <code>cert-manager.io/cluster-issuer</code>', 're-attach it to the Gateway'],
    ['annotation <code>…/router.middlewares</code>', 're-create the rate limit as a filter (next slide)'],
  ], { fs: 19, kw: 420, hm: ['#404040', O] })}
<div style="flex:none">${flow([
    { t: '1 · Inventory', s: 'Ingresses, annotations, timeouts', mau: B },
    { t: '2 · Side by side', s: 'new Gateway, own test address', mau: O },
    { t: '3 · Compare', s: 'status codes, headers, targets', mau: N },
    { t: '4 · Host by host', s: 'shift DNS, keep a way back', mau: G },
  ], { h: 110, fs: 20 })}</div>
${box('Hosts and paths translate; annotations do not', 'Demo 05 generated 2 HTTPRoutes (<code>labflow-test</code>, <code>api-labflow-test</code>). The project’s <b>ingress2gateway</b> makes a real draft — its README says it is not intended to copy annotations.', 'lam')}` },

  { t: 'Two annotations you must rebuild by hand', body: two(
    `<p style="margin:0;font-size:22px"><b>Path rewrite</b> (<code>rewrite-target</code>) → <b>URLRewrite</b></p>` +
    yml(`rules:
  - matches:
      - path:
          type: PathPrefix
          value: /api
    filters:
      - type: URLRewrite
        urlRewrite:
          path:
            type: ReplacePrefixMatch
            replacePrefixMatch: /
    backendRefs:
      - name: labflow-api-v1
        port: 80`, { sm: true, hl: [7, 10, 11] }) +
    box('', '<code>/api/info</code> → <code>/info</code> · <code>/api</code> → <code>/</code> · <code>/apixyz</code> no match. <b>Extended</b> support; prefix swap only, no regex.', 'lam'),
    `<p style="margin:0;font-size:22px"><b>Rate limit</b> (<code>router.middlewares</code>) → <b>ExtensionRef</b></p>` +
    yml(`filters:
  - type: ExtensionRef
    extensionRef:
      group: traefik.io
      kind: Middleware
      name: gioi-han`, { sm: true }) +
    icards([
      ['warn', 'Silently gone', 'HTTPRoute ignores Ingress annotations: it works, the protection is gone.', R],
      ['list', 'Every rule', 'Forget the header rule ⇒ <code>x-ban-thu: v2</code> bypasses the limit.', O],
    ], 1)) },

  { t: 'Should you use it now?', body: `
${cmp(['Situation', 'Suggestion'], [
    ['New project; controller supports Gateway API', '<span class="xanh">Start with Gateway API.</span>'],
    ['Running ingress-nginx', '<span class="do">You must move</span> (no maintenance since Mar 2026) — to Gateway API or another maintained controller'],
    ['Simple Ingress, controller still patched', 'No rush. Learn it, schedule the move.'],
    ['Need an Experimental-only feature', 'Think hard: upgrades may break your config.'],
    ['The client already chose the entrance', 'Follow what exists; raise risks in writing.'],
    ['One VPS with Docker Compose', 'Do not use it — nginx is enough.'],
  ], { fs: 19, kw: 400, hm: ['#404040', G] })}
${icards([
    ['layers', 'Release channel', '<b>Standard</b> (default, v1.7.0) vs <b>Experimental</b> (may break).', B],
    ['check', 'Conformance', 'Your features: <b>Core</b>, <b>Extended</b> or vendor-specific?', O],
    ['user', 'CRD owner', 'Who upgrades the CRDs? They are shared by the whole cluster.', G],
  ], 3)}` },

  { t: 'What if… — and the attacker’s view', body: two(
    cmp(['Symptom', 'Look at'], [
      ['404', 'status, then hostname, listener, path'],
      ['No status', 'parentRefs name, GatewayClass, controller Pod'],
      ['500', 'ResolvedRefs: Service name, missing grant'],
      ['503', 'EndpointSlices: ready Pods?'],
      ['v2 never up', 'share stays on v2 — set weight 0 first'],
    ], { fs: 18, kw: 110, hm: ['#404040', B] }) +
    box('', 'A new entrance removes no time limit: Cloudflare cuts requests longer than ~100–125 s (524) on cuongthai.com — Gateway or not.', 'lam'),
    cmp(['Abuse', 'Defence'], [
      ['Same host, longer path ⇒ capture logins', 'trusted namespaces only; review routes'],
      ['Label your own namespace', 'only platform edits namespaces (RBAC)'],
      ['Over-broad ReferenceGrant', 'set <code>name</code> in <code>to</code>'],
      ['Trial header ⇒ unfinished code', 'v2 checks auth like v1'],
      ['Outdated controller', 'patch fast (CVE-2025-1974)'],
    ], { fs: 18, hm: [R, G] }), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Gateway API vs Ingress?', 'Ingress = one object, frozen. Gateway API splits GatewayClass / Gateway / HTTPRoute by role; weights + header matching built in.'],
    ['Fresher', 'HTTPRoute applied but unreachable?', 'Read status: Accepted, ResolvedRefs, reason — then Service, EndpointSlice, DNS. Apply checks shape; the controller checks relationships.'],
    ['1–2 yrs', 'What is ReferenceGrant, where does it live?', 'In the namespace of the object <b>being referred to</b>, so its owner consents.'],
    ['3+ yrs', 'Move from ingress-nginx to Gateway API?', 'Inventory annotations, check Core/Extended support, run side by side, compare, move host by host, keep a way back.'],
  ], { kw: 120, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“Ingress was removed” · delete and re-apply · ReferenceGrant in the route’s namespace · trusting a converter to translate everything.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Ingress is <b>frozen, not removed</b>; Gateway API is the recommended direction</li>
<li>GatewayClass · Gateway · HTTPRoute split responsibility; you need <b>CRDs + a controller</b></li>
<li>A route must be <b>Accepted</b> and its references valid (<b>ResolvedRefs</b>)</li>
<li>Precedence follows <b>specificity</b>, not writing order — except on a full tie</li>
<li><b>weight</b> + header match: smoke-test at weight 0, then open gradually</li>
<li>Move when your controller, annotations and operators are ready; one VPS ⇒ nginx</li>
</ul>
${box('Next', '<b>3.5 — Lab 3</b>: follow a request through every network layer · then <b>Chapter 4 — Configuration and secrets</b>.', 'lam')}` },
]);
