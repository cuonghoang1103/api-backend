/**
 * k8s-12-3 — Kubernetes · Chapter 12 · Lesson 12.3 "Service mesh" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s12-extension-extending-kubernetes-crds-oper.mjs › k8s-12-3-service-mesh.
 * Chạy THẬT nhưng in TIẾNG VIỆT: 03 (máy chủ node:tls bắt buộc chứng chỉ client), 04 (proxy Node đọc istio-canary.yaml),
 * 05/06 (phép tính) ⇒ chép đúng số liệu, dịch nhãn sang EN, ghi "Vietnamese output translated". 02 là MÔ PHỎNG Istio
 * (CHO QUA = allowed, TỪ CHỐI = rejected) ⇒ vẽ lại thành bảng. 01 (đọc YAML) chép nguyên phần đầu ra (đã là EN).
 * Lệnh trên cụm kind (mục 9) bài ghi "Not run" ⇒ terminal nhãn "reference"; chú thích lệnh không dấu của bài giữ nguyên ý,
 * dịch sang EN. Đoạn Express chuyển header traceparent bài ghi "not run" ⇒ nhãn "reference".
 */
import { lamDeck, yml, sql, sh, two, box, c, ic, icards, cmp, layers, flow } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-12-3', code: 'K8S 12.3', title: 'Service mesh', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', Y = '#777777';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const svgOpen = (W, H, defs = '') => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="flex:none;max-width:100%" font-family="Arial"><defs>${defs}</defs>`;
const ar = (d, id, m = N, dash = false, w = 2.6) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}"${dash ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#${id})"/>`;
const hop = (x, y, w, h, t, lines, m, o = {}) => {
  const { fs = 18, ls = 15, dash = false, fill = `${m}12` } = o;
  const n = lines.length, top = y + h / 2 - ((n * (ls + 4)) + fs) / 2 + fs - 2;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="8 5"' : ''}/>`;
  s += `<text x="${x + w / 2}" y="${top}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${t}</text>`;
  lines.forEach((l, k) => { s += `<text x="${x + w / 2}" y="${top + (k + 1) * (ls + 4) + 2}" text-anchor="middle" font-size="${ls}" fill="#444">${l}</text>`; });
  return s;
};
const nho = (html, px = 13) => html.replace(/<pre class="vs( sm)?"/, (m0) => `${m0} style="font-size:${px}px;line-height:1.4"`);
const ok = '<span class="xanh">allowed</span>', f403 = '<span class="do">403 — no ALLOW rule matches</span>', noTls = '<span class="do">rejected: not mTLS</span>';

/* Pod = ứng dụng + proxy (sidecar). */
const podP = (x, y, t, m = B, w = 170) => `<rect x="${x}" y="${y}" width="${w}" height="64" rx="10" fill="#fff" stroke="${m}" stroke-width="2.2"/>` +
  `<rect x="${x + 8}" y="${y + 8}" width="${w - 70}" height="48" rx="7" fill="${m}14" stroke="${m}" stroke-width="1.5"/><text x="${x + 8 + (w - 70) / 2}" y="${y + 38}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>` +
  `<rect x="${x + w - 56}" y="${y + 8}" width="48" height="48" rx="7" fill="${P}18" stroke="${P}" stroke-width="1.5"/><text x="${x + w - 32}" y="${y + 36}" text-anchor="middle" font-size="12" font-weight="800" fill="${P}">proxy</text>`;

/* Toàn cảnh: north-south vào qua Gateway, east-west giữa các dịch vụ qua proxy; control plane phát cert + cấu hình. */
const meshDia = () => {
  const W = 1110, H = 244;
  let s = svgOpen(W, H, MK('m1') + MK('m2', P) + MK('m3', B));
  s += hop(0, 150, 120, 70, 'users', ['outside'], O, { fs: 17, ls: 14 });
  s += hop(160, 150, 150, 70, 'Gateway', ['Ingress / HTTPRoute'], O, { fs: 17, ls: 13 });
  s += ar('M122,185 H156', 'm1') + `<text x="140" y="240" text-anchor="middle" font-size="0">.</text>`;
  s += `<text x="160" y="140" font-size="14" font-weight="800" fill="${O}">north-south (ch. 3)</text>`;
  s += podP(350, 153, 'web') + podP(560, 153, 'api') + podP(770, 153, 'worker');
  s += hop(980, 150, 130, 70, 'PostgreSQL', ['db'], G, { fs: 16, ls: 13 });
  s += ar('M312,185 H346', 'm1') + ar('M522,185 H556', 'm1') + ar('M732,185 H766', 'm1') + ar('M942,185 H976', 'm1');
  s += `<text x="646" y="240" text-anchor="middle" font-size="14" font-weight="800" fill="${P}">east-west: proxy ⇄ proxy — the mesh</text>`;
  s += hop(300, 6, 420, 76, 'control plane — istiod / Linkerd', ['internal CA: short-lived certs · pushes your rules'], P, { fs: 17, ls: 14 });
  s += `<rect x="0" y="12" width="250" height="64" rx="11" fill="#fff7ef" stroke="${O}" stroke-width="2"/><text x="125" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">you write YAML</text><text x="125" y="60" text-anchor="middle" font-size="13" fill="#555">reviewed in Git → API server</text>`;
  s += ar('M252,44 H296', 'm3', B);
  for (const x of [488, 698, 908]) s += ar(`M${510 + (x - 698) * 0.4},84 L${x},150`, 'm2', P, true, 2);
  s += `<text x="1000" y="60" text-anchor="middle" font-size="14" fill="#555">your code still calls</text><text x="1000" y="80" text-anchor="middle" font-family="Menlo,monospace" font-size="13" fill="#333">http://labflow-api:3000</text>`;
  return s + '</svg>';
};

/* Sidecar vs ambient trên một node. */
const modeDia = () => {
  const W = 1110, H = 210;
  let s = svgOpen(W, H, MK('a1', P));
  s += `<rect x="0" y="2" width="530" height="206" rx="14" fill="#faf6fd" stroke="${P}" stroke-width="2" stroke-dasharray="8 5"/><text x="16" y="26" font-size="17" font-weight="800" fill="${P}">sidecar — one proxy in EVERY Pod</text>`;
  s += podP(16, 44, 'web') + podP(196, 44, 'api') + podP(16, 124, 'worker') + podP(196, 124, 'cron');
  s += `<text x="376" y="80" font-size="14" fill="#444">Pod 1/1 ⇒ 2/2</text><text x="376" y="100" font-size="14" fill="#444">rollout needed to</text><text x="376" y="118" font-size="14" fill="#444">enable or upgrade</text><text x="376" y="150" font-size="14" font-weight="700" fill="${P}">L4 + L7 always</text>`;
  const app = (x, y, t) => `<rect x="${x}" y="${y}" width="104" height="48" rx="8" fill="${B}14" stroke="${B}" stroke-width="1.8"/><text x="${x + 52}" y="${y + 30}" text-anchor="middle" font-size="16" font-weight="800" fill="${B}">${t}</text>`;
  s += `<rect x="560" y="2" width="550" height="206" rx="14" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="8 5"/><text x="576" y="26" font-size="17" font-weight="800" fill="${B}">ambient (Istio) — Pods untouched</text>`;
  s += app(576, 42, 'web') + app(690, 42, 'api') + app(804, 42, 'worker') + app(918, 42, 'cron');
  s += `<rect x="576" y="114" width="300" height="80" rx="10" fill="${P}14" stroke="${P}" stroke-width="2.2"/><text x="726" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="${P}">ztunnel (one per node)</text><text x="726" y="164" text-anchor="middle" font-size="13" fill="#444">L4: mTLS, identity authz, metrics</text><text x="726" y="182" text-anchor="middle" font-size="13" fill="#444">HBONE tunnel (HTTP CONNECT)</text>`;
  s += `<rect x="892" y="114" width="204" height="80" rx="10" fill="${O}14" stroke="${O}" stroke-width="2.2" stroke-dasharray="6 4"/><text x="994" y="142" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">waypoint</text><text x="994" y="164" text-anchor="middle" font-size="13" fill="#444">L7, only where needed:</text><text x="994" y="182" text-anchor="middle" font-size="13" fill="#444">splits, retries, HTTP rules</text>`;
  for (const x of [628, 742, 856]) s += ar(`M${x},92 L${x < 800 ? x + 40 : 800},112`, 'a1', P, false, 1.8);
  return s + '</svg>';
};

/* Job: ứng dụng xong nhưng sidecar chạy mãi. */
const jobDia = () => {
  const W = 540, H = 150;
  let s = svgOpen(W, H);
  const tl = (y, t, segs) => {
    let r = `<text x="0" y="${y + 20}" font-size="15" font-weight="800" fill="#444">${t}</text>`;
    for (const [a, b, m, lab] of segs) r += `<rect x="${a}" y="${y + 4}" width="${b - a}" height="24" rx="5" fill="${m}22" stroke="${m}" stroke-width="1.8"/><text x="${(a + b) / 2}" y="${y + 21}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${m}">${lab}</text>`;
    return r;
  };
  s += `<text x="0" y="14" font-size="14" font-weight="800" fill="${R}">without native sidecars (a CronJob Pod)</text>`;
  s += tl(22, 'app', [[110, 300, B, 'runs · done ✓']]) + tl(54, 'proxy', [[150, 530, P, 'keeps running forever ⇒ Job never completes']]);
  s += `<text x="0" y="110" font-size="14" font-weight="800" fill="${G}">native sidecar (restartPolicy: Always init container)</text>`;
  s += tl(116, 'proxy', [[110, 340, P, 'starts FIRST, stops after the app']]);
  return s + '</svg>';
};

/* TLS thường vs mTLS + danh tính SPIFFE. */
const tlsDia = () => {
  const W = 1110, H = 170;
  let s = svgOpen(W, H, MK('t1', G) + MK('t2', B));
  const peer = (x, y, t, cert, m) => `<rect x="${x}" y="${y}" width="140" height="52" rx="10" fill="#fff" stroke="${m}" stroke-width="2"/><text x="${x + 70}" y="${y + 22}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text><text x="${x + 70}" y="${y + 42}" text-anchor="middle" font-size="13" fill="${cert ? G : R}">${cert ? 'certificate' : 'anonymous'}</text>`;
  s += `<text x="0" y="16" font-size="16" font-weight="800" fill="#444">plain TLS (HTTPS)</text>` + peer(0, 24, 'client', false, '#666666') + peer(370, 24, 'server', true, B) + ar('M142,50 H366', 't2', B) + `<text x="254" y="42" text-anchor="middle" font-size="13" fill="#555">proves the server only</text>`;
  s += `<text x="0" y="106" font-size="16" font-weight="800" fill="${G}">mTLS (mutual)</text>` + peer(0, 114, 'web', true, G) + peer(370, 114, 'api', true, G) + ar('M142,132 H366', 't1', G) + ar('M366,152 H146', 't1', G) + `<text x="254" y="124" text-anchor="middle" font-size="13" fill="#555">both ends prove who they are</text>`;
  const sx = 540;
  s += `<rect x="${sx}" y="8" width="570" height="158" rx="12" fill="#f1f9f4" stroke="${G}" stroke-width="2"/><text x="${sx + 16}" y="34" font-size="16" font-weight="800" fill="${G}">identity inside the certificate (Istio, SPIFFE-style)</text>`;
  const seg = [['spiffe://', '#666'], ['cluster.local', B], ['/ns/', '#666'], ['labflow-mesh', O], ['/sa/', '#666'], ['web', G]];
  let x = sx + 16;
  for (const [t, m] of seg) { s += `<text x="${x}" y="72" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${m}">${t}</text>`; x += t.length * 9.7; }
  s += `<text x="${sx + 16}" y="104" font-size="14" fill="#444"><tspan font-weight="700" fill="${O}">namespace</tspan> and <tspan font-weight="700" fill="${G}">ServiceAccount</tspan> sit right in the certificate.</text>`;
  s += `<text x="${sx + 16}" y="128" font-size="14" fill="#444">The control plane is the internal CA: issues, renews, distributes the root.</text>`;
  s += `<text x="${sx + 16}" y="152" font-size="14" fill="#444">Linkerd: certificates expire after <tspan font-weight="700">24 hours</tspan>, rotated automatically.</text>`;
  return s + '</svg>';
};

/* Ba cửa của một lời gọi: bắt tay (CA) → danh tính → luật ứng dụng. */
const gateDia = () => {
  const W = 1110, H = 112;
  let s = svgOpen(W, H, MK('g1'));
  const g = [['handshake', 'cert signed by the cluster CA?', 'no cert / stranger CA ⇒ cut, never reaches HTTP', R],
    ['identity', 'read from the certificate (SAN URI)', 'not from what the client claims', B],
    ['app rule', 'may THIS identity do THIS method?', 'web DELETE, cron GET ⇒ 403', O]];
  g.forEach(([t, a, b, m], i) => {
    const x = i * 378;
    s += `<rect x="${x}" y="6" width="350" height="100" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.2"/>` +
      `<text x="${x + 16}" y="34" font-size="18" font-weight="800" fill="${m}">${i + 1} · ${t}</text><text x="${x + 16}" y="62" font-size="15" fill="#333">${a}</text><text x="${x + 16}" y="88" font-size="14" fill="#666">${b}</text>`;
    if (i < 2) s += ar(`M${x + 352},56 H${x + 374}`, 'g1');
  });
  return s + '</svg>';
};

/* Ngân sách thời gian: 3 lượt × perTryTimeout so với timeout tổng 5 s. */
const budgetDia = () => {
  const W = 540, H = 150, x0 = 90, sc = (t) => x0 + t * 70;
  let s = svgOpen(W, H);
  const bar = (y, per, lab, okk) => {
    let r = `<text x="0" y="${y + 20}" font-size="15" font-weight="800" fill="${okk ? G : R}">${lab}</text>`;
    for (let k = 0; k < 3; k++) {
      const a = sc(k * per), b = Math.min(sc((k + 1) * per), sc(5)), cut = sc((k + 1) * per) > sc(5);
      if (a >= sc(5)) break;
      r += `<rect x="${a + 1}" y="${y}" width="${b - a - 2}" height="28" rx="5" fill="${cut ? R : B}22" stroke="${cut ? R : B}" stroke-width="1.8"/><text x="${(a + b) / 2}" y="${y + 19}" text-anchor="middle" font-size="13" font-weight="700" fill="${cut ? R : B}">${cut ? 'CUT' : `try ${k + 1}`}</text>`;
    }
    return r;
  };
  s += bar(10, 1, '3 × 1 s', true) + bar(56, 2, '3 × 2 s', false);
  s += `<line x1="${sc(5)}" y1="2" x2="${sc(5)}" y2="96" stroke="${R}" stroke-width="3"/><text x="${sc(5) + 6}" y="16" font-size="13" font-weight="800" fill="${R}">timeout 5s</text>`;
  for (const t of [0, 1, 2, 3, 4, 5]) s += `<text x="${sc(t)}" y="114" text-anchor="middle" font-size="12" fill="#666">${t}s</text>`;
  s += `<text x="0" y="142" font-size="14" fill="#444">Rule: (1 + attempts) × perTryTimeout ≤ timeout</text>`;
  return s + '</svg>';
};

/* Cột: lỗi khách thấy và số phòng bị ghi (output 04). */
const barsDia = () => {
  const W = 540, H = 230;
  let s = svgOpen(W, H);
  const col = (x, v, max, h0, lab, m, top) => {
    const h = Math.round(h0 * v / max);
    return `<rect x="${x}" y="${170 - h}" width="64" height="${h}" rx="4" fill="${m}"/><text x="${x + 32}" y="${164 - h}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${top}</text>` +
      `<text x="${x + 32}" y="190" text-anchor="middle" font-size="13" fill="#444">${lab}</text>`;
  };
  s += `<text x="0" y="16" font-size="15" font-weight="800" fill="#444">GET: errors the customer sees (of 400)</text>`;
  s += col(20, 22, 22, 120, 'no retries', R, '22') + col(110, 6, 22, 120, '2 retries', O, '6');
  s += `<text x="290" y="16" font-size="15" font-weight="800" fill="#444">POST /dat-phong: rooms written</text>`;
  s += col(300, 400, 426, 130, 'no retries', B, '400') + col(390, 426, 426, 130, '2 retries', R, '426');
  s += `<line x1="0" y1="170" x2="540" y2="170" stroke="#999" stroke-width="1.5"/>`;
  s += `<text x="0" y="218" font-size="14" fill="#444">Tries sent to v2 (GET): 45 → 73 — retries add load where it is weak.</text>`;
  return s + '</svg>';
};

/* Thử lại nhiều tầng nhân lên: 1 → 3 → 9 → 27. */
const fanDia = () => {
  const W = 1110, H = 170;
  let s = svgOpen(W, H, MK('f1'));
  const L = [['customer', 1, O], ['web → api', 3, B], ['api → worker', 9, P], ['worker → db', 27, R]];
  L.forEach(([t, n, m], i) => {
    const x = i * 285;
    s += `<rect x="${x}" y="8" width="250" height="44" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.2"/><text x="${x + 125}" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text>`;
    const per = Math.min(n, 27), cols = 9, sz = 20, gap = 6;
    for (let k = 0; k < per; k++) {
      const cx = x + 125 - ((Math.min(per, cols) * (sz + gap)) - gap) / 2 + (k % cols) * (sz + gap), cy = 64 + Math.floor(k / cols) * (sz + gap);
      s += `<rect x="${cx}" y="${cy}" width="${sz}" height="${sz}" rx="4" fill="${m}" opacity=".85"/>`;
    }
    s += `<text x="${x + 125}" y="162" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${n} call${n > 1 ? 's' : ''}</text>`;
    if (i < 3) s += ar(`M${x + 254},30 H${x + 281}`, 'f1');
  });
  return s + '</svg>';
};

/* Chia 90/10: tỉ lệ không phụ thuộc số Pod. */
const splitDia = () => {
  const W = 540, H = 250;
  let s = svgOpen(W, H, MK('s1', B) + MK('s2', O));
  s += podP(0, 92, 'web', B, 170);
  s += `<text x="85" y="80" text-anchor="middle" font-size="13" fill="#555">web’s proxy decides</text>`;
  s += `<rect x="300" y="6" width="240" height="132" rx="12" fill="${B}0d" stroke="${B}" stroke-width="2"/><text x="316" y="30" font-size="16" font-weight="800" fill="${B}">subset v1 — 3 Pods</text>`;
  for (let k = 0; k < 3; k++) s += `<rect x="${316 + k * 72}" y="44" width="64" height="40" rx="7" fill="#fff" stroke="${B}" stroke-width="1.6"/><text x="${348 + k * 72}" y="69" text-anchor="middle" font-size="13" font-weight="700" fill="${B}">api v1</text>`;
  s += `<text x="420" y="118" text-anchor="middle" font-size="22" font-weight="800" fill="${B}">90%</text>`;
  s += `<rect x="300" y="152" width="240" height="94" rx="12" fill="${O}10" stroke="${O}" stroke-width="2"/><text x="316" y="176" font-size="16" font-weight="800" fill="${N}">subset v2 — 1 Pod</text>`;
  s += `<rect x="316" y="190" width="64" height="40" rx="7" fill="#fff" stroke="${O}" stroke-width="1.6"/><text x="348" y="215" text-anchor="middle" font-size="13" font-weight="700" fill="${N}">api v2</text><text x="460" y="220" text-anchor="middle" font-size="22" font-weight="800" fill="${N}">10%</text>`;
  s += ar('M172,112 C240,112 240,70 296,70', 's1', B, false, 4) + ar('M172,138 C240,138 240,200 296,200', 's2', O, false, 2);
  return s + '</svg>';
};

/* Trace đứt vs nối bằng traceparent. */
const traceDia = () => {
  const W = 540, H = 186;
  let s = svgOpen(W, H, MK('r1', B) + MK('r2', G));
  const n = (x, y, t, m) => `<rect x="${x}" y="${y}" width="110" height="38" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/><text x="${x + 55}" y="${y + 25}" text-anchor="middle" font-size="15" font-weight="800" fill="${m}">${t}</text>`;
  s += `<text x="0" y="16" font-size="14" font-weight="800" fill="${R}">headers NOT forwarded: two unrelated fragments</text>`;
  s += n(0, 26, 'web', B) + n(200, 26, 'api', B) + n(420, 26, 'worker', B);
  s += ar('M112,45 H196', 'r1', B) + `<text x="154" y="80" text-anchor="middle" font-size="13" fill="${R}">trace A</text>`;
  s += ar('M312,45 H416', 'r1', B, true) + `<text x="364" y="80" text-anchor="middle" font-size="13" fill="${R}">trace B ?</text>`;
  s += `<text x="0" y="110" font-size="14" font-weight="800" fill="${G}">traceparent copied in code: one trace end to end</text>`;
  s += n(0, 120, 'web', G) + n(200, 120, 'api', G) + n(420, 120, 'worker', G);
  s += ar('M112,139 H196', 'r2', G) + ar('M312,139 H416', 'r2', G);
  s += `<rect x="0" y="166" width="530" height="6" rx="3" fill="${G}"/><text x="265" y="186" text-anchor="middle" font-size="0">.</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Extending Kubernetes', bai: '12.3' }, [
  { cover: true, t: 'Service mesh', sub: 'A private “driver” beside every service: it encrypts,<br>retries, splits traffic and measures — and you operate one more system.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Say what a service mesh <b>does — and does not</b> do</li>
<li>Tell the <b>sidecar</b> model from Istio’s <b>ambient</b> (sidecar-less) model</li>
<li>Read Istio / Linkerd config for <b>mTLS</b>, identity-based <b>authorization</b>, <b>retries</b></li>
<li>Write a <b>90/10 canary</b> three ways — and see why retries can hurt</li>
<li>Decide when <b>one VPS with nginx</b> is still enough</li>
</ul>
${box('Picture it', 'In a restaurant chain each kitchen calls other kitchens for ingredients. Instead of every cook checking IDs, logging calls and calling back in their own way, you hire a <b>personal courier beside every kitchen</b>: it checks IDs, calls again when the line blips, sends orders to the new kitchen at the ratio you set and logs every call. The cook (your Node code) changes not one line.', 'lam')}` },

  { t: 'What a mesh is: data plane + control plane', body: `
${meshDia()}
${two(box('The problem', 'Without a mesh each Node service writes its own two-way TLS, retries, timeouts, counters — three times; add Spring Boot: four, in another language.', 'do2'),
    icards([
      ['net', 'Data plane', 'Proxies on each call’s path move the bytes (Istio: Envoy; Linkerd: its own).', P],
      ['gear', 'Control plane', 'istiod / Linkerd’s: issues certs, turns YAML into proxy rules.', B],
    ], 1), 'r46')}
<p class="cap" style="margin:0">CNCF-graduated: Linkerd 28 July 2021, Istio 12 July 2023.</p>` },

  { t: 'Sidecar or ambient: where the proxy lives', body: `
${modeDia()}
${two(cmp(['Program 06 · a count', 'proxies'], [
    ['sidecar: one per Pod', '<b>60</b> proxies'],
    ['ambient: one ztunnel per node', '3 ztunnels'],
    ['  + one waypoint per namespace needing L7', '1 waypoint'],
    ['ambient total (minimum)', '<b>4</b> vs 60'],
  ], { fs: 15.5, kw: 320, hm: ['#404040', P] }) + `<p class="cap" style="margin:0">Assumed: 3 nodes × 20 app Pods, 1 namespace needing L7. ${TR}. A count — not RAM or latency.</p>`,
    box('How to switch it on', 'Istio sidecar: label <code>istio-injection=enabled</code> · Linkerd: annotation <code>linkerd.io/inject: enabled</code> · ambient: label <code>istio.io/dataplane-mode=ambient</code>, no restart.', 'lam') +
    box('Linkerd', 'Sidecars only — no ambient mode per its current docs. In Istio ambient, L7 routes are a Gateway API <b>HTTPRoute</b> + waypoint.', ''), 'r46')}` },

  { t: 'Two traps: injection and start order', body: two(
    box('Trap — “labelled, so every Pod is protected”', 'Pods already running are <b>not</b> injected: their calls go direct, without mTLS. Roll them out again, then check READY shows <b>2/2</b> (app + proxy).', 'do2') +
    sh(`$ kubectl rollout restart deployment -n labflow-mesh
$ kubectl get pods -n labflow-mesh       # READY 2/2`, { title: 'reference — after labelling', sm: true }) +
    box('Without native sidecars', 'Istio: <code>holdApplicationUntilProxyStarts</code> (proxy.istio.io/config) · Linkerd: <code>config.linkerd.io/proxy-await: enabled</code>. For Jobs: shut the proxy down, or do not inject (<code>linkerd.io/inject: disabled</code>, <code>sidecar.istio.io/inject: "false"</code>).', 'lam'),
    jobDia() + box('Trap — proxy and app out of step', '(a) The app starts before the proxy is ready ⇒ its first calls (to api, PostgreSQL) fail and <b>worker</b> crash-loops. (b) A Job’s app finishes but the proxy runs forever ⇒ Pod stuck Running/NotReady, <b>cron</b> never completes.', 'do2') +
    box('Fix: native sidecars', 'Stable since Kubernetes <b>1.33</b>; on by default in Linkerd since 2.20; Istio: <code>ENABLE_NATIVE_SIDECARS</code> — check your version.', 'xanh')) },

  { t: 'Automatic mTLS: every workload has an identity', body: `
${tlsDia()}
${gateDia()}
${two(box('The hard part is operations', 'Not the algorithm: issuing a cert to every new Pod, renewing before expiry, distributing the root CA. A mesh automates exactly that, tying each cert to the Pod’s <b>ServiceAccount</b>.', 'lam'),
    box('Trap — “mTLS is on, so we are authorized”', 'mTLS proves <b>who</b>, not <b>what they may do</b>. A hijacked Pod still holds a valid certificate ⇒ add “deny by default, open exactly the identities needed” rules (like NetworkPolicy, 8.2).', 'do2'))}` },

  { t: 'Program 03: a real mTLS server in Node', body: `
${sh(`Real TLS server on 127.0.0.1:19900, client certificate required (requestCert + rejectUnauthorized)
Identity in the web certificate: URI:spiffe://cluster.local/ns/labflow-mesh/sa/web, DNS:localhost
web, GET                             -> 200 identity=spiffe://cluster.local/ns/labflow-mesh/sa/web GET
web, DELETE                          -> 403 identity=spiffe://cluster.local/ns/labflow-mesh/sa/web DELETE
cron (right CA, other identity), GET -> 403 identity=spiffe://cluster.local/ns/labflow-mesh/sa/cron GET
  [server] handshake failed: ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE
no client certificate                -> ERROR ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED
  [server] handshake failed: ECONNRESET
certificate from a stranger CA       -> (no response)`, { title: 'node chay/k8s-12-3-service-mesh/03 — real run (openssl CA + node:tls), ' + TR, sm: true, hl: [3, 4, 5] })}
${two(nho(sql(`const server = tls.createServer({ key: rd('server.key'), cert: rd('server.crt'),
    ca: rd('ca-cum.crt'), requestCert: true, rejectUnauthorized: true }, (s) => {
  const san = s.getPeerCertificate().subjectaltname ?? '';
  const id = (san.match(/URI:([^,]+)/) ?? [])[1];
  s.once('data', (d) => {
    const method = d.toString().split(' ')[0];
    const ok = (CHO[id] ?? []).includes(method);
    s.end(\`\${ok ? 200 : 403} danh-tinh=\${id} \${method}\`);
  });
});`, { sm: true, lang: 'javascript', hl: [2, 4] }), 12.5),
    box('Read it line by line', '<b>web GET</b>: through; identity comes from the cert. <b>web DELETE</b>: handshake OK, app rule says 403. <b>cron</b>: valid cert, other identity ⇒ 403. <b>No cert / stranger CA</b>: cut at the handshake. This is plain Node TLS — a mesh does the same chain in the proxy, with automatic certs.', 'lam'), 'r64')}` },

  { t: 'Istio: PeerAuthentication + AuthorizationPolicy', body: `
${two(yml(`apiVersion: security.istio.io/v1
kind: PeerAuthentication
metadata:
  name: default
  namespace: labflow-mesh
spec:
  mtls:
    mode: STRICT`, { sm: true, hl: [8] }) + `<p class="cap" style="margin:0"><b>PERMISSIVE</b> accepts plaintext and mTLS; <b>STRICT</b> only mTLS; unset ≈ PERMISSIVE.</p>`,
    nho(yml(`spec:            # AuthorizationPolicy api-chi-cho-web
  selector:
    matchLabels:
      app: labflow-api
  action: ALLOW
  rules:
    - from:
        - source:
            principals: ["cluster.local/ns/labflow-mesh/sa/web"]
      to:
        - operation:
            methods: ["GET", "POST"]`, { sm: true, hl: [9, 12] }), 13), 'r46')}
${cmp(['Program 02 · caller', 'PERMISSIVE, no policy', 'STRICT, no policy', 'STRICT + AuthorizationPolicy'], [
    ['web (meshed, sa web) GET', ok, ok, ok],
    ['web (meshed, sa web) DELETE', ok, ok, f403],
    ['cron (meshed, sa cron) GET', ok, ok, f403],
    ['Pod outside the mesh, plain curl GET', ok, noTls, noTls],
  ], { fs: 15, kw: 280, hm: ['#404040', Y, B, G] })}
<p class="cap" style="margin:0">Simulation of istio.io rules — ${TR}. Rollout: <b>PERMISSIVE first</b>, confirm every caller has a proxy, then STRICT. Linkerd: mTLS on by default between meshed Pods; refusing plaintext needs an authorization policy.</p>` },

  { t: 'Retries and timeouts — on even if you wrote none', body: two(
    cmp(['VirtualService field', 'Meaning'], [
      ['attempts', 'retries — total tries = 1 + attempts'],
      ['perTryTimeout', 'deadline for each try'],
      ['retryOn', 'conditions that trigger a retry'],
      ['timeout', 'deadline of the whole request'],
    ], { fs: 16, kw: 160, hm: ['#404040', B] }) +
    box('Istio retries by default', 'HTTP is retried <b>twice</b> before the error is returned; default retryOn <code>connect-failure, refused-stream, unavailable, cancelled</code>. Off: <code>retries: {attempts: 0}</code>. Check your version.', 'do2'),
    budgetDia() + box('The total timeout cuts first', '<code>timeout: 5s</code>: 3 × 1 s fits. With <code>perTryTimeout: 2s</code>, 3 × 2 = 6 s &gt; 5 ⇒ cut <b>during try 3</b>: a timeout although retries were “allowed”.', 'lam') +
    box('Linkerd', 'Annotations <code>retry.linkerd.io/http</code>, <code>timeout.linkerd.io/request</code> on an HTTPRoute or Service; retry only idempotent operations.', ''), 'r46') },

  { t: 'Program 04: fewer errors, duplicate writes', body: two(
    cmp(['Real Node proxy, 400 requests each', 'attempts', 'errors seen', 'v1 / v2 tries', 'rooms written'], [
      ['GET, no retries', '0', '22', '355 / 45', '—'],
      ['GET, retries per YAML', '2', '<b>6</b>', '358 / 73', '—'],
      ['POST /dat-phong, no retries', '0', '12', '364 / 36', '400'],
      ['POST /dat-phong, retries', '2', '1', '364 / 62', '<span class="do">426</span>'],
    ], { fs: 15.5, kw: 230, hm: ['#404040', B, R, O, P] }) + `<p class="cap" style="margin:0">One run on the authoring machine (seed 11) — ${TR}. Weights 90/10 and attempts=2 read from istio-canary.yaml; v2 answers 503 ~40% of the time.</p>` +
    box('Why still 6 errors?', 'Like Envoy, the proxy picks the subset <b>once</b> per request and retries stay there: a request on v2 retries into v2. 0.4 × 0.4 × 0.4 ≈ 6% of v2 requests fail all three.', 'lam'),
    barsDia() + box('426 rooms for 400 bookings', 'The backend wrote, <i>then</i> returned 503 (like losing the connection after writing to PostgreSQL); the proxy called again ⇒ 26 rooms booked twice or three times.', 'do2'), 'r64') },

  { t: 'Retries multiply across layers', body: `
${fanDia()}
${two(cmp(['Program 05 · 2 retries per layer, last layer down', 'calls to last layer'], [
    ['1 step', '3'], ['2 steps', '9'], ['3 steps', '<b>27</b>'], ['4 steps', '81'],
  ], { fs: 16, kw: 260, hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Arithmetic, not a measurement — ${TR}. 4 retries per layer ⇒ 125 at step 3.</p>`,
    box('Trap — “the mesh does retries for me”', 'Retrying a non-idempotent POST writes duplicates; layered retries hammer exactly the component that is failing, when it needs peace. Retry only GET/idempotent calls, at <b>exactly one layer</b> (usually the outermost), keep a total timeout below the caller’s, and use <b>idempotency keys</b> for writes.', 'do2'), 'r46')}` },

  { t: 'The 90/10 canary with Istio', body: two(
    nho(yml(`spec:
  hosts:
    - labflow-api
  http:
    - timeout: 5s
      retries:
        attempts: 2
        perTryTimeout: 1s
        retryOn: 5xx,connect-failure
      route:
        - destination:
            host: labflow-api
            subset: v1
          weight: 90
        - destination:
            host: labflow-api
            subset: v2
          weight: 10`, { sm: true, hl: [14, 18] }), 12.5) + `<p class="cap" style="margin:0">istio-canary.yaml — VirtualService <b>labflow-api</b> (spec). A <b>DestinationRule</b> defines subsets v1 / v2 by label <code>version</code>.</p>`,
    splitDia() + box('Weight is a ratio', 'Share = weight ÷ total; weight 0 gets nothing. It does <b>not</b> depend on Pod count: v2 with 1 Pod still gets 10%. Lesson 3.4 split traffic coming <b>in</b>; here web’s own proxy splits calls <b>between</b> services — web never knows.', 'lam'), 'r46') },

  { t: 'Same split: Linkerd and Gateway API (GAMMA)', body: `
${two(nho(yml(`apiVersion: policy.linkerd.io/v1beta2
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  annotations:
    retry.linkerd.io/http: 5xx
    timeout.linkerd.io/request: 5s
spec:
  parentRefs:
    - { name: labflow-api, kind: Service, group: core, port: 3000 }
  rules:
    - backendRefs:
        - { name: labflow-api-v1, port: 3000, weight: 90 }
        - { name: labflow-api-v2, port: 3000, weight: 10 }`, { sm: true, hl: [1, 10] }), 12.5) + `<p class="cap" style="margin:0">linkerd-canary.yaml — <code>group: core</code> = Linkerd’s spelling (lists folded to one line).</p>`,
    nho(yml(`apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-api-canary
  namespace: labflow-mesh
spec:
  parentRefs:
    - { name: labflow-api, kind: Service, group: "", port: 3000 }
  rules:
    - backendRefs:
        - { name: labflow-api-v1, port: 3000, weight: 90 }
        - { name: labflow-api-v2, port: 3000, weight: 10 }`, { sm: true, hl: [1, 8] }), 12.5) + `<p class="cap" style="margin:0">gamma-route.yaml — on a <b>Service</b>, no Gateway; <code>group: ""</code> = core.</p>`)}
${two(box('GAMMA gotcha', 'A request matching no route on that Service is <b>rejected</b> ⇒ the first rule should cover everything. Standard channel since v1.1.0; support differs per mesh.', 'do2'),
    box('Trap — two places split one path', 'VirtualService and Gateway both setting rules ⇒ you debug the wrong one. <b>One owner</b> per path: north-south via Gateway (3.4), east-west via the Service route.', 'do2'))}` },

  { t: 'Observability: measured for free, traces not', body: two(
    icards([
      ['chart', 'Per-pair numbers, no code change', 'Requests, error rate, latency — three of the four golden signals — for every caller → callee pair.', G],
      ['warn', 'Trap — traces are not automatic', 'A proxy sees “into api” and “out of api” but not that they are one customer request. Only your code knows.', R],
    ], 1) + box('A canary needs eyes', 'The mesh sends 10% but cannot judge v2. Compare v1 vs v2 (same web → api pair, by version) in Prometheus / Grafana — you or Argo Rollouts move 10 → 50 → 100% or roll back.', 'lam'),
    traceDia() + nho(sql(`// Express: forward the W3C trace header to the next service
app.get('/rooms', async (req, res) => {
  const headers = {};
  if (req.headers.traceparent) headers.traceparent = req.headers.traceparent;
  const r = await fetch('http://worker:4000/slots', { headers });
  res.json(await r.json());
});`, { sm: true, lang: 'javascript', hl: [4] }), 12.5) + `<p class="cap" style="margin:0">Reference, not run. Put it in the <b>shared HTTP client</b> of every service; verify with one test request.</p>`, 'r46') },

  { t: 'Where you are in the cluster — and “what if…”', body: `
${layers([
    { t: 'API server + etcd', s: 'store VirtualService, PeerAuthentication, HTTPRoute — the mesh’s CRDs (12.1)', i: 'db', mau: B },
    { t: 'Mesh control plane', s: 'an ordinary Pod watching the API server like a controller (12.2)', i: 'gear', mau: P },
    { t: 'Admission webhook', s: 'adds the proxy at Pod creation ⇒ Pods created before have none', i: 'door', mau: O },
    { t: 'kubelet + runtime', s: 'runs the proxy container; if it dies, the Pod’s ability to call goes with it', i: 'server', mau: N },
    { t: 'kube-proxy / CNI / DNS', s: 'still the network underneath — the mesh sits ON TOP, it does not replace it', i: 'net', mau: G },
  ])}
${icards([
    ['x', 'Control plane dies?', 'Proxies keep their config; new config and certs stop — 24 h certs expire.', R],
    ['warn', 'A proxy breaks?', 'The Pod cannot call; readiness catches it. Give the proxy limits too.', O],
    ['lock', 'STRICT, client forgotten?', 'Cut at the handshake: a connection error, not a 403.', B],
    ['shield', 'NetworkPolicy redundant?', 'No: it blocks packets even if the proxy is bypassed.', G],
  ], 4)}` },

  { t: 'Step by step on your kind cluster', body: `
${sh(`$ kubectl apply -f app.yaml                          # 1. namespace + app (chay/k8s-12-3-service-mesh)
$ kubectl label namespace labflow-mesh istio-injection=enabled
$ kubectl rollout restart deployment -n labflow-mesh labflow-api-v1 labflow-api-v2
$ kubectl get pods -n labflow-mesh                     # 2. sidecars injected
$ kubectl apply -f istio-mtls.yaml                     # 3. enforce mTLS + authorization
$ kubectl apply -f istio-canary.yaml                   # 4. 90/10 split
$ kubectl get virtualservice,destinationrule -n labflow-mesh
$ kubectl create namespace khach-la                    # 5. a Pod with no proxy
$ kubectl run curl --rm -it --image=busybox:1.36 -n khach-la -- wget -qO- -T 3 http://labflow-api.labflow-mesh:3000/`, { title: 'reference — kind cluster + Istio sidecars (install Istio from its official page first; not run in the lesson)', sm: true })}
${cmp(['After', 'You should see'], [
    ['step 2', 'READY <b>2/2</b> on every app Pod (app + proxy), STATUS Running; old Pods replaced'],
    ['steps 3–4', '<code>created</code> for each object; <code>get virtualservice</code> lists labflow-api'],
    ['step 5 (STRICT)', 'wget reports a <b>connection error or timeout</b>, no content — like the “no certificate / stranger CA” lines'],
    ['delete istio-mtls.yaml', 'the Pod in khach-la can read again'],
  ], { fs: 15.5, kw: 230, hm: ['#404040', G] })}
<p class="cap" style="margin:0">Image <code>labflow-api:1.0.0</code> is built by you and loaded with <code>kind load docker-image</code> (0.1) — or substitute an image you have.</p>` },

  { t: 'Incidents, attackers — and cuongthai.com', body: two(
    icards([
      ['fire', 'Datadog, 08/03/2023', 'A systemd update restarted systemd-networkd, which deleted Cilium’s routes ⇒ nodes lost connectivity across regions. A mesh cannot help from below.', R],
      ['key', 'CVE-2018-1002105', 'API server connection-upgrade flaw ⇒ privilege escalation. A mesh protects workload traffic, not the API server: patch, tight RBAC.', O],
      ['warn', 'Attacker inside', 'A hijacked web Pod carries web’s valid cert ⇒ still GET/POST into api. Narrow rules (method, path), Pod Security, NetworkPolicy.', P],
    ], 1),
    box('cuongthai.com, 18/08/2026', 'Wrong Dockerfile ⇒ API 502 for ~7 minutes. Could a mesh prevent it? <b>No</b> — the proxy forwards to broken Pods. Readiness probe + rolling update do; a 10% canary would only have limited the blast radius.', 'do2') +
    box('One VPS is still enough', 'Compose on one VPS: container traffic never leaves the machine, so internal encryption is not needed; retries live in Node or nginx; canary = swap + smoke test. A mesh pays off with <b>several teams, languages, a multi-node cluster</b> and a requirement to encrypt and authorize every internal call by identity.', 'lam'), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
    ['git', 'Config in Git, via GitOps', 'PeerAuthentication, VirtualService, HTTPRoute reviewed like code (7.2).', G],
    ['key', 'Platform team owns it', 'Upgrades on schedule; app teams write routes for their services.', B],
    ['shield', 'PERMISSIVE → STRICT', 'One namespace at a time; devs read-only on production.', O],
    ['list', 'Runbook entries', '“READY 1/2”, “503 from the proxy”, “STRICT cut an old client”.', N],
    ['map', 'Outsourcing projects', 'The mesh is usually there: read the injection annotation and a route in week one.', P],
    ['clock', 'Staging first', 'Every mesh upgrade; each release has a support lifetime.', R],
  ], 3)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'What does a mesh solve? → encryption, retries, splits, observability for service-to-service calls in a shared proxy layer. Not Ingress.'],
    ['1–2 yrs', 'TLS vs mTLS — enough for authorization? → mTLS authenticates both ends (cert tied to the ServiceAccount); “what may be done” needs an AuthorizationPolicy.'],
    ['1–2 yrs', 'Risks of mesh retries? → duplicate writes for non-idempotent calls; multiplying load. One layer, GET only, total timeout, idempotency keys.'],
    ['3+ yrs', 'Sidecar vs ambient? → proxy per Pod vs ztunnel per node + optional waypoint: fewer proxies, no restart — newer, verify maturity.'],
  ], { fs: 14.5, kw: 80, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>A <b>proxy beside each service</b>; the control plane issues certs, pushes config</li>
<li><b>Sidecar</b> = proxy per Pod; <b>ambient</b> = ztunnel per node + waypoint</li>
<li><b>mTLS proves identity</b>; authorization needs a policy</li>
<li>Retries reduce errors but <b>duplicate writes</b> and <b>multiply</b> across layers</li>
<li>90/10 via VirtualService, Linkerd or <b>GAMMA</b> HTTPRoute — someone watches</li>
<li>One VPS: nginx + Node code is enough; a mesh pays off with <b>many teams and languages</b></li>
</ul>
${box('Next', '<b>12.4 — Do you need a mesh?</b> The real price (operations, CPU/RAM, latency), NetworkPolicy + libraries as the cheaper step, and OpenShift / Rancher.', 'lam')}` },
]);
