/**
 * sb-20-1 — Spring Boot · Chapter 20 · Lesson 20.1 "Documents vs tables: when MongoDB fits" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Ch 20.1). Mọi mã và output đều lấy trực tiếp từ bài web nguồn (chạy thật trên mongo:7 & PostgreSQL).
 */
import { lamDeck, js, sql, psql, term, bang, two, cot, box, icards, iconSvg, steps, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-20-1',
  code: 'SB 20.1',
  title: 'Documents vs tables: when MongoDB fits',
  sub: 'BSON documents · embed vs reference · 16 MB cap · PostgreSQL JSONB · open-port trap',
};

/* SVG #1 (Slide 3): Sổ cái (PostgreSQL) vs Ngăn kéo hồ sơ (MongoDB). */
const svgLedgerVsFolders = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="mLed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left: PostgreSQL ledger -->
  <rect x="6" y="6" width="520" height="258" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="266" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">PostgreSQL = the club's ledger</text>
  <!-- Sheet: members -->
  <rect x="28" y="58" width="142" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="28" y="58" width="142" height="28" rx="8" fill="#336791"/>
  <text x="99" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">members</text>
  <text x="99" y="110" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">id: 12 · An</text>
  <!-- Sheet: gear -->
  <rect x="358" y="58" width="146" height="72" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <rect x="358" y="58" width="146" height="28" rx="8" fill="#336791"/>
  <text x="431" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">gear</text>
  <text x="431" y="110" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">id: 7 · Mic</text>
  <!-- Sheet: loans -->
  <rect x="128" y="162" width="276" height="84" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="128" y="162" width="276" height="28" rx="8" fill="#2f7d4f"/>
  <text x="266" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">loans (strict FK links)</text>
  <text x="266" y="213" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">member_id=12 · gear_id=7</text>
  <text x="266" y="235" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">gear_id=999? REFUSED</text>
  <!-- FK arrows -->
  <path d="M188,162 L120,134" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#mLed)"/>
  <path d="M344,162 L410,134" fill="none" stroke="#336791" stroke-width="2.5" marker-end="url(#mLed)"/>
  <text x="266" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">must exist</text>

  <!-- Center VS -->
  <circle cx="555" cy="135" r="22" fill="#e08a1e"/>
  <text x="555" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">vs</text>

  <!-- Right: MongoDB drawer of folders -->
  <rect x="584" y="6" width="520" height="258" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="844" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">MongoDB = a drawer of folders</text>
  <!-- Folder tab + body -->
  <path d="M614,76 L614,62 Q614,54 624,54 L760,54 Q770,54 776,62 L786,76 L1068,76 Q1078,76 1078,86 L1078,238 Q1078,248 1068,248 L624,248 Q614,248 614,238 Z" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="696" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">1 review folder</text>
  <!-- Stapled contents inside folder -->
  <rect x="634" y="92" width="210" height="58" rx="7" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="739" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Review text &amp; rating</text>
  <text x="739" y="139" text-anchor="middle" font-size="16" fill="#666">tags: audio, vlog</text>

  <rect x="860" y="92" width="198" height="58" rx="7" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="959" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Photo captions</text>
  <text x="959" y="139" text-anchor="middle" font-size="16" fill="#666">optional per folder</text>

  <rect x="634" y="164" width="248" height="68" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="758" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replies stapled inside</text>
  <text x="758" y="216" text-anchor="middle" font-size="16" fill="#555">Binh: "Same here"</text>

  <rect x="896" y="164" width="162" height="68" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="977" y="191" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">gearId: 7</text>
  <text x="977" y="216" text-anchor="middle" font-size="16" fill="#a52a1d">not verified!</text>
</svg>`;

/* SVG #2 (Slide 4): 3 bảng chuẩn hoá vs 1 BSON document. */
const svgTablesVsDoc = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs>
    <marker id="mMap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left: 3 tables -->
  <rect x="4" y="6" width="510" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="259" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Relational: 3 tables + JOIN</text>
  <rect x="18" y="48" width="134" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="85" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">gear</text>
  <text x="85" y="98" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">id = 7</text>
  <text x="85" y="120" text-anchor="middle" font-size="16" fill="#666">VideoMic</text>

  <rect x="190" y="48" width="146" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="263" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">reviews</text>
  <text x="263" y="98" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">id=1, fk=7</text>
  <text x="263" y="120" text-anchor="middle" font-size="16" fill="#666">An · 5★</text>

  <rect x="372" y="48" width="128" height="86" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="436" y="72" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">replies</text>
  <text x="436" y="98" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">rev_id=1</text>
  <text x="436" y="120" text-anchor="middle" font-size="16" fill="#666">Binh</text>

  <line x1="190" y1="91" x2="156" y2="91" stroke="#336791" stroke-width="2.5" marker-end="url(#mMap)"/>
  <line x1="372" y1="91" x2="340" y2="91" stroke="#336791" stroke-width="2.5" marker-end="url(#mMap)"/>
  <text x="259" y="166" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">Fixed columns · FK enforced on write</text>

  <!-- Center arrow -->
  <text x="555" y="102" text-anchor="middle" font-size="24" font-weight="800" fill="#e08a1e">↔</text>

  <!-- Right: 1 BSON document -->
  <rect x="596" y="6" width="510" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="851" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Document: 1 BSON object in reviews</text>
  <rect x="618" y="46" width="466" height="100" rx="8" fill="#1e1e1e"/>
  <text x="634" y="72" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">{ gearId: <tspan fill="#b5cea8">7</tspan>, author: <tspan fill="#ce9178">'An'</tspan>, rating: <tspan fill="#b5cea8">5</tspan>,</text>
  <text x="654" y="98" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">tags: [<tspan fill="#ce9178">'audio'</tspan>, <tspan fill="#ce9178">'vlog'</tspan>],</text>
  <text x="654" y="124" font-size="16" fill="#9cdcfe" font-family="Menlo,monospace">replies: [{ author: <tspan fill="#ce9178">'Binh'</tspan>, ... }] }</text>
  <text x="851" y="168" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">1 read gets everything · any optional fields</text>
</svg>`;

/* SVG #3 (Slide 6): Truy vấn thẳng vào mảng và trường lồng. */
const svgQueryPaths = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="mQry" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Left: Array match -->
  <rect x="6" y="6" width="536" height="158" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="274" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Array match: { tags: 'vlog' }</text>
  <rect x="24" y="48" width="142" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="95" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">tags [ ]</text>
  <line x1="166" y1="73" x2="220" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#mQry)"/>
  <rect x="226" y="42" width="298" height="62" rx="10" fill="#fff" stroke="#9bb7d4" stroke-width="1.5" stroke-dasharray="5 3"/>
  <rect x="236" y="49" width="124" height="48" rx="8" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="298" y="79" text-anchor="middle" font-size="18" fill="#666" font-family="Menlo,monospace">'audio'</text>
  <rect x="372" y="49" width="142" height="48" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="443" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">'vlog' ✓</text>
  <text x="274" y="138" text-anchor="middle" font-size="17" fill="#444">Matches if <tspan font-weight="700" fill="#245077">any element</tspan> in the array equals 'vlog'</text>

  <!-- Right: Nested dot notation -->
  <rect x="568" y="6" width="536" height="158" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="836" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Dot path: { 'battery.hours': { $lt: 5 } }</text>
  <rect x="584" y="48" width="150" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="659" y="79" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">battery { }</text>
  <line x1="734" y1="73" x2="788" y2="73" stroke="#b85a2b" stroke-width="3" marker-end="url(#mQry)"/>
  <rect x="794" y="42" width="296" height="62" rx="10" fill="#fff" stroke="#9ac4ab" stroke-width="1.5" stroke-dasharray="5 3"/>
  <rect x="804" y="49" width="138" height="48" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="873" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">hours: 3 ✓</text>
  <rect x="952" y="49" width="128" height="48" rx="8" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <text x="1016" y="79" text-anchor="middle" font-size="17" fill="#666" font-family="Menlo,monospace">type: '9V'</text>
  <text x="836" y="138" text-anchor="middle" font-size="17" fill="#444">Quotes required around <tspan font-weight="700" fill="#1f6b40">'battery.hours'</tspan> dot path</text>
</svg>`;

/* SVG #4 (Slide 8): Nhúng (Embed) vs Tham chiếu (Reference). */
const svgEmbedVsRef = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs>
    <marker id="mEmb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>
  <!-- Left: Embed -->
  <rect x="6" y="4" width="526" height="176" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="269" y="31" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Embed — child inside parent</text>
  <rect x="34" y="42" width="470" height="100" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="52" y="68" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">review { author: 'An', rating: 5,</text>
  <rect x="54" y="79" width="420" height="50" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="264" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">replies: [ { author: 'Binh', ... } ]</text>
  <text x="483" y="111" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">}</text>
  <text x="269" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1 read · owned · bounded count</text>

  <!-- Right: Reference -->
  <rect x="578" y="4" width="526" height="176" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="841" y="31" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Reference — store an id</text>
  <rect x="602" y="46" width="188" height="90" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="696" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">reviews</text>
  <text x="696" y="101" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">author: 'An'</text>
  <text x="696" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">gearId: 7</text>

  <line x1="794" y1="91" x2="884" y2="91" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#mEmb)"/>
  <text x="839" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no FK</text>

  <rect x="892" y="46" width="190" height="90" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="987" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="#336791">gear</text>
  <text x="987" y="101" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">_id: 7</text>
  <text x="987" y="124" text-anchor="middle" font-size="16" fill="#333">Rode VideoMic</text>
  <text x="841" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">2nd query or $lookup · shared · independent</text>
</svg>`;

/* SVG #5 (Slide 9): Thước đo trần cứng 16 MB BSON. */
const svgCap16MB = () => {
  let blocks = '';
  for (let i = 0; i < 15; i++) {
    const x = 34 + i * 48;
    const fill = i < 12 ? '#336791' : '#e08a1e';
    blocks += `<rect x="${x}" y="58" width="44" height="58" rx="4" fill="${fill}" fill-opacity=".85"/>`;
    blocks += `<text x="${x + 22}" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${i + 1}</text>`;
  }
  return `<svg viewBox="0 0 1110 175" width="1110" height="175" font-family="Arial">
  <text x="34" y="38" font-size="20" font-weight="800" fill="#245077">Single BSON document — pushing 1 MB replies one by one</text>
  <rect x="28" y="52" width="744" height="70" rx="8" fill="#f3f0ea" stroke="#bfbfbf" stroke-width="2"/>
  ${blocks}
  <!-- BSON framing overhead inside 16 MB limit -->
  <rect x="754" y="58" width="14" height="58" rx="2" fill="#8a8a8a" opacity=".65"/>
  <!-- Hard 16 MB wall -->
  <line x1="772" y1="36" x2="772" y2="140" stroke="#c0392b" stroke-width="6"/>
  <text x="772" y="164" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">16 MB cap</text>
  <!-- Block #16 blocked outside the wall -->
  <rect x="782" y="58" width="46" height="58" rx="4" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 3"/>
  <text x="805" y="94" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">#16</text>
  <text x="390" y="158" text-anchor="middle" font-size="18" font-weight="700" fill="#555">15.0 MB stored (15 × 1 MB + BSON overhead)</text>
  <!-- Refused callout -->
  <rect x="842" y="48" width="260" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">push #16 REFUSED</text>
  <text x="972" y="108" text-anchor="middle" font-size="17" fill="#555">&gt; 16,777,216 bytes</text>
</svg>`;
};

/* SVG #6 (Slide 12): Cây quyết định Tables vs JSONB vs MongoDB. */
const svgDecision = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="mDec" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Q1 -->
  <rect x="10" y="96" width="224" height="100" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="122" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Does the data</text>
  <text x="122" y="158" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">need flexible</text>
  <text x="122" y="184" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">shapes?</text>

  <!-- Q1 -> Tables (No) -->
  <path d="M234,120 L322,58" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDec)"/>
  <text x="252" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">No</text>
  <rect x="328" y="14" width="772" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="354" y="48" font-size="22" font-weight="800" fill="#245077">PostgreSQL tables</text>
  <text x="354" y="75" font-size="18" fill="#444">Fixed columns · foreign keys · unique indexes · full ACID transactions</text>

  <!-- Q1 -> Q2 (Yes) -->
  <path d="M234,172 L322,202" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDec)"/>
  <text x="264" y="216" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Yes</text>

  <!-- Q2 -->
  <rect x="328" y="150" width="236" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="446" y="186" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Just 1–2 flexible</text>
  <text x="446" y="212" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">columns inside a</text>
  <text x="446" y="238" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">relational app?</text>

  <!-- Q2 -> JSONB (Yes) -->
  <path d="M564,182 L656,150" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDec)"/>
  <text x="598" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Yes</text>
  <rect x="662" y="110" width="438" height="78" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="684" y="143" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL JSONB + GIN</text>
  <text x="684" y="170" font-size="17" fill="#444">Keep FK &amp; transactions · still 1 DB to operate</text>

  <!-- Q2 -> MongoDB (No) -->
  <path d="M564,224 L656,252" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDec)"/>
  <text x="598" y="268" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">No</text>
  <rect x="662" y="206" width="438" height="88" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <text x="684" y="236" font-size="21" font-weight="800" fill="#b85a2b">MongoDB</text>
  <text x="684" y="261" font-size="16" fill="#444">Whole dataset document-shaped or write-heavy,</text>
  <text x="684" y="282" font-size="16" fill="#444">must shard across machines, or team runs it</text>
</svg>`;

/* SVG #7 (Slide 13): Bảng phân loại dữ liệu cho phỏng vấn. */
const svgFitBoard = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <!-- Left: Relational -->
  <rect x="8" y="6" width="534" height="282" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="275" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Keep Relational (PostgreSQL)</text>
  <text x="275" y="68" text-anchor="middle" font-size="18" fill="#444">Anything two people can fight over</text>
  <!-- 4 pills -->
  <rect x="34" y="88" width="230" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="149" y="121" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Money &amp; balances</text>
  <rect x="286" y="88" width="230" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="401" y="121" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Stock &amp; inventory</text>
  <rect x="34" y="152" width="230" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="149" y="185" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Bookings &amp; seats</text>
  <rect x="286" y="152" width="230" height="52" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="401" y="185" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">Gear loans (club)</text>
  <!-- Bottom bar -->
  <rect x="34" y="220" width="482" height="52" rx="8" fill="#336791"/>
  <text x="275" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Constraints &amp; transactions ARE the product</text>
  <text x="275" y="264" text-anchor="middle" font-size="16" fill="#dbe7f3">(milestone 8 double-loan race stopped by unique index)</text>

  <!-- Right: Document -->
  <rect x="568" y="6" width="534" height="282" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="835" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Fits Documents (MongoDB)</text>
  <text x="835" y="68" text-anchor="middle" font-size="18" fill="#444">Written once, read whole, shape varies</text>
  <!-- 4 pills -->
  <rect x="594" y="88" width="230" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="709" y="121" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Logs &amp; events</text>
  <rect x="846" y="88" width="230" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="961" y="121" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Reviews &amp; replies</text>
  <rect x="594" y="152" width="230" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="709" y="185" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Varying catalogues</text>
  <rect x="846" y="152" width="230" height="52" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="961" y="185" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Form answers</text>
  <!-- Bottom bar -->
  <rect x="594" y="220" width="482" height="52" rx="8" fill="#2f7d4f"/>
  <text x="835" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Self-contained items read in one trip</text>
  <text x="835" y="264" text-anchor="middle" font-size="16" fill="#d8f0e1">(different attributes per product, no ALTER TABLE)</text>
</svg>`;

/* SVG #8 (Slide 14): Schema nằm ở DB (Postgres) vs nằm ở mã (MongoDB). */
const svgSchemaPlace = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="mSch" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Row 1: PostgreSQL -->
  <text x="12" y="26" font-size="18" font-weight="800" fill="#245077">PostgreSQL — schema enforced by the DATABASE</text>
  <rect x="12" y="38" width="240" height="68" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="132" y="79" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Spring Boot app</text>
  <line x1="254" y1="72" x2="314" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSch)"/>
  <rect x="320" y="34" width="416" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <text x="528" y="66" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PostgreSQL checks schema</text>
  <text x="528" y="94" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">types · NOT NULL · FK · CHECK · UNIQUE</text>
  <line x1="738" y1="72" x2="798" y2="72" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSch)"/>
  <rect x="804" y="38" width="294" height="68" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="951" y="68" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Tables on disk</text>
  <text x="951" y="92" text-anchor="middle" font-size="16" fill="#555">bad rows refused on write</text>

  <!-- Row 2: MongoDB -->
  <text x="12" y="144" font-size="18" font-weight="800" fill="#b85a2b">MongoDB — “schemaless” means schema lives in YOUR CODE</text>
  <rect x="12" y="156" width="416" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="220" y="188" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Spring record classes (20.2)</text>
  <text x="220" y="216" text-anchor="middle" font-size="16" fill="#9a4a12" font-weight="700">YOUR CODE IS THE SCHEMA CONTRACT</text>
  <line x1="430" y1="194" x2="490" y2="194" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSch)"/>
  <rect x="496" y="160" width="248" height="68" rx="10" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="620" y="190" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Spring Data Mongo</text>
  <text x="620" y="214" text-anchor="middle" font-size="16" fill="#666">maps Java ↔ BSON</text>
  <line x1="746" y1="194" x2="806" y2="194" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSch)"/>
  <rect x="812" y="160" width="286" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="955" y="190" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">MongoDB on disk</text>
  <text x="955" y="214" text-anchor="middle" font-size="16" fill="#666">stores any BSON shape</text>
</svg>`;

/* SVG #9 (Slide 15): Lỗ hổng bind 0.0.0.0 trên Docker. */
const svgOpenPort = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <defs>
    <marker id="mHck" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <rect x="8" y="14" width="280" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="148" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Anyone on Wi-Fi</text>
  <text x="148" y="84" text-anchor="middle" font-size="16" fill="#555">only needs your laptop IP</text>

  <line x1="292" y1="62" x2="386" y2="62" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mHck)"/>
  <text x="339" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">no login</text>

  <rect x="394" y="14" width="320" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="554" y="52" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">-p 57018:27017</text>
  <text x="554" y="84" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">binds 0.0.0.0 &amp; [::] (all nets)</text>

  <line x1="718" y1="62" x2="808" y2="62" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mHck)"/>
  <text x="763" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">full access</text>

  <rect x="816" y="14" width="286" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="959" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">ch20-open (mongo:7)</text>
  <text x="959" y="84" text-anchor="middle" font-size="16" fill="#555">listDatabases · read · drop all</text>
</svg>`;

/* 4 icons cho Slide 2. */
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icLink = iconSvg('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M11 7h4a2 2 0 0 1 2 2v4"/>', '#e08a1e');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#2f7d4f');
const icShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 20 — Spring Data MongoDB', bai: '20.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Documents vs tables:<br>when MongoDB fits',
    sub: 'BSON documents, embed vs reference, the 16 MB cap,<br>PostgreSQL JSONB — and the open-port trap.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
<p style="margin:0;font-size:23px">So far every table lived in PostgreSQL. Before adding a line of Spring Data MongoDB, master four decisions:</p>
${icards([
  [icDoc, 'Documents vs tables', 'How BSON documents embed arrays &amp; nested objects — and what disappears without foreign keys.'],
  [icLink, 'Embed or reference?', 'When children belong inside a parent, when to store an id, and the real <b>16 MB</b> hard wall.'],
  [icDb, 'PostgreSQL JSONB first', 'Store flexible fields with a GIN index while keeping ACID transactions and real foreign keys.'],
  [icShield, 'Rules &amp; open-port trap', 'An interview-ready decision rule plus the <b>Jan 2017</b> open MongoDB incident and Docker fix.'],
], 2, { fs: 20 })}
${box('Why decide before writing Spring code?', 'Swapping a library takes an afternoon; migrating live data out of the wrong database takes weeks. Tell document data and relational data apart first.', 'lam')}`,
  },

  /* 3 — Everyday picture */
  {
    t: 'Everyday picture: ledger vs drawer of folders',
    body: `
${svgLedgerVsFolders()}
${two(
  box('PostgreSQL = club ledger', 'Separate sheets for <b>members</b>, <b>gear</b>, and <b>loans</b>. Every loan line must point to a real member and a real camera — bad rows are refused.', 'lam'),
  box('MongoDB = drawer of folders', 'Each review is <b>one folder</b> with text, photo captions, and replies stapled inside. Grab one folder to get it all — nobody checks the camera id.', ''),
)}
<p style="margin:0;font-size:21px">One enforces <b>strict links across sheets</b>; the other keeps <b>everything about one item together</b>.</p>`,
  },

  /* 4 — Vocabulary map */
  {
    t: 'Tables vs documents: vocabulary map',
    body: `
${svgTablesVsDoc()}
${bang(
  ['Concept', 'PostgreSQL (relational)', 'MongoDB (document)'],
  [
    ['Container', 'Table (fixed columns)', '<b>Collection</b> (no fixed columns)'],
    ['Record', 'Row', '<b>Document</b> (BSON: nested objects &amp; arrays)'],
    ['Child items', 'Child table + Foreign Key', '<b>Embedding</b> inside parent, or an id reference'],
    ['Join data', 'JOIN (backed by FK integrity)', `${c('$lookup')} (read-time stage, no constraint)`],
    ['Flexible JSON', `${c('JSONB')} column + GIN index`, 'Native BSON everywhere'],
  ],
  { co: 19, crit: true },
)}`,
  },

  /* 5 — Two reviews, two shapes (insert + findOne) */
  {
    t: 'Two reviews, two shapes — measured',
    body: `
${js(`db.gear.insertOne({ _id: 7, name: 'Rode VideoMic', category: 'audio' });
db.reviews.insertMany([
  { gearId: 7, author: 'An', rating: 5, text: 'Clear sound for vlogs', tags: ['audio', 'vlog'],
    replies: [{ author: 'Binh', text: 'Same here', at: new Date('2026-11-20') }] },
  { gearId: 7, author: 'Chi', rating: 2, text: 'Battery died fast',
    battery: { hours: 3, type: '9V' } },
]);
db.reviews.findOne({ author: 'An' }, { _id: 0 });`, { sm: true, hl: [4, 6] })}
${term(`--- one document = the whole review, replies included
{
  gearId: 7, author: 'An', rating: 5, text: 'Clear sound for vlogs',
  tags: [ 'audio', 'vlog' ],
  replies: [ { author: 'Binh', text: 'Same here', at: ISODate('2026-11-20T00:00:00.000Z') } ]
}`, { sm: true, title: 'mongosh gearreview · mongo:7', hl: [4, 5] })}
${two(
  box('Fact 1 · Embedded children', 'Binh’s reply lives inside An’s doc — <b>one read</b> returns the whole review.', 'xanh'),
  box('Fact 2 · Varying shape', `Chi has ${c('battery')}; An does not — no migration, no ${c('ALTER TABLE')}.`, 'lam'),
)}`,
  },

  /* 6 — Querying arrays & nested fields */
  {
    t: 'Querying arrays & nested fields directly',
    body: `
${js(`db.reviews.find({ tags: 'vlog' }, { _id: 0, author: 1 });
db.reviews.find({ 'battery.hours': { $lt: 5 } },
                { _id: 0, author: 1, battery: 1 });`, { sm: true })}
${term(`--- query inside an array and a nested field
[ { author: 'An' } ]
[ { author: 'Chi', battery: { hours: 3, type: '9V' } } ]`, { sm: true, title: 'mongosh gearreview · mongo:7', hl: [2, 3] })}
${svgQueryPaths()}
${box('Fact 3 · Direct deep queries', `Reach straight into arrays (${c("tags: 'vlog'")}) and nested objects (${c("'battery.hours'")}) with zero JOINs.`, 'xanh')}`,
  },

  /* 7 — No foreign keys & $lookup */
  {
    t: 'No foreign keys: the "Ghost" review & $lookup',
    body: `
${js(`db.reviews.insertOne({ gearId: 999, author: 'Ghost', rating: 1 }); // gear 999 missing
db.reviews.aggregate([
  { $match: { author: { $in: ['An', 'Ghost'] } } },
  { $lookup: { from: 'gear', localField: 'gearId', foreignField: '_id', as: 'gear' } },
  { $project: { _id: 0, author: 1,
      gearName: { $ifNull: [{ $first: '$gear.name' }, '(missing)'] } } },
]);`, { sm: true, hl: [1, 4] })}
${term(`--- no foreign key: a review of gear 999 that does not exist is accepted
true
--- the closest thing to JOIN: $lookup (runs at query time, no constraint)
[ { author: 'An', gearName: 'Rode VideoMic' }, { author: 'Ghost', gearName: '(missing)' } ]`, { sm: true, title: 'mongosh gearreview · mongo:7', hl: [2, 4] })}
${two(
  box('Fact 4 · Orphan writes succeed', `There is <b>no foreign key</b>. Inserting a review for missing ${c('gearId: 999')} simply succeeds.`, 'do2'),
  box('$lookup ≠ relational JOIN', `${c('$lookup')} runs at <b>query time</b> with no integrity check behind it — missing targets simply come back empty.`, 'lam'),
)}`,
  },

  /* 8 — Embed vs reference */
  {
    t: 'Embed or reference?',
    body: `
${svgEmbedVsRef()}
${bang(
  ['Criteria', 'Embed (child inside parent)', 'Reference (store an id)'],
  [
    ['Use when', 'Read together, owned by parent, <b>bounded</b> in number (replies to one review, address of an order)', '<b>Shared</b> by many parents, grows without bound, changes on its own (the gear itself, the member)'],
    ['Cost', 'Copy of data; a single document is capped at <b>16 MB</b>', `A second query or ${c('$lookup')}; <b>no integrity check</b>`],
  ],
  { co: 19, crit: true },
)}
${box('Design rule', 'Embed when children are owned &amp; bounded; reference anything <b>shared</b> or <b>unbounded</b>.', 'lam')}`,
  },

  /* 9 — The 16 MB cap measured */
  {
    t: 'The 16 MB hard cap — measured',
    body: `
${svgCap16MB()}
${term(`# pushing 1 MB replies into the replies array of the SAME document
push #16 failed: Resulting document after update is larger than 16777216
$ mongosh --eval 'bsonsize(db.big.findOne())/1048576'
15.0 MB`, { sm: true, title: 'mongosh · mongo:7', hl: [2, 4] })}
${box('Not theory — a hard server stop', `A comment thread that can grow forever <b>must not</b> be an embedded array. Put comments in their own collection with a ${c('reviewId')}, or embed only the latest few.`, 'xanh')}`,
  },

  /* 10 — Trap: unbounded embedded arrays */
  {
    t: 'Modeling trap: unbounded embedded arrays',
    giua: true,
    body: `
${vsd(
  `${js(`// 1 document holds ALL comments
{
  _id: 'review_42',
  text: 'Clear sound',
  comments: [ /* grows forever */ ]
}`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li>Hits the <b>16 MB</b> wall on viral posts</li>
<li>Rewrites a multi-MB document on every new reply</li>
<li>Duplicated author info drifts out of sync</li>
</ul>`,
  `${js(`// separate collection: comments
{
  reviewId: 'review_42',
  author: 'Binh',
  text: 'Same here'
}`, { sm: true })}
<ul style="font-size:19px;margin-top:8px">
<li>Scales cleanly to millions of comments</li>
<li>Query &amp; paginate with an index on ${c('reviewId')}</li>
<li>Hybrid option: embed only the latest few replies</li>
</ul>`,
  '✗ Unbounded embedded array',
  '✓ Separate collection (or bounded hybrid)',
)}
${box('Quick test before embedding', 'Ask two questions: <b>Is it owned by this parent alone?</b> and <b>Does it have a strict upper bound?</b> If either answer is “no”, reference it.', 'lam')}`,
  },

  /* 11 — Before MongoDB, try PostgreSQL JSONB */
  {
    t: 'Before choosing MongoDB, try PostgreSQL JSONB',
    body: `
<p style="margin:0;font-size:21px">Same two reviews stored in the <b>PostgreSQL</b> you already run (Lesson 6.1), indexed with <b>GIN</b>:</p>
${sql(`CREATE TABLE review_j (id serial PRIMARY KEY, gear_id bigint, doc jsonb);
INSERT INTO review_j (gear_id, doc) VALUES
  (7, '{"author":"An","rating":5,"tags":["audio","vlog"],"replies":[{"author":"Binh","text":"same"}]}'),
  (7, '{"author":"Chi","rating":2,"battery":{"hours":3}}');
CREATE INDEX ON review_j USING gin (doc jsonb_path_ops);
SELECT id, doc->>'author' AS author FROM review_j WHERE doc @> '{"tags":["audio"]}';
SELECT gear_id, avg((doc->>'rating')::int) FROM review_j GROUP BY gear_id;`, { sm: true, hl: [5, 6] })}
${two(
  psql(` id | author
----+--------
  1 | An
(1 row)

 gear_id |        avg
---------+--------------------
       7 | 3.5000000000000000
(1 row)`, { sm: true, title: 'psql · PostgreSQL', hl: [3, 8] }),
  cot(
    box('Flexible queries included', `Variable fields, containment (${c('@>')}) with a <b>GIN index</b>, and SQL aggregation — all inside PostgreSQL.`, 'xanh'),
    box('Zero safety lost', `You keep <b>ACID transactions</b> and a <b>real foreign key</b> on ${c('gear_id')} — without running a second database.`, 'lam'),
  ),
  'r46',
)}`,
  },

  /* 12 — Decision tree: Tables vs JSONB vs MongoDB */
  {
    t: 'Choosing between tables, JSONB, and MongoDB',
    body: `
${svgDecision()}
${box('When MongoDB earns its place', 'For one flexible column inside a relational app, <b>JSONB</b> is simpler. Pick <b>MongoDB</b> when the <i>whole</i> dataset is document-shaped, very write-heavy, must scale out across machines (sharding), or the team already runs it.', 'lam')}`,
  },

  /* 13 — Interview rule of thumb */
  {
    t: 'A rule of thumb you can defend in an interview',
    body: `
${svgFitBoard()}
${box('“Does MongoDB have transactions?”', 'Single-document writes are <b>atomic</b>. Multi-document transactions exist since <b>MongoDB 4.0</b>, but require a replica set and cost more — usual design: put everything that must change together into one document.', 'lam')}`,
  },

  /* 14 — Schemaless myth */
  {
    t: '“Schemaless” means the schema moves to your code',
    giua: true,
    body: `
${svgSchemaPlace()}
${two(
  box('Not “no schema”', 'MongoDB skips column checks, so the contract lives in your <b>application code</b> instead of the database.', ''),
  box('Coming in Lesson 20.2', `Spring Data MongoDB uses Java <b>record</b> classes to define and enforce your document shape cleanly.`, 'xanh'),
)}
<p style="margin:0;font-size:21px">Treat document shape as an explicit contract — otherwise old and new shapes drift silently across releases.</p>`,
  },

  /* 15 — Hacker's view: Jan 2017 incident */
  {
    t: 'Hacker’s view — the open MongoDB (Jan 2017)',
    body: `
${box('Real incident — January 2017', 'Attackers scanned the internet for passwordless MongoDB servers, <b>wiped tens of thousands of databases</b>, and left a ransom note collection behind. Old defaults listened everywhere; Docker brings the same mistake back.', 'do2')}
${term(`$ docker port ch20-open
27017/tcp -> 0.0.0.0:57018
27017/tcp -> [::]:57018
# from another machine on the same Wi-Fi — only your IP is needed:
$ mongosh "mongodb://<host-ip>:57018" --eval 'db.adminCommand({listDatabases:1}).databases.map(d => d.name)'
[ 'admin', 'config', 'local' ]`, { sm: true, title: 'terminal · exposed mongo:7 container', hl: [2, 3, 6] })}
${svgOpenPort()}`,
  },

  /* 16 — Fix both halves: localhost + auth */
  {
    t: 'Fix both halves: bind 127.0.0.1 + enable auth',
    body: `
${vsd(
  `${sql(`docker run -d --name ch20-open \\
  -p 57018:27017 \\
  mongo:7`, { lang: 'bash', sm: true })}
<p style="font-size:19px;margin:8px 0 0">Missing host IP ⇒ binds <b class="do">0.0.0.0</b> on every network your laptop joins, with <b>no password</b>.</p>`,
  `${sql(`docker run -d --name ch20-mongo \\
  -p 127.0.0.1:57017:27017 \\
  -e MONGO_INITDB_ROOT_USERNAME=root \\
  -e MONGO_INITDB_ROOT_PASSWORD="$MONGO_PASS" \\
  mongo:7`, { lang: 'bash', sm: true })}
<p style="font-size:19px;margin:8px 0 0">Listens on <b>localhost only</b>; password comes from an <b>env var</b>, never committed to git.</p>`,
  '✗ Exposed & passwordless',
  '✓ Localhost only + authentication',
)}
${term(`# same image, bound to 127.0.0.1 with MONGO_INITDB_ROOT_USERNAME/PASSWORD:
$ mongosh "mongodb://host.docker.internal:57019" --eval 'db.adminCommand({listDatabases:1})'
MongoServerError: Command listDatabases requires authentication`, { sm: true, title: 'terminal · locked-down mongo:7', hl: [3] })}
${box('Always verify both halves', `Run ${c('docker port')} to confirm <b>127.0.0.1</b> only, and run an unauthenticated ${c('mongosh')} check expecting <b>requires authentication</b>.`, 'xanh')}`,
  },

  /* 17 — Practice (20 min) */
  {
    t: 'Practice (20 minutes): hands-on with mongo:7',
    to: true,
    giua: true,
    body: `
${steps([
  `Start ${c('mongo:7')} bound to ${c('127.0.0.1')}, open ${c('mongosh')} via ${c('docker exec')}, and insert <b>3 documents</b> for your project topic with different optional fields.`,
  `Query <b>one array field</b> and <b>one nested field</b>. Insert a document referencing a non-existent id and observe that MongoDB accepts it.`,
  `Write two lines in your ${c('README')}: which project data belongs in <b>MongoDB</b>, and which must stay in <b>PostgreSQL</b> — and why.`,
])}
${box('Done when', `${c('docker port')} shows <b>127.0.0.1</b> only, and your README names at least one rule (constraint, transaction, or race condition) that MongoDB will not enforce for you.`, 'xanh')}`,
  },

  /* 18 — Check yourself (interview questions) */
  {
    t: 'Check yourself — what interviewers ask',
    giua: true,
    body: `
<ol>
<li><b>“SQL or NoSQL for this feature?”</b> — How do you decide without following hype?</li>
<li><b>“Embed or reference?”</b> — What is the decision rule, and what is the hard limit?</li>
<li><b>“Does MongoDB have transactions?”</b> — How do production teams usually handle multi-field updates?</li>
</ol>
${box('Answers', `1) Start from the data &amp; rules: relationships and invariants ⇒ <b>relational</b>; self-contained, varying-shape records read whole ⇒ <b>document</b>; mention <b>PostgreSQL JSONB</b> as the middle ground.<br>2) Embed what is read together, owned &amp; bounded; reference what is shared or unbounded — <b>16 MB</b> per document is the hard stop.<br>3) Single-document writes are atomic; multi-document transactions exist since <b>4.0</b> (need a replica set, higher cost) — usual answer is designing one document to hold what changes together.`, 'xanh')}`,
  },

  /* 19 — Summary & key terms */
  {
    t: 'Summary & key terms',
    giua: true,
    body: `
<div style="display:flex;flex-wrap:wrap;gap:8px;font-size:19px">
  ${kw('Document', 'BSON object with arrays &amp; nesting')}
  ${kw('Collection', 'group of docs, no fixed columns')}
  ${kw('Embedding', 'children inside parent')}
  ${kw('$lookup', 'read-time join, no FK')}
  ${kw('JSONB', 'Postgres binary JSON + GIN')}
</div>
<ul>
<li>Documents carry children and varying shapes — <b>no foreign keys</b> and no JOIN-time integrity</li>
<li>Embed what is read together and bounded; reference what is shared or grows — <b>16 MB</b> is the hard limit</li>
<li>Keep contested data relational; consider <b>PostgreSQL JSONB</b> before adding a second database</li>
<li>Bind MongoDB to <b>127.0.0.1</b> and enable authentication — open instances are found and wiped</li>
</ul>
${box('Next — Lesson 20.2', 'Map Java <b>record</b> classes onto MongoDB collections with Spring Data MongoDB. Docs: <b>mongodb.com/docs/manual/data-modeling</b> · <b>postgresql.org/docs/16/datatype-json.html</b>', 'lam')}`,
  },
]);
