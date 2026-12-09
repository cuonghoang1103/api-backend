/**
 * k8s-11-4 — Kubernetes · Chapter 11 · Lesson 11.4 "Operate, break, fix — and the checklist" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s11-capstone-the-booking-app-on-kubernetes.mjs › k8s-11-4-tong-ket.
 * Output THẬT (macOS arm64, Node 26.8.1, Helm 3.19.0, kubectl 1.34.1, không có cụm) nhưng in TIẾNG VIỆT: 06-thu-dung-cu,
 * 01-soat-chart (20 ô THIẾU) và 02-va-roi-soat (8 ô THIẾU) ⇒ vẽ lại thành ma trận tiếng Anh đúng từng ô; 05-cham-bien-ban.
 * MÔ PHỎNG 03-dien-tap và 04-ma-tran-mang (bản thường + bản bỏ "smoke") ⇒ vẽ lại hình tiếng Anh đúng từng dòng; ghi
 * "Vietnamese output translated". Dòng log tiếng Anh của app (FATAL REDIS_PORT="abc"…) giữ nguyên.
 * Mọi lệnh trên cụm kind (diễn tập 1–6, hàng rào mạng) bài ghi "Not run" ⇒ terminal "reference", "you should see" lấy đúng bài.
 * Dữ liệu giả của bài (A1, B2, C3; mật khẩu sinh bằng openssl). Chuỗi ${role} trong đoạn JS là mã thật của bài ⇒ in &#36;{ (hàm Y).
 */
import { lamDeck, yml, sql, sh, two, box, ic, icards, cmp, layers, loop, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-11-4', code: 'K8S 11.4', title: 'Operate, break, fix — and the checklist', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', T = '#1f7a8c', GR = '#888888';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const FL = (items, o) => `<div style="flex:none">${flow(items, o)}</div>`;
const NR = 'reference — kind cluster (not run in the lesson)';

/* 03-dien-tap: dòng thời gian Pod sẵn sàng + 4 lượt khách. */
const sim = () => {
  const rows = [
    ['A', 't= 5s', 'before the fault', ['api-1', 'api-2'], ['ok', 'ok', 'ok', 'ok']],
    ['A', 't= 5s', 'api-1 just killed (SIGKILL)', ['api-1', 'api-2'], ['ok', 'ok', 'lost', 'lost']],
    ['A', 't= 5s', 'list updated', ['api-2'], ['ok', 'ok', 'ok', 'ok']],
    ['A', 't=10s', 'api-1 restarted', ['api-1', 'api-2'], ['ok', 'ok', 'ok', 'ok']],
    ['B', 't=15s', 'bad config REDIS_PORT=abc: rollout stalls', ['api-1', 'api-2'], ['ok', 'ok', 'ok', 'ok']],
    ['C', 't=20s', 'Redis off, probe round 1', ['api-1', 'api-2'], ['503', '503', '503', '503']],
    ['C', 't=25s', 'Redis off, probe round 2', ['api-1', 'api-2'], ['503', '503', '503', '503']],
    ['C', 't=30s', 'Redis off, probe round 3', [], ['none', 'none', 'none', 'none']],
    ['C', 't=35s', 'Redis back on', ['api-1', 'api-2'], ['ok', 'ok', 'ok', 'ok']],
  ];
  const W = 1110, rh = 28, H = 30 + rows.length * rh;
  const SC = { ok: [G, '200'], lost: [R, 'lost'], 503: [O, '503'], none: [GR, 'no Pod'] };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  [['part', 0], ['time', 40], ['event', 110], ['ready Pods', 520], ['4 callers', 760]].forEach(([t, x]) => { s += `<text x="${x}" y="18" font-size="14" font-weight="800" fill="#404040">${t}</text>`; });
  rows.forEach(([p, t, ev, ready, calls], i) => {
    const y = 28 + i * rh, pm = p === 'A' ? B : p === 'B' ? P : R;
    if (i === 0 || rows[i - 1][0] !== p) s += `<line x1="0" y1="${y - 1}" x2="${W}" y2="${y - 1}" stroke="#ddd"/>`;
    s += `<rect x="0" y="${y + 4}" width="30" height="22" rx="5" fill="${pm}"/><text x="15" y="${y + 20}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${p}</text>`;
    s += `<text x="40" y="${y + 20}" font-family="Menlo,monospace" font-size="14" fill="#555">${t}</text><text x="110" y="${y + 20}" font-size="14.5" fill="#333">${ev}</text>`;
    if (!ready.length) s += `<text x="520" y="${y + 20}" font-size="14" font-weight="800" fill="${R}">[ ] none ready</text>`;
    ready.forEach((r, k) => { s += `<rect x="${520 + k * 110}" y="${y + 4}" width="100" height="22" rx="11" fill="${G}22" stroke="${G}" stroke-width="1.5"/><text x="${570 + k * 110}" y="${y + 20}" text-anchor="middle" font-family="Menlo,monospace" font-size="13" font-weight="700" fill="${G}">${r}</text>`; });
    calls.forEach((c, k) => { const [m, l] = SC[c]; s += `<rect x="${760 + k * 86}" y="${y + 4}" width="80" height="22" rx="5" fill="${m}"/><text x="${800 + k * 86}" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${l}</text>`; });
  });
  return s + '</svg>';
};

/* Hai luồng song song khi xoá Pod. */
const tracks = () => {
  const W = 1110, H = 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('tk1')}</defs>`;
  const st = (x, y, w, m, t) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="${m}12" stroke="${m}" stroke-width="2"/>` +
    t.split('|').map((l, k, a) => `<text x="${x + w / 2}" y="${y + (a.length > 1 ? 21 + k * 18 : 30)}" text-anchor="middle" font-size="14" fill="#333">${l}</text>`).join('');
  const ar = (x, y) => `<line x1="${x}" y1="${y}" x2="${x + 24}" y2="${y}" stroke="${N}" stroke-width="2.5" marker-end="url(#tk1)"/>`;
  s += `<rect x="0" y="40" width="110" height="70" rx="10" fill="${R}14" stroke="${R}" stroke-width="2.2"/><text x="55" y="70" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">Pod</text><text x="55" y="90" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">deleted</text>`;
  s += `<text x="150" y="16" font-size="14.5" font-weight="800" fill="${B}">Track 1 · remove the address</text><text x="150" y="146" font-size="14.5" font-weight="800" fill="${G}">Track 2 · stop the container</text>`;
  s += st(150, 22, 290, B, 'Pod marked terminating|in the EndpointSlice') + ar(442, 47) + st(470, 22, 300, B, 'kube-proxy on each node + Ingress|update their own lists gradually') + ar(772, 47) + st(800, 22, 310, R, 'until then new connections|still go to this Pod');
  s += st(150, 78, 290, G, 'kubelet runs preStop (if any)') + ar(442, 103) + st(470, 78, 300, G, 'kubelet sends SIGTERM') + ar(772, 103) + st(800, 78, 310, R, 'server.close() at once ⇒|late connections refused');
  s += `<path d="M112,62 C130,50 130,47 146,47" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#tk1)"/><path d="M112,88 C130,100 130,103 146,103" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#tk1)"/>`;
  return s + '</svg>';
};

/* Phụ thuộc dùng chung: Redis chết ⇒ mọi bản api rời hàng. */
const shared = () => {
  const W = 536, H = 232;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('sh1', R)}</defs>`;
  const bx = (x, y, w, h, m, t, sub, f = '12') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${m}${f}" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + (sub ? 22 : h / 2 + 6)}" text-anchor="middle" font-size="15" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="${x + w / 2}" y="${y + 41}" text-anchor="middle" font-size="12.5" fill="#555">${sub}</text>` : '');
  s += bx(0, 84, 120, 56, R, 'redis', 'replicas: 0');
  s += bx(180, 20, 190, 56, O, 'api-1', 'READY 0/1 · /readyz 503') + bx(180, 148, 190, 56, O, 'api-2', 'READY 0/1 · /readyz 503');
  s += bx(400, 84, 136, 56, R, 'Service api', 'no ready address');
  s += `<line x1="176" y1="48" x2="124" y2="100" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#sh1)"/><line x1="176" y1="176" x2="124" y2="126" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#sh1)"/>`;
  s += `<line x1="372" y1="48" x2="398" y2="100" stroke="${GR}" stroke-width="2" stroke-dasharray="3 4"/><line x1="372" y1="176" x2="398" y2="126" stroke="${GR}" stroke-width="2" stroke-dasharray="3 4"/>`;
  s += `<text x="265" y="226" text-anchor="middle" font-size="13" font-weight="700" fill="${G}">liveness /healthz 200 ⇒ RESTARTS does not grow</text>`;
  return s + '</svg>';
};

/* Drill 4: PVC giữ cả lệnh DROP; chỉ bản sao lưu ngoài ổ cứu được. */
const dropSvg = () => {
  const W = 536, H = 214;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('dp1')}${MK('dp2', G)}</defs>`;
  s += `<rect x="0" y="0" width="300" height="210" rx="12" fill="${B}0d" stroke="${B}" stroke-width="2" stroke-dasharray="7 5"/><text x="14" y="24" font-size="14.5" font-weight="800" fill="${B}">cluster · namespace drill</text>`;
  s += `<rect x="20" y="40" width="260" height="50" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/>` + ic('pod', { x: 30, y: 53, s: 24, m: B }) + `<text x="62" y="71" font-size="15" font-weight="800" fill="${B}">db-0 · DROP TABLE booking</text>`;
  s += `<rect x="20" y="130" width="260" height="62" rx="10" fill="${R}10" stroke="${R}" stroke-width="2"/>` + ic('db', { x: 30, y: 148, s: 26, m: R }) + `<text x="64" y="156" font-size="15" font-weight="800" fill="${R}">PVC pgdata-db-0</text><text x="64" y="177" font-size="13" fill="#555">keeps the deletion too</text>`;
  s += `<line x1="150" y1="92" x2="150" y2="126" stroke="${N}" stroke-width="2.4" marker-end="url(#dp1)"/><text x="160" y="114" font-size="12.5" fill="#555">a valid write</text>`;
  s += `<rect x="340" y="40" width="196" height="76" rx="12" fill="${G}12" stroke="${G}" stroke-width="2.2"/>` + ic('laptop', { x: 352, y: 52, s: 26, m: G }) +
    `<text x="386" y="70" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${G}">labflow.dump</text><text x="352" y="100" font-size="12.5" fill="#555">outside the cluster disk</text>`;
  s += `<path d="M282,60 C310,60 310,70 336,72" fill="none" stroke="${G}" stroke-width="2.4" marker-end="url(#dp2)"/><text x="304" y="33" font-size="12.5" font-weight="700" fill="${G}">pg_dump</text>`;
  s += `<path d="M420,120 C420,170 330,170 284,166" fill="none" stroke="${G}" stroke-width="2.4" marker-end="url(#dp2)"/><text x="420" y="182" font-size="12.5" font-weight="700" fill="${G}">pg_restore ⇒ same count</text>`;
  return s + '</svg>';
};

/* Drain: ổ dính node, Pod không theo được. */
const drainSvg = () => {
  const W = 536, H = 214;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('dr1', R)}</defs>`;
  const node = (x, m, t, sub) => `<rect x="${x}" y="0" width="240" height="210" rx="14" fill="${m}0d" stroke="${m}" stroke-width="2.2"/>` + ic('server', { x: x + 12, y: 10, s: 24, m }) +
    `<text x="${x + 44}" y="28" font-size="15" font-weight="800" fill="${m}">${t}</text><text x="${x + 12}" y="52" font-size="12.5" fill="#555">${sub}</text>`;
  s += node(0, GR, 'node A · drained', 'cordoned: closed to new Pods') + node(296, B, 'node B', 'has room, but not the disk');
  s += `<rect x="20" y="70" width="200" height="44" rx="9" fill="#fff" stroke="${GR}" stroke-width="2" stroke-dasharray="5 4"/><text x="120" y="97" text-anchor="middle" font-size="14" fill="${GR}">db-0 evicted</text>`;
  s += `<rect x="20" y="140" width="200" height="54" rx="9" fill="${G}12" stroke="${G}" stroke-width="2"/>` + ic('db', { x: 30, y: 153, s: 26, m: G }) + `<text x="64" y="163" font-size="14" font-weight="800" fill="${G}">pgdata disk</text><text x="64" y="182" font-size="12" fill="#555">local to node A</text>`;
  s += `<rect x="316" y="70" width="200" height="54" rx="9" fill="${R}12" stroke="${R}" stroke-width="2"/><text x="416" y="93" text-anchor="middle" font-size="14.5" font-weight="800" fill="${R}">new db-0 Pending</text><text x="416" y="112" text-anchor="middle" font-size="12" fill="#555">volume node affinity</text>`;
  s += `<path d="M314,108 C270,130 260,160 224,166" fill="none" stroke="${R}" stroke-width="2.3" stroke-dasharray="6 4" marker-end="url(#dr1)"/>`;
  s += `<text x="416" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#333">the Pod can travel,</text><text x="416" y="180" text-anchor="middle" font-size="13" font-weight="700" fill="#333">the disk cannot</text>`;
  return s + '</svg>';
};

/* Ma trận soát (01 / 02). v: chuỗi 5 ký tự mỗi hàng: o = pass, x = MISSING, - = n/a. */
const AUDIT_ROWS = ['specific image tag', 'request + memory limit', 'readinessProbe', '4 restricted fields', 'no API token mounted', 'at least 2 replicas', 'has a PDB', 'selected by a NetworkPolicy'];
const audit = (v, W = 655) => {
  const cols = ['api', 'web', 'worker', 'db', 'redis'], lw = 225, cw = (W - lw) / 5, rh = 33, H = 30 + v.length * rh;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  cols.forEach((c, j) => { s += `<text x="${lw + j * cw + cw / 2}" y="19" text-anchor="middle" font-family="Menlo,monospace" font-size="15" font-weight="800" fill="${N}">${c}</text>`; });
  v.forEach((row, i) => {
    const y = 28 + i * rh;
    s += `<text x="0" y="${y + 21}" font-size="15" fill="#333">${AUDIT_ROWS[i]}</text>`;
    [...row].forEach((k, j) => {
      const x = lw + j * cw + 4, f = k === 'o' ? `${G}22` : k === 'x' ? R : '#f2f2f2', c = k === 'o' ? G : k === 'x' ? '#fff' : '#aaa';
      s += `<rect x="${x}" y="${y + 3}" width="${cw - 8}" height="${rh - 7}" rx="6" fill="${f}" stroke="${k === 'o' ? G : k === 'x' ? R : '#ddd'}" stroke-width="1.4"/>` +
        `<text x="${x + (cw - 8) / 2}" y="${y + 21}" text-anchor="middle" font-size="13" font-weight="800" fill="${c}">${k === 'o' ? 'pass' : k === 'x' ? 'MISSING' : '—'}</text>`;
    });
  });
  return s + '</svg>';
};

/* Ma trận mạng 04 (chỉ chiều VÀO). */
const netm = (rows, title, W = 536) => {
  const cols = ['api', 'web', 'db', 'redis'], lw = 110, cw = (W - lw) / 4, rh = 32, H = 52 + rows.length * rh;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<text x="0" y="17" font-size="15" font-weight="800" fill="#404040">${title}</text><text x="0" y="42" font-size="12.5" fill="#777">from ↓ / to →</text>`;
  cols.forEach((c, j) => { s += `<text x="${lw + j * cw + cw / 2}" y="42" text-anchor="middle" font-family="Menlo,monospace" font-size="14.5" font-weight="800" fill="${N}">${c}</text>`; });
  rows.forEach(([who, v, bad = []], i) => {
    const y = 50 + i * rh;
    s += `<text x="0" y="${y + 21}" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="#333">${who}</text>`;
    [...v].forEach((k, j) => {
      const x = lw + j * cw + 4, red = bad.includes(j);
      s += `<rect x="${x}" y="${y + 3}" width="${cw - 8}" height="${rh - 7}" rx="6" fill="${k === 'o' ? `${G}` : red ? '#fff3c4' : '#f2f2f2'}" stroke="${k === 'o' ? G : red ? R : '#ddd'}" stroke-width="${red ? 2.5 : 1.4}"/>` +
        `<text x="${x + (cw - 8) / 2}" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="${k === 'o' ? '#fff' : red ? R : '#999'}">${k === 'o' ? 'allowed' : 'blocked'}</text>`;
    });
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Capstone project', bai: '11.4' }, [
  { cover: true, t: 'Operate, break, fix — and the checklist', sub: 'A system is trustworthy only after you have<br>broken it yourself and brought it back.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Run an <b>incident drill</b>: hypothesis first, one fault, watch from the user’s side</li>
<li>Six drills on LabFlow: dead Pod, bad release, dead Redis, <b>dropped table</b>, drained node, midnight hand fix</li>
<li><b>Audit</b> the whole chart with a program, patch it, audit again</li>
<li>A <b>whole-course checklist</b> — and how to defend the project</li>
</ul>
${box('A fire drill for software', 'Every building has fire extinguishers. Only a <b>fire drill</b> tells you whether they still work, whether the emergency door is locked, who calls the fire brigade. A game day is the same: break something <b>on purpose</b>, while you are calm, in a place that is allowed to break.', 'lam')}` },

  { t: 'What an incident drill is', body: two(
    loop([
      { t: '1 Hypothesis', s: 'if X dies, then Y', i: 'target', mau: B },
      { t: '2 Abort rule', s: 'when to give up', i: 'warn', mau: R },
      { t: '3 Inject', s: 'one fault at a time', i: 'bolt', mau: O },
      { t: '4 Observe', s: 'users’ view first', i: 'eye', mau: T },
      { t: '5 Recover', s: 'prove it is over', i: 'check', mau: G },
      { t: '6 Record', s: 'fixes + an owner', i: 'file', mau: P },
    ], { w: 536, h: 430, r: 165, bw: 196, bh: 66, c: 'game day', cs: 'prediction first' }),
    cmp(['Drill', 'Where it hits the cluster'], [
      ['1 · dead Pod', 'controller manager: replace Pods, update EndpointSlices'],
      ['2 · bad release', 'controller manager steps the rollout; kubelet back-off'],
      ['3 · Redis off', 'kubelet probes; kube-proxy sends only to ready Pods'],
      ['4 · lost data', 'nothing in the cluster can save it'],
      ['5 · drained node', 'scheduler finds no node for db-0'],
      ['6 · hand fix', 'Argo CD selfHeal undoes it'],
    ], { fs: 16.5, kw: 140, hm: ['#404040', B] }) +
    box('Not breaking things for fun', 'A correct prediction means you understand the system; a wrong one means you found a hole <b>before your users did</b>. Every command passes the API server first; CoreDNS is not broken here.', 'xanh')) },

  { t: 'A separate practice ground, four safety rules', body: two(
    sh(`$ kubectl config current-context
$ docker build -t labflow-mini:1.0 chay/k8s-11-1-chuyen-doi/app
$ kind load docker-image labflow-mini:1.0 --name labflow
$ kubectl create namespace drill
$ kubectl -n drill create secret generic labflow-secret \\
    --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
$ helm install labflow chay/k8s-11-3-gitops/repo/labflow \\
    -n drill --set ingress.enabled=false --wait --timeout 5m
$ kubectl -n drill get deploy,statefulset,job,pvc`, { title: NR, sm: true }) +
    box('You should see', 'Context kind-labflow; api, web, worker, redis + StatefulSet db at full replicas; Job migrate 1/1; two PVCs Bound. Done: api <b>READY 2/2</b>.', 'lam'),
    cmp(['Rule', 'Why'], [
      ['read the context', 'the same delete on the wrong cluster is a real incident'],
      ['always -n drill', 'keeps the blast radius in one namespace (drain is the exception)'],
      ['fake data only', 'drill 4 really drops a table'],
      ['know the way back', 'cannot write the recovery command? do not inject'],
    ], { fs: 16.5, kw: 150, hm: ['#404040', R] }) +
    box('Why not capstone-dev?', 'Its <b>selfHeal</b> may erase your fault first.', '') +
    box('Trap: “I’m on the practice cluster”', 'kubectl remembers the last context. Several clusters? Add <code>--context kind-labflow</code>.', 'do2'), 'r64') },

  { t: 'A “fake user” that calls every second', body: two(
    sh(`attempt 1: 200
  ... 3 times in a row 200
attempt 4: 503
  ... 2 times in a row 503
attempt 6: 200
  ... 3 times in a row 200
127.0.0.1:19920 OPEN
127.0.0.1:19921 ECONNREFUSED`, { title: '06-thu-dung-cu.mjs · real run — translated', sm: true, hl: [3, 4, 8] }) +
    `<p class="cap" style="margin:0">theo-doi.mjs prints only when the result changes; thu-cong.mjs says whether a port is OPEN or refused.</p>` +
    box('Not port-forward', 'port-forward attaches to <b>one Pod</b>: kill that Pod and the tunnel breaks — you would think the whole service died.', 'do2'),
    sh(`$ kubectl -n drill run drill-probe \\
    --image=labflow-mini:1.0 --labels=app=drill-probe \\
    --restart=Never --command -- node --input-type=module \\
    -e "$(cat chay/k8s-11-4-tong-ket/theo-doi.mjs)"
$ kubectl -n drill logs -f drill-probe`, { title: NR, sm: true }) +
    box('You should see', 'drill-probe Running; one timestamped line with status <b>200</b>, then silence — nothing changes. Write that down as the <b>normal state</b>.', 'lam') +
    box('Write your hypothesis now', 'The next slide gives away drill 3: “with Redis off, what do users see, what happens to the api Pods, are they restarted?”', 'xanh')) },

  { t: 'Rehearse on your machine: 03-dien-tap', body: `
${sim()}
<p class="cap" style="margin:0">Simulation — the real api app from 11.1 as two processes, fake Redis/DB ports; “kubelet” and “Service” simulated with numbers read from the chart (replicas=2, period=5s, failureThreshold=3, maxSurge=1, maxUnavailable=0); ${TR}. [B] printed: <code>FATAL REDIS_PORT="abc" is not a number</code>. [C] liveness api-1, api-2: 200, 200.</p>
${two(box('[A] and [B]', 'Before the list updates, callers hit the dead copy (gap not measured on a real cluster). A bad copy exits 1; <b>maxUnavailable=0</b> keeps the old ones.', 'lam'),
    box('[C] one shared dependency', 'Both copies fail readiness; after 3 rounds <b>nobody takes requests</b>. Liveness 200 ⇒ nothing restarts.', 'do2'))}` },

  { t: 'Drill 1: a dead Pod — and why requests still drop', body: `
${sh(`$ kubectl -n drill delete "$(kubectl -n drill get pod -l app=api -o name | head -n 1)"
$ kubectl -n drill get pods -l app=api -w`, { title: NR + ' · hypothesis: “the Deployment replaces it, users barely notice”', sm: true })}
${tracks()}
${two(box('You should see', 'One Pod Terminating, a new name reaches READY 1/1; the fake user prints nothing — or a short run of errors. Record what you <b>actually</b> see. Done: api back to 2/2 with no repair command.', 'lam'),
    box('The fix', 'Make track 2 <b>wait a few seconds</b> so track 1 can finish: a preStop sleep, or the app delays closing its port after SIGTERM (next slide).', 'xanh'))}` },

  { t: 'Graceful shutdown: two ways, pick one', body: two(
    yml(`spec:
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          lifecycle:
            preStop:
              exec:
                command: ["sleep", "5"]`, { sm: true, hl: [7, 8, 9, 10] }) + `<p class="cap" style="margin:0">Way 1, no code change — sleep exists in the app’s Alpine image.</p>` +
    sql(`// REPLACE the old SIGTERM handler of the api/web branch,
// do not add a second one
process.on('SIGTERM', () => {
  console.log(\`\${role}: SIGTERM, closing\`);
  // keep accepting connections for 5 more seconds,
  // then close the port
  setTimeout(() => server.close(() => process.exit(0)), 5000);
});`, { lang: 'javascript', sm: true }).replace(/\$\{/g, '&#36;{').replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:13px">') + `<p class="cap" style="margin:0">Way 2 — in app/server.mjs (comments wrapped here).</p>`,
    box('Trap: pasting it in addition', '<code>process.on</code> <b>adds</b> a listener. Both run: the old one closes the port at once and the process exits before the 5 s are over.', 'do2') +
    sh(`$ docker build -t labflow-mini:1.1 \\
    chay/k8s-11-1-chuyen-doi/app
$ kind load docker-image labflow-mini:1.1 --name labflow
$ helm upgrade labflow chay/k8s-11-3-gitops/repo/labflow \\
    -n drill --reuse-values --set image.tag=1.1 \\
    --wait --timeout 5m`, { title: NR, sm: true }) +
    box('Notes', 'A <b>new tag</b> changes the Pod template; rebuilding over 1.0 replaces no Pod. The wait counts inside terminationGracePeriodSeconds (30 s), then SIGKILL. Crashes, OOM, dead nodes give no SIGTERM ⇒ callers must retry.', 'lam')) },

  { t: 'Drill 2: a bad release', body: two(
    sh(`$ kubectl -n drill set env deploy/api REDIS_PORT=abc
$ kubectl -n drill rollout status deploy/api --timeout=60s
$ kubectl -n drill get pods -l app=api
$ kubectl -n drill logs TEN_POD_MOI --previous
$ kubectl -n drill rollout undo deploy/api
$ kubectl -n drill rollout status deploy/api`, { title: NR, sm: true }) +
    box('You should see', 'The first rollout status <b>times out</b>; two old Pods READY 1/1; one new Pod Error → <b>CrashLoopBackOff</b>, its log has a FATAL REDIS_PORT line (TEN_POD_MOI = that Pod’s name). Done: the fake user never changes state; undo succeeds.', 'lam'),
    `<div style="flex:none">${flow([
      { t: 'old Pods', s: '2 × READY 1/1', mau: G },
      { t: 'new Pod', s: 'exits 1, CrashLoop', mau: R },
      { t: 'rollout', s: 'stalls (maxUnavailable 0)', mau: O },
    ], { w: 536, h: 100, fs: 17 })}</div>` +
    box('Hypothesis', '“Ship a bad setting, the rollout stalls, the old version keeps serving.”', 'xanh') +
    box('Kubernetes does not roll back by itself', 'After progressDeadlineSeconds (600 s) it only marks the rollout failed. Under GitOps you roll back with <b>git revert</b> (11.3).', 'do2')) },

  { t: 'Drill 3: Redis off — the whole API goes', body: two(
    sh(`$ kubectl -n drill scale deploy/redis --replicas=0
$ kubectl -n drill get pods -l app=api -w
$ kubectl -n drill get endpointslices \\
    -l kubernetes.io/service-name=api -o yaml
$ kubectl -n drill logs deploy/worker --tail=5
$ kubectl -n drill scale deploy/redis --replicas=1`, { title: NR, sm: true }) +
    box('You should see', 'Both api Pods Running, READY <b>0/1</b>, RESTARTS flat; EndpointSlice addresses <code>ready: false</code>; worker repeats <i>redis unavailable</i>; the fake user flips to errors. Done: 1/1 and 200 again, nobody restarted api.', 'lam'),
    shared() +
    box('Design lesson', 'Readiness checks Redis <b>and</b> the DB: one shared dependency pulls every copy out at once — more replicas do not help, and even “list rooms” dies. Fix: readiness asks only for what you cannot do <b>anything</b> without; otherwise only that route returns 503.', 'do2')) },

  { t: 'Drill 4: lost data — what Kubernetes cannot save', body: two(
    sh(`$ kubectl -n drill exec db-0 -- psql -U app -d app -c \\
    "INSERT INTO booking(room) VALUES ('A1'),('B2'),('C3');"
$ kubectl -n drill exec db-0 -- psql -U app -d app \\
    -tAc "SELECT count(*) FROM booking;"
$ kubectl -n drill exec db-0 -- \\
    pg_dump -U app -d app -Fc > labflow.dump
$ kubectl -n drill exec db-0 -- psql -U app -d app \\
    -c "DROP TABLE booking;"
$ kubectl -n drill get pods -l app=api
$ kubectl -n drill exec -i db-0 -- pg_restore -U app \\
    -d app --clean --if-exists < labflow.dump`, { title: 'reference — not run · Windows: use WSL', sm: true }) +
    box('You should see', 'A non-empty dump; after the drop api is <b>still READY 1/1</b> and the fake user still gets 200; after the restore the count equals the count before. Done: the two counts match.', 'lam'),
    dropSvg() +
    box('Trap: “every light is green, so the data is fine”', '/readyz only opens a TCP connection to the DB; the 11.3 smoke test passes too. A check must read what users need. And a dump you never restored is <b>not yet a backup</b> (Velero: 5.4).', 'do2')) },

  { t: 'Drills 5 and 6: a drained node, a midnight fix', body: two(
    sh(`$ kubectl -n drill delete pod drill-probe --ignore-not-found
$ NODE="$(kubectl -n drill get pod db-0 \\
    -o jsonpath='{.spec.nodeName}')"
$ kubectl drain "$NODE" --ignore-daemonsets
$ kubectl -n drill describe pod db-0
$ kubectl uncordon "$NODE"`, { title: 'reference — not run · drill 5', sm: true }) +
    drainSvg(),
    box('You should see — drill 5', 'New db-0 <b>Pending</b>: no node fits, volume node affinity. After uncordon: Running, same row count. kind’s StorageClass keeps the disk on one node (5.1).', 'lam') +
    box('A node dies suddenly?', 'Eviction ~<b>5 min</b> later (tolerationSeconds=300).', '') +
    sh(`$ kubectl -n capstone-dev scale deploy/redis --replicas=0
$ kubectl -n capstone-dev get deploy redis -w`, { title: 'reference — not run · drill 6', sm: true }) +
    box('selfHeal: two sides', 'Back to 1/1 by itself — it erases a typo <b>and</b> an emergency patch. Fix by commit, or turn auto-sync off first.', 'xanh')) },

  { t: 'When you are lost, what to look at first', body: `
${FL([
    { t: '1 · Users?', s: 'fake user, code, since when', mau: B },
    { t: '2 · What changed?', s: 'rollout / helm history, git log', mau: O },
    { t: '3 · Pod state?', s: 'STATUS, READY, RESTARTS', mau: T },
    { t: '4 · Cluster says?', s: 'describe, events, --previous', mau: P },
    { t: '5 · Stop bleeding', s: 'roll back first, root cause later', mau: R },
  ], { h: 100, fs: 17 })}
${cmp(['You see', 'Think of', 'First command'], [
    ['Pending', 'not enough resources, disk pinned to a node, node cordoned', '<code>describe pod</code>'],
    ['ImagePullBackOff', 'wrong name or tag, forgotten kind load, no pull permission', '<code>describe pod</code>'],
    ['CrashLoopBackOff', 'app exits, bad config, OOMKilled', '<code>logs --previous</code>'],
    ['Running but 0/1', 'readiness failing — often a dependency', '<code>describe pod</code>, then call the dependency'],
    ['All green, users fail', 'shallow probe, Ingress, DNS, NetworkPolicy', 'call from inside the cluster, hop by hop'],
  ], { fs: 18, kw: 210, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">The full tree is in lesson 9.1.</p>` },

  { t: 'Audit the chart with a program: 20 gaps', body: two(
    audit(['ooooo', 'ooooo', 'oo-oo', 'xxxxx', 'xxxxx', 'ooxxx', 'ox---', 'xxxxx']) +
    `<p class="cap" style="margin:0">01-soat-chart.mjs — real <code>helm template</code> with values-prod.yaml, rules written for this lesson (not an official tool), ${TR}. Also: <span class="xanh">pass</span> no Secret in the render · <span class="do">MISSING</span> a scheduled backup CronJob ⇒ <b>20 cells missing</b>.</p>`,
    box('Normal, not shameful', 'The chart survived three lessons and still has 20 gaps: <b>“it runs”</b> and <b>“it can be operated”</b> are different milestones.', 'lam') +
    box('Not every cell must pass', 'A single db replica can be fine for a course project — if you can say out loud it is a <b>single point of failure</b> and you have backups.', 'xanh') +
    box('Practice result', 'With values-dev.yaml: api and web drop to 1 replica ⇒ “at least 2” MISSING, PDB row all “—” (asked only from 2 replicas) ⇒ <b>21</b> gaps.', ''), 'r64') },

  { t: 'Fix, then audit again: 8 gaps left', body: two(
    audit(['ooooo', 'ooooo', 'oo-oo', 'oooxx', 'oooxx', 'ooxxx', 'oo---', 'ooooo']) +
    `<p class="cap" style="margin:0">02-va-roi-soat.mjs — patches from va/ laid over the render with real <code>kubectl kustomize</code> ⇒ <b>23 objects</b>; ${TR}. Still MISSING: scheduled backup; <span class="xanh">pass</span> Ingress controller let in.</p>`,
    sh(`netpol.yaml
  NetworkPolicy/db   NetworkPolicy/redis
  NetworkPolicy/api  NetworkPolicy/web
  NetworkPolicy/worker
netpol-ingress.yaml
  NetworkPolicy/tu-ingress-controller
pdb-web.yaml         PodDisruptionBudget/web`, { title: 'va/ · real output (regrouped)', sm: true }).replace('<pre>', '<pre style="font-size:12.5px">') +
    box('Recorded debt', 'db + redis not hardened (own startup steps — test separately); worker, db, redis single replica; no backup off the cluster. Jobs migrate + smoke <b>not audited</b>.', 'lam') +
    box('Trap: runAsNonRoot without runAsUser', '<code>USER node</code> is a name ⇒ “image has non-numeric user”. The patch sets <b>runAsUser: 1000</b> (8.3).', 'do2'), 'r64') },

  { t: 'Network fences: block the right things', body: `
${two(netm([['api', 'xxoo'], ['worker', 'xxxo'], ['web', 'xxxx'], ['migrate', 'xxox'], ['smoke', 'ooxx'], ['stranger', 'xxxx']], 'va/netpol.yaml as written'),
    netm([['api', 'xxoo'], ['worker', 'xxxo'], ['web', 'xxxx'], ['migrate', 'xxox'], ['smoke', 'xxxx', [0, 1]], ['stranger', 'xxxx']], 'try: drop “smoke” from every rule'))}
<p class="cap" style="margin:0">04-ma-tran-mang.mjs — simulation (ingress only, one namespace, podSelector.matchLabels only), ${TR}. Left: needed-but-blocked <b>none</b>, extra-open <b>none</b>. Right: needed-but-blocked <b class="do">smoke → api, smoke → web</b>. drill-probe is left out.</p>
${two(box('A wrong fence is an incident too', 'At the next sync the PostSync smoke Job cannot reach api ⇒ the sync is recorded failed. Re-run your checks after tightening. (Drop “migrate” ⇒ migrate → db blocked, Job fails at its 180 s deadline.)', 'do2'),
    box('Trap: locking the front door too', 'Once selected, every unlisted source is blocked — <b>including the Ingress controller</b>. netpol-ingress.yaml opens the traefik namespace: an assumption — check yours.', 'do2'))}` },

  { t: 'Prove the fence: control first, then test', body: two(
    sh(`# 1. control: no fence, stranger gets in
$ kubectl -n drill delete -f …/va/netpol.yaml \\
    --ignore-not-found
$ kubectl -n drill run nghich --image=labflow-mini:1.0 \\
    --labels=app=nghich --restart=Never \\
    --env=HOST=db --env=PORT=5432 --command -- \\
    node --input-type=module -e "$(cat …/thu-cong.mjs)"
$ kubectl -n drill logs nghich
# 2. build the fence, patch api, web, worker
$ kubectl -n drill apply -f …/va/netpol.yaml \\
    -f …/va/pdb-web.yaml
$ for n in api web worker; do kubectl -n drill patch \\
    deploy "$n" --patch-file "…/va/an-toan-$n.yaml"; done
# 3. same Pod again, read its log`, { title: 'reference — not run · abridged (… = chay/k8s-11-4-tong-ket)', sm: true }) +
    box('You should see', 'First try <b>db:5432 OPEN</b>; rollouts succeed; second try <b>db:5432 BLOCKED</b>; db-0 and api stay 1/1. kind enforces NetworkPolicy from <b>v0.24.0</b>.', 'lam'),
    cmp(['Log with the fence up', 'What it means'], [
      ['db:5432 BLOCKED', 'packets silently dropped — with the earlier OPEN, the fence works'],
      ['db:5432 OPEN', 'blocks nothing: not applied, labels do not match, or the CNI does not enforce'],
      ['db:5432 ENOTFOUND', 'name did not resolve (typo, or db has no ready Pod) — nothing tested'],
      ['db:5432 ECONNREFUSED', 'got there, nobody listens — proves nothing about the fence'],
    ], { fs: 16, kw: 200, hm: ['#404040', B] }) +
    box('Why the control run', 'A “cannot get in” test means something only if you know it <b>could</b> get in before. Clean up: <code>kubectl delete namespace drill</code> — deletes the PVCs too.', 'xanh')) },

  { t: 'The whole-course checklist', body: `
${cmp(['Chapter', 'Question', 'Evidence'], [
    ['0 · cluster', 'Which cluster am I on?', '<code>config current-context</code>, <code>get nodes</code>'],
    ['1 · manifests', 'Does everything running have a file in Git?', 'Synced <b>and</b> <code>get all,cm,secret,pvc,ingress</code> compared with Git'],
    ['2 · Deployments', 'Can I return to the previous version?', 'drill 2 has been done'],
    ['3 · networking', 'Pod addresses per Service? TLS at the door?', '<code>get endpointslices</code>, <code>get ingress</code>'],
    ['4 · configuration', 'Any password in Git or in an image?', 'repo scan; Secrets outside Git or encrypted'],
    ['5 · data', 'When was the last test restore?', 'date, row counts before and after'],
    ['6 · health', 'Probes, requests/limits, HPA, PDB right?', 'program 01; read liveness; <code>get hpa</code> (no &lt;unknown&gt;), <code>get pdb</code>'],
    ['7 · delivery', 'How does a commit reach the cluster? Who approves?', 'Application history + git log'],
    ['8 · security', 'Stranger Pod → database? App rights on the API?', 'the fence test; <code>auth can-i --list --as=…:default</code>'],
    ['9 · observability', 'Who knows before users complain? Runbook?', 'an alert fired in a test; the runbook file'],
    ['10 · operations', 'Cluster still supported? Monthly cost?', '<code>kubectl version</code> vs releases page; cost sheet'],
  ], { fs: 15.5, kw: 150, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">Each row is answered with <b>evidence</b>; no evidence counts as “not yet”.</p>` },

  { t: 'Read the checklist carefully', body: `
${layers([
    { t: 'data', s: 'backup off the cluster, test-restored — lose it and the rest means nothing', i: 'db', mau: R },
    { t: 'way back', s: 'rehearsed rollback; backward-compatible migrations', i: 'sync', mau: O },
    { t: 'visibility', s: 'smoke tests, alerts, logs good enough to know what broke', i: 'eye', mau: T },
    { t: 'fault tolerance', s: 'replicas, probes, PDB, resource limits', i: 'shield', mau: B },
    { t: 'fences', s: 'RBAC, Pod Security, NetworkPolicy', i: 'lock', mau: P },
  ])}
<p class="cap" style="margin:0">Short on time? Work <b>from the top down</b> — this lesson’s advice, not anyone’s standard.</p>
${two(box('Row 1: Synced is not enough', 'It compares only what the Application manages: a Pod or Secret made by hand leaves it Synced, and <b>drill</b> is not watched at all. List, compare, explain every extra. <code>get all</code> skips NetworkPolicy, PDB, Role.', 'do2'),
    box('Rows 6 and 10', 'Program 01 skips liveness and missing HPAs. kubectl here is 1.34.1; on 06/12/2026 only 1.37–1.35 were maintained — old tools do not warn you.', 'lam'))}` },

  { t: 'Real incidents: what Kubernetes blocks, and not', body: `
${cmp(['What happened', 'Kubernetes helps', 'Kubernetes does NOT help'], [
    ['18 Aug 2026 · wrong Dockerfile, API 502 ~7 min (cuongthai.com)', 'RollingUpdate + readiness keep the old version (drill 2)', 'cannot know the image is wrong before you ship it'],
    ['2 Jul 2026 · release missing a route, 404', 'Argo CD runs a smoke Job after every sync', '/healthz stays green; the smoke must list the right route'],
    ['3 Jul 2026 · deploy race, schema lagged, 500', 'one source of truth in Git, ordered sync', 'a backward-incompatible migration still breaks'],
    ['18 Aug 2026 · disk filled mid-deploy', 'kubelet cleans up and evicts on low node disk', 'adds no disk; builds still better off the node'],
    ['10 Oct 2026 · tests used the real R2 key', 'separate Secrets per namespace', 'cannot tell if someone pastes the prod key into dev'],
  ], { fs: 16, kw: 330, hm: ['#404040', G, R] })}
${two(box('Datadog, 8 Mar 2023 · Reddit “Pi-Day”, 14 Mar 2023', 'A systemd update removed Cilium routes; a 1.23 → 1.24 upgrade broke a node label selector. OS updates and upgrades are changes: <b>waves, rehearsal</b>.', ''),
    box('Attacker’s view during a drill', 'From a taken-over web Pod: call db/redis (fence blocks it), read the ServiceAccount token (not mounted), drop a file (read-only root FS). labflow.dump <b>is the whole DB</b>: never in Git.', 'do2'))}` },

  { t: 'Defending the project', body: two(
    sh(`complete  Redis off
MISSING   Dropped booking table: kiem_khoi_phuc, nguoi_lam
1/2 records complete`, { title: '05-cham-bien-ban.mjs · real run — Vietnamese output translated', sm: true, hl: [2] }) +
    `<p class="cap" style="margin:0">Missing keys = recovery check, owner. Exits with code 1 while any record is incomplete ⇒ CI-ready; checks only that fields are filled, not that they are right.</p>` +
    box('Ask a teammate or an AI to play the panel', 'Single point of failure? DB lost at 2 a.m. — how much data can you lose? Why does readiness check those things? What did you predict <b>wrongly</b>? What did you leave undone on purpose?', 'lam') +
    `<p class="nho" style="margin:0">One VPS (cuongthai.com)? Drill on a copy at home: stop Redis, restore into a temp DB, ship a broken image.</p>`,
    cmp(['Pts', 'Criterion (total 10)'], [
      ['2', 'the whole app reaches the cluster from Git, matching the repository'],
      ['2', 'at least four drills with a hypothesis and real observations'],
      ['2', 'a successful test restore, row counts before and after'],
      ['2', 'checklist: fewer gaps, every remaining gap has a reason'],
      ['2', 'you can answer “why” and “when is Kubernetes not needed”'],
    ], { fs: 16.5, kw: 40, hm: ['#404040', O] }) +
    box('', '“I predicted this wrong, and here is how I fixed it” beats an all-green table.', 'xanh'), 'r64') },

  { t: 'At work — and in the interview', body: two(
    icards([
      ['clock', 'Drills are scheduled', 'A leader, teams told; staging first, production only with a way to stop.', B],
      ['book', 'Runbooks in Git', 'Next to the manifests, reviewed like code; alerts link to the section.', G],
      ['user', 'As an intern', 'Never inject faults into a company cluster alone — ask to join as the note taker.', R],
    ], 1),
    cmp(['Level', 'Question → core answer'], [
      ['Intern', 'CrashLoopBackOff? → describe (exit code, events), <code>logs --previous</code>, what changed, roll back first. Not “delete the Pod”.'],
      ['1–2 yrs', 'Zero downtime? → RollingUpdate, readiness, graceful SIGTERM + preStop, expand-then-contract, smoke test, a way back.'],
      ['1–2 yrs', 'One dependency died, whole service gone? → readiness checks a shared dependency; liveness would be worse. Not “add replicas”.'],
      ['3+ yrs', 'Prove recovery? → timed drills measuring <b>RPO / RTO</b>, incl. losing the cluster; GitOps rebuilds objects, not data or Secrets.'],
    ], { fs: 16.5, kw: 90, hm: ['#404040', O] }), 'r46') },

  { t: 'Summary', to: true, body: `
<ul>
<li>A drill = hypothesis, abort condition, <b>one</b> fault, the user’s view, verified recovery, recorded fixes</li>
<li>Deployments + readiness hide a dead Pod and a bad release — one <b>shared dependency</b> pulls every copy out</li>
<li>A PVC is <b>not a backup</b>; a green probe does not prove the data is there</li>
<li>A disk pinned to a node means the Pod cannot follow</li>
<li>After tightening security, re-run your checks — a wrong fence is an incident too</li>
<li>A checklist counts when every row has <b>evidence</b> and every gap a reason</li>
</ul>
${box('Next', 'Chapter 12 is the extension; the Kubernetes roadmap helps you pick the next step. Not LabFlow? Keep the frame, rename the services, rewrite the six hypotheses.', 'lam')}` },
]);
