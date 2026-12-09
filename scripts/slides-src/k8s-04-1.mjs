/**
 * k8s-04-1 — Kubernetes · Chapter 4 · Lesson 4.1 "ConfigMaps" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s04-configuration-and-secrets.mjs › k8s-4-1-configmap.
 * Output kubectl (--dry-run=client) = chép NGUYÊN từ bài. Các chương trình mô phỏng 02/03/04/05 in tiếng Việt ⇒ slide ghi lại
 * số liệu của chúng bằng bảng tiếng Anh (giá trị giữ nguyên, nhãn dịch), không dán nguyên. Máy soạn bài không có cụm:
 * các bước "chạy trên kind" chỉ ghi là reference, không kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-04-1', code: 'K8S 4.1', title: 'ConfigMaps', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Cơ chế kubelet tráo tệp: tên tệp → ..data → thư mục phiên bản ẩn. */
const symlinks = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
<defs><marker id="sy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
<text x="0" y="22" font-size="17" font-weight="800" fill="#555">WHAT THE APP OPENS</text>
<rect x="0" y="36" width="300" height="74" rx="11" fill="#fff7ef" stroke="${O}" stroke-width="2.5"/>
<text x="16" y="66" font-family="Menlo,monospace" font-size="19" font-weight="700" fill="${N}">banner.txt</text>
<text x="16" y="94" font-family="Menlo,monospace" font-size="14" fill="#555">→ ..data/banner.txt</text>
<rect x="0" y="128" width="300" height="74" rx="11" fill="#fff7ef" stroke="${O}" stroke-width="2.5"/>
<text x="16" y="158" font-family="Menlo,monospace" font-size="19" font-weight="700" fill="${N}">app.json</text>
<text x="16" y="186" font-family="Menlo,monospace" font-size="14" fill="#555">→ ..data/app.json</text>
<text x="150" y="236" text-anchor="middle" font-size="15" fill="#666">symlinks that never change</text>
<line x1="304" y1="73" x2="400" y2="110" stroke="${N}" stroke-width="3" marker-end="url(#sy)"/>
<line x1="304" y1="165" x2="400" y2="132" stroke="${N}" stroke-width="3" marker-end="url(#sy)"/>
<text x="555" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#555">THE SIGNPOST</text>
<rect x="404" y="70" width="300" height="100" rx="14" fill="${B}" stroke="${B}"/>
<text x="554" y="112" text-anchor="middle" font-family="Menlo,monospace" font-size="26" font-weight="800" fill="#fff">..data</text>
<text x="554" y="146" text-anchor="middle" font-size="16" fill="#e8f0f8">ONE atomic switch moves every file</text>
<line x1="708" y1="98" x2="800" y2="64" stroke="#aaa" stroke-width="3" stroke-dasharray="7 6"/>
<line x1="708" y1="142" x2="800" y2="176" stroke="${G}" stroke-width="3.5" marker-end="url(#sy)"/>
<text x="955" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#555">HIDDEN VERSION DIRS</text>
<rect x="804" y="36" width="306" height="74" rx="11" fill="#f4f4f4" stroke="#bbb" stroke-width="2"/>
<text x="822" y="66" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#888">..version_1/</text>
<text x="822" y="94" font-size="15" fill="#888">old real files — removed after the switch</text>
<rect x="804" y="128" width="306" height="74" rx="11" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>
<text x="822" y="158" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${G}">..version_2/</text>
<text x="822" y="186" font-size="15" fill="#333">new real files (banner v2)</text>
<text x="955" y="236" text-anchor="middle" font-size="15" fill="#666">on a real node the names carry a timestamp</text>
</svg>`;

/* Mount đè thư mục có sẵn trong ảnh: các tệp cũ bị che. */
const shadow = () => `<svg viewBox="0 0 520 250" width="520" height="250" font-family="Arial">
<text x="0" y="22" font-size="17" font-weight="800" fill="#555">IMAGE: /etc/nginx</text>
<rect x="0" y="34" width="220" height="200" rx="10" fill="#fff" stroke="#999" stroke-width="2"/>
${['nginx.conf', 'mime.types', 'conf.d/', 'fastcgi_params'].map((f, i) => `<text x="16" y="${70 + i * 42}" font-family="Menlo,monospace" font-size="17" fill="#333">${f}</text>`).join('')}
<text x="240" y="130" font-size="34" fill="${R}" font-weight="800">→</text>
<text x="300" y="22" font-size="17" font-weight="800" fill="${R}">AFTER configMap MOUNT</text>
<rect x="300" y="34" width="220" height="200" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2.5"/>
<text x="316" y="70" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${G}">my-extra.conf</text>
${['nginx.conf', 'mime.types', 'conf.d/'].map((f, i) => `<text x="316" y="${112 + i * 38}" font-family="Menlo,monospace" font-size="17" fill="#bbb" text-decoration="line-through">${f}</text>`).join('')}
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Configuration and secrets', bai: '4.1' }, [
  { cover: true, t: 'ConfigMaps', sub: 'Change configuration without rebuilding the image —<br>and know when a running container still sees the old value.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Feed configuration into a Pod as <b>environment variables</b> and as <b>files</b></li>
<li>Know which source wins: <b>env</b> vs <b>envFrom</b> vs the image’s <b>ENV</b></li>
<li><b>Predict</b> who sees a new value after you edit a ConfigMap — env, directory, subPath</li>
<li>Roll configuration out <b>with a way back</b>: versioned names, <b>immutable</b>, readiness</li>
<li>Debug wrong configuration from the <b>Pod status</b></li>
</ul>
${box('Key idea', 'One image, many environments: <b>build once, inject configuration at run time</b>. The hard part is not injecting it — it is knowing when a change actually arrives.', 'lam')}` },

  { t: 'A ConfigMap is the menu pinned on the wall', to: true, body: `
<p style="margin:0">Every branch uses the same recipe (the <b>image</b>). Prices and opening hours differ per branch, so they hang on a sheet on the wall (the <b>ConfigMap</b>). Changing a price = replacing the sheet, not retraining the cook.</p>
${flow([
    { t: 'You write YAML', s: 'reviewed in Git', mau: N },
    { t: 'API server', s: 'validates, accepts', mau: B },
    { t: 'etcd', s: 'stores it', mau: G },
    { t: 'kubelet', s: 'fetches it on the node', mau: O },
    { t: 'Container', s: 'gets env or files', mau: B },
  ], { h: 120, fs: 20 })}
${icards([
    ['file', '≤ 1 MiB', 'Total data per ConfigMap. Not for images or datasets.', B],
    ['folder', 'One namespace', 'A Pod can only reference ConfigMaps in its own namespace.', O],
    ['lock', 'Not secret', 'No encryption, no hiding. Passwords go in a Secret (4.2).', R],
    ['x', 'No static Pods', 'A static Pod (from a file on the node) cannot use one.', '#666666'],
  ], 4)}` },

  { t: 'Writing a ConfigMap: one for env, one for files', body: two(
    yml(`apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-env
  namespace: bai-4-1
data:
  APP_ENV: "dev"
  LOG_LEVEL: "info"
  GREETING: "hello v1"
  BOOKING_ENABLED: "false"
  MAX_BOOKINGS_PER_DAY: "3"`, { hl: [10, 11] }),
    yml(`apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-files
  namespace: bai-4-1
data:
  banner.txt: "banner v1"
  app.json: |
    {
      "labRooms": ["A101", "A102"],
      "slotMinutes": 90
    }`, { hl: [8] })) + `
<ul style="font-size:25px">
<li>Every value under <code>data</code> is a <b>string</b> — quote <code>"false"</code> and <code>"3"</code></li>
<li><code>|</code> keeps the lines below as <b>one multi-line string</b> ⇒ a whole file in one key</li>
<li><code>binaryData</code> = binary content written as base64 (spelling, <b>not</b> encryption)</li>
</ul>` },

  { t: 'Let kubectl generate the skeleton — then read it', body: two(
    sh(`$ kubectl create configmap from-file \\
    --from-file=banner.txt \\
    --from-file=welcome=banner.txt \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  banner.txt: |
    banner v1
  welcome: |
    banner v1
kind: ConfigMap
metadata:
  name: from-file`, { title: 'real kubectl · client dry run' }),
    sh(`$ kubectl create configmap from-env-file \\
    --from-env-file=settings.properties \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  APP_ENV: prod
  GREETING: hello from file
  LOG_LEVEL: '"warn"'
kind: ConfigMap
metadata:
  name: from-env-file`, { hl: [8], title: 'real kubectl · client dry run' })) + two(
    box('--from-file', 'The file name becomes the key; <code>welcome=banner.txt</code> renames it. Content keeps its trailing newline.', 'lam'),
    box('Trap: a Compose .env', '<code>LOG_LEVEL="warn"</code> — Compose strips the quotes, <b>kubectl keeps them</b>. The app gets <code>"warn"</code> and matches no level.', 'do2')) },

  { t: 'Two ways to turn a ConfigMap into env', to: true, body: cmp(['Syntax', 'What it takes', 'Fits when'], [
    ['<code>envFrom.configMapRef</code>', 'Every key; variable name = key name (optional <code>prefix</code>)', 'The ConfigMap was written for this app'],
    ['<code>env[].valueFrom.configMapKeyRef</code>', 'Exactly one key, under a name you choose', 'The ConfigMap is shared, or you need another name'],
  ], { fs: 21, hm: ['#404040', B, G] }) + two(
    layers([
      { t: '1 · env', s: 'declared one by one — beats everything', i: 'target', mau: R },
      { t: '2 · envFrom (later)', s: 'same key in two sources ⇒ later wins', i: 'layers', mau: O },
      { t: '3 · envFrom (earlier)', s: 'overridden by the later one', i: 'layers', mau: N },
      { t: '4 · image ENV', s: 'Dockerfile defaults — lowest', i: 'box', mau: '#666666' },
    ]),
    box('Do not envFrom a file map', 'A shell cannot read a variable called <code>app.json</code>. That is why the lesson keeps <b>two</b> ConfigMaps: <code>labflow-env</code> for variables, <code>labflow-files</code> for files.', 'lam'), 'r64') },

  { t: 'Which value does the container really get?', body: two(
    yml(`envFrom:
  - configMapRef:
      name: labflow-env
env:
  - name: LOG_LEVEL
    value: "debug"
  - name: DB_ADDRESS
    value: "$(DB_HOST):$(DB_PORT)"
  - name: LITERAL_TEXT
    value: "$$(DB_HOST)"
  - name: TOO_EARLY
    value: "$(DEFINED_LATER)"
  - name: DEFINED_LATER
    value: "ok"`, { hl: [5, 6, 11, 12] }),
    cmp(['Variable', 'Value', 'Came from'], [
      ['LOG_LEVEL', '<b>debug</b>', 'env (beats image <code>error</code> + map <code>info</code>)'],
      ['GREETING', 'hello v1', 'envFrom labflow-env'],
      ['DB_ADDRESS', 'labflow-db:5432', 'env, <code>$(…)</code> expanded'],
      ['LITERAL_TEXT', '<code>$(DB_HOST)</code>', '<code>$$</code> = literal text'],
      ['TOO_EARLY', '<code>$(DEFINED_LATER)</code>', '<span class="do">wrong order — left as is</span>'],
      ['ROOM_LIMIT', '3', 'configMapKeyRef → MAX_BOOKINGS_PER_DAY'],
      ['SENTRY_URL', '<i>(absent)</i>', 'key missing, <code>optional: true</code>'],
    ], { fs: 18, kw: 150, hm: ['#404040', B, G] }) + `<p class="nho" style="margin:0">Simulation 02-env.mjs (rules from kubernetes.io; image ENV is an assumption) — values from its output.</p>`, 'r46') },

  { t: '$(NAME): who substitutes, and when?', body: cmp(['You write', 'Who substitutes', 'When'], [
    ['<code>$(LOG_LEVEL)</code> — a declared variable', '<b>Kubernetes</b> (the kubelet)', 'Once, when the container is created'],
    ['<code>$(cat /etc/labflow/banner.txt)</code>', 'The <b>shell</b>: runs cat, inserts the result', 'Every time the shell reaches that line'],
    ['<code>$GREETING</code> (no parentheses)', 'The <b>shell</b>: reads its own env', 'Every time (value still from startup)'],
  ], { fs: 22, hm: ['#404040', O, G] }) + two(
    yml(`# a real app taking config only via flags
command: ["node", "server.js"]
args: ["--level=$(LOG_LEVEL)"]   # → --level=debug`) +
    `<p style="margin:0;font-size:24px">Substituted at <b>container creation</b> ⇒ editing the ConfigMap later does <b>not</b> change running args.</p>`,
    box('A missing key stops the start', 'A reference to a missing ConfigMap/key without <code>optional: true</code> ⇒ <b>container is not started</b> (<code>CreateContainerConfigError</code>). Good: failing loudly beats running with empty config. Use <code>optional</code> only with a safe default.', 'do2')) },

  { t: 'In Node.js every environment variable is a string', body: vsd(`<pre class="vs" style="margin:0">if (process.env.BOOKING_ENABLED)
  enableBooking();  // runs!</pre><p style="margin:8px 0 0;font-size:21px"><code>"false"</code> is a non-empty string ⇒ <b>true</b>.</p>`,
    `<pre class="vs" style="margin:0">const bool = (name) => {
  if (env[name] === 'true') return true;
  if (env[name] === 'false') return false;
  errors.push(name + ' must be "true" or "false"');
};</pre>`, '✗ Looks reasonable', '✓ loadConfig(): read once, check types, refuse to start') + two(
    cmp(['Input (demo 05)', 'Result'], [
      ['BOOKING_ENABLED = "false"', 'type <b>string</b>'],
      ['Boolean("false")', '<span class="do">true</span>'],
      ['"3" + 1', '<span class="do">"31"</span>'],
      ['the lesson’s file', '<code>{"bookingEnabled":false,"maxPerDay":3}</code>'],
      ['"False" and "ba"', '<span class="do">REFUSES TO START</span> — both names listed'],
    ], { fs: 19, hm: ['#404040', G] }),
    box('Not enough alone', 'Fail-fast helps a rolling update, but the Deployment still needs a <b>readinessProbe</b> (later in this lesson).', 'lam'), 'r73') },

  { t: 'Files: each key becomes a file in the mounted directory', body: two(
    yml(`volumes:
  - name: files
    configMap:
      name: labflow-files
      defaultMode: 0440
      items:
        - key: app.json
          path: conf/app.json`, { hl: [6, 7, 8] }) + `
<ul style="font-size:20px">
<li>With <code>items</code>, <b>only</b> listed keys appear — no banner.txt here</li>
<li><code>path</code> is relative ⇒ <code>/etc/labflow/conf/app.json</code></li>
<li><code>defaultMode</code> default <code>0644</code>; in JSON write the decimal</li>
</ul>`,
    shadow() + box('Trap: mounting over an existing directory', 'Everything the image had in <code>/etc/nginx</code> disappears; only the ConfigMap files remain. Mount into a <b>dedicated</b> directory. <code>subPath</code> avoids this — at a price (next slide).', 'do2'), 'r46') },

  { t: 'After you edit the ConfigMap, who sees the new value?', body: cmp(['How the app receives it', 'Running container after the edit'], [
    ['<code>env</code>, <code>envFrom</code>, <code>$(NAME)</code> in args', '<span class="do">Still the old value.</span> A new container is required.'],
    ['Volume mounted as a directory', '<span class="xanh">Files switch after a delay</span> (kubelet sync, default 1 min + cache). The app must re-read.'],
    ['Mounted with subPath', '<span class="do">Never receives updates.</span>'],
  ], { fs: 22, kw: 330, hm: ['#404040', B] }) + cmp(['Demo 03 — real process, real files', 'env', 'dir', 'subPath'], [
    ['1. container just started', 'hello v1', 'banner v1', 'banner v1'],
    ['2. ConfigMap edited, not synced yet', 'hello v1', 'banner v1', 'banner v1'],
    ['3. kubelet synced the volume', 'hello v1', '<b class="xanh">banner v2</b>', 'banner v1'],
    ['4. new container (restart)', '<b class="xanh">hello v2</b>', '<b class="xanh">banner v2</b>', '<b class="xanh">banner v2</b>'],
  ], { fs: 21, km: N, hm: ['#404040', B, G, O] }) },

  { t: 'How the kubelet swaps the files', body: `
${symlinks()}
${two(sh(`..data -> ..version_2
..version_2/
app.json -> ..data/app.json
banner.txt -> ..data/banner.txt`, { title: 'demo 03 · mount directory after the change' }) +
    `<p class="nho" style="margin:0">Demo 03 rebuilds this with real symlinks on your machine — not Kubernetes. A hard link imitates subPath.</p>`,
    box('A changed file ≠ a changed app', 'An app that read the file <b>once</b> keeps the old copy in memory. Re-read periodically or <code>fs.watchFile()</code>, and <b>validate</b> before replacing the config in use — keep the previous one on a parse error.', ''))}` },

  { t: 'Editing a ConfigMap starts no rollout', body: two(
    cmp(['Action (demo 04)', 'Template hash', 'Rollout?'], [
      ['<i>running template</i>', '<code>a73feac7</code>', ''],
      ['edit data of labflow-env', '<code>a73feac7</code>', '<span class="do">NO</span> — old Pods keep old env'],
      ['<code>kubectl rollout restart</code>', '<code>636a099f</code>', '<span class="xanh">YES</span>'],
      ['annotation with a content hash', '<code>6887d9bc</code>', '<span class="xanh">YES</span>'],
      ['rename: labflow-env-v2', '<code>42b23983</code>', '<span class="xanh">YES</span>'],
    ], { fs: 20, hm: ['#404040', B, G] }) + `<p class="nho" style="margin:0">Simulation: shortened sha256, not the real pod-template-hash.</p>`,
    box('The rule', 'A Deployment watches only <code>.spec.template</code>. Same ConfigMap name in the template ⇒ <b>nothing changed</b> as far as it knows.', 'lam') +
    box('Worse: half old, half new', 'Edit in place, then one container restarts by itself (crash, OOM):<br><code>pod-A: GREETING=hello v1</code><br><code>pod-B: GREETING=hello v2</code><br><code>exec deployment/…</code> reaches only ONE Pod — ask each Pod by name.', 'do2'), 'r64') },

  { t: 'Three ways to roll configuration out', body: cmp(['Way', 'What it does', 'Rolling back'], [
    ['<code>rollout restart</code>', 'Stamps a timestamp on the Pod template, replaces Pods gradually', 'Config is still the new one: edit back, restart again'],
    ['Hash annotation', 'Config changes ⇒ annotation changes. Helm charts do this (7.1)', 'Revert in Git, re-apply both; the hash must change back'],
    ['Versioned name <code>labflow-env-v2</code>', 'New object + new name in the Deployment. Kustomize automates it (4.4)', '<code>rollout undo</code> points back to the old name — if it still exists'],
  ], { fs: 20, kw: 210, hm: ['#404040', B, G] }) + two(
    box('Trap: rollout undo restores the config', 'History keeps <b>Pod templates only</b>. Edited <code>labflow-env</code> in place? After undo the “old” Pods still read the broken value. Fix: revert in Git, apply, then <code>rollout restart</code>.', 'do2'),
    box('immutable: true', 'Locks <code>data</code>/<code>binaryData</code>: delete and recreate only. Nobody edits live config by accident, and kubelets stop watching it ⇒ less API load. Stable since 1.21.', 'xanh')) },

  { t: 'A safe production change, step by step', body: two(
    steps(['Create <code>labflow-env-v2</code> (immutable); v1 intact', 'Rename in the Deployment ⇒ rolling update', 'New Pods must become <b>Ready</b>', 'Delete v1 when no rollback is needed']) +
    yml(`spec:
  minReadySeconds: 20
  template:
    spec:
      containers:
        - name: api
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000`, { sm: true }),
    cmp(['You declare', 'New Pod reads bad config, exits after 2 s'], [
      ['Nothing', '<span class="do">May count as available</span> ⇒ rollout continues, old Pods replaced'],
      ['<code>minReadySeconds: 20</code>', 'Did not last 20 s ⇒ rollout waits. Fails after 20 s? Slips through'],
      ['readinessProbe on valid config', '<span class="xanh">Never Ready</span> ⇒ rollout does not continue'],
    ], { fs: 19, kw: 160, hm: ['#404040', B] }) +
    box('Still your job', 'A stalled rollout does not roll itself back. With 2 replicas and 25 %, maxUnavailable rounds down to 0 ⇒ old Pods keep serving.', ''), 'r46') },

  { t: 'Wrong configuration? Read the Pod status first', to: true, body: icards([
    ['x', 'CreateContainerConfigError', 'env/envFrom points at a missing ConfigMap or key. Read Events in <code>describe</code>; check name, key, namespace.', R],
    ['clock', 'Stuck in ContainerCreating', 'Events say <b>FailedMount</b>: the volume points at a missing ConfigMap, or a missing key in <code>items</code>.', O],
    ['sync', 'CrashLoopBackOff', 'The container starts, the app exits — e.g. its config check failed. Read <code>logs --previous</code>.', N],
    ['eye', 'Running, but behaves as before', 'Env, directory or subPath? Pod created before or after the edit? Does the app re-read?', B],
  ], 2) + sh(`$ kubectl -n bai-4-1 get configmap labflow-env -o yaml
$ kubectl -n bai-4-1 get pods -l app=labflow-api
$ kubectl -n bai-4-1 exec <pod-name> -- env             # repeat for EVERY Pod
$ kubectl -n bai-4-1 exec <pod-name> -- cat /etc/labflow/app.json`, { title: 'terminal — reference, needs a cluster' }) },

  { t: 'Attacker’s view — and configuration in the wrong place', body: two(
    icards([
      ['eye', 'Read access = a map', 'Internal addresses, feature flags — and sometimes a connection string with a password someone pasted in.', O],
      ['bolt', 'Write access = behaviour', 'Point a payment URL at their own machine, lower checks, edit a proxy config — no code touched.', R],
      ['shield', 'Defences', 'RBAC write only for roles that need it (8.1) · every change via Git + review · never dump <code>process.env</code> into logs.', G],
    ], 1),
    box('cuongthai.com, 10/10/2026', 'Tests/dev on a personal machine used the <b>real R2 keys</b> ⇒ test junk in the production bucket, <b>98 files</b> removed by hand; one run sent a real report email. Fix: a sandbox for storage and email outside production.', 'do2') +
    box('How far Kubernetes helps', 'Separate dev/prod namespaces: a dev Pod <b>cannot</b> reference prod objects. But copying prod values into a dev ConfigMap — the cluster neither knows nor stops you.', 'lam') +
    box('One VPS?', 'Compose + an env file is enough. ConfigMaps pay off with several machines, environments or people.', ''), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'ConfigMap vs Secret?', 'Non-secret config outside the image vs sensitive data — a Secret is only base64 by default, <b>not</b> encryption.'],
    ['Intern', 'How can a ConfigMap reach a Pod?', 'env (envFrom, configMapKeyRef), files via a volume, <code>$(NAME)</code> in command/args. Same namespace only.'],
    ['1–2 yrs', 'You edited a ConfigMap, the app did not change. Check?', 'Env needs new Pods; a directory needs kubelet sync + app re-read; subPath never changes.'],
    ['3+ yrs', 'Design a safe production config change.', 'Immutable, versioned names via Git ⇒ rolling update; readinessProbe on valid config; revert = rename back.'],
  ], { kw: 110, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', '“A Secret is encrypted, so it’s safe” · “the Deployment rolls out automatically when the ConfigMap changes” · only <code>rollout restart</code> with no way back.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>A ConfigMap keeps <b>non-secret</b> config out of the image; values are <b>strings</b>, ≤ 1 MiB</li>
<li><b>env</b> beats <b>envFrom</b>, both beat the image’s ENV; a missing required key stops the start</li>
<li>A directory mount <b>hides</b> what the directory already held</li>
<li>Env stays put · mounted files change after a while · <b>subPath never changes</b></li>
<li>Editing a ConfigMap starts <b>no rollout</b>: restart, hash annotation or versioned names</li>
<li>Config that must be reversible is <b>never edited in place</b></li>
</ul>
${box('Next', '<b>4.2 — Secrets, and why base64 is not encryption</b>: what a Secret really protects, and what it does not.', 'lam')}` },
]);
