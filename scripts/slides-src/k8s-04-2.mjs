/**
 * k8s-04-2 — Kubernetes · Chapter 4 · Lesson 4.2 "Secrets, and why base64 is not encryption" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s04-configuration-and-secrets.mjs › k8s-4-2-secret.
 * Output kubectl (--dry-run=client) = chép NGUYÊN từ bài. Chương trình 02/03/04/05 in tiếng Việt ⇒ slide ghi lại số liệu của chúng bằng
 * bảng tiếng Anh (giá trị giữ nguyên — mọi mật khẩu đều là FAKE-… của bài, nhãn dịch), không dán nguyên. Máy soạn không có cụm:
 * các bước trên kind chỉ là reference, không kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps, hub, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-04-2', code: 'K8S 4.2', title: 'Secrets, and why base64 is not encryption', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';

/* Secret labflow-db đi vào Pod: env DB_USER, tệp mật khẩu trên tmpfs, env chỉ chứa đường dẫn. */
const intoPod = () => `<svg viewBox="0 0 546 400" width="546" height="400" font-family="Arial">
<defs><marker id="ip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
<rect x="0" y="126" width="170" height="142" rx="14" fill="${B}"/>
${ic('key', { x: 70, y: 142, s: 30, m: '#fff' })}
<text x="85" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Secret</text>
<text x="85" y="218" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#e8f0f8">labflow-db</text>
<text x="85" y="240" text-anchor="middle" font-size="13" fill="#cfe0f0">DB_USER</text><text x="85" y="256" text-anchor="middle" font-size="13" fill="#cfe0f0">DB_PASSWORD</text>
<line x1="172" y1="170" x2="248" y2="62" stroke="${N}" stroke-width="3" marker-end="url(#ip)"/>
<line x1="172" y1="220" x2="248" y2="200" stroke="${N}" stroke-width="3" marker-end="url(#ip)"/>
<rect x="252" y="14" width="284" height="92" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2.5"/>
<text x="268" y="44" font-size="16" font-weight="800" fill="${N}">env DB_USER</text>
<text x="268" y="68" font-size="14" fill="#444">secretKeyRef — set when the</text>
<text x="268" y="88" font-size="14" fill="#444">container is created</text>
<rect x="252" y="150" width="284" height="100" rx="12" fill="#f1f9f4" stroke="${G}" stroke-width="2.5"/>
<text x="268" y="178" font-size="16" font-weight="800" fill="${G}">file (mode 0400)</text>
<text x="268" y="202" font-family="Menlo,monospace" font-size="13" fill="#333">/run/secrets/labflow/db-password</text>
<text x="268" y="230" font-size="14" fill="#444">volume backed by tmpfs (in memory)</text>
<rect x="252" y="294" width="284" height="92" rx="12" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>
<text x="268" y="324" font-size="16" font-weight="800" fill="${B}">env DB_PASSWORD_FILE</text>
<text x="268" y="348" font-size="14" fill="#444">only a PATH — logging it</text>
<text x="268" y="368" font-size="14" fill="#444">leaks no password</text>
<line x1="396" y1="292" x2="396" y2="254" stroke="${B}" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#ip)"/>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Configuration and secrets', bai: '4.2' }, [
  { cover: true, t: 'Secrets, and why<br>base64 is not encryption', sub: 'Whoever can read the object has the password —<br>so who can read it?' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Create a Secret properly — <b>data</b>, <b>stringData</b>, <b>type</b> — and decode one yourself</li>
<li>Hand a password to a Pod as a <b>file</b>, and know why that beats an env variable</li>
<li>Find the <b>indirect read paths</b>: list, creating Pods, exec, the infrastructure</li>
<li>Turn on <b>encryption at rest</b> in etcd in the right order — and know what it does not stop</li>
<li>Rotate a password without a window where logins fail</li>
</ul>
${box('Key idea', 'A Secret <b>hides nothing by itself</b>. What it gives you is a separate read permission — protecting the content is your work.', 'do2')}` },

  { t: 'A Secret is an envelope, not a safe', body: `
<p style="margin:0">The manager files the safe key in an <b>envelope</b>: kept apart from the menu, sent only to the branch that needs it. But the envelope has <b>no lock</b> — whoever holds it opens it.</p>
${flow([
    { t: 'You', s: 'command or manifest', mau: N },
    { t: 'API server', s: 'checks permission', mau: B },
    { t: 'etcd', s: 'unencrypted by default', mau: R },
    { t: 'kubelet', s: 'only for Pods on its node', mau: O },
    { t: 'Container', s: 'sees the real text', mau: G },
  ], { h: 116, fs: 20 })}
${cmp(['', 'ConfigMap', 'Secret'], [
    ['Meant for', 'Configuration anyone may see', 'Passwords, tokens, private keys'],
    ['Values in data', 'Plain text', 'Written as base64'],
    ['Read permission', 'Resource <code>configmaps</code>', 'Resource <code>secrets</code>, granted separately'],
    ['On the node', 'Files in a volume', 'Files in a volume backed by <b>tmpfs</b> (memory)'],
    ['Encrypted out of the box?', '<span class="do">No</span>', '<span class="do">No</span> (by default)'],
  ], { fs: 18, kw: 230, hm: ['#404040', B, O] })}` },

  { t: 'Writing a Secret: data, stringData and type', body: two(
    yml(`apiVersion: v1
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-2
type: Opaque
data:
  DB_USER: bGFiZmxvdw==
stringData:
  DB_PASSWORD: "FAKE-pass-4-2"`, { hl: [8, 10] }) + `
<ul style="font-size:23px">
<li><b>data</b>: values already in base64</li>
<li><b>stringData</b>: plain text; the API server converts it and merges into data — <b>wins</b> on a shared key</li>
</ul>`,
    cmp(['type', 'Used for', 'Required keys'], [
      ['Opaque (default)', 'Anything you define', 'None enforced'],
      ['kubernetes.io/tls', 'HTTPS certificates (3.3)', '<code>tls.crt</code>, <code>tls.key</code>'],
      ['kubernetes.io/ dockerconfigjson', 'Private image registry login', '<code>.dockerconfigjson</code>'],
      ['kubernetes.io/basic-auth', 'User name + password', '<code>username</code> / <code>password</code>'],
      ['kubernetes.io/ssh-auth', 'SSH key', '<code>ssh-privatekey</code>'],
    ], { fs: 17, hm: ['#404040', B, G] }) + `<p class="nho" style="margin:0">The API server checks the keys a type requires. Every password in this lesson is fake and contains FAKE.</p>`, 'r46') },

  { t: 'kubectl generates it — and copies it twice', body: two(
    sh(`$ kubectl create secret generic labflow-db \\
    --from-literal=DB_PASSWORD=FAKE-pass-4-2 \\
    --save-config --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFL…g==
kind: Secret
metadata:
  annotations:
    kubectl.kubernetes.io/last-applied-configuration: |
      {"kind":"Secret","apiVersion":"v1",
       "metadata":{"name":"labflow-db"},
       "data":{"DB_PASSWORD":"RkFL…g=="}}
  name: labflow-db`, { sm: true, hl: [6, 13], title: 'real kubectl · client dry run (JSON line wrapped)' }),
    icards([
      ['file', 'Copied into an annotation', '<code>--save-config</code> (and ordinary <code>apply</code>) store the whole content in <b>last-applied-configuration</b>. Blurring only <code>data</code> in a screenshot is not enough.', R],
      ['key', 'Registry & TLS too', 'One decode of <code>.dockerconfigjson</code> shows <code>"password":"FAKE-token"</code>; the TLS private key is only base64 as well.', O],
      ['term', 'Shell history', '<code>--from-literal=…</code> leaves the password in history. Use <code>--from-file</code> and delete the file, or a secret tool (4.3).', B],
    ], 1)) },

  { t: 'base64 is a way of writing, not a lock', body: cmp(['Name', 'Needs a key?', 'Original back?', 'Used to'], [
    ['encoding — base64', '<span class="do">No</span>', 'Anyone can', 'Carry bytes in text (YAML/JSON)'],
    ['encryption — AES-GCM', '<span class="xanh">Yes</span>', 'Only with the key', 'Hide content'],
    ['hashing — bcrypt', 'No', 'Cannot be reversed', 'Check user passwords'],
  ], { fs: 21, kw: 270, hm: ['#404040', B, G, O] }) + two(
    cmp(['Demo 02', 'Result'], [
      ['<code>base64 -d</code> of <code>bGFiZmxvdw==</code>', '<b>labflow</b> — no key needed'],
      ['stringData merged into data', '<code>DB_PASSWORD: RkFL…g==</code>'],
      ['AES-256-GCM, right key', '<span class="xanh">FAKE-pass-4-2</span>'],
      ['AES-256-GCM, wrong key', '<span class="do">Unsupported state or unable to authenticate data</span>'],
    ], { fs: 18, km: N, hm: ['#404040', G] }),
    box('Morse code', 'base64 uses 64 safe characters and a <b>public rule</b>. Anyone with the table reads it at once. Why use it then? To carry <b>binary</b> data in YAML/JSON.', 'lam'), 'r64') },

  { t: 'Two classic ways to leak or break a Secret', to: true, body: `<div style="font-size:22px;font-weight:800;color:${R}">Trap 1 — converting to base64 with echo</div>` +
    cmp(['Command (demo 02)', 'base64', 'Bytes'], [
      ['printf \'FAKE-pass-4-2\' | base64', '<code>RkFL…g==</code>', '13, last byte <code>0x32</code>'],
      ['echo \'FAKE-pass-4-2\' | base64', '<code>RkFLRS1wYXNzLTQtMg<b class="do">o=</b></code>', '<span class="do">14, last byte 0x0a</span> (newline)'],
    ], { fs: 19, km: '#555', hm: ['#404040', B, O] }) + two(
    box('Looks exactly right — and fails', '<code>echo</code> appends a newline ⇒ the database rejects the login. Use <code>printf \'%s\'</code>, <code>echo -n</code>, stringData, or <code>kubectl create secret</code>.', 'do2'),
    `<div style="font-size:22px;font-weight:800;color:${R}">Trap 2 — secret.yaml pushed to Git</div>` +
    steps(['Treat the password as <b>leaked</b> — base64 or not', '<b>Change</b> the password first', 'Only then clean the Git history']) +
    `<p class="nho" style="margin:0">Familiar in group projects (SWP391): <code>git add .</code> on the whole <code>k8s/</code> folder. Safe secrets in Git ⇒ 4.3.</p>`) },

  { t: 'Handing the password to a Pod as a file', body: two(
    yml(`env:
  - name: DB_USER
    valueFrom:
      secretKeyRef: {name: labflow-db, key: DB_USER}
  - name: DB_PASSWORD_FILE
    value: /run/secrets/labflow/db-password
volumeMounts:
  - name: db-secret
    mountPath: /run/secrets/labflow
volumes:
  - name: db-secret
    secret:
      secretName: labflow-db
      defaultMode: 0400
      items: [{key: DB_PASSWORD, path: db-password}]`, { sm: true, hl: [5, 6, 14] }) +
    `<p class="nho" style="margin:0">Condensed from labflow-api.yaml (flow style). Also in the Pod: <code>serviceAccountName: labflow-api</code>, <code>automountServiceAccountToken: false</code>.</p>`,
    intoPod()) },

  { t: 'Three field names, two levels', body: cmp(['You want', 'Field', 'Level'], [
    ['A volume of files', '<code>volumes[].secret.secretName</code> (ConfigMap: <code>configMap.name</code>)', 'Pod'],
    ['One key as env', '<code>env[].valueFrom.secretKeyRef</code>', 'Container'],
    ['Every key as env', '<code>envFrom[].secretRef</code>', 'Container'],
    ['Log in to a private registry', '<code>imagePullSecrets</code> — the kubelet uses it, the app gets nothing', 'Pod'],
  ], { fs: 20, kw: 250, hm: ['#404040', B, G] }) + two(
    yml(`spec:                  # Pod spec
  imagePullSecrets:    # sibling of containers
    - name: pull-cred
  containers:
    - name: api
      envFrom:         # under the container
        - secretRef:
            name: labflow-db`),
    box('Trap: 0400 is not the same everywhere', '<b>kubectl</b> reads <code>0400</code> as octal ⇒ 256 (mode 400). <b>js-yaml 4</b> reads it as decimal 400 ⇒ <span class="do">mode 620</span>. Node scripts that generate manifests go wrong silently; in JSON write <b>256</b>.', 'do2')) },

  { t: 'File or environment variable?', body: cmp(['Question', 'Environment variable', 'File in a volume'], [
      ['Child processes get it automatically?', '<span class="do">Yes</span>, inherited by default', 'No (same permissions can still open it)'],
      ['In an error report that dumps env?', '<span class="do">Yes</span>', 'Only the path'],
      ['Secret changes — running container sees it?', '<span class="do">No</span>, replace the container', '<span class="xanh">Yes</span>, after a delay (not subPath)'],
      ['Attacker already runs code in the app?', 'Reads both', 'Reads both — nothing hides from the app'],
    ], { fs: 19, hm: ['#404040', R, G] }) + two(
    cmp(['Demo 03 — real processes, real files', 'Result'], [
      ['child process prints DB_PASSWORD (env)', '<span class="do">FAKE-pass-4-2</span>'],
      ['child process prints DB_PASSWORD (file)', '<span class="xanh">(not seen)</span>'],
      ['lazy error report with process.env', 'env <span class="do">LEAKS</span> · file: path'],
      ['file with a trailing newline', '<b>REFUSED</b> by readSecret()'],
      ['missing-secret.yaml (JWT_SECRET)', 'container <b>not started</b>'],
    ], { fs: 17, km: N, hm: ['#404040', G] }),
    box('A file is no magic', 'It only removes some <b>accidental</b> leaks. <code>readSecret()</code> reads <code>&lt;NAME&gt;_FILE</code>, refuses empty or trailing-newline values, never prints them.', 'lam'), 'r64') },

  { t: 'Changing a password: two places, one window', body: `
${timeline([
    ['Step 1', 'Issue a new credential', ['second DB account / key;', 'the old one stays alive']],
    ['Step 2', 'Bring it into the cluster', ['Secret labflow-db-v2;', 'Deployment ⇒ rolling update']],
    ['Step 3', 'Check every Pod', ['rollout finished,', 'app connects with new one']],
    ['Step 4', 'Revoke the old one', ['remove old account,', 'then delete old Secret']],
  ], { hl: [3], h: 240 })}
${two(box('Why the order', 'Editing the Secret does <b>not</b> change the password inside PostgreSQL, and the reverse. Out of step ⇒ logins fail. The order keeps a window where <b>both old and new work</b>.', 'lam'),
    box('Same update rules as 4.1', 'env stays put · a mounted directory changes after a while · subPath never · editing a Secret starts <b>no rollout</b>. <code>immutable: true</code> works too.', ''))}` },

  { t: 'Who can read it? More paths than you think', body: hub({ t: 'Secret labflow-db', s: 'readable by…', i: 'key' }, [
    { t: 'Path 1 · API', s: 'get, list or watch secrets — list returns contents', i: 'search', mau: R },
    { t: 'Path 2 · create Pods', s: 'any Pod can mount any Secret of the namespace', i: 'pod', mau: O },
    { t: 'Path 3 · exec', s: 'enter a container that holds it: files + env', i: 'term', mau: N },
    { t: 'Path 4 · infrastructure', s: 'etcd, its backup, control plane, root on node', i: 'server', mau: '#666666' },
  ], { h: 290, bw: 400, bh: 104, gapY: 36, ch: 150 }) + two(
    box('RBAC in one line', 'A <b>Role</b> says which rooms a key card opens, a <b>RoleBinding</b> hands the card to someone. RBAC only <b>allows</b> — there is no deny (more in 8.1).', 'lam'),
    box('Easy to miss', 'The built-in <code>view</code> ClusterRole cannot see Secrets; <b><code>edit</code> can</b>. “Give devs edit so they can work” = hand them the namespace’s passwords.', 'do2')) },

  { t: 'can-i get says “no” — the value leaks anyway', body: cmp(['Account (rbac.yaml)', 'Role', 'can-i get', 'labflow-db (mounted)', 'labflow-tls (not mounted)'], [
    ['labflow-api (the app)', '<i>none</i>', 'no', 'no', 'no'],
    ['dev-an', 'debug-pods: get pods, logs, <b>exec</b>', 'no', '<span class="do">YES</span> — exec into the Pod', 'no'],
    ['ci-bot', 'deployer: create/patch deployments', 'no', '<span class="do">YES</span> — Deployment mounts it', '<span class="do">YES</span> — same'],
    ['dashboard', 'list-everything: <b>list</b> secrets', 'no', '<span class="do">YES</span> — list secrets', '<span class="do">YES</span> — list'],
    ['tls-renewer', 'one-secret: get labflow-tls only', 'labflow-tls: yes', 'no', 'YES — get (intended)'],
  ], { fs: 18, kw: 210, hm: ['#404040', B, '#666666', R, O] }) + `<p class="nho" style="margin:0">Simulation 04-ai-doc-duoc.mjs (rules from kubernetes.io secrets good practices) — values from its output.</p>` + two(
    box('The app needs no permission', 'labflow-api is bound to no Role, yet gets its password: the <b>kubelet</b> does the mounting. Do not grant one “just in case”.', 'xanh'),
    box('resourceNames is not a wall', 'It narrows <code>get</code> to one Secret but does <b>not</b> narrow Pod create. Split namespaces by environment and team.', '')) },

  { t: 'Encryption at rest: locking the drawer inside etcd', body: two(
    yml(`apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources:
      - secrets
    providers:
      - secretbox:
          keys:
            - name: key1
              secret: RkFL…XM=
      - identity: {}`, { sm: true, hl: [7, 11] }) +
    box('The most important rule', 'The <b>first</b> provider is used for <b>writing</b>; every provider may be tried for reading. Passed to kube-apiserver via <code>--encryption-provider-config</code>. (The key here is fake.)', 'lam'),
    cmp(['Provider', 'Official documentation says'], [
      ['identity', 'No encryption at all (the default)'],
      ['secretbox', '<span class="xanh">Strong</span>; 32-byte key in the config file'],
      ['aesgcm', 'Not recommended without automated key rotation'],
      ['aescbc', '<span class="do">Not recommended</span> (padding oracle attacks)'],
      ['kms v2', 'Master key in an external KMS — a good choice if you have one; kms v1 deprecated'],
    ], { fs: 17, kw: 100, hm: ['#404040', B] }), 'r64') },

  { t: 'Turning it on: the order matters', body: cmp(['State (demo 05)', 'old-db in etcd', 'Newer Secret in etcd', 'Through the API'], [
    ['A · default, nothing configured', '<code>FAKE-old-pass</code>', '—', 'readable'],
    ['B · enable (secretbox first), create new-jwt', '<span class="do"><code>FAKE-old-pass</code> (still clear)</span>', '<code>k8s:enc:secretbox:v1:key1:…</code>', 'both readable'],
    ['C · rewrite all: get -o json | replace -f -', '<code>k8s:enc:secretbox:v1:key1:…</code>', '<code>k8s:enc:secretbox:v1:key1:…</code>', 'both readable'],
    ['D · key1 lost (only identity left)', 'encrypted', 'encrypted', '<span class="do">ERROR: no provider can read</span>'],
    ['E · identity moved first, create later', 'encrypted', '<span class="do">later: <code>FAKE-later</code> (clear!)</span>', 'all readable — hard to notice'],
  ], { fs: 17, kw: 250, hm: ['#404040', R, O, G] }) + steps([
    'Encrypting provider <b>first</b>, <code>identity</code> <b>last</b> so old data stays readable',
    'Give the config to <b>every</b> API server',
    'Rewrite: <code>kubectl get secrets --all-namespaces -o json | kubectl replace -f -</code>',
    'Verify in etcd: <code>k8s:enc:</code> prefix — back up the key <b>apart</b> from etcd backups',
  ]) },

  { t: 'What encryption at rest does — and does not — stop', body: two(
    cmp(['The attacker has', 'Stopped?'], [
      ['etcd disk or backup, but no key', '<span class="xanh">Yes</span>'],
      ['get/list secrets, or create Pods', '<span class="do">No</span> — the API server decrypts for them'],
      ['Root on a control plane machine', '<span class="do">Not</span> with a key in a file; KMS helps partly'],
      ['Root on a node running the Pod', '<span class="do">No</span> — the kubelet gets the clear value'],
    ], { fs: 20, kw: 250, hm: ['#404040', B] }) +
    box('Managed clusters', 'You cannot change API server flags — read the provider’s docs for its defaults and how to enable KMS.', 'lam'),
    icards([
      ['search', 'Attackers break no cipher', 'A kubeconfig on a laptop, a CI token in a log, a public dashboard with list secrets, an etcd backup in a public bucket.', R],
      ['bolt', 'Or a cluster hole', '<b>CVE-2018-1002105</b> (12/2018): API server connection-upgrade flaw, privilege escalation.', O],
      ['shield', 'Defence', 'Least privilege · upgrades · audit log · leak ⇒ <b>change the value first</b>.', G],
    ], 1), 'r64') },

  { t: 'When it breaks: look in the right place', to: true, body: icards([
    ['x', 'CreateContainerConfigError', 'A secretKeyRef points at a missing Secret or key. Read Events; check name, key, namespace.', R],
    ['clock', 'Stuck in ContainerCreating', 'Events show <b>FailedMount</b>: the volume points at a Secret that does not exist.', O],
    ['box', 'ImagePullBackOff (private)', 'Missing <code>imagePullSecrets</code>, Secret in the wrong namespace, or an expired token.', N],
    ['warn', '“Wrong password”, looks right', '<b>Count the bytes</b>: a stray newline. Or an old Pod still holds the old env.', B],
  ], 2) + sh(`$ kubectl -n bai-4-2 describe pod missing-secret          # Events name the missing key
$ kubectl -n bai-4-2 auth can-i list secrets --as=$SA:dashboard`, { sm: true, title: 'terminal — reference, needs a cluster' }) +
  box('While debugging', 'Never print the password. Its <b>length</b> or a <b>hash comparison</b> is enough.', 'do2') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Is a Secret safer than a ConfigMap?', 'Separate RBAC, tmpfs, only to nodes that need it — but base64 is not encryption; etcd is clear by default.'],
    ['Intern', 'How can a Secret reach a Pod?', 'env, envFrom, a file via a volume, imagePullSecrets. Passwords: a file (no inheritance, no env dumps, updates).'],
    ['1–2 yrs', 'No <code>get</code> on secrets — can they still read one?', 'Yes: list/watch, creating Pods or Deployments, exec into a Pod that uses it.'],
    ['3+ yrs', 'Enable encryption at rest on a running cluster?', 'Provider first, identity kept, every API server, rewrite all Secrets, verify, back up the key. Does not stop API access.'],
  ], { kw: 110, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“Secrets are encrypted already” · “with a file hackers cannot read it” · “resourceNames blocks it” · forgetting to rewrite old data.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>base64</b> only changes how bytes are written — one command decodes it</li>
<li>Give Pods passwords as <b>files</b>; env leaks more easily and never updates</li>
<li><b>list</b>, the right to <b>create Pods</b> and <b>exec</b> are all ways to read Secrets</li>
<li>etcd stores them <b>in the clear</b> by default; after enabling encryption, <b>rewrite old data</b> and guard the key</li>
<li>Encryption at rest stops the etcd disk thief, <b>not</b> someone with API access</li>
<li>Once leaked: <b>change the value first</b>, clean up traces second</li>
</ul>
${box('Next', '<b>4.3 — Sealed Secrets and External Secrets</b>: keeping secrets in Git safely, and pulling them from a secret manager.', 'lam')}` },
]);
