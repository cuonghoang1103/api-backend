/**
 * k8s-01-2 — Kubernetes · Chapter 1 · Lesson 1.2 "kubectl you use every day" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s01-pods-and-kubectl.mjs › k8s-1-2-kubectl.
 * Output terminal = chép nguyên từ bài (kubectl client 1.34.1 thật gọi máy chủ GIẢ của demo 03/04 — dòng tiêu đề tiếng Việt của demo bỏ đi,
 * không dán). Bảng ready/waiting = số liệu đọc từ output 04-jsonpath.mjs.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-01-2', code: 'K8S 1.2', title: 'kubectl you use every day', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Giải phẫu một lệnh: kubectl <verb> <type> <name> <flags> — rộng chip = 15,7 px/ký tự (mono 26px). */
const anatomy = () => {
  const parts = [['kubectl', 'the tool', '#666666'], ['describe', '&lt;verb&gt;', O], ['pod', '&lt;type&gt;', B], ['labflow-api', '&lt;name&gt;', G], ['-n labflow', '&lt;flags&gt;', N]];
  const ws = parts.map(([t]) => t.length * 15.7 + 30), gap = 16, tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = (1110 - tot) / 2, s = `<svg viewBox="0 0 1110 120" width="1110" height="120" font-family="Arial">`;
  parts.forEach(([t, l, m], i) => {
    s += `<rect x="${x}" y="8" width="${ws[i]}" height="54" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + ws[i] / 2}" y="44" text-anchor="middle" font-family="Menlo,monospace" font-size="26" font-weight="700" fill="${m}">${t}</text>`;
    s += `<text x="${x + ws[i] / 2}" y="94" text-anchor="middle" font-size="20" font-weight="700" fill="${m}">${l}</text>`;
    x += ws[i] + gap;
  });
  return s + '</svg>';
};

/* Bẫy context: hai terminal dùng chung MỘT tệp kubeconfig ⇒ lệnh xoá trần rơi vào prod. */
const shared = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
<defs><marker id="sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
<rect x="0" y="14" width="300" height="86" rx="10" fill="#0f1720"/><text x="14" y="40" font-size="16" font-weight="700" fill="#a9b7c6">Terminal A — opened this morning</text>
<text x="14" y="74" font-family="Menlo,monospace" font-size="12" fill="#7ee787">$ kubectl delete pod labflow-api</text>
<rect x="0" y="128" width="300" height="86" rx="10" fill="#0f1720"/><text x="14" y="154" font-size="16" font-weight="700" fill="#a9b7c6">Terminal B — a minute ago</text>
<text x="14" y="188" font-family="Menlo,monospace" font-size="12" fill="#7ee787">$ kubectl config use-context prod-gia</text>
<line x1="302" y1="57" x2="366" y2="100" stroke="${N}" stroke-width="3" marker-end="url(#sa)"/>
<line x1="302" y1="171" x2="366" y2="130" stroke="${N}" stroke-width="3" marker-end="url(#sa)"/>
<rect x="370" y="60" width="330" height="110" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2.5"/>
<text x="535" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="${N}">ONE shared kubeconfig</text>
<text x="535" y="130" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">current-context: prod-gia</text>
<text x="535" y="156" text-anchor="middle" font-size="15" fill="#666">use-context WRITES this file</text>
<line x1="702" y1="100" x2="766" y2="62" stroke="${R}" stroke-width="3.5" marker-end="url(#sa)"/>
<rect x="770" y="14" width="340" height="96" rx="12" fill="#fdf0ee" stroke="${R}" stroke-width="3"/>
<text x="940" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="${R}">prod-gia ("production")</text>
<text x="940" y="78" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#333">DELETE …/pods/labflow-api</text>
<rect x="770" y="128" width="340" height="86" rx="12" fill="#f4f4f4" stroke="#aaa" stroke-width="2"/>
<text x="940" y="162" text-anchor="middle" font-size="20" font-weight="700" fill="#777">kind-labflow (lab)</text>
<text x="940" y="192" text-anchor="middle" font-size="16" fill="#888">the cluster you THOUGHT you hit</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 1 — Pods and kubectl', bai: '1.2' }, [
  { cover: true, t: 'kubectl you use<br>every day', sub: 'get · describe · logs · exec · jsonpath · context —<br>and never deleting in the wrong cluster.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>What kubectl really is: an <b>HTTP client</b> of the API server — and the requests it sends</li>
<li><b>kubeconfig &amp; context</b>: which cluster you are talking to, as whom, in which namespace</li>
<li>A sensible inspection order: <b>get → describe → logs → exec / port-forward</b></li>
<li><b>-o yaml</b> and <b>jsonpath</b>: the original record, not the summary</li>
<li>Changing safely: <b>generate → server dry run → diff → apply → verify</b></li>
</ul>
${box('Key idea', 'The same command, character for character, can land on a different cluster. Knowing <b>where</b> it goes is the whole skill.', 'do2')}` },

  { t: 'kubectl = the phone line to head office', body: `
${flow([
    { t: 'kubectl (laptop)', s: 'reads kubeconfig', mau: N },
    { t: 'API server', s: 'who are you? may you?', mau: B },
    { t: 'etcd', s: 'read / write the object', mau: G },
    { t: 'kubelet', s: 'relays logs, exec', mau: O },
  ], { h: 130, fs: 21 })}
${anatomy()}
${two(box('kubectl does NOT…', 'run containers, talk to Docker on your laptop, or read etcd. It reads a config file, sends an <b>HTTP request</b>, and draws the answer — like Postman that understands Kubernetes.', 'lam'),
      box('Authorization vs admission', '<b>Authorization (RBAC):</b> “may you do this?” · <b>Admission:</b> “is this object acceptable?” — fills defaults or rejects a Pod that breaks a rule.', ''))}` },

  { t: 'Proof: kubectl is just an HTTP client', to: true, body: two(
    sh(`$ kubectl get pods
  → [lab] GET /api
  → [lab] GET /apis
  → [lab] GET /apis/apps/v1
  → [lab] GET /api/v1
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500`, { title: 'real kubectl → fake server (demo 03)' }) +
    box('Simulation scope', 'Two fake servers on 127.0.0.1 only <b>record</b> what the real kubectl 1.34.1 sends. No login, RBAC, etcd or kubelet.', 'lam'),
    `<p style="margin:0;font-size:24px">The first time, kubectl asks <b>“which resource types do you have?”</b> — this is <b>discovery</b> (<code>/api</code>, <code>/apis</code>…).</p>
<ul style="font-size:23px">
<li>Only then does it fetch the Pods</li>
<li>The answer is <b>cached on disk</b> ⇒ later calls usually skip it</li>
<li>On your own cluster add <b>${c('-v=6')}</b> to any command to print the URLs it calls</li>
</ul>
${box('Watch out', '<code>-v=8</code> prints response bodies — never share that output.', 'do2')}`, 'r64') },

  { t: 'Every daily verb is one (or a few) requests', body: cmp(['You type', 'Request the fake server recorded', 'What it means'], [
    ['<code>get pod … -o yaml</code>', 'GET …/pods/labflow-api', 'Read one object. Read only.'],
    ['<code>describe pod</code>', 'GET the Pod + GET …/events', 'No “describe API”: text assembled <b>on your machine</b>.'],
    ['<code>logs --tail=20</code>', 'GET …/pods/labflow-api/<b>log</b>', 'The <b>log subresource</b>.'],
    ['<code>exec … -- node -v</code>', '…/pods/labflow-api/<b>exec</b> + upgrade', 'Two-way stream: WebSocket first, fell back to SPDY.'],
    ['<code>scale --replicas=3</code>', 'PATCH …/deployments/labflow-api/<b>scale</b>', 'Partial update of the scale subresource.'],
    ['<code>create namespace</code>', 'POST /api/v1/namespaces', 'Create.'],
    ['<code>delete pod</code>', 'DELETE …/pods/labflow-api', '<span class="do">No confirmation asked.</span>'],
  ], { kw: 230, fs: 19, hm: ['#404040', B, G] }) + box('Subresource', 'An extra path under one object for one operation: <code>/log</code>, <code>/exec</code> on a Pod, <code>/scale</code> on a Deployment.', 'lam') },

  { t: 'kubeconfig and context — which office are you calling?', body: two(
    sh(`$ kubectl config get-contexts
CURRENT   NAME           CLUSTER        AUTHINFO        NAMESPACE
*         kind-labflow   kind-labflow   hoc-vien        labflow
          prod-gia       prod-gia       quan-tri-prod   labflow
$ kubectl config current-context
kind-labflow
$ kubectl config use-context prod-gia
Switched to context "prod-gia".
$ kubectl config current-context
prod-gia`, { sm: true, hl: [3, 10] }),
    layers([
      { t: 'clusters', s: 'where: server address', i: 'server', mau: B },
      { t: 'users', s: 'who: token / certificate', i: 'user', mau: O },
      { t: 'contexts', s: 'cluster + user + namespace', i: 'link', mau: G },
      { t: 'current-context', s: 'what a bare command follows', i: 'target', mau: R },
    ]), 'r64') + box('Four commands to memorise', '<code>get-contexts</code> (* = selected) · <code>current-context</code> · <code>use-context</code> · <code>set-context --current --namespace=…</code>. <code>config view</code> masks tokens as REDACTED; <code>--raw</code> shows them — never paste that anywhere.', 'xanh') },

  { t: 'Where does a command finally land?', to: true, body: `
${sh(`$ kubectl get pods
  → [lab] GET /api/v1/namespaces/labflow/pods?limit=500
$ kubectl get pods -n kube-system
  → [lab] GET /api/v1/namespaces/kube-system/pods?limit=500
$ kubectl get pods -A
  → [lab] GET /api/v1/pods?limit=500
$ kubectl get pods -l app=labflow-api
  → [lab] GET /api/v1/namespaces/labflow/pods?labelSelector=app=labflow-api&limit=500`, { sm: true, hl: [4, 6] })}
${two(layers([
    { t: 'Flags win', s: '<code>--kubeconfig</code> · <code>--context</code> · <code>-n</code>', i: 'term', mau: R },
    { t: 'kubeconfig', s: 'the context’s namespace', i: 'file', mau: O },
    { t: 'Fallback', s: 'no namespace ⇒ <code>default</code>', i: 'folder', mau: '#666' },
  ]), `<ul style="font-size:20px">
<li><code>-n</code> changes the <code>/namespaces/…</code> segment</li>
<li><code>-A</code> removes it (all namespaces)</li>
<li><code>-l</code> is sent to the <b>server</b>, which filters</li>
<li><code>KUBECONFIG=f1:f2</code> merges files — the value seen <b>first</b> wins</li>
</ul>`, 'r64')}` },

  { t: 'The most important trap: right command, wrong cluster', body: `
${shared()}
${sh(`$ kubectl config use-context prod-gia
$ kubectl delete pod labflow-api --wait=false
  → [prod-gia] DELETE /api/v1/namespaces/labflow/pods/labflow-api
$ kubectl --context kind-labflow delete pod labflow-api --wait=false
  → [lab] DELETE /api/v1/namespaces/labflow/pods/labflow-api`, { sm: true, hl: [3] })}
<p style="margin:0;font-size:20px">The same line <code>kubectl delete pod labflow-api</code> — but it landed on the fake “production” server. <b>Nothing on the command line tells you.</b></p>` },

  { t: 'How to never delete in the wrong environment', body: icards([
    ['term', 'Spell it out', 'For every write and delete type <code>--context</code> and <code>-n</code>. Scripts must <b>always</b> do so.', R],
    ['file', 'Separate prod kubeconfig', 'Keep production in its own file; point <code>KUBECONFIG</code> at it only when needed.', O],
    ['eye', 'Context in your prompt', 'Show the current context in the shell prompt so you see where you stand.', B],
    ['lock', 'Read-only production', 'Developers get get/describe/logs in prod; delete needs other rights.', G],
  ], 2) + box('Same class of mistake on cuongthai.com (10/10/2026)', 'Tests and dev on a personal machine used the <b>real R2 keys</b> ⇒ test junk in the production bucket, <b>98 files</b> cleaned by hand. The fix was a sandbox; with kubectl the sandbox is separate contexts + kubeconfig files + read-only prod.', 'do2') },

  { t: 'Inspect a broken Pod in a sensible order', to: true, body: `
${flow([
    { t: 'get pods', s: 'who is unwell?', mau: B },
    { t: 'describe pod', s: 'State · Last State · Events', mau: O },
    { t: 'logs --previous', s: 'what did it say before dying?', mau: N },
    { t: 'exec / port-forward', s: 'check from inside', mau: G },
  ], { h: 130, fs: 21 })}
${cmp(['Column of get pods', 'How to read it'], [
    ['READY', 'Ready containers / total — <code>1/2</code> means one is not fine'],
    ['STATUS', 'A readable summary: may say <b>CrashLoopBackOff</b> or <b>Terminating</b>, not only the phase'],
    ['RESTARTS', 'Climbing ⇒ a die-and-revive loop'],
  ], { kw: 230, fs: 21, hm: ['#404040', B] })}
${box('', '<code>kubectl get all</code> is not “everything”: it leaves out ConfigMap, Secret, Ingress, PVC. Events are kept only about <b>an hour</b>.', '')}` },

  { t: '-o yaml and jsonpath — the original record', body: two(
    vsd('<p style="margin:0;font-size:20px"><b>spec</b> — the desired state<br>“I want this” (you wrote it)</p>', '<p style="margin:0;font-size:20px"><b>status</b> — the actual state<br>“this is how it is” (the cluster)</p>', 'You write it', 'The cluster writes it') +
    `<p style="margin:0;font-size:20px">Debugging = finding where the two halves differ. Four jsonpath pieces are enough:</p>` +
    cmp(['Piece', 'Does'], [['<code>{.a.b}</code>', 'go down'], ['<code>[*]</code>', 'every element'], ['<code>{range}…{end}</code>', 'loop'], ['<code>[?(@.x=="y")]</code>', 'filter']], { fs: 19, kw: 200, hm: ['#404040', O] }),
    sh(`$ kubectl get pods -o name
pod/labflow-api
pod/labflow-worker-thong-bao
pod/labflow-db
$ kubectl get pods -o 'jsonpath={.items[*].metadata.name}'
labflow-api labflow-worker-thong-bao labflow-db
$ kubectl get pods -o 'jsonpath={.items[*].spec.containers[*].image}'
nginx:1.27 busybox:1.36 postgres:17`, { sm: true, title: 'real kubectl · sample data pods-mau.json' }) +
    box('Simulation', 'The data is hand-written (three LabFlow Pods); how kubectl evaluates the expression is real.', 'lam'), 'r46') },

  { t: 'Trap: “phase != Running” does not find broken Pods', body: `
${sh(`$ kubectl get pods -o 'jsonpath={.items[?(@.status.phase!="Running")].metadata.name}'
labflow-db`, { sm: true })}
${cmp(['Pod', 'phase', 'ready', 'waiting reason', 'restarts'], [
    ['labflow-api', 'Running', '<span class="xanh">true</span>', '—', '0'],
    ['labflow-worker-thong-bao', 'Running', '<span class="do">false</span>', '<span class="do">CrashLoopBackOff</span> (exit=1)', '4'],
    ['labflow-db', 'Pending', '(empty)', '(empty)', '(empty)'],
  ], { fs: 20, hm: ['#404040', B, G, R, O] })}
${two(box('Why the worker is missing', 'It is crash-looping, yet its <b>phase is still Running</b>. Read <code>containerStatuses[*].ready</code> and <code>state.waiting.reason</code> — or just READY/STATUS/RESTARTS.', 'do2'),
      box('Empty ≠ healthy', 'A typo (<code>.status.phases</code>) prints <b>nothing</b>, no error. Print one object with <code>-o yaml</code> before trusting an empty result.', 'do2'))}` },

  { t: 'logs, exec, port-forward — touching the container', to: true, body: `
${sh(`$ kubectl exec <pod> -- env                       # run one command and exit
$ kubectl exec -it <pod> -- sh                    # interactive shell (-i stdin, -t terminal)
$ kubectl exec -it <pod> -c <container> -- sh     # multi-container Pod: pick one
$ kubectl port-forward deploy/labflow-api 19940:80   # laptop 19940 → port 80 of ONE Pod
$ kubectl cp <pod>:/tmp/bao-cao.txt ./bao-cao.txt    # copy a file out (image needs tar)
$ kubectl logs <pod> --previous                   # the run that died`, { title: 'terminal — reference, needs a cluster' })}
${icards([
    ['link', 'The <code>--</code>', 'Everything after <code>--</code> belongs to the container, not to kubectl.', B],
    ['door', 'port-forward', 'A temporary test tunnel through the API server — not how users reach the app (Service/Ingress, Ch 3).', O],
    ['warn', 'Written in sand', 'Files changed via exec live in the writable layer — gone on recreate. Fix source → image → manifest.', R],
  ], 3)}
${box('deploy/… picks ONE Pod', 'With <code>deploy/labflow-api</code>, port-forward and logs each pick one Pod — maybe not the same one. Missing your request in the log? Use <code>logs -l app=labflow-api --prefix</code>.', 'lam')}` },

  { t: 'Changing things safely', body: two(
    sh(`$ kubectl create configmap labflow-config \\
    --from-literal=LOG_LEVEL=info -n labflow \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  LOG_LEVEL: info
kind: ConfigMap
metadata:
  name: labflow-config
  namespace: labflow`) +
    box('Draft noise', 'Remove <code>resources: {}</code>, <code>strategy: {}</code>, <code>status: {}</code> before committing.', ''),
    steps(['Edit the YAML file — <b>the file in Git is the original</b>', '<code>apply --dry-run=server -f</code> — validated, nothing stored', '<code>kubectl diff -f</code> — exit code 1 = differences', '<code>kubectl apply -f</code> — write the new desired state', '<code>kubectl get -w</code> / <code>describe</code> — did reality catch up?']) +
    box('“apply succeeded”', 'only means the API server <b>accepted</b> it — not that the app works. Step 5 is not optional.', 'do2')) },

  { t: 'Attacker’s view: a kubeconfig can run code', body: two(
    yml(`users:
  - name: khach
    user:
      exec:
        apiVersion: client.authentication.k8s.io/v1
        command: node
        args: ["chay/k8s-1-2-kubectl/plugin-vo-hai.mjs"]
        interactiveMode: Never`, { sm: true, hl: [4, 6, 7] }) +
    vsd('<p style="margin:0;font-size:19px"><code>kubectl config view</code><br>only reads the file ⇒ <b>nothing ran</b></p>', '<p style="margin:0;font-size:19px"><code>kubectl get pods</code><br>needs a login ⇒ the <b>program in the file ran</b> with your rights</p>', 'Safe', 'Triggers the command'),
    icards([
      ['x', 'Untrusted kubeconfig', 'Never use one from a stranger. Read the <code>users</code> section first.', R],
      ['lock', 'chmod 600', 'Restrict your file to yourself; never commit it or paste it into chat.', O],
      ['shield', 'Least privilege', 'Ask for your own limited account — do not borrow a teammate’s admin file.', G],
    ], 1), 'r64') + `<p class="nho" style="margin:0">The <code>exec</code> mechanism is legitimate (clouds use it for short-lived tokens). Demo 05 uses a harmless plugin that only writes a trace line.</p>` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'get vs describe vs logs?', 'get = list + summary · describe = one object + events · logs = stdout/stderr. Pending Pod ⇒ no logs, read events.'],
    ['Fresher → 1 yr', 'What is a context? How not to delete prod?', 'cluster + user + namespace. Explicit <code>--context</code>/<code>-n</code>, separate kubeconfig, prompt, read-only prod.'],
    ['1–2 yrs', 'What happens on <code>kubectl delete pod</code>?', 'DELETE → authn/authz → terminating → kubelet stop signal, grace 30 s → ReplicaSet recreates it.'],
    ['3+ yrs', 'API server overloaded by kubectl?', 'Every command is a request: use <code>-w</code> not polling, narrow with <code>-n</code>/<code>-l</code>, check calls with <code>-v=6</code>.'],
  ], { kw: 150, fs: 20, hm: ['#404040', O, G] }) + box('Common mistake', '“I will be careful” without naming a mechanism — or answering “check the logs” to every problem.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>kubectl is the API server’s <b>HTTP client</b>; <code>-v=6</code> shows what it calls</li>
<li>The <b>context</b> decides where a command lands — spell out <code>--context</code> and <code>-n</code> for writes</li>
<li>Inspect in order: <b>get → describe/events → logs → exec/port-forward</b></li>
<li><code>-o yaml</code> = spec vs status; an empty jsonpath result proves nothing</li>
<li>Change through files: <b>server dry run → diff → apply → verify</b></li>
<li>A kubeconfig is a key and can run commands — never use a stranger’s</li>
</ul>
${box('Next', '<b>1.3 — Reading and writing manifests</b>: apiVersion, kind, metadata, spec — and kubectl explain.', 'lam')}` },
]);
