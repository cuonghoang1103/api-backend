/**
 * k8s-10-4 — Kubernetes · Chapter 10 · Lesson 10.4 "CKAD/CKA: worth it?" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s10-managed-kubernetes-and-the-interview.mjs › k8s-10-4-chung-chi.
 * Số liệu kỳ thi (giá, thời lượng, điểm đỗ, tỉ trọng) chép đúng bài — bài ghi đọc từ trang Linux Foundation / CNCF ngày 9/12/2026.
 * Output THẬT chép nguyên: 04-sinh-yaml (kubectl version --client, kubectl create … --dry-run=client trên máy soạn) — dòng kubectl
 * giữ nguyên, hai dòng nhận xét tiếng Việt do chương trình in và dòng "Đọc lại bằng js-yaml…" được dịch, ghi rõ; YAML CronJob trích.
 * Các chương trình 01-ban-do-de-cuong, 02-chia-gio, 03-nhip-thi, 05-cham-ket-qua là MÔ PHỎNG in TIẾNG VIỆT (khoá phủ = covered by
 * the course, Phải tự học thêm = study on your own, ĐÚNG/SAI = pass/fail, cần/đang = expected/found, ĐỖ/TRƯỢT = pass/fail…)
 * ⇒ slide vẽ lại thành bảng / biểu đồ tiếng Anh, đúng từng số, ghi "Vietnamese output translated". Lệnh cần cụm (kind luyen)
 * mà bài ghi "not run" ⇒ terminal "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-10-4', code: 'K8S 10.4', title: 'CKAD/CKA: worth it?', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const SIM = (t = '') => `<p class="cap" style="margin:0">Simulation — ${TR}${t}.</p>`;

/* Bốn chứng chỉ: KCNA trắc nghiệm; CKAD, CKA thực hành; CKS cần đỗ CKA. */
const certMap = () => {
  const W = 1110, H = 262;
  const card = (x, y, w, m, t, full, sub, tag) => `<rect x="${x}" y="${y}" width="${w}" height="160" rx="14" fill="${m}12" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + 16}" y="${y + 40}" font-size="30" font-weight="800" fill="${m}">${t}</text>` +
    full.map((l, i) => `<text x="${x + 16}" y="${y + 68 + i * 20}" font-size="15.5" fill="#333">${l}</text>`).join('') +
    `<text x="${x + 16}" y="${y + 116}" font-size="15" font-style="italic" fill="#555">${sub}</text>` +
    `<rect x="${x + 16}" y="${y + 128}" width="${tag.length * 8 + 20}" height="22" rx="11" fill="${m}"/><text x="${x + 26}" y="${y + 144}" font-size="13.5" font-weight="700" fill="#fff">${tag}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('c1', R)}</defs>`;
  s += card(0, 52, 250, '#777777', 'KCNA', ['Kubernetes and Cloud', 'Native Associate'], 'concepts, entry level', '90 min · multiple choice');
  s += card(280, 52, 250, B, 'CKAD', ['Certified Kubernetes', 'Application Developer'], 'a tenant opening a restaurant', 'hands-on · 2 h');
  s += card(560, 52, 250, O, 'CKA', ['Certified Kubernetes', 'Administrator'], 'manager of the whole building', 'hands-on · 2 h');
  s += card(860, 52, 250, R, 'CKS', ['Certified Kubernetes', 'Security Specialist'], 'security specialisation', 'requires CKA passed');
  s += `<line x1="812" y1="132" x2="856" y2="132" stroke="${R}" stroke-width="3" marker-end="url(#c1)"/>`;
  s += `<rect x="280" y="4" width="530" height="34" rx="17" fill="#fff7ef" stroke="${O}" stroke-width="1.8"/><text x="545" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="${N}">performance-based · type commands on a cluster · proctor watches</text>`;
  s += `<text x="0" y="250" font-size="16" fill="#555">Like a driving licence: KCNA is the theory part (pick answers); CKAD and CKA are the practical part — the examiner only checks where the car goes.</text>`;
  return s + '</svg>';
};

/* Tỉ trọng đề cương v1.37 (hai bảng của bài) — thanh ngang; cov = phần khoá phủ (chương trình 01). */
const weights = (title, rows, m, total, rh = 44, fs = 14) => {
  const W = 540, H = 40 + rows.length * rh, x0 = 0, k = 9;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="20" font-size="18" font-weight="800" fill="${m}">${title}</text>`;
  if (total) s += `<text x="${W}" y="20" text-anchor="end" font-size="15" font-weight="800" fill="${G}">${total}</text>`;
  rows.forEach(([t, w, cov], i) => {
    const y = 34 + i * rh;
    s += `<rect x="${x0}" y="${y}" width="${w * k}" height="20" rx="4" fill="${m}33" stroke="${m}" stroke-width="1.5"/>`;
    if (cov !== undefined) s += `<rect x="${x0}" y="${y}" width="${cov * k}" height="20" rx="4" fill="${G}" opacity=".85"/>`;
    s += `<text x="${x0 + w * k + 8}" y="${y + 16}" font-size="15" font-weight="800" fill="${m}">${w}%${cov !== undefined ? ` <tspan fill="${G}">· ${cov.toFixed(1)}</tspan>` : ''}</text>`;
    s += `<text x="${x0}" y="${y + 20 + fs + 3}" font-size="${fs}" fill="#333">${t}</text>`;
  });
  return s + '</svg>';
};

/* Chương trình 02: giờ ôn theo miền (tỉ trọng × phần còn yếu). */
const hours = (title, rows, m) => {
  const W = 540, H = 34 + rows.length * 50, x0 = 0, k = 13;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="20" font-size="18" font-weight="800" fill="${m}">${title}</text>`;
  rows.forEach(([h, w, sc, t], i) => {
    const y = 32 + i * 50;
    s += `<rect x="${x0}" y="${y}" width="${h * k}" height="22" rx="4" fill="${m}"/>`;
    s += `<text x="${x0 + h * k + 8}" y="${y + 17}" font-size="16" font-weight="800" fill="${m}">${h.toFixed(1)} h</text>`;
    s += `<text x="${W}" y="${y + 17}" text-anchor="end" font-size="14" fill="#555">weight ${w}% · self ${sc}/3</text>`;
    s += `<text x="${x0}" y="${y + 40}" font-size="14" fill="#333">${t}</text>`;
  });
  return s + '</svg>';
};

/* Chương trình 03: nhịp thi — 2 hệ số × 2 thứ tự, đường đỗ 66. */
const paceDia = () => {
  const W = 680, H = 300, base = 250, k = 2.1;
  const data = [['speed factor 1 · needs 132 min', [['in order', 14, 85], ['defer long', 16, 94]]], ['factor 1.6 · needs 212 min', [['in order', 8, 49], ['defer long', 13, 74]]]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#999" stroke-width="1.5"/>`;
  const y66 = base - 66 * k;
  s += `<line x1="0" y1="${y66}" x2="${W}" y2="${y66}" stroke="${R}" stroke-width="2" stroke-dasharray="7 5"/><text x="${W}" y="${y66 - 6}" text-anchor="end" font-size="14" font-weight="800" fill="${R}">pass ≥ 66%</text>`;
  data.forEach(([lab, rows], g) => {
    const gx = 40 + g * 300;
    rows.forEach(([t, done, pts], i) => {
      const x = gx + i * 120, h = pts * k, ok = pts >= 66, m = ok ? G : R;
      s += `<rect x="${x}" y="${base - h}" width="96" height="${h}" rx="5" fill="${m}"/>`;
      s += `<text x="${x + 48}" y="${base - h - 8}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${pts} · ${ok ? 'PASS' : 'FAIL'}</text>`;
      s += `<text x="${x + 48}" y="${base - h + 22}" text-anchor="middle" font-size="13.5" fill="#fff">${done} tasks</text>`;
      s += `<text x="${x + 48}" y="${base + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="#333">${t}</text>`;
    });
    s += `<text x="${gx + 108}" y="${base + 44}" text-anchor="middle" font-size="14.5" fill="#555">${lab}</text>`;
  });
  return s + '</svg>';
};

/* Lý do Pod cũ ở lại khi đổi sang tag không tồn tại (3 replicas, mặc định 25%). */
const stayDia = () => {
  const W = 440, H = 236;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="18" font-size="16" font-weight="800" fill="#404040">Why did the old Pods stay?</text>`;
  for (let i = 0; i < 3; i++) s += `<rect x="${i * 96}" y="30" width="88" height="74" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2.2"/>` + ic('pod', { x: 8 + i * 96, y: 40, s: 26, m: G }) + `<text x="${38 + i * 96}" y="58" font-size="15" font-weight="800" fill="${G}">old</text><text x="${10 + i * 96}" y="92" font-size="14" fill="#333">Ready</text>`;
  s += `<rect x="290" y="30" width="148" height="74" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2.2" stroke-dasharray="6 4"/>` + ic('pod', { x: 298, y: 40, s: 26, m: R }) + `<text x="330" y="58" font-size="15" font-weight="800" fill="${R}">new (+1)</text><text x="298" y="92" font-size="13" fill="#333">ImagePullBackOff</text>`;
  s += `<text x="0" y="136" font-size="15" fill="#333"><tspan font-weight="700">maxUnavailable</tspan> 25% × 3 = 0.75 ⇒ <tspan font-weight="700">0</tspan>:</text>`;
  s += `<text x="0" y="156" font-size="15" fill="#333">rounds down — all 3 must stay available</text>`;
  s += `<text x="0" y="184" font-size="15" fill="#333"><tspan font-weight="700">maxSurge</tspan> 25% × 3 = 0.75 ⇒ <tspan font-weight="700">1</tspan>: rounds up, 4 at most</text>`;
  s += `<text x="0" y="214" font-size="15" font-weight="700" fill="${R}">the new Pod never becomes Ready</text><text x="0" y="234" font-size="15" font-weight="700" fill="${R}">⇒ no old Pod is removed</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 10 — Certificates', bai: '10.4' }, [
  { cover: true, t: 'CKAD / CKA:<br>worth it?', sub: 'Worth taking when it serves the job you aim for —<br>and only hands-on practice gets you through.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Know what <b>CKAD</b> and <b>CKA</b> examine, and the rules of the exam</li>
<li>Decide whether to <b>pay for one now</b> with four questions</li>
<li>See a <b>curriculum map</b> against this course — what you still must learn</li>
<li>Split your <b>study hours</b> by weakness and practise the <b>120-minute pace</b></li>
<li>Grade your practice <b>by outcome</b>, without a cluster</li>
</ul>
${box('Figures read on 9 December 2026', 'Price, duration, passing score and weights come from the Linux Foundation and CNCF pages — they change, so reopen the links before you pay. Whether to <i>use</i> Kubernetes at all was Docker 15.4; this lesson is only about getting <b>certified</b>.', 'lam')}` },

  { t: 'A driving test, not a theory test', body: `
${certMap()}
${two(box('No multiple choice in CKAD / CKA', 'You solve tasks by typing commands on a real cluster while a proctor watches through your camera. Being “good at definitions” scores nothing.', 'lam'),
    box('Not a ladder', 'CKA does <b>not</b> require CKAD first — neither has a prerequisite. Only <b>CKS</b> requires a passed CKA.', 'do2'))}` },

  { t: 'The exam rules (read 9 Dec 2026)', body: two(
    cmp(['Item', 'CKAD and CKA'], [
      ['Duration', '<b>2 hours</b>'],
      ['Number of tasks', '15–20'],
      ['Passing score', '<b>66%</b> or above'],
      ['Kubernetes version', 'v1.37 (follows a new release after ~4–8 weeks)'],
      ['Price, exam only', '<b>USD 445</b> per certificate'],
      ['Retake', 'one retake (two attempts in total)'],
    ], { fs: 17, kw: 180, hm: ['#404040', B] }),
    cmp(['Item', 'CKAD and CKA'], [
      ['Schedule and sit', 'within <b>12 months</b> of purchase'],
      ['Practice exam', 'killer.sh: two attempts, 36 h each (some “SINGLE” registrations exclude it)'],
      ['Results', 'automatic, emailed in ~24 h; no per-task scores'],
      ['Validity', '<b>2 years</b>; retake to renew'],
      ['Languages', 'English, Simplified Chinese, Japanese (no Vietnamese)'],
    ], { fs: 17, kw: 150, hm: ['#404040', O] }) +
    box('KCNA', 'USD 250, 90 minutes: 44% fundamentals · 28% orchestration · 16% app delivery · 12% cloud native architecture. No student discount stated.', ''), '') },

  { t: 'Is it worth it? Four questions, in order', body: `
${layers([
    { t: 'Q1 · Job touches clusters?', s: 'read real job posts for that role — no Kubernetes mentioned ⇒ stop here', i: 'search', mau: B },
    { t: 'Q2 · Put an app on a cluster?', s: 'if not, build the project first — a certificate does not replace that experience', i: 'rocket', mau: O },
    { t: 'Q3 · Who pays, when used?', s: 'an employer who sponsors or asks for it is a clearer reason; it expires after 2 years', i: 'money', mau: G },
    { t: 'Q4 · Hands-on hours?', s: 'once bought you have 12 months — buying and shelving it loses the money', i: 'clock', mau: R },
  ])}
${two(cmp(['You are', 'Suggestion (an opinion, not a rule)'], [
    ['A backend student about to intern, like you', '<b>No exam yet.</b> Finish “LabFlow on Kubernetes” and explain your debugging'],
    ['A fresher on a team that runs clusters', '<b>CKAD</b> is sensible, especially if the company pays'],
    ['Heading to DevOps / Platform / SRE', '<b>CKA first</b> — it tests your daily work'],
    ['Only need concepts to talk with ops', 'this course is enough; <b>KCNA</b> if you need paper'],
  ], { fs: 15.5, kw: 290, hm: ['#404040', G] }),
  box('On money', 'USD 445 for 2 years ≈ <b>USD 222.5 per year</b>, study hours not counted. Convert at today’s rate and compare with your other expenses.', 'lam'), 'r73')}` },

  { t: 'What passing proves — and cuongthai.com', body: two(
    icards([
      ['check', 'If you pass', 'You could do the curriculum’s tasks, <b>under time pressure, on that day</b>. Not incident experience, system design or teamwork.', G],
      ['sync', 'If you fail', 'One retake: use the score email and your memory of where you were slow — <b>without copying exam content</b>.', R],
    ], 1),
    `<svg viewBox="0 0 640 430" width="640" height="430" font-family="Arial" style="flex:none"><defs>${MK('i1', G)}${MK('i2', R)}</defs>
<text x="0" y="22" font-size="19" font-weight="800" fill="#404040">18/08/2026 · image built from the wrong Dockerfile</text>
${['build ✓', 'push ✓', 'swap ✓'].map((t, i) => `<rect x="${i * 124}" y="40" width="112" height="52" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2.2"/><text x="${56 + i * 124}" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="${G}">${t}</text>`).join('')}
<line x1="362" y1="66" x2="398" y2="66" stroke="${R}" stroke-width="2.8" marker-end="url(#i2)"/>
<rect x="402" y="40" width="236" height="52" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2.4"/><text x="520" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">API 502 · ~7 min</text>
<rect x="0" y="118" width="310" height="150" rx="12" fill="${B}10" stroke="${B}" stroke-width="2.2"/>${ic('server', { x: 14, y: 130, s: 28, m: B })}<text x="52" y="152" font-size="19" font-weight="800" fill="${B}">On Kubernetes</text>
<text x="16" y="188" font-size="16.5" fill="#333">readiness probe + rolling update:</text><text x="16" y="214" font-size="16.5" fill="#333">old Pods keep serving while new</text><text x="16" y="240" font-size="16.5" fill="#333">ones never become Ready</text>
<rect x="328" y="118" width="310" height="150" rx="12" fill="${O}10" stroke="${O}" stroke-width="2.2"/>${ic('box', { x: 342, y: 130, s: 28, m: N })}<text x="380" y="152" font-size="19" font-weight="800" fill="${N}">On one VPS</text>
<text x="344" y="188" font-size="16.5" fill="#333">a gate that test-runs the image</text><text x="344" y="214" font-size="16.5" fill="#333">before pushing — same purpose,</text><text x="344" y="240" font-size="16.5" fill="#333">no cluster needed</text>
<rect x="0" y="290" width="638" height="136" rx="12" fill="#f1f9f4" stroke="${G}" stroke-width="2"/>
<text x="320" y="324" text-anchor="middle" font-size="17" fill="#333">Neither fixes a broken image. Passing CKA would not make</text>
<text x="320" y="352" text-anchor="middle" font-size="17" fill="#333">the 6 GB VPS more stable tomorrow — the <tspan font-weight="700">habits</tspan> it tests would:</text>
<text x="320" y="392" text-anchor="middle" font-size="19" font-weight="800" fill="${G}">check the result · read logs · know how to roll back</text></svg>`, 'r46') },

  { t: 'Exam content: the two weight tables', body: two(
    weights('CKA v1.37', [
      ['Troubleshooting — nodes, components, logs, Services, networking', 30],
      ['Cluster Architecture, Installation, Config — RBAC, kubeadm, HA, Helm…', 25],
      ['Services and Networking — NetworkPolicy, Gateway API, Ingress, CoreDNS', 20],
      ['Workloads and Scheduling — rollouts, ConfigMap/Secret, autoscaling', 15],
      ['Storage — StorageClass, PV, PVC', 10],
    ], O, '', 72, 15.5),
    weights('CKAD v1.37', [
      ['App Environment, Config, Security — CRDs, authn/z, quotas, SA…', 25],
      ['Application Design and Build — images, workload type, sidecar/init', 20],
      ['Application Deployment — blue-green/canary, rolling, Helm, Kustomize', 20],
      ['Services and Networking — basic NetworkPolicy, Services, Ingress', 20],
      ['Observability and Maintenance — deprecations, probes, logs, debug', 15],
    ], B, '', 72, 15.5) +
    `<p class="cap" style="margin:0">Curriculum files carry the version (CKA_Curriculum_v1.37.pdf); the CKA sales page still linked v1.35 — take the newest from the <b>cncf/curriculum</b> repository.</p>`, '') },

  { t: 'Program 01: how far this course reaches', body: two(
    weights('CKA', [
      ['Troubleshooting', 30, 24.0], ['Cluster Architecture, Installation and Configuration', 25, 12.5], ['Services and Networking', 20, 20.0],
      ['Workloads and Scheduling', 15, 13.5], ['Storage', 10, 10.0],
    ], O, 'course covers ~80/100', 46) +
    cmp(['', 'Study on your own (CKA)'], [
      ['not yet', 'prepare infrastructure · <b>kubeadm clusters</b> · <b>HA control plane</b>'],
      ['partly', 'clusters and nodes · cluster components · cluster lifecycle · CNI, CSI, CRI · admission and scheduling (limits, affinity)'],
    ], { fs: 14.5, kw: 70, hm: ['#404040', O], km: O }),
    weights('CKAD', [
      ['Application Environment, Configuration and Security', 25, 25.0], ['Application Design and Build', 20, 15.0], ['Application Deployment', 20, 20.0],
      ['Services and Networking', 20, 20.0], ['Application Observability and Maintenance', 15, 13.5],
    ], B, 'course covers ~94/100', 46) +
    cmp(['', 'Study on your own (CKAD)'], [
      ['partly', 'container images · choose workload (Deployment, DaemonSet, CronJob) · API deprecations'],
    ], { fs: 14.5, kw: 70, hm: ['#404040', B] }) +
    SIM(' (01-ban-do-de-cuong.mjs; assumes items in a domain weigh equally; marking is the lesson’s judgement, not CNCF’s)'), '') },

  { t: 'Where each domain lives in the cluster', body: two(
    layers([
      { t: 'API server + etcd', s: 'every task passes here: authorised (RBAC), admitted, written to etcd', i: 'door', mau: B },
      { t: 'controllers + scheduler', s: 'Workloads domain: rollouts, self-healing, placing Pods', i: 'gear', mau: P },
      { t: 'kubelet + runtime', s: 'probes, logs, requests/limits — CKA: “this node is broken, fix it”', i: 'server', mau: O },
      { t: 'kube-proxy + CoreDNS + CNI', s: 'Services and Networking: call by name, block with NetworkPolicy', i: 'net', mau: G },
    ]) +
    box('The difference shows here', '<b>CKAD</b> mostly works through the API server; <b>CKA</b> makes you open the machines underneath. API server or kubelet still foreign? Revisit lesson 0.2.', 'lam'),
    box('Reading program 01', 'The road to <b>CKAD</b> is much shorter. For <b>CKA</b> the biggest hole is installing and upgrading with <b>kubeadm</b> plus an HA control plane — this course uses kind, a ready-made cluster.', 'do2') +
    box('“Covered” ≠ fast', 'Covered means a lesson teaches it, not that you can already do it quickly. CRDs and operators: lessons 12.1–12.2 (after the capstone). Building images: Docker 4.1.', ''), 'r64') },

  { t: 'The exam room: lose no easy points', body: `
${flow([
    { t: 'Read', s: 'the box above each task: which host', mau: B },
    { t: 'Connect', s: 'ssh from base · no nested ssh', mau: O },
    { t: 'Do and check', s: 'right name, namespace, state', mau: G },
    { t: 'Leave', s: 'exit to base · never reboot base', mau: P },
  ], { h: 104, fs: 19 })}
${icards([
    ['term', 'Tools on the target host', 'kubectl + <code>k</code> alias + completion, yq, curl, wget, man; <code>sudo -i</code> when needed (ssh: Linux 9.3).', B],
    ['book', 'Allowed docs', 'kubernetes.io/docs + /blog, helm.sh/docs, Quick Reference links; CKA also gateway-api.sigs.k8s.io.', G],
    ['key', 'Keys', '<b>Ctrl+Alt+W</b> instead of Ctrl+W; copy/paste Ctrl+Shift+C / V; INSERT key prohibited.', O],
    ['user', 'ID and room', 'Original government ID, name <b>exactly</b> as registered (family/given swap!). Private room, one monitor, no VM, not a work laptop.', R],
  ], 4)}
${box('Trap — right work, wrong place', 'Correct YAML on the wrong host or in the wrong namespace = the result the task asks for does not exist. Re-read host and namespace for every task, write <code>namespace:</code> or <code>-n</code>, verify with a read command.', 'do2')}` },

  { t: 'Prepare in four stages, hours by weakness', body: `
${flow([
    { t: '1 · Understand', s: 'chapters 1–9 + labs on kind', mau: B },
    { t: '2 · Redo without the lesson', s: 'each item → small timed task', mau: O },
    { t: '3 · Break and fix', s: 'selector, probe, kubelet → events, logs', mau: R },
    { t: '4 · Timed mock', s: 'the two simulator attempts, near ready', mau: G },
  ], { h: 104, fs: 18 })}
${two(hours('CKAD · 40 hours', [
    [14.3, 25, 1, 'Application Environment, Configuration and Security'], [8.6, 15, 1, 'Application Observability and Maintenance'],
    [5.7, 20, 2, 'Application Design and Build'], [5.7, 20, 2, 'Application Deployment'], [5.7, 20, 2, 'Services and Networking'],
  ], B), hours('CKA · 60 hours', [
    [25.0, 25, 0, 'Cluster Architecture, Installation and Configuration'], [20.0, 30, 1, 'Troubleshooting'],
    [6.7, 20, 2, 'Services and Networking'], [5.0, 15, 2, 'Workloads and Scheduling'], [3.3, 10, 2, 'Storage'],
  ], O))}
${SIM(' (02-chia-gio.mjs: weight × remaining weakness — the lesson’s own rule; 40 / 60 h are examples, not the time needed to pass)')}` },

  { t: 'Program 04: generate YAML, match versions', body: two(
    sh(`$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl create cronjob don-rac --image=busybox:1.36 \\
    "--schedule=0 2 * * *" --dry-run=client -o yaml -- echo don
apiVersion: batch/v1
kind: CronJob
metadata:
  name: don-rac
...
          restartPolicy: OnFailure
  schedule: 0 2 * * *`, { title: 'terminal — real output of 04-sinh-yaml.mjs (excerpt)', sm: true, hl: [2] }) +
    cmp(['Program’s own lines', 'Translated'], [
      ['after version', 'exam uses <b>v1.37</b>, this kubectl is <b>3 minors</b> behind ⇒ OUTSIDE ±1: upgrade before studying'],
      ['after CronJob', 're-read with js-yaml: CronJob/don-rac · typed one 109-character line, got <b>22 lines</b> of correctly indented YAML'],
    ], { fs: 15.5, kw: 130, hm: ['#404040', B] }),
    icards([
      ['file', 'Generate, then edit', '<code>--dry-run=client -o yaml</code> only prints, creates nothing. Generate the skeleton by command, edit only what is needed (probes, requests). The same program also prints a 3-replica Deployment in namespace thi.', G],
      ['warn', 'Version skew', 'kubectl is supported within <b>one minor</b> of the API server. 1.34 is also no longer maintained (1.37, 1.36, 1.35 are). Build your practice cluster on the exam’s version.', R],
    ], 1), 'r64') },

  { t: 'From YAML on screen to a finished task', body: two(
    sh(`$ kubectl create namespace thi
$ kubectl config set-context --current --namespace=thi
$ kubectl create deployment web --image=nginx:1.27 \\
    --replicas=3 --dry-run=client -o yaml > web.yaml
# open web.yaml, add readinessProbe and requests, save
$ kubectl apply -f web.yaml
$ kubectl rollout status deployment/web
$ kubectl expose deployment web --port=80 --target-port=80
$ kubectl run thu --image=busybox:1.36 --rm -it \\
    --restart=Never -- wget -qO- http://web
$ kubectl run tam --image=nginx:1.27 --dry-run=client -o yaml > pod.yaml
$ kubectl config set-context --current --namespace=default
$ kubectl delete namespace thi`, { title: 'reference — needs a cluster (commands only)', sm: true }) +
    `<p class="cap" style="margin:0">Printing changes nothing in the cluster — a grader sees only what is <b>in</b> the cluster: generate → edit → apply → check.</p>`,
    yml(`      containers:
      - image: nginx:1.27
        name: nginx
        readinessProbe:
          httpGet:
            path: /
            port: 80
        resources:
          requests:
            cpu: 100m
            memory: 128Mi`, { sm: true, hl: [4, 8] }) + `<p class="cap" style="margin:0">Replace the existing <code>resources: {}</code> — never two resources keys.</p>` +
    box('Three small traps', '<code>kubectl run</code> = one bare Pod, not a Deployment. <code>--port</code> = Service port, <code>--target-port</code> = container port. <code>set-context --namespace</code> <b>stays</b> — switch back after every task.', 'do2'), 'r64') },

  { t: 'Program 05: grade by outcome, not feeling', body: `
${cmp(['bai-lam-nhap.yaml (draft)', 'Result', 'Detail (expected / found)'], [
    ['Task 1 · Deployment web in namespace thi, 3 replicas, nginx:1.27', '<span class="xanh">PASS</span>', ''],
    ['Task 2 · readiness probe HTTP GET / port 80, requests cpu 100m, memory 128Mi', '<span class="do">FAIL</span>', '…readinessProbe.httpGet.port: expected 80, found <b>8080</b><br>…resources.requests.memory: expected 128Mi, found <b>(none)</b>'],
    ['Task 3 · Service web (ClusterIP) port 80 to those Pods', '<span class="do">FAIL</span>', 'metadata.namespace: expected thi, found <b>(none)</b>'],
    ['Result', '<b>1/3</b>', 'tasks passed'],
  ], { fs: 16, kw: 400, hm: ['#404040', R, '#404040'] })}
${SIM(' (05-cham-ket-qua.mjs — a home-made grader, not the Linux Foundation’s)')}
${two(`<svg viewBox="0 0 440 170" width="440" height="170" font-family="Arial" style="flex:none"><defs>${MK('g1', G)}</defs>
<rect x="0" y="20" width="170" height="120" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.4"/><text x="85" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">draft</text><text x="85" y="104" text-anchor="middle" font-size="36" font-weight="800" fill="${R}">1/3</text>
<line x1="174" y1="80" x2="262" y2="80" stroke="${G}" stroke-width="3" marker-end="url(#g1)"/><text x="218" y="70" text-anchor="middle" font-size="14" fill="#555">fix 3 errors</text>
<rect x="268" y="20" width="170" height="120" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.4"/><text x="353" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="${G}">bai-lam-sua</text><text x="353" y="104" text-anchor="middle" font-size="36" font-weight="800" fill="${G}">3/3</text>
<text x="220" y="166" text-anchor="middle" font-size="14.5" fill="#555">same grader, fixed file on the authoring machine</text></svg>`,
    box('None of them is a syntax error', 'Wrong probe port, missing memory request, forgotten Service namespace — the API server would usually <b>accept all three</b>. Only checking the outcome finds them. Habit: “check the result, do not trust the feeling”.', 'do2'), 'r46')}` },

  { t: 'Program 03: practise the 120-minute pace', body: two(
    paceDia() + SIM(' (03-nhip-thi.mjs, 17 hypothetical tasks)'),
    box('Assumptions (the pages say nothing)', 'An unfinished task scores <b>0</b>; you may <b>jump between tasks</b>; pass from 66%. Check them in the simulator.', 'lam') +
    box('Read it', '120 min over 15–20 tasks is 6–8 min each — but tasks are not equally long. The fast candidate passes either way; for the one <b>60% slower</b> the order decides <b>pass or fail</b>: a long task early eats the time of several short ones behind it.', 'xanh') +
    box('Habit', 'First pass: do short tasks, <b>flag and defer</b> long ones; come back with the time left.', ''), '') },

  { t: 'CKAD drill on a separate kind cluster', body: two(
    sh(`$ kind create cluster --name luyen \\
    --config chay/k8s-10-4-chung-chi/kind-luyen.yaml --image <node-image>
$ kubectl config use-context kind-luyen
$ kubectl create namespace thi
$ kubectl apply -f chay/k8s-10-4-chung-chi/bai-lam-sua.yaml
$ kubectl -n thi rollout status deployment/web
$ kubectl -n thi get endpointslices -l kubernetes.io/service-name=web
$ kubectl -n thi run thu --image=busybox:1.36 --rm -it \\
    --restart=Never -- wget -qO- http://web
$ kubectl explain deployment.spec.strategy.rollingUpdate
$ kubectl -n thi set image deployment/web nginx=nginx:1.27-khong-co
$ kubectl -n thi rollout status deployment/web --timeout=30s
$ kubectl -n thi rollout undo deployment/web`, { title: 'reference — cluster luyen, not run in the lesson', sm: true }) +
    `<p class="cap" style="margin:0">Keep <b>labflow</b> (your project); kind v0.33.0 ships a v1.37.0 image; new config so ports 8080/8443/18080 do not clash. Clean up: <code>kind delete cluster --name luyen</code>.</p>` +
    box('Done when', 'You can redo the whole sequence <b>without the lesson</b> and explain why the old Pods were not deleted — answer first, then check the figure.', 'xanh'),
    cmp(['', 'You should see'], [
      ['rollout', 'finishes; EndpointSlice holds <b>3</b> Pod addresses; wget prints the nginx welcome page'],
      ['bad tag', 'rollout times out; new Pod <b>ErrImagePull / ImagePullBackOff</b>, old Pods keep running'],
      ['undo', 'everything recovers'],
    ], { fs: 15.5, kw: 80, hm: ['#404040', G], km: G }) +
    stayDia(), 'r64') },

  { t: 'CKA drill: break a node and repair it', body: two(
    sh(`$ kubectl config use-context kind-luyen
$ docker exec luyen-worker systemctl stop kubelet
$ kubectl get nodes -w
$ kubectl describe node luyen-worker
$ docker exec luyen-worker systemctl status kubelet --no-pager
$ docker exec luyen-worker journalctl -u kubelet --no-pager -n 50
$ docker exec luyen-worker systemctl start kubelet
$ docker exec luyen-control-plane ls /etc/kubernetes/manifests
$ docker exec luyen-control-plane crictl ps
$ kubectl drain luyen-worker2 --ignore-daemonsets --delete-emptydir-data
$ kubectl uncordon luyen-worker2`, { title: 'reference — practice cluster only, not run in the lesson', sm: true }).replace('<pre>', '<pre style="font-size:13px">') +
    box('Done when', 'You can point to the evidence that the fault was in the <b>kubelet</b>, not in the application.', 'xanh'),
    cmp(['Step', 'You should see'], [
      ['stop kubelet', 'node turns <b>NotReady</b>; Conditions <b>Unknown</b> “Kubelet stopped posting node status”'],
      ['status / journal', 'kubelet stopped; last 50 log lines show it stopping'],
      ['start', 'node returns to <b>Ready</b>'],
      ['manifests', 'static Pods: API server, scheduler, controller manager, etcd'],
      ['drain / uncordon', 'node closed to new Pods, then reopened'],
    ], { fs: 15, kw: 120, hm: ['#404040', O] }) +
    box('kind cannot teach kubeadm', 'Install + upgrade from blank machines: practise on a few Linux VMs with the kubeadm docs. A bare Pod blocks drain unless <code>--force</code> (then gone for good).', 'do2'), 'r64') },

  { t: 'Leaked questions, fake certificates — at work', body: two(
    icards([
      ['warn', 'Braindumps (leaked questions)', 'The certification agreement treats spreading or using them as <b>misconduct</b>: scores cancelled, bans, certificates withdrawn. You pay for an unverifiable file and pass without the skill.', R],
      ['search', 'Verify, do not trust a screenshot', 'A certificate image can be edited. The Linux Foundation’s tool looks up <b>last name + certificate ID</b> — use it when hiring or screening teammates.', B],
      ['book', 'A certificate ≠ reading release notes', 'Reddit, 14/03/2023: down for hours after 1.23 → 1.24 — a label that no longer existed (k8s.af). Know what a version removes; rehearse a way back.', O],
    ], 1),
    icards([
      ['user', 'Ask your team lead first', 'Training budget? Does a client project require it? Do not guess on the company’s behalf.', G],
      ['git', 'Exam speed ≠ production', 'Manifests in Git, reviewed; prod via CI/GitOps. In the exam you have broad rights — at work you often only read prod.', B],
      ['clock', 'Track expiry, turn drills into runbooks', 'Note the expiry date; refresh with the upgrade schedule; “break and fix” ⇒ team runbook: symptom, check, fix, who to call.', P],
    ], 1), '') },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', '“Do you have a Kubernetes certificate?” → “Not yet. I put an API and a DB on a kind cluster, did rolling updates, debugged CrashLoopBackOff — let me describe one fault.” (only if true)', '“I am preparing for CKA” with nothing done'],
    ['Fresher', '“CKAD vs CKA?” → CKAD: deploying + configuring apps; CKA adds installation, cluster lifecycle, heavy troubleshooting (30%). Tie it to the job you want', 'calling CKA an advanced level needing CKAD first'],
    ['1–2 yrs', '“You are certified — an incident you solved?” → symptom, evidence (events, logs, exit code), cause, fix, prevention. Why not restart at once? Evidence is lost, the fault returns', 'presenting a practice task as a real incident'],
    ['3+ yrs', '“Require CKA for the whole team?” → depends on the role: cluster owners yes; developers CKAD level or runbook training. Measure: work the team no longer waits on', 'certificate count as proof the system is safe'],
  ], { fs: 16.5, kw: 80, hm: ['#404040', O, R] })}
${box('Your decision, in writing', 'Practice “done when”: the grader prints 3/3, and you have <b>4–6 sentences</b>: will you take the exam, why, and when you will revisit the decision.', 'lam')}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>CKAD / CKA: <b>2-hour hands-on</b> exams, pass at <b>66%</b>, valid <b>2 years</b></li>
<li>Decide by <b>target job</b>, who pays and practice hours — not by fashion</li>
<li>CKAD: applications · CKA: <b>troubleshooting 30%</b> + cluster setup 25%</li>
<li>This course covers most of CKAD; for CKA add <b>kubeadm</b> + <b>HA control plane</b></li>
<li>Prepare by hand: generate YAML, <b>verify results</b>, defer long tasks</li>
<li>Never buy leaked questions; paper ≠ incident experience</li>
</ul>
${box('Next', '<b>10.5 — Lab 10: the managed Kubernetes dossier</b> + milestone 10: bill, upgrade rehearsal, quotas, “VPS or managed?”.', 'lam')}` },
]);
