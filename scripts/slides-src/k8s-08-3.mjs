/**
 * k8s-08-3 — Kubernetes · Chapter 8 · Lesson 8.3 "Pod Security Standards" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s08-security.mjs › k8s-8-3-pod-security.
 * Output 01-sinh (kubectl label --local / create --dry-run=client thật) chép nguyên. Chương trình 02–08 in TIẾNG VIỆT (đạt/lỗi,
 * chạy, HỎNG/ghi được, nhận/cảnh báo/TỪ CHỐI, còn N lỗi) ⇒ slide vẽ lại thành bảng/hình tiếng Anh đúng từng dòng (3 câu lỗi
 * kubelet tiếng Anh của chương trình 05 giữ nguyên chữ). Khối CapBnd/CapEff là MINH HOẠ của bài (không phải output) ⇒ ghi rõ.
 * Lệnh trên cụm kind bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, yml, sh, sql, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-08-3', code: 'K8S 8.3', title: 'Pod Security Standards', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const pass = '<span class="xanh">passes</span>', v = (n) => `<span class="do">${n} violations</span>`;

/* Bậc thang chương trình 03: thêm từng thiết lập, đếm lỗi restricted còn lại. */
const stairs = () => {
  const W = 540, H = 330, rows = [
    ['nothing fixed', 4], ['+ runAsNonRoot, runAsUser 1000', 3], ['+ seccompProfile RuntimeDefault', 2],
    ['+ allowPrivilegeEscalation: false', 1], ['+ capabilities drop ALL', 0]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([t, n], i) => {
    const y = 6 + i * 52, w = 64 + n * 40, m = n ? (n > 2 ? R : O) : G;
    s += `<text x="0" y="${y + 28}" font-size="16" font-weight="700" fill="#333">${t}</text>`;
    s += `<rect x="290" y="${y + 6}" width="${w}" height="34" rx="7" fill="${m}22" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${290 + w - 10}" y="${y + 29}" text-anchor="end" font-size="17" font-weight="800" fill="${m}">${n ? `${n} left` : '0 ✓'}</text>`;
  });
  s += `<rect x="0" y="272" width="540" height="54" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>`;
  s += `<text x="270" y="294" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">readOnlyRootFilesystem set? NOT YET</text>`;
  s += `<text x="270" y="316" text-anchor="middle" font-size="15.5" fill="#444">— and it still passes restricted</text>`;
  return s + '</svg>';
};

/* Đĩa gốc chỉ đọc + emptyDir /tmp ghi được. */
const roDisk = () => {
  const W = 540, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="2" y="2" width="536" height="246" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2"/>`;
  s += ic('box', { x: 16, y: 12, s: 26, m: B }) + `<text x="50" y="32" font-size="18" font-weight="800" fill="${B}">container api (UID 1000)</text>`;
  s += `<rect x="18" y="48" width="320" height="186" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>`;
  s += ic('lock', { x: 28, y: 58, s: 26, m: R }) + `<text x="62" y="78" font-size="17" font-weight="800" fill="${R}">/  image filesystem</text>`;
  s += `<text x="62" y="98" font-size="14.5" fill="#555">readOnlyRootFilesystem: true</text>`;
  [['/app  (your code)', 132], ['/home/node', 166], ['/usr/bin  (tools)', 200]].forEach(([t, y]) => {
    s += `<rect x="36" y="${y - 20}" width="284" height="28" rx="6" fill="#fff" stroke="#e3a59c"/><text x="48" y="${y}" font-family="Menlo,monospace" font-size="14.5" fill="#333">${t}</text><text x="310" y="${y}" text-anchor="end" font-size="13" font-weight="700" fill="${R}">EROFS</text>`;
  });
  s += `<rect x="354" y="48" width="170" height="186" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2"/>`;
  s += ic('folder', { x: 368, y: 60, s: 26, m: G }) + `<text x="402" y="80" font-family="Menlo,monospace" font-size="18" font-weight="800" fill="${G}">/tmp</text>`;
  s += `<text x="368" y="116" font-size="15" fill="#333">emptyDir volume</text><text x="368" y="140" font-size="15" fill="#333">sizeLimit: 64Mi</text>`;
  s += `<text x="368" y="176" font-size="15" font-weight="700" fill="${G}">writable ✓</text><text x="368" y="204" font-size="13.5" fill="#555">gone with the Pod</text>`;
  return s + '</svg>';
};

const chip = (t, bad) => `<span style="display:inline-block;margin:3px 4px;padding:3px 10px;border-radius:7px;font:700 15.5px Menlo,monospace;border:1.6px solid ${bad ? R : B};background:${bad ? '#fdf0ee' : '#eef4fa'};color:${bad ? R : '#245077'}">${t}</span>`;

export const slides = lamDeck({ chuong: 'Chapter 8 — Security', bai: '8.3' }, [
  { cover: true, t: 'Pod Security<br>Standards', sub: 'A Pod should hold only the privileges it needs —<br>and the cluster should refuse one that asks for more.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Run an app as a <b>non-root</b> user — and pass the kubelet’s check</li>
<li>Lock the disk <b>read-only</b>, drop spare <b>capabilities</b>, forbid escalation</li>
<li>Know the three levels: <b>privileged · baseline · restricted</b></li>
<li>Add <b>one label</b> so a namespace refuses dangerous Pods by itself</li>
<li>Diagnose “applied fine, but no Pod” after hardening</li>
</ul>
${box('Already covered', 'Docker 6.4 / 7.4 (non-root, read-only root) and Operating Systems 9.7 (capabilities) taught the Linux side. Here: how to <b>declare</b> it in Kubernetes and make a whole namespace <b>obey</b>.', 'lam')}` },

  { t: 'A container is not a virtual machine', body: `
${layers([
      { t: 'Your code + libraries', s: 'where a flaw usually appears first', i: 'file', mau: B },
      { t: 'The process user', s: 'without root, only ordinary rights', i: 'user', mau: G },
      { t: 'Capabilities + seccomp', s: 'fewer special actions, fewer kernel calls', i: 'key', mau: O },
      { t: 'The container wall', s: 'privileged, hostPath, hostPID, hostNetwork punch holes', i: 'shield', mau: N },
      { t: 'The node’s shared kernel', s: 'reach it ⇒ reach every Pod on the node', i: 'cpu', mau: R },
    ])}
${two(box('Picture it', 'Several kitchen teams rent one building: own partitions, shared foundation and wiring. <b>root</b> (UID 0) holds the master key — one gap in a partition and the master key goes very far.', 'lam'),
    cmp(['securityContext', 'Where'], [
      ['<code>spec.securityContext</code>', 'whole Pod (e.g. <b>fsGroup</b>)'],
      ['<code>containers[*].securityContext</code>', 'one container — <b>wins</b> if both set'],
      ['container only', 'capabilities, privileged, allowPrivilegeEscalation, readOnlyRootFilesystem'],
    ], { fs: 16.5, kw: 200, hm: ['#404040', B] }), 'r46')}` },

  { t: 'The three levels of the Pod Security Standards', body: `
${cmp(['Level', 'Meaning', 'Forbids / requires', 'Used for'], [
    ['privileged', 'No restrictions', 'Nothing', 'System components: network software, node log collectors'],
    ['baseline', 'Blocks known privilege escalations', 'No privileged, hostNetwork/PID/IPC, hostPath, hostPort, unusual added capabilities, Unconfined seccomp…', 'Ordinary apps, the first step'],
    ['restricted', 'Current hardening practice', 'baseline + non-root, allowPrivilegeEscalation: false, drop ALL, choose seccomp, some volume types only', 'Your apps in production'],
  ], { fs: 18, kw: 130, hm: ['#404040', B, O, G] })}
${two(box('The common mix-up', '<b>baseline forbids bad things</b> — declaring nothing passes. <b>restricted requires good things</b> — declaring nothing fails.', 'do2'),
      icards([['book', 'Defined by the Kubernetes project', 'You do not invent your own list — you pick a level.', B]], 1))}` },

  { t: 'About the worst Pod possible', body: two(
    yml(`spec:
  hostNetwork: true
  hostPID: true
  containers:
    - name: c
      image: busybox:1.36
      command: ["sleep", "3600"]
      securityContext:
        privileged: true
      volumeMounts:
        - name: node-root
          mountPath: /node
  volumes:
    - name: node-root
      hostPath:
        path: /`, { sm: true, hl: [2, 3, 9, 16] }) + `<p class="cap" style="margin:0">nguy-hiem.yaml (spec). <b>Do not run it</b> on any cluster you care about: it mounts the node’s whole disk.</p>`,
    cmp(['File (program 02)', 'privileged', 'baseline', 'restricted'], [
      ['nguy-hiem.yaml', pass, v(4), v(9)],
      ['ngay-tho.yaml', pass, pass, v(4)],
      ['root-bi-chan.yaml', pass, pass, pass],
      ['da-siet.yaml', pass, pass, pass],
    ], { fs: 16.5, kw: 160, hm: ['#404040', G, O, R] }) +
    box('nguy-hiem.yaml at baseline', '<code>hostNetwork: true</code> · <code>hostPID: true</code> · volume node-root: <code>hostPath</code> · c: <code>privileged: true</code>', 'do2') +
    box('Remember root-bi-chan', 'It passes <b>all three</b> levels — and still cannot run (next slides). <span class="nho">(Simulation, ' + TR + '.)</span>', 'lam'), 'r46') },

  { t: 'No root: runAsNonRoot vs runAsUser', body: two(
    icards([
      ['user', 'runAsUser — an order', 'Run with this user number, whatever the image says.', B],
      ['door', 'runAsNonRoot — a gate', 'If it would run as UID 0, <b>or that cannot be verified</b>, do not start.', R],
      ['list', 'runAsGroup', 'Group number. Omitted ⇒ group 0 (root).', O],
      ['folder', 'fsGroup', 'Lets non-root use a volume (the 0400 Secret of 4.5).', G],
    ], 1),
    yml(`spec:
  securityContext:
    runAsNonRoot: true
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: c
      image: node:22-alpine
      command: ["sleep", "3600"]
      securityContext:
        allowPrivilegeEscalation: false
        capabilities:
          drop: ["ALL"]`, { hl: [3, 8] }) + `<p class="cap" style="margin:0">root-bi-chan.yaml (spec, ns bai-8-3-chat) — passes restricted, sets no runAsUser.</p>` +
    box('Catch', '<code>node:22-alpine</code> sets no USER ⇒ runs as root. Admission reads only YAML, never the image ⇒ lets it in.', 'do2'), 'r46') },

  { t: 'Two gates: admission, then the kubelet', body: `
${flow([
    { t: 'Gate 1 · admission', s: 'YAML only — fail ⇒ no Pod', mau: B },
    { t: 'Gate 2 · kubelet', s: 'knows the image user', mau: O },
    { t: 'Runtime · kernel', s: 'call without permission fails', mau: R },
  ], { h: 106, fs: 19 })}
${cmp(['Image USER', 'Manifest sets', 'kubelet result (program 05)'], [
    ['none', '(nothing)', '<span class="xanh">runs</span> (nobody checks)'],
    ['none', 'runAsNonRoot=true', '<span class="do">container has runAsNonRoot and image will run as root</span>'],
    ['USER node', 'runAsNonRoot=true', '<span class="do">container has runAsNonRoot and image has non-numeric user (node), cannot verify user is non-root</span>'],
    ['USER 1000', 'runAsNonRoot=true', '<span class="xanh">runs with UID 1000</span>'],
    ['USER node', 'runAsNonRoot=true runAsUser=1000', '<span class="xanh">runs with UID 1000</span>'],
    ['none', 'runAsNonRoot=true runAsUser=0', '<span class="do">container’s runAsUser breaks non-root policy</span>'],
  ], { fs: 16, kw: 110, hm: ['#404040', B, O] })}
<p class="cap" style="margin:0">Gate 2 failing ⇒ the Pod exists but STATUS is <b>CreateContainerConfigError</b>. Simulation of kubelet’s verifyRunAsNonRoot — the three English errors are copied from the kubelet source; other lines translated.</p>` },

  { t: 'Trap: “my Dockerfile already says USER node”', body: two(
    box('Why it is refused', 'With <code>runAsNonRoot: true</code> the kubelet needs a <b>number</b> to know it is not UID 0. It cannot verify the word <code>node</code>. Fix either way: <code>USER 1000</code> in the Dockerfile, or <code>runAsUser: 1000</code> in the manifest (the official Node image’s node user has UID 1000).', 'do2') +
    sql(`FROM node:22-alpine
WORKDIR /app
COPY . .
USER 1000
CMD ["node", "server.js"]`, { lang: 'dockerfile', hl: [4] }) + `<p class="cap" style="margin:0">The fixed Dockerfile — not run in the lesson (needs Docker).</p>`,
    icards([
      ['file', 'Leave the code owned by root', '<code>COPY . .</code> ⇒ root owns the files; UID 1000 only reads them. <code>--chown=1000:1000</code> would let an intruder rewrite your code.', N],
      ['folder', 'chown only what is written', 'e.g. <code>RUN mkdir -p uploads && chown 1000:1000 uploads</code> before <code>USER</code>.', G],
      ['door', 'Must listen on port 80?', 'Do not. Listen on 3000 / 8080; the Service maps 80 to it. Users see no difference.', B],
    ], 1), 'r46') },

  { t: 'Capabilities: take keys off the ring', body: two(
    `<p style="margin:0;font-size:19.5px">A <b>capability</b> is one piece of root’s power: <code>NET_ADMIN</code> configures networking, <code>SYS_ADMIN</code> covers a huge set. Names are written <b>without</b> <code>CAP_</code>. Standard: <code>drop: ["ALL"]</code>, add back only what is needed — restricted allows only <code>NET_BIND_SERVICE</code>.</p>` +
    `<div class="tcap" style="margin-top:6px">Program 06 · CapEff 00000000a80425fb → 14 capabilities (bits 0–31)</div><div>` +
    ['CHOWN', 'DAC_OVERRIDE', 'FOWNER', 'FSETID', 'KILL', 'SETGID', 'SETUID', 'SETPCAP', 'NET_BIND_SERVICE', 'NET_RAW', 'SYS_CHROOT', 'MKNOD', 'AUDIT_WRITE', 'SETFCAP'].map((x) => chip(x, x === 'NET_RAW')).join('') +
    `</div><p style="margin:0;font-size:19px">A sample seen in a root container with default settings. <b class="do">NET_RAW</b> (craft raw packets) is in it — <code>drop: ["ALL"]</code> takes it away. CapEff <code>0000000000000000</code> → 0.</p>`,
    sh(`securityContext: runAsUser 1000, drop ["ALL"], add ["NET_BIND_SERVICE"]
CapBnd  0000000000000400   may hold NET_BIND_SERVICE
CapEff  0000000000000000   but holds nothing right now
listen(80)                 usually refused: EACCES`, { title: 'illustration from the lesson — not program output', sm: true }) +
    box('Non-root + add is usually not enough', '<b>CapBnd</b> = upper limit, <b>CapEff</b> = usable now. With UID ≠ 0 an added capability lands in CapBnd, not CapEff. Some runtimes lower the low-port threshold — do not rely on it; listen on a high port.', 'lam') +
    box('Standard recipe', '<code>drop: ["ALL"]</code>, then add back only what is really needed — restricted permits only <code>NET_BIND_SERVICE</code>.', 'xanh'), 'r46') },

  { t: 'Escalation and seccomp: two companion settings', to: true, body: `
${icards([
    ['shield', 'allowPrivilegeEscalation: false', 'A child process cannot gain more privileges than its parent (Linux <b>no_new_privs</b>) — a setuid program can no longer turn you into root. Default is <b>true</b>.', R],
    ['list', 'seccompProfile: RuntimeDefault', 'The runtime’s default <b>allow-list</b> filter on kernel calls: listed calls pass, others are refused; some pass only under conditions.', B],
  ], 2)}
${flow([
    { t: 'process', s: 'system call', mau: N },
    { t: 'seccomp filter', s: 'on the allow list?', mau: O },
    { t: 'kernel', s: 'only allowed calls reach it', mau: G },
  ], { h: 110, fs: 21 })}
${box('Declare nothing?', 'If the kubelet has not enabled a seccomp default, the container runs with <b>no filter</b> at all.', 'do2')}` },

  { t: 'A read-only root filesystem', body: two(
    roDisk() + box('The most important point of the lesson', '<code>readOnlyRootFilesystem</code> is <b>not part of any level</b>. A restricted namespace still accepts a writable disk — require it in CI or with a policy tool (8.4).', 'do2'),
    cmp(['Program 07 (real run, chmod 555 folder)', 'Result'], [
      ['UID not 0?', 'true'],
      ['write next to the source (app/cache.json)', '<span class="do">FAILED</span>, error.code = EACCES'],
      ['write to the temp folder (tmp/cache.json)', '<span class="xanh">written</span>'],
    ], { fs: 17, kw: 260, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}. A truly read-only disk on Linux gives <b>EROFS</b>; chmod does not stop root, hence the UID check.</p>` +
    steps(['Turn read-only on in <b>staging</b>', 'Exercise every feature', 'Search the logs for <code>EROFS</code>', 'Mount <code>emptyDir</code> on exactly that folder']) +
    `<p style="margin:0;font-size:19px">Data you must keep never goes in emptyDir — deleting the Pod deletes it.</p>`) },

  { t: 'Fixing a Deployment until it passes restricted', body: two(
    stairs() + `<p class="cap" style="margin:0">Program 03 on ngay-tho.yaml (simulation, ${TR}). <code>kubectl create deployment</code> produces the same: no securityContext.</p>`,
    yml(`    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        runAsGroup: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]`, { sm: true, hl: [13] }) +
    `<p class="cap" style="margin:0">da-siet.yaml — security lines of the Pod template (image, command, ports omitted). Plus <code>volumeMounts /tmp</code> → <code>emptyDir: sizeLimit: 64Mi</code>: over the limit ⇒ evicted, instead of eating the node’s disk.</p>`) },

  { t: 'Pod Security Admission: one label per namespace', body: `
${cmp(['Mode — label pod-security.kubernetes.io/…', 'A violating Pod is', 'Looks at Deployments, Jobs?'], [
    ['enforce', '<span class="do">Rejected</span>', 'No — Pods only'],
    ['warn', 'Accepted; the person typing sees a warning', 'Yes'],
    ['audit', 'Accepted; annotated in the audit log (if enabled)', 'Yes'],
  ], { fs: 18, kw: 340, hm: ['#404040', O, B] })}
${two(yml(`apiVersion: v1
kind: Namespace
metadata:
  name: bai-8-3
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`, { sm: true, hl: [6] }) + `<p class="cap" style="margin:0">ns.yaml — <b>bai-8-3-chat</b>: enforce + warn = restricted. Replaces PodSecurityPolicy (removed in 1.25).</p>`,
    sh(`$ kubectl label --local -f <namespace bai-8-3> \\
    pod-security.kubernetes.io/enforce=baseline -o yaml
apiVersion: v1
kind: Namespace
metadata:
  labels:
    pod-security.kubernetes.io/enforce: baseline
  name: bai-8-3
spec: {}
status: {}`, { title: 'real kubectl, no cluster needed (program 01)', sm: true }))}` },

  { t: 'Trap: “kubectl apply said created”', body: `
${cmp(['Program 04', 'bai-8-3 (enforce=baseline, warn=restricted)', 'bai-8-3-chat (enforce=restricted)'], [
    ['Pod', 'accepted + warning (4) + audit log', '<span class="do">REJECTED (4 violations)</span>'],
    ['Deployment', 'accepted + warning (4) + audit log', 'accepted + warning (4)'],
    ['└ Pod made by the ReplicaSet', '<span class="xanh">accepted</span>', '<span class="do">REJECTED (4)</span> — Deployment is there, the Pod is not'],
  ], { fs: 17, kw: 230, hm: ['#404040', O, R] })}
${flow([
    { t: 'kubectl apply', s: '“created” + warning', mau: B },
    { t: 'Deployment ✓', s: 'READY 0/1', mau: O },
    { t: 'ReplicaSet ✓', s: 'event FailedCreate', mau: O },
    { t: 'Pod ✗', s: 'nothing to log — describe rs', mau: R },
  ], { h: 104, fs: 19 })}
${icards([
    ['clock', 'Running Pods are not killed', 'Only create/update is checked — an old Pod is blocked when recreated, maybe at night.', R],
    ['tag', 'Pin enforce-version', 'e.g. v1.37, so an upgrade does not change the rules. Without it: latest.', B],
    ['folder', 'No labels = unrestricted', 'Unless the admin configured other defaults or exemptions.', O],
  ], 3)}
<p class="cap" style="margin:0">Simulation — ${TR}.</p>` },

  { t: 'The attacker’s view, and a real vulnerability', body: two(
    icards([
      ['folder', 'hostPath: /', 'Read and change the machine’s files.', R],
      ['eye', 'hostPID', 'See the node’s processes.', O],
      ['bolt', 'privileged', 'Grants nearly everything — whoever creates nguy-hiem.yaml practically owns the node.', N],
    ], 1) + box('Two questions, two tools', '<b>RBAC</b> answers who may create Pods. <b>Pod Security</b> answers what a created Pod may look like.', 'lam'),
    icards([
      ['warn', 'CVE-2019-5736 · runc', 'Kubernetes blog, 11 Feb 2019: a process running as <b>UID 0</b> inside a container could gain root on the host via runc.', R],
      ['shield', 'Mitigation they gave', 'Run containers as a <b>non-zero user</b> — plus upgrade runc, trusted images only.', G],
    ], 1) + box('Lesson', '“No root” can save you from a flaw nobody knew about when you wrote the manifest — and it does not replace patching.', 'xanh'), 'r46') },

  { t: 'Step by step on your kind cluster', body: `
${sh(`$ kubectl apply -f chay/k8s-8-3-pod-security/ns.yaml
$ kubectl apply --dry-run=server -f chay/k8s-8-3-pod-security/nguy-hiem.yaml
$ kubectl apply -f chay/k8s-8-3-pod-security/ngay-tho.yaml
$ kubectl describe rs -n bai-8-3-chat
$ kubectl apply -f chay/k8s-8-3-pod-security/da-siet.yaml
$ kubectl exec -n bai-8-3-chat deploy/labflow-api -- \\
    grep -E "CapEff|CapBnd|NoNewPrivs|Seccomp" /proc/1/status
$ kubectl exec -n bai-8-3-chat deploy/labflow-api -- touch /home/node/thu`, { title: 'reference — kind cluster (not run in the lesson)', sm: true })}
${cmp(['Step', 'You should see'], [
    ['nguy-hiem, dry-run=server', 'rejected: <i>violates PodSecurity</i> “baseline”, naming hostNetwork, hostPID, hostPath, privileged'],
    ['ngay-tho', 'warning, Deployment created, READY 0/1, no Pod; ReplicaSet event FailedCreate'],
    ['da-siet', 'uid=1000 · CapEff + CapBnd all zeros · NoNewPrivs 1 · Seccomp 2'],
    ['touch', '/home/node: <b>Read-only file system</b> (though UID 1000 owns it) · /tmp: succeeds'],
  ], { fs: 16.5, kw: 200, hm: ['#404040', G] })}` },

  { t: 'No Pod after hardening? Diagnose in order', body: `
${layers([
    { t: '1 · No Pod at all?', s: 'admission blocked it — read the events of the ReplicaSet (or Job)', i: 'door', mau: B },
    { t: '2 · CreateContainerConfigError?', s: 'the kubelet blocked it — usually root or a non-numeric USER', i: 'server', mau: O },
    { t: '3 · CrashLoopBackOff?', s: '<code>kubectl logs --previous</code>: look for EROFS, EACCES, “permission denied”', i: 'fire', mau: R },
    { t: '4 · One feature broken?', s: 'a rarely used write path (export, upload) — you need tests for every feature', i: 'search', mau: P },
  ])}
${two(box('Image insists on root?', 'Look for a non-root variant. None ⇒ its own namespace at a lower level, reason + approver recorded. <b>Never lower the whole app namespace.</b> A database needs writable places too — test each image.', 'lam'),
      box('What Pod Security cannot do', 'Patch your code or image · stop reading what the app can already read · block networking (8.2) · set CPU/memory (6.2) · require a read-only disk, check image origin, custom rules (8.4).', 'do2'))}
<p class="cap" style="margin:0">Further: <code>hostUsers: false</code> (user namespaces, stable since 1.36, needs node support) makes root inside the Pod an ordinary user on the node.</p>` },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['git', 'Labels in Git, via PR', 'Lowering a namespace level is a change someone must approve.', G],
      ['layers', 'baseline → restricted', 'New namespaces: enforce=baseline, warn=restricted; no warnings left ⇒ enforce=restricted.', B],
      ['search', 'Ask before labelling', '<code>kubectl label --dry-run=server --overwrite ns --all …enforce=baseline</code> only warns (not run).', O],
      ['box', 'Compose has no door', 'cuongthai.com: <code>user</code>, <code>read_only</code>, <code>cap_drop</code>, no-new-privileges — but nothing rejects a file that forgets them.', N],
    ], 2)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Why not root? → containers share the node’s kernel; after an escape root is far worse.'],
      ['1–2 yrs', 'Deployment applied, no Pod? → <code>describe rs</code>; “violates PodSecurity” ⇒ fix securityContext. enforce checks Pods only.'],
      ['1–2 yrs', 'runAsNonRoot vs runAsUser? → a gate vs picking the UID; USER node cannot be verified.'],
      ['3+ yrs', 'Roll out restricted live? → warn/audit, server dry-run, fix apps, staging, enforce per namespace, pin version, exceptions + a way back.'],
    ], { fs: 18.5, kw: 100, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Containers <b>share the node’s kernel</b> — the privileges inside matter</li>
<li><b>baseline forbids</b> dangerous things; <b>restricted makes you declare</b> safe ones</li>
<li>No root: a <b>numeric UID</b> + <code>runAsNonRoot</code></li>
<li><b>Drop ALL</b>, forbid escalation, use the runtime’s default <b>seccomp</b></li>
<li>A <b>read-only disk</b> is worth it — Pod Security will not require it for you</li>
<li><b>enforce checks Pods only</b>: “created” with zero Pods ⇒ read the ReplicaSet events</li>
</ul>
${box('Next', '<b>8.4 — Image security and admission</b>: where images come from, signatures, scanning — and custom rules Pod Security cannot express.', 'lam')}` },
]);
