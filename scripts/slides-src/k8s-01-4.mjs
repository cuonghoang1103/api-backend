/**
 * k8s-01-4 — Kubernetes · Chapter 1 · Lesson 1.4 "Labels, selectors and namespaces" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s01-pods-and-kubectl.mjs › k8s-1-4-label. Output kubectl = chép từ bài (máy soạn không có cụm,
 * kubectl chạy --local / --dry-run=client). Bảng chọn Pod / quota = số liệu đọc từ output 03-chon.mjs, 04-service.mjs, 05-quota.mjs
 * (chương trình in tiếng Việt ⇒ slide ghi lại bằng bảng/hình tiếng Anh, không dán nguyên).
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-01-4', code: 'K8S 1.4', title: 'Labels, selectors and namespaces', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const ok = `<span style="color:${G};font-weight:800;font-size:22px">●</span>`;
const no = `<span style="color:#ccc">–</span>`;

/* Bốn Pod trong bai-1-4-prod (labflow-pods.yaml) — thẻ nhãn. */
const podCard = (ten, nhan, m = G, ghi = '') => `<div style="border:2px solid ${m};border-radius:10px;background:${m}10;padding:7px 10px">
<div style="display:flex;align-items:center;gap:7px;font-weight:800;color:${m};font-size:18px">${ic('pod', { s: 22, m })}${ten}</div>
<div style="font-family:Menlo,monospace;font-size:13px;line-height:1.35;color:#333;margin-top:3px">${nhan.join('<br>')}</div>${ghi ? `<div style="font-size:13px;color:${R};margin-top:2px">${ghi}</div>` : ''}</div>`;

/* Quota: 5 Pod nộp lần lượt — trạng thái + CPU đã dùng sau mỗi lần (đọc từ output 05-quota.mjs). */
const quota = () => {
  const P = [['thu-1', 1, 200, 'admitted', 'req 200m / 128Mi'], ['thu-2', 1, 400, 'admitted', 'req 200m / 128Mi'], ['thu-3', 0, 400, '403', 'no requests set'],
    ['thu-4', 0, 400, '403', 'would be 600m > 500m'], ['thu-5', 1, 500, 'admitted', 'req 100m / 128Mi']];
  const W = 600, H = 400, bx = 40, bw = 82, gap = (W - 2 * bx - 5 * bw) / 4, y0 = 330, hmax = 210;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="20" y1="${y0 - hmax}" x2="${W - 10}" y2="${y0 - hmax}" stroke="${R}" stroke-width="2.5" stroke-dasharray="8 5"/>`;
  s += `<text x="${W - 10}" y="${y0 - hmax - 8}" text-anchor="end" font-size="16" font-weight="700" fill="${R}">hard cap requests.cpu = 500m</text>`;
  s += `<line x1="20" y1="${y0}" x2="${W - 10}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  P.forEach(([t, okk, cpu, st, why], i) => {
    const x = bx + i * (bw + gap), h = (cpu / 500) * hmax, m = okk ? G : R;
    s += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" rx="6" fill="${okk ? '#cfe9d8' : '#f3f3f3'}" stroke="${okk ? G : '#bbb'}" stroke-width="2"/>`;
    s += `<text x="${x + bw / 2}" y="${y0 - h + 22}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${cpu}m</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 24}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 46}" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${okk ? '✓ admitted' : '✗ 403'}</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 65}" text-anchor="middle" font-size="11.5" fill="#555">${why}</text>`;
  });
  s += `<text x="20" y="22" font-size="16" fill="#555">CPU requests used in the namespace after each submission</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Pods and kubectl', bai: '1.4' }, [
  { cover: true, t: 'Labels, selectors<br>and namespaces', sub: 'Nobody calls a Pod by its name —<br>they call by label, inside a namespace.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Attach <b>labels</b> correctly — and know the rules kubectl does <b>not</b> check for you</li>
<li>Write a <b>selector</b> with every operator and <b>predict</b> exactly what it picks</li>
<li>See how Services, Deployments and NetworkPolicies depend on selectors — and fail <b>silently</b></li>
<li>Split environments with <b>namespaces</b>, and know what a namespace does <b>not</b> protect</li>
<li>Cap a namespace with a <b>ResourceQuota</b></li>
</ul>
${box('Why it matters', 'Pods are born and die all the time and their names change. Who gets traffic, which Pods a Deployment counts, and how a test copy stays away from the real one — all of it is labels.', 'lam')}` },

  { t: 'A label is a badge, a selector is a call by badge', body: `
<p style="margin:0">The manager does not shout “you, at table 3” — they call <b>“everyone wearing a kitchen badge on the evening shift”</b>. Staff change; the call never needs editing.</p>
${flow([
    { t: 'Pods carry labels', s: 'app=labflow-api, env=prod', mau: G },
    { t: 'A selector sets a condition', s: 'app=labflow-api', mau: O },
    { t: 'The result is a set', s: 'recomputed on every change', mau: B },
  ], { h: 130, fs: 21 })}
${icards([
    ['tag', 'Label', 'A short <code>key: value</code> pair on an object, e.g. <code>app: labflow-api</code>.', G],
    ['search', 'Selector', 'A condition on labels: “every Pod with <code>app=labflow-api</code>”.', O],
    ['folder', 'Namespace', 'An area inside the cluster — names only need to be unique <b>within</b> it.', B],
  ], 3)}
${box('Same word, different thing', 'A <b>Linux namespace</b> is a kernel mechanism used to build containers. A <b>Kubernetes namespace</b> only partitions objects in the API — it builds no wall in the kernel.', 'do2')}` },

  { t: 'Attaching labels: name vs label vs annotation', body: two(
    yml(`metadata:
  name: labflow-api-2
  namespace: bai-1-4-prod
  labels:
    app: labflow-api
    tier: backend       # backend / frontend
    env: prod           # environment
    version: "1.1"      # numbers must be quoted
    track: canary       # trial release
  annotations:
    labflow.example/gia-lap-chua-san-sang: "true"`, { hl: [4, 5, 6, 7, 8, 9] }),
    icards([
      ['target', 'name', 'Points at exactly <b>one</b> object of a kind in a namespace.', B],
      ['tag', 'label', 'Describes an attribute so you can <b>select groups</b>. Many objects share it.', G],
      ['file', 'annotation', 'A note for people and tools (owner, runbook link). Selectors <b>cannot</b> use it.', O],
    ], 1), 'r64') },

  { t: 'kubectl label — real client output (--local, no cluster)', body: `
${cmp(['Command: kubectl label --local -f pod.yaml …', 'Real result'], [
    ['<code>owner=nhom-3</code>', '<span class="xanh">labels</span> <code>{"app":"labflow-web","env":"dev","owner":"nhom-3","tier":"frontend"}</code>'],
    ['<code>env=prod</code>', `<code style="color:${R}">error: 'env' already has a value (dev), and --overwrite is false</code>`],
    ['<code>env=prod --overwrite</code>', '<span class="xanh">labels</span> <code>{"app":"labflow-web","env":"prod","tier":"frontend"}</code>'],
    ['<code>tier-</code>', '<span class="xanh">labels</span> <code>{"app":"labflow-web","env":"dev"}</code> — trailing minus removes'],
    ['<code>ghi-chu=ban thu</code>', `<code style="color:${R}">error: invalid label value: "ghi-chu=ban thu"</code>`],
    ['<code>x=-sai</code>', `<code style="color:${R}">error: invalid label value: "x=-sai"</code>`],
    ['<code>x=aaa…</code> (64 × a)', `<code style="color:${R}">error: invalid label value: "x=aaa…": must be no more than 63 characters</code>`],
    ['<code>_khoa=1</code>', '<span class="do">accepted!</span> <code>{"_khoa":"1",…}</code> — but breaks the documented rules'],
    ['<code>a/b/c=1</code>', '<span class="do">accepted!</span> <code>{"a/b/c":"1",…}</code> — only one <code>/</code> is allowed'],
  ], { kw: 300, fs: 16.5, hm: ['#404040', B] })}
${box('“It printed” does not mean “it is valid”', 'Client-side kubectl lets <code>_khoa</code> and <code>a/b/c</code> through. On a real submission the <b>API server</b> is the final check.', 'do2')}` },

  { t: 'Label rules and the recommended label set', body: two(
    cmp(['Part', 'Documented rule'], [
      ['Key prefix', 'Optional DNS subdomain ≤ 253 chars + <code>/</code>. <code>kubernetes.io/</code>, <code>k8s.io/</code> reserved.'],
      ['Key name', 'Required, ≤ 63 chars, begins &amp; ends with a letter/digit; <code>- _ .</code> inside.'],
      ['Value', '≤ 63 chars, may be empty, same begin/end rule. <b>Always a string.</b>'],
    ], { fs: 18, hm: ['#404040', B] }),
    cmp(['app.kubernetes.io/…', 'Answers', 'LabFlow'], [
      ['name', 'Which application?', 'labflow-api'],
      ['instance', 'Which installation?', 'labflow-dev'],
      ['version', 'Which version?', '"1.0"'],
      ['component', 'Role in architecture?', 'api'],
      ['part-of', 'Part of which system?', 'labflow'],
      ['managed-by', 'Which tool manages it?', 'Helm'],
    ], { fs: 18, hm: ['#404040', O, G], km: G }), 'r46') + box('Trap — hand-labelling a Deployment’s Pod', 'The replacement Pod is cast from <code>spec.template</code> and does <b>not</b> carry your manual label. <code>kubectl label deployment …</code> labels the Deployment, not its Pods. Edit <code>spec.template.metadata.labels</code> — which triggers a rolling update.', 'do2') },

  { t: 'Selector operators — and objects WITHOUT the key', body: `
${cmp(['On the command line', 'Reads as', 'Object without that key'], [
    ['<code>env=prod</code> (or <code>==</code>)', 'env equals prod', 'not selected'],
    ['<code>env!=prod</code>', 'env differs from prod', '<b class="do">selected!</b>'],
    ['<code>tier in (backend,frontend)</code>', 'tier is in the list', 'not selected'],
    ['<code>tier notin (frontend)</code>', 'tier is not in the list', '<b class="do">selected!</b>'],
    ['<code>track</code>', 'has the key track', 'not selected'],
    ['<code>!track</code>', 'does not have the key track', 'selected'],
  ], { kw: 330, fs: 20, hm: ['#404040', B, R] })}
${two(box('Comma = AND', 'Every condition must hold. Label selectors have <b>no OR</b> between conditions.', 'lam'),
      box('Need “or”?', 'Use <code>in</code> for several values of <b>one</b> key: <code>env in (dev,staging)</code>.', 'xanh'))}` },

  { t: 'Predict, then check: 4 Pods in bai-1-4-prod', body: `
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">
${podCard('labflow-api-1', ['app=labflow-api', 'tier=backend', 'env=prod', 'version=1.0'])}
${podCard('labflow-api-2', ['app=labflow-api', 'tier=backend', 'env=prod', 'version=1.1', 'track=canary'], G)}
${podCard('labflow-web-1', ['app=labflow-web', 'tier=frontend', 'env=prod'], B)}
${podCard('go-loi', ['app=labflow-debug', '(no env, no tier)'], R)}
</div>
${cmp(['-l selector', 'api-1', 'api-2', 'web-1', 'go-loi'], [
    ['<code>app=labflow-api</code>', ok, ok, no, no],
    ['<code>app=labflow-api,version=1.0</code>', ok, no, no, no],
    ['<code>env!=prod</code>', no, no, no, ok],
    ['<code>env,env!=prod</code>', no, no, no, no],
    ['<code>tier in (backend,frontend)</code>', ok, ok, ok, no],
    ['<code>tier notin (frontend)</code>', ok, ok, no, ok],
    ['<code>track</code> / <code>!track</code>', `<span class="nho">!track</span> ${ok}`, `<span class="nho">track</span> ${ok}`, `<span class="nho">!track</span> ${ok}`, `<span class="nho">!track</span> ${ok}`],
  ], { kw: 360, fs: 15.5, hm: ['#404040', G, G, B, R] })}
<p class="nho" style="margin:-4px 0 0;font-size:16px">Simulation <code>03-chon.mjs</code> on <code>labflow-pods.yaml</code> — same rules as kubernetes.io.</p>` },

  { t: 'Trap: cleaning up with a negative condition', body: vsd(
    `<p style="margin:0 0 8px;font-size:21px">“Delete everything that is not production”:</p>${sh(`$ kubectl delete pods -l 'env!=prod'`)}
<p style="margin:10px 0 0;font-size:21px">Also deletes every Pod that simply <b>forgot</b> the <code>env</code> label — like <b>go-loi</b>.</p>`,
    `<p style="margin:0 0 8px;font-size:21px">Say exactly what you mean, and look first:</p>${sh(`$ kubectl get pods -n bai-1-4-prod -l 'env,env!=prod'
$ kubectl delete pods -n bai-1-4-prod -l 'env,env!=prod'`, { sm: true })}
<p style="margin:10px 0 0;font-size:21px"><code>env,env!=prod</code> = “has env <b>and</b> env is not prod” ⇒ <b>0 Pods</b> here.</p>`,
    '✗ Dangerous', '✓ Safe habit') + box('Rule', 'Before any delete by selector: run <b>get</b> with the same selector and namespace, read the list, only then change <code>get</code> to <code>delete</code>.', 'xanh') },

  { t: 'Selectors inside a manifest', body: two(
    yml(`apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: vi-du-bieu-thuc
spec:
  replicas: 1
  selector:
    matchLabels:
      tier: backend
    matchExpressions:
      - { key: env, operator: In, values: [dev, prod] }
      - { key: track, operator: DoesNotExist }`, { hl: [8, 9, 10, 11, 12], sm: true }),
    `<ul style="font-size:21px">
<li><b>matchLabels</b> — exact pairs</li>
<li><b>matchExpressions</b> — <code>In</code>, <code>NotIn</code>, <code>Exists</code>, <code>DoesNotExist</code></li>
<li>All lines joined with <b>AND</b> — in Deployment, ReplicaSet, DaemonSet, Job</li>
</ul>
${box('Simulated result (-A)', 'dev/labflow-api-1 · dev/labflow-worker-1 · prod/labflow-api-1 — the canary <b>api-2</b> is excluded by <code>DoesNotExist</code>.', 'xanh')}
${box('Not the same', 'A Service’s <code>spec.selector</code> accepts only <code>key: value</code>. A <b>field</b> selector (<code>--field-selector status.phase=Running</code>) filters object fields, not labels.', 'lam')}`, 'r64') },

  { t: 'Who uses selectors — and what a wrong one does', to: true, body: `
${flow([
    { t: 'Client', s: 'calls labflow-api', mau: O },
    { t: 'Service', s: 'selector: app=labflow-api', mau: B },
    { t: 'EndpointSlice', s: 'addresses + readiness', mau: N },
    { t: 'Pod', s: 'normally only Ready Pods', mau: G },
  ], { h: 140, fs: 22 })}
${cmp(['Who', 'Selects', 'If the selector is wrong'], [
    ['Service', 'Pods that get traffic', '<b class="do">Nobody serves the request.</b> No error at apply time.'],
    ['Deployment / ReplicaSet', 'Which Pods are its own', 'Not matching the template: rejected. Too broad: may touch others’ Pods.'],
    ['NetworkPolicy (8.2)', 'Pods the rule governs', 'The Pod to protect stays outside. <code>podSelector: {}</code> = every Pod.'],
    ['Pod nodeSelector', 'Nodes allowed to run it', 'No node matches ⇒ the Pod stays <b>Pending</b>.'],
  ], { kw: 260, fs: 20.5, hm: ['#404040', B, R] })}` },

  { t: 'One extra hyphen: a Service that reaches nobody', body: two(
    yml(`apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: bai-1-4-prod
spec:
  selector:
    app: labflow-web
    tier: front-end      # Pods say: frontend
  ports:
    - port: 80
      targetPort: 80`, { hl: [9], sm: true }),
    cmp(['Service (namespace)', 'Labels match', 'Gets traffic'], [
      ['labflow-api (dev)', 'labflow-api-1', 'labflow-api-1'],
      ['labflow-api (prod)', 'labflow-api-1, labflow-api-2', 'labflow-api-1 <span class="nho">(api-2 simulated not Ready)</span>'],
      ['labflow-web (prod)', '<b class="do">(none)</b>', '<b class="do">NOBODY</b>'],
    ], { fs: 17.5, hm: ['#404040', B, G] }) +
    box('What to see', 'Two Services named <b>labflow-api</b> never mix — each selects only in its own namespace. The <code>front-end</code> typo is valid YAML with a valid schema, so <b>no error</b> is raised.', 'do2'), 'r46') +
    `<p class="nho" style="margin:0"><code>port</code> = where clients call the Service · <code>targetPort</code> = the container port that receives it (e.g. 80 → 3000).</p>` },

  { t: 'Deployment selector: only labels that never change', body: vsd(
    `<p style="margin:0 0 6px;font-size:20px">Put <code>app.kubernetes.io/version</code> into the selector, then upgrade the template to 1.1:</p>
${yml(`selector:
  matchLabels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev
    app.kubernetes.io/version: "1.0"`, { hl: [5], sm: true })}
<p style="margin:8px 0 0;font-size:20px">⇒ <b>no longer matches</b> — and in <code>apps/v1</code> the selector <b>cannot be edited</b> after creation.</p>`,
    `<p style="margin:0 0 6px;font-size:20px">Selector = stable identity; version lives only in the template:</p>
${yml(`selector:
  matchLabels:
    app.kubernetes.io/name: labflow-api
    app.kubernetes.io/instance: labflow-dev
template:
  metadata:
    labels: { …, app.kubernetes.io/version: "1.0" }`, { sm: true })}
<p style="margin:8px 0 0;font-size:20px">A typo (<code>labflow-apl</code>) ⇒ selector ≠ template labels ⇒ <b>API server rejects</b> it.</p>`,
    '✗ Version in the selector', '✓ name + instance only') + box('pod-template-hash', 'On a cluster, <code>--show-labels</code> shows one label not in your file: <b>pod-template-hash</b>. The Deployment adds it to tell revisions apart — never edit it by hand (Lesson 2.1).', 'lam') },

  { t: 'Namespaces: floors of one building', body: layers([
      { t: 'Cluster level', s: 'in <b>no</b> namespace: Node, PersistentVolume, StorageClass, ClusterRole, Namespace objects', i: 'server', mau: N },
      { t: 'namespace dev', s: 'Pod, Deployment, Service, ConfigMap, Secret, PVC, ResourceQuota — dev’s own', i: 'folder', mau: G },
      { t: 'namespace prod', s: 'the same kinds, <b>same names allowed</b>, entirely different objects', i: 'folder', mau: B },
    ]) + two(cmp(['Built-in namespace', 'Purpose'], [
      ['default', 'Where objects land when you name no area'],
      ['kube-system', 'Kubernetes’ own components (CoreDNS…). Keep out.'],
      ['kube-public', 'Public cluster data'],
      ['kube-node-lease', 'Lease objects: nodes report “I am alive”'],
    ], { fs: 18, hm: ['#404040', B] }),
    box('A building with floors', 'Every floor may have a “room 301”; power, water and foundations are shared. Namespaces <b>do not nest</b>.', 'lam') + box('Reserved', 'The prefix <code>kube-</code> belongs to the system.', ''), 'r64') },

  { t: 'kubectl generates them — read what it chose for you', body: two(
    sh(`$ kubectl create namespace labflow-dev \\
    --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}`, { sm: true }) +
    box('Calling across namespaces', 'Same namespace: <code>labflow-api</code>. Another one: <code>labflow-api.bai-1-4-prod</code> = <code>labflow-api.bai-1-4-prod.svc.cluster.local</code> (Lesson 3.2).', 'lam'),
    sh(`$ kubectl create service clusterip labflow-api \\
    --tcp=80:3000 -n labflow-dev --dry-run=client -o yaml
…
spec:
  ports:
  - name: 80-3000
    port: 80
    protocol: TCP
    targetPort: 3000
  selector:
    app: labflow-api
  type: ClusterIP`, { sm: true, hl: [10, 11] }) +
    box('Notice', 'kubectl set <code>selector: app: labflow-api</code> <b>from the name</b>. If your Pods carry other labels, this Service reaches nobody.', 'do2')) },

  { t: 'What does a namespace actually stop?', body: cmp(['Goal', 'Is creating a namespace enough?'], [
    ['dev and prod use the same object names', '<b class="xanh">Yes.</b>'],
    ['Developers cannot change prod', '<b class="lam">Not yet</b> — needs <b>RBAC</b> (8.1); the namespace is where you attach permissions.'],
    ['Dev cannot eat all resources', '<b class="lam">Not yet</b> — needs a <b>ResourceQuota</b>.'],
    ['Dev Pods cannot call prod Pods', '<b class="lam">Not yet</b> — the network is <b>open by default</b>; needs a NetworkPolicy the CNI enforces.'],
    ['Dev cannot take down a shared machine', '<b class="do">No</b> — nodes are shared between namespaces.'],
    ['Rehearsing a Kubernetes upgrade', '<b class="do">No</b> — one control plane for the whole cluster; needs a separate cluster.'],
  ], { kw: 420, fs: 20, hm: ['#404040', B] }) + box('Proof from the lesson', 'A busybox Pod in <b>prod</b> runs <code>wget http://labflow-api.bai-1-4-dev</code> and gets the nginx welcome page — namespaces do not block the network by themselves.', 'do2') },

  { t: 'ResourceQuota: a cap for a whole namespace', body: two(
    yml(`apiVersion: v1
kind: ResourceQuota
metadata:
  name: han-muc-dev
spec:
  hard:
    pods: "4"
    requests.cpu: 500m
    requests.memory: 512Mi`, { hl: [7, 8, 9] }) +
    `<ul style="font-size:19.5px">
<li>Over the cap ⇒ <b>403 Forbidden</b></li>
<li>CPU/memory capped ⇒ new Pods <b>must declare</b> requests (or limits)</li>
<li>Changing the cap does not touch existing objects</li>
<li><code>200m</code> = 0.2 of a core</li>
</ul>`,
    quota() + `<p class="nho" style="margin:0">thu-4 is blocked although a Pod slot is free — hitting <b>one</b> cap is enough. Simulation <code>05-quota.mjs</code>.</p>`, 'r46') },

  { t: 'Three levels of separation', body: layers([
    { t: 'Level 1 · env label', s: 'For filtering and reporting. <b>Not isolation</b>: one command missing its selector touches both.', i: 'tag', mau: O },
    { t: 'Level 2 · one namespace per env', s: 'A place for permissions, quotas, network rules. Still shared nodes and control plane.', i: 'folder', mau: B },
    { t: 'Level 3 · separate prod cluster', s: 'Failures or upgrades in the test cluster do not touch prod. Costs more money and work.', i: 'shield', mau: G },
  ], { thut: 60 }) + two(
    box('Do not over-use namespaces', 'Two <b>versions</b> of the same software? That is what labels are for, not namespaces.', 'lam'),
    box('No undo', '<code>kubectl delete namespace …</code> deletes Deployments, Services, Secrets, <b>PVCs</b> — possibly the data. It shows <b>Terminating</b> for a while.', 'do2')) },

  { t: 'Attacker’s view, a real outage, and cuongthai.com', to: true, body: icards([
    ['warn', 'A label is not a lock', 'A Service trusts labels, not “who created the Pod”. Anyone who can create Pods in prod can label one <code>app: labflow-api</code> and receive real requests — login tokens included. Defend with RBAC, Git-only changes, and listing who each selector picks.', R],
    ['fire', 'Reddit, 14 Mar 2023', 'After upgrading 1.23 → 1.24, Calico still selected nodes by <code>node-role.kubernetes.io/master</code> — a label replaced by <code>…/control-plane</code>. Down for hours. Before upgrades, search selectors on system labels.', O],
    ['server', 'cuongthai.com', 'One VPS + Compose: separate environments with <code>docker compose -p</code>, own env file, own DB. On 10/10/2026 dev runs with the real R2 key left 98 junk files in prod — a namespace would not have stopped it.', B],
  ], 3) + box('Lesson', 'Real environment separation = separate <b>keys</b>, <b>databases</b> and configuration — not just a separate area name.', 'xanh') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Labels select groups; annotations are notes; a name is exactly one object</li>
<li>A comma in a selector is <b>AND</b>; <code>!=</code> and <code>notin</code> also select objects <b>lacking the key</b></li>
<li>A wrong Service selector raises <b>no error</b> — look at the EndpointSlices</li>
<li>A Deployment selector holds only <b>stable</b> labels: it cannot be edited later</li>
<li>A namespace separates names and anchors RBAC, quotas, network rules — alone it neither blocks the network nor splits machines</li>
</ul>
${box('Next', '<b>1.5 — Lab 1</b>: rescue a broken manifest handover & Project Milestone 1.', 'lam')}` },
]);
