/**
 * mgo-07-6 — MongoDB · Chapter 7 · Lesson 7.6 "Lab: survive a node failure without losing an order" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 replica set rs1, output chạy thật).
 */
import {
  lamDeck, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, hub, layers, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-07-6',
  code: 'MGO 7.6',
  title: 'Lab: survive a node failure without losing an order',
  sub: 'Chaos-testing a 3-node replica set · w: majority · idempotent _id · bounded retries',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — nhân viên quầy bị cắt bộ đàm. */
const clerksSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="mgoA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="10" width="460" height="255" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="240" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Clerk 1 — isolated counter</text>
  <rect x="28" y="68" width="160" height="114" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="108" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Customer</text>
  <rect x="42" y="118" width="132" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="108" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Receipt: OK!</text>
  <line x1="190" y1="125" x2="246" y2="125" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoA1)"/>
  <rect x="252" y="68" width="198" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="351" y="100" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Private notepad</text>
  <text x="351" y="128" text-anchor="middle" font-size="16" fill="#555">acks locally (w: 1)</text>
  <text x="351" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">radio dead ✕</text>
  <text x="240" y="232" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Later: slips torn up to match majority!</text>

  <line x1="525" y1="12" x2="525" y2="262" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 6"/>
  <rect x="476" y="104" width="98" height="42" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="525" y="131" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Radio cut</text>

  <rect x="580" y="10" width="520" height="255" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Clerks 2 &amp; 3 — shared master ledger</text>
  <rect x="605" y="76" width="175" height="104" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="692" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Clerk 2</text>
  <text x="692" y="144" text-anchor="middle" font-size="16" fill="#555">elected new lead</text>
  <line x1="784" y1="128" x2="896" y2="128" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="840" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">in sync</text>
  <rect x="900" y="76" width="175" height="104" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="987" y="114" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Clerk 3</text>
  <text x="987" y="144" text-anchor="middle" font-size="16" fill="#555">replicates ledger</text>
  <text x="840" y="232" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Never heard of Clerk 1’s isolated slips</text>
</svg>`;

/* SVG 2 (Slide 4): Kiến trúc hai mạng Docker (ud & replica-set) tạo split-brain. */
const topoSvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs><marker id="mgoA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="12" y="38" width="210" height="150" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="117" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">app container</text>
  <text x="117" y="114" text-anchor="middle" font-size="17" fill="#404040">node lab7.mjs</text>
  <text x="117" y="144" text-anchor="middle" font-size="16" fill="#555">1 order / ~20 ms</text>

  <line x1="224" y1="113" x2="364" y2="113" stroke="#336791" stroke-width="3.5" marker-end="url(#mgoA2)"/>
  <rect x="236" y="70" width="118" height="32" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="295" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">ud network</text>
  <text x="295" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">still alive!</text>

  <rect x="370" y="38" width="210" height="150" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="475" y="78" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">r1 (old Primary)</text>
  <text x="475" y="112" text-anchor="middle" font-size="17" fill="#404040">port 27017</text>
  <text x="475" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">still thinks it leads</text>
  <text x="475" y="170" text-anchor="middle" font-size="16" fill="#666">for ~10 seconds</text>

  <line x1="650" y1="14" x2="650" y2="210" stroke="#c0392b" stroke-width="4" stroke-dasharray="9 6"/>
  <rect x="588" y="88" width="124" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="650" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">cat-mang r1</text>
  <text x="650" y="130" text-anchor="middle" font-size="16" fill="#a52a1d">rs link cut</text>

  <rect x="722" y="18" width="376" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="910" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Majority side (replica-set network)</text>
  <rect x="742" y="68" width="150" height="92" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="817" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">r2</text>
  <text x="817" y="136" text-anchor="middle" font-size="16" fill="#555">secondary</text>
  <line x1="894" y1="114" x2="926" y2="114" stroke="#2f7d4f" stroke-width="3.5"/>
  <rect x="928" y="68" width="150" height="92" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1003" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">r3</text>
  <text x="1003" y="136" text-anchor="middle" font-size="16" fill="#555">secondary</text>
  <text x="910" y="194" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">r2 &amp; r3 lose r1 → elect new Primary</text>

  <text x="555" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">App shares network ud with r1 (same server room) — unplugging rs creates a real split-brain.</text>
</svg>`;

/* SVG 3 (Slide 9): Dòng thời gian mất 478 đơn khi split-brain + w: 1. */
const timelineSvg = () => {
  const pts = [
    [110, 't = 0s', 'Normal ops', 'app → r1 (Primary)', 'replicates to r2, r3', '#336791'],
    [332, 't = 10s', 'cat-mang r1', 'Partition starts', 'r1 cut from r2 & r3', '#c0392b'],
    [555, 't = 10–20s', 'Split-brain!', '478 w:1 acked!', 'r2 & r3 elect new lead', '#e08a1e'],
    [778, 't = 20–30s', 'Step-down', 'noi-mang r1 (30s)', 'app finds new primary', '#b85a2b'],
    [1000, 't = 30–80s', 'Rollback!', '478 docs undone', '→ removed.*.bson', '#c0392b'],
  ];
  let s = `<svg viewBox="0 0 1110 320" width="1110" height="320" font-family="Arial">` +
    `<rect x="306" y="128" width="356" height="54" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>` +
    `<line x1="40" y1="155" x2="1055" y2="155" stroke="#bfbfbf" stroke-width="5"/>` +
    `<path d="M1050,143 L1074,155 L1050,167 z" fill="#b85a2b"/>`;
  pts.forEach(([x, tm, h, d1, d2, m]) => {
    s += `<circle cx="${x}" cy="155" r="13" fill="${m}" stroke="#fff" stroke-width="3.5"/>`;
    s += `<text x="${x}" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="${m}">${tm}</text>`;
    s += `<text x="${x}" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">${h}</text>`;
    s += `<text x="${x}" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="${m}">${d1}</text>`;
    s += `<text x="${x}" y="218" text-anchor="middle" font-size="17" fill="#555">${d2}</text>`;
  });
  s += `<text x="555" y="286" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Danger window (~10 s): isolated r1 confirms 478 orders that never reach the majority</text>`;
  return s + '</svg>';
};

/* SVG 4 (Slide 13): Chuỗi hồi phục khi giải pháp gặp split-brain. */
const splitFixSvg = () => {
  const bx = [
    ['1. Isolated r1', 'receives insert', 'waits for majority', '#e08a1e'],
    ['2. ~10 s step-down', 'cannot reach r2/r3', 'WriteConcernError', '#c0392b'],
    ['3. Retry same _id', 'backoff 200→2000ms', 'finds new primary', '#336791'],
    ['4. Saved cleanly', 'giai-00406 (20.6 s)', '0 / 0 / 0 (ĐẠT)', '#2f7d4f'],
  ];
  const bw = 242, gap = 46;
  let s = `<svg viewBox="0 0 1110 135" width="1110" height="135" font-family="Arial">` +
    `<defs><marker id="mgoA3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  bx.forEach(([t, l1, l2, m], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="8" width="${bw - 4}" height="118" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="74" text-anchor="middle" font-size="16" fill="#404040">${l1}</text>`;
    s += `<text x="${x + bw / 2}" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${l2}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 2}" y1="67" x2="${x + bw + gap - 4}" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#mgoA3)"/>`;
  });
  return s + '</svg>';
};

/* Icon nét mảnh 1 màu cho icards. */
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#336791');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#2f7d4f');
const icoClip = iconSvg('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>', '#e08a1e');
const icoSplit = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M8.5 7.5L12 15l3.5-7.5"/><line x1="9" y1="6" x2="15" y2="6" stroke-dasharray="2 2"/>', '#c0392b');
const icoFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', '#b85a2b');
const icoKey = iconSvg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M16 7l3 3"/>', '#2f7d4f');
const icoHelp = iconSvg('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#e08a1e');
const icoFlame = iconSvg('<path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 1-5 1-7z"/>', '#336791');

export const slides = lamDeck({ chuong: 'Chapter 7 — Replica sets and sharding', bai: '7.6' }, [
  {
    cover: true,
    t: 'Lab: survive a node failure<br>without losing an order',
    sub: 'Chaos-test a 3-node replica set under split-brain &amp; crashes —<br>from 478 lost orders to 0 / 0 / 0.',
  },

  {
    t: 'What you will prove in this lab',
    body: `
<p style="margin:0">Chapters 6 and 7 converge on one customer question: <b>“I got the confirmation — is my order really there?”</b></p>
${icards([
  [icoBolt, 'Break a live cluster', `Place orders every ~20 ms into a 3-container replica set while ${c('hon-loan.sh')} cuts networks or kills the primary.`],
  [icoShield, 'Check 3 invariants', `Reconcile after healing with ${c('readConcern: "majority"')} to count <b>LOST</b>, <b>DUPLICATE</b>, and <b>WRONGLY REPORTED</b>.`],
  [icoLayers, 'Apply 4 safety pillars', `Combine ${c('w: "majority"')}, ${c('_id = maDon')}, backoff retries on unknown errors, and bounded timeouts.`],
  [icoClip, 'Prove &amp; defend (10 pts)', 'Pass both split-brain and crash scenarios 3× each (0 / 0 / 0) and write a half-page incident note.'],
], 2, { fs: 19 })}
${box('Goal of this lab', 'First watch a common “fast” config silently lose <b>478 confirmed orders</b> — then write the 14-line order function that loses <b>none</b>.', 'lam')}`,
  },

  {
    t: 'Everyday example first: the isolated order clerk',
    body: `
${clerksSvg()}
<p style="font-size:22px;margin:0">When a customer walks away with a confirmation receipt, they expect their order to survive any single clerk going offline.</p>
${two(
  box('What breaks (w: 1)', 'Writing only to Clerk 1’s local notepad feels fast — until his isolated slips are torn up to match the team.', 'do2'),
  box('What works (w: majority)', 'Confirm only once a <b>majority</b> (2 of 3 clerks) records the order — then it can never be undone.', 'xanh'),
)}`,
  },

  {
    t: 'Lab topology: why two networks create a split-brain',
    body: `
${topoSvg()}
${two(
  box('Files in _demo/', `<div style="font-size:18px;line-height:1.58">${c('rs/compose.yaml')} · ${c('rs/hon-loan.sh')}<br>${c('node/lab7.mjs')} · ${c('node/lab7-ngay-tho.mjs')}<br><span style="color:#555">Driver:</span> ${c('cd _demo/node && npm install')}</div>`, 'lam'),
  term(`$ cd _demo/rs && docker compose -p mgo-rs up -d --wait
$ bash hon-loan.sh cho-primary
3 máy healthy
09:31:17 primary: r1 (chờ 11 s)`, { sm: true, title: 'terminal · _demo/rs' }),
  'r46',
)}`,
  },

  {
    t: 'The chaos harness & three invariants (lab7.mjs)',
    body: `
${flow([
  { t: '1. Stream orders', s: '1 order / 20 ms (GIAY s)', mau: '#336791' },
  { t: '2. Inject fault', s: 'cat-mang r1 or giet', mau: '#c0392b' },
  { t: '3. Wait to heal', s: 'CHO s (heal & rollback)', mau: '#e08a1e' },
  { t: '4. Reconcile', s: 'readConcern: majority', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}
${bang(
  ['Invariant', 'What happened', 'Customer impact', 'Target'],
  [
    ['LOST (MẤT)', 'Told customer “success”, missing from DB', 'Confirmed order vanished', '<span class="xanh">0</span>'],
    ['DUPLICATE (TRÙNG)', 'One maDon has &gt; 1 document in DB', 'Customer charged twice', '<span class="xanh">0</span>'],
    ['WRONGLY REPORTED', 'Told customer “failed”, yet exists in DB', 'Retry creates surprise order', '<span class="xanh">0</span>'],
  ],
  { crit: true, co: 20 },
)}
${box('Rule for lab7.mjs', `Do <b>not</b> edit ${c('lab7.mjs')} — select your module via ${c('CHE_DO=cua-ban')}, exporting only ${c('URI')} and <span style="white-space:nowrap">${c('datDon(don, maDon, log)')}</span>.`, 'lam')}`,
  },

  {
    t: 'Inside lab7.mjs: the test loop & reconciliation',
    body: `
${js(`await don.createIndex({ maDon: 1 });   // non-unique so naive duplicates appear
while (Date.now() - t0 < GIAY * 1000) {
  const maDon = \`\${NHAN}-\${String(++i).padStart(5, '0')}\`;
  const ok = await impl.datDon(don, maDon, log);
  (ok ? baoOk : baoLoi).push(maDon);
  await ngu(20);
}
await ngu(CHO * 1000);                 // wait for election + rollback
for await (const d of don.find({ maDon: { $regex: \`^\${NHAN}-\` } },
    { projection: { maDon: 1 }, readConcern: { level: 'majority' } })) {
  dem.set(d.maDon, (dem.get(d.maDon) ?? 0) + 1);
}
const mat = baoOk.filter((m) => !dem.has(m));        // LOST
const baoSai = baoLoi.filter((m) => dem.has(m));     // WRONGLY REPORTED`, { sm: true, hl: [1, 4, 10, 13, 14] })}
${two(
  box('Why readConcern: "majority"?', 'Reads only durable majority data — never uncommitted writes that may still roll back.', 'lam'),
  box('Why non-unique maDon index?', `Deliberately lets naive retries create duplicates so you see them; the fix uses ${c('_id = maDon')}.`, ''),
)}`,
  },

  {
    t: 'Step 1: the naive "make it fast" code',
    body: `
${js(`export const URI = 'mongodb://r1:27017,r2:27017,r3:27017/ct7?replicaSet=rs1&w=1&retryWrites=false';

export async function datDon(don, maDon, log) {
  try { await don.insertOne({ maDon, luc: new Date() }); return true; }
  catch (e) {
    log(e);
    // Manual retry generates a brand-new _id for the same maDon!
    try { await don.insertOne({ maDon, luc: new Date(), lanHai: true }); return true; }
    catch { return false; }
  }
}`, { sm: true, hl: [1, 4, 8] })}
${cards([
  ['1. w=1 (minority ack)', `Isolated primary acknowledges every insert immediately without waiting for ${c('r2')} or ${c('r3')}.`],
  ['2. retryWrites=false', 'Disables automatic driver retries and leaves socket/connect timeouts unbounded (&gt; 30 s hangs).'],
  ['3. Fresh _id on retry', `Omitting ${c('_id')} mints a new ObjectId on retry ⇒ two documents for one order (customer charged twice).`],
], 3)}`,
  },

  {
    t: 'Watching the naive version lose 478 orders',
    body: `
${term(`$ sleep 10; bash hon-loan.sh cat-mang r1; sleep 20; bash hon-loan.sh noi-mang r1
09:31:27 đã RÚT r1 khỏi mạng replica set
09:31:48 đã CẮM LẠI r1
09:31:18   0.0s CHE_DO=ngay-tho: đặt đơn trong 40s
09:31:48  29.7s đơn ngay-tho-00933 chờ 10175 ms rồi thành công
09:31:58  40.0s hết giờ: 1423 đơn — báo khách thành công 1423, thất bại 0; số lần gặp lỗi 0
09:32:38  80.0s ĐỐI CHIẾU: MẤT 478 (ngay-tho-00455, ngay-tho-00456, ngay-tho-00457…) · TRÙNG 0 · BÁO SAI 0
KHÔNG ĐẠT.`, { sm: true, hl: [6, 7, 8], title: 'terminal · CHE_DO=ngay-tho (split-brain · MongoDB 8.0)' })}
${term(`$ docker exec mgo-r1 bash -c 'ls /data/db/rollback/*/; ... bsondump --quiet | wc -l'
0c6f9cc8-9062-4201-8236-1eb04999b8b9
removed.2026-11-24T02-31-52.0.bson
478 tài liệu nằm trong tệp rollback trên r1`, { sm: true, hl: [4], title: 'terminal · /data/db/rollback on mgo-r1' })}
${box('Scariest detail: 0 errors logged!', 'The app confirmed <b>1,423 orders</b> and saw <b>zero exceptions</b>. One order paused 10.2 s, then “succeeded” — while <b>478 orders</b> sat hidden in a rollback BSON file on r1’s disk.', 'do2')}`,
  },

  {
    t: 'Timeline of a silent disaster (split-brain + w: 1)',
    body: `
${timelineSvg()}
${box('Root cause in one sentence', 'With <b>w: 1</b>, r1 never checked whether r2 or r3 received the write. By the time r1 stepped down and rejoined, the majority had moved on — so MongoDB rolled r1 back to match the majority.', 'lam')}`,
  },

  {
    t: 'The four pillars of zero-loss orders',
    body: `
${hub(['Zero-loss', 'Orders'], [
  { t: '1. w: "majority" (L6.3)', s: 'acked writes never roll back', mau: '#2f7d4f' },
  { t: '2. _id = maDon (L2.1, 6.5)', s: 'idempotent key; E11000 = saved', mau: '#336791' },
  { t: '3. Retry unknown (L7.2)', s: 'backoff loop up to 60 s deadline', mau: '#e08a1e' },
  { t: '4. Bounded timeouts (L7.2)', s: 'socket &amp; connect 5 s · select 15 s', mau: '#b85a2b' },
], { w: 1110, h: 394, bw: 350, bh: 72, fs: 20 })}
${box('All four are required', `Drop any one pillar and a chaos test fails: lose orders (no majority), duplicate charges (no unique ${c('_id')}), hang &gt;30 s (no timeouts), or fail during election (no retry loop).`, 'xanh')}`,
  },

  {
    t: 'Common traps vs. resilient design',
    body: `
${vsd(
  `<ul style="font-size:19px;gap:8px">
<li>${c('w=1&retryWrites=false')} — isolated primary acks writes that later roll back</li>
<li>Auto-generated ${c('_id')} on retry — inserts <b>two documents</b> for one order</li>
<li>No ${c('socketTimeoutMS')} / ${c('connectTimeoutMS')} — dead sockets hang <b>&gt; 30 s</b></li>
<li>Give up on first error or retry validation bugs blindly</li>
</ul>`,
  `<ul style="font-size:19px;gap:8px">
<li>${c('w=majority&retryWrites=true')} — confirmed writes live on a majority forever</li>
<li>${c('_id: maDon')} — any retry hits <b>E11000</b> ⇒ proves earlier attempt saved</li>
<li>${c('socketTimeoutMS=5000')}, ${c('connectTimeoutMS=5000')}, ${c('serverSelectionTimeoutMS=15000')}</li>
<li>Retry <b>only unknown outcomes</b> with backoff up to a 60 s deadline</li>
</ul>`,
  '✗ Naive ("make it fast")',
  '✓ Resilient (lab7-giai.mjs)',
)}
${box('Distinguish error types', `Network drops, timeouts, and primary step-downs have an <b>unknown outcome</b> ⇒ retry with the same ${c('_id')}. Validation errors are known failures ⇒ fail fast.`, 'lam')}`,
  },

  {
    t: 'Full solution: lab7-giai.mjs',
    body: `
${js(`export const URI = 'mongodb://r1:27017,r2:27017,r3:27017/ct7?replicaSet=rs1&w=majority' +
  '&retryWrites=true&socketTimeoutMS=5000&connectTimeoutMS=5000&serverSelectionTimeoutMS=15000';
export async function datDon(don, maDon, log) {
  const han = Date.now() + 60_000;
  for (let lan = 1; ; lan++) {
    try { await don.insertOne({ _id: maDon, maDon, luc: new Date() }); return true; }
    catch (e) {
      if (e.code === 11000) return true;        // earlier attempt already saved
      log(e, ' ⇒ thử lại cùng _id');
      if (Date.now() > han) return false;       // truly failed after 60 s
      await ngu(Math.min(200 * lan, 2000));     // sleep helper: 200 ms → 2 s
    }
  }
}`, { sm: true, hl: [1, 2, 6, 8, 10, 11] })}
${box('Why E11000 means “success” on a retry', `Because ${c('maDon')} is unique per order and stored in ${c('_id')}, duplicate-key error <b>11000</b> proves a prior attempt already reached the majority — returning ${c('true')} avoids both duplicates and false failure reports.`, 'xanh')}`,
  },

  {
    t: 'Solution under split-brain: 0 / 0 / 0 (ĐẠT)',
    body: `
${splitFixSvg()}
${term(`09:33:04 đã RÚT r1 khỏi mạng replica set
09:33:24 đã CẮM LẠI r1
09:32:54   0.0s CHE_DO=giai: đặt đơn trong 40s
09:33:14  19.6s lỗi đầu: MongoWriteConcernError Primary stepped down while waiting for replication
                ⇒ thử lại cùng _id
09:33:24  30.2s đơn giai-00406 chờ 20616 ms rồi thành công
09:33:34  40.0s hết giờ: 823 đơn — báo khách thành công 823, thất bại 0; số lần gặp lỗi 1
09:34:14  80.0s ĐỐI CHIẾU: MẤT 0 · TRÙNG 0 · BÁO SAI 0
ĐẠT: không mất, không trùng, không báo sai.`, { sm: true, hl: [4, 6, 8, 9], title: 'terminal · CHE_DO=giai (split-brain · MongoDB 8.0)' })}
${box('Honest trade-off', 'Throughput was <b>823 orders</b> (vs. 1,423 naive) and one order waited <b>20.6 s</b> — the honest price of waiting for majority replication instead of losing 478 orders.', 'lam')}`,
  },

  {
    t: 'Solution under primary crash: 0 / 0 / 0 (ĐẠT)',
    body: `
${term(`09:34:40 đã GIẾT r1
09:34:55 đã BẬT LẠI r1
09:34:30   0.0s CHE_DO=giai: đặt đơn trong 40s
09:34:55  24.7s lỗi đầu: MongoServerSelectionError Socket 'connect' timed out after 5000ms
                (connectTimeoutMS: 5000) ⇒ thử lại cùng _id
09:34:55  25.3s đơn giai2-00409 chờ 15574 ms rồi thành công
09:35:10  40.0s hết giờ: 1029 đơn — báo khách thành công 1029, thất bại 0; số lần gặp lỗi 1
09:35:40  70.0s ĐỐI CHIẾU: MẤT 0 · TRÙNG 0 · BÁO SAI 0
ĐẠT: không mất, không trùng, không báo sai.`, { sm: true, hl: [4, 6, 8, 9], title: 'terminal · CHE_DO=giai · NHAN=giai2 (primary kill · MongoDB 8.0)' })}
${bang(
  ['Real MongoDB 8.0 run', 'Orders', 'First error', 'Max wait', 'LOST / DUP / WRONG'],
  [
    ['Naive · split-brain', '1,423', '0 (silent!)', '10,175 ms', '<span class="do">478 / 0 / 0 (FAIL)</span>'],
    ['Solution · split-brain', '823', '1 (step-down)', '20,616 ms', '<span class="xanh">0 / 0 / 0 (PASS)</span>'],
    ['Solution · primary kill', '1,029', '1 (5 s timeout)', '15,574 ms', '<span class="xanh">0 / 0 / 0 (PASS)</span>'],
  ],
  { crit: true, co: 18, cap: 'All three real MongoDB 8.0 chaos runs compared' },
)}`,
  },

  {
    t: 'Your lab tasks & grading rubric (10 points)',
    body: `
${two(
  cot(
    '<p style="margin:0;font-size:21px"><b>Lab workflow</b></p>',
    `<div style="zoom:0.88">${steps([
      `Copy ${c('lab7-ngay-tho.mjs')} → ${c('lab7-cua-ban.mjs')}; edit only ${c('URI')} &amp; ${c('datDon')}.`,
      `Run <b>split-brain</b>: ${c('cat-mang r1')} at 10 s, ${c('noi-mang r1')} at +20 s.`,
      `Run <b>crash</b>: ${c('NHAN=giet')}, ${c('giet')} at 10 s, ${c('bat r1')} at +15 s.`,
      'Repeat each scenario <b>3×</b>; record the 3 counts &amp; longest wait.',
      'Write a <b>half-page incident note</b>: timeline + which line fixes each bug.',
    ])}</div>`,
  ),
  bang(
    ['Pts', 'Rubric criterion (10 points total)'],
    [
      ['3', '<b>0 LOST</b> in all 6 runs (2 scenarios × 3). Any lost order = 0 pts.'],
      ['2', '<b>0 DUPLICATE</b> by structure (unique key), not luck.'],
      ['1', '<b>0 WRONGLY REPORTED</b>: told “failed” ⇒ really absent.'],
      ['1', 'Bounded socket/op timeout + deadline so no request hangs forever.'],
      ['1', 'Retries only “unknown” errors (not validation/duplicates blindly).'],
      ['2', 'Incident note: partition → w:1 → election → rollback + fixes.'],
    ],
    { crit: true, co: 17 },
  ),
)}
${term(`# Split-brain (10 s: bash hon-loan.sh cat-mang r1 · +20 s: noi-mang r1)
$ docker compose -p mgo-rs run --rm -e CHE_DO=cua-ban -e GIAY=40 -e CHO=40 app node lab7.mjs
# Primary crash: add -e NHAN=giet (10 s: bash hon-loan.sh giet · +15 s: bat r1)`, { sm: true, title: 'terminal · run lab7-cua-ban.mjs (repeat 3× per scenario)' })}`,
  },

  {
    t: 'Defend your design: 5 reviewer questions',
    body: `
${bang(
  ['Reviewer question', 'Strong engineering answer'],
  [
    [`Why isn’t ${c('retryWrites=true')} alone enough?`, `The driver retries only <b>once</b> on select transient errors — it cannot prevent ${c('w: 1')} rollbacks or bridge a 10–20 s election.`],
    ['Order waited 20 s — UX &amp; 60 s HTTP status?', `Show a “Processing…” state (disable re-submit); if the 60 s deadline expires, return <b>503</b>/<b>504</b> + ${c('Retry-After')} with the same key.`],
    ['Why must the <em>client</em> generate the order ID?', 'If the server creates the ID, a client retry after a timeout mints a second ID ⇒ <b>duplicate order</b>.'],
    [`Why not keep ${c('w: 1')} &amp; replay rollback files?`, 'Manual ops delay, broken stock/ordering invariants, and customers already received conflicting responses.'],
    ['What changes with a payment gateway?', 'Send the same <b>idempotency key</b> to the gateway too; coordinate DB + payment via an outbox or saga so neither double-charges.'],
  ],
  { crit: true, co: 18 },
)}
${box('How to defend in a code review', 'Tie every answer back to the <b>4 pillars</b>: majority durability (no silent rollback), client-chosen idempotency keys (no duplicates), bounded timeouts (no hangs), and retrying only unknown outcomes.', 'lam')}`,
  },

  {
    t: 'In production & your course project (Milestone 7)',
    body: `
${layers([
  { t: 'Client / Browser', s: 'sends Idempotency-Key', mau: '#336791', ben: 'same order key across retries' },
  { t: 'API & Retry Loop', s: 'backoff + 60 s deadline', mau: '#e08a1e', ben: 'E11000 = already saved' },
  { t: 'MongoDB Driver', s: 'w:majority · 5 s timeouts', mau: '#b85a2b', ben: 'fails fast on dead sockets' },
  { t: 'Replica Set (rs1)', s: 'majority commit + election', mau: '#2f7d4f', ben: 'survives node loss &amp; split-brain' },
], { bh: 56, gap: 28, fs: 20, mui: ['HTTP POST', 'insertOne(_id)', 'majority ack'] })}
${two(
  box('Course project — Milestone 7', `Put this harness in front of your own <b>create</b> endpoint, break the cluster with ${c('hon-loan.sh')}, and report the 3 counts. Spring Boot? Same 4 ideas in <b>Lesson 8.4</b>.`, 'xanh'),
  box('Real-world split-brain', 'Two leaders accepting writes is a classic distributed-systems hazard — read <b>Distributed Systems 3.2</b> (featuring <b>GitHub 2018</b> as a case study).', 'lam'),
)}`,
  },

  {
    t: 'Key terms to remember',
    body: `
${icards([
  [icoSplit, 'Split-brain', 'Two members briefly act as primary (isolated old primary until step-down); minority writes roll back.'],
  [icoFile, 'Rollback file', `${c('rollback/<uuid>/')}<br>${c('removed.<time>.bson')} on the old primary: writes undone after failover.`],
  [icoKey, 'Idempotent create', `Creating with a client-chosen unique key (${c('_id')}) so retries yield one doc &amp; ${c('E11000')} = done.`],
], 3, { fs: 18 })}
${icards([
  [icoHelp, 'Unknown outcome', 'Network error, timeout, or step-down during a write: the write may or may not have been applied on the server.'],
  [icoFlame, 'Chaos test', 'Breaking a running system on purpose under live load (network cut, process kill) and verifying invariants afterwards.'],
], 2, { fs: 19 })}
${box('Connect the five terms', `A <b>chaos test</b> triggers <b>split-brain</b>, producing <b>rollback files</b> unless you pair ${c('w: majority')} with <b>idempotent creates</b> and retries on <b>unknown outcomes</b>.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>In the naive split-brain run, why did the app log <b>0 errors</b> even though <b>478 orders</b> were lost?</li>
<li>When ${c('datDon')} catches ${c('E11000')} on a retry, why does it return <b>true</b> instead of <b>false</b>?</li>
<li>Which two URI timeouts keep a silently dead socket or vanished host from stalling a write for &gt; 30 s?</li>
</ol>
${box('Answers', `1) <b>w: 1</b> let the isolated r1 acknowledge writes locally; they rolled back to ${c('removed.*.bson')} only after r1 rejoined. 2) ${c('_id = maDon')} is unique per order, so ${c('E11000')} proves an earlier attempt already saved it. 3) ${c('socketTimeoutMS')} and ${c('connectTimeoutMS')} (paired with ${c('serverSelectionTimeoutMS')}).`, 'xanh')}`,
  },

  {
    t: 'Summary & next steps',
    to: true,
    giua: true,
    body: `
<ul>
<li>Naive ${c('w: 1')} under split-brain lost <b>478 / 1,423</b> confirmed orders with <b>0 app errors</b></li>
<li>Four pillars: ${c('w: "majority"')} · ${c('_id = maDon')} (${c('E11000')} = done) · <b>retry unknown errors</b> with backoff · <b>bounded timeouts</b></li>
<li>Proven on MongoDB 8.0: <b>0 LOST · 0 DUPLICATE · 0 WRONGLY REPORTED</b> under both split-brain and primary kill</li>
<li>Always chaos-test under load and reconcile with ${c('readConcern: "majority"')}</li>
</ul>
${box('Next up', 'Run this harness on your <b>Milestone 7</b> create endpoint · Deepen failover theory in <b>Distributed Systems 3.2</b> · Spring Data MongoDB version in <b>Lesson 8.4</b>.', 'lam')}`,
  },
]);
