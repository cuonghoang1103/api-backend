/**
 * k8s-08-1 — Kubernetes · Chapter 8 · Lesson 8.1 "RBAC and service accounts" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s08-security.mjs › k8s-8-1-rbac.
 * Output = chép NGUYÊN từ bài: 01-sinh (kubectl --dry-run=client thật), 05-doc-token, 06-server-tu-kiem (bỏ dòng tiêu đề
 * tiếng Việt "MÔ PHỎNG…" — slide ghi "simulation"). 02/03/04/07 vẽ lại thành bảng (cùng nội dung từng dòng). Lệnh trên cụm kind
 * bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see" của bài.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-08-1', code: 'K8S 8.1', title: 'RBAC and service accounts', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const fit = (t, avail, base, k = 0.58, min = 12) => Math.max(min, Math.min(base, Math.floor(avail / (String(t).length * k))));
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
const yes = '<span class="xanh">YES</span>', no = '<span class="do">no</span>';

/* Bốn bước của một yêu cầu: xác thực (401) → RBAC (403) → admission → etcd; lệnh đọc dừng sau bước 2. */
const pipe = () => {
  const W = 1110, H = 238, bw = 255, gap = 30;
  const st = [
    ['1', 'Authentication', 'certificate or token', '→ user name + groups', B],
    ['2', 'Authorization (RBAC)', 'does any rule allow this', 'verb on this resource?', B],
    ['3', 'Admission', 'inspects the object itself,', 'may change or reject it', O],
    ['4', 'Stored in etcd', 'the state store — only now', 'controllers see it', G],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('p1')}`;
  st.forEach(([n, t, a, b, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 1}" y="4" width="${bw - 2}" height="120" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    s += `<circle cx="${x + 26}" cy="30" r="15" fill="${m}"/><text x="${x + 26}" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${n}</text>`;
    s += `<text x="${x + 50}" y="36" font-size="${fit(t, bw - 60, 19)}" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + 16}" y="76" font-size="16" fill="#444">${a}</text><text x="${x + 16}" y="100" font-size="16" fill="#444">${b}</text>`;
    if (i < 3) s += `<line x1="${x + bw}" y1="64" x2="${x + bw + gap - 2}" y2="64" stroke="${N}" stroke-width="3" marker-end="url(#p1)"/>`;
  });
  const exit = (x, t) => `<line x1="${x + bw / 2}" y1="124" x2="${x + bw / 2}" y2="154" stroke="${R}" stroke-width="3" marker-end="url(#p1)"/>` +
    `<rect x="${x + 20}" y="156" width="${bw - 40}" height="38" rx="9" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>` +
    `<text x="${x + bw / 2}" y="181" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">${t}</text>`;
  s += exit(0, 'no ⇒ 401 Unauthorized') + exit(bw + gap, 'no ⇒ 403 Forbidden');
  s += `<text x="${(2 * bw + gap) / 2}" y="226" text-anchor="middle" font-size="16.5" fill="${G}" font-weight="700">Reads (get · list · watch) stop after step 2 and return data</text>`;
  const x3 = 2 * (bw + gap);
  s += `<path d="M${x3 + 6},140 v10 H${W - 6} v-10" fill="none" stroke="${O}" stroke-width="2.4"/>`;
  s += `<text x="${(x3 + W) / 2}" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">Only requests that CHANGE something:</text>`;
  s += `<text x="${(x3 + W) / 2}" y="202" text-anchor="middle" font-size="16" fill="#444">create · update · patch · delete (+ some CONNECT, e.g. exec)</text>`;
  return s + '</svg>';
};

/* Subjects ← RoleBinding → Role: tấm thẻ (Role) chỉ có tác dụng khi binding trao nó cho ai đó. */
const bindDia = () => {
  const W = 1110, H = 150;
  const bx = (x, w, m, t1, t2, t3) => `<rect x="${x}" y="8" width="${w}" height="134" rx="14" fill="${m}10" stroke="${m}" stroke-width="2.5"/>` +
    `<text x="${x + w / 2}" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="${m}">${t1}</text>` +
    `<text x="${x + w / 2}" y="80" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">${t2}</text>` +
    `<text x="${x + w / 2}" y="110" text-anchor="middle" font-size="16" fill="#555">${t3}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('b1')}`;
  s += bx(0, 300, G, 'Subject (to whom)', 'SA job-cleaner', 'User · Group · ServiceAccount');
  s += bx(405, 300, O, 'RoleBinding', 'job-cleaner (labflow)', 'hands out the card');
  s += bx(810, 300, B, 'Role (the card)', 'batch / jobs', 'get · list · delete');
  s += `<line x1="403" y1="75" x2="304" y2="75" stroke="${N}" stroke-width="3" marker-end="url(#b1)"/><text x="354" y="64" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">subjects</text>`;
  s += `<line x1="707" y1="75" x2="806" y2="75" stroke="${N}" stroke-width="3" marker-end="url(#b1)"/><text x="757" y="64" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">roleRef</text>`;
  return s + '</svg>';
};

/* Ba nhân vật LabFlow: ai → binding nào → role nào → quyền gì. */
const chain = () => {
  const W = 1110, rh = 54, gp = 10, top = 28;
  const rows = [
    ['SA job-cleaner', G, 'RoleBinding job-cleaner', O, 'Role job-cleaner', 'get · list · delete jobs', B],
    ['Group labflow-interns', G, 'RoleBinding interns-read-pods', O, 'ClusterRole pod-reader', 'get · list · watch pods, pods/log', N],
    ['Group labflow-oncall', G, 'ClusterRoleBinding oncall-read-nodes', R, 'ClusterRole node-reader', 'get · list nodes', N],
    ['Group labflow-oncall', G, 'RoleBinding oncall-restart-api', O, 'Role restart-api', 'get · patch ONE Deployment: labflow-api', B],
  ];
  const H = top + rows.length * (rh + gp);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('c1')}`;
  [['WHO', 0, 250], ['BINDING (scope)', 300, 360], ['ROLE · what it allows', 710, 400]].forEach(([t, x, w]) => { s += `<text x="${x + w / 2}" y="18" text-anchor="middle" font-size="15" font-weight="800" fill="#777" letter-spacing="1">${t}</text>`; });
  rows.forEach(([a, ma, b, mb, r, rr, mr], i) => {
    const y = top + i * (rh + gp), cy = y + rh / 2;
    s += `<rect x="0" y="${y}" width="250" height="${rh}" rx="10" fill="${ma}12" stroke="${ma}" stroke-width="2"/><text x="125" y="${cy + 6}" text-anchor="middle" font-size="${fit(a, 230, 18)}" font-weight="700" fill="${ma}">${a}</text>`;
    s += `<rect x="300" y="${y}" width="360" height="${rh}" rx="10" fill="${mb}12" stroke="${mb}" stroke-width="2"/><text x="480" y="${cy + 6}" text-anchor="middle" font-size="${fit(b, 340, 18)}" font-weight="700" fill="${mb}">${b}</text>`;
    s += `<rect x="710" y="${y}" width="400" height="${rh}" rx="10" fill="${mr}10" stroke="${mr}" stroke-width="2"/>` +
      `<text x="726" y="${cy - 4}" font-size="17" font-weight="800" fill="${mr}">${r}</text><text x="726" y="${cy + 17}" font-size="${fit(rr, 370, 15.5, 0.5)}" fill="#444">${rr}</text>`;
    s += `<line x1="298" y1="${cy}" x2="254" y2="${cy}" stroke="${N}" stroke-width="2.5" marker-end="url(#c1)"/><line x1="662" y1="${cy}" x2="706" y2="${cy}" stroke="${N}" stroke-width="2.5" marker-end="url(#c1)"/>`;
  });
  return s + '</svg>';
};

/* JWT: ba phần base64url, ai cầm cũng ĐỌC được, không SỬA được (chữ ký). */
const jwt = () => {
  const W = 530, H = 132;
  const seg = (x, w, m, t, d) => `<rect x="${x}" y="8" width="${w}" height="46" rx="8" fill="${m}18" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="37" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="80" text-anchor="middle" font-size="14.5" fill="#444">${d[0]}</text><text x="${x + w / 2}" y="100" text-anchor="middle" font-size="14.5" fill="#444">${d[1]}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += seg(0, 140, R, 'header', ['alg: RS256', 'typ: JWT']) + `<text x="150" y="40" font-size="30" font-weight="800" fill="#333">.</text>`;
  s += seg(165, 200, P, 'payload', ['sub, namespace, pod, exp', 'anyone can READ it']) + `<text x="375" y="40" font-size="30" font-weight="800" fill="#333">.</text>`;
  s += seg(390, 140, G, 'signature', ['edit the payload', '⇒ check fails']);
  s += `<text x="${W / 2}" y="126" text-anchor="middle" font-size="15" font-weight="700" fill="${R}">A token is a key, not encryption — whoever copies it IS that identity</text>`;
  return s + '</svg>';
};

const tok = (t, m) => `<span style="color:${m};font-weight:700">${t}</span>`;
const nb = (n, m) => `<sup style="display:inline-block;background:${m};color:#fff;border-radius:50%;width:22px;height:22px;line-height:22px;text-align:center;font:800 13px Arial;margin:0 2px;vertical-align:super">${n}</sup>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Security', bai: '8.1' }, [
  { cover: true, t: 'RBAC and<br>service accounts', sub: 'In a cluster, nobody can do a job<br>unless some rule names them for it.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>See the <b>two questions</b> the API server asks every request — and the errors <b>401</b> vs <b>403</b></li>
<li>Write a <b>Role + RoleBinding</b> no wider than the job needs</li>
<li>Give each application its <b>own ServiceAccount</b> and switch off tokens it never uses</li>
<li>Spot rights that are <b>stronger than they look</b> (list Secrets, create Pods, exec, bind…)</li>
<li>Answer “<b>who can do this?</b>” with <code>kubectl auth can-i</code> instead of a guess</li>
</ul>
${box('Already met', 'Lesson 4.2 (who can read a Secret) and 7.3 (narrow rights for CI). Least privilege as a method: Cloud AWS 1.3. RBAC inside your <i>app</i> code (which web user clicks which button) is Authentication 9.2.', 'lam')}` },

  { t: 'Every request is asked two questions', body: `
${pipe()}
${icards([
    ['user', 'The guard: who are you?', 'Checks the key card owner — <b>authentication</b>.', B],
    ['door', 'The door reader: may you?', 'Each door checks the card — <b>authorization</b>.', O],
    ['key', 'A fresh card opens nothing', 'No rule names you ⇒ denied. RBAC never reads the YAML you send.', R],
  ], 3)}` },

  { t: '“Who”: users, groups and ServiceAccounts', body: two(
    icards([
      ['user', 'User — e.g. lan', 'From outside: a certificate (CN = name, O = group) or OIDC. <b>No User object</b> in the cluster.', B],
      ['list', 'Group — e.g. labflow-interns', 'A label on the identity. Bind groups, not people.', O],
      ['gear', 'ServiceAccount — for programs', 'A real object in a namespace: <code>system:serviceaccount:NS:NAME</code>', G],
    ], 1),
    cmp(['app.yaml', 'ServiceAccount used', 'automount'], [
      ['SA labflow-api', '—', '<code>false</code>'],
      ['SA job-cleaner', '—', '<code>false</code>'],
      ['Pod api', 'labflow-api', '(from SA)'],
      ['Pod cleaner', 'job-cleaner', '<code>true</code> on Pod'],
      ['Pod forgot', '<b>default</b> (nothing set)', '(nobody said)'],
    ], { fs: 18, kw: 150, hm: ['#404040', G, O] }) +
    `<p class="cap" style="margin:0">app.yaml: two SAs, three Pods — Pod <b>forgot</b> deliberately declares no <code>serviceAccountName</code>.</p>` +
    box('The default SA', 'Every namespace gets an SA called <code>default</code>; a Pod without <code>serviceAccountName</code> uses it. By default it can do little more than ask which resource types exist. Grant rights to <code>default</code> and <b>every Pod that “forgot” gets them</b>.', 'do2'), 'r46') },

  { t: 'A Role is a card; the RoleBinding hands it out', body: `
${bindDia()}
${two(yml(`apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: job-cleaner
  namespace: labflow
rules:
  - apiGroups: ["batch"]
    resources: ["jobs"]
    verbs: ["get", "list", "delete"]`, { hl: [7, 8, 9] }) + `<p class="cap" style="margin:0">rbac.yaml — the RoleBinding names <code>subjects</code> + <code>roleRef</code></p>`,
    cmp(['Column', 'Meaning'], [
      ['apiGroups', 'Family: <code>""</code> core (pods, secrets) · <code>apps</code> · <code>batch</code>'],
      ['resources', 'Plural: <code>jobs</code>; subresource after a slash: <code>pods/log</code>, <code>pods/exec</code>'],
      ['verbs', 'get · list · watch · create · update · patch · delete'],
    ], { fs: 18, kw: 120, hm: ['#404040', B] }) + box('A Role alone grants nothing', 'It is a card lying in a drawer. Only a binding naming a subject puts it to work.', 'lam'), 'r46')}` },

  { t: 'Four combinations — worth memorising', body: `
${cmp(['Combination', 'Rights apply in', 'Use when'], [
    ['Role + RoleBinding', 'One namespace', 'A job belonging to one application'],
    ['ClusterRole + RoleBinding', 'The namespace of the RoleBinding', 'Write rules once, reuse them in many namespaces'],
    ['ClusterRole + ClusterRoleBinding', 'The whole cluster', 'Cluster-scoped resources (nodes) or a real cluster-wide need'],
    ['Role + ClusterRoleBinding', '<span class="do">Not valid</span>', 'A ClusterRoleBinding can only point to a ClusterRole'],
  ], { fs: 21, kw: 330, hm: ['#404040', O, B] })}
${two(box('“Cluster” ≠ cluster-wide', 'A ClusterRole is just a Role that belongs to no namespace. <b>The binding decides the scope.</b>', 'lam'),
      box('Trap: roleRef is frozen', '<code>roleRef</code> cannot be changed after creation. To point elsewhere, <b>delete the binding and create it again</b>.', 'do2'))}` },

  { t: 'LabFlow: three characters, four bindings', body: `
${chain()}
${two(yml(`apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: restart-api
  namespace: labflow
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    resourceNames: ["labflow-api"]
    verbs: ["get", "patch"]`, { sm: true, hl: [9] }),
    box('Read the chain left to right', 'job-cleaner removes old Jobs · interns view Pods and logs · on-call views nodes and restarts <b>exactly one</b> Deployment. Same group, two bindings: rights <b>add up</b>.', 'lam'), 'r46')}` },

  { t: 'The evaluator judges 15 requests', body: `
<style>.pg .nd table.k8-cmp.tight td,.pg .nd table.k8-cmp.tight th{padding:3.5px 9px;line-height:1.25}</style>
${cmp(['Who', 'Request (verb kind:name namespace)', 'Result', 'Allowed by (binding → role)'], [
    ['job-cleaner', 'list jobs labflow', yes, 'RoleBinding/job-cleaner → Role/job-cleaner'],
    ['job-cleaner', 'delete jobs:backup-1 labflow', yes, 'RoleBinding/job-cleaner → Role/job-cleaner'],
    ['job-cleaner', 'create jobs labflow', no, ''],
    ['job-cleaner', '<b>list jobs kube-system</b>', no, ''],
    ['labflow-api', 'list jobs labflow', no, ''],
    ['intern lan', 'list pods labflow', yes, 'RoleBinding/interns-read-pods → ClusterRole/pod-reader'],
    ['intern lan', '<b>get pods/log:api labflow</b>', yes, 'RoleBinding/interns-read-pods → ClusterRole/pod-reader'],
    ['intern lan', '<b>create pods/exec:api labflow</b>', no, ''],
    ['intern lan', '<b>list pods default</b>', no, ''],
    ['intern lan', 'get secrets:db labflow', no, ''],
    ['oncall minh', 'list nodes -', yes, 'ClusterRoleBinding/oncall-read-nodes → ClusterRole/node-reader'],
    ['oncall minh', '<b>patch deployments:labflow-api labflow</b>', yes, 'RoleBinding/oncall-restart-api → Role/restart-api'],
    ['oncall minh', 'patch deployments:labflow-web labflow', no, ''],
    ['oncall minh', '<b>list deployments labflow</b>', no, ''],
    ['oncall minh', 'delete deployments:labflow-api labflow', no, ''],
  ], { fs: 15.5, kw: 120, hm: ['#404040', B, '#404040', G] }).replace('class="k8-cmp"', 'class="k8-cmp tight"')}
<p class="cap" style="margin:0">Program 02 — a simulation of the RBAC rules (kubernetes.io RBAC docs); the request syntax belongs to the program, not to kubectl. <b>Bold</b> = the four lines worth stopping at.</p>` },

  { t: 'It only adds, never subtracts', body: `
${flow([
    { t: '1 · bindings', s: 'which ones name me?', mau: G },
    { t: '2 · namespace', s: 'RoleBinding: its own only', mau: O },
    { t: '3 · rule match', s: 'group · resource · verb · name', mau: B },
    { t: '4 · nothing left', s: 'DENIED — default is no', mau: R },
  ], { h: 118, fs: 19 })}
${icards([
    ['map', 'list jobs kube-system → no', 'A RoleBinding in labflow does not reach other namespaces.', O],
    ['eye', 'logs YES, exec no', 'Reading <code>pods/log</code> and running <code>pods/exec</code> are separate rights.', B],
    ['layers', 'list pods default → no', 'The rule lives in a ClusterRole, but a <b>RoleBinding</b> handed out the card.', N],
    ['tag', 'patch labflow-api YES, list no', 'That is the limit of <code>resourceNames</code>.', G],
  ], 2)}
${box('Trap: resourceNames does not lock every verb', 'Top-level <b>create</b> and <b>deletecollection</b> cannot be limited by name; <b>list/watch</b> match only with a <code>metadata.name</code> field selector. No “except” rule exists — list what may be seen.', 'do2')}` },

  { t: 'Which card does a program in a Pod hold?', body: `
${flow([
    { t: 'kubelet', s: 'TokenRequest for SA + Pod', mau: B },
    { t: 'volume', s: 'mounted, renewed before expiry', mau: O },
    { t: 'program', s: 'Authorization: Bearer …', mau: N },
    { t: 'Pod deleted', s: 'token stops working', mau: G },
  ], { h: 100, fs: 19 }).replace('<svg', '<svg style="flex:none"')}
${two(cmp(['Pod', 'Identity (system:serviceaccount:…)', 'Token mounted'], [
    ['api', 'labflow:labflow-api', '<span class="xanh">no</span> (SA says so)'],
    ['cleaner', 'labflow:job-cleaner', '<b>YES</b> (Pod says so)'],
    ['forgot', 'labflow:<b>default</b>', '<span class="do">YES</span> (nobody said)'],
  ], { fs: 17, kw: 80, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">Program 04 reads app.yaml. Pod field wins over SA field; neither set ⇒ mounted.</p>` +
    box('Outdated advice', 'Before 1.24: a permanent token in a Secret. Now tokens expire; test token: <code>kubectl create token</code>.', 'do2'),
    jwt() + sh(`SAMPLE token signed on this machine — read WITHOUT any key:
sub       system:serviceaccount:labflow:job-cleaner
namespace labflow
pod       cleaner
lifetime  60 minutes
signature of the original token: true
signature after editing "sub":   false`, { title: 'node 05-doc-token.mjs', sm: true, hl: [7] }))}` },

  { t: '401 and 403 are different errors', body: `
${sh(`$ node chay/k8s-8-1-rbac/06-server-tu-kiem.mjs
GET  labflow  (no token)      -> 401 Unauthorized: I do not know who you are
GET  labflow  sample-api      -> 403 Forbidden: system:serviceaccount:labflow:labflow-api cannot list jobs in labflow
GET  labflow  sample-cleaner  -> 200 OK: allowed by RoleBinding/job-cleaner -> Role/job-cleaner
POST labflow  sample-cleaner  -> 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot create jobs in labflow
GET  default  sample-cleaner  -> 403 Forbidden: system:serviceaccount:labflow:job-cleaner cannot list jobs in default`, { title: 'simulation — a tiny fake API server on 127.0.0.1:19910 (header line omitted)', sm: true, hl: [2, 3] })}
${two(cmp(['You see', 'Meaning', 'Check'], [
    ['401', 'It does not know who you are', 'Missing, wrong or expired token / certificate; right context?'],
    ['403', 'It knows you, but you may not', 'Read the message, then inspect the RoleBinding'],
  ], { fs: 18, kw: 60, hm: ['#404040', R, B] }),
    box('A real cluster differs', 'With anonymous access on, a request carrying <b>nothing</b> becomes <code>system:anonymous</code> and usually gets <b>403</b>. A 403 naming system:anonymous = your program forgot its card.', 'lam'), 'r64')}` },

  { t: 'Reading a 403 from a real cluster', body: `
<div style="font-family:Menlo,monospace;font-size:18.5px;line-height:1.75;background:#f7f4ee;border:1.5px solid #e3dccf;border-radius:10px;padding:10px 16px">
<span class="do">Error from server (Forbidden):</span> ${tok('&lt;resource&gt;', N)}${nb(1, N)} is forbidden: User ${tok('"&lt;who&gt;"', G)}${nb(2, G)} cannot ${tok('&lt;verb&gt;', R)}${nb(3, R)} resource ${tok('"&lt;type&gt;"', B)}${nb(4, B)} in API group ${tok('"&lt;group&gt;"', P)}${nb(5, P)} in the namespace ${tok('"&lt;ns&gt;"', O)}${nb(6, O)}</div>
<p class="cap" style="margin:0">The FORMAT of the message (one line, wrapped here) — not output that was run. Parts in &lt; &gt; are filled in by the cluster.</p>
${cmp(['Part', 'Question it answers', 'SA job-cleaner lists Secrets'], [
    ['① &lt;resource&gt;', 'What was touched? May include group and object name', '<code>secrets</code>'],
    ['② User', 'Who is calling (people and SAs are both written as User)', '<code>system:serviceaccount:labflow:job-cleaner</code>'],
    ['③ cannot &lt;verb&gt;', 'Which verb was blocked', '<code>list</code>'],
    ['④ resource', 'Which resource, incl. a subresource such as pods/exec', '<code>secrets</code>'],
    ['⑤ API group', 'What goes in apiGroups; empty string = core', '<code>""</code>'],
    ['⑥ namespace', 'Where. Cluster resources / all namespaces ⇒ “at the cluster scope”', '<code>labflow</code>'],
  ], { fs: 17, kw: 170, hm: ['#404040', B, G] })}` },

  { t: 'The one-minute “quick fix” that opens the cluster', body: `
${two(yml(`apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: quick-fix
rules:
  - apiGroups: ["*"]
    resources: ["*"]
    verbs: ["*"]`, { hl: [6, 7, 8] }) + `<p class="cap" style="margin:0">too-wide.yaml — plus ClusterRoleBinding <b>quick-fix-all-sa</b> → Group <code>system:serviceaccounts:labflow</code>. 11 p.m. before the SWP391 demo, the 403 “goes away”.</p>`,
    cmp(['Dangerous action (program 03)', 'rbac.yaml', '+ too-wide.yaml'], [
      ['get secrets:db labflow', 'nobody', '<span class="do">3 SAs</span>'],
      ['list secrets kube-system', 'nobody', '<span class="do">3 SAs</span>'],
      ['create pods labflow', 'nobody', '<span class="do">3 SAs</span>'],
      ['create rolebindings labflow', 'nobody', '<span class="do">3 SAs</span>'],
      ['delete deployments:coredns kube-system', 'nobody', '<span class="do">3 SAs</span>'],
    ], { fs: 16.5, hm: ['#404040', G, R] }) + `<p class="cap" style="margin:0">3 SAs = sa labflow-api, sa job-cleaner, sa <b>default</b> (“nobody” = nobody in this list).</p>`, 'r46')}
${cmp(['Program 07 — a static check written for the lesson', 'Finding'], [
    ['rbac.yaml · Role/job-cleaner, ClusterRole/pod-reader, node-reader, Role/restart-api', '<span class="xanh">ok</span> (rules alone — it does not know who is bound)'],
    ['too-wide.yaml · ClusterRole/quick-fix', '<span class="do">wildcard · reads Secrets · creates workloads · runs commands in Pods · can raise its own rights</span>'],
    ['too-wide.yaml · ClusterRoleBinding/quick-fix-all-sa', '<span class="do">binds a whole system group: system:serviceaccounts:labflow</span>'],
  ], { fs: 16, kw: 470, hm: ['#404040', O] })}` },

  { t: 'Rights stronger than they look', body: `
${cmp(['Right', 'Why it is strong'], [
      ['list, watch secrets', 'The listing contains the contents; get is not needed'],
      ['create Pods, Deployments, Jobs', 'A new Pod mounts the namespace’s Secrets and runs as any SA there'],
      ['create pods/exec', 'Run commands: read env, files and the token'],
      ['bind, escalate, impersonate', 'Get past escalation protection, or act as someone else'],
      ['create serviceaccounts/token', 'Issue tokens for existing SAs'],
      ['get nodes/proxy', 'Straight to the kubelet, bypassing audit and admission'],
      ['group system:masters', 'Skips every RBAC check; removing bindings does not help'],
    ], { fs: 16.5, kw: 320, hm: ['#404040', R] })}
${two(cmp(['Built-in ClusterRole', 'Gives (summary)'], [
      ['view', 'Most objects; <b>not</b> Secrets, Roles, RoleBindings'],
      ['edit', 'App objects; <span class="do">can read Secrets</span>, run Pods as any SA'],
      ['admin', 'edit + Roles and RoleBindings in the namespace'],
      ['cluster-admin', 'Everything'],
    ], { fs: 16, kw: 140, hm: ['#404040', B] }),
    box('Escalation protection', 'Create or bind only roles holding rights <b>you already have</b> — unless granted <code>escalate</code> or <code>bind</code>. Grant view/edit via a <b>RoleBinding</b> to keep it in one namespace.', 'lam'), 'r64')}` },

  { t: 'The attacker’s view', body: `
${two(icards([
    ['warn', 'CVE-2018-1002105 · Dec 2018', 'API server proxying flaw: whoever could open a connection to a backend (e.g. <b>exec</b>) could keep sending requests with the API server’s own credentials. CVSS <b>9.8</b>.', R],
    ['sync', 'Fixed in 1.10.11 · 1.11.5 · 1.12.3', 'RBAC holds only if the software enforcing it has no bug ⇒ <b>upgrade on a schedule</b>.', G],
    ['door', 'Tunnels: exec · attach · port-forward', 'Do not grant them widely; do not expose the API server to the whole Internet.', O],
  ], 1), layers([
    { t: '1 · web bug', s: 'command injection in the app', i: 'bolt', mau: R },
    { t: '2 · read token', s: 'the mounted token file in the container', i: 'file', mau: O },
    { t: '3 · ask the API', s: '“what may this token do?”', i: 'search', mau: N },
    { t: 'Path ends', s: '<b>no mounted token</b> or an SA with <b>no rights</b>', i: 'shield', mau: G },
  ]) + box('The common case needs no CVE', 'One ServiceAccount per app, nothing bound to default, <code>automountServiceAccountToken: false</code> when the app never calls the API.', 'xanh'), 'r46')}` },

  { t: 'Generate RBAC YAML with kubectl', body: two(
    sh(`$ kubectl create rolebinding job-cleaner \\
    --role=job-cleaner \\
    --serviceaccount=labflow:job-cleaner \\
    -n labflow --dry-run=client -o yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: job-cleaner
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: job-cleaner
subjects:
- kind: ServiceAccount
  name: job-cleaner
  namespace: labflow`, { title: 'real kubectl, client only (program 01)', sm: true }),
    sh(`# Role: jobs.batch = resource jobs in group batch
$ kubectl create role job-cleaner \\
    --verb=get,list,delete --resource=jobs.batch \\
    -n labflow --dry-run=client -o yaml
# ClusterRoleBinding: a ClusterRole to a group
$ kubectl create clusterrolebinding oncall-read-nodes \\
    --clusterrole=node-reader --group=labflow-oncall \\
    --dry-run=client -o yaml`, { title: 'reference — needs a cluster', sm: true }) +
    icards([
      ['term', 'Why “needs a cluster”?', '<code>create role</code> / <code>clusterrole</code> ask the server which resource types exist.', O],
      ['git', 'Keep it', 'Add <code>&gt; file.yaml</code>, read it, commit. Limit by name: <code>--resource-name=labflow-api</code>.', G],
    ], 1), 'r46') },

  { t: 'Try it on kind: can-i, then “who can?”', body: `
${sh(`$ SA=system:serviceaccount:labflow:job-cleaner
$ kubectl auth can-i list jobs.batch -n labflow --as=$SA
$ kubectl auth can-i get secrets -n labflow --as=$SA
$ kubectl auth can-i --list -n labflow --as=$SA
$ kubectl auth can-i patch deployments.apps/labflow-api -n labflow \\
    --as=minh --as-group=labflow-oncall
$ kubectl get rolebindings,clusterrolebindings -A -o wide`, { title: 'reference — kind cluster (not run in the lesson)' })}
${two(cmp(['Command', 'You should see'], [
    ['can-i list jobs.batch', '<span class="xanh">yes</span>'],
    ['can-i get secrets', '<span class="do">no</span>'],
    ['can-i --list', 'jobs.batch: get, list, delete (+ discovery)'],
    ['can-i patch … --as=minh', '<span class="xanh">yes</span>'],
  ], { fs: 17, kw: 220, hm: ['#404040', G] }),
    steps(['List bindings: ROLE + who receives it', '<code>describe</code> the role: does it hold the verb?', 'Scope: RoleBinding = its namespace only', 'Confirm with <code>auth can-i --as</code>']) + box('Done when', '<code>get secrets --as=$SA</code> fails with Forbidden and you can point at who, verb, resource and namespace.', 'xanh'), 'r46')}` },

  { t: 'At work — and in the interview', body: `
${icards([
      ['git', 'RBAC is YAML in Git', 'Changed by pull request, reviewed; bound to company login groups.', G],
      ['eye', 'Devs: read-only on prod', 'Pods, logs, events; urgent changes via recorded temporary access.', B],
      ['search', 'Periodic review', 'Who holds cluster-admin? Bindings naming leavers? Roles with *?', O],
      ['user', 'Day one: Forbidden', 'Run <code>can-i --list</code>, then ask for exactly what is missing — not “make me admin”.', N],
    ], 2)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Role vs ClusterRole? → ClusterRole has no namespace; <b>the binding sets the scope</b>.'],
      ['Fresher', 'Which identity does a Pod use? → its SA (default if unset), via an expiring mounted token.'],
      ['1–2 yrs', 'App gets 403 listing Pods? → read SA/verb/ns, reproduce with <code>can-i --as</code>, add the one missing rule via Git — never bind cluster-admin to silence it.'],
      ['3+ yrs', 'Only “create Deployments” — can they read Secrets? → yes: a Pod template mounts the Secret; RBAC does not read contents.'],
    ], { fs: 18.5, kw: 100, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Every request: <b>who</b> (401) and then <b>may you</b> (403)</li>
<li>RBAC only <b>adds</b> rights — no deny rules; no match means denied</li>
<li><b>The binding sets the scope</b>: a RoleBinding to a ClusterRole stays in one namespace</li>
<li><b>One ServiceAccount per app</b>; no API calls ⇒ no mounted token</li>
<li>create workloads · list Secrets · exec · bind · escalate · impersonate are <b>strong</b> rights</li>
<li>Test both the allowed and the blocked actions with <code>kubectl auth can-i</code></li>
</ul>
${box('Next', '<b>8.2 — NetworkPolicies</b>: RBAC does not block traffic between Pods — a Pod with no API rights can still reach PostgreSQL over the network.', 'lam')}` },
]);
