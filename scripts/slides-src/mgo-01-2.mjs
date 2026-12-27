/**
 * mgo-01-2 — MongoDB · Chapter 1 · Lesson 1.2 "BSON types: Date, Decimal128, int vs double and the money trap".
 * Source: ngu-canh/bai-web.html (all mongosh commands & outputs are real outputs from the source lesson).
 */
import { lamDeck, js, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-01-2',
  code: 'MGO 1.2',
  title: 'BSON types: Date, Decimal128, int vs double & the money trap',
  sub: 'Client-chosen types · Decimal128 vs double · UTC dates · Extended JSON',
};

/* SVG 1: Everyday picture — shop till (Decimal128) vs pocket calculator (double). */
const tillVsCalc = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <rect x="8" y="6" width="528" height="256" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="272" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Shop till  =  Decimal128</text>
  <!-- Cash register vector -->
  <rect x="34" y="68" width="132" height="44" rx="8" fill="#1f6b40"/>
  <rect x="46" y="77" width="108" height="26" rx="4" fill="#d8f3dc"/>
  <text x="100" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">19.90</text>
  <rect x="26" y="112" width="148" height="62" rx="8" fill="#2f7d4f"/>
  <rect x="40" y="124" width="24" height="14" rx="3" fill="#fff"/><rect x="72" y="124" width="24" height="14" rx="3" fill="#fff"/><rect x="104" y="124" width="24" height="14" rx="3" fill="#fff"/><rect x="136" y="124" width="24" height="14" rx="3" fill="#ffe082"/>
  <rect x="40" y="146" width="24" height="14" rx="3" fill="#fff"/><rect x="72" y="146" width="24" height="14" rx="3" fill="#fff"/><rect x="104" y="146" width="24" height="14" rx="3" fill="#fff"/><rect x="136" y="146" width="24" height="14" rx="3" fill="#ffe082"/>
  <rect x="22" y="178" width="156" height="48" rx="6" fill="#d8f3dc" stroke="#1f6b40" stroke-width="2.5"/>
  <circle cx="64" cy="202" r="14" fill="#e08a1e" stroke="#b85a2b" stroke-width="2"/>
  <rect x="92" y="191" width="72" height="22" rx="3" fill="#74c69d" stroke="#1f6b40" stroke-width="2"/>
  <!-- Text column -->
  <text x="200" y="88" font-size="20" font-weight="700" fill="#262626">Base-10 decimal digits</text>
  <text x="200" y="124" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">0.1 + 0.2 = 0.3</text>
  <text x="200" y="160" font-size="18" fill="#404040">Coins &amp; notes, exact to the</text>
  <text x="200" y="184" font-size="18" fill="#404040">last đồng (34 exact digits)</text>
  <text x="200" y="226" font-size="18" font-weight="700" fill="#1f6b40">Use for: prices, VAT, totals</text>

  <rect x="574" y="6" width="528" height="256" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="838" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Pocket calculator  =  double</text>
  <!-- Calculator vector -->
  <rect x="602" y="68" width="118" height="162" rx="12" fill="#404040"/>
  <rect x="614" y="80" width="94" height="36" rx="5" fill="#d8e6f3"/>
  <text x="661" y="104" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">0.300004</text>
  <rect x="614" y="128" width="26" height="20" rx="4" fill="#888"/><rect x="648" y="128" width="26" height="20" rx="4" fill="#888"/><rect x="682" y="128" width="26" height="20" rx="4" fill="#e08a1e"/>
  <rect x="614" y="156" width="26" height="20" rx="4" fill="#888"/><rect x="648" y="156" width="26" height="20" rx="4" fill="#888"/><rect x="682" y="156" width="26" height="20" rx="4" fill="#e08a1e"/>
  <rect x="614" y="184" width="26" height="20" rx="4" fill="#888"/><rect x="648" y="184" width="26" height="20" rx="4" fill="#888"/><rect x="682" y="184" width="26" height="20" rx="4" fill="#c0392b"/>
  <!-- Text column -->
  <text x="742" y="88" font-size="20" font-weight="700" fill="#262626">64-bit binary float (IEEE 754)</text>
  <text x="742" y="124" font-size="18" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">0.30000000000000004</text>
  <text x="742" y="160" font-size="18" fill="#404040">Fast approximations — great</text>
  <text x="742" y="184" font-size="18" fill="#404040">for rockets, bad for books</text>
  <text x="742" y="226" font-size="18" font-weight="700" fill="#b85a2b">Use for: ratings, GPS, sensors</text>
</svg>`;

/* SVG 2: Type bracketing — $gt: 3 only scans Numbers, skips Strings. */
const typeBracket = () => `<svg viewBox="0 0 1110 196" width="1110" height="196" font-family="Arial">
  <defs>
    <marker id="tbG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="tbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="335" y="4" width="440" height="42" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="31" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">find({ price: { $gt: 3 } })</text>

  <line x1="450" y1="46" x2="290" y2="76" stroke="#2f7d4f" stroke-width="3" marker-end="url(#tbG)"/>
  <line x1="660" y1="46" x2="820" y2="76" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#tbR)"/>
  <text x="790" y="53" text-anchor="start" font-size="16" font-weight="800" fill="#c0392b">never compared</text>

  <rect x="16" y="80" width="538" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="285" y="109" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Numbers bracket — SCANNED ✓</text>
  <rect x="32" y="124" width="114" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="89" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">int 5</text>
  <rect x="160" y="124" width="114" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="217" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">long 5</text>
  <rect x="288" y="124" width="120" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="348" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">double 5</text>
  <rect x="422" y="124" width="118" height="46" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="481" y="153" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">decimal 5</text>

  <rect x="586" y="80" width="508" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="840" y="109" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Strings bracket — SKIPPED ✗</text>
  <rect x="626" y="122" width="110" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="681" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">'5'</text>
  <rect x="760" y="122" width="150" height="36" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="835" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">'150000'</text>
  <text x="995" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">→ invisible!</text>
  <text x="840" y="180" text-anchor="middle" font-size="16" fill="#555">A form sends "price": "150000" → vanishes from every price filter</text>
</svg>`;

/* SVG 3: Binary float vs Base-10 Decimal128. */
const binVsDec = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <rect x="10" y="5" width="516" height="188" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="268" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">double — IEEE 754 binary (base 2)</text>
  <text x="268" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="#262626" font-family="Menlo,monospace">0.1 = 0.000110011…</text>
  <text x="268" y="111" text-anchor="middle" font-size="18" fill="#555">repeats forever in binary (like 1/3 in decimal)</text>
  <text x="268" y="147" text-anchor="middle" font-size="19" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">0.10000000000000000555…</text>
  <text x="268" y="178" text-anchor="middle" font-size="17" fill="#666">53-bit mantissa → tiny error accumulates on sums</text>

  <text x="555" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#888">vs</text>

  <rect x="584" y="5" width="516" height="188" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="842" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Decimal128 — base 10 (128-bit)</text>
  <text x="842" y="79" text-anchor="middle" font-size="24" font-weight="800" fill="#262626" font-family="Menlo,monospace">0.1 = 1 × 10⁻¹</text>
  <text x="842" y="111" text-anchor="middle" font-size="18" fill="#555">stores base-10 digits directly (34 significant digits)</text>
  <text x="842" y="147" text-anchor="middle" font-size="21" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">0.1 + 0.2 = 0.3</text>
  <text x="842" y="178" text-anchor="middle" font-size="17" fill="#666">exact equality and sums match accounting reports</text>
</svg>`;

/* SVG 4: Vancouver Stock Exchange index drift (1982–1983). */
const vancouverChart = () => `<svg viewBox="0 0 1110 252" width="1110" height="252" font-family="Arial">
  <line x1="100" y1="204" x2="1060" y2="204" stroke="#404040" stroke-width="2.5"/>
  <line x1="100" y1="24" x2="100" y2="204" stroke="#404040" stroke-width="2.5"/>
  <!-- Grid & Y labels -->
  <line x1="100" y1="42" x2="1060" y2="42" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="100" y1="68" x2="1060" y2="68" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="100" y1="126" x2="1060" y2="126" stroke="#e5e5e5" stroke-width="1.5"/>
  <line x1="100" y1="184" x2="1060" y2="184" stroke="#e5e5e5" stroke-width="1.5"/>
  <text x="88" y="48" text-anchor="end" font-size="16" fill="#555">1100</text>
  <text x="88" y="74" text-anchor="end" font-size="16" fill="#555">1000</text>
  <text x="88" y="132" text-anchor="end" font-size="16" fill="#555">750</text>
  <text x="88" y="190" text-anchor="end" font-size="16" fill="#555">500</text>
  <!-- X labels -->
  <text x="140" y="232" text-anchor="middle" font-size="17" fill="#555">Jan 1982</text>
  <text x="415" y="232" text-anchor="middle" font-size="17" fill="#555">Oct 1982</text>
  <text x="690" y="232" text-anchor="middle" font-size="17" fill="#555">Jul 1983</text>
  <text x="895" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Nov 1983</text>
  <text x="1025" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">28 Nov</text>
  <!-- True market dashed line -->
  <path d="M140,68 L1015,43" fill="none" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="8 6"/>
  <text x="530" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">true index (market did not crash)</text>
  <!-- Truncated drifting index -->
  <path d="M140,68 L415,112 L690,152 L895,179" fill="none" stroke="#c0392b" stroke-width="4.5"/>
  <text x="455" y="156" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">truncated to 3 decimals ~3,000×/day</text>
  <text x="455" y="180" text-anchor="middle" font-size="17" fill="#a52a1d">lost &lt; 0.001 each trade → −25 pts/month</text>
  <!-- Weekend fix vertical jump -->
  <path d="M895,179 L1015,43" fill="none" stroke="#2f7d4f" stroke-width="4.5"/>
  <!-- Key points -->
  <circle cx="140" cy="68" r="7" fill="#336791"/>
  <text x="154" y="61" font-size="17" font-weight="800" fill="#336791">1000.000</text>
  <circle cx="895" cy="179" r="8" fill="#c0392b"/>
  <text x="878" y="196" text-anchor="end" font-size="19" font-weight="800" fill="#c0392b">524.811</text>
  <circle cx="1015" cy="43" r="8" fill="#2f7d4f"/>
  <text x="996" y="34" text-anchor="end" font-size="19" font-weight="800" fill="#1f6b40">1098.892 (after fix)</text>
</svg>`;

/* SVG 5: Integer precision ceiling — Int32 vs JS Number (2^53) vs BSON Long (64-bit). */
const intPrecision = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <g font-size="19" font-weight="700">
    <text x="0" y="36" fill="#245077">Int32</text>
    <rect x="145" y="10" width="230" height="38" rx="7" fill="#336791"/>
    <text x="260" y="36" text-anchor="middle" font-size="17" fill="#fff">32 bits</text>
    <text x="392" y="36" font-size="18" fill="#404040" font-weight="400">±2,147,483,647 (counts, quantities)</text>

    <text x="0" y="92" fill="#b85a2b">JS Number</text>
    <rect x="145" y="66" width="420" height="38" rx="7" fill="#e08a1e"/>
    <text x="355" y="92" text-anchor="middle" font-size="17" fill="#fff">53 exact bits (IEEE 754 double)</text>
    <text x="582" y="92" font-size="18" fill="#c0392b" font-weight="700">±9.0 × 10¹⁵ ← silent rounding above 2⁵³</text>

    <text x="0" y="148" fill="#1f6b40">BSON Long</text>
    <rect x="145" y="122" width="540" height="38" rx="7" fill="#2f7d4f"/>
    <text x="415" y="148" text-anchor="middle" font-size="17" fill="#fff">64 exact bits (Int64)</text>
    <text x="702" y="148" font-size="18" fill="#1f6b40" font-weight="700">±9.2 × 10¹⁸ (Snowflake &amp; bank IDs)</text>
  </g>
  <line x1="565" y1="60" x2="565" y2="174" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="565" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">2⁵³ = 9,007,199,254,740,992 — 9007199254740993 silently becomes …992 in JS</text>
</svg>`;

/* SVG 6: UTC vs Vietnam (+07:00) timeline for CT Shop order _id: 1. */
const utcTimeline = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <!-- Top bar: UTC -->
  <text x="6" y="80" font-size="19" font-weight="800" fill="#245077">UTC (+00:00)</text>
  <rect x="155" y="52" width="515" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="335" y="79" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">13 Oct (UTC)</text>
  <rect x="670" y="52" width="425" height="42" rx="8" fill="#dbe7f3" stroke="#336791" stroke-width="2"/>
  <text x="882" y="79" text-anchor="middle" font-size="19" font-weight="700" fill="#245077">14 Oct (UTC)</text>
  <text x="670" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">00:00Z</text>

  <!-- Bottom bar: VN -->
  <text x="6" y="156" font-size="19" font-weight="800" fill="#1f6b40">VN (+07:00)</text>
  <rect x="155" y="128" width="255" height="42" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="282" y="155" text-anchor="middle" font-size="19" font-weight="700" fill="#b85a2b">13 Oct (VN)</text>
  <rect x="410" y="128" width="685" height="42" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="882" y="155" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">14 Oct (VN)</text>
  <text x="410" y="196" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">00:00 +07:00 (17:00Z)</text>

  <!-- Order _id: 1 vertical instant marker (split cleanly around pill label) -->
  <line x1="540" y1="30" x2="540" y2="96" stroke="#c0392b" stroke-width="3.5"/>
  <line x1="540" y1="126" x2="540" y2="176" stroke="#c0392b" stroke-width="3.5"/>
  <rect x="462" y="2" width="156" height="28" rx="8" fill="#c0392b"/>
  <text x="540" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Order _id: 1</text>
  <circle cx="540" cy="73" r="7" fill="#c0392b"/>
  <rect x="372" y="98" width="336" height="26" rx="6" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.5"/>
  <text x="540" y="117" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">13/10 20:54 UTC = 14/10 03:54 VN</text>
  <circle cx="540" cy="149" r="7" fill="#c0392b"/>
  <text x="820" y="196" text-anchor="middle" font-size="16" fill="#555">One 64-bit ms instant (UTC) — two different calendar days</text>
</svg>`;

/* SVG 7: 24-hour boundary shift — 6 orders (UTC) vs 9 orders (Vietnam +07:00). */
const dayWindowShift = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <rect x="195" y="8" width="150" height="108" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="270" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">00:00–07:00 VN</text>
  <text x="270" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">(still 13/10 UTC)</text>

  <text x="6" y="38" font-size="18" font-weight="800" fill="#245077">UTC day</text>
  <rect x="345" y="14" width="530" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="610" y="38" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">2026-10-14T00:00Z → 10-15T00:00Z</text>
  <rect x="895" y="14" width="205" height="36" rx="8" fill="#336791"/>
  <text x="997" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">6 orders</text>

  <text x="6" y="96" font-size="18" font-weight="800" fill="#1f6b40">VN day</text>
  <rect x="195" y="72" width="530" height="36" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="460" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">2026-10-14T00:00+07 → 10-15T00:00+07</text>
  <rect x="895" y="72" width="205" height="36" rx="8" fill="#2f7d4f"/>
  <text x="997" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">9 orders ✓</text>
</svg>`;

/* SVG 8: BSON comparison/sort order strip. */
const bsonSortOrder = () => {
  const types = [
    ['Null', '#666', '#f5f5f5'],
    ['Num', '#245077', '#eef4fa'],
    ['String', '#c0392b', '#fdf0ee'],
    ['Obj', '#666', '#f5f5f5'],
    ['Array', '#666', '#f5f5f5'],
    ['Bin', '#666', '#f5f5f5'],
    ['ObjId', '#666', '#f5f5f5'],
    ['Bool', '#666', '#f5f5f5'],
    ['Date', '#1f6b40', '#f1f9f4'],
    ['Ts', '#666', '#f5f5f5'],
    ['Regex', '#666', '#f5f5f5'],
  ];
  let s = `<svg viewBox="0 0 1110 110" width="1110" height="110" font-family="Arial">`;
  types.forEach(([lbl, col, bg], i) => {
    const x = 4 + i * 101;
    const bold = lbl === 'String' || lbl === 'Date' || lbl === 'Num';
    s += `<rect x="${x}" y="12" width="84" height="44" rx="8" fill="${bg}" stroke="${col}" stroke-width="${bold ? 3 : 1.8}"/>`;
    s += `<text x="${x + 42}" y="41" text-anchor="middle" font-size="17" font-weight="${bold ? 800 : 700}" fill="${col}">${lbl}</text>`;
    if (i < types.length - 1) s += `<text x="${x + 92}" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#999">&lt;</text>`;
  });
  s += `<path d="M248,60 L248,78 L854,78 L854,60" fill="none" stroke="#c0392b" stroke-width="2.5"/>`;
  s += `<text x="551" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">String (rank 3) always sorts BEFORE Date (rank 9) — even for a later year</text>`;
  return s + '</svg>';
};

/* Thin-stroke icons for icards. */
const icTag = iconSvg('<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>', '#336791');
const icCoin = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 0 0-3-2.5c-1.7 0-3 1-3 2.5s1.3 2 3 2.5 3 1 3 2.5-1.3 2.5-3 2.5a3 3 0 0 1-3-2.5"/><path d="M12 5v2m0 10v2"/>', '#2f7d4f');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', '#e08a1e');
const icCode = iconSvg('<path d="M8 6l-6 6 6 6"/><path d="M16 6l6 6-6 6"/><path d="M14 4l-4 16"/>', '#b85a2b');
const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4m0 4h.01"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 1 — The document model and…', bai: '1.2' }, [
  {
    cover: true,
    t: 'BSON types: Date, Decimal128,<br>int vs double &amp; the money trap',
    sub: 'Who picks the type, why money breaks in a float,<br>and how UTC dates prevent off-by-one-day reports.',
  },

  {
    t: 'What you will get from this lesson',
    body: `
<p style="margin:0;font-size:23px">MongoDB has no columns, yet <b>every single value carries a BSON type</b> — decided by whoever writes it.</p>
${icards([
  [icTag, 'Client-chosen types &amp; type bracketing', 'Why JavaScript turns 5.0 into <code class="i">int</code>, and why string prices vanish from numeric filters.'],
  [icCoin, 'The money trap: double vs Decimal128', 'Why <code class="i">0.1 + 0.2 ≠ 0.3</code>, real-world disasters, and exact base-10 math with <code class="i">Decimal128</code>.'],
  [icClock, 'UTC Dates &amp; time-zone boundaries', 'Why the same day has <b>6</b> orders in UTC and <b>9</b> in Vietnam time, and how to query safely.'],
  [icCode, '64-bit Longs &amp; Extended JSON', 'JS’s <code class="i">2^53</code> integer ceiling, why <code class="i">JSON.stringify</code> corrupts types, and how APIs convert safely.'],
], 2, { fs: 19 })}
${box('Two golden rules that prevent most bugs', '<b>1. Money is <code class="i">Decimal128</code></b> (never <code class="i">double</code>) &nbsp;·&nbsp; <b>2. Time is <code class="i">Date</code> in UTC</b> (convert at the edges).', 'xanh')}`,
  },

  {
    t: 'Everyday picture: a shop till vs a calculator',
    body: `
${tillVsCalc()}
<p style="font-size:22px;margin:0">Both tools are useful — nobody asks a cash till to compute a rocket trajectory — <b>but you never let a scientific calculator keep the shop’s books</b>.</p>
${two(
  box('Decimal128 = the shop till', 'Exact base-10 arithmetic: every price, discount, VAT line and daily total adds up to the last đồng.', 'xanh'),
  box('double = the scientific calculator', 'Fast binary floating point: tiny rounding noise is fine for ratings, temperatures or GPS coordinates.', '')
)}`,
  },

  {
    t: 'The BSON types you will actually use',
    body: `
${bang(['BSON type', '$type alias', 'mongosh / Node.js', 'Use for'], [
  ['Double (64-bit float)', c('double'), `${c('5.5')}, ${c('Double(5)')}`, 'measurements, ratings, coordinates — <b>never money</b>'],
  ['32-bit integer', c('int'), `${c('5')}, ${c('Int32(5)')}`, 'counts, quantities'],
  ['64-bit integer', c('long'), c("Long('5')"), 'big counters, IDs from other systems'],
  ['Decimal128', c('decimal'), c("Decimal128('19.90')"), '<b>money</b>, any exact decimal'],
  ['String (UTF-8)', c('string'), c("'5'"), 'text, codes'],
  ['Date', c('date'), c('new Date(…)'), 'moments in time (ms since 1970, <b>UTC</b>)'],
  ['ObjectId · Bool · Null · Array · Object · Binary', `${c('objectId')}, ${c('bool')}, ${c('null')}, ${c('array')}, ${c('object')}, ${c('binData')}`, '—', 'IDs, flags, lists, nested data, bytes (hashes, small files)'],
], { co: 18, crit: true })}
${box('No columns, still typed', 'Unlike SQL, two documents in the same collection can store <b>different types in the same field</b> — unless you enforce one with a validator (Lesson 1.3).', 'lam')}`,
  },

  {
    t: 'Who decides the type? The client',
    body: `
${two(
  js(`db.kieu.insertOne({
  _id: 1,
  a: 5,           b: 5.5,       c: 5.0,
  d: Int32(5),    e: Long('5'), f: Double(5),
  g: Decimal128('5'),           s: '5'
})
db.kieu.aggregate([{ $project: { _id: 0,
  a: { $type: '$a' }, b: { $type: '$b' },
  c: { $type: '$c' }, d: { $type: '$d' },
  e: { $type: '$e' }, f: { $type: '$f' },
  g: { $type: '$g' }, s: { $type: '$s' }
} }])`, { sm: true, hl: [3] }),
  term(`[
  {
    a: 'int',
    b: 'double',
    c: 'int',
    d: 'int',
    e: 'long',
    f: 'double',
    g: 'decimal',
    s: 'string'
  }
]`, { sm: true, hl: [5] }),
  'r64'
)}
${two(
  box('Surprise: c: 5.0 became int', 'JS has one number type: mongosh &amp; Node.js store 32-bit whole numbers as <code class="i">int</code>, else <code class="i">double</code>. Force types with <code class="i">Double()</code>, <code class="i">Long()</code>, <code class="i">Decimal128()</code>.', ''),
  box('Java &amp; Spring Boot?', 'Statically typed drivers decide from Java types (<code class="i">int</code>, <code class="i">long</code>, <code class="i">double</code>, <code class="i">BigDecimal</code>). Lesson 8.4 checks what Spring Data writes for <code class="i">BigDecimal</code>.', 'lam')
)}`,
  },

  {
    t: 'Type bracketing: numbers compare, strings vanish',
    body: `
${two(
  cot(
    js(`// Numeric types compare by value across types
db.kieu.find(
  { a: 5, d: 5, e: 5, f: 5, g: 5 },
  { _id: 1 }
).toArray()`, { sm: true }),
    term(`[ { _id: 1 } ]`, { sm: true })
  ),
  cot(
    js(`// String '5' NEVER matches a numeric filter
db.kieu.find({ s: 5 }).toArray()
db.kieu.find({ s: { $gt: 3 } }).toArray()`, { sm: true }),
    term(`[]
[]`, { sm: true, hl: [1, 2] })
  )
)}
${typeBracket()}
<p style="font-size:20px;margin:0"><b>Type bracketing:</b> MongoDB comparison operators only compare values inside the same type family — never silently casting text to numbers.</p>`,
  },

  {
    t: 'The money trap: 0.1 + 0.2 in MongoDB',
    body: `
${runMongo(`db.gio.insertMany([
  { _id: 1, k: 'double',  gia: 0.1 }, { _id: 2, k: 'double',  gia: 0.2 },
  { _id: 3, k: 'decimal', gia: Decimal128('0.1') },
  { _id: 4, k: 'decimal', gia: Decimal128('0.2') }
])
db.gio.aggregate([
  { $group: { _id: '$k', tong: { $sum: '$gia' } } }, { $sort: { _id: 1 } }
])`, `[
  { _id: 'decimal', tong: Decimal128('0.3') },
  { _id: 'double', tong: 0.30000000000000004 }
]`, { hlOut: [2, 3] })}
${two(
  box('Equality filter misses double', 'A <code class="i">$match</code> for <code class="i">Decimal128(\'0.3\')</code> returns <b>only</b> <code class="i">decimal</code> — the <code class="i">double</code> sum is off by <code class="i">0.00000000000000004</code>.', 'do2'),
  box('Not a JavaScript bug', 'Running <code class="i">0.1 + 0.2</code> gives <code class="i">0.30000000000000004</code> in every language using IEEE 754 binary floats — wrong tool for money.', 'lam')
)}`,
  },

  {
    t: 'Why floats drift — and how CT Shop stays exact',
    body: `
${binVsDec()}
${two(
  cot(
    js(`// Add 0.1 one million times in JS (double)
let s = 0;
for (let i = 0; i < 1000000; i++) s += 0.1;
s`, { sm: true }),
    term(`100000.00000133288`, { sm: true, hl: [1] }),
    `<p style="font-size:18px;margin:0;color:#a52a1d">Off by <b>0.0000013</b> — across millions of VAT, commission or FX rows, reconciliation fails.</p>`
  ),
  cot(
    js(`// CT Shop stores every price & total as Decimal128
db.getSiblingDB('ctshop').orders.aggregate([{
  $group: { _id: null, doanhThu: { $sum: '$total' },
            kieu: { $first: { $type: '$total' } } }
}])`, { sm: true }),
    term(`[ { _id: null, doanhThu: Decimal128('36926959600'),
    kieu: 'decimal' } ]`, { sm: true, hl: [1, 2] }),
    `<p style="font-size:18px;margin:0;color:#1f6b40">Revenue sum stays <b>exact</b> and stays <code class="i">decimal</code>.</p>`
  )
)}`,
  },

  {
    t: 'Real incidents: tiny rounding errors at scale',
    body: `
${vancouverChart()}
${two(
  box('Vancouver Stock Exchange (1982–1983)', 'Launched Jan 1982 at <b>1000</b>; truncated to 3 decimals ~3,000 times/day. By Nov 1983 it read <b>524.811</b>; fixed over 25–28 Nov, it reopened at <b>1098.892</b>. Nobody hacked anything.', 'do2'),
  box('MIM-104 Patriot · Dhahran (25 Feb 1991)', 'After <b>100 hours</b> of uptime, binary drift on a <code class="i">0.1 s</code> clock tick reached ~1/3 second. The battery missed an incoming missile; <b>28 soldiers died</b>. Rounding errors are not academic.', 'do2')
)}`,
  },

  {
    t: 'Mixed types in one field: the quiet bug',
    body: `
${two(
  cot(
    js(`// Plain JS numbers saved by a back-office form
db.gia.insertMany([
  { _id: 'SP1', price: 150000 },
  { _id: 'SP2', price: 149999.5 },
  { _id: 'SP3', price: 3000000000 }
])
db.gia.aggregate([{
  $project: { price: 1, kieu: { $type: '$price' } }
}])`, { sm: true, hl: [3, 4, 5] }),
    term(`[
  { _id: 'SP1', price: 150000,     kieu: 'int' },
  { _id: 'SP2', price: 149999.5,   kieu: 'double' },
  { _id: 'SP3', price: 3000000000, kieu: 'double' }
]`, { sm: true, hl: [2, 3, 4] })
  ),
  cot(
    js(`// Query expecting int misses SP2 and SP3!
db.gia.find(
  { price: { $type: 'int' } },
  { _id: 1 }
).toArray()`, { sm: true }),
    term(`[ { _id: 'SP1' } ]`, { sm: true, hl: [1] }),
    box('Why SP3 became double', '<code class="i">3,000,000,000</code> exceeds 32-bit int (~2.1B), so JS writes <code class="i">double</code> — breaking <code class="i">$type</code> queries, Java <code class="i">Integer</code> mapping, and validators.', 'do2'),
    box('Fix', 'Decide <b>one type per field</b> and enforce it with <code class="i">bsonType</code> in a validator (Lesson 1.3).', 'xanh')
  )
)}`,
  },

  {
    t: '64-bit integers and JavaScript’s 2^53 ceiling',
    body: `
${intPrecision()}
${runMongo(`Long('9007199254740993').toString() + '  vs  ' + (9007199254740993).toString()`,
`9007199254740993  vs  9007199254740992`, { hlOut: [1] })}
${two(
  box('Where this hits in real systems', 'External 64-bit IDs — <b>Snowflake IDs</b> (Twitter, Discord) and <b>bank transaction numbers</b> — silently lose their last digit if passed through a plain JS number.', 'do2'),
  box('How to keep all 64 bits', 'Store them as BSON <code class="i">Long</code> or as <code class="i">string</code>. Never convert through JS <code class="i">Number</code> — and convert <code class="i">Long</code> with <code class="i">.toString()</code> before sending JSON.', 'xanh')
)}`,
  },

  {
    t: 'Trap: “I’ll store money as integer đồng”',
    to: true,
    giua: true,
    body: `
${vsd(
  `<p style="font-size:21px;margin:0"><b>Integer whole đồng</b> (fragile)</p>
<ul style="font-size:19px;margin:8px 0 0;gap:5px">
<li>Exact <b>only</b> while every writer writes whole đồng and nobody divides</li>
<li><b>VAT 8%</b>, <b>15% discount</b>, or USD cents produce fractions</li>
<li>One JS writer saves <code class="i">149999.5</code> → silent <b>int / double split</b></li>
</ul>`,
  `<p style="font-size:21px;margin:0"><b>Decimal128</b> (safe default)</p>
<ul style="font-size:19px;margin:8px 0 0;gap:5px">
<li>Exact base-10 arithmetic (34 significant digits) for both whole &amp; fractional values</li>
<li>Sums, percentages and currency conversions stay exact</li>
<li>Locked down with <code class="i">bsonType: 'decimal'</code> in a validator</li>
</ul>`,
  '⚠ Fragile unless strictly enforced',
  '✓ Safe default for every team'
)}
${box('When integer minor units DO work', 'Payment processors successfully store integer minor units (cents/đồng), <b>only</b> with strict team-wide discipline. For most backends, <code class="i">Decimal128</code> is the default you cannot break by accident.', 'lam')}`,
  },

  {
    t: 'Dates: one instant, always UTC',
    body: `
${utcTimeline()}
${two(
  cot(
    js(`// +07:00 is stored as UTC (no zone)
new Date('2026-11-24T08:00:00+07:00')`, { sm: true }),
    term(`ISODate('2026-11-24T01:00:00.000Z')`, { sm: true, hl: [1] }),
    `<p style="font-size:19px;margin:0">A BSON <code class="i">Date</code> is a <b>64-bit count of milliseconds since 1970-01-01 UTC</b>. 08:00 Hanoi = 01:00 UTC.</p>`
  ),
  cot(
    js(`db.getSiblingDB('ctshop').orders.aggregate([
  { $match: { _id: 1 } },
  { $project: { _id: 0, createdAt: 1,
    utc: { $dateToString: { date: '$createdAt',
                            format: '%d/%m %H:%M' } },
    vn:  { $dateToString: { date: '$createdAt',
      format: '%d/%m %H:%M', timezone: 'Asia/Ho_Chi_Minh' } } } }
])`, { sm: true }),
    term(`[ { createdAt: ISODate('2026-10-13T20:54:00.000Z'),
    utc: '13/10 20:54', vn: '14/10 03:54' } ]`, { sm: true, hl: [2] })
  ),
  'r46'
)}`,
  },

  {
    t: 'The 6 vs 9 daily report bug',
    body: `
${two(
  cot(
    js(`// Boundaries in UTC
db.getSiblingDB('ctshop').orders.aggregate([
  { $match: { createdAt: {
    $gte: new Date('2026-10-14T00:00:00Z'),
    $lt:  new Date('2026-10-15T00:00:00Z') } } },
  { $count: 'ngay14_10_theoUTC' } ])`, { sm: true, hl: [4, 5] }),
    term(`[ { ngay14_10_theoUTC: 6 } ]`, { sm: true, hl: [1] })
  ),
  cot(
    js(`// Boundaries in Vietnam time (+07:00)
db.getSiblingDB('ctshop').orders.aggregate([
  { $match: { createdAt: {
    $gte: new Date('2026-10-14T00:00:00+07:00'),
    $lt:  new Date('2026-10-15T00:00:00+07:00') } } },
  { $count: 'ngay14_10_theoGioVN' } ])`, { sm: true, hl: [4, 5] }),
    term(`[ { ngay14_10_theoGioVN: 9 } ]`, { sm: true, hl: [1] })
  )
)}
${dayWindowShift()}
${box('Rule: store UTC, convert at the edges', 'Both queries are “correct” — they answer different questions. Use <code class="i">+07:00</code> boundaries (or <code class="i">timezone: \'Asia/Ho_Chi_Minh\'</code> in aggregation, Ch 5) and always name the time zone.', 'xanh')}`,
  },

  {
    t: 'Dates stored as strings & BSON sort order',
    body: `
${two(
  cot(
    js(`db.ngay.insertMany([
  { _id: 1, at: '2026-11-24' },
  { _id: 2, at: new Date('2026-11-24T00:00:00Z') }
])
// Range filter skips string doc (type bracketing)
db.ngay.find({
  at: { $gte: new Date('2026-11-01') } }).toArray()`, { sm: true, hl: [2, 7] }),
    term(`[ { _id: 2,
    at: ISODate('2026-11-24T00:00:00.000Z') } ]`, { sm: true, hl: [1, 2] })
  ),
  cot(
    js(`// Sort compares BSON type BEFORE value
db.ngay.find().sort({ at: 1 }).toArray()`, { sm: true }),
    term(`[
  { _id: 1, at: '2026-11-24' },
  { _id: 2, at: ISODate('2026-11-24T00:00:00.000Z') }
]`, { sm: true, hl: [2, 3] })
  )
)}
${bsonSortOrder()}
${box('Never mix strings and Dates in one field', 'You do not need to memorise the full order — remember that mixed types make <b>both range queries and sorts silently lie</b>.', 'do2')}`,
  },

  {
    t: 'JSON loses types; Extended JSON keeps them',
    body: `
${two(
  cot(
    js(`JSON.stringify({
  at:  new Date('2026-11-24T01:00:00Z'),
  gia: Decimal128('19.90'), n: Long('5')
})`, { sm: true }),
    term(`{"at":"2026-11-24T01:00:00.000Z",
 "gia":{"$numberDecimal":"19.90"},
 "n":{"high":0,"low":5,"unsigned":false}}`, { sm: true, hl: [1, 3] })
  ),
  cot(
    js(`EJSON.stringify({
  at: new Date('2026-11-24T01:00:00Z'),
  gia: Decimal128('19.90'), n: Long('5'), i: 5
}, null, 0, { relaxed: false })`, { sm: true }),
    term(`{"at":{"$date":{"$numberLong":"1795482000000"}},
 "gia":{"$numberDecimal":"19.90"},
 "n":{"$numberLong":"5"},"i":{"$numberInt":"5"}}`, { sm: true, hl: [1, 3] })
  )
)}
${bang(['BSON type', 'Plain JSON.stringify', 'Extended JSON (EJSON)', 'Public REST API rule'], [
  ['Date', 'plain ISO string (round-trip → string-date bug)', c('{"$date":…}'), 'Send ISO string → parse <code class="i">new Date()</code> on input'],
  ['Decimal128', c('{"$numberDecimal":"19.90"}'), c('{"$numberDecimal":"19.90"}'), 'Send string <code class="i">"19.90"</code> → parse <code class="i">Decimal128()</code>'],
  ['Long', '<b>leaks internals</b> <code class="i">{"high":0,"low":5,…}</code>', c('{"$numberLong":"5"}'), 'Send string <code class="i">"5"</code> → parse <code class="i">Long()</code> on input'],
], { co: 17, crit: true })}`,
  },

  {
    t: 'At work: “The monthly report is off by 3 đồng”',
    body: `
<p style="margin:0;font-size:23px">Accounting compares your monthly revenue aggregation with the payment gateway’s report: <b>yours is 3 đồng higher</b>. Run this 3-step checklist:</p>
${steps([
  '<b>Audit field types:</b> are all <code class="i">total</code> values really <code class="i">decimal</code>, or did an old script slip in a few <code class="i">double</code> documents?',
  '<b>Check day boundaries:</b> are you summing UTC days while the payment gateway closes on Vietnam <code class="i">+07:00</code> days?',
  '<b>Check status filters:</b> could typo documents (like Lesson 0.1’s <code class="i">stauts</code>) be missing or double-counted?',
])}
${js(`// Step 1: check every BSON type present in orders.total
db.orders.aggregate([{ $group: { _id: { $type: '$total' }, n: { $sum: 1 } } }])`, { sm: true, hl: [2] })}
${box('Permanent fix', 'Convert legacy values with a one-time <code class="i">$toDecimal</code> pipeline update (Chapter 2), then add a <code class="i">bsonType: \'decimal\'</code> validator (Lesson 1.3) so bad types cannot return.', 'xanh')}`,
  },

  {
    t: 'Practice: 4 hands-on challenges (25 min)',
    body: `
${icards([
  [icCoin, '1 · Double vs Decimal128 × 3', 'Insert <code class="i">{ _id: 1, p: 19.9 }</code> &amp; <code class="i">{ _id: 2, p: Decimal128(\'19.9\') }</code> into <code class="i">ch1.prices</code>; multiply each by 3 with <code class="i">$multiply</code>.'],
  [icClock, '2 · October 2026 in Vietnam time', 'Count CT Shop orders created during October 2026 using <b>Vietnam (+07:00)</b> month boundaries.'],
  [icTag, '3 · Find &amp; migrate non-decimals', 'Query <code class="i">ch1.gia</code> where <code class="i">price</code> is not <code class="i">decimal</code>, then convert them with one pipeline <code class="i">updateMany</code>.'],
  [icAlert, '4 · Debug leaked Long JSON', 'Your Node.js API returns <code class="i">{"views":{"low":5,"high":0,"unsigned":false}}</code>. What happened &amp; how do you fix it?'],
], 2, { fs: 18 })}
${box('Suggested answers', '<div style="font-size:18px;line-height:1.38"><b>1)</b> <code class="i">double</code> → <code class="i">59.699999999999996</code>, <code class="i">decimal</code> → <code class="i">Decimal128(\'59.7\')</code>. &nbsp;<b>2)</b> <code class="i">countDocuments({ createdAt: { $gte: new Date(\'2026-10-01T00:00:00+07:00\'), $lt: new Date(\'2026-11-01T00:00:00+07:00\') } })</code>.<br><b>3)</b> Filter <code class="i">{ price: { $not: { $type: \'decimal\' } } }</code>; update with <code class="i">[{ $set: { price: { $toDecimal: \'$price\' } } }]</code>.<br><b>4)</b> A BSON <code class="i">Long</code> went straight into <code class="i">JSON.stringify</code>. Convert before sending: <code class="i">.toString()</code> for IDs, or <code class="i">.toNumber()</code> only if guaranteed <code class="i">&lt; 2^53</code>.</div>', 'xanh')}`,
  },

  {
    t: 'Check yourself — interview edition',
    to: true,
    giua: true,
    body: `
<ol>
<li>How do you store money in MongoDB, and why does <code class="i">0.1 + 0.2 ≠ 0.3</code>?</li>
<li>A query on <code class="i">price</code> returns fewer products than expected — what do you check first?</li>
<li>How are BSON Dates stored, how do you build a Vietnam daily report, and what is <b>Extended JSON</b> for?</li>
</ol>
${box('Answers', '<div style="font-size:20px;line-height:1.4"><b>1)</b> Store money as <code class="i">Decimal128</code> (base-10 exact) and validate <code class="i">bsonType: \'decimal\'</code>; never <code class="i">double</code> because binary floats cannot hold 0.1 and errors accumulate (Vancouver 1982–83).<br><b>2)</b> Mixed types (e.g. string prices skipped by type bracketing): audit with <code class="i">$type</code>, migrate, add a validator.<br><b>3)</b> UTC milliseconds without a zone; query with <code class="i">+07:00</code> boundaries or <code class="i">timezone: \'Asia/Ho_Chi_Minh\'</code>. EJSON wraps types (<code class="i">$date</code>, <code class="i">$numberDecimal</code>, <code class="i">$numberLong</code>) so export/import keeps them.</div>', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li>Every BSON value has a type chosen by the <b>writer</b>; JS writes <code class="i">int</code> for 32-bit whole numbers and <code class="i">double</code> otherwise</li>
<li><b>Money → <code class="i">Decimal128</code></b>; <code class="i">double</code> drifts (<code class="i">0.1 + 0.2</code>, 1M sums, Vancouver index)</li>
<li><b>Time → <code class="i">Date</code> in UTC</b>; Vietnam daily reports need <code class="i">+07:00</code> boundaries (<b>6 vs 9</b> orders on 14/10)</li>
<li>Mixed types break filters (<b>type bracketing</b>) and sorts silently; enforce one type with a validator</li>
<li>Plain JSON drops types (<code class="i">Date → string</code>, <code class="i">Long → object</code>); <b>EJSON</b> preserves them; APIs should convert explicitly</li>
</ul>
${box('Next — Lesson 1.3', '<b>Schema validation with JSON Schema &amp; <code class="i">bsonType</code></b> — lock every field to one type at the database boundary so mixed types never sneak in.', 'lam')}`,
  },
]);
