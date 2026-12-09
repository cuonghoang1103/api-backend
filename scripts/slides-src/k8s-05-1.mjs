/**
 * k8s-05-1 — Kubernetes · Chapter 5 · Lesson 5.1 "Volumes, PV and PVC" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s05-storage-and-stateful-apps.mjs › k8s-5-1-volume.
 * YAML = chép NGUYÊN từ bài (khối dài thì cắt đoạn liền mạch, ghi rõ "excerpt"). Output 01-doc-yaml chép nguyên (tiếng Anh sẵn).
 * Output mô phỏng 02-bind / 03-vong-doi / 04-wffc / 05-access / 06-kustomize in TIẾNG VIỆT ⇒ slide vẽ lại bằng bảng/hình tiếng
 * Anh theo đúng phần giải nghĩa của bài ("loại" = rejected, "đạt" = fits, "gắn được" = mounted, "BỊ CHẶN" = blocked…), ghi
 * nguồn. Lệnh trên cụm kind bài ghi "Not run in this lesson" ⇒ terminal nhãn "reference", KHÔNG kèm output.
 */
import { lamDeck, yml, sh, two, box, vsd, ic, icards, cmp, layers, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-05-1', code: 'K8S 5.1', title: 'Volumes, PV and PVC', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const ok = (t = '✓ fits') => `<span class="xanh">${t}</span>`, no = (t) => `<span class="do">✗ ${t}</span>`;

const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;

/* Bốn "tuổi thọ" của một tệp: thanh dài dần theo mốc mất dữ liệu. */
const lifetimes = () => {
  const W = 1110, H = 262, x0 = 300;
  const marks = [['container restart', 440], ['Pod leaves node', 630], ['disk reclaimed / broken', 830], ['cluster gone', 1030]];
  const rows = [
    ['Container writable layer', 440, R, 'lost when the container restarts'],
    ['emptyDir', 630, O, 'survives a crash, not a move off the node'],
    ['PersistentVolume', 830, B, 'independent of the Pod'],
    ['Backup stored elsewhere', 1080, G, 'lesson 5.4 — the only thing left'],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  marks.forEach(([t, x]) => {
    s += `<line x1="${x}" y1="22" x2="${x}" y2="${H - 6}" stroke="#bbb" stroke-width="1.6" stroke-dasharray="5 5"/>`;
    s += `<text x="${x}" y="15" text-anchor="middle" font-size="15" font-weight="700" fill="#777">${t}</text>`;
  });
  rows.forEach(([t, x2, m, d], i) => {
    const y = 34 + i * 56;
    s += `<text x="${x0 - 14}" y="${y + 27}" text-anchor="end" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
    s += `<rect x="${x0}" y="${y}" width="${x2 - x0}" height="40" rx="8" fill="${m}22" stroke="${m}" stroke-width="2.2"/>`;
    s += `<text x="${x0 + 14}" y="${y + 26}" font-size="17" fill="#333">${d}</text>`;
  });
  return s + '</svg>';
};

/* emptyDir = cái bàn chung của một tổ bếp: writer ghi /cache, reader đọc /input (readOnly). */
const kitchen = () => {
  const W = 640, H = 400;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs>${MK('kt')}</defs>
<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="18" fill="${G}0d" stroke="${G}" stroke-width="2.5"/>
${ic('pod', { x: 20, y: 16, s: 32, m: G })}
<text x="62" y="41" font-size="22" font-weight="800" fill="${G}">Pod labflow-scratch = the kitchen team</text>
<rect x="30" y="72" width="240" height="100" rx="12" fill="#fff" stroke="${B}" stroke-width="2.4"/>
<text x="150" y="112" text-anchor="middle" font-size="23" font-weight="800" fill="${B}">writer</text>
<text x="150" y="144" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">date &gt;&gt; tick.log</text>
<rect x="370" y="72" width="240" height="100" rx="12" fill="#fff" stroke="${B}" stroke-width="2.4"/>
<text x="490" y="112" text-anchor="middle" font-size="23" font-weight="800" fill="${B}">reader</text>
<text x="490" y="144" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">sleep 3600</text>
<rect x="120" y="258" width="400" height="74" rx="12" fill="#fff3c4" stroke="${O}" stroke-width="2.6"/>
<text x="320" y="290" text-anchor="middle" font-size="23" font-weight="800" fill="${N}">emptyDir "cache"</text>
<text x="320" y="318" text-anchor="middle" font-size="17" fill="#555">the shared table · sizeLimit: 50Mi</text>
<line x1="150" y1="174" x2="210" y2="252" stroke="${N}" stroke-width="3" marker-end="url(#kt)"/>
<text x="40" y="222" font-family="Menlo,monospace" font-size="17" fill="#333">/cache (rw)</text>
<line x1="430" y1="256" x2="480" y2="178" stroke="${N}" stroke-width="3" marker-end="url(#kt)"/>
<text x="478" y="228" font-family="Menlo,monospace" font-size="17" fill="#333">/input (ro)</text>
<text x="320" y="372" text-anchor="middle" font-size="18" fill="#444">container crash: table stays · team dismissed: table cleared</text>
</svg>`;
};

/* Thuê tủ đồ: Pod → PVC (trong namespace) ; PV, StorageClass, provisioner ở cấp cụm. */
const locker = () => {
  const W = 1110, H = 196;
  const bx = (x, y, w, h, m, t, s2, i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    (i ? ic(i, { x: x + 12, y: y + h / 2 - 14, s: 28, m }) : '') +
    `<text x="${x + (i ? 48 : w / 2)}" y="${y + h / 2 - 4}" ${i ? '' : 'text-anchor="middle"'} font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + (i ? 48 : w / 2)}" y="${y + h / 2 + 19}" ${i ? '' : 'text-anchor="middle"'} font-size="15" fill="#555">${s2}</text>`;
  const ar = (x1, y1, x2, y2, t, ty) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.8" marker-end="url(#lk)"/>` +
    (t ? `<text x="${(x1 + x2) / 2}" y="${ty}" text-anchor="middle" font-size="14.5" fill="${N}" font-weight="700">${t}</text>` : '');
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
<defs>${MK('lk')}</defs>
<rect x="2" y="2" width="430" height="${H - 4}" rx="16" fill="${B}0d" stroke="${B}" stroke-width="2" stroke-dasharray="8 6"/>
<text x="20" y="28" font-size="16" font-weight="800" fill="${B}">NAMESPACE bai-5-1</text>
<rect x="452" y="2" width="${W - 454}" height="${H - 4}" rx="16" fill="${O}0d" stroke="${O}" stroke-width="2" stroke-dasharray="8 6"/>
<text x="470" y="28" font-size="16" font-weight="800" fill="${N}">CLUSTER-SCOPED (no namespace)</text>
${bx(20, 60, 160, 76, G, 'Pod', 'claimName:', 'pod')}
${bx(250, 60, 166, 76, B, 'PVC', 'the rental slip', 'file')}
${bx(500, 60, 190, 76, O, 'PV', 'the actual locker', 'db')}
${bx(870, 40, 220, 64, N, 'StorageClass', 'the locker model', 'layers')}
${bx(870, 120, 220, 64, N, 'provisioner', 'really creates disks', 'gear')}
${ar(182, 98, 248, 98, 'points at', 88)}
<line x1="416" y1="98" x2="498" y2="98" stroke="${N}" stroke-width="3" marker-end="url(#lk)" marker-start="url(#lk)"/>
<text x="470" y="160" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">PVC ↔ PV: 1 : 1</text>
${ar(868, 152, 692, 112, '', 0)}<text x="790" y="166" text-anchor="middle" font-size="14.5" font-weight="700" fill="${N}">creates on demand</text>
<line x1="980" y1="104" x2="980" y2="118" stroke="${N}" stroke-width="2.4" marker-end="url(#lk)"/>
<text x="217" y="172" text-anchor="middle" font-size="16" fill="#444">The app never names a disk type.</text>

</svg>`;
};

/* WaitForFirstConsumer: đĩa tạo trước (Immediate) vs đợi Pod được xếp (WFFC) — vẽ lại kết quả 04-wffc. */
const wffc = () => {
  const W = 1110, H = 270;
  const row = (y, title, m, diskZone, verdict, vm, note) => {
    let s = `<text x="0" y="${y + 18}" font-size="20" font-weight="800" fill="${m}">${title}</text>`;
    s += `<text x="0" y="${y + 44}" font-size="15" fill="#555">${note}</text>`;
    ['zone-a', 'zone-b'].forEach((z, k) => {
      const x = 300 + k * 330;
      s += `<rect x="${x}" y="${y - 6}" width="310" height="104" rx="12" fill="#fafafa" stroke="#bbb" stroke-width="1.6" stroke-dasharray="6 5"/>`;
      s += `<text x="${x + 12}" y="${y + 14}" font-size="14" font-weight="700" fill="#888">${z.toUpperCase()}</text>`;
      s += ic('server', { x: x + 14, y: y + 26, s: 30, m: '#777' }) + `<text x="${x + 50}" y="${y + 48}" font-size="17" font-weight="700" fill="#555">node-${z.slice(-1)}</text>`;
      if (z === diskZone) s += ic('db', { x: x + 160, y: y + 22, s: 34, m: O }) + `<text x="${x + 200}" y="${y + 46}" font-size="16" font-weight="700" fill="${N}">disk</text>`;
      if (z === 'zone-b') s += ic('pod', { x: x + 240, y: y + 22, s: 34, m: vm }) + `<text x="${x + 222}" y="${y + 84}" font-size="14" fill="#555">Pod wants b</text>`;
    });
    s += `<rect x="970" y="${y + 14}" width="140" height="62" rx="10" fill="${vm}" stroke="${vm}"/>`;
    s += `<text x="1040" y="${y + 52}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${verdict}</text>`;
    return s;
  };
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
${row(14, 'Immediate', R, 'zone-a', 'Pod Pending', R, 'disk made first, in zone-a')}
${row(150, 'WaitForFirstConsumer', G, 'zone-b', 'on node-b', G, 'node picked first, then disk')}
</svg>`;
};

/* RWO + rollout: Recreate (nhả đĩa rồi tạo) vs RollingUpdate (tạo trước ⇒ kẹt) — vẽ lại 05-access. */
const rollout = () => {
  const W = 1110, H = 230;
  const panel = (x, title, m, oldGone, newOk, foot) => {
    let s = `<rect x="${x}" y="4" width="540" height="${H - 8}" rx="16" fill="${m}0d" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + 20}" y="34" font-size="21" font-weight="800" fill="${m}">${title}</text>`;
    s += `<rect x="${x + 20}" y="52" width="230" height="96" rx="10" fill="#fff" stroke="#999" stroke-width="1.6"/><text x="${x + 34}" y="74" font-size="14" font-weight="700" fill="#888">NODE-A</text>`;
    s += `<rect x="${x + 290}" y="52" width="230" height="96" rx="10" fill="#fff" stroke="#999" stroke-width="1.6"/><text x="${x + 304}" y="74" font-size="14" font-weight="700" fill="#888">NODE-B</text>`;
    s += ic('pod', { x: x + 40, y: 86, s: 34, m: oldGone ? '#bbb' : B }) + `<text x="${x + 82}" y="110" font-size="17" font-weight="700" fill="${oldGone ? '#aaa' : B}">${oldGone ? 'old Pod deleted' : 'old Pod keeps it'}</text>`;
    s += ic('pod', { x: x + 310, y: 86, s: 34, m: newOk ? G : R }) + `<text x="${x + 352}" y="110" font-size="17" font-weight="700" fill="${newOk ? G : R}">${newOk ? 'new: mounted' : 'new: BLOCKED'}</text>`;
    s += ic('db', { x: x + 255, y: 158, s: 30, m: O });
    s += `<text x="${x + 270}" y="${H - 18}" text-anchor="middle" font-size="16" fill="#333">${foot}</text>`;
    return s;
  };
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">
${panel(0, 'strategy: Recreate', G, true, true, 'update done, with a gap where no Pod serves')}
${panel(570, 'strategy: RollingUpdate', R, false, false, 'new Pod not Ready, old not deleted: stuck')}
</svg>`;
};

/* Vòng đời PV (dải ngang): Available → Bound → Released → (admin xoá claimRef) → Available ; Failed bên phải. */
const phases = () => {
  const W = 1110, H = 140;
  const bx = (x, m, t, s2, dash) => `<rect x="${x}" y="6" width="230" height="70" rx="12" fill="#fff" stroke="${m}" stroke-width="2.6"${dash ? ' stroke-dasharray="7 5"' : ''}/>` +
    `<text x="${x + 115}" y="37" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 115}" y="61" text-anchor="middle" font-size="16" fill="#555">${s2}</text>`;
  const ar = (d, m = N) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="2.8" marker-end="url(#ph)"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">
<defs>${MK('ph')}</defs>
${bx(2, G, '1 · Available', 'an empty locker')}
${bx(292, B, '2 · Bound', 'tied to a PVC')}
${bx(582, O, '3 · Released', 'PVC deleted, disk kept')}
${bx(876, R, '4 · Failed', 'automatic reclaim failed', true)}
${ar('M234,41 L288,41')}${ar('M524,41 L578,41')}
${ar('M697,78 C697,128 117,128 117,82')}
<rect x="300" y="100" width="220" height="30" rx="6" fill="#fff"/>
<text x="410" y="121" text-anchor="middle" font-size="16.5" font-weight="700" fill="${N}">admin removes claimRef</text>
<text x="990" y="112" text-anchor="middle" font-size="15.5" fill="#555">Recycle: deprecated</text>
</svg>`;
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Storage and stateful apps', bai: '5.1' }, [
  { cover: true, t: 'Volumes, PV and PVC', sub: 'A Pod can die at any moment —<br>so data has to live in a different object.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Pick the right <b>lifetime</b> for a file: container, emptyDir, PersistentVolume, backup</li>
<li>Request storage in a few lines with <b>PV, PVC and StorageClass</b></li>
<li>Explain why a PVC sits in <b>Pending</b> — and when that is perfectly normal</li>
<li>Read <b>access modes</b> correctly: “once” means one <i>node</i>, not one Pod</li>
<li>Know which <b>delete</b> destroys data for good, and how to get a Released PV back</li>
</ul>
${box('Builds on Docker 7.1–7.2', 'A volume outlives the container’s writable layer. Docker does that on <b>one machine</b>; this lesson adds many machines, Pods that move, and disks created automatically.', 'lam')}` },

  { t: 'A rollout, and every uploaded photo is gone', body: `
<p style="margin:0">SWP391: your team runs <b>LabFlow</b> on a cluster. Students upload photos of hand-over forms. You roll out a new version, the old Pod is replaced — and the photos vanish. <b>No error</b>: the new Pod simply starts from a clean image.</p>
${lifetimes()}
${box('Ask before choosing where to write', 'What does this file need to <b>outlive</b>? Uploaded photos must outlive every Pod and every rollout ⇒ a PersistentVolume (and a backup elsewhere).', '')}` },

  { t: 'Volume types you will meet', body: `
${cmp(['Volume type', 'Where the data lives', 'Use it for'], [
    ['emptyDir', 'On the node, created when the Pod is assigned to it', 'Temporary files, caches, sharing between two containers'],
    ['configMap, secret', 'Taken from a cluster object, mounted as files', 'Configuration and secrets (chapter 4)'],
    ['hostPath', 'A real directory of the node', 'Almost only infrastructure software'],
    ['persistentVolumeClaim', 'Storage requested through a PVC', 'Data that must outlive the Pod'],
  ], { fs: 21, kw: 250, hm: ['#404040', O, G] })}
${icards([
    ['clock', 'Short-lived', 'emptyDir: lives and dies with the <b>Pod</b> on its node.', O],
    ['file', 'From the API', 'configMap / secret: files generated from objects you know.', B],
    ['db', 'Long-lived', 'persistentVolumeClaim: built to <b>outlive the Pod</b>.', G],
  ], 3)}
${box('Two levels, declared separately', `<code>spec.volumes</code> (Pod level) says <b>which storage exists</b>; each container’s <code>volumeMounts</code> says <b>who sees it, and where</b>.`, 'lam')}` },

  { t: 'emptyDir: the shared table of one kitchen team', body: two(
    kitchen(),
    icards([
      ['check', 'A crash keeps it', 'The Pod stays on the node. When the Pod is removed from the node <b>for any reason</b>, the data is deleted permanently.', G],
      ['warn', 'sizeLimit caps it', 'A Pod using more can be <b>evicted</b> (pushed off the node) by the kubelet.', O],
      ['bolt', 'medium: Memory', 'tmpfs in RAM. Fast, but the files count against the writer’s <b>memory limit</b>.', B],
    ], 1), 'r64') },

  { t: 'The YAML: one volume, two mount points', body: `
${yml(`  containers:
    - name: writer
      image: busybox:1.36
      command: ["sh", "-c", "while true; do date >> /cache/tick.log; sleep 5; done"]
      volumeMounts:
        - name: cache
          mountPath: /cache`, { sm: true, hl: [7] })}
${two(yml(`    - name: reader
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: cache
          mountPath: /input
          readOnly: true
  volumes:
    - name: cache
      emptyDir:
        sizeLimit: 50Mi`, { sm: true, hl: [6, 7, 9, 10, 11] }) + `<p class="cap" style="margin:0">k8s/scratch-pod.yaml (excerpt: <code>spec.containers</code> + <code>spec.volumes</code> of Pod labflow-scratch)</p>`,
    box('Same name, two paths', 'Both containers mount the volume <code>cache</code>: writer at <code>/cache</code>, reader at <code>/input</code> with <code>readOnly: true</code>.', 'xanh') +
    box('Attacker’s view: hostPath', 'A writable hostPath on the node’s <code>/</code> lets a Pod read or change the <b>server’s files</b>. The docs say avoid it; Pod Security <b>baseline</b> forbids it (8.3).', 'do2'))}` },

  { t: 'PV, PVC, StorageClass: renting a locker', body: `
${locker()}
${two(yml(`apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: bai-5-1
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi`, { sm: true, hl: [8, 11] }) + `<p class="cap" style="margin:0">k8s/files.yaml — no <code>storageClassName</code> ⇒ default class</p>`,
    yml(`      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads`, { sm: true, hl: [4] }) +
    `<p class="cap" style="margin:0">same file, Deployment labflow-files — the Pod names the <b>PVC</b></p>` +
    steps(['Create the PVC — how much, how accessed', 'Find a fitting PV, or the class provisions one', '<b>Bound</b>: one PVC ↔ exactly one PV', 'Kubelet mounts it, then starts the container']), 'r46')}` },

  { t: 'Static provisioning: how a PVC finds a PV', body: two(
    `<p style="margin:0;font-size:21px">An admin creates PVs in advance — a row of lockers. A control loop pairs each new PVC with a PV that passes <b>all</b> of these:</p>` +
    steps(['same <code>storageClassName</code>', 'offers <b>every</b> requested access mode', 'capacity ≥ the request', 'same volumeMode, matches selector', 'not bound to another claim']) +
    `<p style="margin:0;font-size:20px">Several fit ⇒ the controller picks the <b>smallest</b>.</p>`,
    cmp(['Claim (static.yaml)', 'pv-small 1Gi', 'pv-medium 5Gi', 'pv-large 20Gi', 'Result'], [
      ['claim-db<br><span style="font-weight:400">3Gi · RWO · manual</span>', no('too small'), ok(), ok(), '<b>Bound pv-medium</b><br>gets 5Gi, asked 3Gi'],
      ['claim-shared<br><span style="font-weight:400">1Gi · RWX · manual</span>', no('no RWX'), no('taken (1:1)'), no('no RWX'), '<span class="do">Pending</span><br>no deadline'],
      ['claim-no-class<br><span style="font-weight:400">1Gi · RWO · ""</span>', no('other class'), no('taken (1:1)'), no('other class'), '<span class="do">Pending</span><br>"" = only class-less PVs'],
    ], { fs: 17, kw: 175, hm: ['#404040', B, B, B, G] }) +
    sh(`$ node chay/k8s-5-1-volume/02-bind.mjs`, { title: 'simulation 02 — not real Kubernetes' }) +
    `<p class="cap" style="margin:0">Vietnamese output translated (“loại” = rejected, “đạt” = fits). The surplus 2Gi of claim-db cannot be shared.</p>`, 'r37') },

  { t: 'Dynamic provisioning: build the locker on demand', body: `
${two(yml(`apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer`, { sm: true, hl: [6, 7] }) +
    box('kind’s default class: standard', 'local-path, <b>reclaimPolicy: Delete</b>, WaitForFirstConsumer. On kind 1Gi is <b>not a cap</b> — you can fill the node’s disk; cloud disks are real (AWS 4.3).', 'lam'),
    cmp(['Field', 'Meaning', 'If omitted'], [
      ['provisioner', 'Which program creates the disk', 'It is required'],
      ['reclaimPolicy', 'PVC deleted: <b>Delete</b> or <b>Retain</b> the disk', 'Delete'],
      ['volumeBindingMode', 'Provision now, or wait for the first Pod', 'Immediate'],
      ['allowVolumeExpansion', 'May the size be increased?', 'Not allowed'],
      ['parameters', 'Provisioner-specific (disk type…)', 'Provisioner defaults'],
    ], { fs: 17, kw: 195, hm: ['#404040', O, R] }), 'r46')}
${vsd(`<p style="margin:0;font-size:19px"><code>storageClassName: ""</code> = only hand-made PVs with <b>no class</b>; provisioning is <b>off</b>. An empty Helm value leaves the PVC waiting forever.</p>`,
      `<p style="margin:0;font-size:19px"><b>Line omitted</b> = the default class, provisioned for you. No need to choose? <b>Delete the line.</b> No default yet? Since 1.28 it is filled in later.</p>`,
      '✗ Trap: written as ""', '✓ Left out')}` },

  { t: 'WaitForFirstConsumer: know where the Pod runs first', body: `
<p style="margin:0;font-size:22px">A cloud disk lives in one <b>zone</b>; a local disk on one <b>node</b>. Make the disk before knowing where the Pod runs, and the two can end up apart — a locker rented in one district, your shift in another.</p>
${wffc()}
${two(yml(`nodes:
  - name: node-a
    zone: zone-a
  - name: node-b
    zone: zone-b
podNodeSelector:
  topology.kubernetes.io/zone: zone-b
volumeBindingMode: Immediate`, { sm: true, hl: [7] }),
    box('Trap: deleting a Pending PVC', 'With WFFC, a PVC no Pod uses is Pending <b>by design</b>. Read <code>kubectl describe pvc</code> Events first. Don’t set <code>nodeName</code> (bypasses the scheduler) — use nodeSelector.', 'do2') +
    `<p class="cap" style="margin:0">zones.yaml + simulation 04-wffc.mjs (Immediate deliberately picks the first zone) — Vietnamese output translated.</p>`, 'r46')}` },

  { t: 'Access modes: “once” means one node, not one Pod', body: `
${cmp(['Access mode', 'Short', 'Meaning'], [
    ['ReadWriteOnce', 'RWO', 'Mounted read-write by <b>one node</b>. Several Pods on that node can still share it.'],
    ['ReadOnlyMany', 'ROX', 'Many nodes mount it read-only.'],
    ['ReadWriteMany', 'RWX', 'Many nodes read and write. Needs storage that supports it, e.g. NFS.'],
    ['ReadWriteOncePod', 'RWOP', 'Exactly <b>one Pod</b> in the whole cluster. Stable since 1.29, CSI volumes only.'],
  ], { fs: 19, kw: 210, hm: ['#404040', O, B] })}
${two(cmp(['Program 05', 'pod-1 @node-a', 'pod-2 @node-a', 'pod-3 @node-b'], [
    ['RWO', ok('✓ mounted'), ok('✓ mounted'), no('blocked')],
    ['RWOP', ok('✓ mounted'), no('blocked'), no('blocked')],
    ['RWX', ok('✓ mounted'), ok('✓ mounted'), ok('✓ mounted')],
  ], { fs: 18, kw: 110, hm: ['#404040', G, G, R] }) +
    `<p class="cap" style="margin:0"><code>node chay/k8s-5-1-volume/05-access.mjs</code> — simulation; “gắn được” = mounted, “BỊ CHẶN” = blocked.</p>`,
    box('Not write protection', 'Modes match claims with volumes and decide <b>where</b> mounting is possible. Once mounted they do not stop writes (RWOP only limits the Pod count). For read-only, set <code>readOnly: true</code> in volumeMounts.', 'lam'), 'r64')}` },

  { t: 'RWO + RollingUpdate: the rollout that never ends', body: `
${rollout()}
${two(sh(`$ node chay/k8s-5-1-volume/05-access.mjs \\
    chay/k8s-5-1-volume/files-rolling.yaml`, { title: 'files.yaml copy: Recreate → RollingUpdate' }) +
    `<p class="cap" style="margin:0">files.yaml ships with <code>strategy: Recreate</code>. Simulation assumes a networked disk and the new Pod placed on node-b. Vietnamese output translated.</p>`,
    box('On a real cluster', 'New Pod stuck in <b>ContainerCreating</b> with a <b>Multi-Attach</b> event. Rare on kind: local-path pins the volume to one node. Recreate avoids the deadlock at the price of downtime; one disk per replica = <b>StatefulSet</b> (5.2).', 'do2'))}` },

  { t: 'Reclaim policy: which delete really destroys data', body:
    `<style>.pg .nd table.k8r th,.pg .nd table.k8r td{padding:3px 10px}</style><table class="k8-cmp k8r" style="font-size:17px"><tr><th style="background:#404040">Step (simulation 03)</th><th style="background:${R}" colspan="3">standard · Delete</th><th style="background:${G}" colspan="3">labflow-keep · Retain</th></tr>
<tr><td class="k8-k" style="background:#666">&nbsp;</td><td><b>PVC</b></td><td><b>PV</b></td><td><b>data</b></td><td><b>PVC</b></td><td><b>PV</b></td><td><b>data</b></td></tr>
${[
    ['1 · create PVC, no Pod', 'Pending', 'none', 'none', 'Pending', 'none', 'none'],
    ['2 · Pod scheduled, PV made', 'Bound', 'Bound', 'none', 'Bound', 'Bound', 'none'],
    ['3 · Pod writes a file', 'Bound', 'Bound', 'kept', 'Bound', 'Bound', 'kept'],
    ['4 · delete Pod', 'Bound', 'Bound', 'kept', 'Bound', 'Bound', 'kept'],
    ['5 · delete PVC', 'deleted', 'none', '<span class="do">none</span>', 'deleted', '<b>Released</b>', '<span class="xanh">kept</span>'],
    ['6 · new PVC wants this PV', '', '', '', 'Pending', 'Released', 'kept'],
    ['7 · admin removes claimRef', '', '', '', 'Pending', 'Available', 'kept'],
    ['8 · bind again', '', '', '', 'Bound', 'Bound', 'kept'],
  ].map((r) => `<tr><td class="k8-k" style="background:${B}">${r[0]}</td>${r.slice(1).map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>` +
    `<p class="cap" style="margin:0"><code>node chay/k8s-5-1-volume/03-vong-doi.mjs</code> — simulation, Vietnamese output translated (“còn/không” = kept/none, “đã xoá” = deleted). A Released PV accepts no new claim by itself.</p>` +
    phases() },

  { t: 'Keep a disk, then hand it back', body: two(
    sh(`$ kubectl -n bai-5-1 get pvc
$ kubectl patch pv TEN-PV \\
    -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
$ kubectl get pv TEN-PV`, { title: 'reference — BEFORE deleting the PVC' }) +
    box('The policy is copied once', 'The class’s reclaimPolicy is copied into the PV at provisioning. <code>labflow-uploads</code> came from <b>standard</b> ⇒ its PV stays <b>Delete</b>. Patch it while it is Bound.', '') +
    sh(`$ kubectl create namespace bai-5-1
$ kubectl patch pv TEN-PV --type=json \\
    -p '[{"op":"remove","path":"/spec/claimRef"}]'
$ kubectl apply -f chay/k8s-5-1-volume/extra/rebind-pvc.yaml
$ kubectl -n bai-5-1 get pvc labflow-ledger
$ kubectl get pv TEN-PV`, { title: 'reference — re-bind, only after Step 6', sm: true }),
    yml(`apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  storageClassName: labflow-keep
  volumeName: TEN-PV
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi`, { sm: true, hl: [7, 8] }) + `<p class="cap" style="margin:0">extra/rebind-pvc.yaml — <code>volumeName</code> = the exact locker number; class, mode and size must match.</p>` +
    box('Patch + apply back to back', 'Once Available, any fitting PVC of that class can grab it.', 'do2'), 'r64') },

  { t: 'Where you are in the cluster — and the big delete', body: `
${layers([
    { t: 'API server + etcd', s: 'Stores PVC, PV, StorageClass — records only; your data is not in there', i: 'server', mau: B },
    { t: 'Controller manager', s: 'The PV controller binds PVC ↔ PV and tracks the lifecycle', i: 'sync', mau: B },
    { t: 'Provisioner', s: 'Creates disks; usually a separate Pod — on kind in namespace <code>local-path-storage</code>', i: 'gear', mau: O },
    { t: 'Scheduler', s: 'Picks a node, taking into account where the volume can be attached', i: 'target', mau: O },
    { t: 'Kubelet + runtime', s: 'Mounts the volume on the node (the Linux mount of OS 9.5), then starts the container', i: 'box', mau: G },
  ])}
${two(box('Safety net: pvc-protection', 'Deleting a PVC a Pod still uses only moves it to <b>Terminating</b>. The latch only postpones: once the Pod is gone, the PVC is deleted.', 'lam'),
      box('kubectl delete namespace', 'The PVCs go with it, and so do the Pods holding the latch. With a <b>Delete</b> class the real disk is destroyed. Defences: Retain · limit who deletes (8.1) · backups.', 'do2'))}` },

  { t: 'Try it on kind: six steps', body: two(
    cmp(['Step', 'What to check (reference — not run in the lesson)'], [
      ['1 · apply -k', 'Both PVCs Bound; two PVs you never wrote — one Delete, one Retain'],
      ['2 · rollout restart', '<code>history.log</code> has two “start …” lines with two Pod names'],
      ['3 · find the files', '<code>docker exec TEN-NODE ls /var/local-path-provisioner</code>'],
      ['4 · two Pendings', '<code>lonely</code> waits for a consumer (normal) · <code>shared</code> RWX fails'],
      ['5 · emptyDir', 'touch fails (read-only); the recreated Pod has fresh timestamps'],
      ['6 · delete namespace', 'labflow-uploads’ PV disappears; labflow-ledger’s stays <b>Released</b>'],
    ], { fs: 17, kw: 170, hm: ['#404040', B] }),
    cmp(['Kind', 'Name', 'Scope'], [
      ['Namespace', 'bai-5-1', '<b>cluster</b>'],
      ['StorageClass', 'labflow-keep', '<b>cluster</b>'],
      ['PersistentVolumeClaim', 'labflow-ledger', 'bai-5-1'],
      ['PersistentVolumeClaim', 'labflow-uploads', 'bai-5-1'],
      ['Deployment', 'labflow-files', 'bai-5-1'],
      ['Pod', 'labflow-ledger', 'bai-5-1'],
    ], { fs: 15, hm: ['#404040', O, G] }) +
    sh(`$ node chay/k8s-5-1-volume/06-kustomize.mjs`, { title: 'real kubectl kustomize, no cluster needed', sm: true }) +
    `<p class="cap" style="margin:0">Output translated (“cấp cụm” = cluster-scoped). No PV listed: you wrote none.</p>`, 'r64') },

  { t: 'cuongthai.com: does one VPS need a PVC yet?', body: two(
    icards([
      ['server', 'Not yet', 'Docker Compose on one VPS: PostgreSQL on that disk, media on Cloudflare R2. A named volume is enough — there is no second node.', B],
      ['fire', '18/08/2026: no space left on device', 'Build cache grew to 7.6 GB on the disk holding PostgreSQL; a deploy died at 1.8 GB free. A separate block volume would isolate the DB — a local PVC would not.', R],
      ['cloud', 'Keep object storage', 'Don’t move R2/S3 files into a PVC to “go Kubernetes”. Stateless apps replicate easily (System Design 3.4).', G],
    ], 1),
    `<p style="margin:0;font-weight:700;color:${N}">How companies do it</p>` +
    steps(['A platform team defines a few <b>named StorageClasses</b>; app teams write PVCs in Git, reviewed like code',
      'Production data on a <b>Retain</b> class; dev and preview on Delete',
      'Alerts for nearly full volumes; sweeps for Released PVs and unused PVCs — idle disks are billed',
      'A PV is <b>not a backup</b>: restores are rehearsed (5.4)',
      'Production databases: managed service or operator (5.3)']), 'r46') },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'PV vs PVC vs StorageClass?', 'PV = real storage, cluster level; PVC = a request in a namespace, Pods point at it; StorageClass = how to provision. Mistake: “the PVC contains the data”.'],
    ['Fresher', 'A PVC is Pending. What now?', 'describe pvc, read Events; class exists / default? WFFC ⇒ look at the Pod; supported modes and sizes; provisioner logs.'],
    ['1–2 yrs', '3-replica Deployment on one RWO PVC?', 'Only if all three share a node. RWX for truly shared files, a StatefulSet for one disk each, or object storage.'],
    ['3+ yrs', 'Production namespace deleted — data?', 'Depends on the PV’s policy. Retain ⇒ Released: remove claimRef, new PVC with volumeName. Delete ⇒ only backups or snapshots remain.'],
  ], { kw: 120, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', 'Reading RWO as “one Pod” · deleting a Pending PVC without reading Events · treating a PV as a backup (Retain does not help when the disk breaks or the app writes bad data).', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>emptyDir</b> lives with the Pod; data that must live longer needs a <b>PVC</b></li>
<li>Pod → PVC, PVC ↔ PV one-to-one, StorageClass creates PVs</li>
<li>Omit <code>storageClassName</code> = default class; <code>""</code> turns provisioning off</li>
<li><b>WaitForFirstConsumer</b> keeps a PVC Pending until a Pod exists</li>
<li><b>RWO</b> is counted per node; exactly one Pod ⇒ <b>RWOP</b></li>
<li>Default <b>Delete</b>: deleting the PVC loses the disk — a PV never replaces a backup</li>
</ul>
${box('Next', '<b>5.2 — StatefulSets</b>: a fixed name, its own DNS record and its own PVC for every Pod.', 'lam')}` },
]);
