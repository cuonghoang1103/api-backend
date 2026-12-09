/**
 * k8s-10-1 — Kubernetes · Chapter 10 · Lesson 10.1 "EKS, GKE, AKS: what they manage for you" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s10-managed-kubernetes-and-the-interview.mjs › k8s-10-1-managed.
 * Output THẬT chép nguyên: 01-manifest (đọc được … / kubectl create namespace --dry-run=client). Các chương trình 02-ai-lo,
 * 03-nang-node, 04-hoa-don là MÔ PHỎNG in TIẾNG VIỆT (bạn = you, hãng = provider, đuổi = evict, xếp lại = reschedule,
 * sẵn sàng = ready, TỪ CHỐI = refused, TỔNG = total…) ⇒ slide vẽ lại thành bảng/hình tiếng Anh, đúng từng số, ghi
 * "Vietnamese output translated". Lệnh cần tài khoản cloud / cụm kind mà bài ghi "not run" ⇒ terminal nhãn "reference",
 * kết quả mong đợi lấy đúng câu "you should see" của bài. Giá: chỉ dòng control plane EKS là giá thật (0.10 / 0.60 USD/giờ),
 * các giá khác là giá GIẢ ĐỊNH của bài.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, layers, flow, timeline } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-10-1', code: 'K8S 10.1', title: 'EKS, GKE, AKS: what they manage for you', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const SIM = (t = '') => `<p class="cap" style="margin:0">Simulation — ${TR}${t}.</p>`;

/* Nhượng quyền: văn phòng chính (hãng) ↔ bếp của bạn. */
const franchise = () => {
  const W = 1110, H = 236;
  const row = (x, y, icn, t, s, m) => ic(icn, { x, y: y - 20, s: 28, m }) +
    `<text x="${x + 40}" y="${y - 2}" font-size="18" font-weight="700" fill="${m}">${t}</text>` +
    `<text x="${x + 40}" y="${y + 19}" font-size="15" fill="#555">${s}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('f1')}</defs>`;
  s += `<rect x="1" y="1" width="470" height="232" rx="16" fill="${B}10" stroke="${B}" stroke-width="2.4"/>`;
  s += ic('cloud', { x: 16, y: 12, s: 34, m: B }) + `<text x="60" y="36" font-size="20" font-weight="800" fill="${B}">HEAD OFFICE = the provider</text>`;
  s += row(20, 84, 'book', 'Rule book', 'etcd — stores the state', B) + row(20, 140, 'door', 'Person taking orders', 'API server — receives every command', B) +
    row(20, 196, 'clock', 'Person assigning shifts', 'scheduler + controller manager', B);
  s += `<rect x="640" y="1" width="468" height="232" rx="16" fill="${O}10" stroke="${O}" stroke-width="2.4"/>`;
  s += ic('user', { x: 656, y: 12, s: 34, m: N }) + `<text x="700" y="36" font-size="20" font-weight="800" fill="${N}">YOUR KITCHEN = you</text>`;
  s += row(660, 84, 'server', 'Renting + staffing it', 'nodes (VMs billed to you)', N) + row(660, 140, 'box', 'What to cook', 'images, manifests, probes, PDBs', N) +
    row(660, 196, 'key', 'Where the safe key lives', 'RBAC, Secrets, data, backups', N);
  s += `<line x1="476" y1="90" x2="634" y2="90" stroke="${N}" stroke-width="2.6" marker-end="url(#f1)"/>`;
  s += `<text x="555" y="78" text-anchor="middle" font-size="14" fill="#555">an API address</text>`;
  s += `<rect x="486" y="128" width="140" height="78" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2"/>`;
  s += `<text x="556" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">Guest gets ill?</text>`;
  s += `<text x="556" y="173" text-anchor="middle" font-size="14" fill="#333">head office does</text><text x="556" y="192" text-anchor="middle" font-size="14" fill="#333">not answer for you</text>`;
  return s + '</svg>';
};

/* SLA chỉ cho API server, không cho Pod: replicas 1 ở một zone. */
const slaDia = () => {
  const W = 540, H = 326;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="1" y="1" width="538" height="96" rx="14" fill="${B}" stroke="${B}"/>`;
  s += `<text x="20" y="32" font-size="18" font-weight="800" fill="#fff">CONTROL PLANE — covered by the SLA</text>`;
  ['API ×2+', 'etcd', 'etcd', 'etcd'].forEach((t, i) => { s += `<rect x="${20 + i * 128}" y="46" width="114" height="38" rx="8" fill="#fff"/><text x="${77 + i * 128}" y="71" text-anchor="middle" font-size="16" font-weight="700" fill="${B}">${t}</text>`; });
  ['zone a', 'zone b', 'zone c'].forEach((z, i) => {
    const x = 1 + i * 182, bad = i === 0;
    s += `<rect x="${x}" y="114" width="172" height="184" rx="12" fill="${bad ? '#fdf0ee' : '#fffaf5'}" stroke="${bad ? R : O}" stroke-width="2.2" stroke-dasharray="7 5"/>`;
    s += `<text x="${x + 14}" y="140" font-size="16" font-weight="800" fill="${bad ? R : N}">${z}</text>`;
    s += `<rect x="${x + 14}" y="154" width="144" height="46" rx="9" fill="#fff" stroke="${bad ? R : O}" stroke-width="1.8"/>` + ic('server', { x: x + 22, y: 165, s: 24, m: bad ? R : N }) +
      `<text x="${x + 54}" y="183" font-size="15" font-weight="700" fill="${bad ? R : N}">node</text>`;
  });
  s += `<rect x="15" y="214" width="144" height="46" rx="9" fill="#f1f9f4" stroke="${G}" stroke-width="2"/>` + ic('pod', { x: 23, y: 225, s: 24, m: G }) +
    `<text x="55" y="236" font-size="15" font-weight="700" fill="${G}">labflow-api</text><text x="55" y="253" font-size="13" fill="#555">replicas: 1</text>`;
  s += `<path d="M8,120 L166,292 M166,120 L8,292" stroke="${R}" stroke-width="3.5" opacity=".55"/>`;
  s += `<text x="275" y="220" text-anchor="middle" font-size="16" fill="#555">no copy here</text><text x="457" y="220" text-anchor="middle" font-size="16" fill="#555">no copy here</text>`;
  s += `<text x="270" y="322" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">zone a fails ⇒ your app is down</text>`;
  return s + '</svg>';
};

/* Đường đi của kubectl apply và ai trông từng chặng. */
const pathDia = () => {
  const W = 1110, H = 170, n = 5, gap = 26, bw = (W - gap * (n - 1)) / n;
  const hop = [
    ['Provider + you', 'Sign in', 'cloud identity → pass', P],
    ['Provider', 'API server → etcd', 'check rights, store state', B],
    ['Provider', 'controllers + scheduler', 'create Pods, pick nodes', B],
    ['Node: depends on mode', 'kubelet → runtime', 'pull image, run, probes', O],
    ['Add-ons act, you pay', 'Load balancer, disks', 'LB Service · Ingress · PVC', G],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('p1')}</defs>`;
  hop.forEach(([who, t, sub, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 10}" y="2" width="${bw - 20}" height="30" rx="15" fill="${m}"/><text x="${x + bw / 2}" y="23" text-anchor="middle" font-size="14.5" font-weight="700" fill="#fff">${who}</text>`;
    s += `<rect x="${x + 1}" y="46" width="${bw - 2}" height="110" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.3"/>`;
    const f1 = Math.min(18, Math.floor((bw - 16) / (t.length * 0.56))), f2 = Math.min(15, Math.floor((bw - 14) / (sub.length * 0.5)));
    s += `<text x="${x + bw / 2}" y="92" text-anchor="middle" font-size="${f1}" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="122" text-anchor="middle" font-size="${f2}" fill="#444">${sub}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw}" y1="101" x2="${x + bw + gap - 2}" y2="101" stroke="${N}" stroke-width="2.6" marker-end="url(#p1)"/>`;
  });
  return s + '</svg>';
};

/* Hai câu hỏi quyền: người → cụm, Pod → dịch vụ cloud. */
const identDia = () => {
  const W = 1110, H = 250;
  const bx = (x, y, w, m, t, sub, fill) => `<rect x="${x}" y="${y}" width="${w}" height="66" rx="11" fill="${fill || m + '12'}" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + w / 2}" y="${y + 28}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="${y + 50}" text-anchor="middle" font-size="14" fill="#444">${sub}</text>`;
  const ar = (x1, y1, x2, y2, m = N) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${m}" stroke-width="2.6" marker-end="url(#i1)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('i1')}</defs>`;
  s += `<text x="0" y="18" font-size="16" font-weight="800" fill="#404040">A PERSON → the cluster</text>`;
  s += bx(0, 28, 160, O, 'you / kubectl', 'cloud login', '#fff7ef');
  s += bx(210, 28, 270, P, '1 · Authentication', 'IAM · Google IAM · Entra ID');
  s += bx(530, 28, 300, B, '2 · Authorization', 'RBAC / EKS access policies…');
  s += bx(880, 28, 230, G, 'Allow or deny', 'view staging, not delete prod');
  s += ar(162, 61, 206, 61) + ar(482, 61, 526, 61) + ar(832, 61, 876, 61);
  s += `<text x="0" y="132" font-size="16" font-weight="800" fill="#404040">A POD → a cloud service</text>`;
  s += bx(0, 144, 160, G, 'Pod', 'ServiceAccount');
  s += bx(210, 144, 270, B, 'linked cloud identity', 'IRSA / Pod Identity · WIF · Entra WI');
  s += bx(530, 144, 300, G, 'short-lived credentials', 'rotate automatically');
  s += bx(880, 144, 230, O, 'object storage', 'read one bucket only', '#fff7ef');
  s += ar(162, 177, 206, 177) + ar(482, 177, 526, 177) + ar(832, 177, 876, 177);
  s += `<rect x="162" y="220" width="948" height="28" rx="8" fill="#fdf0ee" stroke="${R}" stroke-width="1.6"/>`;
  s += `<text x="636" y="240" text-anchor="middle" font-size="15" font-weight="700" fill="${R}">✗ NOT a long-lived key in a Secret — valid until revoked, works from anywhere once leaked</text>`;
  return s + '</svg>';
};

/* Node group tự giãn: node đầy → Pending → thêm node (nếu chưa tới max). */
const scaleDia = () => {
  const W = 1110, H = 200;
  const nd = (x, t, pods, m, dash) => {
    let r = `<rect x="${x}" y="40" width="170" height="150" rx="12" fill="${m}0f" stroke="${m}" stroke-width="2.3" ${dash ? 'stroke-dasharray="7 5"' : ''}/>` +
      ic('server', { x: x + 10, y: 48, s: 22, m }) + `<text x="${x + 38}" y="65" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
    for (let k = 0; k < pods; k++) r += `<rect x="${x + 14 + (k % 2) * 74}" y="${80 + Math.floor(k / 2) * 52}" width="68" height="44" rx="8" fill="#f1f9f4" stroke="${G}" stroke-width="1.8"/>` + ic('pod', { x: x + 34 + (k % 2) * 74, y: 89 + Math.floor(k / 2) * 52, s: 26, m: G });
    return r;
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('s1')}</defs>`;
  s += `<rect x="0" y="2" width="610" height="196" rx="14" fill="none" stroke="#999" stroke-width="1.6" stroke-dasharray="4 4"/><text x="14" y="26" font-size="15" font-weight="700" fill="#555">node group · min 3 / max 4 (Cluster Autoscaler)</text>`;
  s += nd(14, 'node-1', 4, B) + nd(212, 'node-2', 4, B) + nd(410, 'node-3', 4, B);
  s += `<rect x="650" y="70" width="150" height="70" rx="10" fill="#fff3c4" stroke="${R}" stroke-width="2.4" stroke-dasharray="6 4"/>` + ic('pod', { x: 662, y: 92, s: 26, m: R }) +
    `<text x="696" y="102" font-size="16" font-weight="800" fill="${R}">new Pod</text><text x="696" y="124" font-size="15" fill="#555">Pending</text>`;
  s += `<line x1="614" y1="105" x2="646" y2="105" stroke="${R}" stroke-width="2.4" stroke-dasharray="5 4"/>`;
  s += `<line x1="802" y1="105" x2="884" y2="105" stroke="${N}" stroke-width="2.6" marker-end="url(#s1)"/><text x="843" y="94" text-anchor="middle" font-size="13" fill="#555">autoscaler</text>`;
  s += nd(890, 'node-4 (new)', 1, G, true);
  s += `<text x="975" y="185" text-anchor="middle" font-size="13" fill="#555">only if max not reached</text>`;
  return s + '</svg>';
};

/* Phòng hạn chế: taint = biển "chỉ nhân viên", toleration = thẻ ra vào, nodeSelector = lệnh "phải làm ở phòng đó". */
const taintDia = () => {
  const W = 1110, H = 250, cw = 356;
  const room = (x, y, w, h, t, m, taint) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${m}0d" stroke="${m}" stroke-width="2.2"/>` +
    `<text x="${x + 10}" y="${y + 22}" font-size="14.5" font-weight="800" fill="${m}">${t}</text>` +
    (taint ? `<rect x="${x + 10}" y="${y + 30}" width="84" height="22" rx="5" fill="${R}"/><text x="${x + 52}" y="${y + 46}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">staff only</text>` : '');
  const podAt = (x, y, m) => `<rect x="${x}" y="${y}" width="96" height="40" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/>` + ic('pod', { x: x + 6, y: y + 8, s: 24, m }) + `<text x="${x + 34}" y="${y + 26}" font-size="14" font-weight="700" fill="${m}">report</text>`;
  const cas = [
    ['Only toleration', 'may land anywhere', O, 0],
    ['Only nodeSelector', 'blocked ⇒ Pending', R, 1],
    ['Both', 'right group, others kept out', G, 2],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  cas.forEach(([t, r, m, k], i) => {
    const x = i * (cw + 21);
    s += `<rect x="${x + 1}" y="1" width="${cw - 2}" height="${H - 2}" rx="14" fill="#fff" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + 16}" y="28" font-size="18" font-weight="800" fill="${m}">${t}</text>`;
    s += room(x + 14, 44, 150, 120, 'ordinary node', '#777777', false) + room(x + cw - 178, 44, 164, 120, 'pool=memory', P, true);
    if (k === 0) s += podAt(x + 41, 104, O);
    if (k === 1) s += podAt(x + 110, 174, R) + `<text x="${x + 216}" y="200" font-size="15" font-weight="700" fill="${R}">Pending</text>`;
    if (k === 2) s += podAt(x + cw - 144, 110, G);
    s += `<text x="${x + cw / 2}" y="${k === 1 ? 172 : 196}" text-anchor="middle" font-size="15.5" fill="#333">${k === 1 ? '' : r}</text>`;
 if (k === 1) s += `<text x="${x + cw / 2}" y="238" text-anchor="middle" font-size="14.5" fill="#333">taint blocks it — nowhere to go</text>`;
    if (k !== 1) s += `<text x="${x + cw / 2}" y="226" text-anchor="middle" font-size="13.5" fill="#666">${k === 0 ? 'a pass, but no instruction' : 'pass + instruction'}</text>`;
  });
  return s + '</svg>';
};

/* Nâng một node: cordon → drain → Pod thay thế → thay máy. */
const upDia = () => {
  const W = 1110, H = 206, cw = 258, gap = 26;
  const node = (x, y, t, m, pods, cord, fill = '#fff') => {
    let r = `<rect x="${x}" y="${y}" width="112" height="108" rx="10" fill="${fill}" stroke="${m}" stroke-width="2.2"/>` +
      `<text x="${x + 56}" y="${y + 20}" text-anchor="middle" font-size="14" font-weight="800" fill="${m}">${t}</text>`;
    for (let k = 0; k < pods; k++) r += ic('pod', { x: x + 14 + k * 44, y: y + 36, s: 36, m: G });
    if (cord) r += `<rect x="${x + 6}" y="${y + 80}" width="100" height="22" rx="5" fill="${R}"/><text x="${x + 56}" y="${y + 96}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">no new Pods</text>`;
    return r;
  };
  const step = ['1 · cordon', '2 · drain', '3 · replacement Pods', '4 · replace the node'];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('u1')}${MK('u2', G)}</defs>`;
  step.forEach((t, i) => {
    const x = i * (cw + gap);
    s += `<rect x="${x + 1}" y="1" width="${cw - 2}" height="${H - 2}" rx="13" fill="${B}08" stroke="${B}" stroke-width="2"/>`;
    s += `<text x="${x + 14}" y="27" font-size="18" font-weight="800" fill="${B}">${t}</text>`;
    if (i < 3) s += `<line x1="${x + cw}" y1="110" x2="${x + cw + gap - 2}" y2="110" stroke="${N}" stroke-width="2.6" marker-end="url(#u1)"/>`;
  });
  s += node(12, 44, 'old node', O, 2, true) + node(134, 44, 'other', B, 1, false);
  let x = cw + gap;
  s += node(x + 12, 44, 'old node', O, 0, true) + node(x + 134, 44, 'other', B, 1, false);
  s += `<line x1="${x + 100}" y1="98" x2="${x + 150}" y2="98" stroke="${R}" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#u1)"/>`;
  s += `<text x="${x + 12}" y="176" font-size="14" fill="#333">evict via Eviction API —</text><text x="${x + 12}" y="194" font-size="14" fill="#333">a PDB can refuse</text>`;
  x = 2 * (cw + gap);
  s += node(x + 12, 44, 'old node', O, 0, true) + node(x + 134, 44, 'other', B, 2, false);
  s += `<text x="${x + 12}" y="176" font-size="14" fill="#333">ReplicaSet sees a missing copy,</text><text x="${x + 12}" y="194" font-size="14" fill="#333">scheduler places it elsewhere</text>`;
  x = 3 * (cw + gap);
  s += node(x + 12, 44, 'new version', G, 0, false, '#f1f9f4') + node(x + 134, 44, 'other', B, 2, false);
  s += `<text x="${x + 12}" y="176" font-size="14" fill="#333">old machine deleted,</text><text x="${x + 12}" y="194" font-size="14" fill="#333">new-version machine joins</text>`;
  return s + '</svg>';
};

/* Chương trình 03: trạng thái node qua từng lượt (đúng số của output). */
const roundsDia = () => {
  const W = 740, H = 306;
  const rows = [
    ['start', [['node-1', 2, 0], ['node-2', 1, 0], ['node-3', 1, 0]]],
    ['drain node-1', [['node-2', 2, 0], ['node-3', 2, 0], ['node-4', 0, 1]]],
    ['drain node-2', [['node-3', 2, 0], ['node-4', 2, 1], ['node-5', 0, 1]]],
    ['drain node-3', [['node-4', 2, 1], ['node-5', 2, 1], ['node-6', 0, 1]]],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([lab, ns], r) => {
    const y = 4 + r * 76;
    s += `<text x="0" y="${y + 44}" font-size="17" font-weight="800" fill="#404040">${lab}</text>`;
    ns.forEach(([t, p, moi], k) => {
      const x = 150 + k * 184, m = moi ? G : O;
      s += `<rect x="${x}" y="${y}" width="170" height="70" rx="10" fill="${m}10" stroke="${m}" stroke-width="2.2"/>`;
      s += `<text x="${x + 10}" y="${y + 22}" font-size="15" font-weight="800" fill="${m}">${t}${moi ? ' (new)' : ''}</text>`;
      for (let j = 0; j < p; j++) s += ic('pod', { x: x + 12 + j * 36, y: y + 32, s: 30, m: B });
      if (!p) s += `<text x="${x + 12}" y="${y + 54}" font-size="15" fill="#888">empty</text>`;
    });
    s += `<text x="${W}" y="${y + 44}" text-anchor="end" font-size="15" font-weight="700" fill="${G}">4/4</text>`;
  });
  return s + '</svg>';
};

/* PDB 4/4: không Pod nào được đi, thêm node mới cũng vô ích. */
const stuckDia = () => {
  const W = 1110, H = 168;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none"><defs>${MK('k1', R)}</defs>`;
  const nd = (x, t, p, m, extra = '') => {
    let r = `<rect x="${x}" y="34" width="140" height="120" rx="10" fill="${m}10" stroke="${m}" stroke-width="2.2" ${extra}/>` +
      `<text x="${x + 70}" y="58" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
    for (let j = 0; j < p; j++) r += ic('pod', { x: x + 14 + j * 60, y: 74, s: 48, m: B });
    return r;
  };
  s += `<text x="0" y="20" font-size="17" font-weight="800" fill="#404040">replicas 4 · PDB minAvailable 4 · ready 4</text>`;
  s += nd(0, 'node-1', 2, O) + nd(152, 'node-2', 1, O) + nd(304, 'node-3', 1, O) + nd(456, 'node-4 (new)', 0, G, 'stroke-dasharray="7 5"');
  s += `<text x="526" y="112" text-anchor="middle" font-size="15" fill="#777">surge: room,</text><text x="526" y="132" text-anchor="middle" font-size="15" fill="#777">not Pods</text>`;
  s += `<rect x="640" y="34" width="470" height="84" rx="12" fill="#fdf0ee" stroke="${R}" stroke-width="2.4"/>`;
  s += `<text x="660" y="66" font-size="19" font-weight="800" fill="${R}">evict 1 Pod from node-1? REFUSED</text>`;
  s += `<text x="660" y="96" font-size="17" fill="#333">4 ready − 1 = 3, below minAvailable 4</text>`;
  s += `<text x="875" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="${R}">⇒ upgrade STUCK — an operator must act</text>`;
  return s + '</svg>';
};

/* Hoá đơn tháng: thanh xếp chồng, đúng số của 04-hoa-don. */
const billDia = () => {
  const W = 1110, H = 136, x0 = 178, k = 1.45;
  const parts = [['control plane', null, B], ['nodes', 109.5, O], ['LB', 20, G], ['disk', 6, P], ['egress', 9, N]];
  const bar = (y, cp, tot, lab) => {
    let x = x0, r = `<text x="0" y="${y + 25}" font-size="17" font-weight="800" fill="#404040">${lab}</text>`;
    parts.forEach(([t, v, m]) => {
      const val = v ?? cp, w = val * k, lb = `${t} ${val.toFixed(2)}`;
      r += `<rect x="${x}" y="${y}" width="${w}" height="38" fill="${m}" stroke="#fff" stroke-width="1"/>`;
      if (w > lb.length * 8.6) r += `<text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${lb}</text>`;
      else if (w > 60) r += `<text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${val.toFixed(2)}</text>`;
      x += w;
    });
    return r + `<text x="${x + 10}" y="${y + 25}" font-size="18" font-weight="800" fill="${R}">${tot}</text>`;
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial" style="flex:none">`;
  s += bar(4, 73, '217.50', 'standard support') + bar(58, 438, '582.50', 'left on extended');
  const lg = [['USD / month · 1 cluster × 3 nodes × 730 h:', null], ['control plane (real EKS price)', B], ['nodes (made up)', O], ['LB 20.00', G], ['disk 6.00', P], ['egress 9.00', N]];
  let lx = 0; lg.forEach(([t, m]) => { if (m) s += `<rect x="${lx}" y="116" width="16" height="16" fill="${m}"/>`; s += `<text x="${lx + (m ? 22 : 0)}" y="129" font-size="15" fill="#444">${t}</text>`; lx += t.length * 7.4 + (m ? 44 : 14); });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 10 — Managed K8s', bai: '10.1' }, [
  { cover: true, t: 'EKS, GKE, AKS:<br>what they manage for you', sub: 'Someone looks after the cluster’s brain —<br>not your application.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Say exactly which part EKS, GKE and AKS <b>run for you</b> and which stays <b>yours</b></li>
<li>Know who patches and who upgrades a <b>node group</b></li>
<li>Walk through one node upgrade: <b>cordon → drain → replace</b>, and why a PDB can block it</li>
<li>Read the <b>version clock</b> and every line of the <b>bill</b></li>
<li>Decide when one VPS is still enough</li>
</ul>
${box('No cloud account needed', 'Typed commands use the <b>labflow</b> kind cluster from lesson 0.1; the Node programs run without a cluster (Node 22.18+, <code>js-yaml@4</code>). Builds on 0.2 (cluster parts) and 6.4 (PDBs, graceful shutdown).', 'lam')}` },

  { t: 'Managed Kubernetes = a franchise branch', body: `
${franchise()}
${icards([
    ['gear', 'Control plane', 'API server, etcd, scheduler, controller manager — the brain.', B],
    ['server', 'Node', 'Runs your Pods: kubelet, container runtime, usually kube-proxy.', O],
    ['layers', 'Node group / pool', 'Same-config nodes created, scaled, upgraded together (EKS: group; GKE/AKS: pool).', G],
    ['list', 'Shared responsibility', 'The list of jobs the provider owns and the customer owns.', N],
  ], 4)}` },

  { t: 'Shared responsibility, layer by layer', body: `
${layers([
    { t: 'Yours', s: 'manifests, container images, data, RBAC, NetworkPolicy, requests/limits, probes, PDBs, monitoring, backups', i: 'user', mau: N },
    { t: 'Shared', s: 'nodes (OS, kubelet, patches, version) + add-ons — who acts depends on the provider and the mode you choose', i: 'sync', mau: O },
    { t: 'Provider', s: 'API server, etcd, scheduler, controller manager: running, patching, replacing broken machines', i: 'cloud', mau: B },
    { t: 'Provider', s: 'physical machines, power, data-centre network', i: 'bolt', mau: B },
  ])}
${cmp(['', 'Control plane availability (documentation read 9 December 2026)'], [
    ['EKS', 'At least <b>2 API server</b> and <b>3 etcd</b> instances across <b>3 Availability Zones</b> (separate data-centre groups in one region)'],
    ['GKE', 'A <b>regional</b> cluster replicates the control plane across zones; a zonal one is less available. Autopilot is always regional'],
    ['AKS', 'Free / Standard / Premium tiers. Free: no financially backed SLA. Standard: <b>99.95%</b> for the API server with zones, <b>99.9%</b> without'],
  ], { fs: 18, kw: 70, hm: ['#404040', B] })}
<p class="cap" style="margin:0">With a managed cluster you do not SSH into control-plane machines and they do not show up in <code>kubectl get nodes</code> — you get an API address.</p>` },

  { t: 'What the SLA and the patches do not cover', body: two(
    slaDia() +
    box('Trap: “the control plane has an SLA, so my app is safe”', 'It covers the <b>API server</b>, the door for commands. With <code>replicas: 1</code> or all nodes in one zone, your app still goes down.', 'do2'),
    `<svg viewBox="0 0 560 230" width="560" height="230" font-family="Arial" style="flex:none"><defs>${MK('c1', R)}</defs>
<rect x="190" y="62" width="180" height="110" rx="14" fill="${B}" />${ic('shield', { x: 258, y: 74, s: 44, m: '#fff' })}
<text x="280" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">API server</text><text x="280" y="162" text-anchor="middle" font-size="13" fill="#e8f0f8">fully patched</text>
<rect x="0" y="82" width="150" height="70" rx="11" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/>${ic('key', { x: 12, y: 100, s: 32, m: R })}
<text x="52" y="112" font-size="15" font-weight="800" fill="${R}">leaked</text><text x="52" y="132" font-size="14" fill="#333">kubeconfig /</text><text x="52" y="148" font-size="14" fill="#333">cloud key</text>
<line x1="152" y1="117" x2="186" y2="117" stroke="${R}" stroke-width="3" marker-end="url(#c1)"/>
<rect x="410" y="82" width="150" height="70" rx="11" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>${ic('pod', { x: 422, y: 100, s: 32, m: N })}
<text x="462" y="114" font-size="15" font-weight="800" fill="${N}">your</text><text x="462" y="134" font-size="15" font-weight="800" fill="${N}">workloads</text>
<line x1="372" y1="117" x2="406" y2="117" stroke="${R}" stroke-width="3" marker-end="url(#c1)"/>
<text x="280" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="${R}">a valid badge walks straight through</text>
<text x="280" y="210" text-anchor="middle" font-size="15" fill="#555">patching closes bugs — it does not revoke stolen credentials</text></svg>` +
    box('CVE-2018-1002105 (Dec 2018)', 'Privilege escalation inside the API server itself. Self-built: <b>you</b> must hear about it and patch. Managed: patching the API server is the <b>provider’s</b> job.', 'lam') +
    box('Defence (still yours)', 'Keep keys <b>out of Git</b>, grant <b>least privilege</b> (lesson 8.1), <b>limit who can reach</b> the API address.', 'xanh')) },

  { t: 'Where you are when you run kubectl apply', body: `
${pathDia()}
${two(cmp(['Add-on', 'What it does'], [
    ['CNI (network plugin)', 'Gives Pods IP addresses and connects them'],
    ['CoreDNS', 'Resolves Service names inside the cluster'],
    ['kube-proxy', 'Forwards traffic sent to a Service on to Pods'],
    ['CSI driver', 'Creates and attaches disks for PVCs'],
    ['Ingress / Gateway ctrl', 'Turns HTTP routing rules into a real LB or proxy'],
  ], { fs: 16, kw: 210, hm: ['#404040', G] }),
    box('Do not assume every add-on ships and upgrades itself', 'EKS without Auto Mode: install the <b>Amazon EBS CSI driver</b> or EBS-backed PVCs stay <b>Pending</b>; an Ingress needs the <b>AWS Load Balancer Controller</b> for an ALB. EKS does <b>not</b> update add-ons after a cluster upgrade. Auto Mode does handle networking, DNS, EBS, load balancing.', 'do2') +
    `<p class="cap" style="margin:0">kind has no last hop: a LoadBalancer Service stays at <code>&lt;pending&gt;</code>.</p>`, 'r46')}` },

  { t: 'Two permission questions', body: `
${identDia()}
${two(box('Forbidden ≠ not signed in', 'Signing in to the cloud does not mean you can do anything in the cluster: <b>Forbidden</b> = recognised, not granted. Cloud role = what a Pod may do <b>outside</b>; RBAC = <b>inside</b>.', 'lam'),
    sh(`# EKS
aws eks update-kubeconfig --region REGION --name CLUSTER
# GKE
gcloud container clusters get-credentials CLUSTER --location LOCATION
# AKS
az aks get-credentials --resource-group GROUP --name CLUSTER
# whichever you used: check which cluster you point at BEFORE typing more
kubectl config current-context`, { title: 'reference — needs a cloud account (not run)', sm: true }), 'r37')}` },

  { t: 'Node groups: who patches, who upgrades', body: `
${cmp(['Level', 'EKS', 'GKE', 'AKS'], [
    ['You choose and tune node groups', 'Managed node group (or self-managed nodes)', 'Standard mode + node pools', 'AKS Standard (cluster type): system pool + user pools'],
    ['Provider handles most of the node', 'Auto Mode; Fargate (no machines to manage)', 'Autopilot mode', 'AKS Automatic'],
  ], { fs: 17.5, kw: 230, hm: ['#404040', O, B, G] })}
${icards([
    ['box', 'EKS managed node group', 'AWS builds the patched image; <b>rolling it out is your job</b>. Upgrading the control plane does not upgrade the nodes.', O],
    ['sync', 'GKE Standard', 'Node auto-upgrade + auto-repair <b>on by default</b> for new pools; NotReady ~10 min ⇒ node recreated.', B],
    ['clock', 'AKS', 'Weekly node images, applied by hand or an auto-upgrade channel; > 90 days old = unsupported. <b>Never modify VMs in MC_…</b>', G],
  ], 3)}
${box('AKS system pool vs user pool', 'System Pods such as CoreDNS live in the system pool; your app belongs in a user pool — a separate prep kitchen, so one best-selling dish cannot stall the whole restaurant.', 'lam')}` },

  { t: 'Program 02: who does which job?', body: two(
    cmp(['Job', 'Node group', 'Automated'], [
      ['API server, etcd run + patched', 'provider', 'provider'],
      ['Press “upgrade control plane”', 'depends on config', 'mostly automatic'],
      ['Publish a patched node image', 'provider', 'provider'],
      ['Roll that patch onto running nodes', 'depends on config', 'mostly provider'],
      ['Install / upgrade add-ons', 'depends on provider + add-on', 'mostly provider'],
      ['App requests/limits, probes, PDB', '<span class="do">you</span>', '<span class="do">you</span>'],
      ['Container images + app code', '<span class="do">you</span>', '<span class="do">you</span>'],
      ['RBAC: who may do what', '<span class="do">you</span>', '<span class="do">you</span>'],
      ['Backups, restore drills', '<span class="do">you</span>', '<span class="do">you</span>'],
      ['Lines marked “you”', '<b>4/9</b>', '<b>4/9</b>'],
    ], { fs: 16.5, kw: 300, hm: ['#404040', O, B] }) + SIM(' (02-ai-lo.mjs nhom / auto)'),
    sh(`$ node chay/k8s-10-1-managed/02-ai-lo.mjs nhom
$ node chay/k8s-10-1-managed/02-ai-lo.mjs auto`, { title: 'terminal', sm: true }) +
    box('No mode does the last four lines', 'Requests, limits, probes, PDBs · images and code · RBAC · backups and restore drills.', 'do2') +
    box('“Mostly provider” for add-ons', 'Covers only add-ons the provider supplies; anything you installed yourself is still yours to upgrade. A study summary, not a contract.', 'lam'), 'r64') },

  { t: 'How a node group scales', body: `
${scaleDia()}
${flow([
    { t: '1 · Load rises', s: 'the HPA raises replicas', mau: B },
    { t: '2 · No room', s: 'no node fits the request ⇒ Pending', mau: R },
    { t: '3 · Add a node', s: 'if the limit is not reached', mau: O },
    { t: '4 · Place the Pod', s: 'scheduler uses the new machine', mau: G },
  ], { h: 106, fs: 19 })}
${box('Requests, not real CPU', 'HPA adds Pods, not machines. Cluster Autoscaler (min/max per group), Karpenter or the automated mode add nodes — from <b>Pod requests</b>. Too low ⇒ crowded nodes; too high ⇒ you pay for empty room.', 'lam')}` },

  { t: 'Which node group a Pod lands in', body: `
${taintDia()}
${two(yml(`# node label: pool=memory
# node taint: dedicated=memory:NoSchedule
nodeSelector:
  pool: memory
tolerations:
  - key: dedicated
    operator: Equal
    value: memory
    effect: NoSchedule`, { sm: true, hl: [3, 5] }),
    cmp(['Tool', 'Effect'], [
      ['nodeSelector / affinity', 'The Pod <b>chooses</b> nodes (affinity: richer, “preferred”)'],
      ['Taint (on node)', 'Node <b>repels</b> Pods. NoSchedule: new ones; NoExecute: evicts too'],
      ['Toleration (on Pod)', 'Allows onto a tainted node — <b>does not pull</b> it there'],
    ], { fs: 16.5, kw: 200, hm: ['#404040', P] }), 'r46')}` },

  { t: 'One node upgrade, step by step', body: `
${upDia()}
${two(yml(`kind: Deployment          # labflow-api, ns bai-10-1
spec:
  replicas: 4
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
---
kind: PodDisruptionBudget
spec:
  minAvailable: 3`, { sm: true, hl: [3, 9] }) + `<p class="cap" style="margin:0">Excerpt of k8s/labflow.yaml (nginx:1.27 stands in for the API; readinessProbe on /; requests 250m / 256Mi; Service type LoadBalancer).</p>`,
    yml(`# Assumptions for the simulation, NOT any provider API
nhomNode:
  ten: app
  soNode: 3
  allocatable:
    cpu: 1000m
    memory: 3Gi
nangCap:
  maxSurge: 0
  maxUnavailable: 1`, { sm: true }) + `<p class="cap" style="margin:0">nhom-node.yaml — <b>allocatable</b> = what a node can really give Pods.</p>`)}` },

  { t: 'Program 03: drain three nodes, PDB = 3', body: two(
    roundsDia() + SIM(' (03-nang-node.mjs; each node holds up to 4 Pods)') +
    box('Read three things', '<b>1</b> · ready never drops below 3. <b>2</b> · some Pod <b>moves twice</b>: it first lands on an old node next in line. <b>3</b> · the last new node stays <b>empty</b> — Kubernetes does not rebalance running Pods. Result: done, <b>4/4</b>.', 'lam'),
    sh(`$ node chay/k8s-10-1-managed/01-manifest.mjs
đọc được: Deployment/labflow-api
đọc được: PodDisruptionBudget/labflow-api
đọc được: Service/labflow-api
--- kubectl (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-10-1
spec: {}
status: {}`, { title: 'terminal — real output (“đọc được” = parsed)', sm: true }) +
    box('The simulation ignores time', 'New Pods count as ready at once; no DaemonSets, zones, pull errors. Real drain waits for the <b>readiness probe</b>.', ''), 'r64') },

  { t: 'When the PDB refuses eviction', body: `
${stuckDia()}
${two(cmp(['Run 03-nang-node.mjs with', 'Result (simulation)'], [
    ['<code>MIN_AVAILABLE=4</code>', 'refused at node-1: 4 ready, one more eviction is below 4 ⇒ <span class="do">upgrade STUCK</span>'],
    ['<code>MIN_AVAILABLE=4 SURGE=1</code>', 'adds node-4 (new) <b>FIRST</b> — still <span class="do">refused, STUCK</span>'],
  ], { fs: 17, kw: 250, hm: ['#404040', R] }) + SIM('') +
    box('Surge gives room, not Pods', 'A PDB demanding 4 of 4 lets no Pod leave, however many nodes you add. Fix: <b>raise replicas</b> or <b>lower minAvailable</b>.', 'xanh'),
    box('Trap: the upgrade is stuck, so you press “force”', 'EKS docs: a managed node group update respects PDBs; Pods not gone within <b>15 minutes</b> ⇒ it fails with <code>PodEvictionFailure</code>. The <b>force</b> strategy ignores PDBs — it goes through, over exactly what the PDB protected. Lowering the group’s desired size ignores PDBs too.', 'do2'), 'r64')}` },

  { t: 'Try cordon and drain on kind', body: two(
    sh(`$ kubectl config use-context kind-labflow
$ kubectl create namespace bai-10-1
$ kubectl apply -f chay/k8s-10-1-managed/k8s/labflow.yaml
$ kubectl -n bai-10-1 rollout status deployment/labflow-api
$ kubectl -n bai-10-1 get pods -o wide
$ kubectl -n bai-10-1 get pdb
$ kubectl -n bai-10-1 get service
$ kubectl drain labflow-worker --ignore-daemonsets \\
    --delete-emptydir-data --timeout=120s
$ kubectl -n bai-10-1 rollout status deployment/labflow-api
$ kubectl -n bai-10-1 get deployment labflow-api
$ kubectl -n bai-10-1 get pods -o wide
$ kubectl get nodes
$ kubectl uncordon labflow-worker`, { title: 'reference — kind cluster, not run in the lesson', sm: true }) +
    box('Practise only on your own kind cluster', 'Drain <b>really deletes</b> Pods — every Pod on the node, in every namespace. A bare Pod makes drain refuse; <code>--delete-emptydir-data</code> accepts losing emptyDir data.', 'do2'),
    cmp(['When', 'You should see'], [
      ['before', '4 Pods Running, READY 1/1 · PDB allows <b>1</b> disruption · EXTERNAL-IP <code>&lt;pending&gt;</code>'],
      ['during', 'maybe an eviction refused and retried'],
      ['after', 'rollout returns once replacements are ready · READY <b>4/4</b> · all 4 Pods on labflow-worker2 · labflow-worker <b>SchedulingDisabled</b> until uncordon'],
    ], { fs: 16, kw: 76, hm: ['#404040', G] }) +
    box('Disks do not follow the Pod', 'A DB on a local disk (kind local-path) stays <b>Pending</b> until uncordon. Cloud disks reattach, usually in the same zone — a single-copy DB is still interrupted.', 'lam'), 'r64') },

  { t: 'Versions: a clock that does not stop', body: `
${cmp(['Provider', 'Support (docs read 9 Dec 2026)', 'When it expires'], [
    ['EKS', '14 months standard + 12 months extended (extra charge)', 'Moves to extended by default; after that the control plane is auto-upgraded, node groups are not'],
    ['GKE', '≥ 14 months standard; Extended channel up to 24 months (fee)', 'Follows your release channel: Rapid, Regular, Stable, Extended'],
    ['AKS', 'Three newest GA minors; LTS needs enrolment', 'After a grace period it may be auto-upgraded'],
  ], { fs: 16.5, kw: 70, hm: ['#404040', O, B] })}
${timeline([
    ['Before', 'Release notes', ['removed APIs, labels,', 'add-ons to upgrade']],
    ['Test', 'Staging first', 'run a smoke test'],
    ['1', 'Control plane', 'one minor at a time'],
    ['2', 'Add-ons + nodes', ['nodes never newer', 'than control plane']],
    ['After', 'Watch', 'errors, latency, restarts'],
  ], { hl: [2, 3], h: 232 })}
<p class="cap" style="margin:0">Live example: EKS standard support for <b>1.34</b> ended 2 Dec 2026. “Roll back if it breaks” is not a plan — EKS allows one minor back within 7 days, with conditions.</p>` },

  { t: 'Two real incidents after automatic changes', body: `
<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial" style="flex:none"><defs>${MK('r1', R)}</defs>
<rect x="1" y="1" width="543" height="246" rx="14" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/>
<text x="20" y="34" font-size="20" font-weight="800" fill="${R}">Reddit · 14 March 2023</text><text x="524" y="34" text-anchor="end" font-size="15" fill="#777">listed on k8s.af</text>
<rect x="20" y="56" width="180" height="84" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/>${ic('rocket', { x: 30, y: 66, s: 28, m: B })}<text x="66" y="88" font-size="17" font-weight="800" fill="${B}">upgrade</text><text x="30" y="124" font-size="18" font-family="Menlo,monospace" fill="#333">1.23 → 1.24</text>
<line x1="202" y1="98" x2="240" y2="98" stroke="${R}" stroke-width="2.8" marker-end="url(#r1)"/>
<rect x="244" y="56" width="282" height="84" rx="10" fill="#fff" stroke="${R}" stroke-width="2"/><text x="258" y="82" font-size="16" fill="#333">Calico selected nodes by label</text><text x="258" y="106" font-family="Menlo,monospace" font-size="13" fill="${R}">node-role.kubernetes.io/master</text><text x="258" y="128" font-size="16" fill="#333">— no longer present in 1.24</text>
<text x="20" y="180" font-size="17" font-weight="800" fill="${R}">⇒ down for several hours</text>
<text x="20" y="212" font-size="16" fill="#333">A provider upgrading your control plane</text><text x="20" y="234" font-size="16" fill="#333">cannot fix <tspan font-weight="700">your</tspan> configuration.</text>
<rect x="566" y="1" width="543" height="246" rx="14" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>
<text x="585" y="34" font-size="20" font-weight="800" fill="${N}">Datadog · 8 March 2023</text><text x="1089" y="34" text-anchor="end" font-size="15" fill="#777">official blog</text>
<rect x="585" y="56" width="180" height="84" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/>${ic('sync', { x: 595, y: 66, s: 28, m: B })}<text x="631" y="88" font-size="17" font-weight="800" fill="${B}">automatic</text><text x="595" y="112" font-size="16" fill="#333">systemd security</text><text x="595" y="130" font-size="16" fill="#333">update</text>
<line x1="767" y1="98" x2="805" y2="98" stroke="${R}" stroke-width="2.8" marker-end="url(#r1)"/>
<rect x="809" y="56" width="282" height="84" rx="10" fill="#fff" stroke="${O}" stroke-width="2"/><text x="823" y="84" font-size="16" fill="#333">on many virtual machines:</text><text x="823" y="108" font-size="16" fill="#333">removed routes managed by</text><text x="823" y="130" font-size="16" fill="#333">Cilium</text>
<text x="585" y="180" font-size="17" font-weight="800" fill="${N}">⇒ connectivity between nodes cut</text>
<text x="585" y="212" font-size="16" fill="#333">An automatic update is also a change: know</text><text x="585" y="234" font-size="16" fill="#333">when it runs and roll it out <tspan font-weight="700">in waves</tspan>.</text></svg>
${icards([
    ['check', 'Not a criticism of managed services', 'Both lessons apply to <b>every</b> cluster, self-built or managed.', G],
    ['search', 'Read release notes first', 'Removed APIs, <b>renamed labels</b>, add-ons — exactly what bit Reddit.', B],
    ['layers', 'Waves + staging', 'Upgrade staging first, then production in waves; watch errors and restarts.', O],
  ], 3)}` },

  { t: 'Cost: read the bill line by line', body: `
${cmp(['Provider', 'How the Kubernetes part is charged (pricing pages read 9 Dec 2026)'], [
    ['EKS', '<b>USD 0.10</b> per cluster-hour in standard support, <b>USD 0.60</b> in extended. EC2 + disks separate; Auto Mode adds a fee; Fargate bills Pod vCPU + memory'],
    ['GKE', 'Autopilot bills general-purpose Pods per Pod, hardware-selecting Pods per node. Management fee: see pricing page (table not readable, no figures copied)'],
    ['AKS', 'Free tier: no management fee; Standard and Premium charge one. Nodes always billed as VMs'],
  ], { fs: 16, kw: 70, hm: ['#404040', N] })}
${billDia()}
${two(box('Late upgrade = +USD 365 / month per cluster', '730 h × 0.10 = 73 · × 0.60 = 438. Set <code>soCum: 3</code> (dev, staging, prod) and the fee multiplies. <span class="nho">(04-hoa-don.mjs — ' + TR + '.)</span>', 'do2'),
  box('Deleting is not the end of the bill', 'Delete Services with external addresses and Ingresses <b>first</b> (their load balancers), check Retain disks; <code>az aks stop</code> is not delete. Set a budget alert.', ''))}` },

  { t: 'Does cuongthai.com need this?', body: `
<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial" style="flex:none"><defs>${MK('d1', G)}${MK('d2', R)}</defs>
<text x="0" y="20" font-size="17" font-weight="800" fill="#404040">Real incident, 18 August 2026: the backend image was built from the wrong Dockerfile</text>
<rect x="0" y="36" width="250" height="70" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/>${ic('box', { x: 12, y: 55, s: 32, m: R })}<text x="54" y="66" font-size="17" font-weight="800" fill="${R}">broken image</text><text x="54" y="90" font-size="15" fill="#333">restarts endlessly</text>
<line x1="252" y1="71" x2="300" y2="71" stroke="${R}" stroke-width="2.8" marker-end="url(#d2)"/>
<rect x="304" y="36" width="806" height="70" rx="10" fill="#fff" stroke="${R}" stroke-width="2"/><text x="322" y="66" font-size="17" font-weight="800" fill="${R}">Today — Docker Compose on one VPS: the API returned 502 for about seven minutes</text><text x="322" y="90" font-size="15" fill="#333">nothing held the old version back</text>
<rect x="0" y="122" width="250" height="70" rx="10" fill="#fdf0ee" stroke="${R}" stroke-width="2.2"/>${ic('cloud', { x: 12, y: 141, s: 32, m: R })}<text x="54" y="152" font-size="17" font-weight="800" fill="${R}">same image</text><text x="54" y="176" font-size="15" fill="#333">on EKS / GKE / AKS</text>
<line x1="252" y1="157" x2="300" y2="157" stroke="${G}" stroke-width="2.8" marker-end="url(#d1)"/>
<rect x="304" y="122" width="806" height="70" rx="10" fill="#f1f9f4" stroke="${G}" stroke-width="2"/><text x="322" y="152" font-size="17" font-weight="800" fill="${G}">The provider still runs it — a readiness probe + rolling update YOU configure stop it</text><text x="322" y="176" font-size="15" fill="#333">new Pods not ready ⇒ the old ones are not all replaced</text></svg>
${two(cmp(['', 'One VPS is still enough when', 'A managed cluster is worth it when'], [
    ['People', 'one or two people operate it', 'there are many services and teams'],
    ['Failure', 'minutes of downtime on machine failure OK', 'you must survive losing a node'],
    ['Load', 'the load fits one machine', 'someone owns the upgrades'],
  ], { fs: 17, kw: 80, hm: ['#404040', G, B] }),
  box('Would do / would not do', '<b>Would:</b> swap containers (rolling updates), restart dead ones, hold back a not-ready version. <b>Would not:</b> write your smoke test, back up PostgreSQL. <b>Adds one job:</b> upgrading the cluster on schedule.', 'lam'), 'r64')}` },

  { t: 'At a company — and in the interview', body: `
${cmp(['Level', 'Question → core answer', 'Common mistake'], [
    ['Intern', 'What does EKS take care of? → provider runs + patches the control plane; nodes depend on the mode; apps, permissions, data are ours', '“with managed you do not worry about anything”'],
    ['1–2 yrs', 'Upgrade nodes without downtime? → several copies, correct readiness probe, PDB leaving ≥ 1 disruption, waves, watch', 'believing a surge node unblocks minAvailable = replicas'],
    ['1–2 yrs', 'What are node groups for? → scale / upgrade identical nodes, separate needs (memory, GPU, system Pods)', 'only a toleration, expecting it to pull the Pod'],
    ['3+ yrs', 'Automated or self-managed nodes? → ask requirements first (OS access, DaemonSets, GPUs, on-call, budget); automation removes work <b>and</b> control', 'naming a “best” provider without context'],
  ], { fs: 15.5, kw: 70, hm: ['#404040', O, R] })}
${two(icards([
    ['git', 'Clusters as code', 'Terraform reviewed in Git; staging upgrades first; deploys via CI/GitOps.', G],
    ['clock', 'Upgrade calendar', 'End-of-support dates, a runbook for “drain is stuck”, cost per namespace.', O],
  ], 2),
  sh(`$ kubectl config current-context
$ kubectl version
$ kubectl get nodes -o wide
$ kubectl get pdb -A
$ kubectl get deployments -A`, { title: 'reference — read-only, not run', sm: true }), 'r64')}
<p class="cap" style="margin:0">Internship task “check the customer’s cluster before the upgrade”: done when you can name any PDB with <b>0 allowed disruptions</b> (it blocks a drain) and any Deployment with only 1 copy.</p>` },

  { t: 'Summary', to: true, body: `
<ul>
<li>The provider runs the <b>control plane</b>; apps, permissions, data, probes and PDBs <b>stay yours</b></li>
<li>“Managed node group” does not mean nodes patch themselves — check <b>who presses the button</b></li>
<li>A node upgrade is <b>cordon → drain → replace</b>; an over-strict PDB blocks it, surge does not help</li>
<li>Versions <b>expire</b>: being late costs extra or gets you auto-upgraded</li>
<li>The bill has many lines; deleting the cluster may not remove them all</li>
<li>One VPS is still enough for many small projects</li>
</ul>
${box('Next', '<b>10.2 — The real cost of Kubernetes</b>: the full bill, including the people who operate it.', 'lam')}` },
]);
