/**
 * k8s-11-1 — Kubernetes · Chapter 11 · Lesson 11.1 "From Compose to manifests" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s11-capstone-the-booking-app-on-kubernetes.mjs › k8s-11-1-chuyen-doi.
 * Output THẬT (chạy Node trên máy soạn, không có cụm) nhưng in TIẾNG VIỆT: 01-kiem-ke (vẽ lại thành ma trận service × khoá),
 * 02-dich-may-moc + 03-soat naive/ (20 chỗ ⇒ biểu đồ cột theo luật), 05-chay-app (giữ nguyên dòng log tiếng Anh, dịch tiêu đề),
 * 06-dung-manifest + 03-soat k8s/ (Secret dry-run chép nguyên; danh sách 15 đối tượng giữ nguyên tên) ⇒ slide ghi "Vietnamese … translated".
 * MÔ PHỎNG 04-bien-va-don-vi và 07-thu-tu-khoi-dong ⇒ vẽ lại bảng/dòng thời gian tiếng Anh, đúng từng con số.
 * Lệnh trên cụm kind / Kompose bài ghi "Not run" ⇒ terminal "reference", câu "you should see" lấy đúng bài.
 * Mật khẩu: chỉ giá trị GIẢ của bài (chi-de-hoc, S3cret-demo). Chuỗi "${DB_PASSWORD}" là cú pháp Compose THẬT trong bài —
 * in ra HTML dưới dạng &#36;{ (hàm Y/S bên dưới) để không lẫn với lỗi thay chuỗi.
 */
import { lamDeck, yml, sh, two, box, ic, icards, cmp, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-11-1', code: 'K8S 11.1', title: 'From Compose to manifests', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', T = '#1f7a8c';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const D = '&#36;{DB_PASSWORD}';
// khối mã có cú pháp Compose ${…}: đổi "${" thành thực thể HTML sau khi tô màu
const Y = (s, o) => yml(s, o).replace(/\$\{/g, '&#36;{');
const S = (s, o) => sh(s, o).replace(/\$\{/g, '&#36;{');

/* 7 service Compose → đối tượng Kubernetes (bảng mục 1 của bài). */
const KIND = { Ingress: P, Deployment: B, Service: O, ConfigMap: G, Secret: R, Job: N, StatefulSet: T, PVC: G, 'Service (headless)': O, 'Deployment · Recreate': B };
const mapSvg = () => {
  const W = 1110, rh = 40, gp = 5, H = 7 * (rh + gp);
  const rows = [
    ['proxy (nginx)', 'front door, path routing', ['Ingress'], 'rules + a controller; no Deployment of its own'],
    ['web', 'web pages, holds no data', ['Deployment', 'Service'], ''],
    ['api', 'booking API', ['Deployment', 'Service', 'ConfigMap', 'Secret'], ''],
    ['worker', 'sends notifications from a queue', ['Deployment'], 'no Service: nobody calls it'],
    ['migrate', 'changes the tables, then exits', ['Job'], 'runs to completion'],
    ['db', 'PostgreSQL', ['StatefulSet', 'Service (headless)'], 'own name + own disk, no virtual IP'],
    ['redis', 'queue persisted to disk', ['Deployment · Recreate', 'PVC', 'Service'], ''],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('m11')}</defs>`;
  rows.forEach(([n, job, objs, note], i) => {
    const y = i * (rh + gp) + 2;
    s += `<rect x="0" y="${y}" width="400" height="${rh}" rx="9" fill="#fff7ef" stroke="${O}" stroke-width="1.8"/>` +
      `<text x="14" y="${y + 26}" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${N}">${n}</text>` +
      `<text x="150" y="${y + 26}" font-size="15" fill="#555">${job}</text>`;
    s += `<line x1="406" y1="${y + rh / 2}" x2="448" y2="${y + rh / 2}" stroke="${N}" stroke-width="2.6" marker-end="url(#m11)"/>`;
    let x = 458;
    for (const o of objs) {
      const m = KIND[o], w = Math.round(o.length * 8.9 + 26);
      s += `<rect x="${x}" y="${y + 3}" width="${w}" height="${rh - 6}" rx="17" fill="${m}18" stroke="${m}" stroke-width="2"/>` +
        `<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${o}</text>`;
      x += w + 8;
    }
    if (note) s += `<text x="${x + 6}" y="${y + 26}" font-size="15" font-style="italic" fill="#777">${note}</text>`;
  });
  return s + '</svg>';
};

/* Thứ tự 5 bước "từ móng lên" (mục 1). */
const stairs = (W = 1110, H = 150) => {
  const it = [['1 · Configuration', 'Namespace, Secret, ConfigMap', B], ['2 · Data', 'db + redis: Ready, PVC Bound', T],
    ['3 · migrate Job', 'must exit with code 0', N], ['4 · App', 'api, worker, web (stateless)', O], ['5 · Ingress', 'open the door last', P]];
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

/* Ma trận 01-kiem-ke: service × khoá; đỏ = không có ô tương ứng. */
const matrix = () => {
  const keys = ['image', 'build', 'command', 'entrypoint', 'environment', 'ports', 'volumes', 'healthcheck', 'depends_on', 'deploy', 'restart'];
  const has = {
    proxy: ['image', 'ports', 'volumes', 'depends_on', 'restart'], web: ['image', 'build', 'command', 'restart'],
    api: ['image', 'command', 'environment', 'healthcheck', 'depends_on', 'deploy', 'restart'],
    worker: ['image', 'command', 'environment', 'depends_on', 'restart'],
    migrate: ['image', 'entrypoint', 'command', 'environment', 'volumes', 'depends_on', 'restart'],
    db: ['image', 'environment', 'volumes', 'healthcheck', 'restart'], redis: ['image', 'command', 'volumes', 'restart'],
  };
  const W = 1110, lw = 100, cw = (W - lw) / keys.length, rh = 30, H = 34 + 7 * rh;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  keys.forEach((k, j) => {
    const bad = k === 'build' || k === 'depends_on';
    s += `<text x="${lw + j * cw + cw / 2}" y="22" text-anchor="middle" font-family="Menlo,monospace" font-size="13.5" font-weight="700" fill="${bad ? R : '#404040'}">${k}</text>`;
  });
  Object.entries(has).forEach(([sv, ks], i) => {
    const y = 34 + i * rh;
    s += `<text x="0" y="${y + 20}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${N}">${sv}</text>`;
    keys.forEach((k, j) => {
      const x = lw + j * cw + 4, on = ks.includes(k), bad = on && (k === 'build' || k === 'depends_on');
      const f = !on ? '#f3f3f3' : bad ? '#fde2e0' : `${B}22`, st = !on ? '#e2e2e2' : bad ? R : B;
      s += `<rect x="${x}" y="${y + 3}" width="${cw - 8}" height="${rh - 6}" rx="6" fill="${f}" stroke="${st}" stroke-width="${on ? 1.8 : 1}"/>`;
      if (on) s += `<text x="${x + (cw - 8) / 2}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="800" fill="${st}">${bad ? '✗' : '✓'}</text>`;
    });
  });
  return s + '</svg>';
};

/* 03-soat naive/: 20 chỗ, gom theo luật. */
const findings = () => {
  const rows = [['DNS', 4, 'web, api, db, redis', 'called by name, no Service'], ['COMMAND', 4, 'api, redis, web, worker', 'Compose command must be args'],
    ['VARIABLE', 3, 'api, db, migrate', 'K8s does not expand &#36;{…}'], ['HEALTH', 2, 'api, db', 'healthcheck lost, no probe'],
    ['SECRET', 2, 'db, migrate', 'password written in manifest'], ['DISK', 2, 'db, redis', 'rolling update: 2 Pods, 1 PVC'],
    ['UNIT', 1, 'api', '"256m" = millibytes'], ['PGDATA', 1, 'db', 'initdb into the volume root'], ['KIND', 1, 'migrate', 'one-off must be a Job']];
  const W = 655, rh = 41, H = rows.length * rh + 4, x0 = 118, u = 42;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  rows.forEach(([k, n, who, why], i) => {
    const y = i * rh + 2, m = n >= 3 ? R : n === 2 ? O : B;
    s += `<text x="0" y="${y + 26}" font-size="16" font-weight="800" fill="#404040">${k}</text>`;
    s += `<rect x="${x0}" y="${y + 6}" width="${n * u}" height="${rh - 12}" rx="5" fill="${m}"/>` +
      `<text x="${x0 + n * u - 10}" y="${y + 26}" text-anchor="end" font-size="16" font-weight="800" fill="#fff">${n}</text>`;
    s += `<text x="${x0 + 4 * u + 12}" y="${y + 18}" font-size="15" font-weight="700" fill="#333">${who}</text>` +
      `<text x="${x0 + 4 * u + 12}" y="${y + 36}" font-size="14" fill="#666">${why}</text>`;
  });
  return s + '</svg>';
};

/* Dockerfile ENTRYPOINT/CMD ↔ Compose entrypoint/command ↔ Kubernetes command/args. */
const cmdArgs = () => {
  const W = 1110, H = 224;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + w / 2}" y="${y + 28}" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 51}" text-anchor="middle" font-size="14.5" fill="#555">${s2}</text>`;
  const ar = (x1, y, x2) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${N}" stroke-width="2.6" marker-end="url(#ca1)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('ca1')}</defs>`;
  [['Dockerfile', 40], ['Compose', 420], ['Kubernetes', 800]].forEach(([t, x]) => { s += `<text x="${x + 135}" y="20" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">${t}</text>`; });
  s += bx(40, 34, 270, 66, B, 'ENTRYPOINT', 'the program that runs') + bx(420, 34, 270, 66, B, 'entrypoint:', 'replaces ENTRYPOINT') + bx(800, 34, 270, 66, B, 'command:', 'replaces ENTRYPOINT');
  s += bx(40, 122, 270, 66, G, 'CMD', 'default arguments') + bx(420, 122, 270, 66, G, 'command:', 'replaces CMD') + bx(800, 122, 270, 66, G, 'args:', 'replaces CMD');
  s += ar(312, 67, 416) + ar(692, 67, 796) + ar(312, 155, 416) + ar(692, 155, 796);
  s += `<path d="M690,150 C745,120 745,100 796,78" fill="none" stroke="${R}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#ca2)"/><defs>${MK('ca2', R)}</defs>`;
  s += `<text x="745" y="214" text-anchor="middle" font-size="15" font-weight="700" fill="${R}">same word “command”, different slot — the naive copy follows the dashed arrow</text>`;
  return s + '</svg>';
};

/* RollingUpdate vs Recreate với một PVC ReadWriteOnce. */
const recreate = () => {
  const W = 536, H = 214;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  const lane = (y, t, m) => `<text x="0" y="${y - 8}" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
  const bar = (x, y, w, m, t) => `<rect x="${x}" y="${y}" width="${w}" height="30" rx="7" fill="${m}22" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="${m}">${t}</text>`;
  s += lane(22, 'RollingUpdate (default)', R) + bar(0, 26, 300, B, 'old redis Pod') + bar(210, 62, 320, G, 'new redis Pod');
  s += `<rect x="210" y="22" width="90" height="74" rx="6" fill="${R}22" stroke="${R}" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += `<text x="150" y="114" font-size="13.5" font-weight="700" fill="${R}">overlap: two writers on /data</text>`;
  s += lane(146, 'Recreate', G) + bar(0, 152, 220, B, 'old redis Pod') + bar(300, 152, 230, G, 'new redis Pod');
  s += `<text x="260" y="206" text-anchor="middle" font-size="13.5" font-weight="700" fill="${O}">short interruption</text>`;
  s += `<line x1="226" y1="167" x2="294" y2="167" stroke="${O}" stroke-width="2.5" stroke-dasharray="4 4"/>`;
  return s + '</svg>';
};

/* db: StatefulSet → db-0 → PVC pgdata-db-0; Service headless trỏ thẳng Pod. */
const dbSvg = () => {
  const W = 437, H = 270;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('db1')}</defs>`;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" font-size="16.5" font-weight="800" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + w / 2}" y="${y + 46}" text-anchor="middle" font-size="13.5" fill="#555">${s2}</text>` : '');
  s += bx(0, 0, 200, 58, T, 'StatefulSet db', 'replicas: 1') + bx(236, 0, 200, 58, O, 'Service db', 'clusterIP: None');
  s += bx(118, 100, 200, 62, B, 'Pod db-0', 'stable name');
  s += bx(118, 206, 200, 60, G, 'PVC pgdata-db-0', 'from volumeClaimTemplates');
  s += `<line x1="100" y1="60" x2="170" y2="96" stroke="${N}" stroke-width="2.5" marker-end="url(#db1)"/>`;
  s += `<line x1="336" y1="60" x2="268" y2="96" stroke="${N}" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#db1)"/>`;
  s += `<line x1="218" y1="164" x2="218" y2="202" stroke="${N}" stroke-width="2.5" marker-end="url(#db1)"/>`;
  s += `<text x="360" y="88" font-size="12.5" fill="#666">DNS → Pod IP</text><text x="228" y="190" font-size="12.5" fill="#666">mounted at /var/lib/postgresql/data</text>`;
  return s + '</svg>';
};

/* Ingress thay proxy nginx. */
const ingSvg = () => {
  const W = 655, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('ig1')}</defs>`;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${m}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + (s2 ? 25 : 33)}" text-anchor="middle" font-size="16.5" font-weight="800" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + w / 2}" y="${y + 46}" text-anchor="middle" font-family="Menlo,monospace" font-size="13" fill="#555">${s2}</text>` : '');
  s += bx(0, 92, 130, 62, O, 'Browser', 'labflow.test') + bx(178, 72, 190, 102, P, 'Ingress controller', 'class: traefik');
  s += `<text x="273" y="144" text-anchor="middle" font-size="13" fill="#555">replaces the proxy</text>`;
  s += bx(445, 20, 210, 60, B, 'Service api :3000', 'path /api (Prefix)') + bx(445, 104, 210, 60, B, 'Service web :3000', 'path / (Prefix)');
  s += bx(445, 188, 210, 58, '#888888', 'worker', 'no Service, no path');
  s += `<line x1="132" y1="123" x2="174" y2="123" stroke="${N}" stroke-width="2.6" marker-end="url(#ig1)"/>`;
  s += `<line x1="370" y1="100" x2="441" y2="52" stroke="${N}" stroke-width="2.6" marker-end="url(#ig1)"/>`;
  s += `<line x1="370" y1="130" x2="441" y2="134" stroke="${N}" stroke-width="2.6" marker-end="url(#ig1)"/>`;
  return s + '</svg>';
};

/* 256m · 256M · 256Mi (04-bien-va-don-vi, phần 1). */
const units = () => {
  const W = 437, H = 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  const r = [['256m', '0.256 byte', 3, R], ['256M', '256,000,000 byte', 300, O], ['256Mi', '268,435,456 byte', 314, G]];
  r.forEach(([q, v, w, m], i) => {
    const y = i * 48 + 4;
    s += `<text x="0" y="${y + 26}" font-family="Menlo,monospace" font-size="19" font-weight="700" fill="${m}">${q}</text>`;
    s += `<rect x="78" y="${y + 6}" width="${w}" height="28" rx="5" fill="${m}"/>`;
    s += `<text x="${w > 100 ? 78 + w - 8 : 92}" y="${y + 26}" text-anchor="${w > 100 ? 'end' : 'start'}" font-size="15" font-weight="700" fill="${w > 100 ? '#fff' : m}">${v}</text>`;
  });
  return s + '</svg>';
};

/* 07-thu-tu-khoi-dong: A thoát & back-off; B ở lại, readiness. db sẵn sàng giây 35. */
const backoff = () => {
  const W = 1110, H = 200, x0 = 150, k = 11.2; // 1 giây = 11.2 px, tới giây 80
  const X = (t) => x0 + t * k;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  for (let t = 0; t <= 80; t += 10) s += `<line x1="${X(t)}" y1="20" x2="${X(t)}" y2="176" stroke="#e4e4e4"/><text x="${X(t)}" y="194" text-anchor="middle" font-size="13" fill="#777">${t}s</text>`;
  s += `<line x1="${X(35)}" y1="10" x2="${X(35)}" y2="178" stroke="${G}" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${X(35) + 6}" y="16" font-size="14" font-weight="700" fill="${G}">db ready (35 s)</text>`;
  s += `<text x="0" y="62" font-size="16" font-weight="800" fill="${R}">A · exit at once</text><text x="0" y="80" font-size="13" fill="#666">4 restarts</text>`;
  const crash = [[0, 10], [1, 10], [12, 20], [33, 40]];
  for (const [t, wait] of [[0, 0], [1, 10], [12, 20], [33, 40]]) {
    s += `<circle cx="${X(t)}" cy="62" r="8" fill="${R}"/><text x="${X(t)}" y="67" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">✗</text>`;
    if (wait) s += `<rect x="${X(t + 1)}" y="56" width="${wait * k - 4}" height="12" rx="4" fill="${O}55"/><text x="${X(t + 1) + (wait * k) / 2}" y="48" text-anchor="middle" font-size="12.5" fill="${N}">wait ${wait} s</text>`;
  }
  void crash;
  s += `<rect x="${X(74) - 9}" y="53" width="18" height="18" rx="9" fill="${G}"/><text x="${X(74)}" y="92" text-anchor="middle" font-size="14" font-weight="800" fill="${G}">connects at 74 s</text>`;
  s += `<text x="0" y="142" font-size="16" font-weight="800" fill="${G}">B · stay, probe /5 s</text><text x="0" y="160" font-size="13" fill="#666">0 restarts</text>`;
  s += `<rect x="${X(0)}" y="134" width="${35 * k}" height="14" rx="4" fill="${B}30" stroke="${B}" stroke-width="1.5"/><text x="${X(17)}" y="128" text-anchor="middle" font-size="12.5" fill="${B}">running, readiness: not ready</text>`;
  s += `<rect x="${X(35) - 9}" y="132" width="18" height="18" rx="9" fill="${G}"/><text x="${X(35) + 16}" y="146" font-size="14" font-weight="800" fill="${G}">Ready at 35 s</text>`;
  return s + '</svg>';
};

/* Xoá Pod: hai nhánh chạy SONG SONG. */
const sigterm = () => {
  const W = 437, H = 262;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('sg1')}</defs>`;
  s += `<rect x="0" y="103" width="96" height="56" rx="10" fill="${R}14" stroke="${R}" stroke-width="2.2"/><text x="48" y="127" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">Pod</text><text x="48" y="146" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">deleted</text>`;
  const bx = (y, m, t, a, b) => `<rect x="130" y="${y}" width="305" height="82" rx="10" fill="${m}10" stroke="${m}" stroke-width="2"/>` +
    `<text x="144" y="${y + 26}" font-size="16" font-weight="800" fill="${m}">${t}</text><text x="144" y="${y + 50}" font-size="14" fill="#444">${a}</text><text x="144" y="${y + 70}" font-size="14" fill="#444">${b}</text>`;
  s += bx(2, B, 'At once · network side', 'Pod no longer takes traffic; every', 'node + Ingress needs a moment');
  s += bx(178, G, 'At once · container side', 'preStop (if any) → SIGTERM', '→ app closes its port, exits');
  s += `<path d="M98,118 C115,90 112,50 126,44" fill="none" stroke="${N}" stroke-width="2.5" marker-end="url(#sg1)"/>`;
  s += `<path d="M98,144 C115,172 112,212 126,218" fill="none" stroke="${N}" stroke-width="2.5" marker-end="url(#sg1)"/>`;
  s += `<text x="282" y="124" text-anchor="middle" font-size="14.5" font-weight="700" fill="${R}">neither waits for the other ⇒</text><text x="282" y="145" text-anchor="middle" font-size="14.5" font-weight="700" fill="${R}">a few requests can be refused</text>`;
  return s + '</svg>';
};

/* Chuyển dữ liệu: 4 bước dừng + dump/restore. */
const cutover = () => '<div style="flex:none">' + flow([
  { t: '1 · Stop api', s: 'no new work queued', mau: R },
  { t: '2 · Drain', s: 'LLEN notify = 0', mau: O },
  { t: '3 · Stop worker', s: 'finishes its loop', mau: N },
  { t: '4 · pg_dump', s: 'nothing writes now', mau: B },
  { t: '5 · pg_restore', s: 'into db-0, count again', mau: G },
], { h: 104, fs: 18 }) + '</div>';

export const slides = lamDeck({ chuong: 'Chapter 11 — Capstone project', bai: '11.1' }, [
  { cover: true, t: 'From Compose to manifests', sub: 'Moving LabFlow to Kubernetes means rewriting<br>each service’s intent — not converting syntax.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Turn all <b>seven</b> LabFlow services into manifests, one at a time</li>
<li><b>Take stock</b> of a Compose file and <b>audit</b> an automatic conversion</li>
<li>Name the places where <b>no tool can guess</b> for you</li>
<li>Dodge the silent bugs: <b>command/args</b>, <b>memory units</b>, <b>service links</b>, old data</li>
</ul>
${box('Moving house, not photocopying paperwork', 'Compose is a restaurant with <b>one location</b>: one kitchen, everyone calls each other by name, you say who starts first. Kubernetes is a <b>chain with a management office</b>: the note taped to the wall becomes contracts — how many people per team, which switchboard number, which locker, who holds the safe key.', 'lam')}` },

  { t: 'Where each LabFlow service lands', body: `
${mapSvg()}
${stairs()}
<p class="cap" style="margin:0">Namespace <b>labflow</b>. Build from the foundation upwards and verify each step before the next — the production order.</p>` },

  { t: 'Take stock: 37 keys, 5 with no home', body: `
${matrix()}
<table class="t" style="font-size:16px"><tr><th>Key</th><th>Where it lives in Kubernetes</th><th>Key</th><th>Where it lives in Kubernetes</th></tr>
<tr><td>image</td><td>containers[].image</td><td>volumes</td><td>PVC or ConfigMap</td></tr>
<tr><td>command · entrypoint</td><td>containers[].<b>args</b> · containers[].<b>command</b></td><td>healthcheck</td><td>readinessProbe / livenessProbe</td></tr>
<tr><td>environment · ports</td><td>env / ConfigMap / Secret · Service / Ingress</td><td>deploy · restart</td><td>replicas, resources · pick kind: Deployment or Job</td></tr>
<tr><td class="do">build</td><td class="do">NO place (CI builds the image)</td><td class="do">depends_on</td><td class="do">NO place (retry, initContainer, Job)</td></tr></table>
<p class="cap" style="margin:0">01-kiem-ke.mjs, real run — ${TR}: “7 services, 37 keys; 5 keys with no counterpart: proxy.depends_on, web.build, api.depends_on, worker.depends_on, migrate.depends_on”. The mapping is this lesson’s choice, not a standard.</p>` },

  { t: 'A naive 1:1 translation: 20 things to fix', body: two(
    findings() + `<p class="cap" style="margin:0">03-soat.mjs on naive/: “10 objects, 20 to fix” — real run, ${TR}.</p>`,
    cmp(['Service', 'naive/ (02-dich-may-moc)'], [
      ['proxy', 'Deployment + Service'], ['web · api · worker', 'Deployment'], ['migrate', '<span class="do">Deployment</span>'],
      ['db · redis', 'Deployment + PVC'],
    ], { fs: 17, kw: 120, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Self-written for this lesson — <b>not</b> Kompose, not a simulation of it.</p>` +
    box('The danger', 'All 20 sit in YAML that is <b>syntactically fine</b>. They show when the Pod runs — or later. And the auditor only knows its own rules: <b>0 findings does not prove</b> a manifest correct.', 'do2'), 'r64') },

  { t: 'Two breakages the auditor never reported', body: two(
    Y(`  migrate:
    image: postgres:17
    entrypoint: ["psql"]
    command: ["-v", "ON_ERROR_STOP=1", "-h", "db",
      "-U", "app", "-d", "app", "-f", "/sql/schema.sql"]
    environment:
      PGPASSWORD: \${DB_PASSWORD}
    volumes:
      - ./k8s/schema.sql:/sql/schema.sql:ro
    depends_on:
      db: { condition: service_healthy }
    restart: "no"`, { sm: true, hl: [3, 9] }) + `<p class="cap" style="margin:0">compose.yaml — migrate (command list wrapped here). The only service with entrypoint <b>and</b> command.</p>`,
    cmp(['Missed', 'Consequence → fix'], [
      ['migrate<br>command', 'naive/ keeps only <code>command: ["-v", …]</code>; K8s takes <code>-v</code> as the program → <b>command: ["psql"]</b>, the rest into args'],
      ['migrate<br>volume', 'no /sql/schema.sql in the container → ConfigMap + volumeMount'],
      ['proxy<br>volume', 'nginx runs its default config, /api/ goes nowhere → ConfigMap, or an Ingress'],
    ], { fs: 16.5, kw: 90, hm: ['#404040', R] }) +
    box('Why they slipped through', 'The COMMAND rule skips any service with an entrypoint (<code>!src.entrypoint</code>), and there is <b>no rule about bind mounts</b>. In k8s/, migrate mounts ConfigMap <b>labflow-schema</b>; proxy becomes an Ingress.', 'lam')) },

  { t: 'Questions no converter can answer', body: two(
    cmp(['Ask of any converter output', 'Why a tool cannot know'], [
      ['Called by name, no Service?', 'who calls whom lives in code and config'],
      ['Which value is a secret?', 'to a tool a password is just a string'],
      ['Runs forever or once?', 'Deployment vs Job needs the purpose'],
      ['Must data survive? 2 writers?', 'a volumes line does not say'],
      ['“Ready” vs “alive”?', 'one healthcheck does not split the two'],
      ['Copies, CPU, RAM?', 'that takes measuring real load'],
    ], { fs: 18, hm: ['#404040', B] }) +
    box('A tool converts syntax, not intent', 'Each question is an <b>intention</b> that the Compose file never wrote down — that part of the move is yours.', 'xanh'),
    S(`$ cd chay/k8s-11-1-chuyen-doi
$ mkdir -p kompose-out
$ DB_PASSWORD=chi-de-hoc kompose convert \\
    -f compose.yaml -o kompose-out/
$ cd ../..
$ node chay/k8s-11-1-chuyen-doi/03-soat.mjs \\
    chay/k8s-11-1-chuyen-doi/kompose-out`, { title: 'reference — real Kompose (not run in the lesson)', sm: true }) +
    box('You should', 'Read every Kompose warning, open every generated file, mark each error class <b>present / absent / not applicable</b>. Do not predict — versions differ. Check for real passwords before committing.', 'lam'), 'r64') },

  { t: 'db: a StatefulSet with its own disk', body: two(
    dbSvg() + box('Single-Pod PostgreSQL', 'Fine for learning — <b>no replication, no failover</b> (DB in the cluster at all? lesson 5.3). No outside port: use <code>kubectl port-forward</code>.', 'lam'),
    yml(`env:
  - name: POSTGRES_PASSWORD
    valueFrom:
      secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
  - name: PGDATA
    value: /var/lib/postgresql/data/pgdata
readinessProbe:
  exec:
    command: ["pg_isready", "-h", "127.0.0.1",
              "-U", "app", "-d", "app"]
  periodSeconds: 5
resources:
  requests: { cpu: 100m, memory: 256Mi }
  limits: { memory: 512Mi }`, { sm: true, hl: [5, 6, 9, 10] }) + `<p class="cap" style="margin:0">k8s/db.yaml — container part (probe wrapped). Also <code>enableServiceLinks: false</code>.</p>` +
    icards([
      ['folder', 'PGDATA = a subfolder', 'The disk root may hold <b>lost+found</b>; initdb refuses a non-empty folder.', T],
      ['search', 'pg_isready over 127.0.0.1', 'During first init the temporary server listens on a socket only ⇒ no premature “ready”.', B],
    ], 2), 'r46') },

  { t: 'redis: Recreate, args, and a PVC', body: two(
    yml(`strategy:
  type: Recreate
template:
  spec:
    enableServiceLinks: false
    containers:
      - name: redis
        image: redis:7
        args: ["redis-server", "--appendonly", "yes"]
        readinessProbe:
          exec:
            command: ["redis-cli", "ping"]
        volumeMounts:
          - { name: data, mountPath: /data }`, { sm: true, hl: [2, 9] }) + `<p class="cap" style="margin:0">k8s/redis.yaml — Deployment spec (volumeMount condensed; PVC redisdata 1Gi, Service :6379).</p>` +
    box('From Compose', '<code>command: ["redis-server", "--appendonly", "yes"]</code> becomes <b>args</b>. Copied into <code>command</code>, it silently skips the image’s startup script.', 'do2'),
    recreate() +
    box('Why Recreate', 'Two Redis processes must not write one data folder: stop the old Pod <b>before</b> creating the new one. Price: a short interruption per update. <b>ReadWriteOnce</b> restricts by <b>node</b>, not by Pod — it does not prevent this on its own.', 'lam')) },

  { t: 'Trap: Compose command is not K8s command', body: `
${cmdArgs()}
${two(box('labflow-mini, naive copy', 'Image: <code>ENTRYPOINT ["node", "server.mjs"]</code>, <code>CMD ["api"]</code>. Writing <code>command: ["worker"]</code> makes the runtime look for a program called <b>worker</b> — it does not exist. With the redis image you silently skip its startup script.', 'do2'),
      box('Remember', 'Compose <b>entrypoint</b> → Kubernetes <b>command</b><br>Compose <b>command</b> → Kubernetes <b>args</b><br>So <code>args: ["worker"]</code> runs <code>node server.mjs worker</code>.', 'xanh'))}` },

  { t: 'migrate becomes a Job', body: `
<div style="flex:none">${flow([
    { t: 'initContainer wait-db', s: 'until pg_isready -h db', mau: B },
    { t: 'container psql', s: '-f /sql/schema.sql', mau: N },
    { t: 'ConfigMap', s: 'labflow-schema, read-only /sql', mau: G },
    { t: 'Completed · exit 0', s: 'restartPolicy: Never', mau: T },
  ], { h: 96, fs: 18 })}</div>
${two(yml(`kind: Job
metadata:
  name: migrate-v1
spec:
  backoffLimit: 4
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: psql
          image: postgres:17
          command: ["psql"]
          args: ["-v", "ON_ERROR_STOP=1", "-h", "db", "-U", "app",
                 "-d", "app", "-f", "/sql/schema.sql"]`, { sm: true, hl: [3, 12, 13] }) + `<p class="cap" style="margin:0">k8s/migrate.yaml (excerpt; args wrapped). Real Node projects often run <code>npx prisma migrate deploy</code> from the API image.</p>`,
    box('Not a Deployment', 'Compose: <code>restart: "no"</code> + service_completed_successfully. A Deployment restarts it after every <b>successful</b> exit.', 'do2') +
    box('Why the -v1 suffix', 'A Job’s Pod template is immutable. schema.sql changes ⇒ Kustomize renames the ConfigMap ⇒ applying over the old Job is <b>rejected</b>. New release, new Job name.', 'lam'), 'r64')}` },

  { t: 'api: what changed in meaning', body: `
${cmp(['Compose', 'In k8s/api.yaml', 'What changed in meaning'], [
    ['command: ["api"]', 'args: ["api"]', 'the image’s ENTRYPOINT is kept'],
    ['DB_HOST, REDIS_HOST', 'envFrom a ConfigMap', 'names db and redis stay, so code is unchanged'],
    [D, 'Secret + $(DB_PASSWORD)', 'Compose substitutes on your machine; Kubernetes when creating the container'],
    ['healthcheck', 'readinessProbe + livenessProbe', 'two separate questions'],
    ['cpus "0.50", 256m', 'cpu: 500m, memory: 256Mi', 'the units are written very differently'],
    ['one copy', 'replicas: 2, maxUnavailable: 0', 'the new copy must be Ready before an old one stops'],
  ], { fs: 17, kw: 200, hm: ['#404040', B, O] })}
${two(yml(`env:
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef: { name: labflow-secret, key: DB_PASSWORD }
  - name: DATABASE_URL
    value: postgresql://app:$(DB_PASSWORD)@db:5432/app
readinessProbe:
  httpGet: { path: /readyz, port: 3000 }
livenessProbe:
  httpGet: { path: /healthz, port: 3000 }`, { sm: true, hl: [6, 8, 10] }),
    box('Readiness ≠ liveness', '<b>/readyz</b> “can you take customers?” checks Redis + DB. <b>/healthz</b> “are you alive?” does not — else a slow database restarts every healthy API Pod (6.1, 6.2).', 'lam'), 'r64')}` },

  { t: 'The nginx proxy becomes an Ingress', body: two(
    ingSvg() +
    box('Needs a controller', 'An Ingress is only rules; an <b>Ingress controller</b> enforces them (lesson 3.3). Ingress NGINX stopped being maintained in March 2026 ⇒ class <b>traefik</b>; newer direction: Gateway API.', 'lam'),
    box('nginx strips the prefix', '<code>proxy_pass http://api:3000/;</code> — the trailing <b>/</b> removes /api/ before api sees the path.', 'do2') +
    box('Ingress does not', 'The path is forwarded <b>unchanged</b>; rewriting is controller-specific. So server.mjs strips /api itself and works in both — otherwise: 404.', 'xanh') +
    box('Easy to miss with Next.js', '<code>NEXT_PUBLIC_*</code> is baked in at <b>build time</b>; a ConfigMap changes nothing in the browser.', ''), 'r64') },

  { t: 'Three silent things: units, $(VAR), links', body: two(
    units() + cmp(['You write', 'What happens'], [
      ['only <code>limits 256m</code>', 'apply looks fine; container cannot start (see Events)'],
      ['<code>requests 128Mi</code><br><code>limits 256m</code>', 'apply rejected at once: request exceeds limit'],
    ], { fs: 16.5, kw: 150, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Docker: 256m = 256 MiB. Kubernetes: <b>m = one thousandth</b> (cpu 500m = half a CPU). Not run on a cluster in the lesson.</p>`,
    cmp(['Order in env', 'DATABASE_URL becomes'], [
      ['right order', 'postgresql://app:<b>S3cret-demo</b>@db:5432/app'],
      ['reversed', 'postgresql://app:<span class="do">$(DB_PASSWORD)</span>@db…'],
      ['Compose style', `postgresql://app:<span class="do">${D}</span>@db…`],
    ], { fs: 16, kw: 130, hm: ['#404040', B] }) +
    cmp(['ServiceLinks', 'app reads REDIS_PORT ?? 6379'], [
      ['true', '"tcp://10.96.0.12:6379" → Number() = <span class="do">NaN</span>'],
      ['false', '"6379" → Number() = <span class="xanh">6379</span>'],
    ], { fs: 16, kw: 130, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">04-bien-va-don-vi.mjs — simulation, ${TR}; fake password, assumed IP.</p>` +
    box('Trap: a Service named redis', 'Pods get variables for Services that <b>already exist</b> — first run works, a later restart dies. Set <code>enableServiceLinks: false</code>.', 'do2'), 'r46') },

  { t: 'Where did depends_on go?', body: `
${icards([
    ['sync', 'Long-running app → retry itself', 'Do not exit when a dependency is missing; readiness says “not ready”.', G],
    ['clock', 'One-off task → initContainer waits', 'Like the migrate Job waiting on pg_isready.', B],
    ['list', 'Release order → pipeline waits', '<code>kubectl wait</code> for the Job, then update the app image.', O],
  ], 3)}
${backoff()}
<p class="cap" style="margin:0">07-thu-tu-khoi-dong.mjs — simulation, ${TR}: kubelet back-off 10, 20, 40 s… (cap 300 s), each crash costs 1 s. Same database, A connects at second 74 with 4 restarts in the history.</p>
${box('Why not “crash and let Kubernetes restart me”?', 'Growing delays slow recovery and fill the logs with false errors. And never “fix” it with <code>sleep 30</code>.', 'do2')}` },

  { t: 'Run the real app: probes and SIGTERM', body: two(
    sh(`1) api and worker start
    | api listening on 19901
    | worker started
  GET /healthz       -> 200 alive
  GET /readyz        -> 200 ready
  POST /api/bookings -> 201 booked
    | worker: notify B203
2) db turned off
  GET /readyz        -> 503 dependency down: ECONNREFUSED
  GET /healthz       -> 200 alive
3) SIGTERM, as when a Pod is replaced
    | api: SIGTERM, closing
  api exits with code 0
    | worker stopped cleanly
  worker exits with code 0
4) REDIS_PORT injected service-link style
    | FATAL REDIS_PORT="tcp://10.96.0.12:6379" is not a number
  api exits with code 1`, { title: '05-chay-app.mjs · real run (Node 26.8.1) — headings translated', sm: true, hl: [9, 18] }) +
    `<p class="cap" style="margin:0">DB down ⇒ Pod leaves the Service but is <b>not killed</b>. Many teams put in readiness only the dependencies without which no request can be answered.</p>`,
    sigterm() +
    box('Fix: wait before closing', '<code>preStop: { sleep: { seconds: 5 } }</code> or delay <code>server.close()</code>. Wait + shutdown must fit in <b>terminationGracePeriodSeconds</b> (30 s), then SIGKILL.', 'xanh'), 'r64') },

  { t: 'Build the manifests: 15 objects, 0 findings', body: two(
    sh(`$ kubectl create secret generic labflow-secret \\
    --from-literal=DB_PASSWORD=chi-de-hoc \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  DB_PASSWORD: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-secret
  namespace: labflow`, { title: '06-dung-manifest.mjs · real output', sm: true, hl: [6] }) +
    box('Base64 is not encryption', '<code>Y2hpLWRlLWhvYw==</code> decodes to the fake password for anyone (lesson 4.2). The real Secret <b>never lives in the repository</b>; this only shows its shape.', 'do2'),
    sh(`$ kubectl kustomize k8s/   (read back with js-yaml)
  Namespace              labflow
  ConfigMap              labflow-config-t9btd9k2m5
  ConfigMap              labflow-schema-m96h998tgt
  Service                api · db · redis · web
  PersistentVolumeClaim  redisdata
  Deployment             api · redis · web · worker
  StatefulSet            db
  Job                    migrate-v1
  Ingress                labflow
  total: 15 objects

Audit k8s/ : 15 objects, 0 to fix`, { title: 'real output — Vietnamese lines translated, rows grouped', sm: true, hl: [3, 4, 13] }) +
    box('Hash in the name', 'Kustomize appends a <b>hash</b> to ConfigMap names (lesson 4.4): change the content ⇒ the name changes ⇒ Pods roll.', 'lam'), 'r46') },

  { t: 'Deploy to your kind cluster', body: `
${sh(`$ docker build -t labflow-mini:1.0 app/ && kind load docker-image labflow-mini:1.0 --name labflow
$ kubectl config current-context
$ kubectl apply -f k8s/namespace.yaml
$ kubectl -n labflow create secret generic labflow-secret --from-literal=DB_PASSWORD="$(openssl rand -hex 24)"
$ kubectl apply -k k8s/
$ kubectl -n labflow rollout status statefulset/db --timeout=180s
$ kubectl -n labflow wait --for=condition=complete job/migrate-v1 --timeout=180s
$ kubectl -n labflow rollout status deployment/api --timeout=180s
$ kubectl -n labflow port-forward svc/api 8080:3000
$ curl -i -X POST "http://localhost:8080/bookings?room=B203"     # second terminal`, { title: 'reference — kind cluster labflow, run from chay/k8s-11-1-chuyen-doi/ (not run in the lesson)', sm: true })}
${box('You should see', 'Context <b>kind-labflow</b>; PVCs Bound; all Pods Running + READY; migrate-v1 <b>Completed</b> (CREATE TABLE in its log); booking <b>201</b>, worker logs B203. CreateContainerConfigError ⇒ missing Secret; ErrImagePull ⇒ forgot kind load.', 'lam')}
${two(box('apply -k is a shortcut', 'api, web, Ingress go up <b>before</b> the Job finishes; <code>wait</code> only watches. /readyz checks no tables.', 'do2'),
    box('Production: keep the 5-step order', 'deploy/1-data → 2-migrate (<code>kubectl wait</code> the Job) → 3-app → 4-ingress. Shape only, not run.', 'xanh'))}` },

  { t: 'Existing data does not follow by itself', body: `
${cutover()}
${sh(`$ docker compose stop api
$ until [ "$(docker compose exec -T redis redis-cli LLEN notify)" = "0" ]; do sleep 2; done
$ docker compose stop worker
$ docker compose exec -T db pg_dump -U app -Fc app > labflow.dump
$ kubectl -n labflow scale deployment api worker --replicas=0
$ kubectl -n labflow exec -i db-0 -- pg_restore -U app -d app --clean --if-exists --no-owner < labflow.dump
$ kubectl -n labflow exec db-0 -- psql -U app -d app -c "SELECT count(*) FROM booking;"`, { title: 'reference — rehearsal on kind (not run in the lesson)', sm: true })}
${two(box('You should see', 'LLEN 0 before the worker stops; a non-empty dump; pg_restore without errors; the <b>same row count</b> as on Compose; /readyz 200 again.', 'lam'),
    box('Do not', '<code>docker compose down -v</code> before the new side is verified and backed up. Deleting the namespace deletes the PVCs too. Never commit the dump.', 'do2'))}` },

  { t: 'What if… and the attacker’s view', body: two(
    cmp(['What if…', 'Then'], [
      ['no Secret yet', 'api’s container is not created until it appears — rollout stalls, nothing lost'],
      ['Job not done', 'new code needing a new column fails on old tables ⇒ the pipeline waits; schema must suit old <b>and</b> new code'],
      ['db-0 deleted', 'recreated with the <b>same PVC</b> — not a backup: the disk holds a mistaken delete too'],
    ], { fs: 17, kw: 130, hm: ['#404040', B] }) +
    box('Attacker looks for', 'A DB port open to the Internet (one line <code>ports: "5432:5432"</code>) and passwords in Git ⇒ internal Services only, Secrets outside the repo. Any Pod reaches db ⇒ NetworkPolicy. Redis here has <b>no password</b> yet.', 'do2'),
    icards([
      ['warn', '18 Aug 2026 · API 502 for ~7 min', 'cuongthai.com swapped in an image from the wrong Dockerfile. maxUnavailable: 0 + readiness ⇒ the broken Pods never get Ready.', R],
      ['search', '2 Jul 2026 · route missing', 'A half-built version lacked /api/v1/gifs — /readyz would not catch it; a <b>smoke test</b> still does.', O],
      ['clock', '3 Jul 2026 · deploy race', 'Schema lagged the image. <code>kubectl apply</code> is not a lock: you still own migration order.', B],
    ], 1) + `<p class="nho" style="margin:0">One VPS is still enough while one machine holds the load and one person runs it.</p>`, 'r46') },

  { t: 'At work — and in the interview', body: `
${icards([
    ['sync', 'One service at a time', 'Keep the old system running, a way back before shifting traffic.', G],
    ['git', 'Manifests in Git, reviewed', 'Converter output is a <b>draft</b>, never committed as is.', B],
    ['layers', 'dev / staging / prod', 'Separate namespaces or clusters via overlays or values (11.2).', O],
    ['lock', 'No manual apply to prod', 'CI or GitOps does it (11.3); the DB is often managed, outside.', R],
  ], 4)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'Compose <code>command</code> in K8s? → <b>args</b> (replaces CMD); K8s <code>command</code> replaces ENTRYPOINT.'],
    ['Fresher', 'Apply right after Kompose? → it is a draft: review Services, secrets, kinds, probes, disks, resources.'],
    ['1–2 yrs', 'No depends_on — how does api wait? → app retries + readiness; initContainer for one-offs; the pipeline for order.'],
    ['3+ yrs', 'Move Compose + data? → inventory, stateless first, DB separately, rehearse the data move and the write freeze, traffic last, keep rollback.'],
  ], { fs: 19, kw: 100, hm: ['#404040', O] })}
${box('Common mistake', 'Talking only about YAML and forgetting the data — and why rollback is hard once the new side has taken writes.', 'do2')}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Take stock first: <b>depends_on</b> and <b>build</b> have no counterpart</li>
<li>Compose <b>command → args</b>, <b>entrypoint → command</b></li>
<li>Memory in <b>Mi</b>, never 256m; set <b>enableServiceLinks: false</b></li>
<li>Long-running ⇒ Deployment, data ⇒ think disks, one-off ⇒ <b>Job</b></li>
<li>A converter gives a draft — the <b>intent</b> is yours to write</li>
<li>Data does not travel with manifests: <b>dump, restore, count again</b></li>
</ul>
${box('Next', '<b>11.2 — A Helm chart for LabFlow</b>: package these manifests once, expose only what differs between dev and prod.', 'lam')}` },
]);
