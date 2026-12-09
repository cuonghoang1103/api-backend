/**
 * k8s-01-1 — Kubernetes · Chapter 1 · Lesson 1.1 "Pods: one or more containers" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s01-pods-and-kubectl.mjs › k8s-1-1-pod. YAML = chép nguyên tệp của bài (có trích đoạn).
 * Bảng/biểu đồ vòng đời, CrashLoopBackOff, restartPolicy, SIGTERM = số liệu đọc từ output 02-pod-lifecycle-sim.mjs và
 * 03-graceful-sigterm-server.mjs (output gốc in tiếng Việt ⇒ chỉ lấy số và cột tiếng Anh, không dán nguyên).
 */
import { lamDeck, yml, sql, sh, two, three, box, c, ic, icards, hub, cmp, layers, flow, steps, vsd } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-01-1', code: 'K8S 1.1', title: 'Pods: one or more containers', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Ranh giới một Pod: pause + 2 container + emptyDir dùng chung (theo sơ đồ của bài, labflow-sidecar-pod). */
const podHinh = () => {
  let s = `<svg viewBox="0 0 1110 360" width="1110" height="360" font-family="Arial">`;
  s += `<rect x="4" y="4" width="1102" height="352" rx="16" fill="#fffaf5" stroke="${O}" stroke-width="2"/>`;
  s += ic('server', { x: 20, y: 14, s: 24, m: N }) + `<text x="52" y="33" font-size="18" font-weight="800" fill="${N}">WORKER NODE · labflow-worker</text>`;
  s += `<rect x="24" y="50" width="760" height="290" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="3" stroke-dasharray="9 6"/>`;
  s += ic('pod', { x: 40, y: 60, s: 28, m: G }) + `<text x="76" y="82" font-size="21" font-weight="800" fill="#1f6b40">Pod labflow-sidecar-pod</text>`;
  s += `<text x="768" y="82" text-anchor="end" font-size="19" font-weight="700" fill="#1f6b40">one Pod IP: 10.244.1.18</text>`;
  // pause
  s += `<rect x="44" y="100" width="150" height="224" rx="10" fill="#fff" stroke="#888" stroke-width="2"/>`;
  s += `<text x="119" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#555">pause</text><text x="119" y="160" text-anchor="middle" font-size="15" fill="#666">(sandbox)</text>`;
  ['holds the', 'network + IPC', 'namespaces', 'open across', 'app restarts'].forEach((t, i) => { s += `<text x="119" y="${200 + i * 22}" text-anchor="middle" font-size="15" fill="#555">${t}</text>`; });
  // containers
  const ct = (x, w, t, img, l1, l2, m) => `<rect x="${x}" y="100" width="${w}" height="138" rx="10" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    ic('box', { x: x + 12, y: 112, s: 26, m }) + `<text x="${x + 46}" y="132" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 14}" y="162" font-size="16" fill="#333">${img}</text><text x="${x + 14}" y="186" font-size="15" fill="#555">${l1}</text><text x="${x + 14}" y="208" font-size="15" fill="#555">${l2}</text>`;
  s += ct(214, 266, 'labflow-api (main)', 'nginx:1.27 · listens on :80', 'own rootfs · own PID 1', 'writes /var/log/nginx', B);
  s += ct(498, 270, 'log-forwarder', 'busybox:1.36 · native sidecar', 'own rootfs · own PID 1', 'tails logs (readOnly: true)', N);
  // localhost band + volume
  s += `<rect x="214" y="246" width="554" height="28" rx="7" fill="#e8f0f8" stroke="${B}" stroke-width="1.5"/><text x="491" y="266" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">shared: 127.0.0.1 (localhost) · one port table · IPC</text>`;
  s += `<rect x="214" y="282" width="554" height="42" rx="8" fill="#fff3c4" stroke="${O}" stroke-width="2"/>`;
  s += ic('folder', { x: 226, y: 291, s: 24, m: N }) + `<text x="258" y="309" font-size="17" font-weight="700" fill="#7a3d12">emptyDir “shared-logs” → /var/log/nginx (dies with the Pod)</text>`;
  // legend right
  const leg = (y, m, h, lines) => `<text x="808" y="${y}" font-size="19" font-weight="800" fill="${m}">${h}</text>` + lines.map((t, i) => `<text x="808" y="${y + 26 + i * 24}" font-size="16.5" fill="#333">• ${t}</text>`).join('');
  s += leg(118, G, 'SHARED in a Pod', ['one IP, localhost, ports', 'IPC namespace', 'declared volumes']);
  s += leg(232, R, 'ISOLATED by default', ['root filesystem (image)', 'process list (PID 1 each)']);
  return s + '</svg>';
};

/* Biểu đồ CrashLoopBackOff — kịch bản B của 02-pod-lifecycle-sim.mjs. */
const backoff = () => {
  const d = [[2, 0, 0], [4, 1, 10], [16, 2, 20], [38, 3, 40], [80, 4, 80], [162, 5, 160], [324, 6, 300], [626, 7, 300]];
  const W = 1110, H = 290, x0 = 70, bw = 96, gap = (W - x0 - 20 - d.length * bw) / (d.length - 1), base = 215, k = 165 / 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="${x0 - 10}" y1="${base}" x2="${W - 10}" y2="${base}" stroke="#999" stroke-width="2"/>`;
  s += `<text x="${x0 - 16}" y="${base - 165}" text-anchor="end" font-size="15" fill="#777">300 s</text><line x1="${x0 - 10}" y1="${base - 165}" x2="${W - 10}" y2="${base - 165}" stroke="#ddd" stroke-dasharray="5 5"/>`;
  d.forEach(([t, r, w], i) => {
    const x = x0 + i * (bw + gap), h = Math.max(4, w * k), m = i === 0 ? G : w >= 300 ? R : O;
    s += `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="6" fill="${m}" opacity=".88"/>`;
    s += `<text x="${x + bw / 2}" y="${base - h - 8}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${w === 0 ? '0 s' : w + ' s'}</text>`;
    s += `<text x="${x + bw / 2}" y="${base + 24}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">t=${t}s</text>`;
    s += `<text x="${x + bw / 2}" y="${base + 46}" text-anchor="middle" font-size="15" fill="#666">RESTARTS=${r}</text>`;
  });
  s += `<text x="${x0}" y="${H - 6}" font-size="16" fill="#245077" font-weight="700">Every crash: exit=1 (Error) · Pod IP stays 10.244.1.18 · same node — CrashLoopBackOff never reschedules</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Pods and kubectl', bai: '1.1' }, [
  { cover: true, t: 'Pods:<br>one or more containers', sub: 'The smallest unit Kubernetes schedules —<br>and the place every debugging session ends.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why Kubernetes schedules <b>Pods</b>, not bare containers</li>
<li>Your first Pod manifest, read line by line</li>
<li>Init containers and <b>native sidecars</b> (stable 1.33)</li>
<li>Phases, container states, <b>CrashLoopBackOff</b>, graceful SIGTERM</li>
<li>Traps, the attacker’s angle, and a cuongthai.com reality check</li>
</ul>
${box('Analogy', 'The manager assigns a <b>kitchen station</b> (Pod) to a branch (node): one head chef, sometimes a sous-chef sharing the same countertop and phone extension.', '')}` },

  { t: 'One Pod = one IP, shared localhost, shared volumes', body: podHinh() + `<p style="margin:0;font-size:20px">The <b>pause</b> container is started first by containerd and does nothing but hold the namespaces — so the Pod keeps <b>the same IP</b> even if your app crashes five times.</p>` },

  { t: 'From Docker Compose to Pods: the first mental shift', body: cmp(['', 'Docker Compose', 'Kubernetes Pod'], [
    ['Unit you run', 'one container per service', 'a <b>Pod</b> of 1+ tightly coupled containers'],
    ['IP address', 'each container gets its own IP on a bridge network', '<b>one IP per Pod</b>, from the CNI plugin'],
    ['How neighbours talk', 'over the network by service name', 'containers in the Pod use <b>127.0.0.1</b>'],
    ['Ports', 'each container has its own port table', '<b>shared port table</b> ⇒ two containers on :80 = EADDRINUSE'],
    ['Files', 'named volumes', 'Pod-scoped volumes, e.g. <b>emptyDir</b>'],
    ['Scheduling', 'one host', 'the whole Pod lands <b>atomically</b> on one node'],
  ], { fs: 20, kw: 210, hm: ['#404040', O, G] }) + box('Who touches your Pod (Lesson 0.2)', 'kubectl → apiserver saves it with empty nodeName → scheduler writes <code>spec.nodeName</code> → kubelet asks containerd to create the pause sandbox and start every container.', 'lam') },

  { t: 'Your first Pod manifest: labflow-api-pod.yaml', body: two(
    yml(`apiVersion: v1
kind: Pod
metadata:
  name: labflow-api-pod
  namespace: labflow
  labels:
    app: labflow-api
    tier: backend`, { hl: [5] }) +
    box('Two meanings of “namespace”', '<b>Linux</b> namespaces (net, ipc, pid) isolate processes on one host. <code>metadata.namespace: labflow</code> is a <b>Kubernetes Namespace</b> — a logical folder for resources (Lesson 1.4).', 'lam'),
    yml(`spec:
  restartPolicy: Always
  terminationGracePeriodSeconds: 30
  containers:
    - name: labflow-api
      image: nginx:1.27
      ports:
        - name: http
          containerPort: 80
          protocol: TCP`, { hl: [2, 3, 6, 9] }) +
    `<p style="margin:0;font-size:20px">Highlighted lines = the four details on the next slide.</p>`) },

  { t: 'Four details inside spec — and one hard truth', body: icards([
    ['tag', 'image: nginx:1.27', 'Pinned. <code>:latest</code> breaks reproducibility and defaults to <code>imagePullPolicy: Always</code> — breaks local kind tests.', B],
    ['file', 'containerPort: 80', '<b>Documentation, not a firewall.</b> Tells humans, Services and tools the port; omitting it blocks nothing.', O],
    ['sync', 'restartPolicy: Always', 'Default. kubelet restarts the container process on the same node if it exits for any reason.', G],
    ['clock', 'terminationGracePeriodSeconds: 30', 'Default. Time between SIGTERM and SIGKILL when the Pod is stopped.', N],
  ], 2) + box('A bare Pod is mortal', 'Delete it, or lose labflow-worker, and <b>nothing recreates it</b>. restartPolicy only restarts containers inside an existing Pod. Production wraps Pods in a <b>Deployment</b> (2.1), <b>Job</b> (2.4) or <b>StatefulSet</b> (5.2).', 'do2') },

  { t: 'Same Pod or separate Pods? Ask one question', to: true, body: `
<div style="text-align:center;font-size:26px;font-weight:700;color:#245077;background:#eef4fa;border:2px solid ${B};border-radius:12px;padding:12px">“Must container B scale <b>1-to-1</b> with A and share the same machine, localhost or local disk?”</div>
${vsd(`<ul style="font-size:22px">
<li>Express API + PostgreSQL + Redis</li>
<li>4 API replicas vs 1 Postgres primary vs 1 Redis</li>
<li>different upgrade schedules</li>
<li>⇒ separate Pods connected by <b>Services</b> (3.1)</li></ul>`,
      `<ul style="font-size:22px">
<li>log forwarder tailing files in an <b>emptyDir</b></li>
<li>local proxy (e.g. Envoy) doing mTLS on 127.0.0.1</li>
<li>config/secret reloader writing to a shared volume</li>
<li>⇒ <b>same Pod</b>, as a sidecar</li></ul>`, '✗ NO → separate Pods', '✓ YES → same Pod')}
${box('Analogy', 'The sous-chef who must stand at the same countertop belongs to the station; the supplier across town does not.', '')}` },

  { t: 'Three container roles inside a Pod spec', body: cmp(['Role', 'Declared in', 'Start & stop order', 'Typical use'], [
    ['Init container', '<code>spec.initContainers</code> (no restartPolicy)', 'Runs in YAML order before the main containers; each must <b>exit 0</b> before the next.', 'prepare config, fix permissions, wait for a DNS/TCP dependency'],
    ['Native sidecar (1.33+)', '<code>spec.initContainers</code> + <code>restartPolicy: Always</code>', 'Starts in declaration order, <b>stays alive</b> with the main containers, <b>stops after</b> them.', 'log shipper, mTLS proxy, metrics adapter, DB auth proxy'],
    ['Main container', '<code>spec.containers</code>', 'Starts in parallel after the init entries; stops <b>before</b> native sidecars.', 'your app: labflow-api, Express, nginx'],
  ], { fs: 19, kw: 190, hm: ['#404040', B, O, G] }) + two(
    box('Why native sidecars were invented', '(1) <b>Startup race</b>: app started before the proxy listened. (2) <b>Stuck Jobs</b>: migration exited 0 but the sidecar ran forever.', 'do2'),
    box('One nuance', 'Without a <b>startupProbe</b> kubelet only waits for the sidecar <i>process</i> — not for the proxy to listen. Add one (Lesson 6.1).', 'lam')) },

  { t: 'labflow-sidecar-pod.yaml — the native sidecar', body: yml(`    - name: log-forwarder
      image: busybox:1.36
      restartPolicy: Always
      command:
        - sh
        - -c
        - "trap 'exit 0' TERM; tail -n +1 -F /var/log/nginx/access.log & wait"
      volumeMounts:
        - name: shared-logs
          mountPath: /var/log/nginx
          readOnly: true`, { sm: true, hl: [3, 7, 11] }) +
    `<p class="nho" style="margin:0">Excerpt: 2nd entry of <code>spec.initContainers</code>, right after <code>init-config</code>.</p>` + three(
    box('restartPolicy: Always', 'This one line turns an init container into a <b>native sidecar</b>.', 'xanh'),
    box('Why trap … & wait?', 'PID 1 <b>ignores SIGTERM</b> without a handler ⇒ 30 s hang, SIGKILL (137). <code>&amp; wait</code> lets <code>sh</code> catch TERM, exit 0.', 'do2'),
    box('readOnly: true', 'Least privilege inside one Pod: read logs, never tamper.', 'lam')) },

  { t: 'Startup and shutdown, second by second (simulation)', body: cmp(['t', 'phase', 'STATUS', 'READY', 'What happens'], [
    ['0 s', 'Pending', 'Pending', '0/2', 'saved in etcd, scheduled to labflow-worker'],
    ['1 s', 'Pending', 'Init:0/2', '0/2', 'pause sandbox created, IP 10.244.1.18'],
    ['4 s', 'Pending', 'Init:1/2', '0/2', 'init-config exited 0 (Completed)'],
    ['5 s', 'Pending', 'PodInitializing', '1/2', 'native sidecar log-forwarder started'],
    ['6 s', 'Running', 'Running', '2/2', 'main labflow-api (nginx:1.27) started'],
    ['11 s', 'Running', 'Terminating', '0/2', 'delete: deletionTimestamp set, IP removed from traffic'],
    ['12–13 s', 'Running', 'Terminating', '0/2', 'SIGQUIT to main first (nginx STOPSIGNAL), then SIGTERM to sidecar'],
    ['14 s', 'Deleted', 'Removed', '0/2', 'sandbox + emptyDir freed, Pod removed from etcd'],
  ], { fs: 18, kw: 80, hm: ['#404040', B, O, G, N] }) + box('Why READY 2/2 with 3 containers?', 'The classic init container ran once and exited ⇒ not counted. Only the native sidecar + main count. Note: STATUS shows <b>Terminating</b> while phase is still <b>Running</b>.', 'lam') },

  { t: 'Phase ≠ container state ≠ READY', body: layers([
      { t: 'Pod phase', s: '5 values only: Pending · Running · Succeeded · Failed · Unknown', i: 'pod', mau: G },
      { t: 'Container state', s: 'per container: Waiting (reason) · Running · Terminated (exitCode, reason)', i: 'box', mau: B },
      { t: 'Conditions', s: 'PodScheduled · Initialized · ContainersReady · Ready', i: 'check', mau: O },
    ]) + two(
    cmp(['Phase', 'Meaning'], [
      ['Pending', 'accepted; scheduling, pulling images or running init'],
      ['Running', 'bound, ≥ 1 container running/starting/<b>restarting</b>'],
      ['Succeeded', 'all exited 0, no restart'],
      ['Failed', 'all ended, ≥ 1 non-zero, no restart'],
      ['Unknown', 'state unreachable (dead kubelet)'],
    ], { fs: 18, kw: 110, hm: ['#404040', G] }),
    box('Not phases!', '<b>Terminating</b> and <b>CrashLoopBackOff</b> are display strings computed by kubectl (deletionTimestamp, waiting reason).', 'do2') +
    box('Running ≠ healthy', 'A Pod can be <b>Running</b> with READY <b>0/1</b> (failing readiness) or 1/2 (a crashing container). Always read READY and RESTARTS too.', 'lam'), 'r64') },

  { t: 'CrashLoopBackOff: restart now, then back off', body: backoff() + two(
    box('The rule', '1st crash: restart <b>immediately</b>. Then 10 → 20 → 40 → 80 → 160 → <b>300 s</b> cap. Waiting reason = CrashLoopBackOff.', ''),
    box('Reset', 'After <b>600 s</b> (10 min) of stable running the back-off timer resets — in the simulation at t=1526 s, RESTARTS=8.', 'xanh')) },

  { t: 'restartPolicy: what kubelet does when a container exits', to: true, body: cmp(['restartPolicy', 'exit 0', 'exit 1'], [
    ['Always', 'restart on the same node → Running', 'restart on the same node → Running (or CrashLoopBackOff)'],
    ['OnFailure', '<span class="xanh">no restart → Succeeded</span>', 'restart → Running (or CrashLoopBackOff)'],
    ['Never', '<span class="xanh">no restart → Succeeded</span>', '<span class="do">no restart → Failed</span>'],
  ], { fs: 22, kw: 200, hm: ['#404040', G, R] }) + flow([
    { t: 'Container exits', s: 'exit code 0 or non-zero', mau: N },
    { t: 'kubelet checks', s: 'the Pod’s restartPolicy', mau: B },
    { t: 'Restart in place', s: 'same Pod, same node, same IP', mau: G },
  ], { h: 110, fs: 21 }) + two(
    box('Exit code 137', '= 128 + 9 (SIGKILL): OOMKilled or killed after the grace period (Lesson 6.2).', 'do2'),
    box('Jobs', 'Batch Pods use <b>OnFailure</b> or <b>Never</b> so they can end in Succeeded.', 'lam')) },

  { t: 'Graceful SIGTERM: finish the booking, then exit', body: flow([
    { t: 'GET /readyz', s: 'HTTP 200', mau: G },
    { t: 'POST booking', s: 'in flight (300 ms)', mau: O },
    { t: 'SIGTERM', s: '/readyz → 503', mau: R },
    { t: 'Booking done', s: '200 · LAB-101 confirmed', mau: G },
    { t: 'exit 0', s: 'after 3233 ms < 30 s', mau: B },
  ], { h: 130, fs: 20 }) + two(
    sql(`process.on('SIGTERM', () => {
  shuttingDown = true;  // /readyz → 503
  server.close(() => {  // drain in-flight
    process.exit(0);
  });
});`, { lang: 'javascript' }) + `<p class="nho" style="margin:0">Core of <code>03-graceful-sigterm-server.mjs</code> (log lines omitted). Real run on the authoring machine.</p>`,
    vsd('<p style="margin:0;font-size:19px"><code>sh -c "npm start"</code> as PID 1 — SIGTERM stops at the wrapper.</p>',
        '<p style="margin:0;font-size:19px">Exec-form <code>CMD ["node","dist/server.js"]</code> <b>and</b> a SIGTERM handler (or tini). Otherwise: 30 s hang → SIGKILL 137.</p>', '✗ Trap', '✓ Fix')) },

  { t: 'On your kind cluster (after Lesson 0.1)', body: sh(`$ kubectl create namespace labflow --dry-run=client -o yaml | kubectl apply -f -
$ kubectl apply -f labflow-api-pod.yaml
$ kubectl apply -f labflow-sidecar-pod.yaml
$ kubectl get pods -n labflow -o wide
$ kubectl describe pod labflow-sidecar-pod -n labflow
$ kubectl exec -n labflow labflow-sidecar-pod -c labflow-api -- \\
    curl -s -o /dev/null -w "%{http_code}\\n" http://127.0.0.1:80/
$ kubectl logs -n labflow labflow-sidecar-pod -c log-forwarder
$ kubectl delete pod labflow-api-pod -n labflow`) + `<p style="margin:0;font-size:20px">Expected (not run in the lesson — no cluster on the authoring machine):</p>` + icards([
    ['check', 'READY', 'labflow-api-pod <b>1/1</b>, labflow-sidecar-pod <b>2/2</b>, both Running', G],
    ['list', 'Logs', 'curl prints <b>200</b>; log-forwarder shows “init-config done” + the GET / line', B],
    ['trash', 'Delete', 'labflow-api-pod is <b>gone for good</b> — nothing recreates it', R],
  ], 3) },

  { t: 'Classic traps and the attacker’s angle', body: cmp(['Trap', 'What really happens'], [
    ['Whole Compose stack in one Pod', 'Scale API to 3 ⇒ 3 separate Postgres with separate data; upgrading Express restarts the DB. Keep <b>one main process per Pod</b>.'],
    ['“STATUS Running = healthy”', 'Running only means bound + a container running or restarting. Read <b>READY</b>, <b>RESTARTS</b> and <code>describe</code>.'],
    ['Two containers on port 80', 'Shared port table ⇒ EADDRINUSE ⇒ CrashLoopBackOff. Changing <code>containerPort</code> alone changes nothing — change the app’s real listen port.'],
    ['Compromised sidecar', 'Shares 127.0.0.1 ⇒ can call “private” admin endpoints; writable volumes can be tampered; <code>hostNetwork</code>/<code>hostPID</code>/<code>privileged</code> break node isolation.'],
  ], { fs: 19, kw: 260, hm: ['#404040', R] }) + box('Defense', 'Few containers per Pod, pinned images, sidecar volumes <b>readOnly</b>, no shareProcessNamespace / hostNetwork / hostPID, non-root — enforced by Pod Security Standards (Lesson 8.3).', 'xanh') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Why Pods, and what do containers in a Pod share?', 'Co-scheduled, scale 1-to-1. Share network (IP, localhost, ports), IPC, declared volumes; separate rootfs and PID trees. pause holds the IP.'],
    ['~1 yr', 'Phase vs container state? Running with READY 0/1?', '5 phases vs Waiting/Running/Terminated. Running = bound + ≥ 1 container; readiness can still fail. Terminating is not a phase.'],
    ['1–2 yrs', 'Same Pod or not? What do native sidecars fix?', '1-to-1 helpers only. initContainers + restartPolicy: Always: ordered start, stop after main — no startup race, no stuck Jobs.'],
    ['3+ yrs', 'What happens on <code>kubectl delete pod</code>?', 'deletionTimestamp; endpoint removal and SIGTERM in parallel; main first, sidecars after; SIGKILL after 30 s. Pair with a preStop sleep.'],
  ], { kw: 100, fs: 18.5, hm: ['#404040', O, G] }) + box('Common mistake', '“A Pod is just a Docker container”, or putting the database in the API’s Pod “to save latency”.', 'do2') },

  { t: 'Summary', body: `
<ul>
<li>A Pod is the atomic scheduling unit: one IP, localhost, port table, IPC and declared volumes are shared</li>
<li>The pause container keeps the IP stable — but a bare Pod is <b>mortal</b>; controllers recreate Pods</li>
<li>Same Pod only for 1-to-1 helpers; init containers for setup, <b>native sidecars</b> for helpers that live alongside</li>
<li>Phase (5 values) ≠ container state ≠ READY; CrashLoopBackOff = 0 s, then 10 s … 300 s on the same node</li>
<li>Handle SIGTERM in your app as PID 1 so in-flight requests finish before the 30 s SIGKILL</li>
</ul>
${box('cuongthai.com, 18/08/2026', 'A bare Pod would have crash-looped just like the bad image did. What prevents a 502: <b>Deployment + readiness probe</b> (Ch. 2, 6) — or, on one VPS, a pre-push image check + smoke-test.', 'lam')}` },
]);
