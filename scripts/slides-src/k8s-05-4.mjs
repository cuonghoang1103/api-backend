/**
 * k8s-05-4 — Kubernetes · Chapter 5 · Lesson 5.4 "Backups with Velero" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s05-storage-and-stateful-apps.mjs › k8s-5-4-sao-luu.
 * YAML = chép NGUYÊN từ bài (khối dài cắt đoạn liền mạch, ghi "excerpt"). Dòng annotation pre.hook…/command dài ~170 ký tự
 * không vừa khung ⇒ trình bày các annotation thành BẢNG key | value (giá trị chép nguyên), không sửa YAML.
 * Output 01 (tiếng Anh sẵn) chép nguyên; output 07 (kubectl + tar thật) chép nguyên, chỉ dịch các dòng tiếng Việt (có ghi).
 * Output 02/03/04/05/06 in TIẾNG VIỆT ⇒ vẽ lại bằng bảng/hình tiếng Anh theo phần giải nghĩa của bài ("SAO" = backed up,
 * "BỎ QUA" = skipped, "ổ mới RỖNG" = new EMPTY disk, "LỆCH/KHỚP" = mismatch/match, "bản dùng được" = usable backups,
 * "TẠO LẠI" = recreated…), ghi nguồn. Lệnh trên cụm kind bài ghi "Not run in this lesson" ⇒ terminal nhãn "reference",
 * KHÔNG kèm output. Mật khẩu/khoá: chỉ giá trị giả của bài (chi-de-hoc; minio/minio123 là tài khoản mẫu công khai của ví dụ).
 */
import { lamDeck, yml, sh, two, box, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-05-4', code: 'K8S 5.4', title: 'Backups with Velero', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const Y = '<span class="xanh">✓</span>', X = '<span style="color:#aaa">—</span>';

/* Chép từng tệp trong lúc app ghi (LỆCH) vs tạm dừng ghi (KHỚP) — vẽ lại 06-nhat-quan (tệp thật trên đĩa). */
const consistency = () => {
  const W = 1110, H = 226;
  const cell = (x, y, w, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="66" rx="10" fill="${m}12" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + w / 2}" y="${y + 28}" text-anchor="middle" font-size="18.5" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 52}" text-anchor="middle" font-size="16" fill="#444">${s2}</text>`;
  const ar = (x, y) => `<line x1="${x}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="${N}" stroke-width="2.6" marker-end="url(#cs)"/>`;
  const row = (y, label, m, cells, verdict, vm) => {
    let s = `<text x="0" y="${y + 28}" font-size="19" font-weight="800" fill="${m}">${label[0]}</text><text x="0" y="${y + 52}" font-size="15" fill="#555">${label[1]}</text>`;
    let x = 160;
    cells.forEach(([cm, t, s2], i) => { s += cell(x, y, 210, cm, t, s2); if (i < cells.length - 1) s += ar(x + 212, y + 33); x += 242; });
    s += `<rect x="${x - 4}" y="${y}" width="${W - x + 4}" height="66" rx="10" fill="${vm}"/><text x="${(x + W) / 2}" y="${y + 29}" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${verdict[0]}</text><text x="${(x + W) / 2}" y="${y + 53}" text-anchor="middle" font-size="16" fill="#fff">${verdict[1]}</text>`;
    return s;
  };
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('cs')}</defs>
${row(10, ['[1] copy live', 'app keeps writing'], R, [[B, 'copy stock file', 'in stock: 9'], [O, 'Bình borrows', 'app writes both files'], [B, 'copy loan list', 'on loan: 2']], ['9 + 2 = 11', 'MISMATCH'], R)}
${row(110, ['[2] freeze first', 'pre hook … post hook'], G, [[B, 'copy stock file', 'in stock: 9'], [O, 'Bình waits', 'write is held back'], [B, 'copy loan list', 'on loan: 1']], ['9 + 1 = 10', 'MATCH (= 10)'], G)}
<text x="555" y="216" text-anchor="middle" font-size="17" fill="#444">No file is corrupted — the two copies simply belong to <tspan font-weight="800">different moments</tspan>.</text>
</svg>`;
};

/* Số bản sao dùng được mỗi ngày lúc 09:00 (ttl 168 h, lịch 02:00): hỏng từ ngày 6 vs không hỏng — vẽ lại 05-lich. */
const retention = () => {
  const W = 540, H = 270, days = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const bad = [4, 5, 5, 5, 4, 3, 2, 1, 0, 0, 0], good = [4, 5, 6, 7, 7, 7, 7, 7, 7, 7, 7];
  const x0 = 34, bw = 20, step = 46, base = 210, sc = 24;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (let v = 0; v <= 7; v += 7) s += `<line x1="${x0 - 4}" y1="${base - v * sc}" x2="${W - 4}" y2="${base - v * sc}" stroke="#ddd" stroke-width="1.4"/><text x="${x0 - 10}" y="${base - v * sc + 5}" text-anchor="end" font-size="13" fill="#999">${v}</text>`;
  days.forEach((d, i) => {
    const x = x0 + i * step;
    s += `<rect x="${x}" y="${base - good[i] * sc}" width="${bw}" height="${good[i] * sc}" fill="${B}88"/>`;
    s += bad[i] ? `<rect x="${x + bw}" y="${base - bad[i] * sc}" width="${bw}" height="${bad[i] * sc}" fill="${R}"/>` : `<text x="${x + bw * 1.5}" y="${base - 6}" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">0</text>`;
    s += `<text x="${x + bw}" y="${base + 20}" text-anchor="middle" font-size="14" fill="#555">${d}</text>`;
  });
  s += `<text x="${W / 2}" y="${base + 44}" text-anchor="middle" font-size="14.5" fill="#555">day (checked at 09:00)</text>`;
  s += `<rect x="40" y="6" width="14" height="14" fill="${B}88"/><text x="60" y="18" font-size="14.5" fill="#333">every run OK</text>`;
  s += `<rect x="180" y="6" width="14" height="14" fill="${R}"/><text x="200" y="18" font-size="14.5" fill="#333">every run fails from day 6</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Storage and stateful apps', bai: '5.4' }, [
  { cover: true, t: 'Backups with Velero', sub: 'A green backup that restores an empty disk<br>is still data loss.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Install <b>Velero</b> on kind and back up a whole <b>namespace</b></li>
<li>Back up both the <b>resources</b> and the <b>data inside volumes</b> — and spot the kind trap</li>
<li>Use a <b>hook</b> so a database copy is consistent</li>
<li>Restore into a <b>drill namespace</b> and prove it worked</li>
<li>Name the places where a <b>green backup</b> will not save you</li>
</ul>
${box('Builds on Deploy VPS 10.4 + 10.7 · Docker 7.5', 'A backup counts only once you have <b>restored</b> it, and it must live <b>off the machine</b> (3-2-1). Here: the same discipline for a whole namespace.', 'lam')}` },

  { t: 'Paperwork and the cupboard: what you can lose', body: two(
    icards([
      ['file', 'The paperwork = resources', 'Deployment, Service, ConfigMap, Secret, PVC… held by the API server — the kitchen layout, contracts, menu.', B],
      ['db', 'The cupboard = volume data', 'The tab book, cash, ingredients. Paperwork with an empty cupboard: you reopen, but forgot every regular.', O],
    ], 1) + box('Velero', 'Open-source, runs in the cluster, backs up <b>both</b> into object storage (S3 style).', 'lam'),
    layers([
      { t: 'Manifests in Git', s: 'What you wrote. Nothing made by hand, no data', i: 'git', mau: N },
      { t: 'etcd snapshot', s: 'Every object of the cluster, no volume data; usually impossible on managed clusters', i: 'server', mau: O },
      { t: 'Velero', s: 'Objects via the API server, filtered by namespace/label — plus volume data if configured right', i: 'shield', mau: G },
      { t: 'The DB’s own tools', s: 'pg_dump, WAL, an operator (5.3) — understand the inside of the database', i: 'db', mau: B },
    ]).replace(/min-width:220px/g, 'min-width:180px') +
    `<p style="margin:0;font-size:19px">The four layers <b>complement</b> each other. etcd: <code>etcdctl snapshot save</code> / <code>etcdutl snapshot restore</code> — the cluster admin’s job.</p>`, 'r46') },

  { t: 'How Velero works', body: `
${icards([
    ['term', 'velero CLI', 'On your machine — it only creates objects.', N],
    ['layers', 'CRDs', 'Backup, Restore, Schedule, BackupStorageLocation.', B],
    ['gear', 'Velero server', 'A Pod running the controllers for those objects.', O],
    ['folder', 'node-agent', 'A DaemonSet reading files in volumes — only if enabled.', G],
  ], 4)}
${flow([
    { t: '1 · Backup object', s: 'sent to the API server', mau: N },
    { t: '2 · Controller lists', s: 'matching resources', mau: B },
    { t: '3 · Hooks + volumes', s: 'node-agent copies files', mau: O },
    { t: '4 · Upload', s: 'archive + data → bucket', mau: G },
    { t: '5 · Record result', s: 'Completed / Partially…', mau: R },
  ], { h: 116, fs: 18 })}
${box('Object storage is the source of truth', 'Velero syncs periodically: a backup in the bucket with no object in the cluster gets its object created. A <b>brand-new cluster</b> pointed at the old bucket can still see and restore the backups.', 'xanh')}` },

  { t: 'Where it stores, what it takes', body: two(
    yml(`apiVersion: velero.io/v1
kind: BackupStorageLocation
metadata:
  name: default
  namespace: velero
spec:
  provider: aws
  objectStorage:
    bucket: velero
  config:
    region: minio
    s3ForcePathStyle: "true"
    s3Url: http://minio.velero.svc:9000
  accessMode: ReadWrite`, { sm: true, hl: [13, 14] }) + `<p class="cap" style="margin:0">velero/location.yaml — created by <code>velero install</code>; read it to understand it. MinIO speaks S3, for learning.</p>`,
    yml(`apiVersion: velero.io/v1
kind: Backup
metadata:
  name: labflow-tay
  namespace: velero
spec:
  includedNamespaces:
    - bai-5-4
  snapshotVolumes: false
  ttl: 72h0m0s`, { sm: true, hl: [7, 8, 10] }) + `<p class="cap" style="margin:0">velero/backup.yaml — ttl defaults to 30 days; here 72 hours.</p>` +
    steps(['Filter with <code>--include-namespaces</code> (default *) and <code>--selector</code>',
      'Cluster-scoped objects follow <code>--include-cluster-resources</code>; a PV bound to a selected PVC still comes along',
      'Exclude one object for good: label <code>velero.io/exclude-from-backup=true</code>']), 'r46') },

  { t: 'Back up by namespace — not by label', body: two(
    `<style>.pg .nd table.k8t th,.pg .nd table.k8t td{padding:2px 9px}</style>` +
    cmp(['Object (16 in the simulated cluster)', 'namespace', 'selector'], [
      ['Namespace bai-5-4', Y, Y], ['ConfigMap labflow-config', Y, X], ['PVC labflow-uploads', Y, Y], ['Deployment labflow-files', Y, Y],
      ['Service + StatefulSet labflow-pg', Y, X], ['Pod labflow-files-…', Y, Y], ['PV of labflow-uploads', Y, Y], ['Pod labflow-pg-…', Y, X],
      ['PVC + PV data-labflow-pg-0', Y, X], ['PVC + PV dump-labflow-pg-0', Y, X], ['Secret labflow-pg (hand-made)', Y, X],
      ['nhom-khac/web-khac · ClusterRole', X, X],
    ], { fs: 15.5, hm: ['#404040', G, R] }).replace('class="k8-cmp"', 'class="k8-cmp k8t"') +
    `<p class="cap" style="margin:0"><code>02-chon.mjs</code> vs <code>02-chon.mjs --selector=app=labflow-files</code> — simulation; “SAO” = backed up (rows grouped).</p>`,
    `<div style="display:flex;gap:14px">${['14 / 16', '5 / 16'].map((v, i) => `<div style="flex:1;border-radius:12px;padding:12px;text-align:center;background:${[G, R][i]}14;border:2px solid ${[G, R][i]}"><div style="font-size:40px;font-weight:800;color:${[G, R][i]}">${v}</div><div style="font-size:18px">${['by namespace bai-5-4', 'with app=labflow-files'][i]}</div></div>`).join('')}</div>` +
    box('Trap: “the selector took the whole app”', 'A selector only sees objects <b>carrying the label</b>. The ConfigMap and the hand-made Secret carry none, so they fall out — although the app needs them. Back up by namespace; check with <code>velero backup describe &lt;name&gt; --details</code>.', 'do2') +
    `<p style="margin:0;font-size:18px">The simulation ignores ReplicaSets, ServiceAccounts, Events and plugin rules.</p>`, 'r64') },

  { t: 'Backing up volumes: two routes', body: `
${cmp(['', 'Volume snapshot', 'File System Backup (FSB)'], [
    ['Who does it', 'The storage system, via a provider plugin or CSI', '<b>node-agent</b> reads files, using Kopia'],
    ['Requires', 'A driver that supports snapshots', '<code>--use-node-agent</code> + a running Pod mounting the disk'],
    ['Copy lives', 'Usually inside the same storage system', 'In object storage'],
    ['On kind (local-path)', '<span class="do">Not usable</span>', '<span class="xanh">Works for local volumes</span>, not for hostPath'],
  ], { fs: 19, kw: 200, hm: ['#404040', B, G] })}
${two(sh(`$ velero backup create labflow-csi \\
    --include-namespaces bai-5-4 --snapshot-move-data`, { title: 'reference — cloud cluster with CSI snapshots, not run' }) +
    `<p style="margin:0;font-size:19px">CSI route (v1.19): <code>--features=EnableCSI</code> + one VolumeSnapshotClass labelled <code>velero.io/csi-volumesnapshot-class: "true"</code>. <code>--snapshot-move-data</code> moves the data to object storage.</p>`,
    box('FSB (beta in v1.19): opt-in by default', 'Only volumes named in the Pod annotation <code>backup.velero.io/backup-volumes</code> are copied. Opt-out: <code>--default-volumes-to-fs-backup</code>, exclusions via <code>backup-volumes-excludes</code>.', 'lam'))}` },

  { t: 'The kind trap: hostPath is skipped — with a warning', body: `
${cmp(['Volume', 'k8s/ (opt-in, volumeType: local)', 'extra/hong.yaml (broken)', 'k8s/ with opt-out'], [
    ['files · uploads', 'local: copied → <span class="xanh">files restored</span>', 'hostPath: <span class="do">SKIPPED</span> → <span class="do">new EMPTY disk</span>', 'copied → files restored'],
    ['files · cache', 'emptyDir: not selected → empty dir', 'not selected → empty dir', 'copied (useless cache)'],
    ['pg · data', 'local: not selected → <b>new empty disk</b>', 'hostPath: <span class="do">SKIPPED</span> → new EMPTY disk', '<span class="do">copied live</span> — dangerous'],
    ['pg · dump', 'local: copied → <span class="xanh">files restored</span>', 'not selected → <span class="do">new EMPTY disk</span>', 'copied → files restored'],
    ['pg · password', 'a Secret: backed up as an object, not as disk data', '', ''],
  ], { fs: 17, kw: 150, hm: ['#404040', G, R, O] })}
${two(`<p style="margin:0;font-size:19px">kind’s <b>local-path</b> makes <b>hostPath</b> PVs by default, and the v1.19 code skips them with only a warning line. Hence <code>volumeType: local</code> on every PVC of the lesson.</p>` +
    `<p class="cap" style="margin:0"><code>03-volume.mjs [extra/hong.yaml | --default-volumes-to-fs-backup]</code> — simulation, Vietnamese output translated.</p>`,
    box('Trap: “Completed” but the disk comes back empty', 'Skipped = warning, not error. With reclaimPolicy Delete the PV is provisioned <b>new and empty</b>; the Pod runs green, the files are gone. Read <b>Warnings</b>, check one <b>PodVolumeBackup</b> per volume, and always trial-restore.', 'do2'), 'r46')}` },

  { t: 'Copying while the app writes', body: `
<p style="margin:0;font-size:21px">FSB reads a <b>live</b> file system — the docs say it is less consistent than snapshots, and cluster backups are <b>not atomic</b>. Like counting stock while people still carry boxes out:</p>
${consistency()}
${two(sh(`$ node chay/k8s-5-4-sao-luu/06-nhat-quan.mjs`, { title: 'real files on disk, fixed order of copies and writes' }) +
    `<p class="cap" style="margin:0">Vietnamese output translated: “còn” = in stock, “đang mượn” = on loan, “LỆCH/KHỚP” = mismatch/match.</p>`,
    box('A database = thousands of related files', '<b>Never copy a running data folder directly.</b> Dump it first (a hook), or use the database’s own tools.', 'do2'))}` },

  { t: 'A pre hook dumps Postgres before the copy', body: `
<style>.pg .nd .st19 .steps>div{font-size:19px}.pg .nd table.k8h th,.pg .nd table.k8h td{padding:4px 10px}</style>
${cmp(['Pod annotation', 'Value (k8s/postgres.yaml)'], [
    ['backup.velero.io/backup-volumes', '<code>dump</code>'],
    ['pre.hook.backup.velero.io/container', '<code>postgres</code>'],
    ['pre.hook.backup.velero.io/command', `<code style="font-size:15px;word-break:break-all">'["/bin/sh", "-c", "pg_dump -U labflow -d labflow -Fc -f /dump/labflow.dump.tmp &amp;&amp; mv /dump/labflow.dump.tmp /dump/labflow.dump"]'</code>`],
    ['pre.hook.backup.velero.io/on-error', '<code>Fail</code>'],
    ['pre.hook.backup.velero.io/timeout', '<code>120s</code>'],
  ], { fs: 17, kw: 330, hm: ['#404040', B] }).replace('class="k8-cmp"', 'class="k8-cmp k8h"')}
<p class="cap" style="margin:0">Annotations of the StatefulSet’s Pod template, shown as a table (the command line is ~170 characters long). One recovery point per run — to-the-minute recovery still needs WAL archiving (PG 15.2).</p>
<div class="st19">${two(steps(['No shell by default ⇒ <code>&amp;&amp;</code> needs <code>["/bin/sh", "-c", "…"]</code>',
      'on-error defaults to Fail; timeout defaults to <b>30 s</b> — measure your dump',
      'Write <code>.tmp</code>, rename after: a half dump never overwrites a good one']),
    steps(['Local socket in the official image ⇒ no password needed',
      'The <b>data</b> disk is not backed up: restore ⇒ empty disk, then <code>pg_restore</code> from dump']).replace('<span class="n">1</span>', '<span class="n">4</span>').replace('<span class="n">2</span>', '<span class="n">5</span>'))}</div>` },

  { t: 'Schedules and retention: TTL deletes by age', body: two(
    yml(`apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-dem
  namespace: velero
spec:
  schedule: "CRON_TZ=Asia/Ho_Chi_Minh 0 2 * * *"
  useOwnerReferencesInBackup: false
  template:
    includedNamespaces:
      - bai-5-4
    snapshotVolumes: false
    ttl: 168h0m0s`, { sm: true, hl: [7, 13] }) +
    `<p class="cap" style="margin:0">velero/schedule.yaml — <code>CRON_TZ=</code> picks the zone; backups are named <code>labflow-dem-&lt;YYYYMMDDhhmmss&gt;</code>.</p>` +
    box('Garbage collection (hourly)', 'When ttl passes, it deletes the object, the files in storage and the snapshots — <b>whether or not newer runs succeeded</b>.', 'do2'),
    retention() +
    `<p class="cap" style="margin:0"><code>05-lich.mjs</code> vs <code>05-lich.mjs --hong-tu=99</code> — simulation, “bản dùng được” = usable backups. Day 12: <b>no usable backup left</b>.</p>` +
    box('Alert on age, not on failures alone', 'Alert on the <b>age of the latest successful backup</b>, far shorter than ttl. Daily schedule ⇒ up to ~24 h RPO.', 'xanh')) },

  { t: 'A restore is not a time machine', body: two(
    cmp(['In backup → live cluster now', 'policy none (default)', 'policy update'], [
      ['Namespace, PVC, Secret, Service, StatefulSet: same', 'no change', 'no change'],
      ['ConfigMap labflow-config: changed to 700 days', '<span class="do">skipped — live kept</span>', 'tries to patch it back'],
      ['Deployment labflow-files: deleted', '<span class="xanh">recreated</span>', '<span class="xanh">recreated</span>'],
      ['ConfigMap them-sau-khi-sao-luu: added later', '<span class="do">not deleted</span>', '<span class="do">not deleted</span>'],
    ], { fs: 17, kw: 290, hm: ['#404040', B, O] }) +
    `<p class="cap" style="margin:0"><code>04-restore.mjs [update]</code> — restore into the same namespace; simulation, Vietnamese output translated.</p>` +
    box('Non-destructive by default (v1.19)', 'Existing objects are <b>skipped</b>; objects created after the backup <b>stay</b>. Want “exactly as it was”? Restore into an <b>empty</b> place.', 'lam'),
    `<p style="margin:0;font-weight:700;color:${N}">Default order: foundation first</p>` +
    icards([
      ['layers', 'CRDs, Namespaces', 'then StorageClasses', N],
      ['db', 'PVs, PVCs', 'disks before the Pods that mount them', O],
      ['key', 'Secrets, ConfigMaps', 'what the Pods read at start', B],
      ['pod', 'Pods, ReplicaSets…', '…and Services last', G],
    ], 1), 'r64') },

  { t: 'The drill: restore into another namespace', body: two(
    yml(`apiVersion: velero.io/v1
kind: Restore
metadata:
  name: labflow-dien-tap
  namespace: velero
spec:
  backupName: labflow-tay
  namespaceMapping:
    bai-5-4: bai-5-4-thu
  existingResourcePolicy: none`, { sm: true, hl: [8, 9] }) + `<p class="cap" style="margin:0">velero/restore.yaml — the safest drill within one cluster</p>` +
    box('Whole cluster lost?', 'New cluster, Velero on the same bucket, BSL <b>ReadOnly</b>, wait for the sync, <code>velero restore create --from-backup &lt;name&gt;</code>. Same API versions, the right FSB repository password; NodePorts get new numbers.', 'lam'),
    steps(['Recreate Namespace, PVCs, Secrets, ConfigMaps — names rewritten by the mapping',
      'Create Pods with an extra <b>restore-wait</b> init container: waits for node-agent to copy files',
      'Main containers start: FSB disks full, others <b>empty</b>',
      'You <code>pg_restore</code>, count rows, open files — <b>only then</b> call it a pass']) +
    box('A restored copy clones the keys', 'Real Secrets and CronJobs come along — 10/10/2026 cuongthai.com tests with real R2 keys put junk in the production bucket. Drill isolated, fake the Secrets.', 'do2'), 'r46') },

  { t: 'The attacker’s view: a backup is the key to the cluster', body: two(
    sh(`$ kubectl kustomize chay/k8s-5-4-sao-luu/k8s  (kind/name only)
Namespace/bai-5-4
ConfigMap/labflow-config
Service/labflow-pg
PersistentVolumeClaim/labflow-uploads
Deployment/labflow-files
StatefulSet/labflow-pg

(archive below built by the lesson in Velero's layout, NOT by Velero)
$ tar -tzf ban-sao.tar.gz
resources/secrets/namespaces/bai-5-4/labflow-pg.json
data.password in the file: Y2hpLWRlLWhvYw==
base64-decoded           : chi-de-hoc`, { title: 'real kubectl + tar (program 07) — Vietnamese lines translated', sm: true, hl: [11, 13] }) +
    `<style>.pg .nd .f19 .o{font-size:19px;padding:7px 13px}</style><div class="f19" style="display:flex;flex-direction:column;gap:12px">` + box('GitLab, 31 January 2017', 'Primary data dir deleted; the daily pg_dump to S3 had been <b>failing silently</b>. A ~6 h old LVM snapshot saved them.', '') +
    box('Velero = cluster-admin', '<code>velero install</code> grants cluster-admin: whoever creates a Restore borrows it — RBAC on the velero ns (8.1).', 'do2') + '</div>',
    icards([
      ['eye', 'Bucket = Secrets', 'base64 is only an alphabet. Private bucket, encryption, a dedicated key.', R],
      ['key', 'FSB repo password', 'The default is shared: change it <b>before</b> the first backup. Volume data only.', O],
      ['trash', 'Ransomware hits backups', 'No key in the cluster may delete the bucket; pull a 2nd copy away.', B],
    ], 1), 'r64') },

  { t: 'Try it on kind: six steps', body: two(
    cmp(['Step', 'What to check (reference — not run in the lesson)'], [
      ['1 · MinIO + install', 'velero, node-agent, minio Running; BSL <b>Available</b>'],
      ['2 · app + data', 'all three PVCs show a <b>LOCAL</b> path, none under HOSTPATH'],
      ['3 · back up', 'Completed, two PodVolumeBackups, Errors 0, grep hostpath empty'],
      ['4 · drill restore', 'slip file right; after <code>pg_restore</code> count = 100 — time it (RTO)'],
      ['5 · “real” incident', 'delete ns, BSL ReadOnly, restore <code>cuu-ho</code>, back to ReadWrite'],
      ['6 · schedule', '<code>labflow-dem-&lt;timestamp&gt;</code> Completed; wait for 02:00 too'],
    ], { fs: 16.5, kw: 165, hm: ['#404040', B] }),
    sh(`$ kubectl apply -f \\
    examples/minio/00-minio-deployment.yaml
$ velero install --provider aws \\
  --plugins velero/velero-plugin-for-aws:v1.15.0 \\
  --bucket velero --secret-file ./credentials-velero \\
  --use-volume-snapshots=false --use-node-agent \\
  --backup-location-config region=minio,\\
s3ForcePathStyle="true",s3Url=http://minio.velero.svc:9000 \\
  --wait
$ velero backup-location get`, { title: 'reference — step 1, not run', sm: true }) +
    box('The example MinIO is a toy', 'Images tagged latest, data in <b>emptyDir</b>: delete the MinIO Pod and every backup is gone. Plugin v1.15.x pairs with Velero v1.19.x.', 'do2'), 'r46') },

  { t: 'At work — and when you do NOT need Velero', body: two(
    `<p style="margin:0;font-weight:700;color:${N}">How companies do it</p>` +
    steps(['Velero, BSLs, Schedules in Git, installed via Helm/GitOps (7.2)',
      'Backup storage in <b>another account or region</b>, very narrow delete rights',
      'Each namespace has an RPO/RTO and an owner; dev may skip backups',
      'Alerts: PartiallyFailed/Failed, rising Warnings, <b>too long without Completed</b>',
      'Timed drills into an isolated cluster; Restore is the on-call’s right']),
    icards([
      ['server', 'cuongthai.com: nothing to back up here', 'Docker Compose on one VPS — no Kubernetes resources. Its checklist: Compose + nginx in Git, Postgres dumped and copied off the machine, a separate copy of secrets, a plan for R2.', B],
      ['fire', '18/08/2026: no space left on device', 'Never keep your only backup on that same disk.', R],
      ['check', 'Velero is worth it when', 'You run a cluster · it holds what Git cannot rebuild (data disks, operator objects) · someone gets the alert. A kind project with fake data: learn restoring only (lab 5.5).', G],
    ], 1), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'Manifests are in Git — why back up?', 'Git keeps what I declared — not volume data, hand-made Secrets or objects created at run time. Mistake: “we have replicas”.'],
    ['1–2 yrs', 'Velero vs an etcd snapshot?', 'etcd: whole state store, whole cluster to a point, no volume data, impossible on EKS/GKE. Velero: via the API, per namespace, portable, volumes.'],
    ['1–2 yrs', 'Restore Completed, broken config still runs?', 'Existing objects are skipped by default. Restore into an empty namespace, or consider <code>--existing-resource-policy=update</code>.'],
    ['3+ yrs', 'Design backups for a cluster with a DB.', 'Layers: DB tools (WAL, base backups) off-cluster · Velero for resources + file volumes · GitOps for apps · drills against RPO/RTO.'],
  ], { kw: 120, fs: 20, hm: ['#404040', O, G] }) + box('Common mistakes', '“An etcd snapshot contains the Postgres data” · “a restore rewinds the namespace” · naming tools without saying <b>how you prove a restore works</b>.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Velero backs up <b>resources</b> via the API server; <b>volume data</b> needs its own setup</li>
<li>On kind default disks are <b>hostPath</b> — FSB skips them with only a warning</li>
<li>Copying a writing app is inconsistent: <b>dump through a hook</b> or use DB tools</li>
<li>A restore neither overwrites nor deletes — <b>not a rewind button</b></li>
<li>TTL removes old backups while new runs fail — alert on the <b>age of the latest good one</b></li>
<li>Backups contain Secrets: protect the bucket like the cluster, and <b>always trial-restore</b></li>
</ul>
${box('Next', '<b>5.5 — Lab</b>: the chapter 5 LabFlow milestone — storage, a database and a restore you have actually rehearsed.', 'lam')}` },
]);
