/**
 * k8s-11-2 — Kubernetes · Chapter 11 · Lesson 11.2 "Packaging as a Helm chart" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s11-capstone-the-booking-app-on-kubernetes.mjs › k8s-11-2-helm-chart.
 * Output THẬT (máy soạn macOS arm64, Node 26.8.1, Helm 3.19.0, không có cụm): 01-dong-goi (dòng helm lint tiếng Anh chép nguyên;
 * danh sách đối tượng ⇒ lưới hình), 08-goi-lot-tep, 02-so-voi-11-1, 03-dev-va-prod, 04-cua-chan (dòng lỗi lược đồ "- at …" tiếng Anh
 * chép nguyên), 06-truoc-khi-nang — chữ tiếng Việt (QUA/CHẶN/CẨN THẬN, tên phép thử) ⇒ dịch, ghi "Vietnamese output translated".
 * MÔ PHỎNG 05-thu-tu-hook và 07-go-cai ⇒ vẽ lại thành hình tiếng Anh, đúng từng dòng.
 * Lệnh trên cụm kind (mục 11) bài ghi "Not run" ⇒ terminal "reference", câu "you should see" lấy đúng bài.
 * Mật khẩu: chỉ giá trị giả của bài; registry.example.com là chỗ giữ chỗ của bài.
 */
import { lamDeck, yml, sql, sh, two, box, ic, icards, cmp, layers, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-11-2', code: 'K8S 11.2', title: 'Packaging as a Helm chart', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', T = '#1f7a8c';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const FL = (items, o) => `<div style="flex:none">${flow(items, o)}</div>`;
const pass = '<span class="xanh">PASS</span>', blk = '<span class="do">BLOCKED</span>', car = '<span style="color:#b36b00;font-weight:700">CAREFUL</span>';

/* 5 bước "mỗi bước chỉ sau khi bước trước qua". */
const stairs = () => {
  const W = 1110, H = 150;
  const it = [['1 · Package as is', 'defaults render 11.1 exactly', B], ['2 · Split dev / prod', 'two small values files', T],
    ['3 · Add gates', 'schema + pre-upgrade check', O], ['4 · Stateful part', 'migration, disks, uninstall', N], ['5 · Ship', 'fresh dev install + adoption', G]];
  const bw = (W - 4 * 14) / 5;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  it.forEach(([t, sub, m], i) => {
    const h = 74 + i * 18, x = i * (bw + 14), y = H - h;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${h - 2}" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.2"/>` +
      `<text x="${x + bw / 2}" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
      `<text x="${x + bw / 2}" y="${y + 52}" text-anchor="middle" font-size="14.5" fill="#444">${sub}</text>`;
  });
  return s + '</svg>';
};

/* Ba tầng values: tầng trên thắng. */
const stack = () => {
  const W = 437, H = 168;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  [['envs/values-dev|prod.yaml', 'differences only — wins', O, 'file'], ['labflow/values.yaml', 'defaults = lesson 11.1', B, 'list'], ['labflow/templates/', 'one set for every environment', G, 'layers']].forEach(([t, sub, m, i], k) => {
    const x = k * 18, y = k * 54, w = W - 36;
    s += `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="#fff" stroke="${m}" stroke-width="2.2"/><rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="${m}14"/>` +
      ic(i, { x: x + 12, y: y + 12, s: 26, m }) +
      `<text x="${x + 48}" y="${y + 22}" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m}">${t}</text>` +
      `<text x="${x + 48}" y="${y + 41}" font-size="13.5" fill="#555">${sub}</text>`;
  });
  return s + '</svg>';
};

/* 01-dong-goi: 14 đối tượng chart sinh ra (2 hook). */
const objGrid = () => {
  const list = ['ConfigMap/labflow-config', 'PersistentVolumeClaim/redisdata', 'Service/api', 'Service/db', 'Service/redis', 'Service/web',
    'Deployment/api', 'Deployment/redis', 'Deployment/web', 'Deployment/worker', 'StatefulSet/db', 'Ingress/labflow', 'ConfigMap/labflow-schema', 'Job/migrate'];
  const W = 655, cols = 2, cw = (W - 12) / cols, rh = 34, H = Math.ceil(list.length / cols) * rh + 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  list.forEach((t, i) => {
    const hook = i >= 12, x = (i % cols) * (cw + 12), y = Math.floor(i / cols) * rh + 2, m = hook ? O : B;
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${rh - 6}" rx="7" fill="${m}${hook ? '22' : '12'}" stroke="${m}" stroke-width="1.8" ${hook ? 'stroke-dasharray="6 4"' : ''}/>` +
      `<text x="${x + 12}" y="${y + 19}" font-family="Menlo,monospace" font-size="14" font-weight="700" fill="${hook ? N : B}">${t}</text>`;
    if (hook) s += `<text x="${x + cw - 10}" y="${y + 19}" text-anchor="end" font-size="13.5" font-weight="800" fill="${N}">hook</text>`;
  });
  return s + '</svg>';
};

/* 08-goi-lot-tep: có / không .helmignore. */
const leak = () => {
  const W = 1110, H = 210;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('lk1')}${MK('lk2', R)}${MK('lk3', G)}</defs>`;
  s += `<rect x="0" y="10" width="330" height="190" rx="12" fill="#fffaf5" stroke="${O}" stroke-width="2.2"/>` + ic('folder', { x: 14, y: 20, s: 26, m: N }) +
    `<text x="48" y="40" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${N}">labflow/  (copy)</text>`;
  [['Chart.yaml  values.yaml', '#333'], ['templates/  files/', '#333'], ['local.env   DB_PASSWORD=gia-de-thu', R], ['labflow.dump   fake data', R]].forEach(([t, m], i) => {
    s += `<text x="24" y="${80 + i * 30}" font-family="Menlo,monospace" font-size="14.5" font-weight="${m === R ? 700 : 400}" fill="${m}">${t}</text>`;
  });
  s += `<text x="420" y="54" font-family="Menlo,monospace" font-size="15" fill="#555">helm package</text><text x="420" y="160" font-family="Menlo,monospace" font-size="15" fill="#555">helm package</text>`;
  s += `<line x1="334" y1="70" x2="636" y2="58" stroke="${G}" stroke-width="2.6" marker-end="url(#lk3)"/><line x1="334" y1="140" x2="636" y2="152" stroke="${R}" stroke-width="2.6" marker-end="url(#lk2)"/>`;
  s += `<rect x="640" y="14" width="470" height="84" rx="12" fill="${G}12" stroke="${G}" stroke-width="2.2"/>` + ic('check', { x: 656, y: 38, s: 32, m: G }) +
    `<text x="702" y="48" font-size="17" font-weight="800" fill="${G}">with .helmignore</text><text x="702" y="76" font-size="15" fill="#333">no .env / .dump file in the package</text>`;
  s += `<rect x="640" y="112" width="470" height="84" rx="12" fill="${R}12" stroke="${R}" stroke-width="2.2"/>` + ic('warn', { x: 656, y: 136, s: 32, m: R }) +
    `<text x="702" y="146" font-size="17" font-weight="800" fill="${R}">without .helmignore — LEAKED</text><text x="702" y="174" font-family="Menlo,monospace" font-size="14" fill="#333">labflow/labflow.dump, labflow/local.env</text>`;
  return s + '</svg>';
};

/* 02-so-voi-11-1: render chart ⇄ kustomize 11.1. */
const compare = () => {
  const W = 1110, H = 252;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('cp1')}</defs>`;
  const src = (x, m, t, a, b) => `<rect x="${x}" y="58" width="250" height="120" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + 125}" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 125}" y="122" text-anchor="middle" font-family="Menlo,monospace" font-size="14.5" fill="#333">${a}</text>` +
    `<text x="${x + 125}" y="148" text-anchor="middle" font-size="14.5" fill="#555">${b}</text>`;
  s += src(0, B, 'Lesson 11.1', 'kubectl kustomize k8s/', '15 objects') + src(860, O, 'The chart', 'helm template (defaults)', '14 objects');
  s += `<line x1="254" y1="118" x2="290" y2="118" stroke="${N}" stroke-width="2.5" marker-end="url(#cp1)"/><line x1="856" y1="118" x2="820" y2="118" stroke="${N}" stroke-width="2.5" marker-end="url(#cp1)"/>`;
  const r = (y, m, big, t, sub) => `<rect x="296" y="${y}" width="520" height="${sub ? 66 : 44}" rx="10" fill="${m}12" stroke="${m}" stroke-width="2"/>` +
    `<text x="314" y="${y + 29}" font-size="${big ? 22 : 16}" font-weight="800" fill="${m}">${t}</text>` +
    (sub ? `<text x="314" y="${y + 53}" font-family="Menlo,monospace" font-size="13.5" fill="#444">${sub}</text>` : '');
  s += r(4, G, 1, '12 objects: spec / data identical', '');
  s += r(56, O, 0, '2 differ — added spec.template.metadata.annotations', 'Deployment/api · Deployment/worker  (checksum, intentional)');
  s += r(130, '#888888', 0, 'Namespace/labflow: the chart does not create it', '(use --create-namespace)');
  s += r(204, B, 0, 'the chart adds: nothing', '');
  return s + '</svg>';
};

/* Thời điểm hook: cài lần đầu / nâng cấp / rollback. */
const hookTime = () => {
  const W = 1110, H = 168;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('ht1')}</defs>`;
  const st = (x, y, w, m, t, sub) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + 21}" text-anchor="middle" font-size="15.5" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" font-size="13" fill="#555">${sub}</text>`;
  const ar = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${N}" stroke-width="2.6" marker-end="url(#ht1)"/>`;
  const lab = (y, t) => `<text x="0" y="${y + 31}" font-size="17" font-weight="800" fill="#404040">${t}</text>`;
  s += lab(4, 'First install') + st(160, 4, 300, B, 'create ordinary objects', 'db, redis, api, web, worker…') + ar(462, 506, 29) +
    st(510, 4, 300, O, 'post-install hooks', 'schema ConfigMap (-5) → Job (0)') + ar(812, 856, 29) + st(860, 4, 250, G, 'tables created', 'Job waited for db');
  s += lab(60, 'Upgrade') + st(160, 60, 300, O, 'pre-upgrade hooks', 'new SQL first, then the Job') + ar(462, 506, 85) +
    st(510, 60, 300, B, 'update ordinary objects', 'new Pods meet new tables') + ar(812, 856, 85) + st(860, 60, 250, R, 'Job fails?', 'app stays on old version');
  s += lab(116, 'Rollback') + st(160, 116, 300, '#888888', 'no migration runs', 'no rollback hook declared') + ar(462, 506, 141) +
    st(510, 116, 600, '#888888', 'tables stay as they are', 'schema changes must work for old AND new code');
  return s + '</svg>';
};

/* 05-thu-tu-hook: ba thiết kế A, B, C. */
const hookSim = () => {
  const W = 1110, H = 236;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('hs1')}</defs>`;
  const st = (x, y, w, m, t) => `<rect x="${x}" y="${y}" width="${w}" height="42" rx="9" fill="${m}14" stroke="${m}" stroke-width="2"/>` +
    `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${m}">${t}</text>`;
  const ar = (x, y) => `<line x1="${x}" y1="${y}" x2="${x + 20}" y2="${y}" stroke="${N}" stroke-width="2.3" marker-end="url(#hs1)"/>`;
  const row = (y, t, sub, steps, res, rm) => {
    let r = `<text x="0" y="${y + 18}" font-size="16" font-weight="800" fill="#404040">${t}</text><text x="0" y="${y + 37}" font-size="12.5" fill="#666">${sub}</text>`;
    let x = 190;
    for (const [w, m, tx] of steps) { r += st(x, y, w, m, tx); x += w; r += ar(x + 2, y + 21); x += 26; }
    r += `<rect x="${x}" y="${y}" width="${W - x}" height="42" rx="9" fill="${rm}" stroke="${rm}"/><text x="${x + (W - x) / 2}" y="${y + 26}" text-anchor="middle" font-size="14.5" font-weight="800" fill="#fff">${res}</text>`;
    return r;
  };
  s += row(4, '[A] install', 'both pre-install,pre-upgrade', [[220, O, 'pre-install: schema CM'], [190, O, 'pre-install: Job']], 'wait-db loops: no Service/db, StatefulSet/db ⇒ --timeout, FAILS', R);
  s += row(64, '[B] upgrade', 'Job hook, schema CM ordinary', [[210, O, 'pre-upgrade: Job']], 'Job runs with the OLD schema (previous install) · then 13 ordinary objects', R);
  s += row(124, '[C] install', 'the chart as written', [[220, B, 'apply 12 ordinary objects'], [200, O, 'post-install: schema CM'], [160, O, 'post-install: Job']], 'Job runs with the NEW schema', G);
  s += row(184, '[C] upgrade', 'the chart as written', [[200, O, 'pre-upgrade: schema CM'], [160, O, 'pre-upgrade: Job']], 'NEW schema · then apply 12 ordinary objects', G);
  return s + '</svg>';
};

/* 07-go-cai: bị xoá (11) / ở lại (5). */
const uninst = () => {
  const W = 1110, H = 268;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<rect x="0" y="0" width="430" height="266" rx="12" fill="${R}0d" stroke="${R}" stroke-width="2"/>` + ic('trash', { x: 14, y: 10, s: 26, m: R }) +
    `<text x="48" y="30" font-size="18" font-weight="800" fill="${R}">deleted (11)</text>`;
  ['ConfigMap/labflow-config', 'Service/api · db · redis · web', 'Deployment/api · redis · web · worker', 'StatefulSet/db', 'Ingress/labflow'].forEach((t, i) => {
    s += `<text x="20" y="${70 + i * 40}" font-family="Menlo,monospace" font-size="15" fill="#333">${t}</text>`;
  });
  s += `<rect x="450" y="0" width="660" height="266" rx="12" fill="${G}0d" stroke="${G}" stroke-width="2"/>` + ic('shield', { x: 464, y: 10, s: 26, m: G }) +
    `<text x="498" y="30" font-size="18" font-weight="800" fill="${G}">stays (5)</text>`;
  [['PersistentVolumeClaim/redisdata', 'resource-policy: keep'], ['ConfigMap/labflow-schema', 'hook object, not managed by the release'],
    ['Job/migrate', 'hook object, not managed by the release'], ['PersistentVolumeClaim/pgdata-db-0', 'created by the StatefulSet, kept by default'],
    ['Secret/labflow-secret', 'created by hand, outside the chart']].forEach(([t, w], i) => {
    s += `<text x="470" y="${66 + i * 42}" font-family="Menlo,monospace" font-size="14.5" font-weight="700" fill="#1f6b40">${t}</text>` +
      `<text x="470" y="${84 + i * 42}" font-size="13.5" fill="#555">${w}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Capstone project', bai: '11.2' }, [
  { cover: true, t: 'Packaging as a Helm chart', sub: 'Package all of LabFlow without changing its behaviour —<br>then expose only what differs between dev and prod.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Turn the <b>15 objects</b> of lesson 11.1 into one chart + two values files</li>
<li><b>Prove</b> by program that the chart did not change the app</li>
<li>Block bad configuration <b>before</b> it reaches the cluster</li>
<li>Run the migration at the <b>right moment</b>, keep your data, adopt a running system</li>
</ul>
${box('From a pile of paper to a branch-opening kit', 'The 11.1 manifests are the file of <b>one</b> restaurant branch, every number written in ink. A chart is the <b>template file</b>: the kitchen layout stays, the number of cooks, the address, the storeroom size are left blank per branch. The hard part is knowing <b>where</b> to cut blanks — and being sure the restaurant still runs the same.', 'lam')}` },

  { t: 'Five steps, each only after the last passes', body: `
${stairs()}
${two(sh(`chay/k8s-11-2-helm-chart/
  labflow/                  chart
    Chart.yaml  values.yaml
    values.schema.json  .helmignore
    files/schema.sql        (copied unchanged from 11.1)
    templates/  _helpers.tpl config.yaml api.yaml
      web.yaml worker.yaml db.yaml redis.yaml
      migrate.yaml ingress.yaml NOTES.txt
  envs/  values-dev.yaml  values-prod.yaml`, { title: 'chart layout', sm: true }),
    sh(`apiVersion: v2
name: labflow
description: LabFlow mini - api, web, worker, PostgreSQL, Redis
type: application
version: 0.1.0
appVersion: "1.0"`, { title: 'labflow/Chart.yaml', sm: true, hl: [5, 6] }).replace('<pre>', '<pre style="font-size:13px">') + `<p class="cap" style="margin:0"><b>version</b> numbers the chart package, <b>appVersion</b> numbers the app. Default values.yaml deliberately matches the numbers of 11.1.</p>`)}` },

  { t: 'Deciding what becomes a value', body: two(
    cmp(['Item', 'Values?', 'Why'], [
      ['replicas, requests/limits', '<span class="xanh">yes</span>', 'load differs'],
      ['image name, tag', '<span class="xanh">yes</span>', 'changes every release; prod pulls from a registry'],
      ['domain, TLS', '<span class="xanh">yes</span>', 'one address per environment'],
      ['password', '<b>Secret name only</b>', 'values live in Git and in release history'],
      ['Service names db, redis, api', '<span class="do">no</span>', 'code and Ingress rules call exactly these'],
      ['selectors', '<span class="do">no</span>', 'cannot be edited after creation'],
      ['image postgres:17', '<span class="do">no</span>', 'a new major version needs a data move'],
      ['probe paths, args', '<span class="do">no</span>', 'the code’s contract, same everywhere'],
    ], { fs: 17, kw: 230, hm: ['#404040', B, O] }),
    icards([
      ['gear', 'Every knob costs', 'Something to test and explain. Open one only when two environments <b>truly</b> differ.', B],
      ['tag', 'Price of fixed names', 'One release per namespace — a second one collides. Fine: dev and prod live in separate namespaces.', O],
      ['layers', 'Shared by many teams?', 'Then add the release name to object names, like the chart of lesson 7.1.', G],
    ], 1), 'r64') },

  { t: 'Inside templates/api.yaml', body: two(
    yml(`spec:
  {{- if not .Values.api.autoscaling.enabled }}
  replicas: {{ .Values.api.replicas }}
  {{- end }}
  template:
    metadata:
      labels: { app: api }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/config.yaml") . | sha256sum }}
    spec:
      containers:
        - name: api
          image: {{ include "labflow.image" . }}
          resources: {{- toYaml .Values.api.resources | nindent 12 }}`, { sm: true, hl: [2, 3, 4, 9, 14] }).replace('<pre class="vs sm">', '<pre class="vs sm" style="font-size:13px">') +
    `<p class="cap" style="margin:0">Deployment excerpt. The file also holds Service api and, only when enabled, an <b>HPA</b> (6.3) and a <b>PDB</b> (6.4). <code>toYaml … | nindent 12</code> pours the whole block at the right indentation.</p>`,
    icards([
      ['sync', 'HPA on ⇒ no replicas', 'Else every upgrade pulls the Pod count back to Git’s number, fighting the HPA.', R],
      ['bolt', 'checksum/config', 'Config changes ⇒ hash changes ⇒ Pods roll (fixed ConfigMap name).', O],
      ['tag', 'Labels', 'Helm labels in metadata only; selectors stay <code>app: api</code>.', B],
    ], 1), 'r73') },

  { t: 'Package and check: lint, render, .tgz', body: two(
    sh(`==> Linting chay/k8s-11-2-helm-chart/labflow
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed`, { title: '01-dong-goi.mjs · helm lint (real)', sm: true }) +
    objGrid() + `<p class="cap" style="margin:0">Objects rendered with default values: <b>14</b>, two marked hook — real run, ${TR}.</p>`,
    sh(`labflow/.helmignore
labflow/Chart.yaml
labflow/files/schema.sql
labflow/templates/NOTES.txt
labflow/templates/_helpers.tpl
labflow/templates/api.yaml
labflow/templates/config.yaml
  … db, ingress, migrate,
    redis, web, worker .yaml
labflow/values.schema.json
labflow/values.yaml`, { title: 'inside labflow-0.1.0.tgz (real, 7 lines grouped)', sm: true }) +
    box('', 'The .tgz is a <b>versioned archive</b>: push it to a chart repository so others install exactly that version. “icon is recommended” is a hint, not an error.', 'lam'), 'r64') },

  { t: '.helmignore: what leaks into the package', body: `
${leak()}
<p class="cap" style="margin:0">08-goi-lot-tep.mjs — real run on a copy of the chart, ${TR}. .helmignore lists <code>.git/ *.tgz *.env *.dump</code>.</p>
${two(box('Attacker’s view', 'A forgotten <b>.env</b> or database <b>dump</b> in the chart folder travels with the package to the repository — whoever downloads the chart can read it.', 'do2'),
    box('Defence', 'Keep secrets out of the chart folder, keep .helmignore, <b>list the package contents</b> before publishing. Already pushed? Treat the secret as leaked and change it.', 'xanh'))}` },

  { t: 'Prove the chart did not change behaviour', body: `
${compare()}
<p class="cap" style="margin:0">02-so-voi-11-1.mjs — real run, ${TR}. Compares only <b>spec / data</b>; ConfigMap hash suffixes and migrate-v1 are normalised first.</p>
${two(box('Why it matters', 'Rewriting 15 objects as templates makes it easy to drop a line — <b>do not check by eye</b>. Selectors and volumeClaimTemplates are unchanged: the condition for adopting the running system later.', 'xanh'),
    box('Limits', 'Labels and annotations in metadata are ignored. The schema ConfigMap and the Job are <b>hooks</b> in the chart, so they run differently even though their contents match. The checksum replaces api and worker Pods once.', 'lam'))}` },

  { t: 'Two values files: dev and prod', body: two(
    stack() + yml(`environment: dev
config:
  pollMs: "500"
api:
  replicas: 1
web:
  replicas: 1
ingress:
  host: dev.labflow.test`, { sm: true }) + `<p class="cap" style="margin:0">envs/values-dev.yaml — differences only.</p>`,
    yml(`environment: prod
image:
  repository: registry.example.com/labflow/labflow-mini
  tag: "1.0.0"
api:
  replicas: 3
  resources:
    requests: { cpu: 250m, memory: 256Mi }
    limits: { cpu: "1", memory: 512Mi }
  autoscaling: { enabled: true }
  pdb: { enabled: true }
db:
  storage: 10Gi
ingress: { host: labflow.example.com, tlsSecret: labflow-tls }`, { sm: true, hl: [6, 10, 11] }) +
    `<p class="cap" style="margin:0">envs/values-prod.yaml (maps condensed; db resources omitted). registry.example.com is a placeholder.</p>` +
    box('HPA on in prod', '<code>api.replicas: 3</code> becomes <b>minReplicas</b>. Without <b>metrics-server</b> (6.3) the HPA is created but never scales.', 'lam'), 'r46') },

  { t: 'One chart, two renders', body: two(
    cmp(['Rendered', 'dev', 'prod'], [
      ['objects', '14', '<b>16</b>'],
      ['api replicas (Deployment)', '1', '(kept by the HPA)'],
      ['HPA min..max', 'none', '3..6'],
      ['PodDisruptionBudget', 'none', 'yes'],
      ['web replicas', '1', '2'],
      ['image', 'labflow-mini:1.0', 'registry.example.com/…/labflow-mini:1.0.0'],
      ['POLL_MS', '500', '(app uses 2000)'],
      ['db disk', '1Gi', '10Gi'],
      ['host · TLS', 'dev.labflow.test · none', 'labflow.example.com · labflow-tls'],
      ['Secret objects in the render', '<b>0</b>', '<b>0</b>'],
    ], { fs: 16, kw: 230, hm: ['#404040', T, B] }) + `<p class="cap" style="margin:0">03-dev-va-prod.mjs — real run, ${TR}.</p>`,
    box('Read it', 'Prod has exactly <b>two</b> more objects (HPA, PDB). Both renders hold <b>0 Secrets</b>: labflow-secret is created separately per namespace, with a different password per environment.', 'xanh') +
    box('Trap: if eq .Values.environment "prod"', 'Sprinkled across templates, prod runs branches dev never ran, and a staging environment means editing templates. Name switches after <b>features</b> (<code>autoscaling.enabled</code>, <code>pdb.enabled</code>); let the values file choose.', 'do2'), 'r64') },

  { t: 'A gate: a values schema with prod rules', body: two(
    sql(`"environment": { "enum": ["dev", "prod"] },
"image": { "properties": {
  "tag": { "type": "string", "not": { "const": "latest" } } } },
"if": {
  "properties": { "environment": { "const": "prod" } }
},
"then": {
  "properties": {
    "image": { "required": ["tag"],
               "properties": { "tag": { "minLength": 1 } } },
    "api": { "properties": { "replicas": { "minimum": 2 } } },
    "ingress": {
      "properties": { "tlsSecret": { "minLength": 1 } } }
  }
}`, { lang: 'json', sm: true, hl: [4, 5, 7] }) + `<p class="cap" style="margin:0">values.schema.json (excerpt, reflowed; <code>additionalProperties: false</code> everywhere). Checked on lint, template, install, upgrade.</p>`,
    cmp(['04-cua-chan · test', 'Result'], [
      ['prod correct', pass],
      ['prod drops TLS', blk],
      ['prod only 1 api replica', blk],
      ['prod forgets the tag', blk],
      ['dev uses tag latest', blk],
      ['dev mistypes a key', blk],
      ['dev 1 replica, no TLS', pass],
      ['prod file, says “dev”', '<span class="do">PASS!</span>'],
    ], { fs: 16, kw: 200, hm: ['#404040', G] }) + `<p class="cap" style="margin:0">Real run, ${TR} (QUA = pass, CHẶN = blocked).</p>`, 'r64') },

  { t: 'What the schema says — and cannot see', body: two(
    sh(`- at '/ingress/tlsSecret': minLength: got 0, want 1
- at '/api/replicas': minimum: got 1, want 2
- at '/image/tag': minLength: got 0, want 1
- at '/image/tag': 'not' failed
- at '/api': additional properties 'replica' not allowed`, { title: '04-cua-chan.mjs · Helm’s real error lines', sm: true }) +
    box('Hole 1: it believes the file', 'Take the prod file, set <code>environment=dev</code>, drop TLS — it <b>passes</b>. CI must check that the prod file really says prod:', 'do2') +
    sh(`grep -qx "environment: prod" \\
  chay/k8s-11-2-helm-chart/envs/values-prod.yaml`, { title: 'CI line from the lesson', sm: true }),
    box('Hole 2: no field-to-field rules', '<code>--set api.autoscaling.maxReplicas=1</code> on prod still passes and renders min 3, max 1 — an HPA the cluster rejects.', 'do2') +
    yml(`{{- if and .Values.api.autoscaling.enabled
      (lt (int .Values.api.autoscaling.maxReplicas)
          (int .Values.api.replicas)) }}
{{ fail "maxReplicas < replicas" }}{{ end }}`, { sm: true }) + `<p class="cap" style="margin:0">One template line with <b>fail</b> (wrapped here) — the printed chart does not have it yet.</p>` +
    box('Tip', '<code>--set</code> guesses types (1000 → number, schema wants string). Use <b>--set-string</b>.', 'lam')) },

  { t: 'Check before upgrading: not-smooth changes', body: two(
    cmp(['06-truoc-khi-nang · change', 'Checker says'], [
      ['grow db disk 1Gi → 5Gi', `${blk} StatefulSet/db: volumeClaimTemplates changed`],
      ['enable autoscaling', `${car} Deployment/api: replicas field removed (now 2)`],
      ['disable ingress', `${car} Ingress/labflow: will be deleted`],
      ['change image', 'nothing found by the written rules'],
      ['wrong file: prod running, render dev', `${blk} StatefulSet/db: volumeClaimTemplates changed<br>${car} PodDisruptionBudget/api: will be deleted<br>${car} HorizontalPodAutoscaler/api: will be deleted`],
    ], { fs: 16, kw: 250, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Real run, ${TR}. BLOCKED = the cluster rejects that object; CAREFUL = accepted, but it can hurt. Hand-written rules; it does not ask the cluster.</p>`,
    icards([
      ['db', 'Bigger db disk', 'StatefulSet spec is mostly immutable. Edit PVC pgdata-db-0 instead — if the StorageClass allows expansion — with a runbook and a backup.', R],
      ['chart', 'Enabling the HPA live', 'Removing replicas can drop the Pod count to 1 for a while — read the HPA migration section first.', O],
      ['warn', 'Wrong values file', 'StatefulSet rejected, yet the Ingress moves to dev.labflow.test without TLS and Deployments take dev config.', B],
    ], 1), 'r64') },

  { t: 'An error does NOT mean nothing changed', body: `
${FL([
    { t: '1 · pre-upgrade hook', s: 'migration ran; DB may have changed', mau: O },
    { t: '2 · apply object by object', s: 'StatefulSet rejected, others changed', mau: B },
    { t: '3 · record', s: 'release “failed”: half old, half new', mau: R },
  ], { h: 110, fs: 19 })}
${two(box('helm upgrade is not atomic', 'The cluster judges <b>one object at a time</b>: it rejects the StatefulSet alone, the others may still be applied. So stop it <b>before</b> upgrade: CI checks the right values file, you read the checker’s result.', 'do2') +
    box('Or from the start', 'Upgrade with <b>--atomic</b> (Helm 4: <code>--rollback-on-failure</code>) so Helm rolls back by itself on failure.', 'lam'),
    sh(`$ helm history labflow -n labflow
$ helm rollback labflow <REVISION> -n labflow --wait`, { title: 'reference — not run (no cluster)', sm: true }) +
    box('Already ran?', 'Look at history, roll back to the last good revision, check the objects again. Neither path undoes what the migration did to the <b>database</b> — and the wrong config may already have served users.', 'xanh'))}` },

  { t: 'Migration: a hook in the right place', body: two(
    yml(`kind: ConfigMap
metadata:
  name: labflow-schema
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "-5"
    helm.sh/hook-delete-policy: before-hook-creation
---
kind: Job
metadata:
  name: migrate
  annotations:
    helm.sh/hook: post-install,pre-upgrade
    helm.sh/hook-weight: "0"`, { sm: true, hl: [5, 6, 13, 14] }) + `<p class="cap" style="margin:0">templates/migrate.yaml — annotations (Job spec as in 11.1; also before-hook-creation).</p>`,
    box('Trap 1: pre-install with the DB inside the chart', 'pre-install runs before <b>any</b> ordinary object exists. The Job waits for db; db waits for the Job to finish before being created ⇒ <b>deadlock</b> until --timeout (5 min). Lesson 7.1 could use it — its DB was outside.', 'do2') +
    box('Trap 2: the SQL must be a hook too', 'pre-upgrade runs before ordinary objects update. An ordinary schema ConfigMap would feed the Job the <b>old</b> SQL ⇒ make it a hook with weight <b>-5</b> (smaller runs first).', 'do2')) },

  { t: 'Hook order, simulated: A, B and C', body: `
${hookSim()}
<p class="cap" style="margin:0">05-thu-tu-hook.mjs — simulation on the chart’s real render, rules from helm.sh hook docs, ${TR}. Ignores time, image pulls, real Pods.</p>
${hookTime()}` },

  { t: 'Consequences of the hook timing', to: true, body: `
<ul>
<li>First install: the API may be <b>Ready before the tables exist</b> — /readyz only tests the connection</li>
<li>Do not make /readyz require the table <b>and</b> install with <code>--wait</code>: Helm waits for Ready Pods before post-install, Pods wait for the table — <b>another deadlock</b></li>
<li>During an upgrade <b>old Pods run against new tables</b>: schema changes must suit both versions</li>
<li>Argo CD (11.3) handles hooks its own way — do not assume it behaves like the helm command</li>
</ul>
${box('Practice result (real run on a copy)', 'Weight "-5" → "5": install ⇒ <b>Job Pod stuck, no schema ConfigMap yet</b>; upgrade ⇒ <b>Job runs with the OLD schema</b>.', 'lam')}` },

  { t: 'Uninstall: what goes, what stays', body: `
${uninst()}
<p class="cap" style="margin:0">07-go-cai.mjs — simulation, ${TR}. Without <code>resource-policy: keep</code> redisdata moves to the deleted list (12 / 4).</p>
${two(box('keep has a price', 'redisdata becomes <b>orphaned</b>: Helm no longer manages it — check it on reinstall, delete it yourself. Deleting the <b>namespace</b> removes everything, PVCs included: keep will not save you.', 'lam'),
    box('Trap: uninstall, new password, reinstall', 'pgdata-db-0 still holds old data; postgres reads POSTGRES_PASSWORD only on an <b>empty</b> data dir ⇒ DB keeps the old password. /readyz stays green; migrate fails on auth. Keep the old Secret.', 'do2'))}` },

  { t: 'Onto your kind cluster: install, upgrade, rollback', body: `
${sh(`$ kubectl create namespace labflow-dev
$ kubectl -n labflow-dev create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
$ helm install labflow $C -n labflow-dev -f $E/values-dev.yaml --wait --timeout 5m
$ kubectl -n labflow-dev logs job/migrate
$ helm upgrade labflow $C -n labflow-dev -f $E/values-dev.yaml --set-string config.pollMs=1000 --wait
$ helm history labflow -n labflow-dev
$ helm rollback labflow 1 -n labflow-dev --wait
$ kubectl -n labflow-dev get configmap labflow-config -o yaml`, { title: 'reference — kind (C=…/labflow, E=…/envs; image built + kind load as in 11.1) — not run in the lesson', sm: true })}
${two(box('You should see — install', 'NOTES.txt printed; release <b>deployed, revision 1</b>; PVCs Bound; migrate Pod <b>Completed</b> with CREATE TABLE; others Running + READY. Booking via port-forward returns <b>201</b>.', 'lam'),
    box('You should see — upgrade + rollback', 'Job recreated (old one deleted first), api + worker Pods replaced (checksum); no failure thanks to IF NOT EXISTS. After rollback: <b>3 revisions</b>, POLL_MS back to 500, <b>no extra migration</b>.', 'lam'))}` },

  { t: 'Adopt the 11.1 system: --take-ownership', body: `
${FL([
    { t: '1 · Compare + back up', s: 'run 02, dump the database', mau: B },
    { t: '2 · Rehearse', s: '--dry-run=server, read it', mau: O },
    { t: '3 · Take ownership', s: 'helm install --take-ownership', mau: G },
    { t: '4 · Remove leftovers', s: 'migrate-v1, hashed ConfigMaps', mau: N },
  ], { h: 104, fs: 18 })}
${two(sh(`$ node chay/k8s-11-2-helm-chart/02-so-voi-11-1.mjs
$ helm install labflow $C -n labflow --dry-run=server --take-ownership
$ helm install labflow $C -n labflow --take-ownership --wait --timeout 5m
$ helm get manifest labflow -n labflow
$ kubectl -n labflow get configmap,job
$ kubectl -n labflow delete job migrate-v1`, { title: 'reference — not run in the lesson', sm: true }) +
    box('You should see', 'Release created; db-0 keeps its old PVC; api + worker replaced once; the two hashed ConfigMaps remain — delete them by the names you see. Done: same <b>booking row count</b> before and after.', 'lam'),
    box('Never “tidy up” with kubectl delete -k', 'Same object names, and the 11.1 folder also declares the <b>Namespace</b>: it would delete the running system and its data disks. Delete spare objects one by one, by name. The chart is now the only source.', 'do2') +
    `<p class="nho" style="margin:0">By default Helm refuses objects that belong to no release. Helm 4 + a server-side apply field conflict: stop and read — not tried in the lesson.</p>`, 'r64')}` },

  { t: 'What if… and cuongthai.com', body: two(
    cmp(['What if…', 'Then'], [
      ['Job fails', 'upgrade fails before Deployments change; read <code>logs job/migrate</code>, fix, upgrade again — half-run SQL may have changed part of the schema'],
      ['image dies', '<b>--atomic</b> rolls back when Pods are not Ready in time; changed tables are not reverted'],
      ['shared cluster', 'namespaces are not enough: RBAC (8.1) + NetworkPolicy (8.2) — this chart has neither'],
    ], { fs: 17.5, kw: 120, hm: ['#404040', B] }),
    icards([
      ['git', '23/09/2026 · pin the release', 'The deploy script pushed HEAD at push time, not the deployed commit: 26 undeployed commits reached GitHub.', B],
      ['key', '10/10/2026 · secrets per environment', 'Tests run with real R2 keys left junk in the production bucket.', O],
      ['warn', '18/08/2026 · a gate before running', 'Wrong Dockerfile ⇒ API 502 ~7 min. A schema would not catch it (the tag is valid): run the image and <b>smoke-test</b>.', R],
    ], 1) + `<p class="nho" style="margin:0">cuongthai.com runs Compose on one VPS — no place for Helm yet, but these three ideas apply today.</p>`, 'r46') },

  { t: 'At work — and in the interview', body: two(
    icards([
      ['git', 'Chart + values in Git', 'Reviewed PRs; CI runs <code>helm lint --strict</code> + <code>helm template</code> per env and attaches the render.', B],
      ['tag', 'Version every change', 'A published chart number is never overwritten.', O],
      ['lock', 'No upgrade from a laptop', 'CI or GitOps deploys prod; secrets come from a dedicated tool (4.3).', R],
    ], 1),
    cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Dev ≠ prod: two charts? → <b>one</b> chart, a values file of differences per env; copies drift.'],
      ['1–2 yrs', 'Where does migration go? → hook Job before the app upgrade; first install depends on DB inside / outside. pre-install can hang.'],
      ['1–2 yrs', 'kubectl apply → Helm? → chart renders the same, compare by program, back up, <b>take ownership</b> — never wipe the namespace.'],
      ['3+ yrs', 'Chart full of ifs? → drop unused knobs, feature switches, render every values file in CI, diff renders.'],
    ], { fs: 18.5, kw: 90, hm: ['#404040', O] }), 'r46') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Package <b>as is</b> first, compare renders by program, only then split environments</li>
<li>One set of templates, two small values files; secrets referenced <b>by name</b> only</li>
<li>The schema blocks prod without TLS or tag — but <b>believes what the file declares</b></li>
<li>DB in the chart ⇒ migrate on <b>post-install,pre-upgrade</b>, ship the SQL as a hook too</li>
<li>Uninstall ≠ wipe; deleting the namespace wipes everything</li>
<li>Move a running system to Helm by <b>taking ownership</b>, not delete and rebuild</li>
</ul>
${box('Next', '<b>11.3 — GitOps with Argo CD</b>: a commit, not <code>helm upgrade</code>, delivers LabFlow — and hooks change meaning.', 'lam')}` },
]);
