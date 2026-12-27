/**
 * mgo-04-5 — MongoDB · Chapter 4 · Lesson 4.5 "Covered queries, index cost and unused indexes" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 4 · Lesson 4.5). Mọi lệnh mongosh và output đều lấy từ lần chạy thật trong bài web.
 */
import { lamDeck, mongosh, term, runMongo, tbl, bang, two, cot, box, steps, cards, icards, iconSvg, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-5',
  code: 'MGO 4.5',
  title: 'Covered queries, index cost and unused indexes',
  sub: 'PROJECTION_COVERED · COUNT_SCAN · write amplification · $indexStats · hideIndex',
};

/* SVG 1: Everyday analogy — cashier's receipt list (covered) vs walking to the warehouse (FETCH). */
const receiptVsWarehouse = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs><marker id="m45a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="6" width="528" height="272" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="272" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Receipt list = Covered query</text>
  <text x="272" y="66" text-anchor="middle" font-size="17" fill="#404040">Customer: “What did I buy, and how much?”</text>
  <rect x="40" y="84" width="464" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="272" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Index: { khach: 1, ngay: -1, tong: 1 }</text>
  <text x="64" y="146" font-size="17" fill="#333" font-family="Menlo,monospace">KH01234 | 2026-03-14 | 420,000</text>
  <text x="64" y="176" font-size="17" fill="#333" font-family="Menlo,monospace">KH01234 | 2026-03-09 | 185,000</text>
  <text x="272" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">IXSCAN → PROJECTION_COVERED · 0 docs read</text>
  <text x="272" y="258" text-anchor="middle" font-size="16" fill="#555">Cashier answers directly from the printed list</text>

  <rect x="574" y="6" width="528" height="272" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="838" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Walk to warehouse = FETCH</text>
  <text x="838" y="66" text-anchor="middle" font-size="17" fill="#404040">Customer: “…and which colour / city was it?”</text>
  <rect x="598" y="84" width="186" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="691" y="118" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">Index key</text>
  <text x="691" y="148" text-anchor="middle" font-size="16" fill="#555">finds doc pointer</text>
  <text x="691" y="174" text-anchor="middle" font-size="16" fill="#c0392b">missing field!</text>
  <line x1="788" y1="142" x2="848" y2="142" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m45a)"/>
  <text x="818" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">walk</text>
  <rect x="854" y="84" width="224" height="114" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="966" y="116" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Collection doc</text>
  <text x="872" y="148" font-size="16" fill="#333" font-family="Menlo,monospace">{ _id, khach,</text>
  <text x="872" y="176" font-size="16" fill="#333" font-family="Menlo,monospace">  tinh, items }</text>
  <text x="838" y="232" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">IXSCAN → FETCH · 23 docs opened</text>
  <text x="838" y="258" text-anchor="middle" font-size="16" fill="#555">Must walk to the warehouse and open every box</text>
</svg>`;

/* SVG 2: Execution stage pipeline — FETCH vs PROJECTION_COVERED. */
const planPipeline = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="m45b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m45g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="8" y="45" font-size="19" font-weight="800" fill="#a52a1d">Not covered</text>
  <rect x="160" y="12" width="160" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="240" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">IXSCAN</text>
  <line x1="322" y1="38" x2="378" y2="38" stroke="#b85a2b" stroke-width="3" marker-end="url(#m45b)"/>
  <rect x="384" y="12" width="236" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="502" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">FETCH (23 docs)</text>
  <line x1="622" y1="38" x2="678" y2="38" stroke="#b85a2b" stroke-width="3" marker-end="url(#m45b)"/>
  <rect x="684" y="12" width="276" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="822" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">PROJECTION_SIMPLE</text>
  <text x="980" y="45" font-size="18" font-weight="800" fill="#c0392b">docs: 23</text>

  <text x="8" y="123" font-size="19" font-weight="800" fill="#1f6b40">Covered</text>
  <rect x="160" y="90" width="160" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="240" y="123" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">IXSCAN</text>
  <line x1="322" y1="116" x2="676" y2="116" stroke="#2f7d4f" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#m45g)"/>
  <text x="502" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">skips FETCH completely!</text>
  <rect x="684" y="90" width="276" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="822" y="123" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">PROJECTION_COVERED</text>
  <text x="980" y="123" font-size="18" font-weight="800" fill="#1f6b40">docs: 0</text>
</svg>`;

/* SVG 3: COUNT_SCAN vs COLLSCAN visual. */
const countScanSvg = () => `<svg viewBox="0 0 1110 138" width="1110" height="138" font-family="Arial">
  <rect x="8" y="6" width="530" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="273" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">COUNT ← COUNT_SCAN (covered)</text>
  <rect x="28" y="48" width="490" height="40" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="116" y="50" width="308" height="36" rx="4" fill="#2f7d4f" opacity=".22" stroke="#2f7d4f" stroke-width="2"/>
  <text x="270" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">KH01234 · 2026+ (14 keys)</text>
  <text x="273" y="116" text-anchor="middle" font-size="16" fill="#404040">Counts keys inside the index range · 0 documents touched</text>

  <rect x="572" y="6" width="530" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="837" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">countDocuments over COLLSCAN</text>
  <rect x="592" y="48" width="490" height="40" rx="6" fill="#c0392b" opacity=".14" stroke="#c0392b" stroke-width="2"/>
  <text x="837" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Scans every document in the collection</text>
  <text x="837" y="116" text-anchor="middle" font-size="16" fill="#404040">Expensive: pulls full documents through cache or disk</text>
</svg>`;

/* SVG 4: Warm-cache benchmark bars (846 ms vs 572 ms). */
const benchBars = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <text x="8" y="32" font-size="19" font-weight="700" fill="#404040">Whole doc (FETCH)</text>
  <rect x="236" y="8" width="580" height="32" rx="6" fill="#e08a1e"/>
  <text x="830" y="32" font-size="20" font-weight="800" fill="#b85a2b">846 ms</text>

  <text x="8" y="78" font-size="19" font-weight="700" fill="#1f6b40">Covered (docs: 0)</text>
  <rect x="236" y="54" width="392" height="32" rx="6" fill="#2f7d4f"/>
  <text x="642" y="78" font-size="20" font-weight="800" fill="#1f6b40">572 ms  (~1/3 faster in warm RAM)</text>

  <text x="8" y="114" font-size="17" fill="#555">2,000 customer pages, warm cache — when working set &gt; RAM, every avoided FETCH saves a disk read.</text>
</svg>`;

/* SVG 5: Update benchmark bars (write amplification). */
const updateBars = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <text x="8" y="22" font-size="18" font-weight="800" fill="#a52a1d">Update indexed field (khach) — 50,000 docs</text>
  <text x="20" y="54" font-size="17" font-weight="700" fill="#245077">c1 (khach in 1 idx)</text>
  <rect x="240" y="34" width="316" height="28" rx="5" fill="#336791"/>
  <text x="568" y="54" font-size="18" font-weight="700" fill="#245077">1,756 ms</text>

  <text x="20" y="88" font-size="17" font-weight="700" fill="#a52a1d">c5 (khach in 5 idx)</text>
  <rect x="240" y="68" width="534" height="28" rx="5" fill="#c0392b"/>
  <text x="786" y="88" font-size="18" font-weight="800" fill="#c0392b">2,965 ms  (~1.7× slower!)</text>

  <text x="8" y="124" font-size="18" font-weight="800" fill="#1f6b40">Update unindexed field (ghiChu) — 50,000 docs</text>
  <text x="20" y="152" font-size="17" font-weight="700" fill="#245077">c1 (2 idx total)</text>
  <rect x="240" y="133" width="309" height="20" rx="4" fill="#336791"/>
  <text x="560" y="149" font-size="17" font-weight="700" fill="#245077">1,717 ms</text>

  <text x="20" y="177" font-size="17" font-weight="700" fill="#1f6b40">c5 (6 idx total)</text>
  <rect x="240" y="158" width="299" height="20" rx="4" fill="#2f7d4f"/>
  <text x="550" y="174" font-size="17" font-weight="800" fill="#1f6b40">1,660 ms  (same — 0 indexes touched)</text>
</svg>`;

/* SVG 6: Memory footprint (data vs index MB) + WiredTiger RAM cache. */
const ramChart = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <rect x="8" y="6" width="698" height="206" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="26" y="34" font-size="18" font-weight="800" fill="#262626">Data vs Index size (from c.stats)</text>
  <rect x="430" y="18" width="18" height="18" rx="3" fill="#336791"/><text x="456" y="33" font-size="16" fill="#404040">Data MB</text>
  <rect x="552" y="18" width="18" height="18" rx="3" fill="#e08a1e"/><text x="578" y="33" font-size="16" fill="#404040">Index MB</text>

  <text x="26" y="76" font-size="17" font-weight="700" fill="#404040">c1 (2 idx)</text>
  <rect x="136" y="54" width="130" height="32" rx="4" fill="#336791"/>
  <rect x="268" y="54" width="63" height="32" rx="4" fill="#e08a1e"/>
  <text x="344" y="76" font-size="17" fill="#404040">9.9 + 4.8 MB</text>

  <text x="26" y="124" font-size="17" font-weight="700" fill="#a52a1d">c5 (6 idx)</text>
  <rect x="136" y="102" width="130" height="32" rx="4" fill="#336791"/>
  <rect x="268" y="102" width="274" height="32" rx="4" fill="#c0392b"/>
  <text x="554" y="124" font-size="17" font-weight="800" fill="#c0392b">20.9 MB (4×!)</text>

  <text x="26" y="182" font-size="17" font-weight="700" fill="#245077">don (3 idx)</text>
  <rect x="136" y="160" width="248" height="32" rx="4" fill="#336791"/>
  <rect x="386" y="160" width="122" height="32" rx="4" fill="#e08a1e"/>
  <text x="520" y="182" font-size="17" font-weight="700" fill="#404040">164.4 + 81.3 MB</text>

  <rect x="726" y="6" width="376" height="206" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="914" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">WiredTiger RAM Cache</text>
  <rect x="756" y="50" width="316" height="40" rx="8" fill="#336791"/>
  <text x="914" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Hot collection data pages</text>
  <rect x="756" y="98" width="316" height="40" rx="8" fill="#e08a1e"/>
  <text x="914" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">Hot index pages (share RAM!)</text>
  <text x="914" y="168" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Working set &gt; RAM → disk reads</text>
  <text x="914" y="194" text-anchor="middle" font-size="16" fill="#555">Discord’s story (Lesson 3.5) began here</text>
</svg>`;

/* SVG 7: Redundant prefix overlap. */
const prefixSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <text x="10" y="42" font-size="18" font-weight="800" fill="#1f6b40">Compound (keep)</text>
  <rect x="196" y="12" width="196" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="294" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">khach: 1</text>
  <rect x="396" y="12" width="196" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="494" y="43" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">ngay: -1</text>
  <rect x="596" y="12" width="186" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="689" y="43" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">tong: 1</text>
  <text x="802" y="43" font-size="17" font-weight="700" fill="#1f6b40">serves { khach } too!</text>

  <text x="10" y="114" font-size="18" font-weight="800" fill="#c0392b">Single (drop!)</text>
  <rect x="196" y="84" width="196" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="294" y="115" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">khach: 1</text>
  <text x="414" y="102" font-size="17" font-weight="800" fill="#c0392b">Leftmost prefix — pure duplicate cost</text>
  <text x="414" y="128" font-size="16" fill="#555">Also redundant: exact reverse of a single-field index ({ a: -1 } vs { a: 1 })</text>
</svg>`;

/* Crisp 24x24 line icons for icards. */
const icoCheck = iconSvg('<path d="M9 12l2 2 4-4"/><rect x="3" y="4" width="18" height="16" rx="2"/>', '#2f7d4f');
const icoWrite = iconSvg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', '#c0392b');
const icoRam   = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#336791');
const icoTrash = iconSvg('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>', '#e08a1e');
const icoId    = iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M7 14h10"/>', '#c0392b');
const icoPlus  = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', '#e08a1e');
const icoArr   = iconSvg('<path d="M8 4H5v16h3M16 4h3v16h-3M10 9h4M10 15h4"/>', '#336791');
const icoAdd   = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15h6"/>', '#2f7d4f');
const icoDup   = iconSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.5' }, [
  {
    cover: true,
    t: 'Covered queries, index cost<br>and unused indexes',
    sub: 'Skip FETCH when the index holds every field —<br>and keep only the indexes that earn their cost.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoCheck, 'Covered queries & COUNT_SCAN', 'Answer reads and counts from index keys only (<b>totalDocsExamined: 0</b>) — and spot the 3 mistakes that silently break covering.'],
  [icoWrite, 'Update cost & write amplification', 'Measure how updates pay only for indexes touching the modified field (~1.7× slower with 5 indexes vs 1), while inserts pay for all.'],
  [icoRam, 'Memory & WiredTiger cache', 'Compare <b>totalIndexSize()</b> with RAM: hot index pages compete with hot data pages for cache space.'],
  [icoTrash, 'Find & remove unused indexes', 'Audit with <b>$indexStats</b> and prefix rules, then follow the safe 4-step <b>hideIndex → dropIndex</b> workflow.'],
], 2, { fs: 20 })}
${box('Coming from PostgreSQL?', `MongoDB’s ${c('PROJECTION_COVERED')} is PostgreSQL’s <b>Index Only Scan</b> (${c('INCLUDE')} columns, PG 9.2), and ${c('$indexStats')} matches ${c('pg_stat_user_indexes.idx_scan')}.`, 'lam')}`,
  },

  {
    t: 'Everyday picture: the receipt and the warehouse',
    body: `
${receiptVsWarehouse()}
<p style="font-size:22px;margin:0">Every plan so far ended with <b>FETCH</b>: find keys in the index, then open the documents. If the index already contains every field the query needs, that second step disappears.</p>
${two(
  box('Covered query', 'Answers from the index keys alone — <b>no trip to the collection</b>.', 'xanh'),
  box('FETCH', 'Reads matching documents whenever <b>any</b> needed field is missing from the index.', ''),
)}`,
  },

  {
    t: 'From FETCH to PROJECTION_COVERED: four versions',
    body: `
<p style="font-size:21px;margin:0">Customer history screen on ${c('db.don')} with index ${c('{ khach: 1, ngay: -1, tong: 1 }')}:</p>
${runMongo(
`// f(cursor) extracts winningPlan stages, nReturned, totalKeysExamined, totalDocsExamined
const q = { khach: 'KH01234' }, s = { ngay: -1 };
({ layCaTaiLieu:            f(db.don.find(q).sort(s)),
   chiTruongTrongIndex_coId: f(db.don.find(q, { ngay: 1, tong: 1 }).sort(s)),
   chiTruongTrongIndex_boId: f(db.don.find(q, { _id: 0, ngay: 1, tong: 1 }).sort(s)),
   themMotTruongNgoai:       f(db.don.find(q, { _id: 0, ngay: 1, tong: 1, tinh: 1 })) })`,
`{
  layCaTaiLieu:             { keHoach: 'FETCH ← IXSCAN',                     n: 23, keys: 23, docs: 23 },
  chiTruongTrongIndex_coId: { keHoach: 'PROJECTION_SIMPLE ← FETCH ← IXSCAN', n: 23, keys: 23, docs: 23 },
  chiTruongTrongIndex_boId: { keHoach: 'PROJECTION_COVERED ← IXSCAN',        n: 23, keys: 23, docs: 0  },
  themMotTruongNgoai:       { keHoach: 'PROJECTION_SIMPLE ← FETCH ← IXSCAN', n: 23, keys: 23, docs: 23 }
}`,
{ hl: [5], hlOut: [4] })}
${box('Only one version is covered', `Excluding ${c('_id: 0')} lets MongoDB read ${c('ngay')} and ${c('tong')} straight from index keys: <span style="white-space:nowrap">${c('PROJECTION_COVERED ← IXSCAN')}</span>, <b>0 documents examined</b>.`, 'xanh')}`,
  },

  {
    t: 'Inside the plan: why three versions still FETCH',
    body: `
${planPipeline()}
${bang(
  ['Query version', 'Projection', 'Winning plan', 'Docs', 'Why'],
  [
    ['1. Whole doc', '(none)', c('FETCH ← IXSCAN'), '23', 'Returns every field in each order'],
    ['2. Forgot _id', c('{ ngay: 1, tong: 1 }'), c('PROJECTION_SIMPLE ← FETCH'), '23', `${c('_id')} is included by default &amp; not in index`],
    ['3. Covered ✓', c('{ _id: 0, ngay: 1, tong: 1 }'), c('PROJECTION_COVERED ← IXSCAN'), '<span class="xanh">0</span>', 'Every needed field lives in the index'],
    ['4. Extra field', c('{ _id: 0, ngay, tong, tinh }'), c('PROJECTION_SIMPLE ← FETCH'), '23', `${c('tinh')} is outside the index → back to FETCH`],
  ],
  { crit: true, hl: [2], co: 19 },
)}`,
  },

  {
    t: 'Covered counting: COUNT_SCAN',
    body: `
${runMongo(
`const x = db.don.explain('executionStats').count({
  khach: 'KH01234', ngay: { $gte: ISODate('2026-01-01') }
});
({ stage: x.queryPlanner.winningPlan.stage + ' ← ' + x.queryPlanner.winningPlan.inputStage.stage,
   n: x.executionStats.executionStages.nCounted, docs: x.executionStats.totalDocsExamined })`,
`{ stage: 'COUNT ← COUNT_SCAN', n: 14, docs: 0 }`,
{ hlOut: [1] })}
${countScanSvg()}
${box('Why profile badges stay fast', `“Number of orders this year” counts 14 keys with <b>0 documents read</b> when an index matches — versus scanning full documents with ${c('countDocuments')} over a ${c('COLLSCAN')}.`, 'xanh')}`,
  },

  {
    t: 'How much faster is a covered query?',
    body: `
${runMongo(
`const vong = (pj) => {
  const t = Date.now();
  for (let i = 1; i <= 2000; i++)
    db.don.find({ khach: 'KH' + String(i).padStart(5, '0') }, pj).sort({ ngay: -1 }).toArray();
  return Date.now() - t;
};
vong({}); ({ ms_caTaiLieu: vong({}), ms_phu: vong({ _id: 0, ngay: 1, tong: 1 }) })`,
`{ ms_caTaiLieu: 846, ms_phu: 572 }`,
{ hlOut: [1] })}
${benchBars()}
${box('Use it selectively', 'Warm RAM gain is ~1/3. The huge win hits when <b>working set &gt; RAM</b> (Lesson 3.5): compact index pages stay cached while FETCH risks disk I/O.', 'lam')}`,
  },

  {
    t: 'Arrays and other limits that break covering',
    body: `
${runMongo(
`db.don.createIndex({ khach: 1, 'items.sp': 1 });
const x = db.don.find({ khach: 'KH01234' }, { _id: 0, 'items.sp': 1 })
  .hint('khach_1_items.sp_1').explain('executionStats');
({ stage: x.queryPlanner.winningPlan.stage, docs: x.executionStats.totalDocsExamined });`,
`{ stage: 'PROJECTION_DEFAULT', docs: 23 }`,
{ hlOut: [1] })}
${icards([
  [icoId, '1. Default _id', `Forgetting ${c('_id: 0')} forces FETCH unless ${c('_id')} itself is added to the index.`],
  [icoPlus, '2. Any unindexed field', `Adding one extra field (like ${c('tinh')}) to filter or projection sends the plan back to FETCH.`],
  [icoArr, '3. Arrays &amp; computed', `Multikey indexes store <b>one element per key</b> and cannot rebuild arrays; whole embedded-doc matches &amp; computed projections also block covering.`],
], 3, { fs: 18 })}
${box('Why arrays fail', 'An array key only holds a single item at a time — MongoDB must still read the document to reconstruct the full array.', 'do2')}`,
  },

  {
    t: 'Trap: “the projection is small, so it is covered”',
    giua: true,
    body: `
${vsd(
  `<p style="font-size:20px;margin:0 0 8px"><b>Assuming a short projection skips FETCH</b></p>
${mongosh(`// Looks small — still reads 23 docs!
db.don.find(
  { khach: 'KH01234' },
  { ngay: 1, tong: 1 }   // _id still included!
).sort({ ngay: -1 })`, { sm: true, hl: [4] })}
<p style="font-size:19px;margin:8px 0 0">Projection trims <b>network bytes</b>, not document reads. Even if covered today, one extra field added months later breaks it silently.</p>`,
  `<p style="font-size:20px;margin:0 0 8px"><b>Explicitly exclude _id &amp; assert in a test</b></p>
${mongosh(`// Covered — verify with explain()
const ex = db.don.find(
  { khach: 'KH01234' },
  { _id: 0, ngay: 1, tong: 1 }
).sort({ ngay: -1 }).explain('executionStats');`, { sm: true, hl: [4] })}
<p style="font-size:19px;margin:8px 0 0">If a hot query <b>must</b> stay covered, write an automated test asserting ${c('totalDocsExamined === 0')}.</p>`,
  '✗ Wrong assumption',
  '✓ Verified in explain',
)}
${box('Rule of thumb', `Never guess from the projection alone: open ${c('explain(\'executionStats\')')} and confirm ${c('PROJECTION_COVERED')} + ${c('totalDocsExamined: 0')}.`, 'lam')}`,
  },

  {
    t: 'Index cost measured on updates',
    body: `
<p style="font-size:21px;margin:0">50,000 orders: ${c('c1')} has ${c('khach')} in <b>1</b> index; ${c('c5')} in <b>5</b>. Update ${c('khach')} vs unindexed ${c('ghiChu')}:</p>
${runMongo(
`// bulkWrite 50,000 updateOne ops (ordered: false) on c1 vs c5
({ ms_suaKhach_coTrong5Index: { c1: sua(db.c1, 'khach'),  c5: sua(db.c5, 'khach') },
   ms_suaGhiChu_khongIndex:   { c1: sua(db.c1, 'ghiChu'), c5: sua(db.c5, 'ghiChu') } })`,
`{
  ms_suaKhach_coTrong5Index: { c1: 1756, c5: 2965 },
  ms_suaGhiChu_khongIndex: { c1: 1717, c5: 1660 }
}`,
{ hlOut: [2] })}
${updateBars()}`,
  },

  {
    t: 'Write amplification: which writes pay for an index?',
    body: `
<p style="margin:0">${kw('Write amplification', 'one logical write causes multiple physical writes — one per affected index')}</p>
${bang(
  ['Operation', 'Indexes updated', 'Why it happens'],
  [
    ['<b>Insert / Delete</b>', '<b>All</b> indexes on collection', 'Every index must insert or remove a key for the document (Lesson 4.1)'],
    ['<b>Update indexed field</b>', 'Every index containing it', 'Each affected B-tree deletes the old key and inserts the new key (~1.7× on c5)'],
    ['<b>Update unindexed field</b>', '<span class="xanh">0 indexes</span>', `No B-tree holds ${c('ghiChu')}, so c1 (1,717 ms) and c5 (1,660 ms) run equally fast`],
  ],
  { crit: true, hl: [1], co: 20 },
)}
${two(
  box('Cheap to index (write-once)', `Fields written once and rarely mutated — ${c('khach')}, ${c('createdAt')} — cost almost nothing after the initial insert.`, 'xanh'),
  box('Expensive to index (hot-mutating)', `Counters, ${c('lastSeenAt')}, or a status changing every minute pay index maintenance on <b>every single update</b>.`, 'do2'),
)}`,
  },

  {
    t: 'The memory cost: indexes share RAM with data',
    body: `
${term(`[
  { c: 'c1', soIndex: 2, MB_duLieu: 9.9, MB_index: 4.8 },
  { c: 'c5', soIndex: 6, MB_duLieu: 9.9, MB_index: 20.9 },
  { c: 'don', soIndex: 3, MB_duLieu: 164.4, MB_index: 81.3 }
]`, { sm: true, hl: [3], title: 'mongosh · db.collection.stats({ scale: 1048576 })' })}
${ramChart()}
${box('Production habit', `Regularly compare ${c('db.collection.totalIndexSize()')} of your largest collections against your WiredTiger cache size — bloated indexes evict hot data from RAM.`, 'xanh')}`,
  },

  {
    t: 'Finding unused indexes with $indexStats',
    body: `
${runMongo(
`db.c5.aggregate([
  { $indexStats: {} },
  { $project: { _id: 0, name: 1, ops: '$accesses.ops' } },
  { $sort: { ops: -1, name: 1 } }
]).toArray()`,
`[
  { name: '_id_', ops: Long('150000') },
  { name: 'khach_1', ops: Long('2') },
  { name: 'trangThai_1_khach_1', ops: Long('1') },
  { name: 'ngay_1_khach_1', ops: Long('0') },
  { name: 'tinh_1_khach_1', ops: Long('0') },
  { name: 'tong_1_khach_1', ops: Long('0') }
]`,
{ hlOut: [5, 6, 7] })}
${cards([
  ['Resets on restart', `${c('accesses.ops')} counts only since ${c('accesses.since')} (server startup). Check uptime first.`],
  ['Per replica member', 'A secondary serving analytics has its <b>own</b> counters — check every member before judging.'],
  ['Full business cycle', 'A monthly report running on the 1st shows <b>0 ops</b> on the 20th. Observe a full cycle.'],
], 3)}`,
  },

  {
    t: 'Hidden waste: redundant prefix indexes',
    body: `
${runMongo(
`db.don.createIndex({ khach: 1 });
const x = db.don.find({ khach: 'KH01234' }).explain();`,
`{
  thang: 'khach_1',
  thua: [ 'khach_1_items.sp_1', 'khach_1_ngay_-1_tong_1' ]
}`,
{ hlOut: [2] })}
${prefixSvg()}
${box('Why $indexStats alone misses this', `The planner even picked ${c('khach_1')}, so its ops counter is non-zero — yet ${c('{ khach: 1, ngay: -1, tong: 1 }')} serves the same prefix. Extra single-field indexes waste writes and add another candidate to every planner race (Lesson 4.2).`, 'do2')}`,
  },

  {
    t: 'A safe 4-step procedure for removing an index',
    body: `
${flow([
  { t: '1 · Evidence', s: '$indexStats / prefix', mau: '#336791' },
  { t: '2 · Search code', s: 'hint() · batch jobs', mau: '#e08a1e' },
  { t: '3 · hideIndex', s: 'invisible, still updated', mau: '#b85a2b' },
  { t: '4 · dropIndex', s: 'reviewed migration', mau: '#2f7d4f' },
], { h: 132, fs: 21 })}
${steps([
  `<b>Evidence:</b> run ${c('$indexStats')} on <b>every member</b> across a full business cycle — or verify prefix redundancy.`,
  `<b>Search the code:</b> check for ${c('hint()')} by index name, reports, batch jobs, and other services — a ${c('hint()')} on a dropped index throws an error.`,
  `<b>${c('hideIndex')}:</b> makes the index invisible to the planner while keeping it updated on writes. Watch latency &amp; slow logs for days (instant rollback via ${c('unhideIndex')}).`,
  `<b>${c('dropIndex')}:</b> run in a reviewed migration script — keep the ${c('createIndex')} line documented to restore if ever needed.`,
])}`,
  },

  {
    t: 'At work: the pre-release index review',
    giua: true,
    body: `
<p style="font-size:22px;margin:0">Before shipping a feature, a backend lead asks for <b>three lines per touched collection</b>:</p>
${icards([
  [icoAdd, '1. Indexes added', `List every new index next to the <b>exact query</b> it serves — then verify usage with production ${c('$indexStats')} after release.`],
  [icoDup, '2. Redundant indexes', 'Flag any existing single-field or shorter prefix index made redundant by the new compound index.'],
  [icoRam, '3. Index size vs RAM', `Compare ${c('totalIndexSize()')} of the collection against the server’s RAM / WiredTiger cache budget.`],
], 3, { fs: 19 })}
${two(
  box('What happens when teams skip this', 'Two years later: <b>15 indexes per collection</b>, half unused, writes twice as slow as needed — and nobody dares drop a single one.', 'do2'),
  box('How to fix legacy bloat safely', `Use the <b>hide-then-drop</b> workflow: ${c('hideIndex')} removes the risk of rebuilding a huge index during an incident.`, 'xanh'),
)}
${box('Example PR note &amp; post-release check',
  `<b>PR (${c('db.don')}):</b> +${c('{ khach: 1, ngay: -1, tong: 1 }')} · drop ${c('khach_1')} · 81 MB / 4 GB cache.<br>` +
  `<b>After release:</b> verify ${c('$indexStats')} in production to confirm ${c('accesses.ops')} grows.`, 'lam')}`,
  },

  {
    t: 'Practice: design, audit and measure (25 min)',
    body: `
${steps([
  `Make ${c("db.don.find({ trangThai: 'NEW', tinh: 'Huế' }, …).sort({ ngay: -1 })")} covered for a screen showing ${c('_id')}, ${c('ngay')} and ${c('tong')}. Which index and which projection?`,
  `Run ${c('db.don.aggregate([{ $indexStats: {} }])')} on ${c('db.don')} after Chapter 4’s labs. Which indexes would you hide first, and what must you verify before dropping?`,
  `Measure inserting 20,000 orders with only ${c('_id')} vs a TTL index on ${c('ngay')} + unique ${c('{ khach: 1, ngay: 1 }')}. Explain the difference.`,
])}
${box('Suggested answers',
  `<p style="margin:0 0 6px"><b>1)</b> Index ${c('{ trangThai: 1, tinh: 1, ngay: -1, tong: 1, _id: 1 }')} (E, E, S + extra fields) with projection ${c('{ ngay: 1, tong: 1 }')} (${c('_id')} is default &amp; indexed) → ${c('PROJECTION_COVERED')}, 0 docs.</p>` +
  `<p style="margin:0 0 6px"><b>2)</b> Hide 0-ops indexes and single-field prefixes of compound indexes — only after checking every member over a full cycle, grepping ${c('hint()')}, and watching ${c('hideIndex')} for days.</p>` +
  `<p style="margin:0"><b>3)</b> Slower due to 2 extra keys per insert + uniqueness check. Also, the TTL thread scans every 60s — a small ${c('expireAfterSeconds')} would delete 2025–2026 test orders!</p>`,
  'xanh')}`,
  },

  {
    t: 'Check yourself — interview questions',
    to: true,
    giua: true,
    body: `
<ol>
<li>What is a <b>covered query</b>, and what three mistakes silently break it?</li>
<li>Does every index slow down <b>every update</b> — and why do indexes matter for <b>RAM</b>?</li>
<li>How do you find <b>unused or redundant</b> indexes and drop them safely in production?</li>
</ol>
${box('Answers',
  `<b>1)</b> All filtered &amp; returned fields live in one index and ${c('_id')} is excluded (or indexed) → ${c('PROJECTION_COVERED')}, ${c('totalDocsExamined: 0')}. Broken by default ${c('_id')}, an unindexed field, or an array (multikey) field.<br>` +
  `<b>2)</b> No: updates pay only for indexes containing the changed field (inserts/deletes pay for all). Hot index pages share WiredTiger RAM with data — when working set &gt; RAM, reads hit disk.<br>` +
  `<b>3)</b> Check ${c('$indexStats')} on every member over a full cycle + spot prefix/reverse duplicates; grep ${c('hint()')}; ${c('hideIndex')} and watch for days; then ${c('dropIndex')} via migration.`,
  'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    body: `
${two(
  cot(
    `<p style="font-size:21px;font-weight:800;color:#245077;margin:0">Takeaways</p>`,
    `<ul style="font-size:19px;gap:6px">
<li><b>Covered</b> = filter + returned fields in one index, ${c('_id: 0')} → <b>0 docs read</b></li>
<li>Default ${c('_id')}, one extra field, or an array breaks covering</li>
<li>Indexed counts run as ${c('COUNT_SCAN')} (0 docs read)</li>
<li>Updates pay only for indexes touching the changed field (~1.7× on 5 vs 1); inserts pay for all</li>
<li>Hot indexes compete with data for WiredTiger RAM</li>
<li>Audit with ${c('$indexStats')} + prefix check → <b>hide, watch, then drop</b></li>
</ul>`,
  ),
  tbl(
    ['Key term', 'Meaning'],
    [
      ['<b>Covered query</b>', 'Index keys only (docs: 0)'],
      [c('PROJECTION_COVERED'), 'Builds results without FETCH'],
      [c('COUNT_SCAN'), 'Counts keys in range, 0 docs'],
      ['<b>Write amplification</b>', '1 write → N index updates'],
      [c('$indexStats'), 'Ops since start, per member'],
      ['<b>Redundant index</b>', 'Prefix or reverse duplicate'],
      [c('totalIndexSize()'), 'Index bytes; compare vs RAM'],
    ],
    { cap: 'Key terms (Lesson 4.5)' },
  ),
)}
${box('Next lesson', '<b>4.6 — Diagnosing slow queries</b>: database profiler, slow query logs, and reading real bottlenecks end to end.', 'lam')}`,
  },
]);
