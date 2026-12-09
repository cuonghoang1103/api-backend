/**
 * k8s-01-3 — Kubernetes · Chapter 1 · Lesson 1.3 "Reading and writing manifests" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s01-pods-and-kubectl.mjs › k8s-1-3-yaml.
 * Output: dòng tiếng Anh chép nguyên từ bài (kubectl client 1.34.1, không cụm). Output demo có tiêu đề/cột tiếng Việt (01-giai-phau,
 * 02-hai-bo-doc, 03-client-khong-kiem) KHÔNG dán — chuyển thành bảng số liệu đọc từ output, tiêu đề cột tiếng Anh.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, timeline, loop, steps, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-01-3', code: 'K8S 1.3', title: 'Reading and writing manifests', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Đường tra cứu kubectl explain: deployment → spec → strategy → rollingUpdate. */
const explainPath = () => {
  const p = ['deployment', 'spec', 'strategy', 'rollingUpdate'], m = [B, O, G, N];
  let s = `<svg viewBox="0 0 520 300" width="520" height="300" font-family="Arial">`;
  p.forEach((t, i) => {
    const x = 20 + i * 40, y = 10 + i * 68, w = 260;
    s += `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="${m[i]}14" stroke="${m[i]}" stroke-width="2.5"/>`;
    s += `<text x="${x + 16}" y="${y + 33}" font-family="Menlo,monospace" font-size="21" font-weight="700" fill="${m[i]}">${i ? '.' : ''}${t}</text>`;
    if (i < p.length - 1) s += `<path d="M${x + 24},${y + 50} v18 h22" fill="none" stroke="#b85a2b" stroke-width="2.5"/>`;
  });
  s += `<text x="20" y="290" font-size="17" fill="#555">Follow the path with dots — the answer comes from YOUR cluster.</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Pods and kubectl', bai: '1.3' }, [
  { cover: true, t: 'Reading and writing<br>manifests', sub: 'apiVersion · kind · metadata · spec —<br>look up any field instead of guessing.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>A manifest is an <b>order form</b>: the four boxes <b>apiVersion · kind · metadata · spec</b></li>
<li>Why a Deployment has <b>two</b> spec blocks (a form inside a form)</li>
<li>Finding the right field with <b>kubectl explain</b> — no memorising, no guessing</li>
<li>The YAML traps: <b>yes → true</b>, <b>0644 → 420</b>, duplicate keys, Tabs</li>
<li><b>Who catches which mistake</b>: your laptop, a linter, the API server — or nobody</li>
</ul>
${flow([
    { t: 'apiVersion', s: 'which edition', mau: B },
    { t: 'kind', s: 'which form', mau: O },
    { t: 'metadata', s: 'the header', mau: G },
    { t: 'spec', s: 'the request', mau: N },
  ], { h: 110, fs: 22 })}
${box('Habit to keep', 'When you mean text, <b>quote it</b>. When you do not know a field, <b>look it up</b>.', 'xanh')}` },

  { t: 'A manifest is an order form, not a script', body: two(
    yml(`# map: key: value
metadata:
  name: labflow-api
# list: each item starts with "- "
containers:
  - name: api
    image: nginx:1.27
  - name: log
    image: busybox:1.36
# scalar: one single value
replicas: 2`) +
    box('Three shapes only', 'Indent with <b>spaces</b>, never Tab · same level = same column · <code>---</code> separates documents in one file.', 'lam'),
    `<p style="margin:0;font-size:20px">You do not phone each cook — you fill in a form: “branch LabFlow, <b>always two teams</b>, this recipe”. It says <b>what</b>, not which steps.</p>` +
    cmp(['compose.yaml', 'Kubernetes (rough)'], [
      ['services.api.image', 'Deployment → …containers[].image'],
      ['environment', 'containers[].env (or ConfigMap, 4.1)'],
      ['ports', 'containerPort + a Service object'],
      ['deploy.replicas', 'spec.replicas'],
      ['one file, many services', 'many objects, separated by <code>---</code>'],
    ], { fs: 17, hm: [O, B] }), 'r46') },

  { t: 'Four boxes on every form', body: `
${layers([
    { t: 'apiVersion', s: 'which <b>edition</b> of the form: group/version — <code>apps/v1</code>, core group is just <code>v1</code>', i: 'tag', mau: B },
    { t: 'kind', s: 'which <b>form</b>: <code>Deployment</code> — capitalised exactly as documented', i: 'layers', mau: O },
    { t: 'metadata', s: 'the <b>header</b>: name, namespace, labels, annotations', i: 'file', mau: G },
    { t: 'spec', s: 'the <b>request</b>: the desired state', i: 'target', mau: N },
    { t: 'status', s: 'the <b>reply stamp</b>: actual state, written by the cluster — <b>you do not write it</b>', i: 'check', mau: '#888888' },
  ])}
${two(box('alpha / beta', 'A version with <b>alpha</b> or <b>beta</b> in it is not stable yet.', ''), box('Must match', 'apiVersion and kind are a pair: <code>apps/v1</code> + <code>Deployment</code>, <code>v1</code> + <code>Service</code>.', 'lam'))}` },

  { t: 'apiVersion ↔ kind, and not every object has spec', body: two(
    cmp(['apiVersion', 'kind'], [
      ['v1', 'Pod, Service, ConfigMap, Secret, Namespace, PVC'],
      ['apps/v1', 'Deployment, ReplicaSet, StatefulSet, DaemonSet'],
      ['batch/v1', 'Job, CronJob'],
      ['networking.k8s.io/v1', 'Ingress, NetworkPolicy'],
      ['autoscaling/v2', 'HorizontalPodAutoscaler'],
      ['policy/v1', 'PodDisruptionBudget'],
      ['rbac.authorization.k8s.io/v1', 'Role, RoleBinding, ClusterRole…'],
    ], { fs: 16, hm: ['#404040', B] }),
    `<p style="margin:0;font-size:19px">Real kubectl 1.34.1 (client only) generated six kinds — their other top-level keys:</p>` +
    cmp(['kind', 'other top-level keys'], [
      ['Namespace', 'metadata, spec, status'],
      ['ConfigMap', '<b class="do">data</b>, metadata'],
      ['Deployment', 'metadata, spec, status'],
      ['Service', 'metadata, spec, status'],
      ['Job', 'metadata, spec, status'],
      ['RoleBinding', 'metadata, <b class="do">roleRef, subjects</b>'],
    ], { fs: 17, hm: ['#404040', G] }) +
    box('Rule', '<b>apiVersion, kind, metadata</b> are always there — the rest depends on the kind. An empty <code>status</code> in a draft: delete it.', 'xanh'), 'r46') },

  { t: 'Trap: copying a manifest from an old blog', to: true, body: `${timeline([
    ['1.16', 'Deployment beta gone', ['apps/v1beta1,', 'extensions/v1beta1']],
    ['1.22', 'Ingress beta gone', ['beta Ingress versions', 'removed']],
    ['1.25', 'CronJob beta gone', ['batch/v1beta1', 'removed']],
    ['today', 'Your cluster', ['ask it, not the blog:', 'kubectl api-resources']],
  ], { hl: [3], h: 240 })}
${vsd('<p style="margin:0;font-size:21px">The YAML is <b>perfectly valid YAML</b> — so it must work.</p>', '<p style="margin:0;font-size:21px">APIs get <b>removed</b>. A newer cluster refuses the old apiVersion. Check the <b>Deprecated API Migration Guide</b> and <code>kubectl api-resources</code>.</p>', '✗ Assumption', '✓ Reality')}` },

  { t: 'metadata — the header of the form', to: true, body: icards([
    ['file', 'name', 'Required in files you apply. Unique per kind within a namespace.', B],
    ['folder', 'namespace', 'The compartment. If omitted, the current context or <code>-n</code> decides.', O],
    ['tag', 'labels', 'Short key–value pairs used to <b>select</b> objects (lesson 1.4).', G],
    ['book', 'annotations', 'Notes for people and tools — <b>not</b> used for selection.', N],
  ], 2) + two(
    box('Name rules', 'Lowercase letters, digits, <code>-</code> and <code>.</code>; start/end with a letter or digit; ≤ 253 chars (some kinds: 63). Label value ≤ 63. <b class="do">LabFlow_API</b> is not valid.', 'do2'),
    box('Fields the cluster adds', '<code>uid</code> · <code>resourceVersion</code> (changes on each write) · <code>generation</code> · <code>creationTimestamp</code> · sometimes <code>ownerReferences</code>.', 'lam')) },

  { t: 'spec vs status — the reconcile loop', body: two(
    loop([
      { t: 'You', s: 'spec.replicas: 2', i: 'user', mau: N },
      { t: 'Controller', s: 'compare desired vs actual', i: 'search', mau: B },
      { t: 'Cluster', s: 'status.readyReplicas', i: 'server', mau: G },
      { t: 'Again', s: 'keeps watching', i: 'sync', mau: O },
    ], { w: 560, h: 450, r: 180, bw: 190, c: 'reconcile', cs: 'until they match' }),
    `<ul style="font-size:22px">
<li><b>spec</b> (specification) = what you ask for</li>
<li><b>status</b> = what exists right now</li>
<li>A <b>controller</b> compares them over and over: fewer Pods than desired? create · more? delete</li>
<li>A Pod dies ⇒ the gap reappears ⇒ closed again</li>
</ul>
${box('Like the manager', 'walking round the restaurant, counting cooks against the staffing contract.', 'lam')}`) },

  { t: 'A Deployment is a form that contains another form', body: two(
    yml(`spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27`, { hl: [4, 5, 8, 9] }),
    steps([
      '<b>Deployment → metadata</b> — name of the Deployment',
      '<b>Deployment → spec</b> — replicas, selector, template',
      '<b>spec.selector.matchLabels</b> — which Pods count as mine',
      '<b>spec.template.metadata.labels</b> — stamped on each new Pod, must satisfy the selector',
      '<b>spec.template.spec.containers</b> — what actually runs',
    ]) + box('Rejected', 'Template labels that do not satisfy the selector ⇒ the API server rejects it — and in <code>apps/v1</code> the selector <b>cannot change</b> after creation.', 'do2'), 'r46') },

  { t: 'kubectl explain — the dictionary of fields', body: two(
    sh(`$ kubectl explain --help
Examples:
  # Get the documentation of the resource and its fields
  kubectl explain pods
  # Get all the fields in the resource
  kubectl explain pods --recursive
  # Get the explanation for deployment in supported api versions
  kubectl explain deployments --api-version=apps/v1
  # Get the documentation of a specific field of a resource
  kubectl explain pods.spec.containers`, { sm: true, title: 'terminal — help text, excerpt (Examples)' }) +
    box('On your kind cluster', '<code>kubectl --context kind-labflow explain deployment.spec.strategy.rollingUpdate</code> prints a description and the child fields with their <b>types</b>.', 'lam'),
    explainPath() + box('Why not a blog?', 'explain asks <b>your</b> cluster, so the answer matches its version.', 'xanh'), 'r64') },

  { t: 'Writing a manifest: generate, trim, look up, check', to: true, body: `
${flow([
    { t: 'Generate', s: 'kubectl create', mau: B },
    { t: 'Trim', s: 'status, resources: {}', mau: O },
    { t: 'Add', s: 'look up with explain', mau: G },
    { t: 'Check', s: 'dry-run=server, diff', mau: N },
    { t: 'Git', s: 'commit, review, apply', mau: R },
  ], { h: 120, fs: 21 })}
${two(yml(`-  replicas: 2
+  replicas: 3`) + `<p class="nho" style="margin:4px 0 0">kubectl diff: <b>-</b> = now in the cluster, <b>+</b> = after apply, no output = no change. (Illustration, shortened — not captured output.)</p>`,
      box('Reverse direction: cluster → file', '<code>get -o yaml</code> gives far more than you wrote. The cleaned sample still holds server <b>defaults</b>: <code>revisionHistoryLimit: 10</code>, <code>progressDeadlineSeconds: 600</code>, <code>maxSurge: 25%</code> — keep them only if you mean to pin them. The best source is <b>the file already in Git</b>.', ''))}` },

  { t: 'Quote your strings: one file, two readers', body: two(
    cmp(['You write', 'kubectl reads', 'js-yaml 4 reads'], [
      ['tra_loi: yes', '<b class="do">true</b>', '"yes"'],
      ['tat: off', '<b class="do">false</b>', '"off"'],
      ['chu_n: n', '<b class="do">false</b>', '"n"'],
      ['quyen: 0644', '<b class="do">420</b>', '644'],
      ['so_khong_dau: 010', '<b class="do">8</b>', '10'],
      ['phien_ban: 1.10', '1.1', '1.1'],
      ['hang_nghin: 1_000', '1000', '"1_000"'],
      ['co_nhay: "yes"', '<b class="xanh">"yes"</b>', '<b class="xanh">"yes"</b>'],
    ], { fs: 17, hm: ['#404040', R, B] }),
    `<p style="margin:0;font-size:19px">kubectl follows older <b>YAML 1.1</b> rules, js-yaml 4 follows <b>YAML 1.2</b> — your Node check may see something else than the cluster receives.</p>` +
    yml(`env:
  - name: BAT_THONG_BAO
    value: yes      # read as true: refused
  - name: BAT_THONG_BAO
    value: "yes"    # a string: accepted`, { sm: true, hl: [3] }) +
    box('Refused, not stored', 'env.value, ConfigMap data and labels accept only strings ⇒ a boolean is refused. Also: <code>memory: 400m</code> = 0.4 byte — you wanted <code>400Mi</code>.', 'do2'), 'r46') },

  { t: 'kubectl --local is not a validator', body: `
${cmp(['File', 'Mistake inside', 'kubectl --local', 'js-yaml'], [
    ['sai-truong.yaml', 'unknown field <code>imagepullpolicy</code>, <code>value: 3000</code>, <code>replicas</code> in a Pod', '<b class="do">exit 0 — accepted</b>', 'reads it'],
    ['sai-kind.yaml', '<code>kind: Pood</code>, name <code>LabFlow_API</code>', '<b class="do">exit 0 — accepted</b>', 'reads it'],
    ['sai-trung-khoa.yaml', '<code>image</code> written twice', '<b class="do">exit 0 — first line silently gone</b>', '<b class="xanh">duplicated mapping key</b>'],
    ['sai-tab.yaml', 'Tab in indentation', '<b class="xanh">exit 1</b>', '<b class="xanh">tab characters…</b>'],
    ['sai-nhan.yaml', 'label value <code>yes</code>', '<b class="xanh">exit 1</b>', 'reads it'],
  ], { fs: 18.5, kw: 220, hm: ['#404040', O, R, B] })}
${sh(`error: error parsing sai-tab.yaml: error converting YAML to JSON: yaml: line 4: found character that cannot start any token
error: unable to decode "sai-nhan.yaml": json: cannot unmarshal bool into Go struct field ObjectMeta.metadata.labels of type string`, { sm: true, title: 'the only two errors kubectl --local raised' }).replace('<pre>', '<pre style="font-size:12.5px">').replace('<div class="term', '<div style="flex:none" class="term')}
${box('Lesson', 'Exit 0 let through an unknown field, a wrong type, <code>kind: Pood</code> and an invalid name. For fields and types <b>the server is the judge</b>: <code>apply --dry-run=server</code>.', 'do2')}` },

  { t: 'Four layers of mistakes, four different catchers', to: true, body: `
${cmp(['Layer', 'Example', 'Who catches it'], [
    ['YAML syntax', 'Tab, crooked indentation', 'Any reader, on your machine'],
    ['Duplicate key', '<code>image</code> written twice', 'A <b>linter</b> / strict YAML reader, locally or in CI — <b>not kubectl, not the server</b>'],
    ['Schema', 'unknown field, wrong type, bad name', 'The <b>API server</b> (<code>--dry-run=server</code>)'],
    ['Meaning', 'non-existent image tag, Service selector typo, <code>memory: 400m</code>', '<b class="do">Often nobody</b> at submit time — you see it in the running result'],
  ], { fs: 20, kw: 190, hm: ['#404040', O, G] })}
${two(box('Trap: --validate=ignore', 'Does not fix the file — unknown fields are <b>silently dropped</b>. Your setting never takes effect and nothing tells you. Keep the default <b>strict</b>.', 'do2'),
      box('Crooked by 4 spaces', '<code>ports:</code> moved left is still valid YAML — but now belongs to the <b>Pod</b>, not the container ⇒ “unknown field <code>spec.template.spec.ports</code>”.', ''))}` },

  { t: 'Attacker’s view — and real outages', to: true, body: icards([
    ['warn', 'apply -f https://…', 'Lets a stranger’s file create objects with <b>your</b> permissions — and the file behind the link can change. Download, read, search for <code>cluster-admin</code>, <code>privileged</code>, <code>hostPath</code>, then apply the local copy.', R],
    ['bolt', 'CVE-2019-11253', 'A crafted YAML/JSON request with nested anchors (<code>&amp;name</code> / <code>*name</code>) exhausted the API server’s CPU and memory. Keep clusters patched; no write access for untrusted callers.', O],
    ['fire', 'Reddit, 14/03/2023', 'Down for hours after 1.23 → 1.24: Calico selected nodes by <code>node-role.kubernetes.io/master</code>, which no longer existed. A selector matching nothing is not a syntax error.', N],
  ], 3) + box('cuongthai.com, 18/08/2026', 'Image built with the wrong Dockerfile ⇒ backend restarted endlessly, API 502 for ~7 minutes. A flawless manifest would not have caught it — a rolling update with a <b>readiness probe</b> would keep old Pods serving (lessons 2.2, 6.1).', 'lam') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Main parts of a manifest?', 'apiVersion, kind, metadata, <b>usually</b> spec; the cluster writes status. ConfigMap has data, RoleBinding roleRef/subjects.'],
    ['Intern', 'You forget a field name?', '<code>kubectl explain</code> along the field path — it reflects your cluster’s schema. Never guess then switch validation off.'],
    ['1–2 yrs', '<code>--dry-run=client</code> vs <code>=server</code>?', 'Client prints what would be sent; server runs validation + admission without storing.'],
    ['3+ yrs', 'Stop broken manifests reaching prod?', 'Git review, schema + deprecated-API checks in CI, server dry run, admission policies, progressive rollout with probes.'],
  ], { kw: 120, fs: 20, hm: ['#404040', O, G] }) + box('Common mistake', '“Every object has spec” — or treating a client dry run as a test.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>apiVersion, kind, metadata</b> always; spec / data / roleRef depend on the kind</li>
<li><b>spec</b> = what you want, <b>status</b> = what the cluster has — never write status</li>
<li>Do not guess field names: follow the path with <b>kubectl explain</b></li>
<li><b>Quote</b> anything that must be text — readers disagree about <code>yes</code> and <code>0644</code></li>
<li>The <b>API server</b> judges fields and types (<code>--dry-run=server</code>); only a <b>linter</b> sees duplicate keys</li>
<li>A valid manifest can still be wrong — always look at the running result</li>
</ul>
${box('Next', '<b>1.4 — Labels, selectors and namespaces</b>.', 'lam')}` },
]);
