/**
 * k8s-11-3 — Kubernetes · Chapter 11 · Lesson 11.3 "Delivering with Argo CD" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s11-capstone-the-booking-app-on-kubernetes.mjs › k8s-11-3-gitops.
 * Output THẬT (macOS arm64, Node 26.8.1, Helm 3.19.0, git 2.51.1, không có cụm): 00-dung-repo, 01-dung-hai-che-do (vẽ lại thành
 * sơ đồ wave đúng từng đối tượng), 04-cap-nhat-quay-lui (vẽ lại thành đồ thị commit, mã băm chép nguyên), 05-smoke-that (dòng
 * "ok/FAIL …" tiếng Anh chép nguyên, tiêu đề khối dịch) ⇒ chữ tiếng Việt dịch, ghi "Vietnamese output translated".
 * MÔ PHỎNG 02-hook-cu và 03-mo-phong-dong-bo ⇒ vẽ lại hình tiếng Anh, đúng từng dòng (số đối tượng, chỗ dừng, lý do).
 * Lệnh cụm kind / argocd bài ghi "Not run" ⇒ terminal "reference", câu "you should see" lấy đúng bài.
 * YOUR-NAME, registry.example.com là chỗ giữ chỗ của bài; không có mật khẩu thật. Chuỗi ${…} trong smoke.mjs là mã JS thật của
 * bài ⇒ in ra HTML dạng &#36;{ (hàm S).
 */
import { lamDeck, yml, sh, two, box, ic, icards, cmp, layers, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-11-3', code: 'K8S 11.3', title: 'Delivering with Argo CD', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', T = '#1f7a8c', GR = '#888888';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const FL = (items, o) => `<div style="flex:none">${flow(items, o)}</div>`;
const S = (s, o) => sh(s, o).replace(/\$\{/g, '&#36;{');

/* Kho cấu hình → Argo CD → hai Application → hai namespace. */
const repoSvg = () => {
  const W = 1110, H = 214;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('rp1')}</defs>`;
  const bx = (x, y, w, h, m, t, a, b, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    (i ? ic(i, { x: x + 12, y: y + 12, s: 26, m }) : '') +
    `<text x="${x + (i ? 46 : 14)}" y="${y + 31}" font-size="17" font-weight="800" fill="${m}">${t}</text>` +
    (a ? `<text x="${x + 14}" y="${y + 58}" font-family="Menlo,monospace" font-size="13.5" fill="#333">${a}</text>` : '') +
    (b ? `<text x="${x + 14}" y="${y + 80}" font-family="Menlo,monospace" font-size="13.5" fill="#333">${b}</text>` : '');
  const ar = (d, m = N, dash = '') => `<path d="${d}" fill="none" stroke="${m}" stroke-width="2.6" ${dash ? `stroke-dasharray="${dash}"` : ''} marker-end="url(#rp1)"/>`;
  s += bx(0, 50, 250, 110, B, 'labflow-deploy', 'labflow/  (11.2 chart)', 'envs/  dev · prod · kind', 'git');
  s += bx(300, 50, 230, 110, O, 'Argo CD', 'helm template', '+ values + parameters', 'sync');
  s += bx(580, 4, 250, 92, G, 'capstone-dev', 'automated:', 'prune + selfHeal', '');
  s += bx(580, 116, 250, 92, R, 'capstone-prod', 'no automated block:', 'a person syncs', '');
  s += bx(880, 4, 230, 92, G, 'ns capstone-dev', 'kind cluster', '', 'folder');
  s += bx(880, 116, 230, 92, R, 'ns capstone-prod', 'real environment', '', 'folder');
  s += ar('M252,105 H296') + ar('M532,92 C552,70 556,50 576,50') + ar('M532,118 C552,140 556,162 576,162');
  s += ar('M832,50 H876') + ar('M832,162 H876', R, '6 4');
  s += `<text x="125" y="186" text-anchor="middle" font-size="14" fill="#555">separate from the code repository</text>`;
  s += `<text x="415" y="186" text-anchor="middle" font-size="14" fill="#555">no Helm release ⇒ helm list sees nothing</text>`;
  return s + '</svg>';
};

/* Hook Helm → pha Argo CD; lần sync đầu bế tắc. */
const hookMap = () => {
  const W = 1110, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('hm1')}${MK('hm2', R)}</defs>`;
  const bx = (x, y, w, h, m, t, sub, mono) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + (sub ? 26 : h / 2 + 6)}" text-anchor="middle" ${mono ? 'font-family="Menlo,monospace"' : ''} font-size="16" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="${x + w / 2}" y="${y + 47}" text-anchor="middle" font-size="13.5" fill="#555">${sub}</text>` : '');
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="#404040">Helm hook</text><text x="250" y="18" font-size="15" font-weight="800" fill="#404040">Argo CD phase</text>`;
  s += bx(0, 32, 190, 42, B, 'pre-install', '', 1) + bx(0, 84, 190, 42, B, 'pre-upgrade', '', 1) + bx(0, 146, 190, 42, O, 'post-install', '', 1) + bx(0, 198, 190, 42, O, 'post-upgrade', '', 1);
  s += bx(250, 56, 150, 46, B, 'PreSync', '') + bx(250, 172, 150, 46, O, 'PostSync', '');
  s += `<path d="M192,53 C220,53 220,74 246,76" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#hm1)"/><path d="M192,105 C220,105 220,84 246,82" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#hm1)"/>`;
  s += `<path d="M192,167 C220,167 220,190 246,192" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#hm1)"/><path d="M192,219 C220,219 220,200 246,198" fill="none" stroke="${N}" stroke-width="2.3" marker-end="url(#hm1)"/>`;
  // bế tắc
  s += `<rect x="450" y="4" width="660" height="242" rx="14" fill="${R}08" stroke="${R}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="468" y="30" font-size="16" font-weight="800" fill="${R}">First sync into an empty namespace — the 11.2 chart as is</text>`;
  s += bx(470, 48, 290, 84, B, 'PreSync runs first', 'ConfigMap/labflow-schema, Job/migrate');
  s += `<text x="615" y="120" text-anchor="middle" font-size="13" fill="${R}" font-weight="700">Job/migrate waits for the database…</text>`;
  s += bx(800, 48, 290, 84, GR, 'Sync phase', 'Service/db, StatefulSet/db, the app');
  s += `<text x="945" y="120" text-anchor="middle" font-size="13" fill="${R}" font-weight="700">…which never starts</text>`;
  s += `<path d="M762,74 H796" fill="none" stroke="${R}" stroke-width="2.6" marker-end="url(#hm2)"/><path d="M798,106 H766" fill="none" stroke="${R}" stroke-width="2.6" marker-end="url(#hm2)"/>`;
  s += `<text x="780" y="168" text-anchor="middle" font-size="15" fill="#333">post-install,pre-upgrade ⇒ <tspan font-weight="800">PreSync + PostSync</tspan> (both!)</text>`;
  s += `<text x="780" y="196" text-anchor="middle" font-size="15" fill="#333">PreSync never finishes ⇒ Sync never starts — they wait for each other</text>`;
  s += `<text x="780" y="226" text-anchor="middle" font-size="13" fill="#777">02-hook-cu.mjs — simulation on the real render, ${TR}; not run on a cluster</text>`;
  return s + '</svg>';
};

/* Sóng đồng bộ: dựng đúng từ output thật của 01-dung-hai-che-do (capstone-dev). */
const waves = () => {
  const W = 1110, H = 284;
  const col = [
    ['Sync · wave -3', 'configuration', T, ['ConfigMap/labflow-config', 'ConfigMap/labflow-schema']],
    ['Sync · wave -2', 'data', B, ['StatefulSet/db', 'Service/db', 'Deployment/redis', 'Service/redis', 'PVC/redisdata']],
    ['Sync · wave -1', 'migration', N, ['Job/migrate']],
    ['Sync · wave 0', 'app', O, ['Deployment/api', 'Deployment/web', 'Deployment/worker', 'Service/api', 'Service/web']],
    ['PostSync', 'check', G, ['Job/smoke']],
  ];
  const cw = (W - 4 * 22) / 5;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('wv1')}</defs>`;
  col.forEach(([t, sub, m, objs], i) => {
    const x = i * (cw + 22);
    s += `<rect x="${x}" y="0" width="${cw}" height="${H - 2}" rx="12" fill="${m}0d" stroke="${m}" stroke-width="2.2"/>` +
      `<rect x="${x}" y="0" width="${cw}" height="52" rx="12" fill="${m}"/>` +
      `<text x="${x + cw / 2}" y="23" text-anchor="middle" font-size="16.5" font-weight="800" fill="#fff">${t}</text>` +
      `<text x="${x + cw / 2}" y="43" text-anchor="middle" font-size="14" fill="#fff">${sub}</text>`;
    objs.forEach((o, k) => {
      s += `<rect x="${x + 8}" y="${64 + k * 38}" width="${cw - 16}" height="30" rx="7" fill="#fff" stroke="${m}" stroke-width="1.5"/>` +
        `<text x="${x + cw / 2}" y="${84 + k * 38}" text-anchor="middle" font-family="Menlo,monospace" font-size="12.5" font-weight="700" fill="${m}">${o}</text>`;
    });
    if (i < 4) s += `<line x1="${x + cw + 2}" y1="26" x2="${x + cw + 19}" y2="26" stroke="${N}" stroke-width="3" marker-end="url(#wv1)"/>`;
  });
  s += `<text x="${3 * (cw + 22) + cw / 2}" y="${H - 16}" text-anchor="middle" font-size="12.5" fill="#666">prod adds HPA, PDB, Ingress</text>`;
  s += `<text x="${2 * (cw + 22) + cw / 2}" y="${H - 36}" text-anchor="middle" font-size="12.5" fill="#666">fails ⇒ everything stops,</text><text x="${2 * (cw + 22) + cw / 2}" y="${H - 18}" text-anchor="middle" font-size="12.5" fill="#666">old app untouched</text>`;
  return s + '</svg>';
};

/* 03-mo-phong-dong-bo: 5 tình huống × 5 sóng. */
const stalls = () => {
  const W = 1110, lw = 228, cw = 104, rh = 50, H = 34 + 5 * rh;
  const heads = ['Sync -3', 'Sync -2', 'Sync -1', 'Sync 0', 'PostSync'];
  const ok = (n) => ['ok', `applied ${n}`], st = (n) => ['stop', `applied ${n}`], na = ['na', 'not applied'];
  const rows = [
    ['[A] the repo as is', [ok(2), ok(5), ok(1), ok(5), ok(1)], 'Synced + Healthy, smoke ran', G],
    ['[B] PVC moved to wave -3', [st(3), na, na, na, na], 'PVC redisdata Pending: no Pod uses it yet · 11 not applied', R],
    ['[C] values-kind.yaml forgotten', [ok(2), ok(5), ok(1), st(6), na], 'Ingress Progressing: loadBalancer.ingress empty · api applied, no smoke', R],
    ['[D] migration broken', [ok(2), ok(5), st(1), na, na], 'Job/migrate failed · 6 not applied, api not applied', R],
    ['[E] image tag mistyped', [ok(2), ok(5), ok(1), st(5), na], 'api, web, worker: new Pod cannot pull the image', R],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  heads.forEach((h, j) => { s += `<text x="${lw + j * cw + cw / 2}" y="22" text-anchor="middle" font-size="14.5" font-weight="800" fill="#404040">${h}</text>`; });
  s += `<text x="${lw + 5 * cw + 14}" y="22" font-size="14.5" font-weight="800" fill="#404040">Result</text>`;
  rows.forEach(([t, cells, why, m], i) => {
    const y = 34 + i * rh;
    s += `<text x="0" y="${y + 29}" font-size="15" font-weight="800" fill="#333">${t}</text>`;
    cells.forEach(([k, txt], j) => {
      const x = lw + j * cw + 4, f = k === 'ok' ? `${G}22` : k === 'stop' ? R : '#f1f1f1', c = k === 'ok' ? G : k === 'stop' ? '#fff' : '#999';
      s += `<rect x="${x}" y="${y + 5}" width="${cw - 8}" height="${rh - 10}" rx="7" fill="${f}" stroke="${k === 'na' ? '#ddd' : k === 'ok' ? G : R}" stroke-width="1.5"/>` +
        `<text x="${x + (cw - 8) / 2}" y="${y + 22}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${c}">${k === 'ok' ? 'healthy' : k === 'stop' ? 'STOPS HERE' : ''}</text>` +
        `<text x="${x + (cw - 8) / 2}" y="${y + (k === 'na' ? 30 : 37)}" text-anchor="middle" font-size="12" fill="${c}">${txt}</text>`;
    });
    const words = why.split(' · ');
    words.forEach((w, k) => { s += `<text x="${lw + 5 * cw + 14}" y="${y + (words.length > 1 ? 22 + k * 18 : 30)}" font-size="13" font-weight="${k ? 400 : 700}" fill="${k ? '#555' : m}">${w}</text>`; });
  });
  return s + '</svg>';
};

/* 04-cap-nhat-quay-lui: đồ thị commit thật. */
const gitGraph = () => {
  const W = 1110, H = 242;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('gg1', '#999999')}</defs>`;
  const cm = [['4e87d29', 'labflow 1.0', '14 objects', B], ['f3916a2', 'image 1.1', 'api, web, worker, Job/smoke', O], ['975b082', 'poll every 1000 ms', 'ConfigMap config, api, worker', O],
    ['083e1d0', 'add column note', 'ConfigMap labflow-schema', O], ['c7f7600', 'Revert “add column note”', '', T], ['c67954b', 'Revert “poll every 1000 ms”', '', T], ['9494c98', 'Revert “image 1.1”', '', G]];
  const step = 158, y = 70;
  s += `<line x1="40" y1="${y}" x2="${40 + 6 * step}" y2="${y}" stroke="#bbb" stroke-width="4"/>`;
  cm.forEach(([h, t, ch, m], i) => {
    const x = 40 + i * step;
    s += `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${m}" stroke-width="4.5"/>` +
      `<text x="${x}" y="${y - 24}" text-anchor="middle" font-family="Menlo,monospace" font-size="13.5" font-weight="700" fill="${m}">${h}</text>`;
    const parts = t.length > 18 ? [t.slice(0, t.indexOf(' ', 6)), t.slice(t.indexOf(' ', 6) + 1)] : [t];
    parts.forEach((p, k) => { s += `<text x="${x}" y="${y + 34 + k * 17}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#333">${p}</text>`; });
    if (ch) s += `<text x="${x}" y="${y + 70}" text-anchor="middle" font-size="11.5" fill="#666">${ch}</text>`;
  });
  s += `<rect x="${40 + 3.5 * step}" y="0" width="${3 * step - 64}" height="22" rx="5" fill="none"/>`;
  // bước [1], [2]
  s += `<rect x="0" y="162" width="545" height="76" rx="10" fill="${T}12" stroke="${T}" stroke-width="2"/>` +
    `<text x="14" y="186" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${T}">[1] git revert --no-edit HEAD~2..HEAD</text>` +
    `<text x="14" y="208" font-size="14" fill="#333">only the two newest commits ⇒ image api still <tspan font-weight="800">labflow-mini:1.1</tspan></text>` +
    `<text x="14" y="228" font-size="13" fill="#555">differs from 1.0: Deployment/api, web, worker, Job/smoke</text>`;
  s += `<rect x="565" y="162" width="545" height="76" rx="10" fill="${G}12" stroke="${G}" stroke-width="2"/>` +
    `<text x="579" y="186" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${G}">[2] git revert --no-edit f3916a2</text>` +
    `<text x="579" y="208" font-size="14" fill="#333">exactly the image commit ⇒ image api <tspan font-weight="800">labflow-mini:1.0</tspan></text>` +
    `<text x="579" y="228" font-size="13" fill="#555">differs from 1.0: no object</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Capstone project', bai: '11.3' }, [
  { cover: true, t: 'Delivering with Argo CD', sub: 'Hand the LabFlow chart to Argo CD — and design<br>the sync order, not just point at a chart.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Install, update and roll back all of LabFlow with <b>commits only</b></li>
<li>See why Helm hooks <b>change meaning</b> under Argo CD — and redesign with <b>sync waves</b></li>
<li>Ship a <b>smoke test</b> inside the chart, at PostSync</li>
<li>Know <b>four places</b> where a sync stands still, and what a revert cannot bring back</li>
</ul>
${box('A different hand on the button', 'In 11.2 you carried the branch dossier to the restaurant and directed the setup yourself. Now the dossier stays at <b>head office</b> and a <b>branch manager</b> reads and executes it. That manager needs the order — water and power first, kitchen next, taste test before opening the doors — and <b>you</b> must write it into the dossier.', 'lam')}` },

  { t: 'From helm upgrade to a commit', body: `
${cmp(['Task', 'Lesson 11.2 (Helm by hand)', 'Lesson 11.3 (Argo CD)'], [
    ['Release a version', '<code>helm upgrade … -f values</code>', 'commit to the config repository'],
    ['Run the migration', 'Helm hook', 'Argo CD sync phases and waves'],
    ['Check afterwards', 'you curl it', 'a Job in the <b>PostSync</b> phase'],
    ['Roll back', '<code>helm rollback</code>', '<code>git revert</code>'],
    ['History', '<code>helm history</code>', 'git log + the Application history'],
  ], { fs: 18, kw: 200, hm: ['#404040', B, G] })}
${FL([
    { t: '1 · commit a tag', s: 'you / CI, one line in envs/', mau: B },
    { t: '2 · render, compare', s: 'Argo CD sees OutOfSync', mau: O },
    { t: '3 · Sync phase', s: 'data → migration → app', mau: N },
    { t: '4 · PostSync', s: 'smoke test; fail = failed', mau: G },
    { t: '5 · you decide', s: 'keep it, or revert', mau: P },
  ], { h: 104, fs: 17 })}
${box('', 'Argo CD uses only <code>helm template</code> to produce YAML ⇒ <code>helm list</code> does not see the app and <code>helm rollback</code> is no longer your way back.', 'do2')}` },

  { t: 'The config repository: labflow-deploy', body: `
${repoSvg()}
${two(sh(`  edited templates/redis.yaml    1 place
  edited templates/redis.yaml    2 places
  edited templates/redis.yaml    1 place
  edited templates/db.yaml       2 places
  edited templates/config.yaml   1 place
  edited values.yaml             1 place
  edited values.schema.json      1 place
New or fully replaced (from them/):
  envs/values-kind.yaml  labflow/files/smoke.mjs
  labflow/templates/migrate.yaml  labflow/templates/smoke.yaml`, { title: '00-dung-repo.mjs · real run — Vietnamese output translated', sm: true }),
    box('A separate Git repository', 'labflow-deploy holds the 11.2 chart (modified) and the values files. Argo CD reads <b>only</b> this repository — not the code.', 'lam') +
    box('Not in Git', 'The <b>password</b>: you create namespace + Secret first (4.3).', 'do2'), 'r64')}` },

  { t: 'app-dev.yaml: an Application for a chart', body: two(
    yml(`  source:
    repoURL: https://github.com/YOUR-NAME/labflow-deploy.git
    targetRevision: main
    path: labflow
    helm:
      releaseName: labflow
      valueFiles:
        - ../envs/values-dev.yaml
        - ../envs/values-kind.yaml
      parameters:
        - { name: gitops.enabled, value: "true" }
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    retry: { limit: 2, backoff: { duration: 30s, factor: 2, maxDuration: 2m } }`, { sm: true, hl: [6, 7, 10, 14] }).replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:13.5px">') +
    `<p class="cap" style="margin:0">spec excerpt (maps condensed). project labflow-capstone · destination namespace capstone-dev.</p>`,
    cmp(['New since 7.2', 'Meaning'], [
      ['releaseName', 'release name used for rendering; missing ⇒ the Application name'],
      ['valueFiles', 'paths relative to the chart folder; later files win'],
      ['parameters', 'like <code>--set</code>: switches on the chart’s GitOps mode'],
      ['retry', 'at most 2 retries: 30 s, doubling, capped at 2 min'],
    ], { fs: 16.5, kw: 120, hm: ['#404040', B] }) +
    box('Prod: same chart, no automated block', 'app-prod.yaml uses <code>values-prod.yaml</code> only, namespace capstone-prod. A <b>person reads the diff</b> and presses sync (who may approve: 7.4).', 'lam'), 'r64') },

  { t: 'One main, two environments, one fence', body: two(
    box('Both environments read the same place', 'capstone-dev and capstone-prod share <code>targetRevision: main</code> and the same chart folder. Edit templates/ or schema.sql to try something in dev ⇒ it is also <b>pending for prod</b>: prod shows OutOfSync and a sync ships whatever main holds.', 'do2') +
    box('In practice: pin prod', 'Point prod at a Git <b>tag or SHA</b> (or its own branch), e.g. <code>targetRevision: refs/tags/prod-1.1</code>, and move it only after dev passed. The pointer holds chart <b>and</b> values-prod.yaml. This lesson keeps main for brevity.', 'xanh'),
    yml(`kind: AppProject
metadata:
  name: labflow-capstone
  namespace: argocd
spec:
  sourceRepos:
    - https://github.com/YOUR-NAME/labflow-deploy.git
  destinations:
    - server: https://kubernetes.default.svc
      namespace: capstone-dev
    - server: https://kubernetes.default.svc
      namespace: capstone-prod`, { sm: true, hl: [7, 10, 12] }) + `<p class="cap" style="margin:0">argocd/project.yaml — read exactly one repository, write exactly two namespaces.</p>` +
    box('Trap: forgetting releaseName', 'The release takes the Application’s name (capstone-dev): <code>.Release.Name</code> and the <code>app.kubernetes.io/instance</code> label change. State it, especially when taking over a Helm install.', 'do2')) },

  { t: 'The biggest trap: Helm hooks change meaning', body: `
${hookMap()}
${two(box('No “install” or “upgrade” in Argo CD', 'Every operation is a <b>sync</b>. Its docs map pre-install / pre-upgrade → <b>PreSync</b>, post-install / post-upgrade → <b>PostSync</b>. The 11.2 migration belongs to both phases.', 'lam'),
    box('Trap: “it works with helm, so give it to Argo CD”', 'Before handing a chart over, list every <code>helm.sh/hook</code> and ask: on the <b>very first</b> sync, does what the hook needs already exist?', 'do2'))}` },

  { t: 'Redesign the order with sync waves', body: `
${waves()}
${two(box('How waves work', 'Within a phase, <b>lower numbers first</b> (default 0, negatives allowed). Argo CD applies one wave, <b>waits for it to be healthy</b>, then moves on. The migration now runs <b>inside Sync</b> (hook: Sync), after the data, before the app.', 'lam'),
    `<p class="cap" style="margin:0">Drawn from <b>01-dung-hai-che-do.mjs</b> (real <code>helm lint</code> + <code>helm template</code> with the Application’s releaseName, values, parameters): capstone-dev, gitops.enabled=true. Also printed (${TR}): <code>helm.sh/hook</code> annotations — gitops on = <b>0</b>, off = <b>2</b>; Job smoke when gitops off: false; capstone-prod: 17 objects.</p>`)}` },

  { t: 'migrate.yaml: one switch, two sets of annotations', body: two(
    yml(`kind: Job
metadata:
  name: migrate
  annotations:
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/hook: Sync
    argocd.argoproj.io/sync-wave: "-1"
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
    {{- else }}
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"
    helm.sh/hook-delete-policy: before-hook-creation
    {{- end }}
spec:
  backoffLimit: 4
  activeDeadlineSeconds: 180`, { sm: true, hl: [5, 6, 7, 8, 16] }) + `<p class="cap" style="margin:0">them/labflow/templates/migrate.yaml — Job part. The schema ConfigMap gets <code>sync-wave: "-3"</code> the same way.</p>`,
    icards([
      ['gear', 'gitops.enabled picks one set', 'The chart still installs with plain helm for people without Argo CD. Never mix: once Argo CD hooks exist, Helm hooks are ignored — readers could not guess what runs.', B],
      ['clock', 'activeDeadlineSeconds: 180', 'A Job older than 180 s is marked failed. Without it the <code>until pg_isready</code> loop can wait forever — and the sync hangs with it.', O],
      ['sync', 'BeforeHookCreation', 'Delete the old Job before creating the new one: a Job’s Pod template cannot be edited.', G],
    ], 1), 'r64') },

  { t: 'Keep the Redis disk: Prune=false, Delete=false', body: two(
    yml(`metadata:
  name: redisdata
  labels: {{- include "labflow.labels" . | nindent 4 }}
  annotations:
    helm.sh/resource-policy: keep
    {{- if .Values.gitops.enabled }}
    argocd.argoproj.io/sync-wave: "-2"
    argocd.argoproj.io/sync-options: Prune=false,Delete=false
    {{- end }}`, { sm: true, hl: [7, 8] }).replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:13px">') + `<p class="cap" style="margin:0">repo/labflow/templates/redis.yaml — the PVC after program 00 inserted the waves.</p>` +
    box('Two options, two meanings', '<b>Prune=false</b>: even if a commit removes the PVC from the chart, Argo CD does not delete it. <b>Delete=false</b>: keeps the volume on a <b>cascade</b> delete. Argo CD treats resource-policy: keep as Delete=false; pruning must be stated separately.', 'lam'),
    cmp(['Deleting the app', 'Deployments, Services…', 'PVC redisdata'], [
      ['kubectl delete -f', '<span class="xanh">stay, still running</span>', 'stays'],
      ['argocd app delete', '<span class="do">deleted</span>', 'stays (Delete=false)'],
    ], { fs: 16.5, hm: ['#404040', B, G] }) +
    icards([
      ['file', 'Non-cascade', 'Only the Application “ticket” goes. No resources-finalizer here ⇒ <code>kubectl delete -f app-dev.yaml</code> is this kind.', B],
      ['trash', 'Cascade', 'Also removes what it manages: finalizer present, or <code>argocd app delete capstone-dev</code> (default; <code>--cascade=false</code> keeps).', R],
    ], 1)) },

  { t: 'Four places where a sync stands still', body: `
${stalls()}
<p class="cap" style="margin:0">03-mo-phong-dong-bo.mjs — simulation on the real render (rules: Argo CD sync-waves + health docs), ${TR}. Keeps phase → wave order and health; ignores time, retries, probes.</p>
${box('“Healthy” is per kind', 'Deployment / StatefulSet: all replicas updated · PVC: <b>Bound</b> · Ingress: an address in <code>status.loadBalancer.ingress</code>. The next wave waits for it.', 'lam')}` },

  { t: 'Why each one stalls — and how to avoid it', body: two(
    cmp(['', 'What happens', 'Avoid it'], [
      ['B', 'kind’s StorageClass provisions only when a Pod uses the claim (WaitForFirstConsumer, 5.1): a lonely PVC stays Pending', 'same wave as the Pod using it'],
      ['C', 'nobody writes an address into the Ingress ⇒ Progressing; the app runs, the smoke never gets its turn', 'kind: disable the Ingress; real cluster: controller writes status, or custom health check'],
      ['D', 'migration fails at wave -1: new Deployments not applied', '<span class="xanh">behaviour you want</span> — fix the SQL, new commit'],
      ['E', 'manifests applied, new Pods never start; after progressDeadlineSeconds (600 s) ⇒ Degraded', 'revert; maxUnavailable: 0 keeps old Pods serving'],
    ], { fs: 16, kw: 30, hm: ['#404040', R, G] }),
    yml(`# kind learning cluster only: Ingress off,
# nothing writes an address into its status.
ingress:
  enabled: false`, { sm: true, hl: [4] }) + `<p class="cap" style="margin:0">them/envs/values-kind.yaml</p>` +
    box('Not production advice', 'It only lets the exercise run end to end on kind. Reach the app with <code>kubectl port-forward</code>.', 'do2') +
    box('Practice result', 'Delete the values-kind.yaml line from app-dev.yaml ⇒ block [A] stops at <b>Sync wave 0</b> because of Ingress/labflow.', 'lam'), 'r64') },

  { t: 'The smoke test becomes part of the chart', body: two(
    yml(`metadata:
  name: smoke
  annotations:
    argocd.argoproj.io/hook: PostSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 2
  activeDeadlineSeconds: 120
  template:
    spec:
      containers:
        - name: smoke
          image: {{ include "labflow.image" . }}
          command: ["node", "--input-type=module", "-e"]`, { sm: true, hl: [4, 13, 14] }).replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:13.5px">') +
    `<p class="cap" style="margin:0">templates/smoke.yaml (only when gitops.enabled). args = files/smoke.mjs; <code>SMOKE_URLS</code> = api /healthz, api /readyz, web /readyz. The app’s own image already has Node.</p>`,
    S(`[1] everything running
ok   200 http://127.0.0.1:19900/healthz
ok   200 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 3/3 passed
exit code 0
[2] add a path this version does not have
FAIL 404 http://127.0.0.1:19900/rooms
smoke: 3/4 passed
exit code 1
[3] Redis off
ok   200 http://127.0.0.1:19900/healthz
FAIL 503 http://127.0.0.1:19900/readyz
ok   200 http://127.0.0.1:19901/readyz
smoke: 2/3 passed
exit code 1`, { title: '05-smoke-that.mjs · real run — headings translated ([2] abridged)', sm: true, hl: [8, 13] }) +
    box('Trap: a failed smoke does not roll back', 'PostSync runs when the new version is <b>already up</b>: the sync is only marked failed, users stay on it until you revert. Earlier stop: blue-green / canary (2.3).', 'do2')) },

  { t: 'First delivery to kind', body: `
${sh(`$ kubectl create namespace capstone-dev
$ kubectl -n capstone-dev create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
$ node chay/k8s-11-3-gitops/00-dung-repo.mjs && cp -r chay/k8s-11-3-gitops/repo ../labflow-deploy
$ git -C ../labflow-deploy init -b main && git -C ../labflow-deploy add . && git -C ../labflow-deploy commit -m "labflow 1.0"
$ git -C ../labflow-deploy remote add origin https://github.com/YOUR-NAME/labflow-deploy.git
$ git -C ../labflow-deploy push -u origin main
$ kubectl apply -f chay/k8s-11-3-gitops/argocd/project.yaml
$ kubectl apply -f chay/k8s-11-3-gitops/argocd/app-dev.yaml
$ argocd app wait capstone-dev --sync --health --timeout 600
$ kubectl -n capstone-dev logs job/smoke`, { title: 'reference — kind + Argo CD from 7.2 (image built and kind-loaded first) — not run in the lesson', sm: true })}
${two(box('You should see', 'Context kind-labflow; Pods appear <b>data first</b>, then the migrate Job, then api, web, worker; PVCs Bound; both Jobs complete; the smoke log ends <b>smoke: 3/3 passed</b>.', 'lam'),
    box('Careful', 'A private repo needs <code>argocd repo add</code> — never write tokens into YAML. Do <b>not</b> apply app-prod.yaml to kind: registry.example.com is a placeholder and it needs a TLS Secret.', 'do2'))}` },

  { t: 'Updating: three kinds of change, three paths', body: `
${cmp(['You change', 'Objects that change', 'What happens'], [
    ['image tag in envs/', '3 Deployments, smoke Job', 'new Pods roll out, the check runs again'],
    ['config.pollMs', 'ConfigMap, api, worker', 'checksum/config changes ⇒ Pods replaced'],
    ['files/schema.sql', 'ConfigMap labflow-schema', 'the sync runs the migrate Job again; app Pods unchanged'],
  ], { fs: 18, kw: 190, hm: ['#404040', B, O] })}
${two(cmp(['Commit edits…', 'Then'], [
    ['only smoke.mjs (a hook Job)', 'app stays <b>Synced</b> — hooks are not compared, nothing runs until the next sync'],
    ['schema.sql (a ConfigMap)', 'app <b>OutOfSync</b> ⇒ a sync runs and brings both hooks'],
  ], { fs: 16.5, kw: 220, hm: ['#404040', T] }),
    box('So the SQL must be idempotent', 'The Job reruns on later syncs ⇒ <code>IF NOT EXISTS</code>. Old app serves on new tables ⇒ changes must suit both. Adding a column <b>and</b> changing the tag? Two commits: column first, check, then tag.', 'lam'), 'r64')}
<p class="cap" style="margin:0">Prod: <code>argocd app diff capstone-prod</code> exits 1 when there is a difference (0 none, 2 error) — a CI script must not treat 1 as a crash. Read every line before sync.</p>` },

  { t: 'Rolling back: revert the right commit', body: `
${gitGraph()}
<p class="cap" style="margin:0">04-cap-nhat-quay-lui.mjs — a real Git repository in a temp folder, rendered with helm template after each step; ${TR}. Last line: “schema.sql still ALTER: false, has a DROP: false”.</p>
${two(box('Revert undoes the commits you pick', 'It does not “go back to yesterday”. Step [1] left the image at 1.1; step [2] reverted the deeper commit and the render equals 1.0.', 'xanh'),
    box('But not the table', 'schema.sql lost its ALTER and has no DROP: the Job reruns the old file, and <b>column note is still in the table</b>.', 'do2'))}` },

  { t: 'What revert does not bring back', body: two(
    cmp(['What just changed', 'Does revert save you?'], [
      ['image tag, config, replicas', '<span class="xanh">yes</span>, if the old image is still in the registry'],
      ['added column or table', 'structure stays — usually harmless if the old app ignores it'],
      ['dropped / renamed column', '<span class="do">no</span> — backup or a new migration'],
      ['volumeClaimTemplates size', 'not this way: immutable field, the sync errors'],
      ['messages queued, emails sent', '<span class="do">no</span>'],
    ], { fs: 16.5, kw: 230, hm: ['#404040', B] }),
    cmp(['Moment', 'Git main', 'Running op syncs'], [
      ['push broken A', 'A', 'A'],
      ['push revert B, old op not done', 'B', '<span class="do">still A</span> (retries 1, 2)'],
      ['after terminate-op', 'B', 'a new operation: B'],
    ], { fs: 16, kw: 200, hm: ['#404040', B, R] }) +
    `<div style="flex:none">${flow([{ t: 'revert + push', s: 'Git right first', mau: B }, { t: 'still Running?', s: 'retry wait counts', mau: O }, { t: 'terminate-op', s: 'stop it', mau: R }, { t: 'wait + smoke', s: 'Healthy, log', mau: G }], { w: 655, h: 96, fs: 17 })}</div>` +
    box('Retries keep the broken commit', 'They do not pick up the revert (unless <code>retry.refresh: true</code>, not enabled here). Waiting for a retry to “catch” the fix is wasted time.', 'do2'), 'r46') },

  { t: 'Rehearse a broken tag — and read AGE', body: two(
    sh(`# envs/values-dev.yaml: tag "1.9-typo", then:
$ git -C ../labflow-deploy commit -am "image 1.9-typo"
$ git -C ../labflow-deploy push
$ argocd app get capstone-dev --refresh
$ kubectl -n capstone-dev get job,pods
$ git -C ../labflow-deploy revert --no-edit HEAD
$ git -C ../labflow-deploy push
$ argocd app get capstone-dev --refresh
# only if the old operation is still Running:
$ argocd app terminate-op capstone-dev
$ argocd app wait capstone-dev --sync --health --timeout 600
$ argocd app history capstone-dev`, { title: 'reference — not run in the lesson', sm: true }) +
    box('You should see', 'ErrImagePull / ImagePullBackOff while the old api Pod stays Running; after the revert Synced + Healthy, image 1.1 again. Note whether you needed terminate-op.', 'lam'),
    `<div style="flex:none">${flow([{ t: '1.1 sync', s: 'smoke: 3/3 passed', mau: G }, { t: '1.9-typo sync', s: 'stops at wave 0', mau: R }, { t: 'after revert', s: 'new smoke Job', mau: B }], { w: 536, h: 96, fs: 17 })}</div>` +
    box('A Completed smoke from the last release', '1.9-typo never reaches PostSync, so BeforeHookCreation never fires: the 1.1 smoke Job and its “3/3 passed” log are still there. If the smoke Job is <b>older</b> than the Pod failing to pull, it says nothing about the new version.', 'do2') +
    box('argocd app rollback?', 'Refused while automated sync is on (turn it off first) — and Git still records the broken version. An <b>emergency brake</b>; still revert in Git.', '')) },

  { t: 'A diagnosis tree for one sync', body: `
${layers([
    { t: 'Cannot render', s: 'wrong path, missing values file, schema refusal ⇒ run 01 or helm template locally', i: 'file', mau: P },
    { t: 'Stuck at wave -2', s: 'DB or PVC not healthy ⇒ describe pvc, describe pod db-0; a missing Secret shows here too', i: 'db', mau: B },
    { t: 'Stuck at migrate', s: '<code>kubectl logs job/migrate</code>: SQL error, wrong password, or waiting for the DB', i: 'clock', mau: N },
    { t: 'Stuck at wave 0', s: 'image pull, probes, not enough resources (9.1), or an Ingress without an address', i: 'pod', mau: O },
    { t: 'Smoke failed', s: 'the new version already takes users ⇒ read the Job log, decide on a revert now', i: 'warn', mau: R },
  ])}
${box('Before trusting a Job log, check its AGE', 'When a sync stops early, job/smoke — and sometimes job/migrate — is still the Job from the <b>previous</b> run. Behind it: repo-server renders, application-controller orders waves and judges health, the API server refuses immutable fields.', 'lam')}` },

  { t: 'What if… and the attacker’s view', body: two(
    cmp(['What if…', 'Then'], [
      ['manual set image', 'dev: selfHeal brings it back to Git · prod (manual): only shows OutOfSync'],
      ['db.yaml deleted', 'Argo CD may delete StatefulSet db + Service; pgdata-db-0 is not on the prune list — still back up (5.4)'],
      ['app deleted', 'kubectl delete ⇒ app still runs, apply again; cascade ⇒ volumes remain with the <b>old password</b>: reuse the old Secret'],
    ], { fs: 16.5, kw: 130, hm: ['#404040', B] }),
    box('Attacker: a hook is arbitrary code', 'Whoever can edit templates/ can add a Job that reads labflow-secret and sends it out — Argo CD obediently runs it. An AppProject blocks foreign namespaces and repos, <b>not</b> a malicious Job in an allowed namespace.', 'do2') +
    icards([
      ['user', 'Reviewers on the config branch', 'templates/ gets stricter owners than envs/.', B],
      ['shield', 'Block outbound traffic', 'NetworkPolicy; only images from trusted registries (8.4).', G],
    ], 1) +
    `<p class="nho" style="margin:0">cuongthai.com (Compose, one VPS) does not need Argo CD yet — but borrows the order data → migration → app → check, tags pinned in Git, rollback by commit.</p>`, 'r46') },

  { t: 'At work — and in the interview', body: two(
    icards([
      ['git', 'Config repo ≠ code repo', 'CI runs helm lint + template for every env before merge.', B],
      ['lock', 'Dev auto, prod by hand', 'Whoever presses reads the diff; prod pinned to a tag / SHA (7.4).', R],
      ['heart', 'Alerts + runbook', 'OutOfSync too long, Degraded, failed sync; which commit to revert, when terminate-op is allowed.', O],
    ], 1),
    cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Does <code>helm list</code> show it? → no: Argo CD renders with helm template; roll back by <b>git revert</b>, not helm rollback.'],
      ['1–2 yrs', 'Migration before the app? → a Job in Sync, wave after the DB and before Deployments, a deadline, repeatable SQL. PreSync only if the DB is outside the chart.'],
      ['1–2 yrs', 'Progressing forever? → find the wave, the unhealthy object; READY column, describe pod, rollout status — not pressing Sync again.'],
      ['3+ yrs', 'Broken release with a schema change? → revert the tag; schema stays if expand-first; destroyed data ⇒ restore or forward migration.'],
    ], { fs: 16.5, kw: 90, hm: ['#404040', O] }), 'r46') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Argo CD renders with <b>helm template</b>: an update is a commit, a rollback is a revert</li>
<li>Helm hooks map to phases: post-install,pre-upgrade lands in <b>PreSync + PostSync</b></li>
<li>Safe order: <b>configuration → data → migration → app → smoke</b></li>
<li>Each wave waits for health: a lonely PVC or an Ingress without an address <b>stalls</b> the sync</li>
<li>A failed smoke test does not roll back — a person decides</li>
<li>Revert restores <b>YAML, not data</b></li>
</ul>
${box('Next', '<b>11.4 — Incident drills</b>: break LabFlow on purpose, bring it back, and audit the whole project.', 'lam')}` },
]);
