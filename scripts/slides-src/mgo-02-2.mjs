/**
 * mgo-02-2 — MongoDB · Chapter 2 · Lesson 2.2 "Finding: comparison and logical operators, projection"
 * Source: ngu-canh/bai-web.html (CT Shop: 2,000 orders, 200 customers, 60 products on MongoDB 8.0).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-02-2',
  code: 'MGO 2.2',
  title: 'Finding: comparison & logical operators, projection',
  sub: 'BSON comparisons · logical operators · null vs missing · projection · regex · $expr · cursors',
};

/* SVG #1: Everyday picture — asking the librarian & literal-match trap. */
const librarianSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="m-lib" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="8" width="315" height="248" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="167" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">You ask the librarian</text>
  <rect x="28" y="58" width="279" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="167" y="86" text-anchor="middle" font-size="17" fill="#333">Author: Martin Kleppmann</text>
  <rect x="28" y="114" width="279" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="167" y="142" text-anchor="middle" font-size="17" fill="#333">Published after 2015</text>
  <rect x="28" y="170" width="279" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="167" y="198" text-anchor="middle" font-size="17" fill="#a52a1d" font-weight="700">Not in Reference section</text>
  <text x="167" y="242" text-anchor="middle" font-size="16" fill="#555">3 conditions joined by AND</text>

  <line x1="330" y1="132" x2="366" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lib)"/>

  <rect x="374" y="8" width="346" height="248" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="547" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">MongoDB filter document</text>
  <rect x="392" y="56" width="310" height="156" rx="10" fill="#1e1e1e"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#d4d4d4">
    <text x="408" y="86">{</text>
    <text x="424" y="112"><tspan fill="#9cdcfe">author</tspan>: <tspan fill="#ce9178">'Kleppmann'</tspan>,</text>
    <text x="424" y="138"><tspan fill="#9cdcfe">year</tspan>: { <tspan fill="#9cdcfe">$gt</tspan>: <tspan fill="#b5cea8">2015</tspan> },</text>
    <text x="424" y="164"><tspan fill="#9cdcfe">section</tspan>: { <tspan fill="#9cdcfe">$ne</tspan>: <tspan fill="#ce9178">'ref'</tspan> }</text>
    <text x="408" y="190">}</text>
  </g>
  <text x="547" y="242" text-anchor="middle" font-size="16" fill="#555">Fields side by side = implicit AND</text>

  <line x1="725" y1="132" x2="761" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-lib)"/>

  <rect x="769" y="8" width="331" height="248" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="934" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Books returned</text>
  <rect x="787" y="58" width="295" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="802" y="86" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">section: 'systems'</text>
  <text x="1064" y="86" text-anchor="end" font-size="18" font-weight="800" fill="#1f6b40">✓</text>
  <rect x="787" y="114" width="295" height="44" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="802" y="142" font-family="Menlo,monospace" font-size="16" fill="#a52a1d">section: 'ref'</text>
  <text x="1064" y="142" text-anchor="end" font-size="18" font-weight="800" fill="#c0392b">✗</text>
  <rect x="787" y="170" width="295" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="802" y="198" font-family="Menlo,monospace" font-size="16" fill="#9a4a12">(no section label!)</text>
  <text x="1064" y="198" text-anchor="end" font-size="18" font-weight="800" fill="#b85a2b">✓</text>
  <text x="934" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Literal negation matches missing!</text>
</svg>`;

/* SVG #2: BSON type brackets — numeric vs string. */
const bsonBracketsSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <rect x="10" y="6" width="550" height="146" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="285" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Numeric BSON bracket</text>
  <rect x="28" y="52" width="108" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="82" y="77" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">int32</text>
  <rect x="148" y="52" width="108" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="202" y="77" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">int64</text>
  <rect x="268" y="52" width="114" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="325" y="77" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">double</text>
  <rect x="394" y="52" width="148" height="38" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="468" y="77" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#9a4a12">Decimal128</text>
  <text x="285" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Compare freely by numeric value → 549 matches</text>

  <circle cx="605" cy="74" r="24" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="605" y="83" text-anchor="middle" font-size="28" font-weight="800" fill="#c0392b">≠</text>
  <text x="605" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no match</text>

  <rect x="650" y="6" width="450" height="146" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="875" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">String BSON bracket</text>
  <rect x="765" y="52" width="220" height="38" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="875" y="77" text-anchor="middle" font-family="Menlo,monospace" font-size="18" font-weight="700" fill="#a52a1d">'20000000'</text>
  <text x="875" y="130" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Never ≥ a number → 0 matches, NO error</text>
</svg>`;

/* SVG #3: Half-open UTC date range + Vietnam UTC+7 shift. */
const dateRangeSvg = () => `<svg viewBox="0 0 1110 180" width="1110" height="180" font-family="Arial">
  <line x1="40" y1="84" x2="1070" y2="84" stroke="#bfbfbf" stroke-width="4" stroke-linecap="round"/>
  <line x1="370" y1="84" x2="890" y2="84" stroke="#2f7d4f" stroke-width="10"/>
  <text x="630" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">October 2026 (UTC) — 203 orders</text>
  <text x="630" y="60" text-anchor="middle" font-size="16" fill="#555">includes 23:59:59.999 · never double-counts Nov 1 midnight</text>

  <circle cx="370" cy="84" r="11" fill="#2f7d4f" stroke="#fff" stroke-width="2.5"/>
  <text x="370" y="120" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#1f6b40">2026-10-01T00:00Z</text>
  <text x="370" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">$gte (included)</text>

  <circle cx="890" cy="84" r="11" fill="#fff" stroke="#c0392b" stroke-width="4"/>
  <text x="890" y="120" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#a52a1d">2026-11-01T00:00Z</text>
  <text x="890" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">$lt (excluded)</text>

  <line x1="210" y1="72" x2="210" y2="104" stroke="#336791" stroke-width="3" stroke-dasharray="5 4"/>
  <circle cx="210" cy="84" r="7" fill="#336791"/>
  <rect x="10" y="104" width="238" height="66" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="129" y="130" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Vietnam (UTC+7)</text>
  <text x="129" y="156" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#245077">09-30T17:00Z</text>
</svg>`;

/* SVG #4: 2,001 CT Shop orders — why $ne and $nin include missing-field #9101. */
const negationOrdersSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <text x="20" y="18" font-size="16" font-weight="700" fill="#555">2,001 CT Shop orders (after buggy code inserts #9101 with no status)</text>
  <text x="1090" y="18" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">#9101 has NO status!</text>

  <rect x="20" y="26" width="445" height="46" rx="6" fill="#336791"/>
  <text x="242" y="55" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">PAID (903)</text>

  <rect x="468" y="26" width="374" height="46" rx="6" fill="#2f7d4f"/>
  <text x="655" y="55" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">SHIPPED · PENDING</text>

  <rect x="845" y="26" width="168" height="46" rx="6" fill="#e08a1e"/>
  <text x="929" y="55" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">CANCELLED</text>

  <rect x="1016" y="26" width="74" height="46" rx="6" fill="#c0392b"/>
  <text x="1053" y="55" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">#9101</text>

  <path d="M468,78 L468,88 L1090,88 L1090,78" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="779" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">$ne: 'PAID' → 1,098  (2,001 − 903, includes #9101)</text>

  <path d="M845,116 L845,125 L1090,125 L1090,116" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1090" y="147" text-anchor="end" font-size="17" font-weight="800" fill="#a52a1d">$nin: ['PAID', 'SHIPPED', 'PENDING'] → 277  (includes #9101!)</text>
</svg>`;

/* SVG #5: 200 customers — present vs explicit null vs missing field. */
const nullBucketsSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <path d="M15,42 L15,32 L725,32 L725,42" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <text x="370" y="22" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">{ phone: { $exists: true } } → 52  (present, including null)</text>

  <rect x="15" y="48" width="340" height="94" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="185" y="75" text-anchor="middle" font-family="Menlo,monospace" font-size="17" fill="#1f6b40">phone: '09…'</text>
  <text x="185" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">51 customers</text>
  <text x="185" y="130" text-anchor="middle" font-size="16" fill="#555">$type: 'string'</text>

  <rect x="385" y="48" width="340" height="94" rx="12" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="75" text-anchor="middle" font-family="Menlo,monospace" font-size="17" fill="#9a4a12">phone: null</text>
  <text x="555" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">1 customer</text>
  <text x="555" y="130" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#9a4a12">$type: 'null' → 1</text>

  <rect x="755" y="48" width="340" height="94" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="925" y="75" text-anchor="middle" font-family="Menlo,monospace" font-size="17" fill="#a52a1d">(no phone field)</text>
  <text x="925" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#262626">148 customers</text>
  <text x="925" y="130" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#a52a1d">$exists: false → 148</text>

  <path d="M385,150 L385,162 L1095,162 L1095,150" fill="none" stroke="#b85a2b" stroke-width="3"/>
  <text x="740" y="188" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">{ phone: null } → 149  (matches explicit null OR missing)</text>
</svg>`;

/* SVG #6: Projection shrinks payload from ~2 KB to ~200 B. */
const projPayloadSvg = () => `<svg viewBox="0 0 1110 136" width="1110" height="136" font-family="Arial">
  <defs><marker id="m-prj" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="6" width="330" height="124" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Full order doc (~2 KB)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <text x="28" y="60">_id, customerId, status</text>
    <text x="28" y="86">total, shipTo: { city,… }</text>
    <text x="28" y="112" fill="#a52a1d">items: [ {…}, {…}, … ]</text>
  </g>

  <line x1="344" y1="68" x2="380" y2="68" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-prj)"/>

  <rect x="388" y="6" width="340" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="558" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Projection (2nd arg)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <text x="406" y="60">customerId: 1</text>
    <text x="406" y="86">'shipTo.city': 1</text>
    <text x="406" y="112" fill="#1f6b40" font-weight="700">soMon: { $size: '$items' }</text>
  </g>

  <line x1="732" y1="68" x2="768" y2="68" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-prj)"/>

  <rect x="776" y="6" width="324" height="124" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="938" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Sent over wire (~200 B)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#1f6b40">
    <text x="794" y="60">_id: 7, customerId:'KH0121'</text>
    <text x="794" y="86">shipTo: { city:'Hải Phòng'}</text>
    <text x="794" y="112" font-weight="700">soMon: 4</text>
  </g>
</svg>`;

/* SVG #7: Ordinary operator vs $expr comparison. */
const exprCompareSvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <rect x="10" y="8" width="525" height="152" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="272" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Ordinary query operator</text>
  <rect x="44" y="54" width="456" height="44" rx="8" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="272" y="83" text-anchor="middle" font-family="Menlo,monospace" font-size="17" fill="#333">field  ≥  constant  (total &gt;= 20M)</text>
  <rect x="92" y="110" width="360" height="34" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="272" y="133" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Uses an index range directly</text>

  <rect x="575" y="8" width="525" height="152" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="837" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Aggregation expression ($expr)</text>
  <rect x="609" y="54" width="456" height="44" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="837" y="83" text-anchor="middle" font-family="Menlo,monospace" font-size="17" fill="#333">$size('$items')  ≥  4  (field / expr)</text>
  <rect x="622" y="110" width="430" height="34" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="837" y="133" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">⚠ Usually cannot use an index — filter first</text>
</svg>`;

/* SVG #8: Cursor batching vs toArray() OOM. */
const cursorBatchSvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs>
    <marker id="m-cg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-cb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="14" width="250" height="138" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">MongoDB Server</text>
  <text x="135" y="90" text-anchor="middle" font-size="18" fill="#333">2,000,000 docs</text>
  <text x="135" y="122" text-anchor="middle" font-size="16" fill="#555">holds open cursor</text>

  <line x1="268" y1="46" x2="704" y2="46" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-cg)"/>
  <text x="486" y="34" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Batch 1: 101 docs (or up to 16 MiB)</text>

  <line x1="704" y1="86" x2="272" y2="86" stroke="#336791" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-cb)"/>
  <text x="486" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">getMore  (mongosh: it · driver: for await)</text>

  <line x1="268" y1="126" x2="704" y2="126" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-cg)"/>
  <text x="486" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Batch 2, Batch 3, … on demand</text>

  <rect x="716" y="14" width="384" height="138" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="908" y="48" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Your App / mongosh</text>
  <rect x="734" y="62" width="348" height="34" rx="7" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="908" y="85" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">for await / .limit() → low RAM ✓</text>
  <rect x="734" y="106" width="348" height="34" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="908" y="129" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">find({}).toArray() → loads ALL → OOM!</text>
</svg>`;

/* SVG #9: Dashboard 1,098 vs Finance 1,097 — the 1-order gap from missing status (#9101). */
const ticketGapSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <rect x="10" y="6" width="465" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="242" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Dashboard: 1,098 “unpaid” orders</text>
  <rect x="28" y="46" width="429" height="34" rx="7" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="242" y="69" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#333">{ status: { $ne: 'PAID' } }</text>
  <rect x="28" y="92" width="245" height="38" rx="6" fill="#2f7d4f"/>
  <text x="150" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Valid unpaid (1,097)</text>
  <rect x="279" y="92" width="178" height="38" rx="6" fill="#c0392b"/>
  <text x="368" y="117" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">+ #9101 (missing)</text>

  <circle cx="555" cy="64" r="28" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#9a4a12">Δ = 1</text>
  <text x="555" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">missing</text>
  <text x="555" y="136" text-anchor="middle" font-family="Menlo,monospace" font-size="16" font-weight="700" fill="#a52a1d">status</text>

  <rect x="635" y="6" width="465" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="867" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Finance report: 1,097 orders</text>
  <rect x="653" y="46" width="429" height="34" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="867" y="69" text-anchor="middle" font-family="Menlo,monospace" font-size="16" fill="#1f6b40">$in: ['PENDING','SHIPPED','CANCELLED']</text>
  <rect x="653" y="92" width="285" height="38" rx="6" fill="#2f7d4f"/>
  <text x="795" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Valid unpaid (1,097)</text>
  <rect x="946" y="92" width="136" height="38" rx="6" fill="#fff" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="1014" y="117" text-anchor="middle" font-size="16" font-weight="700" fill="#777">#9101 skipped</text>
</svg>`;

/* Small icons for icards. */
const icoScale = iconSvg('<path d="M12 3v18M4 7h16M6 7l-2 7h6l-2-7M18 7l-2 7h6l-2-7"/>', '#336791');
const icoBranch = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9M12 14v1"/>', '#e08a1e');
const icoGhost = iconSvg('<path d="M12 3a7 7 0 0 0-7 7v11l2.5-2 2.2 2 2.3-2 2.3 2 2.2-2 2.5 2V10a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10" r="1"/><circle cx="14.5" cy="10" r="1"/>', '#c0392b');
const icoFilter = iconSvg('<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z"/>', '#2f7d4f');
const icoSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#336791');
const icoShield = iconSvg('<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#e08a1e');
const icoAlert = iconSvg('<path d="M12 3L2 20h20L12 3z"/><path d="M12 9v5M12 17h.01"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 2 — CRUD and advanced queries', bai: '2.2' }, [
  {
    cover: true,
    t: 'Finding: comparison &<br>logical operators, projection',
    sub: 'Query documents, BSON rules, null vs missing,<br>projection, regex, $expr & cursors on CT Shop.',
  },

  {
    t: 'What you will get from this lesson',
    giua: true,
    body: icards([
      [icoScale, 'Comparisons & ranges', 'How BSON type brackets compare numbers vs strings, and half-open UTC date ranges.'],
      [icoBranch, 'Logical operators', `Implicit AND, ${c('$or')}, ${c('$nor')}, explicit ${c('$and')}, and the duplicate-key trap.`],
      [icoGhost, 'Null vs missing', `Why ${c('$ne')}, ${c('$nin')}, and ${c('{ f: null }')} match absent fields — plus ${c('$exists')} &amp; ${c('$type')}.`],
      [icoFilter, 'Projection', `Include or exclude (plus ${c('_id: 0')}), dot notation, and computed fields (MongoDB 4.4+).`],
      [icoSearch, 'Regex, $expr & cursors', `Vietnamese diacritics, comparing two fields, and batch streaming vs ${c('toArray()')}.`],
      [icoShield, 'Security & real tickets', 'Preventing NoSQL injection and fixing a real 1,098 vs 1,097 report mismatch.'],
    ], 3, { fs: 18 }) +
    box('Real server, real numbers', 'Every query in this lesson ran on MongoDB 8.0 against <b>CT Shop</b>: <b>2,000 orders</b>, <b>200 customers</b>, and <b>60 products</b>.', 'lam'),
  },

  {
    t: 'Everyday picture: asking the librarian',
    body: `${librarianSvg()}
<p style="font-size:23px;margin:0">A MongoDB query is a <b>document describing the documents you want</b>. Fields listed together are joined by AND — simple until negation hits a missing field.</p>
${two(
  box('Why it feels natural', `Every condition is plain data: equality, comparisons like ${c('$gt')}, and negations like ${c('$ne')} live in one object.`, 'xanh'),
  box('The literal-librarian trap', 'Ask for “section is not reference” and MongoDB also returns books with <b>no section label at all</b>.', 'do2')
)}`,
  },

  {
    t: 'Equality, projection and counting',
    giua: true,
    body: two(
      cot(runMongo(`db.orders.findOne(
  { status: 'PAID' },
  { items: 0 }
)`, `{
  _id: 2,
  customerId: 'KH0073',
  status: 'PAID',
  total: Decimal128('67860000'),
  shipTo: { city: 'Đà Nẵng' },
  createdAt: ISODate('2026-08-24T10:00:00.000Z')
}`)),
      cot(
        runMongo(`db.orders.countDocuments({ status: 'PAID' })
db.orders.countDocuments({
  status: { $in: ['PAID', 'SHIPPED'] }
})`, `903
1425`),
        box('Prefer $in over $or on one field', `<b>1,425</b> orders are PAID or SHIPPED. ${c('$in')} is shorter than ${c('$or')} and becomes one index range (Ch 4).`, 'xanh')
      )
    ) +
    box('Second argument = projection', `${c('{ items: 0 }')} means “everything except ${c('items')}”. On a list page you rarely need embedded line items — leaving them out cuts network traffic immediately.`, 'lam'),
  },

  {
    t: 'BSON comparisons: numbers yes, strings no',
    body: `${bsonBracketsSvg()}
${runMongo(`db.orders.countDocuments({ total: { $gte: Decimal128('20000000') } })
db.orders.countDocuments({ total: { $gte: 20000000 } })
db.orders.countDocuments({ total: { $gte: '20000000' } })`, `549
549
0`, { hlOut: [3] })}
${box('Classic API bug: URL query parameters are strings', `${c('?min=20000000')} arrives as string ${c("'20000000'")}. Passing it straight into a filter returns <b>0 orders with no error</b> — always convert and validate inputs at the API boundary.`, 'do2')}`,
  },

  {
    t: 'Date ranges: half-open intervals & UTC',
    body: `${dateRangeSvg()}
${runMongo(`db.orders.countDocuments({ createdAt: {
  $gte: ISODate('2026-10-01T00:00:00Z'),
  $lt:  ISODate('2026-11-01T00:00:00Z') } })`, `203`)}
${two(
  box('Why half-open [start, end)?', `${c('$gte')} the first instant, ${c('$lt')} the first instant <i>after</i> — never double-counts midnight and never misses ${c('23:59:59.999')}.`, 'xanh'),
  box('Remember UTC (Lesson 1.2)', `${c('ISODate')} instants are UTC. “October in Vietnam” (UTC+7) starts at ${c('2026-09-30T17:00:00Z')}.`, 'lam')
)}`,
  },

  {
    t: 'Trap: the object that looks like a range',
    giua: true,
    body: vsd(
      `${mongosh(`const loc = {
  total: { $gte: Decimal128('20000000') },
  total: { $lt:  Decimal128('25000000') }
};
// JS silently drops the first total!`, { sm: true, hl: [2, 3] })}`,
      `${mongosh(`db.orders.countDocuments({
  total: {
    $gte: Decimal128('20000000'),
    $lt:  Decimal128('25000000')
  }
})  // → 74 orders`, { sm: true, hl: [3, 4] })}`,
      '✗ Duplicate key → 1,525 orders (wrong!)',
      '✓ One sub-document → 74 orders'
    ) +
    two(
      term(`ctshop> printjson(loc); db.orders.countDocuments(loc)
{
  total: { '$lt': Decimal128('25000000') }
}
1525`, { sm: true, hl: [3, 5] }),
      box('Also happens in step-by-step code', `${c('filter.total = { $gte: min }')} followed later by ${c('filter.total = { $lt: max }')} overwrites silently too. ESLint ${c('no-dupe-keys')} catches literals; <b>only tests</b> catch dynamic overwrites.`, 'do2')
    ),
  },

  {
    t: 'Logical operators: AND, $or, $nor, $and',
    body: bang(['Operator', 'Meaning', 'Example / rule'], [
      ['Implicit AND', 'Every listed field matches', c("{ status: 'PAID', 'shipTo.city': 'Huế' }")],
      [c('$or'), 'At least one clause matches', c("{ $or: [{ status: 'PENDING' }, { 'shipTo.city': 'Huế' }] }")],
      [c('$nor'), 'Matches none of the clauses', c("{ $nor: [{ status: 'PAID' }, { status: 'SHIPPED' }] }")],
      [c('$and'), 'Explicit AND (repeating a key)', c('{ $and: [{ $or: [...] }, { $or: [...] }] }')],
      [c('$not'), 'Negates an operator expression', `${c('{ price: { $not: { $gt: 100 } } }')} (matches missing too)`],
    ], { crit: true, co: 18 }) +
    two(
      cot(runMongo(`db.orders.countDocuments({
  $or: [{ status: 'PENDING' }, { 'shipTo.city': 'Huế' }] })
db.orders.countDocuments({
  $nor: [{ status: 'PAID' }, { status: 'SHIPPED' }] })`, `531
575`)),
      box('When is $and needed?', `Only when the <b>same operator key</b> repeats (e.g. two ${c('$or')} groups), because a JS object cannot hold ${c('$or')} twice.<br><br>Notice: <b>575</b> = 2,000 − 1,425.`, 'lam'),
      'r64'
    ),
  },

  {
    t: 'Negation trap: $ne and $nin match missing fields',
    body: `${negationOrdersSvg()}
${runMongo(`db.orders.countDocuments({ status: { $ne: 'PAID' } })
db.orders.countDocuments({ status: { $nin: ['PAID', 'SHIPPED', 'PENDING'] } })
db.orders.find({ status: { $nin: ['PAID', 'SHIPPED', 'PENDING'] } },
  { status: 1 }).sort({ _id: -1 }).limit(2).toArray()`, `1098
277
[ { _id: 9101 }, { _id: 1998, status: 'CANCELLED' } ]`, { hlOut: [3] })}
${box('State what you want positively', `A refund job using ${c("$nin: ['PAID', 'SHIPPED', 'PENDING']")} processes broken order <b>9101</b>. Filter positively (${c("{ status: 'CANCELLED' }")}) or add ${c('$exists: true')}.`, 'xanh')}`,
  },

  {
    t: 'null, missing, $exists and $type',
    body: `${nullBucketsSvg()}
${runMongo(`db.customers.countDocuments({ phone: null })               // null OR missing
db.customers.countDocuments({ phone: { $exists: false } }) // missing only
db.customers.countDocuments({ phone: { $type: 'null' } })  // explicit null only`, `149
148
1`, { hlOut: [1, 2, 3] })}
<p style="font-size:21px;margin:0">Before setting one customer’s phone to an explicit ${c('null')}, ${c('{ phone: { $exists: true } }')} was <b>52</b> and ${c('{ phone: null }')} was <b>148</b> (200 customers total).</p>`,
  },

  {
    t: 'Choosing the right null check & auditing with $type',
    body: bang(['Query', 'Matches', 'When to use'], [
      [c('{ f: null }'), '<b>null OR missing</b>', 'The broad check — usually <i>not</i> what a report wants'],
      [c('{ f: { $exists: false } }'), '<b>missing only</b>', '“Never filled in” (absent from document)'],
      [c('{ f: { $exists: true } }'), '<b>present (incl. null)</b>', `Combine with ${c('$type')} if explicit nulls can exist`],
      [c("{ f: { $type: 'null' } }"), '<b>explicitly null only</b>', '“Filled in as null” — spots a different code path'],
    ], { crit: true, co: 18 }) +
    runMongo(`db.products.find({ price: { $type: 'decimal' } }).count()
  + ' / ' + db.products.countDocuments()`, `60 / 60`) +
    box('Convention + audit', `Many teams adopt one rule — <b>“absent means unknown, never store null”</b> — and enforce it with a validator (Lesson 1.3). Use ${c('$type')} to audit field types after imports.`, 'xanh'),
  },

  {
    t: 'Projection: include or exclude, never mix',
    giua: true,
    body: runMongo(`db.customers.find({ city: 'Huế' }, { name: 1, email: 1, _id: 0 }).limit(3).toArray()`, `[
  { name: 'Hoàng Quốc An', email: 'kh1@example.com' },
  { name: 'Trần Ngọc Bình', email: 'kh3@example.com' },
  { name: 'Bùi Thu Linh', email: 'kh4@example.com' }
]`) +
    runMongo(`db.customers.find({}, { name: 1, email: 0 }).limit(1).toArray()`, `MongoServerError: Cannot do exclusion on field email in inclusion projection`, { hlOut: [1] }) +
    two(
      box('One mode per query', `A projection is either an <b>inclusion</b> list (${c('1')}s) or an <b>exclusion</b> list (${c('0')}s) — mixing throws an error.`, 'do2'),
      box('The sole exception: _id', `${c('_id')} is always returned unless you pass ${c('_id: 0')} — the only ${c('0')} allowed inside an inclusion projection.`, 'xanh')
    ),
  },

  {
    t: 'Nested & computed projections (MongoDB 4.4+)',
    body: `${projPayloadSvg()}
${runMongo(`db.orders.find({ _id: 7 }, { customerId: 1, 'shipTo.city': 1, soMon: { $size: '$items' } }).toArray()`, `[
  {
    _id: 7,
    customerId: 'KH0121',
    shipTo: { city: 'Hải Phòng' },
    soMon: 4
  }
]`, { hlOut: [5, 6] })}
<p style="font-size:20px;margin:0">Dot notation (${c("'shipTo.city'")}) returns nested objects. Sending <b>200 B instead of 2 KB</b> per row on a list API is the cheapest speedup you will ever make.</p>`,
  },

  {
    t: 'Regular expressions & Vietnamese diacritics',
    body: runMongo(`db.customers.find({ name: /^nguyễn/i }, { name: 1 }).limit(2).toArray()
db.customers.countDocuments({ name: /nguyen/i })`, `[
  { _id: 'KH0006', name: 'Nguyễn Gia Linh' },
  { _id: 'KH0047', name: 'Nguyễn Gia Chi' }
]
0`, { hlOut: [5] }) +
    icards([
      [icoSearch, 'Diacritics are NOT ignored', `Flag ${c('i')} ignores case only — ${c('/nguyen/i')} misses “Nguyễn”. Store an accent-stripped ${c('nameSearch')} field on write, or use Atlas Search / Elasticsearch.`],
      [icoBolt, 'Index rule (Ch 4)', `Only anchored, case-sensitive ${c('/^…/')} uses an index range. Case-insensitive ${c('/…/i')} triggers a full collection scan.`],
      [icoAlert, 'Never trust raw user input', `Escape strings before ${c('new RegExp()')} — otherwise users can send ${c('.*')} or a catastrophic ReDoS pattern (Ch 9).`],
    ], 3, { fs: 18 }),
  },

  {
    t: 'Comparing two fields with $expr',
    giua: true,
    body: `${exprCompareSvg()}
${runMongo(`db.orders.countDocuments({ $expr: { $gte: [{ $size: '$items' }, 4] } })`, `484`)}
${box('Power vs index cost', `Use ${c('$expr')} to wrap aggregation expressions when comparing two fields of the same document or a computed value (array length ≥ 4). Because it usually skips indexes, keep it for small or pre-filtered sets — Lesson 2.3 shows a cheaper form.`, '')}`,
  },

  {
    t: 'Cursors: find() returns batches, not an array',
    body: `${cursorBatchSvg()}
${runMongo(`db.orders.find({ status: 'PAID' }).sort({ _id: 1 }).limit(3)
  .map((o) => o._id).toArray()`, `[ 2, 3, 6 ]`)}
${two(
  box('Why toArray() crashes in prod', `${c('find({}).toArray()')} works fine on 2,000 test orders and runs out of memory on 2 million.`, 'do2'),
  box('Safe iteration & pagination', `Stream with ${c('for await (const d of cursor)')}, or always pair list endpoints with ${c('limit()')} and pagination (Lesson 2.6).`, 'xanh')
)}`,
  },

  {
    t: 'Security trap: NoSQL injection from client filters',
    giua: true,
    body: flow([
      { t: 'Attacker', s: '?c[$ne]=null', mau: '#c0392b' },
      { t: 'Express parser', s: 'req.query.c → object', mau: '#e08a1e' },
      { t: 'MongoDB query', s: '{ customerId: {$ne:…} }', mau: '#b85a2b' },
      { t: 'Data leak!', s: 'returns ALL orders', mau: '#c0392b' },
    ], { h: 128, fs: 21 }) +
    vsd(
      `${mongosh(`// Passing client objects through
db.orders.find(req.body.filter)

// Express parses ?c[$ne]=null to object
db.orders.find({
  customerId: req.query.c
})`, { sm: true, hl: [2, 6] })}<p style="font-size:18px;margin:6px 0 0">“Orders of customer X” becomes <b>every order</b>.</p>`,
      `${mongosh(`// Validate & build filter yourself
const id = String(req.query.c ?? '');
if (!/^KH\\d{4}$/.test(id)) {
  throw new Error('Invalid customerId');
}
db.orders.find({ customerId: id })`, { sm: true, hl: [2, 6] })}<p style="font-size:18px;margin:6px 0 0">Typed primitives only — deep dive in <b>Lesson 9.3</b>.</p>`,
      '✗ Trusting client filter shape',
      '✓ Validated, typed values only'
    ),
  },

  {
    t: 'At work: “Dashboard & finance report disagree”',
    body: `${ticketGapSvg()}
${steps([
  `<b>Diagnose</b> — explain the 1-order gap: ${c("$ne: 'PAID'")} includes documents without ${c('status')}.`,
  `<b>Repair data</b> — locate broken rows with ${c('{ status: { $exists: false } }')} and backfill/fix them.`,
  `<b>Fix code</b> — switch the dashboard to positive conditions (${c("$in: ['PENDING', 'SHIPPED', 'CANCELLED']")}).`,
  `<b>Prevent recurrence</b> — add a JSON Schema validator requiring ${c('status')} (Lesson 1.3).`,
])}
${box('Write all 4 parts in the ticket', 'Documenting <b>root cause → data fix → code fix → prevention</b> (not just a quick query patch) is what gets a junior developer trusted with bigger production work.', 'lam')}`,
  },

  {
    t: 'Practice: CT Shop queries (30 minutes)',
    body: `<ol style="font-size:19px;gap:4px">
<li>Count <b>CANCELLED</b> orders created in <b>September 2026 (Vietnam time)</b>.</li>
<li>List ${c('_id')}, ${c('name')}, ${c('price')} of books or courses under 300,000 VND — write with ${c('$in')}, then check count with ${c('$or')}.</li>
<li>Count customers in <b>Hà Nội</b> or <b>Đà Nẵng</b> who have a phone number.</li>
<li>Write a filter broken by a <b>duplicate key</b>, plus a test that catches it.</li>
</ol>` +
    bang(['#', 'Suggested answer'], [
      ['1', c("db.orders.countDocuments({ status: 'CANCELLED', createdAt: { $gte: ISODate('2026-08-31T17:00:00Z'), $lt: ISODate('2026-09-30T17:00:00Z') } })")],
      ['2', `${c("db.products.find({ category: { $in: ['book','course'] }, price: { $lt: Decimal128('300000') } }, { name: 1, price: 1 })")} (same count with ${c('$or')})`],
      ['3', `${c("db.customers.countDocuments({ city: { $in: ['Hà Nội','Đà Nẵng'] }, phone: { $exists: true } })")} (+ ${c("$type: 'string'")} if nulls exist)`],
      ['4', `Compare ${c('countDocuments')} against the sum of disjoint ranges, or assert ${c('Object.keys(filter.total).length === 2')} in unit tests.`],
    ], { crit: true, co: 16 }) +
    box('Done when', 'You can explain why <b>1,098 ≠ 1,097</b> in the dashboard ticket without looking back.', 'xanh'),
  },

  {
    t: 'What an interviewer will ask',
    giua: true,
    body: bang(['Interview question', 'Crisp, senior-sounding answer'], [
      ['How do you write a range query?', `Both operators in <b>one sub-document</b>: ${c('{ total: { $gte: a, $lt: b } }')}; use half-open intervals ${c('[start, end)')} for dates.`],
      [`What does <span style="white-space:nowrap">${c('{ phone: null }')}</span> match?`, `Documents where ${c('phone')} is <b>null OR missing</b>. Separate them with ${c('$exists: false')} or ${c("$type: 'null'")}.`],
      ['Difference between $nin and $not?', `${c('$nin')} = not equal to any listed value; ${c('$not')} negates another operator (e.g. ${c('{ price: { $not: { $gt: 100 } } }')}). Both match missing fields and use indexes poorly.`],
      ['How do you compare two fields?', `Wrap an aggregation expression in ${c('$expr')} — remember it usually cannot use an index.`],
      ['What does find() return?', `A <b>cursor</b> streaming batches (101 docs / 16 MiB first); ${c('toArray()')} materialises everything into RAM.`],
    ], { crit: true, co: 19 }) +
    box('What interviewers are really listening for', `Not syntax memorisation — they check whether you spot <b>production traps</b>: silent type mismatches, missing fields under negation, index cost of ${c('$expr')}/${c('$nin')}, and cursor OOM.`, 'lam'),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c("{ total: { $gte: '20000000' } }")} return <b>0</b> instead of throwing an error?</li>
<li>Why did ${c('{ total: { $gte: 20M }, total: { $lt: 25M } }')} return <b>1,525</b> orders instead of <b>74</b>?</li>
<li>Which projection is legal: ${c('{ name: 1, email: 0 }')} or ${c('{ name: 1, _id: 0 }')}?</li>
</ol>
${box('Answers', `1) Comparison operators only match within the same BSON type bracket; strings never match numeric comparisons. 2) JavaScript silently drops duplicate object keys, keeping only ${c('$lt: 25M')}; put both operators in one sub-document. 3) Only ${c('{ name: 1, _id: 0 }')} — you cannot mix inclusion and exclusion except for ${c('_id: 0')}.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Numeric types compare by value; <b>strings never match</b> numeric ranges (0 results, no error)</li>
<li>One field, two bounds ⇒ <b>one sub-document</b>; duplicate keys silently drop a condition</li>
<li>${c('$ne')}, ${c('$nin')}, and ${c('{ f: null }')} include <b>missing fields</b> — prefer positive filters &amp; ${c('$exists')}/${c('$type')}</li>
<li><b>Project</b> only what you need; ${c('$regex')} does not ignore Vietnamese diacritics</li>
<li>${c('find()')} returns a <b>cursor</b>: always ${c('limit()')} list APIs and validate filter inputs</li>
</ul>
${box('Next lesson', '<b>2.3 — Querying arrays &amp; embedded documents</b> (including a cheaper, index-friendly way to check “at least 4 items”).', 'lam')}`,
  },
]);
