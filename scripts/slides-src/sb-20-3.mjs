/**
 * sb-20-3 — Spring Boot · Chapter 20 · Lesson 20.3 "Queries, indexes and aggregation" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 20 · Spring Data MongoDB · 20.3).
 * Mọi đoạn mã, lệnh mongosh/curl và số đo explain()/benchmark lấy trực tiếp từ bài web nguồn.
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-20-3',
  code: 'SB 20.3',
  title: 'Queries, indexes and aggregation',
  sub: 'explain() · ESR · TTL · aggregation · keyset paging · safe regex',
};

/* SVG 1 — Everyday analogy: phone book sorted by (City, Surname) vs (Surname, City). */
const phoneBookSvg = () => `<svg viewBox="0 0 1110 260" width="1110" height="260" font-family="Arial">
  <rect x="8" y="8" width="522" height="244" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="269" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Sorted by (City, Surname)</text>
  <rect x="34" y="60" width="470" height="128" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="46" y="70" width="446" height="62" rx="6" fill="#d9f2e3"/>
  <text x="60" y="96" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">Da Nang  |  Le An, Le Binh, Le Chi</text>
  <text x="60" y="122" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">Da Nang  |  Nguyen …, Tran …</text>
  <text x="60" y="156" font-size="17" font-family="Menlo,monospace" fill="#777">Ha Noi   |  Le …, Pham …</text>
  <text x="60" y="178" font-size="16" font-family="Menlo,monospace" fill="#777">Hue      |  Le …, Vo …</text>
  <text x="269" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Query: “Le in Da Nang” → one block!</text>
  <text x="269" y="242" text-anchor="middle" font-size="17" fill="#555">Jump straight to Da Nang → Le, zero extra sorting</text>

  <rect x="580" y="8" width="522" height="244" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="841" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Sorted by (Surname, City)</text>
  <rect x="606" y="60" width="470" height="128" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <rect x="618" y="96" width="446" height="26" rx="4" fill="#fde2e0"/>
  <rect x="618" y="148" width="446" height="26" rx="4" fill="#fde2e0"/>
  <text x="632" y="88" font-size="17" font-family="Menlo,monospace" fill="#555">Le An    |  Can Tho</text>
  <text x="632" y="115" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">Le Binh  |  Da Nang   &lt;- scattered</text>
  <text x="632" y="141" font-size="17" font-family="Menlo,monospace" fill="#555">Le Chi   |  Ha Noi</text>
  <text x="632" y="167" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">Le Dung  |  Da Nang   &lt;- scattered</text>
  <text x="841" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Found every “Le” — now re-sort by city</text>
  <text x="841" y="242" text-anchor="middle" font-size="17" fill="#555">Extra work in your head = SORT stage in MongoDB</text>
</svg>`;

/* SVG 2 — Three explain() plans compared visually. */
const explainPlansSvg = () => `<svg viewBox="0 0 1110 344" width="1110" height="344" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <!-- Row 1: No index -->
  <rect x="6" y="8" width="1098" height="100" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="24" y="48" font-size="20" font-weight="800" fill="#a52a1d">1. No index</text>
  <text x="24" y="76" font-size="17" fill="#666">46 ms · full scan</text>
  <rect x="240" y="22" width="250" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="365" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">COLLSCAN</text>
  <text x="365" y="78" text-anchor="middle" font-size="16" fill="#555">200,002 docs read</text>
  <line x1="494" y1="58" x2="544" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="550" y="22" width="240" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="670" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">SORT (in RAM)</text>
  <text x="670" y="78" text-anchor="middle" font-size="16" fill="#555">sorts all matches</text>
  <line x1="794" y1="58" x2="844" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <rect x="850" y="22" width="236" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="968" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#333">Return 20 docs</text>
  <text x="968" y="78" text-anchor="middle" font-size="16" fill="#a52a1d">keys=0 · docs=200,002</text>

  <!-- Row 2: Filter order -->
  <rect x="6" y="122" width="1098" height="100" rx="12" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <text x="24" y="160" font-size="19" font-weight="800" fill="#b85a2b">2. Filter order</text>
  <text x="24" y="186" font-size="16" font-family="Menlo,monospace" fill="#666">gear, rating, date</text>
  <rect x="240" y="136" width="250" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="365" y="166" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">IXSCAN</text>
  <text x="365" y="192" text-anchor="middle" font-size="16" fill="#555">160 keys scanned</text>
  <line x1="494" y1="172" x2="544" y2="172" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <rect x="550" y="136" width="240" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="670" y="166" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">SORT (still here!)</text>
  <text x="670" y="192" text-anchor="middle" font-size="16" fill="#555">re-orders 160 keys</text>
  <line x1="794" y1="172" x2="844" y2="172" stroke="#e08a1e" stroke-width="3" marker-end="url(#arO)"/>
  <rect x="850" y="136" width="236" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="968" y="166" text-anchor="middle" font-size="19" font-weight="800" fill="#333">FETCH → 20 docs</text>
  <text x="968" y="192" text-anchor="middle" font-size="16" fill="#b85a2b">keys=160 · docs=20 · 1 ms</text>

  <!-- Row 3: ESR order -->
  <rect x="6" y="236" width="1098" height="100" rx="12" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="24" y="274" font-size="19" font-weight="800" fill="#1f6b40">3. ESR order</text>
  <text x="24" y="300" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">gear, date, rating</text>
  <rect x="240" y="250" width="250" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="365" y="280" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">IXSCAN</text>
  <text x="365" y="306" text-anchor="middle" font-size="16" fill="#555">only 48 keys read</text>
  <line x1="494" y1="286" x2="544" y2="286" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="550" y="250" width="240" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="670" y="280" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">FETCH</text>
  <text x="670" y="306" text-anchor="middle" font-size="16" fill="#555">no SORT stage at all</text>
  <line x1="794" y1="286" x2="844" y2="286" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="850" y="250" width="236" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="968" y="280" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">LIMIT 20 (stops!)</text>
  <text x="968" y="306" text-anchor="middle" font-size="16" fill="#1f6b40">keys=48 · docs=20 · 1 ms</text>
</svg>`;

/* SVG 3 — Why ESR eliminates SORT: range splits into buckets vs walking sorted order. */
const esrOrderSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <!-- Left: wrong order -->
  <rect x="8" y="6" width="536" height="283" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Filter order: { gearId:1, rating:1, createdAt:-1 }</text>
  <rect x="28" y="56" width="238" height="148" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="147" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">gear 42 · rating = 4</text>
  <text x="48" y="112" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-29  ★4</text>
  <text x="48" y="138" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-24  ★4</text>
  <text x="48" y="164" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-18  ★4</text>
  <text x="48" y="190" font-size="16" font-family="Menlo,monospace" fill="#888">… (all ★4 keys)</text>

  <rect x="286" y="56" width="238" height="148" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="405" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">gear 42 · rating = 5</text>
  <text x="306" y="112" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-30  ★5</text>
  <text x="306" y="138" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-26  ★5</text>
  <text x="306" y="164" font-size="16" font-family="Menlo,monospace" fill="#444">2026-11-20  ★5</text>
  <text x="306" y="190" font-size="16" font-family="Menlo,monospace" fill="#888">… (all ★5 keys)</text>

  <text x="276" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Range splits the index into separate blocks</text>
  <text x="276" y="264" text-anchor="middle" font-size="17" fill="#555">Dates are mixed across ★4 &amp; ★5 → must SORT 160 keys</text>

  <!-- Right: ESR order -->
  <rect x="566" y="6" width="536" height="283" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">ESR order: { gearId:1, createdAt:-1, rating:1 }</text>
  <rect x="588" y="56" width="492" height="148" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="834" y="82" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">gear 42 — walked newest-first (one stream)</text>
  <text x="610" y="112" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">1. 2026-11-30  ★5  ✓ keep (hit #1)</text>
  <text x="610" y="138" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">2. 2026-11-29  ★4  ✓ keep (hit #2)</text>
  <text x="610" y="164" font-size="16" font-family="Menlo,monospace" fill="#999">3. 2026-11-28  ★2  ✗ skip (rating &lt; 4)</text>
  <text x="610" y="190" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#336791">… stop immediately at hit #20 (48 keys read)</text>

  <text x="834" y="236" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Already in createdAt DESC order</text>
  <text x="834" y="264" text-anchor="middle" font-size="17" fill="#555">Filter rating on the way, stop after 20 hits → zero SORT</text>
</svg>`;

/* SVG 4 — TTL timeline: 30s expiry + 60s background monitor = 30..90s window. */
const ttlTimelineSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="370" y="42" width="490" height="92" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="615" y="70" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Actual deletion window: 30s → 90s</text>
  <text x="615" y="96" text-anchor="middle" font-size="16" fill="#555">Background TTL monitor wakes every 60s by default</text>

  <line x1="60" y1="134" x2="1050" y2="134" stroke="#404040" stroke-width="4"/>
  <polygon points="1050,126 1068,134 1050,142" fill="#404040"/>

  <circle cx="90" cy="134" r="11" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="90" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">t = 0s</text>
  <text x="90" y="190" text-anchor="middle" font-size="16" fill="#555">draft saved</text>

  <circle cx="370" cy="134" r="11" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="370" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">t = 30s</text>
  <text x="370" y="190" text-anchor="middle" font-size="16" fill="#555">expireAfterSeconds</text>

  <circle cx="670" cy="134" r="11" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="670" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">monitor tick</text>
  <text x="670" y="190" text-anchor="middle" font-size="16" fill="#1f6b40">doc deleted here</text>

  <circle cx="860" cy="134" r="11" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="860" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">t = 90s</text>
  <text x="860" y="190" text-anchor="middle" font-size="16" fill="#555">worst-case delay</text>

  <text x="555" y="26" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">TTL index on review_drafts(createdAt) · expire = 30s</text>
</svg>`;

/* SVG 5 — Skip(n) linear growth vs Keyset O(1) flat cost. */
const pagingCurveSvg = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <line x1="90" y1="174" x2="720" y2="174" stroke="#404040" stroke-width="3"/>
  <line x1="90" y1="174" x2="90" y2="20" stroke="#404040" stroke-width="3"/>
  <text x="405" y="206" text-anchor="middle" font-size="17" fill="#555">Page depth (20 docs / page) →</text>
  <text x="34" y="98" text-anchor="middle" font-size="17" fill="#555" transform="rotate(-90 34 98)">Keys read</text>

  <!-- skip(n) linear rising line -->
  <line x1="100" y1="168" x2="680" y2="34" stroke="#c0392b" stroke-width="4.5"/>
  <circle cx="220" cy="140" r="7" fill="#c0392b"/>
  <line x1="217" y1="131" x2="206" y2="108" stroke="#c0392b" stroke-width="1.8" stroke-dasharray="3 2"/>
  <text x="192" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Page 19: 380 keys</text>
  <circle cx="680" cy="34" r="8" fill="#c0392b"/>
  <text x="665" y="25" text-anchor="end" font-size="18" font-weight="800" fill="#a52a1d">Page 9,001: 180,020 keys (57 ms)</text>

  <!-- keyset flat line -->
  <line x1="100" y1="164" x2="680" y2="164" stroke="#2f7d4f" stroke-width="4.5"/>
  <circle cx="220" cy="164" r="7" fill="#2f7d4f"/>
  <circle cx="680" cy="164" r="7" fill="#2f7d4f"/>
  <text x="490" y="153" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Keyset (createdAt &lt; lastSeen): always 20 keys</text>

  <!-- Right summary card -->
  <rect x="752" y="14" width="350" height="186" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="927" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Why skip(n) slows down</text>
  <text x="774" y="80" font-size="17" fill="#333">• MongoDB still walks every</text>
  <text x="790" y="103" font-size="17" fill="#333">skipped key in the index</text>
  <text x="774" y="134" font-size="17" fill="#333">• Page 9,001 reads 180,020</text>
  <text x="790" y="157" font-size="17" fill="#333">keys just to return 20</text>
  <text x="774" y="186" font-size="17" font-weight="700" fill="#1f6b40">• Keyset jumps straight there</text>
</svg>`;

/* SVG 6 — Regex attack benchmark: keys/docs examined & 200-req concurrent timing. */
const regexBenchSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <!-- Left chart: single query work -->
  <rect x="6" y="4" width="584" height="220" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="298" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Single query: entries scanned</text>

  <text x="24" y="76" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">/^Lan/</text>
  <rect x="168" y="56" width="12" height="28" rx="4" fill="#2f7d4f"/>
  <text x="190" y="76" font-size="17" font-weight="700" fill="#1f6b40">20 keys · 20 docs (indexed)</text>

  <text x="24" y="132" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">/Lan/</text>
  <rect x="168" y="112" width="186" height="28" rx="4" fill="#e08a1e"/>
  <text x="364" y="132" font-size="17" font-weight="700" fill="#b85a2b">93,358 keys (~half index)</text>

  <text x="24" y="188" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">/(x+x+)+y/</text>
  <rect x="168" y="168" width="398" height="28" rx="4" fill="#c0392b"/>
  <text x="180" y="188" font-size="17" font-weight="800" fill="#fff">200,002 docs · 72 ms (full scan)</text>

  <!-- Right chart: 200 requests, 20 concurrent -->
  <rect x="612" y="4" width="492" height="220" rx="12" fill="#eef4fa" stroke="#c9dbec" stroke-width="2"/>
  <text x="858" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">200 requests (20 concurrent)</text>

  <text x="632" y="82" font-size="17" font-weight="700" fill="#1f6b40">search?q=Lan (safe)</text>
  <rect x="632" y="92" width="110" height="32" rx="5" fill="#2f7d4f"/>
  <text x="752" y="114" font-size="19" font-weight="800" fill="#1f6b40">0.751 s total</text>

  <text x="632" y="156" font-size="17" font-weight="700" fill="#a52a1d">search-unsafe?q=(x+x+)+y</text>
  <rect x="632" y="166" width="412" height="32" rx="5" fill="#c0392b"/>
  <text x="646" y="188" font-size="19" font-weight="800" fill="#fff">2.815 s total (~3.75× slower)</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 20 — Spring Data MongoDB', bai: '20.3' }, [
  {
    cover: true,
    t: 'Queries, indexes<br>and aggregation',
    sub: 'Reading explain(), the ESR rule, TTL cleanup,<br>aggregation pipelines, keyset paging, and safe regex.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#336791'), 'Read explain()', 'Spot COLLSCAN vs IXSCAN and catch hidden in-memory SORT stages.'],
      [iconSvg('<path d="M4 6h16M4 12h12M4 18h8"/>', '#2f7d4f'), 'The ESR rule', 'Order compound index fields: Equality → Sort → Range.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e'), 'Explicit & TTL indexes', 'Create indexes cleanly in Spring and auto-expire drafts safely.'],
      [iconSvg('<path d="M3 6h18l-7 8v5l-4-2v-3z"/>', '#336791'), 'Aggregation pipelines', 'Translate SQL WHERE / GROUP BY / HAVING into MongoDB stages.'],
      [iconSvg('<path d="M5 12h14M13 6l6 6-6 6"/>', '#2f7d4f'), 'Keyset pagination', 'Keep deep pages O(1) and cap page size against DoS.'],
      [iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>', '#c0392b'), 'Safe regex search', 'Block .* leaks and ReDoS full-collection scans on user input.'],
    ], 3, { fs: 18 }) +
    box('Real measurements in this lesson', 'Every number comes from a seeded MongoDB collection of <b>200,002 reviews</b> across <b>500 gear items</b> (gear 42 has 400 reviews). With two documents every query looks fast; 200,002 shows the truth.', 'lam'),
  },

  {
    t: 'Everyday example: a phone book has one sort order',
    body: `${phoneBookSvg()}
<p style="font-size:22px;margin:0">A compound index is a sorted directory: <b>the order of its fields</b> decides which questions it answers in one straight pass — and which ones force extra sorting.</p>
${two(
  box('Right order', 'Matches how the query filters and sorts → jump straight to the slice and stop early.', 'xanh'),
  box('Wrong order', 'Still finds matching entries, but scatters them across groups → MongoDB must re-sort in memory.', 'do2')
)}`,
  },

  {
    t: 'One query, three runs on 200,002 reviews',
    body: `${js(`// "Newest 20 reviews of gear 42 with at least 4 stars"
const q = () => db.reviews
  .find({ gearId: Long(42), rating: { $gte: 4 } }).sort({ createdAt: -1 }).limit(20);
q().explain('executionStats');                                   // 1. no index
db.reviews.createIndex({ gearId: 1, rating: 1, createdAt: -1 }); // 2. filter order
db.reviews.createIndex({ gearId: 1, createdAt: -1, rating: 1 }); // 3. ESR order`, { sm: true, hl: [4, 5, 6] })}
${term(`# 200,002 reviews, 500 gear items, gear 42 has 400 reviews
no index                    returned=20 keys=0   docs=200002 ms=46 plan: SORT <- COLLSCAN
{gearId, rating, createdAt} returned=20 keys=160 docs=20     ms=1  plan: FETCH <- SORT <- IXSCAN
{gearId, createdAt, rating} returned=20 keys=48  docs=20     ms=1  plan: LIMIT <- FETCH <- IXSCAN`, { sm: true, hl: [2, 4], title: 'mongosh · gearreview · explain("executionStats")' })}
${two(
  box('No index: 200,002 docs read', '46 ms on a quiet laptop turns into a <b>timeout</b> when the collection grows 10× and 20 users open the page.', 'do2'),
  box('ESR index: 48 keys read', 'Same query, same 20 reviews — <b>no COLLSCAN</b>, <b>no SORT</b>, stops immediately after 20 matches.', 'xanh')
)}`,
  },

  {
    t: 'Reading explain(): three numbers to check',
    body: `${explainPlansSvg()}
${box('Your explain("executionStats") checklist every single time', '<b>1)</b> ' + c('totalDocsExamined') + ' close to ' + c('nReturned') + ' &nbsp;·&nbsp; <b>2)</b> No ' + c('COLLSCAN') + ' &nbsp;·&nbsp; <b>3)</b> No in-memory ' + c('SORT') + ' on a large result set.', 'lam')}`,
  },

  {
    t: 'The ESR rule: Equality → Sort → Range',
    body: `${esrOrderSvg()}
${cards([
  ['E — Equality first', c('gearId = 42') + ': narrows the index down to one gear’s slice immediately.'],
  ['S — Sort second', c('createdAt DESC') + ': entries inside that slice are already in newest-first order.'],
  ['R — Range last', c('rating >= 4') + ': tested while walking the sorted stream; stops at 20 hits.'],
], 3)}`,
  },

  {
    t: 'Creating indexes explicitly in Spring Boot',
    body: `${java(`@Configuration class IndexSetup {
  @Bean ApplicationRunner createIndexes(MongoTemplate mongo) {
    return args -> {
      var reviews = mongo.indexOps(Review.class);
      reviews.createIndex(new CompoundIndexDefinition(                 // ESR order
        new Document("gearId", 1).append("createdAt", -1).append("rating", 1))
        .named("gear_created_rating"));
      reviews.createIndex(new Index("author", Sort.Direction.ASC).named("author_1"));
      mongo.indexOps("review_drafts").createIndex(new Index("createdAt",
        Sort.Direction.ASC).expire(Duration.ofSeconds(30)).named("drafts_ttl"));
    };
  }
}`, { sm: true, hl: [5, 6, 7, 9, 10] })}
${term(`$ mongosh gearreview --eval 'db.reviews.getIndexes().map(i => i.name + " " + JSON.stringify(i.key)).join("\\n")'
_id_ {"_id":1}
gear_created_rating {"gearId":1,"createdAt":-1,"rating":1}
author_1 {"author":1}`, { sm: true, hl: [3], title: 'mongosh · gearreview (createIndex is idempotent)' })}`,
  },

  {
    t: 'Why Spring disables automatic index creation',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:21px;margin:0">
        <li>Annotations ${c('@Indexed')} and ${c('@CompoundIndex')} live on document classes</li>
        <li>Spring Data keeps auto-index creation <b>OFF by default</b></li>
        <li>Building an index on a large production collection at startup can <b>stall the app</b></li>
        <li>Easy to add an annotation in a PR without noticing the cost</li>
      </ul>`,
      `<ul style="font-size:21px;margin:0">
        <li>Create indexes in an ${c('ApplicationRunner')} or a <b>deploy migration script</b></li>
        <li>${c('createIndex()')} is <b>idempotent</b> — MongoDB skips indexes that already exist</li>
        <li>Every index sits in one visible place for code review</li>
        <li>You control <b>when</b> and <b>how</b> production indexes are built</li>
      </ul>`,
      '✗ Auto-creation on startup',
      '✓ Explicit index setup'
    )}
${box('Production habit', 'Treat MongoDB indexes like database migrations: keep them explicit, named, and reviewed alongside the queries they serve.', 'lam')}`,
  },

  {
    t: 'TTL indexes: automatic document expiration',
    body: `${ttlTimelineSvg()}
${two(
  term(`# review_drafts TTL = 30s
# (ttlMonitorSleepSecs=5; default 60)
14:56:38 drafts=1
14:56:43 drafts=1
…
14:57:03 drafts=1
14:57:08 drafts=0
14:57:13 drafts=0`, { sm: true, hl: [7], title: 'TTL deletion observed' }),
  cot(
    box('Great fit for TTL', 'Review drafts, one-time verification codes, rate-limit buckets, and idempotency keys.', 'xanh'),
    box('Never rely on exact timing', 'With the default <b>60s</b> monitor interval, “30 seconds” really means <b>30 to 90 seconds</b>. Check the date in your query too when exactness matters.', 'do2')
  ),
  'r46'
)}`,
  },

  {
    t: 'Aggregation pipeline: SQL GROUP BY in stages',
    body: `${flow([
      { t: '$match', s: 'filter first', mau: '#2f7d4f' },
      { t: '$group', s: 'avg &amp; count', mau: '#336791' },
      { t: '$match', s: 'min reviews', mau: '#e08a1e' },
      { t: '$sort', s: 'avgRating ↓', mau: '#336791' },
      { t: '$limit', s: 'top 5', mau: '#b85a2b' },
      { t: '$project', s: '_id → gearId', mau: '#2f7d4f' },
    ], { h: 132, fs: 21 })}
${bang(
  ['Stage', 'SQL equivalent', 'What it does & index rule'],
  [
    [c('$match') + ' (first)', c('WHERE'), 'Filters documents early — <b>only early stages can use an index</b>'],
    [c('$group'), c('GROUP BY'), 'Computes ' + c('avg') + ' and ' + c('count') + ' per ' + c('gearId') + '; after this, work is in memory'],
    [c('$match') + ' (second)', c('HAVING'), 'Keeps only gear with at least ' + c('min') + ' reviews'],
    [c('$sort') + ' + ' + c('$limit'), c('ORDER BY … LIMIT'), 'Orders groups by ' + c('avgRating') + ' descending and takes the top 5'],
    [c('$project'), c('SELECT … AS'), 'Renames ' + c('_id') + ' to ' + c('gearId') + ' so it maps directly into a Java record'],
  ],
  { crit: true, co: 18, hl: [0] }
)}`,
  },

  {
    t: 'Aggregation in Spring Data MongoDB',
    body: `${java(`record GearScore(long gearId, double avgRating, long reviews) {}

@GetMapping("/api/stats/top-gear")
List<GearScore> top(@RequestParam(defaultValue="30") int days, @RequestParam(defaultValue="20") int min) {
  var agg = newAggregation(
    match(where("createdAt").gte(Instant.now().minus(days, ChronoUnit.DAYS))), // filter FIRST: uses index
    group("gearId").avg("rating").as("avgRating").count().as("reviews"),
    match(where("reviews").gte(min)),                                          // like SQL HAVING
    sort(Sort.by(Sort.Direction.DESC, "avgRating")), limit(5),
    project("avgRating", "reviews").and("_id").as("gearId"));
  return mongo.aggregate(agg, "reviews", GearScore.class).getMappedResults();
}`, { sm: true, hl: [6, 7, 8, 10] })}
${term(`$ curl -s -w "  [%{time_total}s]" "localhost:8095/api/stats/top-gear?days=30&min=20"
[{"gearId":405,"avgRating":3.0234375,"reviews":128},
 {"gearId":495,"avgRating":3.0234375,"reviews":128}, … 5 items]  [0.120229s]`, { sm: true, hl: [3], title: 'HTTP response · 120 ms across 200,002 reviews' })}
${box('', '<b>Filter first, map cleanly:</b> putting ' + c('$match') + ' on ' + c('createdAt') + ' first shrinks the data before ' + c('$group') + '; renaming ' + c('_id') + ' to ' + c('gearId') + ' maps straight into ' + c('GearScore') + '.', 'lam')}`,
  },

  {
    t: 'Deep pagination: why skip() slows down',
    body: `${pagingCurveSvg()}
${term(`# gear 42, page 19 (20/page)
skip(360).limit(20)            returned=20 keys=380    docs=20 ms=0  LIMIT <- FETCH <- SKIP <- IXSCAN
createdAt < last seen (keyset) returned=20 keys=20     docs=20 ms=0  LIMIT <- FETCH <- IXSCAN
# whole collection, page 9,001
skip(180000) no filter         returned=20 keys=180020 docs=20 ms=57 LIMIT <- FETCH <- SKIP <- IXSCAN(_id_)`, { sm: true, hl: [3, 5], title: 'mongosh · skip() vs keyset explain()' })}
${box('', '<b>Linear vs constant:</b> ' + c('skip(n)') + ' walks 380 keys (page 19) → 180,020 keys (page 9,001). Keyset reads <b>20 keys</b> on every page.', 'xanh')}`,
  },

  {
    t: 'Choosing a paging strategy — and capping page size',
    giua: true,
    body: `${bang(
      ['Criterion', 'Offset paging — skip(n)', 'Keyset paging (cursor)'],
      [
        ['Work on page N', 'Linear — walks all skipped keys (180,020 on p. 9001)', 'Constant — reads only page size (20 keys)'],
        ['Jump to arbitrary page?', 'Yes (' + c('?page=19') + ')', 'No — “next / load more” (' + c('createdAt < lastSeen') + ')'],
        ['Best used for', 'Small admin lists with bounded pages', 'Feeds, reviews, timelines, infinite scroll'],
        ['Index requirement', 'Sort key index', 'Indexed, unique-enough sort key'],
      ],
      { crit: true, co: 19 }
    )}
${two(
  term(`# controller cap: Math.min(size, 50)
$ curl -s "localhost:8095/api/gear/42/reviews/page?size=1000000"
… "size":50 "totalElements":400 "totalPages":8`, { sm: true, hl: [3], title: 'Controller enforces max page size' }),
  box('Cheapest DoS there is', 'Whichever paging style you pick, <b>cap ' + c('size') + ' in the controller</b>. An uncapped ' + c('?size=1000000') + ' lets one request drain memory and CPU.', 'do2'),
  'r64'
)}`,
  },

  {
    t: 'Hacker’s view: raw user input in regex()',
    body: `${vsd(
      java(`@GetMapping("/reviews/search-unsafe")
List<ReviewView> searchUnsafe(
    @RequestParam String q) {
  return mongo.find(
    query(where("text").regex(q))
      .limit(20), Review.class)
    .stream().map(ReviewView::of)
    .toList();
}`, { sm: true, hl: [5] }) + `<p style="font-size:18px;margin:8px 0 0">Unanchored, unescaped user regex on unindexed ${c('text')}.</p>`,
      java(`@GetMapping("/reviews/search")
List<ReviewView> search(
    @RequestParam @Size(min=2, max=40) String q) {
  var rx = "^" + Pattern.quote(q);
  return mongo.find(
    query(where("author").regex(rx))
      .limit(20), Review.class)
    .stream().map(ReviewView::of)
    .toList();
}`, { sm: true, hl: [3, 4, 6] }) + `<p style="font-size:18px;margin:8px 0 0">Anchored ${c('^')} + ${c('Pattern.quote')} uses index ${c('author_1')}.</p>`,
      '✗ Unsafe — hands callers a query language',
      '✓ Safe — anchored, quoted, bounded prefix'
    )}
${box('Three bugs in one unsafe line', '<b>1) Data leak:</b> ' + c('q=.*') + ' dumps reviews the UI never meant to list &nbsp;·&nbsp; <b>2) Full scan / CPU burn:</b> a non-matching pattern scans all 200,002 docs &nbsp;·&nbsp; <b>3) Index bypass:</b> unanchored ' + c('/Lan/') + ' scans nearly half the index.', 'do2')}`,
  },

  {
    t: 'Measuring the regex attack on 200,002 reviews',
    body: `${regexBenchSvg()}
${term(`$ mongosh: find({author: /^Lan/}).limit(20)  keys=20     docs=20
$ mongosh: find({author: /Lan/}).limit(20)   keys=93358  docs=20    # unanchored: ~half index
$ mongosh: find({text: /(x+x+)+y/})          docs=200002 ms=72      # no match -> reads ALL docs
# 200 requests, 20 concurrent:  search-unsafe?q=(x+x+)+y = 2.815 s  vs  search?q=Lan = 0.751 s
$ curl -s -G localhost:8095/api/reviews/search-unsafe --data-urlencode "q=.*"
[… 20 arbitrary reviews …]                                          # ".*" matches everything`, { sm: true, hl: [2, 3, 4, 6], title: 'mongosh + curl benchmark on 200,002 reviews' })}
${box('', '<b>Why it hurts under load:</b> a heavier regex on longer text lets one client saturate MongoDB CPU and lock out real users.', 'do2')}`,
  },

  {
    t: 'Four defenses for search endpoints',
    giua: true,
    body: icards([
      [iconSvg('<path d="M12 4v16M6 10l6-6 6 6"/>', '#2f7d4f'), '1. Anchor with ^', 'Prefix matching (' + c('/^Lan/') + ') walks the ' + c('author_1') + ' B-tree directly: <b>20 keys</b> instead of 93,358.'],
      [iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>', '#336791'), '2. Escape with Pattern.quote()', 'Neutralises ' + c('.*') + ' and ' + c('(x+x+)+') + ' so user input is matched as literal characters only.'],
      [iconSvg('<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M12 8v4M17 8v3"/>', '#e08a1e'), '3. Bound input length', c('@Size(min = 2, max = 40)') + ' rejects empty, single-letter, and oversized search terms at the controller.'],
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#b85a2b'), '4. Use real full-text search', 'Need keyword search inside review body text? Use a <b>text index</b> or a dedicated search engine — never raw regex.'],
    ], 2, { fs: 19 }) +
    box('Rule of thumb', 'Decide what “search” means before writing a query. Prefix lookup = anchored quoted regex on an indexed field; full-text = text index or search engine.', 'xanh'),
  },

  {
    t: 'Practice lab (30 minutes)',
    giua: true,
    body: `${steps([
      'Seed <b>100,000 documents</b> for your own feature with a ' + c('mongosh') + ' loop (' + c('insertMany') + ' in batches of 10,000).',
      'Pick your main screen’s query and record ' + c('explain("executionStats")') + ' three times: <b>no index</b> → <b>your first guess</b> → <b>ESR order</b>.',
      'Build one <b>aggregation report</b> endpoint and one <b>keyset “load more”</b> endpoint with a controller page-size cap.',
    ])}
${bang(
  ['Run', 'Record from explain("executionStats")', 'Expected signal'],
  [
    ['1. No index', c('stage') + ', ' + c('totalDocsExamined') + ', ' + c('executionTimeMillis'), 'Baseline — ' + c('COLLSCAN') + ' + in-memory ' + c('SORT')],
    ['2. First guess', 'Filter-order compound index keys &amp; stages', c('IXSCAN') + ', but check for a leftover ' + c('SORT') + ' stage'],
    ['3. ESR order', 'Equality → Sort → Range compound index', c('IXSCAN') + ', ' + c('docs <= 2 * returned') + ', <b>no SORT stage</b>'],
  ],
  { crit: true, co: 18, hl: [2] }
)}
${box('Done when', '<ul style="margin:4px 0 0;gap:5px;font-size:20px"><li>Main query plan shows <b>IXSCAN</b> with ' + c('totalDocsExamined <= 2 * nReturned') + ' and <b>no SORT stage</b></li><li>Your search endpoint returns <b>400</b> or an empty list when called with ' + c('q=.*') + '</li></ul>', 'xanh')}`,
  },

  {
    t: 'Check yourself — what interviewers ask',
    to: true,
    giua: true,
    body: `${steps([
      '<b>“How do you choose the field order of a compound index?”</b>',
      '<b>“Why is deep pagination slow?”</b>',
      '<b>“What is a TTL index and what is its caveat?”</b>',
    ])}
${box('Answers', '<ol style="margin:6px 0 0;gap:12px;font-size:23px"><li><b>ESR:</b> equality fields first, then the sort field, then range fields; confirm with ' + c('explain()') + ' (no ' + c('SORT') + ' stage, keys examined close to returned).</li><li>' + c('skip(n)') + ' still traverses every skipped index entry; use <b>keyset / cursor pagination</b> on an indexed, unique-enough sort key.</li><li>An index that expires documents after ' + c('expireAfterSeconds') + '; the background monitor runs about <b>once a minute</b>, so expiry is not exact to the second.</li></ol>', 'xanh')}`,
  },

  {
    t: 'Key terms & summary',
    body: `${bang(
      ['Key term', 'Meaning'],
      [
        ['COLLSCAN / IXSCAN', 'Full collection scan vs index scan in ' + c('explain("executionStats")') + '.'],
        ['ESR', '<b>Equality → Sort → Range</b>: field order for compound indexes.'],
        ['TTL index', 'Deletes documents older than ' + c('expireAfterSeconds') + ' (sweeps ~every 60s).'],
        ['Pipeline', 'Ordered aggregation stages: ' + c('$match') + ', ' + c('$group') + ', ' + c('$sort') + ', ' + c('$limit') + ', ' + c('$project') + '…'],
        ['Keyset paging', '“After the last value seen” instead of ' + c('skip()') + ' — stays flat O(1).'],
      ],
      { crit: true, co: 18 }
    )}
${two(
  box('Five rules to remember', '<ul style="margin:4px 0 0;gap:3px;font-size:18px"><li>' + c('explain()') + ' is the truth: 200,002 docs vs 48 keys with ESR</li><li>Create indexes explicitly; TTL sweeps ~once a minute</li><li>Aggregation = WHERE/GROUP BY/HAVING; filter first</li><li>' + c('skip') + ' grows linearly; keyset stays flat; cap page size</li><li>Never pass raw input to ' + c('regex()') + ': anchor, quote, limit</li></ul>', 'xanh'),
  box('Further reading', '<p style="margin:4px 0 0;font-size:18px">📘 <b>MongoDB Manual — The ESR guideline</b><br>Equality, Sort, Range for compound indexes</p><p style="margin:10px 0 0;font-size:18px">📘 <b>MongoDB Manual — Aggregation pipeline</b><br>Stages, optimisation, and limits</p>', 'lam'),
  'r64'
)}`,
  },
]);
