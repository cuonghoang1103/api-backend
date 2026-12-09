/**
 * k8s-10-2 — Kubernetes · Chapter 10 · Lesson 10.2 "The real cost of running Kubernetes" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s10-managed-kubernetes-and-the-interview.mjs › k8s-10-2-chi-phi.
 * Output THẬT chép nguyên: phần "kubectl sinh manifest quota" của 05-quota (kubectl create quota --dry-run=client trên máy soạn).
 * Các chương trình 01-node, 02-tong-chi-phi, 03-hoa-von, 04-lich-nang-cap, 05-quota (nửa đầu), 06-chia-tien là MÔ PHỎNG /
 * PHÉP TÍNH in TIẾNG VIỆT (mua mỗi node = bought per node, còn cho app = left for the app, hoá đơn = bill, công người = people,
 * TỔNG = total, rẻ hơn = cheaper, hết hỗ trợ = end of support, TỪ CHỐI = refused, không ai xin = nobody requested…) ⇒ slide vẽ
 * lại thành bảng / biểu đồ tiếng Anh, đúng từng số, ghi "Vietnamese output translated". Mọi giá trừ phí control plane EKS
 * (0.10 USD/giờ) là GIẢ ĐỊNH của bài. Lệnh trên cụm kind bài ghi "not run" ⇒ terminal "reference", kết quả lấy đúng câu
 * "you should see". Mật khẩu postgres trong labflow.yaml chỉ là giá trị học của bài (không đưa lên slide).
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-10-2', code: 'K8S 10.2', title: 'The real cost of running Kubernetes', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const SIM = (t = '') => `<p class="cap" style="margin:0">Simulation — ${TR}${t}.</p>`;

/* TCO: tảng băng — hoá đơn nổi, giờ công + rủi ro chìm. */
const iceberg = () => {
  const W = 640, H = 330;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="0" y="100" width="${W}" height="230" rx="10" fill="#eaf2fa"/><line x1="0" y1="100" x2="${W}" y2="100" stroke="${B}" stroke-width="2.5"/>`;
  s += `<text x="${W - 10}" y="92" text-anchor="end" font-size="15" fill="${B}">waterline = what the invoice shows</text>`;
  s += `<path d="M250,100 L290,26 L350,10 L400,44 L430,100 Z" fill="#fff" stroke="${B}" stroke-width="2.4"/>`;
  s += `<path d="M250,100 L60,190 L110,300 L330,324 L560,296 L600,190 L430,100 Z" fill="#d6e5f3" stroke="${B}" stroke-width="2.4"/>`;
  s += ic('money', { x: 322, y: 40, s: 32, m: N }) + `<text x="340" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">1 · The bill</text>`;
  s += `<text x="10" y="40" font-size="16" fill="#555">machines, cluster fee,</text><text x="10" y="62" font-size="16" fill="#555">LB, disks, network, logs</text>`;
  s += ic('user', { x: 130, y: 150, s: 32, m: B }) + `<text x="172" y="172" font-size="19" font-weight="800" fill="${B}">2 · People’s hours</text>`;
  s += `<text x="172" y="196" font-size="16" fill="#333">learning, building, upgrading, patching,</text><text x="172" y="216" font-size="16" fill="#333">debugging, on call — not on the invoice</text>`;
  s += ic('warn', { x: 130, y: 244, s: 32, m: R }) + `<text x="172" y="266" font-size="19" font-weight="800" fill="${R}">3 · Risk</text>`;
  s += `<text x="172" y="290" font-size="16" fill="#333">a failed upgrade or wrong setting stops it</text>`;
  return s + '</svg>';
};

/* Capacity → Allocatable → phần cho app (node 4096Mi của bài). */
const allocBar = () => {
  const W = 1110, H = 176, k = 1110 / 4096;
  const seg = [['kubeReserved', 400, P], ['systemReserved', 200, N], ['eviction', 100, R], ['DaemonSets', 300, O], ['your app', 3096, G]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += `<text x="0" y="18" font-size="16" font-weight="800" fill="#404040">Capacity 4096Mi — what you buy</text>`;
  let x = 0;
  seg.forEach(([t, v, m], i) => {
    const w = v * k;
    s += `<rect x="${x}" y="28" width="${w}" height="54" fill="${m}" stroke="#fff" stroke-width="1.5"/>`;
    s += `<text x="${x + w / 2}" y="61" text-anchor="middle" font-size="${i === 4 ? 20 : 14}" font-weight="700" fill="#fff">${i === 4 ? 'your app 3096Mi' : v}</text>`;
    x += w;
  });
  let lx = 0;
  seg.slice(0, 4).forEach(([t, v, m]) => { s += `<rect x="${lx}" y="94" width="16" height="16" fill="${m}"/><text x="${lx + 22}" y="107" font-size="15" fill="#333">${v}Mi ${t}</text>`; lx += 200; });
  s += `<text x="${lx}" y="107" font-size="14" fill="#666">(DaemonSets: inside Allocatable, but every node runs them)</text>`;
  const a0 = 700 * k;
  s += `<path d="M${a0},126 V136 H${W - 2} V126" fill="none" stroke="${B}" stroke-width="2.4"/><text x="${(a0 + W) / 2}" y="160" text-anchor="middle" font-size="16.5" font-weight="800" fill="${B}">Allocatable 3396Mi = Capacity − kubeReserved − systemReserved − eviction</text>`;
  return s + '</svg>';
};

/* N+1: 2 node đủ chỗ + 1 node dự phòng. */
const nPlus1 = () => {
  const W = 520, H = 200;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const nd = (x, t, fill, m, used, dash) => {
    let r = `<rect x="${x}" y="30" width="160" height="150" rx="12" fill="${fill}" stroke="${m}" stroke-width="2.3" ${dash ? 'stroke-dasharray="7 5"' : ''}/>` +
      ic('server', { x: x + 10, y: 38, s: 22, m }) + `<text x="${x + 38}" y="55" font-size="15" font-weight="800" fill="${m}">${t}</text>`;
    r += `<rect x="${x + 14}" y="70" width="132" height="96" rx="6" fill="#fff" stroke="#ccc"/>`;
    if (used) r += `<rect x="${x + 14}" y="${70 + 96 * (1 - used)}" width="132" height="${96 * used}" rx="6" fill="${G}" opacity=".8"/>`;
    return r;
  };
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="#404040">4096Mi nodes · LabFlow requests 3328Mi</text>`;
  s += nd(0, 'node-1', '#fffaf5', O, 0.55) + nd(176, 'node-2', '#fffaf5', O, 0.52) + nd(352, 'spare (N+1)', '#f6f9fc', B, 0, true);
  s += `<text x="432" y="122" text-anchor="middle" font-size="16" fill="#555">room for a</text><text x="432" y="142" text-anchor="middle" font-size="16" fill="#555">dead node’s Pods</text>`;
  return s + '</svg>';
};

/* Chương trình 02: cột chồng hoá đơn + công người, ba mức giá giờ công. */
const costChart = () => {
  const W = 560, H = 330, base = 296, k = 0.25;
  const data = [['0', [[53, 0], [218, 0], [201, 0]]], ['5', [[53, 20], [218, 120], [201, 50]]], ['25', [[53, 100], [218, 600], [201, 250]]]];
  const col = [G, R, B];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="10" y1="${base}" x2="${W}" y2="${base}" stroke="#999" stroke-width="1.5"/>`;
  data.forEach(([h, rows], g) => {
    const gx = 20 + g * 184;
    rows.forEach(([bill, ppl], i) => {
      const x = gx + i * 52, hb = bill * k, hp = ppl * k;
      s += `<rect x="${x}" y="${base - hb}" width="44" height="${hb}" fill="${col[i]}"/>`;
      if (hp) s += `<rect x="${x}" y="${base - hb - hp}" width="44" height="${hp}" fill="${col[i]}" opacity=".38"/>`;
      s += `<text x="${x + 22}" y="${base - hb - hp - 6}" text-anchor="middle" font-size="15" font-weight="800" fill="${col[i]}">${bill + ppl}</text>`;
    });
    s += `<text x="${gx + 74}" y="${base + 26}" text-anchor="middle" font-size="16" font-weight="700" fill="#404040">hour = ${h} USD</text>`;
  });
  s += `<text x="0" y="18" font-size="16" font-weight="800" fill="#404040">TOTAL USD / month</text>`;
  [['Compose + 1 VPS', G], ['K8s self-built (HA)', R], ['K8s managed', B]].forEach(([t, m], i) => { s += `<rect x="${i * 180}" y="32" width="14" height="14" fill="${m}"/><text x="${i * 180 + 20}" y="44" font-size="15" fill="#333">${t}</text>`; });
  s += `<rect x="0" y="56" width="14" height="14" fill="#777" opacity=".38"/><text x="20" y="68" font-size="15" fill="#333">people’s hours on top of the bill</text>`;
  return s + '</svg>';
};

/* Chương trình 03: hai đường chi phí theo số service, cắt ở 23. */
const breakEven = () => {
  const W = 600, H = 330, x0 = 60, y0 = 280, sx = 17, sy = 0.62;
  const P = (sv, v) => `${x0 + sv * sx},${y0 - (v - 60) * sy}`;
  const cp = [[1, 83], [3, 103], [5, 123], [10, 173], [20, 273], [30, 373]], mg = [[1, 253], [3, 257], [5, 261], [10, 271], [20, 291], [30, 311]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x0 + 31 * sx}" y2="${y0}" stroke="#999" stroke-width="1.5"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="20" stroke="#999" stroke-width="1.5"/>`;
  [1, 5, 10, 20, 30].forEach((v) => { s += `<text x="${x0 + v * sx}" y="${y0 + 20}" text-anchor="middle" font-size="14" fill="#555">${v}</text>`; });
  s += `<text x="${x0 + 15 * sx}" y="${y0 + 42}" text-anchor="middle" font-size="15" font-weight="700" fill="#404040">services</text>`;
  s += `<text x="${x0 - 8}" y="26" text-anchor="end" font-size="13" fill="#555">USD</text>`;
  const line = (pts, m) => `<polyline points="${pts.map(([a, b]) => P(a, b)).join(' ')}" fill="none" stroke="${m}" stroke-width="3.5"/>` + pts.map(([a, b]) => `<circle cx="${P(a, b).split(',')[0]}" cy="${P(a, b).split(',')[1]}" r="5" fill="${m}"/>`).join('');
  s += line(cp, G) + line(mg, B);
  s += `<text x="${x0 + 30 * sx - 4}" y="${y0 - (373 - 60) * sy - 10}" text-anchor="end" font-size="15" font-weight="800" fill="${G}">Compose 373</text>`;
  s += `<text x="${x0 + 30 * sx - 4}" y="${y0 - (311 - 60) * sy + 24}" text-anchor="end" font-size="15" font-weight="800" fill="${B}">managed 311</text>`;
  s += `<text x="${x0 + 6}" y="${y0 - (83 - 60) * sy - 10}" font-size="14" font-weight="700" fill="${G}">83</text><text x="${x0 + 6}" y="${y0 - (253 - 60) * sy - 10}" font-size="14" font-weight="700" fill="${B}">253</text>`;
  const cx = x0 + 23 * sx;
  s += `<line x1="${cx}" y1="${y0}" x2="${cx}" y2="60" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/>`;
  s += `<rect x="${cx - 70}" y="34" width="140" height="26" rx="6" fill="#fff" stroke="${R}" stroke-width="1.6"/><text x="${cx}" y="52" text-anchor="middle" font-size="14.5" font-weight="800" fill="${R}">crosses at 23</text>`;
  return s + '</svg>';
};

/* StatefulSet khi node mất liên lạc: Pod cũ kẹt Terminating, không có bản thay. */
const stsDia = () => {
  const W = 1110, H = 200;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('t1')}${MK('t2', G)}</defs>`;
  s += `<rect x="0" y="10" width="300" height="180" rx="14" fill="#f4f4f4" stroke="#888" stroke-width="2.2" stroke-dasharray="8 5"/>`;
  s += ic('server', { x: 14, y: 20, s: 26, m: '#777777' }) + `<text x="48" y="40" font-size="17" font-weight="800" fill="#666">node-2: not responding</text>`;
  s += `<text x="16" y="66" font-size="14" fill="#555">powered off? or only lost its network?</text>`;
  s += `<rect x="16" y="84" width="268" height="62" rx="10" fill="#fff3c4" stroke="${O}" stroke-width="2"/>` + ic('db', { x: 26, y: 99, s: 32, m: N }) +
    `<text x="68" y="110" font-size="16" font-weight="800" fill="${N}">postgres-0</text><text x="68" y="132" font-size="14.5" fill="#333">stuck in Terminating</text>`;
  s += `<text x="16" y="174" font-size="14" fill="#555">same name twice could corrupt data</text>`;
  s += `<rect x="350" y="40" width="330" height="120" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/>`;
  s += `<text x="515" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="${R}">no replacement appears</text>`;
  s += `<text x="515" y="108" text-anchor="middle" font-size="15" fill="#333">even if the disk could re-attach</text><text x="515" y="132" text-anchor="middle" font-size="15" fill="#333">N+1 does not rescue it by itself</text>`;
  s += `<line x1="302" y1="100" x2="346" y2="100" stroke="${N}" stroke-width="2.6" marker-end="url(#t1)"/>`;
  s += `<rect x="730" y="10" width="380" height="180" rx="14" fill="#f1f9f4" stroke="${G}" stroke-width="2.2"/>`;
  s += ic('user', { x: 744, y: 20, s: 26, m: G }) + `<text x="778" y="40" font-size="17" font-weight="800" fill="${G}">operator confirms node is OFF, then</text>`;
  [['delete the Node object', 76], ['taint node.kubernetes.io/out-of-service', 112], ['or force delete the Pod', 148]].forEach(([t, y]) => {
    s += `<circle cx="752" cy="${y - 5}" r="5" fill="${G}"/><text x="766" y="${y}" font-size="15.5" fill="#333">${t}</text>`;
  });
  s += `<text x="920" y="180" text-anchor="middle" font-size="13.5" fill="#555">(or an automated mechanism does it)</text>`;
  s += `<line x1="682" y1="100" x2="726" y2="100" stroke="${G}" stroke-width="2.6" marker-end="url(#t2)"/>`;
  return s + '</svg>';
};

/* Chương trình 05: quota 1024Mi, mỗi Pod 256Mi. */
const quotaDia = () => {
  const W = 560, H = 230;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="#404040">requests.memory · quota hard 1Gi (1024Mi)</text>`;
  s += `<rect x="0" y="32" width="440" height="64" rx="8" fill="#fff" stroke="${B}" stroke-width="2.4"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${4 + i * 108}" y="36" width="104" height="56" rx="6" fill="${G}" opacity=".85"/><text x="${56 + i * 108}" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">Pod ${i + 1}</text><text x="${56 + i * 108}" y="82" text-anchor="middle" font-size="13" fill="#fff">${(i + 1) * 256}/1024</text>`;
  s += `<rect x="452" y="36" width="104" height="56" rx="6" fill="#fdf0ee" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/><text x="504" y="62" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">Pod 5</text><text x="504" y="82" text-anchor="middle" font-size="13" fill="${R}">REFUSED 403</text>`;
  s += `<text x="0" y="128" font-size="15" fill="#333">Pod 5 exceeds <tspan font-weight="700">requests.memory, limits.memory</tspan> ⇒ result <tspan font-weight="700">4/5</tspan></text>`;
  s += `<text x="0" y="152" font-size="15" fill="#333">REPLICAS=4 ⇒ Pods 1–4 accepted, result <tspan font-weight="700">4/4</tspan></text>`;
  s += `<rect x="0" y="170" width="${W}" height="56" rx="10" fill="#fff7ef" stroke="${O}" stroke-width="1.8"/>`;
  s += `<text x="14" y="194" font-size="14.5" fill="#333">kubectl apply shows <tspan font-weight="700">no error</tspan> — the Deployment is created. The 5th Pod</text>`;
  s += `<text x="14" y="215" font-size="14.5" fill="#333">fails as a <tspan font-weight="700">FailedCreate</tspan> event on the ReplicaSet; no Pending Pod to see.</text>`;
  return s + '</svg>';
};

/* Chương trình 06: chia tiền node theo request (USD/tháng). */
const splitDia = () => {
  const W = 560, H = 250, x0 = 140, k = 8.6;
  const rows = [['labflow-prod', 27.1, 10.4], ['labflow-dev', 18.1, 13.7], ['monitoring', 13.6, 2.1], ['nobody requested', 31.2, null]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="16" font-size="15" font-weight="800" fill="#404040">USD / month (node money 90, memory only)</text>`;
  rows.forEach(([t, a, u], i) => {
    const y = 34 + i * 52, w = a * k;
    s += `<text x="${x0 - 10}" y="${y + 24}" text-anchor="end" font-size="15" font-weight="700" fill="#404040">${t}</text>`;
    s += `<rect x="${x0}" y="${y}" width="${w}" height="36" rx="4" fill="${u === null ? '#bbbbbb' : B}"/>`;
    if (u !== null) s += `<rect x="${x0 + w - u * k}" y="${y}" width="${u * k}" height="36" rx="4" fill="${R}" opacity=".75"/>`;
    s += `<text x="${x0 + w + 8}" y="${y + 24}" font-size="15" font-weight="800" fill="#333">${a}${u !== null ? `  <tspan fill="${R}">(${u} unused)</tspan>` : ''}</text>`;
  });
  s += `<rect x="${x0}" y="${H - 26}" width="14" height="14" fill="${B}"/><text x="${x0 + 20}" y="${H - 14}" font-size="14" fill="#333">by request</text>`;
  s += `<rect x="${x0 + 120}" y="${H - 26}" width="14" height="14" fill="${R}" opacity=".75"/><text x="${x0 + 140}" y="${H - 14}" font-size="14" fill="#333">requested but not used</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 10 — Managed K8s', bai: '10.2' }, [
  { cover: true, t: 'The real cost of<br>running Kubernetes', sub: 'The bill plus people’s hours plus risk —<br>not a single cluster fee.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Work out <b>how many nodes</b> to buy — and why 4096Mi is not 4096Mi</li>
<li>Write a <b>monthly total</b> with its assumptions stated, people’s hours included</li>
<li>Plan the recurring work: <b>upgrades</b>, patches, add-ons</li>
<li><b>Cap a namespace</b> with a ResourceQuota and split the bill by team</li>
<li>Answer “is this project worth moving to Kubernetes?”</li>
</ul>
${box('You pay nothing to study this', 'Programs run without a cluster (Node 22.18+, <code>js-yaml@4</code>; program 05 also needs kubectl). Typed commands use the kind cluster from 0.1. Price lists are in Deploy VPS 14.3 and Docker 15.4 — this lesson dissects costs specific to a <b>cluster</b>.', 'lam')}` },

  { t: 'TCO: buying a truck and keeping it', body: two(
    iceberg(),
    icards([
      ['rocket', 'The truck', 'Purchase price is only the start: fuel, insurance, inspection, parking, the driver’s wages, days in the workshop. That sum is <b>TCO</b> — total cost of ownership.', O],
      ['server', 'The management office', 'Kubernetes is the office of a restaurant chain: it earns its keep for <b>ten branches</b>. A single restaurant hiring the whole office may pay more in wages than it sells.', B],
    ], 1) + box('Risk is hard to price', '…still write it down.', 'do2'), 'r64') },

  { t: 'Buying 4096Mi ≠ using 4096Mi', body: `
${allocBar()}
${two(yml(`# ASSUMED for practice — not provider figures
# replace with kubectl describe node
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  kubeReserved: { cpu: 100m, memory: 400Mi }
  systemReserved: { cpu: 100m, memory: 200Mi }
  evictionHard: { memory: 100Mi }
# DaemonSets + system Pods: EVERY node pays
moiNode: { cpu: 200m, memory: 300Mi }
# nodes you may lose, all Pods still fit
chiuMatNode: 1`, { sm: true, hl: [11] }) + `<p class="cap" style="margin:0">node.yaml (comments shortened).</p>`,
    cmp(['Part', 'Kept for'], [
      ['kubeReserved', 'the kubelet and the container runtime'],
      ['systemReserved', 'the OS: sshd, systemd…'],
      ['eviction threshold', 'a cushion: below it the kubelet evicts Pods (Linux default: memory.available &lt; 100Mi)'],
      ['DaemonSets', 'one copy per node: networking, log collection…'],
    ], { fs: 16.5, kw: 170, hm: ['#404040', P] }), 'r46')}` },

  { t: 'Program 01: how many nodes to buy?', body: two(
    cmp(['Line (01-node.mjs)', 'memory: 4096Mi', 'memory: 8192Mi'], [
      ['bought per node', '2000m CPU, 4096Mi', '2000m CPU, 8192Mi'],
      ['Allocatable', '1800m CPU, 3396Mi', '1800m CPU, 7492Mi'],
      ['left for your app', '1600m CPU, 3096Mi', '1600m CPU, 7192Mi'],
      ['LabFlow requests (7 Pods)', '1600m CPU, 3328Mi', '1600m CPU, 3328Mi'],
      ['just enough room', '2 nodes', '1 node'],
      ['survive losing 1 node', '<b>3 nodes</b>', '<b>2 nodes</b>'],
      ['RAM requested / RAM paid', '<span class="do">27%</span>', '<span class="do">20%</span>'],
    ], { fs: 16.5, kw: 220, hm: ['#404040', O, B] }) + SIM(' (each run also prints “parsed: Deployment/api, web, worker, StatefulSet/postgres, Deployment/redis”)'),
    nPlus1() +
    box('Not pure waste', 'Most of the unused memory is the price of <b>N+1</b> — surviving a machine failure.', 'lam') +
    box('Look at CPU on 8192Mi', '1600m requested = 1600m left. One more API replica and a single node no longer fits — because of <b>CPU</b>, while memory is spare.', 'do2'), 'r64') },

  { t: 'Where requests are checked in the cluster', body: `
${flow([
    { t: 'kubelet', s: 'reports Capacity + Allocatable', mau: O },
    { t: 'API server', s: 'admission: checks ResourceQuota', mau: B },
    { t: 'scheduler', s: 'adds up requests, else Pending', mau: P },
    { t: 'controller manager', s: 'keeps replicas; HPA adds no nodes', mau: G },
  ], { h: 104, fs: 19 })}
${two(icards([
    ['db', 'The simulation packs by requests only', 'It ignores affinity, taints, ports and zone-bound disks. PostgreSQL moves only if its disk can attach on the other node (lesson 5.1).', B],
    ['warn', 'An attachable disk is not enough', 'postgres is a <b>StatefulSet</b>: when its node stops responding, the old Pod stays in Terminating and no replacement is made until the node is surely dead (section 7).', R],
  ], 1),
  icards([
    ['server', 'Building it yourself (kubeadm)', 'Docs: ≥ <b>2 GB RAM</b> per machine, ≥ <b>2 CPUs</b> on control-plane machines.', O],
    ['layers', 'HA control plane', '<b>Three or more</b> control-plane machines — three machines that run none of your app.', P],
    ['net', 'System Pods cost too', 'kube-proxy and CoreDNS are part of the “system Pods” every node pays for.', G],
  ], 1))}` },

  { t: 'Three levers on machine money', body: `
${flow([
    { t: '1 · HPA adds Pods', s: 'API 2 → 6; machines same', mau: B },
    { t: '2 · Some Pending', s: 'no autoscaler ⇒ they wait', mau: R },
    { t: '3 · Add a node', s: 'within limits; boots, costs', mau: O },
    { t: '4 · Peak over', s: 'surplus node removed', mau: G },
  ], { h: 116, fs: 18 })}
${two(`<svg viewBox="0 0 540 170" width="540" height="170" font-family="Arial">
<text x="0" y="18" font-size="15" font-weight="800" fill="#404040">Lever 2 · node size (numbers from program 01)</text>
${[0, 1, 2].map((i) => `<rect x="${i * 92}" y="34" width="84" height="84" rx="8" fill="${O}22" stroke="${O}" stroke-width="2"/><text x="${42 + i * 92}" y="82" text-anchor="middle" font-size="14" font-weight="700" fill="${N}">4096Mi</text>`).join('')}
<text x="0" y="146" font-size="16" font-weight="800" fill="${N}">3 × 4096 = 12288Mi paid</text>
${[0, 1].map((i) => `<rect x="${300 + i * 122}" y="34" width="114" height="114" rx="8" fill="${B}22" stroke="${B}" stroke-width="2"/><text x="${357 + i * 122}" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="${B}">8192Mi</text>`).join('')}
<text x="300" y="166" font-size="16" font-weight="800" fill="${B}">2 × 8192 = 16384Mi paid</text></svg>`,
    box('Small nodes vs big nodes', 'Every node loses its reserved part and system Pods ⇒ many small nodes waste more. Big nodes waste less, but losing one takes many Pods and the spare is big too. Price each size for real.', 'lam') +
    box('Lever 3 · spot / preemptible', 'Surplus capacity sold cheaper, taken back at any moment. Fine for queue workers and multi-replica work; <b>not</b> for a single-copy database.', ''), 'r46')}` },

  { t: 'Program 02: the bill plus people’s hours', body: two(
    costChart() + SIM(' (02-tong-chi-phi.mjs, GIO_GIA = 0 / 5 / 25)') +
    box('Trap: VPS price vs cluster fee alone', '“A few coffees” forgets nodes, LB, disks, egress, logs, the spare node. List every line; date each price.', 'do2'),
    cmp(['Assumed in bang-gia.yaml', 'Value'], [
      ['VPS · node · LB (USD/month)', '30 · 30 · 15'],
      ['disk+backup · logs+metrics', '8 · 10'],
      ['egress 100 GB × 0.05', '5 (all options)'],
      ['EKS control plane (real)', '0.10 USD/cluster-hour'],
      ['hours/month: Compose · self-built · managed', '4 · 24 · 10'],
      ['nodes: self-built HA · managed', '6 (3 CP + 3 workers) · 3'],
    ], { fs: 15.5, kw: 250, hm: ['#404040', B] }) +
    box('Read the shape, not the number', 'The dearer an hour, the worse manual work looks; “build it ourselves to avoid the fee” is the dearest once people count. Even at 0 USD/hour the cluster costs more than one VPS here.', 'lam'), '') },

  { t: 'Operations: recurring work that never ends', body: `
${cmp(['Job', 'Rhythm', 'Compose + 1 VPS', 'Managed cluster'], [
    ['Upgrading the orchestrator', '~3 minor releases / year, each patched ~1 year', 'upgrade Docker, no strict forced schedule', '<b>mandatory</b>, on the provider’s calendar'],
    ['Patching the OS', 'continuous', 'you', 'provider publishes; who applies depends on mode'],
    ['Cluster certificates', 'kubeadm client certs expire after 1 year, renewed on CP upgrade', 'none', 'provider handles the control-plane side'],
    ['Add-ons: Ingress ctrl, cert-manager, metrics-server…', 'per project', 'fewer (nginx, certbot)', 'mostly still yours to follow'],
    ['Data backups + restore drills', 'regular', 'you', 'you'],
  ], { fs: 16, kw: 230, hm: ['#404040', P, G, B] })}
${two(box('Upgrades cannot skip', 'kubeadm: skipping a minor version is unsupported — from 1.35 to 1.37 you pass through <b>1.36</b>.', 'do2'),
    box('Managed cluster ≠ upstream calendar', 'EKS, GKE and AKS have their own support calendars (EKS “extended support” from 10.1). Look up your provider’s — not the upstream dates on the next slide.', 'lam'))}` },

  { t: 'Program 04: the upgrade calendar', body: `
${timeline([
    ['2026-12-09', 'today', 'cluster runs 1.35'],
    ['2027-02-28', '1.35 ends', '81 days left'],
    ['2027-06-28', '1.36 ends', '201 days left'],
    ['2027-10-28', '1.37 ends', '323 days left'],
  ], { hl: [0], h: 214 })}
${two(cmp(['04-lich-nang-cap.mjs', 'Result'], [
    ['path to the newest', '<b>1.35 → 1.36 → 1.37</b>'],
    ['upgrades', '<b>2</b>, about <b>12 hours</b> (assumed 6 h each)'],
  ], { fs: 17, kw: 190, hm: ['#404040', B] }) + SIM('') +
    `<p class="cap" style="margin:0">Dates: kubernetes.io/releases (read 6 Dec 2026). 81 days left ≠ 81 free days: notes, staging, then prod.</p>`,
    icards([
      ['warn', 'Ingress NGINX retired', 'Announced 11 Nov 2025: best-effort until March 2026, then no security patches (lesson 3.4).', R],
      ['helm', 'Helm 3 patches end 10 Feb 2027', 'Pipelines calling Helm 3 need a plan for Helm 4.', O],
    ], 1), 'r46')}` },

  { t: 'Program 03: when does the cluster pay off?', body: `
${yml(`# ASSUMED: hours per month = fixed part + deploys x services x hours per deploy
giaMotGio: 5
deployMoiServiceMoiThang: 8
compose: { hoaDon: 53, gioCoDinh: 4, gioMoiLanDeploy: 0.25 }
managed: { hoaDon: 201, gioCoDinh: 10, gioMoiLanDeploy: 0.05 }`, { sm: true, hl: [4] })}
${two(breakEven() + SIM(' (03-hoa-von.mjs)'),
    box('Do not memorise 23', 'Set Compose’s <code>gioMoiLanDeploy</code> to <b>0.05</b> (you already have a good deploy script) and the break-even <b>disappears</b>. The model ignores risk, learning time and the value of surviving a dead machine.', 'do2') +
    box('What Kubernetes really gives', 'Less manual work <b>per service</b>. With few services the saving does not cover the fixed cost.', 'lam'), 'r64')}` },

  { t: 'Against Compose + one VPS, job by job', body: `
${cmp(['Job today / incident met', 'Kubernetes mechanism that helps', 'What the cluster does NOT do'], [
    ['Swapping containers on deploy', 'Deployment rolling update', 'ship the right image and commit'],
    ['Smoke-testing routes after a deploy', 'readiness probe keeps an unready Pod from traffic', 'a probe does not know which route is missing'],
    ['18 Aug 2026: wrong image, endless restarts, 502 ~7 min', 'rolling update + readiness: old version not fully replaced', 'it cannot fix a broken image'],
    ['3 Jul 2026: two deploy workflows raced', 'a single deploy path, e.g. GitOps', 'migration order is still your design'],
    ['Disk filled during a build', 'kubelet removes unused images when disk is full', 'does not clean your data, cache, bucket'],
    ['Build on the VPS killed, exit 137', 'requests/limits stop one Pod taking the machine', 'over its own limit ⇒ still OOMKilled (6.2)'],
    ['The machine dies', 'several nodes: Deployment Pods recreated (default waits 300 s)', 'one node: nowhere to go; StatefulSet Pods not replaced'],
  ], { fs: 15.5, kw: 300, hm: ['#404040', G, R] })}
${box('The key point about money', 'cuongthai.com runs Compose on one 6 GB VPS. Kubernetes on one VPS <b>still has a single point of failure</b> — and adds the memory and operations cost of a control plane.', 'lam')}` },

  { t: 'A StatefulSet when its node goes silent', body: `
${stsDia()}
${two(icards([
    ['net', 'Why so careful?', 'The cluster cannot tell a powered-off machine from one that only lost its network. If the old one still runs and a second postgres starts, <b>data can be corrupted</b>.', R],
    ['sync', 'Deployments are different', 'Their Pods are recreated elsewhere automatically — not instantly: by default after <b>300 seconds</b>.', B],
  ], 1),
  icards([
    ['shield', 'N+1 keeps room ready', '…but does not rescue the database. Someone must confirm the node is really off.', O],
    ['book', 'Runbook it', 'Write down who may apply <code>out-of-service</code> or force delete, and how they confirm power-off.', G],
  ], 1))}` },

  { t: 'Capping a namespace: ResourceQuota', body: two(
    yml(`apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
    limits.memory: 1Gi`, { sm: true, hl: [10, 11] }) +
    `<p class="cap" style="margin:0">quota.yaml also holds Namespace bai-10-2 and Deployment <b>tham-an</b>: 5 replicas, nginx:1.27, requests 100m / 256Mi, limit 256Mi.</p>`,
    quotaDia() + SIM(' (05-quota.mjs, first half)') + box('A department budget', 'Total requested in the namespace may not exceed the cap; beyond it the API server answers <b>403</b>. Once memory/CPU is capped, new Pods must declare requests/limits. Existing Pods are unaffected by a quota change.', 'lam'), 'r46') },

  { t: 'Type it on your kind cluster', body: two(
    sh(`$ node chay/k8s-10-2-chi-phi/05-quota.mjs
...
--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    limits.memory: 1Gi
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
status: {}`, { title: 'terminal — real kubectl output (second half)', sm: true }).replace('<pre>', '<pre style="font-size:12.5px">') +
    box('Hard-coded in 05-quota.mjs', 'This half comes from the <code>--hard</code> flag, not quota.yaml: change the file to 512Mi and it still prints 1Gi.', 'do2'),
    sh(`$ kubectl describe node labflow-worker
$ kubectl get daemonsets -A
$ kubectl apply -f chay/k8s-10-2-chi-phi/quota.yaml
$ kubectl -n bai-10-2 get deployment tham-an
$ kubectl -n bai-10-2 describe resourcequota ngan-sach
$ kubectl -n bai-10-2 get events`, { title: 'reference — kind, not run in the lesson', sm: true }) +
    cmp(['', 'You should see'], [
      ['node', 'Capacity + Allocatable blocks, requested resources table'],
      ['DaemonSets', 'the networking component and kube-proxy'],
      ['tham-an', 'stops at <b>4 of 5</b> ready; quota used memory = cap'],
      ['events', '<b>FailedCreate</b>: quota exceeded'],
    ], { fs: 15.5, kw: 110, hm: ['#404040', '#404040'] }) +
    `<p class="cap" style="margin:0">On kind Capacity = Allocatable (nothing reserved) — never price from kind’s figures. Clean up: <code>kubectl delete namespace bai-10-2</code>.</p>`, '') },

  { t: 'Who is spending the money?', body: two(
    splitDia() + SIM(' (06-chia-tien.mjs; 10188Mi = 3 × 3396Mi Allocatable)') +
    box('Read it', 'Dev requests a lot and uses little: <b>lower those requests first</b>. Measure several days, peak hours included, before cutting.', 'lam'),
    box('Trap: “saving” by deleting requests and limits', 'Nothing declared ⇒ the scheduler packs many Pods onto one node; under load they fight for memory and <b>BestEffort</b> Pods are evicted early. Set requests close to measured use.', 'do2') +
    icards([
      ['warn', 'Attacker’s angle', 'A leaked kubeconfig or CI token that can create Pods = crypto-mining on your money; autoscaling nodes make the bill follow. Fake requests can push the HPA out.', R],
      ['shield', 'Defences', 'Least privilege (8.1), a ResourceQuota per namespace, deliberate HPA maxReplicas + node cap, budget alerts. A quota does not stop someone who may edit the quota.', G],
    ], 1), '') },

  { t: 'When one VPS is still enough', body: `
${layers([
    { t: 'Q1 · One machine carries the load?', s: 'yes, even after tuning and a bigger size ⇒ lean towards Compose', i: 'server', mau: G },
    { t: 'Q2 · Tens of minutes of failure OK?', s: 'yes, and restore from backup is rehearsed ⇒ Compose is still reasonable', i: 'clock', mau: B },
    { t: 'Q3 · Many teams, many services?', s: 'one or two people, a few services ⇒ the fixed cost is hard to recover', i: 'user', mau: O },
    { t: 'Q4 · Someone owns upgrades?', s: 'nobody ⇒ do not build a production cluster, not even a managed one', i: 'warn', mau: R },
  ])}
${two(box('cuongthai.com today', 'One operator, a few components, a deploy script and a smoke test ⇒ staying with Compose is reasonable; learning on kind adds nothing to any invoice. Revisit when it must survive losing a machine or outgrows one.', 'xanh'),
    box('SWP391 team project', 'Writing down <b>why you did not use Kubernetes</b>, with a calculation, is a good answer in front of the committee.', 'lam'))}` },

  { t: 'At a company — and in the interview', body: `
${icards([
    ['tag', 'Costs labelled', 'by team, environment, namespace; reviewed regularly.', B],
    ['git', 'Quotas in Git', 'requests, limits, ResourceQuota reviewed like code; CI/GitOps.', G],
    ['clock', 'Upgrades a year ahead', 'around end-of-support dates; staging first; test envs shrunk at night.', O],
    ['money', 'Outsourcing', 'Write down who pays the bill and who is on call before “move it to K8s”.', R],
  ], 4)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'Should a small project use Kubernetes? → usually not yet: one VPS + Compose is cheaper and less work. Not “it is more modern”.'],
    ['1–2 yrs', 'Why can’t a 4 GB node hold 4 GB of Pods? → Allocatable = Capacity − reservations − eviction; DaemonSets take more. Scheduler uses <b>requests</b>, not free memory.'],
    ['1–2 yrs', 'The bill jumped — what do you check? → node count, requests/replicas per namespace, HPA at cap, forgotten disks/LBs, extended support. Then quotas + alerts.'],
    ['3+ yrs', 'For or against moving to K8s? → measurable pain, total cost with stated assumptions, cheaper options, one-service trial with a way back.'],
  ], { fs: 18, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>The real cost is <b>the bill + people’s hours + risk</b></li>
<li>You cannot use all of a node: reservations, system Pods and a <b>spare machine</b> take part of it</li>
<li>The control plane fee is per cluster and hour — more environments, more fees</li>
<li>Upgrades are mandatory, <b>one minor at a time</b>, and need an owner</li>
<li><b>ResourceQuota</b> and honest requests cap and split the bill</li>
<li>One VPS is still enough for many projects; every break-even depends on assumptions</li>
</ul>
${box('Next', '<b>10.3 — Interview questions</b>: the Kubernetes questions interviewers really ask, with sample answers.', 'lam')}` },
]);
