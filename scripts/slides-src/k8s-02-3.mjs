/**
 * k8s-02-3 — Kubernetes · Chapter 2 · Lesson 2.3 "Blue-green and canary" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s02-deployments.mjs › k8s-2-3-chien-luoc.
 * Output: dòng tiếng Anh chép nguyên từ bài (01-manifest.mjs chạy thật trên máy soạn). Các chương trình mô phỏng 02/03/04/05 in
 * tiếng Việt ⇒ KHÔNG dán nguyên, chỉ lấy SỐ trong output của bài rồi vẽ bảng/biểu đồ tiếng Anh. Máy soạn không có cụm ⇒ lệnh
 * kubectl ở mục 11 chỉ ghi "reference", không kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-02-3', code: 'K8S 2.3', title: 'Blue-green and canary', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

const DEFS = (id, m = N) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker></defs>`;
const podRow = (x, y, n, m, t = 'Pod', w = 98) => Array.from({ length: n }, (_, k) =>
  `<rect x="${x + k * (w + 10)}" y="${y}" width="${w}" height="40" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/>` +
  ic('pod', { x: x + k * (w + 10) + 7, y: y + 8, s: 24, m }) + `<text x="${x + k * (w + 10) + 37}" y="${y + 26}" font-size="15" font-weight="700" fill="${m}">${t}</text>`).join('');

/* Blue-green: Service chính → blue, Service preview → green. */
const bgSvg = () => {
  let s = `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">${DEFS('bga')}`;
  const actor = (y, icn, t) => `<rect x="0" y="${y}" width="150" height="64" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2"/>` +
    ic(icn, { x: 12, y: y + 18, s: 28, m: N }) + `<text x="48" y="${y + 38}" font-size="17" font-weight="700" fill="${N}">${t}</text>`;
  const svc = (y, t, sel) => `<rect x="205" y="${y}" width="310" height="70" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>` +
    `<text x="360" y="${y + 29}" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">${t}</text>` +
    `<text x="360" y="${y + 53}" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#333">${sel}</text>`;
  const dep = (y, t, m, tag) => `<rect x="570" y="${y}" width="540" height="88" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
    `<text x="586" y="${y + 25}" font-size="17" font-weight="800" fill="${m}">${t}</text><text x="1096" y="${y + 25}" text-anchor="end" font-family="Menlo,monospace" font-size="15" fill="#333">${tag}</text>` + podRow(586, y + 38, 3, m, 'Ready');
  s += actor(18, 'user', 'Users') + actor(118, 'check', 'Smoke test');
  s += svc(15, 'Service labflow-api', 'selector: …, slot=blue') + svc(115, 'Service labflow-api-preview', 'selector: …, slot=green');
  s += dep(6, 'Deployment labflow-api-blue', B, 'nginx:1.27') + dep(106, 'Deployment labflow-api-green', G, 'nginx:1.28');
  s += `<line x1="152" y1="50" x2="201" y2="50" stroke="${N}" stroke-width="3" marker-end="url(#bga)"/>`;
  s += `<line x1="152" y1="150" x2="201" y2="150" stroke="${N}" stroke-width="3" marker-end="url(#bga)"/>`;
  s += `<line x1="517" y1="50" x2="566" y2="50" stroke="${B}" stroke-width="3.5" marker-end="url(#bga)"/>`;
  s += `<line x1="517" y1="150" x2="566" y2="150" stroke="${G}" stroke-width="3.5" marker-end="url(#bga)"/>`;
  return s + '</svg>';
};

/* Kết nối giữ lâu vẫn ở blue sau khi đổi selector (04-giu-ket-noi.mjs). */
const connSvg = () => {
  let s = `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">${DEFS('cna', R)}${DEFS('cng', G)}`;
  s += `<rect x="0" y="60" width="200" height="80" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2"/>` + ic('laptop', { x: 14, y: 84, s: 30, m: N }) +
    `<text x="54" y="96" font-size="18" font-weight="800" fill="${N}">Client</text><text x="54" y="120" font-size="14" fill="#555">keep-alive agent</text>`;
  s += `<rect x="400" y="110" width="320" height="76" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>` +
    `<text x="560" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Service (just switched)</text>` +
    `<text x="560" y="166" text-anchor="middle" font-family="Menlo,monospace" font-size="15" fill="#333">selector: slot=green</text>`;
  s += `<rect x="860" y="8" width="250" height="70" rx="12" fill="${B}12" stroke="${B}" stroke-width="2.5"/>` + ic('pod', { x: 874, y: 28, s: 30, m: B }) +
    `<text x="916" y="38" font-size="18" font-weight="800" fill="${B}">blue Pod</text><text x="916" y="62" font-size="15" fill="#555">nginx 1.27</text>`;
  s += `<rect x="860" y="114" width="250" height="70" rx="12" fill="${G}12" stroke="${G}" stroke-width="2.5"/>` + ic('pod', { x: 874, y: 134, s: 30, m: G }) +
    `<text x="916" y="144" font-size="18" font-weight="800" fill="${G}">green Pod</text><text x="916" y="168" font-size="15" fill="#555">nginx 1.28</text>`;
  s += `<path d="M202,80 C420,30 640,40 855,42" fill="none" stroke="${R}" stroke-width="4" stroke-dasharray="10 6" marker-end="url(#cna)"/>`;
  s += `<text x="520" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="${R}">connection opened BEFORE the switch — still blue</text>`;
  s += `<path d="M202,120 C280,140 330,148 396,148" fill="none" stroke="${G}" stroke-width="3.5" marker-end="url(#cng)"/>`;
  s += `<path d="M722,148 L855,148" fill="none" stroke="${G}" stroke-width="3.5" marker-end="url(#cng)"/>`;
  s += `<text x="300" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="${G}">new connection</text>`;
  return s + '</svg>';
};

/* Canary theo số bản sao: Service app=labflow-web gom 9 stable + 1 canary. */
const canarySvg = () => {
  let s = `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">${DEFS('cya')}`;
  s += `<rect x="0" y="40" width="270" height="76" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>` +
    `<text x="135" y="71" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Service labflow-web</text>` +
    `<text x="135" y="97" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#333">selector: app=labflow-web</text>`;
  s += `<line x1="272" y1="78" x2="318" y2="78" stroke="${N}" stroke-width="3" marker-end="url(#cya)"/>`;
  for (let k = 0; k < 10; k++) {
    const x = 326 + k * 78, m = k < 9 ? B : O;
    s += `<rect x="${x}" y="48" width="70" height="60" rx="9" fill="${m}12" stroke="${m}" stroke-width="2.2"/>` + ic('pod', { x: x + 23, y: 55, s: 24, m }) +
      `<text x="${x + 35}" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="${m}">${k < 9 ? '1.27' : '1.28'}</text>`;
  }
  s += `<text x="326" y="32" font-size="17" font-weight="800" fill="${B}">track: stable — replicas: 9</text>`;
  s += `<text x="1108" y="32" text-anchor="end" font-size="17" font-weight="800" fill="${O}">canary: 1</text>`;
  s += `<text x="716" y="138" text-anchor="middle" font-size="17" fill="#444">10 ready endpoints ⇒ the canary gets <tspan font-weight="800" fill="${O}">about 10% of NEW connections</tspan></text>`;
  return s + '</svg>';
};

/* Biểu đồ cột: phần thực tế vào canary (03-ti-le-canary.mjs, khối 1). */
const shareBars = () => {
  const D = [['10', 10.0], ['100', 11.0], ['1 000', 11.6], ['10 000', 10.3]];
  const W = 540, H = 280, y0 = 228, sc = 11.5, bw = 78, gap = (W - 150 - 4 * bw) / 3;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="110" y1="${y0}" x2="${W}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  s += `<line x1="92" y1="${y0 - 10 * sc}" x2="${W}" y2="${y0 - 10 * sc}" stroke="${R}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="0" y="${y0 - 10 * sc - 4}" font-size="16" font-weight="800" fill="${R}">10% on</text><text x="0" y="${y0 - 10 * sc + 16}" font-size="16" font-weight="800" fill="${R}">paper</text>`;
  D.forEach(([n, v], i) => {
    const x = 125 + i * (bw + gap), h = v * sc;
    s += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" rx="6" fill="${O}33" stroke="${O}" stroke-width="2"/>`;
    s += `<text x="${x + bw / 2}" y="${y0 - h - 8}" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">${v.toFixed(1)}%</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${n}</text>`;
  });
  s += `<text x="${W / 2 + 55}" y="${H - 4}" text-anchor="middle" font-size="16" fill="#555">new connections · share that hit the canary</text>`;
  return s + '</svg>';
};

/* Cổng canary: xác suất sai theo số request đã đo (05-cong-canary.mjs). */
const gateBars = () => {
  const D = [['20', 44.2, 18.2], ['200', 9.5, 5.2], ['1000', 0.0, 0.1]];
  const W = 540, H = 310, y0 = 252, sc = 4.7, bw = 58;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="20" y1="${y0}" x2="${W}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  D.forEach(([n, a, b], i) => {
    const x = 40 + i * 172;
    [[a, R], [b, O]].forEach(([v, m], j) => {
      const h = Math.max(2, v * sc), xx = x + j * (bw + 8);
      s += `<rect x="${xx}" y="${y0 - h}" width="${bw}" height="${h}" rx="5" fill="${m}33" stroke="${m}" stroke-width="2"/>`;
      s += `<text x="${xx + bw / 2}" y="${y0 - h - 7}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${v.toFixed(1)}%</text>`;
    });
    s += `<text x="${x + bw + 4}" y="${y0 + 24}" text-anchor="middle" font-size="17" font-weight="700" fill="#333">${n} req</text>`;
  });
  s += `<rect x="20" y="${H - 24}" width="16" height="16" fill="${R}33" stroke="${R}"/><text x="42" y="${H - 11}" font-size="15" fill="#333">bad release (4% errors) passes</text>`;
  s += `<rect x="285" y="${H - 24}" width="16" height="16" fill="${O}33" stroke="${O}"/><text x="307" y="${H - 11}" font-size="15" fill="#333">good release (1%) wrongly aborted</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Deployments', bai: '2.3' }, [
  { cover: true, t: 'Blue-green<br>and canary', sub: 'Choose who meets the new version —<br>with labels and one selector line.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li><b>Blue-green</b> by hand: two Deployments, one Service, switch by changing the <b>selector</b></li>
<li><b>Canary</b> by replica count — and why its ratio is only <b>approximate</b></li>
<li>Why a selector change does <b>not</b> move connections that are already open</li>
<li>A canary <b>gate</b>: how many samples before you may conclude anything</li>
<li>When hand-made stops being enough: <b>HTTPRoute</b> weights, <b>Argo Rollouts</b></li>
</ul>
${box('Key idea', 'Kubernetes has <b>no</b> <code>strategy.type: BlueGreen</code> or <code>Canary</code>. A Deployment only offers <b>RollingUpdate</b> and <b>Recreate</b>. Both strategies are built from objects you already know: Deployments, Services and labels.', 'lam')}` },

  { t: 'Three ways to ship, told as a restaurant', to: true, body: `
${icards([
    ['sync', 'Rolling update', 'Replace one kitchen team at a time. Old or new team? Luck.', '#666666'],
    ['door', 'Blue-green', 'Build a whole second kitchen, taste it, then turn the signpost. Bad? Turn it back.', B],
    ['bolt', 'Canary', 'One table in ten gets the new dish. Fine? Increase. (Miners’ canaries detected gas early.)', O],
  ], 3)}
${cmp(['Question', 'Rolling', 'Blue-green', 'Canary'], [
    ['Who gets the new version?', 'Grows with replaced Pods', 'Nobody, then every new connection', 'A share you choose'],
    ['How do you go back?', 'A reverse rollout', 'Selector back to the old version', 'Scale the canary to 0'],
    ['Peak Pod count (example)', '3 replicas, defaults: 4', '3 replicas: 6', '9 old + 1 new: 10'],
    ['Two versions at once?', 'Yes', 'Almost not (see open connections)', 'Yes, long and on purpose'],
  ], { kw: 290, fs: 21, hm: ['#404040', '#666666', B, O] })}` },

  { t: 'The one building block: a Service selects Pods by label', to: true, body: `
${flow([
    { t: '1 · Change selector', s: 'one write to the Service', mau: N },
    { t: '2 · EndpointSlice', s: 'Pods + ready state', mau: B },
    { t: '3 · kube-proxy', s: 'each node rewrites its rules', mau: O },
    { t: '4 · New connections', s: 'take the new path', mau: G },
  ], { h: 140, fs: 22 })}
${two(box('An address ≠ a Pod receiving users', 'A Pod that matches the selector but is <b>not Ready</b> is still listed in the EndpointSlice, with <code>conditions.ready: false</code>. Green with 3 Pods, 1 Ready ⇒ 3 addresses, 2 not ready. The default table hides this — use <code>-o yaml</code>.', 'lam'),
    sh(`$ kubectl get endpointslices -n labflow-release \\
    -l kubernetes.io/service-name=labflow-api \\
    -o yaml`, { title: 'reference — needs a cluster' }) +
    box('No DNS wait', 'CoreDNS does not change: the name <code>labflow-api</code> keeps the same Service address. No TTL to wait for.', 'xanh'), 'r46')}` },

  { t: 'Blue-green by hand: two slots, two Service doors', body: `
${bgSvg()}
${two(yml(`apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-release
spec:
  selector:
    app: labflow-api
    slot: blue
  ports:
    - port: 80
      targetPort: http`, { sm: true, hl: [9] }),
    sh(`$ node chay/k8s-2-3-chien-luoc/01-manifest.mjs
bg-blue.yaml      Deployment/labflow-api-blue
bg-green.yaml     Deployment/labflow-api-green
bg-service.yaml   Service/labflow-api
bg-preview.yaml   Service/labflow-api-preview
…
  metadata.name: labflow-api-blue -> labflow-api-green
  spec.selector.matchLabels.slot: blue -> green
  spec.template.metadata.labels.slot: blue -> green
  spec.template.spec.containers.0.image: nginx:1.27 -> nginx:1.28`, { sm: true, title: 'real run · js-yaml diff of blue vs green', hl: [7, 8, 9, 10] }), 'r37')}` },

  { t: 'One release — and the next one swaps the roles', body: `
${timeline([
    ['1', 'Bring green up', ['next to blue; wait for', 'rollout status']],
    ['2', 'Test green', ['through the preview', 'Service (smoke test)']],
    ['3', 'Switch', ['main Service selector', 'slot=blue → slot=green']],
    ['4', 'Watch', ['blue untouched;', 'bad? selector back']],
    ['5', 'Clean up', ['scale blue to 0', 'once confident']],
  ], { hl: [2], h: 230 })}
${cmp(['Release', 'Main Service (users)', 'Preview Service (testing)', 'New version goes into'], [
    ['First', 'slot=blue, switched to green', 'slot=green', 'green'],
    ['Second', 'slot=green, switched to blue', 'slot=blue', 'blue'],
  ], { kw: 130, fs: 19, hm: ['#404040', B, G, O] })}
${box('Rule to remember', 'Preview always points at the side that is <b>not</b> serving users. Forget to move it and your smoke test checks the version already running — it passes, and the <b>untested</b> side goes live.', 'do2')}` },

  { t: 'Three selector traps', body: `
${vsd(`<p style="margin:0;font-size:20px"><code>kubectl set selector -f bg-service.yaml 'slot=green' --local</code></p>
<p style="margin:6px 0 0;font-size:20px">selector becomes <b>slot=green</b> — <span class="do">app=labflow-api is gone</span>: every Pod labelled slot=green in the namespace, other apps’ too</p>`,
  `<p style="margin:0;font-size:20px"><code>kubectl patch --local -f bg-service.yaml -p '{"spec":{"selector":{"slot":"green"}}}'</code></p>
<p style="margin:6px 0 0;font-size:20px">selector becomes <b>app=labflow-api,slot=green</b> — patch <b>merges</b> your key into the old selector</p>`, '✗ set selector replaces the whole filter', '✓ patch merges one key')}
${sh(`$ kubectl scale deployment/labflow-api-blue --replicas=3 -n labflow-release
$ kubectl rollout status deployment/labflow-api-blue -n labflow-release
$ kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'`, { sm: true, title: 'rolling back when blue is at 0 — patch LAST, never first (reference)' })}
${box('The silent revert', 'You patched to green, but <code>bg-service.yaml</code> in Git still says <code>slot: blue</code>. The next <code>kubectl apply</code> sends users back to blue — maybe after blue was scaled to 0. A patch is an emergency action: edit and commit the file at once.', 'do2')}` },

  { t: 'Simulation: who is behind the Service?', body: `
${cmp(['Case', 'Selector', 'Ready endpoints', 'blue', 'green'], [
    ['A · as in bg-service.yaml', '<code>app=labflow-api,slot=blue</code>', '3', '3', '0'],
    ['B · switched, green fully Ready', '<code>app=labflow-api,slot=green</code>', '3', '0', '3'],
    ['C · switched, green Ready 1/3', '<code>app=labflow-api,slot=green</code>', '<span class="do">1</span>', '0', '1'],
    ['D · mistyped label value', '<code>app=labflow-api,slot=gren</code>', '<span class="do">0 — nobody serves</span>', '0', '0'],
    ['E · slot key dropped', '<code>app=labflow-api</code>', '<span class="do">6 — mixed</span>', '3', '3'],
  ], { kw: 330, fs: 21, hm: ['#404040', B, R, B, G] })}
<p class="cap" style="margin:0">Numbers from <code>02-selector-sim.mjs</code> (simulation: filters by labels and readiness only; labels translated from its Vietnamese output).</p>
<div class="ba">${box('C — one Pod carries everyone', 'Switching at 1/3 Ready puts <b>all</b> users on a single Pod.', 'do2')}${box('D — no error at all', 'A selector matching zero Pods is <b>valid</b>. One wrong letter: zero endpoints, and Kubernetes says nothing.', 'do2')}${box('E — both versions mixed', 'Drop the <code>slot</code> key and the Service gathers blue <b>and</b> green: 6 endpoints.', 'do2')}</div>` },

  { t: 'A selector change does not move open connections', body: `
${connSvg()}
${cmp(['Step (real HTTP on 127.0.0.1)', 'Kept connection', 'New connections'], [
    ['1 · selector = blue', 'blue, blue', 'blue, blue'],
    ['2 · just switched to green', '<span class="do">blue, blue</span>', 'green, green'],
    ['3 · blue shut down (closes its connections)', 'green, green', 'green, green'],
  ], { kw: 420, fs: 19, hm: ['#404040', R, G] })}
${box('So…', 'Do not delete blue right after the switch · blue must shut down <b>gracefully</b> (SIGTERM, finish requests — lesson 6.4) · WebSocket clients and DB/proxy pools may stay on the old version much longer.', '')}` },

  { t: 'Canary by replica count', body: `
${canarySvg()}
${two(yml(`kind: Deployment
metadata:
  name: labflow-web-canary
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-web
      track: canary`, { sm: true, hl: [5, 9] }), yml(`kind: Service
metadata:
  name: labflow-web
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http`, { sm: true, hl: [5, 6] }))}
${box('Two rules', 'Each Deployment’s selector <b>must include</b> <code>track</code>, so stable and canary do not compete for Pods. The Service selector leaves <code>track</code> out <b>on purpose</b>, so it gathers both.', 'lam')}` },

  { t: 'Is 1 Pod in 10 really 10% of users?', body: `
${two(shareBars(), cmp(['stable + canary', 'canary share'], [
    ['1 + 1', '50%'], ['3 + 1', '25%'], ['9 + 1', '10%'], ['19 + 1', '5%'], ['99 + 1', '<span class="do">1% → 100 Pods</span>'],
  ], { fs: 20, hm: ['#404040', O] }))}
${icards([
    ['sync', 'Not sticky', 'One person, 10 requests on new connections ⇒ <b>65.1%</b> chance to hit the canary at least once — and flip versions between clicks.', R],
    ['link', 'Few connections', 'Only 3 kept-alive connections ⇒ <b>72.9%</b> chance the canary receives <b>nothing</b>.', O],
    ['user', 'sessionAffinity: ClientIP', 'Sticks by caller IP — but behind a proxy the Service only sees the proxy’s IP.', B],
  ], 3)}
<p class="cap" style="margin:0">Numbers from <code>03-ti-le-canary.mjs</code> (simulation, fixed seed; assumes each new connection picks a random endpoint, as kube-proxy iptables/nftables mode does).</p>` },

  { t: 'Weighted splitting with HTTPRoute', body: two(
    yml(`rules:
  - matches:
      - headers:
          - name: x-labflow-canary
            value: "1"
    backendRefs:
      - name: labflow-web-canary
        port: 80
  - backendRefs:
      - name: labflow-web-stable
        port: 80
        weight: 95
      - name: labflow-web-canary
        port: 80
        weight: 5`, { sm: true, hl: [5, 13, 16] }),
    layers([
      { t: 'Gateway', s: 'the entry point, run by software you install', i: 'door', mau: N },
      { t: 'Rule 1', s: 'header <code>x-labflow-canary: 1</code> ⇒ canary (test team)', i: 'tag', mau: O },
      { t: 'Rule 2', s: 'everything else: <b>95 / 5</b> by weight', i: 'chart', mau: B },
      { t: 'Service', s: 'to any Ready Pod of that track', i: 'pod', mau: G },
    ]) + box('Share = weight ÷ sum', 'stable 95 ⇒ <b>95.0%</b>, canary 5 ⇒ <b>5.0%</b> — independent of Pod count. Omitted = 1, 0 = nothing.', 'xanh') +
    box('Not built in', 'Needs the Gateway API <b>CRDs</b> + a <b>controller</b>. A fresh kind cluster has neither — read only here; set up in lesson 3.4.', 'do2'), 'r46') },

  { t: 'The gate: measure enough before concluding', body: `
${two(gateBars() + `<p class="cap" style="margin:0">05-cong-canary.mjs — binomial maths, gate aborts at &gt; 2% errors (assumed rates).</p>`,
    cmp(['setWeight step', 'canary share', 'minutes to 200 requests'], [['10', '10.0%', '<span class="do">16.7</span>'], ['50', '50.0%', '3.3']], { fs: 20, hm: ['#404040', O, B] }) +
    box('At 2 requests / second', 'minutes = 200 ÷ (req/s × share) ÷ 60. A student project with a few testers learns almost nothing from a percentage canary — a <b>smoke test on preview</b> is worth more.', 'lam'))}
${flow([
    { t: 'Small share', s: 'wait for enough samples', mau: O },
    { t: 'Compare', s: 'errors + latency, per version', mau: B },
    { t: 'Pass ⇒ next step', s: 'e.g. up to half', mau: G },
    { t: 'Fail ⇒ canary to 0', s: 'stop the bleeding first', mau: R },
  ], { h: 130, fs: 21 })}` },

  { t: 'When you need a tool', body: `
${cmp(['Approach', 'Gives you', 'Missing', 'Fits when'], [
    ['By hand: labels + Service', 'Nothing to install, every step visible', 'A human watches, coarse ratios, easy typos', 'Learning, small teams'],
    ['HTTPRoute / service mesh', 'Fine ratios, header filtering', 'Weights still changed by hand', 'You have a Gateway, need 1–5%'],
    ['Argo Rollouts, Flagger…', 'Steps, measures and aborts itself', 'More CRDs + a controller; needs good metrics', 'Frequent releases, many services'],
  ], { kw: 250, fs: 18, hm: ['#404040', G, R, B] })}
${two(yml(`apiVersion: argoproj.io/v1alpha1
kind: Rollout
spec:
  replicas: 10
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: {duration: 10m}
        - setWeight: 50
        - pause: {}`, { sm: true, hl: [9] }),
    box('Trap: a timed pause is not a check', 'It <b>measures nothing</b>: after 10 min it moves on even while returning errors — and 10 min at 10% × 2 req/s ≈ <b>120</b> requests, short of 200. Attach an <b>AnalysisTemplate</b>.', 'do2') +
    box('pause: {} waits for a human', 'A person reads the metrics, then <code>kubectl argo rollouts promote</code> (or <code>abort</code>) — a separate kubectl plugin.', 'lam'), 'r46')}` },

  { t: 'What a selector switches — and what it does not', to: true, body: `
${flow([
    { t: 'kubectl', s: 'patch Service', mau: N },
    { t: 'API server + etcd', s: 'store new selector', mau: B },
    { t: 'EndpointSlice ctrl', s: 'recompute endpoints', mau: O },
    { t: 'kube-proxy', s: 'users change path here', mau: G },
  ], { h: 130, fs: 21 })}
${icards([
    ['sync', 'Workers', 'Green’s worker pulls jobs from the queue as soon as it starts — real emails before users switch.', R],
    ['clock', 'In-process schedulers', 'Run in both blue and green ⇒ fire twice. Jobs and CronJobs: lesson 2.4.', O],
    ['db', 'One shared database', 'A breaking migration hurts blue before the switch; reverting the selector does not revert data.', R],
    ['warn', 'Preview wired to real services', 'A smoke test on preview writes real data and sends real email.', O],
  ], 2)}` },

  { t: 'cuongthai.com: what would blue-green catch?', to: true, body: `
${timeline([
    ['02/07/2026', 'Stale build', ['route missing —', 'preview smoke test catches it']],
    ['03/07/2026', 'Schema lagged', ['new image ahead of DB —', 'neither strategy fixes it']],
    ['18/08/2026', 'Wrong Dockerfile', ['API 502 ~7 min —', 'readiness + preview block it']],
    ['10/10/2026', 'Real keys in tests', ['a preview wired to real', 'storage/email: same accident']],
  ], { hl: [0, 2], h: 230 })}
${two(box('When you do NOT need it', 'Compose on one VPS: swap containers, smoke-test, keep the old image tag — enough for SWP391 or a personal site. Blue-green on one VPS = two container sets + reload nginx (needs RAM for both).', 'xanh'),
      box('When it pays off', '<b>Blue-green:</b> interruption and slow rollback cause real damage. <b>Canary:</b> enough traffic to measure, and someone reads the numbers.', 'lam'))}` },

  { t: 'The attacker’s view — config is a release too', body: `
${icards([
    ['pod', 'Slip a Pod behind a Service', 'Create a Pod with matching labels ⇒ it gets real requests. Edit the Service ⇒ steer every user. Defence: least privilege (8.1), reviewed manifests.', R],
    ['tag', 'Opt into the canary', 'Anyone who knows the header can send it. Strip it at the edge; a header is never authentication.', O],
    ['eye', 'Public preview', 'Never expose the preview Service to the Internet without a login.', B],
  ], 3)}
${box('Cloudflare, 2 July 2019 (their write-up)', 'One firewall rule with a bad regular expression exhausted CPU: <b>27 minutes</b> down. Software went through staged rollouts, but rule changes were pushed globally at once — and “simulate-only” mode still <b>executed</b> the rule. Lesson: <b>configuration is a release too</b>.', 'do2')}
${box('How companies do it', 'Selectors, replicas and weights live in Git and change by pull request · every response, log and metric carries a <b>version label</b> · a runbook names who switches, the abort threshold and the one rollback command.', 'lam')}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Blue-green vs canary?', 'Full new version beside the old, switch once — vs a small share first, then grow. Not built into Deployment.'],
    ['Fresher', 'Blue-green on plain Kubernetes?', 'Two Deployments (slot label), Service selects one; green Ready → test via preview → patch selector → keep blue.'],
    ['1–2 yrs', 'Is a 10% replica canary really 10%?', 'Roughly: chosen per connection, not per request or user; keep-alive and proxies skew it. Fine control: HTTPRoute / mesh.'],
    ['3+ yrs', 'Safe release with schema change + worker?', 'Expand migration first; worker tolerates both versions; per-version gate with a minimum sample; contract later.'],
  ], { kw: 130, fs: 22, hm: ['#404040', O, G] }) + box('Common mistakes', 'Saying a Deployment has a BlueGreen strategy · deleting blue right after the patch · “reverting the selector reverts everything”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>No built-in blue-green or canary: <b>labels + Services + two Deployments</b></li>
<li>Blue-green = selector change <b>after</b> green is Ready and tested; <code>patch</code> merges, <code>set selector</code> replaces</li>
<li>A selector change only steers <b>new</b> connections</li>
<li>Replica canary = coarse, approximate ratios; use <b>weights</b> for fine control</li>
<li>Too few samples: a gate passes bad releases <b>and</b> aborts good ones</li>
<li>Workers, cron and the database do not follow the selector</li>
</ul>
${box('Next', '<b>2.4 — Jobs and CronJobs</b>: work that must finish and stop — migrations and nightly tasks.', 'lam')}` },
]);
