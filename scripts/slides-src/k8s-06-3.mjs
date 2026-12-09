/**
 * k8s-06-3 — Kubernetes · Chapter 6 · Lesson 6.3 "Horizontal Pod Autoscaler" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s06-health-resources-and-scaling.mjs › k8s-6-3-hpa.
 * Lệnh + YAML = chép NGUYÊN từ bài (YAML trích đoạn, ghi "excerpt"; dòng lệnh dài ngắt bằng "\"). Output 00/01/02/03/04/05 in
 * TIẾNG VIỆT ⇒ slide vẽ lại bằng bảng/hình tiếng Anh (số giữ nguyên, nhãn dịch), ghi "Vietnamese output translated"; 01–04 là
 * MÔ PHỎNG (bài ghi rõ), 05 là đo thật một lần trên máy soạn bài. Đồ thị dòng thời gian (slide 10) vẽ từ bảng 04 + câu "one Pod
 * fewer every 60 seconds … 3 Pods at second 960" của bài. Lệnh trên cụm kind bài ghi "not run" ⇒ nhãn "reference", không output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, flow, steps, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-06-3', code: 'K8S 6.3', title: 'Horizontal Pod Autoscaler', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const SV = (W, H) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;

/* Ba cách thêm sức chứa: thêm Pod (HPA) · Pod to hơn (VPA) · thêm máy (node autoscaling). */
const threeWays = () => {
  const W = 1110, H = 150;
  let s = SV(W, H);
  const panel = (x, m, title, sub) => `<rect x="${x}" y="4" width="350" height="140" rx="14" fill="${m}0f" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 175}" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${title}</text>` +
    `<text x="${x + 175}" y="132" text-anchor="middle" font-size="15" fill="#555">${sub}</text>`;
  s += panel(0, G, 'HPA · more Pods', 'more kitchen teams');
  [0, 1, 2, 3].forEach((k) => { s += ic('pod', { x: 70 + k * 56, y: 52, s: 48, m: G, sw: 1.6 }); });
  s += panel(380, O, 'VPA · bigger Pod', 'a bigger stove, same team');
  s += ic('pod', { x: 518, y: 40, s: 74, m: O, sw: 1.3 });
  s += panel(760, B, 'Node autoscaling · more machines', 'renting more floor space');
  [0, 1, 2].forEach((k) => { s += ic('server', { x: 832 + k * 70, y: 52, s: 50, m: B, sw: 1.5 }); });
  return s + '</svg>';
};

/* "60%" là 60% của REQUEST: 3 Pod dùng 150m, chỉ đổi request. */
const requestBars = () => {
  const W = 1110, H = 206, x0 = 190, k = 1.0; // millicpu → px
  let s = SV(W, H);
  const row = (y, rq, util, want, m) => {
    let t = `<text x="${x0 - 14}" y="${y + 26}" text-anchor="end" font-size="18" font-weight="800" fill="#333">request ${rq}m</text>`;
    t += `<rect x="${x0}" y="${y + 6}" width="${Math.min(150, rq) * k}" height="30" fill="${m}44" stroke="none"/>`;
    if (150 > rq) t += `<rect x="${x0 + rq * k}" y="${y + 6}" width="${(150 - rq) * k}" height="30" fill="${R}88"/>`;
    t += `<rect x="${x0}" y="${y}" width="${rq * k}" height="42" rx="4" fill="none" stroke="${m}" stroke-width="2.5" stroke-dasharray="7 4"/>`;
    t += `<text x="${x0 + Math.max(rq, 150) * k + 16}" y="${y + 28}" font-size="18" fill="#333">utilization <tspan font-weight="800" fill="${m}">${util}%</tspan> ⇒ wants <tspan font-weight="800">${want} Pods</tspan></text>`;
    return t;
  };
  s += row(6, 100, 150, 8, R);
  s += row(60, 200, 75, 4, O);
  s += row(114, 500, 30, 2, G);
  s += `<text x="${x0 - 14}" y="${194}" text-anchor="end" font-size="18" font-weight="800" fill="#333">no request</text>`;
  s += `<text x="${x0}" y="194" font-size="18" fill="${R}" font-weight="700">utilization undefined ⇒ the HPA does nothing · TARGETS shows &lt;unknown&gt;</text>`;
  s += `<text x="${x0 + 520}" y="58" font-size="14" fill="#666">filled = 150m really used · dashed = the request</text>`;
  return s + '</svg>';
};

/* Dung sai 0,1: tỉ lệ trong [0,9 ; 1,1] ⇒ không làm gì. */
const tolerance = () => {
  const W = 430, H = 112, x0 = 20;
  const X = (r) => x0 + (r - 0.84) * (W - 40) / 0.34;
  let s = SV(W, H);
  s += `<rect x="${X(0.9)}" y="28" width="${X(1.1) - X(0.9)}" height="44" fill="${G}22" stroke="${G}" stroke-dasharray="5 4"/>`;
  s += `<text x="${X(1.0)}" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">nothing moves</text>`;
  s += `<line x1="${X(0.84)}" y1="50" x2="${X(1.18)}" y2="50" stroke="#999" stroke-width="2.5"/>`;
  [[0.92, G], [1.05, G], [1.12, R]].forEach(([r, m]) => {
    s += `<circle cx="${X(r)}" cy="50" r="8" fill="${m}"/><text x="${X(r)}" y="92" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${r.toFixed(2)}</text>`;
  });
  s += `<text x="${X(0.9)}" y="108" text-anchor="middle" font-size="13" fill="#666">0.9</text><text x="${X(1.1)}" y="108" text-anchor="middle" font-size="13" fill="#666">1.1</text>`;
  s += `<text x="${X(1.12) + 14}" y="44" font-size="13" fill="${R}">+1 Pod</text>`;
  return s + '</svg>';
};

/* Dòng thời gian 04-timeline (load.yaml): số Pod đặt ra theo thời gian. */
const timelineChart = () => {
  const W = 1110, H = 262, x0 = 70, x1 = 1090, y0 = 222, py = 13.5; // 0..960 s ; Pods 0..13
  const X = (t) => x0 + (t / 960) * (x1 - x0), Y = (p) => y0 - p * py;
  let s = SV(W, H);
  s += `<rect x="${X(60)}" y="${Y(13) - 8}" width="${X(300) - X(60)}" height="${y0 - Y(13) + 8}" fill="${O}16"/>`;
  s += `<text x="${(X(60) + X(300)) / 2}" y="${Y(13) - 14}" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">load 1500m (60–300 s) · else 100m</text>`;
  s += `<line x1="${x0}" y1="${Y(10)}" x2="${x1}" y2="${Y(10)}" stroke="${R}" stroke-width="1.5" stroke-dasharray="6 5"/><text x="${x1}" y="${Y(10) - 6}" text-anchor="end" font-size="14" fill="${R}">maxReplicas 10</text>`;
  s += `<line x1="${X(60)}" y1="${Y(13)}" x2="${X(585)}" y2="${Y(13)}" stroke="${B}" stroke-width="2.5" stroke-dasharray="3 4"/>`;
  s += `<text x="${X(310)}" y="${Y(13) + 16}" font-size="14" fill="${B}">formula wants 13 · the 300 s window still remembers it until 585 s</text>`;
  const pts = [[0, 2], [60, 6], [75, 10], [585, 9], [645, 8], [705, 7], [765, 6], [825, 5], [885, 4], [945, 3], [960, 3]];
  let d = `M${X(0)},${Y(2)}`;
  for (let i = 1; i < pts.length; i++) d += ` L${X(pts[i][0])},${Y(pts[i - 1][1])} L${X(pts[i][0])},${Y(pts[i][1])}`;
  s += `<path d="${d}" fill="none" stroke="${G}" stroke-width="4"/>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  [0, 60, 105, 300, 585, 960].forEach((t) => { s += `<text x="${X(t)}" y="${y0 + 20}" text-anchor="middle" font-size="14" fill="#666">${t}s</text>`; });
  [2, 6, 10].forEach((p) => { s += `<text x="${x0 - 10}" y="${Y(p) + 5}" text-anchor="end" font-size="14" fill="#666">${p}</text>`; });
  s += `<text x="${X(62)}" y="${Y(6) + 18}" font-size="14" font-weight="700" fill="${G}">60 s: 6 (+4 max)</text>`;
  s += `<text x="${X(110)}" y="${Y(10) + 20}" font-size="14" font-weight="700" fill="${G}">75 s: 10 — ceiling · at 105 s all ready, still 75%</text>`;
  s += `<text x="${X(600)}" y="${Y(3) + 4}" font-size="14" font-weight="700" fill="${G}">−1 Pod / 60 s ⇒ 3 at 960 s</text>`;
  s += `<text x="${x0}" y="${H - 2}" font-size="14" fill="#555">green = replicas set by the HPA · Pods</text>`;
  return s + '</svg>';
};

/* Bài toán kết nối PostgreSQL. */
const connections = () => {
  const W = 460, H = 214, x0 = 10, k = 3.1; // connections → px
  let s = SV(W, H);
  const bar = (y, n, lab, m) => `<rect x="${x0}" y="${y}" width="${n * k}" height="34" rx="5" fill="${m}33" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x0 + 10}" y="${y + 23}" font-size="16" font-weight="700" fill="${m}">${lab}</text>`;
  s += bar(10, 100, '10 Pods × 10 = 100', O);
  s += bar(60, 130, '13 Pods (maxSurge 25%) = 130', R);
  s += `<line x1="${x0 + 97 * k}" y1="2" x2="${x0 + 97 * k}" y2="104" stroke="${G}" stroke-width="3"/>`;
  s += `<text x="${x0 + 97 * k}" y="124" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">97 usable</text>`;
  s += `<text x="0" y="158" font-size="16" fill="#333">max_connections 100 − 3 for superusers</text>`;
  s += `<text x="0" y="184" font-size="16" fill="#333">The HPA works “correctly” — the system still fails.</text>`;
  s += `<text x="0" y="208" font-size="16" font-weight="700" fill="${R}">Compute maxReplicas × pool first.</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — Health, resources, scaling', bai: '6.3' }, [
  { cover: true, t: 'Horizontal Pod<br>Autoscaler', sub: 'The HPA cannot foresee a rush: it measures,<br>takes a ratio, and then adds Pods.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Install <b>metrics-server</b> and write a CPU-based <b>HPA</b></li>
<li>Work out <b>by hand</b> how many Pods it will choose — and why “60%” means 60% of the <b>request</b></li>
<li>Tune <b>behavior</b>: grow fast, shrink slowly, no flapping</li>
<li>Load-test it, and find out why an HPA is <b>not moving</b></li>
<li>Recognise when <b>more Pods do not help</b>: database, I/O waits, full cluster</li>
</ul>
${box('Key idea', 'The HPA <b>reacts</b>; it does not predict. Between “customers rush in” and “a new Pod serves them” sits a whole chain of steps.', 'lam')}` },

  { t: 'Calling in temporary staff when it gets busy', body: `
<p style="margin:0">A restaurant chain’s rule: “each kitchen team should be busy at about <b>60%</b> of what it signed up for; at least <b>2</b> teams, at most <b>10</b>”. Too busy ⇒ call another team. Quiet for a while ⇒ send some home — <b>not in a hurry</b>, customers may come right back.</p>
${threeWays()}
${cmp(['Way to add capacity', 'What it does', 'Who does it'], [
    ['Horizontal — <b>HPA</b>', 'Adds or removes identical Pods', 'Built in: Deployment, StatefulSet — not a DaemonSet'],
    ['Vertical — VPA or by hand', 'Changes a Pod’s requests/limits', 'VPA is an add-on, not built into the cluster'],
    ['More machines', 'Adds nodes to the cluster', 'Node autoscaling — the HPA does <b>not</b> create machines'],
  ], { fs: 19, kw: 250, hm: ['#404040', B, G] })}` },

  { t: 'Measure – compute – change, and metrics-server', body: `
${flow([
    { t: '1 · kubelet', s: 'measures on the node', mau: N },
    { t: '2 · metrics-server', s: 'serves metrics.k8s.io', mau: O },
    { t: '3 · HPA controller', s: 'computes every 15 s', mau: B },
    { t: '4 · API server', s: 'writes new replicas', mau: B },
    { t: '5 · new Pods', s: 'placed, Ready, traffic', mau: G },
  ], { h: 116, fs: 18 })}
${sh(`$ kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
$ kubectl patch deployment metrics-server -n kube-system --type=json \\
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
$ kubectl rollout status deployment/metrics-server -n kube-system
$ kubectl top nodes`, { title: 'reference — on kind (not run in the lesson); then one line per node with CPU and memory', sm: true })}
${two(box('--kubelet-insecure-tls', 'Turns off verification of the kubelet’s certificate. kind needs it (not signed by the cluster CA). <b>Testing only</b> — never copy it to production.', 'do2'),
    box('Without it the HPA is blind', 'No <code>kubectl top</code>, nothing to compute. It keeps only the <b>latest</b> numbers — not a monitoring system; history = Prometheus (9.2). Busy hour known? Raise minReplicas beforehand.', 'lam'))}` },

  { t: 'The manifests: the HPA owns the number', body: two(
    yml(`spec:
  selector:
    matchLabels: { app: labflow-api }
  template:
    spec:
      containers:
        - name: api
          image: node:22-alpine
          resources:
            requests: { cpu: 200m, memory: 128Mi }
            limits: { memory: 256Mi }`, { hl: [10], sm: true }) + `<p class="cap" style="margin:0">labflow-api.yaml, excerpt. App <code>/report</code> burns CPU (rounds of SHA-256) — code via a ConfigMap, no image build.</p>`,
    yml(`spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60`, { hl: [6, 7, 14], sm: true }) + `<p class="cap" style="margin:0">k8s/hpa.yaml — <code>autoscaling/v2</code> HorizontalPodAutoscaler, namespace bai-6-3 (behavior: slide 9).</p>`) +
    two(box('No replicas in the Deployment', '<code>00-manifest.mjs</code> (real run, translated): <code>spec.replicas</code> in Deployment — <b>not declared (left to the HPA)</b>.', 'xanh'),
      box('Shortcut — keep the manifest in Git instead', '<code>kubectl autoscale deployment labflow-api -n bai-6-3 --min=2 --max=10 --cpu=60%</code> (1.34; older: <code>--cpu-percent=60</code>).', 'lam')) },

  { t: '“60%” means 60% of the request', body: `
${requestBars()}
<p class="cap" style="margin:-6px 0 0"><code>node chay/k8s-6-3-hpa/02-request.mjs</code> — simulation of the Horizontal Pod Autoscaling rules; 3 Pods, each <b>really</b> using 150m; target 60%. Vietnamese output translated.</p>
${two(box('Not the limit, not the node', 'The HPA divides CPU in use by the CPU <b>request</b>. Too low ⇒ 150m already reads 150%; too high ⇒ Pods look idle. <b>Measure and set requests (6.2) before enabling the HPA.</b> Above 100% is normal when a Pod borrows spare CPU.', 'lam'),
    box('Trap: one container without a CPU request', 'The Pod’s utilization is <b>undefined</b> ⇒ no action for that metric. Often a forgotten <b>sidecar</b>. Set a request on every container, or use the <code>ContainerResource</code> metric type.', 'do2'))}` },

  { t: 'A formula you can work out by hand', body: two(
    `<div style="background:#1e1e1e;color:#fff;border-radius:10px;padding:12px 16px;font-family:Menlo,monospace;font-size:18px;line-height:1.5">desired = ceil(current Pods<br>&nbsp;&nbsp;× current value / target)<br><span style="color:#9cdcfe;font-size:16px">ceil = round UP<br>3 Pods, 90%, target 60%:<br>ceil(3 × 1.5) = ceil(4.5) = <b style="color:#ffd54f">5 Pods</b></span></div>` +
    `<p style="margin:0;font-size:21px"><b>Tolerance 0.1</b>: a ratio within 0.1 of 1 changes nothing.</p>` + tolerance() +
    `<p class="cap" style="margin:0">Per-HPA <code>behavior.scaleUp/scaleDown.tolerance</code>: alpha in 1.33 (gate HPAConfigurableTolerance), stable since 1.37.</p>`,
    cmp(['Pods now', 'CPU now', 'ratio', 'result'], [
      ['3', '90%', '1.50', '<b>5 Pods</b>'],
      ['3', '63%', '1.05', '3 — <span class="xanh">within tolerance, keep</span>'],
      ['3', '67%', '1.12', '<b>4 Pods</b>'],
      ['3', '55%', '0.92', '3 — <span class="xanh">within tolerance, keep</span>'],
      ['4', '30%', '0.50', '<b>2 Pods</b>'],
      ['3', '10%', '0.17', '2 — formula gives 1, <span class="do">clamped to 2..10</span>'],
      ['6', '200%', '3.33', '10 — formula gives 20, <span class="do">clamped to 2..10</span>'],
    ], { fs: 18, kw: 90, hm: ['#404040', B, O, G] }) + `<p class="cap" style="margin:0"><code>node chay/k8s-6-3-hpa/01-formula.mjs</code> — simulation, target 60%, min 2, max 10; Vietnamese output translated. Try your own: <code>01-formula.mjs 5 80</code>.</p>`, 'r46') },

  { t: 'With missing data, the HPA guesses cautiously', body: `
${cmp(['Situation', 'The HPA assumes', 'Why'], [
    ['Wants to scale <b>up</b>; some Pods unready or unmeasured', 'Those Pods use <b>0%</b>', 'Avoid overshooting upward'],
    ['Wants to scale <b>down</b>; some Pods unmeasured', 'That Pod uses <b>100% of the target</b>', 'Avoid overshooting downward'],
    ['Recomputing reverses direction or lands in tolerance', '<b>Do nothing</b>', 'Wait for clearer data'],
  ], { fs: 18, kw: 430, hm: ['#404040', O, G] })}
${two(cmp(['03-conservative.mjs', 'measured', 'careless', 'HPA'], [
    ['A · 2 ready at 180m, 2 new not ready', '90%', '6 Pods', '<b>4 Pods</b>'],
    ['B · 3 at 60m, 1 unmeasured (going down)', '30%', '2 Pods', '<b>3 Pods</b>'],
    ['C · 2 at 140m, 2 not ready', '70%', '5 Pods', '<b>4 Pods</b>'],
  ], { fs: 17, kw: 300, hm: ['#404040', B, R, G] }) + `<p class="cap" style="margin:0">Simulation, request 200m, target 60% — translated. Startup CPU spikes: <code>--horizontal-pod-autoscaler-initial-readiness-delay</code> (30 s) and <code>…-cpu-initialization-period</code> (5 min) — not simulated.</p>`,
    steps(['<b>Pass 1</b>, ready Pods only: (180 + 180) / (2 × 200) = <b>90%</b> ⇒ wants UP', '<b>Pass 2</b>, new Pods as 0: 360 / (4 × 200) = <b>45%</b> ⇒ now DOWN', 'Direction flipped ⇒ <b>stay at 4</b>. Careless: ceil(4 × 90/60) = 6']), 'r64')}` },

  { t: 'behavior: grow fast, shrink slowly', body: two(
    yml(`behavior:
  scaleUp:
    stabilizationWindowSeconds: 0
    selectPolicy: Max
    policies:
      - { type: Percent, value: 100, periodSeconds: 15 }
      - { type: Pods, value: 4, periodSeconds: 15 }
  scaleDown:
    stabilizationWindowSeconds: 300
    policies:
      - { type: Pods, value: 1, periodSeconds: 60 }`, { hl: [9, 11], sm: true }) +
    `<p class="cap" style="margin:0">k8s/hpa.yaml — scale-up = the defaults; scale-down slowed to 1 Pod per 60 s.</p>` +
    cmp(['load-wave: 700m ↔ 200m', 'window 0 s', 'window 300 s'], [
      ['Pod-count changes', '<b class="do">11</b>', '<b class="xanh">1</b>'], ['Pods created', '9', '4'], ['Pods removed', '5', '0'],
    ], { fs: 17, kw: 270, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">04-timeline.mjs, simulation, translated; both end at 6 Pods. Zero window ⇒ <b>flapping</b>.</p>`,
    steps(['<b>Formula</b> — desired count now', '<b>Window</b> — shrinking: the <b>highest</b> count of the last 300 s', '<b>Rate policies</b> — max Pods / % per period', '<b>Floor, ceiling</b> — clamp to min..max']) +
    box('Defaults without behavior', 'Up: no wait, +100% or +4 Pods per 15 s (the larger). Down: 300 s window, then up to 100% per 15 s. A long window = idle Pods paid a bit longer.', 'lam'), 'r64') },

  { t: 'The whole timeline: a rush, then quiet', body: `
${timelineChart()}
${two(box('Read it', '60 s: the formula wants 13, the policy allows 6. 75 s: new Pods not ready, still not enough ⇒ 10. 105 s: all 10 up, <b>still 75%</b> — revisit the ceiling or optimise the app. 300–585 s: load gone, <b>nothing removed</b>.', 'lam'),
    box('Simulation limits', 'Load spread evenly, new Pod ready after 30 s, ≤ 1 core per Node Pod. Ignores metric delay, startup settings, full nodes, connection spreading. Total: 9 changes, +8, −7, final 3.', ''))}
<p class="cap" style="margin:0"><code>node chay/k8s-6-3-hpa/04-timeline.mjs</code> — simulation on k8s/load.yaml (100m → 1500m at 60 s → 100m at 300 s); chart drawn from its table, Vietnamese translated.</p>` },

  { t: 'Load testing: one Pod first, then the cluster', body: `
${flow([
    { t: '1 · Measure one', s: 'CPU per request', mau: B },
    { t: '2 · Estimate', s: 'Pods for the load; min/max', mau: O },
    { t: '3 · Load a test cluster', s: 'does the HPA follow?', mau: N },
    { t: '4 · Stop and wait', s: 'does it shrink smoothly?', mau: G },
  ], { h: 110, fs: 19 })}
${two(cmp(['Concurrent callers', 'requests/s', 'p95', 'CPU per request'], [
    ['1', '126', '10 ms', '6.0 ms'], ['4', '168', '33 ms', '5.8 ms'], ['16', '<b>168</b>', '<b class="do">182 ms</b>', '5.9 ms'],
  ], { fs: 20, kw: 200, hm: ['#404040', B, R, G] }) + `<p class="cap" style="margin:0"><code>node chay/k8s-6-3-hpa/05-load-test.mjs</code> — real server on port 19940, 200 requests per level, one run on the authoring machine (macOS arm64, Node 26.8.1). Translated.</p>`,
    box('Saturated', 'From 4 to 16 callers throughput stays at 168 while p95 grows 33 → 182 ms: more callers only <b>lengthen the queue</b>.', 'do2') +
    box('Estimate (assume 100 req/s)', '100 × ~5.9 ms ≈ <b>586m</b> CPU. Each Pod aims at 60% × 200m = <b>120m</b> ⇒ about <b>5 Pods</b>. Assumes a node vCPU = a core of this machine (usually untrue).', 'xanh'), 'r64')}` },

  { t: 'Load testing on your kind cluster', body: two(
    sh(`$ kubectl apply -f chay/k8s-6-3-hpa/k8s/00-namespace.yaml
$ kubectl create configmap labflow-api-code -n bai-6-3 \\
    --from-file=chay/k8s-6-3-hpa/app/server.mjs
$ kubectl apply -f chay/k8s-6-3-hpa/k8s/labflow-api.yaml
$ kubectl apply -f chay/k8s-6-3-hpa/k8s/hpa.yaml
$ kubectl get hpa labflow-api -n bai-6-3 --watch`, { title: 'window 1 · deploy — reference', sm: true }) +
    box('You should see (not run — no cluster)', 'TARGETS <code>&lt;unknown&gt;</code> at first, then a % against 60%. No replicas declared ⇒ starts with 1 Pod, the HPA lifts it to <b>2</b>. Under load: REPLICAS rises; after stopping, it waits out <b>300 s</b>, then −1 at a time.', 'lam'),
    sh(`# A — start the load
$ kubectl apply -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml
# B — once REPLICAS rises (safe to repeat)
$ kubectl top pods -n bai-6-3
$ kubectl get pods -n bai-6-3 -o wide
$ kubectl describe hpa labflow-api -n bai-6-3
# C — only after observing
$ kubectl delete -f chay/k8s-6-3-hpa/k8s/tao-tai.yaml`, { title: 'window 2 · one block at a time — reference', sm: true }) +
    box('Long-lived connections leave new Pods idle', 'A Service balances <b>connections</b>, not requests. Keep-alive / gRPC clients keep hitting the old Pod. Symptom: Pods added, old ones stay hot — check <code>kubectl top pods</code>.', 'do2')) },

  { t: 'The HPA is not moving: where to look', body: two(
    steps(['<b>TARGETS unknown?</b> metrics-server not running, a missing CPU request, or Pods not ready', '<b>Numbers but no growth?</b> Inside the 10% tolerance, or already at maxReplicas', '<b>REPLICAS up, Pods Pending?</b> No room by requests (6.2) — the HPA adds no nodes', '<b>Enough Pods, still slow?</b> Bottleneck elsewhere: database, external API, connections on one Pod']) +
    `<p class="cap" style="margin:0">replicas: 0 with minReplicas &gt; 0 ⇒ the HPA stops adjusting (maintenance). minReplicas: 0 needs an object/external metric + gate HPAScaleToZero (beta, on by default since 1.37).</p>`,
    sh(`$ kubectl describe hpa labflow-api -n bai-6-3
$ kubectl get apiservice v1beta1.metrics.k8s.io
$ kubectl get --raw \\
    /apis/metrics.k8s.io/v1beta1/namespaces/bai-6-3/pods
$ kubectl logs -n kube-system deployment/metrics-server`, { title: 'reference — needs a cluster', sm: true }) +
    cmp(['Condition', 'The question it answers'], [
      ['AbleToScale', 'Can it read and update the scale? Anything holding it back?'],
      ['ScalingActive', 'Can it compute? False ⇒ usually metrics cannot be fetched'],
      ['ScalingLimited', 'Cut by floor or ceiling? True for long ⇒ revisit min/max'],
    ], { fs: 18, kw: 160, hm: ['#404040', B] }), 'r46') },

  { t: 'The HPA and Git fighting over one number', body: `
${timeline([
    ['peak hour', 'HPA: 10 Pods', 'load is real'], ['hotfix', 'kubectl apply', 'Git says replicas: 2'], ['seconds later', '2 Pods', 'mid-rush'],
    ['next HPA loop', 'up again', 'new Pods start from 0'], ['every apply', 'tug of war', 'until you fix Git'],
  ], { hl: [0, 3], h: 215 })}
${vsd(`<pre class="vs" style="margin:0">spec:
  replicas: 2    # every apply resets it</pre>`, `<pre class="vs" style="margin:0">spec:
  # no replicas — the HPA owns it</pre>`, '✗ Deployment in Git', '✓ Once an HPA exists')}
${box('First time on a running Deployment', 'A removed field may fall back to the default of <b>1</b>. Run <code>kubectl apply edit-last-applied deployment/labflow-api -n bai-6-3</code>, delete <code>spec.replicas</code> there, save — only then remove the line in Git. Server-side apply: follow the field-ownership steps. Same for GitOps (7.2).', 'do2')}` },

  { t: 'When more Pods do not help', body: cmp(['Bottleneck', 'Why a CPU-based HPA does not help', 'Direction'], [
    ['External API wait (LLM)', 'I/O waiting = low CPU ⇒ the HPA thinks it is idle', 'Queue, concurrency limits, custom metrics'],
    ['Slow PostgreSQL', 'More Pods = more queries piling in', 'Indexes, cache, a pooler (PgBouncer)'],
    ['Jobs piling up', 'CPU says nothing about queue length', 'Scale on queue length (KEDA)'],
    ['The cluster is full', 'New Pods stay Pending', 'Add nodes / node autoscaling'],
  ], { fs: 19, kw: 230, hm: ['#404040', R, G] }) + two(connections(),
    box('Memory-based scaling often disappoints', 'More Pods do not make old ones give memory back; Node and the JVM hold what they allocated. Several metrics ⇒ the <b>largest</b> count wins.', '') +
    box('Two autoscalers, one number', 'Do not let a VPA rewrite the CPU request of a Deployment that scales on CPU: the two controllers skew each other.', 'do2'), 'r46') },

  { t: 'A real incident: more nodes, but no IP addresses', body: `
${icards([
    ['clock', 'Symptom', 'A deploy hangs for about an <b>hour</b> (normally minutes). Half the new Pods run, the rest stay <b>Pending</b> with FailedScheduling.', R],
    ['search', 'Clue', 'The autoscaler cannot add nodes: a <b>ScaleUpFailed</b> event — the subnet’s IP range is used up (<code>IP space … is exhausted</code>).', O],
    ['net', 'Cause', 'A /16 Pod range = 65,536 addresses. At max 110 Pods/node GKE pre-allocates <b>256 IPs per node</b>: 65,536 / 256 = <b>256 nodes</b>, full.', B],
    ['check', 'Fix', 'Lower max Pods per node on pools that do not need many ⇒ total IP use down ~<b>30%</b>; larger machines in some pools.', G],
  ], 2)}
${box('Lessons for the HPA (ours, not the post’s)', 'Before raising maxReplicas, check how many nodes the cluster can <b>really</b> add — quota, IP range, pool ceiling. Alert on long Pending and ScaleUpFailed. Rehearse scaling to the ceiling. REPLICAS can rise exactly per formula while new Pods sit Pending: <b>watch ready Pods</b>.', 'lam')}
<p class="cap" style="margin:0">Source: “When GKE ran out of IP addresses” (3 Feb 2020), Dmitri Lerko’s blog; k8s.af attributes it to loveholidays. A node-autoscaling incident — the post does not mention the HPA.</p>` },

  { t: 'Denial of wallet, one VPS, and companies', body: two(
    box('Attacker: make you spend your own money', 'Hammer an expensive route like <code>/report</code>: the HPA obediently adds Pods. Nodes autoscale too ⇒ the bill grows with the attacker. Not ⇒ the ceiling is used up, real users wait.', 'do2'),
    box('cuongthai.com: one 6 GB VPS', 'Another copy on the same machine creates <b>no</b> extra CPU or RAM. Long AI jobs mostly <b>wait</b> (Cloudflare cuts ~100–125 s) ⇒ stream or run in the background. SWP391: demo the HPA on kind.', 'lam')) +
    icards([
      ['money', 'maxReplicas from the budget', 'and the database’s capacity — not “generously”.', R],
      ['shield', 'Rate limit + authenticate', 'before heavy routes; filter at Cloudflare or the Ingress.', G],
      ['lock', 'RBAC on the HPA (8.1)', 'Raising the ceiling or lowering the floor: dangerous rights.', B],
      ['git', 'Companies: HPA in Git', 'Next to the Deployment; min/max differ through overlays.', B],
      ['check', 'Floor ≥ 2 + PDB (6.4)', 'Spread across nodes; raise minReplicas before known events.', G],
      ['book', 'Runbook “at ceiling”', 'ScalingLimited → real load? → node room? → DB? → then raise.', N],
    ], 3) },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'What does an HPA do, what does it need?', 'Changes the Pod count from metrics; for CPU: metrics-server + CPU requests on containers — the % is of the request, not the limit.'],
    ['Intern', '4 Pods, CPU 90%, target 60%?', 'ceil(4 × 90/60) = <b>6</b>, then min/max and rate policies. 63% changes nothing: the 0.1 tolerance. Never round down.'],
    ['1–2 yrs', 'TARGETS shows <code>&lt;unknown&gt;</code>?', 'describe hpa (Conditions/Events), metrics APIService, metrics-server logs, every container’s request, Pods Ready.'],
    ['3+ yrs', 'HPA on, peak hour still takes you down?', 'Reaction delay, ceiling, full nodes, DB bottleneck, I/O-bound work, long-lived connections — more Pods can make it worse.'],
  ], { kw: 110, fs: 23, hm: ['#404040', O, G] }) + box('Common mistakes', '“Percent of the limit” · rounding down · rebuilding the cluster for <code>&lt;unknown&gt;</code> · “just raise maxReplicas”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>The HPA changes the <b>number of Pods</b>, adds no machines; for CPU it needs metrics-server + CPU requests</li>
<li><b>ceil(current × value / target)</b>, ignored within 0.1, clamped to min/max</li>
<li>Unready or unmeasured Pods are treated <b>cautiously</b></li>
<li>Grows fast, shrinks after a <b>300 s</b> window; <b>behavior</b> tunes both</li>
<li>Once you use an HPA, <b>remove spec.replicas</b> from the manifest</li>
<li>Size the ceiling against the <b>database</b> too — if the bottleneck is not CPU, a CPU HPA will not save you</li>
</ul>
${box('Next', '<b>6.4 — Disruption budgets and graceful shutdown</b>: remove Pods without dropping requests, and drain a node while the service keeps enough replicas.', 'lam')}` },
]);
