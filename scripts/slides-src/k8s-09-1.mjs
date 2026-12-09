/**
 * k8s-09-1 — Kubernetes · Chapter 9 · Lesson 9.1 "Debugging Pending, CrashLoopBackOff, ImagePullBackOff" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s09-observability-and-debugging.mjs › k8s-9-1-go-loi.
 * Output 01-manifest (tên tệp/đối tượng + Secret --dry-run=client thật) chép nguyên (chuỗi base64 dài rút gọn, có ghi "shortened").
 * Chương trình 02 (mã thoát đo thật), 03 (back-off), 04 (bộ phân loại), 05 (bộ lọc node) in TIẾNG VIỆT ⇒ vẽ lại thành bảng/hình
 * tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh trên cụm kind bài ghi "Not run" ⇒ terminal nhãn "reference",
 * kết quả mong đợi lấy đúng câu "you should see" của bài. Mật khẩu chỉ là giá trị giả của bài (mat-khau-gia).
 */
import { lamDeck, sh, yml, two, box, c, ic, icards, cmp, layers, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-09-1', code: 'K8S 9.1', title: 'Debugging Pending, CrashLoopBackOff, ImagePullBackOff', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const REF = 'reference — kind cluster (not run in the lesson)';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
/* nhiều dòng chữ trong SVG */
const tl = (x, y, lines, { fs = 16, fw = 400, fill = '#333', anc = 'middle', lh = 1.22, mono = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${fs}" font-weight="${fw}" fill="${fill}"${mono ? ' font-family="Menlo,monospace"' : ''}>` +
  lines.map((l, k) => `<tspan x="${x}" dy="${k ? fs * lh : 0}">${l}</tspan>`).join('') + '</text>';

/* Sáu chặng của một Pod sau kubectl apply — mỗi chặng một chủ, một kiểu kẹt. */
const stages = () => {
  const W = 1110, H = 262, n = 6, gap = 16, bw = (W - gap * (n - 1)) / n;
  const st = [
    ['0', ['API server', 'accepts'], ['permissions, rules', '→ etcd'], ['command error /', 'Deployment, no Pods'], B],
    ['1', ['Scheduler', 'picks a node'], ['kube-scheduler', 'filters nodes'], ['Pending'], B],
    ['2', ['kubelet', 'prepares'], ['volumes +', 'image pull'], ['ErrImagePull →', 'ImagePullBackOff'], O],
    ['3', ['Create the', 'container'], ['env vars,', 'start command'], ['CreateContainer-', 'ConfigError'], O],
    ['4', ['Run'], ['the process', 'keeps going'], ['CrashLoopBackOff'], R],
    ['5', ['Ready'], ['readinessProbe', 'passes'], ['Running,', 'READY 0/1'], G],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('s91')}</defs>`;
  st.forEach(([k, t, d, f, m], i) => {
    const x = i * (bw + gap), cx = x + bw / 2;
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="150" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.2"/>`;
    s += `<circle cx="${x + 24}" cy="26" r="15" fill="${m}"/><text x="${x + 24}" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${k}</text>`;
    s += tl(cx + 10, 62, t, { fs: 18, fw: 800, fill: m });
    s += tl(cx, 116, d, { fs: 14.5, fill: '#555' });
    if (i < n - 1) s += `<line x1="${x + bw - 1}" y1="77" x2="${x + bw + gap - 2}" y2="77" stroke="${N}" stroke-width="2.6" marker-end="url(#s91)"/>`;
    s += `<line x1="${cx}" y1="154" x2="${cx}" y2="176" stroke="${R}" stroke-width="2" stroke-dasharray="4 3"/>`;
    s += `<rect x="${x + 4}" y="178" width="${bw - 8}" height="${f.length > 1 ? 58 : 40}" rx="9" fill="#fdf0ee" stroke="${R}" stroke-width="1.8"/>`;
    s += tl(cx, 202 - (f.length > 1 ? 4 : 0), f, { fs: 14.5, fw: 700, fill: '#a52a1d', mono: true });
  });
  s += `<text x="0" y="257" font-size="15" fill="#777">stuck here ⇒ STATUS you will see (red) · ask the owner of the stage where it stopped</text>`;
  return s + '</svg>';
};

/* Cây quyết định: dừng ở câu "trúng" đầu tiên. */
const tree = () => {
  const W = 1110, H = 456, qw = 560, bh = 58, gy = 18, bx = 650, bw = W - bx;
  const q = [
    ['1 · Is there a Pod at all?', 'no', 'describe deployment → replicaset', 'quota, admission — ReplicaSet Events', '#404040'],
    ['2 · Does the Pod have a node? (NODE, -o wide)', 'no', 'PENDING branch', 'Events: FailedScheduling', B],
    ['3 · STATUS about the image?', 'yes', 'IMAGE branch', 'ErrImagePull · ImagePullBackOff · InvalidImageName', O],
    ['4 · CreateContainerConfigError / long ContainerCreating?', 'yes', 'PREPARATION branch', 'Events name the missing config or volume', P],
    ['5 · CrashLoopBackOff, Error, RESTARTS growing?', 'yes', 'RAN-THEN-DIED branch', 'Last State first, then logs --previous', R],
    ['6 · Running but not all containers READY?', 'yes', 'readinessProbe', 'Events: Unhealthy (lesson 6.1)', G],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('t91')}${MK('t92', '#888')}</defs>`;
  q.forEach(([t, ans, br, sub, m], i) => {
    const y = i * (bh + gy);
    s += `<rect x="1" y="${y}" width="${qw}" height="${bh}" rx="10" fill="#fff" stroke="#8a8a8a" stroke-width="2"/>`;
    s += `<text x="16" y="${y + 36}" font-size="${t.length > 46 ? 17 : 18.5}" font-weight="700" fill="#333">${t}</text>`;
    s += `<line x1="${qw + 2}" y1="${y + bh / 2}" x2="${bx - 4}" y2="${y + bh / 2}" stroke="${m}" stroke-width="2.8" marker-end="url(#t91)"/>`;
    s += `<rect x="${qw + 22}" y="${y + bh / 2 - 26}" width="46" height="22" rx="6" fill="${ans === 'no' ? '#fdf0ee' : '#f1f9f4'}"/>`;
    s += `<text x="${qw + 45}" y="${y + bh / 2 - 10}" text-anchor="middle" font-size="15" font-weight="800" fill="${ans === 'no' ? R : G}">${ans}</text>`;
    s += `<rect x="${bx}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.3"/>`;
    s += `<text x="${bx + 16}" y="${y + 25}" font-size="18.5" font-weight="800" fill="${m}">${br}</text>`;
    s += `<text x="${bx + 16}" y="${y + 47}" font-size="15" fill="#444">${sub}</text>`;
    if (i < q.length - 1) {
      s += `<line x1="60" y1="${y + bh + 1}" x2="60" y2="${y + bh + gy - 2}" stroke="#888" stroke-width="2.4" marker-end="url(#t92)"/>`;
      s += `<text x="72" y="${y + bh + 14}" font-size="13" font-weight="700" fill="#777">${ans === 'no' ? 'yes' : 'no'}, go on</text>`;
    }
  });
  return s + '</svg>';
};

/* Requests, không phải mức dùng thật: nút 4000m, đã giữ 3700m, xin 500m. */
const reqBar = () => {
  const W = 1110, H = 176, x0 = 150, L = 900, k = L / 4000;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<text x="0" y="52" font-size="17" font-weight="800" fill="${B}">Allocatable</text><text x="0" y="72" font-size="15" fill="#555">4000m</text>`;
  s += `<rect x="${x0}" y="30" width="${L}" height="48" rx="6" fill="#fff" stroke="${B}" stroke-width="2"/>`;
  s += `<rect x="${x0}" y="30" width="${3700 * k}" height="48" rx="6" fill="${O}33" stroke="${O}" stroke-width="2"/>`;
  s += `<text x="${x0 + 3700 * k / 2}" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">reserved (sum of requests): 3700m</text>`;
  s += `<rect x="${x0 + 3700 * k}" y="30" width="${300 * k}" height="48" fill="${G}22" stroke="${G}" stroke-width="2"/>`;
  s += `<text x="${x0 + 3850 * k}" y="22" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">free 300m</text>`;
  s += `<text x="0" y="112" font-size="17" font-weight="800" fill="#777">Actually used</text>`;
  s += `<rect x="${x0}" y="96" width="${600 * k}" height="22" rx="4" fill="#ddd" stroke="#999" stroke-width="1.5"/>`;
  s += `<text x="${x0 + 600 * k + 10}" y="113" font-size="15" fill="#777">600m — the scheduler does NOT use this number</text>`;
  s += `<text x="0" y="158" font-size="17" font-weight="800" fill="${R}">New Pod asks</text>`;
  s += `<rect x="${x0 + 3700 * k}" y="136" width="${500 * k}" height="30" rx="5" fill="#fdf0ee" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
  s += `<text x="${x0 + 3700 * k - 10}" y="157" text-anchor="end" font-size="16" font-weight="700" fill="${R}">cpu: 500m &gt; 300m ⇒ Insufficient cpu</text>`;
  return s + '</svg>';
};

/* Đồng hồ back-off (đúng số của 03-backoff.mjs). */
const backoff = () => {
  const W = 1110, H = 236, x0 = 70, k = (W - x0 - 20) / 640, X = (t) => x0 + t * k;
  const runs = [0, 2, 14, 36, 78, 160, 322], waits = [[2, 10], [14, 20], [36, 40], [78, 80], [160, 160], [322, 300]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<text x="0" y="66" font-size="15" font-weight="800" fill="${N}">wait</text><text x="0" y="84" font-size="15" font-weight="800" fill="${N}">it out</text>`;
  waits.forEach(([a, d]) => {
    const end = a + d;
    s += `<rect x="${X(a)}" y="58" width="${Math.max(2, (d) * k - 2)}" height="26" rx="4" fill="#ececec" stroke="#aaa" stroke-width="1.2"/>`;
    s += `<text x="${X(a) + (d * k) / 2}" y="${d >= 40 ? 76 : 50}" text-anchor="middle" font-size="14" font-weight="700" fill="#666">${d}s</text>`;
    void end;
  });
  runs.forEach((t) => { s += `<rect x="${X(t)}" y="54" width="4" height="34" fill="${R}"/>`; });
  s += `<line x1="${X(400)}" y1="30" x2="${X(400)}" y2="200" stroke="${G}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  s += `<text x="${X(400) + 6}" y="26" font-size="15" font-weight="800" fill="${G}">Redis back at t=400s</text>`;
  s += `<circle cx="${X(624)}" cy="71" r="9" fill="${G}"/><text x="${X(624)}" y="112" text-anchor="middle" font-size="15" font-weight="700" fill="${G}">t=624s works</text>`;
  s += `<path d="M${X(400)},120 H${X(624)}" stroke="${R}" stroke-width="2.4"/><path d="M${X(400)},114 v12 M${X(624)},114 v12" stroke="${R}" stroke-width="2.4"/>`;
  s += `<text x="${X(512)}" y="140" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">+224 s for users</text>`;
  s += `<text x="0" y="176" font-size="15" font-weight="800" fill="${B}">delete</text><text x="0" y="194" font-size="15" font-weight="800" fill="${B}">at 410</text>`;
  s += `<rect x="${X(0)}" y="170" width="${X(410) - X(0)}" height="18" rx="4" fill="${B}14" stroke="${B}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  s += `<text x="${X(200)}" y="184" text-anchor="middle" font-size="13" fill="${B}">same crash-loop until t=410s</text>`;
  s += `<circle cx="${X(410)}" cy="179" r="9" fill="${B}"/><text x="${X(410) + 16}" y="185" font-size="15" font-weight="700" fill="${B}">new Pod, counter = 0, works at once ⇒ +10 s</text>`;
  s += `<line x1="${x0}" y1="214" x2="${W - 10}" y2="214" stroke="#999" stroke-width="1.5"/>`;
  [0, 100, 200, 300, 400, 500, 600].forEach((t) => { s += `<line x1="${X(t)}" y1="210" x2="${X(t)}" y2="218" stroke="#999"/><text x="${X(t)}" y="233" text-anchor="middle" font-size="13" fill="#777">${t}s</text>`; });
  return s + '</svg>';
};

const st = (t) => `<span class="nho" style="font-size:16px">${t}</span>`;

export const slides = lamDeck({ chuong: 'Chapter 9 — Observability, debugging', bai: '9.1' }, [
  { cover: true, t: 'Debugging Pending,<br>CrashLoopBackOff,<br>ImagePullBackOff', sub: 'A Pod that will not come up is stuck at one stage —<br>find the stage and you find the evidence.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Walk a <b>decision tree</b>: where is the Pod stuck, why, what to fix</li>
<li>Use <b>describe</b>, <b>events</b> and <b>logs --previous</b> for what each can answer</li>
<li>Read an <b>exit code</b> and compute the <b>back-off</b> wait after a fix</li>
</ul>
${icards([
    ['door', 'No kitchen assigned', 'No branch has a spot that meets the requirements ⇒ <b>Pending</b>.', B],
    ['box', 'Kitchen, but no toolkit', 'Wrong item code at the warehouse, no access card ⇒ <b>ImagePullBackOff</b>.', O],
    ['fire', 'Faints, is woken, faints', 'Repeated crashes; waits longer each time ⇒ <b>CrashLoopBackOff</b>.', R],
  ], 3)}
${box('Picture it: a new cook produces no dish', 'A good manager does not shout “try again”. They ask: <b>at which stage is it stuck?</b> Every stage has its own person in charge and its own notebook.', 'lam')}` },

  { t: 'Where you are in the cluster: six stages', body: `
${stages()}
${two(box('Not in stages 1–3', 'CoreDNS and kube-proxy matter once the app runs: an app that dies because it cannot resolve <code>redis</code> shows that error in its <b>log</b>, at stage 4.', 'lam'),
      box('Already covered', 'Logs A–Z 13.2 (Last State, logs --previous, events) and Debugging 8.4 (memory leaks). This lesson builds the <b>full tree</b> and computes back-off timing.', ''))}` },

  { t: 'STATUS is not the phase', to: true, body: `
${cmp(['STATUS you see', 'status.phase is usually', 'Remember'], [
    ['Pending', 'Pending', 'It may already have a node and be pulling the image.'],
    ['ImagePullBackOff', 'Pending', 'The container has <b>never run</b>.'],
    ['CreateContainerConfigError', 'Pending', 'The image is there; configuration is missing.'],
    ['CrashLoopBackOff', '<b class="do">Running</b>', 'A “Running” phase does <b>not</b> mean the app is running.'],
  ], { fs: 23, kw: 360, hm: ['#404040', B, O] })}
${two(box('Only five phases', '<code>Pending</code> · <code>Running</code> · <code>Succeeded</code> · <code>Failed</code> · <code>Unknown</code>. The STATUS column of <code>kubectl get pods</code> is a summary for humans.', 'lam'),
      box('So the first question is', '<b>Has the Pod been assigned a node, and has the container ever run?</b> Never ran ⇒ there is no log to read.', 'xanh'))}` },

  { t: 'The decision tree — stop at the first hit', body: `
${tree()}
<p class="cap" style="margin:0">Several containers or init containers? Apply the tree to <b>each</b> one. A STATUS like <code>Init:…</code> = stuck in an init container.</p>` },

  { t: 'Three sources of evidence', body: `
${cmp(['Command', 'Answers', 'Cannot answer'], [
    ['describe pod', 'Current state, previous death (<b>Last State</b>, Exit Code), limits, probes, Events at the bottom', 'What the app printed before dying'],
    ['events --for pod/NAME', 'What the cluster did: Scheduled, Pulling, Failed, BackOff, Killing', 'Bugs inside your code'],
    ['logs NAME --previous', 'What the app printed in the immediately preceding run', 'Anything that failed before the container ran'],
  ], { fs: 19, kw: 230, hm: ['#404040', G, R] })}
${two(sh(`$ kubectl -n bai-9-1 get pods -o wide
$ kubectl -n bai-9-1 describe pod no-redis
$ kubectl -n bai-9-1 events --for pod/no-redis
$ kubectl -n bai-9-1 events --types=Warning
$ kubectl -n bai-9-1 logs no-redis -c worker --previous`, { title: REF, sm: true }),
      box('Events expire after 1 hour', 'Default <code>--event-ttl</code>. Look next morning at last night’s incident and Events may be empty ⇒ <b>paste describe into the ticket</b> as soon as you see it.', 'do2'), 'r64')}` },

  { t: 'The tree as code: 01-manifest and 04-triage', body: `
${sh(`$ node chay/k8s-9-1-go-loi/01-manifest.mjs
00-namespace.yaml: Namespace/bai-9-1
config.yaml: Pod/missing-config
crash.yaml: Pod/no-redis, Pod/wrong-entry, Pod/too-little-ram
image.yaml: Pod/bad-tag
pending.yaml: Pod/need-big-cpu, Pod/need-ssd-node, PersistentVolumeClaim/upload-data, Pod/need-missing-disk`, { title: 'real output (js-yaml re-reads every manifest; kubectl v1.34.1 client only)', sm: true })}
${cmp(['Pod', 'phase', 'Group (04-triage.mjs)', 'Look next at'], [
      ['need-big-cpu', 'Pending', 'No node yet', 'describe → Events (FailedScheduling)'],
      ['bad-tag', 'Pending', 'Cannot get the image', 'describe → Events (Failed line)'],
      ['no-redis', 'Running', 'Ran then died (Error 1: app exited or was killed)', 'logs no-redis -c worker --previous'],
      ['too-little-ram', 'Running', 'Ran then died (OOMKilled 137: over memory limit)', 'logs too-little-ram -c thumbnail --previous'],
      ['missing-config', 'Pending', 'Missing configuration', 'describe → missing ConfigMap/Secret/key'],
      ['slow-api', 'Running', 'Running but not Ready', 'describe → Events (Unhealthy)'],
    ], { fs: 16.5, kw: 150, hm: ['#404040', '#404040', O, B] })}
<p class="cap" style="margin:0">The lesson’s classifier on samples.json — not kubectl output, ${TR}. Compare <b>bad-tag</b> (Pending) with <b>no-redis</b> (Running): investigated completely differently.</p>` },

  { t: 'PENDING: no node survives the filter', body: `
${flow([
    { t: 'all nodes', s: 'every machine in the cluster', mau: B },
    { t: '1 · filter', s: 'drop nodes that do not qualify', mau: R },
    { t: '2 · score', s: 'pick the best of the rest', mau: O },
    { t: 'bind', s: 'nothing left after 1 ⇒ Pending', mau: G },
  ], { h: 112, fs: 19 })}
${cmp(['Events usually mention', 'Meaning', 'Way to fix'], [
    ['Insufficient cpu / memory', 'No node has enough <b>unreserved</b> capacity', 'Lower requests to measured values, or add nodes'],
    ['untolerated taint', 'A “keep out” mark; the Pod lacks a toleration', 'Remove the taint, or add a toleration if intended'],
    ['node affinity / selector', 'The Pod demands a label no node has', 'Fix the demand, or label a node'],
    ['PVC not bound', 'The disk request was not granted', '<code>describe pvc</code>: StorageClass, volume'],
    ['no free hostPort', 'Two Pods want the same node port', 'Drop hostPort, use a Service'],
    ['Too many pods', 'The node reached its Pod limit', 'Add nodes'],
  ], { fs: 17, kw: 250, hm: ['#404040', B, G] })}` },

  { t: 'Requests, not usage — and program 05', body: `
${reqBar()}
${two(cmp(['Pod', 'control-plane', 'worker-1 / worker-2', 'Result'], [
    ['need-big-cpu', 'taint; cpu 64000m &gt; 4000m', 'cpu 64000m &gt; 4000m', '<b class="do">Pending</b>'],
    ['need-ssd-node', 'taint; no label disk=ssd', 'no label disk=ssd', '<b class="do">Pending</b>'],
    ['need-missing-disk', 'taint; no StorageClass fast-disk', 'no StorageClass fast-disk', '<b class="do">Pending</b>'],
  ], { fs: 15.5, kw: 160, hm: ['#404040', R, R, '#404040'] }) + `<p class="cap" style="margin:0">05-scheduler.mjs — SIMULATION (assumed nodes in nodes.yaml), ${TR}. Change <code>cpu: "64"</code> → <code>"1"</code>: fits on both workers.</p>`,
    box('Two traps', 'A <b>WaitForFirstConsumer</b> StorageClass keeps a PVC Pending until a Pod uses it — normal. A Pending Pod with <b>no events</b>: is the scheduler running, is <code>schedulerName</code> mistyped, did events expire?', 'do2'), 'r64')}` },

  { t: 'IMAGE branch: ErrImagePull ↔ ImagePullBackOff', body: `
${cmp(['Message leans to', 'Common cause', 'Check'], [
      ['not found / manifest unknown', 'Wrong name or tag; CI has not finished pushing', 'Open the registry page, compare char by char'],
      ['unauthorized / denied', 'Private registry, missing or wrong imagePullSecrets', 'Is the Secret in the same namespace as the Pod?'],
      ['too many requests', 'The registry rate-limits pulls', 'Pull with a login, or use a cache registry'],
      ['name resolution, timeout', 'The <b>node</b> cannot reach the registry', 'The node’s network and DNS, not the Pod’s'],
      ['no match for platform', 'No build for the node’s CPU (arm64 / amd64)', 'Build multi-platform'],
    ], { fs: 17, kw: 260, hm: ['#404040', O, G] })}
<p class="cap" style="margin:0">The container never ran ⇒ <code>kubectl logs</code> has nothing: read the <b>Failed</b> lines in Events (they carry the registry’s message). Retry wait grows up to <b>300 s</b>.</p>
${two(cmp(['Image written as', 'imagePullPolicy default'], [
      ['<code>:latest</code> or no tag', '<b class="do">Always</b> — asks the registry'],
      ['<code>:1.27</code> (another tag)', 'IfNotPresent'],
      ['<code>@sha256:…</code> digest', 'IfNotPresent'],
    ], { fs: 18, kw: 210, hm: ['#404040', B] }),
    box('Trap: kind load + :latest', 'You ran <code>kind load docker-image labflow-api:latest</code>, still ImagePullBackOff: <code>latest</code> ⇒ Always ⇒ the cluster asks the registry, which does not have it. Use a tag like <code>labflow-api:dev1</code>.', 'do2'), 'r46')}` },

  { t: 'Private registry: imagePullSecrets', body: `
${yml(`apiVersion: v1
data:
  .dockerconfigjson: eyJhdXRocyI6eyJyZWdpc3RyeS5leGFtcGxlLmNvbSI6eyJ1c2VybmFtZSI6…
kind: Secret
metadata:
  name: regcred
  namespace: bai-9-1
type: kubernetes.io/dockerconfigjson`, { hl: [8] })}
<p class="cap" style="margin:0">Real output of 01-manifest.mjs: <code>kubectl create secret docker-registry … --dry-run=client -o yaml</code> (base64 shortened; fake password of the lesson).</p>
${sh(`--- giải base64 trường .dockerconfigjson ---
{"auths":{"registry.example.com":{"username":"ci-bot","password":"mat-khau-gia","auth":"Y2kt…Q=="}}}`, { title: 'decoded (header line: “decode the base64 field”)', sm: true, hl: [2] })}
${two(box('', 'The Pod references this Secret through <code>imagePullSecrets</code> — and it must live in the <b>same namespace</b> as the Pod.', 'lam'),
      box('base64 is not encryption', 'Decoding reveals the password. Never commit this file to Git (lesson 4.2).', 'do2'))}` },

  { t: 'RAN-THEN-DIED: read the exit code first', body: two(
    cmp(['Program 02 · real death', 'Exit'], [
      ['Missing entry file', '1'], ['Uncaught error', '1'], ['Finished and exited', '0'], ['Mistyped command', '127'],
      ['File not executable', '126'], ['V8 heap exhausted', '134'], ['SIGTERM, not handled', '143'], ['SIGKILL', '137'],
    ], { fs: 16, kw: 230, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Real run, macOS arm64, Node 26.8.1 — ${TR}. Linux PID 1 may differ: trust <b>your own</b> Last State.</p>`,
    cmp(['Last State', 'Think of'], [
      ['Error, 1', 'App exited itself: missing config, dependency down, wrong path. <b>Read the log.</b>'],
      ['Completed, 0', 'Rule out liveness first; else a one-off command ⇒ use a Job'],
      ['OOMKilled, 137', 'Exceeded the memory limit (6.2); log stops mid-way'],
      ['137, no OOMKilled', 'SIGKILL for another reason — e.g. grace period after liveness'],
      ['143', 'Received SIGTERM: failing liveness? someone shutting down?'],
      ['134', 'Aborted, e.g. V8 heap full before the limit — no OOMKilled'],
      ['126 · 127', 'A shell could not run it: not executable · not found'],
      ['StartError (128?)', 'Runtime could not start the command — read Message, Events'],
    ], { fs: 15.5, kw: 160, hm: ['#404040', O] }) + box('CrashLoopBackOff is not a cause', 'It only says “the container keeps ending; I wait, then restart it”. The cause is in <b>Last State</b> and the <b>previous</b> log.', 'do2'), 'r37') },

  { t: 'When liveness is the killer', body: `
${flow([
    { t: 'liveness fails', s: 'wrong path / port, slow start', mau: O },
    { t: 'Events', s: 'Unhealthy · Killing', mau: B },
    { t: 'kubelet: SIGTERM', s: 'grace period starts', mau: N },
    { t: 'restart', s: '⇒ CrashLoopBackOff', mau: R },
  ], { h: 112, fs: 19 })}
${cmp(['Exit code you see', 'How the process reacted to SIGTERM'], [
    ['0 (Completed)', 'Caught SIGTERM and exited cleanly — e.g. a Node app calling <code>process.exit(0)</code>'],
    ['143', 'The process died of SIGTERM'],
    ['137', 'It did not stop within the grace period, so it got SIGKILL'],
  ], { fs: 19, kw: 220, hm: ['#404040', B] })}
${two(box('Check', 'Are the probe’s path and port right? Does the app need longer to start than the probe allows ⇒ add a <b>startupProbe</b> (lesson 6.1). A failing <b>readiness</b> probe never restarts the container.', 'lam'),
      box('Empty log, very fast death?', '<code>terminationMessagePolicy: FallbackToLogsOnError</code> puts the log tail (≤ 2048 bytes or 80 lines) into <b>Message</b>, visible in describe.', 'xanh'))}` },

  { t: 'The back-off clock: fixed, still down', body: `
${backoff()}
${two(box('The rule', 'First death: restart at once. Then wait <b>10s, 20s, 40s…</b> capped at <b>300 s</b>. Runs well for 10 minutes ⇒ counter reset. (Defaults; an admin may set a lower cap.)', 'lam'),
      box('Delete only AFTER the fix', 'Deleting a Deployment-managed Pod gives a new one with counter 0. Deleting <b>before</b> the fix cures nothing and destroys the previous run’s log: <b>capture evidence first</b>.', 'do2'))}
<p class="cap" style="margin:0">03-backoff.mjs (each failed run lives 2 s) and <code>deleteAt=410</code> — SIMULATION, ${TR}.</p>` },

  { t: 'Neighbours that get confused with these', to: true, body: `
${icards([
    ['key', 'CreateContainerConfigError', 'An env var points to a missing ConfigMap / Secret / key. Create it; the kubelet retries by itself.', P],
    ['folder', 'Stuck in ContainerCreating', 'Usually volumes: a mounted ConfigMap/Secret is missing or a disk cannot attach ⇒ <b>FailedMount</b>.', O],
    ['clock', 'Running, READY 0/1', 'readinessProbe has not passed. <b>Not a crash.</b>', G],
    ['heart', 'Crash-loop from liveness', 'Looks like a self-crash, even with Last State Completed, 0. Sign: <b>Liveness probe failed</b>.', R],
    ['trash', 'Evicted', 'Node short of memory or disk; a full disk also taints <code>disk-pressure</code> ⇒ new Pods Pending (9.4).', N],
    ['list', 'Deployment with no Pods', 'A ResourceQuota or admission refused them — recorded on the <b>ReplicaSet</b>.', B],
  ], 3)}
${box('', 'The STATUS name tells you the <b>stage</b>, never the <b>cause</b> — the cause is always in Events, Last State or the previous log.', 'lam')}` },

  { t: 'Break it, then fix it, on your kind cluster', body: two(
    sh(`$ kubectl apply -f chay/k8s-9-1-go-loi/k8s/
$ kubectl -n bai-9-1 get pods -w

$ kubectl -n bai-9-1 create configmap labflow-env \\
    --from-literal=NODE_ENV=production
$ kubectl label node TEN-WORKER disk=ssd
$ kubectl -n bai-9-1 set image pod/bad-tag web=nginx:1.27
$ kubectl -n bai-9-1 get pods

$ kubectl label node TEN-WORKER disk-
$ kubectl delete namespace bai-9-1`, { title: 'reference — not run in the lesson', sm: true }),
    cmp(['Pod', 'You should see'], [
      ['need-*', 'Pending, FailedScheduling'],
      ['bad-tag', 'ErrImagePull ⇄ ImagePullBackOff'],
      ['no-redis, wrong-entry', 'CrashLoopBackOff, Exit Code 1'],
      ['too-little-ram', 'Last State OOMKilled, 137'],
      ['missing-config', 'CreateContainerConfigError'],
    ], { fs: 16.5, kw: 190, hm: ['#404040', G] }) +
    box('After the three fixes', 'missing-config, need-ssd-node and bad-tag become <b>Running, READY 1/1</b> — maybe after a few minutes of back-off — without deleting any Pod.', 'xanh')) },

  { t: 'Traps, “what if”, and the attacker’s angle', body: `
${two(box('Trap — fix by status name', 'Seeing CrashLoopBackOff and raising the memory limit. Last State is Error, 1 ⇒ more RAM changes nothing. <b>No fix before reading Reason and Exit Code.</b>', 'do2') +
      box('Trap — log of the live run', 'Plain <code>kubectl logs</code> shows the container that just started. RESTARTS &gt; 0 ⇒ <code>--previous</code>; several containers ⇒ <code>-c</code>.', 'do2'),
      layers([
        { t: 'Just deployed?', s: 'restore first: <code>rollout undo</code> (2.2) / revert in Git (7.2)', i: 'sync', mau: B },
        { t: '1 of 3 replicas?', s: 'same image + config, one fails ⇒ suspect the <b>node</b>', i: 'server', mau: O },
        { t: 'Still lost?', s: 'hypothesis loop (Debugging 1.1): change one thing, check', i: 'search', mau: G },
      ]), 'r46')}
${icards([
      ['warn', 'Look-alike images', 'In a rush you grab a similarly named public image. Approved registries + pinned digests (8.4).', R],
      ['eye', 'Evidence carries secrets', 'describe prints literal env values; logs may hold connection strings. Redact before pasting.', O],
      ['lock', 'Debug rights too broad', 'logs, exec and debug containers are three separate permissions (8.1).', B],
    ], 3)}` },

  { t: 'cuongthai.com and a runbook entry', body: `
${two(box('18/08/2026 — one VPS, Compose', 'Image built from the wrong Dockerfile (musl base + glibc Prisma engine): build, push, swap all green — then endless restarts, <b>API 502 for ~7 min</b>. Tree branch: RAN-THEN-DIED.', 'do2'),
      box('What Kubernetes would soften', 'Not the broken image. A Deployment + readinessProbe keeps the <b>old Pod serving</b>: 1 replica, 25%/25% ⇒ maxUnavailable rounds down to 0. The rollout stalls; it does not roll back by itself.', 'lam'))}
${sh(`Symptom   : labflow-worker CrashLoopBackOff
Collect   : describe pod; logs --previous; events --for pod/...
Mitigate  : just deployed? rollout undo (or revert in Git)
Branches  : OOMKilled -> check the limit and measure memory
            Error     -> read the FATAL line: config? dependency?
            Completed -> check Events: only if not liveness, wrong workload type (needs a Job)
            Liveness probe failed -> check path, port, startupProbe
Notify    : the team's on-call person, with the first two outputs`, { title: 'sample runbook entry (from the lesson) — the deliverable of the chapter 9 lab', sm: true })}
${icards([
      ['book', 'Runbook per alert', 'Evidence, mitigation, who to call.', B],
      ['db', 'Ship evidence', 'Events + logs to central storage.', O],
      ['git', 'Read-only prod', 'Fixes via PR, not kubectl edit.', G],
      ['chart', 'Symptom alerts', 'Restarts rising, not Ready (9.2).', R],
    ], 4)}` },

  { t: 'What interviewers will ask', body: `
${cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
      ['Intern', 'A Pod is in CrashLoopBackOff. What do you do?', 'describe → Reason + Exit Code in Last State, then <code>logs --previous</code>; just deployed ⇒ roll back first', '“Delete the Pod”'],
      ['Intern', 'Why is a Pod Pending?', 'Cannot be scheduled (requests, taints, selector, PVC) — or scheduled and still pulling', 'Reading logs of a Pod that never ran'],
      ['1–2 yrs', 'ImagePullBackOff, but my laptop can pull it', 'The <b>node</b> pulls: imagePullSecrets in the right namespace, CPU arch, node network', 'Assuming nodes use your laptop’s Docker login'],
      ['3+ yrs', 'Dependency recovered, service still not fully up — why?', 'Back-off up to 300 s; the app should retry connections, with readiness = not ready', 'A cron job that deletes Pods'],
    ], { fs: 17, kw: 80, hm: ['#404040', B, G, R] })}
${two(box('Follow-up: why --previous?', 'The current container may have printed nothing yet.', 'lam'),
      box('Follow-up: why not let liveness check the database?', 'It would kill many healthy Pods at once.', 'lam'))}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Ask first: <b>does the Pod have a node</b>, and <b>has the container ever run</b>?</li>
<li>Never ran ⇒ read <b>Events</b>. Ran then died ⇒ <b>Last State</b> + <code>logs --previous</code></li>
<li>Pending = the filter left no node; it counts <b>requests</b>, not usage</li>
<li>ImagePullBackOff: name, tag, login, architecture, the node’s network</li>
<li>CrashLoopBackOff is a symptom; the 10 s → 300 s wait delays a fix</li>
<li>Capture evidence before deleting a Pod; just deployed ⇒ roll back first</li>
</ul>
${box('Next', '<b>9.2 — Logs and metrics</b>: see the problem before users report it, with Prometheus and Grafana.', 'lam')}` },
]);
