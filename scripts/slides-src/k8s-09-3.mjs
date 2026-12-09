/**
 * k8s-09-3 — Kubernetes · Chapter 9 · Lesson 9.3 "Ephemeral debug containers" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s09-observability-and-debugging.mjs › k8s-9-3-ephemeral.
 * Output 01-co-hieu (kubectl v1.34.1 --help thật, tiếng Anh) chép nguyên (trích các dòng, có ghi "excerpt"). 02-khong-shell chạy thật
 * nhưng in TIẾNG VIỆT ⇒ bảng tiếng Anh. 03 (nhìn thấy), 04 (profile × Pod Security × UID), 05 (bản sao) là MÔ PHỎNG in TIẾNG VIỆT
 * ⇒ vẽ lại thành bảng tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh trên cụm kind / docker bài ghi
 * "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see". DEMO_TOKEN là giá trị giả của bài.
 */
import { lamDeck, sh, yml, two, box, c, ic, icards, cmp, hub, flow, layers } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-09-3', code: 'K8S 9.3', title: 'Ephemeral debug containers', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const REF = 'reference — kind cluster (not run in the lesson)';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const tl = (x, y, lines, { fs = 16, fw = 400, fill = '#333', anc = 'middle', lh = 1.22, mono = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anc}" font-size="${fs}" font-weight="${fw}" fill="${fill}"${mono ? ' font-family="Menlo,monospace"' : ''}>` +
  lines.map((l, k) => `<tspan x="${x}" dy="${k ? fs * lh : 0}">${l}</tspan>`).join('') + '</text>';
const ctr = (x, y, w, h, m, t, sub, dash = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#fff" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="6 4"' : ''}/>` +
  tl(x + w / 2, y + (sub ? h / 2 - 3 : h / 2 + 6), [t], { fs: 16, fw: 800, fill: m }) + (sub ? tl(x + w / 2, y + h / 2 + 16, [sub], { fs: 13, fill: '#555' }) : '');

/* Image đầy đủ vs distroless. */
const images = () => {
  const W = 470, H = 300;
  const full = [['app (your code)', G], ['node runtime', B], ['npm', '#888888'], ['apt (package manager)', '#888888'], ['sh · bash', '#888888'], ['tar · coreutils', '#888888']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += tl(110, 20, ['full image'], { fs: 17, fw: 800, fill: '#555' }) + tl(355, 20, ['distroless nodejs22'], { fs: 17, fw: 800, fill: B });
  full.forEach(([t, m], k) => {
    const y = 32 + k * 42;
    s += `<rect x="0" y="${y}" width="220" height="36" rx="6" fill="${m}18" stroke="${m}" stroke-width="1.8"/>` + tl(110, y + 24, [t], { fs: 15, fw: 700, fill: m === '#888888' ? '#555' : m });
  });
  [['app (your code)', G], ['node runtime', B]].forEach(([t, m], k) => {
    const y = 32 + k * 42;
    s += `<rect x="250" y="${y}" width="210" height="36" rx="6" fill="${m}18" stroke="${m}" stroke-width="1.8"/>` + tl(355, y + 24, [t], { fs: 15, fw: 700, fill: m });
  });
  s += `<rect x="250" y="${32 + 2 * 42}" width="210" height="162" rx="6" fill="#fafafa" stroke="#ccc" stroke-dasharray="6 4"/>`;
  s += tl(355, 170, ['no shell', 'no package manager', 'no tar'], { fs: 16, fw: 700, fill: R, lh: 1.4 });
  s += tl(W / 2, 294, ['less to patch · fewer tools for an intruder'], { fs: 14, fill: '#666' });
  return s + '</svg>';
};

/* Ba đường vào của kubectl debug. */
const threeWays = () => {
  const W = 1110, H = 236, pw = 354, gap = 24;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('w93')}</defs>`;
  const head = (x, t, m) => `<rect x="${x}" y="0" width="${pw}" height="34" rx="8" fill="${m}"/>` + tl(x + pw / 2, 23, [t], { fs: 17, fw: 800, fill: '#fff' });
  // 1
  let x = 0;
  s += head(x, '1 · temporary container', G);
  s += `<rect x="${x}" y="44" width="${pw}" height="150" rx="12" fill="${G}0d" stroke="${G}" stroke-width="2"/>` + tl(x + 14, 66, ['Pod labflow-api (running)'], { fs: 14, fw: 700, fill: G, anc: 'start' });
  s += ctr(x + 14, 78, 150, 54, B, 'api', 'distroless') + ctr(x + 188, 78, 152, 54, O, 'soi1', 'busybox: sh, ps', true);
  s += `<rect x="${x + 14}" y="144" width="${pw - 28}" height="36" rx="6" fill="#eef4fa" stroke="${B}" stroke-width="1.4"/>` + tl(x + pw / 2, 167, ['shared network: same IP, 127.0.0.1'], { fs: 14, fw: 700, fill: B });
  s += tl(x + pw / 2, 220, ['app alive · not restarted'], { fs: 15, fw: 700, fill: '#444' });
  // 2
  x = pw + gap;
  s += head(x, '2 · --copy-to', O);
  s += ctr(x, 70, 140, 74, '#888', 'original', 'CrashLoopBackOff');
  s += `<path d="M${x + 142},107 H${x + 196}" stroke="${N}" stroke-width="2.6" marker-end="url(#w93)"/>` + tl(x + 169, 98, ['copy'], { fs: 13, fill: N });
  s += ctr(x + 200, 60, 154, 94, O, 'labflow-api-soi', 'new image / command', true);
  s += tl(x + pw / 2, 186, ['an identical test kitchen'], { fs: 15, fill: '#555' }) + tl(x + pw / 2, 220, ['app dies at startup'], { fs: 15, fw: 700, fill: '#444' });
  // 3
  x = 2 * (pw + gap);
  s += head(x, '3 · node/…', P);
  s += `<rect x="${x}" y="44" width="${pw}" height="150" rx="12" fill="${P}0d" stroke="${P}" stroke-width="2"/>` + ic('server', { x: x + 12, y: 52, s: 24, m: P }) + tl(x + 44, 70, ['node labflow-worker'], { fs: 14, fw: 700, fill: P, anc: 'start' });
  s += ctr(x + 14, 84, 150, 56, O, 'debug Pod', 'node-debugger-…', true);
  s += ctr(x + 188, 84, 152, 56, '#555', '/host', 'the node’s disk');
  s += tl(x + pw / 2, 172, ['host network · PID · IPC'], { fs: 14, fw: 700, fill: P });
  s += tl(x + pw / 2, 220, ['the node is suspect, not the app'], { fs: 15, fw: 700, fill: '#444' });
  return s + '</svg>';
};

/* Bản sao không phải đồ chơi. */
const copyRisk = () => {
  const W = 1110, H = 240;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('r93', R)}${MK('g93', G)}</defs>`;
  s += ctr(0, 20, 220, 70, B, 'Service labflow-api', 'selector app=labflow-api');
  s += ctr(0, 130, 220, 70, G, 'original Pod', 'labels app=labflow-api');
  s += `<path d="M110,92 V126" stroke="${G}" stroke-width="2.6" marker-end="url(#g93)"/>`;
  s += ctr(400, 70, 260, 90, O, 'copy labflow-api-soi', 'labels {} · env · Secrets · volumes', true);
  s += `<path d="M222,52 C300,52 330,80 396,96" fill="none" stroke="#bbb" stroke-width="2.4" stroke-dasharray="6 5"/>` + tl(300, 44, ['✗ not selected (good)'], { fs: 14, fw: 700, fill: G });
  const out = [[24, 'real database', 'db'], [92, 'queue → real messages', 'phone'], [160, 'ReplicaSet adoption', 'sync']];
  out.forEach(([y, t, i]) => {
    s += `<rect x="830" y="${y}" width="280" height="56" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>` + ic(i, { x: 842, y: y + 15, s: 26, m: R }) + tl(880, y + 34, [t], { fs: 16, fw: 800, fill: R, anc: 'start' });
    s += `<path d="M662,115 C740,115 760,${y + 28} 826,${y + 28}" fill="none" stroke="${R}" stroke-width="2.4" marker-end="url(#r93)"/>`;
  });
  s += tl(1110, 236, ['adoption: Deployment Pod + kept pod-template-hash ⇒ one replica too many ⇒ a Pod gets deleted'], { fs: 13.5, fill: '#666', anc: 'end' });
  return s + '</svg>';
};

const yes = '<span class="xanh">yes</span>', no = '<span class="do">no</span>';
const RD = '<b class="xanh">reads</b>', DN = '<span class="do">denied</span>', RJ = (t) => `<b class="do">REJECTED</b> <span style="color:#555">${t}</span>`;

export const slides = lamDeck({ chuong: 'Chapter 9 — Observability, debugging', bai: '9.3' }, [
  { cover: true, t: 'Ephemeral debug<br>containers', sub: 'An image without a shell can still be inspected —<br>bring the tools into the Pod, not into the image.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Add a <b>temporary debug container</b> with <code>kubectl debug</code></li>
<li>See the app’s <b>network, processes and files</b> from next door</li>
<li>Inspect a <b>crash-looping</b> Pod through a copy; debug a <b>node</b></li>
<li>Explain why <b>debug permission</b> must be tightly held</li>
</ul>
${box('Picture it: a kitchen without knives', 'A branch keeps only the utensils for its dishes — no screwdriver, no pliers, nothing for a burglar. When something fails, the repairer <b>brings their own toolbox</b> and takes it away afterwards.', 'lam')}
<p class="cap" style="margin:0">Already covered: Operating Systems 12.1 (Linux namespaces), lesson 1.2 (exec), lesson 9.1 (the diagnosis tree). This lesson: what to do when exec cannot help.</p>` },

  { t: 'kubectl exec brings no command with it', body: two(
    images(),
    cmp(['02-khong-shell.mjs (real run)', 'Result'], [
      ['Pod/labflow-api', 'image=gcr.io/distroless/<br>nodejs22-debian13:nonroot'],
      ['call “sh”', '<b class="do">spawnSync sh ENOENT</b>'],
      ['call node directly', 'runs, without a shell'],
      ['GET /', '200 labflow ok'],
      ['after SIGTERM', 'exit code 0, signal null'],
    ], { fs: 16.5, kw: 200, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}. ENOENT = “no such file” — not a permission problem, the app is fine. <code>kubectl cp</code> also fails without <b>tar</b>; exec probes need the command too, httpGet probes do not.</p>` +
    box('Common wrong fix', 'Switch to a full image and redeploy “to debug easier”. New Pods = the <b>crime scene is gone</b>: memory, hanging connections, temporary files.', 'do2'), 'r46') },

  { t: 'One command, three ways in', body: `
${threeWays()}
${flow([
    { t: 'kubectl', s: 'PATCH …/ephemeralcontainers', mau: O },
    { t: 'API server', s: 'RBAC + admission → etcd', mau: B },
    { t: 'kubelet', s: 'pulls the debug image', mau: N },
    { t: 'runtime', s: 'runs it beside the app', mau: G },
    { t: 'attach', s: '-it connects your keyboard', mau: P },
  ], { h: 104, fs: 18 })}
<p class="cap" style="margin:0">Way 1 is the <b>ephemeral container</b> (stable since 1.25). No scheduler: the Pod is already on a node. The field cannot be set at creation nor changed by <code>kubectl edit</code> — only via that subresource.</p>` },

  { t: 'The rules of a temporary container', body: `
${cmp(['Forbidden or missing', 'What it means for you'], [
    ['No ports, probes, lifecycle', 'It is not meant to serve requests.'],
    ['No resources', 'Nothing reserved. The kubelet may <b>evict the whole Pod</b> if it pushes the Pod past its allocation.'],
    ['Never restarted', 'Exit = finished. Need more? Add a new one with another name.'],
    ['Cannot be changed or removed', 'It stays in the Pod spec until the Pod is deleted.'],
    ['No subPath mounts', 'Volumes still mountable through a <code>--custom</code> fragment (no dedicated flag).'],
    ['Static Pods', 'Not supported (Pods the kubelet reads from files on the node).'],
  ], { fs: 19, kw: 320, hm: ['#404040', B] })}
${box('Trap — “I finished, so the temporary container is gone”', 'It stops running but <b>remains in the Pod spec</b>, with the image you used. For a clean state delete the Pod so its controller creates a new one — <b>after</b> collecting the evidence.', 'do2')}` },

  { t: 'The lab Pod: distroless, with a fake token', body: `
${yml(`    - name: api
      image: gcr.io/distroless/nodejs22-debian13:nonroot
      args:
        - -e
        - |
          const s = require('node:http').createServer((q, r) => r.end('labflow ok'));
          s.listen(process.env.PORT || 3000);
          process.on('SIGTERM', () => process.exit(0));`, { sm: true, hl: [2] })}
${two(yml(`      env:
        - name: DEMO_TOKEN
          value: khong-phai-bi-mat-that
      ports:
        - name: http
          containerPort: 3000
      readinessProbe:
        httpGet: { path: /, port: http }
      livenessProbe:
        httpGet: { path: /, port: http }`, { sm: true, hl: [3] }),
    yml(`      securityContext:
        runAsUser: 65532
        runAsGroup: 65532`, { sm: true }) +
    box('', 'k8s/pod.yaml — Pod <code>labflow-api</code>, namespace <code>bai-9-3</code>, label <code>app: labflow-api</code>. The token is <b>fake</b>; it will show the risk later. Run everything from <code>chay/k8s-9-3-ephemeral</code>.', 'lam'))}` },

  { t: 'Step by step: kubectl debug --target', body: two(
    sh(`$ kubectl apply -f k8s/namespaces.yaml
$ kubectl apply -f k8s/pod.yaml -f k8s/service.yaml
$ kubectl exec -n bai-9-3 -it labflow-api -- sh
$ kubectl debug -n bai-9-3 -it labflow-api \\
    --image=busybox:1.36 --target=api \\
    --profile=general -c soi1 -- sh
/ # ps
/ # wget -qO- http://127.0.0.1:3000/
/ # ls /proc/1/root/
/ # tr '\\0' '\\n' < /proc/1/environ | grep DEMO
/ # exit
$ kubectl get pod -n bai-9-3 labflow-api \\
    -o jsonpath='{.spec.ephemeralContainers[*].name}'`, { title: REF, sm: true }),
    cmp(['Step', 'You should see'], [
      ['exec … sh', '<span class="do">fails</span>: sh not found'],
      ['ps', 'the node process, PID 1'],
      ['wget 127.0.0.1:3000', '<code>labflow ok</code>'],
      ['ls /proc/1/root/', 'the app’s root directory'],
      ['environ', '<code>DEMO_TOKEN=…</code>'],
      ['jsonpath', '<code>soi1</code>; describe: <b>Ephemeral Containers</b>; api restarts unchanged'],
    ], { fs: 15.5, kw: 150, hm: ['#404040', G] }) +
    box('No session needed', 'Run <code>… -c soi2 -- wget …</code>, read <code>kubectl logs … -c soi2</code> ⇒ labflow ok. Dropped? <code>kubectl attach … -c soi1 -it</code>.', 'lam'), 'r64') },

  { t: 'What you can and cannot see', body: `
${icards([
    ['net', 'Network', '<b>Always shared</b>: same IP, localhost, DNS settings.', G],
    ['list', 'Processes (PID)', 'Separate by default; <code>--target=api</code> joins api’s space.', B],
    ['folder', 'File system', '<b>Always separate</b>: go around via <code>/proc/&lt;PID&gt;/root</code>.', O],
    ['db', 'Volumes', 'Not mounted automatically; use <code>--custom</code> volumeMounts.', P],
  ], 4)}
${cmp(['Program 03', 'App’s localhost', 'Sees the running app process', 'Restarts the original app'], [
    ['debug (no --target)', yes, no, no],
    ['debug --target=api', yes, yes, no],
    ['debug --copy-to', no, no, no],
    ['debug node/…', no, yes, no],
  ], { fs: 16, kw: 230, hm: ['#404040', G, B, R] })}
<p class="cap" style="margin:0">SIMULATION (network + PID rules only; shareProcessNamespace=false) — ${TR}. Runtime without --target support ⇒ undefined: type <code>ps</code> first.</p>
${box('shareProcessNamespace: true?', 'All containers see each other’s processes — the app is no longer PID 1, its args + env are exposed. Not “just in case”.', 'do2')}` },

  { t: 'Reading the app’s files through /proc', body: two(
    cmp(['Debug container runs as', 'Reads app’s /proc/&lt;PID&gt;/root?'], [
      ['root + SYS_PTRACE', RD],
      ['root, no SYS_PTRACE', DN],
      ['UID 65532, GID 65532', `${RD} — no capability needed`],
      ['UID 1000, general profile', '<span class="do">usually no</span>: SYS_PTRACE has no effect on non-root'],
    ], { fs: 17.5, kw: 230, hm: ['#404040', B] }) +
    box('The ptrace-style check', 'The kernel opens <code>/proc/1/root</code> only for the <b>same UID + GID</b> — or SYS_PTRACE, which helps only a <b>root</b> debug container. Pod-level <code>runAsUser</code> is inherited: <code>general</code> guarantees nothing.', 'lam'),
    sh(`/ # ps
/ # APP_PID=7
/ # ls /proc/$APP_PID/root/
/ # tr '\\0' '\\n' < /proc/$APP_PID/environ | grep DEMO`, { title: 'reference — inside the debug container', sm: true }) +
    box('PID 1 is not always the app', 'With <code>shareProcessNamespace</code>, or in a <code>--copy-to</code> copy, PID 1 is the Pod’s placeholder. Type <code>ps</code>, find the PID of <b>node</b> (7 is an example), then use <code>/proc/&lt;PID&gt;/root</code>.', 'do2'), 'r46') },

  { t: 'Profiles — and the default that moved', body: `
${cmp(['--profile', 'What it sets on a temporary container (kubectl 1.34 source)'], [
    ['legacy', 'Nothing'],
    ['general', 'Adds <b>SYS_PTRACE</b>'],
    ['baseline', 'No extra privileges'],
    ['restricted', 'Requires non-root, drops all capabilities, forbids escalation, seccomp RuntimeDefault'],
    ['netadmin', 'Adds NET_ADMIN, NET_RAW (network configuration, packet capture)'],
    ['sysadmin', '<b class="do">privileged: true</b> — close to full power on the node'],
  ], { fs: 18, kw: 160, hm: ['#404040', B] })}
${two(sh(`Client Version: v1.34.1
--profile='legacy':
   Options are "legacy", "general", "baseline",
   "netadmin", "restricted" or "sysadmin".
--- kubectl cp --help ---
# Requires that the 'tar' binary is present in your container
# image.  If 'tar' is not present, 'kubectl cp' will fail.`, { title: 'real output of 01-co-hieu.mjs (excerpt; options line wrapped)', sm: true, hl: [2] }),
      box('Always write --profile', 'This 1.34.1 build defaults to <b>legacy</b>; the reference page (read 9 Dec 2026) says <b>general</b>. Commands and runbooks must state it explicitly.', 'do2'), 'r64')}` },

  { t: 'Profile × Pod Security level × UID', body: `
${cmp(['--profile', 'pod.yaml · privileged ns', 'pod.yaml · baseline ns', 'pod-khoa.yaml · restricted ns'], [
    ['legacy', `UID 0 → ${DN}`, `UID 0 → ${DN}`, RJ('missing allowPrivilegeEscalation=false; ALL not dropped')],
    ['general', `UID 0 → ${RD}`, RJ('adds SYS_PTRACE'), RJ('SYS_PTRACE; + same two')],
    ['baseline', `UID 0 → ${DN}`, `UID 0 → ${DN}`, RJ('same two as legacy')],
    ['restricted', '<span class="do">accepted; kubelet won’t run it (non-root vs UID 0)</span>', '<span class="do">same</span>', `UID 65532 → ${RD}`],
    ['netadmin', `UID 0 → ${DN}`, RJ('NET_ADMIN, NET_RAW'), RJ('NET_ADMIN,NET_RAW; + same two')],
    ['sysadmin', `UID 0 → ${RD}`, RJ('privileged'), RJ('privileged; + same two')],
    ['restricted + custom', '—', `UID 65532 → ${RD}`, '—'],
  ], { fs: 15, kw: 160, hm: ['#404040', G, O, R] })}
<p class="cap" style="margin:0">04-profile.mjs — SIMULATION (kubectl release-1.34, Pod Security Standards, man proc_pid_root(5); busybox assumed root) — ${TR}.</p>
${box('', '<b>general</b>: handy in an open namespace, rejected from baseline upward (SYS_PTRACE). <b>restricted</b>: picks no UID — the Pod sets <code>runAsUser</code> or you pass one via <code>--custom</code>.', 'lam')}` },

  { t: 'Debugging inside a restricted namespace', body: two(
    sh(`$ kubectl apply -f k8s/pod-khoa.yaml
# this one MUST be rejected in a restricted namespace
$ kubectl debug -n bai-9-3-khoa -it labflow-api \\
    --image=busybox:1.36 --target=api --profile=general -- sh
# this one is valid
$ kubectl debug -n bai-9-3-khoa -it labflow-api \\
    --image=busybox:1.36 --target=api --profile=restricted -- sh
# for a Pod that sets no UID at Pod level
$ kubectl debug -n bai-9-3 -it labflow-api --image=busybox:1.36 \\
    --target=api --profile=restricted \\
    --custom=k8s/custom-uid.yaml -- sh`, { title: REF, sm: true }) +
    box('You should see', 'The first is rejected by the API server (message mentions <b>PodSecurity</b> and <b>SYS_PTRACE</b>). The other two get in: <code>id</code> shows UID 65532, <code>ls /proc/1/root/</code> works.', 'xanh'),
    yml(`securityContext:
  runAsUser: 65532
  runAsGroup: 65532`) + `<p class="cap" style="margin:0">custom-uid.yaml — a partial container spec for <code>--custom</code>; it cannot change name, image or command.</p>` +
    box('Trap — “Permission denied = the image is broken”', 'First suspect: a temporary container with a <b>different UID/GID</b> and no (effective) SYS_PTRACE. Type <code>id</code>, compare with the app’s runAsUser/runAsGroup. Do not jump straight to sysadmin.', 'do2'), 'r64') },

  { t: 'The app dies at startup: inspect a copy', body: two(
    sh(`$ kubectl debug -n bai-9-3 labflow-api -it \\
    --copy-to=labflow-api-soi \\
    --set-image=api=gcr.io/distroless/nodejs22-debian13:debug-nonroot \\
    --container=api --profile=general -- sh
$ kubectl run -n bai-9-3 hong --image=busybox:1.36 \\
    -- sh -c 'echo thieu cau hinh; exit 1'
$ kubectl debug -n bai-9-3 hong -it --copy-to=hong-soi \\
    --container=hong --profile=general -- sh
$ kubectl delete pod -n bai-9-3 labflow-api-soi hong-soi hong`, { title: REF, sm: true }) +
    box('You should see', 'labflow-api-soi gives a shell, DEMO_TOKEN still there. <b>hong</b> crash-loops; <b>hong-soi</b> gives a shell (fatal command replaced). Copies do <b>not</b> disappear by themselves.', 'xanh'),
    cmp(['05-ban-sao', 'original', 'copy'], [
      ['labels', '{"app":"labflow-api"}', '<b>{}</b>'],
      ['image', '…:nonroot', '…:debug-nonroot'],
      ['command', 'node (ENTRYPOINT)', 'sh'],
      ['readiness / liveness', 'yes / yes', '<b>no / no</b>'],
      ['shared PID', 'false', 'true'],
      ['DEMO_TOKEN', 'yes', '<b class="do">yes</b>'],
      ['Service selects it', 'YES', 'NO'],
    ], { fs: 15.5, kw: 140, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">--keep-labels off, --profile=general. SIMULATION (kubectl release-1.34 pkg/cmd/debug), ${TR}. <code>--target</code> cannot combine with <code>--copy-to</code>; add <code>--same-node</code> if you suspect the node.</p>`, 'r64') },

  { t: 'The copy is not a toy', body: `
${copyRisk()}
${two(box('It still acts for real', 'The copy keeps env vars, Secrets and volumes ⇒ connects to the <b>real database</b>. A copied notification worker running its original command takes <b>real jobs</b> and sends <b>real messages</b>. With <code>--keep-labels</code>, a Service may push users into it.', 'do2'),
      box('cuongthai.com, 10 Oct 2026', 'Test/dev runs on a personal machine with <b>real</b> storage keys left junk in the production bucket, and an automated run sent real emails. A “side environment” holding real keys acts for real.', ''))}
<p class="cap" style="margin:0">Losing labels and probes is deliberate: users are not routed to the copy, and the kubelet does not kill your shell. Production: <b>roll back first</b>, investigate afterwards.</p>` },

  { t: 'When the node is suspect: debug node/…', body: two(
    cmp(['--profile', 'Host net, PID, IPC', '/host'], [
      ['legacy, general', yes, yes],
      ['sysadmin (+ privileged)', yes, yes],
      ['netadmin', yes, no],
      ['baseline, restricted', no, no],
    ], { fs: 17.5, kw: 220, hm: ['#404040', B, O] }) +
    box('chroot /host ⇒ sysadmin', 'general/legacy still give <code>/host</code>, but chroot may fail. sysadmin = <b>root on the server</b> — like any privileged Pod where Pod Security does not restrict.', 'do2'),
    sh(`$ kubectl get nodes
$ kubectl debug -n bai-9-3 node/labflow-worker -it \\
    --image=busybox:1.36 --profile=sysadmin
/ # chroot /host
# df -h
# ls /var/log/pods
# exit
/ # exit
$ kubectl get pods -n bai-9-3
$ kubectl delete pod -n bai-9-3 <ten-pod-node-debugger>`, { title: REF, sm: true }) +
    box('You should see', '<code>df -h</code>: the node’s disks (on kind a “node” is a Docker container); <code>/var/log/pods</code>: one directory per Pod. The node-debugger-… Pod <b>remains</b> — delete it yourself. Full disk, IP exhaustion ⇒ 9.4.', 'xanh'), 'r46') },

  { t: 'Attacker’s view: debug right = read secrets', body: `
${hub({ t: 'patch pods/ephemeralcontainers', s: 'an intern account with debug rights', i: 'key' }, [
    { t: 'Read env vars and tokens', s: 'DEMO_TOKEN read with NO get secrets', i: 'eye', mau: R },
    { t: 'Bring their own image', s: 'any tools they like, next to the app', i: 'box', mau: O },
    { t: 'Mount Secret volumes', s: '--custom volumeMounts, again no get secrets', i: 'lock', mau: R },
    { t: 'Call internal services', s: 'from the Pod’s own IP — NetworkPolicy lets it pass', i: 'net', mau: O },
  ], { h: 190, bh: 74, cw: 290, ch: 120, bw: 370, mau: R })}
${icards([
    ['key', 'RBAC', 'Who may patch ephemeralcontainers, attach, exec, create Pods.', B],
    ['shield', 'Pod Security', 'Reviews temporary containers too: SYS_PTRACE, privileged.', G],
    ['box', 'Image policy', 'Debug images only from an approved registry (8.4).', O],
    ['file', 'Audit log', 'Who added which container — if enabled and kept.', P],
  ], 4)}
${box('CVE-2018-1002105 (Dec 2018)', 'API-server proxying flaw: users with exec/attach/port-forward could escalate to the kubelet API; built-in admin/edit roles include these. Fixed in 1.10.11, 1.11.5, 1.12.3. “Getting inside a Pod” is <b>not</b> a small permission — and clusters must be upgraded.', 'do2')}` },

  { t: 'A narrow debug Role for intern-lan', body: two(
    yml(`rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods/log"]
    verbs: ["get"]
  - apiGroups: [""]
    resources: ["pods/ephemeralcontainers"]
    verbs: ["patch"]
  - apiGroups: [""]
    resources: ["pods/attach"]
    verbs: ["get", "create"]`, { sm: true, hl: [8, 9] }) + `<p class="cap" style="margin:0">Role <code>go-loi-tam</code> in <code>bai-9-3</code> (+ RoleBinding to the made-up user <code>intern-lan</code>), k8s/role-go-loi.yaml.</p>`,
    sh(`$ kubectl apply -f k8s/role-go-loi.yaml
$ kubectl auth can-i patch pods \\
    --subresource=ephemeralcontainers \\
    -n bai-9-3 --as=intern-lan
$ kubectl auth can-i patch pods \\
    --subresource=ephemeralcontainers \\
    -n bai-9-3-khoa --as=intern-lan
$ kubectl auth can-i get secrets \\
    -n bai-9-3 --as=intern-lan`, { title: REF, sm: true }) +
    cmp(['can-i', 'You should see'], [
      ['debug in bai-9-3', '<b class="xanh">yes</b>'],
      ['debug in bai-9-3-khoa', '<b class="do">no</b>'],
      ['get secrets in bai-9-3', '<b class="do">no</b>'],
    ], { fs: 16.5, kw: 220, hm: ['#404040', G] }) +
    box('', 'The last <b>no</b> does not protect a secret <b>already inside a process</b>.', 'do2'), 'r46') },

  { t: 'Which one to choose — and with Compose', body: `
${cmp(['Symptom', 'Start with'], [
    ['No idea yet', 'describe, events, logs, metrics — many faults need no entry into the Pod'],
    ['App runs, calls to another service fail', 'Temporary container: <code>nslookup</code>, <code>wget</code> from the Pod’s own network'],
    ['Need the config file the app sees', '<code>--target</code>, then <code>/proc/1/root</code> (shared PID: <code>ps</code>, find node’s PID)'],
    ['Dies at startup', '<code>logs --previous</code>, then <code>--copy-to</code> with another command'],
    ['Many Pods on one node fail together', '<code>debug node/…</code> — high privilege, ask whoever is on call'],
  ], { fs: 17.5, kw: 340, hm: ['#404040', G] })}
${two(sh(`$ docker run --rm -it --pid=container:<container> \\
    --network=container:<container> \\
    --cap-add=SYS_PTRACE busybox:1.36 sh`, { title: 'reference — cuongthai.com on Compose (not run)', sm: true }) +
    `<p class="cap" style="margin:0">Same idea on one VPS: borrow the network + PID of a running container; <code>--rm</code> removes it on exit.</p>`,
      box('When Kubernetes pays off', 'Whoever can run docker on the VPS is effectively root. With many people on a cluster you grant <b>exactly the debug right, in one namespace</b>, without handing out SSH keys.', 'lam'), 'r64')}` },

  { t: 'How companies do it — and the interview', body: `
${icards([
    ['box', 'Approved debug image', 'Pinned, in an internal registry.', B],
    ['clock', 'Rights during incidents', 'Granted temporarily, withdrawn after.', O],
    ['book', 'Runbooks', 'Explicit --profile + cleanup of copies and debug Pods.', G],
    ['git', 'Fix in Git', 'Hand edits in a container are not the fix.', R],
  ], 4)}
${cmp(['Level', 'Question → core answer', 'Common mistake'], [
    ['Intern', 'Image without a shell? → logs/events first; then <code>kubectl debug</code>, <code>--target</code> for the process', '“Rebuild with bash and deploy”'],
    ['1–2 yrs', 'Temporary container vs sidecar vs --copy-to? → added to a running Pod, no probes/resources/restart; a copy is a new Pod', '“It restarts the Pod”'],
    ['1–2 yrs', 'Permission denied on /proc/1/root? → UID/GID vs app, SYS_PTRACE, root or not, namespace level', 'Asking for privileged at once'],
    ['3+ yrs', 'Debug access for 20 people? → narrow per-namespace Roles, time-limited, admission on images, audit logs', '“Give them the view role”'],
  ], { fs: 16.5, kw: 85, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>No shell ⇒ exec has nothing to run: <b>bring tools in</b> with <code>kubectl debug</code></li>
<li>Shares the network; <code>--target</code> for processes; files via <code>/proc/&lt;PID&gt;/root</code></li>
<li>A temporary container <b>cannot be removed</b> — it stays until the Pod is deleted</li>
<li>Dies at startup ⇒ <code>--copy-to</code>; the copy holds <b>real keys</b> — delete it yourself</li>
<li>Always state <code>--profile</code>: the default differs between versions</li>
<li>Debug permission = permission to read secrets: grant narrowly, keep a trail</li>
</ul>
${box('Next', '<b>9.4 — Classic incidents</b>: three things the whole cluster shares run out — Pod IPs, node disk, and DNS.', 'lam')}` },
]);
