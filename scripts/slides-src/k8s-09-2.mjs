/**
 * k8s-09-2 — Kubernetes · Chapter 9 · Lesson 9.2 "Logs and metrics: Prometheus and Grafana" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s09-observability-and-debugging.mjs › k8s-9-2-log-metrics.
 * Output 02-app (GET /metrics + dòng log JSON, chạy thật macOS arm64 / Node 26.8.1) chép nguyên các dòng tiếng Anh; dòng tiêu đề
 * tiếng Việt của chương trình bỏ, ghi lại thành nhãn cửa sổ. 01-sinh (tên tệp/đối tượng, kubectl client thật) chép nguyên; tiêu đề
 * 4 ô dashboard tiếng Việt ⇒ dịch. 03 (bốn mắt xích), 04 (rate), 05 (pending/firing), 06 (dung lượng) là MÔ PHỎNG/ƯỚC LƯỢNG in
 * TIẾNG VIỆT ⇒ vẽ lại thành bảng/hình tiếng Anh đúng số, ghi "Vietnamese output translated". Lệnh helm/kubectl trên cụm kind
 * bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, sh, yml, sql, two, box, c, ic, icards, cmp, hub, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-09-2', code: 'K8S 9.2', title: 'Logs and metrics: Prometheus and Grafana', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', Y = '#d4a017';
const TR = 'Vietnamese output translated';
const REF = 'reference — kind cluster (not run in the lesson)';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const tl = (x, y, lines, { fs = 16, fw = 400, fill = '#333', anc = 'middle', lh = 1.22, mono = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${fs}" font-weight="${fw}" fill="${fill}"${mono ? ' font-family="Menlo,monospace"' : ''}>` +
  lines.map((l, k) => `<tspan x="${x}" dy="${k ? fs * lh : 0}">${l}</tspan>`).join('') + '</text>';
const bx = (x, y, w, h, m, t, s2, { i, fs = 18, fill } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${fill || m + '12'}" stroke="${m}" stroke-width="2.2"/>` +
  (i ? ic(i, { x: x + 10, y: y + h / 2 - 13, s: 26, m }) : '') +
  tl(x + (i ? 42 : 0) + (w - (i ? 42 : 0)) / 2, y + (s2 ? h / 2 - 4 : h / 2 + 6), [t], { fs, fw: 800, fill: m }) +
  (s2 ? tl(x + (i ? 42 : 0) + (w - (i ? 42 : 0)) / 2, y + h / 2 + 17, Array.isArray(s2) ? s2 : [s2], { fs: 14, fill: '#555' }) : '');

/* Đường đi của một dòng log trong cụm. */
const logPath = () => {
  const W = 1110, H = 196;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('l92')}</defs>`;
  s += bx(0, 62, 200, 72, B, '1 · app → stdout', 'console.log writes here', { i: 'box', fs: 17 });
  s += bx(240, 62, 230, 72, O, '2 · runtime → file', 'on the node’s disk', { i: 'file', fs: 17 });
  s += bx(510, 62, 230, 72, N, '3 · kubelet rotates', '10Mi × 5 files, drop oldest', { i: 'sync', fs: 17 });
  s += bx(800, 2, 310, 74, G, '4a · kubectl logs', 'API server → kubelet → LATEST file', { i: 'term', fs: 17 });
  s += bx(800, 120, 310, 74, P, '4b · agent ships them', 'DaemonSet → log store outside', { i: 'db', fs: 17 });
  const A = (d) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#l92)"/>`;
  s += A('M202,98 H236') + A('M472,98 H506') + A('M742,90 C770,80 770,40 796,40') + A('M742,106 C770,116 770,156 796,156');
  return s + '</svg>';
};

/* Prometheus kéo /metrics mỗi chu kỳ. */
const scrape = () => {
  const W = 1110, H = 74;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('p92', B)}${MK('p93', G)}</defs>`;
  s += bx(0, 2, 250, 66, B, 'Prometheus', 'pulls, every interval', { i: 'chart' });
  s += `<path d="M254,24 H594" stroke="${B}" stroke-width="2.6" marker-end="url(#p92)"/><text x="424" y="16" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${B}">GET /metrics  (a “scrape”)</text>`;
  s += `<path d="M596,50 H256" stroke="${G}" stroke-width="2.6" marker-end="url(#p93)"/><text x="424" y="70" text-anchor="middle" font-size="15" fill="${G}">plain text: the CURRENT numbers</text>`;
  s += bx(600, 2, 260, 66, G, 'LabFlow app', 'node:http, no library', { i: 'box' });
  s += tl(1110, 30, ['real project:', 'prom-client (Node.js 15.4)'], { fs: 15, fill: '#666', anc: 'end' });
  return s + '</svg>';
};

/* Bộ kube-prometheus-stack: ai đọc gì. */
const stack = () => {
  const W = 1110, H = 262;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('k92')}</defs>`;
  s += `<rect x="0" y="0" width="236" height="262" rx="14" fill="#f6f6f6" stroke="#999" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  s += `<text x="118" y="24" text-anchor="middle" font-size="15" font-weight="800" fill="#666">files in Git (you write)</text>`;
  s += bx(12, 36, 212, 54, B, 'ServiceMonitor', 'which Services to scrape', { fs: 16 });
  s += bx(12, 104, 212, 54, R, 'PrometheusRule', 'alert expressions', { fs: 16 });
  s += bx(12, 172, 212, 74, P, 'ConfigMap', ['label grafana_dashboard: "1"', 'dashboard JSON'], { fs: 16 });
  s += bx(300, 40, 200, 80, O, 'Operator', 'reads them, configures', { i: 'gear', fs: 17 });
  s += bx(570, 80, 230, 96, B, 'Prometheus', ['scrapes, stores series,', 'runs alert rules'], { i: 'chart', fs: 19 });
  s += bx(870, 10, 240, 72, R, 'Alertmanager', 'group, silence, send', { i: 'bolt', fs: 17 });
  s += bx(870, 182, 240, 72, G, 'Grafana', 'draws dashboards', { i: 'eye', fs: 17 });
  const A = (d, t, x, y) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#k92)"/>` + (t ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${N}">${t}</text>` : '');
  s += A('M226,63 C260,63 270,70 296,74') + A('M226,131 C262,131 272,100 296,96');
  s += A('M502,92 C540,96 540,118 566,122', 'configures', 530, 140);
  s += A('M802,110 C836,90 836,52 866,48', 'alerts', 850, 92);
  s += A('M866,214 C836,214 836,160 804,150', 'PromQL', 822, 210);
  s += A('M226,222 H866', 'sidecar loads the JSON from every namespace', 546, 244);
  return s + '</svg>';
};

/* Chuỗi 4 mắt xích tìm mục tiêu. */
const chain = () => {
  const W = 580, H = 336, bw = 300, x = 0;
  const nodes = [['Prometheus', 'picks up ServiceMonitors', B, 'chart'], ['ServiceMonitor', 'release: mon', O, 'file'], ['namespace bai-9-2', 'namespaceSelector', P, 'folder'],
    ['Service labflow-api', 'labels: app: labflow-api · port http', G, 'net'], ['each Pod', '2 replicas ⇒ 2 targets', N, 'pod']];
  const why = ['1 · label release = mon', '2 · matchNames: [bai-9-2]', '3 · selector ↔ SERVICE labels', '4 · endpoints.port = port NAME'];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('c92')}</defs>`;
  nodes.forEach(([t, sub, m, i], k) => {
    const y = k * 68;
    s += bx(x, y, bw, 52, m, t, sub, { i, fs: 16 });
    if (k < 4) {
      s += `<path d="M${bw / 2},${y + 53} V${y + 66}" stroke="${N}" stroke-width="2.6" marker-end="url(#c92)"/>`;
      s += `<rect x="${bw + 14}" y="${y + 44}" width="${W - bw - 16}" height="30" rx="8" fill="#fff7ef" stroke="${O}" stroke-width="1.6"/>`;
      s += `<text x="${bw + 24}" y="${y + 64}" font-size="15" font-weight="700" fill="${N}">${why[k]}</text>`;
    }
  });
  return s + '</svg>';
};

/* rate() từng chuỗi rồi sum — số đúng của 04-rate.mjs. */
const rateChart = () => {
  const W = 540, H = 330, x0 = 50, y0 = 280, xs = [0, 30, 60, 90, 120, 150], X = (t) => x0 + t * 2.75, Yv = (v) => y0 - v / 19000 * 250;
  const a = [9000, 9300, 9600, 9900, 10200, 10500], b = [8000, 8300, 8600, 150, 450, 750], sm = [17000, 17600, 18200, 10050, 10650, 11250];
  const line = (arr, m, d = '') => `<polyline points="${arr.map((v, i) => `${X(xs[i])},${Yv(v)}`).join(' ')}" fill="none" stroke="${m}" stroke-width="3" ${d}/>` +
    arr.map((v, i) => `<circle cx="${X(xs[i])}" cy="${Yv(v)}" r="4.5" fill="${m}"/>`).join('');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<line x1="${x0}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#999"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="20" stroke="#999"/>`;
  [0, 5000, 10000, 15000].forEach((v) => { s += `<text x="${x0 - 8}" y="${Yv(v) + 5}" text-anchor="end" font-size="13" fill="#777">${v / 1000}k</text><line x1="${x0}" y1="${Yv(v)}" x2="${W - 10}" y2="${Yv(v)}" stroke="#eee"/>`; });
  xs.forEach((t) => { s += `<text x="${X(t)}" y="${y0 + 20}" text-anchor="middle" font-size="13" fill="#777">${t}s</text>`; });
  s += line(sm, R, 'stroke-dasharray="7 5"') + line(a, B) + line(b, O);
  s += `<text x="${X(150) + 8}" y="${Yv(10500) + 5}" font-size="15" font-weight="800" fill="${B}">pod-a</text>`;
  s += `<text x="${X(150) + 8}" y="${Yv(750) + 5}" font-size="15" font-weight="800" fill="${O}">pod-b</text>`;
  s += `<text x="${X(150) + 8}" y="${Yv(11250) - 12}" font-size="15" font-weight="800" fill="${R}">sum</text>`;
  s += `<text x="${X(90) + 8}" y="${Yv(2700)}" font-size="14" font-weight="700" fill="${O}">pod-b restarts ⇒ ~0</text>`;
  s += `<text x="${W / 2 + 20}" y="${H - 4}" text-anchor="middle" font-size="13" fill="#777">counter value per scrape (every 30 s)</text>`;
  return s + '</svg>';
};

/* Bảng điều khiển 4 ô (tiêu đề dịch từ labflow-dashboard.json). */
const board = () => {
  const W = 540, H = 330, pw = 262, ph = 156;
  const P4 = [['1. Requests / second by route', B, 'M14,110 L60,90 L110,96 L160,70 L210,80 L248,60'],
    ['2. 5xx error ratio', R, 'M14,118 L80,118 L110,70 L140,118 L248,118'],
    ['3. p95 latency', O, 'M14,100 L60,96 L110,104 L160,60 L210,66 L248,92'],
    ['4. Memory vs limit', P, 'M14,120 L80,108 L140,96 L200,84 L248,72']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#181b1f"/>`;
  P4.forEach(([t, m, d], k) => {
    const x = 8 + (k % 2) * (pw + 0), y = 8 + Math.floor(k / 2) * (ph + 4);
    s += `<rect x="${x}" y="${y}" width="${pw - 6}" height="${ph}" rx="6" fill="#22252b" stroke="#3a3f47"/>`;
    s += `<text x="${x + 10}" y="${y + 22}" font-size="14.5" font-weight="700" fill="#e6e6e6">${t}</text>`;
    s += `<g transform="translate(${x},${y})"><path d="${d}" fill="none" stroke="${m === B ? '#73bf69' : m === R ? '#f2495c' : m === O ? '#ff9830' : '#b877d9'}" stroke-width="2.6"/></g>`;
    if (k === 3) s += `<line x1="${x + 10}" y1="${y + 52}" x2="${x + pw - 16}" y2="${y + 52}" stroke="#f2495c" stroke-dasharray="5 4"/><text x="${x + pw - 18}" y="${y + 46}" text-anchor="end" font-size="12" fill="#f2495c">limit</text>`;
  });
  return s + '</svg>';
};

/* p95 từ bucket — ví dụ số giả định của bài. */
const p95 = () => {
  const W = 540, H = 300, x0 = 66, y0 = 250, bw = 92, gap = 30, Yv = (v) => y0 - v * 2.1;
  const bk = [['0.005', 60], ['0.05', 90], ['0.5', 99], ['+Inf', 100]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<line x1="${x0 - 10}" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#999"/>`;
  bk.forEach(([le, v], i) => {
    const x = x0 + i * (bw + gap), hl = i === 2;
    s += `<rect x="${x}" y="${Yv(v)}" width="${bw}" height="${y0 - Yv(v)}" rx="5" fill="${hl ? O + '55' : B + '33'}" stroke="${hl ? O : B}" stroke-width="2"/>`;
    s += `<text x="${x + bw / 2}" y="${Yv(v) + 24}" text-anchor="middle" font-size="18" font-weight="800" fill="${hl ? N : B}">${v}</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 22}" text-anchor="middle" font-family="Menlo,monospace" font-size="15" fill="#444">le=${le}</text>`;
  });
  s += `<line x1="${x0 - 10}" y1="${Yv(95)}" x2="${W - 10}" y2="${Yv(95)}" stroke="${R}" stroke-width="2.4" stroke-dasharray="7 5"/>`;
  s += `<text x="${x0 - 14}" y="${Yv(95) + 5}" text-anchor="end" font-size="14" font-weight="800" fill="${R}">95th</text>`;
  s += `<text x="${W / 2 + 20}" y="${H - 2}" text-anchor="middle" font-size="13.5" fill="#666">finished within le seconds (cumulative; 100 requests, made-up numbers)</text>`;
  return s + '</svg>';
};

/* inactive / pending / firing theo thời gian (05-canh-bao.mjs). */
const alertTl = () => {
  const W = 1110, H = 200, x0 = 130, X = (t) => x0 + t * (W - x0 - 20) / 1080;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  const seg = (y, a, b, st) => {
    const m = { pending: Y, firing: R }[st];
    return `<rect x="${X(a)}" y="${y}" width="${X(b) - X(a)}" height="34" rx="4" fill="${m}${st === 'pending' ? '44' : 'cc'}" stroke="${m}" stroke-width="1.5"/>` +
      `<text x="${(X(a) + X(b)) / 2}" y="${y + 23}" text-anchor="middle" font-size="15" font-weight="800" fill="${st === 'firing' ? '#fff' : '#7a5b00'}">${st}</text>`;
  };
  s += `<text x="0" y="30" font-size="14" font-weight="700" fill="#555">error ratio</text>`;
  [[60, '0.20'], [180, '0.01'], [420, '0.30'], [720, '0.30'], [1020, '0.00']].forEach(([t, v]) => {
    s += `<text x="${X(t)}" y="30" text-anchor="middle" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${+v > 0.05 ? R : G}">${v}</text>`;
  });
  s += `<rect x="${X(0)}" y="52" width="${X(1080) - X(0)}" height="34" fill="#f4f4f4" stroke="#ddd"/><text x="0" y="74" font-size="16" font-weight="800" fill="${B}">for: 5m</text>`;
  s += seg(52, 60, 180, 'pending') + seg(52, 420, 720, 'pending') + seg(52, 720, 1020, 'firing');
  s += `<text x="${X(120)}" y="104" text-anchor="middle" font-size="13" fill="#777">blip ends before 5 min ⇒ back to inactive</text>`;
  s += `<rect x="${X(0)}" y="118" width="${X(1080) - X(0)}" height="34" fill="#f4f4f4" stroke="#ddd"/><text x="0" y="140" font-size="16" font-weight="800" fill="${B}">for: 0s</text>`;
  s += seg(118, 60, 180, 'firing') + seg(118, 420, 1020, 'firing');
  s += `<line x1="${X(0)}" y1="172" x2="${X(1080)}" y2="172" stroke="#999"/>`;
  [0, 180, 360, 540, 720, 900, 1080].forEach((t) => { s += `<line x1="${X(t)}" y1="168" x2="${X(t)}" y2="176" stroke="#999"/><text x="${X(t)}" y="194" text-anchor="middle" font-size="13" fill="#777">${t}s</text>`; });
  return s + '</svg>';
};

const ok = '<span class="xanh">PASS</span>', br = '<span class="do">BROKEN</span>';

export const slides = lamDeck({ chuong: 'Chapter 9 — Observability, debugging', bai: '9.2' }, [
  { cover: true, t: 'Logs and metrics:<br>Prometheus and Grafana', sub: 'Pods come and go — so logs and numbers must leave<br>the Pod before you need them.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Where logs live in a cluster — and why they vanish so soon</li>
<li>Install <b>kube-prometheus-stack</b>; let Prometheus find your app via a <b>ServiceMonitor</b></li>
<li>Dashboards and alerts as <b>files in Git</b>; work out why “there is no data”</li>
</ul>
${icards([
    ['book', 'Shift logbook = log', '“19:02 a pan caught fire”: one line per event — <b>what happened</b>.', B],
    ['chart', 'Gauges on the wall = metric', 'Dishes per minute, share sent back — <b>that</b> it is wrong, and <b>since when</b>.', O],
  ], 2)}
${box('The catch in Kubernetes', 'Kitchen teams are replaced all the time; when a Pod is deleted, its logbook goes too. SWP391 demo at 9 a.m., booking fails, the Deployment just made new Pods — the failing Pod’s log is gone.', 'do2')}` },

  { t: 'Where the numbers come from', body: `
${hub({ t: 'Prometheus', s: 'scrapes and keeps history', i: 'chart' }, [
    { t: 'Your app: /metrics', s: 'requests, failing route, slow booking', i: 'box', mau: B },
    { t: 'kubelet (cAdvisor inside)', s: 'CPU + memory of each container', i: 'server', mau: O },
    { t: 'kube-state-metrics', s: 'replicas wanted / ready, restarts', i: 'list', mau: G },
    { t: 'node-exporter', s: 'the machine: disk, memory, CPU, network', i: 'cpu', mau: N },
  ], { h: 196, bh: 76, cw: 250, ch: 110, bw: 380 })}
${cmp(['Component', 'What numbers', 'History?', 'Who uses it'], [
    ['metrics-server', 'Current CPU + memory of Pods, nodes', '<span class="do">No</span>, latest only', 'HPA, <code>kubectl top</code>'],
    ['kube-state-metrics', 'Object state: replicas, restarts, waiting reasons', '<span class="do">No</span>, only exposes', 'Prometheus reads it'],
    ['Prometheus', 'Everything it scrapes', '<span class="xanh">Yes</span>, up to retention', 'Dashboards, alerts'],
  ], { fs: 17, kw: 200, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">metrics-server is meant <b>only</b> for autoscaling (its README). Installing the Prometheus stack does <b>not</b> replace it for a CPU-based HPA.</p>` },

  { t: 'Logs in a cluster: files on the node', body: `
${logPath()}
${icards([
    ['file', '10Mi × 5 files', 'Default <code>containerLogMaxSize</code> / <code>containerLogMaxFiles</code>.', N],
    ['term', 'Latest file only', '<code>kubectl logs</code> returns just the newest file.', G],
    ['sync', 'One dead container', 'After a restart the kubelet keeps one: <code>--previous</code>.', B],
    ['trash', 'Evicted ⇒ gone', 'When a Pod is evicted, its logs go with it.', R],
  ], 4)}
${box('Log to stdout / stderr', 'An app that writes to a file <b>inside</b> the container is invisible to both <code>kubectl logs</code> and a node-level agent.', 'do2')}` },

  { t: 'How long is ten mebibytes?', body: two(
    yml(`apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
containerLogMaxSize: 10Mi
containerLogMaxFiles: 5`, { hl: [3, 4] }) + `<p class="cap" style="margin:0">kubelet-log.yaml — read by 06-dung-luong.mjs</p>` +
    box('Conclusion', '<code>kubectl logs</code> is a <b>magnifying glass for right now</b>, not an archive. To search last night you need a log agent and a store (Logs A–Z 15.2).', 'lam'),
    cmp(['[LOG] 50 req/s × 300 bytes = 15000 B/s', ''], [
      ['kubectl logs (latest file, max 10Mi)', '≈ last <b>12 minutes</b>'],
      ['on the node (5 files × 10Mi)', '≈ <b>58 minutes</b>'],
      ['written by the app in one day', '<b>1.3 GB</b>'],
    ], { fs: 17, kw: 300, hm: [B, B] }) +
    cmp(['[METRIC] 50000 series, scrape 30 s = 1667 samples/s', ''], [
      ['keep 2 days', '≈ <b>0.6 GB</b> disk'],
      ['keep 10 days', '≈ <b>2.9 GB</b> disk'],
    ], { fs: 17, kw: 300, hm: [O, O] }) +
    `<p class="cap" style="margin:0">ESTIMATE, not a measurement — ${TR}. Disk = series ÷ interval × 2 B/sample (assumed) × seconds kept: 50000 ÷ 30 × 2 × 172800 ≈ 576 MB.</p>`) },

  { t: 'Pull model: the app exposes /metrics', body: `
${scrape()}
${sh(`# TYPE labflow_http_requests_total counter
labflow_http_requests_total{route="/rooms/:id",status="200"} 20
labflow_http_requests_total{route="/bookings",status="200"} 8
labflow_http_requests_total{route="/bookings",status="500"} 2
labflow_http_requests_total{route="/report",status="200"} 1
# TYPE labflow_http_request_duration_seconds histogram
labflow_http_request_duration_seconds_bucket{route="/report",le="0.005"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.05"} 0
labflow_http_request_duration_seconds_bucket{route="/report",le="0.5"} 1
labflow_http_request_duration_seconds_bucket{route="/report",le="+Inf"} 1
labflow_http_request_duration_seconds_sum{route="/report"} 0.1019
labflow_http_request_duration_seconds_count{route="/report"} 1`, { title: 'real output of 02-app.mjs — GET /metrics, only the lines of /rooms/:id, /bookings, /report', sm: true, hl: [2, 9] })}
${two(sh(`{"level":"error","route":"/bookings","path":"/bookings","status":500}
{"level":"info","route":"/report","path":"/report","status":200}
{"level":"info","msg":"SIGTERM, closing"}`, { title: 'stdout of the app: 32 lines, last three (exit code 0)', sm: true }),
      box('', '20 room ids ⇒ <b>one</b> series <code>/rooms/:id</code>. /report ~100 ms ⇒ first in <code>le="0.5"</code>. The real path lives in the <b>log</b>.', 'lam'), 'r64')}` },

  { t: 'kube-prometheus-stack: the whole set', body: `
${stack()}
${cmp(['Piece', 'In the restaurant chain'], [
    ['Prometheus Operator', 'The secretary who keeps the inspection list up to date'],
    ['Prometheus · Alertmanager', 'The person writing down readings · the switchboard calling whoever is on duty'],
    ['Grafana · ksm + node-exporter', 'The screen in the manager’s office · the staff register and the utility meters'],
  ], { fs: 17.5, kw: 290, hm: ['#404040', O] })}` },

  { t: 'ServiceMonitor: four links to a target', body: two(
    yml(`metadata:
  name: labflow-api
  namespace: monitoring
  labels:
    release: mon
spec:
  namespaceSelector:
    matchNames: [bai-9-2]
  selector:
    matchLabels:
      app: labflow-api
  endpoints:
    - port: http
      path: /metrics
      interval: 30s`, { sm: true, hl: [5, 8, 11, 13] }) + `<p class="cap" style="margin:0">servicemonitor.yaml (<code>apiVersion: monitoring.coreos.com/v1</code>, <code>kind: ServiceMonitor</code>) — a <b>CRD</b> the chart adds to the API.</p>` +
    '',
    chain() + box('', 'Nobody edits the Prometheus config by hand: the <b>operator</b> reads this object. The Service needs its own <code>metadata.labels</code> and a port <b>named</b> <code>http</code>.', 'lam'), 'r46') },

  { t: 'Program 03: walk the four links', body: `
${cmp(['Link', 'servicemonitor.yaml', 'hong/thieu-nhan.yaml', 'hong/sai-ten-cong.yaml'], [
    ['1 · Prometheus picks SMs with release=mon', ok, `${br} <span class="nho">labels: {}</span>`, ok],
    ['2 · SM looks in namespace bai-9-2', ok, '—', ok],
    ['3 · selector matches the Service labels', ok, '—', ok],
    ['4 · endpoints.port = a port NAME', ok, '—', `${br} <span class="nho">wants “web”, Service has: http</span>`],
    ['Result', '<b>2 targets</b> (one per Pod), /metrics every 30 s', '<b class="do">0 targets</b>', '<b class="do">0 targets</b>'],
  ], { fs: 15.5, kw: 330, hm: ['#404040', G, R, R] })}
<p class="cap" style="margin:0">SIMULATION (rules: kube-prometheus-stack README, prometheus-operator.dev) — ${TR}. Broken files: “no error message at kubectl apply”.</p>
${two(box('Trap — apply works, Prometheus sees nothing', 'Wrong label, selector or port name = still valid YAML, accepted <b>silently</b>. Always open the Prometheus <b>Targets</b> page after applying.', 'do2'),
      box('Reading the Targets page', '<b>No row</b> ⇒ check the four links in order. Row <b>DOWN</b> ⇒ network, port, path, NetworkPolicy.', 'lam'))}` },

  { t: 'Install the stack and deploy LabFlow', body: `
${sh(`$ helm show chart oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack   # note the version
$ helm install mon oci://ghcr.io/prometheus-community/charts/kube-prometheus-stack \\
    -n monitoring --create-namespace -f chay/k8s-9-2-log-metrics/values-kind.yaml
$ node chay/k8s-9-2-log-metrics/01-sinh.mjs      # generates k8s/labflow-dashboard.yaml
$ kubectl apply -f chay/k8s-9-2-log-metrics/k8s/00-namespace.yaml
$ kubectl -n bai-9-2 create configmap labflow-api-code --from-file=chay/k8s-9-2-log-metrics/app/server.mjs
$ kubectl apply -f chay/k8s-9-2-log-metrics/k8s/
$ kubectl -n bai-9-2 logs -l app=labflow-api --tail=5 --prefix
$ kubectl -n monitoring port-forward svc/prometheus-operated 9090:9090`, { title: REF, sm: true })}
${two(yml(`prometheus:
  prometheusSpec:
    retention: 2d
kubeControllerManager: { enabled: false }
kubeScheduler: { enabled: false }
kubeEtcd: { enabled: false }
kubeProxy: { enabled: false }`, { sm: true, hl: [3] }) + `<p class="cap" style="margin:0">values-kind.yaml — on kind these listen only on 127.0.0.1 ⇒ off, no false alarms.</p>`,
      box('You should see', 'Operator, Prometheus, Alertmanager, Grafana, kube-state-metrics, one node-exporter <b>per node</b> — Running. Then two labflow-api Pods + tao-tai; <code>localhost:9090/targets</code> shows <b>2 targets UP</b>. At work add <code>--version</code>.', 'xanh'), 'r46')}` },

  { t: 'PromQL on a cluster: rate first, then sum', body: two(
    rateChart(),
    cmp(['Program 04', 'Result'], [
      ['RIGHT: rate() per series', 'pod-a +1500 in 150 s = <b>10.0</b> req/s<br>pod-b +1350 in 150 s = <b>9.0</b> req/s'],
      ['then sum()', 'total = <b class="xanh">19.0 req/s</b>'],
      ['WRONG: sum() first, then rate()', 'the total drops once ⇒ treated as a reset ⇒ <b class="do">83.0 req/s</b>'],
      ['pod-b “last minus first”', '<b class="do">−48.3 req/s</b> (meaningless)'],
    ], { fs: 16, kw: 175, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">SIMULATION of counter-reset handling (ignores rate()’s extrapolation) — ${TR}.</p>` +
    box('Always', '<code>sum(rate(x[5m]))</code> — never the reverse. Pods restart, counters drop to 0; rate() only recognises that <b>per series</b>.', 'xanh')) },

  { t: 'Queries worth knowing for a cluster', body: `
${sql(`# Missing replicas (kube-state-metrics)
kube_deployment_spec_replicas - kube_deployment_status_replicas_available > 0
# Restarts during the last 15 minutes
increase(kube_pod_container_status_restarts_total{namespace="bai-9-2"}[15m])
# Waiting because of CrashLoopBackOff / ImagePullBackOff
kube_pod_container_status_waiting_reason{reason=~"CrashLoopBackOff|ImagePullBackOff"} == 1
# The last death was caused by running out of memory
kube_pod_container_status_last_terminated_reason{reason="OOMKilled"} == 1
# CPU throttling: share of periods that were blocked, only with a CPU limit set
rate(container_cpu_cfs_throttled_periods_total{container!=""}[5m])
  / rate(container_cpu_cfs_periods_total{container!=""}[5m])
# Share of the node disk still free (node-exporter)
node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}`, { lang: 'python' })}
<p class="cap" style="margin:0">Not run in the lesson (needs Prometheus on a cluster). Blank lines removed.</p>
${two(box('', '<code>last_terminated_reason</code> is marked <b>experimental</b> in kube-state-metrics docs, and it describes the <b>most recent</b> death — not how many.', 'lam'),
      box('', 'Restarts, waiting reasons, OOMKilled: the 9.1 decision tree turned into <b>numbers you can alert on</b>.', 'xanh'))}` },

  { t: 'A dashboard is a file in Git', body: two(
    board() + `<p class="cap" style="margin:0">“LabFlow API” — panel titles translated from labflow-dashboard.json.</p>`,
    sh(`$ node chay/k8s-9-2-log-metrics/01-sinh.mjs
00-namespace.yaml: Namespace/bai-9-2
labflow-api.yaml: Deployment/labflow-api, Service/labflow-api
labflow-dashboard.yaml: ConfigMap/labflow-dashboard
load.yaml: Deployment/tao-tai
rules.yaml: PrometheusRule/labflow
servicemonitor.yaml: ServiceMonitor/labflow-api`, { title: 'real output (client only; Vietnamese summary lines below translated)', sm: true }) +
    cmp(['Panel', 'Question → if bad, next'], [
      ['Requests/s by route', 'Users still arriving? → 0: Ingress, Service'],
      ['5xx error ratio', 'Users getting errors? → logs of that route'],
      ['p95 latency', '95% finish within…? → database, throttling'],
      ['Memory vs limit', 'About to be OOMKilled? → requests, limits'],
    ], { fs: 15.5, kw: 170, hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Grafana’s <b>sidecar</b> loads every ConfigMap labelled <code>grafana_dashboard: "1"</code> (output: label <code>{"grafana_dashboard":"1"}</code>, 4 panels).</p>`, 'r46') },

  { t: 'p95 from a histogram', body: two(
    p95() + box('', '0.05 + (0.5 − 0.05) × (95 − 90) ÷ (99 − 90) = <b>0.3 s</b> — an <b>estimate</b>, as coarse as the bucket bounds.', 'lam'),
    steps([
      '<code>…_bucket</code>: per Pod, route and <code>le</code> — a counter',
      '<code>rate(…[5m])</code>: growth per second, series by series',
      '<code>sum by (le)</code>: merge Pods + routes, <b>keep le</b>',
      '<code>histogram_quantile(0.95, …)</code>: find the range, interpolate',
    ]) +
    box('Traps', '95th request in <code>+Inf</code> ⇒ result is just <b>0.5</b> (largest finite bound). Drop <code>le</code> from <code>sum by</code> ⇒ <b>no result</b>. No 5xx yet ⇒ error panel says “No data”, not 0.', 'do2') +
    box('Why p95, not the average?', 'It shows the group of users having a slow time — an average tends to hide them.', 'lam')) },

  { t: 'Alerts with PrometheusRule: pending, then firing', body: `
${yml(`- alert: LabFlowTiLeLoiCao
  expr: |
    sum(rate(labflow_http_requests_total{namespace="bai-9-2",status=~"5.."}[5m]))
      / sum(rate(labflow_http_requests_total{namespace="bai-9-2"}[5m])) > 0.05
  for: 5m
  labels: { severity: critical }`, { sm: true, hl: [5] })}
${alertTl()}
${two(box('for: 5m', 'True for 5 minutes: <b>pending</b>, then <b>firing</b> ⇒ fired <b>1</b> time. Without <code>for</code> the blip wakes you too ⇒ <b>2</b>.', 'lam'),
      box('', 'First rule of rules.yaml. 05-canh-bao.mjs on an assumed timeline — SIMULATION, ' + TR + '. Rules need <code>release: mon</code> too.', ''))}` },

  { t: 'absent(up == 1), and Prometheus’s own disk', body: `
${cmp(['Two replicas', 'up series', '<code>up == 0</code>', '<code>absent(up)</code>', '<code>absent(up == 1)</code>'], [
    ['Both healthy', '1, 1', 'silent', 'silent', 'silent'],
    ['One fails to scrape', '1, 0', '<span class="do">fires</span>', 'silent', 'silent (one still measured)'],
    ['Both fail, e.g. crash-looping', '0, 0', '<span class="do">fires</span>', 'silent', '<span class="do">fires</span>'],
    ['No target left, scaled to 0', 'no series', 'silent', '<span class="do">fires</span>', '<span class="do">fires</span>'],
  ], { fs: 18, kw: 290, hm: ['#404040', B, O, O, G] })}
${two(yml(`prometheus:
  prometheusSpec:
    retention: 2d              # already in values-kind.yaml
    storageSpec:
      volumeClaimTemplate:
        spec:
          accessModes: ["ReadWriteOnce"]
          resources:
            requests:
              storage: 10Gi`, { sm: true, hl: [4, 10] }),
      box('Default: no persistent disk', 'Chart values (read 9 Dec 2026): keep <b>10 days</b>, scrape every 30 s, <code>storageSpec</code> empty ⇒ Pod recreated = <b>history lost</b>. Size the PVC from the section-3 calculation, with headroom; then <code>helm upgrade</code> ⇒ PVC <b>Bound</b>.', 'do2'), 'r64')}` },

  { t: 'Break it, watch the gauges — and the traps', body: `
${two(sh(`$ kubectl -n bai-9-2 exec deploy/tao-tai -- sh -c \\
  'for i in $(seq 480); do wget -q -O /dev/null \\
  "http://labflow-api/bookings?fail=1"; sleep 1; done'
$ kubectl -n bai-9-2 scale deploy/labflow-api --replicas=0
$ kubectl -n bai-9-2 scale deploy/labflow-api --replicas=2`, { title: REF, sm: true }),
    box('You should see at :9090/alerts', '<b>LabFlowTiLeLoiCao</b> (high error ratio): Pending → Firing after &gt; 5 min. After scale to 0, <b>LabFlowKhongConBanNao</b> (no replica left): Pending → Firing after &gt; 2 min. Scale back ⇒ both clear.', 'xanh'), 'r64')}
${icards([
      ['warn', 'Trap: “no alerts = all fine”', 'A lost target, a rule never loaded (no release label), no receiver: all as silent as health. Check /rules; break things on purpose.', R],
      ['tag', 'What if you add a user_id label?', 'The series count explodes — and the pod label changes on every deploy (Observability 4.4).', O],
      ['cloud', 'What if the whole cluster dies?', 'Prometheus dies with it. Datadog, 8 Mar 2023: a systemd update removed Cilium routes. Keep a check <b>outside</b>.', B],
      ['eye', 'Attacker’s view', 'Open Grafana/Prometheus = an attack map; tokens in logs; a log agent reads every Pod’s logs.', P],
    ], 2)}` },

  { t: 'cuongthai.com, and how companies do it', body: `
${cmp(['Real incident', 'What this lesson would show', 'What it does NOT do'], [
    ['18 Aug 2026: backend restarting, API 502 ~7 min', '“Restarting repeatedly” + <code>absent(up == 1)</code> could fire in that window', 'Stop a broken image (pre-push check, probes)'],
    ['18 Aug 2026: no space left, disk at 1.8 GB', 'A node-exporter disk alert warns before full', 'Clean the disk'],
    ['2 Jul 2026: old build, route 404', 'The 404 ratio rises — if you measure it', 'The 5xx rule misses 404: keep the smoke test'],
  ], { fs: 16.5, kw: 300, hm: ['#404040', G, R] })}
<p class="cap" style="margin:0">One 6 GB VPS: start smaller — rotated logs, one outside check, disk monitoring. ServiceMonitor and kube-state-metrics only make sense on a cluster.</p>
${icards([
    ['git', 'Teams submit files', 'ServiceMonitors, rules, dashboard JSON — reviewed like code; a platform team runs the stack.', B],
    ['tag', 'Pinned chart version', 'Read upgrade notes: Helm 3 does not update CRDs on upgrade.', O],
    ['book', 'Alert → runbook', 'Every alert links to handling steps and has a clear receiver.', G],
    ['lock', 'View, not edit', 'Developers see Grafana; no editing prod rules or exec.', R],
  ], 4)}` },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'Logs vs metrics?', 'Log = individual events with detail; metric = a number over time, cheap, for graphs + alerts', 'Metrics are “just counted logs”, ignoring cost'],
    ['Fresher', 'A Pod is deleted — where are its logs?', 'Files on the node, gone with the Pod ⇒ a node-level agent ships them out', 'Believing kubectl logs keeps everything'],
    ['1–2 yrs', 'ServiceMonitor created, nothing scraped?', 'release label, namespaceSelector, selector vs <b>Service</b> labels, port name — then network, NetworkPolicy', 'Saying the selector matches Pod labels'],
    ['3+ yrs', 'Set up alerting for an API', 'Symptoms users feel (errors, latency), <code>for</code>, catch loss of signal, an action per alert', 'Alerting on every CPU spike'],
  ], { fs: 17, kw: 85, hm: ['#404040', B, G, R] })}
${two(box('Follow-ups', 'Why no user id in a label? <b>Each value is a new series.</b> Container only restarted? <b>--previous.</b> Why no error? <b>Valid object, matches nothing.</b>', 'lam'),
      box('Who monitors the monitoring?', 'An external check and a heartbeat signal.', 'lam'))}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Logs are files on the node, short-lived, lost with the Pod — <b>ship them out</b></li>
<li>metrics-server serves autoscaling; <b>Prometheus keeps history</b>; kube-state-metrics describes objects</li>
<li>No target? Four links: <b>release label</b>, namespace, <b>Service</b> selector, <b>port name</b></li>
<li>Always <code>sum(rate(…))</code> — restarting Pods reset counters</li>
<li>Dashboards and alerts are <b>files in Git</b>; a lost signal must alert too</li>
<li>No persistent disk by default, and in-cluster monitoring needs an eye <b>outside</b></li>
</ul>
${box('Next', '<b>9.3 — Ephemeral debug containers</b>: get a shell next to an app whose image has no shell at all.', 'lam')}` },
]);
