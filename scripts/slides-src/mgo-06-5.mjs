/**
 * mgo-06-5 — MongoDB · Chapter 6 · Lesson 6.5 "Lab: transfers and stock reservations that never go negative" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (lab6-thu.mjs, lab6-ngay-tho.mjs, lab6-giai.mjs — output chạy thật trên MongoDB 8.0).
 */
import { lamDeck, js, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-06-5',
  code: 'MGO 6.5',
  title: 'Lab: transfers & stock reservations that never go negative',
  sub: 'Conditional updates · transactions · unique-index idempotency · hot documents',
};

/* SVG 1: Double-tap flash sale — concurrent requests hitting one wallet and one stock item. */
const flashSaleSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs><marker id="mfs" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="270" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="141" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Tap #1 · Pay 200k</text>
  <text x="141" y="68" text-anchor="middle" font-size="16" fill="#555">maDon: DH7 (2 units)</text>
  <rect x="6" y="106" width="270" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="141" y="136" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Tap #2 · Double-tap!</text>
  <text x="141" y="162" text-anchor="middle" font-size="16" fill="#555">same maDon: DH7</text>
  <rect x="6" y="200" width="270" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="141" y="230" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">Shopper B · Buy 2</text>
  <text x="141" y="256" text-anchor="middle" font-size="16" fill="#555">maDon: DH8 (2 units)</text>
  <line x1="278" y1="48" x2="392" y2="75" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mfs)"/>
  <line x1="278" y1="142" x2="392" y2="95" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mfs)"/>
  <line x1="278" y1="142" x2="392" y2="195" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#mfs)"/>
  <line x1="278" y1="236" x2="392" y2="215" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#mfs)"/>
  <text x="335" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">t = 0 ms</text>
  <rect x="398" y="18" width="284" height="114" rx="12" fill="#fffaf5" stroke="#336791" stroke-width="2.5"/>
  <text x="540" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Wallet V05</text>
  <text x="540" y="80" text-anchor="middle" font-size="17" fill="#404040">starts with 200,000 đ</text>
  <text x="540" y="112" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">unguarded → −200,000 đ</text>
  <rect x="398" y="154" width="284" height="114" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="540" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">Stock K1</text>
  <text x="540" y="216" text-anchor="middle" font-size="17" fill="#404040">starts with 2 units</text>
  <text x="540" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">unguarded → −4 units</text>
  <line x1="684" y1="143" x2="762" y2="143" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mfs)"/>
  <rect x="768" y="18" width="336" height="250" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="936" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Without Concurrency Safety</text>
  <text x="790" y="96" font-size="18" fill="#404040">• Charged twice for DH7</text>
  <text x="790" y="134" font-size="18" fill="#404040">• Wallet balance goes negative</text>
  <text x="790" y="172" font-size="18" fill="#404040">• Oversold the last 2 items</text>
  <text x="790" y="210" font-size="18" fill="#404040">• Money created out of thin air</text>
  <text x="790" y="248" font-size="17" font-weight="700" fill="#a52a1d">DB ≠ what shoppers were told</text>
</svg>`;

/* SVG 2: Lost update interleaving in naive chuyenTien. */
const lostUpdateSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="mlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="10" y="66" font-size="19" font-weight="800" fill="#245077">Transfer A</text>
  <text x="10" y="90" font-size="16" fill="#555">(send 400k)</text>
  <text x="10" y="156" font-size="19" font-weight="800" fill="#9a4a12">Transfer B</text>
  <text x="10" y="180" font-size="16" fill="#555">(send 300k)</text>
  <rect x="135" y="22" width="235" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="252" y="50" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">1. findOne(V00)</text>
  <text x="252" y="74" text-anchor="middle" font-size="16" fill="#404040">reads du = 1,000k</text>
  <rect x="260" y="122" width="235" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="377" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">2. findOne(V00)</text>
  <text x="377" y="174" text-anchor="middle" font-size="16" fill="#404040">also reads du = 1,000k</text>
  <line x1="372" y1="56" x2="532" y2="56" stroke="#336791" stroke-width="2.5" marker-end="url(#mlu)"/>
  <rect x="538" y="22" width="240" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="658" y="50" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">3. $set du = 600k</text>
  <text x="658" y="74" text-anchor="middle" font-size="16" fill="#404040">credits receiver +400k</text>
  <line x1="497" y1="156" x2="622" y2="156" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#mlu)"/>
  <rect x="628" y="122" width="248" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="752" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">4. $set du = 700k</text>
  <text x="752" y="174" text-anchor="middle" font-size="16" fill="#a52a1d">overwrites A! (+400k free)</text>
  <rect x="900" y="34" width="204" height="144" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1002" y="70" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Lost Update</text>
  <text x="1002" y="104" text-anchor="middle" font-size="17" fill="#404040">700k sent out,</text>
  <text x="1002" y="130" text-anchor="middle" font-size="17" fill="#404040">only 300k deducted.</text>
  <text x="1002" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">+400k created!</text>
</svg>`;

/* SVG 3: Four visual damage tiles from the naive run. */
const naiveShockSvg = () => {
  const tiles = [
    ['26.35M đ', 'Money created', '+6.35M above 20M', '#c0392b'],
    ['12 wallets &lt; 0', 'Deeply negative', 'worst V08 = −4.85M', '#c0392b'],
    ['5 / 5 SKUs &lt; 0', 'Oversold stock', 'K1=−51 … K5=−81', '#b85a2b'],
    ['349 "ok"', 'Duplicates applied', '235/200 · 114/97', '#b85a2b'],
  ];
  const bw = 260, gap = 22;
  let s = `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">`;
  tiles.forEach(([big, title, sub, col], i) => {
    const x = i * (bw + gap);
    s += `<rect x="${x + 2}" y="8" width="${bw - 4}" height="148" rx="12" fill="#fdf0ee" stroke="${col}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="58" text-anchor="middle" font-size="28" font-weight="800" fill="${col}">${big}</text>`;
    s += `<text x="${x + bw / 2}" y="96" text-anchor="middle" font-size="19" font-weight="700" fill="#262626">${title}</text>`;
    s += `<text x="${x + bw / 2}" y="128" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
  });
  return s + '</svg>';
};

/* SVG 4: Two concurrent copies of the same maGD colliding on the unique index inserted FIRST. */
const dedupFirstSvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs><marker id="mdf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="8" y="64" font-size="20" font-weight="800" fill="#1f6b40">Copy A</text>
  <text x="8" y="90" font-size="16" fill="#555">maGD: GD42</text>
  <rect x="140" y="20" width="250" height="92" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="265" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. insertOne(GD42)</text>
  <text x="265" y="84" text-anchor="middle" font-size="16" fill="#404040">claims unique key first</text>
  <line x1="392" y1="66" x2="438" y2="66" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mdf)"/>
  <rect x="444" y="20" width="286" height="92" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="587" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. $gte debit &amp; credit</text>
  <text x="587" y="84" text-anchor="middle" font-size="16" fill="#404040">inside snapshot transaction</text>
  <line x1="732" y1="66" x2="778" y2="66" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mdf)"/>
  <rect x="784" y="20" width="320" height="92" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="944" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. COMMIT → 'ok'</text>
  <text x="944" y="84" text-anchor="middle" font-size="16" fill="#404040">GD42 saved in unique index</text>
  <line x1="265" y1="114" x2="265" y2="176" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#mdf)"/>
  <rect x="280" y="130" width="232" height="32" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="396" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">unique index conflict</text>
  <text x="8" y="224" font-size="20" font-weight="800" fill="#a52a1d">Copy B</text>
  <text x="8" y="250" font-size="16" fill="#555">same GD42</text>
  <rect x="140" y="182" width="250" height="92" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="265" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">1. insertOne(GD42)</text>
  <text x="265" y="246" text-anchor="middle" font-size="16" fill="#404040">WriteConflict on key</text>
  <line x1="392" y1="228" x2="438" y2="228" stroke="#e08a1e" stroke-width="3" marker-end="url(#mdf)"/>
  <rect x="444" y="182" width="286" height="92" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="587" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">withTransaction retries</text>
  <text x="587" y="246" text-anchor="middle" font-size="16" fill="#404040">waits until Copy A finishes</text>
  <line x1="732" y1="228" x2="778" y2="228" stroke="#c0392b" stroke-width="3" marker-end="url(#mdf)"/>
  <rect x="784" y="182" width="320" height="92" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="944" y="216" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">E11000 → 'trung'</text>
  <text x="944" y="246" text-anchor="middle" font-size="16" fill="#404040">never touched stock or wallets</text>
</svg>`;

/* SVG 5: Hot SHOP document queue vs append-only ledger. */
const hotDocSvg = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs><marker id="mhd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="6" width="536" height="280" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="272" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Current: One Hot SHOP Document</text>
  <rect x="22" y="62" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="80" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #1</text>
  <rect x="22" y="122" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="80" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #2</text>
  <rect x="22" y="182" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="80" y="210" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #3</text>
  <line x1="140" y1="84" x2="198" y2="128" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mhd)"/>
  <line x1="140" y1="144" x2="198" y2="144" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mhd)"/>
  <line x1="140" y1="204" x2="198" y2="160" stroke="#c0392b" stroke-width="2.5" marker-end="url(#mhd)"/>
  <rect x="204" y="96" width="176" height="96" rx="10" fill="#fff7ef" stroke="#c0392b" stroke-width="3"/>
  <text x="292" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">_id: 'SHOP'</text>
  <text x="292" y="164" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">$inc: { du }</text>
  <text x="458" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">WriteConflict</text>
  <text x="458" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">retry loop</text>
  <text x="458" y="178" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3,351 runs!</text>
  <text x="272" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Lesson 6.1: a hot document is a queue</text>

  <rect x="570" y="6" width="536" height="280" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="838" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Advanced: Append-Only Ledger</text>
  <rect x="588" y="62" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="646" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #1</text>
  <rect x="588" y="122" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="646" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #2</text>
  <rect x="588" y="182" width="116" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="646" y="210" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Order #3</text>
  <line x1="706" y1="84" x2="754" y2="84" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mhd)"/>
  <line x1="706" y1="144" x2="754" y2="144" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mhd)"/>
  <line x1="706" y1="204" x2="754" y2="204" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#mhd)"/>
  <rect x="760" y="62" width="204" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="862" y="90" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">{ don: 1, +200k }</text>
  <rect x="760" y="122" width="204" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="862" y="150" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">{ don: 2, +100k }</text>
  <rect x="760" y="182" width="204" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="862" y="210" text-anchor="middle" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">{ don: 3, +300k }</text>
  <text x="1032" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Zero lock</text>
  <text x="1032" y="148" text-anchor="middle" font-size="17" fill="#404040">Sum via</text>
  <text x="1032" y="178" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">aggregate</text>
  <text x="838" y="264" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">One doc per order → no shared write bottleneck</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoWallet = iconSvg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4"/><path d="M2 9h20"/>', '#336791');
const icoBox = iconSvg('<path d="M12 2L3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5"/><path d="M12 12v10"/>', '#e08a1e');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoKey = iconSvg('<circle cx="8" cy="12" r="4"/><path d="M12 12h9"/><path d="M18 12v3"/><path d="M21 12v2"/>', '#336791');
const icoFlame = iconSvg('<path d="M12 2c3 4 6 6.5 6 11a6 6 0 1 1-12 0c0-2.5 1.5-4.5 3-6 0 2 1.5 3 2.5 3C11.5 7 12 4.5 12 2z"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 6 — Transactions and…', bai: '6.5' }, [
  {
    cover: true,
    t: 'Lab: transfers &amp; stock<br>reservations that never<br>go negative',
    sub: '354 concurrent requests, 20% duplicates —<br>five invariants that must hold every time.',
  },

  {
    t: 'What you will build in this lab',
    body: `
<p style="margin:0;font-size:22px">A mini e-wallet and online shop stress-tested under heavy concurrency — the backend core of every wallet, ticketing, and booking system.</p>
${icards([
  [icoWallet, '20 Wallets + SHOP', 'Wallets <b>V00…V19</b> start with 1,000,000 đ each; <b>SHOP</b> starts at 0 đ. Total money = <b>20,000,000 đ</b>.'],
  [icoBox, '5 Products (K1…K5)', 'Each product starts with <b>20 units</b> in stock at <b>100,000 đ</b> per unit. Orders reserve multiple items at once.'],
  [icoBolt, '354 Concurrent Requests', '200 transfers + 100 orders fired at the <b>exact same time</b> — ~20% sent twice (double-tap / timeout retry).'],
  [icoShield, '5 Strict Invariants', 'Take the naive code from <b>0/5</b> to <b>5/5</b> across three consecutive runs — books and stock exactly right.'],
], 2, { fs: 20 })}
${box('Real-world relevance', 'Every time two shoppers grab the last seat or a user double-taps “Pay”, your backend runs this exact pattern.', 'lam')}`,
  },

  {
    t: 'Everyday example first: double-tap at a flash sale',
    body: `
${flashSaleSvg()}
<p style="margin:0;font-size:21px">When requests arrive at the same millisecond, reading a value and writing it back in separate steps lets them <b>race past every check</b>.</p>
${two(
  box('What breaks without guards', 'A double-tap charges twice, balances drop below zero, and the last 2 items are oversold 3× (down to −4 units).', 'do2'),
  box('What our lab guarantees', 'Every request is <b>all-or-nothing</b>, applies <b>at most once</b>, and never leaves a negative balance or stock.', 'xanh'),
)}`,
  },

  {
    t: 'Lab setup & the module contract',
    body: `
${flow([
  { t: 'lab6-thu.mjs', s: 'rebuilds DB + 354 reqs', mau: '#336791' },
  { t: 'chuanBi(db)', s: 'optional · indexes', mau: '#e08a1e' },
  { t: 'Your module', s: 'chuyenTien &amp; datHang', mau: '#2f7d4f' },
  { t: '5 Invariants', s: 'replay &amp; verify DB', mau: '#b85a2b' },
], { h: 118, fs: 21 })}
${bang(['Export / Rule', 'Signature &amp; Purpose', 'Details'], [
  [c('chuanBi(db)'), 'Optional hook called once after seeding', 'Create unique indexes here before load starts'],
  [c('chuyenTien'), `${c('(ctx, { maGD, tu, den, tien })')}`, 'Move <b>tien</b> from wallet <b>tu</b> to wallet <b>den</b>'],
  [c('datHang'), `${c('(ctx, { maDon, khach, mon })')}`, 'Reserve <b>[{ sp, sl }]</b>, pay <b>sl × 100,000</b> to <b>SHOP</b>'],
  ['Return value', `${c("'ok'")} · ${c("'thieu-tien'")} · ${c("'het-hang'")} · ${c("'trung'")}`, `${c('ctx = { client, db }')} · uncaught throw = ${c("'loi'")}`],
], { co: 18, crit: true })}
${box('Files in _demo/node (MongoDB 8.0 running)', `${c('lab6-thu.mjs')} (checker — do not edit) · ${c('lab6-ngay-tho.mjs')} (naive) · ${c('lab6-giai.mjs')} (solution).<br>Create ${c('lab6-cua-ban.mjs')} and run ${c('node lab6-thu.mjs ./lab6-cua-ban.mjs')}.`, 'lam')}`,
  },

  {
    t: 'Inside the load generator & the 5 invariants',
    body: `
${two(
  box('Deterministic concurrency (lab6-thu.mjs)', `Rebuilds DB ${c('lab6')} every run. Fixed LCG seed (${c('20261124')}) generates 200 transfers + 100 orders + ~20% duplicates = <b>354 requests</b>, shuffled and fired together via ${c('Promise.all')}.`, 'lam'),
  box('Replay verification', `Collects every return code, then replays only the ${c("'ok'")} requests from the initial state to compute expected wallets (${c('duKyVong')}) and stock (${c('tonKyVong')}) and diffs the live DB.`, 'xanh'),
)}
${bang(['#', 'Invariant checked', 'What it proves'], [
  ['1', 'Total money === <b>20,000,000 đ</b>', 'No money created out of thin air or lost mid-transfer'],
  ['2', `Every wallet ${c('du >= 0')}`, 'No customer spends more than their real balance'],
  ['3', `Every SKU ${c('ton >= 0')}`, 'No product is ever oversold below zero'],
  ['4', `Each ${c('maGD')} / ${c('maDon')} answered ${c("'ok'")} <b>once</b>`, 'Double-taps and retries never apply a request twice'],
  ['5', `Live DB matches replay of ${c("'ok'")} calls`, 'Database state matches exactly what clients were told'],
], { co: 19, crit: true })}`,
  },

  {
    t: 'Naive chuyenTien: the lost-update trap',
    body: `
${js(`// lab6-ngay-tho.mjs — read → check → write, NO transaction, NO dedup
export async function chuyenTien({ db }, { maGD, tu, den, tien }) {
  const a = await db.collection('vi').findOne({ _id: tu });
  if (a.du < tien) return 'thieu-tien';
  await db.collection('vi').updateOne({ _id: tu }, { $set: { du: a.du - tien } });
  const b = await db.collection('vi').findOne({ _id: den });
  await db.collection('vi').updateOne({ _id: den }, { $set: { du: b.du + tien } });
  await db.collection('giaoDich').insertOne({ maGD, tu, den, tien });
  return 'ok';
}`, { sm: true, hl: [3, 5, 6, 7] })}
${lostUpdateSvg()}`,
  },

  {
    t: 'Naive datHang: check-then-act & partial writes',
    body: `
${js(`export async function datHang({ db }, { maDon, khach, mon }) {
  for (const m of mon) {
    const k = await db.collection('kho').findOne({ _id: m.sp });
    if (k.ton < m.sl) return 'het-hang';
  }
  const tien = mon.reduce((s, m) => s + m.sl * 100000, 0);
  const v = await db.collection('vi').findOne({ _id: khach });
  if (v.du < tien) return 'thieu-tien';
  for (const m of mon) await db.collection('kho').updateOne({ _id: m.sp }, { $inc: { ton: -m.sl } });
  await db.collection('vi').updateOne({ _id: khach }, { $inc: { du: -tien } });
  await db.collection('vi').updateOne({ _id: 'SHOP' }, { $inc: { du: tien } });
  await db.collection('don').insertOne({ maDon, khach, mon, tien });
  return 'ok';
}`, { sm: true, hl: [3, 4, 7, 8, 9] })}
${two(
  box('Check-then-act race', `All concurrent orders read ${c('ton = 20')} before any ${c('$inc')} runs — every one passes the check and drives stock deeply negative.`, 'do2'),
  box('No transaction, no dedup', `Even if ${c('$inc')} avoids lost updates, checking then writing without a transaction or unique key allows double-orders and negative balances.`, 'do2'),
)}`,
  },

  {
    t: 'Running the naive code: 0/5 invariants pass',
    body: `
${term(`$ node node/lab6-thu.mjs ./lab6-ngay-tho.mjs
354 yêu cầu đồng thời trong 1760 ms: {"ok":349,"thieu-tien":1,"het-hang":4}
❌ tổng tiền giữ nguyên 20.000.000      tổng = 26350000
❌ không ví nào âm                      V00=-1200000 V01=-2300000 … V08=-4850000 … V19=-500000
❌ không mã hàng nào âm                 K1=-51 K2=-72 K3=-58 K4=-74 K5=-81
❌ mỗi mã GD/mã đơn được báo ok đúng MỘT lần  chuyển ok 235 lần / 200 mã, đơn ok 114 lần / 97 mã
❌ DB khớp đúng các yêu cầu báo ok      lệch ví: 21, lệch kho: 5
ĐẠT 0/5 bất biến`, { sm: true, hl: [3, 8] })}
${naiveShockSvg()}
${box('Total collapse', 'Every single invariant broke: millions created out of nothing, 12 negative wallets, all 5 SKUs negative, duplicates approved twice, and 21 wallets off from what clients were told.', 'do2')}`,
  },

  {
    t: 'Diagnosing 0/5: map each failure to Chapter 6',
    body: `
<p style="margin:0;font-size:21px">Before writing any fix, Task 1 asks you to pinpoint the exact naive line and Chapter 6 lesson behind every broken invariant:</p>
${bang(['Broken invariant', 'Naive code responsible', 'Chapter 6 lesson'], [
  ['1 · Total ≠ 20,000,000', `${c('findOne')} then ${c('$set')} in ${c('chuyenTien')} (lost updates)`, '<b>6.1</b> Atomic single-doc operators'],
  ['2 · Wallets &lt; 0', `Separate ${c('if (du < tien)')} check before write`, `<b>6.1</b> Conditional update (${c('$gte')})`],
  ['3 · Stock &lt; 0', `Looping ${c('findOne(kho)')} before ${c('$inc')}`, '<b>6.1 + 6.2</b> Conditional + txn'],
  ['4 · Duplicate "ok"', `Plain ${c('insertOne')} with no unique index`, '<b>6.3</b> Unique-index idempotency'],
  ['5 · DB ≠ "ok" replay', `Lost updates + non-atomic multi-doc writes`, '<b>6.2–6.4</b> ACID txn &amp; concerns'],
], { co: 18, crit: true })}
${box('Write this into LAB6.md', 'A real postmortem starts with root causes, not blind guesses. Naming the exact line ensures your fix closes every hole.', 'lam')}`,
  },

  {
    t: 'Four layers of the bulletproof solution',
    body: `
${layers([
  { t: '1 · Unique Index', s: 'maGD &amp; maDon inserted FIRST', mau: '#2f7d4f', ben: 'Lesson 6.3 · E11000 blocks duplicates' },
  { t: '2 · Conditional Update', s: '$gte in filter + $inc', mau: '#336791', ben: 'Lesson 6.1 · check modifiedCount === 1' },
  { t: '3 · Single Transaction', s: 'withTransaction + { session }', mau: '#e08a1e', ben: 'Lesson 6.2 · atomic; TuChoi aborts' },
  { t: '4 · Snapshot + Majority', s: 'explicit read/write concerns', mau: '#b85a2b', ben: 'Lesson 6.4 · survives retries &amp; failovers' },
], { bh: 68, gap: 26, fs: 21, mui: ['guards', 'inside', 'committed with'] })}
${box('One file, three core ideas', 'Every write of one request runs inside one transaction, checks live inside conditional filters, and deduplication lives in a unique index inserted first.', 'xanh')}`,
  },

  {
    t: 'Solution (1/2): unique indexes & transaction wrapper',
    body: `
${js(`export async function chuanBi(db) {
  await db.collection('giaoDich').createIndex({ maGD: 1 }, { unique: true });
  await db.collection('don').createIndex({ maDon: 1 }, { unique: true });
}`, { sm: true, hl: [2, 3] })}
${js(`export const thongKe = { lanChay: 0 };
class TuChoi extends Error {} // business refusal: abort, DO NOT retry
async function trongTransaction(client, viec) {
  const session = client.startSession();
  try {
    await session.withTransaction(async () => { thongKe.lanChay++; await viec(session); },
      { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } });
    return 'ok';
  } catch (e) {
    if (e instanceof TuChoi) return e.message;
    if (e.code === 11000) return 'trung';
    throw e;
  } finally { await session.endSession(); }
}`, { sm: true, hl: [2, 6, 7, 10, 11] })}
${box('', `<b>TuChoi</b> aborts cleanly with no retry · <b>E11000</b> returns ${c("'trung'")} · unknown errors re-throw instead of hiding.`, 'xanh')}`,
  },

  {
    t: 'Solution (2/2): chuyenTien & datHang',
    body: `
${js(`export function chuyenTien({ client, db }, { maGD, tu, den, tien }) {
  return trongTransaction(client, async (session) => {
    await db.collection('giaoDich').insertOne({ maGD, tu, den, tien, luc: new Date() }, { session });
    const r = await db.collection('vi').updateOne(
      { _id: tu, du: { $gte: tien } }, { $inc: { du: -tien } }, { session });
    if (r.modifiedCount !== 1) throw new TuChoi('thieu-tien');
    await db.collection('vi').updateOne({ _id: den }, { $inc: { du: tien } }, { session });
  }); }`, { sm: true, hl: [3, 4, 5, 6] })}
${js(`export function datHang({ client, db }, { maDon, khach, mon }) {
  const tien = mon.reduce((s, m) => s + m.sl * 100000, 0);
  return trongTransaction(client, async (session) => {
    await db.collection('don').insertOne({ maDon, khach, mon, tien, luc: new Date() }, { session });
    for (const m of mon) {
      const r = await db.collection('kho').updateOne({ _id: m.sp, ton: { $gte: m.sl } },
        { $inc: { ton: -m.sl } }, { session });
      if (r.modifiedCount !== 1) throw new TuChoi('het-hang'); }
    const v = await db.collection('vi').updateOne(
      { _id: khach, du: { $gte: tien } }, { $inc: { du: -tien } }, { session });
    if (v.modifiedCount !== 1) throw new TuChoi('thieu-tien');
    await db.collection('vi').updateOne({ _id: 'SHOP' }, { $inc: { du: tien } }, { session });
  }); }`, { sm: true, hl: [4, 6, 7, 9, 10] })}`,
  },

  {
    t: 'Why insert the idempotency record FIRST?',
    body: `
${dedupFirstSvg()}
${two(
  box('If inserted LAST (worse)', 'A duplicate fights for stock and wallet locks first — creating extra WriteConflicts and even passing stock checks before finally failing.', 'do2'),
  box('What if Copy A is refused?', `${c('TuChoi')} aborts Copy A’s transaction, leaving <b>no record</b> in ${c('giaoDich')} or ${c('don')} — so the client can legitimately retry later after topping up.`, 'xanh'),
)}`,
  },

  {
    t: 'Running the solution: 5/5 invariants pass!',
    body: `
${term(`$ node node/lab6-thu.mjs ./lab6-giai.mjs
354 yêu cầu đồng thời trong 2582 ms: {"thieu-tien":66,"ok":187,"het-hang":58,"trung":43}
  hàm trong transaction đã chạy 3351 lần (gồm các lần withTransaction tự thử lại)
✅ tổng tiền giữ nguyên 20.000.000            tổng = 20000000
✅ không ví nào âm                            ok
✅ không mã hàng nào âm                       K1=0 K2=1 K3=7 K4=0 K5=0
✅ mỗi mã GD/mã đơn được báo ok đúng MỘT lần  chuyển ok 157 lần / 157 mã, đơn ok 30 lần / 30 mã
✅ DB khớp đúng các yêu cầu báo ok            lệch ví: 0, lệch kho: 0
ĐẠT 5/5 bất biến`, { sm: true, hl: [3, 9] })}
${bang(['Metric', 'lab6-ngay-tho.mjs', 'lab6-giai.mjs'], [
  ['354 requests runtime', '1,760 ms (no retries)', '2,582 ms (<b>3,351</b> callback runs)'],
  ['Total money', '<span class="do">26,350,000 đ</span>', '<span class="xanh">20,000,000 đ</span>'],
  ['Lowest wallet / SKU', '<span class="do">V08 = −4.85M · K5 = −81</span>', '<span class="xanh">all ≥ 0 · K1=0 K2=1 K3=7 K4=0 K5=0</span>'],
  ['Invariants passed', '<span class="do">0 / 5 (21 wallets off)</span>', '<span class="xanh">5 / 5 (0 wallets, 0 SKUs off)</span>'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Why 3,351 callback runs? The hot SHOP document',
    body: `
${hotDocSvg()}
${box('Three advanced challenges to level up', `<b>1.</b> Remove the hot ${c('SHOP')} wallet by writing to an <b>append-only ledger</b> (one doc per order, summed by aggregation) and re-measure ${c('lanChay')}. <b>2.</b> Make ${c("'trung'")} return the <i>original</i> outcome. <b>3.</b> Add a <b>6th invariant</b>: ledger sum equals every wallet’s balance change.`, 'lam')}`,
  },

  {
    t: 'Common traps (1/2): dedup & missing sessions',
    body: `
${vsd(
  `${js(`// −2 pts: TOCTOU race!
if (await don.findOne({ maDon }))
  return 'trung';
await don.insertOne({ maDon, ... });`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Two concurrent copies both see <b>null</b> and both proceed.</p>`,
  `${js(`// Unique index + insert FIRST in txn
await don.insertOne(
  { maDon, ... }, { session });
// catch: if (e.code === 11000) return 'trung';`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">The database enforces uniqueness atomically — zero race.</p>`,
  '✗ Trap 1: findOne before insertOne (−2 pts)',
  '✓ Unique index inside the transaction',
)}
${vsd(
  `${js(`// −2 pts: forgot { session }!
await db.collection('vi').updateOne(
  { _id: 'SHOP' }, { $inc: { du: tien } });`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Runs <b>outside</b> the transaction! Never rolls back on abort — may pass 5/5 by luck, fails code review.</p>`,
  `${js(`// Pass { session } to EVERY operation
await db.collection('vi').updateOne(
  { _id: 'SHOP' }, { $inc: { du: tien } },
  { session });`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Every read and write joins the same atomic snapshot.</p>`,
  '✗ Trap 2: missing { session } (−2 pts)',
  '✓ { session } on every call',
)}`,
  },

  {
    t: 'Common traps (2/2): side effects & error swallowing',
    body: `
${vsd(
  `${js(`// −1 pt: fires 3,351 times on retries!
await session.withTransaction(async () => {
  await viec(session);
  console.log('đã trừ tiền'); // or email!
});`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">${c('withTransaction')} re-runs the callback on WriteConflict — side effects repeat!</p>`,
  `${js(`// Keep callback pure (DB ops only)
await session.withTransaction(async () => {
  await viec(session);
});
console.log('đã trừ tiền'); // AFTER commit`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Log, charge external APIs, or send emails only after commit succeeds.</p>`,
  '✗ Trap 3: side effects in callback (−1 pt)',
  '✓ Side effects only AFTER commit',
)}
${vsd(
  `${js(`// −1 pt: hides real bugs & E11000!
} catch (e) {
  return 'thieu-tien';
}`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Swallows duplicate errors, typos, and network outages as “insufficient funds”.</p>`,
  `${js(`// Explicit business refusal class
} catch (e) {
  if (e instanceof TuChoi) return e.message;
  if (e.code === 11000) return 'trung';
  throw e;
}`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Only expected outcomes are caught; real faults surface fast.</p>`,
  '✗ Trap 4: catch-all returns thieu-tien (−1 pt)',
  '✓ Separate TuChoi, E11000, and real errors',
)}`,
  },

  {
    t: 'Tasks, grading rubric (10 pts) & project milestone',
    body: `
${two(
  cot(
    `<p style="margin:0;font-size:20px;font-weight:800;color:#245077">5 Tasks to complete</p>`,
    steps([
      `<b>Diagnose</b> naive file in ${c('LAB6.md')} (lines &amp; lessons)`,
      `<b>Implement</b> ${c('lab6-cua-ban.mjs')}<br>until checker prints ${c('ĐẠT 5/5')}`,
      `<b>Run 3× in a row</b> and paste all three outputs`,
      `<b>Count retries</b> (${c('thongKe')}) &amp; name the hot doc`,
      `<b>Trace duplicates</b> arriving at the same instant`,
    ]),
  ),
  cot(
    bang(['Rubric criterion', 'Pts'], [
      ['5/5 invariants in 3 consecutive runs; outputs pasted', '<b>3</b>'],
      [`Conditional updates (${c('$gte')} + ${c('modifiedCount')}), no read-then-write`, '<b>2</b>'],
      [`1 txn/req, ${c('{ session }')} everywhere, refusals abort without retry`, '<b>2</b>'],
      [`Dedup via unique index inside txn (not ${c('findOne')} before)`, '<b>2</b>'],
      [`${c('LAB6.md')}: diagnosis + retry count + duplicate walk-through`, '<b>1</b>'],
    ], { co: 17, crit: true }),
    box('Milestone 6 (mgo-moc-6)', `Apply this exact pattern (transaction + idempotency key + load script like ${c('lab6-thu.mjs')}) to the multi-doc operation in your own course project.`, 'lam'),
  ),
  'r46',
)}`,
  },

  {
    t: 'Defend your design: 5 reviewer questions',
    body: `
<p style="margin:0;font-size:20px">In code reviews and backend interviews, passing 5/5 is step one — be ready to defend <b>why</b> every piece is there:</p>
${bang(['Reviewer question', 'Engineering defense'], [
  [`Why not just ${c('{ du: { $gte: tien } }')} and skip the transaction?`, 'Guards one debit, NOT atomic debit+credit or multi-SKU order — partial failure breaks conservation of money.'],
  [`Refused (${c('thieu-tien')}), retried 1h later with same ${c('maGD')}?`, `Abort leaves <b>no record</b>, so the retry runs fresh and succeeds if topped up — usually what you want.`],
  [`Commit returns ${c('UnknownTransactionCommitResult')} — charged twice?`, `${c('withTransaction')} retries commit; a client retry with the same ${c('maGD')} hits the unique index (at-most-once).`],
  ['Callback ran 10× per request under load — what to change?', `Remove the hot ${c('SHOP')} wallet doc; credit via an <b>append-only ledger</b> summed by aggregation.`],
  [`Still correct with ${c('w: 1')} during a failover?`, `<b>No!</b> A ${c('w: 1')} commit on an old primary can roll back on failover after returning ${c("'ok'")} → need ${c("w: 'majority'")}.`],
], { co: 17, crit: true })}`,
  },

  {
    t: 'Key terms from this lab',
    body: `
${icards([
  [icoShield, 'Invariant', 'A property that must hold after every operation, regardless of how concurrent requests interleave (total money = 20M, stock ≥ 0).'],
  [icoKey, 'Idempotency key', `A client-chosen identifier (${c('maGD')}, ${c('maDon')}) that ensures a retried or double-tapped request applies <b>at most once</b>.`],
  [icoBolt, 'Load generator', `A test script (${c('lab6-thu.mjs')}) that fires hundreds of concurrent requests to expose hidden race conditions.`],
  [icoFlame, 'Hot document', `A single document (${c('SHOP')}) that most requests write to — turning parallel transactions into a retry queue.`],
], 2, { fs: 20 })}
${box('Going further: Distributed Systems 9.2', `When payment lives in a separate service, the same ${c('maGD')} pattern scales out as a cross-service <b>Idempotency Key</b> to prevent double charges across retries.`, 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why must the unique-index ${c('insertOne')} happen <b>first</b> inside the transaction, rather than checking with ${c('findOne')} beforehand?</li>
<li>Why did ${c('lab6-giai.mjs')} run its transaction callback <b>3,351 times</b> for only 354 requests, and how would you reduce that number?</li>
<li>What goes wrong if you forget ${c('{ session }')} on just one ${c('updateOne')} inside ${c('withTransaction')}?</li>
</ol>
${box('Answers', `1) ${c('findOne')} has a TOCTOU race where two concurrent copies both see null; inserting first inside the txn lets the unique index serialize duplicates and fail fast with ${c('E11000')} before touching stock/wallets. 2) Every order contends on the hot ${c('SHOP')} document; replace ${c('$inc')} on ${c('SHOP')} with an append-only ledger. 3) That write runs outside the transaction and will not roll back if the transaction aborts.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>Never <b>read → check → write</b> — put ${c('$gte')} inside conditional ${c('updateOne')}</li>
<li>Wrap every multi-document request in <b>one transaction</b> with ${c('snapshot')} / ${c('majority')} and ${c('{ session }')} on every call</li>
<li>Abort business refusals (${c('TuChoi')}) without retry; keep side effects <b>outside</b> the callback</li>
<li>Enforce idempotency by inserting a <b>unique key</b> (${c('maGD')}/${c('maDon')}) <b>first</b> inside the transaction (${c('E11000')} → ${c("'trung'")})</li>
<li>Watch for <b>hot documents</b> (${c('SHOP')}) — use an <b>append-only ledger</b> at scale</li>
</ul>
${box('Next step', `Get ${c('ĐẠT 5/5')} three times in a row in ${c('lab6-cua-ban.mjs')}, finish ${c('LAB6.md')}, and apply the pattern to <b>Milestone 6 (mgo-moc-6)</b>.`, 'lam')}`,
  },
]);
