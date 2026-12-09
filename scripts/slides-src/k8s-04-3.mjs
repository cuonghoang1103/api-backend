/**
 * k8s-04-3 — Kubernetes · Chapter 4 · Lesson 4.3 "Sealed Secrets and External Secrets" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s04-configuration-and-secrets.mjs › k8s-4-3-sealed.
 * Output terminal = chép NGUYÊN từ bài (01-sinh.mjs: kubectl --dry-run=client thật; dòng lệnh dài ngắt bằng "\" cho vừa khung).
 * Kết quả 02-niem-phong / 03-khoa-niem-phong / 04-eso / 05-cong-git in TIẾNG VIỆT ⇒ slide ghi lại bằng bảng/hình tiếng Anh
 * (dịch đúng nghĩa từng dòng theo phần "Reading the output" của bài), không dán nguyên. Lệnh trên cụm kind bài ghi "not run" ⇒
 * terminal nhãn "reference", không kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, c, ic, icards, cmp, layers, flow, steps, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-04-3', code: 'K8S 4.3', title: 'Sealed Secrets and External Secrets', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const yes = `<span class="xanh">✓ opened</span>`, no = `<span class="do">✗ cannot open</span>`;

/* Ba cách giữ mật khẩu trong Git: ✗ Secret trần · A SealedSecret (hộp thư có khe) · B ExternalSecret (phiếu nhận hàng). */
const options = () => {
  const W = 1110, H = 270;
  const col = (x, m, tag, title, l1, l2, l3, icon) => `
<rect x="${x}" y="10" width="350" height="250" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>
<circle cx="${x + 44}" cy="56" r="27" fill="#fff" stroke="${m}" stroke-width="2"/>
<text x="${x + 44}" y="65" text-anchor="middle" font-size="26" font-weight="800" fill="${m}">${tag}</text>
<text x="${x + 86}" y="52" font-size="21" font-weight="800" fill="${m}">${title}</text>
<text x="${x + 86}" y="78" font-family="Menlo,monospace" font-size="15" fill="#555">${l1}</text>
${icon}
<text x="${x + 175}" y="206" text-anchor="middle" font-size="18" fill="#333">${l2}</text>
<text x="${x + 175}" y="232" text-anchor="middle" font-size="18" fill="#333">${l3}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += col(0, R, '✗', 'Plain Secret in Git', 'kind: Secret', 'Anyone who reads the repo', 'has the password.', ic('x', { x: 140, y: 100, s: 70, m: R, sw: 1.5 }));
  s += col(380, G, 'A', 'SealedSecret in Git', 'kind: SealedSecret', 'Ciphertext. The opening key', 'stays in the cluster.', ic('lock', { x: 520, y: 100, s: 70, m: G, sw: 1.5 }));
  s += col(760, B, 'B', 'ExternalSecret in Git', 'kind: ExternalSecret', 'Only a path to an item.', 'The value stays in the store.', ic('tag', { x: 900, y: 100, s: 70, m: B, sw: 1.5 }));
  return s + '</svg>';
};

/* Mã hoá lai: giá trị → AES-256-GCM (khoá dùng 1 lần) ; khoá 1 lần → RSA-OAEP (khoá công khai, nhãn = namespace/name) → encryptedData. */
const hybrid = () => {
  const W = 1110, H = 212;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${m}12" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + (s2 ? h / 2 - 3 : h / 2 + 7)}" text-anchor="middle" font-size="20" font-weight="700" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + w / 2}" y="${y + h / 2 + 19}" text-anchor="middle" font-size="15.5" fill="#555">${s2}</text>` : '');
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.8" marker-end="url(#hy)"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs><marker id="hy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>
${bx(0, 4, 190, 62, N, 'value', 'FAKE-pass-4-3')}
${bx(0, 98, 190, 62, O, 'one-time key', 'random, used once')}
${bx(260, 4, 230, 62, B, 'AES-256-GCM', 'fast, one shared key')}
${bx(260, 98, 230, 62, B, 'RSA-OAEP', '4096-bit public key')}
${ar(190, 35, 258, 35)}${ar(190, 129, 258, 129)}
<path d="M150,98 C185,80 215,70 258,58" fill="none" stroke="${N}" stroke-width="2.6" stroke-dasharray="6 5" marker-end="url(#hy)"/>
${bx(560, 4, 210, 62, G, 'ciphertext', 'of the value')}
${bx(560, 98, 210, 62, G, 'wrapped key', 'only the private key opens')}
${ar(490, 35, 558, 35)}${ar(490, 129, 558, 129)}
<rect x="830" y="4" width="280" height="156" rx="14" fill="${G}" stroke="${G}"/>
<text x="970" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">encryptedData</text>
<text x="970" y="90" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#e8f5ec">DB_PASSWORD: Ag…</text>
<text x="970" y="120" text-anchor="middle" font-size="16" fill="#e8f5ec">one blob, 724 chars</text>
${ar(770, 35, 828, 60)}${ar(770, 129, 828, 104)}
<rect x="225" y="172" width="300" height="38" rx="9" fill="#fff3c4" stroke="${R}" stroke-width="2.4"/>
<text x="375" y="197" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">OAEP label = <tspan font-family="Menlo,monospace" font-weight="400" fill="#333">bai-4-3/labflow-db</tspan></text>
${ar(375, 172, 375, 162)}
<text x="545" y="196" font-size="16" fill="#555">name + namespace are mixed in ⇒ opening under another name fails</text>
</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 4 — Configuration and secrets', bai: '4.3' }, [
  { cover: true, t: 'Sealed Secrets and<br>External Secrets', sub: 'Git should hold a sealed copy or a pick-up slip —<br>never the password.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li><b>Seal</b> a Secret with kubeseal so the file is safe to commit</li>
<li>Understand the <b>hybrid encryption</b> behind it — and why name + namespace are part of the seal</li>
<li>Back up the <b>sealing keys</b>: the one thing you must not lose</li>
<li>Let the cluster <b>pull</b> secrets from a secret manager with <b>External Secrets</b></li>
<li>Know where each approach breaks, and <b>pick</b> the one that fits your project</li>
</ul>
${box('Key idea', 'Both tools end with an <b>ordinary Secret</b> in the cluster — Pods need no change. What differs is <b>where the real value lives</b>.', 'lam')}` },

  { t: 'The whole k8s/ folder goes into Git — except one file', body: `
<p style="margin:0">Your SWP391 team commits Deployment, Service, ConfigMap… but lesson 4.2 showed one command decodes a Secret. So the file travels through the <b>group chat</b>. Two weeks later nobody knows which copy is newest, and a rebuilt cluster has no password.</p>
${options()}
${two(box('A · a letter box with a slot', 'Anyone can drop a letter in; only headquarters has the key.', ''),
      box('B · a pick-up slip', 'The slip can be pinned anywhere; collecting the item needs the right person at the right counter.', 'lam'))}` },

  { t: 'Sealed Secrets: seal locally, open in the cluster', to: true, body: `
${flow([
    { t: '1 · you', s: 'a Secret, not committed', mau: N },
    { t: '2 · kubeseal', s: 'seal with the public key', mau: O },
    { t: '3 · Git', s: 'commit, review key names', mau: B },
    { t: '4 · API server', s: 'stores the SealedSecret', mau: B },
    { t: '5 · controller', s: 'opens it, creates a Secret', mau: G },
  ], { h: 130, fs: 19 })}
${icards([
    ['key', 'Public key — seals only', 'May be given to anyone. <code>kubeseal --fetch-cert</code> downloads it. It <b>cannot</b> open what it sealed.', O],
    ['lock', 'Private key — opens', 'Generated by the controller (Bitnami <b>sealed-secrets</b>) and never leaves the cluster.', G],
    ['layers', 'A new object type (CRD)', 'The controller brings <code>kind: SealedSecret</code>; the API server stores it like any object.', B],
    ['link', 'Owner of the Secret', 'The generated Secret has an <b>ownerReference</b>: delete the SealedSecret and the Secret goes too.', N],
  ], 2)}` },

  { t: 'Input and output: Secret in, SealedSecret out', body: two(
    sh(`$ kubectl create secret generic labflow-db \\
    --namespace=bai-4-3 \\
    --from-literal=DB_PASSWORD=FAKE-pass-4-3 \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: RkFL…w==
kind: Secret
metadata:
  name: labflow-db
  namespace: bai-4-3`, { title: 'real kubectl, client only (program 01)', hl: [7], sm: true }) +
    box('Trap: moving a running app over', 'The input is <b>never committed</b>. A hand-made Secret with the same name already exists? The controller <b>does not overwrite</b> it — annotate it (not run in the lesson):<br><code>sealedsecrets.bitnami.com/</code><br><code>managed="true"</code>', 'do2'),
    yml(`apiVersion: bitnami.com/v1alpha1
kind: SealedSecret
metadata:
  name: labflow-db
  namespace: bai-4-3
spec:
  encryptedData:
    DB_PASSWORD: AgFAKE-placeholder-kubeseal-writes-this-line
  template:
    type: Opaque
    metadata:
      labels:
        app: labflow-api`, { sm: true, hl: [8] }) +
    `<ul style="font-size:20px">
<li><b>encryptedData</b>: each key sealed separately — the key <i>name</i> stays readable for reviewers</li>
<li><b>template</b>: the mould for the generated Secret (type, labels, annotations)</li>
<li>The real line is long and written by kubeseal — you never type it</li>
</ul>`, 'r46') },

  { t: 'Real cryptography: what kubeseal actually does', body: `
${hybrid()}
${two(cmp(['Program 02 (strict)', 'Result'], [
      ['Seal #1', '<code>AgBwzAH4Onw4…</code> (724 chars)'],
      ['Seal #2, same password', '<code>AgAAgW8L0960…</code> <b>differs</b>'],
      ['open at bai-4-3/labflow-db', yes + ' → FAKE-pass-4-3'],
      ['open at bai-4-3/other-name', no],
      ['open at dev-of-mallory/…', no],
      ['only the public key', no],
    ], { fs: 17, kw: 210, hm: ['#404040', G] }),
    box('Three takeaways', '① Random one-time key ⇒ never re-seal on every CI run, or <code>git diff</code> never settles. ② Change name or namespace ⇒ it no longer opens. ③ The public key seals but cannot open.', 'xanh') +
    `<p class="cap" style="margin:0">Program 02 rebuilds the idea with Node’s <code>crypto</code> (its own byte format — kubeseal cannot read it). Vietnamese output translated.</p>`)}` },

  { t: 'Sealing scope: tight or loose', body: `
${cmp(['Scope', 'Opens when', 'Annotation on the input Secret'], [
    ['strict <span style="font-weight:400">(default)</span>', 'Same name <b>and</b> same namespace', 'none'],
    ['namespace-wide', 'Same namespace, any name', '<code>sealedsecrets.bitnami.com/namespace-wide: "true"</code>'],
    ['cluster-wide', 'Any namespace, any name', '<code>sealedsecrets.bitnami.com/cluster-wide: "true"</code>'],
  ], { fs: 19, kw: 210, hm: ['#404040', O, B] })}
${two(cmp(['cluster-wide run', 'Result'], [
    ['bai-4-3/labflow-db', yes],
    ['bai-4-3/other-name', yes],
    ['dev-of-mallory/labflow-db', yes],
    ['only the public key', no],
  ], { fs: 18, kw: 230, hm: ['#404040', R] }) + `<p style="margin:0;font-size:20px">The <code>kubeseal --scope</code> flag selects it too. Keep <b>strict</b> unless you have a clear reason.</p>`,
    box('Why strict is the default', 'Cluster-wide: anyone allowed to create SealedSecrets in <b>their own namespace</b> can copy the ciphertext there and let the controller open it.', 'do2') +
    box('Trap: editing name or namespace', 'Copy the dev file to staging, edit the namespace ⇒ no Secret appears, the Pod waits. <b>Seal again</b> for the new target (Kustomize prefixes bite too — 4.4).', 'do2'))}` },

  { t: 'Sealing keys: the thing you must back up', body: `
<p style="margin:0;font-size:22px">By default the controller adds a <b>new key every 30 days</b> (<code>--key-renew-period</code>); old keys stay, so last month’s files still open. Program 03 replays four situations:</p>
${icards([
    ['sync', 'A · after one renewal', 'file 1 opens with key1 → FAKE-march<br>file 2 opens with key2 → FAKE-april', G],
    ['fire', 'B · cluster lost, new keys', 'file 1: <b>cannot open</b><br>file 2: <b>cannot open</b> — Git is waste paper', R],
    ['folder', 'C · old backup restored (key1 only)', 'file 1 opens with key1<br>file 2: <b>cannot open</b> — back up after every new key', O],
    ['warn', 'D · key1 leaked, file 1 re-sealed with key2', 'NEW copy in Git: cannot open<br>OLD copy in history: <b>opens</b> → FAKE-march', R],
  ], 2)}
${box('', 'Output printed in Vietnamese — translated. If a private key leaks, <b>every value ever sealed with it counts as leaked</b>; <code>kubeseal --re-encrypt</code> cannot repair history.', 'do2')}` },

  { t: 'Restoring keys — and the order when a key leaks', body: two(
    sh(`$ kubectl apply -f ~/sealed-keys-kind.yaml
$ kubectl delete pod -n kube-system \\
    -l name=sealed-secrets-controller`, { title: 'reference — from the README, not run' }) +
    steps(['Install the controller — it makes a <b>new</b> key that cannot open old files', 'Apply the backup — the old key Secrets return to <code>kube-system</code>', 'Delete the controller Pod — the new Pod loads the old keys too', 'Check: SealedSecrets from Git produce Secrets again']),
    layers([
      { t: '1 · force a new key', s: '<code>--key-cutoff-time</code>', i: 'key', mau: R },
      { t: '2 · fetch the cert', s: '<code>kubeseal --fetch-cert</code>', i: 'file', mau: O },
      { t: '3 · change real values', s: 'the passwords themselves', i: 'sync', mau: B },
      { t: '4 · seal again', s: 'with the new key', i: 'lock', mau: G },
    ]) + box('Key renewal ≠ password rotation', 'Renewing the sealing key changes only the key for the <b>next</b> sealing. The PostgreSQL password inside is untouched. Backwards order ⇒ new values sealed with the leaked key.', 'do2'), 'r46') },

  { t: 'External Secrets: Git keeps only the pick-up slip', body: `
${flow([
    { t: 'Git', s: 'ExternalSecret: item name', mau: N },
    { t: 'operator', s: 'reads the SecretStore', mau: O },
    { t: 'secret manager', s: 'checks access, answers', mau: B },
    { t: 'operator', s: 'writes a Secret, repeats', mau: O },
    { t: 'kubelet', s: 'delivers to the Pod', mau: G },
  ], { h: 130, fs: 19 })}
${two(icards([
    ['db', 'SecretStore', 'Where the store is and how to log in — one namespace. Cluster-wide form: <b>ClusterSecretStore</b>.', B],
    ['tag', 'ExternalSecret', 'Which item to fetch, which Secret to fill, how often to look again.', O],
  ], 1), yml(`apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: lab-store
  namespace: bai-4-3
spec:
  provider:
    fake:
      data:
        - key: /labflow/dev/db-password
          value: FAKE-from-store-1`, { sm: true, hl: [8] }) + `<p class="cap" style="margin:0">fake-store.yaml — ESO’s <b>fake provider</b>: values in YAML, for learning only.</p>`, 'r46')}` },

  { t: 'The ExternalSecret, field by field', body: two(
    yml(`spec:
  refreshInterval: 1m
  secretStoreRef:
    name: lab-store
    kind: SecretStore
  target:
    name: labflow-db-eso
    creationPolicy: Owner
    deletionPolicy: Retain
  data:
    - secretKey: DB_PASSWORD
      remoteRef:
        key: /labflow/dev/db-password`, { hl: [2, 13] }) + `<p class="cap" style="margin:0">external-secret.yaml (<code>spec</code> part; kind ExternalSecret, name labflow-db, namespace bai-4-3)</p>`,
    cmp(['Field', 'Meaning'], [
      ['refreshInterval', 'How often to re-read the store. <code>0</code>: create once and stop.'],
      ['secretStoreRef', 'Which store: SecretStore or ClusterSecretStore.'],
      ['target.name', 'Name of the Secret to write.'],
      ['creationPolicy', '<b>Owner</b> (default) · Orphan · Merge · None'],
      ['deletionPolicy', 'Item deleted in store: <b>Retain</b> (default, keep + error) · Delete · Merge'],
      ['remoteRef.key', 'Item name in the store; <code>secretKey</code> = key in the Secret.'],
    ], { fs: 18, kw: 170, hm: ['#404040', B] }) + `<p style="margin:0;font-size:19px"><code>dataFrom.extract</code> splits one JSON item into several keys.</p>`, 'r46') },

  { t: 'The store changes: when does the app find out?', to: true, body: `
${timeline([
    ['t=0s', 'synced', 'Secret = store-1'],
    ['t=90s', 'store CHANGED', 'password → store-2'],
    ['t=120s', 'synced', 'Secret = store-2'],
    ['t=150s', 'env still old', 'container from t=0: store-1'],
    ['t=200s', 'item DELETED', 'in the store'],
    ['t=240s', 'Ready=False', 'SecretSyncedError; keeps store-2'],
  ], { hl: [1, 3, 5], h: 220 })}
${layers([
    { t: 'Leg 1', s: 'store changes → Secret changes: wait up to <b>refreshInterval</b>', i: 'clock', mau: B },
    { t: 'Leg 2', s: 'Secret → file in the Pod: wait for the kubelet. <b>Env vars never change by themselves</b>', i: 'file', mau: O },
    { t: 'Leg 3', s: 'file → app uses it: the app re-reads, or you trigger a rollout', i: 'rocket', mau: G },
  ])}
<p class="cap" style="margin:0">Program 04 (simulation, refreshInterval=1m, Owner, Retain) — Vietnamese output translated. Trap: revoking the old password at once ⇒ Pods still on it are rejected.</p>` },

  { t: 'Connecting a real store: no long-lived key in the cluster', body: two(
    yml(`apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: aws-store
  namespace: bai-4-3
spec:
  provider:
    aws:
      service: SecretsManager
      region: ap-southeast-1
      auth:
        jwt:
          serviceAccountRef:
            name: eso-labflow`, { sm: true, hl: [12, 13, 14] }) +
    `<p class="cap" style="margin:0">ServiceAccount <b>eso-labflow</b> carries <code>eks.amazonaws.com/role-arn</code> (fake account). Not run — needs EKS.</p>`,
    icards([
      ['key', 'IRSA, not an access key', 'An IAM role attached to a ServiceAccount: a <b>short-lived identity</b>, like OIDC in GitHub Actions.', G],
      ['lock', 'Read only its own items', 'GetSecretValue, DescribeSecret, GetResourcePolicy, ListSecretVersionIds — limited by path.', B],
      ['net', 'Narrow ClusterSecretStore', 'Any namespace may point at it — add <code>conditions.namespaceSelector</code> (e.g. <code>env: dev</code>).', O],
    ], 1), 'r46') },

  { t: 'The attacker’s view: two real CVEs and one detour', body: `
${cmp(['Advisory', 'What happened', 'Fixed in'], [
    ['CVE-2026-22728<br><span style="font-weight:400">25 Feb 2026</span>', 'Re-sealing (<code>/v1/rotate</code>) trusted annotations in <code>template</code> ⇒ another team’s SealedSecret could be turned cluster-wide and opened elsewhere.', '0.36.0'],
    ['CVE-2026-59341<br><span style="font-weight:400">11 Sep 2026</span>', '<code>/v1/verify</code> could be abused to recover content bit by bit by changing <code>template</code>. Up to 0.38.4.', '0.40.0'],
  ], { fs: 18, kw: 190, hm: ['#404040', R, G] })}
${two(box('The ESO detour — no bug needed', 'Whoever can create an ExternalSecret next to a SecretStore can request <b>anything that identity can read</b>. One IAM role for dev + prod ⇒ a developer just edits <code>remoteRef.key</code>.', 'do2'),
      icards([
        ['shield', 'One identity per environment', 'Permissions boxed to that environment’s path; RBAC on who edits ExternalSecret/SecretStore.', G],
        ['sync', 'Upgrade like any software', 'Latest at writing: v0.41.2. NetworkPolicy around the controller (lesson 8.2).', B],
      ], 1))}` },

  { t: 'Which one to choose', body: `
${cmp(['Question', 'Sealed Secrets', 'External Secrets'], [
    ['Needs an outside service?', 'No', 'Yes: a secret manager'],
    ['Where is the source value?', 'Git (encrypted) and cluster', 'The store; the cluster holds a copy'],
    ['Changing a value', 'Seal again, commit', 'Change it in the store, no commit'],
    ['Several clusters', 'One key per cluster, sealed per cluster', 'Many clusters read one store'],
    ['What must stay alive', 'The private key backup', 'The store + network + permission'],
    ['Fits', 'Small team, few clusters, no store yet', 'A company needing audit and central rotation'],
  ], { fs: 21, kw: 270, hm: ['#404040', G, B] })}
${box('Neither hides secrets inside the cluster', 'The end result is an ordinary Secret: still base64, unencrypted in etcd unless you enabled encryption. Also heard of: <b>Secrets Store CSI Driver</b> (mount items as a volume) and <b>SOPS</b> (encrypt values in YAML before commit).', 'lam')}` },

  { t: 'At work: a gate that rejects plain Secrets', body: two(
    cmp(['File (program 05)', 'Kind', 'Verdict'], [
      ['aws-store.yaml', 'ServiceAccount', '<span class="xanh">pass</span>'],
      ['aws-store.yaml', 'SecretStore', '<span class="xanh">pass</span>'],
      ['cluster-store.yaml', 'ClusterSecretStore', '<span class="xanh">pass</span> — warning: fake'],
      ['external-secret.yaml', 'ExternalSecret', '<span class="xanh">pass</span>'],
      ['fake-store.yaml', 'SecretStore', '<span class="xanh">pass</span> — warning: fake'],
      ['labflow-api.yaml', 'Deployment', '<span class="xanh">pass</span>'],
      ['labflow-db.sealed.yaml', 'SealedSecret', '<span class="xanh">pass</span>'],
      ['labflow-db.secret.yaml', 'Secret', '<span class="do">BLOCKED</span> (DB_PASSWORD)'],
    ], { fs: 18, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">Real run, Vietnamese verdicts translated · ends with “1 file must not be committed”. Plain YAML in one folder only — pair it with a real secret scanner.</p>`,
    icards([
      ['git', 'Repo holds only Sealed / External', 'A gate before commit and in CI rejects plain Secrets.', G],
      ['lock', 'Separate per environment', 'Own namespace or cluster, own store or identity; devs cannot read prod Secrets.', B],
      ['book', 'Runbooks + a rehearsed restore', '“Not syncing” and “leaked” (change the value first); restore keys into an empty cluster.', O],
    ], 1), 'r64') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Commit a Secret to a private repo?', 'No: base64 is not encryption; many people and CI read it and history keeps it forever. Use SealedSecret or ExternalSecret.'],
    ['1–2 yrs', 'Sealed vs External Secrets?', 'Ciphertext in Git, decrypted by an in-cluster controller — vs value in an outside store, Git holds a reference, operator syncs.'],
    ['1–2 yrs', 'New cluster, no SealedSecret opens?', 'New controller, new keys. Restore the key Secrets from backup, restart the controller. No backup ⇒ get values elsewhere, re-seal.'],
    ['3+ yrs', 'Zero-downtime DB password change with ESO?', 'Second credential → store → wait for sync → app re-reads / rollout → check every Pod → revoke the old; alert on Ready.'],
  ], { kw: 120, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“It is base64 so it is safe” · thinking the files in Git are enough to recover · a very short refreshInterval “fixes” rotation (env vars still do not change).', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>Sealed Secrets</b>: ciphertext in Git, the private key stays in the cluster</li>
<li>The seal is bound to <b>name + namespace</b> (strict) — never edit them, seal again</li>
<li><b>Back up the sealing keys</b> after every renewal; a leaked key leaks all history</li>
<li><b>External Secrets</b>: Git holds a pick-up slip; the value lives in a secret manager</li>
<li>A new value reaches the app in <b>three legs</b> — keep old and new valid until all Pods moved</li>
<li>One identity per environment; neither tool encrypts what is inside the cluster</li>
</ul>
${box('Next', '<b>4.4 — Kustomize for environments</b>: one base, thin overlays for dev, staging and prod — and why an overlay must not rename a SealedSecret.', 'lam')}` },
]);
