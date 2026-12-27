/**
 * mgo-04-1 — MongoDB · Chapter 4 · Lesson 4.1 "How an index works: COLLSCAN vs IXSCAN, measured" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, WiredTiger, ch4.don — 1,000,000 đơn hàng).
 * Mọi lệnh mongosh và output đều lấy nguyên từ bài web (chạy thật).
 */
import {
  lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-04-1',
  code: 'MGO 4.1',
  title: 'How an index works: COLLSCAN vs IXSCAN, measured',
  sub: '1,000,000 orders · B-tree · prefix compression · write cost · selectivity',
};

/* SVG #1 — Slide 3: 600-page textbook without vs with back-of-book index. */
const bookIndexSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="m-bk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-bk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Without index -->
  <rect x="6" y="6" width="522" height="260" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="267" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Without an index — read all 600 pages</text>
  <g font-size="16" font-weight="700" fill="#555">
    <rect x="28" y="62" width="66" height="92" rx="6" fill="#fff" stroke="#d98c84" stroke-width="2"/><text x="61" y="114" text-anchor="middle">p. 1</text>
    <rect x="108" y="62" width="66" height="92" rx="6" fill="#fff" stroke="#d98c84" stroke-width="2"/><text x="141" y="114" text-anchor="middle">p. 2</text>
    <rect x="188" y="62" width="66" height="92" rx="6" fill="#fff" stroke="#d98c84" stroke-width="2"/><text x="221" y="114" text-anchor="middle">…</text>
    <rect x="268" y="62" width="76" height="92" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/><text x="306" y="106" text-anchor="middle" fill="#b85a2b">p. 212</text><text x="306" y="130" text-anchor="middle" font-size="16" fill="#2f7d4f">match</text>
    <rect x="358" y="62" width="66" height="92" rx="6" fill="#fff" stroke="#d98c84" stroke-width="2"/><text x="391" y="114" text-anchor="middle">…</text>
    <rect x="438" y="62" width="70" height="92" rx="6" fill="#fff" stroke="#d98c84" stroke-width="2"/><text x="473" y="114" text-anchor="middle">p. 600</text>
  </g>
  <line x1="34" y1="184" x2="498" y2="184" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-bk-r)"/>
  <text x="267" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Scan page 1 → 600 one by one</text>
  <text x="267" y="244" text-anchor="middle" font-size="17" fill="#555">Looking for “transaction” reads the entire book</text>

  <!-- Right: With index -->
  <rect x="554" y="6" width="550" height="260" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="829" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Back-of-book index — sorted list + jump</text>
  <rect x="574" y="58" width="318" height="142" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="733" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Sorted index (A → Z)</text>
  <text x="590" y="112" font-size="16" font-family="Menlo,monospace" fill="#777">replica      … 180</text>
  <rect x="582" y="124" width="302" height="32" rx="5" fill="#fff3c4" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="590" y="146" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">transaction  … 212, 340, 341</text>
  <text x="590" y="182" font-size="16" font-family="Menlo,monospace" fill="#777">wiredTiger   … 405</text>

  <path d="M894,140 C924,140 924,84 956,84" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bk-g)"/>
  <path d="M894,140 L956,130" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bk-g)"/>
  <path d="M894,140 C924,140 924,176 956,176" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-bk-g)"/>

  <rect x="964" y="64" width="120" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1024" y="89" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">p. 212</text>
  <rect x="964" y="110" width="120" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1024" y="135" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">p. 340</text>
  <rect x="964" y="156" width="120" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1024" y="181" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">p. 341</text>

  <text x="829" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Find the word in seconds → open only 3 pages</text>
  <text x="829" y="250" text-anchor="middle" font-size="16" fill="#555">Same idea as a phone book or database index</text>
</svg>`;

/* SVG #2 — Slide 7: Visual side-by-side COLLSCAN vs IXSCAN + FETCH. */
const compareScanSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="m-cs-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-cs-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top lane: COLLSCAN -->
  <rect x="4" y="6" width="1102" height="92" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="20" y="23" width="156" height="58" rx="9" fill="#c0392b"/>
  <text x="98" y="59" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">COLLSCAN</text>
  <g>
    <rect x="200" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="252" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="304" y="18" width="44" height="34" rx="4" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/>
    <rect x="356" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="408" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="460" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <text x="536" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">…</text>
    <rect x="568" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="620" y="18" width="44" height="34" rx="4" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.2"/>
    <rect x="672" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="724" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
    <rect x="776" y="18" width="44" height="34" rx="4" fill="#fff" stroke="#d98c84" stroke-width="1.8"/>
  </g>
  <line x1="202" y1="66" x2="818" y2="66" stroke="#c0392b" stroke-width="3" marker-end="url(#m-cs-r)"/>
  <text x="510" y="87" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">checks all 1,000,000 docs (only 23 match)</text>
  <text x="975" y="48" text-anchor="middle" font-size="26" font-weight="800" fill="#c0392b">269 ms</text>
  <text x="975" y="76" text-anchor="middle" font-size="17" fill="#555">1,000,000 → 23</text>

  <!-- Bottom lane: IXSCAN + FETCH -->
  <rect x="4" y="114" width="1102" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="20" y="131" width="156" height="58" rx="9" fill="#2f7d4f"/>
  <text x="98" y="167" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">IXSCAN</text>
  <line x1="178" y1="160" x2="210" y2="160" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cs-g)"/>

  <rect x="216" y="128" width="248" height="64" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="340" y="154" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">khach_1 bounds</text>
  <text x="340" y="179" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">["KH01234","KH01234"]</text>

  <line x1="466" y1="160" x2="546" y2="160" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cs-g)"/>
  <text x="506" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">23 keys</text>

  <rect x="552" y="131" width="114" height="58" rx="9" fill="#e08a1e"/>
  <text x="609" y="167" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">FETCH</text>

  <line x1="668" y1="160" x2="730" y2="160" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-cs-g)"/>
  <text x="699" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">rid</text>

  <rect x="736" y="131" width="116" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="794" y="166" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">23 docs</text>

  <text x="975" y="156" text-anchor="middle" font-size="26" font-weight="800" fill="#1f6b40">3 ms</text>
  <text x="975" y="184" text-anchor="middle" font-size="17" fill="#555">23 : 23 : 23 (1:1:1)</text>
</svg>`;

/* SVG #3 — Slide 8: Scaled 20-query benchmark bars (29 ms vs 5,438 ms). */
const speedBarsSvg = () => `<svg viewBox="0 0 1110 108" width="1110" height="108" font-family="Arial">
  <text x="0" y="34" font-size="19" font-weight="800" fill="#1f6b40">With khach_1</text>
  <rect x="236" y="12" width="6" height="30" rx="3" fill="#2f7d4f"/>
  <text x="254" y="34" font-size="21" font-weight="800" fill="#1f6b40">29 ms  —  188× faster (20 customers)</text>
  <text x="0" y="84" font-size="19" font-weight="800" fill="#a52a1d">COLLSCAN ($natural)</text>
  <rect x="236" y="62" width="724" height="30" rx="5" fill="#c0392b"/>
  <text x="974" y="84" font-size="21" font-weight="800" fill="#c0392b">5,438 ms</text>
</svg>`;

/* SVG #4 — Slide 9: Inside WiredTiger B-tree (root → internal → leaf → FETCH). */
const btreeSvg = () => `<svg viewBox="0 0 1110 382" width="1110" height="382" font-family="Arial">
  <defs>
    <marker id="m-bt-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-bt-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-bt-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Level 1: Root page -->
  <text x="6" y="42" font-size="17" font-weight="800" fill="#b85a2b">Root page</text>
  <rect x="172" y="8" width="584" height="54" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="464" y="42" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#404040">… | KH00000 | KH25000 | KH50000</text>
  <line x1="382" y1="62" x2="382" y2="96" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-bt-o)"/>
  <text x="396" y="86" font-size="16" font-weight="700" fill="#b85a2b">pick branch for KH01234</text>

  <!-- Level 2: Internal page -->
  <text x="6" y="136" font-size="17" font-weight="800" fill="#336791">Internal page</text>
  <rect x="172" y="102" width="584" height="54" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="464" y="136" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#245077">… | KH01000 | KH01200 | KH01300 | …</text>
  <line x1="472" y1="156" x2="472" y2="190" stroke="#336791" stroke-width="3" marker-end="url(#m-bt-b)"/>
  <text x="486" y="180" font-size="16" font-weight="700" fill="#336791">one more step down</text>

  <!-- Level 3: Leaf page -->
  <text x="6" y="232" font-size="17" font-weight="800" fill="#1f6b40">Leaf page</text>
  <rect x="172" y="196" width="644" height="66" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="494" y="224" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">(KH01234, rid 51) (KH01234, rid 913) … 23 entries</text>
  <text x="494" y="250" text-anchor="middle" font-size="16" fill="#555">keys stored in sorted order, each paired with a RecordId</text>

  <!-- Arrows down to FETCH -->
  <line x1="284" y1="262" x2="284" y2="302" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-bt-g)"/>
  <line x1="494" y1="262" x2="494" y2="302" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-bt-g)"/>
  <text x="514" y="289" font-size="16" font-weight="700" fill="#1f6b40">FETCH 23 docs by RecordId</text>

  <!-- Level 4: Collection file -->
  <text x="6" y="346" font-size="17" font-weight="800" fill="#404040">Collection file</text>
  <rect x="172" y="308" width="644" height="64" rx="9" fill="#f7f7f7" stroke="#8a8a8a" stroke-width="2.5"/>
  <rect x="188" y="320" width="44" height="40" rx="5" fill="#e5e5e5"/>
  <rect x="242" y="320" width="84" height="40" rx="5" fill="#2f7d4f"/><text x="284" y="346" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">rid 51</text>
  <rect x="336" y="320" width="106" height="40" rx="5" fill="#e5e5e5"/><text x="389" y="346" text-anchor="middle" font-size="16" fill="#777">untouched</text>
  <rect x="452" y="320" width="84" height="40" rx="5" fill="#2f7d4f"/><text x="494" y="346" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">rid 913</text>
  <rect x="546" y="320" width="254" height="40" rx="5" fill="#e5e5e5"/><text x="673" y="346" text-anchor="middle" font-size="16" fill="#555">… only 23 docs read</text>

  <!-- Right summary card -->
  <rect x="842" y="8" width="262" height="364" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>
  <text x="973" y="46" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Why only ~3–4 hops?</text>
  <text x="862" y="86" font-size="17" fill="#404040">• Balanced tree of pages</text>
  <text x="862" y="122" font-size="17" fill="#404040">• Each page holds</text>
  <text x="876" y="146" font-size="17" font-weight="700" fill="#262626">hundreds of keys</text>
  <text x="862" y="184" font-size="17" fill="#404040">• Finding any key reads</text>
  <text x="876" y="208" font-size="17" font-weight="700" fill="#262626">1 page per level</text>
  <rect x="862" y="236" width="222" height="78" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="973" y="268" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1,000,000 keys</text>
  <text x="973" y="298" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">= only 3–4 levels</text>
  <text x="973" y="348" text-anchor="middle" font-size="16" fill="#666">WiredTiger storage engine</text>
</svg>`;

/* Mini SVG — Slide 10: Contiguous sorted leaf slice for range queries. */
const leafSliceSvg = () => `<svg viewBox="0 0 536 122" width="536" height="122" font-family="Arial">
  <defs><marker id="m-ls-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <text x="268" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Sorted leaves = one contiguous range slice</text>
  <rect x="6" y="36" width="100" height="44" rx="6" fill="#f3f3f3" stroke="#bfbfbf" stroke-width="1.8"/>
  <text x="56" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#888">KH00999</text>
  <rect x="114" y="34" width="308" height="48" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="268" y="64" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">KH01000 → … → KH01999</text>
  <rect x="430" y="36" width="100" height="44" rx="6" fill="#f3f3f3" stroke="#bfbfbf" stroke-width="1.8"/>
  <text x="480" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#888">KH02000</text>
  <line x1="126" y1="98" x2="412" y2="98" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ls-g)"/>
  <text x="268" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">$gte 'KH01000', $lt 'KH02000'</text>
</svg>`;

/* SVG #5 — Slide 11: Index size bars + WiredTiger prefix compression. */
const prefixCompSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="m-pc-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <!-- Left: Scaled size bars -->
  <text x="0" y="28" font-size="19" font-weight="800" fill="#404040">1,000,000 entries each — 2.7× size gap</text>
  <text x="0" y="76" font-size="19" font-family="Menlo,monospace" font-weight="700" fill="#336791">_id_</text>
  <rect x="108" y="54" width="310" height="32" rx="5" fill="#336791"/>
  <text x="430" y="77" font-size="20" font-weight="800" fill="#336791">28.9 MB</text>
  <text x="108" y="106" font-size="16" fill="#555">1,000,000 distinct integers — every key differs</text>

  <text x="0" y="156" font-size="19" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">khach_1</text>
  <rect x="108" y="134" width="114" height="32" rx="5" fill="#2f7d4f"/>
  <text x="234" y="157" font-size="20" font-weight="800" fill="#1f6b40">10.7 MB (2.7× smaller)</text>
  <text x="108" y="186" font-size="16" fill="#555">50,000 codes repeated ~20× each, shared prefixes</text>

  <!-- Right: Prefix compression diagram -->
  <rect x="556" y="6" width="548" height="206" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="830" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">WiredTiger prefix compression</text>
  <rect x="578" y="56" width="170" height="134" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="663" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">KH0123<tspan fill="#c0392b" font-weight="700">4</tspan></text>
  <text x="663" y="112" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">KH0123<tspan fill="#c0392b" font-weight="700">4</tspan></text>
  <text x="663" y="140" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">KH0123<tspan fill="#c0392b" font-weight="700">5</tspan></text>
  <text x="663" y="168" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">KH0123<tspan fill="#c0392b" font-weight="700">6</tspan></text>

  <line x1="756" y1="122" x2="808" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-pc-o)"/>

  <rect x="816" y="56" width="268" height="134" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="836" y="70" width="228" height="36" rx="6" fill="#e08a1e"/>
  <text x="950" y="94" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#fff">prefix: "KH0123"</text>
  <text x="950" y="138" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">+ "4", "4", "5", "6"</text>
  <text x="950" y="172" text-anchor="middle" font-size="16" fill="#555">shared beginning stored once</text>
</svg>`;

/* SVG #6 — Slide 13: Write fan-out & RAM/disk storage bars (1 vs 6 indexes). */
const writeCostSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="m-wc-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <!-- Left: Write fan-out -->
  <rect x="6" y="6" width="538" height="266" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">1 insert into ghi6 → 7 updates</text>
  <rect x="26" y="102" width="144" height="68" rx="9" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="98" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">insertMany</text>
  <text x="98" y="156" text-anchor="middle" font-size="16" fill="#555">100k docs</text>

  <g stroke="#c0392b" stroke-width="2" marker-end="url(#m-wc-r)">
    <line x1="170" y1="120" x2="254" y2="68"/>
    <line x1="170" y1="128" x2="254" y2="106"/>
    <line x1="170" y1="136" x2="254" y2="144"/>
    <line x1="170" y1="144" x2="254" y2="182"/>
    <line x1="170" y1="152" x2="254" y2="218"/>
  </g>
  <rect x="262" y="52" width="256" height="30" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="390" y="73" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Collection file (data)</text>
  <rect x="262" y="90" width="256" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="390" y="111" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Index 1: _id_ B-tree</text>
  <rect x="262" y="128" width="256" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="390" y="149" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Indexes 2 &amp; 3 B-trees</text>
  <rect x="262" y="166" width="256" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="390" y="187" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Indexes 4 &amp; 5 B-trees</text>
  <rect x="262" y="204" width="256" height="30" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="390" y="225" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Index 6 B-tree</text>
  <text x="275" y="260" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">968 ms (1 idx) → 1,961 ms (6 idx) ≈ 2× slower</text>

  <!-- Right: Disk & RAM cache bars -->
  <rect x="566" y="6" width="538" height="266" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Disk &amp; RAM cache footprint (100k orders)</text>

  <text x="588" y="88" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#245077">ghi1 (1 idx)</text>
  <rect x="588" y="98" width="206" height="34" rx="4" fill="#336791"/>
  <text x="691" y="121" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">16.44 MB data</text>
  <rect x="796" y="98" width="35" height="34" rx="4" fill="#e08a1e"/>
  <text x="842" y="121" font-size="17" font-weight="700" fill="#b85a2b">+ 2.75 MB idx</text>

  <text x="588" y="168" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">ghi6 (6 idx)</text>
  <rect x="588" y="178" width="206" height="34" rx="4" fill="#336791"/>
  <text x="691" y="201" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">16.44 MB data</text>
  <rect x="796" y="178" width="196" height="34" rx="4" fill="#c0392b"/>
  <text x="894" y="201" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">+ 15.62 MB idx</text>

  <text x="835" y="254" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">5.7× larger index — competes for WiredTiger RAM</text>
</svg>`;

/* SVG #7 — Slide 14: Live index build lifecycle (MongoDB 4.2+). */
const liveBuildSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="m-lb-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <text x="555" y="24" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">MongoDB 4.2+ online index build lifecycle</text>

  <rect x="6" y="42" width="166" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="89" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1. Start</text>
  <text x="89" y="106" text-anchor="middle" font-size="16" fill="#555">Brief exclusive</text>
  <text x="89" y="128" text-anchor="middle" font-size="16" fill="#555">lock only</text>

  <line x1="174" y1="99" x2="202" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lb-o)"/>

  <rect x="208" y="42" width="404" height="114" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="410" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2. Scan collection &amp; sort keys</text>
  <text x="410" y="104" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Reads &amp; writes continue concurrently</text>
  <text x="410" y="132" text-anchor="middle" font-size="16" fill="#555">~1 s for 1M docs · hours on 500 GB</text>

  <line x1="614" y1="99" x2="642" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lb-o)"/>

  <rect x="648" y="42" width="256" height="114" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="776" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. Commit quorum</text>
  <text x="776" y="104" text-anchor="middle" font-size="16" fill="#555">All voting data-bearing</text>
  <text x="776" y="128" text-anchor="middle" font-size="16" fill="#555">members finish build</text>

  <line x1="906" y1="99" x2="934" y2="99" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-lb-o)"/>

  <rect x="940" y="42" width="164" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="1022" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">4. Commit</text>
  <text x="1022" y="106" text-anchor="middle" font-size="16" fill="#555">Brief lock →</text>
  <text x="1022" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">index ready!</text>

  <text x="555" y="188" text-anchor="middle" font-size="17" fill="#555">On a replica set, all members build at the same time before the primary commits.</text>
</svg>`;

/* SVG #8 — Slide 16: Ticket before/after proof bar. */
const ticketProofSvg = () => `<svg viewBox="0 0 1110 82" width="1110" height="82" font-family="Arial">
  <defs><marker id="m-tp-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="4" y="8" width="474" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="241" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BEFORE: COLLSCAN</text>
  <text x="241" y="60" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">1,000,000 docs → 23 returned · 269 ms</text>
  <line x1="486" y1="44" x2="606" y2="44" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-tp-g)"/>
  <text x="536" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">+ khach_1</text>
  <rect x="616" y="8" width="490" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="861" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">AFTER: FETCH ← IXSCAN</text>
  <text x="861" y="60" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">23 keys · 23 docs → 23 returned · 3 ms</text>
</svg>`;

/* SVG #9 — Slide 17: Selectivity bar comparison (1,000,000 vs 167,223 vs 9,909). */
const selectivitySvg = () => `<svg viewBox="0 0 1110 226" width="1110" height="226" font-family="Arial">
  <text x="0" y="24" font-size="18" font-weight="800" fill="#404040">Documents examined to return 1,669 matching orders:</text>

  <text x="0" y="72" font-size="18" font-weight="800" fill="#a52a1d">No index (COLLSCAN)</text>
  <rect x="285" y="48" width="555" height="34" rx="5" fill="#c0392b"/>
  <text x="854" y="72" font-size="19" font-weight="800" fill="#c0392b">1,000,000 docs (100%)</text>

  <text x="0" y="134" font-size="18" font-weight="800" fill="#b85a2b">{ tinh: 1 } (6 prov.)</text>
  <rect x="285" y="110" width="93" height="34" rx="5" fill="#e08a1e"/>
  <text x="392" y="134" font-size="19" font-weight="800" fill="#b85a2b">167,223 keys &amp; docs (16.7% — low selectivity)</text>

  <text x="0" y="196" font-size="18" font-weight="800" fill="#1f6b40">{ trangThai: 1 } (1%)</text>
  <rect x="285" y="172" width="10" height="34" rx="4" fill="#2f7d4f"/>
  <text x="309" y="196" font-size="19" font-weight="800" fill="#1f6b40">9,909 keys &amp; docs (1.0% — high selectivity!)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 4 — Indexes and explain', bai: '4.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'How an index works:<br>COLLSCAN vs IXSCAN,<br>measured',
    sub: 'One million orders on MongoDB 8.0 —<br>what the server actually does with and without an index.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
<p style="font-size:22px;margin:0">With 50 test documents every query is instant — until 1,000,000 orders make one page take a third of a second on every request.</p>
${icards([
  [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>', '#336791'),
    'COLLSCAN vs IXSCAN + FETCH',
    'Measure 1,000,000 orders in <code class="i">ch4.don</code> before and after creating <code class="i">{ khach: 1 }</code>.'],
  [iconSvg('<path d="M12 3v6M6 15l6-6 6 6M4 21h4M10 21h4M16 21h4"/>', '#2f7d4f'),
    'Inside WiredTiger’s B-tree',
    'Sorted leaf pages, <code class="i">RecordId</code> pointers, free <code class="i">sort()</code> order, and prefix compression.'],
  [iconSvg('<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', '#e08a1e'),
    'The real trade-offs',
    'Write amplification on 1 vs 6 indexes, RAM cache pressure, and online builds (MongoDB 4.2+).'],
  [iconSvg('<path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/>', '#b85a2b'),
    'Judge by work, not ms',
    'Read the 5 <code class="i">explain("executionStats")</code> numbers, spot selectivity, and debug slow tickets.'],
], 2, { fs: 19 })}
${box('🔁 Coming from PostgreSQL?', 'Same fundamentals — B-tree, sorted keys, write cost — only the stage names differ: <b>Seq Scan ≈ COLLSCAN</b> · <b>Index Scan ≈ IXSCAN + FETCH</b>.', 'lam')}`,
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday example first: the index at the back of a textbook',
    body: `
${bookIndexSvg()}
<p style="font-size:22px;margin:0">An index is a <b>separate, sorted list</b> pointing straight to where the data lives — and two consequences follow in every database:</p>
${two(
  box('Costs paper = storage & RAM', 'The index takes extra disk space — and wants to stay in cache memory alongside your documents.', ''),
  box('Costs edits = slower writes', 'Every time the author adds or edits a page, the index at the back has to be updated too.', 'do2'),
)}`,
  },

  /* 4 — Lab dataset: 1,000,000 orders */
  {
    t: 'Our lab dataset: one million orders (ch4.don)',
    body: `
${two(
  cot(
    term(`$ docker exec mgo-lab mongosh /demo/don-trieu.js …
ch4.don: 1000000 đơn, (thời gian nạp bỏ qua)`, { sm: true, title: 'terminal · load 1M deterministic orders' }),
    runMongo(`db.don.findOne({ _id: 777 })`, `{
  _id: 777,
  khach: 'KH22817',
  trangThai: 'DELIVERED',
  tinh: 'Hải Phòng',
  tong: 16932000,
  ngay: ISODate('2025-12-14T08:53:46.124Z'),
  items: [ { sp: 'SP205', sl: 3 } ]
}`, { sm: true }),
  ),
  cot(
    runMongo(`const s = db.don.stats(); ({ soDon: s.count,
  MB_duLieu: +(s.size / 1048576).toFixed(1),
  byteTrungBinh: s.avgObjSize,
  index: db.don.getIndexes().map((i) => i.name) })`, `{
  soDon: 1000000,
  MB_duLieu: 164.4,
  byteTrungBinh: 172,
  index: [ '_id_' ]
}`, { sm: true, hlOut: [2, 3, 5] }),
    box('Only one index to start', '<b>164.4 MB</b> of data, <b>172 bytes</b> per order, and only <code class="i">_id_</code> — which MongoDB always creates.', 'lam'),
  ),
)}
${box('Data shape (_demo/don-trieu.js)', '<b>50,000</b> customers (<code class="i">khach</code>) · <b>6</b> provinces (<code class="i">tinh</code>) · <b>55%</b> DELIVERED / <b>1%</b> NEW · 2025–2026 · 1–3 items.', '')}`,
  },

  /* 5 — Without an index: COLLSCAN */
  {
    t: 'Without an index: COLLSCAN',
    body: `
${runMongo(`const x = db.don.find({ khach: 'KH01234' }).explain('executionStats');
({ ke_hoach: x.queryPlanner.winningPlan.stage,
   nTraVe: x.executionStats.nReturned,
   khoaDaXet: x.executionStats.totalKeysExamined,
   taiLieuDaXet: x.executionStats.totalDocsExamined,
   ms: x.executionStats.executionTimeMillis })`, `{
  ke_hoach: 'COLLSCAN',
  nTraVe: 23,
  khoaDaXet: 0,
  taiLieuDaXet: 1000000,
  ms: 269
}`, { sm: true, hlOut: [2, 5, 6] })}
${two(
  box('Collection scan (COLLSCAN)', 'Nothing tells the server where <code class="i">KH01234</code> lives, so it reads all <b>1,000,000</b> docs (<code class="i">totalDocsExamined</code>) to return <b>23</b>.', 'do2'),
  box('Scales linearly with collection size', 'At <b>10 million</b> orders, the exact same query becomes <b>10× slower</b> — while the answer is still only 23 orders.', ''),
)}`,
  },

  /* 6 — With an index: IXSCAN + FETCH */
  {
    t: 'With an index: IXSCAN + FETCH',
    body: `
${mongosh(`const t = Date.now(); db.don.createIndex({ khach: 1 }); // → tạo index mất 1226 ms
const y = db.don.find({ khach: 'KH01234' }).explain('executionStats');
({ ke_hoach: y.queryPlanner.winningPlan.stage + ' ← ' + y.queryPlanner.winningPlan.inputStage.stage,
   chiSo: y.queryPlanner.winningPlan.inputStage.indexName,
   khoang: y.queryPlanner.winningPlan.inputStage.indexBounds,
   nTraVe: y.executionStats.nReturned, khoaDaXet: …, taiLieuDaXet: …, ms: … })`, { sm: true, hl: [1] })}
${two(
  term(`{
  ke_hoach: 'FETCH ← IXSCAN',
  chiSo: 'khach_1',
  khoang: { khach: [ '["KH01234", "KH01234"]' ] },
  nTraVe: 23,
  khoaDaXet: 23,
  taiLieuDaXet: 23,
  ms: 3
}`, { sm: true, hl: [2, 4, 5, 6, 7, 8] }),
  cot(
    box('Two stages', '<b>IXSCAN</b> walks <code class="i">khach_1</code> only inside <code class="i">["KH01234","KH01234"]</code>; <b>FETCH</b> reads those 23 docs by RecordId.', 'lam'),
    box('Ideal ratio — 1 : 1 : 1', '<b>23</b> keys · <b>23</b> docs · <b>23</b> returned in <b>3 ms</b>. Building <code class="i">khach_1</code> took <b>1,226 ms</b> once.', 'xanh'),
  ),
  'r64',
)}`,
  },

  /* 7 — Side-by-side comparison */
  {
    t: 'Side-by-side: COLLSCAN vs IXSCAN + FETCH',
    body: `
${compareScanSvg()}
${bang(
  ['Explain metric', 'Without index (COLLSCAN)', 'With { khach: 1 } (IXSCAN + FETCH)'],
  [
    ['winningPlan', '<span class="do">COLLSCAN</span>', '<span class="xanh">FETCH ← IXSCAN</span> (<code class="i">khach_1</code>)'],
    ['totalKeysExamined', '0', '<b>23</b>'],
    ['totalDocsExamined', '<span class="do">1,000,000</span>', '<span class="xanh">23</span>'],
    ['nReturned', '23', '23'],
    ['executionTimeMillis', '<span class="do">269 ms</span>', '<span class="xanh">3 ms</span>'],
  ],
  { crit: true, co: 20, hl: [2] },
)}`,
  },

  /* 8 — Measured across 20 queries: 188x faster */
  {
    t: 'Measured across 20 customers: 188× faster',
    body: `
${runMongo(`let a = Date.now();
for (let i = 1; i <= 20; i++) db.don.find({ khach: 'KH' + String(i).padStart(5, '0') }).toArray();
const coIndex = Date.now() - a; a = Date.now();
for (let i = 1; i <= 20; i++)
  db.don.find({ khach: 'KH' + String(i).padStart(5, '0') }).hint({ $natural: 1 }).toArray();
const quetHet = Date.now() - a;
({ coIndex_ms_20_lan: coIndex, quetHet_ms_20_lan: quetHet, gapLan: Math.round(quetHet / coIndex) })`,
  `{ coIndex_ms_20_lan: 29, quetHet_ms_20_lan: 5438, gapLan: 188 }`,
  { sm: true, hl: [5], hlOut: [1] })}
${speedBarsSvg()}
${box('Same 20 queries, no explain overhead', '<code class="i">hint({ $natural: 1 })</code> forces a collection scan. The exact factor wobbles on a busy machine; the &gt;100× order of magnitude does not.', 'xanh')}`,
  },

  /* 9 — Inside WiredTiger: B-tree */
  {
    t: 'Inside WiredTiger: a B-tree of sorted keys',
    body: `
${btreeSvg()}
<p style="font-size:21px;margin:0">${kw('B-tree', 'balanced tree of pages; sorted keys in the leaves')} &nbsp; ${kw('RecordId', 'internal address of a document in the collection file')}</p>`,
  },

  /* 10 — Sorted leaves: free order & cheap ranges */
  {
    t: 'Sorted leaves give you free order and cheap ranges',
    body: `
${two(
  cot(
    runMongo(`db.don.find({}, { _id: 0, khach: 1 })
  .hint({ khach: 1 }).limit(5).toArray()`, `[
  { khach: 'KH00001' },
  { khach: 'KH00001' },
  { khach: 'KH00001' },
  { khach: 'KH00001' },
  { khach: 'KH00001' }
]`, { sm: true }),
  ),
  cot(
    leafSliceSvg(),
    box('Reading through an index', 'Because leaves are already sorted, reading via <code class="i">khach_1</code> returns keys in ascending order automatically.', 'lam'),
  ),
)}
${icards([
  [iconSvg('<path d="M3 6h18M7 12h14M11 18h10"/>', '#2f7d4f'),
    'Free sort()',
    'An index matching your <code class="i">sort()</code> avoids sorting in memory (Lesson 4.3).'],
  [iconSvg('<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>', '#336791'),
    'Cheap range queries',
    '<code class="i">$gte</code> / <code class="i">$lt</code> walks one contiguous leaf slice instead of random jumps.'],
  [iconSvg('<path d="M4 7h16M4 12h10M4 17h6"/>', '#e08a1e'),
    'Prefix regexes',
    'Anchored patterns like <code class="i">/^KH012/</code> also use tight index bounds (Lesson 4.6).'],
], 3, { fs: 18 })}`,
  },

  /* 11 — Index size & prefix compression */
  {
    t: 'Index size & WiredTiger prefix compression',
    body: `
${runMongo(`db.adminCommand({ fsync: 1 }).ok && db.don.stats({ scale: 1048576 }).indexSizes`,
  `{ _id_: 28.9140625, khach_1: 10.66796875 }`, { sm: true, hlOut: [1] })}
${prefixCompSvg()}
${box('Size depends on values, not just document count', 'Both indexes hold 1,000,000 entries, yet <code class="i">khach_1</code> is <b>2.7× smaller</b>: repeated customer codes share long prefixes that WiredTiger stores once.', 'lam')}`,
  },

  /* 12 — The price: measured write cost (1 vs 6 indexes) */
  {
    t: 'The price: every write updates every index (measured)',
    body: `
<p style="font-size:21px;margin:0">Insert the exact same <b>100,000 orders</b> into <code class="i">ghi1</code> (1 index: <code class="i">_id_</code>) vs <code class="i">ghi6</code> (6 indexes):</p>
${runMongo(`const lo = db.don.find({ _id: { $lte: 100000 } }).toArray();
const do1 = (c) => { const t = Date.now();
  for (let i = 0; i < lo.length; i += 1000) c.insertMany(lo.slice(i, i + 1000)); return Date.now() - t; };
({ ms_1_index: do1(db.ghi1), ms_6_index: do1(db.ghi6),
   soIndex: [db.ghi1.getIndexes().length, db.ghi6.getIndexes().length] })`,
  `{ ms_1_index: 968, ms_6_index: 1961, soIndex: [ 1, 6 ] }`, { sm: true, hlOut: [1] })}
${runMongo(`db.adminCommand({ fsync: 1 });
[db.ghi1, db.ghi6].map((c) => ({ c: c.getName(), MB_index: +(c.stats().totalIndexSize / 1048576).toFixed(2),
  MB_duLieu: +(c.stats().size / 1048576).toFixed(2) }))`, `[
  { c: 'ghi1', MB_index: 2.75, MB_duLieu: 16.44 },
  { c: 'ghi6', MB_index: 15.62, MB_duLieu: 16.44 }
]`, { sm: true, hlOut: [2, 3] })}`,
  },

  /* 13 — Write amplification & RAM cache trade-off */
  {
    t: 'Write amplification & RAM cache trade-off',
    body: `
${writeCostSvg()}
${two(
  box('What every write pays', 'Every insert adds one key to <b>every</b> index; every update of an indexed field removes the old key and inserts the new one.', 'do2'),
  box('Never “index everything”', 'Index only fields your <b>frequent</b> queries filter and sort on — nothing else. Lesson 4.5 shows how to spot unused indexes.', 'xanh'),
)}`,
  },

  /* 14 — Building an index on a live collection */
  {
    t: 'Building an index on a live collection',
    body: `
${liveBuildSvg()}
${icards([
  [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e'),
    'Build outside peak hours',
    'Even without blocking traffic, scanning 500 GB and sorting keys consumes heavy CPU, disk I/O, and RAM.'],
  [iconSvg('<path d="M5 12l5 5L20 7"/>', '#2f7d4f'),
    'Create index BEFORE code',
    'Run the index migration before deploying code that queries it, so prod never hits a sudden <code class="i">COLLSCAN</code>.'],
  [iconSvg('<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="8.5" y="14" width="7" height="7" rx="1"/>', '#336791'),
    'Replica set commit quorum',
    'All members build together; primary commits once every voting, data-bearing member finishes.'],
], 3, { fs: 18 })}`,
  },

  /* 15 — Common trap: judging by milliseconds */
  {
    t: 'Trap: judging an index by milliseconds',
    body: `
${vsd(
  `<ul style="font-size:20px;margin:0">
    <li>2,000 test orders → <code class="i">COLLSCAN</code> takes <b>1 ms</b> (“fast enough!”)</li>
    <li>At 1,000,000 orders, the same code takes <b>~300 ms</b> per request</li>
    <li>A busy laptop or warm cache makes milliseconds lie</li>
  </ul>`,
  `<ul style="font-size:20px;margin:0">
    <li>Compare <code class="i">totalDocsExamined</code> &amp; <code class="i">totalKeysExamined</code> to <code class="i">nReturned</code></li>
    <li>Machine-independent: same numbers on laptop and prod</li>
    <li>Aim for <b>1 : 1 : 1</b> (<code class="i">23 : 23 : 23</code>)</li>
  </ul>`,
  '✗ Wrong — trusting ms on small/warm data',
  '✓ Right — check examined vs returned',
)}
${bang(
  ['Examined : Returned', 'Real measurement from this lesson', 'Verdict'],
  [
    ['43,478 : 1', '1,000,000 docs → 23 returned (<code class="i">COLLSCAN</code>)', '<span class="do">Broken at any speed</span> — missing index'],
    ['100 : 1', '167,223 docs → 1,669 returned (<code class="i">{ tinh: 1 }</code>)', '<span style="color:#b85a2b;font-weight:700">Weak index</span> — low selectivity'],
    ['1 : 1', '23 keys · 23 docs → 23 returned (<code class="i">{ khach: 1 }</code>)', '<span class="xanh">Healthy</span> — ideal index use'],
  ],
  { crit: true, co: 19, hl: [2] },
)}`,
  },

  /* 16 — At work: the "page is slow" ticket */
  {
    t: 'At work: the “page is slow” ticket',
    body: `
${box('Typical outsourcing ticket', '<b>“Customer order history takes 2–3 seconds since last month.”</b> The data grew; the code did not change. A senior’s first question is <b>“what does explain say?”</b> — not “did you add caching?”.', 'do2')}
${steps([
  '<b>Copy the query</b> from the slow-query log',
  '<b>Run <code class="i">explain("executionStats")</code></b> on a copy of production data',
  '<b>Paste the 5 numbers into the ticket:</b> plan stage, keys examined, docs examined, returned, ms',
  '<b>Ship the index + migration script</b> and attach the before/after numbers as proof',
])}
${ticketProofSvg()}`,
  },

  /* 17 — Selectivity in practice (Practice Task 1) */
  {
    t: 'Selectivity in practice: which index helps more?',
    body: `
${mongosh(`db.don.find({ tinh: 'Huế', trangThai: 'NEW' }).explain('executionStats')  // → nReturned: 1,669`, { sm: true })}
${selectivitySvg()}
${two(
  box('Selectivity', 'How much a condition narrows the search. Only <b>6 provinces</b> ⇒ low selectivity (1/6 of docs). <b>NEW = 1%</b> of orders ⇒ high selectivity.', 'lam'),
  box('Preview of Lesson 4.3', 'An index helps in proportion to how much it narrows the scan. Next, <b>compound indexes</b> combine both fields.', 'xanh'),
)}`,
  },

  /* 18 — Exercise: _id_ range & index size comparison (Practice Tasks 2 & 3) */
  {
    t: 'Exercise: default _id_ range & index size comparison',
    body: `
<ol style="font-size:21px">
  <li>Find orders with <code class="i">_id</code> between <b>500,000</b> and <b>500,100</b>. Which index is used, and how many keys are examined?</li>
  <li>Run <code class="i">db.don.createIndex({ tong: 1 })</code> (~1–2 s). All three indexes hold <b>1,000,000 entries</b> — why do their sizes differ?</li>
</ol>
${bang(
  ['Index (1M entries)', 'Measured size', 'Key shape & repetition'],
  [
    ['<code class="i">tong_1</code>', '<span class="xanh">~6 MB</span>', 'Small integers, ~20,000 distinct values repeated ~50× each → compresses best'],
    ['<code class="i">khach_1</code>', '~11 MB (10.7 MB)', '7-character strings, 50,000 codes repeated ~20× each → strong prefix compression'],
    ['<code class="i">_id_</code>', '<span class="do">~29 MB (28.9 MB)</span>', '1,000,000 distinct integers — every key is unique'],
  ],
  { crit: true, co: 19, hl: [0] },
)}
${box('Answers', '1) Built-in <code class="i">_id_</code> index, IXSCAN bounds <code class="i">[500000, 500100]</code> → <b>101 keys, 101 docs, 101 returned</b>. 2) Size follows <b>key length and repetition</b>, not only entry count. Drop after testing: <code class="i">db.don.dropIndex(\'tong_1\')</code>.', 'xanh')}`,
  },

  /* 19 — Check yourself (interview-ready) */
  {
    t: 'Check yourself (interview-ready)',
    to: true,
    giua: true,
    body: `
<ol>
  <li>What is the difference between ${c('COLLSCAN')} and ${c('IXSCAN + FETCH')} — and what data structure backs a MongoDB index?</li>
  <li>Why shouldn’t you index every field in a collection?</li>
  <li>How do you prove an index is used (and why aren’t ms on 2,000 test docs enough)?</li>
</ol>
${box('Answers', '<b>1)</b> <b>COLLSCAN</b> reads every doc; <b>IXSCAN</b> walks a WiredTiger <b>B-tree</b> of sorted keys within bounds, then <b>FETCH</b> reads only matching docs by <b>RecordId</b> (3–4 levels for millions of keys). <b>2)</b> Every index slows every insert and update of its fields, and takes disk + RAM cache; unused indexes are pure cost. <b>3)</b> Run <code class="i">explain("executionStats")</code>: verify <b>IXSCAN</b> + index name, and check that keys/docs examined are close to <code class="i">nReturned</code>.', 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Without an index: <b>COLLSCAN</b> examined <b>1,000,000</b> docs to return <b>23</b> (<b>269 ms</b>)</li>
  <li>With ${c('{ khach: 1 }')}: <b>IXSCAN + FETCH</b> — <b>23</b> keys, <b>23</b> docs, <b>23</b> returned (<b>3 ms</b>; <b>188×</b> faster over 20 queries)</li>
  <li>A MongoDB index is a <b>B-tree</b> of sorted keys + <b>RecordId</b>s — giving free ${c('sort()')} order and cheap ranges</li>
  <li>Every index slows writes (<b>968 → 1,961 ms</b> for 1 vs 6 indexes) and takes disk &amp; RAM — index frequent queries only</li>
  <li>Judge by keys &amp; docs examined vs ${c('nReturned')}, never milliseconds on small data</li>
</ul>
${box('Next — Lesson 4.2: Reading explain', 'We kept 5 numbers here. Next lesson reads the full <code class="i">explain("executionStats")</code> tree — stages, bounds, rejected plans, and in-memory sorts.', 'lam')}`,
  },
]);
