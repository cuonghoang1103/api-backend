/**
 * k8s-06-1 — Kubernetes · Chapter 6 · Lesson 6.1 "Liveness, readiness and startup probes" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s06-health-resources-and-scaling.mjs › k8s-6-1-probe.
 * Lệnh + YAML + mã = chép NGUYÊN từ bài (YAML/mã chỉ TRÍCH đoạn, ghi rõ "excerpt"). Output 01-manifest / 02-kubelet-sim /
 * 03-server-that in TIẾNG VIỆT ⇒ slide vẽ lại bằng bảng/hình tiếng Anh (dịch đúng nghĩa theo phần giải thích trong bài, số giữ
 * nguyên), ghi "Vietnamese output translated". 02 là MÔ PHỎNG (bài ghi rõ) ⇒ nhãn "simulation". Lệnh trên cụm kind bài ghi
 * "not run" ⇒ terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, layers, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-06-1', code: 'K8S 6.1', title: 'Liveness, readiness and startup probes', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const ok = `<span class="xanh">✓</span>`, bad = `<span class="do">✗</span>`;
const MK = (id, m) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;

/* Năm con số: kiểm ở 0/10/20 s, hỏng 3 lần liên tiếp ⇒ ra tay. */
const windowSvg = () => {
  const W = 440, H = 190, x0 = 42, sx = 13; // 0..25 s
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<line x1="${x0}" y1="104" x2="${x0 + 27 * sx}" y2="104" stroke="#999" stroke-width="3"/>`;
  [0, 10, 20].forEach((t, k) => {
    const x = x0 + t * sx;
    s += `<circle cx="${x}" cy="104" r="16" fill="#fff" stroke="${R}" stroke-width="3"/><text x="${x}" y="111" text-anchor="middle" font-size="19" font-weight="800" fill="${R}">✗</text>`;
    s += `<text x="${x}" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="${R}">fail ${k + 1}/3</text>`;
    s += `<text x="${x}" y="140" text-anchor="middle" font-size="17" fill="#666">t=${t}s</text>`;
  });
  s += `<path d="M${x0},34 L${x0},44 L${x0 + 10 * sx},44 L${x0 + 10 * sx},34" fill="none" stroke="${B}" stroke-width="2"/>`;
  s += `<text x="${x0 + 5 * sx}" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="${B}">period 10 s</text>`;
  s += `<rect x="${x0 + 20 * sx + 26}" y="86" width="104" height="36" rx="8" fill="${R}"/><text x="${x0 + 20 * sx + 78}" y="110" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">ACT</text>`;
  s += `<text x="${W / 2}" y="178" text-anchor="middle" font-size="19" font-weight="700" fill="#333">≈ period × failure = 10 × 3 = 30 s</text>`;
  return s + '</svg>';
};

/* Đời container theo mắt kubelet: 5 bước + 2 vòng quay về. */
const lifeSvg = () => {
  const W = 1110, H = 200, bw = 194, gap = 35, y = 40, bh = 82;
  const st = [
    ['1 · Starts', 'Running, not Ready', N], ['2 · startupProbe', 'asks alone', O], ['3 · Started', 'liveness + readiness', B],
    ['4 · Ready=True', 'in the EndpointSlice', G], ['5 · Watch', 'both ask all the time', B],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('lf', N)}${MK('lr', R)}${MK('lo', O)}</defs>`;
  st.forEach(([t, sub, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 1}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="${y + 35}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="${y + 60}" text-anchor="middle" font-size="15" fill="#444">${sub}</text>`;
    if (i < 4) s += `<line x1="${x + bw + 3}" y1="${y + bh / 2}" x2="${x + bw + gap - 3}" y2="${y + bh / 2}" stroke="${N}" stroke-width="3" marker-end="url(#lf)"/>`;
  });
  const x4 = 4 * (bw + gap), x3 = 3 * (bw + gap);
  s += `<path d="M${x4 + 70},${y} C${x4 + 40},4 ${x3 + 150},4 ${x3 + 120},${y - 3}" fill="none" stroke="${O}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#lo)"/>`;
  s += `<text x="${x3 - 12}" y="22" text-anchor="end" font-size="16" font-weight="700" fill="${O}">readiness fails ⇒ unplug traffic only (no kill)</text>`;
  s += `<path d="M${x4 + 120},${y + bh} L${x4 + 120},${y + bh + 34} L${97},${y + bh + 34} L${97},${y + bh + 6}" fill="none" stroke="${R}" stroke-width="2.8" marker-end="url(#lr)"/>`;
  s += `<rect x="330" y="${y + bh + 21}" width="450" height="28" fill="#fff"/><text x="555" y="${y + bh + 41}" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">liveness fails ⇒ KILL the container, back to step 1</text>`;
  return s + '</svg>';
};

/* Sai lầm 1: app cần 45 s, liveness giết ở ~20 s, chờ dài dần (đọc từ output mô phỏng). */
const killLoopSvg = () => {
  const W = 1110, H = 190, x0 = 60, sx = 5.1; // 0..200 s
  const X = (t) => x0 + t * sx;
  const runs = [[0, 20], [21, 41], [52, 72], [93, 113], [154, 174]];
  const waits = [[42, 52, '10 s'], [73, 93, '20 s'], [114, 154, '40 s'], [175, 200, '80 s →']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<text x="${x0}" y="22" font-size="17" font-weight="800" fill="#555">ONE POD · red = container running (never reaches the 45 s it needs) · grey = CrashLoopBackOff wait</text>`;
  runs.forEach(([a, b]) => {
    s += `<rect x="${X(a)}" y="44" width="${(b - a) * sx}" height="44" rx="6" fill="${R}22" stroke="${R}" stroke-width="2"/>`;
    s += `<text x="${(X(a) + X(b)) / 2}" y="72" text-anchor="middle" font-size="15" font-weight="700" fill="${R}">20 s</text>`;
    s += `<text x="${X(b)}" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">✗</text>`;
  });
  waits.forEach(([a, b, t]) => {
    s += `<rect x="${X(a)}" y="50" width="${(b - a) * sx}" height="32" rx="5" fill="#e5e5e5" stroke="#aaa"/>`;
    s += `<text x="${(X(a) + X(b)) / 2}" y="71" text-anchor="middle" font-size="14" font-weight="700" fill="#555">${t}</text>`;
  });
  s += `<line x1="${x0}" y1="110" x2="${X(200)}" y2="110" stroke="#999" stroke-width="2.5"/>`;
  [0, 20, 41, 72, 113, 174].forEach((t) => {
    s += `<line x1="${X(t)}" y1="104" x2="${X(t)}" y2="116" stroke="#999" stroke-width="2"/><text x="${X(t)}" y="134" text-anchor="middle" font-size="14" fill="#666">t=${t}s</text>`;
  });
  s += `<text x="${x0}" y="170" font-size="17" fill="#333">✗ = liveness /readyz refused 3 times ⇒ kill · restarts at t=20 (no wait), 41, 72, 113, 174 · the app starts from zero each time</text>`;
  return s + '</svg>';
};

/* Chọn trần startup: câu hỏi cuối cùng được phép (bảng đáp án bài tập) so với 45 s app cần. */
const ceilingSvg = () => {
  const W = 1110, H = 236, x0 = 300, sx = 6.6; // 0..120 s
  const X = (t) => x0 + t * sx;
  const rows = [
    ['failureThreshold 6', 25, R, 'killed in a loop'], ['failureThreshold 9', 40, R, 'killed in a loop'],
    ['failureThreshold 10', 45, O, 'lives — right on the edge'], ['failureThreshold 24 (lesson)', 115, G, 'lives — plenty of room'],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  rows.forEach(([lab, t, m, res], i) => {
    const y = 14 + i * 46;
    s += `<text x="${x0 - 14}" y="${y + 24}" text-anchor="end" font-size="18" font-weight="700" fill="${m}">${lab}</text>`;
    s += `<rect x="${x0}" y="${y}" width="${t * sx}" height="34" rx="6" fill="${m}22" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${X(45) + 14}" y="${y + 23}" font-size="17" fill="#333"><tspan font-weight="700" fill="${m}">last ask t=${t}s</tspan> · ${res}</text>`;
  });
  s += `<line x1="${X(45)}" y1="6" x2="${X(45)}" y2="198" stroke="${B}" stroke-width="3" stroke-dasharray="8 5"/>`;
  s += `<text x="${X(45)}" y="222" text-anchor="middle" font-size="17" font-weight="800" fill="${B}">app listens at t=45s</text>`;
  s += `<text x="${x0}" y="222" text-anchor="middle" font-size="14" fill="#666">0</text><text x="${X(120)}" y="222" text-anchor="middle" font-size="14" fill="#666">120 s</text>`;
  return s + '</svg>';
};

/* Sai lầm 2 (kịch bản chop): CSDL mất 40–80 s. Bản hỏng giết cả 3 Pod; bản tốt chỉ rút điện. */
const lanesSvg = () => {
  const W = 1110, H = 214, x0 = 210, sx = 5.9; // 0..150 s
  const X = (t) => x0 + t * sx;
  const seg = (a, b, y, fill, stroke, txt, tc = '#333') => `<rect x="${X(a)}" y="${y}" width="${(b - a) * sx}" height="46" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>` +
    (txt ? `<text x="${(X(a) + X(b)) / 2}" y="${y + 29}" text-anchor="middle" font-size="15" font-weight="700" fill="${tc}">${txt}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<rect x="${X(40)}" y="26" width="${40 * sx}" height="146" fill="${R}12" stroke="${R}" stroke-dasharray="6 4"/>`;
  s += `<text x="${X(40) - 8}" y="20" text-anchor="end" font-size="16" font-weight="800" fill="${R}">database gone 40–80 s ▸</text>`;
  s += `<text x="0" y="60" font-size="18" font-weight="800" fill="${R}">Broken</text><text x="0" y="82" font-size="14" fill="#555">liveness → /readyz</text>`;
  s += seg(0, 60, 38, '#fff3c4', '#c9a227', '“Ready” (no readinessProbe)');
  s += seg(60, 61, 38, R, R, '');
  s += seg(61, 150, 38, '#fff3c4', '#c9a227', 'restarted at t=61 · still “Ready”', '#333');
  s += `<text x="${X(60)}" y="20" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">KILL t=60</text>`;
  s += `<text x="0" y="128" font-size="18" font-weight="800" fill="${G}">Good</text><text x="0" y="150" font-size="14" fill="#555">liveness /livez,</text><text x="0" y="168" font-size="14" fill="#555">readiness /readyz</text>`;
  s += seg(0, 5, 108, '#eee', '#bbb', '');
  s += seg(5, 45, 108, `${G}22`, G, 'Ready', G);
  s += seg(45, 80, 108, '#eee', '#999', 'Ready=False · unplugged', '#555');
  s += seg(80, 150, 108, `${G}22`, G, 'Ready again · 0 restarts', G);
  s += `<line x1="${x0}" y1="182" x2="${X(150)}" y2="182" stroke="#999" stroke-width="2"/>`;
  [0, 20, 40, 60, 80, 100, 120, 140].forEach((t) => { s += `<text x="${X(t)}" y="204" text-anchor="middle" font-size="14" fill="#666">${t}s</text>`; });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — Health, resources, scaling', bai: '6.1' }, [
  { cover: true, t: 'Liveness, readiness<br>and startup probes', sub: 'One wrong probe and Kubernetes kills a healthy<br>application with its own hands.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write the <b>three probes</b> — startup, liveness, readiness — and know what each one does on failure</li>
<li>Work out <b>after how many seconds</b> the kubelet acts, from five numbers and their defaults</li>
<li>Recognise a Pod <b>killed in a loop</b> by its own probe — and fix it with a startupProbe</li>
<li>Decide what belongs in liveness, what in readiness — and what in <b>neither</b></li>
<li>Read the evidence: <b>events</b>, the previous log, exit code <b>137</b></li>
</ul>
${box('Key idea', '<b>Liveness kills, readiness only unplugs.</b> Everything in this lesson follows from that one sentence.', 'lam')}` },

  { t: 'The shift manager and three questions', body: `
<p style="margin:0">A restaurant shift manager walks around. A cook who just arrived is asked one thing; once on shift there are two <b>different</b> questions. In a cluster the manager is the <b>kubelet</b> — the agent on every node — and the questions are three fields of the container spec.</p>
${icards([
    ['clock', 'startupProbe', '“Changed, stove lit?” Asked at the beginning; the other two wait for it. Enough failures ⇒ <b>kill</b>. After one success it stops.', O],
    ['heart', 'livenessProbe', '“Can you still work?” Asked the whole life. Enough failures ⇒ <b>kill</b>, restart per <code>restartPolicy</code>. Frozen cook sent home.', R],
    ['door', 'readinessProbe', '“Can you take another order?” On failure ⇒ <b>Ready=False</b>, the Service stops sending traffic. <b>Nothing is killed.</b>', G],
  ], 3)}
${two(box('No probe declared?', 'Kubernetes treats it as <b>successful</b>: a running process counts as alive and ready — even if the app is not listening yet.', 'do2'),
    box('Independent', 'Liveness does <b>not</b> wait for readiness. To make liveness wait for startup, use <b>startupProbe</b> (or initialDelaySeconds).', 'lam'))}` },

  { t: 'How the kubelet asks', body: `
${cmp(['Mechanism', 'Succeeds when', 'Used for'], [
    ['httpGet', 'HTTP status from 200 up to, not including, <b>400</b>', 'APIs, web apps'],
    ['tcpSocket', 'A TCP connection to the port opens', 'Non-HTTP services, e.g. Redis'],
    ['exec', 'A command inside the container exits with code <b>0</b>', 'Tools with a check command, e.g. <code>pg_isready</code>'],
    ['grpc', 'The gRPC service reports healthy', 'gRPC services — give the port <b>number</b>, not a name'],
  ], { fs: 20, kw: 150, hm: ['#404040', B, G] })}
<p style="margin:0;font-size:22px">Each probe picks <b>exactly one</b>. Three things that often cost a beginner an afternoon:</p>
${icards([
    ['net', 'Pod IP, not localhost', 'An app listening only on <code>127.0.0.1</code> refuses the probe — even though <code>exec</code> from inside works. Listen on <code>0.0.0.0</code>.', R],
    ['link', 'Redirects', 'Same host: followed. Another host: not followed, counts as <b>success</b> + a ProbeWarning event. Keep login redirects off the probe path.', O],
    ['cpu', 'exec costs CPU', 'It starts a <b>new process</b> every time. Many Pods probed often = real load on the node.', B],
  ], 3)}` },

  { t: 'Five numbers decide when the kubelet acts', body: two(
    cmp(['Field', 'Default', 'Meaning'], [
      ['initialDelaySeconds', '0', 'Wait before the first check'],
      ['periodSeconds', '10', 'Time between checks'],
      ['timeoutSeconds', '1', 'No answer in time = failure'],
      ['failureThreshold', '3', 'Consecutive failures before acting'],
      ['successThreshold', '1', 'Successes to recover — must be 1 for liveness and startup'],
    ], { fs: 18, kw: 200, hm: ['#404040', O, B] }),
    windowSvg() + box('Approximate', 'Where the fault falls between checks, and the timeout itself, shift it.', ''), 'r64') + `
<div class="tcap" style="margin-top:4px">$ node chay/k8s-6-1-probe/01-manifest.mjs — real run, defaults filled in (Vietnamese “not declared” translated)</div>
${cmp(['Deployment', 'startupProbe', 'livenessProbe', 'readinessProbe'], [
    ['labflow-api-hong <span style="font-weight:400">(broken)</span>', '<span class="do">not declared</span>', '/readyz · 10 × 3 = <b>30 s</b> · timeout 1', '<span class="do">not declared</span>'],
    ['labflow-api <span style="font-weight:400">(fixed)</span>', '/livez · 5 × 24 = <b>120 s</b> · timeout 1', '/livez · 10 × 3 = <b>30 s</b> · timeout 2', '/readyz · 5 × 2 = <b>10 s</b> · timeout 2'],
  ], { fs: 18, kw: 230, hm: ['#404040', O, R, G] })}` },

  { t: 'A container’s life, as the kubelet sees it', body: `
${lifeSvg()}
${layers([
    { t: 'API server + etcd', s: 'accept and store the manifest with its probes — they never probe containers themselves', i: 'db', mau: B },
    { t: 'kubelet (node)', s: 'runs the probes, kills and restarts containers, reports Ready to the API server', i: 'server', mau: N },
    { t: 'EndpointSlice ctrl', s: 'sees the Ready change, updates the Service’s address list', i: 'list', mau: G },
    { t: 'kube-proxy', s: 'updates network rules on each node ⇒ new traffic only reaches ready Pods', i: 'net', mau: O },
  ])}
<p class="cap" style="margin:0">The scheduler takes no part: a probe restart restarts the container in the <b>same Pod on the same node</b>.</p>` },

  { t: 'A real app answering probes', body: `
${sql(`const HOST = process.env.HOST ?? '0.0.0.0';
const BOOT_MS = Number(process.env.BOOT_MS ?? 0);
  if (req.url === '/livez') return send(200, 'alive');
  if (req.url === '/readyz') return dbUp && !stopping ? send(200, 'ready') : send(503, 'not ready');
  if (req.url === '/_lab/db-down') { dbUp = false; return send(200, 'db down'); }
  if (req.url === '/_lab/treo') { send(200, 'treo'); setTimeout(() => { for (;;); }, 50); return; }`, { lang: 'javascript', sm: true, hl: [3, 4] })}
<p class="cap" style="margin:-4px 0 0">app.mjs, excerpt — it calls <code>server.listen(PORT, HOST)</code> only after BOOT_MS, which fakes startup time (config, migrations). <code>/_lab/…</code> = buttons for breaking it on purpose.</p>
${two(cmp(['03-server-that.mjs (real process)', '/livez', '/readyz'], [
    ['1 · starting, not listening', `${bad} ECONNREFUSED`, `${bad} ECONNREFUSED`],
    ['2 · listening on the port', `${ok} 200`, `${ok} 200`],
    ['3 · pretend the DB is gone', `${ok} 200`, `${bad} 503`],
    ['4 · DB back', `${ok} 200`, `${ok} 200`],
    ['5 · event loop stuck', `${bad} over 1 s`, `${bad} over 1 s`],
  ], { fs: 17, kw: 250, hm: ['#404040', R, G] }),
    box('6 · 2 s after SIGTERM: still alive', 'A stuck process cannot even run its own SIGTERM handler.', 'do2') +
    box('7 · after SIGKILL: exit 128 + 9 = 137', 'Only a forced kill stops it — exactly the illness a <b>restart cures</b>. Vietnamese output translated.', 'xanh'), 'r64')}` },

  { t: 'Your own app — and the attacker’s angle', body: two(
    sql(`const timeout = (ms: number) =>
  new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('timeout')), ms));

app.get('/livez', (_req, res) => res.send('alive'));

app.get('/readyz', async (_req, res) => {
  try {
    await Promise.race([prisma.$queryRaw\`SELECT 1\`, timeout(1000)]);
    res.send('ready');
  } catch {
    res.status(503).send('not ready');
  }
});`, { lang: 'typescript', sm: true, hl: [5, 9] }) +
    `<p class="cap" style="margin:0">Express + Prisma — not run in the lesson (needs both); app.mjs above behaves the same. Spring Boot Actuator: <code>/actuator/health/liveness</code> and <code>/readiness</code>.</p>`,
    icards([
      ['heart', '/livez touches nothing', 'No database, no other service.', G],
      ['eye', 'Leaky health path', 'Versions, hosts, DB errors. Return one word; keep it off the Ingress.', R],
      ['bolt', 'Heavy /readyz = DoS gift', 'Anyone can call it to choke your DB. Cheap + time-limited.', O],
      ['x', 'Sabotage buttons', '<code>/_lab/…</code> in production = an off switch for strangers.', R],
    ], 1), 'r64') },

  { t: 'Classic mistake 1: a Pod killed in a loop', body: `
${killLoopSvg()}
${two(yml(`containers:
  - name: api
    image: node:22-alpine
    command: ["node", "/app/app.mjs"]
    env:
      - { name: BOOT_MS, value: "45000" }
    livenessProbe:
      httpGet: { path: /readyz, port: http }`, { sm: true, hl: [6, 7, 8] }) + `<p class="cap" style="margin:0">api-hong.yaml, excerpt — 3 replicas, only a liveness probe, all defaults.</p>`,
    box('Simulation result (02-kubelet-sim.mjs, 200 s)', 'Each Pod restarted <b>5 times</b>, 3 replicas = <b>15</b>; each Pod counted Ready <b>100/201 s</b>. With no readinessProbe the Pod counts as Ready even while not listening — traffic is still sent to it.', 'do2') +
    `<p class="cap" style="margin:0">Simulation from the documented rules, not cluster output — Vietnamese output translated.</p>`, 'r46')}` },

  { t: 'CrashLoopBackOff: the gaps keep growing', body: `
${timeline([
    ['t=20s', '#1', 'no wait'], ['t=41s', '#2', 'wait 10s'], ['t=72s', '#3', 'wait 20s'], ['t=113s', '#4', 'wait 40s'], ['t=174s', '#5', 'wait 80s'],
    ['t=275s', '#6', 'wait 160s'], ['t=456s', '#7', 'wait 300s'], ['t=777s', '#8', 'wait 300s'], ['t=1098s', '#9', 'wait 300s'],
  ], { hl: [6, 7, 8], h: 215 })}
<p class="cap" style="margin:-8px 0 0"><code>HORIZON=1200 node chay/k8s-6-1-probe/02-kubelet-sim.mjs …/api-hong.yaml cham</code> — restart lines only. Result: 9 restarts per Pod, 27 in all, Ready 180/1201 s. Back-off: 10, 20, 40 … capped at <b>300 s</b>; 10 minutes of healthy running resets it.</p>
${two(box('The most dangerous case is “almost enough”', 'Same broken YAML, 15 s startup: liveness fails at t=0 and t=10 (2/3), then the app answers ⇒ <b>0 restarts</b>, Ready 201/201 s. One check from death: a busy node adds a few seconds and the loop begins — with no code change.', 'do2'),
    box('Trap: “Exit Code 0, the app is fine”', 'Liveness sends <b>SIGTERM first</b>. This app handles it and exits cleanly ⇒ exit code can be <b>0</b> although the probe is the culprit. Read the events: <code>Unhealthy</code> and <code>Killing</code>.', 'do2'))}` },

  { t: 'The fix: let startupProbe own the startup', body: two(
    yml(`startupProbe:
  httpGet: { path: /livez, port: http }
  periodSeconds: 5
  failureThreshold: 24
livenessProbe:
  httpGet: { path: /livez, port: http }
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3
  terminationGracePeriodSeconds: 5
readinessProbe:
  httpGet: { path: /readyz, port: http }
  periodSeconds: 5
  timeoutSeconds: 2
  failureThreshold: 2`, { sm: true, hl: [1, 3, 4] }) + `<p class="cap" style="margin:0">api-tot.yaml, probes only (also <code>maxSurge: 1, maxUnavailable: 0</code> + a Service).</p>`,
    cmp(['Simulated time', 'What happens'], [
      ['t=0s … t=40s', 'startup /livez: connection refused — fail 1/24 … <b>9/24</b>'],
      ['t=45s', `${ok} startup passes ⇒ liveness and readiness begin`],
      ['t=45s', `${ok} Ready=True ⇒ the Service sends traffic`],
      ['result', '<b>0 restarts</b> · each Pod Ready 156/201 s'],
    ], { fs: 18, kw: 150, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">02-kubelet-sim.mjs api-tot.yaml cham — simulation, Vietnamese output translated.</p>` +
    box('Why not initialDelaySeconds: 60?', 'It works, but it is a <b>fixed timer</b>: too short ⇒ still killed; too long ⇒ a fast start waits before being watched. startupProbe = a generous ceiling, then a responsive liveness. <b>Succeed early, move on early.</b>', 'lam'), 'r46') },

  { t: 'Choosing the startup ceiling', body: `
${ceilingSvg()}
${two(box('Rule of thumb', 'Measure the <b>slowest</b> startup you have seen, then make <code>periodSeconds × failureThreshold</code> clearly larger. The lesson picks 120 s for a 45 s app — a choice, not a Kubernetes rule.', 'xanh'),
    box('Why not exactly 10?', 'It is the minimum for a 45 s app (the 10th ask lands at t=45). Almost no headroom: a slightly slower start and the loop begins. The ninth failure at t=40 still kills.', 'do2'))}
<p class="cap" style="margin:0">From the lesson’s exercise answers (period 5 s). Same idea for the broken liveness: in the simulation 20 s of startup survives, 21 s is killed — a real cluster’s check times are less neat.</p>` },

  { t: 'Classic mistake 2: liveness asks the database', body: `
${lanesSvg()}
${two(cmp(['Simulated span', 'Broken', 'Good'], [
    ['45–60 s: DB gone', '“Ready” — visitors get errors', 'Not Ready, none sent in'],
    ['61–64 s: restarted', '“Ready” — connection refused', 'Never restarted'],
    ['80 s on: DB back', 'Ready', 'Ready again'],
  ], { fs: 17, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">Scenario <b>chop</b> (simulation, translated): start in 3 s, DB gone 40–80 s. Broken kills all 3 replicas — the fault is not inside them. Its Ready 150/151 s is <b>fake</b>; do not compare with the good 111/151 s.</p>`,
    box('Readiness has a downside too', 'Pods sharing one DB all fail <b>at once</b> ⇒ the Service is empty ⇒ errors even on pages that need no DB. Ask “can <b>this Pod</b> serve?” No answer fits every app.', 'do2'), 'r64')}` },

  { t: 'Liveness doing its job: a truly frozen app', body: `
${timeline([
    ['t=5s', 'Ready=True', 'startup passed'], ['t=40s', 'APP FROZEN', 'event loop stuck'], ['t=45s', 'Ready=False', 'readiness 2/2 ⇒ unplug'],
    ['t=65s', 'KILLED', ['liveness 3/3', '5 s grace ⇒ SIGKILL']], ['t=70s', 'restarted', 'startup asks again'], ['t=75s', 'Ready=True', '1 restart in all'],
  ], { hl: [0, 2, 5], h: 225 })}
${cmp(['Situation', 'Does a restart help?', 'Where it goes'], [
    ['Stuck event loop, deadlock', '<span class="xanh">Yes</span>', '<b>liveness</b>'],
    ['Loading data at startup', 'No — it starts over', '<b>startup</b>'],
    ['This Pod lost its own connection / briefly overloaded', 'Usually not', '<b>readiness</b>'],
    ['The shared database is down', '<span class="do">No</span>', 'Never liveness · weigh for readiness · always alert'],
  ], { fs: 18, kw: 470, hm: ['#404040', O, G] })}
<p class="cap" style="margin:0">Scenario <b>treo</b> (simulation, translated). Unplug fast, kill slowly. A stuck app ignores SIGTERM ⇒ <code>terminationGracePeriodSeconds: 5</code> on liveness, not the Pod’s 30. Exit 137 also = out of memory (6.2).</p>` },

  { t: 'What if…?', to: true, body: icards([
    ['sync', 'Readiness flaps', 'The Pod keeps entering and leaving the list. Raise <code>failureThreshold</code>, or readiness <code>successThreshold</code>.', O],
    ['fire', 'Slower than timeoutSeconds under load', 'A strict liveness kills the busiest Pod, its traffic moves to the others — then it is their turn. <b>Cascading failure.</b> Be generous.', R],
    ['rocket', 'The new version is never Ready', '<code>maxUnavailable: 0</code> ⇒ the rollout stalls, old Pods keep serving. It does <b>not</b> roll back by itself (2.2).', B],
    ['trash', 'The Pod is being deleted', 'Its endpoint is set <code>ready=false</code> whatever the probe says. Graceful shutdown: lesson 6.4.', N],
    ['server', 'The node dies', 'Its kubelet asks nothing any more. Rescheduling is the control plane’s and the Deployment’s job — not immediate.', '#666666'],
    ['warn', 'Trap: one block pasted twice', 'Same path + threshold for liveness and readiness ⇒ a Pod that needed a rest gets killed. Split <code>/livez</code>/<code>/readyz</code>; liveness more patient (30 vs 10 s).', R],
  ], 3) },

  { t: 'Try it on your kind cluster', body: two(
    sh(`$ node chay/k8s-6-1-probe/01-manifest.mjs
$ kubectl apply -f chay/k8s-6-1-probe/k8s/00-namespace.yaml
$ kubectl apply -f chay/k8s-6-1-probe/k8s/app-configmap.yaml
$ kubectl apply -f chay/k8s-6-1-probe/k8s/api-hong.yaml
$ kubectl -n bai-6-1 get pods -w          # Ctrl+C
$ kubectl -n bai-6-1 describe pod -l app=labflow-api-hong
$ kubectl -n bai-6-1 logs deploy/labflow-api-hong --previous`, { title: 'step 1 · make the loop — reference', sm: true }) +
    sh(`$ kubectl -n bai-6-1 delete deployment labflow-api-hong
$ kubectl apply -f chay/k8s-6-1-probe/k8s/api-tot.yaml
$ kubectl -n bai-6-1 rollout status deployment/labflow-api`, { title: 'step 2 · the fix — reference', sm: true }),
    sh(`$ POD=$(kubectl -n bai-6-1 get pods -l app=labflow-api \\
    -o jsonpath='{.items[0].metadata.name}')
$ kubectl -n bai-6-1 exec "$POD" -- \\
    wget -qO- http://127.0.0.1:3000/_lab/db-down
$ sleep 15; kubectl -n bai-6-1 get pods
$ kubectl -n bai-6-1 exec "$POD" -- \\
    wget -qO- -T 2 http://127.0.0.1:3000/_lab/treo
$ sleep 45; kubectl -n bai-6-1 get pods`, { title: 'step 3 · break one Pod — reference (excerpt)', sm: true }) +
    box('You should see (not run — no cluster)', '① RESTARTS climbing, CrashLoopBackOff; events <b>Unhealthy</b> + <b>Killing</b>. ② READY 0/1 during startup, then 1/1, RESTARTS 0. ③ db-down: READY 0/1, no restart. treo: RESTARTS +1, exit <b>137</b>.', 'lam')) },

  { t: 'cuongthai.com on one VPS — and at a company', body: two(
    box('Plain Docker Engine ≠ Kubernetes', 'A failing healthcheck only marks the container <b>unhealthy</b>; <code>restart:</code> acts when the process <b>exits</b>. A frozen app needs something else to act. (Corrects Observability 8.2.)', 'do2') +
    box('18/08/2026 · wrong Dockerfile, restart loop, 502 for ~7 min', 'On Kubernetes with <code>maxUnavailable: 0</code> + readiness the new Pod is never Ready ⇒ <b>the old Pod keeps serving</b>.', 'xanh') +
    box('02/07/2026 · half-built image, /api/v1/gifs 404', 'A <code>/readyz</code> returning 200 would <b>not</b> catch it — the post-deploy smoke test is still needed.', 'do2') +
    `<p class="cap" style="margin:0">One replica? Unplugging it <b>is</b> an outage — probes pay off with several replicas.</p>`,
    icards([
      ['git', 'Reviewed like code', 'Does liveness touch a dependency? Startup measured where?', B],
      ['list', 'Standard paths', '<code>/livez</code>, <code>/readyz</code>, one chart template for all.', O],
      ['chart', 'Alerts + runbook', 'Restarts, not-Ready. Events → previous log → exit code.', G],
      ['check', 'Only one probe?', 'Start with <b>readiness</b>. A wrong liveness is worse than none.', N],
    ], 1), 'r64') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Liveness vs readiness?', 'Failed liveness ⇒ the kubelet restarts the container. Failed readiness ⇒ the Service stops sending traffic, no restart. Readiness runs <b>all the time</b>, not once.'],
    ['1–2 yrs', 'CrashLoopBackOff, you suspect a probe. Check?', 'Describe: <b>Unhealthy</b> + <b>Killing</b> events; previous log and exit code; compare real startup with period × failureThreshold.'],
    ['1–2 yrs', 'A Java app takes 90 s to start. Probes?', 'startupProbe well above 90 s (e.g. 5 s × 36), responsive liveness, separate readiness — not a huge liveness failureThreshold.'],
    ['3+ yrs', 'Should readiness check the database?', 'It depends: a shared dependency down empties the Service. What can the app still serve? Timeout + alert; circuit breaker, cache, clear error.'],
  ], { kw: 110, fs: 22, hm: ['#404040', O, G] }) + box('Common mistakes', 'Deleting the Pod again and again without reading events · trusting exit code 0 · answering “always” or “never” about the database.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>Liveness kills</b>, <b>readiness unplugs</b> traffic, <b>startup</b> shields the startup phase</li>
<li>Defaults: check every <b>10 s</b>, <b>1 s</b> timeout, act after <b>3</b> consecutive failures</li>
<li>An app slower than the liveness window is killed forever — use <b>startupProbe</b></li>
<li>Liveness must not ask about anything a restart cannot fix</li>
<li>Readiness on a shared dependency can empty the Service at once — weigh it</li>
<li>Suspect a probe? Read the <b>events</b> first, not only the exit code</li>
</ul>
${box('Next', '<b>6.2 — Requests, limits and OOMKilled</b>: what a container asks for, what happens past the limit — and the other way to get exit code 137.', 'lam')}` },
]);
