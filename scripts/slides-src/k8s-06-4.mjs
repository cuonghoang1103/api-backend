/**
 * k8s-06-4 — Kubernetes · Chapter 6 · Lesson 6.4 "Disruption budgets and graceful shutdown" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s06-health-resources-and-scaling.mjs › k8s-6-4-pdb.
 * Lệnh + YAML + mã = chép NGUYÊN từ bài (trích đoạn ghi "excerpt"; dòng lệnh dài ngắt bằng "\"; mã app.mjs có chuỗi tiếng Việt
 * nên slide dùng bản Express + Prisma tiếng Anh của bài). Output 02/03/04/05/06/07 in TIẾNG VIỆT ⇒ slide vẽ lại bằng bảng/hình
 * tiếng Anh (số giữ nguyên, nhãn dịch), ghi "Vietnamese output translated"; 03/05/06/07 là MÔ PHỎNG (bài ghi rõ); 02/04 là tiến
 * trình thật trên máy soạn bài. Lệnh trên cụm kind bài ghi "not run" ⇒ terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-06-4', code: 'K8S 6.4', title: 'Disruption budgets and graceful shutdown', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const SV = (W, H) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
const MK = (id, m) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;

/* Xoá Pod ⇒ hai đường song song: dừng tiến trình (node) và rút traffic (control plane). */
const paths = () => {
  const W = 1110, H = 256;
  let s = SV(W, H) + `<defs>${MK('pa', N)}</defs>`;
  const bx = (x, y, w, h, m, t, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}14" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + w / 2}" y="${y + 30}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 54}" text-anchor="middle" font-size="14" fill="#444">${sub}</text>`;
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/>`;
  s += `<rect x="0" y="88" width="190" height="92" rx="13" fill="${B}" />`;
  s += `<text x="95" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Pod marked</text><text x="95" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">“being deleted”</text><text x="95" y="166" text-anchor="middle" font-size="13" fill="#e8f0f8">API server + grace period</text>`;
  s += `<path d="M190,120 C215,120 210,58 236,58" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/>`;
  s += `<path d="M190,150 C215,150 210,200 236,200" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#pa)"/>`;
  s += `<text x="242" y="16" font-size="15" font-weight="800" fill="${N}">PATH 1 · stop the process (on the Pod’s node)</text>`;
  const w1 = 196, g1 = 22;
  [['kubelet', 'grace clock starts (30 s)', N], ['preStop', 'if declared; clock runs', O], ['SIGTERM', '“please stop” → PID 1', B], ['SIGKILL', 'time is up — cannot refuse', R]]
    .forEach(([t, sub, m], i) => { const x = 240 + i * (w1 + g1); s += bx(x, 26, w1, 66, m, t, sub); if (i < 3) s += ar(x + w1 + 2, 59, x + w1 + g1 - 2, 59); });
  s += `<text x="242" y="158" font-size="15" font-weight="800" fill="${G}">PATH 2 · withdraw traffic (control plane, every node)</text>`;
  const w2 = 268, g2 = 24;
  [['EndpointSlice', 'ready=false, terminating=true', G], ['kube-proxy, Ingress', 'update their routes', G], ['new clients', 'go to other Pods', G]]
    .forEach(([t, sub, m], i) => { const x = 240 + i * (w2 + g2); s += bx(x, 168, w2, 66, m, t, sub); if (i < 2) s += ar(x + w2 + 2, 201, x + w2 + g2 - 2, 201); });
  s += `<text x="1100" y="252" text-anchor="end" font-size="15" font-weight="800" fill="${R}">in parallel — neither waits for the other</text>`;
  return s + '</svg>';
};

/* Cuộc đua: app đóng cổng lúc SIGTERM, bảng định tuyến bỏ Pod A trễ 1000 ms (số giả định của 03-cuoc-dua). */
const race = () => {
  const W = 1110, H = 212, x0 = 250, k = 0.28; // ms → px (0..3000)
  const X = (t) => x0 + t * k;
  let s = SV(W, H);
  const seg = (a, b, y, fill, stroke, txt, tc = '#333') => `<rect x="${X(a)}" y="${y}" width="${(b - a) * k}" height="30" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
    (txt ? `<text x="${(X(a) + X(b)) / 2}" y="${y + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="${tc}">${txt}</text>` : '');
  const lane = (y, title, sig) => {
    let t = `<text x="0" y="${y + 6}" font-size="17" font-weight="800" fill="${sig === 500 ? R : G}">${title}</text>`;
    t += `<text x="${x0 - 12}" y="${y + 36}" text-anchor="end" font-size="14" fill="#444">Pod A’s port</text>`;
    t += seg(0, sig, y + 16, `${G}33`, G, 'open') + seg(sig, 3000, y + 16, `${R}26`, R, '', R) + `<text x="${X(2600)}" y="${y + 36}" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">closed (SIGTERM)</text>`;
    t += `<text x="${x0 - 12}" y="${y + 70}" text-anchor="end" font-size="14" fill="#444">routes send to A</text>`;
    t += seg(0, 1500, y + 50, `${B}26`, B, 'yes') + seg(1500, 3000, y + 50, '#eee', '#bbb', 'no — dropped 1000 ms late', '#666');
    if (sig < 1500) t += `<rect x="${X(sig)}" y="${y + 12}" width="${(1500 - sig) * k}" height="72" fill="none" stroke="${R}" stroke-width="3" stroke-dasharray="6 4"/>`;
    return t;
  };
  s += lane(6, 'preStop 0 ms', 500);
  s += lane(104, 'preStop 1500 ms', 2000);
  s += `<text x="${X(1540)}" y="42" font-size="14" font-weight="800" fill="${R}">← gap: refused</text>`;
  [0, 500, 1500, 2000, 3000].forEach((t) => { s += `<text x="${X(t)}" y="${H - 2}" text-anchor="${t === 3000 ? 'end' : 'middle'}" font-size="13" fill="#666">${t} ms</text>`; });
  return s + '</svg>';
};

/* Ngân sách thời gian 45 s: preStop 5 · app xả ≤ 30 · biên an toàn · SIGKILL. */
const graceBar = () => {
  const W = 1110, H = 118, x0 = 10, k = 23.5; // s → px (0..46)
  const X = (t) => x0 + t * k;
  let s = SV(W, H);
  const seg = (a, b, m, t1, t2) => `<rect x="${X(a)}" y="30" width="${(b - a) * k}" height="50" fill="${m}22" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${(X(a) + X(b)) / 2}" y="52" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t1}</text>` +
    `<text x="${(X(a) + X(b)) / 2}" y="72" text-anchor="middle" font-size="13" fill="#444">${t2}</text>`;
  s += seg(0, 5, O, 'preStop', 'routes update');
  s += seg(5, 35, B, 'the app drains in-flight requests', 'at most DRAIN_TIMEOUT_MS = 30 s (the app’s own limit) ⇒ exit(1) at 35 s');
  s += seg(35, 45, '#777777', 'margin', 'kubelet waits');
  s += `<line x1="${X(45)}" y1="18" x2="${X(45)}" y2="92" stroke="${R}" stroke-width="4"/><text x="${X(45)}" y="14" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">SIGKILL</text>`;
  [0, 5, 35, 45].forEach((t) => { s += `<text x="${X(t)}" y="108" text-anchor="middle" font-size="14" fill="#666">${t}s</text>`; });
  s += `<text x="${X(0)}" y="18" font-size="14" font-weight="700" fill="#555">terminationGracePeriodSeconds: 45 — the clock starts BEFORE preStop</text>`;
  return s + '</svg>';
};

/* 07-drain: 5 kịch bản drain worker1 (pod-1, pod-2); 200 = cho đuổi, 429 = từ chối, retry 5 s, timeout 60 s. */
const drains = () => {
  const W = 1110, H = 266, x0 = 300, x1 = 790, k = (x1 - x0) / 60;
  const X = (t) => x0 + t * k;
  let s = SV(W, H);
  const ok = (t, y, dy) => `<circle cx="${X(t)}" cy="${y + dy}" r="8" fill="${G}"/>`;
  const no = (t, y, dy) => `<rect x="${X(t) - 4}" y="${y + dy - 6}" width="8" height="12" fill="${R}"/>`;
  const lane = (i, title, sub, ev, res, m) => {
    const y = 14 + i * 46;
    let t = `<text x="0" y="${y + 14}" font-size="16" font-weight="800" fill="#333">${title}</text><text x="0" y="${y + 33}" font-size="13" fill="#666">${sub}</text>`;
    t += `<line x1="${x0}" y1="${y + 16}" x2="${x1}" y2="${y + 16}" stroke="#ddd" stroke-width="2"/>`;
    ev.forEach(([tt, p, kind]) => { t += (kind ? ok : no)(tt, y, p === 1 ? 9 : 23); });
    return t + `<text x="${x1 + 20}" y="${y + 24}" font-size="15" font-weight="700" fill="${m}">${res}</text>`;
  };
  const all429 = [];
  for (let t = 0; t <= 60; t += 5) all429.push([t, 1, 0], [t, 2, 0]);
  s += lane(0, 'minAvailable 2 · 3 replicas', 'pdb.yaml', [[0, 1, 1], [0, 2, 0], [5, 2, 0], [10, 2, 0], [15, 2, 0], [20, 2, 1]], '✓ done at 20 s', G);
  s += lane(1, 'maxUnavailable 0', 'pdb-ket.yaml', all429, '✗ FAILED at 60 s, 2 Pods left', R);
  s += lane(2, 'minAvailable 2 · 2 replicas', 'replicas=2 (HPA at its floor)', all429, '✗ FAILED at 60 s, 2 Pods left', R);
  s += lane(3, 'app broken · IfHealthyBudget', 'broken=1 (default policy)', all429, '✗ FAILED at 60 s, 2 Pods left', R);
  s += lane(4, 'app broken · AlwaysAllow', 'pdb-cho-duoi-pod-hong.yaml', [[0, 1, 1], [0, 2, 1]], '✓ done at 0 s', G);
  [0, 20, 40, 60].forEach((t) => { s += `<text x="${X(t)}" y="${H - 8}" text-anchor="middle" font-size="13" fill="#666">${t}s</text>`; });
  s += `<text x="${x1 + 20}" y="${H - 8}" font-size="13" fill="#666">● 200 evicted · ▮ 429 refused</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — Health, resources, scaling', bai: '6.4' }, [
  { cover: true, t: 'Disruption budgets and<br>graceful shutdown', sub: 'Every Pod gets shut down eventually: do it gently,<br>and never too many at once.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Explain what happens, <b>in parallel</b>, when a Pod is deleted</li>
<li>Write a <b>SIGTERM handler</b> that finishes in-flight requests — and the keep-alive part people forget</li>
<li>Set <b>preStop</b> and the <b>grace period</b> as one time budget</li>
<li>Write a <b>PodDisruptionBudget</b> and explain why a <b>drain</b> is stuck</li>
<li>Know what a PDB does <b>not</b> protect you from</li>
</ul>
${box('Key idea', 'Two different questions: <b>does one Pod stop gently?</b> (SIGTERM, preStop, grace) and <b>how many may stop at once?</b> (PDB).', 'lam')}` },

  { t: 'Two different questions', body: `
<p style="margin:0">A cook finishing a shift does not drop the pan halfway: stop taking tickets, finish the dish, leave. That is about <b>one person</b>. The manager’s matter: when one kitchen area is repainted, cooks can be asked to move — but <b>at least two</b> must be cooking at all times.</p>
${icards([
    ['user', 'One Pod stops — do its requests survive?', 'Graceful shutdown: <b>SIGTERM</b>, <b>preStop</b>, <b>grace period</b>. Owned by whoever writes the app and the manifest. Without it, every update drops a few requests.', B],
    ['shield', 'Maintenance — how many may stop at once?', '<b>PodDisruptionBudget</b>. Owned by the manifest author and the cluster operator. Without it, one maintenance command can take most replicas at once.', G],
  ], 2)}
${box('Already covered', 'API 12.7 and OS 17.2: on SIGTERM stop taking new work, finish what is in flight, close resources, exit 0. Here: <b>who sends the signal, when the Pod leaves the traffic list, preStop, the grace period, PDB</b>.', 'lam')}` },

  { t: 'Deleting a Pod starts two things in parallel', body: `
${paths()}
${two(box('Removed because it is being deleted', 'Not because readiness fails: a terminating endpoint <b>always</b> has ready=false. It does not vanish at once — <code>serving</code> still says whether it can answer.', 'lam'),
    box('Open connections stay', 'Only <b>new</b> clients move once routes update; connections already open stay on the old Pod. CoreDNS is not involved: the Service name keeps the same virtual IP.', 'do2'))}` },

  { t: 'SIGTERM: your app has to hear it', body: `
${cmp(['02-tat-em.mjs — real process', 'NEW request after SIGTERM', 'IN-FLIGHT request', 'process ends'], [
    ['A · no SIGTERM handler', '<span class="do">ECONNREFUSED</span>', '<span class="do">ECONNRESET</span> (cut)', 'code=null signal=SIGTERM'],
    ['B · handler, work shorter than grace', '<span class="do">ECONNREFUSED</span>', '<span class="xanh">HTTP 200</span>', '<b>code=0</b> — drained'],
    ['C · handler, work 5 s &gt; grace 2 s', '<span class="do">ECONNREFUSED</span>', '<span class="do">ECONNRESET</span> after SIGKILL', 'code=null signal=SIGKILL'],
  ], { fs: 18, kw: 300, hm: ['#404040', R, G, B] })}
<p class="cap" style="margin:0"><code>node chay/k8s-6-4-pdb/02-tat-em.mjs</code> — plays the kubelet: SIGTERM mid-request, SIGKILL when grace ends. Vietnamese output translated. All three refuse new connections — remember that for the race.</p>
${icards([
    ['warn', 'PID 1 ignores SIGTERM', 'Linux does not apply the default “die” to PID 1: no handler ⇒ ignored, the Pod waits the whole grace period, then SIGKILL.', R],
    ['term', 'Shell or npm in front', 'The signal may never reach Node. Call <code>["node", "/app/server.mjs"]</code> directly (Node 17.3).', O],
    ['bolt', 'Not always SIGTERM', 'An image may set another STOPSIGNAL (postgres: SIGINT, 5.3). Native sidecars are signalled after main containers stop.', B],
  ], 3)}` },

  { t: 'An Express + Prisma shutdown skeleton', body: two(
    sql(`let draining = false;
app.use((req, res, next) => {
  if (draining) res.set('Connection', 'close');
  next();
});
app.use('/api', apiRouter);
process.on('SIGTERM', () => {
  if (draining) return;
  draining = true;
  setTimeout(() => process.exit(1), DRAIN_TIMEOUT_MS).unref();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});`, { lang: 'javascript', hl: [3, 10, 11, 12] }) + `<p class="cap" style="margin:0">Excerpt — not run in the lesson (needs an app + database); demos 02 and 04 ran the same HTTP behaviour. <code>const server = app.listen(3000)</code> omitted.</p>`,
    icards([
      ['link', 'Flag + middleware first', 'While draining, replies carry <b>Connection: close</b>. Placed after the routes, it never runs.', B],
      ['clock', 'Your own drain limit', 'A busy connection keeps <code>server.close()</code> waiting. When the limit fires: exit 1, <code>$disconnect()</code> never runs — alert.', O],
      ['db', 'HTTP first, DB second', 'Reversed, in-flight requests lose their DB. Spring Boot: <code>server.shutdown=graceful</code>.', G],
    ], 1), 'r64') },

  { t: 'The race: the door closes before clients move', body: `
${race()}
${two(cmp(['03-cuoc-dua.mjs', 'requests', '200', 'refused'], [
    ['preStop 0 ms', '60', '50', '<b class="do">10</b>'], ['preStop 1500 ms', '60', '60', '<b class="xanh">0</b>'],
  ], { fs: 20, kw: 190, hm: ['#404040', B, G, R] }) + `<p class="cap" style="margin:0">Simulation: two real Node servers; the “route table” drops Pod A <b>1000 ms late</b> (an assumption, not a real cluster’s delay). One run, macOS arm64, Node 26.8.1. Translated.</p>`,
    box('“Add a preStop sleep of a few seconds”', 'Delaying SIGTERM longer than the route delay keeps the port open and serving while routes catch up ⇒ <b>no errors</b>. The app shut down “by the book” and still lost 10 of 60 without it.', 'xanh'), 'r46')}` },

  { t: 'preStop: work done before the signal arrives', body: two(
    yml(`spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      command: ["node", "/app/server.mjs"]
      lifecycle:
        preStop:
          sleep: { seconds: 5 }`, { hl: [6, 7, 8] }) + `<p class="cap" style="margin:0">labflow-api.yaml, excerpt (Pod template). Five seconds is a starting point — measure (kind step 2).</p>` +
    cmp(['Kind', 'What it does', 'Notes'], [
      ['sleep', 'The kubelet waits N seconds', '1.29 added, on by default 1.30, stable 1.34; nothing needed in the image'],
      ['exec', 'Runs a command in the container', '<code>["sleep","5"]</code> needs a sleep binary — distroless has none'],
      ['httpGet', 'Calls an HTTP path', 'When the app needs advance notice'],
    ], { fs: 17, kw: 90, hm: ['#404040', B, G] }),
    icards([
      ['x', 'A failing hook kills', 'The container is killed; a <b>FailedPreStopHook</b> event is recorded.', R],
      ['sync', 'At least once', 'It can occasionally run <b>twice</b> — its work must be safe to repeat.', O],
      ['clock', 'Grace 0 ⇒ no hook', 'With a grace period of 0 the hook does not run at all.', B],
    ], 1), 'r64') },

  { t: 'The grace period is one time budget', body: `
${graceBar()}
${cmp(['Scenario', 'grace', 'preStop', 'app needs', 'drain limit', 'Outcome (05-dong-thoi-gian.mjs — simulation, translated)'], [
    ['default', '45 s', '5 s', '8 s', '30 s', '<span class="xanh">t=13 s app done, exits — nothing lost</span>'],
    ['long request', '45 s', '5 s', '50 s', '30 s', '<span class="do">t=35 s app over its limit, exit 1 — CUT</span>'],
    ['preStop too long', '45 s', '60 s', '8 s', '30 s', '<span class="do">t=45 s hook abandoned, +2 s; t=47 s SIGKILL — CUT</span>'],
    ['raise only grace', '65 s', '5 s', '50 s', '30 s', '<span class="do">t=35 s still CUT by the app’s own limit</span>'],
    ['raise both', '65 s', '5 s', '50 s', '55 s', '<span class="xanh">t=55 s done — nothing lost</span>'],
  ], { fs: 16, kw: 170, hm: ['#404040', B, O, N, G, R] })}
${two(box('Two clocks — the first to ring cuts', 'Rule: <b>grace ≥ preStop + drain limit + margin</b>; in a cluster set <code>DRAIN_TIMEOUT_MS</code> too.', 'lam'),
    box('Trap: --grace-period=0 --force', 'Deletes without confirming the process stopped — a StatefulSet may get two writers.', 'do2'))}` },

  { t: 'Keep-alive: server.close() may not be enough', body: two(
    cmp(['04-keepalive.mjs (real)', 'request 1 (in flight)', 'request 2 (sent after)', 'exit after SIGTERM'], [
      ['A · only server.close()', '200 · keep-alive', '<b class="do">200 on the OLD connection</b>', 'code 0 after <b>6.3 s</b>'],
      ['B · + Connection: close', '200 · <b>close</b>', 'ECONNREFUSED (1 server only)', 'code 0 after <b>0.3 s</b>'],
    ], { fs: 17, kw: 200, hm: ['#404040', B, O, G] }) + `<p class="cap" style="margin:0">Node v26.8.1, one run — other versions may differ; run it yourself. Translated.</p>` +
    box('A: the “closed” server keeps serving', 'Keep-alive reuses one connection for many requests. A client that keeps sending leaves hardly any idle moment ⇒ the app may only exit at its <b>drain limit</b>. B: “hang up after this one” ⇒ the client opens a new connection.', 'do2'),
    icards([
      ['server', 'Demo, 1 server', 'New connection → the only port is closed → ECONNREFUSED. Not a flaw of B.', R],
      ['net', 'Cluster, 3 Pods', 'Client reconnects to the Service → routes already dropped A (preStop) → <b>B or C</b> answers.', G],
      ['link', 'WebSocket, SSE, workers', 'Never end by themselves: the app closes them. BullMQ: <code>await worker.close()</code>.', O],
    ], 1), 'r64') },

  { t: 'Voluntary disruptions and the drain command', to: true, body: icards([
    ['user', 'Voluntary — someone chose it', 'Draining a node to patch or upgrade it, deleting a Pod, editing the Deployment’s Pod template.', B],
    ['fire', 'Involuntary — an accident', 'Hardware failure, kernel panic, a node short of resources evicting Pods.', R],
  ], 2) + two(
    steps(['<code>kubectl drain</code> <b>cordons</b> the node — no new Pods there', 'One <b>Eviction</b> request per Pod — the API server finds the PDB', '<b class="xanh">200</b> allowed — graceful delete, replacement elsewhere', '<b class="do">429</b> not now — would break the budget; kubectl retries', '<b>500</b> misconfiguration — e.g. two PDBs on one Pod']),
    box('Drain needs extra flags', '<code>--ignore-daemonsets</code> — DaemonSet Pods are recreated at once.<br><code>--delete-emptydir-data</code> — scratch data is <b>lost</b>.<br>Bare Pods need <code>--force</code> and are not rebuilt.', 'do2'), 'r64') },

  { t: 'PDB: how much you may be short', body: two(
    yml(`apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-6-4
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: labflow-api }`, { hl: [7, 8, 9] }) +
    cmp(['Field', 'Meaning'], [
      ['selector', 'Picks Pods by <b>label</b> — not the Deployment'],
      ['minAvailable', 'At least this many <b>healthy</b> (Ready) Pods remain'],
      ['maxUnavailable', 'At most this many missing — follows the HPA’s count'],
    ], { fs: 18, kw: 150, hm: ['#404040', G] }),
    cmp(['replicas', 'min 2', 'min 50%', 'maxUnav 1', 'maxUnav 30%'], [
      ['1', '<b class="do">0</b>', '0', '1', '1'], ['2', '<b class="do">0</b>', '1', '1', '1'], ['3', '1', '1', '1', '1'],
      ['4', '2', '2', '1', '2'], ['7', '5', '3', '1', '<b class="do">3</b>'], ['10', '8', '5', '1', '3'],
    ], { fs: 18, kw: 90, hm: ['#404040', G, G, B, B] }) +
    `<p class="cap" style="margin:0"><code>06-lam-tron.mjs</code> — Pods that may be evicted at once (all healthy); arithmetic per the docs, translated.</p>` +
    box('Percentages round UP', '7 replicas, maxUnavailable 30% = 2.1 ⇒ <b>3</b>: you lose more than 30%. 1–2 replicas with minAvailable 2 ⇒ <b>nothing</b> can be evicted. Use only one of the two fields; bare Pods: integer minAvailable only.', 'do2'), 'r46') },

  { t: 'Draining in the simulator: flows, or sticks', body: `
${drains()}
${two(box('Trap: “the stricter, the safer”', '<code>maxUnavailable: 0</code> or minAvailable = replicas forbids <b>every</b> voluntary eviction: drains never finish, patches wait. Keep replicas (and minReplicas) <b>at least 1 above</b> what the PDB demands.', 'do2'),
    yml(`spec:
  minAvailable: 2
  unhealthyPodEvictionPolicy: AlwaysAllow
  selector:
    matchLabels: { app: labflow-api }`, { sm: true, hl: [3] }) + `<p class="cap" style="margin:0">Broken Pods serve nobody yet stay “protected” under the default <b>IfHealthyBudget</b>. AlwaysAllow (stable 1.31, recommended) lets not-Ready Pods go.</p>`, 'r46')}
<p class="cap" style="margin:0"><code>07-drain.mjs</code> — simulation (2 Pods on worker1, replacement Ready after 20 s, retry 5 s, timeout 60 s); Vietnamese output translated.</p>` },

  { t: 'What a PDB does NOT stop', body: cmp(['What happens', 'Does the PDB stop it?', 'What actually handles it'], [
    ['Deployment rolling update', '<span class="do">No</span> (missing Pods still count against the budget)', 'The Deployment’s maxUnavailable, maxSurge (2.2)'],
    ['kubectl delete pod / delete the Deployment', '<span class="do">No</span>', 'Permissions (8.1), review'],
    ['kubectl drain --disable-eviction', '<span class="do">No</span> — deletes directly, bypasses PDBs', 'Forbid it in the runbook'],
    ['Node loses power or breaks', '<span class="do">No</span>', 'Several replicas spread over several nodes'],
    ['Node memory hits the hard eviction threshold', '<span class="do">No</span>', 'Correct requests/limits (6.2)'],
    ['The new version is buggy', '<span class="do">No</span>', 'Readiness + maxUnavailable: 0 + rollback'],
  ], { fs: 18, kw: 380, hm: ['#404040', R, G] }) + two(yml(`topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: kubernetes.io/hostname
    whenUnsatisfiable: ScheduleAnyway`, { sm: true }),
    box('Spread across nodes', 'All three replicas on one machine ⇒ no PDB helps when it dies. <b>ScheduleAnyway</b>: try to spread, schedule even if you cannot.', 'lam')) },

  { t: 'What if…, and the attacker’s view', body: `
${icards([
    ['clock', 'A request longer than grace', 'Raise <b>both</b>: DRAIN_TIMEOUT_MS covers the longest request; grace ≥ preStop + drain + margin (50 s ⇒ 55 / 65). Better: a background job.', O],
    ['db', 'PostgreSQL on a local volume', 'After a drain the new Pod may sit <b>Pending</b>: the disk stayed on the old node (kind default).', B],
    ['box', 'No room for the replacement', 'Stays Pending, never Ready ⇒ the drain sticks even with a correct PDB.', N],
    ['door', 'A drain is abandoned', 'The node stays cordoned. Remember <code>kubectl uncordon</code>.', G],
    ['fire', '429 during an emergency', 'Stop the automation; find why replacements are not Ready. Direct delete = last step, by someone accountable.', R],
    ['eye', 'Attacker / careless colleague', 'Rights to create PDBs + <code>maxUnavailable: 0</code> jams every drain; rights to delete Pods walk around it. Least privilege, PDBs in Git, alert on 0 allowed too long.', R],
  ], 3)}` },

  { t: 'Try it on your kind cluster', body: two(
    sh(`$ kubectl apply -f chay/k8s-6-4-pdb/k8s/00-namespace.yaml
$ kubectl create configmap labflow-api-code -n bai-6-4 \\
    --from-file=chay/k8s-6-4-pdb/app/server.mjs
$ kubectl apply -f chay/k8s-6-4-pdb/k8s/labflow-api.yaml
$ kubectl apply -f chay/k8s-6-4-pdb/k8s/pdb.yaml
$ kubectl rollout status deployment/labflow-api -n bai-6-4
$ kubectl get pdb -n bai-6-4`, { title: 'step 1 · app + PDB (one file at a time) — reference', sm: true }),
    sh(`$ kubectl delete pod khach -n bai-6-4
$ NODE=TEN-WORKER-CUA-BAN
$ kubectl drain "$NODE" --ignore-daemonsets \\
    --delete-emptydir-data --timeout=120s
$ kubectl get pods -n bai-6-4 -o wide
$ kubectl uncordon "$NODE"`, { title: 'step 4 · drain — reference', sm: true })) +
    sh(`$ kubectl run khach -n bai-6-4 --image=busybox:1.36 --restart=Never \\
    -- sh -c 'while true; do wget -q -T 2 -O /dev/null http://labflow-api/ || echo LOI; sleep 0.1; done'
$ kubectl rollout restart deployment/labflow-api -n bai-6-4
$ kubectl logs khach -n bai-6-4`, { title: 'step 2 · requests during an update (LOI = error) — reference, excerpt', sm: true }) +
    box('You should see (not run — no cluster)', '① ALLOWED DISRUPTIONS = <b>1</b>, three Pods 1/1 (needs 1.30+). ② No or almost no LOI; without lifecycle maybe a few. ③ Terminating endpoint: ready false, serving true, terminating true. ④ Pods move to the other worker. ⑤ <code>pdb-ket.yaml</code>: ALLOWED 0, drain times out — uncordon.', 'lam') },

  { t: 'cuongthai.com on one VPS — and at a company', body: two(
    box('Graceful shutdown is useful right away', '<code>docker stop</code> and Compose send a stop signal, wait (<b>10 s</b> default, <code>stop_grace_period</code>), then SIGKILL. A PDB is meaningless on one machine: there is nowhere to move Pods.', 'lam') +
    box('06/07/2026 · two deploys raced', 'Backend <b>Exited (137)</b> + an orphan container. A Deployment holds one desired state, so two scripts do not yank containers.', 'do2') +
    box('18/08/2026 · broken image, ~7 min of 502', 'PDB + graceful shutdown would <b>not</b> help; readiness + <code>maxUnavailable: 0</code> would.', 'do2') +
    box('At a company: “drain stuck” runbook', '<code>kubectl get pdb -A</code> → <code>describe pdb</code> → which Pods are not Ready, and why → room on nodes → who may decide to override. Developers: read-only on prod, no delete or drain.', ''),
    icards([
      ['git', 'Same folder, in Git', 'PDB + shutdown settings next to the Deployment; CI or GitOps (7.2).', B],
      ['layers', 'dev ≠ prod', 'dev: 1 replica, no PDB. staging/prod: several replicas + PDBs.', O],
      ['sync', 'Scheduled upgrades', 'Drain node by node; first check which PDBs allow 0.', G],
    ], 1), 'r64') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'What happens when you delete a Pod?', 'In parallel: endpoint ready=false; kubelet runs preStop, sends SIGTERM, SIGKILL when grace expires. Not “removed from the list first”.'],
    ['Fresher', 'Graceful app, deploy still drops requests?', 'A race between closing the port and updating routes ⇒ preStop sleep + keep-alive handling; preStop counts inside the grace period.'],
    ['1–2 yrs', 'A node drain never finishes?', 'PDB allowed disruptions; replacements Ready or Pending? Broken Pods block under IfHealthyBudget. Not <code>--disable-eviction</code> first.'],
    ['3+ yrs', 'Upgrade a cluster without downtime?', 'Replicas across nodes, a PDB leaving one Pod free, graceful shutdown, spare room, node groups one at a time, watch errors. A PDB is no availability guarantee.'],
  ], { kw: 110, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', 'Forgetting preStop inside the grace period · raising only grace · “the stricter the PDB, the safer” · <code>--grace-period=0 --force</code> as a fix.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Deleting a Pod stops the process and withdraws traffic <b>in parallel</b>; neither waits</li>
<li>The app must handle <b>SIGTERM</b> and be the process that receives it; mind keep-alive</li>
<li>A <b>preStop sleep</b> of a few seconds covers the route update delay</li>
<li><b>Grace ≥ preStop + drain limit + margin</b> — long requests need both raised</li>
<li>A <b>PDB</b> guards only the eviction path — not rollouts, deletion or dead machines</li>
<li>A PDB allowing <b>0</b> disruptions jams drains: leave at least one Pod free to move</li>
</ul>
${box('Next', '<b>Chapter 7 · 7.1 — Helm charts</b>: inspect and install ready-made charts, then write one for LabFlow — values, hooks, upgrade and rollback.', 'lam')}` },
]);
