/**
 * mgo-05-1 — MongoDB · Chapter 5 · Lesson 5.1 "Pipeline basics: $match, $project, $group, $sort"
 * Source: ngu-canh/bai-web.html (CT Shop & ch4.don real mongosh outputs on MongoDB 8.0).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-1',
  code: 'MGO 5.1',
  title: 'Pipeline basics: $match, $project, $group, $sort',
  sub: 'Build your first CT Shop reports — stages, accumulators & silent traps',
};

/* SVG 1: Everyday analogy — counting election votes mapped to pipeline stages. */
const electionFlow = () => {
  const boxes = [
    { x: 2, step: 'STEP 1', title: 'Drop invalid', sub: 'keep valid ballots', stage: '$match', col: '#336791', bg: '#eef4fa',
      ico: `<rect x="74" y="64" width="40" height="48" rx="4" fill="#fff" stroke="#336791" stroke-width="2.5"/>
            <path d="M84,88 L91,96 L105,79" fill="none" stroke="#2f7d4f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="124" y="68" width="36" height="44" rx="4" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2" stroke-dasharray="4 3"/>
            <path d="M135,83 L149,97 M149,83 L135,97" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>` },
    { x: 293, step: 'STEP 2', title: 'Pile & count', sub: '1 pile per candidate', stage: '$group', col: '#b85a2b', bg: '#fff7ef',
      ico: `<rect x="358" y="88" width="28" height="26" rx="3" fill="#e08a1e" opacity=".45" stroke="#b85a2b" stroke-width="2"/>
            <rect x="395" y="66" width="28" height="48" rx="3" fill="#e08a1e" opacity=".75" stroke="#b85a2b" stroke-width="2"/>
            <rect x="432" y="76" width="28" height="38" rx="3" fill="#e08a1e" opacity=".6" stroke="#b85a2b" stroke-width="2"/>
            <line x1="350" y1="114" x2="468" y2="114" stroke="#b85a2b" stroke-width="2.5"/>` },
    { x: 584, step: 'STEP 3', title: 'Rank top down', sub: 'highest to lowest', stage: '$sort', col: '#1f6b40', bg: '#f1f9f4',
      ico: `<rect x="652" y="68" width="100" height="12" rx="3" fill="#2f7d4f"/>
            <rect x="652" y="86" width="72" height="12" rx="3" fill="#2f7d4f" opacity=".72"/>
            <rect x="652" y="104" width="44" height="12" rx="3" fill="#2f7d4f" opacity=".45"/>` },
    { x: 875, step: 'STEP 4', title: 'Write board', sub: 'clean final shape', stage: '$project', col: '#336791', bg: '#eef4fa',
      ico: `<rect x="945" y="64" width="94" height="52" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
            <line x1="958" y1="81" x2="1026" y2="81" stroke="#336791" stroke-width="3" stroke-linecap="round"/>
            <line x1="958" y1="95" x2="1012" y2="95" stroke="#e08a1e" stroke-width="3" stroke-linecap="round"/>
            <line x1="958" y1="107" x2="998" y2="107" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round"/>` },
  ];
  let s = `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">` +
    `<defs><marker id="mE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  boxes.forEach((b, i) => {
    const cx = b.x + 116.5;
    s += `<rect x="${b.x}" y="12" width="233" height="240" rx="14" fill="${b.bg}" stroke="${b.col}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="${b.col}" letter-spacing="1">${b.step}</text>`;
    s += b.ico;
    s += `<text x="${cx}" y="148" text-anchor="middle" font-size="21" font-weight="800" fill="#262626">${b.title}</text>`;
    s += `<text x="${cx}" y="174" text-anchor="middle" font-size="16" fill="#555">${b.sub}</text>`;
    s += `<rect x="${cx - 82}" y="194" width="164" height="40" rx="8" fill="${b.col}"/>`;
    s += `<text x="${cx}" y="221" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">${b.stage}</text>`;
    if (i < 3) {
      s += `<line x1="${b.x + 238}" y1="132" x2="${b.x + 287}" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mE)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 2: Document stream funnel — 2,000 -> 903 -> 6 -> 6 reordered. */
const docFunnel = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs><marker id="mF" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Ribbons showing document count shrinking -->
  <polygon points="184,26 244,50 244,194 184,218" fill="#336791" opacity=".16"/>
  <polygon points="454,50 514,72 514,172 454,194" fill="#e08a1e" opacity=".18"/>
  <polygon points="724,72 780,72 780,172 724,172" fill="#2f7d4f" opacity=".16"/>
  <line x1="946" y1="122" x2="978" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mF)"/>
  <!-- Node 0: orders -->
  <rect x="4" y="20" width="180" height="204" rx="12" fill="#f5f5f5" stroke="#666" stroke-width="2.5"/>
  <text x="94" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#333" font-family="Menlo,monospace">orders</text>
  <text x="94" y="126" text-anchor="middle" font-size="24" font-weight="800" fill="#262626">2,000</text>
  <text x="94" y="156" text-anchor="middle" font-size="16" fill="#555">raw documents</text>
  <text x="94" y="182" text-anchor="middle" font-size="16" fill="#555">in collection</text>
  <!-- Node 1: $match -->
  <rect x="244" y="46" width="210" height="152" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="349" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#336791" font-family="Menlo,monospace">$match</text>
  <text x="349" y="114" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">status: 'PAID'</text>
  <text x="349" y="150" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">→ 903 docs</text>
  <text x="349" y="176" text-anchor="middle" font-size="16" fill="#555">drops 1,097</text>
  <!-- Node 2: $group -->
  <rect x="514" y="64" width="210" height="116" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="619" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">$group</text>
  <text x="619" y="126" text-anchor="middle" font-size="16" fill="#444">by $shipTo.city + sums</text>
  <text x="619" y="158" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">→ 6 docs</text>
  <!-- Node 3: $sort -->
  <rect x="780" y="64" width="166" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="863" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">$sort</text>
  <text x="863" y="126" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">doanhThu: -1</text>
  <text x="863" y="158" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">6 reordered</text>
  <!-- Node 4: Result cursor -->
  <rect x="984" y="64" width="122" height="116" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="1045" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Cursor</text>
  <text x="1045" y="132" text-anchor="middle" font-size="17" fill="#404040">6 new</text>
  <text x="1045" y="156" text-anchor="middle" font-size="17" fill="#404040">docs</text>
  <!-- Footer guarantee -->
  <text x="555" y="254" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">The orders collection itself is NOT changed — the pipeline streams new documents out.</text>
</svg>`;

/* SVG 3: Station checkpoint counts for debugging pipelines. */
const stationMeter = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <defs><marker id="mS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="10" width="326" height="104" rx="12" fill="#f5f5f5" stroke="#666" stroke-width="2.5"/>
  <text x="26" y="42" font-size="17" font-weight="700" fill="#555">Station 0 · raw collection</text>
  <text x="26" y="88" font-size="34" font-weight="800" fill="#262626">2,000</text>
  <text x="136" y="86" font-size="17" fill="#666">orders in</text>
  <line x1="334" y1="62" x2="384" y2="62" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mS)"/>
  <rect x="392" y="10" width="326" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="414" y="42" font-size="17" font-weight="700" fill="#245077">Station 1 · after $match</text>
  <text x="414" y="88" font-size="34" font-weight="800" fill="#336791">903</text>
  <text x="494" y="86" font-size="17" fill="#245077">≈ 45% PAID ✓</text>
  <line x1="722" y1="62" x2="772" y2="62" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mS)"/>
  <rect x="780" y="10" width="326" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="802" y="42" font-size="17" font-weight="700" fill="#1f6b40">Station 2 · after $group</text>
  <text x="802" y="88" font-size="34" font-weight="800" fill="#1f6b40">6</text>
  <text x="840" y="86" font-size="17" fill="#1f6b40">cities in CT Shop ✓</text>
</svg>`;

/* SVG 4: Anatomy of $group — only _id and accumulators survive. */
const groupAnatomy = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="mG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Input doc -->
  <rect x="4" y="8" width="324" height="196" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="166" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Input document (orders)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="16" y="64" fill="#888">_id: 1042</text>
    <text x="316" y="64" text-anchor="end" font-family="Arial" font-size="16" fill="#888">(dropped)</text>
    <text x="16" y="90" fill="#888">customerId: 'KH0012'</text>
    <text x="316" y="90" text-anchor="end" font-family="Arial" font-size="16" fill="#888">(dropped)</text>
    <text x="16" y="116" fill="#888">status: 'PAID'</text>
    <text x="316" y="116" text-anchor="end" font-family="Arial" font-size="16" fill="#888">(dropped)</text>
    <text x="16" y="142" fill="#b85a2b" font-weight="800">shipTo.city: 'Đà Nẵng'</text>
    <text x="316" y="142" text-anchor="end" font-family="Arial" font-size="16" fill="#b85a2b" font-weight="800">★</text>
    <text x="16" y="168" fill="#1f6b40" font-weight="800">total: Decimal128(...)</text>
    <text x="316" y="168" text-anchor="end" font-family="Arial" font-size="16" fill="#1f6b40" font-weight="800">★</text>
    <text x="16" y="192" fill="#888">items: [ ... ]</text>
    <text x="316" y="192" text-anchor="end" font-family="Arial" font-size="16" fill="#888">(dropped)</text>
  </g>
  <!-- Arrow 1 -->
  <line x1="332" y1="106" x2="368" y2="106" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mG)"/>
  <!-- $group stage -->
  <rect x="376" y="22" width="320" height="168" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="536" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">$group</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="392" y="84" fill="#b85a2b" font-weight="700">_id: '$shipTo.city'</text>
    <text x="392" y="112" fill="#1f6b40" font-weight="700">doanhThu: {$sum:'$total'}</text>
    <text x="392" y="140" fill="#245077" font-weight="700">soDon:    {$sum: 1}</text>
  </g>
  <text x="536" y="174" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">un-carried fields disappear</text>
  <!-- Arrow 2 -->
  <line x1="700" y1="106" x2="736" y2="106" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mG)"/>
  <!-- Output doc -->
  <rect x="744" y="32" width="362" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="925" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Output document (1 per city)</text>
  <g font-family="Menlo,monospace" font-size="16">
    <text x="760" y="96" fill="#b85a2b" font-weight="700">_id: 'Đà Nẵng'</text>
    <text x="760" y="126" fill="#1f6b40" font-weight="700">doanhThu: Decimal128('3658824000')</text>
    <text x="760" y="156" fill="#245077" font-weight="700">soDon: 179</text>
  </g>
</svg>`;

/* SVG 6: How $avg ignores missing fields (60 products: 8 books vs 52 ignored). */
const avgMissingSvg = () => {
  let cells = '';
  for (let i = 0; i < 60; i++) {
    const col = i % 15, row = Math.floor(i / 15);
    const x = 16 + col * 28, y = 14 + row * 26;
    const isBook = i < 8;
    cells += `<rect x="${x}" y="${y}" width="21" height="20" rx="4" fill="${isBook ? '#2f7d4f' : '#e5e7eb'}" stroke="${isBook ? '#1f6b40' : '#cbd5e1'}" stroke-width="1.5"/>`;
  }
  return `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
    <defs><marker id="mA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
    <rect x="4" y="4" width="446" height="142" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
    ${cells}
    <rect x="16" y="122" width="15" height="15" rx="3" fill="#2f7d4f"/>
    <text x="38" y="135" font-size="16" font-weight="700" fill="#1f6b40">8 books (have pages)</text>
    <rect x="218" y="122" width="15" height="15" rx="3" fill="#e5e7eb" stroke="#cbd5e1"/>
    <text x="240" y="135" font-size="16" fill="#555">52 missing (ignored)</text>
    <line x1="454" y1="75" x2="502" y2="75" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mA)"/>
    <rect x="510" y="4" width="596" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="534" y="38" font-size="19" font-weight="800" fill="#1f6b40">$avg skips missing &amp; non-numeric values (never treats as 0)</text>
    <text x="534" y="82" font-size="24" font-weight="800" fill="#262626" font-family="Menlo,monospace">3,768 ÷ 8 = 471</text>
    <text x="802" y="82" font-size="20" font-weight="800" fill="#c0392b">(NOT ÷ 60)</text>
    <text x="534" y="122" font-size="17" fill="#555">Same for customer ratings: average is over raters only, not all buyers.</text>
  </svg>`;
};

/* Thin-stroke icons for icards. */
const icoPlus = iconSvg('<rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>', '#2f7d4f', 38);
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#336791', 38);
const icoTrash = iconSvg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>', '#c0392b', 38);
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791', 42);
const icoAlert = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b', 42);
const icoClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#b85a2b', 42);

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.1' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Pipeline basics:<br>$match, $project,<br>$group, $sort',
    sub: 'From raw documents to real CT Shop reports —<br>stages, accumulators, and two silent traps.',
  },

  /* 2 · Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${flow([
  { t: '1. Mental model', s: 'stages & document flow', mau: '#336791' },
  { t: '2. Core stages', s: '$match · $group · $sort', mau: '#e08a1e' },
  { t: '3. Accumulators', s: '$sum · $avg · $topN', mau: '#b85a2b' },
  { t: '4. Traps & SQL', s: 'silent bugs · SQL map', mau: '#2f7d4f' },
], { h: 108, fs: 21 })}
${steps([
  'Understand the <b>aggregation pipeline</b> as an ordered stream of stages run inside MongoDB',
  'Build real CT Shop reports with ' + c('$match') + ', ' + c('$group') + ', ' + c('$sort') + ', ' + c('$project') + ', ' + c('$set') + ' and ' + c('$unset'),
  'Use core <b>accumulators</b>: ' + c('$sum') + ', ' + c('$avg') + ', ' + c('$min') + ', ' + c('$max') + ', ' + c('$addToSet') + ', ' + c('$push') + ', ' + c('$first') + '/' + c('$last') + ', ' + c('$topN'),
  'Build nested pivot reports with <b>double $group</b> + ' + c('$arrayToObject') + ' and quick counts with ' + c('$sortByCount'),
  'Spot and prevent <b>silent traps</b> (missing ' + c('$') + ', typo fields, ' + c('$avg') + ' on missing values) before shipping a dashboard',
])}
${box('Studied SDN302?', 'SDN302 Lesson 8.1 showed a first pipeline (“top five customers”). Here we go slower and deeper: exact stage outputs, every common accumulator, and how to verify a report before trusting it.', 'lam')}`,
  },

  /* 3 · Everyday example first */
  {
    t: 'Everyday picture: counting neighbourhood votes',
    body: `
${electionFlow()}
<p style="font-size:22px;margin:0">Nobody counts before sorting into piles, and nobody writes the scoreboard before counting. Each step takes the output of the previous one — if step 1 drops the wrong ballots, <b>every later number is wrong</b> even if the arithmetic is perfect.</p>
${two(
  box('Order is causal', 'Each stage transforms only the stream handed to it by the previous stage.', 'lam'),
  box('Originals stay safe', 'Writing results on the board never alters the ballots — the collection is unchanged.', 'xanh'),
)}`,
  },

  /* 4 · Definition + document funnel */
  {
    t: 'Aggregation pipeline: documents flow through stages',
    body: `
<p style="margin:0;font-size:22px">${kw('Aggregation pipeline', 'an ordered list of stages run inside the database')} — answers manager questions like <i>“revenue per city?”</i> instead of <i>“give me these documents”</i>.</p>
${docFunnel()}
${box('Lab dataset (Lesson 0.2 — reloaded for Chapter 5)',
  c('ctshop-seed.js') + ' → <b>200</b> customers · <b>60</b> products · <b>2,000</b> orders &nbsp;|&nbsp; ' +
  c('don-trieu.js') + ' → <b>1,000,000</b> orders in ' + c('ch4.don') + ' (24 s)', 'lam')}`,
  },

  /* 5 · First report */
  {
    t: 'First report: paid revenue per city',
    body: `
${runMongo(`db.orders.aggregate([
  { $match: { status: 'PAID' } },
  { $group: { _id: '$shipTo.city', doanhThu: { $sum: '$total' }, soDon: { $sum: 1 } } },
  { $sort: { doanhThu: -1 } }
])`, `[
  { _id: 'Đà Nẵng',   doanhThu: Decimal128('3658824000'), soDon: 179 },
  { _id: 'Hà Nội',    doanhThu: Decimal128('2718553600'), soDon: 168 },
  { _id: 'Cần Thơ',   doanhThu: Decimal128('2674934800'), soDon: 134 },
  { _id: 'Huế',       doanhThu: Decimal128('2569592800'), soDon: 130 },
  { _id: 'Hải Phòng', doanhThu: Decimal128('2448315200'), soDon: 174 },
  { _id: 'TP.HCM',    doanhThu: Decimal128('2226870800'), soDon: 118 }
]`, { hl: [2, 3], hlOut: [2] })}
${two(
  box('Field path ($)', c("'$shipTo.city'") + ' and ' + c("'$total'") + ' mean “the value of this field in the input document”.', 'lam'),
  box('Money stays exact', 'Sums remain <b>Decimal128</b> because ' + c('total') + ' is Decimal128 (Lesson 1.2) — no float drift.', 'xanh'),
)}`,
  },

  /* 6 · Habit: inspect every station */
  {
    t: 'Habit: inspect every station as you build',
    body: `
${stationMeter()}
${runMongo(`({
  banDau:   db.orders.countDocuments(),
  sauMatch: db.orders.aggregate([{ $match: { status: 'PAID' } }, { $count: 'n' }]).next().n,
  sauGroup: db.orders.aggregate([{ $match: { status: 'PAID' } },
              { $group: { _id: '$shipTo.city' } }, { $count: 'n' }]).next().n
})`, `{ banDau: 2000, sauMatch: 903, sauGroup: 6 }`, { hlOut: [1] })}
${two(
  box('Catch bugs at stage 1', 'Expected ~half PAID and got <b>12</b>? The bug is in ' + c('$match') + ' — fix it before writing the rest.', 'do2'),
  box('Quick mongosh trick', 'Put ' + c('{ $limit: 3 }') + ' right after the stage you are building to inspect its exact document shape.', 'xanh'),
)}`,
  },

  /* 7 · What $group really does */
  {
    t: 'What $group really does — and the _id key',
    body: `
${groupAnatomy()}
${bang(['Grouping key (_id)', 'Example', 'Output documents'], [
  ['Single field', c("_id: '$status'"), 'One document per distinct status (4 docs)'],
  ['Nested field path', c("_id: '$shipTo.city'"), 'Dot notation inside quotes — 6 city docs'],
  ['Compound object', c("_id: { city: '$shipTo.city', status: '$status' }"), 'One doc per (city, status) pair (24 docs)'],
  ['null (whole stream)', c('_id: null'), 'Collapses every input document into <b>1</b> summary doc'],
], { crit: true, co: 18 })}
<p class="nho" style="margin:0">Rule: if a later stage still needs a field, you must carry it through ${c('_id')} or an accumulator.</p>`,
  },

  /* 8 · Accumulators in action */
  {
    t: 'Core accumulators on all four order statuses',
    body: `
${runMongo(`db.orders.aggregate([
  { $group: { _id: '$status', soDon: { $sum: 1 }, tong: { $sum: '$total' },
      tb: { $avg: '$total' }, nhoNhat: { $min: '$total' },
      lonNhat: { $max: '$total' }, khach: { $addToSet: '$customerId' } } },
  { $project: { soDon: 1, tong: 1, tb: { $round: ['$tb', 0] },
      nhoNhat: 1, lonNhat: 1, soKhach: { $size: '$khach' } } },
  { $sort: { soDon: -1 } }
])`, `[
  { _id: 'PAID', soDon: 903, tong: Decimal128('16297091200'),
    nhoNhat: Decimal128('150000'), lonNhat: Decimal128('164160000'),
    tb: Decimal128('18047720'), soKhach: 199 },
  { _id: 'SHIPPED', soDon: 522, tong: Decimal128('10421140000'),
    nhoNhat: Decimal128('150000'), lonNhat: Decimal128('216138000'),
    tb: Decimal128('19963870'), soKhach: 191 },
  ... // PENDING: 299 (152 customers) · CANCELLED: 276 (150 customers)
]`, { hl: [2, 3, 4] })}
<p style="font-size:20px;margin:0">903 PAID orders came from <b>199</b> distinct customers (${c('$addToSet')} + ${c('$size')}). ${c('$round')} trims long Decimal128 averages.</p>`,
  },

  /* 9 · Accumulator reference & memory warning */
  {
    t: 'Accumulator cheat sheet & the $push warning',
    body: `
${bang(['Accumulator', 'What it computes', 'Detail / watch out'], [
  [c('$sum: 1'), 'Counts documents in the group', 'Equivalent to SQL ' + c('COUNT(*)')],
  [c("$sum: '$total'"), 'Adds values of a numeric field', 'Missing or non-numeric field contributes <b>0</b> silently'],
  [c("$avg: '$total'"), 'Arithmetic mean over the group', 'Ignores missing values; pair Decimal128 with ' + c('$round')],
  [c('$min') + ' / ' + c('$max'), 'Smallest / largest value', 'Useful for dates, prices, thresholds'],
  [c('$addToSet'), 'Array of <b>distinct</b> values', 'Follow with ' + c('$size') + ' for “count distinct”'],
  [c('$push'), 'Array of <b>all</b> values (keeps duplicates)', 'Handy for small lists — risky on large groups'],
], { crit: true, co: 18 })}
${box('Memory & document limits (Lesson 5.5)', 'A pipeline stage has a <b>100 MB</b> memory limit and every BSON document is capped at <b>16 MB</b>. Never ' + c('$push') + ' or ' + c('$addToSet') + ' hundreds of thousands of items into one group — use two ' + c('$group') + ' stages instead.', 'do2')}`,
  },

  /* 10 · Grouping twice: nested pivot report */
  {
    t: 'Grouping twice: a nested pivot report',
    body: `
${flow([
  { t: 'orders', s: '2,000 raw docs', mau: '#336791' },
  { t: '$group #1', s: '{city,status} → 24 docs', mau: '#e08a1e' },
  { t: '$group #2', s: 'by city + $push → 6', mau: '#b85a2b' },
  { t: '$arrayToObject', s: '6 dashboard objects', mau: '#2f7d4f' },
], { h: 112, fs: 21 })}
${runMongo(`db.orders.aggregate([
  { $group: { _id: { city: '$shipTo.city', status: '$status' }, n: { $sum: 1 } } },
  { $sort: { '_id.status': 1 } },
  { $group: { _id: '$_id.city',
      theoTrangThai: { $push: { k: '$_id.status', v: '$n' } }, tong: { $sum: '$n' } } },
  { $project: { tong: 1, theoTrangThai: { $arrayToObject: '$theoTrangThai' } } },
  { $sort: { _id: 1 } }
])`, `[
  { _id: 'Cần Thơ', tong: 280,
    theoTrangThai: { CANCELLED: 33, PAID: 134, PENDING: 40, SHIPPED: 73 } },
  { _id: 'Huế', tong: 267,
    theoTrangThai: { CANCELLED: 35, PAID: 130, PENDING: 35, SHIPPED: 67 } },
  ... // Hà Nội: 388 · Hải Phòng: 390 · TP.HCM: 245 · Đà Nẵng: 430
]`, { hl: [2, 4, 5, 6] })}`,
  },

  /* 11 · $first and $last need $sort */
  {
    t: '$first and $last need a $sort before them',
    body: `
${runMongo(`db.orders.aggregate([
  { $sort: { createdAt: 1 } },
  { $group: { _id: '$customerId', donDau: { $first: '$createdAt' },
      donCuoi: { $last: '$createdAt' }, soDon: { $sum: 1 } } },
  { $sort: { _id: 1 } }, { $limit: 3 }
])`, `[
  { _id: 'KH0001', soDon: 10, donDau: ISODate('2026-01-16T16:15:00.000Z'),
    donCuoi: ISODate('2026-09-27T06:38:00.000Z') },
  { _id: 'KH0002', soDon: 16, donDau: ISODate('2026-02-09T10:07:00.000Z'),
    donCuoi: ISODate('2026-10-14T14:00:00.000Z') },
  ... // KH0003: soDon 9 (2026-01-09T07:19:00Z → 2026-10-06T08:19:00Z)
]`, { hl: [2, 3, 4] })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('$first')} / ${c('$last')} <b>without</b> a prior ${c('$sort')}: picks whichever document MongoDB happened to read first — today’s result may differ tomorrow.</p>`,
  `<p style="font-size:19px;margin:0">Put ${c('{ $sort: { createdAt: 1 } }')} <b>before</b> ${c('$group')}: now ${c('donDau')} is guaranteed to be each customer’s earliest order.</p>`,
)}`,
  },

  /* 12 · $topN (MongoDB 5.2+) */
  {
    t: 'Top-N per group without arrival-order risk: $topN',
    body: `
${runMongo(`db.orders.aggregate([
  { $group: {
      _id: '$shipTo.city',
      haiDonLonNhat: { $topN: { n: 2, sortBy: { total: -1 },
                                output: { id: '$_id', total: '$total' } } } } },
  { $sort: { _id: 1 } }, { $limit: 2 }
])`, `[
  { _id: 'Cần Thơ', haiDonLonNhat: [
    { id: 793, total: Decimal128('164160000') },
    { id: 827, total: Decimal128('162500000') } ] },
  { _id: 'Huế', haiDonLonNhat: [
    { id: 763, total: Decimal128('148710000') },
    { id: 686, total: Decimal128('130638000') } ] }
]`, { hl: [4, 5] })}
${two(
  box('Self-contained order (MongoDB 5.2+)', c('$topN') + ' carries its own ' + c('sortBy') + ', so it can never depend on the order documents enter ' + c('$group') + '.', 'xanh'),
  box('Sibling operator (smallest N)', 'Use ' + c('$bottomN') + ' for the smallest/oldest N items per group, with the exact same ' + c('{ n, sortBy, output }') + ' shape.', 'lam'),
)}`,
  },

  /* 13 · Two silent traps */
  {
    t: 'Two traps: wrong numbers, zero errors',
    body: `
${two(
  cot(
    `<div style="font-weight:800;font-size:19px;color:#b0281a">Trap 1 — Forgetting the dollar sign ($)</div>`,
    mongosh(`db.orders.aggregate([
  { $match: { status: 'PAID' } },
  { $group: {
      _id: 'shipTo.city', // no $ !
      soDon: { $sum: 1 } } }
])`, { sm: true, hl: [4] }),
    term(`[ { _id: 'shipTo.city', soDon: 903 } ]`, { sm: true, hl: [1] }),
    `<p style="font-size:18px;margin:0">Without ${c('$')}, it is a <b>string constant</b> — 903 orders in a city named <i>“shipTo.city”</i>.</p>`,
  ),
  cot(
    `<div style="font-weight:800;font-size:19px;color:#b0281a">Trap 2 — Misspelled field name</div>`,
    mongosh(`db.orders.aggregate([
  { $group: {
      _id: '$shipTo.city',
      doanhThu: { $sum: '$totl' } } },
  { $sort: { _id: 1 } }, { $limit: 3 }
])`, { sm: true, hl: [4] }),
    term(`[ { _id: 'Cần Thơ', doanhThu: 0 },
  { _id: 'Huế',     doanhThu: 0 },
  { _id: 'Hà Nội',  doanhThu: 0 } ]`, { sm: true, hl: [1, 2, 3] }),
    `<p style="font-size:18px;margin:0">No schema check: ${c('$sum')} of a missing field is <b>0</b>, with no warning.</p>`,
  ),
)}
${box('Defence', 'Inspect each stage on a few documents, and add a test comparing one report number with ' + c('countDocuments()') + ' or a separate manual sum.', 'xanh')}`,
  },

  /* 14 · $project, $set, $unset */
  {
    t: 'Shaping the output: $project, $set, $unset',
    body: `
${icards([
  [icoPlus, '$set ($addFields)', 'Adds or replaces fields and <b>keeps</b> all other fields untouched.'],
  [icoFilter, '$project', 'Keeps <b>only</b> listed fields (or drops fields marked 0); computes new ones.'],
  [icoTrash, '$unset', 'Removes listed fields cleanly — great for dropping ' + c('_id') + ' after renaming.'],
], 3, { fs: 17 })}
${runMongo(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $group: { _id: '$shipTo.city', doanhThu: { $sum: '$total' }, soDon: { $sum: 1 } } },
  { $set: { giaTriTB: { $round: [{ $divide: ['$doanhThu', '$soDon'] }, 0] }, thanhPho: '$_id' } },
  { $unset: '_id' }, { $sort: { giaTriTB: -1 } }
])`, `[
  { thanhPho: 'Đà Nẵng', soDon: 302,
    doanhThu: Decimal128('6202231600'), giaTriTB: Decimal128('20537191') },
  { thanhPho: 'Cần Thơ', soDon: 207,
    doanhThu: Decimal128('4075137200'), giaTriTB: Decimal128('19686653') },
  ... // Huế: 19065632 · TP.HCM: 18767399 · Hải Phòng: 17570357 · Hà Nội: 16926534
]`, { hl: [4, 5] })}`,
  },

  /* 15 · $sortByCount & $avg over missing values */
  {
    t: 'Shortcut $sortByCount & $avg on missing values',
    body: `
${two(
  cot(
    `<div style="font-weight:800;font-size:19px;color:#245077">$sortByCount = group + count + sort</div>`,
    mongosh(`db.orders.aggregate([
  { $sortByCount: '$status' }
])`, { sm: true }),
    term(`[
  { _id: 'PAID',      count: 903 },
  { _id: 'SHIPPED',   count: 522 },
  { _id: 'PENDING',   count: 299 },
  { _id: 'CANCELLED', count: 276 }
]`, { sm: true }),
  ),
  cot(
    `<div style="font-weight:800;font-size:19px;color:#1f6b40">$avg ignores missing fields (products)</div>`,
    mongosh(`db.products.aggregate([
  { $group: { _id: null, soSanPham: { $sum: 1 },
      coPages: { $sum: { $cond: [
        { $gt: ['$pages', null] }, 1, 0] } },
      tongPages: { $sum: '$pages' },
      tbPages:   { $avg: '$pages' } } },
  { $project: { _id: 0 } }
])`, { sm: true, hl: [6] }),
    term(`[ { soSanPham: 60, coPages: 8,
    tongPages: 3768, tbPages: 471 } ]`, { sm: true, hl: [2] }),
  ),
  'r46',
)}
${avgMissingSvg()}`,
  },

  /* 16 · Pipeline vs SQL */
  {
    t: 'Pipeline and SQL side by side',
    body: `
${bang(['SQL clause', 'MongoDB pipeline', 'Key note'], [
  [c('WHERE'), c('$match') + ' (before ' + c('$group') + ')', 'Exact same filter language as ' + c('find()')],
  [c('GROUP BY') + ' + SUM/AVG', c('$group') + ' + accumulators', c('_id') + ' is the GROUP BY key'],
  [c('HAVING'), c('$match') + ' <b>after</b> ' + c('$group'), 'Filters on already-accumulated fields'],
  [c('SELECT') + ' expressions', c('$project') + ' / ' + c('$set'), 'Computed & renamed output fields'],
  [c('ORDER BY') + ' / ' + c('LIMIT'), c('$sort') + ' / ' + c('$limit'), 'Stage placement matters — Lesson 5.5'],
  [c('COUNT(DISTINCT x)'), c('$addToSet') + ' + ' + c('$size'), 'Or two ' + c('$group') + ' stages for large groups'],
], { crit: true, co: 19 })}
${two(
  box('SQL is declarative', 'You describe the desired result; the query planner chooses the execution order.', 'lam'),
  box('A pipeline is an ordered sequence', 'MongoDB’s optimizer reorders some stages (Lesson 5.5), but bad stage order is <b>your</b> bug.', ''),
)}`,
  },

  /* 17 · At work */
  {
    t: 'At work: “the dashboard number is wrong”',
    body: `
<p style="font-size:21px;margin:0">A sales manager files a ticket: <i>“the revenue tile does not match the accounting export.”</i> Nine times out of ten, it is one of three causes:</p>
${icards([
  [icoDoc, '1 · Filter mismatch', 'Does “revenue” include ' + c('SHIPPED') + '? ' + c('CANCELLED') + '? Code and accounting used different definitions.'],
  [icoAlert, '2 · Silent zero field', 'A misspelled or renamed field summed to <b>0</b> for part of the dataset without throwing an error.'],
  [icoClock, '3 · Time zone shift', 'Orders bucketed by UTC midnight instead of Vietnam time (+07:00) — dissected in Lesson 5.3.'],
], 3, { fs: 18 })}
${box('The professional response (do not just “patch the number”)', steps([
  'Write down the business definition first: <i>“revenue = PAID + SHIPPED, by order date in Vietnam time”</i>',
  'Verify every stage on a small sample of orders and cross-check one total against accounting',
  'Put that exact definition in the <b>API documentation</b> so the next developer computes the same number',
]), 'xanh')}`,
  },

  /* 18 · Interview questions */
  {
    t: 'What an interviewer will ask',
    giua: true,
    body: `
${bang(['Interview question', 'Clear, accurate answer'], [
  ['What is the aggregation pipeline?', 'An ordered list of stages run in the database; each transforms the previous stage’s stream and returns new documents without changing the collection (unless ending with ' + c('$out') + '/' + c('$merge') + ').'],
  ['What does _id mean in $group?', 'The grouping key: one output doc per distinct value. ' + c('null') + ' = one group for all; an object = multi-field grouping.'],
  ['Where is HAVING in MongoDB?', 'A ' + c('$match') + ' placed <b>after</b> ' + c('$group') + ', filtering on accumulated fields.'],
  ['Why can $first vary across runs?', 'It depends on arrival order into ' + c('$group') + '. Without a prior ' + c('$sort') + ', order is undefined. Use ' + c('$sort') + ' or ' + c('$topN') + '/' + c('$bottomN') + '.'],
  ['Report shows 0 for a month — where to look?', '1) Field names (missing fields sum to 0 silently), 2) filter values, 3) date boundaries & time zones.'],
], { crit: true, co: 18 })}
${box('Stand-out interview habit', 'Always state the <b>stage order</b> and mention how you verify counts after each stage — it shows real production experience.', 'lam')}`,
  },

  /* 19 · Practice exercises */
  {
    t: 'Practice: four hands-on challenges',
    body: `
${steps([
  'Orders & revenue (' + c('PAID + SHIPPED') + ') per <b>product category</b> — try it on ' + c('orders') + ', spot what is missing.',
  'Distinct customers per city with ≥ 1 ' + c('CANCELLED') + ' order — write with ' + c('$addToSet') + ', then with <b>two $group</b> stages.',
  '<b>HAVING</b>: cities with ' + c('PAID') + ' revenue above 2.6 billion đồng — which stage, and where?',
  'Break report #1 three ways: missing ' + c('$') + ', typo field, and ' + c('$sort: { total: -1 }') + ' after ' + c('$group') + '. How do you catch each?',
])}
${box('Suggested answers',
  '<b>1)</b> ' + c('orders.items') + ' has no ' + c('category') + ' — you need ' + c('$unwind') + ' + ' + c('$lookup') + ' (Lesson 5.2) or extended reference (3.3). &nbsp;' +
  '<b>2)</b> Same numbers; two ' + c('$group') + ' stages avoid giant arrays on huge groups. &nbsp;' +
  '<b>3)</b> ' + c("{ $match: { doanhThu: { $gt: NumberDecimal('2600000000') } } }") + ' <i>after</i> ' + c('$group') + ' → Đà Nẵng, Hà Nội, Cần Thơ. &nbsp;' +
  '<b>4)</b> ' + c('$sort') + ' on a dropped field throws no error and sorts nothing — inspect each stage + cross-check with ' + c('countDocuments()') + '.', 'xanh')}`,
  },

  /* 20 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>After ${c("$group: { _id: '$shipTo.city', doanhThu: { $sum: '$total' } }")}, why does ${c('{ $sort: { total: -1 } }')} produce an arbitrary order with no error?</li>
<li>What happens if you write ${c("_id: 'shipTo.city'")} (no ${c('$')}) or ${c("$sum: '$totl'")}?</li>
<li>Why does ${c("$avg: '$pages'")} return <b>471</b> across 60 products when only 8 books have ${c('pages')} (sum 3,768)?</li>
</ol>
${box('Answers',
  '<b>1)</b> ' + c('$group') + ' outputs only ' + c('_id') + ' and its accumulators — ' + c('total') + ' no longer exists, so every doc has a missing sort key. ' +
  '<b>2)</b> Missing ' + c('$') + ' groups all docs into one constant key; a typo sums to 0 — both silently. ' +
  '<b>3)</b> ' + c('$avg') + ' ignores missing/non-numeric fields (3,768 ÷ 8 = 471, not ÷ 60).', 'xanh')}`,
  },

  /* 21 · Summary */
  {
    t: 'Summary & next lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Build stage by stage — <b>check counts at every station</b> (2,000 → 903 → 6)</li>
<li>${c('$match')} uses ${c('find()')} filters; ${c('$group')} outputs <b>only</b> ${c('_id')} and accumulators</li>
<li>${c('$first')}/${c('$last')} need a prior ${c('$sort')}; ${c('$topN')} carries its own ${c('sortBy')}</li>
<li>Missing ${c('$')}, typos (sum = 0), and ${c('$avg')} skipping missing fields all fail silently</li>
<li>Write the <b>business definition</b> of every metric before writing the pipeline</li>
</ul>
${box('Next: Lesson 5.2 — arrays & cross-collection joins', 'Use ' + c('$unwind') + ' and ' + c('$lookup') + ' to break arrays apart and join collections for Challenge #1 (revenue by category). Docs: <b>mongodb.com/docs/manual/core/aggregation-pipeline</b>', 'lam')}`,
  },
]);
