/**
 * k8s-12-2 — Kubernetes · Chapter 12 · Lesson 12.2 "Operators" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s12-extension-extending-kubernetes-crds-oper.mjs › k8s-12-2-operator.
 * Chương trình 02/03 chạy controller.mjs THẬT nhưng gọi mock-api.mjs (API GIẢ) và in TIẾNG VIỆT; 01, 04, 05 là MÔ PHỎNG in
 * tiếng Việt; 06 in tiếng Việt ("ta tính ra", "API trả về") ⇒ tất cả vẽ lại thành bảng/hình tiếng Anh, đúng từng dòng, có nhãn
 * "Vietnamese output translated" (và "fake API" cho 02/03). Đoạn Go / Kopf / lệnh kubebuilder là PHÁC THẢO bài không chạy ⇒ ghi
 * "sketch — not run". Lệnh trên cụm kind (mục 9) bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng
 * câu "you should see". Mã Go/Kopf để font 13px (vá cục bộ bằng style trên thẻ pre — không sửa khuôn).
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, loop, cluster, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-12-2', code: 'K8S 12.2', title: 'Operators', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const svgOpen = (W, H, defs = '') => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="flex:none;max-width:100%" font-family="Arial"><defs>${defs}</defs>`;
const ar = (d, id, m = N, dash = false) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="2.6"${dash ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#${id})"/>`;
const hop = (x, y, w, h, t, lines, m, o = {}) => {
  const { fs = 18, ls = 15, dash = false, fill = `${m}12` } = o;
  const n = lines.length, top = y + h / 2 - ((n * (ls + 4)) + fs) / 2 + fs - 2;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="8 5"' : ''}/>`;
  s += `<text x="${x + w / 2}" y="${top}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${t}</text>`;
  lines.forEach((l, k) => { s += `<text x="${x + w / 2}" y="${top + (k + 1) * (ls + 4) + 2}" text-anchor="middle" font-size="${ls}" fill="#444">${l}</text>`; });
  return s;
};
/* mã nhỏ 13px cho Go/Python dài (khuôn chỉ có 15px) */
const nho = (html, px = 13) => html.replace('<pre class="vs sm"', `<pre class="vs sm" style="font-size:${px}px;line-height:1.4"`);

/* Hai quản lý: A nghe thông báo, B đếm mỗi lượt (output 01). */
const cooks = () => {
  const W = 1110, H = 214, x0 = 230, cw = 176;
  const A = [[3, 'nothing to do'], [3, 'notice → call 1'], [2, 'notice LOST'], [2, 'nothing to do'], [2, 'nothing to do']];
  const Bm = [[3, 'counts 3/3, ok'], [3, 'counts 2/3 → call 1'], [3, 'counts 2/3 → call 1'], [3, 'counts 3/3, ok'], [3, 'counts 3/3, ok']];
  const off = [0, 1, 1, 0, 0];
  let s = svgOpen(W, H);
  s += `<text x="0" y="22" font-size="15" font-weight="700" fill="#666">round · on leave</text>`;
  for (let i = 0; i < 5; i++) s += `<text x="${x0 + i * cw + cw / 2}" y="22" text-anchor="middle" font-size="15" font-weight="800" fill="#555">${i + 1} · ${off[i]}</text>`;
  const row = (y, t, sub, data, m) => {
    let r = `<rect x="0" y="${y}" width="${W}" height="88" rx="12" fill="${m}0d" stroke="${m}" stroke-width="1.8"/>` +
      `<text x="14" y="${y + 36}" font-size="18" font-weight="800" fill="${m}">${t}</text><text x="14" y="${y + 60}" font-size="14" fill="#555">${sub}</text>`;
    data.forEach(([n, a], i) => {
      const cx = x0 + i * cw + cw / 2;
      for (let k = 0; k < 3; k++) r += ic('user', { x: cx - 48 + k * 32, y: y + 10, s: 30, m: k < n ? G : '#d9a39b', sw: k < n ? 2 : 1.4 });
      r += `<text x="${cx}" y="${y + 66}" text-anchor="middle" font-size="14" font-weight="700" fill="${/LOST/.test(a) ? R : '#444'}">${a}</text>`;
    });
    return r;
  };
  s += row(32, 'Manager A', 'listens to notices', A, R) + row(126, 'Manager B', 'recounts every round', Bm, G);
  return s + '</svg>';
};

/* Ghi đè mất cập nhật vs có resourceVersion. */
const lostDia = () => {
  const W = 540, H = 196;
  let s = svgOpen(W, H);
  const chip = (x, y, t, m, w = 118) => `<rect x="${x}" y="${y}" width="${w}" height="32" rx="7" fill="${m}14" stroke="${m}" stroke-width="1.8"/><text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-family="Menlo,monospace" font-size="13.5" font-weight="700" fill="${m}">${t}</text>`;
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="${R}">Without the condition</text>`;
  s += chip(0, 28, 'both read [A]', '#666', 120) + chip(132, 28, '1 writes [A,B]', B) + chip(262, 28, '2 writes [A,C]', O) + chip(392, 28, 'B is LOST', R, 140);
  s += `<text x="0" y="104" font-size="15" font-weight="800" fill="${G}">With resourceVersion</text>`;
  s += chip(0, 114, 'both read [A]', '#666', 120) + chip(132, 114, '1 writes [A,B]', B) + chip(262, 114, '2 gets 409', R) + chip(392, 114, 're-read [A,B]', '#666', 140);
  s += chip(262, 156, '2 writes [A,B,C]', G, 270);
  return s + '</svg>';
};

/* Lùi theo cấp số nhân (output 04). */
const backoffDia = () => {
  const W = 540, H = 178, x0 = 20, x1 = 525, sc = (t) => x0 + t * (x1 - x0) / 64;
  const T = [0, 1, 3, 7, 15, 31, 63];
  let s = svgOpen(W, H);
  s += `<line x1="${x0}" y1="120" x2="${x1}" y2="120" stroke="#999" stroke-width="2.5"/>`;
  for (const t of [0, 15, 31, 63]) s += `<text x="${sc(t)}" y="144" text-anchor="middle" font-size="13" fill="#666">t=${t}s</text>`;
  for (let i = 0; i < 6; i++) {
    const a = sc(T[i]), b = sc(T[i + 1]), hgt = Math.min(90, 12 + (b - a) * 0.55);
    s += `<path d="M${a},118 Q${(a + b) / 2},${118 - hgt} ${b},118" fill="none" stroke="${O}" stroke-width="2"/>`;
    if (b - a > 30) s += `<text x="${(a + b) / 2}" y="${118 - hgt / 2 - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">${T[i + 1] - T[i]}s</text>`;
  }
  T.slice(0, 6).forEach((t) => { s += `<circle cx="${sc(t)}" cy="120" r="6" fill="${R}"/>`; });
  s += `<circle cx="${sc(63)}" cy="120" r="8" fill="${G}"/><text x="${sc(63)}" y="104" text-anchor="end" font-size="13" font-weight="700" fill="${G}">try 7: success</text>`;
  s += `<text x="${x0}" y="172" font-size="14" fill="#444"><tspan fill="${R}" font-weight="700">●</tspan> failed try · base 1 s, ×2 per failure, cap 60 s</text>`;
  return s + '</svg>';
};

/* Bên trong cụm (ownerReferences + GC) vs bên ngoài (finalizer giữ). */
const cleanDia = () => {
  const W = 1110, H = 150;
  let s = svgOpen(W, H, MK('c1', G) + MK('c2', R));
  s += `<rect x="0" y="2" width="660" height="146" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/><text x="16" y="26" font-size="15" font-weight="800" fill="${B}">inside the cluster</text>`;
  s += hop(20, 40, 200, 90, 'PhongLab p201', ['owner'], O);
  s += hop(420, 40, 220, 90, 'ConfigMap phong-p201', ['dependent: ownerReferences', '→ p201 (uid, controller)'], B, { fs: 16, ls: 13 });
  s += ar('M418,85 H224', 'c1', G) + `<text x="320" y="74" text-anchor="middle" font-size="14" font-weight="700" fill="${G}">garbage collector</text><text x="320" y="106" text-anchor="middle" font-size="13" fill="#555">deletes it when the owner goes</text>`;
  s += hop(720, 26, 390, 104, 'outside book: row p201', ['PostgreSQL table · DNS record · bucket', 'invisible to the garbage collector', '⇒ needs a FINALIZER to wait for cleanup'], R, { fs: 17, ls: 14, dash: true, fill: '#fdf0ee' });
  return s + '</svg>';
};

/* Hai cách gỡ khi controller tắt (output 03). */
const deadDia = () => {
  const W = 1110, H = 168;
  let s = svgOpen(W, H, MK('d1', G) + MK('d2', R));
  s += hop(0, 40, 250, 92, 'p201 Terminating', ['deletionTimestamp set,', 'finalizer still there'], '#777777', { fs: 17, ls: 14 });
  s += hop(330, 0, 330, 74, 'Way 1 · start the controller again', ['round 2: remove from book, release'], G, { fs: 16, ls: 14 });
  s += hop(330, 94, 330, 74, 'Way 2 · remove finalizer by hand', ['kubectl patch … finalizers null'], R, { fs: 16, ls: 14 });
  s += hop(740, 0, 370, 74, 'p201 gone · book: {}', ['fully cleaned up'], G, { fs: 17, ls: 14 });
  s += hop(740, 94, 370, 74, 'p201 gone · book still has p201', ['orphaned garbage nobody cleans'], R, { fs: 17, ls: 14 });
  s += ar('M252,80 C290,80 290,37 326,37', 'd1', G) + ar('M252,92 C290,92 290,131 326,131', 'd2', R);
  s += ar('M662,37 H736', 'd1', G) + ar('M662,131 H736', 'd2', R);
  return s + '</svg>';
};

/* Bầu thủ lĩnh bằng Lease. */
const leaseDia = () => {
  const W = 540, H = 150;
  let s = svgOpen(W, H, MK('l1', G) + MK('l2', '#999'));
  s += hop(0, 4, 200, 62, 'operator copy A', ['LEADER: reconciles'], G, { fs: 16, ls: 14 });
  s += hop(0, 84, 200, 62, 'operator copy B', ['waits (standby)'], '#777777', { fs: 16, ls: 14 });
  s += hop(320, 34, 220, 80, 'Lease', ['coordination.k8s.io', 'holder: copy A · renewed'], B, { fs: 18, ls: 13 });
  s += ar('M202,35 C260,35 260,64 316,64', 'l1', G) + `<text x="246" y="28" font-size="13" font-weight="700" fill="${G}">renews</text>`;
  s += ar('M202,115 C260,115 260,88 316,88', 'l2', '#999', true) + `<text x="214" y="142" font-size="13" fill="#777">tries; waits for expiry</text>`;
  return s + '</svg>';
};

/* cluster() của khuôn + đổi nhãn Pod: chữ "Pod operator" dài hơn ô 138px ⇒ thu cỡ chữ (vá cục bộ, không sửa khuôn). */
const opCluster = () => {
  let s = cluster({ hl: ['apiserver', 'etcd'], nodes: ['kind-worker', 'kind-worker2'], pods: [2, 1], podTen: ['operator', 'web'], h: 300 });
  s = s.replace(/font-size="17" font-weight="700" fill="#1f6b40">Pod operator/g, 'font-size="14.5" font-weight="700" fill="#1f6b40">Pod operator');
  const k = s.lastIndexOf('>Pod operator<');
  return s.slice(0, k) + '>Pod api<' + s.slice(k + '>Pod operator<'.length);
};

/* Ba câu hỏi trước khi viết operator. */
const decideDia = () => {
  const W = 1110, H = 300;
  let s = svgOpen(W, H, MK('q1', G) + MK('q2'));
  const Q = [
    ['1 · A good operator already exists?', 'PostgreSQL, cert-manager, Prometheus…', 'USE IT — score it first', G],
    ['2 · Only “one declaration ⇒ a few objects”?', 'no ongoing work after creation', 'Helm chart / Kustomize (ch. 4, 7)', B],
    ['3 · Repetitive, state-dependent operations?', 'failover, backups, step-by-step upgrades', 'Write an operator|Go ⇒ Kubebuilder · Python ⇒ Kopf · Ansible/Helm ⇒ Operator SDK', P],
  ];
  Q.forEach(([q, sub, ans, m], i) => {
    const y = i * 106;
    s += `<rect x="0" y="${y}" width="470" height="86" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>` +
      `<text x="18" y="${y + 36}" font-size="19" font-weight="800" fill="${N}">${q}</text><text x="18" y="${y + 62}" font-size="15" fill="#555">${sub}</text>`;
    s += ar(`M472,${y + 43} H560`, 'q1', G) + `<text x="516" y="${y + 34}" text-anchor="middle" font-size="15" font-weight="800" fill="${G}">yes</text>`;
    s += `<rect x="566" y="${y + 6}" width="544" height="74" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>` +
      (ans.includes('|') ? `<text x="586" y="${y + 36}" font-size="19" font-weight="800" fill="${m}">${ans.split('|')[0]}</text><text x="586" y="${y + 62}" font-size="16" font-weight="700" fill="#444">${ans.split('|')[1]}</text>`
        : `<text x="586" y="${y + 50}" font-size="19" font-weight="800" fill="${m}">${ans}</text>`);
    if (i < 2) s += ar(`M235,${y + 88} V${y + 104}`, 'q2') + `<text x="246" y="${y + 101}" font-size="14" font-weight="700" fill="${N}">no</text>`;
  });
  return s + '</svg>';
};

/* Năm mức năng lực của Operator Framework. */
const levelsDia = () => {
  const W = 470, H = 214;
  const L = [['1', 'Basic Install', B], ['2', 'Seamless Upgrades', B], ['3', 'Full Lifecycle', O], ['4', 'Deep Insights', N], ['5', 'Auto Pilot', G]];
  let s = svgOpen(W, H);
  L.forEach(([n, t, m], i) => {
    const h = 62 + i * 34, x = i * 92, y = 212 - h;
    s += `<rect x="${x}" y="${y}" width="88" height="${h}" rx="7" fill="${m}18" stroke="${m}" stroke-width="2"/>` +
      `<text x="${x + 44}" y="${y + 24}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${n}</text>`;
    const words = t.split(' ');
    words.forEach((w, k) => { s += `<text x="${x + 44}" y="${y + 42 + k * 15}" text-anchor="middle" font-size="13" fill="#333">${w}</text>`; });
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Extending Kubernetes', bai: '12.2' }, [
  { cover: true, t: 'Operators', sub: 'A loop that compares “what you want” with “what exists”<br>— short to write, hard to write durably.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write a working <b>controller</b> by hand for the PhongLab CRD of 12.1</li>
<li>React to <b>state, not events</b>: idempotent reconcile, 409, backoff</li>
<li>Use <b>status</b>, <b>owner references</b> and <b>finalizers</b> correctly</li>
<li>Run several copies safely; give the operator <b>least privilege</b></li>
<li>Pick Kubebuilder, Operator SDK or Kopf — and <b>score</b> someone else’s operator</li>
</ul>
${box('Picture it', 'Management writes on the board “every branch always has <b>3 cooks</b>” (desired state). A manager walks the branches and counts the people at the stoves (actual state). Someone missing ⇒ call a replacement; count right ⇒ move on. The manager never needs to remember who took a day off yesterday — <b>counting today is enough</b>. Same as a thermostat.', 'lam')}` },

  { t: 'The control loop', body: two(
    loop([
      { t: '1 · read', s: 'the object’s spec', i: 'file', mau: B },
      { t: '2 · look', s: 'at what exists', i: 'eye', mau: O },
      { t: '3 · compare', s: 'no diff ⇒ write nothing', i: 'search', mau: P },
      { t: '4 · act', s: 'requests to API server', i: 'bolt', mau: N },
      { t: '5 · report', s: 'write the status', i: 'check', mau: G },
    ], { w: 546, h: 420, r: 170, bw: 196, bh: 72, c: 'reconcile', cs: 'one object' }),
    icards([
      ['sync', 'Controller', 'A never-ending loop: read the spec, look at reality, move reality closer.', B],
      ['gear', 'Operator', 'A controller for a CR carrying one app’s <b>operational knowledge</b> (install, backup, upgrade).', O],
      ['target', 'Reconcile', 'One run for <b>one</b> object: read, compare, fix the difference.', P],
      ['layers', 'Level-triggered', 'Decide on the <b>current state</b>, not on which event arrived.', G],
    ], 1)) },

  { t: 'Where an operator lives', body: `
${opCluster()}
${two(box('You already use controllers', 'Create a Deployment ⇒ the Deployment controller creates a ReplicaSet ⇒ the ReplicaSet controller creates Pods (2.1). A Pod dies ⇒ the loop counts again and creates one.', 'lam'),
    box('Your operator is an ordinary Pod', 'Kept alive by a Deployment, scheduled and run like any Pod, it calls the API server over the network. It <b>never runs containers itself</b> — scheduler and kubelet do.', ''))}` },

  { t: 'React to state, not to events', body: `
${cooks()}
<p class="cap" style="margin:0">Program 01 — desired = 3, one notice is lost in round 3 (network blip, operator restart). End: <b>A has 2/3, B has 3/3</b>. Simulation — ${TR}.</p>
${two(box('Why B wins', 'B never needed the notice. Every framework teaches it: reconcile receives an object’s <b>name</b>, then <b>re-reads</b> the latest state instead of trusting the event’s content.', 'xanh'),
    box('Trap — writing an event handler', '“When a new X arrives, do Y”: misses every event while down, handles two close events on top of each other, never retries a half-failed one. Compute “what should exist” from the spec and fix only the difference.', 'do2'))}` },

  { t: 'Desired child from the spec, compared key by key', body: `
${nho(sql(`function mongMuonCM(lab) {
  const s = lab.spec;
  return {
    apiVersion: 'v1', kind: 'ConfigMap',
    metadata: {
      name: \`phong-\${lab.metadata.name}\`, namespace: ns,
      labels: { 'app.kubernetes.io/managed-by': 'phonglab-operator' },
      ownerReferences: [{ apiVersion: \`\${G}/\${V}\`, kind: 'PhongLab', name: lab.metadata.name,
        uid: lab.metadata.uid, controller: true, blockOwnerDeletion: true }],
    },
    data: { toa: s.toa, sucChua: String(s.sucChua), soMay: String(s.soMay ?? 0), gio: s.gio,
            trangThai: s.baoTri ? 'bao-tri' : 'mo' },
  };
}`, { sm: true, lang: 'javascript', hl: [11, 12] }), 12)}
<p class="cap" style="margin:0">A <b>pure</b> function. doiSoat(lab): GET the ConfigMap — 404 ⇒ create, differs ⇒ PATCH, same ⇒ nothing. Calls go via <b>kubectl proxy</b> (admin rights in the lab).</p>
${two(cmp(['06', 'data compared'], [
    ['we compute', '<code>{"toa":"A","sucChua":"40","soMay":"36","gio":…,"trangThai":"mo"}</code>'],
    ['API returns', '<code>{"gio":…,"soMay":"36","sucChua":"40","toa":"A","trangThai":"mo"}</code>'],
    ['JSON strings', '<span class="do">differs? true</span> ⇒ PATCH every 5 s forever'],
    ['key by key', '<span class="xanh">differs? false</span> ⇒ controller.mjs (lechData)'],
  ], { fs: 14.5, kw: 110, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Program 06 — ${TR}; same content, the API sorts keys.</p>`,
    box('A mock only proves what it imitates', 'The first mock kept the write order and hid this bug. Sorting keys like the real API, the string compare printed <b>6</b> “differs” lines instead of 2.', 'do2'), 'r64')}` },

  { t: 'Program 02: the controller, round by round', body: `
${cmp(['Round', 'What happens', 'What the controller does'], [
    ['1', 'you apply phong-p201.yaml', 'set finalizer → 200 · write outside book · ConfigMap missing → create (201) · status phase=Mo, observedGeneration=1'],
    ['2', 'nobody does anything', 'ConfigMap already right · status already right — <b>not a single write</b> (idempotent)'],
    ['3', 'someone hand-edits the ConfigMap: soMay=999', 'ConfigMap differs from spec → repair (200). The child is <b>owned</b>: hand edits get overwritten'],
    ['4', 'you set baoTri=true (generation → 2)', 'repair ConfigMap (trangThai bao-tri) · status phase=BaoTri, observedGeneration=2'],
    ['5–6', 'add p202; another writer hits it (simulated 409)', 'round 5: 409 on the finalizer → skip · round 6: finalizer 200, book, ConfigMap 201, status'],
    ['7', 'kubectl delete phonglab p201', 'still stored (deletionTimestamp) → remove from book, release finalizer → 200 · p201 and phong-p201 gone'],
  ], { fs: 15, kw: 60, hm: ['#404040', O, B] })}
${two(box('Real code, fake API', '<code>controller.mjs</code> is the real controller; it talks to <code>mock-api.mjs</code> (~90 lines, port 19900), not kube-apiserver. Simulation — ' + TR + '.', 'lam'),
    box('26 API calls', 'Every job checks “does it already exist?” on its own — so one round can do four jobs, and a repeat round does none. ConfigMap phong-p201 vanished through <b>ownerReferences</b>; the controller issued no delete.', 'xanh'))}` },

  { t: 'When a write fails: 409 and backoff', body: two(
    lostDia() + nho(sql(`const r = await goi('PATCH', duongCR(ten), { metadata: {
  resourceVersion: lab.metadata.resourceVersion,  // CONDITION
  finalizers: [...fins, FIN],  // merge-patch replaces the WHOLE array
} });
if (r.code === 409) return;  // abandon; next round re-reads`, { sm: true, lang: 'javascript', hl: [2, 5] }), 12.5) +
    `<p class="cap" style="margin:0"><b>Not verified on a real cluster:</b> the docs describe 409 for PUT; the lesson uses it in a PATCH body — check it in step 8.</p>`,
    backoffDia() + cmp(['Program 04 · 30 s against a broken system', 'calls'], [
      ['retry every 10 ms, no backoff', '<span class="do">≈ 3000</span>'],
      ['exponential backoff', '<span class="xanh">5</span>'],
    ], { fs: 16, kw: 330, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Simulation — ${TR}; parameters chosen by the lesson, not a framework default.</p>` +
    box('Same idea as CrashLoopBackOff', 'controller-runtime: token bucket + per-object exponential backoff.', 'xanh')) },

  { t: 'Hand-written loop vs a real framework', body: `
${flow([
    { t: 'API server', s: 'list + watch', mau: B },
    { t: 'informer', s: 'local cache', mau: O },
    { t: 'work queue', s: 'de-duplicated names', mau: N },
    { t: 'workers', s: 'in parallel', mau: P },
    { t: 'Reconcile(name)', s: 'error ⇒ requeue', mau: G },
  ], { h: 104, fs: 18 })}
${cmp(['controller.mjs (this lesson)', 'An operator built with a framework'], [
    ['Polls the PhongLab list every 5 s', 'An <b>informer</b> keeps a cache in sync; a change pushes the object’s <b>name</b> onto a queue'],
    ['One round handles every object in turn', 'Many events for one object collapse into <b>one</b> reconcile; workers handle different objects'],
    ['On error: log a line, wait for the next round', 'Return an error ⇒ requeue with growing delay; or “retry in N seconds”'],
    ['Writes status only if phase / observedGeneration differ', 'Trap: a status write ⇒ watch event ⇒ reconcile ⇒ status write… a loop. Fix: <b>GenerationChangedPredicate</b> or write only real changes'],
    ['A hand-edited child waits for the next round', '<code>Owns(&amp;corev1.ConfigMap{})</code>: a child change enqueues its owner ⇒ repaired at once'],
  ], { fs: 15.5, kw: 360, hm: [B, G] })}
<p class="cap" style="margin:0">Kubebuilder: <code>Reconcile(ctx, req ctrl.Request)</code> starts with <code>r.Get(ctx, req.NamespacedName, &amp;obj)</code> — receive a name, then re-read.</p>` },

  { t: 'Status: “what I saw and what I did”', body: two(
    cmp(['Field', 'Meaning'], [
      ['metadata.generation', 'Rises every time the <b>spec</b> changes (round 4: 1 → 2)'],
      ['status.observedGeneration', 'Spec generation the controller has <b>finished</b>'],
      ['generation 2, observed 1', '<span class="do">stale</span> — controller behind or dead'],
      ['status.conditions[]', '<code>type: Ready</code>, <code>status: "True"</code>, <code>reason</code>, <code>message</code>'],
    ], { fs: 16, kw: 200, hm: ['#404040', B] }) +
    box('One wait for any CR', '<code>kubectl wait --for=condition=Ready phonglab/p201 -n labflow --timeout=60s</code> — if status has a Ready condition.', 'lam') +
    box('Do not overstate it', '<code>helm --wait</code> (Helm 3) waits only for built-in kinds; Argo CD needs a <b>Lua health check</b> per CRD.', ''),
    icards([
      ['warn', 'Trap — Ready=True that lies', 'This operator only knows “the ConfigMap matches the spec”, not that any service reads it and works.', R],
      ['fire', 'cuongthai.com, 18/08/2026', 'Green build, push and swap — the API was dead (502) for ~7 minutes. “Green” meant the steps ran, not that it serves.', N],
      ['check', 'Name it after what you checked', '<b>ConfigSynced</b>, not Ready. Turn Ready on only after a real check (e.g. readiness of the Pods you create).', G],
    ], 1)) },

  { t: 'Cleaning up: owner references and finalizers', body: `
${cleanDia()}
${flow([
    { t: '1 · you', s: 'kubectl delete phonglab p201', mau: O },
    { t: '2 · API server', s: 'deletionTimestamp, 202', mau: B },
    { t: '3 · controller', s: 'removes the book row', mau: G },
    { t: '4 · controller', s: 'drops its finalizer key', mau: G },
    { t: '5 · API server + GC', s: 'list empty ⇒ deleted', mau: P },
  ], { h: 100, fs: 17 })}
${two(box('Owner reference', 'Same namespace only. <code>blockOwnerDeletion</code> matters in foreground deletion; orphan deletion leaves dependents. Always set one when you create children (Kubebuilder: <code>ctrl.SetControllerReference</code>).', 'lam'),
    box('Two finalizer rules', 'Qualified name like <code>example.com/key</code> (bare names: only a warning since ~1.28). After deletionTimestamp you can only <b>remove</b> keys ⇒ set the finalizer in the <b>first</b> reconcile, before writing anything outside.', 'do2'))}` },

  { t: 'What if the controller is not running?', body: `
${deadDia()}
<p class="cap" style="margin:0">Program 03 (fake API, real controller.mjs) — ${TR}. With the controller off, p201 stays “Terminating” forever.</p>
${two(box('Docs: avoid removing finalizers by hand', 'Only when you understand what the finalizer is for <b>and</b> have done its job another way — e.g. cleaned the outside row yourself.', 'do2') +
    box('Interview angle', '“Is <code>--force</code> the answer?” No: you skip the cleanup and leave garbage outside.', 'lam'),
    steps(['Delete the CRs and wait until they are <b>gone</b>', 'Then remove the <b>operator</b>', 'Only last remove the <b>CRD</b> (it deletes every CR)', 'Before installing: read what its finalizers are for'].map((t) => `<span style="font-size:20px">${t}</span>`)) +
    `<p class="cap" style="margin:0">Safe removal order — removing the operator first leaves CRs stuck.</p>`, 'r46')}` },

  { t: 'Several copies, and least privilege', body: two(
    leaseDia() + box('Leader election', 'Two copies must not both write (cf. the 03/07/2026 race). It <b>reduces</b> overlap at hand-over, not to zero ⇒ stay idempotent. Leader dies ⇒ silent gap until the Lease expires.', 'lam') +
    box('Why phonglabs/finalizers', '<code>blockOwnerDeletion: true</code> + the OwnerReferencesPermissionEnforcement plugin (OpenShift…) ⇒ creating the ConfigMap needs it, else 403.', 'do2'),
    cmp(['Role phonglab-operator · ns labflow', 'verbs'], [
      ['phonglabs', 'get, list, watch, patch'],
      ['phonglabs/status', 'get, patch'],
      ['phonglabs/finalizers', 'update'],
      ['configmaps', 'get, list, watch, create, patch'],
    ], { fs: 16, kw: 270, hm: ['#404040', B] }) +
    cmp(['Program 05 · calls recorded by 02', 'full Role', 'no status rule'], [
      ['list, patch phonglabs', '<span class="xanh">allowed</span>', '<span class="xanh">allowed</span>'],
      ['get, create, patch configmaps', '<span class="xanh">allowed</span>', '<span class="xanh">allowed</span>'],
      ['patch phonglabs/status', '<span class="xanh">allowed</span>', '<span class="do">DENIED ⇒ 403</span>'],
    ], { fs: 15, kw: 240, hm: ['#404040', G, R] }) + `<p class="cap" style="margin:0">RBAC simulation — ${TR}.</p>`) },

  { t: 'Frameworks: Kubebuilder, Operator SDK, Kopf', body: `
${cmp(['Tool', 'Language', 'Worth knowing (per each project’s docs)'], [
    ['Kubebuilder', 'Go', 'Scaffold from Kubernetes SIGs: generates project, CRD, RBAC, Makefile; core = controller-runtime'],
    ['Operator SDK', 'Go, Ansible, Helm', 'Part of the Operator Framework; uses controller-runtime; Ansible/Helm route without Go'],
    ['Kopf', 'Python', 'Decorators <code>@kopf.on.create / update / delete</code>, run with <code>kopf run</code>'],
    ['Others', 'Java, Rust, .NET, shell', 'Java Operator SDK, kube-rs, KubeOps, shell-operator — third-party. <b>No Node tool</b> listed'],
  ], { fs: 15.5, kw: 140, hm: ['#404040', B, O] })}
${sh(`$ kubebuilder init --domain example.com --repo example.com/phonglab-operator
$ kubebuilder create api --group labflow --version v1alpha1 --kind PhongLab
$ make manifests   # generate the CRD and RBAC from the Go types
$ make install     # install the CRD into the cluster
$ make run         # run the controller locally, via your kubeconfig`, { title: 'reference — Kubebuilder quick start per the official guide (sketch, not run)', sm: true })}
${two(box('A framework gives you', 'Informers, queues, backoff, leader election, CRD + RBAC generation, Dockerfile, install manifests. <b>You write only Reconcile.</b>', 'xanh'),
    box('For a Node.js learner', 'Any language with an API client works — controller.mjs proves it. Real products usually pick Go or Python, whichever the team knows.', 'lam'))}` },

  { t: 'Recognise the shape: Go and Kopf', body: `
${nho(sql(`func (r *PhongLabReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var lab labflowv1alpha1.PhongLab
    if err := r.Get(ctx, req.NamespacedName, &lab); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)   // object already deleted: nothing to do
    }
    cm := &corev1.ConfigMap{ObjectMeta: metav1.ObjectMeta{Name: "phong-" + lab.Name, Namespace: lab.Namespace}}
    _, err := controllerutil.CreateOrUpdate(ctx, r.Client, cm, func() error {
        cm.Data = map[string]string{"toa": lab.Spec.Toa /* ... */}
        return ctrl.SetControllerReference(&lab, cm, r.Scheme)   // set ownerReferences
    })
    return ctrl.Result{}, err   // on error the framework requeues with growing delay
}`, { sm: true, lang: 'go', hl: [3, 9] }), 12.5)}
${two(nho(sql(`import kopf

@kopf.on.create('labflow.example.com', 'v1alpha1', 'phonglabs')
@kopf.on.update('labflow.example.com', 'v1alpha1', 'phonglabs')
def dong_bo(spec, name, namespace, **_):
    ...  # create or fix the ConfigMap from the spec

@kopf.on.delete('labflow.example.com', 'v1alpha1', 'phonglabs')
def don_dep(spec, name, **_):
    ...  # clean up outside; Kopf manages the finalizer`, { sm: true, lang: 'python', hl: [3, 8] }), 12) + `<p class="cap" style="margin:0">Sketches from the lesson — not run (need Go/Python and a cluster).</p>`,
    cmp(['Symbol', 'Read it as'], [
      ['ctrl.Request', 'only namespace + <b>name</b>'],
      ['error returned', 'requeue with growing delay'],
      ['IgnoreNotFound', '404 = already deleted'],
      ['@kopf.on…', 'like <code>app.on("create", fn)</code>'],
      ['**_', 'like <code>...rest</code>, ignored'],
    ], { fs: 15, kw: 150, hm: ['#404040', B] }), 'r64')}` },

  { t: 'Do you need to write one at all?', body: `
${decideDia()}
${two(box('Either style', 'Go: “the state that should exist” (one Reconcile). Kopf: “what just happened”. Either way it may run again after a restart ⇒ <b>safe to repeat</b>.', 'lam'),
    box('LabFlow’s PhongLab', 'An exercise. With a few dozen rooms a Helm chart or a PostgreSQL table serves you better than an always-running program.', ''))}` },

  { t: 'Score an off-the-shelf operator first', body: two(
    cmp(['Question', 'Where to look'], [
      ['Who maintains it, is it alive?', 'Latest release; do issues and PRs get answers'],
      ['Which Kubernetes versions?', 'Compatibility docs — each release is patched ~1 year'],
      ['Is upgrading its CRD safe?', 'Versions, conversion, storedVersions (12.1)'],
      ['What permissions?', 'The Role/ClusterRole in the install manifest'],
      ['What does removal leave?', 'Finalizers, CRDs, PVCs'],
      ['Backups and restore proven?', 'Test the restore yourself'],
      ['Can you observe it?', 'Status/conditions, events, metrics'],
    ], { fs: 15.5, kw: 250, hm: ['#404040', B] }) +
    box('Trap — kubectl apply -f https://…/install.yaml', 'Installs a CRD, ClusterRole, binding and a cluster-wide Deployment in one go — and whoever takes over that Pod gets exactly those rights. Read the RBAC, put it in Git, pin versions, try it on kind.', 'do2'),
    levelsDia() + `<p class="cap" style="margin:0">Operator Framework capability levels — <b>self-declared</b>; a level-1 operator only installs, do not expect failover.</p>` +
    box('Ingress NGINX', 'Announced 11/11/2025: best-effort only until <b>March 2026</b>, then no releases or security patches. The team behind a controller can stop — keep a runbook line for it.', 'lam'), 'r64') },

  { t: 'cuongthai.com: is an operator worth it?', body: `
${cmp(['Job done by hand today', 'Kubernetes mechanism', 'Operator?'], [
    ['Swap containers to a new image', 'Deployment controller, rolling update (2.2)', 'No — built in'],
    ['Restart on a crash', 'kubelet restartPolicy; ReplicaSet replaces Pods', 'No'],
    ['Clean the disk on a schedule', 'CronJob (2.4)', 'No'],
    ['Two deploys racing (03/07/2026)', 'resourceVersion stops blind overwrites of one object — <b>not</b> two CI runs migrating on top of each other', 'No — process discipline'],
    ['Wrong image, API 502 for 7 min (18/08/2026)', 'Readiness probe + rolling update keep old Pods until the new one is ready (6.1)', 'No'],
    ['Failover + backup of many PostgreSQL instances', 'A PostgreSQL operator', '<b>Maybe</b> — with enough instances'],
  ], { fs: 16, kw: 330, hm: ['#404040', B, O] })}
${two(box('One PostgreSQL on one VPS', 'An operator is one more thing to keep alive with no added value. It pays off with <b>many instances</b> of software with complex operations and someone on call.', 'lam'),
    box('Write your own only if…', '…no product does what you need <b>and</b> your team can maintain it as a product. For a few dozen lab rooms a Helm chart or a PostgreSQL table serves LabFlow better.', ''))}` },

  { t: 'Step by step on your kind cluster', body: `
${sh(`$ kubectl create namespace labflow
$ kubectl apply -f crd-phonglab.yaml && kubectl apply -n labflow -f phong-p201.yaml
$ kubectl proxy --port=8001                                   # terminal A
$ node controller.mjs http://127.0.0.1:8001 labflow so-ngoai.json   # terminal B
$ kubectl -n labflow patch configmap phong-p201 --type=merge -p '{"data":{"soMay":"999"}}'
$ kubectl -n labflow patch phonglab p201 --type=merge -p '{"spec":{"baoTri":true}}'
$ kubectl -n labflow delete phonglab p201 --wait=false        # with the controller stopped
$ kubectl apply -f rbac-operator.yaml
$ kubectl auth can-i patch phonglabs.labflow.example.com --subresource=status \\
    --as=system:serviceaccount:labflow:phonglab-operator -n labflow`, { title: 'reference — kind cluster (excerpt of section 9, not run in the lesson)', sm: true })}
${cmp(['Step', 'You should see'], [
    ['before the controller', 'PhongLab exists, PHASE empty, <b>no</b> ConfigMap phong-p201 — a CRD does nothing by itself'],
    ['controller running', 'finalizer <code>labflow.example.com/giu-so-ngoai</code>, phase Mo, observedGeneration = generation; later rounds print only “already right”'],
    ['hand edit / spec change', 'soMay back to 36 within ~5 s; trangThai bao-tri, phase BaoTri, observedGeneration rises'],
    ['delete with controller off', 'deletionTimestamp + your finalizer stay; start the controller ⇒ gone after one round'],
    ['can-i …', 'status yes · finalizers yes · create configmaps yes · delete configmaps <b>no</b> · get secrets <b>no</b>'],
  ], { fs: 14.5, kw: 220, hm: ['#404040', G] })}` },

  { t: 'At a company — and in the interview', body: `
${icards([
    ['eye', 'Use more than write', 'Daily: get/describe CRs, read conditions, events, the operator log.', B],
    ['git', 'Git + GitOps', 'Operators and CRDs version-pinned, installed via CI/GitOps (7.2).', G],
    ['clock', 'Keep up', 'Operator upgraded first, cluster on schedule — staging first.', O],
    ['list', 'Runbook', 'Stuck Terminating? Whose finalizer? generation ≠ observed? Log + Lease.', N],
    ['chart', 'Monitoring', 'Queue depth, failed reconciles ⇒ Prometheus alert.', P],
    ['key', 'Permissions by role', 'Devs read-only on prod CRs; the pipeline edits them.', R],
  ], 3)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'Operator vs controller? → controller moves actual toward desired; operator = controller for a CRD carrying one app’s know-how. It does <b>not</b> run containers.'],
    ['Fresher', 'Why idempotent? → it can be called again any time and events get lost. Avoid two ConfigMaps: fixed name / CreateOrUpdate, create only on 404.'],
    ['1–2 yrs', 'Finalizer, operator removed? → CR stuck Terminating; removing it by hand is fine only if you do the cleanup.'],
    ['3+ yrs', 'Evaluate an operator? → maintainers, versions, permissions, CRD upgrades, removal, tested restore, observability, plan if it stops.'],
  ], { fs: 15, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>A controller: <b>read the spec, look, pull closer, write the status</b> — an operator does it for a CRD</li>
<li>Write for <b>state</b>: receive a name, re-read, fix only the difference, compare <b>key by key</b></li>
<li><b>observedGeneration</b> + conditions; never let Ready say more than you checked</li>
<li>ownerReferences clean inside; a <b>finalizer</b> (set first) cleans outside</li>
<li>Leader election for copies; exact RBAC incl. <code>/status</code> and <code>/finalizers</code></li>
<li>Frameworks do the plumbing; <b>score</b> an operator before installing — one VPS usually needs none</li>
</ul>
${box('Next', '<b>12.3 — Service mesh</b>: mTLS, retries, 90/10 traffic splits and observability with Istio or Linkerd.', 'lam')}` },
]);
