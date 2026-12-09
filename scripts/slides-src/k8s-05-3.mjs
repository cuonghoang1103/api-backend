/**
 * k8s-05-3 — Kubernetes · Chapter 5 · Lesson 5.3 "Running Postgres on Kubernetes (and whether you should)"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/kubernetes/s05-storage-and-stateful-apps.mjs › k8s-5-3-postgres.
 * YAML = chép NGUYÊN từ bài (khối dài cắt đoạn liền mạch, ghi "excerpt"). Output 07-kubectl (kubectl --dry-run=client thật,
 * tiếng Anh sẵn) chép nguyên; dòng lệnh dài ngắt bằng "\". Output 01/02/03/04/05/06 in TIẾNG VIỆT ⇒ vẽ lại bằng bảng/hình
 * tiếng Anh theo phần giải nghĩa của bài ("ĐẠT/HỎNG" = pass/fail, "ghi" = write, "mất ổ lúc" = disk lost at, "nâng" = promote,
 * "THÀNH CÔNG/LỖI" = success/failure…), ghi nguồn. Số LSN trong 05 là số bịa của chính bài (bài ghi rõ). Lệnh trên cụm kind
 * bài ghi "Not run in this lesson" ⇒ terminal nhãn "reference", KHÔNG kèm output. Mật khẩu: chỉ "chi-de-hoc" (giả, của bài).
 */
import { lamDeck, yml, sh, two, box, ic, icards, cmp, layers, flow, steps, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-05-3', code: 'K8S 5.3', title: 'Running Postgres on Kubernetes', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const P = '<span class="xanh">PASS</span>', F = '<span class="do">FAIL</span>';

/* replicas: 3 không cấu hình nhân bản: Service rải 6 lượt đặt phòng ⇒ mỗi Pod chỉ có 2/6 (vẽ lại 02-ba-ban). */
const roundRobin = () => {
  const W = 1110, H = 236;
  const who = [['An', '301'], ['Bình', '302'], ['Chi', '303'], ['Dũng', '304'], ['Em', '305'], ['Giang', '306']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('rr')}</defs>`;
  s += `<rect x="0" y="70" width="190" height="96" rx="14" fill="${O}14" stroke="${O}" stroke-width="2.5"/>`;
  s += ic('net', { x: 14, y: 88, s: 30, m: N }) + `<text x="52" y="108" font-size="19" font-weight="800" fill="${N}">Service</text>`;
  s += `<text x="16" y="146" font-size="15" fill="#555">spreads new connections</text>`;
  [0, 1, 2].forEach((p) => {
    const y = 6 + p * 78, x = 300;
    s += `<line x1="192" y1="118" x2="${x - 4}" y2="${y + 34}" stroke="${N}" stroke-width="2.6" marker-end="url(#rr)"/>`;
    s += `<rect x="${x}" y="${y}" width="210" height="66" rx="12" fill="#fff" stroke="${B}" stroke-width="2.4"/>`;
    s += ic('db', { x: x + 12, y: y + 17, s: 32, m: B }) + `<text x="${x + 54}" y="${y + 30}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${B}">labflow-pg-${p}</text>`;
    s += `<text x="${x + 54}" y="${y + 52}" font-size="14.5" fill="#555">its own empty database</text>`;
    const rows = who.filter((_, i) => i % 3 === p);
    rows.forEach(([n, r], k) => {
      s += `<rect x="${560 + k * 205}" y="${y + 13}" width="190" height="40" rx="8" fill="${G}14" stroke="${G}" stroke-width="1.8"/>`;
      s += `<text x="${655 + k * 205}" y="${y + 39}" text-anchor="middle" font-size="16" fill="#1f6b40">${n} books room ${r}</text>`;
    });
    s += `<text x="1000" y="${y + 40}" font-size="21" font-weight="800" fill="${R}">2 / 6</text>`;
  });
  return s + '</svg>';
};

/* RPO: lịch 02:00 hằng ngày vs mỗi 6 giờ; ba lúc mất ổ, mỗi thanh đỏ = phần dữ liệu mất (vẽ lại 04-rpo). */
const rpo = () => {
  const W = 1110, H = 236, x0 = 210, x1 = 1090, X = (h) => x0 + (h / 24) * (x1 - x0);
  const row = (y, title, sub, runs, lost) => {
    let s = `<text x="0" y="${y + 6}" font-size="20" font-weight="800" fill="${B}">${title}</text><text x="0" y="${y + 30}" font-family="Menlo,monospace" font-size="15" fill="#555">${sub}</text>`;
    for (let h = 0; h <= 24; h += 6) s += `<text x="${X(h)}" y="${y - 24}" text-anchor="middle" font-size="13" fill="#999">${String(h).padStart(2, '0')}:00</text><line x1="${X(h)}" y1="${y - 6}" x2="${X(h)}" y2="${y + 6}" stroke="#999" stroke-width="1.5"/>`;
    s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#999" stroke-width="2"/>`;
    lost.forEach(([a, b, t], k) => {
      const yy = y + 10 + k * 9;
      if (a < 0) s += `<rect x="${x0}" y="${yy}" width="${X(b) - x0}" height="7" fill="${R}"/><rect x="${X(24 + a)}" y="${yy}" width="${x1 - X(24 + a)}" height="7" fill="${R}"/>`;
      else s += `<rect x="${X(a)}" y="${yy}" width="${X(b) - X(a)}" height="7" fill="${R}"/>`;
      s += `<path d="M${X(b)},${y - 3} l7,-12 l-14,0 z" fill="${R}"/><text x="${X(b) + (k === 0 ? -4 : 0)}" y="${y + 56}" text-anchor="${k === 0 ? 'start' : 'middle'}" font-size="15" font-weight="700" fill="${R}">${t}</text>`;
    });
    runs.forEach((h) => { s += `<circle cx="${X(h)}" cy="${y}" r="8" fill="${G}"/>`; });
    return s;
  };
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">
${row(44, 'Daily dump', '"0 2 * * *"', [2], [[-22, 1.98, '01:59 → lose 23 h 59'], [2, 9.5, '09:30 → 7 h 30'], [2, 17.75, '17:45 → 15 h 45']])}
${row(164, 'Every 6 hours', '"0 */6 * * *"', [0, 6, 12, 18], [[0, 1.98, '01:59 → 1 h 59'], [6, 9.5, '09:30 → 3 h 30'], [12, 17.75, '17:45 → 5 h 45']])}
</svg>`;
};

/* Failover CNPG: primary chết, nâng bản sao nhận nhiều WAL nhất; 10 đơn vị WAL chưa nhận (LSN là số bịa của bài). */
const failover = () => {
  const W = 440, H = 250, sc = (v) => (v - 900) * 1.9;
  const bar = (y, pod, lsn, role, m, dead) => `<text x="0" y="${y + 22}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${dead ? '#aaa' : m}">${pod}</text>` +
    `<rect x="140" y="${y + 4}" width="${sc(lsn)}" height="26" rx="5" fill="${dead ? '#ddd' : m + '33'}" stroke="${dead ? '#bbb' : m}" stroke-width="1.8"/>` +
    `<text x="${146 + sc(lsn)}" y="${y + 22}" font-size="14" fill="#444">${lsn}</text>` +
    `<text x="${W}" y="${y + 22}" text-anchor="end" font-size="15" font-weight="800" fill="${dead ? R : m}">${role}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<text x="0" y="18" font-size="16" font-weight="800" fill="#777">BEFORE</text>
${bar(26, 'labflow-db-1', 1000, 'primary', B)}
${bar(62, 'labflow-db-2', 940, 'replica', O)}
<text x="0" y="132" font-size="15" font-weight="800" fill="#777">db-1 DIES → promote the most caught-up</text>
${bar(140, 'labflow-db-1', 1000, '✗ broken', R, true)}
${bar(176, 'labflow-db-3', 990, 'primary', G)}
<rect x="${140 + sc(990)}" y="216" width="${sc(1000) - sc(990)}" height="14" fill="${R}"/>
<text x="0" y="244" font-size="15" fill="${R}" font-weight="700">10 WAL units never reached db-3 (async) — lost</text>

</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Storage and stateful apps', bai: '5.3' }, [
  { cover: true, t: 'Running Postgres<br>on Kubernetes', sub: '(and whether you should) — running it is the easy part;<br>keeping the data is the hard part.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write a <b>correct minimal</b> Postgres StatefulSet — and spot a broken one</li>
<li>Know why <b>replicas: 3</b> gives you three empty databases, not three copies</li>
<li>Schedule <b>backups</b> with a CronJob, compute the <b>RPO</b>, and rehearse a <b>restore</b></li>
<li>Read a <b>CloudNativePG</b> operator manifest: failover, WAL archiving, recovery</li>
<li>Choose <b>StatefulSet, operator or managed service</b> by criteria, not by feel</li>
</ul>
${box('Builds on PostgreSQL 15.1–15.3', 'pg_dump, WAL + point-in-time recovery, streaming replication. A replica is <b>not</b> a backup — an accidental delete is copied too. Here: <b>who does those jobs</b> on Kubernetes.', 'lam')}` },

  { t: 'Three places to put a database', body: `
${icards([
    ['lock', 'Buy the safe yourself', '<b>Hand-written StatefulSet</b>: you keep the key and audit the books.', N],
    ['gear', 'Hire a pro cashier', '<b>Operator</b>: a program in the cluster with Postgres know-how, following its own procedures.', B],
    ['cloud', 'Put it in a bank', '<b>Managed service</b> (e.g. Amazon RDS): pay a fee, they look after the vault.', G],
  ], 3)}
${cmp(['Job someone must do', 'StatefulSet', 'Operator', 'Managed'], [
    ['Run the process, attach the disk', 'Kubernetes', 'Kubernetes + operator', 'Provider'],
    ['Build replicas, fail over', '<b>You</b>', 'Operator; you enable + check', 'Provider, if enabled and paid'],
    ['Backup schedule, keep WAL', '<b>You</b>', 'Operator; you say where', 'Mostly built in'],
    ['Rehearse restores', '<b>You</b>', '<b>You</b>', '<b>You</b>'],
    ['Tables, indexes, slow queries', '<b>You</b>', '<b>You</b>', '<b>You</b>'],
    ['Upgrade K8s without toppling the DB', '<b>You</b>', '<b>You</b>', 'DB is outside the cluster'],
  ], { fs: 17, kw: 300, hm: ['#404040', N, B, G] })}` },

  { t: 'A minimal Postgres StatefulSet: where it goes wrong', body: two(
    yml(`      containers:
        - name: postgres
          image: postgres:17
          ports:
            - name: pg
              containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata`, { sm: true, hl: [3, 12, 13, 14, 15] }) +
    `<p class="cap" style="margin:0">k8s/postgres.yaml (excerpt) — headless Service + one-member StatefulSet, 1Gi PVC, grace period 60 s</p>`,
    icards([
      ['key', 'POSTGRES_PASSWORD_FILE', 'From a mounted Secret (4.2), used <b>only while the data dir is empty</b>.', O],
      ['folder', 'PGDATA = a subdirectory', '<code>lost+found</code> at a disk’s root ⇒ Postgres refuses a non-empty dir.', B],
      ['heart', 'pg_isready -h 127.0.0.1', 'Readiness over TCP; deliberately <b>no liveness probe</b> (6.1).', G],
      ['cpu', 'requests = limits', 'QoS <b>Guaranteed</b> (6.2). Mount path fits <b>postgres:17</b> only.', N],
    ], 1)) },

  { t: 'Check the manifest — the good file and a hasty copy', body: two(
    cmp(['Check (program 01)', 'postgres.yaml', 'hong.yaml'], [
      ['image pinned (not latest)', P, F], ['data on its own PVC', P, F], ['PGDATA under the mount point', P, F],
      ['no password written in YAML', P, F], ['has a readinessProbe', P, F], ['memory request = limit', P, F],
      ['replicas = 1 (no self-replication)', P, F],
    ], { fs: 18, kw: 300, hm: ['#404040', G, R] }) +
    `<p class="cap" style="margin:0"><code>node chay/k8s-5-3-postgres/01-doc-yaml.mjs [extra/hong.yaml]</code> — “ĐẠT/HỎNG” translated to PASS/FAIL.</p>` +
    box('The password is not in Git', 'Create the Secret separately. <code>Y2hpLWRlLWhvYw==</code> is only <b>base64</b> — anyone can reverse it. <code>chi-de-hoc</code> is a fake learning password.', 'do2'),
    sh(`$ kubectl create secret generic labflow-pg \\
    -n bai-5-3 \\
    --from-literal=password=chi-de-hoc \\
    --dry-run=client -o yaml
apiVersion: v1
data:
  password: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-pg
  namespace: bai-5-3`, { title: 'real kubectl, client mode (program 07)', sm: true, hl: [7] }) +
    yml(`      containers:
        - name: postgres
          image: postgres:latest
          env:
            - name: POSTGRES_PASSWORD
              value: "123456"`, { sm: true, hl: [3, 5, 6] }) + `<p class="cap" style="margin:0">extra/hong.yaml (excerpt) — a hasty copy off the internet, <code>replicas: 3</code></p>`, 'r64') },

  { t: 'replicas: 3 does not give you three copies', body: `
${roundRobin()}
${two(sh(`$ node chay/k8s-5-3-postgres/02-ba-ban.mjs`, { title: 'simulation — reads extra/hong.yaml (replicas: 3)' }) +
    `<p class="cap" style="margin:0">Vietnamese output translated (“ghi” = write, “đọc từ” = read from). Real load balancing is less even — the point stands: a StatefulSet does not copy data between Pods.</p>`,
    box('Trap: “3 replicas = fault tolerant”', 'Three Pods without replication = <b>three independent databases</b>. Symptom: a user books, reloads, sometimes sees it, sometimes not. Keep <code>replicas: 1</code> on a hand-written StatefulSet; for fault tolerance use an operator or managed service.', 'do2'))}` },

  { t: 'Shutting Postgres down cleanly when a Pod is deleted', body: `
${cmp(['Signal', 'Mode', 'What it does'], [
    ['SIGTERM', 'smart (polite)', 'Refuses new connections and <b>waits for every open session</b> to disconnect'],
    ['SIGINT', 'fast', 'Aborts open transactions, disconnects sessions, writes a checkpoint, stops cleanly'],
    ['SIGQUIT', 'immediate', 'Stops at once; the next start must <b>recover from WAL</b>'],
  ], { fs: 19, kw: 130, hm: ['#404040', O, B] })}
${flow([
    { t: '1 · Delete the Pod', s: 'marked terminating', mau: N },
    { t: '2 · Stop signal', s: 'image says SIGINT', mau: O },
    { t: '3 · Fast shutdown', s: 'checkpoint to disk', mau: B },
    { t: '4 · Overdue ⇒ KILL', s: 'here 60 s — measure it', mau: R },
    { t: '5 · New Pod', s: 'old disk; API reconnects', mau: G },
  ], { h: 116, fs: 18 })}
${two(box('Why not SIGTERM?', 'A Prisma pool keeps sessions open for long, so “wait for every session” may never end → SIGKILL (exit 137) when the grace period runs out. The official image declares <b>STOPSIGNAL SIGINT</b> — check any other image.', ''),
      box('One member = downtime', 'From step 2 to step 5 nobody serves. <b>No setting removes it</b> — only a second member can.', 'do2'))}` },

  { t: 'Backups: a CronJob running pg_dump', body: two(
    yml(`spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800`, { sm: true, hl: [3, 4] }) + `<p class="cap" style="margin:0">k8s/backup.yaml — CronJob labflow-pg-dump (excerpt) + a 1Gi PVC labflow-pg-backup</p>` +
    icards([
      ['clock', 'timeZone', 'Without it: the controller manager’s zone, usually not Vietnam time.', B],
      ['x', 'Forbid', 'No overlapping runs — cuongthai.com had two deploys race on 03/07/2026.', R],
    ], 1),
    yml(`              command: ["sh", "-c"]
              args:
                - |
                  set -eu
                  base="$BACKUP_DIR/labflow-$(date +%Y%m%d-%H%M%S)"
                  f="$base.dump"
                  g="$base.globals.sql"
                  pg_dump -Fc -f "$f.tmp"
                  pg_restore --list "$f.tmp" > /dev/null
                  pg_dumpall --globals-only -f "$g.tmp"
                  mv "$g.tmp" "$g"
                  mv "$f.tmp" "$f"
                  echo "OK $(basename "$f")"`, { sm: true, hl: [4, 8, 11, 12] }) +
    steps(['<code>set -eu</code>: stop at the first failing command', 'Write <code>.tmp</code>, rename only when everything is done', '<code>pg_restore --list</code> reads the table of contents — catches junk, <b>not</b> proof', 'No old copies deleted here ⇒ a real setup needs retention']), 'r46') },

  { t: 'pg_dump: one database, and a green Job can lie', body: two(
    cmp(['Needed to rebuild', 'pg_dump labflow', 'globals-only'], [
      ['Tables, data, indexes of labflow', '<span class="xanh">Yes</span>', 'No'],
      ['GRANT statements on tables', '<span class="xanh">Yes</span> (role must exist)', 'No'],
      ['Roles, password hashes, tablespaces', 'No', '<span class="xanh">Yes</span>'],
    ], { fs: 17, kw: 190, hm: ['#404040', B, O] }) +
    box('Without the globals file', 'Restore on a new server ⇒ every <code>GRANT … TO labflow_app</code> fails: <code>role "labflow_app" does not exist</code>. The globals file holds password hashes — guard it like the data.', 'do2'),
    icards([
      ['check', 'A · backup.yaml script, dump OK', 'exit 0 → Job <b>success</b> · <code>labflow-&lt;time&gt;.dump</code> (10 B) + <code>.globals.sql</code> (5 B)', G],
      ['warn', 'B · same script, connection lost', 'exit 1 → Job <b>failure</b> · only <code>labflow-&lt;time&gt;.dump.tmp</code> (5 B) left', O],
      ['fire', 'C · careless script, connection lost', 'exit 0 → Job <b>success</b> · <code>labflow.dump</code> (5 B): nicely named, <b>half a file</b>', R],
    ], 1) +
    `<p class="cap" style="margin:0"><code>node chay/k8s-5-3-postgres/03-script-sao-luu.mjs</code> — the real script in a real <code>sh</code>; pg_dump &amp; co. are fakes (full dump = 10 B). Output translated.</p>`) },

  { t: 'How much data you lose: RPO', body: `
<p style="margin:0;font-size:21px"><b>RPO</b> = data you accept losing, in time · <b>RTO</b> = time until it runs again. <span style="color:${G};font-weight:800">●</span> dump <span style="color:${R};font-weight:800">▼</span> disk lost, red bar = data lost.</p>
${rpo()}
${two(`<p class="cap" style="margin:0"><code>04-rpo.mjs [extra/backup-6h.yaml]</code> — a calculation, output translated; assumes the last dump is readable.</p>` +
    box('Never close to zero', 'A small RPO needs a <b>base backup + continuous WAL archiving</b> (PITR, 15.2) — what operators automate. WAL never replays onto a pg_dump file.', 'lam'),
    layers([
      { t: 'PVC', s: 'a dead Pod — not a DROP or a lost disk', i: 'db', mau: R },
      { t: 'Replica', s: 'one lost machine — copies deletes too', i: 'sync', mau: O },
      { t: 'Dump', s: 'an old point; the rest is lost', i: 'file', mau: B },
      { t: 'Base + WAL', s: 'nearly the moment before; rehearse it', i: 'shield', mau: G },
    ]).replace(/min-width:220px/g, ''), 'r46')}` },

  { t: 'Operators: CloudNativePG as an example', body: two(
    yml(`apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db
  namespace: bai-5-3
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    initdb:
      database: labflow
      owner: labflow`, { sm: true, hl: [2, 7] }) +
    box('Operator = CRD + controller', 'cnpg/cluster.yaml: <code>kind: Cluster</code> = a <b>PostgreSQL</b> cluster. A controller with know-how for one software keeps reality matching it (ch. 12).', 'lam'),
    `<p style="margin:0;font-weight:700;color:${N}">From these 14 lines the operator creates:</p>` +
    icards([
      ['pod', 'labflow-db-1, -2, -3', 'Pods + PVCs: one primary, two streaming replicas — <b>no StatefulSet</b>.', B],
      ['target', 'Service labflow-db-rw', 'Always the primary — the API writes here.', G],
      ['net', 'Services -ro and -r', '<b>ro</b>: replicas only · <b>r</b>: any member, for reads.', O],
      ['key', 'Secret labflow-db-app', 'The application account: username, password, uri.', N],
    ], 1)) },

  { t: 'When the primary dies — and where the copies live', body: two(
    failover() +
    `<p class="cap" style="margin:0">05-chon-ban-chinh.mjs (simulation, made-up LSNs, Vietnamese output translated). Even automatic failover can lose the last transactions.</p>` +
    cmp(['Placement', '1 node lost', '1 zone lost'], [
      ['All three on one node', '<span class="do">all lost</span>', '<span class="do">all lost</span>'],
      ['Three nodes, same zone', 'two left', '<span class="do">all lost</span>'],
      ['Three nodes, three zones', 'two left', 'two left'],
    ], { fs: 16.5, kw: 220, hm: ['#404040', O, B] }),
    layers([
      { t: 'StatefulSet', s: 'rebuilds the <b>same</b> Pod; waits for the old disk — or a human (5.2)', i: 'box', mau: N },
      { t: 'Operator', s: 'promotes a replica; <code>-rw</code> moves. The API must reconnect and retry', i: 'gear', mau: B },
      { t: 'Managed', s: 'provider fails over — only if the standby is enabled', i: 'cloud', mau: G },
    ]).replace(/min-width:220px/g, 'min-width:130px') +
    box('Pod anti-affinity', '<code>topologyKey</code> per node or zone. CNPG’s default is said to be only <i>preferred</i> (unverified — check your version, <code>get pods -o wide</code>).', '') +
    box('An operator is software too', 'Versions, bugs, upgrades, broad rights: official source, pinned version.', 'do2'), 'r46') },

  { t: 'Backup and point-in-time restore with the operator', body: `
${timeline([
    ['02:00', 'Base backup', 'stored outside the cluster'],
    ['02:00 → 14:59', 'WAL archived', 'every change as it comes'],
    ['15:00', 'Table deleted', 'the delete goes into WAL too'],
    ['Recovery', 'base + replay', 'stop just before 15:00'],
  ], { hl: [0, 1, 3], h: 214 })}
${two(yml(`apiVersion: postgresql.cnpg.io/v1
kind: ScheduledBackup
metadata:
  name: labflow-db-daily
  namespace: bai-5-3
spec:
  schedule: "0 0 2 * * *"
  cluster:
    name: labflow-db
  method: plugin`, { sm: true, hl: [7] }) + `<p class="cap" style="margin:0">cnpg/backup-plugin.yaml (excerpt) — also an ObjectStore and <code>isWALArchiver: true</code>. Barman Cloud Plugin (needs cert-manager).</p>`,
    yml(`  bootstrap:
    recovery:
      source: labflow-db
      recoveryTarget:
        targetTime: "2026-12-08 09:00:00+07"`, { sm: true, hl: [5] }) + `<p class="cap" style="margin:0">cnpg/recovery.yaml (excerpt) — builds a <b>new</b> cluster beside the old one. Not run (needs operator + storage).</p>` +
    box('Six fields, not five', 'The first field is <b>seconds</b>. Paste a CronJob schedule ⇒ wrong time. Rehearsals need their <b>own keys and storage</b> (cuongthai.com test junk hit the real R2 bucket, 10/10/2026).', 'do2'), 'r46')}` },

  { t: 'Managed service: the database outside the cluster', body: two(
    yml(`apiVersion: v1
kind: Service
metadata:
  name: labflow-db-managed
  namespace: bai-5-3
spec:
  type: ExternalName
  externalName: labflow.db.example.com`, { hl: [7, 8] }) + `<p class="cap" style="margin:0">cnpg/managed.yaml — a DNS alias; needs no operator.</p>` +
    box('An alias, not a proxy', 'ExternalName forwards <b>no traffic</b>. The TLS certificate carries the provider’s name — with <code>sslmode=verify-full</code> use that name, not the alias.', 'lam'),
    icards([
      ['cloud', 'The provider handles', 'Machines, disks, OS patches, automated backups and — if enabled — a standby (Cloud AWS 6.1–6.2).', G],
      ['money', 'You pay and accept limits', 'Billed by configuration; usually <b>no full superuser</b>, not every extension.', O],
      ['warn', '“Managed” ≠ “no worries”', 'You still choose retention, enable <b>deletion protection</b>, rehearse restores, watch disk + connections, check the data may live in that region.', R],
    ], 1), 'r46') },

  { t: 'So should you? A rule of thumb, not a standard', body: `
${cmp(['Project (program 06)', 'Advice'], [
    ['SWP391 project (demo)', 'Keep it simple: one Postgres (Compose/VPS) or managed; <b>sort out backups first</b>'],
    ['Small site, 1 VPS + Compose (assumed)', 'Same: keep it simple, backups first'],
    ['Company on K8s with a platform team', '<b>Operator</b> on Kubernetes is reasonable (still compare managed prices)'],
    ['Client demands on-premise', '<b>Operator</b> on Kubernetes is reasonable'],
    ['Small team on K8s, no Postgres skill', '<b>Managed service</b>'],
  ], { fs: 18, kw: 360, hm: ['#404040', B] })}
<p class="cap" style="margin:0"><code>node chay/k8s-5-3-postgres/06-chon.mjs</code> — the lesson’s own rule as code, nobody’s standard; Vietnamese output translated. Edit a project and argue with it.</p>
${two(`<p style="margin:0;font-weight:700;color:${N}">Answer all five before a real database goes in</p>` +
    steps(['Minutes of data you may lose (<b>RPO</b>), time down (<b>RTO</b>)?', 'Is the backup <b>outside</b> the cluster?', 'When was the last <b>test restore</b>, how long?']),
    steps(['Who is on call at 2 a.m. — can they read <code>pg_stat_replication</code>?', 'Disks fast and durable? Class allows expansion?']).replace('<span class="n">1</span>', '<span class="n">4</span>').replace('<span class="n">2</span>', '<span class="n">5</span>'))}` },

  { t: 'The attacker’s view and incidents close to home', body: `
${icards([
    ['net', 'DB exposed to the internet', 'NodePort/LoadBalancer “to connect from home” invites password scanners. Keep ClusterIP/headless; use <code>kubectl port-forward</code>.', R],
    ['shield', 'No wall inside the cluster', 'Any Pod can reach 5432 by default. NetworkPolicy blocks it (8.2).', O],
    ['file', 'A backup = all your data', 'Private storage, encryption, and a Job key that <b>cannot delete</b> old copies.', B],
    ['key', 'Reading the Secret = reading the DB', 'Limit who can read it with RBAC (8.1).', N],
  ], 2)}
${cmp(['Real cuongthai.com incident', 'What Kubernetes helps with', 'What it does not'], [
    ['18/08/2026: deploy died, <i>no space left on device</i>', 'A separate PVC keeps DB storage apart from build cache — if the class enforces size', 'A full PVC still stops Postgres; kind’s local-path ignores the size'],
    ['03/07/2026: schema lagged behind the new image', 'Migration as a one-off Job with a defined order', 'Two pipelines pushing at once still race'],
  ], { fs: 17, kw: 260, hm: ['#404040', G, R] })}` },

  { t: 'Try it on kind: back up, break, restore', body: two(
    cmp(['Step', 'What to check (reference — not run in the lesson)'], [
      ['1 · one Postgres', 'READY 1/1, PVC Bound, <code>count(*)</code> = 100'],
      ['2 · delete the Pod', 'log: <i>fast shutdown request</i>; same name, still 100'],
      ['3 · backup + drill', 'restored copy counts 100 after the <code>DELETE</code>'],
      ['4 · operator', 'one primary; Services -rw, -ro, -r; failover'],
    ], { fs: 17, kw: 165, hm: ['#404040', B] }) +
    box('This drill proves less than it seems', 'Same server ⇒ role labflow exists. A real drill: an <b>empty</b> server, globals first, then <code>createdb</code>, then the dump.', 'do2'),
    sh(`$ kubectl -n bai-5-3 create job sao-luu-tay \\
    --from=cronjob/labflow-pg-dump
$ kubectl -n bai-5-3 wait --for=condition=complete \\
    job/sao-luu-tay --timeout=120s
$ kubectl -n bai-5-3 logs job/sao-luu-tay
$ kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow \\
    -d labflow -c "DELETE FROM booking;"
$ kubectl apply -f \\
    chay/k8s-5-3-postgres/extra/restore-job.yaml
$ kubectl -n bai-5-3 wait --for=condition=complete \\
    job/labflow-pg-restore-drill --timeout=120s
$ kubectl -n bai-5-3 logs job/labflow-pg-restore-drill`, { title: 'reference — step 3, not run', sm: true }) +
    `<p style="margin:0;font-size:19px">Clean up: <code>kubectl delete namespace bai-5-3</code> — all lesson data is lost.</p>`) },

  { t: 'At work — and what one VPS does instead', body: two(
    `<p style="margin:0;font-weight:700;color:${N}">How companies do it</p>` +
    steps(['A <b>managed database</b> already there? Apps just connect out',
      'In-cluster: platform team + operator, changes via CI/GitOps',
      'Alerts: failed Job, <b>too long since the last success</b>, WAL not shipped, full disk, lagging replica',
      'Restores rehearsed and timed; the runbook names who fails over']),
    icards([
      ['server', 'cuongthai.com: one 6 GB VPS', 'A one-node cluster would not be safer — still one machine, one disk, plus a layer. Worth doing: dumps, copies off the machine, test restores, a disk alert (Deploy VPS 10.7, Docker 7.5).', B],
      ['check', 'An operator is worth it when', 'You already run multi-node K8s · need less downtime than one machine gives · someone can operate PostgreSQL.', G],
      ['user', 'Lecturer: “why not 3 copies?”', 'The demo needs no fault tolerance; the team put <b>backups and a working restore</b> first — a reasoned decision (lab 5.5).', O],
    ], 1), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'With a PVC, still need backups?', 'Yes: a PVC survives a dead Pod, not a dropped table or a lost disk. A replica copies the delete too.'],
    ['1–2 yrs', '3-replica StatefulSet = fault tolerant?', 'No: three identities and three disks. Replication and failover come from the DB software + an operator.'],
    ['1–2 yrs', 'Backup Job green every night — happy?', 'Not yet: script stops on errors? copy outside the cluster? periodic restore into a new place. Alert on the <b>age of the last success</b>.'],
    ['3+ yrs', 'Operator or managed for a new system?', 'RPO, RTO, data residency, extensions, on-call, cost. Cloud allowed + small team ⇒ managed; on-premise + platform team ⇒ operator.'],
  ], { kw: 120, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', 'A never-restored snapshot counted as a backup · “the Service will sync the data” · only checking file size · forgetting people cost · async failover “never loses data”.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>A one-member StatefulSet runs Postgres — with <b>no fault tolerance</b></li>
<li>Raising replicas creates <b>more empty databases</b>, not replication</li>
<li>PVC, replica and backup guard against <b>three different failures</b>; backups leave the cluster</li>
<li>Only a <b>real restore</b> proves a backup is usable</li>
<li>An operator automates replication, failover and WAL — you still understand and monitor it</li>
<li>Cloud allowed and nobody can run PostgreSQL ⇒ <b>managed</b> is usually safer</li>
</ul>
${box('Next', '<b>5.4 — Backups with Velero</b>: back up resources and volumes, rehearse a restore, and find where a green backup saves nothing.', 'lam')}` },
]);
