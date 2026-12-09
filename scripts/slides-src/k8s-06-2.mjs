/**
 * k8s-06-2 — Kubernetes · Chapter 6 · Lesson 6.2 "Requests, limits and OOMKilled" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s06-health-resources-and-scaling.mjs › k8s-6-2-tai-nguyen.
 * Lệnh + YAML = chép NGUYÊN từ bài (YAML trích đoạn, ghi "excerpt"; dòng lệnh dài ngắt bằng "\"). Output kubectl set resources
 * --local = YAML thật (phần resources do 00-manifest in ra). Output 01/02/03/04/05/06/07/09 in TIẾNG VIỆT ⇒ slide vẽ lại bằng
 * bảng/hình tiếng Anh (số giữ nguyên, nhãn dịch), ghi "Vietnamese output translated"; 02/03/04/05 là MÔ PHỎNG (bài ghi rõ);
 * 06/07/09 là tiến trình thật trên máy soạn bài. Lệnh trên cụm kind bài ghi "not run" ⇒ terminal nhãn "reference", không output.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-06-2', code: 'K8S 6.2', title: 'Requests, limits and OOMKilled', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b';
const SV = (W, H) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
const MK = (id, m) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;

/* Một container: 0 → request (đã giữ chỗ) → limit (được vượt nếu node rảnh) → quá limit (CPU bị bóp / RAM bị giết). */
const gauge = () => {
  const W = 1110, H = 150, x0 = 10, x1 = 600, x2 = 860, x3 = 1100;
  let s = SV(W, H);
  s += `<rect x="${x0}" y="40" width="${x1 - x0}" height="54" rx="8" fill="${G}22" stroke="${G}" stroke-width="2.5"/>`;
  s += `<text x="${(x0 + x1) / 2}" y="73" text-anchor="middle" font-size="19" font-weight="700" fill="${G}">reserved by the request — the scheduler counts this</text>`;
  s += `<rect x="${x1}" y="40" width="${x2 - x1}" height="54" fill="${O}18" stroke="${O}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  s += `<text x="${(x1 + x2) / 2}" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="${N}">burst if the node</text><text x="${(x1 + x2) / 2}" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="${N}">has room</text>`;
  s += `<rect x="${x2}" y="40" width="${x3 - x2}" height="54" rx="8" fill="${R}18" stroke="${R}" stroke-width="2.5"/>`;
  s += `<text x="${(x2 + x3) / 2}" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">CPU: throttled</text><text x="${(x2 + x3) / 2}" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">memory: killed</text>`;
  s += `<line x1="${x1}" y1="22" x2="${x1}" y2="112" stroke="${B}" stroke-width="3.5"/><text x="${x1}" y="16" text-anchor="middle" font-size="17" font-weight="800" fill="${B}">requests</text>`;
  s += `<line x1="${x2}" y1="22" x2="${x2}" y2="112" stroke="${R}" stroke-width="3.5"/><text x="${x2}" y="16" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">limits</text>`;
  s += `<text x="${x1}" y="136" text-anchor="middle" font-size="16" fill="#555">used by the scheduler for placement</text><text x="${x2 + 10}" y="136" text-anchor="start" font-size="16" fill="#555">enforced by the Linux kernel</text>`;
  return s + '</svg>';
};

/* 3 bản sao: tổng request 768Mi vs tổng limit 1152Mi (overcommit). */
const overcommit = () => {
  const W = 430, H = 190, sx = 0.3; // MiB → px
  let s = SV(W, H);
  const row = (y, lab, per, n, m, tot) => {
    let t = `<text x="0" y="${y - 8}" font-size="17" font-weight="800" fill="${m}">${lab}</text>`;
    for (let i = 0; i < n; i++) t += `<rect x="${i * per * sx}" y="${y}" width="${per * sx - 3}" height="40" rx="5" fill="${m}22" stroke="${m}" stroke-width="2"/><text x="${i * per * sx + per * sx / 2}" y="${y + 26}" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${per}Mi</text>`;
    return t + `<text x="${n * per * sx + 6}" y="${y + 26}" font-size="18" font-weight="800" fill="#333">${tot}</text>`;
  };
  s += row(30, 'Requests (reserved)', 256, 3, G, '768Mi');
  s += row(110, 'Limits (ceilings)', 384, 3, R, '1152Mi');
  s += `<text x="0" y="182" font-size="16" fill="#555">Σ limits may exceed the node · Σ requests may not</text>`;
  return s + '</svg>';
};

/* Bộ lập lịch cộng request: 2 node × (CPU, RAM), 8 Pod 250m/256Mi. */
const sched = () => {
  const W = 1110, H = 236, x0 = 200, bw = 640;
  let s = SV(W, H);
  const bar = (y, lab, base, baseLab, max, pods, unit, m) => {
    let t = `<text x="${x0 - 12}" y="${y + 22}" text-anchor="end" font-size="17" font-weight="700" fill="#444">${lab}</text>`;
    t += `<rect x="${x0}" y="${y}" width="${bw}" height="32" rx="5" fill="#fff" stroke="#bbb" stroke-width="1.5"/>`;
    const k = bw / max, bx = base * k;
    t += `<rect x="${x0}" y="${y}" width="${bx}" height="32" rx="5" fill="#d9d9d9" stroke="#999"/><text x="${x0 + bx / 2}" y="${y + 21}" text-anchor="middle" font-size="14" fill="#444">${baseLab}</text>`;
    pods.forEach((p, i) => {
      const px = x0 + bx + i * unit * k;
      t += `<rect x="${px}" y="${y}" width="${unit * k - 1.5}" height="32" fill="${m}33" stroke="${m}" stroke-width="1.5"/><text x="${px + unit * k / 2}" y="${y + 21}" text-anchor="middle" font-size="${unit * k > 40 ? 15 : 13}" font-weight="700" fill="${m}">${p}</text>`;
    });
    const used = base + pods.length * unit;
    return t + `<text x="${x0 + bw + 10}" y="${y + 22}" font-size="15" fill="#333">${used}${unit === 250 ? 'm' : ''}/${max}${unit === 250 ? 'm' : ' MiB'}</text>`;
  };
  s += `<text x="0" y="56" font-size="19" font-weight="800" fill="${B}">worker-1</text>`;
  s += bar(10, 'CPU', 700, 'postgres+redis', 2000, [1, 3, 5, 6, 7], 250, B);
  s += bar(50, 'memory', 2560, 'postgres+redis', 4096, [1, 3, 5, 6, 7], 256, B);
  s += `<text x="0" y="166" font-size="19" font-weight="800" fill="${O}">worker-2</text>`;
  s += bar(120, 'CPU', 1500, 'web', 2000, [2, 4], 250, N);
  s += bar(160, 'memory', 1024, 'web', 4096, [2, 4], 256, N);
  s += `<rect x="960" y="70" width="148" height="108" rx="12" fill="${R}14" stroke="${R}" stroke-width="2.5"/>`;
  s += `<text x="1034" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="${R}">Pod 8</text><text x="1034" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">Pending</text><text x="1034" y="154" text-anchor="middle" font-size="14" fill="#444">both nodes short</text><text x="1034" y="171" text-anchor="middle" font-size="14" fill="#444">of CPU</text>`;
  s += `<text x="${x0}" y="224" font-size="15" fill="#555">requested amounts · numbers = Pod order · grey = Pods already running (cum.yaml)</text>`;
  return s + '</svg>';
};

/* Bóp CPU: cùng 120 ms việc — không limit vs limit 100m (10 ms mỗi chu kỳ 100 ms). */
const throttle = () => {
  const W = 1110, H = 168, x0 = 170, k = 0.75; // ms → px, 0..1200
  let s = SV(W, H);
  s += `<text x="${x0 - 12}" y="44" text-anchor="end" font-size="17" font-weight="800" fill="${G}">no CPU limit</text>`;
  s += `<rect x="${x0}" y="24" width="${120 * k}" height="30" rx="4" fill="${G}" /><text x="${x0 + 120 * k + 10}" y="45" font-size="16" font-weight="700" fill="${G}">done at 120 ms</text>`;
  s += `<text x="${x0 - 12}" y="98" text-anchor="end" font-size="17" font-weight="800" fill="${R}">limit 100m</text>`;
  for (let p = 0; p < 12; p++) {
    const x = x0 + p * 100 * k;
    if (p < 11) s += `<rect x="${x + 10 * k}" y="78" width="${90 * k - 2}" height="30" fill="#e3e3e3" stroke="#c4c4c4"/>`;
    s += `<rect x="${x}" y="78" width="${10 * k}" height="30" fill="${G}"/>`;
    s += `<line x1="${x}" y1="70" x2="${x}" y2="116" stroke="#999" stroke-width="1" stroke-dasharray="3 3"/>`;
  }
  s += `<text x="${x0 + 1110 * k + 8}" y="99" font-size="16" font-weight="700" fill="${R}">1110 ms</text>`;
  [0, 200, 400, 600, 800, 1000].forEach((t) => { s += `<text x="${x0 + t * k}" y="136" text-anchor="middle" font-size="14" fill="#666">${t} ms</text>`; });
  s += `<text x="${x0}" y="160" font-size="15" fill="#555">green = 10 ms of running allowed per 100 ms period · grey = throttled, waiting for the next period (11 times)</text>`;
  return s + '</svg>';
};

/* Hai trần của Node: heap V8 (trong) và memory limit (ngoài). */
const twoCeilings = () => {
  const W = 1110, H = 214;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="990" height="191" font-family="Arial" style="flex:none;align-self:center">` + `<defs>${MK('tc', N)}</defs>`;
  s += `<rect x="0" y="8" width="470" height="198" rx="14" fill="${R}0d" stroke="${R}" stroke-width="2.5"/>`;
  s += `<text x="16" y="36" font-size="18" font-weight="800" fill="${R}">OUTER · container memory limit 384Mi</text>`;
  s += `<rect x="16" y="52" width="270" height="140" rx="12" fill="${B}14" stroke="${B}" stroke-width="2.5"/>`;
  s += `<text x="151" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="${B}">INNER · V8 heap 288 MB</text>`;
  s += `<text x="151" y="106" text-anchor="middle" font-family="Menlo,monospace" font-size="13" fill="#333">--max-old-space-size=288</text>`;
  s += `<text x="151" y="140" text-anchor="middle" font-size="16" fill="#444">JavaScript objects</text><text x="151" y="164" text-anchor="middle" font-size="15" fill="#666">(75% of the limit)</text>`;
  s += `<text x="378" y="104" text-anchor="middle" font-size="16" fill="#444">Buffers,</text><text x="378" y="126" text-anchor="middle" font-size="16" fill="#444">native memory,</text><text x="378" y="148" text-anchor="middle" font-size="16" fill="#444">emptyDir (Memory)</text>`;
  s += `<line x1="288" y1="70" x2="556" y2="54" stroke="${N}" stroke-width="2.8" marker-end="url(#tc)"/><line x1="472" y1="160" x2="556" y2="160" stroke="${N}" stroke-width="2.8" marker-end="url(#tc)"/>`;
  s += `<rect x="560" y="8" width="550" height="92" rx="12" fill="${B}12" stroke="${B}" stroke-width="2.2"/>`;
  s += `<text x="576" y="36" font-size="18" font-weight="800" fill="${B}">Heap fills first ⇒ Node aborts ITSELF (SIGABRT)</text>`;
  s += `<text x="576" y="62" font-size="16" fill="#333">reason <tspan font-weight="700">Error</tspan>, usually code <tspan font-weight="700">134</tspan> (128 + 6)</text>`;
  s += `<text x="576" y="86" font-size="16" fill="#333">log: “JavaScript heap out of memory” · no OOMKilled</text>`;
  s += `<rect x="560" y="114" width="550" height="92" rx="12" fill="${R}12" stroke="${R}" stroke-width="2.2"/>`;
  s += `<text x="576" y="142" font-size="18" font-weight="800" fill="${R}">Limit hit first ⇒ the KERNEL sends SIGKILL</text>`;
  s += `<text x="576" y="168" font-size="16" fill="#333">reason <tspan font-weight="700">OOMKilled</tspan>, code <tspan font-weight="700">137</tspan> (128 + 9)</text>`;
  s += `<text x="576" y="192" font-size="16" fill="#333">no error line — SIGKILL cannot be caught</text>`;
  return s + '</svg>';
};

/* Đo thật 07: RSS nghỉ/đỉnh và gợi ý request/limit (giả định của bài) cho 1 và 20 người gọi. */
const measure = () => {
  const W = 440, H = 214, x0 = 86, k = 1.65; // MiB → px (0..200)
  let s = SV(W, H);
  const row = (y, lab, idle, peak, rq, lim) => {
    let t = `<text x="${x0 - 8}" y="${y + 31}" text-anchor="end" font-size="16" font-weight="800" fill="#333">${lab}</text>`;
    t += `<rect x="${x0}" y="${y + 10}" width="${peak * k}" height="32" rx="4" fill="${O}33" stroke="${O}" stroke-width="2"/>`;
    t += `<rect x="${x0}" y="${y + 10}" width="${idle * k}" height="32" rx="4" fill="#d9d9d9" stroke="#999"/>`;
    t += `<text x="${x0 + idle * k / 2}" y="${y + 32}" text-anchor="middle" font-size="14" fill="#333">idle ${idle}</text>`;
    t += `<text x="${x0 + idle * k + 6}" y="${y + 32}" font-size="14" font-weight="700" fill="${N}">peak ${peak}</text>`;
    t += `<line x1="${x0 + rq * k}" y1="${y}" x2="${x0 + rq * k}" y2="${y + 52}" stroke="${G}" stroke-width="3"/><text x="${x0 + rq * k}" y="${y + 70}" text-anchor="middle" font-size="14" font-weight="700" fill="${G}">req ${rq}</text>`;
    t += `<line x1="${x0 + lim * k}" y1="${y}" x2="${x0 + lim * k}" y2="${y + 52}" stroke="${R}" stroke-width="3"/><text x="${x0 + lim * k}" y="${y + 70}" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">lim ${lim}</text>`;
    return t;
  };
  s += row(4, '1 caller', 52, 65, 96, 128);
  s += row(100, '20 callers', 52, 126, 128, 192);
  s += `<text x="0" y="${H - 4}" font-size="14" fill="#666">RSS in MiB · req/lim = the program’s suggestion</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — Health, resources, scaling', bai: '6.2' }, [
  { cover: true, t: 'Requests, limits<br>and OOMKilled', sub: 'The request decides where a Pod is placed,<br>the limit decides how it is held back.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Write <b>requests</b> and <b>limits</b> correctly — units included — and know who reads each one</li>
<li>Explain why a Pod is <b>Pending</b> on a node that is almost idle</li>
<li>Read the <b>QoS class</b> and predict who is evicted first when a node runs short</li>
<li>Tell <b>OOMKilled</b> apart from a Node heap crash, a probe kill, eviction and CPU throttling</li>
<li>Know what the kubelet does when the <b>whole node</b> runs short of memory</li>
<li>Choose numbers from a <b>real measurement</b>, not a guess</li>
</ul>
${box('Key idea', 'Exit code <b>137</b> only says “SIGKILL”. It does not say who sent it — the <b>reason</b> and the <b>events</b> do.', 'lam')}` },

  { t: 'The reserved portion and the most you may take', body: `
<p style="margin:0">A restaurant chain: each kitchen crew reserves portions — “keep 2 meals for us” — and the manager only places a crew in a branch with enough <b>unreserved</b> portions. That is the <b>request</b>. Each crew also has a maximum: “no more than 3”. That is the <b>limit</b>.</p>
${gauge()}
${icards([
    ['cpu', 'CPU — compressible', 'Too little ⇒ you run <b>slower</b>; nothing dies.', B],
    ['db', 'Memory — incompressible', 'Cannot be taken back gradually: crossing the ceiling ⇒ <b>killed</b>.', R],
    ['box', 'Per container', 'The Pod’s number is the sum of its containers. Pod-level resources: beta since 1.34.', O],
  ], 3)}` },

  { t: 'Units: one wrong letter, a factor of a billion', body: two(
    cmp(['CPU (cores)', 'Value'], [
      ['1', '1 core'], ['0.5', '0.5 core'], ['500m', '0.5 core — “500 millicpu”'], ['100m', '0.1 core · smallest step 1m'],
    ], { fs: 20, kw: 150, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">$ node chay/k8s-6-2-tai-nguyen/01-don-vi.mjs — real run, Vietnamese output translated</p>`,
    cmp(['Memory (bytes)', 'Value'], [
      ['128Mi', '134217728 bytes (1024 × 1024 × 128)'], ['128M', '128000000 bytes'],
      ['1Gi', '1073741824 bytes'], ['1G', '1000000000 bytes'],
      ['<span style="color:#ffd0c8">400m</span>', '<span class="do">0.4 byte ← written by mistake: not even 1 byte!</span>'],
    ], { fs: 20, kw: 170, hm: ['#404040', G] }) + `<p style="margin:0;font-size:20px">1Gi is larger than 1G by <b>70.3 MiB</b>.</p>`) +
    box('Trap: memory: 400m', 'You meant 400 megabytes; you wrote <b>0.4 byte</b>. A lowercase <code>m</code> means one thousandth. Always write memory with <b>Mi</b> or <b>Gi</b>, and keep <b>m</b> for CPU.', 'do2') },

  { t: 'The LabFlow API manifest', body: two(
    yml(`containers:
  - name: api
    image: node:22-alpine
    command: ["node", "-e", "setInterval(() => {}, 1000)"]
    env:
      - name: NODE_OPTIONS
        value: --max-old-space-size=288
    resources:
      requests:
        cpu: 250m
        memory: 256Mi
      limits:
        memory: 384Mi`, { hl: [9, 10, 11, 12, 13] }) + `<p class="cap" style="margin:0">k8s/labflow-api.yaml, excerpt — Deployment, <code>replicas: 3</code>, namespace bai-6-2. The image only idles: enough to learn placement.</p>`,
    overcommit() +
    box('Line by line', 'Each Pod reserves <b>250m + 256Mi</b>; memory may not pass <b>384Mi</b>; <b>no CPU ceiling</b> (slide 10). The heap is capped at 288 MB = <b>75%</b> of 384 (OS 8.5).', 'lam'), 'r64') },

  { t: 'Editing without a cluster — and the defaults', body: two(
    sh(`$ kubectl set resources \\
    -f chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml \\
    --local --limits=cpu=500m,memory=512Mi -o yaml
limits:
  cpu: 500m
  memory: 512Mi
requests:
  cpu: 250m
  memory: 256Mi`, { title: 'real kubectl, no cluster — resources part (00-manifest.mjs)', sm: true, hl: [4, 5, 6] }) +
    cmp(['Field', 'File (unchanged)', 'Printed copy'], [
      ['CPU limit', 'none', '500m'], ['memory limit', '384Mi', '512Mi'], ['288 MB heap vs limit', '75%', 'about 56%'],
    ], { fs: 18, kw: 200, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">Change the ceiling for real ⇒ revisit <code>--max-old-space-size</code> too.</p>`,
    yml(`apiVersion: v1
kind: LimitRange
metadata:
  name: mac-dinh
  namespace: bai-6-2
spec:
  limits:
    - type: Container
      defaultRequest:
        cpu: 100m
        memory: 128Mi
      default:
        memory: 256Mi`, { sm: true, hl: [9, 12] }) +
    box('Limit without a request?', 'Kubernetes <b>copies the limit into the request</b> — and LimitRange cannot override that. Only a 512Mi limit ⇒ request <b>512Mi</b>, not 128Mi. <code>default</code> = the default <b>limit</b>. Only new Pods are affected.', 'do2')) },

  { t: 'From manifest to cgroup: who reads which number', body: `
${layers([
    { t: '1 · API server', s: 'admission: <b>LimitRange</b> fills defaults, <b>ResourceQuota</b> rejects what exceeds the quota (1.4); stored in etcd', i: 'shield', mau: B },
    { t: '2 · scheduler', s: 'picks a node by <b>requests</b>: drop nodes without room, score the rest — actual usage is <b>not</b> considered', i: 'map', mau: O },
    { t: '3 · kubelet', s: 'derives the <b>QoS class</b>, asks the container runtime to create the containers', i: 'server', mau: N },
    { t: '4 · Linux kernel', s: 'cgroups: CPU request ⇒ <b>weight</b> under contention · CPU limit ⇒ <b>quota</b> · memory limit ⇒ <b>hard ceiling</b>', i: 'cpu', mau: R },
  ])}
${box('allocatable', 'The scheduler works with what a node can give to Pods <b>after system reservations</b> — not the raw machine size.', 'lam')}` },

  { t: 'The scheduler only adds up requests', body: `
${sched()}
${two(box('Idle node, Pending Pod', 'A node can be really idle (CPU near 0%) while a Pod stays <b>Pending</b> — the room is <b>reserved</b>. Requests too high = paying for machines that sit empty. One missing resource rules a node out: worker-2 still has memory, no CPU.', 'do2'),
    box('Full cluster + new version', 'A rolling update creates a <b>new Pod first</b> (maxSurge, 2.2). No room ⇒ it stays Pending and the rollout stalls. Keep headroom for <b>at least one extra Pod</b>.', ''))}
<p class="cap" style="margin:0"><code>node chay/k8s-6-2-tai-nguyen/03-xep-lich.mjs 8</code> — simulation (only the rule “requests ≤ allocatable” is exact), Vietnamese output translated.</p>` },

  { t: 'Over the CPU ceiling: throttled, not killed', body: `
${throttle()}
${two(cmp(['CPU limit', 'Quota per 100 ms', 'Done after', 'Throttled periods'], [
    ['100m', '10 ms', '<b class="do">1110 ms</b>', '11'], ['250m', '25 ms', '420 ms', '4'], ['500m', '50 ms', '220 ms', '2'],
    ['1', '100 ms', '120 ms', '0'], ['not set', '100 ms', '120 ms', '0'],
  ], { fs: 17, kw: 100, hm: ['#404040', B, O, R] }) + `<p class="cap" style="margin:0">04-bop-cpu.mjs — idealised simulation (cgroup v2 <code>cpu.max</code>): one request needs 120 ms of CPU, 1 thread. Translated.</p>`,
    box('It chains into probes', 'A throttled app answers <code>/livez</code> later than timeoutSeconds ⇒ the kubelet <b>kills</b> it (6.1). You see restarts, but the cause is <b>CPU</b>. The app is oddly slow while the CPU chart looks low.', 'do2'), 'r64')}` },

  { t: 'Seeing throttling — and whether to set a CPU limit', body: two(
    sh(`$ kubectl exec <pod> -n <ns> -- cat /sys/fs/cgroup/cpu.stat`, { title: 'reference — needs a cluster (cgroup v2 node)', sm: true }) +
    cmp(['Line', 'Meaning'], [
      ['nr_periods', 'Quota periods passed while the container had work'],
      ['nr_throttled', 'How many of them were throttled (quota used up)'],
      ['throttled_usec', 'Total forced waiting, in µs (1 s = 1,000,000)'],
    ], { fs: 18, kw: 150, hm: ['#404040', B] }) +
    box('Cumulative — subtract two readings', 'Made-up practice numbers: nr_periods +600, nr_throttled +150 ⇒ <b>1 period in 4</b> throttled. No CPU limit ⇒ nr_throttled never grows.', 'lam'),
    cmp(['Choice', 'You gain', 'You lose'], [
      ['With a CPU limit', 'Predictable usage; one Pod cannot take all idle CPU; can be Guaranteed', 'Throttled <b>even when the node is idle</b>'],
      ['CPU request only', 'Borrows idle CPU; under contention still gets a share by request', 'Speed depends on neighbours; never Guaranteed'],
    ], { fs: 18, kw: 120, hm: ['#404040', G, R] }) +
    box('No answer is right everywhere', 'Many teams set the CPU <b>request</b> and drop the CPU limit for latency-sensitive APIs; a company may require limits to split costs. <b>Always set requests. For memory, set both.</b>', 'xanh')) },

  { t: 'The three QoS classes', body: `
${icards([
    ['shield', 'Guaranteed', 'Every container: request <b>and</b> limit for CPU <b>and</b> memory, above zero, request = limit.', G],
    ['layers', 'Burstable', 'Not Guaranteed, but at least one CPU/memory request or limit exists.', O],
    ['warn', 'BestEffort', 'No container declares CPU or memory at all.', R],
  ], 3)}
${cmp(['Pod (k8s/qos.yaml)', 'Containers: requests | limits', 'QoS', 'oom_score_adj'], [
    ['qos-guaranteed', 'app: 250m 128Mi | 250m 128Mi', '<b>Guaranteed</b>', '-997'],
    ['qos-chi-co-limit <span style="font-weight:400">(limit only)</span>', 'app: 100m 64Mi | 100m 64Mi ← request <b>copied</b>', '<b>Guaranteed</b>', '-997'],
    ['qos-burstable', 'app: 100m 128Mi | – 256Mi', 'Burstable', '969'],
    ['qos-sidecar-quen', 'app: 100m 128Mi | 100m 128Mi · <b>log-agent: – | –</b>', '<b class="do">Burstable</b>', '969 · 999'],
    ['qos-besteffort', 'app: – | –', 'BestEffort', '1000'],
  ], { fs: 17, kw: 280, hm: ['#404040', B, G, R] })}
<p class="cap" style="margin:0">02-qos.mjs — simulation, node assumed 4Gi, translated. QoS is <b>derived</b>, not declared; fixed at creation. A forgotten sidecar drops the whole Pod to Burstable. Higher oom_score_adj = picked first by the kernel.</p>` },

  { t: 'OOMKilled: crossing your own ceiling', body: `
${flow([
    { t: '1 · Hit the ceiling', s: 'memory = limit', mau: O },
    { t: '2 · Kernel SIGKILL', s: 'no log, no cleanup', mau: R },
    { t: '3 · kubelet records', s: 'OOMKilled · 137', mau: N },
    { t: '4 · Restart', s: 'same Pod, same node', mau: B },
    { t: '5 · Repeat', s: 'CrashLoopBackOff', mau: R },
  ], { h: 120, fs: 19 })}
${icards([
    ['bolt', 'Reactive enforcement', 'The kernel acts when the cgroup hits the ceiling and nothing more can be reclaimed.', R],
    ['sync', 'A restart only buys time', 'It does not fix a limit that is too low, nor a memory leak. Back-off 10 s, 20 s … 300 s.', O],
    ['layers', 'The whole process group', 'On cgroup v2 the kubelet makes an OOM kill take the container’s whole process group.', B],
    ['db', 'Everything counts', 'Not only the heap: Node <b>Buffers</b>, and a RAM-backed <code>emptyDir</code> (<code>medium: Memory</code>).', N],
  ], 2)}` },

  { t: 'A common Node case: the heap fills first', body: `
${twoCeilings()}
${cmp(['09-heap.mjs · real process', 'Result with a heap of only 32 MB (labels translated)'], [
    ['exit', 'code=null signal=<b>SIGABRT</b> · the shell reports exit code <b>134</b> = 128 + 6'],
    ['stderr', '<code>FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory</code>'],
  ], { fs: 16, kw: 220, hm: ['#404040', B] })}
${box('How to fix', 'Hunt a <b>leak</b> first (array, Map, cache that only grows). Needs more? Raise heap <b>and</b> limit together (384/512, not 288/384).', 'xanh')}
<p class="cap" style="margin:0">macOS arm64, Node 26.8.1. On a cluster the code may differ (PID 1); reliable clue: “heap out of memory” in <code>logs --previous</code>.</p>` },

  { t: '137 does not mean OOM', body: two(
    cmp(['06-137.mjs — real processes', 'code', 'signal'], [
      ['1 · exits normally', '0', 'null'], ['2 · uncaught error', '1', 'null'], ['3 · sent SIGTERM', 'null', 'SIGTERM'],
      ['4 · sent SIGKILL (<b>not</b> OOM)', 'null', '<b class="do">SIGKILL</b>'],
    ], { fs: 17, kw: 250, hm: ['#404040', B, R] }) + `<p class="cap" style="margin:0">Shell reports a process killed by <code>kill -9</code> with exit code: <b>137</b>. Translated.</p>`,
    box('cuongthai.com, same number, different causes', '06/07/2026: two deploy processes raced recreating the backend ⇒ <b>Exited (137)</b> + an orphan container. Another time a build on the VPS ran out of RAM — also <b>137</b>.', 'do2'), 'r64') +
    cmp(['You see', 'Who did it', 'How to recognise it', 'First fix'], [
      ['OOMKilled, 137', 'Kernel: over the limit (or node out)', '<code>lastState.terminated.reason</code>', 'Measure, hunt leaks, then raise'],
      ['Error, 134 (typical)', 'Node: V8 heap hit its ceiling', '“JavaScript heap out of memory”', 'Leaks, or heap + limit together'],
      ['Error, 137', 'kubelet SIGKILL after grace (liveness)', 'Events: failed probe + Killing', 'Probes, CPU, SIGTERM handling'],
      ['Failed, Evicted', 'kubelet: node short of a resource', 'Message names the resource', 'Correct requests, inspect node'],
      ['Pending', 'Scheduler: no node fits', 'FailedScheduling: Insufficient cpu', 'Lower request or add a node'],
    ], { fs: 16, kw: 170, hm: ['#404040', R, B, G] }) },

  { t: 'The whole node runs short: eviction', body: two(
    cmp(['#', 'Pod', 'QoS', 'request', 'using', 'over'], [
      ['1', 'import-csv', 'Burstable', '128', '1500', '<b class="do">1372</b>'],
      ['2', 'bao-cao-tam', 'BestEffort', '0', '200', '200'],
      ['3', 'labflow-api', 'Burstable', '256', '350', '94'],
      ['4', 'postgres', 'Guaranteed', '1024', '900', '-124'],
      ['5', 'worker-thong-bao', 'Burstable', '512', '300', '-212'],
    ], { fs: 17, hm: ['#404040', B, O, G, N, R] }) + `<p class="cap" style="margin:0">05-duoi-pod.mjs — simulation, MiB, translated. Order: (1) over its request? (2) Priority (3) by how much. <b>Not</b> by QoS class.</p>` +
    steps(['Evict import-csv — its 1500 MiB returns', 'Check the node: memory back above the threshold?', 'Yes ⇒ <b>stop</b>; the other four stay']),
    cmp(['If the KERNEL acts first', 'oom_score_adj'], [
      ['bao-cao-tam', '1000'], ['import-csv', '969'], ['labflow-api', '938'], ['worker-thong-bao', '875'], ['postgres', '-997'],
    ], { fs: 17, kw: 200, hm: ['#404040', R] }) +
    box('Hard threshold', 'Default <code>memory.available&lt;100Mi</code>. No grace period, ignores PodDisruptionBudget (6.4). A Deployment gets a replacement, usually elsewhere.', 'do2'), 'r64') },

  { t: 'Choosing numbers: measure first, guess later', body: two(
    measure() + `<p class="cap" style="margin:0">07-do-de-chon-so.mjs — real server, 400 requests (20 callers: 0.55 s, CPU 0.86 core · 1 caller: 1.22 s, CPU 0.37 core). Authoring machine; translated.</p>` +
    box('Same app, different numbers', 'Measure at a quiet hour + tight limit = <b>OOMKilled at peak</b>. “Peak × 1.5” is only the lesson’s starting assumption.', 'do2'),
    `<p style="margin:0;font-size:21px;font-weight:700;color:${B}">Memory</p>` +
    steps(['Measure under <b>realistic load</b>, long enough to see a climb', '<b>request</b> = everyday peak, rounded up · <b>limit</b> = heaviest expected peak + headroom', 'Watch with <code>kubectl top</code> (metrics-server, 6.3) and adjust']) +
    `<p style="margin:0;font-size:21px;font-weight:700;color:${O}">CPU request</p>` +
    steps(['Average CPU per replica, everyday load', 'cores × 1000: 0.37 ⇒ 370m', 'round up: <code>cpu: 400m</code>, then watch']) +
    `<p class="cap" style="margin:0">Not numbers to copy. Changing resources ⇒ new rollout; in-place resize (<code>--subresource resize</code>) is stable since 1.35.</p>`, 'r46') },

  { t: 'Step by step on your kind cluster', body: two(
    sh(`$ kubectl apply -f \\
    chay/k8s-6-2-tai-nguyen/k8s/00-namespace.yaml
$ kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/qos.yaml
$ kubectl get pods -n bai-6-2 -o custom-columns=\\
TEN:.metadata.name,QOS:.status.qosClass`, { title: 'step 1 · QoS classes — reference', sm: true }) +
    sh(`$ kubectl apply -f chay/k8s-6-2-tai-nguyen/k8s/an-ram.yaml
$ kubectl get pod an-ram -n bai-6-2 -w
# Ctrl+C to leave, then:
$ kubectl describe pod an-ram -n bai-6-2
$ kubectl logs an-ram -n bai-6-2 --previous
$ kubectl get pod an-ram -n bai-6-2 -o \\
    jsonpath='{.status.containerStatuses[0].lastState}'`, { title: 'step 2 · OOMKilled on purpose — reference', sm: true }),
    sh(`$ kubectl apply -f \\
    chay/k8s-6-2-tai-nguyen/k8s/labflow-api.yaml
$ kubectl rollout status deployment/labflow-api -n bai-6-2
$ kubectl set resources deployment/labflow-api \\
    -n bai-6-2 --requests=cpu=100
$ kubectl get pods -n bai-6-2 -l app=labflow-api
$ kubectl get events -n bai-6-2 \\
    --field-selector reason=FailedScheduling
$ kubectl rollout undo deployment/labflow-api -n bai-6-2`, { title: 'step 3 · ask for 100 cores — reference', sm: true }) +
    box('You should see (not run — no cluster)', '① 2 Guaranteed, 2 Burstable, 1 BestEffort. ② an-ram (8 MiB more every 200 ms, 96Mi ceiling): OOMKilled → CrashLoopBackOff; Last State <b>OOMKilled</b>, Exit Code <b>137</b>; the log stops with no error. ③ Old Pods Running, one new Pod <b>Pending</b>, FailedScheduling on CPU.', 'lam') +
    `<p class="cap" style="margin:0">kind: each node reports your whole Docker machine — three nodes ≠ three times the resources.</p>`) },

  { t: 'Attacker’s view, one VPS, and companies', body: two(
    box('Attacker: no machine needed to take you down', 'A huge upload the API reads fully into RAM ⇒ <b>OOMKilled</b>; repeat it and every replica dies. A compromised container with no limits <b>mines crypto</b> on your CPU.', 'do2'),
    box('cuongthai.com: one VPS, 6 GB', 'Compose memory limits give the “ceiling” part; requests, placement, QoS have nothing to do on one machine. Do now: cap each service, <b>add the caps up</b>, compare with real RAM.', 'lam')) +
    icards([
      ['shield', 'Inside the app', 'Limit body size and concurrent work; process files as streams.', G],
      ['lock', 'In the namespace', 'Memory limits, ResourceQuota, LimitRange.', B],
      ['chart', 'Alert', 'Growing RESTARTS, odd CPU — limits only contain damage.', O],
      ['git', 'Companies: Git + overlays', 'Reviewed like code; dev/prod via Kustomize (4.4); CI/GitOps.', B],
      ['money', 'Per namespace', 'Cost per namespace; compare requests with real usage.', G],
      ['book', 'OOMKilled runbook', 'describe + <code>--previous</code> → memory graph → what changed.', N],
    ], 3) },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer'], [
    ['Intern', 'requests vs limits?', 'The scheduler reserves by request; the limit is enforced at run time. Pending on an idle node: it adds requests, ignores usage.'],
    ['Intern', 'A Pod is OOMKilled. What do you do?', 'Last State + previous log, the limit, the memory graph. No error in the log: SIGKILL cannot be caught. Not just “raise the limit”.'],
    ['1–2 yrs', 'QoS classes — how to get Guaranteed?', 'Every container, CPU and memory, request = limit; a sidecar can demote the Pod. Guaranteed is still OOMKilled over its own limit.'],
    ['3+ yrs', 'p99 latency up, average CPU low?', '<code>nr_throttled</code> in cpu.stat; revisit the CPU limit. Throttling happens per 100 ms; charts average much longer. Not only more replicas.'],
  ], { kw: 110, fs: 21, hm: ['#404040', O, G] }) + box('Common mistakes', '“The request is the minimum the app will use” · “Guaranteed is never killed” · reading 137 as OOM without looking at the reason.', 'do2') },

  { t: 'Summary', to: true, body: `
<ul>
<li>The scheduler places by <b>request</b>; the Linux kernel enforces <b>limits</b> at run time</li>
<li>Over the CPU ceiling you are <b>throttled</b>; over the memory ceiling you are <b>killed</b></li>
<li><b>Guaranteed</b> = every container, request = limit, for CPU and memory</li>
<li><b>137</b> only says “SIGKILL”; the reason and events say why</li>
<li>Node short of memory ⇒ Pods <b>over their requests</b> are evicted first, by priority and excess</li>
<li><b>Measure under load</b> before choosing numbers; keep room for one extra Pod</li>
</ul>
${box('Next', '<b>6.3 — Horizontal Pod Autoscaler</b>: let the number of Pods follow CPU — and when adding Pods cannot save you.', 'lam')}` },
]);
