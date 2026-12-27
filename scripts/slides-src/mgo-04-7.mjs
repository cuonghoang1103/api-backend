/**
 * mgo-04-7 — MongoDB · Chapter 4 · Lesson 4.7 "Lab: make five slow CT Shop queries fast" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, 1.000.000 đơn trong ch4.don).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

const zm = (h, z = 1) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'mgo-04-7',
  code: 'MGO 4.7',
  title: 'Lab: make five slow CT Shop queries fast',
  sub: 'Measure before/after, ESR design, 4 compound indexes, idempotent script & $indexStats',
};

/* SVG 1: Phiếu việc 5 màn hình chậm cùng đánh vào 1.000.000 đơn không có index. */
const slowTicket = () => {
  const qs = [
    ['Q1 · Customer history', '332 ms'],
    ['Q2 · Delivery queue', '342 ms'],
    ['Q3 · Large recent orders', '363 ms'],
    ['Q4 · Product recall', '600 ms'],
    ['Q5 · Customer summary', '315 ms'],
  ];
  let s = `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">` +
    `<defs><marker id="a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  qs.forEach(([lbl, ms], i) => {
    const y = 6 + i * 56;
    s += `<rect x="8" y="${y}" width="430" height="46" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>`;
    s += `<text x="24" y="${y + 29}" font-size="18" font-weight="700" fill="#262626">${lbl}</text>`;
    s += `<rect x="334" y="${y + 8}" width="92" height="30" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>`;
    s += `<text x="380" y="${y + 29}" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">${ms}</text>`;
  });
  s += `<line x1="448" y1="143" x2="574" y2="143" stroke="#b85a2b" stroke-width="4" marker-end="url(#a1)"/>`;
  s += `<text x="510" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">all 5 hit</text>`;
  s += `<rect x="586" y="12" width="516" height="262" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>`;
  s += `<text x="844" y="52" text-anchor="middle" font-size="25" font-weight="800" fill="#245077" font-family="Menlo,monospace">ch4.don</text>`;
  s += `<text x="844" y="82" text-anchor="middle" font-size="19" fill="#404040">1,000,000 orders · 164.4 MB data</text>`;
  s += `<rect x="616" y="100" width="456" height="54" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>`;
  s += `<text x="844" y="134" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Indexes right now: only _id_ (29.4 MB)</text>`;
  s += `<rect x="616" y="170" width="456" height="84" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="844" y="205" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">5 × COLLSCAN (1,000,000 docs each)</text>`;
  s += `<text x="844" y="236" text-anchor="middle" font-size="18" fill="#555">4 of 5 also run an in-memory SORT</text>`;
  return s + '</svg>';
};

/* SVG 2: Tỉ lệ lãng phí khi quét 1.000.000 tài liệu để lấy 10–1.044 đơn. */
const wastedWork = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <rect x="8" y="8" width="1094" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">1,000,000 documents scanned per query (COLLSCAN)</text>
  <rect x="8" y="64" width="18" height="36" rx="4" fill="#2f7d4f"/>
  <text x="38" y="89" font-size="18" font-weight="800" fill="#1f6b40">Returned: only 10 to 1,044 docs (≤ 0.1% useful — 99.9% discarded)</text>
  <rect x="8" y="114" width="346" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="181" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">0 index keys used (all 5)</text>
  <rect x="374" y="114" width="362" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#b0281a">4 of 5 run in-memory SORT</text>
  <rect x="756" y="114" width="346" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="929" y="138" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">315 – 600 ms per screen</text>
</svg>`;

/* SVG 3: Index dùng chung Q1 (tiền tố) + Q5 (được phủ, 0 FETCH). */
const sharedIdx = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <defs>
    <marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <line x1="65" y1="26" x2="1045" y2="26" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="65" y1="26" x2="65" y2="36" stroke="#2f7d4f" stroke-width="3"/><line x1="1045" y1="26" x2="1045" y2="36" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="335" y="6" width="440" height="30" rx="6" fill="#f1f9f4"/>
  <text x="555" y="27" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Q5 reads all 4 fields from index (covered)</text>
  <rect x="65" y="42" width="245" height="66" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="187" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">khach: 1</text>
  <text x="187" y="96" text-anchor="middle" font-size="16" fill="#555">Equality (E)</text>
  <rect x="310" y="42" width="245" height="66" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="432" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">ngay: -1</text>
  <text x="432" y="96" text-anchor="middle" font-size="16" fill="#555">Sort newest first (S)</text>
  <rect x="555" y="42" width="245" height="66" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="677" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">tong: 1</text>
  <text x="677" y="96" text-anchor="middle" font-size="16" fill="#555">Returned by Q5</text>
  <rect x="800" y="42" width="245" height="66" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="922" y="72" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">trangThai: 1</text>
  <text x="922" y="96" text-anchor="middle" font-size="16" fill="#555">Returned by Q5</text>
  <line x1="65" y1="120" x2="552" y2="120" stroke="#336791" stroke-width="3"/>
  <line x1="65" y1="112" x2="65" y2="120" stroke="#336791" stroke-width="3"/><line x1="552" y1="112" x2="552" y2="120" stroke="#336791" stroke-width="3"/>
  <line x1="275" y1="120" x2="275" y2="152" stroke="#336791" stroke-width="3" marker-end="url(#ab)"/>
  <text x="290" y="142" font-size="16" font-weight="700" fill="#245077">left prefix</text>
  <line x1="558" y1="120" x2="1045" y2="120" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="558" y1="112" x2="558" y2="120" stroke="#2f7d4f" stroke-width="3"/><line x1="1045" y1="112" x2="1045" y2="120" stroke="#2f7d4f" stroke-width="3"/>
  <line x1="827" y1="120" x2="827" y2="152" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <text x="842" y="142" font-size="16" font-weight="700" fill="#1f6b40">+ covering keys (all 4)</text>
  <rect x="25" y="158" width="500" height="130" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="190" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Q1 — Customer history (limit 10)</text>
  <text x="275" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#404040" font-family="Menlo,monospace">LIMIT←FETCH←IXSCAN</text>
  <text x="275" y="246" text-anchor="middle" font-size="18" fill="#245077">10 keys → 10 docs fetched → 4 ms</text>
  <text x="275" y="274" text-anchor="middle" font-size="16" fill="#555">Full order doc needed ⇒ FETCH is expected</text>
  <rect x="570" y="158" width="515" height="130" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="827" y="190" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Q5 — Customer summary (_id: 0)</text>
  <text x="827" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#404040" font-family="Menlo,monospace">PROJECTION_COVERED←IXSCAN</text>
  <text x="827" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">19 keys → 0 docs fetched → 0 ms</text>
  <text x="827" y="274" text-anchor="middle" font-size="16" fill="#555">Answered purely from index leaf entries</text>
</svg>`;

/* SVG 4: Q3 ($in + SORT_MERGE) và Q4 (multikey trên items.sp). */
const q3q4 = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs><marker id="a4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="4" width="648" height="276" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="328" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">Q3: { trangThai: 1, tong: -1, ngay: 1 }</text>
  <rect x="18" y="54" width="246" height="68" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="141" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">trangThai = 'PAID'</text>
  <text x="141" y="108" text-anchor="middle" font-size="16" fill="#555">tong ↓ ≥15M · ngay ≥Oct</text>
  <rect x="18" y="144" width="246" height="68" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="141" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">trangThai = 'SHIPPED'</text>
  <text x="141" y="198" text-anchor="middle" font-size="16" fill="#555">tong ↓ ≥15M · ngay ≥Oct</text>
  <line x1="264" y1="88" x2="300" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#a4)"/>
  <line x1="264" y1="178" x2="300" y2="146" stroke="#b85a2b" stroke-width="3" marker-end="url(#a4)"/>
  <rect x="304" y="98" width="154" height="72" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="381" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">SORT_MERGE</text>
  <text x="381" y="154" text-anchor="middle" font-size="16" fill="#555">2 sorted branches</text>
  <line x1="458" y1="134" x2="488" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#a4)"/>
  <rect x="492" y="98" width="144" height="72" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="564" y="128" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">LIMIT 20</text>
  <text x="564" y="154" text-anchor="middle" font-size="16" fill="#555">FETCH 20 docs</text>
  <text x="328" y="256" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">49 keys examined → 20 docs · 0 ms · NO in-memory SORT</text>

  <rect x="670" y="4" width="436" height="276" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="888" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">Q4: { 'items.sp': 1, ngay: 1 }</text>
  <rect x="692" y="52" width="392" height="52" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="888" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">items: [SP010, SP042, SP099]</text>
  <line x1="888" y1="104" x2="888" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#a4)"/>
  <text x="902" y="126" font-size="16" font-weight="700" fill="#b85a2b">multikey</text>
  <rect x="692" y="138" width="392" height="56" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="888" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">IXSCAN: ('SP042', ngay ≥ Jun 1)</text>
  <line x1="888" y1="194" x2="888" y2="220" stroke="#b85a2b" stroke-width="3" marker-end="url(#a4)"/>
  <text x="888" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">FETCH 1,044 docs → 2 ms</text>
  <text x="888" y="266" text-anchor="middle" font-size="16" fill="#555">One array field only · FETCH is expected</text>
</svg>`;

/* SVG 5: Biểu đồ trước vs sau (ms và số tài liệu đọc). */
const beforeAfter = () => {
  const rows = [
    ['Q1 History', 332, 4, '83× faster · 1M → 10 docs'],
    ['Q2 Queue', 342, 1, '342× faster · 1M → 50 docs'],
    ['Q3 Large', 363, 0, '<1 ms · 49 keys · SORT_MERGE'],
    ['Q4 Recall', 600, 2, '300× faster · 1M → 1,044 docs'],
    ['Q5 Summary', 315, 0, '<1 ms · 0 docs · COVERED'],
  ];
  let s = `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">`;
  s += `<rect x="180" y="6" width="22" height="16" rx="4" fill="#c0392b"/><text x="210" y="20" font-size="17" font-weight="700" fill="#b0281a">Before (COLLSCAN · 1,000,000 docs)</text>`;
  s += `<rect x="570" y="6" width="22" height="16" rx="4" fill="#2f7d4f"/><text x="600" y="20" font-size="17" font-weight="700" fill="#1f6b40">After (IXSCAN · 4 indexes)</text>`;
  rows.forEach(([name, b, a, badge], i) => {
    const y = 44 + i * 58, bw = Math.round(b * 0.75), aw = Math.max(6, Math.round(a * 0.75));
    s += `<text x="168" y="${y + 28}" text-anchor="end" font-size="19" font-weight="800" fill="#333">${name}</text>`;
    s += `<rect x="180" y="${y + 2}" width="${bw}" height="20" rx="4" fill="#c0392b" opacity=".88"/>`;
    s += `<text x="${188 + bw}" y="${y + 18}" font-size="17" font-weight="700" fill="#b0281a">${b} ms</text>`;
    s += `<rect x="180" y="${y + 26}" width="${aw}" height="20" rx="4" fill="#2f7d4f"/>`;
    s += `<text x="${192 + aw}" y="${y + 42}" font-size="17" font-weight="800" fill="#1f6b40">${a} ms</text>`;
    s += `<rect x="738" y="${y + 6}" width="364" height="36" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="1.8"/>`;
    s += `<text x="920" y="${y + 30}" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">${badge}</text>`;
  });
  return s + '</svg>';
};

/* SVG 6: So sánh kích thước dữ liệu (164.4 MB) vs 5 index (121.3 MB, trong đó 91.9 MB mới). */
const sizeBars = () => {
  const segs = [
    ['_id_', 29.4, '#7d8b99'],
    ['Q1+Q5', 34.7, '#2f7d4f'],
    ['Q2', 11.7, '#e08a1e'],
    ['Q3', 19.5, '#336791'],
    ['Q4', 26.0, '#b85a2b'],
  ];
  const scale = 4.5, x0 = 195;
  let x = x0, bars = '';
  segs.forEach(([k, mb, col]) => {
    const w = Math.round(mb * scale);
    bars += `<rect x="${x}" y="70" width="${w}" height="42" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    bars += `<text x="${x + w / 2}" y="97" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${mb.toFixed(1)}</text>`;
    x += w;
  });
  return `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <text x="184" y="42" text-anchor="end" font-size="19" font-weight="800" fill="#245077">Collection data</text>
  <rect x="${x0}" y="14" width="${Math.round(164.4 * scale)}" height="42" rx="6" fill="#336791"/>
  <text x="${x0 + Math.round(164.4 * scale) + 12}" y="42" font-size="19" font-weight="800" fill="#245077">164.4 MB</text>
  <text x="184" y="98" text-anchor="end" font-size="19" font-weight="800" fill="#404040">All 5 indexes</text>
  ${bars}
  <text x="${x + 12}" y="97" font-size="18" font-weight="800" fill="#b85a2b">121.3 MB (+91.9 MB new)</text>
  <g font-size="17" fill="#404040">
    <rect x="195" y="128" width="16" height="16" rx="3" fill="#7d8b99"/><text x="218" y="142">_id_: 29.4 MB</text>
    <rect x="385" y="128" width="16" height="16" rx="3" fill="#2f7d4f"/><text x="408" y="142">Q1+Q5 shared: 34.7 MB</text>
    <rect x="655" y="128" width="16" height="16" rx="3" fill="#e08a1e"/><text x="678" y="142">Q2: 11.7 MB</text>
    <rect x="835" y="128" width="16" height="16" rx="3" fill="#336791"/><text x="858" y="142">Q3: 19.5 MB</text>
    <rect x="195" y="160" width="16" height="16" rx="3" fill="#b85a2b"/><text x="218" y="174">Q4 multikey: 26.0 MB</text>
    <text x="455" y="174" font-weight="700" fill="#9a4a12">New indexes add ~56% of data size — always document this in README</text>
  </g>
</svg>`;
};

const icOrder = iconSvg('<path d="M3 6h18M7 12h10M10 18h4"/>', '#336791', 38);
const icLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#e08a1e', 38);
const icMem = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3"/>', '#c0392b', 38);
const icWarn = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#2f7d4f', 38);
const icSplit = iconSvg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', '#b85a2b', 38);
const icChart = iconSvg('<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>', '#336791', 38);
const icPen = iconSvg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>', '#c0392b', 38);

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.7' }, [
  {
    cover: true,
    t: 'Lab: make five slow<br>CT Shop queries fast',
    sub: '1,000,000 orders · ESR design · 4 compound indexes ·<br>idempotent script · size cost &amp; $indexStats proof.',
  },

  {
    t: 'What you will build in Lab 4.7',
    body: `
<p style="margin:0">The full Chapter 4 engineering cycle on <b>1,000,000 CT Shop orders</b> in ${c('ch4.don')}:</p>
${steps([
  `<b>Measure before</b> — run ${c('doHet()')} and save all five counters in ${c('DO-TRUOC.md')}`,
  `<b>Classify fields</b> — label each field as <b>E</b> (Equality), <b>S</b> (Sort), <b>R</b> (Range), or <b>returned</b>`,
  `<b>Design fewest indexes</b> — speed up all five queries with one "why this order" sentence each`,
  `<b>Script idempotently</b> — write ${c('tao-index.js')} and prove running it twice is safe`,
  `<b>Measure after</b> — every query ${c('IXSCAN')}, ${c('keys ≈ docs ≈ nReturned')}, zero ${c('SORT')}, Q5 covered`,
  `<b>Audit cost &amp; usage</b> — compare index sizes vs data size and check ${c('$indexStats')} after real runs`,
])}
${box('Advanced tasks', 'Measure insert time for <b>100,000 orders</b> with vs without your indexes (Lesson 4.1); vary the Q3 total threshold to find where <b>E–R–S</b> beats <b>E–S–R</b> (Lesson 4.3).', 'lam')}`,
  },

  {
    t: 'Everyday scenario: the "five slow screens" ticket',
    body: `
${slowTicket()}
<p style="font-size:22px;margin:0">In your first months at work, a performance ticket rarely says <i>"add a compound index"</i> — it says <b>"these five screens are slow"</b>.</p>
${two(
  box('Starting point', `One million orders in ${c('ch4.don')}, five real screens, and <b>no index except ${c('_id')}</b>.`, 'lam'),
  box('Only acceptable proof', 'The <b>same counters</b> for the <b>same queries</b> on the <b>same dataset</b>, before and after — plus what the fix costs.', 'xanh'),
)}`,
  },

  {
    t: 'Setup & the measuring harness (lab4-do.js)',
    body: `
${term(`$ docker exec mgo-lab mongosh --quiet /demo/don-trieu.js
ch4> db.getSiblingDB('ch4').don.dropIndexes()
$ docker exec mgo-lab mongosh --quiet ch4 --eval "load('/demo/lab4-do.js'); console.table(doHet())"`, { sm: true })}
${mongosh(`function do1(ten) {
  const x = TRUY_VAN[ten]().explain('executionStats');
  const st = []; let p = x.queryPlanner.winningPlan, ix;
  const di = (p) => { if (!p) return; st.push(p.stage); ix = ix || p.indexName;
    di(p.inputStage); (p.inputStages || []).forEach(di); };
  di(p);
  const e = x.executionStats;
  return { ten, index: ix || '—', keHoach: [...new Set(st)].join('←'),
    n: e.nReturned, keys: e.totalKeysExamined, docs: e.totalDocsExamined,
    ms: e.executionTimeMillis };
}
function doHet() { return Object.keys(TRUY_VAN).map(do1); }`, { sm: true, hl: [2, 8, 9, 10] })}
${box('Why a harness?', `${c('doHet()')} runs ${c("explain('executionStats')")} on all five queries the exact same way every time — no cherry-picking numbers.`, 'xanh')}`,
  },

  {
    t: 'Meet the five slow CT Shop queries (Q1–Q5)',
    body: `
${bang(['Query', 'Screen & requirement', 'MongoDB query in TRUY_VAN'], [
  ['Q1_lichSuKhach', '<b>Customer history</b>: 10 newest orders of one customer', c("find({ khach: 'KH01234' }).sort({ ngay: -1 }).limit(10)")],
  ['Q2_hangChoGiao', '<b>Delivery queue</b>: PAID in Hà Nội, oldest first, 50/page', c("find({ trangThai: 'PAID', tinh: 'Hà Nội' }).sort({ ngay: 1 }).limit(50)")],
  ['Q3_donLonGanDay', '<b>Large recent</b>: PAID/SHIPPED, ≥15M, ≥Oct 1, top 20', c("find({ trangThai: {$in:['PAID','SHIPPED']}, tong: {$gte:15000000}, ngay: {$gte:ISODate('2026-10-01')} }).sort({ tong: -1 }).limit(20)")],
  ['Q4_donCoSanPham', '<b>Product recall</b>: SP042 since Jun 1, only _id &amp; date', c("find({ 'items.sp': 'SP042', ngay: {$gte:ISODate('2026-06-01')} }, { _id: 1, ngay: 1 })")],
  ['Q5_tomTatKhach', '<b>Customer summary</b>: date, total, status, newest, no _id', c("find({ khach: 'KH04321' }, { _id: 0, ngay: 1, tong: 1, trangThai: 1 }).sort({ ngay: -1 })")],
], { co: 16, crit: true })}
${box('Spot the overlap early', `Both <b>Q1</b> and <b>Q5</b> filter on ${c('khach')} and sort by ${c('ngay: -1')} — a classic opportunity for one <b>shared index</b>.`, 'xanh')}`,
  },

  {
    t: 'Step 1 — Measure before: five full scans',
    body: `
${term(`ch4> load('/demo/lab4-do.js'); console.table(doHet())
┌─────────┬───────────────────┬───────┬───────────────────────────────────┬──────┬──────┬─────────┬─────┐
│ (index) │ ten               │ index │ keHoach                           │ n    │ keys │ docs    │ ms  │
├─────────┼───────────────────┼───────┼───────────────────────────────────┼──────┼──────┼─────────┼─────┤
│ 0       │ 'Q1_lichSuKhach'  │ '—'   │ 'SORT←COLLSCAN'                   │ 10   │ 0    │ 1000000 │ 332 │
│ 1       │ 'Q2_hangChoGiao'  │ '—'   │ 'SORT←COLLSCAN'                   │ 50   │ 0    │ 1000000 │ 342 │
│ 2       │ 'Q3_donLonGanDay' │ '—'   │ 'SORT←COLLSCAN'                   │ 20   │ 0    │ 1000000 │ 363 │
│ 3       │ 'Q4_donCoSanPham' │ '—'   │ 'PROJECTION_SIMPLE←COLLSCAN'      │ 1044 │ 0    │ 1000000 │ 600 │
│ 4       │ 'Q5_tomTatKhach'  │ '—'   │ 'SORT←PROJECTION_SIMPLE←COLLSCAN' │ 19   │ 0    │ 1000000 │ 315 │
└─────────┴───────────────────┴───────┴───────────────────────────────────┴──────┴──────┴─────────┴─────┘`, { sm: true, hl: [5, 6, 7, 8, 9] })}
${wastedWork()}
${box('Saved in DO-TRUOC.md', 'Real MongoDB 8.0 baseline: every screen scans <b>1,000,000 documents</b> and four sort in memory (315–600 ms each).', 'do2')}`,
  },

  {
    t: 'Step 2 & 3 — ESR classification → 4 indexes, not 5',
    body: `
${bang(['Query', 'E / S / R', 'Designed index', 'Why this order'], [
  ['Q1 newest 10', `E ${c('khach')} · S ${c('ngay')}`, c('{ khach: 1, ngay: -1, tong: 1, trangThai: 1 }'), 'Q1 uses prefix <b>(khach, ngay)</b>; one shared index serves both Q1 and Q5'],
  ['Q5 summary<br>(no _id)', `E ${c('khach')} · S ${c('ngay')} · ret ${c('tong, trangThai')}`, '<i>(same index as Q1)</i>', 'Carries projected fields so Q5 is <b>covered</b> with no extra write cost'],
  ['Q2 delivery queue', `E ${c('trangThai')} · E ${c('tinh')} · S ${c('ngay')}`, `<span style="white-space:nowrap">${c('{ trangThai: 1, tinh: 1, ngay: 1 }')}</span>`, 'Two equalities then ascending sort; <b>limit(50)</b> stops at 50 keys'],
  ['Q3 large recent', `E ${c('trangThai')} ($in) · S ${c('tong')} · R ${c('ngay')}`, `<span style="white-space:nowrap">${c('{ trangThai: 1, tong: -1, ngay: 1 }')}</span>`, `${c('$in')} before sort ⇒ <b>SORT_MERGE</b>; range ${c('ngay')} goes last`],
  ['Q4 product recall', `E ${c('items.sp')} · R ${c('ngay')}`, `<span style="white-space:nowrap">${c("{ 'items.sp': 1, ngay: 1 }")}</span>`, 'Multikey (one array field only); cannot be covered, <b>FETCH</b> expected'],
], { co: 16, crit: true, hl: [0, 1] })}
${box('Design rule', 'Classify every field first (<b>E → S → R</b>, plus returned fields for coverage), then merge overlapping prefixes so you build <b>four indexes, not five</b>.', 'xanh')}`,
  },

  {
    t: 'Deep dive: one shared index for Q1 and Q5',
    body: `
${sharedIdx()}
${two(
  box('Why share one index?', `A separate ${c('{ khach: 1, ngay: -1 }')} is a <b>redundant prefix</b>: every insert would maintain two B-trees for zero read benefit.`, 'xanh'),
  box('The _id: 0 rule for Q5', `MongoDB projects ${c('_id')} by default. Forget ${c('_id: 0')} and MongoDB must <b>FETCH</b> every order — breaking coverage.`, 'do2'),
)}`,
  },

  {
    t: 'Deep dive: Q3 SORT_MERGE and Q4 multikey',
    body: `
${q3q4()}
${two(
  box('Why tong before ngay in Q3?', `${c('$in')} acts as equality before sort (${c('tong: -1')}), letting ${c('SORT_MERGE')} feed ${c('limit(20)')} directly. Putting range ${c('ngay')} first forces an in-memory ${c('SORT')}.`, 'lam'),
  box('Why Q4 keeps a FETCH', `${c('items.sp')} indexes an array (multikey) and Q4 returns ${c('_id')}. Reading 1,044 matching docs via ${c('IXSCAN + FETCH')} takes just <b>2 ms</b>.`, ''),
)}`,
  },

  {
    t: 'Step 4 — Idempotent index script (lab4-giai.js)',
    body: `
${mongosh(`function taoIndexLab4() {
  return [
    db.don.createIndex({ khach: 1, ngay: -1, tong: 1, trangThai: 1 }), // Q1 + Q5
    db.don.createIndex({ trangThai: 1, tinh: 1, ngay: 1 }),            // Q2
    db.don.createIndex({ trangThai: 1, tong: -1, ngay: 1 }),           // Q3
    db.don.createIndex({ 'items.sp': 1, ngay: 1 }),                    // Q4
  ];
}`, { sm: true })}
${two(
  term(`ch4> load('/demo/lab4-giai.js'); taoIndexLab4()
[
  'khach_1_ngay_-1_tong_1_trangThai_1',
  'trangThai_1_tinh_1_ngay_1',
  'trangThai_1_tong_-1_ngay_1',
  'items.sp_1_ngay_1'
]`, { sm: true, title: 'Run 1 — builds the 4 indexes' }),
  term(`ch4> load('/demo/lab4-giai.js'); taoIndexLab4()
[
  'khach_1_ngay_-1_tong_1_trangThai_1',
  'trangThai_1_tinh_1_ngay_1',
  'trangThai_1_tong_-1_ngay_1',
  'items.sp_1_ngay_1'
]`, { sm: true, title: 'Run 2 — safe no-op, nothing rebuilt' }),
)}
${box('Idempotent by design', `${c('createIndex')} with an identical key and options returns the existing name and builds nothing — safe to run on every deployment.`, 'xanh')}`,
  },

  {
    t: 'Trap: same key, different options → conflict error',
    body: `
${runMongo(`try {
  db.don.createIndex({ trangThai: 1, tinh: 1, ngay: 1 }, { unique: true });
} catch (e) { \`\${e.codeName}: \${e.message.slice(0, 95)}…\` }`,
`IndexKeySpecsConflict: An existing index has the same name as the requested index.
  When index names are not specified,…`,
{ sm: true, hl: [2], hlOut: [1, 2] })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Expect ${c('createIndex')} to modify options</b></p>
<p style="font-size:19px;margin:8px 0 0">Adding ${c('{ unique: true }')} to an existing key never silently alters the index. MongoDB throws <b>IndexKeySpecsConflict</b> and aborts your script.</p>`,
  `<p style="font-size:20px;margin:0"><b>Change options via explicit migration</b></p>
<p style="font-size:19px;margin:8px 0 0">To alter options on an existing index, <b>drop + create</b> in a planned migration (or create under a new name first, then drop the old one).</p>`,
)}
${box('Why MongoDB refuses silently changing indexes', 'Rebuilding an index with new constraints (like <b>unique</b>) can fail on existing duplicates and lock resources — the change must be deliberate.', 'lam')}`,
  },

  {
    t: 'Step 5 — Measure after: all IXSCAN, zero SORT',
    body: `
${zm(term(`ch4> load('/demo/lab4-do.js'); console.table(doHet())
┌─────────┬───────────────────┬──────────────────────────────────────┬──────────────────────────────────┬──────┬──────┬──────┬────┐
│ (index) │ ten               │ index                                │ keHoach                          │ n    │ keys │ docs │ ms │
├─────────┼───────────────────┼──────────────────────────────────────┼──────────────────────────────────┼──────┼──────┼──────┼────┤
│ 0       │ 'Q1_lichSuKhach'  │ 'khach_1_ngay_-1_tong_1_trangThai_1' │ 'LIMIT←FETCH←IXSCAN'             │ 10   │ 10   │ 10   │ 4  │
│ 1       │ 'Q2_hangChoGiao'  │ 'trangThai_1_tinh_1_ngay_1'          │ 'LIMIT←FETCH←IXSCAN'             │ 50   │ 50   │ 50   │ 1  │
│ 2       │ 'Q3_donLonGanDay' │ 'trangThai_1_tong_-1_ngay_1'         │ 'LIMIT←FETCH←SORT_MERGE←IXSCAN'  │ 20   │ 49   │ 20   │ 0  │
│ 3       │ 'Q4_donCoSanPham' │ 'items.sp_1_ngay_1'                  │ 'PROJECTION_SIMPLE←FETCH←IXSCAN' │ 1044 │ 1044 │ 1044 │ 2  │
│ 4       │ 'Q5_tomTatKhach'  │ 'khach_1_ngay_-1_tong_1_trangThai_1' │ 'PROJECTION_COVERED←IXSCAN'      │ 19   │ 19   │ 0    │ 0  │
└─────────┴───────────────────┴──────────────────────────────────────┴──────────────────────────────────┴──────┴──────┴──────┴────┘`, { sm: true, hl: [7, 9] }), 0.88)}
${cards([
  ['Q1 & Q2 — exact 1:1', `<b>10 → 10 (4 ms)</b> and <b>50 → 50 (1 ms)</b>. ${c('LIMIT')} stops the index scan the moment the page is full.`],
  ['Q3 — SORT_MERGE (0 ms)', `Merges two ${c('$in')} streams already ordered by ${c('tong: -1')}: only <b>49 keys</b> checked for <b>20 docs</b>, no RAM ${c('SORT')}.`],
  ['Q5 — Covered (0 docs!)', `${c('PROJECTION_COVERED←IXSCAN')}: <b>19 keys, 0 docs, 0 ms</b>. Q4 scans 1,044 matching docs in <b>2 ms</b>.`],
], 3)}
${box('All five lab goals passed', `Every screen now runs ${c('IXSCAN')} with <b>zero in-memory ${c('SORT')}</b>, ${c('keys ≈ docs ≈ nReturned')}, and <b>Q5 is fully covered</b> (${c('0')} docs fetched).`, 'xanh')}`,
  },

  {
    t: 'Before vs after: the proof in numbers',
    body: `
${beforeAfter()}
${box('Same queries, same 1,000,000 orders — ~279× lower total latency', 'Every screen switched from <b>COLLSCAN</b> to <b>IXSCAN</b>, all four in-memory <b>SORT</b> stages disappeared, and combined runtime dropped from <b>1,952 ms → 7 ms</b>.', 'xanh')}`,
  },

  {
    t: 'Step 6a — Index size cost vs data size',
    body: `
${term(`ch4> db.adminCommand({ fsync: 1 }); const s = db.don.stats({ scale: 1048576 });
ch4> ({ MB_duLieu: +s.size.toFixed(1), MB_index: Object.fromEntries(
...    Object.entries(s.indexSizes).map(([k, v]) => [k, +v.toFixed(1)])) })
{
  MB_duLieu: 164.4,
  MB_index: {
    _id_: 29.4,
    'khach_1_ngay_-1_tong_1_trangThai_1': 34.7,
    trangThai_1_tinh_1_ngay_1: 11.7,
    'trangThai_1_tong_-1_ngay_1': 19.5,
    'items.sp_1_ngay_1': 26
  }
}`, { sm: true, hl: [5, 8, 11] })}
${sizeBars()}`,
  },

  {
    t: 'Step 6b — Proving every index is used ($indexStats)',
    body: `
${runMongo(`load('/demo/lab4-do.js');
Object.values(TRUY_VAN).forEach((q) => q().toArray()); // real runs, NOT explain
db.don.aggregate([
  { $indexStats: {} },
  { $project: { _id: 0, name: 1, ops: '$accesses.ops' } }, { $sort: { name: 1 } }
]).toArray()`,
`[
  { name: '_id_', ops: Long('3') },
  { name: 'items.sp_1_ngay_1', ops: Long('1') },
  { name: 'khach_1_ngay_-1_tong_1_trangThai_1', ops: Long('2') },
  { name: 'trangThai_1_tinh_1_ngay_1', ops: Long('1') },
  { name: 'trangThai_1_tong_-1_ngay_1', ops: Long('1') }
]`, { sm: true, hl: [2], hlOut: [4] })}
${two(
  box('Zero dead weight', `Every index shows <b>ops ≥ 1</b>. The shared index shows <b>ops: 2</b> — proving both Q1 and Q5 hit it.`, 'xanh'),
  box('Classic trap: explain() ≠ ops', `${c('explain()')} is <b>never counted</b> in ${c('$indexStats')}. Always run real queries (${c('.toArray()')}) first, or every counter stays 0.`, 'do2'),
)}`,
  },

  {
    t: 'Rubric (10 points) & common deductions',
    body: `
${bang(['Criterion', 'Pts'], [
  ['Before/after tables with all 5 counters for all 5 queries on the 1,000,000-order dataset', '<b>2</b>'],
  [`Correct E/S/R classification for every field, including ${c('$in')} as equality &amp; Q2/Q3 sort directions`, '<b>2</b>'],
  [`All five queries ${c('IXSCAN')} with ${c('keys ≈ docs ≈ nReturned')} and zero ${c('SORT')} stages`, '<b>2</b>'],
  [`Q5 covered (${c('PROJECTION_COVERED')}, 0 docs) <b>and</b> Q1 + Q5 served by one index — <b>4 indexes total</b>`, '<b>2</b>'],
  [`Idempotent script (2× run shown) + index sizes and ${c('$indexStats')} after real runs (not explain)`, '<b>2</b>'],
], { co: 16, crit: true })}
${vsd(
  `<ul style="font-size:18px;padding-left:22px;gap:3px">
<li>5 separate single-field indexes (<b>−3</b>)</li>
<li>Range before sort in Q3 (<b>−2</b>)</li>
<li>Q5 "covered" with ${c('_id')} still returned (<b>−1</b>)</li>
<li>Separate Q1 index next to Q5 (<b>−1</b>, redundant prefix)</li>
<li>${c('$indexStats')} read after explain only → 0s (<b>−1</b>)</li>
</ul>`,
  `<ul style="font-size:18px;padding-left:22px;gap:3px">
<li>4 ESR compound indexes — every field justified</li>
<li>${c('tong: -1')} before ${c('ngay: 1')} in Q3 (${c('SORT_MERGE')})</li>
<li>Explicit ${c('_id: 0')} in Q5 → 0 documents fetched</li>
<li>One shared index serves both Q1 and Q5</li>
<li>Run real queries before reading ${c('$indexStats')}</li>
</ul>`,
  '✗ Common deductions', '✓ Full 10/10 checklist',
)}`,
  },

  {
    t: 'Defending your design in a production review',
    body: `
${icards([
  [icOrder, 'Why tong before ngay in Q3, after in Q1?', `Q3 sorts by ${c('tong: -1')} (S before R). Q1/Q5 sort by ${c('ngay: -1')} and append ${c('tong')} only to cover Q5.`],
  [icLayers, 'Q4 still has FETCH — can it be covered?', `No — ${c('items.sp')} is a multikey array index and Q4 returns ${c('_id')}. Fetching 1,044 docs takes 2 ms and is expected.`],
  [icMem, '8 GB RAM & 40 GB orders (~22 GB indexes)?', `Indexes (~56% of data) will not all fit in WiredTiger cache (~3.5 GB). Check active <b>working set</b>, disk IOPS, or partial/archive indexes.`],
  [icWarn, 'Someone adds tinh to Q5 next month?', `Q5 loses ${c('PROJECTION_COVERED')} and falls back to ${c('FETCH')} (19 docs). Measure the impact before widening the index.`],
], 2, { fs: 18 })}
${box('Deploy safely · How to roll out these indexes on 40 GB of production orders without slowing the shop?', 'Use an <b>idempotent migration</b> during low traffic (or rolling index builds on replica set members), while monitoring WiredTiger cache pressure, disk IOPS and replication lag.', 'lam')}`,
  },

  {
    t: 'Honest limits & connect to your project (mgo-moc-4)',
    body: two(
      cot(
        `<div style="font-weight:800;color:#b85a2b;font-size:21px">What this design does NOT handle (README)</div>`,
        icards([
          [icSplit, 'Long $in list in Q3', `Many statuses mean ${c('SORT_MERGE')} merges many branches — re-measure if statuses multiply.`],
          [icChart, 'Q4 reads all 1,044 matching orders', 'If a screen only needs monthly counts, aggregate on the index or keep a pre-computed counter (Lesson 3.3).'],
          [icPen, 'Write cost of 5 indexes unmeasured', 'Every order insert updates all 5 B-trees — benchmark insert latency before shipping (Advanced task).'],
        ], 1, { fs: 17 }),
      ),
      cot(
        box('Milestone 4 — your own project (mgo-moc-4)', `<div style="zoom:0.88">${steps([
          'Generate <b>≥ 100,000 docs</b> for your topic',
          'Measure your <b>5 key queries</b> before &amp; after',
          'Design <b>ESR</b> compound index + README "why"',
          'Write an <b>idempotent script</b> safe to run twice',
        ])}</div>`, 'lam'),
        box('Advanced stretch goals', 'Add <b>one covered query</b> and measure <b>100,000-insert speed</b> with vs without your indexes.', ''),
        box('Reuse the harness', `Keep ${c('lab4-do.js')} (${c('doHet()')}) — simply replace ${c('TRUY_VAN')} with your own five queries.`, 'xanh'),
      ),
    ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why do <b>Q1</b> and <b>Q5</b> share ${c('{ khach: 1, ngay: -1, tong: 1, trangThai: 1 }')} — and what single projection mistake breaks Q5's covered plan?</li>
<li>What happens when you run ${c('taoIndexLab4()')} a second time versus requesting the same key with ${c('{ unique: true }')}?</li>
<li>You run ${c('doHet()')} (${c('explain')}) and immediately query ${c('$indexStats')}, seeing ${c('ops: 0')} everywhere. Are your indexes unused?</li>
</ol>
${box('Answers', `1) Q1 uses the left prefix <b>(khach, ngay)</b> while Q5 reads all 4 fields from index leaves; omitting ${c('_id:\u00A00')} forces a FETCH. 2) Identical spec is a safe <b>no-op</b>; different options throw ${c('IndexKeySpecsConflict')} (drop + create required). 3) No — ${c('explain()')} is not counted; execute the real queries (${c('.toArray()')}) first.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${bang(['Key term', 'Meaning'], [
  ['Before/after measurement', 'The same counters for the same queries on the same data, before and after the change — the only acceptable proof.'],
  ['Idempotent script', `Safe to run several times: ${c('createIndex')} with an identical spec does nothing the second time.`],
  ['IndexKeySpecsConflict', 'Error when an index with the same name/key already exists with different options.'],
  ['Shared index', 'One compound index serving several queries through its prefixes (like Q1 + Q5).'],
], { co: 19, crit: true })}
<p style="font-size:21px;margin:4px 0 0">Four well-ordered indexes cut CT Shop's five slow screens from <b>315–600 ms (COLLSCAN)</b> down to <b>0–4 ms (IXSCAN)</b> for <b>+91.9 MB</b>.</p>
${two(
  box('Chapter 4 complete', 'Measure → classify E/S/R → design fewest indexes → build idempotently → prove speed, size cost and real usage.', 'xanh'),
  box('Next up', `Apply this exact lab workflow to your own schema in <b>Milestone 4 (${c('mgo-moc-4')})</b> — reuse ${c('lab4-do.js')}!`, 'lam'),
)}`,
  },
]);
