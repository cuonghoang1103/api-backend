/**
 * k8s-12-1 — Kubernetes · Chapter 12 · Lesson 12.1 "Custom resources: CRDs" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/kubernetes/s12-extension-extending-kubernetes-crds-oper.mjs › k8s-12-1-crd.
 * Output THẬT chép nguyên: 01 (kubectl create configmap --dry-run=client + trích --help; dòng help dài được NGẮT 2 dòng cho vừa
 * khung, lời chú "(trích tuỳ chọn --validate)" dịch sang EN), 02 (đọc YAML — nhãn "đường REST" dịch "REST path"),
 * 06 (webhook node:http thật — "muốn"/"không biết phiên bản" dịch sang EN, có ghi chú).
 * Các chương trình 03, 04, 05, 07, 08, 09 là MÔ PHỎNG in TIẾNG VIỆT (NHẬN = accepted, TỪ CHỐI = rejected, luôn hiện = always shown…)
 * ⇒ slide vẽ lại thành bảng/hình tiếng Anh, đúng từng dòng, ghi "Simulation — Vietnamese output translated".
 * Lệnh trên cụm kind (mục 7) bài ghi "Not run" ⇒ terminal nhãn "reference", kết quả mong đợi lấy đúng câu "you should see".
 * Thông báo CEL trong YAML là chuỗi tiếng Việt của file thật ⇒ giữ nguyên trong code, dịch ở chú thích.
 */
import { lamDeck, yml, sh, two, box, c, ic, icards, cmp, flow, steps } from './_k8s-chung.mjs';

export const deck = { key: 'k8s-12-1', code: 'K8S 12.1', title: 'Custom resources: CRDs', sub: 'Kubernetes — from Docker Compose to production clusters' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Simulation — Vietnamese output translated';
const acc = '<span class="xanh">accepted</span>', rej = '<span class="do">rejected</span>';
const svgOpen = (W, H, defs = '') => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="flex:none;max-width:100%" font-family="Arial"><defs>${defs}</defs>`;
/* hộp có tiêu đề + các dòng chữ căn giữa */
const hop = (x, y, w, h, t, lines, m, o = {}) => {
  const { fs = 19, ls = 16, dash = false, fill = `${m}12` } = o;
  const n = lines.length, top = y + h / 2 - ((n * (ls + 4)) + fs) / 2 + fs - 2;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${m}" stroke-width="2.3"${dash ? ' stroke-dasharray="8 5"' : ''}/>`;
  s += `<text x="${x + w / 2}" y="${top}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${t}</text>`;
  lines.forEach((l, k) => { s += `<text x="${x + w / 2}" y="${top + (k + 1) * (ls + 4) + 2}" text-anchor="middle" font-size="${ls}" fill="#444">${l}</text>`; });
  return s;
};
const ar = (d, id, m = N, dash = false) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="2.6"${dash ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#${id})"/>`;

/* Mẫu đơn (CRD) → đơn đã điền (CR) → người xử lý (controller, KHÔNG đi kèm). */
const formDia = () => {
  const W = 1110, H = 200;
  let s = svgOpen(W, H, MK('f1') + MK('f2', R));
  s += hop(0, 20, 330, 160, 'CRD', ['the DESIGN of the form', 'which boxes, which mandatory,', 'which accept only numbers', 'cluster-scoped object'], B);
  s += ic('file', { x: 18, y: 32, s: 34, m: B });
  // đơn đã điền
  s += `<rect x="390" y="20" width="330" height="160" rx="12" fill="${O}10" stroke="${O}" stroke-width="2.3"/>`;
  s += `<text x="555" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">Custom resource (CR)</text>`;
  s += `<text x="555" y="70" text-anchor="middle" font-size="16" fill="#444">one FILLED-IN form</text>`;
  [['p201', 'toa A · 40 seats'], ['p202', 'toa B · 30 seats']].forEach(([n, d], k) => {
    const x = 410 + k * 152;
    s += `<rect x="${x}" y="88" width="140" height="74" rx="8" fill="#fff" stroke="${O}" stroke-width="1.8"/>` +
      `<text x="${x + 70}" y="116" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="${N}">${n}</text>` +
      `<text x="${x + 70}" y="140" text-anchor="middle" font-size="14" fill="#555">${d}</text>`;
  });
  s += hop(780, 20, 330, 160, 'Controller', ['the PERSON who reads forms', 'and acts on them', 'NOT shipped with a CRD', '(lesson 12.2)'], R, { dash: true, fill: '#fdf0ee' });
  s += ic('user', { x: 798, y: 32, s: 34, m: R });
  s += ar('M332,100 H386', 'f1') + `<text x="359" y="90" text-anchor="middle" font-size="13" fill="#666">shapes</text>`;
  s += ar('M776,100 H724', 'f2', R, true) + `<text x="750" y="90" text-anchor="middle" font-size="13" fill="${R}">reads?</text>`;
  return s + '</svg>';
};

/* Đường đi của kubectl apply: 5 trạm, 2 dòng mô tả mỗi trạm. */
const pathDia = () => {
  const W = 1110, H = 150, n = 5, gap = 30, bw = (W - gap * (n - 1)) / n;
  const it = [
    ['1 · you', ['kubectl apply', 'phong-p201.yaml'], O],
    ['2 · API server', ['who are you?', 'authn + RBAC'], B],
    ['3 · API server', ['read by schema: unknown', 'fields, fill defaults'], B],
    ['4 · API server', ['types, ranges, CEL,', 'admission control'], B],
    ['5 · etcd', ['store the form —', 'that is ALL'], G],
  ];
  let s = svgOpen(W, H, MK('p1'));
  it.forEach(([t, l, m], i) => {
    const x = i * (bw + gap);
    s += hop(x, 12, bw, 116, t, l, m, { fs: 18, ls: 15 });
    if (i < n - 1) s += ar(`M${x + bw + 2},70 H${x + bw + gap - 3}`, 'p1');
  });
  return s + '</svg>';
};

/* Ba loại dữ liệu của LabFlow → ba nơi. */
const tiers = () => {
  const W = 1110, H = 112;
  let s = svgOpen(W, H, MK('t1'));
  const row = [
    ['API port, log level, feature switches', 'ConfigMap', 'only your app reads it', B],
    ['Lab rooms declared by the infra team in Git', 'CRD candidate', 'few, rare changes, reviewed', O],
    ['Each room booking by a student', 'PostgreSQL', 'many writes, joins, transactions', G],
  ];
  row.forEach(([d, t, why, m], i) => {
    const x = i * 376;
    s += `<rect x="${x}" y="4" width="358" height="44" rx="9" fill="#fff" stroke="#bbb" stroke-width="1.5"/><text x="${x + 179}" y="32" text-anchor="middle" font-size="15.5" fill="#333">${d}</text>`;
    s += ar(`M${x + 179},50 V60`, 't1');
    s += `<rect x="${x}" y="64" width="358" height="46" rx="9" fill="${m}14" stroke="${m}" stroke-width="2.3"/>` +
      `<text x="${x + 14}" y="93" font-size="18" font-weight="800" fill="${m}">${t}</text><text x="${x + 344}" y="93" text-anchor="end" font-size="14" fill="#555">${why}</text>`;
  });
  return s + '</svg>';
};

/* metadata.name = plural.group ; đường REST tô màu từng đoạn. */
const nameDia = () => {
  const W = 1110, H = 104;
  let s = svgOpen(W, H);
  const seg = (x, y, t, m, w) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="7" fill="${m}16" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 24}" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${m}">${t}</text>`;
  s += `<text x="0" y="28" font-size="16" font-weight="700" fill="#444">metadata.name</text>`;
  s += seg(150, 4, 'phonglabs', O, 120) + `<text x="282" y="29" font-size="22" font-weight="800" fill="#666">.</text>` + seg(296, 4, 'labflow.example.com', B, 220);
  s += `<text x="540" y="28" font-size="15" fill="#555">= &lt;plural&gt;.&lt;group&gt; — must match exactly</text>`;
  s += `<text x="0" y="82" font-size="16" font-weight="700" fill="#444">REST path</text>`;
  const parts = [['/apis/', '#666', 70], ['labflow.example.com', B, 220], ['/', '#666', 22], ['v1alpha1', P, 100], ['/namespaces/&lt;ns&gt;/', '#666', 200], ['phonglabs', O, 120]];
  let x = 150;
  for (const [t, m, w] of parts) { s += m === '#666' ? `<text x="${x + w / 2}" y="83" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#555">${t}</text>` : seg(x, 58, t, m, w); x += w + 6; }
  s += `<text x="${x + 10}" y="82" font-size="15" fill="#555">group · version · plural</text>`;
  return s + '</svg>';
};

/* Cây schema: properties/items đi xuống, required đứng tại chỗ. */
const treeDia = () => {
  const W = 560, H = 330;
  let s = svgOpen(W, H, MK('n1', B) + MK('n2', P));
  const node = (x, y, w, t, ty, m) => `<rect x="${x}" y="${y}" width="${w}" height="48" rx="10" fill="#fff" stroke="${m}" stroke-width="2.3"/>` +
    `<text x="${x + 12}" y="${y + 30}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${m}">${t}</text>` +
    `<text x="${x + w - 10}" y="${y + 30}" text-anchor="end" font-size="14" fill="#666">${ty}</text>`;
  s += node(10, 6, 230, 'root', 'object', B);
  s += node(70, 96, 230, 'spec', 'object', B);
  s += `<rect x="318" y="98" width="238" height="44" rx="10" fill="${R}10" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/>` +
    `<text x="330" y="118" font-size="14" font-weight="700" fill="${R}">required: [toa, sucChua]</text><text x="330" y="135" font-size="13" fill="#555">names children — stays on spec</text>`;
  s += node(130, 170, 220, 'sucChua', 'integer', G);
  s += node(130, 226, 220, 'thietBi', 'array', P);
  s += node(190, 280, 230, 'one item', 'string ≤ 40', P);
  s += ar('M40,56 V120 H66', 'n1', B) + `<text x="48" y="92" font-size="14" font-weight="700" fill="${B}">properties</text>`;
  s += ar('M100,146 V194 H126', 'n1', B) + ar('M100,190 V250 H126', 'n1', B) + `<text x="108" y="166" font-size="14" font-weight="700" fill="${B}">properties</text>`;
  s += ar('M160,276 V304 H186', 'n2', P) + `<text x="110" y="300" font-size="14" font-weight="700" fill="${P}">items</text>`;
  return s + '</svg>';
};

/* Ba mức kiểm trường lạ với lỗi gõ "baotri". */
const pruneDia = () => {
  const W = 1110, H = 150;
  let s = svgOpen(W, H, MK('u1'));
  s += `<rect x="0" y="40" width="230" height="70" rx="11" fill="#fff7ef" stroke="${O}" stroke-width="2.2"/>` +
    `<text x="115" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="${N}">spec sent with typo</text>` +
    `<text x="115" y="94" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="${R}">baotri: true</text>`;
  const lv = [['Strict', 'whole request REJECTED', 'kubectl default (--validate=strict)', R, 6],
    ['Warn', 'accepted · field DROPPED · warning', 'API server default if client says nothing', O, 54],
    ['Ignore', 'field dropped SILENTLY', 'only when you ask for it', '#777777', 102]];
  lv.forEach(([t, r, who, m, y]) => {
    s += ar(`M232,75 C300,75 300,${y + 21} 360,${y + 21}`, 'u1');
    s += `<rect x="364" y="${y}" width="746" height="42" rx="9" fill="${m}12" stroke="${m}" stroke-width="2"/>` +
      `<text x="380" y="${y + 27}" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
      `<text x="470" y="${y + 27}" font-size="16.5" font-weight="700" fill="#333">${r}</text>` +
      `<text x="1096" y="${y + 27}" text-anchor="end" font-size="15" fill="#555">${who}</text>`;
  });
  return s + '</svg>';
};

/* Siết maximum 60 → 35 khi p201 đang lưu 40: trục số. */
const ratchetDia = () => {
  const W = 1110, H = 166, x0 = 40, x1 = 1070, sc = (v) => x0 + v * (x1 - x0) / 62;
  let s = svgOpen(W, H);
  s += `<line x1="${x0}" y1="92" x2="${x1}" y2="92" stroke="#999" stroke-width="3"/>`;
  for (const v of [1, 10, 20, 30, 50, 60]) s += `<line x1="${sc(v)}" y1="86" x2="${sc(v)}" y2="98" stroke="#999" stroke-width="2"/><text x="${sc(v)}" y="118" text-anchor="middle" font-size="14" fill="#666">${v}</text>`;
  s += `<rect x="${sc(1)}" y="80" width="${sc(35) - sc(1)}" height="24" fill="${G}22"/>`;
  s += `<line x1="${sc(35)}" y1="44" x2="${sc(35)}" y2="104" stroke="${R}" stroke-width="3"/><text x="${sc(35) - 10}" y="66" text-anchor="end" font-size="15" font-weight="800" fill="${R}">new maximum 35</text>`;
  s += `<line x1="${sc(60)}" y1="50" x2="${sc(60)}" y2="104" stroke="#999" stroke-width="3" stroke-dasharray="6 4"/><text x="${sc(60)}" y="40" text-anchor="middle" font-size="15" fill="#777">old maximum 60</text>`;
  s += `<circle cx="${sc(35)}" cy="92" r="9" fill="${G}"/><text x="${sc(35) - 10}" y="30" text-anchor="end" font-size="15" font-weight="700" fill="${G}">40 → 35 accepted</text>`;
  s += `<circle cx="${sc(40)}" cy="92" r="9" fill="#777"/><line x1="${sc(40)}" y1="83" x2="${sc(40)}" y2="36" stroke="#777" stroke-width="2"/><text x="${sc(40) + 10}" y="30" font-size="15" font-weight="700" fill="#666">p201 stores 40 — kept (unchanged)</text>`;
  s += `<circle cx="${sc(38)}" cy="92" r="9" fill="${R}"/><line x1="${sc(38)}" y1="101" x2="${sc(38)}" y2="134" stroke="${R}" stroke-width="2"/><text x="${sc(38)}" y="154" text-anchor="middle" font-size="15" font-weight="700" fill="${R}">40 → 38 rejected (and a NEW room with 40)</text>`;
  return s + '</svg>';
};

/* spec / status: hai đường ghi riêng. */
const statusDia = () => {
  const W = 540, H = 200;
  let s = svgOpen(W, H, MK('s1', B) + MK('s2', G));
  s += `<rect x="190" y="2" width="200" height="174" rx="14" fill="#fffaf5" stroke="${O}" stroke-width="2.3"/>` +
    `<text x="290" y="27" text-anchor="middle" font-size="18" font-weight="800" fill="${N}">PhongLab p201</text>`;
  s += `<rect x="208" y="42" width="164" height="54" rx="8" fill="${B}14" stroke="${B}" stroke-width="1.8"/><text x="290" y="65" text-anchor="middle" font-size="16" font-weight="700" fill="${B}">spec</text><text x="290" y="85" text-anchor="middle" font-size="13" fill="#555">what you want</text>`;
  s += `<rect x="208" y="108" width="164" height="54" rx="8" fill="${G}14" stroke="${G}" stroke-width="1.8"/><text x="290" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="${G}">status</text><text x="290" y="151" text-anchor="middle" font-size="13" fill="#555">what is</text>`;
  s += `<rect x="0" y="42" width="150" height="54" rx="10" fill="#fff" stroke="${B}" stroke-width="2"/><text x="75" y="65" text-anchor="middle" font-size="15" font-weight="700" fill="${B}">you / kubectl</text><text x="75" y="84" text-anchor="middle" font-family="Menlo,monospace" font-size="12" fill="#555">…/phonglabs/p201</text>`;
  s += `<rect x="0" y="108" width="150" height="54" rx="10" fill="#fff" stroke="${G}" stroke-width="2"/><text x="75" y="131" text-anchor="middle" font-size="15" font-weight="700" fill="${G}">controller</text><text x="75" y="150" text-anchor="middle" font-family="Menlo,monospace" font-size="12" fill="#555">…/p201/status</text>`;
  s += ar('M152,69 H204', 's1', B) + ar('M152,135 H204', 's2', G);
  s += `<text x="402" y="62" font-size="14" fill="#444">spec change ⇒</text><text x="402" y="80" font-size="14" font-weight="700" fill="${B}">generation +1</text>`;
  s += `<text x="402" y="128" font-size="14" fill="#444">controller writes</text><text x="402" y="146" font-size="14" font-weight="700" fill="${G}">observedGen.</text>`;
  s += `<text x="290" y="196" text-anchor="middle" font-size="14" fill="#555">each write path IGNORES the other part</text>`;
  return s + '</svg>';
};

/* Gộp quyền: ClusterRole có nhãn aggregate-to-* ⇒ nhập vào vai có sẵn. */
const aggDia = () => {
  const W = 540, H = 176;
  let s = svgOpen(W, H, MK('g1'));
  s += hop(0, 14, 220, 70, 'phonglab-view', ['aggregate-to-view'], B, { fs: 17, ls: 14 });
  s += hop(0, 100, 220, 70, 'phonglab-edit', ['aggregate-to-edit + admin'], O, { fs: 17, ls: 14 });
  const role = (y, t) => `<rect x="360" y="${y}" width="180" height="46" rx="10" fill="#404040"/><text x="450" y="${y + 29}" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${t}</text>`;
  s += role(4, 'view') + role(66, 'edit') + role(128, 'admin');
  s += ar('M222,49 C290,49 290,27 356,27', 'g1') + ar('M222,135 C290,135 290,89 356,89', 'g1') + ar('M222,135 C290,135 290,151 356,151', 'g1');
  return s + '</svg>';
};

/* Hai phiên bản: client cũ / mới → API server (+webhook) → etcd. */
const verDia = () => {
  const W = 1110, H = 172;
  let s = svgOpen(W, H, MK('v1') + MK('v2', P));
  s += hop(0, 4, 250, 82, 'old client', ['reads/writes v1alpha1 (gio)', 'gets a deprecation warning'], O, { fs: 17, ls: 14 });
  s += hop(0, 92, 250, 78, 'new client', ['reads/writes v1', '(gioMo, gioDong)'], B, { fs: 17, ls: 14 });
  s += hop(330, 32, 280, 116, 'API server', ['serves BOTH versions (served)', 'calls the webhook when a', 'version change is needed'], B, { fs: 18, ls: 14 });
  s += hop(680, 4, 220, 82, 'conversion webhook', ['your HTTPS server', 'POST /convert'], P, { fs: 16, ls: 14 });
  s += hop(680, 92, 220, 78, 'etcd', ['each record stays in the', 'storage version of its WRITE'], G, { fs: 17, ls: 13 });
  s += ar('M252,45 C290,45 290,74 326,74', 'v1') + ar('M252,137 C290,137 290,108 326,108', 'v1');
  s += ar('M612,74 C640,74 650,45 676,45', 'v2', P) + ar('M612,108 C640,108 650,137 676,137', 'v1');
  s += `<rect x="930" y="10" width="180" height="160" rx="12" fill="#fff7ef" stroke="${O}" stroke-width="1.8"/>` +
    `<text x="1020" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="${N}">The form changes</text>` +
    ['The cabinet files in', 'ONE layout (storage).', 'The desk accepts old', 'and new (served).', 'Someone copies boxes', 'across (conversion).']
      .map((l, k) => `<text x="1020" y="${64 + k * 18}" text-anchor="middle" font-size="13.5" fill="#444">${l}</text>`).join('');
  return s + '</svg>';
};

/* Thứ tự ưu tiên phiên bản (output 07, dòng đầu). */
const prioDia = () => {
  const v = ['v10', 'v2', 'v1', 'v11beta2', 'v10beta3', 'v3beta1', 'v12alpha1', 'v11alpha2', 'foo1', 'foo10'];
  const m = [G, G, G, O, O, O, R, R, '#777', '#777'];
  const W = 1110, H = 50, gap = 22, w = (W - gap * 9) / 10;
  let s = svgOpen(W, H);
  v.forEach((t, i) => {
    const x = i * (w + gap);
    s += `<rect x="${x}" y="6" width="${w}" height="36" rx="8" fill="${m[i]}16" stroke="${m[i]}" stroke-width="2"/><text x="${x + w / 2}" y="30" text-anchor="middle" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m[i]}">${t}</text>`;
    if (i < 9) s += `<text x="${x + w + gap / 2}" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#888">&gt;</text>`;
  });
  return s + '</svg>';
};

/* Xoá CRD ⇒ mất MỌI object ở mọi namespace. */
const delDia = () => {
  const W = 470, H = 250;
  let s = svgOpen(W, H, MK('d1', R));
  s += `<rect x="0" y="6" width="470" height="54" rx="11" fill="#404040"/><text x="235" y="40" text-anchor="middle" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#fff">kubectl delete crd phonglabs…</text>`;
  const nsBox = (x, t, objs) => {
    let r = `<rect x="${x}" y="96" width="220" height="150" rx="12" fill="#f6f9fc" stroke="${B}" stroke-width="2" stroke-dasharray="7 4"/><text x="${x + 14}" y="120" font-size="15" font-weight="800" fill="${B}">namespace ${t}</text>`;
    objs.forEach((o, k) => {
      const y = 132 + k * 54;
      r += `<rect x="${x + 16}" y="${y}" width="188" height="44" rx="8" fill="#fff" stroke="${O}" stroke-width="1.8"/><text x="${x + 32}" y="${y + 28}" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="${N}">${o}</text>` +
        `<path d="M${x + 22},${y + 6} L${x + 198},${y + 38} M${x + 198},${y + 6} L${x + 22},${y + 38}" stroke="${R}" stroke-width="2.5" opacity=".55"/>`;
    });
    return r;
  };
  s += nsBox(0, 'bai-12-1', ['PhongLab p201', 'PhongLab p410']) + nsBox(250, 'team-b', ['PhongLab p305', 'PhongLab p999']);
  s += ar('M110,62 V92', 'd1', R) + ar('M360,62 V92', 'd1', R);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Extending Kubernetes', bai: '12.1' }, [
  { cover: true, t: 'Custom resources: CRDs', sub: 'Teach the API server a new kind of object —<br>it stores and checks it, but does no work for you.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Know what a <b>CRD</b> adds to the API — and what it does <b>not</b> do</li>
<li>Choose between a <b>ConfigMap</b>, a <b>custom resource</b> and <b>PostgreSQL</b></li>
<li>Write a strict <b>openAPIV3Schema</b> plus <b>CEL</b> rules across fields</li>
<li>Use kubectl on your own kind: <b>columns, field selectors, explain, RBAC</b></li>
<li>Change versions <b>without losing data</b>: served, storage, conversion</li>
</ul>
${box('Picture it', 'The management of a restaurant chain accepts only pre-printed forms. You submit the design of a new “banquet room” form — which boxes exist, which are mandatory, which accept only numbers. From then on the front desk checks every box and files the form. <b>Nobody acts on it yet.</b>', 'lam')}` },

  { t: 'A new form in the filing cabinet', body: `
${formDia()}
${pathDia()}
${two(box('Where you are in the cluster', 'Everything in this lesson happens in the <b>API server</b> (the front door for every request) and <b>etcd</b> (the store of cluster state).', 'lam'),
    box('Never touched', 'The scheduler, kubelet, kube-proxy and CoreDNS never see a PhongLab. Action needs a controller — lesson 12.2.', ''))}` },

  { t: 'A ConfigMap accepts any rubbish', body: `
${sh(`$ kubectl create configmap phong-p201 --from-literal=... --dry-run=client -o yaml
apiVersion: v1
data:
  soMay: "-3"
  sucChua: bốn mươi
  toa: Z
kind: ConfigMap
metadata:
  name: phong-p201

$ kubectl apply --help   (excerpt: --validate)
--validate='strict':
Must be one of: strict (or true), warn, ignore (or false). "true" or "strict" will use
  a schema to validate the input and fail the request if invalid.`, { title: 'node chay/k8s-12-1-crd/01-configmap-nhan-rac.mjs — real kubectl, no cluster', sm: true, hl: [4, 5, 6] })}
${two(box('Nothing complains', 'Building <b>Z</b> does not exist, capacity is the words “bốn mươi” (<i>forty</i>), the computer count is <b>negative</b>. The error shows up when the app reads it — maybe at midnight.', 'do2'),
    box('Validation needs a schema', '<code>--validate</code> checks input <b>against a schema</b>; a ConfigMap’s says only “strings”. A CRD lets <b>you</b> write it. <span class="nho">(Help line wrapped; Vietnamese note translated.)</span>', 'lam'))}` },

  { t: 'ConfigMap, custom resource — or PostgreSQL?', body: `
${cmp(['Question', 'ConfigMap', 'Custom resource'], [
    ['What is the data', 'A config file or a few strings for your own app', 'A “thing” with a name, fields and many instances'],
    ['Who reads it', 'Pods, via env variables or mounted files', 'Controllers and tools, via the Kubernetes API'],
    ['Does the cluster check it', 'Not for your meaning', 'Yes, against <b>your</b> schema'],
    ['kubectl', '<code>get configmap</code>, generic columns', '<code>get phonglabs</code>, own columns, <code>explain</code>'],
    ['Cost', 'Almost none', 'Cluster-level install rights, versions, a controller'],
  ], { fs: 16, kw: 230, hm: ['#404040', B, O] })}
${tiers()}
${two(box('Official guidance', 'Known config format (<code>mysql.cnf</code>) ⇒ ConfigMap. kubectl and client libraries should manage a new thing ⇒ custom resource. Not for large data.', 'lam'),
    box('Only an admin page edits rooms?', 'Then rooms are a <b>PostgreSQL table</b>. <b>API aggregation</b> (your own API server): more flexible, one more service.', ''))}` },

  { t: 'Anatomy of the PhongLab CRD', body: two(
    yml(`apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: phonglabs.labflow.example.com
spec:
  group: labflow.example.com
  scope: Namespaced
  names:
    plural: phonglabs
    singular: phonglab
    kind: PhongLab
    shortNames: [pl]
    categories: [labflow]
  versions:
    - name: v1alpha1
      served: true
      storage: true`, { sm: true, hl: [4, 6, 16, 17] }) + `<p class="cap" style="margin:0">crd-phonglab.yaml — the head. Then come subresources, printer columns, selectableFields and the schema.</p>`,
    cmp(['Field', 'Meaning'], [
      ['metadata.name', 'Must be <code>&lt;plural&gt;.&lt;group&gt;</code>'],
      ['spec.group', 'API group — based on your domain so you collide with nobody'],
      ['spec.scope', '<code>Namespaced</code> or <code>Cluster</code>'],
      ['kind / plural / singular', 'Name in YAML / in the REST path / on the CLI'],
      ['shortNames', 'Short form: <code>kubectl get pl</code>'],
      ['categories', 'Group alias: <code>kubectl get labflow</code>'],
      ['versions[].served', 'Whether the API serves this version'],
      ['versions[].storage', 'Version written to etcd — <b>exactly one</b> is true'],
    ], { fs: 16.5, kw: 210, hm: ['#404040', B] }) + box('Old tutorials', '<code>apiextensions.k8s.io/v1beta1</code> was <b>removed in Kubernetes 1.22</b>. Use <code>apiextensions.k8s.io/v1</code>.', 'do2'), 'r46') },

  { t: 'From names to the REST path', body: `
${sh(`crd-phonglab-v2.yaml     CustomResourceDefinition/phonglabs.labflow.example.com
crd-phonglab.yaml        CustomResourceDefinition/phonglabs.labflow.example.com
phong-go-sai.yaml        PhongLab/p410
phong-p201.yaml          PhongLab/p201
phong-sai.yaml           PhongLab/p999, PhongLab/p305
phonglab-configmap.yaml  ConfigMap/phong-p201
rbac-phonglab.yaml       ClusterRole/phonglab-view, ClusterRole/phonglab-edit

metadata.name          = phonglabs.labflow.example.com
plural + "." + group   = phonglabs.labflow.example.com
REST path              = /apis/labflow.example.com/v1alpha1/namespaces/<ns>/phonglabs`, { title: 'node chay/k8s-12-1-crd/02-doc-yaml.mjs — real output (label “đường REST” translated)', sm: true, hl: [9, 10] })}
${nameDia()}
${box('Trap — “the cluster now manages lab rooms”', 'A CRD only adds a kind to the API. Declare <code>baoTri: true</code> and the cluster stores exactly that: it blocks no booking, sends no email. Before using a new kind, ask <b>“who reads it?”</b> and check that controller is running.', 'do2')}` },

  { t: 'Schema keywords — and unknown fields', body: `
${two(cmp(['Keyword', 'What it stops or does in PhongLab'], [
    ['type', '<code>sucChua: "40"</code> (a string) is rejected — integer required'],
    ['required', 'Missing <code>toa</code>, <code>sucChua</code> or <code>gio</code> is rejected'],
    ['enum', 'The building is <code>A</code> or <code>B</code> only'],
    ['minimum / maximum', 'Capacity from 1 to 60'],
    ['pattern', 'A regular expression for <code>gio</code> (HH:MM-HH:MM)'],
    ['maxItems / maxLength', 'Size limits for arrays and strings'],
    ['default', 'An omitted <code>baoTri</code> becomes <code>false</code>'],
  ], { fs: 15.5, kw: 190, hm: ['#404040', B] }),
    box('Structural schema', 'With <code>apiextensions.k8s.io/v1</code> the root, every field and every array item <b>declare a type</b>.', 'lam') +
    box('Not every OpenAPI keyword', '<code>$ref</code> cannot be set; <code>additionalProperties: false</code> is forbidden. Unknown fields are handled by <b>pruning</b> ↓', 'do2'), 'r64')}
${pruneDia()}
<p class="cap" style="margin:0"><b>Pruning</b> drops unknown fields before saving: code calling the API itself may lose a field, warned only.</p>` },

  { t: 'How to read the nested schema', body: two(
    yml(`openAPIV3Schema:
  type: object
  properties:
    spec:
      type: object
      required: [toa, sucChua]
      properties:
        sucChua:
          type: integer
        thietBi:
          type: array
          items:
            type: string
            maxLength: 40`, { hl: [3, 6, 7, 12] }) + `<p class="cap" style="margin:0">A trimmed excerpt of the same CRD — read it from the outside in.</p>`,
    treeDia() + box('Rule of thumb', '<b>properties</b> = one level into an object · <b>items</b> = one level into an array · <b>required</b> does not go down. New field <code>tang</code>: under <code>spec.properties</code> + in <b>spec’s</b> required.', 'xanh'), 'r46') },

  { t: 'Rules across fields: CEL', body: two(
    yml(`spec:
  type: object
  x-kubernetes-validations:
    - rule: "self.soMay <= self.sucChua"
      message: "soMay không được lớn hơn sucChua"
  properties:
    toa:
      type: string
      enum: [A, B]
      x-kubernetes-validations:
        - rule: "self == oldSelf"
          message: "không được đổi toà của một phòng"`, { sm: true, hl: [4, 11] }) +
    `<p class="cap" style="margin:0">Messages: “soMay must not exceed sucChua” · “a room’s building cannot change”.</p>` +
    box('Two kinds of rule', 'CEL (stable since 1.29) sees several fields; <code>self</code> = value where the rule sits. Uses <code>oldSelf</code> ⇒ <b>transition rule</b>: update only.', 'lam'),
    cmp(['Program 03', 'Result', 'Reason'], [
      ['create p201', acc, 'default <code>spec.baoTri=false</code> filled'],
      ['create p999', rej, 'toa only A|B, got "Z" · sucChua must be integer, got "40" · gio does not match pattern, got "7h-21h" · unknown <code>spec.succhua</code>'],
      ['create p305', rej, 'soMay 45 &gt; sucChua 30 (CEL)'],
      ['edit p201: toa A → B', rej, 'building cannot change (oldSelf)'],
    ], { fs: 15, kw: 140, hm: ['#404040', '#404040', B] }) + `<p class="cap" style="margin:0">${TR}. Real messages are worded differently.</p>` +
    box('Real kubectl differs', 'Strict mode rejects p999 with only <code>unknown field "spec.succhua"</code>; delete that line to see the rest. CEL has a <b>cost budget</b> and sees only this object.', 'do2')) },

  { t: 'Tightening rules when data already exists', body: `
${ratchetDia()}
${two(cmp(['Program 04 · max 60 → 35, p201 stores 40', 'Result'], [
    ['turn on baoTri (sucChua untouched)', acc],
    ['change sucChua 40 → 38', `${rej}: must be ≤ 35, got 38`],
    ['change sucChua 40 → 35', acc],
    ['create a new room with sucChua = 40', `${rej}: must be ≤ 35, got 40`],
  ], { fs: 16, kw: 330, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}. Only unchanged leaf values are forgiven.</p>`,
    box('Validation ratcheting (stable since 1.33)', 'Updates to a now-invalid object are allowed <b>as long as the failing part is not changed</b>.', 'xanh') +
    box('Not everything ratchets', 'Transition rules and a <b>newly added required</b> are exceptions ⇒ a new mandatory field on a CRD with data is a <b>breaking change</b>.', 'do2'), 'r64')}` },

  { t: 'kubectl for your own objects', body: `
${cmp(['Printer column', 'jsonPath', 'Shown', 'Value for p201 (program 08)'], [
    ['Toa', '.spec.toa', 'always', 'A'],
    ['SucChua', '.spec.sucChua', 'always', '40'],
    ['BaoTri', '.spec.baoTri', 'always', 'false'],
    ['DangDat', '.status.dangDat', 'always', '<i>empty — nobody has written it yet</i>'],
    ['Gio', '.spec.gio', '<b>only -o wide</b> (priority 1)', '07:00-21:00'],
    ['Age', '.metadata.creationTimestamp', 'always', '<i>the API server records it at creation</i>'],
  ], { fs: 14.5, kw: 170, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">${TR}. NAME is always there. <code>selectableFields</code> (stable 1.32) ⇒ <code>--field-selector spec.toa=A</code>; <code>kubectl explain phonglab.spec</code> works.</p>
${two(statusDia(), box('spec vs status', '<code>subresources.status</code> gives status its own <code>/status</code> endpoint and its own permission. A <b>scale</b> subresource also exists (kubectl scale, HPA) — a room has no replicas.', 'lam'))}` },

  { t: 'Permissions: built-in roles do not know you', body: two(
    yml(`apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: phonglab-view
  labels:
    rbac.authorization.k8s.io/aggregate-to-view: "true"
rules:
  - apiGroups: [labflow.example.com]
    resources: [phonglabs]
    verbs: [get, list, watch]`, { sm: true, hl: [6] }) + `<p class="cap" style="margin:0">rbac-phonglab.yaml (1 of 2). <b>phonglab-edit</b>: aggregate-to-edit + admin, adds create/update/patch/delete.</p>` +
    box('Often forgotten', 'Status has <b>its own permission</b>: a controller writing it needs <code>phonglabs/status</code> (get, update, patch).', 'do2'),
    aggDia() + cmp(['Program 09', 'right after CRD', 'after RBAC file'], [
      ['view · get', '<span class="do">no</span>', '<span class="xanh">yes</span>'],
      ['view · delete', '<span class="do">no</span>', '<span class="do">no</span>'],
      ['edit · get', '<span class="do">no</span>', '<span class="xanh">yes</span>'],
      ['edit · delete', '<span class="do">no</span>', '<span class="xanh">yes</span>'],
    ], { fs: 16, kw: 150, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">${TR} (“may this built-in role do this verb on phonglabs?”).</p>`) },

  { t: 'Versions: rename a field without breaking clients', body: `
${verDia()}
${two(yml(`spec:
  conversion:
    strategy: Webhook
    webhook:
      conversionReviewVersions: [v1]
      clientConfig:
        service:
          namespace: labflow
          name: phonglab-convert
          path: /convert
          port: 443
        caBundle: Cg==  # replace with the real CA (base64)`, { sm: true, hl: [3] }),
    yml(`  versions:
    - name: v1alpha1
      served: true
      storage: false
      deprecated: true
      # ... old schema (gio)
    - name: v1
      served: true
      storage: true
      # ... new schema (gioMo, gioDong)`, { sm: true, hl: [4, 9] }), 'r64')}
<p class="cap" style="margin:0">crd-phonglab-v2.yaml — the new part. Renaming <code>gio</code> in place would break old clients; an <b>optional</b> new field needs no new version.</p>` },

  { t: 'strategy None vs Webhook', body: `
${sh(`POST /convert uid=u-1 wanted=v1 -> HTTP 200
  result: {"status":"Success"}
  spec  : {"toa":"A","sucChua":40,"gioMo":"07:00","gioDong":"21:00"}
POST /convert uid=u-2 wanted=v9 -> HTTP 200
  result: {"status":"Failed","message":"unknown version labflow.example.com/v9"}`, { title: 'node chay/k8s-12-1-crd/06-webhook-that.mjs — real node:http server on 127.0.0.1:19900 (“muốn” = wanted, message translated)', sm: true, hl: [3, 5] })}
${two(cmp(['Program 05 · stored v1alpha1, a client reads v1', 'None', 'Webhook'], [
    ['spec.gio', '<span class="do">lost</span>', 'split into two fields'],
    ['spec.gioMo / gioDong', '<span class="do">missing</span>', '<code>"07:00"</code> / <code>"21:00"</code>'],
    ['valid for v1?', '—', '<span class="xanh">true</span>'],
    ['round-trip v1 and back = original?', '—', '<span class="xanh">true</span>'],
  ], { fs: 16, kw: 300, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">${TR}. Other fields are kept by both.</p>` +
    box('None translates nothing', 'Only the <code>apiVersion</code> string changes. Fits only when versions share <b>one structure</b>.', 'do2'),
    box('A webhook is one POST route', 'Gets a <b>ConversionReview</b>, returns the same <code>uid</code>; never changes name, namespace, uid or kind. In a cluster: <b>HTTPS</b> + <code>caBundle</code>.', 'lam') +
    box('If the webhook dies', 'Reads and writes needing conversion <b>fail</b> ⇒ replicas, probes, monitoring. Test the <b>round-trip</b>.', 'do2'), 'r64')}` },

  { t: 'Switching storage does not rewrite old data', body: `
<p class="cap" style="margin:0;font-size:17px"><b>Version priority</b> (program 07, first line): GA &gt; beta &gt; alpha, bigger numbers first ⇒ <code>kubectl get</code> defaults to v1.</p>
${prioDia()}
${two(cmp(['Step', 'etcd p201 · p305 · p410', 'storedVersions'], [
    ['1 · apply CRD, storage = v1', 'v1alpha1 · v1alpha1 · v1alpha1', 'v1alpha1, v1'],
    ['2 · someone edits p201', '<b>v1</b> · v1alpha1 · v1alpha1', 'v1alpha1, v1'],
    ['3 · rewrite every object', '<b>v1 · v1 · v1</b>', 'v1alpha1, v1'],
    ['4 · patch storedVersions', 'v1 · v1 · v1', '<b>v1</b>'],
    ['5 · only now remove v1alpha1', '', ''],
  ], { fs: 15.5, kw: 230, hm: ['#404040', B, G] }) + `<p class="cap" style="margin:0">${TR}. A version still in storedVersions cannot be removed.</p>`,
    steps(['Run the webhook — round-trip tests, HTTPS', 'Add v1, served; storage stays old', 'Move storage to v1; old one deprecated', 'Rewrite every object, clean storedVersions', '<code>served: false</code>, later delete'].map((t) => `<span style="font-size:18px">${t}</span>`)), 'r64')}
${sh(`$ kubectl get phonglabs -A -o json | kubectl replace -f -
$ kubectl patch crd phonglabs.labflow.example.com --subresource=status --type=merge \\
    -p '{"status":{"storedVersions":["v1"]}}'`, { title: 'reference — step 4 by hand (not run: needs a cluster and a webhook)', sm: true })}` },

  { t: 'Step by step on your kind cluster', body: `
${sh(`$ kubectl create namespace bai-12-1
$ kubectl apply -f crd-phonglab.yaml
$ kubectl wait --for=condition=Established crd/phonglabs.labflow.example.com --timeout=60s
$ kubectl apply -n bai-12-1 -f phong-p201.yaml
$ kubectl get pl -n bai-12-1 -o wide
$ kubectl get labflow -n bai-12-1 --field-selector spec.toa=A
$ kubectl apply -n bai-12-1 -f phong-go-sai.yaml --validate=ignore
$ kubectl patch pl p201 -n bai-12-1 --type=merge -p '{"spec":{"toa":"B"}}'
$ kubectl patch pl p201 -n bai-12-1 --subresource=status --type=merge -p '{"status":{"dangDat":2}}'
$ kubectl delete crd phonglabs.labflow.example.com`, { title: 'reference — kind cluster (excerpt of section 7, not run in the lesson)', sm: true })}
${cmp(['After', 'You should see'], [
    ['wait / get', 'CRD <b>Established</b>; columns Toa, SucChua, BaoTri (false), DangDat (empty); <code>-o wide</code> adds Gio; filter on A returns p201'],
    ['phong-go-sai --validate=ignore', 'p410 created, but the spec read back has <b>no baotri</b> and shows <code>baoTri: false</code> (the typo survives only in last-applied-configuration)'],
    ['patch toa / status', 'building change <span class="do">rejected</span> with your message; after the status patch DangDat shows <b>2</b>'],
    ['delete crd', '<code>get pl</code> reports the resource type no longer exists — p201 and p410 vanished with it'],
  ], { fs: 15.5, kw: 260, hm: ['#404040', G] })}` },

  { t: 'The dangerous parts', body: two(
    delDia() + box('Deleting a CRD deletes every object', 'Of that kind, in <b>every namespace</b>; recreated ⇒ empty. One <code>kubectl delete -f</code> on a folder holding the CRD file is enough.', 'do2'),
    icards([
      ['db', 'Backups', 'Manifests in Git; Velero (5.4) backs up CRs. Status is not restored by default.', B],
      ['helm', 'Helm crds/ folder', 'Installed on install, never upgraded or deleted ⇒ new controller, old schema.', O],
      ['lock', 'Finalizers', 'Object waits with a deletionTimestamp. Controller gone ⇒ stuck (12.2).', N],
      ['warn', 'Attacker’s view', 'Controller creates Pods from an <code>image</code> field ⇒ any image runs. Narrow schema, least privilege.', R],
    ], 2) + box('cuongthai.com, 03/07/2026', 'Two deploys raced; the feed returned 500 while the DB schema lagged the new image. CRDs have the same ordering problem: the new schema must reach the cluster <b>before</b> new code writes the new field.', 'do2'), 'r46') },

  { t: 'At a company — and in the interview', body: `
${two(box('Does cuongthai.com need a CRD? No.', 'Compose on one VPS: config in <code>.env</code>, data in PostgreSQL. A CRD pays off when <b>all three</b> hold: you run Kubernetes · several people declare a “thing” again and again · a controller acts on it. More often you <b>use</b> others’ CRDs (Argo CD, HTTPRoute).', 'lam'),
    icards([
      ['git', 'Reviewed like code', 'A schema change is an API-contract change.', G],
      ['key', 'Platform team installs', 'Devs create CRs in their own namespaces.', B],
      ['list', 'CRD first, CRs second', 'Wait for Established; order the GitOps sync.', O],
      ['trash', 'No delete crd in prod', '…without a tested restore.', R],
    ], 2), 'r46')}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'CRD vs custom resource? → a CRD declares a kind; a CR is one object. Storage + validation only — behaviour needs a <b>controller</b>.'],
    ['Fresher', 'ConfigMap or CRD? → ConfigMap for my app’s config; CRD for a kind with a schema, own permissions, API tools. Not a free database.'],
    ['1–2 yrs', 'Misspelled field? → kubectl Strict rejects; the API server defaults to <b>Warn</b>: accepts, prunes, warns.'],
    ['3+ yrs', 'Rename a field in prod? → new version, webhook + round-trip tests, serve both, switch storage, rewrite, clean storedVersions, turn old off.'],
  ], { fs: 15.5, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>A CRD adds a kind to the API; objects are only <b>stored and checked</b></li>
<li>ConfigMap for app settings, <b>custom resource</b> for a “thing”, <b>PostgreSQL</b> for business data</li>
<li>Schema checks types and ranges, <b>CEL</b> checks cross-field rules; unknown fields are pruned</li>
<li>Structural changes need a new version + a <b>webhook</b>; switching storage rewrites nothing</li>
<li>Deleting a CRD <b>deletes every object</b> of that kind</li>
</ul>
${box('Next', '<b>12.2 — Operators</b>: the controller that finally reads the form and acts — reconcile loops, finalizers, Kubebuilder, Kopf.', 'lam')}` },
]);
