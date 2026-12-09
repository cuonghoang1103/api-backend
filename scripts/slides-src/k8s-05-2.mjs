/**
 * k8s-05-2 — Kubernetes · Chapter 5 · Lesson 5.2 "StatefulSets" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s05-storage-and-stateful-apps.mjs › k8s-5-2-statefulset.
 * YAML = chép NGUYÊN từ bài (khối dài cắt đoạn liền mạch, ghi "excerpt"). Output 07-kubectl (kubectl --dry-run=client thật,
 * tiếng Anh sẵn) chép nguyên; dòng lệnh dài ngắt bằng "\". Output 01/02/03/04/05/06 in TIẾNG VIỆT ⇒ vẽ lại bằng bảng/lưới
 * tiếng Anh theo đúng phần giải nghĩa của bài ("ĐẠT" = pass, "vòng" = round, "tạo/xoá" = create/delete, "CHỜ" = waiting,
 * "kẹt" = stuck, "thay" = replace, "hỏng" = broken, "đời" = generation, "giữ lại/dùng lại/tạo mới" = kept/reused/new…).
 * Lệnh trên cụm kind bài ghi "Not run in this lesson" ⇒ terminal nhãn "reference", KHÔNG kèm output.
 */
import { lamDeck, yml, sh, two, box, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-05-2', code: 'K8S 5.2', title: 'StatefulSets', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;

/* Deployment (thu ngân thời vụ, chung một PVC) vs StatefulSet (tủ đồ đánh số, mỗi Pod một PVC). */
const twoWorlds = () => {
  const W = 1110, H = 214;
  const pod = (x, y, t, m, w = 160) => `<rect x="${x}" y="${y}" width="${w}" height="44" rx="9" fill="#fff" stroke="${m}" stroke-width="2.2"/>` +
    ic('pod', { x: x + 8, y: y + 10, s: 24, m }) + `<text x="${x + 38}" y="${y + 28}" font-family="Menlo,monospace" font-size="14.5" font-weight="700" fill="${m}">${t}</text>`;
  const pvc = (x, y, t, m, w = 200) => `<rect x="${x}" y="${y}" width="${w}" height="44" rx="9" fill="${m}14" stroke="${m}" stroke-width="2.2"/>` +
    ic('db', { x: x + 8, y: y + 10, s: 24, m }) + `<text x="${x + 38}" y="${y + 28}" font-family="Menlo,monospace" font-size="14.5" font-weight="700" fill="${m}">${t}</text>`;
  const ln = (x1, y1, x2, y2, m) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="2.4" marker-end="url(#tw)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('tw')}</defs>`;
  s += `<rect x="2" y="2" width="530" height="${H - 4}" rx="16" fill="${O}0d" stroke="${O}" stroke-width="2"/>`;
  s += `<text x="20" y="30" font-size="19" font-weight="800" fill="${N}">Deployment — temporary cashiers</text>`;
  ['api-…-x7k2q', 'api-…-m4p9z', 'api-…-c8w1d'].forEach((t, i) => { s += pod(20, 46 + i * 54, t, N); s += ln(182, 68 + i * 54, 300, 122, N); });
  s += pvc(306, 100, 'one shared PVC', N);
  s += `<text x="406" y="170" text-anchor="middle" font-size="15" fill="#555">random suffix · any copy</text><text x="406" y="190" text-anchor="middle" font-size="15" fill="#555">replaces any other</text>`;
  s += `<rect x="550" y="2" width="558" height="${H - 4}" rx="16" fill="${B}0d" stroke="${B}" stroke-width="2"/>`;
  s += `<text x="568" y="30" font-size="19" font-weight="800" fill="${B}">StatefulSet — numbered lockers + keepers</text>`;
  [0, 1, 2].forEach((i) => {
    s += pod(568, 46 + i * 54, `labflow-node-${i}`, B, 184);
    s += ln(754, 68 + i * 54, 818, 68 + i * 54, B);
    s += pvc(822, 46 + i * 54, `data-labflow-node-${i}`, G, 236);
  });
  return s + '</svg>';
};

/* Lưới vòng: mỗi hàng một kịch bản, mỗi ô một vòng — hành động + trạng thái từng Pod. */
const CH = {
  R: ['#2f7d4f', true], n: ['#e08a1e', false], '-': ['#bbb', false],
  v1: [B, true], v2: [G, true], x: [R, true],
};
const chip = (x, y, k, t) => {
  const [m, fill] = CH[k];
  return `<rect x="${x}" y="${y}" width="48" height="28" rx="7" fill="${fill ? m : '#fff'}" stroke="${m}" stroke-width="2"${k === '-' ? ' stroke-dasharray="4 4"' : ''}/>` +
    `<text x="${x + 24}" y="${y + 19}" text-anchor="middle" font-size="14" font-weight="800" fill="${fill ? '#fff' : m}">${t}</text>`;
};
/* rows: [label, sub, color, cells:[[action, chips:[[k,t]...], actColor?]]] ; cols: tiêu đề cột */
const grid = (rows, cols, opts = {}) => {
  const { W = 1110, lw = 230, rh = 74, top = 28 } = opts;
  const cw = (W - lw) / cols.length, H = top + rows.length * rh + 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  cols.forEach((t, j) => { s += `<text x="${lw + j * cw + cw / 2}" y="18" text-anchor="middle" font-size="15" font-weight="800" fill="#888">${t}</text>`; });
  rows.forEach(([label, sub, m, cells], i) => {
    const y = top + i * rh;
    s += `<rect x="0" y="${y}" width="${W}" height="${rh - 6}" rx="10" fill="${i % 2 ? '#fff' : '#f7f4ef'}"/>`;
    s += `<text x="12" y="${y + (sub ? 28 : 40)}" font-size="18" font-weight="800" fill="${m}">${label}</text>`;
    if (sub) s += `<text x="12" y="${y + 52}" font-size="14.5" fill="#555">${sub}</text>`;
    cells.forEach(([act, chips, am], j) => {
      const x = lw + j * cw;
      s += `<text x="${x + cw / 2}" y="${y + 20}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${am || '#333'}">${act}</text>`;
      const tw = chips.length * 52 - 4, x0 = x + (cw - tw) / 2;
      chips.forEach(([k, t], q) => { s += chip(x0 + q * 52, y + 30, k, t); });
    });
  });
  return s + '</svg>';
};

/* Mất liên lạc với node: tạo Pod số 1 thứ hai trong khi Pod cũ có thể vẫn ghi ⇒ split brain. */
const splitBrain = () => {
  const W = 440, H = 300;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs>${MK('sb', R)}</defs>
<text x="4" y="18" font-size="16" font-weight="800" fill="#777">NODE A — unreachable</text>
<rect x="2" y="28" width="206" height="128" rx="14" fill="#fafafa" stroke="#999" stroke-width="2" stroke-dasharray="7 5"/>
${ic('pod', { x: 14, y: 44, s: 32, m: O })}<text x="52" y="66" font-size="17" font-weight="800" fill="${N}">labflow-node-1</text>
<text x="14" y="104" font-size="15.5" fill="#555">Terminating / Unknown</text>
<text x="14" y="134" font-size="15.5" fill="#555">still writing? unknown</text>
<text x="236" y="18" font-size="16" font-weight="800" fill="${B}">NODE B — healthy</text>
<rect x="232" y="28" width="206" height="128" rx="14" fill="#fff" stroke="${B}" stroke-width="2"/>
${ic('pod', { x: 244, y: 44, s: 32, m: R })}<text x="282" y="66" font-size="17" font-weight="800" fill="${R}">labflow-node-1</text>
<text x="244" y="104" font-size="15.5" fill="#555">a second “number 1”</text>
<text x="244" y="134" font-size="15.5" fill="#555">if created too early</text>
<rect x="140" y="196" width="160" height="56" rx="10" fill="#fff3c4" stroke="${O}" stroke-width="2.4"/>
${ic('db', { x: 152, y: 209, s: 30, m: O })}<text x="190" y="231" font-size="16" font-weight="800" fill="${N}">data-…-1</text>
<line x1="104" y1="158" x2="160" y2="194" stroke="${R}" stroke-width="2.8" marker-end="url(#sb)"/>
<line x1="336" y1="158" x2="280" y2="194" stroke="${R}" stroke-width="2.8" marker-end="url(#sb)"/>
<text x="220" y="284" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">two writers = split brain</text>
</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Storage and stateful apps', bai: '5.2' }, [
  { cover: true, t: 'StatefulSets', sub: 'Each Pod gets a lasting name and disk —<br>but nobody copies your data for you.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write a <b>StatefulSet</b> with its <b>headless Service</b></li>
<li>Predict each Pod’s <b>name, DNS name and PVC</b> from one formula</li>
<li>Predict the <b>order</b> of creation, deletion and updates — and use a <b>partition</b></li>
<li>Know which command leaves <b>orphaned disks</b> behind</li>
<li>Explain why a StatefulSet refuses to rush when a <b>node disappears</b></li>
</ul>
${box('Builds on Redis 11.2 · PostgreSQL 15.3', 'Replication is done by the <b>database software itself</b>. This lesson covers the layer underneath: giving each copy a <b>fixed place</b> so replication can work.', 'lam')}` },

  { t: 'Temporary cashiers vs numbered lockers', body: `
${twoWorlds()}
${cmp(['Question', 'Deployment', 'StatefulSet'], [
    ['Pod name', 'Random suffix, changes on replacement', '<code>name-0</code>, <code>name-1</code>… kept'],
    ['Disk', 'Copies share the PVC named in the template', '<b>One PVC per Pod</b>'],
    ['Calling one copy', 'No per-copy name', 'A <b>DNS name per Pod</b>'],
    ['Order', 'No promise based on names', 'Sequential by number by default'],
    ['Fits', 'APIs, web, workers (LabFlow API)', 'Databases, queues, clusters needing “who is who”'],
  ], { fs: 18, kw: 170, hm: ['#404040', O, B] })}` },

  { t: 'Two files: a headless Service and a StatefulSet', body: two(
    yml(`apiVersion: v1
kind: Service
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  clusterIP: None
  selector:
    app: labflow-node
  ports:
    - name: http
      port: 8080
      targetPort: http`, { sm: true, hl: [7] }) + `<p class="cap" style="margin:0">k8s/service.yaml</p>` +
    box('Headless = no virtual IP', '<code>clusterIP: None</code>: DNS returns the <b>Pod IPs</b> directly — no load balancing in front (lesson 3.2).', 'lam'),
    yml(`apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  serviceName: labflow-node
  replicas: 3
  selector:
    matchLabels:
      app: labflow-node
  template:
    metadata:
      labels:
        app: labflow-node`, { sm: true, hl: [7] }) + `<p class="cap" style="margin:0">k8s/statefulset.yaml — part 1 of 3</p>` +
    box('serviceName', 'Names the headless Service responsible for network identity. The StatefulSet does <b>not</b> create it — you write it.', '')) },

  { t: 'The Pod template and one PVC per Pod', body: `
${yml(`      containers:
        - name: node
          image: busybox:1.36
          command: ["sh", "-c", 'echo "start $(hostname)" >> /data/history.log; exec httpd -f -p 8080 -h /data']`, { sm: true })}
${two(yml(`          volumeMounts:
            - name: data
              mountPath: /data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi`, { sm: true, hl: [4, 6] }) + `<p class="cap" style="margin:0">statefulset.yaml, parts 2–3 (excerpt; a readinessProbe reads <code>/history.log</code> in between)</p>`,
    icards([
      ['file', 'volumeClaimTemplates', 'Each Pod gets its <b>own PVC</b> from this template. You write no PVC by hand.', G],
      ['sync', 'updateStrategy, not strategy', 'Ordered updates and partition — slide 11.', B],
      ['clock', 'Grace period 2 s = lab only', 'Default 30 s. A database needs time to close cleanly — measure it. Never 0.', R],
    ], 1), 'r46')}
<p style="margin:0;font-size:20px">busybox <b>httpd</b> serves <code>/data</code>; every container start appends a line to <code>history.log</code> — our “memory” to check the disk.</p>` },

  { t: 'Check the names line up before applying', body: two(
    cmp(['Check (program 01)', 'Result'], [
      ['serviceName = Service name', '<span class="xanh">PASS</span>'],
      ['same namespace', '<span class="xanh">PASS</span>'],
      ['Service is headless (clusterIP: None)', '<span class="xanh">PASS</span>'],
      ['Service selector matches Pod labels', '<span class="xanh">PASS</span>'],
      ['StatefulSet selector matches Pod labels', '<span class="xanh">PASS</span>'],
    ], { fs: 18, hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0"><code>node chay/k8s-5-2-statefulset/01-doc-yaml.mjs</code> — “ĐẠT” = pass (Vietnamese output translated).</p>` +
    box('Why bother?', 'One wrong letter and <b>apply still succeeds</b> — but the DNS names do not work. There is no <code>kubectl create statefulset</code>: copy an example from the docs.', 'do2'),
    sh(`$ kubectl create service clusterip labflow-node \\
    --clusterip=None --tcp=8080:8080 \\
    --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-node
  name: labflow-node
spec:
  clusterIP: None
  ports:
  - name: 8080-8080
    port: 8080
    protocol: TCP
    targetPort: 8080
  selector:
    app: labflow-node
  type: ClusterIP
status:
  loadBalancer: {}`, { title: 'real kubectl, client mode (program 07)', sm: true, hl: [11] }), 'r46') },

  { t: 'Stable names: one formula from the ordinal', body: `
${flow([
    { t: 'labflow-node-1', s: 'StatefulSet name + ordinal', mau: B },
    { t: '…-1.labflow-node.bai-5-2', s: 'Pod . Service . namespace', mau: O },
    { t: '.svc.cluster.local', s: 'default cluster domain', mau: O },
    { t: 'data-labflow-node-1', s: 'template + StatefulSet + ordinal', mau: G },
  ], { h: 112, fs: 18 })}
${cmp(['Pod (hostname)', 'DNS name', 'PVC'], [
    ['labflow-node-0', 'labflow-node-0.labflow-node.bai-5-2.svc.cluster.local', 'data-labflow-node-0'],
    ['labflow-node-1', 'labflow-node-1.labflow-node.bai-5-2.svc.cluster.local', 'data-labflow-node-1'],
    ['labflow-node-2', 'labflow-node-2.labflow-node.bai-5-2.svc.cluster.local', 'data-labflow-node-2'],
  ], { fs: 18, hm: ['#404040', O, G] })}
${two(box('Labels the controller adds', '<code>statefulset.kubernetes.io/pod-name</code> — a Service for exactly one Pod · <code>apps.kubernetes.io/pod-index</code> — the ordinal (stable 1.32).', 'lam'),
      box('Stable vs not', 'Name, DNS name, PVC <b>stay</b>. The <b>Pod IP can change</b> ⇒ configuration uses DNS names, never IPs. <span class="nho">02-dinh-danh.mjs, output translated.</span>', 'xanh'))}` },

  { t: '“Who am I?” — and what a StatefulSet does NOT do', body: `
${yml(`export function identity(hostname = os.hostname()) {
  const m = hostname.match(/^(.+)-(\\d+)$/);
  if (!m) throw new Error(\`"\${hostname}" không có số thứ tự: có phải Pod của StatefulSet?\`);
  const [, set, ordinal] = m;
  const i = Number(ordinal);
  return { set, ordinal: i, role: i === 0 ? 'primary' : 'replica', upstream: i === 0 ? null : \`\${set}-0.\${set}\` };
}`, { sm: true, lang: 'javascript' }).replace('class="vs sm"', 'class="vs sm" style="font-size:13.5px"')}
${two(cmp(['hostname', 'ordinal', 'role', 'upstream'], [
      ['labflow-node-0', '0', 'primary', 'null'],
      ['labflow-node-2', '2', 'replica', 'labflow-node-0.labflow-node'],
      ['labflow-api', '<span class="do">error</span>', '', '“has no ordinal: is it a StatefulSet Pod?”'],
    ], { fs: 16.5, hm: ['#404040', B, B, G] }) +
    `<p class="cap" style="margin:0">06-vai-tro.mjs, real Node code — output as a table, “LỖI” text translated.</p>` +
    icards([
      ['search', 'DNS remembers “no”', '“No such name” is cached ~30 s. A name appears only once Ready, unless <code>publishNotReadyAddresses</code>.', O],
    ], 1),
    box('Trap: “it replicates for me”', 'It does <b>not</b>: only <b>names, order and disks</b>. Three Pods = three independent disks — write to disk 0 and disk 1 has nothing. “Number 0 is primary” is a convention: if Pod 0 breaks, nobody takes over.', 'do2') +
    box('Fix it with', 'the software’s own replication · an <b>operator</b> (5.3) · a managed database.', 'xanh'), 'r64')}` },

  { t: 'One volume per Pod: the Pod dies, the disk stays', body: `
${flow([
    { t: '1 · Pod deleted', s: 'PVC data-…-1 untouched', mau: R },
    { t: '2 · #1 missing', s: 'want 0,1,2 · have 0,2', mau: O },
    { t: '3 · Same name', s: 'points at the old PVC', mau: B },
    { t: '4 · Pick a node', s: 'that can attach the disk', mau: N },
    { t: '5 · Data again', s: 'old line + a new one', mau: G },
  ], { h: 118, fs: 19 })}
${icards([
    ['server', 'Step 4 is easy to forget', 'On kind, a <b>standard</b> disk sits on one node’s disk, so the Pod must always return there. Node unusable ⇒ the Pod stays <b>Pending</b>, even with free nodes.', R],
    ['cloud', 'In the cloud', 'Block disks usually tie the Pod to the <b>same zone</b> as the disk (lesson 5.1, WaitForFirstConsumer).', B],
    ['tag', 'Find a set’s PVCs', 'PVCs from the template carry the selector’s labels: <code>kubectl get pvc -l app=labflow-node</code>.', G],
  ], 3)}
${box('Gym analogy', 'Keeper number 1 leaves; the replacement wears number 1 and gets <b>locker 1</b> back — never a random empty one.', '')}` },

  { t: 'Order: create from 0 up, delete from the top down', body: `
${grid([
    ['OrderedReady', 'replicas = 3', B, [['create 0', [['n', '0'], ['-', '1'], ['-', '2']]], ['create 1', [['R', '0'], ['n', '1'], ['-', '2']]], ['create 2', [['R', '0'], ['R', '1'], ['n', '2']]], ['done', [['R', '0'], ['R', '1'], ['R', '2']], G]]],
    ['OrderedReady', 'replicas = 1', B, [['delete 2', [['R', '0'], ['R', '1'], ['-', '2']]], ['delete 1', [['R', '0'], ['-', '1'], ['-', '2']]], ['done', [['R', '0'], ['-', '1'], ['-', '2']], G]]],
    ['#1 never Ready', 'replicas = 3', R, [['create 0', [['n', '0'], ['-', '1'], ['-', '2']]], ['create 1', [['R', '0'], ['n', '1'], ['-', '2']]], ['WAIT for 1', [['R', '0'], ['n', '1'], ['-', '2']], R], ['stuck — 2 never made', [['R', '0'], ['n', '1'], ['-', '2']], R]]],
    ['Parallel', 'up to 3, then down to 1', G, [['create 0,1,2', [['n', '0'], ['n', '1'], ['n', '2']]], ['done', [['R', '0'], ['R', '1'], ['R', '2']], G], ['delete 2,1', [['R', '0'], ['-', '1'], ['-', '2']]], ['done', [['R', '0'], ['-', '1'], ['-', '2']], G]]],
  ], ['round 1', 'round 2', 'round 3', 'round 4'])}
${two(`<p style="margin:0;font-size:19px"><span style="color:${G};font-weight:800">■</span> Ready · <span style="color:${O};font-weight:800">□</span> not Ready yet · dashed = no Pod. Simulation 03-thu-tu.mjs, Vietnamese output translated; one round = one Pod becoming Ready.</p>` +
    yml(`  podManagementPolicy: Parallel`, { sm: true }) + `<p class="cap" style="margin:0">extra/parallel.yaml adds this line — the field cannot be edited later.</p>`,
    box('Short of Pods? Look lower', 'Don’t debug the missing Pod. Find the <b>lowest number that is not Ready</b> — it blocks creation and scale-down alike.', 'do2'), 'r64')}` },

  { t: 'Updates: highest number first — and the partition', body: `
${grid([
    ['partition: 0', 'template v1 → v2', B, [['start', [['v1', 'v1'], ['v1', 'v1'], ['v1', 'v1']]], ['replace 2', [['v1', 'v1'], ['v1', 'v1'], ['v2', 'v2']]], ['replace 1', [['v1', 'v1'], ['v2', 'v2'], ['v2', 'v2']]], ['replace 0', [['v2', 'v2'], ['v2', 'v2'], ['v2', 'v2']]], ['done', [['v2', 'v2'], ['v2', 'v2'], ['v2', 'v2']], G]]],
    ['partition: 2', 'canary with one number', O, [['start', [['v1', 'v1'], ['v1', 'v1'], ['v1', 'v1']]], ['replace 2', [['v1', 'v1'], ['v1', 'v1'], ['v2', 'v2']]], ['done', [['v1', 'v1'], ['v1', 'v1'], ['v2', 'v2']], G]]],
    ['v2 is broken', 'partition: 0', R, [['start', [['v1', 'v1'], ['v1', 'v1'], ['v1', 'v1']]], ['replace 2', [['v1', 'v1'], ['v1', 'v1'], ['x', 'v2✗']]], ['STOP', [['v1', 'v1'], ['v1', 'v1'], ['x', 'v2✗']], R], ['revert → WAIT', [['v1', 'v1'], ['v1', 'v1'], ['x', 'v2✗']], R], ['delete Pod 2', [['v1', 'v1'], ['v1', 'v1'], ['v1', 'v1']], G]]],
  ], ['', 'step 1', 'step 2', 'step 3', 'step 4'], { lw: 200 })}
${two(yml(`  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      partition: 2`, { sm: true, hl: [4] }) + `<p class="cap" style="margin:0">extra/partition.yaml · simulation 04-rollout.mjs, Vietnamese output translated. Pods <b>below</b> the partition keep the OLD version even when recreated.</p>`,
    box('Trap: revert the template and wait', 'A known issue with OrderedReady: the controller keeps waiting for the broken Pod. <b>Revert, then delete by hand the Pods that got the bad version</b> — write it into the runbook.', 'do2'), 'r46')}` },

  { t: 'Why it helps: the 18/08/2026 bad image', body: two(
    icards([
      ['fire', 'cuongthai.com, 18 August 2026', 'The backend image was built from the wrong Dockerfile: build green, swap green — then it restarted forever and the API returned <b>502 for about seven minutes</b>.', R],
      ['shield', 'With a multi-copy StatefulSet', 'The rolling update stops at the <b>first Pod that is not Ready</b>; the rest keep serving the old version.', G],
      ['warn', 'Only with two conditions', '<b>Two or more copies</b>, and a <b>readiness probe that tells the truth</b> (lesson 6.1).', O],
    ], 1),
    `<p style="margin:0;font-weight:700;color:${N}">No surge, one at a time</p>` +
    steps(['RollingUpdate deletes and recreates <b>one Pod at a time</b>, from the highest number down to 0',
      'No extra “surge” Pod like a Deployment (2.2): two Pods cannot both be number 2',
      '<b>OnDelete</b>: a Pod gets the new version only when you delete it',
      'Since 1.37: <code>rollingUpdate.maxUnavailable</code> (beta, default 1) — older clusters may lack it']) +
    box('Canary with one number', 'Partition 2 ⇒ only Pod 2 runs v2. Looks good? Lower the partition to 0.', 'xanh'), 'r46') },

  { t: 'Scale-down and delete: disks do not disappear', body: two(
    `<table class="k8-cmp" style="font-size:17px"><tr><th style="background:#404040">Event (program 05)</th><th style="background:${G}">default: Retain / Retain</th><th style="background:${R}">whenScaled: Delete</th></tr>
<tr><td class="k8-k" style="background:${B}">create, replicas 3</td><td>PVC 0, 1, 2 new (gen 1, 2, 3)</td><td>PVC 0, 1, 2 new (gen 1, 2, 3)</td></tr>
<tr><td class="k8-k" style="background:${B}">scale down to 1</td><td>PVC 2, 1 <b>kept</b>, no Pod uses them</td><td>PVC 2, 1 <span class="do">DELETED</span></td></tr>
<tr><td class="k8-k" style="background:${B}">scale back to 3</td><td>PVC 1, 2 <b>reused</b> (data gen 2, 3)</td><td>PVC 1, 2 <b>new, empty</b> (gen 4, 5)</td></tr>
<tr><td class="k8-k" style="background:${B}">delete StatefulSet</td><td>3 PVCs left</td><td>3 PVCs left</td></tr></table>` +
    `<p class="cap" style="margin:0">Simulation 05-pvc.mjs on statefulset.yaml and extra/retention.yaml — Vietnamese output translated (“đời” = generation).</p>` +
    yml(`  persistentVolumeClaimRetentionPolicy:
    whenDeleted: Retain
    whenScaled: Delete`, { sm: true, hl: [3] }) +
    `<p style="margin:0;font-size:18px">Stable 1.32. Only scale-down / deletion count — a crashed or evicted Pod keeps its PVC. Then the PV’s reclaim policy decides (5.1).</p>`,
    icards([
      ['money', 'Orphaned disks cost money', 'Unused cloud disks are still billed. Someone has to look and clean.', O],
      ['sync', 'Old data comes back', 'Same name + namespace + template ⇒ the old PVCs are reused. A “fresh start” can show old data.', B],
      ['eye', 'Attacker’s view', 'Anyone who can create Pods there can mount a leftover PVC. Clean up after a backup, limit rights (8.1, 8.2), keep a DB password.', R],
    ], 1), 'r64') },

  { t: 'Four fields you cannot edit — and growing a disk', body: `
${icards([
    ['lock', 'selector', '', R], ['lock', 'serviceName', '', R], ['lock', 'volumeClaimTemplates', '', R], ['lock', 'podManagementPolicy', '', R],
  ], 4)}
<p style="margin:0;font-size:22px">The API rejects changes to these after creation (Kubernetes 1.37 validation). Most painful: <code>storage: 1Gi</code> → <code>5Gi</code> in the template is refused. The way around needs <code>allowVolumeExpansion: true</code>:</p>
${flow([
    { t: '1 · Back up', s: 'outside the cluster, restore tested', mau: G },
    { t: '2 · Edit each PVC', s: 'raise requests.storage', mau: B },
    { t: '3 · Remove the shell', s: '--cascade=orphan keeps Pods', mau: O },
    { t: '4 · Apply new template', s: 'adopts Pods; new size later', mau: N },
  ], { h: 118, fs: 18 })}
${two(box('--cascade=orphan', '“Delete the parent object, leave the children.” kind’s <b>standard</b> class does not enable expansion, so the lesson does not run this chain.', 'lam'),
      box('Ordered shutdown', 'Want a graceful, ordered stop? <b>Scale to 0 first.</b> Deleting the StatefulSet gives no order promise; the headless Service is deleted separately.', ''))}` },

  { t: 'Unreachable node: why it deliberately does not rush', body: two(
    `${splitBrain()}` +
    box('Trap: stuck in Terminating ⇒ --force', '<code>--grace-period=0 --force</code> only removes the <b>record</b>; the process may still run. Force only when the old machine is off or cut from disk and network.', 'do2'),
    layers([
      { t: 'Preferred', s: 'Repair the node or network — the kubelet completes the deletion', i: 'check', mau: G },
      { t: 'Preferred', s: 'Machine confirmed off: <b>out-of-service</b> taint, or delete the Node', i: 'power', mau: B },
      { t: 'Last resort', s: 'Force delete the Pod — no kubelet confirmation', i: 'warn', mau: R },
    ].map((x) => (x.i === 'power' ? { ...x, i: 'shield' } : x))) +
    sh(`$ kubectl taint nodes NODE_NAME \\
    node.kubernetes.io/out-of-service=nodeshutdown:NoExecute
$ kubectl get pods -A -o wide
$ kubectl taint nodes NODE_NAME \\
    node.kubernetes.io/out-of-service=nodeshutdown:NoExecute-`, { title: 'reference — not run; third line only after recovery', sm: true }) +
    `<p style="margin:0;font-size:17px">A Deployment replaces the Pod after ~300 s; a StatefulSet waits for <b>confirmation</b>. The taint (1.28) force deletes + detaches volumes — a <b>local disk</b> still cannot move.</p>`, 'r46') },

  { t: 'Try it on kind: five steps', body: two(
    cmp(['Step', 'What to check (reference — not run in the lesson)'], [
      ['1 · apply -k', 'Pod 0 Ready, then 1, then 2; three PVCs <code>data-labflow-node-0..2</code> Bound'],
      ['2 · call by name', 'one “start” line, delete Pod 1, then <b>two</b> lines — old one intact'],
      ['3 · partition 2', 'only <code>labflow-node-2</code> replaced; several ControllerRevisions'],
      ['4 · bad image', 'only Pod 2 in ImagePullBackOff; after the fix it waits until you delete it'],
      ['5 · scale, delete', 'one Pod left, still three PVCs — still Bound after the delete'],
    ], { fs: 17, kw: 160, hm: ['#404040', B] }),
    sh(`$ kubectl -n bai-5-2 exec client -- wget -qO- \\
    http://labflow-node-1.labflow-node:8080/history.log
$ kubectl -n bai-5-2 delete pod labflow-node-1
$ kubectl -n bai-5-2 wait --for=condition=Ready \\
    pod/labflow-node-1
$ kubectl -n bai-5-2 exec client -- wget -qO- \\
    http://labflow-node-1.labflow-node:8080/history.log`, { title: 'reference — step 2, not run', sm: true }) +
    sh(`$ kubectl -n bai-5-2 set image statefulset/labflow-node \\
    node=busybox:khong-co-tag-nay
$ kubectl -n bai-5-2 set image statefulset/labflow-node \\
    node=busybox:1.36
$ kubectl -n bai-5-2 delete pod labflow-node-2`, { title: 'reference — step 4 (excerpt), not run', sm: true }) +
    box('Clean up', '<code>kubectl delete -k chay/k8s-5-2-statefulset/k8s --ignore-not-found</code> deletes the namespace and the PVCs; with <b>standard</b> the data is gone.', 'do2'), 'r46') },

  { t: 'At work — and does cuongthai.com need one?', body: two(
    `<p style="margin:0;font-weight:700;color:${N}">How companies do it</p>` +
    steps(['Few write a database StatefulSet from scratch: a vetted <b>chart</b>, an <b>operator</b> or a managed DB — but on-call still reads the StatefulSet underneath',
      'Manifests in Git, reviewed; changes to <code>volumeClaimTemplates</code> or <code>whenScaled</code> get close review',
      'Runbook: lowest non-Ready Pod first · revert + delete for a stuck rollout · never force delete before checking the node',
      'Review PVCs with no Pod; upgrade clusters on schedule, backups checked first (6.4)']),
    icards([
      ['server', 'cuongthai.com today', 'One PostgreSQL + Redis on Docker Compose, one VPS. Compose already gives stable names, data outside the container and restarts.', B],
      ['x', 'Never scale a DB in Compose', '<code>docker compose up --scale</code> makes copies share <b>one</b> named volume.', R],
      ['check', 'Worth it when all three hold', 'You already run Kubernetes · two or more members with own data · the team can back up, replicate and restore. Otherwise: managed DB (5.3).', G],
    ], 1), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'StatefulSet vs Deployment?', 'Fixed numbered names, own DNS names via a headless Service, one PVC each, ordered by default. Mistake: “a Deployment cannot mount volumes”.'],
    ['1–2 yrs', 'Pod number 2 never appears?', 'Find the lowest-numbered Pod that is not Ready: describe, logs, is its PVC Bound? Not “switch to Parallel” — the field is immutable.'],
    ['1–2 yrs', 'Scale 3 → 1 → 3: the data?', 'PVCs kept by default ⇒ 1 and 2 get their old disks (data may lag the primary). whenScaled: Delete ⇒ new empty disks.'],
    ['3+ yrs', 'Node unreachable — force delete?', 'Not yet: dead or cut off? Fence it. Powered off for sure ⇒ out-of-service taint, remove it after recovery. A local disk cannot move.'],
  ], { kw: 120, fs: 22, hm: ['#404040', O, G] }) + box('Common mistakes', 'Only looking at the missing Pod · “scaling down loses data” · treating <code>--force</code> as a normal way to unstick things.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Each Pod gets a lasting <b>identity</b>: ordinal, DNS name (headless Service), own PVC — the IP can change</li>
<li>It neither <b>replicates data</b> nor <b>elects a primary</b> for you</li>
<li>Created from 0 up; deleted and updated from the top down — one non-Ready Pod <b>blocks the chain</b></li>
<li>Broken rollout ⇒ <b>revert the template and delete</b> the Pods that got the bad version</li>
<li>Scale-down and delete <b>keep PVCs</b> by default — cleaning and backups are your job</li>
<li>No <code>--force</code> until you are sure the old process has stopped</li>
</ul>
${box('Next', '<b>5.3 — Running Postgres on Kubernetes (and whether you should)</b>: hand-written StatefulSet vs CloudNativePG vs a managed service.', 'lam')}` },
]);
